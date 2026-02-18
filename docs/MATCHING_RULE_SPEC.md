# Matching Rule Builder - Complete Field & Option Reference

## Overview

The Matching Rule Builder (Phase 2 in the 6-phase invoice processing pipeline) matches invoices to source documents — Purchase Orders, Goods Receipts, Inspection Reports, and Contracts — inherits PO data into the invoice, and calculates variance. Matching rules run after Data Quality (Phase 1) validation has passed.

**Default Flow Control:** Stop Processing (First Match) — processing stops on the first successful match, preventing duplicate matching.

---

## Rule Configuration Structure

### Basic Information

| Field | Type | Description |
|-------|------|-------------|
| Rule Name | Text | Descriptive name for the rule (e.g., "Standard 3-Way Match for Materials") |
| Description | Text (optional) | Detailed explanation of the matching strategy |
| Priority | Number | Execution order (1-100, lower = runs first) |
| Active | Toggle | Whether the rule is currently enforced |

### Specialized Settings

| Setting | Options | Default | Description |
|---------|---------|---------|-------------|
| **Matching Model** | `2-Way Match`, `3-Way Match`, `4-Way Match`, `Contract Compliance` | 2-Way Match | Determines which source documents are compared |
| **Apply Rule To** | `PO Invoices`, `Non-PO Invoices`, `All Invoices` | PO Invoices | Which invoice types the matching rule applies to |

---

## Matching Models

### 2-Way Match (Invoice vs. Purchase Order)

| Comparison | Description |
|------------|-------------|
| Invoice ↔ PO | Validates price, quantity, and line items against the Purchase Order |

**Use Case:** Service invoices where no physical goods are received (consulting, SaaS subscriptions, professional services).

**What is Compared:**

| Field | Invoice Value | PO Value | Tolerance Applied |
|-------|---------------|----------|-------------------|
| Unit Price | From invoice line | From PO line | Price Tolerance |
| Quantity | From invoice line | From PO line | Quantity Tolerance |
| Tax Amount | From invoice header/line | From PO header/line | Tax Tolerance |
| Total Amount | Calculated | Calculated | Derived from line tolerances |

### 3-Way Match (Invoice vs. PO vs. Goods Receipt)

| Comparison | Description |
|------------|-------------|
| Invoice ↔ PO | Price and line item validation |
| Invoice ↔ GRN | Quantity received validation |
| PO ↔ GRN | Cross-reference for completeness |

**Use Case:** Material/goods invoices where physical receipt confirmation is required before payment.

**Additional Comparison:**

| Field | Invoice Value | GRN Value | Tolerance Applied |
|-------|---------------|-----------|-------------------|
| Quantity Received | From invoice line | From GRN line | Quantity Tolerance |
| Delivery Date | From invoice | From GRN | N/A (informational) |

### 4-Way Match (Invoice vs. PO vs. GRN vs. Inspection)

| Comparison | Description |
|------------|-------------|
| Invoice ↔ PO | Price and line item validation |
| Invoice ↔ GRN | Quantity received validation |
| GRN ↔ Inspection | Quality acceptance validation |

**Use Case:** Quality-controlled procurement (pharmaceuticals, aerospace components, food products) where goods must pass inspection before payment is released.

**Additional Comparison:**

| Field | GRN Value | Inspection Value | Notes |
|-------|-----------|------------------|-------|
| Accepted Quantity | From GRN line | From inspection report | Only accepted quantity qualifies for payment |
| Inspection Status | N/A | Pass / Fail / Conditional | Conditional requires manual review |
| Rejection Quantity | N/A | From inspection report | Rejected items excluded from match |

### Contract Compliance (Invoice vs. Contract Terms)

| Comparison | Description |
|------------|-------------|
| Invoice ↔ Contract | Validates against negotiated contract terms and pricing |

**Use Case:** Ongoing service agreements, blanket purchase agreements, master service agreements (MSAs).

**Configuration:**

| Field | Type | Description |
|-------|------|-------------|
| **Contract Source** | Contract lookup | Search and select the contract to validate against |
| **Validate Pricing** | Toggle | Compare invoice unit prices against contract rates |
| **Validate Terms** | Toggle | Check payment terms match contract |
| **Validate Period** | Toggle | Ensure invoice falls within contract validity period |
| **Validate Scope** | Toggle | Verify line items are within contracted services/items |

