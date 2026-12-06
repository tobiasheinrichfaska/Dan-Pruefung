import { bonusRegel } from './rules';

const Q = 'PO 2024 (Stand 12.09.2026), Zweiter Teil § 2 Nr. 8e, S. 40';

export type BonusGruppe = 'kampfrichter' | 'bildung' | 'dosb' | 'pruefer';

export interface BonusLizenz {
  id: string;
  gruppe: BonusGruppe;
  /** nur Reihenfolge bei gleichem Wert innerhalb der Gruppe (die PO legt sie nicht fest); es zählt der höchste Wert */
  rang: number;
  name: string;
  wert: number;
  /** gilt nur für 1.–3. Poom, bei Dan-Graden ignoriert */
  nurPoom: boolean;
  quelle: string;
}

/**
 * Lizenzzeilen aus Nr. 8e. Nr. 8d: nur in Kampfrichter- und Bildungswesen sowie im Bereich
 * "Nicht fachspezifische DOSB-Trainer-Lizenzen" zählt jeweils nur die höchstrangige Lizenz.
 * Unsicherheit: WT-Coach steht in der Tabelle unter "Kampfrichterwesen" und ist daher dort
 * eingeordnet; bei gleichem Wert 0,6 wie die Landes-Lizenz ist der Rang zwischen beiden
 * nicht festgelegt (hier: WT-Coach über Landes, unter Bundes). Gleiches gilt für
 * TKD-Lehrer / Trainerassistent / Schulsportlehrer (alle 0,5). Die Prüferlizenzstufen C, B, A
 * stehen als eine Zeile mit 0,3 (Prüfungswesen, von 8d nicht erfasst).
 */
export const bonusKatalog: readonly BonusLizenz[] = [
  {
    id: 'kr-anwaerter',
    gruppe: 'kampfrichter',
    rang: 1,
    name: 'Kampfrichter-Anwärterlizenz',
    wert: 0.4,
    nurPoom: false,
    quelle: Q,
  },
  {
    id: 'kr-landes',
    gruppe: 'kampfrichter',
    rang: 2,
    name: 'Landes-Kampfrichter-Lizenz (je nach LV C-, B- oder A-Lizenz)',
    wert: 0.6,
    nurPoom: false,
    quelle: Q,
  },
  {
    id: 'wt-coach',
    gruppe: 'kampfrichter',
    rang: 3,
    name: 'WT-Coach-Lizenz',
    wert: 0.6,
    nurPoom: false,
    quelle: Q,
  },
  {
    id: 'kr-bundes',
    gruppe: 'kampfrichter',
    rang: 4,
    name: 'Bundes-Kampfrichter-Lizenz',
    wert: 0.8,
    nurPoom: false,
    quelle: Q,
  },
  {
    id: 'wt-kampfrichter',
    gruppe: 'kampfrichter',
    rang: 5,
    name: 'WT-Kampfrichter-Lizenz',
    wert: 1.5,
    nurPoom: false,
    quelle: Q,
  },
  {
    id: 'trainerassistent',
    gruppe: 'bildung',
    rang: 1,
    name: 'Trainerassistent TKD',
    wert: 0.5,
    nurPoom: true,
    quelle: Q,
  },
  {
    id: 'tkd-lehrer',
    gruppe: 'bildung',
    rang: 2,
    name: 'TKD-Lehrer / ETU-Instructor TKD',
    wert: 0.5,
    nurPoom: false,
    quelle: Q,
  },
  {
    id: 'schulsport',
    gruppe: 'bildung',
    rang: 3,
    name: 'TKD-Schulsportlehrer-Lizenz',
    wert: 0.5,
    nurPoom: false,
    quelle: Q,
  },
  {
    id: 'trainer-c',
    gruppe: 'bildung',
    rang: 4,
    name: 'Trainer "C" TKD-Lizenz (1. Lizenzstufe) oder Bundesjugendleiter-Lizenz',
    wert: 0.8,
    nurPoom: false,
    quelle: Q,
  },
  {
    id: 'trainer-b',
    gruppe: 'bildung',
    rang: 5,
    name: 'Trainer "B" TKD-Lizenz (2. Lizenzstufe)',
    wert: 1.0,
    nurPoom: false,
    quelle: Q,
  },
  {
    id: 'trainer-a',
    gruppe: 'bildung',
    rang: 6,
    name: 'Trainer "A" TKD-Lizenz (3. Lizenzstufe)',
    wert: 1.2,
    nurPoom: false,
    quelle: Q,
  },
  {
    id: 'diplomtrainer',
    gruppe: 'bildung',
    rang: 7,
    name: 'Diplomtrainer TKD (4. Lizenzstufe)',
    wert: 1.5,
    nurPoom: false,
    quelle: Q,
  },
  {
    id: 'dosb-nicht-fachspezifisch',
    gruppe: 'dosb',
    rang: 1,
    name: 'Nicht-fachspezifische DOSB-Trainer-Lizenz',
    wert: 0.2,
    nurPoom: false,
    quelle: Q,
  },
  {
    id: 'pruefer-cba',
    gruppe: 'pruefer',
    rang: 1,
    name: 'Prüferlizenzstufen C, B, A',
    wert: 0.3,
    nurPoom: false,
    quelle: Q,
  },
];

export interface BonusEingabe {
  lizenzIds: string[];
  lehrgaenge: number;
}

export interface BonusErgebnis {
  summe: number;
  schwelle: number;
  erreicht: boolean;
  kannAusgleichen: boolean;
  angerechnet: string[];
}

const runde1 = (x: number): number => Math.round(x * 10) / 10;

/**
 * Bonusauswertung für Dan- (1–9) und Poom-Anwärter (1–3); Quelle: PO 2024 (Stand 12.09.2026),
 * Zweiter Teil § 2 Nr. 8b/8e, S. 39–40. Schwelle: Dan 2,0, Poom 1,0.
 */
export const bonusAuswertung = (
  eingabe: BonusEingabe,
  grad: number,
  art: 'dan' | 'poom' = 'dan',
): BonusErgebnis => {
  const istPoom = art === 'poom';
  const schwelle = istPoom ? bonusRegel.schwellePoom : bonusRegel.schwelleDan;
  const hoechstens = istPoom ? 3 : 9;
  if (!Number.isInteger(grad) || grad < 1 || grad > hoechstens) {
    return { summe: 0, schwelle, erreicht: false, kannAusgleichen: false, angerechnet: [] };
  }
  const ids = new Set(eingabe.lizenzIds);
  const besteJeGruppe = new Map<BonusGruppe, BonusLizenz>();
  for (const l of bonusKatalog) {
    if (!ids.has(l.id) || (!istPoom && l.nurPoom)) continue;
    const bisher = besteJeGruppe.get(l.gruppe);
    // Entscheidung Tobias 2026-12-06: je Gruppe zählt die Lizenz mit dem höchsten Wert; `rang` nur bei Gleichstand.
    if (!bisher || l.wert > bisher.wert || (l.wert === bisher.wert && l.rang > bisher.rang))
      besteJeGruppe.set(l.gruppe, l);
  }
  const angerechnet = [...besteJeGruppe.values()].map((l) => l.id);
  let summe = 0;
  for (const l of besteJeGruppe.values()) summe += l.wert;
  const anzahl = Math.min(
    Math.max(Math.floor(eingabe.lehrgaenge) || 0, 0),
    bonusRegel.maxLehrgaenge,
  );
  summe = runde1(summe + anzahl * bonusRegel.wertLehrgang);
  const erreicht = summe >= schwelle;
  return { summe, schwelle, erreicht, kannAusgleichen: erreicht, angerechnet };
};
