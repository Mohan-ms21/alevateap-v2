# PRD: Approvals

---

## Document Header

| Field | Value |
|-------|-------|
| Feature Name | Approvals |
| Epic Reference | AP2.0-EPIC-Approvals (JIRA/Epic/JIRA_EPIC_Approvals.md) |
| Prototype Reference | https://workspace.mohanrajasivaku.replit.app/approvals |
| PRD Version | v1.0 |
| Author | Product Owner |
| Approved by | Mohan |
| Status | Draft |
| Date | June 17, 2026 |
| Engineering Counterpart | Kaushal |

---

## Section 1 — Feature Overview

The Approvals module is the structured decision workspace in Alevate AP where authorised approvers — Managers, Finance Controllers, and their delegates — review and act on invoices that have completed exception resolution and entered the approval chain. It enforces each approver's Delegation of Authority (DoA) profile (financial limits, entity scope, cost centre scope, segregation of duties), presents AI-generated reasoning and field-level PO vs. Invoice evidence in AI Assisted and AI Agents modes, and provides a complete delegation management framework covering out-of-office delegation, item-level delegation, and recall. It replaces the current practice of routing approval requests by email — with no DoA enforcement, no structured evidence, and no traceable audit record — and replaces it with a purpose-built queue where every approval decision is documented, constrained by policy, and fully auditable.

---

## Section 2 — Open Questions

| # | Question | Owner | Target Date | Status |
|---|----------|-------|-------------|--------|
| 1 | Should the system enforce hard blocks when an approver's DoA is exceeded, or should it allow an override with an elevated-authority justification and escalation notification? | Mohan | TBD | Open |
| 2 | Should partial approval chains (e.g., Level 1 of 4 approved) be visible to downstream approvers before they are reached, or should each level see only their own pending item? | Mohan | TBD | Open |
| 3 | When an approver is on OOO delegation and a high-value item arrives above their DoA limit (held per delegation scope), should the item escalate upward in the chain or wait until the approver returns? | Mohan | TBD | Open |
| 4 | Should the AI Agents autonomous approval require a secondary human confirmation audit step (e.g., daily review report), or is the agent audit log record sufficient for SOX compliance? | Mohan | TBD | Open |
| 5 | Is a Rejection Reason dropdown a closed list (product-defined) or configurable per entity by AP Admins? | Mohan | TBD | Open |
| 6 | Should "Request Information — Supplier" trigger an outbound email from the Alevate AP system, or does it only create an internal task routed to the AP team for manual follow-up? | Mohan | TBD | Open |
| 7 | Should the MiniDiff evidence panel in the approval card show all invoice line items, or only lines with variances? | Mohan | TBD | Open |

---

## Section 3 — Business Scenario

**Current state:** Invoice approval requests are sent by email. Approvers receive minimal context — typically the invoice total and supplier name — with no visibility into the PO match result, exception resolution history, or AI confidence. There is no in-system DoA enforcement: approvers can approve invoices outside their authority without any system block. When approvers are out of office, there is no formal delegation mechanism — items either wait or are forwarded informally by email. There is no structured audit trail of who approved what, when, and why. SOX and internal audit reviews require manual extraction from email archives.

**Who the users are:** Managers and Finance Controllers act as first- and second-level approvers in the approval chain. AP Specialists initiate approval routing after exception resolution. Delegates receive authority temporarily when the primary approver is out of office. In AI Agents mode, the system itself acts as approver for invoices within the configured confidence threshold.

**Trigger:** An invoice completes all exception resolution steps (all open exceptions are resolved) and the approval routing engine determines the required approval chain based on configured routing rules. The first approver in the chain receives an in-app notification and the invoice appears in their My Queue.

**End state:** Every invoice requiring approval has a structured queue entry with full context. Approvers make decisions within enforced policy limits. Every decision — Approve, Reject, Hold, Delegate, Request Information — is logged with a reason and timestamp. OOO delegation is configured in advance with explicit scope. In AI Agents mode, low-risk invoices are approved autonomously and only edge cases surface to human queues. Audit teams can extract a complete approval history for any invoice in seconds.

