import { expect } from "@playwright/test";

export async function unlock(page) {
  const screen = page.getByRole("dialog", { name: "Lock screen", exact:true });
  await expect(screen).toBeVisible();
  await screen.getByRole("button", { name: /^(Unlock|Enter as guest)$/ }).click();
  await expect(screen).toHaveCount(0);
}
