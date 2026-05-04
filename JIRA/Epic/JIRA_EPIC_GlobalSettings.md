# Epic: Settings — Global Settings Page

---

## Document Information

| Attribute | Value |
|-----------|-------|
| Version | 2.0 |
| Last Updated | May 4, 2026 |
| Status | Production |
| Owner | AP Automation Product Team |

---

## Section 1: Feature Overview

Global Settings is the system-wide configuration hub for the Alevate AP platform. It is used by AP Administrators and system owners to govern how invoices are processed, approved, and posted across a multi-entity enterprise — from selecting the AI processing mode through to Delegation of Authority tiers and jurisdiction-level tax defaults. It solves the problem of having no single, auditable place to control and observe platform-wide behaviour, replacing fragmented configuration spread across tools, emails, and spreadsheets.

---

## Section 2: Business Scenario

Today, AP configuration is fragmented — AI processing behaviour, approval thresholds, and posting rules live in separate systems or are communicated verbally with no audit trail. When a Controller changes the closed-period action or adjusts a DoA tier, no one can trace who changed what or when, making compliance reviews painful and error-prone.

With Global Settings, an AP Administrator opens one page, selects a legal entity scope (or the global default), and configures every operational parameter from AI autonomy level to jurisdiction tax mappings. Any change to AI Processing Mode surfaces a confirmation dialog that explicitly lists which capabilities will be activated, deactivated, and which protections always remain active — eliminating accidental misconfiguration. Every change, across every tab, is automatically written to an immutable Audit Trail, providing a complete compliance record without any manual logging.

Before any save is committed, the platform presents a grouped summary of all pending changes (old value → new value per field), and for high-impact fields it issues an additional targeted warning so administrators consciously acknowledge the downstream consequences of each change.

---

## Section 3: Key Requirements / Flows

### General & AI Tab

1. Users can select one of three AI processing modes — **Rules Only**, **AI Assisted**, or **AI Agents** — from a three-card selector. Each card displays what features become active, inactive, and which System Safety Nets remain always-on.
2. The system shall present a transition confirmation dialog before applying any AI mode change. The dialog must list: (a) features being deactivated, (b) features being activated, and (c) always-on protections — requiring explicit confirmation before the change takes effect.
3. When **AI Agents** mode is active, users can configure a **Confidence Threshold** (50–99%) via a labelled slider. Invoices with AI confidence above this threshold are processed autonomously; below it, they route to human review.
4. The system shall display eight **System Safety Nets** (including duplicate payment blocking, sanctions screening, fraud flag enforcement, and SOX compliance controls) as always-active in all modes. These controls cannot be disabled from this page.
5. Users can scope all settings to a **specific legal entity** or to the **Global Default** using the entity selector. Entity-level settings that are not explicitly set shall inherit the corresponding global value. An info banner shall indicate which entity is being configured when not in global scope.

#### System Defaults

6. Within the General & AI tab, users can configure four system-wide defaults that apply across all entities unless overridden at the entity level:
   - **Base Currency** — the reporting and display currency (USD, EUR, GBP, JPY, CHF, CAD). When an entity scope is selected, an inheritance indicator shows whether the value is inherited from the global default or has been overridden for that entity.
   - **Timezone** — the default timezone for date/time display (UTC, ET, CT, PT, GMT, CET, JST). Shows inheritance indicator when entity scope is active.
   - **Date Format** — how dates are presented throughout the system (MM/DD/YYYY, DD/MM/YYYY, YYYY-MM-DD).
   - **Data Retention** — how long invoice data is retained for compliance purposes (7 Years or 10 Years).

---

### Posting & Tax Controls Tab

7. Users can configure the **Posting Date Source** — Invoice Date, Received Date, or Current System Date — applied when creating ERP postings.
8. Users can configure the **Closed Period Action**:
   - **Auto-Move to Next Open Period**: exposes a secondary "Move To" option (First Day of Next Open Period or Current System Date) and displays a contextual note about accrual impact.
   - **Block / Error**: requires users to designate a resolution assignee (AP Manager role, Controller role, or a specific named user). The assignee field is mandatory when Block is selected.
