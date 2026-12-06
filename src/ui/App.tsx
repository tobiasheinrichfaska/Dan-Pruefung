import { useEffect, useMemo, useState } from 'react';
import { VaultGate } from 'local-vault';
import { WheelNav, areaNode, distributor, type PageTable } from 'rad-navi';
import { vault } from '../vault.ts';
import {
  bestandLaden,
  bestandSpeichern,
  leererBestand,
  type Bestand,
  type Result,
} from '../logic/index.ts';
import { EinSchrittSeite } from './einschritt.tsx';
import {
  BonusSeite,
  BruchtestSeite,
  DvlSeite,
  FaecherSeite,
  ListeSeite,
  PersonenSeite,
  PruefungSeite,
  SicherungSeite,
  StammSeite,
  type Kontext,
} from './seiten.tsx';

const pages: PageTable = {
  personen: { name: 'Personen' },
  stamm: { name: 'Stammdaten' },
  dvl: { name: 'DVL' },
  pruefung: { name: 'Prüfung' },
  faecher: { name: 'Fächer' },
  liste: { name: 'Liste' },
  bruchtest: { name: 'Bruchtests' },
  einschritt: { name: '1-Schritt' },
  bonus: { name: 'Bonuspunkte' },
  sicherung: { name: 'Sicherung' },
};

const tree = distributor('wurzel', 'Dan-Prüfung', [
  areaNode(pages, 'personen-bereich', 'Personen', ['personen']),
  areaNode(pages, 'person-bereich', 'Person', ['stamm', 'dvl']),
  areaNode(pages, 'pruefung-bereich', 'Prüfung', [
    'pruefung',
    'faecher',
    'liste',
    'bruchtest',
    'einschritt',
    'bonus',
  ]),
  areaNode(pages, 'sicherung-bereich', 'Sicherung', ['sicherung']),
]);

function Hauptseite() {
  const [start] = useState(() => bestandLaden(vault));
  const [bestand, setBestand] = useState<Bestand>(start.ok ? start.value : leererBestand());
  const [meldung, setMeldung] = useState<string | null>(start.ok ? null : start.error);
  const [gewaehlt, setGewaehlt] = useState<string | null>(null);

  useEffect(() => vault.onError((m) => setMeldung(`Speichern fehlgeschlagen: ${m}`)), []);

  const person = bestand.personen.find((p) => p.id === gewaehlt) ?? null;

  const k: Kontext = useMemo(
    () => ({
      bestand,
      person,
      waehlen: setGewaehlt,
      meldung: setMeldung,
      anwenden: (r: Result<Bestand>) => {
        if (!r.ok) {
          setMeldung(r.error);
          return false;
        }
        const s = bestandSpeichern(vault, r.value);
        if (!s.ok) {
          setMeldung(s.error);
          return false;
        }
        setBestand(r.value);
        setMeldung(null);
        return true;
      },
    }),
    [bestand, person],
  );

  const seite = (id: string) => {
    switch (id) {
      case 'personen':
        return <PersonenSeite k={k} />;
      case 'stamm':
        return <StammSeite key={person?.id} k={k} />;
      case 'dvl':
        return <DvlSeite key={person?.id} k={k} />;
      case 'pruefung':
        return <PruefungSeite key={person?.id} k={k} />;
      case 'faecher':
        return <FaecherSeite key={person?.id} k={k} />;
      case 'liste':
        return <ListeSeite k={k} />;
      case 'bruchtest':
        return <BruchtestSeite key={person?.id} k={k} />;
      case 'einschritt':
        return <EinSchrittSeite key={person?.id} k={k} />;
      case 'bonus':
        return <BonusSeite key={person?.id} k={k} />;
      case 'sicherung':
        return <SicherungSeite k={k} />;
      default:
        return undefined;
    }
  };

  return (
    <WheelNav
      tree={tree}
      pages={pages}
      pageFor={seite}
      status={meldung ?? (person ? `Person: ${person.name}` : undefined)}
    />
  );
}

export function App() {
  return (
    <VaultGate vault={vault}>
      <Hauptseite />
    </VaultGate>
  );
}
