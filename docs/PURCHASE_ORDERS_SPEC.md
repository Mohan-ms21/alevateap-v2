# Purchase Orders Module — Functional Specification

> **Version:** 1.0
> **Last Updated:** March 2026
> **Routes:** `/purchase-orders` (list), `/purchase-orders/:poId` (detail)
> **Primary Components:** `PurchaseOrders.tsx` (756 lines), `PODetail.tsx` (1,567 lines)
> **Data File:** `client/src/data/poMockData.ts` (1,933 lines)
> **Mock Data:** 27 POs in list, all 27 with unique detail records

---

## 1. Overview

The Purchase Orders module provides a complete PO management experience for Alevate AP. Purchase Orders are ERP-owned master data that are synced from SAP, Oracle, and NetSuite — they cannot be created or edited in Alevate. The module provides two views:

1. **PO List Page** — A filterable, sortable grid of all POs across entities and ERP systems, with KPI tiles, entity scoping, status filters, and sort controls.
2. **PO Detail Page** — A deep-dive, 4-tab view of a single PO covering overview, line items, goods receipts, and activity history.

The module does not currently consume the `aiMode` setting from `SettingsContext`.

---

## 2. Component Architecture

| Component | File | Lines | Responsibility |
|-----------|------|-------|----------------|
| `PurchaseOrders` | `client/src/pages/PurchaseOrders.tsx` | 756 | List page with KPIs, filters, table, pagination |
| `PODetail` | `client/src/pages/PODetail.tsx` | 1,567 | 4-tab detail page with full PO breakdown |
| Mock Data | `client/src/data/poMockData.ts` | 1,933 | TypeScript interfaces + 27 complete PO detail records |

---

## 3. TypeScript Interfaces

### 3.1 PO List Types

```typescript
type POStatus = "Open" | "Partially Matched" | "Fully Matched" | "Closed" | "Cancelled" | "Blocked";
type POType = "Standard" | "Blanket" | "Service" | "Capital" | "Framework";
type ERPSystem = "SAP" | "Oracle" | "NetSuite";
type SortField = "poNumber" | "supplier" | "date" | "amount" | "status" | null;
type SortDirection = "asc" | "desc";

interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplier: string;
  vendorId: string;
  country: string;
  poType: POType;
  date: string;
  dateSort: number;
  amount: number;
  currency: string;
  matchedLines: number;
  totalLines: number;
  status: POStatus;
  erpSystem: ERPSystem;
  companyCode: string;
  validityEnd: string;
  validityEndSort: number;
  remainingOpen: number;
}
```

### 3.2 PO Detail Types (from `poMockData.ts`)

