# Alevate AP - Intelligent Accounts Payable

## Overview

Alevate AP is an AI-powered accounts payable automation platform by Serrala, built for enterprise invoice processing. It provides intelligent invoice processing, validation, matching, routing, approval workflows, exception handling, ERP posting, and payment synchronization. The application follows a Carbon Design System aesthetic with Linear-inspired modern enterprise styling.

**Important**: OCR and data extraction is OUT OF SCOPE for Alevate AP. Invoice capture, OCR, and field extraction is handled by a separate product called "Alevate Capture". Alevate AP receives invoices through two distinct paths:
1. **Via Alevate Capture**: Email PDFs, scanned documents, EDI, e-invoicing (PEPPOL, Sovos, Digiteal, SAP DRC) → processed by Capture → sent to Alevate AP
2. **Direct Integration**: Supplier Portal → connects directly to Alevate AP (bypasses Capture entirely)

## Product Context

Alevate AP is part of the Serrala product suite. The primary goal is to:
1. **Receive invoices** via two paths:
   - From Alevate Capture (already extracted via OCR/IDP)
   - From Supplier Portal (direct integration, bypasses Capture)
2. **Process invoices** through validation, matching, and coding
3. **Route invoices** to appropriate users for processing
4. **Handle exceptions** and route to exception handlers
5. **Route for approval** through multi-level approval workflows
6. **Post to ERP** via pre-built connectors
7. **Sync payment status** from ERP back to Alevate AP

## Multi-Tenancy & Multi-ERP Architecture

Alevate AP supports:
- **Multi-tenancy**: Each customer (tenant) has isolated data and configuration
- **Multi-ERP Integration**: Connect to multiple ERP systems simultaneously (SAP, Oracle, Dynamics, NetSuite, etc.)
- **Multi-Company Code**: Support multiple company codes/entities per ERP
- **Unified View**: Holistic dashboard across all ERPs and company codes per customer

## Business Rules Engine

Alevate AP supports 6 types of configurable business rules (Settings → Business Rules):

1. **Matching Rule** - Match invoices with purchase orders and receipts (3-way matching)
2. **Validation Rule** - Validate invoice data against business requirements
3. **Routing Rule** - Route invoices to specific approvers or workflows
4. **Coding & Allocation** - Auto-assign GL accounts, Cost Centers, Project codes, or percentage splits
5. **Auto-Approval** - Automatically approve invoices based on conditions
6. **Exception Rule** - Create exceptions for review based on conditions

## Settings & Configuration

Configuration is organized under Settings:
- **Global Settings** - AI Processing Mode, System Defaults, Tolerance Thresholds
- **Business Rules** - All 6 rule types with visual rule builder

## System Architecture

### High-Level Integration Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                           DOCUMENT INGESTION (Two Distinct Paths)                       │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                         │
│  PATH 1: Via Alevate Capture                                                            │
│  ┌────────────────────────────┐     ┌─────────────────┐                                 │
│  │ • Email PDFs               │     │                 │                                 │
│  │ • Scanned Documents        │────▶│ Alevate Capture │──────┐                          │
│  │ • EDI Feeds                │     │  (OCR/Extract)  │      │                          │
│  │ • E-Invoicing (PEPPOL,     │     │                 │      │                          │
│  │   Sovos, Digiteal, SAP DRC)│     └─────────────────┘      │                          │
│  └────────────────────────────┘                              │     ┌─────────────────┐  │
│                                                              ├────▶│   Alevate AP    │  │
│  PATH 2: Direct Integration                                  │     └────────┬────────┘  │
│  ┌────────────────────────────┐                              │              │           │
│  │ Supplier Portal            │──────────────────────────────┘              │           │
│  │ (Direct - No Capture)      │                                             │           │
│  └────────────────────────────┘                                             │           │
│                                                                             │           │
└─────────────────────────────────────────────────────────────────────────────┴───────────┘
                                                                              │
                        ┌─────────────────────────────────────────────────────┴───────────┐
                        │                     ERP Connectors (Microservices)              │
                        ├─────────────┬─────────────┬──────────────┬─────────────────────┤
                        │  OpenAPI    │    S4C      │  SAP On-Prem │  MS Dynamics 365 BC │
                        └─────────────┴─────────────┴──────────────┴─────────────────────┘
                                                         │
                                                         ▼
                                              ┌─────────────────┐
                                              │   Customer ERP  │
                                              └─────────────────┘
