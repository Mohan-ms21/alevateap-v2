import { useState, useMemo, Fragment, useCallback } from "react";
import * as XLSX from "xlsx";
import { Link } from "wouter";
import { useRoleImpersonation } from "@/context/RoleImpersonationContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import SettingsBreadcrumb from "@/components/SettingsBreadcrumb";
import { useToast } from "@/hooks/use-toast";
import {
  Users, Shield, Users2, Search, Plus, Pencil, Trash2, Eye, Mail, Lock, Copy,
  ChevronRight, Check, AlertTriangle, Clock, UserCheck, UserX, Send, X,
  Building2, Globe, KeyRound, Server, Info, ChevronDown, ChevronUp, MoreVertical,
  ArrowLeft, ShieldCheck, ShieldAlert, Settings, CreditCard, LifeBuoy, Download,
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

// ─── Types ─────────────────────────────────────────────────────────────────────

type UserStatus = "active" | "inactive" | "invited" | "invite_expired" | "locked" | "suspended";
type RoleType = "system" | "custom";
type GroupType = "access" | "approval" | "exception_queue" | "notification" | "sso_mapped";
type InviteStatus = "sent" | "expired" | "accepted" | "cancelled";

interface AppUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarInitials: string;
  roles: string[];
  groups: string[];
  department: string;
  jobTitle: string;
  reportsTo: string;
  entityScope: string[];
  erpScope: string[];
  status: UserStatus;
  lastLogin: string;
  createdOn: string;
  createdBy: string;
  authMethod: "SSO" | "Local" | "External SSO";
  mfaEnabled: boolean;
  company: string;
  location: string;
}

interface UserInvite {
  id: string;
  email: string;
  status: InviteStatus;
  invitedOn: string;
  expiredOn?: string;
  invitedBy: string;
  assignedRoles: string[];
  assignedGroups: string[];
}

type ScopeBehavior = "global" | "scoped" | "assigned" | "own" | "related";

interface Role {
  id: string;
  name: string;
  type: RoleType;
  description: string;
  usersCount: number;
  keyPermissions: string[];
  entityScopeBehavior: ScopeBehavior;
  clonedFrom?: string;
}

interface Group {
  id: string;
  name: string;
  type: GroupType;
  membersCount: number;
  assignedRoles: string[];
  entityScope: string[];
  usedIn: string[];
  status: "active" | "inactive";
}

// ─── Mock Data ──────────────────────────────────────────────────────────────────

const mockUsers: AppUser[] = [
  { id: "u1", firstName: "Mohanraja", lastName: "Sivakumar", email: "mohanraja.sivakumar@serrala.com", avatarInitials: "MS", roles: ["AP Manager", "Admin"], groups: ["AP Managers", "Finance Controllers"], department: "Finance", jobTitle: "AP Manager", reportsTo: "Priya Sharma", entityScope: ["US-100", "US-101"], erpScope: ["SAP S/4HANA"], status: "active", lastLogin: "2 hours ago", createdOn: "Jan 15, 2023", createdBy: "System Admin", authMethod: "SSO", mfaEnabled: true, company: "Serrala", location: "New York, US" },
  { id: "u2", firstName: "Sarah", lastName: "Johnson", email: "sarah.johnson@serrala.com", avatarInitials: "SJ", roles: ["AP Specialist"], groups: ["AP Team"], department: "Finance", jobTitle: "AP Specialist", reportsTo: "Mohanraja Sivakumar", entityScope: ["US-100"], erpScope: ["SAP S/4HANA"], status: "active", lastLogin: "1 day ago", createdOn: "Mar 2, 2023", createdBy: "Mohanraja Sivakumar", authMethod: "Local", mfaEnabled: false, company: "Serrala", location: "Chicago, US" },
  { id: "u3", firstName: "Michael", lastName: "Chen", email: "m.chen@serrala.com", avatarInitials: "MC", roles: ["Approver"], groups: ["Approvers", "Executive Approvers"], department: "Operations", jobTitle: "Director of Operations", reportsTo: "CTO", entityScope: ["US-100", "US-101", "JP-500"], erpScope: ["SAP S/4HANA", "Oracle"], status: "active", lastLogin: "3 hours ago", createdOn: "Feb 10, 2023", createdBy: "Mohanraja Sivakumar", authMethod: "SSO", mfaEnabled: true, company: "Serrala", location: "San Francisco, US" },
  { id: "u4", firstName: "Emma", lastName: "Wilson", email: "emma.wilson@serrala.com", avatarInitials: "EW", roles: ["AP Specialist"], groups: ["AP Team"], department: "Finance", jobTitle: "Junior AP Analyst", reportsTo: "Sarah Johnson", entityScope: ["US-100"], erpScope: ["SAP S/4HANA"], status: "inactive", lastLogin: "3 weeks ago", createdOn: "Apr 18, 2023", createdBy: "Mohanraja Sivakumar", authMethod: "Local", mfaEnabled: false, company: "Serrala", location: "Remote" },
  { id: "u5", firstName: "David", lastName: "Lee", email: "d.lee@serrala.com", avatarInitials: "DL", roles: ["Buyer"], groups: ["Procurement Team", "Buyers"], department: "Procurement", jobTitle: "Senior Buyer", reportsTo: "VP Procurement", entityScope: ["US-100", "US-101"], erpScope: ["SAP S/4HANA"], status: "active", lastLogin: "5 hours ago", createdOn: "Jan 20, 2023", createdBy: "System Admin", authMethod: "SSO", mfaEnabled: true, company: "Serrala", location: "Dallas, US" },
  { id: "u6", firstName: "Lisa", lastName: "Wang", email: "lisa.wang@serrala.com", avatarInitials: "LW", roles: ["Requisitioner"], groups: ["Procurement Team"], department: "Operations", jobTitle: "Operations Analyst", reportsTo: "Michael Chen", entityScope: ["US-100"], erpScope: ["SAP S/4HANA"], status: "active", lastLogin: "1 hour ago", createdOn: "Jun 5, 2023", createdBy: "Mohanraja Sivakumar", authMethod: "Local", mfaEnabled: false, company: "Serrala", location: "New York, US" },
  { id: "u7", firstName: "James", lastName: "Patel", email: "j.patel@serrala.com", avatarInitials: "JP", roles: ["MDM Specialist"], groups: ["MDM Team", "Tax Team"], department: "Finance", jobTitle: "Master Data Analyst", reportsTo: "Mohanraja Sivakumar", entityScope: ["US-100", "US-101", "EU-200"], erpScope: ["SAP S/4HANA", "Oracle"], status: "active", lastLogin: "30 min ago", createdOn: "Jul 12, 2023", createdBy: "System Admin", authMethod: "SSO", mfaEnabled: true, company: "Serrala", location: "London, UK" },
  { id: "u8", firstName: "Anneliese", lastName: "Weber", email: "a.weber@serrala.com", avatarInitials: "AW", roles: ["Admin"], groups: ["ERP Admins"], department: "IT", jobTitle: "System Administrator", reportsTo: "CTO", entityScope: ["US-100", "US-101", "EU-200", "JP-500"], erpScope: ["SAP S/4HANA", "Oracle", "NetSuite"], status: "active", lastLogin: "4 hours ago", createdOn: "Jan 10, 2023", createdBy: "System Admin", authMethod: "External SSO", mfaEnabled: true, company: "Serrala", location: "Frankfurt, DE" },
  { id: "u9", firstName: "Yuki", lastName: "Tanaka", email: "y.tanaka@serrala.com", avatarInitials: "YT", roles: ["Approver"], groups: ["Approvers"], department: "Finance", jobTitle: "Finance Controller", reportsTo: "CFO", entityScope: ["JP-500"], erpScope: ["NetSuite"], status: "locked", lastLogin: "2 months ago", createdOn: "Feb 28, 2023", createdBy: "Anneliese Weber", authMethod: "Local", mfaEnabled: false, company: "Serrala", location: "Tokyo, JP" },
  { id: "u10", firstName: "Renee", lastName: "Leblanc", email: "r.leblanc@serrala.com", avatarInitials: "RL", roles: ["AP Specialist", "Custom: AP Lead"], groups: ["AP Team", "AP Managers"], department: "Finance", jobTitle: "Senior AP Analyst", reportsTo: "Mohanraja Sivakumar", entityScope: ["EU-200"], erpScope: ["Oracle"], status: "active", lastLogin: "6 hours ago", createdOn: "May 3, 2023", createdBy: "Mohanraja Sivakumar", authMethod: "SSO", mfaEnabled: true, company: "Serrala", location: "Paris, FR" },
];

const mockInvites: UserInvite[] = [
  { id: "i1", email: "new.hire@company.com", status: "sent", invitedOn: "Apr 28, 2026", expiredOn: "May 5, 2026", invitedBy: "Mohanraja Sivakumar", assignedRoles: ["AP Specialist"], assignedGroups: ["AP Team"] },
  { id: "i2", email: "procurement@company.com", status: "sent", invitedOn: "Apr 25, 2026", expiredOn: "May 2, 2026", invitedBy: "Anneliese Weber", assignedRoles: ["Buyer"], assignedGroups: ["Procurement Team"] },
  { id: "i3", email: "controller@company.com", status: "accepted", invitedOn: "Apr 10, 2026", invitedBy: "Anneliese Weber", assignedRoles: ["Approver"], assignedGroups: ["Approvers", "Finance Controllers"] },
  { id: "i4", email: "old.invite@company.com", status: "expired", invitedOn: "Mar 1, 2026", expiredOn: "Mar 8, 2026", invitedBy: "Mohanraja Sivakumar", assignedRoles: ["Requisitioner"], assignedGroups: [] },
  { id: "i5", email: "cancelled.user@company.com", status: "cancelled", invitedOn: "Feb 14, 2026", invitedBy: "Anneliese Weber", assignedRoles: ["MDM Specialist"], assignedGroups: ["MDM Team"] },
];

const mockRoles: Role[] = [
  { id: "r1", name: "AP Specialist", type: "system", description: "Day-to-day invoice processing, exception handling, comments, coding corrections, supplier communication, and queue work.", usersCount: 3, keyPermissions: ["Invoices: View, Edit, Coding", "Exceptions: View, Resolve", "Suppliers: View, Contact"], entityScopeBehavior: "scoped" },
  { id: "r2", name: "AP Manager", type: "system", description: "AP team oversight, exception escalation, queue management, business rule management, and operational governance.", usersCount: 1, keyPermissions: ["Invoices: Full operational control", "Business Rules: Create/Edit/Activate", "Exceptions: Force Match, Bulk Resolve"], entityScopeBehavior: "scoped" },
  { id: "r3", name: "Admin", type: "system", description: "System configuration, integrations, user administration, security, and AI/global settings. Admin does not automatically receive invoice approval authority.", usersCount: 2, keyPermissions: ["Settings: Full", "Users & Roles: Manage", "ERP Integration: Configure"], entityScopeBehavior: "global" },
  { id: "r4", name: "Approver", type: "system", description: "Reviews and approves/rejects invoices assigned through approval routing and DoA. Approval amount is determined by DoA tiers, not by this role alone.", usersCount: 2, keyPermissions: ["Approvals: Approve/Reject/Delegate", "Invoices: View Assigned", "DoA: View limits"], entityScopeBehavior: "assigned" },
  { id: "r5", name: "Buyer", type: "system", description: "Procurement support role for PO-related invoice issues, PO variance resolution, and buyer comments.", usersCount: 1, keyPermissions: ["Purchase Orders: View, Resolve Variance", "Exceptions: PO/GR/Quantity Variance", "Invoices: View Related"], entityScopeBehavior: "related" },
  { id: "r6", name: "Requisitioner", type: "system", description: "Light user who can view own/requested invoices and POs, and participate only when assigned.", usersCount: 1, keyPermissions: ["Purchase Orders: View Own", "Invoices: View Own/Requested", "Approvals: View Own"], entityScopeBehavior: "own" },
  { id: "r7", name: "MDM Specialist", type: "system", description: "Master-data and supplier-data specialist who can review supplier, tax, bank, and ERP sync issues. Cannot directly edit ERP-owned master data in Alevate.", usersCount: 1, keyPermissions: ["Suppliers: Verify Tax ID, Bank Change", "Master Data: View, Request Refresh", "Exceptions: Supplier Exceptions"], entityScopeBehavior: "scoped" },
  { id: "r8", name: "AP Lead", type: "custom", description: "Extended AP Specialist with team-lead permissions across multiple entities.", usersCount: 1, keyPermissions: ["Invoices: Reopen, Assign", "Exceptions: Reassign, Force Match", "Suppliers: Edit Alevate Fields"], entityScopeBehavior: "scoped", clonedFrom: "AP Specialist" },
  { id: "r9", name: "Finance Controller", type: "custom", description: "Approver role extended with analytics and reporting access.", usersCount: 1, keyPermissions: ["Approvals: Full", "Analytics: View, Export", "Suppliers: View Bank Details"], entityScopeBehavior: "global", clonedFrom: "Approver" },
];

