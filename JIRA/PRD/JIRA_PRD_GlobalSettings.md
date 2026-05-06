# PRD: Settings — Global Settings Page

---

## Document Header

| Field | Value |
|-------|-------|
| Feature Name | Global Settings |
| Epic Reference | AP2.0-EPIC-GlobalSettings |
| Prototype Reference | https://workspace.mohanrajasivaku.replit.app/settings/global |
| PRD Version | v1.0 |
| Author | Product Owner |
| Approved by | Mohan |
| Status | Draft |
| Date | May 4, 2026 |
| Engineering Counterpart | Kaushal |

---

## Section 1 — Feature Overview

Global Settings is the system-wide configuration hub for the Alevate AP platform. It is used by AP Administrators and system owners to govern how invoices are processed, approved, and posted across a multi-entity enterprise — from selecting the AI processing mode through to Delegation of Authority tiers and jurisdiction-level tax defaults. It solves the problem of having no single, auditable place to control and observe platform-wide behaviour, replacing fragmented configuration spread across tools, emails, and spreadsheets. Settings configured here establish the baseline for every invoice that flows through the system unless overridden by a specific Business Rule or entity-level configuration.

---

## Section 2 — Open Questions

| # | Question | Owner | Target Date | Status |
|---|----------|-------|-------------|--------|
| 1 | Should the Reset button revert all settings to system-installed defaults, or to the last explicitly saved state? The distinction matters for onboarding flows where defaults have never been intentionally set. | Mohan | TBD | Open |
| 2 | When an entity-level override is removed (reverted to global), should the audit trail log an "override deleted" entry or simply a "reverted to global" action? | Mohan | TBD | Open |
| 3 | Should Jurisdiction Tax Mappings be global-only, or should each entity be able to maintain its own mapping table independent of the global one? | Mohan | TBD | Open |
| 4 | For the Approval Timeout Reminder: reminders currently fire at 50% and 75% of the timeout period — should this cadence be configurable by the admin, or is it hardcoded? | Mohan | TBD | Open |
| 5 | Is there a maximum number of DoA tiers allowed, or can an admin add unlimited tiers? | Mohan | TBD | Open |
| 6 | When "Block Self-Approval" is disabled: does this apply globally including AI-agent-routed approvals, or only to manual approval flows? | Mohan | TBD | Open |

---

## Section 3 — Business Scenario

**Current state:** AP configuration across most enterprise environments is fragmented — AI processing behaviour, approval thresholds, posting rules, and tax mappings live in separate ERP modules, spreadsheets, or are communicated verbally with no audit trail. When a Controller changes the closed-period action or adjusts a Delegation of Authority tier, there is typically no way to trace who made the change, when, or what the previous value was. Compliance reviews are painful, error-prone, and dependent on individual memory.

**Who the users are:** The primary user is the AP System Administrator, who performs initial setup and maintains the configuration over time. Secondary users include the AP Manager and Controller, who have read/write access to financial and governance settings. AP Specialists and Auditors have read-only access for reference.

**Trigger:** An administrator navigates to Settings > Global Settings to perform initial platform configuration, respond to a regulatory change, adjust approval thresholds at fiscal year-end, or investigate a posting issue.

**End state:** The administrator opens one page, selects the appropriate entity scope (or the global default), and configures every operational parameter — from AI autonomy level and system-wide defaults through to fiscal periods, tax mappings, DoA tiers, approval policies, and restart rules. Any change to a high-impact field surfaces a targeted warning dialog. Before committing, a save-confirmation modal shows every pending change grouped by section with old and new values, requiring explicit acknowledgement. Every saved change is automatically written to an immutable Audit Trail, providing a complete, timestamped compliance record. If the administrator attempts to navigate away with unsaved changes, a guard dialog prevents accidental data loss.

---

## Section 4 — Key Requirements / Flows

---

### Flow 1 — Page Layout and Entity Scope Selection

**Requirement:** Users can scope all settings to a specific legal entity or the Global Default using the entity selector. Entity-level settings that are not explicitly set inherit the corresponding global value.

**Flow Steps:**

