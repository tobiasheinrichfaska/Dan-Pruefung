import type {
  Bestand,
  BonusAngaben,
  DanGrad,
  DvlRecord,
  Fach,
  GradArt,
  Person,
  Pruefung,
} from './model.ts';
import { leererBestand } from './model.ts';
import type { Result } from './actions.ts';
import type { Bruchtest } from './bruchtest.ts';
import type { TechnikRef, Uebung } from './einschritt.ts';
import { istStufe, type Stufe } from './grade.ts';
import type { Aufbau, Katalog, Sprache, StellungEintrag, TechnikEintrag } from './katalog.ts';

/** Minimale Schnittstelle zu einem Speicherplatz (local-vault: `readSlot`/`writeSlot`). */
export interface SlotSpeicher {
  readSlot(slot: string): string | null;
  /** gibt einen Grund zurück, wenn das Schreiben abgelehnt wurde */
  writeSlot(slot: string, value: string): string | undefined;
}

export const SLOT = 'bestand';

const ok = <T>(value: T): Result<T> => ({ ok: true, value });
const fail = (error: string): Result<never> => ({ ok: false, error });

type Roh = Record<string, unknown>;
const istObjekt = (x: unknown): x is Roh =>
  typeof x === 'object' && x !== null && !Array.isArray(x);
const text = (x: unknown): string | null => (typeof x === 'string' ? x : null);
const art = (x: unknown): GradArt | null => (x === 'dan' || x === 'poom' ? x : null);

function grad(x: unknown): DanGrad | null | 'fehler' {
  if (x === null || x === undefined) return null;
  if (!istObjekt(x)) return 'fehler';
  const datum = text(x.datum);
  if (typeof x.grad !== 'number' || datum === null) return 'fehler';
  // Älterer Stand ohne `art` war immer Dan.
  const stufe = x.art === 'kup' ? 'kup' : (art(x.art) ?? 'dan');
  return { art: stufe, grad: x.grad, datum };
}

function fach(x: unknown): Fach | null {
  if (!istObjekt(x)) return null;
  const id = text(x.id);
  const name = text(x.name);
  if (id === null || name === null) return null;
  return { id, name, pruefungsfach: x.pruefungsfach === true };
}

function bruchtest(x: unknown): Bruchtest | null {
  if (!istObjekt(x)) return null;
  const bezeichnung = text(x.bezeichnung);
  if (bezeichnung === null || (x.art !== 'einzel' && x.art !== 'sprung')) return null;
  const folge = text(x.folgeId);
  const a = aufbau(x.aufbau);
  if (x.aufbau !== undefined && a === null) return null;
  return {
    bezeichnung,
    art: x.art,
    ...(folge ? { folgeId: folge } : {}),
    ...(a ? { aufbau: a } : {}),
  };
}

const seite = (x: unknown): 'links' | 'rechts' | null =>
  x === 'links' || x === 'rechts' ? x : null;

function aufbau(x: unknown): Aufbau | null {
  if (!istObjekt(x)) return null;
  const fussVorne = seite(x.fussVorne);
  const s = seite(x.seite);
  const stellungId = text(x.stellungId);
  const technikId = text(x.technikId);
  if (!fussVorne || !s || stellungId === null || technikId === null) return null;
  return { fussVorne, stellungId, technikId, seite: s };
}

function techRef(x: unknown): TechnikRef | null {
  if (!istObjekt(x)) return null;
  const bezeichnung = text(x.bezeichnung);
  if (bezeichnung === null) return null;
  const a = aufbau(x.aufbau);
  if (x.aufbau !== undefined && a === null) return null;
  return a ? { bezeichnung, aufbau: a } : { bezeichnung };
}

function uebung(x: unknown): Uebung | null {
  if (!istObjekt(x)) return null;
  const id = text(x.id);
  const name = text(x.name);
  const angriff = techRef(x.angriff);
  const abwehr = techRef(x.abwehr);
  if (id === null || name === null || !angriff || !abwehr || !Array.isArray(x.konter)) return null;
  const konter = x.konter.map(techRef);
  if (konter.includes(null)) return null;
  const vorlage = text(x.vorlageId);
  return {
    id,
    name,
    ...(vorlage ? { vorlageId: vorlage } : {}),
    angriff,
    abwehr,
    konter: konter as TechnikRef[],
  };
}

function zuordnung(x: unknown): Record<string, Stufe> | null {
  if (x === undefined) return {};
  if (!istObjekt(x)) return null;
  const r: Record<string, Stufe> = {};
  for (const [id, v] of Object.entries(x)) {
    if (!istObjekt(v) || (v.art !== 'kup' && v.art !== 'poom' && v.art !== 'dan')) return null;
    const stufe: Stufe = { art: v.art, grad: typeof v.grad === 'number' ? v.grad : 0 };
    if (!istStufe(stufe)) return null;
    r[id] = stufe;
  }
  return r;
}

function eintrag(x: unknown): StellungEintrag | null {
  if (!istObjekt(x)) return null;
  const id = text(x.id);
  const de = text(x.de);
  if (id === null || de === null) return null;
  return { id, de, ko: text(x.ko) ?? '' };
}

