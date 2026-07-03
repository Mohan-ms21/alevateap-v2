# PRD: Invoice Attachments

**Product Area:** Accounts Payable — Invoice Processing
**Surfaces Covered:** Create Invoice page · Invoice Detail page (Attachments tab)
**Status:** Implemented

---

## 1. Overview

Every invoice in the system must carry a **primary document** — the canonical invoice file shown in the document viewer — plus any number of **supporting documents** (receipts, correspondence, justifications, etc.). Attachment management is available at two points in the invoice lifecycle:

| Surface | Purpose |
|---|---|
| Create Invoice — Attachments section | Attach files before the invoice is submitted for the first time |
| Invoice Detail — Attachments tab | Manage attachments throughout the invoice's lifecycle, subject to role and status constraints |

Both surfaces share the same file-validation rules and business logic. Their UIs are intentionally different: the Create Invoice surface uses a compact drop-zone + inline file list; the Invoice Detail surface uses a full card-based attachment manager.

---

## 2. Attachment Types

| Type | Description | Allowed File Types | Multiplicity |
|---|---|---|---|
| **Primary document** | The main invoice file, displayed in the document viewer | PDF, JPG, JPEG, PNG | Exactly one per invoice |
| **Supporting document** | Any additional file related to the invoice | PDF, DOC, DOCX, MSG, EML, XML, UBL, JPG, JPEG, PNG, TIF, TIFF, CSV, XLS, XLSX, ZIP, JSON, TXT | Zero or more |

---

## 3. Shared Rules (both surfaces)

### 3.1 File validation

| Rule | Detail |
|---|---|
| **Maximum file size** | 100 MB per file |
| **Risky extensions blocked** | EXE, BAT, CMD, JS, VBS, PS1, HTML, SVG, XLSM, DOCM — rejected with a toast |
| **Primary type restriction** | Only PDF, JPG, JPEG, PNG may be uploaded as the primary document |
| **Supporting type restriction** | All allowed extensions listed in §2; risky extensions always blocked |

### 3.2 Duplicate filename handling

When an uploaded file's name conflicts with an existing active attachment, the system auto-deduplicates by appending ` (n)` to the base name (e.g. `invoice.pdf` → `invoice (1).pdf`). The user is not prompted.

### 3.3 Primary document invariant

- An invoice may have **at most one** active primary document at any time.
- Uploading a new primary file automatically demotes the existing primary to a supporting document.
- The primary document **cannot be deleted** unless another file is first promoted to primary.

### 3.4 Rename constraints

- Only the base name may be changed; the file extension is locked.
- Base names may not be empty.
- Characters not allowed in base names: `/ \ : * ? " < > |`
- If the renamed file would conflict with an existing name, the system auto-deduplicates.

### 3.5 Soft delete

Files are soft-deleted (marked `isDeleted: true`) rather than permanently removed, preserving the audit trail.

---

## 4. Create Invoice — Attachments Section

### 4.1 Layout

The Attachments section is a Card placed in the main form column, below Other Charges. It contains:

1. A **dashed drop-zone** with upload icon, helper text, and a Browse Files button.
2. A **compact file list** that appears below the drop-zone once files are uploaded.

The section title, upload icon, drop-zone border/spacing, and Browse Files button are the same visual components as before; no layout redesign is applied.

### 4.2 Helper text

```
Primary document required · 100MB per file
```

### 4.3 Browse Files button — tooltip

Hovering the Browse Files button shows a tooltip listing supported file types:

- **Primary:** PDF, JPG, JPEG, PNG
- **Supporting:** PDF, DOC, DOCX, MSG, EML, XML, UBL, JPG, JPEG, PNG, TIF, TIFF, CSV, XLS, XLSX, ZIP, JSON, TXT

### 4.4 Browse Files button — click behavior

| Condition | Behavior |
|---|---|
| No primary document exists | Open the **Add Attachment dialog** (see §4.6) |
| Primary document already exists | Skip the dialog; directly open a **multi-select file picker** filtered to supporting document types |

### 4.5 Drop-zone — drag-and-drop behavior

| Condition | Behavior |
|---|---|
| No primary document exists | Open the **Add Attachment dialog** (see §4.6) with the dropped file(s) held in memory; the user's dialog choice determines how those files are processed |
| Primary document already exists | Process dropped files directly as supporting documents, applying all validation rules |

The drop-zone provides a visible active state (highlighted border + background tint) while files are dragged over it.

### 4.6 Add Attachment dialog

Triggered when there is no primary document and the user clicks Browse Files or drops files.

Contains two options:

| Option | Description | File picker |
|---|---|---|
| **Primary document** | The main invoice file. PDF, JPG, JPEG, or PNG only. | Single-select, filtered to primary types |
| **Supporting documents** | Receipts, justifications, or correspondence. Multiple files allowed. | Multi-select, filtered to all allowed supporting types |

Selecting either option closes the dialog and opens the corresponding file picker. If files were already dropped onto the drop-zone, the picker is skipped and the dropped files are processed according to the chosen type.

### 4.7 Compact file list

Displayed below the drop-zone after at least one file is uploaded. Primary document is always first; supporting documents follow.

Each row shows:

| Element | Detail |
|---|---|
| File icon | Tinted to indicate primary vs supporting |
| Filename | Truncated if long; editable via Rename (see §4.8) |
| **Primary** badge | Shown on the primary document row only |
| File size | Formatted (B / KB / MB) |
| Three-dot menu | Actions: Set as Primary, Rename, Delete |

