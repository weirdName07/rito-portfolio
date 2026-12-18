import { unlock } from "./unlock";
import { test, expect } from "@playwright/test";

test("production streams only through the player when a server key is available", async ({ page, request }) => {
  test.setTimeout(60000);
  const response = await request.get("/api/portfolio?view=music");
  expect(response.ok()).toBe(true);
  const { tracks } = await response.json();
  const direct = await request.get("/music/wnba.mp3");
  expect(direct.headers()["content-type"] || "").not.toMatch(/^audio/);
  if (!tracks.length) {
    expect((await request.get("/api/portfolio?view=audio&track=wnba")).status()).toBe(404);
    await page.goto("/");
    await unlock(page);
    await expect(page.locator(".music-toggle")).toHaveCount(0);
    return;
  }
  expect(tracks).toHaveLength(5);
  for (const headers of [
    { "Sec-Fetch-Site": "cross-site" }, { Cookie: "portfolio_player=1" },
  ]) {
    expect((await request.get(tracks[0].source, { headers })).status()).toBe(403);
  }
  for (const track of tracks) {
    const link = await request.get(track.source, { headers: { "Sec-Fetch-Dest": "document" } });
    expect(link.status()).toBe(403);
    const file = await request.get(track.source, { headers: { Range: "bytes=0-255", "Sec-Fetch-Dest": "audio" } });
    expect(file.status()).toBe(206);
    expect(file.headers()["content-type"]).toMatch(/^audio\/(mpeg|mp3)/);
    expect((await file.body()).length).toBe(256);
  }

  const downloads = [];
  page.on("request", req => {
    if (req.url().includes("view=audio")) downloads.push(req.url());
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await unlock(page);
  await page.getByRole("button", { name: "Control Center", exact: true }).click();
  await page.getByRole("button", { name: "Track list" }).click();
  const songs = page.locator(".playlist button");
  await expect(songs).toHaveCount(5);
  expect(downloads).toEqual([]);

  const seek = page.getByRole("slider", { name: "Playback position" });
  for (const [index, track] of tracks.entries()) {
    await songs.nth(index).click();
    await expect(page.locator(".now-playing strong")).toHaveText(track.name);
    await expect(page.locator(".levels")).toBeVisible();
    await expect.poll(() => seek.evaluate(input => Number(input.max))).toBeGreaterThan(150);
    await expect.poll(() => seek.evaluate(input => input.valueAsNumber)).toBeGreaterThan(0);
    await seek.click(); // Click halfway along the real seek bar.
    await expect.poll(() => seek.evaluate(input => input.valueAsNumber)).toBeGreaterThan(45);
    expect(downloads).toContain(new URL(track.source, page.url()).href);
  }
  await page.getByRole("button", { name: "Pause", exact: true }).click();
});
