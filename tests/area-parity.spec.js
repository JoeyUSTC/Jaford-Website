import {test, expect} from '@playwright/test';
import {listedTechnologies, itemsForArea, featuredInstrumentsForArea, featuredItemsForArea} from '../src/technologies.js';
import {resolveRoute} from '../src/routes.js';
import {labConsumableCategories} from '../src/lab-consumables.js';
import {instrumentImages} from '../src/instrument-images.js';

const detailHeroImages = {
  product: '.detail-intro > .product-figure img',
  service: '.service-overview > figure img',
  instrument: 'figure.instrument-detail-photo img',
};

for (const area of listedTechnologies.filter(item => !['battery-technology', 'lab-consumables'].includes(item.id))) {
  test(`${area.name}: every homepage selection belongs to its illustrated directory`, async ({page}) => {
    await page.goto('/');
    const section = page.locator(`#${area.id}`);
    const featured = await section.locator('.sector-card a').evaluateAll(links => links.map(a => ({
      href:a.href, name:a.getAttribute('aria-label'), src:a.querySelector('img')?.src,
      artwork:a.querySelector('.product-artwork')?.getAttribute('style'),
    })));
    expect(featured).toHaveLength(featuredItemsForArea(area).length + featuredInstrumentsForArea(area).length);
    expect(new Set(featured.map(item=>item.href)).size).toBe(featured.length);
    await section.getByRole('heading', {level:2}).getByRole('link').click();
    await expect(page.locator('h1')).toHaveText(area.name);
    const directory = page.locator('.product-module');
    const items = itemsForArea(area);
    const instrumentCount = (area.instrumentGroups || []).reduce((sum, group) => sum + group.instruments.length, 0);
    const total = items.products.length + items.services.length + instrumentCount;
    expect(total).toBeGreaterThanOrEqual(featured.length);
    await expect(directory).toHaveCount(total);
    if (area.id === 'functional-materials') {
      await expect(directory.locator('h2')).toHaveText(['MOFs', 'COFs', 'Functional polymers', 'Ligands', 'Advanced materials', 'Advanced membranes']);
    }
    await expect(page.locator('main a[href*="/imperial-reducer"], main a[href*="/resin-development"], main a[href*="/functional-intermediate-development"]')).toHaveCount(0);
    await expect(page.locator('main a[href^="https://www.jaford.com"]')).toHaveCount(0);
    for (const selected of featured) {
      // Homepage labels can differ from directory titles, so match the route.
      const url = new URL(selected.href);
      const row = directory.filter({has:page.locator(`a[href="${url.pathname}${url.search}"]`)});
      await expect(row).toHaveCount(1);
      await expect(row.locator('img')).toHaveJSProperty('src', selected.src);
      expect(await row.locator('.product-artwork').getAttribute('style')).toBe(selected.artwork);
    }
    for (const selected of featured) {
      await page.goto('/');
      await page.locator(`#${area.id}`).getByRole('link', {name:selected.name,exact:true}).click();
      const url = new URL(selected.href);
      const {item, type} = resolveRoute(url.pathname);
      await expect(page.locator('h1')).toHaveText(item.name);
      const img = page.locator('main ' + detailHeroImages[type]);
      await expect(img).toHaveCount(1);
      await img.evaluate(photo => photo.decode());
      if (type === 'instrument') {
        const family = instrumentImages[item.id].variants.map(file => new URL(file.src, url.origin).href);
        expect(family).toContain(selected.src);
        expect(family).toContain(await img.evaluate(photo => photo.currentSrc));
      } else {
        await expect(img).toHaveJSProperty('src', selected.src);
      }
      await expect(page.locator('.breadcrumbs')).toContainText(area.name);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
      await page.getByRole('navigation',{name:'Breadcrumb'}).getByRole('link',{name:area.name,exact:true}).click();
      await expect(directory).toHaveCount(total);
    }
    const additional = [...items.products, ...items.services].find(item=>!area.featuredIds.includes(item.id));
    if (additional) {
      await directory.getByRole('link',{name:additional.name,exact:true}).click();
      await page.reload();
      await expect(page.locator('h1')).toHaveText(additional.name);
    }
  });
}

test('Lab Consumables shows the approved category directory and matching homepage links', async ({page}) => {
  await page.goto('/');
  const featured = page.locator('#lab-consumables .sector-card a');
  await expect(featured).toHaveCount(6);
  await featured.first().click();
  await expect(page).toHaveURL(/\/lab-consumables\/#tubes-vials$/);
  const cards = page.locator('.lab-category');
  await expect(cards.locator('h2')).toHaveText(labConsumableCategories.map(item => item.name));
  for (const img of await cards.locator('img').all()) {
    await img.scrollIntoViewIfNeeded();
    await img.evaluate(el => el.decode());
  }
  const frames = await cards.locator('.battery-card-image').evaluateAll(items =>
    items.map(el => ({width: el.offsetWidth, height: el.offsetHeight, background: getComputedStyle(el).backgroundColor})));
  expect(frames).toHaveLength(20);
  expect(frames.every(frame => frame.width === frames[0].width && frame.width === frame.height &&
    frame.background === 'rgba(0, 0, 0, 0)')).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
});
