# PRD: Invoices — Comments & Messaging

---

## Document Header

| Field | Value |
|-------|-------|
| Feature Name | Invoices — Comments & Messaging |
| Epic Reference | AP2.0-EPIC-Invoices-Comments (JIRA/Epic/JIRA_EPIC_Invoices_Comments.md) |
| Prototype Reference | https://workspace.mohanrajasivaku.replit.app/invoices |
| PRD Version | v1.4 |
| Author | Product Owner |
| Approved by | Mohan |
| Status | Final |
| Date | July 29, 2026 |
| Engineering Counterpart | Kaushal |

---

## Section 1 — Feature Overview

The Comments feature provides structured, in-context communication on individual invoices within Alevate AP. It lives in the Comments tab of the Invoice Detail page. All comments are a single unified type — visible to all Alevate users with access to the invoice. Comments are displayed in a single feed ordered newest first, with the 4 most recent shown by default; a **"Show N more comments"** / **"Show fewer comments"** toggle reveals the rest when there are more than 4. The composer supports **@mentions** with a search-as-you-type user picker that inserts the tagged user's **full name** (e.g. `@John Smith`). Threaded replies allow organised back-and-forth within a conversation thread — replies are collapsed by default and expandable with a **"Show N replies"** toggle; users can reply to any existing reply, and all replies (regardless of which reply was clicked) appear at a single flat indentation level beneath the parent comment; the reply composer also supports @mentions. All comments are timestamped, attributed, and recorded in the invoice's audit trail, making the Comments feature both a communication tool and a compliance record.

---

## Section 2 — Open Questions

| # | Question | Owner | Target Date | Status |
|---|----------|-------|-------------|--------|
| 1 | Should @mentioned users receive an in-app notification when they are mentioned in a comment? | Mohan | TBD | Open |
| 2 | Should comments be editable or deletable by the author after submission? | Mohan | Resolved | Resolved — comments are immutable once submitted; no editing or deletion is supported. |
| 3 | Is there a maximum character length for comment text? If so, should long comments be expandable (show more / show less) in the feed? | Mohan | TBD | Open |

---

## Section 3 — Business Scenario

**Current state:** Invoice-level communication in most AP environments happens outside the AP system — in email threads, Teams messages, or verbal conversations. An AP Specialist who needs to ask a supplier for a backup document sends an email. An Approver who wants to note why they approved a high-variance invoice adds a comment in a separate system. Months later, when an auditor asks "why was this variance accepted?", the AP team cannot produce a structured answer — the reasoning is buried in someone's inbox.

**Who the users are:** AP Specialists use Comments to communicate with colleagues about processing decisions and exception handling. AP Managers use the Comments tab to monitor communication activity and add context notes. Approvers add comments to document their approval rationale. Finance Controllers reference the comment history during period-close and audit reviews.

**Trigger:** A user opens the Comments tab when: they need to add a note about a processing decision, they want to check whether a colleague has already left context on the invoice, or they are reviewing the invoice history for an audit.

**End state:** All invoice-level communication is attached to the invoice record. A comment capturing the approval rationale is findable years later in the Full Audit view. No communication about the invoice lives outside Alevate.

---

## Section 4 — Key Requirements / Flows

---

### Flow 1 — Viewing Comments

**Requirement:** The Comments tab displays all invoice comments in a unified, reverse-chronological feed (newest first). The 4 most recent comments are shown by default; a "Show N more comments" / "Show fewer comments" toggle appears when there are more than 4. Replies are collapsed by default beneath each comment.

**Flow Steps:**

1. User opens the Invoice Detail page and clicks the **Comments** tab.
2. The feed shows the 4 most recent comments, newest first. If the invoice has more than 4 comments, a "Show N more comments" button appears below the list.
3. Each comment shows: author avatar, author full name, timestamp, and the comment body text. Comments that have replies show a "Show N replies" toggle.
4. If no comments exist on the invoice, the feed shows: "No comments yet."

**Prototype Reference:**
- Version: v1.3 — July 27, 2026
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 2 — Adding a Comment

