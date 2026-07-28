# 05 — Master Data Configuration

Master data is the foundation of automated invoice processing. Incomplete or inaccurate master data is the single most common cause of failed matches, incorrect coding, and exception backlogs. Invest time here — it pays dividends in straight-through processing rates.

**Navigate to:** Master Data (left navigation)

---

## 5.1 Master Data Overview

The Master Data hub is organised into four tabs:

| Tab | Contents |
|---|---|
| **Organization** | Legal entities and company codes |
| **Code Dimensions** | GL accounts, cost centres, profit centres, internal orders, WBS elements, UOM conversions |
| **Tax & Compliance** | Tax codes and rates |
| **Payment Reference** | Currencies, payment methods, payment terms |

Most data is synchronised automatically from your ERP (see [03 — ERP Integration](./03-erp-integration-setup.md)). However, you will need to supplement, validate, and occasionally correct synced data.

---

## 5.2 Organization — Legal Entities & Company Codes

**Navigate to:** Master Data → Organization

### What to configure

| Field | Description | Source |
|---|---|---|
| Legal entity name | Full registered name of the entity | ERP sync |
| Company code | ERP company code identifier | ERP sync |
| Country / jurisdiction | Used for tax code defaults and regulatory fields | ERP sync |
| Base currency | Primary reporting currency for this entity | ERP sync |
| Fiscal year variant | Determines posting period logic | ERP sync — verify manually |
| AP contact (default) | Shown on supplier-facing communications | Configure manually |

### Validation Checklist

- [ ] All entities in scope are present with correct company codes
- [ ] Each entity has the correct base currency assigned
- [ ] Entities not in AP scope are marked **Inactive** (prevents them from appearing in processing)
- [ ] Default AP contact is set for each entity (used in exception notifications to suppliers)

> **Best practice:** If you are a shared service centre processing for multiple entities, ensure each entity is correctly mapped to its own company code. Coding and posting errors caused by entity mismatches are extremely difficult to reverse after ERP posting.

---

## 5.3 Code Dimensions

**Navigate to:** Master Data → Code Dimensions

Code dimensions are the accounting objects used to code invoice lines. These must be complete and validated before coding rules or manual coding can function correctly.

### GL Accounts

| Setting | Recommendation |
|---|---|
| Sync all active expense accounts | **Yes** — include all P&L accounts used for AP coding |
| Include balance sheet accounts | **Only if required for down payments or accruals** |
| Account descriptions | Ensure descriptions are meaningful. Codes alone (e.g., "52010") are unusable for AP Specialists coding manually. Add descriptions if missing. |
| Mark preferred accounts | Flag the top 20 most-used GL accounts as "Preferred" — they appear at the top of selection lists in the workbench. |

**Accounts to review manually after ERP sync:**
- Accounts with no description text — add a description
- Accounts that are blocked in ERP but still synced — mark inactive in Alevate AP
- Suspense / clearing accounts — mark as restricted so AP Specialists cannot accidentally code to them

### Cost Centres

| Setting | Recommendation |
|---|---|
| Sync all active cost centres | **Yes** |
| Cost centre hierarchy | Visible in the selection dropdown — useful for large organisations. Verify the hierarchy matches your ERP cost centre structure. |
| Responsible person (manager) | Used by the approval routing engine to identify the cost centre owner as approver. **This field is critical — populate it for every cost centre in scope.** |
| Valid-from / valid-to dates | Ensure dated cost centres are not showing as active beyond their validity period. |

> **Best practice:** The "Responsible person" field on each cost centre is how the system identifies who should approve an invoice coded to that cost centre. If this field is empty, invoices will fall to the AP Manager's queue for manual routing, creating a bottleneck. Populate it for 100% of cost centres before go-live.

### Profit Centres

| Setting | Recommendation |
|---|---|
| Sync all active profit centres | **Yes** if profit centres are used for reporting/coding |
| Required field on invoice coding | Make mandatory only if required by your chart of accounts structure |

### Internal Orders

| Setting | Recommendation |
|---|---|
| Sync open orders only | **Yes** — closed internal orders should not be selectable for coding |
| Budget checking | If your ERP supports commitment management, ensure internal order budget status is synced |

