# PRD: Business Rules — Phase 4: Variance & Controls

---

## Document Header

| Field | Value |
|-------|-------|
| Feature Name | Business Rules — Phase 4: Variance & Controls |
| Epic Reference | AP2.0-EPIC-BusinessRules-Phase4-VarianceControls (JIRA/Epic/JIRA_EPIC_BusinessRules_Phase4_VarianceControls.md) |
| Prototype Reference | https://workspace.mohanrajasivaku.replit.app/settings/business-rules/variance-controls |
| PRD Version | v1.0 |
| Author | Product Owner |
| Approved by | Mohan |
| Status | Draft |
| Date | June 17, 2026 |
| Engineering Counterpart | Kaushal |

---

## Section 1 — Feature Overview

Variance & Controls Rules form the financial firewall that every invoice must pass before entering the approval workflow. Operating after matching (Phase 2) and coding (Phase 3), this phase enforces invoice-level financial integrity: detecting duplicates, enforcing amount controls, screening against sanctions lists, flagging fraud signals, and checking segregation of duties. Unlike the field-level validation of Phases 1–3, Phase 4 evaluates the invoice as a whole — comparing it against configured organisational controls and historical payment data. Any control breach generates a typed exception that must be resolved before the invoice can proceed. Some controls (Exact Duplicate Block, Sanctions Screening) are System Safety Nets that cannot be disabled.

---

## Section 2 — Open Questions

| # | Question | Owner | Target Date | Status |
|---|----------|-------|-------------|--------|
| 1 | Should the sanctions list be maintained internally within Alevate, sourced from an external sanctions screening API (e.g., World-Check, Dow Jones), or both? | Mohan | TBD | Open |
| 2 | Should the "Supplier address matches employee address" fraud flag require a full directory sync, or should it use an optional manual employee address upload? | Mohan | TBD | Open |
| 3 | Should Phase 4 controls re-evaluate automatically when an exception is resolved and the invoice is reprocessed, or only on initial processing? | Mohan | TBD | Open |
| 4 | Should the SoD pair rules allow exceptions granted by a specific approver role (e.g., a CFO can override a SoD violation by explicit approval)? | Mohan | TBD | Open |
| 5 | Should the Exact Duplicate Block lookback window be configurable (e.g., 90 days vs. lifetime), or always query the full invoice history? | Mohan | TBD | Open |

---

## Section 3 — Business Scenario

**Current state:** Financial controls that prevent duplicate payments, flag invoices from sanctioned vendors, or enforce amount approval thresholds are maintained manually — as spreadsheet checklists, ERP-side configuration, or informal team knowledge. When a duplicate invoice slips through, the organisation makes a double payment. When a vendor is added to a sanctions list, the AP team may not know for weeks. When a user who submitted an invoice also approves it, the SoD violation goes undetected. There is no systematic enforcement — only periodic audits after the fact.

**Who the users are:** AP Administrators configure the controls. AP Specialists and AP Managers resolve the exceptions generated when controls fire. Finance Controllers and Compliance Officers review the Sanctions Match and Fraud Flag exceptions before they can be overridden. The system itself enforces the Exact Duplicate Block and Sanctions Screening as non-bypassable System Safety Nets.

**Trigger:** An invoice passes the Coding & Allocation phase (Phase 3). The Variance & Controls engine evaluates all active controls in the fixed execution order. Any breach generates an exception and halts processing at that control point. Remaining controls still execute and log their results.

**End state:** Every invoice passes through a documented, auditable financial firewall before reaching a human approver. Duplicate invoices are caught before payment. Sanctioned vendors are blocked at the system level. Fraud signals are surfaced for review. SoD violations are prevented. Finance Controllers can demonstrate to auditors that these controls were in place and enforced on every invoice processed.

---

## Section 4 — Key Requirements / Flows

---

### Flow 1 — Duplicate Detection Rule Configuration

**Requirement:** AP Administrators configure the fields and lookback window used to identify potential duplicate invoices.

**Flow Steps:**

