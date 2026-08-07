(function (global) {
    "use strict";
    const app = global.TaskTimeTracker;
    const selector = "[data-ttt-task]";

    function refresh() {
        document.querySelectorAll(selector).forEach(button => {
            const task = JSON.parse(button.dataset.tttTask);
            const running = app.modules.timer.isActive(task);
            button.textContent = running ? "■ Zeit stoppen" : "▶ Zeit starten";
            button.dataset.running = String(running);
        });
    }

    document.addEventListener("click", async event => {
        const button = event.target.closest(selector);
        if (!button) return;
        event.preventDefault();
        button.disabled = true;
        try {
            const task = JSON.parse(button.dataset.tttTask);
            if (app.modules.timer.isActive(task)) await app.modules.timer.stop();
            else await app.modules.timer.start(task);
        } catch (error) {
            global.alert(`[Task Time Tracker] ${error.message}`);
        } finally {
            button.disabled = false;
            refresh();
        }
    });
    app.on("timer:changed", refresh);
    app.register("buttons", { refresh });
})(window);
