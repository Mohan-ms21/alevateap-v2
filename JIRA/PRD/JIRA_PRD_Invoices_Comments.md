# PRD: Invoices — Comments & Messaging

---

## Document Header

| Field | Value |
|-------|-------|
| Feature Name | Invoices — Comments & Messaging |
| Epic Reference | AP2.0-EPIC-Invoices-Comments (JIRA/Epic/JIRA_EPIC_Invoices_Comments.md) |
| Prototype Reference | https://workspace.mohanrajasivaku.replit.app/invoices |
| PRD Version | v1.1 |
| Author | Product Owner |
| Approved by | Mohan |
| Status | Draft |
| Date | July 24, 2026 |
| Engineering Counterpart | Kaushal |

---

## Section 1 — Feature Overview

The Comments feature provides structured, in-context communication on individual invoices within Alevate AP. It lives in the Comments tab of the Invoice Detail page and supports two communication modes: **Internal Notes** (private to the AP team) and **Supplier Messages** (visible to the supplier via the portal). All comments are displayed together in a single feed ordered newest first. The composer supports **@mentions** with a search-as-you-type user picker that inserts the tagged user's **full name** (e.g. `@John Smith`). Threaded replies allow organised back-and-forth within a conversation thread, and the reply composer also supports @mentions. All comments — regardless of type — are timestamped, attributed, and recorded in the invoice's audit trail, making the Comments feature both a communication tool and a compliance record.

---

## Section 2 — Open Questions

| # | Question | Owner | Target Date | Status |
|---|----------|-------|-------------|--------|
| 1 | Should Supplier Messages be sent to the supplier's email address immediately upon submission, or only visible in the Supplier Portal when the supplier logs in? | Mohan | TBD | Open |
| 2 | Should @mentioned users receive an in-app notification when they are mentioned in a comment? If yes, does this apply to both Internal Notes and Supplier Messages? | Mohan | TBD | Open |
| 3 | Should comments be editable or deletable by the author after submission? If so, should edit/delete be available for a limited time window only? | Mohan | TBD | Open |
| 4 | Should the supplier be able to reply to a Supplier Message from within the portal, and if so, does that reply appear in the Comments tab as a Supplier-type message? | Mohan | TBD | Open |
| 5 | Should Internal Notes be visible to all Alevate users with invoice access, or restricted to the AP team role (i.e., hidden from Approvers and Finance Controllers)? | Mohan | TBD | Open |
| 6 | Is there a maximum character length for comment text? If so, should long comments be expandable (show more / show less) in the feed? | Mohan | TBD | Open |
| 7 | Should replies to a Supplier Message always be Supplier Messages, or should a user be able to add an Internal Note as a reply to a Supplier thread (creating a mixed-type thread)? | Mohan | TBD | Open |

---

## Section 3 — Business Scenario

**Current state:** Invoice-level communication in most AP environments happens outside the AP system — in email threads, Teams messages, or verbal conversations. An AP Specialist who needs to ask a supplier for a backup document sends an email. An Approver who wants to note why they approved a high-variance invoice adds a comment in a separate system. Months later, when an auditor asks "why was this variance accepted?", the AP team cannot produce a structured answer — the reasoning is buried in someone's inbox.

**Who the users are:** AP Specialists use Internal Notes to communicate with colleagues about processing decisions and exception handling. AP Managers use the Comments tab to monitor communication activity and add context notes. Approvers add Internal Notes to document their approval rationale. Supplier-facing communication is sent as Supplier Messages — visible to the supplier through the portal without the supplier needing to contact AP by email. Finance Controllers reference the comment history during period-close and audit reviews.

**Trigger:** A user opens the Comments tab when: they need to add a note about a processing decision, they want to check whether a colleague has already communicated with the supplier, they need to send a request for documentation to a supplier, or they are reviewing the invoice history for an audit.

**End state:** All invoice-level communication is attached to the invoice record. An Internal Note capturing the approval rationale is findable years later in the Full Audit view. A Supplier Message requesting backup documentation is delivered through the portal and the supplier's response (if configured) appears in the same thread. No communication about the invoice lives outside Alevate.

---

## Section 4 — Key Requirements / Flows

---

### Flow 1 — Viewing Comments

**Requirement:** The Comments tab displays all invoice comments in a unified, reverse-chronological feed (newest first). All comment types (Internal Notes and Supplier Messages) are shown together.

**Flow Steps:**

1. User opens the Invoice Detail page and clicks the **Comments** tab.
2. The feed shows all comments and replies, newest first, across both Internal and Supplier types.
3. Each comment shows: author avatar, author full name, comment type badge ("Internal" or "Via Supplier Portal"), timestamp, and the comment body text.
4. If no comments exist on the invoice, the feed shows: "No comments yet."

