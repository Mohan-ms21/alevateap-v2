# Resolution Center — Functional Specification

> **Version:** 1.0
> **Last Updated:** March 2026
> **Pipeline Phase:** Cross-Phase Exception Management
> **Tab Key:** `resolution` (sidebar navigation)

---

## 1. Overview

The Resolution Center is the unified exception management hub for Alevate AP. It surfaces all invoice blocks, data validation issues, matching discrepancies, coding gaps, and ERP posting errors generated across the 6-phase invoice processing pipeline. The page provides two distinct operating modes:

- **Manual Mode** — A traditional AP worklist with advanced grid capabilities, filtering, grouping, and contextual resolution drawers.
- **Agent Mode** — An AI-native "Agent Cockpit" that uses cluster-first design, confidence scoring, bulk resolution, and human-in-the-loop training to accelerate exception processing.

**Component Architecture:**

| Component | File | Responsibility |
|-----------|------|----------------|
| `Exceptions` | `client/src/pages/Exceptions.tsx` | Page shell, scope selector, mode toggle, KPI calculations |
| `ExceptionsTable` | `client/src/components/ExceptionsTable.tsx` | Manual Mode worklist grid (TanStack Table) |
| `AgentCockpitView` | `client/src/components/resolution/AgentCockpitView.tsx` | Agent Mode cockpit with clusters and focus stack |
| `ResolutionDrawer` | `client/src/components/resolution/ResolutionDrawer.tsx` | Contextual side-panel for category-specific resolution |
| `AgentResolutionModal` | `client/src/components/resolution/AgentResolutionModal.tsx` | AI proposal review with diff view and field overrides |
| `SmartLineGrid` | `client/src/components/resolution/SmartLineGrid.tsx` | Multi-line GL/Cost Center coding grid |
| `DuplicateDetective` | `client/src/components/resolution/DuplicateDetective.tsx` | Side-by-side duplicate comparison UI |
| `DataFixer` | `client/src/components/resolution/DataFixer.tsx` | Inline data correction (dates, values) |
| `InvoiceDetailDrawer` | `client/src/components/resolution/InvoiceDetailDrawer.tsx` | Full invoice detail side panel |

---

## 2. TypeScript Interfaces

### Core Data Model

```typescript
export interface Exception {
  id: string;
  invoice: string;
  vendor: string;
  type: StatusContext;
  status: InvoiceStatus;
  assignedTo: string | null;
  daysOpen: number;
  amount: number;
  dueDate: string;
  description?: string;
  createdDate?: string;
  returnedToAP?: boolean;
  postingError?: boolean;
  entityId?: string;
  receivedDate?: string;
  affectedLines?: InvoiceLine[];
  duplicateMatch?: DuplicateMatch;
  problematicValue?: string;
  invoiceDate?: string;
}

export interface InvoiceLine {
  lineNumber: number;
  description: string;
  amount: number;
  glAccount?: string;
  costCenter?: string;
}

export interface DuplicateMatch {
  invoiceNumber: string;
  vendor: string;
  amount: number;
  invoiceDate: string;
  status: string;
  paidDate?: string;
}
```

### InvoiceStatus Type

```typescript
export type InvoiceStatus =
  | "Received"
  | "Needs Review"
  | "Processing"
  | "Exception"
  | "On Hold"
  | "Pending Approval"
  | "Approved"
  | "Posting"
  | "Posted"
  | "Posting Error"
  | "Paid"
  | "Rejected"
  | "Cancelled"
  | "Reversed";
```

### StatusContext Type (Exception Types)

```typescript
export type StatusContext =
  // Data Validation Issues
  | "Capture Low Confidence"
  | "Duplicate Detected"
  | "Date Logic Error"
  | "Invalid Currency"
  | "UOM Mismatch"
  | "Total Amount Mismatch"
  | "Invalid PO Format"
  | "Invalid Tax ID"
  | "Missing Mandatory Data"
  | "Low Confidence Prediction"
  // Business Logic Exceptions
  | "Price Variance"
  | "Quantity Variance"
  | "Tax Variance"
  | "Unplanned Freight"
  | "Unexpected Line"
  | "Missing GL Account"
  | "Missing Cost Center"
  | "Missing Tax Code"
  | "Missing PO"
  | "Missing Contract"
  | "Awaiting GR"
  | "Missing Goods Receipt"
  // Hold Statuses
  | "Payment Block"
  | "Vendor Investigation"
  | "Internal Inquiry"
  | "Awaiting Credit Note"
  | "Disputed"
  // Posting Errors
  | "Period Closed"
  | "Vendor Blocked"
  | "Account Locked"
  // Workflow & Approval Contexts
  | "With Buyer"
  | "With Requisitioner"
  | "With MDM Specialist"
  | "With Cost Center Owner"
  | "With Project Manager"
  | "With CFO"
  | "Auto-Approved"
  | "Manually Approved"
  // ERP Contexts
  | "Syncing..."
  | "Success"
  | "Payment Blocked"
  // Terminal Contexts
  | "Full Payment"
  | "Partial Payment"
  | "Returned to Vendor"
  | "Internal Reject"
  | "Duplicate"
  | "Entry Mistake";
```

