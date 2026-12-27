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
  plan as planSchema,
} from "./model.ts";
import {
  exercise,
  sample,
  catalog,
  allExercises,
  warmCatalog,
  activationCatalog,
  endCatalog,
} from "./catalog.ts";
import { Preview } from "./preview";
import { ExerciseArtwork } from "./artwork-view.tsx";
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
  const [view, show] = useState("Allievi"),
    [query, searchStudents] = useState(""),
    [error, warn] = useState(""),
    [busy, wait] = useState(false),
    [notice, notify] = useState("");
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
        const selected = d.students.find(
          (a: Person) =>
            a.id === Number(sessionStorage.getItem("scheda:student")),
        );
        if (selected) {
          select(selected.id);
          edit(selected);
          show("Piani");
        }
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
    notify("");
    return true;
  }
  const current = data?.students.find((s) => s.id === sid);
  function choose(id: number) {
    select(id);
    if (id) sessionStorage.setItem("scheda:student", String(id));
    else sessionStorage.removeItem("scheda:student");
  }
  const plans = data?.plans.filter((p) => p.student === sid) || [];
  const active = plans.find((p) => p.status === "Attivo");
  const p = pid
    ? plans.find((p) => p.id === pid)
    : active || plans.find((p) => p.status === "Bozza");
  function go(id: number, v = "Piani", plan = 0) {
    if (!leave()) return;
    choose(id);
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
    notify("");
    try {
      const result = await api(path, payload);
      if (path === "logout") {
        sessionStorage.removeItem("scheda:student");
        location.reload();
        return;
      }
      const d: Data = await api("data");
      refresh(d);
      mark(false);
      if (path === "login") {
        choose(0);
        show("Allievi");
        open(0);
        searchStudents("");
      }
      if (path === "students") {
        if ("action" in payload && payload.action === "delete") {
          choose(0);
          show("Allievi");
          open(0);
          change({});
          searchStudents("");
          edit({ name: "", birth: "", schedule: "" });
          notify("Allievo eliminato.");
        } else {
          choose(result.id);
          const saved = d.students.find((a) => a.id === result.id);
          if (saved) edit(saved);
          if (!sid) {
            open(0);
            show("Piani");
          }
          notify("Anagrafica salvata.");
        }
      }
      if (path === "plans") {
        open(result.id);
        show("Piani");
        notify(
          payload && "body" in payload ? "Piano salvato." : "Piano aggiornato.",
        );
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
  function removeStudent(a: Person) {
    const nPlans = data?.plans.filter((p) => p.student === a.id).length || 0;
    const nMeasures =
      data?.measures.filter((m) => m.student === a.id).length || 0;
    if (busy) return;
    if (
      confirm(
        `Eliminare definitivamente "${a.name}"? Verranno cancellati anche ${nPlans} piani e ${nMeasures} rilevazioni. L'operazione non si può annullare.`,
      ) &&
      leave()
    ) {
      send("students", { id: a.id, action: "delete" });
    }
  }
  function openPrint(plan?: Saved) {
    if (!plan) return;
    if (dirty) {
      warn("Salva il piano prima di stampare.");
      return;
    }
    open(plan.id);
    show("Piani");
    preview(true);
  }
  const normalized = (s: string) =>
    s
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLocaleLowerCase("it");
  const matches = data.students
    .filter((s) => {
      const haystack = normalized(
        [s.name, s.birth, date(s.birth), s.schedule].join(" "),
      );
      return normalized(query.trim())
        .split(/\s+/)
        .every((part) => haystack.includes(part));
    })
    .sort((a, b) =>
      a.name.localeCompare(b.name, "it", { sensitivity: "base" }),
    );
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
        <h4>Gestione allievi</h4>
        <button
          className={view === "Allievi" ? "on" : ""}
          onClick={() => go(0, "Allievi")}
        >
          Allievi ({data.students.length})
        </button>
        {current && (
          <div className="selected-student">
            Selezionato: <b>{current.name}</b>
          </div>
        )}
        {view !== "Allievi" && (
          <button onClick={() => go(0, "Profilo")}>＋ Nuovo allievo</button>
        )}
        <button onClick={() => leave() && send("logout", {})}>Esci</button>
      </nav>
      <main>
        {message}
        {notice && (!p || view !== "Piani" || p.status === "Archivio") && (
          <p className="save-notice" role="status">
            {notice}
          </p>
        )}
        <header>
          <div>
            <small>AREA TRAINER / ALLIEVI</small>
            <h1>
              {view === "Allievi"
                ? "Anagrafica allievi"
                : current?.name || "Nuovo allievo"}
            </h1>
            {current?.schedule}
          </div>
          {view === "Allievi" ? (
            <button className="primary" onClick={() => go(0, "Profilo")}>
              ＋ Nuovo allievo
            </button>
          ) : (
            current &&
            view === "Piani" && (
              <div className="header-actions">
                {p && (
                  <button
                    className="primary"
                    disabled={busy}
                    onClick={() => openPrint(p)}
                  >
                    Stampa scheda
                  </button>
                )}
                <button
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
              </div>
            )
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
        {view === "Allievi" ? (
          <section className="student-directory">
            <label>
              Cerca allievi
              <input
                type="search"
                placeholder="Nome, nascita o giorni di allenamento"
                value={query}
                onChange={(e) => searchStudents(e.target.value)}
              />
            </label>
            <p className="student-count" role="status">
              {matches.length} di {data.students.length} allievi
            </p>
            {matches.length ? (
              <div className="student-list">
                {matches.map((a) => {
                  const nPlans = data.plans.filter(
                    (p) => p.student === a.id,
                  ).length;
                  return (
                    <article key={a.id} className="student-card">
                      <div className="student-info">
                        <h3>{a.name}</h3>
                        <p>
                          {a.birth
                            ? "Nascita: " + date(a.birth)
                            : "Data di nascita non inserita"}
                        </p>
                        {a.schedule && <p>Allenamento: {a.schedule}</p>}
                        <small>
                          {nPlans} {nPlans === 1 ? "piano" : "piani"}
                        </small>
                      </div>
                      <div className="student-actions">
                        <button
                          className="primary"
                          aria-label={`Piani di ${a.name}`}
                          onClick={() => go(a.id)}
                        >
                          Piani →
                        </button>
                        <button
                          aria-label={`Modifica ${a.name}`}
                          onClick={() => go(a.id, "Profilo")}
                        >
                          Modifica
                        </button>
                        <button
                          className="danger"
                          disabled={busy}
                          aria-label={`Elimina ${a.name}`}
                          onClick={() => removeStudent(a)}
                        >
                          Elimina
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p>
                {data.students.length
                  ? "Nessun allievo trovato. Prova un altro termine."
                  : "Non hai ancora allievi. Crea il primo per iniziare."}
              </p>
            )}
          </section>
        ) : !current || view === "Profilo" ? (
          <>
            <section>
              <h2>Anagrafica</h2>
              <div className="grid">
                {input(person, "name", "Nome o pseudonimo", (a) => {
                  edit(a);
                  mark(true);
                })}
                {input(person, "schedule", "Giorni di allenamento", (a) => {
                  edit(a);
                  mark(true);
                })}
                {input(
                  person,
                  "birth",
                  "Data di nascita",
                  (a) => {
                    edit(a);
                    mark(true);
                  },
                  "date",
                )}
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
              <button onClick={() => go(0, "Allievi")}>
                ← Tutti gli allievi
              </button>
              {current && (
                <button
                  className="danger"
                  disabled={busy}
                  onClick={() => removeStudent(current)}
                >
                  Elimina allievo
                </button>
              )}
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
              .map((a) => (
                <div className="bar" key={a.id}>
                  {link(a)}
                  <button disabled={busy} onClick={() => openPrint(a)}>
                    Stampa scheda
                  </button>
                </div>
              ))}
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
                  {dirty && (
                    <small className="print-hint">
                      Salva il piano prima di stampare.
                    </small>
                  )}
                </div>
                <Editor
                  key={p.id}
                  initial={p}
                  notice={notice}
                  mark={(v) => {
                    mark(v);
                    if (v) notify("");
                  }}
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
  notice,
}: {
  initial: Saved;
  notice: string;
  mark: (v: boolean) => void;
  save: (p: Plan) => void;
  busy: boolean;
}) {
  const [p, set] = useState<Plan>(initial),
    [i, tab] = useState(0),
    [validation, setValidation] = useState("");
  const d = p.days[i],
    locked = initial.status === "Archivio";
  function update(v: Plan) {
    mark(true);
    setValidation("");
    set(v);
  }
  function day(v: Day) {
    update({ ...p, days: p.days.map((a, j) => (j === i ? v : a)) });
  }
  function saveValidated() {
    const checked = planSchema.safeParse(p);
    if (!checked.success) {
      const issue = checked.error.issues[0];
      const path = issue.path;
      if (path[0] === "title") setValidation("Inserisci il titolo del piano.");
      else if (p.from && p.to && p.from > p.to)
        setValidation("La data finale non può precedere quella iniziale.");
      else if (path[0] === "days" && typeof path[1] === "number") {
        const index = path[1];
        tab(index);
        const section =
          (
            {
              warmRows: "Riscaldamento",
              activationRows: "Attivazione",
              rows: "Esercizi",
              endRows: "Finale",
            } as Record<string, string>
          )[String(path[2])] || "Dati del giorno";
        const detail =
          path[4] === "name"
            ? "inserisci il nome dell'esercizio oppure rimuovi la riga vuota"
            : "controlla i campi";
        setValidation(
          "Giorno " +
            (index + 1) +
            " · " +
            section +
            (typeof path[3] === "number" ? " · riga " + (path[3] + 1) : "") +
            ": " +
            detail +
            ".",
        );
      } else setValidation("Controlla titolo, date e lunghezza dei campi.");
      return;
    }
    save(checked.data);
  }
  function phase(
    key: "warmRows" | "activationRows" | "rows" | "endRows",
    title: string,
    choices: string[][],
  ) {
    return (
      <ExerciseList
        key={i + "-" + key}
        id={key}
        title={title}
        rows={d[key] || []}
        setRows={(value) => day({ ...d, [key]: value })}
        preferred={choices}
        locked={locked || busy}
      />
    );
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
          {phase("warmRows", "Riscaldamento", warmCatalog)}
          {input(d, "warm", "Note riscaldamento (facoltative)", day, "area")}
          {phase("activationRows", "Attivazione", activationCatalog)}
          {input(
            d,
            "activation",
            "Note attivazione (facoltative)",
            day,
            "area",
          )}
          {phase("rows", "Esercizi", catalog)}
          {phase("endRows", "Finale", endCatalog)}
          {input(d, "end", "Note finale (facoltative)", day, "area")}
          {input(d, "notes", "Note del giorno", day, "area")}
        </section>
      </fieldset>
      {!locked && (
        <footer>
          {notice && (
            <span className="save-notice" role="status">
              {notice}
            </span>
          )}
          {validation && (
            <p role="alert" className="validation-error">
              {validation}
            </p>
          )}
          <button disabled={busy} className="primary" onClick={saveValidated}>
            Salva piano
          </button>
        </footer>
      )}
    </>
  );
}
function ExerciseList({
  id,
  title,
  rows,
  setRows,
  preferred,
  locked,
}: {
  id: string;
  title: string;
  rows: Row[];
  setRows: (r: Row[]) => void;
  preferred: string[][];
  locked: boolean;
}) {
  const [query, search] = useState("");
  const q = query.trim();
  const ordinary = id === "rows";
  const choices = [
    ...preferred,
    ...allExercises.filter(([name]) => !preferred.some(([n]) => n === name)),
  ];
  const matches = q
    ? choices.filter((entry) =>
        entry.join(" ").toLocaleLowerCase().includes(q.toLocaleLowerCase()),
      )
    : ordinary
      ? []
      : preferred;
  function change(index: number, row: Row) {
    setRows(rows.map((r, j) => (j === index ? row : r)));
  }
  function add(name: string) {
    if (name.trim() && rows.length < 100) {
      setRows([...rows, exercise(name.trim())]);
      search("");
    }
  }
  function move(j: number, n: number) {
    if (j === n || j < 0 || n < 0 || j >= rows.length || n >= rows.length)
      return;
    const a = rows.slice();
    a.splice(n, 0, ...a.splice(j, 1));
    setRows(a);
  }
  return (
    <div className="exercise-phase" aria-label={title}>
      <h2>
        {title} · {rows.length}
      </h2>
      {rows.map((r, j) => (
        <article
          key={j}
          draggable={!locked}
          onDragStart={(e) =>
            e.dataTransfer.setData(
              "application/x-row",
              JSON.stringify({ id, j }),
            )
          }
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            try {
              const from = JSON.parse(
                e.dataTransfer.getData("application/x-row"),
              );
              if (!locked && from.id === id) move(from.j, j);
            } catch {}
          }}
        >
          <div className="bar">
            <small>{String(j + 1).padStart(2, "0")}</small>
            <button
              aria-label={ordinary ? "Sposta su" : "Sposta su " + title}
              disabled={!j}
              onClick={() => move(j, j - 1)}
            >
              ↑
            </button>
            <button
              aria-label={ordinary ? "Sposta giù" : "Sposta giù " + title}
              disabled={j === rows.length - 1}
              onClick={() => move(j, j + 1)}
            >
              ↓
            </button>
            <button onClick={() => setRows(rows.filter((_, k) => k !== j))}>
              Rimuovi
            </button>
          </div>
          <ExerciseArtwork id={r.art} name={r.name} />
          <div className="line">
            <label>
              {ordinary
                ? "Esercizio / variante"
                : "Esercizio " + title.toLowerCase()}
              <input
                list={"choices-" + id}
                value={r.name}
                maxLength={180}
                onChange={(e) => {
                  const x = exercise(e.target.value);
                  change(j, {
                    ...r,
                    name: x.name,
                    art: x.art,
                    cue: r.cue === exercise(r.name).cue ? x.cue : r.cue,
                  });
                }}
              />
            </label>
            {(["sets", "load", "rest", "tempo"] as const).map((k) =>
              input(
                r,
                k,
                ordinary ? fields[k] : fields[k] + " · " + title,
                (v) => change(j, v),
              ),
            )}
          </div>
          <div className="grid">
            {input(
              r,
              "cue",
              ordinary ? "Istruzione" : "Istruzione · " + title,
              (v) => change(j, v),
            )}
            {input(
              r,
              "notes",
              ordinary ? "Note" : "Note · " + title,
              (v) => change(j, v),
              "area",
            )}
          </div>
        </article>
      ))}
      <datalist id={"choices-" + id}>
        {choices.map(([name, aliases]) => (
          <option key={name} value={name}>
            {aliases}
          </option>
        ))}
      </datalist>
      {!locked && (
        <>
          <label>
            {ordinary
              ? "Cerca per nome, sinonimo o attrezzo"
              : "Cerca in " + title.toLowerCase()}
            <input
              value={query}
              onChange={(e) => search(e.target.value)}
              maxLength={180}
              placeholder="Cerca nel catalogo…"
            />
          </label>
          <div className="bar">
            {matches.map(([name]) => (
              <button
                key={name}
                disabled={rows.length >= 100}
                onClick={() => add(name)}
              >
                ＋ {name}
              </button>
            ))}
            <button disabled={!q || rows.length >= 100} onClick={() => add(q)}>
              {ordinary
                ? "＋ Aggiungi a mano"
                : "＋ Aggiungi a mano · " + title}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