---

## AI Features

| Feature | Type | Description | Configuration |
|---------|------|-------------|---------------|
| **UoM Conversion** | Toggle | AI converts mismatched Units of Measure (e.g., "each" vs. "EA", "dozen" vs. "12 units") | On/Off |
| **Fuzzy Matching** | Toggle + Slider | AI uses ML to match line descriptions even when wording differs (e.g., "Dell XPS Laptop" vs. "LAPTOP-DELL-XPS15") | On/Off + Confidence Threshold (0-100%) |

### Fuzzy Matching Confidence

| Threshold Range | Behavior |
|-----------------|----------|
| 0-50% | Very aggressive matching — high false positive risk |
| 50-75% | Moderate matching — good for standardized vendors |
| 75-90% | Conservative matching — recommended for most scenarios |
| 90-100% | Strict matching — near-exact descriptions required |

---

## IF (Conditions) Section

### Condition Categories

The Matching rule builder organizes conditions into 3 universal categories plus 3 matching-specific categories:

#### 1. Key Categories

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Item Category** | Equals, Does Not Equal, Is In List, Is Not In List | Dropdown | Materials, Services, Expense, Asset |
| **Supplier Category** | Equals, Does Not Equal, Is In List, Is Not In List | Dropdown | Strategic, Preferred, Standard, New |
| **Total Amount** | Greater Than, Less Than, Between, Equals | Currency input | Invoice total amount |
| **GL Account** | Equals, Does Not Equal, Is In List, Is Not In List | Account lookup | General Ledger account code |

#### 2. Operational Scope

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Company Code (Entity)** | Equals, Does Not Equal, Is In List, Is Not In List | Entity dropdown | Legal entity code (e.g., 1000 - US Operations) |
| **Cost Center** | Equals, Does Not Equal, Is In List, Is Not In List | Cost center lookup | Organizational cost center |
| **Currency** | Equals, Does Not Equal, Is In List | Currency dropdown | Invoice currency (USD, EUR, GBP, etc.) |

#### 3. Specific Targets

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Supplier Name** | Equals, Does Not Equal, Contains, Is In List, Is Not In List | Text (async lookup) | Vendor name with search |
| **Contract Exists** | Is True, Is False | Boolean | Whether a contract reference exists on the invoice |

#### 4. PO Reference (Matching-Specific)

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **PO Number Exists** | Is True, Is False | Boolean | Whether a PO number is present on the invoice |
| **PO Status** | Equals, Does Not Equal, Is In List | Dropdown | Open, Partially Received, Fully Received, Closed, Cancelled |

#### 5. Receipt Status (Matching-Specific)

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **GRN Exists** | Is True, Is False | Boolean | Whether a Goods Receipt Note has been posted |
| **GRN Date** | Is Before, Is After, Is Within Days | Date/Number | Goods receipt posting date |

#### 6. Contract Reference (Matching-Specific)

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Contract ID** | Is Empty, Is Not Empty, Equals | Text | Contract identifier |
| **Contract Type** | Equals, Does Not Equal, Is In List | Dropdown | Blanket PO, MSA, Service Agreement, Lease |

---

## Tolerance Settings

Tolerances define acceptable variance ranges. Variances within tolerance result in a match; variances outside tolerance trigger exceptions or hold the invoice.

### Price Tolerance

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| **Amount ($)** | Currency input (optional) | Absolute allowed price difference per unit | $2.00 — unit price can differ by up to $2 |
| **Percentage (%)** | Percentage input (optional) | Relative allowed price difference per unit | 5% — unit price can differ by up to 5% |

**Evaluation Logic:** If both Amount and Percentage are specified, the system uses **whichever is more permissive** (OR logic). If only one is set, that threshold applies.

### Quantity Tolerance

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| **Percentage (%)** | Percentage input | Allowed quantity variance from PO | 10% — can receive 10% more or less than ordered |

**Direction:** Tolerance applies in both directions (over-delivery and under-delivery).

