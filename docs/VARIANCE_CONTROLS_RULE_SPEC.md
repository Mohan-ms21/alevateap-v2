# Variance & Controls Rule Builder — Complete Field & Option Reference

> **Version:** 4.0  
> **Last Updated:** March 10, 2026  
> **Phase:** 4 — Variance & Controls (Exception)  
> **Source of Truth:** `client/src/pages/BusinessRules.tsx`

---

## Overview

The Variance & Controls Rule Builder (Phase 4: Exception in the 6-phase invoice processing pipeline) creates exceptions for runtime discrepancies discovered during the Matching (Phase 2) and Coding (Phase 3) phases. These rules detect issues that can only be identified after matching and coding have completed — such as price variances, missing goods receipts, or incomplete cost object assignments.

**Important:** Static validation checks (Missing PO, Supplier Not Found, Duplicate Detection, etc.) belong in Data Quality rules (Phase 1) for earlier detection. Phase 4 focuses exclusively on **runtime discrepancies** that emerge post-processing.

**Default Flow Control:** Continue (Run All) — all exception checks execute to capture every discrepancy on a single invoice.

---

## TypeScript Interfaces

```typescript
type ExceptionConditionCategory =
  | "context_fields"
  | "matching_discrepancies"
  | "receiving_issues"
  | "cost_objects"
  | "process_workflow";

interface ExceptionConditionDef extends Omit<SmartConditionDef, 'category'> {
  category: ExceptionConditionCategory;
}

// Each category entry rendered in the UI
const exceptionConditionCategories = [
  {
    key: "context_fields",
    label: "Context Fields",
    tooltip: "Combine Context fields with Variances to create specific routing rules (e.g., 'If Price Variance > 10% AND Cost Center = IT')."
  },
  { key: "matching_discrepancies", label: "Matching Discrepancies" },
  { key: "receiving_issues",      label: "Receiving Issues" },
  { key: "cost_objects",          label: "Cost Objects" },
  { key: "process_workflow",      label: "Process & Workflow" }
];
```

---

## IF (Conditions) Section — `exceptionConditionLibrary`

### Category 1: Context Fields

Tooltip displayed in the UI: _"Combine Context fields with Variances to create specific routing rules (e.g., 'If Price Variance > 10% AND Cost Center = IT')."_

| Field | `value` | `inputType` | Operators | Dropdown Options | `preCalculated` |
|-------|---------|-------------|-----------|-----------------|-----------------|
| **Total Amount** | `total_amount` | `threshold` | `gt` (> Greater Than), `lt` (< Less Than), `gte` (>= Greater or Equal), `lte` (<= Less or Equal), `between` (Between) | — | — |
| **Supplier Name** | `supplier_name` | `text` | `equals` (Equals), `not_equals` (Does Not Equal), `contains` (Contains), `in_list` (Is In List), `not_in_list` (Is Not In List) | — | — |
| **Supplier Category** | `supplier_category` | `dropdown` | `equals` (Equals), `not_equals` (Does Not Equal), `in_list` (Is In List) | strategic, preferred, standard, one_time, high_risk | — |
| **Cost Center** | `cost_center` | `text` | `equals` (Equals), `not_equals` (Does Not Equal), `starts_with` (Starts With), `in_list` (Is In List) | — | — |
| **GL Account** | `gl_account` | `text` | `equals` (Equals), `not_equals` (Does Not Equal), `starts_with` (Starts With), `in_list` (Is In List) | — | — |

### Category 2: Matching Discrepancies

| Field | `value` | `inputType` | Operators | `preCalculated` |
|-------|---------|-------------|-----------|-----------------|
| **Price Variance** | `price_variance` | `threshold` | `gt_amount` (> Amount ($)), `gt_percent` (> Percentage (%)) | `true` |
| **Quantity Variance** | `quantity_variance` | `threshold` | `gt_amount` (> Amount ($)), `gt_percent` (> Percentage (%)) | `true` |
| **Tax Variance** | `tax_mismatch` | `threshold` | `gt_amount` (> Amount ($)), `gt_percent` (> Percentage (%)) | `true` |
| **Unplanned Freight** | `unplanned_freight` | `boolean` | — (Is True) | `true` |
| **Missing PO Reference** | `missing_po_reference` | `boolean` | — (Is True) | `true` |

