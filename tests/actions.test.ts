import {
  fachAnlegen,
  leererBestand,
  letztenDanSetzen,
  personAnlegen,
  pruefungPlanen,
  pruefungsfachSetzen,
  rules,
  type Bestand,
  type Result,
} from '../src/logic/index.ts';

const unwrap = (r: Result<Bestand>): Bestand => {
  if (!r.ok) throw new Error(r.error);
  return r.value;
};

function mitSechsFaechern(): Bestand {
  let b = unwrap(personAnlegen(leererBestand(), 'p1', 'Test Person'));
  b = unwrap(pruefungPlanen(b, 'p1', 'x1', 2, '2027-03-01'));
  for (let i = 1; i <= 6; i++) b = unwrap(fachAnlegen(b, 'p1', `f${i}`, `Fach ${i}`));
  return b;
}

describe('Personen', () => {
  it('legt mehrere Personen an', () => {
    let b = unwrap(personAnlegen(leererBestand(), 'a', 'A'));
    b = unwrap(personAnlegen(b, 'b', 'B'));
    expect(b.personen).toHaveLength(2);
  });
  it('lehnt leeren Namen und doppelte ID ab', () => {
    expect(personAnlegen(leererBestand(), 'a', '  ').ok).toBe(false);
    const b = unwrap(personAnlegen(leererBestand(), 'a', 'A'));
    expect(personAnlegen(b, 'a', 'B').ok).toBe(false);
  });
  it('prüft Dan-Grad und Datum', () => {
    const b = unwrap(personAnlegen(leererBestand(), 'a', 'A'));
    expect(letztenDanSetzen(b, 'a', 0, '2020-01-01').ok).toBe(false);
    expect(letztenDanSetzen(b, 'a', 10, '2020-01-01').ok).toBe(false);
    expect(letztenDanSetzen(b, 'a', 1, '2020-13-45').ok).toBe(false);
    expect(letztenDanSetzen(b, 'a', 1, '2020-05-01').ok).toBe(true);
  });
});

describe('Prüfungsfächer', () => {
  it('erlaubt beliebig viele Fächer', () => {
    expect(mitSechsFaechern().personen[0]?.pruefung?.faecher).toHaveLength(6);
  });
  it('erlaubt höchstens 5 gekennzeichnete Prüfungsfächer', () => {
    let b = mitSechsFaechern();
    for (let i = 1; i <= rules.maxPruefungsfaecher; i++)
      b = unwrap(pruefungsfachSetzen(b, 'p1', `f${i}`, true));
    expect(pruefungsfachSetzen(b, 'p1', 'f6', true).ok).toBe(false);
  });
  it('gibt einen Platz frei, wenn eine Kennzeichnung entfernt wird', () => {
    let b = mitSechsFaechern();
    for (let i = 1; i <= 5; i++) b = unwrap(pruefungsfachSetzen(b, 'p1', `f${i}`, true));
    b = unwrap(pruefungsfachSetzen(b, 'p1', 'f1', false));
    expect(pruefungsfachSetzen(b, 'p1', 'f6', true).ok).toBe(true);
  });
  it('erneutes Setzen eines bereits gekennzeichneten Fachs zählt nicht doppelt', () => {
    let b = mitSechsFaechern();
    for (let i = 1; i <= 5; i++) b = unwrap(pruefungsfachSetzen(b, 'p1', `f${i}`, true));
    expect(pruefungsfachSetzen(b, 'p1', 'f5', true).ok).toBe(true);
  });
  it('Neu-Planung behält die Fächer', () => {
    const b = unwrap(pruefungPlanen(mitSechsFaechern(), 'p1', 'x1', 3, null));
    expect(b.personen[0]?.pruefung?.faecher).toHaveLength(6);
  });
});
