# PRD: Invoices — List View (Invoice Landing Page)

---

## Document Header

| Field | Value |
|-------|-------|
| Feature Name | Invoices — List View (Invoice Landing Page) |
| Epic Reference | AP2.0-EPIC-Invoices-ListView (JIRA/Epic/JIRA_EPIC_Invoices_ListView.md) |
| Prototype Reference | https://workspace.mohanrajasivaku.replit.app/invoices |
| PRD Version | v1.0 |
| Author | Product Owner |
| Approved by | Mohan |
| Status | Draft |
| Date | May 28, 2026 |
| Engineering Counterpart | Kaushal |

---

## Section 1 — Feature Overview

The Invoice List View is the primary operational surface for AP teams in Alevate AP — the screen users land on when they need to work invoices. It provides a configurable, status-driven table of all invoices across entities and suppliers, with status quick-filter tabs, global search, an Advanced Filter Builder, custom view persistence, and a full suite of bulk operations. AP Specialists use it to find and action invoices quickly. AP Managers use it to monitor queue health and SLA exposure. Approvers use it to locate invoices pending their action. This PRD covers the **Rules Only** processing mode, meaning AI Confidence indicators and AI-assisted field extraction signals are not present on this surface.

---

## Section 2 — Open Questions

| # | Question | Owner | Target Date | Status |
|---|----------|-------|-------------|--------|
| 1 | Should the status quick-filter tabs show a badge count (e.g., "Pending Approval 12")? If yes, should the count update in real time or on page load? | Mohan | TBD | Open |
| 2 | Should Saved Filters and Custom Views be user-scoped (private) or shareable across the team/role? | Mohan | TBD | Open |
| 3 | Should the "Create Invoice" button open a modal or navigate to a dedicated Create Invoice page? | Mohan | TBD | Open |
| 4 | Should bulk "Change Status" be restricted to specific status transitions (e.g., cannot move from Paid back to Pending), or is any status transition allowed? | Mohan | TBD | Open |
| 5 | Should the "Audit Packets" bulk action generate one combined ZIP for all selected invoices, or one file per invoice? | Mohan | TBD | Open |
| 6 | Is the Assignee column showing the current workflow step assignee (dynamic, changes as the invoice moves) or the primary AP owner (static)? | Mohan | TBD | Open |

---

## Section 3 — Business Scenario

**Current state:** AP teams in multi-entity organisations manage invoice queues across ERP inboxes, email threads, and shared tracking spreadsheets. There is no unified view showing which invoices are pending approval, which are in exception, who owns them, and what the due date pressure is — simultaneously. Supervisors manually chase approvers by email with no visibility into SLA exposure or queue depth by status.

**Who the users are:** AP Specialists and AP Clerks work the queue daily — searching by supplier or PO number, opening invoices for review, and performing bulk operations. AP Managers monitor queue health, apply saved filters to identify bottlenecks, and use bulk actions to reassign or remind. Approvers periodically check invoices assigned to them using the "Pending Approval" tab.

**Trigger:** A user navigates to the Invoices section from the sidebar. They may land with a saved default filter applied, or with the "All Invoices" tab active and no filters. From here they search, filter, sort, act in bulk, or click into individual invoice records.

**End state:** Every invoice in the system is visible in one configurable table. A user can find any invoice in seconds using search or filters. Bulk actions remove the need to open invoices one by one for routine operations. Custom Views let each role bookmark the configuration they use daily — no need to re-apply filters on every login.

---

## Section 4 — Key Requirements / Flows

---

### Flow 1 — Status Quick Filters and Table Navigation

**Requirement:** Users can quickly scope the table to a specific invoice status using tab-based quick filters. Clicking any row navigates to the Invoice Detail page.

**Flow Steps:**

1. User navigates to Invoices from the sidebar — the table loads with "All Invoices" active.
2. Seven status tabs are displayed above the table: **All Invoices**, **Pending Approval**, **Awaiting GR**, **Approved**, **Rejected**, **Posted**, **Paid**. The active tab is visually highlighted.
3. User clicks "Pending Approval" — the table filters immediately to invoices with that status. The URL updates to reflect the active tab.
4. Each row displays: Invoice # (monospace), PO # (if linked), Doc Type badge, Supplier, Buyer (Company Code + Entity Name), Date, Due Date, Assignee (avatar + name), Currency, Amount, Status badge + context pill, and Actions menu (⋯).
5. The Status badge uses the defined colour convention. A secondary context pill below the badge shows state-specific detail (e.g., "Price Variance", "With CFO", "Awaiting GR").
6. User clicks a row — navigates to the Invoice Detail page for that invoice.
7. User clicks the ⋯ Actions menu on a row — a contextual menu appears with row-level actions relevant to the invoice's current status.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 2 — Global Search and Advanced Filter Builder

**Requirement:** Users can search across all visible fields using a free-text search bar. Users can build multi-condition filters with AND/OR logic and save filter configurations for reuse.

**Flow Steps:**

