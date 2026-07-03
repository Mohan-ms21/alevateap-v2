# PRD: Invoice Attachments

## Document Header

| Field | Value |
|---|---|
| Feature Name | Invoice Attachments — Create Invoice & Invoice Detail |
| Epic Reference | TBD — to be linked once Epic is created in Jira |
| Prototype Reference | Serrala AP2.0 Replit Prototype |
| PRD Version | v1.0 |
| Author | Mohan (PM) |
| Approved by | Mohan |
| Status | Draft |
| Date | July 2026 |
| Engineering Counterpart | Kaushal |

---

### Section 1 — Feature Overview

Invoice Attachments enables AP users to attach a primary invoice document and any number of supporting documents to an invoice at two points in the invoice lifecycle: during creation (Create Invoice page) and throughout processing (Invoice Detail — Attachments tab). The feature enforces a strict primary document requirement, consistent file validation rules, and role- and status-aware access controls. It replaces a non-functional placeholder upload area with a fully operational attachment management experience shared across both surfaces.

---

### Section 2 — Open Questions

| # | Question | Owner | Target Date | Status |
|---|---|---|---|---|
| 1 | Should uploading a new primary document notify any stakeholders (e.g. approvers who have already seen the previous primary)? | Mohan | TBD | Open |
| 2 | Should soft-deleted attachments be permanently purged after a retention period, or kept indefinitely? | Mohan | TBD | Open |
| 3 | Should the document viewer on Invoice Detail automatically update to display the new primary document when it is replaced mid-workflow? | Mohan | TBD | Open |
| 4 | Are there any file type or size requirements that differ by invoice type (Standard vs Credit Note vs Downpayment vs Recurring)? | Mohan | TBD | Open |
| 5 | Should supporting document reordering on Invoice Detail be persisted per user or globally for all users viewing that invoice? | Mohan | TBD | Open |

---

### Section 3 — Business Scenario

Today, the Create Invoice page contains a non-functional upload placeholder that accepts no files and gives users no feedback. On Invoice Detail, the Attachments tab exists but attachment management is not wired to shared business logic for type validation, duplicate handling, or access control. AP Specialists and AP Managers cannot reliably attach the source invoice document or supporting files during invoice creation, forcing them to find alternative storage or skip attachment entirely — creating audit gaps.

After this feature is built, users creating an invoice can immediately attach the primary invoice PDF (or image) and any supporting documents — receipts, purchase orders, justifications — before submission. The system enforces a single-primary-document rule, validates file types and sizes, auto-deduplicates filenames, and displays all uploaded files in a compact list within the same section. On Invoice Detail, the same rules govern attachment management through the invoice's full lifecycle, with role-based access ensuring that only authorised users can add, rename, delete, reorder, or promote attachments, and that all changes are captured in the invoice audit log.

---

### Section 4 — Key Requirements / Flows

#### Flow 1 — Upload Primary Document (Create Invoice)

**Requirement:** The system shall require a primary document before invoice submission and provide a clear upload entry point within the Attachments section of the Create Invoice form.

**Flow Steps:**
1. User opens the Create Invoice page.
2. User scrolls to the Attachments card below Other Charges.
3. User clicks **Browse Files**. Because no primary document exists, the **Add Attachment dialog** opens.
4. Dialog presents two options: **Primary document** and **Supporting documents**.
5. User selects **Primary document**. Dialog closes. Single-select file picker opens, filtered to PDF, JPG, JPEG, PNG.
6. User selects a file. System validates: file type, file size (≤100 MB), risky extension check.
7. If validation passes, the file is added to attachment state as `attachmentType: primary`.
8. The compact file list appears below the drop-zone, showing the primary file first with a **Primary** badge.
9. A toast confirms: "Primary document added."

**Prototype Reference:**
Version: v1.0 — Serrala AP2.0 Replit (current)
Screenshot: *(embed from prototype — Create Invoice Attachments section, empty state)*

---