```typescript
interface POLineItem {
  lineNumber: string;
  materialDescription: string;
  materialNumber?: string;
  lineType: string;
  quantityOrdered: number;
  orderUom: string;
  baseUom?: string | null;
  uomConversionFactor?: number | null;
  grIndicator: boolean;
  lineMatchingPolicy: "invoice_expected" | "receipt_only" | "prepayment" | null;
  netUnitPrice: number;
  netLineValue: number;
  quantityReceived: number;
  quantityInvoiced: number;
  quantityOpen: number;
  lineStatus: string;
  glAccount?: string;
  glAccountName?: string;
  costCenter?: string;
  profitCenter?: string;
  wbsElement?: string;
  internalOrder?: string;
  taxCode?: string;
  taxCodeName?: string;
  deliveryDate?: string;
  plant?: string;
  storageLocation?: string;
  freeText?: string;
}

interface GRNEntry {
  grnNumber: string;
  type: "Goods Receipt" | "Service Entry";
  grnDate: string;
  poLineReference: string;
  materialReceived: string;
  quantityReceived: number;
  confirmationUom: string;
  plant: string;
  deliveryNote: string;
  grnStatus: string;
}

interface MatchedInvoice {
  invoiceNumber: string;
  amount: number;
  status: string;
  date: string;
  invoiceType?: "standard" | "credit_note" | "down_payment_request" | "prepayment_final";
  hasCredits?: boolean;
  downPaymentRefDocNumber?: string;
}

interface ActivityEvent {
  type: string;
  title: string;
  detail: string;
  timestamp: string;
}

interface POData {
  poNumber: string;
  poType: string;
  poDate: string;
  poStatus: string;
  supplierName: string;
  vendorId: string;
  country: string;
  countryCode: string;
  erpSystemId: string;
  companyCode: string;
  companyName: string;
  plant: string;
  purchasingOrg: string;
  purchasingGroup: string;
  paymentTerms: string;
  paymentTermsDesc: string;
  incoterms: string;
  incotermsDesc: string;
  currency: string;
  exchangeRate: string;
  headerNote: string;
  createdBy: string;
  createdDate: string;
  poStartDate: string | null;
  poExpiryDate: string | null;
  lastSynced: string;
  totalNetValue: number;
  totalTax: number;
  totalGrossValue: number;
  totalInvoicedToDate: number;
  remainingOpenValue: number;
  invoicedPercent: number;
  lineItems: POLineItem[];
  grns: GRNEntry[];
  matchedInvoices: MatchedInvoice[];
  activity: ActivityEvent[];
  supplierEmail: string;
  lastMatchedInvoice?: string;
  lastMatchedDate?: string;
  lastGrnDate?: string;
  poHeaderBuffer?: number | null;
  poHeaderCharges?: { chargeType: string; chargeAmount: number; currency: string }[];
  poDefaultTaxCode?: string | null;
}
```

---

## 4. PO List Page

**Route:** `/purchase-orders`

### 4.1 Page Layout

```
┌──────────────────────────────────────────────────────────────┐
│  Header: "Purchase Orders" + "Sync from ERP" + Export        │
├──────────────────────────────────────────────────────────────┤
│  KPI Strip: 4 clickable cards                                │
├──────────────────────────────────────────────────────────────┤
│  Toolbar: Entity Scope | Search | Status Pill Filters        │
├──────────────────────────────────────────────────────────────┤
│  Data Table (sortable columns)                               │
├──────────────────────────────────────────────────────────────┤
│  Pagination: "Showing X of Y" + Prev/Next                   │
├──────────────────────────────────────────────────────────────┤
│  Info Label: "Purchase orders are synced from your ERP..."   │
└──────────────────────────────────────────────────────────────┘
```

### 4.2 KPI Tiles (4 Cards)

| # | Metric | Icon | Computation | Click Action |
|---|--------|------|-------------|--------------|
| 1 | Total POs | `ShoppingCart` | Count of all POs | Clears filters |
| 2 | Open Value | `DollarSign` | Sum of `remainingOpen` where status = "Open" | Filters to Open |
| 3 | Partially Matched | `AlertTriangle` | Count where status = "Partially Matched" | Filters to Partially Matched |
| 4 | Expiring Soon | `Clock` | POs with `validityEnd` within 30 days | Filters to expiring |

KPI cards are keyboard-accessible (focusable with Enter/Space activation).

### 4.3 Toolbar Controls

#### Entity Scope Selector
- Popover with region-grouped company codes (AMERICAS, EMEA, APAC)
- Each entity shows code, name, and ERP badge
- Checkbox per entity; "Global (All Entities)" default

#### Search
- Full-width input filtering by PO number, Supplier name, or Vendor ID
- Debounced client-side filtering

#### Status Pill Filters
- Multi-select toggle pills: All, Open, Partially Matched, Fully Matched, Closed, Cancelled, Blocked
- "All" clears other selections
- Multiple statuses can be active simultaneously

### 4.4 Data Table Columns

| # | Column | Content | Sortable |
|---|--------|---------|----------|
| 1 | PO Number | Monospace, bold, with `ShoppingCart` icon | Yes |
| 2 | Supplier | Avatar (initials) + Name + Vendor ID (muted) + Country flag | Yes |
| 3 | Type | Color-coded pill badge | No |
| 4 | Date | PO creation date | Yes |
| 5 | Amount | Formatted with currency symbol | Yes |
| 6 | Matched | Progress bar + "X/Y lines" count | No |
| 7 | Status | Color-coded badge | Yes |
| 8 | ERP | Branded badge (SAP/Oracle/NetSuite) | No |
| 9 | Actions | 3-dot dropdown menu | No |

