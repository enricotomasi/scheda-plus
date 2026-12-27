import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sample, catalog, allExercises, exercise } from "./catalog.ts";
import { artworks, artworkById, artworkIdFor } from "./artwork.ts";
import { labels, type Saved } from "./model.ts";

test("Illustrazioni: varianti esatte, risorse locali e crediti", () => {
  assert.ok(catalog.every(([name]) => artworkIdFor(name)));
  assert.equal(allExercises.filter(([name]) => artworkIdFor(name)).length, 30);
  assert.equal(artworkIdFor("  HACK  SQUAT MACHINE "), "hack-squat-ev1");
  assert.equal(artworkIdFor("Hack Squat Machine variante"), "");
  assert.equal(artworkIdFor("Mobilità articolare"), "");
  assert.equal(artworkById("__proto__"), undefined);
  for (const [id, art] of Object.entries(artworks)) {
    assert.ok(readFileSync("public" + art.src).length > 100, id);
    assert.ok(art.author && art.licenseUrl && art.sourceUrl && art.changes, id);
    assert.ok(readFileSync("public/artwork/credits.html","utf8").includes(id), id);
  }
});

test("Sessioni, misure e ciclo del piano", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "scheda-"));
  const env = {
    ...process.env,
    HOST: "127.0.0.1",
    NODE_ENV: "test",
    DATA_DIR: dir,
    PORT: "31876",
  };
  const password = randomUUID().slice(0, 8);
  const longPassword = randomUUID();
  assert.throws(() =>
    execFileSync(process.execPath, ["server.ts", "--trainer", "corto"], {
      env,
      input: password.slice(0, 7),
      stdio: ["pipe", "pipe", "pipe"],
    }),
  );
  execFileSync(process.execPath, ["server.ts", "--trainer", "lungo"], {
    env,
    input: longPassword,
  });
  for (const login of ["uno", "due"])
    execFileSync(process.execPath, ["server.ts", "--trainer", login], {
      env,
      input: password,
    });
  assert.throws(() =>
    execFileSync(process.execPath, ["server.ts", "--trainer", "UnO"], {
      env,
      input: password,
      stdio: ["pipe", "pipe", "pipe"],
    }),
  );
  const server = spawn(process.execPath, ["server.ts"], { env });
  t.after(() => {
    server.kill();
    rmSync(dir, { recursive: true, force: true });
  });
  await once(server.stdout, "data");
  let cookie = "";
  async function call(path: string, body?: object, status = 200) {
    const r = await fetch("http://127.0.0.1:" + env.PORT + "/api/" + path, {
      method: body ? "POST" : "GET",
      headers: { cookie, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    assert.equal(r.status, status, path);
    if (r.headers.has("set-cookie"))
      cookie = r.headers.get("set-cookie")!.split(";")[0];
    if (status === 200) return r.json();
  }
  await t.test("Accesso anonimo e password errata", async () => {
    await call("data", undefined, 401);
    await call("plans", {}, 401);
    await call("measures", {}, 401);
    await call("login", { login: "uno", password: "errata" }, 401);
  });
  await call("login", { login: "lungo", password: longPassword });
  await call("login", { login: "uNo", password });
  const { id: student } = await call("students", {
    body: { name: "Prova", birth: "", schedule: "Lun" },
  });
  await t.test("Correzione anagrafica e validazione", async () => {
    await call("students", {
      id: student,
      body: {
        name: "Prova corretta",
        birth: "1990-04-15",
        schedule: "Lun, Gio",
      },
    });
    const data = await call("data");
    assert.deepEqual(data.students, [
      {
        id: student,
        name: "Prova corretta",
        birth: "1990-04-15",
        schedule: "Lun, Gio",
      },
    ]);
    await call(
      "students",
      { id: student, body: { name: "", birth: "", schedule: "" } },
      400,
    );
    await call(
      "students",
      {
        id: student,
        body: { name: "Prova", birth: "1990-02-31", schedule: "" },
      },
      400,
    );
    assert.deepEqual((await call("data")).students, data.students);
  });
  const m = {
    ...Object.fromEntries(Object.keys(labels).map((k) => [k, ""])),
    date: "2026-03-01",
    weight: "67",
  };
  await t.test("Storico e correzione misure", async () => {
    const { id } = await call("measures", { student, body: m });
    await call("measures", { student, body: { ...m, date: "2026-03-02" } });
    await call("measures", { id, student, body: { ...m, weight: "68" } });
    assert.deepEqual(
      (await call("data")).measures.map((x: typeof m) => x.weight),
      ["67", "68"],
    );
  });
  const original = sample();
  original.from = "2026-01-01";
  const { id } = await call("plans", { student, body: original });
  const plans = async (): Promise<Saved[]> => (await call("data")).plans;
  await t.test(
    "Duplicazione indipendente, due attivazioni, archivio immutabile",
    async () => {
      await call("plans", { student, id, version: 1, action: "activate" });
      const copy = await call("plans", {
        student,
        id,
        version: 2,
        action: "copy",
      });
      const draft = (await plans())[0];
      assert.equal(draft.from, "");
      assert.equal(draft.activated, null);
      assert.deepEqual(draft.days, original.days);
      draft.days[0].rows.reverse();
      draft.days[0].rows[0].name = "Variante libera";
      await call("plans", { student, ...copy, version: 1, body: draft });
      await call("plans", { student, ...copy, version: 2, action: "activate" });
      await call(
        "plans",
        { student, ...copy, version: 2, action: "activate" },
        409,
      );
      draft.days[1].rows[0].load = "50 kg";
      await call("plans", { student, ...copy, version: 3, body: draft });
      await call("plans", { student, id, version: 3, body: draft }, 409);
      catalog[0][0] = "Nome aggiornato";
      const list = await plans();
      assert.equal(list.filter((a) => a.status === "Attivo").length, 1);
      assert.equal(list[0].days[1].rows[0].load, "50 kg");
      assert.equal(list[1].status, "Archivio");
      assert.deepEqual(list[1].days, original.days);
      await call("plans", { student, ...copy, version: 4, action: "archive" });
      assert.ok((await plans()).every((a) => a.status === "Archivio"));
    },
  );
  await t.test("Isolamento trainer e invalidazione sessione", async () => {
    const prior = cookie;
    await call("logout", {});
    cookie = prior;
    await call("data", undefined, 401);
    await call("login", { login: "due", password });
    assert.deepEqual(await call("data"), {
      students: [],
      plans: [],
      measures: [],
    });
    await call("plans", { student, id, version: 3, action: "copy" }, 404);
    await call("measures", { student, id: 1, body: m }, 404);
    await call("students", { id: student, action: "delete" }, 404);
    await call(
      "students",
      { id: student, body: { name: "Altro", birth: "", schedule: "" } },
      404,
    );
  });
  await t.test(
    "Piani storici senza liste delle fasi e salvataggio dei metadati",
    async () => {
      const { id: legacyStudent } = await call("students", {
        body: { name: "Storico", birth: "", schedule: "" },
      });
      const old = sample();
      const oldBody = {
        ...old,
        days: old.days.map(({ warmRows, activationRows, endRows, ...d }) => ({
          ...d,
          warm: "Nota storica riscaldamento",
          activation: "Nota storica attivazione",
          end: "Nota storica finale",
        })),
      };
      const legacy = await call("plans", {
        student: legacyStudent,
        body: oldBody,
      });
      const first = (await plans()).find((p) => p.id === legacy.id)!;
      assert.equal(first.days[0].warm, "Nota storica riscaldamento");
      assert.deepEqual(first.days[0].warmRows, []);
      const changed = {
        ...first,
        days: first.days.map((d, i) =>
          i
            ? d
            : {
                ...d,
                warmRows: old.days[0].warmRows,
                activationRows: old.days[0].activationRows,
                endRows: old.days[0].endRows,
              },
        ),
      };
      await call("plans", {
        id: legacy.id,
        student: legacyStudent,
        version: first.version,
        body: changed,
      });
      const saved = (await plans()).find((p) => p.id === legacy.id)!;
      assert.equal(saved.days[0].warm, "Nota storica riscaldamento");
      assert.deepEqual(saved.days[0].warmRows, old.days[0].warmRows);
      assert.deepEqual(
        saved.days[0].activationRows,
        old.days[0].activationRows,
      );
      assert.deepEqual(saved.days[0].endRows, old.days[0].endRows);
      const copy = await call("plans", {
        id: legacy.id,
        student: legacyStudent,
        version: saved.version,
        action: "copy",
      });
      const duplicate = (await plans()).find((p) => p.id === copy.id)!;
      assert.deepEqual(duplicate.days, saved.days);
    },
  );
  await t.test("Illustrazioni mancanti nei piani in uso e archivio immutabile", async () => {
    await call("login", { login: "uno", password });
    const {id: artStudent} = await call("students", {body:{name:"Illustrazioni",birth:"",schedule:""}});
    const old = sample();
    old.days[0].rows[0] = {...exercise("Hack Squat Machine"),art:""};
    const d = new DatabaseSync(join(dir,"scheda.sqlite"));
    const trainer = d.prepare("SELECT trainer FROM students WHERE id=?").get(artStudent)!.trainer as number;
    const insert = d.prepare("INSERT INTO plans(student,trainer,body,status) VALUES(?,?,?,?)");
    const archived = Number(insert.run(artStudent,trainer,JSON.stringify(old),"Archivio").lastInsertRowid);
    const active = Number(insert.run(artStudent,trainer,JSON.stringify(old),"Attivo").lastInsertRowid);
    d.close();
    const get = async (id:number) => (await plans()).find(p=>p.id===id)!;
    assert.equal((await get(archived)).days[0].rows[0].art,"");
    assert.equal((await get(active)).days[0].rows[0].art,"hack-squat-ev1");
    const duplicate = await call("plans",{student:artStudent,id:archived,version:1,action:"copy"});
    assert.equal((await get(duplicate.id)).days[0].rows[0].art,"hack-squat-ev1");
    await call("plans",{student:artStudent,id:active,version:1,action:"archive"});
    assert.equal((await get(active)).days[0].rows[0].art,"hack-squat-ev1");
    old.days[0].rows[0].art="../untrusted";
    await call("plans",{student:artStudent,body:old},400);
    await call("students", {id:artStudent,action:"delete"});
    await call("login",{login:"due",password});
  });
  await t.test(
    "Eliminazione definitiva e isolata di allievo, piani e misure",
    async () => {
      const otherBefore = await call("data");
      await call("login", { login: "uno", password });
      const active = await call("plans", { student, body: sample() });
      await call("plans", {
        student,
        id: active.id,
        version: 1,
        action: "activate",
      });
      await call("plans", { student, body: sample() });
      const before = await call("data");
      assert.ok(before.plans.some((p: Saved) => p.status === "Archivio"));
      assert.ok(before.plans.some((p: Saved) => p.status === "Attivo"));
      assert.ok(before.plans.some((p: Saved) => p.status === "Bozza"));
      assert.equal(before.measures.length, 2);
      await call("students", { action: "delete" }, 400);
      assert.deepEqual(await call("data"), before);
      await call("students", { id: student, action: "delete" });
      assert.deepEqual(await call("data"), {
        students: [],
        plans: [],
        measures: [],
      });
      await call("students", { id: student, action: "delete" }, 404);
      const fresh = await call("students", {
        body: { name: "Nuovo", birth: "", schedule: "" },
      });
      assert.ok(fresh.id > student);
      await call("login", { login: "due", password });
      assert.deepEqual(await call("data"), otherBefore);
    },
  );
});

test("Migrazione v2: anagrafiche, piani e misure rimangono invariati", () => {
  const dir = mkdtempSync(join(tmpdir(), "scheda-migration-"));
  const file = join(dir, "scheda.sqlite");
  try {
    const db = new DatabaseSync(file);
    db.exec("PRAGMA foreign_keys=ON");
    db.exec(readFileSync("migrations/001.sql", "utf8"));
    db.exec(readFileSync("migrations/002.sql", "utf8"));
    db.prepare("INSERT INTO trainers(id,login,salt,hash) VALUES(1,?,?,?)").run(
      "migrazione",
      "test",
      Buffer.alloc(64),
    );
    db.prepare("INSERT INTO students(id,trainer,body) VALUES(?,?,?)").run(
      12,
      1,
      JSON.stringify({
        name: "Migrazione",
        birth: "1991-05-01",
        schedule: "Lun",
      }),
    );
    db.prepare(
      "INSERT INTO plans(id,student,trainer,body,status) VALUES(?,?,?,?,'Archivio')",
    ).run(4, 12, 1, JSON.stringify(sample()));
    db.prepare(
      "INSERT INTO measures(id,student,trainer,body) VALUES(?,?,?,?)",
    ).run(7, 12, 1, JSON.stringify({ date: "2026-03-20", weight: "70" }));
    const tables = ["trainers", "students", "plans", "measures"];
    const snapshot = tables.map((table) =>
      db.prepare("SELECT * FROM " + table).all(),
    );
    db.close();
    execFileSync(process.execPath, ["server.ts", "--migrate"], {
      env: { ...process.env, DATA_DIR: dir },
    });
    const upgraded = new DatabaseSync(file);
    assert.equal(
      upgraded.prepare("PRAGMA user_version").get()?.user_version,
      3,
    );
    assert.equal(
      upgraded.prepare("SELECT last FROM student_sequence").get()?.last,
      12,
    );
    assert.deepEqual(
      tables.map((table) => upgraded.prepare("SELECT * FROM " + table).all()),
      snapshot,
    );
    assert.deepEqual(upgraded.prepare("PRAGMA foreign_key_check").all(), []);
    assert.equal(
      upgraded.prepare("PRAGMA quick_check").get()?.quick_check,
      "ok",
    );
    upgraded.close();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
