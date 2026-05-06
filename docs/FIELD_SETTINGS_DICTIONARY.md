# Alevate AP v2.0 — Field Settings Dictionary

## Document Information

| Attribute | Value |
|-----------|-------|
| Version | 1.0 |
| Last Updated | May 6, 2026 |
| Status | Production |
| Owner | AP Automation Product Team |
| Navigation Path | Settings → Field Settings |

---

## 1. Overview

Field Settings is the configuration hub for all data fields used across invoice processing. It controls which fields are active on the Invoice Detail screen, which are required, which can be extracted by AI, and which are available in Business Rules. Fields are organised into two categories:

- **Standard Fields** — system-owned fields that ship with the platform and cannot be deleted. Their Required and Hidden toggles can be adjusted by administrators.
- **Custom Fields** — administrator-created fields for organisation-specific data capture needs. All properties are configurable, and these fields can be deleted.

Fields are further split by position on the invoice: **Header Fields** apply at the invoice level, and **Line Item Fields** apply per line row.

### 1.1 Entity Scope

All field configurations can be scoped to a specific legal entity or the Global Default. Settings at the entity level inherit from Global and can be overridden per company code:

| Scope | Description |
|-------|-------------|
| Global (Default) | Baseline configuration applied to all entities unless overridden |
| 1000 – US Operations | US-specific field configuration overrides |
| 2000 – Europe Operations | European entity overrides |
| 3000 – APAC Operations | Asia-Pacific overrides |
| 4000 – Latin America | LATAM overrides |

### 1.2 Column Reference

Each field in the Field Settings table has the following attributes:

| Column | Description |
|--------|-------------|
| Display Name | The label shown to users on the Invoice Detail screen |
| Field Name | The unique system identifier in `snake_case`. Used in the API and Business Rules. Maps to the ERP field in the Integrations page |
| Type | The data type of the field (see Section 4 for type definitions) |
| Required | When toggled on, the field must be populated before an invoice can be submitted |
| Hide | When toggled on, the field is hidden from the Invoice Detail UI (data may still be processed in the background) |
| Field description | Short tooltip shown to AP Clerks on the invoice screen |

---

## 2. Standard Invoice Header Fields

Standard header fields appear at the invoice level. They are system-owned (`System` badge) and cannot be deleted. Required and Hidden can be toggled by administrators; all other properties are fixed.

| # | Display Name | Field Name | Type | Required | AI Extractable | Field Description |
|---|--------------|------------|------|----------|----------------|-------------------|
| 1 | Source | `source` | Single Select | Yes | No | Invoice ingestion source |
| 2 | Invoice Type | `invoice_type` | Single Select | Yes | Yes | Type of invoice document |
| 3 | Invoice Number | `invoice_number` | Text | Yes | Yes | Unique invoice identifier from the supplier |
| 4 | Credit Note Number | `credit_note_number` | Text | No | Yes | Applicable for Credit Note documents only |
| 5 | Credit Reason | `credit_reason` | Text | No | Yes | Reason for credit note issuance |
| 6 | Supplier Name | `supplier_name` | Single Select | Yes | Yes | Name of the vendor/supplier |
| 7 | Supplier ID | `supplier_id` | Text | Yes | Yes | Unique supplier identifier |
| 8 | Invoice Date | `invoice_date` | Date | Yes | Yes | Date on the invoice document |
| 9 | Received Date | `received_date` | Date | No | No | Date invoice was received |
| 10 | Posting Date | `posting_date` | Date | No | No | Date for ERP posting |
| 11 | Due Date | `due_date` | Date | Yes | Yes | Payment due date |
| 12 | Currency | `currency` | Single Select | Yes | Yes | ISO currency code |
| 13 | Total Net Amount | `total_net_amount` | Currency | Yes | Yes | Invoice amount before tax |
| 14 | Tax Amount | `tax_amount` | Currency | No | Yes | Total tax amount |
| 15 | Total Gross Amount | `total_gross_amount` | Currency | Yes | Yes | Invoice amount including tax |
| 16 | PO Number | `po_number` | Text | No | Yes | Link to Purchase Order if applicable |
| 17 | Contract Reference | `contract_reference` | Text | No | Yes | Associated contract number |
| 18 | Payment Terms | `payment_terms` | Single Select | No | Yes | Payment terms lookup |
| 19 | Current Assignee | `current_assignee` | Single Select | No | No | User assigned to process invoice |
| 20 | Supplier VAT ID | `supplier_vat_id` | Text | No | Yes | Supplier's VAT registration number |
| 21 | IBAN | `iban` | Text | No | Yes | International Bank Account Number |
| 22 | Delivery Note | `delivery_note` | Text | No | Yes | Delivery note reference number |
| 23 | Posted Document | `posted_document` | Text | No | No | ERP document number after posting |

### 2.1 Header Field Notes

