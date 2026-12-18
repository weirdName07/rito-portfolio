import { unlock } from "./unlock";
import { test, expect } from "@playwright/test";
import { Buffer } from "node:buffer";
const btn = (p, name) => p.getByRole("button", { name, exact: true });
test.beforeEach(async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await unlock(page);
});

test("DM conversation, follow-up, search, saved messages and clearing", async ({ page }) => {
  const turns = [];
  await page.route("**/api/portfolio?view=ask", (route) => {
    turns.push(route.request().postDataJSON().messages);
    return route.fulfill({
      contentType: "text/plain",
      body: "Sample response " + turns.length,
      headers: { "X-Project": "4" },
    });
  });
  await btn(page, "Ask Rito").click();
  const field = page.getByLabel("Message Ritosuvra Ray");
  await expect(page.locator(".dm-intro")).toContainText("AI portfolio assistant");
  await field.fill("Show me ATLAS");
  await field.press("Enter");
  await expect(page.getByText("Sample response 1")).toBeVisible();
  await btn(page, "Save message").last().click();
  await field.fill("What did you use?");
  await btn(page, "Send message").click();
  await expect(page.getByText("Sample response 2")).toBeVisible();
  expect(turns[1].map((x) => x.role)).toEqual(["user", "assistant", "user"]);
  await btn(page, "Saved messages").click();
  await expect(page.locator(".dm-row")).toHaveCount(1);
  await page.getByLabel("Search messages").fill("what did");
  await expect(page.locator(".dm-row")).toHaveText(/What did you use/);
  await btn(page, "Back to direct messages").click();
  await btn(page, "Clear conversation").click();
  await btn(page, "Clear").click();
  await expect(page.locator(".dm-row")).toHaveCount(1);
  await page.setViewportSize({ width: 375, height: 790 });
  await btn(page, "Toggle channels").click();
  await btn(page, "projects").click();
  await page.locator(".dm-topic").filter({ hasText: "ATLAS" }).first().click();
  await expect(page.locator(".study h3")).toHaveText("ATLAS");
});

test("previous layouts keep their apps and notifications without World Intelligence", async ({ page }) => {
  await page.evaluate(() => {
    localStorage.setItem("rito-desktop-preferences", JSON.stringify({
      version: 2,
      state: { order: ["slack", "world", "photos", "about", "terminal", "note", "studio", "journal"],
        visited: ["slack", "world", "terminal"], read: 2 },
    }));
    localStorage.setItem("macos-portfolio-window-store", JSON.stringify({
      version: 7, state: { windows: { world: { isOpen: true, zIndex: 11 } }, nextZIndex: 12 },
    }));
  });
  await page.reload();
  await unlock(page);
  await expect(btn(page, "World Intelligence")).toHaveCount(0);
  await btn(page, "Notification Center").click();
  await expect(page.locator(".activity")).toContainText("Conversation starter");
  await expect(page.locator(".activity")).not.toContainText("Globe trotter");
  await expect(page.locator(".activity button").filter({ hasText: "Unlocked in" })).toHaveCount(1);
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".phone-grid button").first()).toHaveAttribute("data-id", "slack");
  await expect(page.locator(".phone-grid button")).toHaveCount(7);
});

test("CSV stays local and the SQL challenge checks an executed result", async ({ page }) => {
  await btn(page, "Data Studio").click();
  await btn(page, "CSV").click();
  await page
    .getByLabel("Open CSV")
    .setInputFiles({
      name: "example.csv",
      mimeType: "text/csv",
      buffer: Buffer.from("id,price\n1,1\n2,2\n3,2\n4,3\n5,99\n6,"),
    });
  await expect(page.locator(".csv-bars button")).toHaveCount(6);
  const download = page.waitForEvent("download");
  await btn(page, "Export report").click();
  expect((await download).suggestedFilename()).toBe("data-review.txt");
  await btn(page, "SQL").click();
  await btn(page, "SQL challenge").click();
  await page.getByLabel("SQL query").fill("SELECT count(*),sum(mrr) FROM customers WHERE churned=1");
  await btn(page, "Run query").click();
  await expect(page.getByText(/Solved!/)).toBeVisible();
});

test("mobile home icons can be rearranged and the new order persists", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await btn(page, "Edit").click();
  await btn(page, "Ask Rito").click();
  await btn(page, "Gallery").click();
  await btn(page, "Done").click();
  await page.reload();
  await unlock(page);
  await expect(page.locator(".phone-grid button").first()).toHaveAttribute("data-id", "slack");
});

test("Space opens Quick Look, Escape returns to Finder and arcade launches", async ({ page }) => {
  await btn(page, "Portfolio").click();
  await page.locator("#finder .content button").first().press("Space");
  await expect(page.getByRole("dialog", { name: "Quick Look" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#finder")).toBeVisible();
  await btn(page, "Terminal").click();
  const command = page.getByLabel("Terminal command");
  await command.fill("arcade");
  await command.press("Enter");
  await expect(page.locator("#arcade")).toContainText("DATA SNAKE");
  await btn(page, "Notification Center").click();
  await expect(page.locator(".activity")).toContainText("Secret level");
});

test("sharing starts off, groups replies, stops on request and resets on clear", async ({ page }) => {
  await page.route("**/api/portfolio?view=studio", route =>
    route.fulfill({ json: { chatProvider: "groq", sharing: true } }));
  const requests = [];
  await page.route("**/api/portfolio?view=ask", route => {
    requests.push(route.request().postDataJSON());
    return route.fulfill({ contentType: "text/plain", body: "Reply " + requests.length });
  });
  await btn(page, "Ask Rito").click();
  const field = page.getByLabel("Message Ritosuvra Ray");
  const share = page.getByRole("checkbox", { name: /Email Rito/ });
  await expect(share).not.toBeChecked();
  await expect(page.locator(".dm-intro")).toContainText("Groq");
  async function ask(index) {
    await field.fill("Question " + index);
    await field.press("Enter");
    await expect(page.getByText("Reply " + index)).toBeVisible();
  }
  await ask(1);
  await share.check();
  await ask(2);
  await ask(3);
  await share.uncheck();
  await ask(4);
  expect(requests[0].share).toBeUndefined();
  expect(requests[1].share.consent).toBe(true);
  expect(requests[1].share.first).toBe(true);
  expect(requests[2].share.first).toBe(false);
  expect(requests[2].share.id).toEqual(requests[1].share.id);
  expect(requests[3].share).toBeUndefined();
  await share.check();
  await btn(page, "Clear conversation").click();
  await btn(page, "Clear").click();
  await expect(share).not.toBeChecked();
});
