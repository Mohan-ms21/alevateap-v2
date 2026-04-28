# Alevate AP v2.0 — Feature List

> AI-native enterprise accounts payable platform

---

## 1. Invoice Management

### Invoice List (Invoices Page)
- Paginated, sortable, filterable invoice table with 38 mock invoices across multiple vendors, statuses, and document types
- **Status badges** with contextual colours: Processing, Pending Approval, Exception, Needs Review, Approved, Posted, Paid, On Hold, Rejected
- **Document type** support: Invoice, Credit Note, Debit Note, Self-Billing
- **AI confidence scores** displayed per invoice with colour-coded tiers (High / Medium / Low)
- **Column visibility toggle** — show/hide any column via a popover picker; selections persisted to localStorage
- **Custom fields** — add up to 5 custom header fields and 5 custom line-item fields, also persisted to localStorage
- **Sticky header row** with column-level sort

### Elastic Search & Filtering
- Multi-token AND search across all invoice fields
- **Field-prefix syntax** for targeted search:
  - `vendor:` / `supplier:` — vendor name
  - `status:` — invoice status
  - `po:` / `po#:` — purchase order number
  - `invoice:` / `inv:` — invoice number
  - `doc:` / `type:` — document type
  - `company:` / `buyer:` / `entity:` — company code
  - `currency:` — currency
  - `assignee:` / `owner:` — assigned user
  - `line:` / `desc:` / `description:` — line-item descriptions
  - `gl:` — GL account
  - `cost:` — cost centre
  - `exception:` — exception type
  - `amount:` — invoice amount
  - `date:` — invoice date
- Info tooltip on the search input with full syntax guide
- Status filter tabs (All, Processing, Exception, Pending Approval, Needs Review, Approved/Posted, Paid, On Hold, Rejected)
- Date range picker filter
- Assignee filter
- Company code filter

### Bulk Actions
- Multi-select via checkboxes with "Select All" support
- **Bulk Export** — export selected invoices to CSV/Excel
- **Bulk Audit Packets** — generate downloadable audit PDFs for 1–25 invoices (ZIP for multiple)
- **Bulk Add Comment** — apply a comment to all selected invoices
- Bulk action bar appears dynamically when invoices are selected; row action menu shows "—" when multiple rows are selected

### Row Actions (Three-dot Menu)
- View Invoice
- Quick Approve
- Request Info
- Generate Audit Packet (single invoice)
- Export
- Put On Hold
- Assign To

---

## 2. Invoice Detail (v2.0)

### Layout & Navigation
- Fixed header zone with invoice number, status badge, vendor name, and amount
- Active-users bar showing who is currently viewing or approving, with colour-coded pills (viewing / approving / locked)
- **Lock Status** component: Unlocked, Locked by Me (with Release Lock), Locked by Other (with Request Access / Take Over)
- Resizable document-panel split view: PDF viewer on the left, structured data on the right
- Collapsible AI Intelligence Sidebar (toggle arrow on right edge)
- Processing mode banner (Rules Only / AI Assisted / AI Agents) — non-dismissable

### Content Tabs
1. **Invoice Details** — header fields, line items with filtering, tax summary
2. **Matching** — 3-way match status (PO / GR / Invoice) with field-level diff highlights
3. **Exceptions** — active exception cards with resolution workflow
4. **Approvals** — approval chain with step-by-step progress, DoA levels, approver avatars
5. **Comments** — threaded comments with internal/external toggle and @mention support
6. **Attachments** — drag-and-drop file management with reordering
7. **Supplier** — embedded supplier summary card with quick-action links
8. **Audit** — three view modes (see below)
9. **ERP** — ERP posting status and field mapping
10. **Analytics** — spend analytics and invoice history for this vendor

### Audit Tab — Three View Modes
- **Invoice Journey** — visual horizontal timeline of phases with status icons and duration
- **Full Audit Trail** — structured event log with:
  - 9 event types (Document Received, OCR Complete, Validation, Matching, Exception, Auto-Approval, Routing, Approval, ERP Posting)
  - Phase badges, actor, timestamp, outcome badges (PASS / FAIL / WARN)
  - Expandable rules-evaluated tables and field-changes tables
  - Filter bar: event type, phase, free-text search
- **Status Timeline** — proportional horizontal bar per status stage + sortable table with SLA duration colouring; active row pulsing indicator

