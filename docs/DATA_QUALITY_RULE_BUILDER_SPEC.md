# Data Quality Rule Builder - Complete Field & Option Reference

## Overview

The Data Quality Rule Builder (Phase 1 in the 6-phase invoice processing pipeline) validates incoming invoice data for format correctness, logical consistency, and compliance before any matching or coding occurs. Rules created here catch issues at the earliest possible stage.

---

## Rule Configuration Structure

### Basic Information

| Field | Type | Description |
|-------|------|-------------|
| Rule Name | Text | Descriptive name for the rule |
| Description | Text (optional) | Detailed explanation of what the rule validates |
| Priority | Number | Execution order (1-100, lower = runs first) |
| Active | Toggle | Whether the rule is currently enforced |

### Specialized Settings

| Setting | Options | Description |
|---------|---------|-------------|
| **Validation Strictness** | `Block` (default), `Warn` | Block = stops processing; Warn = allows continuation with note |
| **Create Exception** | `Yes` (default), `No` | Whether to create an exception record when rule triggers |

---

## IF (Conditions) Section

### Condition Categories

The Data Quality rule builder organizes conditions into 7 categories:

#### 1. Date Fields

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Invoice Date** | Is Older Than (Days), Is In Future, Is Before (Field), Is After (Field) | Days number / Field selector | Check date-based validation rules |
| **Due Date** | Is Older Than (Days), Is In Future, Is Before (Field), Is After (Field) | Days number / Field selector | Validate due date logic |
| **Received Date** | Is Older Than (Days), Is In Future, Is Before (Field), Is After (Field) | Days number / Field selector | Validate received date |

**Conditional Field Population:**
- When operator = "Is Older Than (Days)": Shows numeric input for days
- When operator = "Is Before (Field)" / "Is After (Field)": Shows field selector dropdown

#### 2. Format & ID Fields

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **PO Number** | **Is Empty**, **Is Not Empty**, Matches Regex, Does Not Match Regex, Contains, Does Not Contain | Text / Regex | Validate PO Number format or check if missing |
| **Supplier Tax ID** | **Is Empty**, **Is Not Empty**, Matches Regex, Does Not Match Regex, Contains, Does Not Contain | Text / Regex | Validate VAT/EIN format |
| **Invoice Number** | **Is Empty**, **Is Not Empty**, Matches Regex, Does Not Match Regex, Contains, Does Not Contain | Text / Regex | Validate invoice number format |
| **Contract ID** | **Is Empty**, **Is Not Empty**, Matches Regex, Does Not Match Regex, Contains, Does Not Contain | Text / Regex | Validate Contract ID format or check if missing |
| **Project Code** | **Is Empty**, **Is Not Empty**, Matches Regex, Does Not Match Regex, Contains, Does Not Contain | Text / Regex | Validate Project Code / WBS element format |
| **Delivery Note** | **Is Empty**, **Is Not Empty**, Matches Regex, Does Not Match Regex, Contains, Does Not Contain | Text / Regex | Validate Delivery Note / Goods Receipt reference |
| **IBAN** | Matches Regex, Does Not Match Regex, Contains, Does Not Contain | Text / Regex | Validate IBAN format |

**Conditional Field Population:**
- When operator = "Is Empty" / "Is Not Empty": No value input needed
- When regex operator selected: Shows regex pattern input field with helper text

**Use Case - Conditional Requirements:**
Instead of using a special Cross-Field Logic block, use standard AND groups:
```
IF (Invoice Type = 'Services') AND (Contract ID Is Empty)
THEN Flag for Review
```

#### 3. Financial Fields

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Total Amount** | Does Not Equal Sum of Lines, Exceeds % of Net Amount, Is Negative | Percentage / Boolean | Validate total calculations |
| **Tax Amount (OCR Extracted)** | Does Not Equal Sum of Lines, Exceeds % of Net Amount, Is Negative | Percentage / Boolean | Validate OCR tax extraction |
| **Line Item Count** | Greater Than, Less Than, Equals, Is Zero | Number | Validate line item count |

**Conditional Field Population:**
- When operator = "Exceeds % of Net Amount": Shows percentage input
- When operator = "Greater Than/Less Than/Equals": Shows numeric input

#### 4. Context Fields

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Supplier Country** | Equals, Does Not Equal, Is In List, Is Not In List | Country dropdown | Supplier's country of origin |
| **Ship-To Country** | Equals, Does Not Equal, Is In List, Is Not In List | Country dropdown | Destination country |
| **ERP System** | Equals, Does Not Equal | Dropdown | SAP, Oracle, NetSuite, Dynamics, Workday |
| **Source (Email/Scan/API)** | Equals, Does Not Equal | Dropdown | Invoice receipt method |
| **Invoice Type** | Equals, Does Not Equal, Is In List, Is Not In List | Dropdown | Goods, Services, Credit Note, Debit Note |
| **Supplier Name** | Equals, Does Not Equal, Contains, Does Not Contain, **Is In List**, **Is Not In List** | Text (async lookup) | For allow-listing and exclusion rules |
| **Supplier Number** | Equals, Does Not Equal, Contains, Does Not Contain, **Is In List**, **Is Not In List** | Text | For allow-listing and exclusion rules |

