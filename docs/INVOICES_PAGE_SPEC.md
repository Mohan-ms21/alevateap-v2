# Invoices Page & Product Layout Template — Functional Specification

> **Version:** 1.0
> **Last Updated:** March 2026
> **Route:** `/invoices`
> **Primary Components:** `Invoices.tsx` (629 lines), `InvoiceTable.tsx` (2856 lines), `StatusBadge.tsx` (298 lines)
> **Shared Types:** `client/src/types/invoice.ts`

---

## Part 1: Product Layout Template

The Alevate AP v2.0 application uses a consistent shell layout across all pages, consisting of a collapsible left sidebar, a top navigation bar, and a main content area.

### 1.1 Layout Architecture

```
┌──────────────────────────────────────────────────────────┐
│ SidebarProvider (--sidebar-width: 14rem)                 │
│ ┌───────────┬──────────────────────────────────────────┐ │
│ │           │  TopNav (header-main)                    │ │
│ │  Sidebar  │  ┌─ SidebarTrigger ─ Search ─ Actions ─┐│ │
│ │  (14rem)  │  └──────────────────────────────────────┘│ │
│ │           ├──────────────────────────────────────────┤ │
│ │  Logo     │  main (flex-1, overflow-y-auto, p-6)    │ │
│ │  ───────  │                                          │ │
│ │  Group 1  │  <Router />                              │ │
│ │  Group 2  │  (page content renders here)             │ │
│ │  Group 3  │                                          │ │
│ │           │                                          │ │
│ └───────────┴──────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
```

**Source:** `client/src/App.tsx`

```typescript
const style = {
  "--sidebar-width": "14rem",
  "--sidebar-width-icon": "3.5rem",
};
```

**Provider Stack (outer → inner):**
1. `QueryClientProvider` — TanStack Query
2. `SettingsProvider` — AI mode, global settings context
3. `TooltipProvider` — Shadcn tooltips
4. `PageLoaderProvider` — Page transition loading states
5. `GuideManagerProvider` — Contextual help/guides
6. `SidebarProvider` — Shadcn sidebar state

### 1.2 Left Navigation Sidebar

**Component:** `client/src/components/AppSidebar.tsx`
**data-testid:** `sidebar-main`
**Collapsible Mode:** `icon` (collapses to icon-only rail at 3.5rem)

The sidebar is divided into 3 `SidebarGroup` sections, separated visually:

#### Group 1: Core Operations

| # | Title | Route | Icon | Badge | data-testid |
|---|-------|-------|------|-------|-------------|
| 1 | Dashboard | `/` | `LayoutDashboard` | "Coming Soon" | `nav-dashboard` |
| 2 | **Invoices** | `/invoices` | `FileText` | — | `nav-invoices` |
| 3 | Approvals | `/approvals` | `CheckSquare` | — | `nav-approvals` |
| 4 | Resolution Center | `/exceptions` | `AlertTriangle` | — | `nav-resolution-center` |
| 5 | AI Insights | `/insights` | `Sparkles` | "Coming Soon" | `nav-ai-insights` |
| 6 | Analytics | `/analytics` | `BarChart3` | — | `nav-analytics` |

#### Group 2: Master Data

| # | Title | Route | Icon | data-testid |
|---|-------|-------|------|-------------|
| 7 | Suppliers | `/suppliers` | `Package` | `nav-suppliers` |
| 8 | Purchase Orders | `/purchase-orders` | `ShoppingCart` | `nav-purchase-orders` |
| 9 | Chart of Accounts | `/chart-of-accounts` | `DollarSign` | `nav-chart-of-accounts` |

#### Group 3: Configuration

| # | Title | Route | Icon | Badge | data-testid |
|---|-------|-------|------|-------|-------------|
| 10 | Business Rules | `/rules` | `Scale` | — | `nav-business-rules` |
| 11 | Digital Workforce | `/agents` | `Cpu` | "Coming Soon" | `nav-digital-workforce` |
| 12 | Settings | `/settings` | `Settings` | — | `nav-settings` |

**Active State:** `isActive={location === item.url}` — highlights the current route's menu item.