### Category 3: Receiving Issues

| Field | `value` | `inputType` | `preCalculated` |
|-------|---------|-------------|-----------------|
| **Missing Goods Receipt** | `missing_grn` | `boolean` | `true` |
| **Unexpected Line** | `unexpected_line` | `boolean` | `true` |

### Category 4: Cost Objects

| Field | `value` | `inputType` | `preCalculated` |
|-------|---------|-------------|-----------------|
| **Missing GL Account** | `missing_gl_account` | `boolean` | `true` |
| **Missing Cost Center** | `missing_cost_center` | `boolean` | `true` |
| **Missing Profit Center** | `missing_profit_center` | `boolean` | `true` |
| **Missing Project/WBS** | `missing_project_wbs` | `boolean` | `true` |
| **Missing Tax Code** | `missing_tax_code` | `boolean` | `true` |

### Category 5: Process & Workflow

| Field | `value` | `inputType` | `preCalculated` |
|-------|---------|-------------|-----------------|
| **Approval Limit Exceeded** | `approval_limit_exceeded` | `boolean` | `true` |

---

## THEN (Actions) Section — `actionOptions.exception`

Actions are organized into three visual groups in the Select dropdown, separated by `<Separator />` dividers:

### Resolution Assignment (`category: "assignment"`)

| Action | `value` | `requiresInput` | Description |
|--------|---------|-----------------|-------------|
| **Assign to User** | `assign_to_user` | `user` | Select a named user from a dropdown |
| **Assign to Role** | `assign_to_role` | `role` | Select a role from `roleOptions` |
| **Assign to Document Owner** | `assign_to_document_owner` | `document_owner` | Select a dynamic owner from `documentOwnerTargetRoles` |

### Automated Resolution (`category: "resolution"`)

| Action | `value` | `requiresInput` | `warning` | Description |
|--------|---------|-----------------|-----------|-------------|
| **Auto-Accept (Force Match)** | `auto_accept_force` | `audit_comment` | `true` | Accept variance and force-match; requires audit comment |
| **Auto-Reject** | `auto_reject` | `rejection_reason` | — | Reject invoice; requires rejection reason text |
| **Request Credit** | `request_credit` | `credit_request` | — | Request credit note from supplier; full credit config form |

### Status Flags (`category: "status"`)

| Action | `value` | `requiresInput` | Description |
|--------|---------|-----------------|-------------|
| **Place on Hold** | `place_on_hold` | `hold` | Select hold type from `holdTypeOptions` |
| **Flag for Review** | `flag_fraud` | `role` | Assign reviewer role + sub-status configuration |

---

## Action Configuration Details

### Role Options (for `assign_to_role`) — `roleOptions`

| Value | Label |
|-------|-------|
| `ap_manager` | AP Manager |
| `ap_clerk` | AP Clerk |
| `controller` | Controller |
| `cfo` | CFO |
| `buyer` | Buyer |
| `procurement_manager` | Procurement Manager |

### User Options (for `assign_to_user`) — `userOptions`

| Value | Label |
|-------|-------|
| `john_doe` | John Doe |
| `jane_smith` | Jane Smith |
| `mike_johnson` | Mike Johnson |
| `sarah_williams` | Sarah Williams |

### Document Owner Target Roles (for `assign_to_document_owner`) — `documentOwnerTargetRoles`

| Value | Label | Description |
|-------|-------|-------------|
| `po_requester` | PO Requester | Best for Price Variances |
| `buyer` | Buyer | Contract negotiator |
| `cost_center_manager` | Cost Center Manager | Budget owner |

### Hold Type Options (for `place_on_hold`) — `holdTypeOptions`

| Value | Label |
|-------|-------|
| `awaiting_credit_note` | Awaiting Credit Note |
| `disputed` | Disputed |
| `payment_block` | Payment Block |
| `vendor_investigation` | Vendor Investigation |
| `internal_inquiry` | Internal Inquiry |
| `legal_hold` | Legal Hold |
| `quality_hold` | Quality Hold |
| `variance_hold` | Variance Hold |
| `compliance_hold` | Compliance Hold |

