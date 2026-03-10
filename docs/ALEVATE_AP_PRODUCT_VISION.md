# Alevate AP v2.0 — Product Vision & Business Context

**Version:** 2.0  
**Last Updated:** March 10, 2026  
**Purpose:** Comprehensive product vision document for co-building Agentic AI PRDs with Claude

---

## 1. Product Vision

### 1.1 Vision Statement

Alevate AP is an AI-native accounts payable automation platform that transforms enterprise invoice processing from a manual, rule-heavy back-office function into an intelligent, self-optimizing operation. The platform supports the full spectrum from traditional business-rules-only processing to fully autonomous Agentic AI — enabling organizations to start conservative and progressively increase automation as trust is earned.

The north star is **touchless invoice processing at scale** — invoices flow from receipt to payment without human intervention, with AI agents handling exceptions, optimizing routing, and continuously learning, while humans retain oversight and control through configurable guardrails and a human-in-the-loop escalation model.

### 1.2 Core Design Principles

| Principle | Description |
|-----------|-------------|
| **Progressive Autonomy** | Organizations choose their automation level: Rules Only, AI Assisted, or AI Agents. They can start conservative and dial up autonomy over time. |
| **Human-in-the-Loop** | Even at maximum autonomy, humans remain in control. AI agents escalate uncertain decisions, and safety nets ensure no invoice is processed without appropriate oversight. |
| **Multi-Tenant by Design** | Every configuration — rules, settings, AI thresholds — supports Global, Company Code, and Multi-Entity scoping with inheritance and override. |
| **ERP-Agnostic** | The platform integrates with SAP S/4HANA, SAP ECC, Oracle, Microsoft Dynamics, NetSuite, and any REST-based ERP through a connector fabric. |
| **Auditable Everything** | Every decision — human or AI — is logged with full context, reasoning, confidence scores, and audit trails for SOX and regulatory compliance. |

### 1.3 Target Users

| Persona | Role in Alevate AP |
|---------|-------------------|
| **AP Specialist** | Day-to-day invoice processing, exception resolution, queue management |
| **AP Manager** | Team oversight, rule configuration, escalation handling, KPI monitoring |
| **Controller/CFO** | Financial governance, approval authority, compliance oversight |
| **System Administrator** | Integration management, user administration, system configuration |
| **Approver** | Invoice approval within delegation limits |
| **Buyer / Requisitioner** | Purchase order context, goods receipt confirmation |
| **MDM Specialist** | Master data management (vendors, GL accounts, cost centers) |

---

## 2. Product Architecture

