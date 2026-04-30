# Alevate AP v2.0 — Product Brainstorming Prompt

> Copy everything below this line and paste it into ChatGPT or Claude to begin a brainstorming session about this product.

---

## CONTEXT: What You Are Being Asked to Think About

You are being asked to brainstorm, critique, extend, or reason about **Alevate AP v2.0** — an AI-native, enterprise-grade **Accounts Payable (AP) automation platform**. This is a SaaS product built for large, multi-entity organisations (typically 500+ employees, multi-currency, multi-ERP environments) that process high volumes of supplier invoices.

Please treat this as a real product in active development. The team wants your help thinking about: feature gaps, UX improvements, roadmap ideas, competitive positioning, edge cases, user stories, risk areas, or any other dimension they specify in their follow-up question.

---

## PRODUCT OVERVIEW

**Product Name:** Alevate AP v2.0
**Category:** Enterprise Accounts Payable Automation / Fintech B2B SaaS
**Tagline:** AI-native accounts payable — from invoice receipt to ERP posting.

**The core problem it solves:**
Large enterprises receive thousands of invoices per month from hundreds of suppliers. Today, processing each invoice involves: manual data entry, cross-referencing purchase orders and goods receipts, chasing approvals over email, manually resolving exceptions (price mismatches, missing data, duplicates), and posting to ERP systems. This is slow, error-prone, costly, and produces no structured audit trail. AP teams are buried in repetitive operational work instead of doing strategic finance.

**What Alevate AP replaces:**
- Manual invoice data entry (via OCR + AI extraction)
- Email-based approval chains (via structured digital approval workflows)
- Spreadsheet-managed exception queues (via an AI-powered Resolution Center)
- Fragmented ERP-to-AP configuration (via a unified Global Settings and ERP Integration hub)
- Missing audit trails (via an immutable, timestamped audit trail throughout)

**Primary users:**
1. **AP Specialists** — process invoices daily; resolve exceptions; match POs and GRs
2. **AP Managers** — oversee team workload, configure rules, manage exceptions and escalations
3. **Finance Controllers / CFOs** — approve high-value invoices; review audit trails; configure DoA limits
4. **Procurement / Buyers** — resolve price/quantity variance exceptions linked to their POs
5. **Suppliers** — (future) interact via a supplier portal for invoice submission and status updates
6. **IT / System Admins** — manage ERP integrations, user access, and system configuration

---

## AI ARCHITECTURE — THE CORE DIFFERENTIATOR

Alevate AP is built around three AI processing modes that the platform administrator can switch between:

### Mode 1: Rules Only
- No AI inference involved in processing decisions
- All invoice processing is driven by a deterministic **Business Rules engine** (matching tolerances, validation rules, routing logic, auto-approval thresholds, exception triggers)
- Maximum predictability; suitable for organisations not yet ready to adopt AI in finance

### Mode 2: AI Assisted (Human-in-the-Loop)
- AI Agents run and analyse every invoice
- Agents generate **recommendations** (approve / request info / reject) with a **confidence score**
- Every agent recommendation requires a human to review and approve before execution
- Suitable for organisations wanting AI insight without autonomous action

### Mode 3: AI Agents (Fully Autonomous)
- AI Agents act autonomously on invoices where their confidence score exceeds a configurable **Confidence Threshold** (50–99%, set by the admin)
- Invoices below the threshold are escalated to human review
- Humans only see what agents cannot resolve with sufficient confidence
- Suitable for mature AP teams wanting maximum straight-through processing

### Always-On System Safety Nets (across all three modes)
These eight protections cannot be disabled by mode changes:
1. Block invoices from sanctioned vendors or countries
2. Block duplicate invoice payments
3. Block invoices with active fraud flags
4. Block unapproved bank detail changes
5. Enforce segregation of duties
6. Maintain full immutable audit trail
7. Enforce data retention policies
8. SOX compliance controls

### Three-Tier Agent Architecture
- **Pipeline Agents** (6 agents): handle sequential processing steps — OCR extraction, validation, matching, exception detection, routing, posting
- **Core Specialist Agents** (3 agents): domain-specific — Tax Agent, Compliance Agent, Duplicate Detection Agent
- **Custom Agents**: organisation-configurable agents for bespoke business logic

