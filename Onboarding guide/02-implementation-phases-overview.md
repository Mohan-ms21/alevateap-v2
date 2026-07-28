# 02 — Implementation Phases Overview

This document provides a high-level map of the full implementation journey. Each phase links to its detailed configuration guide. Use this as your project dashboard — tick off phases as you complete them.

---

## Implementation Roadmap

```
Phase 1        Phase 2        Phase 3        Phase 4        Phase 5        Phase 6
ERP            Master         Rules &        Matching &     UAT &          Go-Live &
Integration    Data           Settings       Approvals      Training       Stabilise
   ──────────────────────────────────────────────────────────────────────────────▶
   Week 1       Week 2         Week 3         Week 4         Week 5         Week 6+
```

---

## Phase 1 — ERP Integration & User Setup (Week 1)

**Goal:** Establish the data pipeline between your ERP and Alevate AP, and provision all users.

| Step | Action | Guide |
|---|---|---|
| 1.1 | Connect ERP system via API | [03 — ERP Integration](./03-erp-integration-setup.md) |
| 1.2 | Configure import filters (entities, document types) | [03 — ERP Integration](./03-erp-integration-setup.md) |
| 1.3 | Set sync schedule | [03 — ERP Integration](./03-erp-integration-setup.md) |
| 1.4 | Create admin and AP team user accounts | [04 — Users & Roles](./04-users-roles-permissions.md) |
| 1.5 | Assign roles and permissions | [04 — Users & Roles](./04-users-roles-permissions.md) |
| 1.6 | Validate initial ERP data sync | [03 — ERP Integration](./03-erp-integration-setup.md) |

**Exit criteria:**
- ERP connection shows "Active" in Settings → ERP Integration
- At least one successful data sync completed
- All admin and AP user accounts active

---

## Phase 2 — Master Data Configuration (Week 2)

**Goal:** Load and validate all financial master data that drives coding, matching, and compliance.

| Step | Action | Guide |
|---|---|---|
| 2.1 | Verify auto-synced GL accounts, cost centres, profit centres | [05 — Master Data](./05-master-data-configuration.md) |
| 2.2 | Manually add or correct any missing GL accounts | [05 — Master Data](./05-master-data-configuration.md) |
| 2.3 | Configure tax codes and rates | [05 — Master Data](./05-master-data-configuration.md) |
| 2.4 | Set up currencies and exchange rate sources | [05 — Master Data](./05-master-data-configuration.md) |
| 2.5 | Configure payment terms and payment methods | [05 — Master Data](./05-master-data-configuration.md) |
| 2.6 | Review and validate supplier records from ERP | [10 — Supplier Configuration](./10-supplier-configuration.md) |
| 2.7 | Supplement any missing supplier details (bank, contacts, compliance) | [10 — Supplier Configuration](./10-supplier-configuration.md) |

**Exit criteria:**
- All GL accounts used in the last 12 months are present and active
- Tax codes validated by the Tax team
- Top 50 suppliers reviewed and verified
- Master Data hub shows no critical sync errors

---

## Phase 3 — Business Rules & Processing Settings (Week 3)

**Goal:** Configure the rules engine and processing settings that automate coding decisions.

| Step | Action | Guide |
|---|---|---|
| 3.1 | Configure field settings (standard and custom fields) | [07 — Invoice Processing Settings](./07-invoice-processing-settings.md) |
| 3.2 | Set processing defaults (currency, entity defaults) | [07 — Invoice Processing Settings](./07-invoice-processing-settings.md) |
| 3.3 | Build coding rules for the top spend categories | [06 — Business Rules](./06-business-rules-coding-rules.md) |
| 3.4 | Sequence and prioritise coding rules | [06 — Business Rules](./06-business-rules-coding-rules.md) |
| 3.5 | Test rules against sample invoice data | [06 — Business Rules](./06-business-rules-coding-rules.md) |

**Exit criteria:**
- Coding rules cover ≥70% of expected invoice volume based on historical data
- Field validation rules configured for mandatory fields
- Rules tested with at least 20 representative invoices

---

## Phase 4 — Matching & Approvals Configuration (Week 4)

**Goal:** Define how invoices are matched to POs and how they route for approval.