### Tax Tolerance

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| **Amount ($)** | Currency input | Allowed absolute tax difference | $1.00 — tax can differ by up to $1.00 per line |

### Freight & Tax Exclusion

| Setting | Type | Description |
|---------|------|-------------|
| **Exclude Freight & Tax** | Toggle | When enabled, freight charges and tax amounts are excluded from tolerance calculations |

### Freight Logic

| Option | Description | Configuration |
|--------|-------------|---------------|
| **Strict Match** | Freight must match PO exactly | No additional config |
| **Fixed Cap** | Allow up to a fixed freight amount | Dollar amount input (e.g., $50.00) |
| **PO Header Buffer** | Use PO header-level freight allowance | Reads from PO header field |

---

## Smart Wait Feature

Smart Wait enables the system to "park" an invoice when a required Goods Receipt has not yet been posted, rather than immediately raising an exception.

### Configuration

| Field | Type | Description | Default |
|-------|------|-------------|---------|
| **Enable Smart Wait** | Toggle | Activate wait-for-GRN behavior | Off |
| **Polling Days** | Number (1-30) | Maximum days to wait for GRN arrival | 5 |
| **Timeout Action** | Dropdown | Action when wait period expires | Raise Exception |

### Timeout Action Options

| Action | Description | Additional Config |
|--------|-------------|-------------------|
| **Raise Exception** | Creates an exception record for manual review | Exception routed to matching rule's assignee |
| **Email Warehouse Manager** | Sends notification to warehouse team | Warehouse Manager email resolved from org data |

### Smart Wait Behavior

```
1. Invoice arrives with PO reference
2. System looks up GRN for PO
3. GRN NOT found → Smart Wait activates
4. Invoice parked in "Awaiting Goods Receipt" status
5. System polls daily for GRN arrival
6. IF GRN arrives within polling window:
   → Resume matching (3-Way or 4-Way)
7. IF polling window expires:
   → Execute Timeout Action
```

### Smart Wait Status Indicators

| Status | Description | Color |
|--------|-------------|-------|
| Awaiting GRN | Invoice parked, polling active | Blue |
| GRN Received | GRN found, matching resumed | Green |
| Wait Expired | Polling window expired, timeout action triggered | Amber |

---

## THEN (Actions) Section

### Match Actions

| Action | Description | Status Impact |
|--------|-------------|---------------|
| **Mark as Matched** | Invoice successfully matched to source documents | Matched — proceeds to Phase 3 |
| **Route for Variance Approval** | Match found but variance outside tolerance | Exception created, routed to approver |
| **Hold for GRN** | PO found but no goods receipt (triggers Smart Wait) | Awaiting GRN — parked |
| **Reject with Reason** | Match fails completely | Rejected — returned to sender |
| **Request Clarification** | Ambiguous match, needs vendor input | On Hold — notification sent to vendor |

### Match Result Statuses

| Result | Description | Next Phase |
|--------|-------------|------------|
| **Full Match** | All lines match within tolerance | Phase 3: Coding & Allocation |
| **Partial Match** | Some lines match, others do not | Exception for unmatched lines |
| **Within Tolerance** | Match found with variance inside allowed range | Phase 3: Coding & Allocation |
| **Over Tolerance** | Match found but variance exceeds allowed range | Exception created |
| **No Match** | No matching PO/GRN/Contract found | Exception or reject |

---

## PO Data Inheritance

When a match is successful, the system automatically inherits data from the Purchase Order into the invoice:

| Inherited Field | Source | Description |
|-----------------|--------|-------------|
| GL Account | PO Line | General ledger account from PO |
| Cost Center | PO Line | Cost center assignment from PO |
| Profit Center | PO Line | Profit center from PO |
| Project/WBS | PO Line | Project or WBS element from PO |
| Tax Code | PO Line | Tax code from PO |
| Payment Terms | PO Header | Payment terms from PO |
| Delivery Terms | PO Header | Incoterms from PO |
| Plant / Storage Location | PO Line | Receiving location from PO |

**Override Behavior:** Inherited values can be overridden by Coding & Allocation rules in Phase 3 if needed.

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
| in_list | Is In List | Yes (multi-select) |
| not_in_list | Is Not In List | Yes (multi-select) |

