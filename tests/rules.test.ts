import { test } from "node:test";
import assert from "node:assert/strict";
import { transition, credentials, spendCredit } from "../src/lib/rules";
import { isAllowedClipContentType, getMaxFileSizeBytesForContentType } from "../src/lib/media-rules";
import { readForm } from "../src/lib/form";
test("moderation is terminal and playback requires approval", () => {
  assert.equal(transition("PENDING", "approve"), "APPROVED");
  assert.equal(transition("PENDING", "reject"), "REJECTED");
  assert.equal(transition("APPROVED", "consume"), "PLAYED");
  for (const status of ["REJECTED", "PLAYED", "APPROVED"]) assert.throws(() => transition(status, "approve"));
  assert.throws(() => transition("PENDING", "consume"));
});
test("credentials reject unsafe names and weak passwords", () => {
  assert.equal(credentials.safeParse({ username: "demo_user", password: "CommunityDemo2026!" }).success, true);
  for (const username of ["../admin", "A", "<script>"]) assert.equal(credentials.safeParse({ username, password: "CommunityDemo2026!" }).success, false);
  assert.equal(credentials.safeParse({ username: "demo_user", password: "short" }).success, false);
});
test("credits cannot go negative or accept fractional balances", () => {
  assert.equal(spendCredit(1), 0);
  for (const balance of [0, -1, NaN, 0.5]) assert.throws(() => spendCredit(balance));
});
test("media policy excludes active content and bounds uploads", () => {
  assert.equal(isAllowedClipContentType("text/html"), false);
  assert.equal(isAllowedClipContentType("image/svg+xml"), false);
  assert.equal(getMaxFileSizeBytesForContentType("audio/wav"), 3 * 1024 * 1024);
  assert.equal(getMaxFileSizeBytesForContentType("video/mp4"), 8 * 1024 * 1024);
});
test("multipart parser bounds requests without a Content-Length header", async () => {
  const oversized = new Request("http://localhost", {
    method: "POST",
    body: new Uint8Array(9 * 1024 * 1024 + 1),
    headers: { "Content-Type": "multipart/form-data; boundary=test" },
  });
  await assert.rejects(readForm(oversized), /Upload too large/);
  const data = new FormData(); data.set("action", "login");
  const parsed = await readForm(new Request("http://localhost", { method: "POST", body: data }));
  assert.equal(parsed.get("action"), "login");
});