1. Administrator navigates to Settings → Business Rules → Phase 4: Variance & Controls → Duplicate Detection.
2. The Exact Duplicate Block (System Safety Net) is shown at the top as always-active and non-configurable: "Invoice Number + Supplier + Amount + Date — blocks exact duplicates at all times."
3. Administrator configures a second duplicate detection rule:
   - **Match Fields:** Invoice Number + Supplier + Amount (date not required)
   - **Lookback Window:** 90 days
   - **Severity:** Warning
   - **Action:** Flag for Review
4. Administrator saves. On the next invoice where INV-2901 from Supplier A for $12,400 is received and an invoice INV-2901 from Supplier A for $12,400 already exists within the last 90 days (different date), the rule fires with Severity = Warning.
5. The invoice receives a Duplicate Detection warning flag. It continues processing but the flag is visible in the Invoice Detail and Resolution Center.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/settings/business-rules/variance-controls

---

### Flow 2 — Invoice Amount Control

**Requirement:** AP Administrators set maximum and minimum invoice amount limits that trigger exceptions when breached.

**Flow Steps:**

1. Administrator configures an Invoice Amount Limit rule:
   - **Rule Name:** "High Value Invoice — Controller Review"
   - **Limit Type:** Maximum
   - **Amount:** $250,000
   - **Currency:** USD
   - **Scope:** Global
   - **Action:** Create Exception — route to Finance Controller (role)
2. An invoice for $312,000 is processed. The amount exceeds $250,000. An Invoice Amount exception is generated and routed to the Finance Controller.
3. Administrator also configures a floor rule:
   - **Rule Name:** "Micro Invoice — Suspicious Amount Floor"
   - **Limit Type:** Minimum
   - **Amount:** $10
   - **Scope:** Global
   - **Action:** Flag for Review — route to AP Manager (role)
4. An invoice for $7.50 triggers the floor rule with a warning flag.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/settings/business-rules/variance-controls

---

### Flow 3 — Sanctions Match Exception

**Requirement:** When a supplier or counterparty appears on the sanctions list, the invoice is blocked immediately and a Sanctions Match exception is generated.

**Flow Steps:**

1. Invoice INV-3501 arrives from Supplier "Zenith Trading Co."
2. Phase 4 sanctions screening runs. "Zenith Trading Co." is found on the OFAC SDN List (match confidence: 94%).
3. The invoice is immediately blocked. A Sanctions Match exception is generated with:
   - Matched Entity: "Zenith Trading Co."
   - Sanctions List: OFAC SDN List
   - Match Confidence: 94%
   - List Entry: [link to the entry]
4. The exception is routed to the Compliance Officer (role). An email notification is sent.
5. Compliance Officer reviews the match. Determines it is a false positive (different entity, same name). Resolves with: Resolution Action = Override, Reason = "Confirmed not the same entity. Supporting documentation in SharePoint. Approved by CFO."
6. The invoice is released from the block and continues to Phase 5.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/resolution-center

---

### Flow 4 — Fraud Flag Rule — Bank Detail Change

**Requirement:** When a supplier's bank details have been changed recently, the next invoice from that supplier is flagged for heightened review.

**Flow Steps:**

1. Supplier "Global Logistics Partners" had their bank account updated in Alevate 5 days ago.
2. A fraud flag rule is configured: "Supplier bank details changed within last 14 days — flag invoice."
3. Invoice INV-3602 from Global Logistics Partners is processed in Phase 4. The bank detail change lookback check fires (5 days < 14 days). A Fraud Flag exception is generated — Severity = Error.
4. The exception is routed to the Fraud Review owner (AP Manager + Finance Controller roles).
5. Finance Controller reviews, confirms the bank change was legitimate (supplier submitted a Change of Banking Details form — verified via callback). Resolves: Override — "Bank change verified via call-back procedure. Approved by FC."

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/resolution-center

---

### Flow 5 — Segregation of Duties Enforcement

**Requirement:** An invoice submitted by a user cannot be approved by the same user. Additional SoD pair rules can be configured.

**Flow Steps:**

