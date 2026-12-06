import {
  bestandLesen,
  bestandSchreiben,
  danProgramme,
  leererBestand,
  personAnlegen,
  pruefungPlanen,
  wahlProgramm,
  wahloptionenSetzen,
  type Bestand,
  type Result,
} from '../src/logic/index.ts';

const unwrap = <T>(r: Result<T>): T => {
  if (!r.ok) throw new Error(r.error);
  return r.value;
};
const mit = (ziel: number, art: 'dan' | 'poom' = 'dan'): Bestand =>
  unwrap(
    pruefungPlanen(
      unwrap(personAnlegen(leererBestand(), 'p1', 'Test Person')),
      'p1',
      'x',
      ziel,
      null,
      art,
    ),
  );

describe('Wahloptionen und Regeldaten stimmen überein', () => {
  it('auswahl/aus je Dan wie in rules.ts', () => {
    for (const d of danProgramme) {
      const w = wahlProgramm('dan', d.grad);
      expect(w?.auswahl).toBe(d.wahlpflicht.auswahl);
      expect(w?.aus).toBe(d.wahlpflicht.aus);
      expect(w?.optionen).toHaveLength(d.wahlpflicht.aus);
    }
  });
});

describe('wahloptionenSetzen', () => {
  it('speichert sortiert und ohne Doppelte, höchstens die verlangte Anzahl', () => {
    const b = unwrap(wahloptionenSetzen(mit(2), 'p1', [5, 1, 5]));
    expect(b.personen[0]?.pruefung?.wahloptionen).toEqual([1, 5]);
    expect(wahloptionenSetzen(mit(2), 'p1', [1, 2, 3]).ok).toBe(false);
  });
  it('lehnt unbekannte Optionen ab; Poom nutzt das Dan-Programm', () => {
    expect(wahloptionenSetzen(mit(1), 'p1', [12]).ok).toBe(false);
    expect(wahloptionenSetzen(mit(2, 'poom'), 'p1', [1, 11]).ok).toBe(true);
  });
  it('Dan 6: drei aus zwölf', () => {
    expect(wahloptionenSetzen(mit(6), 'p1', [1, 2, 12]).ok).toBe(true);
    expect(wahloptionenSetzen(mit(6), 'p1', [1, 2, 3, 4]).ok).toBe(false);
  });
  it('wird beim Wechsel des Ziels zurückgesetzt, sonst behalten', () => {
    let b = unwrap(wahloptionenSetzen(mit(2), 'p1', [1, 2]));
    b = unwrap(pruefungPlanen(b, 'p1', 'x', 2, '2027-01-01'));
    expect(b.personen[0]?.pruefung?.wahloptionen).toEqual([1, 2]);
    b = unwrap(pruefungPlanen(b, 'p1', 'x', 3, '2027-01-01'));
    expect(b.personen[0]?.pruefung?.wahloptionen).toEqual([]);
  });
  it('Rundreise und Migration alter Stände', () => {
    const b = unwrap(wahloptionenSetzen(mit(2), 'p1', [3]));
    expect(unwrap(bestandLesen(bestandSchreiben(b)))).toEqual(b);
    const alt = JSON.parse(bestandSchreiben(b));
    delete alt.personen[0].pruefung.wahloptionen;
    expect(unwrap(bestandLesen(JSON.stringify(alt))).personen[0]?.pruefung?.wahloptionen).toEqual(
      [],
    );
  });
  it('ohne Prüfung ein Fehler', () => {
    expect(
      wahloptionenSetzen(unwrap(personAnlegen(leererBestand(), 'p2', 'B')), 'p2', [1]).ok,
    ).toBe(false);
  });
});
