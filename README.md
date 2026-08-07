# TimeTracker

Ein modularer Tampermonkey-Zeittracker für Todoist und Trello mit einem privaten Google Sheet als append-only Journal.

## Einrichtung

1. Ein privates Google Sheet mit dem Tab `Zeiterfassung` und den Spalten `ID`, `Erfasst`, `Plattform`, `Task-ID`, `Aufgabe`, `Projekt`, `Board`, `Liste`, `Start`, `Ende`, `Sekunden` anlegen.
2. `docs/google-apps-script.example.js` in ein Apps-Script-Projekt kopieren, `SPREADSHEET_ID` setzen und unter **Project Settings → Script Properties** einen langen Zufallswert als `API_TOKEN` hinterlegen.
3. Als Web-App bereitstellen: Ausführung als Eigentümer, Zugriff für Aufrufer der Web-App erlauben. Das Sheet selbst nicht öffentlich freigeben.
4. `loader.example.user.js` lokal in Tampermonkey importieren. Deployment-URL und denselben Token eintragen. Die ausgefüllte Datei niemals committen oder teilen.
5. Todoist oder Trello öffnen. An erkannten Aufgaben erscheint eine Start-/Stop-Schaltfläche.

### Welche URL gehört wohin?

Die Google-Sheet-URL und die Apps-Script-Web-App-URL sind zwei verschiedene Adressen und können nicht gegeneinander ausgetauscht werden:

| Stelle | Erwarteter Wert | Beispiel |
| --- | --- | --- |
| `SPREADSHEET_ID` in `docs/google-apps-script.example.js` | Nur die ID aus der Sheet-URL zwischen `/d/` und `/edit` | Bei `https://docs.google.com/spreadsheets/d/ABC123/edit` ist die ID `ABC123` |
| `backend.url` im lokalen Tampermonkey-Loader | Die URL des bereitgestellten Apps Scripts | `https://script.google.com/macros/s/DEPLOYMENT_ID/exec` |
| `backend.token` im lokalen Tampermonkey-Loader | Derselbe geheime Wert wie in der Apps-Script-Property `API_TOKEN` | Ein selbst erzeugter langer Zufallswert |

Für eine vorhandene Sheet-URL wird also zunächst nur die Dokument-ID in das Apps Script eingetragen. Danach im Apps-Script-Editor **Deploy → New deployment → Web app** wählen, die Bereitstellung anlegen und die angezeigte URL kopieren. Nur diese URL, die auf `/exec` endet, gehört in `backend.url`:

```javascript
const localConfig = {
    backend: {
        url: "https://script.google.com/macros/s/DEINE_DEPLOYMENT_ID/exec",
        token: "DEIN-SEHR-LANGER-ZUFAELLIGER-TOKEN"
    },
    timer: { stopPreviousOnStart: true }
};
```

Die Sheet-Adresse `https://docs.google.com/spreadsheets/...` darf **nicht** als `backend.url` verwendet werden. Sie ist keine HTTP-POST-Schnittstelle. Das Sheet sollte außerdem nicht über „Jeder mit dem Link“ freigegeben sein; der Zugriff des Apps Scripts erfolgt über das Google-Konto des Eigentümers.

Laufende Timer überleben Navigation und Browser-Neustarts. Eine Buchung wird erst beim erfolgreichen Stoppen entfernt; bei einem Netzwerkfehler bleibt der Timer lokal erhalten und der Stopp kann erneut versucht werden.

## Module

Die Reihenfolge in `manifest.json` und in den `@require`-Zeilen des Loaders ist verbindlich. Tampermonkey lädt diese Dateien vor dem Hauptskript in seiner eigenen Sandbox. Der Loader verwendet absichtlich weder `eval` noch `Function(...)`, weil Todoist und andere Plattformen diese Ausführung durch ihre Content Security Policy blockieren. `core` stellt Registrierung und Events bereit, `storage` persistiert den laufenden Timer, `backend` sendet ausschließlich `append`, und die Plattformmodule ergänzen die Oberfläche dynamischer Single-Page-Apps.

Nach Änderungen an einer per `@require` eingebundenen Datei kann Tampermonkey eine zwischengespeicherte Version verwenden. Für ein Update daher die Versionsnummer im lokalen Loader erhöhen oder das Userscript in Tampermonkey neu installieren. Die in `manifest.json` aufgeführte Reihenfolge bleibt die Referenz für alle Loader.

DOM-Strukturen von Todoist und Trello können sich ändern. Die Adapter verwenden deshalb mehrere bekannte Selektoren; bei Änderungen der Plattformen müssen diese gegebenenfalls aktualisiert werden.

Weitere Details stehen in [der Architekturdokumentation](docs/architecture.md).

## Entwicklung

Alle JavaScript-Dateien sind eigenständige Browser-Skripte ohne Build-Schritt. Syntax prüfen:

```sh
npm test
```
