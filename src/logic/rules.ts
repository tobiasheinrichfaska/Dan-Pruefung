/**
 * Regeln als Daten (Workspace-Prinzip). Jede Zahl trägt ihre Fundstelle (`quelle`).
 *
 * Grundlage: DTU „Prüfungsordnung für Kup-, Poom- und Dangrade (PO 2024)“, Nr. 10.1,
 * Änderung „Stand: Beschluss der Mitgliederversammlung vom 12.09.2026“ (52 Seiten),
 * https://www.dtu.de/fileadmin/Downloads/Ordnungen/2026/10.1_PO_Stand_12.09.2026.pdf
 * (die PDF liegt nicht im Repo). Gilt die Fassung noch? Vor Prüfungen auf dtu.de gegenprüfen.
 */
export const POQUELLE = {
  titel: 'DTU Prüfungsordnung für Kup-, Poom- und Dangrade (PO 2024), Nr. 10.1',
  stand: '2026-09-12',
  hinweis: 'Beschluss der Mitgliederversammlung vom 12.09.2026; Urfassung MV 02.03.2024',
} as const;

export interface DanProgramm {
  grad: number;
  /** Mindestzeit seit letzter Graduierung in Jahren */
  vorbereitungJahre: number;
  /** Mindestalter, wenn die Schwarzgurtlaufbahn mit einem Dangrad begann (null = keine Angabe) */
  mindestalterDan: number | null;
  /** Mindestalter, wenn die Laufbahn mit einem Poomgrad begann (null = keine Angabe) */
  mindestalterPoom: number | null;
  /** Zulassung kann der Landesverband zusätzlich festlegen (Dritter Teil § 3 Nr. 2) */
  zulassungDurchLV: boolean;
  /** Wahlpflichtprogramm: wie viele Optionen aus wie vielen auszuwählen sind */
  wahlpflicht: { auswahl: number; aus: number };
  /** Bruchtest-Anforderung im Wortlaut (bei Grad 6–9 nur als Wahloption Nr. 12) */
  bruchtest: string;
  quelle: string;
}

const T = 'PO 2024 (Stand 12.09.2026)';

