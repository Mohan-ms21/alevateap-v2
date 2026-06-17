# Epic: Approvals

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

JIRA/PRD/JIRA_PRD_Approvals.md

## Linked Prototype

https://workspace.mohanrajasivaku.replit.app/approvals

---

## Scope Note

This Epic covers the Approvals module — the structured approval workspace within Alevate AP used by Managers, Finance Controllers, and delegated approvers to review, approve, or reject invoices and credit notes. It operates across all three AI processing modes (Rules Only, AI Assisted, AI Agents) and encompasses the full approval lifecycle: queue management, AI-assisted decision support, Delegation of Authority (DoA) enforcement, out-of-office delegation, and approval audit logging.

---

## Section 1: Feature Overview

The Approvals module is the structured decision workspace in Alevate AP where authorised approvers review and act on invoices that have completed exception resolution and entered the approval chain. It enforces each approver's Delegation of Authority (DoA) limits and entity/cost centre scope, presents AI-generated reasoning and field-level evidence in AI Assisted and AI Agents modes, and provides a full delegation management framework — including out-of-office delegation, item-level delegation, and delegation recall. It replaces the current reality of approval requests arriving by email with no structured evidence, no DoA enforcement, and no audit trail of who approved what, when, and why.

---

## Section 2: Business Scenario

Today, invoice approval requests are distributed by email. Approvers receive minimal context — typically just the invoice total and supplier name — with no visibility into the supporting PO match, exception history, or AI confidence. Approvers cannot see their own approval authority limits, do not receive structured prompts when those limits are exceeded, and have no formal mechanism to delegate when out of office. The result is delayed approvals, inconsistent DoA compliance, and an audit trail that exists only in email inboxes.

With the Approvals module, every invoice requiring a decision arrives in the approver's structured queue with full context: invoice header, PO/GR match evidence, exception resolution history, AI recommendation and confidence score (in AI Assisted and AI Agents modes), and the full approval chain progress. Approvers act within enforced DoA limits — the system prevents approval of items outside the approver's financial authority, entity scope, or cost centre scope. Delegation is managed formally in-app with date-bounded authority transfer and instant recall. In AI Agents mode, invoices within the configured confidence threshold are approved autonomously, and only edge cases surface to human approvers.

---

## Section 3: Key Requirements / Flows

### Approval Queue — My Queue Tab

1. The Approvals module shall display all active approval requests assigned to the current user in a **My Queue** tab, sorted by SLA urgency (most overdue first) by default.
2. Each approval card shall display: Invoice #, Supplier (Vendor), Invoice Amount, Currency, Due Date, SLA Status (e.g., "4h remaining" or "3h overdue"), Approval Chain Progress (e.g., "Level 2 of 4"), Document Type badge (Invoice / Credit Note), and AI Mode indicator (in AI Assisted / AI Agents modes).
3. The primary action buttons on each card shall be: **Approve**, **Reject**, and **Details**.
4. Secondary actions available on each card shall include: **Put on Hold**, **Request Information** (Internal or Supplier), **Return to AP**, and **Delegate This Item**.
5. In **AI Assisted** and **AI Agents** modes, each approval card shall display an AI Recommendation panel showing: recommended action (Approve / Reject / Escalate), confidence score (%), and a plain-language reasoning summary drawn from matching, exception history, and supplier trust data.

---

### Approval Decision Workflow

6. When an approver clicks **Approve**, the system shall validate that the invoice amount and type fall within the approver's DoA limits and entity/cost centre scope before accepting the action. If outside limits, the system shall block the approval and display: "This invoice exceeds your approval authority. It will be escalated to the next authorised approver."
7. When an approver clicks **Reject**, a rejection dialog shall open requiring: (a) selection of a Rejection Reason from a predefined list (Duplicate, Price Mismatch, No PO, Unauthorised Spend, Budget Exceeded, Other), (b) a mandatory Rejection Note (free text, minimum 10 characters), and (c) routing destination (Return to AP / Return to Procurement / Return to Vendor).
8. When an approver clicks **Put on Hold**, the invoice shall be paused in the approval chain and the approver shall provide a mandatory hold reason. SLA tracking shall pause during the hold period.
9. When an approver clicks **Request Information**, a dialog shall open allowing them to specify the request target (Internal colleague or Supplier), request type, and message text. The invoice status shall update to **Awaiting Information** until a response is received.
10. When an approver clicks **Return to AP**, the invoice shall be routed back to the AP team queue with a mandatory reason.
11. Every approval, rejection, hold, and information request action shall be recorded in the invoice audit log with actor, timestamp, action type, and reason.

