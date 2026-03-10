# Alevate AP - Intelligent Accounts Payable

## Overview

Alevate AP is an AI-powered accounts payable automation platform designed to streamline and automate the entire invoice-to-pay process for large enterprises. It offers intelligent invoice validation, matching, routing, approval workflows, exception handling, ERP posting, and payment synchronization. The platform provides a unified, multi-tenant solution capable of integrating with various ERP systems (SAP, Oracle, Dynamics, NetSuite) and external capture solutions or supplier portals, aiming to significantly reduce manual effort and improve efficiency in accounts payable management.

## User Preferences

No specific user preferences were provided in the original `replit.md` file.

## System Architecture

Alevate AP features a multi-tenancy and multi-ERP architecture with isolated data per customer and simultaneous integration with multiple ERP systems. It supports document ingestion from "Alevate Capture" (OCR/IDP processed) or directly from a "Supplier Portal."

**Core Architectural Components & Decisions:**

*   **Bounded Contexts**: Includes an Intake Gateway, Core AP Processing, and an ERP Connector Fabric.
*   **Business Rules Engine**: Configurable for matching, validation, routing, coding, auto-approval, and exception handling.
*   **Invoice Processing Workflow**: Standardized from creation to ERP Posting and Payment Sync.
*   **Master Data Import**: Connectors for importing master data from customer ERPs.
*   **UI/UX**: Utilizes Carbon Design System with Linear-inspired styling, using IBM Plex Sans and IBM Plex Mono fonts.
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

*   **Agents Page**: Features a three-tier agent architecture (Pipeline, Core Specialist, Custom) with a visual pipeline, workforce intelligence metrics, and knowledge source management.
*   **Invoice View Page (v2.0)**: Redesigned Invoice Detail page with a fixed header zone and a scrollable content area including an optional DocumentPanel, TabContent, and a collapsible AI Sidebar. Supports 10 content tabs and dynamic display based on AI processing mode.
*   **Exceptions (Resolution Center)**: Agent Mode for resolution is controlled by AI mode awareness.
*   **Approvals Page**: Mode-aware approval queue with summary tiles and `ApprovalCard` components.
*   **Supplier 360 Profile Page**: Comprehensive supplier detail view with ERP vs. Alevate field ownership, detailed header, and 7 tabs (Overview, Identity, Banking, Contacts, Tax & Compliance, Portal, Activity). Includes updated action buttons and modals for portal and banking functionalities.
*   **Purchase Orders Module**: Full PO list and detail pages. The PO detail page includes an enhanced Line Items tab (v2.0) with ERP-specific field expansions.
*   **Master Data Module (v2.0 Redesign)**: Migrated to top-level navigation. Features an exception-driven health display landing page, list views, and detailed views for 9 entity types (GL Accounts, Currencies, Payment Methods, Payment Terms, Tax Codes, Order Numbers, WBS Elements, Cost Centers, Profit Centers). All entities follow an ERP-only model with lock icons on ERP-managed fields.
    *   **GL Accounts (v2.0)**: Redesigned list + detail pages. Interface uses `GLAccount` with fields: `accountNumber`, `description`, `accountType` (P&L/Balance Sheet/Memo), `accountGroup`, `accountCurrency?`, `primaryCompanyCode`, `isControlAccount`, `accountStatus` (Active/Blocked/Expired), `erpSystemId` (SAP/Oracle/NetSuite/D365/Infor/Odoo), `lastSyncedAt`, `entityAssignments[]`, `budgetAmount?`, `budgetPeriod?`, `budgetConsumed?`, `usageYtd`, `postedValueYtd`, `avgTransaction`, `lastUsed?`, `recentPostings[]`, `activity[]`. List page has 4 KPIs (Total, P&L, Used This Month, Budget Overruns), ERP column with color-coded badges, unified filter dropdown. Detail page has 3 tabs (Overview, Usage Analytics, Activity) — no Configuration tab. Budget Configuration card is Alevate-owned and editable. No "Request ERP Change", "Edit", "View in ERP" buttons. 15 mock accounts spanning SAP, Oracle, NetSuite, D365. GL-003 (600100 Software Licences) demonstrates budget overrun (consumed > budget).
    *   **Cost Centers (v2.0)**: Redesigned list + detail pages. Interface uses `CostCenterRecord` with fields: `costCenterCode`, `description`, `department`, `responsiblePerson?`, `primaryCompanyCode`, `validFrom?`, `validTo?`, `financialEntity?` (universal label replacing "Controlling Area"), `costCenterStatus` (Active/Inactive), `erpSystemId`, `lastSyncedAt`, `entityAssignments[]`, `budgetAmount?`, `budgetPeriod?`, `budgetConsumed?`, `usageYtd`, `totalSpendYtd`, `avgTransaction`, `lastUsed?`, `recentPostings[]`, `activity[]`. List page has 4 KPIs (Total, Active, Budget Overruns, Stale Centers — 90d threshold). "Sync Now" button (not "Sync from ERP"). ERP column with color-coded badges. Detail page has 3 tabs (Overview, Usage Analytics, Activity) — no Configuration tab. 5 KPI tiles including Budget Remaining. Financial Entity shown when non-null, hidden when null. Budget Configuration is Alevate Managed and editable. Usage Analytics rebuilt with Spend Trend chart, Posting History table, Top Suppliers. 10 mock cost centers spanning SAP, Oracle, NetSuite. CC-005 (Marketing) demonstrates budget overrun.

## External Dependencies

*   **Database**: PostgreSQL (development), MongoDB (production - Azure Cosmos DB or MongoDB Atlas)
*   **UI Libraries**: Radix UI, Recharts, Lucide React, shadcn/ui, Tailwind CSS
*   **Form & Validation**: React Hook Form, Zod
*   **Backend Frameworks**: Node.js, Express.js
*   **ORM**: Drizzle ORM (development)
*   **Cloud Services**: Azure Service Bus, Azure API Management, Azure Blob Storage, Azure Key Vault, Azure Kubernetes Service, Azure DevOps/GitHub Actions
*   **ERP Connectors**: OpenAPI Connector, S4C Connector, SAP On-Prem Connector, Microsoft Dynamics 365 Business Central Connector
*   **Identity Management**: Azure AD