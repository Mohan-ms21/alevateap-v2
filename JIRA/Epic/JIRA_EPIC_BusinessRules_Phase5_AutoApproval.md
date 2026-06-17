# Epic: Business Rules — Phase 5: Auto Approval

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

JIRA/PRD/JIRA_PRD_BusinessRules_Phase5_AutoApproval.md

## Linked Prototype

https://workspace.mohanrajasivaku.replit.app/settings/business-rules/auto-approval

---

## Scope Note

This Epic covers Phase 5 of the Business Rules engine — Auto Approval Rules. These rules define the conditions under which invoices are automatically approved without human intervention in Rules Only mode. Auto Approval Rules apply after Matching (Phase 2), Coding (Phase 3), and Variance & Controls (Phase 4) have all passed, and before the Approval Routing (Phase 6) step. In AI Assisted and AI Agents modes, Auto Approval Rules co-exist with agent confidence thresholds (configured in Global Settings).

---

## Section 1: Feature Overview

Auto Approval Rules enable straight-through processing (STP) for invoices that meet all configured criteria — removing the need for a human to touch routine, low-risk invoices. AP Administrators configure rules specifying which invoices qualify for automatic approval: by amount threshold, supplier trust tier, match quality, PO coverage, and absence of exceptions. Invoices that qualify are approved immediately after Phase 4 controls pass, with a system-generated approval record logged in the audit trail. Invoices that do not qualify are routed to the Approval Routing engine (Phase 6) for human approval.

---

## Section 2: Business Scenario

Today, every invoice — regardless of value, supplier history, or match quality — requires at least one human to open it and click "Approve." An AP Manager spends the same cognitive effort approving a $47 utility invoice from a trusted long-term supplier with a perfect 3-way match as they do approving a $500,000 capital expenditure invoice from a new vendor with a price variance. This wastes time, creates approval bottlenecks, and delays ERP posting for invoices that present no real risk.

With Auto Approval Rules, the AP Administrator configures that invoices below $5,000, from suppliers with a trust tier of Gold or Platinum, with a 3-way match confidence of 100%, and no open exceptions, are automatically approved. These invoices are processed, coded, and posted to the ERP without any human touchpoint. AP teams focus their review capacity on invoices that actually warrant human attention. The system-generated approval record provides the same audit evidence as a human approval for compliance purposes.

---

## Section 3: Key Requirements / Flows

### Auto Approval Rule Structure

1. Each Auto Approval Rule shall consist of:
   - **Rule Name** — free text, required, unique.
   - **Description** — optional free text.
   - **Conditions** — all conditions must be met (implicit AND) for the rule to trigger auto-approval:
     - Invoice Total Amount ≤ configured threshold (in the rule currency).
     - Supplier Trust Tier (Bronze / Silver / Gold / Platinum — configurable via Supplier master).
     - Match Result (3-Way Match Passed / 2-Way Match Passed / Any Match / No Match Required).
     - Open Exceptions Count = 0 (no unresolved exceptions from Phases 1–4).
     - Document Type (Invoice / Credit Note / Debit Note / Self-Billing — multi-select).
     - Entity (specific legal entity or Global).
   - **Priority** — integer, controls execution order. First matching rule applies.
   - **Scope** — Global or Entity-specific.
   - **Active / Inactive** toggle.
   - **Daily Safety Net Override** — when enabled, the rule respects the Global Settings Auto-Approval Safety Nets (daily value limit and transaction count limit). When disabled for a specific rule, the safety nets still apply (they are always-on).

---

### Auto Approval Execution

2. After Phase 4 controls pass, the system shall evaluate all active Auto Approval Rules in priority order. The first matching rule triggers auto-approval.
3. When an invoice is auto-approved, the system shall:
   - Set the invoice status to **Approved**.
   - Generate a system approval record in the invoice's Approval tab, logging: timestamp, rule name that triggered the approval, all condition values evaluated, and a "System Auto-Approved" label.
   - Skip Phase 6 (Approval Routing) for that invoice.
   - Advance the invoice to ERP Posting.
4. When no Auto Approval Rule matches, the invoice proceeds to Phase 6 (Approval Routing) for human approval.

---

### Safety Net Integration

