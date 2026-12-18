import { unlock } from "./unlock";
import { test, expect } from "@playwright/test";
const button = (page, name) => page.getByRole("button", { name, exact: true });
const start = async page => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await unlock(page);
};

test("the dashboard drills down and runs a query on the same filings", async ({ page }) => {
  await start(page);
  await button(page, "Data Studio").click();
  await page.getByLabel("Company", { exact: true }).selectOption("AAPL");
  await page.locator(".bar-plot button").first().click();
  await expect(page.locator("#studio")).toContainText("Apple · FY 2021");
  await expect(page.locator("#studio")).toContainText("$365.8B");
  await button(page, "Query these tables").click();
  await page.getByLabel("SQL query").fill("SELECT revenue FROM financials WHERE ticker='AAPL' AND year=2021");
  await button(page,"Run query").click();
  await expect(page.locator("tbody td").first()).toHaveText("365817");
  await page.getByLabel("SQL query").fill("DELETE FROM financials");
  await button(page,"Run query").click();
  await expect(page.getByRole("alert")).toContainText("SELECT");
  await button(page, "Churn").click();
  await button(page,"Run query").click();
  await expect(page.locator("tbody tr")).toHaveCount(3);
});

test("recruiter mode and the skills explorer lead to the right case study", async ({ page }) => {
  await start(page);
  await button(page, "Recruiter mode").click();
  await expect(page.locator("#studio")).toContainText("First Class with Distinction");
  await button(page, "Skills").click();
  await button(page, "Generative AI 2").click();
  await page.locator("#studio .example").first().click();
  await expect(page.locator(".study h3")).toHaveText("ATLAS");
  await expect(page.locator(".study")).toContainText("Copy project link");
  await page.goto("/projects/atlas/");
  await unlock(page);
  await expect(page.locator(".study h3")).toHaveText("ATLAS");
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /cards\/atlas.jpg$/);
});

test("the terminal opens SQLite and Mission Control restores the running session", async ({ page }) => {
  await start(page);
  await button(page,"Terminal").click();
  const prompt = page.getByLabel("Terminal command");
  await prompt.fill("sql");
  await prompt.press("Enter");
  await expect(page.getByLabel("SQL query")).toBeVisible();
  await page.keyboard.press("Alt+m");
  await expect(page.locator("#studio")).toBeHidden();
  await button(page, "Mission Control").click();
  await page.locator(".mission").getByText("Data Studio").click();
  await expect(page.getByLabel("SQL query")).toBeVisible();
  await page.keyboard.press("Alt+w");
  await expect(page.locator("#studio")).toHaveCount(0);
});

test("the journal, bookshelf, gallery and custom 404 are reachable", async ({ page }) => {
  await start(page);
  await page.locator(".desktop-files").getByText("Now & Books").click();
  await expect(page.locator(".journal")).toContainText("Geopolitics");
  await button(page,"Bookshelf").click();
  await page.getByText("The Ultimate Goal",{exact:true}).click();
  await expect(page.getByRole("heading", { name: "The Ultimate Goal · Vikram Sood", exact: true })).toBeVisible();
  await page.getByLabel("Private book notes").fill("Review chapter one");
  await page.getByText("A Little Life", { exact: true }).click();
  await expect(page.getByLabel("Private book notes")).toHaveValue("");
  await page.getByText("The Ultimate Goal", { exact: true }).click();
  await expect(page.getByLabel("Private book notes")).toHaveValue("Review chapter one");
  await button(page,"Gallery").click();
  await button(page,"Wallpapers").click();
  await page.locator(".library button").last().click();
  await button(page,"Set wallpaper").click();
  await expect(page.locator("main")).toHaveAttribute("data-wallpaper","forest");
  await page.goto("/unknown-page");
  await expect(page.getByText("404 · Folder not found")).toBeVisible();
});

test("the desktop wallpaper and typography match the review baseline", async ({page}) => {
  await page.setViewportSize({width:1024,height:720});
  await page.emulateMedia({ reducedMotion: "reduce" });
  await start(page);
  await expect(page.locator("#welcome h1")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveScreenshot("welcome.png", {
    clip: {x:100,y:150,width:824,height:420}, maxDiffPixelRatio:.018, threshold:.28,
  });
});
