import { expect, test } from "@playwright/test";
import { materialCollections } from "../src/research-materials.js";

const collections = [
  { id: "research-carbons", title: "Research Carbons", ref: "JF-RC-103" },
  { id: "current-collectors", title: "Current Collectors", ref: "JF-CC-301" },
];

function expectGradeEmail(href, ref) {
  const draft = new URL(href);
  expect(draft.protocol).toBe("mailto:");
  expect(draft.pathname).toBe("info@jaford.com");
  expect(draft.searchParams.get("subject")).toContain(ref);
  expect(draft.searchParams.get("body")).toContain(ref);
  return draft;
}

test("the homepage and Battery Technology lead to the public material collections", async ({ page }) => {
  await page.goto("/");
  const battery = page.locator("main #battery-technology");
  await battery.getByRole("link", { name: "Research Carbons", exact: true }).click();
  await expect(page).toHaveURL(/\/products\/research-carbons\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Research Carbons");
  await page.goBack();
  await battery.getByRole("link", { name: "Browse all" }).click();
  await expect(page).toHaveURL(/\/battery-technology\/$/);
  await page.getByRole("main").getByRole("link", { name: "Current Collectors", exact: true }).click();
  await expect(page).toHaveURL(/\/products\/current-collectors\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Current Collectors");
});

for (const { id, title, ref } of collections) {
  test(`${title} exposes each public reference and opens a shareable grade without overflow`, async ({ page }) => {
    const families = materialCollections[id];
    const grades = families.flatMap(family => family.grades);
    const family = families.find(item => item.grades.some(grade => grade.ref === ref));
    const selected = family.grades.find(grade => grade.ref === ref);
    await page.goto(`/products/${id}/#${ref}`);
    const main = page.getByRole("main");
    const gradeRows = main.locator('details[id^="JF-"]');
    expect((await gradeRows.evaluateAll(items => items.map(item => item.id))).sort()).toEqual(grades.map(grade => grade.ref).sort());
    const row = main.locator(`[id="${family.slug}"] details[id="${ref}"]`);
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
      await row.locator("summary").first().click();
      const enquiry = row.locator(".grade-enquiry");
      await expect(enquiry).toBeVisible();
      expectGradeEmail(await enquiry.getAttribute("href"), ref);
    }
  });
});
