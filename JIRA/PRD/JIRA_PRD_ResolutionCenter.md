# PRD: Resolution Center

---

## Document Header

| Field | Value |
|-------|-------|
| Feature Name | Resolution Center |
| Epic Reference | AP2.0-EPIC-ResolutionCenter (JIRA/Epic/JIRA_EPIC_ResolutionCenter.md) |
| Prototype Reference | https://workspace.mohanrajasivaku.replit.app/resolution-center |
| PRD Version | v1.0 |
| Author | Product Owner |
| Approved by | Mohan |
| Status | Draft |
| Date | June 17, 2026 |
| Engineering Counterpart | Kaushal |

---

## Section 1 — Feature Overview

The Resolution Center is the unified exception management workspace in Alevate AP. It surfaces every invoice exception — price variance, quantity variance, missing goods receipt, duplicate detection, tax variance, and missing mandatory data — into a single, priority-ordered queue with structured resolution tooling, AI-powered suggestions (in AI Assisted and AI Agents modes), escalation paths, and full audit logging. AP Specialists and AP Managers use it as the primary screen for identifying, investigating, and resolving exceptions that block invoice processing or approval. It replaces the current reality of exceptions scattered across ERP inboxes, email threads, and shared spreadsheets — where no exception has a clear owner, a structured resolution record, or a traceable history.

---

## Section 2 — Open Questions

| # | Question | Owner | Target Date | Status |
|---|----------|-------|-------------|--------|
| 1 | Should exceptions from all entities be visible in a single queue, or should the Resolution Center be scoped by the user's entity access? | Mohan | TBD | Open |
| 2 | Should AP Specialists be able to self-assign exceptions, or can assignment only be done by AP Managers? | Mohan | TBD | Open |
| 3 | Should resolved exceptions auto-archive after a configurable number of days, or remain visible in the Resolved filter indefinitely? | Mohan | TBD | Open |
| 4 | Should the AI Resolution Suggestion panel be collapsible or always visible in the exception card? | Mohan | TBD | Open |
| 5 | When a Sanctions Match exception is raised, should it require a specific approval chain (e.g., CFO + Compliance Officer) before the block can be overridden, or is a standard resolution reason sufficient? | Mohan | TBD | Open |
| 6 | Should the Resolution Center metrics strip update in real time (WebSocket) or on page load / manual refresh? | Mohan | TBD | Open |

---

## Section 3 — Business Scenario

**Current state:** AP teams discover exceptions reactively — invoices get stuck in processing, approvers escalate over email, and AP Specialists manually investigate each case in the ERP. There is no queue showing which exceptions need attention most urgently, no structured resolution workflow enforcing reason logging, and no visibility into exception age or SLA exposure. Supervisors cannot see queue depth, exception trends, or time-to-resolve metrics in one place.

**Who the users are:** AP Specialists work the exception queue daily — opening exception cards, reviewing variance details, contacting suppliers, and logging resolutions. AP Managers monitor queue depth, reassign ownership, escalate high-value exceptions, and track resolution SLAs. Finance Controllers review resolved exceptions for audit purposes. In AI Agents mode, the system itself resolves exceptions autonomously where confidence is sufficient.

**Trigger:** An invoice fails one or more processing rules in Phases 1–4. An exception is generated and routed to the Resolution Center. The assigned AP Specialist is notified. They navigate to the Resolution Center to review the exception card, examine the variance detail, and execute a resolution.

**End state:** Every exception in the system has a status, an owner, a priority, and a resolution history. AP Specialists work from a single, structured queue rather than scattered inboxes. Resolution actions are logged with mandatory reasons. Escalation paths are defined and automatic. AP Managers can see queue depth and SLA exposure at a glance without opening individual records.

---

## Section 4 — Key Requirements / Flows

---

### Flow 1 — Exception Queue Navigation and Filtering

**Requirement:** AP Specialists and AP Managers can see all active exceptions in a prioritised queue, filter by relevant dimensions, and expand exception detail inline.

**Flow Steps:**

