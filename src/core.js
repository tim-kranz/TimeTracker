(function (global) {
    "use strict";

    if (global.TaskTimeTracker) return;

    const listeners = new Map();
    const config = global.TaskTimeTrackerConfig || {};

    global.TaskTimeTracker = {
        config,
        modules: {},
        register(name, value) {
            if (!name || this.modules[name]) throw new Error(`Modul bereits registriert: ${name}`);
            this.modules[name] = value;
            this.emit("module:registered", { name, value });
            return value;
        },
        on(event, callback) {
            const callbacks = listeners.get(event) || new Set();
            callbacks.add(callback);
            listeners.set(event, callbacks);
            return () => callbacks.delete(callback);
        },
        emit(event, detail) {
            for (const callback of listeners.get(event) || []) callback(detail);
        },
        ready(callback) {
            if (document.readyState === "loading") {
                document.addEventListener("DOMContentLoaded", callback, { once: true });
            } else callback();
        }
    };
})(window);
