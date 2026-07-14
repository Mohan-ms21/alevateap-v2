# PRD: Line-Item Split — Business Rules Phase 6 (Approval Routing)

---

## Document Header

| Field | Value |
|-------|-------|
| Feature Name | Line-Item Split — Approval Routing Configuration |
| Parent Feature | Business Rules — Phase 6: Approval Routing |
| PRD Version | v1.0 |
| Author | Product Owner |
| Status | Draft |
| Date | July 13, 2026 |

---

## 1. What Is Line-Item Split?

Most invoices are approved at the **header level** — a single approver reviews the whole document and approves or rejects it as one unit. This works well when an invoice belongs clearly to one owner: one cost center, one project, one department.

Real-world invoices are frequently more complex. A single invoice from a facilities contractor may carry charges across five cost centers — IT Infrastructure, HR, Marketing, Legal, and Finance — each with a different budget owner. A blanket purchase order settlement may span a dozen project codes, each with a different project lead who has approval authority over their own budget.

If you route this invoice to a single approver at the header level, that approver must either:

- Trust the line coding without being the budget owner for most of it, or
- Contact every relevant budget owner out-of-band (email, phone) to get informal sign-offs before approving the header.

Neither outcome is acceptable in a controlled AP environment. The first bypasses segregation of duties and DoA governance. The second is invisible to the system — there is no audit trail, no SLA, and no way to enforce compliance.

**Line-Item Split solves this by splitting the invoice into groups of lines, routing each group to the correct owner for independent approval, then optionally merging back for a final header-level sign-off before the invoice posts.**

---

## 2. Business Context and Why Grouping Exists

### 2.1 The Core Problem: Budget Authority Is Line-Level, Not Document-Level

Delegation of Authority (DoA) frameworks in finance define who may authorize expenditure against a specific budget. That budget is almost never the whole company — it is a cost center, a project, a GL account category, or a department. This means the authority to approve an invoice line is owned by the manager of the budget line points to, not by a central approver who happens to receive the document.

When one invoice touches multiple budgets, there is no single person with natural authority over the whole document. Forcing a header-level approval means:

- Either someone approves expenditure they do not own (a DoA violation), or
- Informal out-of-band approvals happen outside the system (an audit trail gap).

### 2.2 Why Grouping — Not Individual Lines — Is the Right Unit

Routing every individual line to its own approver is technically correct but operationally catastrophic. A 40-line invoice touching 8 cost centers would generate 40 separate approval tasks. Approvers would receive individual line requests with no context about the invoice they belong to. Coordination overhead would be enormous.

**Grouping collapses all lines that share the same budget dimension value into a single approval task.** This means:

- The Cost Center 1000 manager receives one task covering all lines coded to CC-1000 (regardless of how many there are), with the full line detail visible.
- The Cost Center 2000 manager receives a separate task covering all their lines.
- Each approver sees their slice of the invoice, not the whole document.

This is both the most natural and the most compliant model: each approver reviews exactly what they have authority over — no more, no less.

### 2.3 The Grouping Dimension Determines Whose Authority Is Relevant

Different organizations structure budget authority differently. The grouping dimension should match the dimension along which DoA authority is actually assigned in the organization:

| Organization type | Natural grouping dimension |
|---|---|
| Finance team organizes by cost center | Cost Center |
| IT / Professional Services — project-centric | Project Code (WBS) |
| Manufacturing / inventory-heavy | GL Account (inventory vs. expense) |
| Retail — decentralized by region | Department |
| Mixed capex/opex environment | Line Type (goods vs. services vs. freight) |

Choosing the wrong grouping dimension means the wrong person receives the approval task and the DoA intent is not met. This is why grouping is a configurable dimension, not a fixed system behavior.

---

## 3. Where Line-Item Split Sits in the Approval Routing Flow

The Phase 6 Approval Routing engine evaluates every invoice that was not auto-approved in Phase 5. For each such invoice, it evaluates the configured routing rules in priority order and applies the first matching rule.

Within a routing rule, the administrator chooses one of two routing types:

- **Standard Approval Chain** — the whole invoice is routed sequentially or in parallel to one or more approvers. This is the common path for simple invoices.
- **Line-Item Split** — the invoice is split by a coding dimension, each group is routed independently to the owner of that dimension, and then optionally merged for a final sign-off.

Line-Item Split is only valid for rules whose IF conditions reference line-level fields (e.g., `line_item_amount`, `unit_price`, `line_item_count`). The system automatically detects when a rule is line-level scoped and makes the Line-Item Split routing type available.

**End-to-end flow:**

```
Invoice → Phase 5 Auto-Approval Engine
           │
           └─ Not auto-approved → Phase 6 Routing Engine
                                   │
                                   └─ Matching rule found → Routing Type?
                                                              │
                                      ┌────────────────────────┴──────────────────────────┐
                               Standard Chain                                     Line-Item Split
                                      │                                                   │
                              Single approval task                        Split lines into groups
                              routed to configured                                        │
                              approver(s)                          Route each group → group owner
                                                                                          │
                                                                          All groups approved?
                                                                                          │
                                                                    ┌─────────────────────┤
                                                              Mark Approved          Header Sign-off
                                                              (no merge step)      (optional final
                                                                                    approval before
                                                                                    posting)
```

---

## 4. Configuration Reference

The Line-Item Split configuration is divided into two sections:

### Section A — Split Strategy (Line Level)

Defines how lines are grouped and who each group is routed to.

#### 4.1 Group Lines By

The coding dimension used to form groups. All lines sharing the same value for this dimension are bundled into one approval group.

| Option | Value matched | Typical use |
|--------|--------------|-------------|
| Cost Center | The cost center code on each line | Most common; aligns with cost center manager authority |
| Project Code (WBS) | The WBS element / project code on each line | Project-centric organizations; routes to project lead |
| GL Account | The GL account number on each line | Distinguishes capex vs. opex or expense category authority |
| Department | The department code on each line | Decentralized approval by business unit |
| Line Type | The nature of the line (goods, services, freight) | Used when approval authority differs by purchase type |

#### 4.2 Route Each Group To

Once lines are grouped, each group needs an approver. Three options:

**Option 1 — Dynamic: Group Owner (recommended)**

The system resolves the owner of the group's dimension value at runtime. For Cost Center splits, this is the Cost Center Manager. For Project Code splits, this is the Project Lead. The administrator does not hard-code any names — the owner is read from master data when the invoice is processed.

This is the most powerful and most maintainable option. When a cost center manager changes, no rule update is needed — the new manager automatically receives future approval tasks.

**Option 2 — Specific User**

All groups, regardless of their coding, are routed to a single named individual. This is appropriate when a single category manager handles all line-level approvals (e.g., a Procurement Lead who approves all purchase category invoices regardless of cost center).

**Option 3 — Specific Role**

All groups are routed to all users holding a specific role (e.g., "Procurement Lead"). Any one member of the role can approve each group, or all must approve, depending on the parallel configuration.

#### 4.3 Fallback Approver

When a group's owner cannot be resolved at runtime (e.g., no manager is assigned to a cost center, or a project code has no named lead), the system must take a defined action:

| Fallback option | Behavior |
|---|---|
| Route to AP Manager | The unresolvable group is routed to the AP Manager Group. The invoice is not blocked; the AP Manager sees the group alongside normal exceptions. |
| Auto-Reject Line | The line group is automatically rejected. This is appropriate when unowned lines should never be approved — forcing a correction before the invoice can proceed. |

The fallback setting is applied per group independently. If three groups resolve normally and one does not, only the unresolvable group hits the fallback — the other three proceed normally.

---

### Section B — Header Charges

Some invoices include lines that are not directly coded to a budget dimension — freight, shipping, handling, taxes, or document-level charges. These "header charges" may not carry a cost center code or project code, meaning they would produce an unresolvable group under the split strategy.

Two handling options:

