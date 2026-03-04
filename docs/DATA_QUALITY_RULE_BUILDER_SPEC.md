# Data Quality Rule Builder - Functional Specification

> **Version:** 3.0
> **Last Updated:** March 2026
> **Phase:** 1 of 6 (Validate Input)
> **Default Flow Control:** Continue (Run All)

---

## Overview

The Data Quality Rule Builder (Phase 1 in the 6-phase invoice processing pipeline) validates incoming invoice data for format correctness, logical consistency, and compliance before any matching or coding occurs. Rules created here catch issues at the earliest possible stage.

Data Quality rules focus on advanced logic checks (date comparisons, regex validation, cross-field requirements, financial integrity). Simple mandatory field checks belong in **Field Settings**, not here.

---

## Rule Configuration Structure

### Basic Information

| Field | Type | Description |
|-------|------|-------------|
| Rule Name | Text | Descriptive name for the rule |
| Description | Text (optional) | Detailed explanation of what the rule validates |
| Priority | Number | Execution order (1-100, lower = runs first) |
| Active | Toggle | Whether the rule is currently enforced |

### Specialized Settings (`DataQualitySettings`)

| Setting | Options | Default | Description |
|---------|---------|---------|-------------|
| **Validation Strictness** | `block`, `warn` | `block` | Block = stops processing; Warn = allows continuation with note |
| **Create Exception** | `true`, `false` | `true` | Whether to create an exception record when rule triggers |

### Flow Control

| Setting | Description |
|---------|-------------|
| **stopProcessing** | `false` (Continue / Run All) by default. When `true`, stops execution after this rule matches (Stop / First Match). |

---

## TypeScript Interfaces

```typescript
type ValidationConditionCategory =
  | "date_fields"
  | "format_id_fields"
  | "financial_fields"
  | "context_fields"
  | "po_reference_checks"
  | "vendor_compliance"
  | "data_integrity";

interface ValidationConditionDef extends Omit<SmartConditionDef, 'category'> {
  category: ValidationConditionCategory;
  showRegexInput?: boolean;
}

interface ValidationConditionCategory {
  key: ValidationConditionCategory;
  label: string;
  icon: string;
}

interface DataQualitySettings {
  validationStrictness: "block" | "warn";
  createException: boolean;
}
```

---

## IF (Conditions) Section

### Condition Categories

The Data Quality rule builder organizes conditions into 7 categories:

| # | Category Key | Label | Icon |
|---|-------------|-------|------|
| 1 | `date_fields` | Date Fields | calendar |
| 2 | `format_id_fields` | Format & ID Fields | regex |
| 3 | `financial_fields` | Financial Fields | calculator |
| 4 | `context_fields` | Context Fields | globe |
| 5 | `po_reference_checks` | PO & Reference Checks | file-text |
| 6 | `vendor_compliance` | Vendor & Compliance | shield |
| 7 | `data_integrity` | Data Integrity | alert-triangle |

---

### Category 1: Date Fields

| Field Value | Label | Description | Input Type | Operators | Default Operator |
|-------------|-------|-------------|------------|-----------|------------------|
| `invoice_date` | Invoice Date | Check date-based validation rules for Invoice Date | `validation` | `is_older_than_days`, `is_in_future`, `is_before_field`, `is_after_field` | `is_older_than_days` |
| `due_date` | Due Date | Check date-based validation rules for Due Date | `validation` | `is_older_than_days`, `is_in_future`, `is_before_field`, `is_after_field` | `is_older_than_days` |
| `received_date` | Received Date | Check date-based validation rules for Received Date | `validation` | `is_older_than_days`, `is_in_future`, `is_before_field`, `is_after_field` | `is_before_field` |

**Operator Details:**

| Operator Value | Label | Input Required |
|----------------|-------|----------------|
| `is_older_than_days` | Is Older Than (Days) | Yes (days numeric input) |
| `is_in_future` | Is In Future | No |
| `is_before_field` | Is Before (Field) | Yes (field selector dropdown) |
| `is_after_field` | Is After (Field) | Yes (field selector dropdown) |

**Conditional Field Population:**
- When operator = `is_older_than_days`: Shows numeric input for days
- When operator = `is_in_future`: No value input needed
- When operator = `is_before_field` / `is_after_field`: Shows field selector dropdown