---

## Section 4 — Key Requirements / Flows

---

### Flow 1 — Standard Approval Decision (Approve)

**Requirement:** An authorised approver reviews an invoice in their queue and approves it within their DoA limits. The invoice advances to the next approval level or is marked fully approved.

**Flow Steps:**

1. Approver navigates to the Approvals page. My Queue tab loads showing all active approval requests, sorted by SLA urgency (most overdue first). The metrics strip shows: Pending Your Action: 7, SLA Overdue: 2 (in red), Delegated Out: 1, Approved This Week: 14 / $284,000.
2. Approver opens approval card for Invoice #INV-2024-0894 (Cloud Services Ltd, $18,450, PO-Backed, Due: Apr 17, SLA: 6h remaining, Level 1 of 2). The card shows the AI Recommendation panel (AI Assisted mode): Recommend: Approve, Confidence: 94%, Reasoning: "3-way match passed. Supplier trust score: 91/100. No prior disputes. Price within tolerance."
3. Approver clicks **Details**. The inline evidence panel expands: full invoice header, MiniDiff showing PO vs. Invoice field comparison (all lines matched — no deltas highlighted), exception history (no exceptions raised), audit trail snippet.
4. Approver is satisfied with the evidence. They click **Approve**.
5. The system validates that $18,450 is within the approver's DoA for PO-Backed Invoices ($25,000 limit) and that Cloud Services Ltd is within their entity scope (US-100). Validation passes.
6. The invoice status updates to **Level 2 — Pending Approval**. The Level 2 approver (Finance Director) receives an in-app notification. The approval action (approver name, timestamp, DoA reference, AI confidence) is logged in the invoice audit trail.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/approvals

---

### Flow 2 — DoA Limit Exceeded — Escalation Block

**Requirement:** When an approver attempts to approve an invoice outside their DoA financial limits, the system blocks the action and escalates the item to the next authorised approver.

**Flow Steps:**

1. Approver opens approval card for Invoice #INV-2024-0899 (Acme Manufacturing, $42,000, Non-PO, Level 1 of 3).
2. Approver clicks **Approve**.
3. The system checks the approver's DoA: Non-PO Invoice limit = $10,000. Invoice amount $42,000 exceeds this limit.
4. The system blocks the approval and displays an in-card message: "This invoice exceeds your approval authority for Non-PO invoices ($10,000 limit). It will be automatically escalated to the next authorised approver in the chain."
5. The invoice is removed from the approver's My Queue. It routes to the next level approver whose Non-PO limit covers $42,000.
6. The escalation is logged in the invoice audit trail: "Approval attempted by [User] — blocked: amount exceeds Non-PO DoA limit ($10,000). Escalated to [Next Approver]."

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/approvals

---

### Flow 3 — Rejection with Routing

**Requirement:** An approver rejects an invoice, providing a structured reason and specifying the routing destination. The invoice is removed from the approval chain and routed accordingly.

**Flow Steps:**

1. Approver opens approval card for Invoice #INV-2024-0901 (Office Supplies Co., $4,850). The MiniDiff evidence panel shows: Line 2 unit price — Invoice: $48.50/unit vs. PO: $38.50/unit — delta +$10/unit (+26%), highlighted in red. Exception history shows a Price Variance exception was accepted by AP, but the approver disagrees with the resolution.
2. Approver clicks **Reject**. The rejection dialog opens.
3. Approver selects Rejection Reason: **Price Mismatch**. Enters Rejection Note: "Price variance of 26% was accepted by AP without procurement sign-off. Cannot approve. Return to AP for procurement review."
4. Approver selects routing destination: **Return to AP**.
5. Approver clicks **Confirm Rejection**.
6. Invoice status updates to **Rejected — Returned to AP**. It appears in the AP team's exception queue for re-investigation. The Finance Controller's Rejected tab logs: Invoice #, Supplier, Rejection Reason, Rejection Note, Routing Destination, Timestamp.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/approvals