| Option | Behavior |
|---|---|
| Assign to largest line owner | The owner of the group with the highest total value absorbs the header charges. No separate approval is needed. This is the simplest option and appropriate when the line detail owner is naturally accountable for ancillary charges. |
| Separate approval | Header charges are routed to a separately configured approver — a specific user, specific role, or the dynamic requester (the person who raised the purchase). Use this when header charges are material enough to warrant independent review. |

---

### Section C — Post-Split Workflow (Header Level)

Once all line groups have been independently approved, the invoice reaches a decision point: is it complete, or does it need a final header-level sign-off before posting?

**Option 1 — Mark Approved**

No further action is required. All line-group approvals together constitute full approval of the invoice. The invoice status is set to Approved and it advances to ERP posting.

Use this when: line-level owners have sufficient authority and there is no requirement for a central finance sign-off on the document as a whole.

**Option 2 — Header Approver (final sign-off)**

After all line groups are approved, a separate final approver reviews and signs off the invoice at the header level before it posts. This approver sees the complete invoice — all lines, all groups, all prior approvals — and either approves or returns it.

The header sign-off step itself is configured using one of two strategies:

| Strategy | How it works |
|---|---|
| Financial Policy | The sign-off chain is automatically determined by the DoA tier configuration in Global Settings, based on the total invoice amount. Higher-value invoices automatically trigger higher-authority sign-off. |
| Custom Sign-off Steps | The administrator manually defines one or more sign-off steps (each with a role type and named approver or role). This gives full control when the standard DoA tiers do not apply. |

---

## 5. End-to-End Process with Examples

### Example 1 — Cost Center Split, Dynamic Owner, No Header Sign-off

**Scenario:** A facilities management invoice for $42,000 covers maintenance work across four departments.

**Invoice lines:**

| Line | Description | Cost Center | Amount |
|------|-------------|-------------|--------|
| 1 | HVAC maintenance — HQ building | CC-1000 (IT Infrastructure) | $12,000 |
| 2 | Cleaning services — HR floor | CC-2000 (HR) | $8,500 |
| 3 | Office refurb — Marketing suite | CC-3000 (Marketing) | $14,500 |
| 4 | Generator service — Data center | CC-1000 (IT Infrastructure) | $7,000 |

**Configuration:**
- Group Lines By: **Cost Center**
- Route Each Group To: **Dynamic: Group Owner**
- Fallback: **Route to AP Manager**
- Post-Split Action: **Mark Approved**

**Runtime execution:**

Step 1 — System groups lines by Cost Center value:

| Group | Lines | Total | Resolved Owner |
|-------|-------|-------|---------------|
| CC-1000 | Line 1 + Line 4 | $19,000 | James Kowalski (IT Manager) |
| CC-2000 | Line 2 | $8,500 | Sarah Chen (HR Director) |
| CC-3000 | Line 3 | $14,500 | Marcus Webb (Marketing VP) |

Step 2 — Three parallel approval tasks are created simultaneously:
- James Kowalski receives: "Please approve 2 lines totalling $19,000 on INV-2024-0917 (CC-1000)"
- Sarah Chen receives: "Please approve 1 line totalling $8,500 on INV-2024-0917 (CC-2000)"
- Marcus Webb receives: "Please approve 1 line totalling $14,500 on INV-2024-0917 (CC-3000)"

Step 3 — Each approver reviews only their lines. They may approve independently in any order.

Step 4 — Once all three approve, the invoice is automatically marked **Approved** and advances to ERP posting. No central AP Manager action is needed.

**Why this matters:** James cannot see Marcus's lines when approving. Marcus cannot approve James's lines. Each approver has exactly the DoA authority that the system exercised on their behalf.

---

### Example 2 — Project Code Split, Dynamic Owner, With Header Sign-off (Financial Policy)

**Scenario:** A consulting firm invoice for $185,000 covers three active projects. Finance policy requires CFO sign-off on all invoices above $150,000.

**Invoice lines:**

| Line | Description | Project Code | Amount |
|------|-------------|-------------|--------|
| 1 | Strategy design — Phase 1 | PRJ-2026-001 | $65,000 |
| 2 | Strategy design — Phase 2 | PRJ-2026-001 | $40,000 |
| 3 | IT architecture review | PRJ-2026-018 | $55,000 |
| 4 | Freight / travel | (no project code) | $25,000 |

