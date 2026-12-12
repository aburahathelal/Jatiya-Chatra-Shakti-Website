import { expect, test } from "@playwright/test";

test("public pages load and membership navigation is available", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/জাতীয় ছাত্রশক্তি/i);
  await page.goto("/join");
  await expect(page.locator("form")).toBeVisible();
});