#### PO Type Badge Colors (List Page — Tailwind classes)

| Type | Light Mode | Dark Mode |
|------|------------|-----------|
| Standard | `bg-gray-100 text-gray-700` | `bg-gray-800 text-gray-300` |
| Blanket | `bg-blue-100 text-blue-700` | `bg-blue-900/30 text-blue-400` |
| Service | `bg-purple-100 text-purple-700` | `bg-purple-900/30 text-purple-400` |
| Capital | `bg-amber-100 text-amber-700` | `bg-amber-900/30 text-amber-400` |
| Framework | `bg-teal-100 text-teal-700` | `bg-teal-900/30 text-teal-400` |

#### PO Type Badge Colors (Detail Page — Hex values)

| Type | Background | Text Color |
|------|------------|------------|
| Standard | `#F3F4F6` | `#4B5563` |
| Blanket | `#DBEAFE` | `#2563EB` |
| Contract | `#E0E7FF` | `#4338CA` |
| Service | `#EDE9FE` | `#7C3AED` |
| Capital | `#FEF3C7` | `#B45309` |
| Consignment | `#CCFBF1` | `#0F766E` |
| Return | `#FEE2E2` | `#DC2626` |

Note: The detail page supports more PO types than the list page (Contract, Consignment, Return are future types). Framework POs fall back to the Standard hex color on the detail page since there is no explicit Framework mapping in the hex map.

#### PO Status Badge Colors

| Status | Light Mode | Dark Mode |
|--------|------------|-----------|
| Open | `bg-green-100 text-green-700` | `bg-green-900/30 text-green-400` |
| Partially Matched | `bg-yellow-100 text-yellow-700` | `bg-yellow-900/30 text-yellow-400` |
| Fully Matched | `bg-[#FA1468] text-white` | Same (brand magenta) |
| Closed | `bg-gray-100 text-gray-600` | `bg-gray-800 text-gray-400` |
| Cancelled | `bg-red-100 text-red-600` | `bg-red-900/30 text-red-400` |
| Blocked | `bg-red-100 text-red-600` | `bg-red-900/30 text-red-400` |

#### ERP System Badges

| ERP | Background | Text |
|-----|------------|------|
| SAP | `bg-blue-100` | `text-blue-800` |
| Oracle | `bg-red-100` | `text-red-800` |
| NetSuite | `bg-purple-100` | `text-purple-800` |

#### Row Behaviors
- Click navigates to `/purchase-orders/{poId}`
- Blocked/Cancelled rows shown at 60% opacity with red left border
- data-testid: `row-po-{poId}`

#### Actions Dropdown
- View PO Detail
- View Matched Invoices
- View Supplier Profile
- Flag for Review

### 4.5 Sorting

Default sort: Date descending. Sortable columns: PO Number, Supplier, Date, Amount, Status.

Sort indicator: `ArrowUp` / `ArrowDown` icon on active column, `ArrowUpDown` on inactive sortable columns.

### 4.6 Pagination

- 25 rows per page
- "Showing X-Y of Z purchase orders" counter
- Previous / Next buttons with disabled states at boundaries

### 4.7 Info Label

Muted text at bottom: "Purchase orders are synced from your ERP system. New POs will appear after the next scheduled sync."

No "Create PO" button exists — POs are ERP-owned.

---

## 5. PO Detail Page

**Route:** `/purchase-orders/:poId`
**Lookup:** `poId` param used as key into `mockPOData` record from `poMockData.ts`. If not found, shows "Purchase Order Not Found" state with back button to list.

### 5.1 Page Header

