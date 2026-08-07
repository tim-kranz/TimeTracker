# TimeTracker

Ein modularer Tampermonkey-Zeittracker für Todoist und Trello mit einem privaten Google Sheet als append-only Journal.

## Einrichtung

1. Ein privates Google Sheet mit dem Tab `Zeiterfassung` und den Spalten `ID`, `Erfasst`, `Plattform`, `Task-ID`, `Aufgabe`, `Projekt`, `Board`, `Liste`, `Start`, `Ende`, `Sekunden` anlegen.
2. `docs/google-apps-script.example.js` in ein Apps-Script-Projekt kopieren, `SPREADSHEET_ID` setzen und unter **Project Settings → Script Properties** einen langen Zufallswert als `API_TOKEN` hinterlegen.
3. Als Web-App bereitstellen: Ausführung als Eigentümer, Zugriff für Aufrufer der Web-App erlauben. Das Sheet selbst nicht öffentlich freigeben.
4. `loader.example.user.js` lokal in Tampermonkey importieren. Deployment-URL und denselben Token eintragen. Die ausgefüllte Datei niemals committen oder teilen. Die Module werden über Tampermonkeys `@require` geladen; nach Änderungen an der Require-Liste muss das Userscript erneut importiert werden.
5. Todoist oder Trello öffnen. An erkannten Aufgaben erscheint eine Start-/Stop-Schaltfläche.

Laufende Timer überleben Navigation und Browser-Neustarts. Eine Buchung wird erst beim erfolgreichen Stoppen entfernt; bei einem Netzwerkfehler bleibt der Timer lokal erhalten und der Stopp kann erneut versucht werden.

## Module

Die Reihenfolge in `manifest.json` und in den `@require`-Einträgen des Loaders ist verbindlich. Tampermonkey lädt die Module vor dem Loader und führt sie in seiner Sandbox aus. Dadurch ist kein von der Content Security Policy von Todoist oder Trello verbotenes `eval` nötig. `core` stellt Registrierung und Events bereit, `storage` persistiert den laufenden Timer, `backend` sendet ausschließlich `append`, und die Plattformmodule ergänzen die Oberfläche dynamischer Single-Page-Apps.

DOM-Strukturen von Todoist und Trello können sich ändern. Die Adapter verwenden deshalb mehrere bekannte Selektoren; bei Änderungen der Plattformen müssen diese gegebenenfalls aktualisiert werden.

Weitere Details stehen in [der Architekturdokumentation](docs/architecture.md).

## Entwicklung

Alle JavaScript-Dateien sind eigenständige Browser-Skripte ohne Build-Schritt. Syntax prüfen:

```sh
npm test
```
