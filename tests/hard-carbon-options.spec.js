import {test, expect} from '@playwright/test';
import {hardCarbonOptions} from '../src/hard-carbon-options.js';

test('custom carbon families keep contextual enquiries below the product list', async ({page}) => {
  for (const [section, name, options] of [['anode-powders', 'Custom Hard Carbon', hardCarbonOptions],
    ['carbon-materials', 'Custom Spherical Porous Carbon', ['Alkali-Activated Spherical Porous Carbon', 'Water-Activated Spherical Porous Carbon']]]) {
    await page.goto('/battery-technology/electrode-materials/#' + section);
    const product = section === 'anode-powders' ? 'hard-carbon' : 'spherical-porous-carbon';
    const family = page.locator('#' + product);
    await expect(family.locator('.grade-name')).toHaveText(options);
    await expect(family.locator('table')).toHaveCount(0);
    await expect(family.getByRole('link')).toHaveCount(0);
    await page.locator('#' + section + ' .battery-section-links .grade-enquiry').click();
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

test('electrode product rows reserve the same reference and spec columns', async ({page}) => {
  await page.goto('/battery-technology/electrode-materials/#cathode-powders');
  const family = page.locator('#nfpp-powder');
  const rows = family.locator('.plain-grade, .material-grade > summary');
  await expect(rows).toHaveCount(6);
  await expect(rows.locator('.grade-action')).toHaveCount(4);
  const positions = await rows.evaluateAll(items => items.map(item => {
    const box = item.getBoundingClientRect();
    return [box.width, item.querySelector('.grade-ref').getBoundingClientRect().left];
  }));
  for (const [width, refLeft] of positions) {
    expect(Math.abs(width - positions[0][0])).toBeLessThan(1);
    expect(Math.abs(refLeft - positions[0][1])).toBeLessThan(1);
  }
  if (page.viewportSize().width > 640) {
    const heights = await family.locator('.grade-list > li').evaluateAll(items => items.map(item => item.getBoundingClientRect().height));
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThan(1);
  }
  const refs = await page.locator('.grade-list > li .grade-ref').allTextContents();
  expect(new Set(refs).size).toBe(refs.length);
  for (const ref of refs) expect(ref).toMatch(/^JF-[A-Z]+-\d{3}$/);
  for (const retired of ['JF-RC-204', 'JF-RC-205', 'JF-RC-206']) expect(refs).not.toContain(retired);
});
