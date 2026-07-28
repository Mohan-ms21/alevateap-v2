# 01 — Pre-Requisites & Planning

Before beginning the Alevate AP implementation, gather all of the artefacts and decisions listed in this document. Completing this phase upfront prevents rework and reduces your go-live timeline significantly.

---

## 1.1 Information to Gather

### ERP & System Details

| Item | Why It's Needed | Owner |
|---|---|---|
| ERP system name and version (SAP, Oracle, Dynamics, NetSuite, etc.) | Required for integration setup | IT / ERP Team |
| ERP API credentials or service account | Enables data sync | IT / ERP Team |
| ERP company codes / legal entity identifiers | Maps organisations in Alevate AP | Finance / ERP Team |
| Chart of accounts export (GL accounts) | Master data import | Finance / MDM |
| Cost centre list | Master data import | Finance / MDM |
| Profit centre list | Master data import | Finance / MDM |
| WBS elements and internal order list (if used) | Master data import | Finance / Project Accounting |
| Tax code list with descriptions and rates | Master data import | Tax / Finance |
| Currency list in use | Master data import | Finance |
| Payment terms list | Master data import | Finance |
| Payment methods list | Master data import | Finance |
| Active supplier/vendor master export | Supplier configuration | Procurement / Finance |

---

### Invoice Processing Requirements

| Item | Why It's Needed | Owner |
|---|---|---|
| Invoice channels (email, EDI, portal, scanned paper) | Determines document ingestion setup | AP Manager |
| Invoice volume per month (approximate) | Sizing and performance planning | AP Manager |
| Invoice types in scope (PO-backed, non-PO, blanket PO, service PO) | Matching configuration | AP Manager |
| Standard invoice fields required per local regulation | Field settings configuration | Finance / Tax |
| Any mandatory custom fields on invoices | Custom field setup | AP Manager |

---

### Matching Requirements

| Item | Why It's Needed | Owner |
|---|---|---|
| Matching model per invoice/PO type (2-way vs 3-way) | Matching configuration | AP Manager / Procurement |
| Price variance tolerance % and absolute thresholds | Matching tolerance settings | Finance Director |
| Quantity variance tolerance % and absolute thresholds | Matching tolerance settings | Finance Director |
| Whether goods receipt (GR) is required for 3-way match | Matching configuration | Procurement / Warehouse |
| Policy for non-PO invoices (approve, reject, code manually) | Exception handling rules | AP Manager |

---

### Approval Requirements

| Item | Why It's Needed | Owner |
|---|---|---|
| Delegation of Authority (DoA) matrix | Approval routing rules | Finance Director / CFO |
| Number of approval tiers per invoice type | Routing rule setup | Finance Director |
| Approver escalation timelines (SLA, auto-escalation) | Approval routing rules | Finance Director |
| Named approvers and their spend limits | User setup and DoA mapping | HR / Finance |
| Approval model: sequential vs parallel | Routing rule design | Finance Director |

---

### User & Access Requirements

| Item | Why It's Needed | Owner |
|---|---|---|
| List of AP team members (name, email, role) | User provisioning | HR / IT |
| List of approvers (name, email, department, spend limit) | User provisioning + routing rules | HR / Finance |
| List of procurement/buyer contacts | User provisioning | Procurement |
| SSO provider details (if applicable) | Authentication setup | IT |
| Any users who need admin access | Admin provisioning | IT / AP Manager |

---

## 1.2 Key Decisions to Make Before Configuration

These decisions must be made by the business before implementation begins. They affect multiple configuration areas and are difficult to change once invoices are being processed.

### Decision 1 — Matching Strategy

> **Recommended:** Default to 3-way matching for all goods-based POs. Apply 2-way matching only for service POs where goods receipt is not applicable.

| Question | Options |
|---|---|
| Which invoice types require 3-way match? | All goods POs / Selective / None |
| Will GR-backed matching be enforced before coding? | Yes — hold until GR / No — code and flag |
| What is the global price tolerance band? | % only / Absolute only / Both |

### Decision 2 — Coding Strategy

> **Recommended:** Prioritise "Inherit from PO" as the default coding source. Create coding rules to cover the remaining 20–30% of spend not covered by PO coding.

| Question | Options |
|---|---|
| What is the primary coding source? | Inherit from PO / Business Rule / Manual |
| Will split coding be used? | Yes (multi-cost-centre allocation) / No |
| Who is responsible for manual coding? | AP Specialist / Cost Centre Owner |

### Decision 3 — Approval Routing Model

> **Recommended:** Keep the initial DoA matrix simple. Start with 2–3 tiers and expand after 30 days of live processing data.

| Question | Options |
|---|---|
| How many approval tiers are required? | 1 / 2 / 3 / 4+ |
| Is sequential or parallel approval used? | Sequential / Parallel / Both |
| What triggers escalation? | Time-based / Action-based |
| Who approves when the primary approver is unavailable? | Named delegate / Manager / AP Manager |

### Decision 4 — Exception Handling

| Question | Options |
|---|---|
| What happens to invoices with price variance? | Auto-reject / Hold for review / Route to buyer |
| What happens to invoices with missing GR? | Hold / Allow manual override / Auto-reject |
| Who owns exception resolution? | AP Specialist / Buyer / Supplier |

---

## 1.3 Implementation Team Structure

| Role | Responsibility During Implementation |
|---|---|
| **Implementation Lead** | Overall project management, milestone tracking |
| **AP Manager** | Business requirements, workflow sign-off, UAT |
| **IT / ERP Administrator** | ERP integration credentials, API setup, SSO |
| **Finance / MDM Owner** | Master data exports, validation, and sign-off |
| **Tax / Compliance Lead** | Tax code setup, regulatory field requirements |
| **AP Specialists (2–3)** | UAT, training, super-user status |

---

## 1.4 Recommended Implementation Timeline

| Week | Phase | Key Activities |
|---|---|---|
| 1 | Planning & ERP Integration | Gather artefacts, configure ERP connection, validate data sync |
| 2 | Master Data | Import GL accounts, cost centres, tax codes, suppliers |
| 3 | Rules & Settings | Configure coding rules, field settings, processing defaults |
| 4 | Matching & Approvals | Configure match tolerances, DoA matrix, approval routing |
| 5 | UAT | End-to-end testing with real invoices, train AP team |
| 6 | Go-Live | Soft launch with limited volume, monitor exceptions |
| 7+ | Stabilise | Tune rules based on exception patterns, expand user base |

> **Best practice:** Process at least 50 real historical invoices during UAT. This surfaces edge cases that synthetic test data never reveals.

---

## 1.5 Before You Proceed

Confirm the following before moving to ERP integration:

- [ ] All master data exports have been prepared
- [ ] DoA matrix signed off by Finance Director or CFO
- [ ] ERP API credentials provisioned by IT
- [ ] User list finalised with roles assigned
- [ ] Matching tolerances approved by Finance Director
- [ ] Implementation team assembled and kickoff meeting held

---

**Next:** [02 — Implementation Phases Overview](./02-implementation-phases-overview.md)
