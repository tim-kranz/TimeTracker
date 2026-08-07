(function (global) {
    "use strict";
    const app = global.TaskTimeTracker;
    let widget;

    function render() {
        const active = app.modules.timer.getActive();
        if (!active) { if (widget) widget.hidden = true; return; }
        if (!widget) {
            widget = document.createElement("aside");
            widget.id = "task-time-tracker-widget";
            Object.assign(widget.style, { position: "fixed", right: "16px", bottom: "16px", zIndex: "2147483647", padding: "10px 14px", borderRadius: "8px", background: "#202124", color: "white", font: "13px system-ui", boxShadow: "0 4px 16px #0005" });
            document.body.append(widget);
        }
        widget.hidden = false;
        const seconds = Math.max(0, Math.floor((Date.now() - Date.parse(active.startedAt)) / 1000));
        const time = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(value => String(value).padStart(2, "0")).join(":");
        widget.textContent = `⏱ ${time} · ${active.task}`;
    }
    app.on("timer:changed", render);
    app.ready(() => { render(); global.setInterval(render, 1000); });
    app.register("timerWidget", { render });
})(window);
