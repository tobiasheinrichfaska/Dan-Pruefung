import { useEffect, useRef, useState } from 'react';
import { VaultGate, LockSettings } from 'local-vault';
import { vault } from '../vault.ts';
import {
  bestandLaden,
  bestandSpeichern,
  leererBestand,
  personAnlegen,
  sicherungDateiname,
  sicherungErstellen,
  sicherungLesen,
  type Bestand,
  type Result,
} from '../logic/index.ts';

const neueId = (): string => crypto.randomUUID();

function Hauptseite() {
  const [bestand, setBestand] = useState<Bestand>(() => {
    const r = bestandLaden(vault);
    return r.ok ? r.value : leererBestand();
  });
  const [ladefehler] = useState<string | null>(() => {
    const r = bestandLaden(vault);
    return r.ok ? null : r.error;
  });
  const [name, setName] = useState('');
  const [meldung, setMeldung] = useState<string | null>(ladefehler);
  const datei = useRef<HTMLInputElement>(null);

  useEffect(() => vault.onError((m) => setMeldung(`Speichern fehlgeschlagen: ${m}`)), []);

  const anwenden = (r: Result<Bestand>) => {
    if (!r.ok) return setMeldung(r.error);
    const s = bestandSpeichern(vault, r.value);
    if (!s.ok) return setMeldung(s.error);
    setBestand(r.value);
    setMeldung(null);
  };

  const exportieren = () => {
    const jetzt = new Date();
    const blob = new Blob([sicherungErstellen(bestand, jetzt)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = sicherungDateiname(jetzt);
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importieren = async (f: File | undefined) => {
    if (!f) return;
    const r = sicherungLesen(await f.text());
    if (!r.ok) return setMeldung(r.error);
    if (!window.confirm('Der aktuelle Bestand wird durch die Sicherung ersetzt. Fortfahren?'))
      return;
    anwenden(r);
  };

  return (
    <main
      style={{ maxWidth: 640, margin: '2rem auto', padding: '0 1rem', fontFamily: 'system-ui' }}
    >
      <h1>Dan-Prüfung</h1>
      {meldung && (
        <p role="alert" style={{ color: '#b00020' }}>
          {meldung}
        </p>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const r = personAnlegen(bestand, neueId(), name);
          anwenden(r);
          if (r.ok) setName('');
        }}
      >
        <label>
          Name der Person <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>{' '}
        <button type="submit">Person anlegen</button>
      </form>
      <ul>
        {bestand.personen.map((p) => (
          <li key={p.id}>{p.name}</li>
        ))}
      </ul>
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
      <details>
        <summary>App-Sperre</summary>
        <LockSettings vault={vault} />
      </details>
      <p style={{ fontSize: '.85rem', color: '#555' }}>
        Alle Daten bleiben verschlüsselt auf diesem Gerät. Es werden keine Daten übertragen.
      </p>
    </main>
  );
}

export function App() {
  return (
    <VaultGate vault={vault}>
      <Hauptseite />
    </VaultGate>
  );
}
