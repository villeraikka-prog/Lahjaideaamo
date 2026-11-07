import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../tyokalut/ilmaiskierroslaskuri/index.html", import.meta.url), "utf8");
const source = readFileSync(new URL("../tyokalut/ilmaiskierroslaskuri/calculator.js", import.meta.url), "utf8");
const window = {};
vm.runInNewContext(source, { window, document: { querySelector: () => null }, Intl, Number, String, Math });
const calculate = window.FreeSpinsCalculator.calculate;

const complete = calculate({ spins: "20", spinValue: "0.5", wageringBase: "20", multiplier: "10", maxWin: "50", name: "Esimerkkitarjous" });
assert.deepEqual({ nominalValue: complete.nominalValue, wageringRequirement: complete.wageringRequirement, maxWin: complete.maxWin }, { nominalValue: 10, wageringRequirement: 200, maxWin: 50 });
assert.equal(complete.errors.length, 0);

const unknown = calculate({ spins: "", spinValue: "", wageringBase: "", multiplier: "", maxWin: "", name: "" });
assert.equal(unknown.nominalValue, null);
assert.equal(unknown.wageringRequirement, null);
assert.equal(unknown.errors.length, 0);

const incompletePair = calculate({ spins: "20", spinValue: "", wageringBase: "10", multiplier: "", maxWin: "", name: "" });
assert.ok(incompletePair.errors.some((message) => message.includes("sekä kierrosmäärä")));
assert.ok(incompletePair.errors.some((message) => message.includes("sekä kierrätyksen")));

const invalid = calculate({ spins: "2.5", spinValue: "-0.5", wageringBase: "10", multiplier: "2", maxWin: "", name: "" });
assert.ok(invalid.errors.some((message) => message.includes("kokonaisluku")));
assert.ok(invalid.errors.some((message) => message.includes("negatiivinen")));

for (const [label, target] of [
  ["form", "data-free-spins-calculator"],
  ["nominal formula", "kierrosten määrä × yhden kierroksen ilmoitettu arvo"],
  ["wagering formula", "ehdoissa määritelty laskentapohja × kierrätyskerroin"],
  ["homepage comparison", "/#ilmaiskierrokset"],
  ["wagering guide", "/artikkelit/mita-tarkoittaa-kierratysvaatimus/"]
]) {
  assert.ok(html.includes(target), `Calculator page is missing ${label}`);
}
assert.match(html, /ei ole ennuste voitoista/);
assert.match(html, /kuvitteellisia/);
console.log("Free-spins calculator validation passed: arithmetic, optional fields, partial-input errors, and non-predictive copy.");
