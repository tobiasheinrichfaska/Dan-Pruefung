# Planung Dan-Prüfung (Stand 2026-12-06)

Übergabe an die Cloud-Sessions. Alles hier ist Auftrag, soweit nicht als „erledigt“ markiert.

## Vorgaben von Tobias

- Öffentliches Projekt, eine Offline-HTML-Datei (React/Vite singlefile), `rad-navi` + `local-vault`.
- Speicherung rein lokal, **kein Datenaustausch** (kein `device-sync`, kein Relay).
- Mehrere Personen anlegbar. Je Person: letzter Dan-Grad mit Datum, Planung bzw. Datensatz für einen
  **DVL** (DVL = Danvorbereitungslehrgang; `DvlRecord` mit Planung/Absolvierung/Notiz),
  eine geplante Prüfung.
- Je Prüfung beliebig viele Fächer; davon zu jeder Zeit höchstens 5 als Prüfungsfächer gekennzeichnet
  (**erledigt** in `src/logic/actions.ts`, getestet).
- **Aktuelle Prüfungsordnung der DTU umsetzen** — datengetrieben (`src/logic/rules.ts` bzw. Datentabellen).
- **Bonusnote** überwachen und verarbeiten (siehe unten).
- **Bruchtestplanung** mit korrekt aufgebauten Technik-Bezeichnungen (siehe unten).
- Automatische Veröffentlichung: GitHub → privater bunny-Server (siehe unten).

## Prüfungsordnung der DTU — Quellenlage

Nichts davon ist bisher übernommen; die Regeln in `rules.ts` (Dan 1–9) sind Platzhalter.

- Stand der PO ist im Fluss: PO 2024 (beschlossen 02.03.2024), vorläufig geänderte Fassungen vom
  28.07.2025 / 10.11.2025 und ein Entwurf „Stand 06.02.26“. **Zuerst klären, welche Fassung gilt**
  (dtu.de → Ordnungen) und die Fassung samt Datum im Projekt festhalten.
- Bonusregelungen stehen laut HTU-Merkblättern in der PO § 2 Punkt 8 — Wortlaut noch nicht gelesen.
- Prüfungsprogramm je Grad (Basisprogramm, Wahlpflicht, Pflichtformen) ist je Dan-Stufe als Daten zu erfassen.
- Die DTU-PDFs sind nicht Teil des Repos (Urheberrecht prüfen); abgelegt wird höchstens eine
  eigene Zusammenfassung mit Fundstelle (§/Seite).
- Jede Zahl und jede Regel trägt im Datensatz ihre Fundstelle (`quelle`), damit sie prüfbar ist.

## Bruchtestplanung (neu)

**Stand 2026-12-06 (Widerlegungsrunde):** Die PO enthält keine Kataloge von Stellungen/Techniken und keine Bezeichnungssyntax; erfinden ist verboten. Umgesetzt ist daher nur der prüfbare Kern: `src/logic/bruchtest.ts` (Mengenvorgaben Dan 1–3 mit Fundstelle, `pruefeBruchtests`; Bezeichnung = Freitext-Ansage). Der Bezeichnungs-Generator (Fuß vorne + Stellung + Seite + Technik) ist **zurückgestellt — Entscheidung Tobias**, ob er mit selbst gepflegter Nutzerliste gewünscht ist.

Die App plant die Bruchtests einer Prüfung und **baut die Technik-Bezeichnungen selbst auf** — nicht als
Freitext. Eingabe je Technik:

1. welcher **Fuß vorne** steht (links/rechts),
2. in welcher **Stellung** (Auswahl aus einem Katalog, z. B. Vorwärts-/Reiterstellung — Katalog aus der PO
   bzw. den Fachbegriffen der DTU übernehmen, nicht erfinden),
3. welche **Technik** (Katalog: Hand-/Fuß-/Sprungtechniken) mit welcher **Seite** (links/rechts) ausgeführt wird,
4. welche Techniken **miteinander verbunden** sind (Kombination/Folge in festgelegter Reihenfolge).

Aus diesen Angaben erzeugt eine reine Funktion die Bezeichnung (Fuß vorne + Stellung + Seite + Technik,
Folgen verkettet). Sprache und Schreibweise (deutsch/koreanisch) als Daten, damit sie umschaltbar ist.
Skizze des Modells (Entwurf, in `docs/data-model.html` als „geplant“ geführt):

