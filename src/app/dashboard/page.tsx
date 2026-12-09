import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import ActionForm from "@/components/action-form";
export const dynamic = "force-dynamic";
export default async function Dashboard() {
  const user = await currentUser(); if (!user) redirect("/");
  const clips = await db.clip.findMany({ where: { streamerId: user.id }, orderBy: { createdAt: "desc" }, take: 100, include: { sender: { select: { username: true } } } });
  return <main><Link href="/">← Home</Link><h1>Streamer dashboard</h1><p>{user.credits} simulated credits · No monetary value</p><ActionForm action="grant" /><p>Grant adds 10 credits up to a balance of 100.</p><p><Link href={`/s/${user.username}`}>Public profile</Link> · <Link href={`/overlay/${user.overlayToken}`}>OBS overlay</Link></p><p>Copy the overlay link into an OBS Browser Source (1280×720). Keep the token private. Refresh this page to update statuses.</p><h2>Moderation & playback</h2>{clips.map(clip => <article key={clip.id}><h3>{clip.sender.username} · {clip.status}</h3><video src={`/api/media/${clip.id}`} controls preload="none" />{clip.status === "PENDING" && ["approve", "reject"].map(action => <ActionForm key={action} action={action}><input type="hidden" name="id" value={clip.id} /></ActionForm>)}</article>)}</main>;
}
