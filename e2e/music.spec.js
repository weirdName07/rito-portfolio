import { unlock } from "./unlock";
import { playlist as library } from "../server/music.js";
import { Buffer } from "node:buffer";
import { test, expect } from "@playwright/test";

const button = (page, name) => page.getByRole("button", { name, exact: true });

const mockTracks = "**/api/portfolio?view=audio&track=*";

test.beforeEach(async ({ page }) => {
  await page.route("**/api/portfolio?view=music", route => route.fulfill({ json: { tracks: library } }));
  await page.route("https://is1-ssl.mzstatic.com/**", route => route.fulfill({
    contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"/>',
  }));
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
  await page.route(mockTracks, route => {
    const range = route.request().headers().range;
    const start = Number(range?.match(/bytes=(\d+)-/)?.[1] || 0);
    return route.fulfill({
      contentType: "audio/wav", body: wav.subarray(start), status: range ? 206 : 200,
      headers: { "Accept-Ranges": "bytes", ...(range && { "Content-Range": "bytes " + start + "-" + (wav.length - 1) + "/" + wav.length }) },
    });
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await unlock(page);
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
  const covers = page.locator(".playlist img");
  await expect(covers).toHaveCount(library.length);
  expect(await covers.evaluateAll(images => images.map(image => image.src))).toEqual(library.map(track => track.cover));
  const volume = page.getByRole("slider", { name: "Music volume" });
  await volume.press("Home");
  await volume.press("ArrowRight");
  await expect(volume).toHaveValue("1");
  await button(page, "Mute").click();
  await expect(volume).toHaveValue("0");
  await button(page, "Unmute").click();
  await expect(volume).toHaveValue("1");
  await page.reload();
  await unlock(page);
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
  await unlock(page);
  await expect(button(page, "Play music")).toBeVisible();
  await page.locator("#welcome").click({ position: { x: 16, y: 120 } });
  await page.keyboard.press("ArrowDown");
  await button(page, "Control Center").click();
  const music = page.locator(".music-card");
  const seek = page.getByRole("slider", { name: "Playback position" });
  await expect(music.locator("a,input[type=file]")).toHaveCount(0);
  await expect(music).toContainText("Full track");
  await expect(music.locator(".track-title")).toContainText("WNBA");
  const artwork = music.locator(".track-title img");
  await expect(artwork).toHaveAttribute("src", library[0].cover);
  await expect(button(page, "Play")).toBeVisible();
  expect(await page.evaluate(() => window.playAttempts)).toBe(0);
  await button(page, "Play").click();
  await expect.poll(async () => Number(await seek.inputValue())).toBeGreaterThan(0);
  await button(page, "Previous track").click();
  await expect(music.locator(".track-title")).toContainText("adore u");
  await expect(artwork).toHaveAttribute("src", library[4].cover);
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
  await expect(page.locator(".lock-screen .track-title")).toContainText("Hours In Silence");
  expect(await page.evaluate(() => window.playAttempts)).toBe(0);
  await unlock(page);
  await expect(button(page, "Pause music")).toBeVisible();
  expect(await page.evaluate(() => window.playAttempts)).toBe(1);
});

test("a failed song waits for an explicit retry or another selection", async ({ page }) => {
  await page.route("**/api/portfolio?view=audio&track=wnba", route => route.abort());
  await button(page, "Control Center").click();
  await button(page, "Play").click();
  const music = page.locator(".music-card");
  await expect(music.getByRole("alert")).toContainText("Audio unavailable");
  await expect(music.locator(".track-title")).toContainText("WNBA");
  await button(page, "Track list").click();
  await music.locator(".playlist button").nth(1).click();
  await expect(music.locator(".track-title")).toContainText("Hours In Silence");
  await expect(button(page, "Pause")).toBeVisible();
});

test("an empty playlist does not offer unavailable playback", async ({ page }) => {
  await page.route("**/api/portfolio?view=music", route => route.fulfill({ json: { tracks: [] } }));
  await page.reload();
  await unlock(page);
  await button(page, "Control Center").click();
  await expect(page.locator(".control-center")).toBeVisible();
  await expect(page.locator(".control-center .loading")).toHaveCount(0);
  await expect(page.locator(".music-toggle,.music-card")).toHaveCount(0);
});

test("mobile island expands without playback and shares transport, repeat and seek", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await button(page, "Open music player").click();
  const pill = page.locator(".music-pill");
  await expect(pill).toBeVisible();
  await expect(pill.locator(".spectrum i")).toHaveCount(23);
  await button(page, "Play").click();
  await button(page, "Next track").click();
  await expect(pill).toContainText("Hours In Silence");
  await button(page, "Previous track").click();
  await expect(pill).toContainText("WNBA");
  await button(page, "Repeat track").click();
  await expect(button(page, "Repeat track")).toHaveAttribute("aria-pressed","true");
  const seek = page.getByLabel("Playback position");
  await expect(seek).toBeEnabled();
  await seek.click();
  await expect.poll(async () => Number(await seek.inputValue())).toBeGreaterThan(2);
  await button(page, "Replay from start").click();
  await expect.poll(async () => Number(await seek.inputValue())).toBeLessThan(2);
  await button(page, "Collapse player").click();
  await expect(pill).toHaveCount(0);
  await expect(page.locator(".island .spectrum i")).toHaveCount(8);
  await button(page, "Control Center").click();
  await expect(button(page,"Repeat track")).toHaveAttribute("aria-pressed","true");
  await button(page,"Pause").click();
});

test("lock screen shares the player and recently played tracks stay on this device", async ({ page }) => {
  await button(page, "Control Center").click();
  await button(page, "Lock screen").click();
  await button(page, "Play").click();
  await button(page, "Pause").click();
  await button(page, "Track list").click();
  await button(page, "Recently played").click();
  await expect(page.locator(".playlist button")).toHaveCount(1);
  await button(page, "Clear history").click();
  await expect(page.locator(".playlist button")).toHaveCount(0);
  await button(page, "Enter as guest").click();
  await expect(page.locator(".lock-screen")).toHaveCount(0);
});

test("island retains the live player while collapsing", async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await button(page,"Open music player").click();
  await button(page,"Collapse player").waitFor();
  const closing=await page.evaluate(()=>new Promise(resolve=>{
    const pill=document.querySelector(".music-pill");
    pill.querySelector('[aria-label="Collapse player"]').click();
    requestAnimationFrame(()=>resolve(pill.isConnected && pill.getAnimations().some(a=>a.id==="panel-exit")));
  }));
  expect(closing).toBe(true);
  await expect(page.locator(".music-pill")).toHaveCount(0);
  await expect(button(page,"Open music player")).toBeVisible();
});