### WBS Elements

| Setting | Recommendation |
|---|---|
| Sync open WBS elements | **Yes** |
| Project coding rule | If capital projects require specific GL accounts, configure a coding rule to enforce this |

### UOM Conversions

| Setting | Recommendation |
|---|---|
| Standard UOMs from ERP | Verify that unit-of-measure codes used on POs match those used on invoices (e.g., "EA" vs "EACH" vs "PC") |
| UOM mapping | Create conversion mappings for non-standard UOMs. Mismatched UOMs cause quantity variance exceptions even when quantities are equal. |

> **Common issue:** UOM mismatches are one of the top 5 sources of false quantity variance exceptions. Dedicate time to mapping supplier UOM formats to your ERP UOMs before go-live.

---

## 5.4 Tax & Compliance

**Navigate to:** Master Data → Tax & Compliance

### Tax Codes

| Field | Description | Validation |
|---|---|---|
| Tax code | ERP tax code identifier (e.g., `V1`, `I1`) | Must match ERP exactly |
| Description | Human-readable name (e.g., "Standard Rate 20%") | Required for AP Specialist selection |
| Tax rate % | Applied rate | Verify against current jurisdiction rates |
| Tax type | Input / Output / Exempt / Reverse charge | Must be correctly classified |
| Country / jurisdiction | Tax codes are often country-specific | Verify mapping |
| Default for invoice type | Set default tax codes per invoice type and country combination | Reduces manual selection |

### Tax Code Defaults

Configure default tax codes to minimise manual selection during invoice processing:

| Invoice Type + Country | Recommended Default |
|---|---|
| Standard goods invoice — domestic | Standard rate (e.g., 20% VAT) |
| Standard services invoice — domestic | Standard rate (e.g., 20% VAT) |
| Import goods invoice | Import VAT code or Reverse charge |
| EU goods (B2B) — where applicable | Zero-rated / Reverse charge |
| Exempt supplier categories | Exempt code |

> **Tax team sign-off required:** Have your Tax or Finance team validate every tax code configuration before go-live. Incorrect tax codes create postings that require manual correction in the ERP and may cause compliance issues.

---

## 5.5 Payment Reference Data

**Navigate to:** Master Data → Payment Reference

### Currencies

| Setting | Recommendation |
|---|---|
| Sync all currencies from ERP | **Yes** |
| Exchange rate source | Use your ERP as the source of truth for exchange rates — ensure daily sync is configured |
| Base currency per entity | Set at the entity level in Organization tab |

### Payment Methods

| Field | Description |
|---|---|
| Payment method code | ERP payment method code (e.g., `T` for bank transfer, `C` for cheque) |
| Description | Human-readable (e.g., "SEPA Credit Transfer") |
| Default method per supplier | Set on the supplier record — see [10 — Supplier Configuration](./10-supplier-configuration.md) |

### Payment Terms

| Field | Description |
|---|---|
| Payment terms code | ERP code (e.g., `N30` for net 30 days) |
| Description | Human-readable (e.g., "Net 30 days from invoice date") |
| Due date calculation | Invoice date + net days; or End of month + net days — verify matches ERP logic |
| Early payment discount | Capture discount % and discount deadline if applicable |

> **Best practice:** Verify that Alevate AP's due date calculation matches your ERP's due date logic exactly. Discrepancies cause incorrect "Overdue" flags in the invoice queue and may affect payment scheduling.

---

## 5.6 Master Data Maintenance During Operations

Master data is not a "set and forget" configuration. Establish these ongoing maintenance practices:

| Activity | Frequency | Owner |
|---|---|---|
| Review new GL accounts added in ERP | Monthly | MDM Specialist |
| Review cost centre changes (new, reorganised, closed) | Monthly | MDM Specialist |
| Update cost centre responsible persons after org changes | As changes occur | AP Manager / MDM Specialist |
| Validate tax codes after budget / rate changes | Before each fiscal year | Tax Team |
| Review and deactivate unused suppliers | Quarterly | MDM Specialist |
| Audit for missing cost centre responsible persons | Monthly | AP Manager |

---

**Next:** [06 — Business Rules — Coding Rules](./06-business-rules-coding-rules.md)
