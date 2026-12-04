import {test, expect} from '@playwright/test';
import {fuelCellProducts} from '../src/fuel-cell-products.js';
import {services} from '../src/catalog.js';

test('paused fuel-cell and electrolysis scope is unlisted but original pages remain intact', async ({page}) => {
  for (const route of ['/', '/custom-rd/', '/testing/', '/characterization/', '/products/', '/services/']) {
    await page.goto(route);
    await expect(page.locator('#navigation a[href*="fuel-cells-electrolyzers"], #fuel-cells-electrolyzers, .legacy-ranges')).toHaveCount(0);
    await expect(page.locator('body')).not.toContainText(/Fuel cells|Fuel Cells|electrolyzer|Electrocatalysis|Short-stack testing|Full-stack testing|Wind & solar/i);
    await expect(page.locator('#inquiry-form option').filter({hasText:/Fuel cells|Electrocatalysis/i})).toHaveCount(0);
    for (const product of fuelCellProducts) await expect(page.locator(`a[href*="/products/${product.id}"]`)).toHaveCount(0);
  }
  await page.goto('/#/products?category=fuel-cells-electrolyzers');
  for (const product of fuelCellProducts) await expect(page.locator(`a[href*="/products/${product.id}"]`)).toHaveCount(0);
  await page.goto('/#/technologies/fuel-cells-electrolyzers');
  await expect(page.locator('h1')).toHaveText('Fuel Cells & Electrolyzers');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /^noindex,/);
  await expect(page.locator('.product-module')).toHaveCount(fuelCellProducts.length);
  for (const product of fuelCellProducts) {
    await expect(page.locator('.plain-option').getByText(product.name, {exact:true})).toHaveCount(1);
    await page.goto('/products/' + product.id + '/');
    await expect(page.locator('h1')).toHaveText('Fuel Cells & Electrolyzers');
  }
  for (const id of ['stack-testing','short-stack-testing','full-stack-testing','renewable-coupled-testing']) {
    await page.goto('/#/services/' + id);
    await expect(page.locator('h1')).toHaveText(services.find(item=>item.id===id).name);
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /^noindex,/);
  }
});
