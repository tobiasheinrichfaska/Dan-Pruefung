import {
  dvlSetzen,
  leererBestand,
  personAnlegen,
  type Bestand,
  type Result,
} from '../src/logic/index.ts';

const unwrap = (r: Result<Bestand>): Bestand => {
  if (!r.ok) throw new Error(r.error);
  return r.value;
};

const start = () => unwrap(personAnlegen(leererBestand(), 'p1', 'Test Person'));

describe('dvlSetzen', () => {
  it('ändert nur die übergebenen Felder', () => {
    let b = unwrap(dvlSetzen(start(), 'p1', { geplantAm: '2027-01-10', notiz: 'Halle A' }));
    b = unwrap(dvlSetzen(b, 'p1', { absolviertAm: '2027-01-12' }));
    expect(b.personen[0]?.dvl).toEqual({
      geplantAm: '2027-01-10',
      absolviertAm: '2027-01-12',
      notiz: 'Halle A',
    });
  });
  it('erlaubt null zum Zurücksetzen eines Datums', () => {
    let b = unwrap(dvlSetzen(start(), 'p1', { geplantAm: '2027-01-10' }));
    b = unwrap(dvlSetzen(b, 'p1', { geplantAm: null }));
    expect(b.personen[0]?.dvl.geplantAm).toBeNull();
  });
  it('lehnt ungültige Daten ab', () => {
    const r = dvlSetzen(start(), 'p1', { geplantAm: '2027-13-45' });
    expect(r).toEqual({ ok: false, error: 'Ungültiges Datum.' });
    expect(dvlSetzen(start(), 'p1', { absolviertAm: 'morgen' }).ok).toBe(false);
  });
  it('lehnt unbekannte Person ab', () => {
    expect(dvlSetzen(start(), 'x', { notiz: 'a' })).toEqual({
      ok: false,
      error: 'Person nicht gefunden.',
    });
  });
  it('erlaubt absolviert vor geplant', () => {
    const r = dvlSetzen(start(), 'p1', { geplantAm: '2027-02-01', absolviertAm: '2027-01-15' });
    expect(r.ok).toBe(true);
  });
});
