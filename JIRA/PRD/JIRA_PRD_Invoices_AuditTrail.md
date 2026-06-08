# PRD: Invoices — Audit Trail (Audit Tab & Audit Packet)

---

## Document Header

| Field | Value |
|-------|-------|
| Feature Name | Invoices — Audit Trail (Audit Tab & Audit Packet) |
| Epic Reference | AP2.0-EPIC-Invoices-AuditTrail (JIRA/Epic/JIRA_EPIC_Invoices_AuditTrail.md) |
| Prototype Reference | https://workspace.mohanrajasivaku.replit.app/invoices |
| PRD Version | v1.0 |
| Author | Product Owner |
| Approved by | Mohan |
| Status | Draft |
| Date | May 28, 2026 |
| Engineering Counterpart | Kaushal |

---

## Section 1 — Feature Overview

The Audit Trail feature provides a complete, tamper-proof record of every event on an invoice — from receipt through posting — surfaced via the Audit tab in the Invoice Detail page. Three view modes serve different audiences: **Invoice Journey** shows the lifecycle as a visual step sequence; **Status Timeline** renders a Gantt-style bar chart of time spent in each state with SLA breach markers; **Full Audit** provides a chronological, row-level table of every field change, rule evaluation, approval action, and system event. The **Audit Packet** export allows any of this content to be downloaded as a certified PDF or ZIP for compliance, period-close, or dispute resolution purposes. All views are read-only and all entries are immutable.

---

## Section 2 — Open Questions

| # | Question | Owner | Target Date | Status |
|---|----------|-------|-------------|--------|
| 1 | Should SLA thresholds shown in the Status Timeline be configurable per entity or invoice type, or are they fixed platform defaults? | Mohan | TBD | Open |
| 2 | Should the Full Audit view have pagination or infinite scroll for invoices with very long audit histories (e.g., 200+ events)? | Mohan | TBD | Open |
| 3 | Should rule evaluation entries in the Full Audit show the full rule condition logic (e.g., "Net Amount > PO Net Amount"), or only the rule name and result? | Mohan | TBD | Open |
| 4 | Should the Audit Packet "Original Document" checkbox include all versions of the document (e.g., if the invoice was re-uploaded), or only the latest version? | Mohan | TBD | Open |
| 5 | Is there a retention policy for audit events? Should events older than a defined period be archived rather than displayed in the Full Audit view? | Mohan | TBD | Open |
| 6 | Should the generated Audit Packet carry a system-generated certification stamp (e.g., hash, generation timestamp, Alevate signature), or is it an unsigned export? | Mohan | TBD | Open |

---

## Section 3 — Business Scenario

**Current state:** When an auditor or Finance Controller asks "what happened to this invoice?" the AP team must manually piece together the history from ERP logs, email threads, workflow notes, and approval notifications — often spanning multiple systems and taking hours. There is no single document that captures every field edit, every rule result, every approval decision, and every SLA breach in a structured, time-ordered format.

**Who the users are:** The primary users are Finance Controllers and AP Managers, who need audit history for period-close reviews, audit responses, and exception investigations. External auditors require the Audit Packet as a certified export for compliance engagements. AP Specialists use the Invoice Journey and Full Audit views to diagnose why an invoice stalled or failed — without needing to call anyone. Approvers rarely use the Audit tab but may reference it to understand what happened before their step.

**Trigger:** A user opens the Audit tab when: investigating why an invoice has been in Exception for several days, preparing evidence for an external audit, performing a period-close review of posted invoices, or tracing back a field change to identify who modified a value and when.

**End state:** A Finance Controller can open the Status Timeline on any invoice and see immediately where time was consumed and whether any SLA was breached. An external auditor receives a certified PDF containing field-level history, all rule evaluation results, and the complete approval chain — in one download, in minutes. An AP Manager diagnosing an exception can use the Full Audit table to trace the exact sequence of events that led to the failure, including the specific rule that triggered it.

---

## Section 4 — Key Requirements / Flows

---

### Flow 1 — Invoice Journey View

**Requirement:** The Invoice Journey view presents the invoice's processing lifecycle as a visual step sequence, allowing users to see at a glance which stages completed successfully and where issues occurred.

**Flow Steps:**

