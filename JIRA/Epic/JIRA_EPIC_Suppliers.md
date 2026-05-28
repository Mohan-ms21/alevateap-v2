# Epic: Suppliers — Vendor Master & Supplier 360

---

## Document Information

| Attribute | Value |
|-----------|-------|
| Version | 1.0 |
| Last Updated | May 28, 2026 |
| Status | Draft |
| Owner | AP Automation Product Team |

---

## Linked PRD

JIRA/PRD/JIRA_PRD_Suppliers.md

## Linked Prototype

https://workspace.mohanrajasivaku.replit.app/suppliers

---

## Section 1: Feature Overview

The Suppliers module is the Vendor Master management hub within Alevate AP. It is used by AP Administrators, AP Managers, and AP Specialists to view all suppliers synced from connected ERP systems, assess their risk and portal status, and manage the AP-layer data that is not owned by the ERP — such as internal notes, Alevate contacts, and portal invitations. It solves the problem of AP teams needing to cross-reference multiple ERP systems to understand supplier status, payment configuration, banking details, and compliance standing, by surfacing all of that information in a single Supplier 360 profile with clear indication of what is ERP-owned versus Alevate-managed.

---

## Section 2: Business Scenario

Today, AP teams that work across multiple ERPs have no unified view of their supplier population. A blocked vendor in SAP may be unknown to the team handling invoices in Oracle. Bank verification status, sanctions screening results, and portal onboarding progress all live in different systems or spreadsheets. When a supplier's bank account changes, there is no in-AP alert — the team finds out when a payment fails.

With the Suppliers module, all vendors across all connected ERPs appear in a single, filterable list with risk scores, portal status, and bank verification indicators visible at a glance. Clicking any supplier opens a Supplier 360 profile — seven tabs covering identity, banking, contacts, tax compliance, and portal management — with ERP-owned fields clearly locked and AP-managed fields editable inline. When a bank account changes, a visual alert surfaces immediately in the list and the Banking tab flags the change for review.

---

## Section 3: Key Requirements / Flows

### Supplier List View

1. The system shall display all suppliers in a table with the following columns: Vendor (ERP ID, Name, Country flag), Status (Active / Blocked / Inactive — colour-coded badge), ERP (branded badge), Entity (company code pills), Portal (Registered / Invited / Declined / Not Invited badge), Risk (colour dot + score + level label), Bank (shield icon — green verified / amber changed / red unverified), Spend (variable, based on timeframe selector), Contact (name + email link), and Actions.
2. Users can filter the supplier list using a slide-out Filters panel with the following controls: ERP System (multi-select), Vendor Status (multi-select), Portal Status (multi-select), Risk Level (multi-select), Unused Credits (toggle), Payment Terms (select), Missing Tax ID (toggle), Missing Email (toggle).
3. Users can search suppliers by Vendor ID, Name, or Contact Email using a free-text search bar.
4. Users can scope the visible supplier population to one or more entities using the Entity Scope selector in the toolbar.
5. Users can adjust the Spend column timeframe using the timeframe selector: 30 Days, 90 Days, YTD (default), 1 Year, All Time.
6. Users can save and reload filter + column combinations as named Saved Views (e.g., "My Watchlist", "High Risk Vendors", "Missing Email").
7. Users can select multiple supplier rows and perform bulk actions: Bulk Portal Invite, Bulk Deactivate, and Bulk Export.
8. Users can trigger an ERP sync using the "Sync from ERP" button. The last synced timestamp is shown in the header.
9. Each supplier row provides a contextual action menu. Available actions are determined by the supplier's current state (e.g., "Invite to Portal" is shown only for uninvited suppliers).
10. Blocked supplier rows shall be visually distinguished from active rows using muted styling and lock indicators.

---

### KPI Summary Strip

11. The page shall display five KPI summary cards above the supplier table: Total Vendors (count), Portal Adoption (% with progress bar), Unused Credits (total value), Critical Risk (count), and Pending Onboarding (count).

