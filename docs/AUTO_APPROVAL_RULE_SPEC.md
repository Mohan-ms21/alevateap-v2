# Auto-Approval Rule Builder - Complete Field & Option Reference

> **Version:** 3.0
> **Last Updated:** March 2026
> **Phase:** 5 of 6 (Approve)
> **Default Flow Control:** Stop Processing (First Match)

---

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

---

## TypeScript Interfaces

### AutoApprovalConditionDef

```typescript
type AutoApprovalConditionCategory = "validation_trust" | "vendor_origin" | "financial_scope" | "line_coding";

interface AutoApprovalConditionDef extends Omit<SmartConditionDef, 'category'> {
  category: AutoApprovalConditionCategory;
  searchable?: boolean;
}
```

### AutoApprovalSettings

```typescript
interface AutoApprovalSettings {
  maxAutoApprovalAmount: number;
  auditSamplingRate: number;
  postingStrategy: "post_immediately" | "wait_for_due_date";
  holdDaysBuffer: number;
  sendDigestEmail: boolean;
  digestEmailRecipient: string;
}
```

---

## Specialized Settings

### AutoApprovalSettings Configuration

| Setting | Field | Type | Options / Range | Default | data-testid |
|---------|-------|------|-----------------|---------|-------------|
| Max Auto-Approval Amount | `maxAutoApprovalAmount` | Currency input | Any positive number | — | `input-max-auto-approval-amount` |
| Audit Sampling Rate | `auditSamplingRate` | Slider | 0% – 25% | 5% | `slider-audit-sampling-rate` |
| Posting Strategy | `postingStrategy` | Radio group | `post_immediately`, `wait_for_due_date` | `post_immediately` | `radio-post-immediately`, `radio-wait-for-due-date` |
| Hold Days Buffer | `holdDaysBuffer` | Number input | Positive integer (visible when `wait_for_due_date` selected) | — | `input-hold-days-buffer` |
| Send Digest Email | `sendDigestEmail` | Toggle | boolean | false | — |
| Digest Email Recipient | `digestEmailRecipient` | Text input | Email address | — | — |

### Posting Strategy

| Value | Label | Description |
|-------|-------|-------------|
| `post_immediately` | Post Immediately | Invoice is posted to ERP immediately upon auto-approval |
| `wait_for_due_date` | Wait for Due Date | Invoice posting is deferred; `holdDaysBuffer` controls how many days before due date to post |

---

## IF (Conditions) Section

### Condition Categories

The Auto-Approval rule builder organizes conditions into 4 categories:

| # | Key | Label |
|---|-----|-------|
| 1 | `validation_trust` | Validation & Trust |
| 2 | `vendor_origin` | Vendor & Origin |
| 3 | `financial_scope` | Financial Scope |
| 4 | `line_coding` | Line & Coding |

---

### Category 1: Validation & Trust

Safety fields kept at top as best practice.

#### Matching Status

| Property | Value |
|----------|-------|
| Field key | `matching_status` |
| Description | Result of PO/Invoice matching process |
| Input type | `dropdown` |
| Operators | `equals` |
| Default operator | `equals` |

**Dropdown Options:**

| Value | Label |
|-------|-------|
| `perfect_match` | Perfect Match |
| `within_tolerance` | Within Tolerance |
| `exception` | Exception |

#### Vendor Trust Score

| Property | Value |
|----------|-------|
| Field key | `vendor_trust_score` |
| Description | Supplier reliability and trust rating |
| Input type | `dropdown` |
| Operators | `equals` |
| Default operator | `equals` |

**Dropdown Options:**

| Value | Label |
|-------|-------|
| `high` | High |
| `medium` | Medium |
| `low` | Low |

#### Invoice Source

| Property | Value |
|----------|-------|
| Field key | `invoice_source` |
| Description | How the invoice was received |
| Input type | `dropdown` |
| Operators | `equals` |
| Default operator | `equals` |

**Dropdown Options:**

| Value | Label |
|-------|-------|
| `edi` | EDI |
| `portal` | Portal |
| `scan` | Scan |

