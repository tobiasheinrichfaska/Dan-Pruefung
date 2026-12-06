import type { Bestand } from './model.ts';
import { bezeichnungAufbauen, type Aufbau, type Katalog, type Sprache } from './katalog.ts';
import { gradIndex, gradName, type Stufe } from './grade.ts';

/** Technik im 1-Schritt-Kampf: Freitext oder aus der eigenen Liste aufgebaut (wie beim Bruchtest). */
export interface TechnikRef {
  bezeichnung: string;
  aufbau?: Aufbau;
}

/** Eine Übung der Prüfung: Angriff, Abwehr/Ausweichen und höchstens 3 Gegentechniken. */
export interface Uebung {
  id: string;
  name: string;
  /** aus welcher Vorlage sie stammt (falls) */
  vorlageId?: string;
  angriff: TechnikRef;
  abwehr: TechnikRef;
  konter: TechnikRef[];
}

/** Ausgelieferte Vorlage (festes Szenario); `grad` ist die ausgelieferte Zuordnung. */
export interface Vorlage {
  id: string;
  name: string;
  grad: Stufe;
  /** Aufbauend: diese Vorlage erweitert die Basis-Vorlage mit dieser ID */
  erweitert?: string;
  angriff: TechnikRef;
  abwehr: TechnikRef;
  konter: TechnikRef[];
  /** Fundstelle; Szenarien dürfen nicht erfunden werden */
  quelle: string;
}

const QUELLE_TOBIAS =
  'Landesdanprüfung 05.12.2026 (Angabe Tobias), sinngemäß übernommen; Stufe angenommen, vor Einsatz prüfen';

/**
 * Ausgelieferte 1-Schritt-Vorlagen. Die PO nennt nur die Regeln, keine Szenarien; diese drei stammen aus
 * der Landesdanprüfung 05.12.2026 (Angaben von Tobias) (Wortlaut sinngemäß, Schreibweise der Techniknamen vereinheitlicht). Die Stufe ist
 * angenommen (Start laut Entscheidung: 2. Dan) und im Programm überschreibbar. Nichts hinzuerfinden.
 */
export const einSchrittVorlagen: readonly Vorlage[] = [
  {
    id: 'es-001',
    name: 'Außenschritt, Batangson Makki, Doppelfaust, Yop Chagi',
    grad: { art: 'dan', grad: 2 },
    angriff: { bezeichnung: 'Faustangriff' },
    abwehr: {
      bezeichnung:
        'Schritt nach außen auf die Seite der angreifenden Faust, Batangson Makki, Doppelfaust',
    },
    konter: [
      {
        bezeichnung:
          'Zuvor steppender Fuß setzt nach hinten, neuer vorderer Fuß: Yop Chagi, Absetzen in Kampfstellung',
      },
    ],
    quelle: QUELLE_TOBIAS,
  },
  {
    id: 'es-002',
    name: 'Ausweichen zur Angriffsseite mit Drehung, Sewo Chagi, Pandae',
    grad: { art: 'dan', grad: 2 },
    angriff: { bezeichnung: 'Faustangriff' },
    abwehr: {
      bezeichnung:
        'Ausweichen auf die Seite des Angriffs, 45 Grad nach hinten, mit etwas über 360 Grad Drehung, sodass der Körper in Jujum Soggi seitlich Richtung Angreifer steht',
    },
    konter: [
      { bezeichnung: 'Hinteres Bein: Sewo Chagi' },
      { bezeichnung: 'Anderes Bein setzt mit Pandae nach' },
    ],
    quelle: QUELLE_TOBIAS,
  },
  {
    id: 'es-003',
    name: 'Faustangriff, Sewo Chagi, Dollyo Chagi zum Kopf',
    grad: { art: 'dan', grad: 2 },
    angriff: { bezeichnung: 'Faustangriff' },
    abwehr: {
      bezeichnung:
        'Gleichseitiges Bein setzt zurück, diagonales Bein: Sewo Chagi gegen den Angriff, dann oben halten',
    },
    konter: [{ bezeichnung: 'Dollyo Chagi zum Kopf, Absetzen in Kampfstellung' }],
    quelle: QUELLE_TOBIAS,
  },
];

export const einSchrittRegel = {
  /** „mind. 8 versch. Übungen“ (Programme Kup 4 bis Dan 5, Wahloption 1) */
  mindestUebungen: 8,
  /** „nicht mehr als drei Angriffstechniken“ als Gegenangriffe; Doppeltechniken zählen als 1 */
  maxKonter: 3,
  quelle: 'PO 2024 (Stand 12.09.2026), Erster Teil § 2, S. 11–19; Erster Teil § 3 C, S. 25',
} as const;

const norm = (s: string): string => s.trim().toLowerCase();
const refSchluessel = (r: TechnikRef): string =>
  r.aufbau
    ? `${r.aufbau.technikId}|${r.aufbau.fussVorne}|${r.aufbau.stellungId}|${r.aufbau.seite}`
    : norm(r.bezeichnung);

