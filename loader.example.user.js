// ==UserScript==
// @name         Task Time Tracker Loader
// @namespace    https://github.com/tim-kranz/TimeTracker
// @version      1.0.0
// @description  Zeiterfassung für Todoist und Trello
// @match        https://app.todoist.com/*
// @match        https://trello.com/*
// @run-at       document-idle
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @connect      raw.githubusercontent.com
// @connect      cdn.jsdelivr.net
// @connect      script.google.com
// @connect      script.googleusercontent.com
// ==/UserScript==

(function () {
    "use strict";
    const raw = "https://raw.githubusercontent.com/tim-kranz/TimeTracker/main";
    const cdn = "https://cdn.jsdelivr.net/gh/tim-kranz/TimeTracker@main";

    // Diese Kopie lokal bearbeiten und niemals mit echten Werten veröffentlichen.
    const localConfig = {
        backend: {
            url: "https://script.google.com/macros/s/DEINE_DEPLOYMENT_ID/exec",
            token: "DEIN-SEHR-LANGER-ZUFAELLIGER-TOKEN"
        },
        timer: { stopPreviousOnStart: true }
    };
    window.TaskTimeTrackerConfig = { ...(window.TaskTimeTrackerConfig || {}), ...localConfig };

    function get(url) {
        return new Promise((resolve, reject) => GM_xmlhttpRequest({
            method: "GET", url, timeout: 15000,
            onload: response => response.status >= 200 && response.status < 300
                ? resolve(response.responseText) : reject(new Error(`HTTP ${response.status}: ${url}`)),
            onerror: () => reject(new Error(`Abruf fehlgeschlagen: ${url}`)),
            ontimeout: () => reject(new Error(`Zeitüberschreitung: ${url}`))
        }));
    }

    async function withFallback(path, cacheBust) {
        let error;
        for (const base of [raw, cdn]) {
            const url = `${base}/${path}?_=${cacheBust}`;
            try { return { url, source: await get(url) }; } catch (caught) { error = caught; }
        }
        throw error;
    }

    async function load() {
        if (window.__TaskTimeTrackerLoaded) return;
        window.__TaskTimeTrackerLoaded = true;
        const cacheBust = Math.floor(Date.now() / 600000);
        try {
            const manifestResult = await withFallback("manifest.json", cacheBust);
            const manifest = JSON.parse(manifestResult.source);
            if (!Array.isArray(manifest.files)) throw new Error("Ungültiges Manifest.");
            for (const path of manifest.files) {
                const result = await withFallback(path, cacheBust);
                Function(`${result.source}\n//# sourceURL=${result.url}`)();
            }
            console.info("[TaskTimeTracker] vollständig geladen.");
        } catch (error) {
            window.__TaskTimeTrackerLoaded = false;
            console.error("[TaskTimeTracker] Laden fehlgeschlagen:", error);
        }
    }
    void load();
})();
