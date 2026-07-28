# 07 — Invoice Processing Settings

Invoice processing settings control how Alevate AP captures, validates, and routes invoice data before it enters the Match & Code workbench. Correct configuration here reduces data quality exceptions and improves the accuracy of automated processing.

**Navigate to:** Settings → Field Settings · Settings → Global Settings → Processing Defaults

---

## 7.1 Field Settings

Field settings define which data points are captured on each invoice, whether they are mandatory, and how they are validated.

**Navigate to:** Settings → Field Settings

### Standard Fields

Alevate AP captures the following standard fields on every invoice. Review each one and set the mandatory/validation rules appropriate for your organisation:

| Field | Description | Recommended Setting |
|---|---|---|
| **Invoice Number** | Supplier's invoice reference | Mandatory · Duplicate check ON |
| **Invoice Date** | Date on the invoice document | Mandatory · Must not be a future date |
| **Due Date** | Payment due date | Mandatory · Calculated from payment terms if blank |
| **Gross Amount** | Total invoice amount including tax | Mandatory |
| **Net Amount** | Amount excluding tax | Mandatory |
| **Tax Amount** | VAT / GST / sales tax total | Mandatory if tax regime applies |
| **Currency** | Invoice currency | Mandatory · Validate against active currency list |
| **Supplier Reference** | Supplier's identifier (tax ID, vendor code) | Mandatory · Validate against supplier master |
| **PO Number** | Purchase order reference | Mandatory for PO-backed invoices · Optional for non-PO |
| **PO Line Reference** | Specific PO line number | Recommended — enables line-level matching |
| **Delivery Note / GR Ref** | Goods receipt or service entry reference | Required for 3-way match invoice types |
| **IBAN / Bank Reference** | Supplier bank account on invoice | Recommended — used for bank verification |
| **Remittance Address** | Address on invoice | Optional — used for supplier verification |
| **Description / Line Items** | Line-level detail | Mandatory at header level; line detail recommended |

### Mandatory Field Configuration

Setting a field as **Mandatory** means invoices that arrive without that field will be routed to the exception queue with a "Missing Required Field" exception rather than proceeding through the workflow.

> **Best practice:** Start with a core set of mandatory fields (Invoice Number, Invoice Date, Gross Amount, Supplier Reference). Add additional mandatory fields in week 3–4 after you've observed what data is actually captured by your invoice sources. Making too many fields mandatory at go-live creates a high volume of avoidable exceptions.

### Duplicate Invoice Detection

| Setting | Recommendation |
|---|---|
| Duplicate check fields | Invoice Number + Supplier + Gross Amount (triple-check is most reliable) |
| Duplicate check window | 12 months (catches re-submissions of old invoices) |
| Action on duplicate | Route to exception queue with "Potential Duplicate" flag — do not auto-reject |

> **Do not** set duplicates to auto-reject. Legitimate invoice re-submissions (corrected invoices, re-sends after query) should be reviewed by an AP Specialist, not silently rejected.

---

## 7.2 Custom Fields

Custom fields allow you to capture additional data points required by your organisation but not present in the standard field set.

**Navigate to:** Settings → Field Settings → Custom Fields → Add Field

### When to Use Custom Fields

| Use Case | Custom Field Type | Example |
|---|---|---|
| Project tracking beyond WBS | Text / Lookup | "Project Name", "Campaign Code" |
| Departmental reference | Text | "Department Reference" |
| Business justification for non-PO invoices | Text (multiline) | "Business Reason" |
| Approval category flag | Select list | "Invoice Category: Capex / Opex / Prepayment" |
| Import / customs reference | Text | "Customs Declaration Number" |
| Contract number | Text | "Contract Reference" |

### Custom Field Best Practices

- **Limit custom fields to genuine business requirements.** Each additional field increases the complexity of invoice capture and raises the exception rate for invoices missing that data.
- **Use select lists rather than free text** wherever the value should come from a controlled vocabulary. Free-text fields generate inconsistent data that is difficult to report on.
- **Consider downstream reporting** — custom field values are available in exports. Name them clearly using your existing reporting terminology.

---

## 7.3 Field Validation Rules

Validation rules check the content of captured fields against defined constraints.

**Navigate to:** Settings → Field Settings → [Field] → Validation Rules

| Validation Type | Example | Use Case |
|---|---|---|
| **Format check** | Invoice number must match pattern `INV-NNNN` | Prevents free-form supplier references from being misclassified |
| **Range check** | Invoice amount must be between £1 and £10,000,000 | Catches data entry errors in amount fields |
| **Date range** | Invoice date must be within the last 18 months | Prevents extremely old invoices from being processed without review |
| **Lookup validation** | GL account must exist in the active chart of accounts | Prevents coding to invalid or deleted accounts |
| **Cross-field validation** | Net Amount + Tax Amount must equal Gross Amount (±£0.01) | Catches OCR extraction errors |

> **Best practice:** The cross-field validation (Net + Tax = Gross) is one of the most valuable validations you can configure. It catches OCR extraction errors before the invoice enters the workbench, saving AP Specialist correction time.

---

## 7.4 Processing Defaults

Processing defaults define the values Alevate AP uses when an invoice field is absent or ambiguous.

**Navigate to:** Settings → Global Settings → Processing Defaults

> **Version 1 note:** Only **Processing Defaults** is in scope under Global Settings. The Autonomous Level and Confidence Threshold settings are not in scope for Version 1.

| Default Setting | Description | Recommendation |
|---|---|---|
| **Default company code** | Applied when the invoice cannot be matched to a specific entity | Set to your primary/most active entity |
| **Default currency** | Applied when currency is not stated on the invoice | Set to your primary AP currency |
| **Default tax code** | Applied when no tax code can be determined | Set to your most common tax code (e.g., standard rate for domestic invoices) |
| **Default payment terms** | Applied when supplier's payment terms are not configured | Set to your standard payment terms (e.g., Net 30) |
| **Default payment method** | Applied when supplier's payment method is not configured | Set to your default payment method (e.g., SEPA bank transfer) |
| **Invoice date default** | When invoice date is missing or unreadable | Set to **Document receipt date** (safest default) |

> **Best practice:** Processing defaults are a safety net, not a primary coding mechanism. Monitor invoices that hit defaults — they indicate gaps in master data configuration. If more than 5% of invoices use any single default, investigate and resolve the root cause.

---

## 7.5 Invoice Capture Channels

While Alevate AP's capture configuration is handled outside the Settings panel, ensure the following channels are documented and tested before go-live:

| Channel | Configuration Required | Notes |
|---|---|---|
| **Email inbox** | Configure dedicated AP email address(es) per entity | Use a shared mailbox, not an individual's email |
| **Supplier portal** | Suppliers register and submit invoices directly | Reduces OCR errors — highest data quality |
| **EDI / XML** | Structured electronic invoice formats | Requires IT setup; no OCR required |
| **PDF upload** | Manual upload by AP Specialist | For paper or postal invoices |
| **API** | Integration from procurement platforms or ERP | Requires developer setup |

> **Best practice:** Prioritise moving suppliers to structured formats (portal, EDI, XML) over PDF/scan. Structured invoices have near-zero OCR extraction errors and do not require field validation correction. Target: move your top 20 suppliers to structured format in the first 90 days.

---

**Next:** [08 — Matching Configuration](./08-matching-configuration.md)
