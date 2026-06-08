# Epic: Invoices — Audit Trail (Audit Tab & Audit Packet)

---

## Document Information

| Attribute | Value |
|-----------|-------|
| Version | 1.0 |
| Last Updated | May 28, 2026 |
| Status | Draft |
| Owner | AP Automation Product Team |

---

## Linked PRD

JIRA/PRD/JIRA_PRD_Invoices_AuditTrail.md

## Linked Prototype

https://workspace.mohanrajasivaku.replit.app/invoices

---

## Section 1: Feature Overview

The Audit Trail feature provides AP teams, Finance Controllers, and external auditors with a complete, tamper-proof record of every event that occurred on an invoice — from the moment it was received through extraction, validation, matching, approval, and ERP posting. It is accessed via the Audit tab within the Invoice Detail page and surfaces three distinct views — Invoice Journey, Status Timeline, and Full Audit — each serving a different audience and use case. An Audit Packet export allows users to generate a certified, downloadable record (PDF or ZIP) of the complete invoice history for compliance, period-close, or dispute resolution purposes.

---

## Section 2: Business Scenario

Today, when an auditor or Finance Controller asks "what happened to this invoice and why did it take three weeks to post?", the AP team must manually reconstruct the history from ERP logs, email threads, and workflow system notes — often across multiple systems. There is no single document that shows the complete chain of events with timestamps, actors, rule results, and approval decisions in one place.

With the Audit Trail, the full invoice lifecycle is captured automatically from the moment the invoice enters Alevate. A Finance Controller can open the Status Timeline and immediately see that 14 days were spent in the Approval phase with an SLA breach at Day 7. An external auditor can download an Audit Packet with all rule results, field history, and approval decisions in a certified PDF. An AP Manager can use the Invoice Journey view to understand exactly which automated step created the exception that caused the delay — without asking anyone.

---

## Section 3: Key Requirements / Flows

### Audit Tab Layout

1. The Audit tab within the Invoice Detail page shall provide three view modes, selectable via a toggle control: **Invoice Journey**, **Status Timeline**, and **Full Audit**.
2. All three views are read-only — no editing or deletion of audit entries is permitted from any view.

---

### Invoice Journey View

3. The Invoice Journey view shall present the invoice's lifecycle as a step-by-step narrative sequence: Received → Extraction → Validation → Matching → Coding → Auto-Approval → Workflow → Posted.
4. Each step shall show its completion state (completed, active, pending, or skipped) and any associated events (e.g., rule failures at Validation, exceptions at Matching).

---

### Status Timeline View

5. The Status Timeline view shall render a **Gantt-style horizontal bar chart** showing the cumulative time the invoice spent in each state: Automated Processing, Exception, Approval, On Hold, and any other applicable states.
6. Each state segment shall be colour-coded to allow visual identification of where time was consumed.
7. **SLA breach markers** shall be rendered as distinct vertical indicators on the timeline at the point(s) where the configured SLA threshold was exceeded. Hovering a breach marker shall surface a tooltip identifying the SLA type, threshold, and actual elapsed time.
8. The timeline x-axis shall represent elapsed calendar time from the invoice received date to its current or final state.

---

### Full Audit View

9. The Full Audit view shall render a **chronological table** of every event that occurred on the invoice, from the first to the most recent. Each row shall include: event type (icon + label), actor (user name or system), timestamp, and a detail description.
10. The Full Audit shall capture, at minimum, the following event categories:
    - **Field Changes:** Every field value edit — showing field name, old value, new value, and the actor who made the change.
    - **Status Transitions:** Every invoice status change, with the triggering actor (user or rule engine) and reason where applicable.
    - **Approval Events:** Each approval step action — Approved, Rejected, Delegated, Returned — with actor, timestamp, and any associated reason or comment.
    - **Rule Evaluations:** Results of every business rule executed against the invoice — rule name, rule ID, result (Pass / Fail / Warning), and any output values.
    - **Exception Events:** Exception creation, assignment, and resolution events.
    - **ERP Events:** ERP sync, posting attempt, posting confirmation, or posting error — with ERP system identifier.
    - **System Events:** Automated actions taken by the processing engine (e.g., auto-matched, auto-approved, auto-coded).
