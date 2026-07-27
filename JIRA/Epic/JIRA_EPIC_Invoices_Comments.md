# Epic: Invoices — Comments & Messaging

---

## Document Information

| Attribute | Value |
|-----------|-------|
| Version | 1.2 |
| Last Updated | July 27, 2026 |
| Status | Draft |
| Owner | AP Automation Product Team |

---

## Linked PRD

JIRA/PRD/JIRA_PRD_Invoices_Comments.md

## Linked Prototype

https://workspace.mohanrajasivaku.replit.app/invoices

---

## Section 1: Feature Overview

The Comments feature enables structured, in-context communication on individual invoices within the Alevate AP platform. It is used by AP Specialists, AP Managers, Approvers, and Finance Controllers to exchange information, capture decisions, and communicate with suppliers — all attached to the invoice record rather than scattered across email threads. Comments support @mentions (inserting the full name of a team member), threaded replies (with @mention support in the reply composer), and all submitted comments are recorded as part of the invoice audit trail. The feed is displayed in reverse-chronological order (newest first).

---

## Section 2: Business Scenario

Today, communication about an invoice happens outside the AP system — in email, Teams, or Slack. When an AP Specialist needs to ask a supplier for backup documentation, they send an email. When an approver wants to note why they approved a high-variance invoice, they add a comment in a separate system or send a message that is never attached to the invoice record. Months later, when an auditor asks "why was this approved despite the variance?", the AP team cannot produce the answer — it is buried in someone's email inbox.

With the Comments feature, all invoice-level communication is centralised on the invoice record. Internal notes capture decisions, clarifications, and context that only the AP team needs to see. Supplier messages provide a direct, auditable communication channel to the supplier without leaving Alevate. Every comment — internal or supplier-facing — is timestamped, attributed to the author, and included in the invoice's audit history.

---

## Section 3: Key Requirements / Flows

### Comments Tab Layout

1. The Comments tab within the Invoice Detail page shall display all comments on the invoice in a reverse-chronological feed (newest first).

---

### Comment Types

2. All comments shall be of one of two types:
   - **Internal Note:** Visible only to Alevate users. Marked with an "Internal" label badge.
   - **Supplier Message:** Visible to the supplier via the Supplier Portal. Marked with a "Via Supplier Portal" label badge.
3. The comment type cannot be changed after submission — it is set at the point of composing and cannot be edited.

---

### Comment Composer

4. The comment composer shall be present at the bottom of the Comments tab.
5. The composer text field shall support **@mentions** — typing "@" shall surface a search-as-you-type user picker showing Alevate users by full name. Selecting a user from the picker inserts their **full name** as a mention in the text (e.g. `@John Smith`).
6. The **Submit** button shall be disabled until the text field contains at least one character.
7. Submitting a comment shall clear the composer and add the new comment to the top of the feed.

---

### Comment Display

8. Each comment in the feed shall display: the author's avatar and full name, the comment type badge (Internal / Via Supplier Portal), the timestamp, the comment body text (with @mentions highlighted), and a **Reply** action.
8a. The feed shall display the **4 most recent comments** by default. When the invoice has more than 4 comments, a **"Show N more comments"** toggle shall appear below the comment list — where N is the number of hidden comments. Clicking it expands the feed to show all comments. A **"Show fewer comments"** toggle shall then collapse the feed back to the 4 most recent. The toggle is not shown when the total number of comments is 4 or fewer.
9. @mentions within comment bodies shall be visually distinguished (e.g., bold, accent colour) so the mentioned user is easily identifiable. The full name of the mentioned user shall be highlighted (e.g. `@John Smith` highlighted in its entirety, not just the first name).

---

### Threaded Replies

10. Users can reply to any existing comment using the **Reply** action beneath that comment.
11. Replies shall be displayed as a threaded sub-list indented beneath the parent comment.
12. Replies shall inherit the comment type of the parent — a reply to an Internal Note is an Internal Note; a reply to a Supplier Message is a Supplier Message.
13. The reply composer shall support **@mentions** in the same way as the main composer — typing "@" opens the user picker, and selecting a user inserts their full name.
14. Replies shall be **collapsed by default**. A **"Show N replies"** toggle shall appear on any comment or reply that has at least one reply, where N is the reply count. Clicking the toggle expands the reply thread; clicking **"Hide replies"** collapses it again.
15. The **Reply** action shall be available on every reply at any depth, not only on top-level comments. This enables recursive threading — a reply to a reply is nested one level deeper within the same thread. The Reply button on a reply is revealed on hover.
16. After a reply is submitted, the parent comment's or reply's thread shall **auto-expand** so the newly posted reply is immediately visible without a manual expand action.

---

### Audit Integration

17. Every submitted comment (both Internal Notes and Supplier Messages) shall be recorded as an event in the invoice's Full Audit view, including: author name, comment type, timestamp, and the comment text (or a truncated excerpt for very long comments).
18. Comments shall be included as a selectable content type in the Audit Packet export.

