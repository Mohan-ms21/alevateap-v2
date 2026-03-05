# Matching Rule Builder — Complete Field & Option Reference

> **Version:** 3.0  
> **Last Updated:** March 2026  
> **Phase:** 2 of 6 (Match & Calculate)  
> **Source of Truth:** `client/src/pages/BusinessRules.tsx`

---

## Overview

The Matching Rule Builder (Phase 2 in the 6-phase invoice processing pipeline) matches invoices to source documents — Purchase Orders, Goods Receipts, Inspection Reports, and Contracts — inherits PO data into the invoice, and calculates variance. Matching rules run after Data Quality (Phase 1) validation has passed.

**Default Flow Control:** Stop Processing (First Match) — processing stops on the first successful match, preventing duplicate matching.

---

## TypeScript Interfaces

```typescript
type MatchingModel = "2_way_match" | "3_way_match" | "4_way_match" | "contract_compliance";
type FreightLogic = "strict_match" | "allow_variance" | "auto_approve_small" | "po_header_buffer";

type MatchingConditionCategory = "critical_segmentation" | "operational_scope" | "specific_targets";

type ConditionInputType = "threshold" | "percentage" | "boolean" | "dropdown" | "text" | "date" | "currency" | "validation" | "supplier_lookup";

// Base interface shared across rule types
interface SmartConditionDef {
  value: string;
  label: string;
  description: string;
  category: "matching_events" | "process_flags" | "vendor_logic" | "invoice_header" | "line_item";
  inputType: ConditionInputType;
  operators?: { value: string; label: string }[];
  dropdownOptions?: { value: string; label: string }[];
  defaultOperator?: string;
  unit?: string;
  preCalculated?: boolean;
}

// Matching-specific condition definition (extends SmartConditionDef)
interface MatchingConditionDef extends Omit<SmartConditionDef, 'category'> {
  category: MatchingConditionCategory;
  matchingHint?: string;
}

// Resolved shape of MatchingConditionDef:
// {
//   value: string;
//   label: string;
//   description: string;
//   category: MatchingConditionCategory;
//   inputType: ConditionInputType;
//   operators?: { value: string; label: string }[];
//   dropdownOptions?: { value: string; label: string }[];
//   defaultOperator?: string;
//   unit?: string;
//   preCalculated?: boolean;
//   matchingHint?: string;
// }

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

---

## Default Matching Config Values

The following defaults are applied when a new Matching rule is created (`defaultMatchingConfig`):

| Field | Default Value |
|-------|---------------|
| model | `3_way_match` |
| contractSource | `""` |
| allowPartialPayments | `false` |
| aiFeatures.uomConversion | `false` |
| aiFeatures.fuzzyMatch | `false` |
| aiFeatures.fuzzyConfidence | `80` |
| tolerances.priceAmountUnder | `""` |
| tolerances.priceAmountOver | `"5.00"` ($5.00) |
| tolerances.pricePercentUnder | `""` |
| tolerances.pricePercentOver | `"2"` (2%) |
| tolerances.quantityUnit | `"percent"` |
| tolerances.quantityUnder | `""` |
| tolerances.quantityOver | `"5"` (5%) |
| tolerances.validateHeaderCharges | `true` |
| tolerances.taxAmountUnder | `""` |
| tolerances.taxAmountOver | `"1.00"` ($1.00) |
| tolerances.taxPercentUnder | `""` |
| tolerances.taxPercentOver | `"2"` (2%) |
| tolerances.freightLogic | `"strict_match"` |
| tolerances.freightVariance | `"25.00"` ($25.00) |
| tolerances.freightSmallAmount | `"50.00"` ($50.00) |
| smartWait.enabled | `false` |
| smartWait.pollingDays | `"5"` |

---

## Matching Models

| Value | Label | Description |
|-------|-------|-------------|
| `2_way_match` | 2-Way Match | Invoice vs. Purchase Order |
| `3_way_match` | 3-Way Match | Invoice vs. PO vs. Goods Receipt |
| `4_way_match` | 4-Way Match | Invoice vs. PO vs. GRN vs. Inspection |
| `contract_compliance` | Contract Compliance | Invoice vs. Contract Terms |

When `contract_compliance` is selected, a `contractSource` text field appears for contract lookup/selection (`data-testid="select-contract-source"`).

---

## IF (Conditions) Section — `matchingConditionLibrary`

Conditions are organized into 3 categories:

| Category Key | Display Label |
|--------------|---------------|
| `critical_segmentation` | Key Categories |
| `operational_scope` | Operational Scope |
| `specific_targets` | Specific Targets |

### Category: Key Categories (`critical_segmentation`)

#### Item Category

| Property | Value |
|----------|-------|
| Field key | `item_category` |
| Description | Separates Materials (3-Way) from Services (2-Way) |
| Input type | `dropdown` |
| Operators | `equals`, `not_equals` (does not equal) |
| Default operator | `equals` |
| Matching hint | "IF Item Category = 'Service', THEN 2-Way Match" |

**Dropdown options:**

| Value | Label |
|-------|-------|
| `material` | Material |
| `service` | Service |
| `asset` | Asset |
| `consumable` | Consumable |

#### Supplier Category

| Property | Value |
|----------|-------|
| Field key | `supplier_category` |
| Description | Separates trusted partners from risky ones |
| Input type | `dropdown` |
| Operators | `equals`, `in` (is one of) |
| Default operator | `equals` |
| Matching hint | "IF Supplier Cat = 'Strategic', THEN Allow 5% Tolerance" |

**Dropdown options:**

| Value | Label |
|-------|-------|
| `strategic` | Strategic Partner |
| `preferred` | Preferred Supplier |
| `standard` | Standard |
| `one_time` | One-Time Vendor |
| `high_risk` | High Risk |

#### Total Amount

| Property | Value |
|----------|-------|
| Field key | `total_amount` |
| Description | Risk management based on invoice value |
| Input type | `currency` |
| Operators | `gt` (>), `gte` (>=), `lt` (<), `lte` (<=), `equals` (=) |
| Default operator | `gt` |
| Unit | `$` |
| Matching hint | "IF Amount > $100k, THEN Strict Match (0% Tolerance)" |

#### GL Account

| Property | Value |
|----------|-------|
| Field key | `gl_account` |
| Description | Specific expense types (e.g., Software) |
| Input type | `text` |
| Operators | `equals`, `starts_with`, `contains` |
| Default operator | `starts_with` |
| Matching hint | "IF GL Account starts with '6' (Software), THEN 2-Way" |

### Category: Operational Scope (`operational_scope`)

#### Company Code (Entity)

| Property | Value |
|----------|-------|
| Field key | `company_code` |
| Description | US vs. Canada rules |
| Input type | `dropdown` |
| Operators | `equals`, `in` (is one of) |
| Default operator | `equals` |

**Dropdown options:**

| Value | Label |
|-------|-------|
| `US01` | US01 - United States |
| `CA01` | CA01 - Canada |
| `UK01` | UK01 - United Kingdom |
| `DE01` | DE01 - Germany |
| `FR01` | FR01 - France |

#### Cost Center

| Property | Value |
|----------|-------|
| Field key | `cost_center` |
| Description | Marketing Dept has looser rules than Manufacturing |
| Input type | `dropdown` |
| Operators | `equals`, `in` (is one of), `starts_with` |
| Default operator | `equals` |

**Dropdown options:**

| Value | Label |
|-------|-------|
| `CC-MKT` | CC-MKT - Marketing |
| `CC-MFG` | CC-MFG - Manufacturing |
| `CC-IT` | CC-IT - Information Technology |
| `CC-HR` | CC-HR - Human Resources |
| `CC-FIN` | CC-FIN - Finance |
| `CC-OPS` | CC-OPS - Operations |

#### Currency

| Property | Value |
|----------|-------|
| Field key | `currency` |
| Description | Allow higher tolerance for FX (Foreign Exchange) variances |
| Input type | `dropdown` |
| Operators | `equals`, `not_equals` (does not equal) |
| Default operator | `equals` |

**Dropdown options:**

| Value | Label |
|-------|-------|
| `USD` | USD - US Dollar |
| `EUR` | EUR - Euro |
| `GBP` | GBP - British Pound |
| `CAD` | CAD - Canadian Dollar |
| `JPY` | JPY - Japanese Yen |
| `CNY` | CNY - Chinese Yuan |

### Category: Specific Targets (`specific_targets`)

#### Supplier Name

| Property | Value |
|----------|-------|
| Field key | `supplier_name` |
| Description | Special rule just for a specific supplier |
| Input type | `text` |
| Operators | `equals`, `contains`, `starts_with` |
| Default operator | `equals` |
| Matching hint | "Special rule just for Dell, Microsoft, etc." |

#### Contract Exists

| Property | Value |
|----------|-------|
| Field key | `contract_exists` |
| Description | If a contract is linked, use the Compliance Model |
| Input type | `boolean` |
| Matching hint | "IF Contract linked, THEN use Contract Compliance Model" |

---

## UI Layout: Strategy Tab vs Tolerances Tab

The Matching rule configuration uses a tabbed layout:

### Strategy Tab (`data-testid="tab-strategy"`)

Contains:
- **Matching Model** selector (2-Way, 3-Way, 4-Way, Contract Compliance)
- **Contract Source** field (visible only when model is `contract_compliance`)
- **Allow Partial Payments** toggle
- **AI Features** section (UoM Conversion, Fuzzy Match)
- **Smart Wait** configuration

### Tolerances Tab (`data-testid="tab-tolerances"`)

Contains:
- **Price Tolerance** (Amount Over/Under $, Percentage Over/Under %)
- **Quantity Tolerance** (Unit: percent or units, Over/Under values)
- **Validate Header Charges** toggle
- **Tax Tolerance** (Amount Over/Under $, Percentage Over/Under %)
- **Freight Logic** selector and related configuration

---

## Tolerance Settings

### Price Tolerance

| Field | Type | Default | data-testid |
|-------|------|---------|-------------|
| Amount Under ($) | Currency input | `""` (not set) | `input-price-amount-under` |
| Amount Over ($) | Currency input | `$5.00` | `input-price-amount-over` |
| Percent Under (%) | Percentage input | `""` (not set) | `input-price-percent-under` |
| Percent Over (%) | Percentage input | `2%` | `input-price-percent-over` |

### Quantity Tolerance

| Field | Type | Default | data-testid |
|-------|------|---------|-------------|
| Unit | Toggle: `percent` or `units` | `percent` | `btn-quantity-percent`, `btn-quantity-units` |
| Under | Numeric input | `""` (not set) | `input-quantity-under` |
| Over | Numeric input | `5` (5%) | `input-quantity-over` |

### Tax Tolerance

| Field | Type | Default | data-testid |
|-------|------|---------|-------------|
| Amount Under ($) | Currency input | `""` (not set) | `input-tax-amount-under` |
| Amount Over ($) | Currency input | `$1.00` | `input-tax-amount-over` |
| Percent Under (%) | Percentage input | `""` (not set) | `input-tax-percent-under` |
| Percent Over (%) | Percentage input | `2%` | `input-tax-percent-over` |

### Validate Header Charges

| Field | Type | Default | data-testid |
|-------|------|---------|-------------|
| Validate Header Charges | Boolean toggle | `true` | `switch-validate-header-charges` |

### Freight Logic

| Value | Label | Additional Config | data-testid |
|-------|-------|-------------------|-------------|
| `strict_match` | Strict Match | No additional config | `radio-freight-strict` |
| `allow_variance` | Allow Variance | `freightVariance` amount input (default: $25.00) | `radio-freight-variance`, `input-freight-variance` |
| `auto_approve_small` | Auto-Approve Small | `freightSmallAmount` threshold input (default: $50.00) | `radio-freight-small`, `input-freight-small` |
| `po_header_buffer` | PO Header Buffer | Uses PO header-level freight allowance | `radio-freight-po-buffer` |

---

## AI Features

### UoM Conversion

| Property | Value |
|----------|-------|
| Type | Boolean toggle |
| Default | `false` (Off) |
| Description | AI converts mismatched Units of Measure (e.g., "each" vs. "EA", "dozen" vs. "12 units") |
| data-testid | `switch-uom-conversion` |

### Fuzzy Description Match

| Property | Value |
|----------|-------|
| Type | Boolean toggle + Confidence slider |
| Default toggle | `false` (Off) |
| Default confidence | `80%` |
| Confidence range | 50–100% |
| Description | AI uses ML to match line descriptions even when wording differs (e.g., "Dell XPS Laptop" vs. "LAPTOP-DELL-XPS15") |
| Toggle data-testid | `switch-fuzzy-match` |
| Slider data-testid | `slider-fuzzy-confidence` |

---

## Smart Wait

| Field | Type | Default | Description | data-testid |
|-------|------|---------|-------------|-------------|
| Enabled | Boolean toggle | `false` | Activate wait-for-GRN behavior | `switch-smart-wait` |
| Polling Days | Number (string), range 1–30 | `"5"` | Maximum business days to wait for GRN arrival | `input-polling-days` |

---

## Strategy Tab Additional Controls

| Field | Type | Default | data-testid |
|-------|------|---------|-------------|
| Allow Partial Payments | Boolean checkbox | `false` | `checkbox-allow-partial-payments` |

---

## THEN (Actions) Section — `actionOptions.matching`

| Action Value | Label |
|--------------|-------|
| `match_po` | Match with Purchase Order |
| `match_receipt` | Match with Receipt |
| `three_way_match` | Perform 3-way match |
| `tolerance_check` | Apply tolerance matching |

---

## Condition Logic

### Combinators

| Combinator | Description |
|------------|-------------|
| `AND` (Match ALL) | All conditions in the group must be true |
| `OR` (Match ANY) | At least one condition must be true |

### Nested Groups

- Groups can be nested to create complex logic
- Each group has its own combinator (AND/OR)
- Groups contain both individual conditions and sub-groups

---

## Flow Control

### Default Behavior

Matching rules default to **Stop Processing (First Match)** — when a match is found, remaining matching rules in Phase 2 are skipped.

### Rationale

An invoice should only match once. If the first matching rule finds a valid match (e.g., 3-Way for materials), there is no need to evaluate subsequent rules (e.g., 2-Way for services).

### Override

Users can change flow to **Continue Processing (Run All)** if they need multiple matching rules to evaluate (uncommon but supported for complex multi-PO scenarios).

---

## Scope & Multi-Tenancy

### Scope Types

| Scope Type | Description |
|------------|-------------|
| `global` | Rule applies to all company codes |
| `specific` | Rule applies to selected company codes |

### Entity Scope Interface

```typescript
type EntityScopeType = "global" | "specific";

