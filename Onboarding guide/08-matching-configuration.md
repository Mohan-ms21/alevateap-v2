# 08 — Matching Configuration

Matching is the process of reconciling an invoice line against its corresponding purchase order line and, in the case of 3-way matching, a goods receipt or service entry. Correctly configured matching is what separates automated AP from manual AP — get this right and the majority of your invoices will flow through without human intervention.

---

## 8.1 Matching Models

Alevate AP supports two matching models. The model is set per invoice type and can be overridden at the PO level.

| Model | How It Works | When to Use |
|---|---|---|
| **2-Way Match** | Invoice ↔ PO line only. Confirms quantity and price against the PO — no goods receipt required. | Service POs · Blanket POs · Recurring invoices · Low-risk suppliers with established relationships |
| **3-Way Match** | Invoice ↔ PO line ↔ Goods Receipt / Service Entry. All three must align within tolerance before the invoice can proceed. | Goods-based POs · High-value invoices · Any invoice where physical delivery must be confirmed before payment |

> **Best practice:** Default to 3-way matching for all goods-based POs. It is the strongest financial control available in AP — do not relax it without documented business justification from Finance leadership. Apply 2-way matching only for service POs and invoices from trusted, high-volume suppliers with a proven record.

---

## 8.2 Configuring the Matching Model

**Navigate to:** Settings → Global Settings → Processing Defaults → Matching

### Global Defaults

| Setting | Recommendation |
|---|---|
| Default matching model | **3-Way** (override to 2-Way at PO or supplier level as needed) |
| GR required before coding | **Yes** for 3-way match types — invoice is held at "Awaiting Service Entry" until GR is confirmed |
| Match at header vs line level | **Line level** — always match at line level for precision. Header-level matching misses partial delivery scenarios. |

### Per-Invoice-Type Overrides

| Invoice / PO Type | Recommended Model |
|---|---|
| Standard Goods PO | 3-Way |
| Service PO | 2-Way |
| Blanket PO call-off | 2-Way |
| Consignment / framework | 2-Way |
| Non-PO invoice | N/A — no matching, route to coding |
| Recurring (utilities, rent) | 2-Way or matching bypass with coding rule |

---

## 8.3 Tolerance Configuration

Tolerances define the acceptable variance between the invoice value and the PO value before an exception is raised. Setting tolerances correctly balances automation rate against financial control.

**Navigate to:** Settings → Global Settings → Processing Defaults → Tolerance

### Price Tolerance

| Setting | Description | Recommendation |
|---|---|---|
| **Tolerance type** | Percentage, absolute amount, or both | Use **both** — % prevents large absolute variances on small invoices; absolute cap prevents proportionally small but large absolute variances on high-value invoices |
| **Tolerance %** | e.g., 3% — invoice unit price can be 3% above or below PO unit price | Start at **2–3%** for most categories. Tighten to 1% for high-value capital goods. |
| **Absolute tolerance cap** | e.g., £500 — even if within %, if variance exceeds this amount, flag it | Set to your organisation's materialitythe threshold for Finance sign-off |
| **Below-tolerance action** | Invoice proceeds automatically | — |
| **Above-tolerance action** | Route to AP Manager / Buyer for review | — |

**Recommended starting tolerances by category:**

| Invoice Category | Price Tolerance % | Absolute Cap |
|---|---|---|
| General goods and services | 3% | £500 |
| Capital / high-value goods | 1% | £250 |
| Utilities and recurring services | 5% | £100 |
| Freight and logistics | 5% | £200 |
| Professional services (project) | 0% | £0 (exact match required) |

### Quantity Tolerance

| Setting | Description | Recommendation |
|---|---|---|
| **Quantity tolerance %** | Allowable over/under-invoicing on units | **0% is recommended** as a starting point. Quantity variances should almost always be reviewed — they indicate delivery discrepancies. |
| **Partial delivery policy** | Allow invoices for partial deliveries against a PO line | **Yes** — common in goods supply. Invoice quantity must not exceed received quantity. |
| **Over-delivery tolerance** | Allow invoices up to X% more than received quantity | **0%** — do not allow invoicing above confirmed receipt without AP Manager approval |

> **Best practice:** Never set quantity tolerance above 0% without explicit sign-off from Finance. Over-invoicing against quantity is a material risk — AP must always verify that invoice quantity ≤ received quantity.