### Boolean Operators

| Operator | Label | Input Required |
|----------|-------|----------------|
| is_true | Is True | No |
| is_false | Is False | No |
| is_empty | Is Empty | No |
| is_not_empty | Is Not Empty | No |

---

## Example Rule Configurations

### Example 1: Standard 3-Way Match for Materials

```
Name: "Standard PO Invoice - 3-Way Match"
Matching Model: 3-Way Match
Apply To: PO Invoices

IF: PO Number Exists = True
    AND Item Category = "Materials"
TOLERANCES:
    Price: 2% or $2.00
    Quantity: 0%
    Tax: $1.00
    Exclude Freight & Tax: On
SMART WAIT: Enabled, 5 days, Timeout: Raise Exception
FLOW: Stop Processing (first match wins)
```

### Example 2: Service Invoice 2-Way Match

```
Name: "Service Invoice Match"
Matching Model: 2-Way Match
Apply To: PO Invoices

IF: Item Category = "Services"
    AND PO Number Exists = True
TOLERANCES:
    Price: 5%
    Quantity: 100% (services often billed differently)
    Tax: $5.00
SMART WAIT: Disabled (no GRN needed for services)
FLOW: Stop Processing
```

### Example 3: Contract Compliance for Recurring Services

```
Name: "MSA Contract Validation"
Matching Model: Contract Compliance
Apply To: All Invoices

IF: Contract Exists = True
    AND Contract Type = "MSA"
    AND Supplier Category Is In List ["Strategic", "Preferred"]
CONTRACT VALIDATION:
    Validate Pricing: On
    Validate Terms: On
    Validate Period: On
    Validate Scope: On
FLOW: Stop Processing
```

### Example 4: High-Value 4-Way Match with Inspection

```
Name: "Quality-Controlled Materials Match"
Matching Model: 4-Way Match
Apply To: PO Invoices

IF: Item Category = "Materials"
    AND Total Amount > $10,000
    AND Supplier Category = "Strategic"
TOLERANCES:
    Price: 1%
    Quantity: 0%
    Tax: $1.00
    Freight Logic: Strict Match
SMART WAIT: Enabled, 7 days, Timeout: Email Warehouse Manager
FLOW: Stop Processing
```

### Example 5: Fuzzy Match for Non-Standard Descriptions

```
Name: "IT Equipment with Fuzzy Matching"
Matching Model: 3-Way Match
Apply To: PO Invoices

IF: Supplier Category = "IT Vendor"
    AND PO Number Exists = True
AI FEATURES:
    UoM Conversion: On
    Fuzzy Matching: On (Confidence: 80%)
TOLERANCES:
    Price: 3%
    Quantity: 5%
    Tax: $2.00
FLOW: Stop Processing
```

---

## UI Status Indicators

### Match Result Indicators

| Result | Color | Icon | Message |
|--------|-------|------|---------|
| Full Match | Green | CheckCircle | Invoice fully matched to PO/GRN within tolerance |
| Within Tolerance | Green | CheckCircle | Matched with acceptable variance |
| Over Tolerance | Amber | AlertTriangle | Variance exceeds allowed tolerance — exception created |
| No Match | Red | XCircle | No matching source document found |
| Awaiting GRN | Blue | Clock | Smart Wait active — polling for Goods Receipt |
| Partial Match | Amber | AlertTriangle | Some lines matched, others require review |

### Tolerance Visualization

When configuring tolerances, the UI shows a visual indicator:

```
Price Tolerance: [$2.00] or [5%]
├── Within: Green zone — auto-accepted
├── Over: Amber zone — exception created
└── Way Over (>2x tolerance): Red zone — reject recommended
```

---

## Flow Control

### Default Behavior

Matching rules default to **Stop Processing** — when a match is found, remaining matching rules in Phase 2 are skipped.

### Rationale

An invoice should only match once. If the first matching rule finds a valid match (e.g., 3-Way for materials), there is no need to evaluate subsequent rules (e.g., 2-Way for services).

### Override

Users can change flow to **Continue Processing** if they need multiple matching rules to evaluate (uncommon but supported for complex multi-PO scenarios).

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
- Cannot be overridden at the company code level

