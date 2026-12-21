import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  type Student,
  type Saved,
  type Measure,
  type Plan,
  type Day,
  type Row,
  blankDay,
  labels,
  fields,
} from "./model.ts";
import { exercise, sample, catalog } from "./catalog.ts";
import { Preview } from "./preview";
import "./style.css";
type Person = Student & { id: number };
type RecordM = Measure & { id: number; student: number };
type Data = { students: Person[]; plans: Saved[]; measures: RecordM[] };
async function api(path: string, payload?: object) {
  const r = await fetch(
    "/api/" + path,
    payload
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      : {},
  );
  if (!r.ok)
    throw Error(
      (
        {
          401: "Credenziali errate o sessione scaduta. Accedi di nuovo.",
          409: "Piano modificato altrove. Ricarica la pagina.",
          400: "Controlla nomi, date, misure e lunghezza dei campi.",
          429: "Troppi tentativi. Riprova tra dieci minuti.",
        } as Record<number, string>
      )[r.status] || "Operazione non riuscita",
    );
  return r.json();
}
function input<T extends object>(
  obj: T,
  key: keyof T,
  label: string,
  set: (o: T) => void,
  type = "text",
) {
  const props = {
    value: String(obj[key] ?? ""),
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      set({ ...obj, [key]: e.target.value }),
  };
  return (
    <label key={String(key)}>
      {label}
      {type === "area" ? (
        <textarea {...props} maxLength={1400} />
      ) : (
        <input {...props} type={type} maxLength={180} />
      )}
    </label>
  );
}
const date = (s?: string | null) =>
  s?.slice(0, 10).split("-").reverse().join("/") || "";
