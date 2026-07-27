# Epic: Invoices — Detail View (Invoice Workspace)

---

## Document Information

| Attribute | Value |
|-----------|-------|
| Version | 1.1 |
| Last Updated | July 27, 2026 |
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

**The following tabs are also out of scope for this Epic and are covered by separate Epics:**
- **Attachments tab** — covered by JIRA_EPIC_Invoices_Attachments.md (planned)
- **Supplier Contacts tab** — covered by JIRA_EPIC_Invoices_SupplierContacts.md (planned)
- **Comments tab** — covered by JIRA_EPIC_Invoices_Comments.md (current approved version: v1.3)

---

## Section 1: Feature Overview

The Invoice Detail page is the primary invoice processing workspace in Alevate AP. It is used by AP Specialists, AP Managers, Approvers, and Finance Controllers to review, validate, code, approve, reject, and audit individual invoices. The page presents a split-screen layout — a live document viewer on the left and a structured data workspace on the right — giving the processor simultaneous access to the original invoice image and all captured, validated, and workflow-managed data fields.

The workspace organises data into ten tabs: **Summary**, **Document Details**, **Line Items**, **Tax Summary**, **Other Charges**, **Attachments**, **Supplier Contacts**, **Approvals**, **Comments**, and **Audit Trail**. A collapsible intelligence sidebar on the right edge of the workspace displays AI Analysis or Rules Applied output alongside a Quick Actions panel. Under Rules Only mode, all field validation, matching, coding, and exception identification is driven by configured business rules — with no AI-assisted extraction signals on this surface.

---

## Section 2: Business Scenario

Today, invoice processors work across two or more screens: the scanned document in one window and the ERP data-entry form in another. There is no connection between the two — a processor must visually locate data on the PDF, re-type it into the ERP, and mentally reconcile any differences. Approval chains are tracked by email, exceptions are communicated by phone or ticket, and there is no audit trail capturing who changed what and why.

With the Invoice Detail page, the processor has the original document and the captured data side by side in a single browser tab. Clicking a field in the workspace highlights the corresponding region on the document. Exceptions flagged by business rules surface as inline alerts with the specific rule that failed. The approval chain is visualised step-by-step with real-time status, SLA tracking, and the ability to insert ad-hoc approvers. Every state change — field edits, approvals, rejections, comments, and ERP postings — is recorded in an immutable audit trail.

---

## Section 3: Key Requirements / Flows

### Page Layout

1. The Invoice Detail page shall use a split-screen layout. The **left panel** displays the Document Viewer (PDF or image of the original invoice). The **right panel** is the scrollable Invoice Workspace containing the header, tab navigation, and tab content. The Document Viewer panel is shown or hidden via a **"View source document / Hide source document"** toggle button in the page header; there is no draggable resizing handle. A **collapsible intelligence sidebar** may also be shown at the right edge of the workspace, rendering either "Rules Applied" (Rules Only mode) or "AI Analysis" (AI-Assisted / AI Agents mode) content alongside a Quick Actions panel.

2. The page header shall consist of two bars:
   - **Main header bar:** Back to Invoice List button (left); invoice number, status badge, exception type badge (when applicable), and priority badge (Express / Urgent, when applicable) followed by supplier name, supplier ID (with copy button), total gross amount, and due date with overdue indicator (centre-left); left/right pagination arrows with position counter (e.g., "3 of 47") in the absolute centre; and on the right: a "View source document" toggle button, an **Analyze** button, and an **Export** dropdown (items: Export Document PDF, Export Line Items CSV, Export Audit Trail CSV, Generate Audit Packet).
   - **Collaboration bar (shown when applicable):** Live viewer avatars showing all users currently viewing or acting on the document (tooltip: name, action, time since), and a **Lock Status indicator** with contextual action buttons (see Req 29).

---

### Status Summary and Action Bar

3. The invoice status badge is displayed in the main header bar adjacent to the invoice number. When the invoice status is "Exception," an exception type badge is displayed beside the status badge (e.g., "Price Variance"). This badge also serves as a shortcut to the relevant exception detail.

