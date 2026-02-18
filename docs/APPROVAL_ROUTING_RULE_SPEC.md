# Approval Routing Rule Builder - Complete Field & Option Reference

## Overview

The Approval Routing Rule Builder (Phase 6 in the 6-phase invoice processing pipeline) routes invoices to specific approvers or approval workflows. This is the final phase before ERP posting. Invoices that reach Phase 6 have already passed Data Quality validation, been matched, coded, checked for exceptions, and were not auto-approved in Phase 5.

Phase 6 supports two approval strategies: **Custom Workflow** (manually define approval steps) and **Apply Financial Policy (DoA)** (use the Delegation of Authority tiers configured in Global Settings).

**Default Flow Control:** Continue (Run All) — multiple routing rules can apply for different invoice scenarios.

---

## Rule Configuration Structure

### Basic Information

| Field | Type | Description |
|-------|------|-------------|
| Rule Name | Text | Descriptive name for the rule (e.g., "Route by Cost Center — Line-Item Split") |
| Description | Text (optional) | Detailed explanation of the routing strategy |
| Priority | Number | Execution order (1-100, lower = runs first) |
| Active | Toggle | Whether the rule is currently enforced |

### Specialized Settings

| Setting | Options | Default | Description |
|---------|---------|---------|-------------|
| **Approval Strategy** | `Custom Workflow`, `Apply Financial Policy (DoA)` | Custom Workflow | Determines how the approval chain is constructed |

---

## Approval Strategies

### Strategy 1: Apply Financial Policy (DoA)

Routes the invoice based on the **Financial Authority Limits (DoA Tiers)** configured in Global Settings > Approval Governance.

| Configuration | Description |
|---------------|-------------|
| No additional setup required | The rule reads DoA tier configuration from Global Settings |
| Invoice amount determines tier | System looks up the matching tier based on total invoice amount |
| Approval chain from tier | Uses the approval chain defined for that tier |

**How It Works:**

```
Global Settings DoA Tiers:
  Tier 1: $0 - $10,000        → AP Manager
  Tier 2: $10,001 - $50,000   → AP Manager → Controller (Require All)
  Tier 3: $50,001 - $100M     → Controller → CFO (Require All)

Invoice: $35,000
  → Falls in Tier 2
  → Routing: AP Manager first, then Controller
  → Both must approve (Require All = Yes)
```

**When to Use:** Standard financial delegation — most organizations have a single DoA structure that covers the majority of invoices. Use this strategy as the default routing rule and add Custom Workflow rules for exceptions.

### Strategy 2: Custom Workflow

Define a custom approval workflow with specific steps, routing types, and approver configurations.

| Configuration | Description |
|---------------|-------------|
| **Routing Type** | Sequential, Parallel, or Line-Item Split |
| **Approval Steps** | Dynamic list of approval steps (add/remove) |
| **Approver Configuration** | Role Type, Role Value, Approval Limit, Delegation, Time Limit per step |

---

## Routing Types (Custom Workflow)

### Sequential Routing

| Attribute | Description |
|-----------|-------------|
| **Icon** | ArrowRight |
| **Behavior** | Approvers are routed one after another — Step 1 must complete before Step 2 begins |
| **Use Case** | Hierarchical approvals (team lead → manager → VP → CFO) |

**Configuration:**

```
Step 1: Cost Center Owner → Approves their portion
   ↓ (waits for approval)
Step 2: Finance Controller → Reviews total amount
   ↓ (waits for approval)
Step 3: CFO → Final sign-off (if > $50,000)
```

### Parallel Routing

| Attribute | Description |
|-----------|-------------|
| **Icon** | Layers |
| **Behavior** | All approvers receive the request simultaneously |
| **Use Case** | Multi-stakeholder approval where no hierarchy exists (e.g., cross-functional project expenses) |

**Configuration:**

| Field | Type | Description |
|-------|------|-------------|
| **Require All** | Toggle | If On: All approvers must approve. If Off: Any one approver is sufficient |

```
Parallel with Require All = On:
  ├── IT Director      → Must approve
  ├── Finance Manager  → Must approve
  └── Project Sponsor  → Must approve
  
  All three must approve before invoice proceeds.

Parallel with Require All = Off:
  ├── AP Manager       → Can approve
  ├── AP Supervisor    → Can approve
  └── Senior AP Clerk  → Can approve
  
  Any one approval is sufficient.
```

### Line-Item Split Routing

| Attribute | Description |
|-----------|-------------|
| **Icon** | Network |
| **Behavior** | Invoice lines are split by a coding dimension and routed to different approvers in parallel, then merged upon completion |
| **Use Case** | Multi-department invoices where each department approves their own portion |

