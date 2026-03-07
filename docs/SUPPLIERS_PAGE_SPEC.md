# Suppliers Module — Functional Specification

> **Version:** 1.0
> **Last Updated:** March 2026
> **Routes:** `/suppliers` (list), `/suppliers/:supplierId` (profile)
> **Primary Components:** `Suppliers.tsx` (1,485 lines), `SupplierProfile.tsx` (3,541 lines)
> **Mock Data:** Inline in both components (20 vendors in list, 20 full profile records)

---

## 1. Overview

The Suppliers module is the Vendor Master management hub for Alevate AP. It provides two interconnected views:

1. **Supplier List** — A filterable, sortable grid of all vendor records across entities and ERP systems, with KPI tiles, saved views, entity scoping, bulk actions, and ERP sync controls.
2. **Supplier 360 Profile** — A deep-dive, tabbed detail page for a single vendor covering identity, banking, contacts, tax/compliance, portal management, and activity history.

Vendor data is ERP-owned. Only three fields are editable in Alevate; all others are read-only with ERP lock indicators. The module does not currently consume the `aiMode` setting from `SettingsContext`.

---

## 2. Component Architecture

| Component | File | Lines | Responsibility |
|-----------|------|-------|----------------|
| `Suppliers` | `client/src/pages/Suppliers.tsx` | 1,485 | List page with KPIs, filters, table, pagination, sync |
| `SupplierProfile` | `client/src/pages/SupplierProfile.tsx` | 3,541 | 7-tab profile page with edit mode, portal management |

---

## 3. TypeScript Interfaces

### 3.1 Supplier List Types

```typescript
type PortalStatus = "not_invited" | "invited" | "registered" | "declined";
type RiskLevel = "low" | "medium" | "high" | "critical";
type BankStatus = "verified" | "changed" | "unverified";
type VendorStatus = "active" | "blocked" | "inactive";
type ERPSystem = "SAP" | "NetSuite" | "Oracle" | "Dynamics";
type Timeframe = "30d" | "90d" | "ytd" | "1y" | "all";
type SortField = "name" | "spend" | "risk" | "lastActivity" | null;
type SortDirection = "asc" | "desc";

interface Vendor {
  id: string;
  erpId: string;
  name: string;
  country: string;
  sourceSystem: ERPSystem;
  companyCodes: string[];
  isOneTimeSupplier: boolean;
  isBlocked: boolean;
  status: VendorStatus;
  portalStatus: PortalStatus;
  riskScore: number;
  riskLevel: RiskLevel;
  bankStatus: BankStatus;
  spendYTD: number;
  availableCredit: number;
  paymentTerms: string;
  lastActivity: string;
  lastActivityType: "invoice" | "login" | "portal_update";
  contactName: string | null;
  contactEmail: string | null;
  taxId: string | null;
  taxType: "TIN" | "VAT" | "GST" | null;
}

interface EntityScope {
  type: "global" | "specific";
  companyCodes: string[];
}

interface FilterState {
  portalStatus: PortalStatus[];
  riskLevel: RiskLevel[];
  vendorStatus: VendorStatus[];
  hasCredits: boolean;
  paymentTerms: string[];
  erpSystems: ERPSystem[];
  companyCodes: string[];
  hasMissingTaxId: boolean;
  hasMissingEmail: boolean;
}

interface SavedView {
  id: string;
  name: string;
  icon?: string;
  isDefault?: boolean;
  filters?: Partial<FilterState>;
}
```

### 3.2 Supplier Profile Types

