import {
  bestandLesen,
  bestandSchreiben,
  brettBeschreibung,
  brettstaerke,
  geschlechtSetzen,
  leererBestand,
  personAnlegen,
  type Result,
} from '../src/logic/index.ts';

const unwrap = <T>(r: Result<T>): T => {
  if (!r.ok) throw new Error(r.error);
  return r.value;
};

describe('brettstaerke (PO Nr. 5b)', () => {
  it('Männer und Frauen 18–39', () => {
    expect(brettstaerke(25, 'm', 2)).toMatchObject({
      sollCm: [2.5],
      toleranzCm: 0.2,
      reduziertBisCm: 2,
    });
    expect(brettstaerke(25, 'w', 2)).toMatchObject({
      sollCm: [2.0],
      toleranzCm: 0.2,
      reduziertBisCm: 1.5,
    });
    expect(brettstaerke(18, 'm', 1)?.sollCm).toEqual([2.5]);
    expect(brettstaerke(39, 'w', 3)?.sollCm).toEqual([2.0]);
  });
  it('ohne Geschlecht beide Werte', () => {
    expect(brettstaerke(30, null, 2)?.sollCm).toEqual([2.5, 2.0]);
  });
  it('Jugendliche 15–17 und ab 40: 1,5 cm; unter 15 keine Bruchtests', () => {
    expect(brettstaerke(15, 'm', 1)?.sollCm).toEqual([1.5]);
    expect(brettstaerke(17, 'w', 1)?.sollCm).toEqual([1.5]);
    expect(brettstaerke(40, 'm', 2)?.sollCm).toEqual([1.5]);
    expect(brettstaerke(14, 'm', null)?.sollCm).toEqual([]);
  });
  it('ab 4. Dan frei wählbar, Alter unbekannt ergibt null', () => {
    expect(brettstaerke(45, 'm', 4)).toMatchObject({ sollCm: [], frei: true });
    expect(brettstaerke(null, 'm', 2)).toBeNull();
    expect(brettstaerke(-1, 'm', 2)).toBeNull();
  });
  it('Beschreibung mit deutschem Komma', () => {
    const b = brettstaerke(25, 'm', 2);
    expect(b && brettBeschreibung(b)).toContain('2,5 cm (Toleranz 0,2 cm)');
  });
});

describe('Geschlecht', () => {
  it('setzen, löschen, ungültig, Rundreise, Migration', () => {
    let b = unwrap(personAnlegen(leererBestand(), 'p1', 'Test Person'));
    b = unwrap(geschlechtSetzen(b, 'p1', 'w'));
    expect(b.personen[0]?.geschlecht).toBe('w');
    expect(unwrap(bestandLesen(bestandSchreiben(b)))).toEqual(b);
    expect(geschlechtSetzen(b, 'p1', 'x' as never).ok).toBe(false);
    b = unwrap(geschlechtSetzen(b, 'p1', null));
    expect(b.personen[0]?.geschlecht).toBeNull();
    const alt = JSON.parse(bestandSchreiben(b));
    delete alt.personen[0].geschlecht;
    expect(unwrap(bestandLesen(JSON.stringify(alt))).personen[0]?.geschlecht).toBeNull();
  });
});
