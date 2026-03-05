# Approval Routing Rule Builder — Complete Field & Option Reference

> **Version:** 3.0  
> **Last Updated:** March 2026  
> **Source of Truth:** `client/src/pages/BusinessRules.tsx` — `routingConditionLibrary`, routing actions, approval strategy options, routing type options, role type options, line-split config interfaces

---

## Overview

The Approval Routing Rule Builder (Phase 6 in the 6-phase invoice processing pipeline) routes invoices to specific approvers or approval workflows. This is the final phase before ERP posting. Invoices that reach Phase 6 have already passed Data Quality validation (Phase 1), been matched (Phase 2), coded (Phase 3), checked for variances (Phase 4), and were not auto-approved in Phase 5.

Phase 6 supports two approval strategies: **Custom Workflow** (manually define approval steps) and **Apply Financial Policy (DoA)** (use the Delegation of Authority tiers configured in Global Settings).

**Default Flow Control:** Continue (Run All) — multiple routing rules can apply for different invoice scenarios.

---

## Rule Configuration Structure

### Basic Information

| Field | Type | Description |
|-------|------|-------------|
| Rule Name | Text | Descriptive name for the rule |
| Description | Text (optional) | Detailed explanation of the routing strategy |
| Priority | Number | Execution order (1-100, lower = runs first) |
| Active | Toggle | Whether the rule is currently enforced |

### Specialized Settings — `RoutingSettings`

```typescript
interface RoutingSettings {
  approvalStrategy: "direct" | "chain_of_command";
  routingMode: "sequential" | "parallel";
  skipIfAutoApproved: boolean;
}

type ApprovalStrategy = "custom" | "financial_policy";
```

| Setting | UI Options | Default | Description |
|---------|---------|---------|-------------|
| **Approval Strategy** | `custom` (Custom Workflow), `financial_policy` (Apply Financial Policy / DoA) | `custom` | Determines how the approval chain is constructed |
| **Routing Mode** | `sequential`, `parallel` | `sequential` | Sequential = approvers in order; Parallel = all approve simultaneously |
| **Skip if Auto-Approved** | boolean | `false` | Bypasses routing if the invoice was already auto-approved in Phase 5 |

---

## TypeScript Interfaces

### RoutingConditionDef & RoutingConditionCategory

```typescript
type RoutingConditionCategory =
  | "financial_scope"
  | "organization_ownership"
  | "project_classification"
  | "vendor_invoice_details";

interface RoutingConditionDef extends Omit<SmartConditionDef, 'category'> {
  category: RoutingConditionCategory;
}
```

### LineSplitConfig & Related Types

```typescript
type LineSplitGroupBy = "cost_center" | "project_code" | "gl_account" | "department" | "item_category";
type LineSplitRouteTo = "dynamic_owner" | "specific_user" | "specific_role";
type LineSplitFallback = "ap_manager" | "auto_reject";
type LineSplitPostAction = "mark_approved" | "header_approver";
type HeaderChargesApproval = "largest_line_owner" | "separate_approval";

interface LineSplitSignoffStep {
  id: string;
  roleType?: RoleType;
  roleValue?: string;
}

interface LineSplitConfig {
  groupBy: LineSplitGroupBy;
  routeTo: LineSplitRouteTo;
  routeToValue: string;
  fallback: LineSplitFallback;
  headerChargesApproval: HeaderChargesApproval;
  freightRouteTo?: string;
  freightRouteToValue?: string;
  postAction: LineSplitPostAction;
  headerApproverStrategy: ApprovalStrategy;
  signoffSteps: LineSplitSignoffStep[];
}
```

Default values (`defaultLineSplitConfig`):

| Field | Default |
|-------|---------|
| `groupBy` | `"cost_center"` |
| `routeTo` | `"dynamic_owner"` |
| `routeToValue` | `""` |
| `fallback` | `"ap_manager"` |
| `headerChargesApproval` | `"largest_line_owner"` |
| `postAction` | `"mark_approved"` |
| `headerApproverStrategy` | `"custom"` |
| `signoffSteps` | `[]` |

