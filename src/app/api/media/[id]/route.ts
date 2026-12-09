import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { load } from "@/lib/storage";
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const clip = await db.clip.findUnique({ where: { id }, include: { streamer: true } });
  if (!clip) return new Response("Not found", { status: 404 });
  const user = await currentUser();
  const token = new URL(request.url).searchParams.get("token");
  if (user?.id !== clip.streamerId && user?.id !== clip.senderId && !(token === clip.streamer.overlayToken && ["APPROVED", "PLAYED"].includes(clip.status))) return new Response("Forbidden", { status: 403 });
  try {
    const bytes = await load(clip.fileKey);
    return new Response(new Uint8Array(bytes), { headers: { "Content-Type": clip.contentType, "Content-Length": String(bytes.length), "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer" } });
  } catch { return new Response("Media missing", { status: 404 }); }
}
