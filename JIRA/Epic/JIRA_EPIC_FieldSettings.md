# Epic: Settings — Field Settings Page

---

## Document Information

| Attribute | Value |
|-----------|-------|
| Version | 1.3 |
| Last Updated | May 21, 2026 |
| Status | Production |
| Owner | AP Automation Product Team |

---

## Linked PRD

JIRA/PRD/JIRA_PRD_FieldSettings.md

## Linked Prototype

https://workspace.mohanrajasivaku.replit.app/settings/fields

---

## Section 1: Feature Overview

Field Settings is the data-model configuration hub for the Alevate AP platform. It is used by AP Administrators to control which invoice fields are active, required, visible, and available in Business Rules — across both system-defined fields that ship with the platform and custom fields created by the organisation. It solves the problem of every customer having a different set of required invoice data points by giving administrators a single, auditable screen to adapt the invoice data model to their organisation's operational, tax, ERP, and charge-capture requirements — without code changes or professional services.

---

## Section 2: Business Scenario

Today, AP teams cannot control which fields appear on the invoice screen without involving IT or a professional-services engagement. Required fields are hardcoded, optional fields are always shown, and any organisation-specific data capture — such as a Route Code for a hospital network or a Project Code for a professional services firm — requires custom development. When a compliance requirement changes, such as a new mandatory tax registration number or a jurisdiction-level field, the AP team has no self-service path to make that field required.

With Field Settings, an AP Administrator opens one page, selects the appropriate entity scope (global or per company code), and configures all 81 system-defined fields across four sections — Header (33), Line Item (26), Tax (15), and Other Charges (7) — plus any number of custom fields. For each eligible field, the administrator can change whether it is Always Required, Conditionally Required (for fields that have a system-defined trigger condition), or Optional. Visibility can be controlled independently for the Invoice Detail screen and the Approver View. Every change is tracked in a pending-changes snapshot; before saving, the administrator is shown a grouped change summary with old and new values per field, and must supply a reason for all high-impact changes. All saved changes are written to an immutable Audit Trail.

---

## Section 3: Key Requirements / Flows

### Page Layout and Entity Scope

1. Users can scope all field configurations to a specific legal entity or the Global Default using the entity selector. Entity-level configurations that are not explicitly set inherit the corresponding global value.
2. The page shall display an unsaved-changes banner whenever the live state diverges from the last saved state. The banner shall provide "Save Changes" and "Discard Changes" actions. Clicking "Review Changes" on any high-impact pending change shall open the change-review modal before saving.
3. The system shall display a persistent blue informational banner above the tabs: "Advanced field validation and missing-field outcomes are managed in Business Rules → Data Quality. Field Settings controls visibility and basic requirement only."
4. The system shall display a navigation guard dialog when the user attempts to switch tabs or entities while unsaved changes exist, offering: Keep Editing, Discard Changes, or Save & Continue.

---

### Header Fields Tab

5. The Header Fields tab shall display all 33 system-defined header fields in a sortable table with the following columns: Lock indicator, Display Name, Field Name (monospace), Type, Requirement, Visibility (Invoice Detail + Approver View), Max Length, Description, and Actions.
6. System-defined header fields shall be identified by a lock icon in the leftmost column. No "System" label shall appear in the Display Name column — the lock icon is the sole read-only indicator.
7. For each editable header field, users can change the Requirement setting. Available options are Always Required and Optional. For fields that have a system-defined conditional trigger (Credit Note Number, Credit Reason, PO Number, Route Code), an additional "Cond. Required" option shall appear.

---

### Line Item Fields Tab

8. The Line Item Fields tab shall display all 26 system-defined line item fields using the same column structure as Header Fields.
9. For each editable line field, users can change Requirement and Visibility as described in requirement 7. Fields with system-defined conditional triggers (Quantity, Unit Price, GL Account) shall expose the "Cond. Required" option.

---

### Tax Fields Tab

10. The Tax Fields tab shall display all 15 system-defined tax fields.
11. Fields with system-defined conditional triggers in the Tax tab are: Tax Code (required when tax is applicable), Tax Jurisdiction (required when ERP/tax configuration requires jurisdiction-level handling), Reverse Charge (conditionally required when tax code or local tax configuration requires it), Withholding Tax Type, and Withholding Tax Code (both required when Withholding Tax Applicable = Yes).
12. The Tax tab shall not support custom field creation in this release.

