import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../tyokalut/ilmaiskierroslaskuri/index.html", import.meta.url), "utf8");
const source = readFileSync(new URL("../tyokalut/ilmaiskierroslaskuri/calculator.js", import.meta.url), "utf8");
const window = {};
vm.runInNewContext(source, { window, document: { querySelector: () => null }, Intl, Number, String, Math });
const calculate = window.FreeSpinsCalculator.calculate;

const complete = calculate({ spins: "20", spinValue: "0.5", wageringMode: "spin-winnings", spinWinnings: "20", multiplier: "10", maxWin: "50", name: "Esimerkkitarjous" });
assert.deepEqual({ nominalValue: complete.nominalValue, wageringRequirement: complete.wageringRequirement, maxWin: complete.maxWin }, { nominalValue: 10, wageringRequirement: 200, maxWin: 50 });
assert.equal(complete.errors.length, 0);

const unknown = calculate({});
assert.equal(unknown.nominalValue, null);
assert.equal(unknown.wageringRequirement, null);
assert.equal(unknown.errors.length, 0);

const incompletePair = calculate({ spins: "20", spinValue: "", wageringMode: "bonus", bonusAmount: "10", multiplier: "" });
assert.ok(incompletePair.errors.some((message) => message.includes("sekä kierrosmäärä")));
assert.ok(incompletePair.errors.some((message) => message.includes("Anna kierrätyskerroin")));

const invalid = calculate({ spins: "2.5", spinValue: "-0.5", wageringMode: "bonus", bonusAmount: "10", multiplier: "2" });
assert.ok(invalid.errors.some((message) => message.includes("kokonaisluku")));
assert.ok(invalid.errors.some((message) => message.includes("negatiivinen")));

// Different bases must remain independent of the optional nominal spin value.
const comparison = [
  calculate({ wageringMode: "bonus", bonusAmount: "100", multiplier: "35" }),
  calculate({ wageringMode: "deposit-bonus", depositAmount: "100", bonusAmount: "100", multiplier: "35" }),
  calculate({ wageringMode: "spin-winnings", spinWinnings: "5", multiplier: "20", spins: "100", spinValue: "0.10" })
];
assert.deepEqual(comparison.map((result) => result.wageringRequirement), [3500, 7000, 100]);
assert.deepEqual(comparison.map((result) => result.wageringBase), [100, 200, 5]);
assert.ok(comparison.every((result) => result.errors.length === 0));
assert.equal(comparison[2].nominalValue, 10);

for (const values of [
  { wageringMode: "bonus", multiplier: "35" },
  { wageringMode: "deposit-bonus", bonusAmount: "100", multiplier: "35" },
  { wageringMode: "deposit-bonus", depositAmount: "100", multiplier: "35" },
  { wageringMode: "spin-winnings", multiplier: "20" },
  { wageringMode: "bonus", bonusAmount: "100" },
  { multiplier: "35" },
  { wageringMode: "other", bonusAmount: "100", multiplier: "35" },
  { wageringMode: "toString", multiplier: "35" },
  { wageringMode: "__proto__", multiplier: "35" },
  { wageringMode: "bonus", bonusAmount: "-1", multiplier: "35" },
  { wageringMode: "bonus", bonusAmount: "NaN", multiplier: "35" },
  { wageringMode: "bonus", bonusAmount: "Infinity", multiplier: "35" },
  { wageringMode: "bonus", bonusAmount: "100", multiplier: "-35" },
  { wageringMode: "bonus", bonusAmount: "100", multiplier: "Infinity" },
  { wageringMode: "bonus", bonusAmount: "1e20", multiplier: "35" },
  { wageringMode: "deposit-bonus", depositAmount: "1e308", bonusAmount: "1e308", multiplier: "35" },
  { spins: "100", spinValue: "1e20" },
  { spins: "10", spinValue: "0" },
  { maxWin: "-50" }
]) {
  const result = calculate(values);
  assert.ok(result.errors.length > 0, `Invalid or incomplete values accepted: ${JSON.stringify(values)}`);
  assert.equal(result.wageringRequirement, null);
}
for (const mode of ["bonus", "deposit-bonus", "spin-winnings"]) {
  const zero = calculate({ wageringMode: mode, bonusAmount: "0", depositAmount: "0", spinWinnings: "0", multiplier: "0", maxWin: "0" });
  assert.equal(zero.errors.length, 0);
  assert.equal(zero.wageringRequirement, 0);
  assert.equal(zero.maxWin, 0);
}
const ignored = calculate({ wageringMode: "bonus", bonusAmount: "100", depositAmount: "9999", spinWinnings: "-1", multiplier: "35" });
assert.equal(ignored.errors.length, 0, "Inactive inputs must not affect the chosen base");
assert.equal(ignored.wageringRequirement, 3500);
assert.equal(calculate({ wageringMode: "deposit-bonus", bonusAmount: "0.1", depositAmount: "0.2", multiplier: "35" }).wageringRequirement, 10.5);
assert.equal(calculate({ spins: "3", spinValue: "0.1" }).nominalValue, 0.3);

assert.equal((html.match(/<fieldset\b/g) || []).length, 3, "Keep three offer slots");
assert.equal((html.match(/<select name="wageringMode">/g) || []).length, 3);
for (const mode of ["bonus", "deposit-bonus", "spin-winnings"]) assert.equal((html.match(new RegExp(`<option value="${mode}">`, "g")) || []).length, 3);
assert.equal((html.match(/data-calculator-example=/g) || []).length, 2);
assert.match(html, /100 € × 35 = 3 500 €/);
assert.match(html, /\(100 € \+ 100 €\) × 35 = 7 000 €/);
assert.match(html, /<title>Kierrätysvaatimuslaskuri – laske bonuksen kierrätys \| Kasinotarjoukset<\/title>/);
assert.match(html, /<h1>Kierrätysvaatimus<wbr>laskuri<\/h1>/);
assert.match(html, /rel="canonical" href="https:\/\/ilmaiskierrokset.pages.dev\/tyokalut\/ilmaiskierroslaskuri\/"/);
assert.doesNotMatch(html, /name="wageringBase"/);
for (const page of ["ilmaiskierrokset", "kasinobonukset", "artikkelit/mita-tarkoittaa-kierratysvaatimus"]) {
  const linked = readFileSync(new URL(`../${page}/index.html`, import.meta.url), "utf8");
  assert.match(linked, /<a href="\/tyokalut\/ilmaiskierroslaskuri\/">kierrätysvaatimuslaskuri(?:ssa|lla)<\/a>/, `${page}: descriptive contextual calculator link required`);
}

for (const [label, target] of [
  ["form", "data-free-spins-calculator"],
  ["nominal formula", "kierrosten määrä × yhden kierroksen ilmoitettu arvo"],
  ["wagering formula", "ehdoissa määritelty laskentapohja × kierrätyskerroin"],
  ["free-spins hub", "/ilmaiskierrokset/"],
  ["wagering guide", "/artikkelit/mita-tarkoittaa-kierratysvaatimus/"]
]) {
  assert.ok(html.includes(target), `Calculator page is missing ${label}`);
}
assert.match(html, /ei ole ennuste voitoista/);
assert.match(html, /kuvitteellisia/);
console.log("Calculator validation passed: three wagering bases, independent three-offer comparison, presets, optional nominal value, zero/missing/invalid inputs, SEO and contextual links.");
