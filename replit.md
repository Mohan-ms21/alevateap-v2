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
*   **Identity Management**: Azure AD