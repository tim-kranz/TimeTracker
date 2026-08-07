(function (global) {
    "use strict";
    const app = global.TaskTimeTracker;
    const taskButtonStyle = "margin-left:8px;padding:3px 7px;border:1px solid currentColor;border-radius:5px;background:transparent;cursor:pointer;font:inherit";
    const detailTitleSelectors = ['[data-testid="task-name"]', ".task_content"];

    function parseTaskIdFromPath(pathname) {
        if (typeof pathname !== "string") return null;

        try {
            const path = decodeURIComponent(pathname.split(/[?#]/, 1)[0]);
            return path.match(/^\/app\/task\/[^/]+-([a-z0-9]+)$/i)?.[1] || null;
        } catch {
            return null;
        }
    }

    function createTaskButton(task) {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.tttTask = JSON.stringify(task);
        button.style.cssText = taskButtonStyle;
        return button;
    }

    function projectName() {
        return document.title.replace(/ - Todoist$/, "");
    }

    function scanTaskList() {
        let inserted = false;
        document.querySelectorAll('[data-testid="task-item"]:not([data-ttt-ready])').forEach(item => {
            const id = item.dataset.id || item.getAttribute("data-task-id");
            const title = item.querySelector('[data-testid="task-name"], .task_content')?.textContent?.trim();
            if (!id || !title) return;
            item.append(createTaskButton({ platform: "Todoist", taskId: id, task: title, project: projectName() }));
            item.dataset.tttReady = "true";
            inserted = true;
        });
        if (inserted) app.modules.buttons.refresh();
    }

    function isVisible(element) {
        if (element.hidden || element.closest('[hidden], [aria-hidden="true"]')) return false;
        const style = global.getComputedStyle?.(element);
        return !style || (style.display !== "none" && style.visibility !== "hidden");
    }

    function scanTaskDetails() {
        const dialog = [...document.querySelectorAll('[data-testid="task-details-modal"]')].find(isVisible);
        if (!dialog) return;

        const taskId = parseTaskIdFromPath(global.location.pathname);
        const titleElement = detailTitleSelectors
            .map(selector => [...dialog.querySelectorAll(selector)].find(isVisible))
            .find(Boolean);
        const task = titleElement?.textContent?.trim() || dialog.getAttribute("aria-label")?.trim();
        if (!taskId || !task || !titleElement) return;

        const containers = [...dialog.querySelectorAll("[data-ttt-details-actions]")];
        const currentContainer = containers.shift();
        containers.forEach(container => container.remove());
        const currentButton = currentContainer?.querySelector("[data-ttt-task]");
        let currentTaskId = null;
        try {
            currentTaskId = JSON.parse(currentButton?.dataset.tttTask || "null")?.taskId || null;
        } catch {
            currentTaskId = null;
        }

        if (currentContainer && currentTaskId === taskId) return;
        currentContainer?.remove();

        const actions = document.createElement("div");
        actions.setAttribute("data-ttt-details-actions", "");
        actions.append(createTaskButton({ platform: "Todoist", taskId, task, project: projectName() }));
        titleElement.insertAdjacentElement("afterend", actions);
        app.modules.buttons.refresh();
    }

    function scan() {
        scanTaskList();
        scanTaskDetails();
    }

    app.ready(() => {
        scan();
        new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
    });
    app.register("todoist", { parseTaskIdFromPath, scan, scanTaskDetails, scanTaskList });
})(window);