const mockGroups: Group[] = [
  { id: "g1", name: "AP Team", type: "access", membersCount: 4, assignedRoles: ["AP Specialist"], entityScope: ["US-100", "US-101"], usedIn: ["Exception Assignment", "Notifications"], status: "active" },
  { id: "g2", name: "AP Managers", type: "approval", membersCount: 2, assignedRoles: ["AP Manager"], entityScope: ["US-100", "US-101", "EU-200"], usedIn: ["Approval Routing", "SLA Escalations"], status: "active" },
  { id: "g3", name: "Finance Controllers", type: "approval", membersCount: 3, assignedRoles: ["Approver", "Finance Controller"], entityScope: ["US-100", "EU-200", "JP-500"], usedIn: ["Approval Routing", "SLA Escalations"], status: "active" },
  { id: "g4", name: "Approvers", type: "approval", membersCount: 5, assignedRoles: ["Approver"], entityScope: ["US-100", "US-101", "EU-200", "JP-500"], usedIn: ["Approval Routing"], status: "active" },
  { id: "g5", name: "Procurement Team", type: "access", membersCount: 3, assignedRoles: ["Buyer", "Requisitioner"], entityScope: ["US-100", "US-101"], usedIn: ["Exception Assignment", "Notifications"], status: "active" },
  { id: "g6", name: "Buyers", type: "exception_queue", membersCount: 2, assignedRoles: ["Buyer"], entityScope: ["US-100", "US-101"], usedIn: ["Exception Assignment", "Approval Routing"], status: "active" },
  { id: "g7", name: "Tax Team", type: "access", membersCount: 2, assignedRoles: ["MDM Specialist"], entityScope: ["US-100", "EU-200"], usedIn: ["Exception Assignment", "Notifications"], status: "active" },
  { id: "g8", name: "MDM Team", type: "access", membersCount: 2, assignedRoles: ["MDM Specialist"], entityScope: ["US-100", "US-101", "EU-200"], usedIn: ["Exception Assignment"], status: "active" },
  { id: "g9", name: "ERP Admins", type: "sso_mapped", membersCount: 1, assignedRoles: ["Admin"], entityScope: ["US-100", "US-101", "EU-200", "JP-500"], usedIn: ["SSO Mapping"], status: "active" },
  { id: "g10", name: "Audit Team", type: "notification", membersCount: 3, assignedRoles: [], entityScope: ["US-100", "US-101", "EU-200", "JP-500"], usedIn: ["Notifications", "SLA Escalations"], status: "active" },
  { id: "g11", name: "Executive Approvers", type: "approval", membersCount: 2, assignedRoles: ["Approver"], entityScope: ["US-100", "US-101", "EU-200", "JP-500"], usedIn: ["Approval Routing", "SLA Escalations"], status: "active" },
];

// ─── Access Matrix Data ─────────────────────────────────────────────────────────

const MODULES = [
  {
    id: "dashboard", label: "Dashboard", moduleAccess: "Access Dashboard",
    actions: ["View AP summary", "View team workload", "View personal workload", "View automation metrics", "Export dashboard"],
    sensitive: ["Export dashboard"],
  },
  {
    id: "invoices", label: "Invoices", moduleAccess: "Access Invoices",
    actions: ["View all invoices in scope", "View assigned invoices", "View own/requested invoices", "Create invoice", "Edit invoice header", "Edit coding", "Edit line items", "Submit for approval", "Assign invoice", "Reassign invoice", "Unlock invoice", "Withdraw invoice", "Change invoice status", "Post to ERP", "Add internal comment", "Add supplier-visible comment", "Add attachment", "Delete attachment", "Bulk reassign", "Bulk export", "Bulk generate audit packets", "Export invoice PDF"],
    sensitive: ["Unlock invoice", "Change invoice status", "Post to ERP", "Delete attachment", "Bulk generate audit packets"],
  },
  {
    id: "invoice_detail", label: "Invoice Detail", moduleAccess: "Access Invoice Detail",
    actions: ["View invoice details", "View line items", "View attachments", "View approvals", "View audit trail", "Edit invoice detail", "Edit line allocation", "Edit tax summary", "Add approval comment", "Add internal note", "Add supplier message", "Generate audit packet", "Export audit trail"],
    sensitive: ["Edit line allocation", "Edit tax summary", "Generate audit packet"],
  },
  {
    id: "approvals", label: "Approvals", moduleAccess: "Access Approvals",
    actions: ["View assigned approvals", "View all approvals in scope", "Approve invoice", "Reject invoice", "Return to AP", "Request information", "Delegate approval", "Reassign approval", "View DoA limits", "Add approver", "Remove approver", "Restart approval chain", "Bypass pending approvals", "Override approval", "Send reminder", "Add approval comment", "View approval chain", "View approval SLA"],
    sensitive: ["Override approval", "Add approver", "Remove approver", "Restart approval chain", "Bypass pending approvals", "Reassign approval"],
  },
  {
    id: "resolution", label: "Resolution Center", moduleAccess: "Access Resolution Center",
    actions: ["View all exceptions in scope", "View assigned exceptions", "Assign unassigned exceptions", "Reassign exceptions", "Resolve exception", "Accept variance", "Short pay", "Request credit", "Fix missing GL account", "Fix missing PO", "Resolve PO variance", "Resolve duplicate detected", "Resolve supplier blocked", "Place on hold", "Return to AP", "Add resolution note", "Bulk resolve", "Bulk assign", "Export exceptions"],
    sensitive: ["Accept variance", "Short pay", "Bulk resolve", "Resolve duplicate detected", "Resolve supplier blocked"],
  },
  {
    id: "suppliers", label: "Suppliers", moduleAccess: "Access Suppliers",
    actions: ["View supplier list", "View supplier 360", "View supplier contacts", "View supplier portal status", "Edit Alevate-owned supplier fields", "Add Alevate contact", "Send supplier email", "Invite supplier to portal", "Deactivate supplier portal access", "View bank details", "Reveal bank account", "View bank change history", "Verify bank change", "Verify tax ID", "Add supplier internal note", "Request ERP supplier change", "Sync supplier from ERP", "Export suppliers"],
    sensitive: ["Reveal bank account", "Verify bank change", "Verify tax ID", "Deactivate supplier portal access", "Request ERP supplier change"],
  },
  {
    id: "purchase_orders", label: "Purchase Orders", moduleAccess: "Access Purchase Orders",
    actions: ["View PO list", "View PO detail", "View PO lines", "View linked invoices", "View matching status", "Resolve PO variance", "Add PO note", "Sync POs from ERP", "Export POs"],
    sensitive: ["Sync POs from ERP", "Resolve PO variance"],
  },
  {
    id: "master_data", label: "Master Data", moduleAccess: "Access Master Data",
    actions: ["View master data hub", "View entities", "View GL accounts", "View cost centers", "View payment terms", "View sync history", "View stale records", "View field mappings", "Request ERP refresh", "Sync all", "Export master data"],
    sensitive: ["Request ERP refresh", "Sync all", "Export master data", "View field mappings"],
  },
  {
    id: "business_rules", label: "Business Rules", moduleAccess: "Access Business Rules",
    actions: ["View rules", "View rule details", "Create rule", "Edit rule", "Delete rule", "Activate/deactivate rule", "Test/simulate rule", "View change history", "Manage auto-approval rules", "Manage approval routing rules", "Use AI assistant for rule creation", "Export rules", "Manage system safety nets"],
    sensitive: ["Delete rule", "Activate/deactivate rule", "Manage auto-approval rules", "Manage approval routing rules", "Manage system safety nets"],
  },
  {
    id: "digital_workforce", label: "Digital Workforce", moduleAccess: "Access Digital Workforce",
    actions: ["View agents", "View agent decisions", "View agent audit trail", "Configure agents", "Enable/disable agents", "Override agent recommendation", "Manage confidence thresholds", "Manage autonomy mode", "View AI explanations", "Export agent audit"],
    sensitive: ["Configure agents", "Enable/disable agents", "Override agent recommendation", "Manage confidence thresholds", "Manage autonomy mode"],
  },
  {
    id: "analytics", label: "Analytics", moduleAccess: "Access Analytics",
    actions: ["View analytics", "View AP operations dashboard", "View supplier performance analytics", "View automation analytics", "Export reports", "Schedule reports", "Save analytics views"],
    sensitive: ["Export reports", "Schedule reports"],
  },
  {
    id: "settings", label: "Settings", moduleAccess: "Access Settings",
    actions: ["View settings", "Manage global settings", "Manage AI settings", "Manage approval governance", "Manage users", "Manage roles", "Manage groups", "Manage security", "Manage DoA", "Manage support access", "Manage subscription"],
    sensitive: ["Manage users", "Manage roles", "Manage groups", "Manage security", "Manage DoA", "Manage AI settings", "Manage approval governance"],
  },
  {
    id: "erp_integration", label: "ERP Integration", moduleAccess: "Access ERP Integration",
    actions: ["View integrations", "Configure connector", "Manage inbound API", "Manage import filters", "Manage sync schedule", "Retry failed sync", "View API logs", "Manage API keys", "Manage SFTP users", "View connection health", "Test connection"],
    sensitive: ["Configure connector", "Manage API keys", "Manage SFTP users", "Manage sync schedule", "Retry failed sync"],
  },
  {
    id: "audit_exports", label: "Audit & Exports", moduleAccess: "Access Audit & Exports",
    actions: ["View audit trail", "View invoice journey", "View full audit", "Export audit trail", "Generate audit packet", "Download audit packet", "Export invoices", "Export line items", "Export suppliers", "Export master data", "Export settings audit", "View field-level changes"],
    sensitive: ["Generate audit packet", "Download audit packet", "Export master data", "Export settings audit", "View field-level changes"],
  },
];

