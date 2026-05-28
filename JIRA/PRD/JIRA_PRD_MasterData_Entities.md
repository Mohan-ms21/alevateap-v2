# PRD: Master Data — Entity Management

---

## Document Header

| Field | Value |
|-------|-------|
| Feature Name | Master Data — Entity Management |
| Epic Reference | AP2.0-EPIC-MasterData-Entities (JIRA/Epic/JIRA_EPIC_MasterData_Entities.md) |
| Prototype Reference | https://workspace.mohanrajasivaku.replit.app/master-data/entities |
| PRD Version | v1.0 |
| Author | Product Owner |
| Approved by | Mohan |
| Status | Draft |
| Date | May 22, 2026 |
| Engineering Counterpart | Kaushal |

---

## Section 1 — Feature Overview

Entity Management is the organisational unit registry within the Alevate AP platform, used by AP Administrators to view, configure, and manage all legal entities, subsidiaries, business units, and branches that participate in the AP process. Entities are synced automatically from connected ERP systems (SAP, Oracle, NetSuite, D365, Business Central) or created manually when an entity is not yet present in an ERP. Each entity record stores its legal registration details, registered address, tax identifiers, payment configuration, outgoing payment accounts, AP contacts, and a full activity audit log. The module gives operations teams a single, reliable source of truth for the company structure that drives invoice routing, payment execution, and ERP posting — across all connected systems.

---

## Section 2 — Open Questions

| # | Question | Owner | Target Date | Status |
|---|----------|-------|-------------|--------|
| 1 | Should manually created entities be promotable to ERP-owned once the ERP is configured — and if so, which fields transition to locked? | Mohan | TBD | Open |
| 2 | When an entity is set to "Archived" status, should it be hidden from all downstream pickers (e.g., invoice entity selector, payment run scoping) or remain selectable with a visual warning? | Mohan | TBD | Open |
| 3 | Should the Additional VAT Registrations table support editing an existing registration, or only add and remove? | Mohan | TBD | Open |
| 4 | Should AP Contacts be shared with the Supplier contact model, or are entity-level contacts a completely separate dataset? | Mohan | TBD | Open |
| 5 | Is there a defined limit on the number of Outgoing Payment Accounts per entity? Should a default account be enforced (i.e., block saving if no default is set)? | Mohan | TBD | Open |
| 6 | Should changes to ERP-owned fields (e.g., payment terms, outgoing accounts) trigger an ERP write-back, or are they always read-only in Alevate? | Mohan | TBD | Open |

---

## Section 3 — Business Scenario

**Current state:** AP teams operating across multiple ERPs and legal entities have no unified view of their company structure. Payment terms, outgoing bank accounts, VAT registrations, and hierarchy relationships are siloed in individual ERP instances. When the AP team needs to confirm which outgoing account a specific entity uses for EUR payments, they must log into the relevant ERP directly. When a new subsidiary is onboarded, AP depends on IT to configure it in each ERP before AP processing can begin.

**Who the users are:** The primary user is the AP System Administrator, who maintains the entity registry during onboarding and ongoing operations. AP Managers and Finance Controllers reference entity records to validate payment configuration and tax compliance. AP Specialists and Clerks are indirect consumers — entity configuration drives the invoice processing rules they operate under.

**Trigger:** An administrator opens Entity Management to: review all entities after an ERP sync, configure a new entity that is not yet in the ERP, investigate a payment or tax configuration issue, or verify a subsidiary's hierarchy position before a compliance review.

**End state:** The administrator sees all entities in a single filterable table — with ERP, country, currency, status, and parent entity visible at a glance. Clicking any entity opens a detail page with four tabs covering legal identity, tax compliance, financial configuration, and a full audit timeline. ERP-owned fields are clearly locked. Manually managed fields (contacts, notes, additional VAT registrations) are editable inline. Every change — ERP sync or manual — is recorded automatically in the Activity log.

---

## Section 4 — Key Requirements / Flows

---

### Flow 1 — Entity List View and Filtering