---

### Other Charges Fields Tab

13. The Other Charges Fields tab shall display all 7 system-defined header-level other charges fields, each representing a property of an invoice-level charge row (Shipping, Freight, Handling, Packaging, Fuel Surcharge, Environmental Fee, Miscellaneous, Discount).
14. Two fields are locked as System Required and non-configurable: Charge Type (oc1) and Amount (oc3). Visibility and requirement are read-only for these fields.
15. The remaining five fields — Description, Currency, Tax Code, GL Account, Cost Center — are admin-configurable for Requirement and Visibility. GL Account and Cost Center default to Approver View hidden.
16. The Other Charges tab shall not support an "Add Custom Field" button. Custom fields scoped to Other Charges are created via the Custom Fields tab.

---

### Custom Fields Tab

17. The Custom Fields tab shall display all administrator-created custom fields across Header, Line Item, Tax, and Other Charges document sections in a unified table. Table columns: Display Name, Field Name (monospace), Object (document section badge), Applies To (applicable document types), Type, Requirement, Visibility, Description, and Actions.
18. Custom fields shall display a "Custom" badge in the Display Name column to distinguish them from system fields. The Object column shall display one of: Header, Line Item, Tax, or Other Charges. The Applies To column shall display "All document types" when all six document types are selected, or a comma-separated list of the selected types (with full tooltip on hover).
19. Administrators can create a custom field using the "Add Custom Field" button on the Custom Fields tab. Required properties are: Display Name, Internal Field Name (auto-generates in snake\_case from Display Name, locked after creation), Document Section (Header / Line Item / Tax / Other Charges), Applicable Document Types (at least one of the six document types; defaults to PO Invoice + Non-PO Invoice), and Field Type. Optional properties include: Max Character Length (Text / Long Text), Decimal Places (Number / Amount), Dropdown Options (Single Select / Multi-Select), Field Description, Requirement (Optional / Always Required), Visibility checkboxes (Invoice Detail, Approver View), and Available Rule Types.
20. All properties of a custom field (except Field Type and Internal Field Name) are editable after creation using the pencil icon in the Actions column. The Edit dialog includes an Applicability section with Applicable Document Types checkboxes and a Requirement dropdown with only Optional and Always Required (no Conditionally Required option for custom fields).
21. Administrators can permanently delete a custom field using the trash icon. Deletion is immediate and irreversible. The system shall not block deletion even if the field is referenced in Business Rules — a warning is surfaced in the deletion confirmation.
22. The system shall expose an "Available in Rule Types" multi-selector on custom fields. This controls which Business Rule categories (Data Quality, Matching, Coding & Allocation, Exception, Auto-Approval, Approval Routing) may reference the field in conditions and actions. If no categories are selected, the field will not appear in any Business Rule builder.

---

### Requirement Logic

23. The system shall enforce the following Requirement option availability per field:
    - "System Required" — shown as a locked badge; no dropdown. Field cannot be made optional.
    - "Always Required" — available for all admin-editable system fields and all custom fields.
    - "Cond. Required" — available only for system fields that have a predefined system-defined condition (`conditionalNote`). The condition text and source (System-defined) are shown read-only in the field detail dialog. This option is **not available** for custom fields.
    - "Optional" — available for all admin-editable fields.
24. If a field's stored requirement is "Conditionally Required" but it has no predefined condition, the system shall automatically downgrade it to "Optional" at startup and surface an amber alert listing the affected field names.

---

### Field Detail Dialog

25. Clicking a field's Display Name shall open a read-only field detail dialog showing: Display Name, Field Name, Type, Lookup Source (if applicable), Description, Requirement with current value, Visibility settings, Max Length (if applicable), conditional note (if applicable), and Sensitive flag (if applicable).
26. For fields where Requirement is currently "Conditionally Required," the dialog shall display a blue info box with the system-defined condition text and a "Condition Source: System-defined" label.

---

### High-Impact Changes and Save Flow

27. The following field setting changes shall be classified as high-impact and trigger a mandatory reason field in the Review Changes modal before saving:
    - Any change to Requirement (for all fields)
    - Any change to Visibility — Invoice Detail (for all fields)
    - Any change to Max Length (for all fields)
    - Any change to Visibility — Approver View for payment and tax fields (IBAN, Tax Amount, Total Gross Amount, Total Net Amount, Payment Method, Payment Terms, Tax Code, Supplier Tax Registration Number, Buyer Tax Registration Number, Withholding Tax Code, Withholding Tax Amount)
