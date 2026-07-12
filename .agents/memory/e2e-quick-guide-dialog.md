---
name: E2E tests vs onboarding quick-guide dialog
description: The first-visit quick-guide dialog opens ~2.5s after load and blocks all clicks in Playwright tests; preset its localStorage flag.
---

The onboarding quick-guide dialog (GuideManager) opens ~2.5 seconds after first load in any fresh browser context (no localStorage). Its full-screen DialogOverlay intercepts pointer events, so any UI test that clicks after the 2.5s mark fails with "element intercepts pointer events" — and it flakes, because fast tests finish before the dialog appears.

**Why:** Caused a persistent flake in the sidebar-accordion Playwright suite; the failing overlay traces to `client/src/components/ui/dialog.tsx`, not to the feature under test, which is misleading.

**How to apply:** In every Playwright/e2e spec, preset the flag before navigation:
```ts
await page.addInitScript(() => {
  window.localStorage.setItem("alevate.quickGuide.v1", "true");
});
```
Playwright setup in this repo: `playwright.config.ts` resolves the Nix system chromium via `which chromium` (no downloaded browsers); dev server must be running on port 5000.
