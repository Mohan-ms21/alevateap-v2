# 03 — ERP Integration Setup

Alevate AP connects to your ERP system to synchronise master data (suppliers, POs, GL accounts, cost centres) and to push posting-ready invoices back after approval. This is the foundational configuration step — all other modules depend on clean ERP data.

**Navigate to:** Settings → ERP Integration

---

## 3.1 Supported ERP Systems

| ERP System | Connection Method | Notes |
|---|---|---|
| SAP S/4HANA / ECC | REST API / BAPI | Preferred — full bidirectional sync |
| Oracle Fusion / EBS | REST API | Full bidirectional sync |
| Microsoft Dynamics 365 | REST API (OData) | Full bidirectional sync |
| NetSuite | SuiteQL / REST API | Full bidirectional sync |
| Other (CSV/SFTP) | File-based import | Manual or scheduled file drop |

> **Best practice:** Use the native API integration where possible. File-based imports are supported but require a manual trigger or scheduled SFTP job and introduce data latency.

---

## 3.2 Connecting Your ERP

### Step 1 — Select Your ERP

1. Go to **Settings → ERP Integration → Inbound API**
2. Select your ERP system from the dropdown
3. Choose your ERP version

### Step 2 — Enter API Credentials

Provide the following (exact fields depend on ERP system):

| Field | Description |
|---|---|
| Base URL / Host | Your ERP API endpoint (e.g., `https://erp.yourcompany.com/api`) |
| Client ID | OAuth 2.0 client ID or service account username |
| Client Secret / Password | Stored securely — never displayed after save |
| Authentication Method | OAuth 2.0 (recommended) / Basic Auth / API Key |
| SSL Certificate | Upload if your ERP uses mutual TLS |

> **Security note:** Alevate AP stores all credentials in an encrypted secrets vault. Credentials are never logged or transmitted in plain text. Use a dedicated service account with read-only access to master data objects and write access only to the invoice/posting endpoints.

### Step 3 — Test the Connection

Click **Test Connection**. You should see:

- ✅ **Connection successful** — proceed to import filters
- ❌ **Authentication failed** — verify credentials and API endpoint URL
- ❌ **Timeout** — check firewall rules; the Alevate AP IP range may need whitelisting

**Alevate AP outbound IPs to whitelist:**  
Contact your implementation representative for the current IP range for your region.

---

## 3.3 Configure Import Filters

Import filters tell Alevate AP which data to pull from your ERP. Filtering reduces noise and prevents irrelevant entities from appearing in the system.

**Navigate to:** Settings → ERP Integration → Import Filters

### Company Code / Legal Entity Filter

| Setting | Recommendation |
|---|---|
| Select entities | Select only entities that are in scope for AP automation. Exclude entities with manual-only AP processes. |
| Include inactive entities | Set to **Off** unless you need historical data from deactivated entities. |

### Document Type Filter (POs & Invoices)

| Setting | Recommendation |
|---|---|
| PO types to sync | Include: Standard PO, Blanket PO, Service PO. Exclude: Internal orders, SRM-only POs unless used for matching. |
| Invoice document types | Include all vendor invoice types relevant to AP. |

### Supplier/Vendor Filter

| Setting | Recommendation |
|---|---|
| Sync all active vendors | **On** (recommended) — ensures no matching failures due to missing supplier records. |
| Exclude one-time vendors | **Off** — one-time vendors should still be present for invoice matching even if not a standing master record. |
| Blocked/deleted vendors | Set to **Off** — prevents blocked vendors from being selectable during processing. |

### Master Data Objects to Sync

Ensure the following objects are enabled for sync:

| Object | Required | Recommended |
|---|---|---|
| GL Accounts (Chart of Accounts) | ✅ Yes | Sync all active accounts |
| Cost Centres | ✅ Yes | Sync all active cost centres |
| Profit Centres | ✅ Yes | Sync all active profit centres |
| WBS Elements | If used | Sync only open WBS elements |
| Internal Orders | If used | Sync only active internal orders |
| Tax Codes | ✅ Yes | Sync all active tax codes |
| Currencies | ✅ Yes | Sync all currencies used in POs/invoices |
| Payment Terms | ✅ Yes | Required for due date calculation |
| Payment Methods | ✅ Yes | Required for payment scheduling |
| Purchase Orders (open) | ✅ Yes | Open POs only; closed POs can be excluded |
| Goods Receipts | ✅ Yes | Required for 3-way matching |
| Vendors / Suppliers | ✅ Yes | All active vendors |

