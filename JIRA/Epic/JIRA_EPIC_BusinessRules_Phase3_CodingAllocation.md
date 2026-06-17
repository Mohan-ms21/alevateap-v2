# Epic: Business Rules — Phase 3: Coding & Allocation

---

## Document Information

| Attribute | Value |
|-----------|-------|
| Version | 1.0 |
| Last Updated | June 17, 2026 |
| Status | Draft |
| Owner | AP Automation Product Team |

---

## Linked PRD

JIRA/PRD/JIRA_PRD_BusinessRules_Phase3_CodingAllocation.md

## Linked Prototype

https://workspace.mohanrajasivaku.replit.app/settings/business-rules/coding-allocation

---

## Scope Note

This Epic covers Phase 3 of the Business Rules engine — Coding & Allocation Rules. These rules govern how GL accounts, cost centres, profit centres, tax codes, and other ERP coding dimensions are automatically assigned to invoice lines after matching is complete. This phase bridges AP processing and ERP posting by ensuring every invoice line carries correct, consistent coding before it enters the approval workflow.

---

## Section 1: Feature Overview

Coding & Allocation Rules are the mechanism by which Alevate AP automatically assigns ERP coding dimensions to invoice lines — eliminating the manual GL coding step that consumes significant AP Specialist time today. AP Administrators define condition-action rules: "if the supplier is in Category X and the line description contains 'freight', assign GL Account 5200, Cost Centre CC-LOGISTICS." Rules can be layered by priority, scoped to entities, and configured to split a single invoice line across multiple cost centres or GL accounts by percentage. This creates a repeatable, auditable coding discipline that feeds correct data to the ERP posting step every time.

---

## Section 2: Business Scenario

Today, AP Specialists manually code every invoice line — selecting a GL account and cost centre from ERP dropdowns based on their knowledge of the chart of accounts and the nature of the purchase. This is slow, inconsistent between team members, and prone to miscoding — particularly for suppliers that span multiple spend categories. Month-end close is delayed while controllers correct miscoded invoices.

With Coding & Allocation Rules, the most common coding patterns are encoded once by the AP Manager or Controller. A freight charge from a logistics supplier is automatically coded to the Freight GL account and the Logistics cost centre every time. Only invoices with unusual or ambiguous lines require manual coding, and those are flagged for review. The coding applied by a rule is traceable: the Invoice Detail view shows which rule assigned each code, giving controllers full transparency and audit coverage.

---

## Section 3: Key Requirements / Flows

### Coding Rule Structure

1. Each Coding & Allocation Rule shall consist of:
   - **Rule Name** — free text, required, unique.
   - **Description** — optional free text.
   - **Conditions** — one or more conditions (AND/OR logic) drawn from: Supplier, Supplier Category, Line Description (Contains / Starts With / Ends With / Equals), Line Amount (>, <, =, range), GL Account (if partially extracted), Document Type, and Entity.
   - **Actions** — one or more coding assignments applied when all conditions are met:
     - Assign GL Account
     - Assign Cost Centre
     - Assign Profit Centre
     - Assign Tax Code
     - Assign WBS Element (SAP-specific)
     - Assign Project Code (Oracle / NetSuite-specific)
     - Assign Financial Dimension (D365-specific)
   - **Priority** — integer, controls execution order when multiple rules match.
   - **Scope** — Global or Entity-specific.
   - **Active / Inactive** toggle.

---

### Allocation Splitting

2. A single rule Action can include a **Split Allocation**, distributing a single invoice line amount across multiple cost centres, GL accounts, or profit centres by percentage. The sum of split percentages must equal 100%.
3. Split allocations shall generate multiple ERP posting lines for a single invoice line, each carrying the allocated percentage of the line amount.
4. Users can define up to 10 split allocations per rule action.

---

### Rule Execution Logic

5. When multiple rules match an invoice line, the rule with the lowest Priority integer (highest priority) shall execute first. Each rule shall have the option to **Stop After Match** (preventing lower-priority rules from also applying to the same line) or **Continue** (allowing rule chaining).
6. When no rule matches an invoice line, the line shall be flagged as **Uncoded** and routed to the configured Exception Assignee for manual coding. Uncoded lines shall not block other coded lines from proceeding.
7. Coding applied by a rule shall be recorded on the invoice line with a label indicating the rule name that assigned it. Manual overrides of rule-assigned codes by AP Specialists shall be logged in the invoice audit trail.

---

### Manual Coding Override

8. AP Specialists can manually override any rule-assigned coding dimension directly in the Invoice Detail view (Coding tab). Manual overrides shall be logged with the user, timestamp, old value, and new value.
9. If the coding is overridden by an AP Specialist after rule assignment, the "coded by rule" label on the line shall update to "Manually coded — override" to indicate the departure from rule assignment.

---

### Rule Testing

10. Users can test a Coding Rule against a selected invoice or a manually entered set of line values. The test result shall show which conditions matched, which actions would be applied, and whether a split allocation would be generated.

---

### Rule Audit Trail

11. Every create, edit, activate, deactivate, and delete action on a Coding Rule shall generate an entry in the Business Rules Audit Trail.

---

## Section 4: Acceptance Criteria

### Rule Creation and Conditions

1. Creating a rule with one or more conditions (AND/OR) and one or more actions saves correctly. The rule appears in the list with correct Name, Condition count, Action count, Scope, Priority, and Status.
2. Condition types (Supplier, Category, Description, Amount, Document Type, Entity) each function correctly in isolation and in combination with AND/OR logic.
3. Saving a rule with a duplicate name within the same scope returns a "Rule name already exists" error and blocks save.

### Split Allocation

4. A split allocation across two or more cost centres/GL accounts where the sum equals exactly 100% saves correctly and generates the correct number of ERP posting lines when the rule fires.
5. Saving a split allocation where the sum does not equal 100% returns a validation error "Allocations must sum to 100%" and blocks save.
6. Rules with up to 10 split allocations save and execute correctly.

### Rule Execution

7. When two rules both match an invoice line and the higher-priority rule has "Stop After Match" enabled, only the higher-priority rule's actions are applied.
8. When an invoice line matches no rule, the line is flagged as Uncoded, and an exception is routed to the configured assignee. Other lines on the same invoice that were coded proceed normally.
9. The Invoice Detail view displays the rule name that assigned each coding dimension on each line.

### Manual Override

10. An AP Specialist can override a rule-assigned GL Account, Cost Centre, or other coding dimension in the Invoice Detail view. The override is logged in the audit trail with old value, new value, user, and timestamp.
11. After a manual override, the line label updates to "Manually coded — override."

### Rule Testing

12. Testing a rule against a sample invoice returns a result within 5 seconds showing which conditions matched (or did not match) and what actions would be applied.

### Audit Trail

13. Every rule creation, edit, status toggle, and deletion generates an Audit Trail entry with the correct timestamp, user, rule name, action, and before/after values.

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | June 17, 2026 | Product Team | Initial Epic — Coding Rule structure (conditions with AND/OR logic, multi-action coding assignments across GL Account / Cost Centre / Profit Centre / Tax Code / WBS / Project Code / Financial Dimension), Split Allocation (up to 10 splits, percentage-based, must sum to 100%), rule execution with Priority ordering and Stop After Match / Continue, Uncoded line exception routing, Manual Coding Override with audit logging, rule testing against sample invoices, Business Rules Audit Trail. |

---

> **Out of scope for this Epic:** ERP chart of accounts management (read from ERP via integration); AI-suggested coding (covered under AI Agents mode); budget checking and overrun alerts (covered in Master Data — Cost Centres); contract line-item coding mapping.