**Prototype Reference:**
- Version: v1.1 — July 24, 2026
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 2 — Adding an Internal Note

**Requirement:** Users can add a private internal note to an invoice using the comment composer. The note is immediately visible to all Alevate users with access to the invoice.

**Flow Steps:**

1. User is on the Comments tab. The composer is at the bottom of the tab.
2. The Submit button is disabled — the text field is empty.
3. User types: "Checked with procurement — the unit price difference is due to an approved spot-buy rate. Safe to proceed."
4. User types "@" — a user-picker dropdown appears. User types "Maria" — the dropdown filters to matching users. User selects "Maria Garcia."
5. The text field now shows: "Checked with procurement — the unit price difference is due to an approved spot-buy rate. Safe to proceed. @Maria Garcia"
6. The Submit button is now active. User clicks Submit.
7. The text field clears. The new Internal Note appears at the top of the feed with: author avatar, full name, "Internal" badge, timestamp, and the comment body with `@Maria Garcia` highlighted as a mention (full name highlighted as a single token).

**Prototype Reference:**
- Version: v1.1 — July 24, 2026
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 3 — Sending a Supplier Message

**Requirement:** Users can send a message visible to the supplier via the portal. The message is attributed to the AP team and carries a "Via Supplier Portal" type badge.

**Flow Steps:**

1. User is on the Comments tab. The composer is present at the bottom.
2. User types: "Please provide the original purchase order confirmation and the delivery note for this shipment. Required for processing by end of day Friday."
3. The Submit button is now active. User clicks Submit.
4. The Supplier Message appears at the top of the feed with: author avatar, full name, "Via Supplier Portal" badge, timestamp, and the message body.

**Prototype Reference:**
- Version: v1.1 — July 24, 2026
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 4 — Threaded Replies

**Requirement:** Users can reply directly to any existing comment or reply, creating a thread. Replies are visually indented beneath the parent comment and inherit the parent's comment type. The reply composer supports @mentions identically to the main composer.

**Flow Steps:**

1. User sees an Internal Note from Maria Garcia: "Exception raised due to price variance on Line 2. Can someone verify with the vendor?"
2. User clicks "Reply" on that comment — a reply composer opens inline, indented beneath the comment.
3. The reply composer supports @mentions. User types "@" — the user-picker dropdown appears. User selects "John Smith." The text field shows `@John Smith — confirmed with vendor, new rate applies. Updating unit price now.`
4. User submits — the reply appears indented beneath Maria's comment with: author avatar, full name, "Internal" badge (inherited from parent), timestamp, and the reply body with `@John Smith` highlighted as a single token.
5. A second user adds another reply to the same comment — it appears beneath the first reply in chronological order.
6. User replies to a Supplier Message — the reply also carries the "Via Supplier Portal" badge, and is visible to the supplier in the portal.

**Prototype Reference:**
- Version: v1.1 — July 24, 2026
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 5 — Audit Trail Integration

**Requirement:** Every submitted comment is recorded as an event in the invoice's Full Audit view and is available as a content type in the Audit Packet export.

**Flow Steps:**

1. User submits an Internal Note — the comment appears in the Comments tab feed.
2. User navigates to the Audit tab and selects **Full Audit** view.
3. The most recent entry in the Full Audit table shows: event type icon (comment/message), actor "Maria Garcia," timestamp matching the comment submission time, detail text: "Internal Note added: 'Exception resolved — vendor confirmed…'" (truncated if very long).
4. User submits a Supplier Message — a second audit entry appears: "Supplier Message sent: 'Please provide delivery note…'"
5. User opens the Audit Packet dialog — the **Comments** checkbox is present and checked by default.
6. User generates the Audit Packet with Comments included — the downloaded document contains a Comments section listing all internal notes and supplier messages with author, type, timestamp, and full text.

**Prototype Reference:**
- Version: v1.1 — July 24, 2026
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

## Section 5 — Acceptance Criteria

### Feed

- [ ] The feed renders all comments (Internal Notes and Supplier Messages) together, newest comment first. Replies are rendered beneath their parent comment regardless of overall chronological position.
- [ ] When a new comment is submitted, it appears immediately at the top of the feed without a page reload.
- [ ] Empty state when no comments exist: "No comments yet."

### Comment Display

- [ ] Each comment displays: author avatar, author full name, type badge ("Internal" or "Via Supplier Portal" — visually distinct colours or styles), timestamp in user's local timezone, comment body, and a Reply action.
- [ ] @mentions in comment body text are visually distinguished from plain text (e.g., bold or accent-coloured). The full name (e.g. `@John Smith`) is highlighted as a single token — not just the first word.
- [ ] "Internal" badge is styled differently from "Via Supplier Portal" badge so the two types are immediately distinguishable at a glance.