1. AP Specialist "Sarah Chen" submits Invoice INV-3710 (manually created invoice for a utility bill).
2. The invoice enters the approval workflow. The routing rule assigns it to the AP Manager role. Sarah Chen is a member of the AP Manager role.
3. Phase 4 SoD check runs. Sarah Chen is identified as both the submitter and a potential approver.
4. A SoD exception is generated: "Block Self-Approval — submitter Sarah Chen cannot approve this invoice."
5. The workflow engine excludes Sarah Chen from the approver pool for this invoice. The invoice is routed to the next available AP Manager who is not Sarah Chen.
6. The SoD exception is logged in the invoice audit trail as automatically resolved.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/settings/business-rules/variance-controls

---

## Section 5 — Acceptance Criteria

### Duplicate Detection

- [ ] The Exact Duplicate Block (same Invoice Number + Supplier + Amount + Date) fires for every matching invoice regardless of Duplicate Detection rule configuration — it cannot be disabled.
- [ ] A Duplicate Detection rule with Severity = Error halts invoice processing and generates an exception in the Resolution Center.
- [ ] A Duplicate Detection rule with Severity = Warning attaches a flag to the invoice and allows processing to continue.
- [ ] The Duplicate Detection exception card in the Resolution Center shows: original invoice number, original invoice date, original invoice amount, and the matched fields.

### Invoice Amount Controls

- [ ] An Invoice Amount Limit (Maximum) rule generates an exception and routes it to the configured owner when the invoice total exceeds the limit (converted from rule currency if needed).
- [ ] An Invoice Amount Floor (Minimum) rule generates a warning flag when the invoice total is below the minimum.
- [ ] Entity-scoped amount rules override global rules for invoices belonging to that entity. Supplier-scoped rules override entity rules for invoices from that supplier.

### Sanctions Screening

- [ ] When a supplier matches the sanctions list (any configured source), the invoice is blocked immediately regardless of all other rule outcomes.
- [ ] The Sanctions Match exception shows: matched entity name, sanctions list source, match confidence score, and a link to the list entry.
- [ ] Sanctions screening cannot be disabled from the Business Rules interface — the toggle is display-only with an informational label "System Safety Net — always active."

### Fraud Flags

- [ ] A bank detail change rule fires when the supplier's bank details were modified within the configured lookback window (e.g., 14 days). The generated exception is Severity = Error and routed to the Fraud Review owner.
- [ ] A first-time supplier rule fires when no prior approved invoice exists for the supplier in the system and the invoice amount exceeds the configured threshold.
- [ ] Fraud Flag exceptions are always Severity = Error — they cannot be configured as Warning.

### SoD Controls

- [ ] An invoice where the submitter is also in the approver pool has the submitter excluded from the approver pool automatically. A SoD log entry is added to the invoice audit trail.
- [ ] A configured SoD pair rule (e.g., coder cannot approve) prevents the designated role from appearing in both specified steps of the same invoice's processing chain.

### Control Execution Order

- [ ] The fixed control execution order is: (1) Exact Duplicate Block, (2) Sanctions Screening, (3) Fraud Flags, (4) Duplicate Detection Rules, (5) Invoice Amount Controls, (6) SoD Checks. Controls execute in this order regardless of user-defined rule priority within each category.
- [ ] When a Severity = Error control fires at step (2), controls at steps (3)–(6) still execute and log their results. The invoice is held by the first Error encountered.

### Audit Trail

- [ ] Every Variance & Controls rule creation, edit, status toggle, and deletion generates an Audit Trail entry with timestamp, user, rule name, action, and before/after values.
- [ ] System Safety Net controls (Exact Duplicate Block, Sanctions Screening) are present in the Audit Trail as read-only entries showing their always-active status.

---

## Section 6 — Out of Scope

- Payment run duplicate prevention (payment module — not yet built).
- Contract commitment budget checking.
- AI-powered fraud anomaly detection (covered under AI Agents — Fraud Detection Agent in a future Epic).
- Supplier onboarding sanctions pre-check (covered in Supplier 360 / Supplier Onboarding Epic).
- External sanctions list subscription management (covered as a separate integration configuration item).

---

## Section 7 — UX Expectations & Interaction Notes

### Validation Rules