#### Flow 2 — Upload Supporting Documents (Create Invoice, primary already exists)

**Requirement:** When a primary document already exists, users shall be able to add supporting documents without being prompted to choose a document type.

**Flow Steps:**
1. A primary document is already shown in the compact file list.
2. User clicks **Browse Files**.
3. System detects that a primary document exists — the Add Attachment dialog is **skipped**.
4. Multi-select file picker opens directly, filtered to all supporting document types.
5. User selects one or more files. System validates each: file type, file size, risky extension.
6. Valid files are added to attachment state as `attachmentType: additional`.
7. Files appear in the compact list below the primary document.
8. Toast confirms: "Attachment added." / "N attachments added."

**Prototype Reference:**
Version: v1.0 — Serrala AP2.0 Replit (current)
Screenshot: *(embed from prototype — Create Invoice Attachments section, with primary + supporting files)*

---

#### Flow 3 — Drag-and-Drop Upload (Create Invoice)

**Requirement:** Users shall be able to drop files directly onto the Attachments drop-zone; the system shall determine the appropriate document type and either prompt the user or process the files directly.

**Flow Steps:**
1. User drags one or more files over the drop-zone. Drop-zone highlights (border + background tint).
2. User drops the files.
3. **If no primary document exists:** The dropped files are held in memory. The Add Attachment dialog opens. User selects Primary document or Supporting documents. Dialog closes. Files are processed according to the chosen type without re-opening a file picker.
4. **If a primary document already exists:** Dropped files are processed directly as supporting documents.
5. Validation (type, size, risky extension) is applied to every file.
6. Valid files are added to the list. Toast confirms.

**Prototype Reference:**
Version: v1.0 — Serrala AP2.0 Replit (current)
Screenshot: *(embed from prototype — drop-zone active/hover state)*

---

#### Flow 4 — Rename Attachment (Create Invoice & Invoice Detail)

**Requirement:** Users shall be able to rename any attachment's base name without changing its file extension.

**Flow Steps:**
1. User opens the three-dot menu on any file row and selects **Rename**.
2. The filename display switches to an inline text input pre-filled with the base name (without extension). The extension is shown as a locked label to the right.
3. User edits the base name. Pressing **Enter** or clicking the confirm (✓) button saves the rename. Pressing **Escape** or clicking the cancel (✕) button discards it.
4. System validates: name is not empty; name contains no forbidden characters (`/ \ : * ? " < > |`).
5. System checks for conflicts with other active attachment filenames. If a conflict exists, a numeric suffix (e.g. ` (1)`) is appended automatically.
6. Attachment is updated. Toast confirms: "Attachment renamed."
7. *(Invoice Detail only)* An audit log entry is created: "Attachment renamed from [old name] to [new name] by [user]."

**Prototype Reference:**
Version: v1.0 — Serrala AP2.0 Replit (current)
Screenshot: *(embed from prototype — inline rename active state)*

---

#### Flow 5 — Set as Primary (Create Invoice & Invoice Detail)

**Requirement:** Users shall be able to promote a supporting document to primary, automatically demoting the previous primary to supporting.

**Flow Steps:**
1. User opens the three-dot menu on a supporting document row and selects **Set as Primary**.
2. The option is only visible for supporting documents whose file type is eligible (PDF, JPG, JPEG, PNG).
3. System demotes the existing primary document to `attachmentType: additional`.
4. System promotes the selected file to `attachmentType: primary`.
5. The primary badge moves to the newly promoted file. Primary row moves to the top of the list.
6. Toast confirms: "Primary document updated."
7. *(Invoice Detail only)* Audit log entry is created.

**Prototype Reference:**
Version: v1.0 — Serrala AP2.0 Replit (current)
Screenshot: *(embed from prototype — three-dot menu with Set as Primary option visible)*

---

#### Flow 6 — Delete Attachment (Create Invoice & Invoice Detail)

**Requirement:** Users shall be able to soft-delete supporting documents; the primary document shall be protected from deletion unless another file is first set as primary.

