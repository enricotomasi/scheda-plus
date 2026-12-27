import { emptyRow, type Plan } from "./model.ts";
import { artworkIdFor } from "./artwork.ts";
export const catalog = [
  ["Hack Squat Machine", "accosciata macchina quadricipiti spinta"],
  [
    "Panca inclinata 30° Multipower",
    "smith machine incline bench press petto spinta",
  ],
  ["Leg Curl seduto", "seated flessione gambe femorali"],
  ["Croci cavi DAP machine (seduto)", "cable fly petto"],
  ["Pulley presa inversa", "rematore seated row dorso tirata"],
  ["Alzate laterali", "lateral raises spalle"],
  ["Peck Fly Machine inversa", "reverse pec deck spalle"],
  ["Push Down sbarra", "estensioni tricipiti cavo"],
  ["Leg Press 45°", "pressa gambe spinta"],
  ["Vertical Traction inversa", "lat pulldown dorso tirata"],
  ["Leg Extension", "estensione gambe quadricipiti"],
  ["Rematore manubri su curva", "dumbbell row dorso tirata"],
  ["Parallele guidate", "assisted dips tricipiti spinta"],
  ["Shoulder Press stretta", "lento spalle spinta"],
  ["Scrollate con manubri", "shrugs dumbbell trapezio"],
  ["Curl cavo basso", "bicipiti cable curl"],
];
// Le voci delle fasi accessorie sono esercizi riutilizzabili, non prescrizioni.
export const warmCatalog = [
  ["Mobilità + core stability", "mobilita riscaldamento core"],
  ["Mobilità articolare", "mobilita spalle anche caviglie"],
  ["Camminata su tapis roulant", "treadmill camminata cardio"],
  ["Cyclette", "bike bicicletta cardio"],
  ["Ellittica", "elliptical cardio"],
  ["Vogatore", "rowing ergometro cardio"],
];
export const activationCatalog = [
  [
    "Adductor + Abductor + Lower back",
    "adduttori abduttori lombari attivazione",
  ],
  ["Adductor machine", "adduzione adduttori"],
  ["Abductor machine", "abduzione abduttori"],
  ["Lower back machine", "estensioni lombari"],
  ["Ponte glutei", "glute bridge"],
  ["Band pull-apart", "elastico spalle scapole"],
];
export const endCatalog = [
  ["Tabata addome", "addominali core finale"],
  ["Crunch", "addome addominali"],
  ["Plank", "core stability addome"],
  ["Side plank", "plank laterale core"],
  ["Dead bug", "core addome"],
  ["Reverse crunch", "crunch inverso addome"],
  ["Defaticamento", "cool down finale"],
  ["Stretching", "mobilita allungamento finale"],
];
export const allExercises = [
  ...catalog,
  ...warmCatalog,
  ...activationCatalog,
  ...endCatalog,
];
export function exercise(name: string) {
  const r = emptyRow(name);
  r.art = artworkIdFor(name);
  if (name === "Scrollate con manubri") {
    r.cue = "Solleva le spalle senza ruotarle.";
  }
  return r;
}
export function sample(): Plan {
  return {
    title: "Forza e controllo",
    notes: "",
    from: "",
    to: "",
    days: [0, 8].map((start) => ({
      name: "",
      warm: "",
      activation: "",
      end: "",
      warmRows: [exercise("Mobilità + core stability")],
      activationRows: [
        { ...exercise("Adductor + Abductor + Lower back"), sets: "3×15" },
      ],
      endRows: [{ ...exercise("Tabata addome"), sets: "4′" }],
      notes: "",
      rows: catalog.slice(start, start + 8).map(([name], i) => {
        const r = exercise(name);
        r.sets =
          i < 2
            ? "10-8-6-4"
            : i < 4
              ? "4×6/8"
              : i === 7
                ? "3×21 (7-14-21)"
                : i === 4 || (start && i === 6)
                  ? "3×8/10"
                  : "3×6/8";
        if (i < 2) r.tempo = "3-0-3";
        if (i === (start ? 4 : 5))
          r.cue = "3 secondi di isometria su ogni ripetizione";
        return r;
      }),
    })),
  };
}
