# Epic: Invoices — Detail View (Invoice Workspace)

---

## Document Information

| Attribute | Value |
|-----------|-------|
| Version | 1.0 |
| Last Updated | May 28, 2026 |
| Status | Draft |
| Owner | AP Automation Product Team |

---

## Linked PRD

JIRA/PRD/JIRA_PRD_Invoices_DetailView.md

## Linked Prototype

https://workspace.mohanrajasivaku.replit.app/invoices

---

## Scope Note

This Epic covers the Invoice Detail page under **Rules Only** processing mode (configured in Settings → Global Settings → AI Processing Mode). The following are explicitly out of scope: AI Assisted and AI Agents mode-specific views, and the Analyze button.

---

## Section 1: Feature Overview

The Invoice Detail page is the primary invoice processing workspace in Alevate AP. It is used by AP Specialists, AP Managers, Approvers, and Finance Controllers to review, validate, code, approve, reject, and audit individual invoices. The page presents a split-screen layout — a live document viewer on the left and a structured data workspace on the right — giving the processor simultaneous access to the original invoice image and all captured, validated, and workflow-managed data fields. Under Rules Only mode, all field validation, matching, coding, and exception identification is driven by configured business rules — with no AI-assisted extraction signals on this surface.

---

## Section 2: Business Scenario

Today, invoice processors work across two or more screens: the scanned document in one window and the ERP data-entry form in another. There is no connection between the two — a processor must visually locate data on the PDF, re-type it into the ERP, and mentally reconcile any differences. Approval chains are tracked by email, exceptions are communicated by phone or ticket, and there is no audit trail capturing who changed what and why.

With the Invoice Detail page, the processor has the original document and the captured data side by side in a single browser tab. Clicking a field in the workspace highlights the corresponding region on the document. Exceptions flagged by business rules surface as inline alerts with the specific rule that failed. The approval chain is visualised step-by-step with real-time status, SLA tracking, and the ability to insert ad-hoc approvers. Every state change — field edits, approvals, rejections, comments, and ERP postings — is recorded in an immutable audit trail.

---

## Section 3: Key Requirements / Flows

### Page Layout

1. The Invoice Detail page shall use a resizable split-screen layout. The **left panel** displays the Document Viewer (PDF or image of the original invoice). The **right panel** is the scrollable Invoice Workspace containing the header, action bar, and tab-based data sections. A draggable vertical handle shall allow the user to adjust the panel width ratio.
2. The page header shall display: a Back to Invoices navigation link, the Invoice Number and Supplier Name as the page title, a live collaboration indicator (showing other users currently viewing or editing the record), a Lock Status badge (Unlocked / Locked by Me / Locked by Other), and left/right pagination arrows to navigate to the previous or next invoice in the current list.

---

### Status Summary and Action Bar

3. The workspace header shall display the invoice's primary Status badge. When status is Exception, an alert callout banner shall appear showing the exception type (e.g., "Price Variance Exception") and the specific rule that failed (e.g., "Rule VAR-001 failed").
4. An Amounts Summary card shall display: Net Amount, Tax, Total Gross Amount, and Due Date. Variance amounts (e.g., "+$800 vs PO") shall be shown in red with a trending indicator. The Due Date shall carry a colour-coded badge: **Overdue** (red), **Due Soon** (amber), **On Track** (green).
5. The primary action bar shall contain the following buttons, displayed contextually based on the invoice's current status:
   - **Approve** — marks the invoice as approved at the current workflow step.
   - **Reject** — opens the Reject modal (requires a rejection reason).
   - **Request Info** — opens the Request Info modal (target: Supplier or Internal; includes a message field).
   - **Return to AP** — opens the Return to AP modal (auto-identifies the target user; requires reason dropdown and optional notes).
   - **Delegate** — opens the Delegate modal (search colleagues, set valid-until date; includes DoA limit check).
   - **Post to ERP** — available only after invoice is Approved; initiates ERP posting.

---

### Document Viewer

6. The Document Viewer shall render the original invoice PDF or image in the left panel.
7. Clicking a field in the workspace (e.g., Invoice Number, Supplier Name) shall highlight the corresponding bounding box on the document in the viewer — creating a visual sync between workspace field and document region.

---

### Summary Tab (Default)

8. The Summary tab shall be the default active tab on page load and shall display:
   - **Pipeline Progress stepper:** A visual journey indicator with steps: Received → Extraction → Validation → Matching → Coding → Auto-Approval → Workflow. Each step shows its completion state.
   - **Invoice Details card:** A subset of header fields (Invoice Number, Date, Source, PO Number, Payment Terms, Assignee) with a "View All" link that navigates to the Details tab.
   - **Line Items preview:** The first 5 invoice lines in a compact table showing Line #, Description, Quantity, Amount, and Status.
   - **Tax Summary preview:** A compact table showing Tax Description, Rate, and Amount.
   - **Other Charges preview:** A compact table showing Shipping, Handling, and Miscellaneous charges.

