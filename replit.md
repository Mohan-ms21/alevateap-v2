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
    *   **Entity Management (v2.0 ERP-Agnostic)**: Routes: `/master-data/entities` (list) + `/master-data/entities/:entityId` (full detail page). Old `/settings/entity-management` redirects. Detail view is a full dedicated page (not a slider/drawer). ERP is source of truth — all entity fields are read-only in Alevate. Only three Alevate-owned fields: `entityLogo`, `apContacts`, `internalNotes`. Entity interface fields: `id`, `entityCode`, `entityName`, `legalName`, `tradingName`, `erpSystemId` (SAP/Oracle/NetSuite/D365/Business Central), `country`, `countryCode`, `countryFlag` (Unicode emoji), `currency`, `groupCurrency`, `entityType` (Legal Entity/Business Unit/Subsidiary/Branch — NO "Company Code"), `status` (Active/Inactive/Blocked), `parentEntityCode`, `parentEntityName`, `childEntities[]`, `groupName`, `companyRegistrationNumber`, `industry`, `address`, `taxIdType`, `taxId` (masked), `vatRegistrationNumber` (masked), `additionalVatRegistrations[]` (with source erp/alevate), `outgoingPaymentAccount` (not "House Bank"), `paymentMethods`, `paymentTerms`, `invoicesYtd`, `spendYtd`, `openPOs`, `openPOValue`, `lastSynced`, `logo`, `internalNotes[]`, `apContacts[]`, `activity[]`. 7 mock entities: CA01-SAP, DE01-SAP, SG01-NetSuite, UK01-Oracle, UK01-SAP, US01-SAP, US02-SAP. List page: 8 columns (Entity Code + copy, Entity Name, ERP badge, Country flag+name, Currency, Type pill, Parent/Group, Status pill). Row click navigates to detail page. Three-dot menu with View Details/Copy Code/View Invoices/View POs. Parent/Group column shows "Group · N subs" or "↑ parentCode" pink link or "—". Detail page: breadcrumb, avatar with logo upload, 4 sticky tabs (Overview, Tax & Compliance, Financials, Activity). Overview: two-column (60/40) with Legal & Registration, Registered Address, AP Contacts, Internal Notes (left) and Entity Summary, Spend Overview KPIs (right). Tax & Compliance: masked Tax ID/VAT with reveal, Additional VAT Registrations (ERP locked vs Alevate editable), hidden for US entities. Financials: Payment Configuration + Entity Relationships. Activity: reverse-chronological log with filters. Footer: prev/next entity navigation.
    *   **GL Accounts (v2.0)**: Redesigned list + detail pages. Interface uses `GLAccount` with fields: `accountNumber`, `description`, `accountType` (P&L/Balance Sheet/CostElement/Statistical/Memo), `accountGroup`, `accountCurrency?`, `primaryCompanyCode`, `isControlAccount`, `accountStatus` (Active/Blocked/Expired), `erpSystemId`, `lastSyncedAt`, `entityAssignments[]`, `usageYtd`, `postedValueYtd`, `avgTransaction`, `lastUsed?`, `topCostCenters?` (for Coding Dimension Links card), `recentPostings[]`, `activity[]`. No budget fields on GL Accounts (budget belongs on Cost Centers). List page has 4 KPIs (Total Accounts, Used This Month, Expired Accounts, Control Accounts). Detail page has 4 KPI tiles (Usage YTD, Posted Value YTD, Avg Transaction, Entity Assignments), "Used With" card showing linked cost centers, no Budget Configuration card.
    *   **Cost Centers (v2.0)**: Redesigned list + detail pages. Interface uses `CostCenterRecord` with fields: `costCenterCode`, `description`, `department`, `responsiblePerson?`, `primaryCompanyCode`, `validFrom?`, `validTo?`, `financialEntity?` (universal label replacing "Controlling Area"), `costCenterStatus` (Active/Inactive), `erpSystemId`, `lastSyncedAt`, `entityAssignments[]`, `budgetAmount?`, `budgetPeriod?`, `budgetConsumed?`, `usageYtd`, `totalSpendYtd`, `avgTransaction`, `lastUsed?`, `recentPostings[]`, `activity[]`. List page has 4 KPIs (Total, Active, Budget Overruns, Stale Centers — 90d threshold). "Sync Now" button (not "Sync from ERP"). ERP column with color-coded badges. Detail page has 3 tabs (Overview, Usage Analytics, Activity) — no Configuration tab. 5 KPI tiles including Budget Remaining. Financial Entity shown when non-null, hidden when null. Budget Configuration is Alevate Managed and editable. Usage Analytics rebuilt with Spend Trend chart, Posting History table, Top Suppliers. 10 mock cost centers spanning SAP, Oracle, NetSuite. CC-005 (Marketing) demonstrates budget overrun.