### Agent Mode Interfaces

```typescript
interface ClusterGroup {
  id: string;
  type: string;
  vendor: string;
  count: number;
  totalAmount: number;
  confidence: number;
  reasoning: string;
  primaryAction: string;
  primaryActionLabel: string;
  exceptions: Exception[];
}

interface FocusItem {
  exception: Exception;
  errors: Array<{ type: string; detail: string }>;
  aiReasoning: string;
  aiSuggestion: string;
  confidenceScore: number;
  suggestedResolution: string;
}
```

### Diff Row (Agent Resolution Modal)

```typescript
interface DiffRow {
  field: string;
  before: string;
  after: string;
  source: string;
  icon: LucideIcon;
  actionLabel: string;
}
```

### Filter & View Persistence

```typescript
interface FilterRule {
  id: string;
  field: string;
  operator: string;
  value: string;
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
```

### Issue Category Classification

```typescript
type IssueCategory =
  | "coding"
  | "variance"
  | "missing_document"
  | "posting"
  | "duplicate"
  | "data_integrity"
  | "other";
```

**Category Mapping:**

| IssueCategory | StatusContext Values |
|---------------|-------------------|
| `coding` | Missing GL Account, Missing Cost Center, Missing Tax Code |
| `variance` | Price Variance, Quantity Variance, Tax Variance |
| `missing_document` | Missing PO, Missing Goods Receipt, Missing Contract |
| `posting` | Period Closed, Vendor Blocked, Account Locked |
| `duplicate` | Duplicate Detected |
| `data_integrity` | Date Logic Error, UOM Mismatch |
| `other` | All others |

---

## 3. Page Header & Controls

### Mode Toggle (Segmented Pill)

A rounded pill control in the top-right header toggles between Manual and Agent Mode.

| Element | Description | data-testid |
|---------|-------------|-------------|
| Segmented pill container | Houses both mode buttons | `segmented-mode-pill` |
| Manual button | Switches to Manual Mode (User icon) | `button-mode-manual` |
| Agent Mode button | Switches to Agent Mode (Sparkles icon, gradient background when active) | `switch-agent-mode` |

- Agent Mode active style: `linear-gradient(135deg, #8b5cf6, #ec4899)`
- Manual Mode active style: white/gray background with shadow

### Entity Scope Selector

Filters all exceptions and KPIs by legal entity.

| Value | Label | Icon |
|-------|-------|------|
| `global` | Global (All Entities) | Globe |
| `US-100` | US-100 - US Operations | Building2 |
| `CA-100` | CA-100 - Canada Operations | Building2 |
| `DE-100` | DE-100 - Germany HQ | Building2 |

- data-testid: `select-scope`
- Currency mapping: `global`/`US-100` → USD ($), `CA-100` → CAD (C$), `DE-100` → EUR (€)

---

## 4. Manual Mode — KPI Dashboard

Displayed only in Manual Mode (`!agentMode`). Five metric cards in a responsive grid (`grid-cols-1 md:grid-cols-5`).

| Metric | Icon | Calculation | data-testid | Conditional Styling |
|--------|------|-------------|-------------|-------------------|
| Items Requiring Attention | AlertTriangle (amber) | `filteredExceptions.length` + total value sum | `metric-open-exceptions` | — |
| Internal SLA Breaches | Clock | Count where `daysStuck > TARGET_RESOLUTION_TIME_DAYS` (default: 2 days) | `metric-sla-breach-risk` | Red border + bg when count > 0 |
| Unassigned | UserX | Count where `assignedTo === null` | `metric-unassigned` | Amber border + bg when count > 0 |
| Avg Resolution Time | Timer | `sum(daysOpen) / count` | `metric-avg-resolution` | — |
| Resolved Today | CheckCircle (green) | Static: `8` (mock) | `metric-resolved-today` | — |

- KPI row container: `data-testid="standard-kpi-row"`
- SLA breach logic: `daysStuck = Math.floor((today - receivedDate) / (1000*60*60*24))`, breach if `daysStuck > TARGET_RESOLUTION_TIME_DAYS`
- `TARGET_RESOLUTION_TIME_DAYS = 2` (sourced from Global Settings)
- SLA breach tooltip: "Shows the number of exceptions that have been open longer than the Internal Target of {N} days defined in Global Settings."

