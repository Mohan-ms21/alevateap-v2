# Alevate AP - Intelligent Accounts Payable

## Overview

Alevate AP is an AI-powered accounts payable automation platform designed to streamline and automate the entire invoice-to-pay process for large enterprises. It offers intelligent invoice validation, matching, routing, approval workflows, exception handling, ERP posting, and payment synchronization. The platform provides a unified, multi-tenant solution capable of integrating with various ERP systems (SAP, Oracle, Dynamics, NetSuite) and external capture solutions or supplier portals, aiming to significantly reduce manual effort and improve efficiency in accounts payable management. The business vision is to provide a comprehensive, intelligent solution that reduces manual intervention, optimizes cash flow, and enhances financial control for large organizations.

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
*   **Role-Based Access Control**: Defines standard roles with specific permissions, including a prototype role impersonation system for testing.

**Key Feature Specifications:**

*   **Agents Page**: Features a three-tier agent architecture (Pipeline, Core Specialist, Custom) with a visual pipeline, workforce intelligence metrics, and knowledge source management.
*   **Invoice View Page**: Redesigned detail page with a fixed header, scrollable content (DocumentPanel, TabContent, AI Sidebar), and dynamic display based on AI processing mode.
*   **Exceptions (Resolution Center)**: Agent Mode for resolution controlled by AI mode awareness.
*   **Approvals Page**: Mode-aware approval queue with summary tiles.
*   **Supplier 360 Profile Page**: Comprehensive supplier detail view with ERP vs. Alevate field ownership, detailed header, and multiple tabs (Overview, Identity, Banking, Contacts, Tax & Compliance, Portal, Activity).
*   **Purchase Orders Module**: Full PO list and detail pages, including an enhanced Line Items tab with ERP-specific field expansions.
*   **Master Data Module**: Redesigned and migrated to top-level navigation, grouping entities into Coding Dimensions, Tax & Compliance, Payment Reference, and Organisation.
    *   **Entity Management**: ERP-agnostic detail pages with ERP as the source of truth, read-only fields, and limited Alevate-owned fields.
    *   **GL Accounts**: Redesigned list and detail pages focusing on usage analytics and entity assignments.
    *   **Cost Centers**: Redesigned list and detail pages with budget configuration managed by Alevate and usage analytics.
*   **Invoices List — Bulk Audit Packets**: Functionality to generate audit packets (PDFs/ZIPs) for multiple invoices, including various content options and handling for scale limits.
*   **Invoice Detail — Status Timeline**: A third audit view mode providing a horizontal proportional timeline bar and a detailed status table with SLA compliance.

## External Dependencies

*   **Database**: MongoDB (Azure Cosmos DB or MongoDB Atlas)
*   **UI Libraries**: Radix UI, Recharts, Lucide React, shadcn/ui, Tailwind CSS
*   **Form & Validation**: React Hook Form, Zod
*   **Backend Frameworks**: Node.js, Express.js
*   **Cloud Services**: Azure Service Bus, Azure API Management, Azure Blob Storage, Azure Key Vault, Azure Kubernetes Service, Azure DevOps/GitHub Actions
*   **ERP Connectors**: OpenAPI Connector, S4C Connector, SAP On-Prem Connector, Microsoft Dynamics 365 Business Central Connector
*   **Identity Management**: Azure AD
*   **PDF Generation**: jsPDF, JSZip