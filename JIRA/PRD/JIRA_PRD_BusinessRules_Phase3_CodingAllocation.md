# PRD: Business Rules — Phase 3: Coding & Allocation

---

## Document Header

| Field | Value |
|-------|-------|
| Feature Name | Business Rules — Phase 3: Coding & Allocation |
| Epic Reference | AP2.0-EPIC-BusinessRules-Phase3-CodingAllocation (JIRA/Epic/JIRA_EPIC_BusinessRules_Phase3_CodingAllocation.md) |
| Prototype Reference | https://workspace.mohanrajasivaku.replit.app/settings/business-rules/coding-allocation |
| PRD Version | v1.0 |
| Author | Product Owner |
| Approved by | Mohan |
| Status | Draft |
| Date | June 17, 2026 |
| Engineering Counterpart | Kaushal |

---

## Section 1 — Feature Overview

Coding & Allocation Rules are the mechanism by which Alevate AP automatically assigns ERP coding dimensions — GL accounts, cost centres, profit centres, tax codes, and ERP-specific fields (WBS Elements, Project Codes, Financial Dimensions) — to invoice lines after matching is complete. AP Administrators define condition-action rules: when a specified set of conditions is met (supplier category, line description contains a keyword, invoice entity), the rule assigns the appropriate coding. Rules support percentage-based split allocations across multiple cost centres or GL accounts. The coding layer ensures every invoice line carries correct, consistent ERP coding before it enters the approval workflow — replacing the manual GL coding step that consumes significant AP Specialist time and produces inconsistent results.

---

## Section 2 — Open Questions

| # | Question | Owner | Target Date | Status |
|---|----------|-------|-------------|--------|
| 1 | Should Coding Rules support conditions based on PO line coding (e.g., inherit GL Account from the PO line)? If so, what happens when the PO line has no coding? | Mohan | TBD | Open |
| 2 | Should the "Stop After Match" vs. "Continue" behaviour be set per-rule or at the global rule engine level? | Mohan | TBD | Open |
| 3 | When a split allocation is defined (e.g., 60/40 across two cost centres), should the split apply to the gross line amount or the net amount (after tax)? | Mohan | TBD | Open |
| 4 | Should manual coding overrides by AP Specialists trigger the Approval Restart policy (if GL Account change is a restart trigger in Global Settings), or are rule overrides exempt from restart? | Mohan | TBD | Open |
| 5 | Should the Coding Rules support time-bound rules (active only during a specific date range, e.g., a project cost centre active only for Q3)? | Mohan | TBD | Open |

---

## Section 3 — Business Scenario

**Current state:** AP Specialists manually code every invoice line — selecting a GL account and cost centre from ERP dropdown lists based on their knowledge of the chart of accounts, the nature of the purchase, and the relevant business unit. This is time-consuming (3–8 minutes per invoice for multi-line invoices), inconsistent between team members, and prone to miscoding — particularly for suppliers that span multiple spend categories. Month-end close is routinely delayed while Finance Controllers correct miscoded invoices in the ERP.

**Who the users are:** AP Administrators and Finance Controllers configure Coding Rules — encoding the organisation's coding conventions once. AP Specialists process Uncoded Line exceptions for invoices where no rule matched, coding these manually. Finance Controllers review coding accuracy and audit the rule application log when investigating posting discrepancies.

**Trigger:** An invoice passes the Matching phase (Phase 2). The Coding Engine evaluates all active Coding Rules against each invoice line. Matched rules apply their coding actions. Lines with no matching rule are flagged as Uncoded and routed for manual coding.

**End state:** The vast majority of invoice lines are coded automatically by rules — no AP Specialist intervention required. The coding applied to each line is fully traceable: the Invoice Detail view identifies the rule name that assigned each dimension. Manual overrides are logged with the user and reason. Uncoded exceptions are the exception, not the rule.

---

## Section 4 — Key Requirements / Flows

---

### Flow 1 — Creating a Coding Rule with Multiple Conditions

**Requirement:** AP Administrators create rules that match specific invoice characteristics and assign coding dimensions accordingly.

**Flow Steps:**

