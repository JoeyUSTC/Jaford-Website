import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { movedPaths } from "../src/url-paths.js";
import { resolveRoute } from "../src/routes.js";
import { canonicalURL, origin } from "../src/seo.js";
import { instrumentDirectory } from "../src/instrument-directory.js";

// Run after Pages deployment, from a runner that can reach the public domain.
const manifest = JSON.parse(readFileSync(".preview-dist/seo-manifest.json", "utf8"));
const request = url => fetch(url, {signal:AbortSignal.timeout(20000)});
const version = await request(`${origin}/version.json?v=${manifest.revision}`);
assert.equal(version.status, 200, "Published version status");
assert.equal((await version.json()).revision, manifest.revision, "Published source revision");
const instrumentDetails = instrumentDirectory.map(entry => entry.path);
const paths = [...new Set(["/", "/contact", ...Object.keys(movedPaths), ...Object.values(movedPaths), ...instrumentDetails])];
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
    if (page.type === "instrument") {
      assert.ok(html.includes(page.item.name), `${url} instrument name`);
      for (const model of page.item.models) assert.ok(html.includes(model), `${url} instrument model ${model}`);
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
