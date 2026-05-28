# Epic: Purchase Orders — PO Management & Matching Visibility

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

JIRA/PRD/JIRA_PRD_PurchaseOrders.md

## Linked Prototype

https://workspace.mohanrajasivaku.replit.app/purchase-orders

---

## Section 1: Feature Overview

The Purchase Orders module gives AP teams a unified, read-only view of all POs synced from connected ERP systems — providing the matching context they need to process invoices accurately without switching into the ERP. AP Specialists, Matching Analysts, and AP Managers use it to understand PO commitment levels, track how much has been invoiced against each PO, review line-item detail (including goods receipts), and investigate matching exceptions. It solves the problem of AP teams having no AP-layer visibility into PO status and remaining balances, forcing invoice processors to interrupt Procurement or ERP users to get basic matching context.

---

## Section 2: Business Scenario

Today, when an invoice arrives referencing a PO, the AP Specialist must log into the ERP, navigate to the PO, and manually check remaining open balances, goods receipt status, and line-item details before deciding whether the invoice can be approved. This is slow, requires ERP access that many AP team members don't have, and creates bottlenecks during high-volume periods.

With the Purchase Orders module, all POs across all connected ERPs are visible in Alevate with commitment values, matching progress, and GRN status — updated via ERP sync. An AP Specialist can search for a PO by number or supplier, see how many lines have been matched, how much commitment remains, and whether goods have been received — all without leaving the AP tool. When a PO is fully matched, blocked, or expiring, the KPI strip and status indicators surface that context immediately.

---

## Section 3: Key Requirements / Flows

### PO List View

1. The system shall display all POs in a table with the following columns: PO Number (monospace, with shopping cart icon), Supplier (avatar + name + vendor ID + country flag), Type (colour-coded badge: Standard, Blanket, Service, Capital, Framework), Date, Amount (gross, with currency), Matched (progress bar + "X/Y lines" count), Status (colour-coded badge), ERP (branded badge), and Actions.
2. Users can filter the PO list by Status using multi-select pill toggles: Open, Partially Matched, Fully Matched, Closed, Cancelled, Blocked.
3. Users can search POs by PO Number, Supplier Name, or Vendor ID using a free-text search bar.
4. Users can scope the visible PO population to one or more entities using the Entity Scope selector. The selector shows entities grouped by region (AMERICAS, EMEA, APAC) with entity code, name, and ERP badge.
5. Users can trigger an ERP sync using the "Sync from ERP" button. A loading spinner is shown during the sync.
6. Users can export the visible PO list using the "Export" button.
7. Each PO row provides a contextual action menu with: View Detail, View Matched Invoices, View Supplier, and Flag.
8. Blocked and Cancelled PO rows shall be visually distinguished: dimmed at 60% opacity with a red left-border indicator.
9. The four KPI cards at the top of the page shall be: **Total POs** (count — clears all filters on click), **Open Value** (sum of remaining open amounts — filters to "Open" on click), **Partially Matched** (count — filters to "Partially Matched" on click), **Expiring Soon** (count of POs expiring within 30 days — filters to expiring on click).

---

### PO Detail View — Header and KPIs

10. The PO detail header shall display: PO avatar (gradient circle with "PO" text), PO Number (with copy-to-clipboard button), Supplier Name (clickable link to the Supplier 360 profile), Status badge, Type badge, Entity (code + name), Last Synced timestamp, Created By, Export button, and More Actions dropdown.
11. The header shall display five KPI tiles: **PO Value (Net)** (total commitment), **Invoiced to Date** (value + percentage of total), **Remaining Open** (outstanding balance), **Line Items** (total count with matched vs. open breakdown), **GRN Count** (total receipts with last receipt date).

---

### PO Detail — Overview Tab

12. The Overview tab shall display a read-only **PO Details card** with all ERP-sourced header fields: PO Number, PO Date, Company Code, Plant, Purchasing Org, Purchasing Group, Payment Terms (code + description), Incoterms (code + description + tooltip), Currency, Exchange Rate, Header Note, Created By, ERP System, PO Start Date, and PO Expiry Date.
13. If the PO Expiry Date has passed, the system shall surface an amber alert icon adjacent to the expiry date field.
14. The Overview tab shall display a **Financial Summary** section: Net Value, Tax, Gross Value, Invoiced to Date, and Remaining Open. A Header Charges sub-table shall list any header-level charges (freight, insurance, handling) with charge type and amount.
15. The Overview tab shall display a **Matched Invoices card** listing all invoices matched to this PO, each showing: Invoice Number, Status badge, Amount, and Type badge (e.g., Credit Note, Prepayment).
16. The Overview tab shall display a **Goods Receipts Summary** listing recent GRN/SES entries with normalised status labels.

---

### PO Detail — Line Items Tab

17. The Line Items tab shall display all PO lines in a table with the following columns: Line Number, Description, Type, Quantity Ordered, UOM, Unit Price, Net Value, Quantity Received, Quantity Invoiced, Quantity Open, and Status.
18. Each line row shall be expandable to reveal additional coding and delivery fields: GL Account (code + name), Cost Center, Profit Center, WBS Element, Internal Order (with tooltip), Tax Code, Base UOM, UOM Conversion Factor, Delivery Date, Plant, Line Note, GR Required (check/dash), and Invoice Policy (pill badge).

