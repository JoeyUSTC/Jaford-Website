import { test, expect } from "@playwright/test";

test("homepage presents readable product information without errors or overflow", async ({
  page,
}, testInfo) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page).toHaveTitle("JAFORD | Research Materials, Custom R&D & Lab Consumables");
  await expect(page.locator("main > section")).toHaveCount(9);
  await expect(page.locator(".sector-card")).toHaveCount(29);
  await expect(page.locator("h1")).toHaveText("We Scale Innovation");
  await expect(page.locator(".impact-stats dd")).toHaveText(["9", "20", "88"]);
  await expect(page.locator("#impact-preview-note")).toHaveCount(0);
  await expect(page.locator(".home-hero, .brand-statement, .brand-lead")).toHaveCount(0);
  expect(await page.locator(".brand-logo img").evaluate(async (img) => { await img.decode(); return img.naturalWidth; })).toBeGreaterThan(0);
  await expect(page.locator(".home-sector .sector-description, .sector-card-description")).toHaveCount(0);
  await expect(page.locator("#functional-materials")).toContainText("MOFs");
  await expect(page.locator("#equipment-supplies, #testing, #testing-characterization")).toHaveCount(0);
  await expect(page.locator("#characterization h2")).toHaveText("Characterization");
  await expect(page.locator("#characterization .sector-card")).toHaveCount(6);
  await expect(page.locator("#characterization .sector-card .instrument-models")).toHaveCount(6);
  const pictureFrames = await page.locator(".home-sector .product-artwork, .home-sector .battery-card-image").evaluateAll(frames =>
    frames.map(frame => {
      const { width, height } = frame.getBoundingClientRect();
      return Math.abs(width - height);
    })
  );
  expect(pictureFrames.length).toBeGreaterThan(0);
  expect(Math.max(...pictureFrames)).toBeLessThan(1);
  await expect(page.locator("#completed-projects")).toHaveCount(0);
  await expect(page.locator("#home-contact-form")).toHaveCount(1);
  await expect(page.locator(".home-hero a, .home-hero button")).toHaveCount(0);
  for (const sector of await page.locator(".home-sector").all()) {
    const count = await sector.getAttribute("id") === "battery-technology" ? 5 : 6;
    await expect(sector.locator(".sector-card")).toHaveCount(count);
    if (page.viewportSize().width >= 1280) {
      const tops = await sector.locator("figure").evaluateAll(items => items.map(item => item.getBoundingClientRect().top));
      expect(new Set(tops).size).toBeLessThanOrEqual(1);
    }
  }
  for (const product of await page.locator(".sector-card").all()) {
    const image = product.locator("img");
    if (await image.count()) {
      await image.scrollIntoViewIfNeeded();
      expect(await image.evaluate(async img => { await img.decode(); return img.naturalWidth; })).toBeGreaterThan(0);
      const artwork = await product.locator(".product-artwork, .battery-card-image").evaluate(el => ({
        background: getComputedStyle(el).backgroundColor,
        cutout: el.classList.contains("cutout"),
      }));
      expect(artwork.background).toBe(artwork.cutout ? "rgba(0, 0, 0, 0)" : "rgb(245, 241, 233)");
    } else {
      await expect(product).toHaveClass(/\btext-only-card\b/);
    }
    await expect(product.getByRole("heading", { level: 3 })).toBeVisible();
  }
  // Count each shared atlas once, just as the browser cache does. Keep a
  // payload budget so replacement artwork cannot silently restore the slow page.
  const imageURLs = await page.locator("img").evaluateAll(imgs => [...new Set(imgs.map(img => img.currentSrc || img.src))]
    .filter(src => new URL(src).origin === location.origin));
  const imageSizes = await Promise.all(imageURLs.map(async url => {
    const response = await page.request.get(url);
    expect(response.ok()).toBeTruthy();
    return (await response.body()).length;
  }));
  expect(imageSizes.reduce((sum, size) => sum + size, 0)).toBeLessThan(2 * 1024 * 1024);
  const thumbnails = await page.locator('#custom-rd img').evaluateAll(images => images.map(img => img.currentSrc));
  expect(thumbnails).toHaveLength(6);
  const thumbnailBytes = thumbnails.reduce((sum, url) => {
    expect(new URL(url).pathname).toMatch(/-home-(220|440)\.avif$/);
    return sum + imageSizes[imageURLs.indexOf(url)];
  }, 0);
  expect(thumbnailBytes).toBeLessThan(145 * 1024);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize().width);
  const invalidLinks = await page
    .locator('a[href^="#"]')
    .evaluateAll((links) =>
      links
        .filter(
          (link) =>
            link.hash &&
            !link.hash.startsWith("#/") &&
            !document.getElementById(link.hash.slice(1)),
        )
        .map((link) => link.hash),
    );
  expect(invalidLinks).toEqual([]);
  expect(errors).toEqual([]);
  if (["desktop", "mobile"].includes(testInfo.project.name)) {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.screenshot({
      path: `/tmp/jaford-${testInfo.project.name}.png`,
      fullPage: true,
    });
  }
});

