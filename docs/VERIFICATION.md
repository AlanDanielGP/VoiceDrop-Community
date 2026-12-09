# Verification and limitations

## Recorded validation

The initial implementation was verified locally with Node.js 22 on Windows:

| Check | Result |
| --- | --- |
| Dependency installation, Prisma generation, migration and fictional seed | Passed |
| ESLint and TypeScript | Passed |
| Production build and local production server startup | Passed |
| Unit tests and HTTP integration flow against the production build | 6 passed, 0 failed, 0 skipped |
| Docker Compose configuration validation | Passed |
| Docker image build and container startup | Not verified |
| Manual browser/OBS playback and accessibility | Not verified |

The initial [GitHub Actions run](https://github.com/AlanDanielGP/VoiceDrop-Community/actions/runs/48422927145) also passed. These results describe those runs; subsequent changes are checked by the repository workflow. No coverage percentage is claimed.

## Automated coverage

The HTTP flow verifies registration, invalid login, upload and simulated credit debit, ownership checks, rejection and a single refund, media authorization, approval and queue creation, playback leases, token-scoped media access, idempotent acknowledgement, insufficient-credit rejection, simulated grants, unsupported file types, origin protection, logout and session revocation.

Unit tests cover state transitions, credential validation, credit arithmetic, media policy and bounded multipart parsing, including requests without Content-Length. Integration media consists of synthetic bytes; these tests do not verify browser codecs or real OBS playback. See [local development](LOCAL_DEVELOPMENT.md) for running the complete suite. Without TEST_BASE_URL, the HTTP integration test explicitly skips.

## Known limitations

- Designed for localhost, one application process and one active overlay source per streamer.
- File selection only; browser recording and delegated moderator accounts are not implemented.
- File size and declared MIME type are validated. Duration/codec probing, transcoding and malware scanning are not implemented.
- Playback uses a two-minute lease and at-least-once delivery. Interrupted playback may repeat; long media can outlive its lease.
- Media range requests, pagination, token rotation, scheduled retention and orphan-file cleanup remain future enhancements.
- Public-service abuse protection and multi-process queue coordination require additional work before public hosting.
- Docker runtime and real OBS transparency, audio/autoplay and keyboard accessibility still require manual verification.

## Runtime requirements

Runtime uses local SQLite and filesystem storage. No Stripe, AWS, Twitch or email-provider account is needed. Package installation and Docker image downloads require network access. Prisma 6 is pinned; its package.json seed configuration currently emits a deprecation warning for the future Prisma 7 migration.

The project's distribution license remains undecided. Dependency license notices, including optional platform binaries, must be reviewed before redistribution. No production database or uploaded user media is included in the repository.
