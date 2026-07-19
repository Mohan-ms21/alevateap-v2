import { test, expect } from "@playwright/test";

// Coverage for the exception-specific resolution modals in the Resolution
// Center (catalogue of 28 sample documents INV-2024-1300..1307 and
// INV-2024-1400..1419). Each catalogue exception type opens a config-driven
// modal instead of the legacy quick-resolve drawer.

test.describe("Exception resolution modals", () => {
  test.beforeEach(async ({ page }) => {
    // The onboarding quick-guide dialog opens ~2.5s after first load in a
    // fresh browser context and its overlay blocks all clicks. Mark it as
    // already seen so tests are deterministic.
    await page.addInitScript(() => {
      window.localStorage.setItem("alevate.quickGuide.v1", "true");
    });
    await page.goto("/exceptions");
    await expect(page.getByTestId("input-search-exceptions")).toBeVisible();
  });

  async function openResolveFor(page: any, invoice: string, excId: string) {
    await page.getByTestId("input-search-exceptions").fill(invoice);
    await expect(page.getByTestId(`button-resolve-${excId}`)).toBeVisible();
    await page.getByTestId(`button-resolve-${excId}`).click();
    await expect(page.getByTestId("modal-exception-resolution")).toBeVisible();
  }

  test("Variance Hold: accept variance requires note, resolves and increments Resolved Today", async ({ page }) => {
    await expect(page.getByTestId("metric-resolved-today")).toHaveText("8");

    await openResolveFor(page, "INV-2024-1305", "EXC-1305-001");

    await expect(page.getByTestId("text-resolution-modal-title")).toHaveText("Resolve: Variance Hold");
    await expect(page.getByTestId("text-resolution-condition")).toHaveText("Total Amount Does Not Equal Sum of Lines");

    // Accept Variance is the default selected action and requires a note.
    await expect(page.getByTestId("button-resolution-submit")).toBeDisabled();
    await page.getByTestId("textarea-resolution-note").fill("Variance approved by AP manager.");
    await expect(page.getByTestId("button-resolution-submit")).toBeEnabled();
    await page.getByTestId("button-resolution-submit").click();

    await expect(page.getByTestId("modal-exception-resolution")).not.toBeVisible();
    await expect(page.getByText("Exception resolved. Document processing can continue.").first()).toBeVisible();

    // Row removed and metric incremented.
    await expect(page.getByTestId("button-resolve-EXC-1305-001")).toHaveCount(0);
    await expect(page.getByTestId("metric-resolved-today")).toHaveText("9");
  });

  test("Compliance Hold: release gated by checklist and note", async ({ page }) => {
    await openResolveFor(page, "INV-2024-1300", "EXC-1300-001");

    await expect(page.getByTestId("text-resolution-modal-title")).toHaveText("Resolve: Compliance Hold");
    await expect(page.getByTestId("text-resolution-condition")).toHaveText("Supplier Country Is One Of IR, KP");

    // Release Compliance Hold selected by default; requires checklist + note.
    await expect(page.getByTestId("button-resolution-submit")).toBeDisabled();
    await page.getByTestId("textarea-resolution-note").fill("All compliance checks cleared.");
    await expect(page.getByTestId("button-resolution-submit")).toBeDisabled();

    await page.getByTestId("checkbox-resolution-checklist-0").click();
    await page.getByTestId("checkbox-resolution-checklist-1").click();
    await page.getByTestId("checkbox-resolution-checklist-2").click();
    await expect(page.getByTestId("button-resolution-submit")).toBeEnabled();

    await page.getByTestId("button-resolution-submit").click();
    await expect(page.getByText("Exception resolved. Document processing can continue.").first()).toBeVisible();
    await expect(page.getByTestId("button-resolve-EXC-1300-001")).toHaveCount(0);
  });

  test("Suspected Duplicate: comparison cards, confirm duplicate warning and resolve", async ({ page }) => {
    await openResolveFor(page, "INV-2024-1403", "EXC-1403-001");

    await expect(page.getByTestId("text-resolution-modal-title")).toHaveText("Resolve: Suspected Duplicate");
    const modal = page.getByTestId("modal-exception-resolution");
    await expect(modal.getByText("This Document", { exact: true })).toBeVisible();
    await expect(modal.getByText("Existing Document", { exact: true })).toBeVisible();
    await expect(modal.getByText("INV-2024-1198")).toBeVisible();

    // Selecting Confirm Duplicate shows a warning and changes the CTA.
    await page.getByTestId("action-card-duplicate").click();
    await expect(page.getByTestId("alert-action-warning")).toBeVisible();
    await expect(page.getByTestId("button-resolution-submit")).toHaveText("Confirm Duplicate");

    await page.getByTestId("button-resolution-submit").click();
    await expect(page.getByText("Document confirmed as duplicate.").first()).toBeVisible();
    await expect(page.getByTestId("button-resolve-EXC-1403-001")).toHaveCount(0);
  });

  test("Supplier Blocked: convert to hold resolves the exception", async ({ page }) => {
    await openResolveFor(page, "INV-2024-1400", "EXC-1400-001");

    await expect(page.getByTestId("text-resolution-modal-title")).toHaveText("Resolve: Supplier Blocked");

    // "Convert to Supplier Investigation Hold" is the default action and needs no input.
    await expect(page.getByTestId("button-resolution-submit")).toBeEnabled();
    await page.getByTestId("button-resolution-submit").click();

    await expect(page.getByText("Document placed on hold.").first()).toBeVisible();
  });

  test("Missing Required Field: WBS line table gates Update and Reprocess", async ({ page }) => {
    await openResolveFor(page, "INV-2024-1410", "EXC-1410-001");

    await expect(page.getByTestId("text-resolution-modal-title")).toHaveText("Resolve: Missing Required Field");
    await expect(page.getByTestId("text-resolution-condition")).toHaveText("Project Code Is Empty");

    // Submit is disabled until all WBS lines are filled.
    await expect(page.getByTestId("button-resolution-submit")).toBeDisabled();

    await page.getByTestId("input-wbs-line-1").fill("WBS-1100-01");
    await expect(page.getByTestId("button-resolution-submit")).toBeDisabled();

    await page.getByTestId("input-wbs-line-2").fill("WBS-1100-02");
    await expect(page.getByTestId("button-resolution-submit")).toBeDisabled();

    await page.getByTestId("input-wbs-line-3").fill("WBS-1100-03");
    await expect(page.getByTestId("button-resolution-submit")).toBeEnabled();
    await expect(page.getByTestId("button-resolution-submit")).toHaveText("Update and Reprocess");

    await page.getByTestId("button-resolution-submit").click();
    await expect(page.getByText("Exception resolved. Document sent for reprocessing.").first()).toBeVisible();
    await expect(page.getByTestId("button-resolve-EXC-1410-001")).toHaveCount(0);
  });

  test("Supplier Bank Details Changed: convert to hold keeps row and moves it On Hold", async ({ page }) => {
    await openResolveFor(page, "INV-2024-1402", "EXC-1402-001");

    await page.getByTestId("action-card-hold").click();
    await page.getByTestId("button-resolution-submit").click();

    await expect(page.getByText("Document placed on hold.").first()).toBeVisible();
    // Exception stays in the list, converted to a Supplier Investigation hold.
    const row = page.getByTestId("button-resolve-EXC-1402-001");
    await expect(row).toBeVisible();
    await expect(page.getByText("Converted from Supplier Bank Details Changed").first()).toBeVisible();
  });

  test("legacy non-catalogue exceptions still open the quick-resolve drawer", async ({ page }) => {
    // EXC-789-003 Missing Cost Center is not part of the modal catalogue.
    await page.getByTestId("input-search-exceptions").fill("INV-789");
    await expect(page.getByTestId("button-resolve-EXC-789-003")).toBeVisible();
    await page.getByTestId("button-resolve-EXC-789-003").click();
    await expect(page.getByTestId("modal-exception-resolution")).toHaveCount(0);
  });
});
