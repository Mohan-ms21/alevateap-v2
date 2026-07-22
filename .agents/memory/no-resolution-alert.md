---
name: No-resolution alert message
description: Generic warning text for exceptions that have no resolution actions in the panel (user must open the document directly).
---

## Rule

When an exception type has no resolution actions (`actions: []`), display a warning alert using the constant `ALERT_TEXT.openDocumentToResolve` from `resolutionLabels.ts`. Do not write inline hardcoded strings.

The constant reads:
> "This exception cannot be resolved here. Open the document to review it directly and make the necessary corrections."

**Why:** User explicitly requested a single reusable generic message for all no-action exception states, replacing the old Zero Value Document-specific copy. Keeping it in one constant ensures the wording stays consistent if it changes in future.

**How to apply:** Any new exception config branch that returns `actions: []` must also include:
```ts
{ id: "warn", type: "alert", variant: "warning", text: ALERT_TEXT.openDocumentToResolve }
```
Import `ALERT_TEXT` from `./resolutionLabels`.