### 2.1 High-Level System Context

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        ALEVATE AP ECOSYSTEM                                  │
│                                                                              │
│  ┌──────────────────────┐                      ┌─────────────────────────┐  │
│  │   ALEVATE CAPTURE    │                      │    SUPPLIER PORTAL      │  │
│  │   (Separate Product) │                      │    (Direct Integration) │  │
│  │                      │                      │                         │  │
│  │  • Email PDFs        │                      │  • Supplier self-       │  │
│  │  • Scanned documents │                      │    service submission   │  │
│  │  • EDI feeds         │                      │  • Structured data      │  │
│  │  • E-Invoicing       │                      │    entry (no OCR)       │  │
│  │    - PEPPOL           │                      │  • Status tracking     │  │
│  │    - Sovos            │                      │  • Document upload     │  │
│  │    - Digiteal         │                      │                         │  │
│  │    - SAP DRC          │                      │                         │  │
│  │                      │                      │                         │  │
│  │  OCR → Extraction →  │                      │  Direct API →          │  │
│  │  Validation → Webhook│                      │  REST Payload          │  │
│  └──────────┬───────────┘                      └───────────┬─────────────┘  │
│             │                                              │                │
│             │          REST Webhook / API                   │                │
│             └──────────────────┬────────────────────────────┘                │
│                                │                                             │
│                    ┌───────────▼───────────────┐                             │
│                    │     INTAKE GATEWAY         │                             │
│                    │  • Receive payloads        │                             │
│                    │  • Persist raw data        │                             │
│                    │  • Store attachments       │                             │
│                    │  • Enqueue events          │                             │
│                    │  • Emit: invoice.received  │                             │
│                    └───────────┬────────────────┘                             │
│                                │                                             │
│                    ┌───────────▼───────────────┐                             │
│                    │  CORE AP PROCESSING        │                             │
│                    │  (6-Phase Pipeline)        │                             │
│                    │                            │                             │
│                    │  Phase 1: Data Quality     │                             │
│                    │  Phase 2: Matching         │                             │
│                    │  Phase 3: Coding & Alloc   │                             │
│                    │  Phase 4: Exception        │                             │
│                    │  Phase 5: Auto-Approval    │                             │
│                    │  Phase 6: Approval Routing │                             │
│                    │                            │                             │
│                    │  + Business Rules Engine   │                             │
│                    │  + AI Agent Orchestrator    │                             │
│                    └───────────┬────────────────┘                             │
│                                │                                             │
│                    ┌───────────▼───────────────┐                             │
│                    │  ERP CONNECTOR FABRIC      │                             │
│                    │                            │                             │
│                    │  • SAP S/4HANA Cloud       │                             │
│                    │  • SAP ECC (On-Prem)       │                             │
│                    │  • Microsoft Dynamics 365  │                             │
│                    │  • Oracle Financials        │                             │
│                    │  • NetSuite                │                             │
│                    │  • OpenAPI (Generic REST)  │                             │
│                    │                            │                             │
│                    │  Posting → Payment Sync    │                             │
│                    └────────────────────────────┘                             │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
```

### 2.2 Bounded Contexts

| Context | Responsibility | Key Events |
|---------|---------------|------------|
| **Intake Gateway** | Receives invoice payloads from Capture or Supplier Portal. Persists raw data and attachments to blob storage. Enqueues processing events. | `invoice.received` |
| **Core AP Processing** | Executes the 6-phase pipeline using the Business Rules Engine and AI Agent Orchestrator. Manages invoice lifecycle and workflow state. | `invoice.validated`, `invoice.matched`, `invoice.coded`, `invoice.exception`, `invoice.approved`, `invoice.posted` |
| **ERP Connector Fabric** | Stateless microservices that subscribe to posting events and translate AP data into ERP-specific formats. Publishes payment sync events back. | `invoice.erp_posted`, `payment.synced`, `payment.cleared` |

### 2.3 Master Data Dependencies

The platform imports and synchronizes critical master data from customer ERPs:

| Master Data | Source | Usage |
|-------------|--------|-------|
| **Vendors / Suppliers** | ERP Vendor Master | Matching, validation, coding defaults |
| **GL Accounts** | ERP Chart of Accounts | Coding & allocation |
| **Cost Centers** | ERP Organizational Structure | Cost allocation, approval routing |
| **Profit Centers** | ERP Organizational Structure | P&L reporting, split allocation |
| **Purchase Orders** | ERP Procurement | 2/3/4-way matching |
| **Goods Receipts** | ERP Warehouse/Logistics | 3/4-way matching confirmation |
| **Tax Codes** | ERP Tax Configuration | Tax calculation and compliance |
| **Company Codes** | ERP Organizational Structure | Multi-tenancy scoping |
| **Contracts** | ERP Contract Management | Contract compliance matching |

---

## 3. Integration Touchpoints

### 3.1 Alevate Capture Integration

Alevate Capture is a **separate product** that handles document ingestion and OCR/IDP extraction. It is not part of Alevate AP — it sits upstream.

| Aspect | Detail |
|--------|--------|
| **Connection Method** | REST Webhook (Capture pushes to AP) |
| **Payload** | Extracted invoice fields, confidence scores per field, original document reference |
| **Document Sources** | Email PDFs, scanned documents, EDI feeds, e-invoicing (PEPPOL, Sovos, Digiteal, SAP DRC) |
| **Handoff** | Capture completes OCR/extraction, validates basic structure, then sends digital invoice record to AP's Intake Gateway |
| **AP's Role** | AP does not perform OCR — it receives structured data and processes it through the 6-phase pipeline |

**Key Design Decision:** Alevate AP is OCR-agnostic. It receives pre-extracted data regardless of how extraction happened. This decoupling allows customers to use Alevate Capture or third-party OCR/IDP solutions.

### 3.2 Supplier Portal Integration

The Supplier Portal allows vendors to submit invoices directly, bypassing OCR entirely.

| Aspect | Detail |
|--------|--------|
| **Connection Method** | Direct REST API (Portal pushes structured data to AP) |
| **Payload** | Complete invoice data entered by the supplier (no OCR needed) |
| **Advantages** | Higher data quality (supplier-entered), no extraction errors, lower processing cost |
| **AP's Role** | Receives clean, structured data and processes through the same 6-phase pipeline |
| **KPI Impact** | Portal adoption rate is a tracked KPI — higher portal usage = lower processing cost |

### 3.3 ERP Connector Fabric

The ERP Connector Fabric is a set of stateless microservices that handle bidirectional communication between Alevate AP and customer ERPs.

| Connector | ERP System | Capabilities |
|-----------|-----------|--------------|
| **S4C Connector** | SAP S/4HANA Cloud | Posting, payment sync, master data import via SAP APIs |
| **SAP On-Prem Connector** | SAP ECC | Posting via RFC/BAPI, IDocs for master data |
| **Dynamics 365 Connector** | Microsoft Dynamics 365 Business Central | REST API integration for posting and payment sync |
| **Oracle Connector** | Oracle Financials | Integration via Oracle REST APIs |
| **NetSuite Connector** | NetSuite | SuiteTalk / REST API integration |
| **OpenAPI Connector** | Generic REST APIs | Configurable connector for any REST-based ERP |

**Data Flow:**

```
Alevate AP                          ERP Systems
───────────                         ───────────
                    ──── Posting ──────►
invoice.approved →  │                    │  → Create AP Document
                    │  ERP Connector    │  → Post to GL
                    │    Fabric         │  → Update Payment Block
                    ◄── Payment Sync ───│