---

## 5. Manual Mode — ExceptionsTable (Worklist)

### 5.1 Queue Tabs

Pre-defined filter views displayed as horizontal tab buttons above the grid.

| Tab ID | Label | Filter Logic | Notes |
|--------|-------|-------------|-------|
| `all` | All | No filter | Default |
| `my_tasks` | My Tasks | `assignedTo === currentUser` | Current user default: "Mohan" |
| `returned_to_ap` | Returned to AP | `returnedToAP === true` | `roleRestricted: true` |
| `unassigned` | Unassigned | `assignedTo === null` | — |
| `data_issues` | Data Issues | `status === "Needs Review"` | Duplicate Detected, Date Logic Error, etc. |
| `business_issues` | Business Issues | `status === "Exception"` | Variances, Missing PO, etc. |
| `posting_errors` | Posting Errors | `status === "Posting Error"` | Period Closed, Vendor Blocked, etc. |

### 5.2 Grid Columns

Built with TanStack Table (`@tanstack/react-table`). Default column order:

| Order | Column ID | Label | Type | Sortable | Features |
|-------|-----------|-------|------|----------|----------|
| 1 | `select` | (checkbox) | — | No | Row selection checkbox |
| 2 | `invoice` | Invoice # | text | Yes | Clickable link to full invoice view |
| 3 | `vendor` | Supplier | text | Yes | — |
| 4 | `type` | Issue | select | Yes | Renders with `StatusBadge` component |
| 5 | `amount` | Amount | number | Yes | Formatted as currency |
| 6 | `dueDate` | Due Date | text | Yes | Color-coded (red if past due) |
| 7 | `assignedTo` | Assigned To | text | Yes | Shows "Unassigned" badge if null |
| 8 | `actions` | (actions) | — | No | Resolve, Reassign, Quick Resolve buttons |

### 5.3 Grid Features

**Column Management:**
- Column visibility toggle (dropdown with checkboxes)
- Column reordering via drag-and-drop (`draggedColumn` state)
- Saved Views persist column visibility + sorting to localStorage

**Sorting:**
- Multi-column sorting supported
- Visual indicators: ArrowUp/ArrowDown/ArrowUpDown icons in column headers

**Grouping:**
- `GROUP_BY_OPTIONS`: No Grouping, Invoice, Supplier, Issue Type, Status, Assignee
- Collapsible group headers with expand/collapse toggle
- Group headers show group name and item count

**Pagination:**
- Default page size: 25 rows
- Navigation: First, Previous, Next, Last (ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight)
- Page size selector

**Global Search:**
- Text input with Search icon for full-text filtering across all columns

### 5.4 Filter System

Multi-rule filter builder with AND/OR logic.

**Filter Operators by Column Type:**

| Column Type | Operators |
|-------------|----------|
| `text` | Contains, Equals, Starts with, Ends with |
| `number` | Equals, Greater than, Less than, Greater or equal, Less or equal |
| `select` | Is, Is not |

**Column Filter Options:**

| Field | Type | Select Options (if applicable) |
|-------|------|-------------------------------|
| `invoice` | text | — |
| `vendor` | text | — |
| `type` | select | Price Variance, Quantity Variance, Tax Variance, Missing PO, Missing GL Account, Missing Cost Center, Missing Tax Code, Missing Contract, Missing Goods Receipt, Duplicate Detected, Date Logic Error, Period Closed, Vendor Blocked, Account Locked, Awaiting GR |
| `status` | select | Needs Review, Exception, Posting Error |
| `assignedTo` | text | — |
| `amount` | number | — |
| `dueDate` | text | — |

**Saved Filters:**
- Persist to localStorage (`exceptions_table_filters`)
- Support default filter (auto-applied on page load)
- Filter logic toggle: AND / OR

### 5.5 Saved Views & Filters

Persisted via localStorage with the following keys:

| Key | Storage Key | Data |
|-----|-------------|------|
| Views | `exceptions_table_views` | Array of `SavedView` |
| Filters | `exceptions_table_filters` | Array of `SavedFilter` |
| Default View | `exceptions_table_default_view` | View ID string |
| Default Filter | `exceptions_table_default_filter` | Filter ID string |
| Column Order | `exceptions_table_column_order` | String array |

### 5.6 Row Actions

Each row provides the following actions:

**Resolve Action** — Opens a dialog with resolution options:

| Resolution ID | Label | Description |
|---------------|-------|-------------|
| `match_manually` | Match Manually | Manually match invoice to PO or GR |
| `create_po` | Create Purchase Order | Create a new PO for this invoice |
| `adjust_price` | Accept Price Difference | Accept the price variance and proceed |
| `request_credit` | Request Credit Note | Request vendor to issue credit note |
| `escalate` | Escalate to Manager | Send to supervisor for review |
| `mark_duplicate` | Mark as Duplicate | Flag invoice as duplicate and close |
| `reject` | Reject Invoice | Reject and return to vendor |
| `other` | Other Resolution | Custom resolution with notes |

**Reassign Action** — Opens assignee selection dialog.

**Quick Resolve** — Opens the `ResolutionDrawer` (contextual side panel).

### 5.7 Available Assignees

| ID | Name | Role |
|----|------|------|
| `mohan` | Mohan | AP Specialist |
| `sarah` | Sarah Johnson | AP Manager |
| `mike` | Mike Chen | AP Specialist |
| `emma` | Emma Wilson | Senior AP Analyst |
| `lisa` | Lisa Park | AP Specialist |
| `robert` | Robert Kim | AP Specialist |
| `david` | David Lee | AP Analyst |
| `ai_agent` | AI Agent | Automated Processing |

---

## 6. Resolution Drawer (Manual Mode)

The `ResolutionDrawer` is a contextual `Sheet` (side panel) that provides category-specific resolution UIs. It classifies each exception via `getIssueCategory()` and renders the appropriate resolution interface.

### 6.1 Issue Category → Resolution UI

| IssueCategory | UI Component | Action Button Label |
|---------------|-------------|-------------------|
| `coding` | GL Account / Cost Center select (single line) or `SmartLineGrid` (multi-line) | "Update & Reprocess" |
| `variance` | PO vs Invoice comparison with Accept/Short Pay/Request Credit radio options | "Submit Resolution" |
| `missing_document` | PO/Contract/GR search with link action + "Nudge Buyer" | "Link & Reprocess" or "Send Reminder" |
| `posting` | Error description with retry action | "Retry Posting" |
| `duplicate` | `DuplicateDetective` component (side-by-side comparison) | "Confirm Duplicate" / "Mark as Unique" |
| `data_integrity` | `DataFixer` component (inline correction) | Handled by DataFixer |

### 6.2 Coding Resolution

**Single-Line:**
- GL Account dropdown: 6 options (6100-100 Office Supplies, 6200-200 IT Equipment, 6300-300 Professional Services, 6400-400 Marketing Expenses, 6500-500 Travel & Entertainment, 6600-600 Utilities)
- Cost Center dropdown: 6 options (CC-1000 Corporate HQ, CC-2000 Engineering, CC-3000 Sales & Marketing, CC-4000 Operations, CC-5000 Finance, CC-6000 Human Resources)

**Multi-Line (SmartLineGrid):**
- Editable data grid showing all `affectedLines`
- Per-line GL Account and Cost Center assignment
- "Apply to All" action for batch coding
- Submit requires all lines to have assignments

### 6.3 Variance Resolution

Displays a comparison card showing:
- PO Amount (simulated at 90% of invoice amount)
- Invoice Amount
- Variance Amount and Percentage

Resolution options (RadioGroup):
- `accept` — Accept Variance (proceed with full payment)
- `short_pay` — Short Pay (pay PO amount, flag remainder)
- `request_credit` — Request Credit (notify vendor for credit note)

### 6.4 Missing Document Resolution

- Search input for PO/Contract/GR number
- "Nudge Buyer" action (sends reminder email)
- Link & Reprocess on match

### 6.5 Duplicate Detection (DuplicateDetective)

Side-by-side comparison of:
- **Current Invoice:** invoice number, vendor, amount, date
- **Source of Truth:** matched invoice number, vendor, amount, date, status, paid date

Actions:
- "Confirm Duplicate" → Auto-reject
- "Mark as Unique" → Continue processing

### 6.6 Data Integrity Fix (DataFixer)

Inline correction UI for:
- Date Logic Error: shows problematic value, allows manual date correction
- UOM Mismatch: allows unit correction

---

## 7. Agent Mode — Agent Cockpit View

The Agent Cockpit replaces the traditional worklist with a cluster-first, AI-native interface. It is activated via the mode toggle pill.

### 7.1 Live Command Rail

A gradient status bar (`from-[#4a1259] to-[#8c1c58]`) across the top showing real-time system status.

| Element | Content | data-testid |
|---------|---------|-------------|
| Agent Status | "Autonomous Active" (green dot with ping animation) | `rail-agent-status` |
| Velocity | `{throughputValue} inv/hr` (oscillates 30-60, updates every 3s) | `rail-velocity` |
| Time Saved | `{timeSavedHours} hrs` (calculated from exceptions + resolved clusters) | `rail-time-saved` |
| Live Ticker | Rotating auto-resolution messages with "Live" badge | `rail-live-ticker` |