**Configuration:**
- Group Lines By: **Project Code (WBS)**
- Route Each Group To: **Dynamic: Group Owner**
- Fallback: **Route to AP Manager**
- Header Charges: **Assign to largest line owner**
- Post-Split Action: **Header Approver**
- Header Approver Strategy: **Financial Policy** (DoA tiers from Global Settings)

**Runtime execution:**

Step 1 — System groups lines:

| Group | Lines | Total | Resolved Owner |
|-------|-------|-------|---------------|
| PRJ-2026-001 | Line 1 + Line 2 | $105,000 | Diane Park (Project Lead) |
| PRJ-2026-018 | Line 3 | $55,000 | Tom Mwangi (IT Project Lead) |
| Header charges | Line 4 | $25,000 | Assigned to PRJ-2026-001 (largest group) → Diane Park |

Step 2 — Two parallel approval tasks created:
- Diane Park: 3 lines (Lines 1, 2, 4) totalling $130,000
- Tom Mwangi: 1 line totalling $55,000

Step 3 — Both approve independently.

Step 4 — Post-split: total invoice value is $185,000. Financial Policy DoA tier for amounts > $150,000 requires CFO sign-off. System creates a header-level approval task for the CFO.

Step 5 — CFO reviews the full invoice (all lines, all prior approvals visible), approves. Invoice posts.

**Key insight:** The CFO is not reviewing each project's lines for correctness — the project leads already did that. The CFO is providing the authority-level sign-off required by policy for a high-value transaction.

---

### Example 3 — GL Account Split, Specific Role, Auto-Reject Fallback

**Scenario:** A mixed capex/opex invoice where only the Procurement Lead team may approve expense lines, and unclassified lines must be rejected and returned for correction.

**Invoice lines:**

| Line | Description | GL Account | Amount |
|------|-------------|-----------|--------|
| 1 | Server hardware purchase | 1500 (Capex — Equipment) | $28,000 |
| 2 | Maintenance contract | 6200 (Opex — Maintenance) | $4,500 |
| 3 | Software licenses | 6400 (Opex — Software) | $12,000 |
| 4 | Miscellaneous | (no GL account coded) | $800 |

**Configuration:**
- Group Lines By: **GL Account**
- Route Each Group To: **Specific Role** → "Procurement Lead"
- Fallback: **Auto-Reject Line**
- Post-Split Action: **Mark Approved**

**Runtime execution:**

Step 1 — System groups lines:

| Group | Lines | Total | Resolution |
|-------|-------|-------|-----------|
| GL 1500 | Line 1 | $28,000 | Routed to Procurement Lead role |
| GL 6200 | Line 2 | $4,500 | Routed to Procurement Lead role |
| GL 6400 | Line 3 | $12,000 | Routed to Procurement Lead role |
| (no GL) | Line 4 | $800 | **Auto-rejected — no GL account** |

Step 2 — Three approval tasks go to the Procurement Lead team (any one member may approve each group).

Step 3 — Line 4 is automatically rejected. An exception is raised: "Line 4 rejected — no GL account code. Requires correction and resubmission."

Step 4 — After GL groups are approved, the invoice is partially approved. It cannot post until Line 4 is corrected and reprocessed.

**Why auto-reject makes sense here:** Unclassified lines should never slip through. The auto-reject forces a hard stop and a correction cycle rather than a fallback approver approving something that was not properly coded.

---

### Example 4 — Department Split, Fallback Triggered

**Scenario:** An invoice where one department has no manager assigned in master data.

**Invoice lines:**

| Line | Description | Department | Amount |
|------|-------------|-----------|--------|
| 1 | Training materials | DEPT-HR | $3,200 |
| 2 | Events catering | DEPT-MKT | $5,800 |
| 3 | Equipment rental | DEPT-OPS | $9,100 |
| 4 | Research materials | DEPT-R&D | $4,400 |

**Configuration:**
- Group Lines By: **Department**
- Route Each Group To: **Dynamic: Group Owner**
- Fallback: **Route to AP Manager**
- Post-Split Action: **Mark Approved**

