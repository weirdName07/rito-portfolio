import { test, expect } from "@playwright/test";

test("the production build serves all five full songs on demand", async ({ page, request }) => {
  const response = await request.get("/api/portfolio?view=music");
  expect(response.ok()).toBe(true);
  const { tracks } = await response.json();
  expect(tracks).toHaveLength(5);
  for (const track of tracks) {
    const file = await request.get("/music/" + track.id + ".mp3", { headers: { Range: "bytes=0-255" } });
    expect(file.status()).toBe(206);
    expect(file.headers()["content-type"]).toMatch(/^audio\/(mpeg|mp3)/);
    expect((await file.body()).length).toBe(256);
  }

  const downloads = [];
  page.on("request", req => {
    if (req.url().endsWith(".mp3")) downloads.push(req.url());
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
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
    expect(downloads).toContain(new URL(track.source, page.url()).href);
  }
  await page.getByRole("button", { name: "Pause", exact: true }).click();
});