---

### Category 2: Format & ID Fields

All fields in this category have `showRegexInput: true` and `inputType: "validation"`.

| Field Value | Label | Description | Operators | Default Operator |
|-------------|-------|-------------|-----------|------------------|
| `po_number` | PO Number | Validate PO Number format using pattern matching or regex | `is_empty`, `is_not_empty`, `matches_regex`, `not_matches_regex`, `contains`, `not_contains` | `is_empty` |
| `supplier_tax_id` | Supplier Tax ID | Validate Supplier Tax ID format (VAT, EIN, etc.) using regex | `is_empty`, `is_not_empty`, `matches_regex`, `not_matches_regex`, `contains`, `not_contains` | `matches_regex` |
| `invoice_number` | Invoice Number | Validate Invoice Number format using pattern matching or regex | `is_empty`, `is_not_empty`, `matches_regex`, `not_matches_regex`, `contains`, `not_contains` | `matches_regex` |
| `contract_id` | Contract ID | Validate Contract ID format using pattern matching or regex | `is_empty`, `is_not_empty`, `matches_regex`, `not_matches_regex`, `contains`, `not_contains` | `is_empty` |
| `project_code` | Project Code | Validate Project Code / WBS element format | `is_empty`, `is_not_empty`, `matches_regex`, `not_matches_regex`, `contains`, `not_contains` | `is_empty` |
| `delivery_note` | Delivery Note | Validate Delivery Note / Goods Receipt reference | `is_empty`, `is_not_empty`, `matches_regex`, `not_matches_regex`, `contains`, `not_contains` | `is_empty` |
| `iban` | IBAN | Validate IBAN format using country-specific regex patterns | `matches_regex`, `not_matches_regex`, `contains`, `not_contains` | `matches_regex` |

**Operator Details:**

| Operator Value | Label | Input Required |
|----------------|-------|----------------|
| `is_empty` | Is Empty | No |
| `is_not_empty` | Is Not Empty | No |
| `matches_regex` | Matches Regex Pattern | Yes (regex pattern) |
| `not_matches_regex` | Does Not Match Regex Pattern | Yes (regex pattern) |
| `contains` | Contains | Yes (text) |
| `not_contains` | Does Not Contain | Yes (text) |

**Conditional Field Population:**
- When operator = `is_empty` / `is_not_empty`: No value input needed
- When regex operator selected: Shows regex pattern input field with helper text

**Note:** IBAN does **not** have `is_empty` / `is_not_empty` operators (only regex and contains operators).

---

### Category 3: Financial Fields

| Field Value | Label | Description | Input Type | Operators | Default Operator |
|-------------|-------|-------------|------------|-----------|------------------|
| `total_amount` | Total Amount | Validate total amount calculations and integrity | `validation` | `not_equals_sum_of_lines`, `exceeds_percent_of_net`, `is_negative` | `not_equals_sum_of_lines` |
| `tax_amount_ocr` | Tax Amount | Validate tax amount calculations and percentages | `validation` | `not_equals_sum_of_lines`, `exceeds_percent_of_net`, `is_negative` | `exceeds_percent_of_net` |
| `line_item_count` | Line Item Count | Validate number of line items on the invoice | `validation` | `gt`, `lt`, `equals`, `is_zero`, `gt_po_lines`, `lt_po_lines`, `not_equals_po_lines` | `is_zero` |

**Operator Details:**

| Operator Value | Label | Input Required |
|----------------|-------|----------------|
| `not_equals_sum_of_lines` | Does Not Equal Sum of Lines | No |
| `exceeds_percent_of_net` | Exceeds % of Net Amount | Yes (percentage) |
| `is_negative` | Is Negative | No |
| `is_zero` | Is Zero | No |
| `gt` | Greater Than | Yes (numeric) |
| `lt` | Less Than | Yes (numeric) |
| `equals` | Equals | Yes (numeric) |
| `gt_po_lines` | Greater Than PO Line Items | No |
| `lt_po_lines` | Less Than PO Line Items | No |
| `not_equals_po_lines` | Does Not Match PO Line Items | No |

---

### Category 4: Context Fields