```
┌──────────────────────────────────────────────────────────────┐
│  Breadcrumb: Purchase Orders > PO-2024-XXXX                 │
├──────────────────────────────────────────────────────────────┤
│  [56px PO Icon]  PO-2024-XXXX  [Copy] [Type Badge]          │
│                  Supplier Name (link) | V-XXXX | Country     │
│                  ERP Badge | Status Badge                    │
│                  Last synced: Today, 09:41 AM | US-100 North │
│                  America HQ | Created: Mar 10, 2024 by buyer │
├──────────────────────────────────────────────────────────────┤
│  KPI Strip: 5 tiles                                          │
├──────────────────────────────────────────────────────────────┤
│  [Export] [More Actions ▾]                                   │
├──────────────────────────────────────────────────────────────┤
│  Tab Bar: Overview | Line Items | Goods Receipts | Activity  │
└──────────────────────────────────────────────────────────────┘
```

#### Header Elements
- **PO Icon:** 56px gradient circle with "PO" text
- **PO Number:** Large font, monospace, with copy-to-clipboard button
- **Type Badge:** Color-coded (see PO Type Badge Colors above)
- **Supplier Link:** Clickable, navigates to `/suppliers/{vendorId}`
- **Vendor ID:** Monospace, muted
- **Country:** Flag + code
- **ERP Badge:** Branded badge
- **Status Badge:** Color-coded
- **Meta Row:** Last synced timestamp, entity code + name, created date + username

#### Header KPI Tiles (5)

| # | Metric | Source | Format |
|---|--------|--------|--------|
| 1 | PO Value (Net) | `totalNetValue` | Currency with symbol |
| 2 | Invoiced to Date | `totalInvoicedToDate` / `invoicedPercent` | Currency + percentage |
| 3 | Remaining Open | `remainingOpenValue` | Currency |
| 4 | Line Items | `lineItems.length` | Count |
| 5 | GRN Count | `grns.length` | Count |

#### Action Buttons
- **Export:** Download button
- **More Actions Dropdown:** View Matched Invoices, View Supplier Profile, Flag for Review

### 5.2 Tab Bar (4 Tabs)

Sticky tab bar with ARIA `tablist` / `tab` semantics.

| # | Tab | Label | Description |
|---|-----|-------|-------------|
| 1 | overview | Overview | Two-column summary layout |
| 2 | lineItems | Line Items | Full-width table with expandable rows |
| 3 | goodsReceipts | Goods Receipts | GRN/SES table |
| 4 | activity | Activity | Chronological event feed with filters |

---

### 5.3 Overview Tab

Two-column layout (60% / 40%).

**Left Column:**
1. **PO Details Card** — Read-only 2-column grid with lock icons on all fields:
   - Company Code, Company Name
   - Plant, Purchasing Org, Purchasing Group
   - Payment Terms (code + description)
   - Incoterms (code + description, with tooltip)
   - Currency, Exchange Rate
   - PO Start Date, PO Expiry Date (split from single VALIDITY field)
     - Expiry shows amber `AlertTriangle` icon when expired
     - Tooltip on label: "The PO's contractual expiry date"
     - Displays "—" when null
   - PO Type (rendered as color-coded badge)
   - PO Header Buffer (with tooltip: "Tolerance buffer for header-level value overages")
   - Default Tax Code (with tooltip)
   - Header Note

2. **Supplier Card** — Compact card with:
   - Avatar (initials, gradient)
   - Supplier name (link to profile)
   - Vendor ID, Country, Email

3. **Financial Summary Card:**
   - Progress bar (invoiced % of total)
   - Net Value, Tax, Gross Value breakdown
   - Invoiced to Date, Remaining Open
   - **Header Charges Sub-table** (if any):
     - Rows with icons: Freight, Insurance, Handling, Other
     - Charge type, amount, currency

**Right Column:**
1. **Matching Status Card:**
   - Invoiced percentage with progress bar
   - Last matched invoice number + date
   - Last GRN date

