# Epic: Invoices — Comments & Messaging

---

## Document Information

| Attribute | Value |
|-----------|-------|
| Version | 1.0 |
| Last Updated | May 28, 2026 |
| Status | Draft |
| Owner | AP Automation Product Team |

---

## Linked PRD

JIRA/PRD/JIRA_PRD_Invoices_Comments.md

## Linked Prototype

https://workspace.mohanrajasivaku.replit.app/invoices

---

## Section 1: Feature Overview

The Comments feature enables structured, in-context communication on individual invoices within the Alevate AP platform. It is used by AP Specialists, AP Managers, Approvers, and Finance Controllers to exchange information, capture decisions, and communicate with suppliers — all attached to the invoice record rather than scattered across email threads. Comments are organised into two modes: **Internal Notes** (private, visible only to Alevate users) and **Supplier Messages** (visible to the supplier via the portal). A filter toggle allows users to view all comments, only internal notes, or only supplier messages. Comments support @mentions, threaded replies, and thumbs-up reactions — and all submitted comments are recorded as part of the invoice audit trail.

---

## Section 2: Business Scenario

Today, communication about an invoice happens outside the AP system — in email, Teams, or Slack. When an AP Specialist needs to ask a supplier for backup documentation, they send an email. When an approver wants to note why they approved a high-variance invoice, they add a comment in a separate system or send a message that is never attached to the invoice record. Months later, when an auditor asks "why was this approved despite the variance?", the AP team cannot produce the answer — it is buried in someone's email inbox.

With the Comments feature, all invoice-level communication is centralised on the invoice record. Internal notes capture decisions, clarifications, and context that only the AP team needs to see. Supplier messages provide a direct, auditable communication channel to the supplier without leaving Alevate. Every comment — internal or supplier-facing — is timestamped, attributed to the author, and included in the invoice's audit history.

---

## Section 3: Key Requirements / Flows

### Comments Tab Layout

1. The Comments tab within the Invoice Detail page shall display all comments on the invoice in a reverse-chronological feed (newest first).
2. A **filter toggle** shall be present above the feed with three options: **All**, **Internal**, **Supplier**. Selecting a mode shows only comments of that type. "All" shows both internal notes and supplier messages interleaved by timestamp.

---

### Comment Types

3. All comments shall be of one of two types:
   - **Internal Note:** Visible only to Alevate users. Marked with an "Internal" label badge.
   - **Supplier Message:** Visible to the supplier via the Supplier Portal. Marked with a "Supplier" label badge.
4. The comment type cannot be changed after submission — it is set at the point of composing and cannot be edited.

---

### Comment Composer

5. The comment composer shall be present at the bottom of the Comments tab.
6. The composer shall include a **mode toggle** allowing the user to select the comment type before submission: **Internal Note** or **Supplier Message**. The selected mode is visually indicated.
7. The composer text field shall support **@mentions** — typing "@" shall surface a search-as-you-type user picker showing Alevate users by name. Selecting a user from the picker inserts their name as a mention in the text.
8. The **Submit** button shall be disabled until the text field contains at least one character.
9. Submitting a comment shall clear the composer and add the new comment to the top of the feed.

---

### Comment Display

10. Each comment in the feed shall display: the author's avatar and full name, the comment type badge (Internal / Supplier), the timestamp, the comment body text (with @mentions highlighted), and action controls (Reply, thumbs-up reaction).
11. @mentions within comment bodies shall be visually distinguished (e.g., bold, accent colour) so the mentioned user is easily identifiable.

---

### Threaded Replies

12. Users can reply to any existing comment using the **Reply** action beneath that comment.
13. Replies shall be displayed as a threaded sub-list indented beneath the parent comment.
14. Replies shall inherit the comment type of the parent — a reply to an Internal Note is an Internal Note; a reply to a Supplier Message is a Supplier Message.
15. The reply composer shall support @mentions in the same way as the main composer.

---

### Reactions

16. Users can add a **thumbs-up reaction** to any comment or reply by clicking the thumbs-up icon.
17. The reaction count shall display next to the icon. Clicking the icon again removes the user's reaction (toggle behaviour) and decrements the count.
18. A user can only have one reaction per comment — clicking thumbs-up a second time removes the reaction rather than adding a second one.

