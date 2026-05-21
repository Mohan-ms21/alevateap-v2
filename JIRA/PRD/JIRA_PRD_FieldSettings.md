# PRD: Settings — Field Settings Page

---

## Document Header

| Field | Value |
|-------|-------|
| Feature Name | Field Settings |
| Epic Reference | AP2.0-EPIC-FieldSettings (JIRA/Epic/JIRA_EPIC_FieldSettings.md) |
| Prototype Reference | https://workspace.mohanrajasivaku.replit.app/settings/fields |
| PRD Version | v1.3 |
| Author | Product Owner |
| Approved by | Mohan |
| Status | Production |
| Date | May 21, 2026 |
| Engineering Counterpart | Kaushal |

---

## Section 1 — Feature Overview

Field Settings is the data-model configuration hub for the Alevate AP platform. It is used by AP Administrators to control which invoice fields are active, required, and visible — across 33 system Header fields, 26 system Line Item fields, 15 system Tax fields, 7 system Other Charges fields, and any number of organisation-created custom fields. Administrators can scope all configurations to a specific legal entity or the Global Default, allowing multi-entity organisations to maintain different field configurations per company code. It solves the problem of every customer having a different set of required invoice data points by giving administrators a self-service screen to adapt the invoice data model to their operational, tax, and ERP requirements without code changes, professional services, or IT involvement. Every change is tracked in a pending-changes snapshot, requires a reason for high-impact changes, and is written to an immutable Audit Trail on save.

---

## Section 2 — Open Questions

| # | Question | Owner | Target Date | Status |
|---|----------|-------|-------------|--------|
| 1 | Should field-level configuration changes at entity level inherit changes made later at global level, or does an entity-level setting permanently override the global after it is set once? | Mohan | TBD | Open |
| 2 | When a custom field is deleted that is referenced in active Business Rules, should the system block deletion and list the dependent rules, or allow deletion with a warning? | Mohan | TBD | Open |
| 3 | Should custom field reordering (drag-and-drop) be persisted per entity scope, or is order always global? | Mohan | TBD | Open |
| 4 | Is there a maximum number of custom fields allowed per entity? If so, should this be configurable per licence tier? | Mohan | TBD | Open |
| 5 | Should the Tax Fields tab support custom field creation in a future release? If yes, which Tax sub-sections should custom fields be allowed under? | Mohan | TBD | Open |
| 6 | For the Audit Trail on Field Settings: should reasons supplied for high-impact changes be visible in the Audit Trail entry, or are they stored separately for compliance review only? | Mohan | TBD | Open |
| 7 | Should Conditionally Required fields that are downgraded to Optional at startup (due to missing system conditions) generate an Audit Trail entry automatically, or is the amber alert sufficient? | Mohan | TBD | Open |
| 8 | Should Other Charges Fields be configurable per entity scope (i.e., can one company code require Tax Code while another leaves it optional), or is the Other Charges tab global-only? | Mohan | TBD | Open |
| 9 | Should the Charge Type field (oc1) allow administrators to add custom charge type values beyond the 8 system defaults (Shipping, Freight, Handling, Packaging, Fuel Surcharge, Environmental Fee, Miscellaneous, Discount), or is the list fixed? | Mohan | TBD | Open |

---

## Section 3 — Business Scenario

**Current state:** AP field configuration in most enterprise environments is static — fields shown on the invoice screen, their required/optional status, and their visibility to approvers are hardcoded into the platform. Any organisation-specific field — such as a Route Code for a hospital network, a Project Code for a professional services firm, or a Buyer Tax Registration Number for a VAT-reporting entity — requires a development engagement. When a compliance requirement changes (e.g., a new mandatory tax registration field due to a regulatory update), the AP team has no self-service path to enforce it.

**Who the users are:** The primary user is the AP System Administrator, who performs initial field configuration during onboarding and maintains it over time. Secondary users include the AP Manager and Controller, who may request field changes. AP Specialists and AP Clerks are the end-consumers of the field configuration — they see the fields on the Invoice Detail screen. Approvers see only the fields configured as visible in Approver View.

**Trigger:** An administrator navigates to Settings → Field Settings to configure the invoice data model for a new entity, respond to a compliance requirement, extend the data model with a custom field for a new reporting need, or investigate why a field is not appearing on invoices.

**End state:** The administrator opens one page, selects the appropriate entity scope, and configures all system and custom fields across the Header, Line Item, Tax, Other Charges Fields, and Custom Fields tabs. For each eligible field, they can control whether it is always required, conditionally required (for fields with a system-defined trigger condition), or optional. Visibility is controlled independently for Invoice Detail and Approver View. For custom fields, the administrator can define the field type, validation, description, and which Business Rule categories may reference the field. Every high-impact change requires a written reason before saving. All saved changes are written to an immutable Audit Trail, giving the organisation a complete compliance record of who changed what and why.

---

## Section 4 — Key Requirements / Flows

---

### Flow 1 — Page Layout and Entity Scope Selection

**Requirement:** Users can scope all field configurations to a specific legal entity or the Global Default. Switching entity scope or tabs while unsaved changes exist triggers a navigation guard dialog.

**Flow Steps:**