---

## 3.4 Configure Sync Schedule

**Navigate to:** Settings → ERP Integration → Sync Schedule

| Data Type | Recommended Frequency | Rationale |
|---|---|---|
| Purchase Orders | Every 2 hours | POs are created/modified frequently by buyers |
| Goods Receipts | Every 1 hour | GR confirmation is on the critical path for 3-way match |
| Supplier Master | Daily (overnight) | Low change frequency; overnight avoids peak hours |
| GL Accounts / Cost Centres | Daily (overnight) | Low change frequency |
| Tax Codes | Weekly | Rarely changes; weekly is sufficient |
| Currencies / Payment Terms | Daily | Exchange rates may update daily |

> **Best practice:** Set PO and GR sync to run at least hourly during business hours. Invoices that are waiting on a GR confirmation will be held in the "Awaiting Service Entry" state until the next sync — a 2-hour delay directly impacts processing SLAs.

### Manual Sync

You can trigger an on-demand sync at any time via **Settings → ERP Integration → Sync Now**. Use this after a bulk ERP data load or when a specific PO is urgently needed.

---

## 3.5 Validate the Initial Data Sync

After the first sync, perform the following checks before proceeding:

### Supplier Validation

1. Navigate to **Master Data → Suppliers**
2. Confirm total supplier count matches your ERP export
3. Spot-check 10 suppliers: verify name, tax ID, payment terms, and bank details
4. Check for duplicate supplier records (same tax ID, different name formats)

### GL Account Validation

1. Navigate to **Master Data → Code Dimensions → GL Accounts**
2. Confirm total account count matches your chart of accounts
3. Verify account descriptions are human-readable (some ERPs export codes only)
4. Flag any accounts that should be excluded from AP coding (e.g., balance sheet accounts not used for expenses)

### PO Validation

1. Navigate to **Master Data → Purchase Orders**
2. Confirm open PO count aligns with your ERP open PO report
3. Check that PO line amounts and open quantities are correct
4. Verify that GRs are linked correctly to their PO lines

### Common Sync Issues

| Issue | Likely Cause | Resolution |
|---|---|---|
| Supplier count lower than expected | Import filter excludes certain vendor account groups | Adjust vendor filter; re-sync |
| GL accounts missing descriptions | ERP exports short code only | Add descriptions manually in Master Data hub or adjust API field mapping |
| POs missing from Alevate AP | PO type excluded from filter, or PO is in a different company code | Adjust import filters; re-sync |
| GRs not linked to POs | ERP document numbering mismatch | Check PO reference field mapping in ERP integration settings |
| Duplicate suppliers | Name format differences in ERP | Use supplier deduplication tool in Master Data → Suppliers |

---

## 3.6 ERP Writeback (Posting)

When an invoice completes the approval workflow, Alevate AP writes the posting document back to your ERP. Configure the writeback settings before going live:

**Navigate to:** Settings → ERP Integration → Outbound / Posting

| Setting | Recommendation |
|---|---|
| Posting mode | **Automatic** — post immediately on final approval (recommended for high volume). **Manual** — AP Specialist triggers posting (use if a review step is needed before ERP posting). |
| Target document type in ERP | Map to your standard vendor invoice document type (e.g., `RE` in SAP) |
| Posting date logic | **Invoice date** (recommended) or **Processing date** |
| Error handling | Route failed postings to AP Manager inbox with full error detail |
| Posting confirmation sync | **On** — sync the ERP posting document number back to Alevate AP for audit trail |

> **Best practice:** Use automatic posting for standard invoices and manual posting for high-value invoices (above a configurable threshold) as an additional control. This reduces posting errors while maintaining oversight on large transactions.

---

## 3.7 ERP Integration Health Monitoring

Check the integration health periodically:

**Navigate to:** Settings → ERP Integration (status indicator on the main card)

| Indicator | Meaning |
|---|---|
| 🟢 Active | Last sync completed successfully |
| 🟡 Warning | Last sync completed with non-critical errors (some records skipped) |
| 🔴 Error | Last sync failed — check error log and re-run |
| ⚪ Inactive | Sync has not run — check schedule configuration |

Set up email alerts to the AP Manager for any 🔴 Error states so issues are caught before they impact invoice processing.

---

**Next:** [04 — Users, Roles & Permissions](./04-users-roles-permissions.md)