### Auto-Accept (Force Match) Configuration

| Field | Type | Required | data-testid |
|-------|------|----------|-------------|
| Reason Code / Audit Comment | Text input | Yes (border turns destructive when empty) | `input-audit-comment-{actionId}` |

Warning banner displayed: _"Warning: This bypasses all validation checks"_

### Auto-Reject Configuration

| Field | Type | Required | data-testid |
|-------|------|----------|-------------|
| Vendor Rejection Reason | Textarea (min 80px height) | Yes (border turns destructive when empty) | `textarea-rejection-reason-{actionId}` |

Helper text: _"This message will be auto-emailed to the vendor explaining why the invoice was rejected."_

### Request Credit Configuration — `credit_request`

| Field | Type | Options / Source | Default | data-testid |
|-------|------|-----------------|---------|-------------|
| Credit Reason | Dropdown | `creditReasonOptions` (see below) | — | `select-credit-reason-{actionId}` |
| Amount Type | Dropdown | `creditAmountTypeOptions` (see below) | `variance_amount` | `select-credit-amount-type-{actionId}` |
| Specific Amount | Currency input (shown when Amount Type = `specific_amount`) | — | — | `input-credit-amount-{actionId}` |
| Response Deadline | Dropdown | `responseDeadlineOptions` (see below) | `5` | `select-credit-deadline-{actionId}` |
| Message to Supplier | Textarea (optional) | — | — | `textarea-credit-message-{actionId}` |

**Credit Reason Options — `creditReasonOptions`:**

| Value | Label |
|-------|-------|
| `price_variance` | Price Variance |
| `quantity_variance` | Quantity Discrepancy |
| `damaged_goods` | Damaged Goods |
| `wrong_item` | Wrong Item Received |
| `duplicate_invoice` | Duplicate Invoice |
| `service_not_rendered` | Service Not Rendered |
| `billing_error` | Billing Error |
| `other` | Other (Specify in Message) |

**Credit Amount Type Options — `creditAmountTypeOptions`:**

| Value | Label |
|-------|-------|
| `full_invoice` | Full Invoice Amount |
| `variance_amount` | Variance Amount Only |
| `specific_amount` | Specific Amount |

**Response Deadline Options — `responseDeadlineOptions`:**

| Value | Label |
|-------|-------|
| `3` | 3 Business Days |
| `5` | 5 Business Days |
| `7` | 7 Business Days |
| `10` | 10 Business Days |
| `14` | 14 Business Days |

### Flag for Review (`flag_fraud`) Configuration

This action has two input sections:

**Input A: Assign Review To** (role selector)

| Value | Label |
|-------|-------|
| `ap_manager` | AP Manager |
| `admin` | Admin |
| `approver` | Approver |
| `ap_specialist` | AP Specialist |
| `controller` | Controller |
| `buyer` | Buyer |

data-testid: `select-fraud-review-role-{actionId}`

**Input B: Exception Reason / Sub-Status**

The sub-status mode is determined by the condition complexity. If the rule has multiple non-context-field conditions or nested groups, the "Auto-Detect" option is disabled and "Custom Override" is forced.

Context field values excluded from complexity check: `total_amount`, `supplier_name`, `supplier_category`, `cost_center`, `gl_account`.

| Mode | Label | Description | data-testid |
|------|-------|-------------|-------------|
| `auto` | Auto-Detect (System Default) | System sets status based on the trigger (e.g., 'Price Variance' or 'Missing GR') | `radio-substatus-auto-{actionId}` |
| `custom` | Custom Override | Force a specific status. Use this when combining multiple conditions (e.g., 'Vendor Meltdown') | `radio-substatus-custom-{actionId}` |

**Custom Sub-Status Dropdown Options** (shown when mode = `custom`):

| Value | Label |
|-------|-------|
| `price_variance` | Price Variance |
| `quantity_variance` | Quantity Variance |
| `tax_variance` | Tax Variance |
| `missing_cost_objects` | Missing Cost Objects |
| `missing_gr` | Missing GR |
| `vendor_investigation` | Vendor Investigation |
| `complex_exception` | Complex Exception |
| `suspected_fraud` | Suspected Fraud |

