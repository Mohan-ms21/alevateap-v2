---
name: Dropdowns inside Dialogs must not portal
description: Radix Popover/Command portaled outside a Dialog breaks typing; use inline absolute-positioned dropdowns instead.
---

**Rule:** In this app, never use Radix Popover + Command (cmdk) for searchable dropdowns rendered inside a Dialog. Build them as inline dropdowns: button trigger + absolutely-positioned panel (`z-50 bg-popover`) with a plain autoFocus `Input`, filtered options list, and outside-click close.

**Why:** The rule-builder Dialog swallowed keystrokes in portaled Popover content — typing in the search box did nothing, and dismissal closed the whole Dialog. `modal={true}` on the Popover did NOT fix typing. Took 3 rounds of user bug reports before the inline rewrite solved it.

**How to apply:** Follow the existing pattern (SearchableSelect / MultiSelectDropdown / SupplierSearchInput in the Business Rules page): shared `useOutsideClose` + `filterOptions` helpers, `type="button"` on triggers and option rows, testids `<trigger>-search` / `<trigger>-option-<VALUE>`. Multi-value selections are stored comma-separated in `condition.value`.
