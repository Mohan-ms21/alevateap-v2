# Epic: Business Rules — Phase 6: Approval Routing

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

JIRA/PRD/JIRA_PRD_BusinessRules_Phase6_ApprovalRouting.md

## Linked Prototype

https://workspace.mohanrajasivaku.replit.app/settings/business-rules/approval-routing

---

## Scope Note

This Epic covers Phase 6 of the Business Rules engine — Approval Routing Rules. These rules define which approvers receive an invoice for human approval, in what sequence, and under what conditions. Approval Routing applies to all invoices that did not qualify for auto-approval in Phase 5, and is the final processing phase before an invoice is posted to the ERP. Routing rules operate in conjunction with the Delegation of Authority (DoA) tiers configured in Global Settings.

---

## Section 1: Feature Overview

Approval Routing Rules are the deterministic engine that assigns invoices to the correct human approvers — in the correct sequence — based on invoice characteristics, organisation hierarchy, and Delegation of Authority policy. AP Administrators build routing rules using a condition-action model: "if the invoice total is between $10,000 and $50,000 and the entity is US Operations, route first to the relevant Cost Centre Owner, then to the Finance Controller." Rules support sequential, parallel, and conditional branching routing patterns. The result is a structured, auditable approval chain — replacing ad-hoc email approval chains and ensuring DoA compliance on every invoice.

---

## Section 2: Business Scenario

Today, AP Managers decide manually which approver to assign each invoice to — based on their knowledge of who owns the budget, what the approval authority limits are, and who is available. When the usual approver is on leave, invoices sit in their inbox until someone notices. When a high-value invoice needs a second sign-off, the AP Manager must remember to chain the approval manually. There is no system-enforced DoA compliance.

With Approval Routing Rules, the AP Manager configures once: invoices under $10,000 go to the Line Manager; invoices between $10,000 and $50,000 go to the Line Manager then the Finance Controller; invoices above $50,000 go to the CFO as a mandatory final approver. When the configured approver is on leave, the delegation settings kick in automatically. When a dual signature is required for a DoA tier, the system enforces both approvals before the invoice can progress. Every routing decision is logged — who was notified, when, and why — giving Finance Controllers a complete approval chain for every invoice.

---

## Section 3: Key Requirements / Flows

### Routing Rule Structure

1. Each Approval Routing Rule shall consist of:
   - **Rule Name** — free text, required, unique.
   - **Description** — optional free text.
   - **Conditions** — one or more conditions (AND/OR logic) evaluated to determine if the rule applies:
     - Invoice Total Amount (ranges, using DoA tiers or custom thresholds).
     - Entity.
     - Supplier.
     - Supplier Category.
     - Document Type.
     - GL Account or Cost Centre (for budget-owner routing).
     - Exception Type (route differently when an exception was resolved).
   - **Approval Chain** — an ordered sequence of one or more approval steps (see Req 2).
   - **Priority** — integer; the first matching rule (lowest integer) determines the routing chain applied.
   - **Scope** — Global or Entity-specific.
   - **Active / Inactive** toggle.

---

### Approval Chain Configuration

2. Each Approval Step within a routing rule shall support the following approver assignment types:
   - **Specific User** — a named user in the system.
   - **Role** — all users with a specified role (e.g., AP Manager, Finance Controller, CFO). Any one member of the role group can approve.
   - **Cost Centre Owner** — the user designated as the owner of the GL cost centre on the invoice.
   - **Line Manager** — the line manager of the invoice submitter (requires org chart integration).
   - **DoA Tier Approver** — the approver(s) required by the matching Delegation of Authority tier in Global Settings.
3. Each Approval Step shall support the following step types:
   - **Sequential** — the next step is only notified after the previous step approves.
   - **Parallel** — all approvers in the step are notified simultaneously; the step completes when all (or a configurable subset — "any one of") approve.
   - **Conditional Branch** — the next step depends on a condition evaluated at runtime (e.g., if approved by the Line Manager below their DoA limit, route to Controller; if above, route to CFO).
4. A step can be marked **Mandatory** — the invoice cannot be approved unless this step is completed (used for dual-signature DoA enforcement).

---

