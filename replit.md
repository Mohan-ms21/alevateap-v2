# Alevate AP - Intelligent Accounts Payable

## Overview

Alevate AP is an AI-powered accounts payable automation platform designed for enterprise invoice processing. It offers intelligent invoice validation, matching, routing, approval workflows, exception handling, ERP posting, and payment synchronization. The platform aims to provide a unified, multi-tenant solution for managing accounts payable across various ERP systems, integrating with external capture solutions and supplier portals. Its core vision is to streamline and automate the entire invoice-to-pay process for large enterprises, reducing manual effort and improving efficiency.

## User Preferences

No specific user preferences were provided in the original `replit.md` file.

## System Architecture

Alevate AP features a multi-tenancy and multi-ERP architecture, ensuring isolated data for each customer and simultaneous integration with multiple ERP systems (SAP, Oracle, Dynamics, NetSuite). It handles invoices from "Alevate Capture" (OCR/IDP processed) or directly from a "Supplier Portal" without OCR.

**Core Architectural Components & Decisions:**

*   **Document Ingestion**: Supports ingestion via Alevate Capture (processed via REST webhook) or direct integration from a Supplier Portal (via API).
*   **Bounded Contexts**: Includes an Intake Gateway for raw data persistence, Core AP Processing for validation and workflow, and an ERP Connector Fabric for posting and payment sync.
*   **Business Rules Engine**: A configurable engine for matching, validation, routing, coding, auto-approval, and exception handling.
*   **Invoice Processing Workflow**: Standardized flow from Invoice Creation through ERP Posting and Payment Sync.
*   **Master Data Import**: Connectors for importing master data (GL Accounts, Vendors, Cost Centers) from customer ERPs.
*   **UI/UX**: Leverages Carbon Design System with Linear-inspired styling, using IBM Plex Sans and IBM Plex Mono fonts.
*   **Technology Stack**:
    *   **Frontend**: Angular
    *   **Backend**: Node.js with Express.js
    *   **Database**: MongoDB (Azure Cosmos DB or MongoDB Atlas)
    *   **Message Bus**: Azure Service Bus
    *   **Storage**: Azure Blob Storage
    *   **Container Orchestration**: Azure Kubernetes Service (AKS) or Azure Container Apps
*   **AI/ML Capabilities**: Integrates six core AI agents for classification, matching, coding, validation, approval optimization, and exception resolution, supporting rule-based, AI-assisted, and agentic AI processing modes.
*   **Role-Based Access Control**: Defines standard roles (e.g., AP Specialist, AP Manager, Admin) with specific permissions.

**Key Feature Specifications:**

*   **Agents Page (Digital Workforce)**: Features a three-tier agent architecture (Pipeline, Core Specialist, Custom) with a visual pipeline, workforce intelligence metrics, and knowledge source management. Agent configuration includes a tier-based intelligence layout (Your Intelligence, Alevate AP Intelligence, Universal Intelligence).
*   **Invoice Table Export**: Bulk action for exporting invoice data (CSV/Excel with column selection, attachments as ZIP) and email reporting (one-time or scheduled).
*   **Invoice Detail Processing Modes**: Supports `rules-only`, `ai-assisted`, and `ai-agents` processing modes, each with distinct UI elements like `PipelineProgress`, `IntelligencePanel`, and an `AI Decision Card`. The layout is tab-based, with a sticky right panel for intelligence and communication.
*   **Exceptions (Resolution Center)**: AI mode awareness controls the availability of Agent Mode, allowing for manual or AI-driven resolution based on `aiMode` settings.
*   **Approvals Page**: Mode-aware approval queue (`client/src/pages/Approvals.tsx`) that reads `aiMode` from `SettingsContext`. Features summary tiles, 4-tab queue (My Queue, Exceptions, Delegated Out, Completed), expandable `ApprovalCard` components. Mode-aware rendering: AI Confidence badges/recommendation pills hidden in Rules Only; button labels change per mode (plain "Approve" in Rules Only, "AI Suggests [tier]" in AI Assisted, "AI Verified [tier]" with sparkles icon in AI Agents); Smart Batch Approvals banner shown only in AI Agents mode; expanded card shows "AI Reasoning" section in AI-assisted/agents modes vs "Exception Details" with trigger rule in Rules Only; MiniDiff evidence block, Avatar Stepper (approval chain), approval comment field, and e-Invoicing compliance badge always visible. DoA dialog includes AI Delegation Preferences section: hidden in Rules Only, shown but locked (all toggles disabled + upgrade banner) in AI Assisted, fully active in AI Agents (auto-approve, auto-escalate, Smart OOO Gatekeeper toggles).

## External Dependencies

