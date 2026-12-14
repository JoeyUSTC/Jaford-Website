import { sodiumHardCarbonGrades } from "../src/anode-grades.js";
import { electrodeFigures, nfppGrades, biomassGrades } from "../src/sodium-electrode-grades.js";
import { pouchFigures } from "../src/pouch-measurements.js";
import { gradeHasSpec, familyHasData } from "../src/product-evidence.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { batteryGroups } from "../src/battery-directory.js";
import { batteryDirectoryArt, batterySectionImages } from "../src/battery-section-images.js";
import { batteryGroupPath, movedPaths } from "../src/url-paths.js";
import { resolveRoute } from "../src/routes.js";
import { canonicalURL, origin } from "../src/seo.js";
import { instrumentDirectory, instrumentPath } from "../src/instrument-directory.js";
import { instrumentImages } from "../src/instrument-images.js";
import { escapeHtml } from "../src/pages.js";
import { horizontalLabel, materialFigures } from "../src/material-figures.js";
import { materialPhotos } from "../src/material-photos.js";
import { materialCollections } from "../src/research-materials.js";
import { productCollections } from "../src/catalog.js";
import { chromium } from "@playwright/test";

// Run after Pages deployment, from a runner that can reach the public domain.
const manifest = JSON.parse(readFileSync(".preview-dist/seo-manifest.json", "utf8"));
const request = url => fetch(url, {signal:AbortSignal.timeout(20000)});
const version = await request(`${origin}/version.json?v=${manifest.revision}`);
assert.equal(version.status, 200, "Published version status");
assert.equal((await version.json()).revision, manifest.revision, "Published source revision");
const instrumentDetails = instrumentDirectory.map(entry => entry.path);
const collectionDetails = productCollections.map(item => `/products/${item.id}`);
const paths = [...new Set(["/", "/contact", "/products/hard-carbon", "/products/eve-lf100la", "/products/nfpp-powder", ...Object.keys(movedPaths), ...Object.values(movedPaths), ...instrumentDetails, ...collectionDetails, ...batteryGroups.map(group => batteryGroupPath(group.id))])];
const collectionPhotos = new Set();
const batteryArt = new Set(batteryGroups.map(group => `images/battery-groups/${group.id}`));
const collectionCharts = new Map();
const repositoryRoot = "https://joeyustc.github.io/Jaford-Website/";
const expectedInstruments = new Map([["/testing", 1], ["/characterization", 27]]);
const tabIcons = ["brand/jaford-tab-v2.ico", "brand/jaford-tab-v2.png", "brand/jaford-touch-v2.png"];
const shareIcon = "brand/jaford-preview-v2.png";
const legacyIcons = ["favicon.ico", "apple-touch-icon.png", "brand/jaford-tab-j.png",
  "brand/jaford-favicon.png", "brand/jaford-wordmark-icon.png", "brand/jaford-brand.png"];
function verifyIconLinks(html, prefix, url) {
  for (const icon of tabIcons) assert.ok(html.includes(`href="${prefix}${icon}"`), `${url} declares ${icon}`);
  assert.ok(html.includes(`property="og:image" content="${origin}/${shareIcon}"`), `${url} preview image`);
  assert.ok(html.includes(`"logo":{"@type":"ImageObject","url":"${origin}/${shareIcon}"}`), `${url} Organization logo`);
}
function verifyCollectionImages(html, url, families) {
  const repositoryPage = new URL(new URL(url).pathname.slice(1), repositoryRoot);
  const images = [...html.matchAll(/<img\b[^>]*>/g)].map(([tag]) => ({
    src: tag.match(/\ssrc="([^"]+)"/)?.[1],
    alt: tag.match(/\salt="([^"]*)"/)?.[1],
    candidates: (tag.match(/\ssrcset="([^"]+)"/)?.[1] || "").split(",")
      .filter(Boolean).map(candidate => candidate.trim().split(/\s+/)[0]),
  }));
  const matchesPath = (reference, path) => reference &&
    new URL(reference, url).href === new URL(path, origin + "/").href &&
    new URL(reference, repositoryPage).href === new URL(path, repositoryRoot).href;

  for (const family of families) {
    for (const plot of materialFigures[family.slug] || []) {
      const image = images.find(({src}) => matchesPath(src, plot.src));
      assert.equal(image?.alt, escapeHtml(plot.alt), `${url} chart and accessible description ${plot.src}`);
      collectionCharts.set(plot.src, plot);
    }
    const photos = [familyHasData(family) && materialPhotos[family.slug], ...family.grades.filter(gradeHasSpec).map(({ref}) => materialPhotos[ref])].filter(Boolean);
    for (const photo of photos) {
      const image = images.find(({src}) => matchesPath(src, photo.src));
      assert.ok(image, `${url} material photograph ${photo.src}`);
      for (const {src} of photo.variants) {
        assert.ok([image.src, ...image.candidates].some(reference => matchesPath(reference, src)),
          `${url} material photograph candidate ${src}`);
        collectionPhotos.add(src);
      }
    }
  }
}