5. Auto Approval Rules shall always respect the Global Settings **Auto-Approval Safety Nets**:
   - **Max Daily Auto-Approval Value** — if approving this invoice would exceed the daily cumulative value limit, the invoice is routed to Phase 6 instead of being auto-approved. A notification is sent to the configured Fallback Assignee.
   - **Max Daily Transaction Count** — if this approval would exceed the daily transaction count limit, the invoice is similarly routed to Phase 6.
   - The circuit breaker state (triggered when either limit is breached) shall be visible in the Auto Approval Rules interface as an alert banner, showing current daily totals vs. limits.
6. Safety Nets cannot be disabled from the Business Rules interface — they can only be configured in Global Settings.

---

### Exclusion Rules

7. Users can configure **Auto Approval Exclusions** — conditions that unconditionally prevent auto-approval regardless of any matching Auto Approval Rule:
   - First-time supplier (no prior approved invoices).
   - Supplier bank details changed within the last N days.
   - Invoice amount exceeds a configured "always-human" threshold.
   - Invoice has any flag from Phase 4 (even if Severity = Warning and not blocking).
8. Exclusion Rules take precedence over all Auto Approval Rules. An invoice matching an Exclusion Rule always routes to Phase 6.

---

### Reporting — Auto Approval Rate

9. The Auto Approval Rules page shall display a **Straight-Through Processing (STP) Rate** metric showing the percentage of invoices auto-approved in the last 7, 30, and 90 days, filterable by entity.

---

### Rule Audit Trail

10. Every create, edit, activate, deactivate, and delete action on an Auto Approval Rule or Exclusion Rule shall generate an entry in the Business Rules Audit Trail.

---

## Section 4: Acceptance Criteria

### Rule Creation

1. Creating an Auto Approval Rule with all required fields (Name, at least one condition, Priority) saves correctly and the rule appears in the list with correct Status and Priority.
2. Saving a rule with a duplicate name returns a "Rule name already exists" error and blocks save.
3. Priority ordering is enforced — the lowest integer (highest priority) rule is evaluated first.

### Auto Approval Execution

4. An invoice that meets all conditions of the highest-priority active Auto Approval Rule is approved automatically, its status is set to Approved, and a system approval record is logged in the Approval tab with the rule name and evaluated condition values.
5. An invoice that meets no Auto Approval Rule conditions proceeds to Phase 6 without being auto-approved.
6. When an invoice is auto-approved, it bypasses Phase 6 entirely and advances to ERP Posting.

### Safety Net Enforcement

7. When the daily auto-approval value total would be exceeded by approving the current invoice, the invoice is routed to Phase 6 instead. A notification is sent to the Fallback Assignee. The circuit breaker alert banner on the Auto Approval Rules page updates to show the limit has been reached.
8. The daily transaction count limit behaves equivalently to the value limit per requirement 7.
9. Safety Net controls cannot be disabled from the Business Rules interface.

### Exclusion Rules

10. An invoice from a first-time supplier is routed to Phase 6 even when it meets all conditions of a matching Auto Approval Rule.
11. An invoice with a Phase 4 Warning flag is excluded from auto-approval when the "Any flag from Phase 4" exclusion is configured.

### STP Rate Metric

12. The STP Rate metric shows the correct percentage of auto-approved invoices for the last 7, 30, and 90 day periods. Filtering by entity updates the metric to reflect only invoices from that entity.

### Audit Trail

13. Every rule creation, edit, status toggle, and deletion generates an Audit Trail entry with the correct timestamp, user, rule name, action, and before/after values.

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | June 17, 2026 | Product Team | Initial Epic — Auto Approval Rule structure (Amount, Supplier Trust Tier, Match Result, Open Exception Count, Document Type, Entity conditions), priority-ordered rule execution with first-match logic, system approval record generation with rule logging, Global Settings Safety Net enforcement (daily value + count limits + circuit breaker), Exclusion Rules (first-time supplier / bank detail change / always-human threshold / Phase 4 flags), STP Rate metric (7 / 30 / 90 day), Business Rules Audit Trail. |

---

> **Out of scope for this Epic:** AI agent confidence-based auto-approval (configured in Global Settings AI mode; this Epic covers Rules Only mode auto-approval); batch auto-approval processing UI; retroactive rule application to historical invoices; payment scheduling post-approval.
