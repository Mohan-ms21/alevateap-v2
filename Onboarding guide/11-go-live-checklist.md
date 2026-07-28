# 11 — Go-Live Checklist

Use this checklist as the final gate before switching to live invoice processing. Every item should be checked and signed off by the named owner. Do not go live with unresolved P1 (critical) items.

**Target sign-off:** AP Manager + Finance Director + IT Lead

---

## Section A — ERP Integration

| # | Check | Owner | Status |
|---|---|---|---|
| A1 | ERP connection shows "Active" in Settings → ERP Integration | IT Lead | ☐ |
| A2 | At least 3 successful full sync cycles completed | IT Lead | ☐ |
| A3 | PO data verified — open PO count matches ERP open PO report | MDM Specialist | ☐ |
| A4 | GR / Service Entry sync confirmed with Warehouse / Procurement | IT Lead + Procurement | ☐ |
| A5 | Supplier count matches ERP active vendor list | MDM Specialist | ☐ |
| A6 | ERP writeback (posting) tested with a test invoice in staging | IT Lead + AP Manager | ☐ |
| A7 | ERP posting document number syncs back to Alevate AP after posting | IT Lead | ☐ |
| A8 | Error notification configured for failed ERP syncs (alerts AP Manager) | IT Lead | ☐ |

---

## Section B — Master Data

| # | Check | Owner | Status |
|---|---|---|---|
| B1 | All GL accounts in scope are present, active, and have descriptions | MDM Specialist | ☐ |
| B2 | All cost centres are present and active | MDM Specialist | ☐ |
| B3 | **Every cost centre in scope has a Responsible Person assigned** | MDM Specialist + AP Manager | ☐ |
| B4 | Tax codes validated and signed off by Tax team | Tax Lead | ☐ |
| B5 | Payment terms verified — due date calculation matches ERP | Finance | ☐ |
| B6 | Currencies and exchange rate sync confirmed | MDM Specialist | ☐ |
| B7 | No critical master data sync errors outstanding | MDM Specialist | ☐ |
| B8 | Top 50 suppliers reviewed and validated (name, tax ID, bank, payment terms) | MDM Specialist | ☐ |

---

## Section C — Users & Roles

| # | Check | Owner | Status |
|---|---|---|---|
| C1 | All AP Specialists have active accounts and correct role | AP Manager | ☐ |
| C2 | All Approvers have active accounts, correct role, and spend limits set | AP Manager | ☐ |
| C3 | **Every Approver has a named delegate configured** | AP Manager | ☐ |
| C4 | AP Manager account active with full access confirmed | Admin | ☐ |
| C5 | Admin accounts limited to 2–3 named individuals | Admin | ☐ |
| C6 | No AP Specialists have Admin-level access | Admin | ☐ |
| C7 | Sensitive action permissions reviewed (Post to ERP, Reveal bank account) | Admin | ☐ |
| C8 | Approvers have completed at least one test approval each | AP Manager | ☐ |

---

## Section D — Business Rules

| # | Check | Owner | Status |
|---|---|---|---|
| D1 | All coding rules are Active (not Draft) | AP Manager | ☐ |
| D2 | Rule coverage tested against historical invoice sample (≥70% coverage) | AP Manager | ☐ |
| D3 | A catch-all fallback rule is configured at low priority | AP Manager | ☐ |
| D4 | Catch-all rule routes to Suspense account or flags for review (not a live expense account) | AP Manager + Finance | ☐ |
| D5 | Split coding rules verified — all splits sum to 100% | AP Manager | ☐ |
| D6 | Rules tested against 20+ representative invoices with no unexpected results | AP Manager | ☐ |

---

## Section E — Matching Configuration

| # | Check | Owner | Status |
|---|---|---|---|
| E1 | Default matching model set (2-way vs 3-way per invoice type) | AP Manager | ☐ |
| E2 | Price tolerance % and absolute cap configured and signed off by Finance | Finance Director | ☐ |
| E3 | Quantity tolerance configured (recommend 0% — any deviation reviewed) | Finance Director | ☐ |
| E4 | Non-PO invoice handling policy configured | AP Manager | ☐ |
| E5 | UOM conversion mappings reviewed — no false quantity variance expected | MDM Specialist | ☐ |
| E6 | Matching tested with PO-backed and non-PO sample invoices | AP Manager | ☐ |
| E7 | "Awaiting Service Entry" hold tested — invoice releases when GR is confirmed | AP Manager + Procurement | ☐ |

---

## Section F — Approval Routing

