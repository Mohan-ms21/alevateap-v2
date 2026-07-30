# Epic: Invoices — Detail View (Invoice Workspace)

---

## Document Information

| Attribute | Value |
|-----------|-------|
| Version | 1.3 |
| Last Updated | July 30, 2026 |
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

**Tab scope boundary:**

| Tab | Status |
|-----|--------|
| Summary | ✅ In scope — this Epic |
| Document Details | ✅ In scope — this Epic |
| Line Items | ✅ In scope — this Epic |
| Tax Summary | ✅ In scope — this Epic |
| Other Charges | ✅ In scope — this Epic |
| Attachments | ❌ Out of scope — separate Jira ticket |
| Supplier Contacts | ❌ Out of scope — separate Jira ticket |
| Approvals | ❌ Out of scope — separate Jira ticket |
| Comments | ❌ Out of scope — JIRA_EPIC_Invoices_Comments.md (v1.4) |
| Audit Trail | ❌ Out of scope — separate Jira ticket |

---

## Section 1: Feature Overview

The Invoice Detail page is the primary invoice processing workspace in Alevate AP. It is used by AP Specialists, AP Managers, Approvers, and Finance Controllers to review, validate, code, approve, reject, and audit individual invoices. The page presents a split-screen layout — a live document viewer on the left and a structured data workspace on the right — giving the processor simultaneous access to the original invoice image and all captured, validated, and workflow-managed data fields.

The workspace organises data into ten tabs: **Summary**, **Document Details**, **Line Items**, **Tax Summary**, **Other Charges**, **Attachments**, **Supplier Contacts**, **Approvals**, **Comments**, and **Audit Trail**. This Epic covers the first five tabs — Summary through Other Charges. The remaining five tabs (Attachments, Supplier Contacts, Approvals, Comments, and Audit Trail) are out of scope and are covered by separate Jira tickets. A collapsible intelligence sidebar on the right edge of the workspace displays AI Analysis or Rules Applied output alongside a Quick Actions panel. Under Rules Only mode, all field validation, matching, coding, and exception identification is driven by configured business rules — with no AI-assisted extraction signals on this surface.

---

## Section 2: Business Scenario

Today, invoice processors work across two or more screens: the scanned document in one window and the ERP data-entry form in another. There is no connection between the two — a processor must visually locate data on the PDF, re-type it into the ERP, and mentally reconcile any differences. Approval chains are tracked by email, exceptions are communicated by phone or ticket, and there is no audit trail capturing who changed what and why.

With the Invoice Detail page, the processor has the original document and the captured data side by side in a single browser tab. Clicking a field in the workspace highlights the corresponding region on the document. Exceptions flagged by business rules surface as inline alerts with the specific rule that failed. The approval chain is visualised step-by-step with real-time status, SLA tracking, and the ability to insert ad-hoc approvers. Every state change — field edits, approvals, rejections, comments, and ERP postings — is recorded in an immutable audit trail.

---

## Section 3: Key Requirements / Flows

### Page Layout

1. The Invoice Detail page shall use a split-screen layout. The **left panel** displays the Document Viewer (PDF or image of the original invoice). The **right panel** is the scrollable Invoice Workspace containing the header, tab navigation, and tab content. The Document Viewer panel is shown or hidden via a **"View source document / Hide source document"** toggle button in the page header; there is no draggable resizing handle. A **collapsible intelligence sidebar** may also be shown at the right edge of the workspace, rendering either "Rules Applied" (Rules Only mode) or "AI Analysis" (AI-Assisted / AI Agents mode) content alongside a Quick Actions panel.

2. The page header shall consist of two bars:
   - **Main header bar:** Back to Invoice List button (left); invoice number, status badge, exception type badge (when applicable), and priority badge (Express / Urgent, when applicable) followed by supplier name, supplier ID (with copy button), total gross amount, and due date with overdue indicator (centre-left); left/right pagination arrows with position counter (e.g., "3 of 47") in the absolute centre; and on the right: a "View source document" toggle button, an **Analyze** button, and an **Export** dropdown with four items: **Export Summary (PDF)** (active — exports all Summary tab content as a structured PDF), **Export Summary (CSV)** (active — exports all Summary tab content as a multi-section CSV), **Export Audit Trail (CSV)** (disabled/greyed out — deferred to Audit Trail ticket), and **Generate Audit Packet** (active — opens the Audit Packet configuration dialog).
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

   The **right intelligence sidebar**, when visible, displays the "Rules Applied" or "AI Analysis" panel (listing rules evaluated or AI findings) and a **Quick Actions panel** with navigation shortcuts to other tabs. Note: the specific shortcuts (Comments, Attachments, Audit Trail, Approvals) all target tabs that are out of scope for this Epic; the sidebar panel shape and layout are in scope but its cross-tab navigation targets will be defined in the respective tab tickets.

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