**Ticker Messages** (rotate every 4 seconds):
1. "Auto-corrected Tax on INV-2922 (2s ago)"
2. "GL Account assigned to INV-3841 (8s ago)"
3. "Tolerance override applied to INV-1055 (15s ago)"
4. "Duplicate blocked: INV-4102 (22s ago)"
5. "Cost Center mapped for INV-2710 (31s ago)"

### 7.2 Velocity HUD (KPI Cards)

Three metric cards in a 3-column grid.

| Metric | Icon | Color | Content | data-testid |
|--------|------|-------|---------|-------------|
| Cash Preservation | TrendingUp | `#39b54a` | Dollar amount in error prevention | `metric-cash-preservation` |
| Workload Reduction | Zap | `#8b5cf6` | Percentage of touchless processing | `metric-workload-reduction` |
| Bottleneck | AlertTriangle | amber (if ≥20%) | Most common exception type with percentage | `metric-bottleneck-alert` |

- Bottleneck calculation: finds the `StatusContext` with the highest count, calculates percentage of total
- Bottleneck card gets amber border when `pct >= 20`

### 7.3 Workspace Layout

Two-panel layout: **Focus Stack** (60%, 3 cols) + **Smart Clusters** (40%, 2 cols).

```
┌────────────────────────────────┬──────────────────────┐
│  Needs Guidance (Focus Stack)  │  Pattern Resolutions │
│  60% width — 3 cols            │  40% width — 2 cols  │
│                                │  (Smart Clusters)    │
│  [Priority Item Card]          │  [Cluster Card 1]    │
│  [Next Up Cards]               │  [Cluster Card 2]    │
│                                │  [Cluster Card 3]    │
└────────────────────────────────┴──────────────────────┘
```

### 7.4 Smart Clusters (Pattern Resolutions)

Clusters are auto-generated by grouping exceptions with the same `type + vendor` where `count >= 2`. Additionally, 3 synthetic clusters are injected to demonstrate the pattern:

**Synthetic Clusters:**

| Cluster ID | Type | Vendor | Count | Confidence | Primary Action |
|------------|------|--------|-------|------------|---------------|
| `synthetic__tax_minor` | Tax Variance | Staples | 4 | 94% | Accept Variance & Pay |
| `synthetic__price_overcharge` | Price Variance | Uline Industrial | 3 | 91% | Request Credit Notes (Bulk) |
| `synthetic__duplicate_block` | Duplicate Detected | Cloud Services | 2 | 97% | Block & Reject |

**Cluster Resolution Actions by Exception Type:**

| Exception Type | Primary Action | Label | Confidence | Button Color |
|---------------|---------------|-------|------------|-------------|
| Tax Variance | `accept_variance_pay` | Accept Variance & Pay | 94% | `#39b54a` (green) |
| Price Variance | `request_credit_notes` | Request Credit Notes (Bulk) | 91% | `#d97706` (amber) |
| Duplicate Detected | `block_reject` | Block & Reject | 96% | `#ff0d5e` (pink) |
| Missing PO | `route_procurement` | Route to Procurement | 88% | `#39b54a` (green) |
| Quantity Variance | `send_gr_confirmation` | Email Warehouse | 85% | `#39b54a` (green) |
| Missing GL Account | `apply_predicted_gl` | Apply GL Codes & Approve | 82% | `#39b54a` (green) |
| Date Logic Error | `correct_dates` | Correct Dates & Reprocess | 78% | `#39b54a` (green) |
| Other | `batch_resolve` | Resolve All | 80% | `#39b54a` (green) |

**Cluster Card Features:**
- Expandable: click to show individual exceptions within the cluster
- Per-item checkbox selection (all selected by default)
- Selective resolution: can deselect items before bulk action
- Unselected items move to "Needs Guidance" queue
- Cluster sorting: by count (descending), then by totalAmount (descending)

**Cluster Card data-testids:**
- Card: `cluster-card-{clusterId}`
- Resolve button: `button-resolve-cluster-{clusterId}`

### 7.5 Focus Stack (Needs Guidance)

Items that are not part of any cluster (single exceptions per invoice, or with unique type+vendor) appear in the Focus Stack. They are sorted by: error count (descending), then daysOpen (descending).

**Focus Item Card Structure:**
1. **Header**: Invoice number, vendor, amount, "Priority Item" badge, days open badge (if >3)
2. **Confidence Score**: Brain icon with percentage + color-coded background
3. **Error List**: Each error displayed as a destructive pill (`{type} ({detail})`)
4. **AI Reasoning**: Blue-tinted card with Bot icon explaining the analysis
5. **AI Suggestion**: Green-tinted card with Sparkles icon showing recommended action (single-error items only)
6. **Action Buttons**: Vary by error count

