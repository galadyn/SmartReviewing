import { expect, test } from "@playwright/test";

test.describe("public site", () => {
  test("home links to reviews and CMS", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: /browse reviews/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /cms dashboard/i })).toBeVisible();
  });

  test("reviews listing loads", async ({ page }) => {
    await page.goto("/reviews");
    await expect(page.getByRole("heading", { name: /^reviews$/i })).toBeVisible();
  });

  test("search applies query string", async ({ page }) => {
    await page.goto("/reviews");
    await page.getByLabel("Search").fill("earbuds");
    await page.getByRole("button", { name: /^apply$/i }).click();
    await expect(page).toHaveURL(/[?&]q=earbuds/);
  });

  test("navigate from listing to detail when reviews exist", async ({ page }) => {
    await page.goto("/reviews");
    const link = page.locator('article h2 a[href^="/reviews/"]').first();
    if ((await link.count()) === 0) {
      test.skip();
      return;
    }
    await link.click();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: /all reviews/i })).toBeVisible();
  });
});