| Field Value | Label | Description | Input Type | Operators | Dropdown Options | Default Operator |
|-------------|-------|-------------|------------|-----------|------------------|------------------|
| `supplier_country` | Supplier Country | Supplier's country of origin | `validation` | `equals`, `not_equals`, `in_list`, `not_in_list` | -- | `equals` |
| `ship_to_country` | Ship-To Country | Destination country for goods/services | `validation` | `equals`, `not_equals`, `in_list`, `not_in_list` | -- | `equals` |
| `erp_system` | ERP System | Target ERP system for this invoice | `validation` | `equals`, `not_equals` | -- | `equals` |
| `source` | Source | How the invoice was received | `validation` | `equals`, `not_equals`, `is_empty`, `is_not_empty` | Email, Scan, API, Manual Entry, EDI | `equals` |
| `invoice_type` | Invoice Type | Type of invoice document | `validation` | `equals`, `not_equals`, `in_list`, `not_in_list` | Standard Invoice, Credit Note, Downpayment Invoice, Recurring Invoice | `equals` |
| `line_type` | Line Type | Type of invoice line item | `validation` | `equals`, `not_equals`, `in_list`, `not_in_list` | Item, Service, Tax, Freight, Discount, Credit | `equals` |
| `supplier_name` | Supplier Name | Supplier/Vendor name for allow-listing and exclusion rules | `supplier_lookup` | `equals`, `not_equals`, `contains`, `not_contains`, `in_list`, `not_in_list` | -- | `in_list` |
| `supplier_number` | Supplier Number | Supplier/Vendor ID for allow-listing and exclusion rules | `text` | `equals`, `not_equals`, `contains`, `not_contains`, `in_list`, `not_in_list` | -- | `equals` |

**Source (`source`) Dropdown Options:**

| Value | Label |
|-------|-------|
| `Email` | Email |
| `Scan` | Scan |
| `API` | API |
| `Manual` | Manual Entry |
| `EDI` | EDI |

**Invoice Type (`invoice_type`) Dropdown Options:**

| Value | Label |
|-------|-------|
| `Standard Invoice` | Standard Invoice |
| `Credit Note` | Credit Note |
| `Downpayment Invoice` | Downpayment Invoice |
| `Recurring Invoice` | Recurring Invoice |

**Line Type (`line_type`) Dropdown Options:**

| Value | Label |
|-------|-------|
| `Item` | Item |
| `Service` | Service |
| `Tax` | Tax |
| `Freight` | Freight |
| `Discount` | Discount |
| `Credit` | Credit |

**Notes:**
- `supplier_name` uses `inputType: "supplier_lookup"` (async search/lookup for vendor search)
- `supplier_number` uses `inputType: "text"` (standard text input)
- `supplier_name` and `supplier_number` with `in_list` / `not_in_list` operators enable allow-listing and exclusion workflows

---

### Category 5: PO & Reference Checks

All fields in this category are **pre-calculated boolean** fields (`inputType: "boolean"`, `preCalculated: true`). No operator selection required.

| Field Value | Label | Description |
|-------------|-------|-------------|
| `missing_po_validation` | Missing PO Number | Invoice arrived without a PO reference |
| `po_invalid_closed_validation` | PO Invalid / Closed | Referenced PO is closed, cancelled, or invalid |

---

### Category 6: Vendor & Compliance

| Field Value | Label | Description | Input Type | Pre-Calculated | Operators | Default Operator |
|-------------|-------|-------------|------------|----------------|-----------|------------------|
| `supplier_age_days` | Supplier Age (Days) | Number of days since supplier was added to master data (for new vendor risk checks) | `validation` | No | `lt`, `lte`, `gt`, `equals` | `lt` |
| `vendor_not_found_validation` | Supplier Not Found | Invoice supplier doesn't match any master data record | `boolean` | Yes | -- | -- |
| `vendor_blocked_validation` | Supplier Blocked | Supplier is blocked for payment or purchasing | `boolean` | Yes | -- | -- |
| `bank_details_changed_validation` | Bank Details Changed | Invoice bank details differ from master data | `boolean` | Yes | -- | -- |
| `contract_expired_validation` | Contract Expired | Referenced contract has expired | `boolean` | Yes | -- | -- |

**Supplier Age (Days) Operator Details:**