```typescript
interface SupplierData {
  id: string;
  erpSystemId: string;
  supplierNumber: string;
  supplierNameLine1: string;
  supplierNameLine2?: string;
  supplierNameLine3?: string;
  supplierCountry: string;
  supplierCityName: string;
  regionCode: string;
  postalCode: string;
  houseNumber: string;
  streetName?: string;
  district?: string;
  poBox?: string;
  poBoxPostalCode?: string;
  industry: string;
  isBlockedForPosting: boolean;
  isOneTimeSupplier: boolean;
  taxNumber1: string;
  taxNumber2?: string;
  vatRegistrationNumber: string;
  taxJurisdiction: string;
  purchaseOrderCurrency: string;
  accountingClerkEmail: string;
  supplierPhoneNumber: string;
  supplierAccountGroup: string;
  whtSubject: boolean;
  form1099Required: boolean;
  vendorCategory: string;
  portalStatus: string;
  portalRegistrationDate: string;
  invoiceSubmissionMethod: string;
  onboardingStatus: string;
  internalNotes: InternalNote[];
  riskScore: number;
  riskLevel: string;
  vendorTrustScore: string;
  spendYtd: number;
  unusedCredits: number;
  matchRate: number;
  invoiceCountYtd: number;
  avgInvoiceValue: number;
  onTimePaymentRate: number;
  avgDaysToApproval: number;
  bankChangedFlag: boolean;
  companyCodes: CompanyCode[];
  bankAccounts: BankAccount[];
  vatAccounts: VatAccount[];
  contacts: Contact[];
  activity: ActivityEvent[];
  sourceSystem: string;
  status: string;
  headOfficeNumber?: string;
  alternativePayee?: string;
  reconciliationAccount?: string;
  memberSince?: string;
  whtTaxCode?: string;
  whtType?: string;
  form1099Box?: string;
  preferredInvoiceFormat: string;
  watchlistFlag: boolean;
  portalInvitedOn?: string;
  portalInvitedBy?: string;
  portalInviteEmail?: string;
  portalLastActivity?: string;
  portalDeactivatedOn?: string;
  portalDeactivatedBy?: string;
  portalDeactivationReason?: string;
  portalUsers: PortalUser[];
  portalCommunicationLog: PortalCommEntry[];
  portalInvoicesSubmitted: number;
  portalAdoptionRate: number;
  portalAvgSubmissionTime: number;
}

interface CompanyCode {
  code: string;
  name: string;
  erp: string;
  paymentTermCode: string;
  paymentMethodID: string;
  paymentBlockIndicator: string;
  active: boolean;
}

interface BankAccount {
  supplierBankID: string;
  BankCountryCode: string;
  BankID: string;
  bankAccountNumber: string;
  bankControlKey: string;
  bankName: string;
  bankNumber: string;
  swiftCode: string;
  bankAccountHolderName: string;
  IBAN: string;
  validFromDate: string;
  isPrimary: boolean;
  bankChangedFlag: boolean;
}

interface VatAccount {
  supplierCountry: string;
  vatRegistrationNumber: string;
}

interface Contact {
  contactType: string;
  contactFullName: string;
  contactEmail: string;
  contactAddress: string;
  contactCity: string;
  contactRegion: string;
  contactPostalcode: string;
  contactCountryCode: string;
  source: "erp" | "alevate";
}

interface PortalUser {
  name: string;
  email: string;
  role: string;
  lastLogin: string;
  status: "active" | "inactive";
}

interface PortalCommEntry {
  date: string;
  event: string;
  sentTo: string;
  sentBy: string;
  status: "delivered" | "bounced" | "pending";
}

interface ActivityEvent {
  type: string;
  title: string;
  detail: string;
  timestamp: string;
}

interface EditableSupplierFields {
  vendorCategory: string;
  invoiceSubmissionMethod: string;
  preferredInvoiceFormat: string;
}
```

---

## 4. Supplier List Page

**Route:** `/suppliers`
**data-testid:** `page-suppliers`

### 4.1 Page Layout

```
┌──────────────────────────────────────────────────────────────┐
│  Header: "Suppliers" + Sync Status + Sync Button + Export    │
│          + "Request New Supplier" button (magenta)           │
├──────────────────────────────────────────────────────────────┤
│  KPI Strip: 5 cards (Total | Portal | Credits | Risk | Pend)│
├──────────────────────────────────────────────────────────────┤
│  Toolbar: Entity Scope | Search | Saved Views | Timeframe   │
│           | Filters | Active Filter Chips                    │
├──────────────────────────────────────────────────────────────┤
│  Bulk Actions Bar (when rows selected)                       │
├──────────────────────────────────────────────────────────────┤
│  Data Table                                                  │
├──────────────────────────────────────────────────────────────┤
│  Pagination: "Showing X of Y" + Prev/Next                   │
├──────────────────────────────────────────────────────────────┤
│  Info Label: "Suppliers are managed in your ERP..."          │
└──────────────────────────────────────────────────────────────┘
```

