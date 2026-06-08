# PRD: Invoices — Detail View (Invoice Workspace)

---

## Document Header

| Field | Value |
|-------|-------|
| Feature Name | Invoices — Detail View (Invoice Workspace) |
| Epic Reference | AP2.0-EPIC-Invoices-DetailView (JIRA/Epic/JIRA_EPIC_Invoices_DetailView.md) |
| Prototype Reference | https://workspace.mohanrajasivaku.replit.app/invoices |
| PRD Version | v1.0 |
| Author | Product Owner |
| Approved by | Mohan |
| Status | Draft |
| Date | May 28, 2026 |
| Engineering Counterpart | Kaushal |

---

## Section 1 — Feature Overview

The Invoice Detail page is the core invoice processing workspace in Alevate AP — the screen where AP Specialists validate, code, and action individual invoices, where Approvers review and approve or reject, and where AP Managers investigate exceptions or audit history. It uses a resizable split-screen layout: the original invoice document on the left, and a structured data workspace on the right with seven tabs covering the full invoice lifecycle. Clicking any workspace field syncs the document viewer to the corresponding field region on the PDF, eliminating the need to manually locate data on the scanned document. This PRD covers the **Rules Only** processing mode — all validation, matching, exception identification, and coding are driven by configured business rules. The Analyze button and AI Processing Mode views are explicitly excluded.

---

## Section 2 — Open Questions

| # | Question | Owner | Target Date | Status |
|---|----------|-------|-------------|--------|
| 1 | Should the "Post to ERP" button be available to all users with Invoice access, or restricted to a specific role (e.g., AP Manager, Finance Controller)? | Mohan | TBD | Open |
| 2 | When a user clicks "Return to AP," should the system always auto-identify the target, or should the user always be able to override the auto-detected target? | Mohan | TBD | Open |
| 3 | Should the Delegate modal's DoA check block submission if the delegate's limit is lower than the invoice amount, or only surface a warning and allow the user to proceed? | Mohan | TBD | Open |
| 4 | Should inline editing on Line Items be available in View Mode, or only after the user explicitly enters Edit Mode? | Mohan | TBD | Open |
| 5 | Should the Proration logic on Other Charges be recalculated automatically when line item values change, or only when the user re-activates the toggle? | Mohan | TBD | Open |
| 6 | Should "Bypass" on the Approvals Actions menu require a reason, and if so, should the reason be recorded in the Audit log? | Mohan | TBD | Open |
| 7 | Should Supplier Messages in the Comments tab be sent immediately on submission, or queued for AP review before delivery to the supplier? | Mohan | TBD | Open |
| 8 | What is the maximum number of parallel approval paths the UI is expected to support? Are there known cases with more than two parallel branches? | Mohan | TBD | Open |

---

## Section 3 — Business Scenario

**Current state:** Invoice processors work across two or more disconnected screens: a scanned document viewer in one window and an ERP data-entry form in another. There is no link between the two — the processor manually scans the PDF to find a field, reads the value, and re-enters it in the ERP. Exceptions are communicated by phone or email, approval chains are tracked in spreadsheets, and there is no single audit record of who changed what and when on a given invoice.

**Who the users are:** AP Specialists use the workspace daily to review, validate, and correct captured fields and line item data. Approvers open it when an invoice arrives in their queue — they review the document and data, then approve, reject, delegate, or request information. AP Managers use it to investigate exceptions, monitor approval chain progress, and access audit history. Finance Controllers use the Audit tab and Audit Packet for period-close and compliance review.

**Trigger:** A user opens an invoice from the Invoice List view — either by clicking a row or from a notification. The Invoice Detail page loads with the document and workspace side by side. The Summary tab provides an immediate overview, and the user navigates to the relevant tab depending on their task.

