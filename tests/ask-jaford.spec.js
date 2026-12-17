import { test, expect } from "@playwright/test";

const endpoint = "https://jaford-ask-preview.xiaoqian-ustc.chatgpt.site/api/ask";
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};
const email = "info@jaford.com";

async function setup(page, baseURL, replies) {
  const posts = [];
  const serviceRequests = [];
  // Even an unexpected endpoint or a form submission must not leave the test.
  await page.route("**/*", async route => {
    const request = route.request();
    const origin = new URL(request.url()).origin;
    if (origin === new URL(endpoint).origin) serviceRequests.push(request.url());
    if (request.url() === endpoint) {
      if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
      if (request.method() !== "POST") return route.abort();
      posts.push(request.postDataJSON());
      const reply = replies[posts.length - 1];
      if (!reply) return route.abort();
      if (typeof reply === "number") return route.fulfill({ headers, status: reply, json: {} });
      return route.fulfill({ headers, json: { refs: [], ...reply } });
    }
    if (origin === new URL(baseURL).origin && request.method() === "GET") return route.continue();
    return route.abort();
  });
  const panel = page.locator("#jf-chat");
  return {
    posts, serviceRequests, panel,
    starter: page.locator(".jf-starter"),
    launch: page.locator(".jf-launch"),
    input: panel.getByRole("textbox", { name: "Your message" }),
    send: panel.getByRole("button", { name: "Send message" }),
    clear: panel.getByRole("button", { name: "New chat" }),
    minimize: panel.getByRole("button", { name: "Minimize chat" }),
    log: panel.getByRole("log"),
  };
}

test("Ask Jaford sends directly with a visible notice, preserving drafts and history across pages", async ({page, baseURL}) => {
  const answer = "ما نوع البطارية؟";
  const { posts, serviceRequests, starter, launch, panel, input, send, clear, minimize, log } =
    await setup(page, baseURL, [
      { answer },
      { answer: "JF-ES-103 is a double-sided P2 sheet.", refs: ["JF-ES-103"] },
      { answer: "How can I help?" },
    ]);
  await page.goto("/");
  await expect(starter).toBeInViewport();
  await expect(launch).toBeHidden();
  await page.locator("footer").scrollIntoViewIfNeeded();
  await expect(launch).toBeInViewport();
  await launch.click();
  await expect(panel.getByRole("heading", { name: "Ask Jaford" })).toBeVisible();
  await expect(send).toBeDisabled();
  await expect(clear).toBeHidden();
  await expect(panel).not.toContainText(/full catalog|keywords|gpt-|tokens|preview only|sample conversation/i);
  await expect(panel.locator('input[type="checkbox"]')).toHaveCount(0);
  await expect(panel.getByText(/IP address/i).first()).toBeVisible();
  await expect(panel.getByText(/OpenAI/).first()).toBeHidden();

  const first = "نريد تجنّب طلاء الأقطاب في المختبر.";
  await input.fill(first);
  await panel.getByRole("button", { name: "Privacy" }).click();
  await expect(panel.getByText(/OpenAI/).first()).toBeVisible();
  await expect(input).toHaveValue(first);
  expect(serviceRequests).toEqual([]);
  await send.click();
  await expect(log).toContainText(answer);
  await expect(page.getByText(/Before you send|Agree and send/)).toHaveCount(0);
  await expect(log.getByRole("button", { name: "Copy email address" })).toHaveCount(0);
  expect(posts).toHaveLength(1);
  expect(posts[0]).toMatchObject({ mode: "full", question: first, history: [] });
  const session = posts[0].recording.session;
  expect(session).toMatch(/^[a-f0-9-]{36}$/);
  expect(posts[0].recording).toEqual({ notice: "notice-v2", session, turn: 1 });

  const second = "那款能做这个尺寸吗？";
  await input.fill(second);
  await minimize.click();
  await expect(panel).toBeHidden();
  await page.locator("footer").getByRole("link", { name: "Contact Us" }).click();
  await expect(page).toHaveURL(/\/contact\/$/);
  await expect(page.locator("#home-contact-form")).toBeVisible();
  await starter.click();
  await expect(input).toHaveValue(second);
  await expect(log).toContainText(answer);
  await input.press("Enter");
  const quote = log.getByRole("button", { name: "Request a Quote" });
  await expect(quote).toBeVisible();
  expect(posts[1]).toMatchObject({ question: second, history: [{ question: first, answer }] });
  expect(posts[1].recording).toEqual({ notice: "notice-v2", session, turn: 2 });
  expect(await panel.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);

  await quote.click();
  const form = page.getByRole("dialog", { name: "Request a Quote" });
  await expect(form.locator("#quote-product")).toContainText("JF-ES-103");
  await expect(panel).toBeHidden();
  await form.getByRole("button", { name: "Close quote request" }).click();
  await launch.click();
  await expect(log).toContainText(second);
  await clear.click();
  await expect(clear).toBeHidden();
  await expect(input).toHaveValue("");
  await expect(panel).not.toContainText(second);
  await input.fill("Hello");
  await input.press("Enter");
  await expect(log).toContainText("How can I help?");
  expect(posts).toHaveLength(3);
  expect(posts[2]).toMatchObject({ question: "Hello", history: [] });
  expect(posts[2].recording).toMatchObject({ notice: "notice-v2", turn: 1 });
  expect(posts[2].recording.session).not.toBe(session);
});