---

### Supplier 360 Profile — Header

12. The Supplier 360 header shall display: supplier avatar (56px), Name, ERP Vendor ID, Country flag, ERP badge, and Status badge.
13. The header shall display five KPI tiles: Spend YTD, Risk Score (gauge), Match Rate (%), Unused Credits, and Trust Score.
14. Header actions shall include: Watchlist star toggle (adds/removes from "My Watchlist" saved view), Edit button (enables edit mode for Alevate-owned fields), and a More Actions dropdown (Portal Invitation, Block/Unblock Supplier, Flag for Review).

---

### Supplier 360 — Overview Tab

15. The Overview tab shall display in a two-column layout:
    - **Left column:** Legal Name, Trading Name, Industry, One-Time Vendor indicator, Account Group, Registered Address (with "Open in Maps" link), Entity Assignments table (entity code, name, company code, reconciliation account), and Payment Configuration (invoice currency, payment terms, reconciliation account).
    - **Right sidebar:** Risk & Performance gauge (Risk Score, Match Rate, Days to Pay — all ERP-sourced), Vendor Trust card (score + manual override toggle), and Internal Notes (editable — add, read, timestamped).
16. Users can add Internal Notes from the Overview tab. Notes are attributed to the logged-in user with a timestamp.

---

### Supplier 360 — Identity Tab

17. The Identity tab shall display all ERP-sourced identity fields as read-only with lock icons: Name Lines 1–3, Street, House Number, City, Region, Postal Code, Country, Industry, Account Group, Head Office Vendor Number, and Alternative Payee.

---

### Supplier 360 — Banking Tab

18. The Banking tab shall display all bank accounts as cards, each showing: Bank Name, BIC/SWIFT, IBAN (masked by default, reveal toggle), Bank Number, and Control Key. The primary account is marked with a "Primary" badge.
19. Bank accounts sourced from the ERP shall be read-only with a lock icon. A "Request ERP Change" button shall be available on each ERP-owned account, opening a modal for the user to submit a change request.
20. If a bank account has changed since the last verified state, the Banking tab label shall display a coloured dot indicator. The account card shall surface an amber alert.

---

### Supplier 360 — Contacts Tab

21. The Contacts tab shall display all supplier contacts in a card grid, distinguishing between ERP-sourced contacts (locked, read-only) and Alevate-managed contacts (editable, removable).

---

### Supplier 360 — Tax & Compliance Tab

22. The Tax & Compliance tab shall display: Tax Number 1, Tax Number 2, VAT Registration Number, Tax Jurisdiction, Withholding Tax Code, and Withholding Tax Type. All ERP-sourced fields are locked.
23. The Compliance section shall display the status of three automated checks with pass/fail/pending indicators: Sanctions Screening, Bank Account Verification, and Tax ID Verification.

---

### Supplier 360 — Portal Tab

24. The Portal tab shall display the supplier's current portal status (Not Invited / Invited / Registered / Deactivated), invitation metadata (date sent, invited by), a User Accounts table (portal users with access level and last login), and a Communication Log.
25. Portal actions available shall depend on current status:
    - **Not Invited:** Send Invitation.
    - **Invited:** Resend Invitation, Cancel Invitation.
    - **Registered:** Re-activate (if deactivated), Revoke Access.
    - **Deactivated:** Re-activate.

---

### Supplier 360 — Activity Tab

26. The Activity tab shall display a reverse-chronological event feed covering: Invoice Received, Invoice Matched, Exception Raised, Payment Processed, Bank Account Changed, Portal Login, Portal Registered, Credit Note Received, Status Changed, and Risk Level Changed.

---

## Section 4: Acceptance Criteria

### Supplier List