// Which action permissions each system role has per module
const ROLE_PERMISSIONS: Record<string, Record<string, string[]>> = {
  "AP Specialist": {
    dashboard: ["View personal workload", "View team workload", "View AP summary"],
    invoices: ["View all invoices in scope", "View assigned invoices", "Edit invoice header", "Edit coding", "Edit line items", "Submit for approval", "Add internal comment", "Add supplier-visible comment", "Add attachment", "Export invoice PDF"],
    invoice_detail: ["View invoice details", "View line items", "View attachments", "View audit trail", "Edit invoice detail", "Edit line allocation", "Add approval comment", "Add internal note", "Add supplier message"],
    approvals: [],
    resolution: ["View all exceptions in scope", "View assigned exceptions", "Resolve exception", "Request credit", "Fix missing GL account", "Fix missing PO", "Place on hold", "Return to AP", "Add resolution note"],
    suppliers: ["View supplier list", "View supplier 360", "View supplier contacts", "Add Alevate contact", "Send supplier email", "Add supplier internal note"],
    purchase_orders: ["View PO list", "View PO detail", "View linked invoices"],
    master_data: ["View master data hub", "View entities", "View GL accounts", "View cost centers"],
    business_rules: ["View rules", "View rule details"],
    digital_workforce: [],
    analytics: [],
    settings: [],
    erp_integration: [],
    audit_exports: ["View audit trail", "View invoice journey", "Export invoices"],
  },
  "AP Manager": {
    dashboard: ["View AP summary", "View team workload", "View personal workload", "View automation metrics", "Export dashboard"],
    invoices: ["View all invoices in scope", "View assigned invoices", "Create invoice", "Edit invoice header", "Edit coding", "Edit line items", "Submit for approval", "Assign invoice", "Reassign invoice", "Change invoice status", "Add internal comment", "Add supplier-visible comment", "Add attachment", "Bulk reassign", "Bulk export", "Export invoice PDF"],
    invoice_detail: ["View invoice details", "View line items", "View attachments", "View approvals", "View audit trail", "Edit invoice detail", "Edit line allocation", "Edit tax summary", "Add approval comment", "Add internal note", "Add supplier message", "Export audit trail"],
    approvals: ["View assigned approvals", "View all approvals in scope", "Return to AP", "Request information", "Reassign approval", "Send reminder", "Add approval comment", "View approval chain", "View approval SLA"],
    resolution: ["View all exceptions in scope", "View assigned exceptions", "Assign unassigned exceptions", "Reassign exceptions", "Resolve exception", "Accept variance", "Request credit", "Fix missing GL account", "Fix missing PO", "Resolve PO variance", "Place on hold", "Return to AP", "Add resolution note", "Bulk resolve", "Bulk assign", "Export exceptions"],
    suppliers: ["View supplier list", "View supplier 360", "View supplier contacts", "View supplier portal status", "Edit Alevate-owned supplier fields", "Add Alevate contact", "Send supplier email", "Invite supplier to portal", "View bank details", "View bank change history", "Add supplier internal note", "Sync supplier from ERP", "Export suppliers"],
    purchase_orders: ["View PO list", "View PO detail", "View PO lines", "View linked invoices", "View matching status", "Resolve PO variance", "Add PO note", "Export POs"],
    master_data: ["View master data hub", "View entities", "View GL accounts", "View cost centers", "View payment terms", "View sync history"],
    business_rules: ["View rules", "View rule details", "Create rule", "Edit rule", "Activate/deactivate rule", "Test/simulate rule", "View change history", "Use AI assistant for rule creation", "Export rules"],
    digital_workforce: ["View agents", "View agent decisions", "View agent audit trail", "View AI explanations"],
    analytics: ["View analytics", "View AP operations dashboard", "View supplier performance analytics", "View automation analytics", "Export reports", "Save analytics views"],
    settings: ["View settings", "Manage approval governance"],
    erp_integration: ["View integrations", "View connection health"],
    audit_exports: ["View audit trail", "View invoice journey", "View full audit", "Export audit trail", "Generate audit packet", "Download audit packet", "Export invoices", "Export line items"],
  },
  "Admin": {
    dashboard: ["View AP summary", "View team workload", "View automation metrics", "Export dashboard"],
    invoices: ["View all invoices in scope"],
    invoice_detail: ["View invoice details", "View line items", "View attachments", "View approvals", "View audit trail"],
    approvals: [],
    resolution: ["View all exceptions in scope"],
    suppliers: ["View supplier list", "View supplier 360", "Sync supplier from ERP"],
    purchase_orders: ["View PO list", "View PO detail", "Sync POs from ERP"],
    master_data: ["View master data hub", "View entities", "View GL accounts", "View cost centers", "View payment terms", "View sync history", "View stale records", "View field mappings", "Request ERP refresh", "Sync all", "Export master data"],
    business_rules: ["View rules", "View rule details", "Create rule", "Edit rule", "Delete rule", "Activate/deactivate rule", "Test/simulate rule", "View change history", "Manage auto-approval rules", "Manage approval routing rules", "Manage system safety nets", "Export rules"],
    digital_workforce: ["View agents", "View agent decisions", "View agent audit trail", "Configure agents", "Enable/disable agents", "Override agent recommendation", "Manage confidence thresholds", "Manage autonomy mode", "View AI explanations", "Export agent audit"],
    analytics: ["View analytics", "View AP operations dashboard", "View supplier performance analytics", "View automation analytics", "Export reports", "Schedule reports", "Save analytics views"],
    settings: ["View settings", "Manage global settings", "Manage AI settings", "Manage approval governance", "Manage users", "Manage roles", "Manage groups", "Manage security", "Manage DoA", "Manage support access", "Manage subscription"],
    erp_integration: ["View integrations", "Configure connector", "Manage inbound API", "Manage import filters", "Manage sync schedule", "Retry failed sync", "View API logs", "Manage API keys", "Manage SFTP users", "View connection health", "Test connection"],
    audit_exports: ["View audit trail", "View invoice journey", "View full audit", "Export audit trail", "Generate audit packet", "Download audit packet", "Export invoices", "Export line items", "Export suppliers", "Export master data", "Export settings audit", "View field-level changes"],
  },
  "Approver": {
    dashboard: ["View personal workload"],
    invoices: ["View assigned invoices"],
    invoice_detail: ["View invoice details", "View line items", "View attachments", "View approvals", "View audit trail"],
    approvals: ["View assigned approvals", "Approve invoice", "Reject invoice", "Return to AP", "Request information", "Delegate approval", "View DoA limits", "Add approval comment", "View approval chain", "View approval SLA"],
    resolution: ["View all exceptions in scope"],
    suppliers: ["View supplier list", "View supplier 360", "View supplier contacts"],
    purchase_orders: ["View PO list", "View PO detail", "View linked invoices"],
    master_data: [],
    business_rules: [],
    digital_workforce: [],
    analytics: [],
    settings: [],
    erp_integration: [],
    audit_exports: ["View audit trail", "View invoice journey"],
  },
  "Buyer": {
    dashboard: ["View personal workload"],
    invoices: ["View assigned invoices", "View own/requested invoices", "Add internal comment"],
    invoice_detail: ["View invoice details", "View line items", "View attachments"],
    approvals: [],
    resolution: ["View assigned exceptions", "Resolve exception", "Resolve PO variance", "Add resolution note"],
    suppliers: ["View supplier list", "View supplier contacts"],
    purchase_orders: ["View PO list", "View PO detail", "View PO lines", "View linked invoices", "View matching status", "Resolve PO variance", "Add PO note", "Export POs"],
    master_data: ["View master data hub", "View entities"],
    business_rules: [],
    digital_workforce: [],
    analytics: [],
    settings: [],
    erp_integration: [],
    audit_exports: [],
  },
  "Requisitioner": {
    dashboard: ["View personal workload"],
    invoices: ["View own/requested invoices"],
    invoice_detail: ["View invoice details", "View line items"],
    approvals: ["View assigned approvals"],
    resolution: [],
    suppliers: [],
    purchase_orders: ["View PO list", "View PO detail", "View linked invoices"],
    master_data: [],
    business_rules: [],
    digital_workforce: [],
    analytics: [],
    settings: [],
    erp_integration: [],
    audit_exports: [],
  },
  "MDM Specialist": {
    dashboard: ["View personal workload"],
    invoices: [],
    invoice_detail: [],
    approvals: [],
    resolution: ["View assigned exceptions", "Resolve exception", "Add resolution note"],
    suppliers: ["View supplier list", "View supplier 360", "View supplier contacts", "View bank details", "Reveal bank account", "View bank change history", "Verify bank change", "Verify tax ID", "Add supplier internal note", "Request ERP supplier change", "Export suppliers"],
    purchase_orders: [],
    master_data: ["View master data hub", "View entities", "View GL accounts", "View cost centers", "View payment terms", "View sync history", "View stale records", "Request ERP refresh", "Export master data"],
    business_rules: [],
    digital_workforce: [],
    analytics: [],
    settings: [],
    erp_integration: ["View integrations", "View connection health"],
    audit_exports: ["View audit trail", "Export suppliers", "Export master data"],
  },
};

// ─── Sensitive Permissions Data ──────────────────────────────────────────────────

type AssignmentPolicy = "Default system role" | "Custom role only" | "Configurable" | "Not recommended";

interface SensitivePerm {
  name: string;
  module: string;
  riskCategory: string;
  requiresReason: boolean;
  recommendedRole: string;
  assignedRoles: string[];
  assignmentPolicy: AssignmentPolicy;
  note?: string;
}

interface SensitiveCategory {
  id: string;
  label: string;
  description: string;
  color: string;
  items: SensitivePerm[];
}

const SENSITIVE_CATEGORIES: SensitiveCategory[] = [
  {
    id: "financial", label: "Financial Risk", description: "Permissions that can affect payment, posting, or approval integrity.",
    color: "#ef4444",
    items: [
      { name: "Approve invoice", module: "Approvals", riskCategory: "Financial Risk", requiresReason: false, recommendedRole: "Approver", assignedRoles: ["Approver"], assignmentPolicy: "Default system role" },
      { name: "Reject invoice", module: "Approvals", riskCategory: "Financial Risk", requiresReason: true, recommendedRole: "Approver", assignedRoles: ["Approver"], assignmentPolicy: "Default system role" },
      { name: "Return to AP", module: "Approvals", riskCategory: "Financial Risk", requiresReason: true, recommendedRole: "Approver / AP Manager", assignedRoles: ["Approver", "AP Manager"], assignmentPolicy: "Default system role" },
      { name: "Override approval", module: "Approvals", riskCategory: "Financial Risk", requiresReason: true, recommendedRole: "Custom elevated role", assignedRoles: [], assignmentPolicy: "Custom role only", note: "No default system role — assign via custom role only." },
      { name: "Bypass pending approvals", module: "Approvals", riskCategory: "Financial Risk", requiresReason: true, recommendedRole: "Custom elevated role", assignedRoles: [], assignmentPolicy: "Custom role only", note: "No default system role — assign via custom role only." },
      { name: "Restart approval chain", module: "Approvals", riskCategory: "Financial Risk", requiresReason: true, recommendedRole: "AP Manager", assignedRoles: ["AP Manager"], assignmentPolicy: "Default system role" },
      { name: "Add approver", module: "Approvals", riskCategory: "Financial Risk", requiresReason: true, recommendedRole: "AP Manager", assignedRoles: ["AP Manager"], assignmentPolicy: "Default system role" },
      { name: "Remove approver", module: "Approvals", riskCategory: "Financial Risk", requiresReason: true, recommendedRole: "AP Manager", assignedRoles: ["AP Manager"], assignmentPolicy: "Default system role" },
      { name: "Reassign approval", module: "Approvals", riskCategory: "Financial Risk", requiresReason: false, recommendedRole: "AP Manager", assignedRoles: ["AP Manager"], assignmentPolicy: "Default system role" },
      { name: "Post to ERP", module: "Invoices", riskCategory: "Financial Risk", requiresReason: true, recommendedRole: "AP Manager / AP Posting Specialist", assignedRoles: [], assignmentPolicy: "Custom role only", note: "No default system role — recommended: AP Manager only if manual posting is enabled, otherwise custom role." },
      { name: "Accept variance", module: "Resolution Center", riskCategory: "Financial Risk", requiresReason: true, recommendedRole: "AP Manager", assignedRoles: ["AP Manager"], assignmentPolicy: "Default system role" },
      { name: "Short pay", module: "Resolution Center", riskCategory: "Financial Risk", requiresReason: true, recommendedRole: "AP Manager", assignedRoles: ["AP Manager"], assignmentPolicy: "Default system role" },
      { name: "Change invoice status", module: "Invoices", riskCategory: "Financial Risk", requiresReason: true, recommendedRole: "AP Manager", assignedRoles: ["AP Manager"], assignmentPolicy: "Default system role" },
      { name: "Withdraw own invoice before approval", module: "Invoices", riskCategory: "Financial Risk", requiresReason: false, recommendedRole: "AP Specialist", assignedRoles: ["AP Specialist"], assignmentPolicy: "Default system role" },
      { name: "Withdraw invoice from active workflow", module: "Invoices", riskCategory: "Financial Risk", requiresReason: true, recommendedRole: "AP Manager", assignedRoles: ["AP Manager"], assignmentPolicy: "Default system role" },
      { name: "Unlock invoice", module: "Invoices", riskCategory: "Financial Risk", requiresReason: true, recommendedRole: "AP Manager", assignedRoles: [], assignmentPolicy: "Configurable", note: "No default system role — recommended: AP Manager. Configurable per customer risk posture." },
    ],
  },
  {
    id: "supplier_fraud", label: "Supplier / Fraud Risk", description: "Permissions related to supplier identity, bank details, and portal access.",
    color: "#f59e0b",
    items: [
      { name: "Reveal bank account", module: "Suppliers", riskCategory: "Supplier / Fraud Risk", requiresReason: true, recommendedRole: "MDM Specialist", assignedRoles: ["MDM Specialist"], assignmentPolicy: "Default system role" },
      { name: "Verify bank change", module: "Suppliers", riskCategory: "Supplier / Fraud Risk", requiresReason: true, recommendedRole: "MDM Specialist", assignedRoles: ["MDM Specialist"], assignmentPolicy: "Default system role" },
      { name: "Verify tax ID", module: "Suppliers", riskCategory: "Supplier / Fraud Risk", requiresReason: false, recommendedRole: "MDM Specialist", assignedRoles: ["MDM Specialist"], assignmentPolicy: "Default system role" },
      { name: "Request ERP supplier change", module: "Suppliers", riskCategory: "Supplier / Fraud Risk", requiresReason: true, recommendedRole: "MDM Specialist", assignedRoles: ["MDM Specialist", "AP Manager"], assignmentPolicy: "Default system role" },
      { name: "Deactivate supplier portal access", module: "Suppliers", riskCategory: "Supplier / Fraud Risk", requiresReason: true, recommendedRole: "AP Manager / Admin", assignedRoles: ["AP Manager", "Admin"], assignmentPolicy: "Default system role" },
      { name: "Bulk deactivate portal access", module: "Suppliers", riskCategory: "Supplier / Fraud Risk", requiresReason: true, recommendedRole: "Admin", assignedRoles: [], assignmentPolicy: "Custom role only", note: "No default system role — assign via custom role only." },
    ],
  },
  {
    id: "system", label: "System Risk", description: "Permissions that affect user access, integrations, and AI configuration.",
    color: "#8b5cf6",
    items: [
      { name: "Manage users", module: "Settings", riskCategory: "System Risk", requiresReason: false, recommendedRole: "Admin", assignedRoles: ["Admin"], assignmentPolicy: "Default system role" },
      { name: "Manage roles", module: "Settings", riskCategory: "System Risk", requiresReason: false, recommendedRole: "Admin", assignedRoles: ["Admin"], assignmentPolicy: "Default system role" },
      { name: "Manage groups", module: "Settings", riskCategory: "System Risk", requiresReason: false, recommendedRole: "Admin", assignedRoles: ["Admin"], assignmentPolicy: "Default system role" },
      { name: "Manage security", module: "Settings", riskCategory: "System Risk", requiresReason: false, recommendedRole: "Admin", assignedRoles: ["Admin"], assignmentPolicy: "Default system role" },
      { name: "Manage API keys", module: "ERP Integration", riskCategory: "System Risk", requiresReason: false, recommendedRole: "Admin", assignedRoles: ["Admin"], assignmentPolicy: "Default system role" },
      { name: "Manage SFTP users", module: "ERP Integration", riskCategory: "System Risk", requiresReason: false, recommendedRole: "Admin", assignedRoles: ["Admin"], assignmentPolicy: "Default system role" },
      { name: "Configure ERP connector", module: "ERP Integration", riskCategory: "System Risk", requiresReason: false, recommendedRole: "Admin", assignedRoles: ["Admin"], assignmentPolicy: "Default system role" },
      { name: "Manage sync schedule", module: "ERP Integration", riskCategory: "System Risk", requiresReason: false, recommendedRole: "Admin", assignedRoles: ["Admin"], assignmentPolicy: "Default system role" },
      { name: "Retry failed sync", module: "ERP Integration", riskCategory: "System Risk", requiresReason: false, recommendedRole: "Admin", assignedRoles: ["Admin"], assignmentPolicy: "Default system role" },
      { name: "Manage AI settings", module: "Settings", riskCategory: "System Risk", requiresReason: true, recommendedRole: "Admin", assignedRoles: ["Admin"], assignmentPolicy: "Default system role" },
      { name: "Manage confidence thresholds", module: "Digital Workforce", riskCategory: "System Risk", requiresReason: true, recommendedRole: "Admin", assignedRoles: ["Admin"], assignmentPolicy: "Default system role" },
      { name: "Manage autonomy mode", module: "Digital Workforce", riskCategory: "System Risk", requiresReason: true, recommendedRole: "Admin", assignedRoles: ["Admin"], assignmentPolicy: "Default system role" },
    ],
  },
  {
    id: "audit_data", label: "Audit / Data Risk", description: "Permissions that affect audit integrity, data exports, and rule management.",
    color: "#06b6d4",
    items: [
      { name: "Generate audit packet", module: "Audit & Exports", riskCategory: "Audit / Data Risk", requiresReason: false, recommendedRole: "AP Manager / Admin", assignedRoles: ["AP Manager", "Admin"], assignmentPolicy: "Default system role" },
      { name: "Download audit packet", module: "Audit & Exports", riskCategory: "Audit / Data Risk", requiresReason: false, recommendedRole: "AP Manager / Admin", assignedRoles: ["AP Manager", "Admin"], assignmentPolicy: "Default system role" },
      { name: "Export master data", module: "Audit & Exports", riskCategory: "Audit / Data Risk", requiresReason: false, recommendedRole: "Admin / MDM Specialist", assignedRoles: ["Admin", "MDM Specialist"], assignmentPolicy: "Default system role" },
      { name: "Export settings audit", module: "Audit & Exports", riskCategory: "Audit / Data Risk", requiresReason: false, recommendedRole: "Admin", assignedRoles: ["Admin"], assignmentPolicy: "Default system role" },
      { name: "View field-level changes", module: "Audit & Exports", riskCategory: "Audit / Data Risk", requiresReason: false, recommendedRole: "Admin / AP Manager", assignedRoles: ["Admin", "AP Manager"], assignmentPolicy: "Default system role" },
      { name: "Delete rule", module: "Business Rules", riskCategory: "Audit / Data Risk", requiresReason: true, recommendedRole: "Admin", assignedRoles: ["Admin"], assignmentPolicy: "Default system role" },
      { name: "Delete own attachment before submission", module: "Invoices", riskCategory: "Audit / Data Risk", requiresReason: false, recommendedRole: "AP Specialist", assignedRoles: ["AP Specialist"], assignmentPolicy: "Default system role" },
      { name: "Delete any attachment", module: "Invoices", riskCategory: "Audit / Data Risk", requiresReason: true, recommendedRole: "AP Manager / Admin", assignedRoles: ["AP Manager", "Admin"], assignmentPolicy: "Default system role" },
      { name: "Delete invoice line", module: "Invoices", riskCategory: "Audit / Data Risk", requiresReason: true, recommendedRole: "AP Manager", assignedRoles: ["AP Manager"], assignmentPolicy: "Default system role" },
      { name: "Bulk change status", module: "Invoices", riskCategory: "Audit / Data Risk", requiresReason: true, recommendedRole: "AP Manager", assignedRoles: ["AP Manager"], assignmentPolicy: "Default system role" },
    ],
  },
];