1. Administrator navigates to Settings > Global Settings via the main sidebar.
2. Page loads with "Global (Default)" pre-selected in the entity scope dropdown in the page header.
3. The left-side navigation menu shows five sections: General & AI, Posting & Tax Controls, Approval Governance, Operational KPIs & Targets (out of scope — greyed, navigable but locked), and Audit Trail.
4. Administrator clicks the entity scope dropdown and selects a Company Code (e.g., "2000 – Europe Operations").
5. A blue info banner appears below the header: "Editing settings for 2000 – Europe Operations. Unset values inherit from Global Default."
6. Fields that support entity-level overrides display a linked (blue) or unlinked (amber) inheritance icon next to them, indicating inherited vs. overridden status.
7. Administrator switches back to "Global (Default)" — the info banner disappears and all inheritance icons are hidden.

**Prototype Reference:**
- Version: v1.0 — commit 3f9fa6ae
- URL: https://workspace.mohanrajasivaku.replit.app/settings/global

---

### Flow 2 — AI Processing Mode Selection (Rules Only)

**Requirement:** Users can select the active AI processing mode. AI Assisted and AI Agents are displayed but greyed out and labelled "Coming Soon" for this release. Only Rules Only is selectable.

**Flow Steps:**

1. Administrator opens the General & AI section.
2. Three mode cards are displayed side by side: Rules Only, AI Assisted, AI Agents.
3. AI Assisted and AI Agents cards are visually dimmed with a "Coming Soon" label overlaid — they are not clickable.
4. Administrator clicks the Rules Only card (currently the only active option).
5. The Rules Only card shows a checkmark in the top-right corner, a highlighted border, and a tinted background to indicate it is selected.
6. The card displays: Active features (Custom Business Rules, Manual exception handling, Rule-based routing) and Inactive features (AI Agents, Intelligent recommendations).
7. The System Safety Nets panel below the mode cards is always visible and read-only in all modes — it lists 8 always-active guardrails.

**Prototype Reference:**
- Version: v1.0 — commit 3f9fa6ae
- URL: https://workspace.mohanrajasivaku.replit.app/settings/global

---

### Flow 3 — System Defaults Configuration

**Requirement:** Users can configure four system-wide defaults: Base Currency, Timezone, Date Format, and Data Retention. When an entity scope is selected, Base Currency and Timezone display inheritance indicators.

**Flow Steps:**

1. Administrator is on the General & AI section, scrolled below the AI Processing Mode card to the System Defaults card.
2. The card displays a 2-column grid with four fields.
3. Administrator changes Base Currency from USD to EUR using the dropdown.
4. Administrator changes Timezone from ET to CET using the dropdown.
5. Administrator changes Date Format from MM/DD/YYYY to DD/MM/YYYY.
6. Administrator changes Data Retention from 7 Years to 10 Years.
7. The page's dirty flag activates — the Save button becomes active.
8. If the entity scope is set to a Company Code, inheritance icons appear next to Base Currency and Timezone showing whether each is inherited (linked, blue) or overridden (unlinked, amber) for that entity.

**Prototype Reference:**
- Version: v1.0 — commit 3f9fa6ae
- URL: https://workspace.mohanrajasivaku.replit.app/settings/global

---

### Flow 4 — Posting Configuration

**Requirement:** Users can configure the Posting Date Source and Closed Period Action, including all conditional sub-options.

**Flow Steps — Auto-Move path:**

1. Administrator opens the Posting & Tax Controls section.
2. In the Posting Configuration card, Posting Date Source is set to "Use Invoice Date" by default (shown with a "Default" badge).
3. Administrator changes Posting Date Source to "Use Received Date."
4. Closed Period Action is set to "Auto-Move to Next Open Period" by default (shown with a "Recommended" badge).
5. Because Auto-Move is selected, a dashed-border inset panel appears showing the "Move To" sub-option, defaulting to "First Day of Current Period" (shown with "Accrual-Friendly" badge).
6. Administrator changes Move To to "Current System Date" — the badge changes accordingly.

**Flow Steps — Block/Error path:**

1. Administrator changes Closed Period Action to "Block / Error (User must fix manually)."
2. The Auto-Move sub-panel hides. A Block sub-panel appears instead.
3. "Assign Resolution To" dropdown appears, defaulting to "AP Manager (Role)."
4. Administrator selects "Specific User" — a free-text input field appears for the user's name.
5. If the specific-user field is left empty when saving, a red border and inline error message appear: "User is required when 'Specific User' is selected."
6. Because Closed Period Action is a critical field, saving this change will trigger a warning dialog before the save-confirmation modal.

