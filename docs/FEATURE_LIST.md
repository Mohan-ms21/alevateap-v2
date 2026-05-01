# Alevate AP v2.0 — Full Feature List

**Product:** Alevate AP — AI-Native Enterprise Accounts Payable Platform  
**Version:** 2.0  
**Last Updated:** May 1, 2026

---

## Table of Contents

1. [Platform Foundation](#1-platform-foundation)
2. [Invoice Management](#2-invoice-management)
3. [Approval Workflows](#3-approval-workflows)
4. [Resolution Center](#4-resolution-center)
5. [Suppliers Module](#5-suppliers-module)
6. [Purchase Orders](#6-purchase-orders)
7. [Business Rules Engine](#7-business-rules-engine)
8. [Master Data Management](#8-master-data-management)
9. [Digital Workforce — AI Agents](#9-digital-workforce--ai-agents)
10. [AI Insights & Analytics](#10-ai-insights--analytics)
11. [Supplier Portal](#11-supplier-portal)
12. [ERP Integrations](#12-erp-integrations)
13. [System Administration & Settings](#13-system-administration--settings)

---

## 1. Platform Foundation

### 1.1 Navigation & Layout
- Persistent left sidebar navigation with collapsible toggle
- Grouped navigation: Core Operations, Master Data, Configuration
- Top navigation bar with global search, dark/light mode toggle, notification bell, and user profile
- Breadcrumb navigation on all detail pages
- Global search across invoices, vendors, and PO numbers

### 1.2 Authentication & Access Control
- Login with Replit authentication (OAuth)
- Role-based access control (RBAC) with standard roles: AP Specialist, AP Manager, Controller/CFO, System Administrator, Approver, Buyer/Requisitioner, MDM Specialist
- Session management and secure token handling

### 1.3 Multi-Entity / Multi-Tenancy
- Entity Scope Selector across all major modules (Global All Scopes, or per Company Code)
- Scoped rules, settings, and data by Company Code
- Global defaults with Company Code overrides (inheritance model)
- Multi-Entity rule scope (select multiple company codes in a single rule)

### 1.4 ERP Sync
- Last-sync timestamp displayed on all relevant pages
- Manual "Sync Now" trigger
- Sync status indicators (active, warning, error)

### 1.5 Notifications
- Notification bell with unread count badge
- System alerts for circuit breaker events, sync failures, and agent escalations

### 1.6 Theme Support
- Light mode and dark mode with persistent preference stored in localStorage

### 1.7 Export & Reporting
- Data export (CSV/Excel) available from Invoices, Suppliers, and Purchase Orders list pages
- Attachment bulk export by date range and status
- Email report scheduling (frequency, recipients)

---

## 2. Invoice Management

### 2.1 Invoice List Page
- Status tabs: All, Pending Review, Processing, Matched, Coded, In Approval, Auto-Approved, On Hold, Rejected, Posted
- KPI summary tiles for total invoices, pending review, auto-approval rate, average processing time, and on-hold count
- Searchable and filterable data grid with advanced filter system
- Saved views and filter presets with pinning
- Column management (show/hide, reorder, resize)
- Pagination with configurable page size

### 2.2 Invoice Grid Columns
- Invoice Number, Supplier Name, Invoice Date, Due Date, Currency, Gross Amount, Net Amount, Tax Amount
- Status badge with color coding
- AI Confidence Meter (% score with color band)
- Matched PO reference, Entity Code, Assigned To
- Early payment discount callout (DiscountCallout component)

### 2.3 Invoice Detail Page
- Full invoice header (supplier, dates, amounts, currency, payment terms)
- Document comparison view (scanned image vs extracted fields side-by-side)
- Line item grid with GL account, cost center, quantity, unit price, tax code, and matching status per line
- Status timeline and audit trail
- Attached documents panel
- Exception summary panel
- Inline actions: Approve, Reject, Put On Hold, Reassign, Request Information

### 2.4 Invoice Actions
- Bulk approve, bulk reject, bulk reassign, bulk put on hold
- Row-level actions: View, Edit, Approve, Reject, On Hold, Download, View in ERP
- Export selected invoices (data + attachments)

### 2.5 Advanced Filter System
- Filter by: Status, Supplier, Entity, Amount Range, Date Range, Currency, Invoice Type, Assigned To, Matching Status, PO Number, Risk Score, Invoice Source
- Saved filter presets with naming, pinning, and deletion
- OR/AND logic within filter groups

### 2.6 Invoice Source Tracking
- Source tag: Alevate Capture (OCR), Supplier Portal (direct), EDI, E-Invoicing
- AI confidence score displayed per invoice and per field

### 2.7 Create Invoice
- Manual invoice creation form for ad-hoc invoices
- Header fields: supplier, invoice number, invoice date, due date, currency, payment terms, invoice type
- Line item entry with GL account, cost center, amount, and tax code
- Attachment upload

---

## 3. Approval Workflows

### 3.1 Approvals Queue
- Pending approvals list with status badges and aging indicators
- Approval count badge on sidebar navigation item
- Filterable by entity, supplier, amount range, and due date
- Sortable by due date, amount, and submission date

### 3.2 Approval Actions
- One-click Approve and Reject from the list
- Approval detail view with full invoice context, line items, matching summary, and coding
- Add approval notes / comments before approving or rejecting
- Request additional information from submitter

### 3.3 Delegation of Authority (DoA)
- Configurable financial tier table in Global Settings (Tier 1–4 with min/max amount bands per tier)
- Role assignment per tier (AP Specialist, AP Manager, Controller, CFO)
- DoA tiers used by Phase 6 Approval Routing rules when "Apply Financial Policy" strategy is selected

### 3.4 Sequential & Parallel Approval Routing
- Sequential routing (step by step approver chain)
- Parallel routing (all approvers simultaneously)
- Line-item split routing (split by cost center or project, route each split to its owner, merge when all approved)
- Configurable SLA per approval step (days until escalation) with escalation path

### 3.5 Audit Trail
- Every approval action logged with: user, timestamp, action, and comment
- Full chain of custody visible on Invoice Detail

---

## 4. Resolution Center

### 4.1 Dual-Mode Interface
- Manual Mode: Human-driven exception worklist with queue management
- Agent Mode: AI Cockpit view with autonomous resolution tracking

### 4.2 Manual Mode — Exception Worklist
- KPI dashboard: total exceptions, auto-resolved today, average resolution time, SLA breach risk
- Queue tabs: All Exceptions, Price Variance, Missing PO, Coding Issues, Duplicates, Data Quality
- Sortable and filterable grid with: Invoice Number, Supplier, Issue Type, Amount, Age, Assigned To, Priority
- Row actions: Assign, Resolve, Put On Hold, Escalate, View Invoice
- Bulk actions: Bulk assign, bulk resolve, bulk escalate
- Saved views and filter presets

### 4.3 Resolution Drawer
- Side-by-side resolution UI per exception type:
  - **Price Variance:** Show invoice price vs PO price, variance amount/%, allow override or rejection
  - **Coding Resolution:** GL account and cost center lookup with suggestion, approve or modify coding
  - **Missing Document:** Upload missing GR, confirm receipt, or waive requirement with reason
  - **Duplicate Detection (DuplicateDetective):** Side-by-side comparison of potential duplicate invoices; mark as duplicate or confirm as unique
  - **Data Integrity Fix (DataFixer):** Field-level correction UI with validation, source comparison, and correction audit
- Resolution notes required before closing

### 4.4 Agent Mode — AI Cockpit
- Live Command Rail: Start / Pause / Stop agent processing, set agent speed (Conservative / Balanced / Aggressive), live processing rate counter
- Velocity HUD: Resolved this session, auto-resolved %, escalations, current queue depth
- Smart Clusters: Pattern-grouped exceptions that the agent resolved autonomously (e.g., "Price Variance < 2% — 12 resolved")
- Focus Stack: Exceptions the agent flagged for human guidance, ranked by confidence gap
- Agent Resolution Modal: Shows AI's proposed resolution, reasoning chain, confidence score, field-level diff, and human Accept / Reject / Modify actions
- Agent Training: Thumbs-up / thumbs-down on each AI decision to reinforce or correct agent behavior

### 4.5 Exception Types
- Matching Discrepancy (price variance, quantity variance, tax variance)
- Receiving Issue (missing GR, partial GR, inspection failure)
- Cost Object (missing GL, missing cost center, invalid coding)
- Workflow (missing PO, blocked supplier, data quality failure)

---

## 5. Suppliers Module

### 5.1 Supplier List Page
- KPI tiles: Total Suppliers, Supplier Portal Adoption %, Unused Credits $, Critical Risk count, Pending Onboarding count
- Data table with: Supplier Identity (name + number), Country flag, ERP badge, Entity Codes, Primary Contact, Tax/VAT ID
- Watchlist toggle (star icon, persists per supplier)
- Bulk actions: Export selected, Sync selected
- Advanced filters: ERP System, Country, Status, Vendor Category, Portal Status, Risk Level
- Saved views
- ERP sync status and Sync Now button

### 5.2 Supplier 360 Profile — Header
- Supplier avatar (initials fallback), Legal Name, Supplier Number, Country flag, ERP system badge, Status badge
- Last synced timestamp and entity count
- Header KPIs: Spend YTD, Risk Score, Match Rate (last 90 days), Unused Credits, Trust Score
- Actions: Watchlist toggle, Sync Now, Edit, Actions menu (View Invoices, Create Invoice, Download Profile, Flag for Review)

### 5.3 Overview Tab
- Supplier Summary: Legal Name, ERP System, Status, Supplier Category badge, Portal Status, Last Synced, Member Since, Supplier Number, Country
- Risk & Performance panel: Donut risk score gauge, Spend YTD, Match Rate, Invoice Count YTD, Avg Invoice Value, Open Invoices, Overdue Invoices
- Quick Actions bar
- Activity feed (recent events)

### 5.4 Identity Tab
- Two-column layout: General Information card + Address card (side by side)
- General Information: Supplier Number, ERP System, Legal Name, Additional Name Lines, Industry Sector, Default Currency, One-Time Supplier, Blocked for Posting, SAP-specific fields (Account Group, Head Office Number, Alternative Payee, Reconciliation Account) with Advanced ERP Fields toggle, Supplier Category (editable in Alevate)
- Address card: Copy Address button, Open in Google Maps button, Building/Number, Street, District, City, Region/State, Postal Code, PO Box, Country
- Edit mode: Inline editing for Alevate-owned fields (Supplier Category, Invoice Submission Method, Preferred Invoice Format); ERP fields shown as locked with source tooltip
- Save / Cancel footer in edit mode

### 5.5 Banking Tab
- VAT Accounts section with registration type, verification status, valid-from date, and source
- Company-code-level bank accounts list
- Add VAT Account modal (6 fields: VAT Number, Registration Type, Country, Verification Status, Valid From, Source)
- Bank account verification status indicators

### 5.6 Contacts Tab
- Contact cards grid layout
- Per card: Avatar (initials), Full Name, Title, Contact Type, Primary badge (solid pink with star icon for primary contact), Alevate badge for Alevate-managed contacts, ERP badge color
- Contact details per card: Email (mailto link), Phone Number (tel link, shown when present), Address (street, city, region, postal, country)
- Contact card actions: Send Email, Edit Contact
- Add Contact button → AddContactModal
- AddContactModal fields: First Name, Last Name, Job Title, Contact Type, Email, Phone Number, Address fields, Is Primary toggle
- Edit existing contact inline

### 5.7 Tax & Compliance Tab
- Tax Identification section: all tax ID fields per region
- VAT Registration section: VAT accounts with status badges
- Compliance Status table: jurisdiction rows with column headers (Jurisdiction, Status, Expiry, Last Review, Notes)
- Withholding Tax section
- Status badges: Compliant (green), Non-Compliant (red), Pending (amber), Exempt (muted)

### 5.8 Portal Tab
- Portal onboarding status (Active / Not Registered / Pending)
- Portal adoption KPIs: invoices submitted via portal, portal vs email split, average data quality score
- Invite supplier to portal / resend invite actions
- Portal settings: preferred submission method (editable), preferred invoice format (editable)

### 5.9 Activity Tab
- Chronological activity feed for the supplier
- Event types: Sync events, invoice submissions, contact updates, portal invitations, rule triggers, manual notes
- Add note action

### 5.10 Supplier Category System
- Six categories: Strategic, Preferred, Standard, Occasional, One-Time, High Risk
- Color-coded badges per category
- Category drives routing rules, auto-approval eligibility, and risk scoring

---

## 6. Purchase Orders

### 6.1 PO List Page
- Data grid: PO Number, Supplier, Entity, Status, Total Amount, Open Amount, Currency, Created Date
- Status filters: All, Open, Partially Matched, Fully Matched, Closed, Cancelled
- Advanced filters: Supplier, Entity, Date Range, Amount Range, Currency
- Search by PO number or supplier

### 6.2 PO Detail Page
- PO Header: PO Number, Supplier, Entity, Currency, Total Amount, Open Amount, Status, Created By, Created Date
- Line Items grid: Line number, description, GL account, quantity ordered, quantity received, quantity invoiced, unit price, line total, matching status
- Matched invoices panel: list of invoices matched to this PO with match status and amount
- GR (Goods Receipt) confirmations list
- Field dictionary reference for all PO fields

### 6.3 Matching Status
- Per-line matching status: Unmatched, Partially Matched, Fully Matched
- Header-level open amount updates dynamically as invoices are matched
- Visual tolerance indicators (within tolerance / over tolerance)

---

## 7. Business Rules Engine

### 7.1 Rules Workspace
- Card view (visual tiles) and List view (sortable table) for all rules
- Phase filter tabs: All, Data Quality, Matching, Coding & Allocation, Variance & Controls, Auto-Approval, Approval Routing
- Additional filters: Status (Active/Inactive/Draft), Scope (Global/Entity), Processing Mode (Rules/AI Assisted/Agentic AI), Created By
- Sort by: Priority, Name, Last Modified, Hit Rate, Created Date
- Per-rule metrics: Hit Rate, Last Triggered, Avg Processing Time
- Metrics timeframe selector (YTD, Last 30 Days, Last 90 Days)
- Global Change History (audit log of all rule changes)
- Bulk actions: Activate, Deactivate, Clone, Delete selected rules

### 7.2 Rule Card (Card View)
- Rule name, phase badge, status toggle (Active/Inactive)
- Priority number, scope badge (Global / Entity Code)
- Processing mode badge (Rules Only / AI Assisted / Agentic AI)
- Hit rate metric, last triggered timestamp
- Quick actions: Edit, Clone, Activate/Deactivate, Delete

### 7.3 Create / Edit Rule Wizard (4 Steps)
- **Step 1 — Select Type:** Choose which of the 6 phases this rule belongs to; shows phase description and flow control behavior
- **Step 2 — AI Assistant (Optional):** Natural language rule description → AI generates conditions and actions as a starting point
- **Step 3 — Builder:** Full IF/THEN condition and action builder with drag-and-drop reordering
- **Step 4 — Preview:** Simulated test against sample invoice data; shows which conditions matched and what actions would fire

### 7.4 Condition Builder
- Condition library organized by category (Financial Scope, Organization, Vendor, Invoice Details, Project & Classification, etc.)
- AND / OR combinator selection between conditions
- Nested condition groups (parenthetical logic)
- Operators: equals, not equals, contains, not contains, greater than, less than, between, is empty, is not empty, is one of, is not one of
- Field-level operator reference per condition type

### 7.5 Phase 1 — Data Quality Rules
- Validate invoice fields before processing begins
- Actions: Block Invoice, Flag as Warning, Auto-Correct Field, Request Data from Supplier, Create Exception, Skip Remaining Rules
- Enforce rules like: required fields per invoice type, date range limits, duplicate invoice detection, supplier master verification, currency code validation

### 7.6 Phase 2 — Matching Rules
- Four matching models: 2-Way (Invoice ↔ PO), 3-Way (+ Goods Receipt), 4-Way (+ Inspection), Contract Compliance
- Strategy Tab: Matching model selection, AI fuzzy match toggle, UoM conversion toggle, Smart Wait configuration
- Tolerances Tab: Price tolerance (% and/or amount), Quantity tolerance, Tax tolerance, Freight logic, Header charges validation
- Actions: Match to PO, Match to Contract, Flag Unmatched, Create Exception

### 7.7 Phase 3 — Coding & Allocation Rules
- Auto-assign GL Accounts, Cost Centers, Profit Centers, Project codes, WBS Elements, Tax codes
- Full Assignment mode (single code set) or Split Allocation mode
- Split Allocation: percentage-based, amount-based, or quantity-based splits across multiple cost objects
- Apply To selector: Non-PO Invoices, PO Invoices, All Invoices
- Actions: Set GL Account, Set Cost Center, Set Profit Center, Set Tax Code, Apply Split Allocation

### 7.8 Phase 4 — Variance & Controls Rules
- Detect runtime discrepancies after matching and coding
- Threshold types: Percentage, Amount, or Both (whichever is hit first)
- Exception categories: Matching Discrepancy, Receiving Issue, Cost Object, Workflow
- Actions: Create Exception, Block for Approval, Notify AP Manager, Escalate to Agent
- Run All (default) — every check executes regardless of prior matches

### 7.9 Phase 5 — Auto-Approval Rules
- Automatically approve invoices that meet defined criteria
- Per-rule guardrails: Safety Cap (max amount per invoice), Daily Value Limit, Daily Count Limit
- Audit Sampling: configurable % of qualifying invoices randomly routed for manual audit instead of auto-approval
- Posting strategy: Immediate Post, Post at Night, Post on Payment Date
- System-wide circuit breaker: max daily auto-approval value, max daily transaction count, fallback assignee, email alert to AP Manager when limits are hit
- First Match wins (Stop on first qualifying rule)

### 7.10 Phase 6 — Approval Routing Rules
- Route invoices not auto-approved to human approvers
- Strategy 1: Apply Financial Policy (DoA tiers from Global Settings)
- Strategy 2: Custom Workflow with manual step definition
- Routing types: Sequential, Parallel, Line-Item Split
- Line-Item Split: group by cost center or project, route each split to its owner, merge signoff when all approved, header charges fallback configuration
- Approver step: role type (User, Role, Cost Center Manager, Profit Center Manager, Department Head, CFO), specific user or dynamic role lookup
- SLA per step: days until escalation, escalation path
- Run All (default) — multiple routing rules can apply

### 7.11 Rule Scoping
- Global: applies to all entities
- Company Code: applies to a single entity
- Multi-Entity: applies to a selected subset of entities
- Rules inherit global defaults unless a company-code-specific rule overrides

### 7.12 Processing Modes (per rule)
- **Rules Only:** Pure deterministic rule execution, no AI involvement
- **AI Assisted:** AI suggests actions, human confirms before the action is applied
- **Agentic AI:** AI acts autonomously within the rule's guardrails; humans see the decision in audit trail and can override

---

## 8. Master Data Management

### 8.1 Master Data Landing Page
- Overview cards for all master data domains with record count and last sync timestamp
- Quick-link navigation to each domain

### 8.2 GL Accounts (Chart of Accounts)
- Full chart of accounts list with GL Account Number, Description, Account Type, Currency, Status
- Search and filter by account type and status
- GL Account Detail page: all ERP fields, linked cost centers, usage history

### 8.3 Cost Centers
- Cost center list with code, description, responsible manager, company code, validity dates
- Cost Center Detail: hierarchy view, linked GL accounts, active invoices, spend YTD

### 8.4 Profit Centers
- Profit center list and detail with hierarchy and linked cost objects

### 8.5 WBS Elements
- WBS (Work Breakdown Structure) project element list and detail
- Linked to project coding in Coding & Allocation rules

### 8.6 Currencies
- Active currency list with ISO code, description, exchange rate, last updated
- Currency Detail: exchange rate history

### 8.7 Payment Terms
- Payment terms list: Code, Description, Net Days, Discount % and discount days
- Payment Terms Detail

### 8.8 Payment Methods
- Payment method list: Code, Description, Type (ACH, Wire, Check, etc.)

### 8.9 Tax Codes
- Tax code list: Code, Description, Tax Rate %, Jurisdiction, Valid From / To
- Tax Code Detail with rate history

### 8.10 UoM Conversions
- Unit of Measure conversion list for use in matching (AI-assisted UoM conversion toggle in Phase 2)

### 8.11 Order Numbers
- Internal order / project order number reference list

### 8.12 Entities (Company Codes)
- Entity list with Company Code, Name, Country, Currency, ERP System
- Entity Detail: address, fiscal year variant, linked workflows

### 8.13 Onboarding
- Supplier onboarding queue and workflow management

---

## 9. Digital Workforce — AI Agents

### 9.1 Agents Overview Page
- List of configured AI agents with name, assigned phase(s), current status (Active, Paused, Training), and performance metrics
- Agent performance: decisions made, auto-resolution rate, escalation rate, accuracy score

### 9.2 Agent Configuration
- Assign agent to one or more processing phases
- Set autonomy level: Conservative (escalate most), Balanced, Aggressive (resolve most autonomously)
- Set confidence threshold for autonomous action vs escalation
- Enable / disable agent training from human feedback

### 9.3 Agent Decision Audit Trail
- Every autonomous AI decision logged with: timestamp, invoice ID, decision type, confidence score, reasoning summary
- Human override recorded and fed back as training signal
- Full decision chain visible per invoice

### 9.4 Human-in-the-Loop Escalation
- Agents escalate uncertain decisions to the Resolution Center Focus Stack
- Human can Accept, Reject, or Modify the proposed resolution
- Thumbs-up / thumbs-down training signals update agent behavior over time

---

## 10. AI Insights & Analytics

### 10.1 Dashboard
- Coming Soon status (placeholder with feature roadmap preview)
- Planned KPIs: Touchless Rate, Exception Rate, Avg Cycle Time, Spend Analytics, Supplier Performance, AI Decision Accuracy

### 10.2 Analytics Page
- Multi-period trend charts (Spend YTD, Invoice Volume, Auto-Approval Rate, Exception Rate)
- Supplier performance rankings
- Processing efficiency metrics by entity and by supplier category

### 10.3 AI Insights Module
- Coming Soon status
- Planned features: anomaly detection alerts, duplicate payment risk signals, spend pattern analysis, supplier risk scoring, working capital optimization recommendations

---

## 11. Supplier Portal

### 11.1 Portal Adoption Tracking
- Portal adoption rate KPI on Suppliers list page (% of registered suppliers vs total)
- Per-supplier portal status: Active, Pending Invitation, Not Registered
- Portal adoption rate tracked as a strategic KPI (higher portal = lower OCR cost)

### 11.2 Supplier Onboarding via Portal
- Send portal invitation from the Supplier Profile → Portal Tab
- Resend invitation, revoke access
- Onboarding status tracking in the Onboarding page

### 11.3 Portal Submission Settings (per supplier)
- Invoice Submission Method: Email, Portal, EDI (Alevate-editable field)
- Preferred Invoice Format: PDF, XML, CSV, PEPPOL (Alevate-editable field)
- Settings editable in the Supplier Profile Identity Tab (edit mode)

### 11.4 Data Quality Benefit
- Invoices submitted via portal are flagged with "Portal" source
- Portal invoices skip OCR extraction and have higher baseline confidence scores
- AI Confidence Meter displays source-adjusted scores

---

## 12. ERP Integrations

### 12.1 Supported ERP Systems
- SAP S/4HANA Cloud
- SAP ECC (On-Premise)
- Microsoft Dynamics 365 Business Central
- Oracle Financials
- NetSuite
- Generic REST API (OpenAPI Connector)

### 12.2 ERP Integration Settings Page
- Connection status per ERP instance (Connected, Warning, Error)
- Sync configuration: sync frequency, master data domains to import, posting mode
- Last sync timestamp and sync history log
- Test Connection and Sync Now actions

### 12.3 Inbound Data (ERP → Alevate)
- Vendor / Supplier Master records
- GL Account chart
- Cost Center hierarchy
- Profit Centers and WBS Elements
- Purchase Orders and line items
- Goods Receipt confirmations
- Tax code configuration
- Company Code definitions
- Fiscal period calendars

### 12.4 Outbound Data (Alevate → ERP)
- AP document creation (header + lines)
- GL account assignments and cost allocations
- Tax calculations
- Approval status and approver chain
- Document attachments
- Payment block status

### 12.5 Payment Sync
- Payment status synced back from ERP after payment run
- Payment Cleared status updates invoice lifecycle in Alevate
- Bank clearing confirmation propagation

### 12.6 ERP Field Ownership Model
- ERP-owned fields: displayed in UI with lock icon and ERP source tooltip; not editable in Alevate
- Alevate-owned fields: fully editable in Alevate (Supplier Category, Invoice Submission Method, Preferred Invoice Format, Portal settings, Contact records added in Alevate)
- Field ownership clearly distinguished in Supplier Profile Identity Tab

---

## 13. System Administration & Settings

### 13.1 Global Settings
- **Automation Mode:** Rules Only, AI Assisted, or AI Agents — system-wide default with per-rule override
- **Financial Policy / Delegation of Authority (DoA):** Configurable tier table (Tier 1–4 with amount bands and assigned role per tier)
- **Auto-Approval Safety Nets:** Max daily auto-approval value, max daily transaction count, fallback assignee, circuit breaker email alert configuration
- **Default Currency and Fiscal Calendar**
- **Invoice Aging Thresholds:** configurable SLA days for each status (new, pending, overdue)

### 13.2 Field Settings
- Custom field configuration per invoice and supplier record
- Field visibility and required/optional toggle per field per entity

### 13.3 User & Role Management
- User list with Name, Email, Role, Status, Last Login
- Invite new user by email with role assignment
- Edit role, deactivate, or remove user
- Role definitions: AP Specialist, AP Manager, Controller, CFO, System Administrator, Approver, Buyer, MDM Specialist
- Approval delegation settings per user

### 13.4 Master Data Settings
- Configure which ERP master data domains to import
- Set import frequency and conflict resolution rules (ERP wins vs Alevate wins)

### 13.5 Audit & Compliance
- Full audit trail for every human and AI action: user, timestamp, action, affected record, before/after values
- SOX-compliant logging
- Audit log export

### 13.6 Notification Settings
- Configure email alerts for: circuit breaker events, SLA breaches, agent escalations, sync failures, new invoice received
- Per-role notification routing

---

## Appendix A — Processing Pipeline Quick Reference

| Phase | Name | Purpose | Default Flow |
|-------|------|---------|-------------|
| 1 | Data Quality | Validate input fields, formats, duplicates | Run All |
| 2 | Matching | Match to PO/GR/Contract, calculate variance | First Match |
| 3 | Coding & Allocation | Assign GL, cost center, tax code, split alloc | Run All |
| 4 | Variance & Controls | Detect runtime discrepancies, create exceptions | Run All |
| 5 | Auto-Approval | Approve without human intervention | First Match |
| 6 | Approval Routing | Route to human approver(s) | Run All |

---

## Appendix B — Processing Mode Comparison

| Mode | Who Decides | Human Role | Use Case |
|------|------------|-----------|---------|
| Rules Only | Deterministic rules | Full control, rules are the only logic | Conservative / regulated environments |
| AI Assisted | AI suggests, human confirms | Confirms or overrides AI suggestions | Transition phase, building AI trust |
| Agentic AI | AI acts autonomously | Oversight, training, exception handling | Mature deployments, high-volume |

---

## Appendix C — Key Personas

| Persona | Primary Modules |
|---------|----------------|
| AP Specialist | Invoices, Approvals, Resolution Center |
| AP Manager | Resolution Center, Business Rules, Analytics, Settings |
| Controller / CFO | Approvals, Analytics, Global Settings |
| System Administrator | Settings, ERP Integration, User Management |
| Approver | Approvals queue |
| Buyer / Requisitioner | Purchase Orders |
| MDM Specialist | Master Data Management, Suppliers |
