# Epic: Settings — Global Settings Page

---

## Section 1: Feature Overview

Global Settings is the system-wide configuration hub for the Alevate AP platform. It is used by AP Administrators and system owners to govern how invoices are processed, approved, and posted across a multi-entity enterprise — from selecting the AI processing mode through to Delegation of Authority tiers and jurisdiction-level tax defaults. It solves the problem of having no single, auditable place to control and observe platform-wide behaviour, replacing fragmented configuration spread across tools, emails, and spreadsheets.

---

## Section 2: Business Scenario

Today, AP configuration is fragmented — AI processing behaviour, approval thresholds, and posting rules live in separate systems or are communicated verbally with no audit trail. When a Controller changes the closed-period action or adjusts a DoA tier, no one can trace who changed what or when, making compliance reviews painful and error-prone.

With Global Settings, an AP Administrator opens one page, selects a legal entity scope (or the global default), and configures every operational parameter from AI autonomy level to jurisdiction tax mappings. Any change to AI Processing Mode surfaces a confirmation dialog that explicitly lists which capabilities will be activated, deactivated, and which protections always remain active — eliminating accidental misconfiguration. Every change, across every tab, is automatically written to an immutable Audit Trail, providing a complete compliance record without any manual logging.

---

## Section 3: Key Requirements / Flows

### General & AI Tab

1. Users can select one of three AI processing modes — **Rules Only**, **AI Assisted**, or **AI Agents** — from a three-card selector. Each card displays what features become active, inactive, and which System Safety Nets remain always-on.
2. The system shall present a transition confirmation dialog before applying any AI mode change. The dialog must list: (a) features being deactivated, (b) features being activated, and (c) always-on protections — requiring explicit confirmation before the change takes effect.
3. When **AI Agents** mode is active, users can configure a **Confidence Threshold** (50–99%) via a labelled slider. Invoices with AI confidence above this threshold are processed autonomously; below it, they route to human review.
4. The system shall display eight **System Safety Nets** (including duplicate payment blocking, sanctions screening, fraud flag enforcement, and SOX compliance controls) as always-active in all modes. These controls cannot be disabled from this page.
5. Users can scope all settings to a **specific legal entity** or to the **Global Default** using the entity selector. Entity-level settings that are not explicitly set shall inherit the corresponding global value. An info banner shall indicate which entity is being configured when not in global scope.

---

### Posting & Tax Controls Tab

6. Users can configure the **Posting Date Source** — Invoice Date, Received Date, or Current System Date — applied when creating ERP postings.
7. Users can configure the **Closed Period Action**:
   - **Auto-Move to Next Open Period**: exposes a secondary "Move To" option (First Day of Next Open Period or Current System Date) and displays a contextual note about accrual impact.
   - **Block / Error**: requires users to designate a resolution assignee (AP Manager role, Controller role, or a specific named user). The assignee field is mandatory when Block is selected.
8. Users can set a **Back-Posting Window** (0–30 days) allowing invoices to post to a recently closed period within the grace period.
9. Users can configure the **Fiscal Year Variant** (Jan–Dec, Apr–Mar, Jul–Jun) and generate 12 fiscal periods for a selected year. The generated periods display start date, end date, pending invoice count, and total posted value. Users can toggle individual periods between **Open** and **Closed** status. Editing a period's start or end date shall auto-correct adjacent periods to maintain date continuity.
10. Users can define **Jurisdiction Tax Mapping** rules, each consisting of a Supplier Country, Ship-To Country, Province/State (optional), Default Tax Code, and Rate. The tax code dropdown shall be dynamically populated based on the selected Ship-To Country. Users can add new rows and delete existing rows. These mappings are used as a fallback only when no invoice-level, PO-level, or allocation-rule tax code is present.

---

### Approval Governance Tab

11. Users can define **Delegation of Authority (DoA) tiers** specifying a minimum amount, maximum amount (or "No Limit"), required approver role(s), and whether dual signature is required for that tier. Users can add and remove tiers, and select the display currency for all DoA amounts.
12. Users can configure **Exception Routing rules** mapping each exception type (Price Variance, Tax, Missing GRN, Quantity Variance, Duplicate Invoice, Fallback) to a designated owner or user group responsible for resolution.
13. Users can enable or disable the **Block Self-Approval** control system-wide, preventing an invoice submitter from approving their own invoice.

---

### Audit Trail Tab

14. Every configuration change made within Global Settings — including adds, edits, and deletes across all tabs — shall generate an immutable audit log entry recording: timestamp, user, settings section, field name, old value, new value, and action type (created / updated / deleted).
15. The Audit Trail tab shall display all settings changes in reverse-chronological order, presenting all fields described in requirement 14.

---

## Section 4: Acceptance Criteria

1. **AI Mode cards**: Clicking a non-active mode card opens the transition confirmation dialog before any change is applied. The dialog lists at least one item under each of "Deactivating", "Activating", and "Always On" sections.
2. **AI Mode confirmation**: After the user confirms a mode change, the previously selected card loses its active state and the newly selected card gains it. No change occurs if the user dismisses the dialog.
3. **Confidence Threshold visibility**: The Confidence Threshold slider is visible only when AI Agents mode is active. It is absent from the UI when Rules Only or AI Assisted is selected.
4. **System Safety Nets**: The System Safety Nets panel is visible in all three AI modes and does not contain any toggle or edit control — it is display-only.
5. **Entity scope banner**: When any entity other than Global Default is selected in the scope dropdown, a blue informational banner appears stating the entity being configured and that unset values inherit from the global default.
6. **Closed Period — Block**: Selecting "Block / Error" reveals the "Assign Resolution To" dropdown. If "Specific User" is selected, a user input field appears and displays a validation error if left blank.
7. **Closed Period — Auto-Move**: Selecting "Auto-Move to Next Open Period" reveals the "Move To" sub-option and hides the assignee field.
8. **Fiscal Period generation**: Clicking "Generate Periods" for a selected year and fiscal year variant populates exactly 12 rows with contiguous, non-overlapping start and end dates aligned to the chosen fiscal year variant.
9. **Fiscal Period status toggle**: Clicking the Open/Closed button on any fiscal period row immediately updates the button label and visual state without requiring a page reload.
10. **Jurisdiction Tax Mapping — dynamic tax codes**: Selecting a Ship-To Country in a tax mapping row dynamically updates the Default Tax Code dropdown to show only tax codes registered for that country. Changing the tax code auto-populates the Rate field.
11. **Jurisdiction Tax Mapping — row management**: Clicking "Add Row" appends a new blank row. Clicking the delete action on a row removes it. Both changes are reflected immediately in the table.
12. **DoA tiers**: Each DoA tier row displays the amount range (in the selected currency), at least one required role, and the dual-signature state. Clicking "Add Tier" appends a new editable row. Clicking delete removes the row.
13. **Exception routing**: Each configured exception type can be mapped to exactly one owner entry. The save action persists the routing table.
14. **Audit Trail — entry creation**: After saving any change in any tab (including adding or removing a DoA tier, tax mapping row, or exception route), a corresponding entry appears in the Audit Trail tab with the correct section, field, old value, new value, and action type.
15. **Audit Trail — display**: The Audit Trail table renders entries in reverse-chronological order and displays all seven data fields: timestamp, user, section, field, old value, new value, action type.

---

> **Out of scope for this Epic:** Operational KPIs & Targets tab. Export / Import functionality within the Jurisdiction Tax Mappings section.