**Back-Posting Window and Fiscal Year Variant:**

7. Administrator sets the Back-Posting Window to 7 days (default: 5, range: 0–30).
8. Administrator sets the Fiscal Year Variant to "Apr–Mar."

**Prototype Reference:**
- Version: v1.0 — commit 3f9fa6ae
- URL: https://workspace.mohanrajasivaku.replit.app/settings/global

---

### Flow 5 — Fiscal Period Management

**Requirement:** Users can generate 12 fiscal periods for a selected year, toggle period status between Open and Closed, and edit period dates with auto-continuity enforcement.

**Flow Steps:**

1. Administrator is on the Posting & Tax Controls section, in the Fiscal Period Manager card.
2. A year selector (2024–2028) and "Generate Periods" button appear in the card header.
3. Administrator selects year 2026 and clicks "Generate Periods."
4. Twelve rows are generated based on the Fiscal Year Variant setting (e.g., Jan–Dec generates January through December).
5. Each row displays: Period number, Period name, Start Date (editable), End Date (editable), Pending Invoices, Total Posted ($), and an Open/Closed toggle button.
6. Past and current periods show mock operational data; future periods show zero pending and $0 posted.
7. A period with pending invoices and closed status shows an amber warning triangle.
8. Administrator edits the End Date of period 3 (March) — the Start Date of period 4 (April) auto-updates to maintain continuity.
9. If Start Date is set later than End Date, a toast error fires: "Start date cannot be after end date."
10. Administrator clicks the "Open" button on a period — it toggles to "Closed" (and vice versa) immediately.
11. Fiscal periods are stored per entity+year key — each entity/year combination has its own independent period set.

**Prototype Reference:**
- Version: v1.0 — commit 3f9fa6ae
- URL: https://workspace.mohanrajasivaku.replit.app/settings/global

---

### Flow 6 — Jurisdiction Tax Mappings

**Requirement:** Users can define default tax code mappings by Supplier Country, Ship-To Country, Province/State, and Default Tax Code. Tax codes are dynamically filtered by Ship-To Country. Row-level add and delete are supported. Import/Export is out of scope for this release.

**Flow Steps:**

1. Administrator scrolls to the Jurisdiction Tax Mappings card within Posting & Tax Controls.
2. Three default rows are present (e.g., Canada > Canada > Ontario > HST13 at 13%).
3. Administrator clicks "Add Row" (Plus icon button at the bottom of the table) — a blank row appends.
4. Administrator selects "United States" as Ship-To Country — the Default Tax Code dropdown populates with US-specific tax codes only (ST-NY, ST-CA, ST-TX, ST-FL, ST-WA, ZR-US, EX-US).
5. Administrator selects "ST-CA" — the Rate field auto-populates with the corresponding rate.
6. Administrator can manually override the Rate field.
7. Administrator selects a Province/State from the cascading dropdown (options filtered to US states).
8. Administrator clicks the delete icon on an unwanted row — the row is removed immediately.
9. These mappings are fallback-only: they are applied only when no invoice-level, PO-level, or Business Rule tax code is present.
10. Import and Export buttons are visible but out of scope — they are not functional in this release.

**Prototype Reference:**
- Version: v1.0 — commit 3f9fa6ae
- URL: https://workspace.mohanrajasivaku.replit.app/settings/global

---

### Flow 7 — Delegation of Authority (DoA) Configuration

**Requirement:** Users can define DoA tiers specifying amount ranges, required approver roles/groups, and dual-signature requirements. Tier min amounts auto-link when max is updated.

**Flow Steps:**

1. Administrator opens the Approval Governance section.
2. The Financial Authority Limits card displays three default tiers: $0–$10,000 (AP Manager), $10,001–$50,000 (AP Manager + Controller, Require All), $50,001–$100,000,000 (Controller + CFO, Require All).
3. An info panel at the top states: "These limits apply to all invoices unless a specific Routing Rule overrides them."
4. Administrator selects the DoA currency (USD, EUR, GBP, JPY, CHF, CAD) in the card header.
5. Administrator changes the Max of Tier 1 from $10,000 to $25,000 — Tier 2's Min automatically updates to $25,000.01 (auto-linking).
6. Administrator clicks the Approval Chain selector on Tier 2, which opens a searchable popover with User Groups and Roles.
7. Administrator selects "Finance Leadership" from User Groups and "Controller" from Roles — both appear as chips connected by "›" arrows.
8. Administrator checks "Require All" on Tier 2 — all listed approvers must approve before the invoice advances.
9. Administrator clicks "Add Tier" — a new row appears starting from the last tier's max + 1.
10. Administrator deletes a tier by clicking the delete icon (disabled when only one tier remains).