**Requirement:** Users can view all entities in a filterable table and navigate to any entity's detail page. Filters for ERP system and Status compose with free-text search.

**Flow Steps:**

1. Administrator navigates to Master Data → Entities from the sidebar.
2. The page loads with the full entity table visible. The subtitle shows the total entity count (e.g., "10 entities"). The last sync timestamp is shown in the header row next to the "Sync Now" button.
3. The table displays columns: Entity Code (with inline copy button), Entity Name, ERP (coloured badge), Country (flag + name), Currency (monospace), Parent Entity (linked code + name, or "Standalone" in italic), Status (colour-coded pill: Active = green, Inactive = grey, Blocked = red, Archived = warm taupe), Actions (⋯ menu).
4. Administrator types "UK" in the search bar — results filter in real time to show only entities with "UK" in their code or name.
5. Administrator opens the ERP filter and selects "SAP" — the table shows only SAP entities. The search and ERP filter are active simultaneously.
6. Administrator opens the Status filter and selects "Archived" — only archived entities are shown (archived entities are excluded from "All Statuses").
7. Administrator clicks ⋯ on an entity row — the action menu shows: View Details, Copy Entity Code, View Invoices, View Purchase Orders.
8. Administrator clicks the entity row (or "View Details") — navigates to the Entity Detail page for that entity.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/master-data/entities

---

### Flow 2 — Manual Entity Creation (Add Entity)

**Requirement:** Users can create entities that are not sourced from an ERP using the Add Entity dialog. Manually created entities display a "Manual" badge in the list.

**Flow Steps:**

1. Administrator clicks "Add Entity" — the Add Entity dialog opens.
2. The dialog is organised into six collapsible sections: Basic Information, ERP / Source, Payment Configuration, Location, Tax & Registration, Hierarchy.
3. Administrator fills in the required fields: Entity Code and Entity Name.
4. **Basic Information:** Entity Code (unique identifier), Status (Active / Inactive / Blocked / Archived), Entity Name, Legal Name, Trading Name.
5. **ERP / Source:** ERP System (SAP / Oracle / NetSuite / D365 / Business Central). Determines the ERP badge shown in the list.
6. **Payment Configuration:** Supported Payment Terms (checkboxes — e.g., NET15, NET30, NET45, 2/10 NET30, Immediate), Default Payment Terms (single select from supported terms), Supported Payment Methods (checkboxes — e.g., ACH, Wire, SEPA, Check), Default Outgoing Payment Account (text input for account name).
7. **Location:** Country (select), Local Currency (auto-populated from country, editable), Street Address, City, Postal Code, Region/State, District.
8. **Tax & Registration:** Industry (text), Company Registration Number (text), Tax ID Type (text — e.g., EIN, VAT, CNPJ), Tax ID (text), VAT Registration Number (text).
9. **Hierarchy:** Parent Entity Code (select from existing entities). Optional — leave blank for standalone entities.
10. Administrator clicks "Add Entity" — the dialog closes, the new entity appears in the table with a "Manual" badge in the Entity Name column.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/master-data/entities

---

### Flow 3 — Entity Detail: Overview Tab

**Requirement:** The Overview tab presents the entity's full legal identity, registered address, spend KPIs, entity hierarchy, AP contacts, and internal notes in a single scrollable view.

**Flow Steps:**

