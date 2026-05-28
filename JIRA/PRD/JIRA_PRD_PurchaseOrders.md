# PRD: Purchase Orders — PO Management & Matching Visibility

---

## Document Header

| Field | Value |
|-------|-------|
| Feature Name | Purchase Orders — PO Management & Matching Visibility |
| Epic Reference | AP2.0-EPIC-PurchaseOrders (JIRA/Epic/JIRA_EPIC_PurchaseOrders.md) |
| Prototype Reference | https://workspace.mohanrajasivaku.replit.app/purchase-orders |
| PRD Version | v1.0 |
| Author | Product Owner |
| Approved by | Mohan |
| Status | Draft |
| Date | May 28, 2026 |
| Engineering Counterpart | Kaushal |

---

## Section 1 — Feature Overview

The Purchase Orders module provides AP teams with a unified, read-only view of all POs synced from connected ERP systems, giving invoice processors the matching context they need without requiring ERP access. The list view surfaces PO status, commitment levels, matching progress, and ERP source across all entities in a filterable, searchable table with four KPI cards that double as quick filters. The PO Detail view organises all relevant purchasing data into four tabs — Overview, Line Items, Goods Receipts, and Activity — enabling AP Specialists and Matching Analysts to understand exactly how much has been invoiced against each PO, what goods or services have been received, and whether the PO is still open, expiring, or blocked. All data is ERP-sourced and read-only; Alevate does not create or modify PO records.

---

## Section 2 — Open Questions

| # | Question | Owner | Target Date | Status |
|---|----------|-------|-------------|--------|
| 1 | Should "Expiring Soon" be configurable (e.g., admin sets the threshold in days), or is 30 days a fixed system default? | Mohan | TBD | Open |
| 2 | Should the Matched Invoices card in the Overview tab be clickable per row (navigating to the invoice detail), and if so, which users have permission to navigate to invoices from this surface? | Mohan | TBD | Open |
| 3 | Should the Activity tab on PO Detail surface events originating in the ERP (e.g., "PO amended in SAP"), or only events that occurred within Alevate (e.g., "Invoice matched to this PO")? | Mohan | TBD | Open |
| 4 | Is the "Flag" action on a PO row intended to create a task in Resolution Center, or is it an internal-only flag with no downstream workflow? | Mohan | TBD | Open |
| 5 | Should the GR Required field on line items be editable in Alevate (to override ERP configuration per line), or is it always read-only? | Mohan | TBD | Open |
| 6 | Should Blanket PO release orders be visible as child records under the parent Blanket PO, or are they treated as independent PO records? | Mohan | TBD | Open |
| 7 | For the Entity Scope selector, should the default state be "all entities" or the user's assigned entities? | Mohan | TBD | Open |

---

## Section 3 — Business Scenario

**Current state:** When an invoice arrives referencing a PO, the AP Specialist must switch to the ERP, locate the PO, navigate through screens to check remaining commitment, line-item detail, and GRN status — then return to the AP tool to continue processing. This requires ERP access credentials that many AP team members don't have, creating dependency on Procurement or ERP users who must respond to ad-hoc lookup requests throughout the day.

**Who the users are:** The primary users are AP Specialists and Matching Analysts, who need PO context during invoice processing. AP Managers use the list view to monitor open commitment, partially matched POs, and expiring orders. Finance Controllers reference the Financial Summary and Goods Receipts data during period-close reviews.

**Trigger:** A user opens the Purchase Orders module to: look up a specific PO referenced on an incoming invoice, check how much open commitment remains on a supplier's PO, investigate why a matching exception occurred, confirm that a GRN has been posted before approving a goods-based invoice, or identify POs expiring before the end of the quarter.

**End state:** The AP Specialist can search for any PO by number or supplier name in seconds. The detail page tells them immediately: the total commitment, how much has been invoiced, what remains, how many lines are matched, and whether goods or services have been received. Blocked or cancelled POs are visually flagged in the list. Expiring POs surface in the KPI strip. No ERP login is required for any of this.

---

## Section 4 — Key Requirements / Flows

---

### Flow 1 — PO List View, KPI Cards, and Filtering

**Requirement:** Users can view all POs in a filterable table. Four KPI cards above the table double as quick filters. Status filter pills and a search bar compose to narrow results. Entity scope limits visibility to selected company codes.

**Flow Steps:**