**Logo:** Serrala logo rendered from `@assets/image_1761264320691.png` in the `SidebarHeader`. Two variants:
- Full: `h-6` (visible when sidebar expanded)
- Collapsed: `h-5` (visible when sidebar collapsed to icon mode, via `group-data-[collapsible=icon]:block`)

**"Coming Soon" Badges:** Rendered as `<Badge variant="secondary">` with `text-[10px] px-1.5 py-0 h-4`. Hidden when sidebar collapsed via `group-data-[collapsible=icon]:hidden`.

**Tooltips:** All menu items wrapped in `<Tooltip>` with `side="right"` for icon-mode labels.

### 1.3 Top Navigation Bar

**Component:** `client/src/components/TopNav.tsx`
**data-testid:** `header-main`
**Layout:** `flex items-center justify-between`, border-bottom, `bg-background`

#### Left Section
| Element | Description | data-testid |
|---------|-------------|-------------|
| Sidebar Trigger | Hamburger icon to toggle sidebar | `button-sidebar-toggle` |
| Global Search | `w-96 max-w-md`, placeholder "Search invoices, vendors, PO numbers...", `hidden md:block` | `input-search` |

#### Right Section
| Element | Description | data-testid |
|---------|-------------|-------------|
| Help Button | `<HelpButton />` from GuideManager | — |
| Theme Toggle | Sun/Moon icon, toggles `dark` class on `<html>` | `button-theme-toggle` |
| Notifications | Bell icon with badge counter (default: 3) | `button-notifications` |
| User Menu | Avatar + name/email dropdown | `button-user-menu` |

**User Menu Dropdown Items:**

| Item | Icon | data-testid |
|------|------|-------------|
| Profile | `User` | `menu-profile` |
| Settings | `Settings` | `menu-settings` |
| Logout | `LogOut` | `menu-logout` |

**Default User:** `Mohanraja Sivakumar` / `mohanraja.sivakumar@serrala.com`

### 1.4 Complete Route Table

| Route | Component | Page |
|-------|-----------|------|
| `/` | `Dashboard` | Dashboard (Coming Soon) |
| `/invoices` | `Invoices` | Invoice List |
| `/invoices/create` | `CreateInvoice` | Create Invoice Form |
| `/invoices/:id/analyze` | `DocumentComparison` | Document Comparison |
| `/invoices/:id` | `InvoiceDetail` | Invoice Detail |
| `/approvals` | `Approvals` | Approval Queue |
| `/exceptions` | `Exceptions` | Resolution Center |
| `/analytics` | `Analytics` | Analytics Dashboard |
| `/onboarding` | `Onboarding` | Setup Wizard |
| `/rules` | `BusinessRules` | Business Rules Engine |
| `/agents` | `Agents` | Digital Workforce |
| `/insights` | `AIInsights` | AI Insights (Coming Soon) |
| `/suppliers` | `Suppliers` | Vendor Master |
| `/purchase-orders` | `PurchaseOrders` | PO List |
| `/chart-of-accounts` | `ChartOfAccounts` | CoA Browser |
| `/tax-codes` | `TaxCodes` | Tax Code List |
| `/users` | `Users` | User Management |
| `/settings` | `Settings` | Settings Hub |
| `/settings/global` | `GlobalSettings` | AI Mode, DoA, Thresholds |
| `/settings/fields` | `FieldSettings` | Field Configuration |
| `/settings/erp-integration` | `ERPIntegration` | ERP Connection |
| `/settings/entity-management` | `EntityManagement` | Company Codes |
| `/settings/users-roles` | `UsersRoles` | Users & Roles |
| `/settings/master-data` | `MasterData` | Master Data Hub |
| `/settings/master-data/gl-accounts` | `GLAccounts` | GL Account List |
| `/settings/master-data/cost-centers` | `CostCenters` | Cost Center List |
| `/settings/master-data/profit-centers` | `ProfitCenters` | Profit Center List |
| `/settings/master-data/order-numbers` | `OrderNumbers` | Order Number List |
| `/settings/master-data/wbs-elements` | `WBSElements` | WBS Element List |
| `/settings/master-data/tax-codes` | `MasterDataTaxCodes` | Tax Code Config |
| `/settings/master-data/currencies` | `Currencies` | Currency List |
| `/settings/master-data/payment-methods` | `PaymentMethods` | Payment Method List |
| `/settings/master-data/payment-terms` | `PaymentTerms` | Payment Terms List |

