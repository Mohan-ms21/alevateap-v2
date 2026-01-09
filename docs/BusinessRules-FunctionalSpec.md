# Alevate AP - Business Rules Functional Specification

**Version:** 2.0  
**Last Updated:** January 2026  
**Module:** Business Rules Engine

---

## Table of Contents

1. [Overview](#1-overview)
2. [Business Rules Workspace](#2-business-rules-workspace)
3. [Six-Phase Processing System](#3-six-phase-processing-system)
4. [Rule Types Reference](#4-rule-types-reference)
5. [Create/Edit Rule Dialog](#5-createedit-rule-dialog)
6. [Condition Builder](#6-condition-builder)
7. [Flow Control & Execution Logic](#7-flow-control--execution-logic)
8. [Scope & Multi-Tenancy](#8-scope--multi-tenancy)
9. [Processing Modes](#9-processing-modes)
10. [System Safety Nets](#10-system-safety-nets)

---

## 1. Overview

### 1.1 Purpose

The Business Rules Engine in Alevate AP provides a comprehensive framework for automating invoice processing workflows. It enables organizations to define rules that govern how invoices are validated, matched, coded, routed for approval, and posted to ERP systems.

### 1.2 Key Capabilities

- **Rule-based automation**: Define conditions and actions that execute automatically during invoice processing
- **AI-assisted processing**: Leverage machine learning to enhance rule accuracy and suggest optimizations
- **Agentic AI mode**: Fully autonomous processing with AI agents making decisions within defined guardrails
- **Multi-tenancy support**: Configure rules at global, company code, or multi-entity levels
- **ERP-agnostic design**: Works with SAP, Oracle, NetSuite, Microsoft Dynamics, and custom integrations

### 1.3 Target Users

| Role | Capabilities |
|------|-------------|
| AP Manager | Full access to create, edit, delete, and configure all rule types |
| AP Supervisor | View and edit rules within assigned company codes |
| AP Clerk | View-only access to understand processing logic |
| System Admin | Configure system-level rules and integration mappings |

---

## 2. Business Rules Workspace

### 2.1 Navigation

Access: **Settings > Business Rules**

### 2.2 View Modes

#### Grid View (Card Layout)

The default view presents rules as visual cards organized by processing phase. Each card displays:

| Element | Description |
|---------|-------------|
| Rule Name | Primary identifier with AI badge if AI-generated |
| Rule Type | Visual badge with phase indicator (e.g., "1. Data Quality") |
| Scope | Global, specific company code, or multi-entity indicator |
| Status Toggle | Active/Inactive switch for quick enable/disable |
| Priority | Numeric indicator showing execution order within phase |
| Condition Summary | Human-readable summary of rule conditions |
| Metrics | Processing statistics (e.g., "1,247 processed, 98.2% success") |

**Card Interactions:**
- Click card to expand/view details
- Drag cards to reorder priority within phase
- Right-click for context menu (Edit, Duplicate, Delete)

#### List View (Table Layout)

A dense tabular format with the following columns:

| Column | Description |
|--------|-------------|
| Checkbox | Multi-select for bulk operations |
| Flow | Execution logic indicator (Green Arrow → or Red Stop) |
| # | Priority/sequence number with drag handle |
| Rule Name | Name with AI badge and inherited status |
| Scope | Global/Company Code indicator with icon |
| Type | Rule type badge (clean label without phase number) |
| Condition Summary | Truncated condition description |
| Metrics | Processing count and success rate |
| Status | Active/Inactive toggle |
| Actions | Edit, Delete, More options menu |

### 2.3 Filtering & Search

#### Category Filters

- **All Rules**: Complete rule catalog across all phases
- **Data Quality**: Phase 1 validation rules
- **Matching**: Phase 2 matching rules
- **Coding & Allocation**: Phase 3 GL coding rules
- **Exception**: Phase 4 exception handling rules
- **Auto-Approval**: Phase 5 automatic approval rules
- **Approval Routing**: Phase 6 workflow routing rules

#### Additional Filters

| Filter | Options |
|--------|---------|
| Status | All, Active Only, Inactive Only |
| Scope | All Scopes, Global, Company Code, Multi-Entity |
| Search | Free-text search across rule names and descriptions |

#### Sorting Options

- Priority (default)
- Name (A-Z / Z-A)
- Type
- Status
- Date Created

### 2.4 Metrics Timeframe

Toggle buttons to view rule performance over different periods:
- **24h**: Last 24 hours
- **7d**: Last 7 days
- **30d**: Last 30 days (default)

---

## 3. Six-Phase Processing System

Business rules execute in a defined sequence of six phases. Each phase addresses a specific aspect of invoice processing.

### 3.1 Phase Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    INVOICE PROCESSING PIPELINE                   │
├─────────┬─────────┬─────────┬─────────┬─────────┬──────────────┤
│ Phase 1 │ Phase 2 │ Phase 3 │ Phase 4 │ Phase 5 │   Phase 6    │
│  Data   │Matching │ Coding &│Exception│  Auto-  │   Approval   │
│ Quality │         │ Alloc   │         │Approval │   Routing    │
├─────────┼─────────┼─────────┼─────────┼─────────┼──────────────┤
│Validate │Match &  │ Enrich  │Validate │ Approve │    Route     │
│ Input   │Calculate│  Data   │ Output  │         │              │
└─────────┴─────────┴─────────┴─────────┴─────────┴──────────────┘
```

### 3.2 Phase Descriptions

#### Phase 1: Data Quality (Validate Input)

**Purpose**: Validate logic, formats, and conditional requirements before processing continues.

**Note**: Use Field Settings for simple mandatory field requirements. Data Quality rules are for complex validation logic.

**Typical Rules**:
- Validate conditional field requirements (e.g., Credit Note requires Credit Reason)
- Check date formats and ranges
- Verify supplier exists in master data
- Validate currency codes against allowed list
- Check for duplicate invoice numbers
- Enforce naming conventions and patterns

**Default Flow**: Continue (Run All) - All validation rules execute

#### Phase 2: Matching (Match & Calculate)

**Purpose**: Match invoices to purchase orders and receipts, inherit PO data, and calculate variance.

**Matching Models**:
- **2-Way Match**: Invoice ↔ Purchase Order
- **3-Way Match**: Invoice ↔ Purchase Order ↔ Goods Receipt
- **Contract Match**: Invoice ↔ Contract terms
- **Non-PO**: No matching required (direct coding)

**Default Flow**: Stop (First Match) - Processing stops on first successful match

#### Phase 3: Coding & Allocation (Enrich Data)

**Purpose**: Automatically assign GL accounts, Cost Centers, and Project codes, or apply account splits.

**Capabilities**:
- Auto-populate GL accounts based on expense category
- Assign cost centers based on department/project
- Split line items across multiple cost objects
- Apply tax codes based on jurisdiction

**Default Flow**: Continue (Run All) - Multiple coding rules can apply

#### Phase 4: Exception (Validate Output)

**Purpose**: Create exceptions for review based on conditions.

**Exception Types**:
- Price variance exceptions
- Quantity variance exceptions
- Missing data exceptions
- Duplicate detection
- Threshold violations

**Default Flow**: Continue (Run All) - All exception checks execute

#### Phase 5: Auto-Approval (Approve)

**Purpose**: Automatically approve invoices that meet defined criteria without human intervention.

**Typical Criteria**:
- Invoice amount below threshold
- Supplier on preferred vendor list
- Perfect match status (no variances)
- Contract-backed invoices
- Recurring vendor payments

**Default Flow**: Stop (First Match) - First qualifying auto-approval rule applies

#### Phase 6: Approval Routing (Route)

**Purpose**: Route invoices to specific approvers or workflows.

**Approval Strategies**:
- **Custom Workflow**: Manually define approval steps (e.g., Legal Review, IT Security Check)
- **Apply Financial Policy (DoA)**: Route based on Financial Authority Limits defined in Global Settings

**Routing Types** (for Custom Workflow):
- **Sequential**: Approvers are routed one after another (Step 1 → Step 2 → Step 3)
- **Parallel**: All approvers receive the request simultaneously
- **Line-Item Split**: Split invoice lines by coding (Cost Center, Project) for parallel approval, then merge

**Default Flow**: Continue (Run All) - Multiple routing rules can apply for different scenarios

---

## 4. Rule Types Reference

### 4.1 Data Quality Rules (Phase 1)

**Purpose**: Validate logic, formats, and conditional requirements

| Field | Description | Options |
|-------|-------------|---------|
| Validation Type | Type of check | Field Required, Format Check, Range Check, Cross-Field, Duplicate Check |
| Severity | Impact level | Error (blocks), Warning (flags), Info (logs) |
| Target Fields | Fields to validate | Any invoice header or line field |
| Custom Message | Error/warning text | Free text with field placeholders |

**Actions Available**:
- Block invoice processing
- Flag for review
- Add warning note
- Trigger notification
- Auto-correct value

---

### 4.2 Matching Rules (Phase 2)

**Purpose**: Match invoices to source documents, inherit PO data, and calculate variance

#### Matching Configuration Fields

| Field | Description | Options |
|-------|-------------|---------|
| Matching Model | Type of match | 2-Way Match, 3-Way Match, Contract Match, Non-PO |
| Contract Source | Source for contract matching | Contract lookup field |
| AI Features | ML enhancements | UoM Conversion, Fuzzy Matching with confidence threshold |

#### Tolerance Settings

| Tolerance Type | Description | Configuration |
|----------------|-------------|---------------|
| Price Tolerance | Allowed unit price variance | Amount ($) and/or Percentage (%) |
| Quantity Tolerance | Allowed quantity variance | Percentage (%) |
| Tax Tolerance | Allowed tax amount variance | Amount ($) |
| Freight Logic | How to handle freight charges | Strict Match, Cap Amount, Ignore |
| Exclude Freight & Tax | Exclude from tolerance calculation | Toggle |

#### Smart Wait Feature

| Field | Description |
|-------|-------------|
| Enable Smart Wait | Toggle to enable waiting for GRN when not yet received |
| Polling Days | Days to wait before timeout (1-30) |
| Timeout Action | Action when wait expires: Raise Exception, Auto-Reject, Route to AP |

**Actions Available**:
- Mark as matched
- Route for variance approval
- Hold for GRN (with Smart Wait)
- Reject with reason
- Request clarification

---

### 4.3 Coding & Allocation Rules (Phase 3)

**Purpose**: Assign accounting codes and dimensions

| Field | Description | Options |
|-------|-------------|---------|
| GL Account | Target general ledger account | Account lookup |
| Cost Center | Cost center assignment | Cost center lookup |
| Profit Center | Profit center assignment | Profit center lookup |
| Project/WBS | Project or WBS element | Project lookup |
| Tax Code | Applicable tax code | Tax code lookup |

#### Allocation Method

| Method | Description |
|--------|-------------|
| Full Assignment | Entire amount to single code |
| Percentage Split | Split by percentage across codes |
| Amount Split | Split by fixed amounts |
| Quantity-Based | Split based on line quantities |

---

### 4.4 Exception Rules (Phase 4)

**Purpose**: Create exceptions for review based on conditions

| Field | Description | Options |
|-------|-------------|---------|
| Exception Type | Type of exception | Price Variance, Quantity Variance, Missing Field, Duplicate, Custom |
| Threshold | Trigger threshold | Percentage or amount |
| Handler | How to handle | Auto-Resolve, Route for Approval, Reject, Hold |
| Escalation | Escalation path | Manager, AP Supervisor, Custom |

#### Exception Actions

| Action | Description |
|--------|-------------|
| Auto-Accept | Accept variance within tolerance |
| Route for Approval | Send to approver for decision |
| Hold for Review | Place in exception queue |
| Reject | Return to supplier with reason |
| Request Credit | Initiate credit memo request |

---

### 4.5 Auto-Approval Rules (Phase 5)

**Purpose**: Automatically approve invoices based on conditions without human intervention

#### Approval Criteria

| Field | Description |
|-------|-------------|
| Amount Threshold | Maximum invoice amount for auto-approval |
| Supplier List | Approved suppliers for auto-approval |
| Match Status | Required match status (Full Match, Within Tolerance) |
| Invoice Type | Invoice types eligible (Standard, Recurring, Utility) |

#### Guardrails

| Guardrail | Description |
|-----------|-------------|
| Daily Limit | Maximum auto-approved amount per day |
| Count Limit | Maximum number of auto-approvals per day |
| Supplier Limit | Maximum per supplier per period |
| Audit Sampling | Percentage randomly routed for review |

**Actions Available**:
- Approve and post
- Approve and schedule payment
- Approve with note
- Apply to payment batch

---

### 4.6 Approval Routing Rules (Phase 6)

**Purpose**: Route invoices to specific approvers or workflows

#### Approval Strategy

| Strategy | Description |
|----------|-------------|
| Custom Workflow | Manually define approval steps (e.g., Legal Review, IT Security Check) |
| Apply Financial Policy (DoA) | Route based on Financial Authority Limits defined in Global Settings |

#### Routing Types (for Custom Workflow)

| Type | Icon | Description |
|------|------|-------------|
| Sequential | ArrowRight | Approvers are routed one after another (Step 1 → Step 2 → Step 3) |
| Parallel | Layers | All approvers receive the request simultaneously |
| Line-Item Split | Network | Split invoice lines by coding (Cost Center, Project) for parallel approval, then merge |

#### Approver Configuration

| Field | Description |
|-------|-------------|
| Role Type | User Role, Hierarchy Relative, Specific User, or User Group |
| Role Value | Specific role, hierarchy position, user name, or group name |
| Approval Limit | Maximum amount this approver can approve |
| Delegation | Allow delegation settings |
| Time Limit | Hours/days to respond before escalation |

#### Role Type Options

| Role Type | Description | Examples |
|-----------|-------------|----------|
| User Role | Role-based lookup | Cost Center Owner, Project Manager, Department Head, Budget Owner |
| Hierarchy Relative | Org chart based | Requester's Manager, Requester's Manager's Manager, Department Director |
| Specific User | Named individual approver | John Smith (CFO), Sarah Johnson (VP Finance) |
| User Group | Any member of a group can approve | IT Approvers, Finance Approvers, Executive Committee |

#### Line-Item Split Configuration

| Field | Description |
|-------|-------------|
| Split Criteria | How to split (Cost Center, Project, GL Account) |
| Default Approver | Fallback if no match found |
| Mapping | Criteria value → Approver mappings |

---

## 5. Create/Edit Rule Dialog

### 5.1 Dialog Structure

The rule creation dialog is organized into collapsible sections:

1. **Rule Details** (always visible)
2. **Scope** (expandable)
3. **Conditions** (expandable)
4. **Actions** (expandable, varies by rule type)
5. **Test & Validate** (expandable)

### 5.2 Rule Details Section

| Field | Description | Required |
|-------|-------------|----------|
| Rule Name | Unique identifier for the rule | Yes |
| Description | Detailed description of rule purpose | No |
| Rule Type | One of six rule types | Yes |
| Processing Mode | Rule-based, AI-assisted, or Agentic AI | Yes |
| Priority | Execution order within phase (1-100) | Auto-calculated |
| Stop Processing | Whether to stop after this rule matches | No (has intelligent defaults) |

### 5.3 AI Generation Option

Toggle: **Use AI to generate rule conditions**

When enabled:
- Text input appears for natural language description
- AI suggests conditions based on description
- User can refine or accept suggestions
- Rule marked with AI badge (sparkles icon)

### 5.4 Validation

The dialog validates:
- Required fields are populated
- Rule name is unique within scope
- Conditions are properly structured
- Actions are valid for rule type
- Scope permissions are met

### 5.5 Test & Validate Section

| Feature | Description |
|---------|-------------|
| Test Run | Execute rule against sample invoices |
| Sample Selection | Choose test invoices or use random sample |
| Results Preview | Show which invoices would match |
| Impact Analysis | Estimate processing time impact |

---

## 6. Condition Builder

### 6.1 Structure

Conditions use a nested AND/OR group structure:

```
IF (
  Condition Group 1 [AND/OR]
    Condition 1.1 AND
    Condition 1.2
  [AND/OR]
  Condition Group 2
    Condition 2.1 OR
    Condition 2.2
)
THEN [Actions]
```

### 6.2 Condition Fields

| Element | Description |
|---------|-------------|
| Field | Invoice field to evaluate |
| Operator | Comparison operator |
| Value | Comparison value or field reference |

### 6.3 Smart Condition Library

The condition builder provides pre-built condition types organized by category:

#### Category: Matching Events (Pre-calculated by system)

| Condition | Description | Input Type |
|-----------|-------------|------------|
| Price Variance | Difference between invoice and PO unit price | Threshold ($ or %) |
| Quantity Variance | Difference between invoice and received quantity | Threshold ($ or %) |
| Amount Variance | Difference between invoice total and PO/GRN total | Threshold ($ or %) |
| Tax Variance | Difference between invoice tax and calculated tax | Threshold ($ or %) |

#### Category: Process Flags

| Condition | Description | Input Type |
|-----------|-------------|------------|
| Match Status | Current matching status | Dropdown |
| Exception Status | Whether invoice has exceptions | Boolean |
| Document Type | Invoice, Credit Note, Debit Note | Dropdown |

#### Category: Vendor Logic

| Condition | Description | Input Type |
|-----------|-------------|------------|
| Preferred Vendor | Is on preferred vendor list | Boolean |
| Vendor Category | Vendor classification | Dropdown |
| Payment Terms | Vendor payment terms | Dropdown |

#### Category: Invoice Header

| Condition | Description | Input Type |
|-----------|-------------|------------|
| Invoice Amount | Total invoice amount | Currency |
| Invoice Date | Date of invoice | Date |
| Due Date | Payment due date | Date |
| Currency | Invoice currency code | Dropdown |

#### Category: Line Item

| Condition | Description | Input Type |
|-----------|-------------|------------|
| Line Amount | Individual line total | Currency |
| Quantity | Line item quantity | Number |
| Unit Price | Price per unit | Currency |
| GL Account | Assigned GL account | Dropdown |

### 6.4 Available Operators

| Operator | Description | Applicable Types |
|----------|-------------|------------------|
| equals | Exact match | All |
| not equals | Not matching | All |
| contains | Substring match | Text |
| starts with | Prefix match | Text |
| ends with | Suffix match | Text |
| greater than | Numeric comparison | Number, Currency, Date |
| less than | Numeric comparison | Number, Currency, Date |
| greater or equal | Numeric comparison | Number, Currency, Date |
| less or equal | Numeric comparison | Number, Currency, Date |
| between | Range check | Number, Currency, Date |
| is empty | Null/blank check | All |
| is not empty | Has value check | All |
| in list | Multiple value match | All |
| not in list | Exclude values | All |
| matches pattern | Regex match | Text |

### 6.5 Multi-Entity Warning

When scope includes multiple entities, conditions referencing entity-specific data (like supplier ID formats) display a warning:

> "This condition may behave differently across company codes. Consider using entity-specific values or global identifiers."

---

## 7. Flow Control & Execution Logic

### 7.1 Execution Model

Within each phase, rules execute in priority order. The **Flow Control** setting determines what happens after a rule matches:

| Setting | Icon | Behavior |
|---------|------|----------|
| Continue Processing | Green Arrow (→) | Evaluate next rule in phase |
| Stop Processing | Red Stop | Skip remaining rules in this phase |

### 7.2 Intelligent Defaults

New rules receive intelligent defaults based on their phase:

| Phase | Default | Rationale |
|-------|---------|-----------|
| 1 - Data Quality | Continue | All validations should run |
| 2 - Matching | Stop | First successful match applies |
| 3 - Coding & Allocation | Continue | Multiple coding rules may apply |
| 4 - Exception | Continue | All exception checks should run |
| 5 - Auto-Approval | Stop | First auto-approval rule applies |
| 6 - Approval Routing | Continue | Multiple routing rules may apply |

### 7.3 Visual Indicators

#### In Grid View (Cards)
Flow status shown as badge on card

#### In List View (Table)
Dedicated "Flow" column with:
- **Workflow icon header** with tooltip explaining execution logic
- **Clickable indicators** to toggle flow setting inline
- Green arrow (→) = Continue to next rule
- Red octagon = Stop processing

### 7.4 Phase Transitions

After all rules in a phase complete (or stop), processing moves to the next phase:

```
Phase 1 Rules → Phase 2 Rules → Phase 3 Rules → Phase 4 Rules → Phase 5 Rules → Phase 6 Rules
```

---

## 8. Scope & Multi-Tenancy

### 8.1 Scope Levels

| Scope | Icon | Description |
|-------|------|-------------|
| Global | Globe | Applies to all company codes |
| Company Code | Building | Applies to specific company code |
| Multi-Entity | Layers | Applies to selected company codes |

### 8.2 Scope Configuration

#### Global Scope
- No additional configuration required
- Rule applies universally
- Cannot be overridden at company level

#### Company Code Scope
| Field | Description |
|-------|-------------|
| Company Code | Select single company code |
| ERP System | Associated ERP system (if applicable) |

#### Multi-Entity Scope
| Field | Description |
|-------|-------------|
| Company Codes | Multi-select of company codes |
| Apply Uniformly | Same rule logic for all selected |

### 8.3 Inheritance Model

```
Global Rules (base)
    └── Company Code Rules (override/extend)
         └── Invoice-Specific Rules (runtime)
```

- Company code rules execute **after** global rules
- Can override global rule behavior
- **Inherited** badge shows when viewing from company code context

### 8.4 Scope Filters in UI

The workspace supports filtering by scope:
- **All Scopes**: See complete rule catalog
- **Global**: Only global rules
- **Company Code**: Filter by specific company code
- Inherited rules show lock icon and "Inherited" badge

---

## 9. Processing Modes

### 9.1 Available Modes

| Mode | Description | Use Case |
|------|-------------|----------|
| Rule-based | Traditional if-then logic | Predictable, auditable processing |
| AI-assisted | AI suggests, human confirms | Learning phase, edge cases |
| Agentic AI | Autonomous AI decisions | High-volume, low-risk scenarios |

### 9.2 Rule-based Mode

**Behavior**:
- Conditions evaluated exactly as defined
- Actions execute deterministically
- Full audit trail of rule execution
- No AI intervention

**Best For**:
- Compliance-critical rules
- Auditor-visible logic
- Consistent, repeatable outcomes

### 9.3 AI-assisted Mode

**Behavior**:
- AI analyzes invoice and context
- Suggests condition matches with confidence score
- Human reviews and approves AI suggestion
- Learns from human decisions

**Features**:
- Confidence threshold setting
- Auto-accept above threshold
- Explanation of AI reasoning
- Feedback loop for improvement

### 9.4 Agentic AI Mode

**Behavior**:
- AI agent makes autonomous decisions
- Operates within defined guardrails
- Escalates uncertain cases
- Self-optimizes over time

**Guardrails**:
- Maximum decision amount
- Required confidence level
- Excluded categories/suppliers
- Audit sampling rate

---

## 10. System Safety Nets

### 10.1 Overview

System Safety Nets are pre-configured rules that always execute last within their phase. They provide fallback behavior and ensure no invoice falls through without processing.

### 10.2 Characteristics

| Attribute | Description |
|-----------|-------------|
| Visibility | Always shown in separate "System Safety Nets" section |
| Editability | Cannot be modified or deleted by users |
| Priority | Execute after all custom rules |
| Status | Always active |
| Scope | Global (apply to all entities) |

### 10.3 Default Safety Net Rules

| Rule | Phase | Behavior |
|------|-------|----------|
| Required Field Check | 1 | Ensure critical fields populated |
| Default Exception Handler | 4 | Catch unhandled exceptions |
| Fallback Approval Route | 6 | Route to AP Manager if no rule matches |
| Audit Trail Logger | All | Log all rule execution for compliance |

### 10.4 UI Presentation

- Displayed in gray/muted styling
- Lock icon indicates non-editable
- "System" badge on each rule
- Em-dash (—) in priority column (no reordering allowed)
- Actions column shows disabled state with tooltip

---

## Appendix A: Invoice Field Reference

### Invoice Header Fields

| Field Name | System Name | Type |
|------------|-------------|------|
| Source | source | Select |
| Invoice Type | invoice_type | Select |
| Invoice Number | invoice_number | Text |
| Supplier Name | supplier_name | Select |
| Supplier ID | supplier_id | Text |
| Invoice Date | invoice_date | Date |
| Due Date | due_date | Date |
| Currency | currency | Select |
| Total Net Amount | total_net_amount | Currency |
| Tax Amount | tax_amount | Currency |
| Total Gross Amount | total_gross_amount | Currency |
| PO Number | po_number | Text |
| Payment Terms | payment_terms | Select |
| Credit Note Number | credit_note_number | Text |
| Credit Reason | credit_reason | Select |

### Invoice Line Fields

| Field Name | System Name | Type |
|------------|-------------|------|
| Line Type | line_type | Select |
| Description | description | Text |
| Quantity | quantity | Number |
| Unit of Measure | uom | Select |
| Unit Price | unit_price | Currency |
| Tax | tax | Select |
| Line Amount | line_amount | Currency |
| GL Account | gl_account | Select |
| Cost Center | cost_center | Select |

---

## Appendix B: Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Ctrl/Cmd + N | Create new rule |
| Ctrl/Cmd + S | Save rule |
| Ctrl/Cmd + F | Focus search |
| Escape | Close dialog |
| Delete | Delete selected rule(s) |
| G | Switch to Grid view |
| L | Switch to List view |

---

## Appendix C: Glossary

| Term | Definition |
|------|------------|
| Phase | Processing stage in the invoice workflow |
| Flow Control | Setting that determines if processing continues or stops after rule match |
| Scope | Organizational level at which a rule applies |
| Guardrail | Limit or constraint on AI autonomous decisions |
| Safety Net | System-managed fallback rules |
| GRN | Goods Receipt Note |
| WBS | Work Breakdown Structure |
| DoA | Delegation of Authority (Financial Policy) |
| Smart Wait | Feature to delay processing while awaiting GRN |
| UoM | Unit of Measure |

---

*Document maintained by Alevate AP Product Team*