data-testid: `select-custom-substatus-{actionId}`

Status Impact Alert: _"Invoice will be moved to 'Needs Review'. It will be routed to the Resolution Center."_

### Place on Hold — Status Impact

When Place on Hold is selected, a status impact alert is shown:

_"Status Impact: Invoice will be moved to 'On Hold'. No further processing or payment will occur."_

---

## Auto-Reassign after Timeout (SLA Configuration)

Available for all exception actions, below the action list:

| Field | Type | Default | data-testid |
|-------|------|---------|-------------|
| SLA Enabled | Switch toggle | Off | `switch-sla-enabled` |
| Days until reassign | Number input (1-30) | 3 | `input-sla-days` |
| SLA Action | Dropdown: `escalate` / `reassign` | `reassign` | `select-sla-action` |
| Escalation Role | Dropdown (role options) | `ap_manager` | `select-sla-role` |

---

## Condition Logic

### Combinators

| Combinator | Description |
|------------|-------------|
| **AND (Match ALL)** | All conditions in the group must be true |
| **OR (Match ANY)** | At least one condition must be true |

### Nested Groups

Groups can be nested to create complex logic. Each group has its own combinator.

---

## Operator Reference

### Threshold Operators (Matching Discrepancies)

| Operator | Label | Input Required |
|----------|-------|----------------|
| `gt_amount` | > Amount ($) | Yes (currency) |
| `gt_percent` | > Percentage (%) | Yes (percentage) |

### Context Field — Total Amount Operators

| Operator | Label | Input Required |
|----------|-------|----------------|
| `gt` | > Greater Than | Yes (numeric) |
| `lt` | < Less Than | Yes (numeric) |
| `gte` | >= Greater or Equal | Yes (numeric) |
| `lte` | <= Less or Equal | Yes (numeric) |
| `between` | Between | Yes (two numeric values) |

### Text / Dropdown Operators

| Operator | Label | Input Required |
|----------|-------|----------------|
| `equals` | Equals | Yes |
| `not_equals` | Does Not Equal | Yes |
| `contains` | Contains | Yes |
| `starts_with` | Starts With | Yes |
| `in_list` | Is In List | Yes (multi-select) |
| `not_in_list` | Is Not In List | Yes (multi-select) |

### Boolean Fields

Boolean / pre-calculated fields have no operator selector — they evaluate as `Is True`.

---

## data-testid Reference

| Element | data-testid Pattern |
|---------|-------------------|
| Phase 4 tab | `tab-exception` |
| Exception info banner | `banner-exception-info` |
| Condition category header | `exception-category-{categoryKey}` |
| Action selector | `select-action-{actionId}` |
| Role selector (assign_to_role) | `select-action-role-{actionId}` |
| User selector (assign_to_user) | `select-action-user-{actionId}` |
| Document owner selector | `select-action-document-owner-{actionId}` |
| Hold type selector | `select-action-hold-{actionId}` |
| Audit comment input | `input-audit-comment-{actionId}` |
| Rejection reason textarea | `textarea-rejection-reason-{actionId}` |
| Credit reason selector | `select-credit-reason-{actionId}` |
| Credit amount type selector | `select-credit-amount-type-{actionId}` |
| Credit specific amount input | `input-credit-amount-{actionId}` |
| Credit deadline selector | `select-credit-deadline-{actionId}` |
| Credit message textarea | `textarea-credit-message-{actionId}` |
| Flag for Review role selector | `select-fraud-review-role-{actionId}` |
| Sub-status auto radio | `radio-substatus-auto-{actionId}` |
| Sub-status custom radio | `radio-substatus-custom-{actionId}` |
| Custom sub-status dropdown | `select-custom-substatus-{actionId}` |
| Flag for Review reviewer selector | `select-flag-reviewer-{actionId}` |
| Flag for Review user search input | `input-flag-user-search-{actionId}` |
| Flag for Review user suggestion | `option-flag-user-{index}` |
| Remove action button | `button-remove-action-{actionId}` |
| SLA enabled switch | `switch-sla-enabled` |
| SLA days input | `input-sla-days` |
| SLA action selector | `select-sla-action` |