export const danProgramme: readonly DanProgramm[] = [
  {
    grad: 1,
    vorbereitungJahre: 1,
    mindestalterDan: 15,
    mindestalterPoom: null,
    zulassungDurchLV: true,
    wahlpflicht: { auswahl: 2, aus: 11 },
    bruchtest:
      '3 verschiedene Techniken nach eigener Wahl; hierbei muss eine 2er-Kombination gezeigt werden',
    quelle: `${T}, Erster Teil § 2, S. 15; Dritter Teil § 3 Nr. 6, S. 49`,
  },
  {
    grad: 2,
    vorbereitungJahre: 1,
    mindestalterDan: 16,
    mindestalterPoom: 15,
    zulassungDurchLV: true,
    wahlpflicht: { auswahl: 2, aus: 11 },
    bruchtest:
      '4 verschiedene Techniken nach eigener Wahl; hierbei muss eine 2er-Kombination sowie eine Sprungtechnik gezeigt werden',
    quelle: `${T}, Erster Teil § 2, S. 16; Dritter Teil § 3 Nr. 6, S. 49`,
  },
  {
    grad: 3,
    vorbereitungJahre: 2,
    mindestalterDan: 18,
    mindestalterPoom: 15,
    zulassungDurchLV: true,
    wahlpflicht: { auswahl: 2, aus: 11 },
    bruchtest:
      '5 verschiedene Techniken nach eigener Wahl; hierbei muss eine 3er-Kombination sowie 2 verschiedene Sprungtechniken gezeigt werden',
    quelle: `${T}, Erster Teil § 2, S. 17; Dritter Teil § 3 Nr. 6, S. 49`,
  },
  {
    grad: 4,
    vorbereitungJahre: 3,
    mindestalterDan: 21,
    mindestalterPoom: 18,
    zulassungDurchLV: true,
    wahlpflicht: { auswahl: 2, aus: 11 },
    bruchtest: 'Technik(en) mit erhöhtem Schwierigkeitsgrad nach eigener Wahl',
    quelle: `${T}, Erster Teil § 2, S. 18; Dritter Teil § 3 Nr. 6, S. 49`,
  },
  {
    grad: 5,
    vorbereitungJahre: 4,
    mindestalterDan: 25,
    mindestalterPoom: 22,
    zulassungDurchLV: true,
    wahlpflicht: { auswahl: 2, aus: 11 },
    bruchtest: 'Technik(en) mit erhöhtem Schwierigkeitsgrad nach eigener Wahl',
    quelle: `${T}, Erster Teil § 2, S. 19; Dritter Teil § 3 Nr. 6, S. 49`,
  },
  {
    grad: 6,
    vorbereitungJahre: 5,
    mindestalterDan: 30,
    mindestalterPoom: 30,
    zulassungDurchLV: false,
    wahlpflicht: { auswahl: 3, aus: 12 },
    bruchtest: 'Wahloption 12: Technik(en) mit erhöhtem Schwierigkeitsgrad nach eigener Wahl',
    quelle: `${T}, Erster Teil § 2, S. 20; Dritter Teil § 3 Nr. 6, S. 49`,
  },
  {
    grad: 7,
    vorbereitungJahre: 6,
    mindestalterDan: 36,
    mindestalterPoom: 36,
    zulassungDurchLV: false,
    wahlpflicht: { auswahl: 3, aus: 12 },
    bruchtest: 'Wahloption 12: Technik(en) mit erhöhtem Schwierigkeitsgrad nach eigener Wahl',
    quelle: `${T}, Erster Teil § 2, S. 21; Dritter Teil § 3 Nr. 6, S. 49`,
  },
  {
    grad: 8,
    vorbereitungJahre: 7,
    mindestalterDan: 44,
    mindestalterPoom: 44,
    zulassungDurchLV: false,
    wahlpflicht: { auswahl: 3, aus: 12 },
    bruchtest: 'Wahloption 12: Technik(en) mit erhöhtem Schwierigkeitsgrad nach eigener Wahl',
    quelle: `${T}, Erster Teil § 2, S. 22; Dritter Teil § 3 Nr. 6, S. 49`,
  },
  {
    grad: 9,
    vorbereitungJahre: 8,
    mindestalterDan: 54,
    mindestalterPoom: 54,
    zulassungDurchLV: false,
    wahlpflicht: { auswahl: 3, aus: 12 },
    bruchtest: 'Wahloption 12: Technik(en) mit erhöhtem Schwierigkeitsgrad nach eigener Wahl',
    quelle: `${T}, Erster Teil § 2, S. 23; Dritter Teil § 3 Nr. 6, S. 49`,
  },
];

/** Bonusregelung (Zweiter Teil § 2 Nr. 8, S. 39–40) — Grundlage für die spätere Bonusnote. */
export const bonusRegel = {
  /** Summe, ab der Bonus berücksichtigt wird (Dan-Anwärter) */
  schwelleDan: 2.0,
  schwellePoom: 1.0,
  /** höchstens eine Nein-Bewertung je Prüfung kann ausgeglichen werden */
  maxAusgleicheJePruefung: 1,
  /** höchstens so viele Breitensportlehrgänge zählen */
  maxLehrgaenge: 5,
  /** Wert je Breitensportlehrgang (Ausrichter DTU oder LV) */
  wertLehrgang: 0.2,
  /** Lizenzen müssen am Prüfungstag gültig sein; Lehrgänge innerhalb der Vorbereitungszeit */
  quelle: `${T}, Zweiter Teil § 2 Nr. 8, S. 39–40`,
} as const;

export const rules = {
  /** Vorgabe Tobias 2026-12-06: beliebig viele Fächer, höchstens 5 als Prüfungsfächer gekennzeichnet */
  maxPruefungsfaecher: 5,
  minDan: 1,
  maxDan: 9,
  /** Poom 1–3 für Kinder/Jugendliche unter 15 Jahre (PO Erster Teil § 1 Nr. 5b, S. 4) */
  maxPoom: 3,
  /** Verkürzung der Vorbereitungszeit um bis zu 14 Kalendertage wird toleriert (Dritter Teil § 3 Nr. 7, S. 50) */
  toleranzTage: 14,
  /** Wiederholung nicht bestandener Dan-Prüfung frühestens nach 3 Monaten (Zweiter Teil § 2 Nr. 12b, S. 41) */
  wiederholungMonate: 3,
} as const;

export const danProgramm = (grad: number): DanProgramm | undefined =>
  danProgramme.find((p) => p.grad === grad);