---

### Category 2: Vendor & Origin

Standard header data for vendor and document origin filtering.

#### Supplier Name

| Property | Value |
|----------|-------|
| Field key | `supplier_name` |
| Description | Name of the supplier/vendor |
| Input type | `text` |
| Searchable | `true` |
| Default operator | `equals` |

**Operators:**

| Value | Label |
|-------|-------|
| `equals` | equals |
| `contains` | contains |
| `starts_with` | starts with |

#### Supplier Category

| Property | Value |
|----------|-------|
| Field key | `supplier_category` |
| Description | Category classification of the supplier |
| Input type | `dropdown` |
| Operators | `equals` |
| Default operator | `equals` |

**Dropdown Options:**

| Value | Label |
|-------|-------|
| `strategic` | Strategic |
| `preferred` | Preferred |
| `approved` | Approved |
| `new` | New |

#### PO Number

| Property | Value |
|----------|-------|
| Field key | `po_number` |
| Description | Purchase Order reference |
| Input type | `text` |
| Default operator | `exists` |

**Operators:**

| Value | Label |
|-------|-------|
| `exists` | Exists |
| `not_exists` | Does Not Exist |
| `equals` | Equals |
| `starts_with` | Starts With |
| `contains` | Contains |

#### Invoice Type

| Property | Value |
|----------|-------|
| Field key | `invoice_type` |
| Description | Type of invoice document |
| Input type | `dropdown` |
| Operators | `equals` |
| Default operator | `equals` |

**Dropdown Options:**

| Value | Label |
|-------|-------|
| `po_invoice` | PO Invoice |
| `non_po_invoice` | Non-PO Invoice |
| `credit_memo` | Credit Memo |

---

### Category 3: Financial Scope

Standard header data for financial filtering.

#### Total Amount

| Property | Value |
|----------|-------|
| Field key | `total_amount` |
| Description | Total invoice amount |
| Input type | `currency` |
| Unit | `$` |
| Default operator | `lte` |

**Operators:**

| Value | Label |
|-------|-------|
| `gt` | > |
| `gte` | >= |
| `lt` | < |
| `lte` | <= |
| `equals` | = |

#### Currency

| Property | Value |
|----------|-------|
| Field key | `currency` |
| Description | Invoice currency code |
| Input type | `dropdown` |
| Operators | `equals` |
| Default operator | `equals` |

**Dropdown Options:**

| Value | Label |
|-------|-------|
| `USD` | USD |
| `EUR` | EUR |
| `GBP` | GBP |
| `CAD` | CAD |
| `JPY` | JPY |

---

### Category 4: Line & Coding

Standard line-level data for coding-based filtering.

#### GL Account

| Property | Value |
|----------|-------|
| Field key | `gl_account` |
| Description | General Ledger account code |
| Input type | `dropdown` |
| Operators | `equals` |
| Default operator | `equals` |

**Dropdown Options:**

| Value | Label |
|-------|-------|
| `5000` | 5000 - Cost of Goods Sold |
| `6000` | 6000 - Operating Expenses |
| `6100` | 6100 - Professional Services |
| `6200` | 6200 - Freight & Shipping |
| `6300` | 6300 - Miscellaneous |
| `7000` | 7000 - Capital Expenditures |

#### Item Category

| Property | Value |
|----------|-------|
| Field key | `item_category` |
| Description | Category of the line item |
| Input type | `dropdown` |
| Operators | `equals` |
| Default operator | `equals` |

**Dropdown Options:**

| Value | Label |
|-------|-------|
| `raw_materials` | Raw Materials |
| `finished_goods` | Finished Goods |
| `services` | Services |
| `mro` | MRO (Maintenance, Repair, Operations) |
| `indirect` | Indirect |

#### Cost Center

| Property | Value |
|----------|-------|
| Field key | `cost_center` |
| Description | Cost center assignment |
| Input type | `dropdown` |
| Operators | `equals` |
| Default operator | `equals` |

**Dropdown Options:**

