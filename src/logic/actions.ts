import type { Bestand, BonusAngaben, DvlRecord, Fach, GradArt, Person, Pruefung } from './model.ts';
import { rules } from './rules.ts';
import { wahlProgramm } from './wahloptionen.ts';
import { istStufe, type StufenArt } from './grade.ts';
import {
  einSchrittVorlagen,
  istUebungGueltig,
  type TechnikRef,
  type Uebung,
  type Vorlage,
} from './einschritt.ts';
import type { Stufe } from './grade.ts';
import type { Geschlecht } from './brett.ts';
import { bonusKatalog } from './bonus.ts';
import type { Bruchtest } from './bruchtest.ts';
import {
  bezeichnungAufbauen,
  katalogVerwendet,
  type KatalogTeil,
  type Sprache,
  type TechnikArt,
} from './katalog.ts';

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };
const ok = <T>(value: T): Result<T> => ({ ok: true, value });
const fail = (error: string): Result<never> => ({ ok: false, error });

const istDatum = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const istGrad = (n: number, art: GradArt) =>
  Number.isInteger(n) && n >= 1 && n <= (art === 'poom' ? rules.maxPoom : rules.maxDan);
const gradFehler = (art: GradArt) =>
  art === 'poom'
    ? `Der Poom-Grad muss zwischen 1 und ${rules.maxPoom} liegen.`
    : `Der Dan-Grad muss zwischen ${rules.minDan} und ${rules.maxDan} liegen.`;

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
    geburtsdatum: null,
    geschlecht: null,
    laufbahnbeginn: null,
    dvl: { geplantAm: null, absolviertAm: null, notiz: '' },
    bonus: { lizenzIds: [], lehrgaenge: 0 },
    pruefung: null,
  };
  return ok({ ...b, personen: [...b.personen, person] });
}

/** Setzt den letzten Grad (Kup, Poom oder Dan) mit Prüfungsdatum; Name historisch. */
export function letztenDanSetzen(
  b: Bestand,
  personId: string,
  grad: number,
  datum: string,
  art: StufenArt = 'dan',
): Result<Bestand> {
  if (!istStufe({ art, grad }))
    return fail(art === 'kup' ? 'Der Kup-Grad muss zwischen 1 und 10 liegen.' : gradFehler(art));
  if (!istDatum(datum)) return fail('Ungültiges Datum.');
  return mitPerson(b, personId, (p) => ok({ ...p, letzterDan: { art, grad, datum } }));
}

/** Geburtsdatum (oder null zum Löschen). Wird nur lokal gespeichert. */
export function geburtsdatumSetzen(
  b: Bestand,
  personId: string,
  datum: string | null,
): Result<Bestand> {
  if (datum !== null && !istDatum(datum)) return fail('Ungültiges Datum.');
  return mitPerson(b, personId, (p) => ok({ ...p, geburtsdatum: datum }));
}

