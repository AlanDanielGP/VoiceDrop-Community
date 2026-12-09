# VoiceDrop Community Edition

A local portfolio edition of [VoiceDrop](https://voicedrop.cloud) by **Alan Daniel Gómez Peña** ([GitHub](https://github.com/AlanDanielGP)). Audience members submit short audio/video clips; streamers review them and play approved content through an OBS browser overlay.

## Features

Local registration and password login, public streamer profiles, file uploads, streamer moderation, a durable playback queue, token-scoped OBS overlay and simulated credits with rejection refunds. All accounts and media stay on your machine.

## Quick start

With Docker Desktop running:

```sh
docker compose up --build
```

Open http://localhost:3000. Login as `demo_streamer` or `demo_viewer` with password `CommunityDemo2026!`. These are fictional local credentials. SQLite and uploads persist in the `community-data` volume. Stop with `docker compose down`; removing the volume deletes your local demo data.

Without Docker (Node.js 22):

```sh
npm ci
cp .env.example .env
mkdir -p data
npm run db:setup
npm run dev
```

On PowerShell, use `Copy-Item .env.example .env` and `New-Item -ItemType Directory -Force data` instead of `cp` and `mkdir -p`. Prisma reads `.env`; Next reads it for the app. Use the exact localhost URL above for origin validation.

## Example walkthrough

1. Sign in as demo_viewer, open demo_streamer's profile and upload a browser-playable WAV, MP3, MP4 or WebM.
2. Optionally spend one simulated credit; use `grant` in your dashboard for more.
3. Sign in as demo_streamer, preview and approve the submission in the dashboard.
4. Open the overlay link or paste its absolute URL into an OBS Browser Source (1280×720).
5. Allow autoplay if prompted. Completion marks the clip PLAYED. Rejecting a pending premium clip refunds its one credit.

## Stack and architecture

Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, Prisma 6, SQLite, bcrypt and Zod. Route handlers enforce authentication and ownership. Files remain outside public assets; authenticated media endpoints serve them. Transactions couple credit debits/refunds with clip state changes. SQLite is deliberately chosen for the single-process local demo, including Docker.

The commercial edition includes payment processing, payouts, cloud storage, email and Twitch integrations. Community excludes those systems and commercial financial rules. Credits have no monetary value. Community uses file selection rather than the commercial recording interface and does not implement delegated moderator accounts. It is intended for local use, with one active overlay per streamer.

## Quality and documentation

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

See [architecture](docs/ARCHITECTURE.md), [local development](docs/LOCAL_DEVELOPMENT.md), [database](docs/DATABASE.md), [decisions](docs/TECHNICAL_DECISIONS.md) and [verification and limitations](docs/VERIFICATION.md). GitHub Actions runs installation, lint, types, tests and build; no deployment job exists.

## Publication status

No distribution license has been selected. Do not assume this code is licensed for redistribution until the author chooses one. Dependency notices and ownership must be reviewed before publication. No production credentials or customer records are required.
