import {test, expect} from '@playwright/test';
import {hardCarbonOptions} from '../src/hard-carbon-options.js';

test('custom carbon families list types and open a contextual enquiry', async ({page}) => {
  for (const [section, name, options] of [['anode-powders', 'Custom Hard Carbon', hardCarbonOptions],
    ['carbon-materials', 'Custom Spherical Porous Carbon', ['Alkaline Activated', 'Water Activated']]]) {
    await page.goto('/battery-technology/electrode-materials/#' + section);
    const family = page.locator('.battery-product-option').filter({has: page.getByText(name, {exact:true})});
    await family.locator('summary').click();
    await expect(family.locator('li')).toHaveText(options);
    await expect(family.locator('table')).toHaveCount(0);
    await family.getByRole('link').click();
    await expect(page.getByRole('dialog').locator('[name=item]')).toHaveValue(name);
    await page.keyboard.press('Escape');
  }
});

test('all five battery category cards have equal width', async ({page}) => {
  await page.goto('/battery-technology/');
  const widths = await page.locator('.battery-group-card').evaluateAll(cards => cards.map(c => c.getBoundingClientRect().width));
  expect(widths).toHaveLength(5);
  expect(Math.max(...widths)-Math.min(...widths)).toBeLessThan(1);
});