// ─── Segregation of Duties Data ──────────────────────────────────────────────────

type SoDControlType = "System-Enforced" | "Configurable";
type SoDActiveStatus = "Active" | "Enabled" | "Disabled";
type SoDConfigSource = "System" | "Global Settings" | "Approval Routing Rules";

interface SoDControl {
  id: string;
  label: string;
  description: string;
  controlType: SoDControlType;
  status: SoDActiveStatus;
  configSource: SoDConfigSource;
  lastModified: string;
}

const SOD_CONTROLS: SoDControl[] = [
  { id: "sod1", label: "Invoice creator cannot approve the same invoice", description: "Prevents self-approval of invoices a user created or submitted.", controlType: "Configurable", status: "Enabled", configSource: "Global Settings", lastModified: "Jan 15, 2025" },
  { id: "sod2", label: "Last AP processor cannot be final approver", description: "The most recent AP team member to process an invoice cannot be the last approver in the chain.", controlType: "Configurable", status: "Enabled", configSource: "Global Settings", lastModified: "Jan 15, 2025" },
  { id: "sod3", label: "User who verifies bank change cannot approve related invoice/payment", description: "Separates bank verification from financial approval authority.", controlType: "System-Enforced", status: "Active", configSource: "System", lastModified: "—" },
  { id: "sod4", label: "User who requests ERP supplier change cannot verify the same change", description: "Requires a second user to verify any change requested by the originator.", controlType: "System-Enforced", status: "Active", configSource: "System", lastModified: "—" },
  { id: "sod5", label: "Admin does not automatically receive invoice approval authority", description: "Admin role grants system access but not financial approval authority. Approval requires an Approver role or DoA assignment.", controlType: "System-Enforced", status: "Active", configSource: "System", lastModified: "—" },
  { id: "sod6", label: "ERP-owned fields remain read-only in Alevate", description: "Fields owned by the connected ERP cannot be edited directly. MDM Specialists can only request changes via ERP workflow.", controlType: "System-Enforced", status: "Active", configSource: "System", lastModified: "—" },
  { id: "sod7", label: "Immutable audit trail is maintained", description: "All approval, financial, and access-control events are permanently recorded and cannot be deleted or modified.", controlType: "System-Enforced", status: "Active", configSource: "System", lastModified: "—" },
  { id: "sod8", label: "Buyer cannot approve own PO-related invoice unless explicitly allowed", description: "Prevents buyers from approving invoices linked to POs they raised.", controlType: "Configurable", status: "Enabled", configSource: "Global Settings", lastModified: "Mar 2, 2025" },
  { id: "sod9", label: "Approval chain restarts when invoice amount increases beyond threshold", description: "Amount threshold is configured in Global Settings > Approval Governance.", controlType: "Configurable", status: "Enabled", configSource: "Global Settings", lastModified: "Feb 10, 2025" },
  { id: "sod10", label: "Approval chain restarts when supplier, coding, or bank-sensitive fields change", description: "Triggers are configured in Approval Routing Rules. Ensures changes to critical fields re-enter approval workflow.", controlType: "Configurable", status: "Enabled", configSource: "Approval Routing Rules", lastModified: "Feb 10, 2025" },
];

// ─── Helpers ────────────────────────────────────────────────────────────────────