---

### Audit Integration

19. Every submitted comment (both Internal Notes and Supplier Messages) shall be recorded as an event in the invoice's Full Audit view, including: author name, comment type, timestamp, and the comment text (or a truncated excerpt for very long comments).
20. Comments shall be included as a selectable content type in the Audit Packet export.

---

## Section 4: Acceptance Criteria

### Filter and Feed

1. The filter toggle is present with three options: All, Internal, Supplier. Exactly one option is active at a time. Selecting "Internal" shows only Internal Note comments. Selecting "Supplier" shows only Supplier Message comments. Selecting "All" shows both types interleaved by timestamp, newest first.
2. The active filter option is visually distinguished from the inactive options.
3. When the Comments tab is opened, the "All" filter is active by default.
4. If no comments exist for the invoice, the feed shows an empty state message: "No comments yet. Add an internal note or send a message to the supplier."
5. If no comments of the selected filter type exist, the feed shows: "No [internal / supplier] messages on this invoice."

### Comment Display

6. Each comment displays: author avatar, author full name, comment type badge (Internal / Supplier), timestamp (in user's local timezone), comment body text, Reply action, and thumbs-up reaction with count.
7. "Internal" badge is visually distinct from "Supplier" badge — different colour or label style.
8. @mentions in comment text are visually distinguished from plain text (e.g., bold, accent-coloured).
9. Comments within the "All" feed appear in correct reverse-chronological order (newest first). The feed reorders correctly when a new comment is submitted.

### Composer

10. The mode toggle (Internal Note / Supplier Message) is visible above the text field. The active mode is clearly indicated.
11. The Submit button is disabled when the text field is empty. It becomes active as soon as one character is entered.
12. Typing "@" in the composer triggers a user-picker dropdown. The dropdown filters results as the user continues typing after "@". Selecting a user inserts the @mention into the text field.
13. After submission, the text field clears and the new comment appears at the top of the feed immediately, without a page reload.
14. The comment mode cannot be changed after submission — the type badge on the submitted comment permanently reflects the mode selected at composition time.

### Threaded Replies

15. Clicking "Reply" on a comment opens a reply composer inline below that comment. The reply composer supports @mentions identically to the main composer.
16. Submitted replies appear indented beneath the parent comment. Multiple replies stack vertically under the parent in chronological order (oldest reply first).
17. Replies to an Internal Note carry the "Internal" badge. Replies to a Supplier Message carry the "Supplier" badge.

### Reactions

18. Clicking the thumbs-up icon on a comment increments the reaction count by 1 and visually activates the icon (filled or accent state) for the current user.
19. Clicking the thumbs-up icon again decrements the count by 1 and deactivates the icon (returns to unfilled state). Count never goes below zero.
20. Each user can hold at most one reaction per comment — double-clicking does not add a second reaction.

### Audit Integration

21. After submitting a comment, a corresponding entry appears in the Full Audit view of the Audit tab with: author name, comment type (Internal Note / Supplier Message), timestamp, and the comment text or a truncated excerpt.
22. The "Comments" checkbox in the Audit Packet dialog includes all submitted comments (both Internal and Supplier) when checked.

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | May 28, 2026 | Product Team | Initial Epic — Comments tab with All / Internal / Supplier filter toggle; two comment types (Internal Note — Alevate-only, Supplier Message — portal-visible); composer with mode toggle, @mention user-picker, and disabled-until-non-empty Submit button; comment display (avatar, name, type badge, timestamp, body with @mention highlighting); threaded replies inheriting parent type; thumbs-up reaction with toggle/count behaviour; audit integration (Full Audit entry per comment, Audit Packet Comments checkbox). |

---

> **Out of scope for this Epic:** Email notification delivery of Supplier Messages to the supplier's email address — message delivery mechanism is dependent on the Notification Service and Portal integration design (separate Epic). Comment editing or deletion after submission — comments are immutable once submitted. Rich text formatting in comments (bold, italics, bullet lists) — plain text only in this release. File attachments on comments — attachments are handled at the invoice document level, not the comment level. Comment notifications to @mentioned users — dependent on Notification Service availability. Comments on non-invoice records (PO comments, Supplier profile notes are managed in their respective modules).