**Configuration:**

| Field | Type | Description |
|-------|------|-------------|
| **Split By** | Dropdown | Cost Center, Project, GL Account |
| **Approver Mappings** | Dynamic table | Maps dimension values to approvers |
| **Default Approver** | User lookup (required) | Fallback approver when no mapping matches |

**Approver Mapping Table:**

| Column | Type | Description |
|--------|------|-------------|
| Dimension Value | Text / Lookup | The cost center, project, or GL account code |
| Approver | User lookup | The approver for lines with this dimension value |

**Example:**

```
Split By: Cost Center

Mappings:
  CC-SALES      → Sarah Johnson (Sales Director)
  CC-MARKETING  → Michael Chen (Marketing VP)
  CC-IT         → Emily Davis (IT Director)
  CC-FINANCE    → David Lee (Finance Director)
  
Default Approver: Robert Wilson (AP Manager)

Invoice with 4 lines:
  Line 1: CC-SALES ($12,000)     → Routed to Sarah Johnson
  Line 2: CC-MARKETING ($18,000) → Routed to Michael Chen
  Line 3: CC-IT ($8,000)         → Routed to Emily Davis
  Line 4: CC-ADMIN ($7,000)      → No mapping → Routed to Robert Wilson (Default)

All 4 approvals must complete before invoice is fully approved.
```

---

## Approver Configuration

### Role Type Options

| Role Type | Description | Examples | Resolution Logic |
|-----------|-------------|----------|------------------|
| **User Role** | Role-based lookup from org data | Cost Center Owner, Project Manager, Department Head, Budget Owner | System looks up the owner of the relevant cost object |
| **Hierarchy Relative** | Org chart-based relative | Requester's Manager, Requester's Manager's Manager, Department Director | System traverses org chart from the invoice requester/submitter |
| **Specific User** | Named individual approver | John Smith (CFO), Sarah Johnson (VP Finance) | Static assignment — always routes to this person |
| **User Group** | Any member of a group can approve | IT Approvers, Finance Approvers, Executive Committee | Any member of the group can approve; first to act wins |

### User Role Resolution

| Role Value | Resolution Source |
|------------|-------------------|
| Cost Center Owner | Owner field on the Cost Center master data |
| Project Manager | Manager field on the Project/WBS master data |
| Department Head | Department head from org chart |
| Budget Owner | Budget responsibility owner from financial master data |

### Hierarchy Relative Resolution

| Value | Resolution Path |
|-------|-----------------|
| Requester's Manager | Invoice submitter → Manager (from org chart) |
| Requester's Manager's Manager | Invoice submitter → Manager → Manager (two levels up) |
| Department Director | Invoice submitter → Department → Director |

**Org Chart Source:** The org chart used for hierarchy resolution is configured in Global Settings > Approval Governance > Org Chart Source (Identity Provider, ERP Hierarchy, or Manual Entry).

### Per-Step Configuration

Each approval step has the following configuration:

| Field | Type | Description | Default |
|-------|------|-------------|---------|
| **Role Type** | Dropdown | User Role, Hierarchy Relative, Specific User, User Group | User Role |
| **Role Value** | Dynamic (depends on Role Type) | The specific role, user, or group | — |
| **Approval Limit** | Currency input (optional) | Maximum amount this step can approve | No limit |
| **Delegation** | Toggle | Allow approver to delegate to another user | On |
| **Time Limit** | Number (hours/days) | Time before escalation triggers | 72 hours |
| **Escalation Target** | User/Role lookup | Who receives the request if time limit is exceeded | Approver's Manager |

---

## IF (Conditions) Section

### Condition Categories

The Approval Routing rule builder organizes conditions into 3 universal categories plus 3 routing-specific categories:

#### 1. Key Categories (Universal)

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Item Category** | Equals, Does Not Equal, Is In List, Is Not In List | Dropdown | Materials, Services, Expense, Asset |
| **Supplier Category** | Equals, Does Not Equal, Is In List, Is Not In List | Dropdown | Strategic, Preferred, Standard, New |
| **Total Amount** | Greater Than, Less Than, Between, Equals | Currency input | Invoice total amount |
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

#### 4. Financial Thresholds (Routing-Specific)

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Total Amount** | Greater Than, Less Than, Between, Greater Than or Equal, Less Than or Equal | Currency input | Total invoice amount |
| **Line Amount (Max)** | Greater Than, Less Than | Currency input | Highest individual line amount |
| **Cumulative Supplier Spend** | Greater Than, Less Than | Currency input | Total spend with this supplier in the current fiscal period |

