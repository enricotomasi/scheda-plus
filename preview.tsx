import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { type Saved, type Row, fields } from "./model.ts";
import { artworkById } from "./artwork.ts";
import { ArtworkCredit } from "./artwork-view.tsx";
export function Preview({
  person,
  plan,
  close,
}: {
  person: string;
  plan: Saved;
  close: () => void;
}) {
  const [format, set] = useState("A4");
  const mini = format !== "A4",
    double = format === "Doppia";
  const probe = useRef<HTMLDivElement>(null);
  const [pages, split] = useState<ReactNode[]>([]);
  const [oversize, flag] = useState(false);
  const [fits, allow] = useState(true);
  const [printing, setPrinting] = useState(false);
  const [printError, setPrintError] = useState("");
  async function printSheets() {
    setPrintError("");
    setPrinting(true);
    try {
      const images = Array.from(document.querySelectorAll<HTMLImageElement>(".sheet img"));
      await Promise.all(images.map((img) => img.decode()));
      if (images.some((img) => !img.naturalWidth)) throw Error("image");
      window.print();
    } catch {
      setPrintError("Non è stato possibile caricare tutte le illustrazioni. Riprova.");
    } finally { setPrinting(false); }
  }
  const days = plan.days.map((d, i) => {
    const head = (
      <div className="heading">
        <b>
          {person} · {plan.title}
        </b>
        <h2>{d.name || "Giorno " + (i + 1)}</h2>
        {[plan.from, plan.to].filter(Boolean).join(" → ")}
      </div>
    );
    const blocks: ReactNode[] = [];
    function add(title: string, v: string) {
      if (v)
        blocks.push(
          <>
            <b>{title}</b> {v}
          </>,
        );
    }
    add("Piano", plan.notes);
    function addExercises(title: string, rows: Row[], numbered = false) {
      rows.forEach((r, j) => {
        const art = !mini ? artworkById(r.art) : undefined;
        blocks.push(
          <>
            {!j && <h3>{title}</h3>}
            {art && <img className="print-art" src={art.src} alt={"Illustrazione: "+r.name} width="134" height="60" />}
            <b>
              {numbered ? j + 1 + ". " : ""}
              {r.name}
            </b>{" "}
            {r.sets}
            {(["load", "rest", "tempo", "cue", "notes"] as const).map(
              (k) =>
                r[k] && (
                  <span key={k}>
                    {" "}
                    · {fields[k]} {r[k]}
                  </span>
                ),
            )}
            {art && <div className="credit"><ArtworkCredit art={art}/></div>}
          </>,
        );
      });
    }
    add("Riscaldamento", d.warm);
    addExercises("Riscaldamento", d.warmRows || []);
    add("Attivazione", d.activation);
    addExercises("Attivazione", d.activationRows || []);
    addExercises("Esercizi", d.rows, true);
    add("Finale", d.end);
    addExercises("Finale", d.endRows || []);
    add("Note", d.notes);
    return {
      head,
      blocks: blocks.map((b, k) => (
        <div className="block" key={k}>
          {b}
        </div>
      )),
    };
  });
  useLayoutEffect(() => {
    const output: ReactNode[] = [];
    let paired = true,
      large = false;
    days.forEach(({ head, blocks }, i) => {
      const el = probe.current!.children[i];
      const available =
        el.clientHeight - el.children[0].getBoundingClientRect().height - 4;
      let used = 0,
        part: ReactNode[] = [];
      function finish() {
        output.push(
          <div className="paper" key={output.length}>
            {head}
            {part}
          </div>,
        );
      }
      blocks.forEach((b, j) => {
        const h = el.children[j + 1].getBoundingClientRect().height;
        if (h > available || available < 0) {
          large = true;
          paired = false;
        }
        if (used + h > available && part.length) {
          finish();
          paired = false;
          part = [];
          used = 0;
        }
        used += h;
        part.push(b);
      });
      finish();
    });
    flag(large);
    allow(paired);
    split(output);
    if (double && !paired) set("Mini");
  }, [format, plan]);
  return (
    <div className={mini ? "mini" : "full"}>
      <style>
        {"@page {size: " +
          (double ? "A4 landscape" : mini ? "A5 portrait" : "A4 portrait") +
          "; margin:0}"}
      </style>
      <div className="tools bar">
        <button onClick={close}>← Torna al piano</button>
        {["A4", "Mini", "Doppia"].map((f, i) => (
          <button
            key={f}
            className={f === format ? "primary" : ""}
            onClick={() => set(f)}
          >
            {["A4 illustrata", "Mini A5", "Mini doppia"][i]}
          </button>
        ))}
        {oversize && (
          <b>Un riquadro supera la pagina. Riduci il testo o cambia formato.</b>
        )}
        <button
          className="primary"
          disabled={printing || oversize || pages.length === 0}
          onClick={printSheets}
        >
          Stampa / Salva PDF
        </button>
        {printError && <p role="alert">{printError}</p>}
        {mini && !fits && "Giorno su più pagine: usa Mini A5."}
      </div>
      <div className="probe" ref={probe}>
        {days.map((d, i) => (
          <div key={i} className="paper">
            {d.head}
            {d.blocks}
          </div>
        ))}
      </div>
      <div className="paper-scroll">{outputSheets()}</div>
    </div>
  );
  function outputSheets() {
    return pages.map((p, i) =>
      double && i % 2 ? null : (
        <div className={"sheet " + (double ? "pair" : "")} key={i}>
          {p}
          {double && pages[i + 1]}
        </div>
      ),
    );
  }
}