---

### PO Detail — Goods Receipts Tab

19. The Goods Receipts tab shall display all GRN and SES entries for the PO in a table with: GRN/SES Number, Type (Goods Receipt / Service Entry), Date, PO Line Reference, Material or Service Description, Quantity, UOM, Plant, Delivery Note, and Receipt Status.
20. SES status labels shall be normalised for AP readability (e.g., SAP "Accepted" displays as "Available").

---

### PO Detail — Activity Tab

21. The Activity tab shall display a chronological event feed for the PO, filterable by date range (Last 7 Days, Last 30 Days, Last 90 Days, Custom) and event type (Invoice, Match, Exception, and other defined types).
22. Each activity entry shall show: a colour-coded event type icon, event title, detail text, and timestamp.

---

## Section 4: Acceptance Criteria

### PO List View

1. All PO rows render with correct columns. PO type badges use distinct colours for Standard, Blanket, Service, Capital, and Framework. ERP badges use: SAP (blue), Oracle (red), NetSuite (light blue).
2. Status badge colours: Open (green), Partially Matched (amber), Fully Matched (brand magenta #FA1468 with white text), Closed (grey), Cancelled (red), Blocked (red).
3. Blocked and Cancelled rows render at 60% opacity with a red left-border indicator.
4. Matched column shows a progress bar: grey if 0% matched, amber if partially matched, green if 100% matched. The text shows "X/Y lines" matched.
5. Status filter pills are multi-select toggles. Selecting multiple statuses returns the union (OR logic — POs matching any selected status are shown). Deselecting all shows all POs.
6. KPI cards are clickable: Total POs clears all filters, Open Value filters to Open status, Partially Matched filters to Partially Matched, Expiring Soon filters to POs expiring within 30 days.
7. Entity Scope selector groups entities by region (AMERICAS, EMEA, APAC) with entity code, name, and ERP badge per item.
8. "Sync from ERP" button enters a loading spinner state during the sync action.
9. Row action menu contains: View Detail, View Matched Invoices, View Supplier, Flag. "View Supplier" navigates to the Supplier 360 profile for that PO's supplier.

### PO Detail — Header and KPIs

10. PO Number copy button copies to clipboard and shows a brief "Copied" tooltip.
11. Supplier Name in the header is a clickable link that navigates to the Supplier 360 profile for that supplier.
12. "Invoiced to Date" KPI tile shows both the monetary value and the percentage of total PO value invoiced (e.g., "$45,000 / 60%").
13. "Remaining Open" value is rendered in green when greater than zero. Renders in red or amber when the PO is over-invoiced or the value is zero.

### Overview Tab

14. All PO Details card fields are read-only. No edit controls are present. Tooltips appear on hover for Incoterms and complex coded fields.
15. An amber alert icon renders adjacent to the PO Expiry Date when the date is in the past.
16. Financial Summary section correctly calculates and displays Net Value, Tax, Gross Value, Invoiced to Date, and Remaining Open. Header Charges sub-table lists all header-level charges where present.
17. Matched Invoices card lists all linked invoices. Each row shows Invoice Number, Status badge, Amount, and Type badge. Rows are clickable — navigating to that invoice's detail page.
18. Goods Receipts Summary shows recent GRN/SES entries with normalised status labels.

### Line Items Tab

19. Line Items table renders all PO lines with all required columns. Line Number column is non-sortable; PO Number, Supplier, Date, Amount, and Status columns are sortable.
20. Expanding a line row reveals all coding and delivery fields. Rows collapse back cleanly without page reload. "GR Required" shows a check icon (true) or dash (false).

### Goods Receipts Tab

21. GRN/SES table renders all entries with the correct type label. SES entries sourced from SAP display their status as "Available" regardless of raw ERP label.
22. Delivery Note column is blank where no delivery note was recorded — it does not display "null" or "undefined."

### Activity Tab

23. Activity feed renders events in chronological order with colour-coded type icons.
24. Date range filter limits events to the selected window. Custom date range allows a calendar date picker. Event type filter shows only events of the selected type. Both filters compose.

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | May 28, 2026 | Product Team | Initial Epic — PO list with KPI strip (Total POs, Open Value, Partially Matched, Expiring Soon), Status filter pills (Open, Partially Matched, Fully Matched, Closed, Cancelled, Blocked), Entity Scope selector (grouped by region), ERP sync, Export, row actions; PO Detail with five KPI tiles and four tabs: Overview (PO Details card, Financial Summary, Header Charges, Matched Invoices, GRN Summary), Line Items (expandable rows with GL/CC/WBS/Tax/GR coding), Goods Receipts (GRN/SES table with normalised labels), Activity (filterable event feed). Status colour conventions including Fully Matched in brand magenta and Blocked/Cancelled dimmed rows. |

---

> **Out of scope for this Epic:** Creating or editing POs from within Alevate — POs are read-only and sourced exclusively from the ERP. PO approval workflows. Three-way matching engine logic and configuration (managed in Business Rules → Matching). Supplier-facing PO visibility through the portal. Blanket PO release order management. PO-level budget checking or commitment accounting.