### Delegation and Escalation

5. When a configured approver is unavailable (on leave, as set in user profile), the system shall automatically apply the approver's delegation settings and route to the designated delegate.
6. When no delegate is configured for an unavailable approver, the invoice shall escalate to the next user in the DoA tier above.
7. Approval timeout and escalation behaviour (days to respond, escalation target) is inherited from the Global Settings Approval Governance configuration and is not re-configurable per routing rule.

---

### Routing Rule Testing

8. Users can test a Routing Rule against a selected invoice to simulate which approvers would be assigned, in what order, and why. The test result shall show each condition evaluated (matched / not matched), the resulting approval chain, and the estimated SLA for each step based on current approver workload.

---

### Approval Restart Triggers

9. Routing rules shall respect the Restart Approvals Policy configured in Global Settings: if a configured trigger condition is met (amount increase, GL/cost centre change, supplier change), the approval chain restarts from Step 1 of the applicable routing rule.
10. When a restart is triggered, all previously granted approvals on the invoice are invalidated and all approvers in the chain are re-notified from Step 1.

---

### Rule Audit Trail

11. Every create, edit, activate, deactivate, and delete action on a Routing Rule shall generate an entry in the Business Rules Audit Trail.

---

## Section 4: Acceptance Criteria

### Rule Creation and Conditions

1. Creating a routing rule with one or more conditions and at least one approval step saves correctly. The rule appears in the list with correct Priority, Condition count, Step count, Scope, and Status.
2. Condition operators (amount ranges, entity, supplier, document type, GL/cost centre) all evaluate correctly during rule matching. The first matching rule (by Priority) determines the approval chain applied.
3. Saving a rule with a duplicate name returns a "Rule name already exists" error and blocks save.

### Approval Chain

4. A Sequential approval chain notifies Step 2 only after Step 1 is approved. The Step 2 approver does not receive a notification until Step 1 is complete.
5. A Parallel approval chain notifies all approvers in the step simultaneously. When "Any one of" is configured, the step completes as soon as one approver acts. When "All must approve" is configured, all approvers must act before the step completes.
6. A Conditional Branch step evaluates its branch condition at runtime and routes to the correct next step based on the result. The incorrect branch is not notified.
7. A Mandatory step blocks invoice approval progression until it is completed, regardless of other steps being complete.
8. Cost Centre Owner and Line Manager approver types are resolved correctly at runtime — the approver assigned is the current owner of the relevant cost centre or the submitter's current line manager.

### Delegation and Escalation

9. When a configured approver has an active delegation, the invoice is routed to the delegate instead. The delegation is logged in the invoice's Approval tab with the original approver name and the delegate name.
10. When no delegate is configured for an unavailable approver, the invoice escalates to the next DoA tier approver. The escalation is logged.

### Routing Rule Testing

11. Testing a routing rule against a sample invoice returns: each condition with matched/not-matched result, the full resolved approval chain (with named users, not just role names), and step type for each step — within 10 seconds.

### Approval Restart

12. When a Restart trigger (amount increase / GL change / supplier change) is detected on an in-flight invoice, all previously granted approvals are invalidated, the invoice status returns to "Pending Approval", and Step 1 approvers are re-notified.

### Audit Trail

13. Every rule creation, edit, status toggle, and deletion generates an Audit Trail entry with the correct timestamp, user, rule name, action, and before/after values.

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | June 17, 2026 | Product Team | Initial Epic — Approval Routing Rule structure (conditions with AND/OR, priority ordering), Approval Chain (Sequential / Parallel / Conditional Branch step types, Mandatory step flag), Approver assignment types (Specific User / Role / Cost Centre Owner / Line Manager / DoA Tier Approver), Delegation and escalation (delegate routing + DoA tier escalation on no-delegate), Routing Rule Testing with condition evaluation and chain simulation, Approval Restart Triggers (inheriting Global Settings policy), Business Rules Audit Trail. |

---

> **Out of scope for this Epic:** Approvals page UI for end-approvers (covered in Approvals Epic); DoA tier configuration (covered in Global Settings Epic); mobile push notifications for approvers; external approver access (supplier portal approvals); payment authorisation workflows post-approval.
