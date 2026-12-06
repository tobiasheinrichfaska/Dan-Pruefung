# Critical User Paths — Dan-Pruefung

**Purpose:** Core workflows that must not break. Audit validates these end-to-end.
(Checkboxen bleiben leer, bis das Feature gebaut ist.)

## Personen und Prüfung

- [ ] **Person anlegen (mehrere möglich)** — erscheint in der Liste, bleibt nach Neuladen erhalten
- [ ] **Letzten Dan-Grad mit Datum erfassen** — wird angezeigt, ungültige Werte werden mit Grund abgelehnt
- [ ] **DVL planen/erfassen** — Datensatz wird gespeichert
- [ ] **Prüfung planen, beliebig viele Fächer anlegen** — Fächer bleiben erhalten
- [ ] **Bis zu 5 Fächer als Prüfungsfächer kennzeichnen** — das 6. wird mit sichtbarer Meldung abgelehnt
- [ ] **Bruchtest planen** — Technik-Bezeichnung wird aus Fuß vorne, Stellung, Technik, Seite korrekt aufgebaut; verbundene Techniken in Folge
- [ ] **Bonusnote erfassen und einrechnen** — Summe/Gesamtnote nach den Regeln der PO

## Speicherung

- [ ] **Daten bleiben rein lokal** — keine Netzwerkzugriffe (Console/Network leer)
- [ ] **No console errors on load**

| Path                         | Impact                     | Audit Check                   |
| ---------------------------- | -------------------------- | ----------------------------- |
| Max. 5 Prüfungsfächer        | Regelverstoß unbemerkt     | `tests/actions.test.ts`       |
| Bezeichnungsaufbau Bruchtest | falsche Prüfungsunterlagen | Logiktest mit Katalog (offen) |
| Bonusnote                    | falsche Wertung            | Logiktest nach PO (offen)     |
