# PRD: Business Rules — Phase 6: Approval Routing

---

## Document Header

| Field | Value |
|-------|-------|
| Feature Name | Business Rules — Phase 6: Approval Routing |
| Epic Reference | AP2.0-EPIC-BusinessRules-Phase6-ApprovalRouting (JIRA/Epic/JIRA_EPIC_BusinessRules_Phase6_ApprovalRouting.md) |
| Prototype Reference | https://workspace.mohanrajasivaku.replit.app/settings/business-rules/approval-routing |
| PRD Version | v1.0 |
| Author | Product Owner |
| Approved by | Mohan |
| Status | Draft |
| Date | June 17, 2026 |
| Engineering Counterpart | Kaushal |

---

## Section 1 — Feature Overview

Approval Routing Rules define which human approvers receive an invoice, in what sequence, and under what conditions — for all invoices that did not qualify for auto-approval in Phase 5. AP Administrators configure routing rules using a condition-action model, building approval chains that support sequential, parallel, and conditional branching step types. Approvers can be assigned by named user, role, cost centre owner, line manager, or DoA tier. Delegation logic handles approver unavailability automatically. Routing rules are the system-enforced replacement for ad-hoc email approval chains — ensuring that every invoice is reviewed by the correct person at the correct authority level, every time, with a complete audit record of who was notified, when, and why.

---

## Section 2 — Open Questions

| # | Question | Owner | Target Date | Status |
|---|----------|-------|-------------|--------|
| 1 | Should Approval Routing Rules support a "round-robin" approver assignment within a role group (distributing invoices evenly across team members), or is "any one member of the role" sufficient for v1.0? | Mohan | TBD | Open |
| 2 | Should Conditional Branch steps support custom expressions (e.g., invoice amount > X AND cost centre = Y), or only single-condition branches in v1.0? | Mohan | TBD | Open |
| 3 | When a routing rule is updated while invoices are in-flight (already in the approval chain), should the new rule apply to those in-flight invoices, or only to newly processed invoices? | Mohan | TBD | Open |
| 4 | Should the "Line Manager" approver type require a formal org chart integration, or can it be satisfied by a simple manager field on the user profile? | Mohan | TBD | Open |
| 5 | When a routing rule simulation is run for a test, should it resolve "Cost Centre Owner" and "Line Manager" to actual named users in the result, or show the approver type label only? | Mohan | TBD | Open |

---

## Section 3 — Business Scenario

**Current state:** AP Managers decide manually which approver to assign each invoice to — based on their knowledge of budget ownership, DoA limits, and approver availability. When the usual approver is on leave, invoices sit in their inbox until someone raises a query. When a high-value invoice needs a second sign-off, the AP Manager must remember to chain the approval manually by email. There is no system-enforced DoA compliance — an invoice can be approved by someone below their authority limit with no system challenge.

**Who the users are:** AP Administrators and Finance Controllers configure Approval Routing Rules. AP Specialists benefit from the rules by not having to manually route invoices. Approvers (AP Managers, Finance Controllers, CFOs) receive the correct invoices in their Approvals queue automatically. AP Managers use the routing simulation to validate that rules are working correctly before going live.

**Trigger:** An invoice fails to qualify for auto-approval in Phase 5 (either no rule matches or an exclusion applies). The Approval Routing Engine evaluates all active routing rules in priority order. The first matching rule's approval chain is applied. Approvers are notified and the invoice enters their Approvals queue.

**End state:** Every invoice that requires human approval is routed to the correct approvers — in the correct sequence — without any manual intervention. DoA compliance is enforced by the routing chain. Delegation and escalation are handled automatically. AP Managers can simulate any routing rule to confirm the approval chain before activating it. Every routing decision is logged — the audit trail shows which rule was applied and why.

---

## Section 4 — Key Requirements / Flows

---

### Flow 1 — Configuring a Sequential Routing Rule

**Requirement:** AP Administrators configure a rule that routes invoices through two sequential approval steps based on invoice amount.

**Flow Steps:**

1. Administrator navigates to Settings → Business Rules → Phase 6: Approval Routing.
2. The Approval Routing Rules list displays all existing rules with Name, Condition summary, Step count, Scope, Priority, and Status.
3. Administrator clicks **Add Rule**. The rule builder opens.
4. Administrator configures:
   - **Rule Name:** "Mid-Value Invoice — Manager then Controller"
   - **Conditions (AND):**
     - Invoice Total Amount > $10,000 AND ≤ $50,000
     - Entity: US Operations
   - **Approval Chain:**
     - Step 1: Line Manager (Sequential, Mandatory)
     - Step 2: Finance Controller (Sequential, Mandatory)
   - **Priority:** 30
   - **Scope:** Entity — US Operations
