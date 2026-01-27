# Alevate AP v2.0 - Global Settings Functional Specification

## Document Information
| Attribute | Value |
|-----------|-------|
| Version | 2.1 |
| Last Updated | January 27, 2026 |
| Status | Production |
| Owner | AP Automation Product Team |

---

## 1. Executive Overview

### 1.1 Purpose
The Global Settings page serves as the centralized configuration hub for Alevate AP, controlling system-wide behavior for invoice processing, financial controls, approval governance, and operational KPIs. Settings defined here establish the baseline configuration that all invoices follow unless overridden by specific Business Rules or entity-level configurations.

### 1.2 Access Requirements
| Role | Access Level |
|------|--------------|
| System Administrator | Full Read/Write |
| AP Manager | Read/Write (except AI settings) |
| Controller | Read/Write (Financial & Governance) |
| AP Specialist | Read Only |
| Auditor | Read Only |

### 1.3 Navigation Path
`Settings` → `Global Settings`

---

## 2. Page Architecture

### 2.1 Layout Structure
The page uses a **left navigation menu** with **content panels** on the right:

```
┌─────────────────────────────────────────────────────────────┐
│  Header: Title + Entity Scope Selector + Save/Reset        │
├──────────────┬──────────────────────────────────────────────┤
│              │                                              │
│  Navigation  │           Active Section Content             │
│  Menu        │                                              │
│              │                                              │
│  • General   │                                              │
│  • Financial │                                              │
│  • Governance│                                              │
│  • KPIs      │                                              │
│  • Audit     │                                              │
│              │                                              │
└──────────────┴──────────────────────────────────────────────┘
```

### 2.2 Navigation Sections

| Section ID | Label | Icon | Description |
|------------|-------|------|-------------|
| `general` | General & AI | Settings | AI processing modes and system defaults |
| `financial` | Posting & Tax Controls | DollarSign | Fiscal periods, posting rules, tax mappings |
| `governance` | Approval Governance | ShieldCheck | DoA limits, approval policies, workflow controls |
| `kpis` | Operational KPIs & Targets | Target | Performance benchmarks and goals |
| `audit` | Audit Trail | History | Configuration change history |

---

## 3. Entity Scope Selector

### 3.1 Overview
Located in the page header, allows administrators to configure settings at Global level or for specific Company Codes.

### 3.2 Available Scopes
| Scope | Type | Description |
|-------|------|-------------|
| Global (Default) | Global | System-wide baseline configuration |
| 1000 - US Operations | Company Code | US-specific overrides |
| 2000 - Europe Operations | Company Code | European entity overrides |
| 3000 - APAC Operations | Company Code | Asia-Pacific overrides |
| 4000 - Latin America | Company Code | LATAM entity overrides |

### 3.3 Inheritance Model
```
Global (Default)
    ├── Company Code 1000 (inherits from Global, can override)
    ├── Company Code 2000 (inherits from Global, can override)
    ├── Company Code 3000 (inherits from Global, can override)
    └── Company Code 4000 (inherits from Global, can override)
```

### 3.4 Override Indicators
| Icon | Color | Meaning |
|------|-------|---------|
| Link | Blue | Value inherited from Global Default |
| Unlink | Amber | Value overridden for this entity |

### 3.5 Business Use Case
**Multi-National Corporation**: A company with operations in US (USD), UK (GBP), and Germany (EUR) can set:
- **Global**: USD base currency, ET timezone
- **UK01 Override**: GBP currency, GMT timezone
- **DE01 Override**: EUR currency, CET timezone

---

## 4. Section 1: General & AI

### 4.1 AI Processing Mode

#### 4.1.1 Autonomous Level
| Field | Type | Options | Default |
|-------|------|---------|---------|
| Autonomous Level | Select | Rules Only, AI Assisted, AI Agents | AI Assisted |

**Option Descriptions:**

| Option | Behavior | Use Case |
|--------|----------|----------|
| **Rules Only** | Manual processing with business rule automation. No AI involvement. | Organizations with strict compliance requirements or those piloting the system |
| **AI Assisted** | AI provides suggestions and flags exceptions. Humans approve all actions. | Standard deployment - balance of automation and human oversight |
| **AI Agents** | Fully autonomous processing with AI agents. Exceptions escalated to humans. | High-volume AP teams seeking maximum automation |