| Value | Label |
|-------|-------|
| `CC-1000` | CC-1000 - Corporate |
| `CC-2000` | CC-2000 - Manufacturing |
| `CC-3000` | CC-3000 - Sales & Marketing |
| `CC-4000` | CC-4000 - R&D |
| `CC-5000` | CC-5000 - IT |

---

## THEN (Actions) Section

### Auto-Approval Action

Auto-Approval rules have a single action:

| Action Value | Label | Required Input |
|--------------|-------|----------------|
| `approve` | Auto-Approve & Post | `approval_note` |

### Approval Note

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Approval Note | Textarea (`approval_note` input type) | No | Free-text comment written to Invoice History for audit trail |

### Post-Approval Behavior

| Step | Description |
|------|-------------|
| 1. Status Update | Invoice status set to "Approved" |
| 2. Approved By | Set to "System - Auto-Approval Rule" |
| 3. Audit Trail | Full decision history logged |
| 4. Phase 6 Skip | Invoice bypasses Approval Routing entirely |
| 5. ERP Posting | Invoice submitted to ERP for posting (per `postingStrategy` setting) |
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
- Each group has its own combinator (AND/OR)
- Conditions and sub-groups are added via the Smart Condition Library picker

---

## Flow Control

### Default Behavior

Auto-approval rules default to **Stop Processing (First Match)** — the first qualifying auto-approval rule applies.

### Rationale

An invoice should only be auto-approved once. If the first rule qualifies the invoice (e.g., "Low-Value Preferred Vendor"), there is no need to evaluate subsequent auto-approval rules.

### What Happens When No Rule Matches

If no auto-approval rule matches:
1. Invoice proceeds to Phase 6: Approval Routing
2. Approval routing rules determine who reviews and approves the invoice
3. This is the expected path for high-value, complex, or non-standard invoices

---

## Guardrails

Guardrails are per-rule safety limits that prevent any single auto-approval rule from processing beyond defined thresholds. These operate **in addition to** system-wide safety nets.

### Per-Rule Guardrails

| Field | Type | Description | Default |
|-------|------|-------------|---------|
| Safety Cap (Max Amount) | Currency input | Maximum invoice amount this rule can auto-approve | No limit |
| Daily Value Limit | Currency input | Maximum cumulative daily value for this rule | No limit |
| Daily Count Limit | Number | Maximum invoices this rule can auto-approve per day | No limit |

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
   Invoice amount > Safety Cap? -> Skip this rule, try next
2. Check Per-Rule Daily Limits
   Rule daily value/count exceeded? -> Skip this rule, try next
3. Check System-Wide Safety Nets
   Global daily value/count exceeded? -> Circuit breaker trips, route to manual
4. Check Audit Sampling
   Random selection for audit? -> Route to manual review
5. All checks pass -> Auto-approve
```

---

## Audit Sampling

### Configuration

| Field | Type | Range | Default | data-testid |
|-------|------|-------|---------|-------------|
| Audit Sampling Rate | Slider | 0% – 25% | 5% | `slider-audit-sampling-rate` |

### Behavior

```
Example: 5% Audit Sampling Rate
  - 100 invoices qualify for auto-approval
  - ~95 invoices auto-approved immediately
  - ~5 invoices randomly selected for manual review
  - Selected invoices routed to AP Manager queue with "Audit Sample" badge
```

---

## Scope & Multi-Tenancy

### Scope Types

| Scope | Description |
|-------|-------------|
| **Global** | Rule applies to all company codes |
| **Specific** | Rule applies to selected company codes |

### EntityScope Interface

```typescript
type EntityScopeType = "global" | "specific";