4. An **Amounts Summary card** is displayed as the first element of the **Summary tab** (not the header bar). It is a four-cell grid showing: Net Amount, Tax, Total Gross Amount, and Due Date. Variance amounts (e.g., "+$800 vs PO") shall appear below the Total Gross cell in red with a trending indicator. The Due Date cell shall carry a colour-coded badge: **Overdue** (red), **Due Soon** (amber), **On Track** (green).

5. A **secondary contextual action bar** shall appear between the main header bar and the tab navigation when workflow actions are available for the current user. It shall display the following buttons, contextually based on invoice status and the user's role:
   - **Return to AP** — opens the Return to AP modal (requires a reason category and optional notes).
   - **Delegate** — opens the Delegate modal (search colleagues, set valid-until date; includes DoA limit check).
   - **Request Info** — opens the Request Info modal (target: Supplier or Internal; includes a message field).
   - **Reject** — opens the Reject modal (requires a free-text rejection reason; action is irreversible).
   - **Approve** — marks the invoice as approved at the current workflow step.

---

### Document Viewer

6. The Document Viewer shall render the original invoice PDF or image in the left panel when the "View source document" toggle is active.

7. Clicking a field in the workspace (e.g., Invoice Number, Supplier Name) shall highlight the corresponding bounding box on the document in the viewer — creating a visual sync between workspace field and document region.

---

### Summary Tab (Default)

8. The Summary tab shall be the default active tab on page load and shall display the following sections, in order:

   - **Amounts Summary card:** A four-cell grid showing Net Amount, Tax, Total Gross Amount, and Due Date (with variance indicator and due date badge, as described in Req 4).

   - **Document Pipeline Progress stepper:** A visual journey indicator showing the processing stages for this invoice. Steps vary by processing mode:
     - **Rules Only mode:** Validation → Matching → Coding → Variance → Auto-Approval → Approval Routing (6 steps)
     - **AI-Assisted mode:** Capture → Cleanse → Enrich → Screen → Tax Check → Match → Code → Validate → Resolve → Approve → Post to ERP (11 steps)
     Each step shows its completion state (completed, current/exception, pending). Clicking a completed or exception step navigates to the Audit Trail tab.

   - **Document Details card:** A subset of header fields — Document Number, Document Date, Source, PO Number, Payment Terms, Case Owner — with a "View All" link that navigates to the Document Details tab.

   - **Line Items preview:** The first 3 invoice lines in a compact table showing Line #, Description, Qty, Amount, and Status. A "View All" link navigates to the Line Items tab.

   - **Tax Summary preview:** A compact table showing Tax Code, Rate, and Amount.

   - **Other Charges preview:** A compact table showing charge name and amount (e.g., Shipping, Handling, Miscellaneous).

   The **right intelligence sidebar**, when visible, displays the "Rules Applied" or "AI Analysis" panel (listing rules evaluated or AI findings) and a **Quick Actions panel** with navigation shortcuts: comment count (→ Comments tab), attachment count (→ Attachments tab), audit event count (→ Audit Trail tab), and current approval step (→ Approvals tab).

---

### Document Details Tab

9. The **Document Details** tab (prototype tab label: "Document Details") shall display all invoice header fields in full, organised into two sections: **Document Details** and **ERP Posting Preview**.

10. Fields displayed in the Document Details tab:

    - **Document Details section** (editable fields enter Edit Mode per the Edit / Save / Cancel control at section header level):
      - Invoice Type (editable dropdown), Source (read-only), Invoice Date (editable), Received Date (editable), Posting Date (editable), Due Date (editable), Payment Terms (editable), Currency (read-only), Case Owner (editable, formerly "Assignee"), PO Number (editable, linkable), Contract Reference (editable), Supplier ID (read-only, copyable), Supplier Name (read-only), Document Type (read-only), Company Code (read-only), Entity Name (read-only), Internal Reference (read-only, copyable), Supplier Invoice Number (read-only).

    - **ERP Posting Preview section** (all fields read-only; section carries a "Read Only" badge):
      - Document Type, Company Code, Posting Date, Fiscal Year, Fiscal Period, Baseline Date, Reference (= Invoice Number), Currency, Supplier Account (= Supplier ID), Payment Method.

