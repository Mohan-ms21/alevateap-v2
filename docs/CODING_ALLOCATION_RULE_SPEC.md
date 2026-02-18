# Coding & Allocation Rule Builder - Complete Field & Option Reference

## Overview

The Coding & Allocation Rule Builder (Phase 3 in the 6-phase invoice processing pipeline) automatically assigns GL accounts, Cost Centers, Profit Centers, Project codes, and Tax codes to invoice lines. It also supports splitting line amounts across multiple cost objects using percentage, amount, or quantity-based allocation methods. Coding rules run after Matching (Phase 2) has completed.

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

### Specialized Settings

| Setting | Options | Default | Description |
|---------|---------|---------|-------------|
| **Apply Rule To** | `Non-PO Invoices`, `PO Invoices`, `All Invoices` | Non-PO Invoices | Which invoice types the coding rule applies to |
| **Allocation Mode** | `Full Assignment`, `Split Allocation` | Full Assignment | Whether to assign to a single code or split across multiple |

**Apply Rule To — Behavior:**

| Option | When to Use | Description |
|--------|-------------|-------------|
| **Non-PO Invoices** | Most common for coding rules | Invoices without a PO need full coding from scratch |
| **PO Invoices** | Override or supplement PO-inherited data | Replace PO codes with rule-based assignments (e.g., reclassify expenses) |
| **All Invoices** | Universal coding (e.g., tax code assignment) | Applies regardless of PO status |

---

## Coding Target Fields

### Full Assignment Mode

When Allocation Mode = "Full Assignment", the rule assigns a single set of codes to all matching invoice lines:

| Field | Type | Description | Required |
|-------|------|-------------|----------|
| **GL Account** | Account lookup (searchable) | General Ledger account code | Yes |
| **Cost Center** | Cost center lookup (searchable) | Organizational cost center | No |
| **Profit Center** | Profit center lookup (searchable) | Profit center for P&L reporting | No |
| **Project / WBS** | Project lookup (searchable) | Project or Work Breakdown Structure element | No |
| **Tax Code** | Tax code dropdown | Applicable tax code | No |
| **Internal Order** | Order lookup (searchable) | Internal cost order | No |

**Inherit from PO:** For PO Invoices, any field left blank inherits the value from the matched Purchase Order line. For Non-PO Invoices, blank fields remain empty (may trigger a Phase 4 exception if required).

### Split Allocation Mode

When Allocation Mode = "Split Allocation", the rule divides the line amount across multiple cost objects:

| Field | Type | Description |
|-------|------|-------------|
| **Split Method** | Dropdown | `Percentage Split`, `Amount Split`, `Quantity-Based` |
| **Allocation Rows** | Dynamic table | One row per allocation target |

#### Allocation Row Fields

| Column | Type | Description |
|--------|------|-------------|
| **GL Account** | Account lookup | Target GL account for this allocation |
| **Cost Center** | Cost center lookup | Target cost center |
| **Profit Center** | Profit center lookup | Target profit center |
| **Project / WBS** | Project lookup | Target project |
| **Tax Code** | Tax code dropdown | Tax code for this split |
| **Allocation Value** | Number | Percentage (%), dollar amount ($), or quantity depending on method |

#### Split Methods

| Method | Input | Validation | Example |
|--------|-------|------------|---------|
| **Percentage Split** | % per row | Must total exactly 100% | 60% IT, 25% Marketing, 15% Admin |
| **Amount Split** | $ per row | Must total line amount | $5,000 IT + $3,000 Marketing + $2,000 Admin |
| **Quantity-Based** | Qty per row | Must total line quantity | 100 units to Warehouse A, 50 units to Warehouse B |

**Percentage Split Validation:**

```
Allocation Row 1: GL 6500 / CC-IT         [60%]
Allocation Row 2: GL 6200 / CC-MARKETING  [25%]
Allocation Row 3: GL 6100 / CC-ADMIN      [15%]
                                     Total: 100% (valid)
```

If percentages do not sum to 100%, the UI shows an error: "Allocation percentages must total exactly 100%. Current total: X%."

---

## IF (Conditions) Section

### Condition Categories

The Coding & Allocation rule builder organizes conditions into 3 universal categories plus 3 coding-specific categories:

#### 1. Key Categories

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Item Category** | Equals, Does Not Equal, Is In List, Is Not In List | Dropdown | Materials, Services, Expense, Asset |
| **Supplier Category** | Equals, Does Not Equal, Is In List, Is Not In List | Dropdown | Strategic, Preferred, Standard, New |
| **Total Amount** | Greater Than, Less Than, Between, Equals | Currency input | Invoice total amount |
| **GL Account** | Equals, Does Not Equal, Is In List, Is Not In List | Account lookup | Current GL account (for re-coding scenarios) |

#### 2. Operational Scope

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Company Code (Entity)** | Equals, Does Not Equal, Is In List, Is Not In List | Entity dropdown | Legal entity code |
| **Cost Center** | Equals, Does Not Equal, Is In List, Is Not In List | Cost center lookup | Current cost center |
| **Currency** | Equals, Does Not Equal, Is In List | Currency dropdown | Invoice currency |

#### 3. Specific Targets

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Supplier Name** | Equals, Does Not Equal, Contains, Is In List, Is Not In List | Text (async lookup) | Vendor name with search |
| **Contract Exists** | Is True, Is False | Boolean | Whether a contract reference exists |

#### 4. Expense Classification (Coding-Specific)

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Expense Category** | Equals, Does Not Equal, Is In List, Is Not In List | Dropdown | IT, Marketing, Office, Travel, Professional Services, Utilities, Rent, Insurance |
| **Line Description Contains** | Contains, Does Not Contain, Matches Regex | Text / Regex | Keyword matching on invoice line descriptions |

**Use Case — Keyword-Based Coding:**
```
IF Line Description Contains "software" OR "license" OR "SaaS"
THEN Set GL Account = 6500-IT-SOFTWARE
```

#### 5. Supplier Type (Coding-Specific)

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Supplier Category** | Equals, Does Not Equal, Is In List | Dropdown | Strategic, Preferred, Standard, New |
| **Supplier Type** | Equals, Does Not Equal, Is In List | Dropdown | Vendor, Contractor, Intercompany, Employee |

#### 6. PO Data (Coding-Specific — for Inheritance)

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **PO Cost Center** | Equals, Does Not Equal, Is Empty | Cost center lookup | Cost center from matched PO |
| **PO GL Account** | Equals, Does Not Equal, Is Empty | Account lookup | GL account from matched PO |

**Use Case — Override PO Coding:**
```
IF PO GL Account = "6000-GENERAL"
   AND Supplier Category = "IT Vendor"
THEN Set GL Account = 6500-IT-EXPENSE (override generic PO code)
```

---

## THEN (Actions) Section

### Coding Actions

| Action | Required Input | Description |
|--------|----------------|-------------|
| **Set GL Account** | Account lookup | Assign or override the GL account |
| **Set Cost Center** | Cost center lookup | Assign or override the cost center |
| **Set Profit Center** | Profit center lookup | Assign or override the profit center |
| **Set Project / WBS** | Project lookup | Assign or override the project code |
| **Set Tax Code** | Tax code dropdown | Assign or override the tax code |
| **Set Internal Order** | Order lookup | Assign or override the internal order |
| **Apply Split Allocation** | Allocation table | Split line across multiple cost objects |

### Tax Code Options

| Code | Label | Rate | Use Case |
|------|-------|------|----------|
| S1 | Standard Rate | Varies by jurisdiction | Default taxable goods/services |
| Z0 | Zero Rated | 0% | Export goods, inter-state in some jurisdictions |
| E1 | Exempt | 0% | Tax-exempt items (insurance, education) |
| R1 | Reverse Charge | 0% (vendor) | Cross-border services within EU |
| I1 | Input Tax | Varies | Reclaimable input tax |

**Tax Code Hierarchy:**
```
1. Explicit Tax Code from Coding Rule ← This rule
2. Tax Code from PO Line
3. Jurisdiction Tax Mapping (Global Settings)
4. Error: "Tax code required"
```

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

Coding rules evaluate at the **line level** by default. Each invoice line is independently tested against conditions:

