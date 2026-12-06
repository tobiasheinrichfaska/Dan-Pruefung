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

**Stand 2026-12-06:** Gerüst + Logik für Personen/Dan/Prüfung/Fächer; Regeldaten Dan 1–9 aus der DTU-PO (Stand 12.09.2026) mit Fundstellen (23 Tests). Alles Weitere steht in
[`docs/planung.md`](docs/planung.md) — dort anfangen. Bearbeitung ab jetzt in den Cloud-Sessions.

## Branchregel

Eigener Branch → `test` → `main` (siehe Workspace-CLAUDE.md). Nur Tobias bzw. nach Rückfrage `test` → `main`.

## Project Directory

| File/Folder                                                           | Purpose                                                                                               |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `CLAUDE.md`                                                           | Projektdoku                                                                                           |
| `docs/planung.md`                                                     | Aufträge, Quellenlage DTU-PO, Bruchtest-/Bonus-Konzept, Veröffentlichung                              |
| `docs/data-model.html`                                                | Datenmodell-Referenz (bei Modelländerung neu erzeugen)                                                |
| `FEATURES_REQUIRED.md`                                                | Kritische Nutzerpfade                                                                                 |
| `manual_tests/`                                                       | Anleitungen für menschliche Tester                                                                    |
| `src/logic/model.ts`                                                  | Datentypen (Bestand, Person, Prüfung, Fach)                                                           |
| `src/logic/rules.ts`                                                  | Regeln als Daten: Dan 1–9 (Zeit, Alter, Wahlpflicht, Bruchtest), Bonusregel, je mit Fundstelle        |
| `src/logic/zulassung.ts`                                              | `fruehesterTermin` (letzter Dan + Vorbereitungszeit − 14 Tage)                                        |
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

- PO 2024 (Stand 12.09.2026) nur teilweise umgesetzt: Dan-Programm-Kennzahlen und Bonusregel stehen als Daten; die Wahloptionen im Wortlaut, Mindestalter-Prüfung (Geburtsdatum fehlt im Modell) und Bonus-Berechnung fehlen noch. Gültigkeit der Fassung vor Einsatz auf dtu.de gegenprüfen.
- DVL = Danvorbereitungslehrgang; Felder (`geplantAm`, `absolviertAm`, `notiz`) bewusst schlicht, die PO macht keine weiteren Vorgaben dazu.
- Bruchtestplanung und Bonusnote nur geplant, noch nicht im Modell.
- Keine Oberfläche, keine Speicherung, keine Sicherungsdatei.
- Veröffentlichung: Ablauf steht (kein Freigabe-Projekt, sondern GitHub-Actions-Umgebungen `live`/`test`), läuft aber erst, wenn je Umgebung die Variablen `BUNNY_ZONE`, `BUNNY_ADRESSE` und das Secret `BUNNY_STORAGE_PASSWORT` gesetzt sind (Zonen im privaten bunny-Konto; Passwort nur im eigenen Terminal setzen). Bis dahin endet der Job „Veröffentlichen“ rot.
- `npm install` meldet zwei `prepare`-Skripte (local-vault, rad-navi, eigene Repos) ohne `allowScripts`-Freigabe.

_Last updated: 2026-12-06_
