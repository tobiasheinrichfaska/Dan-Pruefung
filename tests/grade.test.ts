import {
  gradFolge,
  gradIndex,
  gradName,
  istStufe,
  leererBestand,
  letztenDanSetzen,
  naechste,
  personAnlegen,
  vergleiche,
  bestandLesen,
  bestandSchreiben,
  type Result,
  type Bestand,
} from '../src/logic/index.ts';

const unwrap = <T>(r: Result<T>): T => {
  if (!r.ok) throw new Error(r.error);
  return r.value;
};

describe('Gradfolge Kup → Dan', () => {
  it('hat 19 Stufen in aufsteigender Reihenfolge', () => {
    expect(gradFolge).toHaveLength(19);
    expect(gradFolge[0]).toEqual({ art: 'kup', grad: 10 });
    expect(gradFolge[9]).toEqual({ art: 'kup', grad: 1 });
    expect(gradFolge[10]).toEqual({ art: 'dan', grad: 1 });
    expect(gradFolge[18]).toEqual({ art: 'dan', grad: 9 });
  });
  it('Index und Vergleich', () => {
    expect(gradIndex({ art: 'kup', grad: 10 })).toBe(0);
    expect(gradIndex({ art: 'kup', grad: 1 })).toBe(9);
    expect(gradIndex({ art: 'dan', grad: 1 })).toBe(10);
    expect(gradIndex({ art: 'poom', grad: 2 })).toBe(gradIndex({ art: 'dan', grad: 2 }));
    expect(vergleiche({ art: 'kup', grad: 8 }, { art: 'kup', grad: 7 })).toBeLessThan(0);
    expect(vergleiche({ art: 'dan', grad: 1 }, { art: 'kup', grad: 1 })).toBeGreaterThan(0);
    expect(vergleiche({ art: 'dan', grad: 10 }, { art: 'kup', grad: 1 })).toBeNull();
  });
  it('Gültigkeit, Namen, nächste Stufe', () => {
    expect(istStufe({ art: 'kup', grad: 11 })).toBe(false);
    expect(istStufe({ art: 'poom', grad: 4 })).toBe(false);
    expect(istStufe({ art: 'dan', grad: 1.5 })).toBe(false);
    expect(gradName({ art: 'kup', grad: 9 })).toBe('9. Kup');
    expect(naechste({ art: 'kup', grad: 1 })).toEqual({ art: 'dan', grad: 1 });
    expect(naechste({ art: 'dan', grad: 9 })).toBeNull();
  });
});

describe('letzter Grad als Kup', () => {
  const start = (): Bestand => unwrap(personAnlegen(leererBestand(), 'p1', 'Test Person'));
  it('Kup 1–10 erlaubt, 11 abgelehnt, Rundreise', () => {
    const b = unwrap(letztenDanSetzen(start(), 'p1', 1, '2025-01-01', 'kup'));
    expect(b.personen[0]?.letzterDan).toEqual({ art: 'kup', grad: 1, datum: '2025-01-01' });
    expect(unwrap(bestandLesen(bestandSchreiben(b)))).toEqual(b);
    expect(letztenDanSetzen(start(), 'p1', 11, '2025-01-01', 'kup').ok).toBe(false);
    expect(letztenDanSetzen(start(), 'p1', 0, '2025-01-01', 'kup').ok).toBe(false);
  });
});