| Operator Value | Label | Input Required |
|----------------|-------|----------------|
| `lt` | Less Than | Yes (numeric days) |
| `lte` | Less Than or Equal | Yes (numeric days) |
| `gt` | Greater Than | Yes (numeric days) |
| `equals` | Equals | Yes (numeric days) |

---

### Category 7: Data Integrity

All fields in this category are **pre-calculated boolean** fields (`inputType: "boolean"`, `preCalculated: true`). No operator selection required.

| Field Value | Label | Description |
|-------------|-------|-------------|
| `duplicate_invoice_validation` | Suspected Duplicate | Invoice flagged as potential duplicate |
| `uom_mismatch_validation` | UOM Mismatch | Unit of measure differs between invoice and PO |
| `currency_mismatch_validation` | Currency Mismatch | Invoice currency does not match PO or expected currency |
| `zero_value_invoice_validation` | Zero Value Invoice | Invoice total amount is zero |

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

### Action Logic Toggle

The rule builder supports an **action logic** toggle (`actionLogic` state) that controls how multiple actions are combined:

| Value | Description |
|-------|-------------|
| `or` | Default. Any action can be triggered independently |
| `and` | All actions must be applicable simultaneously |

### Building "Conditional Requirements" with Standard Logic

Instead of a special Cross-Field Logic block, use standard AND groups to enforce conditional requirements:

**Example: "Require Contract ID for Services"**
```
IF (Invoice Type = 'Services') AND (Contract ID Is Empty)
THEN Flag for Review
```

**Example: "Require PO for amounts over $5,000 except for Utilities"**
```
IF (Total Amount > 5000) 
   AND (PO Number Is Empty) 
   AND (Invoice Type Is Not In List ['Credit Note'])
   AND (Supplier Name Is Not In List ['Utility Co', 'Phone Co'])
THEN Flag for Review
```

---

## THEN (Actions) Section

### All 6 Actions

| # | Action Value | Label | Category | Required Input | Description |
|---|-------------|-------|----------|----------------|-------------|
| 1 | `reject_return_vendor` | Reject & Return to Vendor | `critical` | `rejection_reason` | Triggers email to vendor with rejection reason |
| 2 | `block_processing` | Block Invoice Processing | `critical` | -- | Internal block - stops invoice from progressing |
| 3 | `flag_for_review` | Flag for Review | `soft` | `role` | Soft block - routes to reviewer queue |
| 4 | `add_warning_note` | Add Warning Note | `notification` | `text` | Does not stop flow - adds header note visible to processors |
| 5 | `trigger_notification` | Trigger Notification | `notification` | `role` | Alerts specific user, user group, or role |
| 6 | `auto_correct_value` | Auto-Correct Value | `automation` | `dynamic` | Modifies data automatically based on rule logic |

---

### Action Configuration Details

#### 1. Reject & Return to Vendor (`reject_return_vendor`)

**Required Input:** Rejection message text

**Rejection Message Variable Tags:**

| Tag | Label |
|-----|-------|
| `{Invoice_Number}` | Invoice Number |
| `{Invoice_Date}` | Invoice Date |
| `{Missing_Field}` | Missing Field |
| `{Rule_Description}` | Rule Description |

**Default rejection message template:**
```
Your invoice {Invoice_Number} was rejected because it failed our validation checks: {Rule_Description}.
```

#### 2. Block Invoice Processing (`block_processing`)

**Block Reason / Sub-Status Options** (from `blockReasonOptions`):

| Value | Label |
|-------|-------|
| `payment_block` | Payment Block |
| `vendor_investigation` | Vendor Investigation |
| `internal_inquiry` | Internal Inquiry |
| `disputed` | Disputed |
| `quality_hold` | Quality Hold |
| `variance_hold` | Variance Hold |
| `legal_hold` | Legal Hold |
| `compliance_hold` | Compliance Hold |

#### 3. Flag for Review (`flag_for_review`)

**Reviewer Role Options** (from `roleOptions`):

| Value | Label |
|-------|-------|
| `ap_manager` | AP Manager |
| `ap_clerk` | AP Clerk |
| `controller` | Controller |
| `cfo` | CFO |
| `buyer` | Buyer |
| `procurement_manager` | Procurement Manager |

#### 4. Add Warning Note (`add_warning_note`)

**Required Input:** Free-text warning message. Does not stop invoice processing flow.

