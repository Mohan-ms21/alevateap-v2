# Alevate AP - Intelligent Accounts Payable

## Overview

Alevate AP is an AI-powered accounts payable automation platform designed for enterprise invoice processing. It focuses on intelligent invoice validation, matching, routing, approval workflows, exception handling, ERP posting, and payment synchronization. The project aims to provide a unified, multi-tenant solution for managing accounts payable across various ERP systems, integrating with external capture solutions and supplier portals. Its core business vision is to streamline and automate the entire invoice-to-pay process for large enterprises, significantly reducing manual effort and improving efficiency.

## User Preferences

No specific user preferences were provided in the original `replit.md` file.

## System Architecture

Alevate AP is built on a multi-tenancy and multi-ERP architecture, supporting isolated data for each customer and simultaneous integration with multiple ERP systems (SAP, Oracle, Dynamics, NetSuite). It manages invoices received either pre-processed from "Alevate Capture" (via OCR/IDP) or directly from a "Supplier Portal" without OCR.

**Key Architectural Components & Decisions:**

*   **Document Ingestion**: Two primary paths:
    *   **Via Alevate Capture**: Invoices (email PDFs, scanned, EDI, e-invoicing) are processed by Alevate Capture for OCR and extraction, then sent to Alevate AP via a REST webhook.
    *   **Direct Integration**: Supplier Portal directly submits invoice data to Alevate AP via API, bypassing OCR.
*   **Bounded Contexts**:
    *   **Intake Gateway**: Handles inbound invoice payloads, persists raw data and attachments, and enqueues `invoice.received` events.
    *   **Core AP Processing**: Manages validation, matching, business rules execution, and workflow state. It emits various events reflecting invoice lifecycle stages (e.g., `invoice.validated`, `invoice.approved`, `invoice.posted`).
    *   **ERP Connector Fabric**: A set of stateless microservices subscribing to posting events and publishing payment sync events.
*   **Business Rules Engine**: Configurable rules for matching, validation, routing, coding/allocation, auto-approval, and exception handling.
*   **Invoice Processing Workflow**: Follows a standard flow: Invoice Creation → Validation → Matching → Coding → Exception Handling → Approval Workflow → ERP Posting → Payment Sync.
*   **Master Data Import**: Imports critical master data (GL Accounts, Vendors, Cost Centers, etc.) from customer ERPs via connectors.
*   **UI/UX**: Utilizes a Carbon Design System aesthetic with Linear-inspired modern enterprise styling. Typography includes IBM Plex Sans and IBM Plex Mono.
*   **Technology Stack (Target Production)**:
    *   **Frontend**: Angular
    *   **Backend**: Node.js with Express.js
    *   **Database**: MongoDB (Azure Cosmos DB or MongoDB Atlas)
    *   **Message Bus**: Azure Service Bus
    *   **Storage**: Azure Blob Storage
    *   **Container Orchestration**: Azure Kubernetes Service (AKS) or Azure Container Apps
*   **AI/ML Capabilities**: Integrates six core AI agents for classification, matching, coding, validation, approval optimization, and exception resolution. Supports rule-based, AI-assisted, and agentic AI processing modes.
*   **Role-Based Access Control**: Defines standard roles like AP Specialist, AP Manager, Admin, Approver, Buyer, Requisitioner, and MDM Specialist, each with specific permissions.

## External Dependencies

*   **Database**:
    *   PostgreSQL (development - Neon serverless)
    *   MongoDB (production - Azure Cosmos DB or MongoDB Atlas)
*   **UI Libraries**:
    *   Radix UI (accessible component primitives)
    *   Recharts (analytics visualizations)
    *   Lucide React (icon library)
    *   shadcn/ui (used in prototyping)
    *   Tailwind CSS (styling)
*   **Form & Validation**:
    *   React Hook Form
    *   Zod
*   **Backend Frameworks**:
    *   Node.js
    *   Express.js