### Amount-Level Tolerance vs Line-Level Tolerance

Configure tolerances to apply at the **line level**, not the header. Header-level tolerance allows variances on individual lines to offset each other, which masks coding errors and duplicate line risks.

---

## 8.4 Matching Logic — How the System Matches

Understanding how the system attempts to match an invoice helps you configure it correctly and diagnose failures.

### Matching Sequence

```
Step 1: Match by PO Number
   Invoice header PO reference → linked to specific PO
   
Step 2: Match by PO Line Reference
   Invoice line PO line ref → specific PO line (preferred)
   Fallback: match by material number, description, or amount proximity
   
Step 3 (3-Way only): Match to Goods Receipt / Service Entry
   PO line → open GR lines for that PO line
   Match by quantity and date proximity
   
Step 4: Variance Check
   Price variance = |Invoice unit price − PO unit price| / PO unit price
   Quantity variance = Invoice quantity − GR quantity
   Apply tolerance rules → Pass or Exception
```

### When Automatic Matching Fails

| Reason | What AP Sees | Action |
|---|---|---|
| PO number not on invoice | No PO reference — cannot auto-match | AP Specialist searches PO Candidates in workbench |
| PO number on invoice doesn't exist in system | "PO Not Found" exception | Check ERP sync; verify PO is in scope for sync |
| Invoice quantity > GR quantity | Quantity variance exception | AP contacts supplier or waits for additional GR |
| Price outside tolerance | Price variance exception | AP reviews with buyer; obtains approval or queries supplier |
| Multiple POs match the invoice | Candidates presented for manual selection | AP selects correct PO from candidates list |
| GR not yet received (3-way) | "Awaiting Service Entry" hold | AP monitors; invoice auto-releases when GR is confirmed |

---

## 8.5 The Match & Code Workbench

When an invoice cannot be fully auto-matched, it is presented to AP Specialists in the **Match & Code Workbench** for manual review and resolution.

### Workbench Panels

| Panel | Purpose |
|---|---|
| **Invoice Lines** | Left panel — lists all lines on the invoice. Select a line to review its match and coding. |
| **PO Match** | Top-right — shows current match, PO candidates, receipts, and PO history for the selected line. |
| **Coding & Allocation** | Bottom — shows coding distributions for the selected line. Add, split, edit, or clear distributions. |

### Workbench Actions Available to AP Specialists

| Action | When to Use |
|---|---|
| **Replace Match** | Current PO match is incorrect — search and select a different PO line |
| **Unmatch** | Remove the current PO match entirely (use when invoice is Non-PO) |
| **Split Match** | Invoice line is partially covered by multiple PO lines — split across them |
| **View PO** | Review full PO header details and open quantities |
| **Apply Coding Rules** | Re-run the coding rules engine on a line (use after updating master data or rules) |
| **Validate** | Validate all coding against ERP master data before saving |
| **Save** | Stage changes — they are not final until Save is clicked |
| **Undo** | Revert unstaged changes |

---

## 8.6 Non-PO Invoice Handling

Non-PO invoices do not have a purchase order to match against. They require a coding policy.

**Navigate to:** Settings → Global Settings → Processing Defaults → Non-PO Invoices

| Setting | Options | Recommendation |
|---|---|---|
| Non-PO invoice action | Accept → code manually / Accept → apply coding rules / Hold for approval / Reject | **Accept → apply coding rules** for known spend categories; **Hold for approval** for unknown suppliers or large amounts |
| Non-PO spend threshold | Amount above which additional approval is required | Set based on your DoA matrix — e.g., all non-PO invoices >£1,000 require manager approval |
| Non-PO justification field | Require AP Specialist to enter a business reason | **Yes** — creates an audit trail and encourages PO compliance |
| Supplier must exist in master | Invoice rejected if supplier not in master | **Yes** — prevents invoices from unknown vendors entering the workflow |

> **Best practice:** Treat non-PO invoices as an exception, not a standard workflow. High non-PO invoice rates indicate a procurement compliance issue — report on non-PO spend weekly and work with Procurement to drive PO-first purchasing.

---

**Next:** [09 — Approvals & Delegation of Authority](./09-approvals-delegation-of-authority.md)
