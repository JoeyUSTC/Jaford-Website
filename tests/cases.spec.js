import { test, expect } from "@playwright/test";
import { cases, unnumberedCases } from "../src/cases.js";

test("case stories retain their URLs and show the narrative without promotional panels", async ({ page }) => {
  await page.goto("/#/cases");
  await page.locator('.completed-project-list a').first().click();
  for (const item of cases) {
    await page.goto(`/#/cases/${item.id}`);
    await page.reload();
    await expect(page.locator("h1")).toHaveText(item.title);
    await expect(page.locator(".case-narrative")).toHaveText(item.story);
    if (item.projectCode) await expect(page.locator(".case-study .project-code")).toContainText(item.projectCode);
    await expect(page.locator(".case-study aside, .case-study button, .case-study a[href^=\"/services/\"]")).toHaveCount(0);
    await expect(page.getByText("Project at a glance", {exact: true})).toHaveCount(0);
    await expect(page.locator(".case-study h2, .case-study .detail-description")).toHaveCount(0);
    await expect(page.locator(".case-narrative > p")).toHaveCount(1);
    await expect(page.getByRole("link", {name: "All case studies", exact:true})).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
  }
  await page.getByRole("navigation", {name: "Breadcrumb"}).getByRole("link", {name: "Case studies", exact:true}).click();
  await expect(page.locator(".case-summary")).toHaveCount(cases.length);
  await page.goto("/#/cases/missing");
  await expect(page.locator("h1")).toHaveText("Page not found");
});

test("product category navigation filters the quote-only modules", async ({page}) => {
  await page.goto("/#/products");
  await page.getByRole("navigation", {name:"Product categories"}).getByRole("link", {name:/Binders & electrolytes/}).click();
  await expect(page.locator(".product-module")).toHaveCount(2);
  await expect(page.getByLabel("Category",{exact:true})).toHaveValue("binders-electrolytes");
  await expect(page.locator('.catalog-sidebar a[aria-current="page"]')).toContainText("Binders & electrolytes");
  await expect(page.locator(".quote-label")).toHaveCount(0);
});


test("homepage case collection scrolls and opens the new validation stories", async ({page}) => {
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  const track=page.locator("#case-track");
  await expect(track.locator("article")).toHaveCount(cases.length);
  await expect(track.getByRole("link", {name: "Read more", exact:true})).toHaveCount(0);
  await expect(track.locator(".case-meta")).toHaveCount(0);
  await expect(page.locator("main > section").nth(1)).toHaveAttribute("id", "project-cases");
  await expect(track.locator(".project-code")).toHaveText(cases.map(item => item.projectCode));
  const confirmedCodes = cases.map(item => item.projectCode);
  expect(confirmedCodes.sort()).toEqual(["PBT005", "PBT012", "PBT017", "PBT018", "PBT040", "PBT042", "PBT054", "PFM014", "PFM016", "PFM044"]);
  expect(new Set(confirmedCodes).size).toBe(confirmedCodes.length);
  for (const item of cases) expect(item.projectCode).toMatch(/^(PBT|PFM)\d{3}$/);
  await expect(page.getByRole("button",{name:"Previous cases",exact:true})).toBeDisabled();
  await page.getByRole("button",{name:"Next cases",exact:true}).click();
  await expect.poll(()=>track.evaluate(el=>el.scrollLeft)).toBeGreaterThan(50);
  await page.getByRole("button",{name:"Previous cases",exact:true}).click();
  await expect.poll(()=>track.evaluate(el=>el.scrollLeft)).toBeLessThan(3);
  await track.evaluate(el => el.scrollTo({left: el.scrollWidth, behavior: "instant"}));
  await expect(page.getByRole("button", {name:"Next cases", exact:true})).toBeDisabled();
  await track.getByRole("link", {name:cases.at(-1).title, exact:true}).click();
  await expect(page.locator("h1")).toHaveText(cases.at(-1).title);
  await page.goto("/");
  await track.getByRole("link",{name:cases[0].title,exact:true}).click();
  await expect(page.locator("h1")).toHaveText(cases[0].title);
  await page.goto("/#/cases/sodium-ion-pouch-validation");
  await expect(page.locator(".case-narrative")).toContainText("differed from the customer’s initial expectations");
  await page.goto("/#/cases");
  await expect(page.locator(".case-summary")).toHaveCount(cases.length);
  await expect(page.locator("main")).not.toContainText("400 Wh/kg");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
});


