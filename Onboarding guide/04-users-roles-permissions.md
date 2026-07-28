# 04 — Users, Roles & Permissions

Alevate AP uses a role-based access control (RBAC) model. Every user must have at least one role assigned before they can log in and perform actions. This document covers provisioning users, assigning roles, and setting scope boundaries.

**Navigate to:** Settings → Users & Roles

---

## 4.1 Pre-Defined Roles

Alevate AP ships with seven pre-defined roles. These cover the majority of implementations without customisation.

| Role | Primary Users | Key Capabilities |
|---|---|---|
| **Admin** | IT / AP System Owner | Full system access — all settings, all data, all users. Reserved for system administrators only. |
| **AP Manager** | Head of AP / AP Supervisor | Invoice queue management, exception oversight, rule management, user admin for their team, reporting. |
| **AP Specialist** | AP Team members | Invoice processing, exception resolution, Match & Code workbench, coding overrides. |
| **Approver** | Cost centre owners, department managers, finance directors | Approval workspace only — approve, reject, delegate, return to AP, request information. |
| **Buyer** | Procurement team | Read access to PO and supplier data. Can respond to match exceptions and confirm PO details. |
| **MDM Specialist** | Finance / Master Data team | Master data hub — GL accounts, cost centres, tax codes, suppliers. Cannot process invoices. |
| **Requisitioner** | Business users who raise POs | Read-only access to invoice status for POs they raised. |

> **Best practice:** Do not assign the Admin role to AP Specialists or Approvers. Limit Admin to no more than 2–3 named individuals. For day-to-day operations, AP Manager provides sufficient access without exposing system configuration.

---

## 4.2 Permission Matrix

The table below summarises module access by role. ✅ = Full access · 👁 = Read only · ❌ = No access.

| Module / Action | Admin | AP Manager | AP Specialist | Approver | Buyer | MDM Specialist |
|---|---|---|---|---|---|---|
| Invoice queue | ✅ | ✅ | ✅ | ❌ | 👁 | ❌ |
| Match & Code workbench | ✅ | ✅ | ✅ | ❌ | 👁 | ❌ |
| Approval workspace | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ |
| Exception / Resolution Centre | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |
| Master Data hub | ✅ | 👁 | ❌ | ❌ | 👁 | ✅ |
| Business Rules | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Supplier profiles | ✅ | ✅ | 👁 | ❌ | ✅ | ✅ |
| Settings — ERP Integration | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Settings — Users & Roles | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Settings — Business Rules (Coding) | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Post to ERP | ✅ | ✅ | ✅* | ❌ | ❌ | ❌ |
| Reveal bank account details | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Manage supplier bank changes | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ |

*AP Specialist can trigger posting only if explicitly granted the "Post to ERP" sensitive action permission.

---

## 4.3 Sensitive Action Permissions

Certain high-risk actions require an explicit permission grant beyond the base role. Assign these carefully.

**Navigate to:** Settings → Users & Roles → [User] → Sensitive Actions

| Sensitive Action | Default Assignment | Recommended Assignment |
|---|---|---|
| **Post to ERP** | AP Manager only | AP Manager + Senior AP Specialists |
| **Reveal bank account number** | AP Manager only | AP Manager only |
| **Manage supplier bank changes** | Admin + MDM Specialist | AP Manager + MDM Specialist |
| **Override match decision** | AP Manager only | AP Manager only |
| **Clear coding from invoice** | AP Manager + AP Specialist | AP Manager + AP Specialist |
| **Delete / void invoice** | Admin only | Admin only |

> **Best practice:** Apply the principle of least privilege. Grant sensitive actions only when operationally necessary. Review sensitive action assignments quarterly.

---

## 4.4 User Scope (Global vs Entity-Scoped)

Users can be assigned a **global scope** (access to all entities) or restricted to specific **company codes / legal entities**.

| Scope Type | Use Case |
|---|---|
| **Global** | Shared service centre AP teams, Admins, system-wide AP Managers |
| **Entity-Scoped** | AP Specialists or Approvers who only handle invoices for specific company codes |

> **Best practice:** Scope AP Specialists to their relevant entities from day one. This prevents accidental processing of invoices for entities they are not responsible for and simplifies the queue view.

---

## 4.5 Creating a New User

1. Navigate to **Settings → Users & Roles → Users → Invite User**
2. Enter: First name, Last name, Email address
3. Select **Role(s)** — a user can hold multiple roles (e.g., AP Specialist + Approver)
4. Set **Scope** — Global or select specific company codes
5. If the user is an Approver, enter their **spend approval limit** (used by the DoA routing engine)
6. Click **Send Invite**

The user receives an email invitation with a one-time setup link valid for 48 hours.

> **Note:** If your organisation uses SSO (Single Sign-On), users authenticate via your identity provider and are provisioned automatically on first login if Just-in-Time (JIT) provisioning is enabled. Contact your IT team to configure SSO before inviting users.

---

## 4.6 Approver-Specific Configuration

Approvers require additional configuration beyond their base role to ensure the routing engine can match invoices to the correct approver.

For each Approver user, configure:

| Field | Description | Where to Set |
|---|---|---|
| **Approval spend limit** | Maximum invoice net amount this approver can approve | User profile → Approval Settings |
| **Department / Cost Centre scope** | Which cost centres this approver is responsible for | User profile → Approval Settings |
| **Named delegate** | Who should receive approvals when this approver is absent | User profile → Approval Settings → Delegate |
| **Out-of-office dates** | Dates when auto-delegation is active | User profile → Approval Settings → Out of Office |
| **Approval notification preference** | Email / in-app / both | User profile → Notifications |

> **Best practice:** Pre-configure delegates for all approvers before go-live. An approver without a delegate creates a bottleneck if they are out of office during peak invoice periods.

---

## 4.7 User Administration During Operations

### Deactivating a User

When an employee leaves:
1. Go to **Settings → Users & Roles → [User] → Deactivate**
2. The user's pending approvals will be auto-escalated to their delegate or to the AP Manager
3. Any invoices in their personal queue are moved to the team queue

> Do not delete user accounts — deactivate them. Historical audit trails, approval decisions, and comments are linked to the user account and must be preserved.

### Transferring a User's Queue

If a user is reassigned (e.g., a specialist moves to a different entity):
1. Update their scope first
2. Their open items will remain in their queue — manually reassign urgent items

---

## 4.8 Recommended User Setup Order

For a clean initial setup, create users in this sequence:

1. **Admins** (you'll need admin access to create other users)
2. **MDM Specialists** (so they can start on master data in parallel)
3. **AP Manager**
4. **AP Specialists**
5. **Buyers**
6. **Approvers** (configure spend limits and delegates at this stage)
7. **Requisitioners** (lowest priority — read-only users)

---

**Next:** [05 — Master Data Configuration](./05-master-data-configuration.md)
