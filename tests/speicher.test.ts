import { createVault, memoryEnvironment } from 'local-vault';
import {
  bestandLaden,
  bestandLesen,
  bestandSchreiben,
  bestandSpeichern,
  fachAnlegen,
  leererBestand,
  letztenDanSetzen,
  personAnlegen,
  pruefungPlanen,
  SLOT,
  type Bestand,
  type Result,
} from '../src/logic/index.ts';

const unwrap = <T>(r: Result<T>): T => {
  if (!r.ok) throw new Error(r.error);
  return r.value;
};

function beispiel(): Bestand {
  let b = unwrap(personAnlegen(leererBestand(), 'p1', 'Test Person'));
  b = unwrap(letztenDanSetzen(b, 'p1', 1, '2024-05-01'));
  b = unwrap(pruefungPlanen(b, 'p1', 'x1', 2, '2027-03-01'));
  return unwrap(fachAnlegen(b, 'p1', 'f1', 'Bruchtest'));
}

describe('Bestand lesen/schreiben', () => {
  it('Rundreise ist verlustfrei', () => {
    const b = beispiel();
    expect(unwrap(bestandLesen(bestandSchreiben(b)))).toEqual(b);
  });
  it('ergänzt Felder älterer Stände (ohne art, Geburtsdatum, Laufbahnbeginn)', () => {
    const alt = JSON.stringify({
      version: 1,
      personen: [
        {
          id: 'p1',
          name: 'A',
          letzterDan: { grad: 2, datum: '2020-01-01' },
          dvl: { geplantAm: null, absolviertAm: null, notiz: '' },
          pruefung: { id: 'x', zielGrad: 3, geplantAm: null, faecher: [] },
        },
      ],
    });
    const p = unwrap(bestandLesen(alt)).personen[0];
    expect(p?.letzterDan?.art).toBe('dan');
    expect(p?.pruefung?.art).toBe('dan');
    expect(p?.geburtsdatum).toBeNull();
    expect(p?.laufbahnbeginn).toBeNull();
  });
  it('lehnt Müll ab, statt still einen leeren Bestand zu liefern', () => {
    for (const s of [
      '{',
      '[]',
      '{"version":2,"personen":[]}',
      '{"version":1}',
      '{"version":1,"personen":[{"id":1}]}',
    ]) {
      expect(bestandLesen(s).ok).toBe(false);
    }
  });
});

describe('Speichern im local-vault', () => {
  const neu = () => createVault({ prefix: 'dan-pruefung', slots: [SLOT] }, memoryEnvironment());

  it('leerer Tresor ergibt leeren Bestand, danach Rundreise', async () => {
    const v = neu();
    expect((await v.startVault()).kind).toBe('open');
    expect(unwrap(bestandLaden(v))).toEqual(leererBestand());
    const b = beispiel();
    unwrap(bestandSpeichern(v, b));
    await v.saved();
    expect(unwrap(bestandLaden(v))).toEqual(b);
  });
  it('beschädigter Inhalt wird gemeldet und nicht überschrieben', async () => {
    const v = neu();
    await v.startVault();
    v.writeSlot(SLOT, '{kaputt');
    await v.saved();
    expect(bestandLaden(v).ok).toBe(false);
  });
});
