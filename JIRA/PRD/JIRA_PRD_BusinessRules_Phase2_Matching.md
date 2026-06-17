# PRD: Business Rules — Phase 2: Matching

---

## Document Header

| Field | Value |
|-------|-------|
| Feature Name | Business Rules — Phase 2: Matching |
| Epic Reference | AP2.0-EPIC-BusinessRules-Phase2-Matching (JIRA/Epic/JIRA_EPIC_BusinessRules_Phase2_Matching.md) |
| Prototype Reference | https://workspace.mohanrajasivaku.replit.app/settings/business-rules/matching |
| PRD Version | v1.0 |
| Author | Product Owner |
| Approved by | Mohan |
| Status | Draft |
| Date | June 17, 2026 |
| Engineering Counterpart | Kaushal |

---

## Section 1 — Feature Overview

Matching Rules define the deterministic logic by which Alevate AP performs 2-way (Invoice ↔ PO) and 3-way (Invoice ↔ PO ↔ GR) matching. AP Administrators configure tolerance bands — by percentage, absolute amount, or both — for price, quantity, and tax fields at global, entity, supplier category, and supplier levels. When invoice lines fall within tolerance, the match is accepted automatically. When lines fall outside tolerance, the system generates a typed variance exception with the full field-level detail. This phase operates after Data Quality Rules (Phase 1) have passed and before Coding & Allocation (Phase 3). It replaces informal, inconsistent tolerance judgements made by individual AP Specialists with a governed, auditable matching standard that applies uniformly across all invoices.

---

## Section 2 — Open Questions

| # | Question | Owner | Target Date | Status |
|---|----------|-------|-------------|--------|
| 1 | Should Match Type be configurable per PO type (standard PO vs. blanket PO vs. framework agreement), or only per document type? | Mohan | TBD | Open |
| 2 | When "Both" (Percentage and Absolute) is the tolerance type, is the rule that the variance must exceed both thresholds to trigger (AND), or just one (OR)? The Epic states "the lesser applies" — confirm this means AND behaviour. | Mohan | TBD | Open |
| 3 | How should the system handle invoices where the PO number is present but the PO is from a different ERP instance (multi-ERP environment)? Should cross-ERP matching be supported in v1.0? | Mohan | TBD | Open |
| 4 | Should partial match handling ("Proceed with Matched Lines") generate a split invoice record in the ERP, or post the matched lines and hold the unmatched lines as a single exception? | Mohan | TBD | Open |
| 5 | Should GR tolerance be configurable separately from Quantity Tolerance, or should they share the same rule configuration? | Mohan | TBD | Open |

---

## Section 3 — Business Scenario

**Current state:** AP Specialists manually compare invoice lines against PO lines and GRs, applying informal judgement about what constitutes an acceptable variance. A 1% price difference on a $10,000 line might be accepted by one Specialist and queried by another. Tolerance standards are not documented, enforcement is inconsistent, and there is no audit trail showing why a variance was accepted or rejected.

**Who the users are:** AP Administrators configure the matching tolerance rules that apply to all invoices. AP Specialists work the exceptions generated when tolerances are breached — reviewing the specific variance, contacting suppliers or procurement, and logging resolutions. AP Managers monitor match rates and tolerance breach patterns to identify supplier or category trends.

**Trigger:** An invoice passes Data Quality Rules (Phase 1). The Matching engine evaluates all active Matching Rules against the invoice's line items, cross-referencing the linked PO and GR data. Lines within tolerance clear. Lines outside tolerance generate exceptions routed to the Resolution Center.

**End state:** Every invoice is matched against a documented, consistent tolerance standard. Variances are caught and logged automatically — no invoice slips through with an unchecked price discrepancy. Exceptions carry the exact field values and delta amounts, giving AP Specialists everything they need to investigate without opening the ERP. Match rate metrics are visible to AP Managers for trend analysis.

---

## Section 4 — Key Requirements / Flows

