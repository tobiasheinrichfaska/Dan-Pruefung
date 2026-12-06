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
}

const schluessel = (t: Bruchtest): string => t.bezeichnung.trim().toLowerCase();

const verschiedene = (tests: readonly Bruchtest[]): number =>
  new Set(tests.map(schluessel).filter((s) => s !== '')).size;

const plural = (n: number, eins: string, mehr: string): string => (n === 1 ? eins : mehr);

export function pruefeBruchtests(
  grad: number,
  tests: Bruchtest[],
): { ok: boolean; fehlt: string[] } {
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
  if (spruenge < anf.sprungtechniken) {
    const n = anf.sprungtechniken - spruenge;
    fehlt.push(
      `Es ${plural(n, 'fehlt', 'fehlen')} ${n} verschiedene ${plural(n, 'Sprungtechnik', 'Sprungtechniken')}.`,
    );
  }

  return { ok: fehlt.length === 0, fehlt };
}
