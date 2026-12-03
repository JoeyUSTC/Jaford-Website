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

async function openMaterialDetails(row) {
  const group = row.locator("xpath=ancestor::details[1]");
  if (await group.count() && await group.getAttribute("open") === null) await group.locator("summary").first().click();
  await row.locator("summary").first().click();
  await expect(row).toHaveAttribute("open", "");
}

test("the homepage and Battery Technology lead to the public material collections", async ({ page }) => {
  const carbonTitle = collections[0].title;
  await page.goto("/");
  const battery = page.locator("main #battery-technology");
  await battery.getByRole("link", { name: carbonTitle, exact: true }).click();
  await expect(page).toHaveURL(/\/products\/research-carbons\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(carbonTitle);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://jaford.com/products/research-carbons/");
  await page.goBack();
  await battery.getByRole("link", { name: "Browse all" }).click();
  await expect(page).toHaveURL(/\/battery-technology\/$/);
  await page.getByRole("main").getByRole("link", { name: "Current Collectors", exact: true }).click();
  await expect(page).toHaveURL(/\/products\/current-collectors\/$/);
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
    const gradeRows = main.locator('details[id^="JF-"]');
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

  test("public carbon and collector figures remain local, accessible and qualitative", async ({ page }, info) => {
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
        if (plots.length) await expect(section.locator(".material-measurements")).toContainText(/qualitative|axis scales are omitted/i);
        for (const plot of plots) {
          const photo = page.getByRole("img", { name: plot.alt, exact: true });
          const figure = rendered.filter({ has: photo });
          const image = figure.getByRole("img", { name: plot.alt, exact: true });
          await expect(figure.locator("figcaption")).toContainText(plot.caption);
          const labels = `${await image.getAttribute("alt")} ${await figure.textContent()}`;
          for (const label of [plot.xAxis, plot.yAxis]) {
            expect(label).toMatch(/[a-z]/i);
            expect(label).not.toMatch(/\(\s*(?:V|mV|A|mA|s|nm|µm|°|Hz|a\.u\.|mA\s*h\s*\/\s*g)\s*\)/);
            expect(labels).toContain(label);
          }
          await expectLocalImage(page, image, plot);
          seenPlots.add(family.slug);
        }

        for (const key of [family.slug, ...family.grades.map(grade => grade.ref)]) {
          const photo = materialPhotos[key];
          if (!photo) continue;
          const scope = key === family.slug ? section : section.locator(`details[id="${key}"]`);
          if (key !== family.slug) await openMaterialDetails(scope);
          const figure = scope.locator(key === family.slug ? ".family-intro figure.material-photo" : "figure.material-photo");
          const image = figure.getByRole("img", { name: photo.alt, exact: true });
          await expectLocalImage(page, image, photo);
          seenPhotos.add(key);
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
    }
    expect(seenPlots.size).toBeGreaterThan(0);
    expect(seenPhotos.size).toBeGreaterThan(0);
    expect([...seenPlots].sort()).toEqual(Object.keys(materialFigures).sort());
    expect([...seenPhotos].sort()).toEqual(Object.keys(materialPhotos).sort());
  });
});
