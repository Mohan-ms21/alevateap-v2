# Alevate AP - Intelligent Accounts Payable

## Overview

Alevate AP is an AI-powered accounts payable automation platform for enterprise invoice processing. It offers intelligent invoice validation, matching, routing, approval workflows, exception handling, ERP posting, and payment synchronization. The platform aims to provide a unified, multi-tenant solution for managing accounts payable across various ERP systems, integrating with external capture solutions and supplier portals. Its core vision is to streamline and automate the entire invoice-to-pay process for large enterprises, reducing manual effort and improving efficiency.

## User Preferences

No specific user preferences were provided in the original `replit.md` file.

## System Architecture

Alevate AP features a multi-tenancy and multi-ERP architecture, ensuring isolated data for each customer and simultaneous integration with multiple ERP systems (SAP, Oracle, Dynamics, NetSuite). It handles invoices from "Alevate Capture" (OCR/IDP processed) or directly from a "Supplier Portal" without OCR.

**Core Architectural Components & Decisions:**

*   **Document Ingestion**: Supports ingestion via Alevate Capture or direct integration from a Supplier Portal.
*   **Bounded Contexts**: Includes an Intake Gateway, Core AP Processing, and an ERP Connector Fabric.
*   **Business Rules Engine**: A configurable engine for matching, validation, routing, coding, auto-approval, and exception handling.
*   **Invoice Processing Workflow**: Standardized flow from Invoice Creation through ERP Posting and Payment Sync.
*   **Master Data Import**: Connectors for importing master data from customer ERPs.
*   **UI/UX**: Leverages Carbon Design System with Linear-inspired styling, using IBM Plex Sans and IBM Plex Mono fonts.
*   **Technology Stack**:
    *   **Frontend**: Angular
    *   **Backend**: Node.js with Express.js
    *   **Database**: MongoDB (Azure Cosmos DB or MongoDB Atlas)
    *   **Message Bus**: Azure Service Bus
    *   **Storage**: Azure Blob Storage
    *   **Container Orchestration**: Azure Kubernetes Service (AKS) or Azure Container Apps
*   **AI/ML Capabilities**: Integrates six core AI agents for classification, matching, coding, validation, approval optimization, and exception resolution, supporting rule-based, AI-assisted, and agentic AI processing modes.
*   **Role-Based Access Control**: Defines standard roles with specific permissions.

**Key Feature Specifications:**

