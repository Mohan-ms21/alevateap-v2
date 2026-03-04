# Coding & Allocation Rule Builder - Complete Field & Option Reference

**Version:** 3.0
**Last Updated:** March 2026

## Overview

The Coding & Allocation Rule Builder (Phase 3 in the 6-phase invoice processing pipeline) automatically assigns GL accounts, Cost Centers, Project codes, and Tax codes to invoice lines. It also supports splitting line amounts across multiple cost objects using percentage or fixed-amount allocation methods. Coding rules run after Matching (Phase 2) has completed.

**Default Flow Control:** Continue (Run All) — multiple coding rules can apply to different lines on the same invoice.

---

## Rule Configuration Structure

### Basic Information

| Field | Type | Description |
|-------|------|-------------|
| Rule Name | Text | Descriptive name for the rule (e.g., "IT Hardware & Software Coding") |
| Description | Text (optional) | Detailed explanation of the coding logic |
| Priority | Number | Execution order (1-100, lower = runs first) |
| Active | Toggle | Whether the rule is currently enforced |

### Specialized Settings (CodingSettings)

| Setting | Field | Options | Default | Description |
|---------|-------|---------|---------|-------------|
| **Apply Rule To** | `invoiceType` | `non_po` (Non-PO Invoices), `po_only` (PO Invoices Only), `all` (All Invoices) | `non_po` | Which invoice types the coding rule applies to |
| **Overwrite Existing Values** | `overwriteExistingValues` | `true` / `false` | `false` | Whether to overwrite already-assigned coding values |
| **Split Allocations** | `splitAllocations` | `true` / `false` | `false` | Whether split allocation mode is enabled |
| **Default Cost Center** | `defaultCostCenter` | Text | `""` | Fallback cost center if no rule condition matches |

**data-testid:** `checkbox-overwrite-values`

#### TypeScript Interface

```typescript
interface CodingSettings {
  invoiceType: "non_po" | "po_only" | "all";
  overwriteExistingValues: boolean;
  splitAllocations: boolean;
  defaultCostCenter: string;
}
```

---

## IF (Conditions) Section

### Condition Categories

The Coding & Allocation rule builder organizes conditions into **2 categories** with automatic scope detection:

| Category Key | Label | Scope | Description |
|--------------|-------|-------|-------------|
| `line_item_details` | Line Item Details | `line` | Fields evaluated per invoice line |
| `header_vendor` | Header & Vendor | `global` | Fields evaluated at the invoice header level |

#### TypeScript Interfaces

```typescript
type CodingConditionCategory = "line_item_details" | "header_vendor";

interface CodingConditionDef extends Omit<SmartConditionDef, 'category'> {
  category: CodingConditionCategory;
  scope: "line" | "global";
}
```

### Category 1: Line Item Details (Scope: `line`)

| Field | Value | Input Type | Operators | Default Operator | Unit | Description |
|-------|-------|------------|-----------|------------------|------|-------------|
| **Item Description** | `item_description` | `text` | Contains, Starts With, Equals | `contains` | — | Description text of the line item |
| **Item Category** | `item_category` | `dropdown` | Equals, Does Not Equal | `equals` | — | Category classification of the line item |
| **Line Amount** | `line_amount` | `currency` | >, >=, <, <=, = | `gt` | `$` | Amount value of the line item |
| **Unit Price** | `unit_price` | `currency` | >, >=, <, <=, = | `gt` | `$` | Price per unit of the line item |
| **SKU / Part Number** | `sku_part_number` | `text` | Equals, Starts With, Contains | `starts_with` | — | Stock keeping unit or part number |

#### Item Category Dropdown Options

| Value | Label |
|-------|-------|
| `material` | Material |
| `service` | Service |
| `asset` | Asset |
| `consumable` | Consumable |
| `software` | Software |
| `travel` | Travel |

### Category 2: Header & Vendor (Scope: `global`)

| Field | Value | Input Type | Operators | Default Operator | Unit | Description |
|-------|-------|------------|-----------|------------------|------|-------------|
| **Supplier Name** | `supplier_name` | `text` | Equals, Contains, Starts With | `equals` | — | Name of the supplier/vendor |
| **Supplier Category** | `supplier_category` | `dropdown` | Equals | `equals` | — | Category classification of the supplier |
| **Currency** | `currency` | `dropdown` | Equals | `equals` | — | Invoice currency code |
| **Department** | `department` | `dropdown` | Equals | `equals` | — | Department responsible for the invoice |
| **Total Amount** | `total_amount` | `currency` | >, >=, <, <=, = | `lte` | `$` | Total invoice amount |
| **Supplier Country** | `supplier_country` | `dropdown` | Equals, Does Not Equal | `equals` | — | Country where the supplier is located |
| **Ship-to Country** | `ship_to_country` | `dropdown` | Equals, Does Not Equal | `equals` | — | Country where goods/services are delivered |
| **Province / State** | `province_state` | `dropdown` | Equals, Does Not Equal | `equals` | — | Province or state for tax jurisdiction |