11. Fields editable in Edit Mode are those not sourced from the ERP (non-locked fields). ERP-sourced fields are read-only. Each editable section has independent **Edit / Save / Cancel** controls; entering edit mode for one section does not affect others.

12. Clicking the Invoice Number or Supplier ID copy icon shall copy the value to clipboard and show a brief "Copied" tooltip.

---

### Line Items Tab

13. The Line Items tab shall display all invoice line items in a comprehensive table with the following columns: (drag handle — edit mode only), Line #, Type, Description, Quantity, UOM, Unit Price, Amount, GL Account, Cost Center, PO Ref, Status (view mode only).

14. Lines with price or quantity variances versus the matched PO shall be highlighted in red. Hovering the highlighted field shall surface a tooltip explaining the specific variance (e.g., "Unit price $12.50 vs PO $11.75 — Rule VAR-001").

15. Lines not linked to a PO shall display a "Non-PO" indicator. A filter bar above the table allows filtering to: **All**, **PO Lines**, or **Non-PO** lines.

16. Editable line fields shall support inline editing. In Edit Mode, an **Add Line** button shall allow inserting new line rows. Line items may also be imported in bulk via XLSX upload.

17. Lines with split GL / Cost Center allocations shall display an expandable sub-row showing the allocation breakdown with columns: GL Account, Cost Center, Project, %, and Amount.

18. A totals section shall appear below the line items table summarising the total line amount and any variance.

---

### Tax Summary Tab

19. The **Tax Summary** tab shall display a table with one row per tax condition and the following columns: **Tax Code**, **Description**, **Jurisdiction**, **Rate %**, **Base Amount**, **Tax Amount**.

20. A **Total Tax** footer shall appear below the table showing the sum of all Tax Amount values.

21. Tax lines shall be editable in Edit Mode (Description, Rate %, and Base Amount are editable; Tax Amount is auto-calculated as Base Amount × Rate %).

---

### Other Charges Tab

22. The **Other Charges** tab shall display a separate list of non-line-item charges with the following columns: **Charge Type** (dropdown), **Description**, **GL Account**, **Cost Center**, **Tax Code**, **Amount**.

23. Charges where Cost Center allocation is distributed proportionally across invoice lines shall display a **"Prorated"** badge in the Cost Center column. Hovering the Prorated badge shall show a tooltip with the allocation breakdown (line number, description, allocated amount).

24. In Edit Mode, charges are editable inline. A **+ Add** button allows adding new charge rows. Charges may also be deleted.

25. The proration behaviour (Req 23) distributes a charge's amount across line items proportionally based on each line's amount as a percentage of the invoice net total.

---

### Approvals Tab

26. The Approvals tab shall display the full approval chain as a visual step-by-step sequence. Each step shows: step number / level, approver avatar + name + role, approval status badge (Approved / Pending / Queued / Skipped / Delegated / Rejected), and SLA (e.g., "SLA: 24h").

27. The approval chain shall support visualisation of parallel approval paths (Y-shaped fork) and **Sync Gates** (a visual gate that holds the chain until all parallel branches complete before proceeding to the next sequential step).

28. Clicking a line pill (e.g., "#10") on an approval step shall filter the approval view to show the approval context for that line.

29. An **Add Approver** option shall be accessible from the Approval Actions menu at each step position, opening the Add Approver dialog (fields: Select User, Position, Approval Type, SLA).

30. The **Approval Actions** menu shall provide: Add Approver, Restart Approval Chain, Bypass Remaining Approvals, Put on Hold, Resume, Cancel Approval. Each destructive action (Bypass, Restart, Cancel) shall show a confirmation prompt before executing.

---

### Audit Trail Tab

