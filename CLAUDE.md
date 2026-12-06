# CLAUDE.md — Dan-Pruefung

> Workspace-Konventionen: [`c:\skripte\private\general stuff\CLAUDE.md`](../../private/general%20stuff/CLAUDE.md)

## Projektüberblick

Planung und Überwachung von Dan-Prüfungen nach der Prüfungsordnung der DTU, als EINE Offline-HTML-Datei.
Mehrere Personen (letzter Dan mit Datum, DVL-Datensatz, geplante Prüfung mit beliebig vielen Fächern,
davon höchstens 5 als Prüfungsfächer), Bruchtestplanung mit aufgebauten Technik-Bezeichnungen, Bonusnote.

**Plattform:** Web (Offline-HTML) · **Sprache:** TypeScript/React ·
**Architektur:** `src/logic/` (UI-frei, datengetrieben) und `src/ui/` (nur Darstellung); `local-vault`
(verschlüsselte lokale Speicherung), `rad-navi` (Navigation). Rein lokal, **kein Datenaustausch**.
Öffentliches Repo: **keine echten Personen- oder Prüfungsdaten**, nichts über Vereine/Prüflinge.

**Stand 2026-12-06:** Gerüst + Logik für Personen/Dan/Prüfung/Fächer; Regeldaten Dan 1–9 aus der DTU-PO (Stand 12.09.2026) mit Fundstellen (119 Tests); Bonuspunkte-Auswertung (Dan und Poom), Bruchtest-Mengenprüfung, `dvlSetzen`, Poom-Grade 1–3, Geburtsdatum + Laufbahnbeginn mit `alterPruefen`. Alles Weitere steht in
[`docs/planung.md`](docs/planung.md) — dort anfangen. Bearbeitung ab jetzt in den Cloud-Sessions.

## Branchregel

Eigener Branch → `test` → `main` (siehe Workspace-CLAUDE.md). Nur Tobias bzw. nach Rückfrage `test` → `main`.
`main` ist geschützt: nur per Pull Request, Pflicht-Check „Tests“, auch für Administratoren; kein Force-Push.
Ein Push auf `test` veröffentlicht in die Test-Zone, ein Merge nach `main` in die Live-Zone.

## Project Directory

| File/Folder                                                           | Purpose                                                                                                                     |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `CLAUDE.md`                                                           | Projektdoku                                                                                                                 |
| `docs/planung.md`                                                     | Aufträge, Quellenlage DTU-PO, Bruchtest-/Bonus-Konzept, Veröffentlichung                                                    |
| `docs/data-model.html`                                                | Datenmodell-Referenz (bei Modelländerung neu erzeugen)                                                                      |
| `FEATURES_REQUIRED.md`                                                | Kritische Nutzerpfade                                                                                                       |
| `manual_tests/`                                                       | Anleitungen für menschliche Tester                                                                                          |
| `src/logic/model.ts`                                                  | Datentypen (Bestand, Person, Prüfung, Fach)                                                                                 |
| `src/logic/rules.ts`                                                  | Regeln als Daten: Dan 1–9 (Zeit, Alter, Wahlpflicht, Bruchtest), Bonusregel, je mit Fundstelle                              |
| `src/logic/bonus.ts`, `bruchtest.ts`                                  | Bonuskatalog + `bonusAuswertung`; Bruchtest-Mengenregeln + `pruefeBruchtests`                                               |
| `src/logic/speicher.ts`, `src/vault.ts`                               | Strenges Lesen/Schreiben des Bestands (Migration älterer Stände); Tresor `local-vault`, Slot `bestand`                      |
| `src/logic/einschritt.ts`, `src/ui/einschritt.tsx`                    | 1-Schritt-Übungen, Vorlagen (3 aus der Landesdanprüfung 05.12.2026), Regeln, Rückmelde-`mailto:`; Seite „1-Schritt“         |
| `src/logic/zulassung.ts`                                              | `fruehesterTermin` (letzter Dan + Vorbereitungszeit − 14 Tage)                                                              |
| `src/logic/actions.ts`                                                | Reine Zustandsübergänge mit `Result`                                                                                        |
| `src/ui/App.tsx`, `src/ui/seiten.tsx`, `src/logic/sicherung.ts`       | Oberfläche: VaultGate + `rad-navi`-Rad (Bereiche Personen, Person, Prüfung, Sicherung); Seiten je Bereich; Sicherungsformat |
| `src/main.tsx`                                                        | Einstieg (rendert `App`)                                                                                                    |
| `tests/`                                                              | Vitest-Tests der Logik                                                                                                      |
| `.github/workflows/tests.yml`                                         | Check „Tests“, danach Veröffentlichen: Push auf `main` → Zone `live`, Push auf `test` → Zone `test`                         |
| `scripts/veroeffentlichen.ts`, `src/build/veroeffentlichen.ts`        | Upload von `dist/index.html` in eine bunny-Storage-Zone + Rücklesen (Muster aus `englisch`, getestet)                       |
| `package.json`, `vite.config.ts`, `tsconfig.json`, `eslint.config.js` | Build/Tooling (wie Zeiterfassung)                                                                                           |
| `LICENSE`, `LICENSE_COMMERCIAL.md`, `CONTRIBUTING.md`                 | AGPLv3 + kommerziell                                                                                                        |