#### 5. Routing Context (Routing-Specific)

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Company Code** | Equals, Does Not Equal, Is In List | Entity dropdown | Legal entity for region-specific routing |
| **Region** | Equals, Does Not Equal, Is In List | Dropdown | North America, Europe, APAC, LATAM |
| **Department** | Equals, Does Not Equal, Is In List | Department lookup | Organizational department |

#### 6. Special Handling (Routing-Specific)

| Field | Operators | Input Type | Description |
|-------|-----------|------------|-------------|
| **Rush Payment** | Is True, Is False | Boolean | Invoice flagged for urgent payment |
| **International** | Is True, Is False | Boolean | Cross-border transaction (supplier country differs from entity country) |
| **Tax Sensitive** | Is True, Is False | Boolean | Invoice involves complex tax treatment (reverse charge, withholding tax) |
| **Capital Expenditure** | Is True, Is False | Boolean | Invoice classified as CapEx (asset acquisition) |
| **New Vendor** | Is True, Is False | Boolean | First invoice from this vendor (supplier age < 30 days) |

---

## THEN (Actions) Section

### Routing Actions

| Action | Description | Configuration |
|--------|-------------|---------------|
| **Route to Approval Workflow** | Apply the configured routing type and approval steps | Routing type + step configuration |
| **Apply Financial Policy (DoA)** | Route based on Global Settings DoA tiers | No additional configuration |

### Approval Notes

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| **Routing Reason** | Textarea | No | Reason for this routing path — visible to approvers |

**Supported Tags:**

| Tag | Resolves To |
|-----|-------------|
| `{Invoice_Number}` | Invoice number |
| `{Supplier_Name}` | Supplier name |
| `{Total_Amount}` | Invoice total |
| `{Cost_Center}` | Primary cost center |
| `{Rule_Name}` | Name of the routing rule |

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
| in_list | Is In List | Yes (multi-select) |
| not_in_list | Is Not In List | Yes (multi-select) |
| is_true | Is True | No |
| is_false | Is False | No |

---

## Approval Workflow Lifecycle

### Approval States

| State | Description | Next States |
|-------|-------------|-------------|
| **Pending** | Waiting for approver action | Approved, Rejected, Delegated, Escalated |
| **Approved** | Approver approved the invoice/line | (terminal for this step) |
| **Rejected** | Approver rejected the invoice/line | (terminal — invoice returned) |
| **Delegated** | Approver delegated to another user | Pending (new approver) |
| **Escalated** | Time limit exceeded — escalated to next level | Pending (escalation target) |
| **Recalled** | AP team recalled the approval request | (terminal — invoice returned to AP) |

### Timeout and Escalation

Timeout behavior is configured at two levels:

**1. Per-Step Time Limit (configured in rule):**
| Field | Default | Description |
|-------|---------|-------------|
| Time Limit | 72 hours | Hours/days before escalation for this step |
| Escalation Target | Approver's Manager | Who receives the request if timed out |

**2. Global Settings Approval Timeout:**
| Field | Default | Description |
|-------|---------|-------------|
| Approval Timeout | 3 days | System-wide timeout |
| Approval Reminder | 2 days | Reminder sent before timeout |
| Timeout Action | Escalate to Manager | Action when timeout occurs |

**Escalation Flow:**
```
Step 1: Request sent to Cost Center Owner
  ├── Day 1: Reminder sent (at 50% of timeout)
  ├── Day 2: Urgent reminder (at 75% of timeout)
  └── Day 3: Timeout → Escalate to Cost Center Owner's Manager
       └── New timeout period starts for escalation target
```

### Restart Approvals Policy

Approval workflows can be restarted based on Global Settings > Restart Approvals Policy:

| Trigger | Description |
|---------|-------------|
| **Total Amount Increase > X%** | If invoice amount increases by more than the configured percentage |
| **Coding Change** | If GL Account or Cost Center is modified after approval started |
| **Supplier Change** | If the supplier is changed after approval started |

When a restart is triggered:
1. All existing approvals are voided
2. Audit trail records the restart reason
3. New approval request sent to first approver in the chain
4. Original approvers notified of the restart

---

## Self-Approval Prevention

When Global Settings > Block Self-Approval is **enabled**:

| Scenario | Behavior |
|----------|----------|
| Approver is the PO Requester | Automatically delegated to next approver in chain |
| Approver is the Budget Owner | Automatically delegated to approver's manager |
| Approver submitted the invoice | Automatically delegated to next approver in chain |

