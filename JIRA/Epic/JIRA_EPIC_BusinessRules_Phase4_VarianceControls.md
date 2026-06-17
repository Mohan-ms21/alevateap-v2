# Epic: Business Rules — Phase 4: Variance & Controls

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

JIRA/PRD/JIRA_PRD_BusinessRules_Phase4_VarianceControls.md

## Linked Prototype

https://workspace.mohanrajasivaku.replit.app/settings/business-rules/variance-controls

---

## Scope Note

This Epic covers Phase 4 of the Business Rules engine — Variance & Controls Rules. These rules operate after matching and coding are complete and apply a second layer of financial controls: invoice-level amount controls, duplicate payment prevention, sanctioned-party screening, fraud flag enforcement, and segregation of duties checks. This phase represents the "financial firewall" before an invoice enters the approval workflow.

---

## Section 1: Feature Overview

Variance & Controls Rules enforce the financial integrity guardrails that protect organisations from erroneous or fraudulent payments. Unlike Phase 2 (Matching) which validates invoice data against POs and GRs, Phase 4 controls validate the invoice as a whole — checking it against configured amount limits, duplicate payment history, sanctions lists, and organisational controls. AP Administrators configure these controls centrally; the system applies them automatically to every invoice before it is released to the approval workflow. Any control breach generates an exception that must be resolved before processing can continue.

---

## Section 2: Business Scenario

Today, controls that prevent duplicate payments, flag invoices from sanctioned vendors, or enforce amount approval thresholds are maintained manually — as spreadsheet checklists, ERP configuration screens, or informal team knowledge. When a duplicate invoice slips through, the organisation makes a double payment. When a vendor is added to a sanctions list, the AP team may not know until compliance raises a query weeks later.

With Variance & Controls Rules, every invoice passes through a configured financial firewall automatically. Duplicate detection rules check every invoice against the full invoice history before it can proceed. Sanctions screening runs in real time against the configured sanctions list. Amount controls compare the invoice total against per-entity and per-supplier limits. Every control check is logged, every breach is surfaced as an exception, and every resolution is auditable — giving AP Managers and Finance Controllers the assurance that no payment has been processed without passing these gates.

---

## Section 3: Key Requirements / Flows

### Duplicate Payment Controls

1. Users can configure **Duplicate Detection Rules** specifying the fields used to identify potential duplicates:
   - Match fields: Invoice Number + Supplier, Invoice Number + Supplier + Amount, Invoice Number + Supplier + Date.
   - Lookback Window: 30, 60, 90, or 180 days (configurable).
   - Action on Detection: Block (Severity = Error) or Flag for Review (Severity = Warning).
2. When a duplicate is detected, the invoice is held with a **Duplicate Detection** exception. The exception card shall show: the duplicate match fields, the original invoice number, original invoice date, and original invoice amount.
3. Users can configure an **Exact Duplicate Block** (same invoice number, same supplier, same amount on the same date) as a System Safety Net that cannot be disabled.

---

### Invoice Amount Controls

4. Users can configure **Invoice Amount Limit** rules specifying a maximum invoice total allowed to proceed without a manual review exception:
   - Scope: Global, per Entity, per Supplier, or per Supplier Category.
   - Currency: the limit applies in the configured currency; invoices in other currencies are converted at the current exchange rate.
   - Action on Breach: Create Exception and route to the configured owner.
5. Users can configure **Invoice Amount Floor** rules — minimum invoice amount below which an invoice is flagged for review (e.g., to catch micro-invoices that may indicate a billing error or fraud pattern).

---

### Sanctions and Compliance Screening

6. Sanctions screening shall run automatically on every invoice against the configured sanctions list source. When a supplier or counterparty appears on the sanctions list, the invoice shall be **blocked immediately** (regardless of other rule outcomes) and a **Sanctions Match** exception shall be generated.
7. Sanctions screening shall be classified as a System Safety Net — it cannot be disabled via the Business Rules interface.
8. The Sanctions Match exception shall show: the matched entity name, the sanctions list source, the match confidence score, and a link to the sanctions list entry.

---

### Fraud Flag Controls