**Requirement:** Users can add a comment to an invoice using the comment composer. The comment is immediately visible to all Alevate users with access to the invoice.

**Flow Steps:**

1. User is on the Comments tab. The composer is at the bottom of the tab.
2. The Submit button is disabled — the text field is empty.
3. User types: "Checked with procurement — the unit price difference is due to an approved spot-buy rate. Safe to proceed."
4. User types "@" — a user-picker dropdown appears. User types "Maria" — the dropdown filters to matching users. User selects "Maria Garcia."
5. The text field now shows: "Checked with procurement — the unit price difference is due to an approved spot-buy rate. Safe to proceed. @Maria Garcia"
6. The Submit button is now active. User clicks Submit.
7. The text field clears. The new comment appears at the top of the feed with: author avatar, full name, timestamp, and the comment body with `@Maria Garcia` highlighted as a mention (full name highlighted as a single token).

**Prototype Reference:**
- Version: v1.3 — July 27, 2026
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 3 — Threaded Replies

**Requirement:** Users can reply to any existing comment or to any existing reply. All replies — including replies to replies — appear at a single flat indentation level beneath the parent comment. Replies are collapsed by default. The reply composer supports @mentions identically to the main composer. After posting a reply, the parent thread auto-expands to reveal it.

**Flow Steps:**

1. User sees a comment from Maria Garcia: "Exception raised due to price variance on Line 2. Can someone verify with the vendor?" A Reply button is visible beneath the comment.
2. User clicks "Reply" on that comment — a reply composer opens inline, indented beneath the comment.
3. The reply composer supports @mentions. User types "@" — the user-picker dropdown appears. User selects "John Smith." The text field shows `@John Smith — confirmed with vendor, new rate applies. Updating unit price now.`
4. User submits — the parent comment's reply thread auto-expands. The reply appears indented beneath Maria's comment with: author avatar, full name, timestamp, and the reply body with `@John Smith` highlighted as a single token. A "Hide replies" toggle now appears on Maria's comment.
5. A second user adds another reply to the same comment — it stacks beneath the first reply in chronological order at the same indentation level.
6. User hovers over an existing reply — a Reply button appears. User clicks it and submits a reply to that reply — the new reply appears at the same flat indentation level as all other replies beneath Maria's comment (not nested deeper). The parent thread auto-expands to show it.

**Prototype Reference:**
- Version: v1.4 — July 29, 2026
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 4 — Audit Trail Integration

**Requirement:** Every submitted comment is recorded as an event in the invoice's Full Audit view and is available as a content type in the Audit Packet export.

**Flow Steps:**

1. User submits a comment — the comment appears at the top of the Comments tab feed.
2. User navigates to the Audit tab and selects **Full Audit** view.
3. The most recent entry in the Full Audit table shows: event type icon, actor name, timestamp matching the comment submission time, and detail text: "Comment added: 'Exception resolved — vendor confirmed…'" (truncated if very long).
4. User opens the Audit Packet dialog — the **Comments** checkbox is present and checked by default.
5. User generates the Audit Packet with Comments included — the downloaded document contains a Comments section listing all comments with author, timestamp, and full text.

**Prototype Reference:**
- Version: v1.3 — July 27, 2026
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

## Section 5 — Acceptance Criteria

### Feed

- [ ] The feed renders all comments together, newest comment first. Replies are rendered beneath their parent comment regardless of overall chronological position.
- [ ] The feed shows the 4 most recent comments by default. When the invoice has more than 4 comments, a "Show N more comments" button appears below the list. Clicking it reveals all comments; "Show fewer comments" collapses back to 4. The toggle does not appear when there are 4 or fewer comments.
- [ ] When a new comment is submitted, it appears immediately at the top of the feed without a page reload.
- [ ] Empty state when no comments exist: "No comments yet."

### Comment Display

- [ ] Each comment displays: author avatar, author full name, timestamp in user's local timezone, comment body, and a Reply action.
- [ ] @mentions in comment body text are visually distinguished from plain text (e.g., bold or accent-coloured). The full name (e.g. `@John Smith`) is highlighted as a single token — not just the first word.

