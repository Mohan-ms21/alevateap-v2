# Epic: Invoices — List View (Invoice Landing Page)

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

JIRA/PRD/JIRA_PRD_Invoices_ListView.md

## Linked Prototype

https://workspace.mohanrajasivaku.replit.app/invoices

---

## Scope Note

This Epic covers the Invoice Landing Page under **Rules Only** processing mode (configured in Settings → Global Settings → AI Processing Mode). All AI-related column indicators (including AI Confidence) are explicitly out of scope.

---

## Section 1: Feature Overview

The Invoice List View is the primary operational surface for AP teams in Alevate AP. It is used by AP Specialists, AP Clerks, AP Managers, and Approvers to monitor, filter, prioritise, and act on invoices across all entities and suppliers. It solves the problem of AP teams working from unstructured email queues and ERP-native lists by providing a configurable, status-driven table with advanced filtering, bulk operations, and export capabilities — all in a single, role-aware screen that reflects the live state of every invoice in the system.

---

## Section 2: Business Scenario

Today, AP teams in multi-entity organisations manage invoice queues across ERP inboxes, email, and shared spreadsheets. There is no single view that shows which invoices are pending approval, which are in exception, who the current assignee is, and what the due date pressure is — simultaneously. Supervisors manually follow up with approvers and have no way to see SLA exposure at a glance.

With the Invoice List View, every invoice in the system is visible in one configurable table. AP Managers can apply a saved filter for "Pending Approval + Overdue" in two clicks. AP Specialists can search by PO number, supplier, or invoice number instantly. Bulk actions let the team reassign, remind approvers, or change status across dozens of invoices without opening each one. Custom Views allow different roles to save their preferred column and filter configuration for daily use.

---

## Section 3: Key Requirements / Flows

### Status Quick Filter Tabs

1. The page shall display status quick-filter tabs above the table: **All Invoices**, **Pending Approval**, **Awaiting GR**, **Approved**, **Rejected**, **Posted**, **Paid**. Clicking a tab filters the table to invoices with that status (or all when "All Invoices" is selected).

---

### Invoice Table Columns

2. The invoice table shall support the following columns, all of which can be individually toggled on or off using the Column Visibility control: Invoice #, PO #, Doc Type (Invoice / Credit Note / Debit Note / Self-Billing), Supplier, Buyer (Company Code + Entity Name), Date, Due Date, Assignee (with avatar), Currency, Amount, Status (with context pill), and Actions.
3. The Status column shall display a colour-coded badge for each invoice state. A secondary context pill below the badge shall surface state-specific detail (e.g., "Price Variance", "With CFO", "Awaiting GR").
4. Status badge colours shall follow this convention:
   - **Green:** Approved, Posted, Paid.
   - **Yellow:** Needs Review, On Hold, Awaiting GR.
   - **Red:** Exception, Rejected, Voided, Posting Error.
   - **Purple:** Processing.
   - **Teal:** Pending Approval, Posting, Pending.
   - **Grey:** Received, Cancelled, Reversed, Matched.
5. Columns shall support drag-and-drop reordering via column header drag. The reordered column arrangement shall persist for the session.
6. Clicking any invoice row shall navigate to the Invoice Detail page for that invoice.

---

### Search and Advanced Filtering

7. Users can search invoices across all visible fields using a global free-text search bar.
8. Users can build multi-condition filters using the Advanced Filter Builder with the following capabilities:
   - AND / OR logic toggle at the filter group level.
   - Condition operators by field type: Text (Contains, Equals, Starts With, Ends With), Number (Equals, >, <, >=, <=), Select (Is, Is Not).
   - Filter fields available: all table columns.
9. Users can save a filter configuration as a named Saved Filter and optionally set it as their default filter (applied automatically on page load).

---

### Custom Views

10. Users can save the current combination of column visibility, column order, and sort configuration as a named Custom View. Saved Views are accessible from the Views dropdown in the toolbar and can be loaded, renamed, and deleted.

---

### Toolbar Controls

11. The toolbar shall include: **Create Invoice** button (top-right), Column Visibility dropdown (toggle individual columns), Views dropdown (load saved views), Refresh button, and layout density controls.

---

### Bulk Actions

