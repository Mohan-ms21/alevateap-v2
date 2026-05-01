import { useState, useMemo, Fragment } from "react";
import { Link } from "wouter";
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
  ArrowLeft, ShieldCheck, ShieldAlert, Settings, CreditCard, LifeBuoy,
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

interface Role {
  id: string;
  name: string;
  type: RoleType;
  description: string;
  usersCount: number;
  keyPermissions: string[];
  entityScopeBehavior: "global" | "scoped";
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
  { id: "r1", name: "AP Specialist", type: "system", description: "Day-to-day invoice processing, exception handling, and queue work.", usersCount: 3, keyPermissions: ["Invoices: View, Edit Coding", "Exceptions: View, Resolve", "Suppliers: View"], entityScopeBehavior: "scoped" },
  { id: "r2", name: "AP Manager", type: "system", description: "Team oversight, AP configuration, queue management, and escalation handling.", usersCount: 1, keyPermissions: ["Invoices: Full", "Business Rules: Create/Edit", "Exceptions: Force Match"], entityScopeBehavior: "scoped" },
  { id: "r3", name: "Admin", type: "system", description: "System configuration, integrations, and user administration. Does not grant invoice approval authority.", usersCount: 2, keyPermissions: ["Settings: Full", "Users & Roles: Manage", "ERP Integration: Configure"], entityScopeBehavior: "global" },
  { id: "r4", name: "Approver", type: "system", description: "Approve invoices assigned through workflow and delegation of authority.", usersCount: 2, keyPermissions: ["Approvals: Approve/Reject", "Invoices: View Assigned", "Exceptions: View"], entityScopeBehavior: "scoped" },
  { id: "r5", name: "Buyer", type: "system", description: "Resolve PO/procurement-related invoice issues.", usersCount: 1, keyPermissions: ["Purchase Orders: View", "Exceptions: Resolve PO Variance", "Invoices: View Related"], entityScopeBehavior: "scoped" },
  { id: "r6", name: "Requisitioner", type: "system", description: "Create purchase requests and track related invoices and POs.", usersCount: 1, keyPermissions: ["Purchase Orders: View/Create", "Invoices: View Own", "Approvals: View Own"], entityScopeBehavior: "scoped" },
  { id: "r7", name: "MDM Specialist", type: "system", description: "Review supplier master-data issues and support vendor/tax/bank verification workflows.", usersCount: 1, keyPermissions: ["Suppliers: Verify Tax ID, Bank Change", "Master Data: View", "Exceptions: Supplier Exceptions"], entityScopeBehavior: "scoped" },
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

// ─── Permission Matrix Data ─────────────────────────────────────────────────────

const L1_MODULES = [
  {
    id: "invoices", label: "Invoices",
    l2: ["View All", "View Assigned", "Create", "Edit Header", "Edit Coding", "Submit for Approval", "Reopen", "Cancel", "Post to ERP", "Export"],
    sensitive: ["Post to ERP"],
  },
  {
    id: "approvals", label: "Approvals",
    l2: ["View", "Approve", "Reject", "Delegate", "Reassign", "Override Approval"],
    sensitive: ["Override Approval"],
  },
  {
    id: "resolution", label: "Resolution Center",
    l2: ["View", "Resolve Exception", "Force Match", "Place on Hold", "Request Credit", "Assign/Reassign", "Add Notes"],
    sensitive: ["Force Match"],
  },
  {
    id: "suppliers", label: "Suppliers",
    l2: ["View", "Edit Alevate-owned Fields", "Add Alevate Contact", "View Bank Details", "Reveal Bank Account", "Request ERP Change", "Verify Bank Change", "Verify Tax ID", "Export"],
    sensitive: ["Reveal Bank Account", "Verify Bank Change"],
  },
  {
    id: "purchase_orders", label: "Purchase Orders",
    l2: ["View", "View Linked Invoices", "Resolve PO Variance", "Add Notes"],
    sensitive: [],
  },
  {
    id: "master_data", label: "Master Data",
    l2: ["View", "View Sync History", "Request ERP Refresh", "Export"],
    sensitive: [],
  },
  {
    id: "business_rules", label: "Business Rules",
    l2: ["View", "Create", "Edit", "Test / Simulate", "Activate / Deactivate", "Delete", "View Audit History"],
    sensitive: ["Delete"],
  },
  {
    id: "digital_workforce", label: "Digital Workforce",
    l2: ["View Agents", "Configure Agents", "View Agent Decisions", "Override Agent Decision", "Manage Confidence Thresholds"],
    sensitive: ["Override Agent Decision", "Manage Confidence Thresholds"],
  },
  {
    id: "analytics", label: "Analytics",
    l2: ["View", "Export", "Schedule Reports"],
    sensitive: [],
  },
  {
    id: "settings", label: "Settings",
    l2: ["View", "Manage Global Settings", "Manage Users", "Manage Roles", "Manage Groups", "Manage Security", "Manage AI Mode"],
    sensitive: ["Manage AI Mode"],
  },
  {
    id: "erp_integration", label: "ERP Integration",
    l2: ["View", "Configure Connector", "Manage Sync Schedule", "Retry Failed Sync", "View API Logs", "Manage API Keys", "Manage SFTP Users"],
    sensitive: ["Configure Connector", "Manage API Keys"],
  },
];

// Which L2 permissions each system role has per module
const ROLE_PERMISSIONS: Record<string, Record<string, string[]>> = {
  "AP Specialist": {
    invoices: ["View All", "View Assigned", "Edit Header", "Edit Coding", "Submit for Approval"],
    approvals: [],
    resolution: ["View", "Resolve Exception", "Place on Hold", "Request Credit", "Add Notes"],
    suppliers: ["View", "Add Alevate Contact"],
    purchase_orders: ["View"],
    master_data: ["View"],
    business_rules: ["View"],
    digital_workforce: [],
    analytics: [],
    settings: [],
    erp_integration: [],
  },
  "AP Manager": {
    invoices: ["View All", "View Assigned", "Create", "Edit Header", "Edit Coding", "Submit for Approval", "Reopen", "Export"],
    approvals: ["View"],
    resolution: ["View", "Resolve Exception", "Force Match", "Place on Hold", "Request Credit", "Assign/Reassign", "Add Notes"],
    suppliers: ["View", "Edit Alevate-owned Fields", "Add Alevate Contact", "View Bank Details"],
    purchase_orders: ["View", "View Linked Invoices"],
    master_data: ["View"],
    business_rules: ["View", "Create", "Edit", "Test / Simulate", "Activate / Deactivate", "View Audit History"],
    digital_workforce: ["View Agents", "View Agent Decisions"],
    analytics: ["View"],
    settings: ["View"],
    erp_integration: ["View"],
  },
  "Admin": {
    invoices: ["View All"],
    approvals: [],
    resolution: ["View"],
    suppliers: ["View"],
    purchase_orders: ["View"],
    master_data: ["View", "View Sync History", "Request ERP Refresh", "Export"],
    business_rules: ["View", "Create", "Edit", "Test / Simulate", "Activate / Deactivate", "Delete", "View Audit History"],
    digital_workforce: ["View Agents", "Configure Agents", "View Agent Decisions", "Manage Confidence Thresholds"],
    analytics: ["View", "Export", "Schedule Reports"],
    settings: ["View", "Manage Global Settings", "Manage Users", "Manage Roles", "Manage Groups", "Manage Security", "Manage AI Mode"],
    erp_integration: ["View", "Configure Connector", "Manage Sync Schedule", "Retry Failed Sync", "View API Logs", "Manage API Keys", "Manage SFTP Users"],
  },
  "Approver": {
    invoices: ["View Assigned"],
    approvals: ["View", "Approve", "Reject", "Delegate"],
    resolution: ["View"],
    suppliers: ["View"],
    purchase_orders: ["View"],
    master_data: [],
    business_rules: [],
    digital_workforce: [],
    analytics: [],
    settings: [],
    erp_integration: [],
  },
  "Buyer": {
    invoices: ["View Assigned"],
    approvals: [],
    resolution: ["View", "Resolve Exception", "Add Notes"],
    suppliers: ["View"],
    purchase_orders: ["View", "View Linked Invoices", "Resolve PO Variance", "Add Notes"],
    master_data: ["View"],
    business_rules: [],
    digital_workforce: [],
    analytics: [],
    settings: [],
    erp_integration: [],
  },
  "Requisitioner": {
    invoices: ["View Assigned"],
    approvals: ["View"],
    resolution: [],
    suppliers: [],
    purchase_orders: ["View", "View Linked Invoices"],
    master_data: [],
    business_rules: [],
    digital_workforce: [],
    analytics: [],
    settings: [],
    erp_integration: [],
  },
  "MDM Specialist": {
    invoices: [],
    approvals: [],
    resolution: ["View", "Add Notes"],
    suppliers: ["View", "Request ERP Change", "Verify Bank Change", "Verify Tax ID", "Export"],
    purchase_orders: [],
    master_data: ["View", "View Sync History"],
    business_rules: [],
    digital_workforce: [],
    analytics: [],
    settings: [],
    erp_integration: ["View"],
  },
};

const SOD_CONTROLS = [
  { id: "sod1", label: "Invoice creator cannot approve the same invoice", enabled: true },
  { id: "sod2", label: "User who verifies bank changes cannot approve related payment/invoice", enabled: true },
  { id: "sod3", label: "Admin role does not automatically grant invoice approval authority", enabled: true },
  { id: "sod4", label: "AP Specialist cannot approve unless explicitly granted Delegation of Authority", enabled: true },
  { id: "sod5", label: "MDM Specialist cannot both request and verify the same bank/tax change", enabled: true },
  { id: "sod6", label: "Buyer cannot approve their own PO-related invoice unless allowed by policy", enabled: false },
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

  const kpis = [
    { label: "Total Users", value: mockUsers.length, icon: Users, color: "#1F84FF" },
    { label: "Active Users", value: mockUsers.filter(u => u.status === "active").length, icon: UserCheck, color: "#22c55e" },
    { label: "Pending Invites", value: mockInvites.filter(i => i.status === "sent").length, icon: Mail, color: "#f59e0b" },
    { label: "Locked / Suspended", value: mockUsers.filter(u => u.status === "locked" || u.status === "suspended").length, icon: Lock, color: "#ef4444" },
  ];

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
        <Button onClick={() => setInviteOpen(true)} style={{ backgroundColor: "#FA1468" }} className="text-white" data-testid="button-invite-user">
          <Plus className="h-4 w-4 mr-1.5" />
          Invite User
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(k => (
          <Card key={k.label} className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground font-medium">{k.label}</span>
              <k.icon className="h-4 w-4 text-muted-foreground" style={{ color: k.color }} />
            </div>
            <p className="text-2xl font-bold">{k.value}</p>
          </Card>
        ))}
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
                  <TableRow key={u.id} className="cursor-pointer hover-elevate" data-testid={`row-user-${u.id}`}>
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
                    <TableCell>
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

// ─── Role Card ──────────────────────────────────────────────────────────────────

function RoleCard({ role, onClone }: { role: Role; onClone: () => void }) {
  const isSystem = role.type === "system";
  return (
    <Card className="p-4 flex flex-col gap-3" data-testid={`card-role-${role.id}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm">{role.name}</span>
            {isSystem
              ? <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"><Lock className="h-3 w-3" />System Role</span>
              : <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400">Custom Role</span>
            }
          </div>
          {role.clonedFrom && <p className="text-xs text-muted-foreground mt-0.5">Cloned from: {role.clonedFrom}</p>}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem><Eye className="h-4 w-4 mr-2" />View</DropdownMenuItem>
            <DropdownMenuItem onClick={onClone}><Copy className="h-4 w-4 mr-2" />Clone</DropdownMenuItem>
            {!isSystem && <DropdownMenuItem><Pencil className="h-4 w-4 mr-2" />Edit</DropdownMenuItem>}
            {!isSystem && <DropdownMenuItem className="text-destructive"><Trash2 className="h-4 w-4 mr-2" />Delete</DropdownMenuItem>}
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
        <span className="flex items-center gap-1"><Globe className="h-3 w-3" />{role.entityScopeBehavior === "global" ? "Global" : "Scoped by user"}</span>
      </div>
    </Card>
  );
}

// ─── Permission Matrix ──────────────────────────────────────────────────────────

function PermissionMatrixSection() {
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set(["invoices"]));
  const systemRoles = ["AP Specialist", "AP Manager", "Admin", "Approver", "Buyer", "Requisitioner", "MDM Specialist"];

  function toggleModule(id: string) {
    setExpandedModules(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function hasL1(rolePerms: Record<string, string[]>, moduleId: string) {
    return (rolePerms[moduleId]?.length ?? 0) > 0;
  }

  function hasL2(rolePerms: Record<string, string[]>, moduleId: string, permission: string) {
    return rolePerms[moduleId]?.includes(permission) ?? false;
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">L1 = module access · L2 = specific action access. System role permissions are read-only.</p>
      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead className="w-64 sticky left-0 bg-muted/40">Module / Permission</TableHead>
              {systemRoles.map(r => (
                <TableHead key={r} className="text-center text-xs min-w-[120px]">{r}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {L1_MODULES.map(mod => {
              const expanded = expandedModules.has(mod.id);
              return (
                <Fragment key={mod.id}>
                  {/* L1 Row */}
                  <TableRow key={`l1-${mod.id}`} className="bg-muted/20 font-medium">
                    <TableCell className="sticky left-0 bg-muted/20">
                      <button
                        className="flex items-center gap-2 text-sm font-semibold w-full text-left"
                        onClick={() => toggleModule(mod.id)}
                      >
                        {expanded ? <ChevronDown className="h-3.5 w-3.5 flex-shrink-0" /> : <ChevronRight className="h-3.5 w-3.5 flex-shrink-0" />}
                        {mod.label}
                        <span className="text-[10px] font-normal text-muted-foreground ml-1">L1</span>
                      </button>
                    </TableCell>
                    {systemRoles.map(role => {
                      const rolePerms = ROLE_PERMISSIONS[role] || {};
                      const enabled = hasL1(rolePerms, mod.id);
                      return (
                        <TableCell key={role} className="text-center">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="flex justify-center">
                                <div className={`h-5 w-5 rounded flex items-center justify-center ${enabled ? "bg-emerald-100 dark:bg-emerald-900/30" : "bg-muted"}`}>
                                  {enabled ? <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" /> : <span className="text-muted-foreground text-xs">—</span>}
                                </div>
                              </div>
                            </TooltipTrigger>
                            <TooltipContent className="text-xs">{enabled ? `${role} has access to ${mod.label}` : `${role} has no access to ${mod.label}`}</TooltipContent>
                          </Tooltip>
                        </TableCell>
                      );
                    })}
                  </TableRow>
                  {/* L2 Rows */}
                  {expanded && mod.l2.map(perm => {
                    const isSensitive = mod.sensitive.includes(perm);
                    return (
                      <TableRow key={`l2-${mod.id}-${perm}`} className="border-l-2" style={{ borderLeftColor: "#FA1468" }}>
                        <TableCell className="sticky left-0 bg-background pl-8">
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            {perm}
                            {isSensitive && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <AlertTriangle className="h-3 w-3 text-amber-500 flex-shrink-0" />
                                </TooltipTrigger>
                                <TooltipContent className="text-xs">Sensitive permission — requires additional review</TooltipContent>
                              </Tooltip>
                            )}
                            <span className="text-[10px] opacity-60">L2</span>
                          </div>
                        </TableCell>
                        {systemRoles.map(role => {
                          const rolePerms = ROLE_PERMISSIONS[role] || {};
                          const enabled = hasL2(rolePerms, mod.id, perm);
                          return (
                            <TableCell key={role} className="text-center">
                              <div className="flex justify-center">
                                {enabled
                                  ? <Check className="h-3.5 w-3.5 text-emerald-500" />
                                  : <span className="text-muted-foreground/40 text-xs">·</span>
                                }
                              </div>
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    );
                  })}
                </Fragment>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

// ─── Roles & Permissions Section ────────────────────────────────────────────────

function RolesPermissionsSection() {
  const { toast } = useToast();
  const systemRoles = mockRoles.filter(r => r.type === "system");
  const customRoles = mockRoles.filter(r => r.type === "custom");

  const kpis = [
    { label: "Total Roles", value: mockRoles.length, color: "#1F84FF" },
    { label: "System Roles", value: systemRoles.length, color: "#FA1468" },
    { label: "Custom Roles", value: customRoles.length, color: "#8b5cf6" },
    { label: "Users Assigned", value: mockUsers.length, color: "#22c55e" },
  ];

  function handleClone(role: Role) {
    toast({ title: "Role cloned", description: `"${role.name}" has been cloned. Edit the new custom role.` });
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-lg font-semibold">Roles & Permissions</h2>
          <p className="text-sm text-muted-foreground">Manage system and custom roles with L1/L2 permission control</p>
        </div>
        <Button style={{ backgroundColor: "#FA1468" }} className="text-white" data-testid="button-create-role">
          <Plus className="h-4 w-4 mr-1.5" />
          Create Custom Role
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(k => (
          <Card key={k.label} className="p-4">
            <p className="text-xs text-muted-foreground font-medium mb-1">{k.label}</p>
            <p className="text-2xl font-bold" style={{ color: k.color }}>{k.value}</p>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="roles">
        <TabsList data-testid="tabs-roles-permissions">
          <TabsTrigger value="roles" data-testid="tab-roles">Roles</TabsTrigger>
          <TabsTrigger value="matrix" data-testid="tab-permission-matrix">Permission Matrix</TabsTrigger>
        </TabsList>

        <TabsContent value="roles" className="mt-4 space-y-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3 flex items-center gap-2">
              <Lock className="h-3.5 w-3.5" />
              System Roles — Read Only
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {systemRoles.map(r => <RoleCard key={r.id} role={r} onClone={() => handleClone(r)} />)}
            </div>
          </div>
          {customRoles.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3 flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5" />
                Custom Roles
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {customRoles.map(r => <RoleCard key={r.id} role={r} onClone={() => handleClone(r)} />)}
              </div>
            </div>
          )}

          {/* Segregation of Duties */}
          <Card className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <ShieldAlert className="h-5 w-5 text-amber-500" />
              <div>
                <h3 className="font-semibold text-sm">Segregation of Duties Controls</h3>
                <p className="text-xs text-muted-foreground">System-enforced controls to prevent conflicts of interest. These are read-only.</p>
              </div>
            </div>
            <div className="space-y-3">
              {SOD_CONTROLS.map(ctrl => (
                <div key={ctrl.id} className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    {ctrl.enabled
                      ? <div className="h-5 w-5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center flex-shrink-0"><Check className="h-3 w-3 text-emerald-600" /></div>
                      : <div className="h-5 w-5 rounded-full bg-muted flex items-center justify-center flex-shrink-0"><span className="text-muted-foreground text-xs">—</span></div>
                    }
                    <span className="text-sm">{ctrl.label}</span>
                  </div>
                  <Badge variant={ctrl.enabled ? "secondary" : "outline"} className="text-xs flex-shrink-0">
                    {ctrl.enabled ? "Enforced" : "Disabled"}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="matrix" className="mt-4">
          <PermissionMatrixSection />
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
  const [search, setSearch] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);

  const filtered = useMemo(() => {
    if (!search.trim()) return mockGroups;
    const s = search.toLowerCase();
    return mockGroups.filter(g => g.name.toLowerCase().includes(s) || g.usedIn.some(u => u.toLowerCase().includes(s)));
  }, [search]);

  const kpis = [
    { label: "Total Groups", value: mockGroups.length, color: "#1F84FF" },
    { label: "Approval Groups", value: mockGroups.filter(g => g.type === "approval").length, color: "#FA1468" },
    { label: "Exception Queues", value: mockGroups.filter(g => g.type === "exception_queue").length, color: "#f59e0b" },
    { label: "SSO-Mapped", value: mockGroups.filter(g => g.type === "sso_mapped").length, color: "#8b5cf6" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-lg font-semibold">Groups</h2>
          <p className="text-sm text-muted-foreground">Manage groups used for routing, escalation, notifications, and SSO mapping</p>
        </div>
        <Button style={{ backgroundColor: "#FA1468" }} className="text-white" data-testid="button-create-group">
          <Plus className="h-4 w-4 mr-1.5" />
          Create Group
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(k => (
          <Card key={k.label} className="p-4">
            <p className="text-xs text-muted-foreground font-medium mb-1">{k.label}</p>
            <p className="text-2xl font-bold" style={{ color: k.color }}>{k.value}</p>
          </Card>
        ))}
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