**Flow Steps:**
1. User opens the three-dot menu on a supporting document row and selects **Delete**.
2. An inline confirmation appears on the row: "Delete? / Delete / Cancel".
3. User clicks **Delete** to confirm or **Cancel** to abort.
4. On confirm: the file is soft-deleted (`isDeleted: true`). It is removed from the active file list.
5. Toast confirms: "Attachment deleted."
6. *(Invoice Detail only)* Audit log entry is created.
7. If the user attempts to open the three-dot menu on the primary document, the **Delete** option is disabled with a tooltip: "Set another attachment as primary before deleting."

**Prototype Reference:**
Version: v1.0 — Serrala AP2.0 Replit (current)
Screenshot: *(embed from prototype — inline delete confirmation state)*

---

#### Flow 7 — Add Attachment via Invoice Detail — Attachments Tab

**Requirement:** Authorised users shall be able to add attachments from the Invoice Detail Attachments tab at any point before the invoice enters a post-approval status.

**Flow Steps:**
1. User navigates to the Attachments tab on Invoice Detail.
2. User clicks the **Add** button in the tab header.
3. **If a primary document already exists:** Multi-select file picker opens directly for supporting documents. Flow continues from Flow 2 Step 5.
4. **If no primary document exists:** Add Attachment dialog opens. Flow continues from Flow 1 Step 4.
5. Role and status checks are applied before the action is allowed. If blocked, the Add button is disabled and a tooltip shows the reason.

**Prototype Reference:**
Version: v1.0 — Serrala AP2.0 Replit (current)
Screenshot: *(embed from prototype — Invoice Detail Attachments tab, Add button)*

---

#### Flow 8 — Reorder Supporting Documents (Invoice Detail only)

**Requirement:** Authorised users shall be able to manually reorder supporting documents within the Attachments tab; the primary document shall always remain pinned at the top.

**Flow Steps:**
1. User clicks the **Reorder** button in the Attachments tab header. The button is disabled if fewer than 2 supporting documents exist.
2. Reorder mode activates. A drag handle appears on each supporting document row. A caption explains the interaction.
3. User drags a supporting document row to a new position using the drag handle.
4. On drop, the display order of affected rows updates immediately.
5. The primary document row has no drag handle and cannot be moved.
6. User clicks **Done** to exit reorder mode. Updated display order is saved.
7. Toast confirms: "Attachment order updated." Audit log entry is created.

**Prototype Reference:**
Version: v1.0 — Serrala AP2.0 Replit (current)
Screenshot: *(embed from prototype — Invoice Detail Attachments tab in reorder mode)*

---

### Section 5 — Acceptance Criteria

**Create Invoice — Attachments Section**

- [ ] The helper text in the Attachments drop-zone reads exactly: "Primary document required · 100MB per file"
- [ ] Hovering the Browse Files button shows a tooltip listing primary-eligible types (PDF, JPG, JPEG, PNG) and all supporting document types
- [ ] Clicking Browse Files with no primary document opens the Add Attachment dialog with exactly two options: Primary document and Supporting documents
- [ ] Clicking Browse Files when a primary document exists opens the multi-select file picker directly — the Add Attachment dialog does not appear
- [ ] Dropping files onto the drop-zone with no primary document opens the Add Attachment dialog and processes the dropped files when the user selects a type (no second file picker opens)
- [ ] Dropping files onto the drop-zone when a primary document exists processes the files directly as supporting documents — no dialog appears
- [ ] Files larger than 100 MB are rejected with a toast: "File too large — [filename] exceeds the 100 MB file size limit."
- [ ] Risky file extensions (EXE, BAT, CMD, JS, VBS, PS1, HTML, SVG, XLSM, DOCM) are blocked with a toast: "Upload blocked — [filename] could not be uploaded because the file type is not supported."
- [ ] Attempting to upload a non-eligible file type as primary (e.g. DOCX) is blocked with a toast: "Unsupported file type — Only PDF, JPG, JPEG, and PNG files can be used as the primary document."
- [ ] After upload, the compact file list appears below the drop-zone with the primary document first (Primary badge visible)
- [ ] The three-dot menu on the primary document shows Delete as disabled; supporting document rows show Delete as enabled
- [ ] Inline rename preserves the file extension and blocks forbidden characters
- [ ] Duplicate filenames are auto-resolved with a numeric suffix — user is not prompted
- [ ] Set as Primary is only visible for supporting documents with an eligible file type (PDF, JPG, JPEG, PNG)

