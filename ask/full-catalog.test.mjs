import { productLinks } from "../src/ask/products.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { catalog } from "./catalog.mjs";
import { fullCatalog } from "./full-catalog.mjs";
import { fullRequest } from "./full.mjs";
import { labConsumableCategories } from "../src/lab-consumables.js";
import { publicRoutes } from "../scripts/route-inventory.mjs";
import { resolveRoute } from "../src/routes.js";
import { renderPage } from "../src/render-page.js";
import { pouchMeasurements } from "../src/pouch-measurements.js";

const rows = catalog();
const data = fullCatalog(rows);
const pages = publicRoutes.map(path => resolveRoute(path));

test("every public grade has its full table, canonical source and product identity", () => {
  const ids = new Set();
  for (const page of pages.filter(p => ["product","battery-group"].includes(p.type))) {
    for (const [,ref] of renderPage(page).matchAll(/id="(JF-[A-Z]+-\d+)"/g)) ids.add(ref);
  }
  assert.equal(ids.size, 112);
  assert.equal(rows.flatMap(r => r.specs).length, 265);
  const records = data.catalog.split("\n\n").filter(text => text.startsWith("JF-"));
  assert.deepEqual(new Set(records.map(r => r.split(" ")[0])), ids);
  assert.equal(records.length, rows.length);
  for (const row of rows) {
    const text = records.find(r => r.startsWith(row.ref+" | "));
    for (const field of [row.name,row.product,row.model,"https://jaford.com"+row.href,...row.specs.map(s => s.join(" | "))]) {
      assert.ok(text.includes(field), row.ref+" missing "+field);
    }
  }
  assert.match(data.catalog, /P2 — 7.5 × 5.4 cm, double-sided/);
  assert.match(data.catalog, /Separator selection depends on cell chemistry/);
  assert.match(data.catalog, /Anode Sheets[\s\S]*\/services\/electrode-processing\//);
  assert.throws(() => fullCatalog(rows.slice(1)), /Missing public grade/);
  assert.throws(() => fullCatalog(rows.map(r => ({...r, specs:[]}))), /Incomplete public specification/);
});

test("sample evidence and complete public case narratives remain distinct from SKU specs", () => {
  const samples = data.catalog.split("\n\n").find(r => r.includes("#pouch-performance"));
  assert.doesNotMatch(samples, /JF-/);
  for (const test of pouchMeasurements) assert.ok(samples.includes(test.join(" | ")));
  const codes = [];
  for (const [route,prefix,count] of [["/battery-technology","PBT",7],["/functional-materials","PFM",3]]) {
    const visible = [...renderPage(resolveRoute(route)).matchAll(/class="project-code">(P[A-Z]+\d+)</g)].map(m => m[1]);
    assert.equal(visible.length, count);
    assert.ok(visible.every(code => code.startsWith(prefix)));
    codes.push(...visible);
  }
  assert.deepEqual(data.cases.match(/^P[A-Z]+\d+(?= \|)/gm).sort(), codes.sort());
  assert.equal(data.cases.split("\n\n").length, codes.length);
  for (const code of codes) {
    const page = pages.find(p => p.type === "case" && p.item.projectCode === code);
    for (const field of [page.path, page.item.title, page.item.summary, page.item.story]) assert.ok(data.cases.includes(field));
  }
});

test("public services, characterization instruments and lab categories exclude hidden listings and private details", () => {
  const instruments = pages.filter(p => p.type === "instrument" && p.area.id === "characterization");
  assert.equal(instruments.length, 27);
  for (const {item,path} of instruments) {
    assert.ok(data.business.includes(item.name) && data.business.includes(path));
  }
  const labPage = renderPage(resolveRoute("/lab-consumables"));
  assert.equal(labConsumableCategories.length, 20);
  for (const {name,id} of labConsumableCategories) {
    assert.ok(labPage.includes('id="'+id+'"') && data.business.includes(name));
  }
  for (const {item,path} of pages.filter(p => p.type === "service")) {
    assert.ok(data.business.includes(path) && data.business.includes(item.description));
  }
  assert.doesNotMatch(Object.values(data).join("\n"), /<\/?[a-z]+\b[^>]*>|\.(?:webp|svg|png|pdf)\b|@|\/testing\/|CHI660D|\/owner-insights|Supplier designation|mailto:|sk-proj-|formspree/i);
});

test("instructions bound company claims and sourcing examples without changing the question", () => {
  const question = "Can you help source research materials in a small quantity?";
  const {instructions,input} = fullRequest(data, [], question);
  assert.deepEqual(input, [{role:"user",content:question}]);
  assert.match(instructions, /Never infer headcount, team backgrounds, customer identities or project outcomes/);
  assert.match(instructions, /cannot confirm it and give the team email/);
  assert.match(instructions, /Never guarantee small quantities, a minimum order, acceptance of a custom project/);
  assert.match(instructions, /info@jaford\.com/);
});

test("every public product citation links to the same record on the website", () => {
  const rows = catalog();
  const links = productLinks([...rows.map(r => r.ref), rows[0].ref, "JF-UNKNOWN-999"]);
  assert.deepEqual(links.map(({ ref, href }) => ({ ref, href })), rows.map(({ ref, href }) => ({ ref, href })));
});