---

## Flow Control

### Default Behavior

Exception rules default to **Continue Processing** — all exception checks execute to capture every discrepancy.

### Rationale

An invoice may have multiple issues (price variance on one line, missing cost center on another). All exception rules should run to create a complete picture of all issues before routing for resolution.

### Override

Users can change flow to **Stop Processing** to halt exception checking after the first match (uncommon — typically used for critical rules like fraud detection where immediate action is needed).

---

## Example Rule Configurations

### Example 1: Price Variance Over 5% — Route to Cost Center Owner

```
Name: "Price Variance Over 5% - Route for Approval"

IF: Price Variance > 5% (gt_percent)
    AND Total Amount > $1,000 (gt)
THEN:
    Assign to Document Owner: Cost Center Manager
FLOW: Continue
```

### Example 2: Auto-Accept Small Tax Variances

```
Name: "Auto-Accept Tax Rounding Differences"

IF: Tax Variance > $0.00 (gt_amount)
    AND Tax Variance < $2.00
THEN:
    Auto-Accept (Force Match)
    Audit Comment: "Tax rounding difference under $2.00 — auto-accepted per policy"
FLOW: Continue
```

### Example 3: Missing Goods Receipt — Hold for Investigation

```
Name: "Missing GRN - Hold for Investigation"

IF: Missing Goods Receipt = True
THEN:
    Place on Hold: quality_hold
    Assign to Role: buyer
FLOW: Continue
```

### Example 4: Request Credit for Price Overcharge

```
Name: "Request Credit for Price Overcharge >10%"

IF: Price Variance > 10% (gt_percent)
    AND Supplier Category not_equals "strategic"
THEN:
    Request Credit
      Credit Reason: price_variance
      Amount Type: variance_amount
      Response Deadline: 7 Business Days
      Message: "Invoice pricing does not match PO. Please issue a credit note."
    Assign to Role: procurement_manager
FLOW: Continue
```

### Example 5: Missing Cost Center After Coding

```
Name: "Uncoded Lines — Missing Cost Center"

IF: Missing Cost Center = True
THEN:
    Assign to Role: ap_clerk
FLOW: Continue
```

### Example 6: Flag for Review with Custom Sub-Status

```
Name: "Complex Vendor Investigation"

IF: Price Variance > 15% (gt_percent)
    AND Quantity Variance > 10% (gt_percent)
THEN:
    Flag for Review
      Assign Review To: ap_manager
      Sub-Status Mode: custom
      Custom Sub-Status: vendor_investigation
FLOW: Continue
```

---

## Scope & Multi-Tenancy

### Scope Levels

| Scope | Description |
|-------|-------------|
| **Global** | Rule applies to all company codes |
| **Specific** | Rule applies to selected company codes |

### Available Company Entities — `companyEntityOptions`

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

### ID-Based Condition Warning

When scope includes multiple entities, conditions referencing entity-specific data display a warning. ID-based fields that trigger this warning: `vendor_id`, `supplier_id`, `gl_account`, `cost_center`, `project_code`, `po_number`, `contract_id`, `material_number`, `asset_number`.

---

## Processing Modes

Each exception rule can operate in one of three processing modes:

| Mode | Description |
|------|-------------|
| **Rule-based** | Traditional if-then logic — thresholds and conditions evaluated deterministically |
| **AI-assisted** | AI analyzes variances and suggests resolution actions, human confirms |
| **Agentic AI** | AI agent autonomously resolves exceptions within guardrails |

---

## Integration Notes

- Exception rules run in **Phase 4** after Matching (Phase 2) and Coding (Phase 3) have completed
- Static validation checks (Missing PO, Duplicate Detection, Supplier Not Found) belong in Phase 1 (Data Quality), not Phase 4
- Missing Goods Receipt is the one receiving-related check that stays in Phase 4 (because it relates to matching workflows and Smart Wait)
- Auto-Accept actions create audit trail entries that are visible to auditors
- All boolean/pre-calculated fields are evaluated at runtime by the system before the rule engine runs
