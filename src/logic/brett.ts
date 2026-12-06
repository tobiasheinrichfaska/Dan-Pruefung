/** Geschlecht nur für die Brettstärke (PO Erster Teil § 3 Nr. 5b); null = keine Angabe. */
export type Geschlecht = 'm' | 'w';

export interface Brettstaerke {
  /** Soll-Stärken in cm; bei fehlendem Geschlecht im Alter 18–39 beide Werte, leer = keine Bruchtests/frei */
  sollCm: number[];
  /** Toleranz in cm (nur bei 2,5 und 2,0 cm) */
  toleranzCm: number;
  /** Bei Dan-Prüfungen und hohem Schwierigkeitsgrad zulässige Verringerung bis … cm; null = nicht vorgesehen */
  reduziertBisCm: number | null;
  /** Ab 4. Dan sind die Stärken frei wählbar (Nr. 5h) */
  frei: boolean;
  hinweis: string;
  quelle: string;
}

const QUELLE = 'PO 2024 (Stand 12.09.2026), Erster Teil § 3 Nr. 5b, S. 32; Nr. 5h, S. 33';

/**
 * Soll-Brettstärke je Alter am Prüfungstag und Geschlecht. `zielGrad` ist der Dan-Grad der Prüfung
 * (ab 4 frei wählbar), `null` bei Poom. Ohne Alter ergibt sich `null`.
 */
export function brettstaerke(
  alter: number | null,
  geschlecht: Geschlecht | null,
  zielGrad: number | null,
): Brettstaerke | null {
  if (alter === null || alter < 0) return null;
  const basis = { toleranzCm: 0, reduziertBisCm: null, frei: false, quelle: QUELLE };
  if (alter < 15)
    return {
      ...basis,
      sollCm: [],
      hinweis: 'Unter 15 Jahre werden keine Bruchtests durchgeführt (Nr. 5a).',
    };
  if (zielGrad !== null && zielGrad >= 4)
    return {
      ...basis,
      sollCm: [],
      frei: true,
      hinweis: 'Ab dem 4. Dan sind die Brettstärken frei wählbar (Nr. 5h).',
    };
  if (alter <= 17)
    return { ...basis, sollCm: [1.5], hinweis: 'Jugendliche ab 15 bis 17 Jahre: 1,5 cm.' };
  if (alter >= 40) return { ...basis, sollCm: [1.5], hinweis: 'Ab 40 Jahre: 1,5 cm.' };
  // 18 bis 39 Jahre
  if (geschlecht === 'm')
    return {
      ...basis,
      sollCm: [2.5],
      toleranzCm: 0.2,
      reduziertBisCm: zielGrad === null ? null : 2,
      hinweis:
        'Männer 18 bis 39 Jahre: 2,5 cm; bei Dan-Prüfungen mit hohem Schwierigkeitsgrad bis 2 cm.',
    };
  if (geschlecht === 'w')
    return {
      ...basis,
      sollCm: [2.0],
      toleranzCm: 0.2,
      reduziertBisCm: zielGrad === null ? null : 1.5,
      hinweis:
        'Frauen 18 bis 39 Jahre: 2,0 cm; bei Dan-Prüfungen mit hohem Schwierigkeitsgrad bis 1,5 cm.',
    };
  return {
    ...basis,
    sollCm: [2.5, 2.0],
    toleranzCm: 0.2,
    hinweis: 'Ohne Angabe des Geschlechts: 2,5 cm (Männer) oder 2,0 cm (Frauen), 18 bis 39 Jahre.',
  };
}

export const brettBeschreibung = (b: Brettstaerke): string =>
  b.sollCm.length === 0
    ? b.hinweis
    : `${b.sollCm.map((c) => String(c).replace('.', ',')).join(' oder ')} cm${b.toleranzCm ? ` (Toleranz ${String(b.toleranzCm).replace('.', ',')} cm)` : ''} — ${b.hinweis}`;
