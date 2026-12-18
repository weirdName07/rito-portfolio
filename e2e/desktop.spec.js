import { unlock } from "./unlock";
import { test, expect } from "@playwright/test";

const dock = (page, name) => page.locator("#dock").getByRole("button", { name, exact: true });
const button = (page, name) => page.getByRole("button", { name, exact: true });

test.beforeEach(async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await unlock(page);
});

test("resume controls stay accessible after scrolling, zoom, minimize and restore", async ({ page }) => {
  await page.locator("nav").getByText("Resume").click();
  const win = page.locator("#resume");
  await expect(win.locator("canvas").first()).toBeVisible();
  await win.locator(".close").hover();
  for (const name of ["close", "minimize", "maximize"]) {
    await expect(win.locator("." + name)).toHaveCSS("cursor", /arrow\.svg/);
    await expect(win.locator("." + name + " svg")).toHaveCSS("opacity", "1");
  }
  await button(page, "Zoom in").click();
  await win.locator(".resume-container").evaluate(el => { el.scrollTop = el.scrollHeight; });
  await button(page, "Maximize resume").click();
  await expect(win).toHaveClass(/maximized/);
  await button(page, "Minimize resume").click();
  await expect(win).toBeHidden();
  await dock(page, "Resume").click();
  await button(page, "Restore resume").click();
  await expect(win).not.toHaveClass(/maximized/);
  await button(page, "Close resume").click();
  await expect(win).toHaveCount(0);
  await dock(page, "Resume").click();
  await button(page, "Close resume").press("Enter");
  await expect(win).toHaveCount(0);
});

test("drag and resize preserve the terminal session across minimized state", async ({ page }) => {
  await dock(page, "Terminal").click();
  const terminal = page.locator("#terminal");
  const input = page.getByRole("textbox", { name: "Terminal command" });
  await input.fill("ls -la");
  await terminal.evaluate(el => Promise.all(el.getAnimations().map(animation => animation.finished)));
  const bounds = await terminal.boundingBox();
  const drag = async (selector, x, y) => {
    const box = await terminal.locator(selector).boundingBox();
    const left = box.x + box.width / 2;
    const top = box.y + box.height / 2;
    await page.mouse.move(left, top);
    await page.mouse.down();
    await page.mouse.move(left + x, top + y, { steps: 8 });
    await page.mouse.up();
  };
  await drag(".window-header", -80, -25);
  expect((await terminal.boundingBox()).x).toBeLessThan(bounds.x - 50);
  await drag(".resize-grip", -60, -50);
  expect((await terminal.boundingBox()).width).toBeLessThan(bounds.width - 30);
  await button(page, "Minimize terminal").click();
  await expect(terminal).toBeHidden();
  await dock(page, "Terminal").click();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue("ls -la");
  await input.press("Enter");
  await expect(terminal).toContainText("projects/");
});

test("Safari opens web addresses, keeps a fallback and navigates tab history", async ({ page, context }) => {
  await context.route("https://example.org/**", route => route.fulfill({ contentType: "text/html", body: "<h1>Example</h1>" }));
  await dock(page, "Safari").click();
  const address = page.getByRole("textbox", { name: "Search or enter website" });
  await expect(page.getByText("Reading list")).toBeVisible();
  await address.fill("example.org");
  await page.route("**/api/portfolio?view=preview*", route => route.fulfill({ json: { title: "Example page", embeddable: true } }));
  await address.press("Enter");
  await expect(page.locator(".link-card")).toContainText("Example page");
  const pending = context.waitForEvent("page");
  await page.getByRole("link", { name: /Open in browser/ }).click();
  const site = await pending;
  await expect(site).toHaveURL("https://example.org/");
  await site.close();
  await expect(page.getByRole("link", { name: /Open in browser/ })).toHaveAttribute("href", "https://example.org/");
  await expect(page.frameLocator("#safari iframe").getByText("Example")).toBeVisible();
  await button(page, "Back").click();
  await expect(address).toHaveValue("");
  await button(page, "Forward").click();
  await expect(address).toHaveValue("https://example.org/");
  await button(page, "New tab").click();
  await expect(address).toHaveValue("");
  await button(page, "Close tab Start Page").click();
  await expect(address).toHaveValue("https://example.org/");
});

