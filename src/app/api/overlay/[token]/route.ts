import { db } from "@/lib/db";
import { transition } from "@/lib/rules";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ token: string }> };
export async function GET(_: Request, context: Context) {
  const { token } = await context.params;
  const user = await db.user.findUnique({ where: { overlayToken: token } });
  if (!user) return Response.json({ error: "Unknown overlay." }, { status: 404 });
  const event = await db.$transaction(async tx => {
    const active = await tx.overlayEvent.findFirst({ where: { clip: { streamerId: user.id }, status: "DELIVERING", leaseUntil: { gt: new Date() } } });
    if (active) return null;
    const next = await tx.overlayEvent.findFirst({ where: { clip: { streamerId: user.id }, OR: [{ status: "QUEUED" }, { status: "DELIVERING", leaseUntil: { lte: new Date() } }] }, orderBy: { createdAt: "asc" } });
    if (!next) return null;
    await tx.overlayEvent.update({ where: { id: next.id }, data: { status: "DELIVERING", leaseUntil: new Date(Date.now() + 120000) } });
    return next;
  });
  return Response.json(event ? { id: event.id, media: `/api/media/${event.clipId}?token=${token}` } : null, { headers: { "Cache-Control": "no-store" } });
}
export async function POST(request: Request, context: Context) {
  const { token } = await context.params;
  try {
    const { id } = await request.json();
    await db.$transaction(async tx => {
      const event = await tx.overlayEvent.findFirst({ where: { id, clip: { streamer: { overlayToken: token } } }, include: { clip: true } });
      if (!event) throw new Error("Event not found.");
      if (event.status === "CONSUMED") return;
      if (event.status !== "DELIVERING") throw new Error("Event not delivering.");
      await tx.clip.update({ where: { id: event.clipId }, data: { status: transition(event.clip.status, "consume") } });
      await tx.overlayEvent.update({ where: { id }, data: { status: "CONSUMED", leaseUntil: null } });
    });
    return Response.json({ ok: true });
  } catch { return Response.json({ error: "Invalid playback acknowledgement." }, { status: 400 }); }
}