1. User types "Acme" in the global search bar — the table filters in real time to show only rows where any visible field contains "Acme." Clearing the search restores all rows.
2. User opens the Advanced Filter Builder — a panel or popover appears.
3. User sets the logic toggle to **AND** and adds two conditions:
   - Supplier **Contains** "Global"
   - Status **Is** "Exception"
4. The table updates to show only invoices from suppliers containing "Global" that are also in Exception status.
5. User changes the logic toggle to **OR** — the table now shows invoices matching either condition.
6. User clicks "Save Filter" — a dialog prompts for a name. User enters "Global Exceptions" and checks "Set as Default." After saving, the filter appears in the Saved Filters list.
7. On next page load, the "Global Exceptions" filter is applied automatically.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 3 — Column Configuration and Custom Views

**Requirement:** Users can toggle column visibility, reorder columns via drag-and-drop, and save their column + sort configuration as a named Custom View for reuse.

**Flow Steps:**

1. User opens the Column Visibility dropdown — a checklist shows all 12 available columns. User unchecks "Currency" and "PO #" — those columns disappear from the table immediately.
2. User drags the "Due Date" column header to the left of "Date" — the columns reorder.
3. User clicks the column header for "Amount" to sort descending — a sort indicator appears.
4. User opens the Views dropdown and clicks "Save Current View" — a dialog prompts for a name. User enters "My Daily Queue."
5. On next session, user opens the Views dropdown, selects "My Daily Queue" — column visibility, column order, and sort state all restore.
6. User can rename or delete saved views from the Views dropdown.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 4 — Bulk Actions

**Requirement:** When one or more invoice rows are selected, a Bulk Actions bar appears with operations that apply to all selected rows simultaneously.

**Flow Steps:**

1. User checks two invoice rows — the Bulk Actions bar appears below the toolbar. The bar shows the count of selected rows (e.g., "2 selected") and action buttons.
2. Available bulk actions: **Remind Approvers**, **Reassign**, **Add Comment**, **Change Status**, **Withdraw**, **Export**, **Audit Packets**, **Clear Selection**.
3. User clicks "Reassign" — a user-picker modal opens. User selects a colleague and confirms. The Assignee column updates for both selected rows.
4. User clicks "Add Comment" — a text composer opens with @mention support. User types a note, submits — the comment is applied to both invoices.
5. User clicks "Export" — a dialog appears:
   - **Format:** CSV or Excel (.xlsx) — radio selection.
   - **Columns:** Checkboxes for each column to include in the export.
   - **Attachments:** None / Primary attachment only / All attachments.
   User selects Excel, keeps all columns checked, selects "Primary attachment only" — download begins.
6. User clicks "Audit Packets" — a dialog appears with content checkboxes: Original Document, Field History, Rule Results, Workflow History, Comments. Format: PDF or ZIP. User confirms — download is triggered.
7. User clicks "Withdraw" — a confirmation prompt appears: "Are you sure you want to withdraw these 2 invoices from workflow?" User confirms — the invoices are withdrawn and their status updates.
8. User clicks "Clear Selection" — all checkboxes deselect and the Bulk Actions bar disappears.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

## Section 5 — Acceptance Criteria

### Status Tabs and Table Rendering

- [ ] Seven status tabs are present: All Invoices, Pending Approval, Awaiting GR, Approved, Rejected, Posted, Paid. Clicking each tab filters the table to that status. "All Invoices" shows all invoices with no status filter applied.
- [ ] Status badge colours: Green (Approved, Posted, Paid), Yellow (Needs Review, On Hold, Awaiting GR), Red (Exception, Rejected, Voided, Posting Error), Purple (Processing), Teal (Pending Approval, Posting, Pending), Grey (Received, Cancelled, Reversed, Matched).
- [ ] Context pill renders below the status badge and shows state-specific detail where available (e.g., "Price Variance", "With CFO"). Rows without context detail show no pill.
- [ ] All 12 columns render with correct data. Buyer column shows both Company Code and Entity Name. Assignee column shows user avatar alongside the name.
- [ ] Column Visibility dropdown toggles individual columns on and off without page reload.
- [ ] Dragging a column header reorders it. The reordered state persists for the session.
- [ ] Clicking any invoice row navigates to the Invoice Detail page for that invoice.

### Search and Advanced Filtering

- [ ] Global search filters results in real time. Matching is case-insensitive and spans all visible column values. Clearing search restores all rows.
- [ ] Advanced Filter Builder supports AND / OR logic toggle at the group level.
- [ ] Operator options are field-type-aware: text fields offer Contains / Equals / Starts With / Ends With; number fields offer Equals / > / < / >= / <=; select fields offer Is / Is Not.
- [ ] Adding multiple conditions narrows (AND) or broadens (OR) results correctly.
- [ ] Saving a filter with a name makes it accessible from the Saved Filters list. Saving with "Set as Default" causes the filter to auto-apply on next page load. Saved filters can be deleted.

### Custom Views

- [ ] Saving a Custom View stores the current column visibility, column order, and sort state under the given name.
- [ ] Loading a saved view restores all three settings exactly — column set, column order, and sort direction.
- [ ] Saved views can be renamed and deleted from the Views dropdown.

### Bulk Actions

