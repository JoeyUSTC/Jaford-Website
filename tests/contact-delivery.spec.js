import {test, expect} from "@playwright/test";
import {contactMeta} from "../scripts/contact-config.mjs";

const worker = "https://jaford-contact.example.workers.dev";
const enquiry = "Can you supply 50 g of JF-RC-201?";
const mockTurnstile = `window.turnstile = {
  render(node, options) {
    node.textContent = 'Checking';
    if (options.action === 'enquiry') options.callback('mock-token');
    return 'unit';
  },
  remove() {}
}`;

async function setup(page, path, responses) {
  const requests = [];
  const meta = await contactMeta(worker, () => Response.json({siteKey:"12345678901234567890"}));
  await page.route("http://127.0.0.1:4173" + path, async route => {
    const res = await route.fetch();
    await route.fulfill({response:res, body:(await res.text()).replace("</head>", meta + "</head>")});
  });
  await page.route("https://challenges.cloudflare.com/**", route => route.fulfill({
    contentType:"application/javascript", body:mockTurnstile,
  }));
  await page.route(worker + "/enquiries", async route => {
    const headers = {"Access-Control-Allow-Origin":"*", "Access-Control-Allow-Headers":"Content-Type"};
    if (route.request().method() === "OPTIONS") return route.fulfill({headers, status:204});
    requests.push(route.request().postDataJSON());
    const status = responses.shift();
    if (!status) return route.abort("timedout");
    await route.fulfill({headers, status, json:{accepted:status === 202}});
  });
  await page.goto(path);
  const form = page.locator("#home-contact-form");
  const send = form.getByRole("button", {name:"Send enquiry"});
  await send.click();
  expect(requests).toHaveLength(0);
  await form.locator("[name=name]").fill("Research User");
  await form.locator("[name=email]").fill("researcher@example.org");
  const body = form.locator("textarea");
  await body.fill(enquiry);
  return {requests, send, body, status:form.getByRole("status")};
}

test("acceptance requires a receipt and duplicate clicks send only one enquiry", async ({page}) => {
  const {requests, send, body, status} = await setup(page, "/", [202]);
  await send.evaluate(button => { button.click(); button.click(); });
  await expect(status).toHaveText("Thank you. Your enquiry has been submitted.");
  expect(requests).toHaveLength(1);
  expect(requests[0]).toMatchObject({name:"Research User",email:"researcher@example.org",enquiry,token:"mock-token"});
  await expect(body).toHaveValue("");
  await expect(page.getByRole("dialog")).not.toBeVisible();
});

test("a timeout or rejection preserves the text, deduplicates retries and allows saving a copy on the page", async ({page}) => {
  const {requests, send, body, status} = await setup(page, "/contact/", [0, 502, 429, 202]);
  for (const expected of [/could not confirm/, /could not confirm/, /Too many/]) {
    await send.click();
    await expect(status).toHaveText(expected);
    await expect(body).toHaveValue(enquiry);
  }
  expect(requests).toHaveLength(3);
  expect(new Set(requests.map(r => r.id)).size).toBe(1);
  await page.getByRole("button", {name:"Copy or download enquiry"}).click();
  await expect(page.locator("#inquiry-preview")).toContainText(enquiry);
  await expect(page.locator("#email-inquiry")).toBeHidden();
  await expect(page.getByText(/Open a draft addressed/)).toBeHidden();
  await expect(page.locator("#copy-inquiry")).toBeVisible();
  await expect(page.locator("#download-inquiry")).toBeVisible();
  await page.locator("#edit-inquiry").click();
  await body.fill(enquiry + " Updated.");
  await send.click();
  await expect(status).toContainText("has been submitted");
  expect(requests.at(-1).id).not.toBe(requests[0].id);
});

test("blocked verification never posts the enquiry", async ({page}) => {
  const {requests, send, body, status} = await setup(page, "/contact/", []);
  await page.route("https://challenges.cloudflare.com/**", route => route.abort());
  await send.click();
  await expect(status).toContainText("Verification was unavailable");
  expect(requests).toHaveLength(0);
  await expect(body).toHaveValue(enquiry);
  await expect(page.getByRole("button", {name:"Copy or download enquiry"})).toBeVisible();
});

test("web submission works without newer AbortSignal helpers", async ({page}) => {
  await page.addInitScript(() => {
    delete AbortSignal.any;
    delete AbortSignal.timeout;
    delete AbortSignal.prototype.throwIfAborted;
  });
  const {requests, send, status} = await setup(page, "/contact/", [202]);
  await send.click();
  await expect(status).toContainText("has been submitted");
  expect(requests).toHaveLength(1);
  await expect(page.getByRole("dialog")).not.toBeVisible();
});

test("an unsupported browser keeps the enquiry on the page", async ({page}) => {
  await page.addInitScript(() => { delete Crypto.prototype.randomUUID; });
  const {requests, send, body, status} = await setup(page, "/", []);
  await send.click();
  await expect(status).toContainText("newer browser");
  await expect(body).toHaveValue(enquiry);
  await expect(page.getByRole("dialog")).not.toBeVisible();
  expect(requests).toHaveLength(0);
});
