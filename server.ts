import express from "express";
import { DatabaseSync } from "node:sqlite";
import {
  randomBytes,
  scryptSync,
  timingSafeEqual,
  createHash,
} from "node:crypto";
import { mkdirSync, readFileSync } from "node:fs";
import { student, plan, measure, hydrateArtwork, type Plan } from "./model.ts";
process.umask(0o077);
const dir = process.env.DATA_DIR || "data";
mkdirSync(dir, { recursive: true });
const db = new DatabaseSync(dir + "/scheda.sqlite");
db.exec(
  "PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL",
);
function atomic<T>(fn: () => T) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
atomic(() => {
  const version = Number(db.prepare("PRAGMA user_version").get()?.user_version);
  if (version < 1) db.exec(readFileSync("migrations/001.sql", "utf8"));
  if (version < 2) db.exec(readFileSync("migrations/002.sql", "utf8"));
  if (version < 3) db.exec(readFileSync("migrations/003.sql", "utf8"));
});
const random = () => randomBytes(32).toString("hex");
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
if (process.argv[2] === "--migrate") process.exit(0);
if (process.argv[2] === "--trainer") {
  const login = process.argv[3],
    password = readFileSync(0, "utf8").trimEnd(),
    salt = random();
  if (!login || password.length < 8)
    throw Error("Indicare utente e password di almeno 8 caratteri");
  db.prepare("INSERT INTO trainers(login,salt,hash) VALUES(?,?,?)").run(
    login,
    salt,
    scryptSync(password, salt, 64),
  );
  process.exit(0);
}
const app = express();
app.use(express.json({ limit: "5mb" }));
const attempts = new Map<string, number>();
setInterval(() => attempts.clear(), 600000).unref();
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (req.method !== "GET" && !req.is("application/json"))
    return res.sendStatus(415);
  const token = digest(
    req.headers.cookie?.match(/(?:^|; *)sid=([a-f0-9]{64})/)?.[1] || "",
  );
  const now = Date.now();
  if (req.method === "POST" && req.path === "/login") {
    const { login, password } = req.body;
    if (typeof login !== "string" || typeof password !== "string")
      return res.sendStatus(400);
    const ip = req.ip || "local",
      count = attempts.get(ip) || 0;
    if (count >= 15) return res.sendStatus(429);
    attempts.set(ip, count + 1);
    const user = db
      .prepare("SELECT * FROM trainers WHERE login=? COLLATE NOCASE")
      .get(login);
    const hash = scryptSync(password, String(user?.salt || random()), 64);
    if (!user || !timingSafeEqual(hash, user.hash as Uint8Array))
      return res.sendStatus(401);
    attempts.delete(ip);
    const sid = random();
    db.prepare("DELETE FROM sessions WHERE expires<=? OR token=?").run(
      now,
      token,
    );
    db.prepare("INSERT INTO sessions VALUES(?,?,?)").run(
      digest(sid),
      user.id,
      now + 28800000,
    );
    return res
      .cookie("sid", sid, {
        httpOnly: true,
        sameSite: "strict",
        secure: process.env.NODE_ENV === "production",
        maxAge: 28800000,
      })
      .json({});
  }
  const t = db
    .prepare("SELECT trainer FROM sessions WHERE token=? AND expires>?")
    .get(token, now)?.trainer;
  if (!t) return res.sendStatus(401);
  res.locals.trainer = t;
  if (req.method === "POST" && req.path === "/logout") {
    db.prepare("DELETE FROM sessions WHERE token=?").run(token);
    return res.clearCookie("sid").json({});
  }
  next();
});
// I piani storici conservano i testi originali, aggiungendo liste vuote solo in lettura.
function normalizePlan(value: any): Plan {
  return {
    ...value,
    days: value.days.map((d: any) => ({
      warmRows: [],
      activationRows: [],
      endRows: [],
      ...d,
    })),
  };
}
function readPlanBody(body: string, withMissingArtwork: boolean): Plan {
  const normalized = normalizePlan(JSON.parse(body));
  return withMissingArtwork ? hydrateArtwork(normalized) : normalized;
}
app.get("/api/data", (_, res) => {
  function list(table: string) {
    return db
      .prepare("SELECT * FROM " + table + " WHERE trainer=? ORDER BY id DESC")
      .all(res.locals.trainer)
      .map(({ body, trainer, ...meta }) => ({
        ...(table === "plans"
          ? readPlanBody(String(body), meta.status !== "Archivio")
          : JSON.parse(String(body))),
        ...meta,
      }));
  }
  res.json({
    students: list("students"),
    plans: list("plans"),
    measures: list("measures"),
  });
});
app.post("/api/:kind", (req, res) => {
  const t = res.locals.trainer,
    { id, student: s, body, action, version } = req.body;
  const kind = req.params.kind;
  if (
    !["students", "plans", "measures"].includes(kind) ||
    [id, s, version].some(
      (n) => n !== undefined && (!Number.isSafeInteger(n) || n < 1),
    )
  )
    return res.sendStatus(400);
  const result = atomic(() => {
    if (kind === "students" && action !== undefined) {
      if (action !== "delete" || !id) return 400;
      if (
        !db
          .prepare("SELECT id FROM students WHERE id=? AND trainer=?")
          .get(id, t)
      )
        return 404;
      // Rimuovi soltanto i dati dell'allievo selezionato e del trainer autenticato.
      db.prepare("DELETE FROM measures WHERE student=? AND trainer=?").run(
        id,
        t,
      );
      db.prepare("DELETE FROM plans WHERE student=? AND trainer=?").run(id, t);
      db.prepare("DELETE FROM students WHERE id=? AND trainer=?").run(id, t);
      return { id };
    }
    if (
      kind !== "students" &&
      (!s ||
        !db
          .prepare("SELECT id FROM students WHERE id=? AND trainer=?")
          .get(s, t))
    )
      return 404;
    if (kind === "plans" && id) {
      const p = db
        .prepare("SELECT * FROM plans WHERE id=? AND trainer=? AND student=?")
        .get(id, t, s);
      if (!p) return 404;
      if (version !== p.version) return 409;
      if (action === "copy") {
        const copy = { ...readPlanBody(String(p.body), true), from: "", to: "" };
        return {
          id: db
            .prepare("INSERT INTO plans(student,trainer,body) VALUES(?,?,?)")
            .run(s, t, JSON.stringify(copy)).lastInsertRowid,
        };
      }
      if (p.status === "Archivio") return 409;
      if (action) {
        const now = new Date().toISOString();
        if (action === "activate" && p.status === "Bozza") {
          const activePlans = db
            .prepare("SELECT id,body FROM plans WHERE student=? AND trainer=? AND status='Attivo'")
            .all(s, t);
          for (const activePlan of activePlans) {
            db.prepare(
              "UPDATE plans SET status='Archivio',archived=?,body=?,version=version+1 WHERE student=? AND trainer=? AND id=?",
            ).run(now, JSON.stringify(readPlanBody(String(activePlan.body), true)), s, t, activePlan.id);
          }
          db.prepare(
            "UPDATE plans SET status='Attivo',activated=?,body=?,version=version+1 WHERE id=? AND trainer=?",
          ).run(now, JSON.stringify(readPlanBody(String(p.body), true)), id, t);
        } else if (action === "archive" && p.status === "Attivo") {
          db.prepare(
            "UPDATE plans SET status='Archivio',archived=?,body=?,version=version+1 WHERE id=? AND trainer=?",
          ).run(now, JSON.stringify(readPlanBody(String(p.body), true)), id, t);
        } else return 409;
        return { id };
      }
    }
    const parsed = (
      kind === "students" ? student : kind === "plans" ? plan : measure
    ).safeParse(body);
    if (!parsed.success) return 400;
    const json = JSON.stringify(kind === "plans" ? hydrateArtwork(parsed.data as Plan) : parsed.data);
    const linked = kind !== "students";
    if (id) {
      const update = db
        .prepare(
          "UPDATE " +
            kind +
            " SET body=?" +
            (kind === "plans" ? ",version=version+1" : "") +
            " WHERE id=? AND trainer=?" +
            (linked ? " AND student=?" : ""),
        )
        .run(json, id, t, ...(linked ? [s] : []));
      return update.changes ? { id } : 404;
    }
    if (kind === "students") {
      // Non riutilizzare ID di allievi eliminati, neppure dopo un rollback
      // temporaneo alla versione precedente dell'applicazione.
      const next = db
        .prepare(
          "UPDATE student_sequence SET last=MAX(last, (SELECT COALESCE(MAX(id),0) FROM students))+1 WHERE id=1 RETURNING last",
        )
        .get()!.last;
      db.prepare("INSERT INTO students(id,trainer,body) VALUES(?,?,?)").run(
        next,
        t,
        json,
      );
      return { id: next };
    }
    return {
      id: db
        .prepare(
          "INSERT INTO " +
            kind +
            "(trainer,body" +
            (linked ? ",student" : "") +
            ") VALUES(?,?" +
            (linked ? ",?" : "") +
            ")",
        )
        .run(t, json, ...(linked ? [s] : [])).lastInsertRowid,
    };
  });
  if (typeof result === "number") return res.sendStatus(result);
  res.json(result);
});
app.use(express.static("dist"));
app.listen(
  Number(process.env.PORT || 3000),
  process.env.HOST || "127.0.0.1",
  () => console.log("Scheda Plus pronta"),
);