function verifyChart(bytes, plot) {
  const svg = bytes.toString("utf8");
  const root = svg.match(/<svg\b[^>]*>/)?.[0] || "";
  assert.match(root, /\bxmlns="http:\/\/www\.w3\.org\/2000\/svg"/, plot.src);
  assert.match(root, /\bviewBox="[^"]+"/, plot.src);
  assert.match(svg, /<path\b[^>]*\bstroke="#3b6ea5"[^>]*>/i, `${plot.src} brand-blue curve`);
  assert.doesNotMatch(svg, /<(?:image|foreignObject|script)\b/i, `${plot.src} standalone vector chart`);
  for (const axis of ["x", "y"]) {
    const label = svg.match(new RegExp(`<text\\b[^>]*\\bclass="${axis}-axis-label"[^>]*>([^<]+)</text>`))?.[1];
    const expected = axis === "x" ? horizontalLabel(plot) : plot.yAxis;
    assert.equal(label, escapeHtml(expected), `${plot.src} ${axis} axis label`);
  }
}

async function verifyCollectionAsset(path, chart) {
  const url = new URL(path, origin + "/");
  url.searchParams.set("v", manifest.revision);
  const response = await request(url);
  assert.equal(response.status, 200, path);
  assert.match(response.headers.get("content-type") || "", chart ? /^image\/svg\+xml\b/i : /^image\/webp\b/i, path);
  const bytes = Buffer.from(await response.arrayBuffer());
  assert.ok(bytes.equals(readFileSync(`.preview-dist/${path}`)), `Published bytes differ for ${path}`);
  if (chart) verifyChart(bytes, chart);
}

