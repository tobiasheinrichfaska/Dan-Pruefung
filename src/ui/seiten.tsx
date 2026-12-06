import { useRef, useState, type ReactNode } from 'react';
import { LockSettings } from 'local-vault';
import { vault } from '../vault.ts';
import {
  brettBeschreibung,
  brettstaerke,
  geschlechtSetzen,
  type Geschlecht,
  bezeichnungAufbauen,
  bruchtestText,
  katalogEintragAnlegen,
  katalogEintragEntfernen,
  spracheSetzen,
  type Seite,
  type Sprache,
  type TechnikArt,
  wahlProgramm,
  pruefeWahl,
  wahloptionenSetzen,
  alterAm,
  alterPruefen,
  bonusAuswertung,
  bonusKatalog,
  bonusRegel,
  bonusSetzen,
  bruchtestAnforderung,
  bruchtestEntfernen,
  bruchtestHinzufuegen,
  pruefeBruchtests,
  dvlSetzen,
  fachAnlegen,
  fruehesterTermin,
  geburtsdatumSetzen,
  laufbahnbeginnSetzen,
  letztenDanSetzen,
  personAnlegen,
  pruefungPlanen,
  pruefungsfachSetzen,
  rules,
  sicherungDateiname,
  sicherungErstellen,
  sicherungLesen,
  type Bestand,
  type GradArt,
  type StufenArt,
  KUP_MAX,
  type Person,
  type Result,
} from '../logic/index.ts';

export interface Kontext {
  bestand: Bestand;
  person: Person | null;
  waehlen: (id: string | null) => void;
  /** wendet das Ergebnis einer Aktion an und speichert; `true`, wenn es geklappt hat */
  anwenden: (r: Result<Bestand>) => boolean;
  meldung: (text: string) => void;
}

const neueId = (): string => crypto.randomUUID();
const Zeile = ({ label, children }: { label: string; children: ReactNode }) => (
  <p>
    <label>
      {label} {children}
    </label>
  </p>
);
const OhnePerson = () => <p>Bitte zuerst im Bereich „Personen“ eine Person wählen.</p>;

export function PersonenSeite({ k }: { k: Kontext }) {
  const [name, setName] = useState('');
  return (
    <section>
      <h2>Personen</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (k.anwenden(personAnlegen(k.bestand, neueId(), name))) setName('');
        }}
      >
        <Zeile label="Name">
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </Zeile>
        <button type="submit">Person anlegen</button>
      </form>
      <ul>
        {k.bestand.personen.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              aria-pressed={k.person?.id === p.id}
              onClick={() => k.waehlen(p.id)}
            >
              {k.person?.id === p.id ? '● ' : ''}
              {p.name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function StammSeite({ k }: { k: Kontext }) {
  const p = k.person;
  const [art, setArt] = useState<StufenArt>(p?.letzterDan?.art ?? 'dan');
  const [grad, setGrad] = useState(String(p?.letzterDan?.grad ?? 1));
  const [datum, setDatum] = useState(p?.letzterDan?.datum ?? '');
  if (!p) return <OhnePerson />;
  return (
    <section>
      <h2>{p.name}: Stammdaten</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          k.anwenden(letztenDanSetzen(k.bestand, p.id, Number(grad), datum, art));
        }}
      >
        <h3>Letzter Grad</h3>
        <Zeile label="Art">
          <select value={art} onChange={(e) => setArt(e.target.value as StufenArt)}>
            <option value="kup">Kup</option>
            <option value="dan">Dan</option>
            <option value="poom">Poom</option>
          </select>
        </Zeile>
        <Zeile label="Grad">
          <input
            type="number"
            min={1}
            max={art === 'kup' ? KUP_MAX : art === 'poom' ? rules.maxPoom : rules.maxDan}
            value={grad}
            onChange={(e) => setGrad(e.target.value)}
          />
        </Zeile>
        <Zeile label="Datum der Prüfung">
          <input type="date" value={datum} onChange={(e) => setDatum(e.target.value)} />
        </Zeile>
        <button type="submit">Speichern</button>
      </form>
      <h3>Alter</h3>
      <Zeile label="Geburtsdatum">
        <input
          type="date"
          value={p.geburtsdatum ?? ''}
          onChange={(e) => k.anwenden(geburtsdatumSetzen(k.bestand, p.id, e.target.value || null))}
        />
      </Zeile>
      <Zeile label="Geschlecht (nur für die Brettstärke, optional)">
        <select
          value={p.geschlecht ?? ''}
          onChange={(e) =>
            k.anwenden(
              geschlechtSetzen(k.bestand, p.id, (e.target.value || null) as Geschlecht | null),
            )
          }
        >
          <option value="">keine Angabe</option>
          <option value="m">männlich</option>
          <option value="w">weiblich</option>
        </select>
      </Zeile>
      <Zeile label="Schwarzgurtlaufbahn begann mit">
        <select
          value={p.laufbahnbeginn ?? ''}
          onChange={(e) =>
            k.anwenden(
              laufbahnbeginnSetzen(k.bestand, p.id, (e.target.value || null) as GradArt | null),
            )
          }
        >
          <option value="">unbekannt</option>
          <option value="dan">Dangrad</option>
          <option value="poom">Poomgrad</option>
        </select>
      </Zeile>
      <small>Das Geburtsdatum bleibt verschlüsselt auf diesem Gerät.</small>
    </section>
  );
}

