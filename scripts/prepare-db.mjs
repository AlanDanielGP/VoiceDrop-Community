import { mkdir, open } from "node:fs/promises";
// SQLite on Windows may fail to create a missing database through the schema engine.
// An empty file is a valid starting point for SQLite. Never truncate existing data.
await mkdir("data", { recursive: true });
const file = await open("data/community.db", "a");
await file.close();