payment.synced   ←  │                    │  ← Payment Run Status
payment.cleared  ←                       ← Bank Clearing Confirmation
```

**Inbound from ERP (Master Data Import):**
- Vendor Master records
- GL Account chart
- Cost Center hierarchy
- Purchase Orders and line items
- Goods Receipt confirmations
- Tax code configuration
- Fiscal period calendars
- Company code definitions

**Outbound to ERP (Posting):**
- AP document creation (header + lines)
- GL account assignments
- Tax calculations
- Cost allocations
- Approval status
- Document attachments

### 3.4 Message Bus Architecture

All integration events flow through Azure Service Bus for asynchronous, reliable processing.

| Event | Producer | Consumer | Purpose |
|-------|----------|----------|---------|
| `invoice.received` | Intake Gateway | Core AP Processing | New invoice ready for pipeline |
| `invoice.validated` | Phase 1 | Phase 2 | Data quality checks passed |
| `invoice.matched` | Phase 2 | Phase 3 | Matching complete, variances calculated |
| `invoice.coded` | Phase 3 | Phase 4 | GL/cost coding applied |
| `invoice.exception` | Phase 4 | Exception Queue / Agent Cockpit | Exception requires resolution |
| `invoice.auto_approved` | Phase 5 | ERP Connector | Auto-approved, ready for posting |
| `invoice.routed` | Phase 6 | Approval Workflow | Sent to approver(s) |
| `invoice.approved` | Approval Engine | ERP Connector | Human-approved, ready for posting |
| `invoice.posted` | ERP Connector | Payment Tracker | Successfully posted to ERP |
| `payment.synced` | ERP Connector | Invoice Lifecycle | Payment status updated |
| `agent.decision` | AI Agent | Audit Trail | AI made an autonomous decision |
| `agent.escalation` | AI Agent | Exception Queue | AI needs human guidance |

---

## 4. The 6-Phase Invoice Processing Pipeline

### 4.1 Pipeline Overview

Every invoice flows through six sequential phases, each governed by configurable business rules. The pipeline is the same regardless of processing mode (Rules Only, AI Assisted, or AI Agents) — the mode determines *how* decisions are made within each phase, not the pipeline structure.

```
INVOICE RECEIVED
       │
       ▼
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Phase 1    │     │   Phase 2    │     │   Phase 3    │
│ Data Quality │────▶│  Matching    │────▶│  Coding &    │
│              │     │              │     │  Allocation  │
│ Validate     │     │ Match &      │     │  Enrich      │
│ Input        │     │ Calculate    │     │  Data        │
└──────────────┘     └──────────────┘     └──────────────┘
                                                │
                                                ▼
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Phase 6    │     │   Phase 5    │     │   Phase 4    │
│  Approval    │◀────│    Auto-     │◀────│  Exception   │
│  Routing     │     │  Approval    │     │  (Variance   │
│              │     │              │     │  & Controls) │
│  Route       │     │  Approve     │     │  Validate    │
│              │     │              │     │  Output      │
└──────┬───────┘     └──────┬───────┘     └──────────────┘
       │                    │
       ▼                    ▼
  ┌──────────┐        ┌──────────┐
  │ Human    │        │ ERP      │
  │ Approval │───────▶│ Posting  │───▶ Payment Sync
  └──────────┘        └──────────┘
```

### 4.2 Phase Details

#### Phase 1: Data Quality (Validate Input)

**Purpose:** Validate logic, formats, and conditional requirements before processing continues.

| Aspect | Detail |
|--------|--------|
| **Default Flow** | Continue (Run All) — all validation rules execute |
| **Rule Types** | Conditional field validation, format checks, duplicate detection, master data verification |
| **Output** | Pass (continue to Phase 2) or Fail (block with validation errors) |
| **AI Behavior** | In AI Agents mode, AI can auto-correct minor data quality issues (e.g., fix formatting, map supplier names) |

**Example Rules:**
- Credit Note requires Credit Reason field
- Invoice date cannot be more than 90 days in the past
- Supplier must exist in vendor master
- Currency code must be in allowed list
- Duplicate invoice number detection (same supplier + invoice# + amount)

#### Phase 2: Matching (Match & Calculate)

**Purpose:** Match invoices to Purchase Orders, Goods Receipts, and/or Contracts. Inherit PO data into the invoice. Calculate variance.

| Aspect | Detail |
|--------|--------|
| **Default Flow** | Stop (First Match) — first successful match applies |
| **Matching Models** | 2-Way (Invoice ↔ PO), 3-Way (+ Goods Receipt), 4-Way (+ Inspection), Contract Compliance |
| **Output** | Match result with variance calculations, inherited PO line data |
| **AI Behavior** | In AI Agents mode, AI can attempt fuzzy matching when exact matches fail, and suggest PO line mappings |

**Matching Model Selection:**
- **2-Way Match:** Service invoices (consulting, SaaS, professional services) — no physical receipt
- **3-Way Match:** Material/goods invoices — receipt confirmation required
- **4-Way Match:** Quality-controlled items — inspection report required
- **Contract Compliance:** Ongoing service agreements — validates against contract terms and pricing

#### Phase 3: Coding & Allocation (Enrich Data)

**Purpose:** Auto-assign GL Accounts, Cost Centers, Profit Centers, Project codes, and Tax codes. Supports split allocation across multiple cost objects.

| Aspect | Detail |
|--------|--------|
| **Default Flow** | Continue (Run All) — multiple coding rules can apply |
| **Allocation Modes** | Full Assignment (single code set) or Split Allocation (percentage/amount/quantity-based splits) |
| **Apply To** | Non-PO Invoices (most common), PO Invoices (override PO-inherited data), All Invoices |
| **AI Behavior** | In AI Agents mode, AI predicts GL accounts and cost centers based on historical patterns and invoice content |

#### Phase 4: Exception / Variance & Controls (Validate Output)

**Purpose:** Detect runtime discrepancies from Matching and Coding. Create exceptions for human or AI resolution.

| Aspect | Detail |
|--------|--------|
| **Default Flow** | Continue (Run All) — all exception checks execute to capture every discrepancy |
| **Exception Types** | Matching Discrepancy, Receiving Issue, Cost Object, Workflow |
| **Threshold Types** | Percentage, Amount, or Both |
| **Output** | Exceptions routed to the Exception Queue / Agent Cockpit for resolution |
| **AI Behavior** | In AI Agents mode, AI attempts auto-resolution of known exception patterns before escalating |

**Key distinction:** Static validation (missing PO, supplier not found) lives in Phase 1. Phase 4 handles **runtime discrepancies** that emerge after matching and coding — price variances, missing goods receipts, incomplete cost objects.

#### Phase 5: Auto-Approval (Approve)

**Purpose:** Automatically approve invoices meeting defined criteria without human intervention. This is the primary driver of "touchless processing."

| Aspect | Detail |
|--------|--------|
| **Default Flow** | Stop (First Match) — first qualifying rule applies |
| **Safety Boundary** | Operates within system-wide safety nets (daily value limits, daily count limits, circuit breaker) |
| **Per-Rule Guardrails** | Safety Cap (max amount), Daily Value Limit, Daily Count Limit |
| **Audit Sampling** | Configurable % of qualifying invoices randomly routed for manual review instead of auto-approval |
| **Output** | Auto-approved invoices bypass Phase 6 and go directly to ERP posting |
| **AI Behavior** | In AI Agents mode, AI can dynamically adjust approval confidence based on invoice risk profile |

**System-Wide Safety Nets (from Global Settings):**
- Max Daily Auto-Approval Value (default: $25,000)
- Max Daily Transaction Count (default: 50)
- Fallback Assignee when limits reached
- Circuit breaker with email alerts to AP Managers

#### Phase 6: Approval Routing (Route)

**Purpose:** Route invoices that were not auto-approved to specific approvers or approval workflows.

| Aspect | Detail |
|--------|--------|
| **Default Flow** | Continue (Run All) — multiple routing rules can apply |
| **Approval Strategies** | Custom Workflow (manual steps) or Apply Financial Policy / Delegation of Authority (DoA tiers from Global Settings) |
| **Routing Types** | Sequential, Parallel, Line-Item Split (split by cost center/project for parallel approval, then merge) |
| **Output** | Invoice appears in approver's queue with full context and approval actions |
| **AI Behavior** | In AI Agents mode, AI optimizes routing based on approver availability, historical approval patterns, and workload balancing |

---

## 5. Business Rules Engine

### 5.1 Architecture

The Business Rules Engine is the backbone of the processing pipeline. Every phase executes its rules in priority order (1-100, lower = first). Rules are composed of:

| Component | Description |
|-----------|-------------|
| **Conditions (IF)** | Logical expressions evaluated against invoice data. Support AND/OR grouping, nested conditions, and field comparisons. |
| **Actions (THEN)** | Operations performed when conditions match — set fields, create exceptions, assign codes, route for approval. |
| **Flow Control** | Determines behavior after a rule matches: Continue (evaluate next rule) or Stop Processing (skip remaining rules in phase). |
| **Scope** | Where the rule applies: Global, specific Company Code, or Multi-Entity (select multiple company codes). |
| **Processing Mode** | How decisions are made: Rule-based (deterministic), AI-assisted (AI suggests, human confirms), Agentic AI (autonomous within guardrails). |

### 5.2 Scope & Multi-Tenancy

Rules support a three-tier scoping model:

```
Global (Default)
  ├── Company Code 1000 - US Operations
  ├── Company Code 2000 - Europe Operations
  ├── Company Code 3000 - APAC Operations
  └── Company Code 4000 - Latin America
