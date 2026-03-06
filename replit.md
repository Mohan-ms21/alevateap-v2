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
*   **Approvals Page**: Provides a comprehensive approval queue management experience with summary tiles, a 4-tab queue view (My Queue, Exceptions, Delegated Out, Completed), expandable `ApprovalCard` components, and dialogs for delegation management and DoA limits.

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
The Supplier 360 Profile page (`client/src/pages/SupplierProfile.tsx`, ~1600 lines) provides a comprehensive supplier detail view at route `/suppliers/:supplierId`.

**Page Header**: Breadcrumb (Suppliers > Name), 56px gradient avatar with initials, supplier name/ID/country/ERP badge/status badge, KPI strip (5 tiles: Spend YTD, Risk Score, Match Rate, Unused Credits, Portal Status), Edit and More action buttons.

**6 Tabs**:
- **Overview**: Two-column layout (65/35). Left: Identity Summary, Address (with Maps link), Entity Assignments, Payment Configuration. Right: Risk & Performance SVG gauge (0-100 arc), Portal Status, Vendor Trust (3-segment pill bar), Internal Notes.
- **Identity**: Name & Classification fields with ERP lock icons, Address fields, Entity Assignments table. View/edit mode toggle.
- **Banking**: Bank account cards with masked account numbers (eye toggle reveal), Primary badge, Copy button, Edit/Delete. Warning banner if bank changed. VAT Registration sub-table.
- **Contacts**: Grid of contact cards (3/row) with avatars, contact type badges, email links, addresses. "+ Add Contact" dashed card.
- **Tax & Compliance**: Tax Identification fields, Withholding Tax (conditional amber banner), VAT Accounts table, Compliance Status (3 verification rows).
- **Activity**: Date range filter (7d/30d/90d/Custom), event type filter, reverse-chronological feed with typed icons/colors (10 event types), "Load More" pagination.

**Mock Data**: 3 suppliers (V-1001 Acme Corp, V-1003 Global Logistics, V-1008 Metro Cleaning) with full field coverage. Null-guard shows "Supplier Not Found" for unknown IDs.

**Navigation**: Triggered from Suppliers list "View 360 Profile" in row action menu. Route: `/suppliers/:supplierId` registered in App.tsx.
*   **Identity Management**: Azure AD