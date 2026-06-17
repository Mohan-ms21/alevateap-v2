# PRD: Business Rules — Phase 5: Auto Approval

---

## Document Header

| Field | Value |
|-------|-------|
| Feature Name | Business Rules — Phase 5: Auto Approval |
| Epic Reference | AP2.0-EPIC-BusinessRules-Phase5-AutoApproval (JIRA/Epic/JIRA_EPIC_BusinessRules_Phase5_AutoApproval.md) |
| Prototype Reference | https://workspace.mohanrajasivaku.replit.app/settings/business-rules/auto-approval |
| PRD Version | v1.0 |
| Author | Product Owner |
| Approved by | Mohan |
| Status | Draft |
| Date | June 17, 2026 |
| Engineering Counterpart | Kaushal |

---

## Section 1 — Feature Overview

Auto Approval Rules define the conditions under which invoices are approved automatically — without any human intervention — in Rules Only mode. After passing Phases 1–4, an invoice is evaluated against all active Auto Approval Rules. If it meets the configured conditions (amount within threshold, supplier in a trusted tier, 3-way match passed, no open exceptions), it is auto-approved immediately and advances directly to ERP posting. Invoices that do not qualify route to Phase 6 for human approval. Exclusion Rules provide a secondary safety gate, unconditionally preventing auto-approval for high-risk scenarios (first-time suppliers, recent bank detail changes, always-human thresholds). All Auto Approval activity is bounded by the Global Settings Safety Nets (daily value and transaction count limits), which act as system-wide circuit breakers that cannot be overridden at the rule level.

---

## Section 2 — Open Questions

| # | Question | Owner | Target Date | Status |
|---|----------|-------|-------------|--------|
| 1 | Should the Auto Approval amount threshold be configurable per currency, or always denominated in the base currency with conversion at processing time? | Mohan | TBD | Open |
| 2 | Should the Supplier Trust Tier (Bronze / Silver / Gold / Platinum) be set manually by the AP Administrator, or derived automatically from historical performance metrics (on-time delivery rate, exception rate)? | Mohan | TBD | Open |
| 3 | Should auto-approved invoices be surfaced in the Approvals page for post-approval visibility, or only in the Invoice List with an "Auto-Approved" status badge? | Mohan | TBD | Open |
| 4 | When the daily Safety Net circuit breaker is triggered, should in-progress auto-approvals already evaluated (but not yet committed) be allowed to complete, or rolled back? | Mohan | TBD | Open |
| 5 | Should the STP Rate metric (Straight-Through Processing Rate) include invoices auto-approved by AI Agents mode, or only rules-based auto-approvals? | Mohan | TBD | Open |

---

## Section 3 — Business Scenario

**Current state:** Every invoice — regardless of its value, the supplier's track record, or the quality of its match — requires at least one human to open it and click "Approve." An AP Manager spends the same time and attention approving a $47 utility invoice from a trusted, decade-long supplier with a perfect 3-way match as they do approving a $450,000 capital expenditure invoice from a new vendor with an open price variance. This creates approval bottlenecks, delays ERP posting for routine invoices, and prevents AP teams from concentrating review effort on the invoices that actually present risk.

**Who the users are:** AP Administrators configure Auto Approval Rules — defining the criteria for what constitutes a "safe to auto-approve" invoice for the organisation. Finance Controllers set the Exclusion Rules and review the daily Safety Net metrics to ensure the circuit breaker is functioning. AP Managers monitor the STP Rate and investigate any anomalies in the auto-approved invoice set.

**Trigger:** An invoice passes Phases 1–4 with no open exceptions. The Auto Approval engine evaluates all active rules in priority order. The first matching rule triggers auto-approval (subject to Exclusion Rules and Safety Net limits). If no rule matches or an exclusion applies, the invoice routes to Phase 6.

**End state:** Routine, low-risk invoices are approved and posted without consuming human review time. AP teams focus exclusively on invoices that present genuine risk or require judgement. The STP Rate is visible and trending upward as the rule set matures. Finance Controllers can demonstrate to auditors that every auto-approved invoice met a documented set of criteria — with the rule name and evaluated condition values in the approval record.

---

## Section 4 — Key Requirements / Flows

---

### Flow 1 — Creating an Auto Approval Rule