**Invoice Detail — Attachments Tab**

- [ ] The Add button skips the Add Attachment dialog and opens the supporting documents file picker directly when a primary document exists
- [ ] The Add button opens the Add Attachment dialog when no primary document exists
- [ ] The Add button is disabled for read-only roles (Approver, Buyer, Requisitioner, MDM Specialist) with a tooltip explaining the reason
- [ ] The Add button is disabled once the invoice reaches a post-approval status (Awaiting Approval and later) with a tooltip
- [ ] The Add button is disabled when the invoice is locked by another user with a tooltip
- [ ] The Reorder button is disabled when fewer than 2 supporting documents exist
- [ ] In reorder mode, the primary document row has no drag handle and cannot be moved
- [ ] Exiting reorder mode persists the updated display order
- [ ] Every add, rename, delete, reorder, and set-as-primary action creates an audit log entry with actor name, timestamp, and a before/after description
- [ ] The primary document cannot be deleted; its Delete menu item is disabled with a tooltip

---

### Section 6 — Out of Scope

The following are explicitly out of scope for this feature:

- Virus or malware scanning of uploaded files
- Preview rendering for non-PDF file types inside the Invoice Detail document viewer
- Bulk delete of multiple attachments at once
- Permanent (hard) delete — all deletes are soft deletes
- Version history per individual attachment file
- External sharing or supplier-facing attachment portal
- Email notifications triggered by attachment events
- Attachment analytics or reporting (e.g. count of invoices missing a primary document)
- Enforcing primary document upload as a hard gate before invoice submission (validation only — not a blocker in this release)

---

### Section 7 — UX Expectations & Interaction Notes

*The Replit prototype is the source of truth for layout and component structure. This section captures behaviours the prototype may not communicate clearly.*

#### Validation Rules

| Field / Action | Validation | Error Message (Toast) |
|---|---|---|
| Any file upload | Max 100 MB per file | "File too large — [filename] exceeds the 100 MB file size limit." |
| Any file upload | Extension not in blocked list | "Upload blocked — [filename] could not be uploaded because the file type is not supported." |
| Primary document upload | Extension must be PDF, JPG, JPEG, or PNG | "Unsupported file type — Only PDF, JPG, JPEG, and PNG files can be used as the primary document." |
| Supporting document upload | Extension must be in allowed list | "Upload blocked — [filename] could not be uploaded because the file type is not supported." |
| Rename — base name | Cannot be empty | "Invalid file name — File name cannot be empty." |
| Rename — base name | Cannot contain: `/ \ : * ? " < > |` | "Invalid file name — File name cannot contain: / \ : * ? \" < > |" |
| Set as Primary | File must be PDF, JPG, JPEG, or PNG | "Unsupported file type — Only PDF, JPG, JPEG, and PNG files can be set as the primary document." |
| Delete — primary document | Blocked until another file is set as primary | Tooltip: "Set another attachment as primary before deleting." |

#### Interaction Patterns