### Approvals Tab — Out of Scope

The **Approvals tab** is out of scope for this Epic and will be covered by a separate Jira ticket. Requirements and acceptance criteria for this tab will be defined in that document.

---

### Audit Trail Tab — Out of Scope

The **Audit Trail tab** is out of scope for this Epic and will be covered by a separate Jira ticket. Requirements and acceptance criteria for this tab — including the three view modes (Document Journey, Status Timeline, Full Audit), the Status Timeline Gantt chart, and the Audit Packet export — will be defined in that document.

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
      - If the lock is **15 minutes old or less:** a **"Request Access"** button is shown. Clicking it triggers the following interactive flow:
        1. A notification pop-up appears on the **lock holder's screen** showing the message: *"[RequesterName] is requesting access to this record"* with an explanation that granting will save their current changes and release their lock.
        2. The lock holder sees two action buttons: **Grant** and **Deny**.
        3. **If the lock holder clicks Grant:** the lock is released, the lock holder's edit session is saved and closed, the lock holder is no longer shown as a reviewer in the Collaboration bar, and the requester receives a success notification: *"Access granted"* — they may now edit the record.
        4. **If the lock holder clicks Deny:** the lock state is unchanged, the lock holder remains active reviewer, and the requester receives a denial notification: *"Access denied"* — they cannot edit until the lock holder releases the lock.
      - If the lock is **more than 15 minutes old:** an additional "Lock may be inactive" label appears, and a **"Take Over Lock"** button replaces "Request Access," allowing the current user to forcibly acquire the lock.

35. When the document is locked by another user, the following actions are blocked for all other users: field edits, workflow actions (Approve, Reject, Request Info, Return to AP, Delegate), and attachment changes. The document remains fully viewable regardless of lock state.

---

### Export Summary

36. The **Export Summary (PDF)** option in the Export dropdown shall generate and immediately download a structured, multi-page PDF document containing all data visible in the Summary tab. The PDF shall include the following sections in order:

    - **Cover page:** Invoice number, supplier name, supplier ID, total gross amount, status (with exception type if applicable), due date with due status label, processing mode, and generation timestamp (date and time).
    - **Amounts Summary:** Four-column table showing Net Amount, Tax, Total Gross Amount, and Due Date with due status (Overdue / Due Soon / On Track).
    - **Document Details:** Two-column key-value table showing Document Number, Document Date, Source, PO Number, Payment Terms, Case Owner, Status, Invoice Type, and Currency.
    - **Document Pipeline:** Table of all processing steps with the mode label (Business Rules Engine for Rules Only; AI Assisted for AI-Assisted mode).
    - **Line Items:** Full table of all invoice lines — Line #, Description, Qty, Unit Price, Amount, Status — with a Lines Total footer.
    - **Tax Summary:** Table of all tax conditions — Tax Code, Description, Rate %, Amount — with a Total Tax footer.
    - **Other Charges:** Table of all other charges — Charge Type, Description, GL Account, Cost Center, Tax Code, Amount — with a Total Charges footer.

    The PDF filename shall follow the format: `Summary_<InvoiceNumber>_<YYYY-MM-DD>.pdf`.

37. The **Export Summary (CSV)** option in the Export dropdown shall generate and immediately download a structured CSV file containing the same data as the PDF export, organised into labelled sections separated by blank rows. Each section begins with a capitalised section-header row (e.g., `AMOUNTS SUMMARY`, `LINE ITEMS`) followed by a column-header row and then the data rows. Numeric values shall use the formatted currency string (e.g., `$28,450.00`). The CSV filename shall follow the format: `Summary_<InvoiceNumber>_<YYYY-MM-DD>.csv`.

38. The **Export Audit Trail (CSV)** option shall be present in the Export dropdown but rendered in a disabled / greyed-out state. It shall not be clickable. This item will be enabled when the Audit Trail tab is implemented under a separate Jira ticket.

---

## Section 4: Acceptance Criteria

### Layout and Navigation

1. Toggling "View source document" shows the Document Viewer panel; toggling "Hide source document" hides it. The workspace panel always remains scrollable regardless of viewer state.
2. The Back button navigates to the Invoice List preserving the user's previous filter and scroll state.
3. Pagination arrows navigate to the previous and next invoice in the current list order. Arrows are disabled at the first and last invoice respectively. A position counter (e.g., "3 of 47") is shown between the arrows.
4. The Collaboration bar shows live viewer avatars when other users are viewing or acting on the document. Hovering an avatar shows that user's name, action, and time since they arrived.