**Prototype Reference:**
- Version: v1.0 — commit 3f9fa6ae
- URL: https://workspace.mohanrajasivaku.replit.app/settings/global

---

### Flow 8 — General Approval Policies

**Requirement:** Users can configure Block Self-Approval, Approval Timeout, Approval Reminder, and Action on Timeout with conditional user/role pickers.

**Flow Steps:**

1. Administrator scrolls to the General Approval Policies card within Approval Governance.
2. Block Self-Approval is enabled by default (toggle on). An info tooltip explains: "Prevent users from approving invoices they created or submitted (SoD compliance)."
3. Approval Timeout is set to 3 days (range: 1–30). Tooltip: "Number of days an approver has to act before timeout action is triggered."
4. Approval Reminder is set to 2 days (range: 1–30). Tooltip: "Reminders are sent at 50% and 75% of the timeout period."
5. Below a separator, the "Action on Timeout" dropdown defaults to "Escalate to Manager." Other options: Notify Specific User, Notify Specific Role, Notify Admin.
6. Administrator selects "Notify Specific User" — a searchable user picker popover appears. Administrator searches for and selects a user from the list (name + email displayed).
7. Administrator switches to "Notify Specific Role" — the user picker is replaced by a role/group picker showing two groups: Roles (7 entries) and User Groups (7 entries).
8. Because Block Self-Approval is a critical field, disabling it will trigger a warning dialog before the save-confirmation modal.

**Prototype Reference:**
- Version: v1.0 — commit 3f9fa6ae
- URL: https://workspace.mohanrajasivaku.replit.app/settings/global

---

### Flow 9 — Restart Approvals Policy

**Requirement:** Users can configure the three conditions under which an invoice's approval workflow restarts: Amount Increase, Coding Change, and Supplier Change.

**Flow Steps:**

1. Administrator scrolls to the Restart Approvals Policy card within Approval Governance.
2. Introductory text reads: "When any of the following conditions are met after an invoice has entered the approval workflow, the approval process will restart from the beginning."
3. Three checkboxes are displayed, all enabled by default:
   - "Total Amount increases by more than X%" — includes a percentage input (default: 10%, range: 1–100%).
   - "GL Account or Cost Center is modified" — checkbox only.
   - "Supplier is modified" — checkbox only.
4. Administrator unchecks "Total Amount increases by more than X%" — the percentage input becomes visually dimmed and non-interactive.
5. Administrator re-checks it and changes the threshold from 10% to 20%.
6. Each of these three fields is a critical field — disabling any one triggers a warning dialog before the save-confirmation modal.

**Prototype Reference:**
- Version: v1.0 — commit 3f9fa6ae
- URL: https://workspace.mohanrajasivaku.replit.app/settings/global

---

### Flow 10 — Exception Routing Rules

**Requirement:** Users can configure Exception Routing rules mapping each exception type to a designated owner or user group.

**Flow Steps:**

1. Administrator scrolls to the Exception Routing card within Approval Governance.
2. Six exception types are listed: Price Variance, Tax, Missing GRN, Quantity Variance, Duplicate Invoice, Fallback.
3. Each row has a dropdown to select the owner: individual user or user group.
4. Administrator changes the owner for "Price Variance" from AP Specialist to Buyer.
5. The change is reflected immediately in the row.
6. Administrator saves — the new routing persists.

**Prototype Reference:**
- Version: v1.0 — commit 3f9fa6ae
- URL: https://workspace.mohanrajasivamu.replit.app/settings/global

---

### Flow 11 — Save, Change Management, and Inline Banner

**Requirement:** The page tracks all unsaved changes in real time. Saving triggers critical field warnings (for qualifying fields), then a grouped save-confirmation modal, then an inline success banner. Navigating away with unsaved changes triggers a guard dialog.

