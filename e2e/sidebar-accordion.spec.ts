import { test, expect } from "@playwright/test";

// Regression coverage for the invoice-detail right-sidebar accordion
// (Active exceptions / Rules Applied) and the exception click-through flow
// that focuses the matching Exception Ownership row on the Summary tab.
//
// Notes on intent:
// - INV-789 is the multi-exception fixture (4 active exceptions).
// - INV-2024-0895 is used for the empty state. The original task suggested
//   INV-2024-0917, but that document has one active exception (Vendor
//   Investigation, in_progress), so it cannot show the empty state.
// - The floating AI button (which opens the slide-over drawer) only renders
//   while the document viewer is open, so the drawer test toggles the viewer
//   first via button-toggle-document. This is existing intended behavior.

test.describe("Invoice detail sidebar accordion", () => {
  test.beforeEach(async ({ page }) => {
    // The onboarding quick-guide dialog opens ~2.5s after first load in a
    // fresh browser context and its overlay blocks all clicks. Mark it as
    // already seen so tests are deterministic.
    await page.addInitScript(() => {
      window.localStorage.setItem("alevate.quickGuide.v1", "true");
    });
  });

  test("shows active exceptions expanded with count 4 on INV-789", async ({ page }) => {
    await page.goto("/invoices/INV-789");

    const accordion = page.getByTestId("sidebar-accordion-sections");
    await expect(accordion).toBeVisible();

    await expect(page.getByTestId("text-active-exceptions-count")).toHaveText("4");
    await expect(page.getByTestId("section-active-exceptions")).toBeVisible();

    await expect(page.getByTestId("card-active-exception-missing-gr")).toBeVisible();
    await expect(page.getByTestId("card-active-exception-quantity-variance")).toBeVisible();
    await expect(page.getByTestId("card-active-exception-missing-cost-center")).toBeVisible();
    await expect(page.getByTestId("card-active-exception-tax-variance")).toBeVisible();

    const missingGr = page.getByTestId("card-active-exception-missing-gr");
    await expect(missingGr).toContainText("In Progress");
    await expect(missingGr).toContainText("John Marsh");
    await expect(missingGr).toContainText("Blocks: Quantity Variance");
  });

  test("single-expand toggling between sections", async ({ page }) => {
    await page.goto("/invoices/INV-789");
    await expect(page.getByTestId("section-active-exceptions")).toBeVisible();

    // Expanding the rules section collapses the exceptions section.
    await page.getByTestId("button-section-rules-applied").click();
    await expect(page.getByTestId("section-active-exceptions")).toHaveCount(0);

    // Re-expanding exceptions brings the cards back.
    await page.getByTestId("button-section-active-exceptions").click();
    await expect(page.getByTestId("section-active-exceptions")).toBeVisible();
    await expect(page.getByTestId("card-active-exception-missing-gr")).toBeVisible();
  });

  test("clicking an exception card focuses the Exception Ownership row on Summary", async ({ page }) => {
    await page.goto("/invoices/INV-789");

    await page.getByTestId("card-active-exception-tax-variance").click();

    const row = page.locator('[data-exception-row="Tax Variance"]');
    await expect(row).toBeVisible();
    // Transient highlight applied for ~2s after the 150ms focus delay.
    await expect(row).toHaveClass(/bg-amber-100/);
    await expect(page.getByTestId("card-exception-ownership")).toBeVisible();
    // Highlight is removed again after ~2 seconds.
    await expect(row).not.toHaveClass(/bg-amber-100/, { timeout: 5_000 });
  });

  test("drawer exception click closes the drawer and focuses the Summary row", async ({ page }) => {
    await page.goto("/invoices/INV-789");

    // The floating AI button only renders while the document viewer is open.
    await page.getByTestId("button-toggle-document").click();
    await page.getByTestId("button-floating-ai").click();

    const drawer = page.getByTestId("drawer-ai-analysis");
    await expect(drawer).toBeVisible();
    await expect(drawer.getByTestId("text-active-exceptions-count")).toHaveText("4");

    await drawer.getByTestId("card-active-exception-missing-cost-center").click();

    await expect(page.getByTestId("drawer-ai-analysis")).toHaveCount(0);
    const row = page.locator('[data-exception-row="Missing Cost Center"]');
    await expect(row).toBeVisible();
    await expect(row).toHaveClass(/bg-amber-100/);
  });

  test("shows the empty state on a document without exceptions", async ({ page }) => {
    await page.goto("/invoices/INV-2024-0895");

    await expect(page.getByTestId("text-active-exceptions-count")).toHaveText("0");
    const empty = page.getByTestId("empty-active-exceptions");
    await expect(empty).toBeVisible();
    await expect(empty).toContainText("No active exceptions");
  });
});