- [ ] Bulk Actions bar appears when at least one row is selected. Disappears when all rows are deselected or "Clear Selection" is clicked. Shows the count of selected rows.
- [ ] "Remind Approvers" triggers without navigating away. It is accessible only when at least one selected invoice is in Pending Approval status.
- [ ] "Reassign" opens a user-picker. Confirming updates the Assignee column for all selected rows.
- [ ] "Add Comment" composer supports @mentions. After submitting, the comment is applied to all selected invoices.
- [ ] "Change Status" opens a status selector. Only valid target statuses are available for selection (invalid transitions are absent).
- [ ] "Withdraw" shows a confirmation prompt naming the count of selected invoices. Confirming withdraws all selected invoices and updates their status.
- [ ] "Export" dialog correctly offers CSV and Excel format options, column selection checkboxes, and attachment options (None / Primary / All). Download begins after confirmation.
- [ ] "Audit Packets" dialog offers content checkboxes and format selection (PDF / ZIP). Download begins after confirmation.

---

## Section 6 — Out of Scope

- **AI Confidence column** — not applicable under Rules Only processing mode.
- AI-assisted field extraction indicators and confidence scores.
- AI Agent processing status signals or queue indicators.
- Invoice creation form — covered in a separate Epic.
- Supplier Portal invoice submission view.
- Payment scheduling and execution.
- Automated ingestion pipeline monitoring UI.
- Dashboard KPI cards — covered in the Dashboard Epic.

---

## Section 7 — UX Expectations & Interaction Notes

### Validation Rules

| Field / Action | Validation | Error Message |
|----------------|------------|---------------|
| Save Filter — Name | Required | "Please enter a name for this filter" |
| Save View — Name | Required | "Please enter a name for this view" |
| Reassign — User | Required — must select a user | Confirm button disabled until a user is selected |
| Add Comment — Text | Required — cannot submit empty | Submit button disabled until at least one character is entered |
| Bulk Withdraw — Confirmation | Must confirm before action executes | Confirmation prompt names the count of invoices being withdrawn |

### Interaction Patterns

- The status quick-filter tabs act as mutually exclusive single-select filters. Only one tab can be active at a time. Clicking the active tab does not toggle it off — "All Invoices" is the only way to clear the status tab filter.
- The global search bar and the Advanced Filter Builder compose — both can be active simultaneously. Results reflect the intersection.
- Column drag-and-drop reordering uses the column header as the drag handle. A visual indicator (blue line) shows the target drop position between columns.
- The status context pill is a secondary badge rendered below (not alongside) the main status badge. It is smaller in size. Not all invoices have a context pill — only those with a meaningful context detail.
- Bulk action "Remind Approvers" is contextually disabled for rows not in Pending Approval status. If a mixed selection includes both Pending Approval and other-status invoices, the action sends reminders only to the Pending Approval invoices and surfaces a count of "X of Y invoices were reminded."
- Export and Audit Packet actions generate downloads server-side. A loading state is shown on the button while generation is in progress.

### Edge Cases & Empty States

- If no invoices match the active tab + search + filter combination, the table body shows: "No invoices match your current filters." with a "Clear Filters" link.
- If a status tab has zero matching invoices, the tab remains visible and clickable — the table simply shows the empty state.
- If a bulk export includes "All Attachments" and an invoice has no attachments, the export file for that invoice contains only the data columns — no attachment error is surfaced to the user.
- If all columns are unchecked via Column Visibility, a minimum of one column (Invoice #) must always remain visible — the last visible column checkbox cannot be unchecked.

---

## Section 8 — Integration & Dependency Notes

| Dependency | Nature | Impact on Feature | Owner |
|------------|--------|-------------------|-------|
| Invoice Processing Engine | All invoice records and their statuses are sourced from the processing engine | Status accuracy in the list depends on the processing engine updating invoice state in real time | Engineering |
| Workflow Engine | Assignee, approval status, and pending approval context depend on the workflow engine | Reassign bulk action and "Remind Approvers" require workflow engine integration | Engineering |
| Document Storage | Audit Packet and Export with Attachments require access to the original invoice documents and attachments | Download generation depends on document storage service availability | Engineering |
| Supplier Master | Supplier column data is sourced from the Supplier Master | Supplier names must remain consistent between the Supplier Master and invoice records | Engineering |
| Entity Management | Buyer (Company Code + Entity Name) is sourced from the Entity Management module | Entity names in the Buyer column depend on Entity Management data being current | Engineering |

---

## Section 9 — Prototype Reference Log

| Version | Date | URL | What Changed | Approved by |
|---------|------|-----|-------------|-------------|
| v1.0 | May 28, 2026 | https://workspace.mohanrajasivaku.replit.app/invoices | Initial prototype — Invoice list with 7 status tabs, 12 configurable columns (visibility toggle + drag-and-drop reorder), status badge colour convention with context pills, global search, Advanced Filter Builder (AND/OR, field-type-aware operators, saved filters with default), Custom Views, toolbar controls, bulk actions (Remind Approvers, Reassign, Add Comment, Change Status, Withdraw, Export, Audit Packets). Rules Only mode — no AI Confidence column. | Mohan |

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
