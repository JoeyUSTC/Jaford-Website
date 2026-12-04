import { electrodeFigures } from "../src/sodium-electrode-grades.js";
import { pouchFigures } from "../src/pouch-measurements.js";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";
import { materialFigures, horizontalLabel } from "../src/material-figures.js";

const root = new URL("../", import.meta.url);
const figures = [...Object.values(materialFigures).flat(), ...pouchFigures, ...Object.values(electrodeFigures)];
const check = process.argv.includes("--check");
const blue = "#3b6ea5";
const xml = value => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const format = n => Number(n.toFixed(2));

// Each digitized ordinate is a fraction of the original plot frame's height.
// This preserves its baseline and amplitude without disclosing the instrument's vertical scale.
function render(plot, {segments, markers = []}) {
  const {width, height, xDomain, xTicks, xScale} = plot;
  const left = 48, right = width - 34, top = 16, bottom = height - 66;
  const scale = xScale === "log10" ? Math.log10 : x => x;
  const [start, end] = xDomain.map(scale);
  assert.ok(Number.isFinite(start) && Number.isFinite(end) && start !== end, plot.src);
  const x = value => format(left + (scale(value) - start) / (end - start) * (right - left));
  const y = fraction => format(bottom - fraction * (bottom - top));
  const position = ([value, fraction]) => {
    assert.ok(Number.isFinite(value) && value >= Math.min(...xDomain) && value <= Math.max(...xDomain), plot.src);
    assert.ok(Number.isFinite(fraction) && fraction >= 0 && fraction <= 1, plot.src);
    return [x(value), y(fraction)];
  };
  const ticks = xTicks.map(tick => {
    const px = x(tick);
    return `    <path d="M${px} ${bottom}v6" stroke="#68645c"/>
    <text class="x-tick" x="${px}" y="${bottom + 24}">${tick}</text>`;
  });
  const traces = segments.map(segment => {
    assert.ok(segment.length > 1, plot.src);
    const path = segment.map((pair, i) => (i === 0 ? "M" : "L") + position(pair).join(" ")).join(" ");
    return `  <path class="trace" d="${path}" fill="none" stroke="${blue}" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"/>`;
  });
  const symbols = markers.map(pair => {
    const [cx, cy] = position(pair);
    return `  <circle cx="${cx}" cy="${cy}" r="2.6" fill="${blue}"/>`;
  });
  const axisY = (top + bottom) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
  <title id="title">${xml(plot.yAxis)} versus ${xml(plot.xAxis)}</title>
  <desc id="desc">${xml(plot.alt)} Horizontal ticks: ${xTicks.join(", ")}${plot.xUnit ? " " + xml(plot.xUnit) : ""}. The vertical scale is qualitative.</desc>
  <rect width="${width}" height="${height}" fill="#fbf8f2"/>
  <path d="M${left} ${top}V${bottom}H${right}" fill="none" stroke="#68645c" stroke-width="1.3"/>
  <g font-family="Arial, sans-serif" text-anchor="middle" fill="#302f2a" font-size="20">
${ticks.join("\n")}
    <text class="x-axis-label" x="${(left + right) / 2}" y="${height - 12}">${xml(horizontalLabel(plot))}</text>
    <text class="y-axis-label" transform="translate(21 ${axisY}) rotate(-90)">${xml(plot.yAxis)}</text>
  </g>
${[...traces, ...symbols].join("\n")}
</svg>
`;
}

let browser;
try {
  // Existing direct WebP URLs are refreshed from the same SVG on regeneration.
  // CI only checks the vector source and needs no browser for this step.
  if (!check) {
    const { chromium } = await import("@playwright/test");
    browser = await chromium.launch(process.env.CHROMIUM_PATH ? {executablePath: process.env.CHROMIUM_PATH} : {});
  }
  const page = browser && await browser.newPage();
  for (const figure of figures) {
    const stem = basename(figure.src, ".svg");
    const trace = JSON.parse(readFileSync(new URL(`assets/material-traces/${stem}.json`, root), "utf8"));
    const svg = render(figure, trace);
    const file = fileURLToPath(new URL(`public/${figure.src}`, root));
    if (check) {
      assert.equal(readFileSync(file, "utf8"), svg, `Regenerate ${stem} with npm run charts`);
      assert.equal(readFileSync(file.replace(/\.svg$/, ".webp")).subarray(8, 12).toString(), "WEBP");
      continue;
    }
    writeFileSync(file, svg);
    const raster = await page.evaluate(async ({svg, width, height}) => {
      const img = new Image();
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = width * 2;
      canvas.height = height * 2;
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL("image/webp", 0.96).split(",")[1];
    }, {svg, width: figure.width, height: figure.height});
    writeFileSync(file.replace(/\.svg$/, ".webp"), Buffer.from(raster, "base64"));
  }
} finally {
  await browser?.close();
}
console.log(`${check ? "Verified" : "Rendered"} ${figures.length} material plots.`);
