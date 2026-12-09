# Database

SQLite is the only database provider. `prisma/schema.prisma` defines the Community model; commercial migrations are intentionally excluded. `prisma/migrations` contains the independent initial migration. `npm run db:setup` runs `prisma migrate deploy` and the fictional seed. Never supply a production database URL.

```mermaid
erDiagram
  User ||--o{ Session : authenticates
  User ||--o{ Clip : receives
  User ||--o{ Clip : submits
  Clip ||--o| OverlayEvent : queues
  User {
    string id PK
    string username UK
    string passwordHash
    int credits
    string overlayToken UK
  }
  Session {
    string tokenHash PK
    string userId FK
    datetime expiresAt
  }
  Clip {
    string id PK
    string streamerId FK
    string senderId FK
    string fileKey UK
    string status
    boolean premium
  }
  OverlayEvent {
    string id PK
    string clipId FK
    string status
    datetime leaseUntil
  }
```

Credits start at 10. A local grant adds 10 only when balance is at most 90; refunds may exceed 100 because they restore previously spent credits. Premium submission atomically decrements only a positive balance. Rejection and refund commit together; conditional status update prevents repeat refunds. Approval and event creation commit together. The unique clip-event relation prevents duplicate queue entries. Playback acknowledgement is idempotent.

Filesystem writes cannot participate in a database transaction: the handler removes a new file when clip creation fails. A process crash between file write and transaction commit can leave an orphan; cleanup is future work. Back up the entire data volume while the app is stopped. Uploaded data and generated DB files are ignored by Git.