**Confidence Color Thresholds:**

| Score Range | Text Color | Background |
|-------------|-----------|-----------|
| ≥ 85% | green-600 | green-100 |
| 70-84% | amber-600 | amber-100 |
| < 70% | orange-600 | orange-100 |

**Single-Error Focus Item Actions:**

| Button | Label | data-testid | Behavior |
|--------|-------|-------------|----------|
| Primary (green) | Accept & Train | `button-accept-train-{excId}` | Resolves exception, triggers Agent Training modal |
| Secondary | Review Details | `button-review-{excId}` | Opens `AgentResolutionModal` |
| Ghost | Skip | `button-skip-{excId}` | Advances to next focus item |

**Multi-Error Focus Item Actions:**

| Button | Label | data-testid | Behavior |
|--------|-------|-------------|----------|
| Outline (pink border) | Verify Fix | `button-review-{excId}` | Opens `AgentResolutionModal` |
| Ghost | Open Full Editor | `button-open-editor-{excId}` | Opens `InvoiceDetailDrawer` |
| Ghost | Skip | `button-skip-{excId}` | Advances to next focus item |

**AI Reasoning by Exception Type:**

| Exception Type | AI Reasoning Pattern | Confidence | Suggested Resolution |
|---------------|---------------------|------------|---------------------|
| Price Variance | Agent analyzed {N} errors, proposes composite fix | 65% | `manual_review` |
| Vendor Blocked | Vendor has payment block in ERP, last 3 invoices processed after removal | 58% | `escalate_vendor_mgmt` |
| Period Closed | Posting period closed, needs reposting to current open period | 80% | `repost_next_period` |
| Missing Cost Center | Historical coding patterns suggest CC-4200 (Marketing), last 8 invoices used this | 78% | `apply_predicted_coding` |
| Awaiting GR | Warehouse has avg GR delay of 2.3 days, item is {N} days old | 68% | `send_gr_reminder` |
| Other | Requires human judgment | 45% | `manual_review` |

**Next Up Queue:**
- Shows up to 3 upcoming focus items below the current priority item
- Clickable cards to jump to any item
- Displays: invoice number, vendor, amount, confidence score, error count badge

**Empty State:**
- CheckCircle icon (emerald)
- "Agent Unblocked" heading
- "No items need guidance." description

### 7.6 Agent Resolution Modal

Full-screen modal (`AgentResolutionModal`) for reviewing AI-proposed changes. Features a diff-based review interface.

**Modes:** `review` (default) | `correct`

**Diff Row Generation** — Maps each error type to a structured before/after comparison:

| Error Type | Field | Before | After | Source | Action Label |
|-----------|-------|--------|-------|--------|-------------|
| Price Variance | Unit Price | PO price | Invoice price | Invoice OCR | Approve Price |
| Tax Variance | Tax Rate | 7.00% | 9.50% | Tax Authority DB | Update Tax |
| Quantity Variance | Quantity | 100 units | 115 units | Goods Receipt | Adjust Qty |
| Missing PO | PO Reference | [Empty] | Auto-matched | PO Matching Engine | Link PO |
| Missing GL Account | GL Account | [Empty] | 6000-Software | Vendor Rule | Assign GL |
| Missing Cost Center | Cost Center | [Empty] | CC-4200 | Historical Pattern | Set Cost Center |
| Duplicate Detected | Invoice Status | Original (Posted) | Current (Blocked) | Duplicate Engine | Block Duplicate |
| Period Closed | Posting Period | Closed period | Current Open Period | Period Calendar | Repost Period |
| Vendor Blocked | Vendor Status | Blocked | Active (Pending) | Vendor Master | Escalate Vendor |
| Awaiting GR | GR Status | Not Received | Reminder Sent | Warehouse System | Send GR Reminder |
| Date Logic Error | Invoice Date | Invalid date | Corrected | Date Validation | Fix Date |

**Reference Data Panel:** Shows PO number, PO date, PO amount, vendor ID, payment terms, and last 3 invoice history.

**Modal Actions:**

| Action | Behavior |
|--------|----------|
| Accept | Resolves with AI recommendation, closes modal |
| Correct | Switches to "correct" mode, enables field value overrides via inline text inputs |
| Reject | Rejects the invoice with error types as reason |

**Confidence Display:**
- Progress bar with percentage
- ≥80%: emerald
- 50-79%: amber
- <50%: red

### 7.7 Agent Training (Human-in-the-Loop)