*   **ORM**:
    *   Drizzle ORM (development)
*   **Cloud Services**:
    *   Azure Service Bus (message bus)
    *   Azure API Management (API Gateway)
    *   Azure Blob Storage (document storage)
    *   Azure Key Vault (secrets management)
    *   Azure Kubernetes Service (container orchestration)
    *   Azure DevOps/GitHub Actions (CI/CD)
*   **ERP Connectors**:
    *   OpenAPI Connector (generic REST APIs)
    *   S4C Connector (SAP S/4HANA Cloud)
    *   SAP On-Prem Connector (SAP ECC)
    *   Microsoft Dynamics 365 Business Central Connector
*   **Identity Management**: Azure AD (production authentication)

## Key Feature Notes

### Agents Page (Digital Workforce) — Restructured
The Agents page (`client/src/pages/Agents.tsx`) has been restructured with a three-tier agent architecture:

**Agent Tiers:**
- **Pipeline Agents** (6, always-on, system-managed): Ingestion Quality Agent, Master Data Enrichment Agent, Duplicate & Fraud Detection Agent, Tax Intelligence Agent, ERP Posting Agent, ERP Sync Monitor Agent. Rendered as `PipelineAgentRow` components with animated green pulse dots, heartbeat, version badges.
- **Core Specialist Agents** (9, pre-trained): Matching Specialist, Auto Coder, Compliance Validator, Exception Resolver, Supplier Communications, Approval Orchestrator, Early Payment Optimizer, Accruals & Period-End, Supplier Integrity.
- **Custom Agents** (user-created): Rendered in "Your Specialized Agents" section with type tabs.

**Page Layout (top to bottom):**
1. Header ("Digital Workforce" + "Hire Agent" button)
2. Workforce Intelligence Metrics (4 cards with tooltips: Invoices Today, Touchless Rate, Time Saved, Spend Protected)
3. Invoice Processing Pipeline strip (11-stage visual flow from Capture to ERP Posting, each with tooltip)
4. Knowledge Sources bar (each item has tooltip)
5. Processing Pipeline section (6 PipelineAgentRow components with "View Logs" button)
6. Core Specialist Agents (9 AgentCards with health border indicator + badge tooltips)
7. Your Specialized Agents (tabs: All Agents, Matching Rules, Coding Rules, Exceptions, Vendor-Specific, Compliance, Approval Overrides)

**View Logs Sheet:** Clicking "View Logs" on any pipeline agent opens a Sheet with Activity/Errors/Performance tabs showing mock log data, error cards, and 7-day accuracy trend.

**AgentCard Health Border:** Left border color reflects success rate: green (>=95%), amber (>=80%), red (<80%).

**Tooltips:** Comprehensive tooltips on metric cards, pipeline stage nodes, "Always On" badge, AgentCard badges (Core Agent, Autonomous, Human-in-Loop), accuracy %, confidence %, and knowledge sources.

**AgentConfig interface** includes `tier?: "pipeline" | "specialist" | "custom"`, `lastHeartbeat?: string`, `syncStatus?: "healthy" | "stale" | "error"`.

**Create/Hire Agent modals:** "Hire a Specialized Agent" (select step), "Hire New Agent" (configure step when isNew). Blue info banner about inheritance and "Inherits from [CoreAgentName]" footer on each type card.

**Knowledge Tab (Tier-Based Layout):** The Knowledge tab in AgentConfigDialog uses a 4-section tier-based intelligence layout:
1. **Resolution Tier Logic header** — explains the fallback order (Your Intelligence → Alevate AP Intelligence → Universal Intelligence)
2. **T3 Universal Intelligence** — collapsible (collapsed by default), read-only, shows 6 knowledge domain cards (Math, UOM, Tax, Exceptions, Classification, Fraud)
3. **T2 Alevate AP Intelligence** — collapsible (expanded by default), has opt-in toggle switch. OFF shows "Opt-In Required" pill. ON shows stats (2,847 companies, 14.2M invoices) and agent-type-specific insight chips
4. **T1 Your Intelligence** — always expanded, has inner tabs (Historical Data, Documents, Vendor Master). Documents tab has drag-and-drop upload zone with file type icons. Vendor Master tab shows 6 ERP sync status rows
5. **Feedback Loop** — auto-learn toggle, continuous learning toggle, 47 corrections/Live stats, Clear Learning History button (pre-trained agents only)

