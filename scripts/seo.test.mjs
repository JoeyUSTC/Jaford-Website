import { hasQuantity } from "../src/product-evidence.js";
import { materialCollections } from "../src/research-materials.js";
import { electrodeFigures } from "../src/sodium-electrode-grades.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { resolveRoute } from "../src/routes.js";
import { publicRoutes, compatibilityRoutes } from "./route-inventory.mjs";
import { renderPage } from "../src/render-page.js";
import { escapeHtml } from "../src/pages.js";
import { canonicalURL } from "../src/seo.js";
import { batteryGroupPath, categorySlugs, movedPaths } from "../src/url-paths.js";
import { characterizationServiceIds, isAreaListed, testingServiceIds } from "../src/visibility.js";
import { productCollections, products } from "../src/catalog.js";
import { optionsFor } from "../src/specifications.js";
import { fuelCellProducts } from "../src/fuel-cell-products.js";
import { batteryGroups } from "../src/battery-directory.js";
import { optionReference } from "../src/battery-records.js";
import { batteryGradePhoto, batteryProductPhoto, isBatteryProduct } from "../src/battery-product-media.js";
import { contactEmail } from "../src/contact-presence.js";
import { hardCarbonOptions } from "../src/hard-carbon-options.js";
import { materialFigures } from "../src/material-figures.js";
import { instrumentImages } from "../src/instrument-images.js";
import { instrumentDirectory, instrumentPath } from "../src/instrument-directory.js";

const output = resolve(process.env.SEO_BUILD_DIR || "dist");
const read = route => readFileSync(resolve(output, route.slice(1), "index.html"),"utf8");
const hrefs = (html, route) => [...html.matchAll(/\bhref="([^"]+)"/g)].map(([, href]) => {
  const url = new URL(href.replace(/&amp;/g, "&"), `https://jaford.com${route}`);
  return url.pathname + url.hash;
});

test("site icons resolve from homepage and nested pages", () => {
  for (const [route, prefix] of [["/", "./"], ["/characterization", "../"], [instrumentPath("C01"), "../../"]]) {
    const html = read(route);
    assert.ok(html.includes(`rel="icon" type="image/x-icon" sizes="16x16 32x32" href="${prefix}brand/jaford-tab-v2.ico"`), route);
    assert.ok(html.includes(`rel="icon" type="image/png" sizes="32x32" href="${prefix}brand/jaford-tab-v2.png"`), route);
    assert.ok(html.includes(`rel="apple-touch-icon" sizes="180x180" href="${prefix}brand/jaford-touch-v2.png"`), route);
    assert.match(html, /property="og:image" content="https:\/\/jaford\.com\/brand\/jaford-preview-v2\.png"/);
    assert.match(html, /name="twitter:image" content="https:\/\/jaford\.com\/brand\/jaford-preview-v2\.png"/);
    const structuredData = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    const organization = structuredData["@graph"].find(entry => entry["@type"] === "Organization");
    assert.equal(organization.logo.url, "https://jaford.com/brand/jaford-preview-v2.png", route);
  }
  for (const [path, size] of [["brand/jaford-tab-v2.png", 32], ["brand/jaford-touch-v2.png", 180], ["brand/jaford-preview-v2.png", 256]]) {
    const png = readFileSync(resolve(output, path));
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [size, size], path);
  }
  const ico = readFileSync(resolve(output, "brand/jaford-tab-v2.ico"));
  assert.deepEqual(readFileSync(resolve(output, "brand/jaford-brand.png")),
    readFileSync(resolve(output, "brand/jaford-preview-v2.png")), "earliest favicon URL");
  assert.equal(ico.readUInt16LE(2), 1);
  assert.equal(ico.readUInt16LE(4), 2);
  const dimensions = [6, 22].map(offset => `${ico[offset]}x${ico[offset + 1]}`).sort();
  assert.deepEqual(dimensions, ["16x16", "32x32"]);
});

