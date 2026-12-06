import { danProgramm, rules } from './rules.ts';

/**
 * Frühester Prüfungstermin für `zielGrad`: letzter Dan + Vorbereitungszeit (Stichtagsprinzip),
 * abzüglich der tolerierten 14 Kalendertage (PO Dritter Teil § 3 Nr. 6–7, S. 49–50).
 * Gibt `null` zurück, wenn Grad oder Datum ungültig sind.
 */
export function fruehesterTermin(letzterDanDatum: string, zielGrad: number): string | null {
  const prog = danProgramm(zielGrad);
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(letzterDanDatum);
  if (!prog || !m) return null;
  const [, jahr = '', monat = '', tag = ''] = m;
  const d = new Date(Date.UTC(+jahr + prog.vorbereitungJahre, +monat - 1, +tag));
  if (Number.isNaN(d.getTime())) return null;
  d.setUTCDate(d.getUTCDate() - rules.toleranzTage);
  return d.toISOString().slice(0, 10);
}