interface EntityScope {
  type: EntityScopeType;
  companyCodes: string[];
  erpSystems: string[];
}
```

Default: `{ type: "global", companyCodes: [], erpSystems: [] }`

### Available Company Entity Options

| Value | Label | Region | ERP System |
|-------|-------|--------|------------|
| `US-100` | US-100 - US Operations | North America | SAP |
| `US-200` | US-200 - US West Coast | North America | SAP |
| `CA-100` | CA-100 - Canada Operations | North America | SAP |
| `DE-100` | DE-100 - Germany HQ | Europe | SAP |
| `DE-200` | DE-200 - Germany South | Europe | SAP |
| `UK-100` | UK-100 - United Kingdom | Europe | Oracle |
| `FR-100` | FR-100 - France Operations | Europe | Oracle |
| `JP-100` | JP-100 - Japan Operations | Asia Pacific | NetSuite |
| `AU-100` | AU-100 - Australia | Asia Pacific | NetSuite |

### ID-Based Condition Warning

When scope includes multiple entities, conditions referencing ID-based fields display a warning. The following fields trigger the warning:

`vendor_id`, `supplier_id`, `gl_account`, `cost_center`, `project_code`, `po_number`, `contract_id`, `material_number`, `asset_number`

---

## Processing Modes

Each matching rule can operate in one of three processing modes:

| Mode | Description |
|------|-------------|
| **Rule-based** | Traditional if-then logic — conditions evaluated deterministically |
| **AI-assisted** | AI suggests matches with confidence score, human reviews and confirms |
| **Agentic AI** | AI agent makes autonomous matching decisions within guardrails |

---

## data-testid Attributes

The following `data-testid` attributes are used for matching rule UI elements:

| Element | data-testid |
|---------|-------------|
| Matching phase tab | `tab-matching` |
| Matching config panel | `matching-config-panel` |
| Strategy tab | `tab-strategy` |
| Tolerances tab | `tab-tolerances` |
| 2-Way Match radio | `radio-2-way-match` |
| 3-Way Match radio | `radio-3-way-match` |
| 4-Way Match radio | `radio-4-way-match` |
| Contract Compliance radio | `radio-contract-compliance` |
| Contract Source selector | `select-contract-source` |
| Allow Partial Payments checkbox | `checkbox-allow-partial-payments` |
| Smart Wait toggle | `switch-smart-wait` |
| Polling Days input | `input-polling-days` |
| UoM Conversion toggle | `switch-uom-conversion` |
| Fuzzy Match toggle | `switch-fuzzy-match` |
| Fuzzy Confidence slider | `slider-fuzzy-confidence` |
| Price Amount Under input | `input-price-amount-under` |
| Price Amount Over input | `input-price-amount-over` |
| Price Percent Under input | `input-price-percent-under` |
| Price Percent Over input | `input-price-percent-over` |
| Quantity Unit: Percent button | `btn-quantity-percent` |
| Quantity Unit: Units button | `btn-quantity-units` |
| Quantity Under input | `input-quantity-under` |
| Quantity Over input | `input-quantity-over` |
| Validate Header Charges toggle | `switch-validate-header-charges` |
| Tax Amount Under input | `input-tax-amount-under` |
| Tax Amount Over input | `input-tax-amount-over` |
| Tax Percent Under input | `input-tax-percent-under` |
| Tax Percent Over input | `input-tax-percent-over` |
| Freight: Strict Match radio | `radio-freight-strict` |
| Freight: Allow Variance radio | `radio-freight-variance` |
| Freight Variance input | `input-freight-variance` |
| Freight: Auto-Approve Small radio | `radio-freight-small` |
| Freight Small Amount input | `input-freight-small` |
| Freight: PO Header Buffer radio | `radio-freight-po-buffer` |

---

## Example Rule Configurations

### Standard 3-Way Match for Materials

```
Name: "Standard PO Invoice - 3-Way Match"
Matching Model: 3_way_match