| Step | Action | Guide |
|---|---|---|
| 4.1 | Set matching model per invoice type (2-way vs 3-way) | [08 — Matching Configuration](./08-matching-configuration.md) |
| 4.2 | Configure price and quantity tolerance thresholds | [08 — Matching Configuration](./08-matching-configuration.md) |
| 4.3 | Define non-PO invoice handling policy | [08 — Matching Configuration](./08-matching-configuration.md) |
| 4.4 | Build the DoA matrix and approval tiers | [09 — Approvals & DoA](./09-approvals-delegation-of-authority.md) |
| 4.5 | Configure approval routing rules per tier | [09 — Approvals & DoA](./09-approvals-delegation-of-authority.md) |
| 4.6 | Set escalation timelines and delegate rules | [09 — Approvals & DoA](./09-approvals-delegation-of-authority.md) |

**Exit criteria:**
- Matching configured and tested with PO and non-PO samples
- At least one full approval chain tested end-to-end
- Escalation notifications confirmed working for test approver accounts

---

## Phase 5 — User Acceptance Testing & Training (Week 5)

**Goal:** Validate the end-to-end workflow with real data and train the AP team.

### UAT Scenarios to Cover

| # | Scenario | Expected Outcome |
|---|---|---|
| 1 | PO-backed invoice, exact match, single cost centre | Auto-coded → Pending Approval |
| 2 | PO-backed invoice, price variance within tolerance | Auto-coded with variance flag → Pending Approval |
| 3 | PO-backed invoice, price variance outside tolerance | Exception → AP Review queue |
| 4 | 3-way match invoice, missing GR | Exception → "Awaiting Service Entry" hold |
| 5 | Non-PO invoice, supplier in master data | Manual coding required → AP Specialist queue |
| 6 | Invoice matched by coding rule (no PO) | Auto-coded → Pending Approval |
| 7 | Multi-cost-centre split coding | Split distributions → each approver notified |
| 8 | Invoice amount exceeds tier-1 DoA limit | Routes to tier-2 approver |
| 9 | Approver does not act within SLA | Escalates to designated delegate |
| 10 | Duplicate invoice submission | Flagged as duplicate → Exception |

### Training Checklist

| Audience | Topics to Cover |
|---|---|
| AP Specialists | Invoice queue navigation, exception resolution, Match & Code workbench, coding overrides |
| AP Manager | Workbench overview, exception reporting, rule management, user administration |
| Approvers | Approval workspace, approve/reject/delegate actions, SLA expectations |
| Finance MDM Team | Master data hub, sync management, adding/editing GL accounts and cost centres |

**Exit criteria:**
- All 10 UAT scenarios pass
- AP team sign-off on workflows
- Approvers have completed at least one test approval each
- Outstanding issues triaged (P1 issues resolved, P2 documented)

---

## Phase 6 — Go-Live & Stabilisation (Week 6+)

**Goal:** Begin processing live invoices and tune the configuration based on real patterns.

| Step | Action | Guide |
|---|---|---|
| 6.1 | Complete go-live checklist | [11 — Go-Live Checklist](./11-go-live-checklist.md) |
| 6.2 | Soft launch: process limited volume (suggest first 100 invoices manually reviewed) | — |
| 6.3 | Monitor exception queue daily for the first two weeks | — |
| 6.4 | Review auto-coding accuracy after first 200 invoices | — |
| 6.5 | Tune coding rules based on exception patterns | [06 — Business Rules](./06-business-rules-coding-rules.md) |
| 6.6 | Review matching variance exceptions with Finance | [08 — Matching Configuration](./08-matching-configuration.md) |
| 6.7 | Full volume cutover | — |

**Stabilisation KPIs to Track (Weeks 6–10)**

| KPI | Target | Action if Below Target |
|---|---|---|
| Auto-match rate | ≥ 80% | Review PO data quality; check supplier ref formatting |
| Auto-coding rate (rules) | ≥ 70% | Add coding rules for uncovered spend categories |
| Straight-through processing (STP) rate | ≥ 50% | Investigate top exception types and resolve root causes |
| Average approval cycle time | < 3 business days | Review SLA settings; escalation rules |
| Exception resolution time | < 2 business days | Review Resolution Centre assignment rules |

---

## Phase Summary at a Glance

| Phase | Duration | Owner | Status |
|---|---|---|---|
| 1 — ERP Integration & Users | Week 1 | IT + AP Manager | ☐ |
| 2 — Master Data | Week 2 | MDM + Finance | ☐ |
| 3 — Rules & Settings | Week 3 | AP Manager + Finance | ☐ |
| 4 — Matching & Approvals | Week 4 | AP Manager + Finance Director | ☐ |
| 5 — UAT & Training | Week 5 | AP Team + Finance | ☐ |
| 6 — Go-Live & Stabilise | Week 6+ | AP Manager | ☐ |

---

**Next:** [03 — ERP Integration Setup](./03-erp-integration-setup.md)
