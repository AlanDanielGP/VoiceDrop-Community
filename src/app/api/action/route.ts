import { randomUUID, randomBytes } from "node:crypto";
import { hash as passwordHash, compare } from "bcryptjs";
import { cookies } from "next/headers";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { currentUser, createSession, hash } from "@/lib/auth";
import { credentials, transition } from "@/lib/rules";
import { isAllowedClipContentType, getMaxFileSizeBytesForContentType } from "@/lib/media-rules";
import { store, remove } from "@/lib/storage";
import { readForm } from "@/lib/form";

export async function POST(request: Request) {
  if (request.headers.get("origin") !== (process.env.APP_ORIGIN || "http://localhost:3000")) return Response.json({ error: "Invalid origin." }, { status: 403 });
  if (Number(request.headers.get("content-length")) > 9 * 1024 * 1024) return Response.json({ error: "Upload too large." }, { status: 413 });
  try {
    const form = await readForm(request);
    const action = String(form.get("action"));
    if (action === "register" || action === "login") {
      const input = credentials.parse({ username: form.get("username"), password: form.get("password") });
      let user = await db.user.findUnique({ where: { username: input.username } });
      if (action === "register") {
        if (user) throw new Error("Username unavailable.");
        user = await db.user.create({ data: { username: input.username, passwordHash: await passwordHash(input.password, 12), overlayToken: randomBytes(24).toString("hex") } });
      } else if (!user || !(await compare(input.password, user.passwordHash))) throw new Error("Invalid credentials.");
      await createSession(user!.id);
      return Response.json({ ok: true });
    }
    const user = await currentUser();
    if (!user) return Response.json({ error: "Sign in first." }, { status: 401 });
    if (action === "logout") {
      const jar = await cookies();
      const token = jar.get("community_session")?.value;
      if (token) await db.session.deleteMany({ where: { tokenHash: hash(token) } });
      jar.delete("community_session");
    } else if (action === "grant") {
      await db.user.updateMany({ where: { id: user.id, credits: { lte: 90 } }, data: { credits: { increment: 10 } } });
    } else if (action === "upload") {
      const file = form.get("file");
      if (!(file instanceof File) || !isAllowedClipContentType(file.type) || file.size < 1 || file.size > getMaxFileSizeBytesForContentType(file.type)) throw new Error("Choose a supported audio/video file within the size limit.");
      const streamer = await db.user.findUnique({ where: { username: String(form.get("streamer")) } });
      if (!streamer) throw new Error("Streamer not found.");
      const premium = form.get("premium") === "on";
      const key = randomUUID();
      await store(key, Buffer.from(await file.arrayBuffer()));
      try {
        await db.$transaction(async tx => {
          if (premium) {
            const debit = await tx.user.updateMany({ where: { id: user.id, credits: { gt: 0 } }, data: { credits: { decrement: 1 } } });
            if (debit.count !== 1) throw new Error("Insufficient credits.");
          }
          await tx.clip.create({ data: { streamerId: streamer.id, senderId: user.id, fileKey: key, contentType: file.type, premium } });
        });
      } catch (error) { await remove(key); throw error; }
    } else if (action === "approve" || action === "reject") {
      await db.$transaction(async tx => {
        const clip = await tx.clip.findFirst({ where: { id: String(form.get("id")), streamerId: user.id } });
        if (!clip) throw new Error("Clip not found.");
        const status = transition(clip.status, action);
        const updated = await tx.clip.updateMany({ where: { id: clip.id, status: clip.status }, data: { status } });
        if (updated.count !== 1) throw new Error("Clip already moderated.");
        if (action === "approve") await tx.overlayEvent.create({ data: { clipId: clip.id } });
        if (action === "reject" && clip.premium) await tx.user.update({ where: { id: clip.senderId }, data: { credits: { increment: 1 } } });
      });
    } else throw new Error("Unknown action.");
    return Response.json({ ok: true });
  } catch (error) {
    if (error instanceof RangeError) return Response.json({ error: error.message }, { status: 413 });
    if (error instanceof Prisma.PrismaClientKnownRequestError) return Response.json({ error: "The operation conflicted. Please retry." }, { status: 409 });
    return Response.json({ error: error instanceof Error ? error.message : "Operation failed." }, { status: 400 });
  }
}