---

### Approval Detail — Evidence Panel

12. Clicking **Details** on an approval card shall expand an inline evidence panel showing: full invoice header fields, line items, PO match summary (MiniDiff: side-by-side PO vs. Invoice field comparison), exception resolution history (if any exceptions were resolved before routing to approval), AI Reasoning detail (in AI Assisted / AI Agents modes), and Audit Trail snippet (last 5 events).
13. The MiniDiff view shall highlight any field where the Invoice value differs from the PO value — showing the delta amount and percentage in red.

---

### Delegated Out Tab

14. The **Delegated Out** tab shall list all approval items the current user has manually delegated to another individual, showing: Invoice #, Supplier, Amount, Delegated To (name), Delegation Date, Valid Until, and Status (Pending / Actioned).
15. For any delegated item not yet actioned by the delegate, the approver shall be able to **Recall** the item — returning it to their own My Queue.

---

### Approved and Rejected Tabs

16. The **Approved** tab shall display a chronological history of all items approved by the current user, including final payment status synced from ERP (Paid / Scheduled / Pending Payment / On Hold).
17. The **Rejected** tab shall display a log of all items rejected by the current user, including the Rejection Reason, Rejection Note, and routing destination (AP / Procurement / Vendor).

---

### My Approval Authority (DoA) Modal

18. Users shall be able to open a **My Approval Authority** modal from the Approvals page header that displays their Delegation of Authority profile in read-only view:
    - **Financial Authority table:** approval limits by document type (PO-Backed Invoice, Non-PO Invoice, Credit Note) with per-transaction and per-period limits.
    - **Entity Scope:** list of legal entities the user is authorised to approve for.
    - **Cost Centre Scope:** list of cost centres within the user's authority.
    - **Escalation Rules:** conditions under which items always escalate regardless of amount (e.g., New Supplier, Fraud Flag, Capex > $10k).
    - **Segregation of Duties:** explicit statement that the user cannot approve invoices where they were the original purchase requester.

---

### Out-of-Office (OOO) Delegation Modal

19. Users shall be able to configure an **Out-of-Office Delegation** from the Approvals page:
    - Enable / Disable OOO delegation via toggle.
    - Select a delegate colleague from the user directory.
    - Set delegation date range (From / Until).
    - Select delegation scope: "All approvals" or "Only invoices within my standard DoA limit" (holding high-value items until the user returns).
20. When OOO delegation is active, all incoming approval requests shall be automatically routed to the designated delegate for the duration of the configured date range.

---

### Item-Level Delegation

21. Users can delegate individual approval cards to a specific colleague using the **Delegate This Item** action, with a mandatory delegation reason. Delegated items appear in the **Delegated Out** tab and can be recalled at any time before the delegate acts.

---

### AI Mode Behaviour

22. In **Rules Only** mode: no AI Recommendation panel is visible. Approvers see evidence only (invoice fields, PO match, exception history). All decisions are manual.
23. In **AI Assisted** mode: each approval card and detail panel shows the AI Recommendation (Approve / Reject / Escalate) with confidence score and reasoning. Human approver makes the final decision. AI confidence is advisory only.
24. In **AI Agents** mode: invoices where AI confidence meets or exceeds the configured Confidence Threshold are auto-approved or auto-rejected without human action. The approval record logs the agent's action, confidence score, and reasoning. Invoices below the threshold appear in the human queue with the AI suggestion visible. Auto-delegation of lower-authority items is optionally configurable by the user.

---

### Metrics Summary Strip

25. The top of the Approvals page shall display a summary strip with: **Pending Your Action** (count), **SLA Overdue** (count, highlighted in red when > 0), **Delegated Out** (count), and **Approved This Week** (count + total value).