```

| Scope | Behavior |
|-------|----------|
| **Global** | Applies to all company codes. Baseline rules. |
| **Company Code** | Applies only to a specific entity. Overrides or supplements Global rules. |
| **Multi-Entity** | Applies to a selected subset of company codes (e.g., all European entities). |

**Inheritance:** Company Code rules inherit Global rules and can override specific behaviors. The system evaluates Global rules first, then entity-specific rules.

### 5.3 Flow Control

Each rule defines what happens after it matches:

| Flow Control | Behavior | Default For |
|--------------|----------|-------------|
| **Continue (Run All)** | Evaluate next rule in sequence | Data Quality, Coding, Exception, Approval Routing |
| **Stop Processing (First Match)** | Skip remaining rules in this phase | Matching, Auto-Approval |

### 5.4 System Safety Nets

Pre-configured rules that always execute last within their phase. They cannot be modified or deleted by users.

| Safety Net | Phase | Behavior |
|------------|-------|----------|
| Required Field Check | 1 | Ensure critical fields are populated |
| Default Exception Handler | 4 | Catch unhandled exceptions |
| Fallback Approval Route | 6 | Route to AP Manager if no rule matches |
| Audit Trail Logger | All | Log all rule execution for compliance |

### 5.5 Available Rule Specs

Detailed specifications exist for each rule type:
- **Data Quality Rules** — `DATA_QUALITY_RULE_BUILDER_SPEC.md`
- **Matching Rules** — `MATCHING_RULE_SPEC.md`
- **Coding & Allocation Rules** — `CODING_ALLOCATION_RULE_SPEC.md`
- **Variance & Controls (Exception) Rules** — `VARIANCE_CONTROLS_RULE_SPEC.md`
- **Auto-Approval Rules** — `AUTO_APPROVAL_RULE_SPEC.md`
- **Approval Routing Rules** — `APPROVAL_ROUTING_RULE_SPEC.md`

---

## 6. The Three Processing Modes

### 6.1 Mode Overview

Alevate AP supports three processing modes, configurable at the Global Settings level and overridable per Company Code. The mode determines how decisions are made within the 6-phase pipeline — the pipeline structure remains the same.

| Mode | Decision Maker | Human Involvement | UI Label | Best For |
|------|---------------|-------------------|----------|----------|
| **Rules Only** | Business rules (deterministic) | Manual exception resolution, all approvals | Rules Only | Compliance-critical environments, initial deployment, pilot phase |
| **AI Assisted** | AI suggests + human confirms | Human reviews AI suggestions, approves actions | AI Assisted (Beta) | Standard deployment — balance of automation and oversight |
| **AI Agents** | AI decides autonomously | Exceptions escalated to humans, guardrails enforced | AI Agents (Beta) | High-volume AP teams seeking maximum automation |

**Note:** AI Assisted and AI Agents modes display a "Beta" badge in the UI to indicate these are preview capabilities still under active development.

### 6.2 Rules Only Mode

**The traditional approach.** All processing is governed by deterministic business rules. No AI involvement.

| Feature | Behavior |
|---------|----------|
| Data extraction | Manual / from Capture only |
| Matching | Rule-based exact matching |
| Coding | Rule-based assignment |
| Exception resolution | Manual (AP Specialist resolves in queue) |
| Approval routing | Rule-based (DoA tiers or custom workflows) |
| Confidence threshold | N/A |

**When to use:** Organizations with strict compliance requirements, those in pilot phase, or environments where every decision must be explicitly rule-governed and auditable.

### 6.3 AI Assisted Mode

**The guided approach.** AI analyzes invoices and provides suggestions. Humans review, approve, or override.

| Feature | Behavior |
|---------|----------|
| Data extraction | AI suggests field values with confidence scores |
| Matching | AI suggests PO matches when exact match fails |
| Coding | AI recommends GL accounts based on historical patterns |
| Exception resolution | AI provides suggested resolutions with explanations |
| Approval routing | Rule-based (same as Rules Only) |
| Confidence threshold | N/A (all suggestions require human confirmation) |

**Learning loop:** Every time a human confirms or overrides an AI suggestion, the system learns. Over time, AI suggestions become more accurate, building the foundation for transitioning to AI Agents mode.

### 6.4 AI Agents Mode (Agentic AI)

**The autonomous approach.** AI agents make decisions within configurable guardrails. Uncertain cases are escalated to humans. The system self-optimizes over time.

| Feature | Behavior |
|---------|----------|
| Data extraction | Auto-applied (AI extracts and populates fields) |
| Matching | AI performs fuzzy matching, auto-resolves near-matches |
| Coding | AI predicts and assigns GL/cost codes from learned patterns |
| Exception resolution | AI attempts auto-fix before escalating to humans |
| Approval routing | AI-optimized (considers approver workload, availability, patterns) |
| Confidence threshold | Configurable (50-99%, default 85%) |

**Guardrails:**
- Maximum decision amount per transaction
- Required confidence level (below threshold = escalate to human)
- Excluded categories / suppliers (never auto-process)
- Audit sampling rate (random invoices routed for human review)
- System-wide circuit breakers (daily value and count limits)

---

## 7. Agentic AI Vision

### 7.1 The Six AI Agents

Alevate AP's Agentic AI layer is composed of six specialized AI agents, each aligned to one or more phases of the processing pipeline:

| Agent | Pipeline Phase(s) | Responsibility |
|-------|-------------------|----------------|
| **Classification Agent** | Pre-Phase 1 | Classifies incoming documents (standard invoice, credit note, downpayment, recurring). Identifies document type, language, and structure. |
| **Matching Agent** | Phase 2 | Performs intelligent PO matching beyond exact matches — fuzzy matching on descriptions, amounts, quantities. Handles partial deliveries and multi-PO invoices. |
| **Coding Agent** | Phase 3 | Predicts GL accounts, cost centers, and tax codes based on historical coding patterns, invoice content analysis, and organizational context. |
| **Validation Agent** | Phase 1, Phase 4 | Identifies data quality issues and runtime discrepancies. In auto-fix mode, corrects known issues (formatting, missing data) before escalating. |
| **Approval Optimizer** | Phase 5, Phase 6 | Optimizes approval routing based on approver workload, availability, approval history, and risk assessment. Suggests auto-approval threshold adjustments. |
| **Exception Resolution Agent** | Phase 4 (Exception Queue) | Analyzes exception patterns, suggests resolutions, and in Agentic mode, auto-resolves known exception types. Groups similar exceptions into clusters for batch resolution. |

### 7.2 Agent Confidence Model

Every AI agent decision includes a confidence score:

```
Confidence Score
       │
  99%  ┤  ─── Auto-apply (no human review needed)
       │
  85%  ┤  ─── Confidence Threshold (configurable)
       │       Above: Auto-apply
       │       Below: Escalate to human
  70%  ┤
       │  ─── Suggestion zone (AI suggests, human confirms)
  50%  ┤
       │  ─── Low confidence (flagged for manual processing)
   0%  ┤
