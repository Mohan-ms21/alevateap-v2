# 12 — Best Practices & Recommended Settings

This document consolidates the most impactful recommendations from across the implementation guide into a single reference. Use it during implementation reviews, quarterly health checks, and when onboarding new AP team members.

---

## 12.1 ERP Integration

| # | Best Practice | Impact |
|---|---|---|
| BP-01 | Sync POs and GRs at least hourly during business hours | Reduces "Awaiting Service Entry" hold time; faster invoice processing |
| BP-02 | Use a dedicated service account for the ERP API connection with minimum required permissions | Security — limits blast radius if credentials are compromised |
| BP-03 | Configure email alerts for any ERP sync errors (🔴 status) | Catches integration failures before they cause invoice processing backlogs |
| BP-04 | Whitelist Alevate AP outbound IP range in your ERP firewall before the first sync attempt | Prevents connection timeouts during setup |
| BP-05 | Enable posting confirmation sync — ERP posting reference number syncs back to Alevate AP | Complete audit trail; required for reconciliation |

---

## 12.2 Master Data

| # | Best Practice | Impact |
|---|---|---|
| BP-06 | Populate the "Responsible Person" field for every cost centre before go-live | The single biggest driver of routing failures. Missing this creates manual routing bottlenecks immediately. |
| BP-07 | Add human-readable descriptions to all GL accounts — codes alone are insufficient | AP Specialists coding manually need context to select the right account |
| BP-08 | Mark suspense/clearing accounts as "Restricted" so they cannot be selected during manual coding | Prevents accidental postings to balance sheet clearing accounts |
| BP-09 | Flag the top 20 most-used GL accounts as "Preferred" | Reduces selection time in the Match & Code workbench |
| BP-10 | Sync open WBS elements and internal orders only — exclude closed/settled items | Prevents coding to accounts with no open budget |
| BP-11 | Set UOM conversion mappings for all supplier-used units of measure | Eliminates false quantity variance exceptions caused by UOM format mismatches |
| BP-12 | Perform a master data completeness check weekly for the first month post go-live | Catches gaps early, before they cause systematic exceptions |

---

## 12.3 Business Rules — Coding Rules

| # | Best Practice | Impact |
|---|---|---|
| BP-13 | Target ≥70% auto-coding coverage from rules before go-live | Below this, manual coding volume overwhelms AP Specialists |
| BP-14 | Use priority gaps of 10 (e.g., 10, 20, 30) — not sequential integers | Allows new rules to be inserted without renumbering the full set |
| BP-15 | Create supplier-specific rules first — they are the most precise | Eliminates the largest single source of mis-coding |
| BP-16 | Always have a catch-all fallback rule at priority 900+ routing to a Suspense account | Ensures no invoice silently falls through with no coding context |
| BP-17 | Never route the catch-all rule to a real expense GL account | Prevents batch mis-postings if the rule fires unexpectedly |
| BP-18 | Test every new rule against a minimum of 20 historical invoices before activating | Prevents false positives reaching production |
| BP-19 | Monitor catch-all rule hits weekly during the first 90 days | The most efficient way to identify gaps in your rule coverage |
| BP-20 | Encourage AP Specialists to save manual coding patterns as new rules via the workbench prompt | Builds rule coverage organically from real invoice data |
| BP-21 | Review rules that have not fired in 60 days — they may be obsolete | Keeps the rule set clean and reduces evaluation overhead |

---

## 12.4 Invoice Processing & Field Settings

| # | Best Practice | Impact |
|---|---|---|
| BP-22 | Enable cross-field validation (Net Amount + Tax Amount = Gross Amount ±£0.01) | Catches OCR extraction errors before they enter the workbench |
| BP-23 | Start with a small set of mandatory fields — expand after observing real invoice patterns | Avoids a flood of "Missing Required Field" exceptions at go-live |
| BP-24 | Set duplicate detection to: Invoice Number + Supplier + Gross Amount | Triple-check catches more duplicates with fewer false positives than single-field checks |
| BP-25 | Set duplicate check window to 12 months | Catches re-submissions of old invoices that are a common fraud vector |
| BP-26 | Set action on duplicate to "Route to exception queue" — never auto-reject | Legitimate re-submissions (corrected invoices) should be reviewed, not silently rejected |
| BP-27 | Configure processing defaults (currency, company code, tax code) conservatively — use your most common values | Defaults are a safety net; monitor invoices that hit them and resolve root causes |
| BP-28 | Prioritise moving top suppliers to portal or EDI submission over email/PDF | Structured invoices have near-zero OCR errors and require no field validation correction |

---

## 12.5 Matching

| # | Best Practice | Impact |
|---|---|---|
| BP-29 | Default to 3-way matching for all goods-based POs | Strongest financial control; prevents payment for undelivered goods |
| BP-30 | Configure tolerances at line level, not header level | Header-level tolerances allow line variances to offset each other, masking errors |
| BP-31 | Start price tolerance at 2–3% with an absolute cap — do not exceed 5% without Finance sign-off | Above 5%, tolerance becomes a material control weakness |
| BP-32 | Set quantity tolerance to 0% as a starting point — any quantity deviation should be reviewed | Quantity variances always indicate a real discrepancy (delivery, counting, or invoicing error) |
| BP-33 | Do not allow invoicing above confirmed receipt quantity (over-delivery tolerance = 0%) | Prevents overpayment for undelivered goods |
| BP-34 | Configure non-PO invoice handling as "Hold for approval" above your materialitythreshold | Non-PO invoices are a control gap — ensure Finance sign-off for significant amounts |
| BP-35 | Track non-PO invoice rate weekly and report to Procurement | High non-PO rate indicates a purchasing compliance issue — drive PO-first behaviour |

