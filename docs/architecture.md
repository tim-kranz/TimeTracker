# Architektur und Sicherheitsmodell

Der lokale Tampermonkey-Loader enthält URL und Token. Seine `@require`-Einträge lassen Tampermonkey ausschließlich die öffentlichen Module aus diesem Repository laden und ohne dynamische Codeauswertung in der Userscript-Sandbox ausführen. So greift die Content Security Policy der Zielseite nicht in das Laden ein. Ein gestarteter Timer wird lokal gespeichert. Erst beim Stoppen entsteht ein vollständiger Datensatz, den das Backend als neue Zeile anfügt.

Das Google Apps Script akzeptiert nur die Aktion `append`. Es bietet bewusst keine Operation zum Ändern oder Löschen an. Der Token gehört in die Script Property `API_TOKEN`, nicht in den Apps-Script-Quellcode. Das Sheet und der lokale, ausgefüllte Loader bleiben privat.

## Datenfluss

1. Der Plattformadapter erkennt eine Todoist-Aufgabe oder Trello-Karte.
2. Der Timer speichert den Start lokal in Tampermonkey.
3. Beim Stoppen sendet das Backend einen authentifizierten POST.
4. Apps Script validiert ihn und hängt genau eine Zeile an das Journal an.

Ein Token im Browser schützt nicht gegen Personen mit Zugriff auf das Browserprofil. Er verhindert jedoch, dass Leser des öffentlichen Repositories Schreibzugriff erhalten.