export function DvlSeite({ k }: { k: Kontext }) {
  const p = k.person;
  if (!p) return <OhnePerson />;
  const set = (teil: Parameters<typeof dvlSetzen>[2]) =>
    k.anwenden(dvlSetzen(k.bestand, p.id, teil));
  return (
    <section>
      <h2>{p.name}: Danvorbereitungslehrgang</h2>
      <Zeile label="Geplant am">
        <input
          type="date"
          value={p.dvl.geplantAm ?? ''}
          onChange={(e) => set({ geplantAm: e.target.value || null })}
        />
      </Zeile>
      <Zeile label="Absolviert am">
        <input
          type="date"
          value={p.dvl.absolviertAm ?? ''}
          onChange={(e) => set({ absolviertAm: e.target.value || null })}
        />
      </Zeile>
      <Zeile label="Notiz">
        <input value={p.dvl.notiz} onChange={(e) => set({ notiz: e.target.value })} />
      </Zeile>
    </section>
  );
}

export function PruefungSeite({ k }: { k: Kontext }) {
  const p = k.person;
  const [art, setArt] = useState<GradArt>(p?.pruefung?.art ?? 'dan');
  const [ziel, setZiel] = useState(String(p?.pruefung?.zielGrad ?? 1));
  const [datum, setDatum] = useState(p?.pruefung?.geplantAm ?? '');
  if (!p) return <OhnePerson />;
  const pr = p.pruefung;
  const frueh =
    pr && pr.art === 'dan' && p.letzterDan
      ? fruehesterTermin(p.letzterDan.datum, pr.zielGrad)
      : null;
  const alter = pr ? alterPruefen(p, pr.art, pr.zielGrad, pr.geplantAm) : null;
  return (
    <section>
      <h2>{p.name}: Geplante Prüfung</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          k.anwenden(
            pruefungPlanen(k.bestand, p.id, pr?.id ?? neueId(), Number(ziel), datum || null, art),
          );
        }}
      >
        <Zeile label="Art">
          <select value={art} onChange={(e) => setArt(e.target.value as GradArt)}>
            <option value="dan">Dan</option>
            <option value="poom">Poom</option>
          </select>
        </Zeile>
        <Zeile label="Zielgrad">
          <input
            type="number"
            min={1}
            max={art === 'poom' ? rules.maxPoom : rules.maxDan}
            value={ziel}
            onChange={(e) => setZiel(e.target.value)}
          />
        </Zeile>
        <Zeile label="Prüfungsdatum">
          <input type="date" value={datum} onChange={(e) => setDatum(e.target.value)} />
        </Zeile>
        <button type="submit">Prüfung planen</button>
      </form>
      {pr && (
        <ul>
          {frueh && <li>Frühester Termin nach Vorbereitungszeit: {frueh}</li>}
          {frueh && pr.geplantAm && pr.geplantAm < frueh && (
            <li role="alert">Das geplante Datum liegt vor dem frühesten Termin.</li>
          )}
          {alter?.ok === false && <li role="alert">{alter.grund}</li>}
          {alter?.ok === 'unbekannt' && (
            <li>Altersprüfung nicht möglich, es fehlt: {alter.fehlt.join(', ')}.</li>
          )}
          {alter?.ok === true && <li>Alter passt.</li>}
        </ul>
      )}
    </section>
  );
}