**End state:** The processor can see the original document and all captured data simultaneously. Any field discrepancy versus the matched PO is highlighted in red with the specific rule violation identified. The approval chain is visible step-by-step with real-time status and SLA indicators. Every action — field edits, approvals, rejections, comments, ERP postings — is recorded in an immutable audit trail. No ERP login is required to review, validate, approve, or audit an invoice.

---

## Section 4 — Key Requirements / Flows

---

### Flow 1 — Page Load and Split-Screen Navigation

**Requirement:** The Invoice Detail page loads in a resizable split-screen layout. The document viewer and workspace are independent scrollable panels. Pagination allows sequential navigation through the invoice list.

**Flow Steps:**

1. User clicks an invoice row in the list — navigates to `/invoices/:invoiceId`.
2. The page loads with the Document Viewer in the left panel (PDF or image of the original invoice) and the Invoice Workspace in the right panel.
3. The top header shows: back arrow ("Back to Invoices"), Invoice Number + Supplier Name as the page title, collaboration indicator (e.g., "Sarah Chen viewing"), Lock Status badge ("Unlocked"), and left/right pagination arrows.
4. User drags the vertical resizable handle — the panel widths adjust. Both panels scroll independently.
5. User clicks the right pagination arrow — navigates to the next invoice in the list. The URL updates and both panels reload. The left arrow is disabled on the first invoice; the right arrow is disabled on the last.
6. The right panel defaults to the **Summary tab** on load.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 2 — Exception Handling and Action Bar

**Requirement:** When an invoice is in Exception status, the workspace surfaces the failed rule and exception type in a callout banner. The action bar provides the correct contextual actions based on the invoice's current status.

**Flow Steps:**

1. User opens an invoice with status "Exception."
2. An amber/red callout banner appears below the status badge: "Price Variance Exception — Rule VAR-001 failed."
3. The Amounts Summary card shows Net Amount, Tax, Total Gross, and Due Date. A red "+$800 vs PO" indicator with a trending-up icon appears on the Net Amount or relevant amount field. The Due Date badge shows "Overdue" in red.
4. The action bar shows contextual buttons. For an Exception-status invoice assigned to the current user: **Approve**, **Reject**, **Request Info**, **Return to AP**, **Delegate**.
5. User clicks "Reject" — the **Reject modal** opens with a required Rejection Reason textarea. The "Confirm Rejection" button is disabled until text is entered. After submitting, the invoice status updates to Rejected and an Audit entry is created.
6. User clicks "Request Info" — the **Request Info modal** opens with a "Direct to" selector (Supplier / Internal) and a message text field. After submitting, the request is logged and the counterpart is notified.
7. User clicks "Return to AP" — the **Return to AP modal** opens. The system auto-identifies the target (e.g., "Will be returned to Maria Santos — AP Manager, EU Entity"). A Reason dropdown is shown (required) and an Additional Notes field (optional). After submitting, the invoice is returned and the audit log records the action with reason.
8. User clicks "Delegate" — the **Delegate modal** opens. User searches for a colleague. A DoA Check runs automatically — if the delegate's approval limit is lower than the invoice amount, an alert is shown. User sets a "Valid until" date. After confirming, the invoice is delegated and the Approvals chain updates.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 3 — Document-to-Field Sync

**Requirement:** Clicking a workspace field highlights the corresponding bounding box on the document in the viewer, creating a visual link between captured data and the source document region.

**Flow Steps:**

1. User is on the Details tab. The Document Viewer shows the invoice PDF.
2. User clicks the "Invoice Number" field in the workspace — the Document Viewer scrolls to and highlights the Invoice Number bounding box on the PDF (blue or amber rectangle).
3. User clicks the "Supplier Name" field — the highlight moves to the Supplier Name region on the document.
4. User clicks a field for which no bounding box was captured (e.g., a manually entered ERP posting field) — no highlight is shown. The previously highlighted region clears.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 4 — Line Items Validation and Inline Editing

**Requirement:** The Line Items tab displays all invoice lines with variance indicators where rule failures exist. Editable fields support inline editing.