---

### Flow 1 — Configuring Match Type by Document Type

**Requirement:** AP Administrators set the default Match Type for each invoice document type and can override it at entity and supplier levels.

**Flow Steps:**

1. Administrator navigates to Settings → Business Rules → Phase 2: Matching → Match Type Configuration.
2. A table shows the four document types: Invoice, Credit Note, Debit Note, Self-Billing — each with a current Match Type (3-Way / 2-Way / No Match Required).
3. Administrator changes Invoice → 3-Way Match, Credit Note → No Match Required, Self-Billing → 2-Way Match. Clicks Save.
4. Administrator navigates to the Supplier Overrides section and adds an override: Supplier "Office Supplies Co." → 2-Way Match (this supplier never generates GRs — blanket PO arrangement).
5. On the next Invoice from Office Supplies Co., the 2-Way Match override applies — no Missing GR exception is generated even though the global default for Invoices is 3-Way Match.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/settings/business-rules/matching

---

### Flow 2 — Configuring a Price Tolerance Rule

**Requirement:** AP Administrators configure the acceptable price variance for invoice lines compared to PO agreed prices.

**Flow Steps:**

1. Administrator navigates to Phase 2: Matching → Tolerance Rules → Price Tolerance.
2. Existing global rule: 2% / $100 (Both). Administrator wants to set a higher tolerance for freight invoices.
3. Administrator adds a new rule:
   - **Rule Name:** "Freight Supplier — Price Tolerance"
   - **Tolerance Type:** Percentage
   - **Tolerance Value:** 5%
   - **Scope:** Supplier Category — Logistics & Freight
   - **Currency:** USD
4. Administrator saves. The new rule now appears in the tolerance rule list beneath the global rule.
5. An invoice from a logistics supplier with a 4.1% price variance clears automatically — the supplier category rule (5%) applies and the variance is within tolerance. No exception is generated.
6. An invoice from the same supplier with a 6.2% price variance triggers a Price Variance exception.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/settings/business-rules/matching

---

### Flow 3 — Price Variance Exception Detail

**Requirement:** When a Price Tolerance rule is breached, a Price Variance exception is generated in the Resolution Center with full field-level detail.

**Flow Steps:**

1. Invoice INV-3104 is processed. Line 1: Invoice unit price $8,450 vs. PO agreed price $7,950. Variance: $500 / 6.3% (exceeds 5% tolerance for this supplier).
2. A Price Variance exception is generated and appears in the Resolution Center queue.
3. AP Specialist opens the exception. The detail view shows:
   - Invoice Line #: 1
   - PO Line #: 1
   - Invoice Price: $8,450.00
   - PO Price: $7,950.00
   - Variance Amount: $500.00
   - Variance %: 6.29%
   - Tolerance Applied: 5% (Supplier Category: Logistics & Freight — rule "Freight Supplier — Price Tolerance")
   - Rule That Triggered: "Freight Supplier — Price Tolerance"
4. AP Specialist contacts the supplier, confirms the price increase is valid, selects Resolution Action: Accept Variance, enters reason, and confirms.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/resolution-center

---

### Flow 4 — Partial Match Handling

**Requirement:** When some invoice lines match and others do not, the system applies the configured partial match behaviour.

**Flow Steps:**

1. Invoice INV-3210 has 5 lines. Lines 1–4 match within tolerance. Line 5 has a Quantity Variance (Invoice: 100 units, GR: 80 units — 20% variance, exceeds 5% tolerance).
2. Global partial match setting: **Proceed with Matched Lines**.
3. Lines 1–4 advance to Phase 3 (Coding & Allocation). Line 5 is held with a Quantity Variance exception in the Resolution Center.
4. The Invoice Detail view shows Lines 1–4 as Matched and Line 5 as Exception — with a clear visual indicator.
5. Once Line 5's exception is resolved by the AP Specialist (e.g., Accept Variance — GR correction in transit), Line 5 joins Lines 1–4 in Phase 3.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/settings/business-rules/matching