// Keep concurrency bounded and collect every failure before reporting.
const failures = [];
for (let index = 0; index < paths.length; index += 4) {
  const batch = paths.slice(index, index + 4);
  const results = await Promise.allSettled(batch.map(async path => {
    const url = `${origin}${path === "/" ? "/" : path + "/"}`;
    const start = performance.now();
    const response = await request(`${url}?v=${manifest.revision}`);
    const headersMs = performance.now() - start;
    assert.equal(response.status, 200, `${url} status`);
    const html = await response.text();
    if (path === "/characterization") {
      console.log(`Published Characterization document: headers ${Math.round(headersMs)} ms, body complete ${Math.round(performance.now() - start)} ms, ${Buffer.byteLength(html)} decoded bytes (GitHub runner; photographs excluded).`);
    }
    const page = resolveRoute(path);
    assert.ok(html.includes(`rel="canonical" href="${canonicalURL(page)}"`), `${url} canonical`);
    if (!page.indexable) assert.match(html, /name="robots" content="noindex,/, `${url} noindex`);
    assert.match(html, /<main\b[^>]*>[\s\S]*?<h1\b/, `${url} static content`);
    if (Object.hasOwn(movedPaths, path)) assert.ok(html.includes("location.replace("), `${url} compatibility redirect`);
    if (path === "/") verifyIconLinks(html, "./", url);
    if (path === "/products/hard-carbon") {
      assert.ok(html.includes("Family example") && html.includes(materialPhotos["sodium-ion-hard-carbon"].src), `${url} attributed hard-carbon sample`);
    }
    if (path === "/products/eve-lf100la") {
      assert.doesNotMatch(html.match(/<main\b[^>]*>[\s\S]*?<\/main>/)[0], /<img\b/i, `${url} unphotographed model`);
      assert.ok(html.includes("3.2 V") && html.includes("Nominal voltage"), `${url} model specifications`);
    }
    if (page.path === "/" || page.path === "/battery-technology") {
      const links = new Set([...html.matchAll(/<a\b[^>]*?\bhref="([^"]+)"/g)].map(([, value]) => new URL(value, url).pathname));
      for (const group of batteryGroups) {
        assert.ok(links.has(batteryGroupPath(group.id) + "/"), `${url} links to ${group.name}`);
        const folder = batteryDirectoryArt[group.id] ? "battery-directory" : "battery-groups";
        const base = `images/${folder}/${group.id}`;
        batteryArt.add(base);
        assert.ok(html.includes(`${base}-320.webp`) && html.includes(`${base}-640.webp`), `${url} contains responsive ${group.name} art`);
      }
    }
    if (page.type === "battery-group" || page.item?.collection) {
      const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
      assert.doesNotMatch(main, /\bdata-inquiry\b|href="mailto:/i, `${url} catalog has no enquiry prompts`);
    }
    if (page.type === "battery-group") {
      assert.match(html, /"@type":"CollectionPage"/, `${url} collection metadata`);
      for (const section of page.item.sections) {
        assert.ok(html.includes(`id="${section.id}"`), `${url} inline ${section.name}`);
        const { base } = batterySectionImages[section.art];
        if (base) {
          for (const size of [320, 640]) assert.ok(html.includes(`${base}-${size}.webp`), `${url} ${section.name} artwork`);
          batteryArt.add(base);
        }
        for (const familySlug of section.families || []) {
          const family = materialCollections[section.collection].find(item => item.slug === familySlug);
          for (const grade of family.grades) {
            assert.ok(html.includes(`id="${grade.ref}"`), `${url} local catalog entry ${grade.ref}`);
          }
        }
      }
    }
    if (page.item?.collection) {
      assert.ok(html.includes(`<h1 tabindex="-1">${escapeHtml(page.item.name)}</h1>`), `${url} collection name`);
      const families = materialCollections[page.item.id];
      verifyCollectionImages(html, url, families);
      for (const family of families) {
        assert.ok(html.includes(`id="${family.slug}"`), `${url} family ${family.slug}`);
        for (const grade of family.grades) {
          assert.ok(html.includes(`id="${grade.ref}"`), `${url} catalog entry ${grade.ref}`);
        }
      }
      assert.match(html, /name="robots" content="index, follow/, `${url} collection indexable`);
      assert.match(html, /"@type":"CollectionPage"/, `${url} collection metadata`);
    }
    let measured = [];
    if (path === "/products/nfpp-powder") measured = nfppGrades.map(grade => electrodeFigures[grade.name]);
    if (path === "/products/research-carbons") measured = [...biomassGrades, ...sodiumHardCarbonGrades].map(grade => electrodeFigures[grade.ref]);
    if (path === "/products/cvd-silicon-carbon") measured = [electrodeFigures["JF-AP-102"]];
    if (path === batteryGroupPath("battery-cells")) measured = pouchFigures;
    for (const figure of measured) {
      assert.ok(html.includes(figure.src), `${url} measurement ${figure.src}`);
      collectionCharts.set(figure.src, figure);
    }
    if (page.type === "instrument") {
      assert.ok(!html.includes("Chemical Experiment Teaching Center"), `${url} obsolete caption`);
      assert.ok(html.includes(page.item.name), `${url} instrument name`);
      for (const model of page.item.models) assert.ok(html.includes(model), `${url} instrument model ${model}`);
      if (page.item.id === "C10") {
        assert.match(html, /id="instrument-functions"[\s\S]+using Raman spectroscopy/, `${url} verified Raman applications`);
      }
      const image = html.match(/<main\b[^>]*>[\s\S]*?<img\b[^>]*\bsrc="([^"]+)"/)?.[1];
      const family = instrumentImages[page.item.id].variants.map(file => new URL(file.src, origin).href);
      assert.ok(image && family.includes(new URL(image, url).href), `${url} approved local instrument photo`);
      if (page.indexable) verifyIconLinks(html, "../../", url);
    }
    if (expectedInstruments.has(path)) {
      const cards = [...html.matchAll(/<article\b[^>]*id="instrument-c\d{2}"[^>]*>([\s\S]*?)<\/article>/g)];
      assert.equal(cards.length, expectedInstruments.get(path), `${url} instrument cards`);
      for (const [, card] of cards) assert.match(card, /<img\b[^>]*src="[^"]+"[^>]*loading="lazy"/, `${url} instrument photo`);
    }
    console.log(`Verified published URL: ${url}`);
  }));
  results.forEach((result, offset) => {
    if (result.status === "rejected") failures.push(`${batch[offset]}: ${result.reason.message}`);
  });
}
assert.equal(failures.length, 0, failures.join("\n"));
for (const [path, chart] of collectionCharts) {
  await verifyCollectionAsset(path, chart);
  await verifyCollectionAsset(path.replace(/\.svg$/, ".webp"));
}
for (const path of collectionPhotos) await verifyCollectionAsset(path);
for (const base of batteryArt) {
  for (const size of [320, 640]) await verifyCollectionAsset(`${base}-${size}.webp`);
}
console.log(`Verified the five published Battery Technology directory pages and ${batteryArt.size * 2} responsive illustration files.`);
console.log(`Verified ${collectionCharts.size} published SVG measurement charts and ${collectionPhotos.size} WebP photograph files.`);
console.log(`Verified deployed revision ${manifest.revision} and ${paths.length} public new/legacy URLs.`);
// Check the plain URLs a browser requests, including any legacy cached icon links.
for (const [path, prefix] of [["/", "./"], ["/characterization/", "../"]]) {
  const url = origin + path;
  const response = await request(url);
  assert.equal(response.status, 200, url);
  verifyIconLinks(await response.text(), prefix, url);
  console.log(`Verified icon declarations on public URL: ${url}`);
}
for (const path of [...tabIcons, shareIcon, ...legacyIcons]) {
  const url = `${origin}/${path}`;
  const response = await request(url);
  assert.equal(response.status, 200, url);
  assert.match(response.headers.get("content-type") ?? "", path.endsWith(".ico")
    ? /^image\/(?:x-icon|vnd\.microsoft\.icon)\b/
    : /^image\/png\b/, url);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), readFileSync(`.preview-dist/${path}`), url);
  console.log(`Verified published site icon: ${url}`);
}

// These two photos previously timed out on the source host. Load each detail
// like a first-time visitor and verify the actual Chromium-selected WebP
// response against the artifact Chromium should receive for that instrument.
async function checkPublishedPhoto(browser, device, options, id, attempt = 1) {
  const url = `${origin}${instrumentPath(id)}/`;
  const page = await browser.newPage(options);
  const images = new Map();
  page.on("response", response => {
    if (response.request().resourceType() === "image") images.set(response.url(), response);
  });
  let documentStatus;
  try {
    const document = await page.goto(url, {waitUntil: "domcontentloaded", timeout: 45000});
    documentStatus = document.status();
    assert.equal(documentStatus, 200, url);
    const report = await page.locator(".instrument-detail-photo img").evaluate(async image => {
      const start = performance.now();
      let timer;
      try {
        await Promise.race([
          image.decode(),
          new Promise((_, reject) => { timer = setTimeout(() => reject(Error("Photo decode timeout")), 45000); }),
        ]);
      } finally {
        clearTimeout(timer);
      }
      const entry = performance.getEntriesByName(image.currentSrc).at(-1);
      return {src: image.currentSrc, naturalWidth: image.naturalWidth,
        resourceMs: entry ? Math.round(entry.duration) : null, decodeWaitMs: Math.round(performance.now() - start),
        navigationToDecodedMs: Math.round(performance.now())};
    }, undefined, {timeout: 45000});
    const chosen = instrumentImages[id].variants.find(file => new URL(file.src, origin).href === report.src);
    assert.ok(chosen && report.naturalWidth > 0, `${device} ${url}: decoded local photo ${report.src}`);
    const response = images.get(report.src);
    assert.equal(response?.status(), 200, report.src);
    assert.match(response.headers()["content-type"] || "", /^image\/webp\b/, report.src);
    const bytes = await response.body();
    assert.ok(bytes.equals(readFileSync(`.preview-dist/${chosen.src}`)), `Published bytes differ for ${chosen.src}`);
    console.log("Published instrument photo", JSON.stringify({device, id, attempt, ...report, bytes: bytes.length}));
    return;
  } catch (error) {
    const statuses = [documentStatus, ...[...images.values()].map(response => response.status())];
    const transient = statuses.some(status => status === 429 || status >= 500) ||
      /timed? ?out|timeout|net::ERR_(?:CONNECTION|HTTP2|NETWORK|NAME_NOT_RESOLVED)/i.test(error.message);
    if (attempt === 2 || !transient) throw error;
    console.warn(`Retrying ${device} ${url} after ${error.message}`);
  } finally {
    await page.close();
  }
  await checkPublishedPhoto(browser, device, options, id, attempt + 1);
}

const browser = await chromium.launch(process.env.CHROMIUM_PATH
  ? {executablePath: process.env.CHROMIUM_PATH} : {});
try {
  const home = await browser.newPage({viewport: {width: 390, height: 844}, deviceScaleFactor: 3, isMobile: true});
  await home.goto(origin + "/", {waitUntil: "domcontentloaded"});
  const thumbnails = home.locator("#custom-rd img");
  assert.equal(await thumbnails.count(), 6);
  let thumbnailBytes = 0;
  for (const image of await thumbnails.all()) {
    await image.scrollIntoViewIfNeeded();
    const src = await image.evaluate(async img => { await img.decode(); return img.currentSrc; });
    const url = new URL(src);
    assert.equal(url.origin, origin);
    assert.match(url.pathname, /^\/images\/products\/[a-z0-9-]+-home-(220|440)\.avif$/);
    thumbnailBytes += readFileSync(".preview-dist" + url.pathname).length;
  }
  console.log(`Verified six decoded mobile homepage AVIF thumbnails (${thumbnailBytes} asset bytes).`);
  await home.close();
  for (const id of ["C23", "C24"]) {
    await checkPublishedPhoto(browser, "desktop", {viewport: {width: 1440, height: 1000}}, id);
    await checkPublishedPhoto(browser, "mobile", {viewport: {width: 390, height: 844}, deviceScaleFactor: 2, isMobile: true}, id);
  }
} finally {
  await browser.close();
}