- `StellungKatalog { id, name }`, `TechnikKatalog { id, name, art: hand|fuss|sprung, … }` — Daten.
- `BruchtestTechnik { fussVorne, stellungId, technikId, seite }`.
- `Bruchtest { id, techniken: BruchtestTechnik[] }` (mehr als eine = verbundene Folge), hängt an der `Pruefung`.
- `bezeichnung(t: BruchtestTechnik, katalog): string` und `bezeichnung(folge)`.
- Prüfen: Seite/Fuß-Kombinationen, die laut PO unzulässig sind (falls die PO welche nennt), als Regeldaten.

## 1-Schritt-Kampf (neu, Auftrag Tobias 2026-12-06)

Beim 1-Schritt-Kampf können Techniken **eingepflegt** werden, damit daraus ein **festes Programm** entsteht.

- Die Techniken kommen aus demselben Katalog (und mit demselben Bezeichnungsaufbau: Fuß vorne, Stellung,
  Technik, Seite) wie bei der Bruchtestplanung — einmal erfassen, in beiden Prüfungsteilen nutzen.
- Ein Programm ist eine geordnete, benannte Liste von Einträgen (Angriff und Antwort); es wird einer
  `Pruefung` zugeordnet und bleibt als festes Programm erhalten (keine Zufallsauswahl bei der Anzeige).
- Offen aus der PO zu klären: wie viele Schritte/Einträge je Dan-Grad verlangt sind, ob Angreifer- und
  Verteidigerseite getrennt geführt werden und ob ein Programm Pflichtanteile hat. Bis dahin keine Zahlen
  erfinden; Grenzen als Regeldaten mit Fundstelle.
- Modellentwurf: `EinSchrittKampf { id, name, eintraege: { angriff: TechnikRef, antwort: TechnikRef[] }[] }`,
  Funktionen zum Anlegen, Einfügen, Umsortieren, Entfernen; Tests zuerst.

### Vorlagen für den 1-Schritt-Kampf (Entscheidungen Tobias 2026-12-06)

Die App liefert fertige 1-Schritt-Szenarien als Vorlagen mit; daraus entsteht das feste Programm einer Prüfung.

- **Start mit dem 2. Dan.** Weitere Stufen sind nur zusätzliche Daten, kein neuer Code.
- **Umordnen:** Nutzer können ein Szenario einem anderen Dan-Grad zuordnen. Die ausgelieferte Zuordnung bleibt
  unverändert; die Änderung des Nutzers liegt als eigener Überschreibungs-Datensatz im lokalen Speicher.
- **Vorschläge:** Für eine Prüfung werden immer die zum Ziel-Dan passenden Varianten vorgeschlagen; Varianten
  höherer Dan-Grade dürfen ausdrücklich gewählt werden.
- **Rückmeldung per Mail:** Neu zugeordnete Werte kann der Nutzer als Rückmeldung an Tobias senden. Technisch nur
  ein `mailto:`-Link mit vorbefülltem Text, den der Nutzer vor dem Absenden sieht und selbst abschickt — die App
  bleibt netzfrei (kein Datenaustausch). Inhalt: Szenario-IDs, alte/neue Zuordnung, optional ein Kommentar;
  **nie** Namen oder Prüfungsdaten von Personen. Adresse als Konfigurationswert (Tobias nennt sie; nicht ins Repo
  raten).
- **Aufbauend:** Eine Einheit hat eine Basis (z. B. für den 8. Kup) und Erweiterungen (z. B. zusätzlich für den 7. Kup …). Das Modell muss deshalb eine **gemeinsame Gradfolge Kup und Dan** kennen (10. Kup … 1. Kup, 1. Dan … 9. Dan); `DanGrad` und die Dan-Grenzen in `rules.ts` reichen dafür nicht.
- **Inhalt:** Tobias und Claude stellen die Techniken gemeinsam zusammen. Quelle ist die geltende Prüfungsordnung;
  Techniken und Szenarien werden **nicht erfunden**, sondern mit Fundstelle (`quelle`) erfasst und von Tobias
  fachlich bestätigt. Die Vorschlagsstruktur (Ausgangslage, Angriff, Abwehr mit Gegentechnik, Schwierigkeitsgrad,
  Schlagworte) ist Entwurf.
- **Stand der Quellenarbeit:** Die drei PDFs (HTU „Dan-Prüfung 2025-10“, DTU/HTU PO „vorl. Stand 28.07.2025“,
  „Änderungen Syn. Stand 06.02.26“) lassen sich mit dem Web-Abruf nicht lesen (nur Rohstruktur). Lokal geht
  `pdftotext -layout` bzw. `pypdf`; in der Cloud-Sitzung die PDF herunterladen und so extrahieren. Die PDFs nicht
  ins Repo legen; höchstens eigene Zusammenfassung mit Fundstelle. Die Fragen an die PO: Anzahl Szenarien je Dan,
  Pflicht/Wahl, Vorgaben zu Auslage/Seite, Fassung die gilt, Bonus (§ 2 Punkt 8), Bedeutung „DVL“.