1. User navigates to Resolution Center from the sidebar. The queue loads with all Open exceptions, sorted by Priority (Critical first).
2. Each exception card shows: Exception Type badge, Invoice #, Supplier, Entity, Invoice Amount, Variance Detail (summary), Priority (Critical / High / Medium / Low), Status (Open / In Review / Resolved / Escalated), Owner (assignee avatar + name), and Age (days open).
3. User applies filters: Exception Type = Price Variance, Entity = US Operations. The queue narrows to matching exceptions. Clearing filters restores the full list.
4. User clicks to expand an exception card inline — the full variance detail is revealed (PO line vs Invoice line comparison, all relevant field values) without navigating away.
5. User re-sorts the queue by Age (oldest first) to prioritise long-overdue exceptions.
6. The metrics summary strip at the top shows: Total Open: 14, Critical: 3, Avg Age: 4.2 days, Resolved Today: 7.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/resolution-center

---

### Flow 2 — Resolving an Exception

**Requirement:** AP Specialists resolve an exception by selecting a resolution action, entering a mandatory reason, and confirming. The invoice advances automatically on resolution.

**Flow Steps:**

1. User opens an exception card for a Price Variance exception on Invoice #INV-2847 (Supplier: Acme Corp, Variance: $320 / 4.2% above PO price).
2. The Exception Detail view shows: full invoice header, the side-by-side Compare view (PO line price $7,600 vs Invoice price $7,920 — delta $320 highlighted in red), supplier contact information, and the resolution history (empty for this exception).
3. User selects Resolution Action: **Accept Variance**.
4. User enters Resolution Reason: "Supplier confirmed price increase due to Q2 material cost adjustment. Approved by procurement team — see email chain."
5. User clicks Confirm. The exception status updates to **Resolved**. The invoice status advances to the next processing step (Pending Approval). The resolution is logged in the exception audit history.
6. The exception card moves to the Resolved filter view. The "Resolved Today" count in the metrics strip increments by 1.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/resolution-center

---

### Flow 3 — Escalating an Exception

**Requirement:** When an AP Specialist cannot resolve an exception independently, they escalate it to a designated AP Manager or Finance Controller.

**Flow Steps:**

1. AP Specialist opens a Duplicate Detection exception. The exception card shows: original invoice INV-1923 (Supplier: Tech Supplies Ltd, Amount: $12,400, Date: May 14) matched against current invoice INV-2901 (same supplier, same amount, different date: June 10).
2. The AP Specialist determines the duplication cannot be confirmed without supplier input. They click **Escalate**.
3. An Escalation dialog opens. The Specialist selects target: Finance Controller (role) and adds a note: "Cannot confirm — supplier may have reissued the invoice. Needs Controller sign-off before resolution."
4. On confirmation, the exception status updates to **Escalated**. The Finance Controller receives a notification: "Exception escalated to you — INV-2901, Duplicate Detection, Tech Supplies Ltd."
5. The Finance Controller opens the exception, reviews the detail, and resolves it with action: **Contact Supplier** and reason: "Contacted Tech Supplies Ltd — confirmed INV-1923 was voided. INV-2901 is valid. Proceeding."

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/resolution-center

---

### Flow 4 — AI Resolution Suggestion (AI Assisted Mode)

**Requirement:** In AI Assisted and AI Agents modes, each exception card displays an AI Resolution Suggestion panel with a recommended action, confidence score, and reasoning.

**Flow Steps:**

1. AP Specialist opens a Quantity Variance exception (Invoice: 500 units, GR: 480 units, variance: 20 units / 4%).
2. The AI Resolution Suggestion panel is visible: Recommendation: **Accept Variance**, Confidence: 87%, Reasoning: "The 4% quantity shortfall falls within the configured 5% quantity tolerance for this supplier (Category: Industrial Supplies). No prior quantity disputes with this supplier in the last 90 days. GR was receipted by Warehouse Manager — GR data quality is high."
3. AP Specialist reviews the suggestion, agrees, selects **Accept Variance**, and enters a brief reason referencing the AI reasoning.
4. The resolution is saved. The AI suggestion acceptance is logged in the exception record.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/resolution-center

---

### Flow 5 — Bulk Actions on Exceptions

