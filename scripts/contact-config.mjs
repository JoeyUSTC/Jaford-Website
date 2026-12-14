// The endpoint ID is public. Only the upstream Pages release may default to
// the live inbox. Local previews, forks and the test build stay in draft mode.
export function pagesFormId(env) {
  if (env.FORMSPREE_FORM_ID || env.CONTACT_WORKER_ORIGIN) return env.FORMSPREE_FORM_ID;
  if (env.GITHUB_ACTIONS === "true" && env.GITHUB_REPOSITORY === "JoeyUSTC/Jaford-Website" &&
      env.GITHUB_REF === "refs/heads/main") return "mdezgwwo";
}

// A public form ID only. Never accept arbitrary destinations or API keys.
export function formspreeMeta(id, workerOrigin) {
  if (!/^[a-z0-9]{8,32}$/.test(id) || workerOrigin) {
    throw new Error("Use a valid Formspree form ID and disable the Worker origin.");
  }
  return '<meta name="jaford-contact" data-provider="formspree" content="https://formspree.io/f/' + id + '">';
}

// Only a public Worker origin and Turnstile site key belong in the Pages artifact.
export async function contactMeta(origin, send = fetch) {
  if (!origin) return "";
  if (!/^https:\/\/jaford-contact\.[a-z0-9-]+\.workers\.dev$/.test(origin)) {
    throw new Error("Expected the HTTPS origin of the jaford-contact Worker.");
  }
  const config = await send(origin + "/config", {redirect:"error", signal:AbortSignal.timeout(10000)});
  const siteKey = config.ok && (await config.json()).siteKey;
  if (typeof siteKey !== "string" || !/^[a-zA-Z0-9_-]{20,64}$/.test(siteKey)) {
    throw new Error("Contact Worker is not configured. Check Cloudflare bindings before enabling direct submission.");
  }
  return '<meta name="jaford-contact" content="' + origin + '/enquiries" data-sitekey="' + siteKey + '">';
}