1. Administrator navigates to Settings → Business Rules → Phase 3: Coding & Allocation.
2. The Coding Rules list shows all existing rules with Name, Condition count, Action count, Scope, Priority, and Status.
3. Administrator clicks **Add Rule**. The rule builder drawer opens.
4. Administrator configures:
   - **Rule Name:** "IT Subscriptions — SaaS Coding"
   - **Conditions (AND):**
     - Supplier Category **Is** "Software & Technology"
     - Line Description **Contains** "subscription"
   - **Actions:**
     - GL Account = 6200 (Software Subscriptions)
     - Cost Centre = CC-IT-OPS
     - Tax Code = INPUT-STD
   - **Priority:** 10
   - **Stop After Match:** Yes
   - **Scope:** Global
5. Administrator saves. The rule is Active and appears in the list.
6. The next invoice from a SaaS vendor with a "Monthly subscription" line item is coded automatically: GL 6200, CC-IT-OPS, Tax Code INPUT-STD.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/settings/business-rules/coding-allocation

---

### Flow 2 — Creating a Rule with Split Allocation

**Requirement:** AP Administrators can split a single invoice line amount across multiple cost centres by percentage.

**Flow Steps:**

1. Administrator creates a rule:
   - **Rule Name:** "Office Rent — Shared Cost Centre Split"
   - **Condition:** Supplier **Is** "Metro Properties Ltd"
   - **Actions (Split Allocation):**
     - 40% → GL 5100, Cost Centre CC-SALES
     - 35% → GL 5100, Cost Centre CC-MARKETING
     - 25% → GL 5100, Cost Centre CC-OPERATIONS
   - **Priority:** 5
2. Administrator attempts to save with percentages summing to 99%. An error appears: "Allocations must sum to 100%." Administrator corrects to 40/35/25 = 100% and saves.
3. The next invoice from Metro Properties Ltd — say, a $10,000 rent invoice — is split automatically:
   - Posting Line 1: $4,000 to GL 5100 / CC-SALES
   - Posting Line 2: $3,500 to GL 5100 / CC-MARKETING
   - Posting Line 3: $2,500 to GL 5100 / CC-OPERATIONS
4. The Invoice Detail view shows all three posting lines as children of the original invoice line, each labelled with the rule name.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/settings/business-rules/coding-allocation

---

### Flow 3 — Uncoded Line Exception

**Requirement:** When no Coding Rule matches an invoice line, the line is flagged as Uncoded and an AP Specialist manually codes it.

**Flow Steps:**

1. Invoice INV-3412 has 3 lines. Lines 1 and 2 are coded by existing rules. Line 3 — "Site survey fee" — matches no active Coding Rule.
2. Line 3 is flagged as Uncoded. An Uncoded Line exception is routed to the AP Specialist (role).
3. AP Specialist opens the exception in the Resolution Center. The exception detail shows the line description, amount, and a note: "No coding rule matched this line. Manual coding required."
4. AP Specialist opens the Invoice Detail → Line 3 coding fields. They select GL Account = 7100 (Professional Services), Cost Centre = CC-FACILITIES. Clicks Save.
5. The line label updates to "Manually coded." Lines 1, 2, and 3 all proceed to Phase 4.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/resolution-center

---

### Flow 4 — Testing a Coding Rule

**Requirement:** AP Administrators test a Coding Rule against a real or synthetic invoice before activating it.

**Flow Steps:**

1. Administrator selects the "IT Subscriptions — SaaS Coding" rule and clicks **Test Rule**.
2. A dialog opens. Administrator selects Invoice INV-3298 (a SaaS vendor monthly subscription invoice).
3. Administrator clicks **Run Test**. Result:
   - Condition 1: Supplier Category = "Software & Technology" — **MATCHED**
   - Condition 2: Line Description contains "subscription" — **MATCHED**
   - Actions to apply: GL Account = 6200, Cost Centre = CC-IT-OPS, Tax Code = INPUT-STD
   - Split Allocation: N/A
   - Stop After Match: Yes — no lower-priority rules would be evaluated for this line.
4. Administrator is satisfied — activates the rule.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/settings/business-rules/coding-allocation

---

## Section 5 — Acceptance Criteria

### Rule Creation

