import { createPlaylist } from "../server/music.js";
import { Buffer } from "node:buffer";
import { test, expect } from "@playwright/test";

const button = (page, name) => page.getByRole("button", { name, exact: true });

const library = createPlaylist("/music");
const personalFiles = /\/music\/(?!night-shift)[\w-]+\.mp3$/;

test.beforeEach(async ({ page }) => {
  await page.route("**/api/portfolio?view=music", route => route.fulfill({ json: { tracks: library } }));
  // An eight-second 8 kHz mono WAV exercises actual decoding in CI without an external service.
  const samples = 64000;
  const wav = Buffer.alloc(44 + samples, 128);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + samples, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(8000, 24);
  wav.writeUInt32LE(8000, 28);
  wav.writeUInt16LE(1, 32);
  wav.writeUInt16LE(8, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(samples, 40);
  await page.route(personalFiles, route => {
    const range = route.request().headers().range;
    const start = Number(range?.match(/bytes=(\d+)-/)?.[1] || 0);
    return route.fulfill({
      contentType: "audio/wav", body: wav.subarray(start), status: range ? 206 : 200,
      headers: { "Accept-Ranges": "bytes", ...(range && { "Content-Range": "bytes " + start + "-" + (wav.length - 1) + "/" + wav.length }) },
    });
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
});

test("volume, the data lab, and the five-track player are available in Control Center", async ({ page }) => {
  await button(page, "Control Center").click();
  await button(page, "Data Lab").click();
  const saved = page.locator(".explore strong");
  await expect(saved).toContainText("+");
  await page.locator(".explore input").last().press("End");
  await expect(saved).toHaveText("+0");
  await page.locator(".back-controls").click();
  await button(page, "Track list").click();
  await expect(page.locator(".playlist button")).toHaveCount(5);
  await expect(page.locator(".playlist")).toContainText("3AM on Glenwood");
  const volume = page.getByRole("slider", { name: "Music volume" });
  await volume.press("Home");
  await volume.press("ArrowRight");
  await expect(volume).toHaveValue("1");
  await button(page, "Mute").click();
  await expect(volume).toHaveValue("0");
  await button(page, "Unmute").click();
  await expect(volume).toHaveValue("1");
  await page.reload();
  await button(page, "Control Center").click();
  await expect(volume).toHaveValue("1");
});

test("loading and ordinary interactions stay silent until explicit playback", async ({ page, context }) => {
  await page.addInitScript(() => {
    window.playAttempts = 0;
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      window.playAttempts++;
      return play.call(this);
    };
  });
  await page.reload();
  await expect(button(page, "Play music")).toBeVisible();
  await page.locator("#welcome").click({ position: { x: 16, y: 120 } });
  await page.keyboard.press("ArrowDown");
  await button(page, "Control Center").click();
  const music = page.locator(".music-card");
  const seek = page.getByRole("slider", { name: "Playback position" });
  await expect(music.locator("a,input[type=file]")).toHaveCount(0);
  await expect(music).toContainText("Full track");
  await expect(music.locator(".track-title")).toContainText("WNBA");
  await expect(button(page, "Play")).toBeVisible();
  expect(await page.evaluate(() => window.playAttempts)).toBe(0);
  await button(page, "Play").click();
  await expect.poll(async () => Number(await seek.inputValue())).toBeGreaterThan(0);
  await button(page, "Previous track").click();
  await expect(music.locator(".track-title")).toContainText("adore u");
  await expect(music.locator(".transport").getByRole("button", { name: "Pause" })).toBeVisible();
  await expect.poll(async () => Number(await seek.inputValue())).toBeGreaterThan(0);
  await seek.press("End");
  await expect(music.locator(".track-title")).toContainText("WNBA");
  await button(page, "Next track").click();
  await expect(music.locator(".track-title")).toContainText("Hours In Silence");
  await expect.poll(async () => Number(await seek.inputValue())).toBeGreaterThan(0);
  await page.keyboard.press("Escape");
  await button(page, "Pause music").click();
  await page.locator("#welcome").click({ position: { x: 16, y: 120 } });
  await expect(button(page, "Play music")).toBeVisible();
  await button(page, "Control Center").click();
  await expect(music.locator(".transport").getByRole("button", { name: "Resume" })).toBeVisible();
  await music.getByRole("button", { name: "Resume", exact: true }).click();
  await expect(music.locator(".transport").getByRole("button", { name: "Pause" })).toBeVisible();
  expect(context.pages()).toHaveLength(1);
  await page.reload();
  await expect(button(page, "Play music")).toBeVisible();
  expect(await page.evaluate(() => window.playAttempts)).toBe(0);
});

test("when MP3 requests fail, local music plays instead of skipping the playlist", async ({ page }) => {
  await page.route(personalFiles, route => route.abort());
  await page.reload();
  await button(page, "Control Center").click();
  const music = page.locator(".music-card");
  await button(page, "Play").click();
  await expect(music.locator(".track-title")).toContainText("Night Shift");
  await expect(music).toContainText("WNBA didn’t load");
  const position = page.getByRole("slider", { name: "Playback position" });
  await expect.poll(async () => Number(await position.inputValue())).toBeGreaterThan(0);
  await button(page, "Pause").click();
  await expect(music.locator(".transport").getByRole("button", { name: "Resume" })).toBeVisible();
});

test("the public build can play the bundled music without private files", async ({ page }) => {
  await page.unroute("**/api/portfolio?view=music");
  await page.unroute(personalFiles);
  await page.reload();
  await button(page, "Play music").click();
  await button(page, "Control Center").click();
  const panel = page.locator(".music-card");
  await expect(panel).toContainText("Night Shift");
  await expect(panel).toContainText("Full track");
  await expect.poll(async () => Number(await panel.locator(".timeline input").inputValue())).toBeGreaterThan(0);
  await expect(panel.getByRole("button", { name: "Next track" })).toHaveCount(0);
  await button(page, "Restart track").click();
  await expect(button(page, "Pause")).toBeVisible();
});
