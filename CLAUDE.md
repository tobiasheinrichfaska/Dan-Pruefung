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

**Stand 2026-12-06:** Gerüst + Logik für Personen/Dan/Prüfung/Fächer (8 Tests). Alles Weitere steht in
[`docs/planung.md`](docs/planung.md) — dort anfangen. Bearbeitung ab jetzt in den Cloud-Sessions.

## Branchregel

Eigener Branch → `test` → `main` (siehe Workspace-CLAUDE.md). Nur Tobias bzw. nach Rückfrage `test` → `main`.
`main` ist geschützt: nur per Pull Request, Pflicht-Check „Tests“, auch für Administratoren; kein Force-Push.
Ein Push auf `test` veröffentlicht in die Test-Zone, ein Merge nach `main` in die Live-Zone.

## Project Directory

| File/Folder                                                           | Purpose                                                                                               |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `CLAUDE.md`                                                           | Projektdoku                                                                                           |
| `docs/planung.md`                                                     | Aufträge, Quellenlage DTU-PO, Bruchtest-/Bonus-Konzept, Veröffentlichung                              |
| `docs/data-model.html`                                                | Datenmodell-Referenz (bei Modelländerung neu erzeugen)                                                |
| `FEATURES_REQUIRED.md`                                                | Kritische Nutzerpfade                                                                                 |
| `manual_tests/`                                                       | Anleitungen für menschliche Tester                                                                    |
| `src/logic/model.ts`                                                  | Datentypen (Bestand, Person, Prüfung, Fach)                                                           |
| `src/logic/rules.ts`                                                  | Regeln als Daten (bisher Platzhalter außer max. 5 Prüfungsfächer)                                     |
| `src/logic/actions.ts`                                                | Reine Zustandsübergänge mit `Result`                                                                  |
| `src/ui/`                                                             | Oberfläche (noch leer)                                                                                |
| `src/main.tsx`                                                        | Einstieg (Platzhalter)                                                                                |
| `tests/`                                                              | Vitest-Tests der Logik                                                                                |
| `.github/workflows/tests.yml`                                         | Check „Tests“, danach Veröffentlichen: Push auf `main` → Zone `live`, Push auf `test` → Zone `test`   |
| `scripts/veroeffentlichen.ts`, `src/build/veroeffentlichen.ts`        | Upload von `dist/index.html` in eine bunny-Storage-Zone + Rücklesen (Muster aus `englisch`, getestet) |
| `package.json`, `vite.config.ts`, `tsconfig.json`, `eslint.config.js` | Build/Tooling (wie Zeiterfassung)                                                                     |
| `LICENSE`, `LICENSE_COMMERCIAL.md`, `CONTRIBUTING.md`                 | AGPLv3 + kommerziell                                                                                  |

## Data Model

[`docs/data-model.html`](docs/data-model.html) — neu erzeugen, wenn sich das Modell ändert.

## Development Server Ports

| Server     | Port |
| ---------- | ---- |
| Vite (Web) | 5178 |

## Known Limitations

- Prüfungsordnung der DTU noch **nicht** umgesetzt; Dan 1–9 und alle Fächerregeln außer „max. 5 Prüfungsfächer“ sind Platzhalter.
- DVL-Felder sind ein Platzhalter (Bedeutung aus PO klären).
- Bruchtestplanung, Bonusnote und 1-Schritt-Kampf-Vorlagen (Start 2. Dan, umordenbar, aufbauend Kup/Dan, Rückmeldung per `mailto:`) nur geplant, noch nicht im Modell. Das Modell kennt bisher nur Dan 1–9, keine Kup-Grade.
- Die DTU-PO-PDFs sind per Web-Abruf nicht lesbar; Text mit `pdftotext -layout` bzw. `pypdf` extrahieren (siehe `docs/planung.md`).
- Keine Oberfläche, keine Speicherung, keine Sicherungsdatei.
- Veröffentlichung läuft (2026-12-06, per Handstart geprüft): GitHub-Actions-Umgebungen `live` (nur Zweig `main`) und `test` (nur Zweig `test`) mit den Variablen `BUNNY_ZONE`, `BUNNY_ADRESSE` und dem Secret `BUNNY_STORAGE_PASSWORT` (Zonen im privaten bunny-Konto; Passwort nur im eigenen Terminal setzen, nie in Repo oder Chat). Ein normaler Push startet den Lauf von selbst (beobachtet 2026-12-06, nachdem Actions im Repo einmal im Browser bestätigt wurde). Veröffentlicht wird nur `index.html`; auf der Seite steht noch der Platzhalter.
- `npm install` meldet zwei `prepare`-Skripte (local-vault, rad-navi, eigene Repos) ohne `allowScripts`-Freigabe.

_Last updated: 2026-12-06_
