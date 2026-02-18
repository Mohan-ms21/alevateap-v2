# Variance & Controls Rule Builder - Complete Field & Option Reference

## Overview

The Variance & Controls Rule Builder (Phase 4: Exception in the 6-phase invoice processing pipeline) creates exceptions for runtime discrepancies discovered during the Matching (Phase 2) and Coding (Phase 3) phases. These rules detect issues that can only be identified after matching and coding have completed — such as price variances, missing goods receipts, or incomplete cost object assignments.

**Important:** Static validation checks (Missing PO, Supplier Not Found, Duplicate Detection, etc.) have been migrated to Data Quality rules (Phase 1) for earlier detection. Phase 4 focuses exclusively on **runtime discrepancies** that emerge post-processing.

**Default Flow Control:** Continue (Run All) — all exception checks execute to capture every discrepancy on a single invoice.

---

## Rule Configuration Structure

### Basic Information

| Field | Type | Description |
|-------|------|-------------|
| Rule Name | Text | Descriptive name for the rule (e.g., "Price Variance Over 5% — Route to Cost Center Owner") |
| Description | Text (optional) | Detailed explanation of what the rule detects and how it should be resolved |
| Priority | Number | Execution order (1-100, lower = runs first) |
| Active | Toggle | Whether the rule is currently enforced |

### Specialized Settings

| Setting | Options | Default | Description |
|---------|---------|---------|-------------|
| **Exception Type** | `Matching Discrepancy`, `Receiving Issue`, `Cost Object`, `Workflow` | Matching Discrepancy | Category of exception this rule creates |
| **Threshold Type** | `Percentage (%)`, `Amount ($)`, `Both` | Percentage | How variance is measured |

---

## IF (Conditions) Section

### Condition Categories

The Variance & Controls rule builder organizes conditions into 4 specialized categories (plus the 3 universal categories available to all rule types):

#### Universal Categories (Available for All Rule Types)

##### Key Categories

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Item Category** | Equals, Does Not Equal, Is In List, Is Not In List | Dropdown | Materials, Services, Expense, Asset |
| **Supplier Category** | Equals, Does Not Equal, Is In List, Is Not In List | Dropdown | Strategic, Preferred, Standard, New |
| **Total Amount** | Greater Than, Less Than, Between, Equals | Currency input | Invoice total amount |
| **GL Account** | Equals, Does Not Equal, Is In List, Is Not In List | Account lookup | General Ledger account code |

##### Operational Scope

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Company Code (Entity)** | Equals, Does Not Equal, Is In List, Is Not In List | Entity dropdown | Legal entity code |
| **Cost Center** | Equals, Does Not Equal, Is In List, Is Not In List | Cost center lookup | Organizational cost center |
| **Currency** | Equals, Does Not Equal, Is In List | Currency dropdown | Invoice currency |

##### Specific Targets

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Supplier Name** | Equals, Does Not Equal, Contains, Is In List, Is Not In List | Text (async lookup) | Vendor name with search |
| **Contract Exists** | Is True, Is False | Boolean | Whether a contract reference exists |

---

#### 1. Matching Discrepancies

These conditions detect variance between the invoice and its matched source documents (PO, GRN, Inspection Report, Contract).

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Price Variance** | Greater Than (%), Greater Than ($), Between | Percentage and/or Amount | Difference between invoice unit price and PO unit price |
| **Quantity Variance** | Greater Than (%), Greater Than ($), Between | Percentage and/or Amount | Difference between invoiced quantity and PO/GRN quantity |
| **Tax Variance** | Greater Than (%), Greater Than ($), Between | Percentage and/or Amount | Difference between invoice tax and expected tax |
| **Unplanned Freight** | Is True, Greater Than ($) | Boolean / Amount | Freight charges on invoice not present on PO |

**Price Variance Calculation:**
```
Price Variance (%) = ((Invoice Unit Price - PO Unit Price) / PO Unit Price) x 100
Price Variance ($) = Invoice Unit Price - PO Unit Price
```

**Threshold Configuration — Dual Mode:**

When Threshold Type = "Both", both percentage and dollar thresholds must be exceeded for the condition to trigger (AND logic). This prevents small-dollar invoices from triggering exceptions on high-percentage but low-dollar variances.

```
Example: Price Variance > 5% AND > $100
  - $10 item at $12 (20% variance, $2 impact): Does NOT trigger (under $100)
  - $1,000 item at $1,080 (8% variance, $80 impact): Does NOT trigger (under $100)
  - $1,000 item at $1,200 (20% variance, $200 impact): TRIGGERS (both exceeded)
```

