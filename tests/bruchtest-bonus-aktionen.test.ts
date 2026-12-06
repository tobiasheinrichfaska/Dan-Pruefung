import {
  bestandLesen,
  bestandSchreiben,
  bonusSetzen,
  bruchtestEntfernen,
  bruchtestHinzufuegen,
  leererBestand,
  personAnlegen,
  pruefungPlanen,
  type Bestand,
  type Result,
} from '../src/logic/index.ts';

const unwrap = <T>(r: Result<T>): T => {
  if (!r.ok) throw new Error(r.error);
  return r.value;
};
const mitPruefung = (): Bestand => {
  const b = unwrap(personAnlegen(leererBestand(), 'p1', 'Test Person'));
  return unwrap(pruefungPlanen(b, 'p1', 'x1', 1, null));
};

describe('bonusSetzen', () => {
  it('speichert Lizenzen ohne Doppelte und Lehrgänge', () => {
    const b = unwrap(
      bonusSetzen(mitPruefung(), 'p1', {
        lizenzIds: ['wt-kampfrichter', 'wt-kampfrichter'],
        lehrgaenge: 3,
      }),
    );
    expect(b.personen[0]?.bonus).toEqual({ lizenzIds: ['wt-kampfrichter'], lehrgaenge: 3 });
  });
  it('lehnt unbekannte Lizenzen und ungültige Lehrgänge ab', () => {
    const b = mitPruefung();
    expect(bonusSetzen(b, 'p1', { lizenzIds: ['gibt-es-nicht'], lehrgaenge: 0 }).ok).toBe(false);
    for (const n of [-1, 1.5, Number.NaN]) {
      expect(bonusSetzen(b, 'p1', { lizenzIds: [], lehrgaenge: n }).ok).toBe(false);
    }
    expect(bonusSetzen(b, 'nope', { lizenzIds: [], lehrgaenge: 0 }).ok).toBe(false);
  });
});

describe('Bruchtests an der Prüfung', () => {
  it('fügt hinzu, trimmt, verbindet per folgeId und entfernt', () => {
    let b = unwrap(
      bruchtestHinzufuegen(mitPruefung(), 'p1', {
        bezeichnung: ' Ap chagi ',
        art: 'einzel',
        folgeId: 'k1',
      }),
    );
    b = unwrap(
      bruchtestHinzufuegen(b, 'p1', { bezeichnung: 'Dwit chagi', art: 'sprung', folgeId: 'k1' }),
    );
    const tests = b.personen[0]?.pruefung?.bruchtests ?? [];
    expect(tests.map((t) => t.bezeichnung)).toEqual(['Ap chagi', 'Dwit chagi']);
    b = unwrap(bruchtestEntfernen(b, 'p1', 0));
    expect(b.personen[0]?.pruefung?.bruchtests).toHaveLength(1);
  });
  it('Fehlerfälle', () => {
    const b = mitPruefung();
    expect(bruchtestHinzufuegen(b, 'p1', { bezeichnung: '  ', art: 'einzel' }).ok).toBe(false);
    expect(bruchtestEntfernen(b, 'p1', 0).ok).toBe(false);
    const ohne = unwrap(personAnlegen(leererBestand(), 'p2', 'B'));
    expect(bruchtestHinzufuegen(ohne, 'p2', { bezeichnung: 'x', art: 'einzel' }).ok).toBe(false);
  });
  it('Neu-Planung behält die Bruchtests', () => {
    let b = unwrap(bruchtestHinzufuegen(mitPruefung(), 'p1', { bezeichnung: 'x', art: 'einzel' }));
    b = unwrap(pruefungPlanen(b, 'p1', 'x1', 2, '2027-01-01'));
    expect(b.personen[0]?.pruefung?.bruchtests).toHaveLength(1);
  });
});

describe('Speichern mit Bruchtests und Bonus', () => {
  it('Rundreise und Migration alter Stände', () => {
    let b = unwrap(
      bruchtestHinzufuegen(mitPruefung(), 'p1', { bezeichnung: 'x', art: 'sprung', folgeId: 'k' }),
    );
    b = unwrap(bonusSetzen(b, 'p1', { lizenzIds: ['trainer-c'], lehrgaenge: 2 }));
    expect(unwrap(bestandLesen(bestandSchreiben(b)))).toEqual(b);
    const alt = JSON.parse(bestandSchreiben(b));
    delete alt.personen[0].bonus;
    delete alt.personen[0].pruefung.bruchtests;
    const p = unwrap(bestandLesen(JSON.stringify(alt))).personen[0];
    expect(p?.bonus).toEqual({ lizenzIds: [], lehrgaenge: 0 });
    expect(p?.pruefung?.bruchtests).toEqual([]);
  });
  it('lehnt beschädigte Bruchtests ab', () => {
    const alt = JSON.parse(bestandSchreiben(mitPruefung()));
    alt.personen[0].pruefung.bruchtests = [{ bezeichnung: 5 }];
    expect(bestandLesen(JSON.stringify(alt)).ok).toBe(false);
  });
});