---

## Part 2: Invoices Page

### 2.1 Overview

The Invoices page is the primary worklist for AP processors. It provides a paginated, sortable, filterable data grid of all invoices with status tracking, AI confidence scoring, bulk actions, and full export capabilities.

**Architecture:**

| Component | File | Lines | Responsibility |
|-----------|------|-------|----------------|
| `Invoices` | `client/src/pages/Invoices.tsx` | 629 | Page container, mock data, header, Create Invoice button |
| `InvoiceTable` | `client/src/components/InvoiceTable.tsx` | 2856 | TanStack React Table grid, filtering, views, bulk actions, export |
| `StatusBadge` | `client/src/components/StatusBadge.tsx` | 298 | Status chip + sub-status context rendering |
| `DiscountCallout` | `client/src/components/DiscountCallout.tsx` | 73 | Early payment discount opportunity banner |
| Types | `client/src/types/invoice.ts` | 133 | `InvoiceStatus`, `StatusContext`, `STATUS_CATEGORIES`, `CONTEXT_BY_STATUS` |

---

### 2.2 TypeScript Interfaces

```typescript
export interface Invoice {
  id: string;
  invoiceNumber: string;
  vendor: string;
  date: string;
  dueDate: string;
  dueDays: number;
  amount: string;
  amountRaw: number;
  status: string;
  statusContext?: string;
  aiConfidence?: number;
  exceptionType?: string;
  docType: "Invoice" | "Credit Note" | "Debit Note" | "Self-Billing";
  assignee: {
    name: string;
    role: string;
    avatar?: string;
  };
  companyCode?: string;
  currency?: string;
  poNumber?: string;
}

interface InvoiceTableProps {
  invoices: Invoice[];
  onViewDetails?: (id: string) => void;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
}

interface SavedView {
  id: string;
  name: string;
  columnVisibility: VisibilityState;
  sorting: SortingState;
  isDefault?: boolean;
}

interface SavedFilter {
  id: string;
  name: string;
  rules: FilterRule[];
  logic: "and" | "or";
  isDefault?: boolean;
}

interface FilterRule {
  id: string;
  field: string;
  operator: string;
  value: string;
}

interface ExportColumn {
  key: string;
  label: string;
  checked: boolean;
}
```

### 2.3 InvoiceStatus & StatusContext Types

Defined in `client/src/types/invoice.ts`:

```typescript
type InvoiceStatus =
  | "Received" | "Needs Review" | "Processing" | "Exception"
  | "On Hold" | "Pending Approval" | "Approved" | "Posting"
  | "Posted" | "Posting Error" | "Paid" | "Rejected"
  | "Cancelled" | "Reversed";
```

**Status Categories:**

| Category | Statuses |
|----------|----------|
| Ingestion | Received |
| Validation | Needs Review |
| Processing | Processing |
| Exceptions | Exception |
| Holds | On Hold |
| Workflow | Pending Approval, Approved |
| ERP | Posting, Posted, Posting Error |
| Termination | Paid, Rejected, Cancelled, Reversed |

**StatusContext by Status (subset):**

| Parent Status | Contexts |
|---------------|----------|
| Received | New, Capture Low Confidence |
| Needs Review | Duplicate Detected, Date Logic Error, Invalid Currency, UOM Mismatch, Total Amount Mismatch, Invalid PO Format, Invalid Tax ID, Missing Mandatory Data, Low Confidence Prediction |
| Processing | Business Rules, AI Coding, AI Agent Active |
| Exception | Price Variance, Quantity Variance, Tax Variance, Unplanned Freight, Unexpected Line, Missing GL Account, Missing Cost Center, Missing Tax Code, Missing PO, Missing Contract, Awaiting GR, Missing Goods Receipt |
| On Hold | Payment Block, Vendor Investigation, Internal Inquiry, Awaiting Credit Note, Disputed |
| Pending Approval | With Buyer, With Requisitioner, With MDM Specialist, With Cost Center Owner, With Project Manager, With CFO |
| Approved | Auto-Approved, Manually Approved |
| Posted | Success, Payment Blocked |
| Posting Error | Period Closed, Vendor Blocked, Account Locked |
| Paid | Full Payment, Partial Payment |
| Rejected | Returned to Vendor, Internal Reject |
| Cancelled | Duplicate, Entry Mistake |