#### 5. Trigger Notification (`trigger_notification`)

**Recipient Role Options** (from `roleOptions`):

| Value | Label |
|-------|-------|
| `ap_manager` | AP Manager |
| `ap_clerk` | AP Clerk |
| `controller` | Controller |
| `cfo` | CFO |
| `buyer` | Buyer |
| `procurement_manager` | Procurement Manager |

#### 6. Auto-Correct Value (`auto_correct_value`)

**Required Input:** Dynamic - field selection + correction value. The available fields and value input types depend on the selected correction field.

---

## Sequential Filtering Rules

The rule builder enforces logical action combinations via the `getAvailableValidationActions()` function. This prevents invalid action combinations by disabling incompatible actions based on what is already selected.

### Scenario A: Terminator Rule

**Trigger:** `reject_return_vendor` or `block_processing` is selected.

| Action | Status |
|--------|--------|
| Reject & Return to Vendor | Disabled ("Cannot add another terminating action") |
| Block Invoice Processing | Disabled ("Cannot add another terminating action") |
| Flag for Review | Disabled ("Cannot flag for review when invoice is already terminated") |
| Add Warning Note | **Allowed** |
| Trigger Notification | **Allowed** |
| Auto-Correct Value | Disabled ("Cannot auto-correct a terminated invoice") |

### Scenario B: Review Rule

**Trigger:** `flag_for_review` is selected.

| Action | Status |
|--------|--------|
| Reject & Return to Vendor | Disabled ("Cannot reject an invoice already flagged for review") |
| Block Invoice Processing | Disabled ("Cannot block an invoice already flagged for review") |
| Flag for Review | Disabled ("Invoice is already flagged for review") |
| Add Warning Note | **Allowed** |
| Trigger Notification | **Allowed** |
| Auto-Correct Value | **Allowed** |

### Scenario C: Fix Rule

**Trigger:** `auto_correct_value` is selected.

| Action | Status |
|--------|--------|
| Reject & Return to Vendor | Disabled ("Cannot reject an invoice that is being auto-corrected") |
| Block Invoice Processing | Disabled ("Cannot block an invoice that is being auto-corrected") |
| Flag for Review | **Allowed** |
| Add Warning Note | **Allowed** |
| Trigger Notification | **Allowed** |
| Auto-Correct Value | Disabled ("Auto-correct is already configured") |

### Scenario D: Side Effect Rule

**Trigger:** Only `add_warning_note` and/or `trigger_notification` selected (or no actions selected).

| Action | Status |
|--------|--------|
| All actions | **Allowed** (except duplicates of already-added actions) |

---

## Complete Operator Reference

### Date Operators

| Operator Value | Label | Input Required |
|----------------|-------|----------------|
| `is_older_than_days` | Is Older Than (Days) | Yes (days) |
| `is_in_future` | Is In Future | No |
| `is_before_field` | Is Before (Field) | Yes (field selector) |
| `is_after_field` | Is After (Field) | Yes (field selector) |

### Format & ID Operators (Regex)

| Operator Value | Label | Input Required |
|----------------|-------|----------------|
| `is_empty` | Is Empty | No |
| `is_not_empty` | Is Not Empty | No |
| `matches_regex` | Matches Regex Pattern | Yes (pattern) |
| `not_matches_regex` | Does Not Match Regex Pattern | Yes (pattern) |
| `contains` | Contains | Yes (text) |
| `not_contains` | Does Not Contain | Yes (text) |

### Financial Operators

| Operator Value | Label | Input Required |
|----------------|-------|----------------|
| `not_equals_sum_of_lines` | Does Not Equal Sum of Lines | No |
| `exceeds_percent_of_net` | Exceeds % of Net Amount | Yes (percentage) |
| `is_negative` | Is Negative | No |
| `is_zero` | Is Zero | No |
| `gt_po_lines` | Greater Than PO Line Items | No |
| `lt_po_lines` | Less Than PO Line Items | No |
| `not_equals_po_lines` | Does Not Match PO Line Items | No |

### Comparison Operators (used by Context & Vendor Compliance fields)

