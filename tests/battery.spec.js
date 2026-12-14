import { sectionEntries } from "../src/battery-records.js";
import { electrodeFigures } from "../src/sodium-electrode-grades.js";
import { pouchFigures } from "../src/pouch-measurements.js";
import { expect, test } from "@playwright/test";
import { familySampleRefs } from "../src/battery-product-media.js";
import { batteryGroups } from "../src/battery-directory.js";
import { materialFigures } from "../src/material-figures.js";
import { materialPhotos } from "../src/material-photos.js";
import { materialCollections } from "../src/research-materials.js";

const batteryPath = "/battery-technology/";
const categories = [
  ["Electrode Materials", "electrode-materials"],
  ["Electrolytes", "electrolytes"],
  ["Battery Separators", "battery-separators"],
  ["Electrode Sheets", "electrode-sheets"],
  ["Battery Cells", "battery-cells"],
];

const electrodeMaterialsPath = `${batteryPath}electrode-materials/`;

test("SPA navigation keeps prerendered images at their original asset URLs", async ({ page }) => {
  const misplaced = [];
  page.on("request", request => {
    const path = new URL(request.url()).pathname;
    if (request.resourceType() === "image" && path.startsWith(batteryPath) && path.includes("/images/"))
      misplaced.push(path);
  });
  await page.goto("/");
  const card = page.locator("#battery-technology").getByRole("link", { name: "Electrode Materials", exact: true });
  await card.scrollIntoViewIfNeeded();
  await card.locator("img").evaluate(image => image.decode());
  await card.click();
  await expect(page).toHaveURL(new RegExp(electrodeMaterialsPath + "$"));
  await page.goto("/#/technologies/battery-technology");
  await expect(page).toHaveURL(/\/battery-technology\/$/);
  await page.waitForLoadState("networkidle");
  expect(misplaced).toEqual([]);
});

async function openSection(section) {
  await section.locator(":scope > summary").click();
  await expect(section).toHaveAttribute("open", "");
}

