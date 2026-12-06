import {
  alterAm,
  alterPruefen,
  bonusAuswertung,
  geburtsdatumSetzen,
  laufbahnbeginnSetzen,
  leererBestand,
  letztenDanSetzen,
  personAnlegen,
  pruefungPlanen,
  type Bestand,
  type Result,
} from '../src/logic/index.ts';

const unwrap = (r: Result<Bestand>): Bestand => {
  if (!r.ok) throw new Error(r.error);
  return r.value;
};
const start = () => unwrap(personAnlegen(leererBestand(), 'p1', 'Test Person'));

describe('Poom-Grade', () => {
  it('letzter Grad als Poom 1–3, nicht 4', () => {
    const b = unwrap(letztenDanSetzen(start(), 'p1', 2, '2025-01-01', 'poom'));
    expect(b.personen[0]?.letzterDan).toEqual({ art: 'poom', grad: 2, datum: '2025-01-01' });
    expect(letztenDanSetzen(start(), 'p1', 4, '2025-01-01', 'poom').ok).toBe(false);
  });
  it('Prüfung als Poom, Standard Dan', () => {
    const p = unwrap(pruefungPlanen(start(), 'p1', 'x', 3, null, 'poom')).personen[0]?.pruefung;
    expect(p?.art).toBe('poom');
    const d = unwrap(pruefungPlanen(start(), 'p1', 'x', 3, null)).personen[0]?.pruefung;
    expect(d?.art).toBe('dan');
    expect(pruefungPlanen(start(), 'p1', 'x', 4, null, 'poom').ok).toBe(false);
  });
  it('Bonus Poom: Schwelle 1,0, Trainerassistent zählt nur bei Poom', () => {
    const e = { lizenzIds: ['trainerassistent'], lehrgaenge: 3 };
    expect(bonusAuswertung(e, 1, 'poom')).toMatchObject({
      summe: 1.1,
      schwelle: 1,
      erreicht: true,
    });
    expect(bonusAuswertung(e, 1, 'dan')).toMatchObject({
      summe: 0.6,
      schwelle: 2,
      erreicht: false,
    });
    expect(bonusAuswertung(e, 4, 'poom').erreicht).toBe(false);
  });
});

describe('Geburtsdatum und Laufbahnbeginn', () => {
  it('setzt und löscht, prüft das Datum', () => {
    let b = unwrap(geburtsdatumSetzen(start(), 'p1', '2000-05-17'));
    expect(b.personen[0]?.geburtsdatum).toBe('2000-05-17');
    b = unwrap(geburtsdatumSetzen(b, 'p1', null));
    expect(b.personen[0]?.geburtsdatum).toBeNull();
    expect(geburtsdatumSetzen(start(), 'p1', 'kaputt').ok).toBe(false);
    expect(unwrap(laufbahnbeginnSetzen(start(), 'p1', 'poom')).personen[0]?.laufbahnbeginn).toBe(
      'poom',
    );
  });
});

describe('alterAm / alterPruefen', () => {
  it('rechnet volle Jahre', () => {
    expect(alterAm('2000-05-17', '2025-05-16')).toBe(24);
    expect(alterAm('2000-05-17', '2025-05-17')).toBe(25);
    expect(alterAm('2000-05-17', '1999-01-01')).toBeNull();
    expect(alterAm('x', '2025-01-01')).toBeNull();
  });
  it('Dan-Mindestalter nach Laufbahnbeginn (3. Dan: 18 / 15)', () => {
    const dan = { geburtsdatum: '2008-06-01', laufbahnbeginn: 'dan' as const };
    expect(alterPruefen(dan, 'dan', 3, '2026-05-31')).toMatchObject({ ok: false });
    expect(alterPruefen(dan, 'dan', 3, '2026-06-01')).toEqual({ ok: true });
    const poom = { geburtsdatum: '2008-06-01', laufbahnbeginn: 'poom' as const };
    expect(alterPruefen(poom, 'dan', 3, '2023-06-01')).toEqual({ ok: true });
  });
  it('Poom nur unter 15', () => {
    const p = { geburtsdatum: '2012-06-01', laufbahnbeginn: null };
    expect(alterPruefen(p, 'poom', 1, '2026-05-31')).toEqual({ ok: true });
    expect(alterPruefen(p, 'poom', 1, '2027-06-01')).toMatchObject({ ok: false });
  });
  it('meldet fehlende Angaben', () => {
    expect(alterPruefen({ geburtsdatum: null, laufbahnbeginn: null }, 'dan', 2, null)).toEqual({
      ok: 'unbekannt',
      fehlt: ['Geburtsdatum', 'Prüfungsdatum', 'Laufbahnbeginn'],
    });
  });
});