1. User navigates to Purchase Orders from the sidebar.
2. Four KPI cards render at the top: **Total POs** (all POs count), **Open Value** (sum of remaining open amounts), **Partially Matched** (count), **Expiring Soon** (count of POs expiring within 30 days). Each is clickable.
3. User clicks the "Partially Matched" KPI card — the status filter automatically applies "Partially Matched" and the table updates.
4. User types a supplier name in the search bar — results filter to POs from that supplier. Search also matches on PO Number and Vendor ID.
5. User opens the Entity Scope selector — a popover shows all entities grouped by region (AMERICAS, EMEA, APAC), each with entity code, entity name, and ERP badge. User selects two entities — the table shows only POs assigned to those entities.
6. User activates the "Open" and "Partially Matched" status pills simultaneously — the table shows POs with either status (OR logic).
7. Blocked and Cancelled PO rows render visually distinct: 60% opacity and a red left-border indicator.
8. User clicks ⋯ on a PO row — action menu shows: View Detail, View Matched Invoices, View Supplier, Flag. "View Supplier" navigates to the Supplier 360 profile for that PO's supplier.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/purchase-orders

---

### Flow 2 — PO Detail: Header and KPI Tiles

**Requirement:** Clicking a PO row opens the PO Detail page. The header provides identity, status, and ERP context. Five KPI tiles give an immediate financial and matching summary.

**Flow Steps:**

1. User clicks a PO row — navigates to `/purchase-orders/:poId`.
2. The header displays: PO avatar (gradient circle with "PO" text), PO Number in large heading with a **Copy** button, Supplier Name (clickable link to Supplier 360), Status badge, Type badge, Entity (code + name), Last Synced timestamp, Created By.
3. Header action buttons: **Export** and **More Actions** dropdown.
4. Five KPI tiles render below the header:
   - **PO Value (Net):** Total net commitment.
   - **Invoiced to Date:** Amount invoiced + percentage of total (e.g., "$45,000 / 60%").
   - **Remaining Open:** Outstanding balance — rendered green when positive.
   - **Line Items:** Total lines count with matched vs. open breakdown.
   - **GRN Count:** Total goods receipts with last receipt date.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/purchase-orders

---

### Flow 3 — PO Detail: Overview Tab

**Requirement:** The Overview tab presents the complete read-only PO header, financial summary, matched invoices, and goods receipt summary in a single scrollable view.

**Flow Steps:**

1. User opens the Overview tab (default on load).
2. **PO Details card** (all ERP-sourced, read-only): PO Number, PO Date, Company Code, Plant, Purchasing Org, Purchasing Group, Payment Terms (code + description), Incoterms (code + description + hover tooltip), Currency, Exchange Rate, Header Note, Created By, ERP System, PO Start Date, and PO Expiry Date.
3. If the PO Expiry Date is in the past, an amber `AlertTriangle` icon renders adjacent to the expiry date field as a visual alert.
4. **Financial Summary section:** Net Value, Tax, Gross Value, Invoiced to Date, Remaining Open. Below this, a **Header Charges sub-table** lists header-level charges (e.g., Freight $500, Insurance $200) where present.
5. **Matched Invoices card:** Lists all invoices matched to this PO. Each row shows: Invoice Number, Status badge, Amount, and Type badge (Credit Note, Prepayment, Standard, etc.).
6. **Goods Receipts Summary:** Lists recent GRN/SES entries with normalised status labels.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/purchase-orders

---

### Flow 4 — PO Detail: Line Items Tab

**Requirement:** The Line Items tab displays all PO lines with quantity, pricing, and matching status. Each line is expandable to reveal GL coding, tax, and delivery fields.

**Flow Steps:**

1. User opens the Line Items tab.
2. The table renders all PO lines. Columns: Line #, Description, Type, Qty Ordered, UOM, Unit Price, Net Value, Qty Received, Qty Invoiced, Qty Open, Status.
3. User clicks a line row to expand it — an expanded section reveals additional fields: GL Account (code + name), Cost Center, Profit Center, WBS Element, Internal Order (with tooltip explaining the field), Tax Code, Base UOM, UOM Conversion Factor, Delivery Date, Plant, Line Note, **GR Required** (green check = required, dash = not required), **Invoice Policy** (pill badge — e.g., "PO-Based").
4. User clicks the expanded row again — it collapses cleanly.
5. All fields are read-only. No edit controls are present on any line field.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/purchase-orders

---

### Flow 5 — PO Detail: Goods Receipts Tab

**Requirement:** The Goods Receipts tab shows all GRN and SES entries for the PO. SES status labels are normalised from ERP values to AP-readable language.

**Flow Steps:**

1. User opens the Goods Receipts tab.
2. The table displays all receipt entries. Columns: GRN/SES Number, Type (Goods Receipt / Service Entry), Date, PO Line Reference, Material or Service Description, Quantity, UOM, Plant, Delivery Note, Receipt Status.
3. Goods Receipt type shows GRN numbers. Service Entry type shows SES numbers.
4. A SES entry with an ERP status of "Accepted" renders in Alevate as "Available." Other ERP-specific status labels are normalised to AP-readable equivalents.
5. Where no Delivery Note was recorded, the cell is blank — not "null" or "—".

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/purchase-orders

