# Ask Jaford private review

Use only the GitHub branch `preview/ask-jaford`. The repository's Pages workflow publishes main. Never dispatch that workflow for this review. The separate private hosting project must remain owner-only and keep its original address. Do not use the production form provider, analytics, DNS or custom domain.

Build with Node 24, `npm ci`, `node preview/build.mjs`, then `node --test preview/*.test.mjs`. The review build uses an allowlisted catalog extracted from rendered public grades. Check the review flags in version.json and the canonical reference targets before syncing the checked revision to the same private host. GitHub and the private host have separate remotes. A GitHub push alone cannot publish the private build.

Until a dedicated key is provisioned, the static review serves in-browser lookup only. No model is called. Do not enable the generation flag on static hosting. The optional server adapter requires an owner-authenticated same-origin route, a dedicated ASK_PREVIEW_KEY secret and a separate quota database initialized with usage.sql. It accepts a product question only and reads the server's public catalog. It reserves at most 20 calls per UTC day for the whole review site and limits responses to 220 tokens. It has no mail, supplier, account or checkout tools. Use simulated responses in tests. Never place credentials in this repository.