**Flow Steps:**

1. User opens the Line Items tab.
2. All lines render in a table. Line 2 has a price variance — the Unit Price cell is highlighted in red. User hovers — a tooltip appears: "Unit price $12.50 vs PO line $11.75 — Rule VAR-001 failed."
3. Line 4 has no PO reference — a "Non-PO" badge is shown in the PO Reference column.
4. User clicks the Unit Price cell on Line 2 (in Edit Mode) — the cell becomes an input. User corrects the value to $11.75 and presses Enter — the cell saves and the red highlight clears.
5. GL Account and Cost Center cells are editable inline for lines where coding is not ERP-locked.
6. User clicks the GL Account cell — a select/search input appears. User searches for "6100" — matching GL accounts appear. User selects one — the cell updates.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 5 — Tax & Charges: Proration

**Requirement:** The Tax & Charges tab allows users to assign GL and cost centre coding to Other Charges and distribute charge amounts across lines using the Proration toggle.

**Flow Steps:**

1. User opens the Tax & Charges tab.
2. **Tax Details table** shows all tax conditions: Tax Code, Jurisdiction, Base Amount, Tax Amount — one row per condition.
3. **Other Charges section** lists: Freight $500, Handling $100. Each charge has a Charge Type, GL Account (editable), Cost Center (editable).
4. User activates the Proration toggle on Freight — $500 is distributed across lines proportionally. Line 1 (40% of net) receives $200; Line 2 (60% of net) receives $300. Proration amounts appear on each line row.
5. User deactivates Proration — the proration amounts clear and the Freight charge reverts to a single header-level amount.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 6 — Approvals: Chain Visualisation and Ad-Hoc Approver

**Requirement:** The Approvals tab displays the full approval chain with parallel paths, sync gates, and real-time status. Users can insert ad-hoc approvers at any position.

**Flow Steps:**

1. User opens the Approvals tab.
2. The approval chain renders as a vertical sequence: Level 1 (Maria Santos — AP Manager, Approved), Level 2 forks into two parallel paths (James Lee — Finance Director, Pending / Elena Rivera — CFO, Pending), then a Sync Gate node, then Level 3 (David Chen — VP Finance, Queued).
3. The Sync Gate shows a tooltip: "Waiting for all Level 2 approvers to complete before Level 3 begins."
4. User clicks line pill "#5" on the Level 2 step — the view filters to show only the approval context for Line 5.
5. User clicks the Insert Approver button between Level 1 and Level 2 — the Add Approver dialog opens. User selects a colleague (required), sets Position (After Level 1), Approval Type (Sequential), and SLA (48h). User clicks "Add" — the new approver step is inserted in the chain.
6. User opens the Approval Actions menu and selects "Put on Hold" — a confirmation prompt appears with an optional notes field. Confirming pauses the chain and updates the invoice status.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 7 — Audit Tab and Audit Packet

**Requirement:** The Audit tab provides three views of invoice history. The Audit Packet allows users to download a certified record of the full invoice audit trail.

**Flow Steps:**

1. User opens the Audit tab.
2. Three view toggle options are shown: **Invoice Journey**, **Status Timeline**, **Full Audit**.
3. User selects **Status Timeline** — a Gantt-style horizontal bar chart renders showing time spent in each state: Automated (grey), Exception (red), Approval (teal). A vertical red marker indicates an SLA breach at 48 hours into the Approval phase.
4. User switches to **Full Audit** — a chronological table shows every event: field changes (with old/new values), status transitions, approvals, comments, and ERP postings — with actor, timestamp, and reason for each.
5. User clicks "Audit Packet" — a dialog opens with content checkboxes: Original Document, Field History, Rule Results, Workflow History, Comments. Format: PDF or ZIP.
6. User selects all content, chooses PDF, and clicks "Generate" — a download is triggered.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 8 — Comments: Internal Notes and Supplier Messages

