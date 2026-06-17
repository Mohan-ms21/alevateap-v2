# PRD: Business Rules — Phase 1: Data Quality Rules

---

## Document Header

| Field | Value |
|-------|-------|
| Feature Name | Business Rules — Phase 1: Data Quality Rules |
| Epic Reference | AP2.0-EPIC-BusinessRules-Phase1-DataQuality (JIRA/Epic/JIRA_EPIC_BusinessRules_Phase1_DataQuality.md) |
| Prototype Reference | https://workspace.mohanrajasivaku.replit.app/settings/business-rules/data-quality |
| PRD Version | v1.0 |
| Author | Product Owner |
| Approved by | Mohan |
| Status | Draft |
| Date | June 17, 2026 |
| Engineering Counterpart | Kaushal |

---

## Section 1 — Feature Overview

Data Quality Rules are the first processing gate in Alevate AP's Business Rules engine. They fire immediately after OCR extraction completes and before any matching, coding, or approval logic is attempted. AP Administrators configure rules that validate invoice fields for completeness, format correctness, and referential integrity. When a rule fails, it either halts invoice processing and generates a Missing Mandatory Data exception (Severity = Error) or attaches a warning flag and allows processing to continue (Severity = Warning). This creates a consistent, auditable validation layer that replaces manual AP Clerk checklist validation — ensuring every invoice that reaches downstream processing phases is structurally sound.

---

## Section 2 — Open Questions

| # | Question | Owner | Target Date | Status |
|---|----------|-------|-------------|--------|
| 1 | Should Data Quality Rules support cross-field validation (e.g., if Document Type = Credit Note, then Invoice Amount must be negative)? | Mohan | TBD | Open |
| 2 | Should the referential integrity check (e.g., GL Account exists in master data) query master data in real time, or against a locally cached snapshot updated daily? | Mohan | TBD | Open |
| 3 | What is the maximum number of Data Quality Rules a customer can configure — is there a platform limit? | Mohan | TBD | Open |
| 4 | Should Warning flags from Data Quality Rules be visible to approvers in the Approval tab, or only in the Invoice Detail and Resolution Center? | Mohan | TBD | Open |
| 5 | Should the rule testing feature require a production invoice or support a synthetic test payload (manually entered field values)? | Mohan | TBD | Open |

---

## Section 3 — Business Scenario

**Current state:** AP Clerks manually verify each incoming invoice against a mental or documented checklist — checking that the PO number is present, the supplier VAT number is correctly formatted, the invoice date exists, and line-item descriptions are populated. When a field is missing or malformed, the invoice is returned to the supplier informally via email, with no structured reason logged and no visibility into how often this happens or which suppliers are the worst offenders.

**Who the users are:** AP Administrators configure Data Quality Rules once, setting the validation standard for the organisation. AP Specialists and AP Clerks process the resulting exceptions when rules fire — reviewing the specific field failure and coordinating a resolution with the supplier or internal team. AP Managers monitor exception volumes to identify patterns (e.g., a specific supplier consistently omitting PO numbers).

**Trigger:** An invoice is received and OCR extraction completes. The Data Quality Rules engine evaluates all active rules against the extracted field values. Any rule failure generates an exception or attaches a warning flag before the invoice proceeds to Phase 2.

**End state:** Every invoice entering the processing pipeline has been validated against the organisation's configured data quality standard. Invoices with missing or malformed critical fields are blocked before they waste downstream processing resources. Validation is consistent across all AP team members — the same rule applies regardless of who received the invoice or which entity it belongs to.

---

## Section 4 — Key Requirements / Flows

---

### Flow 1 — Configuring a Mandatory Field Rule

**Requirement:** AP Administrators can create a rule that blocks invoice processing when a specified field is absent.

**Flow Steps:**

1. AP Administrator navigates to Settings → Business Rules → Phase 1: Data Quality.
2. The Data Quality Rules list displays all existing rules with Name, Field, Validation Type, Severity, Status, and Last Modified columns.
3. Administrator clicks **Add Rule**. A rule builder panel opens.
4. Administrator enters:
   - **Rule Name:** "PO Number — Mandatory for Standard Invoices"
   - **Description:** "All standard invoices must carry a PO Number. Credit Notes and Debit Notes are exempt."
   - **Field:** PO Number
   - **Validation Type:** Mandatory Field
   - **Severity:** Error
   - **Action on Failure:** Create Exception + Notify Assignee
   - **Exception Assignee:** AP Manager (role)
   - **Scope:** Global
5. Administrator clicks **Save**. The rule appears in the list with Status = Active.
6. The next invoice processed without a PO Number triggers this rule — a Missing Mandatory Data exception is generated in the Resolution Center, the invoice is held, and the AP Manager receives a notification.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/settings/business-rules/data-quality

---

### Flow 2 — Configuring a Format Check Rule

**Requirement:** AP Administrators can create a rule that flags an invoice when a field value does not match a defined format pattern.