State variables: `alevateBrainEnabled`, `tier3ActiveTab`, `uploadedDocs`, `dragOver`, `tier1Expanded`, `tier2Expanded`. New lucide icons: Upload, FileSpreadsheet, File, ChevronDown, ChevronUp, Info.

### Invoice Table Export (Bulk Action)
The InvoiceTable component (`client/src/components/InvoiceTable.tsx`) includes a comprehensive Export bulk action (replaces the former "Download" action). When invoices are selected, the Export button opens a tabbed dialog with three modes:
- **Export Data**: CSV or Excel format selection, configurable column picker (13 columns), optional "also download attachments as ZIP" checkbox. Generates and downloads the file client-side.
- **Attachments**: Download primary documents only or all attachments as a ZIP bundle.
- **Email Report**: Send a one-time or scheduled (daily/weekly/monthly) report to a specified email address in CSV or Excel format.

Export utility functions (`generateCSV`, `generateXLSX`, `downloadFile`, `getInvoiceFieldValue`) are defined within InvoiceTable.tsx. The top-level Export button was removed from `Invoices.tsx` — all export functionality is consolidated in the bulk action toolbar.

UI components used: `@/components/ui/tabs` (shadcn Tabs), `@/components/ui/radio-group` (shadcn RadioGroup).

### InvoiceDetail Processing Modes (v2.0 Redesign)
The InvoiceDetail page (`client/src/pages/InvoiceDetail.tsx`) supports three processing modes demonstrated via mock invoices:

**Mode-Specific Invoices:**
- **INV-2024-0891** — `rules-only`: 6-phase deterministic pipeline (Data Quality → 3-Way Match → Variance Analysis → Authority Check → Approval Routing → ERP Post). No AI inference. Audit trail hides chain-of-thought expansion. Rules-only banner shown in full audit view.
- **INV-2024-0892** — `ai-assisted`: 11-step AI pipeline with human-in-loop. Shows AI confidence, risk assessment, agent reasoning chain-of-thought with tier badges. Blue advisory banner about human confirmation.
- **INV-2024-0894** — `ai-agents`: 11-step autonomous pipeline, all steps completed. Shows "Auto" badges on autonomous steps, 99% confidence, violet banner about autonomous processing. All other invoice IDs default to `ai-assisted`.

**New Components (inline in InvoiceDetail.tsx):**
- `PipelineProgress`: Horizontal scrollable step strip with mode-specific badge (Rules Only/AI Assisted/AI Agents), step status dots (completed/current/review/pending), and elapsed time.
- `IntelligencePanel`: Mode-aware right-column card. Rules-only shows deterministic rule checklist (pass/fail). AI modes show confidence score, recommendation, risk assessment, and expandable agent reasoning.

**Layout (v2.0 Tab Redesign):** InvoiceContent uses tab-based section switching instead of scrolling. Seven tabs: Summary, Invoice Details, Lines & Coding, Tax & Charges, Documents, Approvals, Audit Trail. Right panel is always-visible sticky column (340px) containing IntelligencePanel (top, scrollable, max 50vh) and CommunicationPanel (bottom, fills remaining space). Summary tab shows AI Decision Card (or simple exception notice for rules-only) + context-aware amount tiles + PipelineProgress.

**Action Bar:** Persistent amber strip shown when `invoice.status === "Exception" || "Pending Approval"`. Contains pulsing dot, "Awaiting your decision", SLA timer, and 4 buttons: Delegate, Request Info, Reject (red), Approve (green). Positioned before the tab bar.

