import {
  hochzuladen,
  paketFehler,
  pruefeStand,
  pruefsumme,
  veroeffentlichen,
  zielFehler,
  type Datei,
  type Umgebung,
} from '../src/build/veroeffentlichen.ts';

const text = (s: string) => new TextEncoder().encode(s);
const seite: Datei = { pfad: 'index.html', inhalt: text('<html>neu</html>') };
const ziel = { zone: 'dan-test', adresse: 'dan-test.b-cdn.net', passwort: 'geheim' };

describe('Paket und Ziel', () => {
  it('verlangt genau index.html', () => {
    expect(paketFehler(['index.html'])).toEqual([]);
    expect(paketFehler([])).toHaveLength(1);
    expect(paketFehler(['index.html', 'geheim.json'])).toHaveLength(1);
  });
  it('prüft Zone, Adresse und Passwort', () => {
    expect(zielFehler(ziel)).toEqual([]);
    expect(zielFehler({ zone: '', adresse: 'x.example.com', passwort: '' })).toHaveLength(3);
  });
  it('lädt nur Geändertes hoch', () => {
    expect(hochzuladen([seite], new Map())).toHaveLength(1);
    expect(hochzuladen([seite], new Map([['index.html', pruefsumme(seite.inhalt)]]))).toHaveLength(
      0,
    );
  });
});

describe('Alter Stand', () => {
  const lauf = { versuch: '2', commit: 'aaa', zweig: 'refs/heads/main' };
  it('prüft erste Läufe nicht', () => {
    expect(() => pruefeStand({ ...lauf, versuch: '1' }, () => '')).not.toThrow();
  });
  it('lehnt einen Wiederholungslauf eines alten Commits ab', () => {
    expect(() => pruefeStand(lauf, () => 'bbb\trefs/heads/main')).toThrow(/alter Stand/);
    expect(() => pruefeStand(lauf, () => 'aaa\trefs/heads/main')).not.toThrow();
    expect(() => pruefeStand(lauf, () => '')).toThrow(/nicht ermittelbar/);
  });
});

function fake(
  speicher: Map<string, string>,
  online: () => Uint8Array,
): Umgebung & { puts: string[] } {
  const puts: string[] = [];
  return {
    puts,
    warten: async () => {},
    melden: () => {},
    holen: async (url, init) => {
      if (init?.method === 'PUT') {
        puts.push(url);
        speicher.set('index.html', pruefsumme(seite.inhalt));
        return new Response('', { status: 201 });
      }
      if (url.startsWith('https://storage.bunnycdn.com/')) {
        const liste = [...speicher].map(([ObjectName, Checksum]) => ({
          ObjectName,
          IsDirectory: false,
          Checksum,
        }));
        return new Response(JSON.stringify(liste));
      }
      return new Response(online() as Uint8Array<ArrayBuffer>);
    },
  };
}

describe('veroeffentlichen', () => {
  it('lädt hoch und liest zurück', async () => {
    const umg = fake(new Map(), () => seite.inhalt);
    await veroeffentlichen([seite], ziel, umg);
    expect(umg.puts).toHaveLength(1);
  });
  it('lädt Unverändertes nicht erneut hoch', async () => {
    const umg = fake(new Map([['index.html', pruefsumme(seite.inhalt)]]), () => seite.inhalt);
    await veroeffentlichen([seite], ziel, umg);
    expect(umg.puts).toHaveLength(0);
  });
  it('schlägt fehl, wenn online etwas anderes ausgeliefert wird', async () => {
    const umg = fake(new Map(), () => text('alt'));
    await expect(veroeffentlichen([seite], ziel, umg)).rejects.toThrow(/online nicht wie gebaut/);
  });
  it('bricht bei fehlendem Passwort vor jedem Zugriff ab', async () => {
    const umg = fake(new Map(), () => seite.inhalt);
    await expect(veroeffentlichen([seite], { ...ziel, passwort: '' }, umg)).rejects.toThrow(
      /PASSWORT/,
    );
    expect(umg.puts).toHaveLength(0);
  });
});