test("Direct product visits support email handoff without submitting an inquiry", async ({page, baseURL}) => {
  const { launch, input, send, log, posts, serviceRequests } = await setup(page, baseURL, [
    { answer: "Please email our team to check the delivery date.\n"+email, handoff: true },
  ]);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async value => { window.copiedEmail = value; } },
    });
  });
  await page.goto("/battery-technology/electrode-sheets/");
  await launch.click();
  const question = "Please confirm delivery to Cairo.";
  await input.fill(question);
  expect(serviceRequests).toEqual([]);
  await send.click();
  await expect(log.getByRole("link", { name: email })).toHaveAttribute("href", "mailto:" + email);
  await expect(log.getByText(email, {exact:true})).toHaveCount(1);
  await expect(log.locator(".jf-answer")).not.toContainText(email);
  await log.getByRole("button", { name: "Copy email address" }).click();
  await expect.poll(() => page.evaluate(() => window.copiedEmail)).toBe(email);
  await expect(page).toHaveURL(/\/battery-technology\/electrode-sheets\/$/);
  expect(posts).toHaveLength(1);
  expect(posts[0].question).toBe(question);
});

test("A quota or service failure keeps the draft and direct contact available", async ({page, baseURL}) => {
  const { starter, input, send, log, posts } = await setup(page, baseURL, [429, 503, { answer: "Ready again." }]);
  await page.goto("/contact/");
  await starter.click();
  const question = "Can you quote 50 sheets?";
  await input.fill(question);
  for (let turn = 1; turn <= 2; turn++) {
    await send.click();
    await expect(input).toHaveValue(question);
    await expect(send).toBeEnabled();
    await expect(log.getByRole("link", { name: email }).last()).toHaveAttribute("href", "mailto:" + email);
    await expect(log.getByRole("button", { name: "Copy email address" }).last()).toBeVisible();
    expect(posts).toHaveLength(turn);
    expect(posts[turn - 1]).toMatchObject({ question, history: [], recording: { turn, notice: "notice-v2" } });
  }
  await send.click();
  await expect(log).toContainText("Ready again.");
  expect(posts[2]).toMatchObject({ question, history: [], recording: { turn: 3 } });
});

const topics = [
  ["About JAFORD and our experience", "What does JAFORD do, and what kinds of projects have you supported?"],
  ["Finding a specific material or lab product", "Can you help me find a specific material or lab product for my research?"],
  ["Small-quantity sourcing for research", "Can you help source research materials in a small quantity?"],
  ["Custom synthesis or process development", "Can you support a custom synthesis or process development project?"],
  ["Electrode processing and custom battery cells", "Can you help with electrode processing or custom battery cells?"],
  ["Testing and material characterization", "What testing and material characterization services can you help arrange?"],
];
const ownQuestion = "Something else? Ask your own question";
const placeholder = "Ask about JAFORD or tell us about your research needs…";
const button = (panel, name) => panel.getByRole("button", { name, exact: true });