**At runtime:** DEPT-R&D has no department manager assigned in master data.

**Result:**

| Group | Resolution |
|-------|-----------|
| DEPT-HR | Routed to HR Director |
| DEPT-MKT | Routed to Marketing Director |
| DEPT-OPS | Routed to Operations Director |
| DEPT-R&D | **Fallback triggered → AP Manager Group** |

An audit note is added to the invoice: "Line group DEPT-R&D: dynamic owner unresolvable. Routed to AP Manager Group (fallback). Recommend assigning a department manager to DEPT-R&D in master data."

The invoice is not blocked — the AP Manager handles the R&D group while the other three approvers work in parallel.

---

### Example 5 — Header Sign-off with Custom Steps

**Scenario:** A professional services firm has a policy that any invoice split across more than two cost centers must be co-signed by both the Finance Controller and the COO before posting, regardless of amount.

**Configuration:**
- Group Lines By: **Cost Center**
- Route Each Group To: **Dynamic: Group Owner**
- Post-Split Action: **Header Approver**
- Header Approver Strategy: **Custom**
- Sign-off Steps:
  - Step 1: Finance Controller (sequential)
  - Step 2: COO (sequential)

**Runtime execution:**

After all cost center managers independently approve their groups:
1. Finance Controller receives a header-level review task. Reviews the full invoice, checks that all line-group approvals are present. Approves.
2. COO receives the task. Reviews and approves.
3. Invoice posts.

**Why custom steps rather than Financial Policy:** Financial Policy DoA tiers are amount-based. This organization's requirement is structural (more than two cost centers) not amount-based, so custom steps are the appropriate configuration.

---

## 6. The Grouping Concept — Detailed Explanation

### 6.1 What "Grouping" Actually Means

When the Line-Item Split engine processes an invoice, it reads the configured dimension field from every line on the invoice. Lines that share the same value for that field are collected into one group. The group becomes the unit of approval — not the individual line, and not the whole invoice.

```
Invoice INV-2024-0917
├── Line 1: CC-1000, $12,000
├── Line 2: CC-2000, $8,500
├── Line 3: CC-3000, $14,500
└── Line 4: CC-1000, $7,000

After grouping by Cost Center:
├── Group CC-1000: [Line 1 ($12,000) + Line 4 ($7,000)] = $19,000 → CC-1000 Manager
├── Group CC-2000: [Line 2 ($8,500)] = $8,500 → CC-2000 Manager
└── Group CC-3000: [Line 3 ($14,500)] = $14,500 → CC-3000 Manager
```

Each approver receives a task object containing:
- The invoice header (supplier, document number, total, due date)
- Their group only (the specific lines they are approving)
- The total value of their group
- The full grouping context (how many other groups exist, whether any are pending)

### 6.2 Why Groups Are Parallel, Not Sequential

Line-group approvals run in parallel by design. There is no correct ordering between cost center managers — the IT manager does not need to approve before the HR director. Forcing a sequence would create artificial bottlenecks and extend the overall approval cycle for no reason.

The total approval time for an invoice with parallel line-group approvals is determined by the **slowest approver**, not the sum of all approvers' times. This is a critical efficiency property: a 40-line invoice split across 8 cost centers does not take 8× longer to approve than a single-line invoice.

Sequential ordering only re-enters the picture at the **post-split header level**, where the header sign-off deliberately comes after all line groups are approved — because the header approver's role is to review the completed picture.

### 6.3 What Happens When a Group Has Multiple Lines

Multiple lines in a group do not create multiple approval tasks. The approver receives one task that presents all lines in the group together. They approve or reject the group as a unit.

If a group is rejected, all lines in that group are rejected. The invoice enters an exception state — it cannot post with rejected line groups. The AP Specialist must either correct the coding (which may regroup the lines differently on resubmission) or escalate.

### 6.4 What Happens When All Lines Belong to One Group

If all invoice lines share the same value for the grouping dimension, Line-Item Split produces exactly one group. This degenerates to a single line-level approval — functionally equivalent to a standard approval chain routed to the dimension owner.