### ApprovalStrategy & RoleType

```typescript
type ApprovalStrategy = "custom" | "financial_policy";

type RoleType =
  | "user_role"
  | "hierarchy_relative"
  | "specific_user"
  | "user_group"
  | "ap_specialist"
  | "ap_manager";
```

---

## Approval Strategies

### `approvalStrategyOptions`

| Value | Label | Description |
|-------|-------|-------------|
| `custom` | Custom Workflow | Manually define approval steps (e.g., Legal Review, IT Security Check) |
| `financial_policy` | Apply Financial Policy (DoA) | Route based on Financial Authority Limits defined in Global Settings |

### Strategy 1: Apply Financial Policy (DoA)

Routes the invoice based on the **Financial Authority Limits (DoA Tiers)** configured in Global Settings > Approval Governance.

- No additional setup required in the rule — the system reads DoA tier configuration from Global Settings.
- Invoice amount determines tier; the system looks up the matching tier based on total invoice amount.
- Uses the approval chain defined for that tier.

### Strategy 2: Custom Workflow

Define a custom approval workflow with specific steps, routing types, and approver configurations.

| Configuration | Description |
|---------------|-------------|
| **Routing Type** | Sequential, Parallel, or Line-Item Split |
| **Approval Steps** | Dynamic list of approval steps (add/remove) |
| **Approver Configuration** | Role Type, Role Value per step |

---

## Routing Types — `routingTypeOptions`

| Value | Label | Icon | Description | `data-testid` |
|-------|-------|------|-------------|---------------|
| `sequential` | Sequential | `ArrowRight` | Approvers are routed one after another (Step 1 -> Step 2 -> Step 3) | `routing-type-sequential` |
| `parallel` | Parallel | `Layers` | All approvers receive the request simultaneously | `routing-type-parallel` |
| `line_split` | Line-Item Split | `Network` | Split invoice lines by coding (Cost Center, Project) for parallel approval, then merge | `routing-type-line_split` |

---

## Role Type Options — `roleTypeOptions`