---

## Example Rule Configurations

### Example 1: Standard DoA-Based Routing

```
Name: "Standard Financial Policy Routing"
Approval Strategy: Apply Financial Policy (DoA)

IF: (No conditions — applies to all invoices reaching Phase 6)
THEN:
    Apply Financial Policy (DoA)
    (Routes based on Global Settings DoA tiers)
FLOW: Continue
```

### Example 2: High-Value Sequential Approval

```
Name: "High-Value Invoice — Sequential Approval"
Approval Strategy: Custom Workflow
Routing Type: Sequential

IF: Total Amount > $50,000
STEPS:
    Step 1: Cost Center Owner (Time Limit: 48 hours)
    Step 2: Controller (Time Limit: 48 hours)
    Step 3: CFO (Time Limit: 72 hours)
FLOW: Stop Processing
```

### Example 3: Multi-Department Line-Item Split

```
Name: "Route by Cost Center — Line-Item Split"
Approval Strategy: Custom Workflow
Routing Type: Line-Item Split

IF: Total Amount > $5,000
    AND Line Amount (Max) < Total Amount (multi-line invoice)
SPLIT BY: Cost Center
MAPPINGS:
    CC-SALES      → Sales Director
    CC-MARKETING  → Marketing VP
    CC-IT         → IT Director
    CC-FINANCE    → Finance Director
DEFAULT APPROVER: AP Manager
FLOW: Continue
```

### Example 4: Rush Payment — Parallel Approval

```
Name: "Rush Payment — Parallel Fast-Track"
Approval Strategy: Custom Workflow
Routing Type: Parallel

IF: Rush Payment = True
    AND Total Amount <= $25,000
STEPS:
    Parallel Approvers (Require All = Off):
      - AP Manager
      - Controller
    (Any one approval is sufficient for rush payments)
TIME LIMIT: 24 hours
FLOW: Stop Processing
```

### Example 5: International Invoice — Compliance Review

```
Name: "International Invoice Compliance Review"
Approval Strategy: Custom Workflow
Routing Type: Sequential

IF: International = True
    AND Total Amount > $10,000
STEPS:
    Step 1: AP Manager (Time Limit: 48 hours)
    Step 2: Tax Manager (Time Limit: 48 hours)
    Step 3: Controller (Time Limit: 72 hours)
ROUTING REASON: "International invoice requires tax and compliance review."
FLOW: Continue
```

### Example 6: New Vendor First Invoice Review

```
Name: "New Vendor — Enhanced Review"
Approval Strategy: Custom Workflow
Routing Type: Sequential

IF: New Vendor = True
STEPS:
    Step 1: AP Manager (Time Limit: 48 hours)
    Step 2: Procurement Manager (Time Limit: 48 hours)
ROUTING REASON: "First invoice from new vendor — enhanced review required per vendor onboarding policy."
FLOW: Continue
```

### Example 7: Capital Expenditure Approval

```
Name: "CapEx Approval Workflow"
Approval Strategy: Custom Workflow
Routing Type: Sequential

IF: Capital Expenditure = True
    AND Total Amount > $5,000
STEPS:
    Step 1: Project Manager (Time Limit: 48 hours)
    Step 2: Finance Controller (Time Limit: 48 hours)
    Step 3: CFO (Time Limit: 72 hours, if Total Amount > $50,000)
ROUTING REASON: "Capital expenditure requires project and financial approval."
FLOW: Stop Processing
```

---

## UI Status Indicators

### Routing Status Indicators

| Status | Color | Icon | Description |
|--------|-------|------|-------------|
| Pending Approval | Blue | Clock | Waiting for approver action |
| Partially Approved | Amber | CheckCircle (partial) | Some steps approved, others pending |
| Fully Approved | Green | CheckCircle | All steps approved — ready for posting |
| Rejected | Red | XCircle | Approver rejected — invoice returned |
| Escalated | Purple | ArrowUp | Timed out — escalated to next level |
| Delegated | Blue | UserSwitch | Approver delegated to another user |
| Recalled | Gray | Undo | AP team recalled the approval request |

### Approval Progress Visualization

**Sequential Routing:**
```
Step 1: AP Manager        [Approved]  ✓
Step 2: Controller        [Pending]   ○ ← Current
Step 3: CFO              [Waiting]   ○
```

**Parallel Routing:**
```
├── IT Director           [Approved]  ✓
├── Finance Manager       [Pending]   ○
└── Project Sponsor       [Approved]  ✓
    Progress: 2 of 3 approved
```