test("Spotlight finds project studies, settings persist, and apps overlap", async ({ page }) => {
  await page.keyboard.press("Control+k");
  await page.getByPlaceholder("Search apps and projects").fill("financial");
  await page.locator(".spotlight").getByText(/Financial Reporting/).click();
  await expect(page.locator(".study")).toContainText("Delta Lake");
  await dock(page, "Gallery").click();
  await page.locator(".library button").first().click();
  await button(page, "Next photo").click();
  await expect(page.locator(".viewer small")).toContainText("2 /");
  await button(page, "Close photos").click();
  await expect(page.locator("#finder")).toHaveAttribute("data-active", "true");
  await button(page, "Control Center").click();
  await button(page, "Dark mode").click();
  await button(page, "Coast").click();
  await page.keyboard.press("Escape");
  await page.reload();
  await unlock(page);
  await expect(page.locator("main")).toHaveAttribute("data-dark", "true");
  await expect(page.locator("main")).toHaveAttribute("data-wallpaper", "coast");
});

test.describe("phone", () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
  test("launch, minimize, restore and close from the home screen", async ({ page }) => {
    const resume = page.locator(".phone-dock [data-id=resume]");
    await resume.tap();
    await expect(page.locator("#resume canvas").first()).toBeVisible();
    await expect(page.locator("#resume .window-controls")).toBeHidden();
    await button(page, "Go to Home Screen").tap();
    await expect(page.locator("#resume")).toBeHidden();
    await resume.tap();
    await expect(page.locator("#resume")).toBeVisible();
    await button(page, "Go to Home Screen").tap();
    await button(page, "Recent apps").tap();
    await button(page, "Close Resume").tap();
    await expect(page.locator("#resume")).toHaveCount(0);
    await page.locator(".phone-dock [data-id=contact]").tap();
    await expect(page.locator("#contact a[href^=mailto]")).toBeVisible();
    await button(page, "Go to Home Screen").tap();
    await expect(page.locator(".phone-home")).toBeVisible();
  });
});

test("desktop shortcuts open a session note and the guest screen", async ({ page }) => {
  await page.locator("#welcome").click({ button: "right", position: { x: 95, y: 95 } });
  await button(page, "Sticky note").click();
  const note = page.getByRole("textbox", { name: "Sticky note" });
  await note.fill("Question about the financial engine");
  await button(page, "Close note").click();
  await page.keyboard.press("Control+k");
  const search = page.getByPlaceholder("Search apps and projects");
  await search.fill("sticky");
  await search.press("Enter");
  await expect(note).toHaveValue("Question about the financial engine");
  await button(page, "Control Center").click();
  await button(page, "Lock screen").click();
  await button(page, "Enter as guest").click();
  await expect(note).toBeVisible();
});

test("all entry points can close the PDF and leave the active app usable", async ({ page }) => {
  await dock(page, "Portfolio").click();
  await page.locator("#finder .sidebar").getByText("Resume").click();
  await page.locator("#finder .content").getByText("Resume.pdf").click();
  await page.locator("#resume .close").click();
  await expect(page.locator("#finder")).toHaveAttribute("data-active", "true");
  await page.locator(".desktop-files").getByText("Resume.pdf").click();
  await page.keyboard.press("Escape");
  await expect(page.locator("#resume")).toHaveCount(0);
  await expect(page.locator("#finder")).toHaveAttribute("data-active", "true");
});

test("mobile gallery accepts horizontal swipes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator(".phone-home [data-id=photos]").click();
  await page.locator(".library button").first().click();
  const viewer = page.locator(".viewer");
  await viewer.dispatchEvent("touchstart", { touches: [{ identifier: 1, clientX: 275, clientY: 360 }] });
  await viewer.dispatchEvent("touchend", { changedTouches: [{ identifier: 1, clientX: 80, clientY: 360 }] });
  await expect(viewer).toContainText("2 /");
});

test("all Safari favourites and the reading list have local previews", async ({ page }) => {
  await dock(page, "Safari").click();
  const safari = page.locator("#safari");
  for (const name of ["ATLAS", "GitHub", "LinkedIn"]) {
    await safari.locator(".favorites").getByRole("button", { name }).click();
    const img = safari.locator(".site-preview img");
    await expect(img).toBeVisible();
    await expect.poll(() => img.evaluate(el => el.naturalWidth)).toBeGreaterThan(0);
    await expect(safari.locator("iframe")).toHaveCount(0);
    await expect(safari.getByRole("link", { name: /Open in browser/ })).toHaveAttribute("href", /^https:/);
    await button(page, "Home").click();
  }
  await expect(safari.locator(".reading")).toContainText("Rito on Substack");
  await safari.locator(".reading").click();
  await expect(safari.locator(".site-preview")).toContainText("Swiggy");
  await expect(safari.locator(".preview-bar a")).toHaveAttribute("href", /ritorayyy\/note\/p-211441317/);
});