| Value | Label | Description |
|-------|-------|-------------|
| `user_role` | User Role | Role-based lookup (e.g., Cost Center Owner) |
| `hierarchy_relative` | Hierarchy Relative | Org chart based (e.g., Requester's Manager) |
| `specific_user` | Specific User | Named individual approver |
| `user_group` | User Group | Any member of a group can approve |

### Role Value Suggestions

**`userRoleSuggestions`:**
- Cost Center Owner
- Project Manager
- Department Head
- Budget Owner
- Procurement Manager
- Finance Controller
- AP Manager
- Category Manager

**`hierarchyRelativeSuggestions`:**
- Requester's Manager
- Requester's Manager's Manager
- Cost Center Manager
- Department Director
- Division VP
- Executive Sponsor

**`specificUserSuggestions`:**
- John Smith (CFO)
- Sarah Johnson (VP Finance)
- Michael Chen (Controller)
- Emily Davis (AP Director)
- Robert Wilson (Treasury)
- Lisa Anderson (Procurement Lead)

**`userGroupSuggestions`:**
- IT Approvers
- Finance Approvers
- Executive Committee
- Legal Review Team
- Procurement Team
- Capital Expenditure Committee
- Audit Committee

---

## Line-Item Split Configuration

### Group By — `lineSplitGroupByOptions`

| Value | Label | `data-testid` |
|-------|-------|---------------|
| `cost_center` | Cost Center | (via `select-line-split-group-by`) |
| `project_code` | Project Code (WBS) | |
| `gl_account` | GL Account | |
| `department` | Department | |
| `item_category` | Item Category | |

### Route To — `lineSplitRouteToOptions`

| Value | Label | Description | `data-testid` |
|-------|-------|-------------|---------------|
| `dynamic_owner` | Dynamic: Group Owner | Routes to the owner of each group (e.g., Cost Center Manager for Cost Center splits, Project Lead for Project splits) | (via `select-line-split-route-to`) |
| `specific_user` | Specific User | A named individual approver | |
| `specific_role` | Specific Role | A defined role (e.g., Procurement Lead) | |

### Dynamic Owner Options — `dynamicOwnerOptions`

When `routeTo` is `dynamic_owner`, the following owner targets are available:

| Value | Label |
|-------|-------|
| `po_requester` | PO Requester |
| `supplier_owner` | Supplier Owner |
| `cost_center_owner` | Cost Center Owner |
| `department_head` | Department Head |
| `budget_owner` | Budget Owner |

### Fallback — `lineSplitFallbackOptions`

| Value | Label | `data-testid` |
|-------|-------|---------------|
| `ap_manager` | Route to AP Manager | (via `select-line-split-fallback`) |
| `auto_reject` | Auto-Reject Line | |

### Header Charges Approval — `HeaderChargesApproval`

| Value | Label | `data-testid` |
|-------|-------|---------------|
| `largest_line_owner` | Largest line owner approves header charges | `radio-header-charges-largest` |
| `separate_approval` | Separate approval for header charges | `radio-header-charges-separate` |

### Post Action — `LineSplitPostAction`

| Value | Label | `data-testid` |
|-------|-------|---------------|
| `mark_approved` | Mark approved after all line owners approve | `radio-post-mark-approved` |
| `header_approver` | Route to header approver after line owners approve | `radio-post-header-approver` |

### Signoff Steps

Additional signoff approvers can be added to the line-split configuration.

| `data-testid` | Description |
|---------------|-------------|
| `button-add-signoff-approver` | Button to add a signoff step |

Each signoff step has:

| Field | Type |
|-------|------|
| `roleType` | `RoleType` (optional) |
| `roleValue` | `string` (optional) |

---

## SLA Configuration

State managed via hooks in the rule builder dialog:

| Field | Type | Default | `data-testid` |
|-------|------|---------|---------------|
| `slaEnabled` | Toggle (boolean) | `false` | `switch-sla-enabled` |
| `slaDays` | Text input (number) | `"3"` | `input-sla-days` |
| `slaAction` | Select: `"escalate"` or `"reassign"` | `"reassign"` | `select-sla-action` |
| `slaEscalationRole` | Select (string) | `"ap_manager"` | `select-sla-role` |

### SLA Escalation Role Options — `roleOptions`

| Value | Label |
|-------|-------|
| `ap_manager` | AP Manager |
| `ap_clerk` | AP Clerk |
| `controller` | Controller |
| `cfo` | CFO |
| `buyer` | Buyer |
| `procurement_manager` | Procurement Manager |

---

## IF (Conditions) Section — `routingConditionLibrary`

### Condition Categories — `routingConditionCategories`

| Key | Label |
|-----|-------|
| `financial_scope` | Financial Scope |
| `organization_ownership` | Organization & Ownership |
| `project_classification` | Project & Classification |
| `vendor_invoice_details` | Vendor & Invoice Details |

---

### Category 1: Financial Scope

| Field (`value`) | Label | Description | `inputType` | Operators | Default Operator | Unit |
|-----------------|-------|-------------|-------------|-----------|------------------|------|
| `total_amount` | Total Amount | Total invoice amount | `currency` | `>`, `>=`, `<`, `<=`, `=` | `gt` | `$` |
| `total_tax_amount` | Total Tax Amount | Total tax on the invoice | `currency` | `>`, `>=`, `<`, `=` | `gt` | `$` |
| `line_item_amount` | Line Item Amount | Amount on individual line items | `currency` | `>`, `>=`, `<`, `=` | `gt` | `$` |
| `unit_price` | Unit Price | Price per unit on line items | `currency` | `>`, `>=`, `<`, `=` | `gt` | `$` |
| `currency` | Currency | Invoice currency code | `dropdown` | `equals` | `equals` | — |

**Currency dropdown options:**

| Value | Label |
|-------|-------|
| `USD` | USD |
| `EUR` | EUR |
| `GBP` | GBP |
| `CAD` | CAD |
| `JPY` | JPY |

---

### Category 2: Organization & Ownership

| Field (`value`) | Label | Description | `inputType` | Operators | Default Operator |
|-----------------|-------|-------------|-------------|-----------|------------------|
| `cost_center` | Cost Center | Cost center assignment | `text` | `equals`, `contains`, `starts with` | `equals` |
| `department` | Department | Department name or code | `dropdown` | `equals`, `is one of` | `equals` |
| `company_code` | Company Code (Entity) | Legal entity or company code | `text` | `equals`, `is one of` | `equals` |
| `requester_name` | Requester Name | Person who requested the purchase | `text` | `equals`, `contains` | `equals` |

**Department dropdown options:**

| Value | Label |
|-------|-------|
| `finance` | Finance |
| `operations` | Operations |
| `it` | IT |
| `hr` | Human Resources |
| `marketing` | Marketing |
| `sales` | Sales |
| `procurement` | Procurement |

---

### Category 3: Project & Classification

| Field (`value`) | Label | Description | `inputType` | Operators | Default Operator |
|-----------------|-------|-------------|-------------|-----------|------------------|
| `gl_account` | GL Account | General ledger account code | `text` | `equals`, `starts with`, `contains` | `equals` |
| `project_code` | Project Code (WBS) | Project or WBS element | `text` | `equals`, `starts with`, `contains` | `equals` |
| `item_category` | Item Category | Category of items on the invoice | `dropdown` | `equals`, `does not equal` | `equals` |
| `item_description` | Item Description | Description text on line items | `text` | `contains`, `starts with` | `contains` |

**Item Category dropdown options:**

| Value | Label |
|-------|-------|
| `material` | Material |
| `service` | Service |
| `asset` | Asset |
| `consumable` | Consumable |

---

### Category 4: Vendor & Invoice Details

| Field (`value`) | Label | Description | `inputType` | Operators | Default Operator |
|-----------------|-------|-------------|-------------|-----------|------------------|
| `supplier_name` | Supplier Name | Name of the supplier | `text` | `equals`, `contains` | `equals` |
| `supplier_category` | Supplier Category | Category of the supplier | `dropdown` | `equals`, `is one of` | `equals` |
| `invoice_date` | Invoice Date | Date on the invoice | `date` | `before`, `after`, `equals` | `equals` |
| `due_date` | Due Date | Payment due date | `date` | `before`, `after`, `equals` | `equals` |
| `is_non_po_invoice` | Is Non-PO Invoice | Invoice without a purchase order | `boolean` | — | — |
| `po_number` | PO Number | Purchase order number | `text` | `Exists`, `Does Not Exist`, `Equals`, `Starts With`, `Contains` | `exists` |
| `payment_terms` | Payment Terms | Payment terms code | `dropdown` | `equals` | `equals` |
| `invoice_urgency` | Invoice Urgency | Urgency level of the invoice | `dropdown` | `equals` | `equals` |

**Supplier Category dropdown options:**

| Value | Label |
|-------|-------|
| `strategic` | Strategic Partner |
| `preferred` | Preferred Supplier |
| `standard` | Standard |
| `one_time` | One-Time Vendor |
| `high_risk` | High Risk |

**Payment Terms dropdown options:**

| Value | Label |
|-------|-------|
| `net_30` | Net 30 |
| `net_45` | Net 45 |
| `net_60` | Net 60 |
| `net_90` | Net 90 |
| `due_on_receipt` | Due on Receipt |
| `2_10_net_30` | 2/10 Net 30 |

**Invoice Urgency dropdown options:**

| Value | Label |
|-------|-------|
| `standard` | Standard |
| `express` | Express |

---

## THEN (Actions) Section — `actionOptions.routing`

| Action (`value`) | Label |
|------------------|-------|
| `route_to_approver` | Route to approver |
| `route_to_department` | Route to department head |
| `route_to_cfo` | Escalate to CFO |
| `add_reviewer` | Add additional reviewer |

---

## Condition Logic

### Combinators

| Combinator | Description |
|------------|-------------|
| **AND (Match ALL)** | All conditions in the group must be true |
| **OR (Match ANY)** | At least one condition must be true |

### Nested Groups

- Groups can be nested to create complex logic.
- Each group has its own combinator.
- Maximum nesting depth: 3 levels recommended.

---

## Operator Reference (All Operators Used in Routing Conditions)

| Operator | Label | Input Required |
|----------|-------|----------------|
| `equals` / `=` | Equals | Yes |
| `not_equals` | Does Not Equal | Yes |
| `gt` | `>` | Yes (numeric/currency) |
| `gte` | `>=` | Yes (numeric/currency) |
| `lt` | `<` | Yes (numeric/currency) |
| `lte` | `<=` | Yes (numeric/currency) |
| `contains` | Contains | Yes (text) |
| `starts_with` | Starts With | Yes (text) |
| `in` | Is One Of | Yes (multi-select) |
| `exists` | Exists | No |
| `not_exists` | Does Not Exist | No |
| `before` | Before | Yes (date) |
| `after` | After | Yes (date) |

---

## Flow Control

### Default Behavior

Approval Routing rules default to **Continue Processing** — multiple routing rules can evaluate for different invoice scenarios.

### Override

Users can change flow to **Stop Processing** to ensure only one routing rule applies. Common for specialized rules (e.g., "Rush Payment" should override all other routing).

### System Safety Net

If no routing rule matches an invoice, the **Fallback Approval Route** safety net rule routes the invoice to the AP Manager role. This ensures no invoice reaches Phase 6 without an approval path.

---

## Scope & Multi-Tenancy

### Scope Types

```typescript
type EntityScopeType = "global" | "specific";

interface EntityScope {
  type: EntityScopeType;
  companyCodes: string[];
  erpSystems: string[];
}
```

| Scope | Description |
|-------|-------------|
| **Global** | Rule applies to all company codes |
| **Specific** | Rule applies to selected company codes and/or ERP systems |

---

## data-testid Reference

| Element | `data-testid` |
|---------|---------------|
| Routing type: Sequential | `routing-type-sequential` |
| Routing type: Parallel | `routing-type-parallel` |
| Routing type: Line-Item Split | `routing-type-line_split` |
| Line-split Group By select | `select-line-split-group-by` |
| Line-split Route To select | `select-line-split-route-to` |
| Line-split Fallback select | `select-line-split-fallback` |
| Header charges: Largest line owner | `radio-header-charges-largest` |
| Header charges: Separate approval | `radio-header-charges-separate` |
| Post action: Mark approved | `radio-post-mark-approved` |
| Post action: Header approver | `radio-post-header-approver` |
| Add signoff approver button | `button-add-signoff-approver` |
| SLA enabled switch | `switch-sla-enabled` |
| SLA days input | `input-sla-days` |
| SLA action select | `select-sla-action` |
| SLA escalation role select | `select-sla-role` |

---

## Integration Notes

- Routing rules execute after Phase 5 (Auto-Approval). Only invoices that were **not** auto-approved reach Phase 6.
- The `skipIfAutoApproved` setting in `RoutingSettings` can bypass routing entirely for auto-approved invoices.
- The `approvalStrategy` field on each rule (`"custom"` or `"financial_policy"`) determines whether the rule uses custom workflow configuration or delegates to Global Settings DoA tiers.
- Line-Item Split routing creates sub-approval requests that are tracked independently.
- The Fallback Approval Route safety net catches any invoice without a matching routing rule.
- ID-based condition fields (`gl_account`, `cost_center`, `project_code`, `po_number`) trigger a validation warning when the rule is scoped to multiple entities, as IDs may differ across ERP systems.