### Lock Status

5. The lock status indicator correctly shows: "Available for action" when no one holds the lock; "You have this document locked" when the current user holds the lock (with Release Lock button); "[FirstName] is reviewing · locked Xm ago" when another user holds the lock (with Request Access or Take Over Lock depending on elapsed time). A user is shown as a blocker in the Collaboration bar when they are actively editing the record.
6. When locked by another user, all edit controls and workflow action buttons are disabled. The document remains viewable.
7. "Release Lock" returns the lock state to Unlocked. "Take Over Lock" transfers the lock to the current user and shows "Locked by Me" state.

### Request Access Flow

8. When the current user clicks "Request Access" on a record locked by another user, a notification pop-up appears on the **lock holder's screen** displaying: (a) the requester's full name, (b) the message "is requesting access to this record", (c) an explanation of what granting or denying means, and (d) two action buttons: **Grant** and **Deny**.
9. If the lock holder clicks **Grant**: the lock is released immediately; the lock holder is removed from the Collaboration bar's active reviewer list; the requester receives a success notification ("Access granted") and gains the ability to edit the record.
10. If the lock holder clicks **Deny**: the lock state is unchanged; the lock holder remains active reviewer; the requester receives a denial notification ("Access denied") and cannot edit the record until the lock holder releases it voluntarily.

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

### Export Summary

29. The Export dropdown in the main header bar contains exactly four items: **Export Summary (PDF)** (active), **Export Summary (CSV)** (active), **Export Audit Trail (CSV)** (disabled / greyed out, not clickable), and **Generate Audit Packet** (active).

30. Clicking **Export Summary (PDF)** immediately triggers a PDF download. The downloaded file is named `Summary_<InvoiceNumber>_<YYYY-MM-DD>.pdf`. The PDF contains a cover page and the following sections in order: Amounts Summary, Document Details, Document Pipeline, Line Items (all lines, not just the preview subset), Tax Summary, and Other Charges. Each section is clearly labelled. Totals footers appear under Line Items (Lines Total), Tax Summary (Total Tax), and Other Charges (Total Charges). Currency values are formatted consistently (e.g., `$28,450.00`).

31. Clicking **Export Summary (CSV)** immediately triggers a CSV download. The downloaded file is named `Summary_<InvoiceNumber>_<YYYY-MM-DD>.csv`. The CSV contains the same sections as the PDF export, each preceded by an uppercase section-header row and separated by blank rows. Column headers are present for each section. All line items are included (not just the preview subset). Numeric values use the formatted currency string.

32. **Export Audit Trail (CSV)** is rendered in a visually disabled state (greyed out, reduced opacity). Clicking it produces no action. It does not trigger a download or open any dialog.

33. **Generate Audit Packet** retains its existing behaviour: clicking it opens the Audit Packet configuration dialog where the user selects content types (Original Document, Field History, Workflow History, Rule Results, Comments, Attachments, Lock History, Exception History) and format (PDF or ZIP), then confirms to trigger a download.

### Approvals Tab — Out of Scope

Acceptance criteria for the Approvals tab will be defined in the separate Approvals Jira ticket. No ACs are defined in this document for the Approvals tab.

### Audit Trail Tab — Out of Scope

Acceptance criteria for the Audit Trail tab will be defined in the separate Audit Trail Jira ticket. No ACs are defined in this document for the Audit Trail tab.

### Comments Tab — Out of Scope

