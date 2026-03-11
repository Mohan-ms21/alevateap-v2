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
*   **Master Data Module (v2.0 Redesign)**: Migrated to top-level navigation. Landing page groups entities into 4 sections: Coding Dimensions (GL Accounts, Cost Centers, Profit Centers, Internal Orders, WBS Elements), Tax & Compliance (Tax Codes), Payment Reference (Currencies, Payment Methods, Payment Terms), Organisation (Entities). Left nav shows "Coding Dimensions" and "Entities" under MASTER DATA section. "Order Numbers" renamed to "Internal Orders" throughout.
    *   **Entity Management (v2.0)**: Moved from Settings to Master Data (`/master-data/entities`). Old route `/settings/entity-management` redirects. Single unified table (no tabs). Entity interface: `entityCode`, `entityName`, `entityType` (CompanyCode/LegalEntity/Subsidiary/BusinessUnit), `erpSystemId`, `country?`, `currency?`, `entityStatus`, `source` (ERP/Alevate), `lastSyncedAt?`, `isMultiERP?`. ERP-synced entities are read-only (lock icon, no edit/delete). Alevate-managed entities editable with pink badge. 4 KPIs: Total, Active, Multi-ERP (amber), Alevate-Managed (amber). ERP badge tooltips show native terminology ("In SAP, this is called a Company Code."). 8 mock entities across SAP, Oracle, NetSuite + 1 Alevate-managed.
    *   **GL Accounts (v2.0)**: Redesigned list + detail pages. Interface uses `GLAccount` with fields: `accountNumber`, `description`, `accountType` (P&L/Balance Sheet/CostElement/Statistical/Memo), `accountGroup`, `accountCurrency?`, `primaryCompanyCode`, `isControlAccount`, `accountStatus` (Active/Blocked/Expired), `erpSystemId`, `lastSyncedAt`, `entityAssignments[]`, `usageYtd`, `postedValueYtd`, `avgTransaction`, `lastUsed?`, `topCostCenters?` (for Coding Dimension Links card), `recentPostings[]`, `activity[]`. No budget fields on GL Accounts (budget belongs on Cost Centers). List page has 4 KPIs (Total Accounts, Used This Month, Expired Accounts, Control Accounts). Detail page has 4 KPI tiles (Usage YTD, Posted Value YTD, Avg Transaction, Entity Assignments), "Used With" card showing linked cost centers, no Budget Configuration card.
    *   **Cost Centers (v2.0)**: Redesigned list + detail pages. Interface uses `CostCenterRecord` with fields: `costCenterCode`, `description`, `department`, `responsiblePerson?`, `primaryCompanyCode`, `validFrom?`, `validTo?`, `financialEntity?` (universal label replacing "Controlling Area"), `costCenterStatus` (Active/Inactive), `erpSystemId`, `lastSyncedAt`, `entityAssignments[]`, `budgetAmount?`, `budgetPeriod?`, `budgetConsumed?`, `usageYtd`, `totalSpendYtd`, `avgTransaction`, `lastUsed?`, `recentPostings[]`, `activity[]`. List page has 4 KPIs (Total, Active, Budget Overruns, Stale Centers — 90d threshold). "Sync Now" button (not "Sync from ERP"). ERP column with color-coded badges. Detail page has 3 tabs (Overview, Usage Analytics, Activity) — no Configuration tab. 5 KPI tiles including Budget Remaining. Financial Entity shown when non-null, hidden when null. Budget Configuration is Alevate Managed and editable. Usage Analytics rebuilt with Spend Trend chart, Posting History table, Top Suppliers. 10 mock cost centers spanning SAP, Oracle, NetSuite. CC-005 (Marketing) demonstrates budget overrun.

## External Dependencies

*   **Database**: PostgreSQL (development), MongoDB (production - Azure Cosmos DB or MongoDB Atlas)
*   **UI Libraries**: Radix UI, Recharts, Lucide React, shadcn/ui, Tailwind CSS
*   **Form & Validation**: React Hook Form, Zod
*   **Backend Frameworks**: Node.js, Express.js
*   **ORM**: Drizzle ORM (development)
*   **Cloud Services**: Azure Service Bus, Azure API Management, Azure Blob Storage, Azure Key Vault, Azure Kubernetes Service, Azure DevOps/GitHub Actions
*   **ERP Integration Page (v5.0 Redesign)**: Complete redesign at `/settings/erp-integration`. Two integration methods: Pre-built Connector (SAP S/4HANA Cloud + Business Central, OAuth 2.0, Alevate manages field mapping) and API Integration (customer pushes to Alevate inbound API). Three-panel layout with internal left nav (10 sections): CONNECTIONS (ERP Systems, Connector Settings, Inbound API, Invoice Write-back), DATA CONFIGURATION (Entity Scope, Import Filters, Field Mapping Guides), MONITORING (Connection Health, Sync History, Error Log). 10 ERP tiles (SAP Cloud Public/Private/On-Prem, SAP ECC, Oracle Fusion, D365 F&O, Business Central, NetSuite, Infor, Odoo). SAP Cloud + BC connected via pre-built connector; Oracle via API Integration. v1.0 migration banner. Connect modal with deployment model selector for SAP, product selector for Microsoft, connector vs API choice. Connector Settings: OAuth status, system details (read-only), per-API scope table, authorise extended scope. Inbound API: per-ERP credentials with sync trigger URL. Invoice Write-back: pre-built connector direct posting config (Document Type, Currency, ERP Error Handling) vs API Integration Push/Pull methods with webhook and posting result callback. Entity Scope: entity allowlist + per-data-type historical cutoff. Connection Health: method-aware per-ERP cards with data staleness table. Sync History: 6 direction types, grouped data type filter (Master Data + Outbound Events + System). Error Log: 9 error type pills including ERP Posting Error, OAuth Expired, Scope Insufficient. Settings sub-items: "Connectors", "Inbound API", "Invoice Write-back".
*   **ERP Connectors**: OpenAPI Connector, S4C Connector, SAP On-Prem Connector, Microsoft Dynamics 365 Business Central Connector
*   **Identity Management**: Azure AD