# Epic: Business Rules — Phase 2: Matching

---

## Document Information

| Attribute | Value |
|-----------|-------|
| Version | 1.0 |
| Last Updated | June 17, 2026 |
| Status | Draft |
| Owner | AP Automation Product Team |

---

## Linked PRD

JIRA/PRD/JIRA_PRD_BusinessRules_Phase2_Matching.md

## Linked Prototype

https://workspace.mohanrajasivaku.replit.app/settings/business-rules/matching

---

## Scope Note

This Epic covers Phase 2 of the Business Rules engine — Matching Rules. These rules govern how invoices are matched against Purchase Orders and Goods Receipts (3-way match), how tolerances are configured, and how match failures trigger exceptions. Matching Rules operate after Data Quality Rules (Phase 1) have passed and before Coding & Allocation (Phase 3).

---

## Section 1: Feature Overview

Matching Rules define the deterministic logic by which Alevate AP performs 2-way (Invoice ↔ PO) and 3-way (Invoice ↔ PO ↔ GR) matching. AP Administrators configure tolerance bands — by percentage, absolute amount, or both — for price, quantity, and tax fields. When an invoice line falls within tolerance, the match is accepted. When it falls outside, a variance exception is generated with the specific delta highlighted. This replaces informal tolerance decisions made by AP Clerks in the ERP and brings them into a governed, auditable rule configuration that applies consistently across all entities and suppliers.

---

## Section 2: Business Scenario

Today, AP Specialists manually compare invoice lines against PO lines and GRs, applying informal judgement about what constitutes an acceptable variance. A 1% price difference on a $10,000 invoice might be approved by one AP Specialist and queried by another. There are no documented tolerance standards, no consistent enforcement, and no audit trail showing why a variance was accepted.

With Matching Rules, the AP Administrator configures a 2% price tolerance for standard goods and a 5% tolerance for freight and services. These rules apply to every invoice, every time. When an invoice line falls within tolerance, it matches automatically. When it falls outside, a Price Variance exception is generated with the exact delta, routed to the configured owner, and logged — with the rule that fired and the values compared. AP teams spend their time on genuine exceptions, not routine variance judgement calls.

---

## Section 3: Key Requirements / Flows

### Match Type Configuration

1. Users can configure the default **Match Type** for each invoice document type (Invoice, Credit Note, Debit Note, Self-Billing):
   - **3-Way Match** — requires a matching PO and a matching GR for the invoice to clear.
   - **2-Way Match** — requires a matching PO only; no GR required.
   - **No Match Required** — invoice proceeds without PO or GR matching (e.g., for utility invoices or blanket orders).
2. Match Type can be overridden at the **Supplier level** and at the **Entity level**, with entity overrides taking precedence over supplier overrides, and supplier overrides taking precedence over the document-type default.

---

### Tolerance Rules

3. Users can configure **Price Tolerance** rules specifying the acceptable variance between the invoice unit price and the PO agreed price:
   - Tolerance type: **Percentage** (e.g., ±2%), **Absolute Amount** (e.g., ±$50), or **Both** (the lesser of the two applies).
   - Scope: Global, per Entity, per Supplier Category, or per specific Supplier.
4. Users can configure **Quantity Tolerance** rules specifying the acceptable variance between the invoice quantity and the GR quantity:
   - Same tolerance type options as Price Tolerance (Percentage / Absolute / Both).
   - Same scope options.
5. Users can configure **Tax Tolerance** rules specifying the acceptable variance between the invoice tax amount and the expected tax amount derived from the jurisdiction tax mapping.
6. All tolerance rules shall support a **Currency** setting — the absolute amount tolerance applies in the configured currency and is converted at the current exchange rate for invoices in other currencies.

---

### Match Failure Behaviour

