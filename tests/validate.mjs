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
assert(!/\b(?:eval|Function)\s*\(/.test(loader), "Loader darf wegen der Seiten-CSP kein eval oder Function verwenden");
const requiredFiles = [...loader.matchAll(/^\/\/ @require\s+https:\/\/raw\.githubusercontent\.com\/tim-kranz\/TimeTracker\/main\/(.+?)(?:\?v=[^\s]+)?$/gm)].map(match => match[1]);
assert.deepEqual(requiredFiles, manifest.files, "@require-Reihenfolge muss dem Manifest entsprechen");
console.log(`${manifest.files.length + 2} JavaScript-Dateien und das Manifest sind gültig.`);