**Flow Steps:**

1. Administrator clicks **Add Rule**.
2. Administrator enters:
   - **Rule Name:** "Supplier VAT Number — EU Format"
   - **Field:** Supplier VAT Number
   - **Validation Type:** Format Check
   - **Format Pattern:** EU VAT format (country code prefix + 8–12 digits)
   - **Severity:** Warning
   - **Action on Failure:** Notify Assignee
   - **Exception Assignee:** AP Specialist (role)
   - **Scope:** Entity — Europe Operations
3. Administrator clicks **Save**. Rule appears in the list scoped to Europe Operations.
4. An invoice from a European supplier with a malformed VAT number (e.g., "12345") triggers this rule. A warning flag is attached to the invoice. The AP Specialist is notified. The invoice continues processing to Phase 2.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/settings/business-rules/data-quality

---

### Flow 3 — Referential Integrity Check Rule

**Requirement:** AP Administrators can create a rule that validates a field value exists in a reference dataset (e.g., the GL Account exists in master data).

**Flow Steps:**

1. Administrator creates a rule:
   - **Rule Name:** "GL Account — Must Exist in Chart of Accounts"
   - **Field:** GL Account (line-level)
   - **Validation Type:** Referential Integrity
   - **Reference Dataset:** GL Accounts (Master Data)
   - **Severity:** Error
   - **Action on Failure:** Create Exception
   - **Exception Assignee:** AP Specialist (role)
2. An invoice with a GL Account value "9999-XX" that does not exist in the Master Data GL Account list triggers this rule. A Missing Mandatory Data exception is created. The invoice is held.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/settings/business-rules/data-quality

---

### Flow 4 — Testing a Rule

**Requirement:** AP Administrators can test a configured rule against a real invoice before activating it.

**Flow Steps:**

1. Administrator selects an existing rule from the list and clicks **Test Rule**.
2. A dialog opens with a sample invoice selector (last 30 days). Administrator selects Invoice #INV-2834.
3. Administrator clicks **Run Test**. The system evaluates the rule against the selected invoice's extracted field values.
4. Result is shown: **PASS** — Field "PO Number" contains value "PO-4821" (non-null). Rule would not trigger for this invoice.
5. Administrator selects a second invoice without a PO Number. Result: **FAIL** — Field "PO Number" is null. Rule would trigger and create an exception.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/settings/business-rules/data-quality

---

### Flow 5 — Reordering Rules by Priority

**Requirement:** AP Administrators can set execution priority for rules and reorder them via drag-and-drop.

**Flow Steps:**

1. Administrator views the Data Quality Rules list. Each rule row has a drag handle on the left.
2. Administrator drags the "GL Account — Must Exist" rule above the "PO Number — Mandatory" rule.
3. The list reorders. Priority integers update automatically (lowest number = executed first).
4. On the next invoice processed, the GL Account check fires before the PO Number check.

**Prototype Reference:**
- Version: v1.0
- URL: https://workspace.mohanrajasivaku.replit.app/settings/business-rules/data-quality

---

## Section 5 — Acceptance Criteria

### Rule List

- [ ] Data Quality Rules list displays all rules with Name, Field, Validation Type, Severity, Status, and Last Modified. Searching by rule name or field filters the list correctly.
- [ ] Active and Inactive filter tabs show only the rules in those states. Active/Inactive toggle on a rule row changes its state immediately without page reload.

### Rule Creation — Validation

- [ ] Saving a rule without a Rule Name shows a validation error "Rule name is required" and blocks save.
- [ ] Saving a rule without a Field selected shows a validation error and blocks save.
- [ ] Saving a rule with a duplicate Rule Name within the same scope shows "Rule name already exists" and blocks save.
- [ ] All five Validation Types (Mandatory Field, Format Check, Referential Integrity, Duplicate Field Check, Character Limit) are selectable and render the appropriate configuration controls for each type.

### Severity Behaviour

- [ ] A rule with Severity = Error, when triggered on an invoice, generates a Missing Mandatory Data exception in the Resolution Center, halts invoice processing, and prevents Phase 2 execution for that invoice.
- [ ] A rule with Severity = Warning, when triggered, attaches a warning flag to the invoice, allows Phase 2 processing to continue, and notifies the configured assignee.

### Scope

- [ ] A rule scoped to a specific entity only fires for invoices belonging to that entity. Invoices from other entities are unaffected.
- [ ] A global rule fires for invoices from all entities.

### Multiple Failures

- [ ] When two or more rules fail for the same invoice, each failure generates a separate exception record. All exceptions are visible under the same invoice in the Resolution Center.

### Rule Testing

- [ ] "Test Rule" executed against a selected invoice returns a Pass or Fail result, including the field name, the evaluated field value, and the specific condition that passed or failed. Result returned within 5 seconds.
- [ ] Testing an Error-severity rule that fails shows: "This invoice would be BLOCKED — exception would be created and invoice held."
- [ ] Testing a Warning-severity rule that fails shows: "This invoice would receive a WARNING flag — processing would continue."