---

### 2.4 Page Header

| Element | Description | data-testid |
|---------|-------------|-------------|
| Page container | `<div className="space-y-5">` | `page-invoices` |
| Title | `<h1>` "Invoices" | — |
| Subtitle | `text-muted-foreground` "Manage and process all invoices" | — |
| Create Invoice button | `<Button size="sm">` with Plus icon, links to `/invoices/create` | `button-create-invoice` |

---

### 2.5 Status Tabs

Rendered as tab bar above the table. Tabs show count in parentheses (dynamic based on data).

| Tab ID | Label | Filter Logic |
|--------|-------|-------------|
| `all` | All Invoices | No filter (show all) |
| `pending` | Pending Approval | `status === "Pending Approval"` |
| `awaiting_gr` | Awaiting GR | `status === "On Hold" && statusContext === "Awaiting GR"` |
| `approved` | Approved | `status === "Approved"` |
| `posted` | Posted | `status === "Posted"` |
| `paid` | Paid | `status === "Paid"` |

**data-testid pattern:** `tab-status-{tabId}` (e.g., `tab-status-all`, `tab-status-pending`)

---

### 2.6 Toolbar Controls

The toolbar sits between the status tabs and the data grid.

| Control | Description | data-testid |
|---------|-------------|-------------|
| Global Search | Input with Search icon, placeholder "Search all columns...", clears with X button | `input-global-search`, `button-clear-search` |
| Columns | Dropdown with drag-reorder handles + visibility toggles for all columns | `button-columns` |
| Views | Popover with save current view, load saved views, set default, delete | `button-views` |
| Filters | Popover with rule-based filter builder and saved filters | `button-filters` |

---

### 2.7 Data Grid Columns

**Default Column Order:**
```typescript
const DEFAULT_COLUMN_ORDER = [
  "select", "invoiceNumber", "poNumber", "docType", "vendor",
  "companyCode", "date", "dueDate", "assignee", "currency",
  "amount", "status", "aiConfidence", "actions"
];
```

| Column ID | Header Label | Sortable | data-testid (header) | Notes |
|-----------|-------------|----------|---------------------|-------|
| `select` | Checkbox | No | `checkbox-select-all` | Row selection for bulk actions |
| `invoiceNumber` | Invoice # | Yes | `header-invoice-number` | Clickable → navigates to detail |
| `poNumber` | PO # | Yes | `header-po-number` | Displays "—" if null |
| `docType` | Doc Type | Yes | `header-doc-type` | Badge: Invoice (blue), Credit Note (purple), Debit Note (orange), Self-Billing (teal) |
| `vendor` | Supplier | Yes | `header-supplier` | Truncated text |
| `companyCode` | Buyer | Yes | `header-buyer` | Maps code → name via `COMPANY_CODE_NAMES` |
| `date` | Date | Yes | `header-date` | String format "Mon DD, YYYY" |
| `dueDate` | Due Date | Yes | `header-due-date` | Red text + "X days overdue" if `dueDays < 0`, green "Due today" if 0 |
| `assignee` | Assignee | Yes | `header-assignee` | Avatar initials + name + role tooltip |
| `currency` | Currency | Yes | `header-currency` | 3-letter code (USD, EUR, etc.) |
| `amount` | Amount | Yes | `header-amount` | Formatted string, red for negatives |
| `status` | Status | Yes | `header-status` | `<StatusBadge>` component |
| `aiConfidence` | AI Confidence | Yes | `header-ai-confidence` | Color-coded progress bar |
| `actions` | — | No | — | "..." dropdown menu |