7. When an invoice line fails a Price Tolerance rule, a **Price Variance** exception shall be generated in the Resolution Center with: the invoice line number, PO line number, invoice price, PO price, variance amount, variance percentage, and the rule that triggered the exception.
8. When an invoice line fails a Quantity Tolerance rule, a **Quantity Variance** exception shall be generated with equivalent detail.
9. When a 3-way match invoice has no matching GR, a **Missing GR** exception shall be generated.
10. When a matching PO cannot be found for a PO-linked invoice, the invoice shall be flagged with a **Missing PO** exception.
11. Each match failure shall log the rule name, the threshold configured, and the actual values compared in the exception record.

---

### Partial Match Handling

12. Users can configure the behaviour when an invoice partially matches (some lines match, some do not):
    - **Hold All Lines** — holds the entire invoice until all lines are resolved.
    - **Proceed with Matched Lines** — routes matched lines forward and holds only unmatched lines.
13. The selected partial match behaviour applies globally but can be overridden per entity.

---

### Supplier-Level Match Overrides

14. For specific suppliers, users can configure a **Supplier Match Override** to set a different Match Type, Price Tolerance, or Quantity Tolerance than the global default. Override records are stored and visible per supplier in the rule list.

---

### Rule Audit Trail

15. Every create, edit, activate, deactivate, and delete action on a Matching Rule shall generate an entry in the Business Rules Audit Trail.

---

## Section 4: Acceptance Criteria

### Match Type Configuration

1. Setting the Match Type for a document type (Invoice, Credit Note, Debit Note, Self-Billing) saves correctly and applies on the next invoice of that document type processed.
2. A Supplier-level Match Type override takes precedence over the document-type default. An Entity-level override takes precedence over the Supplier-level override.

### Tolerance Rules

3. A Price Tolerance rule with Percentage type correctly flags an invoice line when the price variance exceeds the configured percentage. Lines within tolerance proceed without exception.
4. A Price Tolerance rule with Absolute Amount type fires when the monetary variance exceeds the configured amount. Lines within tolerance proceed without exception.
5. When Both (Percentage and Absolute) is configured, only the lesser of the two tolerances is applied. Both conditions must be exceeded for the exception to fire.
6. Quantity and Tax Tolerance rules behave equivalently to Price Tolerance rules per requirements 3–5.
7. Entity-scoped tolerance rules override global rules for invoices belonging to that entity. Supplier-scoped rules override entity-scoped rules for invoices from that supplier.

### Match Failure Behaviour

8. A Price Variance exception generated by a match failure contains: invoice line number, PO line number, invoice price, PO price, variance amount, variance percentage, and the rule name that triggered it.
9. A Missing GR exception is generated when a 3-way match invoice has no matching GR found.
10. A Missing PO exception is generated when no PO can be found for a PO-linked invoice.

### Partial Match Handling

11. When "Hold All Lines" is configured and at least one line fails matching, the entire invoice is placed on hold until all exceptions are resolved.
12. When "Proceed with Matched Lines" is configured, only the failed lines are held; matched lines advance to Phase 3 (Coding & Allocation).

### Supplier Override

13. A Supplier Match Override record appears in the rule list under the specific supplier. It correctly applies a different Match Type or tolerance when invoices from that supplier are processed.

### Audit Trail

14. Every rule creation, edit, status change, and deletion generates an Audit Trail entry with the correct timestamp, user, rule name, action, and before/after values.

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | June 17, 2026 | Product Team | Initial Epic — Match Type configuration (3-way / 2-way / No Match) per document type with supplier and entity overrides, Price / Quantity / Tax Tolerance rules (Percentage / Absolute / Both) with scope hierarchy (Global / Entity / Supplier Category / Supplier), match failure exception generation (Price Variance / Quantity Variance / Missing GR / Missing PO) with full detail logging, partial match handling (Hold All / Proceed with Matched Lines), Supplier Match Overrides, Business Rules Audit Trail. |

---

> **Out of scope for this Epic:** GR receipt creation or confirmation UI (ERP-side operation); contract-based price validation (future phase); UOM conversion configuration (covered in Master Data — UOM Conversions); payment discount / early payment terms matching.
