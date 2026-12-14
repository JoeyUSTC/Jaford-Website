import test from "node:test";
import assert from "node:assert/strict";
import {handleContact} from "./worker.js";
import {contactMeta} from "../scripts/contact-config.mjs";
import {contactEmail} from "../src/contact-presence.js";

const worker = "https://jaford-contact.example.workers.dev";
const env = {
  RESEND_API_KEY:"test-mail-secret", TURNSTILE_SECRET_KEY:"test-verify-secret", TURNSTILE_SITE_KEY:"12345678901234567890",
  ENQUIRY_LIMIT:{limit:async () => ({success:true})},
};
const valid = {name:"J. Yang", email:"research+lab@example.org", enquiry:"Please quote <JF-RC-201>.", token:"test", id:crypto.randomUUID()};
const verification = {success:true, hostname:"jaford.com", action:"enquiry"};
function request(data = valid, headers = {}, method = "POST") {
  return new Request(worker + "/enquiries", {
    method, headers:{"CF-Connecting-IP":"192.0.2.1", Origin:"https://jaford.com", "Content-Type":"application/json", ...headers},
    body:method === "POST" ? JSON.stringify(data) : undefined,
  });
}
test("unconfigured builds stay local and the public config contains no secrets", async () => {
  assert.equal(await contactMeta(""), "");
  await assert.rejects(contactMeta(worker + "/unexpected"));
  const read = bindings => url => handleContact(new Request(url), bindings);
  await assert.rejects(contactMeta(worker, read({...env, RESEND_API_KEY:""})));
  const meta = await contactMeta(worker, read(env));
  assert.ok(meta.includes(worker + "/enquiries"));
  assert.ok(meta.includes(env.TURNSTILE_SITE_KEY));
  assert.doesNotMatch(meta, /secret/);
  assert.deepEqual(await (await read(env)(worker + "/config")).json(), {siteKey:env.TURNSTILE_SITE_KEY});
});

test("only the fixed inbox receives a plain text message with a customer reply address", async () => {
  const calls = [];
  const result = await handleContact(request({...valid, to:"other@example.org", subject:"forged"}), env, async (url, opts) => {
    calls.push({url, opts});
    return Response.json(calls.length === 1 ? verification : {id:"provider-receipt"});
  });
  assert.equal(result.status, 202);
  assert.deepEqual(await result.json(), {accepted:true});
  assert.ok(calls.every(call => call.opts.redirect === "manual"));
  assert.equal(calls[0].url, "https://challenges.cloudflare.com/turnstile/v0/siteverify");
  assert.equal(calls[0].opts.body.get("response"), valid.token);
  assert.equal(calls[1].url, "https://api.resend.com/emails");
  assert.equal(calls[1].opts.headers["Idempotency-Key"], "enquiry/" + valid.id);
  const mail = JSON.parse(calls[1].opts.body);
  assert.deepEqual(mail.to,[contactEmail]);
  assert.equal(mail.reply_to,valid.email);
  assert.equal(mail.from,"JAFORD Website <enquiries@jaford.com>");
  assert.ok(mail.text.includes(valid.enquiry));
  assert.ok(!mail.html && !mail.subject.includes("forged"));
});

test("invalid origins, limits, bodies, headers and absent bindings fail before sending", async () => {
  let calls = 0;
  const run = (req, overrides) => handleContact(req, {...env, ...overrides}, () => calls++);
  const cors = await run(request(valid, {}, "OPTIONS"));
  assert.equal(cors.status,204);
  assert.equal(cors.headers.get("Access-Control-Allow-Origin"),"https://jaford.com");
  assert.equal((await run(request(valid, {Origin:"https://evil.example.org"}))).status,403);
  assert.equal((await run(request(valid, {"Content-Type":"text/plain"}))).status,415);
  assert.equal((await run(request(), {TURNSTILE_SECRET_KEY:""})).status,503);
  assert.equal((await run(request(), {ENQUIRY_LIMIT:{limit:async () => ({success:false})}})).status,429);
  for (const fields of [{enquiry:" ".repeat(50)}, {enquiry:"x".repeat(5001)}, {enquiry:"x".repeat(42000)}, {email:"a@b.com,b@c.co"},
    {name:"attacker\r\nBcc: x@example.org"}, {email:"a@b.com\n"}, {email:"invalid"}, {token:""}, {id:"bad"}]) {
    assert.equal((await run(request({...valid,...fields}))).status,400);
  }
  assert.equal(calls,0);
});

test("Turnstile must confirm the expected host and action", async () => {
  for (const response of [{success:false}, {...verification, hostname:"other.org"}, {...verification, action:"login"}]) {
    let calls = 0;
    const result = await handleContact(request(), env, async () => {calls++;return Response.json(response);});
    assert.equal(result.status,403);
    assert.equal(calls,1);
  }
});

test("missing Resend receipts, service errors and timeouts never claim acceptance", async () => {
  for (const reply of [() => Response.json({}), () => new Response("secret", {status:403}), () => {throw new Error("timeout");}]) {
    const result = await handleContact(request(), env, async url => url.includes("siteverify") ? Response.json(verification) : reply());
    assert.ok(result.status >= 500);
    assert.deepEqual(await result.json(),{accepted:false});
  }
});

test("Formspree accepts a form ID only and cannot run alongside the Worker", async () => {
  const {formspreeMeta} = await import("../scripts/contact-config.mjs");
  assert.match(formspreeMeta("testform"), /https:\/\/formspree\.io\/f\/testform"/);
  for (const input of ["", "abc", "https://example.org", 'testform" data-x="', "a/b"]) {
    assert.throws(() => formspreeMeta(input));
  }
  assert.throws(() => formspreeMeta("testform", worker));
});

test("only the primary Pages release defaults to the verified JAFORD form", async () => {
  const {pagesFormId} = await import("../scripts/contact-config.mjs");
  const release = {GITHUB_ACTIONS:"true", GITHUB_REPOSITORY:"JoeyUSTC/Jaford-Website", GITHUB_REF:"refs/heads/main"};
  assert.equal(pagesFormId(release), "mdezgwwo");
  assert.equal(pagesFormId({}), undefined);
  assert.equal(pagesFormId({...release, GITHUB_REPOSITORY:"other/fork"}), undefined);
  assert.equal(pagesFormId({...release, GITHUB_REF:"refs/heads/test"}), undefined);
  assert.equal(pagesFormId({...release, CONTACT_WORKER_ORIGIN:worker}), undefined);
  assert.equal(pagesFormId({...release, FORMSPREE_FORM_ID:"testform"}), "testform");
});