31. The Audit Trail tab shall provide three view modes selectable via a toggle: **Document Journey**, **Status Timeline**, **Full Audit**.

32. The **Status Timeline** view shall render a Gantt-style bar chart showing time spent in each invoice state (Automated processing, Exception, Approval), with SLA breach markers visually indicated.

33. An **Audit Packet** option (accessed via the **Export** dropdown in the main page header — "Generate Audit Packet") shall open a dialog allowing the user to select content (Original Document, Field History, Rule Results, Workflow History, Comments) and format (PDF or ZIP), then download the packet.

---

### Comments Tab — Out of Scope

The **Comments tab** is covered by a separate Epic: **JIRA_EPIC_Invoices_Comments.md** (current approved version: v1.3). Requirements and acceptance criteria for this tab are defined in that document. All requirements and acceptance criteria for Comments that appeared in v1.0 of this Epic (former Reqs 27–28 and ACs 27–30) are superseded by the Comments Epic and are removed from this document.

---

### Field Locking (Collaboration)

34. Document locking is a **document-level collaboration state** that is independent of any Edit Mode action. The lock state is displayed in the collaboration bar beneath the main header and reflects whether the document is available for action by the current user.

    Three lock states are possible:

    - **Unlocked / Available for action:** A grey lock icon with the label "Available for action." Any user may take workflow actions or enter edit mode.

    - **Locked by Me:** A primary-colour lock icon with the label "You have this document locked." A **Release Lock** button allows the current user to release the lock, making the document available to others.

    - **Locked by Other:** An amber lock icon with the label "[FirstName] is reviewing · locked Xm ago."
      - If the lock is **15 minutes old or less:** a **"Request Access"** button sends a notification to the lock holder requesting they release the lock.
      - If the lock is **more than 15 minutes old:** an additional "Lock may be inactive" label appears, and a **"Take Over Lock"** button replaces "Request Access," allowing the current user to forcibly acquire the lock.

35. When the document is locked by another user, the following actions are blocked for all other users: field edits, workflow actions (Approve, Reject, Request Info, Return to AP, Delegate), and attachment changes. The document remains fully viewable regardless of lock state.

---

## Section 4: Acceptance Criteria

### Layout and Navigation

1. Toggling "View source document" shows the Document Viewer panel; toggling "Hide source document" hides it. The workspace panel always remains scrollable regardless of viewer state.
2. The Back button navigates to the Invoice List preserving the user's previous filter and scroll state.
3. Pagination arrows navigate to the previous and next invoice in the current list order. Arrows are disabled at the first and last invoice respectively. A position counter (e.g., "3 of 47") is shown between the arrows.
4. The Collaboration bar shows live viewer avatars when other users are viewing or acting on the document. Hovering an avatar shows that user's name, action, and time since they arrived.

### Lock Status

5. The lock status indicator correctly shows: "Available for action" when no one holds the lock; "You have this document locked" when the current user holds the lock (with Release Lock button); "[FirstName] is reviewing · locked Xm ago" when another user holds the lock (with Request Access or Take Over Lock depending on elapsed time).
6. When locked by another user, all edit controls and workflow action buttons are disabled. The document remains viewable.
7. "Release Lock" returns the lock state to Unlocked. "Take Over Lock" transfers the lock to the current user and shows "Locked by Me" state.

### Status Summary and Action Bar

8. The exception type badge appears in the main header bar beside the Status badge exactly when the invoice status is "Exception." The badge does not appear for any other status.
9. The contextual action bar renders only the actions valid for the current invoice status and user role. "Approve" is absent when the invoice is already approved. "Reject" is absent when the invoice is already rejected or in a non-rejectable state.

### Amounts Summary Card

10. The Amounts Summary card in the Summary tab correctly shows Net Amount, Tax, and Total Gross Amount in the correct currency. A variance amount renders in red with a trending indicator when total gross exceeds the matched PO amount. Due Date badge: red for Overdue, amber for Due Soon, green for On Track.

### Document Viewer Sync