**Use Case - Exclusion / Allow-Listing:**
```
IF (Supplier Name Is In List ["Utility Co", "Phone Co", "Internet Inc"])
THEN Skip PO Validation (via separate rule)
```

```
IF (Supplier Number Is Not In List ["V001", "V002"])
THEN Flag for Review (new vendor check)
```

#### 5. PO & Reference Checks

| Field | Type | Description |
|-------|------|-------------|
| **Missing PO Number** | Boolean (pre-calculated) | Invoice arrived without a PO reference |
| **PO Invalid / Closed** | Boolean (pre-calculated) | Referenced PO is closed, cancelled, or invalid |

#### 6. Vendor & Compliance

| Field | Type/Operators | Description |
|-------|----------------|-------------|
| **Supplier Age (Days)** | Less Than, Less Than or Equal, Greater Than, Equals (numeric input) | Days since supplier was added - **for new vendor risk checks** |
| **Supplier Not Found** | Boolean (pre-calculated) | Invoice supplier doesn't match master data |
| **Supplier Blocked** | Boolean (pre-calculated) | Supplier is blocked for payment/purchasing |
| **Bank Details Changed** | Boolean (pre-calculated) | Invoice bank details differ from master data |
| **Contract Expired** | Boolean (pre-calculated) | Referenced contract has expired |

**Use Case - New Vendor Risk:**
```
IF Supplier Age (Days) < 30
THEN Flag for Review (with role: AP Manager)
```

#### 7. Data Integrity

| Field | Type | Description |
|-------|------|-------------|
| **Suspected Duplicate** | Boolean (pre-calculated) | Invoice flagged as potential duplicate |
| **UOM Mismatch** | Boolean (pre-calculated) | Unit of measure differs between invoice and PO |
| **Currency Mismatch** | Boolean (pre-calculated) | Invoice currency does not match PO |
| **Zero Value Invoice** | Boolean (pre-calculated) | Invoice total amount is zero |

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

### Action Categories

Data Quality actions are organized into 4 categories with **sequential filtering** to prevent invalid combinations.

#### Critical Actions (Red - Terminating)

| Action | Required Input | Status Impact | Description |
|--------|----------------|---------------|-------------|
| **Reject & Return to Vendor** | Rejection Message | Invoice rejected | Triggers email to vendor with rejection reason |
| **Block Invoice Processing** | Block Reason | On Hold | Internal block - stops invoice from progressing |

**Block Reason / Sub-Status Options:**
| Value | Label |
|-------|-------|
| payment_block | Payment Block |
| vendor_investigation | Vendor Investigation |
| internal_inquiry | Internal Inquiry |
| disputed | Disputed |
| quality_hold | Quality Hold |
| variance_hold | Variance Hold |
| legal_hold | Legal Hold |
| compliance_hold | Compliance Hold |

**Rejection Message Tags:**
- `{Invoice_Number}` - Invoice number
- `{Supplier_Name}` - Supplier name
- `{Rule_Description}` - Rule that triggered rejection

#### Soft Actions (Amber)

| Action | Required Input | Status Impact | Description |
|--------|----------------|---------------|-------------|
| **Flag for Review** | Reviewer Role | Needs Review | Soft block - routes to reviewer queue |

**Reviewer Role Options:**
| Value | Label |
|-------|-------|
| ap_manager | AP Manager |
| ap_clerk | AP Clerk |
| controller | Controller |
| cfo | CFO |
| buyer | Buyer |
| procurement_manager | Procurement Manager |

#### Notification Actions (Blue)

| Action | Required Input | Description |
|--------|----------------|-------------|
| **Add Warning Note** | Warning Text | Does not stop flow - adds header note visible to processors |
| **Trigger Notification** | Recipient | Alerts specific user, user group, or role |

**Notification Recipient Options:**
| Value | Label | Description |
|-------|-------|-------------|
| ap_specialist | AP Specialist | Internal AP team member |
| ap_manager | AP Manager | AP department manager |
| vendor | Vendor | Supplier contact email |
| specific_user | Specific User | Search and select individual user |

#### Automation Actions (Green)

| Action | Required Input | Description |
|--------|----------------|-------------|
| **Auto-Correct Value** | Field + Correction Value | Modifies data automatically based on rule logic |

**Auto-Correct Field Options:**

| Field | Value Input Type | Options |
|-------|-----------------|---------|
| **Supplier Name** | Text input | Free text |
| **PO Number** | Text input | Free text |
| **Currency** | Dropdown | USD, EUR, CAD, GBP |
| **Tax Code** | Dropdown | S1 (Standard), Z0 (Zero), E1 (Exempt) |
| **Payment Terms** | Dropdown | Net 30, Net 45, Net 60, Due on Receipt |
| **Invoice Date** | Date picker | Date selector |

---

## Sequential Filtering Rules