### Priority Ordering

- [ ] Reordering rules via drag-and-drop persists the new order. Rules execute in the saved priority order (lowest integer first) on subsequently processed invoices.

### Audit Trail

- [ ] Creating a new rule generates an Audit Trail entry with: timestamp, user, action = "Created", rule name, and all initial field values.
- [ ] Editing a rule generates an entry with old and new values for each changed attribute.
- [ ] Deactivating or activating a rule generates an entry with action = "Status Changed" and old/new status.
- [ ] Deleting a rule generates an entry with action = "Deleted" and the rule name.

---

## Section 6 — Out of Scope

- Cross-field conditional validation (e.g., if Doc Type = Credit Note, Amount must be negative) — potential Phase 1.1 enhancement.
- AI-suggested rule configuration.
- Supplier-level data quality standard overrides.
- ERP field mapping configuration (covered in ERP Integration Epic).
- Batch reprocessing of historical invoices against newly created rules.

---

## Section 7 — UX Expectations & Interaction Notes

### Validation Rules

| Field / Action | Validation | Error Message |
|----------------|------------|---------------|
| Rule Name | Required, unique within scope | "Rule name is required" / "Rule name already exists" |
| Field | Required | "Please select a field to validate" |
| Validation Type | Required | "Please select a validation type" |
| Severity | Required | "Please select a severity level" |
| Format Pattern (Format Check) | Required when Validation Type = Format Check | "Please enter a format pattern" |
| Reference Dataset (Referential Integrity) | Required when Validation Type = Referential Integrity | "Please select a reference dataset" |
| Character Limit Min/Max | Required when Validation Type = Character Limit; Min must be ≤ Max | "Minimum must be less than or equal to maximum" |

### Interaction Patterns

- The rule builder panel opens as a right-side drawer rather than a modal, preserving visibility of the existing rule list for context.
- The Field dropdown is grouped by field category: Header Fields (Invoice #, Date, Due Date, Supplier, PO Number, Document Type, Currency, Amount, Tax Amount, VAT Number) and Line Fields (Line Description, Quantity, Unit Price, GL Account, Cost Centre, Tax Code). Field names are prefixed with the category label.
- The Active/Inactive toggle on each rule row can be changed directly in the list without opening the rule builder — for quick bulk activation/deactivation.
- Drag-and-drop reordering uses the left-side drag handle. A blue line indicator shows the target drop position. Dropping triggers a visual reorder animation and a silent background save.
- The "Test Rule" dialog shows the invoice selector as a searchable dropdown. The most recently processed invoice is pre-selected by default.

### Edge Cases & Empty States

- If the Data Quality Rules list is empty (no rules configured), the list area shows: "No data quality rules configured. Add your first rule to start validating incoming invoices." with an "Add Rule" call-to-action.
- If a rule references a Reference Dataset (e.g., GL Accounts) that has zero records in master data, a warning banner appears on save: "The selected reference dataset is empty — this rule will fail for all invoices. Please populate the dataset before activating."
- If a rule is deactivated while an invoice has an open exception generated by that rule, the exception remains open and must be resolved independently — deactivating the rule does not auto-close existing exceptions.

---

## Section 8 — Integration & Dependency Notes

| Dependency | Nature | Impact on Feature | Owner |
|------------|--------|-------------------|-------|
| OCR Extraction Engine | Data Quality Rules evaluate the field values produced by OCR extraction. Rule accuracy is bounded by OCR extraction accuracy. | Low OCR confidence on a field may cause a Mandatory Field rule to fire incorrectly if the field was extracted but with low confidence. | Engineering |
| Master Data (GL Accounts, Suppliers, Cost Centres) | Referential Integrity rules query master data at rule evaluation time. | Master data must be current for referential checks to be accurate. Stale master data may cause false-positive failures. | Engineering |
| Resolution Center | Missing Mandatory Data exceptions generated by Data Quality Rules surface in the Resolution Center. | Exception routing and notification depend on the Resolution Center exception creation pipeline. | Engineering |
| Notification Service | "Notify Assignee" action on rule failure sends a notification via the notification service. | Notification delivery depends on the notification service being available. | Engineering |

---

## Section 9 — Prototype Reference Log

| Version | Date | URL | What Changed | Approved by |
|---------|------|-----|-------------|-------------|
| v1.0 | June 17, 2026 | https://workspace.mohanrajasivaku.replit.app/settings/business-rules/data-quality | Initial prototype — Data Quality Rule list (Name / Field / Validation Type / Severity / Status / Last Modified), rule builder drawer (5 validation types, severity, action, assignee, scope), Active/Inactive toggle, drag-and-drop priority reordering, rule testing against sample invoices (Pass/Fail result with field value), Business Rules Audit Trail. | Mohan |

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