11. Clicking a workspace field (Invoice Number, Supplier Name, or other captured fields) highlights the corresponding bounding box on the PDF in the Document Viewer. Clicking a different field moves the highlight. Clicking a field with no corresponding bounding box does not highlight anything.

### Summary Tab

12. The Document Pipeline Progress stepper shows the correct steps for the active processing mode (6 steps for Rules Only; 11 steps for AI-Assisted). Completed steps are visually distinguished from pending steps. The current active step is highlighted. Clicking a completed or exception step navigates to the Audit Trail tab.
13. The Document Details card on the Summary tab shows Document Number, Document Date, Source, PO Number, Payment Terms, and Case Owner with correct values.
14. The Line Items preview shows the first 3 lines only with columns: Line #, Description, Qty, Amount, Status. A "View All" link navigates to the Line Items tab.
15. Tax Summary preview and Other Charges preview render with correct values. Where no tax or other charges exist, the respective preview section shows "None."

### Document Details Tab

16. All fields in both sections (Document Details and ERP Posting Preview) render with correct values.
17. ERP Posting Preview fields are non-editable and the section carries a "Read Only" badge.
18. Non-ERP-sourced fields in the Document Details section become editable inputs when Edit Mode is active for that section. Saving updates the field values.
19. Invoice Number and Supplier ID copy buttons copy to clipboard and show a brief "Copied" tooltip.

### Line Items Tab

20. All invoice lines render with the correct columns: (drag handle — edit mode only), Line #, Type, Description, Qty, UOM, Unit Price, Amount, GL Account, Cost Center, PO Ref, Status. Variance lines render with red highlighting on the affected field(s). Hovering shows the variance detail and rule reference.
21. "Non-PO" indicator appears on lines not linked to a PO number. The PO Lines / Non-PO / All filter correctly scopes the displayed rows.
22. Inline editing is available on editable line fields in Edit Mode. The Add Line button inserts a new blank row. XLSX import replaces line item data with the imported values (with confirmation prompt).
23. Lines with split GL / Cost Center allocations display an expandable sub-row on expand showing GL Account, Cost Center, Project, Percentage, and Amount columns.

### Tax Summary Tab

24. The Tax Summary table shows one row per tax condition with columns: Tax Code, Description, Jurisdiction, Rate %, Base Amount, Tax Amount. The Total Tax footer shows the correct sum.
25. In Edit Mode, Description, Rate %, and Base Amount are editable inputs. Tax Amount is auto-calculated and read-only. Saving updates values.

### Other Charges Tab

26. The Other Charges table shows the correct columns: Charge Type, Description, GL Account, Cost Center, Tax Code, Amount.
27. Charges with proration enabled display a "Prorated" badge in the Cost Center column. Hovering the badge shows the per-line allocation breakdown.
28. In Edit Mode, all charge fields are editable. The Add button inserts a new inline charge row. The delete button removes a charge after confirmation. Saving persists all changes.

### Approvals Tab

29. The approval chain renders all steps in the correct sequence with the correct status badge per approver (Approved, Pending, Queued, Skipped, Delegated, Rejected).
30. Parallel approval paths render as a Y-shaped fork. The Sync Gate indicator appears between parallel steps and the next sequential step.
31. Clicking a line pill filters the approval display to show only the steps relevant to that line.
32. The Approval Actions menu shows: Add Approver, Restart Approval Chain, Bypass Remaining Approvals, Put on Hold, Resume, Cancel Approval. Each destructive action (Bypass, Restart, Cancel) shows a confirmation prompt before executing.
33. The Add Approver dialog requires: Select User (cannot be empty), Position (before/after which step), Approval Type, SLA. Submitting inserts the approver into the chain at the specified position.

### Audit Trail Tab

34. Three view mode toggles are present: Document Journey, Status Timeline, Full Audit. Each renders a distinct view.
35. Status Timeline renders a bar chart with time in each state. SLA breach markers are visually distinct.
36. The Generate Audit Packet option (in the Export dropdown) opens a dialog with content checkboxes (Original Document, Field History, Rule Results, Workflow History, Comments) and format selection (PDF or ZIP). Confirming triggers a download containing all selected content types.