28. When high-impact changes are pending, the Review Changes modal shall require a non-empty reason field before "Confirm & Save" becomes active.
29. Every saved change shall generate an immutable Audit Trail entry recording: timestamp, user, field label, field name, setting changed, old value, new value, and reason (for high-impact changes).

---

### Audit Trail Tab

30. The Audit Trail tab shall display all field-settings changes in reverse-chronological order with: timestamp, user, field, setting, old value, new value, and action type (Updated / Created / Deleted).

---

## Section 4: Acceptance Criteria

### Page Load and Entity Scope

1. Page loads with Global (Default) pre-selected in the entity scope dropdown. All 33 header fields, 26 line fields, 15 tax fields, and 7 other charges fields load correctly across their five respective tabs.
2. Selecting a Company Code entity in the scope dropdown does not navigate away from the current tab or reset unsaved changes. The scope label updates in the header.
3. Switching tabs or entities with unsaved changes triggers the navigation guard dialog. "Keep Editing" returns to the current state. "Discard Changes" resets all fields to their last saved values. "Save & Continue" triggers the Review Changes modal before navigating.
4. The blue "Business Rules → Data Quality" informational banner is present above the tabs at all times.

### Other Charges Fields Tab

15. The Other Charges Fields tab renders all 7 system fields in the standard field table format (lock indicator, Display Name, Field Name chip, Field Type badge, Requirement control, Visibility checkboxes, Description).
16. Charge Type (oc1) and Amount (oc3) rows display a locked "System Required" badge with no dropdown and read-only Visibility checkboxes.
17. Changing Requirement or Visibility for Description, Currency, Tax Code, GL Account, or Cost Center (oc2, oc4–oc7) generates a pending change, triggers the amber row highlight, and is included in the Review Changes modal on save.
18. The Other Charges tab has no "Add Custom Field" button.

---

### Header, Line, and Tax Field Tables

5. The lock icon is visible for every system-defined field row. No "System" badge appears in the Display Name column.
6. Display Names wrap cleanly at 220px minimum column width. Long names such as "Supplier Tax Registration Number" and "Withholding Tax Applicable" are fully readable without truncation.
7. The Description column shows up to two lines with a hover tooltip revealing the full text.
8. The Requirement dropdown for non-editable fields (e.g., Source, Document Type, Invoice Number) renders as a locked badge — no dropdown trigger is present.
9. The Requirement dropdown for editable fields that have no system condition (e.g., Posting Date, Payment Terms, IBAN, Contract Reference, Buyer, Requester, Express Invoice) shows only "Always Required" and "Optional." "Cond. Required" is absent.
10. The Requirement dropdown for fields with a system condition (Credit Note Number, Credit Reason, PO Number, Quantity, Unit Price, GL Account, Tax Code, Tax Jurisdiction, Reverse Charge, Withholding Tax Type, Withholding Tax Code, Route Code) shows "Always Required," "Cond. Required," and "Optional."
11. The Visibility — Approver View checkbox is disabled whenever Visibility — Invoice Detail is unchecked. Unchecking Invoice Detail automatically unchecks Approver View.
12. The IBAN field row displays an amber shield-alert icon in the Display Name cell indicating it is a sensitive field.
13. Fields with a `conditionalNote` display a blue helper line below their Display Name in the table: "Condition managed by invoice type."

### Requirement — Conditionally Required Behaviour

14. Selecting "Cond. Required" from the dropdown for an eligible system field updates the badge immediately to the Cond. Required pill color.
15. Opening the field detail dialog for a field currently set to "Conditionally Required" shows the system condition text in a blue info box with "Condition Source: System-defined."
16. Opening the field detail dialog for a field not eligible for Conditionally Required shows a note explaining why the option is unavailable.

### Custom Fields