- [ ] Creating a Coding Rule with at least one condition (AND logic) and at least one action saves correctly. The rule appears in the list with correct Name, Condition count, Action count, Priority, Scope, and Status.
- [ ] The condition types (Supplier, Supplier Category, Line Description, Line Amount, GL Account, Document Type, Entity) all render correct input controls and evaluate correctly when a rule fires.
- [ ] Saving a rule with a duplicate Name within the same scope returns "Rule name already exists" and blocks save.
- [ ] Condition AND/OR toggle correctly applies AND logic (all conditions must match) or OR logic (any condition matches).

### Split Allocation

- [ ] A split allocation where percentages sum to exactly 100% saves correctly.
- [ ] A split allocation where percentages do not sum to 100% shows validation error "Allocations must sum to 100%" and blocks save.
- [ ] A rule with a split allocation generates the correct number of ERP posting lines (one per split) with the correct percentage of the line amount on each.
- [ ] Split allocations with up to 10 splits save and execute without error.

### Rule Execution

- [ ] When two rules match an invoice line and the higher-priority rule has "Stop After Match" enabled, only the higher-priority rule's actions are applied. The lower-priority rule is not evaluated for that line.
- [ ] When "Continue" is set, both matching rules apply their actions to the line. If both rules assign the same coding dimension, the higher-priority rule's value takes precedence.
- [ ] When no rule matches an invoice line, the line is flagged Uncoded. An Uncoded Line exception is created in the Resolution Center and routed to the configured assignee.
- [ ] Lines matched by rules on the same invoice as an Uncoded line still advance to Phase 4. Only the Uncoded line is held.

### Rule Label on Invoice Line

- [ ] The Invoice Detail view displays the rule name that assigned each coding dimension on each line. The label reads: "Coded by: [Rule Name]."
- [ ] After a manual override, the label reads: "Manually coded — override" with the overriding user's name and timestamp on hover.

### Manual Override

- [ ] An AP Specialist can modify any rule-assigned coding dimension in the Invoice Detail view. The change is logged in the invoice audit trail with old value, new value, user, and timestamp.

### Rule Testing

- [ ] Testing a rule against a selected invoice returns: each condition with matched/not-matched result, the actions that would be applied, split allocation lines (if applicable), and the Stop After Match behaviour — within 5 seconds.

### Audit Trail

- [ ] Every rule creation, edit, status toggle, and deletion generates an Audit Trail entry with timestamp, user, rule name, action, and before/after values.

---

## Section 6 — Out of Scope

- ERP chart of accounts management (read from ERP via integration — not editable in Alevate).
- AI-suggested coding (available in AI Assisted and AI Agents modes — covered separately).
- Budget checking and cost centre overrun alerts (covered in Master Data — Cost Centres Epic).
- Contract line-item to coding dimension mapping.
- Time-bound (date-ranged) rule activation (potential future enhancement — see Open Questions).

---

## Section 7 — UX Expectations & Interaction Notes

### Validation Rules

| Field / Action | Validation | Error Message |
|----------------|------------|---------------|
| Rule Name | Required, unique within scope | "Rule name is required" / "Rule name already exists" |
| Conditions | At least one condition required | "Add at least one condition to the rule" |
| Actions | At least one action required | "Add at least one coding action to the rule" |
| Split Allocation Sum | Must equal exactly 100% | "Allocations must sum to 100%" |
| Split Allocation Count | Maximum 10 splits | "A maximum of 10 split allocations are allowed per rule" |
| GL Account (Action) | Must exist in the GL Account master data list | "GL Account not found — select from the list" |
| Cost Centre (Action) | Must exist in the Cost Centre master data list | "Cost Centre not found — select from the list" |

### Interaction Patterns