## Bonuspunkte (vormals „Bonusnote“)

**Stand 2026-12-06:** Die PO kennt keine Note, sondern Bonuspunkte (Zweiter Teil § 2 Nr. 8, S. 39–40), die in einer Prüfung eine einzelne Nein-Bewertung ausgleichen können; es gibt keinen Verfall. Umgesetzt: `src/logic/bonus.ts` (`bonusKatalog` nach Nr. 8e, `bonusAuswertung` mit Höchstrang-Regel je Gruppe, höchstens 5 Lehrgänge). `gesamtnote`/Verfall/Obergrenze-Hinweise entfallen. Offen: Poom-Schwelle (Poom nicht im Modell), `BonusEintrag` am Personen-/Prüfungsmodell.

### Ursprünglicher Auftrag (überholt)

Die App muss die Bonusnote **führen, überwachen und in die Wertung einrechnen** können.

- Zuerst die Regel aus der PO (§ 2 Punkt 8 laut HTU-Merkblättern) lesen: wofür es Bonus gibt, wie hoch,
  Obergrenzen, Verfall, Auswirkung auf Bestehen/Gesamtnote.
- Datenmodell: `BonusEintrag { id, grund (Katalog), datum, wert, quelle? }` je Person bzw. Prüfung; Berechnung
  `bonusSumme`/`gesamtnote` als reine Funktionen mit den Grenzen aus den Regeldaten.
- „Überwachen“: Hinweis, wenn ein Bonus verfällt, die Obergrenze erreicht ist oder für die geplante Prüfung
  noch Nachweise fehlen (Fristen aus der PO). Die genaue Logik hängt vom Wortlaut ab — erst lesen, dann bauen.

## Veröffentlichung (vorbereiten)

**Entscheidung Tobias 2026-12-06:** kein Freigabe-Projekt, sondern ein automatischer Ablauf in GitHub und
bunny: Push auf `main` veröffentlicht nach `main` (Umgebung `live`), Push auf `test` nach `test` (Umgebung
`test`). Umgesetzt in `.github/workflows/tests.yml` nach dem Muster des Repos `englisch`: erst Check „Tests“,
dann Job `paket` (baut ohne Secret), dann Job `veroeffentlichen` (hält nur das Storage-Passwort der Zone,
führt nur `scripts/veroeffentlichen.ts` aus, ohne Abhängigkeiten; lädt nur Geändertes hoch, liest zurück).
**Offen (privates bunny-Konto, Passwort nur im eigenen Terminal):** zwei Storage-Zonen + Pull-Zonen anlegen und
je Umgebung `BUNNY_ZONE`, `BUNNY_ADRESSE` (Variablen) und `BUNNY_STORAGE_PASSWORT` (Secret) setzen.

## Entscheidungen Tobias (2026-12-06, in der Session)

- Geburtsdatum und Laufbahnbeginn (Dan/Poom) ins Modell, nur lokal im Vault — **umgesetzt** (`geburtsdatumSetzen`, `laufbahnbeginnSetzen`, `alterPruefen`).
- Poom-Grade 1–3 ins Modell — **umgesetzt** (`art` an Grad und Prüfung, Poom-Bonusschwelle 1,0).
- Rückmelde-Adresse für `mailto:` wird beim Bauen als Variable gesetzt, steht nicht im Repo — **umgesetzt im Workflow**; Tobias muss die Repository-Variable `RUECKMELDE_ADRESSE` anlegen.
- Weiterarbeit gemeinsam mit Tobias: nächste Schritte Speicherung (`local-vault`), Oberfläche (`rad-navi`), Sicherungsdatei.

## Entscheidungen Tobias (2026-12-06, Dialog „Offene Fragen“)

