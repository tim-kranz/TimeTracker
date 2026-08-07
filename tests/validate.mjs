import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const manifest = JSON.parse(await readFile("manifest.json", "utf8"));
assert.equal(manifest.version, "1.0.0");
assert.equal(new Set(manifest.files).size, manifest.files.length, "Manifest enthält Duplikate");

for (const file of [...manifest.files, "loader.example.user.js", "docs/google-apps-script.example.js"]) {
    const source = await readFile(file, "utf8");
    assert.doesNotThrow(() => new vm.Script(source, { filename: file }), `${file} enthält ungültiges JavaScript`);
}

const published = await Promise.all(manifest.files.map(file => readFile(file, "utf8")));
assert(!published.some(source => source.includes("DEIN-SEHR-LANGER-ZUFAELLIGER-TOKEN")), "Token-Platzhalter darf nur im lokalen Loader stehen");

const loader = await readFile("loader.example.user.js", "utf8");
assert(!/\b(?:eval|Function)\s*\(/.test(loader), "Loader darf wegen der Seiten-CSP keinen Code dynamisch auswerten");
const requiredFiles = [...loader.matchAll(/^\/\/ @require\s+https:\/\/raw\.githubusercontent\.com\/tim-kranz\/TimeTracker\/main\/(.+)$/gm)]
    .map(match => match[1]);
assert.deepEqual(requiredFiles, manifest.files, "@require-Reihenfolge muss dem Manifest entsprechen");

class FixtureElement {
    constructor(tagName = "div") {
        this.tagName = tagName.toUpperCase();
        this.children = [];
        this.parentElement = null;
        this.attributes = new Map();
        this.dataset = {};
        this.style = {};
        this.textContent = "";
        this.hidden = false;
    }

    setAttribute(name, value) {
        this.attributes.set(name, String(value));
        if (name.startsWith("data-")) {
            const property = name.slice(5).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
            this.dataset[property] = String(value);
        }
    }

    getAttribute(name) { return this.attributes.get(name) ?? null; }
    append(child) { child.parentElement = this; this.children.push(child); }
    remove() {
        if (!this.parentElement) return;
        this.parentElement.children = this.parentElement.children.filter(child => child !== this);
        this.parentElement = null;
    }
    insertAdjacentElement(position, child) {
        assert.equal(position, "afterend");
        const index = this.parentElement.children.indexOf(this);
        child.parentElement = this.parentElement;
        this.parentElement.children.splice(index + 1, 0, child);
    }
    matches(selector) {
        if (selector === ".task_content") return this.attributes.get("class")?.split(/\s+/).includes("task_content") || false;
        const attribute = selector.match(/^\[([^=\]]+)(?:="([^"]*)")?\]$/);
        if (!attribute) return false;
        const property = attribute[1].startsWith("data-")
            ? attribute[1].slice(5).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())
            : null;
        const value = this.attributes.get(attribute[1]) ?? (property ? this.dataset[property] : undefined);
        return value !== undefined && (attribute[2] === undefined || value === attribute[2]);
    }
    querySelectorAll(selector) {
        const result = [];
        for (const child of this.children) {
            if (child.matches(selector)) result.push(child);
            result.push(...child.querySelectorAll(selector));
        }
        return result;
    }
    querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
    closest(selector) {
        const selectors = selector.split(/,\s*/);
        for (let element = this; element; element = element.parentElement) {
            if (selectors.some(candidate => element.matches(candidate))) return element;
        }
        return null;
    }
}

const todoistSource = await readFile("src/platforms/todoist.js", "utf8");
const modal = new FixtureElement();
modal.setAttribute("data-testid", "task-details-modal");
modal.setAttribute("aria-label", "Fallback-Titel");
const title = new FixtureElement();
title.setAttribute("class", "task_content");
title.textContent = "Barcelona-Planung";
modal.append(title);
const unrelatedLink = new FixtureElement("a");
unrelatedLink.setAttribute("href", "/app/task/fremde-aufgabe-WRONG123");
modal.append(unrelatedLink);
const body = new FixtureElement("body");
body.append(modal);
const documentFixture = {
    body,
    title: "Urlaub - Todoist",
    readyState: "complete",
    createElement: tagName => new FixtureElement(tagName),
    querySelector: selector => body.matches(selector) ? body : body.querySelector(selector),
    querySelectorAll: selector => selector.includes("task-item") ? [] : body.querySelectorAll(selector)
};
let refreshCount = 0;
const todoistWindow = {
    document: documentFixture,
    location: { pathname: "/app/task/barcelona-planung-6h6fWc586WfCM4cW" },
    getComputedStyle: () => ({ display: "block", visibility: "visible" }),
    TaskTimeTracker: {
        modules: { buttons: { refresh: () => {
            refreshCount += 1;
            documentFixture.querySelectorAll("[data-ttt-task]").forEach(button => { button.textContent = "▶ Zeit starten"; });
        } } },
        ready: callback => callback(),
        register(name, module) { this.modules[name] = module; }
    }
};
const todoistContext = {
    window: todoistWindow,
    document: documentFixture,
    MutationObserver: class { observe() {} }
};
new vm.Script(todoistSource, { filename: "src/platforms/todoist.js" }).runInNewContext(todoistContext);
const todoist = todoistWindow.TaskTimeTracker.modules.todoist;