**Requirement:** AP Managers can select multiple exceptions and perform bulk Reassign, Change Priority, Escalate, or Add Comment actions.

**Flow Steps:**

1. AP Manager selects 6 exception cards using checkboxes. The Bulk Actions bar appears showing "6 selected" and action buttons.
2. Manager clicks **Reassign**. A user-picker opens. Manager selects AP Specialist: Jane Chen. Confirms.
3. All 6 exceptions update their Owner to Jane Chen. Jane receives a notification for each reassigned exception.
4. Manager selects 3 more exceptions and clicks **Change Priority** → Critical. A confirmation prompt appears. Manager confirms. All 3 exceptions update to Critical priority and move to the top of the queue.
5. Manager clicks **Clear Selection**. The Bulk Actions bar disappears.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/resolution-center

---

## Section 5 — Acceptance Criteria

### Queue and Filtering

- [ ] Exception queue renders all active exceptions with correct Type badge, Invoice #, Supplier, Entity, Amount, Priority, Status, Owner, and Age. Default sort is Priority descending (Critical first).
- [ ] Filtering by Exception Type, Status, Priority, Assignee, Entity, Supplier, and Date Range all narrow the queue correctly. Clearing all filters restores the full list.
- [ ] Expanding an exception card inline reveals full variance detail without navigating away.
- [ ] Re-sorting by Age or Amount updates the queue order immediately.

### Resolution Workflow

- [ ] Attempting to submit a resolution without selecting an Action or entering a Reason (minimum 10 characters) shows a validation error and blocks submission.
- [ ] After a valid resolution, exception status updates to Resolved, the invoice advances to the next processing step, and the resolution (action, reason, user, timestamp) is logged in the exception audit history.
- [ ] Resolved exceptions remain accessible under the Resolved filter view and cannot be deleted.

### Escalation

- [ ] Escalating an exception updates its status to Escalated and sends a notification to the target user/role with the exception type, invoice number, supplier, and the escalating user's note.
- [ ] The escalation target can resolve the exception using the standard resolution workflow.

### AI Resolution Suggestion

- [ ] In Rules Only mode, no AI Resolution Suggestion panel is visible on any exception card.
- [ ] In AI Assisted mode, every exception card displays the AI panel with Recommendation, Confidence %, and Reasoning text.
- [ ] In AI Agents mode, exceptions meeting the confidence threshold are auto-resolved with a system-generated resolution record. Exceptions below threshold appear in the human queue with the AI suggestion visible.

### Bulk Actions

- [ ] Bulk Actions bar appears when at least one exception is selected. Disappears on "Clear Selection" or when all checkboxes are cleared.
- [ ] Bulk Reassign updates the Owner on all selected exceptions and notifies the new owner.
- [ ] Bulk Change Priority updates the priority badge on all selected exceptions immediately.
- [ ] Bulk Escalate opens the escalation dialog for the target selection; on confirm, all selected exceptions are escalated to the selected target.
- [ ] Bulk Add Comment applies the comment text to all selected exceptions and logs each in the respective exception audit history.

### Exception Detail / Compare View

- [ ] The Compare view for Price and Quantity Variance exceptions renders a side-by-side PO vs Invoice field-level diff with variance amounts and percentages highlighted in red.
- [ ] The resolution history section shows all prior resolution attempts (if any) with action, reason, user, and timestamp.

### Metrics Strip

- [ ] The metrics strip shows correct real-time counts: Total Open, Critical, Avg Age (days), and Resolved Today.

---

## Section 6 — Out of Scope

- Automated supplier email generation from the resolution workflow.
- Supplier Portal view of exception status.
- Payment dispute management.
- Contract-based variance validation.
- Exception trend analytics dashboard (covered in AI Insights Epic).
- Creating or editing Business Rules from within the Resolution Center (covered in Business Rules Epics).

---

## Section 7 — UX Expectations & Interaction Notes

### Validation Rules

| Field / Action | Validation | Error Message |
|----------------|------------|---------------|
| Resolution Reason | Required, minimum 10 characters | "Please enter a resolution reason (minimum 10 characters)" |
| Escalation Target | Required — must select a user or role | Confirm button disabled until a target is selected |
| Bulk Action — Reassign | Must select a user | Confirm button disabled until a user is selected |
| Bulk Action — Add Comment | Required — cannot submit empty | Submit button disabled until at least one character is entered |