**Flow Steps — Save with changes:**

1. Administrator makes changes across multiple sections (e.g., Base Currency, Closed Period Action, Restart on Coding Change).
2. The page detects changes via snapshot diff — the dirty flag is active.
3. Administrator clicks "Save."
4. Because Closed Period Action and Restart on Coding Change are critical fields, a warning dialog (dialog-critical-field) appears for the first critical change: "High-Impact: Closed Period Action" with a description of the downstream impact.
5. Administrator clicks "Confirm Change" — the dialog advances to the next critical field warning.
6. After all critical warnings are acknowledged, the save-confirmation modal (dialog-save-confirm) opens: "Confirm Settings Changes."
7. The modal lists all pending changes grouped by section, each showing the field label, old value (with "→" arrow), and new value.
8. Administrator clicks "Confirm & Save" — all changes are applied.
9. The modal closes and a full-width inline green banner appears below the page header: "Settings saved — 3 changes applied across Posting & Tax Controls, Approval Governance."
10. A depleting white progress bar along the banner's bottom edge counts down 5 seconds, then the banner auto-dismisses. Administrator can also dismiss it with the X button.

**Flow Steps — Save with no changes:**

1. Administrator clicks "Save" with no pending changes.
2. No modal appears. A muted slate inline banner shows: "Already up to date — No changes were detected."

**Flow Steps — Unsaved changes guard:**

1. Administrator makes changes to the General & AI section.
2. Administrator clicks "Approval Governance" in the left navigation.
3. A guard dialog appears: "Unsaved Changes — You have unsaved changes in General & AI. What would you like to do?"
4. Three buttons: Keep Editing (stays on current section), Discard Changes (reverts all state, navigates away), Save & Switch (triggers full save flow, then navigates).

**Prototype Reference:**
- Version: v1.0 — commit 3f9fa6ae
- URL: https://workspace.mohanrajasivaku.replit.app/settings/global

---

### Flow 12 — Audit Trail

**Requirement:** Every saved change generates an immutable audit log entry. The Audit Trail section displays all entries in reverse-chronological order with full field-level detail.

**Flow Steps:**

1. Administrator navigates to the Audit Trail section via the left navigation.
2. The Configuration Change History card displays all historical settings changes, newest first.
3. Each entry shows: an action icon (Created = green, Updated = blue, Deleted = red), field name, section badge, action description with old and new values, timestamp, and the user who made the change.
4. After the administrator saves a change in any section, a new entry immediately appears at the top of the Audit Trail with the correct section, field, old value, new value, and action type.
5. Audit entries are read-only — no editing or deletion is possible from this view.

**Prototype Reference:**
- Version: v1.0 — commit 3f9fa6ae
- URL: https://workspace.mohanrajasivaku.replit.app/settings/global

---

## Section 5 — Acceptance Criteria

### General & AI

- [ ] The Rules Only mode card is selectable. Clicking it activates the card with a checkmark, colored border, and tinted background.
- [ ] AI Assisted and AI Agents mode cards are visually greyed out with a "Coming Soon" label. They are not clickable.
- [ ] The System Safety Nets panel is visible in all AI modes and contains no toggle or edit control — it is display-only with 8 always-active rules listed.
- [ ] When any entity other than Global Default is selected in the scope dropdown, a blue informational banner appears stating the entity being configured and that unset values inherit from the global default.
- [ ] Base Currency and Timezone fields display an inheritance indicator (linked = inherited, unlinked = overridden) when an entity scope is selected.
- [ ] The four System Default fields (Base Currency, Timezone, Date Format, Data Retention) save and persist correctly.

### Posting & Tax Controls

- [ ] Selecting "Block / Error" as Closed Period Action reveals the "Assign Resolution To" dropdown. Selecting "Specific User" reveals a text input, and leaving it blank on save shows an inline validation error.
- [ ] Selecting "Auto-Move to Next Open Period" reveals the "Move To" sub-option and hides the assignee field.
- [ ] Clicking "Generate Periods" for a selected year populates exactly 12 rows with contiguous, non-overlapping dates aligned to the chosen fiscal year variant.
- [ ] Editing a period's End Date auto-updates the next period's Start Date to maintain continuity.
- [ ] Setting Start Date later than End Date shows a toast error and does not apply the change.
- [ ] Clicking the Open/Closed toggle on a fiscal period row updates it immediately without a page reload.
- [ ] Past/current periods with pending invoices and a closed status display an amber warning triangle.
- [ ] Selecting a Ship-To Country in a tax mapping row updates the Default Tax Code dropdown to country-specific codes only.
- [ ] Selecting a tax code auto-populates the Rate field. The Rate field remains manually editable.
- [ ] Clicking "Add Row" appends a blank mapping row. Clicking delete removes the row. Both are immediate.
- [ ] Import and Export buttons are visible but non-functional (out of scope for this release).

