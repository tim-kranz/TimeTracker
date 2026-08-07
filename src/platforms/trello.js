(function (global) {
    "use strict";
    const app = global.TaskTimeTracker;

    function scan() {
        document.querySelectorAll('[data-testid="trello-card"]:not([data-ttt-ready]), .list-card:not([data-ttt-ready])').forEach(card => {
            const href = card.matches("a") ? card.href : card.querySelector('a[href*="/c/"]')?.href;
            const id = href?.match(/\/c\/([^/]+)/)?.[1];
            const title = card.querySelector('[data-testid="card-name"], .list-card-title')?.textContent?.trim();
            if (!id || !title) return;
            const list = card.closest('[data-testid="list"], .list')?.querySelector('[data-testid="list-name"], .list-header-name-assist')?.textContent?.trim() || "";
            const button = document.createElement("button");
            button.type = "button";
            button.dataset.tttTask = JSON.stringify({ platform: "Trello", taskId: id, task: title, board: document.title.replace(/ \| Trello$/, ""), list });
            button.style.cssText = "margin:4px;padding:3px 7px;border:1px solid currentColor;border-radius:5px;background:transparent;cursor:pointer;font:inherit";
            card.append(button); card.dataset.tttReady = "true";
        });
        app.modules.buttons.refresh();
    }
    app.ready(() => { scan(); new MutationObserver(scan).observe(document.body, { childList: true, subtree: true }); });
    app.register("trello", { scan });
})(window);