### Interaction Patterns

- Exception cards in the queue are expandable inline — clicking the card expands the variance detail section beneath it. Clicking again collapses it. Only one card can be expanded at a time.
- The Compare view for Price and Quantity Variance exceptions is a two-column table: left column is PO/GR values, right column is Invoice values. Differing cells are highlighted in red with the delta amount and percentage shown.
- The AI Resolution Suggestion panel is positioned as a distinct panel within the expanded exception card — visually separated from the resolution action controls so it is clearly advisory, not directive.
- Priority badges use colour coding: Critical = Red, High = Orange, Medium = Yellow, Low = Grey.
- The metrics strip does not auto-refresh in the background — it refreshes on page load and on any resolution or status change action performed by the current user.

### Edge Cases & Empty States

- If the exception queue is empty (no open exceptions), the queue body shows: "No open exceptions — all invoices are processing cleanly." with a link to the Resolved filter view.
- If filtering produces no results, the queue body shows: "No exceptions match your current filters." with a "Clear Filters" link.
- If an AP Specialist attempts to resolve an exception on an invoice that has since been voided or cancelled, a warning banner appears: "This invoice has been cancelled. The exception has been automatically closed."
- If the AI suggestion panel encounters an error (AI service unavailable), the panel shows: "AI suggestion unavailable at this time" — the resolution workflow remains fully available without the suggestion.

---

## Section 8 — Integration & Dependency Notes

| Dependency | Nature | Impact on Feature | Owner |
|------------|--------|-------------------|-------|
| Business Rules Engine (Phases 1–4) | Exceptions are generated by the rule engine. The Resolution Center consumes these exception records. | Exception data accuracy depends on the rule engine firing correctly and persisting exception records with full detail. | Engineering |
| Workflow Engine | Invoice status advancement after exception resolution is handled by the workflow engine. | Resolution must trigger the correct next workflow step (e.g., Pending Approval) for the invoice. | Engineering |
| AI Processing Engine | AI Resolution Suggestions are generated by the AI agent layer. | In AI Assisted and AI Agents modes, the resolution suggestion panel depends on the AI agent having evaluated the exception. | Engineering |
| Notification Service | Escalation notifications and assignment notifications are sent via the notification service. | Escalation workflow depends on notifications being delivered reliably. | Engineering |
| User Directory | Approver/assignee lookups for escalation targets, reassignment, and DoA resolution require access to the current user directory. | Stale user data would result in incorrect escalation routing. | Engineering |

---

## Section 9 — Prototype Reference Log

| Version | Date | URL | What Changed | Approved by |
|---------|------|-----|-------------|-------------|
| v1.0 | June 17, 2026 | https://workspace.mohanrajasivaku.replit.app/resolution-center | Initial prototype — exception queue (6 exception types, priority sort, inline expand with Compare view), resolution workflow (action selector + mandatory reason + confirm), escalation dialog, AI Resolution Suggestion panel (AI Assisted / AI Agents modes), bulk actions (Reassign / Change Priority / Escalate / Add Comment), metrics summary strip (Total Open / Critical / Avg Age / Resolved Today). | Mohan |

**Current Approved Version:** v1.0

---

## PRD Readiness Checklist

- [x] Feature Overview is clear and complete
- [ ] All Open Questions (Section 2) are either Resolved or have a named owner and target date
- [x] Business Scenario gives sufficient context for TSD authoring
- [x] All key flows are documented with step-by-step detail
- [x] Every flow has a versioned prototype screenshot reference
- [x] Acceptance Criteria are binary and testable
- [x] Out of Scope is explicitly defined
- [x] UX Expectations section captures validations and interaction patterns
- [x] Prototype Reference Log is current — latest approved version linked
- [ ] PRD is approved by Mohan
- [x] Epic in Jira is complete and linked to this PRD

> **Gate:** Open Questions (Section 2) must be resolved and Mohan's approval obtained before this PRD enters Phase 2 solutioning.