test("technology navigation groups products and related services", async ({
  page,
}) => {
  await page.goto("/#/technologies");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('a[href="#/technologies"]')).toHaveCount(0);
  const links = await page
    .locator('[aria-label="Main navigation"] a')
    .evaluateAll((items) =>
      items.map((a) => ({ href: a.getAttribute("href"), name: a.textContent })),
    );
  expect(links.map(item => item.name)).toEqual([
    "Custom R&D", "Battery Technology",
    "Functional Materials", "Characterization", "Lab Consumables", "Contact Us",
  ]);
  await expect(page.locator("main > section").nth(2)).toHaveAttribute("id", "custom-rd");
  for (const item of links.filter(item => item.name !== "Contact Us")) {
    await page.goto(item.href);
    await expect(page.locator("h1")).toHaveText(item.name);
    const directory = item.name === "Battery Technology" ? ".battery-directory" : ".catalog-section";
    await expect(page.locator(directory)).toBeVisible();
  }
  await page.goto("/#/technologies/battery-materials");
  await expect(page).toHaveURL(/\/battery-technology\/$/);
  await expect(page.getByRole("link", { name: "Electrode Materials", exact: true })).toBeVisible();
  await page.goto("/#/technologies/custom-rd");
  await expect(
    page.getByRole("link", { name: "Electrode processing", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Electrode processing", exact: true })
    .click();
  await expect(page.locator("h1")).toHaveText("Electrode processing");
  await expect(
    page.getByRole("navigation", { name: "Breadcrumb" }),
  ).toContainText("Custom R&D");
  await page
    .getByRole("navigation", { name: "Breadcrumb" })
    .getByRole("link", { name: "Custom R&D", exact: true })
    .click();
  await expect(page).toHaveURL(/\/custom-rd\/$/);
  await page.goto("/#/technologies/battery-cells");
  await expect(page).toHaveURL(/\/battery-technology\/$/);
  await expect(page.getByRole("link", { name: "Battery Cells", exact: true })).toBeVisible();
  await page.goto("/#/products/spherical-porous-carbon");
  await page.reload();
  await expect(page.locator("h1")).toHaveText("Electrode Materials");
  await expect(
    page.getByRole("navigation", { name: "Breadcrumb" }),
  ).toContainText("Battery Technology");
});

test("inquiry validates fields, creates a brief, supports editing and downloads it", async ({
  page,
}) => {
  await page.goto("/#/products");
  await page
    .getByRole("button", { name: "Send an Inquiry", exact: true })
    .click();
  await page.getByRole("button", { name: "Prepare my inquiry" }).click();
  await expect(page.locator("#inquiry-result")).not.toBeVisible();
  await page.getByLabel("Your name").fill("Research User");
  await page.getByLabel("Work email").fill("research@example.com");
  await page.getByLabel("Organization").fill("Example Research");
  await page.getByLabel("Area of interest").selectOption("Custom synthesis");
  await page
    .getByLabel("Your requirements")
    .fill("We are exploring a custom polymer for an electrolyte application.");
  await page.getByRole("button", { name: "Prepare my inquiry" }).click();
  await expect(page.locator("#inquiry-preview")).toContainText(
    "Custom synthesis",
  );
  await expect(page.locator("#inquiry-preview")).toContainText("Research User");
  await expect(page.locator("#inquiry-result")).toContainText(
    "Nothing has been sent.",
  );
  const emailDraft = new URL(
    await page
      .getByRole("link", { name: "Open email draft" })
      .getAttribute("href"),
  );
  expect(emailDraft.protocol).toBe("mailto:");
  expect(emailDraft.pathname).toBe("info@jaford.com");
  expect(emailDraft.searchParams.get("subject")).toBe(
    "JAFORD inquiry — Custom synthesis",
  );
  expect(emailDraft.searchParams.get("body")).toContain("custom polymer");
  expect(emailDraft.searchParams.get("body")).toContain("research@example.com");
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download .txt" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("jaford-inquiry.txt");
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  expect(Buffer.concat(chunks).toString()).toContain("custom polymer");
  await page.getByRole("button", { name: "Edit your inquiry" }).click();
  await expect(page.getByLabel("Your requirements")).toHaveValue(
    "We are exploring a custom polymer for an electrolyte application.",
  );
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(page.locator("body")).not.toHaveClass("dialog-open");
  await expect(
    page.getByRole("button", { name: "Send an Inquiry", exact: true }),
  ).toBeFocused();
});

test("navigation reaches services and mobile menu closes", async ({ page }) => {
  await page.goto("/");
  const mobile = page.viewportSize().width <= 1100;
  if (mobile)
    await page.getByRole("button", { name: "Open navigation" }).click();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Custom R&D", exact: true })
    .click();
  await expect(page).toHaveURL(/\/custom-rd\/$/);
  await expect(page.locator("h1")).toHaveText("Custom R&D");
  await expect(page.getByText("Technology area", {exact:true})).toHaveCount(0);
  await expect(page.locator(".capability-card")).toHaveCount(9);
  await expect(page.locator(".capability-card").first()).toContainText("Custom 3D Printing for R&D");
  await expect(page.locator(".capability-card").last()).toContainText("Research procurement");
  for (const img of await page.locator(".capability-card img").all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate(el => el.complete && el.naturalWidth > 0)).toBe(true);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
  if (mobile) {
    await expect(
      page.getByRole("button", { name: "Open navigation" }),
    ).toHaveAttribute("aria-expanded", "false");
    await expect(
      page.getByRole("navigation", { name: "Main navigation" }),
    ).not.toBeVisible();
  }
  await page
    .getByRole("link", { name: "Molecule and Polymer Synthesis", exact: true })
    .click();
  await expect(page.locator("h1")).toHaveText("Molecule and Polymer Synthesis");
  await expect(page.getByRole("button", {name: "Discuss this service"})).toHaveCount(0);
});

test("prepared inquiry can be copied and whitespace-only requirements are rejected", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/#/products");
  await page
    .getByRole("button", { name: "Send an Inquiry", exact: true })
    .click();
  await page.getByLabel("Your name").fill("Research User");
  await page.getByLabel("Work email").fill("research@example.com");
  await page.getByLabel("Area of interest").selectOption("Advanced materials");
  await page.getByLabel("Your requirements").fill("                    ");
  await page.getByRole("button", { name: "Prepare my inquiry" }).click();
  await expect(page.locator("#inquiry-result")).not.toBeVisible();
  await page
    .getByLabel("Your requirements")
    .fill("I need a material suitable for electrochemical research.");
  await page.getByRole("button", { name: "Prepare my inquiry" }).click();
  await page.getByRole("button", { name: "Copy inquiry" }).click();
  await expect(page.locator("#copy-status")).toHaveText(
    "Copied. Your inquiry is ready to share.",
  );
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    "electrochemical research",
  );
});