```

### Bounded Contexts

1. **Intake Gateway**: Receives invoice payloads from two sources:
   - **Alevate Capture**: REST webhook for pre-processed invoices (email PDFs, scans, EDI, e-invoicing)
   - **Supplier Portal**: Direct API submission (bypasses Capture)
   
   Persists raw payload, stores attachments, and enqueues `invoice.received` event.

2. **Core AP Processing**: Owns validation, matching, rules execution, workflow state machine. Emits events:
   - `invoice.received` - Invoice created from Capture
   - `invoice.validated` - Passed validation rules
   - `invoice.matched` - 3-way matching completed
   - `invoice.exception` - Exception raised
   - `invoice.approved` - All approvals completed
   - `invoice.ready_for_post` - Ready for ERP posting
   - `invoice.posted` - Successfully posted to ERP
   - `invoice.paid` - Payment confirmed from ERP

3. **ERP Connector Fabric**: Stateless microservices subscribed to posting events, publishing payment sync events back.

### Integration Points

#### Inbound: Alevate Capture → Alevate AP
- **Endpoint**: `/api/integrations/capture/invoices`
- **Security**: Signed JWT authentication
- **Payload**: Invoice header data, line item data, original document attachment (PDF)
- **Storage**: Attachments stored in object storage (Azure Blob), metadata in database
- **Sources**: Email PDFs, scanned documents, EDI, e-invoicing (PEPPOL, Sovos, Digiteal, SAP DRC)

#### Inbound: Supplier Portal → Alevate AP (Direct)
- **Endpoint**: `/api/supplier-portal/invoices`
- **Security**: Supplier authentication via portal credentials
- **Payload**: Supplier-entered invoice data, attached documents
- **Note**: Bypasses Capture entirely - no OCR required as data is entered directly

#### Outbound: Alevate AP → ERP Connectors
- **Protocol**: Event-driven via message bus (Azure Service Bus)
- **Connectors**:
  - OpenAPI Connector (generic REST APIs)
  - S4C Connector (SAP S/4HANA Cloud)
  - SAP On-Prem Connector (SAP ECC)
  - Microsoft Dynamics 365 Business Central Connector

#### Inbound: ERP → Alevate AP (Payment Sync)
- **Pattern**: Polling or webhook from ERP connectors
- **Event**: `invoice.payment_status_updated`
- **Action**: Update invoice status to "Paid"

### Master Data Import
Master data is imported from customer ERP via the same connector microservices:
- GL Accounts / Chart of Accounts
- Cost Centers
- Profit Centers
- Vendors/Suppliers
- Tax Codes
- Payment Terms
- Payment Methods
- Company Codes
- Currencies

## Invoice Processing Workflow

```
┌─────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌────────┐
│ Capture │──▶│ Validate │──▶│  Match   │──▶│  Route   │──▶│ Approve  │──▶│  Post  │
└─────────┘   └──────────┘   └──────────┘   └──────────┘   └──────────┘   └────────┘
                   │              │              │              │              │
                   ▼              ▼              ▼              ▼              ▼
              Exception      Exception      Exception      Rejected       Posted
              Handling       Handling       Queue          Queue          to ERP
                                                                              │
                                                                              ▼
                                                                         Payment
                                                                          Sync
