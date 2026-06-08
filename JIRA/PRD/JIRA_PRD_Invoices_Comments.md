# PRD: Invoices — Comments & Messaging

---

## Document Header

| Field | Value |
|-------|-------|
| Feature Name | Invoices — Comments & Messaging |
| Epic Reference | AP2.0-EPIC-Invoices-Comments (JIRA/Epic/JIRA_EPIC_Invoices_Comments.md) |
| Prototype Reference | https://workspace.mohanrajasivaku.replit.app/invoices |
| PRD Version | v1.0 |
| Author | Product Owner |
| Approved by | Mohan |
| Status | Draft |
| Date | May 28, 2026 |
| Engineering Counterpart | Kaushal |

---

## Section 1 — Feature Overview

The Comments feature provides structured, in-context communication on individual invoices within Alevate AP. It lives in the Comments tab of the Invoice Detail page and supports two communication modes: **Internal Notes** (private to the AP team) and **Supplier Messages** (visible to the supplier via the portal). A filter toggle lets users view all comments, only internal notes, or only supplier messages. The composer supports @mentions with a search-as-you-type user picker. Threaded replies allow organised back-and-forth within a conversation thread. Thumbs-up reactions provide lightweight acknowledgement without creating a new comment. All comments — regardless of type — are timestamped, attributed, and recorded in the invoice's audit trail, making the Comments feature both a communication tool and a compliance record.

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

### Flow 1 — Viewing and Filtering Comments

**Requirement:** The Comments tab displays all invoice comments with a filter toggle to scope the view to Internal Notes only, Supplier Messages only, or all comments combined.

**Flow Steps:**

1. User opens the Invoice Detail page and clicks the **Comments** tab.
2. The filter toggle is shown at the top of the tab: **All**, **Internal**, **Supplier**. "All" is active by default.
3. The feed shows all comments and replies, newest first, interleaved across both types.
4. Each comment shows: author avatar, author full name, comment type badge ("Internal" or "Supplier"), timestamp, and the comment body text.
5. User clicks "Internal" on the filter toggle — the feed updates immediately to show only Internal Note comments. Supplier Messages are hidden.
6. User clicks "Supplier" — only Supplier Messages are shown. Internal Notes are hidden.
7. User clicks "All" — both types are shown again, interleaved by timestamp.
8. If no comments exist on the invoice, the feed shows: "No comments yet. Add an internal note or send a message to the supplier."
9. If the selected filter type has no matching comments, the feed shows: "No [internal / supplier] messages on this invoice."

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 2 — Adding an Internal Note

**Requirement:** Users can add a private internal note to an invoice using the comment composer in Internal Note mode. The note is immediately visible to all Alevate users with access to the invoice.

**Flow Steps:**

1. User is on the Comments tab. The composer is at the bottom of the tab.
2. The mode toggle shows "Internal Note" (active) and "Supplier Message." Internal Note is selected by default.
3. The Submit button is disabled — the text field is empty.
4. User types: "Checked with procurement — the unit price difference is due to an approved spot-buy rate. Safe to proceed."
5. User types "@" — a user-picker dropdown appears. User types "Maria" — the dropdown filters to matching users. User selects "Maria Santos."
6. The text field now shows: "Checked with procurement — the unit price difference is due to an approved spot-buy rate. Safe to proceed. @Maria Santos"
7. The Submit button is now active. User clicks Submit.
8. The text field clears. The new Internal Note appears at the top of the feed with: author avatar, full name, "Internal" badge, timestamp, and the comment body with "Maria Santos" highlighted as a mention.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 3 — Sending a Supplier Message

**Requirement:** Users can send a message visible to the supplier via the portal using the Supplier Message mode in the composer. The message is attributed to the AP team and carries a "Supplier" type badge.

**Flow Steps:**

1. User is on the Comments tab. The composer mode toggle shows "Internal Note" (currently active).
2. User clicks "Supplier Message" in the mode toggle — the mode updates. The composer may optionally change its visual appearance (e.g., border colour or background) to clearly signal the mode change.
3. User types: "Please provide the original purchase order confirmation and the delivery note for this shipment. Required for processing by end of day Friday."
4. The Submit button is now active. User clicks Submit.
5. The Supplier Message appears at the top of the feed with: author avatar, full name, "Supplier" badge, timestamp, and the message body.
6. If the "Supplier" filter is active, the message is visible. If the "Internal" filter is active, the message is hidden.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 4 — Threaded Replies