### Composer

- [ ] The Submit button is disabled when the text field is empty. It becomes active on the first character entered.
- [ ] Typing "@" in the composer opens a user-picker dropdown. Continuing to type filters the dropdown. Selecting a user inserts the full `@First Last` mention into the text field at the cursor position.
- [ ] After submitting a comment, the text field clears and the new comment appears at the top of the feed without a page reload.

### Threaded Replies

- [ ] Clicking "Reply" on a comment opens a reply composer inline beneath that comment.
- [ ] The reply composer supports @mentions identically to the main composer — typing "@" opens the user-picker dropdown and selecting a user inserts the full `@First Last` mention.
- [ ] Submitted replies are visually indented beneath the parent comment. All replies — including replies to replies — appear at the same flat indentation level under the parent comment. Multiple replies stack in chronological order (oldest reply first).
- [ ] Replies are collapsed by default. A "Show N replies" / "Hide replies" toggle appears on any comment that has at least one reply. N reflects the total count of all replies in the thread (including replies to replies), not only direct replies.
- [ ] The Reply action is available on every reply — hovering a reply reveals its Reply button. Clicking it opens an inline composer. The submitted reply is appended to the parent comment's flat reply list at the same indentation level as all other replies; it is never nested deeper.
- [ ] After a reply is posted, the parent thread auto-expands so the new reply is immediately visible without a manual expand step.

### Audit Trail Integration

- [ ] After submitting a comment, a corresponding entry appears in the Full Audit view with: author name, timestamp, and a truncated excerpt of the comment text.
- [ ] The "Comments" checkbox in the Audit Packet dialog includes all submitted comments when checked. The downloaded packet contains a Comments section with author, timestamp, and full comment text for each entry.

---

## Section 6 — Out of Scope

- In-app notifications to @mentioned users — dependent on Notification Service availability.
- Comment editing or deletion after submission — comments are immutable in this release.
- Rich text formatting in comments (bold, italics, bullet lists, code blocks) — plain text with @mention support only.
- File or image attachments on comments — attachments are managed at the invoice document level.
- Comments on non-invoice records — Supplier profile internal notes are managed in the Suppliers module; Entity notes are managed in the Entity Management module.
- Comment search or keyword filter within the Comments tab — future release.
- Thumbs-up reactions on comments — removed from this release; may be reconsidered in a future iteration.
- Filter toggle (All / Internal / Supplier) — removed from this release; all comments are shown in a single unified feed.
- Two-type comment model (Internal Note / Supplier Message) — removed from this release; all comments are a single unified type visible to all Alevate users with invoice access.

---

## Section 7 — UX Expectations & Interaction Notes

### Validation Rules

| Field / Action | Validation | Error Message |
|----------------|------------|---------------|
| Comment text | Required — non-empty | Submit button is disabled until at least one character is entered |
| Reply text | Required — non-empty | Reply submit button is disabled until at least one character is entered |

### Interaction Patterns

- Comment timestamps use relative display for recent events (e.g., "2 minutes ago", "Yesterday at 3:15 PM") and absolute display for older entries (e.g., "Mar 12, 2026 at 3:15 PM"). The threshold for switching from relative to absolute is to be confirmed.
- When the Reply composer is open inline, other Reply buttons on other comments are disabled until the open reply is either submitted or dismissed. Only one reply composer can be open at a time.
- Pressing Escape in the reply composer dismisses it without submitting.
- Pressing Cmd/Ctrl + Enter in either the main composer or the reply composer submits the comment.

### Edge Cases & Empty States

- If the Comments tab has no comments, the feed shows the empty state message: "No comments yet."
- If a comment is extremely long (e.g., 2,000 characters), the comment body in the feed is truncated with a "Show more / Show less" toggle. The full text is included in the Audit Packet regardless of truncation in the UI.
- If an @mentioned user is deactivated or removed from Alevate after the comment was submitted, the @mention text remains in the comment body. It is not removed — it becomes a plain-text display.
- If the user submits a comment and then immediately navigates away from the Invoice Detail page, the comment has already been submitted — navigating back shows the comment in the feed. There is no draft-save mechanism.