9. Users can configure **Fraud Flag Rules** that trigger an exception when specific risk signals are detected:
   - Bank detail change on a supplier within the last N days (configurable: 7, 14, 30 days).
   - Invoice amount ending in round number above a configured threshold (e.g., all amounts exactly divisible by $1,000 above $10,000).
   - First-time supplier with invoice amount above a configured threshold.
   - Supplier address matches an employee address (requires employee directory integration).
10. Fraud Flag exceptions shall be Severity = Error by default and shall be routed to the configured Fraud Review owner.

---

### Segregation of Duties (SoD) Controls

11. The **Block Self-Approval** SoD control (configured in Global Settings) shall be enforced at this phase — invoices submitted by a user shall be blocked from being approved by the same user, regardless of the approval routing rule.
12. Users can configure additional **SoD Rules** specifying user pairs or roles that cannot both appear in the same invoice's processing chain (e.g., the user who coded the invoice cannot also approve it).

---

### Control Execution Order

13. Controls in Phase 4 shall execute in the following fixed order: (1) Exact Duplicate Block, (2) Sanctions Screening, (3) Fraud Flags, (4) Duplicate Detection Rules, (5) Invoice Amount Controls, (6) SoD Checks. The order is fixed and cannot be changed by users.
14. When a Severity = Error control fires, processing halts at that control. Lower-order controls still execute and their failures are recorded.

---

### Rule Audit Trail

15. Every create, edit, activate, deactivate, and delete action on a Variance & Controls Rule shall generate an entry in the Business Rules Audit Trail.

---

## Section 4: Acceptance Criteria

### Duplicate Detection

1. When an invoice with the same Invoice Number + Supplier is submitted within the configured lookback window, a Duplicate Detection exception is generated showing the original invoice details.
2. The Exact Duplicate Block fires regardless of Active/Inactive status of other duplicate rules — it cannot be disabled.
3. A duplicate flagged as Warning allows the invoice to continue processing with a flag attached. A duplicate flagged as Error halts processing.

### Invoice Amount Controls

4. An Invoice Amount Limit rule fires when the invoice total exceeds the configured limit (in the invoice currency, converted from the rule currency at current exchange rate). The exception is routed to the configured owner.
5. An Invoice Amount Floor rule fires when the invoice total is below the configured minimum. The exception is flagged for review.
6. Entity-scoped amount rules override global rules for invoices belonging to that entity.

### Sanctions Screening

7. When a supplier appears on the sanctions list, the invoice is blocked immediately and a Sanctions Match exception is generated with the matched entity name, list source, confidence score, and list entry link.
8. Sanctions screening cannot be disabled from the Business Rules interface.

### Fraud Flags

9. A bank detail change rule fires when a supplier's bank details were modified within the configured lookback window. The resulting exception is Severity = Error and routed to the Fraud Review owner.
10. A first-time supplier rule fires when the supplier has no prior processed invoices in the system and the invoice amount exceeds the configured threshold.

### SoD Controls

11. An invoice submitted by User A cannot be approved by User A — the approval action is blocked and a SoD violation exception is generated.
12. A configured SoD pair rule (e.g., coder cannot approve) prevents the designated role/user from appearing in both the coding and approval steps of the same invoice.

### Control Order

13. When both a Sanctions Match (Error) and a Duplicate Detection (Error) are triggered for the same invoice, the Sanctions Match appears first in the exception list. Both exceptions are visible and logged.

### Audit Trail

14. Every rule creation, edit, status toggle, and deletion generates an Audit Trail entry with the correct timestamp, user, rule name, action, and before/after values.

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | June 17, 2026 | Product Team | Initial Epic — Duplicate Payment Controls (configurable match fields, lookback window, Exact Duplicate Block as System Safety Net), Invoice Amount Limit and Floor rules with scope hierarchy, Sanctions Screening (System Safety Net, match detail display), Fraud Flag Rules (bank detail change / round-number detection / first-time supplier / address match), SoD Controls (Block Self-Approval + configurable SoD pair rules), fixed control execution order, Business Rules Audit Trail. |

---

> **Out of scope for this Epic:** Payment run duplicate prevention (payment module, not yet built); contract commitment checking; AI-powered fraud anomaly detection (covered under AI Agents — Fraud Detection Agent); Supplier onboarding sanctions pre-check (covered in Supplier Epic).
