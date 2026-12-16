import { test, expect } from "@playwright/test";

const endpoint = "https://jaford-ask-preview.xiaoqian-ustc.chatgpt.site/api/ask";
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

test("Ask Jaford is homepage-only and keeps the conversation until New chat", async ({ page, baseURL }) => {
  const posts = [];
  const serviceRequests = [];
  const answers = ["ما نوع البطارية؟", "JF-ES-103 is a double-sided P2 sheet."];
  // Never allow a real generation or form submission, even if the endpoint changes.
  await page.route("**/*", async route => {
    const request = route.request();
    if (new URL(request.url()).origin === new URL(endpoint).origin) serviceRequests.push(request.url());
    if (request.url() === endpoint) {
      if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
      if (request.method() !== "POST") return route.abort();
      posts.push(request.postDataJSON());
      const answer = answers[posts.length - 1];
      if (!answer) return route.fulfill({ status: 429, headers, json: {} });
      return route.fulfill({ headers, json: { answer, refs: posts.length === 2 ? ["JF-ES-103"] : [] } });
    }
    if (new URL(request.url()).origin === new URL(baseURL).origin && request.method() === "GET") {
      return route.continue();
    }
    return route.abort();
  });

  await page.goto("/");
  const panel = page.locator(".ask-jaford");
  const input = panel.getByRole("textbox", { name: "Your message" });
  const send = panel.getByRole("button", { name: "Send message" });
  const clear = panel.getByRole("button", { name: "New chat" });
  await expect(panel.getByRole("heading", { name: "Ask Jaford" })).toBeVisible();
  await expect(send).toBeDisabled();
  await expect(clear).toBeHidden();
  await expect(panel).not.toContainText(/full catalog|keywords|gpt-|tokens/i);
  expect(serviceRequests).toEqual([]);

  const consent = panel.getByRole("checkbox");
  await expect(consent).not.toBeChecked();
  await consent.check();
  const first = "نريد تجنّب طلاء الأقطاب في المختبر.";
  await input.fill(first);
  await send.click();
  await expect(panel.getByText(answers[0], { exact: true })).toBeVisible();
  expect(posts[0]).toMatchObject({ mode: "full", question: first, history: [] });

  const second = "那款能做这个尺寸吗？";
  await input.fill(second);
  await input.press("Enter");
  await expect(panel.getByRole("button", { name: "Request a Quote" })).toBeVisible();
  expect(posts[1]).toMatchObject({ question: second, history: [{ question: first, answer: answers[0] }] });
  expect(await panel.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);

  expect(posts[0].recording).toMatchObject({ consent: "review-v1", turn: 1 });
  expect(posts[1].recording).toMatchObject({ session: posts[0].recording.session, turn: 2 });
  await clear.click();
  await expect(consent).not.toBeChecked();
  await expect(clear).toBeHidden();
  await expect(panel.getByRole("log")).toBeHidden();
  const retry = "Could I get a quote?";
  await input.fill(retry);
  await send.click();
  const contact = panel.getByRole("link", { name: "Contact Us" });
  await expect(contact).toBeVisible();
  await expect(input).toHaveValue(retry);
  expect(posts[2]).toMatchObject({ question: retry, history: [] });
  expect(posts[2].recording).toBeUndefined();
  await contact.click();
  await expect(page.locator("#home-contact-form")).toBeVisible();
  await expect(panel).toHaveCount(0);
  await page.goto("/products/");
  await expect(page.locator("main h1")).toBeVisible();
  await expect(panel).toHaveCount(0);
  expect(posts).toHaveLength(3);
});
