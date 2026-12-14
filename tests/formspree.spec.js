import {test, expect} from "@playwright/test";
import {formspreeMeta} from "../scripts/contact-config.mjs";

for (const path of ["/", "/contact/"]) {
  test("Formspree stays inline, validates responses and posts only the three fields on " + path, async ({page}) => {
    await page.route("http://127.0.0.1:4173" + path, async route => {
      const response = await route.fetch();
      await route.fulfill({response, body:(await response.text()).replace("</head>", formspreeMeta("testform") + "</head>")});
    });
    const requests = [], challenges = [];
    const responses = [[422, {}], [429, {}], [200, {ok:false}], [503, {}], [200, {ok:true,next:"/thanks"}]];
    await page.route("https://challenges.cloudflare.com/**", route => {
      challenges.push(true);
      return route.abort();
    });
    await page.route("https://formspree.io/**", async route => {
      const headers = {"Access-Control-Allow-Origin":"*", "Access-Control-Allow-Headers":"Content-Type"};
      const req = route.request();
      if (req.method() === "OPTIONS") return route.fulfill({headers,status:204});
      requests.push([req.url(),req.method(),req.headers().accept,req.postDataJSON()]);
      const [status,json] = responses.shift();
      await route.fulfill({headers,status,json});
    });
    await page.goto(path);
    const form = page.locator("#home-contact-form");
    const send = form.getByRole("button",{name:"Send enquiry"});
    const status = form.getByRole("status");
    const resend = form.getByRole("button",{name:"Send again"});
    if (page.viewportSize().width <= 640) {
      const gaps = await form.locator(".contact-field").evaluateAll(fields =>
        fields.map(field => field.lastElementChild.getBoundingClientRect().top - field.firstElementChild.getBoundingClientRect().bottom));
      expect(gaps).toEqual([10,10,10]);
    }
    if (path === "/contact/") {
      await expect(page.locator("#contact > h1")).toHaveCSS("border-bottom-width","2px");
      await expect(form).toHaveCSS("border-top-width","0px");
    }
    await send.click();
    expect(requests).toHaveLength(0);
    await form.locator("[name=name]").fill("Test User");
    await form.locator("[name=email]").fill("user@example.org");
    const message = "Please quote 50 g of JF-RC-201.";
    const body = form.locator("textarea");
    await body.fill(message);
    for (const expected of [/Please check/, /Too many/, /could not confirm/]) {
      await send.click();
      await expect(status).toHaveText(expected);
      await expect(body).toHaveValue(message);
    }
    await expect(status).toContainText("duplicate");
    await expect(send).toBeHidden();
    await expect(resend).toBeVisible();
    await form.locator("[name=email]").press("Enter");
    await form.evaluate(f => f.requestSubmit());
    await expect(status).toContainText("duplicate");
    expect(requests).toHaveLength(3);
    await body.fill(message + " Updated.");
    await expect(send).toBeVisible();
    await body.fill(message);
    await expect(resend).toBeVisible();
    await resend.click();
    await expect(status).toContainText("duplicate");
    await expect(body).toHaveValue(message);
    await resend.evaluate(b => { b.click(); b.click(); });
    await expect(status).toContainText("has been submitted");
    expect(requests).toHaveLength(5);
    for (const req of requests) expect(req).toEqual(["https://formspree.io/f/testform","POST","application/json",{name:"Test User",email:"user@example.org",message}]);
    expect(challenges).toHaveLength(0);
    await expect(body).toHaveValue("");
    await expect(send).toBeVisible();
    await expect(resend).toBeHidden();
    await expect(page.getByRole("dialog")).not.toBeVisible();
    expect(new URL(page.url()).pathname).toBe(path);
  });
}