5. Administrator saves. Rule is Active.
6. Invoice INV-4001 ($28,500, US Operations entity) qualifies. Routing Rule "Mid-Value Invoice — Manager then Controller" applies. Step 1: submitter's Line Manager is notified. Step 2: Finance Controller is not notified until Step 1 is approved.
7. Line Manager approves. Finance Controller is notified. Finance Controller approves. Invoice advances to ERP Posting.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/settings/business-rules/approval-routing

---

### Flow 2 — Configuring a Parallel Approval Step

**Requirement:** AP Administrators configure an approval step where multiple approvers must all act before the step completes (dual signature).

**Flow Steps:**

1. Administrator creates a rule for high-value invoices requiring dual signature:
   - **Rule Name:** "High Value — CFO + Controller Dual Sign"
   - **Condition:** Invoice Total Amount > $100,000
   - **Approval Chain:**
     - Step 1: CFO (role) + Finance Controller (role) — **Parallel, All Must Approve** (Dual Signature)
   - **Priority:** 10
2. Invoice INV-4102 ($185,000) matches this rule. Both CFO and Finance Controller are notified simultaneously.
3. Finance Controller approves. The invoice remains in "Pending Approval" — CFO has not yet acted.
4. CFO approves. Both Step 1 approvals are now complete. Invoice advances to ERP Posting.
5. The Approval tab shows both approvals in a parallel lane visualisation with timestamps.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/settings/business-rules/approval-routing

---

### Flow 3 — Delegation Routing

**Requirement:** When a configured approver is on leave, the system routes to their delegate automatically.

**Flow Steps:**

1. Finance Controller "James Wong" has set a delegation in his user profile: delegating to "Senior AP Manager — Lisa Park" from June 16–June 23, 2026.
2. Invoice INV-4205 ($32,000, US Operations) matches the "Mid-Value Invoice — Manager then Controller" rule. Step 1 (Line Manager) is approved.
3. Step 2 triggers routing to Finance Controller. James Wong is on leave with an active delegation.
4. The routing engine identifies the delegation. Step 2 is routed to Lisa Park instead.
5. Lisa Park's Approvals queue shows INV-4205 with a label: "Delegated from James Wong (Finance Controller)."
6. Lisa Park approves. The invoice advances. The Approval tab shows: Step 2 — Approved by Lisa Park (Delegated from James Wong) — timestamp.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 4 — Routing Rule Simulation

**Requirement:** AP Administrators simulate a routing rule against a real invoice to confirm the approval chain before activating the rule.

**Flow Steps:**

1. Administrator selects the "Mid-Value Invoice — Manager then Controller" rule and clicks **Simulate**.
2. A dialog opens with an invoice selector. Administrator selects Invoice INV-3298 ($28,500, US Operations).
3. Administrator clicks **Run Simulation**. Result displayed within 10 seconds:
   - **Condition Match:** Invoice Total $28,500 > $10,000 AND ≤ $50,000: PASS / Entity = US Operations: PASS
   - **Rule Applied:** "Mid-Value Invoice — Manager then Controller"
   - **Step 1:** Line Manager of Invoice Submitter (Sarah Chen) = **Michael Torres** (AP Manager). Sequential. Mandatory. Estimated SLA: 2 business days.
   - **Step 2:** Finance Controller = **James Wong**. Sequential. Mandatory. Estimated SLA: 2 business days.
   - **Total Estimated Approval Time:** 4 business days.
   - **Delegation Note:** James Wong has an active delegation to Lisa Park (June 16–23). Step 2 would route to Lisa Park on invoices processed before June 24.
4. Administrator confirms the chain is correct and activates the rule.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/settings/business-rules/approval-routing

---

### Flow 5 — Approval Restart on In-Flight Invoice Modification

**Requirement:** When a configured restart trigger is detected on an invoice already in the approval chain, the chain restarts from Step 1.

**Flow Steps:**

1. Invoice INV-4310 ($28,500) is in Step 2 of the "Mid-Value Invoice — Manager then Controller" chain. Step 1 (Line Manager approval) is complete.
2. AP Specialist corrects a coding error: changes the GL Account from 6200 to 7100. The Global Settings Restart Approvals Policy has "GL Account or Cost Centre is Modified" enabled.
3. The Approval Engine detects the GL Account change. The approval chain restarts.
4. Step 1's prior approval is invalidated. Both the Line Manager and Finance Controller receive notifications: "Approval restarted for Invoice INV-4310 — GL Account was modified. Please re-review and re-approve."
5. The Approval tab shows the prior approval as "Invalidated — Restart Triggered by GL Account Change" with the timestamp of the change and the user who made it.
6. Step 1 Line Manager re-approves. Step 2 Finance Controller re-approves. Invoice advances to ERP Posting.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