**Company Code → Buyer Name Mapping:**

| Code | Buyer Name |
|------|-----------|
| US01 | Serrala US Inc. |
| US02 | Serrala Americas LLC |
| US03 | Serrala West Coast |
| 1000 | Serrala US Inc. |
| 2000 | Serrala GmbH |
| 3000 | Serrala Asia Pacific |
| 4000 | Serrala UK Ltd |
| 5000 | Serrala France SAS |

---

### 2.8 StatusBadge Component

**Component:** `client/src/components/StatusBadge.tsx`

**Color Scheme:**

| Scheme | Chip CSS | Used For |
|--------|---------|----------|
| `red` | `bg-[#ff2900] text-white` | Exception, Rejected, Posting Error |
| `yellow` | `bg-[#ffc600] text-black` | Needs Review, On Hold |
| `green` | `bg-[#39b54a] text-white` | Approved, Posted, Paid |
| `purple` | `bg-[#6b47d7] text-white` | Processing |
| `teal` | `bg-[#049b96] text-white` | Pending Approval |
| `gray` | `bg-slate-500 text-white` | Received, Cancelled, Reversed |

**Sub-Status Context Severity (for context pills):**

| Severity | Text Color | Background | Contexts |
|----------|-----------|------------|----------|
| `high` | `text-red-700` | `bg-red-100` | Price Variance, Quantity Variance, Missing PO, Duplicate Detected, Date Logic Error, Zero Value, Vendor Blocked |
| `medium` | `text-orange-800` | `bg-orange-100` | Tax Variance, Missing GL Account, Missing Cost Center, Missing Contract, Missing Goods Receipt, UOM Mismatch, Period Closed, Account Locked |
| `low` | `text-blue-700` | `bg-blue-100` | Missing Tax Code, Awaiting GR |

**Props:**

```typescript
interface StatusBadgeProps {
  status: InvoiceStatus | string;
  context?: StatusContext | string;
  size?: "default" | "sm" | "lg";
  showContext?: boolean;
  showSubStatusOnly?: boolean;
  onContextClick?: () => void;
}
```

**data-testid patterns:**
- Status chip: `badge-status-{normalizedStatus}`
- Sub-status pill: `badge-substatus-{normalizedStatus}`
- Compact mode: `badge-compact-{normalizedStatus}`
- Context click action: `button-context-action`

---

### 2.9 AI Confidence Meter

Displayed as a colored horizontal bar with percentage text.

| Range | Color | Label |
|-------|-------|-------|
| >= 80% | Green | High confidence |
| 50-79% | Yellow/Amber | Medium confidence |
| < 50% | Red | Low confidence |

---

### 2.10 Row Actions Menu

Each row has a "..." (MoreVertical) dropdown with actions:

| Action | Icon | data-testid | Condition |
|--------|------|-------------|-----------|
| View Details | `Eye` | `action-view-{id}` | Always |
| Download | `Download` (submenu) | `action-download-{id}` | Always |
| → Primary Document | — | `action-download-primary-{id}` | Submenu item |
| → All Attachments | — | `action-download-all-{id}` | Submenu item |
| Add Comment | `MessageSquare` | `action-comment-{id}` | Always |
| Copy Invoice # | `Copy` | `action-copy-{id}` | Always |
| Withdraw | `Ban` | `action-withdraw-{id}` | Conditional |
| Cancel | `FileX` | `action-cancel-{id}` | Conditional |
| Request Credit Note | `FilePlus` | `action-credit-note-{id}` | Conditional |
| Remind Approver | `Bell` | `action-remind-{id}` | Conditional |

**data-testid for actions button:** `button-actions-{id}`

---

### 2.11 Bulk Actions

Bulk actions appear in a banner bar when rows are selected.

**data-testid:** `bulk-action-bar`

**Selection Controls:**

| Control | data-testid |
|---------|-------------|
| Clear selection checkbox | `checkbox-bulk-clear` |
| Select all filtered | `button-select-all-filtered` |
| Clear all | `bulk-action-clear` |

**Bulk Action Eligibility:**

