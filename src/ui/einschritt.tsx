import { useState, type ReactNode } from 'react';
import {
  bezeichnungAufbauen,
  einSchrittRegel,
  einSchrittVorlagen,
  gradName,
  pruefeEinSchritt,
  rueckmeldungMailto,
  uebungAusVorlage,
  uebungEntfernen,
  uebungHinzufuegen,
  uebungText,
  uebungVerschieben,
  vorlageZuordnen,
  vorschlaege,
  wirksamerGrad,
  gradFolge,
  type Seite,
  type Stufe,
  type TechnikRef,
  type Vorlage,
} from '../logic/index.ts';
import type { Kontext } from './seiten.tsx';

const Zeile = ({ label, children }: { label: string; children: ReactNode }) => (
  <p>
    <label>
      {label} {children}
    </label>
  </p>
);

/** Eingabe einer Technik: Freitext oder aus der eigenen Liste aufgebaut. */
function TechnikEingabe({
  k,
  label,
  wert,
  setWert,
}: {
  k: Kontext;
  label: string;
  wert: TechnikRef;
  setWert: (r: TechnikRef) => void;
}) {
  const { katalog, sprache } = k.bestand;
  const liste = katalog.stellungen.length > 0 && katalog.techniken.length > 0;
  const mitAufbau = wert.aufbau !== undefined;
  const aufbau = wert.aufbau ?? {
    fussVorne: 'links' as Seite,
    stellungId: katalog.stellungen[0]?.id ?? '',
    technikId: katalog.techniken[0]?.id ?? '',
    seite: 'rechts' as Seite,
  };
  const name = (x: { de: string; ko?: string }) => (sprache === 'ko' && x.ko ? x.ko : x.de);
  const setzeAufbau = (a: typeof aufbau) =>
    setWert({ bezeichnung: bezeichnungAufbauen(a, katalog, sprache) ?? '', aufbau: a });
  return (
    <fieldset>
      <legend>{label}</legend>
      {liste && (
        <p>
          <label>
            <input
              type="checkbox"
              checked={mitAufbau}
              onChange={(e) =>
                e.target.checked ? setzeAufbau(aufbau) : setWert({ bezeichnung: '' })
              }
            />{' '}
            aus eigener Liste aufbauen
          </label>
        </p>
      )}
      {mitAufbau ? (
        <>
          <Zeile label="Fuß vorne">
            <select
              value={aufbau.fussVorne}
              onChange={(e) => setzeAufbau({ ...aufbau, fussVorne: e.target.value as Seite })}
            >
              <option value="links">links</option>
              <option value="rechts">rechts</option>
            </select>
          </Zeile>
          <Zeile label="Stellung">
            <select
              value={aufbau.stellungId}
              onChange={(e) => setzeAufbau({ ...aufbau, stellungId: e.target.value })}
            >
              {katalog.stellungen.map((x) => (
                <option key={x.id} value={x.id}>
                  {name(x)}
                </option>
              ))}
            </select>
          </Zeile>
          <Zeile label="Technik">
            <select
              value={aufbau.technikId}
              onChange={(e) => setzeAufbau({ ...aufbau, technikId: e.target.value })}
            >
              {katalog.techniken.map((x) => (
                <option key={x.id} value={x.id}>
                  {name(x)}
                </option>
              ))}
            </select>
          </Zeile>
          <Zeile label="Seite">
            <select
              value={aufbau.seite}
              onChange={(e) => setzeAufbau({ ...aufbau, seite: e.target.value as Seite })}
            >
              <option value="links">links</option>
              <option value="rechts">rechts</option>
            </select>
          </Zeile>
          <p role="status">Vorschau: {wert.bezeichnung}</p>
        </>
      ) : (
        <Zeile label="Bezeichnung">
          <input
            value={wert.bezeichnung}
            onChange={(e) => setWert({ bezeichnung: e.target.value })}
          />
        </Zeile>
      )}
    </fieldset>
  );
}

const leer: TechnikRef = { bezeichnung: '' };