```
Invoice with 3 lines:
  Line 1: "Microsoft 365 License" → matches IT coding rule
  Line 2: "Office Chair"          → matches Office Supplies coding rule
  Line 3: "Legal Consultation"    → matches Professional Services coding rule
```

Header-level conditions (e.g., Total Amount, Supplier Category) apply to all lines when matched.

---

## Operator Reference

### Comparison Operators

| Operator | Label | Input Required |
|----------|-------|----------------|
| equals | Equals | Yes |
| not_equals | Does Not Equal | Yes |
| gt | Greater Than | Yes (numeric) |
| lt | Less Than | Yes (numeric) |
| gte | Greater Than or Equal | Yes (numeric) |
| lte | Less Than or Equal | Yes (numeric) |
| between | Between | Yes (two values) |
| contains | Contains | Yes (text) |
| not_contains | Does Not Contain | Yes (text) |
| matches_regex | Matches Regex Pattern | Yes (pattern) |
| in_list | Is In List | Yes (multi-select) |
| not_in_list | Is Not In List | Yes (multi-select) |
| is_empty | Is Empty | No |
| is_not_empty | Is Not Empty | No |
| is_true | Is True | No |
| is_false | Is False | No |

---

## Example Rule Configurations

### Example 1: Auto-Code IT Expenses

```
Name: "IT Hardware & Software Coding"
Apply To: Non-PO Invoices

IF: Supplier Category = "IT Vendor"
    AND (Line Description Contains "software"
         OR Line Description Contains "license"
         OR Line Description Contains "hardware")
THEN:
    Set GL Account = 6500-IT-EXPENSE
    Set Cost Center = CC-IT-OPS
    Set Tax Code = S1
FLOW: Continue
```

### Example 2: Professional Services Split by Department

```
Name: "Consulting Services - Department Split"
Apply To: Non-PO Invoices
Allocation Mode: Split Allocation

IF: Expense Category = "Professional Services"
    AND Total Amount > $5,000
    AND Company Code = "1000"
THEN: Apply Split Allocation (Percentage Split)
    Row 1: GL 6200-PROF-SVCS / CC-IT       [40%]
    Row 2: GL 6200-PROF-SVCS / CC-FINANCE   [35%]
    Row 3: GL 6200-PROF-SVCS / CC-LEGAL     [25%]
FLOW: Continue
```

### Example 3: Override PO Coding for IT Reclassification

```
Name: "Reclassify Generic PO to IT Expense"
Apply To: PO Invoices

IF: PO GL Account = "6000-GENERAL"
    AND Supplier Category = "IT Vendor"
THEN:
    Set GL Account = 6500-IT-EXPENSE (override PO value)
FLOW: Continue
```

### Example 4: Tax Code Assignment by Jurisdiction

```
Name: "EU Reverse Charge for Cross-Border Services"
Apply To: All Invoices

IF: Item Category = "Services"
    AND Supplier Country Does Not Equal Company Country
    AND Company Code Is In List ["2000", "2001", "2002"] (EU entities)
THEN:
    Set Tax Code = R1 (Reverse Charge)
FLOW: Continue
```

### Example 5: Non-PO Utility Invoice Coding

```
Name: "Utility Bill Auto-Code"
Apply To: Non-PO Invoices

IF: Supplier Name Is In List ["Electric Co", "Water Authority", "Gas Corp"]
THEN:
    Set GL Account = 6800-UTILITIES
    Set Cost Center = CC-FACILITIES
    Set Tax Code = S1
FLOW: Continue
```

### Example 6: Quantity-Based Split for Multi-Warehouse Receipt

```
Name: "Multi-Warehouse Material Split"
Apply To: PO Invoices
Allocation Mode: Split Allocation

IF: Item Category = "Materials"
    AND Company Code = "1000"
THEN: Apply Split Allocation (Quantity-Based)
    Row 1: GL 5000-COGS / CC-WH-EAST   [60 units]
    Row 2: GL 5000-COGS / CC-WH-WEST   [40 units]
FLOW: Continue
```

---

## UI Status Indicators

### Coding Result Indicators

