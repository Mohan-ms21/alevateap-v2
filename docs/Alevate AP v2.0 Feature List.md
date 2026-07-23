# Alevate AP v2.0 — Features & Functionalities

**Product:** Alevate AP — AI-Native Enterprise Accounts Payable Platform  
**Version:** 2.0  
**Last Updated:** July 22, 2026

> **Legend**  
> ★ Key Feature — core to the primary value proposition  
> ◆ Key Differentiator — capability that sets Alevate AP apart from traditional AP solutions

---

## Table of Contents

1. [Platform Foundation](#1-platform-foundation)
2. [Invoice Management](#2-invoice-management)
3. [Exceptions Management](#3-exceptions-management)
4. [Resolution Center](#4-resolution-center)
5. [Approvals Workspace](#5-approvals-workspace)
6. [Suppliers Module](#6-suppliers-module)
7. [Purchase Orders](#7-purchase-orders)
8. [Business Rules Engine](#8-business-rules-engine)
9. [Master Data Management](#9-master-data-management)
10. [Digital Workforce — AI Agents](#10-digital-workforce--ai-agents)
11. [Analytics & AI Insights](#11-analytics--ai-insights)
12. [Supplier Portal](#12-supplier-portal)
13. [ERP Integrations](#13-erp-integrations)
14. [System Administration & Settings](#14-system-administration--settings)

---

## 1. Platform Foundation

### 1.1 Navigation & Layout
Persistent left sidebar with collapsible toggle, grouped into Core Operations, Master Data, and Configuration sections. Top bar includes global search, dark/light mode toggle, notification bell, and user profile.

### 1.2 Authentication & Role-Based Access Control ★
Full OAuth login via Replit. Role-based access control (RBAC) gates every module and action. Supported roles: AP Specialist, AP Manager, Controller/CFO, System Administrator, Approver, Buyer/Requisitioner, MDM Specialist. UI adapts dynamically — menus, buttons, and data visibility change per role.

### 1.3 Role Impersonation (Prototype Mode)
A role switcher in the UI allows testers and demo users to switch between all supported roles and see the interface exactly as each role would experience it.

### 1.4 Multi-Entity / Multi-Tenancy ★
Entity Scope Selector on all major modules allowing scoped views by Company Code or a global "All Scopes" view. Rules and settings inherit global defaults with per-entity overrides.

### 1.5 Dark Mode & Theming
Full light and dark mode support with persistent localStorage preference. All components — including tables, panels, modals, and charts — are theme-aware.

### 1.6 Notifications
Notification bell with unread count badge. System alerts for circuit breaker events, sync failures, and agent escalations.

### 1.7 Export & Reporting
CSV/Excel data export from Invoices, Suppliers, and Purchase Orders list pages. Attachment bulk export by date range and status. Email report scheduling with configurable frequency and recipients.

---

## 2. Invoice Management

### 2.1 Invoice List Page ★
Tabbed status view: All, Pending Review, Processing, Matched, Coded, In Approval, Auto-Approved, On Hold, Rejected, Posted. KPI summary tiles above the grid show total invoices, pending review count, auto-approval rate, average processing time, and on-hold count.

### 2.2 Advanced Filter System ◆
Filter by any combination of: Status, Supplier, Entity, Amount Range, Date Range, Currency, Invoice Type, Assigned To, Matching Status, PO Number, Risk Score, and Invoice Source. Supports OR/AND logic within filter groups. Saved filter presets can be named, pinned, and deleted.

### 2.3 AI Confidence Meter ◆
Each invoice displays an AI confidence score (%) with a color-coded band (green/amber/red) indicating how reliably the document was extracted. Score is source-adjusted — portal submissions start higher than OCR-extracted documents.

### 2.4 Invoice Detail Page ★
Side-by-side view of the original scanned document alongside the extracted structured data. Line item grid with GL account, cost center, quantity, unit price, tax code, and per-line matching status. Full status timeline and audit trail. Exception summary panel and attached documents panel.

### 2.5 Invoice Source Tracking
Source tag per invoice: Alevate Capture (OCR), Supplier Portal (direct submission), EDI, or E-Invoicing. Source influences confidence scoring and processing priority.

### 2.6 Manual Invoice Creation
Form-based manual entry for ad-hoc invoices including header fields, line items, GL account/cost center assignment, and attachment upload.

### 2.7 Bulk Actions
Bulk approve, bulk reject, bulk reassign, and bulk put on hold. Row-level actions: View, Edit, Approve, Reject, On Hold, Download, View in ERP.

### 2.8 Early Payment Discount Alerts
Invoices with available early payment discounts are flagged with a DiscountCallout indicator in the grid so AP teams can prioritize payment to capture savings.

---

## 3. Exceptions Management

### 3.1 Exceptions Queue ★
Dedicated Exceptions page with a full data grid showing all open exceptions across the organization. Columns include: Invoice Number, Supplier, Exception Type, Supporting Condition, Severity, Assigned To, Days Open, Amount, Entity, and Received Date.

### 3.2 Exception Severity & Prioritisation
Each exception is tagged High, Medium, or Low severity with color-coded badges. The grid is sortable by severity and days open to enable effective queue prioritisation.

### 3.3 Exception Type Coverage ◆
The platform handles 25+ distinct exception types across five categories:

**Supplier Exceptions**
- Supplier Issue — covers Supplier Name mismatch, Supplier Age out of range, Supplier Blocked Is None Of, and Bank Details Changed conditions
- Supplier Not Found — supplier identity cannot be matched to master data
- Supplier Blocked — supplier has an active Payment Block, Posting Block, or Deletion Flag
- Supplier Bank Details Changed — bank details changed within a configured number of days; triggers verification workflow
- Supplier Identification Issue — supplier identity data conflicts

**Document & Field Exceptions**
- Missing Required Field — a mandatory header or line field is absent; condition-specific correction input rendered
- Invalid Field Format — a field value does not conform to the expected format
- Field Value Mismatch — field value conflicts with reference data
- Missing Header PO Reference — PO reference absent from invoice header
- Closed / Invalid PO — referenced PO is closed, cancelled, or does not exist
- Document Context Mismatch — document type or context does not match the configured rule

**Matching & Financial Exceptions**
- Calculation / Amount Error — covers Tax Does Not Equal Sum of Lines, Total Does Not Equal Sum of Lines, Zero Value Document, and other calculation variants
- Currency Mismatch — document currency does not match the expected PO/supplier currency
- UOM Mismatch — unit of measure on one or more lines differs from the PO UOM
- Payment Terms Issue — document payment terms differ from supplier or PO defaults
- Date Out of Range — invoice date or due date falls outside configured valid range

**Hold Types**
- Compliance Hold, Legal Hold, AP Processing Hold, Variance Hold, Quality Hold — distinct hold workflows with appropriate release conditions
- Supplier Investigation — escalated supplier-level investigation hold
- Internal Inquiry — open inquiry tracking with status and reassignment options

**Data & Structural Exceptions**
- Line Item Structure Issue — line-level data structure does not conform to expected format
- Missing Goods Receipt — GR confirmation absent for a 3-Way or 4-Way match requirement
- Inactive GL Account — assigned GL account is inactive in the chart of accounts
- Suspected Duplicate — document flagged as a potential duplicate of an existing record
- Data Quality Review — catch-all for documents requiring manual data quality assessment

### 3.4 Supporting Condition Display
Each exception shows its matched IF-condition text (e.g., "Supplier Age Less Than 90", "UOM Does Not Match") alongside the matched rule name, giving AP specialists full context without leaving the queue.

### 3.5 Exception Filtering & Search
Filter exceptions by type, severity, assigned owner, entity, date range, and resolution status. Search by invoice number, vendor name, or exception ID.

---

## 4. Resolution Center

### 4.1 Dual-Mode Interface ◆
The Resolution Center operates in two modes simultaneously accessible via a mode toggle: Manual Mode for human-driven exception resolution, and Agent Mode (AI Cockpit) for monitoring autonomous AI resolution activity.

### 4.2 Exception Resolution Panel ★ ◆
A slide-over panel opens for each exception with a fully context-aware resolution UI. The panel shows:
- **Document Summary Card** — invoice number, supplier, amount, due date, and status at a glance
- **Matched Rule** — the business rule that triggered the exception
- **Issue Summary Statement** — a natural-language description of the issue including "Found in document" (the captured value) to help the AP specialist understand the discrepancy immediately

### 4.3 Condition-Aware Resolution Actions ◆
The resolution panel renders a different set of actions and input fields depending on the specific exception type AND the exact condition that triggered it. For example:
- A "Supplier Issue" exception triggered by a "Supplier Name" mismatch shows a supplier search field
- The same "Supplier Issue" triggered by "Supplier Age Less Than" or "Bank Details Changed" shows a no-resolution alert with a disabled submit
- "Supplier Blocked Is Any Of" shows no resolution options; "Is None Of" is handled separately as a Supplier Issue
This prevents misapplied resolutions and guides specialists to the correct action for each specific scenario.

### 4.4 Resolution Action Types
Depending on the exception, the following action patterns are available:
- **Correct value** — input the corrected value (text, date, search, dropdown) and reprocess
- **Keep Current Value** — confirm the captured value is intentionally correct; requires a resolution note
- **Update PO Reference** — search and link a valid open purchase order
- **Update and Reprocess** — apply a correction and trigger document reprocessing
- **Convert to Hold** — escalate to a specific hold type (Compliance, Supplier Investigation, etc.)
- **Reassign** — route to a different team or individual
- **Mark Reviewed and Continue** — record that the exception was reviewed and allow processing to continue
- **No resolution available** — alert shown with submit disabled; AP specialist must resolve manually in the source system

### 4.5 Specialised Resolution UI Components ◆
Beyond simple text inputs, the panel renders rich input components matched to the data type:
- **Supplier Search** — live search across supplier master data by name, number, Tax ID, or country; results show Supplier Name, Number, Country, and ERP Profile; submit enabled only when a supplier is selected
- **PO Search** — search open purchase orders by number or supplier
- **UOM Line Table** — editable table of affected line items with columns for PO UOM, document UOM, and a per-line UOM dropdown; submit enabled only when all lines have a UOM selected
- **Line Type Table** — editable table for line type classification per affected line item
- **Delivery Line Table** — editable table for delivery note assignment per line item
- **WBS Line Table** — editable table for WBS element assignment per line item
- **Comparison Card** — side-by-side display of two data values (e.g., current vs. previous bank details, document vs. PO data)
- **IBAN Search** — bank account search for supplier banking resolution

### 4.6 "Found in Document" Statement ★
Every exception resolution panel displays a clear "Found in document" statement showing exactly what value was captured from the invoice. For line-attribute exceptions (UOM, Line Type, WBS), this section is suppressed since the issue exists at line level, not document header level. For field-absence exceptions (Supplier Not Found), the section is also suppressed since there is no captured value to display.

### 4.7 Default Value Pre-population ◆
When a resolution action has a known preferred value (e.g., expected currency from PO context), the input field is pre-populated with that value when the panel opens. The AP specialist can accept the default or override it.

### 4.8 Resolution Note Requirement
Certain actions (Keep Current Value, Mark Reviewed) require an AP specialist to write a resolution note before the submit button becomes enabled. This enforces documentation of decisions for audit purposes.

### 4.9 Agent Mode — AI Cockpit ◆
- **Live Command Rail** — Start, Pause, or Stop agent processing with a configurable speed: Conservative, Balanced, or Aggressive
- **Velocity HUD** — Live counter of exceptions resolved this session, auto-resolved %, escalations, and current queue depth
- **Smart Clusters** — AI groups autonomously resolved exceptions by pattern (e.g., "Price Variance < 2% — 12 resolved") so humans can review at the cluster level rather than one by one
- **Focus Stack** — Exceptions the agent flagged for human guidance, ranked by confidence gap
- **Agent Resolution Modal** — Shows AI's proposed resolution, reasoning chain, confidence score, field-level diff, and human Accept / Reject / Modify controls
- **Agent Training** — Thumbs-up / thumbs-down feedback on each AI decision reinforces or corrects agent behavior over time

### 4.10 Cancel Document Workflow
From the resolution panel's action menu, an AP specialist can cancel a document. Cancellation drafts a pre-populated supplier notification email with the invoice number and reason, which the specialist can review and send before confirming cancellation.

---

## 5. Approvals Workspace

### 5.1 Approvals Queue ★
Pending approval list with status badges, aging indicators, and a count badge on the sidebar. Filterable by entity, supplier, amount range, and due date. Sortable by due date, amount, and submission date.

### 5.2 Two-Panel Approval Detail
Split-panel view: left panel shows the approval task context (matched rule, line items, coding, exception summary); right panel shows the full invoice detail. Approvers can review everything they need without switching screens.

### 5.3 Approval Actions
One-click Approve or Reject from the list. Inline approval with notes. Request additional information from the submitter before deciding.

### 5.4 Delegation of Authority (DoA)
Financial tier table (Tier 1–4 with amount bands and assigned approver roles) configured in Global Settings. DoA tiers are used by Phase 6 Approval Routing rules when "Apply Financial Policy" strategy is selected.

### 5.5 Sequential, Parallel & Line-Item Split Routing ◆
- Sequential: step-by-step approver chain
- Parallel: all approvers simultaneously, all must sign off
- Line-Item Split: each split (by cost center or project) routes independently to its cost object owner; the document proceeds only when all splits are approved

### 5.6 SLA & Escalation
Configurable SLA (days) per approval step. Automatic escalation when SLA is breached.

### 5.7 Full Audit Trail
Every approval action (approve, reject, request info, delegate) is logged with user, timestamp, and comment. Visible on Invoice Detail.

---

## 6. Suppliers Module

### 6.1 Supplier List Page ★
Data table with supplier identity, country, ERP badge, entity codes, primary contact, and Tax/VAT ID. KPI tiles: Total Suppliers, Portal Adoption %, Unused Credits, Critical Risk count, Pending Onboarding count. Watchlist toggle (persists per supplier). Advanced filters including ERP system, country, status, vendor category, portal status, and risk level. Saved views.

### 6.2 Supplier 360 Profile ★ ◆
A comprehensive supplier profile across five tabs — the single source of truth for all supplier data within the AP workflow:

- **Overview Tab** — Supplier summary, risk score gauge, spend YTD, match rate, invoice counts, and an activity feed of recent events
- **Identity Tab** — General information (legal name, ERP system, account group, category, block indicators), address, and full advanced ERP fields (SAP/Oracle-specific) behind a toggle. Alevate-owned fields are inline-editable; ERP-sourced fields are locked with a source tooltip
- **Banking Tab** — VAT account registrations with verification status, and company-code-level bank accounts with change history
- **Contacts Tab** — Contact card grid with avatar, role, type badge, email/phone/address, primary badge, and Add/Edit contact modal
- **Tax & Compliance Tab** — Tax IDs by region, VAT registrations with status badges, compliance jurisdiction table, and withholding tax information
- **Activity Tab** — Full chronological event feed with add-note capability

### 6.3 Supplier Category System
Six supplier categories: Strategic, Preferred, Standard, Occasional, One-Time, High Risk. Color-coded badges. Category influences routing rules, auto-approval eligibility, and risk scoring.

### 6.4 ERP Sync Status
Per-supplier last-sync timestamp, ERP badge, and manual Sync Now action. Field-level source tooltips indicate whether a value originated from SAP, Oracle, OCR extraction, or Alevate.

---

## 7. Purchase Orders

### 7.1 PO List Page
Grid with PO Number, Supplier, Entity, Status, Total Amount, Open Amount, Currency, and Created Date. Status filters: Open, Partially Matched, Fully Matched, Closed, Cancelled. Advanced filters and search.

### 7.2 PO Detail Page
PO header with all key fields, line item grid (quantity ordered/received/invoiced, unit price, line total, matching status per line), matched invoices panel, and GR confirmation list.

### 7.3 Matching Status
Per-line and header-level matching status with visual tolerance indicators. Open amount updated dynamically as invoices are matched.

---

## 8. Business Rules Engine

### 8.1 Rules Workspace ★
Card view and List view for all configured rules. Phase filter tabs, status/scope/mode filters, per-rule metrics (hit rate, last triggered, average processing time), and a metrics timeframe selector. Global Change History audit log of all rule changes. Bulk activate, deactivate, clone, and delete.

### 8.2 Six-Phase Processing Pipeline ★ ◆
Every document passes through up to six configurable phases in sequence:

| Phase | Purpose |
|---|---|
| 1 — Data Quality | Validate required fields and formats before processing begins |
| 2 — Matching | 2-Way, 3-Way, 4-Way, or Contract Compliance matching |
| 3 — Coding & Allocation | Auto-assign GL, cost center, profit center, project, tax code |
| 4 — Variance & Controls | Detect threshold breaches; create exceptions |
| 5 — Auto-Approval | Approve qualifying invoices touchlessly with guardrails |
| 6 — Approval Routing | Route remaining invoices to human approvers |

### 8.3 Rule Builder Wizard ◆
Four-step guided wizard: (1) Select phase, (2) optional AI-assisted natural language condition generation, (3) full IF/THEN visual builder, (4) preview simulated against sample invoice data.

### 8.4 Condition Builder ◆
Library of conditions organized by category (Financial Scope, Organization, Vendor, Invoice Details, Project & Classification, etc.). Supports AND/OR combinators, nested condition groups, and a full operator set (equals, not equals, contains, greater/less than, between, is empty, is one of, is not one of).

### 8.5 Three Processing Modes (per rule) ◆
- **Rules Only** — deterministic execution, no AI
- **AI Assisted** — AI proposes the action, human confirms before it fires
- **Agentic AI** — AI acts autonomously within the rule's guardrails; decisions appear in the audit trail and can be overridden

### 8.6 Auto-Approval Guardrails ★
Per-rule Safety Cap (max amount per invoice), Daily Value Limit, Daily Count Limit, and configurable Audit Sampling (random % routed for manual review). System-wide circuit breaker with email alert to AP Manager when limits are hit.

### 8.7 Coding & Allocation — Split Mode ◆
Split invoices across multiple cost objects using percentage, amount, or quantity-based splits. Supports GL Account, Cost Center, Profit Center, Project Code, and WBS Element splits in a single rule.

### 8.8 Rule Scoping
Global (all entities), Single Company Code, or Multi-Entity (selected subset) scope per rule. Entity-level rules override global defaults.

---

## 9. Master Data Management

### 9.1 Master Data Landing Page
Central hub with overview cards for all master data domains showing record count and last-sync timestamp. Quick-link navigation to each domain.

### 9.2 Domains Covered
GL Accounts (Chart of Accounts), Cost Centers, Profit Centers, WBS Elements, Currencies (with exchange rate history), Payment Terms, Payment Methods, Tax Codes, Unit of Measure Conversions, Internal Order Numbers, Entities (Company Codes), and Supplier Onboarding queue.

### 9.3 Field Dictionary
A managed dictionary of all invoice and PO field definitions, data types, validation rules, and source mappings. Used by the Business Rules Engine condition builder to enumerate valid fields and operators.

---

## 10. Digital Workforce — AI Agents

### 10.1 Agent Configuration ◆
Assign an AI agent to one or more processing phases. Set autonomy level: Conservative (escalate most decisions), Balanced, or Aggressive (resolve most autonomously). Configure confidence threshold for autonomous action vs. human escalation.

### 10.2 Agent Performance Dashboard
List of configured agents with current status (Active, Paused, Training), decisions made, auto-resolution rate, escalation rate, and accuracy score.

### 10.3 Human-in-the-Loop Feedback ◆
Every autonomous AI decision is logged with timestamp, invoice ID, decision type, confidence score, and a reasoning summary. Humans can Accept, Reject, or Modify any AI decision. Thumbs-up / thumbs-down training signals feed back into agent behavior over time.

---

## 11. Analytics & AI Insights

### 11.1 Analytics Page
Multi-period trend charts for Spend YTD, Invoice Volume, Auto-Approval Rate, and Exception Rate. Supplier performance rankings. Processing efficiency metrics by entity and by supplier category.

### 11.2 Dashboard KPIs
Processing health overview including Touchless Rate, Exception Rate, Average Cycle Time, and Volume trends.

### 11.3 AI Insights (Planned)
Anomaly detection alerts, duplicate payment risk signals, spend pattern analysis, supplier risk scoring, and working capital optimization recommendations.

---

## 12. Supplier Portal

### 12.1 Portal Adoption Tracking
Portal adoption rate KPI on the Suppliers list page. Per-supplier portal status: Active, Pending Invitation, Not Registered.

### 12.2 Supplier Onboarding via Portal
Send portal invitation from Supplier Profile → Portal Tab. Resend invitation, revoke access. Onboarding status tracked in the Onboarding module.

### 12.3 Portal Submission Benefits ◆
Invoices submitted via the Supplier Portal skip OCR extraction entirely, have higher baseline AI confidence scores, and are tagged with a "Portal" source indicator. This reduces processing cost and increases straight-through processing rates.

### 12.4 Per-Supplier Submission Settings
Invoice Submission Method (Email, Portal, EDI) and Preferred Invoice Format (PDF, XML, CSV, PEPPOL) are configurable per supplier in the Identity Tab (edit mode).

---

## 13. ERP Integrations

### 13.1 Supported Systems
SAP S/4HANA Cloud, SAP ECC (On-Premise), Oracle Fusion, Microsoft Dynamics 365, and generic REST connector.

### 13.2 Bidirectional Sync
Master data (suppliers, GL accounts, cost centers, currencies, tax codes) synced from ERP into Alevate. Processed invoices and coding decisions posted back to ERP on approval.

### 13.3 Field-Level Source Transparency ◆
Every field on every supplier, PO, and invoice record displays a source tooltip indicating whether the value originated from SAP, Oracle, OCR extraction, manual entry, or Alevate's own processing. This makes it immediately clear what data is trustworthy and what may need verification.

### 13.4 Sync Controls
Last-sync timestamp on all relevant pages, manual "Sync Now" trigger, and sync status indicators (active, warning, error).

---

## 14. System Administration & Settings

### 14.1 Global Settings — Financial Tiers
Delegation of Authority (DoA) tier configuration table: Tier 1–4 with minimum and maximum amount bands, and assigned approver role per tier. Used by Phase 6 Approval Routing.

### 14.2 Field Settings — Dictionary Management
Manage the platform field dictionary: add, edit, or deprecate field definitions used across the condition builder and invoice processing pipeline.

### 14.3 ERP Integration Settings
Configure connection credentials, sync frequency, field mapping, and sync status monitoring per ERP system.

### 14.4 User & Role Management
Create and manage user accounts, assign roles, configure role permissions per module, and manage access control lists.

### 14.5 Quick-Start Guide (Onboarding Overlay)
First-time users see an onboarding overlay ("Quick Guide") with a structured introduction to key platform capabilities. State is persisted per user in localStorage.

---

## Key Differentiators Summary

| Differentiator | Description |
|---|---|
| ◆ Condition-Aware Resolution Panel | Resolution UI adapts to the specific exception type AND the exact IF-condition that triggered it — not just the exception category |
| ◆ Six-Phase Rule Pipeline | Modular, ordered processing pipeline gives organisations fine-grained control over every stage of document handling |
| ◆ Three Processing Modes per Rule | Each rule independently operates as Rules Only, AI Assisted, or Agentic AI — no platform-wide autonomy setting |
| ◆ AI Agent Cockpit | Live command rail, smart clusters, and focus stack allow humans to supervise AI resolution at scale without reviewing every decision |
| ◆ Supplier 360 Profile | Full supplier intelligence — identity, banking, contacts, compliance, and portal status — in one unified profile |
| ◆ Field-Level Source Transparency | Every data point is traceable to its origin (SAP, Oracle, OCR, Portal, Manual) |
| ◆ Split Coding & Allocation | Multi-dimension cost allocation (GL, Cost Center, WBS, Project) with percentage, amount, or quantity splits in a single rule |
| ◆ Supplier Portal with Confidence Boost | Direct portal submissions skip OCR and receive elevated AI confidence, directly improving touchless rates |
| ◆ Line-Item Split Approval Routing | Invoices split by cost object, each routed to the relevant owner, merged only when all splits are approved |
| ◆ Human-in-the-Loop Agent Training | Every AI decision is reviewable, correctable, and used as a training signal — agents improve from real AP specialist decisions |