---

### Flow 4 — Out-of-Office Delegation

**Requirement:** An approver going on leave configures OOO delegation to automatically route their incoming approval requests to a designated colleague for the duration of their absence.

**Flow Steps:**

1. Approver clicks **Delegation Settings** in the Approvals page header. The OOO Delegation modal opens.
2. Approver toggles **Out of Office** to On.
3. Approver selects delegate: Maria Garcia (Finance Manager).
4. Approver sets date range: From: June 20, Until: June 30.
5. Approver selects delegation scope: **Only invoices within my standard DoA limit** (invoices above the approver's $25,000 PO-Backed limit will be held and not delegated — they will wait for the approver's return or escalate to the next chain level per routing rules).
6. Approver clicks **Save**. OOO delegation is now active. From June 20, all incoming approvals within the approver's standard DoA limit are automatically routed to Maria Garcia. Items above the limit are escalated per routing rules.
7. On June 30 (or when the toggle is manually disabled), OOO delegation deactivates and new items route normally to the approver again.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/approvals

---

### Flow 5 — Item-Level Delegation with Recall

**Requirement:** An approver delegates a specific invoice to a colleague for a single approval decision. The approver can recall the item if the delegate has not yet acted.

**Flow Steps:**

1. Approver sees Invoice #INV-2024-0906 in My Queue (Tech Solutions Inc., $11,200). The approver has a conflict of interest as they initiated the purchase requisition.
2. Approver clicks **Delegate This Item** on the approval card.
3. A delegation dialog opens. Approver selects delegate: David Chen. Enters delegation reason: "Segregation of duties — I initiated the requisition for this purchase. Delegating to avoid conflict of interest."
4. Approver clicks **Delegate**. The item disappears from My Queue. It appears in the **Delegated Out** tab: Invoice #INV-2024-0906, Supplier: Tech Solutions Inc., Delegated To: David Chen, Valid Until: Not set, Status: Pending.
5. David Chen receives a notification: "An item has been delegated to you for approval — Invoice #INV-2024-0906, Tech Solutions Inc., $11,200."
6. If the approver needs to recall the item before David acts, they click **Recall** in the Delegated Out tab. The item returns to their My Queue. The recall is logged in the invoice audit trail.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/approvals

---

### Flow 6 — AI Agents Mode — Autonomous Approval

**Requirement:** In AI Agents mode, invoices meeting the configured confidence threshold are approved autonomously. Invoices below the threshold surface in the human approval queue with the AI suggestion visible.

**Flow Steps:**

1. Invoice #INV-2024-0912 (Global Stationery Inc., $2,340, PO-Backed, Level 1 of 2) enters the approval chain. AI Agents mode is active. Confidence Threshold: 90%.
2. The AI Approval Agent evaluates the invoice: 3-way match passed (100%), no exceptions raised, supplier trust score 88/100, within all DoA limits, no escalation rules triggered. Confidence: 96%.
3. Since 96% ≥ 90% threshold: the system auto-approves. The invoice status advances to Level 2 — Pending Approval. The audit log records: "Auto-approved by AI Approval Agent — Confidence: 96%, Threshold: 90%. DoA validated: PO-Backed $2,340 within [User]'s $25,000 limit."
4. The item does NOT appear in any human queue. The Level 1 approver can see it in their **Approved** tab with a "AI Approved" indicator.
5. Invoice #INV-2024-0913 (New Vendor LLC, $8,900, Non-PO) is evaluated. Confidence: 72% (new vendor, no prior history, no active PO). Since 72% < 90% threshold: the invoice surfaces in the human My Queue with the AI Recommendation panel visible: Recommend: Approve, Confidence: 72%, Reasoning: "New vendor — no prior relationship data available. Manual review recommended."
6. Human approver reviews the evidence and makes the final decision.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/approvals

---