This is not an error. An administrator may configure Line-Item Split on a rule whose invoices frequently multi-group, accepting that single-group invoices will also pass through the same path. This keeps rule configuration consistent across the invoice population.

### 6.5 Why Grouping Dimension Choice Matters for Compliance

The grouping dimension must align with how DoA authority is organized in the company. If authority is organized by cost center but the rule groups by department, the approver receiving a group may not be the correct budget owner. The system cannot enforce that the right dimension was chosen — that is a configuration governance decision.

Best practice: align the Line-Item Split grouping dimension with the primary dimension in the company's DoA framework. If the DoA framework says "any expenditure against CC-1000 above $5,000 must be approved by the CC-1000 manager," then Cost Center is the correct grouping dimension.

---

## 7. Trigger Conditions — When Line-Item Split Applies

A routing rule with Line-Item Split only fires when:

1. The invoice was not auto-approved by Phase 5.
2. The routing rule's IF conditions are satisfied by the invoice.
3. The rule's IF conditions reference at least one line-level field (e.g., `line_item_amount`, `unit_price`, `line_item_count`). The system validates this at configuration time — rules with only header-level conditions cannot use Line-Item Split routing type.

If multiple routing rules match an invoice, the first match (by priority order) determines whether Line-Item Split or standard routing is applied. Priority ordering is the administrator's tool for ensuring the right rule type fires for each invoice population.

---

## 8. Audit Trail and Visibility

Every line-group approval decision is recorded in the invoice-level Approval tab:

- Which group was approved (dimension value, lines included, total)
- Who approved it (name, role, timestamp)
- Whether a fallback was triggered and why
- Whether delegation occurred within a group approval
- When the post-split header sign-off was completed

This creates a complete, traceable record of who authorized which portion of the expenditure — meeting audit requirements that standard header-level approvals cannot satisfy for multi-coded invoices.

---

## 9. Configuration Constraints and Validations

| Constraint | Behavior |
|---|---|
| Line-Item Split is only available when the rule's IF conditions include at least one line-level field | The routing type selector shows Line-Item Split as unavailable (with tooltip) for header-only rules |
| Fallback must always be configured | Saving without a fallback selection is blocked |
| Header Approver with Custom strategy requires at least one sign-off step | Saving with zero custom steps is blocked |
| Parallel step within a Standard Chain requires at least two approvers | Not applicable to Line-Item Split (groups are inherently parallel; this constraint applies to the Standard Chain routing type) |
| Dynamic: Group Owner for Line Type grouping does not resolve to a person automatically | The system logs an unresolvable event and applies the fallback; the administrator should configure a Specific Role or Specific User for Line Type splits |

---

## 10. Open Questions

| # | Question | Owner | Status |
|---|----------|-------|--------|
| 1 | Should a line group that is rejected by its approver trigger an immediate exception, or should the invoice continue processing other groups while the rejected group is corrected? | Product | Open |
| 2 | When a group is routed to a Specific Role and multiple role members exist, should "any one may approve" or "all must approve" be configurable at the group level? | Product | Open |
| 3 | Should the routing simulation resolve Dynamic: Group Owner to actual named individuals (reading live master data), or show "Cost Center Manager (unresolved — runtime)" in the simulation output? | Engineering | Open |
| 4 | For the Auto-Reject fallback: should the rejection be immediate (at split time) or deferred until all other groups are resolved, so the AP Specialist can see the full picture before the rejection is finalized? | Product | Open |
| 5 | Should the header sign-off step have access to reject individual line groups (sending them back for re-approval) without rejecting the whole invoice? | Product | Open |

---

## 11. Out of Scope

- Approver-facing UI for viewing and acting on line-group tasks (covered in the Approvals Epic).
- DoA tier configuration (covered in Global Settings — Approval Governance).
- Partial payment authorization based on approved vs. rejected groups (payment module not built).
- Cross-invoice consolidation of line groups from the same supplier (planned future feature).
- Machine-learning-based group owner suggestion when master data is incomplete.
