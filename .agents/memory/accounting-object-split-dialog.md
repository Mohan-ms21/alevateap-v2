---
name: Accounting object split/routing dialog
description: When a resolution panel field involves an accounting object (WBS, GL account, cost center, etc.), "Split required?" and similar split/routing actions must open a Dialog, not an inline expand.
---

# Accounting Object Split Confirmation Pattern

**Rule:** When a user clicks "Split required?" (or any similar action on an accounting object field inside a resolution panel), open a **Dialog**, not an inline expand or popover.

**Why:** The user explicitly stated this preference (July 2026) for all accounting objects. Inline expands inside table rows create awkward DOM structure and layout shifts. A Dialog is the correct affordance for a confirmation that includes navigation ("Open coding").

**How to apply:**
- Fields classified as accounting objects: WBS/Project Code (confirmed), GL Account, Cost Center, Profit Center, Internal Order — user will confirm others.
- On "Split required?" click → open `<Dialog>` with: title, explanation text, Cancel button, "Open coding" button that navigates to the document's coding view.
- Use `useState` for `dialogOpen: boolean` and `dialogLine: number | null` inside the component.
- "Open coding" → `window.open(\`/invoices/\${invoiceId}\`, "_blank")` and close dialog.
- Do NOT use inline `<tr>` expansion, Radix Popover, or any other approach.