#### 2. Receiving Issues

These conditions detect problems related to goods receipt and delivery.

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Missing Goods Receipt** | Is True | Boolean (pre-calculated) | Invoice matched to PO but no GRN posted (Smart Wait expired or not enabled) |
| **Unexpected Line** | Is True | Boolean (pre-calculated) | Invoice contains line items not present on the matched PO |

**Missing Goods Receipt — Smart Wait Interaction:**

| Scenario | Behavior |
|----------|----------|
| Smart Wait enabled and active | No exception — invoice is parked, waiting for GRN |
| Smart Wait enabled but expired | Exception triggered — "Missing GRN after X-day wait" |
| Smart Wait not enabled | Exception triggered immediately — "No Goods Receipt found" |

#### 3. Cost Objects

These conditions validate that required accounting dimensions have been assigned during Phase 3 (Coding & Allocation).

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Missing GL Account** | Is True | Boolean (post-coding check) | Invoice line has no GL account after coding rules ran |
| **Missing Cost Center** | Is True | Boolean (post-coding check) | Invoice line has no cost center assigned |
| **Missing Profit Center** | Is True | Boolean (post-coding check) | Invoice line has no profit center assigned |
| **Missing Project / WBS** | Is True | Boolean (post-coding check) | Invoice line has no project or WBS element |
| **Missing Tax Code** | Is True | Boolean (post-coding check) | Invoice line has no tax code assigned |

**Use Case — Catch Uncoded Lines:**
```
IF Missing GL Account = True
   OR Missing Cost Center = True
THEN Assign to Role: AP Manager
     (with message: "Invoice line requires manual coding — no matching rule applied")
```

#### 4. Process & Workflow

These conditions detect workflow-level issues.

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Approval Limit Exceeded** | Is True | Boolean (pre-calculated) | Invoice amount exceeds the highest DoA tier configured in Global Settings |

---

## THEN (Actions) Section

Exception rules support three action categories:

### Resolution Assignment

| Action | Description | Configuration |
|--------|-------------|---------------|
| **Assign to User** | Route exception to a specific named user | User selector (searchable) |
| **Assign to Role** | Route exception to a role-based queue | Role dropdown (see options below) |
| **Assign to Document Owner** | Route to a dynamic owner based on document relationships | Target role dropdown (see options below) |

**Role Options (Assign to Role):**

| Value | Label |
|-------|-------|
| ap_manager | AP Manager |
| ap_supervisor | AP Supervisor |
| ap_specialist | AP Specialist |
| controller | Controller |
| buyer | Buyer |
| procurement_manager | Procurement Manager |

**Document Owner Options (Assign to Document Owner):**

| Value | Label | Resolution Logic |
|-------|-------|------------------|
| po_requester | PO Requester | Person who created the Purchase Order |
| cost_center_owner | Cost Center Owner | Owner of the Cost Center on the invoice line |
| project_manager | Project Manager | Manager of the Project/WBS element |
| budget_owner | Budget Owner | Person responsible for the budget line |
| department_head | Department Head | Head of the department associated with the cost center |

### Automated Resolution

| Action | Description | Configuration |
|--------|-------------|---------------|
| **Auto-Accept (Force Match)** | Accept the variance and force-match the invoice | Reason Code / Audit Comment (Required) — logged in audit trail |
| **Auto-Reject** | Reject the invoice and notify the vendor | Vendor Rejection Reason (Required) — multiline textarea, auto-emailed to vendor |
| **Request Credit** | Request a credit note from the supplier | Credit configuration (see below) |

**Auto-Accept Configuration:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Reason Code | Dropdown | Yes | Market Price Increase, Contractual Adjustment, One-Time Approval, Volume Discount Adjustment |
| Audit Comment | Textarea | Yes | Free-text justification logged to audit trail |

**Auto-Reject Configuration:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Vendor Rejection Reason | Textarea | Yes | Reason sent to vendor via email |

**Request Credit Configuration:**

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| Credit Reason | Dropdown | Yes | — | Pricing Error, Quality Issue, Short Shipment, Billing Error, Duplicate Charge |
| Amount Type | Dropdown | Yes | Variance | Full (entire invoice), Variance (only the variance amount), Specific (custom amount) |
| Specific Amount | Currency input | If Amount Type = Specific | — | Custom credit amount |
| Response Deadline | Number (days) | Yes | 7 | Days vendor has to respond (3-14 range) |
| Message to Supplier | Textarea | No | — | Optional custom message included in credit request email |