2. **Matched Invoices Card:**
   - List of matched invoices with amount and status badge
   - Invoice type badges:
     - `standard`: Default (no special badge)
     - `credit_note`: Pink badge
     - `down_payment_request`: Indigo badge
     - `prepayment_final`: Blue badge with "incl. DP clearing" text
   - Down payment reference doc number when applicable

3. **Goods Receipts Summary Card:**
   - List of GRNs with normalised status labels:
     - GR "Posted" → "Available" (green)
     - "Reversed" / "Cancelled" → "Reversed" (red)
     - SES "Open" → "Pending Approval" (amber + tooltip)
     - SES "Accepted" → "Available" (green)
     - SES "Rejected" → "Rejected" (red)

---

### 5.4 Line Items Tab

Full-width table with expandable rows.

#### Table Columns

| # | Column | Content |
|---|--------|---------|
| 1 | (expand toggle) | Chevron icon |
| 2 | Line | Line number (monospace) |
| 3 | Description | Material description |
| 4 | Type | Line type (Item / Service) |
| 5 | Qty Ordered | Quantity ordered (separate from UOM) |
| 6 | UOM | Order unit of measure (separate from Qty) |
| 7 | Unit Price | Net unit price with currency |
| 8 | Net Value | Net line value with currency |
| 9 | Qty Received | Quantity received |
| 10 | Qty Invoiced | Quantity invoiced |
| 11 | Qty Open | Quantity open |
| 12 | Status | Line status badge |

#### Expanded Row Detail (colSpan: 12)

| Field | Display |
|-------|---------|
| GL Account | Code + Name (monospace) |
| Cost Center | Code |
| Profit Center | Code |
| WBS Element | Code (if present) |
| Internal Order | Code + tooltip explaining purpose |
| Tax Code | Code + Name |
| Base UOM | Unit of measure |
| UOM Conversion | "1 [orderUom] = [factor] [baseUom]" — conditionally shown only when `orderUom !== baseUom` and `baseUom` is not null |
| Delivery Date | Date string |
| Plant | Plant code |
| Line Note | Free text (renamed from "Free Text") |
| GR Required | Check icon (green) or dash icon (grey) + tooltip explaining 2-way vs 3-way matching |
| Invoice Policy | Color-coded pill: "Invoice Expected" (blue), "Receipt Only" (green), "Prepayment" (indigo), or "—" if null |

#### Line Status Values

| Status | Badge Style |
|--------|-------------|
| Fully Invoiced | Green |
| Partially Invoiced | Yellow/Amber |
| Open | Grey |
| Cancelled | Red |

#### Matching Engine Reference (Section 12)

A matching engine comment block is embedded in the expanded row, referencing:
- **2-Way Match:** PO ↔ Invoice (when `grIndicator` is `false`)
- **3-Way Match:** PO ↔ GR/SES ↔ Invoice (when `grIndicator` is `true`)
- Tolerance checks: Quantity, Price, Tax, UOM compatibility

#### Footer Row
- Total footer row with `colSpan={7}` showing "Total" label and aggregate net value

---

### 5.5 Goods Receipts Tab

Full-width GRN table with separate Qty and UOM columns.

#### Table Columns

| # | Column | Content |
|---|--------|---------|
| 1 | GRN/SES # | Receipt number (monospace) |
| 2 | Type | "Goods Receipt" or "Service Entry" |
| 3 | Date | Receipt date |
| 4 | PO Line | Line reference |
| 5 | Material / Service | Description of what was received |
| 6 | Qty | Quantity received (separate column) |
| 7 | UOM | Confirmation UOM (separate column) |
| 8 | Plant | Plant code |
| 9 | Delivery Note | Note reference or "—" |
| 10 | Receipt Status | Normalised status label |

#### Status Normalisation

| Raw Status | Display Label | Color | Notes |
|------------|---------------|-------|-------|
| GR "Posted" | "Available" | Green | Standard goods receipt |
| "Reversed" / "Cancelled" | "Reversed" | Red | Cancelled receipt |
| SES "Open" | "Pending Approval" | Amber | Tooltip: "Awaiting manager approval" |
| SES "Accepted" | "Available" | Green | Approved service entry |
| SES "Rejected" | "Rejected" | Red | Rejected service entry |