export function FaecherSeite({ k }: { k: Kontext }) {
  const p = k.person;
  const [name, setName] = useState('');
  if (!p) return <OhnePerson />;
  if (!p.pruefung) return <p>Bitte zuerst eine Prüfung planen.</p>;
  const faecher = p.pruefung.faecher;
  const anzahl = faecher.filter((f) => f.pruefungsfach).length;
  return (
    <section>
      <h2>{p.name}: Fächer</h2>
      <p>
        Prüfungsfächer: {anzahl} von höchstens {rules.maxPruefungsfaecher}
      </p>
      <ul>
        {faecher.map((f) => (
          <li key={f.id}>
            <label>
              <input
                type="checkbox"
                checked={f.pruefungsfach}
                onChange={(e) =>
                  k.anwenden(pruefungsfachSetzen(k.bestand, p.id, f.id, e.target.checked))
                }
              />{' '}
              {f.name}
            </label>
          </li>
        ))}
      </ul>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (k.anwenden(fachAnlegen(k.bestand, p.id, neueId(), name))) setName('');
        }}
      >
        <Zeile label="Neues Fach">
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </Zeile>
        <button type="submit">Fach anlegen</button>
      </form>
      <WahlBereich k={k} />
    </section>
  );
}

export function SicherungSeite({ k }: { k: Kontext }) {
  const datei = useRef<HTMLInputElement>(null);
  const exportieren = () => {
    const jetzt = new Date();
    const blob = new Blob([sicherungErstellen(k.bestand, jetzt)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = sicherungDateiname(jetzt);
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const importieren = async (f: File | undefined) => {
    if (!f) return;
    const r = sicherungLesen(await f.text());
    if (!r.ok) return k.meldung(r.error);
    if (!window.confirm('Der aktuelle Bestand wird durch die Sicherung ersetzt. Fortfahren?'))
      return;
    if (k.anwenden(r)) k.waehlen(null);
  };
  return (
    <section>
      <h2>Sicherung und Sperre</h2>
      <p>
        <button type="button" onClick={exportieren}>
          Sicherung speichern
        </button>{' '}
        <button type="button" onClick={() => datei.current?.click()}>
          Sicherung laden
        </button>
        <input
          ref={datei}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            void importieren(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </p>
      <LockSettings vault={vault} />
      <p>
        <small>
          Alle Daten bleiben verschlüsselt auf diesem Gerät. Es werden keine Daten übertragen.
        </small>
      </p>
    </section>
  );
}

export function BruchtestSeite({ k }: { k: Kontext }) {
  const p = k.person;
  const [bez, setBez] = useState('');
  const [art, setArt] = useState<'einzel' | 'sprung'>('einzel');
  const [folge, setFolge] = useState('');
  if (!p) return <OhnePerson />;
  const pr = p.pruefung;
  if (!pr) return <p>Bitte zuerst eine Prüfung planen.</p>;
  const anf =
    pr.art === 'dan' ? bruchtestAnforderung.find((a) => a.grad === pr.zielGrad) : undefined;
  const alter = p.geburtsdatum && pr.geplantAm ? alterAm(p.geburtsdatum, pr.geplantAm) : null;
  const pruefung = pr.art === 'dan' ? pruefeBruchtests(pr.zielGrad, pr.bruchtests, alter) : null;
  const brett = brettstaerke(alter, p.geschlecht, pr.art === 'dan' ? pr.zielGrad : null);
  return (
    <section>
      <h2>{p.name}: Bruchtests</h2>
      {pr.art === 'poom' && (
        <p>
          Kinder und Jugendliche unter 15 Jahre führen keine Bruchtests durch (PO Erster Teil § 3
          Nr. 5a).
        </p>
      )}
      {anf && anf.anzahl !== null && (
        <p>
          Anforderung {pr.zielGrad}. Dan: {anf.anzahl} verschiedene Techniken, davon eine{' '}
          {anf.kombination}er-Kombination
          {anf.sprungtechniken > 0
            ? ` und ${anf.sprungtechniken} verschiedene Sprungtechnik(en)`
            : ''}
          .
        </p>
      )}
      {anf && anf.anzahl === null && (
        <p>Ab dem 4. Dan: Technik(en) mit erhöhtem Schwierigkeitsgrad nach eigener Wahl.</p>
      )}
      {brett ? (
        <p>Brettstärke: {brettBeschreibung(brett)}</p>
      ) : (
        <p>Brettstärke: Für die Anzeige fehlen Geburtsdatum und Prüfungsdatum.</p>
      )}
      <ol>
        {pr.bruchtests.map((t, i) => (
          <li key={`${i}-${t.bezeichnung}`}>
            {bruchtestText(t, k.bestand.katalog, k.bestand.sprache)} (
            {t.art === 'sprung' ? 'Sprung' : 'Einzel'}
            {t.folgeId ? `, Kombination ${t.folgeId}` : ''}){' '}
            <button
              type="button"
              onClick={() => k.anwenden(bruchtestEntfernen(k.bestand, p.id, i))}
            >
              Entfernen
            </button>
          </li>
        ))}
      </ol>
      {pruefung && (
        <ul>
          {pruefung.ok ? (
            <li>Die Mengenvorgaben sind erfüllt.</li>
          ) : (
            pruefung.fehlt.map((f) => <li key={f}>{f}</li>)
          )}
        </ul>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const test = folge.trim()
            ? { bezeichnung: bez, art, folgeId: folge }
            : { bezeichnung: bez, art };
          if (k.anwenden(bruchtestHinzufuegen(k.bestand, p.id, test))) setBez('');
        }}
      >
        <Zeile label="Angesagte Technik">
          <input value={bez} onChange={(e) => setBez(e.target.value)} />
        </Zeile>
        <Zeile label="Art">
          <select value={art} onChange={(e) => setArt(e.target.value as 'einzel' | 'sprung')}>
            <option value="einzel">Einzeltechnik</option>
            <option value="sprung">Sprungtechnik</option>
          </select>
        </Zeile>
        <Zeile label="Kombination (gleiche Kennung = verbunden)">
          <input value={folge} onChange={(e) => setFolge(e.target.value)} placeholder="z. B. A" />
        </Zeile>
        <button type="submit">Bruchtest hinzufügen</button>
      </form>
      <AufbauForm k={k} personId={p.id} folge={folge} setFolge={setFolge} />
    </section>
  );
}

function AufbauForm({
  k,
  personId,
  folge,
  setFolge,
}: {
  k: Kontext;
  personId: string;
  folge: string;
  setFolge: (f: string) => void;
}) {
  const { katalog, sprache } = k.bestand;
  const [fuss, setFuss] = useState<Seite>('links');
  const [stellung, setStellung] = useState('');
  const [technik, setTechnik] = useState('');
  const [seite, setSeite] = useState<Seite>('rechts');
  if (katalog.stellungen.length === 0 || katalog.techniken.length === 0)
    return (
      <p>
        Für den Aufbau aus der eigenen Liste zuerst im Bereich „Liste“ Stellungen und Techniken
        anlegen.
      </p>
    );
  const aufbau = {
    fussVorne: fuss,
    stellungId: stellung || (katalog.stellungen[0]?.id ?? ''),
    technikId: technik || (katalog.techniken[0]?.id ?? ''),
    seite,
  };
  const vorschau = bezeichnungAufbauen(aufbau, katalog, sprache);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        k.anwenden(
          bruchtestHinzufuegen(k.bestand, personId, {
            bezeichnung: '',
            art: 'einzel',
            aufbau,
            ...(folge.trim() ? { folgeId: folge } : {}),
          }),
        );
      }}
    >
      <h3>Aus eigener Liste aufbauen</h3>
      <Zeile label="Fuß vorne">
        <select value={fuss} onChange={(e) => setFuss(e.target.value as Seite)}>
          <option value="links">links</option>
          <option value="rechts">rechts</option>
        </select>
      </Zeile>
      <Zeile label="Stellung">
        <select value={aufbau.stellungId} onChange={(e) => setStellung(e.target.value)}>
          {katalog.stellungen.map((x) => (
            <option key={x.id} value={x.id}>
              {sprache === 'ko' && x.ko ? x.ko : x.de}
            </option>
          ))}
        </select>
      </Zeile>
      <Zeile label="Technik">
        <select value={aufbau.technikId} onChange={(e) => setTechnik(e.target.value)}>
          {katalog.techniken.map((x) => (
            <option key={x.id} value={x.id}>
              {sprache === 'ko' && x.ko ? x.ko : x.de}
            </option>
          ))}
        </select>
      </Zeile>
      <Zeile label="Seite">
        <select value={seite} onChange={(e) => setSeite(e.target.value as Seite)}>
          <option value="links">links</option>
          <option value="rechts">rechts</option>
        </select>
      </Zeile>
      <Zeile label="Kombination (gleiche Kennung = verbunden)">
        <input value={folge} onChange={(e) => setFolge(e.target.value)} placeholder="z. B. A" />
      </Zeile>
      <p role="status">Vorschau: {vorschau}</p>
      <button type="submit">Aufgebauten Bruchtest hinzufügen</button>
    </form>
  );
}

export function ListeSeite({ k }: { k: Kontext }) {
  const { katalog, sprache } = k.bestand;
  const [teil, setTeil] = useState<'stellung' | 'technik'>('stellung');
  const [de, setDe] = useState('');
  const [ko, setKo] = useState('');
  const [art, setArt] = useState<TechnikArt>('hand');
  return (
    <section>
      <h2>Eigene Liste: Stellungen und Techniken</h2>
      <p>
        Die PO enthält keine Kataloge; hier pflegst du sie selbst. Daraus baut die App die
        Bezeichnungen der Bruchtests auf (Fuß vorne, Stellung, Technik, Seite).
      </p>
      <Zeile label="Schreibweise">
        <select
          value={sprache}
          onChange={(e) => k.anwenden(spracheSetzen(k.bestand, e.target.value as Sprache))}
        >
          <option value="de">Deutsch</option>
          <option value="ko">Koreanisch (Umschrift)</option>
        </select>
      </Zeile>
      <h3>Stellungen</h3>
      <ul>
        {katalog.stellungen.map((x) => (
          <li key={x.id}>
            {x.de}
            {x.ko ? ` / ${x.ko}` : ''}{' '}
            <button
              type="button"
              onClick={() => k.anwenden(katalogEintragEntfernen(k.bestand, 'stellung', x.id))}
            >
              Entfernen
            </button>
          </li>
        ))}
      </ul>
      <h3>Techniken</h3>
      <ul>
        {katalog.techniken.map((x) => (
          <li key={x.id}>
            {x.de}
            {x.ko ? ` / ${x.ko}` : ''} (
            {x.art === 'hand' ? 'Hand' : x.art === 'fuss' ? 'Fuß' : 'Sprung'}){' '}
            <button
              type="button"
              onClick={() => k.anwenden(katalogEintragEntfernen(k.bestand, 'technik', x.id))}
            >
              Entfernen
            </button>
          </li>
        ))}
      </ul>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (k.anwenden(katalogEintragAnlegen(k.bestand, teil, neueId(), de, ko, art))) {
            setDe('');
            setKo('');
          }
        }}
      >
        <h3>Neuer Eintrag</h3>
        <Zeile label="Art des Eintrags">
          <select value={teil} onChange={(e) => setTeil(e.target.value as 'stellung' | 'technik')}>
            <option value="stellung">Stellung</option>
            <option value="technik">Technik</option>
          </select>
        </Zeile>
        <Zeile label="Name deutsch">
          <input value={de} onChange={(e) => setDe(e.target.value)} />
        </Zeile>
        <Zeile label="Name koreanisch (Umschrift, optional)">
          <input value={ko} onChange={(e) => setKo(e.target.value)} />
        </Zeile>
        {teil === 'technik' && (
          <Zeile label="Technikart">
            <select value={art} onChange={(e) => setArt(e.target.value as TechnikArt)}>
              <option value="hand">Handtechnik</option>
              <option value="fuss">Fußtechnik</option>
              <option value="sprung">Sprungtechnik</option>
            </select>
          </Zeile>
        )}
        <button type="submit">Eintrag anlegen</button>
      </form>
    </section>
  );
}