IF: Item Category equals "material"
    AND Total Amount > $10,000
    AND Supplier Category equals "standard"

TOLERANCES:
    Price Over: $5.00 or 2%
    Quantity Over: 5%
    Tax Over: $1.00 or 2%
    Freight Logic: strict_match

SMART WAIT: Enabled, 5 days
FLOW: Stop Processing (First Match)
```

### Service Invoice 2-Way Match

```
Name: "Service Invoice Match"
Matching Model: 2_way_match

IF: Item Category equals "service"
    AND Contract Exists = true

TOLERANCES:
    Price Over: $5.00 or 5%
    Quantity Over: 100%
    Tax Over: $5.00

SMART WAIT: Disabled
AI: Fuzzy Match ON (80% confidence)
FLOW: Stop Processing (First Match)
```

### Contract Compliance for Strategic Partners

```
Name: "MSA Contract Validation"
Matching Model: contract_compliance
Contract Source: [selected contract]

IF: Contract Exists = true
    AND Supplier Category is one of ["strategic", "preferred"]

AI: UoM Conversion ON
FLOW: Stop Processing (First Match)
```

---

## Integration Notes

- Matching rules run in **Phase 2** after Data Quality validation (Phase 1) has passed
- Successfully matched invoices inherit PO data before proceeding to Phase 3 (Coding & Allocation)
- Tolerance violations create exception records visible in the Resolution Center
- Smart Wait uses system-level polling; no external scheduler required
- AI Fuzzy Matching leverages the same ML models used by the Agent Cockpit
- The `allowPartialPayments` toggle in MatchingConfig enables partial payment matching against POs
