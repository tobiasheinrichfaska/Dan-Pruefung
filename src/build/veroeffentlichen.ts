// Publishing the built single file into a bunny.net storage zone (pattern of the `englisch` repo).
// Only index.html is known to be a build; it is uploaded only when its checksum differs, then read back
// from the storage list and through the public address. Network and waiting are passed in, so the whole
// run is testable offline. Runs under Node directly (type stripping), no dependencies.
import { createHash } from 'node:crypto';

export interface Datei {
  readonly pfad: string;
  readonly inhalt: Uint8Array;
}

export interface Ziel {
  readonly zone: string;
  readonly adresse: string;
  readonly passwort: string;
}

export interface Umgebung {
  readonly holen: (url: string, init?: RequestInit) => Promise<Response>;
  readonly warten: (ms: number) => Promise<void>;
  readonly melden: (zeile: string) => void;
}

const SPEICHER = 'https://storage.bunnycdn.com';
const SEITEN_DATEIEN = ['index.html'];
const VERSUCHE = 3;

export const pruefsumme = (inhalt: Uint8Array): string =>
  createHash('sha256').update(inhalt).digest('hex');

/** What keeps a build from being published; empty when it is exactly the expected files. */
export function paketFehler(pfade: readonly string[]): string[] {
  const fehler = pfade
    .filter((pfad) => !SEITEN_DATEIEN.includes(pfad))
    .map((pfad) => `unerwartete Datei im Build: ${pfad}`);
  for (const pflicht of SEITEN_DATEIEN)
    if (!pfade.includes(pflicht)) fehler.push(`im Build fehlt: ${pflicht}`);
  return fehler;
}

export interface Lauf {
  /** GITHUB_RUN_ATTEMPT; missing when run by hand outside GitHub. */
  readonly versuch: string | undefined;
  readonly commit: string;
  /** The full ref, e.g. refs/heads/main. */
  readonly zweig: string;
}

/**
 * A re-run of an old workflow run builds its old commit; it must not replace what was published since.
 * `kopfLesen` returns the output of `git ls-remote` for the branch. A first attempt is not checked.
 */
export function pruefeStand(lauf: Lauf, kopfLesen: (zweig: string) => string): void {
  if (lauf.versuch === undefined || lauf.versuch === '1') return;
  const zeilen = lauf.zweig === '' ? [] : kopfLesen(lauf.zweig).split('\n');
  const kopf = zeilen
    .map((zeile) => zeile.trim().split('\t'))
    .find(([, ref]) => ref === lauf.zweig)?.[0];
  if (!kopf || lauf.commit === '')
    throw new Error('Kopf des Zweigs nicht ermittelbar, nicht veröffentlicht');
  if (kopf !== lauf.commit)
    throw new Error(
      'alter Stand, nicht veröffentlicht; den Workflow von Hand auf dem Zweig starten',
    );
}

export function zielFehler(ziel: Ziel): string[] {
  const fehler: string[] = [];
  if (!/^[a-z0-9-]+$/.test(ziel.zone)) fehler.push('BUNNY_ZONE fehlt oder ist kein Zonenname');
  if (!/^[a-z0-9-]+\.b-cdn\.net$/.test(ziel.adresse))
    fehler.push('BUNNY_ADRESSE fehlt oder ist keine b-cdn-Adresse');
  if (ziel.passwort === '') fehler.push('BUNNY_STORAGE_PASSWORT fehlt');
  return fehler;
}

/** The files whose checksum in the storage differs or is missing. */
export function hochzuladen(
  dateien: readonly Datei[],
  online: ReadonlyMap<string, string>,
): Datei[] {
  return dateien.filter((d) => online.get(d.pfad) !== pruefsumme(d.inhalt));
}

async function mitWiederholung<T>(umgebung: Umgebung, tun: () => Promise<T>): Promise<T> {
  for (let versuch = 1; ; versuch++) {
    try {
      return await tun();
    } catch (fehler) {
      if (versuch >= VERSUCHE) throw fehler;
      await umgebung.warten(2000 * versuch);
    }
  }
}