---

## Section 4: Acceptance Criteria

### Feed

1. The Comments feed displays all comments (both Internal and Supplier types) in reverse-chronological order — newest comment at the top.
2. When a new comment is submitted, it appears immediately at the top of the feed without a page reload.
3. If no comments exist for the invoice, the feed shows an empty state message: "No comments yet."
4. The feed displays the 4 most recent comments by default. When the invoice has more than 4 comments, a "Show N more comments" button appears below the list. Clicking it reveals all comments. A "Show fewer comments" button then collapses the feed back to the 4 most recent. The toggle is absent when the total is 4 or fewer.

### Comment Display

5. Each comment displays: author avatar, author full name, comment type badge (Internal / Via Supplier Portal), timestamp, comment body text, and a Reply action.
6. "Internal" badge is visually distinct from "Via Supplier Portal" badge — different colour or label style.
7. @mentions in comment text are visually distinguished from plain text (e.g., bold, accent-coloured). The full name (e.g. `@John Smith`) is highlighted as a single token — not just the first name.

### Composer

8. The Submit button is disabled when the text field is empty. It becomes active as soon as one character is entered.
9. Typing "@" in the composer triggers a user-picker dropdown. The dropdown filters results as the user continues typing after "@". Selecting a user inserts the full `@First Last` mention into the text field.
10. After submission, the text field clears and the new comment appears at the top of the feed immediately, without a page reload.

### Threaded Replies

11. Clicking "Reply" on a comment opens a reply composer inline below that comment.
12. The reply composer supports @mentions identically to the main composer — typing "@" opens the user picker and selecting a user inserts their full name.
13. Submitted replies appear indented beneath the parent comment. Multiple replies stack vertically under the parent in chronological order (oldest reply first).
14. Replies to an Internal Note carry the "Internal" badge. Replies to a Supplier Message carry the "Via Supplier Portal" badge.
15. Replies are collapsed by default. A "Show N replies" / "Hide replies" toggle appears on any comment or reply that has at least one reply.
16. The Reply action is available on every reply at any depth. Clicking Reply on a reply opens an inline composer nested beneath that reply; the submitted reply is indented one level deeper.
17. After a reply is posted, the parent thread auto-expands so the new reply is immediately visible without a manual expand step.

### Audit Integration

18. After submitting a comment, a corresponding entry appears in the Full Audit view of the Audit tab with: author name, comment type (Internal Note / Supplier Message), timestamp, and the comment text or a truncated excerpt.
19. The "Comments" checkbox in the Audit Packet dialog includes all submitted comments (both Internal and Supplier) when checked.

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | May 28, 2026 | Product Team | Initial Epic — Comments tab with All / Internal / Supplier filter toggle; two comment types (Internal Note — Alevate-only, Supplier Message — portal-visible); composer with mode toggle, @mention user-picker, and disabled-until-non-empty Submit button; comment display (avatar, name, type badge, timestamp, body with @mention highlighting); threaded replies inheriting parent type; thumbs-up reaction with toggle/count behaviour; audit integration (Full Audit entry per comment, Audit Packet Comments checkbox). |
| 1.1 | July 24, 2026 | Product Team | Prototype updates: (1) Removed All / Internal / Supplier filter toggle — all comments now displayed together in a single unified feed, newest first. (2) Removed composer mode toggle (Internal Note / Supplier Message selector) — composer is a single unified input; comment type is set by context. (3) Removed thumbs-up Reaction button from comment action row — Reply action preserved. (4) Fixed @mention insertion to use the full name (e.g. `@John Smith`) rather than first name only; mention highlight regex updated to cover two-word names as a single token. (5) Reply composer now supports @mention autocomplete identically to the main composer. |
| 1.2 | July 27, 2026 | Product Team | Prototype updates: (1) Removed Attach button from the comment composer toolbar — file attachments are handled at the document level only. (2) Feed now shows the 4 most recent comments by default; a "Show N more comments" / "Show fewer comments" toggle appears below the list when the invoice has more than 4 comments. (3) Replies are collapsed by default — a "Show N replies" / "Hide replies" toggle appears on any comment or reply that has replies. (4) Reply action is now available on every reply at any depth (recursive threading), not only on top-level comments; the Reply button is revealed on hover. (5) After posting a reply the parent thread auto-expands so the new reply is immediately visible. |

---

> **Out of scope for this Epic:** Email notification delivery of Supplier Messages to the supplier's email address — message delivery mechanism is dependent on the Notification Service and Portal integration design (separate Epic). Comment editing or deletion after submission — comments are immutable once submitted. Rich text formatting in comments (bold, italics, bullet lists) — plain text only in this release. File attachments on comments — attachments are handled at the invoice document level, not the comment level. Comment notifications to @mentioned users — dependent on Notification Service availability. Comments on non-invoice records (PO comments, Supplier profile notes are managed in their respective modules).
