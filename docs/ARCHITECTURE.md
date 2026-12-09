# Architecture

```mermaid
flowchart LR
  Browser[Viewer / streamer browser] --> Next[Next.js pages and route handlers]
  OBS[OBS Browser Source] --> Next
  Next --> Auth[Opaque session validation]
  Next --> Prisma
  Prisma --> SQLite[(Local SQLite volume)]
  Next --> Files[Local uploads volume]
```

Server pages query Prisma and display only the fields needed for the current view. Client forms submit multipart requests to `/api/action`; state-changing cookie-authenticated operations validate the configured origin. Passwords use bcrypt; only SHA-256 hashes of random session tokens are persisted. Sessions expire after one day and logout deletes them. Overlay tokens act as bearer credentials, independent of browser sessions. Media access requires sender/owner session or an approved clip's overlay token.

```mermaid
sequenceDiagram
  participant V as Signed-in viewer
  participant API as Action handler
  participant F as Local storage
  participant DB as SQLite
  V->>API: Upload file + streamer + optional credit
  API->>API: Validate type and size
  API->>F: Save random file key
  API->>DB: Transaction: conditional debit + PENDING clip
  alt Transaction failure
    API->>F: Remove orphan upload
  end
  API-->>V: Success or validation error
```

```mermaid
stateDiagram-v2
  [*] --> PENDING
  PENDING --> APPROVED: Owner approves / create event
  PENDING --> REJECTED: Owner rejects / refund simulated credit
  APPROVED --> PLAYED: Overlay acknowledges completion
```

```mermaid
stateDiagram-v2
  [*] --> QUEUED
  QUEUED --> DELIVERING: Poll claims oldest event
  DELIVERING --> DELIVERING: Lease expires / retry
  DELIVERING --> CONSUMED: Idempotent acknowledgement
```

Each overlay claim leases playback for two minutes. Use one overlay source per streamer. A disconnected consumer may replay a clip after lease expiry; exactly-once playback cannot be guaranteed. Rejected clips never enter the queue. Dashboard lists the last 100 clips and refreshes on form success; manual refresh shows playback updates.

This local demo does not implement public-service abuse protection, rate limiting, duration/codec probing, transcoding, scheduled cleanup, moderator delegation or cross-process queue coordination. MIME and size checks are not a malware scanner. Keep the service bound to localhost; public hosting requires a separate hardening review. HTTP session cookies intentionally work on local Docker HTTP.