#### Empty State
- `Package` icon with "No goods receipts recorded for this PO" message

---

### 5.6 Activity Tab

#### Filters
- **Date Range:** 7d / 30d / 90d / Custom (date picker)
- **Event Type:** All / Invoice / Match / Exception / Down Payment / System

Exception filter includes event types: `pending_gr`, `unexpected_invoice_line`, `uom_mismatch`, `down_payment_exception`, `po_expired_invoice`.

#### Event Types (14)

| Event Type | Icon Color | Category | Description |
|------------|------------|----------|-------------|
| `invoice_matched` | Green | Invoice | Invoice successfully matched |
| `invoice_exception` | Red | Exception | Invoice match exception raised |
| `grn_posted` | Blue | Match | Goods receipt posted |
| `grn_reversed` | Red | Match | Goods receipt reversed |
| `po_synced` | Grey | System | PO synced from ERP |
| `po_flagged` | Amber | System | PO flagged for review |
| `status_changed` | Grey | System | PO status changed |
| `pending_gr` | Amber | Exception | Goods receipt pending |
| `unexpected_invoice_line` | Red | Exception | Invoice line not on PO |
| `uom_mismatch` | Amber | Exception | UOM mismatch detected |
| `down_payment_processed` | Indigo | Down Payment | DP invoice processed |
| `down_payment_cleared` | Green | Down Payment | DP clearing completed |
| `down_payment_exception` | Red | Exception | DP exception raised |
| `po_expired_invoice` | Red | Exception | Invoice against expired PO |

Each event displays: icon (color-coded), title, detail text, timestamp.

---

## 6. Mock Data

### 6.1 PO List (27 POs)

The list contains 27 mock POs spanning:

#### By PO Type

| Type | Count | PO IDs |
|------|-------|--------|
| Standard | 11 | 1234, 1237, 1238, 1242, 1245, 1246, 1249, 1252, 1254, 1255, 1259 |
| Service | 7 | 1236, 1240, 1243, 1247, 1250, 1256, 1260 |
| Blanket | 4 | 1235, 1244, 1253, 1257 |
| Capital | 3 | 1239, 1248, 1258 |
| Framework | 2 | 1241, 1251 |

#### By Status

| Status | Count |
|--------|-------|
| Open | 9 |
| Partially Matched | 8 |
| Fully Matched | 6 |
| Closed | 1 |
| Cancelled | 1 |
| Blocked | 2 |

#### By Currency

| Currency | Count |
|----------|-------|
| USD | 15 |
| EUR | 4 |
| GBP | 3 |
| SGD | 1 |
| MXN | 1 |
| AUD | 1 |
| CAD | 1 |
| JPY | 1 |

#### By ERP System

| ERP | Count |
|-----|-------|
| SAP | 19 |
| Oracle | 4 |
| NetSuite | 4 |

### 6.2 PO Detail Records (27 Complete)

All 27 POs have unique detail data in `mockPOData` matching their list entry fields (type, status, supplier, currency, totalNetValue, remainingOpenValue, line item count). Each includes:
- Full header metadata (company code, plant, purchasing org, payment terms, incoterms)
- Appropriate line items for the PO type (Item lines for Standard/Capital, Service lines for Service/Framework, mixed for Blanket)
- GRN/SES records matching received quantities
- Matched invoice records matching invoiced amounts
- Activity events appropriate to the PO's status and history
- Header charges and buffer amounts where applicable

---

## 7. Entity Scope Model

Shared across PO List and Detail pages:

| Region | Code | Name | ERP |
|--------|------|------|-----|
| AMERICAS | US-100 | North America HQ | SAP |
| AMERICAS | US-101 | US West | SAP |
| AMERICAS | CA-300 | Canada | SAP |
| AMERICAS | MX-400 | Mexico | SAP |
| EMEA | DE-200 | Germany HQ | SAP |
| EMEA | DE-201 | Germany South | SAP |
| EMEA | UK-400 | United Kingdom | Oracle |
| EMEA | FR-500 | France | Oracle |
| APAC | JP-500 | Japan | NetSuite |
| APAC | SG-501 | Singapore | NetSuite |
| APAC | AU-502 | Australia | NetSuite |