The rule builder enforces logical action combinations:

### Scenario A: Terminator Rule
If **Reject** or **Block** is selected:
- Allowed: Add Warning Note, Trigger Notification
- Disabled: Flag for Review, Auto-Correct Value

### Scenario B: Review Rule
If **Flag for Review** is selected:
- Allowed: Auto-Correct Value, Add Warning Note, Trigger Notification
- Disabled: Reject & Return to Vendor, Block Invoice Processing

### Scenario C: Fix Rule
If **Auto-Correct Value** is selected:
- Allowed: Flag for Review, Add Warning Note, Trigger Notification
- Disabled: Reject & Return to Vendor, Block Invoice Processing

### Scenario D: Side Effect Rule
Only **Add Warning Note** and/or **Trigger Notification** selected:
- Allowed: All actions (except duplicates)

---

## Operator Reference

### Comparison Operators

| Operator | Label | Input Required |
|----------|-------|----------------|
| equals | Equals | Yes |
| not_equals | Does Not Equal | Yes |
| gt | Greater Than | Yes (numeric) |
| lt | Less Than | Yes (numeric) |
| lte | Less Than or Equal | Yes (numeric) |
| contains | Contains | Yes (text) |
| not_contains | Does Not Contain | Yes (text) |
| in_list | Is In List | Yes (multi-select) |
| not_in_list | Is Not In List | Yes (multi-select) |

### Validation-Specific Operators

| Operator | Label | Input Required |
|----------|-------|----------------|
| **is_empty** | Is Empty | No |
| **is_not_empty** | Is Not Empty | No |
| is_older_than_days | Is Older Than (Days) | Yes (days) |
| is_in_future | Is In Future | No |
| is_before_field | Is Before (Field) | Yes (field) |
| is_after_field | Is After (Field) | Yes (field) |
| matches_regex | Matches Regex Pattern | Yes (pattern) |
| not_matches_regex | Does Not Match Regex Pattern | Yes (pattern) |
| not_equals_sum_of_lines | Does Not Equal Sum of Lines | No |
| exceeds_percent_of_net | Exceeds % of Net Amount | Yes (percentage) |
| is_negative | Is Negative | No |
| is_zero | Is Zero | No |

---

## Example Rule Configurations

### Example 1: New Vendor Risk Check
```
IF: Supplier Age (Days) < 30
THEN: Flag for Review (AP Manager)
     + Trigger Notification (AP Specialist)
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
THEN: Auto-Correct Value (Currency → USD)
     + Add Warning Note ("Currency was automatically corrected from original")
```

### Example 5: Validate German VAT Format
```
IF: Supplier Country = Germany
    AND Supplier Tax ID → Does Not Match Regex "DE[0-9]{9}"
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

## UI Status Indicators

### Action Impact Alerts

| Action | Alert Color | Icon | Message |
|--------|-------------|------|---------|
| Block Invoice Processing | Orange | Hand | Invoice will be moved to "On Hold". No further processing or payment will occur. |
| Reject & Return to Vendor | Red | XCircle | Invoice will be rejected and returned to vendor with the specified message. |
| Flag for Review | Amber | AlertTriangle | Invoice will be routed to the selected role for manual review. |
| Trigger Notification | Blue | Bell | Notification will be sent without stopping invoice processing. |
| Auto-Correct Value | Green | Wand | The selected field will be automatically corrected when conditions match. |

---

## Pre-calculated Fields

The following fields are automatically evaluated by the system before rules execute:

| Category | Fields |
|----------|--------|
| PO & Reference | Missing PO Number, PO Invalid/Closed |
| Vendor & Compliance | Supplier Not Found, Supplier Blocked, Bank Details Changed, Contract Expired |
| Data Integrity | Suspected Duplicate, UOM Mismatch, Currency Mismatch, Zero Value Invoice |

These boolean fields require no operator selection - they are evaluated as true/false conditions.

---

## Migration Notes

### Deprecated: Cross-Field Logic Block

The special "Cross-Field Logic" category and its WHEN/THEN UI block has been **deprecated** in favor of using standard AND groups with the new **Is Empty** / **Is Not Empty** operators.

**Before (Deprecated):**
```
Cross-Field Logic: WHEN Invoice Type = Services THEN Contract ID Is Required
```

**After (Current):**
```
IF (Invoice Type = 'Services') AND (Contract ID Is Empty)
THEN Flag for Review
```

This approach is simpler, more flexible, and consistent with how other conditions work.

---

## Integration Notes

- Data Quality rules run **first** in the 6-phase pipeline
- Blocked invoices do not proceed to Matching or Coding phases
- Auto-corrected values persist through subsequent processing phases
- Exception records created by validation rules appear in the Resolution Center
- Notification recipients are resolved from master data at rule execution time
- **Supplier Name** field supports async lookup for vendor search
- **Supplier Number** and **Supplier Name** with `Is In List` / `Is Not In List` operators enable allow-listing and exclusion workflows

---

*Last Updated: January 2026*
*Version: 2.1*
