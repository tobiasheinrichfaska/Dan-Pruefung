import type { Bestand, DvlRecord, Fach, Person, Pruefung } from './model.ts';
import { rules } from './rules.ts';

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };
const ok = <T>(value: T): Result<T> => ({ ok: true, value });
const fail = (error: string): Result<never> => ({ ok: false, error });

const istDatum = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const istDan = (n: number) => Number.isInteger(n) && n >= rules.minDan && n <= rules.maxDan;

function mitPerson(b: Bestand, id: string, f: (p: Person) => Result<Person>): Result<Bestand> {
  const p = b.personen.find((x) => x.id === id);
  if (!p) return fail('Person nicht gefunden.');
  const r = f(p);
  if (!r.ok) return r;
  return ok({ ...b, personen: b.personen.map((x) => (x.id === id ? r.value : x)) });
}

export function personAnlegen(b: Bestand, id: string, name: string): Result<Bestand> {
  const n = name.trim();
  if (n === '') return fail('Der Name darf nicht leer sein.');
  if (b.personen.some((p) => p.id === id)) return fail('Die Person-ID existiert bereits.');
  const person: Person = {
    id,
    name: n,
    letzterDan: null,
    dvl: { geplantAm: null, absolviertAm: null, notiz: '' },
    pruefung: null,
  };
  return ok({ ...b, personen: [...b.personen, person] });
}

export function letztenDanSetzen(
  b: Bestand,
  personId: string,
  grad: number,
  datum: string,
): Result<Bestand> {
  if (!istDan(grad))
    return fail(`Der Dan-Grad muss zwischen ${rules.minDan} und ${rules.maxDan} liegen.`);
  if (!istDatum(datum)) return fail('Ungültiges Datum.');
  return mitPerson(b, personId, (p) => ok({ ...p, letzterDan: { grad, datum } }));
}

/** Updates only the given DVL fields; dates must be null or ISO dates. */
export function dvlSetzen(b: Bestand, personId: string, teil: Partial<DvlRecord>): Result<Bestand> {
  for (const d of [teil.geplantAm, teil.absolviertAm]) {
    if (d !== undefined && d !== null && !istDatum(d)) return fail('Ungültiges Datum.');
  }
  return mitPerson(b, personId, (p) => {
    const neu: DvlRecord = { ...p.dvl };
    if (teil.geplantAm !== undefined) neu.geplantAm = teil.geplantAm;
    if (teil.absolviertAm !== undefined) neu.absolviertAm = teil.absolviertAm;
    if (teil.notiz !== undefined) neu.notiz = teil.notiz;
    return ok({ ...p, dvl: neu });
  });
}

export function pruefungPlanen(
  b: Bestand,
  personId: string,
  pruefungId: string,
  zielGrad: number,
  geplantAm: string | null,
): Result<Bestand> {
  if (!istDan(zielGrad)) return fail('Ungültiger Ziel-Dan-Grad.');
  if (geplantAm !== null && !istDatum(geplantAm)) return fail('Ungültiges Datum.');
  return mitPerson(b, personId, (p) => {
    const pruefung: Pruefung = {
      id: pruefungId,
      zielGrad,
      geplantAm,
      faecher: p.pruefung?.faecher ?? [],
    };
    return ok({ ...p, pruefung });
  });
}

export function fachAnlegen(
  b: Bestand,
  personId: string,
  fachId: string,
  name: string,
): Result<Bestand> {
  const n = name.trim();
  if (n === '') return fail('Der Fachname darf nicht leer sein.');
  return mitPerson(b, personId, (p) => {
    if (!p.pruefung) return fail('Es ist keine Prüfung geplant.');
    if (p.pruefung.faecher.some((f) => f.id === fachId))
      return fail('Die Fach-ID existiert bereits.');
    const fach: Fach = { id: fachId, name: n, pruefungsfach: false };
    return ok({ ...p, pruefung: { ...p.pruefung, faecher: [...p.pruefung.faecher, fach] } });
  });
}

/** Flags/unflags a subject as examination subject; at most `rules.maxPruefungsfaecher` at a time. */
export function pruefungsfachSetzen(
  b: Bestand,
  personId: string,
  fachId: string,
  wert: boolean,
): Result<Bestand> {
  return mitPerson(b, personId, (p) => {
    if (!p.pruefung) return fail('Es ist keine Prüfung geplant.');
    const faecher = p.pruefung.faecher;
    if (!faecher.some((f) => f.id === fachId)) return fail('Fach nicht gefunden.');
    const bereits = faecher.filter((f) => f.pruefungsfach && f.id !== fachId).length;
    if (wert && bereits >= rules.maxPruefungsfaecher)
      return fail(`Es sind höchstens ${rules.maxPruefungsfaecher} Prüfungsfächer möglich.`);
    return ok({
      ...p,
      pruefung: {
        ...p.pruefung,
        faecher: faecher.map((f) => (f.id === fachId ? { ...f, pruefungsfach: wert } : f)),
      },
    });
  });
}