**Requirement:** The Comments tab supports threaded internal notes and supplier-facing messages. Users toggle between the two modes in the composer before submitting.

**Flow Steps:**

1. User opens the Comments tab.
2. A filter toggle shows: **All**, **Internal**, **Supplier**. User selects "Internal" — only internal notes are shown.
3. Existing comments show: avatar, name, timestamp, comment text, and a thumbs-up reaction button with a count.
4. User clicks thumbs-up on a comment — the count increments. Clicking again decrements (toggle).
5. User clicks "Reply" on a comment — a reply composer opens inline below that comment. The reply is threaded under the parent.
6. User opens the main composer and toggles to **Supplier Message** mode. User types a message "@" — a mention dropdown surfaces Alevate users. User completes the message and submits — the message is logged with a "Supplier" label.
7. User toggles back to **Internal Note** mode and submits a private note — it appears with an "Internal" label, not visible in the "Supplier" filter.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

## Section 5 — Acceptance Criteria

### Layout and Navigation

- [ ] Split-screen layout renders with Document Viewer (left) and Invoice Workspace (right). Resizable handle allows width adjustment. Both panels scroll independently.
- [ ] "Back to Invoices" navigates to the Invoice List, restoring the user's previous filter and scroll position.
- [ ] Left/right pagination arrows navigate correctly through the current list order. Left arrow is disabled on the first invoice; right arrow is disabled on the last.
- [ ] Lock Status badge: "Unlocked" when no user is editing, "Locked by Me" when the current user is in edit mode, "Locked by [Full Name] — X min ago" when another user is editing.
- [ ] Collaboration indicator correctly shows the names of other users currently viewing the record.

### Status Summary and Action Bar

- [ ] Exception callout banner appears exactly when status is "Exception." It displays the exception type and the failed rule ID. It does not appear for any other status.
- [ ] Amounts Summary card: Net Amount, Tax, and Total Gross are correct. Variance amounts render in red with a trending-up icon. Due Date badge: Overdue (red), Due Soon (amber), On Track (green).
- [ ] Action bar buttons render contextually. "Post to ERP" is absent until the invoice is Approved. "Approve" and "Reject" are absent for statuses where those actions are not valid.
- [ ] Reject modal requires Rejection Reason (non-empty). "Confirm Rejection" is disabled until text is entered.
- [ ] Return to AP modal auto-identifies the target user and displays their name and role. Reason dropdown is required. Submitting without a reason keeps the Confirm button disabled.
- [ ] Delegate modal: DoA Check runs when a colleague is selected. If their limit is below the invoice amount, an alert is surfaced. "Valid until" date picker is present and required.

### Document Viewer Sync

- [ ] Clicking a workspace field with a bounding box highlights the corresponding region on the PDF in the Document Viewer. The highlight is visually distinct (coloured rectangle overlay).
- [ ] Clicking a different field moves the highlight to the new field's region.
- [ ] Clicking a field with no bounding box clears any existing highlight without showing an error.

### Line Items Tab

- [ ] All lines render with all 13 columns. Variance lines (price or quantity) show red highlighting on the affected cell(s). Hovering the red cell shows a tooltip with the specific variance amount and the rule that flagged it.
- [ ] "Non-PO" indicator appears on lines with no PO reference. Lines with a PO reference show the PO number.
- [ ] Inline editing (in Edit Mode) allows editing of non-locked fields. Saving an edit updates the cell immediately. GL Account and Cost Center support a searchable select input.

### Tax & Charges Tab

- [ ] Tax Details table renders one row per tax condition with Tax Code, Jurisdiction, Base Amount, and Tax Amount.
- [ ] Proration toggle distributes the charge amount across lines proportionally based on each line's net value percentage. Values update immediately on toggle activation. Deactivating the toggle clears the line-level proration amounts.

### Approvals Tab

