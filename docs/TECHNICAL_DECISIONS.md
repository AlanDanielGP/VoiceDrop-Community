# Technical decisions

1. Preserve Next.js, React, TypeScript, Tailwind and Prisma to retain the original architecture's recognizable page/API/database boundaries.
2. Reuse pure media-policy code; replace commercial-coupled components rather than distribute hidden business rules and unused integrations. No copied commercial assets or Git history.
3. SQLite in the app container satisfies Docker-local persistence with one service. It deliberately targets one local process; do not scale containers against the same file.
4. Local filesystem storage avoids cloud credentials. Opaque file keys and authenticated media handlers prevent path traversal and unauthorized pending-clip previews.
5. Random database-backed sessions avoid a shared signing secret. Local HTTP cookies are HttpOnly and SameSite Strict. State-changing browser actions additionally enforce exact origin.
6. Simulated integer balances demonstrate atomic accounting without copying commercial ledger, purchase or payout logic. Rejection refunds once; playback consumes the submitted credit.
7. Polling and leases avoid additional real-time infrastructure. Recovery offers at-least-once delivery and assumes one OBS source per streamer. Long media over two minutes can outlive a lease; duration verification is pending.
8. Node test runner plus tsx supports TypeScript tests without a large framework. Zod, bcrypt, Prisma and Next already belong to the original stack. tsx is the sole new test/seed execution tool; dependency licenses are recorded separately before publication.

No project license is selected. The author must confirm ownership and select a distribution license. Dependency license metadata alone does not settle trademark, patent or source ownership questions.
