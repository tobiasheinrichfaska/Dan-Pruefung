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

/** Alter in vollen Jahren am Stichtag (beide ISO-Daten), sonst null. */
export function alterAm(geburtsdatum: string, stichtag: string): number | null {
  const g = /^(\d{4})-(\d{2})-(\d{2})$/.exec(geburtsdatum);
  const t = /^(\d{4})-(\d{2})-(\d{2})$/.exec(stichtag);
  if (!g || !t) return null;
  const [gj = 0, gm = 0, gt = 0] = g.slice(1).map(Number);
  const [tj = 0, tm = 0, tt = 0] = t.slice(1).map(Number);
  const alter = tj - gj - (tm < gm || (tm === gm && tt < gt) ? 1 : 0);
  return alter >= 0 ? alter : null;
}

/**
 * Mindestalter für eine Dan-Prüfung (PO Dritter Teil § 3 Nr. 6b, S. 49): hängt davon ab, ob die
 * Schwarzgurtlaufbahn mit Dan oder Poom begann. Für Poom-Prüfungen gilt keine Untergrenze, sondern
 * „unter 15 Jahre“ — das prüft `poomAlterOk`.
 */
export function mindestalter(zielGrad: number, beginn: 'dan' | 'poom'): number | null {
  const prog = danProgramm(zielGrad);
  if (!prog) return null;
  return beginn === 'poom' ? (prog.mindestalterPoom ?? prog.mindestalterDan) : prog.mindestalterDan;
}

export type AlterPruefung =
  { ok: true } | { ok: false; grund: string } | { ok: 'unbekannt'; fehlt: string[] };

/** Prüft das Alter am Prüfungstag für die geplante Prüfung. */
export function alterPruefen(
  p: { geburtsdatum: string | null; laufbahnbeginn: 'dan' | 'poom' | null },
  art: 'dan' | 'poom',
  zielGrad: number,
  pruefungstag: string | null,
): AlterPruefung {
  const fehlt: string[] = [];
  if (!p.geburtsdatum) fehlt.push('Geburtsdatum');
  if (!pruefungstag) fehlt.push('Prüfungsdatum');
  if (art === 'dan' && !p.laufbahnbeginn) fehlt.push('Laufbahnbeginn');
  if (fehlt.length > 0 || !p.geburtsdatum || !pruefungstag) return { ok: 'unbekannt', fehlt };
  const alter = alterAm(p.geburtsdatum, pruefungstag);
  if (alter === null) return { ok: false, grund: 'Geburtsdatum oder Prüfungsdatum ungültig.' };
  if (art === 'poom') {
    return alter < 15
      ? { ok: true }
      : { ok: false, grund: 'Poom-Grade gelten nur für Anwärter unter 15 Jahre.' };
  }
  const min = mindestalter(zielGrad, p.laufbahnbeginn ?? 'dan');
  if (min === null) return { ok: false, grund: 'Ungültiger Dan-Grad.' };
  return alter >= min
    ? { ok: true }
    : {
        ok: false,
        grund: `Für den ${zielGrad}. Dan sind mindestens ${min} Jahre nötig (Alter: ${alter}).`,
      };
}