9. Users can set a **Back-Posting Window** (0–30 days) allowing invoices to post to a recently closed period within the grace period.
10. Users can configure the **Fiscal Year Variant** (Jan–Dec, Apr–Mar, Jul–Jun) and generate 12 fiscal periods for a selected year. The generated periods display start date, end date, pending invoice count, and total posted value. Users can toggle individual periods between **Open** and **Closed** status. Editing a period's start or end date shall auto-correct adjacent periods to maintain date continuity.
11. Users can define **Jurisdiction Tax Mapping** rules, each consisting of a Supplier Country, Ship-To Country, Province/State (optional), Default Tax Code, and Rate. The tax code dropdown shall be dynamically populated based on the selected Ship-To Country. Users can add new rows and delete existing rows. These mappings are used as a fallback only when no invoice-level, PO-level, or allocation-rule tax code is present.

---

### Approval Governance Tab

12. Users can define **Delegation of Authority (DoA) tiers** specifying a minimum amount, maximum amount (or "No Limit"), required approver role(s), and whether dual signature is required for that tier. Users can add and remove tiers, and select the display currency for all DoA amounts.

13. Users can configure **Auto-Approval Safety Nets** — system-wide daily limits on autonomous AI approvals that override all individual Business Rules:
    - **Max Daily Auto-Approval Value** — maximum cumulative invoice value that AI may auto-approve in a single business day.
    - **Max Daily Transaction Count** — maximum number of invoices AI may auto-approve in a single business day.
    - **Fallback Assignee** — the role or group that receives excess invoices when a daily limit is reached (AP Manager Group, CFO, or Controller).
    - **Email Alert** — toggle to notify AP Managers immediately when a daily limit is exceeded.
    - When either limit is breached, a **Circuit Breaker** suspends all autonomous approvals until the next business day (00:00 server time) and routes excess invoices to the fallback assignee.
    - When Safety Nets are disabled, AI may auto-approve an unlimited number of invoices with no circuit-breaker protection.

#### General Approval Policies

14. Users can configure the following approval behaviour controls:
    - **Block Self-Approval** — toggle (default: enabled) that prevents a user from approving any invoice they submitted, enforcing Separation of Duties (SoD) compliance.
    - **Approval Timeout** — number of days (1–30) an approver has to act before the timeout action is triggered.
    - **Approval Reminder** — number of days before the timeout (1–30) at which reminder notifications are sent. Reminders fire at 50% and 75% of the timeout period.
    - **Action on Timeout** — what happens when an approval times out: Escalate to Manager, Notify Specific User, Notify Specific Role, or Notify Admin. If a specific user or role is selected, a picker control appears to designate the recipient.

#### Restart Approvals Policy

15. Users can define the conditions under which an invoice's approval workflow restarts from the beginning after modification:
    - **Total Amount Increases by More Than X%** — checkbox + percentage threshold input (1–100%). When enabled and the invoice amount increases beyond the threshold after approval has started, the full workflow restarts.
    - **GL Account or Cost Center is Modified** — checkbox. When enabled, any change to the coding allocation triggers a full approval restart.
    - **Supplier is Modified** — checkbox. When enabled, changing the vendor on an in-flight invoice triggers a full approval restart.
    - The threshold percentage input is disabled when its checkbox is unchecked.

16. Users can configure **Exception Routing rules** mapping each exception type (Price Variance, Tax, Missing GRN, Quantity Variance, Duplicate Invoice, Fallback) to a designated owner or user group responsible for resolution.

---

### Audit Trail Tab

17. Every configuration change made within Global Settings — including adds, edits, and deletes across all tabs — shall generate an immutable audit log entry recording: timestamp, user, settings section, field name, old value, new value, and action type (created / updated / deleted).
18. The Audit Trail tab shall display all settings changes in reverse-chronological order, presenting all fields described in requirement 17.

---

### Save & Change Management

19. The page shall track all unsaved changes in real time by maintaining a snapshot of the last saved state alongside the current live state. A dirty flag shall be derived automatically from the diff of these two snapshots.

20. **Save Confirmation Modal** — when the user clicks Save and there are pending changes, a modal (`dialog-save-confirm`) shall appear before any change is committed. The modal shall:
    - List every changed field grouped by settings section.
    - Show the old value and new value for each changed field.
    - Require the user to click "Confirm & Save" to apply changes, or "Cancel" to return to editing.
    - If no changes are pending, clicking Save shall bypass the modal and display an "Already up to date" inline banner instead.