### 4.2 KPI Tiles

| # | Metric | Icon | Computation | data-testid |
|---|--------|------|-------------|-------------|
| 1 | Total Vendors | `Users` | Count of all vendors | `kpi-total-vendors` |
| 2 | Portal Adoption | `Globe` | % registered / total, with progress bar | `kpi-portal-adoption` |
| 3 | Unused Credits | `Wallet` | Sum of `availableCredit` > 0, tooltip explains | `kpi-unused-credits` |
| 4 | Critical Risk | `AlertTriangle` | Count where `riskLevel === "critical"` | `kpi-critical-risk` |
| 5 | Pending Onboarding | `Clock` | Count where `portalStatus === "invited"` | `kpi-pending-onboarding` |

### 4.3 Toolbar Controls

#### Entity Scope Selector
- Popover with region-grouped company codes (Americas, EMEA, APAC)
- Each entity shows code, name, and ERP badge
- Checkbox per entity; "Global (All Entities)" default
- data-testid: `button-scope-selector`, `scope-entity-{code}`

#### Search
- Full-width input filtering by Vendor ID, Name, or Contact Email
- data-testid: `input-search-suppliers`

#### Saved Views
- Dropdown with 6 pre-built views: All Suppliers, My Watchlist, High Risk Vendors, Pending Onboarding, Blocked Vendors, Missing Email
- "Save Current View" option at bottom
- data-testid: `button-saved-views`, `view-{id}`

#### Timeframe Selector
- Select dropdown: Last 30 Days, Last 90 Days, YTD (default), Last Year, All Time
- Dynamically updates the Spend column header (e.g., "Spend (YTD)")
- data-testid: `select-timeframe`

#### Filters Panel
- Sheet (side panel) with filter groups:
  - **ERP System:** SAP, NetSuite, Oracle, Dynamics (checkboxes)
  - **Vendor Status:** Active, Blocked, Inactive (checkboxes)
  - **Portal Status:** Registered, Invited, Not Invited, Declined (checkboxes)
  - **Risk Level:** Low, Medium, High, Critical (checkboxes)
  - **Has Unused Credits:** Toggle
  - **Payment Terms:** Checkboxes for each unique term
  - **Missing Tax ID / Missing Email:** Toggles
- Active filters shown as dismissible chips
- data-testid: `button-filters`, `filter-{category}-{value}`

### 4.4 Bulk Actions

When one or more rows are selected via checkboxes:

| Action | Condition | data-testid |
|--------|-----------|-------------|
| Bulk Portal Invite | Any selected | `button-bulk-invite` |
| Bulk Deactivate | Any selected | `button-bulk-deactivate` |
| Bulk Export | Any selected | `button-bulk-export` |
| Clear Selection | Any selected | `button-clear-selection` |

### 4.5 Data Table Columns

| # | Column | Content | Sortable | data-testid |
|---|--------|---------|----------|-------------|
| 1 | (checkbox) | Row selection | No | `checkbox-vendor-{id}` |
| 2 | Vendor | ERP ID (monospace) + Name + Country flag | Yes (`sort-name`) | `row-vendor-{id}` |
| 3 | Status | Color-coded badge: Active (green), Blocked (red), Inactive (grey) | No | |
| 4 | ERP | Branded badge (SAP/blue, Oracle/red, NetSuite/purple, Dynamics/teal) | No | |
| 5 | Entity | Company code pills | No | |
| 6 | Portal | Status badge: Registered (green), Invited (blue), Declined (red), Not Invited (grey) | No | |
| 7 | Risk | Colored dot (green/yellow/orange/red) + score number + level label | Yes (`sort-risk`) | |
| 8 | Bank | Icon: Shield/green (verified), ShieldAlert/amber (changed), XCircle/red (unverified) | No | |
| 9 | Spend (YTD) | Formatted currency | Yes (`sort-spend`) | |
| 10 | Contact | Name + email link (or "No contact" muted text) | No | `link-email-{id}` |
| 11 | Actions | 3-dot dropdown menu | No | `button-actions-{id}` |