### 4.8 Three-dot menu actions

| Action | Availability | Behavior |
|---|---|---|
| **Set as Primary** | Supporting documents only, and only if the file type is eligible (PDF, JPG, JPEG, PNG) | Promotes the file to primary; the existing primary (if any) becomes supporting |
| **Rename** | All files | Activates inline rename: shows a text input pre-filled with the base name, a locked extension label, a confirm (✓) button, and a cancel (✕) button. Enter key confirms, Escape cancels |
| **Delete** | Supporting documents only | Shows an inline confirmation ("Delete? / Delete / Cancel") before soft-deleting. The primary document's Delete option is disabled with a tooltip |

---

## 5. Invoice Detail — Attachments Tab

### 5.1 Access and permissions

| Role | Permissions |
|---|---|
| Admin, AP Manager, AP Specialist | Full management: add, rename, delete, reorder, set primary |
| Approver, Buyer, Requisitioner, MDM Specialist | View, open, and download only |

### 5.2 Lifecycle lock

Once the invoice status reaches **Awaiting Approval, Pending Approval, In Review, Approved, Rejected, Posted, Paid,** or **Completed**, all attachment management actions are blocked. The invoice entering these statuses is considered "post-approval" and the attachment record is frozen.

Additionally, if the invoice is **locked by another user**, management actions are blocked for the duration of that lock.

Blocked actions surface a tooltip explaining the reason.

### 5.3 Tab header controls

| Control | Behavior |
|---|---|
| **Reorder** button | Toggles reorder mode. Disabled if fewer than 2 supporting documents exist or if actions are blocked |
| **Add** button | Opens file picker directly if a primary document exists (supporting types, multi-select). Opens the Add Attachment dialog if no primary exists. Disabled if actions are blocked |

### 5.4 Attachment list

Sorted display: primary document always first (pinned), supporting documents follow in their display order.

Each row shows:

| Element | Detail |
|---|---|
| Drag handle | Visible in reorder mode; only on supporting document rows |
| File icon | Tinted to indicate primary vs supporting |
| Filename | Inline-editable via Rename |
| **Primary** badge | Shown on the primary document row only |
| Uploader name | Person who uploaded the file |
| Upload timestamp | Date and time of upload |
| File size | Formatted (B / KB / MB) |
| View button | Opens the file in a new browser tab |
| Download button | Downloads the file |
| Three-dot menu | Actions: Set as Primary, Rename, Delete |

### 5.5 Add Attachment dialog

Same two-option dialog as §4.6. The **Primary document** option is disabled (greyed out with tooltip) if a primary document already exists, because the Add button in the tab header already bypasses the dialog in that case.

### 5.6 Reorder mode

When reorder mode is active:

- Supporting document rows become draggable (drag handle visible, cursor changes).
- The primary document row is pinned and cannot be dragged.
- Row display order reflects `displayOrder` values; reordering updates those values.
- A descriptive caption appears below the header explaining the reorder interaction.
- Click **Done** to exit reorder mode.

### 5.7 Three-dot menu actions

| Action | Availability | Behavior |
|---|---|---|
| **Set as Primary** | Supporting documents that are PDF, JPG, JPEG, or PNG, and only when actions are not blocked | Promotes to primary; previous primary becomes supporting. Emits an audit event |
| **Rename** | All files, when actions are not blocked | Inline rename (same UX as §4.8). Emits an audit event on save |
| **Delete** | Supporting documents only, when actions are not blocked | Inline confirmation before soft-delete. Primary document Delete is disabled with a tooltip. Emits an audit event |

### 5.8 Audit trail

Every attachment action (add, rename, delete, reorder, set-as-primary) appends a plain-text event to the invoice's audit log, including the acting user's name and a before/after description where applicable.

---

## 6. File Type Reference

### Primary-eligible types
`PDF · JPG · JPEG · PNG`

### All supported supporting document types
`PDF · DOC · DOCX · MSG · EML · XML · UBL · JPG · JPEG · PNG · TIF · TIFF · CSV · XLS · XLSX · ZIP · JSON · TXT`

### Always-blocked (risky) extensions
`EXE · BAT · CMD · JS · VBS · PS1 · HTML · SVG · XLSM · DOCM`

---

## 7. Toast Notifications

| Trigger | Toast |
|---|---|
| Primary document added | "Primary document added." |
| Primary document replaced | "Primary attachment updated." |
| Supporting document(s) added | "Attachment added." / "N attachments added." |
| Primary promoted via Set as Primary | "Primary document updated." / "Primary attachment updated." |
| Rename saved | "Attachment renamed." |
| Delete confirmed | "Attachment deleted." |
| File too large (>100 MB) | "File too large — {filename} exceeds the 100 MB file size limit." |
| Risky extension blocked | "Upload blocked — {filename} could not be uploaded because the file type is not supported." |
| Wrong type for primary slot | "Unsupported file type — Only PDF, JPG, JPEG, and PNG files can be used as the primary document." |
| Action blocked (role/status/lock) | "Action not allowed — {reason}" |

---

## 8. Out of Scope

- Virus/malware scanning of uploaded files.
- Preview rendering for non-PDF file types inside the document viewer.
- Bulk delete.
- Permanent (hard) delete.
- Version history per attachment.
- External sharing / supplier-facing attachment portal.
