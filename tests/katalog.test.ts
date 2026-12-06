import {
  bestandLesen,
  bestandSchreiben,
  bezeichnungAufbauen,
  bruchtestHinzufuegen,
  bruchtestText,
  folgenText,
  katalogEintragAnlegen,
  katalogEintragEntfernen,
  leererBestand,
  personAnlegen,
  pruefeBruchtests,
  pruefungPlanen,
  spracheSetzen,
  type Aufbau,
  type Bestand,
  type Result,
} from '../src/logic/index.ts';

const unwrap = <T>(r: Result<T>): T => {
  if (!r.ok) throw new Error(r.error);
  return r.value;
};

function basis(): Bestand {
  let b = unwrap(personAnlegen(leererBestand(), 'p1', 'Test Person'));
  b = unwrap(pruefungPlanen(b, 'p1', 'x', 2, null));
  b = unwrap(katalogEintragAnlegen(b, 'stellung', 's1', 'Vorwärtsstellung', 'ap kubi'));
  b = unwrap(katalogEintragAnlegen(b, 'technik', 't1', 'Fauststoß', 'jirugi', 'hand'));
  b = unwrap(katalogEintragAnlegen(b, 'technik', 't2', 'Sprungtritt', 'twimyo chagi', 'sprung'));
  return b;
}
const a = (technikId: string, seite: 'links' | 'rechts' = 'rechts'): Aufbau => ({
  fussVorne: 'links',
  stellungId: 's1',
  technikId,
  seite,
});

describe('eigene Liste', () => {
  it('legt an, lehnt leere/doppelte Namen und IDs ab', () => {
    const b = basis();
    expect(katalogEintragAnlegen(b, 'stellung', 's2', '  ', '').ok).toBe(false);
    expect(katalogEintragAnlegen(b, 'stellung', 's1', 'Andere', '').ok).toBe(false);
    expect(katalogEintragAnlegen(b, 'stellung', 's9', 'vorwärtsstellung', '').ok).toBe(false);
    expect(katalogEintragAnlegen(b, 'technik', 't9', 'X', '', 'bein' as never).ok).toBe(false);
  });
  it('Entfernen nur, wenn nicht verwendet', () => {
    let b = unwrap(
      bruchtestHinzufuegen(basis(), 'p1', { bezeichnung: '', art: 'einzel', aufbau: a('t1') }),
    );
    expect(katalogEintragEntfernen(b, 'technik', 't1').ok).toBe(false);
    expect(katalogEintragEntfernen(b, 'stellung', 's1').ok).toBe(false);
    b = unwrap(katalogEintragEntfernen(b, 'technik', 't2'));
    expect(b.katalog.techniken.map((t) => t.id)).toEqual(['t1']);
    expect(katalogEintragEntfernen(b, 'technik', 'nope').ok).toBe(false);
  });
});

describe('Bezeichnung aufbauen', () => {
  it('deutsch und koreanisch umschaltbar', () => {
    const b = basis();
    expect(bezeichnungAufbauen(a('t1'), b.katalog, 'de')).toBe(
      'Linker Fuß vorne, Vorwärtsstellung, Fauststoß rechts',
    );
    expect(bezeichnungAufbauen(a('t1', 'links'), b.katalog, 'ko')).toBe(
      'oen (Fuß vorne) ap kubi jirugi oen',
    );
  });
  it('fehlende Koreanisch-Namen fallen auf Deutsch zurück; fehlender Eintrag ergibt null', () => {
    let b = unwrap(katalogEintragAnlegen(basis(), 'technik', 't3', 'Halbkreistritt', ''));
    expect(bezeichnungAufbauen(a('t3'), b.katalog, 'ko')).toContain('Halbkreistritt');
    expect(bezeichnungAufbauen(a('gibtsnicht'), b.katalog, 'de')).toBeNull();
    b = unwrap(spracheSetzen(b, 'ko'));
    expect(b.sprache).toBe('ko');
    expect(spracheSetzen(b, 'fr' as never).ok).toBe(false);
  });
});

describe('Bruchtest mit Aufbau', () => {
  it('setzt Bezeichnung und Art aus dem Aufbau', () => {
    const b = unwrap(
      bruchtestHinzufuegen(basis(), 'p1', { bezeichnung: 'egal', art: 'einzel', aufbau: a('t2') }),
    );
    const t = b.personen[0]?.pruefung?.bruchtests[0];
    expect(t?.art).toBe('sprung');
    expect(t?.bezeichnung).toBe('Linker Fuß vorne, Vorwärtsstellung, Sprungtritt rechts');
    expect(bruchtestText(t!, b.katalog, 'ko')).toContain('twimyo chagi');
  });
  it('lehnt unbekannte Einträge ab', () => {
    expect(
      bruchtestHinzufuegen(basis(), 'p1', { bezeichnung: '', art: 'einzel', aufbau: a('x') }).ok,
    ).toBe(false);
  });
  it('verkettet Folgen und zählt dieselbe Technik auf beiden Seiten nur einmal', () => {
    let b = basis();
    for (const [t, s, f] of [
      ['t1', 'rechts', 'A'],
      ['t1', 'links', 'A'],
      ['t2', 'rechts', ''],
    ] as const) {
      b = unwrap(
        bruchtestHinzufuegen(b, 'p1', {
          bezeichnung: '',
          art: 'einzel',
          aufbau: a(t, s),
          ...(f ? { folgeId: f } : {}),
        }),
      );
    }
    const tests = b.personen[0]?.pruefung?.bruchtests ?? [];
    expect(folgenText(tests, b.katalog, 'de')).toEqual([
      'Linker Fuß vorne, Vorwärtsstellung, Fauststoß rechts → Linker Fuß vorne, Vorwärtsstellung, Fauststoß links',
      'Linker Fuß vorne, Vorwärtsstellung, Sprungtritt rechts',
    ]);
    // 2. Dan: 4 verschiedene Techniken nötig – hier nur 2 verschiedene (Fauststoß, Sprungtritt)
    expect(pruefeBruchtests(2, tests).fehlt).toContain('Es fehlen 2 verschiedene Techniken.');
  });
  it('Rundreise mit Liste, Sprache und Aufbau; ältere Stände ohne Liste', () => {
    let b = unwrap(
      bruchtestHinzufuegen(basis(), 'p1', { bezeichnung: '', art: 'einzel', aufbau: a('t1') }),
    );
    b = unwrap(spracheSetzen(b, 'ko'));
    expect(unwrap(bestandLesen(bestandSchreiben(b)))).toEqual(b);
    const alt = JSON.parse(bestandSchreiben(leererBestand()));
    delete alt.katalog;
    delete alt.sprache;
    expect(unwrap(bestandLesen(JSON.stringify(alt)))).toEqual(leererBestand());
    alt.katalog = { stellungen: [{ id: 1 }], techniken: [] };
    expect(bestandLesen(JSON.stringify(alt)).ok).toBe(false);
  });
});