| Action | Eligible Statuses | data-testid |
|--------|-------------------|-------------|
| Remind Approvers | Pending Approval | `bulk-action-remind` |
| Reassign | Pending Approval, Exception, Processing, Needs Review, On Hold | `bulk-action-reassign` |
| Export | All statuses | `bulk-action-export` |
| Add Comment | All statuses | `bulk-action-comment` |
| Change Status | Pending Approval, Processing, Exception, Needs Review, On Hold | `bulk-action-status` |
| Withdraw | Pending Approval, Processing | `bulk-action-withdraw` |

**Reassign Dialog Assignee List (15 entries):**

| ID | Name | Role |
|----|------|------|
| user-1 | Sarah Chen | AP Manager |
| user-2 | Michael Rodriguez | AP Analyst |
| user-3 | Emma Thompson | Senior AP Specialist |
| user-4 | James Wilson | AP Specialist |
| user-5 | Lisa Park | Procurement Lead |
| user-6 | David Kim | AP Supervisor |
| user-7 | Jennifer Martinez | Finance Manager |
| user-8 | Robert Brown | AP Clerk |
| user-9 | Amanda Foster | Treasury Analyst |
| user-10 | Christopher Lee | Controller |
| user-11 | Michelle Wang | AP Specialist |
| user-12 | Daniel Garcia | Vendor Manager |
| group-1 | AP Team | User Group |
| group-2 | Finance Leadership | User Group |
| group-3 | Procurement Team | User Group |

---

### 2.12 Export System

The export dialog opens from the bulk Export action and has 3 tabs:

#### Tab: Data Export

| Control | Description | data-testid |
|---------|-------------|-------------|
| Format Radio | CSV or XLSX | `radio-export-csv`, `radio-export-xlsx` |
| Column Selection | Checkboxes for each column | `checkbox-export-col-{key}` |
| Select All / Deselect All | Column selection controls | `button-export-select-all`, `button-export-deselect-all` |
| Include Attachments | Checkbox toggle | `checkbox-export-include-attachments` |
| Summary | Count of selected rows and columns | `text-export-data-summary` |
| Cancel / Export | Action buttons | `button-export-data-cancel`, `button-export-data-confirm` |

**Default Export Columns:**

| Key | Label | Default Checked |
|-----|-------|----------------|
| invoiceNumber | Invoice # | Yes |
| poNumber | PO # | Yes |
| docType | Doc Type | Yes |
| vendor | Supplier | Yes |
| date | Date | Yes |
| dueDate | Due Date | Yes |
| assignee | Assignee | Yes |
| currency | Currency | Yes |
| amount | Amount | Yes |
| status | Status | Yes |
| statusContext | Status Detail | No |
| aiConfidence | AI Confidence | No |
| companyCode | Company Code | No |

#### Tab: Attachments Export

| Control | data-testid |
|---------|-------------|
| Primary Document Only | `radio-attachment-primary` |
| All Attachments | `radio-attachment-all` |
| Summary | `text-export-attachments-summary` |
| Cancel / Download | `button-export-attachments-cancel`, `button-export-attachments-confirm` |

#### Tab: Email Report

| Control | data-testid |
|---------|-------------|
| Email Address | `input-email-report-address` |
| Format (CSV/XLSX) | `radio-email-format-csv`, `radio-email-format-xlsx` |
| Schedule | `select-email-schedule` |
| Schedule Options | `select-email-schedule-now`, `-daily`, `-weekly`, `-monthly` |
| Summary | `text-email-report-summary` |
| Cancel / Send | `button-email-report-cancel`, `button-email-report-confirm` |

---

### 2.13 Advanced Filter System

The filter builder uses rule-based conditions with AND/OR logic.

**Filter Operators by Type:**

| Type | Operators |
|------|-----------|
| Text | Contains, Equals, Starts with, Ends with |
| Number | Equals, Greater than, Less than, Greater or equal, Less or equal |
| Select | Is, Is not |

**Filterable Columns (COLUMN_CONFIG):**