/** Path → checksum of what the storage holds in the root of the zone. */
async function bestand(ziel: Ziel, umgebung: Umgebung): Promise<Map<string, string>> {
  const gefunden = new Map<string, string>();
  await mitWiederholung(umgebung, async () => {
    const antwort = await umgebung.holen(`${SPEICHER}/${ziel.zone}/`, {
      headers: { AccessKey: ziel.passwort, Accept: 'application/json' },
      redirect: 'error',
    });
    if (!antwort.ok) throw new Error(`Liste des Speichers nicht lesbar (HTTP ${antwort.status})`);
    const eintraege = (await antwort.json()) as {
      ObjectName: string;
      IsDirectory: boolean;
      Checksum?: string | null;
    }[];
    for (const e of eintraege) {
      if (!e.IsDirectory) gefunden.set(e.ObjectName, (e.Checksum ?? '').toLowerCase());
    }
  });
  return gefunden;
}

async function ablegen(ziel: Ziel, umgebung: Umgebung, datei: Datei): Promise<void> {
  await mitWiederholung(umgebung, async () => {
    const antwort = await umgebung.holen(`${SPEICHER}/${ziel.zone}/${datei.pfad}`, {
      method: 'PUT',
      headers: {
        AccessKey: ziel.passwort,
        'Content-Type': 'application/octet-stream',
        Checksum: pruefsumme(datei.inhalt).toUpperCase(),
      },
      body: datei.inhalt as Uint8Array<ArrayBuffer>,
      redirect: 'error',
    });
    if (antwort.status !== 200 && antwort.status !== 201)
      throw new Error(`${datei.pfad}: Hochladen abgelehnt (HTTP ${antwort.status})`);
  });
}

/** Whether the public address serves exactly this file; returns what is wrong otherwise. */
async function nachlesen(ziel: Ziel, umgebung: Umgebung, datei: Datei): Promise<string | null> {
  let problem = '';
  for (let versuch = 1; versuch <= VERSUCHE; versuch++) {
    if (versuch > 1) await umgebung.warten(5000);
    try {
      const antwort = await umgebung.holen(`https://${ziel.adresse}/${datei.pfad}`);
      const inhalt = new Uint8Array(await antwort.arrayBuffer());
      if (!antwort.ok) problem = `HTTP ${antwort.status}`;
      else if (pruefsumme(inhalt) !== pruefsumme(datei.inhalt)) problem = 'anderer Inhalt';
      else return null;
    } catch (fehler) {
      problem = (fehler as Error).message;
    }
  }
  return `${datei.pfad}: ${problem}`;
}

/** Uploads what changed and reads it back. Throws with the reason when anything is not as built. */
export async function veroeffentlichen(
  dateien: readonly Datei[],
  ziel: Ziel,
  umgebung: Umgebung,
): Promise<void> {
  const fehler = [...paketFehler(dateien.map((d) => d.pfad)), ...zielFehler(ziel)];
  if (fehler.length > 0) throw new Error(fehler.slice(0, 5).join('; '));

  const neu = hochzuladen(dateien, await bestand(ziel, umgebung));
  for (const datei of neu) await ablegen(ziel, umgebung, datei);
  umgebung.melden(
    `Hochgeladen: ${neu.length} Dateien, unverändert: ${dateien.length - neu.length}`,
  );

  const abweichend = hochzuladen(dateien, await bestand(ziel, umgebung));
  if (abweichend.length > 0)
    throw new Error(
      `${abweichend.length} Datei(en) liegen nicht wie gebaut im Speicher: ${abweichend.map((d) => d.pfad).join(', ')}`,
    );
  const probleme: string[] = [];
  for (const datei of dateien) {
    const problem = await nachlesen(ziel, umgebung, datei);
    if (problem) probleme.push(problem);
    else umgebung.melden(`${datei.pfad}: online identisch`);
  }
  if (probleme.length > 0) throw new Error(`online nicht wie gebaut — ${probleme.join('; ')}`);
}