### Comments Tab — Out of Scope

Acceptance criteria for the Comments tab are defined in **JIRA_EPIC_Invoices_Comments.md**. No ACs are defined in this document for the Comments tab.

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | May 28, 2026 | Product Team | Initial Epic — Invoice Detail split-screen layout (resizable document viewer + workspace panel), collaboration/lock indicator with multi-user awareness, pagination navigation, Exception callout banner, Amounts Summary card with variance indicators and due date badge, contextual action bar (Approve, Reject, Request Info, Return to AP, Delegate, Post to ERP), seven workspace tabs (Summary with pipeline stepper, Details with full header fields and ERP posting preview, Line Items with variance highlighting and inline editing, Tax & Charges with proration, Approvals with parallel paths and sync gates, Audit with Status Timeline Gantt and Audit Packet, Comments with Internal/Supplier mode and @mentions), field-to-document sync via bounding box highlight, field locking in Edit Mode. Scoped to Rules Only processing mode — Analyze button and AI Processing Mode views excluded. |
| 1.1 | July 27, 2026 | Product Team | Audit against live prototype — corrected throughout. Key changes: (1) Document viewer is toggle-shown (no draggable handle); added collapsible right intelligence sidebar. (2) Page header restructured into main bar (invoice meta + pagination + View Source Document / Analyze / Export) and collaboration bar (live viewer avatars + lock status). (3) Exception badge moves to header; Amounts Summary card and Pipeline Progress stepper confirmed as Summary tab elements, not action bar. (4) Contextual action bar buttons corrected to: Return to AP, Delegate, Request Info, Reject, Approve. (5) Tab names corrected: "Details" → "Document Details"; "Tax & Charges" split into two separate tabs — "Tax Summary" and "Other Charges"; "Audit" → "Audit Trail". (6) Total tab count updated from 7 to 10 (added: Other Charges, Attachments, Supplier Contacts, Comments). (7) Document Details tab sections corrected — two sections (Document Details + ERP Posting Preview); Supplier Info merged into Document Details section; ERP Posting Preview fields updated to include Reference, Currency, Supplier Account, Payment Method. (8) Summary tab pipeline steps corrected per processing mode; "Invoice Details" card renamed "Document Details" card; "Case Owner" replaces "Assignee"; line items preview reduced from 5 to 3. (9) Line Items columns corrected (removed Tax Amount column; added Type, drag handle, Status; renamed Net Amount → Amount; PO Ref as column). Added split allocation sub-rows, PO/Non-PO filter, Add Line, XLSX import. (10) Tax Summary tab columns corrected to include Description and Jurisdiction. (11) Other Charges tab columns corrected to include Tax Code; proration surfaced as badge + tooltip (not a toggle). (12) Approval Actions menu updated: added Resume. (13) Audit mode "Invoice Journey" renamed "Document Journey." (14) Audit Packet moved to Export dropdown (not dedicated Audit tab button). (15) Field locking rewritten — three independent lock states (Unlocked, Locked by Me, Locked by Other) not tied to Edit Mode; Request Access / Take Over Lock behaviour documented. (16) Comments tab removed from requirements and ACs — marked Out of Scope; deferred to JIRA_EPIC_Invoices_Comments.md v1.3. (17) Attachments and Supplier Contacts tabs added to out-of-scope note. |

---

> **Out of scope for this Epic:** Analyze button — excluded under Rules Only scope. AI Assisted and AI Agents mode-specific views and processing indicators (activated by Global Settings → AI Processing Mode). Invoice creation and manual data entry form. Automated OCR / extraction pipeline configuration. Supplier-facing invoice status portal view. Payment scheduling and ERP payment run integration. **Attachments tab** (separate Epic). **Supplier Contacts tab** (separate Epic). **Comments tab** — covered by JIRA_EPIC_Invoices_Comments.md.