1. Administrator navigates to Settings → Field Settings via the main sidebar.
2. Page loads with "Global (Default)" pre-selected in the entity scope dropdown in the page header.
3. A persistent blue informational banner appears above the tabs: "Advanced field validation and missing-field outcomes are managed in Business Rules → Data Quality. Field Settings controls visibility and basic requirement only."
4. Five tabs are visible: Header Fields (33), Line Item Fields (26), Tax Fields (15), Other Charges Fields (7), Custom Fields.
5. Administrator clicks the entity scope dropdown and selects "2000 – Europe Operations."
6. The scope label updates to reflect the selected entity. All tab content reloads scoped to that entity's configuration.
7. Administrator makes a change (e.g., changes a field's requirement).
8. The unsaved-changes banner appears below the header with "Review Changes," "Save Changes," and "Discard Changes."
9. Administrator clicks the "Line Item Fields" tab — the navigation guard dialog appears: "Unsaved Changes — You have unsaved changes. What would you like to do?"
10. Three options: Keep Editing, Discard Changes, Save & Continue. Selecting "Discard Changes" resets all changes and navigates to the Line Item Fields tab.

**Prototype Reference:**
- Version: v1.0 — commit 92ec6e7b
- URL: https://workspace.mohanrajasivaku.replit.app/settings/fields

---

### Flow 2 — Header Fields Configuration

**Requirement:** Administrators can view all 33 system header fields and configure Requirement and Visibility for eligible fields. Fields with system-defined conditional triggers expose the "Cond. Required" option.

**Flow Steps:**

1. Administrator is on the Header Fields tab with Global (Default) scope selected.
2. The table displays all 33 header fields in rows. Each row shows: lock icon, Display Name, Field Name (monospace code chip), Type chip, Requirement control, Visibility checkboxes (Invoice Detail / Approver View), Max Length, Description (2-line with hover tooltip), and Actions.
3. System-required fields (Source, Document Type, Invoice Number, Supplier Name, etc.) display a locked "System Required" badge in the Requirement column — no dropdown is present.
4. Admin-editable fields without a system condition (e.g., Posting Date, Payment Terms, Contract Reference, IBAN, Express Invoice) display a Requirement dropdown with two options: "Always Required" and "Optional."
5. Admin-editable fields with a system condition (Credit Note Number, Credit Reason, PO Number, Route Code) display a Requirement dropdown with three options: "Always Required," "Cond. Required," and "Optional."
6. Administrator changes Credit Note Number from "Cond. Required" to "Always Required" — the row is highlighted amber and a "Modified" badge appears.
7. Administrator changes Posting Date's Invoice Detail visibility checkbox to unchecked — Approver View is automatically also unchecked and disabled.
8. Administrator clicks the Display Name "IBAN" — the field detail dialog opens showing all properties including the amber shield-alert sensitive indicator.
9. Administrator clicks "Save Changes" — because Requirement and Invoice Detail visibility changes are high-impact, the Review Changes modal opens. The Reason field is mandatory.

**Prototype Reference:**
- Version: v1.0 — commit 92ec6e7b
- URL: https://workspace.mohanrajasivaku.replit.app/settings/fields

---

### Flow 3 — Line Item Fields Configuration

**Requirement:** Administrators can view all 26 system line item fields and configure Requirement and Visibility for eligible fields. Coding fields (GL Account, Cost Center, WBS) and quantity-related fields (Quantity, Unit Price) have system-defined conditions.

**Flow Steps:**

1. Administrator opens the Line Item Fields tab.
2. All 26 line fields are displayed. The first row, Line Number, has a fully locked row — lock icon, system-generated type, System Required badge, visibility fixed, no actions.
3. Administrator opens the Requirement dropdown for "Quantity" — three options appear: Always Required, Cond. Required, Optional. The current value is "Cond. Required."
4. Administrator clicks "Quantity" Display Name — the field detail dialog opens showing the condition: "Required for goods/material line types" with "Condition Source: System-defined."
5. Administrator opens the Requirement dropdown for "UOM" — only Always Required and Optional appear (no system condition).
6. Administrator changes GL Account from "Cond. Required" to "Always Required" — the row is highlighted amber.
7. Administrator toggles the Approver View checkbox for Cost Center to checked — the Invoice Detail checkbox is already checked so this is permitted.

**Prototype Reference:**
- Version: v1.0 — commit 92ec6e7b
- URL: https://workspace.mohanrajasivaku.replit.app/settings/fields

---

### Flow 4 — Tax Fields Configuration

**Requirement:** Administrators can view all 15 system tax fields and configure Requirement and Visibility. Five tax fields have system-defined conditions that gate the Cond. Required option.

**Flow Steps:**

1. Administrator opens the Tax Fields tab.
2. All 15 tax fields are displayed. The tab shows no "Add Tax Field" button — custom tax fields are out of scope for this release.
3. Administrator opens the Requirement dropdown for "Tax Code" — three options appear: Always Required, Cond. Required, Optional. The current value is "Cond. Required."
4. Administrator clicks "Tax Code" Display Name — the detail dialog shows: "Required when tax is applicable. Condition Source: System-defined."
5. Administrator opens "Tax Jurisdiction" — Requirement dropdown shows three options. Clicking the Display Name shows: "Conditionally Required when ERP/tax configuration requires jurisdiction-level tax handling."
6. Administrator opens "Reverse Charge" — Requirement dropdown shows three options. Detail dialog shows: "Conditionally Required when tax code or local tax configuration requires it."
7. Administrator changes "Supplier Tax Registration Number" — Requirement dropdown shows only Always Required and Optional (no system condition).
8. Administrator changes "WHT Amount" visibility — Invoice Detail unchecked; Approver View automatically unchecked.

**Prototype Reference:**
- Version: v1.0 — commit 92ec6e7b
- URL: https://workspace.mohanrajasivaku.replit.app/settings/fields

---

### Flow 5 — Custom Field Creation

**Requirement:** Administrators can create custom fields for any document section (Header, Line Item, Tax, or Other Charges) by specifying Display Name, Internal Field Name, Document Section, Applicable Document Types, and Field Type. Optional properties include Max Character Length, Decimal Places, Dropdown Options, Field Description, Requirement, Visibility, and Business Rule availability.

**Flow Steps:**

1. Administrator navigates to the Custom Fields tab and clicks "Add Custom Field."
2. The Add Custom Field dialog opens. The dialog header reads "Internal Field Name is locked after creation and cannot be changed."
3. Administrator enters Display Name (e.g., "Project Code") — Internal Field Name auto-generates in snake\_case (e.g., `project_code`) but remains editable.
4. Administrator selects Document Section from the dropdown: **Header**, **Line Item**, **Tax**, or **Other Charges**. This determines where the field appears on the invoice.
5. Administrator reviews Applicable Document Types — PO Invoice and Non-PO Invoice are pre-selected by default. Administrator selects or deselects checkboxes from the six document types: PO Invoice, Non-PO Invoice, Down Payment, Recurring Invoice, Credit Note, Debit Note. "Select All" and "Clear" shortcuts are available. At least one type must be selected.
6. Administrator selects Field Type from the dropdown: **Text**, **Long Text**, **Number**, **Amount**, **Date**, **Yes/No**, **Single Select**, **Multi-Select**.
   - For **Text**: a Max Character Length input appears (1–4,000; default 255).
   - For **Long Text**: a Max Character Length input appears (1–10,000; default 1,000).
   - For **Number**: a Decimal Places input appears (0–6; default 0). Helper text: "Numeric value without currency formatting."
   - For **Amount**: a Decimal Places input appears (0–6; default 2). Helper text: "Monetary value. Inherits the invoice currency."
   - For **Single Select** or **Multi-Select**: a Dropdown Options textarea appears. Administrator enters options one per line or comma-separated. Minimum 2 options required; maximum 100 options; maximum 100 characters per option.
7. Administrator enters a Field Description (tooltip text shown to AP Clerks on the invoice screen).
8. Administrator sets Requirement: **Optional** (default) or **Always Required**. When Always Required is selected, helper text reads: "Mandatory only for the selected applicable document types."
9. Administrator sets Visibility checkboxes: Invoice Detail (checked by default) and Approver View. Approver View is disabled if Invoice Detail is unchecked.
10. Administrator selects Available Rule Types by checking one or more categories: Data Quality, Matching, Coding & Allocation, Exception, Auto-Approval, Approval Routing. If none selected, the field will not appear in any Business Rule builder.
11. Administrator clicks "Add Field" — the field appears in the Custom Fields table with a "Custom" badge, the correct Object badge, and the selected document types in the Applies To column. The field is immediately available in the Invoice Detail screen and the selected Business Rule categories.

**Prototype Reference:**
- Version: v1.3 — commit current
- URL: https://workspace.mohanrajasivaku.replit.app/settings/fields

---

### Flow 6 — Custom Field Edit and Delete

**Requirement:** Administrators can edit all properties of a custom field except Field Type. Deletion is permanent and immediate.

**Flow Steps:**

1. Administrator is on the Custom Fields tab. The table shows all custom fields with a "Custom" badge, an Object column showing the document section, and an Applies To column showing selected document types.
2. Administrator clicks the pencil icon on a custom field row — the Edit Custom Field dialog opens with all current values pre-populated.
3. Field Type is shown as a read-only chip and Internal Field Name is shown as a read-only code chip — neither can be changed after creation.
4. Administrator modifies the Display Name, updates the Applicability section (changes Applicable Document Types checkboxes), updates Available Rule Types, and changes the Requirement (choices: Optional or Always Required — no Conditionally Required).
5. Administrator clicks "Save Changes" — the field row updates immediately, including the Applies To column if document types were changed.
6. Administrator clicks the trash icon on a different custom field — a confirmation prompt appears: "Delete this field? This cannot be undone. If this field is used in Business Rules, those conditions will become invalid."
7. Administrator confirms — the field is removed from the table immediately.

**Prototype Reference:**
- Version: v1.0 — commit 92ec6e7b
- URL: https://workspace.mohanrajasivaku.replit.app/settings/fields

---

### Flow 7 — High-Impact Change Detection and Review Changes Modal

**Requirement:** The system shall classify certain field setting changes as high-impact, require a written reason before saving, and display a grouped change summary in the Review Changes modal.

**Flow Steps:**

1. Administrator makes three changes: changes Posting Date from Optional to Always Required (high-impact — Requirement change), unchecks Invoice Detail visibility on Payment Terms (high-impact — Invoice Detail visibility), and changes IBAN Max Length from 34 to 50 (high-impact — Max Length).
2. The unsaved-changes banner appears. All three modified rows show amber highlight and a "Modified" badge.
3. Administrator clicks "Save Changes" — the Review Changes modal opens.
4. The modal lists all three pending changes grouped, each showing: field label, field name, setting changed, old value, new value, and a "High Impact" indicator.
5. A "Reason for changes" textarea is shown. "Confirm & Save" is disabled until text is entered.
6. Administrator types the reason: "Compliance requirement update for Q2 audit readiness."
7. Administrator clicks "Confirm & Save" — all changes are applied, saved, toast notification appears, Modified badges clear, and the unsaved-changes banner disappears.

**Prototype Reference:**
- Version: v1.0 — commit 92ec6e7b
- URL: https://workspace.mohanrajasivaku.replit.app/settings/fields

---

### Flow 9 — Other Charges Fields Configuration

**Requirement:** Administrators can view and configure all 7 system-defined header-level other charges fields. Charge Type and Amount are System Required and locked. The remaining 5 fields are admin-configurable for Requirement and Visibility.

**Flow Steps:**

1. Administrator opens the Other Charges Fields tab (between Tax Fields and Custom Fields in the tab bar).
2. The tab header displays: "Header-Level Other Charges Fields — Fields used to capture invoice-level charges such as shipping, handling, freight, duties, insurance, surcharges, and miscellaneous fees. Line-level charges are managed through Line Item Type."
3. All 7 fields are displayed in the standard field table: Charge Type, Description, Amount, Currency, Tax Code, GL Account, Cost Center.
4. Charge Type (oc1) and Amount (oc3) show a locked "System Required" badge — no Requirement dropdown is present and Visibility checkboxes are read-only.
5. Administrator opens the Requirement dropdown for "Tax Code" (oc5) — options available are "Always Required" and "Optional." No Cond. Required option (no system condition defined).
6. Administrator changes Tax Code from Optional to Always Required — the row highlights amber and a "Modified" badge appears.
7. Administrator toggles GL Account (oc6) Approver View to checked — this is permitted as Invoice Detail is already checked.
8. Administrator clicks "Save Changes" — the Review Changes modal opens. The Tax Code Requirement change and GL Account Approver View change are listed. The Approver View change for GL Account is low-impact; the Requirement change for Tax Code is high-impact, requiring a written reason.
9. Administrator enters the reason: "Clients with taxable freight require Tax Code on all other charges for ERP posting." Administrator clicks "Confirm & Save."
10. All changes are applied. New entries appear in the Audit Trail tab under the "Other Charges Fields" field group.
11. **Charge type values** available in CreateInvoice and InvoiceDetail charge rows: Shipping, Freight, Handling, Packaging, Fuel Surcharge, Environmental Fee, Miscellaneous, Discount.

**Prototype Reference:**
- Version: v1.2 — commit f6dd4f2e
- URL: https://workspace.mohanrajasivaku.replit.app/settings/fields

---

### Flow 8 — Audit Trail

**Requirement:** Every saved field configuration change generates an immutable audit log entry. The Audit Trail tab displays all entries in reverse-chronological order.

**Flow Steps:**

1. Administrator navigates to the Audit Trail section via the tab bar.
2. The Audit Trail table displays all historical field-settings changes, newest first.
3. Each entry shows: action icon (Updated = blue, Created = green, Deleted = red), field label, field name, setting changed, old value, new value, timestamp, and user.
4. For high-impact changes, the reason supplied in the Review Changes modal is shown in the entry.
5. After a save in any tab, new entries immediately appear at the top.
6. Entries are read-only — no editing or deletion is possible.

**Prototype Reference:**
- Version: v1.0 — commit 92ec6e7b
- URL: https://workspace.mohanrajasivaku.replit.app/settings/fields

---

## Section 5 — Acceptance Criteria

### Page Layout and Entity Scope

- [ ] Page loads with Global (Default) pre-selected. All 33 Header fields, 26 Line Item fields, 15 Tax fields, and 7 Other Charges fields load correctly across their five respective tabs.
- [ ] The blue "Business Rules → Data Quality" banner is visible above the tabs at all times and cannot be dismissed.
- [ ] Switching entity scope while unsaved changes exist triggers the navigation guard dialog with three options: Keep Editing, Discard Changes, Save & Continue.
- [ ] Switching tabs while unsaved changes exist triggers the same navigation guard dialog.

### Field Tables

- [ ] Every system field row displays a lock icon. No "System" badge appears in the Display Name column.
- [ ] Display Name column minimum width is 220px. Names such as "Supplier Tax Registration Number" and "Withholding Tax Applicable" wrap cleanly across two lines.
- [ ] Description column shows up to two lines; full text is accessible via hover tooltip and the field detail dialog.
- [ ] System-required fields (Source, Document Type, Invoice Number, Supplier Name, Supplier ID, Invoice Date, Currency, Total Gross Amount, Entity, ERP System, Processing Status, Line Number, Line Type) render a locked "System Required" badge with no dropdown trigger.
- [ ] The IBAN row displays an amber shield-alert icon in the Display Name cell.
- [ ] Fields with a conditionalNote display a blue helper line below their Display Name: "Condition managed by invoice type."

### Requirement Logic

- [ ] Editable fields without a conditionalNote (Posting Date, Payment Terms, Contract Reference, IBAN, Express Invoice, Buyer, Requester, etc.) show only "Always Required" and "Optional" in the Requirement dropdown. "Cond. Required" is absent.
- [ ] Editable fields with a conditionalNote (Credit Note Number, Credit Reason, PO Number, Quantity, Unit Price, GL Account, Tax Code, Tax Jurisdiction, Reverse Charge, Withholding Tax Type, Withholding Tax Code, Route Code) show "Always Required," "Cond. Required," and "Optional."
- [ ] Selecting "Cond. Required" from a dropdown updates the badge immediately.
- [ ] Opening the field detail dialog for a field currently set to "Cond. Required" shows the system condition text in a blue info box with "Condition Source: System-defined."

### Visibility Rules

- [ ] Unchecking "Invoice Detail" for any field automatically unchecks and disables "Approver View" for that field.
- [ ] Checking "Approver View" is only possible when "Invoice Detail" is checked.
- [ ] Fields with `canEditVisibility: false` render read-only checkboxes (Source, Document Type, Invoice Number, Supplier Name, Currency, Total Gross Amount, Line Number, Line Type, Description, Unit Price, Line Net Amount, Processing Status, Entity).

### Other Charges Fields Tab

- [ ] The Other Charges Fields tab is positioned between Tax Fields and Custom Fields in the tab bar and displays a badge count of 7.
- [ ] All 7 fields render in the standard field table: Charge Type, Description, Amount, Currency, Tax Code, GL Account, Cost Center.
- [ ] Charge Type (oc1) and Amount (oc3) show a locked "System Required" badge. No Requirement dropdown is present and Visibility checkboxes are read-only for these two fields.
- [ ] GL Account (oc6) and Cost Center (oc7) default to Approver View unchecked (hidden from approvers).
- [ ] Changing Requirement or Visibility for Description (oc2), Currency (oc4), Tax Code (oc5), GL Account (oc6), or Cost Center (oc7) generates a pending change visible in the Review Changes modal.
- [ ] The Other Charges tab has no "Add Custom Field" button.
- [ ] After saving an Other Charges field change, a new entry appears in the Audit Trail under the "Other Charges Fields" group filter.

### Custom Fields

- [ ] A single "Add Custom Field" button is present on the Custom Fields tab. The Tax Fields tab and Other Charges Fields tab have no add button.
- [ ] Creating a custom field without Display Name, Internal Field Name, or Applicable Document Types shows a validation error. The "Add Field" button remains disabled until all required fields are valid.
- [ ] Internal Field Name auto-generates in snake\_case from Display Name but is editable. Field Name accepts only lowercase letters, numbers, and underscores.
- [ ] Document Section dropdown offers: Header, Line Item, Tax, Other Charges.
- [ ] Applicable Document Types defaults to PO Invoice + Non-PO Invoice. At least one type must be selected — the form cannot be submitted with zero types selected.
- [ ] For Single Select and Multi-Select types, a Dropdown Options textarea appears. The field cannot be created without at least 2 options; maximum 100 options; maximum 100 characters per option.
- [ ] Field Type is read-only after creation (shown as a chip in the edit dialog — no dropdown). Internal Field Name is also read-only after creation (shown as a monospace code chip).
- [ ] The Edit Custom Field dialog includes an Applicability section with Applicable Document Types checkboxes. The Requirement dropdown in the edit dialog shows only Optional and Always Required (no Conditionally Required for custom fields).
- [ ] The Custom Fields table Applies To column shows "All document types" when all six types are selected, or a comma-separated list otherwise (full list visible via hover tooltip).
- [ ] The "Available in Rule Types" multi-selector correctly restricts the field's appearance in Business Rules to the selected categories.
- [ ] Deleting a custom field removes it immediately. A confirmation prompt appears before deletion.

### High-Impact Change Detection and Save

- [ ] Changing Requirement, Invoice Detail visibility, or Max Length for any field marks it as high-impact (amber row highlight + "Modified" badge).
- [ ] Changing Approver View visibility for fields in the PAYMENT_TAX_FIELDS set (IBAN, Tax Amount, Total Gross Amount, Total Net Amount, Payment Method, Payment Terms, Tax Code, Supplier Tax Registration Number, Buyer Tax Registration Number, Withholding Tax Code, WHT Amount) marks it as high-impact.
- [ ] The Review Changes modal requires a non-empty reason when any high-impact change is pending. "Confirm & Save" is disabled until text is entered.
- [ ] The Review Changes modal shows old value and new value for each pending change.
- [ ] After a successful save, all "Modified" badges clear, the unsaved-changes banner disappears, and a toast notification confirms the save.
- [ ] "Discard Changes" resets all unsaved changes and clears all "Modified" badges.

### Audit Trail

- [ ] After saving any field configuration change, an entry appears in the Audit Trail tab with the correct field, setting, old value, new value, and timestamp.
- [ ] High-impact change entries include the reason text supplied in the Review Changes modal.
- [ ] Audit entries are in reverse-chronological order and are read-only.

---

## Section 6 — Out of Scope

The following are explicitly out of scope for this feature:

- ERP field mapping configuration — managed in Settings → ERP Integration.
- Export / Import of field configurations (bulk CSV import/export of field settings).
- Bulk field reordering for system fields — system field order is fixed.
- AI extractability toggle for system fields — system-set; configurable only for custom fields via the creation dialog.
- Custom field creation buttons on the Tax tab or Other Charges tab — these tabs have no add button. Custom fields with Document Section = Tax or Other Charges can be created from the Custom Fields tab.
- Field-level access control (role-based visibility of fields beyond the Invoice Detail / Approver View toggles).
- Conditional visibility rules driven by other field values at the UI level (e.g., only show Field B when Field A = X) — managed in Business Rules.

---

## Section 7 — UX Expectations & Interaction Notes

### Validation Rules

| Field / Action | Validation | Error / Behaviour |
|----------------|------------|-------------------|
| Custom field Display Name | Required, max 100 characters | "Display Name is required" |
| Custom field Internal Field Name | Required, snake\_case only (lowercase, numbers, underscores) | "Field Name is required" / "Only lowercase letters, numbers, and underscores allowed" |
| Custom field Applicable Document Types | Required; at least one document type must be selected | Inline error: "Select at least one document type." Add Field button remains disabled. |
| Custom field Dropdown Options | Required when type = Single Select or Multi-Select; minimum 2 options, maximum 100 options, maximum 100 characters per option | Options textarea appears; cannot create with fewer than 2 non-empty options or with duplicate options |
| Custom field Max Length | 1–4,000 for Text; 1–10,000 for Long Text | Input is clamped; values outside range are rejected |
| Review Changes — Reason | Required when any high-impact change is pending | "Confirm & Save" button is disabled; no inline error message — the disabled state communicates the requirement |
| Visibility — Approver View | Cannot be checked when Invoice Detail is unchecked | Approver View checkbox is automatically unchecked and disabled when Invoice Detail is unchecked |

### Interaction Patterns

- The "Modified" amber badge on a field row is additive — it remains visible for all modified fields until the user saves or discards.
- The lock icon in system field rows replaces the drag-handle that custom field rows use for reordering — system fields cannot be reordered.
- Clicking a field's Display Name (as a button) opens the field detail dialog in read-only mode — it is not an edit dialog for system fields.
- The Requirement dropdown trigger is styled as a badge-only select (no visible input border) — the badge itself is the trigger. This is intentional to keep the table compact.
- The TypeBadge (field type chip) is a solid muted chip with no border — it is display-only and not interactive.
- Field Name is shown in a monospace code chip (`font-mono`, `bg-muted`) — this visually communicates that it is a system identifier, not a human-readable label.
- The auto-convert amber alert (for fields downgraded from Conditionally Required to Optional at startup) appears above the table content and is dismissible. It lists only the field labels that were affected.

### Edge Cases & Empty States

- Custom Fields tab with no custom fields created shows an empty state illustration with a message and a single "Add Custom Field" button.
- If a field's stored Requirement is "Conditionally Required" but the field has no system condition (edge case from data migration), the system silently downgrades to Optional at startup and surfaces the amber auto-convert alert.
- Approver View unchecking cascade: if an administrator unchecks Invoice Detail, Approver View unchecks immediately — even if the field was previously forced visible in Approver View by a Business Rule. The Business Rule governs runtime behaviour; Field Settings governs the UI toggle state.
- Saving with zero changes pending: the Review Changes modal is bypassed. A toast appears: "No changes to save."
- Entity scope change when only partial configuration exists for the selected entity: fields that have no entity-level override inherit and display their global values with no visual distinction (entity-level inheritance indicators are a future enhancement).

---

## Section 8 — Integration & Dependency Notes

| Dependency | Nature | Impact on Feature | Owner |
|------------|--------|-------------------|-------|
| Business Rules Engine | Field availability in rule conditions and actions is controlled by the "Available Rule Types" property on custom fields | If a custom field has no Rule Types selected, it will not appear in any Business Rule builder — AP Administrators must configure this deliberately | Engineering |
| ERP Integration | Field Names (`snake_case`) are the identifiers used to map fields to ERP equivalents in the Integrations page | Field Name should not be changed after it has been referenced in an ERP mapping or active Business Rule | Engineering |
| Invoice Detail Screen | Visibility toggles (Invoice Detail, Approver View) directly control which fields render on the Invoice Detail page and Approver View page | Changes take effect immediately after save — no page reload required for the Invoice Detail screen | Engineering |
| Custom Field localStorage | Custom fields are persisted in `localStorage` per entity scope. A `storage` event is dispatched on change so consuming pages (Invoice Detail, Business Rules) reflect updates without a reload | Custom fields will not survive a browser cache clear — persistence via database is a planned future enhancement | Engineering |
| Global Settings — Posting & Tax Controls | The Posting Date field in Header Fields derives its value from the "Posting Date Source" setting in Global Settings. The helpText on the Posting Date field communicates this dependency | Field Settings does not control Posting Date logic — it only controls whether the field is visible and required | Product |

---

## Section 9 — Prototype Reference Log

| Version | Date | URL | What Changed | Approved by |
|---------|------|-----|--------------|-------------|
| v1.0 | May 7, 2026 | https://workspace.mohanrajasivaku.replit.app/settings/fields | Initial prototype — Header (33), Line (26), Tax (15) fields, Custom field CRUD, Conditional Requirement gating, High-Impact change detection, Review Changes modal, Audit Trail, Navigation guard, Business Rules helper banner | Mohan |
| v1.1 | May 10, 2026 | https://workspace.mohanrajasivaku.replit.app/settings/fields | Field type corrections on 13 system fields. Edit Custom Field dialog with read-only Field Type chip. Delete Custom Field confirmation with Business Rules dependency warning. | Mohan |
| v1.2 | May 15, 2026 | https://workspace.mohanrajasivaku.replit.app/settings/fields | Other Charges Fields tab (7 system fields: oc1–oc7). Audit Trail group filter updated to include "Other Charges Fields." CreateInvoice Other Charges replaced with dynamic table (Charge Type Select, Add/Remove rows, GL Account, Cost Center, Tax Code columns). InvoiceDetail Other Charges table updated with Charge Type Select dropdown and Tax Code column. | Mohan |
| v1.3 | May 21, 2026 | https://workspace.mohanrajasivaku.replit.app/settings/fields | Custom Fields tab overhaul: single "Add Custom Field" button replaces separate "Add Header Field" / "Add Line Item Field" buttons. "Field Object" renamed to "Document Section" (Header / Line Item / Tax / Other Charges). "Field Name / API Name" renamed to "Internal Field Name" in Add dialog (locked after creation). Applicable Document Types added as required field (default: PO Invoice + Non-PO Invoice); displayed in new "Applies To" column in Custom Fields table. Requirement for custom fields: Optional and Always Required only (Conditionally Required removed). Field type labels: Long Text (was Text Area), Amount (was Currency), Yes/No (was Boolean). Decimal Places control added for Number (0–6) and Amount (0–6). Dropdown Options minimum raised to 2. Edit Custom Field dialog gains Applicability section with document type checkboxes. | Mohan |

**Current Approved Version:** v1.3

---

## PRD Readiness Checklist

- [x] Feature Overview is clear and complete
- [ ] All Open Questions (Section 2) are either Resolved or have a named owner and target date
- [x] Business Scenario gives sufficient context for TSD authoring
- [x] All key flows are documented with step-by-step detail
- [x] Every flow has a versioned prototype screenshot
- [x] Acceptance Criteria are binary and testable
- [x] Out of Scope is explicitly defined
- [x] UX Expectations section captures validations and interaction patterns
- [x] Prototype Reference Log is current — latest approved version linked
- [ ] PRD is approved by Mohan
- [x] Epic in Jira is complete and linked to this PRD
- [x] PRD version updated to v1.3 (May 21, 2026) reflecting Custom Fields tab overhaul

> **Gate:** Items 2 and 10 are pending. PRD is in Draft status. Phase 2 does not begin until Mohan approves and all Open Questions are resolved or assigned.

---

## Appendix — Field Dictionary

### A. Invoice Header Fields (33 System Fields)

| # | ID | Display Name | Field Name | Type | Default Requirement | Can Edit Req. | Can Edit Visibility | Max Len | Sensitive | Lookup Source | Conditional Note |
|---|----|--------------|------------|------|---------------------|---------------|---------------------|---------|-----------|---------------|-----------------|
| 1 | h1 | Source | `source` | System | System Required | No | No | — | No | — | — |
| 2 | h2 | Document Type | `document_type` | Single Select | System Required | No | No | — | No | — | — |
| 3 | h3 | Invoice Number | `invoice_number` | Text | System Required | No | No | 50 | No | — | — |
| 4 | h4 | Credit Note Number | `credit_note_number` | Text | Cond. Required | Yes | Yes | 50 | No | — | Required when Document Type = Credit Note |
| 5 | h5 | Credit Reason | `credit_reason` | Text | Cond. Required | Yes | Yes | 255 | No | — | Required when Document Type = Credit Note |
| 6 | h6 | Supplier Name | `supplier_name` | Supplier Lookup | System Required | No | No | — | No | Supplier Master | — |
| 7 | h7 | Supplier ID | `supplier_id` | Supplier Lookup | System Required | No | Yes | — | No | Supplier Master | — |
| 8 | h8 | Invoice Date | `invoice_date` | Date | System Required | No | No | — | No | — | — |
| 9 | h9 | Received Date | `received_date` | System | Optional | No | Yes | — | No | — | — |
| 10 | h10 | Posting Date | `posting_date` | Date | Optional | Yes | Yes | — | No | — | — |
| 11 | h11 | Due Date | `due_date` | Date | Always Required | Yes | No | — | No | — | — |
| 12 | h12 | Currency | `currency` | Single Select | System Required | No | No | — | No | — | — |
| 13 | h13 | Total Net Amount | `total_net_amount` | Currency | Always Required | Yes | No | — | No | — | — |
| 14 | h14 | Tax Amount | `tax_amount` | Currency | Optional | Yes | Yes | — | No | — | — |
| 15 | h15 | Total Gross Amount | `total_gross_amount` | Currency | System Required | No | No | — | No | — | — |
| 16 | h16 | PO Number | `po_number` | PO Lookup | Cond. Required | Yes | Yes | — | No | Purchase Order | Required when Document Type = PO Invoice |
| 17 | h17 | Contract Reference | `contract_reference` | Text | Optional | Yes | Yes | 100 | No | — | — |
| 18 | h18 | Payment Terms | `payment_terms` | Lookup | Optional | Yes | Yes | — | No | Payment Terms Master | — |
| 19 | h19 | Payment Method | `payment_method` | Lookup | Optional | Yes | Yes | — | No | Payment Method Master | — |
| 20 | h20 | Current Assignee | `current_assignee` | User Lookup | Optional | No | Yes | — | No | User Directory | — |
| 21 | h21 | Supplier Tax Registration Number | `supplier_tax_registration_number` | Text | Optional | Yes | Yes | 50 | No | — | — |
| 22 | h22 | IBAN | `iban` | Text | Optional | Yes | Yes | 34 | **Yes** | — | — |
| 23 | h23 | Delivery Note | `delivery_note` | Text | Optional | Yes | Yes | 50 | No | — | — |
| 24 | h24 | ERP Document Number | `erp_document_number` | System | Optional | No | Yes | 50 | No | — | — |
| 25 | h25 | Entity | `entity` | Lookup | System Required | No | No | — | No | Entity Master | — |
| 26 | h26 | ERP System | `erp_system` | System | System Required | No | Yes | — | No | — | — |
| 27 | h27 | Buyer | `buyer` | User Lookup | Optional | Yes | Yes | — | No | User Directory | — |
| 28 | h28 | Requester | `requester` | User Lookup | Optional | Yes | Yes | — | No | User Directory | — |
| 29 | h29 | Payment Block | `payment_block` | System | Optional | No | Yes | — | No | — | — |
| 30 | h30 | Exception Status | `exception_status` | System | Optional | No | Yes | — | No | — | — |
| 31 | h31 | Processing Status | `processing_status` | System | System Required | No | No | — | No | — | — |
| 32 | h32 | Route Code | `route_code` | Lookup | Optional | Yes | Yes | 50 | No | Route Code Master | Conditionally Required when route-based invoice workflows are enabled |
| 33 | h33 | Express Invoice | `express_invoice` | Boolean | Optional | Yes | Yes | — | No | — | — |

#### Header Field Descriptions

| Display Name | Description |
|--------------|-------------|
| Source | Invoice ingestion source: Email, Supplier Portal, EDI, E-Invoice, Manual, Scanned. System-populated on ingestion. |
| Document Type | PO Invoice, Non-PO Invoice, Down Payment, Recurring Invoice, Credit Note, Debit Note. Drives conditional field requirements. |
| Invoice Number | Unique invoice identifier from the supplier. |
| Credit Note Number | Credit note reference number. Shown and required only when Document Type = Credit Note. |
| Credit Reason | Reason for credit note issuance. Shown and required only when Document Type = Credit Note. |
| Supplier Name | Vendor/supplier registered in the system. Populated via Supplier Master lookup. |
| Supplier ID | ERP supplier/vendor identifier. Auto-matched from Supplier Name lookup. |
| Invoice Date | Date printed on the invoice document. Used for aging and payment terms calculation. |
| Received Date | System-stamped date when invoice was received into Alevate AP. Not editable. |
| Posting Date | Date used for ERP posting. Derived from the Posting Date Source setting in Global Settings → Posting & Tax Controls. |
| Due Date | Payment due date derived from invoice date and payment terms. |
| Currency | ISO 4217 currency code for the invoice. |
| Total Net Amount | Invoice amount before tax. |
| Tax Amount | Total tax amount on the invoice. |
| Total Gross Amount | Invoice total including tax (Net + Tax). |
| PO Number | Header-level Purchase Order reference. Required for PO Invoices; optional for Non-PO. |
| Contract Reference | Associated contract number for contract-based invoices. |
| Payment Terms | Payment terms derived from supplier master or PO (e.g., Net 30, 2/10 Net 30). |
| Payment Method | Preferred payment method for disbursement: ACH, Wire, Check, SEPA, etc. |
| Current Assignee | User currently assigned to process this invoice in the AP queue. Maintained by the workflow engine. |
| Supplier Tax Registration Number | Supplier VAT/GST/TIN/EIN/local tax registration number for tax compliance. |
| IBAN | International Bank Account Number. Masked by default unless the user has reveal permission (Sensitive field). |
| Delivery Note | Delivery note reference number for goods-receipt reconciliation. |
| ERP Document Number | ERP document number returned after successful posting. Written by the ERP posting layer. Not manually editable. |
| Entity | Legal entity / company code for invoice processing. Determines posting rules and approver routing. |
| ERP System | Connected ERP system for this invoice (e.g., SAP S/4HANA, Oracle Fusion). System-set. |
| Buyer | Buyer associated with the PO or procurement request. |
| Requester | Requester who initiated the purchase or service order. |
| Payment Block | Indicates whether invoice or supplier is blocked for payment/posting. System-populated. |
| Exception Status | Current exception state of the invoice (e.g., Price Variance, Missing GRN, Tax). System-populated. |
| Processing Status | Current processing stage: Received, AI Processing, Pending Review, In Approval, Posted, Rejected. System-populated. |
| Route Code | Internal routing code used to direct invoices to the correct AP queue, facility, department, approval path, or operational owner. Common in healthcare, public sector, retail, and shared services. Conditionally Required when route-based invoice workflows are enabled. |
| Express Invoice | Indicates that the invoice requires expedited handling due to urgency, discount risk, supplier escalation, late-payment risk, or business priority. When true, an Express badge appears on Invoice List and Invoice Detail. |

---

### B. Line Item Fields (26 System Fields)

| # | ID | Display Name | Field Name | Type | Default Requirement | Can Edit Req. | Can Edit Visibility | Max Len | Lookup Source | Conditional Note |
|---|----|--------------|------------|------|---------------------|---------------|---------------------|---------|---------------|-----------------|
| 1 | l1 | Line Number | `line_number` | System | System Required | No | No | — | — | — |
| 2 | l2 | Line Type | `line_type` | Single Select | System Required | No | No | — | — | — |
| 3 | l3 | Description | `description` | Text | Always Required | Yes | No | 500 | — | — |
| 4 | l4 | Quantity | `quantity` | Number | Cond. Required | Yes | Yes | — | — | Required for goods/material line types |
| 5 | l5 | UOM | `uom` | Lookup | Optional | Yes | Yes | — | Unit of Measure Master | — |
| 6 | l6 | Unit Price | `unit_price` | Currency | Cond. Required | Yes | No | — | — | Required when Quantity is populated |
| 7 | l7 | Line Net Amount | `line_net_amount` | Currency | Always Required | Yes | No | — | — | — |
| 8 | l8 | Line Tax Amount | `line_tax_amount` | Currency | Optional | Yes | Yes | — | — | — |
| 9 | l9 | Line Gross Amount | `line_gross_amount` | Currency | Optional | Yes | Yes | — | — | — |
| 10 | l10 | Tax Code | `tax_code` | Tax Code Lookup | Optional | Yes | Yes | — | Tax Code Master | — |
| 11 | l11 | GL Account | `gl_account` | GL Account Lookup | Cond. Required | Yes | Yes | — | GL Account Master | Required for non-PO/coded lines |
| 12 | l12 | Cost Center | `cost_center` | Cost Center Lookup | Optional | Yes | Yes | — | Cost Center Master | — |
| 13 | l13 | Profit Center | `profit_center` | Lookup | Optional | Yes | Yes | — | Profit Center Master | — |
| 14 | l14 | WBS / Project Code | `wbs_project_code` | WBS Lookup | Optional | Yes | Yes | — | WBS / Project Master | — |
| 15 | l15 | Internal Order | `internal_order` | Lookup | Optional | Yes | Yes | — | Internal Order Master | — |
| 16 | l16 | PO Number | `po_number` | PO Lookup | Optional | Yes | Yes | — | Purchase Order | — |
| 17 | l17 | PO Line Number | `po_line_number` | Number | Optional | Yes | Yes | — | — | — |
| 18 | l18 | Goods Receipt Number | `goods_receipt_number` | Text | Optional | Yes | Yes | 50 | — | — |
| 19 | l19 | Delivery Note | `delivery_note` | Text | Optional | Yes | Yes | 50 | — | — |
| 20 | l20 | Material Number | `material_number` | Lookup | Optional | Yes | Yes | 50 | Material Master | — |
| 21 | l21 | Supplier Part Number | `supplier_part_number` | Text | Optional | Yes | Yes | 50 | — | — |
| 22 | l22 | Match Status | `match_status` | System | Optional | No | Yes | — | — | — |
| 23 | l23 | Variance Type | `variance_type` | System | Optional | No | Yes | — | — | — |
| 24 | l24 | Variance Amount | `variance_amount` | Currency | Optional | No | Yes | — | — | — |
| 25 | l25 | Allocation Percentage | `allocation_percentage` | Number | Optional | Yes | Yes | — | — | — |
| 26 | l26 | Allocation Amount | `allocation_amount` | Currency | Optional | Yes | Yes | — | — | — |

#### Line Item Field Descriptions

| Display Name | Description |
|--------------|-------------|
| Line Number | Auto-assigned line sequence number. System-generated. |
| Line Type | Type of line item: Item, Service, Freight, Handling, Tax, Discount, Credit, Miscellaneous. Drives downstream processing and matching rules. |
| Description | Line item description from supplier invoice. |
| Quantity | Quantity of items or units. Required for goods/material line types. |
| UOM | Unit of measure (e.g., EA, KG, HR, BOX). Lookup from Unit of Measure Master. |
| Unit Price | Price per unit. Required when Quantity is populated. |
| Line Net Amount | Line total before tax. Typically derived as Quantity × Unit Price. |
| Line Tax Amount | Tax amount for this specific line. |
| Line Gross Amount | Line total including tax (Net + Tax). |
| Tax Code | Tax code for this line. Lookup from Tax Code Master. Fallback from Jurisdiction Tax Mappings in Global Settings. |
| GL Account | General Ledger account for cost allocation. Required for non-PO/coded lines. Populated via Business Rule (Coding & Allocation), manual input, or PO matching. |
| Cost Center | Cost center for expenditure allocation. |
| Profit Center | Profit center for revenue/cost reporting. |
| WBS / Project Code | Work Breakdown Structure element or project code for project-based invoices. |
| Internal Order | Internal order for cost object allocation (SAP-specific). |
| PO Number | Line-level Purchase Order reference for PO matching. |
| PO Line Number | Purchase Order line number for granular PO line matching. |
| Goods Receipt Number | GRN reference for 3-way match (PO → GRN → Invoice). |
| Delivery Note | Delivery note reference for this line. |
| Material Number | Material number for PO/material catalogue matching. |
| Supplier Part Number | Supplier's own part number for cross-reference and catalogue matching. |
| Match Status | PO/GRN/Contract matching result for this line: Matched, Partial, Unmatched, Not Applicable. System-populated. |
| Variance Type | Type of matching variance detected: Price, Quantity, Tax, etc. System-populated. |
| Variance Amount | Calculated variance between invoice and PO/GRN values. System-populated. |
| Allocation Percentage | Percentage allocation for split-coding scenarios. |
| Allocation Amount | Calculated allocation amount for split-coding scenarios. |

---

### D. Other Charges Fields (7 System Fields)

These fields define the properties of each header-level charge row on an invoice. A charge row represents an invoice-level fee (e.g., Shipping, Freight, Handling) that is distinct from line items. The 8 standard charge types are: **Shipping, Freight, Handling, Packaging, Fuel Surcharge, Environmental Fee, Miscellaneous, Discount**.

| # | ID | Display Name | Field Name | Type | Default Requirement | Can Edit Req. | Can Edit Visibility | Max Len | Lookup Source | Approver View Default |
|---|----|--------------|------------|------|---------------------|---------------|---------------------|---------|---------------|----------------------|
| 1 | oc1 | Charge Type | `other_charge_type` | Single Select | System Required | No | No | — | *(8 system values)* | Yes |
| 2 | oc2 | Description | `other_charge_description` | Text | Optional | Yes | Yes | 255 | — | Yes |
| 3 | oc3 | Amount | `other_charge_amount` | Number | System Required | No | No | — | — | Yes |
| 4 | oc4 | Currency | `other_charge_currency` | Single Select | Optional | Yes | Yes | — | Currency Master | Yes |
| 5 | oc5 | Tax Code | `other_charge_tax_code` | Single Select | Optional | Yes | Yes | — | Tax Code Master | Yes |
| 6 | oc6 | GL Account | `other_charge_gl_account` | Single Select | Optional | Yes | Yes | — | GL Account Master | **No** |
| 7 | oc7 | Cost Center | `other_charge_cost_center` | Single Select | Optional | Yes | Yes | — | Cost Center Master | **No** |

#### Other Charges Field Descriptions

| Display Name | Description |
|--------------|-------------|
| Charge Type | Classifies the invoice-level additional charge. System-defined values: Shipping, Freight, Handling, Packaging, Fuel Surcharge, Environmental Fee, Miscellaneous, Discount. System Required — cannot be made optional or hidden. |
| Description | Supplier-provided or user-entered description of the charge. Optional free text up to 255 characters. |
| Amount | Monetary value of the invoice-level charge. System Required — cannot be made optional or hidden. Included in invoice grand total calculation. |
| Currency | Currency of the other charge. Defaults from invoice currency when blank. Lookup from Currency Master. |
| Tax Code | Tax code applied to the header-level charge, if separately taxable. Lookup from Tax Code Master. Hidden from Approver View by default. |
| GL Account | GL account used to code the charge for ERP posting. Lookup from GL Account Master. Hidden from Approver View by default. |
| Cost Center | Cost center assigned to the header-level charge. Lookup from Cost Center Master. Hidden from Approver View by default. |

---

### C. Tax Fields (15 System Fields)

| # | ID | Display Name | Field Name | Type | Default Requirement | Can Edit Req. | Can Edit Visibility | Max Len | Lookup Source | Conditional Note |
|---|----|--------------|------------|------|---------------------|---------------|---------------------|---------|---------------|-----------------|
| 1 | t1 | Supplier Tax Registration Number | `supplier_tax_registration_number` | Text | Optional | Yes | Yes | 50 | — | — |
| 2 | t2 | Buyer Tax Registration Number | `buyer_tax_registration_number` | Text | Optional | Yes | Yes | 50 | — | — |
| 3 | t3 | Tax Country | `tax_country` | Lookup | Optional | Yes | Yes | — | Country Master | — |
| 4 | t4 | Tax Jurisdiction | `tax_jurisdiction` | Lookup | Optional | Yes | Yes | — | Jurisdiction Master | Conditionally Required when ERP/tax configuration requires jurisdiction-level tax handling |
| 5 | t5 | Tax Code | `tax_code` | Tax Code Lookup | Cond. Required | Yes | Yes | — | Tax Code Master | Required when tax is applicable |
| 6 | t6 | Tax Rate | `tax_rate` | Number | Optional | Yes | Yes | — | — | — |
| 7 | t7 | Tax Base Amount | `tax_base_amount` | Currency | Optional | Yes | Yes | — | — | — |
| 8 | t8 | Tax Amount | `tax_amount` | Currency | Optional | Yes | Yes | — | — | — |
| 9 | t9 | Tax Determination Date | `tax_determination_date` | Date | Optional | Yes | Yes | — | — | — |
| 10 | t10 | Reverse Charge | `reverse_charge` | Boolean | Optional | Yes | Yes | — | — | Conditionally Required when tax code or local tax configuration requires it |
| 11 | t11 | Withholding Tax Applicable | `withholding_tax_applicable` | Boolean | Optional | Yes | Yes | — | — | — |
| 12 | t12 | Withholding Tax Type | `withholding_tax_type` | Lookup | Cond. Required | Yes | Yes | — | WHT Type Master | Required when Withholding Tax Applicable = Yes |
| 13 | t13 | Withholding Tax Code | `withholding_tax_code` | Lookup | Cond. Required | Yes | Yes | — | WHT Code Master | Required when Withholding Tax Applicable = Yes |
| 14 | t14 | WHT Base Amount | `withholding_tax_base_amount` | Currency | Optional | Yes | Yes | — | — | — |
| 15 | t15 | WHT Amount | `withholding_tax_amount` | Currency | Optional | Yes | Yes | — | — | — |

#### Tax Field Descriptions

| Display Name | Description |
|--------------|-------------|
| Supplier Tax Registration Number | Supplier VAT/GST/TIN/EIN/local tax registration number for tax compliance reporting. |
| Buyer Tax Registration Number | Buyer company VAT/GST/TIN registration number. Required in many jurisdictions for B2B tax invoices. |
| Tax Country | Country whose tax regime applies to this invoice or tax line (e.g. US, DE, CA). Identifies the country tax regime; Tax Jurisdiction identifies the specific sub-national authority. |
| Tax Jurisdiction | Specific state, province, region, city, or local tax authority used for tax calculation or ERP posting (e.g. US-TX-Dallas, CA-ON). Conditionally Required when ERP/tax configuration requires jurisdiction-level tax handling. |
| Tax Code | Invoice-level tax code. Required when tax is applicable. Lookup from Tax Code Master. |
| Tax Rate | Tax rate percentage applied to the taxable base (e.g., 20.00 for 20% VAT). |
| Tax Base Amount | Taxable base amount before tax is applied. |
| Tax Amount | Total tax amount at invoice level. |
| Tax Determination Date | Date used for tax rate lookup and jurisdiction determination. May differ from Invoice Date in some tax regimes. |
| Reverse Charge | Indicates that the buyer self-accounts for tax instead of the supplier charging tax (Values: Yes / No, default: No). Common in VAT/GST regimes and cross-border B2B transactions. Conditionally Required when tax code or local tax configuration requires it. |
| Withholding Tax Applicable | Indicates whether withholding tax applies to this invoice (Yes / No). Drives conditional requirement of WHT Type and WHT Code. |
| Withholding Tax Type | WHT type code from ERP configuration. Required when Withholding Tax Applicable = Yes. |
| Withholding Tax Code | WHT code determining the deduction rate. Required when Withholding Tax Applicable = Yes. |
| WHT Base Amount | Amount subject to withholding tax deduction. |
| WHT Amount | Calculated withholding tax deduction amount. |

---

### E. Field Type Reference

| Type (UI Label) | Stored As | Description | Configurable Properties |
|-----------------|-----------|-------------|------------------------|
| Text | String | Free-text single-line input | Max Character Length (1–4,000, default 255) |
| Long Text | String | Multi-line free text | Max Character Length (1–10,000, default 1,000) |
| Number | Numeric | Whole or decimal number | Decimal Places (0–6, default 0). Helper: "Numeric value without currency formatting." |
| Amount | Decimal | Monetary value with invoice currency prefix | Decimal Places (0–6, default 2). Helper: "Monetary value. Inherits the invoice currency." |
| Date | ISO Date string | Date picker control | Not configurable at field level |
| Yes/No | Boolean | Yes / No toggle or checkbox | Not configurable |
| Single Select | String (enum) | Dropdown, one selection allowed | Dropdown Options (one per line or comma-separated; min 2, max 100 options, max 100 chars each) |
| Multi-Select | String array | Dropdown, multiple selections allowed | Dropdown Options (one per line or comma-separated; min 2, max 100 options, max 100 chars each) |
| Lookup | String (FK) | Dropdown populated from a master data source | Lookup Source is system-defined; not user-configurable |
| System | String | Read-only; populated by platform processes | Not configurable |

---

### F. ERP Field Mapping Reference

The Field Name (`snake_case`) is the internal system identifier used to map fields to ERP equivalents. ERP mappings are configured in Settings → ERP Integration, not in Field Settings.

| Alevate Field | Field Name | SAP Equivalent | Oracle Equivalent |
|---------------|------------|---------------|-------------------|
| Invoice Number | `invoice_number` | BELNR (Document Number) | Invoice Number |
| Invoice Date | `invoice_date` | BLDAT (Document Date) | Invoice Date |
| Posting Date | `posting_date` | BUDAT (Posting Date) | GL Date |
| Supplier ID | `supplier_id` | LIFNR (Vendor Number) | Supplier Number |
| PO Number (Header) | `po_number` | EBELN (PO Number) | PO Number |
| GL Account | `gl_account` | HKONT (G/L Account) | Code Combination |
| Cost Center | `cost_center` | KOSTL (Cost Center) | Department |
| Total Net Amount | `total_net_amount` | WRBTR (Amount in Doc. Currency) | Invoice Amount |
| Tax Amount | `tax_amount` | WMWST (Tax Amount) | Tax Amount |
| Currency | `currency` | WAERS (Currency Key) | Invoice Currency |
| Payment Terms | `payment_terms` | ZTERM (Payment Terms Key) | Payment Terms |
| IBAN | `iban` | IBAN (Bank Account) | Bank Account |
| Withholding Tax Type | `withholding_tax_type` | WITHT (WHT Tax Type) | Withholding Tax Type |
| Withholding Tax Code | `withholding_tax_code` | WT_WITHCD (WHT Code) | Withholding Tax Code |

> Custom fields map to ERP via OpenAPI or FBDI integration only. Standard connector integrations (SAP BAPI, Oracle REST) do not yet support custom field pass-through.