**Product Behavior by Mode:**

| Feature | Rules Only | AI Assisted | AI Agents |
|---------|-----------|-------------|-----------|
| Auto-data extraction | ❌ | ✅ Suggested | ✅ Auto-applied |
| Exception resolution | Manual | Suggestions | Auto-fix attempts |
| Approval routing | Rule-based | Rule-based | AI-optimized |
| Confidence threshold | N/A | N/A | Configurable |

#### 4.1.2 Confidence Threshold
*Only visible when Autonomous Level = "AI Agents"*

| Field | Type | Range | Default |
|-------|------|-------|---------|
| Confidence Threshold | Slider | 50% - 99% | 85% |

**Behavior:**
- **Lower threshold (50-70%)**: More automation, higher risk of errors
- **Medium threshold (70-85%)**: Balanced approach
- **Higher threshold (85-99%)**: More human review, fewer autonomous actions

**Touchpoints:**
- Affects AI Agents page behavior
- Influences auto-approval decisions
- Controls exception auto-resolution attempts

### 4.2 System Defaults

#### 4.2.1 Base Currency
| Field | Type | Options | Default |
|-------|------|---------|---------|
| Base Currency | Select | USD, EUR, GBP, JPY, CHF, CAD | USD |

**Impact:**
- Dashboard reporting currency
- DoA tier threshold display
- Analytics & metrics aggregation

#### 4.2.2 Timezone
| Field | Type | Options | Default |
|-------|------|---------|---------|
| Timezone | Select | UTC, ET, CT, PT, GMT, CET, JST | America/New_York |

**Impact:**
- Timestamp display across UI
- Audit trail timestamps
- Scheduled job execution times
- Report generation timing

#### 4.2.3 Date Format
| Field | Type | Options | Default |
|-------|------|---------|---------|
| Date Format | Select | MM/DD/YYYY, DD/MM/YYYY, YYYY-MM-DD | MM/DD/YYYY |

**Impact:**
- All date fields across the application
- PDF/Excel exports
- Email notifications

#### 4.2.4 Data Retention
| Field | Type | Options | Default |
|-------|------|---------|---------|
| Data Retention | Select | 7 Years, 10 Years | 7 Years |

**Compliance Context:**
- SOX requires 7 years minimum
- Some industries require 10 years
- Affects storage costs and database size

---

## 5. Section 2: Posting & Tax Controls

### 5.1 Posting Configuration

#### 5.1.1 Posting Date Source
| Field | Type | Options | Default | Badge |
|-------|------|---------|---------|-------|
| Posting Date Source | Select | Use Invoice Date, Use Received Date, Use Current System Date | Use Invoice Date | "Default" |

**Behavior by Option:**

| Option | Posting Date Used | Use Case |
|--------|-------------------|----------|
| **Use Invoice Date** | Date printed on invoice | Standard accrual accounting |
| **Use Received Date** | Date invoice was received in system | Cash-basis or receipt-focused |
| **Use Current System Date** | Today's date when posted | Real-time posting |

#### 5.1.2 Closed Period Action
| Field | Type | Options | Default | Badge |
|-------|------|---------|---------|-------|
| Closed Period Action | Select | Auto-Move to Next Open Period, Block / Error | Auto-Move | "Recommended" |

**Auto-Move Sub-Options:**

| Sub-Field | Options | Default | Badge |
|-----------|---------|---------|-------|
| Move To | First Day of Current Period, Current System Date | First Day of Current Period | "Accrual-Friendly" |

**Block/Error Sub-Options:**

| Sub-Field | Options | Default | Required |
|-----------|---------|---------|----------|
| Assign Resolution To | AP Manager (Role), Controller (Role), Specific User | AP Manager | Yes |
| Select User | User picker | - | If "Specific User" |

**Scenario Walkthrough:**
```
Invoice Date: January 31, 2026
January Period: Closed
Today: February 4, 2026

If Auto-Move + "First Day of Current Period":
  → Posts to February 1, 2026

If Auto-Move + "Current System Date":
  → Posts to February 4, 2026

If Block/Error:
  → Invoice held, task created for configured assignee
```