### Composer

- [ ] The Submit button is disabled when the text field is empty. It becomes active on the first character entered.
- [ ] Typing "@" in the composer opens a user-picker dropdown. Continuing to type filters the dropdown. Selecting a user inserts the full `@First Last` mention into the text field at the cursor position.
- [ ] After submitting a comment, the text field clears and the new comment appears at the top of the feed without a page reload.

### Threaded Replies

- [ ] Clicking "Reply" on a comment opens a reply composer inline beneath that comment.
- [ ] The reply composer supports @mentions identically to the main composer — typing "@" opens the user-picker dropdown and selecting a user inserts the full `@First Last` mention.
- [ ] Submitted replies are visually indented beneath the parent comment. Multiple replies stack in chronological order under the parent (oldest reply first).
- [ ] A reply to an Internal Note carries the "Internal" badge. A reply to a Supplier Message carries the "Via Supplier Portal" badge.

### Audit Trail Integration

- [ ] After submitting an Internal Note, a corresponding entry appears in the Full Audit view with: author name, comment type label "Internal Note," timestamp, and a truncated excerpt of the comment text.
- [ ] After submitting a Supplier Message, a corresponding entry appears in the Full Audit view with: author name, comment type label "Supplier Message," timestamp, and a truncated excerpt.
- [ ] The "Comments" checkbox in the Audit Packet dialog includes all comments (both types) when checked. The downloaded packet contains a Comments section with author, type, timestamp, and full comment text for each entry.

---

## Section 6 — Out of Scope

- Email notification delivery of Supplier Messages to the supplier's inbox — delivery mechanism is dependent on the Notification Service and Supplier Portal integration (separate Epic).
- In-app notifications to @mentioned users — dependent on Notification Service availability.
- Comment editing or deletion after submission — comments are immutable in this release.
- Rich text formatting in comments (bold, italics, bullet lists, code blocks) — plain text with @mention support only.
- File or image attachments on comments — attachments are managed at the invoice document level.
- Supplier-initiated replies from the portal appearing in the Comments tab — requires portal reply model (future release).
- Comments on non-invoice records — Supplier profile internal notes are managed in the Suppliers module; Entity notes are managed in the Entity Management module.
- Comment search or keyword filter within the Comments tab — future release.
- Thumbs-up reactions on comments — removed from this release; may be reconsidered in a future iteration.
- Filter toggle (All / Internal / Supplier) — removed from this release; all comments are shown in a single unified feed.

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
| Supplier Portal | Supplier Messages must be surfaced to the supplier in the Supplier Portal | Comments feature can be delivered without portal integration (messages are stored but not yet delivered). Portal integration is a separate dependency | Engineering |
| Notification Service | @mention notifications and Supplier Message delivery to email require the Notification Service | Comments feature works without notifications — mentions are visible in the feed, delivery is a separate capability | Engineering |
| User Directory | @mention user picker requires access to the Alevate user directory | The user picker cannot function without an API to search active users by name | Engineering |
| Audit Packet Service | The "Comments" content type in Audit Packet requires the packet generator to access comment records | Comments are included in the packet only if the packet generation service has access to the comment data store | Engineering |

---

## Section 9 — Prototype Reference Log

| Version | Date | URL | What Changed | Approved by |
|---------|------|-----|-------------|-------------|
| v1.0 | May 28, 2026 | https://workspace.mohanrajasivaku.replit.app/invoices | Initial prototype — Comments tab with All / Internal / Supplier filter toggle; comment feed (newest first) with author avatar, full name, type badge, timestamp, body with @mention highlighting, Reply action, and thumbs-up reaction; composer with Internal Note / Supplier Message mode toggle, @mention user-picker, disabled-until-non-empty Submit; threaded replies (indented, inheriting parent type); reaction toggle (1 per user per comment); audit trail integration (Full Audit entry per comment, Audit Packet Comments checkbox). | Mohan |
| v1.1 | July 24, 2026 | https://workspace.mohanrajasivaku.replit.app/invoices | Prototype updates: (1) Removed All / Internal / Supplier filter toggle — unified feed shows all comment types together, newest first. (2) Removed composer mode toggle (Internal Note / Supplier Message selector) — single unified composer. (3) Removed thumbs-up Reaction button — Reply action preserved. (4) Fixed @mention to insert full name (e.g. `@John Smith`); mention highlight covers the full two-word name as a single token. (5) Reply composer now supports @mention autocomplete identically to the main composer. | Mohan |

**Current Approved Version:** v1.1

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