- [ ] Approval chain renders all steps in the correct sequence. Each step shows approver name, role, status badge (Approved / Pending / Queued / Delegated), and SLA.
- [ ] Parallel paths render as a Y-shaped fork. Sync Gate node appears between parallel branches and the next sequential step.
- [ ] Clicking a line pill filters the approval display to the steps relevant to that line.
- [ ] Insert Approver dialog requires: Select User (non-empty), Position, Approval Type, SLA. Submitting inserts the step in the chain at the correct position.
- [ ] Approval Actions menu: all five items present (Add Approver, Restart Chain, Bypass, Put on Hold, Cancel). Each shows a confirmation prompt before executing.

### Audit Tab

- [ ] Three view toggles present: Invoice Journey, Status Timeline, Full Audit. Each renders a distinct and correct view.
- [ ] Status Timeline renders a bar chart with segments for each invoice state. SLA breach markers are visually distinct.
- [ ] Full Audit view shows every event (field change, status transition, approval, comment, ERP posting) with actor name, timestamp, old/new values, and reason where applicable.
- [ ] Audit Packet dialog shows content checkboxes and format selection. Generating triggers a download. All selected content types are included in the output file.

### Comments Tab

- [ ] Filter toggle (All / Internal / Supplier) correctly scopes visible comments.
- [ ] @mentions in the composer surface a user-picker dropdown. Mentioned users are highlighted in the submitted comment text.
- [ ] Submitting in "Internal Note" mode tags the comment "Internal." Submitting in "Supplier Message" mode tags it "Supplier." The "Internal" filter does not show Supplier-tagged comments and vice versa.
- [ ] Thumbs-up reaction toggles on/off per user click. Count increments on first click, decrements on second click.
- [ ] Threaded replies render indented under the parent comment.

---

## Section 6 — Out of Scope

- **Analyze button** — excluded under Rules Only processing mode.
- **AI Assisted and AI Agents mode-specific views** — activated by Global Settings → AI Processing Mode. Not applicable under Rules Only.
- AI extraction confidence indicators and field-level AI scoring.
- Invoice creation and manual data entry form — separate Epic.
- Automated OCR / capture pipeline configuration and monitoring.
- Supplier-facing invoice status portal view.
- Payment scheduling and ERP payment run integration.
- Mobile-optimised invoice workspace layout.

---

## Section 7 — UX Expectations & Interaction Notes

### Validation Rules

| Field / Action | Validation | Error Message |
|----------------|------------|---------------|
| Reject — Rejection Reason | Required, non-empty | "Confirm Rejection" button disabled until text is entered |
| Return to AP — Reason | Required — dropdown selection | "Confirm" button disabled until a reason is selected |
| Delegate — Colleague | Required | "Confirm" button disabled until a user is selected |
| Delegate — Valid Until | Required date in the future | Shows date validation error if a past date is entered |
| Add Approver — Select User | Required | "Add" button disabled until a user is selected |
| Proration | Requires at least one line item with a non-zero net value | If all lines have zero net, Proration toggle shows a tooltip: "Proration requires at least one line with a value greater than zero" |
| Comments — Supplier Message | Non-empty | Submit button disabled until at least one character is entered |

### Interaction Patterns

- **Split-screen resizing:** The resizable handle has a minimum width for each panel (neither panel can be collapsed to zero). A double-click on the handle resets to the default 50/50 split.
- **Document Viewer sync:** The bounding box highlight uses a coloured semi-transparent rectangle overlay on the PDF. It does not block reading the underlying text.
- **Edit Mode:** Entering Edit Mode locks the record immediately — no delay. Other users see the lock badge update in near-real time (polling or WebSocket). Leaving Edit Mode (cancelling or saving) releases the lock immediately.
- **Pipeline stepper on Summary tab:** The stepper is informational only — not interactive. Steps are represented as: completed (filled checkmark), active (current highlighted step), and pending (unfilled). Under Rules Only mode, the "Extraction" step always appears as completed (no AI confidence annotation on the step node).
- **Approval chain visualisation:** Each approver card uses the same dimensions regardless of approval status. Status badges are colour-coded: Approved (green), Pending (teal), Queued (grey), Delegated (amber). The visual line connecting steps is solid for completed paths and dashed for pending/queued paths.
- **Due Date badge logic:** Overdue = Due Date is in the past. Due Soon = Due Date is within 5 calendar days. On Track = Due Date is more than 5 days away. These thresholds should be confirmed with Mohan as an Open Question if they need to be configurable.
- **Amounts card variance indicator:** The `+$X vs PO` indicator appears only when the invoice amount differs from the matched PO amount. It does not appear on non-PO invoices or invoices with no PO match.