*   **Agents Page (Digital Workforce)**: Features a three-tier agent architecture (Pipeline, Core Specialist, Custom) with a visual pipeline, workforce intelligence metrics, and knowledge source management.
*   **Invoice Table Export**: Bulk action for exporting invoice data (CSV/Excel) and email reporting.
*   **Invoice View Page (v2.0)**: Redesigned Invoice Detail page (`client/src/pages/InvoiceDetail.tsx`) at route `/invoices/:invoiceId`. Fixed zone (ActiveUsersBar + PageHeader + TopTabBar + ActionBar) above a scrollable zone (flex row: optional DocumentPanel + TabContent + collapsible 300px AI Sidebar). AI processing mode read from `SettingsContext.aiMode`. Key states: `showDocumentViewer`, `showAISidebar` (default true, hidden when doc viewer open), `showAIDrawer` (slide-over for doc viewer mode), `activeTab` (10 tabs: summary/details/lines/tax/charges/attachments/contacts/approvals/comments/audit). Right sidebar is AI-only (IntelligencePanel + QuickActionsPanel) with collapse toggle. When document viewer is open, a FloatingAIButton (bottom-right) opens an AISlideOverDrawer (360px overlay). Comments tab is full-width (max-w-4xl) with thread layout, filter tabs (All/Internal/Supplier with counts), hover-visible reply/react, and a Post Comment button (bg-[#FA1468]). CommunicationPanel and Audit Trail preview removed from sidebar — now accessible only via tabs. Tab active style: border-[#FA1468] + bg-[#FA1468]/5. Thin scrollbar CSS class (`.thin-scrollbar`) applied to scrollable areas.
*   **Exceptions (Resolution Center)**: AI mode awareness controls the availability of Agent Mode for resolution.
*   **Approvals Page**: Mode-aware approval queue (`client/src/pages/Approvals.tsx`) that reads `aiMode` from `SettingsContext`. Features summary tiles, 4-tab queue, and `ApprovalCard` components. Mode-aware rendering adjusts UI elements based on AI mode.
*   **Supplier 360 Profile Page**: Provides a comprehensive supplier detail view at route `/suppliers/:supplierId`. Features ERP vs Alevate field ownership, a detailed header, and 7 tabs covering Overview, Identity, Banking, Contacts, Tax & Compliance, Portal, and Activity. Bug fixes & UX improvements (v2): label fixes ("Building / Number", "Add Contact", "Send Portal Message"), watchlist tooltip & toast text, Internal Notes with add-note functionality (InternalNotesCard component), Add/Edit/Delete Contact modals (AddContactModal, DeleteContactDialog), Vendor Trust justification dialog (requires 10+ char justification on override), Add VAT Account modal (AddVATAccountModal) with Alevate badge/delete for supplemental entries, Activity tab custom date range picker via Popover, Quick Actions tooltip support. **v2 action buttons (13 fixes)**: All portal/banking/header action buttons now fully functional with real dialogs — Portal tab: Deactivate (DeactivatePortalDialog with reason), Reactivate (ReactivatePortalDialog), Send Invitation (SendPortalInvitationModal with email field), Resend Invitation (ResendInvitationDialog), Cancel Invitation (CancelInvitationDialog), Invite User (InvitePortalUserModal with name/email/role), Revoke User (RevokePortalUserDialog), Send Portal Message (SendPortalMessageModal with subject/body). Banking tab: Acknowledge bank change banner (dismisses on click), Request ERP Change (RequestERPChangeModal with type/description/priority). Header: Sync Now button with spinner animation, More menu items wired (Send Portal Invitation, Deactivate Portal Access, Block Supplier info dialog, Export Data toast), Block Supplier shows info-only BlockVendorDialog. Portal status/users/commLog are managed as local state and update reactively across all actions. PortalUser.status union extended to include "invited" | "revoked".
*   **Purchase Orders Module**: Provides a full PO list page (`client/src/pages/PurchaseOrders.tsx`) at `/purchase-orders` and a PO detail page (`client/src/pages/PODetail.tsx`) at `/purchase-orders/:poId`. The list page includes KPIs, filters, and an enhanced table. The detail page features a header, KPIs, an export button, and 4 tabs: Overview, Line Items, Goods Receipts, and Activity.
*   **Master Data Module (v2.0 Redesign)**: Migrated from Settings to top-level navigation at `/master-data`. Sidebar shows "Master Data" with Database icon in the masterDataItems group. Three-tier page structure:
    - **Landing Page** (`client/src/pages/MasterDataLanding.tsx`, route `/master-data`): KPI strip (Total Records, Entity Coverage, Stale Data, Validation Errors, Unmapped Codes), scope selector (company code dropdown grouped by region), 9 entity cards in 3x3 grid with status pills (active/stale/validation_errors/no_data), validation error/unmapped code indicators per entity.
    - **GL Accounts List** (`client/src/pages/master-data/GLAccountsList.tsx`, route `/master-data/gl-accounts`): Breadcrumb navigation, header with sync/export/request-new actions, 4 KPI cards, search + scope + quick-view filters, sortable table with row-click navigation, 3-dot action menus.
    - **GL Accounts Detail** (`client/src/pages/master-data/GLAccountDetail.tsx`, route `/master-data/gl-accounts/:accountId`): Identity header with copy-to-clipboard, ERP/status badges, 5 KPI tiles, sticky 4-tab bar (Overview/Configuration/Usage Analytics/Activity) with pink active border (`bg-[#FA1468]`). Overview: two-column layout with Account Identity (ERP locked fields with lock icon), Entity Assignments table, Posting Configuration, Usage Summary, Validation Status (3 checks), Recent Postings, Quick Actions. Configuration: ERP config + Alevate mapping. Usage Analytics: posting history table. Activity: audit trail timeline.
    - **Mock Data**: Centralized in `client/src/data/masterDataMockData.ts` with EntitySummary, GLAccount, CompanyCodeScope types, 12 GL account records, 12 company codes across 3 regions, summary KPIs, and formatting utilities.
    - Old `/settings/master-data/*` routes remain functional for backward compatibility. GL Accounts serves as the template for remaining 8 entity types (Cost Centers, Profit Centers, Order Numbers, WBS Elements, Tax Codes, Currencies, Payment Methods, Payment Terms).

## External Dependencies

*   **Database**: PostgreSQL (development), MongoDB (production - Azure Cosmos DB or MongoDB Atlas)
*   **UI Libraries**: Radix UI, Recharts, Lucide React, shadcn/ui, Tailwind CSS
*   **Form & Validation**: React Hook Form, Zod
*   **Backend Frameworks**: Node.js, Express.js
*   **ORM**: Drizzle ORM (development)
*   **Cloud Services**: Azure Service Bus, Azure API Management, Azure Blob Storage, Azure Key Vault, Azure Kubernetes Service, Azure DevOps/GitHub Actions
*   **ERP Connectors**: OpenAPI Connector, S4C Connector, SAP On-Prem Connector, Microsoft Dynamics 365 Business Central Connector
*   **Identity Management**: Azure AD