```

**Threshold behavior:**
- **Above threshold:** Agent acts autonomously. Decision is applied and logged.
- **Below threshold:** Agent escalates to human. Decision appears as a suggestion in the Agent Cockpit or exception queue.
- **Audit sampling:** Even above-threshold decisions are randomly sampled for human review (configurable rate, default 5%).

### 7.3 Agent Memory & Learning

Each AI agent maintains a learning model that improves over time:

| Concept | Description |
|---------|-------------|
| **Pattern Memory** | Stores learned patterns from historical decisions. E.g., "Invoices from Vendor X for 'Cloud Services' are always coded to GL 54100." |
| **Resolution Memory** | Remembers how exceptions were resolved in the past. When a similar exception occurs, the agent can auto-apply the same resolution. |
| **Feedback Loop** | Every human confirmation, override, or correction feeds back into the agent's model. Overrides reduce confidence for similar future decisions. |
| **Tenant Isolation** | Agent memory is scoped per tenant (company). One customer's patterns do not leak into another's model. |

**User interactions with Agent Memory (Agentic Business Language):**
- **"Update Agent Memory"** — User confirms an AI decision, reinforcing the pattern permanently
- **"Train Agent"** — User corrects an AI decision, teaching the agent a new pattern
- **"One-time Resolution"** — User resolves an exception without updating agent memory (ad-hoc fix)

### 7.4 The Agent Cockpit (Human-in-the-Loop UI)

The Agent Cockpit is the primary interface for humans overseeing AI agents. It uses a "Cluster-First" design — a high-density control room interface where exceptions are grouped by similarity for efficient batch resolution.

#### Design Philosophy

| Principle | Implementation |
|-----------|---------------|
| **Cluster-First** | Exceptions are grouped by root cause or pattern (e.g., "Price Variance > 5% for IT suppliers"). Resolving a cluster resolves all exceptions in it at once. |
| **Focus Stack** | Individual exceptions that don't fit clusters appear in a prioritized focus stack, sorted by urgency and business impact. |
| **Agentic Business Language** | The UI uses terminology that frames human-AI collaboration: "Needs Guidance" (exception awaiting human input), "Pattern Resolutions" (cluster of similar issues), "Agent Unblocked" (exception resolved and agent can proceed). |
| **Progressive Disclosure** | Overview first (cluster cards with counts and suggested actions), then drill into individual exceptions within a cluster. |

#### Agent Cockpit Layout

```
┌────────────────────────────────────────────────────────────────────┐
│  AGENT COCKPIT — Exception Resolution                              │
│  ┌─────────────────────────┬──────────────────────────────────────┐│
│  │                         │                                      ││
│  │    Focus Stack (60%)    │       Smart Clusters (40%)           ││
│  │                         │                                      ││
│  │  Individual exceptions  │  ┌────────────────────────────────┐ ││
│  │  prioritized by:        │  │ Cluster: Price Variance > 5%   │ ││
│  │  • Urgency              │  │ 12 exceptions • Suggested:     │ ││
│  │  • Business impact      │  │ "Accept with adjustment"       │ ││
│  │  • Agent confidence     │  │ [Resolve All] [Review]         │ ││
│  │                         │  └────────────────────────────────┘ ││
│  │  Each card shows:       │  ┌────────────────────────────────┐ ││
│  │  • Invoice details      │  │ Cluster: Missing GR for APAC   │ ││
│  │  • Exception type       │  │ 8 exceptions • Suggested:      │ ││
│  │  • AI suggestion        │  │ "Request GR from warehouse"    │ ││
│  │  • Confidence score     │  │ [Resolve All] [Review]         │ ││
│  │  • Resolution actions   │  └────────────────────────────────┘ ││
│  │                         │                                      ││
│  └─────────────────────────┴──────────────────────────────────────┘│
└────────────────────────────────────────────────────────────────────┘
```

#### Resolution Actions

| Action | Effect | Agent Memory Impact |
|--------|--------|-------------------|
| **Accept AI Suggestion** | Apply the agent's recommended resolution | Reinforces the pattern (increases future confidence) |
| **Override with Correction** | Apply a different resolution | Trains the agent with the correct pattern |
| **One-time Resolution** | Apply fix without training | No impact on agent memory |
| **Escalate** | Route to a specific person or team | Logged as an escalation pattern |
| **Block / Reject** | Stop processing this invoice | Logged as a rejection pattern |

### 7.5 Progressive Autonomy Roadmap

The product is designed so customers can progressively increase automation:

```
Phase 1: RULES ONLY (Month 1-3)
├── All business rules configured manually
├── All exceptions resolved by humans
├── AI observes and learns silently (shadow mode)
└── Baseline metrics established

