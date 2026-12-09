import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import ActionForm from "@/components/action-form";
export default async function Profile({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  if (!await db.user.findUnique({ where: { username }, select: { id: true } })) notFound();
  return <main><Link href="/">← Home</Link><h1>@{username}</h1><p>Sign in, then send an audio or video clip. Every submission is moderated.</p><ActionForm action="upload"><input type="hidden" name="streamer" value={username} /><label>Clip (audio ≤3 MB, video ≤8 MB)<input type="file" name="file" accept="audio/webm,audio/mp4,audio/mpeg,audio/wav,video/mp4,video/webm" required /></label><label><input type="checkbox" name="premium" /> Spend one simulated credit (refunded if rejected)</label></ActionForm></main>;
}