function statusBadge(status: UserStatus) {
  const cfg: Record<UserStatus, { label: string; className: string }> = {
    active: { label: "Active", className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
    inactive: { label: "Inactive", className: "bg-muted text-muted-foreground" },
    invited: { label: "Invited", className: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
    invite_expired: { label: "Invite Expired", className: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" },
    locked: { label: "Locked", className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
    suspended: { label: "Suspended", className: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400" },
  };
  const c = cfg[status];
  return <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${c.className}`}>{c.label}</span>;
}

function inviteStatusBadge(status: InviteStatus) {
  const cfg: Record<InviteStatus, { label: string; className: string }> = {
    sent: { label: "Sent", className: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
    expired: { label: "Expired", className: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" },
    accepted: { label: "Accepted", className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
    cancelled: { label: "Cancelled", className: "bg-muted text-muted-foreground" },
  };
  const c = cfg[status];
  return <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${c.className}`}>{c.label}</span>;
}

function groupTypeBadge(type: GroupType) {
  const cfg: Record<GroupType, { label: string; color: string }> = {
    access: { label: "Access Group", color: "#6366f1" },
    approval: { label: "Approval Group", color: "#FA1468" },
    exception_queue: { label: "Exception Queue", color: "#f59e0b" },
    notification: { label: "Notification Group", color: "#06b6d4" },
    sso_mapped: { label: "SSO-Mapped", color: "#8b5cf6" },
  };
  const c = cfg[type];
  return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium text-white" style={{ backgroundColor: c.color }}>{c.label}</span>;
}

function userInitials(u: AppUser) {
  return `${u.firstName[0]}${u.lastName[0]}`;
}

// ─── Invite User Modal ──────────────────────────────────────────────────────────

function InviteUserModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { toast } = useToast();
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", department: "", jobTitle: "", reportsTo: "", roles: [] as string[], groups: [] as string[] });

  const roleOptions = mockRoles.map(r => r.name);
  const groupOptions = mockGroups.map(g => g.name);

  function handleSend() {
    if (!form.email || !form.firstName || !form.lastName) {
      toast({ title: "Missing required fields", description: "First name, last name, and email are required.", variant: "destructive" });
      return;
    }
    toast({ title: "Invite sent", description: `Invitation sent to ${form.email}` });
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Invite User</DialogTitle>
          <DialogDescription>Send an invitation to a new user. They will receive an email to set up their account.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="inv-first">First Name <span className="text-destructive">*</span></Label>
              <Input id="inv-first" placeholder="First name" value={form.firstName} onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} data-testid="input-invite-first-name" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="inv-last">Last Name <span className="text-destructive">*</span></Label>
              <Input id="inv-last" placeholder="Last name" value={form.lastName} onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} data-testid="input-invite-last-name" />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="inv-email">Email <span className="text-destructive">*</span></Label>
            <Input id="inv-email" type="email" placeholder="user@company.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} data-testid="input-invite-email" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label>Department</Label>
              <Input placeholder="e.g. Finance" value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))} data-testid="input-invite-department" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Job Title</Label>
              <Input placeholder="e.g. AP Analyst" value={form.jobTitle} onChange={e => setForm(f => ({ ...f, jobTitle: e.target.value }))} data-testid="input-invite-job-title" />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Reports To</Label>
            <Input placeholder="Manager name" value={form.reportsTo} onChange={e => setForm(f => ({ ...f, reportsTo: e.target.value }))} data-testid="input-invite-reports-to" />
          </div>
          <Separator />
          <div className="flex flex-col gap-1.5">
            <Label className="flex items-center gap-1.5">Product Access <span className="text-xs text-muted-foreground">(default)</span></Label>
            <div className="flex items-center gap-2 rounded-md border px-3 py-2 bg-muted/40">
              <Checkbox checked disabled id="inv-product" />
              <label htmlFor="inv-product" className="text-sm font-medium">Alevate AP</label>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label>Entity Scope</Label>
              <Select><SelectTrigger data-testid="select-invite-entity"><SelectValue placeholder="Select entities..." /></SelectTrigger><SelectContent><SelectItem value="us100">US-100</SelectItem><SelectItem value="us101">US-101</SelectItem><SelectItem value="eu200">EU-200</SelectItem><SelectItem value="jp500">JP-500</SelectItem></SelectContent></Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>ERP Scope</Label>
              <Select><SelectTrigger data-testid="select-invite-erp"><SelectValue placeholder="Select ERP..." /></SelectTrigger><SelectContent><SelectItem value="sap">SAP S/4HANA</SelectItem><SelectItem value="oracle">Oracle</SelectItem><SelectItem value="netsuite">NetSuite</SelectItem></SelectContent></Select>
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Assign Role(s)</Label>
            <div className="grid grid-cols-2 gap-2 rounded-md border p-3 bg-muted/20">
              {roleOptions.slice(0, 7).map(r => (
                <div key={r} className="flex items-center gap-2">
                  <Checkbox
                    id={`inv-role-${r}`}
                    checked={form.roles.includes(r)}
                    onCheckedChange={(v) => setForm(f => ({ ...f, roles: v ? [...f.roles, r] : f.roles.filter(x => x !== r) }))}
                  />
                  <label htmlFor={`inv-role-${r}`} className="text-sm">{r}</label>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Assign Group(s)</Label>
            <div className="grid grid-cols-2 gap-2 rounded-md border p-3 bg-muted/20">
              {groupOptions.slice(0, 6).map(g => (
                <div key={g} className="flex items-center gap-2">
                  <Checkbox
                    id={`inv-grp-${g}`}
                    checked={form.groups.includes(g)}
                    onCheckedChange={(v) => setForm(f => ({ ...f, groups: v ? [...f.groups, g] : f.groups.filter(x => x !== g) }))}
                  />
                  <label htmlFor={`inv-grp-${g}`} className="text-sm">{g}</label>
                </div>
              ))}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} data-testid="button-invite-cancel">Cancel</Button>
          <Button onClick={handleSend} style={{ backgroundColor: "#FA1468" }} className="text-white" data-testid="button-invite-send">
            <Send className="h-4 w-4 mr-1.5" />
            Send Invite
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── User Profile View ──────────────────────────────────────────────────────────

function UserProfileView({ user, onBack }: { user: AppUser; onBack: () => void }) {
  const auditEvents = [
    { date: user.createdOn, label: `User created by ${user.createdBy}` },
    { date: "1 week after creation", label: `Role "${user.roles[0]}" assigned` },
    { date: "2 weeks after creation", label: `Group "${user.groups[0]}" assigned` },
    { date: "Apr 10, 2026", label: "Entity scope updated (US-101 added)" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-back-user-profile">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <nav className="flex items-center gap-1 text-sm text-muted-foreground">
          <button onClick={onBack} className="hover:text-foreground transition-colors">User Management</button>
          <ChevronRight className="h-4 w-4" />
          <span className="text-foreground font-medium">{user.firstName} {user.lastName}</span>
        </nav>
      </div>

      {/* Profile header */}
      <div className="flex items-center gap-4 p-5 rounded-lg border bg-card">
        <Avatar className="h-16 w-16">
          <AvatarFallback className="text-lg font-semibold" style={{ backgroundColor: "#FA1468", color: "#fff" }}>{user.avatarInitials}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl font-semibold">{user.firstName} {user.lastName}</h2>
            {statusBadge(user.status)}
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">{user.jobTitle} · {user.department}</p>
          <p className="text-sm text-muted-foreground">{user.email}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" data-testid="button-edit-user-profile">
            <Pencil className="h-3.5 w-3.5 mr-1.5" />
            Edit
          </Button>
          <Button variant="outline" size="sm" data-testid="button-deactivate-user-profile">
            <UserX className="h-3.5 w-3.5 mr-1.5" />
            Deactivate
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Basic Details */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Basic Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              ["Full Name", `${user.firstName} ${user.lastName}`],
              ["Email", user.email],
              ["Status", user.status],
              ["Created On", user.createdOn],
              ["Created By", user.createdBy],
              ["Last Login", user.lastLogin],
              ["Authentication", user.authMethod],
              ["MFA Status", user.mfaEnabled ? "Enabled" : "Disabled"],
            ].map(([label, value]) => (
              <div key={label} className="flex items-start justify-between gap-4">
                <span className="text-xs text-muted-foreground w-32 flex-shrink-0">{label}</span>
                <span className="text-sm text-right">{value}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Organisation Details */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Organisation Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              ["Company", user.company],
              ["Location", user.location],
              ["Department", user.department],
              ["Job Title", user.jobTitle],
              ["Reports To", user.reportsTo],
            ].map(([label, value]) => (
              <div key={label} className="flex items-start justify-between gap-4">
                <span className="text-xs text-muted-foreground w-32 flex-shrink-0">{label}</span>
                <span className="text-sm text-right">{value}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Access Scope */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Alevate AP Access Scope</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1.5">Product Access</p>
              <Badge variant="secondary">Alevate AP</Badge>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1.5">Entity Scope</p>
              <div className="flex flex-wrap gap-1">{user.entityScope.map(e => <Badge key={e} variant="outline" className="text-xs">{e}</Badge>)}</div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1.5">ERP Scope</p>
              <div className="flex flex-wrap gap-1">{user.erpScope.map(e => <Badge key={e} variant="outline" className="text-xs">{e}</Badge>)}</div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1.5">Cost Center Scope</p>
              <span className="text-xs text-muted-foreground italic">Not configured</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Roles */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3 gap-2">
          <CardTitle className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Roles & Permissions</CardTitle>
          <Button variant="outline" size="sm" data-testid="button-assign-role"><Plus className="h-3.5 w-3.5 mr-1" />Assign Role</Button>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Role Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Assigned Via</TableHead>
                <TableHead>Assigned On</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {user.roles.map(role => {
                const roleData = mockRoles.find(r => r.name === role.replace("Custom: ", ""));
                return (
                  <TableRow key={role}>
                    <TableCell className="font-medium text-sm">{role.replace("Custom: ", "")}</TableCell>
                    <TableCell>
                      {roleData?.type === "system"
                        ? <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"><Lock className="h-3 w-3" />System</span>
                        : <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400">Custom</span>
                      }
                    </TableCell>
                    <TableCell className="text-sm">Direct</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{user.createdOn}</TableCell>
                    <TableCell><Button variant="ghost" size="sm" className="text-xs text-destructive">Remove</Button></TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Groups */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3 gap-2">
          <CardTitle className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Group Memberships</CardTitle>
          <Button variant="outline" size="sm" data-testid="button-assign-group"><Plus className="h-3.5 w-3.5 mr-1" />Add to Group</Button>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Group Name</TableHead>
                <TableHead>Group Role</TableHead>
                <TableHead>Assigned Via</TableHead>
                <TableHead>Assigned On</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {user.groups.map(group => (
                <TableRow key={group}>
                  <TableCell className="font-medium text-sm">{group}</TableCell>
                  <TableCell className="text-sm">Member</TableCell>
                  <TableCell className="text-sm">Direct</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{user.createdOn}</TableCell>
                  <TableCell><Button variant="ghost" size="sm" className="text-xs text-destructive">Remove</Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Approval Authority */}
      {(() => {
        const hasApproverRole = user.roles.some(r => r === "Approver" || r.includes("Approver"));
        const hasDoa = hasApproverRole && user.groups.some(g => ["Finance Controllers", "Executive Approvers", "Approvers"].includes(g));
        const doaGroup = user.groups.find(g => ["Finance Controllers", "Executive Approvers", "Approvers"].includes(g));
        return (
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Approval Authority</CardTitle>
              <Badge variant="outline" className="text-xs">DoA controlled</Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              {!hasApproverRole ? (
                <div className="flex items-start gap-2 text-sm text-muted-foreground">
                  <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
                  <span>This user does not have the Approver role and cannot approve invoices unless explicitly granted Delegation of Authority via an approval routing rule.</span>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      ["Can Approve Invoices", hasApproverRole ? "Yes" : "No"],
                      ["Permission Source", "Direct Role — Approver"],
                      ["DoA Eligibility", hasDoa ? `Eligible via group: ${doaGroup}` : "No DoA assigned"],
                      ["Entity Scope", user.entityScope.join(", ")],
                      ["Amount Range", hasDoa ? (doaGroup === "Finance Controllers" ? "$10,001 – $50,000" : doaGroup === "Executive Approvers" ? "$50,001 – $500,000" : "Up to $10,000") : "—"],
                      ["Require All", hasDoa ? "Yes" : "—"],
                      ["Active Delegation", "None"],
                    ].map(([label, value]) => (
                      <div key={label} className="flex flex-col gap-0.5">
                        <span className="text-xs text-muted-foreground">{label}</span>
                        <span className="text-sm font-medium">{value}</span>
                      </div>
                    ))}
                  </div>
                  {!hasDoa && (
                    <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 dark:bg-amber-900/10 px-3 py-2">
                      <AlertTriangle className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-amber-700 dark:text-amber-400">
                        User has approval action permission but is not currently included in any DoA tier or approval routing rule.
                      </p>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        );
      })()}

      {/* Audit Timeline */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Audit History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {auditEvents.map((ev, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="flex flex-col items-center">
                  <div className="h-2 w-2 rounded-full mt-1 flex-shrink-0" style={{ backgroundColor: "#FA1468" }} />
                  {i < auditEvents.length - 1 && <div className="w-px flex-1 bg-border mt-1 h-6" />}
                </div>
                <div>
                  <p className="text-sm">{ev.label}</p>
                  <p className="text-xs text-muted-foreground">{ev.date}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── User Management Section ────────────────────────────────────────────────────

function UserManagementSection() {
  const { hasAction } = useRoleImpersonation();
  const [search, setSearch] = useState("");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<AppUser | null>(null);

  const filteredUsers = useMemo(() => {
    if (!search.trim()) return mockUsers;
    const s = search.toLowerCase();
    return mockUsers.filter(u =>
      `${u.firstName} ${u.lastName}`.toLowerCase().includes(s) ||
      u.email.toLowerCase().includes(s) ||
      u.department.toLowerCase().includes(s) ||
      u.roles.some(r => r.toLowerCase().includes(s))
    );
  }, [search]);

  if (selectedUser) {
    return <UserProfileView user={selectedUser} onBack={() => setSelectedUser(null)} />;
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-lg font-semibold">User Management</h2>
          <p className="text-sm text-muted-foreground">Manage users for Alevate AP</p>
        </div>
        {hasAction("settings", "manage-users") && (
          <Button onClick={() => setInviteOpen(true)} style={{ backgroundColor: "#FA1468" }} className="text-white" data-testid="button-invite-user">
            <Plus className="h-4 w-4 mr-1.5" />
            Invite User
          </Button>
        )}
      </div>

      <Tabs defaultValue="users">
        <TabsList data-testid="tabs-user-management">
          <TabsTrigger value="users" data-testid="tab-users">Users</TabsTrigger>
          <TabsTrigger value="invites" data-testid="tab-user-invites">User Invites</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="mt-4 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 max-w-sm" data-testid="input-search-users" />
          </div>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role(s)</TableHead>
                  <TableHead>Group(s)</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Entity Scope</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Login</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map(u => (
                  <TableRow key={u.id} className="cursor-pointer hover-elevate" data-testid={`row-user-${u.id}`} onClick={() => setSelectedUser(u)}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <Avatar className="h-8 w-8 flex-shrink-0">
                          <AvatarFallback className="text-xs font-semibold" style={{ backgroundColor: "#FA1468", color: "#fff" }}>{u.avatarInitials}</AvatarFallback>
                        </Avatar>
                        <div>
                          <button className="text-sm font-medium hover:underline text-left" onClick={() => setSelectedUser(u)} data-testid={`link-user-name-${u.id}`}>
                            {u.firstName} {u.lastName}
                          </button>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {u.roles.slice(0, 2).map(r => (
                          <Badge key={r} variant="secondary" className="text-xs">{r.replace("Custom: ", "")}</Badge>
                        ))}
                        {u.roles.length > 2 && <Badge variant="secondary" className="text-xs">+{u.roles.length - 2}</Badge>}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {u.groups.slice(0, 1).map(g => <Badge key={g} variant="outline" className="text-xs">{g}</Badge>)}
                        {u.groups.length > 1 && <Badge variant="outline" className="text-xs">+{u.groups.length - 1}</Badge>}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{u.department}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {u.entityScope.slice(0, 2).map(e => <span key={e} className="text-xs text-muted-foreground">{e}</span>)}
                        {u.entityScope.length > 2 && <span className="text-xs text-muted-foreground">+{u.entityScope.length - 2}</span>}
                      </div>
                    </TableCell>
                    <TableCell>{statusBadge(u.status)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{u.lastLogin}</TableCell>
                    <TableCell onClick={e => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" data-testid={`button-user-actions-${u.id}`}><MoreVertical className="h-4 w-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setSelectedUser(u)}><Eye className="h-4 w-4 mr-2" />View User</DropdownMenuItem>
                          <DropdownMenuItem><Pencil className="h-4 w-4 mr-2" />Edit User</DropdownMenuItem>
                          <DropdownMenuItem>{u.status === "active" ? <><UserX className="h-4 w-4 mr-2" />Deactivate</> : <><UserCheck className="h-4 w-4 mr-2" />Activate</>}</DropdownMenuItem>
                          {(u.status === "inactive") && <DropdownMenuItem className="text-destructive"><Trash2 className="h-4 w-4 mr-2" />Delete</DropdownMenuItem>}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="flex items-center justify-between text-sm text-muted-foreground px-1">
            <span>Showing {filteredUsers.length} of {mockUsers.length} users</span>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="sm" disabled>Previous</Button>
              <Button variant="outline" size="sm" className="font-semibold" style={{ borderColor: "#FA1468", color: "#FA1468" }}>1</Button>
              <Button variant="outline" size="sm" disabled>Next</Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="invites" className="mt-4">
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Invited On</TableHead>
                  <TableHead>Expires / Expired</TableHead>
                  <TableHead>Invited By</TableHead>
                  <TableHead>Assigned Roles</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockInvites.map(inv => (
                  <TableRow key={inv.id} data-testid={`row-invite-${inv.id}`}>
                    <TableCell className="text-sm font-medium">{inv.email}</TableCell>
                    <TableCell>{inviteStatusBadge(inv.status)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{inv.invitedOn}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{inv.expiredOn || "—"}</TableCell>
                    <TableCell className="text-sm">{inv.invitedBy}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {inv.assignedRoles.map(r => <Badge key={r} variant="secondary" className="text-xs">{r}</Badge>)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {(inv.status === "sent" || inv.status === "expired") && (
                          <Button variant="ghost" size="sm" className="text-xs"><Send className="h-3.5 w-3.5 mr-1" />Resend</Button>
                        )}
                        {inv.status !== "accepted" && (
                          <Button variant="ghost" size="sm" className="text-xs text-destructive"><X className="h-3.5 w-3.5 mr-1" />Cancel</Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>

      <InviteUserModal open={inviteOpen} onClose={() => setInviteOpen(false)} />
    </div>
  );
}

// ─── Role Detail Page (full-page, replaces drawer) ──────────────────────────────

function RoleDetailPage({ role, onBack, onClone }: { role: Role; onBack: () => void; onClone: () => void }) {
  const isSystem = role.type === "system";
  const rolePerms = ROLE_PERMISSIONS[role.name] || {};
  const assignedUsers = mockUsers.filter(u => u.roles.some(r => r === role.name || r === `Custom: ${role.name}`));
  const modulesWithAccess = MODULES.filter(m => (rolePerms[m.id]?.length ?? 0) > 0);
  const sensitiveGranted = modulesWithAccess.flatMap(m =>
    (rolePerms[m.id] || []).filter(a => m.sensitive.includes(a)).map(a => ({ action: a, module: m.label }))
  );
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="space-y-5">
      {/* Breadcrumb + back */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-back-role-detail">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <nav className="flex items-center gap-1 text-sm text-muted-foreground flex-wrap">
          <button onClick={onBack} className="hover:text-foreground transition-colors">Roles & Access Control</button>
          <ChevronRight className="h-4 w-4" />
          <span className="text-foreground font-medium">{role.name}</span>
        </nav>
      </div>

      {/* System role banner */}
      {isSystem && (
        <div className="flex items-start gap-3 rounded-md border border-blue-200 bg-blue-50 dark:bg-blue-900/10 px-4 py-3">
          <Lock className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-blue-700 dark:text-blue-400">
            This is a system role. System roles are read-only. Clone this role to create a custom role.
          </p>
        </div>
      )}

      {/* Header card */}
      <div className="flex items-start gap-4 p-5 rounded-lg border bg-card flex-wrap">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            {isSystem && <Lock className="h-4 w-4 text-muted-foreground flex-shrink-0" />}
            <h2 className="text-xl font-semibold">{role.name}</h2>
            {isSystem
              ? <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">System Role</span>
              : <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400">Custom Role</span>
            }
            {isSystem && <span className="text-xs text-muted-foreground italic">Read-only</span>}
          </div>
          {role.clonedFrom && <p className="text-xs text-muted-foreground mt-1">Cloned from: {role.clonedFrom}</p>}
          <p className="text-sm text-muted-foreground mt-2 max-w-2xl">{role.description}</p>

          <div className="flex flex-wrap gap-4 mt-3">
            {[
              { label: "Users", value: assignedUsers.length || role.usersCount, icon: Users },
              { label: "Modules", value: modulesWithAccess.length, icon: Shield },
              { label: "Sensitive Permissions", value: sensitiveGranted.length, icon: AlertTriangle },
              { label: "Scope", value: SCOPE_LABELS[role.entityScopeBehavior], icon: Globe },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-center gap-1.5">
                <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">{label}:</span>
                <span className="text-xs font-semibold">{value}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={onBack} data-testid="button-back-role-header">
            <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />Back
          </Button>
          <Button variant="outline" size="sm" onClick={onClone} data-testid={`button-clone-role-${role.id}`}>
            <Copy className="h-3.5 w-3.5 mr-1.5" />Clone Role
          </Button>
          {!isSystem && (
            <>
              <Button variant="outline" size="sm" data-testid={`button-edit-role-${role.id}`}>
                <Pencil className="h-3.5 w-3.5 mr-1.5" />Edit Role
              </Button>
              <Button variant="outline" size="sm" className="text-destructive border-destructive/30" data-testid={`button-delete-role-${role.id}`}>
                <Trash2 className="h-3.5 w-3.5 mr-1.5" />Delete Role
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="users">Assigned Users</TabsTrigger>
          <TabsTrigger value="module-access">Module Access</TabsTrigger>
          <TabsTrigger value="action-perms">Action Permissions</TabsTrigger>
          <TabsTrigger value="sensitive">Sensitive Permissions</TabsTrigger>
          <TabsTrigger value="audit">Audit History</TabsTrigger>
        </TabsList>

        {/* Overview tab */}
        <TabsContent value="overview" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Role Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  ["Role Name", role.name],
                  ["Type", isSystem ? "System Role" : "Custom Role"],
                  ["Scope Behavior", SCOPE_LABELS[role.entityScopeBehavior]],
                  ["Users Assigned", String(assignedUsers.length || role.usersCount)],
                  ["Modules with Access", String(modulesWithAccess.length)],
                  ["Sensitive Permissions", String(sensitiveGranted.length)],
                  ...(role.clonedFrom ? [["Cloned From", role.clonedFrom]] : []),
                ].map(([label, value]) => (
                  <div key={label} className="flex items-start justify-between gap-4">
                    <span className="text-xs text-muted-foreground w-40 flex-shrink-0">{label}</span>
                    <span className="text-sm text-right">{value}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Key Permissions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {role.keyPermissions.map(p => <span key={p} className="text-xs bg-muted px-2 py-1 rounded">{p}</span>)}
                </div>
                {sensitiveGranted.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 mb-2 flex items-center gap-1"><AlertTriangle className="h-3 w-3" />Sensitive ({sensitiveGranted.length})</p>
                    <div className="flex flex-wrap gap-1">
                      {sensitiveGranted.slice(0, 6).map(s => (
                        <span key={`${s.module}-${s.action}`} className="text-[10px] bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 px-1.5 py-0.5 rounded">{s.action}</span>
                      ))}
                      {sensitiveGranted.length > 6 && <span className="text-[10px] text-muted-foreground">+{sensitiveGranted.length - 6} more</span>}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
          <div className="rounded-md border bg-muted/20 px-4 py-3">
            <p className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Note: </span>
              Roles grant capability. Financial approval authority is controlled by DoA tiers and approval routing rules — not by this role alone.
            </p>
          </div>
        </TabsContent>

        {/* Assigned Users tab */}
        <TabsContent value="users" className="mt-4">
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Assigned Users</CardTitle>
              {!isSystem && <Button variant="outline" size="sm"><Plus className="h-3.5 w-3.5 mr-1" />Add Users</Button>}
            </CardHeader>
            <CardContent className="p-0">
              {assignedUsers.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-muted-foreground">No users currently assigned to this role.</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Job Title</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {assignedUsers.map(u => (
                      <TableRow key={u.id}>
                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            <Avatar className="h-7 w-7"><AvatarFallback className="text-xs" style={{ backgroundColor: "#FA1468", color: "#fff" }}>{u.avatarInitials}</AvatarFallback></Avatar>
                            <div>
                              <p className="text-sm font-medium">{u.firstName} {u.lastName}</p>
                              <p className="text-xs text-muted-foreground">{u.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{u.jobTitle}</TableCell>
                        <TableCell className="text-sm">{u.department}</TableCell>
                        <TableCell>{statusBadge(u.status)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Module Access tab */}
        <TabsContent value="module-access" className="mt-4 space-y-3">
          {modulesWithAccess.length === 0 ? (
            <p className="text-sm text-muted-foreground">No module access granted to this role.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {MODULES.map(mod => {
                const has = (rolePerms[mod.id]?.length ?? 0) > 0;
                return (
                  <div key={mod.id} className={`flex items-center gap-3 rounded-md border px-3 py-2.5 ${has ? "" : "opacity-40"}`}>
                    <div className={`h-5 w-5 rounded flex items-center justify-center flex-shrink-0 ${has ? "bg-emerald-100 dark:bg-emerald-900/30" : "bg-muted"}`}>
                      {has ? <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" /> : <span className="text-muted-foreground text-xs">—</span>}
                    </div>
                    <span className="text-sm">{mod.label}</span>
                    {has && <span className="ml-auto text-xs text-muted-foreground">{rolePerms[mod.id]?.length} actions</span>}
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* Action Permissions tab */}
        <TabsContent value="action-perms" className="mt-4 space-y-4">
          {modulesWithAccess.map(mod => {
            const actions = rolePerms[mod.id] || [];
            const sensCount = actions.filter(a => mod.sensitive.includes(a)).length;
            return (
              <div key={mod.id} className="rounded-md border p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{mod.label}</span>
                  <div className="flex items-center gap-1.5">
                    {sensCount > 0 && (
                      <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                        <AlertTriangle className="h-2.5 w-2.5" />{sensCount} sensitive
                      </span>
                    )}
                    <span className="text-[10px] text-muted-foreground">{actions.length} of {mod.actions.length} actions</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {actions.map(a => {
                    const isSens = mod.sensitive.includes(a);
                    return (
                      <span key={a} className={`text-[10px] px-1.5 py-0.5 rounded ${isSens ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" : "bg-muted text-muted-foreground"}`}>
                        {a}
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </TabsContent>

        {/* Sensitive Permissions tab */}
        <TabsContent value="sensitive" className="mt-4">
          {sensitiveGranted.length === 0 ? (
            <p className="text-sm text-muted-foreground">No sensitive permissions granted to this role.</p>
          ) : (
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/20">
                      <TableHead className="text-xs">Permission</TableHead>
                      <TableHead className="text-xs">Module</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sensitiveGranted.map(s => (
                      <TableRow key={`${s.module}-${s.action}`}>
                        <TableCell>
                          <div className="flex items-center gap-1.5 text-sm">
                            <AlertTriangle className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />
                            {s.action}
                          </div>
                        </TableCell>
                        <TableCell><Badge variant="outline" className="text-xs">{s.module}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Audit History tab */}
        <TabsContent value="audit" className="mt-4">
          <Card>
            <CardContent className="pt-4">
              <div className="space-y-3">
                {[
                  { date: "Jan 15, 2023", label: "Role created (system default)" },
                  { date: "Mar 2, 2024", label: "Key permissions description updated" },
                  { date: "Nov 10, 2024", label: "Scope behavior reviewed — no change" },
                ].map((ev, i, arr) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="flex flex-col items-center">
                      <div className="h-2 w-2 rounded-full mt-1 flex-shrink-0" style={{ backgroundColor: "#FA1468" }} />
                      {i < arr.length - 1 && <div className="w-px flex-1 bg-border mt-1 h-6" />}
                    </div>
                    <div>
                      <p className="text-sm">{ev.label}</p>
                      <p className="text-xs text-muted-foreground">{ev.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ─── Role Card ───────────────────────────────────────────────────────────────────

const SCOPE_LABELS: Record<ScopeBehavior, string> = {
  global: "Global",
  scoped: "Scoped by user",
  assigned: "Assigned Only",
  own: "Own Only",
  related: "Related Only",
};

function RoleCard({ role, onClone, onSelect }: { role: Role; onClone: () => void; onSelect: () => void }) {
  const isSystem = role.type === "system";
  return (
    <Card
      className="p-4 flex flex-col gap-3 cursor-pointer hover-elevate"
      data-testid={`card-role-${role.id}`}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            {isSystem && <Lock className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />}
            <span className="font-semibold text-sm">{role.name}</span>
            {isSystem
              ? <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">System Role</span>
              : <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400">Custom Role</span>
            }
          </div>
          {role.clonedFrom && <p className="text-xs text-muted-foreground mt-0.5">Cloned from: {role.clonedFrom}</p>}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" onClick={e => e.stopPropagation()} data-testid={`button-role-menu-${role.id}`}><MoreVertical className="h-4 w-4" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={e => { e.stopPropagation(); onSelect(); }}><Eye className="h-4 w-4 mr-2" />View Details</DropdownMenuItem>
            <DropdownMenuItem onClick={e => { e.stopPropagation(); onClone(); }}><Copy className="h-4 w-4 mr-2" />Clone Role</DropdownMenuItem>
            <DropdownMenuItem onClick={e => e.stopPropagation()}><Shield className="h-4 w-4 mr-2" />Compare Permissions</DropdownMenuItem>
            {!isSystem && <DropdownMenuItem onClick={e => e.stopPropagation()}><Pencil className="h-4 w-4 mr-2" />Edit Role</DropdownMenuItem>}
            {!isSystem && <DropdownMenuItem className="text-destructive" onClick={e => e.stopPropagation()}><Trash2 className="h-4 w-4 mr-2" />Delete Role</DropdownMenuItem>}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <p className="text-xs text-muted-foreground">{role.description}</p>
      <div className="flex flex-wrap gap-1">
        {role.keyPermissions.map(p => (
          <span key={p} className="text-[10px] bg-muted px-1.5 py-0.5 rounded">{p}</span>
        ))}
      </div>
      <div className="flex items-center justify-between text-xs text-muted-foreground pt-1 border-t">
        <span className="flex items-center gap-1"><Users className="h-3 w-3" />{role.usersCount} users</span>
        <span className="flex items-center gap-1"><Globe className="h-3 w-3" />{SCOPE_LABELS[role.entityScopeBehavior]}</span>
      </div>
    </Card>
  );
}

// ─── Access Matrix ───────────────────────────────────────────────────────────────

function AccessMatrixSection() {
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set(["invoices"]));
  const [searchPerm, setSearchPerm] = useState("");
  const systemRoles = ["AP Specialist", "AP Manager", "Admin", "Approver", "Buyer", "Requisitioner", "MDM Specialist"];

  function toggleModule(id: string) {
    setExpandedModules(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function hasModuleAccess(rolePerms: Record<string, string[]>, moduleId: string) {
    return (rolePerms[moduleId]?.length ?? 0) > 0;
  }

  function hasActionPermission(rolePerms: Record<string, string[]>, moduleId: string, action: string) {
    return rolePerms[moduleId]?.includes(action) ?? false;
  }

  const filteredModules = useMemo(() => {
    if (!searchPerm.trim()) return MODULES;
    const s = searchPerm.toLowerCase();
    return MODULES
      .map(mod => ({
        ...mod,
        actions: mod.actions.filter(a => a.toLowerCase().includes(s)),
        _forceExpand: mod.label.toLowerCase().includes(s) || mod.actions.some(a => a.toLowerCase().includes(s)),
      }))
      .filter(mod => mod._forceExpand);
  }, [searchPerm]);

  const handleExport = useCallback(() => {
    const rows: (string | boolean)[][] = [];

    // Header row
    rows.push(["Module", "Row Type", "Permission / Action", "Sensitive", ...systemRoles]);

    MODULES.forEach(mod => {
      // Module access row
      const moduleRow: (string | boolean)[] = [
        mod.label,
        "Module Access",
        mod.moduleAccess,
        false,
        ...systemRoles.map(role => hasModuleAccess(ROLE_PERMISSIONS[role] || {}, mod.id)),
      ];
      rows.push(moduleRow);

      // Action permission rows
      mod.actions.forEach(action => {
        const actionRow: (string | boolean)[] = [
          mod.label,
          "Action Permission",
          action,
          mod.sensitive.includes(action),
          ...systemRoles.map(role => hasActionPermission(ROLE_PERMISSIONS[role] || {}, mod.id, action)),
        ];
        rows.push(actionRow);
      });
    });

    const ws = XLSX.utils.aoa_to_sheet(rows);

    // Column widths
    ws["!cols"] = [
      { wch: 22 }, // Module
      { wch: 16 }, // Row Type
      { wch: 40 }, // Permission
      { wch: 10 }, // Sensitive
      ...systemRoles.map(() => ({ wch: 16 })),
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Access Matrix");
    XLSX.writeFile(wb, "Alevate_Access_Matrix.xlsx");
  }, []);

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <p className="text-sm text-muted-foreground max-w-xl">
          Module Access controls which product areas a role can open. Action Permissions control what users can do inside each area.
          System roles are read-only — clone a system role to create a custom role.
        </p>
        <div className="flex items-center gap-3 flex-shrink-0 flex-wrap">
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><Check className="h-3 w-3 text-emerald-500" /> Allowed</span>
            <span className="flex items-center gap-1"><span className="text-muted-foreground/40">·</span> Not allowed</span>
            <span className="flex items-center gap-1"><AlertTriangle className="h-3 w-3 text-amber-500" /> Sensitive</span>
            <span className="flex items-center gap-1"><Lock className="h-3 w-3 text-muted-foreground" /> Read-only</span>
          </div>
          <Button variant="outline" size="sm" onClick={handleExport} data-testid="button-export-access-matrix">
            <Download className="h-4 w-4 mr-1.5" />
            Export XLSX
          </Button>
        </div>
      </div>

      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search permissions..." value={searchPerm} onChange={e => setSearchPerm(e.target.value)} className="pl-9 h-8 text-sm" data-testid="input-search-matrix" />
      </div>

      <div className="rounded-md border bg-muted/20 px-3 py-2 flex items-center gap-2">
        <Lock className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
        <p className="text-xs text-muted-foreground">System role columns are read-only. Clone a system role to create an editable custom role.</p>
      </div>

      <div className="overflow-auto rounded-md border max-h-[60vh]">
        <table className="w-full caption-bottom text-sm border-separate border-spacing-0">
          <thead>
            <tr className="bg-muted/40">
              <th className="h-10 px-4 text-left align-middle font-medium text-muted-foreground w-72 sticky top-0 left-0 bg-muted/40 z-30 border-b border-r">
                Module / Action Permission
              </th>
              {systemRoles.map(r => (
                <th key={r} className="h-10 px-4 text-center align-middle font-medium text-muted-foreground min-w-[110px] whitespace-nowrap sticky top-0 bg-muted/40 z-20 border-b">
                  <span className="text-xs">{r}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredModules.map(mod => {
              const expanded = searchPerm ? true : expandedModules.has(mod.id);
              return (
                <Fragment key={mod.id}>
                  {/* Module Access Row */}
                  <tr className="bg-muted/20 hover:bg-muted/30 border-b">
                    <td className="p-4 align-middle sticky left-0 bg-muted/20 z-10 border-r">
                      <button
                        className="flex items-center gap-2 text-sm font-semibold w-full text-left"
                        onClick={() => !searchPerm && toggleModule(mod.id)}
                      >
                        {!searchPerm && (expanded ? <ChevronDown className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" /> : <ChevronRight className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />)}
                        <span>{mod.label}</span>
                        <span className="text-[10px] font-normal bg-muted px-1.5 py-0.5 rounded text-muted-foreground">Module Access</span>
                      </button>
                    </td>
                    {systemRoles.map(role => {
                      const enabled = hasModuleAccess(ROLE_PERMISSIONS[role] || {}, mod.id);
                      return (
                        <td key={role} className="p-4 align-middle text-center">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="flex justify-center">
                                <div className={`h-5 w-5 rounded flex items-center justify-center ${enabled ? "bg-emerald-100 dark:bg-emerald-900/30" : "bg-muted"}`}>
                                  {enabled ? <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" /> : <span className="text-muted-foreground text-xs">—</span>}
                                </div>
                              </div>
                            </TooltipTrigger>
                            <TooltipContent className="text-xs">{enabled ? `${role}: Module Access granted` : `${role}: No module access`}</TooltipContent>
                          </Tooltip>
                        </td>
                      );
                    })}
                  </tr>
                  {/* Action Permission Rows */}
                  {expanded && mod.actions.map(action => {
                    const isSensitive = mod.sensitive.includes(action);
                    return (
                      <tr key={`action-${mod.id}-${action}`} className="border-b hover:bg-muted/50">
                        <td className="p-4 align-middle sticky left-0 bg-background z-10 pl-8 border-r">
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <span>{action}</span>
                            {isSensitive && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <AlertTriangle className="h-3 w-3 text-amber-500 flex-shrink-0 cursor-help" />
                                </TooltipTrigger>
                                <TooltipContent className="text-xs">Sensitive permission — see Sensitive Permissions tab</TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                        </td>
                        {systemRoles.map(role => {
                          const enabled = hasActionPermission(ROLE_PERMISSIONS[role] || {}, mod.id, action);
                          return (
                            <td key={role} className="p-4 align-middle text-center">
                              <div className="flex justify-center">
                                {enabled
                                  ? <Check className="h-3.5 w-3.5 text-emerald-500" />
                                  : <span className="text-muted-foreground/30 text-sm">·</span>
                                }
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Sensitive Permissions Section ──────────────────────────────────────────────

const ASSIGNMENT_POLICY_COLORS: Record<AssignmentPolicy, string> = {
  "Default system role": "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  "Custom role only": "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
  "Configurable": "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  "Not recommended": "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

function SensitivePermissionsSection() {
  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">
        Sensitive permissions carry elevated risk and require careful assignment. All sensitive permissions are always audit logged.
        Unassigned permissions must be granted via a custom role. Roles grant capability — financial authority comes from DoA tiers in Global Settings.
      </p>
      {SENSITIVE_CATEGORIES.map(cat => (
        <Card key={cat.id} className="overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-3 border-b" style={{ borderLeftColor: cat.color, borderLeftWidth: 3 }}>
            <div>
              <h3 className="font-semibold text-sm">{cat.label}</h3>
              <p className="text-xs text-muted-foreground">{cat.description}</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/20">
                  <TableHead className="text-xs">Permission</TableHead>
                  <TableHead className="text-xs">Module</TableHead>
                  <TableHead className="text-xs">Assigned Roles</TableHead>
                  <TableHead className="text-xs">Assignment Policy</TableHead>
                  <TableHead className="text-xs text-center">Requires Reason</TableHead>
                  <TableHead className="text-xs text-center">Audit Logged</TableHead>
                  <TableHead className="text-xs">Recommended Role</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cat.items.map(perm => (
                  <TableRow key={perm.name}>
                    <TableCell>
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5 text-sm font-medium">
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />
                          {perm.name}
                        </div>
                        {perm.note && (
                          <p className="text-[10px] text-muted-foreground pl-5">{perm.note}</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell><Badge variant="outline" className="text-xs">{perm.module}</Badge></TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {perm.assignedRoles.length > 0
                          ? perm.assignedRoles.map(r => <Badge key={r} variant="secondary" className="text-xs">{r}</Badge>)
                          : (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400 cursor-help">
                                  Custom Role Only
                                </span>
                              </TooltipTrigger>
                              <TooltipContent className="text-xs max-w-xs">
                                This permission is not assigned to any default system role because it carries elevated operational, financial, or audit risk. Clone a system role or create a custom role to assign it.
                              </TooltipContent>
                            </Tooltip>
                          )
                        }
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center text-[10px] px-2 py-0.5 rounded-full font-medium ${ASSIGNMENT_POLICY_COLORS[perm.assignmentPolicy]}`}>
                        {perm.assignmentPolicy}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      {perm.requiresReason
                        ? <Check className="h-4 w-4 text-emerald-500 mx-auto" />
                        : <span className="text-muted-foreground/40 text-xs">—</span>
                      }
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="h-4 w-4 text-emerald-500 mx-auto" />
                    </TableCell>
                    <TableCell>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{perm.recommendedRole}</span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      ))}
    </div>
  );
}

// ─── Segregation of Duties Section ──────────────────────────────────────────────

function SoDSection() {
  return (
    <div className="space-y-5">
      <div className="rounded-md border bg-amber-50 dark:bg-amber-900/10 px-4 py-3 flex gap-3">
        <ShieldAlert className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-amber-800 dark:text-amber-300">Segregation of Duties</p>
          <p className="text-xs text-amber-700/80 dark:text-amber-400/80 mt-0.5">
            System-enforced controls cannot be disabled. Configurable controls can be managed from Global Settings or Approval Routing Rules by authorized administrators. All changes are audit logged.
          </p>
        </div>
      </div>

      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/20">
              <TableHead className="text-xs min-w-[240px]">Control</TableHead>
              <TableHead className="text-xs">Control Type</TableHead>
              <TableHead className="text-xs">Status</TableHead>
              <TableHead className="text-xs">Configuration Source</TableHead>
              <TableHead className="text-xs">Last Modified</TableHead>
              <TableHead className="text-xs">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {SOD_CONTROLS.map(ctrl => {
              const isSystemEnforced = ctrl.controlType === "System-Enforced";
              return (
                <TableRow key={ctrl.id}>
                  <TableCell>
                    <div className="space-y-0.5">
                      <p className="text-sm font-medium">{ctrl.label}</p>
                      <p className="text-xs text-muted-foreground">{ctrl.description}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    {isSystemEnforced ? (
                      <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 font-medium">
                        <Lock className="h-3 w-3" />System-Enforced
                      </span>
                    ) : (
                      <span className="inline-flex items-center text-xs px-2 py-0.5 rounded bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 font-medium">
                        Configurable
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    {ctrl.status === "Active" ? (
                      <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 font-medium">
                        <Check className="h-3 w-3" />Active
                      </span>
                    ) : ctrl.status === "Enabled" ? (
                      <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 font-medium">
                        <Check className="h-3 w-3" />Enabled
                      </span>
                    ) : (
                      <span className="inline-flex items-center text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground font-medium">Disabled</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-muted-foreground">{ctrl.configSource}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-muted-foreground">{ctrl.lastModified}</span>
                  </TableCell>
                  <TableCell>
                    {isSystemEnforced ? (
                      <Button variant="ghost" size="sm" className="text-xs h-7 px-2">
                        <Eye className="h-3.5 w-3.5 mr-1" />View Details
                      </Button>
                    ) : (
                      <Button variant="ghost" size="sm" className="text-xs h-7 px-2" style={{ color: "#FA1468" }}>
                        <Settings className="h-3.5 w-3.5 mr-1" />
                        {ctrl.configSource === "Global Settings" ? "Edit in Global Settings" : "Edit in Routing Rules"}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <Card className="p-4 bg-muted/20">
        <p className="text-xs text-muted-foreground">
          <span className="font-medium text-foreground">Approval authority: </span>
          A user can approve an invoice only if they have the Approve action permission, fall within the invoice's entity/company-code/ERP scope, are selected by an approval routing rule or DoA tier, and no segregation-of-duties control blocks them.
        </p>
      </Card>
    </div>
  );
}

// ─── Roles & Access Control Section ─────────────────────────────────────────────

function RolesPermissionsSection() {
  const { toast } = useToast();
  const { hasAction } = useRoleImpersonation();
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const systemRoles = mockRoles.filter(r => r.type === "system");
  const customRoles = mockRoles.filter(r => r.type === "custom");

  function handleClone(role: Role) {
    toast({ title: "Role cloned", description: `"${role.name}" has been cloned. Edit the new custom role.` });
  }

  if (selectedRole) {
    return (
      <RoleDetailPage
        role={selectedRole}
        onBack={() => setSelectedRole(null)}
        onClone={() => { handleClone(selectedRole); setSelectedRole(null); }}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-lg font-semibold">Roles & Access Control</h2>
          <p className="text-sm text-muted-foreground">Manage system and custom roles, module access, action permissions, and sensitive controls.</p>
        </div>
        {hasAction("settings", "manage-roles") && (
          <Button style={{ backgroundColor: "#FA1468" }} className="text-white" data-testid="button-create-role">
            <Plus className="h-4 w-4 mr-1.5" />
            Create Custom Role
          </Button>
        )}
      </div>

      <div className="rounded-md border bg-muted/20 px-4 py-2.5">
        <p className="text-xs text-muted-foreground">
          Roles grant capability. Financial authority is controlled by DoA tiers and approval routing rules.
        </p>
      </div>

      <Tabs defaultValue="roles">
        <TabsList data-testid="tabs-roles-permissions">
          <TabsTrigger value="roles" data-testid="tab-roles">Roles</TabsTrigger>
          <TabsTrigger value="matrix" data-testid="tab-access-matrix">Access Matrix</TabsTrigger>
          <TabsTrigger value="sensitive" data-testid="tab-sensitive-permissions">Sensitive Permissions</TabsTrigger>
          <TabsTrigger value="sod" data-testid="tab-sod">Segregation of Duties</TabsTrigger>
        </TabsList>

        <TabsContent value="roles" className="mt-4 space-y-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3 flex items-center gap-2">
              <Lock className="h-3.5 w-3.5" />
              System Roles — Read Only
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {systemRoles.map(r => <RoleCard key={r.id} role={r} onClone={() => handleClone(r)} onSelect={() => setSelectedRole(r)} />)}
            </div>
          </div>
          {customRoles.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3 flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5" />
                Custom Roles
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {customRoles.map(r => <RoleCard key={r.id} role={r} onClone={() => handleClone(r)} onSelect={() => setSelectedRole(r)} />)}
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="matrix" className="mt-4">
          <AccessMatrixSection />
        </TabsContent>

        <TabsContent value="sensitive" className="mt-4">
          <SensitivePermissionsSection />
        </TabsContent>

        <TabsContent value="sod" className="mt-4">
          <SoDSection />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ─── Groups Section ─────────────────────────────────────────────────────────────

function GroupDetailModal({ group, onClose }: { group: Group; onClose: () => void }) {
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">{group.name} {groupTypeBadge(group.type)}</DialogTitle>
          <DialogDescription>{group.membersCount} members · {group.status === "active" ? "Active" : "Inactive"}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">Assigned Roles</h4>
            <div className="flex flex-wrap gap-1">
              {group.assignedRoles.length > 0
                ? group.assignedRoles.map(r => <Badge key={r} variant="secondary">{r}</Badge>)
                : <span className="text-sm text-muted-foreground italic">No roles assigned</span>
              }
            </div>
          </div>
          <Separator />
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">Entity Scope</h4>
            <div className="flex flex-wrap gap-1">
              {group.entityScope.map(e => <Badge key={e} variant="outline">{e}</Badge>)}
            </div>
          </div>
          <Separator />
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">Used In</h4>
            <div className="flex flex-wrap gap-1.5">
              {group.usedIn.map(u => (
                <span key={u} className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{u}</span>
              ))}
            </div>
          </div>
          <Separator />
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">Members</h4>
            <div className="space-y-2">
              {mockUsers.filter(u => u.groups.includes(group.name)).map(u => (
                <div key={u.id} className="flex items-center gap-2.5">
                  <Avatar className="h-7 w-7">
                    <AvatarFallback className="text-xs" style={{ backgroundColor: "#FA1468", color: "#fff" }}>{u.avatarInitials}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">{u.firstName} {u.lastName}</p>
                    <p className="text-xs text-muted-foreground">{u.jobTitle}</p>
                  </div>
                </div>
              ))}
              {mockUsers.filter(u => u.groups.includes(group.name)).length === 0 && (
                <p className="text-sm text-muted-foreground italic">No users in this group</p>
              )}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Close</Button>
          <Button style={{ backgroundColor: "#FA1468" }} className="text-white"><Pencil className="h-4 w-4 mr-1.5" />Edit Group</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function GroupsSection() {
  const { hasAction } = useRoleImpersonation();
  const [search, setSearch] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);

  const filtered = useMemo(() => {
    if (!search.trim()) return mockGroups;
    const s = search.toLowerCase();
    return mockGroups.filter(g => g.name.toLowerCase().includes(s) || g.usedIn.some(u => u.toLowerCase().includes(s)));
  }, [search]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-lg font-semibold">Groups</h2>
          <p className="text-sm text-muted-foreground">Manage groups used for routing, escalation, notifications, and SSO mapping</p>
        </div>
        {hasAction("settings", "manage-groups") && (
          <Button style={{ backgroundColor: "#FA1468" }} className="text-white" data-testid="button-create-group">
            <Plus className="h-4 w-4 mr-1.5" />
            Create Group
          </Button>
        )}
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search groups..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 max-w-sm" data-testid="input-search-groups" />
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Group Name</TableHead>
              <TableHead>Group Type</TableHead>
              <TableHead>Members</TableHead>
              <TableHead>Assigned Roles</TableHead>
              <TableHead>Entity Scope</TableHead>
              <TableHead>Used In</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(g => (
              <TableRow key={g.id} data-testid={`row-group-${g.id}`}>
                <TableCell className="font-medium text-sm">{g.name}</TableCell>
                <TableCell>{groupTypeBadge(g.type)}</TableCell>
                <TableCell className="text-sm">{g.membersCount}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {g.assignedRoles.slice(0, 2).map(r => <Badge key={r} variant="secondary" className="text-xs">{r}</Badge>)}
                    {g.assignedRoles.length > 2 && <Badge variant="secondary" className="text-xs">+{g.assignedRoles.length - 2}</Badge>}
                    {g.assignedRoles.length === 0 && <span className="text-xs text-muted-foreground italic">None</span>}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {g.entityScope.slice(0, 2).map(e => <span key={e} className="text-xs text-muted-foreground">{e}</span>)}
                    {g.entityScope.length > 2 && <span className="text-xs text-muted-foreground">+{g.entityScope.length - 2}</span>}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {g.usedIn.slice(0, 2).map(u => <span key={u} className="text-[10px] bg-muted px-1.5 py-0.5 rounded">{u}</span>)}
                    {g.usedIn.length > 2 && <span className="text-[10px] text-muted-foreground">+{g.usedIn.length - 2}</span>}
                  </div>
                </TableCell>
                <TableCell>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${g.status === "active" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-muted text-muted-foreground"}`}>
                    {g.status === "active" ? "Active" : "Inactive"}
                  </span>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" data-testid={`button-group-actions-${g.id}`}><MoreVertical className="h-4 w-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setSelectedGroup(g)}><Eye className="h-4 w-4 mr-2" />View Details</DropdownMenuItem>
                      <DropdownMenuItem><Pencil className="h-4 w-4 mr-2" />Edit Group</DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive"><Trash2 className="h-4 w-4 mr-2" />Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {selectedGroup && <GroupDetailModal group={selectedGroup} onClose={() => setSelectedGroup(null)} />}
    </div>
  );
}

// ─── Placeholder sections ───────────────────────────────────────────────────────

function PlaceholderSection({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <Settings className="h-10 w-10 text-muted-foreground/40 mb-4" />
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground mt-1 max-w-sm">{description}</p>
    </div>
  );
}

// ─── Left Navigation ────────────────────────────────────────────────────────────

type NavSection = "user-management" | "roles-permissions" | "groups" | "tenant" | "subscription" | "support" | "sftp" | "api-keys";

interface NavItem { id: NavSection; label: string; icon: React.ElementType; }
interface NavGroup { label: string; items: NavItem[]; }

const NAV_GROUPS: NavGroup[] = [
  {
    label: "GENERAL SETTINGS",
    items: [
      { id: "tenant", label: "Tenant Settings", icon: Building2 },
      { id: "subscription", label: "Subscription", icon: CreditCard },
      { id: "support", label: "Support Access", icon: LifeBuoy },
    ],
  },
  {
    label: "USER SETTINGS",
    items: [
      { id: "user-management", label: "User Management", icon: Users },
      { id: "roles-permissions", label: "Roles & Permissions", icon: Shield },
      { id: "groups", label: "Groups", icon: Users2 },
    ],
  },
  {
    label: "INTEGRATIONS",
    items: [
      { id: "sftp", label: "SFTP Users", icon: Server },
      { id: "api-keys", label: "API Keys", icon: KeyRound },
    ],
  },
];

// ─── Main Component ─────────────────────────────────────────────────────────────

export default function UsersRoles() {
  const [activeSection, setActiveSection] = useState<NavSection>("user-management");

  function renderContent() {
    switch (activeSection) {
      case "user-management": return <UserManagementSection />;
      case "roles-permissions": return <RolesPermissionsSection />;
      case "groups": return <GroupsSection />;
      case "tenant": return <PlaceholderSection title="Tenant Settings" description="Configure your organisation's name, logo, locale, and timezone." />;
      case "subscription": return <PlaceholderSection title="Subscription" description="View your current plan, usage, and billing details." />;
      case "support": return <PlaceholderSection title="Support Access" description="Manage support team access and open support tickets." />;
      case "sftp": return <PlaceholderSection title="SFTP Users" description="Manage SFTP users for file-based integration with your ERP." />;
      case "api-keys": return <PlaceholderSection title="API Keys" description="Generate and manage API keys for external integrations." />;
    }
  }

  return (
    <div className="space-y-4" data-testid="page-users-roles">
      <SettingsBreadcrumb items={[{ label: "User & Roles" }]} />

      <div className="flex gap-6 min-h-[calc(100vh-12rem)]">
        {/* Left navigation */}
        <aside className="w-52 flex-shrink-0">
          <nav className="space-y-5 sticky top-0">
            {NAV_GROUPS.map(group => (
              <div key={group.label}>
                <p className="text-[10px] font-semibold tracking-widest text-muted-foreground/70 uppercase px-2 mb-1.5">{group.label}</p>
                <div className="space-y-0.5">
                  {group.items.map(item => {
                    const isActive = activeSection === item.id;
                    const isUserSettingsGroup = group.label === "USER SETTINGS";
                    return (
                      <button
                        key={item.id}
                        onClick={() => setActiveSection(item.id)}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors text-left ${
                          isActive
                            ? "font-semibold"
                            : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                        }`}
                        style={isActive ? { backgroundColor: "#FA1468", color: "#fff" } : {}}
                        data-testid={`nav-${item.id}`}
                      >
                        <item.icon className="h-4 w-4 flex-shrink-0" />
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </aside>

        {/* Divider */}
        <div className="w-px bg-border flex-shrink-0" />

        {/* Main content */}
        <main className="flex-1 min-w-0">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
