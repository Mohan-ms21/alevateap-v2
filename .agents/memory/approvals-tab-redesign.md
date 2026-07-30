---
name: Approvals tab redesign
description: New ApprovalsTabContent component replacing ApprovalChainCard in InvoiceDetail; self-contained prototype with 3 scenarios.
---

# Approvals Tab Redesign

## Rule
`client/src/pages/ApprovalsTabContent.tsx` is the sole owner of the new Approvals tab UI. `InvoiceDetail.tsx` only imports and renders `<ApprovalsTabContent />` at the `activeTab === "approvals"` branch (line ~6539). Do not modify `ApprovalChainCard` — it is preserved but no longer rendered.

**Why:** The task was UI/UX prototype only; keeping the old component avoids breaking the build and preserves the old types.

## How to apply
- All new Approvals tab work goes in `ApprovalsTabContent.tsx` or a co-located file.
- Mock data for the 3 scenarios lives in that same file: SCENARIO_001 (mixed in-progress), SCENARIO_002 (completed with override), SCENARIO_003 (simple parallel).
- SCENARIO_001 has a `bypassedVariant` property pointing to SCENARIO_001_BYPASSED; the Bypass dialog calls `chain.bypassedVariant` to swap state.
- The app supports `?tab=approvals` URL parameter to navigate directly to the tab (useful for screenshots and testing).
- e2e tests must preset `alevate.quickGuide.v1` in localStorage to skip the onboarding dialog.
- `SplitAssignmentTable` uses `React.Fragment` with key (not `<>`) for multi-row `.map()` returns — required to avoid React key warnings.