**Line-Item Split:**
```
Line 1 (CC-SALES):       Sarah Johnson    [Approved]  ✓
Line 2 (CC-MARKETING):   Michael Chen     [Pending]   ○
Line 3 (CC-IT):          Emily Davis      [Approved]  ✓
Line 4 (CC-ADMIN):       Robert Wilson    [Approved]  ✓
    Progress: 3 of 4 approved — waiting on Marketing VP
```

---

## Flow Control

### Default Behavior

Approval Routing rules default to **Continue Processing** — multiple routing rules can evaluate for different invoice scenarios.

### Rationale

Organizations often have layered routing requirements:
1. Rule 1: Route CapEx invoices to the CapEx approval workflow
2. Rule 2: Route international invoices to the compliance workflow
3. Rule 3: Default DoA-based routing for everything else

### Override

Users can change flow to **Stop Processing** to ensure only one routing rule applies. Common for specialized rules (e.g., "Rush Payment" should override all other routing).

### System Safety Net

If no routing rule matches an invoice, the **Fallback Approval Route** safety net rule routes the invoice to the AP Manager role. This ensures no invoice reaches Phase 6 without an approval path.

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
- Can define entity-specific routing (e.g., different approvers per entity)
- **Inherited** badge shown when viewing from a company code context
- DoA-based routing uses the entity's DoA tiers from Global Settings

### Multi-Entity Warning

When scope includes multiple entities, conditions referencing entity-specific data display a warning:

> "This condition may behave differently across company codes. Consider using entity-specific values or global identifiers."

---

## Processing Modes

Each approval routing rule can operate in one of three processing modes:

| Mode | Description | Use Case |
|------|-------------|----------|
| **Rule-based** | Traditional if-then logic — routing evaluated exactly as defined | Standard routing with predictable approval chains |
| **AI-assisted** | AI suggests optimal routing path, human confirms | Complex organizations with many routing options |
| **Agentic AI** | AI agent autonomously determines routing within guardrails | High-volume routing where patterns are well-established |

### Rule-based Mode

- Routing logic evaluated deterministically
- Full audit trail of routing decisions
- Best for: Standard DoA-based routing, compliance-critical workflows

### AI-assisted Mode

- AI analyzes invoice context, historical approvals, and org structure to suggest routing
- Human reviews and confirms routing path
- Learns from routing decisions over time

### Agentic AI Mode

- AI agent determines routing autonomously
- Operates within guardrails (cannot bypass DoA tiers, cannot route to inactive users)
- Escalates uncertain routing decisions

---

## Create/Edit Rule Dialog

The rule creation dialog follows the standard structure:

1. **Rule Details** (always visible) — Name, Description, Rule Type, Processing Mode, Priority, Flow Control
2. **Scope** (expandable) — Global, Company Code, or Multi-Entity
3. **Conditions** (expandable) — Smart Condition Library with routing-specific categories
4. **Actions** (expandable) — Approval Strategy (DoA or Custom Workflow), Routing Type, Approval Steps
5. **Test & Validate** (expandable) — Test against sample invoices, preview routing paths, impact analysis

### AI Generation Option

Toggle: **Use AI to generate rule conditions**

When enabled:
- Text input for natural language description (e.g., "Route invoices over $50,000 through sequential approval: manager, controller, CFO")
- AI suggests conditions and approval chain
- Rule marked with AI badge (sparkles icon)

### Validation

The dialog validates:
- Required fields are populated
- Approval steps have valid approvers configured
- Line-Item Split has at least one mapping plus a default approver
- Time limits are within valid ranges
- Rule name is unique within scope
- Scope permissions are met

---

## Integration Notes

- Approval routing rules run in **Phase 6** — the final phase before ERP posting
- Invoices auto-approved in Phase 5 **bypass Phase 6** entirely
- DoA tiers are managed in Global Settings > Approval Governance — changes there affect all "Apply Financial Policy" routing rules
- Self-Approval Block is enforced globally from Global Settings
- Org Chart Source determines how hierarchy-relative approvers are resolved
- Approval Timeout, Reminder, and Timeout Action are configured globally but can be overridden per-step in Custom Workflow rules
- Restart Approvals Policy triggers affect all in-progress approval workflows
- Line-Item Split routing creates sub-approval requests that are tracked independently
- The Fallback Approval Route safety net catches any invoice without a matching routing rule
- Approver notifications include: email, in-app notification, and optional mobile push notification
- Delegation actions are logged in the audit trail with delegator, delegate, and reason
- Approval decisions feed into the AI agent's learning model for future auto-approval suggestions

---

*Last Updated: February 2026*
*Version: 2.0*