---

## 12.6 Approvals

| # | Best Practice | Impact |
|---|---|---|
| BP-36 | Use cost centre responsible person routing — not named-user routing | Decouples routing from individuals; automatically adapts to org changes |
| BP-37 | Configure a named delegate for every approver before go-live | Without delegates, a single absent approver blocks the entire invoice queue |
| BP-38 | Set SLA to 3 business days for Tier 1, 2 days for Tier 2, 1 day for Tier 3+ | Balances approver workload with payment term compliance |
| BP-39 | Configure public holiday calendars for all entity countries before SLA timers go live | Without this, SLAs run over holidays and trigger false escalations |
| BP-40 | Make rejection comments mandatory | Without mandatory comments, AP Specialists have no context to resolve rejected invoices |
| BP-41 | Configure shorter SLAs for invoices with early payment discount terms | Missing an early payment discount is a direct cost to the business |
| BP-42 | Start with a simple 2–3 tier DoA; expand after 30 days of live data | Complex DoA structures often have edge cases that only real invoice volume reveals |
| BP-43 | Get the DoA matrix signed off in writing by Finance leadership before configuration | Undocumented verbal agreements create audit and control issues |

---

## 12.7 Supplier Management

| # | Best Practice | Impact |
|---|---|---|
| BP-44 | Verify bank details for all top-50 suppliers before go-live | Bank fraud is the highest-impact AP fraud risk — do not defer this |
| BP-45 | Never verify a bank account change based solely on an email or document — always call a known contact | Eliminates business email compromise risk |
| BP-46 | Implement two-person authorisation for all bank detail changes | Standard segregation of duties control for payment master data |
| BP-47 | Configure compliance certificate expiry alerts at 60 days | Gives enough time to chase updated documentation before compliance lapses |
| BP-48 | Onboard top 20 suppliers to the supplier portal within 90 days of go-live | Highest ROI activity for reducing invoice exceptions and WISMO call volume |
| BP-49 | Run a deduplication check before go-live and quarterly thereafter | Duplicate supplier records are a fraud risk and cause matching confusion |
| BP-50 | Sanctions-screen all suppliers at onboarding and at least annually | Regulatory requirement in most jurisdictions; reputational risk if missed |

---

## 12.8 Operational KPIs — Targets and Thresholds

Monitor these KPIs monthly. Anything below target warrants an investigation.

| KPI | Target (Month 1–3) | Target (Steady State, Month 6+) | Primary Lever |
|---|---|---|---|
| Auto-match rate | ≥ 75% | ≥ 85% | PO data quality; supplier invoice format; UOM mapping |
| Auto-coding rate (rules) | ≥ 70% | ≥ 80% | Rule coverage; catch-all analysis |
| Straight-through processing (STP) rate | ≥ 40% | ≥ 60% | Combination of auto-match + auto-code + auto-approve |
| Exception rate | < 25% | < 15% | Root-cause analysis; rule tuning; supplier portal adoption |
| Average approval cycle time | < 4 business days | < 3 business days | SLA enforcement; escalation tuning |
| Exception resolution time | < 3 business days | < 2 business days | Resolution Centre assignment; AP team capacity |
| On-time payment rate (within terms) | ≥ 90% | ≥ 95% | Processing velocity; approval cycle time |
| Duplicate invoice rate | < 2% | < 1% | Duplicate detection configuration; supplier communication |
| Non-PO invoice rate | < 20% | < 10% | Procurement compliance; purchasing behaviour |
| Catch-all rule hit rate | < 15% | < 5% | Rule coverage; rule tuning |

---

## 12.9 Quarterly Health Check Agenda

Use this agenda for a quarterly review meeting between the AP Manager, Finance Director, and the MDM team:

| Item | Questions to Address |
|---|---|
| KPI review | Which KPIs are below target? What is the root cause? What action is being taken? |
| Exception analysis | What are the top 5 exception types by volume? Has this changed since last quarter? |
| Rule performance | Which rules are firing most? Which have not fired in 60 days? Are there new spend categories not covered? |
| Master data quality | Are there cost centres with missing responsible persons? Are there supplier records with unverified bank accounts? |
| Approval routing | Are there approval bottlenecks? Are SLAs being met? Are delegates in place? |
| Supplier health | Which suppliers have the highest exception rates? Are compliance certificates current? |
| User access review | Are all active users still current employees? Are admin accounts still appropriate? |
| Upcoming changes | Any org restructures, entity changes, or ERP changes that will affect Alevate AP configuration? |

---

## 12.10 Recommended Settings Summary Card

A quick-reference card for the most important settings:

| Setting | Recommended Value |
|---|---|
| Default matching model | 3-Way |
| Price tolerance | 2–3% + absolute cap (e.g., £500) |
| Quantity tolerance | 0% |
| Duplicate check window | 12 months |
| Duplicate check fields | Invoice Number + Supplier + Gross Amount |
| Catch-all rule priority | 900+ |
| Catch-all rule action | Suspense account + flag for review |
| Tier 1 approval SLA | 3 business days |
| Tier 2 approval SLA | 2 business days |
| Approver routing method | Cost centre responsible person |
| Bank verification requirement | Call to known contact number |
| Bank change authorisation | Two-person (submit + verify) |
| Compliance expiry alert | 60 days before expiry |
| Non-PO invoice action | Hold for approval (above materialitythreshold) |
| ERP posting mode | Automatic (with manual option for high-value invoices) |
| Cost centre responsible person | 100% populated before go-live |
| Delegate for all approvers | 100% configured before go-live |

---

*End of Onboarding Guide — Version 1.0*

For questions during implementation, contact your Alevate AP implementation representative.
