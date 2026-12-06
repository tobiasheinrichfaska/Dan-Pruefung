/**
 * Gemeinsame Gradfolge Kup → Dan (PO 2024, Erster Teil § 1 Nr. 5, S. 4).
 * 10. Kup (niedrigster) … 1. Kup, dann 1. … 9. Dan. Poom 1–3 (Kinder/Jugendliche unter 15 Jahre) wird
 * Annahme: gleichrangig mit dem gleichnamigen Dan einsortiert (Poom n = Dan n).
 */
export type StufenArt = 'kup' | 'poom' | 'dan';

export interface Stufe {
  art: StufenArt;
  grad: number;
}

export const KUP_MAX = 10;
export const DAN_MAX = 9;
export const POOM_MAX = 3;

const maxJeArt: Record<StufenArt, number> = { kup: KUP_MAX, poom: POOM_MAX, dan: DAN_MAX };

export const istStufe = (s: Stufe): boolean =>
  (s.art === 'kup' || s.art === 'poom' || s.art === 'dan') &&
  Number.isInteger(s.grad) &&
  s.grad >= 1 &&
  s.grad <= maxJeArt[s.art];

/**
 * Lage in der Gradfolge: 10. Kup = 0, 1. Kup = 9, 1. Dan = 10 … 9. Dan = 18.
 * Poom n hat denselben Index wie Dan n. Ungültige Stufen ergeben `null`.
 */
export function gradIndex(s: Stufe): number | null {
  if (!istStufe(s)) return null;
  return s.art === 'kup' ? KUP_MAX - s.grad : KUP_MAX + s.grad - 1;
}

/** Negativ, wenn a unter b liegt; 0 bei gleicher Lage; `null` bei ungültigen Stufen. */
export function vergleiche(a: Stufe, b: Stufe): number | null {
  const x = gradIndex(a);
  const y = gradIndex(b);
  return x === null || y === null ? null : x - y;
}

/** Alle Stufen in aufsteigender Reihenfolge (ohne Poom): 10. Kup … 1. Kup, 1. … 9. Dan. */
export const gradFolge: readonly Stufe[] = [
  ...Array.from({ length: KUP_MAX }, (_, i): Stufe => ({ art: 'kup', grad: KUP_MAX - i })),
  ...Array.from({ length: DAN_MAX }, (_, i): Stufe => ({ art: 'dan', grad: i + 1 })),
];

export const gradName = (s: Stufe): string =>
  `${s.grad}. ${s.art === 'kup' ? 'Kup' : s.art === 'poom' ? 'Poom' : 'Dan'}`;

/** Die nächsthöhere Stufe in `gradFolge` (Poom führt zum gleichnamigen Dan weiter). */
export function naechste(s: Stufe): Stufe | null {
  const i = gradIndex(s);
  if (i === null) return null;
  return gradFolge[i + 1] ?? null;
}
