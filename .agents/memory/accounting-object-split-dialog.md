---
name: Accounting objects in resolution panels
description: Fields classified as accounting objects (WBS/Project Code, GL Account, Cost Center, etc.) have NO quick resolution action in the resolution panel — only a warning note directing users to the document coding view.
---

# Accounting Objects — No Quick Resolution

**Rule:** When a "Missing Required Field" (or similar) exception involves an accounting object field, the resolution panel must:
1. Show only an amber warning callout explaining corrections must be made in the document coding view.
2. Provide **no actions** (`actions: []`).
3. Show only a "Close" button in the footer (no Submit).
4. Rely on the existing "Open document" link already present in the panel body.

**Why:** User decision (July 2026). Accounting distributions (WBS, GL splits, cost centers, etc.) cannot be safely corrected through a quick-fix panel — they require the full document coding view to handle multi-distribution lines correctly.

**How to apply:**
- Confirmed accounting object fields: Project Code / WBS. User will confirm others (GL Account, Cost Center, Profit Center, Internal Order are expected candidates).
- In `exceptionResolutionConfig.ts`: detect the field name, return `{ fields: [{ id: "acct-obj-note", type: "alert", variant: "warning", text: "Accounting object fields such as ... must be corrected in the document coding view. Open the document to edit accounting distributions directly." }], actions: [] }`.
- The panel already handles `actions: []` gracefully: no Submit button, Cancel becomes "Close".
- Do NOT add extra navigation buttons — the "Open document" button is already in every panel.
