import {
  bestandLesen,
  bestandSchreiben,
  einSchrittVorlagen,
  istUebungGueltig,
  leererBestand,
  personAnlegen,
  pruefeEinSchritt,
  pruefungPlanen,
  rueckmeldungMailto,
  uebungAusVorlage,
  uebungEntfernen,
  uebungHinzufuegen,
  uebungVerschieben,
  vorlageZuordnen,
  vorschlaege,
  type Bestand,
  type Result,
  type Uebung,
  type Vorlage,
} from '../src/logic/index.ts';

const unwrap = <T>(r: Result<T>): T => {
  if (!r.ok) throw new Error(r.error);
  return r.value;
};

const u = (id: string, angriff = 'A' + id): Uebung => ({
  id,
  name: 'Übung ' + id,
  angriff: { bezeichnung: angriff },
  abwehr: { bezeichnung: 'Abwehr' },
  konter: [],
});

const vorlagen: Vorlage[] = [
  {
    id: 'v2',
    name: 'Test 2',
    grad: { art: 'dan', grad: 2 },
    angriff: { bezeichnung: 'x' },
    abwehr: { bezeichnung: 'y' },
    konter: [],
    quelle: 'Testdaten',
  },
  {
    id: 'v3',
    name: 'Test 3',
    grad: { art: 'dan', grad: 3 },
    angriff: { bezeichnung: 'x' },
    abwehr: { bezeichnung: 'y' },
    konter: [],
    quelle: 'Testdaten',
  },
];

function basis(): Bestand {
  const b = unwrap(personAnlegen(leererBestand(), 'p1', 'Test Person'));
  return unwrap(pruefungPlanen(b, 'p1', 'x', 2, null));
}

describe('1-Schritt-Übungen', () => {
  it('legt an, verschiebt, entfernt', () => {
    let b = unwrap(uebungHinzufuegen(basis(), 'p1', u('1')));
    b = unwrap(uebungHinzufuegen(b, 'p1', u('2')));
    b = unwrap(uebungVerschieben(b, 'p1', '2', -1));
    expect(b.personen[0]?.pruefung?.einSchritt.map((x) => x.id)).toEqual(['2', '1']);
    b = unwrap(uebungVerschieben(b, 'p1', '2', -1));
    expect(b.personen[0]?.pruefung?.einSchritt.map((x) => x.id)).toEqual(['2', '1']);
    b = unwrap(uebungEntfernen(b, 'p1', '2'));
    expect(b.personen[0]?.pruefung?.einSchritt.map((x) => x.id)).toEqual(['1']);
  });

  it('lehnt doppelte ID, 4 Konter und unbekannte Liste ab', () => {
    const b = unwrap(uebungHinzufuegen(basis(), 'p1', u('1')));
    expect(uebungHinzufuegen(b, 'p1', u('1')).ok).toBe(false);
    const k = { bezeichnung: 'k' };
    expect(uebungHinzufuegen(b, 'p1', { ...u('2'), konter: [k, k, k, k] }).ok).toBe(false);
    const a = {
      bezeichnung: 'z',
      aufbau: {
        fussVorne: 'links' as const,
        stellungId: 'nix',
        technikId: 'nix',
        seite: 'links' as const,
      },
    };
    expect(uebungHinzufuegen(b, 'p1', { ...u('3'), angriff: a }).ok).toBe(false);
  });

  it('übernimmt Vorlage als Kopie', () => {
    const b = unwrap(uebungAusVorlage(basis(), 'p1', 'u1', 'v2', vorlagen));
    expect(b.personen[0]?.pruefung?.einSchritt[0]?.vorlageId).toBe('v2');
    expect(uebungAusVorlage(b, 'p1', 'u2', 'gibtsnicht', vorlagen).ok).toBe(false);
  });

  it('Mengenprüfung: 8 verschiedene Übungen', () => {
    const sieben = [1, 2, 3, 4, 5, 6, 7].map((i) => u(String(i)));
    expect(pruefeEinSchritt(sieben).ok).toBe(false);
    expect(pruefeEinSchritt([...sieben, u('8')]).ok).toBe(true);
    expect(pruefeEinSchritt([...sieben, u('9', 'A1')]).ok).toBe(false);
  });

  it('Pruefung planen behält die Übungen', () => {
    let b = unwrap(uebungHinzufuegen(basis(), 'p1', u('1')));
    b = unwrap(pruefungPlanen(b, 'p1', 'x', 2, '2027-01-01'));
    expect(b.personen[0]?.pruefung?.einSchritt).toHaveLength(1);
  });
});