---

## Section 5 — Acceptance Criteria

### Match Type Configuration

- [ ] Setting the Match Type for each of the four document types (Invoice, Credit Note, Debit Note, Self-Billing) saves correctly.
- [ ] A Supplier-level Match Type override takes precedence over the document-type default for invoices from that supplier.
- [ ] An Entity-level Match Type override takes precedence over both the supplier-level and document-type defaults for invoices in that entity.

### Price Tolerance

- [ ] A Price Tolerance rule with Percentage type correctly passes a line when the price variance is ≤ the configured percentage. Lines with variance above the threshold generate a Price Variance exception.
- [ ] A Price Tolerance rule with Absolute Amount type correctly passes a line when the monetary variance is ≤ the configured amount. Lines above generate an exception.
- [ ] When Both is configured, the rule fires only when the variance exceeds both the percentage and the absolute amount thresholds simultaneously.
- [ ] Entity-scoped tolerance rules apply only to invoices belonging to that entity. Supplier-scoped rules apply only to invoices from that supplier and override entity rules.

### Quantity Tolerance

- [ ] Quantity Tolerance rules behave equivalently to Price Tolerance rules for all tolerance types (Percentage / Absolute / Both).
- [ ] A Missing GR exception is generated when a 3-way match invoice has no corresponding GR in the system.

### Tax Tolerance

- [ ] A Tax Tolerance rule fires when the invoice tax amount differs from the expected tax amount (derived from jurisdiction tax mapping) by more than the configured tolerance.

### Missing PO

- [ ] When a PO-linked invoice has no matching PO found in the system, a Missing PO exception is generated and the invoice is held.

### Exception Detail

- [ ] Every Price Variance exception record contains: Invoice Line #, PO Line #, Invoice Price, PO Price, Variance Amount, Variance %, Tolerance Applied, and Rule Name that triggered the exception.
- [ ] Every Quantity Variance exception record contains: Invoice Line #, GR Line #, Invoice Quantity, GR Quantity, Variance Quantity, Variance %, Tolerance Applied, and Rule Name.
- [ ] Every Missing GR exception record identifies the specific invoice line(s) for which no GR was found.

### Partial Match Handling

- [ ] When "Hold All Lines" is active and at least one line fails matching, the entire invoice is held until all exceptions are resolved.
- [ ] When "Proceed with Matched Lines" is active, only failed lines are held; matched lines advance to Phase 3.
- [ ] The Invoice Detail view correctly shows Matched and Exception status per line when partial match occurs.

### Supplier Override

- [ ] Adding a Supplier Match Override record saves correctly and appears in the override list under the specific supplier.
- [ ] Processing an invoice from that supplier applies the override Match Type / tolerance rather than the global default.

### Audit Trail

- [ ] Every Matching Rule creation, edit, status change, and deletion generates an Audit Trail entry with timestamp, user, rule name, action, and before/after values.

---

## Section 6 — Out of Scope

- GR receipt creation or confirmation UI (ERP-side operation, not within Alevate AP scope).
- Contract-based price validation (planned future phase).
- UOM conversion configuration (covered in Master Data — UOM Conversions Epic).
- Payment discount / early payment terms matching.
- Cross-ERP matching for invoices spanning multiple ERP instances (deferred to a future phase pending open question resolution).

---

## Section 7 — UX Expectations & Interaction Notes

### Validation Rules

| Field / Action | Validation | Error Message |
|----------------|------------|---------------|
| Rule Name | Required, unique within scope | "Rule name is required" / "Rule name already exists" |
| Tolerance Type | Required | "Please select a tolerance type" |
| Tolerance Value — Percentage | Required when type = Percentage or Both; must be 0.01–100 | "Enter a percentage between 0.01 and 100" |
| Tolerance Value — Absolute | Required when type = Absolute or Both; must be > 0 | "Enter an amount greater than zero" |
| Scope | Required | "Please select a scope" |
| Partial Match Handling | Required — must be one of Hold All Lines or Proceed with Matched Lines | N/A (radio control) |