test("refresh restores the track, time and play intent on desktop and phone", async ({page}) => {
  test.setTimeout(60000);
  await button(page, "Control Center").click();
  await button(page, "Next track").click();
  const seek = page.getByLabel("Playback position");
  await expect.poll(async()=>Number(await seek.inputValue())).toBeGreaterThan(0);
  await button(page,"Pause").click();
  await seek.click();
  const before = Number(await seek.inputValue());
  expect(before).toBeGreaterThan(3);
  await page.reload();
  await expect(page.locator(".lock-screen .track-title")).toContainText("Hours In Silence");
  await expect.poll(async()=>Number(await seek.inputValue())).toBeCloseTo(before,1);
  await unlock(page);
  await expect(button(page,"Play music")).toBeVisible();
  await button(page,"Play music").click();
  await expect(button(page,"Pause music")).toBeVisible();
  await page.setViewportSize({width:390,height:844});
  await page.reload();
  await expect(page.locator(".phone-lock .track-title")).toContainText("Hours In Silence");
  await expect.poll(async()=>Number(await seek.inputValue())).toBeGreaterThanOrEqual(before-.1);
  await unlock(page);
  await button(page,"Open music player").click();
  await expect(button(page,"Pause")).toBeVisible();
  await expect.poll(async()=>Number(await seek.inputValue())).toBeGreaterThan(before);
  await button(page,"Pause").click();
  await page.reload();
  await expect(page.locator(".phone-lock .track-title")).toContainText("Hours In Silence");
  await unlock(page);
  await button(page,"Open music player").click();
  await expect(page.locator(".transport").getByRole("button", {name:"Resume",exact:true})).toBeVisible();
});

test("refresh returns to a locked home and keeps apps in the background", async ({page})=>{
  await button(page,"Terminal").click();
  await expect(page.locator("#terminal")).toBeVisible();
  await page.reload();
  await expect(page.locator(".lock-screen")).toBeVisible();
  await unlock(page);
  await expect(page.locator("#terminal")).toBeHidden();
  await expect(page.locator("#dock [data-id=terminal]")).toHaveAttribute("data-hidden","true");
});
