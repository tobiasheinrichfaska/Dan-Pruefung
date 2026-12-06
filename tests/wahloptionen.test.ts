import { pruefeWahl, wahlProgramm, wahlProgramme } from '../src/logic/wahloptionen';

describe('Wahloptionen', () => {
  it('führt Kup 8–1 und Dan 1–9', () => {
    expect(wahlProgramme).toHaveLength(8 + 9);
    expect(wahlProgramm('kup', 9)).toBeUndefined();
    expect(wahlProgramm('dan', 10)).toBeUndefined();
  });

  it('Dan 1–5: 2 aus 11, Dan 6–9: 3 aus 12', () => {
    for (let g = 1; g <= 5; g++) {
      const p = wahlProgramm('dan', g);
      expect([p?.auswahl, p?.aus]).toEqual([2, 11]);
    }
    for (let g = 6; g <= 9; g++) {
      const p = wahlProgramm('dan', g);
      expect([p?.auswahl, p?.aus]).toEqual([3, 12]);
    }
  });

  it('Kup: 8.–5. je 1 aus 5, 4.–1. je 1 aus 9', () => {
    for (let g = 5; g <= 8; g++) {
      const p = wahlProgramm('kup', g);
      expect([p?.auswahl, p?.aus]).toEqual([1, 5]);
    }
    for (let g = 1; g <= 4; g++) {
      const p = wahlProgramm('kup', g);
      expect([p?.auswahl, p?.aus]).toEqual([1, 9]);
    }
  });

  it('jede Option hat Text, Bereich und fortlaufende Nummer', () => {
    for (const p of wahlProgramme) {
      expect(p.optionen).toHaveLength(p.aus);
      p.optionen.forEach((o, i) => {
        expect(o.nr).toBe(i + 1);
        expect(o.text.length).toBeGreaterThan(0);
        expect(o.bereich.length).toBeGreaterThan(0);
        expect(o.text).not.toMatch(/\s{2,}/);
      });
      expect(p.quelle).toMatch(/^PO 2024 \(Stand 12\.09\.2026\), Erster Teil § 2, S\. \d+$/);
    }
  });

  it('Dan 6–9: Option 12 ist der Bruchtest', () => {
    for (let g = 6; g <= 9; g++) {
      expect(wahlProgramm('dan', g)?.optionen[11]?.bereich).toBe('Bruchtest');
    }
  });

  it('pruefeWahl akzeptiert genau die geforderte Anzahl', () => {
    expect(pruefeWahl('dan', 1, [1, 7])).toEqual({ ok: true, fehlt: [] });
    expect(pruefeWahl('dan', 6, [1, 7, 12]).ok).toBe(true);
    expect(pruefeWahl('kup', 8, [3]).ok).toBe(true);
  });

  it('pruefeWahl meldet fehlende und zu viele Optionen', () => {
    expect(pruefeWahl('dan', 1, [1]).fehlt).toEqual(['Es fehlt 1 Wahloption.']);
    expect(pruefeWahl('dan', 6, [1]).fehlt).toEqual(['Es fehlen 2 Wahloptionen.']);
    expect(pruefeWahl('dan', 1, [1, 2, 3]).fehlt).toEqual(['Zu viele Wahloptionen (höchstens 2).']);
    expect(pruefeWahl('dan', 1, [1, 1]).ok).toBe(false);
  });

  it('pruefeWahl meldet unbekannte Optionen und Grade', () => {
    expect(pruefeWahl('dan', 1, [1, 13])).toEqual({
      ok: false,
      fehlt: ['Unbekannte Option 13.', 'Es fehlt 1 Wahloption.'],
    });
    expect(pruefeWahl('kup', 9, [1])).toEqual({ ok: false, fehlt: ['Unbekannter Grad.'] });
  });
});