### Flow 7 — My Approval Authority (DoA) Review

**Requirement:** Any approver can open the My Approval Authority modal at any time to review their current DoA profile — financial limits, entity scope, cost centre scope, escalation rules, and segregation of duties constraints.

**Flow Steps:**

1. Approver clicks **My Approval Authority** in the Approvals page header.
2. The DoA modal opens in read-only view. It displays:
   - **Financial Authority:** PO-Backed Invoice — $25,000 per transaction; Non-PO Invoice — $10,000 per transaction; Credit Note — $10,000 per transaction.
   - **Entity Scope:** US-100 · North America HQ; US-200 · West Coast Operations.
   - **Cost Centre Scope:** All cost centres within authorised entities.
   - **Escalation Rules:** New Supplier (first invoice), Fraud Flag raised, Capex > $10,000, Sanctions Match.
   - **Segregation of Duties:** Cannot approve invoices where user is recorded as the original purchase requisition approver.
3. Approver reviews their limits and closes the modal. No edits are possible — DoA profiles are managed in Admin.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/approvals

---

## Section 5 — Acceptance Criteria

### Approval Queue

- [ ] My Queue tab renders all active approval requests for the current user with correct Invoice #, Supplier, Amount, Due Date, SLA Status, Approval Chain Progress, and Document Type. Default sort is SLA urgency (most overdue first).
- [ ] SLA Overdue count in the metrics strip is highlighted in red when > 0 and accurately reflects overdue items.
- [ ] Clicking Details expands the inline evidence panel (full invoice header, MiniDiff, exception history, audit trail snippet) without navigating away from the queue.
- [ ] Metrics strip shows correct live values for: Pending Your Action, SLA Overdue, Delegated Out, and Approved This Week (count + value).

### DoA Enforcement

- [ ] Attempting to approve an invoice that exceeds the approver's financial authority for that document type blocks the approval and displays: "This invoice exceeds your approval authority. It will be escalated to the next authorised approver."
- [ ] Attempting to approve an invoice for an entity or cost centre outside the approver's scope blocks the approval with the appropriate message.
- [ ] My Approval Authority modal displays the correct DoA profile (financial limits, entity scope, cost centre scope, escalation rules, SoD note) in read-only view.

### Approval Decision

- [ ] Approving a valid in-scope invoice advances the approval chain to the next level (or marks the invoice fully approved if final level). The action is logged (approver, timestamp, DoA reference, AI confidence if applicable).
- [ ] Rejecting an invoice requires both a Rejection Reason (selected from the dropdown) and a Rejection Note (minimum 10 characters). Submission without either field is blocked. On confirm, the invoice routes to the specified destination (AP / Procurement / Vendor).
- [ ] Putting on Hold requires a mandatory hold reason. SLA timer pauses during hold. Both hold and lift events are logged with actor and timestamp.
- [ ] Requesting Information requires target (Internal / Supplier), request type, and message text. Invoice status updates to Awaiting Information. Logged in audit trail.
- [ ] Return to AP requires a mandatory reason. Invoice routes to AP queue on confirm. Logged in audit trail.
- [ ] Every action (Approve, Reject, Hold, Request Information, Return to AP, Delegate) is recorded in the invoice audit log with no gaps.

### Delegation

- [ ] OOO Delegation: when enabled, all incoming approval requests within the configured scope are automatically routed to the designated delegate for the configured date range. Items outside scope (above DoA limit) are escalated per routing rules, not delegated.
- [ ] OOO Delegation deactivates automatically on the configured end date, or immediately when the toggle is manually disabled.
- [ ] Item-level delegation via Delegate This Item: item appears in Delegated Out tab with correct Delegated To, date, and status (Pending). Recall returns the item to the approver's My Queue. Recall is blocked once the delegate has submitted a decision.
- [ ] The Delegated Out tab lists all delegated items with correct Delegated To, Valid Until, and Status.

### AI Mode Behaviour