| Column Key | Label | Type | Options (if select) |
|------------|-------|------|---------------------|
| `invoiceNumber` | Invoice # | text | — |
| `vendor` | Supplier | text | — |
| `date` | Date | text | — |
| `dueDate` | Due Date | text | — |
| `dueDays` | Due In Days | number | — |
| `amount` | Amount | number | — |
| `status` | Status | select | pending, matched, exception, approved, posted, rejected |
| `docType` | Doc Type | select | Invoice, Credit Note, Debit Note, Self-Billing |
| `assignee` | Assignee | text | — |
| `aiConfidence` | AI Confidence | number | — |
| `companyCode` | Buyer | text | — |
| `currency` | Currency | text | — |
| `poNumber` | PO # | text | — |

**Active Filters Indicator:** When filters are active, a "Clear all filters" button appears below the toolbar with `data-testid="button-clear-filters"`.

---

### 2.14 Saved Views & Filters

Both persist to `localStorage`.

**Storage Keys:**

| Key | Constant | Purpose |
|-----|----------|---------|
| `invoice_table_views` | `STORAGE_KEYS.VIEWS` | Saved column visibility + sorting |
| `invoice_table_filters` | `STORAGE_KEYS.FILTERS` | Saved filter rule sets |
| `invoice_table_default_view` | `STORAGE_KEYS.DEFAULT_VIEW` | Default view ID |
| `invoice_table_default_filter` | `STORAGE_KEYS.DEFAULT_FILTER` | Default filter ID |
| `invoice_table_column_order_v2` | `STORAGE_KEYS.COLUMN_ORDER` | Column drag-reorder state |

**View Controls:**

| Action | data-testid |
|--------|-------------|
| Save Current View | `button-save-view` |
| Load Saved View | `load-view-{viewId}` |
| Set as Default | `default-view-{viewId}` |
| Delete View | `delete-view-{viewId}` |

**Filter Controls:**

| Action | data-testid |
|--------|-------------|
| Create New Filter | `button-create-filter` |
| Load Saved Filter | `load-filter-{filterId}` |
| Set as Default | `default-filter-{filterId}` |
| Delete Filter | `delete-filter-{filterId}` |

---

### 2.15 Column Management

The Columns dropdown provides:

1. **Drag-and-Drop Reorder:** Grip handles on each column entry (`data-testid="reorder-column-{columnId}"`)
2. **Visibility Toggles:** Checkbox for each column (`data-testid="toggle-column-{columnId}"`)
3. **Persistence:** Column order saved to localStorage as `STORAGE_KEYS.COLUMN_ORDER`

---

### 2.16 Pagination

| Control | Description | data-testid |
|---------|-------------|-------------|
| Page Size Selector | Dropdown: 10, 20, 30, 50, 100 rows per page | `select-page-size` |
| Jump to Page | Number input | `input-invoices-jump-to-page` |
| First Page | Button with double-left chevron | `button-first-page` |
| Previous Page | Button with left chevron | `button-prev-page` |
| Next Page | Button with right chevron | `button-next-page` |

**Default:** `pageIndex: 0, pageSize: 10`

---

### 2.17 Mock Data

The Invoices page provides 34 mock invoices. Summary by status:

| Status | Count | Example Invoice Numbers |
|--------|-------|-------------------------|
| Pending Approval | 4 | INV-2024-0893, CN-2024-0121, INV-2024-0897, INV-2024-0912 |
| Exception | 5 | INV-2024-0892, INV-2024-0896, INV-2024-0898, INV-2024-0904, INV-2024-0911 |
| Approved | 4 | INV-2024-0894, SB-2024-0012, CN-2024-0122, INV-2024-0909 |
| Processing | 2 | DN-2024-0045, INV-2024-0916 |
| Posted | 4 | INV-2024-0895, INV-2024-0899, SB-2024-0013, INV-2024-0907 |
| Paid | 6 | INV-2024-0900, INV-2024-0901, INV-2024-0903, CN-2024-0123, INV-2024-0906, SB-2024-0014 |
| Needs Review | 2 | INV-2024-0902, INV-2024-0908 |
| On Hold | 3 | INV-2024-0905, INV-2024-0913, INV-2024-0914 + INV-2024-0915 |

