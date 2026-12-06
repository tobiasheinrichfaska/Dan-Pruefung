import {
  bonusRegel,
  danProgramm,
  danProgramme,
  fruehesterTermin,
  rules,
} from '../src/logic/index.ts';

describe('Regeldaten PO 2024', () => {
  it('hat Programme für Dan 1–9 mit Fundstelle', () => {
    expect(danProgramme.map((p) => p.grad)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(danProgramme.every((p) => p.quelle.includes('S. '))).toBe(true);
    expect(rules.minDan).toBe(1);
    expect(rules.maxDan).toBe(9);
  });
  it('Wahlpflicht: 2 aus 11 bis 5. Dan, 3 aus 12 ab 6. Dan', () => {
    expect(danProgramm(5)?.wahlpflicht).toEqual({ auswahl: 2, aus: 11 });
    expect(danProgramm(6)?.wahlpflicht).toEqual({ auswahl: 3, aus: 12 });
  });
  it('Bonus: Schwelle 2,0, höchstens 5 Lehrgänge à 0,2', () => {
    expect(bonusRegel.schwelleDan).toBe(2);
    expect(bonusRegel.maxLehrgaenge * bonusRegel.wertLehrgang).toBeCloseTo(1);
  });
});

describe('fruehesterTermin', () => {
  it('1. → 2. Dan: 1 Jahr minus 14 Tage', () => {
    expect(fruehesterTermin('2025-06-30', 2)).toBe('2026-06-16');
  });
  it('3. → 4. Dan: 3 Jahre', () => {
    expect(fruehesterTermin('2020-01-15', 4)).toBe('2023-01-01');
  });
  it('ungültige Eingaben ergeben null', () => {
    expect(fruehesterTermin('kaputt', 2)).toBeNull();
    expect(fruehesterTermin('2025-01-01', 10)).toBeNull();
  });
});