- [ ] In Rules Only mode: no AI Recommendation panel is visible on any approval card or evidence panel.
- [ ] In AI Assisted mode: every approval card displays the AI Recommendation panel with Action, Confidence %, and Reasoning. Human decision is still required — system does not auto-approve in this mode.
- [ ] In AI Agents mode: invoices at or above the confidence threshold are auto-approved or auto-rejected without human action. Audit log entry is created with agent name, confidence score, and reasoning. No queue entry is created for the human in these cases.
- [ ] In AI Agents mode: invoices below the threshold appear in the human My Queue with the AI Recommendation panel visible.

### Approved / Rejected History

- [ ] Approved tab shows correct chronological history of approvals with ERP payment status synced correctly (Paid / Scheduled / Pending / On Hold).
- [ ] Rejected tab shows correct rejection reason, rejection note, and routing destination for each rejected item.

---

## Section 6 — Out of Scope

- Approval chain configuration (routing rules, chain depth, DoA thresholds) — covered in Business Rules Phase 6: Approval Routing Epic.
- Creation or editing of individual DoA profiles — covered in Settings / Admin Epic.
- Supplier-facing visibility into approval status or approver identity.
- Payment scheduling, ERP posting, or payment run initiation — covered in ERP Integration Epic.
- Approval SLA trend reporting and analytics — covered in AI Insights Epic.
- Email-based approval (approve / reject by replying to an email notification).
- Bulk approval of multiple invoices in a single action (deferred to future release).
- Multi-entity consolidated approval dashboard across all entities simultaneously.

---

## Section 7 — UX Expectations & Interaction Notes

### Validation Rules

| Field / Action | Validation | Error Message |
|----------------|------------|---------------|
| Approve — DoA financial limit | Invoice amount must be ≤ approver's DoA limit for the document type | "This invoice exceeds your approval authority. It will be escalated to the next authorised approver." |
| Approve — entity scope | Invoice entity must be in approver's entity scope | "This invoice is outside your authorised entity scope." |
| Reject — Rejection Reason | Required — must select from dropdown | Confirm button disabled until a reason is selected |
| Reject — Rejection Note | Required, minimum 10 characters | "Please enter a rejection note (minimum 10 characters)" |
| Hold — Hold Reason | Required, minimum 10 characters | "Please enter a reason for placing this invoice on hold" |
| Delegate This Item — Reason | Required, minimum 10 characters | "Please enter a reason for delegating this item" |
| Request Information — Message | Required, minimum 10 characters | Send button disabled until message is entered |
| OOO Delegation — Delegate | Required — must select a colleague | Save button disabled until a delegate is selected |
| OOO Delegation — Date Range | From date must be today or future; Until must be after From | "Please select a valid delegation date range" |

### Interaction Patterns

- Approval cards in My Queue are not expandable by default. The evidence panel is revealed when the user clicks the **Details** button — it expands inline beneath the card. Clicking **Details** again collapses it. Only one card's evidence panel is open at a time.
- The MiniDiff evidence panel shows PO vs. Invoice field values side by side. Fields where the values match are shown in muted text. Fields with a delta (price, quantity, tax rate) are highlighted in red with the delta amount and percentage shown inline. If no variances exist, a green "All lines matched" indicator is shown at the top.
- In AI Assisted mode, the AI Recommendation panel appears in the top section of each approval card — above the action buttons — and is visually distinct (light blue / purple background depending on theme) to signal it is advisory, not directive.
- In AI Agents mode, auto-approved items never appear in My Queue. They only appear in the Approved tab history with an "AI Approved" badge. Approvers cannot reverse an AI Agents auto-approval from the Approvals page — that requires an AP Manager action from the Resolution Center.
- The SLA Status indicator on each card shows a countdown (e.g., "6h remaining") in amber when within 2 hours of breach, and switches to a red overdue indicator (e.g., "3h overdue") once breached.
- The Approval Chain Progress indicator (e.g., "Level 2 of 4") shows the current step the invoice is at within the full chain — not just the current approver's position. This provides context for downstream approvers.
- OOO Delegation banner: when OOO delegation is active, a persistent amber banner is shown at the top of the Approvals page: "Out-of-office delegation is active — approvals being routed to [Delegate Name] until [Date]." with a Manage link.