#### Row Behaviors
- Rows are hoverable (`hover-elevate`) but do not navigate on click; navigation is through the actions dropdown "View 360 Profile"
- Blocked vendors visually distinguished with lock icon and muted styling
- One-time suppliers show "1x" badge next to name
- Inactive vendors shown with "Inactive" status badge

#### Actions Dropdown
- View 360 Profile (navigates to detail)
- View Purchase Orders
- Invite to Portal / Deactivate Portal
- Block Vendor / Unblock Vendor
- Add to Watchlist / Remove from Watchlist

### 4.6 Pagination

- 25 rows per page
- "Showing X-Y of Z suppliers" counter
- Previous / Next buttons with disabled states at boundaries
- data-testid: implied via page controls

### 4.7 ERP Sync Controls

- "Last synced" timestamp display
- "Sync from ERP" button with loading spinner during sync
- Expandable sync event log (Sheet) showing recent sync history
- data-testid: `button-sync`, `button-sync-status`

---

## 5. Supplier 360 Profile Page

**Route:** `/suppliers/:supplierId`
**Lookup:** `supplierId` param maps to internal ID, looked up in `mockSuppliers` record. If not found, shows "Supplier Not Found" state with back button.

### 5.1 Page Header

```
┌──────────────────────────────────────────────────────────────┐
│  Breadcrumb: Suppliers > [Supplier Name]                     │
├──────────────────────────────────────────────────────────────┤
│  [56px Avatar]  Supplier Name                                │
│                 V-XXXX  |  Country  |  ERP Badge  |  Status  │
├──────────────────────────────────────────────────────────────┤
│  KPI Strip: Spend YTD | Risk Score | Match Rate |            │
│             Unused Credits | Trust Score                     │
├──────────────────────────────────────────────────────────────┤
│  Actions: [Watchlist Star] [Edit] [More ▾]                   │
└──────────────────────────────────────────────────────────────┘
```

#### Header KPI Tiles (5)

| # | Metric | Format | Source |
|---|--------|--------|--------|
| 1 | Spend YTD | Currency | `spendYtd` |
| 2 | Risk Score | 0-100 gauge | `riskScore` |
| 3 | Match Rate | Percentage | `matchRate` |
| 4 | Unused Credits | Currency | `unusedCredits` |
| 5 | Trust Score | High/Medium/Low | `vendorTrustScore` |

#### Action Buttons
- **Watchlist Toggle:** Star icon, fills when active, persists in `watchlistFlag`
- **Edit:** Enters edit mode (only 3 fields become editable)
- **More Dropdown:** Send Portal Invitation, Block/Unblock, Flag for Review

### 5.2 ERP vs Alevate Field Ownership

All fields default to ERP-owned (read-only) with a `Lock` icon and tooltip:

> "Managed in [ERP System]. To update, change in your ERP system — changes will appear in Alevate on the next sync."

Only 3 fields are Alevate-owned and editable in Edit mode:

| Field | Edit Control |
|-------|-------------|
| `vendorCategory` | Dropdown (Strategic / Preferred / Standard / Occasional / One-Time) |
| `invoiceSubmissionMethod` | Dropdown (Portal / Email / EDI / Paper / Mixed) |
| `preferredInvoiceFormat` | Dropdown (PDF / XML (UBL) / Peppol BIS / cXML / EDI / Paper) |

Edit mode: Save button disabled until a change is detected. Cancel returns to read-only.

### 5.3 Tab Bar (7 Tabs)