function katalog(x: unknown): Katalog | null {
  if (x === undefined) return { stellungen: [], techniken: [] };
  if (!istObjekt(x) || !Array.isArray(x.stellungen) || !Array.isArray(x.techniken)) return null;
  const stellungen = x.stellungen.map(eintrag);
  const techniken = x.techniken.map((t): TechnikEintrag | null => {
    const e = eintrag(t);
    const a = istObjekt(t) ? t.art : undefined;
    return e && (a === 'hand' || a === 'fuss' || a === 'sprung') ? { ...e, art: a } : null;
  });
  if (stellungen.includes(null) || techniken.includes(null)) return null;
  return { stellungen: stellungen as StellungEintrag[], techniken: techniken as TechnikEintrag[] };
}

function bonus(x: unknown): BonusAngaben {
  const o = istObjekt(x) ? x : {};
  const ids = Array.isArray(o.lizenzIds)
    ? o.lizenzIds.filter((i): i is string => typeof i === 'string')
    : [];
  const n =
    typeof o.lehrgaenge === 'number' && Number.isInteger(o.lehrgaenge) && o.lehrgaenge >= 0
      ? o.lehrgaenge
      : 0;
  return { lizenzIds: ids, lehrgaenge: n };
}

function pruefung(x: unknown): Pruefung | null | 'fehler' {
  if (x === null || x === undefined) return null;
  if (!istObjekt(x)) return 'fehler';
  const id = text(x.id);
  if (id === null || typeof x.zielGrad !== 'number' || !Array.isArray(x.faecher)) return 'fehler';
  const faecher = x.faecher.map(fach);
  if (faecher.some((f) => f === null)) return 'fehler';
  if (Array.isArray(x.bruchtests) && x.bruchtests.some((t) => bruchtest(t) === null))
    return 'fehler';
  if (Array.isArray(x.einSchritt) && x.einSchritt.some((u) => uebung(u) === null)) return 'fehler';
  return {
    id,
    art: art(x.art) ?? 'dan',
    zielGrad: x.zielGrad,
    geplantAm: text(x.geplantAm),
    faecher: faecher as Fach[],
    einSchritt: Array.isArray(x.einSchritt) ? (x.einSchritt.map(uebung) as Uebung[]) : [],
    wahloptionen: Array.isArray(x.wahloptionen)
      ? x.wahloptionen.filter((n): n is number => Number.isInteger(n))
      : [],
    bruchtests: Array.isArray(x.bruchtests) ? (x.bruchtests.map(bruchtest) as Bruchtest[]) : [],
  };
}

function person(x: unknown): Person | null {
  if (!istObjekt(x)) return null;
  const id = text(x.id);
  const name = text(x.name);
  if (id === null || name === null) return null;
  const g = grad(x.letzterDan);
  const p = pruefung(x.pruefung);
  if (g === 'fehler' || p === 'fehler') return null;
  const d = istObjekt(x.dvl) ? x.dvl : {};
  const dvl: DvlRecord = {
    geplantAm: text(d.geplantAm),
    absolviertAm: text(d.absolviertAm),
    notiz: text(d.notiz) ?? '',
  };
  return {
    id,
    name,
    letzterDan: g,
    geburtsdatum: text(x.geburtsdatum),
    geschlecht: x.geschlecht === 'm' || x.geschlecht === 'w' ? x.geschlecht : null,
    laufbahnbeginn: art(x.laufbahnbeginn),
    dvl,
    bonus: bonus(x.bonus),
    pruefung: p,
  };
}

/** Liest einen gespeicherten Bestand streng und ergänzt Felder älterer Stände. */
export function bestandLesen(json: string): Result<Bestand> {
  let roh: unknown;
  try {
    roh = JSON.parse(json);
  } catch {
    return fail('Die Daten sind kein gültiges JSON.');
  }
  if (!istObjekt(roh)) return fail('Die Daten haben nicht das erwartete Format.');
  if (roh.version !== 1) return fail('Unbekannte Datenversion.');
  if (!Array.isArray(roh.personen)) return fail('Die Personenliste fehlt.');
  const personen = roh.personen.map(person);
  const schlecht = personen.findIndex((p) => p === null);
  if (schlecht >= 0) return fail(`Person ${schlecht + 1} ist unvollständig oder beschädigt.`);
  const k = katalog(roh.katalog);
  if (k === null) return fail('Die eigene Liste (Stellungen/Techniken) ist beschädigt.');
  const sprache: Sprache = roh.sprache === 'ko' ? 'ko' : 'de';
  const z = zuordnung(roh.vorlagenZuordnung);
  if (z === null) return fail('Die Zuordnung der Vorlagen ist beschädigt.');
  return ok({
    version: 1,
    personen: personen as Person[],
    katalog: k,
    sprache,
    vorlagenZuordnung: z,
  });
}

export const bestandSchreiben = (b: Bestand): string => JSON.stringify(b);

/** Lädt den Bestand; ohne gespeicherte Daten ein leerer Bestand. */
export function bestandLaden(speicher: SlotSpeicher): Result<Bestand> {
  const raw = speicher.readSlot(SLOT);
  return raw === null ? ok(leererBestand()) : bestandLesen(raw);
}

export function bestandSpeichern(speicher: SlotSpeicher, b: Bestand): Result<true> {
  const grund = speicher.writeSlot(SLOT, bestandSchreiben(b));
  return grund === undefined ? ok(true) : fail(grund);
}