After any resolution in Agent Mode (accept, correct, or manual fix), a "Teacher Modal" dialog appears:

- **Title:** "Teach the Agent?"
- **Content:** Shows the vendor name and the resolution pattern applied
- **"Yes, apply to future invoices"** → Toast: "Agent Trained — This resolution pattern will be applied to future invoices from {vendor}."
- **"No, one-time fix"** → Toast: "One-time Fix — This resolution will not be applied to future invoices."

---

## 8. AI Mode Behavior

> **Current Implementation Note:** The Resolution Center currently manages Manual/Agent Mode via local component state (`agentMode` boolean in `Exceptions.tsx`). It does **not** currently read `aiMode` from `SettingsContext`. The mode toggle is always visible regardless of the global AI mode setting. The table below describes the **intended** behavior for full integration:

| AI Mode | Mode Toggle | Agent Cockpit | AI Suggestions | Autonomous Processing |
|---------|-------------|---------------|----------------|----------------------|
| `rules-only` | Manual only (Agent Mode hidden/disabled) | Not available | Not displayed | None |
| `ai-assisted` | Both modes available | Available | Confidence scores + reasoning shown | User must approve every action |
| `ai-agents` | Both modes available (Agent Mode primary) | Primary interface | Full AI reasoning + suggestions | High-confidence items processed automatically in background |

**Current behavior:** Both Manual and Agent Mode are always available via the segmented pill toggle. The `agentMode` state defaults to `false` (Manual Mode).

---

## 9. Mock Data Summary

### Exception Records (19 total)

| ID | Invoice | Vendor | Type | Status | Assigned To | Entity | Days Open |
|----|---------|--------|------|--------|-------------|--------|-----------|
| EXC-240-001 | INV-2024-1240 | Office Supplies Co. | Missing PO | Exception | Mohan | US-100 | 2 |
| EXC-240-002 | INV-2024-1240 | Office Supplies Co. | Price Variance | Exception | Sarah Johnson | US-100 | 2 |
| EXC-240-003 | INV-2024-1240 | Office Supplies Co. | Tax Variance | Needs Review | (unassigned) | US-100 | 2 |
| EXC-241-001 | INV-2024-1241 | Tech Solutions Inc. | Price Variance | Exception | Sarah Johnson | CA-100 | 5 |
| EXC-241-002 | INV-2024-1241 | Tech Solutions Inc. | Missing GL Account | Exception | Mike Chen | CA-100 | 5 |
| EXC-242-001 | INV-2024-1242 | Cloud Services | Duplicate Detected | Needs Review | (unassigned) | DE-100 | 1 |
| EXC-243-001 | INV-2024-1243 | Marketing Agency | Missing Cost Center | Exception | Mike Chen | DE-100 | 3 |
| EXC-244-001 | INV-2024-1244 | Consulting Partners | Quantity Variance | Exception | (unassigned) | US-100 | 7 |
| EXC-244-002 | INV-2024-1244 | Consulting Partners | Price Variance | Exception | Lisa Park | US-100 | 7 |
| EXC-245-001 | INV-2024-1245 | Industrial Equipment | Period Closed | Posting Error | Lisa Park | CA-100 | 4 |
| EXC-245-002 | INV-2024-1245 | Industrial Equipment | Vendor Blocked | Posting Error | Mohan | CA-100 | 4 |
| EXC-246-001 | INV-2024-1246 | Logistics Partners | Missing PO | Exception | (unassigned) | DE-100 | 1 |
| EXC-247-001 | INV-2024-1247 | Software Vendors Inc. | Date Logic Error | Needs Review | David Lee | US-100 | 6 |
| EXC-247-002 | INV-2024-1247 | Software Vendors Inc. | Duplicate Detected | Needs Review | David Lee | US-100 | 6 |
| EXC-248-001 | INV-2024-1248 | Global Supplies Ltd. | Quantity Variance | Exception | Emma Wilson | DE-100 | 3 |
| EXC-248-002 | INV-2024-1248 | Global Supplies Ltd. | Awaiting GR | Exception | (unassigned) | DE-100 | 3 |
| EXC-249-001 | INV-2024-1249 | Multi-Product Distributors | Missing GL Account | Exception | Mike Chen | US-100 | 2 |
| EXC-250-001 | INV-2024-1250 | Cloud Services | Duplicate Detected | Needs Review | Sarah Johnson | CA-100 | 1 |
| EXC-251-001 | INV-2024-1251 | Future Tech Corp. | Date Logic Error | Needs Review | (unassigned) | DE-100 | 1 |

### Entity Distribution

