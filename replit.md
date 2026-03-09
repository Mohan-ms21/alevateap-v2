# Alevate AP - Intelligent Accounts Payable

## Overview

Alevate AP is an AI-powered accounts payable automation platform designed for enterprise invoice processing. Its primary purpose is to provide a unified, multi-tenant solution for intelligent invoice validation, matching, routing, approval workflows, exception handling, ERP posting, and payment synchronization across various ERP systems. The platform aims to streamline and automate the entire invoice-to-pay process for large enterprises, reducing manual effort and improving overall efficiency.

## User Preferences

No specific user preferences were provided in the original `replit.md` file.

## System Architecture

Alevate AP features a multi-tenancy and multi-ERP architecture, ensuring isolated data for each customer while integrating with multiple ERP systems (SAP, Oracle, Dynamics, NetSuite). It processes invoices from either "Alevate Capture" (OCR/IDP processed) or directly from a "Supplier Portal."

**Core Architectural Components & Decisions:**

*   **Bounded Contexts**: Structured with an Intake Gateway, Core AP Processing, and an ERP Connector Fabric.
*   **Business Rules Engine**: A configurable engine supporting matching, validation, routing, coding, auto-approval, and exception handling.
*   **AI/ML Capabilities**: Integrates six core AI agents for classification, matching, coding, validation, approval optimization, and exception resolution, supporting rule-based, AI-assisted, and agentic AI processing modes.
*   **UI/UX**: Utilizes Carbon Design System with Linear-inspired styling, employing IBM Plex Sans and IBM Plex Mono fonts. Key UI components include a fixed zone above a scrollable content area, an AI-only right sidebar with collapse toggle, and context-aware rendering based on AI processing modes.
*   **Technology Stack**:
    *   **Frontend**: Angular
    *   **Backend**: Node.js with Express.js
    *   **Database**: MongoDB (Azure Cosmos DB or MongoDB Atlas)
    *   **Message Bus**: Azure Service Bus
    *   **Storage**: Azure Blob Storage
    *   **Container Orchestration**: Azure Kubernetes Service (AKS) or Azure Container Apps

**Key Feature Specifications:**

*   **Agents Page (Digital Workforce)**: A three-tier agent architecture (Pipeline, Core Specialist, Custom) with visual pipelines and workforce intelligence metrics.
*   **Invoice View Page**: Redesigned detail page with a fixed header, scrollable content featuring optional DocumentPanel, TabContent, and a collapsible AI Sidebar. Includes 10 detailed tabs and a FloatingAIButton for an AISlideOverDrawer.
*   **Exceptions (Resolution Center)**: Provides AI mode-aware resolution capabilities.
*   **Approvals Page**: Mode-aware approval queue with summary tiles and `ApprovalCard` components.
*   **Supplier 360 Profile Page**: A comprehensive supplier detail view with ERP vs. Alevate field ownership, a detailed header, and 7 tabs (Overview, Identity, Banking, Contacts, Tax & Compliance, Portal, Activity). Includes enhanced action buttons for portal and banking operations.
*   **Purchase Orders Module**: Features a PO list page with KPIs and filters, and a PO detail page with header, KPIs, and 4 tabs (Overview, Line Items, Goods Receipts, Activity).
*   **Master Data Module (Redesign)**: Top-level navigation with a landing page, list views, and detail pages for various master data entities (GL Accounts, Currencies, Payment Methods, Payment Terms, Tax Codes, Order Numbers, WBS Elements, Cost Centers, Profit Centers). Follows an ERP-only ownership model with a compact single-column layout for detail pages, compact KPI tiles, and color-coded badges/pills. Includes a reusable `RequestERPChangeModal`.

## External Dependencies

*   **Database**: PostgreSQL (development), MongoDB (production - Azure Cosmos DB or MongoDB Atlas)
*   **UI Libraries**: Radix UI, Recharts, Lucide React, shadcn/ui, Tailwind CSS
*   **Form & Validation**: React Hook Form, Zod
*   **Backend Frameworks**: Node.js, Express.js
*   **ORM**: Drizzle ORM (development)
*   **Cloud Services**: Azure Service Bus, Azure API Management, Azure Blob Storage, Azure Key Vault, Azure Kubernetes Service, Azure DevOps/GitHub Actions
*   **ERP Connectors**: OpenAPI Connector, S4C Connector, SAP On-Prem Connector, Microsoft Dynamics 365 Business Central Connector
*   **Identity Management**: Azure AD