- **Credit Note Number** and **Credit Reason** are only shown on the Invoice Detail screen when the Invoice Type is "Credit Note." An info icon is shown in the Field Name column to communicate this conditional visibility.
- **Received Date** and **Posting Date** are system-populated: Received Date is stamped on ingestion; Posting Date is derived from the Posting Date Source setting in Global Settings → Posting & Tax Controls.
- **Posted Document** is written by the ERP posting layer after a successful document posting. It cannot be set manually.
- **Current Assignee** is maintained by the workflow engine and updated on every assignment action. It reflects the current owner of the invoice in the AP queue.
- **Source** is populated automatically from the ingestion channel (e.g., Email, Supplier Portal, Manual Upload, EDI).

---

## 3. Standard Invoice Line Item Fields

Standard line item fields appear in the line-items table within the Invoice Detail screen. They are system-owned and cannot be deleted.

| # | Display Name | Field Name | Type | Required | AI Extractable | Field Description |
|---|--------------|------------|------|----------|----------------|-------------------|
| 1 | Line Type | `line_type` | Single Select | Yes | No | Type of line item |
| 2 | Description | `description` | Text | Yes | Yes | Line item description from invoice |
| 3 | Quantity | `quantity` | Number | Yes | Yes | Quantity of items |
| 4 | UOM (Unit of Measure) | `uom` | Single Select | No | Yes | Unit of measure lookup |
| 5 | Unit Price | `unit_price` | Currency | Yes | Yes | Price per unit |
| 6 | Tax | `tax` | Single Select | No | Yes | Tax code lookup |
| 7 | Line Amount | `line_amount` | Currency | Yes | Yes | Total amount for line |
| 8 | GL Account | `gl_account` | Single Select | No | No | General Ledger account for coding |
| 9 | Cost Center | `cost_center` | Single Select | No | No | Cost center lookup |
| 10 | Project / WBS Code | `project_wbs_code` | Single Select | No | No | Project or WBS element lookup |
| 11 | PO Number | `po_number` | Single Select | No | Yes | Purchase Order reference |
| 12 | PO Line Reference | `po_line_reference` | Number | No | Yes | PO line number |
| 13 | GRN Reference | `grn_reference` | Text | No | Yes | Goods Receipt Note reference |
| 14 | Delivery Note | `delivery_note` | Text | No | Yes | Delivery note reference |

### 3.1 Line Field Notes

- **Line Type** determines how the line is processed downstream (e.g., Goods, Service, Freight, Tax). Different line types may trigger different matching and coding rules.
- **GL Account**, **Cost Center**, and **Project / WBS Code** are coding fields. They are not AI-extractable from the invoice image itself — they are populated by Coding & Allocation Business Rules, manual input, or PO matching.
- **Tax** maps to the tax code determined by the Jurisdiction Tax Mapping fallback table in Global Settings when no invoice-level or PO-level code is present.
- **Line Amount** is typically derived as `Quantity × Unit Price`, but can be overridden when the supplier provides a pre-calculated line total.
- **GRN Reference** links the line to a Goods Receipt Note for 3-way matching (PO → GRN → Invoice).

---

## 4. Field Type Reference

| Type | Stored As | Description | Type-Specific Configuration |
|------|-----------|-------------|----------------------------|
| **Text** | String | Free-text input | Validation (None / Numeric Only / Alphanumeric), Max character length (1–4000, default 255) |
| **Number** | Numeric | Whole or decimal number input | Min/max enforced at UI level |
| **Date** | ISO Date string | Date picker control | Date constraint (Any / Past Only / Future Only), Date format (MM/DD/YYYY, DD/MM/YYYY, YYYY-MM-DD, DD-MMM-YYYY, MMM DD YYYY, DD.MM.YYYY) |
| **Currency** | Decimal (2 d.p.) | Monetary value input with currency prefix from invoice header | Not configurable — inherits invoice currency |
| **Single Select** | String (enum value) | Dropdown with one selection allowed | Dropdown options (comma or newline separated) |
| **Multi-Select** | String array | Dropdown allowing multiple simultaneous selections | Dropdown options (comma or newline separated) |
| **Text Area** | String | Multi-line free text | Max character length (1–10,000, default 255) |

---

## 5. Custom Fields

Custom fields allow administrators to extend the standard invoice data model with organisation-specific fields without requiring ERP customisation or platform code changes. They appear in a dedicated **Custom Fields** section below the standard fields in the Field Settings table.

### 5.1 Scope and Persistence

- Custom fields are stored per entity in `localStorage` with keys `alevate_custom_header_fields` and `alevate_custom_line_fields`.
- Changes dispatch a `storage` event so all consuming pages (Invoice Detail, Business Rules) reflect the updated field list without a reload.
- Custom fields created under a specific entity scope are independent of global custom fields.