## External Dependencies

*   **Database**: PostgreSQL (development), MongoDB (production - Azure Cosmos DB or MongoDB Atlas)
*   **UI Libraries**: Radix UI, Recharts, Lucide React, shadcn/ui, Tailwind CSS
*   **Form & Validation**: React Hook Form, Zod
*   **Backend Frameworks**: Node.js, Express.js
*   **ORM**: Drizzle ORM (development)
*   **Cloud Services**: Azure Service Bus, Azure API Management, Azure Blob Storage, Azure Key Vault, Azure Kubernetes Service, Azure DevOps/GitHub Actions
*   **ERP Integration Page (v2.0 Redesign)**: Complete redesign at `/settings/erp-integration`. Uses inbound push model (customer's ERP pushes data TO Alevate's API). No SAP Host URL, Service User, or OAuth credentials. Three-panel layout with internal left nav (9 sections): CONNECTIONS (ERP Systems, API Credentials, Outbound Webhook), DATA CONFIGURATION (Data Scope, Import Filters, Field Mapping Guides), MONITORING (Connection Health, Sync History, Error Log). 7 standard ERPs (SAP S/4HANA, SAP ECC, Oracle Fusion, Microsoft D365, NetSuite, Infor LN/M3, Odoo) with color-coded badges. Connect ERP modal supports custom ERPs. Import Filters with per-data-type filter builder (12 data types) with Include/Exclude rules, field-specific dropdowns, preview counts, and suggested defaults. Settings landing page sub-items updated to "Inbound API", "Import Filters", "Sync Schedule".
*   **ERP Connectors**: OpenAPI Connector, S4C Connector, SAP On-Prem Connector, Microsoft Dynamics 365 Business Central Connector
*   **Identity Management**: Azure AD
*   **Invoice Detail v2 — Active Users Bar / Lock Status**: Removed "Changes made by others will be synced automatically" text. Added Lock Status component on right side with three states: Unlocked (grey padlock + "Available for action"), Locked by me (pink padlock + Release Lock button with toast), Locked by other (amber padlock + "[First name] is reviewing · Nm ago" + Request Access / Take Over Lock button). Active user pills: viewing=grey, approving=amber, locked=red. Toast notifications on lock events. LockState type: unlocked | locked-by-me | locked-by-other.
*   **Invoice Detail v2 — Audit Trail restructure**: (1) Processing mode banner (non-dismissable, above view toggle) shows "Rules Only — Deterministic rule evaluation..." in grey. TODO comments for AI Assisted/AI Agents banners. (2) Invoice Journey phase renamed: "Data Quality" → "Validation". Right-side IntelligencePanel rules grouped by phase with separator headers (VALIDATION, MATCHING, VARIANCE, AUTO-APPROVAL, APPROVAL ROUTING). (3) Full Audit complete rebuild: 9 structured events with phase badges, icon, actor, timestamp, outcome badge (PASS/FAIL/WARN), expandable rules-evaluated tables, field-changes tables. (4) Full Audit filter bar: All Events dropdown (7 types), All Phases dropdown (8 phases), search input, event count. Events filtered by eventType + phaseKey + text search. (5) Removed inline "Rules Only mode — deterministic evaluation..." note from Journey view. (6) IntelligencePanel (Rules Applied sidebar) hidden when in Full Audit mode (visible only in Invoice Journey mode when audit tab active).