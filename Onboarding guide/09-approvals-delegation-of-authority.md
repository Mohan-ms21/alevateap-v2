# 09 — Approvals & Delegation of Authority

The approval workflow routes coded invoices to the correct approvers based on your organisation's Delegation of Authority (DoA) matrix. A correctly configured approval chain ensures financial controls are enforced automatically — no manual routing required from AP.

**Navigate to:** Settings → Business Rules → Approval Routing (AP Manager access required)

---

## 9.1 Approval Workflow Overview

```
Invoice coded & validated
         │
         ▼
   Routing engine evaluates DoA matrix
         │
         ├──▶ Tier 1: Cost Centre Owner / Department Manager
         │         │ Approves → Tier 2 (if required) or Post to ERP
         │         │ Rejects → Returns to AP with comment
         │         │ SLA exceeded → Escalate to delegate / manager
         │
         ├──▶ Tier 2: Finance Manager / Senior Approver (amount ≥ threshold)
         │
         └──▶ Tier 3: CFO / Director (amount ≥ higher threshold)
```

Invoices that pass all required tiers are marked **Approved** and are either automatically posted to ERP (if automatic posting is enabled) or queued for AP Manager to trigger posting.

---

## 9.2 Delegation of Authority (DoA) Matrix Design

Before configuring the approval routing rules, you must have a signed-off DoA matrix. The DoA matrix defines who can approve what spend level.

### Typical DoA Matrix Structure

| Tier | Approver Role | Approval Limit (per invoice) | Scope |
|---|---|---|---|
| 1 | Cost Centre Owner / Department Manager | Up to £10,000 | Their cost centre(s) only |
| 2 | Finance Manager / VP Finance | Up to £50,000 | All cost centres in entity |
| 3 | CFO / Finance Director | Up to £250,000 | All entities |
| 4 | CEO / Board | Above £250,000 | All entities |

> **Important:** Obtain your DoA matrix in writing, signed by Finance leadership, **before** configuring approval routing. Changes to the DoA after go-live require a change management process — routing rules that have already approved invoices cannot be retroactively changed.

### DoA Matrix Variations

Some organisations use more nuanced DoA structures. Alevate AP supports all of these:

| Variation | Example | Configuration Approach |
|---|---|---|
| **Category-based limits** | Capital spend requires CFO approval at £25,000; opex only at £100,000 | Create separate routing rules per invoice category |
| **Entity-based limits** | UK entity: manager approves up to £20,000; German entity: €10,000 | Scope routing rules to company codes |
| **Supplier-based limits** | New suppliers require additional approval regardless of amount | Add supplier condition to routing rules |
| **Non-PO premium** | Non-PO invoices require one additional approval tier | Add PO-type condition to routing rules |

---

## 9.3 Configuring Approval Routing Rules

Each routing rule defines: the conditions under which it triggers, and which approver(s) receive the invoice.

### Rule Structure

**Conditions (trigger criteria):**

| Field | Available Options |
|---|---|
| Invoice net amount | Less than / greater than / between |
| Company code / entity | Specific entity or all |
| Cost centre | Specific cost centre, cost centre group, or all |
| GL account | Specific account or account range |
| Invoice type | PO-backed / Non-PO / Service / Goods |
| Vendor / Supplier | Specific supplier or supplier group |
| Invoice category | Custom field value (e.g., Capex / Opex) |

**Approver assignment:**

| Option | Description |
|---|---|
| **Cost centre responsible person** | Routes to whoever is set as "Responsible Person" on the cost centre. Dynamic — automatically picks the right person as org changes occur. *(Recommended)* |
| **Named user** | Routes to a specific named individual. Rigid — requires rule update when personnel changes. |
| **Role-based** | Routes to all users with a specific role and matching scope. |
| **Reporting manager** | Routes to the submitter's line manager (requires org hierarchy integration). |

> **Best practice:** Use **cost centre responsible person** routing wherever possible. It decouples approval routing from individual names — when an approver leaves or changes role, you update their successor in the cost centre record, and routing automatically adjusts. Named-user routing requires a rule change for every personnel move.

### Configuring a Tier

1. Navigate to **Business Rules → Approval Routing → Add Tier**
2. Set the conditions for this tier
3. Assign the approver method
4. Set the approval type: **Sequential** (one approver at a time) or **Parallel** (all approvers simultaneously, any one can approve)
5. Set the SLA (hours/days before escalation)
6. Set the escalation target if SLA is breached

### Example: Standard Two-Tier Configuration

**Tier 1 — Department Manager**

| Setting | Value |
|---|---|
| Condition: Invoice amount | £0.01 to £50,000 |
| Condition: Invoice type | All |
| Approver | Cost centre responsible person |
| Approval type | Sequential |
| SLA | 3 business days |
| Escalation on SLA breach | Tier 2 approver (Finance Manager) |