---

### Details Tab

9. The Details tab shall display all invoice header fields in full, organised into three sections: **Invoice Details**, **Supplier Info**, and **ERP Posting Preview**.
10. Fields displayed in the Details tab:
    - **Invoice Details:** Invoice Type (dropdown), Source, Invoice Date, Received Date, Posting Date, Due Date, Currency, Payment Terms, Assignee, PO Number, Contract Reference.
    - **Supplier Info:** Supplier ID (with copy button), Supplier Name.
    - **ERP Posting Preview:** Fiscal Year, Fiscal Period, Baseline Date, Document Type, Company Code, Entity Name.
11. Fields editable in Edit Mode are those not sourced from the ERP (non-locked fields). ERP-sourced fields display a lock icon and are read-only.
12. Clicking the Invoice Number or Supplier ID copy icon shall copy the value to clipboard.

---

### Line Items Tab

13. The Line Items tab shall display all invoice line items in a comprehensive table with the following columns: Line #, Type, PO Reference, Description, Quantity, UOM, Unit Price, Net Amount, Tax Code, Tax Amount, GL Account, Cost Center, Project / WBS.
14. Lines with price or quantity variances versus the matched PO shall be highlighted in red. Hovering the highlighted field shall surface a tooltip explaining the specific variance (e.g., "Unit price $12.50 vs PO $11.75 — Rule VAR-001").
15. Lines not linked to a PO shall display a "Non-PO" indicator.
16. Editable line fields shall support inline editing.

---

### Tax & Charges Tab

17. The Tax & Charges tab shall display:
    - **Tax Details table:** Tax Code, Tax Jurisdiction, Base Amount, Tax Amount — one row per tax condition.
    - **Other Charges section:** A list of additional charges with Charge Type, GL Account, Cost Center assignment, and a Proration toggle.
18. The Proration toggle shall distribute the Other Charges amount (e.g., Freight) across line items proportionally based on each line's net value as a percentage of the invoice net total.

---

### Approvals Tab

19. The Approvals tab shall display the full approval chain as a visual step-by-step sequence. Each step shows: step number / level, approver avatar + name + role, approval status badge (Approved / Pending / Queued / Delegated), and SLA (e.g., "SLA: 24h").
20. The approval chain shall support visualisation of parallel approval paths (Y-shaped fork) and Sync Gates (waiting for all parallel branches to complete before the chain proceeds).
21. Clicking a line pill (e.g., "#10") on an approval step shall filter the approval view to show the approval context for that line.
22. An **Insert Approver** button shall be available at each step position, opening the Add Approver dialog (fields: Select User, Position, Approval Type, SLA).
23. An Approval Actions menu shall provide: Add Approver, Restart Chain, Bypass, Put on Hold, Cancel.

---

### Audit Tab

24. The Audit tab shall provide three view modes selectable via a toggle: **Invoice Journey**, **Status Timeline**, **Full Audit**.
25. The **Status Timeline** view shall render a Gantt-style bar chart showing time spent in each invoice state (Automated processing, Exception, Approval), with SLA breach markers visually indicated.
26. An **Audit Packet** button shall open a dialog allowing the user to select content (Original Document, Field History, Rule Results, Workflow History, Comments) and format (PDF or ZIP), then download the packet.

---

### Comments Tab

27. The Comments tab shall display threaded comments with the following features: filter toggle (All / Internal / Supplier), support for @mentions and emoji-free reactions (thumbs up), and threaded replies.
28. The comment composer shall support two modes: **Internal Note** (private, visible only to Alevate users) and **Supplier Message** (visible to the supplier via the portal). The mode is toggled before submitting.

---

### Field Locking (Collaboration)

29. When a user enters Edit Mode, the invoice shall be locked. Other users viewing the same invoice shall see a "Locked by [Name]" status badge with the elapsed time since locking. Locked invoices remain viewable but not editable by other users.

---

## Section 4: Acceptance Criteria

### Layout and Navigation

1. The split-screen layout renders with the Document Viewer on the left and the Invoice Workspace on the right. The draggable handle allows resizing. Both panels remain scrollable independently.
2. The Back button navigates to the Invoice List preserving the user's previous filter and scroll state.
3. Pagination arrows navigate to the previous and next invoice in the current list order. Arrows are disabled at the first and last invoice respectively.
4. The Lock Status badge correctly shows: "Unlocked" when no one is editing, "Locked by Me" when the current user is in edit mode, "Locked by [Name] — X min ago" when another user is editing.

### Status Summary and Action Bar