export function BonusSeite({ k }: { k: Kontext }) {
  const p = k.person;
  if (!p) return <OhnePerson />;
  const pr = p.pruefung;
  if (!pr) return <p>Bitte zuerst eine Prüfung planen.</p>;
  const poom = pr.art === 'poom';
  const katalog = bonusKatalog.filter((l) => poom || !l.nurPoom);
  const e = bonusAuswertung(p.bonus, pr.zielGrad, pr.art);
  const setze = (lizenzIds: string[], lehrgaenge: number) =>
    k.anwenden(bonusSetzen(k.bestand, p.id, { lizenzIds, lehrgaenge }));
  return (
    <section>
      <h2>{p.name}: Bonuspunkte</h2>
      <p>
        Bonuspunkte können eine Nein-Bewertung in einer Prüfungsdisziplin ausgleichen, wenn die
        Summe mindestens {e.schwelle} beträgt (PO Zweiter Teil § 2 Nr. 8). Je Gruppe zählt nur die
        höchstrangige Lizenz.
      </p>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {katalog.map((l) => (
          <li key={l.id}>
            <label>
              <input
                type="checkbox"
                checked={p.bonus.lizenzIds.includes(l.id)}
                onChange={(ev) =>
                  setze(
                    ev.target.checked
                      ? [...p.bonus.lizenzIds, l.id]
                      : p.bonus.lizenzIds.filter((i) => i !== l.id),
                    p.bonus.lehrgaenge,
                  )
                }
              />{' '}
              {l.name} ({String(l.wert).replace('.', ',')})
            </label>
          </li>
        ))}
      </ul>
      <Zeile label={`Breitensportlehrgänge (höchstens ${bonusRegel.maxLehrgaenge} zählen)`}>
        <input
          type="number"
          min={0}
          value={p.bonus.lehrgaenge}
          onChange={(ev) =>
            setze(p.bonus.lizenzIds, Math.max(0, Math.floor(Number(ev.target.value)) || 0))
          }
        />
      </Zeile>
      <p role="status">
        Summe: {String(e.summe).replace('.', ',')} von {String(e.schwelle).replace('.', ',')} —{' '}
        {e.erreicht
          ? 'erreicht, eine Nein-Bewertung kann ausgeglichen werden'
          : 'noch nicht erreicht'}
        .
      </p>
      <small>
        Die Lizenzen müssen am Prüfungstag gültig sein; die Lehrgänge innerhalb der
        Vorbereitungszeit liegen.
      </small>
    </section>
  );
}

