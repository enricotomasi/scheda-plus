import { z } from "zod";
import { artworkById, artworkIdFor } from "./artwork.ts";
const short = z.string().max(180),
  name = short.refine((v) => !!v.trim()),
  note = z.string().max(1400);
const date = z.union([z.literal(""), z.iso.date()]);
export const student = z.object({ name, birth: date, schedule: short });
export const labels = {
  weight: "Peso (kg)",
  fat: "Massa grassa (%)",
  lean: "Massa magra (%)",
  waist: "Vita (cm)",
  hip: "Fianchi (cm)",
  arm: "Braccio (cm)",
  thigh: "Coscia (cm)",
  chest: "Torace (cm)",
};
const value = z.string().regex(/^(?:\d{1,3}([.,]\d{1,2})?)?$/);
const percent = value.refine((v) => Number(v.replace(",", ".")) <= 100);
export const measure = z
  .object({
    date: z.iso.date(),
    weight: value,
    fat: percent,
    lean: percent,
    waist: value,
    hip: value,
    arm: value,
    thigh: value,
    chest: value,
  })
  .refine((m) => Object.entries(m).some(([k, v]) => k != "date" && v));
export const fields = {
  name: "Esercizio / variante",
  sets: "Serie × rip.",
  load: "Carico",
  rest: "Recupero",
  tempo: "TUT",
  cue: "Istruzione",
  notes: "Note",
};
const row = z.object({
  name,
  sets: short,
  load: short,
  rest: short,
  tempo: short,
  cue: short,
  notes: note,
  art: z.string().refine((id) => !id || !!artworkById(id)),
});
const day = z.object({
  name: short,
  warm: note,
  activation: note,
  warmRows: z.array(row).max(100).default([]),
  activationRows: z.array(row).max(100).default([]),
  rows: z.array(row).max(100),
  endRows: z.array(row).max(100).default([]),
  end: note,
  notes: note,
});
export const plan = z
  .object({
    title: name,
    from: date,
    to: date,
    notes: note,
    days: z.array(day).min(1).max(31),
  })
  .refine((p) => !p.from || !p.to || p.from <= p.to);
export type Row = z.infer<typeof row>;
export type Day = z.infer<typeof day>;
export type Plan = z.infer<typeof plan>;
export type Student = z.infer<typeof student>;
export type Measure = z.infer<typeof measure>;
export type Saved = Plan & {
  id: number;
  student: number;
  status: "Bozza" | "Attivo" | "Archivio";
  activated: string | null;
  archived: string | null;
  version: number;
};
export const blankDay = (): Day => ({
  name: "",
  warm: "",
  activation: "",
  end: "",
  notes: "",
  warmRows: [],
  activationRows: [],
  rows: [],
  endRows: [],
});
export const emptyRow = (name = ""): Row => ({
  name,
  sets: "",
  load: "",
  rest: "",
  tempo: "",
  cue: "",
  notes: "",
  art: "",
});

// Una versione salvata rimane immutabile. Per i piani ancora in uso,
// completa soltanto i riferimenti mancanti associati a una variante esatta.
export function hydrateArtwork(p: Plan): Plan {
  const withArtwork = (r: Row): Row => ({
    ...r,
    art: r.art || artworkIdFor(r.name),
  });
  return {
    ...p,
    days: p.days.map((d) => ({
      ...d,
      warmRows: (d.warmRows || []).map(withArtwork),
      activationRows: (d.activationRows || []).map(withArtwork),
      rows: d.rows.map(withArtwork),
      endRows: (d.endRows || []).map(withArtwork),
    })),
  };
}