interface EntityScope {
  type: EntityScopeType;
  companyCodes: string[];
  erpSystems: string[];
}
```

### Company Entity Options

| Value | Label | Region | ERP System |
|-------|-------|--------|------------|
| US-100 | US-100 - US Operations | North America | SAP |
| US-200 | US-200 - US West Coast | North America | SAP |
| CA-100 | CA-100 - Canada Operations | North America | SAP |
| DE-100 | DE-100 - Germany HQ | Europe | SAP |
| DE-200 | DE-200 - Germany South | Europe | SAP |
| UK-100 | UK-100 - United Kingdom | Europe | Oracle |
| FR-100 | FR-100 - France Operations | Europe | Oracle |
| JP-100 | JP-100 - Japan Operations | Asia Pacific | NetSuite |
| AU-100 | AU-100 - Australia | Asia Pacific | NetSuite |

### Multi-Entity Warning

When scope includes multiple entities, conditions referencing entity-specific data (ID-based fields such as `vendor_id`, `supplier_id`, `gl_account`, `cost_center`, `project_code`, `po_number`, `contract_id`, `material_number`, `asset_number`) display a warning:

> "This condition may behave differently across company codes. Consider using entity-specific values or global identifiers."

---

## Processing Modes

Each auto-approval rule can operate in one of three processing modes:

| Mode | Description | Use Case |
|------|-------------|----------|
| **Rule-based** | Traditional if-then logic — criteria evaluated exactly as defined | Standard auto-approval with predictable thresholds |
| **AI-assisted** | AI suggests auto-approval with confidence score, human confirms | Learning phase, expanding auto-approval criteria gradually |
| **Agentic AI** | AI agent autonomously approves invoices within guardrails | High-volume processing where approval patterns are well-established |

---

## Interaction with Phase 4 (Variance & Controls)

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

## data-testid Reference

| Element | data-testid |
|---------|-------------|
| Max Auto-Approval Amount input | `input-max-auto-approval-amount` |
| Audit Sampling Rate slider | `slider-audit-sampling-rate` |
| Post Immediately radio | `radio-post-immediately` |
| Wait for Due Date radio | `radio-wait-for-due-date` |
| Hold Days Buffer input | `input-hold-days-buffer` |

---

## Example Rule Configurations

### Example 1: Low-Value Preferred Vendor Auto-Approval

```
Name: "Auto-Approve Low-Value Preferred Vendor Invoices"

IF: Total Amount <= $500
    AND Matching Status = "Perfect Match"
    AND Supplier Category = "Preferred"
SETTINGS:
    Audit Sampling Rate: 5%
    Posting Strategy: Post Immediately
THEN:
    Auto-Approve & Post
    Approval Note: "Auto-approved: Low-value invoice from preferred vendor."
FLOW: Stop Processing
```

### Example 2: EDI High-Trust Auto-Approval

```
Name: "EDI Strategic Vendor Auto-Approval"

IF: Invoice Source = "EDI"
    AND Vendor Trust Score = "High"
    AND Supplier Category = "Strategic"
    AND Total Amount <= $10,000
SETTINGS:
    Audit Sampling Rate: 3%
    Posting Strategy: Wait for Due Date
    Hold Days Buffer: 2
THEN:
    Auto-Approve & Post
    Approval Note: "Auto-approved: EDI invoice from high-trust strategic vendor."
FLOW: Stop Processing
```

### Example 3: PO Invoice Within Tolerance

```
Name: "PO Invoice Within Tolerance"

IF: PO Number Exists
    AND Matching Status = "Within Tolerance"
    AND Total Amount <= $5,000
    AND Currency = "USD"
SETTINGS:
    Audit Sampling Rate: 5%
    Posting Strategy: Post Immediately
THEN:
    Auto-Approve & Post
FLOW: Stop Processing
```

---

## Integration Notes

- Auto-approval rules run in **Phase 5** after Variance & Controls (Phase 4) processing
- Auto-approved invoices **bypass Phase 6** (Approval Routing) entirely
- Payment scheduling is handled by the ERP system — Alevate AP does not process payments
- Audit trail entries include: rule name, all conditions evaluated, guardrail status, timestamp, and approval note
- The Agent Cockpit can override auto-approval decisions if the AI agent detects anomalies
- Auto-approval statistics feed into the "Time Saved" and "Touchless Rate" KPIs displayed in the Agent Cockpit rail
- When circuit breaker trips, a notification appears in the Agent Cockpit's live ticker

---

*Version: 3.0*
*Last Updated: March 2026*