21. **Critical Field Warnings** — before the save-confirmation modal appears, the system shall intercept saves that include changes to any of the following six high-impact fields and display a targeted warning dialog (`dialog-critical-field`) for each one:

    | Field | Risk |
    |-------|------|
    | Closed Period Action | Affects posting behaviour for all in-flight invoices |
    | Block Self-Approval | Disabling may violate SoD audit requirements |
    | Auto-Approval Safety Nets (enable/disable) | Disabling removes all circuit-breaker protection on autonomous approvals |
    | Restart on Amount Increase | Disabling means approval chains are not re-triggered on amount changes |
    | Restart on Coding Change | Disabling means approval chains are not re-triggered on GL/cost-centre edits |
    | Restart on Supplier Change | Disabling means approval chains are not re-triggered when vendor is modified |

    If multiple critical fields are changed simultaneously, each warning dialog is shown in sequence. Cancelling any warning dialog aborts the entire save.

22. **Unsaved Changes Guard** — when the user attempts to navigate to a different settings section while there are unsaved changes, a guard dialog (`dialog-unsaved-changes`) shall appear offering three choices:
    - **Keep Editing** — dismiss the dialog and remain on the current section.
    - **Discard Changes** — revert all unsaved changes to the last saved state and navigate to the intended section.
    - **Save & Switch** — trigger the full save flow (including critical field warnings and the save-confirmation modal), then navigate to the intended section on success.

23. **Inline Save Success Banner** — after a successful save, a full-width inline banner shall appear between the page header and the content area (replacing the previous bottom-right toast notification). The banner shall:
    - Display a green background with "Settings saved" as the primary message and a summary of how many changes were applied across which sections.
    - Display a muted slate background with "Already up to date" when Save is clicked with no pending changes.
    - Include a dismiss button to close it immediately.
    - Auto-dismiss after 5 seconds, with a visible depleting progress bar along the bottom edge indicating the remaining time.

---

## Section 4: Acceptance Criteria

### General & AI

1. **AI Mode cards**: Clicking a non-active mode card opens the transition confirmation dialog before any change is applied. The dialog lists at least one item under each of "Deactivating", "Activating", and "Always On" sections.
2. **AI Mode confirmation**: After the user confirms a mode change, the previously selected card loses its active state and the newly selected card gains it. No change occurs if the user dismisses the dialog.
3. **Confidence Threshold visibility**: The Confidence Threshold slider is visible only when AI Agents mode is active. It is absent from the UI when Rules Only or AI Assisted is selected.
4. **System Safety Nets**: The System Safety Nets panel is visible in all three AI modes and does not contain any toggle or edit control — it is display-only.
5. **Entity scope banner**: When any entity other than Global Default is selected in the scope dropdown, a blue informational banner appears stating the entity being configured and that unset values inherit from the global default.
6. **System Defaults — inheritance**: When an entity scope is selected, Base Currency and Timezone fields display an inheritance indicator. The indicator shows "inherited" (linked icon) when the entity has no override and "overridden" (unlinked icon) when the entity has its own value set.

### Posting & Tax Controls

7. **Closed Period — Block**: Selecting "Block / Error" reveals the "Assign Resolution To" dropdown. If "Specific User" is selected, a user input field appears and displays a validation error if left blank.
8. **Closed Period — Auto-Move**: Selecting "Auto-Move to Next Open Period" reveals the "Move To" sub-option and hides the assignee field.
9. **Fiscal Period generation**: Clicking "Generate Periods" for a selected year and fiscal year variant populates exactly 12 rows with contiguous, non-overlapping start and end dates aligned to the chosen fiscal year variant.
10. **Fiscal Period status toggle**: Clicking the Open/Closed button on any fiscal period row immediately updates the button label and visual state without requiring a page reload.
11. **Jurisdiction Tax Mapping — dynamic tax codes**: Selecting a Ship-To Country in a tax mapping row dynamically updates the Default Tax Code dropdown to show only tax codes registered for that country. Changing the tax code auto-populates the Rate field.
12. **Jurisdiction Tax Mapping — row management**: Clicking "Add Row" appends a new blank row. Clicking the delete action on a row removes it. Both changes are reflected immediately in the table.