function VorlagenBereich({ k, ziel }: { k: Kontext; ziel: Stufe }) {
  const { vorlagenZuordnung } = k.bestand;
  const p = k.person;
  const [adresseKommentar, setKommentar] = useState('');
  if (!p) return null;
  const gruppen = vorschlaege(ziel, vorlagenZuordnung);
  const mail = rueckmeldungMailto(
    import.meta.env.VITE_RUECKMELDE_ADRESSE,
    k.bestand,
    adresseKommentar,
  );
  const stufen = gradFolge;
  const eintrag = (v: Vorlage) => {
    const wirksam = wirksamerGrad(v, vorlagenZuordnung);
    return (
      <li key={v.id}>
        {v.name} ({gradName(wirksam)}
        {vorlagenZuordnung[v.id] ? ', von Ihnen zugeordnet' : ''}){' '}
        <button
          type="button"
          onClick={() => k.anwenden(uebungAusVorlage(k.bestand, p.id, crypto.randomUUID(), v.id))}
        >
          Übernehmen
        </button>{' '}
        <label>
          Stufe ändern{' '}
          <select
            value={`${wirksam.art}-${wirksam.grad}`}
            onChange={(e) => {
              const s = stufen.find((x) => `${x.art}-${x.grad}` === e.target.value);
              if (s) k.anwenden(vorlageZuordnen(k.bestand, v.id, s));
            }}
          >
            {stufen.map((s) => (
              <option key={`${s.art}-${s.grad}`} value={`${s.art}-${s.grad}`}>
                {gradName(s)}
              </option>
            ))}
          </select>
        </label>
      </li>
    );
  };
  return (
    <section>
      <h3>Vorlagen</h3>
      {einSchrittVorlagen.length === 0 ? (
        <p>
          Es sind noch keine Vorlagen mitgeliefert (es gibt keine bestätigte Quelle für feste
          Szenarien). Die Übungen legen Sie unten selbst an.
        </p>
      ) : (
        <>
          <h4>Passend zur Stufe {gradName(ziel)}</h4>
          <ul>{gruppen.passend.map(eintrag)}</ul>
          <h4>Höhere Stufen</h4>
          <ul>{gruppen.hoehere.map(eintrag)}</ul>
          <h4>Niedrigere Stufen</h4>
          <ul>{gruppen.niedrigere.map(eintrag)}</ul>
          {mail ? (
            <>
              <Zeile label="Anmerkung zur Rückmeldung">
                <input value={adresseKommentar} onChange={(e) => setKommentar(e.target.value)} />
              </Zeile>
              <p>
                <a href={mail}>Zuordnung per E-Mail zurückmelden</a> (öffnet Ihr Mailprogramm; es
                werden nur Vorlagen und Stufen genannt, keine Personendaten)
              </p>
            </>
          ) : null}
        </>
      )}
    </section>
  );
}

export function EinSchrittSeite({ k }: { k: Kontext }) {
  const p = k.person;
  const [name, setName] = useState('');
  const [angriff, setAngriff] = useState<TechnikRef>(leer);
  const [abwehr, setAbwehr] = useState<TechnikRef>(leer);
  const [konter, setKonter] = useState<TechnikRef[]>([]);
  if (!p) return <p>Bitte zuerst im Bereich „Personen“ eine Person wählen.</p>;
  const pr = p.pruefung;
  if (!pr) return <p>Bitte zuerst eine Prüfung planen.</p>;
  const { katalog, sprache } = k.bestand;
  const pruefung = pruefeEinSchritt(pr.einSchritt);
  const ziel: Stufe = { art: pr.art, grad: pr.zielGrad };
  return (
    <section>
      <h2>{p.name}: 1-Schritt-Kampf</h2>
      <p>
        Mindestens {einSchrittRegel.mindestUebungen} verschiedene Übungen, je Übung höchstens{' '}
        {einSchrittRegel.maxKonter} Gegentechniken (Doppeltechniken zählen als eine). Ein
        ausgewogenes Verhältnis von Hand- und Fußtechniken ist erwünscht (Hinweis, keine Zählregel).
        Fundstelle: {einSchrittRegel.quelle}.
      </p>
      <ol>
        {pr.einSchritt.map((u) => (
          <li key={u.id}>
            <strong>{u.name}</strong>: {uebungText(u, katalog, sprache)}{' '}
            <button
              type="button"
              onClick={() => k.anwenden(uebungVerschieben(k.bestand, p.id, u.id, -1))}
            >
              Hoch
            </button>{' '}
            <button
              type="button"
              onClick={() => k.anwenden(uebungVerschieben(k.bestand, p.id, u.id, 1))}
            >
              Runter
            </button>{' '}
            <button
              type="button"
              onClick={() => k.anwenden(uebungEntfernen(k.bestand, p.id, u.id))}
            >
              Entfernen
            </button>
          </li>
        ))}
      </ol>
      <ul>
        {pruefung.ok ? (
          <li>Die Mengenvorgaben sind erfüllt.</li>
        ) : (
          pruefung.fehlt.map((f) => <li key={f}>{f}</li>)
        )}
      </ul>
      <VorlagenBereich k={k} ziel={ziel} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const ok = k.anwenden(
            uebungHinzufuegen(k.bestand, p.id, {
              id: crypto.randomUUID(),
              name,
              angriff,
              abwehr,
              konter,
            }),
          );
          if (ok) {
            setName('');
            setAngriff(leer);
            setAbwehr(leer);
            setKonter([]);
          }
        }}
      >
        <h3>Eigene Übung anlegen</h3>
        <Zeile label="Name der Übung">
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </Zeile>
        <TechnikEingabe k={k} label="Angriff" wert={angriff} setWert={setAngriff} />
        <TechnikEingabe k={k} label="Abwehr / Ausweichen" wert={abwehr} setWert={setAbwehr} />
        {konter.map((t, i) => (
          <div key={i}>
            <TechnikEingabe
              k={k}
              label={`Gegentechnik ${i + 1}`}
              wert={t}
              setWert={(r) => setKonter(konter.map((x, j) => (j === i ? r : x)))}
            />
            <button type="button" onClick={() => setKonter(konter.filter((_, j) => j !== i))}>
              Gegentechnik entfernen
            </button>
          </div>
        ))}
        {konter.length < einSchrittRegel.maxKonter && (
          <p>
            <button type="button" onClick={() => setKonter([...konter, leer])}>
              Gegentechnik hinzufügen
            </button>
          </p>
        )}
        <button type="submit">Übung hinzufügen</button>
      </form>
    </section>
  );
}