1. **Bezeichnungs-Generator: ja, mit eigener Liste.** Stellungen und Techniken pflegt der Nutzer selbst in der App (kein erfundener Standard); die App baut daraus die Bezeichnung (Fuß vorne + Stellung + Seite + Technik, Folgen verkettet). Dieselbe Liste dient dem 1-Schritt-Kampf.
2. **Brettstärke: ja, mit optionalem Geschlechtsfeld** (Person, lokal im Vault). Anzeige der Soll-Stärke nach PO Erster Teil § 3 Nr. 5b (S. 32).
3. **Wahloptionen: ja.** Die Optionen je Dan stehen im Wortlaut als Daten; Fächer werden daraus gewählt (Freitext-Fächer bleiben möglich); die App prüft die Anzahl (2 aus 11 bzw. 3 aus 12).
4. **Kup-Grade und 1-Schritt-Kampf: jetzt vorziehen.** Gemeinsame Gradfolge 10. Kup … 9. Dan; Vorlagen ab 2. Dan (siehe oben).
5. **Lizenz-Rang (Bonus): nach Wert.** Je Gruppe zählt die Lizenz mit dem höchsten Wert (umgesetzt, `bonus.ts`).
6. **PO-Fassung vom 12.09.2026: unbestätigt.** Der Hinweis „Fassung vor Einsatz gegenprüfen“ bleibt in Doku und App sichtbar.
7. **`mailto:`-Adresse: GitHub-Variable** `RUECKMELDE_ADRESSE` je Umgebung `live`/`test` (wie `BUNNY_ZONE`); der Build baut sie in die HTML ein, im Repo steht nichts. Die Adresse ist für jeden lesbar, der die Seite öffnet.
8. **1-Schritt-Übung modellieren als** Angriff (Technik, Seite links/rechts) + Antwort (Abwehr oder Ausweichen, bis zu 3 Gegentechniken, Doppeltechnik zählt 1). Geprüft werden: mindestens 8 verschiedene Übungen (PO-Programme Dan 1–5, „mind. 8 versch. Übungen“), höchstens 3 Gegentechniken je Übung (PO Erster Teil § 3 C, S. 25). „Ausgewogenes Verhältnis Hand/Fuß“ ist nicht zählbar und nur ein Hinweis.

**Umsetzungsreihenfolge (Vorschlag):** (a) Gradfolge Kup/Dan im Modell; (b) Liste für Stellungen/Techniken + Bezeichnungs-Generator, Bruchtests nutzen sie optional; (c) Wahloptionen als Daten und Fächerwahl; (d) Geschlecht + Brettstärke; (e) 1-Schritt-Kampf mit Vorlagen und Überschreibung; (f) mailto-Rückmeldung mit Build-Variable.

## Umsetzung „Setze alle um“ (2026-12-06) und getroffene Annahmen

(a)–(f) sind umgesetzt. Annahmen, weil Tobias sie nicht vorgegeben hat:

- Poom n steht in der Gradfolge auf Rang von Dan n; Wahloptionen für Poom nutzen das Programm Dan 1–3.
- Koreanische Wörter im Generator („oen“/„oreun“ für links/rechts) sind eine Annahme und per Liste korrigierbar.
- Eine Liste (Stellungen/Techniken) gilt für den ganzen Bestand; Bruchtests gleicher Technik gelten als Duplikat.
- 1-Schritt-Vorlagen: 3 Szenarien (`es-001`–`es-003`) aus der Landesdanprüfung 05.12.2026 (Angabe Tobias), alle mit Faustangriff, sinngemäß übernommen, Techniknamen vereinheitlicht, Stufe 2. Dan (von Tobias bestätigt); sonst nichts erfunden. Mechanik (Vorschläge passend/höher/niedriger, Überschreibung, Rückmeldung) ist getestet.
- Die Adresse kommt als **Repository-Variable** `RUECKMELDE_ADRESSE` (nicht Umgebungs-Variable), weil der Paket-Job ohne Umgebung baut; sie wird als `VITE_RUECKMELDE_ADRESSE` eingebaut. Ohne Variable oder ohne geänderte Zuordnung erscheint kein Link.

## Reihenfolge für die Cloud

1. **Erledigt 2026-12-06 (Teil):** PO-Fassung = „PO 2024“, Änderung Beschluss MV 12.09.2026 (dtu.de, `10.1_PO_Stand_12.09.2026.pdf`, 52 S.). Dan 1–9: Vorbereitungszeit, Mindestalter, Wahlpflicht-Anzahl, Bruchtest-Vorgabe, Bonusregel (Zweiter Teil § 2 Nr. 8, S. 39–40) in `rules.ts` mit Seitenangabe. **Offen:** Wahloptionen je Grad im Wortlaut, Bruchtest-Katalog (Erster Teil § 3 Nr. 5, S. ~30 ff.), Geburtsdatum für Mindestalter.
2. Datenmodell erweitern: DVL, Bonus, Bruchtest/Kataloge; Tests zuerst; `docs/data-model.html` nachziehen.
3. Speicherung mit `local-vault`, Navigation mit `rad-navi`, Oberfläche Personen → Prüfung → Fächer/Bruchtests/Bonus.
4. Sicherungsdatei (Export/Import) lokal.
5. `manual_tests/` füllen, README mit Lizenzabschnitt.