#### 5.1.3 Back-Posting Window (AP Grace Period)
| Field | Type | Range | Default |
|-------|------|-------|---------|
| Back-Posting Window | Number | 0-30 days | 5 days |

**Business Context:**
After a period closes, AP teams often receive late invoices. This grace window allows posting to the previous period for X days after close.

**Example:**
- January closes on January 31
- Grace period = 5 days
- Until February 5, invoices dated in January can still post to January

#### 5.1.4 Fiscal Year Variant
| Field | Type | Options | Default |
|-------|------|---------|---------|
| Fiscal Year Variant | Select | Jan-Dec, Apr-Mar, Jul-Jun | Jan-Dec |

**Regional Patterns:**
| Variant | Common Usage |
|---------|--------------|
| Jan-Dec | US, most of Europe, China |
| Apr-Mar | UK, Japan, India, Canada (government) |
| Jul-Jun | Australia, New Zealand, some US states |

### 5.2 Fiscal Period Manager

#### 5.2.1 Purpose
Manages open/closed fiscal periods for posting control. Provides visibility into pending invoices and posted amounts per period.

#### 5.2.2 Fields per Period
| Column | Type | Editable | Description |
|--------|------|----------|-------------|
| # | Display | No | Period number (1-12) |
| Period | Display | No | Month name |
| Start Date | Date Picker | Yes* | Period start date |
| End Date | Date Picker | Yes* | Period end date |
| Pending | Display | No | Count of unposted invoices |
| Posted | Display | No | Total $ amount posted |
| Status | Toggle Button | Yes | Open / Closed |

*Date edits enforce continuity - changing one date auto-adjusts adjacent periods.

#### 5.2.3 Generate Periods Function
Button to auto-generate 12 fiscal periods based on selected year and fiscal year variant.

#### 5.2.4 Warning Indicators
| Indicator | Trigger | Icon |
|-----------|---------|------|
| Pending Warning | Pending > 0 when closing | ⚠️ Amber |
| Zero Posted | Closing with $0 posted | ⚠️ Amber |

#### 5.2.5 Business Rules Integration
When an invoice's posting date falls into a closed period:
1. System checks Back-Posting Window (grace period)
2. If within grace: Allow posting
3. If outside grace:
   - If Auto-Move: Redirect to next open period
   - If Block: Create resolution task

### 5.3 Jurisdiction Tax Mappings

#### 5.3.1 Purpose
Define default tax codes based on supplier country, ship-to country, and province/state. These mappings are fallbacks when no Invoice, PO, or specific Allocation Rule provides a tax code.

#### 5.3.2 Mapping Fields
| Column | Type | Description |
|--------|------|-------------|
| Supplier Country | Country Picker | Vendor's country of origin |
| Ship-To Country | Country Picker | Destination country for goods/services |
| Province / State | Cascading Select | State/province within ship-to country |
| Default Tax Code | Country-specific Select | Tax code from tax master data |
| Rate (%) | Display/Input | Auto-populated from tax code selection |

#### 5.3.3 Import/Export
| Button | Function |
|--------|----------|
| Export | Download current mappings as CSV |
| Import | Upload CSV to bulk update mappings |

#### 5.3.4 Hierarchy of Tax Determination
```
1. Invoice Line → Explicit tax code from supplier
2. PO Line → Tax code from purchase order
3. Coding Rule → Tax code from Business Rules
4. Jurisdiction Mapping → This fallback table
5. Default → Error: "Tax code required"
```

#### 5.3.5 Supported Countries
The system includes comprehensive tax codes for:
- **North America**: US (State sales tax), Canada (GST/HST/PST/QST)
- **Europe**: Germany (UST), UK (VAT), France (TVA), Netherlands (BTW), Switzerland (MWST)
- **Asia-Pacific**: Japan (JCT), Australia (GST)
- **Latin America**: Mexico (IVA)

---

## 6. Section 3: Approval Governance

### 6.1 Financial Authority Limits (DoA Tiers)

#### 6.1.1 Purpose
Define sequential approval thresholds based on invoice amounts. These limits apply to all invoices unless a specific Routing Rule overrides them.

