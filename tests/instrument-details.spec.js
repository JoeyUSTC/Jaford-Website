import { test, expect } from '@playwright/test';
import { testingInstrumentGroups, characterizationInstrumentGroups } from '../src/instruments.js';
import { instrumentImages } from '../src/instrument-images.js';
import { instrumentPath } from '../src/instrument-directory.js';
import { instrumentProfiles } from '../src/instrument-profiles.js';

test.use({ javaScriptEnabled: false });

// Decode the browser's actual srcset choice. CSS pixel dimensions may be
// density-corrected by the browser, so check pixel dimensions on the bitmap.
async function checkPhoto(image, id) {
  await image.scrollIntoViewIfNeeded();
  const decoded = await image.evaluate(async img => {
    await img.decode();
    const resource = await fetch(img.currentSrc);
    const bitmap = await createImageBitmap(await resource.blob());
    const dimensions = [bitmap.width, bitmap.height];
    bitmap.close();
    return {url: img.currentSrc, origin: location.origin, dimensions};
  });
  const variant = instrumentImages[id].variants.find(file =>
    new URL(file.src, decoded.origin).href === decoded.url);
  expect(variant, `${id} loaded an approved local rendition: ${decoded.url}`).toBeDefined();
  expect(new URL(decoded.url).origin).toBe(decoded.origin);
  expect(decoded.dimensions).toEqual([variant.width, variant.height]);
}

for (const [directory, groups] of [
  ['testing', testingInstrumentGroups],
  ['characterization', characterizationInstrumentGroups],
]) {
  test(`${directory} instrument cards and model details work without JavaScript`, async ({page}) => {
    test.slow();
    const instruments = groups.flatMap(group => group.instruments);
    await page.goto(`/${directory}/`);
    const cards = page.locator('main article.instrument-card');
    expect(await cards.evaluateAll(list => list.map(card => card.id))).toEqual(
      instruments.map(item => `instrument-${item.id.toLowerCase()}`),
    );

    for (const {id, name, models} of instruments) {
      const anchor = `instrument-${id.toLowerCase()}`;
      const link = page.locator(`#${anchor}`).getByRole('link', {name, exact:true});
      const image = link.locator('img');
      await expect(link.getByRole('heading')).toHaveText(name);
      await expect(link.locator('.instrument-models li')).toHaveText(models);
      await checkPhoto(image, id);
      const availableWidth = await image.evaluate(img => {
        const style = getComputedStyle(img);
        const width = img.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
        return width / img.closest('figure').clientWidth;
      });
      expect(availableWidth, name).toBeGreaterThanOrEqual(0.79);
      await expect(image).toHaveCSS('object-fit', 'contain');
      await link.focus();
      await expect(link).toBeFocused();
      await link.press('Enter');

      const path = `${instrumentPath(id)}/`;
      expect(new URL(page.url()).pathname).toBe(path);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://jaford.com${path}`);
      const info = page.getByRole('region', {name:'Instrument Information'});
      const title = info.getByRole('heading', {level:1});
      await expect(title).toHaveText(name);
      await expect(info.locator('.instrument-models li')).toHaveText(models);
      await checkPhoto(info.locator('img'), id);
      await expect(info.locator('img')).toHaveCSS('object-fit', 'contain');
      const photoBox = await info.locator('figure').boundingBox();
      const titleBox = await title.boundingBox();
      if (page.viewportSize().width > 640) {
        const infoBox = await info.boundingBox();
        expect(photoBox.width / infoBox.width, name).toBeGreaterThanOrEqual(0.39);
        expect(photoBox.width / infoBox.width, name).toBeLessThanOrEqual(0.46);
        expect(photoBox.x + photoBox.width).toBeLessThanOrEqual(titleBox.x + 1);
      } else {
        const summaryBox = await info.locator('.instrument-summary').boundingBox();
        expect(photoBox.y >= summaryBox.y + summaryBox.height - 1 ||
          summaryBox.y >= photoBox.y + photoBox.height - 1, name).toBe(true);
      }

      const profiles = instrumentProfiles[id] || [];
      const expectedTables = profiles.filter(profile => profile.specs.length);
      const expectedFunctions = profiles.filter(profile => profile.functions.length);
      const specs = page.getByRole('region', {name:'Technical Specifications'});
      const functions = page.getByRole('region', {name:'Key Functions'});
      await expect(specs).toHaveCount(expectedTables.length ? 1 : 0);
      await expect(functions).toHaveCount(expectedFunctions.length ? 1 : 0);
      await expect(specs.getByRole('table')).toHaveCount(expectedTables.length);
      await expect(functions.getByRole('list')).toHaveCount(expectedFunctions.length);
      for (const {model, specs: rows} of expectedTables) {
        const table = specs.getByRole('table', {name:`Technical specifications for ${model}`, exact:true});
        await expect(table.getByRole('columnheader')).toHaveText(['Parameter', 'Specification']);
        expect(await table.locator('tbody tr').evaluateAll(items => items.map(row =>
          Array.from(row.cells, cell => cell.textContent.trim()),
        ))).toEqual(rows);
      }
      for (const [index, profile] of expectedFunctions.entries()) {
        const list = functions.getByRole('list').nth(index);
        await expect(list.getByRole('listitem')).toHaveText(profile.functions);
        if (models.length > 1) {
          await expect(list.locator('..').getByRole('heading')).toHaveText(profile.model);
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth), name)
        .toBeLessThanOrEqual(page.viewportSize().width);
      const back = page.getByRole('navigation', {name:'Breadcrumb'}).getByRole('link').last();
      const destination = await back.evaluate(a => new URL(a.href).pathname + new URL(a.href).hash);
      expect(destination).toBe(`/${directory}/#${anchor}`);
      await back.click();
      await expect(page.locator(`#${anchor}`)).toBeInViewport();
    }
  });
}