Acceptance criteria for the Comments tab are defined in **JIRA_EPIC_Invoices_Comments.md**. No ACs are defined in this document for the Comments tab.

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | May 28, 2026 | Product Team | Initial Epic — Invoice Detail split-screen layout (resizable document viewer + workspace panel), collaboration/lock indicator with multi-user awareness, pagination navigation, Exception callout banner, Amounts Summary card with variance indicators and due date badge, contextual action bar (Approve, Reject, Request Info, Return to AP, Delegate, Post to ERP), seven workspace tabs (Summary with pipeline stepper, Details with full header fields and ERP posting preview, Line Items with variance highlighting and inline editing, Tax & Charges with proration, Approvals with parallel paths and sync gates, Audit with Status Timeline Gantt and Audit Packet, Comments with Internal/Supplier mode and @mentions), field-to-document sync via bounding box highlight, field locking in Edit Mode. Scoped to Rules Only processing mode — Analyze button and AI Processing Mode views excluded. |
| 1.1 | July 27, 2026 | Product Team | Audit against live prototype — corrected throughout. Key changes: (1) Document viewer is toggle-shown (no draggable handle); added collapsible right intelligence sidebar. (2) Page header restructured into main bar (invoice meta + pagination + View Source Document / Analyze / Export) and collaboration bar (live viewer avatars + lock status). (3) Exception badge moves to header; Amounts Summary card and Pipeline Progress stepper confirmed as Summary tab elements, not action bar. (4) Contextual action bar buttons corrected to: Return to AP, Delegate, Request Info, Reject, Approve. (5) Tab names corrected: "Details" → "Document Details"; "Tax & Charges" split into two separate tabs — "Tax Summary" and "Other Charges"; "Audit" → "Audit Trail". (6) Total tab count updated from 7 to 10 (added: Other Charges, Attachments, Supplier Contacts, Comments). (7) Document Details tab sections corrected — two sections (Document Details + ERP Posting Preview); Supplier Info merged into Document Details section; ERP Posting Preview fields updated to include Reference, Currency, Supplier Account, Payment Method. (8) Summary tab pipeline steps corrected per processing mode; "Invoice Details" card renamed "Document Details" card; "Case Owner" replaces "Assignee"; line items preview reduced from 5 to 3. (9) Line Items columns corrected (removed Tax Amount column; added Type, drag handle, Status; renamed Net Amount → Amount; PO Ref as column). Added split allocation sub-rows, PO/Non-PO filter, Add Line, XLSX import. (10) Tax Summary tab columns corrected to include Description and Jurisdiction. (11) Other Charges tab columns corrected to include Tax Code; proration surfaced as badge + tooltip (not a toggle). (12) Approval Actions menu updated: added Resume. (13) Audit mode "Invoice Journey" renamed "Document Journey." (14) Audit Packet moved to Export dropdown (not dedicated Audit tab button). (15) Field locking rewritten — three independent lock states (Unlocked, Locked by Me, Locked by Other) not tied to Edit Mode; Request Access / Take Over Lock behaviour documented. (16) Comments tab removed from requirements and ACs — marked Out of Scope; deferred to JIRA_EPIC_Invoices_Comments.md v1.3. (17) Attachments and Supplier Contacts tabs added to out-of-scope note. |
| 1.2 | July 30, 2026 | Product Team | Scope boundary formalised: this Epic covers only the first five tabs — Summary, Document Details, Line Items, Tax Summary, and Other Charges. Approvals tab and Audit Trail tab moved out of scope — their requirements and ACs removed and replaced with Out of Scope notes; both will be addressed by separate Jira tickets. Export dropdown scoped down to Export Document PDF and Export Line Items CSV (Audit Trail CSV and Generate Audit Packet deferred to Audit Trail ticket). Summary tab Quick Actions panel note updated to reflect that all cross-tab shortcuts target out-of-scope tabs. Scope Note table added to clearly map each tab to its in/out-of-scope status. |
| 1.3 | July 30, 2026 | Product Team | Two new features implemented and documented. (1) **Request Access interactive flow (Req 34, ACs 8–10):** "Request Access" button now triggers a notification pop-up on the lock holder's screen showing the requester's name and two decision buttons — Grant and Deny. On Grant: lock is released, lock holder removed from Collaboration bar, requester receives "Access granted" notification and gains edit access. On Deny: lock unchanged, requester receives "Access denied" notification. Note added that a user is shown as a blocker in the Collaboration bar when they are actively editing the record. (2) **Export Summary (Reqs 36–38, ACs 29–33):** Export dropdown updated — "Export Summary (PDF)" generates a structured multi-page PDF of all Summary tab data (cover, amounts, document details, pipeline, all line items, tax summary, other charges); "Export Summary (CSV)" generates an equivalent multi-section CSV; "Export Audit Trail (CSV)" is present but disabled (deferred to Audit Trail ticket); "Generate Audit Packet" preserves existing behaviour. Req 2 updated to reflect the actual four Export dropdown items. |

---

> **Out of scope for this Epic:** Analyze button — excluded under Rules Only scope. AI Assisted and AI Agents mode-specific views and processing indicators (activated by Global Settings → AI Processing Mode). Invoice creation and manual data entry form. Automated OCR / extraction pipeline configuration. Supplier-facing invoice status portal view. Payment scheduling and ERP payment run integration. **Attachments tab** (separate Epic). **Supplier Contacts tab** (separate Epic). **Comments tab** — covered by JIRA_EPIC_Invoices_Comments.md.