1. Administrator clicks an entity — the detail page loads with the Overview tab active by default.
2. The header card shows: entity logo (uploadable), Entity Name + Code (copy button), ERP badge, country flag, currency, status pill, and last synced timestamp.
3. ERP-owned fields display a lock icon and are read-only. Manually entered fields are editable.
4. **Legal & Registration section:** Legal Name, Trading Name, Company Registration Number, Industry.
5. **Registered Address section:** Street, District, City, Postal Code, Region, Country. An "Open in Maps" link opens Google Maps for the address.
6. **Spend KPIs:** Invoices YTD, Spend YTD (formatted as $X.XM / $XXXK), Open POs (count) with Open PO Value. Each KPI is clickable — navigates to the Invoices or Purchase Orders list pre-filtered to this entity.
7. **Entity Hierarchy card:** Shows Parent Entity as a clickable link (navigates to that entity's detail page). Shows Child Entities as individual clickable links. Displays "Standalone" in italic when no parent exists.
8. **AP Contacts section:** Lists each contact with Name, Role, Email, Phone. "Add Contact" opens an inline form. Edit and Remove actions available per contact.
9. **Internal Notes section:** Text notes with author name and timestamp. "Add Note" appends a new note attributed to the logged-in user.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/master-data/entities

---

### Flow 4 — Entity Detail: Tax & Compliance Tab

**Requirement:** The Tax & Compliance tab shows the entity's primary tax identifiers and a table of additional VAT registrations. Sensitive values are masked by default with a reveal toggle.

**Flow Steps:**

1. Administrator opens the Tax & Compliance tab.
2. **Tax Identification section:** Tax ID Type (e.g., EIN, Steuernummer, CNPJ), Tax ID (masked — click eye to reveal), VAT Registration Number (masked — click eye to reveal). Lock icon on ERP-sourced fields.
3. **Additional VAT Registrations table:** Columns — Country (flag + name), VAT Number (masked / reveal toggle), Source (ERP or Alevate badge), Status (Active / Inactive pill).
4. Administrator clicks "Add VAT Registration" — a form appears for Country (required) and VAT Number (required). Source defaults to "Alevate." Status defaults to "Active."
5. After saving, the new registration appears in the table.
6. Administrator clicks the remove icon on an existing registration — a confirmation prompt appears. Confirming removes the row.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/master-data/entities

---

### Flow 5 — Entity Detail: Financials Tab

**Requirement:** The Financials tab shows the entity's payment configuration and all outgoing payment accounts. Account numbers are masked by default.

**Flow Steps:**

1. Administrator opens the Financials tab.
2. **Payment Configuration section:** Default Payment Terms (e.g., "NET30 — Net 30 Days"), Supported Payment Terms (displayed as read-only badges), Supported Payment Methods (displayed as read-only badges), Default Outgoing Payment Account (account name string).
3. **Outgoing Payment Accounts table:** Columns — Account Name, Bank Name, Currency, Account Number (masked / reveal toggle), Supported Payment Methods (comma-separated or badges), Default (checkmark for the default account), Status (Active / Inactive), Source (ERP / Manual), Last Synced.
4. ERP-sourced accounts display a lock icon. The account number is masked as `****XXXX` by default.
5. Administrator clicks the eye toggle on an account number — the masked value reveals. Clicking again re-masks it.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/master-data/entities

---

### Flow 6 — Entity Detail: Activity Tab

**Requirement:** The Activity tab provides an immutable, filterable audit timeline of all events for the entity — including ERP syncs, tax field reveals, internal notes, and contact changes.

**Flow Steps:**

1. Administrator opens the Activity tab.
2. The timeline renders events in reverse-chronological order (newest first). Each event shows: event type icon, event title, detail text, and timestamp.
3. Event types: Sync (ERP sync events, fields updated), Tax Reveal (user revealed a sensitive field), Note (internal note added), Contact (contact added, edited, or removed).
4. Administrator applies a time-range filter ("Last 7 Days") — only events within that window are shown.
5. Administrator applies a type filter ("Sync") — only sync events are shown. Both filters compose.
6. Events cannot be edited or deleted.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/master-data/entities

---

## Section 5 — Acceptance Criteria

### Entity List

- [ ] Entity list renders all entities with all required columns. Entity Code column includes an inline copy-to-clipboard button.
- [ ] "Manual" badge appears in the Entity Name column for manually created entities and is absent on ERP-synced entities.
- [ ] Free-text search filters results in real time by Entity Code or Entity Name, case-insensitive. Empty search restores the full list.
- [ ] ERP filter and Status filter compose — applying both simultaneously returns only entities matching both criteria.
- [ ] Selecting "Archived" from the Status filter shows only archived entities. "All Statuses" does not include archived entities.
- [ ] Status pills use the correct colours: Active = green, Inactive = grey, Blocked = red, Archived = warm taupe.
- [ ] "Export" downloads a CSV of all currently visible entities, respecting active search and filter state.
- [ ] Row action menu contains exactly four items: View Details, Copy Entity Code, View Invoices, View Purchase Orders. Clicking the row or "View Details" navigates to the entity detail page.

### Add Entity Dialog

- [ ] Submitting without Entity Code or Entity Name shows a validation error on the missing field. "Add Entity" submit button is disabled until both are present.
- [ ] After successful creation, the entity appears in the list with a "Manual" badge and the status selected during creation.
- [ ] Parent Entity selector shows the list of all existing entities. Setting a parent causes the Parent Entity column to display the parent's code and name as a link.
- [ ] Supported Payment Terms checkboxes correctly populate the Default Payment Terms dropdown — only selected supported terms appear as options for the default.

### Entity Detail — Header

- [ ] Entity logo upload accepts image files. After upload, the logo renders in the header card. "Remove" restores the initial avatar.
- [ ] ERP-owned fields display a lock icon and are non-interactive. Fields not sourced from an ERP do not display a lock icon.
- [ ] Entity Code "copy" button copies the code to clipboard and shows a brief confirmation state.

### Overview Tab

- [ ] Entity Hierarchy card shows the parent entity as a clickable link. Clicking navigates to the parent entity's detail page. Child entities are each shown as individual clickable links.
- [ ] "Standalone" text in italic is displayed when the entity has no parent.
- [ ] Spend KPI cards (Invoices YTD, Spend YTD, Open POs) are clickable. Clicking Invoices YTD navigates to the Invoices list filtered to this entity. Clicking Open POs navigates to Purchase Orders filtered to this entity.
- [ ] Adding an AP Contact opens an inline form with Name, Role, Email, Phone fields. After save, the contact appears in the list. Edit pre-populates all fields. Remove shows a confirmation prompt before deleting.
- [ ] An internal note submitted shows immediately in the notes list with the correct author name and timestamp.
- [ ] "Open in Maps" link opens Google Maps for the entity's registered address in a new tab.

### Tax & Compliance Tab

- [ ] Tax ID and VAT Registration Number are masked on initial load. The reveal toggle unmasks and re-masks the value.
- [ ] Additional VAT Registrations table renders Country (flag + name), VAT Number (masked), Source, and Status for each registration.
- [ ] Adding a VAT registration requires Country and VAT Number. After save, the entry appears in the table with Source = "Alevate" and Status = "Active."
- [ ] Removing a VAT registration shows a confirmation prompt. Confirming removes the row immediately.

### Financials Tab

- [ ] Payment Configuration section displays Default Payment Terms, Supported Payment Terms (as badges), Supported Payment Methods (as badges), and Default Outgoing Payment Account.
- [ ] Outgoing Payment Accounts table renders all accounts with correct columns. Account numbers are masked by default with a reveal toggle per row.
- [ ] The account with `isDefault: true` displays a checkmark in the Default column.

### Activity Tab

- [ ] Activity timeline renders all events newest-first. Each event shows type icon, title, detail, and timestamp.
- [ ] Time-range filter (7d / 30d / 90d / All) correctly limits visible events to the selected window.
- [ ] Type filter (All / Sync / Tax Reveal / Notes / Contacts) correctly limits visible events to the selected type. Both filters compose correctly.
- [ ] Activity entries are read-only — no edit or delete control is present.

---

## Section 6 — Out of Scope

- ERP field mapping and sync schedule configuration — managed in Settings → ERP Integration.
- Bulk entity import via spreadsheet upload.
- Entity merge or deduplication workflows.
- Direct write-back of ERP-owned fields from Alevate to the source ERP.
- Bank account management at the entity level — managed at the Supplier level via the Supplier Banking tab.
- Custom fields on entity records (not supported in this release).
- Entity-level user access permissions or role-based field visibility.

---

## Section 7 — UX Expectations & Interaction Notes

### Validation Rules

| Field / Action | Validation | Error Message |
|----------------|------------|---------------|
| Entity Code (Add Entity) | Required, unique | "Entity Code is required" |
| Entity Name (Add Entity) | Required | "Entity Name is required" |
| Add VAT Registration — Country | Required | "Country is required" |
| Add VAT Registration — VAT Number | Required | "VAT Number is required" |
| Add Contact — Name | Required | "Contact name is required" |
| Supported Payment Terms | At least one required to set a Default Payment Term | Default Payment Terms dropdown is disabled until at least one supported term is selected |

### Interaction Patterns

- The Status filter dropdown contains five options: All Statuses, Active, Inactive, Blocked, Archived. Archived entities are intentionally excluded from "All Statuses" — they require the explicit "Archived" filter selection to be visible.
- Clicking an entity row anywhere (except the copy button or action menu) navigates to the entity detail page.
- The copy button on Entity Code shows a brief "Copied" tooltip state for ~1.5 seconds, then resets.
- ERP badges use consistent brand colours: SAP = blue, Oracle = red, NetSuite = teal, D365 = green, Business Central = dark blue.
- Sensitive fields (Tax ID, VAT Number, bank account numbers) use a masked format of `****XXXX` by default. The eye icon reveals the full value. Revealing a Tax ID or VAT Registration Number is logged as a "Tax Reveal" event in the Activity tab.
- The "Sync Now" button enters a loading state during sync. The last synced timestamp in the header updates on completion.
- The Add Entity dialog's Default Payment Terms dropdown only shows terms that have been checked in Supported Payment Terms. If no supported terms are checked, the default dropdown is disabled.

### Edge Cases & Empty States

- If an entity has no child entities, the Entity Hierarchy card omits the "Child Entities" section entirely — it does not show an empty list.
- If an entity has no AP Contacts, the AP Contacts section shows an "Add Contact" button with helper text: "No contacts added yet."
- If an entity has no Additional VAT Registrations, the table is replaced with helper text: "No additional VAT registrations."
- If an entity has no Activity events, the Activity tab shows: "No activity recorded for this entity yet."
- If the entity list search returns no results, the table body shows: "No entities match your filters."

---

## Section 8 — Integration & Dependency Notes

| Dependency | Nature | Impact on Feature | Owner |
|------------|--------|-------------------|-------|
| ERP Sync Service | Entities are synced from SAP, Oracle, NetSuite, D365, Business Central via the ERP Integration layer | Entity data accuracy and ERP-owned field locking depend on the sync service being active and correctly mapping ERP fields to the entity model | Engineering |
| Invoice Processing Engine | Entity records drive company code assignment on invoices, which determines ERP routing and posting configuration | Incorrect or missing entity configuration may cause invoice processing failures | Engineering |
| Supplier Master | Supplier records reference entities via the Company Codes / Entity Assignments model | Entity codes must be consistent between the Entity Management module and Supplier entity assignment records | Engineering |
| Tax Reveal Audit | Revealing masked Tax ID or VAT fields must be logged in the Activity tab | Requires an event-logging mechanism triggered by the reveal action | Engineering |
| Google Maps | "Open in Maps" link constructs a Maps URL from the entity's registered address | Requires no API key — uses a standard Maps URL with address parameters | Engineering |

---

## Section 9 — Prototype Reference Log

| Version | Date | URL | What Changed | Approved by |
|---------|------|-----|-------------|-------------|
| v1.0 | May 22, 2026 | https://workspace.mohanrajasivaku.replit.app/master-data/entities | Initial prototype — Entity list with search, ERP filter, Status filter (including Archived), Add Entity dialog, Entity Detail with Overview / Tax & Compliance / Financials / Activity tabs, ERP-owned field locking, sensitive field masking, AP Contacts, Internal Notes, Additional VAT Registrations, Outgoing Payment Accounts table, Entity Hierarchy section, Spend KPI navigation, Activity audit timeline | Mohan |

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