#### Supplier Category Dropdown Options

| Value | Label |
|-------|-------|
| `strategic` | Strategic |
| `preferred` | Preferred |
| `approved` | Approved |
| `new` | New |

#### Currency Dropdown Options

| Value | Label |
|-------|-------|
| `USD` | USD |
| `EUR` | EUR |
| `GBP` | GBP |
| `CAD` | CAD |
| `JPY` | JPY |

#### Department Dropdown Options

| Value | Label |
|-------|-------|
| `engineering` | Engineering |
| `marketing` | Marketing |
| `sales` | Sales |
| `finance` | Finance |
| `hr` | Human Resources |
| `operations` | Operations |
| `it` | IT |

#### Supplier Country / Ship-to Country Dropdown Options

| Value | Label |
|-------|-------|
| `CA` | Canada |
| `US` | United States |
| `DE` | Germany |
| `GB` | United Kingdom |
| `FR` | France |
| `JP` | Japan |
| `AU` | Australia |

#### Province / State Dropdown Options

| Value | Label |
|-------|-------|
| `ON` | Ontario |
| `BC` | British Columbia |
| `QC` | Quebec |
| `AB` | Alberta |
| `NS` | Nova Scotia |
| `NB` | New Brunswick |
| `CA` | California |
| `NY` | New York |
| `TX` | Texas |
| `BY` | Bavaria (Germany) |
| `HH` | Hamburg (Germany) |

---

## Scope Detection Logic

The system automatically detects whether a coding rule operates at the header level or line level based on the conditions used.

### LINE_ITEM_FIELDS

The following field values trigger line-level scope:

```typescript
const LINE_ITEM_FIELDS = ["item_description", "item_category", "line_amount", "unit_price", "sku_part_number"];
```

### detectScope() Function

```typescript
type RuleScope = "header_level" | "line_level";

const detectScope = (conditionGroup: ConditionGroup): RuleScope => {
  const hasLineItemField = (group: ConditionGroup): boolean => {
    for (const cond of group.conditions) {
      const codingDef = codingConditionLibrary.find(c => c.value === cond.field);
      if (LINE_ITEM_FIELDS.includes(cond.field) || (codingDef && codingDef.scope === "line")) {
        return true;
      }
    }
    for (const nestedGroup of group.groups) {
      if (hasLineItemField(nestedGroup)) {
        return true;
      }
    }
    return false;
  };

  return hasLineItemField(conditionGroup) ? "line_level" : "header_level";
};
```

**Behavior:**
- If any condition in the rule (including nested groups) references a field with `scope: "line"`, the rule operates at `line_level` — each invoice line is independently evaluated.
- If all conditions reference `scope: "global"` fields, the rule operates at `header_level` — the coding assignment applies to all lines.

---

## THEN (Actions) Section

### Coding Actions

| Action Value | Label | Description |
|--------------|-------|-------------|
| `assign_gl` | Assign GL Account | Assign or override the GL account |
| `assign_cost_center` | Assign Cost Center | Assign or override the cost center |
| `assign_project` | Assign Project / WBS | Assign or override the project code |
| `assign_tax_code` | Assign Tax Code | Assign or override the tax code |
| `split_allocation` | Apply Split Allocation | Split line across multiple cost objects |

### Tax Code Options

The `assign_tax_code` action uses the following tax code master data:

| Code | Description | Rate |
|------|-------------|------|
| `NOTAX` | No Tax / Exempt | 0% |
| `GST5` | GST - Canada | 5% |
| `HST13` | HST - Ontario | 13% |
| `HST15` | HST - Atlantic | 15% |
| `PST7` | PST - British Columbia | 7% |
| `QST` | QST - Quebec | 9.975% |
| `UST19` | UST - Germany | 19% |
| `UST7` | UST - Reduced (Germany) | 7% |
| `VAT20` | VAT - UK Standard | 20% |
| `VAT5` | VAT - UK Reduced | 5% |
| `IVA21` | IVA - Spain | 21% |
| `SALES` | US Sales Tax (Avg) | 8% |

---

## Split Allocation Configuration

When the `split_allocation` action is selected, the user configures a split allocation table.

### TypeScript Interfaces

```typescript
interface AllocationRow {
  id: string;
  gl: string;
  costCenter: string;
  project: string;
  value: number;
}

type SplitMode = "percentage" | "fixed";

interface SplitAllocationConfig {
  mode: SplitMode;
  allocations: AllocationRow[];
}
```

### Split Modes

| Mode | Value | Description |
|------|-------|-------------|
| **Percentage Split** | `percentage` | Each allocation row specifies a percentage; must total 100% |
| **Fixed Amount Split** | `fixed` | Each allocation row specifies a fixed dollar amount |

### Allocation Row Fields

| Column | Field | data-testid | Description |
|--------|-------|-------------|-------------|
| **GL Account** | `gl` | `input-alloc-gl-{n}` | Target GL account for this allocation |
| **Cost Center** | `costCenter` | `input-alloc-cc-{n}` | Target cost center |
| **Project / WBS** | `project` | `input-alloc-project-{n}` | Target project code |
| **Allocation Value** | `value` | `input-alloc-value-{n}` | Percentage (%) or fixed dollar amount ($) depending on mode |