5. The Exception callout banner appears exactly when the invoice status is "Exception." It displays the exception type label and the specific failed rule identifier. The banner does not appear for any other status.
6. The Amounts Summary card correctly shows Net Amount, Tax, and Total Gross Amount. Variance amounts render in red with a trending indicator. Due Date badge: red for Overdue, amber for Due Soon, green for On Track.
7. Action bar buttons render contextually — "Post to ERP" is absent until the invoice is in Approved status. Approve and Reject are absent for statuses where those actions are not valid (e.g., already Approved).

### Document Viewer Sync

8. Clicking a workspace field (Invoice Number, Supplier Name, or other captured fields) highlights the corresponding bounding box on the PDF in the Document Viewer. Clicking a different field moves the highlight. Clicking a field with no corresponding bounding box does not highlight anything.

### Summary Tab

9. The Pipeline Progress stepper shows all 7 steps. Completed steps are visually distinguished from pending steps. The current active step is highlighted.
10. The Line Items preview shows the first 5 lines only with columns: Line #, Description, Qty, Amount, Status. A "View All" link (or the Line Items tab) reveals the full list.
11. Tax Summary preview and Other Charges preview render with correct values. Where no tax or other charges exist, the respective preview section shows "None."

### Details Tab

12. All fields in the three sections (Invoice Details, Supplier Info, ERP Posting Preview) render with correct values. ERP-sourced fields display a lock icon and are non-editable. Non-locked fields become editable inputs in Edit Mode.
13. Invoice Number and Supplier ID copy buttons copy to clipboard and show a brief "Copied" tooltip.

### Line Items Tab

14. All invoice lines render with all 13 columns. Variance lines render with red highlighting on the affected field(s). Hovering the highlighted field shows a tooltip with the specific variance detail and rule reference.
15. "Non-PO" indicator appears on lines not linked to a PO number. Lines linked to a PO show the PO reference.
16. Inline editing is available on editable line fields in Edit Mode. Saving an edit updates the line value immediately.

### Tax & Charges Tab

17. Tax Details table shows one row per tax condition with Tax Code, Jurisdiction, Base Amount, and Tax Amount.
18. Proration toggle correctly distributes the charge amount across lines in proportion to each line's net value as a percentage of the total invoice net value. Proration values update immediately when the toggle is activated.

### Approvals Tab

19. The approval chain renders all steps in the correct sequence with the correct status badge per approver.
20. Parallel approval paths render as a Y-shaped fork. The Sync Gate indicator appears between parallel steps and the next sequential step.
21. Clicking a line pill filters the approval display to show only the steps relevant to that line.
22. Insert Approver button opens the Add Approver dialog. Required fields: Select User (cannot be empty), Position (before/after which step), Approval Type, SLA. Submitting inserts the approver into the chain at the specified position.
23. Approval Actions menu items (Add Approver, Restart Chain, Bypass, Put on Hold, Cancel) are all present. Each action shows a confirmation prompt before executing.

### Audit Tab

24. Three view mode toggles are present: Invoice Journey, Status Timeline, Full Audit. Each renders a distinct view.
25. Status Timeline renders a bar chart with time in each state. SLA breach markers are visually distinct (e.g., red line or icon).
26. Audit Packet dialog shows content checkboxes and format selection. Confirming triggers a download. All selected content types are included in the downloaded file.

### Comments Tab

27. Filter toggle (All / Internal / Supplier) correctly scopes visible comments to the selected type.
28. @mention in the composer surfaces a user-picker dropdown. Mentioned users are highlighted in the submitted comment.
29. "Internal Note" mode renders the submitted comment with an "Internal" label. "Supplier Message" mode renders with a "Supplier" label. The composer toggle switches between modes before submission.
30. Thumbs-up reaction can be added to any comment. The reaction count increments on click and decrements if the same user clicks again (toggle).

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | May 28, 2026 | Product Team | Initial Epic — Invoice Detail split-screen layout (resizable document viewer + workspace panel), collaboration/lock indicator with multi-user awareness, pagination navigation, Exception callout banner, Amounts Summary card with variance indicators and due date badge, contextual action bar (Approve, Reject, Request Info, Return to AP, Delegate, Post to ERP), seven workspace tabs (Summary with pipeline stepper, Details with full header fields and ERP posting preview, Line Items with variance highlighting and inline editing, Tax & Charges with proration, Approvals with parallel paths and sync gates, Audit with Status Timeline Gantt and Audit Packet, Comments with Internal/Supplier mode and @mentions), field-to-document sync via bounding box highlight, field locking in Edit Mode. Scoped to Rules Only processing mode — Analyze button and AI Processing Mode views excluded. |

---

> **Out of scope for this Epic:** Analyze button — excluded under Rules Only scope. AI Assisted and AI Agents mode-specific views and processing indicators (activated by Global Settings → AI Processing Mode). Invoice creation and manual data entry form. Automated OCR / extraction pipeline configuration. Supplier-facing invoice status portal view. Payment scheduling and ERP payment run integration.
