# Ask Jaford private review

Use only the GitHub branch `preview/ask-jaford`. The Pages workflow publishes main. Never dispatch it for this review. Keep the independent private host owner-only, with its original address, DB binding, migrations and server secret. No production forms, analytics, domain or DNS changes.

With Node 24 and npm ci, run npm run lint, node preview/build.mjs, node --test preview/*.test.mjs and node preview/pack.mjs <new-stage-directory>. Sync the staged dist/client, dist/server and drizzle into the existing private project. Preserve both hosting manifests. A GitHub push does not publish the site.

Full catalog is the only mode. Only gpt-6-luna with medium reasoning can be called. The private Worker checks the existing key against GET /v1/models before each generation. No automatic fallback. The owner-private GET /preview-health.json returns only the configured model if listed, or unconfirmed, and the public grade count. Both /api/ask routes require visitor identity.

Every question includes the complete public catalog, cases, business information, rules and all successful exchanges on this page. Clear or reload resets history. Filter credentials, email addresses and links. Reject overlong inputs explicitly (8,000 characters per question, 200,000 request bytes, conservative envelope check). Provider truncation is disabled. No transcripts or credentials in application logs or DB. Store is disabled. The private preview retains 20 generation attempts per UTC day. The UI shows the Ask Jaford title and composer only until a conversation starts. Provider usage, model name, examples and catalog mode stay out of the interface. New chat resets this page’s history.

The comparison in comparison.md documents v9 only. The matching offline comparison code and the previous interface are available at 6a8ee76. Current multilingual regression tests are offline.