**Requirement:** AP Administrators define the conditions under which an invoice qualifies for automatic approval.

**Flow Steps:**

1. Administrator navigates to Settings → Business Rules → Phase 5: Auto Approval.
2. The Auto Approval Rules list shows all existing rules with Name, Condition summary, Priority, Scope, and Status.
3. Administrator clicks **Add Rule**. The rule builder opens.
4. Administrator configures:
   - **Rule Name:** "Trusted Supplier — Low Value Auto-Approve"
   - **Conditions (all must match):**
     - Invoice Total Amount ≤ $5,000 (USD)
     - Supplier Trust Tier: Gold or Platinum
     - Match Result: 3-Way Match Passed
     - Open Exceptions Count: 0
     - Document Type: Invoice
   - **Priority:** 20
   - **Scope:** Global
5. Administrator saves. The rule appears in the list as Active, Priority 20.
6. The next invoice from a Gold-tier supplier for $4,200 with a clean 3-way match and no exceptions is auto-approved. Status updates to "Approved." A system approval record is logged in the Approval tab.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/settings/business-rules/auto-approval

---

### Flow 2 — Viewing an Auto-Approved Invoice

**Requirement:** The auto-approval event is fully traceable — the approval record in the Invoice Detail shows the rule name, evaluated conditions, and a System label.

**Flow Steps:**

1. AP Manager opens Invoice INV-3815 (status: Approved, amount: $4,200, supplier: Office Supplies Co.).
2. Manager navigates to the Approval tab. The approval chain shows a single approval step:
   - **Approver:** System (Auto-Approved)
   - **Timestamp:** June 17, 2026, 09:14:32
   - **Rule Applied:** "Trusted Supplier — Low Value Auto-Approve"
   - **Conditions Evaluated:**
     - Invoice Total ≤ $5,000: PASS ($4,200)
     - Supplier Trust Tier Gold or Platinum: PASS (Gold)
     - 3-Way Match Passed: PASS
     - Open Exceptions: PASS (0 exceptions)
     - Document Type = Invoice: PASS
   - **Label:** System Auto-Approved
3. Manager is satisfied the auto-approval was correct and does not intervene.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 3 — Configuring Exclusion Rules

**Requirement:** AP Administrators configure conditions that unconditionally prevent auto-approval, routing the invoice to Phase 6 regardless of any matching Auto Approval Rule.

**Flow Steps:**

1. Administrator navigates to the Exclusion Rules section within Phase 5: Auto Approval.
2. Administrator enables the following exclusions:
   - First-time supplier (no prior approved invoices): **Enabled**
   - Supplier bank details changed within: **14 days** — **Enabled**
   - Always-human threshold — Invoice total above: **$25,000** — **Enabled**
   - Invoice has any Phase 4 flag (even Warning): **Enabled**
3. Administrator saves.
4. An invoice from a Gold-tier supplier for $4,800 (would meet the "Trusted Supplier — Low Value Auto-Approve" rule) arrives. The supplier had their bank account updated 8 days ago (< 14 day exclusion).
5. The Auto Approval engine evaluates: Exclusion Rule "Supplier bank details changed within 14 days" applies. Invoice is routed to Phase 6 for human approval — the auto-approval rule is not applied.
6. The invoice's Phase 6 routing record notes: "Auto-approval bypassed — Exclusion: Supplier bank details changed 8 days ago."

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/settings/business-rules/auto-approval

---

### Flow 4 — Safety Net Circuit Breaker

**Requirement:** When the daily auto-approval value or transaction count limit is reached, all further auto-approvals are suspended for the day and excess invoices route to Phase 6.

**Flow Steps:**

1. Global Settings Auto-Approval Safety Nets: Max Daily Value = $100,000 / Max Daily Count = 50 / Fallback = AP Manager Group.
2. By 2:30 PM, 49 invoices totalling $97,400 have been auto-approved today.
3. Invoice INV-3901 ($4,200, qualifies for auto-approval) is evaluated. Approving it would bring the daily total to $101,600 — exceeding $100,000.
4. The circuit breaker fires. INV-3901 is routed to Phase 6 (AP Manager Group). A notification is sent to AP Manager Group: "Daily auto-approval value limit reached ($100,000). Remaining invoices require manual approval today."
5. An alert banner appears on the Auto Approval Rules page: "Circuit breaker active — Daily limit reached at 14:31. Remaining invoices today: routed to AP Manager Group. Resets at 00:00 server time."
6. All subsequent invoices processed today that would otherwise qualify for auto-approval are routed to Phase 6 — the circuit breaker remains active until midnight.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/settings/business-rules/auto-approval

