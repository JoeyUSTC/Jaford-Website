// Build-time only. Select public display fields explicitly; never serialize a page,
// source registry, order, form or private capability record into the model input.
import { publicRoutes } from "../scripts/route-inventory.mjs";
import { resolveRoute } from "../src/routes.js";
import { renderPage } from "../src/render-page.js";
import { sectionEntries } from "../src/battery-records.js";
import { labConsumableCategories } from "../src/lab-consumables.js";
import { canonicalURL, origin } from "../src/seo.js";

const entities = {amp:"&", quot:'"', lt:"<", gt:">", "#39":"'"};
const plain = text => text.replace(/&(amp|quot|lt|gt|#39);/g, (_,key) => entities[key]);
const lines = (...values) => values.filter(Boolean).join("\n");

// Include public plot descriptions and conditions, never images, axis ticks or
// inferred numerical results. A family plot may appear under just one grade.
function measurements(html) {
  const labels = [];
  for (const [,figure] of html.matchAll(/<figure class="material-plot">([\s\S]*?)<\/figure>/g)) {
    const alt = figure.match(/alt="([^"]*)"/)?.[1];
    const caption = figure.match(/<figcaption>([^<]+)/)?.[1];
    const scope = html.includes('class="family-spec-evidence"') ? "Family example only" : "Plot";
    if (alt || caption) labels.push([scope, alt && plain(alt), caption && plain(caption)].filter(Boolean).join(" | "));
  }
  return labels.join("\n");
}

function samples(html, url) {
  const block = html.match(/id="pouch-performance">([\s\S]*?)<\/details>/)?.[1];
  if (!block) return "";
  const tests = Array.from(block.matchAll(/<th scope="row">([^<]+)<\/th><td>([^<]+)<\/td><td>([^<]+)<\/td>/g),
    ([,test,conditions,result]) => [test,conditions,result].map(plain).join(" | "));
  if (!tests.length || tests.length !== block.match(/<th scope="row">/g)?.length)
    throw Error("Check public pouch test format");
  return lines("Supplier-reported pouch full-cell samples only. No specific SKU assigned.",
    url+"#pouch-performance", "Test | Conditions | Result", ...tests, measurements(block));
}

export function fullCatalog(rows) {
  const pages = publicRoutes.map(path => resolveRoute(path));
  const battery = pages.find(page => page.path === "/battery-technology");
  const casePrefixes = pages.filter(p => p.type === "technology" && p.area.casePrefix)
    .map(p => p.area.casePrefix);
  const sections = new Map();
  const catalog = [lines(battery.area.name, canonicalURL(battery), battery.description)];
  const cases = [];
  const business = [];
  const published = new Map();
  const byRef = new Map(rows.map(row => [row.ref,row]));

  for (const page of pages) {
    const {type, item, area, description} = page;
    const url = canonicalURL(page);
    if (type === "home") business.push(lines("JAFORD · Singapore", url, description));
    if (type === "products") business.push(lines("Availability and lead time are confirmed by quotation.", url));
    if (type === "technology" && page !== battery) {
      const categories = area.id === "lab-consumables" ? labConsumableCategories.map(c => c.name) : [];
      business.push(lines(area.name, url, description, ...categories));
    }
    if (type === "instrument" && area.id === "characterization")
      business.push(lines(area.name+" | "+item.name, url));
    if (type === "service") business.push(lines(item.name, url, item.introduction, item.description, item.story));
    if (type === "case" && casePrefixes.some(prefix => item.projectCode?.startsWith(prefix)))
      cases.push(lines(item.projectCode+" | "+item.title, url, item.summary, item.story));

    if (!["battery-group","product"].includes(type) || area.id !== battery.area.id) continue;
    const html = renderPage(page);
    catalog.push(lines(item.name, url, description));
    for (const section of item.sections || []) {
      const entries = sectionEntries(section);
      if (!entries.length) {
        const service = pages.find(p => p.type === "service" && p.item.id === section.service);
        catalog.push(lines(section.name, url+"#"+section.id, section.selectionNote,
          service && service.item.name+" | "+canonicalURL(service)));
      }
      for (const {ref} of entries) sections.set(ref, item.name+" / "+section.name);
    }
    const pouch = samples(html, url);
    if (pouch) catalog.push(pouch);
    for (const [,ref,body] of html.matchAll(/class="material-grade" id="(JF-[A-Z]+-\d+)"([\s\S]*?)<\/li>/g)) {
      const row = byRef.get(ref);
      if (!row) throw Error("Missing public grade "+ref);
      const data = published.get(ref) || {aliases:[]};
      const name = plain(body.match(/class="grade-name">([^<]+)</)[1]);
      if (name !== row.name) data.aliases.push(name+" | "+url+"#"+ref);
      if (origin+row.href === url+"#"+ref) {
        if (name !== row.name || (body.match(/<th scope="row">/g) || []).length !== row.specs.length)
          throw Error("Incomplete public specification "+ref);
        data.group = sections.get(ref) || item.name;
        data.plots = measurements(body);
      }
      published.set(ref, data);
    }
  }
  if (!cases.length || !rows.length || rows.length !== published.size) throw Error("Check public catalog coverage");
  for (const {ref,name,product,model,href,specs} of rows) {
    const data = published.get(ref);
    if (!data?.group) throw Error("Missing public source "+ref);
    catalog.push(lines([ref,name,product !== name && product,model && "Model "+model].filter(Boolean).join(" | "),
      data.group, origin+href, ...data.aliases, ...specs.map(([key,value]) => key+" | "+value), data.plots));
  }
  return {catalog:catalog.join("\n\n"), cases:cases.join("\n\n"), business:business.join("\n\n")};
}