test("the home and Battery Technology directories share five illustrated category links", async ({ page }) => {
  await page.goto("/");
  const home = page.locator("#battery-technology");
  await expect(home.locator(".sector-card h3")).toHaveText(categories.map(([name]) => name));
  const columns = await home.locator(".sector-card").evaluateAll(cards => cards.map(card => card.getBoundingClientRect().width));
  expect(Math.max(...columns) - Math.min(...columns)).toBeLessThan(1);
  if (page.viewportSize().width > 1100) {
    const last = await home.locator(".sector-card").last().boundingBox();
    const grid = await home.locator(".sector-grid").boundingBox();
    expect(Math.abs(last.x + last.width - grid.x - grid.width)).toBeLessThan(1);
  }
  const images = new Map();
  for (const [name, slug] of categories) {
    const card = home.getByRole("link", { name, exact: true });
    expect(await card.evaluate(anchor => new URL(anchor.href).pathname)).toBe(`${batteryPath}${slug}/`);
    const image = card.locator("img");
    await expect(image).toHaveCount(1);
    await expect(image).toHaveAttribute("alt", /illustration$/i);
    images.set(slug, await image.evaluate(element => element.src));
  }
  await home.getByRole("link", { name: "Battery Technology", exact: true }).click();
  await expect(page).toHaveURL(/\/battery-technology\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Battery Technology");

  const directory = page.locator(".battery-directory");
  const links = directory.locator(".battery-group-card");
  expect(await links.evaluateAll(anchors => anchors.map(anchor => new URL(anchor.href).pathname)))
    .toEqual(categories.map(([, slug]) => `${batteryPath}${slug}/`));
  for (const [name, slug] of categories) {
    const card = directory.getByRole("link", { name, exact: true });
    const image = card.locator("img");
    await expect(image).toHaveJSProperty("src", images.get(slug));
    await image.scrollIntoViewIfNeeded();
    expect(await image.evaluate(async element => { await element.decode(); return element.naturalWidth; })).toBeGreaterThan(0);
    await card.click();
    await expect(page).toHaveURL(new RegExp(`/battery-technology/${slug}/$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://jaford.com${batteryPath}${slug}/`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
    await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Battery Technology", exact: true }).click();
    await expect(page).toHaveURL(/\/battery-technology\/$/);
  }
});

test("hard carbon belongs to anodes and collector finishes retain their original bookmarks", async ({ page }) => {
  await page.goto(electrodeMaterialsPath + "#JF-RC-234");
  await expect(page.locator("#anode-powders")).toHaveAttribute("open", "");
  await expect(page.locator("#JF-RC-234")).toHaveCount(1);
  await page.goto(electrodeMaterialsPath + "#carbon-materials");
  await expect(page.locator("#mesoporous-carbon")).toHaveText(/Mesoporous carbon\s*JF-RC-108/i);
  await page.goto(electrodeMaterialsPath + "#JF-CC-330");
  await expect(page).toHaveURL(/electrode-sheets\/#JF-CC-330$/);
  await expect(page.locator("#sheet-finishes #JF-CC-330")).toBeVisible();
  await page.goto(electrodeMaterialsPath + "#JF-CC-331");
  await expect(page.locator("#current-collectors #JF-CC-331")).toBeVisible();
});

test("all electrode sections expose numbered entries without an intermediate disclosure", async ({ page }) => {
  await page.goto(electrodeMaterialsPath);
  const sections = page.locator(".battery-section-body");
  await expect(sections).toHaveCount(5);
  for (const section of await sections.all()) {
    expect(await section.locator(".grade-ref").count()).toBeGreaterThan(0);
    await expect(section.locator("details .grade-list")).toHaveCount(0);
  }
  await page.locator("#carbon-materials > summary").click();
  for (const [id, ref, name] of [["mesoporous-carbon","JF-RC-108","Custom Mesoporous Carbon"],["carbon-nanotube-films","JF-RC-114","Custom Carbon Nanotube Film"]]) {
    const model = page.locator(`#${id} [id="${ref}"]`);
    await expect(model).toBeVisible();
    await expect(model).toContainText(name);
    await expect(model).toContainText(ref);
  }
});

test("an Electrode Materials reference opens all inline disclosures and survives refresh", async ({ page }) => {
  const reference = "JF-CC-310";
  await page.goto(`${electrodeMaterialsPath}#${reference}`);
  const fifth = page.locator(".battery-group-page .battery-section").nth(4);
  const grade = fifth.locator(`details.material-grade[id="${reference}"]`);
  await expect(grade).toHaveCount(1);
  for (const refresh of [false, true]) {
    if (refresh) await page.reload();
    await expect(fifth).toHaveAttribute("open", "");
    await expect(grade.locator("xpath=ancestor::details")).not.toHaveCount(0);
    expect(await grade.locator("xpath=ancestor::details").evaluateAll(details => details.every(item => item.open))).toBe(true);
    await expect(grade).toHaveAttribute("open", "");
    await expect(grade.locator("summary")).toBeInViewport();
    await expect(grade.locator("[data-inquiry], a[href^=mailto]")).toHaveCount(0);
    await expect(page).toHaveURL(new RegExp(`/battery-technology/electrode-materials/#${reference}$`));
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("opening a specification panel keeps its pictured card in place", async ({ page }) => {
    await page.goto(electrodeMaterialsPath);
    const section = page.locator("#cathode-powders");
    const trigger = section.locator(":scope > summary");
    const bounds = () => trigger.evaluate(element => {
      const box = element.getBoundingClientRect();
      return { left: box.x, top: box.y + window.scrollY, width: box.width, height: box.height };
    });
    await trigger.focus();
    const before = await bounds();
    await trigger.press("Enter");
    await expect(section).toHaveAttribute("open", "");
    await expect(section.locator(".battery-section-body")).toBeVisible();
    expect(await bounds()).toEqual(before);
    await expect(trigger).toBeFocused();
    await trigger.press("Space");
    await expect(section).not.toHaveAttribute("open");
    expect(await bounds()).toEqual(before);
  });

  test("every Battery category publishes its pictured subcategories as native inline disclosures", async ({ page }, info) => {
    test.skip(!["desktop", "small-mobile"].includes(info.project.name), "Check the widest and narrowest supported layouts.");
    for (const group of batteryGroups) {
      const response = await page.goto(`${batteryPath}${group.id}/`);
      expect(response.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(group.name);
      const sections = page.locator(".battery-group-page details.battery-section");
      expect(await sections.evaluateAll(items => items.map(item => item.id))).toEqual(group.sections.map(section => section.id));
      const frames = await sections.locator(":scope > summary .battery-tile-art").evaluateAll(items =>
        items.map(item => {
          const art = item.firstElementChild.getBoundingClientRect();
          const tile = item.closest("summary").getBoundingClientRect();
          return { size: art.width, gap: tile.bottom - art.bottom };
        }));
      for (const frame of frames) {
        expect(Math.abs(frame.size - frames[0].size)).toBeLessThan(1);
        expect(Math.abs(frame.gap)).toBeLessThan(1);
      }
      for (const section of await sections.all()) {
        const frame = section.locator(":scope > summary .battery-tile-art > :is(.product-artwork, .battery-card-image)");
        const size = await frame.boundingBox();
        expect(size.width).toBeGreaterThan(100);
        expect(Math.abs(size.width - size.height)).toBeLessThan(1);
        const image = section.locator(":scope > summary img");
        await expect(image).toHaveCount(1);
        await image.scrollIntoViewIfNeeded();
        expect(await image.evaluate(async element => {
          await element.decode();
          return new URL(element.currentSrc).origin === location.origin && element.naturalWidth > 0;
        })).toBe(true);
      }
      await openSection(sections.first());
      await expect(page).toHaveURL(new RegExp(`/battery-technology/${group.id}/$`));
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
    }
  });

  test("one documented grade can be opened and read in place without JavaScript", async ({ page }) => {
    const reference = "JF-RC-201";
    const published = materialCollections["research-carbons"].flatMap(family => family.grades).find(grade => grade.ref === reference);
    await page.goto(electrodeMaterialsPath);
    const grade = page.locator(`.battery-group-page details.material-grade[id="${reference}"]`);
    await expect(grade).toHaveCount(1);
    const ancestors = await grade.locator("xpath=ancestor::details").all();
    expect(ancestors.length).toBeGreaterThan(0);
    for (const section of ancestors) await openSection(section);
    await openSection(grade);
    const specs = grade.getByRole("table");
    for (const [label, value] of published.specs) {
      const row = specs.getByRole("row").filter({ has: page.getByText(label, { exact: true }) });
      await expect(row.getByText(value, { exact: true })).toBeVisible();
    }
    await expect(page).toHaveURL(/\/battery-technology\/electrode-materials\/$/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
  });

  test("Battery subcategories reserve illustrations for navigation and correctly identify sample media", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "Media identity is independent of viewport size.");
    for (const group of batteryGroups) {
      await page.goto(`${batteryPath}${group.id}/`);
      const illustrations = page.locator(".battery-section > summary img");
      await expect(illustrations).toHaveCount(group.sections.length);
      for (const image of await illustrations.all()) await expect(image).toHaveAttribute("alt", /illustration$/i);

      for (const section of group.sections) {
        const body = page.locator(`#${section.id} > .battery-section-body`);
        const families = (materialCollections[section.collection] || []).filter(family => section.families?.includes(family.slug));
        const expected = new Map();
        const entries = sectionEntries(section);
        for (const { ref } of entries) {
          if (materialPhotos[ref]) expected.set(ref, { photo: materialPhotos[ref], exact: true });
        }
        for (const family of families) {
          const ref = familySampleRefs[family.slug];
          const photo = materialPhotos[family.slug];
          if (photo && expected.get(ref)?.photo !== photo) expected.set(ref, { photo, exact: false });
        }
        const photos = await body.locator("figure.material-photo img").evaluateAll(images => images.map(image => ({
          key: image.closest("details.material-grade")?.id,
          src: new URL(image.src).pathname,
          caption: image.closest("figure").querySelector("figcaption")?.textContent.trim(),
          familyLabel: image.closest(".family-spec-evidence")?.querySelector("p")?.textContent,
          alt: image.alt,
        })));
        expect(photos.map(photo => photo.key).sort(), section.id).toEqual([...expected.keys()].sort());
        for (const photo of photos) {
          const approved = expected.get(photo.key);
          expect(photo.src).toBe(`/${approved.photo.src}`);
          expect(photo.alt).toContain(approved.photo.alt);
          if (approved.exact) expect(photo.caption).toContain(photo.key);
          else {
            expect(photo.caption).toBeUndefined();
            expect(photo.familyLabel).toBe("Family example");
          }
        }
        await expect(body.locator(".battery-samples")).toHaveCount(0);
        if (!section.service) await expect(body.locator(".battery-section-links")).toHaveCount(0);
        await expect(body.locator("[data-inquiry], a[href^=mailto]")).toHaveCount(0);
        for (const family of families.filter(family => materialFigures[family.slug])) {
          await expect(body.locator(`details[id="${familySampleRefs[family.slug]}"] .family-spec-evidence .material-plot`))
            .toHaveCount(materialFigures[family.slug].length);
        }
        const figures = families.flatMap(family => materialFigures[family.slug] || []);
        if (section.id === "filled-pouch-cells") figures.push(...pouchFigures);
        for (const option of section.variants || []) if (electrodeFigures[option.option]) figures.push(electrodeFigures[option.option]);
        for (const {ref} of entries) if (electrodeFigures[ref]) figures.push(electrodeFigures[ref]);
        const expectedPlots = figures.map(plot => `/${plot.src}`).sort();
        const plots = body.locator("figure.material-plot img");
        expect(await plots.evaluateAll(images => images.map(image => new URL(image.src).pathname).sort()), section.id).toEqual(expectedPlots);
        await expect(body.locator("img")).toHaveCount(photos.length + expectedPlots.length);
        await expect(body.locator('img[alt$="illustration" i], img[src*="product-placeholder"]')).toHaveCount(0);
      }
    }
  });
});

test("Electrode Sheets separates documented cathodes from anode-sheet services", async ({ page }) => {
  await page.goto(`${batteryPath}electrode-sheets/`);
  const cards = page.locator(".battery-group-page .battery-section");
  expect(await cards.evaluateAll(items => items.map(item => item.id))).toEqual(["cathode-sheets", "anode-sheets", "sheet-finishes"]);
  const cathodes = cards.nth(0);
  await openSection(cathodes);
  await expect(cathodes.locator("details.material-grade > summary > .grade-name")).toHaveText([
    "Double-sided P2 sheet",
  ]);
  const variant = cathodes.locator("details.material-grade").last();
  await openSection(variant);
  await expect(variant.getByRole("table")).toContainText("7.5 × 5.4 cm");
  const anodes = cards.nth(1);
  await openSection(anodes);
  await expect(anodes.locator("table, details.material-grade")).toHaveCount(0);
  await expect(anodes.getByRole("link", { name: "Electrode processing", exact: true })).toBeVisible();
});

test("Battery Separators shows selection context without a product model", async ({ page }) => {
  await page.goto(`${batteryPath}battery-separators/`);
  const section = page.locator("#separator-requirements.battery-section");
  await openSection(section);
  await expect(section.locator("table, .material-grade, .battery-product-option")).toHaveCount(0);
  await expect(section.locator(".battery-section-description")).toContainText("cell chemistry");
  await expect(section.locator("[data-inquiry], a[href^=mailto]")).toHaveCount(0);
});

test("the named prismatic cell shows specifications without a surrogate photo", async ({ page }) => {
  await page.goto("/products/eve-lf100la/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("EVE LF100LA prismatic cell");
  await expect(page.locator("main figure, main img")).toHaveCount(0);
  await expect(page.getByRole("table")).toContainText("3.2 V");
  await expect(page.locator("main [data-inquiry], main a[href^=mailto]")).toHaveCount(0);
});

test("copying a reference and sharing its clean link preserve the active product", async ({page, context}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(electrodeMaterialsPath + "?utm_source=sample#anode-powders");
  const row = page.locator("#JF-RC-201");
  await row.getByRole("button", {name:"Copy JF-RC-201", exact:true}).click();
  await expect(page.locator(".copy-feedback")).toHaveText("JF-RC-201 copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("JF-RC-201");
  await expect(row).not.toHaveAttribute("open");
  await row.getByRole("button", {name:"Copy link to JF-RC-201"}).click();
  await expect(page.locator(".copy-feedback")).toHaveText("Product link copied");
  const url = await page.evaluate(() => navigator.clipboard.readText());
  expect(url).toBe(new URL(electrodeMaterialsPath + "#JF-RC-201", page.url()).href);
  await page.goto(url);
  await expect(row.locator("table")).toBeVisible();
  await expect(row.locator("summary")).toBeInViewport();
  await page.goto("/products/?q=JF-EL-102");
  await page.getByRole("button", {name:"Copy link to JF-EL-102"}).click();
  await expect(page.locator(".copy-feedback")).toHaveText("Product link copied");
  await page.goto(await page.evaluate(() => navigator.clipboard.readText()));
  await expect(page.locator("#JF-EL-102")).toBeInViewport();
});

test("anode grades and model-specific electrolyte open from search and keep their own spec after reload", async ({ page }) => {
  for (const [ref, group, count, value] of [
    ["JF-AP-102", "electrode-materials", 10, "1750 mAh/g"],
    ["JF-RC-236", "electrode-materials", 10, "326.3 mAh/g"],
    ["JF-RC-237", "electrode-materials", 10, "365.7 mAh/g"],
    ["JF-EL-103", "electrolytes", 5, "1.243 ± 0.03 g/mL"],
  ]) {
    await page.goto("/products/?q=" + ref);
    const result = page.locator(".catalog-grade").filter({ hasText: ref });
    await result.getByRole("link", { name: "View spec" }).click();
    const row = page.locator("#" + ref);
    await expect(row.locator("table")).toBeVisible();
    await page.goto(batteryPath + group + "/#" + ref);
    await page.reload();
    await expect(row.locator("table")).toBeVisible();
    await expect(row.locator("tbody tr")).toHaveCount(count);
    await expect(row.locator("tbody")).toContainText(value);
    await expect(row.locator("img")).toHaveCount(group === "electrolytes" ? 0 : 2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
