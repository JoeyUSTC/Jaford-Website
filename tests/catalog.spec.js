import { test, expect } from '@playwright/test';
import { products, productCollections, retiredProducts, services, productAliases, serviceAliases } from '../src/catalog.js';
import { areasForService } from '../src/technologies.js';
import { specifications } from '../src/specifications.js';
import { cases } from '../src/cases.js';
import { materialCollections } from '../src/research-materials.js';
import { productReferences } from '../src/hard-carbon-options.js';
import { batteryGradePhoto, batteryProductPhoto, isBatteryProduct } from '../src/battery-product-media.js';
import {resolveRoute} from '../src/routes.js';
import {gradeHasSpec} from '../src/product-evidence.js';

test('family search keeps model keywords and return filters', async ({page}) => {
  await page.goto('/#/products?category=binders-electrolytes&q=electrolyte%20qms029d');
  await expect(page.locator('.product-module')).toHaveCount(1);
  await expect(page.locator('.catalog-grade .grade-ref')).toHaveText('JF-EL-102');
  await expect(page.locator('.catalog-grade a')).toHaveCount(0);
  await page.getByLabel('Search products').fill('no-matching-product');
  await page.getByRole('button',{name:'Search',exact:true}).click();
  await expect(page.getByRole('heading',{name:'No products match these filters'})).toBeVisible();
});

test('research material collections are searchable by a name or a public grade reference', async ({page}) => {
  for (const collection of productCollections) {
    const families = materialCollections[collection.id];
    const reference = families.flatMap(family => family.grades).find(gradeHasSpec).ref;
    for (const query of [families[0].name, reference]) {
      const filters = new URLSearchParams({category: collection.category, q: query});
      await page.goto(`/products/?${filters}`);
      await page.getByRole('link', {name: query === reference ? "View spec" : collection.name, exact: true}).click();
      await expect(page.locator('h1')).toHaveText(collection.name);
      const target = query === reference ? reference : families[0].slug;
      await expect(page).toHaveURL(new RegExp('#' + target + '$'));
      if (target === reference) await expect(page.locator('#' + reference)).toHaveAttribute('open', '');
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://jaford.com/products/${collection.id}/`);
      await page.getByRole('link', {name: 'Back to search results'}).click();
      await expect(page.getByLabel('Search products')).toHaveValue(query);
      await expect(page.getByLabel('Category', {exact: true})).toHaveValue(collection.category);
    }
  }
});

test('an exact Battery grade or model search shows only its own documented sample', async ({page}) => {
  const searches = [
    {query: 'JF-RC-108', plain: 'JF-RC-108'},
    {query: 'JF-RC-201', name: 'View spec'},
    {query: 'QMS029D', plain: 'QMS029D'},
    {query: 'LF100LA', name: 'View spec'},
  ];
  for (const {query, name, plain} of searches) {
    await page.goto(`/products/?${new URLSearchParams({q: query})}`);
    const card = plain ? page.locator('.catalog-grade').filter({hasText:plain}) : page.getByRole('link', { name, exact: true });
    await expect(card).toBeVisible();
    await expect(card.locator('figure, img')).toHaveCount(0);
  }
});

