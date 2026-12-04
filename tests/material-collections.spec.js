import { expect, test } from "@playwright/test";
import { materialFigures } from "../src/material-figures.js";
import { materialPhotos } from "../src/material-photos.js";
import { materialCollections } from "../src/research-materials.js";

const collections = [
  { id: "research-carbons", title: "Electrode & Porous Carbons", ref: "JF-RC-103" },
  { id: "current-collectors", title: "Current Collectors", ref: "JF-CC-301" },
];
const nestedOption = "JF-CC-330";

function expectGradeEmail(href, ref) {
  const draft = new URL(href);
  expect(draft.protocol).toBe("mailto:");
  expect(draft.pathname).toBe("info@jaford.com");
  expect(draft.searchParams.get("subject")).toContain(ref);
  expect(draft.searchParams.get("body")).toContain(ref);
  return draft;
}

async function expectLocalImage(page, image, asset) {
  await expect(image).toHaveAttribute("width", String(asset.width));
  await expect(image).toHaveAttribute("height", String(asset.height));
  await image.scrollIntoViewIfNeeded();
  const current = await image.evaluate(async element => {
    await element.decode();
    return { src: element.currentSrc, width: element.naturalWidth, height: element.naturalHeight };
  });
  const origin = new URL(page.url()).origin;
  const approved = [asset, ...(asset.variants || [])].map(candidate => new URL(candidate.src, origin).href);
  expect(approved).toContain(current.src);
  expect(new URL(current.src).origin).toBe(origin);
  expect(current.width).toBeGreaterThan(0);
  expect(current.height).toBeGreaterThan(0);
}

async function expectMeasuredPlot(page, plot) {
  const url = new URL(plot.src, new URL(page.url()).origin);
  const response = await page.request.get(url.href);
  expect(response.ok(), plot.src).toBe(true);
  expect(response.headers()["content-type"]).toContain("image/svg+xml");
  const svg = await page.evaluate(markup => {
    const chart = new DOMParser().parseFromString(markup, "image/svg+xml");
    const text = selector => chart.querySelector(selector)?.textContent.trim();
    const tickLabels = [...chart.querySelectorAll(".x-tick text, text.x-tick")];
    const numeric = value => Number(value.trim().replaceAll("−", "-").replaceAll(",", ""));
    return {
      xLabel: text(".x-axis-label"),
      yLabel: text(".y-axis-label"),
      ticks: tickLabels.map(label => ({ value: numeric(label.textContent), x: Number(label.getAttribute("x")) })),
      otherNumericLabels: [...chart.querySelectorAll("text")]
        .filter(label => !tickLabels.includes(label) && label.textContent.trim() && Number.isFinite(numeric(label.textContent)))
        .map(label => label.textContent.trim()),
      traceColors: [...chart.querySelectorAll(".trace")].map(trace => trace.getAttribute("stroke")),
    };
  }, await response.text());

  expect(svg.xLabel).toContain(plot.xAxis);
  if (plot.xUnit) expect(svg.xLabel).toContain(plot.xUnit);
  expect(svg.yLabel).toBe(plot.yAxis);
  expect(svg.otherNumericLabels).toEqual([]);
  expect([...new Set(svg.traceColors)]).toEqual(["#3b6ea5"]);

  expect(["linear", "log10"]).toContain(plot.xScale);
  const [left, right] = plot.xDomain;
  expect(Number.isFinite(left) && Number.isFinite(right)).toBe(true);
  expect(left).not.toBe(right);
  const direction = Math.sign(plot.xDomain[1] - plot.xDomain[0]);
  const ticks = svg.ticks.sort((first, next) => first.x - next.x);
  expect(ticks.length).toBeGreaterThanOrEqual(plot.xScale === "log10" ? 3 : 2);
  expect(ticks.map(tick => tick.value)).toEqual([...plot.xTicks].sort((first, next) => direction * (first - next)));
  expect(ticks.every(tick => tick.value >= Math.min(left, right) && tick.value <= Math.max(left, right))).toBe(true);
  expect(ticks.every((tick, index) => index === 0 || tick.x > ticks[index - 1].x)).toBe(true);
  const scale = plot.xScale === "log10" ? Math.log10 : value => value;
  const first = ticks[0];
  const last = ticks.at(-1);
  for (const tick of ticks) {
    const position = (tick.x - first.x) / (last.x - first.x);
    const expected = (scale(tick.value) - scale(first.value)) / (scale(last.value) - scale(first.value));
    expect(position).toBeCloseTo(expected, 2);
  }
}

async function openMaterialDetails(row) {
  const group = row.locator("xpath=ancestor::details[1]");
  if (await group.count() && await group.getAttribute("open") === null) await group.locator("summary").first().click();
  await row.locator("summary").first().click();
  await expect(row).toHaveAttribute("open", "");
}

