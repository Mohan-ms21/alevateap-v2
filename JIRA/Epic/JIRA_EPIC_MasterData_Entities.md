# Epic: Master Data — Entity Management

---

## Document Information

| Attribute | Value |
|-----------|-------|
| Version | 1.0 |
| Last Updated | May 22, 2026 |
| Status | Draft |
| Owner | AP Automation Product Team |

---

## Linked PRD

JIRA/PRD/JIRA_PRD_MasterData_Entities.md

## Linked Prototype

https://workspace.mohanrajasivaku.replit.app/master-data/entities

---

## Section 1: Feature Overview

Entity Management is the organisational unit registry within the Alevate AP platform. It is used by AP Administrators to view, create, and configure all legal entities, subsidiaries, business units, and branches that participate in the AP process — synced from connected ERP systems or created manually. It solves the problem of AP teams having no centralised, auditable view of the company structure that drives invoice routing, payment configuration, tax compliance, and ERP posting — forcing administrators to cross-reference multiple ERP systems to understand entity hierarchies, payment terms, and outgoing payment accounts.

---

## Section 2: Business Scenario

Today, AP teams that operate across multiple ERPs and legal entities have no single place to see the full picture of their company structure. Entity-level payment terms, outgoing payment accounts, and tax registrations are locked inside individual ERP instances and cannot be viewed, compared, or managed without switching systems. When a new subsidiary is onboarded or a VAT registration changes, AP operations must coordinate with IT to update each ERP — with no audit trail in the AP layer.

With Entity Management, an AP Administrator opens one screen to see all entities synced from SAP, Oracle, NetSuite, D365, or Business Central — including their status, hierarchy, payment configuration, and tax registrations — all in one place. Entities can be created manually when an organisational unit is not yet in an ERP. Every field sourced from an ERP is clearly marked as ERP-owned and read-only. Every manual change and ERP sync event is recorded in the entity's Activity log.

---

## Section 3: Key Requirements / Flows

### Entity List View

1. The system shall display all entities in a table with the following columns: Entity Code (with copy button), Entity Name (with "Manual" badge if not ERP-sourced), ERP (badge), Country (flag + name), Currency, Parent Entity (linked), Status (pill), and Actions.
2. Users can search entities by Entity Code or Entity Name using a free-text search bar. Results filter in real time.
3. Users can filter entities by ERP system (All ERPs, SAP, Oracle, NetSuite, D365, Business Central) using a dropdown.
4. Users can filter entities by Status (All Statuses, Active, Inactive, Blocked, Archived) using a dropdown.
5. Users can trigger an ERP sync for all connected entities using the "Sync Now" button. The last sync timestamp is displayed in the page header.
6. Users can export all visible entities to a CSV file using the "Export" button.
7. Each entity row provides a contextual action menu with: View Details, Copy Entity Code, View Invoices (navigates to Invoices filtered to that entity), View Purchase Orders (navigates to POs filtered to that entity).

---

### Add Entity (Manual Creation)

8. Users can create a new entity manually using the "Add Entity" button, which opens a multi-section dialog.
9. The Add Entity dialog shall require: Entity Code and Entity Name. All other fields are optional unless validation rules require them.
10. The Add Entity dialog shall collect the following fields, grouped into sections:
    - **Basic Information:** Entity Code, Status (Active / Inactive / Blocked / Archived), Entity Name, Legal Name, Trading Name.
    - **ERP / Source:** ERP System (SAP / Oracle / NetSuite / D365 / Business Central).
    - **Payment Configuration:** Supported Payment Terms (multi-select checkboxes), Default Payment Terms (single select), Supported Payment Methods (multi-select checkboxes), Default Outgoing Payment Account (text input).
    - **Location:** Country, Local Currency, Street Address, City, Postal Code, Region/State, District.
    - **Tax & Registration:** Industry, Company Registration Number, Tax ID Type, Tax ID, VAT Registration Number.
    - **Hierarchy:** Parent Entity Code (select from existing entities).
11. Manually created entities shall display a "Manual" badge in the Entity Name column of the list view.

---

### Entity Detail View — Header

12. The entity detail page shall display a header card with: Entity Logo (uploadable, removable), Entity Name and Code (with copy button), ERP badge, Country flag, Currency, Status pill, and Last Synced timestamp.
13. Fields sourced from an ERP system shall be displayed as read-only with a lock icon. Manually entered fields are editable.

---

### Entity Detail View — Overview Tab

