# Alevate AP v2.0 — Global Settings Functional Specification

## Document Information
| Attribute | Value |
|-----------|-------|
| Version | 5.0 |
| Last Updated | May 4, 2026 |
| Status | Production |
| Owner | AP Automation Product Team |

---

## 1. Executive Overview

### 1.1 Purpose
The Global Settings page serves as the centralized configuration hub for Alevate AP, controlling system-wide behavior for invoice processing, financial controls, approval governance, and operational KPIs. Settings defined here establish the baseline configuration that all invoices follow unless overridden by specific Business Rules or entity-level configurations.

### 1.2 Access Requirements
| Role | Access Level |
|------|--------------|
| System Administrator (Admin) | Full Read/Write |
| AP Manager | Read/Write (except AI settings) |
| Controller | Read/Write (Financial & Governance) |
| AP Specialist | Read Only |
| Auditor | Read Only |

### 1.3 Navigation Path
`Settings` → `Global Settings`

### 1.4 Settings Landing Page
The parent Settings page (`/settings`) displays 5 category cards in a responsive grid (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`). The Master Data card has been removed as Master Data is now accessible via the main navigation sidebar.

| Card ID | Title | Icon | Route | Badge |
|---------|-------|------|-------|-------|
| `global` | Global Settings | Globe | `/settings/global` | "AI Agents" |
| `fields` | Field Settings | FileText | `/settings/fields` | — |
| `erp` | ERP Integration | Link2 | `/settings/erp-integration` | — |
| `self-service` | AI Assisted Onboarding | Bot | `/onboarding` | "Coming Soon" |
| `users` | User & Roles | Users | `/settings/users-roles` | — |

Each card includes a description, up to 3 sub-item tags (with category-specific color coding), and a search filter (`data-testid="input-search-settings"`) that matches against title, description, sub-items, and keywords.

### 1.5 Shared State Architecture
The Global Settings page uses a React Context (`SettingsContext`) to share critical settings across pages:
- **AI Processing Mode** (`aiMode`): Shared with Business Rules page and Agents page via `useSettings()` hook
- **Confidence Threshold** (`confidenceThreshold`): Shared with Agents page
- Changes propagate immediately across all consuming pages via context + localStorage persistence
- Type: `AIMode = "rules-only" | "ai-assisted" | "ai-agents"`

---

## 2. Page Architecture

### 2.1 Layout Structure
The page uses a **left navigation menu** (56 width/`w-56`) with **content panels** on the right:

```
┌─────────────────────────────────────────────────────────────┐
│  Header: Title + Description                                │
│  Entity Scope Selector + Reset Button + Save Button         │
├──────────────┬──────────────────────────────────────────────┤
│              │                                              │
│  Navigation  │           Active Section Content             │
│  Menu        │                                              │
│              │                                              │
│  • General   │  Cards with settings fields                  │
│  • Financial │                                              │
│  • Governance│                                              │
│  • KPIs      │                                              │
│  • Audit     │                                              │
│              │                                              │
└──────────────┴──────────────────────────────────────────────┘
```

### 2.2 Header Controls
| Element | Type | data-testid | Description |
|---------|------|-------------|-------------|
| Title | H1 | — | "Global Settings" |
| Subtitle | Text | — | "Configure system-wide behavior for invoice processing" |
| Entity Scope Selector | Select | `select-entity-scope` | Configure for: Global / Company Codes |
| Reset Button | Button (outline, sm) | `button-reset` | Resets settings to defaults (toast confirmation) |
| Save Button | Button (default, sm) | `button-save` | Saves configuration (toast confirmation) |

### 2.3 Entity Scope Info Banner
When a non-global entity is selected, an info banner appears:
- Blue background with Info icon
- Text: "Editing settings for **{entityScope}**. Unset values inherit from Global Default."

### 2.4 Navigation Sections

| Section ID | Label | Icon | Description |
|------------|-------|------|-------------|
| `general` | General & AI | Settings | AI processing modes and system defaults |
| `financial` | Posting & Tax Controls | DollarSign | Fiscal periods, posting rules, tax mappings |
| `governance` | Approval Governance | ShieldCheck | DoA limits, approval policies, workflow controls |
| `kpis` | Operational KPIs & Targets | Target | Performance benchmarks and goals |
| `audit` | Audit Trail | History | Configuration change history |

**Active State**: Selected item has `bg-primary text-primary-foreground` with ChevronRight icon. Inactive items use `hover-elevate` class.

**data-testid pattern**: `nav-{sectionId}` (e.g., `nav-general`, `nav-financial`)

---

## 2.5 Change Tracking Architecture

The page maintains two parallel state snapshots to detect and display pending changes:

| Object | Type | Description |
|--------|------|-------------|
| `savedState` | `SettingsSnapshot` | Last persisted version of all tracked fields. Initialized from component defaults and updated on every successful save. |
| `currentSnapshot` | `SettingsSnapshot` | Computed inline on every render from live React state. |
| `isDirty` | `boolean` | `true` when `computeChanges(savedState, currentSnapshot).length > 0`. Drives guard dialogs and Save button state. |

**`FIELD_META` array** defines every tracked field with:
- `key` — property name on `SettingsSnapshot`
- `label` — human-readable display name
- `section` — nav section the field belongs to (used for grouping in the save modal)

**`computeChanges(saved, current)`** diffs the two snapshots and returns an array of change objects:

```typescript
interface SettingsChange {
  field: string;       // key from FIELD_META
  label: string;       // display label
  section: string;     // section name (e.g. "Approval Governance")
  oldValue: string;    // formatted saved value
  newValue: string;    // formatted current value
}
```

**`resetToSaved()`** calls every individual setter to revert all tracked fields back to `savedState` values, fully restoring the UI to the last saved state without a page reload.

---

## 2.6 Save Confirmation Modal

**data-testid**: `dialog-save-confirm`

Triggered when the user clicks **Save** and `isDirty === true`. Lists all pending changes grouped by section before committing them.

### 2.6.1 Modal Structure

| Element | Description |
|---------|-------------|
| Title | "Confirm Settings Changes" |
| Subtitle | "Review the following changes before saving. These changes will affect system-wide behavior." |
| Change Groups | One group per affected section, headed by section icon + section name + change count badge |
| Change Rows | Field label \| Old Value (muted, with "→" arrow) \| New Value (semibold) |
| Footer | Cancel (`button-cancel-save`) + Confirm & Save (`button-confirm-save`) |

### 2.6.2 Section Icons in Modal

| Section | Icon |
|---------|------|
| General & AI | Settings |
| Posting & Tax Controls | DollarSign |
| Approval Governance | ShieldCheck |
| Operational KPIs & Targets | Target |

### 2.6.3 Behavior

- If `isDirty === false`, clicking Save bypasses the modal entirely and shows the "Already up to date" banner directly.
- Clicking **Cancel** closes the modal; no changes are applied.
- Clicking **Confirm & Save** applies all changes by updating `savedState` to the current snapshot, then triggers the inline success banner.

---

## 2.7 Critical Field Warning Dialogs

**data-testid**: `dialog-critical-field`

Six fields are designated "critical". When a save is initiated and any of these fields has changed, a pre-save warning dialog fires **before** the save-confirmation modal, one field at a time.

### 2.7.1 Critical Fields

| Field Key | Label | Warning Focus |
|-----------|-------|---------------|
| `closedPeriodAction` | Closed Period Action | Downstream posting behavior; affects all invoices hitting closed periods |
| `blockSelfApproval` | Block Self-Approval | SoD compliance; disabling may violate audit requirements |
| `safetyNetsEnabled` | Auto-Approval Safety Nets | Disabling allows unlimited autonomous AI approvals without circuit-breaker protection |
| `restartOnAmountIncrease` | Restart on Amount Increase | Disabling means approval chains are not re-triggered on invoice amount changes |
| `restartOnCodingChange` | Restart on Coding Change | Disabling means approval chains are not re-triggered on GL/cost-center edits |
| `restartOnSupplierChange` | Restart on Supplier Change | Disabling means approval chains are not re-triggered when vendor is modified |

### 2.7.2 Dialog Flow

```
User clicks Save
  └─ computeChanges() runs
       └─ If critical fields changed → queue them
            └─ Show dialog-critical-field for first queued field
                 ├─ Cancel  → abort entire save (no changes applied)
                 └─ Proceed → advance to next critical field (if any)
                              └─ All critical fields acknowledged
                                   └─ Show dialog-save-confirm (full change list)
                                        └─ Confirm → apply + show banner
```

### 2.7.3 Dialog Footer

| Button | data-testid | Action |
|--------|-------------|--------|
| Cancel | `button-cancel-critical` | Aborts save entirely |
| Confirm Change | `button-confirm-critical` | Acknowledges this critical field; advances to next |

---

## 2.8 Unsaved Changes Guard

**data-testid**: `dialog-unsaved-changes`

Triggered when the user clicks a **navigation section item** while `isDirty === true`. Prevents accidental data loss when switching sections mid-edit.

### 2.8.1 Modal Structure

| Element | Description |
|---------|-------------|
| Title | "Unsaved Changes" |
| Body | "You have unsaved changes in **[Current Section Name]**. What would you like to do?" |
| Keep Editing | Dismisses dialog; user remains on current section (`button-keep-editing`) |
| Discard Changes | Calls `resetToSaved()`, then navigates to the target section (`button-discard-changes`) |
| Save & Switch | Opens the save-confirmation modal flow; navigates to target section after a successful save (`button-save-and-switch`) |

### 2.8.2 Key Behaviors

- The dialog stores the **intended target section** in a `pendingNavSection` state variable so that after Save & Switch the navigation resolves correctly.
- **Discard Changes** is fully reversible only within the same session before any subsequent save — once discarded, the previous unsaved values are gone.
- **Save & Switch** respects the full critical-field warning flow before displaying the save-confirmation modal.

---

## 2.9 Inline Save Success Banner

Replaces the previous bottom-right toast notification. Renders between the page header row and the entity scope info notice, spanning the full content width.

### 2.9.1 Trigger Conditions

| Scenario | Background Color | Icon | Primary Message | Secondary Message |
|----------|-----------------|------|-----------------|-------------------|
| Changes saved (count ≥ 1) | `hsl(152 52% 44%)` — medium green | CheckCircle2 | "Settings saved" | "N changes applied across [Section Name(s)]" |
| Save with no pending changes | `hsl(215 20% 40%)` — muted slate | Info | "Already up to date" | "No changes were detected." |

### 2.9.2 Banner Elements

| Element | data-testid | Description |
|---------|-------------|-------------|
| Container | `banner-save-success` | Full-width, `rounded-md`, white text, `relative overflow-hidden` |
| Status icon | — | CheckCircle2 (green scenario) or Info (no-change scenario) |
| Primary text | — | Bold save result label |
| Secondary text | — | Change count and affected sections summary |
| Dismiss button | `button-dismiss-banner` | Ghost icon button (X); dismisses immediately |
| Progress bar | — | Absolutely positioned bottom strip, `bg-white/40`, depletes from 100 % → 0 % over 5 seconds via CSS animation |

### 2.9.3 Auto-Dismiss Behavior

- Banner auto-dismisses after **5 seconds** via a `useRef`-stored `setTimeout`.
- Timer is cleared on: manual dismiss click, component unmount, or a new save action that replaces the banner.
- State: `saveBanner: { message, sections, count } | null` — set to `null` on dismiss.

---

## 3. Entity Scope Selector

### 3.1 Overview
Located in the page header, allows administrators to configure settings at Global level or for specific Company Codes.

### 3.2 Available Scopes
| Scope | Value | Icon | Description |
|-------|-------|------|-------------|
| Global (Default) | `global` | Globe | System-wide baseline configuration |
| 1000 - US Operations | `1000` | Building2 | US-specific overrides |
| 2000 - Europe Operations | `2000` | Building2 | European entity overrides |
| 3000 - APAC Operations | `3000` | Building2 | Asia-Pacific overrides |
| 4000 - Latin America | `4000` | Building2 | LATAM entity overrides |

### 3.3 Entity Currency Mapping
| Entity Scope | Currency |
|--------------|----------|
| global | USD |
| US01 | USD |
| UK01 | GBP |
| DE01 | EUR |
| CA01 | CAD |

### 3.4 Inheritance Model
```
Global (Default)
    ├── Company Code 1000 (inherits from Global, can override)
    ├── Company Code 2000 (inherits from Global, can override)
    ├── Company Code 3000 (inherits from Global, can override)
    └── Company Code 4000 (inherits from Global, can override)
```

### 3.5 Override Indicators (InheritanceIcon Component)
Displayed next to overridable fields when an entity scope is selected:

| Icon | Color | Meaning |
|------|-------|---------|
| Link | Blue | Value inherited from Global Default |
| Unlink | Amber | Value overridden for this entity |

### 3.6 Overridable Entity Fields
Each entity stores overrides in an `overrides` object with these optional fields:
- `baseCurrency` (string)
- `timezone` (string)
- `dateFormat` (string)

### 3.7 Default Entity Data
| Entity Code | Entity Name | Country | Overrides |
|-------------|-------------|---------|-----------|
| US01 | Acme Corp - USA | United States | None (inherits all) |
| UK01 | Acme Corp - UK | United Kingdom | baseCurrency: GBP, timezone: Europe/London |
| DE01 | Acme Corp - Germany | Germany | baseCurrency: EUR, timezone: Europe/Berlin |
| CA01 | Acme Corp - Canada | Canada | baseCurrency: CAD |

---

## 4. Section 1: General & AI

### 4.1 Card: AI Processing Mode

#### 4.1.1 Autonomous Level
Three-card radio selection displayed as a `grid grid-cols-1 sm:grid-cols-3` layout.

| Card | Icon | Value | Tagline | Active Border | Beta Label | data-testid |
|------|------|-------|---------|---------------|------------|-------------|
| Rules Only | CircleDashed | `rules-only` | "Deterministic automation" | slate-400 | No | `card-mode-rules-only` |
| AI Assisted | Users | `ai-assisted` | "Agents + human approval" | blue-500 | Yes | `card-mode-ai-assisted` |
| AI Agents | Zap | `ai-agents` | "Fully autonomous" | primary | Yes | `card-mode-ai-agents` |

**Beta Labels**: The AI Assisted and AI Agents mode cards display a "Beta" pill badge next to their label. The badge uses a purple gradient background (`bg-gradient-to-r from-[#8B5CF6] to-[#6366F1]`) with white text, `text-[9px]` font size, `rounded-full`, and `px-1.5` horizontal padding. This indicates these AI-powered modes are in beta status.

**Card Content per Mode:**

| Mode | Description | Active Features | Inactive Features |
|------|-------------|-----------------|-------------------|
| Rules Only | "Business Rules engine processes all invoices. No AI involvement. Maximum predictability." | Custom Business Rules, Manual exception handling, Rule-based routing | AI Agents, Intelligent recommendations |
| AI Assisted | "AI Agents run and recommend actions. Humans review and approve everything before execution." | All AI Agents (Human-in-Loop), AI recommendations, Intelligent exception suggestions | Custom Business Rules, Autonomous agent actions |
| AI Agents | "Agents act autonomously above your confidence threshold. Humans only see what agents cannot resolve." | All AI Agents (Autonomous), Auto-resolution of exceptions, Auto-approval above threshold | Custom Business Rules, Human-in-Loop requirement |

**Active card visual**: CheckCircle2 icon in top-right corner, colored border + tinted background.

**Product Behavior by Mode:**

| Feature | Rules Only | AI Assisted | AI Agents |
|---------|-----------|-------------|-----------|
| Auto-data extraction | No | Suggested | Auto-applied |
| Exception resolution | Manual | Suggestions | Auto-fix attempts |
| Approval routing | Rule-based | Rule-based | AI-optimized |
| Confidence threshold | N/A | N/A | Configurable |

#### 4.1.2 Mode Transition Confirmation Dialog
Clicking a different mode card opens a confirmation dialog (data-testid: `dialog-mode-confirm`).

**Dialog Structure:**
1. **Header**: Warning/Info icon + title + description
2. **Two-column grid**: "Deactivating" (red dot) and "Activating" (green dot + CheckCircle2 icons)
3. **Always-on panel**: Green box listing protections active in all modes (System Safety Nets, Agent Guardrails, Audit trail)
4. **Impact notice**: "997 invoices/day currently processing will be affected by this change immediately." (with Activity icon)
5. **Footer**: Cancel button (data-testid: `button-cancel-mode-switch`) + Confirm button (data-testid: `button-confirm-mode-switch`)

**Transition Content by Direction:**

| From → To | Severity | Title | Key Deactivating | Key Activating |
|-----------|----------|-------|-------------------|----------------|
| rules-only → ai-agents | warning | "Activating AI Agents — Custom Rules Deactivating" | Custom Business Rules (16 rules) | All 9 specialist agents, Processing pipeline agents (6), Autonomous decision-making |
| ai-assisted → ai-agents | warning | "Switching to Fully Autonomous Mode" | Human-in-Loop approval requirement | Autonomous agent actions, Auto-resolution, Auto-approval |
| rules-only → ai-assisted | info | "Activating AI Agents — Custom Rules Deactivating" | Custom Business Rules (16 rules), Manual-only exception processing | All 9 specialist agents (Human-in-Loop), Processing pipeline agents (6), AI recommendations |
| ai-agents → ai-assisted | warning | "Switching to Human-in-Loop Mode" | Autonomous agent actions, Auto-approvals without human review | Human approval required, Recommendations visible before execution |
| * → rules-only | warning | "Deactivating AI Agents — Rules Engine Resuming" | All 9 specialist agents, Processing pipeline agents (6), Autonomous decisions | Custom Business Rules (16 rules), Manual exception processing, Rule-based approval routing |

**Always-On Items (shown in all transitions):**
- System Safety Nets (8 rules)
- Agent Guardrails (Hard Stops)
- Audit trail and compliance logging

#### 4.1.3 Confidence Threshold
*Only visible when Autonomous Level = "ai-agents"*

Displayed in a tinted panel with `border-primary/20 bg-primary/5`.

| Field | Type | Range | Default | Step | data-testid |
|-------|------|-------|---------|------|-------------|
| Confidence Threshold | Slider | 50% - 99% | 85% | 1 | `slider-confidence-threshold` |

**Visual Indicators:**
| Range | Badge Text | Badge Color |
|-------|-----------|-------------|
| 85-99% | "Conservative — Recommended" | Green |
| 70-84% | "Balanced" | Amber |
| 50-69% | "Aggressive — Higher risk" | Red |

**Tooltip**: "Agents act autonomously when confidence exceeds this threshold. Below it, items route to human review. Higher = more human oversight. Lower = more automation."

#### 4.1.4 System Safety Nets Panel
Always displayed below the mode cards. Green bordered panel with pulsing green dot + "Active in all modes" badge + Lock icon.

**8 Safety Net Rules (2-column grid):**
1. Block sanctioned vendors & countries
2. Block duplicate invoice payments
3. Block invoices with active fraud flags
4. Block unapproved bank detail changes
5. Enforce segregation of duties
6. Maintain full audit trail
7. Enforce data retention policy
8. SOX compliance controls

Footer: "Managed by Alevate AP. Configured in Business Rules → System Safety Nets." (with Lock icon)

### 4.2 Card: System Defaults

2-column grid layout.

#### 4.2.1 Base Currency
| Field | Type | Options | Default | data-testid |
|-------|------|---------|---------|-------------|
| Base Currency | Select | USD, EUR, GBP, JPY, CHF, CAD | USD | `select-currency` |

Shows InheritanceIcon when entity scope selected. Has InfoTooltip: "Default currency for reporting and display."

#### 4.2.2 Timezone
| Field | Type | Options (value → label) | Default | data-testid |
|-------|------|---------|---------|-------------|
| Timezone | Select | UTC, America/New_York → ET, America/Chicago → CT, America/Los_Angeles → PT, Europe/London → GMT, Europe/Berlin → CET, Asia/Tokyo → JST | America/New_York | `select-timezone` |

Shows InheritanceIcon. Has InfoTooltip: "Default timezone for date/time display."

#### 4.2.3 Date Format
| Field | Type | Options | Default | data-testid |
|-------|------|---------|---------|-------------|
| Date Format | Select | MM/DD/YYYY, DD/MM/YYYY, YYYY-MM-DD | MM/DD/YYYY | `select-date-format` |

Has InfoTooltip: "How dates are displayed throughout the system."

#### 4.2.4 Data Retention
| Field | Type | Options | Default | data-testid |
|-------|------|---------|---------|-------------|
| Data Retention | Select | 7 Years, 10 Years | 7 | `select-retention` |

Has InfoTooltip: "How long invoice data is retained for compliance."

---

## 5. Section 2: Posting & Tax Controls

### 5.1 Card: Posting Configuration

#### 5.1.1 Posting Date Source
| Field | Type | Options (value → label) | Default | data-testid |
|-------|------|---------|---------|-------------|
| Posting Date Source | Select | invoice_date → "Use Invoice Date", received_date → "Use Received Date", system_date → "Use Current System Date" | invoice_date | `select-posting-date-source` |

Shows "Default" Badge (secondary) when invoice_date is selected.

**InfoTooltip**: "Determines which date to use as the posting date for invoices."

#### 5.1.2 Closed Period Action
| Field | Type | Options (value → label) | Default | data-testid |
|-------|------|---------|---------|-------------|
| Closed Period Action | Select | auto_move → "Auto-Move to Next Open Period", block → "Block / Error (User must fix manually)" | auto_move | `select-closed-period-action` |

Shows "Recommended" Badge (secondary) when auto_move is selected.

**InfoTooltip**: "What happens when posting to a closed fiscal period."

#### 5.1.3 Auto-Move Sub-Options
*Only visible when Closed Period Action = "auto_move"*

Displayed in a dashed-border inset panel (`ml-[156px]`).

| Sub-Field | Type | Options (value → label) | Default | data-testid |
|-----------|------|---------|---------|-------------|
| Move To | Select | first_day_of_period → "First Day of Current Period", current_system_date → "Current System Date" | first_day_of_period | `select-auto-move-target` |

Shows "Accrual-Friendly" Badge when first_day_of_period is selected.

**InfoTooltip**: "When auto-moving to an open period, determines which date to use. Example: Invoice dated Jan 31, Jan is closed, today is Feb 4. 'First Day' would post to Feb 1, 'Current Date' would post to Feb 4."

Dynamic description text:
- first_day_of_period: "Invoices will be posted to the first day of the next open period, maintaining cleaner period-end accruals."
- current_system_date: "Invoices will be posted using today's date, reflecting actual processing time."

#### 5.1.4 Block/Error Sub-Options
*Only visible when Closed Period Action = "block"*

Displayed in a dashed-border inset panel.

| Sub-Field | Type | Options | Default | Required | data-testid |
|-----------|------|---------|---------|----------|-------------|
| Assign Resolution To | Select | ap_manager → "AP Manager (Role)", controller → "Controller (Role)", specific_user → "Specific User" | ap_manager | Yes (red asterisk) | `select-closed-period-assignee` |
| Select User | Input (text) | Free text | — | If specific_user | `input-closed-period-specific-user` |

**Validation**: When "Specific User" is selected and input is empty, shows red border and error: "User is required when 'Specific User' is selected"

**Description**: "When an invoice cannot be posted due to a closed period, this user/role will receive a task to review and authorize posting to the next available open period."

#### 5.1.5 Back-Posting Window (AP Grace Period)
| Field | Type | Range | Default | data-testid |
|-------|------|-------|---------|-------------|
| Back-Posting Window | Number Input | 0-30 | 5 | `input-grace-period` |

Unit label: "Days"

**InfoTooltip**: "Allow posting to previous period for X days after close date. E.g., if January closes on Jan 31, allow AP to post back-dated invoices until Feb 5th."

#### 5.1.6 Fiscal Year Variant
| Field | Type | Options (value → label) | Default | data-testid |
|-------|------|---------|---------|-------------|
| Fiscal Year Variant | Select | jan_dec → "Jan-Dec", apr_mar → "Apr-Mar", jul_jun → "Jul-Jun" | jan_dec | `select-fiscal-year-variant` |

**InfoTooltip**: "Defines the fiscal year structure for period generation."

### 5.2 Card: Fiscal Period Manager

#### 5.2.1 Purpose
Manages open/closed fiscal periods for posting control. Provides visibility into pending invoices and posted amounts per period.

**Card Description**: "Define open/closed periods for posting control. Generate periods based on fiscal year variant."

#### 5.2.2 Header Controls
| Control | Type | data-testid | Description |
|---------|------|-------------|-------------|
| Year Selector | Select (w-[100px]) | `select-fiscal-period-year` | Options: 2024, 2025, 2026, 2027, 2028 |
| Generate Periods | Button (outline, sm) | `button-generate-periods` | Plus icon + "Generate Periods" |

#### 5.2.3 Entity-Scoped Periods
Periods are stored per entity + year combination using key format `{entityScope}:{year}` (e.g., "global:2026", "US01:2026"). Each entity/year combination has its own independent set of 12 periods.

#### 5.2.4 Empty State
When no periods exist: "No fiscal periods defined. Select a year and click 'Generate Periods' to create 12 periods based on the fiscal year variant."

#### 5.2.5 Period Table Columns
| Column | Type | Editable | data-testid pattern |
|--------|------|----------|---------------------|
| Period | Display (font-mono) | No | — |
| Name | Display (font-medium) | No | — |
| Start Date | Date Input (w-[140px]) | Yes | `input-start-date-{idx}` |
| End Date | Date Input (w-[140px]) | Yes | `input-end-date-{idx}` |
| Pending Invoices | Display (right-aligned) | No | — |
| Total Posted ($) | Display (right-aligned) | No | — |
| Status | Button (sm, w-[80px]) | Yes (toggle) | `button-toggle-status-{idx}` |

**Row data-testid**: `row-period-{periodNumber}`

#### 5.2.6 Warning Indicators
| Indicator | Trigger | Visual |
|-----------|---------|--------|
| Pending Warning | pendingInvoices > 0 and period is past/current | AlertTriangle (amber) + amber text |
| Zero Posted Warning | totalPosted === 0 and period is past/current | AlertTriangle (amber) + amber text |

#### 5.2.7 Date Validation & Continuity
- **Start date ≤ End date**: Blocks update with destructive toast "Start date cannot be after end date."
- **Auto-continuity**: When start date is edited, system checks if it equals previous period's end date + 1 day. If not, auto-corrects with toast: "Start date auto-corrected to maintain continuity with previous period."
- **End date cascade**: When end date changes, next period's start date auto-updates to maintain continuity.

#### 5.2.8 Generate Periods Function
Generates 12 fiscal periods based on selected year and fiscal year variant:
- `jan_dec`: Starts from January (month 0)
- `apr_mar`: Starts from April (month 3)
- `jul_jun`: Starts from July (month 6)

Mock operational data is generated:
- Past periods: Random posted amounts ($50k-$550k), random pending (0-2)
- Current period: Random pending (5-24), random posted amounts
- Future periods: 0 pending, $0 posted

#### 5.2.9 Tip Banner
When periods exist, shows a muted tip:
- Auto-Move enabled: "Close periods monthly as part of your month-end process. With Auto-Move enabled, invoices for closed periods will automatically post to the next open period."
- Block enabled: "Close periods monthly as part of your month-end process. Users will receive an error when attempting to post to closed periods."

#### 5.2.10 Posting Date Validation Logic (Business Logic Hook)
The `validatePostingDate(invoiceDate, entityId)` function implements the full posting flow:

```
1. Find all fiscal periods for the entity (across all years)
2. If no entity-specific periods → fallback to global periods
3. Find period containing the invoice date
4. If period is open → valid
5. If period is closed:
   a. Check grace period (apGracePeriod days after period end date)
   b. If within grace → valid (with message)
   c. If closedPeriodAction === "auto_move":
      - Find next open period after this one
      - Return valid with newDate
   d. Otherwise → invalid
```

### 5.3 Card: Jurisdiction Tax Mappings

#### 5.3.1 Purpose
Define default tax codes based on supplier country, ship-to country, and province/state. These mappings are fallbacks when no Invoice, PO, or specific Allocation Rule provides a tax code.

**Card Description**: "Define default tax codes based on Ship-To location. These mappings are used only if no Invoice, PO, or specific Allocation Rule applies."

#### 5.3.2 Header Controls
| Button | Icon | data-testid | Function |
|--------|------|-------------|----------|
| Export | Download | `button-export-tax-mappings` | Download current mappings as CSV |
| Import | Upload | `button-import-tax-mappings` | Upload CSV to bulk update mappings |

#### 5.3.3 Mapping Table Columns
All selectors use borderless, transparent styling (`border-0 bg-transparent shadow-none`).

| Column | Type | data-testid pattern | Description |
|--------|------|---------------------|-------------|
| Supplier Country | Select (from countryOptions) | `select-vendor-country-{idx}` | Vendor's country of origin |
| Ship-To Country | Select (from countryOptions) | `select-ship-to-country-{idx}` | Destination country |
| Province / State | Select (cascading from cityProvinces) | `select-province-{idx}` | State/province within ship-to country. "Any" option available. |
| Default Tax Code | Select (from taxCodesByCountry) | `select-tax-code-{idx}` | Tax code filtered by ship-to country. Shows "code - description (rate%)" |
| Rate (%) | Input (font-mono, right-aligned) | `input-tax-rate-{idx}` | Auto-populated from tax code selection, manually editable |
| Actions | Delete Button (ghost, icon) | `button-delete-mapping-{idx}` | Remove mapping |

**Row data-testid**: `row-tax-mapping-{id}`

**Add Mapping Button**: `button-add-tax-mapping` (ghost, sm, Plus icon)

#### 5.3.4 Country Options for Selectors
Simple country select (10 countries): Canada, United States, Germany, United Kingdom, France, Japan, Australia, Netherlands, Switzerland, Mexico.

#### 5.3.5 Province/State Cascading Data
The `cityProvinces` map provides province/state options for 30+ countries. When ship-to country changes, province resets if current value isn't valid for new country.

#### 5.3.6 Tax Codes by Country
Country-specific tax code catalogs:

| Country | Tax Codes |
|---------|-----------|
| Canada | HST13, HST15, GST5, GST5+PST7, GST5+QST10, ZR-CA, EX-CA |
| United States | ST-NY, ST-CA, ST-TX, ST-FL, ST-WA, ZR-US, EX-US |
| Germany | UST19, UST7, RC-DE, IG-DE, EX-DE |
| United Kingdom | VAT20, VAT5, VAT0, RC-GB, EX-GB |
| France | TVA20, TVA10, TVA5.5, TVA2.1, RC-FR, EX-FR |
| Netherlands | BTW21, BTW9, BTW0, RC-NL |
| Switzerland | MWST8.1, MWST2.6, MWST3.8, EX-CH |
| Japan | JCT10, JCT8, EX-JP |
| Australia | GST10, GST-F, INP |
| Mexico | IVA16, IVA0, EX-MX |

#### 5.3.7 Default Mapping Data
| Vendor Country | Ship-To Country | Province | Tax Code | Rate |
|----------------|-----------------|----------|----------|------|
| Canada | Canada | Ontario | HST13 | 13% |
| Canada | Canada | British Columbia | GST5+PST7 | 12% |
| Germany | Germany | — | UST19 | 19% |

#### 5.3.8 Hierarchy of Tax Determination
```
1. Invoice Line → Explicit tax code from supplier
2. PO Line → Tax code from purchase order
3. Coding Rule → Tax code from Business Rules
4. Jurisdiction Mapping → This fallback table
5. Default → Error: "Tax code required"
```

---

## 6. Section 3: Approval Governance

### 6.1 Card: Financial Authority Limits (DoA Tiers)

#### 6.1.1 Purpose
Define sequential approval thresholds based on invoice amounts. These limits apply to all invoices unless a specific Routing Rule overrides them.

**Info Panel**: "These limits apply to all invoices unless a specific Routing Rule overrides them." (Info icon + dashed border)

#### 6.1.2 Header Controls
| Control | Type | data-testid | Description |
|---------|------|-------------|-------------|
| Currency Selector | Select (w-[100px]) | `select-doa-currency` | Options: USD, EUR, GBP, JPY, CHF, CAD |
| Add Tier | Button (outline, sm) | `button-add-tier` | Plus icon + "Add Tier" |

#### 6.1.3 Tier Table Columns
| Column | Type | data-testid pattern | Description |
|--------|------|---------------------|-------------|
| Min ({symbol}) | Input (first row) / Display (subsequent, auto-linked) | `input-tier-min-{idx}` or `text-tier-min-{idx}` | Lower bound of tier. Auto-formatted with toLocaleString() |
| Max ({symbol}) | Input (font-mono) | `input-tier-max-{idx}` | Upper bound of tier |
| Approval Chain | Multi-select via Popover/Command | `button-add-approver-{idx}` | User Groups and/or Roles |
| Require All | Checkbox (centered) | `checkbox-require-all-{idx}` | If true, all approvers must approve |
| Actions | Delete Button (ghost, icon) | — | Remove tier (disabled when only 1 tier) |

#### 6.1.4 Approval Chain Multi-Select
Uses Popover + Command component with searchable input:
- **User Groups section**: AP Team, Finance Leadership, Budget Owners, Department Managers, Procurement Team, Executive Committee, Accounts Payable
- **Roles section**: AP Specialist, AP Manager, Admin, Approver, Buyer, Requisitioner, MDM Specialist

Selected approvers display as chips with X remove buttons, connected by "›" arrows.

**data-testid patterns**: `input-search-groups-{idx}`, `option-group-{tierIdx}-{optionIdx}`, `option-role-{tierIdx}-{optionIdx}`, `button-remove-approver-{tierIdx}-{roleIdx}`

#### 6.1.5 Auto-Linking Behavior
When Max is updated on a tier, the Min of the next tier auto-updates to Max + 0.01:
```
Tier 1: $0 - $10,000
Tier 2: $10,000.01 - $50,000 (auto-linked)
Tier 3: $50,000.01 - $100,000,000 (auto-linked)
```

#### 6.1.6 Add Tier Behavior
New tier starts at previous tier's max + 1, with max = newMin + 100,000. Empty requiredRoles, requireDualSignature = false.

#### 6.1.7 Default Configuration
| Tier | Min | Max | Approval Chain | Require All |
|------|-----|-----|----------------|-------------|
| 1 | $0 | $10,000 | AP Manager | No |
| 2 | $10,001 | $50,000 | AP Manager, Controller | Yes |
| 3 | $50,001 | $100,000,000 | Controller, CFO | Yes |

### 6.2 Card: Auto-Approval Safety Nets

#### 6.2.1 Purpose
System-wide guardrails for autonomous AI approvals. These limits override all individual Business Rules to prevent runaway automation.

**Card Description**: "Define system-wide limits for autonomous AI approvals. These limits override all individual business rules."

#### 6.2.2 Header Controls
| Control | Type | Default | data-testid |
|---------|------|---------|-------------|
| Shield Icon | Icon | Colored primary when enabled, muted when disabled | — |
| Enable/Disable Label | Text | "Disabled" | — |
| Safety Nets Toggle | Switch | false (Disabled) | `switch-safety-nets-enabled` |

**When Disabled**: All fields get `opacity-50` and are disabled. Progress bars show "No limit" and 0%.

#### 6.2.3 Configuration Fields (2-column grid)

**Left Column: Max Daily Auto-Approval Value**
| Field | Type | Default | data-testid |
|-------|------|---------|-------------|
| Value | Text Input (w-32) | 25000 | `input-max-daily-value` |

Displays currency prefix "$" and currency suffix from DoA currency.

**Right Column: Max Daily Transaction Count**
| Field | Type | Range | Default | data-testid |
|-------|------|-------|---------|-------------|
| Count | Number Input (w-24) | 1-1000 | 50 | `input-max-daily-count` |

Unit label: "invoices / day"

#### 6.2.4 Real-Time Progress Display
Each column shows progress bar with:
- "Today's Usage" label
- Progress bar (h-2)
- Percentage used text

Mock data: $12,450 value used, 18 count used.

When disabled: Shows "—" for values, 0% progress, "No limit" text.

#### 6.2.5 Fallback & Alert Settings (2-column grid, below Separator)

**Left: Fallback Assignee**
| Field | Type | Options (value → label) | Default | data-testid |
|-------|------|---------|---------|-------------|
| Fallback Assignee | Select (w-48) | ap_manager_group → "AP Manager Group", cfo → "CFO", controller → "Controller" | ap_manager_group | `select-fallback-assignee` |

**Right: Email Alert**
| Field | Type | Default | data-testid |
|-------|------|---------|-------------|
| Send Email Alert | Switch | true (Enabled) | `switch-email-alert-limit` |

Label: "Send Email Alert to Admins when limit is reached"
Description: "Notify AP Managers immediately when limits are exceeded"

#### 6.2.6 Circuit Breaker Warning (Enabled State)
Amber background with AlertTriangle icon:
> **Circuit Breaker Active:** If these limits are exceeded, Auto-Approval will be suspended until the next business day (00:00 server time). Excess invoices will be routed to **{Fallback Assignee Label}**.

#### 6.2.7 Disabled State Info
Muted background with Info icon:
> **Safety Nets Disabled:** AI can auto-approve unlimited invoices. Enable this feature to set daily limits on autonomous approvals.

### 6.3 Card: General Approval Policies

**Card Description**: "Configure approval behavior, timeouts, and escalation actions"

#### 6.3.1 Top Row (3-column grid)

| Field | Type | Default | data-testid |
|-------|------|---------|-------------|
| Block Self-Approval | Switch | true (Enabled) | `switch-self-approval` |
| Approval Timeout | Number Input (w-16, min 1, max 30) | 3 days | `input-timeout` |
| Approval Reminder | Number Input (w-16, min 1, max 30) | 2 days | `input-approval-reminder` |

**Block Self-Approval InfoTooltip**: "Prevent users from approving invoices they created or submitted (SoD compliance)."
**Approval Timeout InfoTooltip**: "Number of days an approver has to act before timeout action is triggered."
**Approval Reminder InfoTooltip**: "Number of days before timeout to send reminder notifications. Reminders are sent at 50% and 75% of the timeout period."

#### 6.3.2 Timeout Action (below Separator)

| Field | Type | Options (value → label) | Default | data-testid |
|-------|------|---------|---------|-------------|
| Action on Timeout | Select (w-[200px]) | escalate_manager → "Escalate to Manager", notify_user → "Notify Specific User", notify_role → "Notify Specific Role", notify_admin → "Notify Admin" | escalate_manager | `select-timeout-action` |

**Conditional Fields:**

**If notify_user**: User Picker via Popover/Command (data-testid: `button-select-timeout-user`)
- Searchable user list (data-testid: `input-search-timeout-users`)
- Shows user name + email + checkmark for selected
- Options: `option-timeout-user-{userId}`

**If notify_role**: Role/Group Picker via Popover/Command (data-testid: `button-select-timeout-role`)
- Two groups: "Roles" (7 roles) and "User Groups" (7 groups)
- data-testid: `input-search-timeout-roles`, `option-timeout-role-{role}`, `option-timeout-group-{group}`

#### 6.3.3 Mock Users for Pickers
| ID | Name | Email | Role |
|----|------|-------|------|
| 1 | Sarah Johnson | sarah.johnson@company.com | AP Manager |
| 2 | Michael Chen | michael.chen@company.com | Approver |
| 3 | Emily Rodriguez | emily.rodriguez@company.com | AP Specialist |
| 4 | David Kim | david.kim@company.com | AP Specialist |
| 5 | Lisa Wang | lisa.wang@company.com | Buyer |
| 6 | James Thompson | james.thompson@company.com | Admin |
| 7 | Rachel Green | rachel.green@company.com | MDM Specialist |
| 8 | Tom Wilson | tom.wilson@company.com | Requisitioner |

### 6.4 Card: Restart Approvals Policy

**Card Description**: "Define when workflow should restart after invoice modifications"

**Intro text**: "When any of the following conditions are met after an invoice has entered the approval workflow, the approval process will restart from the beginning."

#### 6.4.1 Configuration Options
| Trigger | Type | Default | data-testid (Checkbox) | data-testid (Input) |
|---------|------|---------|------------------------|---------------------|
| Total Amount increases by more than X% | Checkbox + Number Input (w-16, min 1, max 100) | Enabled, 10% | `checkbox-restart-amount` | `input-restart-amount-threshold` |
| GL Account or Cost Center is modified | Checkbox | Enabled | `checkbox-restart-coding` | — |
| Supplier is modified | Checkbox | Enabled | `checkbox-restart-supplier` | — |

The threshold input is disabled when its checkbox is unchecked.

---

## 7. Section 4: Operational KPIs & Targets

### 7.1 Card: Supplier Portal Goals

**Card Description**: "Configure targets for supplier portal adoption and onboarding performance"

#### 7.1.1 Portal Adoption Target
| Field | Type | Range | Step | Default | data-testid |
|-------|------|-------|------|---------|-------------|
| Portal Adoption Target | Slider (w-[200px]) | 0% - 100% | 5 | 50% | `slider-portal-adoption-target` |

Dynamic text: "Current setting: {value}% of suppliers should be registered on portal"

**KPI Color Thresholds Panel** (muted background):
| Color | Condition | Example (50% target) |
|-------|-----------|----------------------|
| Green (On Target) | Adoption >= Target | >= 50% |
| Yellow (Warning) | Target - 20% to Target - 1% | 30% - 49% |
| Red (Critical) | < Target - 20% | < 30% |

**InfoTooltip**: "The target percentage of active suppliers registered on the portal. Used for dashboard KPI benchmarking and color-coded progress indicators."

#### 7.1.2 Onboarding Critical Threshold (below Separator)
| Field | Type | Range | Default | data-testid |
|-------|------|-------|---------|-------------|
| Onboarding Critical Threshold | Number Input (w-20) | 1-90 | 14 | `input-onboarding-threshold` |

Unit label: "days"

Dynamic text: "Flag suppliers as stalled after {value} days of pending onboarding"

**InfoTooltip**: "Suppliers pending portal registration for more than this number of days will be flagged as 'At Risk' or 'Stalled' in the Suppliers dashboard."

### 7.2 Card: Invoice Processing Targets

**Card Description**: "Set benchmarks for invoice processing efficiency"

#### 7.2.1 Touchless Processing Rate
| Field | Type | Range | Step | Default | data-testid |
|-------|------|-------|------|---------|-------------|
| Touchless Processing Rate | Slider (w-[200px]) | 0% - 100% | 5 | 75% | `slider-touchless-target` |

Note: Currently uses `defaultValue={[75]}` (uncontrolled). Text shows static "Target: 75% of invoices processed without manual touch".

**InfoTooltip**: "Target percentage of invoices processed without manual intervention (straight-through processing)."

#### 7.2.2 Average Processing Time (below Separator)
| Field | Type | Range | Default | data-testid |
|-------|------|-------|---------|-------------|
| Value | Number Input (w-20) | 1-168 (hours) / 1-30 (days) | 2 | `input-processing-time-target` |
| Unit | Select (w-24) | Hours, Days | days | `select-processing-time-unit` |

Dynamic text: "Target: Process invoices within {value} {unit}"

Max value adjusts when unit changes: hours → 168, days → 30.

**InfoTooltip**: "Target average time from invoice receipt to posting."

#### 7.2.3 Target Resolution Time (below Separator)
| Field | Type | Range | Default | data-testid |
|-------|------|-------|---------|-------------|
| Value | Number Input (w-20) | 1-168 (hours) / 1-30 (days) | 2 | `input-target-resolution-time` |
| Unit | Select (w-24) | Hours, Days | days | `select-target-resolution-time-unit` |

Dynamic text: "Internal SLA: Resolve exceptions within {value} {unit}"

**InfoTooltip**: "Maximum time allowed to resolve an exception before it is flagged as an SLA breach."

### 7.3 Resolution Center Integration

#### 7.3.1 Internal SLA Breaches Metric
The Target Resolution Time setting directly feeds the "Internal SLA Breaches" KPI widget displayed in the Resolution Center dashboard.

**Calculation Logic:**
```typescript
const today = new Date();
today.setHours(0, 0, 0, 0);

const slaBreachCount = exceptions.filter(e => {
  if (!e.receivedDate) return false;
  const receivedDate = new Date(e.receivedDate);
  receivedDate.setHours(0, 0, 0, 0);
  const daysStuck = Math.floor((today.getTime() - receivedDate.getTime()) / (1000 * 60 * 60 * 24));
  return daysStuck > TARGET_RESOLUTION_TIME_DAYS; // Strictly greater than
}).length;
```

**Key Behaviors:**
- Uses `receivedDate` (when exception entered queue) as the baseline
- Comparison is **strictly greater than** (not >=) — items exactly at threshold are NOT breaches
- Date normalization prevents timezone boundary edge cases

---

## 8. Section 5: Audit Trail

### 8.1 Card: Configuration Change History

**Card Description**: "Track all changes made to Global Settings configurations"

Header shows Badge (secondary) with entry count: "{count} entries"

### 8.2 Audit Entry Display
Each entry is a bordered card with icon circle + content:

| Action | Icon | Circle Background |
|--------|------|-------------------|
| Created | Plus | Green (green-100 / green-900/30) |
| Updated | Settings | Blue (blue-100 / blue-900/30) |
| Deleted | Trash2 | Red (red-100 / red-900/30) |

**Entry Content:**
- **Field name** (font-medium) + **Section** (Badge outline)
- Action description with old/new values
- **Timestamp** + **User** (with User icon) + **Clock** icon

**data-testid**: `audit-entry-{id}`

### 8.3 Default Audit Data
| ID | Timestamp | User | Section | Field | Old Value | New Value | Action |
|----|-----------|------|---------|-------|-----------|-----------|--------|
| 1 | 2026-01-02 14:32:15 | Sarah Johnson | General & AI | AI Autonomy Level | Rules Only | AI-Assisted | updated |
| 2 | 2026-01-02 14:28:42 | Sarah Johnson | General & AI | Confidence Threshold | 80% | 85% | updated |
| 3 | 2026-01-02 10:15:33 | Michael Chen | Financial Controls | Closed Period Action | Block / Error | Auto-Move | updated |
| 4 | 2026-01-01 16:45:21 | Michael Chen | Financial Controls | Back-Posting Window | 3 Days | 5 Days | updated |
| 5 | 2026-01-01 11:22:18 | Emily Davis | Approval Governance | DoA Tier | - | $50,000+ requires CFO | created |
| 6 | 2025-12-30 09:18:45 | Emily Davis | Approval Governance | Block Self-Approval | Disabled | Enabled | updated |
| 7 | 2025-12-29 15:33:22 | John Smith | General & AI | Base Currency | EUR | USD | updated |
| 8 | 2025-12-29 14:12:08 | John Smith | Financial Controls | Fiscal Year Start | April | January | updated |
| 9 | 2025-12-28 10:45:33 | Sarah Johnson | Approval Governance | Exception Route | - | Price Variance → Buyer | created |
| 10 | 2025-12-27 16:22:11 | Michael Chen | Financial Controls | Tax Code Default | HST 13% | - | deleted |

---

## 9. TypeScript Interfaces

### 9.1 Data Models

```typescript
type SettingsSection = "general" | "financial" | "governance" | "kpis" | "audit";

type AIMode = "rules-only" | "ai-assisted" | "ai-agents";

interface DoaTier {
  id: string;
  minAmount: number;
  maxAmount: number | null;
  requiredRoles: string[];
  requireDualSignature: boolean;
}

interface ExceptionRoute {
  id: string;
  exceptionType: string;
  owner: string;
}

interface EntityOverride {
  id: string;
  entityCode: string;
  entityName: string;
  country: string;
  overrides: {
    baseCurrency?: string;
    timezone?: string;
    dateFormat?: string;
  };
}

interface TaxCodeDefault {
  id: string;
  vendorCountry: string;
  shipToCountry: string;
  cityProvince: string;
  taxCode: string;
  taxRate: string;
}

interface FiscalPeriod {
  id: string;
  periodNumber: number;
  name: string;
  startDate: string;     // YYYY-MM-DD format
  endDate: string;        // YYYY-MM-DD format
  status: "open" | "closed";
  pendingInvoices: number;
  totalPosted: number;
}

interface AuditEntry {
  id: string;
  timestamp: string;
  user: string;
  section: string;
  field: string;
  oldValue: string;
  newValue: string;
  action: "created" | "updated" | "deleted";
}
```

### 9.2 Complete State Variables

```typescript
// General & AI (aiMode and confidenceThreshold from useSettings() context)
const [pendingMode, setPendingMode] = useState<AIMode | null>(null);
const [showModeConfirm, setShowModeConfirm] = useState(false);
const [baseCurrency, setBaseCurrency] = useState("USD");
const [timezone, setTimezone] = useState("America/New_York");
const [dateFormat, setDateFormat] = useState("MM/DD/YYYY");
const [dataRetention, setDataRetention] = useState("7");

// Financial Controls
const [postingDateSource, setPostingDateSource] = useState("invoice_date");
const [fiscalYearStart, setFiscalYearStart] = useState("01");
const [closedPeriodAction, setClosedPeriodAction] = useState("auto_move");
const [autoMoveTarget, setAutoMoveTarget] = useState("first_day_of_period");
const [closedPeriodAssignee, setClosedPeriodAssignee] = useState("ap_manager");
const [closedPeriodSpecificUser, setClosedPeriodSpecificUser] = useState("");
const [apGracePeriod, setApGracePeriod] = useState("5");
const [fiscalYearVariant, setFiscalYearVariant] = useState("jan_dec");
const [selectedYear, setSelectedYear] = useState(currentYear.toString());
const [fiscalPeriodsMap, setFiscalPeriodsMap] = useState<Record<string, FiscalPeriod[]>>({});
const [taxCodeDefaults, setTaxCodeDefaults] = useState<TaxCodeDefault[]>([...]);

// Governance
const [doaCurrency, setDoaCurrency] = useState("USD");
const [doaTiers, setDoaTiers] = useState<DoaTier[]>([...]);
const [blockSelfApproval, setBlockSelfApproval] = useState(true);
const [approvalTimeout, setApprovalTimeout] = useState("3");
const [timeoutAction, setTimeoutAction] = useState("escalate_manager");
const [timeoutSpecificUser, setTimeoutSpecificUser] = useState("");
const [timeoutSpecificRole, setTimeoutSpecificRole] = useState("");
const [approvalReminder, setApprovalReminder] = useState("2");

// Safety Nets
const [safetyNetsEnabled, setSafetyNetsEnabled] = useState(false);
const [maxDailyApprovalValue, setMaxDailyApprovalValue] = useState("25000");
const [maxDailyTransactionCount, setMaxDailyTransactionCount] = useState("50");
const [fallbackAssignee, setFallbackAssignee] = useState("ap_manager_group");
const [emailAlertOnLimit, setEmailAlertOnLimit] = useState(true);

// Restart Policy
const [restartOnAmountIncrease, setRestartOnAmountIncrease] = useState(true);
const [restartAmountThreshold, setRestartAmountThreshold] = useState("10");
const [restartOnCodingChange, setRestartOnCodingChange] = useState(true);
const [restartOnSupplierChange, setRestartOnSupplierChange] = useState(true);

// KPIs
const [portalAdoptionTarget, setPortalAdoptionTarget] = useState([50]);
const [onboardingCriticalThreshold, setOnboardingCriticalThreshold] = useState("14");
const [processingTimeValue, setProcessingTimeValue] = useState("2");
const [processingTimeUnit, setProcessingTimeUnit] = useState<"hours" | "days">("days");
const [targetResolutionTime, setTargetResolutionTime] = useState("2");
const [targetResolutionTimeUnit, setTargetResolutionTimeUnit] = useState<"hours" | "days">("days");

// Entity
const [entities, setEntities] = useState<EntityOverride[]>([...]);
```

---

## 10. Cross-System Touchpoints

### 10.1 Impact on Invoice Processing Pipeline

| Stage | Affected Settings |
|-------|-------------------|
| **Data Capture** | AI Processing Mode, Confidence Threshold |
| **Validation** | Field Settings (Required fields) |
| **Matching** | (Business Rules) |
| **Coding** | Tax Mappings (fallback) |
| **Approval** | DoA Tiers, Timeout, Self-Approval Block, Safety Nets |
| **Posting** | Fiscal Periods, Posting Date Source, Closed Period Action, Grace Period |

### 10.2 Related Pages & Features

| Page | Relationship |
|------|--------------|
| **Business Rules** | Receives `aiMode` from SettingsContext. DoA Tiers can be overridden by specific Routing Rules |
| **Invoices** | All settings affect invoice processing behavior |
| **Suppliers** | Portal Adoption Target and Onboarding Threshold affect KPI display |
| **AI Agents** | Receives `aiMode` and `confidenceThreshold` from SettingsContext. Controls agent behavior |
| **Analytics** | KPI Targets define dashboard benchmarks |
| **Resolution Center** | Target Resolution Time controls SLA breach KPI widget |

### 10.3 ERP Integration Points

| Setting | ERP Sync Requirement |
|---------|---------------------|
| Fiscal Periods | Should align with ERP fiscal calendar |
| Tax Codes | Must match ERP tax code master |
| Posting Date | Sent to ERP with document |
| DoA Tiers | May need alignment with ERP approval workflow |

---

## 11. Reusable UI Components

### 11.1 InfoTooltip
Renders an Info icon (3.5x3.5, muted-foreground, cursor-help) with a right-aligned tooltip (max-w-[350px]).

### 11.2 InheritanceIcon
Shows Link (blue) or Unlink (amber) icon when entity scope is selected, indicating whether a field is inherited or overridden.

### 11.3 CountryCombobox
Searchable country picker using Popover + Command pattern. 80+ countries with ISO code + full name. Width: 160px, height: 32px.

### 11.4 CityProvinceCombobox
Cascading searchable province/state picker. Options filtered by selected country from `cityProvinces` map.

---

## 12. Validation Rules & Error Handling

### 12.1 Field Validation

| Field | Validation Rule |
|-------|-----------------|
| DoA Max Amount | Must be > Min Amount |
| DoA Min Amount | Auto-linked from previous tier (read-only for non-first tiers) |
| Fiscal Period Start | Must be <= End Date |
| Fiscal Period End | Must be >= Start Date |
| Confidence Threshold | 50-99% range, step 1 |
| Back-Posting Window | 0-30 days |
| Approval Timeout | 1-30 days |
| Approval Reminder | 1-30 days |
| Restart Amount Threshold | 1-100% |
| Max Daily Count | 1-1000 |
| Onboarding Threshold | 1-90 days |
| Processing Time | 1-168 hours / 1-30 days |
| Resolution Time | 1-168 hours / 1-30 days |

### 12.2 Required Fields

| Condition | Required Field |
|-----------|----------------|
| Block/Error + Specific User | User text input (red border when empty) |
| Timeout Action = Notify Specific User | User selection required |
| Timeout Action = Notify Specific Role | Role selection required |

### 12.3 Error Messages

| Error | Message |
|-------|---------|
| Invalid Date Range | "Start date cannot be after end date." (destructive toast) |
| Date Continuity | "Start/End date auto-corrected to maintain continuity with previous/next period." (info toast) |
| Missing Required User | "User is required when 'Specific User' is selected" (inline red text) |
| Periods Generated | "Generated 12 fiscal periods for {year}." (success toast) |

---

## 13. Configuration Scenarios

### 13.1 Conservative Setup (Maximum Oversight)
```
AI Processing Mode: Rules Only
Closed Period Action: Block / Error
DoA Tiers: Low thresholds, Require All = Yes
Self-Approval Block: Enabled
Auto-Approval Safety Nets: Enabled, low limits ($5,000 / 10 invoices)
Restart Policy: All triggers enabled at 5%
```

### 13.2 Aggressive Automation Setup
```
AI Processing Mode: AI Agents
Confidence Threshold: 70%
Closed Period Action: Auto-Move
DoA Tiers: Higher thresholds
Self-Approval Block: Enabled
Auto-Approval Safety Nets: Enabled, higher limits ($100,000 / 200 invoices)
Restart Policy: Only amount increase > 25%
```

### 13.3 Multi-National Configuration
```
Global:
  - Base Currency: USD
  - Timezone: ET (America/New_York)
  - Fiscal Year: Jan-Dec

Entity UK01:
  - Base Currency: GBP (override)
  - Timezone: GMT/Europe/London (override)

Entity DE01:
  - Base Currency: EUR (override)
  - Timezone: CET/Europe/Berlin (override)

Entity CA01:
  - Base Currency: CAD (override)
```

---

## 14. API Reference

### 14.1 Settings Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/settings/global` | Retrieve all global settings |
| PUT | `/api/settings/global` | Update global settings |
| GET | `/api/settings/entity/{code}` | Get entity-specific settings |
| PUT | `/api/settings/entity/{code}` | Update entity settings |
| GET | `/api/settings/audit` | Retrieve audit trail |

### 14.2 Request/Response Example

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
  "approvalReminder": 2,
  "timeoutAction": "escalate_manager",
  "safetyNetsEnabled": false,
  "maxDailyApprovalValue": 25000,
  "maxDailyTransactionCount": 50,
  "fallbackAssignee": "ap_manager_group",
  "emailAlertOnLimit": true,
  "restartOnAmountIncrease": true,
  "restartAmountThreshold": 10,
  "restartOnCodingChange": true,
  "restartOnSupplierChange": true,
  "portalAdoptionTarget": 50,
  "onboardingCriticalThreshold": 14,
  "touchlessTarget": 75,
  "processingTimeValue": 2,
  "processingTimeUnit": "days",
  "targetResolutionTime": 2,
  "targetResolutionTimeUnit": "days"
}
```

---

## 15. Security & Compliance

### 15.1 Standard System Roles

| Role | Description | Key Permissions |
|------|-------------|-----------------|
| **Admin** | System configuration, integration management, user administration | manage system, manage integrations |
| **AP Manager** | Team oversight, AP configuration, escalation handling, reporting | view invoices, approve invoices |
| **AP Specialist** | Day-to-day invoice processing, exception handling, resolve discrepancies | view invoices, edit invoices |
| **Approver** | Approve invoices within delegation limits, review exceptions | view invoices, approve invoices |
| **Buyer** | Create and manage purchase orders, vendor relationships | view invoices, view POs |
| **Requisitioner** | Create purchase requisitions, track order status | view invoices, create requisitions |
| **MDM Specialist** | Manage master data (vendors, GL accounts, cost centers, tax codes) | manage master data, view invoices |

### 15.2 Global Settings Permissions Matrix

| Action | Admin | AP Manager | AP Specialist | Approver | Buyer | Requisitioner | MDM Specialist |
|--------|-------|------------|---------------|----------|-------|---------------|----------------|
| View Settings | Yes | Yes | Yes | No | No | No | No |
| Modify AI Settings | Yes | No | No | No | No | No | No |
| Modify Financial Settings | Yes | Yes | No | No | No | No | No |
| Modify Governance Settings | Yes | Yes | No | No | No | No | No |
| Modify KPI Targets | Yes | Yes | No | No | No | No | No |
| View Audit Trail | Yes | Yes | Yes | No | No | No | No |
| Export Settings | Yes | Yes | No | No | No | No | No |

### 15.3 SOX Compliance Features

| Feature | Description |
|---------|-------------|
| Audit Trail | All changes logged with user, timestamp, old/new values |
| Separation of Duties | Self-approval block enforced |
| Approval Limits | DoA tiers with dual signature option |
| Data Retention | 7-10 year retention meets SOX requirements |

---

## 16. Unused State (Defined but Not Rendered)

The following state variables exist in the component but are NOT currently rendered in the UI. They may be intended for future implementation:

| State Variable | Default Value | Intended Purpose |
|----------------|---------------|------------------|
| `orgChartSource` | "identity_provider" | Controls how "Manager" relationships are determined (options: Identity Provider, ERP Hierarchy, Manual Entry) |
| `exceptionRoutes` | 4 default routes | Exception type ownership routing (price_variance → buyer, tax → ap_clerk, etc.) |

---

## 17. Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | Oct 2025 | Product Team | Initial release |
| 1.5 | Nov 2025 | Product Team | Added KPIs section |
| 2.0 | Jan 2026 | Product Team | Added Auto-Approval Safety Nets, Restart Policy, Entity Scoping |
| 2.1 | Jan 2026 | Product Team | Documentation refinements |
| 3.0 | Mar 2026 | Product Team | Complete spec rewrite from live UI. Added: shared state architecture (SettingsContext), mode transition confirmation dialog details, all data-testid attributes, TypeScript interfaces, complete state variable listing, entity-scoped fiscal periods, reusable component documentation, unused state tracking, detailed mock data, validation rules |
| 4.0 | Mar 2026 | Product Team | Added Beta labels documentation for AI Assisted and AI Agents modes. Documented Settings landing page (5 cards, Master Data card removed). Updated section numbering. |
| 5.0 | May 2026 | Product Team | Added Sections 2.5–2.9: Change Tracking Architecture, Save Confirmation Modal (dialog-save-confirm), Critical Field Warning Dialogs (dialog-critical-field, 6 high-impact fields), Unsaved Changes Guard (dialog-unsaved-changes with Keep Editing / Discard Changes / Save & Switch), and Inline Save Success Banner (replaces bottom-right toast; medium green `hsl(152 52% 44%)`, 5-second auto-dismiss with depleting progress bar). Confirmed and cross-referenced existing Sections 4.2 (System Defaults), 6.3 (General Approval Policies), and 6.4 (Restart Approvals Policy). Updated validation error messages table. |

---

## Appendix A: Data Type Reference

| Type | Description | Example |
|------|-------------|---------|
| Select | Dropdown with predefined options | AI Mode |
| Toggle (Switch) | Boolean on/off switch | Self-Approval Block |
| Slider | Range input with visual feedback | Confidence Threshold |
| Number Input | Numeric input with min/max | Timeout Days |
| Text Input | Free text field | Specific User |
| Currency Input | Number formatted as currency | DoA Amount |
| Date Input | Date picker (type="date") | Fiscal Period Start |
| Checkbox | Boolean toggle with label | Restart triggers |
| Multi-Select (Popover/Command) | Multiple values from searchable list | Approval Chain |
| Combobox (Popover/Command) | Searchable single-select | Country Picker |

## Appendix B: Glossary

| Term | Definition |
|------|------------|
| DoA | Delegation of Authority — approval limits by amount |
| Fiscal Period | Accounting period (typically monthly) |
| Grace Period | Time after period close to allow back-posting |
| Touchless | Processing without manual intervention |
| STP | Straight-Through Processing |
| Entity | Company code or legal entity |
| Inheritance | Settings flowing from Global to Entity level |
| Override | Entity-specific value that replaces inherited value |
| Circuit Breaker | Safety mechanism that suspends auto-approval when daily limits exceeded |
| Safety Nets | System-wide guardrails for autonomous AI approvals |
| SoD | Separation of Duties — compliance control preventing self-approval |
| SettingsContext | React Context providing shared state for aiMode and confidenceThreshold across pages |