#### 6.1.2 Tier Configuration
| Column | Type | Description |
|--------|------|-------------|
| Min ($) | Number (first row), Display (subsequent) | Lower bound of tier |
| Max ($) | Number | Upper bound of tier |
| Approval Chain | Multi-select Popover | User Groups and/or Roles |
| Require All | Checkbox | If true, all approvers must approve |
| Actions | Button | Delete tier |

#### 6.1.3 Auto-Linking Behavior
When Max is updated on a tier, the Min of the next tier auto-updates to Max + 0.01:
```
Tier 1: $0 - $10,000
Tier 2: $10,000.01 - $50,000 (auto-linked)
Tier 3: $50,000.01 - $100,000 (auto-linked)
```

#### 6.1.4 Default Configuration
| Tier | Range | Approval Chain | Require All |
|------|-------|----------------|-------------|
| 1 | $0 - $10,000 | AP Manager | No |
| 2 | $10,001 - $50,000 | AP Manager → Controller | Yes |
| 3 | $50,001 - $100,000,000 | Controller → CFO | Yes |

#### 6.1.5 Currency Selection
DoA thresholds can be set in any supported currency (USD, EUR, GBP, etc.). The system converts invoice amounts for comparison.

### 6.2 Auto-Approval Safety Nets

#### 6.2.1 Purpose
System-wide guardrails for autonomous AI approvals. These limits override all individual Business Rules to prevent runaway automation.

#### 6.2.2 Enable/Disable Toggle
| Field | Type | Default | Description |
|-------|------|---------|-------------|
| Safety Nets Enabled | Toggle Switch | **Disabled** | Master toggle to enable/disable auto-approval limits |

**Behavior When Disabled:**
- All configuration fields are greyed out and non-editable
- Progress bars show "No limit" instead of usage metrics
- AI can auto-approve unlimited invoices (no daily caps)
- Info message displays: "Safety Nets Disabled: AI can auto-approve unlimited invoices. Enable this feature to set daily limits on autonomous approvals."

**Behavior When Enabled:**
- All configuration fields become active and editable
- Progress bars show real-time daily usage
- Warning message displays safety override behavior

#### 6.2.3 Configuration Fields
| Field | Type | Default | Description |
|-------|------|---------|-------------|
| Max Daily Value | Currency Input | $25,000 | Maximum cumulative value AI can auto-approve per day |
| Max Daily Count | Number | 50 | Maximum number of invoices AI can auto-approve per day |
| Fallback Assignee | Dropdown | AP Manager Group | User/group to route excess invoices when limits reached |
| Send Email Alert | Toggle | Enabled | Notify AP Managers immediately when circuit breaker trips |

**Fallback Assignee Options:**
- **AP Manager Group** (Default) - Routes to the AP Manager team queue
- **CFO** - Escalates directly to Chief Financial Officer
- **Controller** - Routes to the Controller for review

*Note: All fields are only editable when Safety Nets is enabled.*

#### 6.2.4 Real-Time Progress Display
*Only visible when Safety Nets is enabled*
```
Daily Value: $12,450 / $25,000 [=======>        ] 49.8%
Daily Count: 18 / 50           [=====>          ] 36%
```

*When disabled, displays:*
```
Daily Value: —                 [                ] No limit
Daily Count: —                 [                ] No limit
```

#### 6.2.5 Behavior When Limits Reached (Circuit Breaker)
When either limit is reached (and Safety Nets is enabled):
1. **Auto-Approval Suspended** - AI immediately stops auto-approving invoices
2. **Fallback Routing** - Excess invoices routed to configured Fallback Assignee (AP Manager Group, CFO, or Controller)
3. **Email Alert** - If enabled, AP Managers receive immediate notification to investigate (busy day vs. potential fraud)
4. **Reset Timer** - Circuit breaker resets at 00:00 server time (next business day)

**Warning Message Displayed:**
> ⚠️ **Circuit Breaker Active:** If these limits are exceeded, Auto-Approval will be suspended until the next business day (00:00 server time). Excess invoices will be routed to **[Fallback Assignee]**.

### 6.3 Approval Workflow Settings