---

## Section 4: Acceptance Criteria

### Approval Queue

1. My Queue renders all active approval requests assigned to the current user with correct Invoice #, Supplier, Amount, Due Date, SLA Status, Chain Progress, and AI Mode indicators. Default sort is SLA urgency (most overdue first).
2. SLA Overdue count in the metrics strip is highlighted in red and reflects the correct count of items past their SLA threshold.
3. Expand/collapse of the evidence panel works inline without navigating away from the queue.

### DoA Enforcement

4. Attempting to approve an invoice that exceeds the approver's financial authority limit or falls outside their entity/cost centre scope is blocked with the message: "This invoice exceeds your approval authority. It will be escalated to the next authorised approver."
5. The My Approval Authority modal displays the correct DoA profile (financial limits, entity scope, cost centre scope, escalation rules, segregation of duties note) in read-only view.

### Approval Decision Workflow

6. Approving an invoice: updates the invoice status, advances the approval chain to the next level (or marks it fully approved if this is the final level), and logs the action (approver, timestamp, confidence score if AI mode) in the invoice audit log.
7. Rejecting an invoice: requires selection of a Rejection Reason and a Rejection Note (minimum 10 characters). Submission without these fields is blocked. On confirm, invoice is routed to the specified destination and logged.
8. Putting on Hold: requires a mandatory hold reason. SLA timer pauses until the hold is lifted. Hold and lift actions are both logged.
9. Requesting Information: requires target (Internal / Supplier), request type, and message text. Invoice status updates to Awaiting Information. Request is logged in audit trail.
10. Every action (Approve, Reject, Hold, Request Information, Return to AP, Delegate) is recorded in the invoice audit log with actor, timestamp, action type, and reason — no gaps.

### Delegation

11. Out-of-Office Delegation: when enabled, all incoming approval requests are automatically routed to the configured delegate for the configured date range. Delegation scope ("All" vs "Within limit") is correctly applied.
12. Item-level delegation via Delegate This Item: item appears in Delegated Out tab. Recall returns the item to the approver's My Queue before the delegate has acted. Recall is blocked once the delegate has submitted a decision.
13. The Delegated Out tab lists all delegated items with correct Delegated To, Valid Until, and Status.

### AI Mode Behaviour

14. In Rules Only mode: no AI Recommendation panel is visible on any approval card or detail view.
15. In AI Assisted mode: every approval card displays the AI Recommendation panel with Action, Confidence %, and Reasoning. Human decision is still required.
16. In AI Agents mode: invoices at or above the confidence threshold are auto-approved/rejected with a system-generated audit log entry. Invoices below threshold appear in human queue with AI suggestion visible.

### Approved / Rejected History

17. Approved tab shows correct chronological history with ERP payment status correctly synced (Paid / Scheduled / Pending / On Hold).
18. Rejected tab shows correct rejection reason, note, and routing destination for each rejected item.

### Metrics Strip

19. The summary strip shows correct live counts: Pending Your Action, SLA Overdue (red when > 0), Delegated Out, Approved This Week (count + value).

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | June 17, 2026 | Product Team | Initial Epic — approval queue (My Queue, Delegated Out, Approved, Rejected tabs), approval card with SLA status and chain progress, AI Recommendation panel (AI Assisted / AI Agents modes), AI Agents autonomous approval, DoA enforcement and My Approval Authority modal (financial limits / entity scope / cost centre scope / escalation rules / SoD), Out-of-Office delegation (date-bounded, scope-limited), item-level delegation with recall, evidence panel with MiniDiff PO vs Invoice comparison, rejection workflow (reason + note + routing), hold and information request actions, metrics summary strip (Pending / SLA Overdue / Delegated Out / Approved This Week). |

---

> **Out of scope for this Epic:** Approval chain configuration (covered in Business Rules — Phase 6: Approval Routing Epic); creation or editing of DoA limits (covered in Settings / Admin Epic); supplier-facing approval status visibility; payment scheduling and ERP posting (covered in ERP Integration Epic); approval analytics and SLA trend reporting (covered in AI Insights Epic).
