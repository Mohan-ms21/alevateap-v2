# Alevate AP v2.0 - Product Requirements & Technical Specification

**Version:** 2.0  
**Last Updated:** January 2026  
**Target Platform:** Azure App Service (MEAN Stack)

---

## 1. Executive Summary

### 1.1 Product Goal

Alevate AP is an enterprise-grade **Accounts Payable Automation SaaS platform** designed to streamline invoice processing workflows for mid-to-large organizations. The platform provides:

- **Intelligent Invoice Processing**: AI-powered OCR extraction, validation, and matching
- **Multi-ERP Integration**: ERP-agnostic design supporting SAP, Oracle, NetSuite, and Microsoft Dynamics
- **Vendor Management**: Comprehensive supplier lifecycle management with portal integration
- **Business Rules Engine**: 6-phase rule processing system for automated invoice workflows
- **Global Configuration**: Multi-tenant architecture with entity-level scoping

### 1.2 Key Business Outcomes

| Outcome | Description |
|---------|-------------|
| Touchless Processing | Maximize straight-through processing without human intervention |
| Reduced Cycle Time | Accelerate invoice-to-payment cycle |
| Error Reduction | AI-assisted validation and duplicate detection |
| Compliance | Audit trails, approval workflows, and policy enforcement |
| Visibility | Real-time KPIs and analytics dashboards |

---

## 2. Tech Stack Strictness

### 2.1 Required Technologies

| Layer | Technology | Version | Notes |
|-------|------------|---------|-------|
| **Frontend** | Angular | 17+ | Standalone Components, Signals |
| **UI Framework** | Angular Material | 17+ | Or Tailwind CSS with custom components |
| **State Management** | NgRx or Signals | Latest | Prefer Signals for simplicity |
| **Backend** | Node.js | 20+ LTS | Express.js framework |
| **Database** | MongoDB | 7.0+ | Mongoose ODM |
| **Hosting** | Azure App Service | Latest | Linux container recommended |
| **Auth** | Azure AD B2C | Latest | Or Auth0 as alternative |
| **File Storage** | Azure Blob Storage | Latest | For document attachments |

### 2.2 Project Structure (Nx Monorepo)

```
alevate-ap/
├── apps/
│   ├── web/                    # Angular frontend
│   └── api/                    # Express.js backend
├── libs/
│   ├── shared/
│   │   ├── interfaces/         # Shared TypeScript interfaces
│   │   ├── utils/              # Shared utilities
│   │   └── constants/          # Shared constants
│   ├── ui/                     # Reusable UI components
│   └── data-access/            # API service layer
├── tools/                      # Build scripts, generators
├── nx.json
├── package.json
└── tsconfig.base.json
```

### 2.3 Development Standards

- **TypeScript Strict Mode**: Enabled for all projects
- **ESLint + Prettier**: Consistent code formatting
- **Husky**: Pre-commit hooks for linting
- **Jest**: Unit testing framework
- **Cypress**: E2E testing framework
- **OpenAPI 3.0**: API documentation standard

---

## 3. Core Modules

### 3.1 Module Overview

| Module | Route | Description | Priority |
|--------|-------|-------------|----------|
| Dashboard | `/dashboard` | KPI overview, pending tasks, alerts | P0 |
| Invoices | `/invoices` | Invoice queue, processing, details | P0 |
| Suppliers | `/suppliers` | Vendor master data, portal management | P0 |
| Business Rules | `/rules` | 6-phase rule configuration | P0 |
| Global Settings | `/settings/global` | System configuration, policies | P1 |
| ERP Integration | `/settings/erp-integration` | ERP connection management | P1 |
| User Management | `/settings/users` | User administration, roles | P1 |
| Audit Log | `/audit` | System activity log | P2 |
| Reports | `/reports` | Analytics and reporting | P2 |

### 3.2 Business Rules Engine (6-Phase System)

The Business Rules Engine processes invoices through 6 sequential phases:

| Phase | Name | Purpose | Flow Default |
|-------|------|---------|--------------|
| 1 | Data Quality | Validate input data, formats, requirements | Continue (Run All) |
| 2 | Matching | Match invoice to PO/GRN/Contract | Stop (First Match) |
| 3 | Coding & Allocation | Assign GL accounts, cost centers, projects | Continue (Run All) |
| 4 | Exception | Identify variances, create exceptions | Continue (Run All) |
| 5 | Auto-Approval | Approve invoices meeting criteria | Stop (First Match) |
| 6 | Approval Routing | Route to approvers/workflows | Continue (Run All) |