test('all offerings, legacy links and PDFs remain available',async({page,request,context},info)=>{
  test.skip(info.project.name!=='desktop','Exhaustive coverage once; modal responsiveness in every viewport.');
  test.setTimeout(90_000);
  await page.goto('/#/products');
  await expect(page.locator('a[href*="/imperial-reducer"]')).toHaveCount(0);
  await expect(page.getByRole('link', {name:'Glass Fiber Filter',exact:true})).toHaveCount(0);
  await page.goto('/products/glass-fiber-filter/');
  await expect(page.locator('h1')).toHaveText('Glass Fiber Filter');
  await expect(page.locator('main')).not.toContainText('1823-047');
  // Bound renderer memory during the full image-decoding sweep. Keep every
  // product, alias and PDF check, with a fresh tab for each group of routes.
  let visits = 0;
  async function visit(route) {
    if (visits && visits % 10 === 0) {
      await page.close();
      page = await context.newPage();
    }
    visits++;
    await page.goto(route);
  }
  for (const [kind,items] of [['product',[...products,...retiredProducts]],['service',services]]) for(const item of items){
    await visit(`/#/${kind}s/${item.id}`);
    const resolved = resolveRoute(`/${kind}s/${item.id}`);
    if (resolved.type !== kind) { await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://jaford.com'+resolved.path+'/'); continue; }
    await expect(page.locator('h1')).toHaveText(item.name);
    await expect(page.locator('.model-options, .model-list, [data-spec-id]')).toHaveCount(0);
    await expect(page.getByRole('button',{name:/Request.*quotation/i})).toHaveCount(0);
    const images = page.locator('main img');
    const textOnlyBatteryDetail = kind === 'product' && isBatteryProduct(item) && !item.collection && !batteryProductPhoto(item)
      && !Object.values(productReferences[item.id] || {}).some(batteryGradePhoto);
    if (textOnlyBatteryDetail) await expect(page.locator("main figure:not(.material-plot) img")).toHaveCount(0);
    else await expect(images).not.toHaveCount(0);
    const decodedImages = await images.evaluateAll(async elements => {
      // Check the assets inside collapsed disclosures and below the viewport too.
      // The collection browser tests exercise the ordinary lazy-loading path.
      return Promise.all(elements.map(async image => {
        image.loading = 'eager';
        await image.decode();
        return {src: image.currentSrc, width: image.naturalWidth};
      }));
    });
    for (const {src, width} of decodedImages) expect(width, src).toBeGreaterThan(0);
  }
  for(const [old,family] of Object.entries(productAliases)){
    await visit('/#/products/'+old);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href','https://jaford.com'+resolveRoute('/products/'+family).path+'/');
  }
  for(const [old,current] of Object.entries(serviceAliases)){
    await visit('/#/services/'+old+'?area=custom-rd');
    await expect(page.locator('h1')).toHaveText(services.find(s=>s.id===current).name);
    await page.reload();
    const areas = areasForService(current);
    await expect(page.locator('.breadcrumbs')).toContainText((areas.find(area=>area.id==='custom-rd') || areas[0]).name);
  }
  for(const spec of specifications.values()){
    const response=await request.get('/'+spec.pdf);
    expect(response.ok(),spec.id).toBe(true);
    expect((await response.body()).subarray(0,5).toString(),spec.id).toBe('%PDF-');
  }
});

test('newest project references lead every case collection',async({page})=>{
  const numbers=cases.map(c=>Number(c.projectCode.slice(3)));
  expect(numbers).toEqual([...numbers].sort((a,b)=>b-a));
  for(const [route,prefix] of [['',''],['technologies/battery-technology','PBT'],['technologies/functional-materials','PFM'],['cases','']]){
    await page.goto('/#/'+route);
    await expect(page.locator('.case-summary .project-code')).toHaveText(cases.filter(c=>c.projectCode.startsWith(prefix)).map(c=>c.projectCode));
  }
});

test('model and spec presentation is paused without breaking family pages',async({page})=>{
  await page.goto('/#/products');
  await expect(page.locator('.catalog-models')).toHaveCount(0);
  await expect(page.getByText('View specs',{exact:true})).toHaveCount(0);
  for(const [route, hasMedia] of [['products/eve-lf100la', false], ['products/electrochemical-workstation', true], ['services/mof-development', true], ['services/custom-3d-printing', true]]){
    await page.goto('/#/'+route);
    await expect(page.locator('h1')).toBeVisible();
    if (route === 'products/eve-lf100la') await expect(page.locator('.detail-description')).toHaveCount(0);
    else await expect(page.locator('.detail-description').first()).toBeVisible();
    if (hasMedia) await expect(page.locator('main img')).toBeVisible();
    else await expect(page.locator('main img')).toHaveCount(0);
    await expect(page.locator('.model-options,[data-spec-id]')).toHaveCount(0);
    await expect(page.locator('#spec-dialog')).not.toBeVisible();
  }
});
