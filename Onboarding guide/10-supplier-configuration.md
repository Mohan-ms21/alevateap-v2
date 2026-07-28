# 10 — Supplier Configuration

Supplier master data is the cornerstone of accurate invoice matching, payment processing, and fraud prevention. Every invoice must be linked to a known, verified supplier before it can proceed through the workflow. This document covers how to set up, validate, and maintain supplier records in Alevate AP.

**Navigate to:** Master Data → Suppliers

---

## 10.1 Supplier Data Overview

Supplier records in Alevate AP are synchronised from your ERP and supplemented with additional fields managed directly within the platform.

### Supplier Profile — Key Fields

| Field | Source | Required |
|---|---|---|
| Supplier name | ERP sync | ✅ |
| Supplier ID / Vendor code | ERP sync | ✅ |
| Tax ID / VAT registration number | ERP sync | ✅ |
| Country of registration | ERP sync | ✅ |
| Address (registered) | ERP sync | ✅ |
| Contact name and email | Supplement manually or via supplier portal | ✅ |
| Payment terms | ERP sync | ✅ |
| Payment method | ERP sync | ✅ |
| Bank account details (IBAN / sort code / account number) | ERP sync + verification required | ✅ |
| Supplier portal status | Managed in Alevate AP | Recommended |
| Compliance status | Managed in Alevate AP | ✅ for high-risk categories |
| Preferred invoice format | Configured in Alevate AP | Recommended |
| AP contact at supplier | Supplement manually | Recommended |

---

## 10.2 Initial Supplier Data Validation

After the first ERP sync, validate supplier records before go-live. Do not skip this step — incorrect supplier data leads to payment failures, matching errors, and bank fraud risk.

### Priority 1 — Top Suppliers by Spend

For your top 50 suppliers by spend volume:

- [ ] Supplier name matches the legal registered name exactly
- [ ] Tax ID / VAT number is correct and matches the company register
- [ ] Bank account details (IBAN / sort code) are present and verified
- [ ] Payment terms match the agreed contract terms
- [ ] At least one active contact email is present
- [ ] Supplier is not marked as blocked in ERP (blocked suppliers should be inactive in Alevate AP)

### Priority 2 — All Active Suppliers

For all remaining active suppliers:

- [ ] No duplicate records (same tax ID appearing under multiple vendor codes)
- [ ] Suppliers with missing bank details flagged for follow-up
- [ ] One-time vendors reviewed — mark as inactive if they are historical only

### Deduplication

Duplicate supplier records are a fraud risk and cause matching confusion. Common sources of duplicates:

| Cause | Example | Resolution |
|---|---|---|
| Same supplier, different name format | "Acme Ltd" vs "ACME LIMITED" vs "Acme Limited UK" | Merge records; set canonical name |
| Same supplier, multiple legal entities | Acme Ltd (UK) vs Acme GmbH (Germany) | These are legitimate — ensure they have different tax IDs |
| Same supplier, different ERP vendor codes | Legacy migration artefact | Merge in ERP first; re-sync |

**Navigate to:** Master Data → Suppliers → Deduplicate (use the tax ID matching tool)

---

## 10.3 Bank Account Verification

Bank account verification is one of the most important fraud prevention controls in AP. Fraudulent bank account changes ("mandate fraud" / "business email compromise") are the most common AP fraud vector.

**Navigate to:** Master Data → Suppliers → [Supplier] → Bank Details

### Verification Process

| Step | Action |
|---|---|
| 1 | When a new bank account is added or an existing one changed, the system flags it as **Unverified** |
| 2 | AP Manager receives a notification to verify the change |
| 3 | AP Manager contacts the supplier via a **known, independently verified contact method** (not via the email that requested the change) |
| 4 | Supplier confirms the bank details verbally or via signed letter |
| 5 | AP Manager marks the bank account as **Verified** and records the verification method |
| 6 | Invoices can only be paid to Verified bank accounts |

> **Critical control:** Never verify a bank account change based solely on an email or document sent by the supplier. Always call the supplier on a number already in your records. Business email compromise attacks specifically target AP teams at the point of bank detail changes.

### Bank Change History

Alevate AP maintains a full history of all bank account additions and changes:
- Date and time of change
- Who made the change
- Previous account details (masked)
- New account details (masked)
- Verification status and method

This history is available for audit and cannot be deleted.

### Recommended Bank Verification Policy

Document and enforce this policy before go-live:

1. Any bank detail change request received by email is **automatically treated as unverified**, regardless of who it appears to come from
2. Verification requires a call to the supplier's switchboard number (not the number provided in the change request)
3. Two-person authorisation: one AP Specialist submits the change; one AP Manager verifies it
4. Changes are effective for payment only after the **next business day** (cooling-off period)

---

## 10.4 Supplier Compliance

For suppliers in regulated categories (construction, professional services, subcontractors, etc.), Alevate AP supports compliance status tracking.

**Navigate to:** Master Data → Suppliers → [Supplier] → Compliance

| Compliance Field | Description | Recommended Use |
|---|---|---|
| Insurance certificates | Upload and track expiry dates | Required for construction / subcontractors |
| Tax compliance status | Verified tax registration | Required for all suppliers above spending threshold |
| Right-to-supply certifications | Industry-specific licences | Required for regulated industries |
| GDPR / data processing agreements | DPA in place | Required for suppliers who handle personal data |
| Sanctions screening status | Checked against sanctions lists | Required — all suppliers |
| Compliance expiry alerts | Notify AP Manager when a certificate is near expiry | **Always enable** |

> **Best practice:** Configure compliance expiry alerts at least 60 days before certificate expiry. This gives enough time to chase the supplier for updated documentation before the compliance status lapses and invoices are blocked.

---

## 10.5 Supplier Portal

The Supplier Portal allows suppliers to submit invoices directly into Alevate AP in structured format, view invoice status, and update their contact details (subject to AP team approval).

### Benefits of Supplier Portal Adoption

| Metric | With Portal | Without Portal |
|---|---|---|
| Invoice data quality | Very high (structured submission) | Moderate (OCR extraction) |
| Invoice receipt time | Immediate | 24–48 hours (email processing) |
| Supplier query volume (WISMO calls) | Low (suppliers self-serve status) | High |
| Duplicate invoice rate | Low (portal validates on submission) | Higher |
| Bank detail change risk | Lower (change requests tracked and verified) | Higher |

### Portal Onboarding Priority

Prioritise portal onboarding for:

1. **High-volume suppliers** — those submitting more than 20 invoices per month
2. **High-value suppliers** — top 20 by spend
3. **Suppliers with frequent exceptions** — OCR errors, missing fields, duplicate submissions

A supplier portal invitation is sent from **Master Data → Suppliers → [Supplier] → Portal → Invite to Portal**.

---

## 10.6 Supplier Maintenance During Operations

| Activity | Frequency | Owner |
|---|---|---|
| Review new suppliers added in ERP (ensure they appear in Alevate AP) | Weekly | MDM Specialist |
| Chase suppliers with unverified bank accounts | Weekly | AP Manager |
| Review compliance certificate expiry alerts | Monthly | MDM Specialist / AP Manager |
| Deactivate suppliers with no invoice activity in 24 months | Annually | MDM Specialist |
| Sanctions re-screening of full supplier list | Annually (or per policy) | Compliance Team |
| Update contact details for key suppliers | As changes are notified | AP Specialist |

---

**Next:** [11 — Go-Live Checklist](./11-go-live-checklist.md)