*   **Database**: PostgreSQL (development), MongoDB (production - Azure Cosmos DB or MongoDB Atlas)
*   **UI Libraries**: Radix UI, Recharts, Lucide React, shadcn/ui, Tailwind CSS
*   **Form & Validation**: React Hook Form, Zod
*   **Backend Frameworks**: Node.js, Express.js
*   **ORM**: Drizzle ORM (development)
*   **Cloud Services**: Azure Service Bus, Azure API Management, Azure Blob Storage, Azure Key Vault, Azure Kubernetes Service, Azure DevOps/GitHub Actions
*   **ERP Connectors**: OpenAPI Connector, S4C Connector, SAP On-Prem Connector, Microsoft Dynamics 365 Business Central Connector

## Key Feature Notes

### Supplier 360 Profile Page
The Supplier 360 Profile page (`client/src/pages/SupplierProfile.tsx`, ~2200 lines) provides a comprehensive supplier detail view at route `/suppliers/:supplierId`.

**ERP vs Alevate Field Ownership Model**: Fields are split into ERP-owned (locked with tooltip: "Managed in [ERP]. To update, change in your ERP system — changes will appear in Alevate on the next sync.") and Alevate-owned (editable). Only 3 fields are editable: `vendorCategory`, `invoiceSubmissionMethod`, `preferredInvoiceFormat`. Edit mode shows these as dropdowns; all ERP fields remain read-only with lock icons.

**Page Header**: Breadcrumb (Suppliers > Name), 56px gradient avatar with initials, supplier name/ID/country/ERP badge/status badge, KPI strip (5 tiles: Spend YTD, Risk Score, Match Rate, Unused Credits, Trust Score), Watchlist toggle (star icon), Edit and More action buttons.

**7 Tabs**:
- **Overview**: Two-column layout (65/35). Left: Identity Summary, Address (with Maps link), Entity Assignments, Payment Configuration. Right: Risk & Performance SVG gauge (0-100 arc), Vendor Trust with manual override dropdown (High/Medium/Low), Internal Notes.
- **Identity**: Name & Classification fields with ERP lock icons + tooltips, Address fields (all locked), Entity Assignments table. Edit mode only shows dropdowns for Alevate-owned fields (vendorCategory, invoiceSubmissionMethod, preferredInvoiceFormat). Save button disabled until a change is made.
- **Banking**: Bank account cards with masked account numbers (eye toggle reveal), Primary badge, Copy button. All fields show lock icons with ERP-managed tooltips. No Add/Edit/Delete buttons. Each card shows ERP-managed message and "Request ERP Change" button. VAT table rows show lock icons, no edit buttons.
- **Contacts**: Grid of contact cards (3/row). ERP-sourced contacts show lock icon + no Edit button. Alevate-managed contacts show "Alevate" badge + Edit/Delete buttons. "Add Alevate Contact" dashed card preserved.
- **Tax & Compliance**: Tax Identification fields, Withholding Tax (conditional amber banner), VAT Accounts table, Compliance Status (3 verification rows).
- **Portal**: Two-column layout (60/40 at xl, 65/35 at lg, single-column below lg). **Left column**: (1) Portal Status Card with 4 states (not_invited/grey dashed, invited/amber, registered/green, deactivated/red) with state-appropriate action buttons; (2) Invoice Submission Preferences; (3) Portal User Accounts table with Invite/Revoke actions; (4) Communication Log table (bounced rows amber-highlighted). **Right column** (sticky): (5) Activity Summary with 3 stat tiles (Invoices via Portal, Adoption Rate, Avg Submission Time) + period dropdown (7d/30d/90d/All Time); (6) Quick Actions card with context-sensitive buttons based on portal status (registered: Invite User/Send Notification/Deactivate; invited: Resend/Change Email/Cancel; deactivated: Re-activate; not_invited: Send Invitation). Destructive actions styled in red. Mobile stacking order: Portal Status → Activity Summary → Quick Actions → Invoice Prefs → Portal Users → Communication Log. Portal tab has status dot indicator on tab label.
- **Activity**: Date range filter (7d/30d/90d/Custom), event type filter, reverse-chronological feed with typed icons/colors (10 event types), "Load More" pagination.

**Mock Data**: 3 suppliers (V-1001 Acme Corp = registered portal, V-1003 Global Logistics = invited, V-1008 Metro Cleaning = deactivated) with full field coverage including portal users, communication logs, and portal stats. Contacts have `source: "erp"|"alevate"` field. Null-guard shows "Supplier Not Found" for unknown IDs.

**Navigation**: Triggered from Suppliers list "View 360 Profile" in row action menu. Route: `/suppliers/:supplierId` registered in App.tsx.

### Purchase Orders Module
The Purchase Orders module provides a full PO list page and PO detail page.