- The rule builder drawer is divided into three sections: (1) Rule Identity (Name, Description, Priority, Scope, Stop After Match toggle), (2) Conditions (add/remove condition rows with field / operator / value controls), (3) Actions (add/remove action rows; when a split allocation is added, the action row expands to show the split percentage table).
- The Condition logic toggle (AND / OR) applies at the group level — all conditions in the rule share the same AND or OR logic. There is no support for nested condition groups in v1.0.
- Coding dimension dropdowns (GL Account, Cost Centre, Profit Centre, Tax Code) are searchable with live filtering — users can type to search rather than scrolling a long list. Selecting a value shows the account description alongside the code.
- ERP-specific fields (WBS Element for SAP, Project Code for Oracle/NetSuite, Financial Dimension for D365) are shown or hidden based on the entity's configured ERP. If an entity scope is selected in the rule, only the fields relevant to that entity's ERP are shown in the Actions section.
- The Priority field is a numeric input. If the user enters a priority that already exists, the rule is inserted at that priority and all lower-priority rules are shifted down by 1.
- The Coding Rules list supports drag-and-drop reordering as an alternative to editing the Priority field manually.

### Edge Cases & Empty States

- If the Coding Rules list is empty, the list area shows: "No coding rules configured. Add your first rule to start auto-coding invoice lines." with an "Add Rule" call-to-action.
- If all active Coding Rules are scoped to specific entities and an invoice from an unscoped entity is processed, all lines are flagged as Uncoded. A banner on the Coding Rules list warns: "N invoices from [Entity Name] are generating Uncoded exceptions — no rules are configured for this entity."
- If a rule references a GL Account or Cost Centre that is subsequently deactivated in master data, the rule is automatically flagged as "Contains inactive reference" in the rule list. The rule continues to fire but the exception it generates will include a note that the coding dimension is inactive.

---

## Section 8 — Integration & Dependency Notes

| Dependency | Nature | Impact on Feature | Owner |
|------------|--------|-------------------|-------|
| Master Data — GL Accounts | GL Account values in Coding Rule actions are validated against the GL Account master list. | If the master list is empty or stale, GL Account dropdowns in the rule builder will be empty and rules referencing specific GL accounts cannot be created. | Engineering |
| Master Data — Cost Centres | Cost Centre values are validated against the Cost Centre master list. | Same as GL Accounts. | Engineering |
| ERP Integration — ERP-Specific Fields | WBS, Project Code, and Financial Dimension values depend on ERP-specific master data synced via the integration layer. | ERP-specific coding fields are only available once the relevant ERP integration is active and master data has been synced. | Engineering |
| Phase 2 — Matching | Coding Rules execute only after Matching (Phase 2) completes successfully (or partial match proceeds). | Lines held by a Matching exception will not be evaluated by Coding Rules until the exception is resolved. | Engineering |
| Approval Restart Policy (Global Settings) | Manual coding overrides in the Invoice Detail may trigger an approval restart if the GL/Cost Centre change is a configured restart trigger. | The coding override action must signal the Approval Engine to evaluate restart conditions. | Engineering |

---

## Section 9 — Prototype Reference Log

| Version | Date | URL | What Changed | Approved by |
|---------|------|-----|-------------|-------------|
| v1.0 | June 17, 2026 | https://workspace.mohanrajasivaku.replit.app/settings/business-rules/coding-allocation | Initial prototype — Coding Rule list (Name / Condition count / Action count / Priority / Scope / Status), rule builder drawer (AND/OR conditions, multi-action coding assignments, split allocation with percentage validation, Stop After Match toggle, ERP-specific field display by entity), Uncoded Line exception routing, Manual Override with audit logging, rule testing against sample invoices, drag-and-drop priority reordering, Business Rules Audit Trail. | Mohan |

**Current Approved Version:** v1.0

---

## PRD Readiness Checklist

- [x] Feature Overview is clear and complete
- [ ] All Open Questions (Section 2) are either Resolved or have a named owner and target date
- [x] Business Scenario gives sufficient context for TSD authoring
- [x] All key flows are documented with step-by-step detail
- [x] Every flow has a versioned prototype screenshot reference
- [x] Acceptance Criteria are binary and testable
- [x] Out of Scope is explicitly defined
- [x] UX Expectations section captures validations and interaction patterns
- [x] Prototype Reference Log is current — latest approved version linked
- [ ] PRD is approved by Mohan
- [x] Epic in Jira is complete and linked to this PRD

> **Gate:** Open Questions (Section 2) must be resolved and Mohan's approval obtained before this PRD enters Phase 2 solutioning.