```

### Processing Stages
1. **Invoice Creation**: New invoice record created from Capture data with attachment
2. **Validation**: Business rules validate header/line data against master data
3. **Matching**: 3-way match (Invoice ↔ PO ↔ GRN) with tolerance handling
4. **Coding**: Auto-coding based on rules, vendor defaults, historical patterns
5. **Exception Handling**: Route mismatches/issues to exception handlers
6. **Approval Workflow**: Multi-level approval based on amount thresholds, vendor, category
7. **ERP Posting**: Post approved invoice via appropriate connector
8. **Payment Sync**: Update status when payment confirmed in ERP

## Technology Stack

### Current Stack (Replit Development/Prototyping)
- **Frontend**: React 18 with TypeScript (prototyping UI/UX)
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack React Query
- **UI Components**: shadcn/ui on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens
- **Backend**: Node.js with Express (TypeScript, ESM)
- **Database**: PostgreSQL (Neon serverless) for prototyping
- **ORM**: Drizzle ORM

### Target Stack (Azure Production - MEAN Stack)
- **M - MongoDB**: Primary database (Azure Cosmos DB with MongoDB API or MongoDB Atlas)
- **E - Express.js**: Backend API framework
- **A - Angular**: Frontend framework (migration from React prototype)
- **N - Node.js**: Server runtime

### Azure Infrastructure
- **Database**: MongoDB (Azure Cosmos DB or MongoDB Atlas)
- **Message Bus**: Azure Service Bus for event-driven microservices
- **API Gateway**: Azure API Management
- **Storage**: Azure Blob Storage for attachments/documents
- **Secrets**: Azure Key Vault
- **Container Orchestration**: Azure Kubernetes Service (AKS) or Azure Container Apps
- **CI/CD**: Azure DevOps or GitHub Actions

### Development to Production Migration Path
| Component | Replit (Dev) | Azure (Prod) |
|-----------|--------------|--------------|
| Frontend | React | Angular |
| Backend | Express/Node | Express/Node |
| Database | PostgreSQL | MongoDB |
| DB Driver | Drizzle ORM | Native MongoDB Driver |
| Storage | Replit Object Storage | Azure Blob |
| Auth | Session-based | Azure AD / JWT |

### Migration Strategy
The React prototype in Replit serves as UI/UX validation. The component structure, styling (Tailwind), and business logic can be adapted to Angular. Backend Express routes and service layer remain consistent. Data models will be converted from Drizzle/PostgreSQL schemas to Native MongoDB Driver collections with TypeScript interfaces for type safety.

## Data Model

### Core Entities
- **invoice_headers**: Main invoice record with workflow state
- **invoice_lines**: Line items with coding information
- **invoice_status_history**: Audit trail of status changes
- **invoice_events**: Domain events for integration
- **attachments**: Document references to blob storage

### Master Data Entities
- **gl_accounts**: Chart of accounts from ERP
- **cost_centers**: Cost center master data
- **profit_centers**: Profit center master data
- **vendors**: Supplier master data
- **tax_codes**: Tax configuration
- **payment_terms**: Payment term definitions
- **payment_methods**: Payment method options
- **company_codes**: Multi-company support
- **currencies**: Currency master data

### Workflow Entities
- **approval_workflows**: Workflow definitions
- **approval_stages**: Multi-level approval stages
- **business_rules**: Validation and routing rules
- **coding_rules**: Auto-coding rule definitions

## AI/ML Capabilities

### 6 Core AI Agents
1. **Classification Agent**: Document type classification, vendor identification
2. **Matching Agent**: Intelligent 3-way matching with tolerance learning
3. **Coding Agent**: GL/cost center prediction based on historical patterns
4. **Validation Agent**: Anomaly detection, duplicate detection
5. **Approval Agent**: Approval routing optimization
6. **Exception Agent**: Exception resolution recommendations

### Processing Modes
- **Rule-based**: Traditional deterministic processing
- **AI-assisted**: AI suggestions with human confirmation
- **Agentic AI**: Fully autonomous processing with explainability

## Standard Roles

Alevate AP supports 7 standard roles:

| Role | Description | Business Rules Access |
|------|-------------|----------------------|
| AP Specialist | Day-to-day invoice processing, exception handling, resolve discrepancies | View only |
| AP Manager | Team oversight, AP configuration, escalation handling, reporting | Full access (create, edit, delete) |
| Admin | System configuration, integration management, user administration | Full access (create, edit, delete) |
| Approver | Approve invoices within delegation limits, review exceptions | No access (menu hidden) |
| Buyer | Create and manage purchase orders, vendor relationships | No access (menu hidden) |
| Requisitioner | Create purchase requisitions, track order status | No access (menu hidden) |
| MDM Specialist | Manage master data (vendors, GL accounts, cost centers, tax codes) | No access (menu hidden) |

**Note**: Suppliers access the system via the Supplier Portal (direct integration path, bypasses Capture).

## Design System

- **Typography**: IBM Plex Sans (primary), IBM Plex Mono (numbers/codes)
- **Primary Color**: Serrala Red (HSL: 348 84% 45%)
- **Spacing**: Tailwind units 2, 4, 6, 8, 12, 16
- **Animations**: 200ms transitions
- **Theme**: Light/dark mode support with CSS variables

## External Dependencies

### Database
- **PostgreSQL**: Neon serverless (development), Azure PostgreSQL (production)
- **Drizzle ORM**: Type-safe database operations

### UI Libraries
- **Radix UI**: Accessible component primitives
- **Recharts**: Analytics visualizations
- **Lucide React**: Icon library

### Form & Validation
- **React Hook Form**: Form state management
- **Zod**: Schema validation with drizzle-zod integration

## Development Commands

```bash
npm run dev          # Start development server
npm run db:push      # Push schema changes to database
npm run db:studio    # Open Drizzle Studio
```

## Recent Changes

- **Auto-Approval (Phase 5) Refinements (January 2026)**:
  - Removed payment-related actions (system does NOT support payments) - only "Auto-Approve & Post" action available
  - Added optional "Approval Note / Audit Comment" field that writes to Invoice History for audit purposes
  - Default Audit Sampling Rate set to 5% (best practice) instead of 0%
  - Added "Auto-Approval Safety Nets" section to Global Settings > Approval Governance with:
    - Max Daily Auto-Approval Value ($) with progress visualization
    - Max Daily Transaction Count (#) with progress visualization
    - Safety override warning when limits are reached
- **Exception Rule Actions Enhanced (January 2026)**:
  - Renamed "Auto-Reject Invoice" to "Auto-Reject" with standardized UI matching Auto-Accept layout
  - Auto-Reject now uses multiline Textarea with "Vendor Rejection Reason" label and Required badge
  - Added "Request Credit" action with full configuration: Credit Reason (8 options), Amount Type (Full Invoice/Variance/Specific), Response Deadline (3-14 business days), and optional Message to Supplier
  - Request Credit triggers automated email to supplier requesting credit note with response tracking in invoice timeline
- **Data Quality (Phase 1) Gatekeeper Upgrade**: Expanded to 6 enforcement actions (Reject & Return, Block Processing, Flag for Review, Add Warning Note, Trigger Notification, Auto-Correct) and migrated PO & Reference Checks, Vendor & Compliance, and Data Integrity conditions from Exception Rules. Block Processing now includes message field. Multiple actions support AND/OR logic toggle.
- **Exception Rules (Phase 4) Refactored**: Removed migrated conditions (Total Amount Mismatch, UOM Mismatch, Currency Mismatch, Missing PO, PO Invalid, all Vendor & Compliance, Integrity & Fraud). Renamed "PO & Receiving Issues" to "Receiving Issues". Renamed "Integrity & Fraud Flags" to "Cost Objects" with new conditions: Missing GL Account, Missing Cost Center, Missing Profit Center, Missing Project/WBS, Missing Tax Code.
- Added Business Rules access permissions (AP Specialist view-only, AP Manager & Admin full access, others hidden)
- Added column sorting (Priority, Rule Name, Status) and Status filter to Business Rules list view
- Added pagination to invoice tables with configurable page sizes
- Expanded invoice dataset to 30 records for testing
- Implemented status filter tabs with dynamic counts
- Added line item type feature with conditional coding rules
- Separated tax and other charges in invoice creation