**PO List Page** (`client/src/pages/PurchaseOrders.tsx`): Route `/purchase-orders`.
- KPI strip (4 clickable cards with keyboard accessibility): Total POs, Open Value, Partially Matched, Expiring Soon. Clicking a card filters the table.
- Filter bar: Company Code dropdown (grouped by region), full-width search (PO number/supplier/vendor ID), status pill filters (All/Open/Partially Matched/Fully Matched/Closed/Cancelled/Blocked).
- Enhanced table: PO Number (monospace, bold), Supplier (avatar+name+vendorId), Type (color pill), Date, Amount, Matched (progress bar + line count), Status (color badge), ERP badge (SAP/Oracle/NetSuite), Actions (3-dot menu: View PO Detail, View Matched Invoices, View Supplier Profile, Flag for Review).
- Row behaviors: Click navigates to `/purchase-orders/:poId`. Blocked/Cancelled rows dimmed at 60% opacity with red left border.
- Pagination: 25 rows/page. Sortable columns (PO Number, Supplier, Date, Amount, Status). Default sort: Date descending.
- No "Create PO" button — POs are ERP-owned. Muted info label shown.
- 27 mock data rows across multiple company codes, ERP systems, and statuses.

**PO Detail Page** (`client/src/pages/PODetail.tsx`): Route `/purchase-orders/:poId`.
- Breadcrumb header: Purchase Orders > PO-XXXX (clickable back link).
- Header: 56px gradient PO icon, PO number with copy-to-clipboard, supplier link (navigates to `/suppliers/{vendorId}`), vendor ID, country code, ERP badge, status badge, meta row (last synced, entity, created date/by).
- KPI strip: 5 tiles (PO Value Net, Invoiced to Date, Remaining Open, Line Items, GRN Count).
- Export button + More actions dropdown (View Matched Invoices, View Supplier Profile, Flag for Review).
- 4-tab bar (sticky, with ARIA tablist/tab semantics):
  - **Overview**: Two-column layout (60/40). Left: PO Details card (2-col grid, read-only with lock icons, includes PO Start Date and PO Expiry Date fields (split from single VALIDITY field, expiry shows amber warning icon when expired, tooltip on label, "—" when null), PO Header Buffer field with tooltip, Default Tax Code field with tooltip, INCOTERMS field with tooltip, PO TYPE rendered as color-coded badge — Standard/grey, Blanket/blue, Contract/indigo, Service/purple, Capital/amber, Consignment/teal, Return/red), Supplier card (compact with avatar), Financial Summary card (progress bar + Header Charges sub-table with Freight/Insurance/Handling/Other icons). Right: Matching Status card, Matched Invoices card (with invoice type badges: credit_note/pink, down_payment_request/indigo, prepayment_final/blue "incl. DP clearing"), Goods Receipts Summary card (normalised status labels: Available/Pending Approval/Reversed/Rejected).
  - **Line Items**: Full-width table with expandable rows. Qty Ordered and UOM in separate columns. Expanded row shows: GL Account, Cost Center, Profit Center, WBS Element, Internal Order (with tooltip), Tax Code, Base UOM, UOM Conversion (conditionally shown only when orderUom ≠ baseUom and factor exists), Delivery Date, Plant, Line Note (renamed from "Free Text"), GR Required (check/dash icon + tooltip), Invoice Policy (color-coded pill). Matching engine comment block (Section 12) and Phase 2 TODO for lineHeaderChargeAllocation.
  - **Goods Receipts**: Full-width GRN table with separate Qty and UOM columns, "Receipt Status" column header. Normalised status labels: GR Posted→"Available" (green), Reversed/Cancelled→"Reversed" (red); SES Open→"Pending Approval" (amber + tooltip), Accepted→"Available" (green), Rejected→"Rejected" (red). Empty state with Package icon.
  - **Activity**: Date filters (7d/30d/90d/Custom) + type filters (All/Invoice/Match/Exception/Down Payment/System). 14 event types with color-coded icons (invoice_matched, invoice_exception, grn_posted, grn_reversed, po_synced, po_flagged, status_changed, pending_gr, unexpected_invoice_line, uom_mismatch, down_payment_processed, down_payment_cleared, down_payment_exception, po_expired_invoice).
- All 27 POs have unique detail data in `client/src/data/poMockData.ts`, matching list entry fields (type, status, supplier, currency, totalNetValue, remainingOpenValue, line count). Covers Standard, Blanket, Service, Capital, Framework types and Open/Partially Matched/Fully Matched/Closed/Cancelled/Blocked statuses. "PO not found" state shown for unknown IDs (no fallback).
- Supplier links use `vendorId` (e.g., V-1002) which maps to `supplierNumber` in SupplierProfile.

*   **Identity Management**: Azure AD