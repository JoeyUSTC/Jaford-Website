import {test, expect} from '@playwright/test';
import {listedTechnologies, itemsForArea, featuredInstrumentsForArea, featuredItemsForArea} from '../src/technologies.js';
import {resolveRoute} from '../src/routes.js';

for (const area of listedTechnologies) {
  test(`${area.name}: every homepage selection belongs to its illustrated directory`, async ({page}) => {
    await page.goto('/');
    const section = page.locator(`#${area.id}`);
    const featured = await section.locator('.sector-card a').evaluateAll(links => links.map(a => ({
      href:a.href, name:a.getAttribute('aria-label'), src:a.querySelector('img')?.src,
      artwork:a.querySelector('.product-artwork')?.getAttribute('style'),
    })));
    expect(featured).toHaveLength(featuredItemsForArea(area).length + featuredInstrumentsForArea(area).length);
    expect(new Set(featured.map(item=>item.href)).size).toBe(featured.length);
    await section.getByRole('link', {name:'Browse all',exact:true}).click();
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
      if (url.hash) {
        const instrument = page.locator(url.hash);
        await expect(instrument.getByRole('heading', {name:selected.name,exact:true})).toBeVisible();
        if (selected.src) await expect(instrument.locator('img')).toHaveJSProperty('src', selected.src);
        else await expect(instrument.locator('img')).toHaveCount(0);
        continue;
      }
      const row = directory.filter({has:page.locator(`a[href="${url.pathname}${url.search}"]`)});
      await expect(row).toHaveCount(1);
      await expect(row.locator('img')).toHaveJSProperty('src', selected.src);
      expect(await row.locator('.product-artwork').getAttribute('style')).toBe(selected.artwork);
    }
    for (const selected of featured) {
      await page.goto('/');
      await page.locator(`#${area.id}`).getByRole('link', {name:selected.name,exact:true}).click();
      const url = new URL(selected.href);
      if (url.hash) {
        await expect(page).toHaveURL(selected.href);
        await expect(page.locator(url.hash).getByRole('heading', {name:selected.name,exact:true})).toBeInViewport();
        continue;
      }
      const item = resolveRoute(url.pathname).item;
      await expect(page.locator('h1')).toHaveText(item.name);
      const img = page.locator('.detail-page figure img');
      await expect(img).toHaveJSProperty('src', selected.src);
      await expect.poll(()=>img.evaluate(el=>el.complete && el.naturalWidth>0)).toBe(true);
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