**Requirement:** Users can reply directly to any existing comment or reply, creating a thread. Replies are visually indented beneath the parent comment and inherit the parent's comment type.

**Flow Steps:**

1. User sees an Internal Note from Maria Santos: "Exception raised due to price variance on Line 2. Can someone verify with the vendor?"
2. User clicks "Reply" on that comment — a reply composer opens inline, indented beneath the comment.
3. The reply composer supports @mentions. User types "@James Lee — confirmed with vendor, new rate applies. Updating unit price now."
4. User submits — the reply appears indented beneath Maria's comment with: author avatar, full name, "Internal" badge (inherited from parent), timestamp, and the reply body with the mention highlighted.
5. A second user adds another reply to the same comment — it appears beneath the first reply in chronological order.
6. User replies to a Supplier Message — the reply also carries the "Supplier" badge, and is visible to the supplier in the portal.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 5 — Reactions

**Requirement:** Users can add a thumbs-up reaction to any comment or reply to acknowledge it without adding a new comment. Reactions are a toggle — clicking once adds, clicking again removes.

**Flow Steps:**

1. User reads a comment: "Exception resolved — vendor confirmed the price correction. Safe to approve."
2. The thumbs-up icon shows a count of "0" next to it (or is unfilled with no count label when count is zero).
3. User clicks the thumbs-up icon — the icon fills (active state), the count updates to "1."
4. A second user also clicks thumbs-up on the same comment — the count updates to "2."
5. The first user clicks the thumbs-up icon again — the icon returns to unfilled (inactive state), the count updates to "1."
6. The count never goes below zero — removing the only reaction returns the count to zero (or hides the count if zero is the baseline).

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

### Flow 6 — Audit Trail Integration

**Requirement:** Every submitted comment is recorded as an event in the invoice's Full Audit view and is available as a content type in the Audit Packet export.

**Flow Steps:**

1. User submits an Internal Note — the comment appears in the Comments tab feed.
2. User navigates to the Audit tab and selects **Full Audit** view.
3. The most recent entry in the Full Audit table shows: event type icon (comment/message), actor "Maria Santos," timestamp matching the comment submission time, detail text: "Internal Note added: 'Exception resolved — vendor confirmed…'" (truncated if very long).
4. User submits a Supplier Message — a second audit entry appears: "Supplier Message sent: 'Please provide delivery note…'"
5. User opens the Audit Packet dialog — the **Comments** checkbox is present and checked by default.
6. User generates the Audit Packet with Comments included — the downloaded document contains a Comments section listing all internal notes and supplier messages with author, type, timestamp, and full text.

**Prototype Reference:**
- Version: v1.0 — commit cae15b1f
- URL: https://workspace.mohanrajasivaku.replit.app/invoices

---

## Section 5 — Acceptance Criteria

### Filter Toggle and Feed

- [ ] Filter toggle renders with three options: All, Internal, Supplier. Exactly one option is active at a time. Selecting "Internal" shows only Internal Notes; selecting "Supplier" shows only Supplier Messages; selecting "All" shows both.
- [ ] The feed renders newest comment first. Replies are rendered beneath their parent comment regardless of overall chronological position (they do not surface to the top of the feed on reply submission).
- [ ] Empty state when no comments exist: "No comments yet. Add an internal note or send a message to the supplier."
- [ ] Empty state when the selected filter type has no comments: "No [internal / supplier] messages on this invoice."

### Comment Display

- [ ] Each comment displays: author avatar, author full name, type badge ("Internal" or "Supplier" — visually distinct colours or styles), timestamp in user's local timezone, comment body, Reply action, and thumbs-up reaction icon with count.
- [ ] @mentions in comment body text are visually distinguished from plain text (e.g., bold or accent-coloured).
- [ ] "Internal" badge is styled differently from "Supplier" badge so the two types are immediately distinguishable at a glance.

