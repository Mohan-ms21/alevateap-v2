# 06 — Business Rules: Coding Rules

> **Version 1 Scope:** In Version 1, only **Coding Rules** are in scope under Business Rules. Auto-Approval Rules and Routing Rules are not available in this release.

Coding Rules are the automation engine that assigns GL accounts, cost centres, profit centres, tax codes, and other accounting dimensions to invoice lines — without manual intervention. A well-configured rule set is the primary driver of straight-through processing (STP) rate.

**Navigate to:** Business Rules → Coding Rules

---

## 6.1 How Coding Rules Work

When an invoice line is received, the system evaluates all active coding rules in priority order. The **first rule whose conditions are fully satisfied** wins and applies its coding assignment to the line.

```
Invoice line received
        │
        ▼
Rule 1: conditions met? ──Yes──▶ Apply coding from Rule 1 → STOP
        │ No
        ▼
Rule 2: conditions met? ──Yes──▶ Apply coding from Rule 2 → STOP
        │ No
        ▼
Rule 3: conditions met? ...
        │ No (no rules matched)
        ▼
Inherit from PO (if PO-backed) OR Flag for manual coding
```

Rules that are not matched fall through to the next rule. If no rule matches, the system either inherits coding from the PO (for PO-backed invoices) or queues the line for manual coding by an AP Specialist.

---

## 6.2 Rule Anatomy

Each coding rule has three sections:

### Conditions (When does this rule trigger?)

| Condition Type | Examples |
|---|---|
| **Supplier** | Specific supplier, supplier group, country of origin |
| **Invoice amount** | Net amount ≥ £X, amount range (£X–£Y) |
| **PO type** | Standard PO, Service PO, Blanket PO, Non-PO |
| **Invoice line type** | Item, Service, Freight, Tax |
| **Line description keyword** | Contains "software", "maintenance", "travel" |
| **Cost centre** | Specific cost centre or cost centre group |
| **Company code** | Specific legal entity |
| **Currency** | Specific transaction currency |
| **Tax code on invoice** | Specific tax code present |

Multiple conditions can be combined with **AND** (all must be true) or **OR** (any must be true) logic.

### Actions (What coding is applied?)

| Field | Options |
|---|---|
| GL Account | Set to specific account |
| Cost Centre | Set to specific cost centre, or inherit from PO, or inherit from invoice header |
| Profit Centre | Set to specific profit centre |
| Tax Code | Set to specific tax code |
| Internal Order | Set to specific order |
| WBS Element | Set to specific WBS element |
| Split coding | Define multi-line allocation (see Section 6.5) |

### Metadata

| Field | Description |
|---|---|
| Rule name | Descriptive internal name (e.g., "IT Software — Global") |
| Rule ID | Auto-assigned (e.g., BR-COD-001) — used in audit trail |
| Priority | Numeric — lower number = higher priority. Rule 1 is evaluated first. |
| Status | Active / Draft / Inactive |
| Effective dates | Optional — activate/deactivate rules on specific dates |

---

## 6.3 Building Your Initial Rule Set

### Step 1 — Analyse Historical Invoice Data

Before writing rules, analyse 6–12 months of historical invoice data to identify coding patterns. The goal is to cover the highest-volume spend categories first.

Recommended analysis:

| Analysis | What to Find |
|---|---|
| Top 10 GL accounts by invoice volume | Which accounts are used most frequently? |
| Top 10 suppliers by invoice volume | Do certain suppliers always code to the same account? |
| Invoice lines with consistent descriptions | Are there keyword patterns that predict GL account? |
| PO-backed vs non-PO split | What % of invoices have no PO to inherit coding from? |

> **Recommended target:** Your initial rule set should cover at least **70%** of expected invoice volume. The remaining 30% will be handled by PO inheritance or manual coding.

### Step 2 — Create Supplier-Specific Rules (Highest Precision)

Start with supplier-specific rules — they are the most precise and rarely produce incorrect coding.

**Example:** "All invoices from Microsoft Ireland map to GL 6200 (Software Licences)"

| Condition | Value |
|---|---|
| Supplier | Microsoft Ireland Operations Ltd |

| Action | Value |
|---|---|
| GL Account | 6200 — Software Licences |
| Tax Code | VAT-EU-B2B (reverse charge) |

### Step 3 — Create Category Rules (Medium Precision)

For spend categories where multiple suppliers code to the same account:

**Example:** "All travel invoices from any supplier"

| Condition | Value |
|---|---|
| Line description | Contains "travel" OR "hotel" OR "flights" OR "accommodation" |
| PO type | Non-PO |

| Action | Value |
|---|---|
| GL Account | 6300 — Business Travel |
| Tax Code | T1 — Standard Rate |

### Step 4 — Create Entity-Specific Rules

For company codes with unique accounting requirements:

**Example:** "Freight charges for German entity"

