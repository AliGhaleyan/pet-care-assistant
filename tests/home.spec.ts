import { test, expect } from "@playwright/test";
test("starts in Persian and switches languages without overflow", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/fa$/);
  for (const [lang, dir, label] of [
    ["fa", "rtl", "English"],
    ["en", "ltr", "فارسی"],
  ]) {
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.locator("html")).toHaveAttribute("dir", dir);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
    await page.getByRole("link", { name: label }).click();
  }
  await expect(page).toHaveURL(/\/fa$/);
});
test("demo supports completion, undo and reset on reload", async ({ page }) => {
  await page.goto("/en");
  const items = page.getByRole("checkbox");
  await expect(items).toHaveCount(3);
  for (const item of await items.all()) {
    await item.focus();
    await page.keyboard.press("Space");
    await expect(item).toBeChecked();
  }
  await expect(page.getByRole("status")).toHaveText("All done for today!");
  await items.first().press("Space");
  await expect(page.getByRole("status")).toHaveText("2 of 3 done");
  await page.reload();
  await expect(page.getByRole("status")).toHaveText("0 of 3 done");
});
test("rejects unknown locales", async ({ page }) => {
  expect((await page.goto("/fr"))?.status()).toBe(404);
});