| Operator Value | Label | Input Required |
|----------------|-------|----------------|
| `equals` | Equals | Yes |
| `not_equals` | Does Not Equal | Yes |
| `gt` | Greater Than | Yes (numeric) |
| `lt` | Less Than | Yes (numeric) |
| `lte` | Less Than or Equal | Yes (numeric) |
| `contains` | Contains | Yes (text) |
| `not_contains` | Does Not Contain | Yes (text) |
| `in_list` | Is One Of | Yes (multi-select) |
| `not_in_list` | Is None Of | Yes (multi-select) |

---

## Pre-Calculated Boolean Fields Summary

The following fields are automatically evaluated by the system before rules execute. They require no operator selection - they are evaluated as true/false conditions.

| Category | Field Value | Label |
|----------|-------------|-------|
| PO & Reference Checks | `missing_po_validation` | Missing PO Number |
| PO & Reference Checks | `po_invalid_closed_validation` | PO Invalid / Closed |
| Vendor & Compliance | `vendor_not_found_validation` | Supplier Not Found |
| Vendor & Compliance | `vendor_blocked_validation` | Supplier Blocked |
| Vendor & Compliance | `bank_details_changed_validation` | Bank Details Changed |
| Vendor & Compliance | `contract_expired_validation` | Contract Expired |
| Data Integrity | `duplicate_invoice_validation` | Suspected Duplicate |
| Data Integrity | `uom_mismatch_validation` | UOM Mismatch |
| Data Integrity | `currency_mismatch_validation` | Currency Mismatch |
| Data Integrity | `zero_value_invoice_validation` | Zero Value Invoice |

---

## Example Rule Configurations

### Example 1: New Vendor Risk Check
```
IF: Supplier Age (Days) < 30
THEN: Flag for Review (AP Manager)
     + Trigger Notification (AP Clerk)
```

### Example 2: Require Contract ID for Services
```
IF: Invoice Type = 'Services'
    AND Contract ID Is Empty
THEN: Flag for Review (Procurement Manager)
```

### Example 3: Exclude Utility Vendors from PO Check
```
IF: PO Number Is Empty
    AND Supplier Name Is Not In List ["Utility Co", "Phone Co", "Internet Inc"]
    AND Total Amount > 1000
THEN: Flag for Review (Buyer)
```

### Example 4: Auto-Correct Currency Mismatch
```
IF: Currency Mismatch = True
THEN: Auto-Correct Value (Currency -> USD)
     + Add Warning Note ("Currency was automatically corrected from original")
```

### Example 5: Validate German VAT Format
```
IF: Supplier Country = Germany
    AND Supplier Tax ID -> Does Not Match Regex "DE[0-9]{9}"
THEN: Reject & Return to Vendor ("Invalid German VAT format. Please provide valid VAT ID.")
```

### Example 6: High-Value Invoice with Specific Vendor Exclusion
```
IF: Total Amount > 10000
    AND Supplier Number Is Not In List ["V001", "V002", "V003"]
    AND Contract ID Is Empty
THEN: Flag for Review (CFO)
     + Trigger Notification (Controller)
```

---

## Integration Notes

- Data Quality rules run **first** in the 6-phase pipeline (Phase 1: Validate Input)
- Blocked invoices do not proceed to Matching or Coding phases
- Auto-corrected values persist through subsequent processing phases
- Exception records created by validation rules appear in the Resolution Center
- Notification recipients are resolved from master data at rule execution time
- **Supplier Name** field uses `supplier_lookup` inputType for async vendor search
- **Supplier Number** and **Supplier Name** with `in_list` / `not_in_list` operators enable allow-listing and exclusion workflows
- Default flow control is **Continue (Run All)** (`stopProcessing: false`)

---

## 9. Data-Testid Reference

| Element | data-testid |
|---------|------------|
| Data Quality tab | `tab-validation` |
| Category group | `validation-category-{categoryKey}` |
| Action panel | `validation-action-panel` |
| Block reason select | `select-block-reason-{actionId}` |
| Block reason textarea | `textarea-block-reason-{actionId}` |
| Rejection reason textarea | `textarea-rejection-reason-{actionId}` |
| Rejection message textarea | `textarea-rejection-message-{actionId}` |
| Receipt validation panel | `panel-receipt-validation` |
| Validate header charges switch | `switch-validate-header-charges` |

---

*Version: 3.0*
*Last Updated: March 2026*