---

## FEATURE AREAS

### 1. Invoice Management

**Invoice List Page:**
- Paginated, sortable, filterable table of all invoices (38 mock invoices in dev)
- Status lifecycle: Processing → Pending Approval → Exception / Needs Review → Approved → Posted → Paid (plus On Hold, Rejected)
- Document types: Invoice, Credit Note, Debit Note, Self-Billing
- AI confidence score displayed per invoice (High / Medium / Low colour-coded tiers)
- Column visibility toggle (user-configurable, persisted to localStorage)
- Custom fields support: up to 5 custom header fields and 5 custom line-item fields
- Advanced elastic search with field-prefix syntax (e.g., `vendor:`, `po:`, `gl:`, `exception:`, `amount:`)
- Status filter tabs, date range picker, assignee filter, company code filter

**Bulk Actions:**
- Bulk export (CSV/Excel)
- Bulk Audit Packet generation (ZIP of individual PDFs for up to 25 invoices)
- Bulk comment application

**Row Actions:** View, Quick Approve, Request Info, Generate Audit Packet, Export, Put On Hold, Assign To

---

### 2. Invoice Detail Page (v2.0)

The most complex screen in the product. A dual-pane layout:
- **Left pane**: PDF viewer (the original invoice document)
- **Right pane**: structured invoice data, tabs, and actions
- Collapsible AI Intelligence Sidebar on the far right
- Active-users bar showing who is concurrently viewing or approving
- Lock Status system: Unlocked / Locked by Me / Locked by Other (with Request Access / Take Over)

**10 content tabs:**
1. **Invoice Details** — header fields, line items with inline filtering, tax summary
2. **Matching** — 3-way match (Purchase Order / Goods Receipt / Invoice) with field-level diff highlights and match/mismatch indicators
3. **Exceptions** — active exception cards with resolution workflow per exception type
4. **Approvals** — full approval chain visualisation with DoA levels, approver avatars, step-by-step progress
5. **Comments** — threaded comments with internal vs. external toggle and @mention support
6. **Attachments** — drag-and-drop file management with reordering
7. **Supplier** — embedded Supplier 360 summary with quick-action links
8. **Audit** — three view modes (see below)
9. **ERP** — ERP posting status and field-level mapping to ERP
10. **Analytics** — spend analytics and invoice history for this vendor

**Audit Tab — 3 View Modes:**
- **Invoice Journey**: visual horizontal timeline of processing phases with status icons and durations
- **Full Audit Trail**: structured event log (9 event types: OCR, Validation, Matching, Exception, Auto-Approval, Routing, Approval, ERP Posting), expandable rules-evaluated tables, field-change tables, filter bar
- **Status Timeline**: proportional horizontal bar chart showing time spent in each status, plus a sortable table with SLA colouring

**Action Bar (on invoices awaiting decision):** Edit, Return to AP, Delegate, Request Info, Reject, Approve

**Audit Packet (PDF export, generated client-side):** 7-page document — Cover, Invoice Summary, Matching Evidence, Exception Log, Approval Chain, Field Change History, Certification Page. Optional 8th page: Invoice Aging & Status History.

---

### 3. Approvals Page

A dedicated queue for approvers — separate from the Invoice list.

**Summary dashboard:**
- 4 KPI tiles: Pending My Decision (with overdue + expiring-soon counts), SLA Overdue, Delegated Out, Approved This Week
- AI mode indicator badge with tooltip
- Smart Batch Approvals banner in AI Agents mode

**My Queue tab:**
- ApprovalCard per invoice with collapsible details
- SLA indicator (time remaining or overdue in red)
- AI Recommendation badge (Approve / Request Info / Reject) with confidence %
- AI Reasoning panel showing agent logic (in AI Assisted and AI Agents modes)
- MiniDiff Evidence showing PO vs Invoice field-level comparison
- Approval chain visualisation: Previous Approvers → You (pulsing) → Pending
- Action buttons: Open Full Invoice, Request Info, Return to AP, Delegate, Put On Hold, Approve, Reject

**Other tabs:** Delegated Out, Approved, Rejected — with full history and recall options

---

### 4. Resolution Center (Exceptions)