## Section 5 — Acceptance Criteria

### Rule Creation and Conditions

- [ ] Creating a routing rule with one or more conditions and at least one approval step saves correctly. The rule appears in the list with Name, Priority, Condition summary, Step count, Scope, and Status.
- [ ] All condition types (Amount range, Entity, Supplier, Supplier Category, Document Type, GL Account, Cost Centre, Exception Type) evaluate correctly when the rule fires.
- [ ] Saving a rule with a duplicate Name returns "Rule name already exists" and blocks save.
- [ ] Priority ordering is enforced — the first matching rule (lowest integer) determines the approval chain applied.

### Approval Chain — Step Types

- [ ] A Sequential chain notifies Step 2 only after Step 1 is fully approved. Step 2 approver does not receive any notification until Step 1 is complete.
- [ ] A Parallel step with "All Must Approve" requires all configured approvers to act before the step is complete. The invoice remains in "Pending Approval" until the last approver acts.
- [ ] A Parallel step with "Any One Of" completes as soon as the first approver acts. Remaining approvers' actions are no longer required once the step is complete.
- [ ] A Conditional Branch step evaluates its runtime condition and routes to the correct next step. The incorrect branch does not receive a notification.
- [ ] A Mandatory step prevents the invoice from being marked Approved until it is completed, regardless of other steps being complete.

### Approver Types

- [ ] "Specific User" resolves to the named user's Approvals queue.
- [ ] "Role" routes to all users with that role; any one of them can approve (or all, if Parallel All Must Approve).
- [ ] "Cost Centre Owner" resolves at runtime to the current owner of the invoice line's cost centre.
- [ ] "Line Manager" resolves at runtime to the current line manager of the invoice submitter.
- [ ] "DoA Tier Approver" resolves to the approver(s) required by the matching DoA tier in Global Settings.

### Delegation and Escalation

- [ ] When a configured approver has an active delegation, the invoice is routed to the delegate. The Approval tab shows the delegation event: "Routed to [Delegate] (Delegated from [Original Approver])."
- [ ] When no delegate is configured for an unavailable approver, the invoice escalates to the next DoA tier approver. The escalation is logged.

### Routing Simulation

- [ ] Running a simulation against a selected invoice returns: each condition with match result, the resolved approval chain with named users (where resolvable), step type for each step, estimated SLA per step, and any active delegation notices — within 10 seconds.

### Approval Restart

- [ ] When a GL Account or Cost Centre change is made to an in-flight invoice (with the restart trigger enabled in Global Settings), all prior approvals are invalidated, the invoice status returns to "Pending Approval", and Step 1 approvers are re-notified.
- [ ] The Approval tab shows the invalidated approvals as "Invalidated — Restart Triggered" with the change reason (GL Account / Amount Increase / Supplier Change), the user who triggered the change, and the timestamp.

### Audit Trail

- [ ] Every routing rule creation, edit, status toggle, and deletion generates an Audit Trail entry with timestamp, user, rule name, action, and before/after values.
- [ ] Every approval step completion, delegation event, and restart event is logged in the invoice-level Approval tab — not the Business Rules Audit Trail.

---

## Section 6 — Out of Scope

- Approvals page UI for end-approvers (covered in the Approvals Epic).
- DoA tier configuration (covered in Global Settings — Approval Governance Epic).
- Mobile push notifications for approvers (to be addressed in a future notifications Epic).
- External approver access via supplier portal (planned future feature).
- Payment authorisation workflows post-approval (payment module not yet built).
- Round-robin approver distribution within a role group (see Open Questions — deferred to future phase).

---

## Section 7 — UX Expectations & Interaction Notes

### Validation Rules

| Field / Action | Validation | Error Message |
|----------------|------------|---------------|
| Rule Name | Required, unique within scope | "Rule name is required" / "Rule name already exists" |
| Conditions | At least one condition required | "Add at least one condition to the routing rule" |
| Approval Chain | At least one step required | "Add at least one approval step to the chain" |
| Parallel Step — Approver Count | At least two approvers for a Parallel step | "Parallel steps require at least two approvers" |
| Conditional Branch — Next Steps | Both branch outcomes must have a defined next step | "Define the next step for both outcomes of the conditional branch" |
| Priority | Required; must be a positive integer | "Enter a positive integer priority" |

