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
  return folge ? { bezeichnung, art: x.art, folgeId: folge } : { bezeichnung, art: x.art };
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
  return {
    id,
    art: art(x.art) ?? 'dan',
    zielGrad: x.zielGrad,
    geplantAm: text(x.geplantAm),
    faecher: faecher as Fach[],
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
  return ok({ version: 1, personen: personen as Person[] });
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