### UI Controls

| Control | data-testid | Description |
|---------|-------------|-------------|
| Percentage Split radio | `radio-split-percentage` | Select percentage split mode |
| Fixed Amount radio | `radio-split-fixed` | Select fixed amount split mode |
| Distribute Evenly button | `button-distribute-evenly` | Distribute allocation values evenly across all rows |
| Add Row button | `button-add-allocation-row` | Add a new allocation row |

### Validation

- **Percentage mode:** Allocation values must total exactly 100%.
- **Fixed mode:** Allocation values should match the line amount.
- Each row requires at minimum a GL Account.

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

### Line-Level vs. Header-Level Evaluation

Coding rules evaluate at the **line level** when any condition references a line-item field. Each invoice line is independently tested against conditions:

```
Invoice with 3 lines:
  Line 1: "Microsoft 365 License" -> matches IT coding rule
  Line 2: "Office Chair"          -> matches Office Supplies coding rule
  Line 3: "Legal Consultation"    -> matches Professional Services coding rule
```

Header-level conditions (e.g., Total Amount, Supplier Category) apply to all lines when matched.

---

## Flow Control

### Default Behavior

Coding rules default to **Continue Processing** — multiple coding rules can apply to different lines on the same invoice.

### Rationale

Unlike matching (where an invoice should only match once), coding rules often need to layer. For example:
1. Rule 1 assigns GL accounts based on item category
2. Rule 2 assigns tax codes based on jurisdiction (province/state)
3. Rule 3 applies a department split for shared services

### Override

Users can change flow to **Stop Processing** if a single comprehensive coding rule should be the only one applied.

---

## Scope & Multi-Tenancy

### Scope Levels

| Scope | Description |
|-------|-------------|
| **Global** | Rule applies to all company codes |
| **Specific** | Rule applies to selected company codes |

### Scope Configuration

**Global Scope:**
- No additional configuration required
- Rule applies universally across all entities

**Specific Scope:**
- Select one or more Company Codes from the entity picker
- Filter by ERP System (SAP, Oracle, NetSuite)

---

## Example Rule Configurations

### Example 1: Auto-Code IT Software

```
Name: "IT Software Coding"
Apply To: Non-PO Invoices

IF: Item Description Contains "software"
    AND Item Category = "Software"
THEN:
    Assign GL Account = 6500-IT-SOFTWARE
    Assign Tax Code = HST13
FLOW: Continue
```

### Example 2: Department-Based Split Allocation

```
Name: "Shared Services Split"
Apply To: All Invoices

IF: Supplier Category = "Strategic"
    AND Total Amount > $10,000
THEN: Apply Split Allocation (Percentage)
    Row 1: GL 6200 / CC-IT       [40%]
    Row 2: GL 6200 / CC-FINANCE  [35%]
    Row 3: GL 6200 / CC-OPS      [25%]
FLOW: Continue
```

### Example 3: Tax Code by Province

```
Name: "Ontario HST Assignment"
Apply To: All Invoices

IF: Province / State = "Ontario"
THEN:
    Assign Tax Code = HST13
FLOW: Continue
```

### Example 4: Line-Level Coding by Category

```
Name: "Material vs Service Coding"
Apply To: Non-PO Invoices

IF: Item Category = "Material"
THEN:
    Assign GL Account = 5000-COGS
    Assign Cost Center = CC-MFG
FLOW: Continue
```

---

## Complete TypeScript Type Reference

```typescript
type CodingConditionCategory = "line_item_details" | "header_vendor";

interface CodingConditionDef extends Omit<SmartConditionDef, 'category'> {
  category: CodingConditionCategory;
  scope: "line" | "global";
}

interface CodingSettings {
  invoiceType: "non_po" | "po_only" | "all";
  overwriteExistingValues: boolean;
  splitAllocations: boolean;
  defaultCostCenter: string;
}

type RuleScope = "header_level" | "line_level";

interface AllocationRow {
  id: string;
  gl: string;
  costCenter: string;
  project: string;
  value: number;
}

type SplitMode = "percentage" | "fixed";

interface SplitAllocationConfig {
  mode: SplitMode;
  allocations: AllocationRow[];
}
```

---

## Integration Notes

- Coding rules run in **Phase 3** after Matching (Phase 2) has completed
- For PO invoices, coding fields not set by rules fall back to PO-inherited values
- For Non-PO invoices, missing required coding fields (GL Account, Cost Center) trigger Phase 4 exceptions
- Split allocations create sub-lines in the ERP posting document
- Tax code assignments follow the hierarchy: Rule > PO > Jurisdiction Mapping > Error
- Scope detection (`detectScope()`) automatically determines whether a rule evaluates per-line or per-header based on the condition fields used
- The `overwriteExistingValues` setting controls whether rule-assigned values replace existing coding on the invoice
