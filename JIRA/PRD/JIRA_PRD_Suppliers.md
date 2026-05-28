# PRD: Suppliers — Vendor Master & Supplier 360

---

## Document Header

| Field | Value |
|-------|-------|
| Feature Name | Suppliers — Vendor Master & Supplier 360 |
| Epic Reference | AP2.0-EPIC-Suppliers (JIRA/Epic/JIRA_EPIC_Suppliers.md) |
| Prototype Reference | https://workspace.mohanrajasivaku.replit.app/suppliers |
| PRD Version | v1.0 |
| Author | Product Owner |
| Approved by | Mohan |
| Status | Draft |
| Date | May 28, 2026 |
| Engineering Counterpart | Kaushal |

---

## Section 1 — Feature Overview

The Suppliers module is the Vendor Master management hub in Alevate AP, providing AP teams with a unified, filterable view of all suppliers synced from connected ERP systems — along with a deep Supplier 360 profile for each vendor. The list view surfaces risk scores, portal onboarding status, bank verification state, and spend data across all entities and ERP systems simultaneously. The Supplier 360 profile organises all vendor data into seven tabs — Overview, Identity, Banking, Contacts, Tax & Compliance, Portal, and Activity — with ERP-owned fields clearly locked and Alevate-managed fields editable inline. The module replaces cross-ERP manual lookups with a single, reliable interface for assessing supplier health, managing portal relationships, and maintaining the AP-layer data that lives outside the ERP.

---

## Section 2 — Open Questions

| # | Question | Owner | Target Date | Status |
|---|----------|-------|-------------|--------|
| 1 | Should the Risk Score be system-calculated within Alevate (based on invoice exceptions, payment delays, and compliance flags) or sourced entirely from an external risk provider? | Mohan | TBD | Open |
| 2 | When a "Request ERP Change" is submitted for a bank account, what is the workflow — does it create a task in the ERP, notify a specific team, or just log internally? | Mohan | TBD | Open |
| 3 | Should Alevate-managed contacts be visible inside the ERP (write-back), or do they exist only within Alevate? | Mohan | TBD | Open |
| 4 | Should the Vendor Trust Score be editable by all users with Supplier access, or restricted to AP Administrators? | Mohan | TBD | Open |
| 5 | Is the "Unused Credits" KPI sourced from credit notes sitting in the AP ledger, or from a separate credit management service? | Mohan | TBD | Open |
| 6 | Should "Flag for Review" create a task in Resolution Center / Exception Management, or is it a standalone internal flag with no workflow attachment? | Mohan | TBD | Open |
| 7 | Should the Communication Log in the Portal tab include emails sent outside the portal (e.g., manual emails from Outlook), or only system-generated portal messages? | Mohan | TBD | Open |

---

## Section 3 — Business Scenario

**Current state:** AP teams at multi-ERP organisations have no unified view of their supplier population. A vendor blocked in SAP may continue submitting invoices via the Oracle entity, invisible to the blocking team. Bank account changes propagate only within the ERP that processed the change — the AP team in another business unit has no visibility until a payment fails. Compliance checks (sanctions screening, bank verification) are run by separate teams and communicated by email, with results never attached to the supplier record that AP actually uses.

**Who the users are:** The primary users are AP Administrators (who manage supplier configuration and portal access), AP Managers (who monitor risk and spend), and AP Specialists (who reference supplier data during invoice processing). The Supplier 360 is also a reference surface for Finance Controllers investigating payment or compliance issues.

**Trigger:** A user opens the Suppliers module to: review newly synced vendors after an ERP sync, investigate a bank verification alert, send a portal invitation to a new supplier, check a supplier's risk level before approving a high-value invoice, or review all open credits before processing a payment run.

**End state:** All vendors across all connected ERPs are visible in a single screen. A quick scan of the list tells the AP Manager which suppliers are high-risk, which have unverified banks, and which have not yet been onboarded to the portal. Clicking a supplier opens a complete Supplier 360 profile where the AP team can see everything about that vendor — with a clear boundary between what the ERP owns (locked) and what Alevate manages (editable). Every action taken in Alevate — notes added, portal invitations sent, change requests submitted — is recorded in the Activity log.