- The drop-zone highlights (border colour changes to primary, background tints) while files are dragged over it and resets immediately when the drag leaves.
- The Add Attachment dialog on Create Invoice is dismissed without processing if the user closes it after dropping files — the dropped files are discarded.
- The Add Attachment dialog on Invoice Detail shows the Primary document option as disabled (greyed out, tooltip) when a primary already exists — this handles the edge case where the dialog is opened via a code path that does not yet check for an existing primary.
- Inline rename activates immediately on selecting Rename from the menu — no secondary dialog or modal.
- Confirming a rename with the same base name as the existing name is a no-op — no toast, no error.
- Duplicate filename auto-resolution appends ` (1)`, ` (2)`, etc. to the base name — the extension is not modified.
- Only one file can be the primary document at a time. Uploading a new primary file automatically demotes the previous primary to supporting — users are not asked to confirm this demotion.
- The compact file list on Create Invoice does not support drag-to-reorder. Reorder is an Invoice Detail-only feature.
- File size is displayed in a human-readable format: bytes below 1 KB shown as "X B"; below 1 MB shown as "X.X KB"; above shown as "X.X MB".

#### Edge Cases & Empty States

- If all uploaded files are rejected by validation (all too large or wrong type), no file list appears and the drop-zone remains as the only UI element in the section.
- If a user uploads multiple files in a single batch and some pass validation while others fail, the passing files are added and individual toasts are shown for each rejection — the batch is not treated as all-or-nothing.
- If the primary document is the only active attachment, the Set as Primary option does not appear for it in the menu (it is already primary). The Delete option is disabled.
- On Invoice Detail, if the active attachments list becomes empty (all supporting docs deleted and no primary), the system shows a warning toast that the invoice must have a primary attachment.
- Reorder mode on Invoice Detail automatically exits if the page is navigated away from without clicking Done — changes made during that session are not saved if the user navigates away before clicking Done.

---

### Section 8 — Integration & Dependency Notes

| Dependency | Nature | Impact on Feature | Owner |
|---|---|---|---|
| Browser File API | File picking, drag-and-drop, and `URL.createObjectURL` for local preview URLs | Feature relies on browser-native file handling; no backend file storage is implemented in this prototype release | Engineering |
| Invoice Audit Log | Attachment events must be appended to the invoice's existing audit trail | Set as Primary, Rename, Delete, and Add actions must integrate with the existing `addAuditEvent` function in Invoice Detail | Engineering |
| Invoice Lock Service | Attachment management is blocked when the invoice is locked by another user | Feature must read from the existing `lockState` used elsewhere in Invoice Detail | Engineering |
| Invoice Status | Post-approval statuses block all attachment management | Feature must read from the existing invoice status and compare against `POST_APPROVAL_INVOICE_STATUSES` | Engineering |
| Role / Permission System | Only Admin, AP Manager, and AP Specialist may manage attachments | Feature must read from the existing `currentRole` used elsewhere in Invoice Detail | Engineering |

---

### Section 9 — Prototype Reference Log

| Version | Date | URL | What Changed | Approved by |
|---|---|---|---|---|
| v1.0 | July 2026 | Serrala AP2.0 Replit (current) | Initial implementation — Create Invoice Attachments section wired; Invoice Detail Add button flow corrected | Mohan |

**Current Approved Version:** v1.0

---

## PRD Readiness Checklist

- [x] Feature Overview is clear and complete
- [ ] All Open Questions (Section 2) are either Resolved or have a named owner and target date — *owners assigned, target dates TBD*
- [x] Business Scenario gives sufficient context for TSD authoring
- [x] All key flows are documented with step-by-step detail
- [ ] Every flow has a versioned prototype screenshot — *screenshots to be embedded before Phase 2*
- [x] Acceptance Criteria are binary and testable
- [x] Out of Scope is explicitly defined
- [x] UX Expectations section captures validations and interaction patterns
- [x] Prototype Reference Log is current — latest approved version linked
- [ ] PRD is approved by Mohan
- [ ] Epic in Jira is complete and linked to this PRD

**Gate:** If any item is unchecked, PRD is returned to PO. Phase 2 does not begin.

---

## Version History

| Version | Date | Author | Changes |
|---|---|---|---|
| v1.0 | July 2026 | Mohan (PM) | Initial draft — restructured to AP2.0 Confluence PRD template |