11. The Full Audit table entries shall be immutable — no entry can be edited or deleted by any user role.

---

### Audit Packet

12. An **Audit Packet** button shall be present on the Audit tab (accessible from all three views).
13. Clicking the Audit Packet button shall open a dialog with the following controls:
    - **Content selection (checkboxes):** Original Document, Field History, Rule Results, Workflow History, Comments.
    - **Format selection (radio):** PDF or ZIP.
14. The system shall generate and download the Audit Packet after the user confirms their selection. The packet shall include only the content types the user selected.
15. The generated Audit Packet shall be suitable for use as a certified compliance document — field history entries shall include actor names and timestamps; rule results shall include rule IDs and outcomes; approval entries shall include approver names, roles, timestamps, and reasons.

---

## Section 4: Acceptance Criteria

### Audit Tab General

1. The Audit tab is accessible from the Invoice Detail page. All three view toggle options are present: Invoice Journey, Status Timeline, Full Audit.
2. All three views are read-only. No edit or delete controls are present in any view.
3. The active view toggle is visually distinguished from the inactive toggles.

### Invoice Journey View

4. The Invoice Journey view renders all lifecycle steps in the correct sequence. Completed steps are visually distinct from pending steps. The active (current) step is highlighted.
5. Events associated with each step (e.g., rule failure at Validation) are visible within or adjacent to that step's node — they do not appear on an unrelated step.

### Status Timeline View

6. The Status Timeline renders a horizontal bar chart. Each invoice state occupies a proportional segment of the timeline based on actual elapsed time.
7. State segments are colour-coded and include a legend identifying each state colour.
8. SLA breach markers render as distinct vertical indicators at the correct elapsed-time position. Hovering each marker shows a tooltip with the SLA type, threshold, and actual elapsed duration.
9. The x-axis represents calendar time starting from the invoice received date. The scale adjusts automatically to fit the invoice's total elapsed duration.

### Full Audit View

10. The Full Audit table renders all events in chronological order, oldest first. Every event row includes: event type icon + label, actor name (user full name or "System" for automated events), timestamp, and detail description.
11. Field change entries include the field name, old value, and new value.
12. Rule evaluation entries include the rule name, rule ID, and result (Pass / Fail / Warning).
13. Approval event entries include the approver's name, role, action taken, and reason where one was provided.
14. ERP posting entries include the ERP system name and posting status (Attempted / Confirmed / Failed).
15. The table is read-only — no editing or deletion controls are present.

### Audit Packet

16. The Audit Packet button is visible on the Audit tab regardless of which view toggle is active.
17. Clicking Audit Packet opens a dialog with five content checkboxes (Original Document, Field History, Rule Results, Workflow History, Comments) and two format options (PDF, ZIP). The dialog has a "Generate" / confirm button and a cancel option.
18. At least one content checkbox must be selected — the Generate button is disabled when all checkboxes are unchecked.
19. Clicking Generate triggers a download. The downloaded file includes only the selected content types in the selected format.
20. Field History in the packet includes actor name and timestamp for every entry. Rule Results include rule ID and outcome. Approval entries include approver name, role, timestamp, and reason.

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | May 28, 2026 | Product Team | Initial Epic — Audit tab with three view toggles: Invoice Journey (lifecycle step sequence with event associations), Status Timeline (Gantt horizontal bar chart with state colour-coding and SLA breach markers with tooltips), Full Audit (chronological immutable event table covering field changes, status transitions, approval events, rule evaluations, exception events, ERP events, system events); Audit Packet export dialog (5 content checkboxes, PDF/ZIP format, certified compliance document output). All views read-only. |

---

> **Out of scope for this Epic:** Audit trail configuration (which events are captured is system-defined — not administrator-configurable in this release). Bulk Audit Packet generation for multiple invoices simultaneously — addressed in the Invoice List View Bulk Actions Epic. Audit trail for non-invoice records (Supplier changes, Entity changes) — covered in their respective module Epics. Real-time audit streaming to external SIEM or compliance systems. Audit log export in formats other than PDF and ZIP (e.g., JSON API, CSV).