Exception types handled:
- Price Variance (invoice price vs. PO price outside tolerance)
- Quantity Variance (invoice quantity vs. GR quantity outside tolerance)
- Missing Goods Receipt (no GR found for PO line)
- Duplicate Detection (potential duplicate of an existing invoice)
- Tax Variance (tax code or rate mismatch)
- Missing Mandatory Data (required fields absent)

Features:
- Priority-ordered exception queue
- AI-powered resolution suggestions per exception type
- In AI Agents mode: autonomous resolution within configured thresholds
- Resolution workflow with mandatory reason logging
- Escalation path to approver

---

### 5. Suppliers (Supplier 360)

**Supplier List:** Searchable, sortable table with status badges, risk score, spend YTD, open PO count. Three-dot menu with View 360 Profile, View Invoices, View POs.

**Supplier 360 Profile — 7 tabs:**
1. **Overview** — KPI tiles (invoices YTD, spend YTD, open POs, risk score), spend trend chart, top invoice categories, recent activity
2. **Identity** — legal name, registration details, ERP source fields, trading names
3. **Banking** — bank accounts with masked details, payment methods, add/edit bank modal
4. **Contacts** — supplier contacts by role; add/edit contact modal
5. **Tax & Compliance** — VAT/tax registrations, compliance certificates, sanctions check status
6. **Portal** — supplier portal access, invitation management, document exchange log
7. **Activity** — full event log

---

### 6. Purchase Orders (PO)

- PO list with supplier, total value, status, line count
- PO Detail with header info, line items (ERP-specific field expansions per ERP: SAP uses Cost Centre + GL + WBS; Oracle uses Charge Account + Project Code; D365 uses Financial Dimension; NetSuite uses Department), matched invoices, goods receipts, activity log

---

### 7. Master Data

Structured reference data management. Grouped into sections:

**Coding Dimensions:**
- GL Accounts — list + detail (account type, group, currency, entity assignments, usage YTD, posted value, top cost centres, recent postings, activity log)
- Cost Centers — list + detail (budget configuration, budget remaining KPI, spend trend, posting history, top suppliers, budget overrun detection)
- Profit Centers, Internal Orders, WBS Elements — list views

**UOM Conversions:**
- Unit of Measure conversion rules (e.g., EA → EACH, KG → LB, M → FT, L → GAL)
- Used during 3-way matching to reconcile quantity discrepancies when supplier and internal ERP use different unit conventions
- List + detail pages with conversion factor, category, ERP source, usage YTD

**Tax & Compliance:** Tax Codes list

**Payment Reference:** Currencies, Payment Methods, Payment Terms

**Organisation:**
- Entity Management — multi-entity list + detail (7 mock entities across SAP, Oracle, NetSuite)
- ERP-agnostic entity profile with ERP-read-only fields and Alevate-editable fields (AP contacts, internal notes, entity logo)
- 4 detail tabs: Overview, Tax & Compliance, Financials, Activity
- Masked Tax ID / VAT with reveal toggle
- Child entities and group hierarchy navigation

---

### 8. AI Insights (Planned)

Dashboard for:
- Spend analytics across vendors, categories, entities
- Invoice anomaly detection
- Predictive payment recommendations
- Agent performance metrics

Currently in "Coming Soon" state.

---

### 9. Digital Workforce (AI Agents Page)

- Visual pipeline diagram of the three-tier agent architecture
- Workforce intelligence metrics: throughput, accuracy rate, SLA performance
- Knowledge source management (what data the agents are trained/grounded on)
- Per-agent status and configuration

---

### 10. Settings

**Global Settings (5 sections):**
1. **General & AI** — AI mode selection (Rules Only / AI Assisted / AI Agents) with transition confirmation dialog; Confidence Threshold slider (AI Agents mode only); System Safety Nets display
2. **Posting & Tax Controls** — Posting Date Source; Closed Period Action (Auto-Move or Block with sub-options); Back-Posting Window (grace days); Fiscal Year Variant; Fiscal Period Manager (generate/open/close periods); Jurisdiction Tax Mappings (supplier country + ship-to + province → default tax code + rate)
3. **Approval Governance** — Delegation of Authority tiers (amount range, required roles, dual signature); Exception routing table; Block Self-Approval toggle
4. **Operational KPIs & Targets** — configurable targets for AP KPIs (e.g., straight-through processing rate, SLA compliance rate, exception rate)
5. **Audit Trail** — immutable log of all Global Settings changes (who changed what, old vs. new value, timestamp)