---

## Section 4 — Key Requirements / Flows

---

### Flow 1 — Supplier List View, Filtering, and KPIs

**Requirement:** Users can view all suppliers in a configurable, filterable table with real-time KPI summaries. Entity scope, search, timeframe, and Filters panel controls compose to narrow the visible population.

**Flow Steps:**

1. User navigates to Suppliers from the sidebar.
2. The page loads with five KPI cards at the top: **Total Vendors** (count), **Portal Adoption** (% registered with progress bar), **Unused Credits** (total value in base currency), **Critical Risk** (count of suppliers at Critical risk level), **Pending Onboarding** (count of uninvited suppliers).
3. The ERP sync header shows the last synced timestamp and a "Sync from ERP" button.
4. The table renders all suppliers with columns: Vendor (ERP ID + Name + Country flag), Status, ERP, Entity (company code pills), Portal, Risk (dot + score + level), Bank, Spend, Contact, Actions.
5. User opens the Filters panel — a side drawer appears with: ERP System (multi-select), Vendor Status (multi-select), Portal Status (multi-select), Risk Level (multi-select), Unused Credits toggle, Payment Terms (select), Missing Tax ID toggle, Missing Email toggle.
6. User selects "Critical" under Risk Level and toggles "Missing Tax ID" on — the table updates immediately to show only critical-risk suppliers with no tax ID on record.
7. User selects "High Risk Vendors" from the Saved Views dropdown — the filter state resets to the saved configuration.
8. User checks two supplier rows — the Bulk Actions bar appears with: Bulk Portal Invite, Bulk Deactivate, Bulk Export, Clear Selection.
9. User changes the Spend timeframe to "90 Days" — the Spend column header updates to "Spend (90d)" and all values recalculate.
10. Blocked supplier rows are visually distinct — rendered with dimmed/muted styling and a lock indicator.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/suppliers

---

### Flow 2 — Supplier 360 Header and Overview Tab

**Requirement:** Clicking any supplier opens the Supplier 360 profile. The header provides identity and KPI context. The Overview tab presents legal identity, entity assignments, payment configuration, risk data, and Alevate-managed notes.

**Flow Steps:**

1. User clicks a supplier row — navigates to `/suppliers/:supplierId`.
2. The header displays: 56px avatar, Supplier Name, ERP Vendor ID (monospace), Country flag, ERP badge, Status badge.
3. Five KPI tiles render below the header: **Spend YTD**, **Risk Score** (gauge with level label), **Match Rate %**, **Unused Credits**, **Trust Score**.
4. Header actions: Watchlist star toggle (adds/removes from "My Watchlist"), **Edit** button, **More Actions** dropdown (Portal Invitation, Block/Unblock Supplier, Flag for Review).
5. **Overview tab — left column:** Legal Name, Trading Name, Industry, One-Time Vendor indicator (badge), Account Group. Registered Address with "Open in Maps" link. Entity Assignments table (Entity Code, Entity Name, Company Code, Reconciliation Account per row). Payment Configuration (Invoice Currency, Payment Terms, Reconciliation Account).
6. **Overview tab — right sidebar:** Risk & Performance card showing Risk Score, Match Rate, and Days to Pay (all ERP-sourced, locked). Vendor Trust card showing Trust Score with a manual override toggle (changes source label from "Automated" to "Manual Override"). Internal Notes section — user types a note and submits; note appears with author name and timestamp.
7. User clicks "Edit" — only Alevate-owned fields become editable: Vendor Category, Invoice Submission Method, Preferred Invoice Format. All ERP-sourced fields remain locked.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/suppliers

---

### Flow 3 — Banking Tab: IBAN Masking and ERP Change Request

**Requirement:** The Banking tab displays all bank accounts with masked sensitive values. ERP-owned accounts are read-only. Users can submit change requests for ERP-owned bank data. Bank changes from the ERP surface a visual alert.