### Action Bar (Awaiting Decision State)
- Edit
- Return to AP (modal with routing logic: last human processor / entity AP manager / global queue)
- Delegate (modal with DoA validation)
- Request Info (modal with SLA-pause warning)
- Reject (modal with mandatory reason)
- Approve

### Audit Packet Generation (Single Invoice)
- 7-page jsPDF document: Cover, Invoice Summary, Matching Evidence, Exception Log, Approval Chain, Field Change History, Certification Page
- 8th page added when Status Timeline is included: Invoice Aging & Status History
- Downloadable as a single PDF

---

## 3. Approvals Page

### Summary Dashboard
- Four KPI tiles: Pending My Decision (with overdue + expiring counts), SLA Overdue, Delegated Out, Approved This Week
- AI mode badge (Rules Only / AI Assisted / AI Agents) with tooltip
- **Smart Batch Approvals** banner in AI Agents mode

### My Queue Tab
- `ApprovalCard` per invoice with collapsible details
- Invoice header: number, doc-type badge, e-Invoice compliance badge, resolved-exception badge, SLA remaining / overdue indicator
- Approval level progress bar with DoA level label
- Previous approvers listed as green chips
- AI Recommendation badge (Approve / Request Info / Reject) with confidence %
- **AI Reasoning** panel (AI Assisted / AI Agents modes)
- **MiniDiff Evidence** — field-level PO vs Invoice comparison with match/mismatch icons
- **Approval chain visualisation** — previous approvers → You (pulsing) → pending levels
- **Action buttons (all functional):**
  - **Open Full Invoice** — navigates to `/invoices/{invoiceNumber}`
  - **Request Info** — modal: direction (supplier / internal), question textarea, SLA-pause warning
  - **Return to AP** — modal: blue routing info box, reason dropdown (8 options), optional notes
  - **Delegate** — modal: delegate-to dropdown, live DoA authority check, reason, valid-until date
  - **Put On Hold** — modal: reason dropdown, optional notes, optional hold-until date
- Approve and Reject buttons on every card
- Approval comment textarea (recorded to audit trail)

### Delegated Out Tab
- Table of delegated invoices with delegate name, date, valid-until, status
- Recall button (disabled with tooltip when already actioned)

### Approved Tab
- Historical approval decisions with payment outcome status and tooltips
- "Open" link navigates to the full invoice

### Rejected Tab
- Rejected invoices with rejection reason, date, returned-to party, and AP notes

### Global Modals
- Manage Delegation — set up standing delegation rules
- My DoA Limits — view your Delegation of Authority thresholds

---

## 4. Resolution Center (Exceptions)

- Exception queue with priority ordering
- Exception types: Price Variance, Quantity Variance, Missing GR, Duplicate Detection, Tax Variance, Missing Mandatory Data
- AI-powered resolution suggestions per exception type
- **AI Agent Mode** — autonomous resolution within configured thresholds
- Resolution workflow with reason logging and audit trail entry
- Escalation path to approver

---

## 5. Suppliers (Supplier 360)

### Supplier List
- Searchable, sortable supplier table
- Status badges, risk score, spend YTD, open POs
- Row click navigates to Supplier 360 profile
- Checkbox and action cell stop propagation (no accidental navigation)
- Three-dot menu: View 360 Profile, View Invoices, View POs

### Supplier 360 Profile (7 Tabs)
1. **Overview** — KPI tiles, spend trend chart, top invoice categories, recent activity
2. **Identity** — legal name, registration details, ERP source fields, trading names
3. **Banking** — bank accounts with masked details, payment methods, add/edit bank modal
4. **Contacts** — supplier contacts with roles, email, phone; add/edit contact modal
5. **Tax & Compliance** — VAT/tax registrations, compliance certificates, sanctions check status
6. **Portal** — supplier portal access status, invitation management, document exchange log
7. **Activity** — full activity log with event types and timestamps

---

## 6. Purchase Orders

### PO List
- Full PO table with supplier, value, status, line count
- Responsive column widths — no fixed-pixel dead space on the right

### PO Detail
- PO header information
- **Line Items tab (v2.0)** — ERP-specific field expansions (SAP account assignment: Cost Centre, GL Account, WBS Element; Oracle: Charge Account, Project Code; Dynamics: Financial Dimension; NetSuite: Department)
- Matched invoices section
- Goods receipts (GR) section
- PO activity log

---

## 7. Master Data

### Navigation
- Top-level navigation item with grouped sub-sections