17. A single "Add Custom Field" button is present on the Custom Fields tab. The Tax Fields tab and Other Charges Fields tab have no add button.
18. The Add Custom Field dialog requires: Display Name, Internal Field Name (auto-generates in snake\_case), Document Section (Header / Line Item / Tax / Other Charges), at least one Applicable Document Type, and Field Type. Submitting without Display Name, Internal Field Name, or Applicable Document Types shows a validation error. The "Add Field" button remains disabled until all required fields are valid.
19. A created custom field appears in the Custom Fields tab with a "Custom" badge. The Object column shows the selected document section label; the Applies To column shows the selected document types (or "All document types" when all six are selected).
20. Editing a custom field via the pencil icon pre-populates all existing values. The Edit dialog exposes an Applicability section (Applicable Document Types checkboxes) and a Requirement dropdown with only Optional and Always Required. Changes are reflected immediately in the table.
21. Deleting a custom field removes it from the table immediately. The action cannot be undone.
22. The "Available in Rule Types" multi-selector on a custom field correctly restricts the field's appearance in the Business Rules engine to only the selected rule categories.

### High-Impact Changes and Save Flow

23. Modifying any Requirement, Visibility — Invoice Detail, or Max Length triggers the "Modified" amber badge on that field row and activates the unsaved-changes banner.
24. Clicking "Save Changes" when high-impact changes are pending opens the Review Changes modal. The reason field is empty by default; "Confirm & Save" is disabled until at least one character is entered.
25. Clicking "Save Changes" when only low-impact changes are pending opens the Review Changes modal without a mandatory reason field.
26. After a successful save, a toast notification confirms the save, all "Modified" badges clear, and the unsaved-changes banner disappears.
27. Clicking "Discard Changes" resets all field configurations to their last saved state and clears all "Modified" badges.

### Audit Trail

28. After saving any field configuration change, a corresponding entry appears in the Audit Trail tab showing the correct field, setting, old value, new value, and (for high-impact changes) the reason supplied.
29. Audit entries are displayed in reverse-chronological order and are read-only — no editing or deletion is possible.

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | May 7, 2026 | Product Team | Initial Epic — 33 Header Fields, 26 Line Item Fields, 15 Tax Fields, Custom Field creation/edit/delete, Conditional Requirement logic with system-defined condition gating, High-Impact change detection, Review Changes modal with mandatory reason, Audit Trail, Navigation guard, Business Rules helper banner |
| 1.1 | May 10, 2026 | Product Team | Field type corrections across 13 system fields (Source → System-Generated, Received Date → Date, ERP Document Number → System-Generated, ERP System → Single Select, Payment Block → Boolean, Exception Status → System-Generated, Processing Status → System-Generated, Line Number → System-Generated, Match Status → System-Generated, Variance Type → System-Generated; Express Invoice, Reverse Charge, Withholding Tax Applicable confirmed Boolean). Added Edit Custom Field dialog (all properties editable except Field Type, which renders as a read-only chip). Added Delete Custom Field confirmation dialog with Business Rules dependency warning. |
| 1.2 | May 15, 2026 | Product Team | Added Other Charges Fields tab with 7 system fields (oc1–oc7): Charge Type, Description, Amount, Currency, Tax Code, GL Account, Cost Center. Updated Audit Trail group filter to include "Other Charges Fields." Updated CreateInvoice Other Charges section from fixed 3-column grid to dynamic table with Add/Remove charge rows, Charge Type dropdown (8 values), and GL Account, Cost Center, Tax Code columns. Updated InvoiceDetail Other Charges table to use Charge Type Select dropdown and added Tax Code column. |
| 1.3 | May 21, 2026 | Product Team | Custom Fields tab overhaul: single "Add Custom Field" button replaces separate "Add Header Field" / "Add Line Item Field" buttons. Document Section dropdown (Header / Line Item / Tax / Other Charges) replaces "Field Object." "Internal Field Name" replaces "Field Name / API Name" in Add dialog. Applicable Document Types added as required field (default: PO Invoice + Non-PO Invoice); displayed in new "Applies To" column in Custom Fields table. Requirement for custom fields limited to Optional and Always Required (no Conditionally Required). Field type labels updated: Long Text (was Text Area), Amount (was Currency), Yes/No (was Boolean). Decimal Places control added for Number and Amount types (0–6). Dropdown Options minimum raised to 2. Edit Custom Field dialog gains Applicability section with document type checkboxes and removes Conditionally Required option. Fixed duplicate requirement numbering from v1.2 (requirements renumbered 17–30). |

---

> **Out of scope for this Epic:** ERP field mapping configuration (managed in Settings → ERP Integration). Export / Import of field configurations. Bulk field reordering. AI extractability toggle for system fields (system-set; configurable only for custom fields). Custom field creation buttons on the Tax tab or Other Charges tab — custom fields with Document Section = Tax or Other Charges are created from the Custom Fields tab.