| # | Check | Owner | Status |
|---|---|---|---|
| F1 | DoA matrix signed off in writing by Finance Director / CFO | Finance Director | ☐ |
| F2 | All approval routing rules configured and Active | AP Manager | ☐ |
| F3 | SLA timelines configured per tier and signed off by Finance | Finance Director | ☐ |
| F4 | Escalation targets configured for all tiers | AP Manager | ☐ |
| F5 | Public holiday calendars configured for each entity's country | AP Manager | ☐ |
| F6 | End-to-end approval chain tested for each DoA tier | AP Manager | ☐ |
| F7 | Rejection flow tested — AP Specialist receives rejection with comment | AP Team | ☐ |
| F8 | Escalation flow tested — invoice escalates after SLA breach | AP Manager | ☐ |
| F9 | Approver notification emails confirmed — approvers received test notifications | AP Manager | ☐ |

---

## Section G — Supplier Configuration

| # | Check | Owner | Status |
|---|---|---|---|
| G1 | Top 50 suppliers have verified bank account details | MDM Specialist + AP Manager | ☐ |
| G2 | Bank verification policy documented and communicated to AP team | AP Manager | ☐ |
| G3 | Compliance expiry alerts configured for all tracked certificate types | MDM Specialist | ☐ |
| G4 | Duplicate supplier check completed — no unresolved duplicates | MDM Specialist | ☐ |
| G5 | Suppliers in high-risk categories have compliance status set | MDM Specialist | ☐ |

---

## Section H — Invoice Processing Settings

| # | Check | Owner | Status |
|---|---|---|---|
| H1 | Mandatory invoice fields configured | AP Manager | ☐ |
| H2 | Duplicate invoice detection enabled with correct check fields | AP Manager | ☐ |
| H3 | Cross-field validation (Net + Tax = Gross) enabled | AP Manager | ☐ |
| H4 | Processing defaults set (company code, currency, tax code, payment terms) | AP Manager | ☐ |
| H5 | Custom fields created and validated | AP Manager | ☐ |
| H6 | Invoice capture channels tested (email, portal, upload) | IT Lead + AP Team | ☐ |

---

## Section I — User Acceptance Testing (UAT)

| # | UAT Scenario | Result | Owner |
|---|---|---|---|
| I1 | PO-backed invoice, exact match → Auto-coded → Approved | ☐ Pass / ☐ Fail | AP Specialist |
| I2 | PO-backed invoice, price variance within tolerance → Approved | ☐ Pass / ☐ Fail | AP Specialist |
| I3 | PO-backed invoice, price variance outside tolerance → Exception raised | ☐ Pass / ☐ Fail | AP Specialist |
| I4 | 3-way match invoice, missing GR → Held "Awaiting Service Entry" | ☐ Pass / ☐ Fail | AP Specialist |
| I5 | Non-PO invoice → Manual coding required → Routes to approval | ☐ Pass / ☐ Fail | AP Specialist |
| I6 | Coding rule applied → Invoice auto-coded → Approved | ☐ Pass / ☐ Fail | AP Specialist |
| I7 | Split coding invoice → Each cost centre approver notified | ☐ Pass / ☐ Fail | AP Specialist |
| I8 | Invoice > Tier 1 limit → Escalates to Tier 2 approver | ☐ Pass / ☐ Fail | AP Manager |
| I9 | SLA breach → Escalation triggered | ☐ Pass / ☐ Fail | AP Manager |
| I10 | Duplicate invoice → Flagged as potential duplicate | ☐ Pass / ☐ Fail | AP Specialist |

---

## Section J — Training & Readiness

| # | Check | Owner | Status |
|---|---|---|---|
| J1 | All AP Specialists trained on invoice queue and workbench | AP Manager | ☐ |
| J2 | All Approvers trained on approval workspace | AP Manager | ☐ |
| J3 | AP Manager trained on rule management and user administration | Implementation Lead | ☐ |
| J4 | MDM team trained on master data hub maintenance | Implementation Lead | ☐ |
| J5 | Escalation contact list published (who to call for system issues) | Implementation Lead | ☐ |
| J6 | Go-live support plan confirmed (implementation team on standby for first 5 days) | Implementation Lead | ☐ |

---

## Go-Live Sign-Off

| Role | Name | Signature | Date |
|---|---|---|---|
| AP Manager | | | |
| Finance Director | | | |
| IT Lead | | | |
| Implementation Lead | | | |

---

## Post Go-Live — First Two Weeks

Monitor these indicators daily during the first two weeks:

| Indicator | Target | Action if Off-Target |
|---|---|---|
| Invoices in exception queue | < 20% of daily volume | Review top exception types; adjust rules or tolerances |
| Auto-coding rate | ≥ 70% | Add rules to cover uncoded invoice categories |
| Approvals pending > SLA | < 5% of pending approvals | Chase approvers; review SLA settings |
| ERP sync status | Green (no errors) | Investigate immediately; IT on call |
| Catch-all rule hits | < 10% of coded invoices | Create specific rules for top catch-all categories |
| Duplicate invoice flags | < 2% of invoice volume | High rate indicates supplier re-submission issue; investigate |

---

**Next:** [12 — Best Practices & Recommended Settings](./12-best-practices-recommended-settings.md)
