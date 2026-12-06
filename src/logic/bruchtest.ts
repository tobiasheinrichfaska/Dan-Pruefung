import type { Aufbau } from './katalog.ts';

/**
 * Bruchtest-Anforderungen und Prüfung der geplanten Bruchtests.
 * Quelle: PO 2024 (Stand 12.09.2026). Bezeichnungen sind Freitext (die Ansage laut Erster Teil § 3 Nr. 5e).
 */
const T = 'PO 2024 (Stand 12.09.2026)';
const NR5 = 'Erster Teil § 3 Nr. 5, S. 32–33';

export interface BruchtestAnforderung {
  grad: number;
  /** Anzahl verschiedener Techniken (null = nur „erhöhter Schwierigkeitsgrad“, keine Zählprüfung) */
  anzahl: number | null;
  /** Geforderte Kombinationslänge (null = keine Zählprüfung) */
  kombination: number | null;
  /** Anzahl verschiedener Sprungtechniken */
  sprungtechniken: number;
  quelle: string;
}

const hoeher = (grad: number, seite: number): BruchtestAnforderung => ({
  grad,
  anzahl: null,
  kombination: null,
  sprungtechniken: 0,
  quelle: `${T}, Erster Teil § 2, S. ${seite}; ${NR5} (Nr. 5h: ab 4. Dan bis zu 4 Bruchtests als Kombination)`,
});

export const bruchtestAnforderung: readonly BruchtestAnforderung[] = [
  {
    grad: 1,
    anzahl: 3,
    kombination: 2,
    sprungtechniken: 0,
    quelle: `${T}, Erster Teil § 2, S. 15; ${NR5}`,
  },
  {
    grad: 2,
    anzahl: 4,
    kombination: 2,
    sprungtechniken: 1,
    quelle: `${T}, Erster Teil § 2, S. 16; ${NR5}`,
  },
  {
    grad: 3,
    anzahl: 5,
    kombination: 3,
    sprungtechniken: 2,
    quelle: `${T}, Erster Teil § 2, S. 17; ${NR5}`,
  },
  hoeher(4, 18),
  hoeher(5, 19),
  hoeher(6, 20),
  hoeher(7, 21),
  hoeher(8, 22),
  hoeher(9, 23),
];

export interface Bruchtest {
  /** Freitext: die angesagte Technik */
  bezeichnung: string;
  art: 'einzel' | 'sprung';
  /** Verbundene Tests (Kombination) teilen dieselbe folgeId; Reihenfolge = Array-Reihenfolge */
  folgeId?: string;
  /** Strukturierter Aufbau aus der eigenen Liste; `bezeichnung` ist dann ein deutscher Stand beim Anlegen */
  aufbau?: Aufbau;
}

/** Gleiche Technik = verschieden gezählt nur, wenn die Technik selbst verschieden ist (Seite/Fuß egal). */
const schluessel = (t: Bruchtest): string =>
  t.aufbau ? `technik:${t.aufbau.technikId}` : t.bezeichnung.trim().toLowerCase();

const verschiedene = (tests: readonly Bruchtest[]): number =>
  new Set(tests.map(schluessel).filter((s) => s !== '')).size;

const plural = (n: number, eins: string, mehr: string): string => (n === 1 ? eins : mehr);

/**
 * Prüft die Bruchtests gegen die Mengenvorgaben. Mit `alter` (in Jahren am Prüfungstag) gelten die
 * Altersregeln der PO Erster Teil § 3 Nr. 5a: unter 15 Jahre keine Bruchtests; über 40 Jahre darf eine
 * vorgeschriebene Sprungtechnik durch einen Bruchtest ohne Sprung ersetzt werden.
 */
export function pruefeBruchtests(
  grad: number,
  tests: Bruchtest[],
  alter: number | null = null,
): { ok: boolean; fehlt: string[] } {
  if (alter !== null && alter < 15) {
    return tests.length === 0
      ? { ok: true, fehlt: [] }
      : {
          ok: false,
          fehlt: [
            'Unter 15 Jahre dürfen keine Bruchtests durchgeführt werden; stattdessen ist eine Wahloption zu wählen.',
          ],
        };
  }
  const anf = bruchtestAnforderung.find((a) => a.grad === grad);
  if (!anf) return { ok: false, fehlt: ['Ungültiger Dan-Grad.'] };
  if (anf.anzahl === null || anf.kombination === null) return { ok: true, fehlt: [] };
  const fehlt: string[] = [];
  if (tests.some((t) => schluessel(t) === ''))
    fehlt.push('Jeder Bruchtest braucht eine Bezeichnung.');

  const techniken = verschiedene(tests);
  if (techniken < anf.anzahl) {
    const n = anf.anzahl - techniken;
    fehlt.push(
      `Es ${plural(n, 'fehlt', 'fehlen')} ${n} verschiedene ${plural(n, 'Technik', 'Techniken')}.`,
    );
  }

  const laengen = new Map<string, number>();
  for (const t of tests) {
    if (t.folgeId !== undefined) laengen.set(t.folgeId, (laengen.get(t.folgeId) ?? 0) + 1);
  }
  const laengste = Math.max(0, ...laengen.values());
  if (laengste < anf.kombination) {
    fehlt.push(`Es fehlt eine ${anf.kombination}er-Kombination (längste Folge: ${laengste}).`);
  }

  const spruenge = verschiedene(tests.filter((t) => t.art === 'sprung'));
  const sprungSoll =
    alter !== null && alter > 40 ? Math.max(0, anf.sprungtechniken - 1) : anf.sprungtechniken;
  if (spruenge < sprungSoll) {
    const n = sprungSoll - spruenge;
    fehlt.push(
      `Es ${plural(n, 'fehlt', 'fehlen')} ${n} verschiedene ${plural(n, 'Sprungtechnik', 'Sprungtechniken')}.`,
    );
  }

  return { ok: fehlt.length === 0, fehlt };
}
