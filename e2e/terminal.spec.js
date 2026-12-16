import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Terminal", exact: true }).click();
});

test("read a real project, recall it and open the same summary in Finder", async ({ page }) => {
  const prompt = page.getByRole("textbox", { name: "Terminal command" });
  const last = page.locator("#terminal .entry").last();
  const run = async command => {
    await prompt.fill(command);
    await prompt.press("Enter");
    await expect(prompt).toHaveValue("");
  };

  await expect(prompt).toBeFocused();
  await run("ls -la");
  await expect(last).toContainText("projects/");
  await run("cd projects");
  await run("ls");
  await expect(last).toContainText("enterprise-rag-web-application.txt");
  await prompt.fill("cat ent");
  await prompt.press("Tab");
  await expect(prompt).toHaveValue("cat enterprise-rag-web-application.txt");
  await prompt.press("Enter");
  await expect(last).toContainText("25,000+ documents");
  await prompt.press("ArrowUp");
  await expect(prompt).toHaveValue("cat enterprise-rag-web-application.txt");
  await run("sudo ls");
  await expect(last).toContainText("read-only");
  await run("clear");
  await expect(page.locator(".entry")).toHaveCount(0);
  await run("history");
  await expect(last).toContainText("cd projects");

  await run("resume");
  await expect(page.locator("#resume canvas").first()).toBeVisible();
  await page.locator("#resume .close").click();
  await prompt.fill("exit");
  await prompt.press("Enter");
  await expect(prompt).toHaveCount(0);

  await page.getByRole("button", { name: "Portfolio", exact: true }).click();
  const folder = page.locator("#finder .content");
  await folder.getByText("Enterprise RAG Web Application").click();
  await folder.getByText("Project Summary.txt").click();
  await expect(page.locator("#txtfile")).toContainText("25,000+ documents");
});

test("an interrupted command can be retried without losing the current directory", async ({ page }) => {
  const prompt = page.getByRole("textbox", { name: "Terminal command" });
  await prompt.fill("cd projects");
  await prompt.press("Enter");
  await expect(prompt).toHaveValue("");
  await page.route("**/api/portfolio?view=terminal", route => route.abort(), { times: 1 });
  await prompt.fill("ls");
  await prompt.press("Enter");
  await expect(page.locator(".failure")).toContainText("retry");
  await prompt.press("ArrowUp");
  await prompt.press("Enter");
  await expect(page.locator(".entry").last()).toContainText("enterprise-rag-web-application.txt");
});