#### 6.3.1 Self-Approval Block
| Field | Type | Default |
|-------|------|---------|
| Block Self-Approval | Toggle | Enabled |

**Behavior:**
- When enabled: Users cannot approve invoices they submitted, requested, or are the budget owner for
- Creates automatic delegation to next approver in chain

#### 6.3.2 Org Chart Source
| Field | Type | Options | Default |
|-------|------|---------|---------|
| Org Chart Source | Select | Identity Provider, ERP Hierarchy, Manual Entry | Identity Provider |

**Impact:**
- Controls how "Manager" relationships are determined
- Affects escalation paths
- Impacts "Route to Manager" Business Rules

#### 6.3.3 Approval Timeout
| Field | Type | Range | Default |
|-------|------|-------|---------|
| Approval Timeout | Number | 1-30 days | 3 days |

**After timeout, system takes configured action (see below).**

#### 6.3.4 Approval Reminder
| Field | Type | Range | Default |
|-------|------|-------|---------|
| Approval Reminder | Number | 1-30 days | 2 days |

**Behavior:**
- Reminders sent at 50% and 75% of timeout period
- Email + in-app notification

#### 6.3.5 Timeout Action
| Field | Type | Options | Default |
|-------|------|---------|---------|
| Action on Timeout | Select | Escalate to Manager, Notify Specific User, Notify Specific Role, Notify Admin | Escalate to Manager |

**Conditional Fields:**
| If Selected | Additional Field |
|-------------|------------------|
| Notify Specific User | User Picker (searchable) |
| Notify Specific Role | Role/Group Picker |

### 6.4 Restart Approvals Policy

#### 6.4.1 Purpose
Defines when an in-progress approval workflow should restart from the beginning due to invoice modifications.

#### 6.4.2 Configuration Options
| Trigger | Type | Default | Description |
|---------|------|---------|-------------|
| Total Amount Increase | Checkbox + Number | Enabled, 10% | Restart if amount increases by more than X% |
| Coding Change | Checkbox | Enabled | Restart if GL Account or Cost Center changes |
| Supplier Change | Checkbox | Enabled | Restart if supplier is modified |

#### 6.4.3 Audit Impact
When workflow restarts:
1. Previous approvals are voided
2. Audit trail records restart reason
3. New approval request sent to first approver
4. Original approvers notified of restart

---

## 7. Section 4: Operational KPIs & Targets

### 7.1 Supplier Portal Goals

#### 7.1.1 Portal Adoption Target
| Field | Type | Range | Default |
|-------|------|-------|---------|
| Portal Adoption Target | Slider | 0% - 100% | 50% |

**KPI Color Thresholds:**
| Color | Condition | Example (50% target) |
|-------|-----------|----------------------|
| Green | Adoption ≥ Target | ≥ 50% |
| Yellow | Target - 20% to Target - 1% | 30% - 49% |
| Red | < Target - 20% | < 30% |

**Dashboard Impact:**
- Supplier Dashboard KPI widget
- Executive summary reports
- Analytics trend charts

#### 7.1.2 Onboarding Critical Threshold
| Field | Type | Range | Default |
|-------|------|-------|---------|
| Onboarding Critical Threshold | Number | 1-90 days | 14 days |

**Behavior:**
- Suppliers pending registration > X days flagged as "At Risk" or "Stalled"
- Appears in Suppliers page status filter
- Triggers automated reminder emails

### 7.2 Invoice Processing Targets

#### 7.2.1 Touchless Processing Rate
| Field | Type | Range | Default |
|-------|------|-------|---------|
| Touchless Processing Rate | Slider | 0% - 100% | 75% |

**Definition:**
Percentage of invoices processed from receipt to posting without any manual intervention (straight-through processing).

#### 7.2.2 Average Processing Time
| Field | Type | Range | Default | Unit Options |
|-------|------|-------|---------|--------------|
| Average Processing Time | Number + Unit Select | 1-168 (hours) / 1-30 (days) | 2 | Hours, Days |

**Definition:**
Target average time from invoice receipt to ERP posting.