**Doc Type Distribution:**
- Invoice: 24
- Credit Note: 3 (CN-2024-0121, CN-2024-0122, CN-2024-0123)
- Debit Note: 2 (DN-2024-0045, DN-2024-0046)
- Self-Billing: 3 (SB-2024-0012, SB-2024-0013, SB-2024-0014)

**StatusContext Values Used:**
- With Cost Center Owner, Price Variance, Missing Goods Receipt, With CFO, With Buyer, AI Agent Active, Quantity Variance, Business Rules, Missing Mandatory Data, Low Confidence Prediction, Tax Variance, Duplicate Detected, Disputed, Awaiting GR, Payment Block, Vendor Investigation, AI Agent Active

**Assignee Pool (6 people):**
- Sarah Chen (AP Specialist)
- Michael Torres (AP Manager)
- James Wilson (Finance Controller)
- Emily Rodriguez (AP Specialist)
- Lisa Patel (AP Supervisor)
- David Kim (AP Specialist)

**Company Codes Used:** US01, US02, US03

---

### 2.18 Navigation & Interactions

| Interaction | Behavior |
|-------------|----------|
| Click invoice number | Navigates to `/invoices/{invoiceNumber}` via `onViewDetails` callback |
| Click "Create Invoice" | Navigates to `/invoices/create` via `<Link>` |
| Click "View Details" in row action | Same as invoice number click |
| Select rows + bulk action | Opens corresponding dialog |
| Sort column header | TanStack Table multi-column sorting |
| Tab click | Filters table to show only matching status |
| Search | Real-time global filter across all visible columns |

---

### 2.19 DiscountCallout Component

**Component:** `client/src/components/DiscountCallout.tsx` (73 lines)
**data-testid:** `discount-callout`

A gradient banner card (`bg-gradient-to-r from-blue-50 to-indigo-50`) that highlights invoices eligible for early payment discounts. Includes a "View Discounts" action button (`data-testid="button-view-discounts"`).

---

### 2.20 Serrala Brand Styling Reference

| Element | Color | CSS |
|---------|-------|-----|
| Status: Approved/Posted/Paid | Serrala Green | `bg-[#39b54a]` |
| Status: Exception/Rejected | Critical Red | `bg-[#ff2900]` |
| Status: Processing | AI Purple | `bg-[#6b47d7]` |
| Status: Pending Approval | Teal | `bg-[#049b96]` |
| Status: Needs Review/On Hold | Warning Yellow | `bg-[#ffc600]` |
| Active sidebar item | Primary color | via `isActive` prop |
| Bulk action bar | Primary tint | `bg-primary/5 border-primary/20` |

---

### 2.21 Behavioral Notes

1. **TanStack React Table v5:** Uses object form API (`useReactTable({ ... })`). Supports `getCoreRowModel`, `getSortedRowModel`, `getFilteredRowModel`, `getPaginationRowModel`.

2. **Column Drag-and-Drop:** Column reorder state is tracked in `columnOrder` state and persisted to localStorage. Columns can be dragged via grip handles in the Columns dropdown.

3. **Select All Across Pages:** When all rows on current page are selected, a prompt appears asking if the user wants to select all filtered rows across all pages (`showSelectAllPrompt` state).

4. **Export File Generation:** CSV and XLSX files are generated client-side:
   - CSV: Standard comma-separated with quoted values
   - XLSX: XML-based SpreadsheetML format (not a true xlsx binary)

5. **Due Date Urgency:** `dueDays < 0` renders red text with "X days overdue". `dueDays === 0` renders green "Due today".

6. **Mention System:** The bulk comment dialog supports `@mentions` with a popup that searches the `MOCK_ASSIGNEES` list. Tracks `mentionQuery`, `mentionPosition`, and `showMentionPopup` state.

7. **No API Calls:** All data is currently from `mockInvoices` array — no backend integration. Table operates entirely client-side.

8. **Navigation:** Uses `wouter` — `useLocation` for programmatic navigation, `<Link>` for declarative.

---

*Version: 1.0*
*Last Updated: March 2026*