**AI Decision Card:** Replaces old exception banner in Summary tab. For AI modes (ai-assisted/ai-agents): shows destructive-bordered card with exception type strip, AI recommendation (94% confident, T1 tier badge), approve/request-info/reject buttons, and "See full agent reasoning" link to Audit Trail. For rules-only mode: shows simple amber notice with "Rule VAR-001 failed · Requires manual review".

**Context-Aware Amount Tiles:** Total Gross tile background changes by status: amber for Exception (shows "+$800 vs PO"), green for Approved (shows checkmark "Approved"), default primary/5 otherwise. Due Date tile shows overdue badge when applicable.

**Clickable Pipeline Steps:** PipelineProgress accepts `onStepClick` prop. Completed and exception step dots show cursor-pointer with hover ring effect. Clicking navigates to Audit Trail tab.

**Header Sub-line:** Shows supplier name, total gross amount, and due date. Overdue dates render in red with "Overdue" suffix.

**CommunicationPanel:** Chat-style component replacing old Comments card. Has All/Internal/Supplier filter tabs with counts. Context pills for Internal ("not visible to supplier") and Supplier ("visible to supplier portal"). Message bubbles with avatars, reply/react buttons (visible on hover). Compose area with Internal/Supplier mode toggle, @mention and attach buttons, send button.

**PipelineProgress (proportional):** Uses flex-1 connectors between steps so they fill full width proportionally. Last step is flex-shrink-0, all others flex-1. Connector lines use flex-1 div with h-px.

**Tier Badges on Chain-of-Thought:** Steps with `perceive` phase show "T1 · Your Data" (violet), steps with `analyze`/`reason` phase show "T2 · AP Brain" (blue).

### Exceptions (Resolution Center) — AI Mode Awareness
The Resolution Center (`client/src/pages/Exceptions.tsx`) reads `aiMode` from `SettingsContext` to control Agent Mode availability:
- **rules-only**: Agent Mode button hidden; only Manual button shown in active state. Tooltip explains "Agent Mode requires AI Assisted or AI Agents mode."
- **ai-agents**: `agentMode` state defaults to `true` (agent mode active on page load).
- **ai-assisted**: `agentMode` defaults to `false` but agent mode toggle is available.
- DiscountCallout hidden when agent mode is active (`{!agentMode && <DiscountCallout />}`).

### Approvals Page (v2.0)
The Approvals page (`client/src/pages/Approvals.tsx`, ~730 lines) provides a complete approval queue management experience:

**Page Layout:**
1. Header with "Approvals" title, subtitle, "Manage Delegation" and "My DoA Limits" action buttons
2. 4 summary tiles: Pending My Decision (7), SLA Overdue (3), Delegated Out (2), Approved This Week (24)
3. 4-tab queue view: My Queue, Exceptions, Delegated Out, Completed

**ApprovalCard Component:** Expandable cards showing:
- Invoice identity, vendor, amount, SLA status (overdue badge with hours, or remaining hours)
- Approval level progress bar (e.g., Level 2 of 4)
- Previous approvers with avatars
- AI recommendation pill with confidence percentage
- Expanded: AI reasoning panel, approval timeline, quick action buttons (Open Full Invoice, Request Info, Delegate, Put On Hold, Approve, Reject)

**Tabs:**
- **My Queue**: All pending approval cards with urgent count badges
- **Exceptions**: Filtered queue (items with exceptionType) + amber notice banner
- **Delegated Out**: Table with delegated items and Recall button (with toast)
- **Completed**: Summary banner + table with 5 mock completed approvals

**Dialogs:**
- **Delegation Management (B9)**: Out of Office toggle, Delegate To select, date range, delegation scope radio (All/Exception Only/Above Threshold), Save/Cancel
- **My DoA Limits (B10)**: Authority table with 4 DoA level rows

**Sidebar Badge:** AppSidebar shows "7" badge on Approvals nav item using Badge variant="default".