| # | Tab ID | Label | Description |
|---|--------|-------|-------------|
| 1 | `overview` | Overview | Two-column summary layout |
| 2 | `identity` | Identity | Full ERP field detail |
| 3 | `banking` | Banking | Bank accounts with masked numbers |
| 4 | `contacts` | Contacts | Grid of contact cards |
| 5 | `tax` | Tax & Compliance | TIN, VAT, WHT, compliance status |
| 6 | `portal` | Portal | Portal management suite (status dot on tab) |
| 7 | `activity` | Activity | Chronological event feed |

---

### 5.4 Overview Tab

Two-column layout (65% / 35%).

**Left Column:**
1. **Supplier Identity Card:** Legal/trading names, industry, one-time indicator, account group
2. **Address Card:** Full address with "Open in Maps" link
3. **Entity Assignments Table:** Company codes with ERP, payment terms, payment method, active status
4. **Payment Configuration:** Currency, payment terms, reconciliation account

**Right Column:**
1. **Risk & Performance Card:**
   - SVG arc gauge (0-100) with color zones
   - Mini stats: On-Time Payment Rate, Avg Days to Approval
2. **Vendor Trust Card:**
   - Current trust level badge (High/green, Medium/amber, Low/red)
   - Manual override dropdown (High / Medium / Low)
   - Trust factor checklist
3. **Internal Notes Card:** Read/write notes with author and date

### 5.5 Identity Tab

Detailed ERP fields in a 2-column grid layout. All fields show lock icons with ERP-managed tooltips:

- Supplier Name (Lines 1-3)
- Country, City, Region, Postal Code, Street
- Industry, Account Group
- One-Time Supplier indicator
- Head Office Number, Alternative Payee
- Status, Blocking indicators

Edit mode only shows dropdowns for the 3 Alevate-owned fields.

### 5.6 Banking Tab

- **Bank Account Cards:** Each displayed as a card with:
  - Bank Name, BIC/SWIFT, IBAN
  - Masked account numbers with eye toggle reveal
  - "Primary" badge on primary account
  - Copy button for account details
  - Bank changed flag (amber warning when `bankChangedFlag` is true)
  - Lock icons on all fields + ERP-managed message
  - "Request ERP Change" button per card
- **VAT Accounts Table:** Country + VAT registration numbers, all with lock icons
- No Add/Edit/Delete buttons (bank data is ERP-owned)

### 5.7 Contacts Tab

Grid of contact cards (3 per row on desktop):

| Source | Visual | Actions |
|--------|--------|---------|
| ERP | Lock icon, no Edit button | View only |
| Alevate | "Alevate" badge | Edit, Delete |

- Contact fields: Type, Full Name, Email, Address, City, Region, Postal Code, Country
- "Add Alevate Contact" dashed card at the end

### 5.8 Tax & Compliance Tab

Three sections:
1. **Tax Identification:** Tax Number 1/2, VAT Registration, Tax Jurisdiction (all ERP-locked)
2. **Withholding Tax:** Conditional amber banner when `whtSubject` is true, showing WHT tax code and type. Form 1099 section for US vendors.
3. **Compliance Status:** 3 verification rows with check/X/pending icons:
   - Sanctions Screening
   - Bank Account Verification
   - Tax ID Verification

### 5.9 Portal Tab

Two-column layout (60/40 at xl, 65/35 at lg, single-column below lg).

**Left Column:**
1. **Portal Status Card** — 4 visual states:
   - `not_invited`: Grey dashed border, "Send Invitation" button
   - `invited`: Amber border, "Resend" / "Cancel" buttons, invited date/by info
   - `registered`: Green border, registration date, last activity
   - `deactivated`: Red border, deactivation date/by/reason, "Re-activate" button
2. **Invoice Submission Preferences** — Preferred format, submission method
3. **Portal User Accounts Table** — Name, Email, Role, Last Login, Status. Actions: Invite User, Revoke Access
4. **Communication Log Table** — Date, Event, Sent To, Sent By, Status. Bounced rows highlighted in amber.