**Component Structure:**
```
┌─────────────────────────────────────────────────────────────┐
│  Average Processing Time ⓘ                                 │
│  Target: Process invoices within 2 days                     │
│                                          [ 2 ] [ Days ▼ ]   │
└─────────────────────────────────────────────────────────────┘
```

**Unit Toggle Behavior:**
- When switching from Days to Hours: Max value adjusts to 168
- When switching from Hours to Days: Max value adjusts to 30
- Description text updates dynamically: "Process invoices within X hours/days"

#### 7.2.3 Target Resolution Time
| Field | Type | Range | Default | Unit Options |
|-------|------|-------|---------|--------------|
| Target Resolution Time | Number + Unit Select | 1-168 (hours) / 1-30 (days) | 2 | Hours, Days |

**Definition:**
Maximum time allowed to resolve an exception before it is flagged as an Internal SLA breach. This setting directly controls the "Internal SLA Breaches" metric displayed in the Resolution Center.

**Component Structure:**
```
┌─────────────────────────────────────────────────────────────┐
│  Target Resolution Time ⓘ                                   │
│  Internal SLA: Resolve exceptions within 2 days              │
│                                          [ 2 ] [ Days ▼ ]    │
└─────────────────────────────────────────────────────────────┘
```

**Tooltip Content:**
> "Maximum time allowed to resolve an exception before it is flagged as an SLA breach."

**Business Context:**
This setting tracks **internal efficiency** ("How slow are we?") rather than vendor payment timelines ("When do we pay?"). It measures the team's responsiveness in addressing exceptions.

### 7.3 Resolution Center Integration

#### 7.3.1 Internal SLA Breaches Metric
The Target Resolution Time setting directly feeds the "Internal SLA Breaches" KPI widget displayed in the Resolution Center dashboard.

**Widget Display:**
```
┌─────────────────────────────────┐
│  🕐 Internal SLA Breaches ⓘ    │
│  11                             │
│  Exceeded 2 day target          │
└─────────────────────────────────┘
```

**Calculation Logic:**
```typescript
// Breach calculation based on receivedDate + targetResolutionTime
const today = new Date();
today.setHours(0, 0, 0, 0); // Normalize to start of day

const slaBreachCount = exceptions.filter(e => {
  if (!e.receivedDate) return false;
  const receivedDate = new Date(e.receivedDate);
  receivedDate.setHours(0, 0, 0, 0); // Normalize
  const daysStuck = Math.floor((today.getTime() - receivedDate.getTime()) / (1000 * 60 * 60 * 24));
  return daysStuck > TARGET_RESOLUTION_TIME_DAYS; // Strictly greater than
}).length;
```

**Key Behaviors:**
- Uses `receivedDate` (when exception entered queue) as the baseline
- Comparison is **strictly greater than** (not ≥) - items exactly at threshold are NOT breaches
- Date normalization prevents timezone boundary edge cases
- Widget turns red with destructive border when breaches > 0

**Tooltip Content:**
> "Shows the number of exceptions that have been open longer than the Internal Target of X days defined in Global Settings."

#### 7.3.2 Cross-Page Touchpoint
| Page | Setting Used | Behavior |
|------|--------------|----------|
| Resolution Center | Target Resolution Time | KPI widget shows breach count |
| Exception Detail | Target Resolution Time | "SLA Status" indicator on individual items |
| Analytics | Target Resolution Time | Trend charts for SLA compliance |

---

## 8. Section 5: Audit Trail

### 8.1 Purpose
Provides complete change history for all Global Settings configurations. Critical for SOX compliance, internal audits, and troubleshooting.

### 8.2 Audit Entry Fields
| Field | Description |
|-------|-------------|
| Timestamp | Date and time of change |
| User | Name of user who made change |
| Section | Which settings section was modified |
| Field | Specific field that changed |
| Old Value | Previous value |
| New Value | New value |
| Action | Created, Updated, or Deleted |

### 8.3 Visual Indicators
| Action | Icon | Background Color |
|--------|------|------------------|
| Created | Plus | Green |
| Updated | Settings | Blue |
| Deleted | Trash | Red |

### 8.4 Data Retention
Audit entries are retained according to the Data Retention setting (7 or 10 years).

---

## 9. Cross-System Touchpoints

