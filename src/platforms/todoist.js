(function (global) {
    "use strict";
    const app = global.TaskTimeTracker;

    function scan() {
        document.querySelectorAll('[data-testid="task-item"]:not([data-ttt-ready])').forEach(item => {
            const id = item.dataset.id || item.getAttribute("data-task-id");
            const title = item.querySelector('[data-testid="task-name"], .task_content')?.textContent?.trim();
            if (!id || !title) return;
            const button = document.createElement("button");
            button.type = "button";
            button.dataset.tttTask = JSON.stringify({ platform: "Todoist", taskId: id, task: title, project: document.title.replace(/ - Todoist$/, "") });
            button.style.cssText = "margin-left:8px;padding:3px 7px;border:1px solid currentColor;border-radius:5px;background:transparent;cursor:pointer;font:inherit";
            item.append(button); item.dataset.tttReady = "true";
        });
        app.modules.buttons.refresh();
    }
    app.ready(() => { scan(); new MutationObserver(scan).observe(document.body, { childList: true, subtree: true }); });
    app.register("todoist", { scan });
})(window);