### Approval Governance

- [ ] Each DoA tier row displays its amount range, approval chain, and Require All state.
- [ ] Updating a tier's Max amount auto-updates the following tier's Min to Max + 0.01.
- [ ] "Add Tier" appends a new editable row. Delete removes it (disabled when only one tier remains).
- [ ] The Approval Chain multi-select popover shows User Groups and Roles as searchable sections. Selected entries appear as chips connected by "›" arrows.
- [ ] Block Self-Approval toggle defaults to enabled. Disabling it triggers a critical field warning dialog before save.
- [ ] Approval Timeout input accepts values 1–30 days only.
- [ ] Approval Reminder input accepts values 1–30 days only.
- [ ] Selecting "Notify Specific User" as timeout action shows a searchable user picker. Selecting "Notify Specific Role" shows a role/group picker. Both pickers are hidden for "Escalate to Manager" and "Notify Admin."
- [ ] All three Restart Approvals Policy checkboxes default to enabled.
- [ ] The Amount Increase percentage input is editable when its checkbox is checked and non-interactive (dimmed) when unchecked.
- [ ] Disabling any Restart trigger (Amount, Coding, Supplier) triggers a critical field warning dialog before save.
- [ ] Exception routing rows allow exactly one owner per exception type.

### Audit Trail

- [ ] After saving any change in any section, a new entry appears at the top of the Audit Trail with correct section, field, old value, new value, and action type.
- [ ] The Audit Trail renders entries in reverse-chronological order.
- [ ] Each entry displays all seven fields: timestamp, user, section, field name, old value, new value, action type.
- [ ] Audit entries have no edit or delete controls — they are read-only.

### Save & Change Management

- [ ] Clicking Save with pending changes opens the confirmation modal listing all changed fields grouped by section with old and new values.
- [ ] Clicking "Cancel" in the save modal closes it without applying any changes.
- [ ] Clicking "Confirm & Save" applies all changes and shows the inline green success banner.
- [ ] Clicking Save with no pending changes shows the "Already up to date" muted slate banner — no modal appears.
- [ ] Changing Closed Period Action and saving triggers a critical field warning dialog before the save modal. Cancelling the warning aborts the save entirely.
- [ ] Changing two or more critical fields and saving shows one warning dialog per critical field in sequence before the save modal.
- [ ] Clicking a navigation section with unsaved changes opens the guard dialog with three options: Keep Editing, Discard Changes, Save & Switch.
- [ ] Selecting "Discard Changes" reverts all fields to their last saved values and navigates to the target section.
- [ ] Selecting "Save & Switch" triggers the full save flow, then navigates to the target section on success.
- [ ] The inline success banner auto-dismisses after 5 seconds with a visible depleting progress bar on its bottom edge.
- [ ] Clicking the X dismiss button on the banner removes it immediately.

---

## Section 6 — Out of Scope

The following are explicitly out of scope for this feature cycle:

1. **AI Assisted and AI Agents processing modes** — Both modes are visible in the UI with a "Coming Soon" label and greyed appearance, but are not selectable or functional. Full AI mode configuration (Confidence Threshold slider, AI Agents transition dialogs) is deferred to a future release.
2. **Import & Export in Jurisdiction Tax Mappings** — The Import (Upload CSV) and Export (Download CSV) buttons are visible in the prototype but are non-functional. Bulk tax mapping management via file upload/download is deferred.
3. **Auto-Approval Safety Nets** — The card within Approval Governance (Max Daily Auto-Approval Value, Max Daily Transaction Count, Circuit Breaker, Fallback Assignee, Email Alert) is fully out of scope for this release. It should not appear in the delivered UI.
4. **Operational KPIs & Targets section** — The full section (Supplier Portal Goals, Invoice Processing Targets, Touchless Processing Rate, Average Processing Time, Target Resolution Time) is out of scope. The navigation item may be visible but should be non-accessible or clearly labelled as coming soon.
5. **Real-time ERP sync for fiscal periods and tax codes** — Fiscal periods and tax codes are configured locally within the platform. Live synchronisation with an ERP fiscal calendar or tax code master is a future integration work item.
6. **Bulk exception routing updates** — Exception routing supports only one-at-a-time owner assignment per exception type. Bulk reassignment is deferred.

