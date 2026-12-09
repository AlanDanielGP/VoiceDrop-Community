import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { randomBytes } from "node:crypto";
import { mkdir } from "node:fs/promises";
const db = new PrismaClient();
try {
  await mkdir("data/uploads", { recursive: true });
  for (const username of ["demo_streamer", "demo_viewer"]) {
    await db.user.upsert({ where: { username }, update: {}, create: { username, passwordHash: await hash("CommunityDemo2026!", 12), overlayToken: randomBytes(24).toString("hex") } });
  }
  console.log("Fictional users ready: demo_streamer, demo_viewer / CommunityDemo2026!");
} finally { await db.$disconnect(); }