---

## Section 5 — Acceptance Criteria

### Rule Creation

- [ ] Creating an Auto Approval Rule with at least one condition and a Priority value saves correctly. The rule appears in the list with correct Name, Priority, Scope, and Status.
- [ ] Saving a rule with a duplicate Name returns "Rule name already exists" and blocks save.
- [ ] Priority ordering is enforced — rules are evaluated in ascending integer order (1 = first evaluated).

### Rule Execution

- [ ] An invoice meeting all conditions of the highest-priority active Auto Approval Rule is approved automatically. Status updates to Approved. A system approval record is logged in the Approval tab with the rule name and all evaluated condition values.
- [ ] An invoice that does not meet any Auto Approval Rule's conditions proceeds to Phase 6 without being auto-approved.
- [ ] An invoice that is auto-approved bypasses Phase 6 entirely and advances directly to ERP Posting.

### System Approval Record

- [ ] The Approval tab on an auto-approved invoice shows: Approver = "System (Auto-Approved)", timestamp, rule name applied, each condition evaluated with PASS/FAIL result and the actual value, and a "System Auto-Approved" label.
- [ ] The system approval record is immutable — it cannot be edited by any user after creation.

### Exclusion Rules

- [ ] An invoice from a first-time supplier is routed to Phase 6 even when it meets all conditions of a matching Auto Approval Rule. The routing record notes the exclusion reason.
- [ ] An invoice where the supplier's bank details were changed within the configured lookback window is excluded from auto-approval and routed to Phase 6.
- [ ] An invoice exceeding the always-human threshold is excluded from auto-approval regardless of all other conditions.
- [ ] An invoice with any Phase 4 flag (even Severity = Warning) is excluded from auto-approval when the Phase 4 flag exclusion is enabled.
- [ ] Exclusion rules take precedence over all Auto Approval Rules — no matching Auto Approval Rule can override an active exclusion.

### Safety Net Enforcement

- [ ] When approving an invoice would cause the cumulative daily auto-approval value to exceed the configured limit, the invoice is routed to Phase 6. The Fallback Assignee receives a notification.
- [ ] When approving an invoice would cause the daily transaction count to exceed the configured limit, the same routing and notification behaviour applies.
- [ ] The circuit breaker alert banner on the Auto Approval Rules page shows the correct current daily totals vs. limits and the time the circuit breaker activated.
- [ ] The circuit breaker resets at 00:00 server time. Auto-approval resumes normally the following day.
- [ ] Safety Net configuration cannot be edited from the Business Rules interface — a link is provided to Global Settings → Approval Governance.

### STP Rate Metric

- [ ] The STP Rate metric shows the correct percentage of invoices auto-approved for the 7, 30, and 90 day periods.
- [ ] Filtering by entity updates the STP Rate to reflect only invoices from that entity.
- [ ] The metric counts only rules-based auto-approvals in Rules Only mode (not AI agent auto-approvals unless specified per open question resolution).

### Audit Trail

- [ ] Every Auto Approval Rule or Exclusion Rule creation, edit, status toggle, and deletion generates an Audit Trail entry with timestamp, user, rule name, action, and before/after values.

---

## Section 6 — Out of Scope

- AI agent confidence-based auto-approval (configured in Global Settings AI mode — this PRD covers Rules Only mode auto-approval rules only).
- Batch auto-approval processing UI (all auto-approval is event-driven per invoice).
- Retroactive rule application to historical invoices already posted to the ERP.
- Payment scheduling and payment run initiation post-approval.
- Mobile push notifications for AP Managers when the circuit breaker activates.

---

## Section 7 — UX Expectations & Interaction Notes

### Validation Rules

