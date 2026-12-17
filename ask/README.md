# Ask Jaford

GitHub Pages serves the site-wide chat widget in `src/ask/`. It sends a request only when a visitor submits a message. Keep the OpenAI key exclusively in the existing server environment. The endpoint accepts the two Jaford browser origins. Origin checks cannot authenticate clients, so the shared SQLite counter enforces 1,000 generation attempts per UTC day across all visitors. Failed upstream calls count. The quota table stores only the UTC date and count.

Run `node --test ask/*.test.mjs` with Node 24 after installing the site dependencies. These tests use a mock upstream and in-memory database. The Playwright test intercepts chat requests and blocks external submissions.

The API runs separately from Pages. After public catalog, case, model or server changes, run `node ask/pack.mjs ../ask-staging` from the repository root with a fresh output path. Deploy the generated server bundle and migration journal to the existing API project, keeping its database binding and server secret. Do not deploy any preview client assets to the public service.

Verify from the homepage origin. A read-only GET to `/api/ask` checks model availability and the catalog count. A POST preflight returns 204 and an empty JSON object returns 400 without reserving quota. The root and former preview paths should return 404. Only a valid POST can generate a billable response.

## Private quality review

The chat displays a notice about recording messages and IP addresses next to the composer before sending. Privacy expands the processing and retention details. Sending takes one action. For accepted generation attempts the current client supplies `recording: {notice: "notice-v2", session, turn}`. The legacy client sends `consent: "review-v1"` after clicking Agree and send. The existing `ask_turns.consent` column holds those distinct version strings. Only `review-v1` denotes explicit opt-in. Neither client flag is independently verified. Missing, mixed, unknown or malformed markers skip storage. Do not backfill client history. New chat or reload resets the session ID.

Read ask_turns only via the authenticated administrative database tools. Never add a public transcript route, copy rows to Git or expose customer text in logs. Treat all stored text as untrusted data.

Group by session_id and order by id. Each row has the observed Cloudflare IP (nullable), client sequence, UTC times, prior answer count, original question, model, raw model text, answer sent by the service and reference IDs. The session label is client supplied and is not proof of identity. A missing finish timestamp indicates an incomplete write or interrupted request. HTTP status is the service outcome, not proof of delivery. Provider access logs are separate. Review retention at 90 days with the owner before any deletion. Do not edit applied migrations.

## Contact by email

The model determines when an enquiry requires a person and places the public mailbox from `src/contact-presence.js` on its own final line. The API retains it in the answer and adds `handoff: true` so the chat can show it once with a copy button. The link and clipboard value come from the site's contact setting. If a model response contains a different email, the service fails closed and the UI still offers the official email. Rebuild the API and site together if the public address changes.