### 9.1 Impact on Invoice Processing Pipeline

| Stage | Affected Settings |
|-------|-------------------|
| **Data Capture** | AI Processing Mode, Confidence Threshold |
| **Validation** | Field Settings (Required fields) |
| **Matching** | (Business Rules) |
| **Coding** | Tax Mappings (fallback) |
| **Approval** | DoA Tiers, Timeout, Self-Approval Block |
| **Posting** | Fiscal Periods, Posting Date Source, Closed Period Action |

### 9.2 Related Pages & Features

| Page | Relationship |
|------|--------------|
| **Business Rules** | DoA Tiers can be overridden by specific Routing Rules |
| **Invoices** | All settings affect invoice processing behavior |
| **Suppliers** | Portal Adoption Target affects KPI display |
| **AI Agents** | Autonomous Level and Confidence Threshold control agent behavior |
| **Analytics** | KPI Targets define dashboard benchmarks |
| **Field Settings** | Inheritance model shared (Global → Company Code) |
| **Users & Roles** | Role definitions used in DoA tiers and approvals |

### 9.3 ERP Integration Points

| Setting | ERP Sync Requirement |
|---------|---------------------|
| Fiscal Periods | Should align with ERP fiscal calendar |
| Tax Codes | Must match ERP tax code master |
| Posting Date | Sent to ERP with document |
| DoA Tiers | May need alignment with ERP approval workflow |

---

## 10. Configuration Scenarios

### 10.1 Conservative Setup (Maximum Oversight)
```
AI Processing Mode: Rules Only
Closed Period Action: Block / Error
DoA Tiers: Low thresholds, Require All = Yes
Self-Approval Block: Enabled
Auto-Approval Safety Nets: Low limits ($5,000 / 10 invoices)
Restart Policy: All triggers enabled at 5%
```

### 10.2 Aggressive Automation Setup
```
AI Processing Mode: AI Agents
Confidence Threshold: 70%
Closed Period Action: Auto-Move
DoA Tiers: Higher thresholds
Self-Approval Block: Enabled
Auto-Approval Safety Nets: Higher limits ($100,000 / 200 invoices)
Restart Policy: Only amount increase > 25%
```

### 10.3 Multi-National Configuration
```
Global:
  - Base Currency: USD
  - Timezone: ET
  - Fiscal Year: Jan-Dec

Entity US01:
  - Inherits all from Global

Entity UK01:
  - Base Currency: GBP (override)
  - Timezone: GMT (override)
  - Fiscal Year: Apr-Mar (override)

Entity DE01:
  - Base Currency: EUR (override)
  - Timezone: CET (override)
```

---

## 11. Validation Rules & Error Handling

### 11.1 Field Validation

| Field | Validation Rule |
|-------|-----------------|
| DoA Max Amount | Must be > Min Amount |
| DoA Min Amount | Auto-linked from previous tier |
| Fiscal Period Start | Must be ≤ End Date |
| Fiscal Period End | Must be ≥ Start Date |
| Confidence Threshold | 50-99% range |
| Back-Posting Window | 0-30 days |
| Approval Timeout | 1-30 days |

### 11.2 Required Fields

| Condition | Required Field |
|-----------|----------------|
| Block/Error + Specific User | User selection required |
| Timeout Action = Notify Specific User | User selection required |
| Timeout Action = Notify Specific Role | Role selection required |

### 11.3 Error Messages

| Error | Message |
|-------|---------|
| Invalid Date Range | "Start date cannot be after end date." |
| Date Continuity | "Date auto-corrected to maintain continuity with previous/next period." |
| Missing Required | "User is required when 'Specific User' is selected" |

---

## 12. API Reference

### 12.1 Settings Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/settings/global` | Retrieve all global settings |
| PUT | `/api/settings/global` | Update global settings |
| GET | `/api/settings/entity/{code}` | Get entity-specific settings |
| PUT | `/api/settings/entity/{code}` | Update entity settings |
| GET | `/api/settings/audit` | Retrieve audit trail |

### 12.2 Request/Response Example