function App() {
  const [data, refresh] = useState<Data>(),
    [sid, select] = useState(0),
    [pid, open] = useState(0);
  const [view, show] = useState("Piani"),
    [error, warn] = useState(""),
    [busy, wait] = useState(false);
  const [person, edit] = useState<Student>({
      name: "",
      birth: "",
      schedule: "",
    }),
    [m, change] = useState<Partial<RecordM>>({});
  const [dirty, mark] = useState(false),
    [print, preview] = useState(false);
  useEffect(() => {
    api("data")
      .then((d) => {
        refresh(d);
        select(d.students[0]?.id);
      })
      .catch(() => {});
  }, []);
  useEffect(() => {
    function check(e: BeforeUnloadEvent) {
      if (dirty) e.preventDefault();
    }
    window.addEventListener("beforeunload", check);
    return () => window.removeEventListener("beforeunload", check);
  }, [dirty]);
  function leave() {
    if (dirty && !confirm("Scartare le modifiche non salvate?")) return false;
    mark(false);
    warn("");
    return true;
  }
  const current = data?.students.find((s) => s.id === sid);
  const plans = data?.plans.filter((p) => p.student === sid) || [];
  const active = plans.find((p) => p.status === "Attivo");
  const p = pid ? plans.find((p) => p.id === pid) : active;
  function go(id: number, v = "Piani", plan = 0) {
    if (!leave()) return;
    select(id);
    show(v);
    open(plan);
    change({});
    edit(
      data?.students.find((s) => s.id === id) || {
        name: "",
        birth: "",
        schedule: "",
      },
    );
  }
  async function send(path: string, payload: object) {
    if (busy) return;
    wait(true);
    warn("");
    try {
      const result = await api(path, payload);
      if (path === "logout") {
        location.reload();
        return;
      }
      const d: Data = await api("data");
      refresh(d);
      mark(false);
      if (path === "login") select(d.students[0]?.id);
      if (path === "students") {
        select(result.id);
        if (!sid) show("Piani");
      }
      if (path === "plans") {
        open(result.id);
        show("Piani");
      }
      if (path === "measures") change({});
    } catch (e) {
      warn((e as Error).message);
    } finally {
      wait(false);
    }
  }
  const message = error && (
    <aside role="alert">
      {error}
      <button onClick={() => warn("")}>×</button>
    </aside>
  );
  const logo = (
    <strong className="logo">
      <i>+</i> Scheda Plus
    </strong>
  );
  if (!data)
    return (
      <div className="login">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send("login", Object.fromEntries(new FormData(e.currentTarget)));
          }}
        >
          {logo}
          <h1>Area trainer</h1>
          <label>
            Utente
            <input name="login" autoComplete="username" required />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
            />
          </label>
          <button className="primary" disabled={busy}>
            Accedi →
          </button>
          {message}
        </form>
      </div>
    );
  if (print && p && current)
    return (
      <Preview person={current.name} plan={p} close={() => preview(false)} />
    );
  const create = (body: Plan) =>
    leave() && send("plans", { student: sid, body });
  const action = (action: string) =>
    p &&
    leave() &&
    send("plans", { id: p.id, student: sid, version: p.version, action });
  const link = (a: Saved) => (
    <button className="link" key={a.id} onClick={() => go(sid, "Piani", a.id)}>
      {a.title} · #{a.id} {date(a.activated)}{" "}
      {a.archived && "– " + date(a.archived)} →
    </button>
  );
  return (
    <div className="layout">
      <nav>
        {logo}
        <h4>Allievi</h4>
        <select
          aria-label="Allievo"
          value={sid || 0}
          onChange={(e) => go(+e.target.value)}
        >
          <option value="0" disabled>
            Seleziona
          </option>
          {data.students.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <button onClick={() => go(0, "Profilo")}>＋ Nuovo allievo</button>
        <button onClick={() => leave() && send("logout", {})}>Esci</button>
      </nav>
      <main>
        {message}
        <header>
          <div>
            <small>AREA TRAINER / ALLIEVI</small>
            <h1>{current?.name || "Nuovo allievo"}</h1>
            {current?.schedule}
          </div>
          {current && (
            <button
              className="primary"
              onClick={() =>
                create({
                  title: "Nuovo piano",
                  from: "",
                  to: "",
                  notes: "",
                  days: [blankDay()],
                })
              }
            >
              ＋ Nuovo piano
            </button>
          )}
        </header>
        {current && (
          <div className="tabs">
            {["Piani", "Archivio", "Profilo"].map((v) => (
              <button
                key={v}
                className={view === v ? "on" : ""}
                onClick={() => go(sid, v)}
              >
                {v}
              </button>
            ))}
          </div>
        )}
        {!current || view === "Profilo" ? (
          <>
            <section>
              <h2>Anagrafica</h2>
              <div className="grid">
                {input(person, "name", "Nome o pseudonimo", edit)}
                {input(person, "schedule", "Giorni di allenamento", edit)}
                {input(person, "birth", "Data di nascita", edit, "date")}
              </div>
              <button
                className="primary"
                disabled={busy || !person.name.trim()}
                onClick={() =>
                  send("students", { id: current?.id, body: person })
                }
              >
                Salva allievo
              </button>
            </section>
            {current && (
              <section>
                <h2>{m.id ? "Correggi" : "Nuova"} rilevazione</h2>
                <div className="grid">
                  {input(m, "date", "Data", change, "date")}
                  {Object.entries(labels).map(([k, l]) =>
                    input(m, k as keyof Measure, l, change),
                  )}
                </div>
                <button
                  className="primary"
                  onClick={() =>
                    send("measures", {
                      id: m.id,
                      student: sid,
                      body: {
                        ...Object.fromEntries(
                          Object.keys(labels).map((k) => [k, ""]),
                        ),
                        ...m,
                      },
                    })
                  }
                >
                  Salva misura
                </button>
                {m.id && <button onClick={() => change({})}>Annulla</button>}
                {data.measures
                  .filter((a) => a.student === sid)
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .map((a) => (
                    <p key={a.id}>
                      <b>{date(a.date)}</b>{" "}
                      {Object.entries(labels)
                        .map(
                          ([k, l]) =>
                            a[k as keyof Measure] &&
                            l + " " + a[k as keyof Measure],
                        )
                        .filter(Boolean)
                        .join(" · ")}{" "}
                      <button onClick={() => change(a)}>Correggi</button>
                    </p>
                  ))}
              </section>
            )}
          </>
        ) : view === "Archivio" ? (
          <section>
            <h2>Piani precedenti</h2>
            {plans
              .filter((a) => a.status === "Archivio")
              .sort((a, b) => b.activated!.localeCompare(a.activated!))
              .map(link)}
            {!plans.some((a) => a.archived) && "Archivio vuoto"}
          </section>
        ) : (
          <>
            <div className="bar">
              {active && p !== active && link(active)}
              <b>Bozze</b>
              {plans.filter((a) => a.status === "Bozza").map(link)}
              <button onClick={() => create(sample())}>
                ＋ Piano di esempio
              </button>
            </div>
            {p ? (
              <>
                <div className="bar">
                  <small>
                    {p.status} · #{p.id} {date(p.activated)} {date(p.archived)}
                  </small>
                  <button
                    disabled={busy || dirty}
                    onClick={() => action("copy")}
                  >
                    Duplica piano
                  </button>
                  {p.status === "Bozza" && (
                    <button
                      disabled={busy || dirty}
                      onClick={() => action("activate")}
                    >
                      Attiva piano
                    </button>
                  )}
                  {p.status === "Attivo" && (
                    <button
                      disabled={busy || dirty}
                      onClick={() =>
                        confirm("Archiviare il piano attivo?") &&
                        action("archive")
                      }
                    >
                      Archivia
                    </button>
                  )}
                  <button disabled={dirty} onClick={() => preview(true)}>
                    Anteprima / Stampa
                  </button>
                </div>
                <Editor
                  key={p.id}
                  initial={p}
                  mark={mark}
                  busy={busy}
                  save={(body) =>
                    send("plans", {
                      id: p.id,
                      version: p.version,
                      student: sid,
                      body,
                    })
                  }
                />
              </>
            ) : (
              <section>
                <h2>Nessun piano attivo</h2>Crea un piano o apri una bozza per
                iniziare.
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
function Editor({
  initial,
  mark,
  save,
  busy,
}: {
  initial: Saved;
  mark: (v: boolean) => void;
  save: (p: Plan) => void;
  busy: boolean;
}) {
  const [p, set] = useState<Plan>(initial),
    [i, tab] = useState(0),
    [q, search] = useState("");
  const d = p.days[i],
    locked = initial.status === "Archivio";
  function update(v: Plan) {
    mark(true);
    set(v);
  }
  function day(v: Day) {
    update({ ...p, days: p.days.map((a, j) => (j === i ? v : a)) });
  }
  function rows(rows: Row[]) {
    day({ ...d, rows });
  }
  function move(j: number, n: number) {
    const a = d.rows.slice();
    a.splice(n, 0, ...a.splice(j, 1));
    rows(a);
  }
  return (
    <>
      <fieldset disabled={locked || busy}>
        <section>
          <div className="grid">
            {input(p, "title", "Titolo del piano", update)}
            {input(p, "from", "Dal", update, "date")}
            {input(p, "to", "Al", update, "date")}
          </div>
          {input(p, "notes", "Note del piano", update, "area")}
        </section>
      </fieldset>
      <div className="bar">
        {p.days.map((a, j) => (
          <button
            key={j}
            className={i === j ? "primary" : ""}
            onClick={() => {
              tab(j);
              search("");
            }}
          >
            {a.name || "Giorno " + (j + 1)}
          </button>
        ))}
        {!locked && (
          <button
            disabled={p.days.length >= 31}
            onClick={() => {
              update({ ...p, days: [...p.days, blankDay()] });
              tab(p.days.length);
            }}
          >
            ＋ Giorno
          </button>
        )}
      </div>
      <fieldset disabled={locked || busy}>
        <section>
          {input(d, "name", "Nome del giorno", day)}
          {!locked && p.days.length > 1 && (
            <button
              onClick={() => {
                if (confirm("Eliminare questo giorno?")) {
                  update({ ...p, days: p.days.filter((a) => a !== d) });
                  tab(0);
                }
              }}
            >
              Rimuovi giorno
            </button>
          )}
          <div className="grid">
            {input(d, "warm", "Riscaldamento", day, "area")}
            {input(d, "activation", "Attivazione", day, "area")}
          </div>
          <h2>Esercizi · {d.rows.length}</h2>
          {d.rows.map((r, j) => {
            function change(v: Row) {
              rows(d.rows.map((a, k) => (k === j ? v : a)));
            }
            return (
              <article
                key={j}
                draggable={!locked}
                onDragStart={(e) =>
                  e.dataTransfer.setData("application/x-row", String(j))
                }
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const pos = e.dataTransfer.getData("application/x-row");
                  if (!locked && pos && d.rows[+pos]) move(+pos, j);
                }}
              >
                <div className="bar">
                  <small>{String(j + 1).padStart(2, "0")}</small>
                  <button
                    aria-label="Sposta su"
                    disabled={!j}
                    onClick={() => move(j, j - 1)}
                  >
                    ↑
                  </button>
                  <button
                    aria-label="Sposta giù"
                    disabled={j === d.rows.length - 1}
                    onClick={() => move(j, j + 1)}
                  >
                    ↓
                  </button>
                  <button onClick={() => rows(d.rows.filter((a) => a !== r))}>
                    Rimuovi
                  </button>
                </div>
                <div className="line">
                  <label>
                    {" "}
                    Esercizio / variante
                    <input
                      list="choices"
                      value={r.name}
                      maxLength={180}
                      onChange={(e) => {
                        const x = exercise(e.target.value);
                        change({
                          ...r,
                          name: x.name,
                          art: x.art,
                          cue: r.cue === exercise(r.name).cue ? x.cue : r.cue,
                        });
                      }}
                    />
                  </label>
                  {(["sets", "load", "rest", "tempo"] as const).map((k) =>
                    input(r, k, fields[k], change),
                  )}
                </div>
                <div className="grid">
                  {input(r, "cue", "Istruzione", change)}
                  {input(r, "notes", "Note", change, "area")}
                </div>
              </article>
            );
          })}
          <datalist id="choices">
            {catalog.map(([name, aliases]) => (
              <option key={name} value={name}>
                {aliases}
              </option>
            ))}
          </datalist>
          {!locked && (
            <>
              <label>
                Cerca per nome, sinonimo o attrezzo
                <input
                  value={q}
                  onChange={(e) => search(e.target.value)}
                  placeholder="Es. pressa, dumbbell…"
                />
              </label>
              <div className="bar">
                {q &&
                  catalog
                    .filter((a) =>
                      a.join(" ").toLowerCase().includes(q.toLowerCase()),
                    )
                    .map(([name]) => (
                      <button
                        key={name}
                        onClick={() => {
                          rows([...d.rows, exercise(name)]);
                          search("");
                        }}
                      >
                        ＋ {name}
                      </button>
                    ))}
                <button
                  onClick={() => {
                    rows([...d.rows, exercise(q)]);
                    search("");
                  }}
                >
                  ＋ Aggiungi a mano
                </button>
              </div>
            </>
          )}
          <div className="grid">
            {input(d, "end", "Addome / finale", day, "area")}
            {input(d, "notes", "Note del giorno", day, "area")}
          </div>
        </section>
      </fieldset>
      {!locked && (
        <footer>
          <button disabled={busy} className="primary" onClick={() => save(p)}>
            Salva piano
          </button>
        </footer>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
