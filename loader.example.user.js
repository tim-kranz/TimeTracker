// ==UserScript==
// @name         Task Time Tracker Loader
// @namespace    https://github.com/tim-kranz/TimeTracker
// @version      1.0.1
// @description  Zeiterfassung für Todoist und Trello
// @match        https://app.todoist.com/*
// @match        https://trello.com/*
// @run-at       document-idle
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @connect      script.google.com
// @connect      script.googleusercontent.com
// @require      https://raw.githubusercontent.com/tim-kranz/TimeTracker/main/src/core.js?v=1.0.1
// @require      https://raw.githubusercontent.com/tim-kranz/TimeTracker/main/src/storage.js?v=1.0.1
// @require      https://raw.githubusercontent.com/tim-kranz/TimeTracker/main/src/backend.js?v=1.0.1
// @require      https://raw.githubusercontent.com/tim-kranz/TimeTracker/main/src/timer.js?v=1.0.1
// @require      https://raw.githubusercontent.com/tim-kranz/TimeTracker/main/src/ui/buttons.js?v=1.0.1
// @require      https://raw.githubusercontent.com/tim-kranz/TimeTracker/main/src/ui/timer-widget.js?v=1.0.1
// @require      https://raw.githubusercontent.com/tim-kranz/TimeTracker/main/src/platforms/todoist.js?v=1.0.1
// @require      https://raw.githubusercontent.com/tim-kranz/TimeTracker/main/src/platforms/trello.js?v=1.0.1
// ==/UserScript==

(function () {
    "use strict";

    // Diese Kopie lokal bearbeiten und niemals mit echten Werten veröffentlichen.
    const localConfig = {
        backend: {
            // Hier gehört die URL der bereitgestellten Apps-Script-Web-App hinein.
            // NICHT die URL des Google Sheets (docs.google.com/spreadsheets/...).
            url: "https://script.google.com/macros/s/DEINE_DEPLOYMENT_ID/exec",
            token: "DEIN-SEHR-LANGER-ZUFAELLIGER-TOKEN"
        },
        timer: { stopPreviousOnStart: true }
    };
    window.TaskTimeTrackerConfig = { ...(window.TaskTimeTrackerConfig || {}), ...localConfig };
    // Die Module sind durch @require bereits geladen. Deshalb auch die vom Core
    // gehaltene Konfiguration aktualisieren, ohne deren Objektreferenz zu ersetzen.
    if (!window.TaskTimeTracker) throw new Error("TaskTimeTracker-Module konnten nicht geladen werden.");
    Object.assign(window.TaskTimeTracker.config, window.TaskTimeTrackerConfig);

    // @require-Dateien werden von Tampermonkey vor diesem Hauptskript in
    // derselben Sandbox ausgeführt. Dadurch ist weder eval noch Function nötig
    // und die Content Security Policy von Todoist/Trello wird nicht verletzt.
    console.info("[TaskTimeTracker] Module über @require geladen.");
})();