function WahlBereich({ k }: { k: Kontext }) {
  const p = k.person;
  const pr = p?.pruefung;
  if (!p || !pr) return null;
  const prog = wahlProgramm('dan', pr.zielGrad);
  if (!prog) return null;
  const status = pruefeWahl('dan', pr.zielGrad, pr.wahloptionen);
  return (
    <>
      <h3>
        Wahlpflichtprogramm ({prog.auswahl} aus {prog.aus})
      </h3>
      <p role="status">
        {status.ok ? 'Die Auswahl ist vollständig.' : status.fehlt.join(' ')}{' '}
        <small>({prog.quelle})</small>
      </p>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {prog.optionen.map((o) => (
          <li key={o.nr}>
            <label>
              <input
                type="checkbox"
                checked={pr.wahloptionen.includes(o.nr)}
                onChange={(e) =>
                  k.anwenden(
                    wahloptionenSetzen(
                      k.bestand,
                      p.id,
                      e.target.checked
                        ? [...pr.wahloptionen, o.nr]
                        : pr.wahloptionen.filter((n) => n !== o.nr),
                    ),
                  )
                }
              />{' '}
              {o.nr}) {o.text} <small>({o.bereich})</small>
            </label>
          </li>
        ))}
      </ul>
    </>
  );
}
