/** Persisted shape. Pure data; no UI, no I/O. */
export interface DanGrad {
  /** 1..9 */
  grad: number;
  /** ISO date YYYY-MM-DD of the passed examination */
  datum: string;
}

/**
 * DVL = Danvorbereitungslehrgang (Angabe Tobias 2026-12-06). Die PO 2024 (Stand 12.09.2026) erwähnt den
 * Vorbereitungslehrgang nur in Erster Teil § 1 Nr. 3a und Dritter Teil § 3 (Anmeldung/Einverständnis),
 * macht aber keine Teilnahmepflicht o. ä. daraus — Felder bleiben daher schlicht.
 */
export interface DvlRecord {
  geplantAm: string | null;
  absolviertAm: string | null;
  notiz: string;
}

export interface Fach {
  id: string;
  name: string;
  /** flagged as one of the examination subjects (at most `rules.maxPruefungsfaecher`) */
  pruefungsfach: boolean;
}

export interface Pruefung {
  id: string;
  zielGrad: number;
  geplantAm: string | null;
  faecher: Fach[];
}

export interface Person {
  id: string;
  name: string;
  letzterDan: DanGrad | null;
  dvl: DvlRecord;
  pruefung: Pruefung | null;
}

export interface Bestand {
  version: 1;
  personen: Person[];
}

export const leererBestand = (): Bestand => ({ version: 1, personen: [] });
