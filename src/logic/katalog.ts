import type { Bestand } from './model.ts';
import type { Bruchtest } from './bruchtest.ts';

/**
 * Eigene Liste für Stellungen und Techniken (Entscheidung Tobias 2026-12-06): Die PO enthält keine
 * Kataloge, daher pflegt der Nutzer sie selbst; die App erfindet keinen Standard.
 */
export type Sprache = 'de' | 'ko';
export type Seite = 'links' | 'rechts';
export type TechnikArt = 'hand' | 'fuss' | 'sprung';

export interface StellungEintrag {
  id: string;
  de: string;
  ko: string;
}

export interface TechnikEintrag extends StellungEintrag {
  art: TechnikArt;
}

export interface Katalog {
  stellungen: StellungEintrag[];
  techniken: TechnikEintrag[];
}

export const leererKatalog = (): Katalog => ({ stellungen: [], techniken: [] });

/** Aufbau einer Technik-Bezeichnung (PO verlangt nur die Ansage, Aufbau ist Wunsch Tobias). */
export interface Aufbau {
  fussVorne: Seite;
  stellungId: string;
  technikId: string;
  seite: Seite;
}

/**
 * Wörter je Sprache, als Daten, damit die Schreibweise umschaltbar und änderbar bleibt.
 * Annahme: Koreanisch links = „oen“, rechts = „oreun“ (Umschrift); die PO nennt dazu nichts.
 */
export const bezeichnungsWoerter: Record<
  Sprache,
  {
    links: string;
    rechts: string;
    fussVorne: (seite: string) => string;
    trenner: string;
    folge: string;
  }
> = {
  de: {
    links: 'links',
    rechts: 'rechts',
    fussVorne: (s) => `${s === 'links' ? 'Linker' : 'Rechter'} Fuß vorne`,
    trenner: ', ',
    folge: ' → ',
  },
  ko: {
    links: 'oen',
    rechts: 'oreun',
    fussVorne: (s) => `${s} (Fuß vorne)`,
    trenner: ' ',
    folge: ' → ',
  },
};

const finde = <T extends StellungEintrag>(liste: readonly T[], id: string): T | undefined =>
  liste.find((e) => e.id === id);

/** Baut die Bezeichnung einer Technik; `null`, wenn ein Katalogeintrag fehlt. */
export function bezeichnungAufbauen(a: Aufbau, katalog: Katalog, sprache: Sprache): string | null {
  const st = finde(katalog.stellungen, a.stellungId);
  const te = finde(katalog.techniken, a.technikId);
  if (!st || !te) return null;
  const w = bezeichnungsWoerter[sprache];
  const name = (e: StellungEintrag) => (sprache === 'ko' && e.ko.trim() !== '' ? e.ko : e.de);
  const fuss = w.fussVorne(a.fussVorne === 'links' ? w.links : w.rechts);
  const seite = a.seite === 'links' ? w.links : w.rechts;
  return [fuss, name(st), `${name(te)} ${seite}`].join(w.trenner);
}

/** Bezeichnung eines Bruchtests: aus dem Aufbau, sonst (oder bei fehlendem Eintrag) der gespeicherte Text. */
export function bruchtestText(t: Bruchtest, katalog: Katalog, sprache: Sprache): string {
  return (t.aufbau && bezeichnungAufbauen(t.aufbau, katalog, sprache)) || t.bezeichnung;
}

/** Verbundene Folge (gleiche folgeId, Listenreihenfolge) als eine Zeile; Einzeltests je eine Zeile. */
export function folgenText(
  tests: readonly Bruchtest[],
  katalog: Katalog,
  sprache: Sprache,
): string[] {
  const zeilen: string[] = [];
  const folgen = new Map<string, number>();
  for (const t of tests) {
    const text = bruchtestText(t, katalog, sprache);
    if (t.folgeId === undefined) {
      zeilen.push(text);
      continue;
    }
    const i = folgen.get(t.folgeId);
    if (i === undefined) {
      folgen.set(t.folgeId, zeilen.length);
      zeilen.push(text);
    } else {
      zeilen[i] = `${zeilen[i]}${bezeichnungsWoerter[sprache].folge}${text}`;
    }
  }
  return zeilen;
}

export type KatalogTeil = 'stellung' | 'technik';

export const katalogVerwendet = (b: Bestand, teil: KatalogTeil, id: string): boolean =>
  b.personen.some((p) =>
    p.pruefung?.bruchtests.some((t) =>
      teil === 'stellung' ? t.aufbau?.stellungId === id : t.aufbau?.technikId === id,
    ),
  );
