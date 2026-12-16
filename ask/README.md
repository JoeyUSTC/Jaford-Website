# Ask Jaford

GitHub Pages serves the homepage widget in `src/ask/`. It sends a request only when a visitor submits a message. Keep the OpenAI key exclusively in the existing server environment. The endpoint accepts the two Jaford browser origins. Origin checks cannot authenticate clients, so the shared SQLite counter enforces 1,000 generation attempts per UTC day across all visitors. Failed upstream calls count. The database stores only the day and count.

Run `node --test ask/*.test.mjs` with Node 24 after installing the site dependencies. These tests use a mock upstream and in-memory database. The Playwright test intercepts chat requests and blocks external submissions.

The API runs separately from Pages. After public catalog, case, model or server changes, run `node ask/pack.mjs ../ask-staging` from the repository root with a fresh output path. Deploy the generated server bundle and migration journal to the existing API project, keeping its database binding and server secret. Do not deploy any preview client assets to the public service.

Verify from the homepage origin. A read-only GET to `/api/ask` checks model availability and the catalog count. A POST preflight returns 204 and an empty JSON object returns 400 without reserving quota. The root and former preview paths should return 404. Only a valid POST can generate a billable response.