export function laufbahnbeginnSetzen(
  b: Bestand,
  personId: string,
  art: GradArt | null,
): Result<Bestand> {
  if (art !== null && art !== 'dan' && art !== 'poom') return fail('Ungültiger Laufbahnbeginn.');
  return mitPerson(b, personId, (p) => ok({ ...p, laufbahnbeginn: art }));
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
  art: GradArt = 'dan',
): Result<Bestand> {
  if (!istGrad(zielGrad, art)) return fail(`Ungültiger Ziel-Grad. ${gradFehler(art)}`);
  if (geplantAm !== null && !istDatum(geplantAm)) return fail('Ungültiges Datum.');
  return mitPerson(b, personId, (p) => {
    // Ändert sich das Ziel, passen die gewählten Wahloptionen nicht mehr: sie werden zurückgesetzt.
    const gleichesZiel = p.pruefung?.art === art && p.pruefung.zielGrad === zielGrad;
    const pruefung: Pruefung = {
      id: pruefungId,
      art,
      zielGrad,
      wahloptionen: gleichesZiel ? (p.pruefung?.wahloptionen ?? []) : [],
      geplantAm,
      faecher: p.pruefung?.faecher ?? [],
      bruchtests: p.pruefung?.bruchtests ?? [],
      einSchritt: p.pruefung?.einSchritt ?? [],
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

/** Setzt die Bonus-Angaben; Lizenz-IDs müssen im Katalog stehen, Lehrgänge eine ganze Zahl ≥ 0 sein. */
export function bonusSetzen(b: Bestand, personId: string, angaben: BonusAngaben): Result<Bestand> {
  const bekannt = new Set(bonusKatalog.map((l) => l.id));
  if (angaben.lizenzIds.some((id) => !bekannt.has(id))) return fail('Unbekannte Lizenz.');
  if (!Number.isInteger(angaben.lehrgaenge) || angaben.lehrgaenge < 0)
    return fail('Die Zahl der Lehrgänge muss eine ganze Zahl ab 0 sein.');
  const lizenzIds = [...new Set(angaben.lizenzIds)];
  return mitPerson(b, personId, (p) =>
    ok({ ...p, bonus: { lizenzIds, lehrgaenge: angaben.lehrgaenge } }),
  );
}

export function bruchtestHinzufuegen(
  b: Bestand,
  personId: string,
  test: Bruchtest,
): Result<Bestand> {
  if (test.art !== 'einzel' && test.art !== 'sprung') return fail('Ungültige Art.');
  let bezeichnung = test.bezeichnung.trim();
  let art = test.art;
  const aufbau = test.aufbau;
  if (aufbau) {
    // Aus der eigenen Liste aufgebaut: Bezeichnung (deutscher Stand) und Art kommen aus dem Aufbau.
    const text = bezeichnungAufbauen(aufbau, b.katalog, 'de');
    const technik = b.katalog.techniken.find((t) => t.id === aufbau.technikId);
    if (text === null || !technik)
      return fail('Stellung oder Technik steht nicht in der eigenen Liste.');
    bezeichnung = text;
    art = technik.art === 'sprung' ? 'sprung' : 'einzel';
  }
  if (bezeichnung === '') return fail('Die Bezeichnung darf nicht leer sein.');
  const folgeId = test.folgeId?.trim();
  const neu: Bruchtest = {
    bezeichnung,
    art,
    ...(folgeId ? { folgeId } : {}),
    ...(aufbau ? { aufbau } : {}),
  };
  return mitPerson(b, personId, (p) => {
    if (!p.pruefung) return fail('Es ist keine Prüfung geplant.');
    return ok({ ...p, pruefung: { ...p.pruefung, bruchtests: [...p.pruefung.bruchtests, neu] } });
  });
}

export function bruchtestEntfernen(b: Bestand, personId: string, index: number): Result<Bestand> {
  return mitPerson(b, personId, (p) => {
    if (!p.pruefung) return fail('Es ist keine Prüfung geplant.');
    if (!Number.isInteger(index) || index < 0 || index >= p.pruefung.bruchtests.length)
      return fail('Bruchtest nicht gefunden.');
    return ok({
      ...p,
      pruefung: { ...p.pruefung, bruchtests: p.pruefung.bruchtests.filter((_, i) => i !== index) },
    });
  });
}

/**
 * Setzt die gewählten Wahlpflicht-Optionen der Prüfung (Nummern aus dem Programm des Zielgrads, Poom
 * wie Dan). Höchstens so viele wie das Programm verlangt; weniger sind erlaubt (Auswahl noch unvollständig).
 */
export function wahloptionenSetzen(b: Bestand, personId: string, nrn: number[]): Result<Bestand> {
  return mitPerson(b, personId, (p) => {
    if (!p.pruefung) return fail('Es ist keine Prüfung geplant.');
    const prog = wahlProgramm('dan', p.pruefung.zielGrad);
    if (!prog) return fail('Für diesen Grad gibt es kein Wahlpflichtprogramm.');
    const eindeutig = [...new Set(nrn)].sort((x, y) => x - y);
    const bekannt = new Set(prog.optionen.map((o) => o.nr));
    const unbekannt = eindeutig.find((n) => !bekannt.has(n));
    if (unbekannt !== undefined) return fail(`Unbekannte Option ${unbekannt}.`);
    if (eindeutig.length > prog.auswahl)
      return fail(`Es sind höchstens ${prog.auswahl} Wahloptionen möglich.`);
    return ok({ ...p, pruefung: { ...p.pruefung, wahloptionen: eindeutig } });
  });
}

/** Legt einen Eintrag in der eigenen Liste an (Technik mit Art, Stellung ohne). */
export function katalogEintragAnlegen(
  b: Bestand,
  teil: KatalogTeil,
  id: string,
  de: string,
  ko: string,
  technikArt: TechnikArt = 'hand',
): Result<Bestand> {
  const name = de.trim();
  if (name === '') return fail('Der deutsche Name darf nicht leer sein.');
  const liste = teil === 'stellung' ? b.katalog.stellungen : b.katalog.techniken;
  if (liste.some((e) => e.id === id)) return fail('Die ID existiert bereits.');
  if (liste.some((e) => e.de.trim().toLowerCase() === name.toLowerCase()))
    return fail('Diesen Namen gibt es schon.');
  if (teil === 'technik' && !['hand', 'fuss', 'sprung'].includes(technikArt))
    return fail('Ungültige Technikart.');
  const eintrag = { id, de: name, ko: ko.trim() };
  const katalog =
    teil === 'stellung'
      ? { ...b.katalog, stellungen: [...b.katalog.stellungen, eintrag] }
      : { ...b.katalog, techniken: [...b.katalog.techniken, { ...eintrag, art: technikArt }] };
  return ok({ ...b, katalog });
}

/** Entfernt einen Eintrag, solange ihn kein geplanter Bruchtest nutzt. */
export function katalogEintragEntfernen(
  b: Bestand,
  teil: KatalogTeil,
  id: string,
): Result<Bestand> {
  const liste = teil === 'stellung' ? b.katalog.stellungen : b.katalog.techniken;
  if (!liste.some((e) => e.id === id)) return fail('Eintrag nicht gefunden.');
  if (katalogVerwendet(b, teil, id)) return fail('Der Eintrag wird in einem Bruchtest verwendet.');
  const katalog =
    teil === 'stellung'
      ? { ...b.katalog, stellungen: b.katalog.stellungen.filter((e) => e.id !== id) }
      : { ...b.katalog, techniken: b.katalog.techniken.filter((e) => e.id !== id) };
  return ok({ ...b, katalog });
}

export function spracheSetzen(b: Bestand, sprache: Sprache): Result<Bestand> {
  if (sprache !== 'de' && sprache !== 'ko') return fail('Unbekannte Sprache.');
  return ok({ ...b, sprache });
}

export function geschlechtSetzen(
  b: Bestand,
  personId: string,
  g: Geschlecht | null,
): Result<Bestand> {
  if (g !== null && g !== 'm' && g !== 'w') return fail('Ungültige Angabe.');
  return mitPerson(b, personId, (p) => ok({ ...p, geschlecht: g }));
}

/** Prüft, dass ein Aufbau auf Einträge der eigenen Liste zeigt. */
const refGueltig = (b: Bestand, r: TechnikRef): boolean =>
  !r.aufbau ||
  (b.katalog.stellungen.some((s) => s.id === r.aufbau?.stellungId) &&
    b.katalog.techniken.some((t) => t.id === r.aufbau?.technikId));

/** Fügt eine Übung an das feste 1-Schritt-Programm der Prüfung an. */
export function uebungHinzufuegen(b: Bestand, personId: string, u: Uebung): Result<Bestand> {
  if (!istUebungGueltig(u))
    return fail('Name, Angriff und Abwehr sind nötig; höchstens 3 Gegentechniken.');
  if (![u.angriff, u.abwehr, ...u.konter].every((r) => refGueltig(b, r)))
    return fail('Eine Technik steht nicht in der eigenen Liste.');
  return mitPerson(b, personId, (p) => {
    if (!p.pruefung) return fail('Es ist keine Prüfung geplant.');
    if (p.pruefung.einSchritt.some((x) => x.id === u.id))
      return fail('Die Übungs-ID existiert bereits.');
    return ok({ ...p, pruefung: { ...p.pruefung, einSchritt: [...p.pruefung.einSchritt, u] } });
  });
}

/** Übernimmt eine Vorlage als Übung (Kopie; spätere Änderungen der Vorlage wirken nicht zurück). */
export function uebungAusVorlage(
  b: Bestand,
  personId: string,
  uebungId: string,
  vorlageId: string,
  vorlagen: readonly Vorlage[] = einSchrittVorlagen,
): Result<Bestand> {
  const v = vorlagen.find((x) => x.id === vorlageId);
  if (!v) return fail('Vorlage nicht gefunden.');
  return uebungHinzufuegen(b, personId, {
    id: uebungId,
    name: v.name,
    vorlageId: v.id,
    angriff: v.angriff,
    abwehr: v.abwehr,
    konter: v.konter,
  });
}

export function uebungEntfernen(b: Bestand, personId: string, uebungId: string): Result<Bestand> {
  return mitPerson(b, personId, (p) => {
    if (!p.pruefung) return fail('Es ist keine Prüfung geplant.');
    if (!p.pruefung.einSchritt.some((x) => x.id === uebungId)) return fail('Übung nicht gefunden.');
    return ok({
      ...p,
      pruefung: {
        ...p.pruefung,
        einSchritt: p.pruefung.einSchritt.filter((x) => x.id !== uebungId),
      },
    });
  });
}

/** Verschiebt eine Übung um eine Stelle (-1 nach vorn, +1 nach hinten); am Rand ohne Wirkung. */
export function uebungVerschieben(
  b: Bestand,
  personId: string,
  uebungId: string,
  richtung: -1 | 1,
): Result<Bestand> {
  return mitPerson(b, personId, (p) => {
    if (!p.pruefung) return fail('Es ist keine Prüfung geplant.');
    const liste = [...p.pruefung.einSchritt];
    const i = liste.findIndex((x) => x.id === uebungId);
    if (i < 0) return fail('Übung nicht gefunden.');
    const j = i + richtung;
    if (j < 0 || j >= liste.length) return ok(p);
    [liste[i], liste[j]] = [liste[j] as Uebung, liste[i] as Uebung];
    return ok({ ...p, pruefung: { ...p.pruefung, einSchritt: liste } });
  });
}

/**
 * Ordnet eine Vorlage einer anderen Stufe zu (Überschreibung des Nutzers); `null` oder die ausgelieferte
 * Stufe nimmt die Überschreibung zurück. Die ausgelieferte Zuordnung bleibt unverändert.
 */
export function vorlageZuordnen(
  b: Bestand,
  vorlageId: string,
  stufe: Stufe | null,
  vorlagen: readonly Vorlage[] = einSchrittVorlagen,
): Result<Bestand> {
  const v = vorlagen.find((x) => x.id === vorlageId);
  if (!v) return fail('Vorlage nicht gefunden.');
  const neu: Record<string, Stufe> = Object.fromEntries(
    Object.entries(b.vorlagenZuordnung).filter(([id]) => id !== vorlageId),
  );
  const aufgehoben = stufe === null || (stufe.art === v.grad.art && stufe.grad === v.grad.grad);
  if (!aufgehoben) {
    if (!istStufe(stufe)) return fail('Ungültige Stufe.');
    neu[vorlageId] = { art: stufe.art, grad: stufe.grad };
  }
  return ok({ ...b, vorlagenZuordnung: neu });
}