### Interaction Patterns

- The Approval Routing Rules list is sortable by Priority. Drag-and-drop reordering is supported as an alternative to editing the Priority field.
- The rule builder uses a two-panel layout: the left panel configures Rule Identity and Conditions; the right panel is the Approval Chain Builder — a visual drag-and-drop flow editor showing steps as connected cards. Steps can be added (Sequential, Parallel, Conditional Branch), reordered, and deleted within the chain builder.
- Each step card shows: Step Number, Approver assignment type (with the resolved value or type label), Step Type (Sequential / Parallel / Conditional), Mandatory toggle, and a delete icon.
- The Approver assignment type dropdown shows all five types: Specific User, Role, Cost Centre Owner, Line Manager, DoA Tier Approver. Selecting "Specific User" shows a user-picker. Selecting "Role" shows a role-picker. "Cost Centre Owner" and "Line Manager" show a note: "Resolved at invoice processing time."
- The Simulation result is displayed as an expandable card beneath the rule, not in a separate modal — allowing the Administrator to compare the simulation result against the rule configuration simultaneously.
- When an approval chain restarts on an in-flight invoice, a banner notification appears in the Invoice Detail view: "Approval restarted — [reason]. All previous approvals have been invalidated. The invoice has returned to Step 1."

### Edge Cases & Empty States

- If no Approval Routing Rules are configured (fresh install), all invoices that do not qualify for auto-approval have no routing applied — they remain in a "Routing Required" hold state. A prominent warning banner on the Approval Routing Rules page: "No routing rules configured. Invoices requiring human approval are currently held in an unrouted state."
- If an invoice matches no routing rule (all rules are inactive or no conditions match), it falls into the configured fallback: route to the AP Manager Group. A system note is added to the invoice's Approval tab: "No routing rule matched — routed to AP Manager Group (fallback)."
- If a "Cost Centre Owner" resolves to a user who is also the invoice submitter (SoD conflict), the routing engine skips that user and routes to the next DoA tier approver, logging the skip reason.
- If a "Line Manager" cannot be resolved (submitter has no line manager configured), the step escalates to the AP Manager Group and logs: "Line Manager unresolvable — escalated to AP Manager Group."

---

## Section 8 — Integration & Dependency Notes

| Dependency | Nature | Impact on Feature | Owner |
|------------|--------|-------------------|-------|
| Approval Engine | Routing Rules are consumed by the Approval Engine, which creates the approval chain, notifies approvers, and tracks approval step completion. | Routing rule changes must be propagated to the Approval Engine in real time to avoid using stale routing logic on new invoices. | Engineering |
| Global Settings — DoA Tiers | "DoA Tier Approver" step type reads the DoA tier configuration from Global Settings. | If DoA tiers are not configured, this approver type cannot be resolved. | Engineering |
| Global Settings — Approval Governance | Approval timeout, reminder, and restart trigger settings are read from Global Settings and applied per-step automatically. | Changes to Global Settings restart triggers take effect on all active routing rules immediately. | Engineering |
| User Directory / Delegation Settings | Delegation lookup (who is delegating, to whom, date range) is read from user profiles at the time an invoice is routed to that approver. | Stale delegation data would cause incorrect routing. Delegations must be readable in real time. | Engineering |
| Org Chart / Line Manager Data | "Line Manager" approver type requires an org chart data source (user profile field or HR integration). | If no org chart data is available, Line Manager approver type cannot be used. | Engineering |
| Phase 5 — Auto Approval | Phase 6 only evaluates invoices that Phase 5 did not auto-approve. | The interface between Phase 5 and Phase 6 must correctly pass the invoice reference and the reason auto-approval was not applied. | Engineering |

---

## Section 9 — Prototype Reference Log

| Version | Date | URL | What Changed | Approved by |
|---------|------|-----|-------------|-------------|
| v1.0 | June 17, 2026 | https://workspace.mohanrajasivaku.replit.app/settings/business-rules/approval-routing | Initial prototype — Approval Routing Rules list (Name / Condition summary / Step count / Priority / Scope / Status), visual Approval Chain Builder with step cards (Sequential / Parallel / Conditional Branch), approver assignment types (Specific User / Role / Cost Centre Owner / Line Manager / DoA Tier Approver), Mandatory step flag, Parallel step configuration (All Must Approve / Any One Of), Routing Simulation (condition evaluation + resolved chain + SLA estimate + delegation notices), delegation routing with Approval tab labelling, approval restart event display (invalidated approvals + restart reason), Business Rules Audit Trail. | Mohan |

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