### Approval Governance

13. **DoA tiers**: Each DoA tier row displays the amount range (in the selected currency), at least one required role, and the dual-signature state. Clicking "Add Tier" appends a new editable row. Clicking delete removes the row.
14. **Auto-Approval Safety Nets — circuit breaker**: When Safety Nets are enabled, the amber Circuit Breaker warning panel is visible, describing the suspension behaviour and the fallback assignee. When disabled, an info panel replaces it stating that unlimited autonomous approvals are permitted.
15. **Auto-Approval Safety Nets — disabled state**: When the Safety Nets toggle is off, all limit input fields show reduced opacity and are non-interactive.
16. **General Approval Policies — self-approval**: The Block Self-Approval toggle is enabled by default. Disabling it triggers a critical field warning before the change can be saved.
17. **General Approval Policies — timeout pickers**: When "Notify Specific User" is selected as the timeout action, a user picker control appears. When "Notify Specific Role" is selected, a role/group picker appears. Both pickers are absent for the "Escalate to Manager" and "Notify Admin" options.
18. **Restart Approvals Policy — threshold input**: The percentage threshold input beside "Total Amount Increases by More Than X%" is editable when its checkbox is checked and non-interactive (visually dimmed) when unchecked.
19. **Exception routing**: Each configured exception type can be mapped to exactly one owner entry. The save action persists the routing table.

### Audit Trail

20. **Audit Trail — entry creation**: After saving any change in any tab (including adding or removing a DoA tier, tax mapping row, or exception route), a corresponding entry appears in the Audit Trail tab with the correct section, field, old value, new value, and action type.
21. **Audit Trail — display**: The Audit Trail table renders entries in reverse-chronological order and displays all seven data fields: timestamp, user, section, field, old value, new value, action type.

### Save & Change Management

22. **Save Confirmation Modal**: Clicking Save when changes are pending opens the confirmation modal listing every changed field grouped by section, with old and new values shown. Clicking "Cancel" closes the modal without applying any changes. Clicking "Confirm & Save" applies all changes.
23. **Save — no changes**: Clicking Save when no settings have been modified bypasses the confirmation modal and displays the "Already up to date" inline banner with a muted slate background.
24. **Critical Field Warning — single**: Changing the Closed Period Action and clicking Save displays a targeted critical-field warning dialog before the save-confirmation modal. Cancelling the warning dialog aborts the save entirely.
25. **Critical Field Warning — multiple**: Changing two critical fields simultaneously and clicking Save displays one warning dialog per critical field in sequence. The save-confirmation modal only appears after all warnings have been acknowledged.
26. **Unsaved Changes Guard**: Clicking a different navigation section while unsaved changes exist opens the guard dialog. Selecting "Keep Editing" returns the user to their current section with all edits intact. Selecting "Discard Changes" resets all fields to their last saved values and navigates to the target section. Selecting "Save & Switch" triggers the full save flow and navigates on success.
27. **Inline Banner — success**: After a successful save, a green banner appears at the top of the content area showing "Settings saved" and the number of changes applied. The banner auto-dismisses after 5 seconds. Clicking the dismiss button removes it immediately.
28. **Inline Banner — progress bar**: The depleting progress bar on the bottom edge of the success banner is visible during the 5-second countdown and fully disappears when the banner auto-dismisses.

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | Mar 2026 | Product Team | Initial Epic — General & AI, Posting & Tax Controls, Approval Governance (DoA + Exception Routing + Block Self-Approval), Audit Trail |
| 2.0 | May 2026 | Product Team | Added System Defaults (Req 6), Auto-Approval Safety Nets (Req 13), General Approval Policies (Req 14), Restart Approvals Policy (Req 15). Added Save & Change Management section (Reqs 19–23): Save Confirmation Modal, Critical Field Warnings (6 fields), Unsaved Changes Guard, Inline Save Success Banner. Acceptance criteria expanded from 15 to 28. Removed "Operational KPIs & Targets" from out-of-scope (now in scope via functional spec). |

---

> **Out of scope for this Epic:** Export / Import functionality within the Jurisdiction Tax Mappings section.
