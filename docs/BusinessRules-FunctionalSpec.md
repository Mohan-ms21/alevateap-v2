# Alevate AP - Business Rules Functional Specification

**Version:** 3.1  
**Last Updated:** January 11, 2026  
**Module:** Business Rules Engine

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
9. [Processing Modes](#9-processing-modes)
10. [System Safety Nets](#10-system-safety-nets)

---

## 1. Overview

### 1.1 Purpose

The Business Rules Engine in Alevate AP provides a comprehensive framework for automating invoice processing workflows. It enables organizations to define rules that govern how invoices are validated, matched, coded, routed for approval, and posted to ERP systems.

### 1.2 Document Ingestion Architecture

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

### 1.3 Key Capabilities

- **Rule-based automation**: Define conditions and actions that execute automatically during invoice processing
- **AI-assisted processing**: Leverage machine learning to enhance rule accuracy and suggest optimizations
- **Agentic AI mode**: Fully autonomous processing with AI agents making decisions within defined guardrails
- **Multi-tenancy support**: Configure rules at global, company code, or multi-entity levels
- **ERP-agnostic design**: Works with SAP, Oracle, NetSuite, Microsoft Dynamics, and custom integrations

### 1.4 Standard Roles

Alevate AP supports 7 standard roles with the following Business Rules access:

| Role | Description | Business Rules Access |
|------|-------------|----------------------|
| AP Specialist | Day-to-day invoice processing, exception handling | **View only** - can view rules to understand processing logic |
| AP Manager | Team oversight, AP configuration, escalation handling | **Full access** - create, edit, delete, configure all rule types |
| Admin | System configuration, integration management, user administration | **Full access** - create, edit, delete, configure all rule types |
| Approver | Approve invoices within delegation limits | **No access** - Business Rules menu hidden from navigation |
| Buyer | Create and manage purchase orders, vendor relationships | **No access** - Business Rules menu hidden from navigation |
| Requisitioner | Create purchase requisitions, track order status | **No access** - Business Rules menu hidden from navigation |
| MDM Specialist | Manage master data (vendors, GL accounts, cost centers) | **No access** - Business Rules menu hidden from navigation |

**Note**: For roles without Business Rules access (Approver, Buyer, Requisitioner, MDM Specialist), the Business Rules menu option is completely hidden from the left navigation pane.

---

## 2. Business Rules Workspace

### 2.1 Navigation

Access: **Left Navigation Pane → Business Rules** (under Setup section, route: `/rules`)

### 2.2 View Modes

#### Grid View (Card Layout)

The default view presents rules as visual cards organized by processing phase. Each card displays:

| Element | Description |
|---------|-------------|
| Rule Name | Primary identifier with AI badge if AI-generated |
| Rule Type | Visual badge with phase indicator (e.g., "1. Data Quality") |
| Scope | Global, specific company code, or multi-entity indicator |
| Status Toggle | Active/Inactive switch for quick enable/disable |
| Condition Summary | Human-readable summary of rule conditions |
| Metrics | Processing statistics (e.g., "1,247 processed, 98.2% success") |

**Card Interactions:**
- Click card to expand/view details
- Right-click for context menu (Edit, Duplicate, Delete)

**Note**: Priority ordering and drag-to-reorder functionality is only available in List View.

#### List View (Table Layout)

A dense tabular format with the following columns:

| Column | Description |
|--------|-------------|
| Checkbox | Multi-select for bulk operations |
| Flow | Workflow icon with tooltip showing execution logic. Click to toggle stop_processing state. Green arrow (→) = Continue, Red stop icon = Stop processing |
| # | Priority/sequence number with drag handle. System rules display em-dash (—) as placeholder |
| Rule Name | Name with AI badge (Sparkles icon) if AI-generated, Lock icon if system rule |
| Scope | Globe icon for Global rules, Building icon for specific company codes. Tooltip shows entity details |
| Type | Rule type badge with clean label (e.g., "Matching", "Data Quality") without phase number |
| Condition Summary | Truncated human-readable condition description |
| Metrics | Processing count with "Last triggered" relative time (e.g., "340 processed • 2 mins ago") |
| Status | Active/Inactive toggle switch |
| Actions | Edit (pencil), Delete (trash), More options (three dots) menu |

**List View Interactions:**
- Click column headers to sort (Priority, Rule Name, Status) - toggles ascending/descending order
- Drag rows by grip handle to reorder priority within phase
- Multi-select with checkboxes for bulk operations (delete, activate/deactivate)
- Click Flow icon to toggle stop_processing behavior

### 2.3 Filtering & Search

#### Category Filters

- **All Rules**: Complete rule catalog across all phases
- **Data Quality**: Phase 1 validation rules
- **Matching**: Phase 2 matching rules
- **Coding & Allocation**: Phase 3 GL coding rules
- **Exception**: Phase 4 exception handling rules
- **Auto-Approval**: Phase 5 automatic approval rules
- **Approval Routing**: Phase 6 workflow routing rules

#### Additional Filters

| Filter | Options |
|--------|---------|
| Status | All, Active Only, Inactive Only |
| Scope | All Scopes, Global, Company Code, Multi-Entity |
| Search | Free-text search across rule names and descriptions |

#### Sorting Options

- Priority (default)
- Name (A-Z / Z-A)
- Type
- Status
- Date Created

### 2.4 Metrics Timeframe

Toggle buttons to view rule performance over different periods:
- **7d**: Last 7 days
- **30d**: Last 30 days (default)
- **90d**: Last 90 days
- **All**: All time

---

## 3. Six-Phase Processing System

Business rules execute in a defined sequence of six phases. Each phase addresses a specific aspect of invoice processing.

### 3.1 Phase Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    INVOICE PROCESSING PIPELINE                   │
├─────────┬─────────┬─────────┬─────────┬─────────┬──────────────┤
│ Phase 1 │ Phase 2 │ Phase 3 │ Phase 4 │ Phase 5 │   Phase 6    │
│  Data   │Matching │ Coding &│Exception│  Auto-  │   Approval   │
│ Quality │         │ Alloc   │         │Approval │   Routing    │
├─────────┼─────────┼─────────┼─────────┼─────────┼──────────────┤
│Validate │Match &  │ Enrich  │Validate │ Approve │    Route     │
│ Input   │Calculate│  Data   │ Output  │         │              │
└─────────┴─────────┴─────────┴─────────┴─────────┴──────────────┘
```

### 3.2 Phase Descriptions

#### Phase 1: Data Quality (Validate Input)

**Purpose**: Validate logic, formats, and conditional requirements before processing continues.

**Note**: Use Field Settings for simple mandatory field requirements. Data Quality rules are for complex validation logic.

**Typical Rules**:
- Validate conditional field requirements (e.g., Credit Note requires Credit Reason)
- Check date formats and ranges
- Verify supplier exists in master data
- Validate currency codes against allowed list
- Check for duplicate invoice numbers
- Enforce naming conventions and patterns

**Default Flow**: Continue (Run All) - All validation rules execute

#### Phase 2: Matching (Match & Calculate)

**Purpose**: Match invoices to purchase orders and receipts, inherit PO data, and calculate variance.

**Matching Models**:
- **2-Way Match**: Invoice ↔ Purchase Order (for services, no receipt required)
- **3-Way Match**: Invoice ↔ Purchase Order ↔ Goods Receipt (for materials)
- **4-Way Match**: Invoice ↔ Purchase Order ↔ Goods Receipt ↔ Inspection (for quality-controlled items)
- **Contract Compliance**: Invoice ↔ Contract terms and pricing (for ongoing service agreements)

**Default Flow**: Stop (First Match) - Processing stops on first successful match

#### Phase 3: Coding & Allocation (Enrich Data)

**Purpose**: Automatically assign GL accounts, Cost Centers, and Project codes, or apply account splits.

**Capabilities**:
- Auto-populate GL accounts based on expense category
- Assign cost centers based on department/project
- Split line items across multiple cost objects
- Apply tax codes based on jurisdiction
- **Apply Rule To**: Configure which invoice types the coding rule applies to:
  - **Non-PO Invoices**: Rule applies only to invoices without a Purchase Order
  - **PO Invoices**: Rule applies only to invoices with a linked Purchase Order
  - **All Invoices**: Rule applies to both PO and Non-PO invoices
- **Split Allocation**: Divide line amounts across multiple cost objects:
  - Configure allocation percentages across multiple GL accounts, cost centers, or projects
  - Percentages must total exactly 100%
  - Each allocation target can have different coding assignments

**Default Flow**: Continue (Run All) - Multiple coding rules can apply

#### Phase 4: Exception (Validate Output)

**Purpose**: Create exceptions for review based on conditions.

**Exception Types**:
- Price variance exceptions
- Quantity variance exceptions
- Missing data exceptions
- Duplicate detection
- Threshold violations

**Default Flow**: Continue (Run All) - All exception checks execute

#### Phase 5: Auto-Approval (Approve)

**Purpose**: Automatically approve invoices that meet defined criteria without human intervention.

**Typical Criteria**:
- Invoice amount below threshold
- Supplier on preferred vendor list
- Perfect match status (no variances)
- Contract-backed invoices
- Recurring vendor payments

**Default Flow**: Stop (First Match) - First qualifying auto-approval rule applies

#### Phase 6: Approval Routing (Route)

**Purpose**: Route invoices to specific approvers or workflows.

**Approval Strategies**:
- **Custom Workflow**: Manually define approval steps (e.g., Legal Review, IT Security Check)
- **Apply Financial Policy (DoA)**: Route based on Financial Authority Limits defined in Global Settings

**Routing Types** (for Custom Workflow):
- **Sequential**: Approvers are routed one after another (Step 1 → Step 2 → Step 3)
- **Parallel**: All approvers receive the request simultaneously
- **Line-Item Split**: Split invoice lines by coding (Cost Center, Project) for parallel approval, then merge

**Default Flow**: Continue (Run All) - Multiple routing rules can apply for different scenarios

---

## 4. Rule Types Reference

### 4.1 Data Quality Rules (Phase 1) - Gatekeeper

**Purpose**: Act as the "Gatekeeper" for invoice processing - validate logic, formats, conditional requirements, and enforce data integrity before invoices proceed through the workflow.

| Field | Description | Options |
|-------|-------------|---------|
| Validation Type | Type of check | Field Required, Format Check, Range Check, Cross-Field, Duplicate Check |
| Severity | Impact level | Error (blocks), Warning (flags), Info (logs) |
| Target Fields | Fields to validate | Any invoice header or line field |
| Custom Message | Error/warning text | Free text with field placeholders |

**Actions Available** (6 Enforcement Options):

| Action | Category | Description | Configuration |
|--------|----------|-------------|---------------|
| Reject & Return to Vendor | Critical | Triggers email to vendor with rejection reason | Message field with variable insertion tags |
| Block Invoice Processing | Critical | Internal block - stops invoice from progressing | Message field for block reason (visible to AP team) |
| Flag for Review | Soft Block | Routes to reviewer queue without hard rejection | Role selector (AP Specialist, AP Manager, Specific User with search) |
| Add Warning Note | Notification | Does not stop flow - adds header note visible to processors | Text input for warning message |
| Trigger Notification | Notification | Alerts specific user, user group, or role | Role selector (AP Specialist, AP Manager, Specific User with search) |
| Auto-Correct Value | Automation | Modifies data automatically based on rule logic | Field selector + correction value input |

**Multiple Actions**: When adding multiple actions to a single rule, users can toggle between **AND** (all actions execute) and **OR** (any matching action executes) logic by clicking the logic badge between actions.

#### Real-Time Use Case Example

**Scenario**: Credit Note Validation Rule

**Rule Configuration**:
- **Name**: "Credit Note Requires Credit Reason"
- **Condition**: Invoice Type = "Credit Note" AND Credit Reason is empty
- **Action**: Block processing with error message
- **Severity**: Error

**Invoice Flow**:

```
1. INVOICE ARRIVES (via Alevate Capture)
   └── Source: Email capture (processed by Capture)
   └── Document Type: Credit Note
   └── Invoice #: CN-2024-0892
   └── Supplier: Acme Corp
   └── Amount: -$2,500.00
   └── Credit Reason: [empty]

2. PHASE 1: DATA QUALITY RULES EXECUTE
   └── Rule #1: "Credit Note Requires Credit Reason" evaluates
       └── Condition Check: Invoice Type = "Credit Note"? ✓ YES
       └── Condition Check: Credit Reason is empty? ✓ YES
       └── Result: CONDITION MATCHED

3. ACTION TRIGGERED
   └── Status: BLOCKED
   └── Error Message: "Credit Note requires a Credit Reason. Please select a reason before processing."
   └── Invoice placed in Exception Queue

4. AP CLERK INTERVENTION
   └── Opens invoice from Exception Queue
   └── Selects Credit Reason: "Pricing Error"
   └── Resubmits invoice

5. RE-PROCESSING
   └── Rule re-evaluates: Credit Reason is empty? ✗ NO
   └── Condition NOT matched
   └── Flow: Continue to next rule
   └── All Phase 1 rules pass → Proceeds to Phase 2
```

---

### 4.2 Matching Rules (Phase 2)

**Purpose**: Match invoices to source documents, inherit PO data, and calculate variance

#### Matching Configuration Fields

| Field | Description | Options |
|-------|-------------|---------|
| Matching Model | Type of match | 2-Way Match, 3-Way Match, 4-Way Match, Contract Compliance |
| Contract Source | Source for contract matching (when Contract Compliance selected) | Contract lookup field |
| AI Features | ML enhancements | UoM Conversion (toggle), Fuzzy Matching (toggle with confidence threshold slider 0-100%) |

#### Condition Categories (Smart Condition Library)

| Category | Description | Fields |
|----------|-------------|--------|
| Key Categories | Primary segmentation factors | Item Category, Supplier Category, Total Amount, GL Account |
| Operational Scope | Entity and department scoping | Company Code (Entity), Cost Center, Currency |
| Specific Targets | Named vendor or contract rules | Supplier Name, Contract Exists |

#### Tolerance Settings

| Tolerance Type | Description | Configuration |
|----------------|-------------|---------------|
| Price Tolerance | Allowed unit price variance | Amount ($) field + Percentage (%) field (both optional) |
| Quantity Tolerance | Allowed quantity variance | Percentage (%) field |
| Tax Tolerance | Allowed tax amount variance | Amount ($) field |
| Exclude Freight & Tax | Exclude from tolerance calculation | Toggle switch |
| Freight Logic | How to handle freight charges | Strict Match, Fixed Cap (with $ amount), PO Header Buffer |

#### Smart Wait Feature

| Field | Description |
|-------|-------------|
| Enable Smart Wait | Toggle to enable waiting for GRN when not yet received |
| Polling Days | Days to wait before timeout (1-30, default: 5) |
| Timeout Action | Action when wait expires: Raise Exception, Email Warehouse Manager |

**Actions Available**:
- Mark as matched
- Route for variance approval
- Hold for GRN (with Smart Wait)
- Reject with reason
- Request clarification

#### Real-Time Use Case Example

**Scenario**: 3-Way Match with Smart Wait for GRN

**Rule Configuration**:
- **Name**: "Standard PO Invoice - 3-Way Match"
- **Matching Model**: 3-Way Match
- **Condition**: PO Number is not empty
- **Tolerances**: Price 2%, Quantity 0%, Tax $1.00
- **Smart Wait**: Enabled, 5 days, Timeout Action: Raise Exception
- **Flow Control**: Stop Processing (first successful match wins)

**Invoice Flow**:

```
1. INVOICE ARRIVES (via Alevate Capture)
   └── Source: Supplier Portal upload (processed by Capture)
   └── Invoice #: INV-78234
   └── Supplier: Global Parts Inc.
   └── PO Number: PO-2024-1547
   └── Amount: $15,750.00
   └── Line Items:
       ├── Widget A: 100 units @ $85.00 = $8,500.00
       └── Widget B: 50 units @ $145.00 = $7,250.00

2. PHASE 1: DATA QUALITY - All rules pass ✓

3. PHASE 2: MATCHING RULES EXECUTE
   └── Rule #1: "Standard PO Invoice - 3-Way Match" evaluates
       └── Condition Check: PO Number not empty? ✓ YES (PO-2024-1547)
       └── Lookup PO: Found in ERP
       └── PO Details:
           ├── Widget A: 100 units @ $85.00
           └── Widget B: 50 units @ $145.00
       └── GRN Lookup: NOT YET RECEIVED

4. SMART WAIT ACTIVATED
   └── Status: "Awaiting Goods Receipt"
   └── Polling Start Date: Jan 9, 2026
   └── Expected GRN By: Jan 14, 2026
   └── Invoice placed in "Pending GRN" queue

5. DAY 3: GRN RECEIVED IN ERP
   └── GRN #: GR-2024-8821
   └── Received: 100 units Widget A, 50 units Widget B
   └── System detects GRN and resumes matching

6. 3-WAY MATCH CALCULATION
   └── Invoice vs PO:
       ├── Widget A: Price matches ✓, Qty matches ✓
       └── Widget B: Price matches ✓, Qty matches ✓
   └── Invoice vs GRN:
       ├── Widget A: Qty received = 100 ✓
       └── Widget B: Qty received = 50 ✓
   └── Result: FULL MATCH

7. FLOW CONTROL: STOP
   └── Match successful - no further matching rules evaluated
   └── Invoice proceeds to Phase 3: Coding & Allocation
```

---

### 4.3 Coding & Allocation Rules (Phase 3)

**Purpose**: Assign accounting codes and dimensions

| Field | Description | Options |
|-------|-------------|---------|
| GL Account | Target general ledger account | Account lookup |
| Cost Center | Cost center assignment | Cost center lookup |
| Profit Center | Profit center assignment | Profit center lookup |
| Project/WBS | Project or WBS element | Project lookup |
| Tax Code | Applicable tax code | Tax code lookup |

#### Allocation Method

| Method | Description |
|--------|-------------|
| Full Assignment | Entire amount to single code |
| Percentage Split | Split by percentage across codes |
| Amount Split | Split by fixed amounts |
| Quantity-Based | Split based on line quantities |

#### Real-Time Use Case Example

**Scenario**: Auto-Code IT Expenses Based on Supplier Category

**Rule Configuration**:
- **Name**: "IT Hardware & Software Coding"
- **Condition**: Supplier Category = "IT Vendor" AND Line Description contains "software" OR "license" OR "hardware"
- **Action**: Set GL Account = "6500-IT-EXPENSE", Cost Center = from PO (inherit)
- **Flow Control**: Continue Processing

**Invoice Flow**:

```
1. INVOICE ARRIVES (continuing from Phase 2)
   └── Invoice #: INV-78234 (matched in Phase 2)
   └── Supplier: TechWorld Solutions
   └── Supplier Category: "IT Vendor"
   └── Line Items:
       ├── Line 1: "Microsoft 365 Annual License" - $12,000.00
       ├── Line 2: "Dell Laptop Model XPS 15" - $2,400.00
       └── Line 3: "IT Consulting Services" - $5,000.00

2. PHASE 3: CODING & ALLOCATION RULES EXECUTE
   └── Rule #1: "IT Hardware & Software Coding" evaluates
       
   └── Line 1 Evaluation:
       ├── Supplier Category = "IT Vendor"? ✓ YES
       ├── Description contains "license"? ✓ YES
       ├── Result: MATCH
       └── Action: GL = 6500-IT-EXPENSE, Cost Center = CC-IT-OPS (from PO)
       
   └── Line 2 Evaluation:
       ├── Supplier Category = "IT Vendor"? ✓ YES
       ├── Description contains "hardware"? ✓ YES (implied by "Laptop")
       ├── Result: MATCH
       └── Action: GL = 6500-IT-EXPENSE, Cost Center = CC-IT-OPS (from PO)
       
   └── Line 3 Evaluation:
       ├── Supplier Category = "IT Vendor"? ✓ YES
       ├── Description contains "software/license/hardware"? ✗ NO
       ├── Result: NO MATCH
       └── Action: None (will be handled by subsequent rules)

3. FLOW CONTROL: CONTINUE
   └── Proceed to next coding rule
   
4. Rule #2: "Professional Services Coding" evaluates
   └── Line 3 Evaluation:
       ├── Description contains "consulting" OR "services"? ✓ YES
       ├── Result: MATCH
       └── Action: GL = 6200-PROF-SVCS, Cost Center = CC-IT-OPS (from PO)

5. ALL LINES CODED
   └── Invoice proceeds to Phase 4: Exception
```

---

### 4.4 Exception Rules (Phase 4)

**Purpose**: Create exceptions for runtime discrepancies discovered during matching and coding phases. Exception rules run AFTER Matching and Coding phases, allowing detection of issues that only emerge post-processing (e.g., "Missing Cost Center" after coding rules failed to find a match).

| Field | Description | Options |
|-------|-------------|---------|
| Exception Type | Type of exception | Matching Discrepancy, Receiving Issue, Cost Object, Workflow |
| Threshold | Trigger threshold | Percentage (%) or amount ($) for variance conditions |
| Handler | How to handle | Auto-Resolve, Route for Approval, Hold for Review |
| Escalation | Escalation path | Manager, AP Supervisor, Custom |

**Condition Categories** (4 categories after Phase 1 migration):

| Category | Conditions | Description |
|----------|------------|-------------|
| Matching Discrepancies | Price Variance, Quantity Variance, Tax Variance, Unplanned Freight | Threshold-based variance detection |
| Receiving Issues | Missing Goods Receipt, Unexpected Line | GRN timing (Smart Wait) and unexpected items |
| Cost Objects | Missing GL Account, Missing Cost Center, Missing Profit Center, Missing Project/WBS, Missing Tax Code | Post-coding validation |
| Process & Workflow | Approval Limit Exceeded | Workflow exception triggers |

#### Exception Actions

Exception rules support three action categories in the Actions dropdown:

**Resolution Assignment**
| Action | Description | Configuration |
|--------|-------------|---------------|
| Assign to User | Route to specific user | User selector |
| Assign to Role | Route to role-based queue | Role selector (AP Manager, AP Supervisor, etc.) |
| Assign to Document Owner | Route to dynamic owner | Target role (PO Requester, Cost Center Owner, etc.) |

**Automated Resolution**
| Action | Description | Configuration |
|--------|-------------|---------------|
| Auto-Accept (Force Match) | Accept variance and force match | Reason Code / Audit Comment (Required) - logged in audit trail |
| Auto-Reject | Reject invoice and notify vendor | Vendor Rejection Reason (Required) - multiline textarea, auto-emailed to vendor |
| Request Credit | Request credit note from supplier | Credit Reason dropdown, Amount Type (Full/Variance/Specific), Response Deadline (3-14 days), optional Message to Supplier |

**Status Flags**
| Action | Description | Configuration |
|--------|-------------|---------------|
| Place on Hold | Place invoice in hold queue | Hold Type (Legal, Quality, Variance, Compliance) |
| Flag for Fraud Review | Flag for fraud investigation | No additional config |

**UI Standardization**: Auto-Accept and Auto-Reject use identical layouts with labeled form groups, Required badges, and consistent spacing for seamless toggling between actions.

#### Real-Time Use Case Example

**Scenario**: Price Variance Exception Handling

**Rule Configuration**:
- **Name**: "Price Variance Over 5% - Route for Approval"
- **Condition**: Price Variance > 5% AND Invoice Amount > $1,000
- **Action**: Create exception, Route to Cost Center Owner for approval
- **Flow Control**: Continue Processing

**Invoice Flow**:

```
1. INVOICE ARRIVES (continuing from Phase 3)
   └── Invoice #: INV-92847
   └── Supplier: Industrial Supplies Co.
   └── PO Number: PO-2024-2891
   └── Line Items:
       ├── Line 1: "Steel Brackets" 
       │   ├── PO Price: $45.00/unit
       │   ├── Invoice Price: $52.00/unit
       │   ├── Quantity: 200 units
       │   └── Price Variance: +15.6%
       └── Line 2: "Mounting Hardware"
           ├── PO Price: $12.00/unit
           ├── Invoice Price: $12.50/unit
           ├── Quantity: 500 units
           └── Price Variance: +4.2%

2. PHASE 4: EXCEPTION RULES EXECUTE
   └── Rule #1: "Price Variance Over 5%" evaluates
       
   └── Line 1 Evaluation:
       ├── Price Variance > 5%? ✓ YES (15.6%)
       ├── Invoice Amount > $1,000? ✓ YES ($10,400)
       ├── Result: EXCEPTION TRIGGERED
       └── Action: Create exception "Price variance 15.6% exceeds 5% threshold"
       
   └── Line 2 Evaluation:
       ├── Price Variance > 5%? ✗ NO (4.2%)
       ├── Result: NO EXCEPTION
       └── Line 2 passes

3. EXCEPTION CREATED
   └── Exception Type: Price Variance
   └── Exception Details:
       ├── Line: Steel Brackets
       ├── Variance: +$7.00/unit (+15.6%)
       ├── Impact: $1,400.00 overage
       └── Routed To: John Smith (Cost Center Owner - CC-MAINT)

4. APPROVER NOTIFICATION
   └── Email sent to John Smith
   └── Mobile push notification sent
   └── Exception appears in Approver's Queue

5. APPROVER ACTION
   └── John Smith reviews exception
   └── Decision: APPROVE with note "Market price increase accepted"
   └── Exception resolved

6. INVOICE CONTINUES
   └── Flow Control: Continue
   └── All exception rules complete
   └── Invoice proceeds to Phase 5: Auto-Approval
```

---

### 4.5 Auto-Approval Rules (Phase 5)

**Purpose**: Automatically approve invoices based on conditions without human intervention

#### Approval Criteria

| Field | Description |
|-------|-------------|
| Amount Threshold | Maximum invoice amount for auto-approval |
| Supplier List | Approved suppliers for auto-approval |
| Match Status | Required match status (Full Match, Within Tolerance) |
| Invoice Type | Invoice types eligible (Standard, Recurring, Utility) |

#### Guardrails

| Guardrail | Description | Default |
|-----------|-------------|---------|
| Safety Cap | Maximum invoice amount for auto-approval | Configurable per rule |
| Random Audit Rate | Percentage randomly routed for manual review | 5% (recommended) |

**System-Wide Safety Nets** (configured in Global Settings > Approval Governance):

| Limit | Description |
|-------|-------------|
| Max Daily Auto-Approval Value | Cumulative daily $ limit - system stops auto-approving when reached |
| Max Daily Transaction Count | Maximum invoices auto-approved in 24 hours |

When either system-wide limit is reached, all subsequent invoices are routed for manual approval until the next business day.

**Actions Available**:
| Action | Description | Configuration |
|--------|-------------|---------------|
| Auto-Approve & Post | Approve invoice and post to ERP | Approval Note / Audit Comment (Optional) - written to Invoice History |

**Note**: Payment scheduling is handled separately by the ERP system. Alevate AP does not process payments directly.

**Default Settings**:
- Audit Sampling Rate: 5% (best practice default - percentage randomly routed for manual review)

#### Real-Time Use Case Example

**Scenario**: Auto-Approve Low-Value Matched Invoices from Preferred Vendors

**Rule Configuration**:
- **Name**: "Auto-Approve Low-Value Preferred Vendor Invoices"
- **Condition**: Invoice Amount <= $500 AND Match Status = "Full Match" AND Preferred Vendor = Yes
- **Action**: Auto-approve and schedule for next payment run
- **Guardrails**: Daily limit $25,000, Max 100 invoices/day
- **Flow Control**: Stop Processing (first auto-approval wins)

**Invoice Flow**:

```
1. INVOICE ARRIVES (via Alevate Capture)
   └── Source: EDI integration (processed by Capture)
   └── Invoice #: INV-2024-44521
   └── Supplier: Office Depot (Preferred Vendor: YES)
   └── Amount: $347.82
   └── Items: Office supplies (pens, paper, toner)
   └── PO Number: PO-2024-7823

2. PHASES 1-4 COMPLETE
   └── Phase 1: Data Quality - PASSED ✓
   └── Phase 2: Matching - FULL MATCH to PO ✓
   └── Phase 3: Coding - Auto-coded to GL 6100-OFFICE ✓
   └── Phase 4: Exception - No exceptions ✓

3. PHASE 5: AUTO-APPROVAL RULES EXECUTE
   └── Rule #1: "Auto-Approve Low-Value Preferred Vendor" evaluates
       
   └── Condition Checks:
       ├── Invoice Amount <= $500? ✓ YES ($347.82)
       ├── Match Status = "Full Match"? ✓ YES
       ├── Preferred Vendor? ✓ YES (Office Depot)
       └── Result: ALL CONDITIONS MET

4. GUARDRAIL VERIFICATION
   └── Daily Amount Check:
       ├── Today's auto-approved total: $12,450.00
       ├── This invoice: $347.82
       ├── New total: $12,797.82
       └── Under $25,000 limit? ✓ YES
   └── Daily Count Check:
       ├── Today's auto-approved count: 47
       ├── Under 100 limit? ✓ YES
       └── Guardrails: PASSED

5. AUTO-APPROVAL EXECUTED
   └── Status: APPROVED
   └── Approved By: "System - Auto-Approval Rule"
   └── Approval Timestamp: 2026-01-09 14:32:15 UTC
   └── Action: Scheduled for next payment run (Friday)

6. FLOW CONTROL: STOP
   └── Auto-approval successful
   └── No further rules evaluated
   └── Invoice BYPASSES Phase 6 (no manual routing needed)
   └── Invoice status: "Approved - Awaiting Payment"

7. AUDIT TRAIL RECORDED
   └── Rule Applied: "Auto-Approve Low-Value Preferred Vendor"
   └── Decision: Automatic approval
   └── Audit Log Entry: Complete transaction history preserved
```

---

### 4.6 Approval Routing Rules (Phase 6)

**Purpose**: Route invoices to specific approvers or workflows

#### Approval Strategy

| Strategy | Description |
|----------|-------------|
| Custom Workflow | Manually define approval steps (e.g., Legal Review, IT Security Check) |
| Apply Financial Policy (DoA) | Route based on Financial Authority Limits defined in Global Settings |

#### Routing Types (for Custom Workflow)

| Type | Icon | Description |
|------|------|-------------|
| Sequential | ArrowRight | Approvers are routed one after another (Step 1 → Step 2 → Step 3) |
| Parallel | Layers | All approvers receive the request simultaneously |
| Line-Item Split | Network | Split invoice lines by coding (Cost Center, Project) for parallel approval, then merge |

#### Approver Configuration

| Field | Description |
|-------|-------------|
| Role Type | User Role, Hierarchy Relative, Specific User, or User Group |
| Role Value | Specific role, hierarchy position, user name, or group name |
| Approval Limit | Maximum amount this approver can approve |
| Delegation | Allow delegation settings |
| Time Limit | Hours/days to respond before escalation |

#### Role Type Options

| Role Type | Description | Examples |
|-----------|-------------|----------|
| User Role | Role-based lookup | Cost Center Owner, Project Manager, Department Head, Budget Owner |
| Hierarchy Relative | Org chart based | Requester's Manager, Requester's Manager's Manager, Department Director |
| Specific User | Named individual approver | John Smith (CFO), Sarah Johnson (VP Finance) |
| User Group | Any member of a group can approve | IT Approvers, Finance Approvers, Executive Committee |

#### Line-Item Split Configuration

When Line-Item Split routing is selected, the following configuration panel appears:

| Field | Description |
|-------|-------------|
| Split By | Dropdown: Cost Center, Project, GL Account |
| Approver Mappings | Table with columns: Dimension Value, Approver (user lookup) |
| Default Approver | Fallback approver if no mapping matches (required) |
| Add Mapping | Button to add new dimension → approver row |

**How It Works:**
1. Invoice lines are grouped by the selected dimension (e.g., Cost Center)
2. Each group is routed to its mapped approver in parallel
3. Lines without a mapping go to the Default Approver
4. All approvals must complete before invoice proceeds
5. System merges approved lines into final approved invoice

#### Real-Time Use Case Example

**Scenario**: Multi-Department Invoice with Line-Item Split Routing

**Rule Configuration**:
- **Name**: "Route by Cost Center - Line Split"
- **Approval Strategy**: Custom Workflow
- **Routing Type**: Line-Item Split
- **Split Criteria**: Cost Center
- **Mappings**:
  - CC-SALES → Sales Director
  - CC-MARKETING → Marketing VP
  - CC-IT → IT Director
  - Default → AP Manager
- **Flow Control**: Continue Processing

**Invoice Flow**:

```
1. INVOICE ARRIVES
   └── Source: Manually keyed by AP Clerk (Non-PO invoice)
   └── Invoice #: INV-2024-5567
   └── Supplier: Corporate Events Inc.
   └── Amount: $45,000.00
   └── Description: Annual Company Conference Expenses
   └── Line Items (coded in Phase 3):
       ├── Line 1: "Sales Team Dinner" - $12,000 → CC-SALES
       ├── Line 2: "Marketing Materials & Booth" - $18,000 → CC-MARKETING
       ├── Line 3: "AV Equipment Rental" - $8,000 → CC-IT
       └── Line 4: "General Venue Costs" - $7,000 → CC-ADMIN

2. PHASES 1-5 COMPLETE
   └── Phase 1: Data Quality - PASSED ✓
   └── Phase 2: Matching - No PO match required (direct coded) ✓
   └── Phase 3: Coding - All lines coded ✓
   └── Phase 4: Exception - No exceptions ✓
   └── Phase 5: Auto-Approval - Amount exceeds threshold, SKIPPED

3. PHASE 6: APPROVAL ROUTING RULES EXECUTE
   └── Rule #1: "Route by Cost Center - Line Split" evaluates
       └── Routing Type: Line-Item Split
       └── Split Criteria: Cost Center

4. LINE-ITEM SPLIT PROCESSING
   └── Line 1 (CC-SALES, $12,000):
       ├── Lookup: CC-SALES → Sales Director
       └── Routed To: Sarah Johnson (Sales Director)
       
   └── Line 2 (CC-MARKETING, $18,000):
       ├── Lookup: CC-MARKETING → Marketing VP
       └── Routed To: Michael Chen (Marketing VP)
       
   └── Line 3 (CC-IT, $8,000):
       ├── Lookup: CC-IT → IT Director
       └── Routed To: Emily Davis (IT Director)
       
   └── Line 4 (CC-ADMIN, $7,000):
       ├── Lookup: CC-ADMIN → No mapping found
       └── Routed To: Robert Wilson (AP Manager - Default)

5. PARALLEL APPROVAL REQUESTS CREATED
   └── Approval Request #1: Sarah Johnson - $12,000 (Line 1)
   └── Approval Request #2: Michael Chen - $18,000 (Line 2)
   └── Approval Request #3: Emily Davis - $8,000 (Line 3)
   └── Approval Request #4: Robert Wilson - $7,000 (Line 4)
   └── All approvers notified simultaneously

6. APPROVALS IN PROGRESS
   └── Day 1:
       ├── Sarah Johnson: APPROVED ✓
       └── Emily Davis: APPROVED ✓
   └── Day 2:
       └── Michael Chen: APPROVED ✓
   └── Day 3:
       └── Robert Wilson: APPROVED ✓

7. LINE MERGE & FINAL STATUS
   └── All line approvals received
   └── System merges approved lines
   └── Invoice Status: FULLY APPROVED
   └── Ready for payment processing
```

**Alternative Scenario: Sequential Approval**

For high-value invoices requiring hierarchical approval:

```
Rule: "Sequential Approval for High-Value"
├── Step 1: Cost Center Owner → Approves their portion
├── Step 2: Finance Controller → Reviews total amount
└── Step 3: CFO → Final sign-off (if > $50,000)

Flow: Step 1 must complete before Step 2 begins, etc.
```

---

## 5. Create/Edit Rule Dialog

### 5.1 Dialog Structure

The rule creation dialog is organized into collapsible sections:

1. **Rule Details** (always visible)
2. **Scope** (expandable)
3. **Conditions** (expandable)
4. **Actions** (expandable, varies by rule type)
5. **Test & Validate** (expandable)

### 5.2 Rule Details Section

| Field | Description | Required |
|-------|-------------|----------|
| Rule Name | Unique identifier for the rule | Yes |
| Description | Detailed description of rule purpose | No |
| Rule Type | One of six rule types | Yes |
| Processing Mode | Rule-based, AI-assisted, or Agentic AI | Yes |
| Priority | Execution order within phase (1-100) | Auto-calculated |
| Stop Processing | Whether to stop after this rule matches | No (has intelligent defaults) |

### 5.3 AI Generation Option

Toggle: **Use AI to generate rule conditions**

When enabled:
- Text input appears for natural language description
- AI suggests conditions based on description
- User can refine or accept suggestions
- Rule marked with AI badge (sparkles icon)

### 5.4 Validation

The dialog validates:
- Required fields are populated
- Rule name is unique within scope
- Conditions are properly structured
- Actions are valid for rule type
- Scope permissions are met

### 5.5 Test & Validate Section

| Feature | Description |
|---------|-------------|
| Test Run | Execute rule against sample invoices |
| Sample Selection | Choose test invoices or use random sample |
| Results Preview | Show which invoices would match |
| Impact Analysis | Estimate processing time impact |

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

### 6.2 Condition Fields

| Element | Description |
|---------|-------------|
| Field | Invoice field to evaluate |
| Operator | Comparison operator |
| Value | Comparison value or field reference |

### 6.3 Smart Condition Library

The condition builder provides pre-built condition types organized by category. Condition categories are context-sensitive and vary by rule type.

#### Universal Categories (Available for All Rule Types)

| Category | Fields |
|----------|--------|
| Key Categories | Item Category, Supplier Category, Total Amount, GL Account |
| Operational Scope | Company Code (Entity), Cost Center, Currency |
| Specific Targets | Supplier Name, Contract Exists |

#### Data Quality (Phase 1) - Gatekeeper Condition Categories

Data Quality rules support comprehensive condition checking to catch issues before invoices proceed through the workflow:

| Category | Fields | Description |
|----------|--------|-------------|
| Date Fields | Invoice Date, Due Date, Received Date | Date-based validation (older than, in future, before/after field) |
| Format & ID Fields | PO Number, Tax ID, Invoice Number, Contract ID, IBAN | Regex pattern matching, format validation |
| Financial Fields | Total Amount, Tax Amount (OCR), Line Item Count | Amount calculations, integrity checks |
| Context Fields | Supplier Country, Ship-To Country, ERP System, Source | Entity-specific and origin validation |
| Cross-Field Logic | Conditional Requirements | Require field based on another field's value |
| **PO & Reference Checks** | Missing PO Number, PO Invalid/Closed | Validate PO references (Note: Missing GRN stays in Exception rules) |
| **Vendor & Compliance** | Supplier Not Found, Supplier Blocked, Bank Details Changed, Contract Expired | Vendor validation and compliance checks |
| **Data Integrity** | Suspected Duplicate, UOM Mismatch, Currency Mismatch, Zero Value Invoice | Data quality and integrity validation |

**Note**: The PO & Reference Checks, Vendor & Compliance, and Data Integrity categories were migrated from Exception Rules to Phase 1 to provide stronger "gatekeeper" functionality. Missing Goods Receipt remains in Exception Rules (Phase 4) as it relates to matching workflows.

#### Exception (Phase 4) Condition Categories

Exception rules handle runtime discrepancies discovered during matching and coding phases:

| Category | Fields | Description |
|----------|--------|-------------|
| Matching Discrepancies | Price Variance, Quantity Variance, Tax Variance, Unplanned Freight | Threshold-based variance detection with % or $ operators |
| Receiving Issues | Missing Goods Receipt, Unexpected Line | GRN timing (enables Smart Wait) and unexpected line items |
| Cost Objects | Missing GL Account, Missing Cost Center, Missing Profit Center, Missing Project/WBS, Missing Tax Code | Post-coding validation for required cost object fields |
| Process & Workflow | Approval Limit Exceeded | Workflow-related exception triggers |

**Note**: Static validation conditions (Missing PO, PO Invalid, Supplier Not Found, etc.) have been migrated to Data Quality (Phase 1) for earlier detection. Exception rules now focus on runtime discrepancies that can only be detected after matching/coding phases complete.

#### Matching (Phase 2) - Additional Categories

| Category | Fields |
|----------|--------|
| PO Reference | PO Number Exists, PO Status |
| Receipt Status | GRN Exists, GRN Date |
| Contract Reference | Contract ID, Contract Type |

#### Coding & Allocation (Phase 3) - Additional Categories

| Category | Fields |
|----------|--------|
| Expense Classification | Expense Category, Line Description Contains |
| Supplier Type | Supplier Category, Supplier Type |
| PO Data | PO Cost Center, PO GL Account (for inheritance) |

#### Exception (Phase 4) - Refactored Categories

| Category | Fields |
|----------|--------|
| Matching Discrepancies | Price Variance (%, $), Quantity Variance (%, $), Tax Variance (%, $), Unplanned Freight |
| Receiving Issues | Missing Goods Receipt (Smart Wait enabled), Unexpected Line |
| Cost Objects | Missing GL Account, Missing Cost Center, Missing Profit Center, Missing Project/WBS, Missing Tax Code |
| Process & Workflow | Approval Limit Exceeded |

**Note**: Previous categories (Vendor & Compliance, Integrity & Fraud Flags, full PO & Receiving Issues) have been migrated to Data Quality (Phase 1).

#### Auto-Approval (Phase 5) - Additional Categories

| Category | Fields |
|----------|--------|
| Match Results | Match Status (Full Match, Within Tolerance, No Match) |
| Amount Thresholds | Invoice Amount ≤ Threshold |
| Supplier Trust | Preferred Vendor, Approved Supplier List |

#### Approval Routing (Phase 6) - Additional Categories

| Category | Fields |
|----------|--------|
| Financial Thresholds | Total Amount, Line Amount |
| Routing Context | Company Code, Region, Department |
| Special Handling | Rush Payment, International, Tax Sensitive |

### 6.4 Available Operators

| Operator | Description | Applicable Types |
|----------|-------------|------------------|
| equals | Exact match | All |
| not equals | Not matching | All |
| contains | Substring match | Text |
| starts with | Prefix match | Text |
| ends with | Suffix match | Text |
| greater than | Numeric comparison | Number, Currency, Date |
| less than | Numeric comparison | Number, Currency, Date |
| greater or equal | Numeric comparison | Number, Currency, Date |
| less or equal | Numeric comparison | Number, Currency, Date |
| between | Range check | Number, Currency, Date |
| is empty | Null/blank check | All |
| is not empty | Has value check | All |
| in list | Multiple value match | All |
| not in list | Exclude values | All |
| matches pattern | Regex match | Text |

### 6.5 Multi-Entity Warning

When scope includes multiple entities, conditions referencing entity-specific data (like supplier ID formats) display a warning:

> "This condition may behave differently across company codes. Consider using entity-specific values or global identifiers."

---

## 7. Flow Control & Execution Logic

### 7.1 Execution Model

Within each phase, rules execute in priority order. The **Flow Control** setting determines what happens after a rule matches:

| Setting | Icon | Behavior |
|---------|------|----------|
| Continue Processing | Green Arrow (→) | Evaluate next rule in phase |
| Stop Processing | Red Stop | Skip remaining rules in this phase |

### 7.2 Intelligent Defaults

New rules receive intelligent defaults based on their phase:

| Phase | Default | Rationale |
|-------|---------|-----------|
| 1 - Data Quality | Continue | All validations should run |
| 2 - Matching | Stop | First successful match applies |
| 3 - Coding & Allocation | Continue | Multiple coding rules may apply |
| 4 - Exception | Continue | All exception checks should run |
| 5 - Auto-Approval | Stop | First auto-approval rule applies |
| 6 - Approval Routing | Continue | Multiple routing rules may apply |

### 7.3 Visual Indicators

#### In Grid View (Cards)
Flow status shown as badge on card

#### In List View (Table)
Dedicated "Flow" column with:
- **Workflow icon header** with tooltip explaining execution logic
- **Clickable indicators** to toggle flow setting inline
- Green arrow (→) = Continue to next rule
- Red octagon = Stop processing

### 7.4 Phase Transitions

After all rules in a phase complete (or stop), processing moves to the next phase:

```
Phase 1 Rules → Phase 2 Rules → Phase 3 Rules → Phase 4 Rules → Phase 5 Rules → Phase 6 Rules
```

---

## 8. Scope & Multi-Tenancy

### 8.1 Scope Levels

| Scope | Icon | Description |
|-------|------|-------------|
| Global | Globe | Applies to all company codes |
| Company Code | Building | Applies to specific company code |
| Multi-Entity | Layers | Applies to selected company codes |

### 8.2 Scope Configuration

#### Global Scope
- No additional configuration required
- Rule applies universally
- Cannot be overridden at company level

#### Company Code Scope
| Field | Description |
|-------|-------------|
| Company Code | Select single company code |
| ERP System | Associated ERP system (if applicable) |

#### Multi-Entity Scope (Specific Scope)
| Field | Description |
|-------|-------------|
| Scope Type | Toggle: Global or Specific |
| Company Codes | Multi-select checkboxes (when Specific is selected) |
| ERP Systems | Multi-select checkboxes for filtering (SAP, Oracle, NetSuite, Dynamics) |
| Apply Uniformly | Same rule logic for all selected entities |

**UI Implementation:**
- Radio buttons: "Global" (globe icon) or "Specific" (building icon)
- When "Specific" selected, shows company code grid with checkboxes
- Each company code shows its associated ERP system badge
- Select All / Deselect All convenience buttons

### 8.3 Inheritance Model

```
Global Rules (base)
    └── Company Code Rules (override/extend)
         └── Invoice-Specific Rules (runtime)
```

- Company code rules execute **after** global rules
- Can override global rule behavior
- **Inherited** badge shows when viewing from company code context

### 8.4 Scope Filters in UI

The workspace supports filtering by scope:
- **All Scopes**: See complete rule catalog
- **Global**: Only global rules
- **Company Code**: Filter by specific company code
- Inherited rules show lock icon and "Inherited" badge

---

## 9. Processing Modes

### 9.1 Available Modes

| Mode | Description | Use Case |
|------|-------------|----------|
| Rule-based | Traditional if-then logic | Predictable, auditable processing |
| AI-assisted | AI suggests, human confirms | Learning phase, edge cases |
| Agentic AI | Autonomous AI decisions | High-volume, low-risk scenarios |

### 9.2 Rule-based Mode

**Behavior**:
- Conditions evaluated exactly as defined
- Actions execute deterministically
- Full audit trail of rule execution
- No AI intervention

**Best For**:
- Compliance-critical rules
- Auditor-visible logic
- Consistent, repeatable outcomes

### 9.3 AI-assisted Mode

**Behavior**:
- AI analyzes invoice and context
- Suggests condition matches with confidence score
- Human reviews and approves AI suggestion
- Learns from human decisions

**Features**:
- Confidence threshold setting
- Auto-accept above threshold
- Explanation of AI reasoning
- Feedback loop for improvement

### 9.4 Agentic AI Mode

**Behavior**:
- AI agent makes autonomous decisions
- Operates within defined guardrails
- Escalates uncertain cases
- Self-optimizes over time

**Guardrails**:
- Maximum decision amount
- Required confidence level
- Excluded categories/suppliers
- Audit sampling rate

---

## 10. System Safety Nets

### 10.1 Overview

System Safety Nets are pre-configured rules that always execute last within their phase. They provide fallback behavior and ensure no invoice falls through without processing.

### 10.2 Characteristics

| Attribute | Description |
|-----------|-------------|
| Visibility | Always shown in separate "System Safety Nets" section |
| Editability | Cannot be modified or deleted by users |
| Priority | Execute after all custom rules |
| Status | Always active |
| Scope | Global (apply to all entities) |

### 10.3 Default Safety Net Rules

| Rule | Phase | Behavior |
|------|-------|----------|
| Required Field Check | 1 | Ensure critical fields populated |
| Default Exception Handler | 4 | Catch unhandled exceptions |
| Fallback Approval Route | 6 | Route to AP Manager if no rule matches |
| Audit Trail Logger | All | Log all rule execution for compliance |

### 10.4 UI Presentation

- Displayed in gray/muted styling
- Lock icon indicates non-editable
- "System" badge on each rule
- Em-dash (—) in priority column (no reordering allowed)
- Actions column shows disabled state with tooltip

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

## Appendix C: Glossary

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

---

*Document maintained by Alevate AP Product Team*
