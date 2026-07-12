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

  test("shows supporting condition text under each exception title", async ({ page }) => {
    await page.goto("/invoices/INV-789");

    await expect(page.getByTestId("card-active-exception-missing-gr"))
      .toContainText("Missing Goods Receipt / Missing Service Entry System-detected");
    await expect(page.getByTestId("card-active-exception-quantity-variance"))
      .toContainText("Line Item Count Does Not Match PO Line Items");
    await expect(page.getByTestId("card-active-exception-missing-cost-center"))
      .toContainText("Cost Center Is Empty");
    await expect(page.getByTestId("card-active-exception-tax-variance"))
      .toContainText("Tax Amount Does Not Equal Sum of Lines");

    // Ownership table shows the same secondary text.
    const ownershipRow = page.locator('[data-exception-row="Missing Cost Center"]');
    await expect(ownershipRow).toContainText("Cost Center Is Empty");
  });

  test("clicking Tax Variance switches to Tax Summary and highlights Tax Amount", async ({ page }) => {
    await page.goto("/invoices/INV-789");

    await page.getByTestId("card-active-exception-tax-variance").click();

    // Condition "Tax Amount Does Not Equal Sum of Lines" maps to the Tax Summary tab.
    await expect(page.getByTestId("card-tax-summary")).toBeVisible();
    const field = page.locator('[data-field-key="taxAmount"]');
    await expect(field).toBeVisible();
    await expect(field).toHaveClass(/exception-field-highlight/);
    // Temporary highlight is removed after ~2.5 seconds.
    await expect(field).not.toHaveClass(/exception-field-highlight/, { timeout: 6_000 });
  });

  test("rapid repeated clicks restart the highlight window from the last click", async ({ page }) => {
    await page.goto("/invoices/INV-789");

    const card = page.getByTestId("card-active-exception-tax-variance");
    await card.click();
    // Second click ~1.2s later must restart the ~2.5s highlight window.
    await page.waitForTimeout(1_200);
    await card.click();

    const field = page.locator('[data-field-key="taxAmount"]');
    await expect(field).toHaveClass(/exception-field-highlight/);
    // ~1.6s after the SECOND click (which is >2.5s after the first), the
    // highlight must still be present — the first click's timer must not
    // remove it early.
    await page.waitForTimeout(1_600);
    await expect(field).toHaveClass(/exception-field-highlight/);
    // And it is eventually removed after the second window elapses.
    await expect(field).not.toHaveClass(/exception-field-highlight/, { timeout: 4_000 });
  });

  test("clicking Project Code Is Empty focuses the Line Items tab", async ({ page }) => {
    await page.goto("/invoices/INV-2024-0918");

    const card = page.getByTestId("card-active-exception-missing-required-field");
    await expect(card).toContainText("Project Code Is Empty");
    await card.click();

    // projectCode has no dedicated cell, so the Line Items card is the fallback target.
    const linesCard = page.getByTestId("card-line-items");
    await expect(linesCard).toBeVisible();
    await expect(linesCard).toHaveClass(/exception-field-highlight/);
  });

  test("Price Variance on other invoices focuses the Line Items tab", async ({ page }) => {
    await page.goto("/invoices/INV-2024-0042");

    const card = page.getByTestId("card-active-exception-price-variance");
    await expect(card).toContainText("Unit Price Does Not Match PO Unit Price");
    await card.click();

    // "Unit Price..." maps to the Line Items tab; the line-items card is the target.
    const linesCard = page.getByTestId("card-line-items");
    await expect(linesCard).toBeVisible();
    await expect(linesCard).toHaveClass(/exception-field-highlight/);
  });

  test("Payment Block focuses the Summary amounts card", async ({ page }) => {
    await page.goto("/invoices/INV-2024-0914");

    const card = page.getByTestId("card-active-exception-payment-block");
    await expect(card).toContainText("Payment Blocked Pending Credit Review");
    await card.click();

    // "Payment Blocked..." maps to the Summary tab amounts card fallback.
    const summaryCard = page.getByTestId("card-amounts-summary");
    await expect(summaryCard).toBeVisible();
    await expect(summaryCard).toHaveClass(/exception-field-highlight/);
  });

  test("drawer exception click closes the drawer and focuses the mapped field", async ({ page }) => {
    await page.goto("/invoices/INV-789");

    // The floating AI button only renders while the document viewer is open.
    await page.getByTestId("button-toggle-document").click();
    await page.getByTestId("button-floating-ai").click();

    const drawer = page.getByTestId("drawer-ai-analysis");
    await expect(drawer).toBeVisible();
    await expect(drawer.getByTestId("text-active-exceptions-count")).toHaveText("4");

    await drawer.getByTestId("card-active-exception-missing-cost-center").click();

    await expect(page.getByTestId("drawer-ai-analysis")).toHaveCount(0);
    // "Cost Center Is Empty" maps to the Line Items tab.
    const linesCard = page.getByTestId("card-line-items");
    await expect(linesCard).toBeVisible();
    await expect(linesCard).toHaveClass(/exception-field-highlight/);
  });

  test("shows the empty state on a document without exceptions", async ({ page }) => {
    await page.goto("/invoices/INV-2024-0895");

    await expect(page.getByTestId("text-active-exceptions-count")).toHaveText("0");
    const empty = page.getByTestId("empty-active-exceptions");
    await expect(empty).toBeVisible();
    await expect(empty).toContainText("No active exceptions");
  });
});