test("the product catalog and related links still lead to the public material collections", async ({ page }) => {
  const carbonTitle = collections[0].title;
  await page.goto("/products/");
  const catalog = page.getByRole("main");
  await catalog.getByRole("link", { name: carbonTitle, exact: true }).click();
  await expect(page).toHaveURL(/\/products\/research-carbons\/\?from=catalog/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(carbonTitle);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://jaford.com/products/research-carbons/");
  await page.goBack();
  await expect(page).toHaveURL(/\/products\/$/);
  await catalog.getByRole("link", { name: "Current Collectors", exact: true }).click();
  await expect(page).toHaveURL(/\/products\/current-collectors\/\?from=catalog/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Current Collectors");
  await expect(page.getByRole("navigation", { name: "Related materials" }).getByRole("link", {
    name: carbonTitle,
    exact: true,
  })).toHaveAttribute("href", "/products/research-carbons/");
});

test("the standalone Hard Carbon link lands on the sodium-ion family in the existing carbon collection", async ({ page }) => {
  await page.goto("/products/hard-carbon/");
  const details = page.getByRole("navigation", { name: "Related materials" });
  await details.getByRole("link", { name: /hard-carbon grades/i }).click();
  await expect(page).toHaveURL(/\/products\/research-carbons\/#sodium-ion-hard-carbon$/);
  const family = page.locator("#sodium-ion-hard-carbon.material-family");
  await expect(family.getByRole("heading", { name: "Sodium-Ion Hard Carbon" })).toBeInViewport();
  await expect(family.locator(".material-grade")).toHaveCount(
    materialCollections["research-carbons"].find(item => item.slug === "sodium-ion-hard-carbon").grades.length,
  );
});

test("an existing current-collector option link opens its group and the referenced option", async ({ page }) => {
  await page.goto(`/products/current-collectors/#${nestedOption}`);
  const option = page.locator(`.material-selections[data-kind="option"] details[id="${nestedOption}"]`);
  await expect(option.locator("xpath=ancestor::details[1]")).toHaveAttribute("open", "");
  await expect(option).toHaveAttribute("open", "");
  await expect(option.locator("summary")).toBeInViewport();
  const enquiry = option.locator(".grade-enquiry");
  await expect(enquiry).toBeVisible();
  expectGradeEmail(await enquiry.getAttribute("href"), nestedOption);
});

for (const { id, title, ref } of collections) {
  test(`${title} exposes each public reference and opens a shareable grade without overflow`, async ({ page }) => {
    const families = materialCollections[id];
    const grades = families.flatMap(family => family.grades);
    const family = families.find(item => item.grades.some(grade => grade.ref === ref));
    const selected = family.grades.find(grade => grade.ref === ref);
    await page.goto(`/products/${id}/#${ref}`);
    const main = page.getByRole("main");
    const index = main.getByRole("navigation", { name: "Material families" });
    await expect(index.getByRole("heading", { name: family.group, exact: true })).toBeVisible();
    await expect(index.getByRole("link", { name: family.name, exact: true })).toHaveAttribute("href", `#${family.slug}`);
    const gradeRows = main.locator('.material-grade[id^="JF-"]');
    expect((await gradeRows.evaluateAll(items => items.map(item => item.id))).sort()).toEqual(grades.map(grade => grade.ref).sort());
    const row = main.locator(`[id="${family.slug}"] .material-selections[data-kind="${selected.kind}"] details[id="${ref}"]`);
    await expect(row).toHaveAttribute("open", "");
    const summary = row.locator("summary").first();
    await expect(summary).toContainText(selected.variant);
    await expect(summary).toContainText(ref);
    await expect(summary).toBeInViewport();
    if (selected.specs.length) {
      await expect(row.locator("table")).toBeVisible();
      for (const [parameter, value] of selected.specs) {
        const specRow = row.getByRole("row").filter({ has: page.getByText(parameter, { exact: true }) });
        await expect(specRow.getByText(value, { exact: true })).toBeVisible();
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(row).not.toHaveAttribute("open");
    await page.keyboard.press("Space");
    await expect(row).toHaveAttribute("open", "");
    await expect(row.locator(".grade-enquiry")).toBeVisible();
    expect(JSON.stringify(families)).not.toMatch(/"(sourceModel|zhName|sourcePage|notes)"\s*:/);
    await expect(main).not.toContainText(/\p{Script=Han}/u);
  });

  test(`${title} prepares an editable grade-specific enquiry locally`, async ({ page }) => {
    await page.goto(`/products/${id}/#${ref}`);
    const enquiry = page.locator(`#${ref} .grade-enquiry`);
    expectGradeEmail(await enquiry.getAttribute("href"), ref);
    await enquiry.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("textbox", { name: /Product \/ service/ })).toHaveValue(new RegExp(ref));
    const requests = [];
    page.on("request", request => {
      if (!["GET", "HEAD", "OPTIONS"].includes(request.method())) requests.push(request.url());
    });
    await dialog.getByLabel("Your name").fill("Materials Researcher");
    await dialog.getByLabel("Work email").fill("research@example.com");
    await dialog.getByLabel("Your requirements").fill("Please confirm availability for a laboratory trial.");
    await dialog.getByRole("button", { name: "Prepare my inquiry" }).click();
    await expect(dialog.locator("#inquiry-result")).toContainText("Nothing has been sent.");
    const draft = expectGradeEmail(await dialog.getByRole("link", { name: "Open email draft" }).getAttribute("href"), ref);
    expect(draft.searchParams.get("body")).toContain("laboratory trial");
    expect(requests).toEqual([]);
    await dialog.getByRole("button", { name: "Edit your inquiry" }).click();
    await expect(dialog.getByLabel("Your requirements")).toHaveValue("Please confirm availability for a laboratory trial.");
  });
}

test.describe("with JavaScript disabled", () => {
  test.use({ javaScriptEnabled: false });

  test("customers can read grades and prepare a referenced email from both collections", async ({ page }) => {
    for (const { id, ref } of collections) {
      await page.goto(`/products/${id}/`);
      const row = page.locator(`details[id="${ref}"]`);
      await openMaterialDetails(row);
      const enquiry = row.locator(".grade-enquiry");
      await expect(enquiry).toBeVisible();
      expectGradeEmail(await enquiry.getAttribute("href"), ref);
    }
    await page.goto("/products/current-collectors/");
    const option = page.locator(`details[id="${nestedOption}"]`);
    await openMaterialDetails(option);
    await expect(option.locator(".grade-enquiry")).toBeVisible();
    expectGradeEmail(await option.locator(".grade-enquiry").getAttribute("href"), nestedOption);
  });

  test("public carbon and collector figures load locally with accessible measured horizontal axes", async ({ page }, info) => {
    test.skip(!["desktop", "small-mobile"].includes(info.project.name), "Cover wide and narrow layouts.");
    test.setTimeout(60_000);
    const seenPlots = new Set();
    const seenPhotos = new Set();
    for (const { id } of collections) {
      await page.goto(`/products/${id}/`);
      for (const family of materialCollections[id]) {
        const section = page.locator(`.material-family[id="${family.slug}"]`);
        const plots = materialFigures[family.slug] || [];
        const rendered = section.locator("figure.material-plot");
        await expect(rendered).toHaveCount(plots.length);
        for (const plot of plots) {
          const photo = page.getByRole("img", { name: plot.alt, exact: true });
          const figure = rendered.filter({ has: photo });
          const image = figure.getByRole("img", { name: plot.alt, exact: true });
          await expect(figure.locator("figcaption")).toContainText(plot.caption);
          const labels = figure.locator(".plot-axes");
          await expect(labels).toContainText(plot.xAxis);
          await expect(labels).toContainText(plot.yAxis);
          if (plot.xUnit) await expect(labels).toContainText(plot.xUnit);
          await expectLocalImage(page, image, plot);
          await expectMeasuredPlot(page, plot);
          seenPlots.add(plot.src);
        }

        for (const key of [family.slug, ...family.grades.map(grade => grade.ref)]) {
          const photo = materialPhotos[key];
          if (!photo) continue;
          const scope = key === family.slug ? section : section.locator(`details[id="${key}"]`);
          if (key !== family.slug) await openMaterialDetails(scope);
          const figure = scope.locator(key === family.slug ? ".family-intro figure.material-photo" : "figure.material-photo");
          const image = figure.getByRole("img", { name: photo.alt, exact: true });
          const caption = figure.locator("figcaption");
          if (key === family.slug) {
            await expect(caption).toContainText(/^Family example\b/);
            const sample = family.grades.find(({ ref }) => materialPhotos[ref] === photo);
            if (sample) await expect(caption).toContainText(sample.ref);
          } else await expect(caption).toContainText(key);
          await expectLocalImage(page, image, photo);
          seenPhotos.add(key);
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
    }
    expect(seenPlots.size).toBe(7);
    expect(seenPhotos.size).toBeGreaterThan(0);
    expect([...seenPlots].sort()).toEqual(Object.values(materialFigures).flat().map(plot => plot.src).sort());
    expect([...seenPhotos].sort()).toEqual(Object.keys(materialPhotos).sort());
  });
});
