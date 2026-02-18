# Auto-Approval Rule Builder - Complete Field & Option Reference

## Overview

The Auto-Approval Rule Builder (Phase 5 in the 6-phase invoice processing pipeline) enables invoices that meet defined criteria to be approved automatically without human intervention. Auto-approved invoices bypass Phase 6 (Approval Routing) entirely and proceed directly to ERP posting. This phase is the primary driver of "touchless processing" — the key KPI for AP automation efficiency.

**Default Flow Control:** Stop Processing (First Match) — the first qualifying auto-approval rule applies, and no further auto-approval rules are evaluated.

**Safety Boundary:** Auto-approval rules operate within the system-wide safety nets configured in Global Settings > Approval Governance (daily value limits, daily count limits, circuit breaker). Individual rule guardrails provide an additional layer of control.

---

## Rule Configuration Structure

### Basic Information

| Field | Type | Description |
|-------|------|-------------|
| Rule Name | Text | Descriptive name for the rule (e.g., "Auto-Approve Low-Value Preferred Vendor Invoices") |
| Description | Text (optional) | Detailed explanation of the approval criteria and business justification |
| Priority | Number | Execution order (1-100, lower = runs first) |
| Active | Toggle | Whether the rule is currently enforced |

### Specialized Settings

| Setting | Options | Default | Description |
|---------|---------|---------|-------------|
| **Audit Sampling Rate** | 0% - 25% | 5% | Percentage of qualifying invoices randomly routed for manual review instead of auto-approval |

---

## Guardrails

Guardrails are per-rule safety limits that prevent any single auto-approval rule from processing beyond defined thresholds. These operate **in addition to** system-wide safety nets.

### Per-Rule Guardrails

| Field | Type | Description | Default |
|-------|------|-------------|---------|
| **Safety Cap (Max Amount)** | Currency input | Maximum invoice amount this rule can auto-approve | No limit |
| **Daily Value Limit** | Currency input | Maximum cumulative daily value for this rule | No limit |
| **Daily Count Limit** | Number | Maximum invoices this rule can auto-approve per day | No limit |

### System-Wide Safety Nets (from Global Settings)

These limits apply across **all** auto-approval rules combined:

| Limit | Description | Default |
|-------|-------------|---------|
| Max Daily Auto-Approval Value | Cumulative daily $ limit across all rules | $25,000 |
| Max Daily Transaction Count | Maximum invoices auto-approved in 24 hours | 50 |
| Fallback Assignee | User/group to route excess invoices when limits reached | AP Manager Group |
| Send Email Alert | Notify AP Managers when circuit breaker trips | Enabled |

### Guardrail Evaluation Order

```
1. Check Per-Rule Safety Cap
   └── Invoice amount > Safety Cap? → Skip this rule, try next
2. Check Per-Rule Daily Limits
   └── Rule daily value/count exceeded? → Skip this rule, try next
3. Check System-Wide Safety Nets
   └── Global daily value/count exceeded? → Circuit breaker trips, route to manual
4. Check Audit Sampling
   └── Random selection for audit? → Route to manual review
5. All checks pass → Auto-approve
```

---

## Audit Sampling

### Purpose

Audit sampling randomly selects a percentage of auto-approved invoices for manual review. This provides ongoing human oversight of the automation without slowing down processing.

### Configuration

| Field | Type | Range | Default | Description |
|-------|------|-------|---------|-------------|
| Audit Sampling Rate | Slider | 0% - 25% | 5% | Percentage of qualifying invoices randomly routed for manual review |

### Behavior

```
Example: 5% Audit Sampling Rate
  - 100 invoices qualify for auto-approval
  - ~95 invoices auto-approved immediately
  - ~5 invoices randomly selected for manual review
  - Selected invoices routed to AP Manager queue with "Audit Sample" badge
```

### Audit Sample Invoice Handling

| Aspect | Behavior |
|--------|----------|
| Selection Method | Cryptographically random selection |
| Reviewer | Routes to AP Manager role (or configured fallback) |
| Badge | Invoice displays "Audit Sample" badge in reviewer's queue |
| Timeline | Manual review follows standard approval timeout (from Global Settings) |
| Statistics | Audit samples count toward KPI "exceptions reviewed" metrics |

---

## IF (Conditions) Section

### Condition Categories

The Auto-Approval rule builder organizes conditions into 3 universal categories plus 3 approval-specific categories:

#### 1. Key Categories (Universal)

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Item Category** | Equals, Does Not Equal, Is In List, Is Not In List | Dropdown | Materials, Services, Expense, Asset |
| **Supplier Category** | Equals, Does Not Equal, Is In List, Is Not In List | Dropdown | Strategic, Preferred, Standard, New |
| **Total Amount** | Greater Than, Less Than, Less Than or Equal, Between, Equals | Currency input | Invoice total amount |
| **GL Account** | Equals, Does Not Equal, Is In List, Is Not In List | Account lookup | General Ledger account code |

#### 2. Operational Scope (Universal)

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Company Code (Entity)** | Equals, Does Not Equal, Is In List, Is Not In List | Entity dropdown | Legal entity code |
| **Cost Center** | Equals, Does Not Equal, Is In List, Is Not In List | Cost center lookup | Cost center |
| **Currency** | Equals, Does Not Equal, Is In List | Currency dropdown | Invoice currency |

#### 3. Specific Targets (Universal)

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Supplier Name** | Equals, Does Not Equal, Contains, Is In List, Is Not In List | Text (async lookup) | Vendor name with search |
| **Contract Exists** | Is True, Is False | Boolean | Whether a contract reference exists |

#### 4. Match Results (Approval-Specific)

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Match Status** | Equals, Is In List | Dropdown | Match result from Phase 2 |

**Match Status Options:**

| Value | Label | Description |
|-------|-------|-------------|
| full_match | Full Match | All lines matched with zero variance |
| within_tolerance | Within Tolerance | Matched with variance inside allowed range |
| partial_match | Partial Match | Some lines matched, others did not |
| no_match | No Match | No matching source document found |
| contract_match | Contract Match | Matched against contract terms |

#### 5. Amount Thresholds (Approval-Specific)

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Invoice Amount** | Less Than or Equal, Less Than, Between | Currency input | Invoice total for threshold check |
| **Line Amount (Max)** | Less Than or Equal, Less Than | Currency input | Highest individual line amount |

#### 6. Supplier Trust (Approval-Specific)

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Preferred Vendor** | Is True, Is False | Boolean | Vendor is on the preferred/approved supplier list |
| **Approved Supplier List** | Is In List, Is Not In List | Multi-select (async lookup) | Named list of approved suppliers for auto-approval |
| **Supplier Tenure (Days)** | Greater Than, Greater Than or Equal | Number | Days since supplier was onboarded (for new vendor risk) |

---

## THEN (Actions) Section

### Auto-Approval Action

Auto-Approval rules have a single primary action:

| Action | Description | Configuration |
|--------|-------------|---------------|
| **Auto-Approve & Post** | Approve the invoice and submit for ERP posting | Approval Note (optional) |

### Approval Note

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Approval Note / Audit Comment | Textarea | No | Free-text comment written to Invoice History for audit trail |

**Supported Tags in Approval Note:**

| Tag | Resolves To | Example |
|-----|-------------|---------|
| `{Invoice_Number}` | Invoice number | INV-2024-44521 |
| `{Supplier_Name}` | Supplier name | Office Depot |
| `{Total_Amount}` | Invoice total | $347.82 |
| `{Rule_Name}` | Name of the auto-approval rule | Auto-Approve Low-Value Preferred |
| `{Match_Status}` | Phase 2 match result | Full Match |

**Example Audit Comment:**
```
"Auto-approved by rule '{Rule_Name}'. Invoice {Invoice_Number} from {Supplier_Name}
for {Total_Amount}. Match status: {Match_Status}."
```

### Post-Approval Behavior

| Step | Description |
|------|-------------|
| 1. Status Update | Invoice status set to "Approved" |
| 2. Approved By | Set to "System - Auto-Approval Rule" |
| 3. Audit Trail | Full decision history logged |
| 4. Phase 6 Skip | Invoice bypasses Approval Routing entirely |
| 5. ERP Posting | Invoice submitted to ERP for posting (posting date per Global Settings) |
| 6. Payment Scheduling | Handled by ERP system — Alevate AP does not process payments directly |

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

### Common Patterns

**Pattern 1: Tight Criteria (Recommended for initial deployment)**
```
IF Amount <= $500
   AND Match Status = "Full Match"
   AND Preferred Vendor = Yes
   AND No Exceptions (from Phase 4)
```

**Pattern 2: Moderate Criteria (After confidence established)**
```
IF Amount <= $5,000
   AND Match Status Is In List ["Full Match", "Within Tolerance"]
   AND Supplier Category Is In List ["Strategic", "Preferred"]
```

**Pattern 3: Broad Criteria (High-automation environments)**
```
IF Match Status = "Full Match"
   AND No Exceptions (from Phase 4)
   AND Contract Exists = True
```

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
| is_true | Is True | No |
| is_false | Is False | No |

---

## Example Rule Configurations

### Example 1: Low-Value Preferred Vendor Auto-Approval

