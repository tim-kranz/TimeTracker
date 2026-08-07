(function (global) {
    "use strict";

    const app = global.TaskTimeTracker;

    function post(url, body) {
        if (typeof global.GM_xmlhttpRequest !== "function") {
            return Promise.reject(new Error("GM_xmlhttpRequest ist nicht verfügbar."));
        }
        return new Promise((resolve, reject) => global.GM_xmlhttpRequest({
            method: "POST",
            url,
            headers: { "Content-Type": "application/json" },
            data: JSON.stringify(body),
            timeout: 15000,
            onload(response) {
                if (response.status < 200 || response.status >= 300) {
                    reject(new Error(`Backend antwortet mit HTTP ${response.status}.`));
                    return;
                }
                try {
                    const result = JSON.parse(response.responseText || response.response || "{}");
                    result.success ? resolve(result) : reject(new Error(result.error || "Buchung abgelehnt."));
                } catch (_) {
                    reject(new Error("Backend lieferte keine gültige JSON-Antwort."));
                }
            },
            onerror: () => reject(new Error("Backend ist nicht erreichbar.")),
            ontimeout: () => reject(new Error("Zeitüberschreitung beim Backend-Aufruf."))
        }));
    }

    app.register("backend", {
        append(data) {
            const backend = app.config.backend || {};
            if (!backend.url || !backend.token) return Promise.reject(new Error("Backend-URL oder Token fehlt."));
            return post(backend.url, { token: backend.token, action: "append", data });
        }
    });
})(window);