**Right Column (sticky):**
5. **Activity Summary Card** — 3 stat tiles:
   - Invoices via Portal
   - Adoption Rate (%)
   - Avg Submission Time
   - Period dropdown (7d / 30d / 90d / All Time)
6. **Quick Actions Card** — Context-sensitive buttons based on portal status:
   - Registered: Invite User, Send Notification, Deactivate Portal
   - Invited: Resend Invitation, Change Email, Cancel Invitation
   - Deactivated: Re-activate Access
   - Not Invited: Send Portal Invitation
   - Destructive actions styled in red

**Tab Label:** Shows a colored status dot indicator (green/amber/red/grey).

**Mobile Stacking Order:** Portal Status, Activity Summary, Quick Actions, Invoice Prefs, Portal Users, Communication Log.

### 5.10 Activity Tab

- **Date Range Filter:** 7d / 30d / 90d / Custom (date picker)
- **Event Type Filter:** Dropdown with event categories
- **Feed:** Reverse-chronological list of typed events

**Event Types (10):**

| Event Type | Icon Color | Description |
|------------|------------|-------------|
| `invoice_received` | Blue | New invoice from supplier |
| `invoice_matched` | Green | Invoice matched to PO |
| `invoice_exception` | Red | Exception raised |
| `payment_completed` | Green | Payment sent |
| `bank_details_changed` | Amber | Bank account updated in ERP |
| `portal_login` | Grey | Supplier logged into portal |
| `portal_registered` | Green | Supplier completed registration |
| `credit_note_received` | Purple | Credit note received |
| `status_changed` | Grey | Vendor status changed |
| `risk_score_changed` | Amber | Risk score recalculated |

- "Load More" pagination button at bottom

---

## 6. Mock Data

### 6.1 Supplier List (20 Vendors)

The list contains 20 mock vendors spanning:
- **Countries:** US (9), GB (3), DE (2), JP (1), SG (1), AU (1), FR (1), CA (1), MX (1)
- **ERP Systems:** SAP (11), Oracle (4), NetSuite (3), Dynamics (2)
- **Portal Status:** Registered (9), Not Invited (6), Invited (4), Declined (1)
- **Risk Levels:** Low (7), Medium (7), High (4), Critical (2)
- **Vendor Status:** Active (17), Blocked (1), Inactive (2)

### 6.2 Supplier Profiles (20 Full Records)

All 20 vendors in the list have corresponding full profile records in `mockSuppliers` (keyed by internal ID "1" through "20"). Three profiles have especially detailed portal/activity data used for testing portal tab states:

| Internal ID | Vendor ID | Name | Portal Status | ERP | Portal Detail |
|-------------|-----------|------|---------------|-----|---------------|
| `1` | V-1001 | Acme Corporation | Registered | SAP | Full portal users, comm log |
| `3` | V-1003 | Global Logistics Ltd. | Invited | NetSuite | Invitation pending state |
| `8` | V-1008 | Metro Cleaning Services | Deactivated | SAP | Deactivation reason/date |

Each profile includes full field coverage: bank accounts, contacts (ERP + Alevate), portal users, communication logs, activity history, VAT accounts, company code assignments, and internal notes.

---

## 7. Entity Scope Model

Both the list page and profile page reference a shared entity hierarchy:

| Region | Code | Name | ERP |
|--------|------|------|-----|
| Americas | US-100 | North America HQ | SAP |
| Americas | US-101 | US West | SAP |
| Americas | CA-300 | Canada | SAP |
| Americas | MX-400 | Mexico | SAP |
| EMEA | DE-200 | Germany HQ | SAP |
| EMEA | DE-201 | Germany South | SAP |
| EMEA | UK-400 | United Kingdom | Oracle |
| EMEA | FR-500 | France | Oracle |
| APAC | JP-500 | Japan | NetSuite |
| APAC | SG-501 | Singapore | NetSuite |
| APAC | AU-502 | Australia | NetSuite |

---

## 8. Styling & Color Tokens

### 8.1 Status Badges