assert.equal(todoist.parseTaskIdFromPath("/app/task/barcelona-planung-6h6fWc586WfCM4cW"), "6h6fWc586WfCM4cW");
assert.equal(todoist.parseTaskIdFromPath("/app/task/ein-sehr-langer-slug-AbC123?from=search"), "AbC123");
assert.equal(todoist.parseTaskIdFromPath("/app/task/ein%20slug-a1B2"), "a1B2");
for (const path of ["/app/tasks/foo-AbC123", "/app/task/ohneid", "/app/task/foo-id_1", "/app/task/foo-id/extra", "/app/task/foo-%ZZ"]) {
    assert.equal(todoist.parseTaskIdFromPath(path), null, `${path} darf keine Todoist-Task-ID ergeben`);
}

let detailsButtons = modal.querySelectorAll("[data-ttt-task]");
assert.equal(detailsButtons.length, 1, "Der Detail-Scan muss genau einen Button einfügen");
assert.deepEqual(JSON.parse(detailsButtons[0].dataset.tttTask), {
    platform: "Todoist",
    taskId: "6h6fWc586WfCM4cW",
    task: "Barcelona-Planung",
    project: "Urlaub"
});
assert.equal(refreshCount, 1);

todoist.scanTaskDetails();
assert.equal(modal.querySelectorAll("[data-ttt-task]").length, 1, "Wiederholte Scans dürfen keinen zweiten Button einfügen");
assert.equal(refreshCount, 1, "Ein unveränderter Dialog muss nicht erneut aktualisiert werden");

todoistWindow.location.pathname = "/app/task/andere-aufgabe-NewTask99";
todoist.scanTaskDetails();
detailsButtons = modal.querySelectorAll("[data-ttt-task]");
assert.equal(detailsButtons.length, 1, "Beim Aufgabenwechsel muss der alte Button ersetzt werden");
assert.equal(JSON.parse(detailsButtons[0].dataset.tttTask).taskId, "NewTask99");
assert.equal(refreshCount, 2);

modal.remove();
const hiddenModal = new FixtureElement();
hiddenModal.setAttribute("data-testid", "task-details-modal");
hiddenModal.setAttribute("aria-hidden", "true");
const hiddenTitle = new FixtureElement();
hiddenTitle.setAttribute("data-testid", "task-name");
hiddenTitle.textContent = "Verdeckte Aufgabe";
hiddenModal.append(hiddenTitle);
body.append(hiddenModal);

const currentModal = new FixtureElement();
currentModal.setAttribute("data-testid", "task-details-modal");
const currentTitle = new FixtureElement();
currentTitle.setAttribute("data-testid", "task-name");
currentTitle.textContent = "Aktueller Todoist-Titel";
currentModal.append(currentTitle);
const description = new FixtureElement();
description.setAttribute("data-testid", "task-description");
description.setAttribute("class", "task_content");
description.textContent = "Dieser Beschreibungstext darf nicht als Titel verwendet werden";
currentModal.append(description);
body.append(currentModal);

todoistWindow.location.pathname = "/app/task/aktueller-todoist-titel-Current123";
todoist.scanTaskDetails();
const actionContainers = currentModal.querySelectorAll("[data-ttt-details-actions]");
assert.equal(actionContainers.length, 1, "Der aktuelle data-testid-Titel muss genau einen Aktionscontainer erhalten");
assert.equal(currentModal.children[currentModal.children.indexOf(currentTitle) + 1], actionContainers[0], "Der Aktionscontainer muss direkt nach dem Titel stehen");
const currentButtons = actionContainers[0].querySelectorAll("[data-ttt-task]");
assert.equal(currentButtons.length, 1, "Der Aktionscontainer muss genau eine Start-Schaltfläche enthalten");
assert.equal(currentButtons[0].textContent, "▶ Zeit starten");
assert.equal(JSON.parse(currentButtons[0].dataset.tttTask).task, "Aktueller Todoist-Titel");
assert.equal(hiddenModal.querySelectorAll("[data-ttt-details-actions]").length, 0, "Ein verdeckter Dialog darf keine Aktionen erhalten");
console.log(`${manifest.files.length + 2} JavaScript-Dateien und das Manifest sind gültig.`);