### Status Flags

| Action | Description | Configuration |
|--------|-------------|---------------|
| **Place on Hold** | Place invoice in a hold queue pending investigation | Hold Type dropdown (see options below) |
| **Flag for Fraud Review** | Flag for fraud investigation team | No additional configuration |

**Hold Type Options:**

| Value | Label | Description |
|-------|-------|-------------|
| legal_hold | Legal Hold | Legal department review required |
| quality_hold | Quality Hold | Quality issue under investigation |
| variance_hold | Variance Hold | Variance under review |
| compliance_hold | Compliance Hold | Regulatory compliance check required |

---

## Sequential Filtering Rules

The rule builder enforces logical action combinations to prevent conflicting actions:

### Scenario A: Automated Resolution Selected

If **Auto-Accept** or **Auto-Reject** is selected:
- Allowed: Place on Hold, Flag for Fraud Review
- Disabled: Assign to User/Role/Document Owner (contradicts automation)
- Disabled: Request Credit (contradicts auto-accept/reject)

### Scenario B: Assignment Selected

If **Assign to User/Role/Document Owner** is selected:
- Allowed: Place on Hold, Flag for Fraud Review, Request Credit
- Disabled: Auto-Accept, Auto-Reject (contradicts manual assignment)

### Scenario C: Request Credit Selected

If **Request Credit** is selected:
- Allowed: Assign to User/Role/Document Owner, Place on Hold
- Disabled: Auto-Accept, Auto-Reject

---

## Condition Logic

### Combinators

| Combinator | Description |
|------------|-------------|
| **AND (Match ALL)** | All conditions in the group must be true |
| **OR (Match ANY)** | At least one condition must be true |

### Nested Groups

- Groups can be nested to create complex logic
- Each group has its own combinator
- Maximum nesting depth: 3 levels recommended

### Line-Level Evaluation

Exception conditions evaluate at the **line level** for variance checks. Each invoice line is independently checked:

```
Invoice with 3 lines:
  Line 1: Price Variance +15.6% → EXCEPTION triggered
  Line 2: Price Variance +4.2%  → Within tolerance, no exception
  Line 3: Price Variance +0.1%  → Within tolerance, no exception
```

---

## Operator Reference

### Variance Operators

| Operator | Label | Input Required |
|----------|-------|----------------|
| gt_percent | Greater Than (%) | Yes (percentage) |
| gt_amount | Greater Than ($) | Yes (currency) |
| between_percent | Between (%) | Yes (two percentages) |
| between_amount | Between ($) | Yes (two amounts) |

### Boolean Operators

| Operator | Label | Input Required |
|----------|-------|----------------|
| is_true | Is True | No |
| is_false | Is False | No |

### Standard Operators

| Operator | Label | Input Required |
|----------|-------|----------------|
| equals | Equals | Yes |
| not_equals | Does Not Equal | Yes |
| gt | Greater Than | Yes (numeric) |
| lt | Less Than | Yes (numeric) |
| in_list | Is In List | Yes (multi-select) |
| not_in_list | Is Not In List | Yes (multi-select) |

---

## Example Rule Configurations

### Example 1: Price Variance Over 5% — Route to Cost Center Owner

```
Name: "Price Variance Over 5% - Route for Approval"
Exception Type: Matching Discrepancy

IF: Price Variance > 5%
    AND Total Amount > $1,000
THEN:
    Assign to Document Owner: Cost Center Owner
FLOW: Continue
```

### Example 2: Auto-Accept Small Tax Variances

```
Name: "Auto-Accept Tax Rounding Differences"
Exception Type: Matching Discrepancy

IF: Tax Variance > $0.00
    AND Tax Variance < $2.00
THEN:
    Auto-Accept (Force Match)
    Reason Code: "Contractual Adjustment"
    Audit Comment: "Tax rounding difference under $2.00 — auto-accepted per policy"
FLOW: Continue
```

### Example 3: Missing Goods Receipt — Hold for Warehouse

```
Name: "Missing GRN - Hold for Investigation"
Exception Type: Receiving Issue

IF: Missing Goods Receipt = True
    AND Item Category = "Materials"
THEN:
    Place on Hold: Quality Hold
    Assign to Role: Buyer
FLOW: Continue
```