12. When one or more invoice rows are selected via checkboxes, a Bulk Actions bar shall appear with the following actions:
    - **Remind Approvers:** Sends a reminder to the current approver(s) for selected invoices in "Pending Approval" status.
    - **Reassign:** Changes the assignee for all selected invoices. Requires selecting a user.
    - **Add Comment:** Adds a note to all selected invoices. Supports @mentions.
    - **Change Status:** Manually transitions selected invoices to a chosen status (e.g., On Hold, Exception).
    - **Withdraw:** Pulls selected invoices back from the current workflow step.
    - **Export:** Downloads selected invoices in CSV or Excel (.xlsx) format. The user can select which columns to include and optionally attach primary or all attachments.
    - **Audit Packets:** Generates and downloads a combined PDF or ZIP file per selected invoice, containing: original document, workflow history, rule results, and comments.
13. Deselecting all rows or clicking "Clear Selection" dismisses the Bulk Actions bar.

---

## Section 4: Acceptance Criteria

### Status Tabs and Table

1. Clicking each status tab filters the table correctly. "All Invoices" clears the status filter and shows all invoices. Active tab is visually distinguished.
2. All 12 columns render with correct data types. Doc Type column shows the correct label (Invoice / Credit Note / Debit Note / Self-Billing). Buyer column shows Company Code + Entity Name. Assignee column shows the user avatar alongside the name.
3. The Status column displays the correct badge colour for every status value per the defined colour convention. The context pill renders below the badge and shows state-specific detail where available (e.g., "Price Variance", "With CFO").
4. Dragging a column header reorders it. The new order is maintained for the session. Columns can be toggled on and off via the Column Visibility dropdown without page reload.
5. Clicking any invoice row navigates to the Invoice Detail page for that invoice.

### Search and Filtering

6. Typing in the global search bar filters results in real time. Clearing the search restores the full list.
7. The Advanced Filter Builder supports AND / OR toggling at the group level. Adding multiple conditions narrows results correctly. Operator options match the field type: text fields show Contains / Equals / Starts With / Ends With; numeric fields show Equals / > / < / >= / <=; select fields show Is / Is Not.
8. Saving a filter with a name makes it accessible from the Saved Filters list. Setting a filter as default causes it to be applied automatically on next page load.

### Custom Views

9. Saving a Custom View stores the current column visibility, column order, and sort state under the given name. Loading a saved view restores all three settings exactly. Views can be renamed and deleted.

### Bulk Actions

10. The Bulk Actions bar appears only when at least one row is selected. It disappears when all rows are deselected or "Clear Selection" is clicked.
11. "Remind Approvers" is available only when at least one selected invoice is in "Pending Approval" status. Triggering it sends the reminder without navigating away.
12. "Reassign" opens a user-picker. After confirming, the Assignee column updates for all selected invoices.
13. "Add Comment" opens a text composer supporting @mentions. After submitting, the comment is applied to all selected invoices.
14. "Export" downloads a file in the selected format (CSV / Excel). Column selection for the export correctly omits unchecked columns. The attachment option (Primary / All / None) is respected.
15. "Audit Packets" opens a dialog for format selection (PDF / ZIP) and content checkboxes. After confirming, a download is triggered per selected invoice (or a combined file where applicable).
16. "Withdraw" shows a confirmation prompt before withdrawing selected invoices from workflow.

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | May 28, 2026 | Product Team | Initial Epic — Invoice list with status quick-filter tabs (All Invoices / Pending Approval / Awaiting GR / Approved / Rejected / Posted / Paid), 12 configurable columns with drag-and-drop reorder and column visibility toggle, status badge colour convention with context pills, global search, Advanced Filter Builder (AND/OR, field-type-aware operators, saved filters with default), Custom Views (column + sort persistence), toolbar (Create Invoice, Refresh, layout density), bulk actions (Remind Approvers, Reassign, Add Comment, Change Status, Withdraw, Export with format + attachment options, Audit Packets). Scoped to Rules Only processing mode. |

---

> **Out of scope for this Epic:** AI Confidence column — not applicable under Rules Only processing mode. AI-assisted field extraction indicators. AI Agent processing status indicators. Automated invoice ingestion pipeline UI. Supplier Portal invoice submission view. Payment execution and scheduling. Invoice creation form (referenced here as an entry point; detailed in a separate Epic).
