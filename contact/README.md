# JAFORD contact delivery

The homepage, `/contact/` and product quotes share this integration. The main Pages release uses Formspree. Unconfigured local builds keep **Prepare email**. The static site, its Pages deployment, the Aliyun nameservers and incoming mail settings stay in place. This Worker is independent of the optional analytics service.

## Formspree

Use the public form ID from the verified Formspree endpoint, never an API key. Confirm the target `info@jaford.com`, email Reply-To, allowed domains, spam protection and retention in the Formspree dashboard. Leave `CONTACT_WORKER_ORIGIN` unset. Only the upstream GitHub Actions Pages build on main defaults to the public JAFORD form `mdezgwwo`. Override it with `FORMSPREE_FORM_ID` for a local `npm run build:preview`. The normal CI test build stays in draft mode. To restore draft mode on the site, remove the default in `scripts/contact-config.mjs` and unset both provider variables before publishing.

The homepage and Contact Us post `name`, `email` and `message`. **Request a Quote** asks only for `email` and `message`. It adds the selected `product`, the canonical `product_url` and a `subject`. Include `model` only for an explicit model and send any public JAFORD code separately as `reference`. Grade links end in the selected reference even if the browser still shows a different fragment. **Prefer email?** opens a draft with the same subject, product details and any enquiry text already entered. Closing the dialog clears the draft.

Run `npx playwright test tests/formspree.spec.js tests/product-quote.spec.js` after `npm run build` for intercepted tests. For a real test, use an authorized test enquiry and check the recipient inbox and Reply-To. A successful receipt does not prove delivery. On an ambiguous failure we do not automatically retry. Sending again can duplicate the message.

## Cloudflare Worker and Resend alternative

1. In [Resend Domains](https://resend.com/domains), confirm that the sending domain `jaford.com` is verified in the account you control. If it is already verified, keep the current records. Otherwise review the exact verification records with the DNS owner. Preserve incoming MX and existing SPF/DKIM records. Create a sending-only API key restricted to this domain. The fixed sender is `enquiries@jaford.com`. All enquiries go to `info@jaford.com`, with the customer's address as Reply-To.
2. In [Cloudflare](https://dash.cloudflare.com/), create a managed Turnstile widget for `jaford.com` and `www.jaford.com`. Keep the public site key separate from its secret. You can use Turnstile and workers.dev without transferring website hosting or DNS.
3. In Workers & Pages, import the GitHub repository with the root directory set to `contact`, production branch `main`, Worker name `jaford-contact`, no build command and deploy command `npx wrangler deploy`. Alternatively, from this directory run `npx wrangler@4 login` and `npx wrangler@4 deploy`. Keep the rate-limit binding in `wrangler.jsonc`. Enable the account's workers.dev subdomain if required.
4. In the Worker settings, add **RESEND_API_KEY** and **TURNSTILE_SECRET_KEY** as encrypted secrets. Add **TURNSTILE_SITE_KEY** as a public text variable. Save and deploy. Use runtime bindings, never a public build variable for secrets. Keep secrets out of commits, screenshots and chat.
5. Open `https://jaford-contact.<account>.workers.dev/config`. Only the public site key should appear. HTTP 503 means a binding is missing. This check does not exercise mail delivery.
6. Set [the GitHub Actions repository variable](https://github.com/JoeyUSTC/Jaford-Website/settings/variables/actions) `CONTACT_WORKER_ORIGIN` to the HTTPS origin above without `/config` or a trailing slash. Re-run the **Publish website preview** workflow using **Run workflow** on main. The publishing build checks the Worker and embeds the public endpoint and widget key. The normal test build keeps draft mode. Removing the Worker origin and republishing restores the default Formspree form on main.

## Verify before relying on delivery

Run `npm run test:contact` and the Playwright contact tests. These use simulated responses. After activation, verify both public forms with an authorized test message. Confirm provider acceptance, delivery in the intended inbox and the Reply-To address separately. Check the mobile layout, blocked verification and retry behavior. A 202 response means Resend accepted the request. Delivery can still fail later. Check bounces and account quotas in Resend.

## Data flow

Turnstile loads on submission. The Worker validates input and Turnstile, rate limits by IP (five attempts per minute per Cloudflare location), and sends plain text. A retry of the same form content reuses its idempotency key while the form remains mounted. No message database or customer auto-reply is created. Cloudflare processes the request and Resend processes email content and delivery metadata. Review provider retention and the site's privacy disclosures before activation. The Worker does not log message content. No operational credentials belong in Pages.