/** Zwei Übungen gelten als gleich, wenn Angriff, Abwehr und Gegentechniken (in Reihenfolge) übereinstimmen. */
export const uebungSchluessel = (u: Uebung): string =>
  [u.angriff, u.abwehr, ...u.konter].map(refSchluessel).join('>>');

export function techText(r: TechnikRef, katalog: Katalog, sprache: Sprache): string {
  return (r.aufbau && bezeichnungAufbauen(r.aufbau, katalog, sprache)) || r.bezeichnung;
}

export function uebungText(u: Uebung, katalog: Katalog, sprache: Sprache): string {
  const k = u.konter.map((t) => techText(t, katalog, sprache));
  return `Angriff: ${techText(u.angriff, katalog, sprache)} — Abwehr: ${techText(u.abwehr, katalog, sprache)}${
    k.length ? ` — Konter: ${k.join(', ')}` : ''
  }`;
}

/** Prüft die Mengenregeln einer 1-Schritt-Übungsliste. */
export function pruefeEinSchritt(uebungen: readonly Uebung[]): { ok: boolean; fehlt: string[] } {
  const fehlt: string[] = [];
  const verschieden = new Set(uebungen.map(uebungSchluessel)).size;
  if (verschieden < einSchrittRegel.mindestUebungen) {
    const n = einSchrittRegel.mindestUebungen - verschieden;
    fehlt.push(
      `Es ${n === 1 ? 'fehlt' : 'fehlen'} ${n} verschiedene ${n === 1 ? 'Übung' : 'Übungen'}.`,
    );
  }
  for (const u of uebungen) {
    if (u.konter.length > einSchrittRegel.maxKonter)
      fehlt.push(`„${u.name}“ hat mehr als ${einSchrittRegel.maxKonter} Gegentechniken.`);
  }
  return { ok: fehlt.length === 0, fehlt };
}

/** Zuordnung nach Überschreibung durch den Nutzer; sonst die ausgelieferte. */
export const wirksamerGrad = (v: Vorlage, zuordnung: Readonly<Record<string, Stufe>>): Stufe =>
  zuordnung[v.id] ?? v.grad;

/**
 * Vorschläge für eine Prüfung mit Ziel `ziel`: `passend` = wirksamer Grad gleich dem Ziel (Poom zählt wie Dan);
 * `hoehere` und `niedrigere` dürfen ausdrücklich gewählt werden.
 */
export function vorschlaege(
  ziel: Stufe,
  zuordnung: Readonly<Record<string, Stufe>>,
  vorlagen: readonly Vorlage[] = einSchrittVorlagen,
): { passend: Vorlage[]; hoehere: Vorlage[]; niedrigere: Vorlage[] } {
  const z = gradIndex(ziel);
  const r = { passend: [] as Vorlage[], hoehere: [] as Vorlage[], niedrigere: [] as Vorlage[] };
  if (z === null) return r;
  for (const v of vorlagen) {
    const i = gradIndex(wirksamerGrad(v, zuordnung));
    if (i === null) continue;
    (i === z ? r.passend : i > z ? r.hoehere : r.niedrigere).push(v);
  }
  return r;
}

/**
 * Text der Rückmeldung per `mailto:`; enthält nur Vorlagen-IDs und Zuordnungen, nie Namen oder
 * Prüfungsdaten von Personen. `null`, wenn keine Adresse konfiguriert ist oder nichts geändert wurde.
 */
export function rueckmeldungMailto(
  adresse: string | undefined,
  b: Pick<Bestand, 'vorlagenZuordnung'>,
  kommentar: string,
  vorlagen: readonly Vorlage[] = einSchrittVorlagen,
): string | null {
  const a = adresse?.trim();
  if (!a || !/^[^\s@,;?&=<>]+@[^\s@,;?&=<>]+$/.test(a)) return null;
  const zeilen = vorlagen
    .filter((v) => b.vorlagenZuordnung[v.id] !== undefined)
    .map((v) => `${v.id}: ${gradName(v.grad)} -> ${gradName(b.vorlagenZuordnung[v.id] as Stufe)}`);
  if (zeilen.length === 0) return null;
  const text = ['Neu zugeordnete 1-Schritt-Vorlagen:', ...zeilen, '', kommentar.trim()].join('\n');
  return `mailto:${a}?subject=${encodeURIComponent('Rückmeldung Dan-Prüfung: Zuordnung der Vorlagen')}&body=${encodeURIComponent(text)}`;
}

export const istUebungGueltig = (u: Uebung): boolean =>
  u.id.trim() !== '' &&
  u.name.trim() !== '' &&
  u.angriff.bezeichnung.trim() !== '' &&
  u.abwehr.bezeichnung.trim() !== '' &&
  u.konter.length <= einSchrittRegel.maxKonter &&
  u.konter.every((t) => t.bezeichnung.trim() !== '');
