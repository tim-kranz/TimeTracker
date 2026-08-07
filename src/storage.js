(function (global) {
    "use strict";

    const app = global.TaskTimeTracker;
    const prefix = "task-time-tracker:";
    const hasGM = typeof global.GM_getValue === "function" && typeof global.GM_setValue === "function";

    app.register("storage", {
        async get(key, fallback = null) {
            if (hasGM) return global.GM_getValue(prefix + key, fallback);
            const value = global.localStorage.getItem(prefix + key);
            return value === null ? fallback : JSON.parse(value);
        },
        async set(key, value) {
            if (hasGM) return global.GM_setValue(prefix + key, value);
            global.localStorage.setItem(prefix + key, JSON.stringify(value));
        },
        async remove(key) {
            if (typeof global.GM_deleteValue === "function") return global.GM_deleteValue(prefix + key);
            global.localStorage.removeItem(prefix + key);
        }
    });
})(window);