| Field / Action | Validation | Error Message |
|----------------|------------|---------------|
| Duplicate Rule — Match Fields | At least one match field required | "Select at least one field to match on" |
| Duplicate Rule — Lookback Window | Required; must be 1–180 days | "Enter a lookback window between 1 and 180 days" |
| Amount Limit Rule — Amount | Required; must be > 0 | "Enter an amount greater than zero" |
| Fraud Flag — Bank Detail Lookback | Required; must be 7, 14, or 30 days | N/A (radio selector) |
| Fraud Flag — First-Time Supplier Threshold | Required when rule is active; must be > 0 | "Enter a threshold amount greater than zero" |
| SoD Pair Rule — Role 1 and Role 2 | Both required; must be different roles | "Select two different roles for the SoD pair" |

### Interaction Patterns

- The Phase 4 configuration page is divided into sections: Duplicate Detection, Invoice Amount Controls, Sanctions Screening, Fraud Flags, and Segregation of Duties. Each section is a collapsible panel with an Active/Inactive toggle at the header level (except System Safety Net sections, which have no toggle).
- System Safety Net sections (Exact Duplicate Block, Sanctions Screening) are visually distinguished with a lock icon and a label "System Safety Net — cannot be disabled." Their content is display-only.
- The control execution order is shown as a numbered, read-only visual flow at the top of the Phase 4 configuration page — helping Administrators understand the sequence in which controls fire.
- The Fraud Flags section shows each flag type as a toggle card: when enabled, a configuration panel expands below the toggle to capture the rule parameters (lookback window, threshold amount).

### Edge Cases & Empty States

- If no configurable controls are active (only the two System Safety Nets), a banner displays: "Only System Safety Nets are active. Configure additional controls to enforce amount limits, fraud flags, and SoD policies."
- If a Sanctions Match exception is raised for an invoice from a supplier that has been a regular vendor for 3+ years (no prior issues), the exception still blocks the invoice — there is no whitelist bypass. The Compliance Officer must review and override manually.
- If the sanctions list source is unavailable at the time of invoice processing (API timeout or data feed delay), the invoice is placed in a "Sanctions Screening Pending" hold state rather than being allowed to proceed. It is re-evaluated once the service recovers.

---

## Section 8 — Integration & Dependency Notes

| Dependency | Nature | Impact on Feature | Owner |
|------------|--------|-------------------|-------|
| Invoice History Store | Duplicate Detection queries the full historical invoice store. | Duplicate detection accuracy depends on the completeness and accuracy of historical invoice records in Alevate's store (including invoices migrated from legacy systems). | Engineering |
| Sanctions Screening Service | Sanctions Match checks supplier data against the configured sanctions list source. | If the sanctions service is unavailable, invoices cannot proceed (they are held in "Sanctions Screening Pending"). | Engineering |
| Supplier Master — Bank Details | Fraud Flag (bank detail change) depends on the Supplier Master recording when bank details were last changed. | The bank detail change timestamp must be maintained accurately in the Supplier Master for this control to function correctly. | Engineering |
| User Directory / Org Chart | SoD checks (Block Self-Approval, SoD pair rules) require access to the current user directory and role assignments. | Stale user-role data would cause SoD checks to fail silently or produce incorrect results. | Engineering |
| Phase 3 — Coding & Allocation | Phase 4 controls execute after Phase 3 completes. If a Phase 3 exception (Uncoded Line) is open, Phase 4 controls are not evaluated until it is resolved. | Uncoded Line exceptions in Phase 3 delay Phase 4 control enforcement. | Engineering |

---

## Section 9 — Prototype Reference Log

| Version | Date | URL | What Changed | Approved by |
|---------|------|-----|-------------|-------------|
| v1.0 | June 17, 2026 | https://workspace.mohanrajasivaku.replit.app/settings/business-rules/variance-controls | Initial prototype — Phase 4 configuration page with collapsible sections (Duplicate Detection / Invoice Amount Controls / Sanctions Screening / Fraud Flags / SoD), System Safety Net lock display (Exact Duplicate Block + Sanctions Screening), fixed control execution order visual, Duplicate Detection rule builder (match fields + lookback + severity), Invoice Amount Limit and Floor rules, Fraud Flag toggle cards (bank detail / round number / first-time supplier / address match), SoD pair rule builder, Audit Trail integration. | Mohan |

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