14. The Overview tab shall display the following sections:
    - **Legal & Registration:** Legal Name, Trading Name, Company Registration Number, Industry.
    - **Registered Address:** Street, District, City, Postal Code, Region, Country. An "Open in Maps" link navigates to Google Maps for the address.
    - **Entity Summary:** Entity Code, ERP, Currency, Country, Status.
    - **Spend Overview KPIs:** Invoices YTD, Spend YTD, Open POs (count and value). Each KPI is clickable and navigates to the corresponding filtered list view.
    - **Entity Hierarchy:** Parent Entity (linked to that entity's detail page) and Child Entities (each linked). Displays "Standalone" when no parent exists.
    - **AP Contacts:** List of contacts with Name, Role, Email, Phone.
    - **Internal Notes:** Free-text notes with author and timestamp.
15. Users can add, edit, and remove AP Contacts directly within the Overview tab.
16. Users can add Internal Notes from the Overview tab. Notes are timestamped and attributed to the logged-in user.

---

### Entity Detail View — Tax & Compliance Tab

17. The Tax & Compliance tab shall display: Tax ID Type, Tax ID (masked by default, reveal toggle available), and VAT Registration Number (masked by default, reveal toggle available).
18. The Additional VAT Registrations section shall display a table with: Country (flag + name), VAT Number (masked/reveal), Source (ERP or Alevate), and Status (Active / Inactive).
19. Users can add and remove Additional VAT Registrations from this tab.

---

### Entity Detail View — Financials Tab

20. The Financials tab shall display:
    - **Payment Configuration:** Default Payment Terms, Supported Payment Terms (displayed as badges), Supported Payment Methods (displayed as badges), Default Outgoing Payment Account.
21. The Outgoing Payment Accounts table shall display: Account Name, Bank Name, Currency, Account Number (masked/reveal), Supported Payment Methods, Default indicator, Status, Source, and Last Synced.

---

### Entity Detail View — Activity Tab

22. The Activity tab shall display an immutable audit timeline of all events for the entity, including: ERP syncs, tax field reveals, internal notes, and contact changes.
23. Each activity entry shall show: event type icon, event title, detail, and timestamp.
24. Users can filter the Activity timeline by time range (Last 7 Days, Last 30 Days, Last 90 Days, All Time) and by event type (All, Sync, Tax Reveal, Notes, Contacts).

---

## Section 4: Acceptance Criteria

### Entity List

1. The entity list renders all entities with the correct columns: Entity Code (with copy button), Entity Name, ERP badge, Country flag + name, Currency, Parent Entity (linked or "Standalone" italic), Status pill, and Actions menu.
2. Typing in the search bar filters results immediately — matching on Entity Code or Entity Name, case-insensitive. Clearing the search restores all results.
3. Selecting an ERP from the filter dropdown shows only entities with that ERP. Selecting a Status from the status filter shows only entities with that status. Both filters compose — applying both simultaneously returns only entities matching both.
4. Selecting "Archived" from the status filter shows only archived entities. Archived entities are not visible when "All Statuses" is selected — they require the explicit "Archived" filter.
5. The "Manual" badge appears in the Entity Name column for entities created through the Add Entity dialog and does not appear for ERP-synced entities.
6. The "Sync Now" button displays a loading state during the mock sync and updates the last synced timestamp on completion.
7. "Export" downloads a CSV containing all currently visible entities (respecting active search and filter state).
8. Each row's action menu contains: View Details, Copy Entity Code, View Invoices, View Purchase Orders. Clicking "View Details" navigates to the entity detail page. Clicking the row itself also navigates to the entity detail page.

### Add Entity Dialog

9. Submitting the Add Entity dialog without an Entity Code or Entity Name shows a validation error on the required field. The submit button is disabled until both are present.
10. After successful creation, the new entity appears in the list with a "Manual" badge and the status selected during creation.
11. The Parent Entity Code selector shows the list of existing entities. Selecting a parent sets the hierarchy link visible in both the list (Parent Entity column) and the detail page (Entity Hierarchy section).

### Entity Detail — General

12. ERP-owned fields display a lock icon and are non-editable. Manually entered fields do not display a lock icon and are editable inline or via a dialog.
13. The entity logo upload accepts image files. After upload, the logo is displayed in the header card. A "Remove" option restores the default avatar.
14. Sensitive fields (Tax ID, VAT Registration Number, VAT numbers in the additional registrations table, bank account numbers) are masked by default and reveal on user interaction with the eye/reveal toggle.

### Overview Tab

15. The Entity Hierarchy card shows the Parent Entity as a clickable link. Clicking it navigates to that entity's detail page. Child entities are each shown as clickable links.
16. Each Spend KPI (Invoices YTD, Spend YTD, Open POs) is clickable and navigates to the respective filtered list page.
17. Adding an AP Contact opens an inline form. After saving, the new contact appears in the contacts list. Editing pre-populates the form. Removing shows a confirmation and removes the contact on confirmation.
18. Internal notes are displayed with the author's name and creation timestamp. A newly added note appears immediately at the top of the notes list.

### Tax & Compliance Tab

19. The Tax ID and VAT Registration Number fields are masked on initial load. Clicking the reveal toggle unmasks the value. Clicking again re-masks it.
20. Adding an Additional VAT Registration requires Country and VAT Number. After saving, the new registration appears in the table with source "Alevate" and status "Active."

### Financials Tab

21. The Outgoing Payment Accounts table renders all accounts with the correct columns. Account numbers are masked by default with a reveal toggle.
22. The Default indicator correctly identifies the account marked as `isDefault: true`.

### Activity Tab

23. The Activity timeline renders all events in reverse-chronological order (newest first).
24. Filtering by event type (e.g., "Sync") shows only events of that type. Filtering by time range (e.g., "Last 7 Days") shows only events within that window. Both filters compose.

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | May 22, 2026 | Product Team | Initial Epic — Entity list view with search, ERP and status filters (Active / Inactive / Blocked / Archived), Add Entity manual creation dialog, Entity Detail with Overview / Tax & Compliance / Financials / Activity tabs, ERP-owned field locking, sensitive field masking with reveal toggle, AP Contacts management, Internal Notes, Additional VAT Registrations, Outgoing Payment Accounts table, Entity Hierarchy section, Spend KPI navigation, Activity audit timeline with type and time-range filters. |

---

> **Out of scope for this Epic:** ERP field mapping and sync configuration (managed in Settings → ERP Integration). Bulk entity import or export with edit capability. Automated entity hierarchy inference from ERP org charts. Entity merging or deduplication workflows. Direct editing of ERP-owned fields from within Alevate (changes must originate in the source ERP). Bank account management at the entity level (managed at the Supplier level via Banking tab).