| Value | Light Mode | Dark Mode |
|-------|------------|-----------|
| Active | `bg-green-100 text-green-800` | `bg-green-900/30 text-green-400` |
| Blocked | `bg-red-100 text-red-800` | `bg-red-900/30 text-red-400` |
| Inactive | `bg-gray-100 text-gray-600` | `bg-gray-800 text-gray-400` |

### 8.2 Portal Status Badges

| Value | Light Mode | Dark Mode |
|-------|------------|-----------|
| Registered | `bg-green-100 text-green-800` | `bg-green-900/30 text-green-400` |
| Invited | `bg-blue-100 text-blue-800` | `bg-blue-900/30 text-blue-400` |
| Declined | `bg-red-100 text-red-800` | `bg-red-900/30 text-red-400` |
| Not Invited | `variant="secondary"` | `variant="secondary"` |

### 8.3 Risk Dot Colors

| Level | Color |
|-------|-------|
| Low | `bg-green-500` |
| Medium | `bg-yellow-500` |
| High | `bg-orange-500` |
| Critical | `bg-red-500` |

### 8.4 ERP System Badges

| ERP | Background | Text |
|-----|------------|------|
| SAP | `bg-blue-100` | `text-blue-800` |
| Oracle | `bg-red-100` | `text-red-800` |
| NetSuite | `bg-purple-100` | `text-purple-800` |
| Dynamics | `bg-teal-100` | `text-teal-800` |

### 8.5 Bank Status Icons

| Status | Icon | Color |
|--------|------|-------|
| Verified | `Shield` | Green |
| Changed | `ShieldAlert` | Amber |
| Unverified | `XCircle` | Red |

---

## 9. Navigation & Integration Points

| From | To | Trigger |
|------|----|---------|
| Supplier List "View 360 Profile" | Supplier 360 Profile | Actions dropdown (3-dot menu) |
| Supplier List "View Purchase Orders" | Purchase Orders (filtered) | Actions dropdown |
| PO Detail supplier link | Supplier 360 Profile | Header supplier name link |
| Approvals card vendor name | Supplier 360 Profile | Link in approval card |
| Profile breadcrumb "Suppliers" | Supplier List | `Link` to `/suppliers` |

---

## 10. Accessibility & Interaction

- All interactive elements have `data-testid` attributes for e2e testing
- Keyboard-accessible: KPI cards are focusable, table rows navigable
- Tooltips on all lock icons explain ERP ownership
- Avatar with `AvatarFallback` for supplier initials (56px, gradient background)
- Bank account numbers masked by default; eye toggle to reveal
- Blocked/inactive vendor rows visually dimmed
- Responsive: single-column stacking on mobile for Profile tabs
- Info label at bottom of list: "Suppliers are managed in your ERP system. New supplier requests are submitted for review."

---

## 11. Data-TestID Reference

### List Page

| Element | data-testid |
|---------|-------------|
| Page container | `page-suppliers` |
| Sync status | `button-sync-status` |
| Sync button | `button-sync` |
| Export button | `button-export` |
| Request supplier | `button-request-supplier` |
| KPI: Total vendors | `kpi-total-vendors` |
| KPI: Portal adoption | `kpi-portal-adoption` |
| KPI: Unused credits | `kpi-unused-credits` |
| KPI: Critical risk | `kpi-critical-risk` |
| KPI: Pending onboarding | `kpi-pending-onboarding` |
| Scope selector | `button-scope-selector` |
| Search input | `input-search-suppliers` |
| Saved views | `button-saved-views` |
| Timeframe select | `select-timeframe` |
| Filter button | `button-filters` |
| Vendor row | `row-vendor-{id}` |
| Vendor checkbox | `checkbox-vendor-{id}` |
| Select all | `checkbox-select-all` |
| Sort by name | `sort-name` |
| Sort by spend | `sort-spend` |
| Sort by risk | `sort-risk` |
| Vendor actions | `button-actions-{id}` |
| Bulk invite | `button-bulk-invite` |
| Bulk deactivate | `button-bulk-deactivate` |
| Bulk export | `button-bulk-export` |
| Clear selection | `button-clear-selection` |