describe('Vorlagen-Zuordnung', () => {
  it('Überschreibung, Rücknahme, Vorschläge', () => {
    let b = unwrap(vorlageZuordnen(basis(), 'v3', { art: 'dan', grad: 2 }, vorlagen));
    expect(
      vorschlaege({ art: 'dan', grad: 2 }, b.vorlagenZuordnung, vorlagen).passend.map((v) => v.id),
    ).toEqual(['v2', 'v3']);
    b = unwrap(vorlageZuordnen(b, 'v3', { art: 'dan', grad: 3 }, vorlagen));
    expect(b.vorlagenZuordnung).toEqual({});
    expect(vorschlaege({ art: 'dan', grad: 2 }, {}, vorlagen).hoehere.map((v) => v.id)).toEqual([
      'v3',
    ]);
    expect(vorlageZuordnen(b, 'v3', { art: 'dan', grad: 99 }, vorlagen).ok).toBe(false);
    expect(vorlageZuordnen(b, 'nix', null, vorlagen).ok).toBe(false);
  });

  it('Rückmeldung nur mit Adresse und Änderung, ohne Personendaten', () => {
    const b = unwrap(vorlageZuordnen(basis(), 'v3', { art: 'dan', grad: 2 }, vorlagen));
    expect(rueckmeldungMailto(undefined, b, '', vorlagen)).toBeNull();
    expect(rueckmeldungMailto('kaputt', b, '', vorlagen)).toBeNull();
    expect(rueckmeldungMailto('a@b.de', basis(), '', vorlagen)).toBeNull();
    const m = rueckmeldungMailto('a@b.de', b, 'Hinweis', vorlagen) ?? '';
    expect(m.startsWith('mailto:a@b.de?')).toBe(true);
    expect(decodeURIComponent(m)).toContain('v3');
    expect(decodeURIComponent(m)).not.toContain('Test Person');
  });
});

describe('Speichern', () => {
  it('Rundlauf und Migration älterer Stände', () => {
    let b = unwrap(uebungHinzufuegen(basis(), 'p1', u('1')));
    b = unwrap(vorlageZuordnen(b, 'v3', { art: 'dan', grad: 2 }, vorlagen));
    expect(unwrap(bestandLesen(bestandSchreiben(b)))).toEqual(b);
    const alt = JSON.parse(bestandSchreiben(basis()));
    delete alt.vorlagenZuordnung;
    delete alt.personen[0].pruefung.einSchritt;
    const g = unwrap(bestandLesen(JSON.stringify(alt)));
    expect(g.vorlagenZuordnung).toEqual({});
    expect(g.personen[0]?.pruefung?.einSchritt).toEqual([]);
  });

  it('weist beschädigte Übungen ab', () => {
    const j = JSON.parse(bestandSchreiben(unwrap(uebungHinzufuegen(basis(), 'p1', u('1')))));
    j.personen[0].pruefung.einSchritt[0].angriff = 5;
    expect(bestandLesen(JSON.stringify(j)).ok).toBe(false);
  });
});

describe('ausgelieferte Vorlagen', () => {
  it('sind gültig, eindeutig und mit Quelle', () => {
    const ids = einSchrittVorlagen.map((v) => v.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThan(0);
    for (const v of einSchrittVorlagen) {
      expect(v.quelle).not.toBe('');
      expect(
        istUebungGueltig({
          id: v.id,
          name: v.name,
          angriff: v.angriff,
          abwehr: v.abwehr,
          konter: v.konter,
        }),
      ).toBe(true);
    }
  });

  it('lassen sich übernehmen', () => {
    const v = einSchrittVorlagen[0];
    expect(v).toBeDefined();
    const b = unwrap(uebungAusVorlage(basis(), 'p1', 'u1', v?.id ?? ''));
    expect(b.personen[0]?.pruefung?.einSchritt).toHaveLength(1);
  });
});
