import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "./db";
export const hash = (token: string) => createHash("sha256").update(token).digest("hex");
export async function currentUser() {
  const token = (await cookies()).get("community_session")?.value;
  if (!token) return null;
  const session = await db.session.findUnique({ where: { tokenHash: hash(token) }, include: { user: true } });
  return session && session.expiresAt > new Date() ? session.user : null;
}
export async function createSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  await db.session.create({ data: { tokenHash: hash(token), userId, expiresAt: new Date(Date.now() + 86400000) } });
  (await cookies()).set("community_session", token, { httpOnly: true, sameSite: "strict", path: "/", maxAge: 86400 });
}