test("All six examples are editable, focus the composer and never send on selection", async ({page, baseURL}) => {
  const { panel, input, send, log, posts, serviceRequests } = await setup(page, baseURL, []);
  await page.goto("/?chat=open");
  await expect(panel).toContainText("Not sure where to start?");
  await expect(panel).toContainText("Here are a few examples—or ask us anything about JAFORD and your research needs.");
  await expect(input).toHaveAttribute("placeholder", placeholder);
  await expect(send).toBeDisabled();
  for (const [index, [label, draft]] of topics.entries()) {
    const topic = button(panel, label);
    await expect(topic).toBeVisible();
    if (index === 0) await topic.press("Enter");
    else if (index === 1) await topic.press("Space");
    else await topic.click();
    await expect(input).toBeFocused();
    await expect(input).toHaveValue(draft);
    await expect(send).toBeEnabled();
    await expect(topic).toHaveAttribute("aria-pressed", "true");
    if (index) await expect(button(panel, topics[index - 1][0])).toHaveAttribute("aria-pressed", "false");
    await expect(log).toBeEmpty();
    expect(await topic.evaluate(el => el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1)).toBe(true);
    expect(serviceRequests).toEqual([]);
  }
  expect(await panel.evaluate(el => [el, el.querySelector(".jf-thread")].every(n => n.scrollWidth <= n.clientWidth + 1))).toBe(true);
  await button(panel, ownQuestion).press("Enter");
  await expect(input).toBeFocused();
  await expect(input).toHaveValue(topics[5][1]);
  expect(posts).toEqual([]);
  expect(serviceRequests).toEqual([]);
});

test("Edited drafts survive topic changes and privacy controls until an explicit send", async ({page, baseURL}) => {
  const { input, starter, panel, send, clear, log, posts, serviceRequests } = await setup(page, baseURL, [
    { answer: email, handoff: true },
  ]);
  await page.goto("/");
  await starter.click();
  await button(panel, topics[4][0]).click();
  await input.press("Enter");
  await expect(input).toHaveValue(topics[4][1] + "\n");
  expect(serviceRequests).toEqual([]);
  const edited = topics[4][1] + " I need 50 sheets.";
  await input.fill(edited);
  await button(panel, topics[2][0]).click();
  await expect(input).toHaveValue(edited);
  await button(panel, "Keep draft").click();
  await expect(input).toHaveValue(edited);
  await button(panel, ownQuestion).click();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue(edited);
  await button(panel, "Privacy").click();
  await expect(panel.getByText(/OpenAI/).first()).toBeVisible();
  await expect(input).toHaveValue(edited);
  await button(panel, "Hide details").click();
  await expect(input).toHaveValue(edited);
  expect(serviceRequests).toEqual([]);
  await send.click();
  await expect(log.getByRole("link", { name: email })).toBeVisible();
  await expect(log.locator(".jf-answer")).toBeHidden();
  await expect(log).toContainText(edited);
  expect(posts).toHaveLength(1);
  expect(posts[0]).toMatchObject({ question: edited, history: [], recording: { notice: "notice-v2", turn: 1 } });
  for (const [label] of topics) await expect(button(panel, label)).toBeHidden();
  await expect(button(panel, ownQuestion)).toBeHidden();
  await clear.click();
  await expect(input).toHaveValue("");
  await expect(send).toBeDisabled();
  await expect(log).toBeEmpty();
  for (const [label] of topics) await expect(button(panel, label)).toHaveAttribute("aria-pressed", "false");
  await expect(button(panel, ownQuestion)).toBeVisible();
});

test("Only explicit replacement can overwrite a handwritten draft", async ({page, baseURL}) => {
  const { panel, input, log, send, serviceRequests } = await setup(page, baseURL, []);
  await page.goto("/?chat=open");
  await button(panel, ownQuestion).click();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue("");
  await expect(send).toBeDisabled();
  const handwritten = "怎么联系你们？";
  await input.fill(handwritten);
  await button(panel, topics[0][0]).press("Space");
  await expect(input).toHaveValue(handwritten);
  await button(panel, "Use example").click();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue(topics[0][1]);
  await expect(button(panel, topics[0][0])).toHaveAttribute("aria-pressed", "true");
  await expect(log).toBeEmpty();
  expect(serviceRequests).toEqual([]);
});