test("a blocked page still has a preview and browser link", async ({ page }) => {
  await page.route("**/api/portfolio?view=preview*", route => route.fulfill({
    json: { title: "Analyst notebook", description: "Ideas and experiments", embeddable: false },
  }));
  await dock(page, "Safari").click();
  const address = page.getByRole("textbox", { name: "Search or enter website" });
  await address.fill("example.org/entry");
  await address.press("Enter");
  await expect(page.locator(".site-preview")).toContainText("Ideas and experiments");
  await expect(page.locator("#safari iframe")).toHaveCount(0);
  await expect(page.locator(".preview-bar a")).toHaveAttribute("href", "https://example.org/entry");
});

test("the welcome screen leads to the analytics projects", async ({ page }) => {
  await expect(page.locator("#welcome h1")).toHaveText("Welcome to Rito’s Personal Portfolio");
  await page.locator(".desktop-files").getByText("Projects").click();
  await page.locator("#finder .content").getByText("Workforce Attrition").click();
  await expect(page.locator(".study")).toContainText("SHAP");
});

test("the desktop field follows the mouse and stays still with reduced motion", async ({ page }) => {
  const canvas = page.locator("#welcome canvas");
  const snapshot = () => canvas.evaluate(el => el.toDataURL());
  await expect(canvas).toBeVisible();
  await expect(page.locator("#welcome h1")).toHaveCSS("font-weight", "400");
  const painted = () => page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  await painted();
  const box = await canvas.boundingBox();
  const before = await snapshot();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height * .75);
  await expect.poll(async () => (await snapshot()) !== before).toBe(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await painted();
  const still = await snapshot();
  await page.mouse.move(box.x + 30, box.y + 50, { steps: 4 });
  await painted();
  expect((await snapshot()) === still).toBe(true);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(canvas).toBeHidden();
});

test("close fades an inert window and a rapid reopen cancels dismissal", async ({ page }) => {
  await dock(page, "Terminal").click();
  const terminal = page.locator("#terminal");
  await terminal.waitFor();
  const closing = await page.evaluate(() => {
    const el = document.getElementById("terminal");
    el.querySelector(".close").click();
    return new Promise(resolve => requestAnimationFrame(() => {
      const exit = el.getAnimations().find(a => a.id === "close");
      const started = el.inert && exit?.playState === "running";
      document.querySelector("#dock [data-id=terminal]").click();
      resolve(started);
    }));
  });
  expect(closing).toBe(true);
  await expect(terminal).not.toHaveAttribute("inert");
  await expect(page.getByRole("textbox", { name: "Terminal command" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(terminal).toHaveCount(0);
});

test("window animations honour the system motion setting", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await dock(page, "Terminal").click();
  const terminal = page.locator("#terminal");
  await button(page, "Maximize terminal").click();
  await expect(terminal).toHaveClass(/maximized/);
  expect(await terminal.evaluate(el => el.getAnimations().length)).toBe(0);
  await button(page, "Minimize terminal").click();
  expect(await terminal.evaluate(el => el.getAnimations().length)).toBe(0);
  await expect(terminal).toBeHidden();
});

test("project tour, restored projects and Trash all open the right files", async ({ page }) => {
  await button(page, "Control Center").click();
  await button(page, "Project tour").click();
  await expect(page.locator(".explore h2")).toHaveText("Customer Churn & Revenue");
  for (let i = 0; i < 3; i++) await button(page, "Next project").click();
  await expect(page.locator(".explore h2")).toHaveText("ATLAS");
  await button(page, "Open in Finder").click();
  await expect(page.locator(".study")).toContainText("Open ATLAS");
  await button(page, "Back to Work").click();
  await expect(page.locator("#finder .content button")).toHaveCount(9);
  await page.getByRole("searchbox", { name: "Search Finder" }).fill("sentinel");
  await page.locator(".content button").first().click();
  await expect(page.locator(".study")).toContainText("SENT1NEL");
  await page.locator(".sidebar").getByText("Trash").click();
  await page.locator(".content").getByText("perfect-model.txt").click();
  await expect(page.locator("#txtfile")).toContainText("training data");
});

test("hidden replies in Spotlight, Finder, Safari and Notes stay local", async ({ page }) => {
  await page.keyboard.press("Control+k");
  await page.getByPlaceholder("Search apps and projects").fill("42");
  await expect(page.locator(".spotlight")).toContainText("the universe");
  await page.keyboard.press("Escape");
  await dock(page, "Portfolio").click();
  await page.getByRole("searchbox", { name: "Search Finder" }).fill("404");
  await expect(page.locator(".content")).toContainText("Downloads");
  await dock(page, "Safari").click();
  const address = page.getByRole("textbox", { name: "Search or enter website" });
  await address.fill("about:rito");
  await address.press("Enter");
  await expect(page.locator("#safari")).toContainText("One more query");
  await button(page, "Desktop menu").click();
  await button(page, "Sticky note").click();
  await page.getByRole("textbox", { name: "Sticky note" }).fill("Hello, World!");
  await expect(page.locator("#note")).toContainText("warranty");
});
