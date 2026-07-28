# Alevate AP — Implementation & Onboarding Guide

**Version:** 1.0  
**Audience:** Implementation Specialists, AP Managers, System Administrators  
**Last Updated:** July 2026

---

## About This Guide

This guide walks administrators and implementation teams through the complete setup and configuration of **Alevate AP** — an AI-powered Accounts Payable automation platform. It covers every configuration step required to go from a fresh environment to a fully operational AP processing workflow.

Because Alevate AP is a **self-service product**, this guide also includes recommended settings, best-practice callouts, and common pitfalls to avoid.

---

## Document Structure

| Document | Description |
|---|---|
| [01 — Pre-Requisites & Planning](./01-pre-requisites-and-planning.md) | What to gather before you start |
| [02 — Implementation Phases Overview](./02-implementation-phases-overview.md) | End-to-end roadmap with timelines |
| [03 — ERP Integration Setup](./03-erp-integration-setup.md) | Connecting your ERP and configuring data sync |
| [04 — Users, Roles & Permissions](./04-users-roles-permissions.md) | Creating users and assigning roles |
| [05 — Master Data Configuration](./05-master-data-configuration.md) | GL accounts, cost centres, tax codes, and more |
| [06 — Business Rules — Coding Rules](./06-business-rules-coding-rules.md) | Setting up coding rules (v1 scope) |
| [07 — Invoice Processing Settings](./07-invoice-processing-settings.md) | Field settings and processing defaults |
| [08 — Matching Configuration](./08-matching-configuration.md) | 2-way/3-way matching and tolerance thresholds |
| [09 — Approvals & Delegation of Authority](./09-approvals-delegation-of-authority.md) | Approval routing, DoA matrices, and escalation |
| [10 — Supplier Configuration](./10-supplier-configuration.md) | Supplier profiles, compliance, and bank verification |
| [11 — Go-Live Checklist](./11-go-live-checklist.md) | Final verification steps before processing live invoices |
| [12 — Best Practices & Recommended Settings](./12-best-practices-recommended-settings.md) | Consolidated recommendations for optimal performance |

---

## Version 1 Scope

The following features are **not in scope for Version 1** and should not be configured or communicated to end users during this implementation:

| Feature | Location | Status |
|---|---|---|
| Dashboard | Left navigation | Not in scope — v1 |
| Analytics | Left navigation | Not in scope — v1 |
| AI Insights | Left navigation | Not in scope — v1 |
| Digital Workforce | Left navigation | Not in scope — v1 |
| AI Assisted Onboarding | Settings | Not in scope — v1 |
| Global Settings → Autonomous Level | Settings → Global Settings | Not in scope — v1 |
| Global Settings → Confidence Thresholds | Settings → Global Settings | Not in scope — v1 |

> **Note for Admins:** These sections may be visible in the UI but are disabled or carry "Coming Soon" indicators. Advise end users to disregard them during this phase.

---

## Quick Links

- **First time?** Start with [01 — Pre-Requisites & Planning](./01-pre-requisites-and-planning.md)
- **Go-live imminent?** Jump to [11 — Go-Live Checklist](./11-go-live-checklist.md)
- **Looking for best practices?** See [12 — Best Practices & Recommended Settings](./12-best-practices-recommended-settings.md)
