import type { Bestand } from './model.ts';
import type { Result } from './actions.ts';
import { bestandLesen } from './speicher.ts';

/** Format der Sicherungsdatei (rein lokal, kein Datenaustausch mit Dritten). */
export const SICHERUNG_APP = 'dan-pruefung';
export const SICHERUNG_VERSION = 1;

export function sicherungErstellen(b: Bestand, erstelltAm: Date): string {
  return JSON.stringify(
    {
      app: SICHERUNG_APP,
      sicherungVersion: SICHERUNG_VERSION,
      erstelltAm: erstelltAm.toISOString(),
      bestand: b,
    },
    null,
    2,
  );
}

/** Dateiname mit Datum, ohne Personendaten. */
export const sicherungDateiname = (d: Date): string =>
  `dan-pruefung-sicherung-${d.toISOString().slice(0, 10)}.json`;

export function sicherungLesen(json: string): Result<Bestand> {
  let roh: unknown;
  try {
    roh = JSON.parse(json);
  } catch {
    return { ok: false, error: 'Die Datei ist kein gültiges JSON.' };
  }
  if (typeof roh !== 'object' || roh === null || Array.isArray(roh))
    return { ok: false, error: 'Die Datei hat nicht das erwartete Format.' };
  const r = roh as Record<string, unknown>;
  if (r.app !== SICHERUNG_APP) return { ok: false, error: 'Das ist keine Dan-Prüfung-Sicherung.' };
  if (r.sicherungVersion !== SICHERUNG_VERSION)
    return { ok: false, error: 'Unbekannte Version der Sicherungsdatei.' };
  return bestandLesen(JSON.stringify(r.bestand));
}
