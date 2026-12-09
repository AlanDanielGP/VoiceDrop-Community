import Link from "next/link";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import ActionForm from "@/components/action-form";
export const dynamic = "force-dynamic";
export default async function Home() {
  const user = await currentUser();
  const streamers = await db.user.findMany({ select: { username: true }, take: 50 });
  return <main><p className="eyebrow">LOCAL · OPEN DEVELOPMENT · SIMULATED CREDITS</p><h1>VoiceDrop <span>Community Edition</span></h1><p>Give your audience a voice. Collect clips, moderate them, and play them on stream.</p>
    {user ? <><p>Welcome, {user.username}. <Link href="/dashboard">Open dashboard →</Link></p><ActionForm action="logout" /></> : <section><h2>Join the community</h2><p>Demo: demo_streamer / CommunityDemo2026!</p>{["login", "register"].map(action => <ActionForm key={action} action={action}><label>Username<input name="username" required pattern="[a-z0-9_]{3,24}" autoComplete="username" /></label><label>Password<input name="password" type="password" minLength={12} maxLength={72} required autoComplete={action === "login" ? "current-password" : "new-password"} /></label></ActionForm>)}</section>}
    <section><h2>Streamers</h2>{streamers.map(s => <p key={s.username}><Link href={`/s/${s.username}`}>@{s.username} →</Link></p>)}</section><footer>By Alan Daniel Gómez Peña · <a href="https://voicedrop.cloud">Commercial edition</a></footer></main>;
}