---

### Flow 6 — PO Detail: Activity Tab

**Requirement:** The Activity tab displays a filterable, colour-coded event feed covering all PO-related events in Alevate, including matching events and exception flags.

**Flow Steps:**

1. User opens the Activity tab.
2. Events render chronologically. Each entry shows: colour-coded event type icon, event title, detail text, and timestamp.
3. User selects "Last 30 Days" from the date range filter — only events within that window are shown.
4. User selects a custom date range using the calendar date picker — the feed updates to the selected window.
5. User selects an event type filter (e.g., "Match") — only matching events are shown. Date range and type filters compose.
6. Events are read-only — no editing or deletion controls are present.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/purchase-orders

---

## Section 5 — Acceptance Criteria

### PO List View

- [ ] All PO rows render with correct column data. PO Type badges are colour-distinct for all five types: Standard, Blanket, Service, Capital, Framework.
- [ ] Status badge colours: Open (green), Partially Matched (amber), Fully Matched (brand magenta #FA1468 with white text), Closed (grey), Cancelled (red), Blocked (red).
- [ ] Blocked and Cancelled rows render at 60% opacity with a red left-border indicator. These rows are still clickable and navigate to the detail page.
- [ ] Matched column progress bar: green at 100%, amber when partially matched, grey at 0%. Text shows "X/Y lines" matched.
- [ ] Status filter pills operate with OR logic — selecting multiple statuses shows POs matching any of the selected statuses.
- [ ] KPI cards are clickable: Total POs clears all filters; Open Value filters to "Open"; Partially Matched filters to "Partially Matched"; Expiring Soon filters to POs with expiry date within 30 days.
- [ ] Entity Scope selector groups entities correctly by region with entity code, entity name, and ERP badge per item. Selecting entities filters the table without page reload.
- [ ] "Sync from ERP" shows a loading spinner during the action.
- [ ] Row action menu: View Detail, View Matched Invoices, View Supplier, Flag. "View Supplier" correctly navigates to the Supplier 360 profile for that PO's supplier.
- [ ] "Export" downloads a file of the currently visible PO list, respecting active filter state.

### PO Detail — Header and KPIs

- [ ] PO Number copy button shows a brief "Copied" tooltip state and copies to clipboard.
- [ ] Supplier Name is a clickable link that navigates to the correct Supplier 360 profile.
- [ ] "Invoiced to Date" KPI tile displays both the monetary value and the percentage of total PO commitment.
- [ ] "Remaining Open" value renders in green when greater than zero.
- [ ] "Line Items" KPI tile shows both the total line count and the matched vs. open breakdown.

### Overview Tab

- [ ] All PO Details card fields are read-only. No edit controls are present anywhere on the tab. Incoterms field shows a tooltip on hover with the full description.
- [ ] Amber `AlertTriangle` icon renders adjacent to the Expiry Date field when the date is in the past.
- [ ] Financial Summary values correctly reflect: Gross Value = Net Value + Tax. Remaining Open = Gross Value − Invoiced to Date.
- [ ] Header Charges sub-table renders all header-level charges where present. When no header charges exist, the sub-table section is not rendered.
- [ ] Matched Invoices card lists all linked invoices with Invoice Number, Status badge, Amount, and Type badge per row.

### Line Items Tab

- [ ] Line Items table renders all lines. Expanding a row reveals all additional fields without page reload. Collapsing a row returns to the compact state cleanly.
- [ ] "GR Required" in the expanded row shows a green check when true and a dash (—) when false.
- [ ] "Invoice Policy" in the expanded row shows a pill badge with the correct policy label.
- [ ] All fields in the expanded row are read-only. No edit controls are present.
- [ ] Internal Order field shows a tooltip on hover explaining the field's purpose.

### Goods Receipts Tab

- [ ] All GRN and SES entries render with correct Type labels: "Goods Receipt" for GRN entries, "Service Entry" for SES entries.
- [ ] SES entries with ERP status "Accepted" display as "Available" in the Receipt Status column.
- [ ] Delivery Note cell is blank (not "null" or "—" or "undefined") when no delivery note was recorded.

### Activity Tab

- [ ] Activity feed renders events chronologically with colour-coded type icons. Each entry shows event title, detail, and timestamp.
- [ ] Date range filter correctly limits events. Custom date range shows a calendar picker.
- [ ] Event type filter shows only events of the selected type. Date range and event type filters compose correctly.
- [ ] No editing or deletion controls are present in the activity feed.

---

## Section 6 — Out of Scope

- Creating or editing POs from within Alevate — all PO data is read-only and sourced exclusively from connected ERPs.
- PO approval and amendment workflows within Alevate.
- Three-way matching engine configuration and rules — managed in Business Rules → Matching.
- Supplier-facing PO visibility through the Supplier Portal.
- Blanket PO release order management and scheduling.
- PO-level budget checking or commitment accounting.
- GRN creation or Service Entry confirmation from within Alevate.
- PO change order history or amendment tracking.

---

## Section 7 — UX Expectations & Interaction Notes

### Validation Rules

There are no user-editable fields in the Purchase Orders module. All data is read-only and ERP-sourced. The following interaction constraints apply:

| Interaction | Constraint |
|-------------|------------|
| Copy PO Number | Shows "Copied" tooltip for ~1.5 seconds then resets |
| Export | Exports only the currently visible rows, honouring active search and filter state |
| Flag action | Shows a confirmation prompt before flagging |
| Entity Scope selector | Selecting no entities defaults to showing all entities |

### Interaction Patterns

- KPI cards act as filter shortcuts. Clicking a KPI card applies its corresponding filter and visually activates the related status pill. The active KPI card is visually distinguished (e.g., border highlight).
- Status filter pills use OR logic — this is intentional and different from the Suppliers module filter panel which uses AND logic. The difference exists because PO status is mutually exclusive per record, whereas Supplier filters span different dimensions.
- Blocked and Cancelled rows are still navigable — clicking them opens the detail page. The visual dimming is informational only, not a navigation restriction.
- The Matched column progress bar uses three distinct visual states: green (100% matched), amber (1%–99%), grey (0%). The text label "X/Y lines" always accompanies the bar regardless of state.
- The PO avatar in the detail header is a static gradient circle with "PO" text — it is not an image upload and has no upload interaction.
- Tooltips are used extensively on read-only fields (Incoterms, Tax Code, Internal Order) to provide field-level context without cluttering the UI with descriptions. Tooltips appear on hover only — never shown by default.
- The `AlertTriangle` icon on expired POs is amber/yellow and appears only on the Expiry Date field — not as a banner or overlay on the card.

### Edge Cases & Empty States

- If a PO has no matched invoices, the Matched Invoices card shows: "No invoices matched to this PO yet."
- If a PO has no GRNs, the Goods Receipts Summary on the Overview tab and the Goods Receipts tab both show: "No goods receipts recorded for this PO."
- If a PO has no header charges, the Header Charges sub-table in the Financial Summary section is not rendered.
- If a PO has no Activity events, the Activity tab shows: "No activity recorded for this PO yet."
- If the PO list search returns no results, the table body shows: "No purchase orders match your search." with a "Clear Search" link.
- If no KPI card filter or status pill is active and the search is empty, all POs are shown (no implicit filtering).
- A PO with "Fully Matched" status and zero Remaining Open value shows the Remaining Open KPI tile in its default colour (not an alert state), since full matching is the expected successful state.

---

## Section 8 — Integration & Dependency Notes

| Dependency | Nature | Impact on Feature | Owner |
|------------|--------|-------------------|-------|
| ERP Sync Service | PO header, line items, and GRNs are synced from SAP, Oracle, NetSuite, D365, Business Central | All PO data accuracy depends on the sync service. No PO data can be created or edited from within Alevate | Engineering |
| Invoice Processing Engine | "Invoiced to Date" KPI and Matched Invoices card derive from invoices linked to the PO via the matching engine | Matching data accuracy depends on the invoice-to-PO linkage being maintained correctly in the data model | Engineering |
| Supplier Master (Suppliers module) | PO rows display supplier identity data (avatar, name, vendor ID, country flag). "View Supplier" navigates to the Supplier 360 | Supplier data must be consistent between the Supplier Master and PO supplier references | Engineering |
| Entity Management Module | Entity Scope selector references entities from the Entity Management module | Entity list in the scope selector must stay in sync with the entity registry | Engineering |
| Goods Receipt / SES System | GRN and SES entries are sourced from the ERP's goods movement and service confirmation data | GRN Count KPI and Goods Receipts tab depend on this data being included in the PO sync payload | Engineering |

---

## Section 9 — Prototype Reference Log

| Version | Date | URL | What Changed | Approved by |
|---------|------|-----|-------------|-------------|
| v1.0 | May 28, 2026 | https://workspace.mohanrajasivaku.replit.app/purchase-orders | Initial prototype — PO list with KPI strip, status filter pills, entity scope selector (grouped by region), ERP sync, export, row actions; PO Detail with header KPI tiles and four tabs: Overview (PO Details card, Financial Summary, Header Charges, Matched Invoices, GRN Summary), Line Items (expandable with GL/CC/WBS/Tax/GR coding), Goods Receipts (normalised SES labels), Activity (filterable event feed). Status colour conventions including Fully Matched in brand magenta and Blocked/Cancelled dimmed rows. | Mohan |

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