### Edge Cases & Empty States

- My Queue with no pending items: shows a clean empty state with message: "You have no pending approvals. All items are processed." with a link to the Approved tab.
- My Queue with all items overdue: the SLA Overdue metric tile turns red and a banner appears above the queue: "You have [N] overdue approvals — SLA breached."
- If an approver's DoA profile is not configured in Admin, clicking My Approval Authority modal shows: "Your approval authority profile has not been configured. Contact your AP Administrator."
- If the AI service is unavailable in AI Assisted mode, the AI Recommendation panel shows: "AI recommendation unavailable — please proceed with manual review." The approval workflow remains fully functional.
- If a delegated item is actioned by the delegate before the original approver attempts to Recall, the Recall button is disabled and a tooltip shows: "This item has already been actioned by [Delegate Name]."
- If the ERP payment status sync fails for an item in the Approved tab, the payment status column shows: "Sync pending" in muted text rather than a blank cell.

---

## Section 8 — Integration & Dependency Notes

| Dependency | Nature | Impact on Feature | Owner |
|------------|--------|-------------------|-------|
| Business Rules Engine — Phase 6: Approval Routing | Approval chain composition (who approves, in what order, under what conditions) is determined by routing rules configured in the Business Rules module. | The Approvals module consumes the output of the routing engine. Incorrect routing rules result in approvals routing to the wrong person or chain level. | Engineering |
| DoA / Authority Management (Admin) | Each approver's financial limits, entity scope, and cost centre scope are configured in Admin. | DoA enforcement in the Approvals module reads from Admin configuration. If Admin profiles are incomplete, DoA blocks cannot fire correctly. | Engineering |
| Workflow Engine | Invoice status advancement after an approval decision (to the next chain level, or to Posted/Rejected) is orchestrated by the workflow engine. | Approval actions must trigger the correct downstream workflow transition. | Engineering |
| AI Processing Engine | AI Recommendation panels and AI Agents autonomous approvals are generated by the AI agent layer. | In AI Assisted and AI Agents modes, the recommendation and confidence score depend on the AI agent having evaluated the invoice. | Engineering |
| Notification Service | In-app notifications for approval requests, delegation events, SLA breaches, and escalations are delivered by the notification service. | Approval request notifications and delegation alerts depend on reliable notification delivery. | Engineering |
| User Directory | Delegate selection (OOO and item-level), chain routing, and DoA lookup all require access to the user directory. | Stale or incomplete user data would result in incorrect routing or failed delegate lookups. | Engineering |
| ERP Integration | Payment status (Paid / Scheduled / Pending / On Hold) displayed in the Approved history tab is synced from the ERP. | ERP sync failures result in stale or missing payment status data. | Engineering |

---

## Section 9 — Prototype Reference Log

| Version | Date | URL | What Changed | Approved by |
|---------|------|-----|-------------|-------------|
| v1.0 | June 17, 2026 | https://workspace.mohanrajasivaku.replit.app/approvals | Initial prototype — approval queue (My Queue, Delegated Out, Approved, Rejected tabs), approval card with SLA status and approval chain progress, AI Recommendation panel (AI Assisted / AI Agents modes), AI Agents autonomous approval with confidence threshold, DoA enforcement block, My Approval Authority modal (financial limits / entity scope / cost centre scope / escalation rules / SoD), Out-of-Office delegation modal (date-bounded, scope-limited), item-level Delegate This Item with Recall, inline evidence panel with MiniDiff PO vs Invoice comparison, rejection workflow (reason + note + routing), Put on Hold and Request Information actions, metrics summary strip (Pending Your Action / SLA Overdue / Delegated Out / Approved This Week). | Mohan |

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
