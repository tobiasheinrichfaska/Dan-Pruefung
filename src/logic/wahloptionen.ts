/**
 * Wahlpflicht-Optionen (Wahlbereiche) der Prüfungsprogramme Kup 8–1 und Dan 1–9.
 * Texte wörtlich aus der DTU-PO 2024 (Stand 12.09.2026). Poom-Grade 1–3 haben
 * dieselbe Prüfung wie Dan 1–3 und werden nicht extra geführt.
 */

export interface GradRef {
  art: 'kup' | 'dan';
  grad: number;
}

export interface Wahloption {
  nr: number;
  bereich: string;
  text: string;
}

export interface WahlProgramm {
  grad: GradRef;
  /** Anzahl der auszuwählenden Optionen. */
  auswahl: number;
  /** Anzahl der aufgeführten Optionen. */
  aus: number;
  optionen: readonly Wahloption[];
  quelle: string;
}

export const wahlProgramme: readonly WahlProgramm[] = [
  {
    grad: { art: 'kup', grad: 1 },
    auswahl: 1,
    aus: 9,
    optionen: [
      { nr: 1, bereich: 'Technik', text: '1-Schritt-Kampf (mind. 8 versch. Übungen)' },
      {
        nr: 2,
        bereich: 'Technik',
        text: '2-Schritt-Kampf und/oder 3-Schritt-Kampf (mind. 8 versch. Übungen)',
      },
      {
        nr: 3,
        bereich: 'Technik',
        text: 'Formen-Applikation mit eigenen Partnern (mind. 3 Sequenzen)',
      },
      { nr: 4, bereich: 'Technik', text: 'Form in Anwendung mit Partnern' },
      {
        nr: 5,
        bereich: 'Technik',
        text: '2 zusätzliche Formen aus dem Vorprogramm nach eigener Wahl',
      },
      { nr: 6, bereich: 'Zweikampf', text: '1-Schritt-Kampf' },
      {
        nr: 7,
        bereich: 'Zweikampf',
        text: 'Sparring mit einfacher technischer und/oder taktischer Aufgabenstellung (1 Runde lt. WOZ)',
      },
      { nr: 8, bereich: 'Zweikampf', text: 'Freies Sparring (1 Runde lt. WOZ)' },
      {
        nr: 9,
        bereich: 'Selbstverteidigung',
        text: 'Abwehr gegen freie unbewaffnete und bewaffnete Angriffe',
      },
    ],
    quelle: 'PO 2024 (Stand 12.09.2026), Erster Teil § 2, S. 14',
  },
  {
    grad: { art: 'kup', grad: 2 },
    auswahl: 1,
    aus: 9,
    optionen: [
      { nr: 1, bereich: 'Technik', text: '1-Schritt-Kampf (mind. 8 versch. Übungen)' },
      {
        nr: 2,
        bereich: 'Technik',
        text: '2-Schritt-Kampf und/oder 3-Schritt-Kampf (mind. 8 versch. Übungen)',
      },
      {
        nr: 3,
        bereich: 'Technik',
        text: 'Formen-Applikation mit eigenen Partnern (mind. 3 Sequenzen)',
      },
      { nr: 4, bereich: 'Technik', text: 'Form in Anwendung mit Partnern' },
      {
        nr: 5,
        bereich: 'Technik',
        text: '2 zusätzliche Formen aus dem Vorprogramm nach eigener Wahl',
      },
      { nr: 6, bereich: 'Zweikampf', text: '1-Schritt-Kampf' },
      {
        nr: 7,
        bereich: 'Zweikampf',
        text: 'Sparring mit einfacher Aufgabenstellung (1 Runde lt. WOZ)',
      },
      { nr: 8, bereich: 'Zweikampf', text: 'Freies Sparring (1 Runde lt. WOZ)' },
      {
        nr: 9,
        bereich: 'Selbstverteidigung',
        text: 'Abwehr gegen freie unbewaffnete und bewaffnete Angriffe',
      },
    ],
    quelle: 'PO 2024 (Stand 12.09.2026), Erster Teil § 2, S. 13',
  },
  {
    grad: { art: 'kup', grad: 3 },
    auswahl: 1,
    aus: 9,
    optionen: [
      { nr: 1, bereich: 'Technik', text: '1-Schritt-Kampf (mind. 8 versch. Übungen)' },
      {
        nr: 2,
        bereich: 'Technik',
        text: '2-Schritt-Kampf und/oder 3-Schritt-Kampf (mind. 8 versch. Übungen)',
      },
      {
        nr: 3,
        bereich: 'Technik',
        text: 'Formen-Applikation mit eigenen Partnern (mind. 3 Sequenzen)',
      },
      { nr: 4, bereich: 'Technik', text: 'Form in Anwendung mit Partnern' },
      {
        nr: 5,
        bereich: 'Technik',
        text: '2 zusätzliche Formen aus dem Vorprogramm nach eigener Wahl',
      },
      { nr: 6, bereich: 'Zweikampf', text: '1-Schritt-Kampf' },
      {
        nr: 7,
        bereich: 'Zweikampf',
        text: 'Sparring mit einfacher Aufgabenstellung (1 Runde lt. WOZ)',
      },
      { nr: 8, bereich: 'Zweikampf', text: 'Freies Sparring (1 Runde lt. WOZ)' },
      {
        nr: 9,
        bereich: 'Selbstverteidigung',
        text: 'Freie Abwehr von Angriffen aus allen Distanzen + Abwehr gegen abgesprochene Angriffe in der Bodenlage; Abwehr gegen freie unbewaffnete und bewaffnete Angriffe',
      },
    ],
    quelle: 'PO 2024 (Stand 12.09.2026), Erster Teil § 2, S. 12',
  },
  {
    grad: { art: 'kup', grad: 4 },
    auswahl: 1,
    aus: 9,
    optionen: [
      { nr: 1, bereich: 'Technik', text: '1-Schritt-Kampf (mind. 8 versch. Übungen)' },
      {
        nr: 2,
        bereich: 'Technik',
        text: '2-Schritt-Kampf und/oder 3-Schritt-Kampf (mind. 8 versch. Übungen)',
      },
      {
        nr: 3,
        bereich: 'Technik',
        text: 'Formen-Applikation mit eigenen Partnern (mind. 3 Sequenzen)',
      },
      { nr: 4, bereich: 'Technik', text: 'Form in Anwendung mit Partnern' },
      {
        nr: 5,
        bereich: 'Technik',
        text: '2 zusätzliche Formen aus dem Vorprogramm nach eigener Wahl',
      },
      { nr: 6, bereich: 'Zweikampf', text: '1-Schritt-Kampf' },
      {
        nr: 7,
        bereich: 'Zweikampf',
        text: 'Sparring mit einfacher Aufgabenstellung (1 Runde lt. WOZ)',
      },
      { nr: 8, bereich: 'Zweikampf', text: 'Freies Sparring (1 Runde lt. WOZ)' },
      {
        nr: 9,
        bereich: 'Selbstverteidigung',
        text: 'Freie Abwehr von Angriffen aus der langen, mittleren und Nahdistanz + SV unter dem Aspekt „Raumnot“',
      },
    ],
    quelle: 'PO 2024 (Stand 12.09.2026), Erster Teil § 2, S. 11',
  },
  {
    grad: { art: 'kup', grad: 5 },
    auswahl: 1,
    aus: 5,
    optionen: [
      { nr: 1, bereich: 'Technik', text: 'Grundschule' },
      { nr: 2, bereich: 'Technik', text: '1-Schritt-Kampf' },
      { nr: 3, bereich: 'Zweikampf', text: 'Situations-Sparring (Angriff – Konter)' },
      { nr: 4, bereich: 'Zweikampf', text: 'Freies Sparring (1 Runde lt. WOZ)' },
      {
        nr: 5,
        bereich: 'Selbstverteidigung',
        text: 'Verteidigung gegen kombinierte Angriffe aus der Nah- und mittleren Distanz',
      },
    ],
    quelle: 'PO 2024 (Stand 12.09.2026), Erster Teil § 2, S. 10',
  },
  {
    grad: { art: 'kup', grad: 6 },
    auswahl: 1,
    aus: 5,
    optionen: [
      { nr: 1, bereich: 'Technik', text: 'Grundschule' },
      { nr: 2, bereich: 'Technik', text: '1-Schritt-Kampf' },
      { nr: 3, bereich: 'Zweikampf', text: 'Situations-Sparring (Angriff – Konter)' },
      { nr: 4, bereich: 'Zweikampf', text: 'Freies Sparring (1 Runde lt. WOZ)' },
      {
        nr: 5,
        bereich: 'Selbstverteidigung',
        text: 'Verteidigung gegen Angriffe aus der Nahdistanz',
      },
    ],
    quelle: 'PO 2024 (Stand 12.09.2026), Erster Teil § 2, S. 9',
  },
  {
    grad: { art: 'kup', grad: 7 },
    auswahl: 1,
    aus: 5,
    optionen: [
      { nr: 1, bereich: 'Technik', text: 'Grundschule' },
      { nr: 2, bereich: 'Technik', text: '1-Schritt-Kampf' },
      { nr: 3, bereich: 'Zweikampf', text: 'Situations-Sparring (Angriff – Konter)' },
      { nr: 4, bereich: 'Zweikampf', text: 'Freies Sparring (1 Runde lt. WOZ)' },
      {
        nr: 5,
        bereich: 'Selbstverteidigung',
        text: 'Fallschule + Ausweichen gegen Fuß-, Faust- und Handangriffe + Lösen von einfachen Handangriffen',
      },
    ],
    quelle: 'PO 2024 (Stand 12.09.2026), Erster Teil § 2, S. 8',
  },
  {
    grad: { art: 'kup', grad: 8 },
    auswahl: 1,
    aus: 5,
    optionen: [
      { nr: 1, bereich: 'Technik', text: '1-Schritt-Kampf' },
      { nr: 2, bereich: 'Technik', text: 'Kreuzformen' },
      { nr: 3, bereich: 'Zweikampf', text: 'Situationssparring (Angriff – Konter)' },
      { nr: 4, bereich: 'Zweikampf', text: 'Freies Sparring (1 Runde lt. WOZ)' },
      {
        nr: 5,
        bereich: 'Selbstverteidigung',
        text: 'Fallschule + Ausweichen gegen Fuß-, Faust- und Handangriffe + Lösen von einfachen Handangriffen',
      },
    ],
    quelle: 'PO 2024 (Stand 12.09.2026), Erster Teil § 2, S. 7',
  },
  {
    grad: { art: 'dan', grad: 1 },
    auswahl: 2,
    aus: 11,
    optionen: [
      { nr: 1, bereich: 'Technik', text: '1-Schritt-Kampf (mind. 8 versch. Übungen)' },
      {
        nr: 2,
        bereich: 'Technik',
        text: '2-Schritt-Kampf und/oder 3-Schritt-Kampf (mind. 8 versch. Übungen)',
      },
      {
        nr: 3,
        bereich: 'Technik',
        text: 'Formen-Applikation mit eigenen Partnern (mind. 5 Sequenzen)',
      },
      { nr: 4, bereich: 'Technik', text: 'Poomsae in Anwendung mit Partnern' },
      {
        nr: 5,
        bereich: 'Technik',
        text: '2 Poomsae aus dem Vorprogramm nach eigener Wahl (keine Wiederholung aus dem Basisprogramm)',
      },
      { nr: 6, bereich: 'Technik', text: '1 Poomsae aus dem Vorprogramm mit 2 Bruchtests' },
      { nr: 7, bereich: 'Technik', text: '1 Free Style Poomsae' },
      { nr: 8, bereich: 'Zweikampf', text: '1-Schritt-Kampf (mind. 8 versch. Übungen)' },
      { nr: 9, bereich: 'Zweikampf', text: 'Situations-Sparring (1 Runde lt. WOZ)' },
      {
        nr: 10,
        bereich: 'Zweikampf',
        text: 'Pratzensparring bei hohem Schwierigkeitsgrad einschl. Kombinationen, Doppel- und Drehtechniken (1 Runde lt. WOZ)',
      },
      {
        nr: 11,
        bereich: 'Selbstverteidigung',
        text: 'Freie Abwehr gegen unbewaffnete und bewaffnete Angriffe eines Partners aus verschiedenen Distanzen',
      },
    ],
    quelle: 'PO 2024 (Stand 12.09.2026), Erster Teil § 2, S. 15',
  },
  {
    grad: { art: 'dan', grad: 2 },
    auswahl: 2,
    aus: 11,
    optionen: [
      { nr: 1, bereich: 'Technik', text: '1-Schritt-Kampf (mind. 8 versch. Übungen)' },
      {
        nr: 2,
        bereich: 'Technik',
        text: '2-Schritt-Kampf und/oder 3-Schritt-Kampf (mind. 8 versch. Übungen)',
      },
      {
        nr: 3,
        bereich: 'Technik',
        text: 'Poomsae-Applikationen mit eigenen Partnern (mind. 5 Sequenzen)',
      },
      { nr: 4, bereich: 'Technik', text: 'Poomsae in Anwendung mit Partnern' },
      {
        nr: 5,
        bereich: 'Technik',
        text: '2 Poomsae aus dem Vorprogramm nach eigener Wahl (keine Wiederholung aus dem Basisprogramm)',
      },
      { nr: 6, bereich: 'Technik', text: '1 Poomsae aus dem Vorprogramm mit 2 Bruchtests' },
      { nr: 7, bereich: 'Technik', text: '1 Free Style Poomsae' },
      { nr: 8, bereich: 'Zweikampf', text: '1-Schritt-Kampf (mind. 8 verschiedene Übungen)' },
      { nr: 9, bereich: 'Zweikampf', text: 'Situations-Sparring (1 Runde lt. WOZ)' },
      {
        nr: 10,
        bereich: 'Zweikampf',
        text: 'Pratzensparring bei hohem Schwierigkeitsgrad einschl. Kombinationen, Doppel- und Drehtechniken (1 Runde lt. WOZ)',
      },
      {
        nr: 11,
        bereich: 'Selbstverteidigung',
        text: 'Freie Abwehr gegen unbewaffnete und bewaffnete Angriffe eines Partners aus verschiedenen Distanzen + Abwehr von unbewaffneten und bewaffneten Einzelangriffen gegen mehrere Angreifer aus der Reihe in schneller Folge',
      },
    ],
    quelle: 'PO 2024 (Stand 12.09.2026), Erster Teil § 2, S. 16',
  },
  {
    grad: { art: 'dan', grad: 3 },
    auswahl: 2,
    aus: 11,
    optionen: [
      { nr: 1, bereich: 'Technik', text: '1-Schritt-Kampf (mind. 8 versch. Übungen)' },
      {
        nr: 2,
        bereich: 'Technik',
        text: '2-Schritt-Kampf und/oder 3-Schritt-Kampf (mind. 8 versch. Übungen)',
      },
      {
        nr: 3,
        bereich: 'Technik',
        text: 'Poomsae-Applikationen mit eigenen Partnern (mind. 5 Sequenzen)',
      },
      { nr: 4, bereich: 'Technik', text: 'Poomsae in Anwendung mit Partnern' },
      {
        nr: 5,
        bereich: 'Technik',
        text: '2 Poomsae aus dem Vorprogramm nach eigener Wahl (keine Wiederholung aus dem Basisprogramm)',
      },
      { nr: 6, bereich: 'Technik', text: '1 Poomsae aus dem Vorprogramm mit 2 Bruchtests' },
      { nr: 7, bereich: 'Technik', text: '1 Free Style Poomsae' },
      { nr: 8, bereich: 'Zweikampf', text: '1-Schritt-Kampf (mind. 8 verschiedene Übungen)' },
      { nr: 9, bereich: 'Zweikampf', text: 'Situations-Sparring (1 Runde lt. WOZ)' },
      {
        nr: 10,
        bereich: 'Zweikampf',
        text: 'Pratzensparring bei hohem Schwierigkeitsgrad einschl. Kombinationen, Doppel- und Drehtechniken (1 Runde lt. WOZ)',
      },
      {
        nr: 11,
        bereich: 'Selbstverteidigung',
        text: 'Freie Abwehr gegen unbewaffnete und bewaffnete Angriffe durch mehrere Angreifer aus verschiedenen Richtungen',
      },
    ],
    quelle: 'PO 2024 (Stand 12.09.2026), Erster Teil § 2, S. 17',
  },
  {
    grad: { art: 'dan', grad: 4 },
    auswahl: 2,
    aus: 11,
    optionen: [
      { nr: 1, bereich: 'Technik', text: '1-Schritt-Kampf (mind. 8 versch. Übungen)' },
      {
        nr: 2,
        bereich: 'Technik',
        text: '2-Schritt-Kampf und/oder 3-Schritt-Kampf (mind. 8 versch. Übungen)',
      },
      {
        nr: 3,
        bereich: 'Technik',
        text: 'Poomsae-Applikationen mit eigenen Partnern (mind. 5 Sequenzen)',
      },
      { nr: 4, bereich: 'Technik', text: 'Poomsae in Anwendung mit Partnern' },
      {
        nr: 5,
        bereich: 'Technik',
        text: '2 Poomsae aus dem Vorprogramm nach eigener Wahl (keine Wiederholung aus dem Basisprogramm)',
      },
      { nr: 6, bereich: 'Technik', text: '1 Poomsae aus dem Vorprogramm mit 2 Bruchtests' },
      { nr: 7, bereich: 'Technik', text: '1 Free Style Poomsae' },
      { nr: 8, bereich: 'Zweikampf', text: '1-Schritt-Kampf (versch. Übungen, 1 Runde lt. WOZ)' },
      { nr: 9, bereich: 'Zweikampf', text: 'Pratzensparring (versch. Aktionen, 1 Runde lt. WOZ)' },
      { nr: 10, bereich: 'Zweikampf', text: 'Sparring mit Aufgabenstellung (1 Runde lt. WOZ)' },
      { nr: 11, bereich: 'Selbstverteidigung', text: 'Eigenes Programm (max. 3:00 Min.)' },
    ],
    quelle: 'PO 2024 (Stand 12.09.2026), Erster Teil § 2, S. 18',
  },
  {
    grad: { art: 'dan', grad: 5 },
    auswahl: 2,
    aus: 11,
    optionen: [
      { nr: 1, bereich: 'Technik', text: '1-Schritt-Kampf (mind. 8 versch. Übungen)' },
      {
        nr: 2,
        bereich: 'Technik',
        text: '2-Schritt-Kampf und/oder 3-Schritt-Kampf (mind. 8 versch. Übungen)',
      },
      {
        nr: 3,
        bereich: 'Technik',
        text: 'Poomsae-Applikationen mit eigenen Partnern (mind. 5 Sequenzen)',
      },
      { nr: 4, bereich: 'Technik', text: 'Poomsae in Anwendung mit Partnern' },
      {
        nr: 5,
        bereich: 'Technik',
        text: '2 Poomsae aus dem Vorprogramm nach eigener Wahl (keine Wiederholung aus dem Basisprogramm)',
      },
      { nr: 6, bereich: 'Technik', text: '1 Poomsae aus dem Vorprogramm mit 2 Bruchtests' },
      { nr: 7, bereich: 'Technik', text: '1 Free Style Poomsae' },
      { nr: 8, bereich: 'Zweikampf', text: '1-Schritt-Kampf (versch. Übungen, 1 Runde lt. WOZ)' },
      { nr: 9, bereich: 'Zweikampf', text: 'Pratzensparring (versch. Aktionen, 1 Runde lt. WOZ)' },
      { nr: 10, bereich: 'Zweikampf', text: 'Sparring mit Aufgabenstellung (1 Runde lt. WOZ)' },
      { nr: 11, bereich: 'Selbstverteidigung', text: 'Eigenes Programm (max. 3:00 Min.)' },
    ],
    quelle: 'PO 2024 (Stand 12.09.2026), Erster Teil § 2, S. 19',
  },
  {
    grad: { art: 'dan', grad: 6 },
    auswahl: 3,
    aus: 12,
    optionen: [
      { nr: 1, bereich: 'Technik', text: '1-Schritt-Kampf (mind. 8 versch. Übungen)' },
      {
        nr: 2,
        bereich: 'Technik',
        text: '2-Schritt-Kampf und/oder 3-Schritt-Kampf (mind. 8 versch. Übungen)',
      },
      {
        nr: 3,
        bereich: 'Technik',
        text: 'Poomsae-Applikationen mit eigenen Partnern (mind. 5 Sequenzen)',
      },
      { nr: 4, bereich: 'Technik', text: 'Poomsae in Anwendung mit Partnern' },
      {
        nr: 5,
        bereich: 'Technik',
        text: '2 Poomsae aus dem Vorprogramm nach eigener Wahl (keine Wiederholung aus dem Basisprogramm)',
      },
      { nr: 6, bereich: 'Technik', text: '1 Poomsae aus dem Vorprogramm mit 2 Bruchtests' },
      { nr: 7, bereich: 'Technik', text: '1 Free Style Poomsae' },
      { nr: 8, bereich: 'Zweikampf', text: '1-Schritt-Kampf (versch. Übungen, 1 Runde lt. WOZ)' },
      { nr: 9, bereich: 'Zweikampf', text: 'Pratzensparring (versch. Aktionen, 1 Runde lt. WOZ)' },
      { nr: 10, bereich: 'Zweikampf', text: 'Sparring mit Aufgabenstellung (1 Runde lt. WOZ)' },
      { nr: 11, bereich: 'Selbstverteidigung', text: 'Eigenes Programm (max. 3:00 Min.)' },
      {
        nr: 12,
        bereich: 'Bruchtest',
        text: 'Technik(en) mit erhöhtem Schwierigkeitsgrad nach eigener Wahl',
      },
    ],
    quelle: 'PO 2024 (Stand 12.09.2026), Erster Teil § 2, S. 20',
  },
  {
    grad: { art: 'dan', grad: 7 },
    auswahl: 3,
    aus: 12,
    optionen: [
      { nr: 1, bereich: 'Technik', text: '1-Schritt-Kampf (mind. 8 versch. Übungen)' },
      {
        nr: 2,
        bereich: 'Technik',
        text: '2-Schritt-Kampf und/oder 3-Schritt-Kampf (mind. 8 versch. Übungen)',
      },
      {
        nr: 3,
        bereich: 'Technik',
        text: 'Poomsae-Applikationen mit eigenen Partnern (mind. 5 Sequenzen)',
      },
      { nr: 4, bereich: 'Technik', text: 'Poomsae in Anwendung mit Partnern' },
      {
        nr: 5,
        bereich: 'Technik',
        text: '2 Poomsae aus dem Vorprogramm nach eigener Wahl (keine Wiederholung aus dem Basisprogramm)',
      },
      { nr: 6, bereich: 'Technik', text: '1 Poomsae aus dem Vorprogramm mit 2 Bruchtests' },
      { nr: 7, bereich: 'Technik', text: '1 Free Style Poomsae' },
      { nr: 8, bereich: 'Zweikampf', text: '1-Schritt-Kampf (versch. Übungen, 1 Runde lt. WOZ)' },
      { nr: 9, bereich: 'Zweikampf', text: 'Pratzensparring (versch. Aktionen, 1 Runde lt. WOZ)' },
      { nr: 10, bereich: 'Zweikampf', text: 'Sparring mit Aufgabenstellung (1 Runde lt. WOZ)' },
      { nr: 11, bereich: 'Selbstverteidigung', text: 'Eigenes Programm (max. 3:00 Min.)' },
      {
        nr: 12,
        bereich: 'Bruchtest',
        text: 'Technik(en) mit erhöhtem Schwierigkeitsgrad nach eigener Wahl',
      },
    ],
    quelle: 'PO 2024 (Stand 12.09.2026), Erster Teil § 2, S. 21',
  },
  {
    grad: { art: 'dan', grad: 8 },
    auswahl: 3,
    aus: 12,
    optionen: [
      { nr: 1, bereich: 'Technik', text: '1-Schritt-Kampf (mind. 8 versch. Übungen)' },
      {
        nr: 2,
        bereich: 'Technik',
        text: '2-Schritt-Kampf und/oder 3-Schritt-Kampf (mind. 8 versch. Übungen)',
      },
      {
        nr: 3,
        bereich: 'Technik',
        text: 'Poomsae-Applikationen mit eigenen Partnern (mind. 5 Sequenzen)',
      },
      { nr: 4, bereich: 'Technik', text: 'Poomsae in Anwendung mit Partnern' },
      {
        nr: 5,
        bereich: 'Technik',
        text: '2 Poomsae aus dem Vorprogramm nach eigener Wahl (keine Wiederholung aus dem Basisprogramm)',
      },
      { nr: 6, bereich: 'Technik', text: '1 Poomsae aus dem Vorprogramm mit 2 Bruchtests' },
      { nr: 7, bereich: 'Technik', text: '1 Free Style Poomsae' },
      { nr: 8, bereich: 'Zweikampf', text: '1-Schritt-Kampf (versch. Übungen, 1 Runde lt. WOZ)' },
      { nr: 9, bereich: 'Zweikampf', text: 'Pratzensparring (versch. Aktionen, 1 Runde lt. WOZ)' },
      { nr: 10, bereich: 'Zweikampf', text: 'Sparring mit Aufgabenstellung (1 Runde lt. WOZ)' },
      { nr: 11, bereich: 'Selbstverteidigung', text: 'Eigenes Programm (max. 3:00 Min.)' },
      {
        nr: 12,
        bereich: 'Bruchtest',
        text: 'Technik(en) mit erhöhtem Schwierigkeitsgrad nach eigener Wahl',
      },
    ],
    quelle: 'PO 2024 (Stand 12.09.2026), Erster Teil § 2, S. 22',
  },
  {
    grad: { art: 'dan', grad: 9 },
    auswahl: 3,
    aus: 12,
    optionen: [
      { nr: 1, bereich: 'Technik', text: '1-Schritt-Kampf (mind. 8 versch. Übungen)' },
      {
        nr: 2,
        bereich: 'Technik',
        text: '2-Schritt-Kampf und/oder 3-Schritt-Kampf (mind. 8 versch. Übungen)',
      },
      {
        nr: 3,
        bereich: 'Technik',
        text: 'Poomsae-Applikationen mit eigenen Partnern (mind. 5 Sequenzen)',
      },
      { nr: 4, bereich: 'Technik', text: 'Poomsae in Anwendung mit Partnern' },
      {
        nr: 5,
        bereich: 'Technik',
        text: '2 Poomsae aus dem Vorprogramm nach eigener Wahl (keine Wiederholung aus dem Basisprogramm)',
      },
      { nr: 6, bereich: 'Technik', text: '1 Poomsae aus dem Vorprogramm mit 2 Bruchtests' },
      { nr: 7, bereich: 'Technik', text: '1 Free Style Poomsae' },
      { nr: 8, bereich: 'Zweikampf', text: '1-Schritt-Kampf (versch. Übungen, 1 Runde lt. WOZ)' },
      { nr: 9, bereich: 'Zweikampf', text: 'Pratzensparring (versch. Aktionen, 1 Runde lt. WOZ)' },
      { nr: 10, bereich: 'Zweikampf', text: 'Sparring mit Aufgabenstellung (1 Runde lt. WOZ)' },
      { nr: 11, bereich: 'Selbstverteidigung', text: 'Eigenes Programm (max. 3:00 Min.)' },
      {
        nr: 12,
        bereich: 'Bruchtest',
        text: 'Technik(en) mit erhöhtem Schwierigkeitsgrad nach eigener Wahl',
      },
    ],
    quelle: 'PO 2024 (Stand 12.09.2026), Erster Teil § 2, S. 23',
  },
];