**Flow Steps:**

1. User opens the Banking tab — all bank accounts render as cards.
2. Each card shows: Bank Name, BIC/SWIFT, IBAN (masked as `****XXXX`), Bank Number, Control Key. The primary account has a "Primary" badge.
3. User clicks the eye icon on the IBAN — the full value reveals. Clicking again re-masks.
4. ERP-owned accounts display a lock icon. No inline editing is available.
5. User clicks "Request ERP Change" on a bank account card — a modal opens. User describes the required change. Submitting creates an Activity log entry.
6. An account that changed in the ERP since the last verified state shows an amber alert on the card. The Banking tab label shows a coloured dot indicator in the tab bar.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/suppliers

---

### Flow 4 — Tax & Compliance Tab

**Requirement:** The Tax & Compliance tab displays ERP-sourced tax identifiers and three automated compliance check results — Sanctions Screening, Bank Verification, and Tax ID Verification.

**Flow Steps:**

1. User opens the Tax & Compliance tab.
2. Tax fields render as read-only with lock icons: Tax Number 1, Tax Number 2, VAT Registration Number, Tax Jurisdiction, Withholding Tax Code, Withholding Tax Type.
3. Compliance section displays three rows, each with a status indicator:
   - **Sanctions Screening:** Pass (green check), Fail (red X), or Pending (amber clock).
   - **Bank Account Verification:** Pass / Fail / Pending.
   - **Tax ID Verification:** Pass / Fail / Pending.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/suppliers

---

### Flow 5 — Portal Tab: Supplier Onboarding Lifecycle

**Requirement:** The Portal tab manages the supplier's portal lifecycle across four states. Available actions update dynamically based on the current state.

**Flow Steps:**

1. User opens the Portal tab. The current Portal Status badge is displayed prominently: **Not Invited** (grey) / **Invited** (blue) / **Registered** (green) / **Deactivated** (red).
2. **Not Invited state:** A "Send Invitation" button is shown. Clicking it opens a portal invitation dialog. After sending, status transitions to "Invited" and metadata (date sent, sent by) appears.
3. **Invited state:** Two actions are available — "Resend Invitation" and "Cancel Invitation." Cancelling transitions the status back to "Not Invited."
4. **Registered state:** The User Accounts table shows all portal users with access level and last login date. A "Revoke Access" action is available.
5. **Deactivated state:** A "Re-activate" button is shown. Re-activating transitions the status back to "Registered."
6. The Communication Log section shows all portal-related system messages in chronological order.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/suppliers

---

### Flow 6 — Activity Tab

**Requirement:** The Activity tab provides a reverse-chronological, read-only audit feed covering all supplier events in Alevate.

**Flow Steps:**

1. User opens the Activity tab.
2. Events are listed newest-first. Each event shows: type icon (colour-coded), event title, detail text, and timestamp.
3. Event types displayed: Invoice Received, Invoice Matched, Exception Raised, Payment Processed, Bank Account Changed, Portal Login, Portal Registered, Credit Note Received, Status Changed, Risk Level Changed.
4. Events are read-only — no editing or deletion controls are present.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/suppliers

---

## Section 5 — Acceptance Criteria

### Supplier List

- [ ] All supplier rows render with correct column data. ERP badge colours: SAP (blue), Oracle (red), NetSuite (purple), D365 (teal). Status badge colours: Active (green), Blocked (red), Inactive (grey).
- [ ] Risk column displays the correct dot colour: Low (green), Medium (yellow), High (orange), Critical (red), plus numeric score and level label.
- [ ] Bank column icon correctly reflects: green shield (verified), amber shield-alert (changed), red shield-alert (unverified/failed).
- [ ] Blocked supplier rows render with muted/dimmed styling distinct from active rows.
- [ ] Filters panel opens as a side drawer. All eight filter controls function and compose — applying multiple filters returns the intersection of matching suppliers.
- [ ] "Missing Tax ID" and "Missing Email" toggles correctly isolate suppliers with those fields absent.
- [ ] Saved Views correctly restore the filter and column state saved under each view name.
- [ ] Bulk action bar appears on row selection and disappears when "Clear Selection" is clicked. Bulk Export downloads a file containing only the selected suppliers.
- [ ] Timeframe selector updates both the Spend column header label and all Spend values without a page reload.
- [ ] "Sync from ERP" enters a loading state and updates the last synced timestamp on completion.