### 5.2 Custom Header Fields (Defaults)

The following custom header fields ship as defaults before any administrator customisation:

| Display Name | Field Name | Type | Required | AI Extractable | Field Description |
|--------------|------------|------|----------|----------------|-------------------|
| Project Code | `project_code` | Single Select | No | Yes | Select the primary project for this invoice |
| Department | `department` | Single Select | No | No | — |
| Internal Notes | `internal_notes` | Text Area | No | No | Notes visible only to AP team |

### 5.3 Custom Line Item Fields (Defaults)

| Display Name | Field Name | Type | Required | AI Extractable | Field Description |
|--------------|------------|------|----------|----------------|-------------------|
| WBS Element | `wbs_element` | Single Select | No | No | Work Breakdown Structure element |
| Profit Center | `profit_center` | Single Select | No | No | — |

### 5.4 Creating a Custom Field

Navigate to Field Settings, select the appropriate tab (Header Fields or Line Item Fields), and click **Add Header Field** or **Add Line Item Field**.

The creation dialog collects the following properties:

| Property | Required | Description |
|----------|----------|-------------|
| **Display Name** | Yes | The label shown to users on the Invoice Detail screen. Maximum 100 characters. |
| **Field Name** | Yes | Unique system identifier in `snake_case`. Auto-generated from Display Name but can be edited. Accepts lowercase letters, numbers, and underscores only. Used for API access and Business Rules conditions/actions. |
| **Field Type** | Yes | One of: Text, Number, Date, Currency, Single Select, Multi-Select, Text Area. Cannot be changed after creation. |
| **Dropdown Options** | Conditional | Required when type is Single Select or Multi-Select. Enter options separated by commas or newlines. Compatible with paste from Excel. |
| **Validation** | Conditional | Available for Text type. Options: None (any characters), Numeric Only (digits 0–9 and decimal point), Alphanumeric (letters and digits only). |
| **Max Character Length** | Conditional | Available for Text (1–4,000 chars, default 255) and Text Area (1–10,000 chars, default 255). |
| **Date Constraint** | Conditional | Available for Date type. Options: Any Date, Past Only, Future Only. |
| **Date Format** | Conditional | Available for Date type. Options: MM/DD/YYYY, DD/MM/YYYY, YYYY-MM-DD (ISO), DD-MMM-YYYY, MMM DD YYYY, DD.MM.YYYY. |
| **Field Description** | No | Tooltip text shown to AP Clerks on the invoice screen. Helps guide data entry for non-obvious fields. |
| **Available in Rule Types** | No | Determines which Business Rule categories can reference this field in conditions and actions. If none are selected, the field is invisible in all Business Rules. |
| **Required Field** | No | Toggle on to make the field mandatory before invoice submission. Default: off. |

> **Note:** Posting custom fields to an ERP is currently supported only for OpenAPI and File-based (FBDI) integrations. Other ERP connectors do not yet receive custom field values during document posting.

### 5.5 Available in Rule Types

When creating or editing a custom field, administrators select which Business Rule categories may use the field. This controls the field's availability in the Business Rules engine condition and action builders.

| Rule Category | Description |
|---------------|-------------|
| **Data Quality** | Rules that validate, cleanse, or flag data issues on the invoice |
| **Matching** | Rules governing PO, GRN, and contract matching logic |
| **Coding & Allocation** | Rules that auto-populate GL Account, Cost Center, WBS, and other coding fields |
| **Exception** | Rules that detect and route invoice exceptions for human resolution |
| **Auto-Approval** | Rules that allow invoices to bypass manual approval when conditions are met |
| **Approval Routing** | Rules that determine which approver(s) receive the invoice at each DoA tier |

If a field has no rule types selected, it will not appear in any rule condition or action dropdown. At least one rule type must be selected for the field to be usable in Business Rules.

### 5.6 Editing Custom Fields

- Click the **pencil icon** in the Actions column for any custom field row to open the edit dialog.
- All properties except Field Type can be modified after creation.
- Editing a Field Name after it has been referenced in active Business Rules will orphan those rule conditions — the field name should not be changed once rules reference it.

### 5.7 Deleting Custom Fields

- Click the **trash icon** in the Actions column to permanently delete a custom field.
- Deletion is immediate and cannot be undone.
- Deleting a field that is referenced in active Business Rules will cause those rule conditions to become invalid. Review and update any dependent rules before deleting.

### 5.8 Reordering Custom Fields

- Custom fields can be reordered via the **drag handle** (six-dot grip icon) in the leftmost column.
- System fields cannot be reordered — the lock icon replaces the drag handle for system-owned rows.

---

## 6. AI Extractability

The **AI Extractable** property (not shown as an editable column for standard fields, but configurable for custom fields via the creation dialog) determines whether the AI extraction engine attempts to locate and populate the field from the raw invoice document.