### 3.3 Supplier Management Features

- **Master Data Sync**: Bi-directional sync with ERP systems
- **Portal Management**: Invite, onboard, manage supplier portal access
- **Risk Scoring**: Automated risk assessment based on multiple factors
- **Bank Verification**: Track and validate supplier banking details
- **Multi-Entity Scoping**: Suppliers can span multiple company codes

### 3.4 Global Settings Categories

| Category | Settings |
|----------|----------|
| Company Profile | Logo, name, timezone, fiscal year |
| Financial Policy | Delegation of Authority limits, thresholds |
| Processing Options | Tolerance levels, matching defaults |
| Notifications | Email templates, alert configurations |
| Integrations | ERP connections, API keys |
| Operational KPIs | Portal adoption targets, onboarding thresholds |

---

## 4. Document Ingestion Architecture

### 4.1 Two Ingestion Paths

```
┌─────────────────────────────────────────────────────────────────────┐
│                    DOCUMENT INGESTION PATHS                          │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  PATH 1: Via Alevate Capture (Separate Product)                      │
│  ┌──────────────┐                                                    │
│  │ Email PDFs   │──┐                                                 │
│  ├──────────────┤  │     ┌─────────────────┐     ┌──────────────┐   │
│  │ Scanned Docs │──┼────▶│ Alevate Capture │────▶│  Alevate AP  │   │
│  ├──────────────┤  │     │  (OCR/Extract)  │     │              │   │
│  │ EDI Feeds    │──┤     └─────────────────┘     │              │   │
│  ├──────────────┤  │                             │              │   │
│  │ E-Invoicing  │──┘                             │              │   │
│  │ (PEPPOL,     │                                │              │   │
│  │  Sovos, etc) │                                │              │   │
│  └──────────────┘                                │              │   │
│                                                  │              │   │
│  PATH 2: Direct Integration                      │              │   │
│  ┌──────────────┐                                │              │   │
│  │  Supplier    │────────────────────────────────┤              │   │
│  │   Portal     │  (Direct - No Capture)         └──────────────┘   │
│  └──────────────┘                                                    │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

### 4.2 Supported Sources

- Email attachments (PDF)
- Scanned documents (scan-to-folder)
- EDI (Electronic Data Interchange)
- E-invoicing networks: PEPPOL, Sovos, Digiteal, SAP DRC
- Direct Supplier Portal submissions

---

## 5. User Roles & Permissions

| Role | Description | Business Rules | Settings |
|------|-------------|----------------|----------|
| AP Specialist | Day-to-day processing | View Only | No Access |
| AP Manager | Team oversight, configuration | Full Access | Full Access |
| Admin | System administration | Full Access | Full Access |
| Approver | Invoice approval | No Access | No Access |
| Buyer | PO management | No Access | No Access |
| Requisitioner | Purchase requisitions | No Access | No Access |
| MDM Specialist | Master data management | No Access | Limited |

---

## 6. Non-Functional Requirements

### 6.1 Performance

| Metric | Target |
|--------|--------|
| Page Load Time | < 2 seconds |
| API Response Time | < 500ms (95th percentile) |
| Concurrent Users | 1,000+ |
| Invoice Processing | 10,000+ per hour |

### 6.2 Security

- Azure AD B2C authentication
- Role-based access control (RBAC)
- Data encryption at rest and in transit
- Audit logging for all sensitive operations
- SOC 2 Type II compliance ready

### 6.3 Availability

- 99.9% uptime SLA
- Multi-region deployment capability
- Automatic failover
- Daily automated backups

---

## 7. Important Constraints

### 7.1 Payment Processing

**CRITICAL**: Alevate AP does **NOT** process payments. The system:
- Approves invoices for payment
- Creates payment proposals
- Exports approved invoices to ERP for payment execution
- Tracks payment status from ERP

Payment execution remains in the ERP system (SAP, Oracle, etc.).

### 7.2 ERP as Source of Truth

- **Suppliers**: ERP is the master source for vendor data
- **GL Accounts**: Maintained in ERP, synced to Alevate AP
- **Cost Centers**: Maintained in ERP, synced to Alevate AP
- Edits in Alevate AP are limited; sync controls are prominent

---

## 8. Success Metrics

| KPI | Target |
|-----|--------|
| Touchless Rate | > 70% of invoices |
| Average Processing Time | < 24 hours |
| Exception Rate | < 15% |
| Portal Adoption | > 50% of suppliers |
| User Satisfaction | > 4.0/5.0 rating |