---

## Section 8 — Integration & Dependency Notes

| Dependency | Nature | Impact on Feature | Owner |
|------------|--------|-------------------|-------|
| Audit Trail / Event Store | Every submitted comment must be written to the invoice's audit event store | Full Audit view and Audit Packet Comments content depend on comment events being persisted in the audit store | Engineering |
| Notification Service | @mention notifications require the Notification Service | Comments feature works without notifications — mentions are visible in the feed, delivery is a separate capability | Engineering |
| User Directory | @mention user picker requires access to the Alevate user directory | The user picker cannot function without an API to search active users by name | Engineering |
| Audit Packet Service | The "Comments" content type in Audit Packet requires the packet generator to access comment records | Comments are included in the packet only if the packet generation service has access to the comment data store | Engineering |

---

## Section 9 — Prototype Reference Log

| Version | Date | URL | What Changed | Approved by |
|---------|------|-----|-------------|-------------|
| v1.0 | May 28, 2026 | https://workspace.mohanrajasivaku.replit.app/invoices | Initial prototype — Comments tab with All / Internal / Supplier filter toggle; comment feed (newest first) with author avatar, full name, type badge, timestamp, body with @mention highlighting, Reply action, and thumbs-up reaction; composer with Internal Note / Supplier Message mode toggle, @mention user-picker, disabled-until-non-empty Submit; threaded replies (indented, inheriting parent type); reaction toggle (1 per user per comment); audit trail integration (Full Audit entry per comment, Audit Packet Comments checkbox). | Mohan |
| v1.1 | July 24, 2026 | https://workspace.mohanrajasivaku.replit.app/invoices | Prototype updates: (1) Removed All / Internal / Supplier filter toggle — unified feed shows all comment types together, newest first. (2) Removed composer mode toggle (Internal Note / Supplier Message selector) — single unified composer. (3) Removed thumbs-up Reaction button — Reply action preserved. (4) Fixed @mention to insert full name (e.g. `@John Smith`); mention highlight covers the full two-word name as a single token. (5) Reply composer now supports @mention autocomplete identically to the main composer. | Mohan |
| v1.2 | July 27, 2026 | https://workspace.mohanrajasivaku.replit.app/invoices | Prototype updates: (1) Removed Attach button from composer toolbar. (2) Feed limited to 4 most recent comments by default; "Show N more comments" / "Show fewer comments" toggle appears when count > 4. (3) Replies collapsed by default with "Show N replies" / "Hide replies" toggle. (4) Reply action available at any depth — Reply button revealed on hover; recursive threading enabled. (5) Parent thread auto-expands after a reply is posted. | Mohan |
| v1.3 | July 27, 2026 | https://workspace.mohanrajasivaku.replit.app/invoices | Removed two-type comment model: (1) Single unified comment type — all comments visible to Alevate users with invoice access; Internal Note and Supplier Message distinction eliminated. (2) Removed type badges (Internal / Via Supplier Portal) from comment display and reply inheritance. (3) Flow 3 (Sending a Supplier Message) removed. (4) Removed type labels from audit entries. (5) Removed Supplier Portal dependency. | Mohan |
| v1.4 | July 29, 2026 | https://workspace.mohanrajasivaku.replit.app/invoices | Flat threading model: (1) Replaced recursive/deep-nesting reply model with flat threading — all replies, including replies to replies, appear at a single indentation level beneath the parent comment. (2) Updated "Show N replies" count to reflect total replies across the full thread (not direct replies only). (3) Removed "indented one level deeper" behaviour from Reply-on-reply interaction — submitted reply is always appended to the root comment's flat reply list. (4) Flow 3 step 6 updated to reflect flat reply behaviour. (5) Feature Overview and all Acceptance Criteria updated accordingly. | Mohan |

**Current Approved Version:** v1.4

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
