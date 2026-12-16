import { productLinks } from "../src/ask/products.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { catalog } from "./catalog.mjs";
import { fullCatalog } from "./full-catalog.mjs";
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
  const codes = [...renderPage(resolveRoute("/battery-technology")).matchAll(/class="project-code">(PBT\d+)</g)].map(m => m[1]);
  assert.equal(codes.length, 7);
  assert.deepEqual(data.cases.match(/PBT\d+/g), codes);
  for (const code of codes) {
    const page = pages.find(p => p.type === "case" && p.item.projectCode === code);
    for (const field of [page.path, page.item.title, page.item.summary, page.item.story]) assert.ok(data.cases.includes(field));
  }
});

test("business scope is listed services only, with no form, HTML, images or unpublished details", () => {
  for (const {item,path} of pages.filter(p => p.type === "service")) {
    assert.ok(data.business.includes(path) && data.business.includes(item.description));
  }
  assert.doesNotMatch(Object.values(data).join("\n"), /<\/?[a-z]+\b[^>]*>|\.(?:webp|svg|png|pdf)\b|@|\/testing\/|PFM\d+|\/owner-insights|Supplier designation|mailto:|sk-proj-|formspree/i);
});

test("every public product citation links to the same record on the website", () => {
  const rows = catalog();
  const links = productLinks([...rows.map(r => r.ref), rows[0].ref, "JF-UNKNOWN-999"]);
  assert.deepEqual(links.map(({ ref, href }) => ({ ref, href })), rows.map(({ ref, href }) => ({ ref, href })));
});