### Supplier 360 — Header and Overview Tab

- [ ] Five KPI tiles are present: Spend YTD, Risk Score (with gauge), Match Rate %, Unused Credits, Trust Score.
- [ ] Watchlist star toggles on click. Supplier appears in "My Watchlist" saved view when starred.
- [ ] Edit mode enables only Alevate-owned fields: Vendor Category, Invoice Submission Method, Preferred Invoice Format. ERP-locked fields remain non-interactive in edit mode.
- [ ] Entity Assignments table renders all assigned entities with Entity Code, Entity Name, Company Code, and Reconciliation Account columns.
- [ ] "Open in Maps" opens Google Maps in a new tab using the supplier's registered address.
- [ ] Internal Notes: a submitted note appears immediately with the correct author name and timestamp. Notes are read-only after creation.
- [ ] Vendor Trust manual override toggle changes the source label from "Automated" to "Manual Override" and updates the trust score input to editable.

### Banking Tab

- [ ] All IBANs are masked on initial load. Reveal toggle shows the full value. Clicking again re-masks.
- [ ] Exactly one account displays a "Primary" badge per supplier.
- [ ] "Request ERP Change" opens a modal. Successful submission creates an entry in the Activity tab.
- [ ] Accounts with a changed flag since last verification display an amber alert on the card. The Banking tab label shows a colour dot indicator.

### Tax & Compliance Tab

- [ ] All tax fields display lock icons and are non-editable.
- [ ] Compliance rows (Sanctions Screening, Bank Verification, Tax ID Verification) each display exactly one status: Pass (green check), Fail (red X), or Pending (amber clock).

### Portal Tab

- [ ] Portal Status badge reflects the correct current state with the correct colour.
- [ ] Available action buttons are state-gated: "Send Invitation" for Not Invited, "Resend / Cancel" for Invited, "Revoke" for Registered, "Re-activate" for Deactivated.
- [ ] User Accounts table is shown only when status is Registered or Deactivated.
- [ ] Communication Log renders messages in chronological order.

### Activity Tab

- [ ] Activity feed renders newest-first. Each event shows type icon, title, detail, and timestamp.
- [ ] All nine event types are correctly identified with their respective icon and colour.
- [ ] No editing or deletion controls are present in the activity feed.

---

## Section 6 — Out of Scope

- Creating or editing ERP-sourced supplier records from within Alevate — changes must originate in the source ERP.
- Supplier self-service portal (a separate product surface consumed by the supplier, not the AP team).
- Automated supplier onboarding workflow orchestration (task assignment, approval, ERP write-back).
- Supplier scorecards, benchmarking, or performance reporting dashboards.
- Duplicate supplier detection and merge workflows.
- Payment execution — managed in the Payments module.
- Supplier contract management or contract-linked PO visibility.

---

## Section 7 — UX Expectations & Interaction Notes

### Validation Rules

| Field / Action | Validation | Error Message |
|----------------|------------|---------------|
| Vendor Category (Edit mode) | Optional — no validation | — |
| Send Portal Invitation — contact email | Must have a valid email on the Contact record | "This supplier has no contact email. Add a contact email before sending an invitation." |
| Request ERP Change — description | Required, minimum 10 characters | "Please describe the required change (minimum 10 characters)" |
| Internal Note | Required — cannot submit empty | Submit button disabled until note field is non-empty |

### Interaction Patterns