### Composer

- [ ] The mode toggle between "Internal Note" and "Supplier Message" is visible and clearly indicates the currently selected mode.
- [ ] The Submit button is disabled when the text field is empty. It becomes active on the first character entered.
- [ ] Typing "@" in the composer opens a user-picker dropdown. Continuing to type filters the dropdown. Selecting a user inserts the @mention into the text field at the cursor position.
- [ ] After submitting a comment, the text field clears and the new comment appears at the top of the feed without a page reload.
- [ ] The comment type badge on the submitted comment permanently reflects the mode selected in the composer at the time of submission.

### Threaded Replies

- [ ] Clicking "Reply" on a comment opens a reply composer inline beneath that comment. The reply composer supports @mentions.
- [ ] Submitted replies are visually indented beneath the parent comment. Multiple replies stack in chronological order under the parent (oldest reply first).
- [ ] A reply to an Internal Note carries the "Internal" badge. A reply to a Supplier Message carries the "Supplier" badge.
- [ ] Replies are scoped correctly by the filter toggle — a reply to an Internal Note is hidden when "Supplier" filter is active.

### Reactions

- [ ] Clicking the thumbs-up icon on a comment increments the count by 1 and changes the icon to an active (filled/accent) state for the current user.
- [ ] Clicking the active thumbs-up icon again decrements the count by 1 and returns the icon to the inactive state.
- [ ] The count never goes below zero. When the count is zero, either the count is hidden or it shows "0" — it does not show a negative number.
- [ ] Each user holds at most one reaction per comment — repeated clicks toggle between 1 and 0, never exceeding 1 per user.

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

---

## Section 7 — UX Expectations & Interaction Notes

### Validation Rules

| Field / Action | Validation | Error Message |
|----------------|------------|---------------|
| Comment text | Required — non-empty | Submit button is disabled until at least one character is entered |
| Reply text | Required — non-empty | Reply submit button is disabled until at least one character is entered |
| Comment type | Must be set before submission — mode toggle default is Internal Note | No error shown — the currently selected mode is applied automatically on submission |

### Interaction Patterns

- The mode toggle in the composer (Internal Note / Supplier Message) is the most important UX decision in this feature. It must be visually prominent — a user sending a Supplier Message by accident could expose internal information. Consider a visual differentiation on the composer itself (e.g., a different border colour or background tint) when "Supplier Message" mode is selected, as an additional confirmation signal.
- The filter toggle (All / Internal / Supplier) operates independently of the composer mode — switching the filter does not change the mode, and vice versa. The two controls are separate.
- Comment timestamps use relative display for recent events (e.g., "2 minutes ago", "Yesterday at 3:15 PM") and absolute display for older entries (e.g., "Mar 12, 2026 at 3:15 PM"). The threshold for switching from relative to absolute is to be confirmed.
- When the Reply composer is open inline, other Reply buttons on other comments are disabled until the open reply is either submitted or dismissed. Only one reply composer can be open at a time.
- The thumbs-up reaction icon should use a filled/accent style when the current user has reacted, and an outline style when they have not — to communicate personal ownership of the reaction.
- Reactions from other users should update in near-real time if multiple users are viewing the same invoice — a polling or WebSocket mechanism will be needed.

### Edge Cases & Empty States

- If the Comments tab has no comments and the user switches between filter options, all three options show the empty state message (since there is nothing to filter).
- If a comment is extremely long (e.g., 2,000 characters), the comment body in the feed is truncated with a "Show more / Show less" toggle. The full text is included in the Audit Packet regardless of truncation in the UI.
- If an @mentioned user is deactivated or removed from Alevate after the comment was submitted, the @mention text remains in the comment body. It is not removed — it becomes a plain-text display.
- If the user submits a comment and then immediately navigates away from the Invoice Detail page, the comment has already been submitted — navigating back shows the comment in the feed. There is no draft-save mechanism.
- The "Supplier" filter option is available even when the supplier has no portal access — it filters by comment type (Supplier Message), not by portal access status. Supplier Messages can exist even if the supplier has never registered on the portal.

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