```
Name: "Auto-Approve Low-Value Preferred Vendor Invoices"

IF: Total Amount <= $500
    AND Match Status = "Full Match"
    AND Preferred Vendor = True
GUARDRAILS:
    Safety Cap: $500
    Daily Value Limit: $10,000
    Daily Count Limit: 50
    Audit Sampling Rate: 5%
THEN:
    Auto-Approve & Post
    Approval Note: "Auto-approved: Low-value invoice from preferred vendor. Full match confirmed."
FLOW: Stop Processing
```

### Example 2: Recurring Utility Auto-Approval

```
Name: "Utility Bills Auto-Approval"

IF: Supplier Name Is In List ["Electric Co", "Water Authority", "Gas Corp", "Internet Provider"]
    AND Total Amount <= $2,000
    AND Item Category = "Expense"
GUARDRAILS:
    Safety Cap: $2,000
    Audit Sampling Rate: 10%
THEN:
    Auto-Approve & Post
    Approval Note: "Auto-approved: Recurring utility payment for {Supplier_Name}."
FLOW: Stop Processing
```

### Example 3: Contract-Backed Services Auto-Approval

```
Name: "Contract-Backed Service Invoices"

IF: Contract Exists = True
    AND Match Status = "Contract Match"
    AND Total Amount <= $25,000
    AND Supplier Category Is In List ["Strategic", "Preferred"]
GUARDRAILS:
    Safety Cap: $25,000
    Daily Value Limit: $100,000
    Audit Sampling Rate: 3%
THEN:
    Auto-Approve & Post
    Approval Note: "Auto-approved: Contract-backed service invoice. Contract compliance verified."
FLOW: Stop Processing
```

### Example 4: Office Supplies Auto-Approval

```
Name: "Office Supplies - Small Purchases"

IF: Total Amount <= $200
    AND GL Account Is In List ["6100-OFFICE", "6110-SUPPLIES"]
    AND Match Status Is In List ["Full Match", "Within Tolerance"]
GUARDRAILS:
    Safety Cap: $200
    Daily Count Limit: 100
    Audit Sampling Rate: 2%
THEN:
    Auto-Approve & Post
FLOW: Stop Processing
```

### Example 5: Intercompany Auto-Approval

```
Name: "Intercompany Invoice Auto-Approval"

IF: Supplier Category = "Intercompany"
    AND Total Amount <= $50,000
    AND Match Status = "Full Match"
GUARDRAILS:
    Safety Cap: $50,000
    Audit Sampling Rate: 5%
THEN:
    Auto-Approve & Post
    Approval Note: "Intercompany invoice auto-approved. Entity: {Company_Code}."
FLOW: Stop Processing
```

---

## UI Status Indicators

### Auto-Approval Result Indicators

| Result | Color | Icon | Description |
|--------|-------|------|-------------|
| Auto-Approved | Green | CheckCircle | Invoice auto-approved and submitted for posting |
| Audit Sample | Amber | Eye | Selected for random audit — routed to manual review |
| Safety Cap Exceeded | Red | Shield | Invoice amount exceeds rule's safety cap — skipped |
| Daily Limit Reached | Amber | AlertTriangle | Rule's daily limit reached — skipped to next rule |
| Circuit Breaker Tripped | Red | Zap | System-wide limit exceeded — all auto-approvals suspended |
| No Rule Match | Blue | ArrowRight | No auto-approval rule matched — proceeds to Phase 6 |

### Guardrail Progress Display

```
Per-Rule Daily Value:  $8,200 / $10,000  [========>      ] 82%
Per-Rule Daily Count:  34 / 50           [======>        ] 68%

System-Wide Value:     $18,450 / $25,000 [==========>    ] 73.8%
System-Wide Count:     42 / 50           [==========>    ] 84%
```

---

## Flow Control

### Default Behavior

Auto-approval rules default to **Stop Processing** — the first qualifying auto-approval rule applies.

### Rationale

An invoice should only be auto-approved once. If the first rule qualifies the invoice (e.g., "Low-Value Preferred Vendor"), there is no need to evaluate subsequent auto-approval rules (e.g., "Contract-Backed Services").

### What Happens When No Rule Matches

If no auto-approval rule matches (or all are skipped due to guardrails):
1. Invoice proceeds to Phase 6: Approval Routing
2. Approval routing rules determine who reviews and approves the invoice
3. This is the expected path for high-value, complex, or non-standard invoices

---

## Interaction with Phase 4 (Exceptions)

### Open Exceptions Block Auto-Approval

If an invoice has **unresolved exceptions** from Phase 4, auto-approval rules are **skipped entirely**. The invoice must have all exceptions resolved before auto-approval can apply.

