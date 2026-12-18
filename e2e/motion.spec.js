import { unlock } from "./unlock";
import { expect, test } from "@playwright/test";

const button = (page, name) => page.getByRole("button", { name, exact: true });
test.beforeEach(async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await unlock(page);
});

test("minimize and close stay above the next active window until the last frame", async ({ page }) => {
  await button(page, "Portfolio").click();
  await page.locator("#finder").waitFor();
  await button(page, "Terminal").click();
  await page.locator("#terminal").waitFor();
  for (const [id, action, expected] of [
    ["terminal", "minimize", "genie"],
    ["finder", "close", "close"],
  ]) {
    const state = await page.evaluate(
      ([id, action, expected]) =>
        new Promise((resolve) => {
          const win = document.getElementById(id);
          win.querySelector("." + action).click();
          requestAnimationFrame(() => {
            const motion = win.getAnimations().find((a) => a.id === expected);
            if (!motion) return resolve(null);
            motion.pause();
            const other = document.querySelector(".app-window[data-active=true]");
            const above = [0.1, 0.5, 0.95].map((fraction) => {
              motion.currentTime = motion.effect.getTiming().duration * fraction;
              return +getComputedStyle(win).zIndex > +getComputedStyle(other).zIndex;
            });
            motion.finish();
            resolve(above);
          });
        }),
      [id, action, expected],
    );
    expect(state, id + " " + action).toEqual([true, true, true]);
    if (action === "minimize") {
      await expect(page.locator("#terminal")).toBeHidden();
      await button(page, "Terminal").click();
      await expect(page.getByLabel("Terminal command")).toBeFocused();
    }
  }
  await expect(page.locator("#finder")).toHaveCount(0);
});

test("Control Center stays mounted through Escape and respects reduced motion", async ({ page }) => {
  await button(page, "Control Center").click();
  await page.locator(".control-center").waitFor();
  const active = await page.evaluate(
    () =>
      new Promise((resolve) => {
        window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", cancelable: true }));
        requestAnimationFrame(() => {
          const dialog = document.querySelector(".popover[open]");
          resolve(dialog?.firstElementChild?.getAnimations().some((a) => a.id === "panel-exit"));
        });
      }),
  );
  expect(active).toBe(true);
  await expect(page.locator(".popover")).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await button(page, "Control Center").click();
  await expect(page.locator(".control-center")).toBeVisible();
  await page.keyboard.press("Escape");
  expect(await page.locator(".popover").count()).toBe(0);
});

test("phone lock uses the wallpaper, supports swipe up, and leaves the underlying app in place", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await button(page, "About Rito").click();
  await expect(page.locator("#about")).toBeVisible();
  await button(page, "Control Center").click();
  await button(page, "Forest").click();
  await button(page, "Lock screen").click();
  await expect(page.locator(".phone-lock .forest")).toBeVisible();
  await expect(page.locator(".lock-clock time")).toHaveText(/^\d{1,2}:\d{2}$/);
  await expect(page.locator(".lock-screen")).toHaveCount(0);
  await button(page, "Screen light").click();
  await expect(button(page, "Screen light")).toHaveAttribute("aria-pressed", "true");
  await page.mouse.move(190, 420);
  await page.mouse.down();
  await page.mouse.move(190, 270, { steps: 6 });
  await page.mouse.up();
  await expect(page.locator(".phone-lock")).toHaveCount(0);
  await expect(page.locator("#about")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#about")).toHaveCount(0);
});

test("the DM keeps disclosure in the header and greets a wave conversationally", async ({ page }) => {
  await button(page, "Ask Rito").click();
  await expect(page.locator(".dm-main header")).toContainText("AI portfolio assistant");
  await expect(page.locator(".dm-row p")).toContainText("hey, i’m Rito");
  await page.getByLabel("Message Ritosuvra Ray").fill("👋");
  await button(page, "Send message").click();
  await expect(page.locator(".dm-row").last()).toContainText("what’s up?");
  await expect(page.locator(".dm-row small")).toHaveCount(0);
});