test("inline contact prepares an email, retains edits and rejects blank enquiries", async ({ page }) => {
  await page.goto("/");
  const contact = page.locator("#home-contact-form");
  await contact.getByRole("button", { name: "Prepare email" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await contact.getByLabel("Your Name").fill("Research Team");
  await contact.getByLabel("E-Mail Address").fill("team@example.com");
  await contact.getByRole("textbox", { name: "Enquiry", exact: true }).fill("            ");
  await contact.getByRole("button", { name: "Prepare email" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  const message = "Scale up our synthesis <sample> & validate the process.";
  await contact.getByRole("textbox", { name: "Enquiry", exact: true }).fill(message);
  await contact.getByRole("button", { name: "Prepare email" }).click();
  await expect(page.locator("#inquiry-result")).toContainText("Nothing has been sent.");
  const email = new URL(await page.getByRole("link", { name: "Open email draft" }).getAttribute("href"));
  expect(email.pathname).toBe("info@jaford.com");
  expect(email.searchParams.get("body")).toContain(message);
  await expect(page.locator("#inquiry-preview sample")).toHaveCount(0);
  await page.getByRole("button", { name: "Edit your inquiry" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(contact.getByRole("textbox", { name: "Enquiry", exact: true })).toHaveValue(message);
  await expect(contact.getByRole("textbox", { name: "Enquiry", exact: true })).toBeFocused();
  await expect(page.locator(".contact-direct a")).toHaveAttribute("href", "mailto:info@jaford.com");
});