- The Filters panel is a side drawer (Sheet), not a modal. It does not block the page — the table updates in real time as filters are adjusted without requiring a separate "Apply" action.
- Blocked supplier rows use muted/dimmed styling (reduced opacity or greyed-out colours). They remain clickable — the Supplier 360 profile opens normally.
- The Spend column header label changes dynamically based on the timeframe selector (e.g., "Spend (YTD)", "Spend (90d)"). All values in the column update simultaneously.
- The Watchlist star icon fills on active state (starred) and is outlined when inactive. Toggling it does not navigate away or reload the page.
- ERP-owned fields display a `Lock` icon and a tooltip on hover: "This field is managed in [ERP system]. Changes must be made in the source ERP."
- The "More Actions" dropdown in the Supplier 360 header is contextual — "Block" is shown for Active suppliers, "Unblock" is shown for Blocked suppliers. Both are never shown simultaneously.
- The Sync Event Log (accessible from the sync header) opens as a sheet showing recent sync history: timestamp, records updated, errors encountered.

### Edge Cases & Empty States

- If a supplier has no bank accounts, the Banking tab shows: "No bank accounts on record. Bank accounts are synced from the ERP."
- If a supplier has no contacts, the Contacts tab shows: "No contacts on record. Add Alevate-managed contacts or sync from ERP."
- If a supplier has never been invited to the portal, the Portal tab shows the "Not Invited" state with a prominent "Send Invitation" call-to-action and no Communication Log.
- If the Activity tab has no events, it shows: "No activity recorded for this supplier yet."
- If no suppliers match the active filters, the table body shows: "No suppliers match your current filters." with a "Clear Filters" link.
- If a supplier is flagged as a One-Time Vendor, a "1x" badge appears on the Vendor chip in the list view and in the Overview tab.

---

## Section 8 — Integration & Dependency Notes

| Dependency | Nature | Impact on Feature | Owner |
|------------|--------|-------------------|-------|
| ERP Sync Service | Suppliers, bank accounts, contacts, and tax data are synced from SAP, Oracle, NetSuite, D365, Business Central | Data accuracy and ERP-owned field locking depend on the sync service mapping fields correctly to the Supplier model | Engineering |
| Risk Scoring Service | Risk scores and compliance check results (Sanctions, Bank Verification, Tax ID) must be sourced from a risk provider or calculated internally | Feature cannot surface risk data or compliance indicators without this service | Engineering (to clarify source — Open Question 1) |
| Portal Service | Portal invitation emails, user account management, and Communication Log depend on a portal communication layer | Portal tab actions require an email/notification service behind the invitation workflow | Engineering |
| Invoice Processing Engine | Match Rate and Spend KPIs in the Supplier 360 are derived from processed invoices linked to the supplier | Accuracy of KPI tiles depends on invoice-supplier linkage being maintained in the data model | Engineering |
| Entity Management Module | Entity Assignments table references entities from the Entity Management module | Supplier entity assignments must stay in sync with the entity registry | Engineering |

---

## Section 9 — Prototype Reference Log

| Version | Date | URL | What Changed | Approved by |
|---------|------|-----|-------------|-------------|
| v1.0 | May 28, 2026 | https://workspace.mohanrajasivaku.replit.app/suppliers | Initial prototype — Supplier list with KPI strip, ERP sync, entity scope selector, Saved Views, bulk actions, filter panel, timeframe Spend column; Supplier 360 with seven tabs (Overview, Identity, Banking, Contacts, Tax & Compliance, Portal, Activity) | Mohan |

**Current Approved Version:** v1.0

---

## PRD Readiness Checklist

- [x] Feature Overview is clear and complete
- [ ] All Open Questions (Section 2) are either Resolved or have a named owner and target date
- [x] Business Scenario gives sufficient context for TSD authoring
- [x] All key flows are documented with step-by-step detail
- [x] Every flow has a versioned prototype screenshot reference
- [x] Acceptance Criteria are binary and testable
- [x] Out of Scope is explicitly defined
- [x] UX Expectations section captures validations and interaction patterns
- [x] Prototype Reference Log is current — latest approved version linked
- [ ] PRD is approved by Mohan
- [x] Epic in Jira is complete and linked to this PRD

> **Gate:** Open Questions (Section 2) must be resolved and Mohan's approval obtained before this PRD enters Phase 2 solutioning.
