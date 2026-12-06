# 01 Start

## MT-01: App startet

**Vorbedingungen:** `dist/index.html` wurde gebaut (`npm run build`).

**Schritte:**

1. Datei `dist/index.html` per Doppelklick im Browser öffnen.
2. Falls ein Dialog zur Passwort-Sperre erscheint: bei der ersten Nutzung ohne Sperre geht die App direkt auf.
3. Die Seite ansehen.

**Erwartet:** Oben steht „Dan-Prüfung“, darunter ein Rad mit den Bereichen Personen, Person, Prüfung und Sicherung.
Eine leere weiße Seite oder eine Fehlermeldung wäre ein Fehler.

## MT-02: Keine Netzwerkzugriffe

**Schritte:** Entwicklerwerkzeuge öffnen (F12), Reiter „Netzwerk“, Seite neu laden, eine Person anlegen.

**Erwartet:** Außer dem Laden der Datei selbst keine Anfragen; im Reiter „Konsole“ keine Fehler.