| Condition | Value |
|---|---|
| Line type | Freight |
| Company code | DE01 |

| Action | Value |
|---|---|
| GL Account | 7100 — Freight & Distribution (DE) |
| Tax Code | DE-STD (19%) |

### Step 5 — Create a Catch-All Rule (Lowest Priority)

Place a low-priority catch-all rule at the bottom of your rule set to handle any invoices that don't match more specific rules. This prevents lines from falling to the manual coding queue with no information.

**Example:** "Unclassified expenses — requires AP review"

| Condition | Value |
|---|---|
| (No conditions — matches everything) | — |

| Action | Value |
|---|---|
| GL Account | 9999 — Suspense / Unclassified |
| Flag for review | Yes — routes to AP Specialist queue |

> **Warning:** Do not use the catch-all rule as a substitute for proper coding rules. Monitor invoices hitting the catch-all rule daily during stabilisation and create specific rules to reclassify them.

---

## 6.4 Rule Priority Management

Priority determines the order in which rules are evaluated. Get this wrong and lower-priority rules can override more specific ones.

### Recommended Priority Structure

| Priority Range | Rule Type | Example |
|---|---|---|
| 1–20 | Supplier-specific + amount-specific | "Microsoft invoices > £10,000" |
| 21–50 | Supplier-specific | "All Microsoft invoices" |
| 51–100 | Category + entity-specific | "Software invoices — UK entity" |
| 101–200 | Category-level rules | "All software invoices — global" |
| 201–500 | Keyword / description-based | "Lines containing 'maintenance'" |
| 901–999 | Catch-all / fallback rules | "Everything else → Suspense" |

> **Best practice:** Leave gaps in priority numbering (e.g., 10, 20, 30 rather than 1, 2, 3). This allows you to insert new rules between existing ones without renumbering the entire set.

---

## 6.5 Split Coding Rules

Coding rules can distribute a single invoice line across multiple cost centres or GL accounts — useful for shared service costs or allocated expenses.

**Navigate to:** Business Rules → Coding Rules → [Rule] → Actions → Add Split

**Example:** "Office rent — split 60% Operations / 40% Finance"

| Distribution | GL Account | Cost Centre | Profit Centre | Allocation % |
|---|---|---|---|---|
| 1 | 6100 — Rent & Facilities | CC-3000 Operations | PC-3000 | 60% |
| 2 | 6100 — Rent & Facilities | CC-2000 Finance | PC-2000 | 40% |

> **Rule:** Split allocations must sum to exactly 100%. The system will not save a split rule that does not total 100%.

---

## 6.6 Testing Rules Before Activation

Always test new rules before setting them to Active.

### Using the Rule Simulator

1. Navigate to **Business Rules → Coding Rules → [Rule] → Test**
2. Select an invoice from your test set (or paste invoice line details)
3. Click **Run Simulation**
4. Review the proposed coding output
5. Verify the GL account, cost centre, and tax code are correct

### Testing Against Historical Data

For a more thorough test:
1. Export a sample of 20–50 historical invoices where you know the correct coding
2. Run the rule against each sample
3. Confirm the rule produces the expected coding for all samples
4. Look for false positives (rule matching when it shouldn't) and false negatives (rule not matching when it should)

---

## 6.7 Rule Governance and Ongoing Management

| Practice | Frequency | Owner |
|---|---|---|
| Review rules that have not fired in 60 days | Monthly | AP Manager |
| Review catch-all rule hits | Weekly (first 30 days), then Monthly | AP Specialist / AP Manager |
| Add new rules when new supplier categories emerge | As needed | AP Manager |
| Deactivate rules for discontinued suppliers or spend types | As changes occur | AP Manager |
| Annual review of all active rules | Annually | AP Manager + Finance |

> **Best practice:** When an AP Specialist manually codes an invoice line, Alevate AP can prompt them to save that coding pattern as a new rule. Encourage specialists to use this feature — it builds the rule set organically based on real invoice patterns.

---

## 6.8 Common Rule Mistakes to Avoid

| Mistake | Impact | Prevention |
|---|---|---|
| Rules too broad (e.g., matching on a single common keyword) | False positives — wrong coding applied | Combine multiple conditions; test thoroughly |
| Missing priority gaps | Can't insert rules without renumbering | Use intervals of 10 in priority numbering |
| No catch-all rule | Unmatched invoices sit uncoded with no context | Always have a low-priority catch-all |
| Catch-all codes to a real expense account | Incorrect coding posted to ERP | Catch-all must route to Suspense or flag for review |
| Effective date not set on seasonal rules | Rules fire year-round when only needed seasonally | Use effective date ranges on time-bound rules |
| No test before activation | Incorrect coding in production | Test every new rule before setting to Active |

---

**Next:** [07 — Invoice Processing Settings](./07-invoice-processing-settings.md)