---

## Section 7 — UX Expectations & Interaction Notes

> The Replit prototype is the source of truth for layout, components, and visual design. This section captures validation rules, interaction patterns, and edge cases that the prototype may not communicate clearly.

### Validation Rules

| Field / Action | Validation Rule | Error Message / Behaviour |
|----------------|-----------------|---------------------------|
| Closed Period — Specific User input | Required when "Specific User" is selected as assignee | Red border + inline text: "User is required when 'Specific User' is selected" |
| Back-Posting Window | Integer, 0–30 only | Input enforces min/max; values outside range are clamped |
| Approval Timeout | Integer, 1–30 only | Input enforces min/max |
| Approval Reminder | Integer, 1–30 only | Input enforces min/max |
| Amount Increase Threshold | Integer, 1–100 only | Input enforces min/max; disabled when its checkbox is unchecked |
| Fiscal Period — Start Date > End Date | Start must be ≤ End Date | Destructive toast: "Start date cannot be after end date." Change is not applied. |
| Fiscal Period — Date Continuity | Start date must equal previous period's end date + 1 | Auto-corrected silently, info toast: "Start date auto-corrected to maintain continuity with previous period." |
| Fiscal Period — End Date Cascade | Changing End Date updates next period's Start Date automatically | No user prompt — silent auto-correction |
| Tax Rate (%) | Numeric, manually editable | No hard validation — admin can override rates |

### Interaction Patterns

- **Entity scope changes are immediate** — switching the entity scope selector immediately re-renders all fields to reflect that entity's values (or inherited global values). No save required to change scope.
- **Mode cards (Rules Only)** — clicking an already-active mode card has no effect (no re-confirmation dialog fires).
- **Approval Chain chips** — selected approvers in the DoA multi-select appear as chips connected by "›" arrows. Clicking the X on a chip removes that approver without closing the picker.
- **Timeout action conditional pickers** — when the timeout action dropdown changes, the picker for the previously selected option is removed from the DOM and the new picker appears immediately. No save is required to update picker visibility.
- **Fiscal period status toggle** — clicking Open/Closed is instant; it does not count as a "dirty" change tracked by the Save system. Fiscal period edits (dates, status) are not part of the snapshot diff system.
- **DoA tier auto-linking** — the min of a tier only auto-updates when the max of the preceding tier is changed. Manually editing a tier's min directly is allowed on the first tier only; subsequent tiers' mins are read-only and auto-calculated.
- **Tax code cascading** — when Ship-To Country changes, the Province/State field resets to "Any" if the previously selected province is not valid for the new country.
- **Navigation between sections** — the left menu highlights the active section in primary colour with a ChevronRight icon. Clicking a menu item while dirty triggers the Unsaved Changes Guard dialog.
- **Reset button** — clicking Reset shows a confirmation toast and reverts settings (scope to be confirmed per Open Question 1).

### Edge Cases & Empty States

- **Fiscal Period — Empty State:** If no periods have been generated for the selected year and entity, the table area shows: "No fiscal periods defined. Select a year and click 'Generate Periods' to create 12 periods based on the fiscal year variant." The table header is hidden.
- **Fiscal Period — Tip Banner:** When periods exist, a contextual tip appears below the table. If Closed Period Action is "Auto-Move," the tip reads: "Close periods monthly as part of your month-end process. With Auto-Move enabled, invoices for closed periods will automatically post to the next open period." If "Block," the tip references the error behaviour instead.
- **Fiscal Period — Warning Indicators:** A period that is closed and has pending invoices shows an amber AlertTriangle next to the pending invoice count. A past/current period with $0 posted also shows an amber AlertTriangle next to the total posted value.
- **DoA — Single Tier:** When only one tier exists, the delete button for that tier is disabled (cannot have zero tiers).
- **Tax Mapping — Province "Any":** The Province/State selector always includes an "Any" option at the top. Selecting "Any" means the mapping applies regardless of province.
- **Save Banner — Multiple Sections:** When changes span multiple sections, the banner secondary text lists all affected section names, e.g., "4 changes applied across General & AI, Posting & Tax Controls, Approval Governance."
- **Critical Field Warning — Multiple:** If 3 critical fields changed simultaneously, 3 sequential warning dialogs appear. Cancelling dialog 2 of 3 aborts the entire save — changes from the first dialog acknowledgement are not partially applied.
- **Unsaved Changes Guard — Save & Switch path:** If the full save flow is triggered from the guard dialog's "Save & Switch" option and the user subsequently cancels the save-confirmation modal, the navigation does not occur and the user stays on the current section.

