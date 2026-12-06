import { bruchtestAnforderung, pruefeBruchtests, type Bruchtest } from '../src/logic/bruchtest';

const e = (bezeichnung: string, folgeId?: string): Bruchtest => ({
  bezeichnung,
  art: 'einzel',
  ...(folgeId ? { folgeId } : {}),
});
const s = (bezeichnung: string, folgeId?: string): Bruchtest => ({
  bezeichnung,
  art: 'sprung',
  ...(folgeId ? { folgeId } : {}),
});

describe('bruchtestAnforderung', () => {
  it('enthält Dan 1–3 mit Zahlen und Fundstelle, Dan 4–9 ohne Zählung', () => {
    expect(bruchtestAnforderung).toHaveLength(9);
    const [d1, d2, d3, d4] = bruchtestAnforderung;
    expect([d1?.anzahl, d1?.kombination, d1?.sprungtechniken]).toEqual([3, 2, 0]);
    expect([d2?.anzahl, d2?.kombination, d2?.sprungtechniken]).toEqual([4, 2, 1]);
    expect([d3?.anzahl, d3?.kombination, d3?.sprungtechniken]).toEqual([5, 3, 2]);
    expect(d4?.anzahl).toBeNull();
    for (const a of bruchtestAnforderung) expect(a.quelle).toContain('S.');
  });
});

describe('pruefeBruchtests', () => {
  it('Dan 1 ok mit 3 Techniken und 2er-Kombination', () => {
    const r = pruefeBruchtests(1, [e('A', 'k'), e('B', 'k'), e('C')]);
    expect(r).toEqual({ ok: true, fehlt: [] });
  });

  it('Duplikate zählen einmal (Groß/Klein, Leerzeichen)', () => {
    const r = pruefeBruchtests(1, [e('Faust', 'k'), e(' faust ', 'k'), e('FAUST')]);
    expect(r.ok).toBe(false);
    expect(r.fehlt).toContain('Es fehlen 2 verschiedene Techniken.');
  });

  it('meldet eine zu kurze Kombination', () => {
    const r = pruefeBruchtests(1, [e('A', 'k'), e('B'), e('C')]);
    expect(r.ok).toBe(false);
    expect(r.fehlt).toEqual(['Es fehlt eine 2er-Kombination (längste Folge: 1).']);
  });

  it('Dan 2 verlangt eine Sprungtechnik', () => {
    const r = pruefeBruchtests(2, [e('A', 'k'), e('B', 'k'), e('C'), e('D')]);
    expect(r.fehlt).toEqual(['Es fehlt 1 verschiedene Sprungtechnik.']);
  });

  it('Dan 3 meldet fehlende Sprünge', () => {
    const r = pruefeBruchtests(3, [e('A', 'k'), e('B', 'k'), e('C', 'k'), e('D'), s('E')]);
    expect(r.ok).toBe(false);
    expect(r.fehlt).toEqual(['Es fehlt 1 verschiedene Sprungtechnik.']);
  });

  it('Dan 3 vollständig ok', () => {
    const r = pruefeBruchtests(3, [e('A', 'k'), e('B', 'k'), s('C', 'k'), s('D'), e('E')]);
    expect(r).toEqual({ ok: true, fehlt: [] });
  });

  it('ab Grad 4 gibt es keine Zählprüfung', () => {
    for (const g of [4, 5, 9]) expect(pruefeBruchtests(g, [])).toEqual({ ok: true, fehlt: [] });
    expect(pruefeBruchtests(42, []).ok).toBe(false);
  });
});

describe('pruefeBruchtests – Randfälle', () => {
  it('lehnt unbekannte Grade ab', () => {
    for (const g of [0, 10, -1, 1.5, Number.NaN]) {
      expect(pruefeBruchtests(g, []).ok).toBe(false);
    }
  });
  it('meldet leere Bezeichnungen', () => {
    const r = pruefeBruchtests(1, [{ bezeichnung: ' ', art: 'einzel' }]);
    expect(r.fehlt).toContain('Jeder Bruchtest braucht eine Bezeichnung.');
  });
  it('leere Liste bei Dan 1 ergibt drei Meldungen oder weniger, aber nicht ok', () => {
    const r = pruefeBruchtests(1, []);
    expect(r.ok).toBe(false);
    expect(r.fehlt.length).toBeGreaterThan(0);
  });
});