Phase 2: AI ASSISTED (Month 3-6)
├── AI provides suggestions for coding, matching, exceptions
├── Humans review and confirm/override all suggestions
├── Feedback loop actively training agent models
└── Confidence scores begin to stabilize

Phase 3: AI AGENTS — Conservative (Month 6-9)
├── High confidence threshold (90%+)
├── AI auto-resolves well-known patterns only
├── High audit sampling rate (15-25%)
├── Low daily auto-approval limits
└── All escalations go to AP Manager

Phase 4: AI AGENTS — Optimized (Month 9+)
├── Confidence threshold lowered (80-85%)
├── AI handles majority of exceptions autonomously
├── Audit sampling reduced (3-5%)
├── Higher auto-approval limits
├── Agents self-optimize routing and coding
└── Humans focus on novel exceptions and strategic decisions
```

---

## 8. Global Settings & Configuration

### 8.1 Configuration Hierarchy

```
Global Settings (System-wide defaults)
    │
    ├── AI Processing Mode (Rules Only / AI Assisted / AI Agents)
    ├── Confidence Threshold (50-99%, only for AI Agents mode)
    ├── Base Currency, Timezone, Date Format
    ├── Fiscal Period Calendar
    ├── Posting & Tax Controls
    ├── Approval Governance (DoA Tiers, Safety Nets)
    ├── Operational KPIs & Targets
    │
    └── Per-Company-Code Overrides
        ├── Company Code 1000: USD, ET timezone, Jan-Dec fiscal year
        ├── Company Code 2000: EUR, CET timezone, custom DoA tiers
        └── Company Code 3000: JPY, JST timezone, override AI threshold