### Example 4: Request Credit for Price Overcharge

```
Name: "Request Credit for Price Overcharge >10%"
Exception Type: Matching Discrepancy

IF: Price Variance > 10%
    AND Price Variance ($) > $500
    AND Supplier Category Is Not In List ["Strategic"]
THEN:
    Request Credit
    Credit Reason: "Pricing Error"
    Amount Type: Variance
    Response Deadline: 7 days
    Message to Supplier: "Invoice pricing does not match PO. Please issue a credit note for the variance amount."
    Assign to Role: Procurement Manager
FLOW: Continue
```

### Example 5: Missing Cost Center After Coding

```
Name: "Uncoded Lines — Missing Cost Center"
Exception Type: Cost Object

IF: Missing Cost Center = True
    AND Missing GL Account = False (line was partially coded)
THEN:
    Assign to Role: AP Specialist
FLOW: Continue
```

### Example 6: Flag High-Value Unplanned Freight

```
Name: "Unplanned Freight Over $200"
Exception Type: Matching Discrepancy

IF: Unplanned Freight = True
    AND Unplanned Freight > $200
THEN:
    Assign to Document Owner: PO Requester
    Flag for Fraud Review
FLOW: Continue
```

### Example 7: Auto-Reject Quantity Over-Delivery Beyond Threshold

```
Name: "Auto-Reject Severe Quantity Over-Delivery"
Exception Type: Matching Discrepancy

IF: Quantity Variance > 25%
    AND Total Amount > $5,000
THEN:
    Auto-Reject
    Vendor Rejection Reason: "Invoice quantity exceeds PO quantity by more than 25%.
    Please resubmit with corrected quantities or contact purchasing."
FLOW: Continue
```

---

## UI Status Indicators

### Exception Severity Indicators

| Severity | Color | Icon | Trigger |
|----------|-------|------|---------|
| Critical | Red | XCircle | Variance > 2x tolerance or fraud flag |
| High | Orange | AlertTriangle | Variance > tolerance, high dollar impact |
| Medium | Amber | AlertTriangle | Variance > tolerance, moderate dollar impact |
| Low | Blue | Info | Missing optional fields, small variances |

### Exception Resolution Status

| Status | Color | Description |
|--------|-------|-------------|
| Open | Red | Exception created, awaiting action |
| In Review | Amber | Assigned to reviewer, under investigation |
| Resolved | Green | Exception resolved (accepted, rejected, or credit issued) |
| On Hold | Blue | Placed on hold pending external input |
| Escalated | Purple | Escalated to higher authority |

### Action Impact Alerts

| Action | Alert Color | Icon | Message |
|--------|-------------|------|---------|
| Auto-Accept (Force Match) | Green | CheckCircle | Variance will be auto-accepted and invoice will proceed to approval |
| Auto-Reject | Red | XCircle | Invoice will be rejected and vendor will be notified via email |
| Request Credit | Amber | Mail | Credit note request will be sent to supplier with a response deadline |
| Place on Hold | Blue | Pause | Invoice will be placed on hold until the selected hold type is resolved |
| Flag for Fraud Review | Red | Shield | Invoice will be flagged for fraud investigation team review |

---

## Flow Control

### Default Behavior

Exception rules default to **Continue Processing** — all exception checks execute to capture every discrepancy.

### Rationale

An invoice may have multiple issues (price variance on one line, missing cost center on another). All exception rules should run to create a complete picture of all issues before routing for resolution.

### Override

Users can change flow to **Stop Processing** to halt exception checking after the first match (uncommon — typically used for critical rules like fraud detection where immediate action is needed).

---

## Scope & Multi-Tenancy

### Scope Levels

| Scope | Icon | Description |
|-------|------|-------------|
| **Global** | Globe | Rule applies to all company codes |
| **Company Code** | Building | Rule applies to a specific company code |
| **Multi-Entity** | Layers | Rule applies to selected company codes |

### Scope Configuration

**Global Scope:**
- No additional configuration required
- Rule applies universally across all entities

**Company Code Scope:**

| Field | Type | Description |
|-------|------|-------------|
| Company Code | Entity dropdown | Select single company code |
| ERP System | Read-only | Associated ERP system |

**Multi-Entity (Specific) Scope:**

| Field | Type | Description |
|-------|------|-------------|
| Scope Type | Radio buttons | Global or Specific |
| Company Codes | Multi-select checkboxes | Available when "Specific" is selected |
| ERP Systems | Multi-select checkboxes | Filter by ERP system (SAP, Oracle, NetSuite, Dynamics) |
| Apply Uniformly | Toggle | Same rule logic for all selected entities |

