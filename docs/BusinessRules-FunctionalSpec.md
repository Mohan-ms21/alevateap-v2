# Alevate AP — Business Rules Functional Specification

## Document Information
| Attribute | Value |
|-----------|-------|
| Version | 5.0 |
| Last Updated | March 10, 2026 |
| Status | Production |
| Owner | AP Automation Product Team |
| Module | Business Rules Engine |

---

## Table of Contents

1. [Overview](#1-overview)
2. [Business Rules Workspace](#2-business-rules-workspace)
3. [Six-Phase Processing System](#3-six-phase-processing-system)
4. [Rule Types Reference](#4-rule-types-reference)
5. [Create/Edit Rule Dialog](#5-createedit-rule-dialog)
6. [Condition Builder](#6-condition-builder)
7. [Flow Control & Execution Logic](#7-flow-control--execution-logic)
8. [Scope & Multi-Tenancy](#8-scope--multi-tenancy)
9. [Processing Modes & AI Integration](#9-processing-modes--ai-integration)
10. [System Safety Nets](#10-system-safety-nets)
11. [TypeScript Interfaces](#11-typescript-interfaces)
12. [Mock Data Reference](#12-mock-data-reference)

---

## 1. Overview

### 1.1 Purpose

The Business Rules Engine in Alevate AP provides a comprehensive framework for automating invoice processing workflows. It enables organizations to define rules that govern how invoices are validated, matched, coded, routed for approval, and posted to ERP systems.

### 1.2 Navigation Path

`Left Navigation Pane → Business Rules` (under Setup section, route: `/rules`)

### 1.3 Shared State Architecture

The Business Rules page consumes `aiMode` from `SettingsContext` via the `useSettings()` hook:
- **`currentAIMode`**: Controls visibility of the AI Mode Banner and determines whether rules or AI agents handle processing
- Type: `AIMode = "rules-only" | "ai-assisted" | "ai-agents"`
- When `ai-assisted` or `ai-agents`: An amber/blue banner appears indicating rules are paused and AI agents are active

### 1.4 Document Ingestion Architecture

Alevate AP receives invoices through **two distinct ingestion paths**:

#### Path 1: Via Alevate Capture (Separate Product)
Alevate Capture handles document ingestion, OCR extraction, and field identification. After processing, Capture sends digital invoice records to Alevate AP.

**Sources processed by Capture:**
- Email attachments (PDFs sent to dedicated mailbox)
- Scanned documents (scan-to-folder workflows)
- EDI (Electronic Data Interchange) feeds
- E-invoicing documents from providers:
  - PEPPOL (Pan-European Public Procurement Online)
  - Sovos (global tax compliance)
  - Digiteal (European e-invoicing)
  - SAP DRC (Document and Reporting Compliance)
  - Other regional e-invoicing networks

#### Path 2: Direct Integration (Supplier Portal)
The **Supplier Portal** connects directly to Alevate AP, bypassing Capture entirely. Suppliers submit invoices through the portal interface, and the data flows directly into Alevate AP for processing.

```
┌─────────────────────────────────────────────────────────────────────┐
│                    DOCUMENT INGESTION PATHS                         │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  PATH 1: Via Alevate Capture                                        │
│  ┌──────────────┐                                                   │
│  │ Email PDFs   │──┐                                                │
│  ├──────────────┤  │     ┌─────────────────┐     ┌──────────────┐  │
│  │ Scanned Docs │──┼────▶│ Alevate Capture │────▶│  Alevate AP  │  │
│  ├──────────────┤  │     │  (OCR/Extract)  │     │              │  │
│  │ EDI Feeds    │──┤     └─────────────────┘     │              │  │
│  ├──────────────┤  │                             │              │  │
│  │ E-Invoicing  │──┘                             │              │  │
│  │ (PEPPOL,     │                                │              │  │
│  │  Sovos, etc) │                                │              │  │
│  └──────────────┘                                │              │  │
│                                                  │              │  │
│  PATH 2: Direct Integration                      │              │  │
│  ┌──────────────┐                                │              │  │
│  │  Supplier    │────────────────────────────────┤              │  │
│  │   Portal     │  (Direct - No Capture)         └──────────────┘  │
│  └──────────────┘                                                   │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### 1.5 Key Capabilities

- **Rule-based automation**: Define conditions and actions that execute automatically during invoice processing
- **AI-assisted processing**: Leverage machine learning to enhance rule accuracy and suggest optimizations
- **Agentic AI mode**: Fully autonomous processing with AI agents making decisions within defined guardrails
- **Multi-tenancy support**: Configure rules at global, company code, or multi-entity levels
- **ERP-agnostic design**: Works with SAP, Oracle, NetSuite, Microsoft Dynamics, and custom integrations

### 1.6 Standard Roles

| Role | Description | Business Rules Access |
|------|-------------|----------------------|
| AP Specialist | Day-to-day invoice processing, exception handling | **View only** - can view rules to understand processing logic |
| AP Manager | Team oversight, AP configuration, escalation handling | **Full access** - create, edit, delete, configure all rule types |
| Admin | System configuration, integration management, user administration | **Full access** - create, edit, delete, configure all rule types |
| Approver | Approve invoices within delegation limits | **No access** - Business Rules menu hidden from navigation |
| Buyer | Create and manage purchase orders, vendor relationships | **No access** - Business Rules menu hidden from navigation |
| Requisitioner | Create purchase requisitions, track order status | **No access** - Business Rules menu hidden from navigation |
| MDM Specialist | Manage master data (vendors, GL accounts, cost centers) | **No access** - Business Rules menu hidden from navigation |

---

## 2. Business Rules Workspace

### 2.1 Page Header

| Element | Type | data-testid | Description |
|---------|------|-------------|-------------|
| Page Title | H1 | `page-business-rules` | "Business Rules" |
| AI Mode Banner | Conditional Banner | `banner-business-rules-mode` | Shows when AI mode is active; amber for `ai-agents`, blue for `ai-assisted` |
| View Mode Toggle | Button Group | `button-view-card`, `button-view-list` | Toggle between card (grid) and list (table) views |

### 2.2 View Modes

#### Grid View (Card Layout) — `viewMode = "card"`

The default view presents rules as visual cards organized by processing phase. Each card displays:

| Element | Description | data-testid |
|---------|-------------|-------------|
| Rule Name | Primary identifier with Sparkles badge if AI-generated | — |
| Rule Type | Visual badge with phase indicator (e.g., "Data Quality") | — |
| Scope | Globe (Global) or Building2 (Company Code) icon with tooltip | — |
| Status Toggle | Active/Inactive switch | `switch-rule-{id}` |
| Condition Summary | Human-readable summary of rule conditions | — |
| Metrics | Processing count + relative time (e.g., "340 processed • 2 mins ago") | — |
| Lock Icon | Shown on system rules (non-editable) | — |

**Card Interactions:**
- Click card to open rule details Sheet (drawer)
- Edit button (pencil icon) opens inline editing
- Delete button (trash icon) with confirmation dialog

**Phase Grouping**: Cards are grouped under collapsible phase headers (e.g., "Phase 1: Validate Input"). Each phase header shows: phase icon, label, and rule count badge. System Rules appear in a separate "System Safety Nets" group.

#### List View (Table Layout) — `viewMode = "list"`

A dense tabular format with the following columns:

| Column | Description | data-testid pattern |
|--------|-------------|---------------------|
| Checkbox | Multi-select for bulk operations | `checkbox-rule-{id}` |
| Flow | Clickable icon toggling stop_processing. Green arrow = Continue, Red octagon = Stop | `flow-toggle-{id}` |
| # | Priority number with drag handle (GripVertical icon). System rules show em-dash (—) | `drag-handle-{id}` |
| Rule Name | Name with Sparkles (AI) or Lock (system) badge | — |
| Scope | Globe/Building2 icon with tooltip showing entity details | — |
| Type | Rule type badge (clean label without phase number) | — |
| Condition Summary | Truncated human-readable condition description | — |
| Metrics | Count + "Last triggered" relative time | — |
| Status | Active/Inactive toggle switch | `switch-rule-{id}` |
| Actions | Edit (pencil), Delete (trash), More (three dots) | `button-edit-{id}`, `button-delete-{id}` |

**Row data-testid**: `row-rule-{id}`

**List View Interactions:**
- Click column headers to sort (Priority, Name, Type, Status) — toggles asc/desc
- Drag rows by grip handle to reorder priority within phase
- Multi-select with checkboxes for bulk operations
- Click Flow icon to toggle stop_processing behavior

### 2.3 Filtering & Search

#### Category Tabs (Phase Filters)

| Tab | data-testid | Filter |
|-----|-------------|--------|
| All Rules | `tab-all-rules` | Show all rules |
| Data Quality | `tab-validation` | Phase 1 only |
| Matching | `tab-matching` | Phase 2 only |
| Enrich Data | `tab-coding` | Phase 3 only |
| Variance & Controls | `tab-exception` | Phase 4 only |
| Auto-Approval | `tab-approval` | Phase 5 only |
| Route | `tab-routing` | Phase 6 only |

#### Additional Filters

| Filter | Type | Options | data-testid |
|--------|------|---------|-------------|
| Status | Select | All, Active Only, Inactive Only | — |
| Scope | Dropdown with checkboxes | All Scopes, Global, + each company entity | — |
| Search | Text input | Free-text across rule names/descriptions | — |

#### Sorting Options (List View)

Clicking column headers toggles sort. Indicators: ArrowUp/ArrowDown icons.

| Sort Column | Description |
|-------------|-------------|
| Priority | Execution order (default) |
| Name | Alphabetical A-Z / Z-A |
| Type | By rule type/phase |
| Status | Active first / Inactive first |

### 2.4 Metrics Timeframe

Toggle buttons to view rule performance over different periods:

| Button | Label | data-testid |
|--------|-------|-------------|
| 7d | Last 7 days | — |
| 30d | Last 30 days (default) | — |
| 90d | Last 90 days | — |
| All | All time | — |

### 2.5 Bulk Action Bar

Appears at bottom of page when one or more rules are selected via checkboxes:

| Action | data-testid | Description |
|--------|-------------|-------------|
| Enable | `button-bulk-enable` | Activate selected rules |
| Disable | `button-bulk-disable` | Deactivate selected rules |
| Delete | `button-bulk-delete` | Delete selected rules (with confirmation) |

Shows count: "{n} rule(s) selected"

### 2.6 Change History (Global Audit)

Accessible via "Change History" button (History icon) in the filter toolbar. Opens a Sheet (drawer) showing a vertical timeline of workspace-level changes:

| Action Type | Icon | Description |
|-------------|------|-------------|
| reorder | ArrowUpDown | Rule priority reordering |
| create | Plus | New rule creation |
| delete | Trash2 | Rule deletion |
| flow_control | Workflow | Flow control toggle changes |

Each entry shows: user avatar, user name, title, detail description, relative timestamp.

---

## 3. Six-Phase Processing System

Business rules execute in a defined sequence of six phases. Each phase addresses a specific aspect of invoice processing.

### 3.1 Phase Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    INVOICE PROCESSING PIPELINE                   │
├─────────┬─────────┬─────────┬─────────┬─────────┬──────────────┤
│ Phase 1 │ Phase 2 │ Phase 3 │ Phase 4 │ Phase 5 │   Phase 6    │
│  Data   │Matching │ Coding &│Variance │  Auto-  │   Approval   │
│ Quality │         │ Alloc   │Controls │Approval │   Routing    │
├─────────┼─────────┼─────────┼─────────┼─────────┼──────────────┤
│Validate │Match &  │ Enrich  │Validate │ Approve │    Route     │
│ Input   │Calculate│  Data   │ Output  │         │              │
└─────────┴─────────┴─────────┴─────────┴─────────┴──────────────┘
```

### 3.2 Phase Configuration (ruleTypeConfig)

| RuleType Key | Phase | Label | Phase Label | Icon | Color |
|-------------|-------|-------|-------------|------|-------|
| `validation` | 1 | Data Quality | "Phase 1: Validate Input" | Shield | Red |
| `matching` | 2 | Matching | "Phase 2: Match & Calculate" | Link2 | Cyan |
| `coding_allocation` | 3 | Coding & Allocation | "Phase 3: Enrich Data" | DollarSign | Purple |
| `exception` | 4 | Variance & Controls | "Phase 4: Variance & Controls" | AlertTriangle | Amber |
| `auto_approval` | 5 | Auto-Approval | "Phase 5: Approve" | CheckCircle | Green |
| `routing` | 6 | Approval Routing | "Phase 6: Route" | GitBranch | Blue |

### 3.3 Phase Descriptions

#### Phase 1: Data Quality (Validate Input)

**Purpose**: Validate logic, formats, and conditional requirements before processing continues.

**Note**: Use Field Settings for simple mandatory field requirements. Data Quality rules are for complex validation logic.

**Typical Rules**: Credit Note requires Credit Reason, date format validation, supplier master data check, duplicate detection, naming conventions.

**Default Flow**: Continue (Run All) — All validation rules execute

#### Phase 2: Matching (Match & Calculate)

**Purpose**: Match invoices to purchase orders and receipts, inherit PO data, and calculate variance.

**Matching Models**:
- **2-Way Match**: Invoice ↔ Purchase Order (for services, no receipt required)
- **3-Way Match**: Invoice ↔ Purchase Order ↔ Goods Receipt (for materials)
- **4-Way Match**: Invoice ↔ Purchase Order ↔ Goods Receipt ↔ Inspection (for quality-controlled items)
- **Contract Compliance**: Invoice ↔ Contract terms and pricing (for ongoing service agreements)

**Default Flow**: Stop (First Match) — Processing stops on first successful match

#### Phase 3: Coding & Allocation (Enrich Data)

**Purpose**: Automatically assign GL accounts, Cost Centers, and Project codes, or apply account splits.

**Capabilities**:
- Auto-populate GL accounts based on expense category
- Assign cost centers based on department/project
- Split line items across multiple cost objects
- Apply tax codes based on jurisdiction
- **Apply Rule To**: Non-PO Invoices, PO Invoices, or All Invoices
- **Split Allocation**: Divide amounts across multiple cost objects (percentage or fixed)
- **Scope Detection**: Automatically detects header-level vs line-level scope based on conditions

**Default Flow**: Continue (Run All) — Multiple coding rules can apply

#### Phase 4: Variance & Controls (Validate Output)

**Purpose**: Create exceptions for runtime discrepancies discovered during matching and coding phases.

**Exception Types**: Price variance, quantity variance, tax variance, unplanned freight, missing goods receipt, missing cost objects, approval limit exceeded.

**Note**: Static validation conditions (Missing PO, Supplier Not Found, etc.) have been migrated to Data Quality (Phase 1). Exception rules now focus on runtime discrepancies.

**Default Flow**: Continue (Run All) — All exception checks execute

#### Phase 5: Auto-Approval (Approve)

**Purpose**: Automatically approve invoices that meet defined criteria without human intervention.

**Typical Criteria**: Invoice amount below threshold, supplier on preferred list, perfect match status, contract-backed invoices.

**Default Flow**: Stop (First Match) — First qualifying auto-approval rule applies

#### Phase 6: Approval Routing (Route)

**Purpose**: Route invoices to specific approvers or workflows.

**Approval Strategies**:
- **Custom Workflow**: Manually define approval steps
- **Apply Financial Policy (DoA)**: Route based on Financial Authority Limits from Global Settings

**Routing Types** (for Custom Workflow):
- **Sequential**: Approvers routed one after another
- **Parallel**: All approvers receive request simultaneously
- **Line-Item Split**: Split invoice lines by coding for parallel approval, then merge

**Default Flow**: Continue (Run All) — Multiple routing rules can apply

---

## 4. Rule Types Reference

### 4.1 Data Quality Rules (Phase 1) — Gatekeeper

**Purpose**: Act as the "Gatekeeper" for invoice processing — validate logic, formats, conditional requirements, and enforce data integrity before invoices proceed.

#### Actions Available (6 Enforcement Options)

| Action | Value | Category | Description | Input Type |
|--------|-------|----------|-------------|------------|
| Reject & Return to Vendor | `reject_return_vendor` | critical | Triggers email to vendor with rejection reason | `rejection_reason` — multiline textarea with variable tag insertion |
| Block Invoice Processing | `block_processing` | critical | Internal block — stops invoice from progressing | Block reason selector (8 options) |
| Flag for Review | `flag_for_review` | soft | Routes to reviewer queue without hard rejection | Role selector |
| Add Warning Note | `add_warning_note` | notification | Does not stop flow — adds header note | Text input |
| Trigger Notification | `trigger_notification` | notification | Alerts specific user, user group, or role | Role selector |
| Auto-Correct Value | `auto_correct_value` | automation | Modifies data automatically based on rule logic | Dynamic field + value input |

**Block Reason Options**: Payment Block, Vendor Investigation, Internal Inquiry, Disputed, Quality Hold, Variance Hold, Legal Hold, Compliance Hold.

**Rejection Message Variable Tags**: `{Invoice_Number}`, `{Invoice_Date}`, `{Missing_Field}`, `{Rule_Description}` — insertable at cursor position via tag buttons.

#### Sequential Filtering for Actions

When adding multiple actions to a Data Quality rule, the system prevents invalid combinations:

| Scenario | Already Selected | Allowed Additional Actions |
|----------|-----------------|---------------------------|
| A: Terminator Rule | Reject or Block | Only: Add Warning Note, Trigger Notification |
| B: Review Rule | Flag for Review | Only: Auto-Correct, Add Warning Note, Trigger Notification |
| C: Fix Rule | Auto-Correct | Only: Flag for Review, Add Warning Note, Trigger Notification |
| D: Side Effect Rule | Warning/Notification only | All actions available |

**Multiple Actions**: Users can toggle between **AND** (all actions execute) and **OR** (any matching action executes) logic by clicking the logic badge between actions.

### 4.2 Matching Rules (Phase 2)

**Purpose**: Match invoices to source documents, inherit PO data, and calculate variance.

#### Actions Available

| Action | Value | Description |
|--------|-------|-------------|
| Match with Purchase Order | `match_po` | Link invoice to PO |
| Match with Receipt | `match_receipt` | Link to goods receipt |
| Perform 3-way match | `three_way_match` | Full 3-way matching |
| Apply tolerance matching | `tolerance_check` | Match within tolerance |

#### Matching Configuration (Two Tabs: Strategy + Tolerances)

**Strategy Tab:**

| Field | Type | Options | data-testid |
|-------|------|---------|-------------|
| Matching Model | Radio Group | 2-Way Match, 3-Way Match (default), 4-Way Match, Contract Compliance | `radio-{model}` |
| Contract Source | Text Input | Shown only for Contract Compliance | — |
| Allow Partial Payments | Switch | Toggle | — |

**AI Features:**

| Feature | Type | Default | data-testid |
|---------|------|---------|-------------|
| AI UoM Conversion | Switch | Off | `switch-uom-conversion` |
| Fuzzy Description Match | Switch | Off | `switch-fuzzy-match` |
| Min Confidence Score | Slider (50-100%) | 80% | `slider-fuzzy-confidence` |

**Tolerances Tab:**

| Tolerance Type | Fields | data-testid pattern |
|----------------|--------|---------------------|
| Price Tolerance | Amount Under/Over ($), Percent Under/Over (%) | `input-price-amount-under/over`, `input-price-percent-under/over` |
| Quantity Tolerance | Under/Over with % or Units toggle | `input-quantity-under/over`, `btn-quantity-percent/units` |
| Tax Tolerance | Enabled via "Validate Header Charges" switch. Amount Under/Over, Percent Under/Over | `switch-validate-header-charges`, `input-tax-amount-under/over` |
| Freight Logic | Radio: Strict Match, Allow Variance ($), Auto-Approve Small ($), PO Header Buffer | `radio-freight-{type}` |

**Default Tolerance Values**: Price Over: $5.00 / 2%, Quantity Over: 5%, Tax Over: $1.00 / 2%, Freight: Strict Match, Freight Variance: $25.00, Freight Small: $50.00.

**Smart Wait:**

| Field | Type | Default | data-testid |
|-------|------|---------|-------------|
| Enable Smart Wait | Switch | Off | `switch-smart-wait` |
| Polling Days | Number Input (1-30) | 5 | `input-polling-days` |

### 4.3 Coding & Allocation Rules (Phase 3)

**Purpose**: Assign accounting codes and dimensions.

#### Actions Available

| Action | Value | Description |
|--------|-------|-------------|
| Assign GL Account | `assign_gl` | Set GL account code |
| Assign Cost Center | `assign_cost_center` | Set cost center |
| Assign Project / WBS | `assign_project` | Set project code |
| Assign Tax Code | `assign_tax_code` | Set tax code |
| Apply Split Allocation | `split_allocation` | Split across cost objects |

#### Specialized Configuration

| Field | Type | Options | data-testid |
|-------|------|---------|-------------|
| Apply Rule To (Invoice Type) | Radio | Non-PO Invoices, PO Invoices, All Invoices | — |
| Overwrite Existing Values | Checkbox | Toggle | `checkbox-overwrite-values` |

#### Split Allocation Configuration

| Field | Type | data-testid |
|-------|------|-------------|
| Split Mode | Radio | `radio-split-percentage`, `radio-split-fixed` |
| Distribute Evenly | Button | `button-distribute-evenly` |
| Add Row | Button | `button-add-allocation-row` |

**Allocation Row Fields** (per row):

| Field | data-testid |
|-------|-------------|
| GL Account | `input-alloc-gl-{n}` |
| Cost Center | `input-alloc-cc-{n}` |
| Project | `input-alloc-project-{n}` |
| Value (% or $) | `input-alloc-value-{n}` |

**Percentages must total exactly 100%.**

#### Scope Detection

The system auto-detects `header_level` vs `line_level` scope based on whether conditions reference line-item fields:

**Line-Item Fields**: `item_description`, `item_category`, `line_amount`, `unit_price`, `sku_part_number`

#### Tax Code Options (Master Data)

| Code | Description | Rate |
|------|-------------|------|
| NOTAX | No Tax / Exempt | 0% |
| GST5 | GST - Canada | 5% |
| HST13 | HST - Ontario | 13% |
| HST15 | HST - Atlantic | 15% |
| PST7 | PST - British Columbia | 7% |
| QST | QST - Quebec | 9.975% |
| UST19 | UST - Germany | 19% |
| UST7 | UST - Reduced (Germany) | 7% |
| VAT20 | VAT - UK Standard | 20% |
| VAT5 | VAT - UK Reduced | 5% |
| IVA21 | IVA - Spain | 21% |
| SALES | US Sales Tax (Avg) | 8% |

### 4.4 Exception Rules (Phase 4) — Variance & Controls

**Purpose**: Create exceptions for runtime discrepancies discovered during matching and coding phases.

#### Actions Available (3 Categories)

**Resolution Assignment:**

| Action | Value | Input Type | Description |
|--------|-------|------------|-------------|
| Assign to User | `assign_to_user` | User selector | Route to specific user |
| Assign to Role | `assign_to_role` | Role selector | Route to role-based queue |
| Assign to Document Owner | `assign_to_document_owner` | Document owner selector | Route to dynamic owner |

**Automated Resolution:**

| Action | Value | Input Type | Description |
|--------|-------|------------|-------------|
| Auto-Accept (Force Match) | `auto_accept_force` | Audit comment (required) | Accept variance and force match. Warning flag. |
| Auto-Reject | `auto_reject` | Rejection reason (required) | Reject and notify vendor. Multiline textarea with variable tags. |
| Request Credit | `request_credit` | Credit config | Request credit note from supplier |

**Request Credit Configuration:**

| Field | Type | Options |
|-------|------|---------|
| Credit Reason | Dropdown | Pricing Error, Quantity Error, Quality Issue, Other |
| Amount Type | Radio | Full, Variance, Specific Amount |
| Response Deadline | Number (days) | 3-14 days |
| Message to Supplier | Textarea | Optional |

**Status Flags:**

| Action | Value | Input Type | Description |
|--------|-------|------------|-------------|
| Place on Hold | `place_on_hold` | Hold type selector | Options: Legal, Quality, Variance, Compliance |
| Flag for Review | `flag_fraud` | Role selector | Flag for investigation (label: "Flag for Review") |

**Sub-Status Mode**: Actions support `auto` (system-assigned) or `custom` (user-defined) sub-status.

### 4.5 Auto-Approval Rules (Phase 5)

**Purpose**: Automatically approve invoices based on conditions without human intervention.

#### Action Available

| Action | Value | Input Type | Description |
|--------|-------|------------|-------------|
| Auto-Approve & Post | `approve` | Approval note (optional) | Approve and post to ERP |

#### Guardrails (Per-Rule)

| Field | Type | Default | data-testid |
|-------|------|---------|-------------|
| Safety Cap (Max Amount) | Number Input | — | `input-max-auto-approval-amount` |
| Random Audit Rate | Slider (0-100%) | 5% | `slider-audit-sampling-rate` |

#### Posting Logic (ERP Sync Timing)

| Option | Value | Description | data-testid |
|--------|-------|-------------|-------------|
| Post Immediately | `post_immediately` | Post to ERP right away | `radio-post-immediately` |
| Wait for Due Date | `wait_for_due_date` | Hold until X days before due date | `radio-wait-for-due-date` |

**Hold Days Buffer**: Number input (data-testid: `input-hold-days-buffer`) — "days before due date to post".

**System-Wide Safety Nets** (configured in Global Settings > Approval Governance):

| Limit | Description |
|-------|-------------|
| Max Daily Auto-Approval Value | Cumulative daily $ limit |
| Max Daily Transaction Count | Maximum invoices auto-approved in 24 hours |

### 4.6 Approval Routing Rules (Phase 6)

**Purpose**: Route invoices to specific approvers or workflows.

#### Actions Available

| Action | Value | Description |
|--------|-------|-------------|
| Route to approver | `route_to_approver` | Direct routing |
| Route to department head | `route_to_department` | Department-level routing |
| Escalate to CFO | `route_to_cfo` | Executive escalation |
| Add additional reviewer | `add_reviewer` | Add reviewer to existing chain |

#### Approval Strategy

| Strategy | Value | Description |
|----------|-------|-------------|
| Custom Workflow | `custom` | Manually define approval steps |
| Apply Financial Policy (DoA) | `financial_policy` | Route based on Financial Authority Limits from Global Settings |

#### Routing Types (for Custom Workflow)

| Type | Value | Icon | Description | data-testid |
|------|-------|------|-------------|-------------|
| Sequential | `sequential` | ArrowRight | One after another | `routing-type-sequential` |
| Parallel | `parallel` | Layers | All simultaneously | `routing-type-parallel` |
| Line-Item Split | `line_split` | Network | Split by coding, parallel approval, merge | `routing-type-line_split` |

#### Approver Step Configuration

Steps are added via `button-add-signoff-approver`. Each step has:

| Field | Type | Options |
|-------|------|---------|
| Role Type | Select | User Role, Hierarchy Relative, Specific User, User Group |
| Role Value | Text/Select | Depends on role type |

**Role Type Suggestions:**

| Role Type | Suggestions |
|-----------|------------|
| User Role | Cost Center Owner, Project Manager, Department Head, Budget Owner, Procurement Manager, Finance Controller, AP Manager, Category Manager |
| Hierarchy Relative | Requester's Manager, Requester's Manager's Manager, Cost Center Manager, Department Director, Division VP, Executive Sponsor |
| Specific User | John Smith (CFO), Sarah Johnson (VP Finance), Michael Chen (Controller), Emily Davis (AP Director), Robert Wilson (Treasury), Lisa Anderson (Procurement Lead) |
| User Group | IT Approvers, Finance Approvers, Executive Committee, Legal Review Team, Procurement Team, Capital Expenditure Committee, Audit Committee |

#### SLA Configuration

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| Enable SLA | Switch | Off | Enable time-based escalation |
| SLA Days | Number Input | 3 | Days before escalation |
| SLA Action | Select | reassign | `escalate` or `reassign` |
| Escalation Role | Select | ap_manager | Target for escalation |

#### Line-Item Split Configuration

When `line_split` routing type is selected:

| Field | Type | Options | data-testid |
|-------|------|---------|-------------|
| Group Lines By | Select | Cost Center, Project Code (WBS), GL Account, Department, Item Category | `select-line-split-group-by` |
| Route Each Group To | Select | Dynamic: Group Owner, Specific User, Specific Role | `select-line-split-route-to` |
| Fallback Approver | Select | Route to AP Manager, Auto-Reject Line | `select-line-split-fallback` |
| Header Charges | Radio | Largest Line Owner, Separate Approval | `radio-header-charges-largest`, `radio-header-charges-separate` |
| Post-Split Workflow | Radio | Complete Workflow (mark_approved), Requires Final Sign-off (header_approver) | `radio-post-mark-approved`, `radio-post-header-approver` |

**How Line-Item Split Works:**
1. Invoice lines are grouped by the selected dimension
2. Each group is routed to its mapped approver in parallel
3. Lines without a mapping go to the Fallback Approver
4. All approvals must complete before invoice proceeds
5. System merges approved lines into final approved invoice

---

## 5. Create/Edit Rule Dialog

### 5.1 Dialog Steps (Wizard Flow)

| Step | Value | Description |
|------|-------|-------------|
| Step 1: Select Type | `type` | Choose rule type via visual cards |
| Step 2: AI Assistant | `ai` | AI-powered rule generation (optional) |
| Step 3: Builder | `build` | Manual condition/action builder with tabs |
| Step 4: Preview | `preview` | Review and confirm rule before saving |

### 5.2 Step 1: Select Type

Six visual cards displayed in a grid, one for each rule type. Each card shows:
- Phase icon
- Rule type label
- Description
- Phase badge (e.g., "Phase 1: Validate Input")

data-testid: `button-create-rule` opens the dialog.

### 5.3 Step 2: AI Assistant (Optional)

If user selects AI generation:
- Chat-style interface with user/assistant messages
- Text input for natural language description
- AI generates rule conditions based on description
- User can refine or accept suggestions
- Rule marked with AI badge (Sparkles icon)

**State**: `aiPrompt`, `aiMessages`, `isAiThinking`

### 5.4 Step 3: Builder

The builder is organized into tabs:

| Tab | Content |
|-----|---------|
| Logic (Conditions) | Condition builder with nested AND/OR groups |
| Actions | Action configuration (varies by rule type) |
| Scope | Entity scope configuration (Global vs Specific) |

**Header Fields:**

| Field | Type | Required | data-testid |
|-------|------|----------|-------------|
| Rule Name | Text Input | Yes | — |
| Description | Textarea | No | — |

**Test Rule Button**: `button-test-rule` — Runs current logic against historical data and shows match count + sample invoices.

### 5.5 Step 4: Preview

Summary of configured rule before saving:
- Rule name, description, type
- Conditions summary
- Actions summary
- Scope
- Save button: `button-save-rule-changes`

### 5.6 Rule Details Drawer (Sheet)

Clicking a rule card opens a Sheet showing:
- Full rule details (name, description, type, scope)
- Conditions and actions (editable inline)
- Specialized settings (matching config, auto-approval guardrails, etc.)
- Audit History timeline (per-rule changes)

**Audit History Timeline**: Shows chronological changes with user avatars, action descriptions, and relative timestamps:
- `created`: Rule creation
- `updated`: Field changes with old → new values
- `activated` / `deactivated`: Status changes

---

## 6. Condition Builder

### 6.1 Structure

Conditions use a nested AND/OR group structure:

```
IF (
  Condition Group 1 [AND/OR]
    Condition 1.1 AND
    Condition 1.2
  [AND/OR]
  Condition Group 2
    Condition 2.1 OR
    Condition 2.2
)
THEN [Actions]
```

### 6.2 Condition Input Types

| Input Type | Description | Used By |
|------------|-------------|---------|
| `threshold` | Numeric threshold with amount/percentage operators | Variance conditions |
| `percentage` | Percentage value input | Rate-based conditions |
| `boolean` | Pre-calculated true/false flag | Missing fields, duplicate checks |
| `dropdown` | Select from predefined options | Category, status fields |
| `text` | Free text input | Names, IDs, patterns |
| `date` | Date picker/comparator | Date fields |
| `currency` | Currency amount with $ prefix | Amount fields |
| `validation` | Complex validation with multiple operator types | Data Quality fields |
| `supplier_lookup` | Searchable supplier name picker | Supplier Name fields |

### 6.3 Condition Libraries by Rule Type

Each rule type has its own condition library with categorized fields. Fields marked `preCalculated: true` are system-computed flags.

#### Smart Condition Library (Default for Exception Rules)

| Category Key | Label | Fields |
|--------------|-------|--------|
| `matching_events` | Matching Exceptions | Price Variance, Quantity Variance, Tax Mismatch, Total Mismatch |
| `process_flags` | Process & Validation Flags | Missing PO, Missing GRN, Duplicate, Future Dated |
| `vendor_logic` | Supplier & Business Logic | Vendor Rating, Vendor Category, Total Amount |
| `invoice_header` | Invoice Header Data | Vendor Name, Department, Cost Center, Payment Terms, PO Number |
| `line_item` | Line Item Data | GL Code, Description |

#### Data Quality (Phase 1) Condition Library

| Category Key | Label | Icon | Fields |
|--------------|-------|------|--------|
| `date_fields` | Date Fields | calendar | Invoice Date, Due Date, Received Date |
| `format_id_fields` | Format & ID Fields | regex | PO Number, Supplier Tax ID, Invoice Number, Contract ID, Project Code, Delivery Note, IBAN |
| `financial_fields` | Financial Fields | calculator | Total Amount, Tax Amount, Line Item Count |
| `context_fields` | Context Fields | globe | Supplier Country, Ship-To Country, ERP System, Source, Invoice Type, Line Type, Supplier Name, Supplier Number |
| `po_reference_checks` | PO & Reference Checks | file-text | Missing PO Number (boolean), PO Invalid/Closed (boolean) |
| `vendor_compliance` | Vendor & Compliance | shield | Supplier Age (Days), Supplier Not Found, Supplier Blocked, Bank Details Changed, Contract Expired |
| `data_integrity` | Data Integrity | alert-triangle | Suspected Duplicate, UOM Mismatch, Currency Mismatch, Zero Value Invoice |

**Note**: PO & Reference Checks, Vendor & Compliance, and Data Integrity categories were migrated from Exception Rules to Phase 1 for stronger "gatekeeper" functionality.

**Date Field Operators**: Is Older Than (Days), Is In Future, Is Before (Field), Is After (Field)

**Format & ID Field Operators**: Is Empty, Is Not Empty, Matches Regex Pattern, Does Not Match Regex Pattern, Contains, Does Not Contain. Fields with `showRegexInput: true` display regex pattern input.

**Financial Field Operators**: Does Not Equal Sum of Lines, Exceeds % of Net Amount, Is Negative, Greater Than, Less Than, Equals, Is Zero, Greater/Less Than PO Line Items.

#### Exception (Phase 4) Condition Library

| Category Key | Label | Fields |
|--------------|-------|--------|
| `context_fields` | Context Fields | Total Amount, Supplier Name, Supplier Category, Cost Center, GL Account |
| `matching_discrepancies` | Matching Discrepancies | Price Variance (%, $), Quantity Variance (%, $), Tax Variance (%, $), Unplanned Freight |
| `receiving_issues` | Receiving Issues | Missing Goods Receipt, Unexpected Line |
| `cost_objects` | Cost Objects | Missing GL Account, Missing Cost Center, Missing Profit Center, Missing Project/WBS, Missing Tax Code |
| `process_workflow` | Process & Workflow | Approval Limit Exceeded |

**Context Fields Tooltip**: "Combine Context fields with Variances to create specific routing rules (e.g., 'If Price Variance > 10% AND Cost Center = IT')."

#### Matching (Phase 2) Condition Library

| Category Key | Label | Fields |
|--------------|-------|--------|
| `critical_segmentation` | Critical Segmentation | Item Category (with matching hint), Supplier Category, Total Amount, GL Account |
| `operational_scope` | Operational Scope | Company Code, Cost Center, Currency |
| `specific_targets` | Specific Targets | Supplier Name, Contract Exists |

**Matching Hints**: Item Category shows "IF Item Category = 'Service', THEN 2-Way Match"

#### Coding & Allocation (Phase 3) Condition Library

| Category Key | Label | Scope | Fields |
|--------------|-------|-------|--------|
| `line_item_details` | Line Item Details | line | Item Description, Item Category, Line Amount, Unit Price, SKU/Part Number |
| `header_vendor` | Header & Vendor | global | Supplier Name, Supplier Category, Currency, Department, Total Amount, Supplier Country, Ship-to Country, Province/State |

#### Auto-Approval (Phase 5) Condition Library

| Category Key | Label | Fields |
|--------------|-------|--------|
| `validation_trust` | Validation & Trust | Matching Status (Perfect Match/Within Tolerance/Exception), Vendor Trust Score (High/Medium/Low), Invoice Source (EDI/Portal/Scan) |
| `vendor_origin` | Vendor & Origin | Supplier Name, Supplier Category, PO Number, Invoice Type |
| `financial_scope` | Financial Scope | Total Amount, Currency |
| `line_coding` | Line & Coding | GL Account, Item Category, Cost Center |

#### Approval Routing (Phase 6) Condition Library

| Category Key | Label | Fields |
|--------------|-------|--------|
| `financial_scope` | Financial Scope | Total Amount, Total Tax Amount, Line Item Amount, Unit Price, Currency |
| `organization_ownership` | Organization & Ownership | Cost Center, Department, Company Code, Requester Name |
| `project_classification` | Project & Classification | GL Account, Project Code, Item Category, Item Description |
| `vendor_invoice_details` | Vendor & Invoice Details | Supplier Name, Supplier Category, Invoice Date, Due Date, Is Non-PO Invoice, PO Number, Payment Terms, Invoice Urgency |

### 6.4 Available Operators

| Operator | Description | Applicable Types |
|----------|-------------|------------------|
| equals | Exact match | All |
| not equals | Not matching | All |
| contains | Substring match | Text |
| starts with | Prefix match | Text |
| ends with | Suffix match | Text |
| greater than / gt | Numeric comparison | Number, Currency, Date |
| less than / lt | Numeric comparison | Number, Currency, Date |
| greater or equal / gte | Numeric comparison | Number, Currency, Date |
| less or equal / lte | Numeric comparison | Number, Currency, Date |
| between | Range check | Number, Currency, Date |
| is empty | Null/blank check | All |
| is not empty | Has value check | All |
| in list / in | Multiple value match | All |
| not in list | Exclude values | All |
| matches regex / matches_regex | Regex match | Text (Data Quality) |
| not_matches_regex | Does not match regex | Text (Data Quality) |
| gt_amount / gt_percent | Variance-specific | Threshold |
| is_older_than_days | Days-based comparison | Date (Data Quality) |
| is_in_future | Future date check | Date (Data Quality) |
| is_before_field / is_after_field | Cross-field date comparison | Date (Data Quality) |
| not_equals_sum_of_lines | Line total mismatch | Financial (Data Quality) |
| exceeds_percent_of_net | Percentage of net | Financial (Data Quality) |
| is_negative | Negative value check | Financial (Data Quality) |
| is_zero | Zero value check | Financial (Data Quality) |

### 6.5 Multi-Entity Warning

When scope includes multiple entities, conditions referencing ID-based fields display a warning:

**ID-Based Fields**: `vendor_id`, `supplier_id`, `gl_account`, `cost_center`, `project_code`, `po_number`, `contract_id`, `material_number`, `asset_number`

> "This condition may behave differently across company codes. Consider using entity-specific values or global identifiers."

---

## 7. Flow Control & Execution Logic

### 7.1 Execution Model

Within each phase, rules execute in priority order. The **Flow Control** setting determines what happens after a rule matches:

| Setting | Icon | Behavior |
|---------|------|----------|
| Continue Processing | Green Arrow (→) | Evaluate next rule in phase |
| Stop Processing | Red Octagon | Skip remaining rules in this phase |

### 7.2 Intelligent Defaults

| Phase | Default | Rationale |
|-------|---------|-----------|
| 1 - Data Quality | Continue | All validations should run |
| 2 - Matching | Stop | First successful match applies |
| 3 - Coding & Allocation | Continue | Multiple coding rules may apply |
| 4 - Variance & Controls | Continue | All exception checks should run |
| 5 - Auto-Approval | Stop | First auto-approval rule applies |
| 6 - Approval Routing | Continue | Multiple routing rules may apply |

### 7.3 Visual Indicators

**Grid View**: Flow status shown as badge on card

**List View**: Dedicated "Flow" column with:
- Workflow icon header with tooltip explaining execution logic
- Clickable indicators to toggle flow setting inline
- Green arrow (→) = Continue to next rule
- Red octagon = Stop processing

### 7.4 Phase Transitions

```
Phase 1 Rules → Phase 2 Rules → Phase 3 Rules → Phase 4 Rules → Phase 5 Rules → Phase 6 Rules
```

---

## 8. Scope & Multi-Tenancy

### 8.1 Scope Levels

| Scope | Type | Icon | Description |
|-------|------|------|-------------|
| Global | `global` | Globe | Applies to all company codes |
| Specific | `specific` | Building2 | Applies to selected company codes |

### 8.2 Company Entity Options

| Value | Label | Region | ERP System |
|-------|-------|--------|------------|
| US-100 | US Operations | North America | SAP |
| US-200 | US West Coast | North America | SAP |
| CA-100 | Canada Operations | North America | SAP |
| DE-100 | Germany HQ | Europe | SAP |
| DE-200 | Germany South | Europe | SAP |
| UK-100 | United Kingdom | Europe | Oracle |
| FR-100 | France Operations | Europe | Oracle |
| JP-100 | Japan Operations | Asia Pacific | NetSuite |
| AU-100 | Australia | Asia Pacific | NetSuite |

### 8.3 Scope Configuration

**EntityScope Interface:**
```typescript
interface EntityScope {
  type: "global" | "specific";
  companyCodes: string[];
  erpSystems: string[];
}
```

**UI Implementation:**
- Radio buttons: "Global" (Globe icon) or "Specific" (Building2 icon)
- When "Specific" selected, shows company code grid with checkboxes
- Each company code shows its associated ERP system badge
- Select All / Deselect All convenience buttons

### 8.4 Scope Filters in UI

| Filter | Value | Description |
|--------|-------|-------------|
| Show All Scopes | `all` | See complete rule catalog |
| Global Rules Only | `global` | Only global rules |
| {Company Code} | e.g., `US-100` | Rules scoped to specific entity |

### 8.5 Inheritance Model

```
Global Rules (base)
    └── Company Code Rules (override/extend)
         └── Invoice-Specific Rules (runtime)
```

---

## 9. Processing Modes & AI Integration

### 9.1 Available Modes (from SettingsContext)

| Mode | Value | Description | Label |
|------|-------|-------------|-------|
| Rules Only | `rules-only` | Business Rules engine active. All 16+ custom rules execute. | — |
| AI Assisted | `ai-assisted` | AI agents active with human-in-loop. Rules paused. | **Beta** badge (purple gradient pill) |
| AI Agents | `ai-agents` | Fully autonomous AI agents. Rules paused. | **Beta** badge (purple gradient pill) |

**Beta Badge**: The AI Assisted and AI Agents modes display a small "Beta" pill badge (`bg-gradient-to-r from-[#8B5CF6] to-[#6366F1]`, white text) next to their labels in the Global Settings Processing Mode selector. This indicates these modes are not yet generally available.

### 9.2 AI Mode Banner

When `currentAIMode` is not `rules-only`, a banner appears at the top of the page:

| Mode | Banner Color | Banner Message |
|------|-------------|----------------|
| `ai-agents` | Amber | Indicates rules are paused, AI agents handle processing |
| `ai-assisted` | Blue | Indicates AI-assisted mode with human approval |

data-testid: `banner-business-rules-mode`

### 9.3 Rule-based Mode (rules-only)

- Conditions evaluated exactly as defined
- Actions execute deterministically
- Full audit trail of rule execution
- No AI intervention

### 9.4 AI-assisted Mode (ai-assisted)

- AI analyzes invoice and context
- Suggests condition matches with confidence score
- Human reviews and approves AI suggestion
- Learns from human decisions

### 9.5 Agentic AI Mode (ai-agents)

- AI agent makes autonomous decisions
- Operates within defined guardrails
- Escalates uncertain cases
- Self-optimizes over time

---

## 10. System Safety Nets

### 10.1 Overview

System Safety Nets are pre-configured rules that always execute. They provide fallback behavior and ensure no invoice falls through without processing.

### 10.2 Characteristics

| Attribute | Description |
|-----------|-------------|
| Visibility | Shown in separate "System Safety Nets" section |
| Editability | Cannot be modified or deleted by users (Lock icon) |
| Priority | Execute after all custom rules (em-dash "—" in priority column) |
| Status | Always active |
| Scope | Global (apply to all entities) |
| Badge | "System" badge on each rule |

### 10.3 System Rule Types in Code

**Exception System Rules:**

| Rule Name | Description | Metrics Count |
|-----------|-------------|---------------|
| Standard Price Variance | System-generated price variance detection | 89 |
| Quantity Mismatch | System-generated quantity mismatch detection | 45 |
| Missing PO Number | System-generated missing PO detection | 156 |
| Tax Mismatch | System-generated tax variance detection | 67 |
| Suspected Duplicate | System-generated duplicate invoice flag | 23 |

**Coding System Rules (Tax Code Mappings):**

| Rule Name | Tax Code | Rate | Scope |
|-----------|----------|------|-------|
| Tax Code: HST - Ontario (CA) | HST13 | 13% | CA-100 |
| Tax Code: GST - British Columbia (CA) | GST5+PST7 | 12% | CA-100 |
| Tax Code: UST - Germany | UST19 | 19% | DE-100, DE-200 |
| Tax Code: VAT - UK Standard | VAT20 | 20% | UK-100 |
| Tax Code: TVA - France Standard | TVA20 | 20% | FR-100 |
| Tax Code: Sales Tax - US Average | SALES | 8% | US-100, US-200 |

### 10.4 UI Presentation

- Gray/muted styling with reduced opacity
- Lock icon indicates non-editable
- "System" badge on each rule
- Em-dash (—) in priority column (no reordering)
- Actions column shows disabled state
- Collapsible under "System Safety Nets" phase header

---

## 11. TypeScript Interfaces

### 11.1 Core Types

```typescript
type RuleType = "auto_approval" | "routing" | "coding_allocation" | "exception" | "validation" | "matching";
type RuleCategory = "all" | "validation" | "matching" | "coding" | "exception" | "approval" | "routing";
type ViewMode = "card" | "list";
type MetricsTimeframe = "7d" | "30d" | "90d" | "all";
type SortColumn = "priority" | "name" | "type" | "status";
type SortDirection = "asc" | "desc";
type LogicOperator = "AND" | "OR";
type RoutingType = "sequential" | "parallel" | "line_split";
type ApprovalStrategy = "custom" | "financial_policy";
type RoleType = "user_role" | "hierarchy_relative" | "specific_user" | "user_group" | "ap_specialist" | "ap_manager";
type ConditionInputType = "threshold" | "percentage" | "boolean" | "dropdown" | "text" | "date" | "currency" | "validation" | "supplier_lookup";
```

### 11.2 Data Models

```typescript
interface Condition {
  id: string;
  field: string;
  operator: string;
  value: string;
}

interface ConditionGroup {
  id: string;
  combinator: LogicOperator;
  conditions: Condition[];
  groups: ConditionGroup[];
}

interface Action {
  id: string;
  type: string;
  value: string;
  roleType?: RoleType;
  roleValue?: string;
  auditComment?: string;
  approvalNote?: string;
  creditReason?: string;
  creditAmountType?: string;
  creditSpecificAmount?: string;
  creditDeadline?: string;
  creditMessage?: string;
  blockReason?: string;
  holdReason?: string;
  subStatusMode?: "auto" | "custom";
  customSubStatus?: string;
}

interface BusinessRule {
  id: string;
  name: string;
  description: string;
  ruleType: RuleType;
  conditionGroups: ConditionGroup;
  actions: Action[];
  isActive: boolean;
  aiGenerated: boolean;
  createdAt: string;
  priority: number;
  routingType?: RoutingType;
  approvalStrategy?: ApprovalStrategy;
  isSystemRule?: boolean;
  conditionSummary?: string;
  stopProcessing?: boolean;
  matchingConfig?: MatchingConfig;
  lineSplitConfig?: LineSplitConfig;
  metricsCount?: number;
  lastTriggeredAt?: string | null;
  scope?: EntityScope;
  auditHistory?: AuditLogEntry[];
  specializedSettings?: RuleSpecializedSettings;
}

interface EntityScope {
  type: "global" | "specific";
  companyCodes: string[];
  erpSystems: string[];
}

interface AuditLogEntry {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  action: "created" | "updated" | "activated" | "deactivated" | "deleted";
  timestamp: string;
  field?: string;
  oldValue?: string;
  newValue?: string;
  description: string;
}

interface GlobalAuditEntry {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  action: "reorder" | "create" | "delete" | "flow_control";
  timestamp: string;
  title: string;
  detail: string;
  phase?: string;
  ruleName?: string;
}
```

### 11.3 Matching Configuration

```typescript
type MatchingModel = "2_way_match" | "3_way_match" | "4_way_match" | "contract_compliance";
type FreightLogic = "strict_match" | "allow_variance" | "auto_approve_small" | "po_header_buffer";

interface MatchingConfig {
  model: MatchingModel;
  contractSource?: string;
  allowPartialPayments: boolean;
  aiFeatures: {
    uomConversion: boolean;
    fuzzyMatch: boolean;
    fuzzyConfidence: number;
  };
  tolerances: {
    priceAmountUnder: string;
    priceAmountOver: string;
    pricePercentUnder: string;
    pricePercentOver: string;
    quantityUnit: "percent" | "units";
    quantityUnder: string;
    quantityOver: string;
    validateHeaderCharges: boolean;
    taxAmountUnder: string;
    taxAmountOver: string;
    taxPercentUnder: string;
    taxPercentOver: string;
    freightLogic: FreightLogic;
    freightVariance: string;
    freightSmallAmount: string;
  };
  smartWait: {
    enabled: boolean;
    pollingDays: string;
  };
}
```

### 11.4 Line-Item Split Configuration

```typescript
type LineSplitGroupBy = "cost_center" | "project_code" | "gl_account" | "department" | "line_type";
type LineSplitRouteTo = "dynamic_owner" | "specific_user" | "specific_role";
type LineSplitFallback = "ap_manager" | "auto_reject";
type LineSplitPostAction = "mark_approved" | "header_approver";
type HeaderChargesApproval = "largest_line_owner" | "separate_approval";

interface LineSplitConfig {
  groupBy: LineSplitGroupBy;
  routeTo: LineSplitRouteTo;
  routeToValue: string;
  fallback: LineSplitFallback;
  headerChargesApproval: HeaderChargesApproval;
  freightRouteTo?: string;
  freightRouteToValue?: string;
  postAction: LineSplitPostAction;
  headerApproverStrategy: ApprovalStrategy;
  signoffSteps: LineSplitSignoffStep[];
}

interface LineSplitSignoffStep {
  id: string;
  roleType?: RoleType;
  roleValue?: string;
}
```

### 11.5 Specialized Settings

```typescript
interface MatchingSettings {
  toleranceType: "amount" | "percentage";
  toleranceValue: number;
  allowPartialMatch: boolean;
  requireReceiptMatch: boolean;
}

interface AutoApprovalSettings {
  maxAutoApprovalAmount: number;
  auditSamplingRate: number;
  postingStrategy: "post_immediately" | "wait_for_due_date";
  holdDaysBuffer: number;
  sendDigestEmail: boolean;
  digestEmailRecipient: string;
}

interface CodingSettings {
  invoiceType: "non_po" | "po_only" | "all";
  overwriteExistingValues: boolean;
  splitAllocations: boolean;
  defaultCostCenter: string;
}

interface RoutingSettings {
  approvalStrategy: "direct" | "chain_of_command";
  routingMode: "sequential" | "parallel";
  skipIfAutoApproved: boolean;
}

interface DataQualitySettings {
  validationStrictness: "block" | "warn";
  createException: boolean;
}

interface RuleSpecializedSettings {
  matching?: MatchingSettings;
  autoApproval?: AutoApprovalSettings;
  coding?: CodingSettings;
  routing?: RoutingSettings;
  dataQuality?: DataQualitySettings;
}

interface SplitAllocationConfig {
  mode: "percentage" | "fixed";
  allocations: AllocationRow[];
}

interface AllocationRow {
  id: string;
  gl: string;
  costCenter: string;
  project: string;
  value: number;
}

interface TestResult {
  isLoading: boolean;
  matchCount: number | null;
  sampleInvoices: { id: string; vendor: string; amount: string }[];
}
```

### 11.6 Complete State Variables

```typescript
// View & Navigation
const [rules, setRules] = useState<BusinessRule[]>(initialRules);
const [isDialogOpen, setIsDialogOpen] = useState(false);
const [viewMode, setViewMode] = useState<ViewMode>("card");
const [activeCategory, setActiveCategory] = useState<RuleCategory>("all");
const [collapsedPhases, setCollapsedPhases] = useState<Set<number | "system">>(new Set());
const [searchQuery, setSearchQuery] = useState("");
const [sortColumn, setSortColumn] = useState<SortColumn>("priority");
const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
const [selectedRules, setSelectedRules] = useState<Set<string>>(new Set());
const [metricsTimeframe, setMetricsTimeframe] = useState<MetricsTimeframe>("30d");

// Wizard State
const [dialogStep, setDialogStep] = useState<"type" | "build" | "ai" | "preview">("type");
const [selectedType, setSelectedType] = useState<RuleType | null>(null);
const [useAI, setUseAI] = useState(false);

// Rule Builder Fields
const [ruleName, setRuleName] = useState("");
const [ruleDescription, setRuleDescription] = useState("");
const [conditionGroups, setConditionGroups] = useState<ConditionGroup>(createDefaultConditionGroup());
const [actions, setActions] = useState<Action[]>([{ id: "1", type: "", value: "" }]);
const [approvalStrategy, setApprovalStrategy] = useState<ApprovalStrategy>("custom");
const [routingType, setRoutingType] = useState<RoutingType>("sequential");
const [actionLogic, setActionLogic] = useState<"and" | "or">("or");
const [testResult, setTestResult] = useState<TestResult>({ isLoading: false, matchCount: null, sampleInvoices: [] });

// SLA Configuration
const [slaEnabled, setSlaEnabled] = useState(false);
const [slaDays, setSlaDays] = useState("3");
const [slaAction, setSlaAction] = useState<"escalate" | "reassign">("reassign");
const [slaEscalationRole, setSlaEscalationRole] = useState("ap_manager");

// AI Builder
const [aiPrompt, setAiPrompt] = useState("");
const [aiMessages, setAiMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
const [isAiThinking, setIsAiThinking] = useState(false);

// Matching Configuration
const [matchingConfig, setMatchingConfig] = useState<MatchingConfig>(defaultMatchingConfig);
const [matchingConfigTab, setMatchingConfigTab] = useState<"strategy" | "tolerances">("strategy");

// Line-Item Split Configuration
const [lineSplitConfig, setLineSplitConfig] = useState<LineSplitConfig>(defaultLineSplitConfig);
```

---

## 12. Mock Data Reference

### 12.1 Initial Custom Rules (16 Rules)

| # | Name | Type | Phase | Active | AI | Scope | Priority | Metrics |
|---|------|------|-------|--------|----|----|----------|---------|
| 1 | Auto-Approve Small Purchases | auto_approval | 5 | Yes | Yes | Global | 10 | 340 |
| 2 | Route High-Value Invoices | routing | 6 | Yes | No | Global | 20 | 127 |
| 3 | GL Code Assignment for IT Services | coding_allocation | 3 | Yes | No | Global | 30 | 891 |
| 4 | Flag Price Variances | exception | 4 | Yes | Yes | Global | 40 | 234 |
| 5 | Line Total Mismatch Check | validation | 1 | Yes | No | Global | 10 | 1247 |
| 6 | 3-Way Match for Materials | matching | 2 | Yes | No | Global | 10 | 1523 |
| 7 | Match Service Contracts | matching | 2 | Yes | No | Global | 20 | 456 |
| 8 | GL Code for Marketing Spend | coding_allocation | 3 | Yes | Yes | Global | 40 | 567 |
| 9 | Auto-Approve Utility Bills | auto_approval | 5 | Yes | No | Global | 20 | 89 |
| 10 | Route International Payments | routing | 6 | Yes | No | Global | 30 | 203 |
| 11 | Validate Invoice Date Age | validation | 1 | Yes | No | Global | 20 | 2341 |
| 12 | Rush Payment Routing | routing | 6 | No | No | Global | 25 | 34 |
| 13 | UK VAT Format Validation | validation | 1 | Yes | No | UK-100 | 30 | 445 |
| 14 | Oracle ERP GL Mapping | coding_allocation | 3 | Yes | No | UK-100 | 50 | 234 |
| 15 | NetSuite Auto-Posting | auto_approval | 5 | Yes | No | JP-100, AU-100 | 30 | 156 |
| 16 | APAC Compliance Check | routing | 6 | Yes | No | JP-100, AU-100 | 40 | 78 |

### 12.2 Per-Rule Audit History (Mock)

| User | Action | Description | Timing |
|------|--------|-------------|--------|
| Mike S. | updated | Changed Condition: Amount > $500 → $1,000 | 2 hours ago |
| Sarah J. | activated | Activated Rule | 1 day ago |
| Mike S. | updated | Updated Description | 3 days ago |
| Emily D. | created | Created Rule | 7 days ago |

### 12.3 Global Audit History (Mock)

| User | Action | Title | Detail | Timing |
|------|--------|-------|--------|--------|
| Mike S. | reorder | Reordered rules in Phase 1 | Moved 'Line Total Mismatch' from #3 to #1 | 10 mins ago |
| Sarah J. | flow_control | Updated Flow Control for 'Rush Payment Routing' | Enabled Stop Execution | 2 hours ago |
| Emily D. | delete | Deleted Rule 'Old VAT Check' | Rule removed from Phase 2 | 5 hours ago |
| Mike S. | create | Created new rule 'Auto-Approve Low Value' | Added to Phase 5 | 1 day ago |
| Sarah J. | reorder | Reordered rules in Phase 6 | Moved 'CFO Approval Required' from #2 to #1 | 2 days ago |
| Emily D. | flow_control | Updated Flow Control for 'Large Invoice Review' | Disabled Stop Execution | 3 days ago |

---

## Appendix A: Invoice Field Reference

### Invoice Header Fields

| Field Name | System Name | Type |
|------------|-------------|------|
| Source | source | Select |
| Invoice Type | invoice_type | Select |
| Invoice Number | invoice_number | Text |
| Supplier Name | supplier_name | Select |
| Supplier ID | supplier_id | Text |
| Invoice Date | invoice_date | Date |
| Due Date | due_date | Date |
| Currency | currency | Select |
| Total Net Amount | total_net_amount | Currency |
| Tax Amount | tax_amount | Currency |
| Total Gross Amount | total_gross_amount | Currency |
| PO Number | po_number | Text |
| Payment Terms | payment_terms | Select |
| Credit Note Number | credit_note_number | Text |
| Credit Reason | credit_reason | Select |

### Invoice Line Fields

| Field Name | System Name | Type |
|------------|-------------|------|
| Line Type | line_type | Select |
| Description | description | Text |
| Quantity | quantity | Number |
| Unit of Measure | uom | Select |
| Unit Price | unit_price | Currency |
| Tax | tax | Select |
| Line Amount | line_amount | Currency |
| GL Account | gl_account | Select |
| Cost Center | cost_center | Select |

---

## Appendix B: Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Ctrl/Cmd + N | Create new rule |
| Ctrl/Cmd + S | Save rule |
| Ctrl/Cmd + F | Focus search |
| Escape | Close dialog |
| Delete | Delete selected rule(s) |
| G | Switch to Grid view |
| L | Switch to List view |

---

## Appendix C: External Components

The Business Rules page uses two extracted components:

| Component | File | Purpose |
|-----------|------|---------|
| `BusinessRuleCard` | `@/components/BusinessRuleCard` | Rule card rendering in grid view |
| `RuleConfigurationForm` | `@/components/RuleConfigurationForm` | Shared rule configuration form (used in dialogs and drawers) |

---

## Appendix D: Glossary

| Term | Definition |
|------|------------|
| Alevate Capture | Separate product for document ingestion and OCR extraction. Processes email PDFs, scanned documents, EDI, and e-invoicing (PEPPOL, Sovos, Digiteal, SAP DRC), then sends digital invoice records to Alevate AP. Note: Supplier Portal bypasses Capture and connects directly to Alevate AP. |
| Phase | Processing stage in the invoice workflow |
| Flow Control | Setting that determines if processing continues or stops after rule match |
| Scope | Organizational level at which a rule applies |
| Guardrail | Limit or constraint on AI autonomous decisions |
| Safety Net | System-managed fallback rules |
| GRN | Goods Receipt Note |
| WBS | Work Breakdown Structure |
| DoA | Delegation of Authority (Financial Policy) |
| Smart Wait | Feature to delay processing while awaiting GRN |
| UoM | Unit of Measure |
| Contract Compliance | Matching model for validating invoices against contract terms and rates |
| Scope Detection | Auto-detection of header-level vs line-level scope based on condition fields |
| Line-Item Split | Routing type that splits invoice lines by coding dimension for parallel approval |
| preCalculated | Flag indicating condition value is computed by the system (boolean flag) |
| SettingsContext | React Context providing shared `aiMode` state across pages |

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | Oct 2025 | Product Team | Initial release |
| 2.0 | Nov 2025 | Product Team | Added matching models, smart wait, exception actions |
| 3.0 | Dec 2025 | Product Team | Added line-item split routing, condition migration from Exception to Data Quality |
| 3.1 | Jan 2026 | Product Team | Added use case examples, AI generation, test & validate |
| 4.0 | Mar 2026 | Product Team | Complete spec rewrite from live UI. Added: all data-testid attributes, complete TypeScript interfaces, 6 condition libraries with full field catalogs, sequential action filtering for Data Quality, matching tolerance configuration details, split allocation config, line-item split config, scope detection logic, AI mode banner integration with SettingsContext, all mock data (16 custom rules + system rules + audit history), global audit timeline, external component references, state variable listing |
| 5.0 | Mar 2026 | Product Team | Updated Processing Modes section with Beta labels for AI Assisted and AI Agents modes. Fixed LineSplitGroupBy type (item_category → line_type). Verified all 6 phases, rule types, view modes, and TypeScript interfaces against current codebase. |

---

*Document maintained by Alevate AP Product Team*