**Tier 2 — Finance Manager** *(activated when invoice > £10,000 or Tier 1 approved)*

| Setting | Value |
|---|---|
| Condition: Invoice amount | Greater than £10,000 |
| Approver | Named user: Finance Manager |
| Approval type | Sequential |
| SLA | 2 business days |
| Escalation on SLA breach | CFO |

---

## 9.4 SLA and Escalation Configuration

SLAs ensure invoices do not sit indefinitely awaiting approval. Configure these carefully — too short and approvers are flooded with escalation emails; too long and payment terms are missed.

**Navigate to:** Business Rules → Approval Routing → [Tier] → SLA Settings

| Setting | Recommendation |
|---|---|
| SLA clock start | **When invoice is assigned to approver** (not when invoice arrives in AP) |
| SLA measurement | Business days only (excludes weekends and public holidays) |
| Tier 1 SLA | 3 business days |
| Tier 2 SLA | 2 business days |
| Tier 3+ SLA | 1 business day |
| Escalation action | Notify approver + delegate; if still no action after 1 additional day, escalate to next tier |
| Early payment discount SLA | Configure a shorter SLA (e.g., 1 day) for invoices with early payment discount terms — flag these to approvers clearly |

> **Best practice:** Configure public holiday calendars for each entity's country before go-live. SLA clocks that run over bank holidays create false escalations and frustrate approvers. Navigate to **Settings → Calendar** to configure.

---

## 9.5 Delegate Configuration

Delegates ensure approval workflows are never blocked when an approver is unavailable.

For each Approver user, configure:

| Setting | Description | Recommendation |
|---|---|---|
| **Standing delegate** | Always-active backup approver | Set for all approvers, even if rarely used |
| **Out-of-office delegate** | Active only during specified dates | Approvers should set this before any absence |
| **Delegate spend limit** | Delegate can only approve up to X — higher amounts auto-escalate | Match to delegate's actual DoA limit |

> **Critical:** Before go-live, confirm every approver has a named delegate configured. A single approver without a delegate who goes on leave can block dozens of invoices and trigger payment term breaches.

---

## 9.6 The Approver Experience — Approval Workspace

When approvers log in, they see the **Approval Workspace** — a dedicated view of their pending approvals.

### What approvers can do in the workspace:

| Action | Description |
|---|---|
| **Approve** | Approves the invoice and routes to next tier or posts to ERP |
| **Reject** | Rejects with mandatory comment — returns to AP queue |
| **Delegate** | Temporarily assigns this specific invoice to another approver |
| **Return to AP** | Sends invoice back to AP Specialist with a question or instruction |
| **Request Information** | Asks a named party (AP, buyer, supplier) for additional information before deciding |

### Approver Notifications

Configure approver notification preferences at the user level:

| Event | Notification Method |
|---|---|
| New invoice assigned | Email + in-app |
| SLA reminder (1 day before breach) | Email |
| Escalation received | Email + in-app |
| Invoice returned to AP (confirmation) | In-app only |
| Approval chain complete (confirmation) | In-app only |

---

## 9.7 Approval Routing Testing

Test your approval routing before go-live:

| Test Scenario | Expected Outcome |
|---|---|
| Invoice £500, coded to CC-7000 (Production) | Routes to CC-7000 Responsible Person (Tier 1 only) |
| Invoice £15,000, coded to CC-2000 (Finance) | Routes to CC-2000 Responsible Person (Tier 1) then Finance Manager (Tier 2) |
| Invoice £75,000, any cost centre | Routes Tier 1 → Tier 2 → CFO (Tier 3) |
| Non-PO invoice £2,000 | Routes to AP Manager for Non-PO review first, then cost centre approver |
| Approver does not act within SLA | Escalation email sent to delegate; then to next tier after 1 additional day |
| Approver rejects with comment | Invoice returns to AP Specialist queue with rejection reason |
| Approver delegates to colleague | Invoice re-assigned; original approver's SLA clock resets for delegate |

---

## 9.8 Common Approval Configuration Mistakes

| Mistake | Impact | Fix |
|---|---|---|
| No delegates configured | Invoice stuck when approver is out of office | Configure delegates before go-live; verify at kickoff |
| DoA limits not reviewed by Finance | Wrong approvers signing off invoices | Always get written DoA sign-off before configuring |
| SLA too short (e.g., 1 day) | Constant escalations; approver frustration | Start with 3 business days; adjust based on data |
| Named-user routing instead of cost centre routing | Rule update required for every personnel change | Switch to cost centre responsible person routing |
| No Tier 2+ rule for high-value invoices | CFO-level invoices approved by managers | Ensure DoA thresholds are enforced at every tier |
| Reject doesn't require a comment | AP Specialist has no context to resolve | Make rejection comment mandatory |

---

**Next:** [10 — Supplier Configuration](./10-supplier-configuration.md)
