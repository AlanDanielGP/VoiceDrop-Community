import { test } from "node:test";
import assert from "node:assert/strict";
import { PrismaClient } from "@prisma/client";
import { randomUUID } from "node:crypto";

test("local account, upload, moderation, credits and overlay lifecycle", { skip: !process.env.TEST_BASE_URL }, async () => {
  const base = process.env.TEST_BASE_URL!;
  assert.ok(["localhost", "127.0.0.1"].includes(new URL(base).hostname), "Integration tests must run locally");
  const db = new PrismaClient();
  const suffix = randomUUID().slice(0, 8);
  const ownerName = `owner_${suffix}`, viewerName = `viewer_${suffix}`;
  const post = async (action: string, cookie = "", fields: Record<string, string | Blob> = {}) => {
    const form = new FormData(); form.set("action", action);
    for (const [key, value] of Object.entries(fields)) form.set(key, value);
    return fetch(`${base}/api/action`, { method: "POST", headers: { origin: base, cookie }, body: form });
  };
  try {
    const register = async (username: string) => {
      const response = await post("register", "", { username, password: "CommunityTest2026!" });
      assert.equal(response.status, 200, await response.clone().text());
      return response.headers.get("set-cookie")!.split(";")[0];
    };
    const ownerCookie = await register(ownerName);
    const viewerCookie = await register(viewerName);
    assert.equal((await post("login", "", { username: viewerName, password: "incorrect_password" })).status, 400);
    const owner = await db.user.findUniqueOrThrow({ where: { username: ownerName } });
    const viewer = await db.user.findUniqueOrThrow({ where: { username: viewerName } });
    const upload = async () => {
      const response = await post("upload", viewerCookie, { streamer: ownerName, premium: "on", file: new Blob(["synthetic audio for API test"], { type: "audio/wav" }) });
      assert.equal(response.status, 200, await response.clone().text());
      return db.clip.findFirstOrThrow({ where: { senderId: viewer.id, status: "PENDING" }, orderBy: { createdAt: "desc" } });
    };
    const rejected = await upload();
    assert.equal((await db.user.findUniqueOrThrow({ where: { id: viewer.id } })).credits, 9);
    assert.equal((await post("approve", viewerCookie, { id: rejected.id })).status, 400);
    assert.equal((await post("reject", ownerCookie, { id: rejected.id })).status, 200);
    assert.equal((await post("reject", ownerCookie, { id: rejected.id })).status, 400);
    assert.equal((await db.user.findUniqueOrThrow({ where: { id: viewer.id } })).credits, 10);
    const approved = await upload();
    assert.equal((await fetch(`${base}/api/media/${approved.id}`)).status, 403);
    assert.equal((await post("approve", ownerCookie, { id: approved.id })).status, 200);
    const endpoint = `${base}/api/overlay/${owner.overlayToken}`;
    const event = await (await fetch(endpoint)).json();
    assert.ok(event.id);
    assert.equal(await (await fetch(endpoint)).json(), null, "Active lease prevents another claim");
    assert.equal((await fetch(`${base}${event.media}`)).status, 200);
    for (let i = 0; i < 2; i++) assert.equal((await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: event.id }) })).status, 200);
    assert.equal((await db.clip.findUniqueOrThrow({ where: { id: approved.id } })).status, "PLAYED");
    assert.equal(await (await fetch(endpoint)).json(), null);
    await db.user.update({ where: { id: viewer.id }, data: { credits: 0 } });
    assert.equal((await post("upload", viewerCookie, { streamer: ownerName, premium: "on", file: new Blob(["synthetic"], { type: "audio/wav" }) })).status, 400);
    assert.equal((await post("grant", viewerCookie)).status, 200);
    assert.equal((await post("upload", viewerCookie, { streamer: ownerName, file: new Blob(["<script>"], { type: "text/html" }) })).status, 400);
    assert.equal((await fetch(`${base}/api/action`, { method: "POST", headers: { origin: "https://invalid.example", cookie: viewerCookie } })).status, 403);
    assert.equal((await post("logout", viewerCookie)).status, 200);
    assert.equal((await post("grant", viewerCookie)).status, 401);
  } finally { await db.$disconnect(); }
});