| AI Extractable | Behaviour |
|----------------|-----------|
| Yes | The AI engine scans the invoice image/PDF and attempts to extract a value for this field. The extracted value is shown with a confidence score and can be accepted or overridden by the AP Clerk. |
| No | The field is not included in AI extraction. It must be populated manually or via a Business Rule. |

Standard fields that are system-controlled (e.g., Source, Received Date, Posting Date, Current Assignee, Posted Document) are always `No` because they are populated by platform processes rather than extracted from documents.

---

## 7. Field Behaviour Matrix

The table below summarises the key behavioural properties for all standard header and line fields.

### 7.1 Header Fields

| Field | Can Change Required | Can Hide | AI Extractable | Editable by User |
|-------|--------------------|-----------|--------------|--------------------|
| Source | No | No | No | No — system-set on ingestion |
| Invoice Type | Yes | No | Yes | Yes |
| Invoice Number | Yes | No | Yes | Yes |
| Credit Note Number | Yes | Yes | Yes | Yes |
| Credit Reason | Yes | Yes | Yes | Yes |
| Supplier Name | Yes | No | Yes | Yes |
| Supplier ID | Yes | No | Yes | Yes (if not auto-matched) |
| Invoice Date | Yes | No | Yes | Yes |
| Received Date | Yes | Yes | No | No — system-stamped |
| Posting Date | Yes | Yes | No | No — derived from settings |
| Due Date | Yes | No | Yes | Yes |
| Currency | Yes | No | Yes | Yes |
| Total Net Amount | Yes | No | Yes | Yes |
| Tax Amount | Yes | Yes | Yes | Yes |
| Total Gross Amount | Yes | No | Yes | Yes |
| PO Number | Yes | Yes | Yes | Yes |
| Contract Reference | Yes | Yes | Yes | Yes |
| Payment Terms | Yes | Yes | Yes | Yes |
| Current Assignee | Yes | Yes | No | No — workflow-managed |
| Supplier VAT ID | Yes | Yes | Yes | Yes |
| IBAN | Yes | Yes | Yes | Yes |
| Delivery Note | Yes | Yes | Yes | Yes |
| Posted Document | Yes | Yes | No | No — ERP-written |

### 7.2 Line Item Fields

| Field | Can Change Required | Can Hide | AI Extractable | Editable by User |
|-------|--------------------|-----------|--------------|--------------------|
| Line Type | Yes | No | No | Yes |
| Description | Yes | No | Yes | Yes |
| Quantity | Yes | No | Yes | Yes |
| UOM (Unit of Measure) | Yes | Yes | Yes | Yes |
| Unit Price | Yes | No | Yes | Yes |
| Tax | Yes | Yes | Yes | Yes |
| Line Amount | Yes | No | Yes | Yes |
| GL Account | Yes | Yes | No | Yes (or via Business Rule) |
| Cost Center | Yes | Yes | No | Yes (or via Business Rule) |
| Project / WBS Code | Yes | Yes | No | Yes (or via Business Rule) |
| PO Number | Yes | Yes | Yes | Yes |
| PO Line Reference | Yes | Yes | Yes | Yes |
| GRN Reference | Yes | Yes | Yes | Yes |
| Delivery Note | Yes | Yes | Yes | Yes |

---

## 8. ERP Field Mapping

The **Field Name** (`snake_case`) is the internal system identifier used to map fields to ERP equivalents. ERP mappings are configured in the Integrations page (Settings → ERP Integration) and are not managed within Field Settings.

General mapping guidance:

| Alevate Field | SAP Equivalent | Oracle Equivalent |
|---------------|---------------|-------------------|
| `invoice_number` | BELNR (Document Number) | Invoice Number |
| `invoice_date` | BLDAT (Document Date) | Invoice Date |
| `posting_date` | BUDAT (Posting Date) | GL Date |
| `supplier_id` | LIFNR (Vendor Number) | Supplier Number |
| `po_number` | EBELN (PO Number) | PO Number |
| `gl_account` | HKONT (G/L Account) | Code Combination |
| `cost_center` | KOSTL (Cost Center) | Department |
| `total_net_amount` | WRBTR (Amount in Doc. Currency) | Invoice Amount |
| `tax_amount` | WMWST (Tax Amount) | Tax Amount |
| `currency` | WAERS (Currency Key) | Invoice Currency |
| `payment_terms` | ZTERM (Payment Terms Key) | Payment Terms |
| `iban` | IBAN (Bank Account) | Bank Account |

Custom fields map to ERP via the OpenAPI or FBDI integration only. Standard connector integrations (SAP BAPI, Oracle REST) do not yet support custom field pass-through.

---

## 9. Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | May 6, 2026 | Product Team | Initial release — 23 standard header fields, 14 standard line fields, custom field creation guide, type reference, AI extractability matrix, ERP mapping guide |