---

## 8. Navigation & Integration Points

| From | To | Trigger |
|------|----|---------|
| PO List row click | PO Detail | `Link` to `/purchase-orders/{poId}` |
| PO List "View PO Detail" | PO Detail | Actions dropdown |
| PO List "View Supplier Profile" | Supplier 360 | Actions dropdown |
| PO Detail breadcrumb | PO List | `Link` to `/purchase-orders` |
| PO Detail supplier link | Supplier 360 | Header supplier name link (`/suppliers/{vendorId}`) |
| PO Detail "View Supplier Profile" | Supplier 360 | More actions dropdown |
| Supplier Profile "View Purchase Orders" | PO List | Actions in supplier page |

**Route Order in App.tsx:**
`/purchase-orders/:poId` is registered BEFORE `/purchase-orders` to ensure the parameterized route matches first (wouter uses first-match routing).

---

## 9. Accessibility & Interaction

- All interactive elements have `data-testid` attributes
- KPI cards are keyboard-accessible with `tabIndex={0}`, `role="button"`, Enter/Space activation
- Tab bar uses ARIA `role="tablist"` and `role="tab"` with `aria-selected`
- Tooltips on all lock icons explain ERP field ownership
- Line item rows are expandable/collapsible with chevron toggle
- Blocked/Cancelled PO rows visually dimmed (60% opacity, red left border)
- Copy-to-clipboard on PO number with visual feedback
- Avatar with `AvatarFallback` for supplier initials
- Responsive: column stacking on smaller viewports for Overview tab
- No "Create PO" button — info label explains ERP ownership

---

## 10. Data-TestID Reference

### List Page

| Element | data-testid |
|---------|-------------|
| PO row | `row-po-{poId}` |
| PO type badge | `badge-po-type` |

### Detail Page

| Element | data-testid |
|---------|-------------|
| PO type badge | `badge-po-type` |
| Back to list link | Link in breadcrumb |
| Tab buttons | Tab labels with role="tab" |
| Line item expand | Chevron per row |

---

## 11. Matching Engine Reference (Section 12)

The PO Detail page includes embedded matching logic references used by the invoice matching engine:

### 2-Way Match (when `grIndicator === false`)
```
PO Line ←→ Invoice Line
Checks: Quantity, Unit Price, Tax Code, Currency
```

### 3-Way Match (when `grIndicator === true`)
```
PO Line ←→ GR/SES ←→ Invoice Line
Checks: Quantity (received vs invoiced), Unit Price, Tax Code, UOM compatibility
```

### Tolerance Configuration
- **Quantity Tolerance:** Configurable % or absolute value
- **Price Tolerance:** Configurable % or absolute value per unit
- **Tax Tolerance:** Configurable absolute value
- **UOM Compatibility:** Validates `orderUom` against `confirmationUom` from GRN, uses `uomConversionFactor` when `baseUom` differs

### Invoice Policy Types

| Policy | Matching Rule | Badge Color |
|--------|---------------|-------------|
| `invoice_expected` | Standard 2-way or 3-way match | Blue |
| `receipt_only` | GR-only, no invoice match required | Green |
| `prepayment` | Down payment invoice handling | Indigo |
| `null` | No specific policy assigned | Grey dash |

---

## 12. Phase 2 Placeholders

The following items are referenced in the codebase as future enhancements:

- **Line Header Charge Allocation** (`lineHeaderChargeAllocation`): Per-line allocation of header-level charges (freight, insurance, handling)
- **Matching Engine Integration:** Live tolerance checking against configurable rules from the Business Rules engine
- **ERP Sync:** Real-time webhook-based sync instead of manual "Sync from ERP" trigger