```

### 8.2 Approval Governance

**Delegation of Authority (DoA) Tiers:**

| Tier | Amount Range | Approval Chain |
|------|-------------|----------------|
| Tier 1 | $0 — $10,000 | AP Manager |
| Tier 2 | $10,001 — $50,000 | AP Manager → Controller (Require All) |
| Tier 3 | $50,001 — $100M | Controller → CFO (Require All) |

**Safety Controls:**
- Self-Approval Block: Prevents approvers from approving their own invoices
- Approval Timeout: Auto-escalate after configurable days
- Circuit Breaker: Trip when daily auto-approval limits exceeded
- Restart Policy: Re-trigger approval when invoice amount or vendor changes post-approval

### 8.3 Configuration Scenarios

**Conservative Setup (Maximum Oversight):**
```
AI Processing Mode:       Rules Only
Closed Period Action:     Block / Error
DoA Tiers:                Low thresholds, Require All = Yes
Self-Approval Block:      Enabled
Auto-Approval Safety:     Low limits ($5,000 / 10 invoices)
```

**Aggressive Automation Setup:**
```
AI Processing Mode:       AI Agents
Confidence Threshold:     70%
Closed Period Action:     Auto-Move
DoA Tiers:                Higher thresholds
Self-Approval Block:      Enabled
Auto-Approval Safety:     Higher limits ($100,000 / 200 invoices)
```

---

## 9. Key Performance Indicators

### 9.1 Touchless Processing Rate

The north star metric. Percentage of invoices that flow from receipt to posting without human intervention.

| Maturity Level | Touchless Rate | Processing Mode |
|----------------|---------------|-----------------|
| Manual | 0-10% | Rules Only (minimal rules) |
| Automated | 20-40% | Rules Only (well-configured) |
| AI-Assisted | 40-60% | AI Assisted |
| Agentic | 60-85% | AI Agents (conservative) |
| Optimized | 85-95%+ | AI Agents (fully trained) |

### 9.2 Other Key Metrics

| KPI | Description | Target Range |
|-----|-------------|--------------|
| Average Processing Time | Hours from receipt to posting | < 24 hours |
| Exception Rate | % of invoices generating exceptions | < 15% |
| First-Pass Match Rate | % of invoices matched on first attempt | > 85% |
| Auto-Approval Rate | % of invoices auto-approved (Phase 5) | > 50% |
| Cost Per Invoice | Total processing cost per invoice | < $5.00 |
| Supplier Portal Adoption | % of invoices submitted via portal | > 40% |
| Agent Accuracy | % of AI decisions confirmed by humans | > 95% |

---

## 10. Technology Stack

### 10.1 Production Architecture

| Layer | Technology |
|-------|-----------|
| **Frontend** | Angular (production), React (prototyping) |
| **Backend** | Node.js with Express.js |
| **Database** | MongoDB (Azure Cosmos DB or MongoDB Atlas) |
| **Message Bus** | Azure Service Bus |
| **Storage** | Azure Blob Storage (documents and attachments) |
| **Container Orchestration** | Azure Kubernetes Service (AKS) or Azure Container Apps |
| **API Gateway** | Azure API Management |
| **Identity** | Azure Active Directory |
| **Secrets** | Azure Key Vault |
| **CI/CD** | Azure DevOps / GitHub Actions |

### 10.2 Development / Prototyping Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React + Vite + TypeScript |
| **UI Framework** | shadcn/ui + Tailwind CSS + Radix UI |
| **Backend** | Node.js + Express.js |
| **Database** | PostgreSQL (Neon serverless) |
| **ORM** | Drizzle ORM |
| **State Management** | TanStack Query (React Query v5) |

---

## 11. Application Navigation & Page Structure

### 11.1 Sidebar Navigation

The application uses a collapsible sidebar organized into three distinct sections:

**Section 1 — Core Operations:**
| Item | Icon | Notes |
|------|------|-------|
| Dashboard | LayoutDashboard | Coming Soon badge |
| Invoices | FileText | |
| Approvals | CheckSquare | Shows count badge (e.g., "7") |
| Resolution Center | AlertTriangle | |
| AI Insights | Sparkles | Coming Soon badge |
| Analytics | BarChart3 | |

**Section 2 — Master Data:**
| Item | Icon | Notes |
|------|------|-------|
| Suppliers | Package | Vendor Master page |
| Purchase Orders | ShoppingCart | PO listing and detail pages |
| Master Data | Database | Landing page for all reference data categories |

**Section 3 — Setup & Configuration:**
| Item | Icon | Notes |
|------|------|-------|
| Business Rules | Scale | 6-phase rule builder |
| Digital Workforce | Cpu | Purple-gradient **Beta** badge |
| Settings | Settings | System configuration hub |

### 11.2 Entity Management

Entities represent organizational units (company codes, legal entities, subsidiaries, business units) synced from connected ERP systems. The Entity Management interface is simplified and read-only:

| Column | Description |
|--------|-------------|
| Entity Code | Primary identifier (e.g., "1000", "2000") |
| Entity Name | Descriptive name (e.g., "US Operations") |
| ERP | Source ERP system badge (SAP, Oracle, NetSuite, D365, Infor, Odoo) |
| Country | Operating country |
| Currency | Base currency code |
| Type | Entity type pill (Company Code, Legal Entity, Subsidiary, Business Unit) |
| Status | Active or Inactive badge |
| Tax ID | Tax registration number |

Key design decisions:
- **No `source` or `isMultiERP` fields** — the interface is simplified to show only essential entity attributes
- **Read-only** — entities are synced from ERP; users cannot create or edit them directly
- **Click-to-detail** — clicking a row opens a slide-out panel with full entity details and links to related invoices/suppliers
- **Filters** — search by code/name, filter by ERP system and status
- **Sync indicator** — shows last sync timestamp with freshness indicator (green dot = fresh, amber = stale)

### 11.3 Master Data Landing Page

The Master Data landing page is a redesigned card-based interface organized into four sections:

| Section | Categories | Description |
|---------|-----------|-------------|
| **Organization** | Entities | Legal entities and company codes defining AP processing scope |
| **Coding Dimensions** | GL Accounts, Cost Centers, Profit Centers, Internal Orders, WBS Elements | Account assignment objects used when coding invoice lines |
| **Tax & Compliance** | Tax Codes | Tax codes and withholding rules for invoice validation |
| **Payment Reference** | Currencies, Payment Methods, Payment Terms | Payment configuration for invoice validation and supplier setup |

Each entity card displays:
- **Icon and title** with status pill (Active, Stale, Errors, No Data)
- **Record count** and last sync time
- **Sync deltas** — shows "+N added", "~N updated", "−N removed" from the last sync cycle
- **Coming Soon badge** for categories not yet enabled

### 11.4 Settings Page

The Settings page displays 5 configuration cards (Master Data card has been removed — Master Data is now accessed via its own top-level sidebar item):

| Card | Route | Description |
|------|-------|-------------|
| **Global Settings** | `/settings/global` | AI processing mode, confidence thresholds, system-wide preferences. Badge: "AI Agents" |
| **Field Settings** | `/settings/fields` | Standard and custom invoice field management |
| **ERP Integration** | `/settings/erp-integration` | ERP connector configuration (SAP, Oracle, Dynamics, etc.) |
| **AI Assisted Onboarding** | `/onboarding` | Guided setup wizard. Badge: "Coming Soon" |
| **User & Roles** | `/settings/users-roles` | User, role, and permission management |

Each card shows a searchable interface with colored sub-item tags and chevron navigation.

---

## 12. UI/UX Design Language

### 12.1 Brand Identity

| Element | Value |
|---------|-------|
| **Primary Brand Color** | Serrala Green `#39b54a` — used for positive actions (accept, approve, pay) |
| **Accent Color** | Serrala Pink `#ff0d5e` — used for blocking actions (reject, block, critical alerts) |
| **Agent Mode Gradient** | Purple-to-Pink gradient — used for Agent Mode UI elements, AI suggestions, confidence indicators |
| **Warning Color** | Amber `#d97706` — used for credit notes, caution states |
| **Typography** | IBM Plex Sans (body), IBM Plex Mono (data/numbers) |
| **Design System** | Carbon Design System aesthetic with Linear-inspired modern enterprise styling |