```json
PUT /api/settings/global
{
  "autonomousLevel": "ai-assisted",
  "confidenceThreshold": 85,
  "baseCurrency": "USD",
  "timezone": "America/New_York",
  "dateFormat": "MM/DD/YYYY",
  "dataRetention": 7,
  "postingDateSource": "invoice_date",
  "closedPeriodAction": "auto_move",
  "autoMoveTarget": "first_day_of_period",
  "apGracePeriod": 5,
  "fiscalYearVariant": "jan_dec",
  "blockSelfApproval": true,
  "approvalTimeout": 3,
  "timeoutAction": "escalate_manager"
}
```

---

## 13. Security & Compliance

### 13.1 Access Control Matrix

#### Standard System Roles

| Role | Description | Key Permissions |
|------|-------------|-----------------|
| **Admin** | System configuration, integration management, user administration | manage system, manage integrations |
| **AP Manager** | Team oversight, AP configuration, escalation handling, reporting | view invoices, approve invoices |
| **AP Specialist** | Day-to-day invoice processing, exception handling, resolve discrepancies | view invoices, edit invoices |
| **Approver** | Approve invoices within delegation limits, review exceptions | view invoices, approve invoices |
| **Buyer** | Create and manage purchase orders, vendor relationships | view invoices, view POs |
| **Requisitioner** | Create purchase requisitions, track order status | view invoices, create requisitions |
| **MDM Specialist** | Manage master data (vendors, GL accounts, cost centers, tax codes) | manage master data, view invoices |

#### Global Settings Permissions Matrix

| Action | Admin | AP Manager | AP Specialist | Approver | Buyer | Requisitioner | MDM Specialist |
|--------|-------|------------|---------------|----------|-------|---------------|----------------|
| View Settings | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Modify AI Settings | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Modify Financial Settings | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Modify Governance Settings | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Modify KPI Targets | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Modify Master Data Settings | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ |
| View Audit Trail | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Export Settings | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |

### 13.2 SOX Compliance Features

| Feature | Description |
|---------|-------------|
| Audit Trail | All changes logged with user, timestamp, old/new values |
| Separation of Duties | Self-approval block enforced |
| Approval Limits | DoA tiers with dual signature option |
| Data Retention | 7-10 year retention meets SOX requirements |

---

## 14. Troubleshooting Guide

### 14.1 Common Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| Invoices posting to wrong period | Closed Period Action misconfigured | Check Auto-Move vs Block setting |
| Approvals not escalating | Timeout too long | Reduce timeout days |
| AI not auto-approving | Safety net limits reached | Check daily value/count limits |
| Tax codes not applying | Mapping not configured | Add Jurisdiction Tax Mapping |

### 14.2 Diagnostic Steps

1. **Check Audit Trail** - View recent changes that may have caused issue
2. **Verify Entity Scope** - Ensure correct entity is selected
3. **Check Inheritance** - Look for override indicators
4. **Test with Single Invoice** - Isolate behavior with one transaction

---

## 15. Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | Oct 2025 | Product Team | Initial release |
| 1.5 | Nov 2025 | Product Team | Added KPIs section |
| 2.0 | Jan 2026 | Product Team | Added Auto-Approval Safety Nets, Restart Policy, Entity Scoping |

---

## Appendix A: Data Type Reference

| Type | Description | Example |
|------|-------------|---------|
| Select | Dropdown with predefined options | AI Mode |
| Toggle | Boolean on/off switch | Self-Approval Block |
| Slider | Range input with visual feedback | Confidence Threshold |
| Number | Numeric input with min/max | Timeout Days |
| Currency | Number formatted as currency | DoA Amount |
| Date | Date picker | Fiscal Period Start |
| Multi-Select | Multiple values from list | Approval Chain |
| User Picker | Searchable user selector | Specific User |
| Role Picker | Searchable role selector | Specific Role |

---

## Appendix B: Glossary

| Term | Definition |
|------|------------|
| DoA | Delegation of Authority - approval limits by amount |
| Fiscal Period | Accounting period (typically monthly) |
| Grace Period | Time after period close to allow back-posting |
| Touchless | Processing without manual intervention |
| STP | Straight-Through Processing |
| Entity | Company code or legal entity |
| Inheritance | Settings flowing from Global to Entity level |
| Override | Entity-specific value that replaces inherited value |