export function wahlProgramm(art: 'kup' | 'dan', grad: number): WahlProgramm | undefined {
  return wahlProgramme.find((p) => p.grad.art === art && p.grad.grad === grad);
}

export function pruefeWahl(
  art: 'kup' | 'dan',
  grad: number,
  gewaehlteNrn: number[],
): { ok: boolean; fehlt: string[] } {
  const programm = wahlProgramm(art, grad);
  if (!programm) return { ok: false, fehlt: ['Unbekannter Grad.'] };
  const fehlt: string[] = [];
  const nrn = [...new Set(gewaehlteNrn)];
  for (const nr of nrn) {
    if (!programm.optionen.some((o) => o.nr === nr)) fehlt.push(`Unbekannte Option ${nr}.`);
  }
  const gueltig = nrn.filter((nr) => programm.optionen.some((o) => o.nr === nr)).length;
  if (gueltig < programm.auswahl) {
    const n = programm.auswahl - gueltig;
    fehlt.push(n === 1 ? 'Es fehlt 1 Wahloption.' : `Es fehlen ${n} Wahloptionen.`);
  } else if (gueltig > programm.auswahl) {
    fehlt.push(`Zu viele Wahloptionen (höchstens ${programm.auswahl}).`);
  }
  return { ok: fehlt.length === 0, fehlt };
}
