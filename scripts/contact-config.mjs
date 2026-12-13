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
