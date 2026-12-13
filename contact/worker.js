// Standalone Cloudflare Worker. No user-controlled recipients, HTML, or automatic replies.
const origins = new Set(["https://jaford.com", "https://www.jaford.com"]);
const recipient = "info@jaford.com";
const maxBytes = 40960;

async function readPayload(request) {
  if (!request.body || Number(request.headers.get("Content-Length")) > maxBytes) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", {fatal: true});
  let size = 0, raw = "";
  for (;;) {
    const {done, value} = await reader.read();
    if (done) return JSON.parse(raw + decoder.decode());
    size += value.length;
    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }
    raw += decoder.decode(value, {stream: true});
  }
}

function validate(data) {
  if (!data || !["name","email","enquiry","token","id"].every(k => typeof data[k] === "string")) return;
  const name = data.name.trim(), email = data.email.trim(), enquiry = data.enquiry.trim();
  if (!name || name.length > 120 || /[\p{Cc}\p{Zl}\p{Zp}]/u.test(data.name)) return;
  if (email.length > 200 || /\s/.test(data.email) ||
      !/^[a-z0-9.!#$%&'*+/=?^_{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email) ||
      email.includes("..") || email.startsWith(".") || email.includes(".@")) return;
  if (enquiry.length < 10 || enquiry.length > 5000 || enquiry.includes("\0")) return;
  if (!data.token || data.token.length > 2048 || !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(data.id)) return;
  return {name, email, enquiry, token:data.token, id:data.id};
}

export async function handleContact(request, env, send = fetch) {
  const path = new URL(request.url).pathname;
  const origin = request.headers.get("Origin");
  const headers = new Headers({"Cache-Control":"no-store", "Vary":"Origin"});
  if (origins.has(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Content-Type");
  }
  const respond = (status, body = {accepted:false}) => Response.json(body, {status, headers});
  const configured = env.RESEND_API_KEY && env.TURNSTILE_SECRET_KEY && env.TURNSTILE_SITE_KEY && env.ENQUIRY_LIMIT;
  if (path === "/config" && request.method === "GET") {
    return configured ? respond(200, {siteKey:env.TURNSTILE_SITE_KEY}) : respond(503);
  }
  if (path !== "/enquiries") return respond(404);
  if (!origins.has(origin)) return respond(403);
  if (request.method === "OPTIONS") return new Response(null, {status:204, headers});
  if (request.method !== "POST") return respond(405);
  if (!configured) return respond(503);
  if (request.headers.get("Content-Type")?.split(";")[0].trim() !== "application/json") return respond(415);

  try {
    const ip = request.headers.get("CF-Connecting-IP");
    if (!ip) return respond(403);
    if (!(await env.ENQUIRY_LIMIT.limit({key:ip})).success) return respond(429);
    const fields = validate(await readPayload(request).catch(() => null));
    if (!fields) return respond(400);
    const {name, email, enquiry, token, id} = fields;
    const check = await send("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method:"POST", redirect:"manual", signal:AbortSignal.timeout(6000),
      body:new URLSearchParams({secret:env.TURNSTILE_SECRET_KEY, response:token, remoteip:ip}),
    });
    if (!check.ok) return respond(503);
    const result = await check.json();
    if (result.success !== true || result.hostname !== new URL(origin).hostname || result.action !== "enquiry") return respond(403);

    const response = await send("https://api.resend.com/emails", {
      method:"POST", redirect:"manual", signal:AbortSignal.timeout(9000),
      headers:{"Content-Type":"application/json", Authorization:"Bearer " + env.RESEND_API_KEY, "Idempotency-Key":"enquiry/" + id},
      body:JSON.stringify({
        from:"JAFORD Website <enquiries@jaford.com>", to:[recipient], reply_to:email,
        subject:"JAFORD enquiry — " + name,
        text:"Name: " + name + "\nEmail: " + email + "\n\nEnquiry:\n" + enquiry,
      }),
    });
    const receipt = response.ok && await response.json();
    if (typeof receipt?.id !== "string" || !receipt.id) return respond(502);
    return respond(202, {accepted:true});
  } catch {
    // No raw request data, secrets or provider errors in logs or responses.
    return respond(503);
  }
}

export default {fetch: (request, env) => handleContact(request, env)};