1. All suppliers render with correct columns. ERP badge uses the correct branded colour for each ERP system (SAP: blue, Oracle: red, NetSuite: purple, D365: teal). Status badge uses green (Active), red (Blocked), grey (Inactive).
2. Risk column displays a colour dot (green = Low, yellow = Medium, orange = High, red = Critical) plus the numeric score and level label.
3. Bank column icon uses: green shield (verified), amber shield-alert (changed / unverified), red shield-alert (failed verification).
4. Blocked supplier rows render with muted/dimmed styling and are visually distinct from active rows.
5. The Filters panel opens as a side drawer. All filter controls function independently and compose — applying ERP + Risk Level simultaneously returns only suppliers matching both.
6. The "Missing Tax ID" and "Missing Email" toggles correctly filter to suppliers where those fields are absent.
7. Saved Views load the correct filter and column state when selected. "My Watchlist" shows only suppliers with the watchlist star active.
8. Bulk action bar appears only when one or more rows are selected. "Clear Selection" deselects all rows and hides the bar.
9. Timeframe selector updates the Spend column label and values across all visible rows without a page reload.
10. "Sync from ERP" enters a loading state and updates the last synced timestamp on completion.

### Supplier 360 — Header and KPIs

11. Watchlist star toggles on/off per click. A supplier added to the watchlist appears in the "My Watchlist" saved view.
12. "Edit" button enables editing only for Alevate-owned fields: Vendor Category, Invoice Submission Method, Preferred Invoice Format. ERP-owned fields remain locked regardless of edit mode.
13. "Block/Unblock" changes the supplier's status badge immediately. "Flag for Review" is reflected in the activity log.

### Overview Tab

14. Entity Assignments table lists all company codes to which the supplier is assigned, with entity code, entity name, and reconciliation account per row.
15. "Open in Maps" opens Google Maps for the supplier's registered address in a new tab.
16. Internal Notes added by the user appear immediately with correct author name and timestamp. Notes are read-only after creation.
17. The Vendor Trust card displays the current trust score. The manual override toggle changes the trust source label from "Automated" to "Manual Override."

### Banking Tab

18. All bank account IBANs are masked on initial load (`****XXXX`). The reveal toggle unmasks the full IBAN. Clicking again re-masks it.
19. The "Primary" badge appears on exactly one bank account per supplier.
20. "Request ERP Change" opens a modal. Submitting the modal creates an Activity entry noting the change request.
21. Accounts flagged as changed surface an amber alert on the account card.

### Tax & Compliance Tab

22. Compliance check rows (Sanctions Screening, Bank Verification, Tax ID Verification) each display one of three states: Pass (green check), Fail (red X), or Pending (amber clock).

### Portal Tab

23. Portal status badge reflects the correct current state. Available action buttons match the state logic (invite for uninvited, resend/cancel for invited, revoke for registered).
24. Communication Log shows all portal-related messages in chronological order.

### Activity Tab

25. Activity feed renders events newest-first. Each event shows the correct type icon, event title, detail, and timestamp.

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | May 28, 2026 | Product Team | Initial Epic — Supplier list with KPI strip, ERP sync, entity scope selector, Saved Views, bulk actions, filter panel (ERP / Status / Portal / Risk / Unused Credits / Payment Terms / Missing Tax ID / Missing Email), timeframe-variable Spend column; Supplier 360 with seven tabs: Overview (Entity Assignments, Payment Config, Internal Notes, Trust Card), Identity (full ERP read-only), Banking (masked IBAN, ERP Change Request), Contacts (ERP vs Alevate), Tax & Compliance (compliance check indicators), Portal (4-state lifecycle + actions), Activity (event feed). |

---

> **Out of scope for this Epic:** Creating or editing ERP-sourced supplier records from within Alevate (changes must originate in the source ERP). Supplier self-service portal (separate product surface). Automated onboarding workflow orchestration. Supplier scorecards and benchmarking reports. Duplicate supplier detection and merge. Payment execution — managed in the Payments module.