1. User opens the Invoice Detail page and clicks the Audit tab. The Invoice Journey view is shown by default (or the most recently active view is restored).
2. The view toggle shows three options: **Invoice Journey** (active), Status Timeline, Full Audit.
3. The Invoice Journey renders a sequential stepper: **Received → Extraction → Validation → Matching → Coding → Auto-Approval → Workflow → Posted**.
4. Each step shows its state:
   - **Completed** (filled checkmark, muted colour) — step finished without issues.
   - **Completed with Event** (filled checkmark, amber or red indicator) — step completed but had a notable event (e.g., a rule failure, exception raised, or manual override).
   - **Active** (highlighted, current processing position).
   - **Pending** (unfilled, not yet reached).
   - **Skipped** (dashed outline — e.g., Auto-Approval step skipped because threshold was not met).
5. User hovers or clicks a step with a "Completed with Event" indicator — an inline detail panel shows the associated events for that step (e.g., "Rule VAT-002 failed at Validation — Invoice Tax Amount missing").

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 2 — Status Timeline View

**Requirement:** The Status Timeline renders a Gantt-style horizontal bar chart showing the cumulative time spent in each invoice state, with SLA breach markers where configured thresholds were exceeded.

**Flow Steps:**

1. User clicks the **Status Timeline** toggle.
2. A horizontal bar chart renders. The x-axis represents elapsed calendar time from the invoice received date. Each invoice state occupies a proportional horizontal segment:
   - **Automated Processing** (grey)
   - **Exception** (red)
   - **Approval** (teal)
   - **On Hold** (amber)
   - Any other applicable states (Rejected, Returned to AP, etc.)