// Read the emitted HTML from its real route. A root-relative catalog path or
// a detail path missing "../" can work in one build and fail at a nested URL.
function checkLocalInstrumentImage(tag, id, pageURL, detail) {
  const {variants} = instrumentImages[id];
  const origin = new URL(pageURL).origin;
  const approved = new Map(variants.map(file => [new URL(file.src, origin).href, file]));
  const attribute = key => tag.match(new RegExp(`\\s${key}="([^"]+)"`))?.[1];
  const resolveAsset = path => {
    assert.match(path || "", /^\.{1,2}\//, `${pageURL}: relative instrument asset`);
    return new URL(path, pageURL).href;
  };
  const fallback = approved.get(resolveAsset(attribute("src")));
  assert.ok(fallback, `${pageURL}: approved instrument ${id}`);
  assert.equal(Number(attribute("width")), fallback.width, pageURL);
  assert.equal(Number(attribute("height")), fallback.height, pageURL);
  assert.equal(attribute("loading"), detail ? "eager" : "lazy", pageURL);
  assert.equal(attribute("decoding"), "async", pageURL);
  if (detail) assert.equal(attribute("fetchpriority"), "high", pageURL);
  else assert.notEqual(attribute("fetchpriority"), "high", pageURL);

  // Small source photos may only have a single native-resolution rendition.
  const srcset = attribute("srcset");
  if (variants.length > 1) assert.ok(srcset && attribute("sizes"), pageURL);
  if (srcset) {
    const described = srcset.split(",").map(entry => {
      const [path, width] = entry.trim().split(/\s+/);
      const file = approved.get(resolveAsset(path));
      assert.ok(file, `${pageURL}: unexpected ${id} candidate ${path}`);
      assert.equal(width, `${file.width}w`, pageURL);
      return file.src;
    });
    assert.deepEqual(described.sort(), variants.map(file => file.src).sort(), pageURL);
  }
}

test("every reviewed instrument photo has distinct local WebP renditions", () => {
  assert.deepEqual(Object.keys(instrumentImages).sort(), instrumentDirectory.map(({item}) => item.id).sort());
  const paths = new Set();
  const sources = new Set();
  for (const [id, image] of Object.entries(instrumentImages)) {
    assert.match(image.sourceUrl, /^https:\/\/cec\.ustc\.edu\.cn\/_upload\/article\/images\/[a-f0-9/-]+\.(?:jpg|png)$/i, id);
    assert.ok(!sources.has(image.sourceUrl), id);
    sources.add(image.sourceUrl);
    assert.ok(image.variants.length, id);
    assert.ok(image.variants.some(file => file.src === image.src), id);
    for (const file of image.variants) {
      assert.match(file.src, /^images\/instruments\/[a-z0-9-]+\.webp$/, id);
      assert.ok(!paths.has(file.src), file.src);
      paths.add(file.src);
      assert.ok(Number.isInteger(file.width) && file.width > 0, file.src);
      assert.ok(Number.isInteger(file.height) && file.height > 0, file.src);
      const bytes = readFileSync(resolve(output, file.src));
      assert.equal(bytes.toString("ascii", 0, 4), "RIFF", file.src);
      assert.equal(bytes.toString("ascii", 8, 12), "WEBP", file.src);
      assert.equal(bytes.readUInt32LE(4) + 8, bytes.length, file.src);
      const cap = file.src === image.src ? 32 * 1024 : 160 * 1024;
      assert.ok(bytes.length <= cap, `${file.src}: ${bytes.length} bytes exceeds ${cap}`);
    }
  }
});

test("every sitemap URL has static original content, one canonical and valid local assets/links", () => {
  const sitemap = readFileSync(resolve(output,"sitemap.xml"),"utf8");
  const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match=>match[1]);
  assert.deepEqual(locations, publicRoutes.map(route=>canonicalURL(resolveRoute(route))));
  assert.equal(new Set(locations).size, publicRoutes.length);
  assert.equal(new Set(publicRoutes).size, publicRoutes.length);
  for (const slug of categorySlugs) {
    assert.equal(locations.includes(`https://jaford.com/${slug}/`), isAreaListed({id:slug}));
    assert.ok(!sitemap.includes(`/technologies/${slug}/`));
  }
  const manifest = JSON.parse(readFileSync(resolve(output,"seo-manifest.json"),"utf8"));
  assert.deepEqual(Object.keys(manifest.pages), locations);
  for (const digest of Object.values(manifest.pages)) assert.match(digest,/^[a-f0-9]{64}$/);
  assert.match(readFileSync(resolve(output,"indexnow-key.txt"),"utf8").trim(),/^[a-f0-9]{32}$/);
  for (const route of publicRoutes) {
    const page = resolveRoute(route), html = read(route);
    assert.match(html, /<html lang="en">/i, route);
    const decoded = html.replace(/&#(?:x([a-f\d]+)|(\d+));/gi, (entity, hex, dec) => {
      const point = hex ? Number.parseInt(hex, 16) : Number(dec);
      return point <= 0x10ffff ? String.fromCodePoint(point) : entity;
    });
    assert.doesNotMatch(decoded, /\p{Script=Han}/u, `English HTML: ${route}`);
    assert.equal((html.match(/rel="canonical"/g)||[]).length, 1, route);
    assert.ok(html.includes(`rel="canonical" href="${canonicalURL(page)}"`), route);
    assert.match(html, /name="robots" content="index, follow/);
    assert.equal((html.match(/<h1\b/g)||[]).length, 1, route);
    const content = html.match(/<main[^>]*>([\s\S]*?)<\/main>/)[1];
    const text = value => value.replace(/<[^>]*>/g, "").replace(/\s+/g," ").trim();
    assert.equal(text(content), text(renderPage(page)), `Original visible content: ${route}`);
    assert.ok(!html.includes('href="#/'), `Crawlable links: ${route}`);
    assert.doesNotMatch(html, /<img\b[^>]*cec\.ustc\.edu\.cn/i, route);
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.ok(graph["@graph"].some(node=>node["@type"]==="WebSite"));
    assert.ok(!/aggregateRating|reviewCount|priceCurrency/.test(JSON.stringify(graph)));
    assert.deepEqual(graph["@graph"].find(node => node["@type"] === "Organization").sameAs, [
      "https://www.linkedin.com/company/jaford-advisory-pte-ltd/",
      "https://x.com/jafordadvisory",
    ]);
    assert.ok(!JSON.stringify(graph).includes('/technologies/'), `Canonical breadcrumbs: ${route}`);
    const current = new URL(route === "/" ? "/" : `${route}/`, "https://jaford.com");
    for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      if (/^(?:#|mailto:|https?:)/.test(match[1])) continue;
      const target = new URL(match[1].replace(/&amp;/g,"&"), current);
      const local = resolve(output, "." + decodeURIComponent(target.pathname));
      assert.ok(existsSync(local) || existsSync(resolve(local,"index.html")), `${route}: ${match[1]}`);
      assert.ok(local === output || local.startsWith(output + "/"));
    }
    for (const [, candidates] of html.matchAll(/\b(?:srcset|imagesrcset)="([^"]+)"/g)) {
      for (const candidate of candidates.split(", ")) {
        const [source, width] = candidate.split(" ");
        assert.match(width, /^[1-9]\d*w$/);
        assert.ok(source.startsWith("./") || source.startsWith("../"), `${route}: relative candidate ${source}`);
        const target = new URL(source, current);
        assert.ok(existsSync(resolve(output, "." + target.pathname)), `${route}: ${source}`);
      }
    }
  }
});
test("old aliases resolve to their canonical content without publishing retired/private URLs in the sitemap", () => {
  const sitemap = readFileSync(resolve(output,"sitemap.xml"),"utf8");
  for (const route of compatibilityRoutes) {
    const page = resolveRoute(route), html = read(route);
    assert.ok(html.includes(`href="${canonicalURL(page)}"`),route);
    if (route !== page.path || !page.indexable) assert.ok(!sitemap.includes(`https://jaford.com${route}/<`));
    if (!page.indexable) assert.match(html,/name="robots" content="noindex/);
  }
  const privatePage = read("/owner-insights");
  assert.match(privatePage,/data-private-insights content="noindex, nofollow, noarchive"/);
  assert.ok(!sitemap.includes("owner-insights"));
  for (const route of publicRoutes) assert.ok(!read(route).includes('href="/owner-insights'));
  assert.match(readFileSync(resolve(output,"404.html"),"utf8"),/name="robots" content="noindex/);
  const robots = readFileSync(resolve(output,"robots.txt"),"utf8");
  assert.match(robots,/User-agent: \*\nAllow: \/\nDisallow: \/owner-insights\//);
  assert.match(robots,/Sitemap: https:\/\/jaford.com\/sitemap.xml/);
  assert.ok(!/specs|owner-insights/.test(sitemap));
});
test("search variants are noindex; attribution/context variants share a clean canonical", () => {
  assert.equal(resolveRoute('/products/?q=carbon').indexable,false);
  assert.equal(resolveRoute('/products/?category=battery-materials').indexable,false);
  assert.equal(resolveRoute('/products/?utm_source=test').indexable,true);
  assert.equal(canonicalURL(resolveRoute('/products/qms029d?area=battery-technology&utm_source=test')), 'https://jaford.com/battery-technology/electrolytes/');
  assert.equal(resolveRoute('/contact/index.html').path,'/contact');
  assert.equal(resolveRoute('/index.html').path,'/');
  assert.equal(resolveRoute('/missing').indexable,false);
});

test("research material collections are discoverable, canonical product pages without generic PDFs", () => {
  const directory = read("/products");
  assert.ok(!hrefs(directory, "/products/").includes("/products/spherical-porous-carbon/"));
  assert.equal(resolveRoute("/products/hard-carbon").path, "/battery-technology/electrode-materials");
  const publishedReferences = {
    "research-carbons": [["JF-RC", 101, 116], ["JF-RC", 201, 203], ["JF-RC", 207, 235]],
    "current-collectors": [["JF-CC", 301, 333]],
  };
  for (const collection of productCollections) {
    const path = `/products/${collection.id}`;
    const page = resolveRoute(`${path}/?from=catalog`);
    const html = read(path);
    const data = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
    assert.equal(page.type, "product", path);
    assert.equal(page.item, collection, path);
    assert.equal(page.area.id, "battery-technology", path);
    assert.ok(page.indexable && publicRoutes.includes(path), path);
    assert.ok(hrefs(directory, "/products/").includes(`${path}/`), path);
    assert.ok(html.includes(`<h1 tabindex="-1">${escapeHtml(collection.name)}</h1>`), path);
    assert.ok(data.some(node => node["@type"] === "CollectionPage" && node.url === canonicalURL(page)), path);
    assert.ok(!data.some(node => ["Product", "Offer"].includes(node["@type"])), path);
    assert.deepEqual(optionsFor(collection), [], path);
    const ids = [...html.matchAll(/<(?:details|li)\b[^>]*\bid="(JF-(?:RC|CC)-\d{3})"/g)].map(match => match[1]);
    const unique = new Set(ids);
    assert.equal(unique.size, ids.length, `${path}: unique public reference anchors`);
    for (const [prefix, start, end] of publishedReferences[collection.id]) {
      for (let number = start; number <= end; number++) {
        assert.ok(unique.has(`${prefix}-${number}`), `${path}: preserved ${prefix}-${number}`);
      }
    }
  }
});

test("the Battery directory and all five pictured categories are crawlable static pages", () => {
  const parent = "/battery-technology/";
  const paths = ["electrode-materials", "electrolytes", "battery-separators", "electrode-sheets", "battery-cells"]
    .map(slug => parent + slug);
  const expectedLinks = paths.map(path => `${path}/`);
  const home = read("/").match(/<section\b[^>]*\bid="battery-technology"[^>]*>[\s\S]*?<\/section>/)[0];
  const directory = read(parent.slice(0, -1));
  const linksToChildren = (html, route) => hrefs(html, route).filter(path => path.startsWith(parent) && path.split("#")[0] !== parent);
  assert.deepEqual(linksToChildren(home, "/"), batteryGroups.flatMap((group, i) =>
    [expectedLinks[i], ...group.sections.map(section => expectedLinks[i] + "#" + section.id)]));
  assert.deepEqual(linksToChildren(directory, parent), expectedLinks);
  assert.ok(!hrefs(home, "/").includes("/products/research-carbons/"));
  const batteryDirectory = directory.indexOf("battery-directory");
  assert.ok(batteryDirectory >= 0 && batteryDirectory < directory.indexOf('id="case-track"'));
  let subcategories = 0;
  for (const path of paths) {
    const page = resolveRoute(path);
    const html = read(path);
    assert.equal(page.type, "battery-group", path);
    assert.equal(page.area.id, "battery-technology", path);
    assert.ok(page.indexable && publicRoutes.includes(path), path);
    assert.ok(html.includes(`<link rel="canonical" href="https://jaford.com${path}/">`), path);
    assert.match(html, /<main\b[^>]*>[\s\S]*?<details\b[^>]*class="[^"\n]*\bbattery-section\b/, path);
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
    assert.ok(graph.some(node => node["@type"] === "CollectionPage" && node.url === canonicalURL(page)), path);
    assert.ok(!graph.some(node => ["Product", "Offer"].includes(node["@type"])), path);
    const cards = [...html.matchAll(/<details\b[^>]*class="[^"\n]*\bbattery-section\b[^>]*>\s*<summary\b[^>]*>([\s\S]*?)<\/summary>/g)];
    assert.ok(cards.length > 0, path);
    for (const [, summary] of cards) assert.match(summary, /<img\b[^>]*\bsrc="[^"]+"/, path);
    subcategories += cards.length;
  }
  assert.equal(subcategories, 14);
});

test("each collector reference has one directory location, with sheet finishes under Electrode Sheets", () => {
  const directories = ["electrode-materials", "electrode-sheets"].map(id => read(batteryGroupPath(id)));
  for (const family of materialCollections["current-collectors"]) {
    const owner = family.slug === "electrode-sheet-surface-finishes" ? 1 : 0;
    for (const {ref} of family.grades) {
      const anchor = `id="${ref}"`;
      assert.equal(directories[owner].split(anchor).length - 1, 1, ref);
      assert.ok(!directories[1 - owner].includes(anchor), ref);
    }
  }
});

test("static carbon collection ships the measured plots and preserves their former image URLs", () => {
  const html = read("/products/research-carbons");
  const plots = Object.values(materialFigures).flat();
  const calibratedAxes = {
    "capacitance-cycling": { xDomain: [0, 10000], xScale: "linear", xUnit: "" },
    "differential-pore-volume": { xDomain: [0.35, 5], xScale: "linear", xUnit: "nm" },
    "pore-volume-per-log-diameter": { xDomain: [1, 200], xScale: "log10", xUnit: "nm" },
    "hollow-nanosphere-wavenumber-spectrum": { xDomain: [500, 3000], xScale: "linear", xUnit: "cm⁻¹" },
    "hollow-nanosphere-diffraction": { xDomain: [10, 80], xScale: "linear", xUnit: "°" },
    "nitrite-removal": { xDomain: [-1, 52], xScale: "linear", xUnit: "h" },
    "silver-loaded-carbon-transmittance": { xDomain: [4000, 500], xScale: "linear", xUnit: "cm⁻¹" },
  };
  const expected = Object.keys(calibratedAxes).map(stem => `images/carbon-materials/${stem}.svg`).sort();
  assert.deepEqual(plots.map(plot => plot.src).sort(), expected);
  for (const plot of plots) {
    const stem = plot.src.split("/").at(-1).replace(/\.svg$/, "");
    const {xDomain, xScale, xUnit} = plot;
    assert.deepEqual({xDomain, xScale, xUnit}, calibratedAxes[stem], plot.src);
    assert.ok(html.includes(`src="../../${plot.src}"`), plot.src);
    assert.ok(existsSync(resolve(output, plot.src)), plot.src);
    const previous = plot.src.replace(/\.svg$/, ".webp");
    assert.ok(existsSync(resolve(output, previous)), previous);
  }
});

test("moved URLs retain identity, content, parameters and static redirects",()=>{
  for (const [oldPath,newPath] of Object.entries(movedPaths)) {
    const previous=resolveRoute(oldPath),current=resolveRoute(newPath);
    assert.equal(previous.path,newPath);
    assert.equal(previous.item?.id,current.item?.id);
    assert.equal(previous.area?.id,current.area?.id);
    assert.equal(renderPage(previous),renderPage(current));
    const html=read(oldPath);
    assert.match(html,/<script>location\.replace\(/);
    assert.match(html,/\+ location.search \+ location.hash/);
    assert.match(html,/<noscript><meta http-equiv="refresh" content="0;url=/);
  }
  const battery=resolveRoute('/products/qms029d?area=battery-materials');
  assert.equal(battery.params.has('area'),false);
  assert.equal(battery.area.id,'battery-technology');
  const secondary=resolveRoute('/services/functional-materials-development?area=functional-materials');
  assert.equal(secondary.area.id,'functional-materials');
  assert.equal(secondary.params.get('area'),'functional-materials');
});

test("paused business stays out of public discovery while its static details remain", () => {
  const paused = new Set(["/fuel-cells-electrolyzers", "/equipment-supplies", "/testing",
    instrumentPath("C24"),
    ...[...fuelCellProducts, ...products.filter(item => item.category === "lab-supplies")].map(item => resolveRoute("/products/" + item.id).path),
    ...["stack-testing", "short-stack-testing", "full-stack-testing", "renewable-coupled-testing",
      ...characterizationServiceIds, ...testingServiceIds].map(id => "/services/" + id)]);
  for (const path of paused) {
    assert.equal(resolveRoute(path).indexable, false, path);
    assert.ok(!publicRoutes.includes(path), path);
    const html = read(path);
    assert.match(html, /name="robots" content="noindex/);
    assert.match(html, /<h1\b/);
  }
  for (const route of publicRoutes) {
    const base = new URL(route === "/" ? "/" : route + "/", "https://jaford.com");
    for (const match of read(route).matchAll(/\bhref="([^"]+)"/g)) {
      const target = new URL(match[1].replace(/&amp;/g, "&"), base);
      if (target.origin !== base.origin) continue;
      assert.ok(!paused.has(resolveRoute(target.pathname).path), `${route}: paused link ${target.pathname}`);
    }
  }
});
test("the 28 approved English instrument cards stay within their listed and direct directories", () => {
  const cards = path => [...read(path).matchAll(/id="instrument-(c\d{2})"/g)].map(match => match[1]);
  const characterization = cards("/characterization");
  const testing = cards("/testing");
  assert.equal(characterization.length, 27);
  assert.deepEqual(testing, ["c24"]);
  assert.deepEqual([...characterization, ...testing].sort(), Array.from({length:28}, (_, index) => `c${String(index + 1).padStart(2,"0")}`));
  for (const route of ["/testing", "/characterization"]) {
    const html = read(route);
    const content = html.match(/<main[^>]*>([\s\S]*?)<\/main>/)[1];
    assert.doesNotMatch(content, /[\u3400-\u9fff]|product-placeholder\.svg/i);
    assert.match(html, route === "/testing" ? /name="robots" content="noindex,/ : /name="robots" content="index, follow/);
    assert.doesNotMatch(html, /<img\b[^>]*cec\.ustc\.edu\.cn/i, route);
    for (const [, id, card] of content.matchAll(/<article\b[^>]*id="instrument-(c\d{2})"[^>]*>([\s\S]*?)<\/article>/g)) {
      const image = card.match(/<img\b[^>]*>/)?.[0];
      assert.ok(image, `${route}: instrument ${id}`);
      checkLocalInstrumentImage(image, id.toUpperCase(), `https://jaford.com${route}/`, false);
      const links = [...card.matchAll(/\bhref="([^"]+)"/g)].map(([, href]) => new URL(href, `https://jaford.com${route}/`).pathname);
      assert.ok(links.includes(`${instrumentPath(id.toUpperCase())}/`), `${route}: detail link for ${id}`);
    }
  }
});

test("instrument detail routes are static and follow their directory's search visibility", () => {
  const paths = instrumentDirectory.map(entry => entry.path);
  assert.equal(new Set(paths).size, 28);
  assert.equal(instrumentPath("C01"), "/instruments/powder-x-ray-diffractometer");
  assert.equal(instrumentPath("C24"), "/instruments/electrochemical-workstation");
  assert.equal(resolveRoute("/instruments/not-a-model").type, "not-found");
  const sitemap = readFileSync(resolve(output,"sitemap.xml"),"utf8");
  const manifest = JSON.parse(readFileSync(resolve(output,"seo-manifest.json"),"utf8"));
  for (const {path, item, area, group} of instrumentDirectory) {
    const page = resolveRoute(`${path}/index.html?utm_source=test`);
    const indexable = isAreaListed(area);
    assert.equal(page.type, "instrument", path);
    assert.equal(page.item, item, path);
    assert.equal(page.area, area, path);
    assert.equal(page.group, group, path);
    assert.equal(page.indexable, indexable, path);
    assert.equal(page.params.get("utm_source"), "test", path);
    assert.match(path, /^\/instruments\/[a-z0-9]+(?:-[a-z0-9]+)+$/);
    const url = `https://jaford.com${path}/`;
    assert.equal(canonicalURL(page), url, path);
    assert.equal(sitemap.includes(`<loc>${url}</loc>`), indexable, path);
    assert.equal(Object.hasOwn(manifest.pages, url), indexable, path);
    const html = read(path);
    const main = html.match(/<main[^>]*>([\s\S]*?)<\/main>/)[1];
    assert.ok(html.includes(`rel="canonical" href="${url}"`), path);
    assert.match(html, indexable ? /name="robots" content="index, follow/ : /name="robots" content="noindex, follow/);
    assert.ok(main.includes(item.name), path);
    for (const model of item.models) assert.ok(main.includes(model), `${path}: model ${model}`);
    const images = main.match(/<img\b[^>]*>/g) || [];
    assert.equal(images.length, 1, path);
    checkLocalInstrumentImage(images[0], item.id, url, true);
    const json = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    if (indexable) {
      const data = JSON.parse(json[1])["@graph"];
      const crumbs = data.find(node => node["@type"] === "BreadcrumbList");
      assert.deepEqual(crumbs.itemListElement.map(crumb => crumb.item), ["https://jaford.com/", `https://jaford.com/${area.id}/`, url]);
    } else assert.equal(json, null, path);
  }
});

test("hard carbon guides, Battery lists and public contact stay consistent", () => {
  for (const route of new Set([...publicRoutes, ...compatibilityRoutes, '/owner-insights'])) {
    const page = resolveRoute(route), html = read(route);
    assert.ok(!html.includes('kiki.li@jaford.com'), route);
    assert.ok(html.includes(`mailto:${contactEmail}`), route);
    if (page.indexable) {
      const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
      assert.equal(graph['@graph'].find(node=>node['@type']==='Organization').email, contactEmail, route);
      const list = graph['@graph'].find(node=>node['@type']==='ItemList');
      if (page.item?.id === 'hard-carbon') {
        assert.equal(list.numberOfItems, 6);
        assert.deepEqual(list.itemListElement.map(item=>item.name), hardCarbonOptions);
      } else if (page.type === "battery-group" || (page.type === "technology" && page.area.id === "battery-technology")) {
        const url = canonicalURL(page);
        const expected = page.type === "battery-group"
          ? page.item.sections.map(section => [section.name, `${url}#${section.id}`])
          : batteryGroups.map(group => [group.name, `https://jaford.com${batteryGroupPath(group.id)}/`]);
        assert.equal(list.numberOfItems, expected.length, route);
        assert.equal(list["@id"], `${url}#categories`, route);
        assert.deepEqual(list.itemListElement.map(item => [item.name, item.url]), expected, route);
      } else if (page.type === "cases" || page.area?.id === "characterization" && page.type === "technology") {
        assert.ok(list.numberOfItems > 0);
        for (const entry of list.itemListElement) {
          assert.ok(hrefs(html, route).includes(new URL(entry.url).pathname), entry.url);
        }
      } else assert.equal(list, undefined, route);
    }
    if (page.item?.id === 'hard-carbon' || page.path === '/battery-technology/electrode-materials') {
      assert.ok(!html.includes('Material profile'), route);
      for (const name of hardCarbonOptions) assert.ok(html.includes(`<span class="grade-name">${name}</span>`), route);
      assert.ok(!html.includes('data-spec-id'), route);
    } else assert.ok(!html.includes('class="hard-carbon-options"'), route);
  }
});

test("Battery catalog pages put specifications and specimen images ahead of introductory copy", () => {
  for (const route of publicRoutes) {
    const page = resolveRoute(route);
    if (page.type !== "battery-group" && !(page.type === "product" && isBatteryProduct(page.item))) continue;
    const main = read(route).match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
    assert.doesNotMatch(main, /class="(?:detail-description|collection-note)"/, route);
    if (route !== "/battery-technology/battery-separators") assert.doesNotMatch(main, /class="battery-section-description"/, route);
    assert.doesNotMatch(main, /\bdata-inquiry\b|href="mailto:/i, route);
    assert.doesNotMatch(main, /Three further models|Compare three models|The reference measurement pairs/, route);
  }
  const collectors = read("/products/current-collectors");
  for (const porosity of ["81.22%", "87.36%"]) {
    assert.ok(collectors.includes(porosity + " (test method and production tolerance unspecified)"));
  }
});

test("named Battery product pages show only an approved sample photo when one exists", () => {
  const routes = new Set([...publicRoutes, ...compatibilityRoutes]);
  for (const route of routes) {
    const page = resolveRoute(route);
    if (page.type !== "product" || !isBatteryProduct(page.item) || page.item.collection) continue;
    const main = read(route).match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
    const images = main.match(/<img\b[^>]*>/g) || [];
    const sample = batteryProductPhoto(page.item);
    assert.ok(!main.includes("product-placeholder.svg"), route);
    const options = optionsFor(page.item);
    const charts = options.map(option => electrodeFigures[optionReference(page.item, option)] || electrodeFigures[option.name]).filter(Boolean);
    const specimens = options.map(option => batteryGradePhoto(optionReference(page.item, option))).filter(Boolean);
    for (const media of [...specimens, ...charts]) assert.ok(main.includes(media.src), route);
    assert.equal(images.length, (sample ? 1 : 0) + specimens.length + charts.length, route);
    if (sample) {
      const [image] = images;
      const src = image.match(/\ssrc="([^"]+)"/)[1];
      assert.equal(new URL(src, `https://jaford.com${route}/`).pathname, `/${sample.src}`, route);
      assert.match(main, /<figcaption[^>]*>\s*Family example\b/i, route);
    } else if (!charts.length && !specimens.length) {
      assert.doesNotMatch(main, /<figure\b/, `${route}: text-only layout`);
    }
  }

  const catalog = read("/products");
  const eveCard = [...catalog.matchAll(/<article\b[^>]*>[\s\S]*?<\/article>/g)]
    .find(([card]) => hrefs(card, "/products/").includes("/products/eve-lf100la/#JF-BC-105"))?.[0];
  assert.ok(eveCard, "EVE LF100LA still has a product index entry");
  const evePhoto = batteryProductPhoto(products.find(product => product.id === "eve-lf100la"));
  if (evePhoto) {
    assert.ok(eveCard.includes(evePhoto.src));
    assert.doesNotMatch(eveCard, /\billustration\b|product-placeholder\.svg/i);
  } else assert.doesNotMatch(eveCard, /<(?:figure|img)\b/, "No model photo or empty frame in the EVE card");
});

test("Battery entries have unique JAFORD references across all five category pages", () => {
  const seen = new Set();
  for (const group of batteryGroups) {
    const html = read(batteryGroupPath(group.id));
    assert.doesNotMatch(html, /class="(?:plain-option|material-family-group)"/);
    const names = [...html.matchAll(/class="grade-name"/g)];
    const refs = [...html.matchAll(/class="grade-ref">(JF-[A-Z]+-\d+)</g)].map(match => match[1]);
    assert.equal(names.length, refs.length);
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
    const entries = graph.filter(node => node["@id"].endsWith("-entries")).flatMap(node => node.itemListElement);
    assert.deepEqual(entries.map(entry => entry.identifier), refs);
    for (const entry of entries) {
      assert.equal(entry.url, "https://jaford.com" + batteryGroupPath(group.id) + "/#" + entry.identifier);
      assert.ok(html.includes(`id="${entry.identifier}"`));
      assert.ok(html.includes(`class="grade-name">${escapeHtml(entry.name)}</span>`));
    }
    for (const ref of refs) {
      assert.ok(!seen.has(ref), `Repeated reference: ${ref}`);
      seen.add(ref);
    }
  }
  assert.ok(seen.has("JF-EL-102") && seen.has("JF-ES-103") && seen.has("JF-BC-105"));
});

test("electrolyte specifications stay model-specific and limited to the public fields", () => {
  const html = read(batteryGroupPath("electrolytes"));
  const body = html.match(/<details class="material-grade" id="JF-EL-103"[^>]*>([\s\S]*?)<\/details>/)[1];
  const rows = [...body.matchAll(/<th scope="row">([^<]+)<\/th><td>([^<]+)<\/td>/g)].map(match => match.slice(1));
  assert.deepEqual(rows, [
    ["Water content", "≤20 ppm"], ["HF content", "≤150 ppm"], ["Color", "≤50 Hazen"],
    ["Conductivity at 25 °C", "7.85 ± 0.5 mS/cm"], ["Density at 25 °C", "1.243 ± 0.03 g/mL"],
  ]);
  for (const row of rows) assert.ok(hasQuantity([row]), row[0]);
  assert.equal(html.split("7.85 ± 0.5 mS/cm").length - 1, 1);
});

test("each anode grade keeps its own limits, SEM and half-cell curve", () => {
  const html = read(batteryGroupPath("electrode-materials"));
  for (const [ref, values] of [
    ["JF-AP-102", ["1900 mAh/g (ref. ≥1800 mAh/g)", "1750 mAh/g (ref. ≥1600 mAh/g)", "9.0 µm (ref. 9.0 ± 2.0 µm)"]],
    ["JF-RC-236", ["326.3 mAh/g (ref. ≥325 mAh/g)", "90.94% (ref. ≥88%)", "5.05 µm (ref. 4.0–6.0 µm)"]],
    ["JF-RC-237", ["365.7 mAh/g (ref. ≥345 mAh/g)", "90.7% (ref. ≥88%)", "5.03 µm (ref. 4.0–6.0 µm)"]],
  ]) {
    const body = html.split(`<details class="material-grade" id="${ref}"`)[1].split("</details>")[0];
    for (const value of values) assert.ok(body.includes(value), ref + " " + value);
    assert.ok(body.includes(`images/material-samples/${ref.toLowerCase()}.webp`));
    assert.ok(body.includes(`images/electrode-measurements/${ref.toLowerCase()}.svg`));
    assert.doesNotMatch(body, /secondary carbon coating|Family example/i);
  }
});

test("each product action describes the evidence it opens", () => {
  for (const route of publicRoutes) {
    const html = read(route);
    for (const [, ref, body] of html.matchAll(/<details class="material-grade" id="([^"]+)"[^>]*>([\s\S]*?)<\/details>/g)) {
      const action = body.match(/class="grade-action">([^<]+)</)?.[1];
      const expected = body.includes("<table") ? "View spec" : body.includes('class="material-plot"') ? "View data" : "View image";
      assert.equal(action, expected, route + "#" + ref);
      if (expected === "View spec") {
        assert.ok(body.includes('<th scope="col">Parameter</th><th scope="col">Specification</th>'));
        assert.ok(body.includes('<th scope="row">'));
        assert.doesNotMatch(body, /unit unspecified|TBD|to be confirmed/i);
      } else assert.ok(body.includes("<img"), ref);
    }
  }
});