test("merged orders use one case and unnumbered legacy URLs remain available", async ({page}) => {
  await page.goto("/#/cases/electrolyte-validation-platform");
  await expect(page).toHaveURL(/\/cases\/small-batch-dry-pouch-cells\/$/);
  await expect(page.locator(".project-code")).toHaveText("PBT017");
  await expect(page.locator(".case-narrative")).toContainText("two related orders");
  await expect(page.locator(".case-narrative")).toContainText("electrolyte");
  for (const item of unnumberedCases) {
    await page.goto(`/#/cases/${item.id}`);
    await expect(page.locator("h1")).toHaveText(item.title);
    await expect(page.locator(".project-code")).toHaveCount(0);
  }
  for (const route of ["/", "/#/cases"]) {
    await page.goto(route);
    await expect(page.locator(".case-summary")).toHaveCount(10);
    for (const item of unnumberedCases) await expect(page.locator(`.case-summary a[href="/cases/${item.id}/"]`)).toHaveCount(0);
    await expect(page.locator('.case-summary a[href="/cases/electrolyte-validation-platform/"]')).toHaveCount(0);
    await expect(page.locator("main")).not.toContainText("XX");
  }
});

for (const [area, prefix, directorySelector] of [
  ['battery-technology', 'PBT', '.product-module'],
  ['functional-materials', 'PFM', '.capability-card'],
]) {
  test(`${area} leads with only its own project stories before the full directory`, async ({page}) => {
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(`/#/technologies/${area}`);
    const selected = cases.filter(item=>item.projectCode.startsWith(prefix));
    const track = page.locator('#case-track');
    await expect(track.locator('.project-code')).toHaveText(selected.map(item=>item.projectCode));
    await expect(track.locator('.case-excerpt')).toHaveText(selected.map(item=>item.summary));
    await expect(page.locator('.hero-description')).toHaveCount(0);
    await expect(page.locator('main > section').nth(1)).toHaveAttribute('id','project-cases');
    await expect(page.locator('.area-cases + .catalog-section')).toBeAttached();
    await expect(page.locator(directorySelector).first()).toBeAttached();
    const overflow = await track.evaluate(el=>el.scrollWidth > el.clientWidth + 2);
    await expect(page.getByRole('button',{name:'Previous cases',exact:true})).toBeDisabled();
    if (overflow) {
      await page.getByRole('button',{name:'Next cases',exact:true}).click();
      await expect.poll(()=>track.evaluate(el=>el.scrollLeft)).toBeGreaterThan(30);
      await page.getByRole('button',{name:'Previous cases',exact:true}).click();
      await expect.poll(()=>track.evaluate(el=>el.scrollLeft)).toBeLessThan(3);
      await track.focus();
      await page.keyboard.press('ArrowRight');
      await expect.poll(()=>track.evaluate(el=>el.scrollLeft)).toBeGreaterThan(0);
    } else {
      await expect(page.getByRole('button',{name:'Next cases',exact:true})).toBeDisabled();
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
    await track.getByRole('link',{name:selected[0].title,exact:true}).click();
    await expect(page.locator('.case-narrative')).toHaveText(selected[0].story);
    await page.goBack();
    await expect(track.locator('.project-code')).toHaveText(selected.map(item=>item.projectCode));
    await page.reload();
    await expect(track.locator('.project-code')).toHaveText(selected.map(item=>item.projectCode));
  });
}

test('unlisted testing keeps its offerings and the historical category URL still works', async ({page}) => {
  await page.goto('/#/technologies/testing-characterization');
  await expect(page).toHaveURL(/\/testing\/$/);
  await expect(page.locator('h1')).toHaveText('Testing');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /^noindex,/);
  await expect(page.locator('.hero-description, .area-services .area-services-heading, #case-track')).toHaveCount(0);
  await expect(page.locator('.capability-card h2')).toHaveText(['Li-ion & solid-state batteries', 'Pouch cell testing', 'Battery testing']);
  await expect(page.locator('#instrument-c24')).toContainText('CH Instruments CHI660D');
  await page.goto('/testing-characterization/?utm_source=old');
  await expect(page).toHaveURL(/\/testing\/\?utm_source=old$/);
  await expect(page.locator('h1')).toHaveText('Testing');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /^noindex,/);
  await page.getByRole('link', {name:'Battery testing',exact:true}).click();
  await expect(page.locator('h1')).toHaveText('Battery testing');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /^noindex,/);
});