| Status | Color | Icon | Message |
|--------|-------|------|---------|
| Fully Coded | Green | CheckCircle | All lines have complete coding assignments |
| Partially Coded | Amber | AlertTriangle | Some lines are missing required coding fields |
| Uncoded | Red | XCircle | No coding rules matched — manual coding required |
| PO Inherited | Blue | Link | Coding inherited from Purchase Order |
| Rule Overridden | Amber | Unlink | PO coding was overridden by a coding rule |

### Split Allocation Validation

| State | Color | Message |
|-------|-------|---------|
| Valid Split | Green | "Allocation totals 100% — valid" |
| Invalid Split | Red | "Allocation totals X% — must equal 100%" |
| Missing Target | Amber | "Row 2 is missing a required GL Account" |

---

## Flow Control

### Default Behavior

Coding rules default to **Continue Processing** — multiple coding rules can apply to different lines on the same invoice.

### Rationale

Unlike matching (where an invoice should only match once), coding rules often need to layer. For example:
1. Rule 1 assigns GL accounts based on expense category
2. Rule 2 assigns tax codes based on jurisdiction
3. Rule 3 applies a department split for shared services

### Override

Users can change flow to **Stop Processing** if a single comprehensive coding rule should be the only one applied.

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
- Can override global rule behavior (e.g., entity-specific GL account mappings)
- **Inherited** badge shown when viewing from a company code context

### Multi-Entity Warning

When scope includes multiple entities, conditions referencing entity-specific data display a warning:

> "This condition may behave differently across company codes. Consider using entity-specific values or global identifiers."

---

## Processing Modes

Each coding rule can operate in one of three processing modes:

| Mode | Description | Use Case |
|------|-------------|----------|
| **Rule-based** | Traditional if-then logic — conditions evaluated exactly as defined | Standard coding for known expense categories |
| **AI-assisted** | AI suggests coding assignments with confidence score, human confirms | Learning phase, new suppliers, ambiguous line descriptions |
| **Agentic AI** | AI agent makes autonomous coding decisions within guardrails | High-volume coding where patterns are well-established |

### Rule-based Mode

- Conditions evaluated deterministically
- Full audit trail of coding decisions
- Best for: Compliance-critical coding, auditor-visible logic

### AI-assisted Mode

- AI analyzes line descriptions, supplier history, and context to suggest GL accounts and cost centers
- Human reviews and approves AI suggestion
- Learns from corrections over time

### Agentic AI Mode

- AI agent makes autonomous coding decisions
- Operates within guardrails (e.g., only auto-code below a certain amount threshold)
- Escalates uncertain cases

---

## Create/Edit Rule Dialog

The rule creation dialog follows the standard structure:

1. **Rule Details** (always visible) — Name, Description, Rule Type, Processing Mode, Priority, Flow Control
2. **Scope** (expandable) — Global, Company Code, or Multi-Entity
3. **Conditions** (expandable) — Smart Condition Library with category-based organization
4. **Actions** (expandable) — Coding target fields, allocation mode, split configuration
5. **Test & Validate** (expandable) — Test against sample invoices, preview coding results, impact analysis

### AI Generation Option

Toggle: **Use AI to generate rule conditions**

When enabled:
- Text input for natural language description (e.g., "Code all IT software invoices to GL 6500")
- AI suggests conditions and coding assignments
- Rule marked with AI badge (sparkles icon)

### Validation

The dialog validates:
- Required fields are populated (GL Account required for Full Assignment)
- Rule name is unique within scope
- Split allocation percentages total 100%
- Conditions are properly structured
- Scope permissions are met

---

## Integration Notes

- Coding rules run in **Phase 3** after Matching (Phase 2) has completed
- For PO invoices, coding fields not set by rules fall back to PO-inherited values
- For Non-PO invoices, missing required coding fields (GL Account, Cost Center) trigger Phase 4 exceptions
- Split allocations create sub-lines in the ERP posting document
- Tax code assignments follow the hierarchy: Rule > PO > Jurisdiction Mapping > Error
- The "Line Description Contains" condition supports keyword-based auto-coding for unstructured invoice descriptions
- Coding rules interact with the Jurisdiction Tax Mappings in Global Settings as a fallback
- AI-assisted mode can suggest coding based on historical patterns for the same supplier

---

*Last Updated: February 2026*
*Version: 2.0*