All settings are scopeable: configure globally or override per legal entity (Global / US Operations / Europe Operations / APAC / Latin America). Entity-level settings inherit from global when not explicitly overridden.

**ERP Integration:**
- Inbound push model — customer ERP pushes data to Alevate's API
- 7 supported ERPs: SAP S/4HANA, SAP ECC, Oracle Fusion, Microsoft Dynamics 365, NetSuite, Infor LN/M3, Odoo + custom ERP support
- 9 configuration sections: API Credentials, Outbound Webhooks, Data Scope, Import Filters, Field Mapping Guides, Connection Health, Sync History, Error Log

**Business Rules:**
- Deterministic rule engine (used in Rules Only mode and as always-on guardrails in AI modes)
- Rule categories: matching tolerances, validation requirements, routing logic, auto-approval thresholds, exception triggers, System Safety Nets

**Other settings pages:** User Management, Notifications, Company Profile, Security

---

## TECHNICAL STACK (for engineers and architects)

- **Frontend**: React + TypeScript, Vite, Shadcn/ui, Tailwind CSS, Radix UI
- **Routing**: Wouter
- **State/Data fetching**: TanStack Query v5
- **Charts**: Recharts
- **PDF generation**: jsPDF (client-side)
- **ZIP bundling**: JSZip
- **Icons**: Lucide React + react-icons/si (ERP logos)
- **Backend**: Express.js (Node)
- **Database**: PostgreSQL (Drizzle ORM)
- **Dark mode**: Full support via semantic CSS tokens

---

## MULTI-ERP CONTEXT

Alevate AP sits **between** the customer's ERP systems and their AP team. It does not replace the ERP — it becomes the intelligent processing layer in front of it. Key implications:

- Master data (vendors, GL accounts, cost centres, tax codes, entities, POs, GRs) is **read from the ERP** via inbound push API. Alevate does not own this data.
- Processed, approved invoices are **posted back to the ERP** by Alevate, along with coding (GL account, cost centre, WBS element).
- Customers may have **multiple ERPs simultaneously** (e.g., SAP for one entity, Oracle for another, NetSuite for a third). Alevate must normalise across them.
- ERP-specific field expansions are handled per ERP (SAP, Oracle, D365, NetSuite each have different account assignment fields).

---

## COMPETITIVE CONTEXT (for positioning brainstorming)

Alevate AP competes in the enterprise AP automation space alongside:
- **Coupa** (procurement + AP suite)
- **Basware** (AP automation + e-invoicing)
- **Tipalti** (supplier payments + AP)
- **SAP Concur / SAP Document Compliance**
- **Oracle AP Cloud**
- **Medius** (AP automation)
- **Stampli** (AI-first AP)
- **Hypatos** (AI document processing)

Alevate's differentiation: **AI-native architecture with three graduated autonomy modes**, transparent agent reasoning visible to users, and full multi-ERP normalisation from day one — without forcing the customer to replace their ERP.

---

## KNOWN GAPS / AREAS STILL BEING BUILT

- AI Insights dashboard (analytics and anomaly detection) — coming soon
- Supplier portal (suppliers submitting invoices directly) — planned
- e-Invoicing compliance (PEPPOL, ZUGFeRD, Facturae) — partially referenced
- Mobile app — not yet built
- Payments module (payment runs, bank file generation) — not yet built
- Contract management and spend commitments — not yet built

---

## HOW TO USE THIS PROMPT

After reading the above, you can ask this AI assistant any of the following types of questions:

- "What features should we prioritise in v2.1?"
- "What are the biggest UX risks in the current design?"
- "Write a PRD for the Supplier Portal feature"
- "What are the most likely enterprise objections to adopting AI Agents mode?"
- "Suggest 5 KPIs the AI Insights dashboard should surface"
- "What compliance risks exist in the current exception routing design?"
- "Compare this product's approach to AI to competitors like Stampli or Medius"
- "What would the onboarding experience look like for a new enterprise customer?"
- "Identify edge cases in the 3-way matching logic"
- "Write user stories for the Fiscal Period Manager feature"