### Role-Based Access Notes

- AP Specialists and Auditors see all settings as read-only — all inputs, toggles, buttons, and dropdowns are disabled or hidden.
- AP Managers cannot modify AI settings (the AI Processing Mode card appears read-only for them).
- Only System Administrators have full read/write access to all settings.

---

## Section 8 — Integration & Dependency Notes

| Dependency | Nature | Impact on Feature | Owner |
|------------|--------|-------------------|-------|
| SettingsContext (React Context) | AI Processing Mode and Confidence Threshold are shared via context with Business Rules page and Agents page | Changes to AI mode propagate immediately to those pages without a page reload; must remain in context + localStorage | Engineering |
| Business Rules engine | DoA tiers defined here are the fallback thresholds. Specific Routing Rules in Business Rules can override them | If Business Rules are not configured, DoA tiers here govern all invoice approvals | Engineering |
| ERP Posting Layer | Fiscal periods, Posting Date Source, and Closed Period Action directly affect how and when documents are posted to the ERP | Incorrect fiscal period setup can cause posting failures or incorrect accounting period assignment | Engineering |
| Jurisdiction Tax Code Master | Tax codes populated in the mapping table must correspond to valid codes in the ERP tax configuration | Invalid or unmapped codes could cause posting errors downstream | Engineering |
| Resolution Center | Target Resolution Time (Operational KPIs — out of scope this release) feeds the SLA Breaches KPI widget in Resolution Center | No impact for this release since Operational KPIs are out of scope | Engineering |
| Notification Service | Approval timeout reminders and email alerts on Safety Nets rely on notification infrastructure | Notification delivery depends on notification service availability | Engineering |

---

## Section 9 — Prototype Reference Log

| Version | Date | URL | What Changed | Approved by |
|---------|------|-----|--------------|-------------|
| v1.0 | May 4, 2026 | https://workspace.mohanrajasivaku.replit.app/settings/global | Initial prototype — all in-scope sections delivered: General & AI (Rules Only mode, System Defaults, System Safety Nets), Posting & Tax Controls (Posting Config, Fiscal Period Manager, Jurisdiction Tax Mappings), Approval Governance (DoA Tiers, General Approval Policies, Restart Approvals Policy, Exception Routing), Audit Trail, Save & Change Management (Save Confirmation Modal, Critical Field Warnings, Unsaved Changes Guard, Inline Success Banner) | Mohan |

**Current Approved Version:** v1.0 — https://workspace.mohanrajasivaku.replit.app/settings/global

---

## PRD Readiness Checklist

- [x] Feature Overview is clear and complete
- [ ] All Open Questions (Section 2) are either Resolved or have a named owner and target date *(6 questions remain Open — owners assigned, target dates TBD)*
- [x] Business Scenario gives sufficient context for TSD authoring
- [x] All key flows are documented with step-by-step detail
- [x] Every flow has a versioned prototype reference
- [x] Acceptance Criteria are binary and testable
- [x] Out of Scope is explicitly defined
- [x] UX Expectations section captures validations and interaction patterns
- [x] Prototype Reference Log is current — latest approved version linked
- [ ] PRD is approved by Mohan
- [x] Epic in Jira is complete and linked to this PRD

> **Gate:** If any item is unchecked, PRD is returned to PO. Phase 2 does not begin.

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| v1.0 | May 4, 2026 | Product Owner | Initial PRD — all in-scope flows documented. 12 flows, 28+ acceptance criteria, 6 open questions, full UX expectations, integration notes, and prototype reference log. |