### 12.2 Agentic Business Language

The UI uses specific terminology that frames human-AI collaboration in business terms, not technical terms:

| Term | Meaning | Context |
|------|---------|---------|
| **Needs Guidance** | Exception awaiting human input | Status badge on exceptions the AI cannot resolve |
| **Pattern Resolutions** | Cluster of similar exceptions | Cluster card label in Agent Cockpit |
| **Agent Unblocked** | Exception resolved, agent can proceed | Toast/status after resolving an exception |
| **Update Agent Memory** | Confirm AI decision, reinforce pattern | Resolution action button |
| **Train Agent** | Correct AI decision, teach new pattern | Resolution action when overriding AI suggestion |
| **One-time Resolution** | Ad-hoc fix without training | Resolution action for exceptions that shouldn't become patterns |
| **Smart Clusters** | AI-grouped similar exceptions | Section label in Agent Cockpit |
| **Focus Stack** | Prioritized individual exceptions | Section label in Agent Cockpit |

---

## 13. Compliance & Audit

### 13.1 Regulatory Considerations

| Regulation | How Alevate AP Supports It |
|------------|---------------------------|
| **SOX (Sarbanes-Oxley)** | Full audit trail of every decision (human and AI), segregation of duties via DoA tiers, self-approval blocking |
| **GDPR** | Tenant data isolation, configurable data retention (7 or 10 years), data export capabilities |
| **Tax Compliance** | Regional tax code mappings, e-invoicing integration (PEPPOL, Sovos), jurisdiction-based tax rules |
| **Internal Audit** | Audit sampling on auto-approvals, circuit breakers, configuration change history |

### 13.2 AI Decision Auditability

Every AI agent decision is logged with:
- Decision type and outcome
- Confidence score
- Reasoning explanation (human-readable)
- Input data used for the decision
- Alternative options considered
- Whether the decision was later confirmed, overridden, or escalated by a human
- Timestamp and agent version

---

## 14. Future Vision & Roadmap Themes

| Theme | Description |
|-------|-------------|
| **Cross-Tenant Intelligence** | Anonymized learning across tenants (with opt-in) to improve AI models for new customers faster |
| **Predictive Cash Flow** | AI agents predict payment timing and cash flow impact based on invoice pipeline |
| **Supplier Risk Scoring** | AI-driven supplier risk assessment influencing matching strictness and approval routing |
| **Natural Language Rules** | Create business rules using natural language ("Auto-approve all invoices from preferred vendors under $5,000") |
| **Autonomous Vendor Communication** | AI agents communicate directly with suppliers to resolve discrepancies (missing POs, quantity mismatches) |
| **Real-time ERP Sync** | Event-driven real-time synchronization replacing batch-based connector patterns |
| **Mobile Agent Cockpit** | Mobile-optimized view of the Agent Cockpit for approvers and AP managers on the go |

---

## Appendix A: Glossary

| Term | Definition |
|------|-----------|
| **AP** | Accounts Payable — the process of managing and paying supplier invoices |
| **DoA** | Delegation of Authority — tiered approval limits based on invoice amount |
| **GR / GRN** | Goods Receipt / Goods Receipt Note — confirmation that goods were physically received |
| **GL** | General Ledger — the primary accounting record |
| **IDP** | Intelligent Document Processing — AI-powered document extraction |
| **OCR** | Optical Character Recognition — converting scanned documents to text |
| **PO** | Purchase Order — formal document authorizing a purchase |
| **WBS** | Work Breakdown Structure — project management hierarchy element |
| **EDI** | Electronic Data Interchange — standard for electronic business documents |
| **PEPPOL** | Pan-European Public Procurement Online — e-invoicing network |
| **Touchless Processing** | Invoices processed from receipt to payment without human intervention |
| **Circuit Breaker** | Safety mechanism that pauses auto-processing when limits are exceeded |

---

## Appendix B: Document Cross-References

| Document | Purpose |
|----------|---------|
| `BusinessRules-FunctionalSpec.md` | Complete Business Rules Engine specification |
| `MATCHING_RULE_SPEC.md` | Phase 2 Matching Rule Builder field reference |
| `CODING_ALLOCATION_RULE_SPEC.md` | Phase 3 Coding & Allocation Rule Builder reference |
| `VARIANCE_CONTROLS_RULE_SPEC.md` | Phase 4 Exception Rule Builder reference |
| `AUTO_APPROVAL_RULE_SPEC.md` | Phase 5 Auto-Approval Rule Builder reference |
| `APPROVAL_ROUTING_RULE_SPEC.md` | Phase 6 Approval Routing Rule Builder reference |
| `DATA_QUALITY_RULE_BUILDER_SPEC.md` | Phase 1 Data Quality Rule Builder reference |
| `GLOBAL_SETTINGS_FUNCTIONAL_SPEC.md` | Global Settings configuration specification |
