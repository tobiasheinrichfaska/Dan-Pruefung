import type { Bruchtest } from './bruchtest.ts';
import type { Geschlecht } from './brett.ts';
import type { Uebung } from './einschritt.ts';
import type { Stufe } from './grade.ts';
import { leererKatalog, type Katalog, type Sprache } from './katalog.ts';

/** Persisted shape. Pure data; no UI, no I/O. */
import type { StufenArt } from './grade.ts';

/** Art einer Prüfung bzw. des Laufbahnbeginns (Kup-Prüfungen sind nicht Teil der Planung) */
export type GradArt = 'dan' | 'poom';

export interface DanGrad {
  /** Kup, Poom (unter 15 Jahre) oder Dan */
  art: StufenArt;
  /** Kup 1..10, Poom 1..3, Dan 1..9 */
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
  /** Poom- oder Dan-Prüfung */
  art: GradArt;
  zielGrad: number;
  geplantAm: string | null;
  faecher: Fach[];
  /** geplante Bruchtests (Freitext-Ansage, Art, Kombination), geprüft mit `pruefeBruchtests` */
  bruchtests: Bruchtest[];
  /** gewählte Wahlpflicht-Optionen (Nummern aus `wahlProgramm`) des Zielgrads */
  wahloptionen: number[];
  /** festes 1-Schritt-Kampf-Programm (geordnet, keine Zufallsauswahl) */
  einSchritt: Uebung[];
}

/** Bonuspunkte-Angaben (PO Zweiter Teil § 2 Nr. 8): Lizenz-IDs aus `bonusKatalog` + Zahl der Lehrgänge */
export interface BonusAngaben {
  lizenzIds: string[];
  lehrgaenge: number;
}

export interface Person {
  id: string;
  name: string;
  letzterDan: DanGrad | null;
  /** ISO-Datum; nur lokal im Vault gespeichert, nie im Repo (öffentliches Projekt) */
  geburtsdatum: string | null;
  /** nur für die Brettstärke (PO Nr. 5b); lokal im Vault, null = keine Angabe */
  geschlecht: Geschlecht | null;
  /** Mit welchem Grad begann die Schwarzgurtlaufbahn (PO Dritter Teil § 3 Nr. 6b, S. 49) */
  laufbahnbeginn: GradArt | null;
  dvl: DvlRecord;
  bonus: BonusAngaben;
  pruefung: Pruefung | null;
}

export interface Bestand {
  version: 1;
  personen: Person[];
  /** eigene Liste für Stellungen und Techniken (gilt für alle Personen) */
  katalog: Katalog;
  /** Schreibweise der aufgebauten Bezeichnungen */
  sprache: Sprache;
  /** Überschreibung des Nutzers: Vorlagen-ID → andere Stufe; die ausgelieferte Zuordnung bleibt unverändert */
  vorlagenZuordnung: Record<string, Stufe>;
}

export const leererBestand = (): Bestand => ({
  version: 1,
  personen: [],
  katalog: leererKatalog(),
  sprache: 'de',
  vorlagenZuordnung: {},
});
