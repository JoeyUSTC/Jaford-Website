import { test, expect } from "@playwright/test";
import { formspreeMeta } from "../scripts/contact-config.mjs";
import { contactEmail } from "../src/contact-presence.js";

const quote = page => page.getByRole("dialog", { name: "Request a Quote" });
const button = scope => scope.getByRole("button", { name: "Request a Quote", exact: true });
const email = "customer@example.org";
const enquiry = "Please quote 10 units for Singapore.";

async function captureSubmissions(page, responses = []) {
  const posts = [];
  // No request to a hosted form or inbox. Block external traffic by default.
  await page.route("**/*", async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === "https://formspree.io" && url.pathname === "/f/testform") {
      const headers = {"Access-Control-Allow-Origin":"*", "Access-Control-Allow-Headers":"Content-Type"};
      if (request.method() === "OPTIONS") return route.fulfill({status:204, headers});
      expect(request.method()).toBe("POST");
      posts.push(request.postDataJSON());
      return route.fulfill({headers, status:responses.shift() || 200, json:{ok:true,next:"/thanks"}});
    }
    if (url.origin !== "http://127.0.0.1:4173" || request.method() !== "GET") return route.abort();
    if (request.resourceType() !== "document") return route.continue();
    const response = await route.fetch();
    const html = await response.text();
    return route.fulfill({response, body:html.replace("</head>", formspreeMeta("testform") + "</head>")});
  });
  return posts;
}

async function checkQuote(page, context) {
  const panel = quote(page);
  await expect(panel).toBeVisible();
  await expect(panel.locator("#quote-product")).toContainText(context.product);
  if (context.model) await expect(panel.locator("#quote-product")).toContainText(context.model);
  if (context.reference) await expect(panel.locator("#quote-product")).toContainText(context.reference);
  await expect(panel.locator("input, textarea")).toHaveCount(2);
  await expect(panel.locator("input:required, textarea:required")).toHaveCount(2);
  await expect(panel.locator("textarea")).toHaveValue("");
  await expect(panel.locator("textarea")).toHaveAttribute("placeholder", /Specs, quantity and destination country/);
  await expect(panel).toContainText("Prefer email?");
  const link = new URL(await panel.getByRole("link", {name:contactEmail}).getAttribute("href"));
  expect(link.protocol).toBe("mailto:");
  expect(link.pathname).toBe(contactEmail);
  expect(link.searchParams.get("subject")).toBe("Quote request: " + (context.model || context.product));
  expect(link.searchParams.get("body")).toContain(context.product_url);
  expect(await panel.evaluate(d => d.scrollWidth <= d.clientWidth && d.getBoundingClientRect().right <= innerWidth)).toBe(true);
  await panel.locator("[name=email]").fill(email);
  await panel.locator("textarea").fill(enquiry);
  await panel.getByRole("button", {name:"Send enquiry"}).click();
  await expect(panel.getByRole("status")).toContainText("submitted");
  await expect(panel.locator('[type="submit"]')).toBeHidden();
  await expect(panel.locator("textarea")).toBeHidden();
}

test("switching model and then opening Contact Us does not carry quote data across forms", async ({page}) => {
  const posts = await captureSubmissions(page);
  await page.goto("/battery-technology/electrolytes/?utm_source=test#JF-EL-103");
  for (const [reference, model] of [["JF-EL-103", "XYSS-DGHYKJ118"], ["JF-EL-102", "QMS029D"]]) {
    const product_url = "https://jaford.com/battery-technology/electrolytes/#" + reference;
    const context = {product:"Electrolyte", model, reference, product_url};
    const trigger = button(page.locator("#" + reference));
    await trigger.click();
    await checkQuote(page, context);
    expect(posts.at(-1)).toEqual({...context, subject:"Quote request: " + model, email, message:enquiry});
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  }
  await page.locator("footer").getByRole("link", {name:"Contact Us"}).click();
  const contact = page.locator("#home-contact-form");
  await contact.locator("[name=name]").fill("Example");
  await contact.locator("[name=email]").fill(email);
  await contact.locator("textarea").fill(enquiry);
  await contact.getByRole("button",{name:"Send enquiry"}).click();
  await expect(contact.getByRole("status")).toContainText("submitted");
  expect(posts).toHaveLength(3);
  expect(posts[2]).toEqual({name:"Example",email,message:enquiry});
});