## Data Model

[`docs/data-model.html`](docs/data-model.html) — neu erzeugen, wenn sich das Modell ändert.

## Development Server Ports

| Server     | Port |
| ---------- | ---- |
| Vite (Web) | 5178 |

## Known Limitations

- PO 2024 (Stand 12.09.2026) nur teilweise umgesetzt: Dan-Programm-Kennzahlen und Bonusregel stehen als Daten; Wahloptionen und Brettstärke (Nr. 5b) stehen als Daten. Gültigkeit der Fassung (unbestätigt) vor Einsatz auf dtu.de gegenprüfen.
- DVL = Danvorbereitungslehrgang; Felder (`geplantAm`, `absolviertAm`, `notiz`) bewusst schlicht, die PO macht keine weiteren Vorgaben dazu.
- Umgesetzt (2026-12-06, Annahmen in `docs/planung.md`): Kup/Dan/Poom-Gradfolge, eigene Liste + Bezeichnungs-Generator, Wahloptionen, Geschlecht + Brettstärke, 1-Schritt-Kampf (Übungen, Mengenprüfung, Vorschläge, Überschreibung), `mailto:`-Rückmeldung. Die ausgelieferte 1-Schritt-Vorlagenliste enthält 3 Szenarien aus der Landesdanprüfung 05.12.2026 (Angabe Tobias) (Stufe 2. Dan angenommen, überschreibbar); die Repository-Variable `RUECKMELDE_ADRESSE` muss Tobias anlegen, sonst gibt es keinen Rückmelde-Link. Neue Seiten (Liste, 1-Schritt, Brettstärke, Wahl) nur mit Harness geprüft, nicht über das Rad; Handy nicht geprüft.
- Die DTU-PO-PDFs sind per Web-Abruf nicht lesbar; Text mit `pdftotext -layout` bzw. `pypdf` extrahieren (siehe `docs/planung.md`).
- Oberfläche: Rad-Navigation mit Seiten Personen, Stammdaten (letzter Grad, Geburtsdatum, Laufbahnbeginn), DVL, Prüfung (mit frühestem Termin und Altersprüfung), Fächer, Sicherung/App-Sperre; Seiten Bruchtests (Mengenprüfung, Freitext-Ansage, Kombination per Kennung) und Bonuspunkte (Lizenzen, Lehrgänge, Auswertung). Seiten Liste, Wahl, Brettstärke und 1-Schritt kamen später dazu. Alle Seiten mit einem Wegwerf-Harness im Browser durchgespielt, nicht über das Rad. Rad, Speichern und Neuladen im Browser geprüft (Playwright, 2026-12-06); Gesten, Aussehen auf dem Handy und Barrierefreiheit sind nicht geprüft; keine UI-Tests.
- Veröffentlichung läuft (2026-12-06, per Handstart geprüft): GitHub-Actions-Umgebungen `live` (nur Zweig `main`) und `test` (nur Zweig `test`) mit den Variablen `BUNNY_ZONE`, `BUNNY_ADRESSE` und dem Secret `BUNNY_STORAGE_PASSWORT` (Zonen im privaten bunny-Konto; Passwort nur im eigenen Terminal setzen, nie in Repo oder Chat). Ein normaler Push startet den Lauf von selbst (beobachtet 2026-12-06, nachdem Actions im Repo einmal im Browser bestätigt wurde). Veröffentlicht wird nur `index.html`; auf der Seite steht noch der Platzhalter.
- `npm install` meldet zwei `prepare`-Skripte (local-vault, rad-navi, eigene Repos) ohne `allowScripts`-Freigabe.

_Last updated: 2026-12-06_
