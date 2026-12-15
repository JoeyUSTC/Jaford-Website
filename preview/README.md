# Ask Jaford private review

Use only the GitHub branch `preview/ask-jaford`. The repository's Pages workflow publishes main. Never dispatch that workflow for this review. The separate private hosting project must remain owner-only and keep its original address. Do not use the production form provider, analytics, DNS or custom domain.

Build with Node 24, `npm ci`, `node preview/build.mjs`, then `node --test preview/*.test.mjs`. The review build uses an allowlisted catalog extracted from rendered public grades. Check the review flags in version.json and the canonical reference targets before syncing the checked revision to the same private host. GitHub and the private host have separate remotes. A GitHub push alone cannot publish the private build.

The private site runs the Worker built by node preview/pack.mjs <new-stage-directory> after the catalog build. Copy the staged dist and drizzle into the same private project, preserving its ID, d1 binding DB and secret OPENAI_API_KEY. Never publish this branch through Pages. The server permits signed-in requests only, reserves 20 calls per UTC day across the preview, and uses GPT-6 Luna with store disabled. Only previous turns in this page and selected public records are provided. The local catalog remains available on errors. No secret, supplier data or customer enquiry fields belong in the build.
