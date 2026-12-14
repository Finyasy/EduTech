import { expect, test } from "@playwright/test";

test("a signed-out visitor can choose a pathway, play by keyboard and reset", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /Small discoveries\. Extraordinary possibilities\./i })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Discovery Lab" })).toBeVisible();
  await page.getByRole("link", { name: "Choose an activity" }).click();
  await expect(page).toHaveURL(/#lab-preview$/);
  await expect(page.locator("#lab-preview")).toBeInViewport();
  await expect(page.locator("#activities")).toHaveCount(0);
  await expect(page.getByRole("tabpanel")).toContainText("Pick an activity above to try it.");
  await expect(page.getByRole("tabpanel").locator("form")).toHaveCount(0);

  await page.locator('#pathways a[href="#build"]').click();
  await expect(page).toHaveURL(/#build$/);
  const panel = page.getByRole("tabpanel", { name: /Number machine/i });
  await expect(panel).toBeVisible();
  await expect(page.getByRole("tab", { name: /Number machine/i })).toHaveAttribute("data-locked", "true");
  await expect(page.getByRole("tab", { name: /Number machine/i })).toContainText("Locked");

  await page.getByRole("tab", { name: /Number machine/i }).click();
  await expect(page.getByRole("tabpanel")).toContainText("Pick an activity above to try it.");
  await expect(page.getByRole("tabpanel").locator("form")).toHaveCount(0);

  await page.getByRole("tab", { name: /Number steps/i }).click();
  await expect(page.getByRole("tabpanel", { name: /Number steps/i })).toBeVisible();
  await expect(page.getByRole("tab", { name: /Number steps/i })).toHaveAttribute("data-locked", "true");

  await page.getByRole("tab", { name: /Apple sorter/i }).hover();
  await expect(page.getByRole("tabpanel", { name: /Number steps/i })).toBeVisible();

  await page.locator('#guidance a[href="/courses"]').click();
  await expect(page).toHaveURL(/\/courses$/);

  await page.goto("/#create");
  await expect(page.getByRole("tabpanel", { name: /Apple sorter/i })).toBeVisible();
  await expect(page.getByRole("tab", { name: /Apple sorter/i })).toHaveAttribute("data-locked", "true");

  await page.goto("/");
  await page.getByRole("tab", { name: /Shape trail/i }).click();
  const trail = page.getByRole("tabpanel", { name: /Shape trail/i });
  await trail.getByRole("radio", { name: "Circle" }).focus();
  await page.keyboard.press("Tab");
  await expect(trail.getByRole("button", { name: "Check answer" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(trail.getByRole("status")).toContainText("starts the next pair");
  await trail.getByRole("button", { name: "Start again" }).click();
  await expect(trail.getByRole("radio", { name: "Circle" })).not.toBeChecked();
  await expect(trail.getByRole("status")).toBeEmpty();
});

test("the homepage links to the full course library", async ({ page }) => {
  await page.goto("/");
  const library = page.getByRole("link", { name: "Course library" });
  await expect(library).toHaveAttribute("href", "/courses");
  await library.click();
  await expect(page).toHaveURL(/\/courses$/);
  await expect(page.getByRole("heading", { name: /pick an age path and launch a mission/i })).toBeVisible();
});

test("dashboard redirects unauthenticated users to sign in", async ({ page }) => {
  await page.goto("/dashboard");

  await expect(page).toHaveURL(/\/sign-in/);
});

test("a touch tap selects and locks an activity", async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto("/");
  await page.getByRole("tab", { name: /Number machine/i }).scrollIntoViewIfNeeded();
  await page.getByRole("tab", { name: /Number machine/i }).tap();
  await expect(page.getByRole("tabpanel", { name: /Number machine/i })).toBeVisible();
  await expect(page.getByRole("tab", { name: /Number machine/i })).toContainText("Locked");
  await context.close();
});
