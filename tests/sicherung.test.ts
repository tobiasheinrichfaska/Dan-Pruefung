import {
  leererBestand,
  personAnlegen,
  sicherungDateiname,
  sicherungErstellen,
  sicherungLesen,
  type Result,
  type Bestand,
} from '../src/logic/index.ts';

const unwrap = <T>(r: Result<T>): T => {
  if (!r.ok) throw new Error(r.error);
  return r.value;
};
const jetzt = new Date('2026-12-06T12:00:00Z');

describe('Sicherungsdatei', () => {
  it('Rundreise ist verlustfrei', () => {
    const b: Bestand = unwrap(personAnlegen(leererBestand(), 'p1', 'Test Person'));
    expect(unwrap(sicherungLesen(sicherungErstellen(b, jetzt)))).toEqual(b);
  });
  it('Dateiname enthält nur das Datum', () => {
    expect(sicherungDateiname(jetzt)).toBe('dan-pruefung-sicherung-2026-12-06.json');
  });
  it('lehnt fremde, kaputte und neuere Dateien ab', () => {
    const b = leererBestand();
    const gut = JSON.parse(sicherungErstellen(b, jetzt));
    expect(sicherungLesen('{').ok).toBe(false);
    expect(sicherungLesen('[]').ok).toBe(false);
    expect(sicherungLesen(JSON.stringify({ ...gut, app: 'andere' })).ok).toBe(false);
    expect(sicherungLesen(JSON.stringify({ ...gut, sicherungVersion: 2 })).ok).toBe(false);
    expect(sicherungLesen(JSON.stringify({ ...gut, bestand: { version: 1 } })).ok).toBe(false);
  });
});
