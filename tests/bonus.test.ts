import { bonusAuswertung, bonusKatalog } from '../src/logic/bonus';

describe('bonusAuswertung (PO 2024 Nr. 8e)', () => {
  it('WT-Kampfrichter 1.5 + 3 Lehrgänge 0.6 = 2.1 erreicht', () => {
    const r = bonusAuswertung({ lizenzIds: ['wt-kampfrichter'], lehrgaenge: 3 }, 1);
    expect(r.summe).toBe(2.1);
    expect(r.erreicht).toBe(true);
    expect(r.kannAusgleichen).toBe(true);
  });

  it('pro Gruppe zählt nur die höchstrangige Lizenz', () => {
    const r = bonusAuswertung(
      { lizenzIds: ['kr-anwaerter', 'kr-bundes', 'trainer-b', 'trainer-c'], lehrgaenge: 0 },
      2,
    );
    expect(r.summe).toBe(1.8);
    expect(r.angerechnet.sort()).toEqual(['kr-bundes', 'trainer-b']);
  });

  it('7 Lehrgänge werden auf 5 gedeckelt', () => {
    const r = bonusAuswertung({ lizenzIds: [], lehrgaenge: 7 }, 1);
    expect(r.summe).toBe(1);
    expect(r.erreicht).toBe(false);
  });

  it('5 Lehrgänge + DOSB 0.2 + Prüfer 0.3 + Trainer C 0.8 = 2.3 (Gleitkomma)', () => {
    const r = bonusAuswertung(
      { lizenzIds: ['dosb-nicht-fachspezifisch', 'pruefer-cba', 'trainer-c'], lehrgaenge: 5 },
      3,
    );
    expect(r.summe).toBe(2.3);
    expect(r.erreicht).toBe(true);
  });

  it('genau auf der Schwelle 2.0 gilt als erreicht', () => {
    const r = bonusAuswertung({ lizenzIds: ['trainer-b'], lehrgaenge: 5 }, 1);
    expect(r.summe).toBe(2);
    expect(r.erreicht).toBe(true);
  });

  it('Poom-Lizenz zählt bei Dan nicht', () => {
    const r = bonusAuswertung({ lizenzIds: ['trainerassistent'], lehrgaenge: 0 }, 1);
    expect(r.summe).toBe(0);
    expect(r.angerechnet).toEqual([]);
  });

  it('knapp unter der Schwelle: nicht erreicht', () => {
    const r = bonusAuswertung({ lizenzIds: ['trainer-a'], lehrgaenge: 3 }, 4);
    expect(r.summe).toBe(1.8);
    expect(r.erreicht).toBe(false);
    expect(r.kannAusgleichen).toBe(false);
  });

  it('unbekannte Lizenz-IDs werden ignoriert; Katalog hat eindeutige IDs', () => {
    const r = bonusAuswertung({ lizenzIds: ['gibt-es-nicht'], lehrgaenge: 0 }, 1);
    expect(r.summe).toBe(0);
    expect(new Set(bonusKatalog.map((l) => l.id)).size).toBe(bonusKatalog.length);
  });
});

describe('bonusAuswertung – ungültige Grade', () => {
  it('wertet ohne gültigen Dan-Grad nichts aus', () => {
    for (const g of [0, 10, Number.NaN]) {
      const r = bonusAuswertung({ lizenzIds: ['wt-kampfrichter'], lehrgaenge: 5 }, g);
      expect(r).toMatchObject({ summe: 0, erreicht: false, kannAusgleichen: false });
    }
  });
});

describe('bonusAuswertung – je Gruppe zählt der höchste Wert', () => {
  it('Bundes-Kampfrichter (0,8) schlägt WT-Coach (0,6) unabhängig von der Eingabereihenfolge', () => {
    for (const ids of [
      ['wt-coach', 'kr-bundes'],
      ['kr-bundes', 'wt-coach'],
    ]) {
      const r = bonusAuswertung({ lizenzIds: ids, lehrgaenge: 0 }, 1);
      expect(r.summe).toBe(0.8);
      expect(r.angerechnet).toEqual(['kr-bundes']);
    }
  });
  it('bei gleichem Wert ist die Summe gleich, egal welche Lizenz zählt', () => {
    expect(bonusAuswertung({ lizenzIds: ['kr-landes', 'wt-coach'], lehrgaenge: 0 }, 1).summe).toBe(
      0.6,
    );
  });
});
