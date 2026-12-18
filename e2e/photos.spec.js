import { test, expect } from "@playwright/test";
import { unlock } from "./unlock";

test("desktop shuffles all six photos every 30 seconds and opens the displayed photo", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 830 });
  await page.clock.install();
  await page.goto("/");
  await unlock(page);
  const widget = page.getByRole("button", { name: "My photos" });
  const current = widget.locator('img[data-current="true"]');
  await expect(current).toHaveCount(1);
  const seen = [await current.getAttribute("src")];
  for (let i = 0; i < 6; i++) {
    await page.clock.fastForward(30000);
    await expect(current).not.toHaveAttribute("src", seen.at(-1));
    seen.push(await current.getAttribute("src"));
  }
  expect(new Set(seen.slice(0, 6)).size).toBe(6);
  expect(seen).toContain("/images/mydog-bono.jpeg");
  await widget.click();
  await expect(page.locator("#photos .viewer img")).toHaveAttribute("src", seen.at(-1));
  await page.getByRole("button", { name: "All photos" }).click();
  const photos = page.locator("#photos .library img");
  await expect(photos).toHaveCount(6);
  await expect.poll(() => photos.evaluateAll(items => items.every(img => img.naturalWidth > 0))).toBe(true);
});