| Phase 4 Result | Auto-Approval Behavior |
|----------------|------------------------|
| No exceptions | Auto-approval rules evaluate normally |
| All exceptions resolved | Auto-approval rules evaluate normally |
| Open exceptions exist | Auto-approval skipped — proceeds to Phase 6 |

### Exception Resolution Triggers Re-Evaluation

When an exception is resolved (manually or by the AI agent in the Cockpit), the system re-evaluates the invoice against auto-approval rules. If the invoice now qualifies, it can be auto-approved retroactively.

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
- System-wide safety nets from Global Settings still apply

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
- Can define entity-specific auto-approval thresholds (e.g., lower limits for high-risk entities)
- **Inherited** badge shown when viewing from a company code context
- System-wide safety nets always apply regardless of scope

### Multi-Entity Warning

When scope includes multiple entities, conditions referencing entity-specific data display a warning:

> "This condition may behave differently across company codes. Consider using entity-specific values or global identifiers."

---

## Processing Modes

Each auto-approval rule can operate in one of three processing modes:

| Mode | Description | Use Case |
|------|-------------|----------|
| **Rule-based** | Traditional if-then logic — criteria evaluated exactly as defined | Standard auto-approval with predictable thresholds |
| **AI-assisted** | AI suggests auto-approval with confidence score, human confirms | Learning phase, expanding auto-approval criteria gradually |
| **Agentic AI** | AI agent autonomously approves invoices within guardrails | High-volume processing where approval patterns are well-established |

### Rule-based Mode

- Criteria evaluated deterministically
- Full audit trail of approval decisions
- Best for: Initial deployment, compliance-sensitive scenarios

### AI-assisted Mode

- AI analyzes invoice context and historical approvals to suggest auto-approval
- Human reviews and approves AI suggestion for invoices outside rule boundaries
- Learns from human decisions to improve future suggestions

### Agentic AI Mode

- AI agent approves invoices autonomously
- Operates within guardrails (safety cap, daily limits, confidence threshold)
- Escalates uncertain cases
- Auto-approval statistics feed into Agent Cockpit KPIs

---

## Create/Edit Rule Dialog

The rule creation dialog follows the standard structure:

1. **Rule Details** (always visible) — Name, Description, Rule Type, Processing Mode, Priority, Flow Control
2. **Scope** (expandable) — Global, Company Code, or Multi-Entity
3. **Conditions** (expandable) — Smart Condition Library with approval-specific categories
4. **Guardrails** (expandable) — Safety Cap, Daily Limits, Audit Sampling Rate
5. **Actions** (expandable) — Auto-Approve & Post with optional approval note
6. **Test & Validate** (expandable) — Test against sample invoices, preview which would auto-approve, impact analysis

### AI Generation Option

Toggle: **Use AI to generate rule conditions**

When enabled:
- Text input for natural language description (e.g., "Auto-approve invoices under $500 from preferred vendors with full match")
- AI suggests conditions and guardrail settings
- Rule marked with AI badge (sparkles icon)

### Validation

The dialog validates:
- Required fields are populated
- Guardrail values are within valid ranges
- Audit sampling rate is 0-25%
- Safety cap is not higher than system-wide limits
- Rule name is unique within scope
- Scope permissions are met

---

## Interaction with Global Settings

### Confidence Threshold

When Global Settings > AI Processing Mode = "AI Agents":
- AI can suggest auto-approval for invoices that don't match any rule but have high confidence scores
- The Confidence Threshold (50-99%) determines when AI suggestions are auto-applied vs. requiring human confirmation

### Safety Nets Override

Global Settings safety nets **always override** individual rule guardrails:
- If the system-wide daily limit is reached, no auto-approval rule can execute — even if the individual rule's limits are not reached
- Circuit breaker trips suspend all auto-approvals until the next business day (00:00 server time)

---

## Integration Notes

- Auto-approval rules run in **Phase 5** after Exception (Phase 4) processing
- Auto-approved invoices **bypass Phase 6** (Approval Routing) entirely
- Payment scheduling is handled by the ERP system — Alevate AP does not process payments
- Audit trail entries include: rule name, all conditions evaluated, guardrail status, timestamp, and approval note
- Audit samples are tracked separately in the KPI dashboard under "Touchless Processing" metrics
- The Agent Cockpit can override auto-approval decisions if the AI agent detects anomalies
- Auto-approval statistics feed into the "Time Saved" and "Touchless Rate" KPIs displayed in the Agent Cockpit rail
- When circuit breaker trips, a notification appears in the Agent Cockpit's live ticker

---

*Last Updated: February 2026*
*Version: 2.0*