### Edge Cases & Empty States

- If the invoice has no line items, the Line Items tab shows: "No line items captured for this invoice."
- If the invoice has no tax conditions, the Tax Details table in the Tax & Charges tab shows: "No tax conditions applicable."
- If the invoice has no Other Charges, the Other Charges section shows: "No other charges recorded."
- If no approval chain has been triggered yet, the Approvals tab shows: "No approval chain has been initiated for this invoice yet."
- If the invoice has no comments, the Comments tab shows: "No comments yet. Add an internal note or send a message to the supplier."
- If the Document Viewer cannot load the PDF (e.g., attachment not found), it shows: "Document not available. The original invoice attachment could not be loaded." — the workspace panel remains fully functional.
- If no bounding box data is available for any field (e.g., manually created invoice), the Document Viewer renders the PDF without any highlight interaction — clicking workspace fields has no effect on the viewer.

---

## Section 8 — Integration & Dependency Notes

| Dependency | Nature | Impact on Feature | Owner |
|------------|--------|-------------------|-------|
| Invoice Processing Engine | Invoice status, field values, exception type, and failed rule are sourced from the processing engine | Exception callout, variance highlighting, and amounts card all depend on the processing engine populating these fields correctly | Engineering |
| Business Rules Engine | Validation failures, match results, and coding suggestions are driven by configured business rules | Under Rules Only mode, the rules engine is the sole source of exception and variance data — no AI fallback | Engineering |
| Workflow Engine | Approval chain configuration, step status, SLA tracking, and action execution (Approve, Reject, Delegate, Return to AP) all interact with the workflow engine | Action bar button availability and approval chain rendering depend on the workflow engine state | Engineering |
| Document Storage | Document Viewer requires access to the original invoice PDF or image | If the document storage service is unavailable, the Document Viewer cannot render the original file — the workspace panel must remain functional independently | Engineering |
| ERP Integration | "Post to ERP" action writes the approved invoice to the connected ERP system | Post to ERP depends on the ERP integration being configured and active for the invoice's entity | Engineering |
| Notification Service | "Remind Approvers," "Request Info," and "Return to AP" actions trigger notifications to the target users | These actions require a notification service (in-app and/or email) to deliver the communication | Engineering |

---

## Section 9 — Prototype Reference Log

| Version | Date | URL | What Changed | Approved by |
|---------|------|-----|-------------|-------------|
| v1.0 | May 28, 2026 | https://workspace.mohanrajasivaku.replit.app/invoices | Initial prototype — Invoice Detail split-screen layout with resizable handle, document viewer, collaboration/lock indicator, pagination navigation, Exception callout banner, Amounts Summary card with variance indicators and Due Date badge, contextual action bar (Approve, Reject, Request Info, Return to AP, Delegate, Post to ERP), seven workspace tabs (Summary with 7-step pipeline stepper, Details with full header and ERP posting preview, Line Items with variance highlighting and inline editing, Tax & Charges with Proration, Approvals with parallel paths and sync gates, Audit with Status Timeline Gantt and Audit Packet, Comments with Internal/Supplier modes and @mentions), field-to-document bounding box sync. Rules Only mode — Analyze button and AI Processing Mode views excluded. | Mohan |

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
