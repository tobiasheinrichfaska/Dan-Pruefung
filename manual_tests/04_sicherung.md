# 04 Sicherung

## MT-10: Sicherung speichern und laden

1. Bereich „Sicherung“ → „Sicherung speichern“. Es wird eine Datei `dan-pruefung-sicherung-JJJJ-MM-TT.json` geladen
   (im Dateinamen steht nur das Datum).
2. Eine Person löschen ist nicht vorgesehen: stattdessen eine weitere anlegen, dann „Sicherung laden“ und die Datei wählen.
3. Rückfrage bestätigen.

**Erwartet:** Der Bestand entspricht wieder dem gesicherten Stand (die zusätzliche Person fehlt). Eine fremde oder
beschädigte Datei wird mit einer Meldung abgelehnt und ändert nichts.

## MT-11: App-Sperre

1. „Sicherung“ → App-Sperre: Passwort setzen. Seite neu laden.

**Erwartet:** Die App fragt nach dem Passwort; ein falsches wird abgelehnt, das richtige öffnet die App mit allen Daten.
Das Passwort wird nirgends gespeichert; wer es vergisst, kann den Bestand nur noch aus einer Sicherung wiederherstellen.