3. A colour legend is shown below the chart identifying each state.
4. One or more vertical red markers appear on the timeline where an SLA was breached.
5. User hovers a breach marker — a tooltip appears: "Approval SLA — Threshold: 48h — Actual: 7d 4h."
6. The chart includes date labels on the x-axis at meaningful intervals (e.g., every day or every week depending on the invoice's total elapsed time).
7. The chart is read-only — no interaction beyond hover tooltips.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 3 — Full Audit View

**Requirement:** The Full Audit view provides a chronological, row-level table of every event that occurred on the invoice. Each entry is immutable and includes sufficient detail for compliance and investigation purposes.

**Flow Steps:**

1. User clicks the **Full Audit** toggle.
2. A chronological table renders with all events, oldest first. The table columns are: **Event Type** (icon + label), **Actor** (user full name or "System"), **Timestamp**, **Detail**.
3. The table contains entries across the following categories:
   - **Field Changes:** "Invoice Date updated — Old: 01 Mar 2026 / New: 05 Mar 2026" by Maria Santos at 10:42 AM.
   - **Status Transitions:** "Status changed to Exception" by Rule Engine at 11:05 AM — triggered by Rule VAR-001.
   - **Approval Events:** "Approved by James Lee (Finance Director)" at 2:30 PM — with reason "Within budget, consistent with PO."
   - **Rule Evaluations:** "Rule VAR-001 — Price Variance — FAILED: Invoice unit price $12.50 vs PO $11.75" by System.
   - **Exception Events:** "Exception assigned to Maria Santos (AP Specialist)" by System at 11:06 AM.
   - **ERP Events:** "Posted to SAP successfully — ERP Document #4900012345" by System at 4:15 PM.
   - **System Events:** "Auto-matched to PO 4500089012 — 3 of 4 lines matched" by System.
4. Each field change entry clearly shows old and new values.
5. Each rule evaluation entry shows the rule name, rule ID, result (Pass / Fail / Warning), and a brief outcome description.
6. There are no edit or delete controls on any row.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 4 — Audit Packet Export

**Requirement:** Users can generate and download a certified Audit Packet containing selected content from the invoice's audit history in PDF or ZIP format.

**Flow Steps:**

1. User clicks the **Audit Packet** button (visible on the Audit tab in all three views).
2. The Audit Packet dialog opens with:
   - **Content (checkboxes):** Original Document, Field History, Rule Results, Workflow History, Comments.
   - **Format (radio):** PDF / ZIP.
3. By default, all five content checkboxes are checked.
4. User unchecks "Comments" and "Original Document" and selects PDF format.
5. The "Generate" button is active because at least one content checkbox is checked.
6. User clicks "Generate" — the dialog shows a brief loading state. The download begins automatically.
7. The downloaded PDF contains: a cover page identifying the invoice number, supplier, entity, and generation timestamp; a Field History section with a table of all field changes including actor, timestamp, old value, and new value; a Rule Results section with a table of all rule evaluations including rule ID, name, and outcome; a Workflow History section with the full approval chain and all step outcomes.
8. If ZIP format is selected, each content type is a separate file within the archive (e.g., `field_history.pdf`, `rule_results.pdf`, `original_invoice.pdf`).

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

## Section 5 — Acceptance Criteria

### Audit Tab General

- [ ] The Audit tab is accessible from the Invoice Detail page. Three view toggle options are present: Invoice Journey, Status Timeline, Full Audit. Exactly one is active at a time. The active toggle is visually highlighted.
- [ ] Navigating between the three view toggles does not require a page reload — each view renders in place.
- [ ] All three views are read-only. No edit or delete controls are present in any view.

### Invoice Journey View

- [ ] All 8 lifecycle steps render in the correct sequence: Received, Extraction, Validation, Matching, Coding, Auto-Approval, Workflow, Posted.
- [ ] Completed steps are visually distinct from pending steps. Skipped steps render with a dashed outline. The active step is highlighted differently from completed steps.
- [ ] Steps that had associated events (rule failure, exception, manual override) show a visual indicator (amber or red). Hovering or clicking the indicator reveals the event detail inline.

### Status Timeline View

- [ ] A horizontal Gantt-style bar chart renders. Each state occupies a proportional segment of the x-axis based on actual elapsed time in that state.
- [ ] State segments are colour-coded. A legend identifying each state colour is present below the chart.
- [ ] SLA breach markers render as distinct vertical indicators at the correct elapsed-time position. Hovering each marker shows a tooltip with the SLA type, threshold, and actual elapsed duration.
- [ ] The x-axis represents calendar time from the invoice received date. Date labels are present at appropriate intervals.
- [ ] The chart is read-only. No interactive controls are present beyond hover tooltips.

### Full Audit View

- [ ] The Full Audit table renders all events in chronological order, oldest first. Every row includes event type icon + label, actor name (or "System"), timestamp, and detail.
- [ ] Field change entries include field name, old value, and new value.
- [ ] Rule evaluation entries include rule name, rule ID, result (Pass / Fail / Warning), and outcome description.
- [ ] Approval event entries include approver name, role, action taken (Approved / Rejected / Delegated / Returned), and reason where provided.
- [ ] ERP event entries include the ERP system name and posting status.
- [ ] No edit or delete controls are present. Rows are not selectable for modification.

### Audit Packet

- [ ] The Audit Packet button is visible on the Audit tab in all three view modes.
- [ ] Clicking the button opens a dialog with five content checkboxes (Original Document, Field History, Rule Results, Workflow History, Comments) and two format options (PDF, ZIP). All checkboxes are checked by default.
- [ ] The Generate button is disabled when all five content checkboxes are unchecked. It becomes active as soon as at least one is checked.
- [ ] Clicking Generate triggers a download in the selected format (PDF or ZIP). The downloaded file includes only the content types selected.
- [ ] PDF format produces a single document with sections for each selected content type.
- [ ] ZIP format produces an archive where each selected content type is a separate file.
- [ ] Field History in the packet includes: actor name, timestamp, field name, old value, new value for every entry.
- [ ] Rule Results in the packet include: rule ID, rule name, evaluation timestamp, and outcome (Pass / Fail / Warning) for every entry.
- [ ] Workflow History in the packet includes: each approval step, approver name, role, action, timestamp, and reason where applicable.

---

## Section 6 — Out of Scope

- Configuring which events are captured in the audit log — event capture is system-defined and not administrator-configurable in this release.
- Bulk Audit Packet generation for multiple invoices simultaneously — covered in the Invoice List View Bulk Actions feature.
- Audit trail for non-invoice records (Supplier changes, Entity changes, Field Settings changes) — covered in their respective module Epics.
- Real-time audit log streaming to external SIEM, compliance, or monitoring systems.
- Audit Packet export in formats other than PDF and ZIP (e.g., JSON, CSV, XML).
- Audit log search, advanced filtering, or keyword search within the Full Audit view (future release).
- Cryptographic certification or digital signing of Audit Packet PDFs.

---

## Section 7 — UX Expectations & Interaction Notes

### Validation Rules

| Field / Action | Validation | Error Message |
|----------------|------------|---------------|
| Audit Packet — Content | At least one checkbox must be selected | "Generate" button is disabled until at least one content type is selected |
| Audit Packet — Format | One format must be selected | PDF is selected by default; the Generate button is always active if a format is selected and at least one content type is checked |

### Interaction Patterns

- The three view toggle options (Invoice Journey / Status Timeline / Full Audit) function as a tab-style toggle group — exactly one is active at all times. The last active view is preserved if the user navigates away and returns to the Audit tab within the same session.
- The Audit Packet button maintains the same position relative to the view toggles regardless of which view is active — it is not inside any individual view.
- In the Status Timeline, hovering a state segment (not a breach marker) may optionally surface a tooltip showing the state name and total elapsed duration in that state (e.g., "Exception — 3d 14h"). This provides additional context without cluttering the chart.
- In the Full Audit view, "System" appears as the actor for all events triggered by automated processing (rule engine, matching engine, auto-approval, ERP sync). Specific system component names are not shown to the user — only "System" is surfaced.
- Timestamps in all three views and in the Audit Packet use the user's local timezone. The packet cover page also states the timezone used.

### Edge Cases & Empty States

- If the invoice has only just been received and no processing has completed, the Invoice Journey view shows all steps after "Received" as pending. The Status Timeline shows only the "Automated Processing" state with minimal elapsed time. The Full Audit view shows a single entry: "Invoice received — [timestamp]."
- If no SLA thresholds are configured for the entity or invoice type, the Status Timeline renders without breach markers. No empty-state message is shown for the absence of markers — the chart simply has no markers.
- If the invoice has no associated comments and the user includes "Comments" in the Audit Packet, the Comments section in the packet renders with a note: "No comments recorded for this invoice."
- If the Original Document cannot be retrieved during Audit Packet generation, the system shows an error on that content type: "Original document unavailable — please retry or deselect this content type." Other selected content types are not affected.
- If the invoice has a very large number of Full Audit events (e.g., 200+ entries), the table paginates or uses virtual scrolling to maintain UI performance.

---

## Section 8 — Integration & Dependency Notes

| Dependency | Nature | Impact on Feature | Owner |
|------------|--------|-------------------|-------|
| Invoice Processing Engine | Status transitions and automated system events are emitted by the processing engine and written to the audit log | Full Audit completeness depends on the processing engine emitting events for every state change | Engineering |
| Business Rules Engine | Rule evaluation results (rule name, ID, outcome) are emitted by the rules engine and recorded in the audit log | Rule Results section in Full Audit and Audit Packet depends on rules engine event emission | Engineering |
| Workflow Engine | Approval events (action taken, approver, timestamp, reason) are recorded when the workflow engine processes each step | Workflow History in the Audit Packet depends on the workflow engine writing approval events to the audit store | Engineering |
| Document Storage | Audit Packet "Original Document" content type requires retrieval of the original invoice attachment | If the document storage service is unavailable, Original Document content type cannot be included in the packet | Engineering |
| SLA Configuration Service | SLA breach markers in the Status Timeline require SLA thresholds to be defined per entity or invoice type | If SLA thresholds are not configured, breach markers cannot be rendered — the chart renders without them | Engineering |

---

## Section 9 — Prototype Reference Log

| Version | Date | URL | What Changed | Approved by |
|---------|------|-----|-------------|-------------|
| v1.0 | May 28, 2026 | https://workspace.mohanrajasivaku.replit.app/invoices | Initial prototype — Audit tab with three view toggles: Invoice Journey (8-step lifecycle sequence with event indicators), Status Timeline (Gantt horizontal bar chart with state colour-coding, x-axis calendar time, SLA breach markers with hover tooltips), Full Audit (chronological immutable event table covering field changes / status transitions / approval events / rule evaluations / exception events / ERP events / system events); Audit Packet dialog (5 content checkboxes, PDF/ZIP format selection, Generate action). | Mohan |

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