### Interaction Patterns

- The Match Type configuration section uses a simple grid table: rows = document types, columns = current Match Type (dropdown), Entity Overrides (count link), Supplier Overrides (count link). Clicking the override count link opens a side panel listing all overrides for that document type.
- Tolerance rules are displayed in a priority-stacked list: Global rule at the top, then Entity-level rules, then Supplier Category rules, then individual Supplier rules. The most specific matching rule is shown as the "Active Rule" for any given invoice scenario.
- The tolerance type selector (Percentage / Absolute / Both) renders the relevant value input(s): Percentage shows one numeric field with a % suffix; Absolute shows one amount field with currency selector; Both shows both fields.
- Supplier Override rules are accessed from a separate "Supplier Overrides" tab within the Matching Rules configuration, not inline with the tolerance rules.

### Edge Cases & Empty States

- If no Matching Rules are configured (fresh install), all invoices proceed without tolerance checking — a prominent warning banner is displayed: "No matching rules are configured. All invoices will proceed without PO or GR tolerance checking. Add rules to enforce matching standards."
- If a PO linked to an invoice has zero approved lines (PO in Draft status), the matching engine treats this as a Missing PO and generates the corresponding exception — it does not attempt to match against draft PO lines.
- If GR data is delayed (GR has been created in the ERP but not yet synced to Alevate), the matching engine generates a Missing GR exception. When the GR sync completes, the exception is automatically re-evaluated — if the GR now resolves the match, the exception is auto-closed and the invoice advances.

---

## Section 8 — Integration & Dependency Notes

| Dependency | Nature | Impact on Feature | Owner |
|------------|--------|-------------------|-------|
| ERP Integration — PO Sync | PO header and line data (agreed price, quantity, status) is read from the ERP via the integration layer. | Matching accuracy depends on PO data being current. A PO price change in the ERP must sync before the invoice is processed for the correct tolerance to apply. | Engineering |
| ERP Integration — GR Sync | GR data (received quantity, receipt date, receipt status) is read from the ERP via the integration layer. | 3-way match accuracy depends on GR data being current. GR sync latency causes temporary Missing GR exceptions. | Engineering |
| UOM Conversion (Master Data) | When invoice and GR quantities are in different units of measure, the matching engine uses UOM conversion rules from Master Data to normalise quantities before comparison. | If a UOM conversion rule is missing, the matching engine cannot reconcile the quantities and will generate a Quantity Variance exception. | Engineering |
| Resolution Center | Variance exceptions (Price, Quantity, Tax, Missing GR, Missing PO) generated by matching failures surface in the Resolution Center. | Exception routing and notification depend on the Resolution Center exception creation pipeline. | Engineering |
| Currency Exchange Rate Service | Absolute amount tolerances are applied in the rule currency. Invoice amounts in other currencies must be converted at the current exchange rate. | Exchange rate availability affects whether the absolute portion of a "Both" tolerance rule can be evaluated. | Engineering |

---

## Section 9 — Prototype Reference Log

| Version | Date | URL | What Changed | Approved by |
|---------|------|-----|-------------|-------------|
| v1.0 | June 17, 2026 | https://workspace.mohanrajasivaku.replit.app/settings/business-rules/matching | Initial prototype — Match Type configuration (3-way / 2-way / No Match per document type with entity and supplier overrides), Price / Quantity / Tax Tolerance rules (Percentage / Absolute / Both tolerance types, scope hierarchy Global → Entity → Supplier Category → Supplier), match failure exception generation (Price Variance / Quantity Variance / Missing GR / Missing PO) with full detail logging, partial match handling (Hold All Lines / Proceed with Matched Lines), Supplier Match Overrides, Business Rules Audit Trail. | Mohan |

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