### Coding Dimensions
- **GL Accounts (v2.0)** — list + detail pages; account type, group, currency, entity assignments, usage YTD, posted value, top cost centres, recent postings, activity log
- **Cost Centers (v2.0)** — list + detail pages; budget configuration (Alevate-managed), budget remaining KPI, spend trend, posting history, top suppliers, activity log; budget overrun detection
- **Profit Centers** — list view
- **Internal Orders** — list view (renamed from "Order Numbers")
- **WBS Elements** — list view

### UOM Conversion
- **Unit of Measure Conversion** — list view; configurable conversion factors between units (e.g. EA → EACH, KG → LB, M → FT) used during 3-way matching to reconcile quantity discrepancies caused by differing unit conventions across suppliers and ERP systems

### Tax & Compliance
- **Tax Codes** — list view

### Payment Reference
- **Currencies** — list view
- **Payment Methods** — list view
- **Payment Terms** — list view

### Organisation
- **Entity Management (v2.0)** — ERP-agnostic entity list + full detail page
  - 7 mock entities across SAP, Oracle, NetSuite
  - Read-only ERP fields; Alevate-owned: entity logo, AP contacts, internal notes
  - 4 detail tabs: Overview, Tax & Compliance, Financials, Activity
  - Masked Tax ID and VAT with reveal toggle
  - Additional VAT registrations (ERP locked vs Alevate editable)
  - Child entities and group hierarchy navigation
  - Spend Overview KPIs

---

## 8. AI Insights

- Dashboard page (Coming Soon state)
- Spend analytics, anomaly detection, and predictive payment recommendations (planned)

---

## 9. Digital Workforce (AI Agents)

### Agent Architecture
- Three-tier agent model: Pipeline Agents, Core Specialist Agents, Custom Agents
- Visual pipeline diagram showing agent connections and data flow
- Workforce intelligence metrics (throughput, accuracy, SLA performance)
- Knowledge source management

### Processing Modes (Platform-wide)
- **Rules Only** — deterministic rule-based processing, no AI inference
- **AI Assisted** — AI provides recommendations, all decisions require human confirmation
- **AI Agents** — AI can autonomously process high-confidence invoices within configured thresholds
- Mode toggle in Settings; mode badge shown on Approvals and Resolution Center pages

---

## 10. Settings

### ERP Integration (v2.0)
- Three-panel layout with internal left nav (9 sections)
- Inbound push model — customer ERP pushes data to Alevate's API
- 7 supported ERPs: SAP S/4HANA, SAP ECC, Oracle Fusion, Microsoft D365, NetSuite, Infor LN/M3, Odoo
- Custom ERP support via "Connect ERP" modal
- **API Credentials** — manage inbound API keys
- **Outbound Webhook** — configure event-driven callbacks
- **Data Scope** — configure which data types to sync
- **Import Filters** — per-data-type filter builder (12 data types) with Include/Exclude rules, field-specific dropdowns, preview counts, and suggested defaults
- **Field Mapping Guides** — ERP-to-Alevate field documentation
- **Connection Health** — real-time status per ERP
- **Sync History** — log of all sync events
- **Error Log** — failed sync events with details

### Business Rules
- Rule configuration engine (locked/read-only in this build)
- Rules for: matching tolerances, validation requirements, routing logic, auto-approval thresholds, exception triggers

### Other Settings Pages
- User Management
- Notifications
- Company Profile
- Security

---

## 11. Platform-Wide UX Features

- **Dark / Light mode toggle** — full dark mode support with semantic colour tokens
- **Responsive layout** — sidebar collapses, flex-wrap on all action rows
- **Sticky elements** with high z-index to prevent overlap
- **Toast notifications** for all user actions (approve, reject, delegate, hold, return, export, etc.)
- **Tooltips** on all truncated content and informational icons
- **Skeleton / loading states** on all async operations
- **Empty states** with actionable prompts
- **Keyboard accessibility** — all interactive elements are focusable and labelled
- **`data-testid` attributes** on all interactive and display elements for e2e testing
- **Country flags** via `flagcdn.com` for entity and supplier nationality display
- **Lucide React** icon library used throughout; `react-icons/si` for ERP/company logos
- **Shadcn/ui** component library (Card, Badge, Button, Dialog, Select, Table, Sidebar, Avatar, Tooltip, etc.)
- **Radix UI** primitives for accessible modals, dropdowns, and overlays
- **Recharts** for all spend trend and analytics charts
- **jsPDF** for client-side PDF generation (Audit Packets)
- **JSZip** for bulk ZIP download bundling

---

*Last updated: April 2026 — Alevate AP v2.0*