test("direct product pages use the public model only when known", async ({page}) => {
  const posts = await captureSubmissions(page);
  for (const [slug, product, model] of [
    ["glass-fiber-filter", "Glass Fiber Filter", "1823-047"],
    ["glass-reactor-2000ml", "2,000 mL glass reaction assembly"],
  ]) {
    await page.goto("/products/" + slug + "/?from=catalog&q=sample");
    await button(page).click();
    const product_url = "https://jaford.com/products/" + slug + "/";
    const context = {product, product_url, ...(model && {model})};
    await checkQuote(page, context);
    expect(posts.at(-1)).toEqual({...context, subject:"Quote request: " + (model || product), email, message:enquiry});
    await quote(page).getByRole("button",{name:"Close quote request"}).click();
    await expect(quote(page)).toHaveCount(0);
  }
  expect(posts).toHaveLength(2);
});

test("grade quotes retain the clicked grade on a retry and a copy, independently of the URL fragment", async ({page}) => {
  const posts = await captureSubmissions(page, [503]);
  await page.goto("/products/research-carbons/#JF-RC-237");
  const row = page.locator("#JF-RC-236");
  await row.locator("summary").click();
  await button(row).click();
  const panel = quote(page);
  const send = panel.getByRole("button",{name:"Send enquiry"});
  await panel.locator("input").fill(email);
  await panel.locator("textarea").fill("  ");
  await send.click();
  expect(posts).toHaveLength(0);
  await panel.locator("textarea").fill(enquiry);
  await send.click();
  await panel.getByRole("button",{name:"Copy or download enquiry"}).click();
  await expect(page.locator("#inquiry-preview")).toContainText("https://jaford.com/products/research-carbons/#JF-RC-236");
  await page.locator("#edit-inquiry").click();
  await panel.getByRole("button",{name:"Send again"}).click();
  await expect(panel.getByRole("status")).toContainText("submitted");
  expect(posts[0]).toEqual(posts[1]);
  expect(posts[0]).toMatchObject({reference:"JF-RC-236",product:"Sodium-ion hard carbon · ≥325 mAh/g", product_url:"https://jaford.com/products/research-carbons/#JF-RC-236"});
  expect(posts[0]).not.toHaveProperty("model");
});

test("switching to email preserves the current draft only, including special characters", async ({page}) => {
  const posts = await captureSubmissions(page);
  await page.goto("/battery-technology/electrolytes/#JF-EL-103");
  const row = page.locator("#JF-EL-103");
  const trigger = button(row);
  const table = row.locator("table");
  const action = await trigger.boundingBox();
  const grid = await table.boundingBox();
  if (grid.width < 448) {
    expect(action.y).toBeGreaterThanOrEqual(grid.y + grid.height - 1);
  } else {
    const header = await table.locator("thead").boundingBox();
    expect(Math.abs(action.y - header.y)).toBeLessThan(1);
    expect(action.x + action.width).toBeLessThanOrEqual(grid.x + grid.width);
  }
  await trigger.click();
  const panel = quote(page);
  const mail = panel.getByRole("link", {name:contactEmail});
  const draft = "10 units & 5 samples + 25% #1\nSingapore";
  await panel.getByLabel("Enquiry").fill(draft);
  const uri = new URL(await mail.getAttribute("href"));
  expect(uri.searchParams.get("body")).toContain(draft);
  expect(uri.searchParams.get("subject")).toBe("Quote request: XYSS-DGHYKJ118");
  await page.keyboard.press("Escape");
  await button(page.locator("#JF-EL-102")).click();
  await expect(panel.getByLabel("Enquiry")).toHaveValue("");
  const next = new URL(await mail.getAttribute("href"));
  expect(next.searchParams.get("body")).not.toContain(draft);
  expect(next.searchParams.get("body")).not.toContain("XYSS-DGHYKJ118");
  expect(posts).toHaveLength(0);
});
