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
// @require      https://raw.githubusercontent.com/tim-kranz/TimeTracker/main/src/core.js
// @require      https://raw.githubusercontent.com/tim-kranz/TimeTracker/main/src/storage.js
// @require      https://raw.githubusercontent.com/tim-kranz/TimeTracker/main/src/backend.js
// @require      https://raw.githubusercontent.com/tim-kranz/TimeTracker/main/src/timer.js
// @require      https://raw.githubusercontent.com/tim-kranz/TimeTracker/main/src/ui/buttons.js
// @require      https://raw.githubusercontent.com/tim-kranz/TimeTracker/main/src/ui/timer-widget.js
// @require      https://raw.githubusercontent.com/tim-kranz/TimeTracker/main/src/platforms/todoist.js
// @require      https://raw.githubusercontent.com/tim-kranz/TimeTracker/main/src/platforms/trello.js
// ==/UserScript==

(function () {
    "use strict";
    // Diese Kopie lokal bearbeiten und niemals mit echten Werten veröffentlichen.
    const localConfig = {
        backend: {
            url: "https://script.google.com/macros/s/DEINE_DEPLOYMENT_ID/exec",
            token: "DEIN-SEHR-LANGER-ZUFAELLIGER-TOKEN"
        },
        timer: { stopPreviousOnStart: true }
    };
    if (!window.TaskTimeTracker) {
        console.error("[TaskTimeTracker] Abhängigkeiten konnten nicht geladen werden.");
        return;
    }
    Object.assign(window.TaskTimeTracker.config, localConfig);
    console.info("[TaskTimeTracker] vollständig geladen.");
})();