test('approved instrument directory is distinct from unlisted equipment and historical services', async ({page}) => {
  await page.route('https://cec.ustc.edu.cn/_upload/article/images/**', route => route.abort());
  await page.goto('/characterization/');
  await expect(page.locator('h1')).toHaveText('Characterization');
  await expect(page.locator('.instrument-card')).toHaveCount(27);
  await expect(page.locator('#instrument-c24')).toHaveCount(0);
  await expect(page.locator('#instrument-c01 .instrument-models li')).toHaveText(['Rigaku SmartLab SE', 'Rigaku SmartLab']);
  await expect(page.locator('#instrument-c01 h3')).toBeVisible();
  await expect(page.locator('#instrument-c18 .instrument-models li')).toHaveText('Shimadzu DTG-60H');
  await expect(page.locator('#instrument-c26 .instrument-models li')).toHaveText('SPECS');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /^index,/);
  await page.goto('/equipment-supplies/');
  await expect(page.locator('h1')).toHaveText('Equipment & Supplies');
  await expect(page.locator('.product-module')).toHaveCount(10);
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /^noindex,/);
  await page.goto('/services/sem-tem-characterization/');
  await expect(page.locator('h1')).toHaveText('SEM & TEM');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /^noindex,/);
  await page.goto('/products/?category=lab-supplies&q=Electrochemical+Workstation');
  await expect(page.locator('select[name=category] option[value=lab-supplies]')).toHaveCount(0);
  await expect(page.locator('.product-module')).toHaveCount(0);
});

test('instrument photos and card text lead to readable model details', async ({page}) => {
  await page.route('https://cec.ustc.edu.cn/_upload/article/images/**', route => route.fulfill({
    contentType: 'image/svg+xml',
    body: '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450"/>',
  }));
  await page.goto('/');
  const title = 'Powder X-ray Diffractometer (XRD)';
  const homeCard = page.locator('#characterization').getByRole('link', {name:title,exact:true});
  await homeCard.locator('img').click();
  await expect(page).toHaveURL(/\/instruments\/powder-x-ray-diffractometer\/$/);
  await expect(page.getByRole('heading', {level:1})).toHaveText(title);
  await page.reload();
  await expect(page.locator('.instrument-summary .instrument-models li')).toHaveText(['Rigaku SmartLab SE', 'Rigaku SmartLab']);
  await expect(page.getByRole('table', {name:'Technical specifications for Rigaku SmartLab SE',exact:true})).toBeVisible();
  await expect(page.locator('.instrument-functions li').first()).toBeVisible();
  const photo = page.locator('.instrument-detail-photo img');
  await expect(photo).toHaveAttribute('loading', 'eager');
  const photoLayout = await photo.evaluate(img => {
    const styles = getComputedStyle(img);
    const retained = img.getBoundingClientRect().width / img.parentElement.getBoundingClientRect().width;
    return {fit:styles.objectFit, retained};
  });
  expect(photoLayout.fit).toBe('contain');
  expect(photoLayout.retained).toBeGreaterThanOrEqual(0.8);
  expect(photoLayout.retained).toBeLessThanOrEqual(0.9);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);

  await page.getByRole('navigation', {name:'Breadcrumb'}).getByRole('link', {name:'Characterization'}).click();
  await expect(page).toHaveURL(/\/characterization\/#instrument-c01$/);
  const directoryCard = page.locator('#instrument-c01').getByRole('link', {name:title,exact:true});
  await expect(directoryCard.locator('img')).toHaveAttribute('loading', 'lazy');
  await directoryCard.focus();
  await directoryCard.press('Enter');
  await expect(page.getByRole('heading', {level:1})).toHaveText(title);

  await page.goto('/testing/');
  await page.locator('#instrument-c24 h3').click();
  await expect(page).toHaveURL(/\/instruments\/electrochemical-workstation\/$/);
  await expect(page.locator('.instrument-summary .instrument-models li')).toHaveText('CH Instruments CHI660D');
  await page.getByRole('navigation', {name:'Breadcrumb'}).getByRole('link', {name:'Testing'}).click();
  await expect(page).toHaveURL(/\/testing\/#instrument-c24$/);
});
