// Aus https://docs.google.com/spreadsheets/d/DEINE_GOOGLE_SHEET_ID/edit
// wird nur der Teil zwischen /d/ und /edit eingetragen.
const SPREADSHEET_ID = "DEINE_GOOGLE_SHEET_ID";
const SHEET_NAME = "Zeiterfassung";

function doPost(e) {
    try {
        const body = JSON.parse(e.postData.contents);
        const expectedToken = PropertiesService.getScriptProperties().getProperty("API_TOKEN");
        if (!expectedToken || body.token !== expectedToken) return jsonResponse({ success: false, error: "unauthorized" });
        if (body.action !== "append") return jsonResponse({ success: false, error: "unsupported_action" });
        validateEntry(body.data);
        const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
        if (!sheet) throw new Error("Sheet nicht gefunden.");
        const data = body.data;
        sheet.appendRow([
            Utilities.getUuid(), new Date(), data.platform, data.taskId, data.task,
            data.project || "", data.board || "", data.list || "",
            data.startedAt, data.endedAt, Number(data.durationSeconds)
        ]);
        return jsonResponse({ success: true });
    } catch (error) {
        return jsonResponse({ success: false, error: error && error.message ? error.message : String(error) });
    }
}

function validateEntry(data) {
    if (!data || typeof data !== "object") throw new Error("Ungültige Daten.");
    ["platform", "taskId", "task", "startedAt", "endedAt", "durationSeconds"].forEach(key => {
        if (data[key] === undefined || data[key] === null || data[key] === "") throw new Error(`Feld fehlt: ${key}`);
    });
    if (!["Todoist", "Trello"].includes(data.platform)) throw new Error("Ungültige Plattform.");
    if (!Number.isFinite(Date.parse(data.startedAt)) || !Number.isFinite(Date.parse(data.endedAt))) throw new Error("Ungültiger Zeitpunkt.");
    const duration = Number(data.durationSeconds);
    if (!Number.isFinite(duration) || duration < 0 || duration > 86400) throw new Error("Ungültige Dauer.");
}

function jsonResponse(data) {
    return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
