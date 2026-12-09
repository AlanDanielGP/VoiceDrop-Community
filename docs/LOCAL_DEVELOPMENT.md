# Local development

Use Node 22 and npm, or Docker Desktop with its Linux engine running. No Stripe, AWS, Twitch, email provider or cloud account is required. Package installation and Docker image acquisition require network access; app runtime does not call commercial services.

Follow the README quick start. `DATABASE_URL` must reference a local SQLite file; `.env.example` contains only fictional local settings. `APP_ORIGIN` must exactly match the browser origin, including scheme and port. Do not copy any commercial `.env` file. `npm run db:setup` applies versioned migrations and idempotently creates fictional accounts without overwriting existing balances or passwords.

For a production-mode local check run `npm run build` then `npm start`. `npm run dev` binds to 127.0.0.1. Docker Compose also binds the host port to 127.0.0.1. Keep that binding. The container runs as the Node user; the named volume stores both database and media.

Tests use Node's test runner through tsx. Integration tests (when `TEST_BASE_URL` is provided) require a running local application and use unique fictional usernames; never point them at a commercial instance. Their synthetic test media is intended to validate API behavior, not browser codec playback. Use your own non-sensitive playable clip for OBS verification.

After starting the application, run the full flow from another PowerShell terminal:

```powershell
$env:TEST_BASE_URL = "http://localhost:3000"
$env:DATABASE_URL = "file:../data/community.db"
npm test
```

Without `TEST_BASE_URL`, the HTTP test explicitly skips; the unit tests still run. The integration flow adds only uniquely named fictional accounts and synthetic clips to this local database.

Troubleshooting: start Docker Desktop if the engine pipe is missing; use Node 22 if Next rejects the Node version; create `data` before running migrations outside Docker. A missing media file returns 404. Browser autoplay restrictions require user interaction; enable autoplay in OBS. Failed playback remains leased and becomes eligible for retry after two minutes.
