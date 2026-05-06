ARTIFACT 2 — PRD TEMPLATE (CONFLUENCE PAGE)
Where: Confluence — AP2.0 Feature PRDs space
Author: Product Owner (Sagar Kale / Nikita)
Reviewed and approved by: Mohan
Engineering gate: Kaushal confirms PRD is complete and approved before Phase 2

Document Header
FieldValueFeature Name[Feature name — must match Epic name]Epic Reference[Jira Epic ID and link]Prototype Reference[Replit URL — versioned link]PRD Version[v1.0, v1.1 etc — increment on every significant change]Author[PO name]Approved by[Mohan]Status[Draft / In Review / Approved]Date[Date of current version]Engineering CounterpartKaushal

Section 1 — Feature Overview
[Same as Epic Section 1 — may be copied directly. Slightly expanded if needed for Confluence audience.
3-5 sentences. What, who, and why.]

Section 2 — Open Questions
[Unresolved product questions that must be answered before or during solutioning.
Placed early so readers identify gaps before investing time in the full document.
Owner and target resolution date for each item.]
#QuestionOwnerTarget DateStatus1Should exception reassignment notify the original assignee?Mohan[Date]Open2Is there a maximum number of reassignments allowed per exception?Mohan[Date]Open3[Question]Open / Resolved
[All Open Questions must be Resolved before the feature enters Phase 3 — Implementation Planning.]

Section 3 — Business Scenario
[Same as Epic Section 2 — expanded for PRD. Full narrative including:

Current state — what happens today without this feature
Trigger — what initiates the flow
End state — what the user and system look like after the feature works correctly
Who the users are — roles involved

6-10 sentences. Written so Mohan can validate business intent and Kaushal can build the TSD from it.]

Section 4 — Key Requirements / Flows
[Same requirements as Epic Section 3 — expanded with flow detail.
For each significant flow, include:

A numbered requirement statement
A step-by-step description of the flow
A versioned screenshot or screen recording from the Replit prototype]

Flow 1 — [Flow Name, e.g., Automatic Exception Routing]
Requirement: [Requirement statement from Epic]
Flow Steps:

Invoice fails validation rule during processing
System creates an exception record with type, source invoice reference, and timestamp
Assignment engine evaluates exception type against configured assignment rules
Exception is assigned to the matching resolver — individual or queue
In-app notification triggered to assignee
Exception appears in assignee's Exception Inbox

Prototype Reference:
Version: [Replit commit or snapshot link]
Screenshot: [Embedded screenshot from prototype]

Flow 2 — [Flow Name, e.g., Manual Reassignment]
Requirement: [Requirement statement]
Flow Steps:

[Step]
[Step]

Prototype Reference:
Version: [Replit link]
Screenshot: [Embedded screenshot]
[Repeat for each key flow. Every flow must have a prototype reference.]

Section 5 — Acceptance Criteria
[Same as Epic Section 4 — may be copied directly. Expanded with additional detail if needed.
These are the binary conditions engineering uses to declare the feature done.]

 [Criterion 1]
 [Criterion 2]
 [Continue]


Section 6 — Out of Scope
[Explicit list of what is deliberately excluded from this feature cycle.
Prevents scope creep from engineering assumptions and future PO additions mid-cycle.]
The following are explicitly out of scope for this feature:

[Example: Bulk reassignment of exceptions — deferred to a future release]
[Example: Email notifications — in-app only for this release]
[Example: Exception analytics and reporting dashboard]
[Continue]


Section 7 — UX Expectations & Interaction Notes
[This section is NOT a full UI specification. The Replit prototype is the source of truth for UI construction.
This section captures subtle expectations that the prototype may not communicate clearly — and that engineers or Devin may otherwise assume incorrectly.]
What belongs here:

Validation rules and error messages — exact wording and trigger conditions
Interaction patterns — what happens on hover, click, empty state, loading state
Edge case behaviors — what the UI does when data is missing, zero results, maximum limits reached
Visual preferences not obvious from prototype — e.g., color coding conventions, icon usage intent
Accessibility expectations if relevant

What does NOT belong here:

Layout and component structure — use the prototype
Color palette and typography — use the prototype
Full screen designs — use the prototype

Validation Rules
Field / ActionValidationError MessageReassignment reasonRequired, minimum 10 characters"Please provide a reason for reassignment (minimum 10 characters)"[Field][Rule][Message]
Interaction Patterns

[Example: Exception Inbox refreshes automatically every 60 seconds — no manual refresh needed]
[Example: Clicking an exception row opens the detail panel as a right-side drawer, not a new page]
[Example: Reassignment modal closes automatically on successful submission — no confirmation screen]

Edge Cases & Empty States

[Example: Exception Inbox with zero assigned exceptions shows illustration with message "You have no active exceptions"]
[Example: If assignment rules match no resolver, exception routes to a default unassigned queue — not silently dropped]


Section 8 — Integration & Dependency Notes
[Product-level awareness of what external systems, services, or teams this feature touches.
Not the technical solution — that is Kaushal's domain. This is the product team's awareness of dependencies that may affect scope, timeline, or requirements.]
DependencyNatureImpact on FeatureOwnerAdmin Config ServiceAssignment rules must be configurable in AdminException routing behavior depends on Admin rules being set upEngineeringNotification ServiceIn-app notifications require notification infrastructureFeature cannot deliver notifications without this dependencyEngineering[External team / system][Nature][Impact][Owner]

Section 9 — Prototype Reference Log
[Versioned log of all prototype iterations. Ensures engineering always knows which prototype version a requirement refers to.]
VersionDateURLWhat ChangedApproved byv1.0[Date][Replit URL]Initial prototypeMohanv1.1[Date][Replit URL]Revised exception inbox layout after reviewMohan[v]
Current Approved Version: [vX.X — link]

PRD Readiness Checklist
[Kaushal verifies this checklist before accepting the PRD for Phase 2 solutioning.]

 Feature Overview is clear and complete
 All Open Questions (Section 2) are either Resolved or have a named owner and target date
 Business Scenario gives sufficient context for TSD authoring
 All key flows are documented with step-by-step detail
 Every flow has a versioned prototype screenshot
 Acceptance Criteria are binary and testable
 Out of Scope is explicitly defined
 UX Expectations section captures validations and interaction patterns
 Prototype Reference Log is current — latest approved version linked
 PRD is approved by Mohan
 Epic in Jira is complete and linked to this PRD

Gate: If any item is unchecked, PRD is returned to PO. Phase 2 does not begin.