| Field / Action | Validation | Error Message |
|----------------|------------|---------------|
| Rule Name | Required, unique within scope | "Rule name is required" / "Rule name already exists" |
| Conditions | At least one condition required | "Add at least one condition for the auto-approval rule" |
| Amount Threshold | Required when Amount condition is used; must be > 0 | "Enter an amount greater than zero" |
| Priority | Required; must be a positive integer | "Enter a positive integer priority" |
| Exclusion — Always-Human Threshold | Required when enabled; must be > 0 | "Enter an amount greater than zero" |
| Exclusion — Bank Detail Lookback | Required when enabled; must be 7–90 days | "Enter a lookback window between 7 and 90 days" |

### Interaction Patterns

- The Auto Approval Rules list is divided into two tabs: **Auto Approval Rules** and **Exclusion Rules**. The current Safety Net status (active/circuit breaker) is shown as an alert strip between the page header and the tabs when limits are approaching (>80% consumed) or breached.
- The STP Rate metric is shown as a prominent KPI card at the top of the page (outside the tabs), always visible, with 7/30/90 day period selector and entity filter.
- Auto Approval Rule conditions are displayed in the rule list as a summary tag row (e.g., "≤ $5,000 | Gold+ | 3-Way Match | No Exceptions | Invoice") — giving the Administrator a quick read of what the rule covers without opening the rule.
- The Exclusion Rules tab shows each exclusion type as a toggle card. When enabled, a configuration panel expands. When disabled, the card is shown with reduced opacity.
- The circuit breaker alert banner (when active) uses a red/amber colour scheme and includes: current daily value total, daily value limit, current transaction count, transaction count limit, time the breaker was triggered, and the Fallback Assignee currently receiving invoices.

### Edge Cases & Empty States

- If no Auto Approval Rules are configured (fresh install), the page shows: "No auto-approval rules configured. All invoices will require human approval. Add rules to enable straight-through processing." with an "Add Rule" call-to-action and the STP Rate showing 0%.
- If all Auto Approval Rules are Inactive, the same empty state message applies and a note clarifies: "You have X inactive rules — activate them to enable auto-approval."
- If an invoice is auto-approved and subsequently an AP Manager manually withdraws it back to "Needs Review" or "Pending Approval" (via the Invoice List bulk action), the auto-approval record is invalidated and a new human approval chain is triggered via Phase 6 routing.

---

## Section 8 — Integration & Dependency Notes

| Dependency | Nature | Impact on Feature | Owner |
|------------|--------|-------------------|-------|
| Phases 1–4 (Business Rules Engine) | Auto Approval only evaluates invoices that have cleared all Phases 1–4 with no open exceptions. | Any unresolved exception from Phases 1–4 prevents Phase 5 evaluation. | Engineering |
| Global Settings — Auto-Approval Safety Nets | Daily value and transaction count limits are configured in Global Settings Approval Governance. | Auto Approval Rules must query the Safety Net limits and current-day totals at the time each invoice is evaluated. | Engineering |
| Supplier Master — Trust Tier | The Supplier Trust Tier condition reads from the Supplier Master. | If the Trust Tier field is unpopulated for a supplier (default = Bronze), the rule will only match if the rule is configured to include Bronze tier. | Engineering |
| Approval Engine | Auto-approval generates a system approval record and triggers the ERP Posting step via the Approval Engine. | The Approval Engine must accept system-generated approvals (not requiring a user ID) as valid approvals for posting purposes. | Engineering |
| ERP Posting Engine | Auto-approved invoices advance to ERP Posting after the system approval record is created. | ERP Posting Engine availability determines how quickly auto-approved invoices are posted. | Engineering |

---

## Section 9 — Prototype Reference Log

| Version | Date | URL | What Changed | Approved by |
|---------|------|-----|-------------|-------------|
| v1.0 | June 17, 2026 | https://workspace.mohanrajasivaku.replit.app/settings/business-rules/auto-approval | Initial prototype — Auto Approval Rules list with STP Rate KPI card (7/30/90 day), rule builder (Amount / Trust Tier / Match Result / Exception Count / Document Type / Entity conditions), priority ordering, Exclusion Rules tab (first-time supplier / bank detail change / always-human threshold / Phase 4 flag exclusions), Safety Net circuit breaker alert banner, system approval record in Invoice Approval tab (rule name + evaluated conditions), Business Rules Audit Trail. | Mohan |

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