### Inheritance Model

```
Global Rules (base)
    └── Company Code Rules (override/extend)
         └── Invoice-Specific Rules (runtime)
```

- Company code rules execute **after** global rules
- Can override global exception thresholds for specific entities (e.g., tighter variance tolerance for high-risk entities)
- **Inherited** badge shown when viewing from a company code context

### Multi-Entity Warning

When scope includes multiple entities, conditions referencing entity-specific data display a warning:

> "This condition may behave differently across company codes. Consider using entity-specific values or global identifiers."

---

## Processing Modes

Each exception rule can operate in one of three processing modes:

| Mode | Description | Use Case |
|------|-------------|----------|
| **Rule-based** | Traditional if-then logic — thresholds and conditions evaluated exactly as defined | Standard exception handling with predictable thresholds |
| **AI-assisted** | AI analyzes variances and suggests resolution actions, human confirms | Learning phase, complex variances, pattern recognition |
| **Agentic AI** | AI agent autonomously resolves exceptions within guardrails | High-volume exception handling where resolution patterns are well-established |

### Rule-based Mode

- Thresholds and conditions evaluated deterministically
- Full audit trail of exception creation
- Best for: Compliance-critical thresholds, auditor-visible logic

### AI-assisted Mode

- AI analyzes variance context (supplier history, market prices, seasonal patterns) and suggests resolution
- Human reviews and approves AI suggestion
- Learns from human resolution decisions over time

### Agentic AI Mode

- AI agent resolves exceptions autonomously (e.g., auto-accepts small variances from trusted suppliers)
- Operates within guardrails (max decision amount, required confidence level)
- Escalates uncertain cases to the "Needs Guidance" queue in the Agent Cockpit

---

## Create/Edit Rule Dialog

The rule creation dialog follows the standard structure:

1. **Rule Details** (always visible) — Name, Description, Rule Type, Processing Mode, Priority, Flow Control
2. **Scope** (expandable) — Global, Company Code, or Multi-Entity
3. **Conditions** (expandable) — Smart Condition Library with variance-specific categories
4. **Actions** (expandable) — Resolution Assignment, Automated Resolution, or Status Flags
5. **Test & Validate** (expandable) — Test against sample invoices, preview which exceptions would be created, impact analysis

### AI Generation Option

Toggle: **Use AI to generate rule conditions**

When enabled:
- Text input for natural language description (e.g., "Flag any price variance over 5% on invoices above $1,000")
- AI suggests conditions and thresholds
- Rule marked with AI badge (sparkles icon)

### Validation

The dialog validates:
- Required fields are populated
- Threshold values are within valid ranges
- Actions are compatible (no conflicting auto-accept + manual assignment)
- Rule name is unique within scope
- Scope permissions are met

---

## Exception Resolution in the Agent Cockpit

Exceptions created by Phase 4 rules appear in the Agent Cockpit's resolution center:

| Destination | Condition |
|-------------|-----------|
| **Needs Guidance** (Left Column) | Individual exceptions requiring human decision |
| **Pattern Resolutions** (Right Column) | Multiple exceptions with the same root cause, grouped for batch resolution |

The AI agent analyzes exception patterns and may suggest resolutions based on historical decisions, but all actions route through the HITL (Human-in-the-Loop) workflow.

---

## Integration Notes

- Exception rules run in **Phase 4** after Matching (Phase 2) and Coding (Phase 3) have completed
- Static validation checks (Missing PO, Duplicate Detection, Supplier Not Found) belong in Phase 1 (Data Quality), not Phase 4
- Missing Goods Receipt is the one receiving-related check that stays in Phase 4 (because it relates to matching workflows and Smart Wait)
- Auto-Accept actions create audit trail entries that are visible to auditors
- Auto-Reject actions trigger email notifications to the vendor contact on file
- Request Credit actions create a credit request workflow with deadline tracking
- Exception records created by these rules appear in the Resolution Center (Agent Cockpit)
- The Agent Cockpit groups related exceptions into "Pattern Resolutions" for batch processing
- Hold types align with the Block Reason options in Phase 1 Data Quality rules for consistency
- Fraud flags are visible in a dedicated Fraud Review queue accessible to compliance roles

---

*Last Updated: February 2026*
*Version: 2.0*