**Company Code Scope:**

| Field | Type | Description |
|-------|------|-------------|
| Company Code | Entity dropdown | Select single company code |
| ERP System | Read-only | Associated ERP system (if applicable) |

**Multi-Entity (Specific) Scope:**

| Field | Type | Description |
|-------|------|-------------|
| Scope Type | Radio buttons | Global or Specific |
| Company Codes | Multi-select checkboxes | Available when "Specific" is selected |
| ERP Systems | Multi-select checkboxes | Filter company codes by ERP system (SAP, Oracle, NetSuite, Dynamics) |
| Apply Uniformly | Toggle | Same rule logic for all selected entities |

### Inheritance Model

```
Global Rules (base)
    └── Company Code Rules (override/extend)
         └── Invoice-Specific Rules (runtime)
```

- Company code rules execute **after** global rules
- Can override global rule behavior
- **Inherited** badge shown when viewing from a company code context
- Lock icon indicates non-editable inherited rules

### Multi-Entity Warning

When scope includes multiple entities, conditions referencing entity-specific data display a warning:

> "This condition may behave differently across company codes. Consider using entity-specific values or global identifiers."

---

## Processing Modes

Each matching rule can operate in one of three processing modes:

| Mode | Description | Use Case |
|------|-------------|----------|
| **Rule-based** | Traditional if-then logic — conditions evaluated exactly as defined | Predictable, auditable matching for compliance-critical scenarios |
| **AI-assisted** | AI suggests matches with confidence score, human reviews and confirms | Learning phase, complex matching scenarios, edge cases |
| **Agentic AI** | AI agent makes autonomous matching decisions within guardrails | High-volume, low-risk matching where patterns are well-established |

### Rule-based Mode

- Conditions evaluated deterministically
- Full audit trail of rule execution
- No AI intervention
- Best for: Compliance-critical rules, auditor-visible logic

### AI-assisted Mode

- AI analyzes invoice and PO context, suggests matches with confidence score
- Human reviews and approves AI suggestion
- Confidence threshold setting determines auto-accept level
- Explanation of AI reasoning provided
- Learns from human decisions over time

### Agentic AI Mode

- AI agent makes autonomous matching decisions
- Operates within defined guardrails (maximum decision amount, required confidence level)
- Escalates uncertain cases to human reviewers
- Self-optimizes over time based on outcomes
- Audit sampling rate applies

---

## Create/Edit Rule Dialog

The rule creation dialog follows the standard structure:

1. **Rule Details** (always visible) — Name, Description, Rule Type, Processing Mode, Priority, Flow Control
2. **Scope** (expandable) — Global, Company Code, or Multi-Entity
3. **Conditions** (expandable) — Smart Condition Library with category-based organization
4. **Actions** (expandable) — Matching-specific actions (model, tolerances, Smart Wait)
5. **Test & Validate** (expandable) — Test against sample invoices, preview match results, impact analysis

### AI Generation Option

Toggle: **Use AI to generate rule conditions**

When enabled:
- Text input appears for natural language description (e.g., "Match all PO invoices for materials with 2% price tolerance")
- AI suggests conditions based on description
- User can refine or accept suggestions
- Rule marked with AI badge (sparkles icon)

### Validation

The dialog validates:
- Required fields are populated
- Rule name is unique within scope
- Conditions are properly structured
- Matching model is compatible with selected conditions
- Tolerance values are within valid ranges
- Scope permissions are met

---

## Integration Notes

- Matching rules run in **Phase 2** after Data Quality validation (Phase 1) has passed
- Successfully matched invoices inherit PO data before proceeding to Phase 3 (Coding & Allocation)
- Tolerance violations create exception records that appear in the Resolution Center
- Smart Wait uses system-level polling; no external scheduler required
- AI Fuzzy Matching leverages the same ML models used by the Agent Cockpit
- Contract Compliance matching validates against the active contract version
- 4-Way Match requires integration with the Quality Management module for inspection data
- Freight Logic settings interact with the Global Settings "Exclude Freight & Tax" toggle

---

*Last Updated: February 2026*
*Version: 2.0*