| Entity | Count | Statuses |
|--------|-------|----------|
| US-100 | 7 | Exception (4), Needs Review (2), Posting Error (1) |
| CA-100 | 4 | Exception (1), Posting Error (2), Needs Review (1) |
| DE-100 | 5 | Exception (3), Needs Review (2) |

---

## 10. Data-Testid Reference

### Page-Level

| Element | data-testid |
|---------|-------------|
| Page container | `page-resolution-center` |
| Mode toggle pill | `segmented-mode-pill` |
| Manual mode button | `button-mode-manual` |
| Agent mode button | `switch-agent-mode` |
| Scope selector | `select-scope` |

### Manual Mode KPIs

| Element | data-testid |
|---------|-------------|
| KPI row container | `standard-kpi-row` |
| Open exceptions count | `metric-open-exceptions` |
| SLA breach count | `metric-sla-breach-risk` |
| Unassigned count | `metric-unassigned` |
| Avg resolution time | `metric-avg-resolution` |
| Resolved today | `metric-resolved-today` |

### Agent Mode — Command Rail

| Element | data-testid |
|---------|-------------|
| Cockpit container | `agent-cockpit-view` |
| Command rail | `live-system-rail` |
| Agent status | `rail-agent-status` |
| Velocity metric | `rail-velocity` |
| Time saved metric | `rail-time-saved` |
| Live ticker | `rail-live-ticker` |

### Agent Mode — Velocity HUD

| Element | data-testid |
|---------|-------------|
| HUD container | `velocity-hud` |
| Cash preservation card | `metric-cash-preservation` |
| Workload reduction card | `metric-workload-reduction` |
| Bottleneck card | `metric-bottleneck-alert` |

### Agent Mode — Workspace

| Element | data-testid |
|---------|-------------|
| Focus stack container | `focus-stack` |
| Smart clusters container | `smart-clusters` |
| Focus card | `focus-card-{excId}` |
| Focus errors list | `focus-errors-list` |
| Individual error | `focus-error-{index}` |
| Accept & Train button | `button-accept-train-{excId}` |
| Review button | `button-review-{excId}` |
| Skip button | `button-skip-{excId}` |
| Open Full Editor button | `button-open-editor-{excId}` |
| Next up card | `next-up-card-{excId}` |
| Cluster card | `cluster-card-{clusterId}` |
| Cluster resolve button | `button-resolve-cluster-{clusterId}` |

### Resolution Drawer

| Element | data-testid |
|---------|-------------|
| Drawer container | `resolution-drawer` |
| Drawer title | `drawer-title` |

---

## 11. Serrala Brand Styling

The Resolution Center adheres to Serrala brand guidelines:

| Element | Color | Usage |
|---------|-------|-------|
| Accept / Approve buttons | `#39b54a` | Primary positive actions (Accept & Train, cluster approve) |
| Block / Reject buttons | `#ff0d5e` | Destructive actions (Block & Reject, duplicate confirmation) |
| Credit / Amber actions | `#d97706` | Warning actions (Request Credit Notes) |
| Agent Mode gradient | `#8b5cf6 → #ec4899` | Agent Mode toggle active state |
| Command Rail gradient | `#4a1259 → #8c1c58` | Live system rail background |
| AI Reasoning | blue-50/blue-950 | Bot insight panels |
| AI Suggestion | green-50/green-950 | Sparkles suggestion panels |

---

## 12. Behavioral Notes

- The Resolution Center page is accessible via the sidebar as "Resolution Center"
- `DiscountCallout` component is shown only in Manual Mode (above the KPI row)
- Exception resolution triggers a toast notification: "Exception Resolved — {id} has been resolved with action: {resolution}"
- Reassignment updates the exception's `assignedTo` in-memory and triggers a toast: "Exception Assigned — {id} has been assigned to {newAssignee}"
- In Agent Mode, resolved clusters and focus items are tracked via `Set<string>` state to hide them from the active view
- The Focus Stack excludes any exceptions already claimed by Smart Clusters (via `clusteredIds` set)
- Focus items group exceptions by invoice number — a single invoice with multiple errors appears as one Focus Item with multiple error pills
- Throughput velocity value oscillates between 30-60 inv/hr (updated every 3 seconds with random delta ±1-3)
- Time saved calculation: `(exceptions.length * 0.28 + resolvedClusters.size * 1.2).toFixed(1)` hours
- Agent Training modal appears after every resolution in Agent Mode (accept, correct, or manual fix from drawer)
- All cluster exceptions are selected by default; users can deselect individual items before bulk resolution
- Empty Smart Clusters state: "All Patterns Cleared — Great job! Batch work is complete."
- Empty Focus Stack state: "Agent Unblocked — No items need guidance."

---

*Version: 1.0*
*Last Updated: March 2026*
