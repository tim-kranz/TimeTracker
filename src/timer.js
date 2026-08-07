(function (global) {
    "use strict";

    const app = global.TaskTimeTracker;
    const storageKey = "active-timer";
    let active = null;

    function normalizeTask(task) {
        if (!task || !task.platform || !task.taskId || !task.task) throw new Error("Aufgabendaten sind unvollständig.");
        return {
            platform: String(task.platform), taskId: String(task.taskId), task: String(task.task),
            project: task.project ? String(task.project) : "", board: task.board ? String(task.board) : "",
            list: task.list ? String(task.list) : ""
        };
    }

    const timer = {
        getActive: () => active && { ...active },
        isActive(task) { return Boolean(active && active.platform === task.platform && active.taskId === String(task.taskId)); },
        async restore() {
            active = await app.modules.storage.get(storageKey, null);
            app.emit("timer:changed", timer.getActive());
            return timer.getActive();
        },
        async start(task) {
            const clean = normalizeTask(task);
            if (active) {
                if (timer.isActive(clean)) return timer.getActive();
                if (app.config.timer?.stopPreviousOnStart === false) throw new Error("Es läuft bereits ein anderer Timer.");
                await timer.stop();
            }
            active = { ...clean, startedAt: new Date().toISOString() };
            await app.modules.storage.set(storageKey, active);
            app.emit("timer:changed", timer.getActive());
            return timer.getActive();
        },
        async stop() {
            if (!active) throw new Error("Es läuft kein Timer.");
            const endedAt = new Date().toISOString();
            const entry = { ...active, endedAt, durationSeconds: Math.max(0, Math.round((Date.parse(endedAt) - Date.parse(active.startedAt)) / 1000)) };
            await app.modules.backend.append(entry);
            active = null;
            await app.modules.storage.remove(storageKey);
            app.emit("timer:changed", null);
            app.emit("timer:saved", entry);
            return entry;
        }
    };

    app.register("timer", timer);
    app.ready(() => void timer.restore());
})(window);
