import React, { useState, useLayoutEffect } from "react";
import {
  ChevronDown, ChevronRight, MoreHorizontal, RotateCcw, FastForward,
  Pause, Play, CheckCircle2, Clock, AlertCircle, SkipForward, Eye,
  Users, User, Filter, Activity, GitBranch, ChevronUp, Info, AlertTriangle,
  Check, X, ArrowRight, Shield, RefreshCw, Zap, MessageSquare, Plus,
  PlusCircle, Trash2, GripVertical, FileText, Layers, UserPlus
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AllocationDetail {
  id: string;
  lineRef: string;
  description: string;
  glAccount: string;
  costCenter: string;
  profitCenter: string;
  projectCode: string;
  allocatedAmount: number;
  status: "approved" | "pending" | "waiting" | "rejected" | "skipped";
}

export interface ApprovalAssignment {
  id: string;
  levelId: string;
  approvalGroup?: string;
  approverName: string;
  approverInitials: string;
  approvalBasis: string;
  actingUser?: string;
  scope: string;
  amount: number;
  requirement: "Required" | "Optional";
  status: "approved" | "pending" | "waiting" | "rejected" | "skipped";
  decisionDate?: string;
  comment?: string;
  skippedBy?: string;
  isManuallyAdded: boolean;
  isRuleGenerated: boolean;
  sla?: string;
  allocations?: AllocationDetail[];
}

export interface ApprovalLevel {
  id: string;
  levelNumber: number;
  levelType: "full_document" | "allocation_split";
  splitGroupBy?: string;
  levelStatus: "completed" | "current" | "waiting" | "rejected" | "override";
  assignments: ApprovalAssignment[];
  hasOverride?: boolean;
  isManuallyAdded?: boolean;
  addedBy?: string;
  addedDate?: string;
  addedReason?: string;
  minApprovals?: number;
}

export interface ApprovalActivityEvent {
  id: string;
  timestamp: string;
  category: "decision" | "workflow_change" | "override";
  icon: "check" | "skip" | "restart" | "bypass" | "hold" | "add" | "reject" | "cancel" | "reassign";
  headline: string;
  details: string[];
}

export interface NewApprovalChain {
  id: string;
  scenarioId: string;
  status: "in_progress" | "completed" | "rejected" | "on_hold" | "cancelled";
  currentLevel: number;
  totalLevels: number;
  startedAt: string;
  matchedRule: string;
  restartCount: number;
  onHold: boolean;
  levels: ApprovalLevel[];
  activityLog: ApprovalActivityEvent[];
  bypassedVariant?: NewApprovalChain;
}

// Internal type for skip target
type SkipTarget = { assignment: ApprovalAssignment; level: ApprovalLevel };

// Internal type for add-level approver config row
interface AddLevelApprover {
  id: string;
  approverType: "specific_user" | "user_group" | "dynamic_group_owner" | "";
  approverValue: string;
  required: boolean;
}

// Internal type for add-approver-to-level configuration
interface AddApproverConfig {
  approverType: "specific_user" | "user_group" | "";
  approverValue: string;
  required: boolean;
  reason: string;
}

// Internal type for add-level configuration
interface AddLevelConfig {
  workflowType: "document" | "line_level";
  groupBy: "Cost Center" | "Project Code (WBS)" | "GL Account";
  approvers: AddLevelApprover[];
  minApprovals: number;
}

// ─── Mock Scenarios ────────────────────────────────────────────────────────────

const SCENARIO_001: NewApprovalChain = {
  id: "chain-001",
  scenarioId: "INV-APP-CHAIN-001",
  status: "in_progress",
  currentLevel: 2,
  totalLevels: 4,
  startedAt: "2024-01-15",
  matchedRule: "Multi-level cost centre split — high value",
  restartCount: 0,
  onHold: false,
  levels: [
    {
      id: "lvl-001-1",
      levelNumber: 1,
      levelType: "full_document",
      levelStatus: "completed",
      assignments: [
        {
          id: "asgn-001-1-1",
          levelId: "lvl-001-1",
          approverName: "John Smith",
          approverInitials: "JS",
          approvalBasis: "Specific user",
          scope: "Full document",
          amount: 133050,
          requirement: "Required",
          status: "approved",
          decisionDate: "15 Jan 2024, 15:00",
          comment: "Verified against PO and delivery evidence",
          isManuallyAdded: false,
          isRuleGenerated: true,
        },
      ],
    },
    {
      id: "lvl-001-2",
      levelNumber: 2,
      levelType: "allocation_split",
      splitGroupBy: "Cost Center",
      levelStatus: "current",
      assignments: [
        {
          id: "asgn-001-2-1",
          levelId: "lvl-001-2",
          approvalGroup: "CC-1000",
          approverName: "Michael Chen",
          approverInitials: "MC",
          approvalBasis: "Cost Center owner",
          scope: "2 allocations across 1 line",
          amount: 45000,
          requirement: "Required",
          status: "approved",
          decisionDate: "16 Jan 2024, 17:20",
          comment: "Approved for IT budget",
          isManuallyAdded: false,
          isRuleGenerated: true,
          allocations: [
            { id: "al-1a", lineRef: "Line 1 / Alloc 1", description: "Enterprise software licences – annual", glAccount: "GL-6100", costCenter: "CC-1000", profitCenter: "PC-100", projectCode: "", allocatedAmount: 22000, status: "approved" },
            { id: "al-1b", lineRef: "Line 1 / Alloc 2", description: "Implementation services – onsite", glAccount: "GL-6200", costCenter: "CC-1000", profitCenter: "PC-100", projectCode: "", allocatedAmount: 23000, status: "approved" },
          ],
        },
        {
          id: "asgn-001-2-2",
          levelId: "lvl-001-2",
          approvalGroup: "CC-4000",
          approverName: "Michael Chen",
          approverInitials: "MC",
          approvalBasis: "Cost Center owner",
          scope: "2 allocations across 1 line",
          amount: 38000,
          requirement: "Required",
          status: "pending",
          isManuallyAdded: false,
          isRuleGenerated: true,
          sla: "2h left",
          allocations: [
            { id: "al-2a", lineRef: "Line 2 / Alloc 1", description: "Server hardware – rack unit", glAccount: "GL-6300", costCenter: "CC-4000", profitCenter: "PC-400", projectCode: "PRJ-210", allocatedAmount: 18000, status: "pending" },
            { id: "al-2b", lineRef: "Line 2 / Alloc 2", description: "Network switching stack", glAccount: "GL-6300", costCenter: "CC-4000", profitCenter: "PC-400", projectCode: "PRJ-210", allocatedAmount: 20000, status: "pending" },
          ],
        },
        {
          id: "asgn-001-2-3",
          levelId: "lvl-001-2",
          approvalGroup: "CC-2000",
          approverName: "Lisa Wang",
          approverInitials: "LW",
          approvalBasis: "Cost Center owner",
          scope: "2 allocations across 1 line",
          amount: 25050,
          requirement: "Required",
          status: "rejected",
          decisionDate: "16 Jan 2024, 11:05",
          comment: "Budget exceeded for CC-2000. Requires CFO sign-off.",
          isManuallyAdded: false,
          isRuleGenerated: true,
          allocations: [
            { id: "al-3a", lineRef: "Line 3 / Alloc 1", description: "Consulting services – strategy", glAccount: "GL-6100", costCenter: "CC-2000", profitCenter: "PC-200", projectCode: "", allocatedAmount: 12000, status: "rejected" },
            { id: "al-3b", lineRef: "Line 3 / Alloc 2", description: "Training & enablement", glAccount: "GL-6200", costCenter: "CC-2000", profitCenter: "PC-200", projectCode: "", allocatedAmount: 13050, status: "rejected" },
          ],
        },
        {
          id: "asgn-001-2-4",
          levelId: "lvl-001-2",
          approvalGroup: "Header charges",
          approverName: "Procurement Leads",
          approverInitials: "PL",
          approvalBasis: "Specific User Group",
          scope: "2 header allocations",
          amount: 25000,
          requirement: "Required",
          status: "waiting",
          isManuallyAdded: false,
          isRuleGenerated: true,
          allocations: [
            { id: "al-4a", lineRef: "Header / Alloc 1", description: "Freight & forwarding charges", glAccount: "GL-6400", costCenter: "", profitCenter: "", projectCode: "", allocatedAmount: 10000, status: "waiting" },
            { id: "al-4b", lineRef: "Header / Alloc 2", description: "Insurance & duty", glAccount: "GL-6500", costCenter: "", profitCenter: "", projectCode: "", allocatedAmount: 15000, status: "waiting" },
          ],
        },
      ],
    },
    {
      id: "lvl-001-3",
      levelNumber: 3,
      levelType: "full_document",
      levelStatus: "waiting",
      assignments: [
        {
          id: "asgn-001-3-1",
          levelId: "lvl-001-3",
          approverName: "Michael Chen",
          approverInitials: "MC",
          approvalBasis: "Specific user",
          scope: "Full document",
          amount: 133050,
          requirement: "Required",
          status: "waiting",
          isManuallyAdded: false,
          isRuleGenerated: true,
        },
      ],
    },
    {
      id: "lvl-001-4",
      levelNumber: 4,
      levelType: "full_document",
      levelStatus: "waiting",
      assignments: [
        {
          id: "asgn-001-4-1",
          levelId: "lvl-001-4",
          approverName: "Jennifer Martinez",
          approverInitials: "JM",
          approvalBasis: "Manually added document approver",
          scope: "Full document",
          amount: 133050,
          requirement: "Required",
          status: "waiting",
          isManuallyAdded: true,
          isRuleGenerated: false,
        },
      ],
    },
  ],
  activityLog: [
    { id: "evt-001-1", timestamp: "2024-01-15 14:40", category: "workflow_change", icon: "restart", headline: "Approval chain started", details: ["Rule matched: Multi-level cost centre split — high value", "Invoice total: USD 133,050", "4 levels generated"] },
    { id: "evt-001-2", timestamp: "2024-01-15 15:00", category: "decision", icon: "check", headline: "Level 1 approved — John Smith", details: ["Basis: Specific user", "Scope: Full document", "Amount: USD 133,050", "Comment: Verified against PO and delivery evidence"] },
    { id: "evt-001-3", timestamp: "2024-01-15 15:01", category: "workflow_change", icon: "add", headline: "Level 2 activated — Allocation split by Cost Center", details: ["4 assignments dispatched", "CC-1000 → Michael Chen", "CC-4000 → Michael Chen", "CC-2000 → Lisa Wang", "Header charges → Procurement Leads (group)"] },
    { id: "evt-001-4", timestamp: "2024-01-16 09:30", category: "decision", icon: "check", headline: "Level 2 approved — Michael Chen (CC-1000)", details: ["Basis: Cost Center owner · CC-1000", "Scope: 2 allocations across 1 line", "Amount: USD 45,000", "Comment: Approved for IT budget"] },
    { id: "evt-001-5", timestamp: "2024-01-16 11:05", category: "decision", icon: "reject", headline: "Level 2 rejected — Lisa Wang (CC-2000)", details: ["Basis: Cost Center owner · CC-2000", "Scope: 2 allocations across 1 line", "Amount: USD 25,050", "Comment: Budget exceeded for CC-2000. Requires CFO sign-off."] },
  ],
};

const SCENARIO_001_BYPASSED: NewApprovalChain = {
  ...SCENARIO_001,
  id: "chain-001-bypassed",
  status: "completed",
  currentLevel: 4,
  onHold: false,
  levels: SCENARIO_001.levels.map((lvl) => ({
    ...lvl,
    levelStatus: "completed",
    hasOverride: lvl.levelNumber >= 2,
    assignments: lvl.assignments.map((asgn) => ({
      ...asgn,
      status: (asgn.status === "pending" || asgn.status === "waiting") ? "skipped" : asgn.status,
      decisionDate: asgn.decisionDate ?? "17 Jan 2024, 11:00",
      comment: (asgn.status === "pending" || asgn.status === "waiting") ? "Bypassed by AP Manager" : asgn.comment,
      skippedBy: (asgn.status === "pending" || asgn.status === "waiting") ? "Mohanraja Sivakumar (AP Manager)" : undefined,
      allocations: asgn.allocations?.map((al) => ({
        ...al,
        status: (al.status === "pending" || al.status === "waiting") ? "skipped" : al.status,
      })),
    })),
  })) as ApprovalLevel[],
  activityLog: [
    ...SCENARIO_001.activityLog,
    {
      id: "evt-001-bypass",
      timestamp: "2024-01-17 11:00",
      category: "override",
      icon: "bypass",
      headline: "Remaining approvals bypassed — AP Manager",
      details: ["Affected: 3 pending/waiting assignments", "Total amount affected: USD 88,050", "Reason: Urgent payment required to avoid supplier penalty clause."],
    },
    {
      id: "evt-001-complete",
      timestamp: "2024-01-17 11:01",
      category: "workflow_change",
      icon: "check",
      headline: "Approval chain completed",
      details: ["Status: Completed with override", "Override applied on Levels 2, 3, 4"],
    },
  ],
};
SCENARIO_001.bypassedVariant = SCENARIO_001_BYPASSED;

const SCENARIO_002: NewApprovalChain = {
  id: "chain-002",
  scenarioId: "INV-APP-CHAIN-002",
  status: "completed",
  currentLevel: 4,
  totalLevels: 4,
  startedAt: "2024-01-10",
  matchedRule: "Multi-level cost centre split — high value",
  restartCount: 0,
  onHold: false,
  levels: [
    {
      id: "lvl-002-1", levelNumber: 1, levelType: "full_document", levelStatus: "completed",
      assignments: [
        { id: "asgn-002-1-1", levelId: "lvl-002-1", approverName: "John Smith", approverInitials: "JS", approvalBasis: "Specific user", scope: "Full document", amount: 133050, requirement: "Required", status: "approved", decisionDate: "10 Jan 2024, 10:30", isManuallyAdded: false, isRuleGenerated: true },
      ],
    },
    {
      id: "lvl-002-2", levelNumber: 2, levelType: "allocation_split", splitGroupBy: "Cost Center", levelStatus: "completed", hasOverride: true,
      assignments: [
        { id: "asgn-002-2-1", levelId: "lvl-002-2", approvalGroup: "CC-1000", approverName: "Michael Chen", approverInitials: "MC", approvalBasis: "Cost Center owner", scope: "2 allocations across 1 line", amount: 45000, requirement: "Required", status: "approved", decisionDate: "11 Jan 2024, 08:45", comment: "Approved — CC-1000 budget available.", isManuallyAdded: false, isRuleGenerated: true, allocations: [
          { id: "al2-1a", lineRef: "Line 1 / Alloc 1", description: "Enterprise software licences", glAccount: "GL-6100", costCenter: "CC-1000", profitCenter: "PC-100", projectCode: "", allocatedAmount: 22000, status: "approved" },
          { id: "al2-1b", lineRef: "Line 1 / Alloc 2", description: "Implementation services", glAccount: "GL-6200", costCenter: "CC-1000", profitCenter: "PC-100", projectCode: "", allocatedAmount: 23000, status: "approved" },
        ] },
        { id: "asgn-002-2-2", levelId: "lvl-002-2", approvalGroup: "CC-4000", approverName: "Michael Chen", approverInitials: "MC", approvalBasis: "Cost Center owner", scope: "2 allocations across 1 line", amount: 38000, requirement: "Required", status: "skipped", decisionDate: "12 Jan 2024, 11:00", comment: "Bypassed by AP Manager", isManuallyAdded: false, isRuleGenerated: true, allocations: [
          { id: "al2-2a", lineRef: "Line 2 / Alloc 1", description: "Server hardware", glAccount: "GL-6300", costCenter: "CC-4000", profitCenter: "PC-400", projectCode: "PRJ-210", allocatedAmount: 18000, status: "skipped" },
          { id: "al2-2b", lineRef: "Line 2 / Alloc 2", description: "Network switching stack", glAccount: "GL-6300", costCenter: "CC-4000", profitCenter: "PC-400", projectCode: "PRJ-210", allocatedAmount: 20000, status: "skipped" },
        ] },
        { id: "asgn-002-2-3", levelId: "lvl-002-2", approvalGroup: "CC-2000", approverName: "Lisa Wang", approverInitials: "LW", approvalBasis: "Cost Center owner", scope: "2 allocations across 1 line", amount: 25050, requirement: "Required", status: "skipped", decisionDate: "12 Jan 2024, 11:00", comment: "Bypassed by AP Manager", isManuallyAdded: false, isRuleGenerated: true, allocations: [
          { id: "al2-3a", lineRef: "Line 3 / Alloc 1", description: "Consulting services", glAccount: "GL-6100", costCenter: "CC-2000", profitCenter: "PC-200", projectCode: "", allocatedAmount: 12000, status: "skipped" },
          { id: "al2-3b", lineRef: "Line 3 / Alloc 2", description: "Training & enablement", glAccount: "GL-6200", costCenter: "CC-2000", profitCenter: "PC-200", projectCode: "", allocatedAmount: 13050, status: "skipped" },
        ] },
        { id: "asgn-002-2-4", levelId: "lvl-002-2", approvalGroup: "Header charges", approverName: "Procurement Leads", approverInitials: "PL", approvalBasis: "Specific User Group", scope: "2 header allocations", amount: 25000, requirement: "Required", status: "skipped", decisionDate: "12 Jan 2024, 11:00", comment: "Bypassed by AP Manager", skippedBy: "Maria Garcia (AP Manager)", isManuallyAdded: false, isRuleGenerated: true, allocations: [
          { id: "al2-4a", lineRef: "Header / Alloc 1", description: "Freight & forwarding charges", glAccount: "GL-6400", costCenter: "", profitCenter: "", projectCode: "", allocatedAmount: 10000, status: "skipped" },
          { id: "al2-4b", lineRef: "Header / Alloc 2", description: "Insurance & duty", glAccount: "GL-6500", costCenter: "", profitCenter: "", projectCode: "", allocatedAmount: 15000, status: "skipped" },
        ] },
      ],
    },
    {
      id: "lvl-002-3", levelNumber: 3, levelType: "full_document", levelStatus: "completed",
      assignments: [
        { id: "asgn-002-3-1", levelId: "lvl-002-3", approverName: "Michael Chen", approverInitials: "MC", approvalBasis: "Specific user", scope: "Full document", amount: 133050, requirement: "Required", status: "approved", decisionDate: "13 Jan 2024, 14:00", isManuallyAdded: false, isRuleGenerated: true },
      ],
    },
    {
      id: "lvl-002-4", levelNumber: 4, levelType: "full_document", levelStatus: "completed",
      assignments: [
        { id: "asgn-002-4-1", levelId: "lvl-002-4", approverName: "Jennifer Martinez", approverInitials: "JM", approvalBasis: "Manually added document approver", scope: "Full document", amount: 133050, requirement: "Required", status: "approved", decisionDate: "14 Jan 2024, 09:15", isManuallyAdded: true, isRuleGenerated: false },
      ],
    },
  ],
  activityLog: [
    { id: "evt-002-1", timestamp: "2024-01-10 09:00", category: "workflow_change", icon: "restart", headline: "Approval chain started", details: ["Rule matched: Multi-level cost centre split — high value", "Invoice total: USD 133,050", "4 levels generated"] },
    { id: "evt-002-2", timestamp: "2024-01-10 10:30", category: "decision", icon: "check", headline: "Level 1 approved — John Smith", details: ["Basis: Specific user", "Scope: Full document", "Amount: USD 133,050"] },
    { id: "evt-002-3", timestamp: "2024-01-11 08:45", category: "decision", icon: "check", headline: "Level 2 approved — Michael Chen (CC-1000)", details: ["Basis: Cost Center owner · CC-1000", "Scope: 2 allocations across 1 line", "Amount: USD 45,000", "Comment: Approved — CC-1000 budget available."] },
    { id: "evt-002-4", timestamp: "2024-01-12 11:00", category: "override", icon: "bypass", headline: "Remaining Level 2 assignments bypassed — AP Manager", details: ["Affected assignments: CC-4000, CC-2000, Header charges", "Total bypassed amount: USD 88,050", "Reason: Urgent payment required to avoid supplier penalty clause."] },
    { id: "evt-002-5", timestamp: "2024-01-12 11:01", category: "override", icon: "bypass", headline: "Override applied — Levels 2, 3, 4 marked for audit", details: ["Exception generated", "Audit reference: OVR-2024-0042"] },
    { id: "evt-002-6", timestamp: "2024-01-13 14:00", category: "decision", icon: "check", headline: "Level 3 approved — Michael Chen", details: ["Basis: Specific user", "Scope: Full document", "Amount: USD 133,050"] },
    { id: "evt-002-7", timestamp: "2024-01-14 09:15", category: "decision", icon: "check", headline: "Level 4 approved — Jennifer Martinez", details: ["Basis: Manually added document approver", "Scope: Full document", "Amount: USD 133,050"] },
    { id: "evt-002-8", timestamp: "2024-01-14 09:16", category: "workflow_change", icon: "check", headline: "Approval chain completed", details: ["Status: Completed with override", "Override applied on Level 2"] },
  ],
};

const SCENARIO_003: NewApprovalChain = {
  id: "chain-003",
  scenarioId: "INV-APP-CHAIN-003",
  status: "in_progress",
  currentLevel: 1,
  totalLevels: 2,
  startedAt: "2024-01-18",
  matchedRule: "Standard dual-approval — below threshold",
  restartCount: 0,
  onHold: false,
  levels: [
    {
      id: "lvl-003-1", levelNumber: 1, levelType: "full_document", levelStatus: "current",
      assignments: [
        { id: "asgn-003-1-1", levelId: "lvl-003-1", approverName: "Sarah Connor", approverInitials: "SC", approvalBasis: "Specific user", scope: "Full document", amount: 28000, requirement: "Required", status: "approved", decisionDate: "18 Jan 2024, 09:30", comment: "Spot-checked — OK.", isManuallyAdded: false, isRuleGenerated: true },
        { id: "asgn-003-1-2", levelId: "lvl-003-1", approverName: "John Smith", approverInitials: "JS", approvalBasis: "Specific user", scope: "Full document", amount: 28000, requirement: "Optional", status: "pending", isManuallyAdded: false, isRuleGenerated: true, sla: "6h left" },
      ],
    },
    {
      id: "lvl-003-2", levelNumber: 2, levelType: "full_document", levelStatus: "waiting",
      assignments: [
        { id: "asgn-003-2-1", levelId: "lvl-003-2", approverName: "Jennifer Martinez", approverInitials: "JM", approvalBasis: "Specific user", scope: "Full document", amount: 28000, requirement: "Required", status: "waiting", isManuallyAdded: false, isRuleGenerated: true },
      ],
    },
  ],
  activityLog: [
    { id: "evt-003-1", timestamp: "2024-01-18 08:00", category: "workflow_change", icon: "restart", headline: "Approval chain started", details: ["Rule matched: Standard dual-approval — below threshold", "Invoice total: USD 28,000", "2 levels generated"] },
    { id: "evt-003-2", timestamp: "2024-01-18 09:30", category: "decision", icon: "check", headline: "Level 1 approved — Sarah Connor", details: ["Basis: Specific user", "Scope: Full document", "Amount: USD 28,000", "Comment: Spot-checked — OK."] },
  ],
};

const SCENARIOS: Record<string, NewApprovalChain> = {
  "INV-APP-CHAIN-001": SCENARIO_001,
  "INV-APP-CHAIN-002": SCENARIO_002,
  "INV-APP-CHAIN-003": SCENARIO_003,
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtAmount(n: number) {
  return `USD ${n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function statusBadge(status: ApprovalAssignment["status"]) {
  switch (status) {
    case "approved": return <Badge className="bg-green-600 text-white text-[10px] px-1.5 py-0.5">Approved</Badge>;
    case "pending":  return <Badge variant="outline" className="text-[10px] px-1.5 py-0.5 border-primary text-primary">Pending</Badge>;
    case "waiting":  return <Badge variant="outline" className="text-[10px] px-1.5 py-0.5 text-muted-foreground">Waiting</Badge>;
    case "rejected": return <Badge variant="destructive" className="text-[10px] px-1.5 py-0.5">Rejected</Badge>;
    case "skipped":  return <Badge variant="secondary" className="text-[10px] px-1.5 py-0.5">Skipped</Badge>;
  }
}

function levelStatusBadge(status: ApprovalLevel["levelStatus"]) {
  switch (status) {
    case "completed": return <Badge className="bg-green-600 text-white text-[10px]">Completed</Badge>;
    case "current":   return <Badge className="bg-primary text-primary-foreground text-[10px]">In Progress</Badge>;
    case "waiting":   return <Badge variant="outline" className="text-[10px] text-muted-foreground">Waiting</Badge>;
    case "rejected":  return <Badge variant="destructive" className="text-[10px]">Rejected</Badge>;
    case "override":  return <Badge className="bg-green-600 text-white text-[10px]">Completed</Badge>;
  }
}

function levelBorderClass(status: ApprovalLevel["levelStatus"]) {
  switch (status) {
    case "completed": return "border-l-4 border-l-green-500";
    case "current":   return "border-l-4 border-l-primary";
    case "waiting":   return "border-l-4 border-l-gray-300 dark:border-l-gray-600";
    case "rejected":  return "border-l-4 border-l-destructive";
    case "override":  return "border-l-4 border-l-green-500";
  }
}

function activityIcon(icon: ApprovalActivityEvent["icon"]) {
  const cls = "h-3.5 w-3.5";
  switch (icon) {
    case "check":    return <Check className={cls} />;
    case "skip":     return <SkipForward className={cls} />;
    case "restart":  return <RefreshCw className={cls} />;
    case "bypass":   return <Zap className={cls} />;
    case "hold":     return <Pause className={cls} />;
    case "add":      return <GitBranch className={cls} />;
    case "reject":   return <X className={cls} />;
    case "cancel":   return <X className={cls} />;
    case "reassign": return <ArrowRight className={cls} />;
  }
}

function activityIconColor(category: ApprovalActivityEvent["category"]) {
  switch (category) {
    case "decision":        return "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400";
    case "workflow_change": return "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400";
    case "override":        return "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400";
  }
}

function chainStatusBadge(status: NewApprovalChain["status"]) {
  switch (status) {
    case "in_progress": return <Badge variant="outline" className="border-primary text-primary">In Progress</Badge>;
    case "completed":   return <Badge className="bg-green-600 text-white">Completed</Badge>;
    case "rejected":    return <Badge variant="destructive">Rejected</Badge>;
    case "on_hold":     return <Badge variant="secondary">On Hold</Badge>;
    case "cancelled":   return <Badge variant="secondary" className="text-muted-foreground">Cancelled</Badge>;
  }
}

// ─── Allocation Detail Table ───────────────────────────────────────────────────

function AllocationDetailTable({ allocations }: { allocations: AllocationDetail[] }) {
  return (
    <div className="mx-4 mb-3 rounded-md border border-border/60 bg-muted/30 overflow-hidden">
      <table className="w-full text-[11px]">
        <thead>
          <tr className="border-b border-border/60 bg-muted/50">
            <th className="text-left px-3 py-1.5 font-medium text-muted-foreground">Line / Alloc</th>
            <th className="text-left px-3 py-1.5 font-medium text-muted-foreground">Description</th>
            <th className="text-left px-2 py-1.5 font-medium text-muted-foreground hidden md:table-cell">GL Account</th>
            <th className="text-left px-2 py-1.5 font-medium text-muted-foreground hidden lg:table-cell">Cost Center</th>
            <th className="text-left px-2 py-1.5 font-medium text-muted-foreground hidden lg:table-cell">Profit Center</th>
            <th className="text-left px-2 py-1.5 font-medium text-muted-foreground hidden xl:table-cell">Project Code</th>
            <th className="text-right px-3 py-1.5 font-medium text-muted-foreground">Allocated amount</th>
            <th className="text-left px-2 py-1.5 font-medium text-muted-foreground">Status</th>
          </tr>
        </thead>
        <tbody>
          {allocations.map((al) => (
            <tr key={al.id} className="border-b last:border-b-0 border-border/40 hover:bg-muted/40">
              <td className="px-3 py-1.5 font-mono">{al.lineRef}</td>
              <td className="px-3 py-1.5 text-muted-foreground">{al.description}</td>
              <td className="px-2 py-1.5 text-muted-foreground hidden md:table-cell">{al.glAccount || "—"}</td>
              <td className="px-2 py-1.5 text-muted-foreground hidden lg:table-cell">{al.costCenter || "—"}</td>
              <td className="px-2 py-1.5 text-muted-foreground hidden lg:table-cell">{al.profitCenter || "—"}</td>
              <td className="px-2 py-1.5 text-muted-foreground hidden xl:table-cell">{al.projectCode || "—"}</td>
              <td className="px-3 py-1.5 text-right font-medium">{fmtAmount(al.allocatedAmount)}</td>
              <td className="px-2 py-1.5">{statusBadge(al.status)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Assignment Actions Menu ───────────────────────────────────────────────────

function AssignmentActionsMenu({
  assignment,
  onSkip,
  onViewDecision,
  onRemove,
  onReassign,
}: {
  assignment: ApprovalAssignment;
  onSkip: (a: ApprovalAssignment) => void;
  onViewDecision: (a: ApprovalAssignment) => void;
  onRemove: (a: ApprovalAssignment) => void;
  onReassign: (a: ApprovalAssignment) => void;
}) {
  const { toast } = useToast();
  const isPending  = assignment.status === "pending";
  const isWaiting  = assignment.status === "waiting";
  const isTerminal = assignment.status === "approved" || assignment.status === "rejected" || assignment.status === "skipped";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0">
          <MoreHorizontal className="h-3.5 w-3.5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        {isPending && (
          <>
            <DropdownMenuItem onClick={() => toast({ title: "Reminder sent", description: `${assignment.approverName} has been notified.` })}>
              <MessageSquare className="h-3.5 w-3.5 mr-2" />Send reminder
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onReassign(assignment)}>
              <ArrowRight className="h-3.5 w-3.5 mr-2" />Reassign
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onSkip(assignment)}>
              <SkipForward className="h-3.5 w-3.5 mr-2" />Skip approver
            </DropdownMenuItem>
          </>
        )}
        {isWaiting && (
          <>
            <DropdownMenuItem onClick={() => onReassign(assignment)}>
              <ArrowRight className="h-3.5 w-3.5 mr-2" />Reassign
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onSkip(assignment)}>
              <SkipForward className="h-3.5 w-3.5 mr-2" />Skip approver
            </DropdownMenuItem>
          </>
        )}
        {isTerminal && (
          <DropdownMenuItem onClick={() => onViewDecision(assignment)}>
            <Eye className="h-3.5 w-3.5 mr-2" />View details
          </DropdownMenuItem>
        )}
        {assignment.isManuallyAdded && (
          <>
            {(isPending || isWaiting || isTerminal) && <DropdownMenuSeparator />}
            <DropdownMenuItem className="text-destructive" onClick={() => onRemove(assignment)}>
              <X className="h-3.5 w-3.5 mr-2" />Remove
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// ─── Unified Assignment Table ─────────────────────────────────────────────────
// Covers both full_document and allocation_split levels with identical columns:
// Scope | Approver | Approval basis | Amount | Requirement | Status | Decision | Actions

function AssignmentTable({
  level,
  onSkip,
  onViewDecision,
  onRemove,
  onReassign,
}: {
  level: ApprovalLevel;
  onSkip: (a: ApprovalAssignment) => void;
  onViewDecision: (a: ApprovalAssignment) => void;
  onRemove: (a: ApprovalAssignment) => void;
  onReassign: (a: ApprovalAssignment) => void;
}) {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const isSplit = level.levelType === "allocation_split";

  const toggleRow = (id: string) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-border/60 bg-muted/20">
            <th className="text-left px-3 py-2 font-medium text-muted-foreground whitespace-nowrap">Scope</th>
            <th className="text-left px-3 py-2 font-medium text-muted-foreground whitespace-nowrap">Approver</th>
            <th className="text-left px-3 py-2 font-medium text-muted-foreground whitespace-nowrap hidden sm:table-cell">Approval basis</th>
            <th className="text-right px-3 py-2 font-medium text-muted-foreground whitespace-nowrap">Amount</th>
            <th className="text-left px-3 py-2 font-medium text-muted-foreground whitespace-nowrap hidden lg:table-cell">Requirement</th>
            <th className="text-left px-3 py-2 font-medium text-muted-foreground whitespace-nowrap">Status</th>
            <th className="text-left px-3 py-2 font-medium text-muted-foreground whitespace-nowrap hidden md:table-cell">Date</th>
            <th className="px-2 py-2 w-10"></th>
          </tr>
        </thead>
        <tbody>
          {level.assignments.map((asgn) => {
            const assignmentLabel = isSplit ? (asgn.approvalGroup ?? "—") : "Full document";
            const hasAllocations  = isSplit && asgn.allocations && asgn.allocations.length > 0;
            const isExpanded      = expandedRows.has(asgn.id);

            return (
              <React.Fragment key={asgn.id}>
                <tr className="border-b last:border-b-0 border-border/40 hover:bg-muted/30">
                  {/* Scope — shows assignment group or "Full document", with expand chevron for split rows */}
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-1.5">
                      {hasAllocations ? (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5 shrink-0 text-muted-foreground hover:text-foreground"
                          onClick={() => toggleRow(asgn.id)}
                        >
                          {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                        </Button>
                      ) : (
                        <span className="w-5 shrink-0" />
                      )}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`font-medium ${isSplit ? "font-mono" : ""}`}>{assignmentLabel}</span>
                        {asgn.isManuallyAdded && (
                          <Badge variant="outline" className="text-[9px] px-1 py-0 border-blue-300 text-blue-600 dark:border-blue-700 dark:text-blue-400 shrink-0">
                            Manually added
                          </Badge>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Approver */}
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-1.5">
                      <Avatar className="h-6 w-6 shrink-0">
                        <AvatarFallback className="text-[10px]">{asgn.approverInitials}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{asgn.approverName}</p>
                        {asgn.actingUser && <p className="text-[10px] text-muted-foreground">Approved by: {asgn.actingUser}</p>}
                        {asgn.sla && (
                          <p className="text-[10px] text-amber-600 flex items-center gap-0.5">
                            <Clock className="h-2.5 w-2.5" />{asgn.sla}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Approval basis */}
                  <td className="px-3 py-2 text-muted-foreground hidden sm:table-cell whitespace-nowrap">{asgn.approvalBasis}</td>

                  {/* Amount */}
                  <td className="px-3 py-2 text-right font-medium whitespace-nowrap">{fmtAmount(asgn.amount)}</td>

                  {/* Requirement */}
                  <td className="px-3 py-2 hidden lg:table-cell whitespace-nowrap">
                    {asgn.requirement === "Required"
                      ? <span className="text-foreground">Required</span>
                      : <span className="text-muted-foreground">Optional</span>}
                  </td>

                  {/* Status */}
                  <td className="px-3 py-2">{statusBadge(asgn.status)}</td>

                  {/* Decision */}
                  <td className="px-3 py-2 text-muted-foreground hidden md:table-cell whitespace-nowrap">{asgn.decisionDate ?? "—"}</td>

                  {/* Actions — inline trash for manually-added + context menu */}
                  <td className="px-2 py-2">
                    <div className="flex items-center gap-0.5">
                      {asgn.isManuallyAdded && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 shrink-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => onRemove(asgn)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      <AssignmentActionsMenu
                        assignment={asgn}
                        onSkip={onSkip}
                        onViewDecision={onViewDecision}
                        onRemove={onRemove}
                        onReassign={onReassign}
                      />
                    </div>
                  </td>
                </tr>

                {/* Expandable allocation detail */}
                {isExpanded && hasAllocations && asgn.allocations && (
                  <tr className="border-b border-border/40 bg-muted/10">
                    <td colSpan={8} className="py-1">
                      <AllocationDetailTable allocations={asgn.allocations} />
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ─── Skip Approver Dialog ─────────────────────────────────────────────────────

function SkipApproverDialog({
  target,
  onClose,
  onConfirm,
}: {
  target: SkipTarget;
  onClose: () => void;
  onConfirm: (target: SkipTarget, reason: string) => void;
}) {
  const [open, setOpen] = useState(true);
  const handleClose = () => { document.body.style.pointerEvents = ''; setOpen(false); setTimeout(onClose, 200); };
  const [reason, setReason] = useState("");
  const isRequired = target.assignment.requirement === "Required";
  const assignmentLabel = target.assignment.approvalGroup ?? "Full document";

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose(); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <SkipForward className="h-4 w-4" />Skip approver
          </DialogTitle>
          <DialogDescription>
            Skip this approval assignment. This action is audited and cannot be undone.
          </DialogDescription>
        </DialogHeader>

        {target && (
          <div className="space-y-3 py-1">
            {isRequired && (
              <div className="rounded-md border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 px-3 py-2 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
                <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                <span>This approver is required. Skipping this assignment will apply an approval override.</span>
              </div>
            )}

            <div className="rounded-md bg-muted/50 border border-border/60 px-3 py-2.5 space-y-1.5 text-xs">
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                <div>
                  <p className="text-muted-foreground">Approver</p>
                  <p className="font-medium">{target.assignment.approverName}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Assignment</p>
                  <p className="font-medium font-mono">{assignmentLabel}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Approval basis</p>
                  <p className="font-medium">{target.assignment.approvalBasis}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Level</p>
                  <p className="font-medium">Level {target.level.levelNumber}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Scope</p>
                  <p className="font-medium">{target.assignment.scope}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Amount</p>
                  <p className="font-medium">{fmtAmount(target.assignment.amount)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Requirement</p>
                  <p className={`font-medium ${isRequired ? "text-destructive" : ""}`}>{target.assignment.requirement}</p>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Reason <span className="text-destructive">*</span></Label>
              <Textarea
                placeholder="Explain why this approval is being skipped…"
                className="min-h-[80px] resize-none text-sm"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>Cancel</Button>
          <Button
            disabled={!reason.trim()}
            onClick={() => {
              if (target) onConfirm(target, reason);
              handleClose();
              setReason("");
            }}
          >
            Skip approver
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Reassign Dialog ──────────────────────────────────────────────────────────

function ReassignDialog({
  assignment,
  onClose,
  onConfirm,
}: {
  assignment: ApprovalAssignment;
  onClose: () => void;
  onConfirm: (assignment: ApprovalAssignment, newApprover: string, reason: string) => void;
}) {
  const [open, setOpen] = useState(true);
  const handleClose = () => { document.body.style.pointerEvents = ''; setOpen(false); setTimeout(onClose, 200); };
  const [newApprover, setNewApprover] = useState("");
  const [reason, setReason] = useState("");

  const reset = () => { setNewApprover(""); setReason(""); };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose(); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ArrowRight className="h-4 w-4" />Reassign approval
          </DialogTitle>
          <DialogDescription>
            Reassign this approval assignment to a different approver.
          </DialogDescription>
        </DialogHeader>

        {assignment && (
          <div className="space-y-3 py-1">
            <div className="rounded-md bg-muted/50 border border-border/60 px-3 py-2 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Current approver</span>
                <span className="font-medium">{assignment.approverName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Assignment</span>
                <span className="font-medium font-mono">{assignment.approvalGroup ?? "Full document"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-medium">{fmtAmount(assignment.amount)}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">New approver</Label>
              <Select value={newApprover} onValueChange={setNewApprover}>
                <SelectTrigger><SelectValue placeholder="Select a user…" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Emily Davis">Emily Davis — Controller</SelectItem>
                  <SelectItem value="James Wilson">James Wilson — CFO</SelectItem>
                  <SelectItem value="Sarah Miller">Sarah Miller — VP Finance</SelectItem>
                  <SelectItem value="Olivia Grant">Olivia Grant — Finance Manager</SelectItem>
                  <SelectItem value="Robert Kim">Robert Kim — AP Lead</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Reason <span className="text-destructive">*</span></Label>
              <Textarea
                placeholder="Explain why this assignment is being reassigned…"
                className="min-h-[72px] resize-none text-sm"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>Cancel</Button>
          <Button
            disabled={!newApprover || !reason.trim()}
            onClick={() => {
              if (assignment) onConfirm(assignment, newApprover, reason);
              handleClose();
              reset();
            }}
          >
            Reassign
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Decision Details Dialog ──────────────────────────────────────────────────

function DecisionDetailsDialog({ assignment, onClose }: { assignment: ApprovalAssignment; onClose: () => void }) {
  const [open, setOpen] = useState(true);
  const handleClose = () => { document.body.style.pointerEvents = ''; setOpen(false); setTimeout(onClose, 200); };
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose(); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Eye className="h-4 w-4" />Decision details</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-2 text-sm">
          <div className="grid grid-cols-2 gap-2">
            <div><p className="text-xs text-muted-foreground">Actioned by</p><p className="font-medium">{assignment.approverName}</p></div>
            <div><p className="text-xs text-muted-foreground">Decision</p><div>{statusBadge(assignment.status)}</div></div>
            <div><p className="text-xs text-muted-foreground">Scope</p><p className="font-mono font-medium">{assignment.approvalGroup ?? "Full document"}</p></div>
            <div><p className="text-xs text-muted-foreground">Decision date</p><p>{assignment.decisionDate ?? "—"}</p></div>
            <div><p className="text-xs text-muted-foreground">Approval basis</p><p>{assignment.approvalBasis}</p></div>
            <div><p className="text-xs text-muted-foreground">Amount</p><p className="font-medium">{fmtAmount(assignment.amount)}</p></div>
            <div><p className="text-xs text-muted-foreground">Requirement</p><p>{assignment.requirement}</p></div>
            {assignment.status === "skipped" && assignment.skippedBy && (
              <div className="col-span-2"><p className="text-xs text-muted-foreground">Skipped by</p><p>{assignment.skippedBy}</p></div>
            )}
          </div>
          {assignment.comment && (
            <div className="rounded-md bg-muted/50 px-3 py-2 text-xs">
              <p className="text-muted-foreground mb-1">Comment</p>
              <p className="italic">"{assignment.comment}"</p>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Add Level Dialog ─────────────────────────────────────────────────────────

// Approver type options differ by workflow type
const APPROVER_TYPE_OPTIONS_DOCUMENT = [
  { value: "specific_user", label: "Specific User" },
  { value: "user_group",    label: "Specific User Group" },
] as const;

const APPROVER_TYPE_OPTIONS_LINE_LEVEL = [
  { value: "specific_user",       label: "Specific User" },
  { value: "user_group",          label: "Specific User Group" },
  { value: "dynamic_group_owner", label: "Dynamic: Group Owner" },
] as const;

const APPROVER_USER_OPTIONS = [
  "Emily Davis", "James Wilson", "Sarah Miller", "Olivia Grant",
  "Robert Kim", "Jennifer Martinez", "Michael Chen",
];
const APPROVER_GROUP_OPTIONS = ["Finance Controllers", "Procurement Leads", "AP Managers", "CFO Office"];

function AddLevelDialog({
  afterLevel,
  chain,
  onClose,
  onConfirm,
}: {
  afterLevel: ApprovalLevel;
  chain: NewApprovalChain;
  onClose: () => void;
  onConfirm: (afterLevel: ApprovalLevel, config: AddLevelConfig, reason: string) => void;
}) {
  const [open, setOpen] = useState(true);
  const handleClose = () => { document.body.style.pointerEvents = ''; setOpen(false); setTimeout(onClose, 200); };
  const [config, setConfig] = useState<AddLevelConfig>({
    workflowType: "document",
    groupBy: "Cost Center",
    approvers: [{ id: "ap-1", approverType: "", approverValue: "", required: false }],
    minApprovals: 1,
  });
  const [reason, setReason] = useState("");

  const reset = () => {
    setConfig({ workflowType: "document", groupBy: "Cost Center", approvers: [{ id: "ap-1", approverType: "", approverValue: "", required: false }], minApprovals: 1 });
    setReason("");
  };

  const insertAtNum = afterLevel.levelNumber + 1;

  const addApproverRow = () => {
    setConfig((c) => ({ ...c, approvers: [...c.approvers, { id: `ap-${Date.now()}`, approverType: "", approverValue: "", required: false }] }));
  };

  const removeApproverRow = (id: string) => {
    setConfig((c) => ({ ...c, approvers: c.approvers.filter((a) => a.id !== id) }));
  };

  const updateApprover = (id: string, field: keyof AddLevelApprover, value: string | boolean) => {
    setConfig((c) => ({
      ...c,
      approvers: c.approvers.map((a) => {
        if (a.id !== id) return a;
        const updated = { ...a, [field]: value };
        if (field === "approverType") {
          updated.approverValue = value === "dynamic_group_owner"
            ? `Based on ${c.groupBy} owner`
            : "";
        }
        return updated;
      }),
    }));
  };

  const canProceed = config.approvers.some((a) => a.approverType && a.approverValue);
  const canConfirm = canProceed && reason.trim().length > 0;

  function getDynamicOwnerLabel(groupBy: AddLevelConfig["groupBy"]) {
    return `Based on ${groupBy} owner`;
  }

  function getApproverValueOptions(type: AddLevelApprover["approverType"]) {
    if (type === "user_group") return APPROVER_GROUP_OPTIONS;
    if (type === "dynamic_group_owner") return [getDynamicOwnerLabel(config.groupBy)];
    return APPROVER_USER_OPTIONS;
  }

  const workflowTypeLabel = config.workflowType === "document" ? "Document approval" : "Line-level approval";
  const configuredApprovers = config.approvers.filter((a) => a.approverType && a.approverValue);

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose(); }}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <PlusCircle className="h-4 w-4" />
            Add approval level after Level {afterLevel.levelNumber}
          </DialogTitle>
          <DialogDescription>
            Define the new level and its approvers. The new level will be inserted as Level {insertAtNum} and existing later levels will shift forward.
          </DialogDescription>
        </DialogHeader>

          <div className="space-y-5 py-2">
            {/* Workflow Type */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Workflow Type</Label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: "document" as const, label: "Document approval", description: "Approvers review the full invoice through one or more sequential approval levels.", icon: <FileText className="h-4 w-4" /> },
                  { value: "line_level" as const, label: "Line-level approval", description: "Lines are split by coding (Cost Center, GL Account, etc.) and each group routes to its owner.", icon: <Layers className="h-4 w-4" /> },
                ].map(({ value, label, description, icon }) => (
                  <button
                    key={value}
                    onClick={() => setConfig((c) => ({
                      ...c,
                      workflowType: value,
                      // Reset any dynamic_group_owner rows when switching to document-only mode
                      approvers: value === "document"
                        ? c.approvers.map((a) => a.approverType === "dynamic_group_owner" ? { ...a, approverType: "" as const, approverValue: "" } : a)
                        : c.approvers,
                    }))}
                    className={`flex flex-col items-start gap-1.5 p-3 rounded-lg border text-left transition-colors ${
                      config.workflowType === value
                        ? "border-primary bg-primary/5"
                        : "border-border hover:bg-muted/50"
                    }`}
                  >
                    <div className={`flex items-center gap-1.5 font-medium text-sm ${config.workflowType === value ? "text-primary" : ""}`}>
                      {icon}{label}
                    </div>
                    <p className="text-[11px] text-muted-foreground">{description}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Line-level grouping */}
            {config.workflowType === "line_level" && (
              <div className="space-y-1.5">
                <Label className="text-sm">Group allocations by</Label>
                <Select value={config.groupBy} onValueChange={(v) => setConfig((c) => ({ ...c, groupBy: v as AddLevelConfig["groupBy"] }))}>
                  <SelectTrigger className="w-64">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cost Center">Cost Center</SelectItem>
                    <SelectItem value="Project Code (WBS)">Project Code (WBS)</SelectItem>
                    <SelectItem value="GL Account">GL Account</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Approvers config */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm font-medium">Approvers</Label>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {config.workflowType === "document"
                      ? "Approvers within this Level receive the approval request in parallel. The next Level starts after this Level is completed."
                      : "Configure approvers for each allocation group within this Level."}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {config.approvers.map((ap, idx) => (
                  <div key={ap.id} className="grid grid-cols-[1fr_1fr_auto_auto] gap-2 items-start p-2.5 rounded-md border border-border/60 bg-muted/20">
                    <div className="space-y-1">
                      <Label className="text-[10px] text-muted-foreground">Approver Type</Label>
                      <Select
                        value={ap.approverType}
                        onValueChange={(v) => updateApprover(ap.id, "approverType", v)}
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue placeholder="Select type…" />
                        </SelectTrigger>
                        <SelectContent>
                          {(config.workflowType === "line_level"
                            ? APPROVER_TYPE_OPTIONS_LINE_LEVEL
                            : APPROVER_TYPE_OPTIONS_DOCUMENT
                          ).map((o) => (
                            <SelectItem key={o.value} value={o.value} className="text-xs">{o.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] text-muted-foreground">Select Approver</Label>
                      {ap.approverType === "dynamic_group_owner" ? (
                        <div className="h-8 flex items-center px-3 rounded-md border border-border/60 bg-muted/40 text-xs text-muted-foreground">
                          {ap.approverValue || `Based on ${config.groupBy} owner`}
                        </div>
                      ) : (
                        <Select
                          value={ap.approverValue}
                          onValueChange={(v) => updateApprover(ap.id, "approverValue", v)}
                          disabled={!ap.approverType}
                        >
                          <SelectTrigger className="h-8 text-xs">
                            <SelectValue placeholder="Select…" />
                          </SelectTrigger>
                          <SelectContent>
                            {getApproverValueOptions(ap.approverType).map((o) => (
                              <SelectItem key={o} value={o} className="text-xs">{o}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                    <div className="space-y-1 pt-0.5">
                      <Label className="text-[10px] text-muted-foreground">Required</Label>
                      <div className="flex items-center h-8">
                        <Checkbox
                          checked={ap.required}
                          onCheckedChange={(c) => updateApprover(ap.id, "required", !!c)}
                        />
                      </div>
                    </div>
                    <div className="space-y-1 pt-0.5">
                      <Label className="text-[10px] text-transparent select-none">Del</Label>
                      <div className="flex items-center h-8">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          disabled={config.approvers.length === 1}
                          onClick={() => removeApproverRow(ap.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <Button variant="ghost" size="sm" className="text-xs gap-1.5" onClick={addApproverRow}>
                <Plus className="h-3.5 w-3.5" />Add approver
              </Button>
            </div>

            {/* Minimum approvals */}
            <div className="flex items-center gap-3">
              <Label className="text-sm text-muted-foreground shrink-0">Minimum approvals required</Label>
              <Input
                type="number"
                min={1}
                max={config.approvers.length}
                value={config.minApprovals}
                onChange={(e) => setConfig((c) => ({ ...c, minApprovals: Math.max(1, Math.min(parseInt(e.target.value) || 1, c.approvers.length)) }))}
                className="w-20 h-8 text-sm"
              />
              <span className="text-xs text-muted-foreground">of {config.approvers.length} approver{config.approvers.length !== 1 ? "s" : ""}</span>
            </div>

            {/* Reason */}
            <div className="space-y-1.5">
              <Label className="text-sm">Why is this approval level being added? <span className="text-destructive">*</span></Label>
              <Textarea
                placeholder="Explain why this additional approval level is required…"
                className="min-h-[80px] resize-none text-sm"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
          </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={handleClose}>Cancel</Button>
          <Button
            disabled={!canConfirm}
            onClick={() => {
              onConfirm(afterLevel, config, reason);
              handleClose();
            }}
          >
            Add level
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Add Approver to Level Dialog ────────────────────────────────────────────

function getApproverDisplayName(value: string, _type: AddApproverConfig["approverType"]): string {
  return value;
}

function getApproverInitials(name: string): string {
  return name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
}

function AddApproverToLevelDialog({
  level,
  onClose,
  onConfirm,
}: {
  level: ApprovalLevel;
  onClose: () => void;
  onConfirm: (level: ApprovalLevel, config: AddApproverConfig) => void;
}) {
  const [open, setOpen] = useState(true);
  const handleClose = () => { document.body.style.pointerEvents = ''; setOpen(false); setTimeout(onClose, 200); };
  const [config, setConfig] = useState<AddApproverConfig>({
    approverType: "",
    approverValue: "",
    required: false,
    reason: "",
  });

  const reset = () => setConfig({
    approverType: "",
    approverValue: "",
    required: false,
    reason: "",
  });

  const totalAmount = level.assignments[0]?.amount ?? 133050;

  // Duplicate detection: approver already exists anywhere in this level
  const displayName = config.approverValue
    ? getApproverDisplayName(config.approverValue, config.approverType)
    : "";

  const isDuplicate = !!displayName && level.assignments.some(
    (a) => a.approverName === displayName
  );

  function getValueOptions(type: AddApproverConfig["approverType"]) {
    if (type === "user_group") return APPROVER_GROUP_OPTIONS;
    return APPROVER_USER_OPTIONS;
  }

  const canSubmit =
    !!config.approverType &&
    !!config.approverValue &&
    config.reason.trim().length > 0 &&
    !isDuplicate;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose(); }}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-4 w-4" />
            Add approver to Level {level.levelNumber}
          </DialogTitle>
          <DialogDescription>
            The new approver will work in parallel with existing approvers in this level.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-1">
          {/* Approver row — inline grid matching Approval Routing layout */}
          <div className="rounded-md border border-border/60 bg-muted/20 p-2.5">
            <div className="grid grid-cols-[1fr_1fr_auto_auto] gap-2 items-end">
              <div className="space-y-1">
                <Label className="text-[10px] text-muted-foreground">Approver Type</Label>
                <Select
                  value={config.approverType}
                  onValueChange={(v) => setConfig((c) => ({ ...c, approverType: v as AddApproverConfig["approverType"], approverValue: "" }))}
                >
                  <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Select type…" /></SelectTrigger>
                  <SelectContent>
                    {APPROVER_TYPE_OPTIONS_DOCUMENT.map((o) => (
                      <SelectItem key={o.value} value={o.value} className="text-xs">{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-[10px] text-muted-foreground">Select Approver</Label>
                <Select
                  value={config.approverValue}
                  onValueChange={(v) => setConfig((c) => ({ ...c, approverValue: v }))}
                  disabled={!config.approverType}
                >
                  <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Select…" /></SelectTrigger>
                  <SelectContent>
                    {getValueOptions(config.approverType).map((o) => (
                      <SelectItem key={o} value={o} className="text-xs">{o}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1 flex flex-col items-center">
                <Label className="text-[10px] text-muted-foreground">Required</Label>
                <div className="flex items-center h-8">
                  <Checkbox
                    id="add-approver-required"
                    checked={config.required}
                    onCheckedChange={(c) => setConfig((prev) => ({ ...prev, required: !!c }))}
                  />
                </div>
              </div>
              <div className="flex items-end pb-1.5">
                <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive opacity-30 cursor-not-allowed" disabled>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
            {/* Duplicate warning */}
            {isDuplicate && (
              <p className="text-xs text-destructive flex items-center gap-1 mt-1.5">
                <AlertCircle className="h-3 w-3 shrink-0" />
                Cannot add an exact duplicate assignment. Choose a different approver or scope.
              </p>
            )}
          </div>

          {/* Required info message */}
          {config.required ? (
            <p className="text-xs text-muted-foreground flex items-start gap-1.5">
              <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              This approver must approve before the level can complete, regardless of the minimum approval count. Minimum approvals required will increase to {(level.minApprovals ?? 1) + 1}.
            </p>
          ) : (
            <p className="text-xs text-muted-foreground flex items-start gap-1.5">
              <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              Minimum approvals required remains {level.minApprovals ?? 1}.
            </p>
          )}

          {/* Reason */}
          <div className="space-y-1.5">
            <Label className="text-sm">Why is this approver being added? <span className="text-destructive">*</span></Label>
            <Textarea
              placeholder="Explain why this approver is being added to the level…"
              className="min-h-[72px] resize-none text-sm"
              value={config.reason}
              onChange={(e) => setConfig((c) => ({ ...c, reason: e.target.value }))}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>Cancel</Button>
          <Button
            disabled={!canSubmit}
            onClick={() => { onConfirm(level, config); handleClose(); }}
          >
            Add approver
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Approval Level Card ──────────────────────────────────────────────────────

function ApprovalLevelCard({
  level,
  defaultExpanded,
  onSkip,
  onViewDecision,
  onRemove,
  onReassign,
  onAddLevel,
  onAddApprover,
  onRemoveLevel,
  nextLevelStatus,
}: {
  level: ApprovalLevel;
  defaultExpanded: boolean;
  onSkip: (a: ApprovalAssignment) => void;
  onViewDecision: (a: ApprovalAssignment) => void;
  onRemove: (a: ApprovalAssignment) => void;
  onReassign: (a: ApprovalAssignment) => void;
  onAddLevel: (afterLevel: ApprovalLevel) => void;
  onAddApprover: (level: ApprovalLevel) => void;
  onRemoveLevel: (level: ApprovalLevel) => void;
  nextLevelStatus?: ApprovalLevel["levelStatus"];
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const addLevelDisabled = level.levelStatus === "completed" && nextLevelStatus === "completed";

  const totalAssignments     = level.assignments.length;
  const completedAssignments = level.assignments.filter((a) => a.status === "approved" || a.status === "skipped").length;
  const typeLabel = level.levelType === "full_document" ? "Full document" : "Allocation split";
  const basisLabel = level.splitGroupBy ? ` by ${level.splitGroupBy}` : "";

  const numberBg =
    level.levelStatus === "completed" ? "bg-green-600 text-white" :
    level.levelStatus === "current"   ? "bg-primary text-primary-foreground" :
    level.levelStatus === "override"  ? "bg-green-600 text-white" :
    level.levelStatus === "rejected"  ? "bg-destructive text-destructive-foreground" :
    "bg-muted text-muted-foreground";

  return (
    <div className={`rounded-lg border bg-card ${levelBorderClass(level.levelStatus)}`}>
      {/* Card Header */}
      <div className="flex items-center gap-1 pr-3">
        <button
          className="flex-1 flex items-center gap-3 px-4 py-3 text-left hover:bg-muted/30 transition-colors rounded-tl-lg rounded-bl-lg"
          onClick={() => setExpanded((e) => !e)}
        >
          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${numberBg}`}>
            {level.levelNumber}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-medium text-sm">Level {level.levelNumber}</span>
              <span className="text-xs text-muted-foreground">{typeLabel}{basisLabel}</span>
              {level.isManuallyAdded && (
                <Badge variant="outline" className="text-[10px] border-blue-300 text-blue-600 dark:border-blue-700 dark:text-blue-400">
                  Manually added
                </Badge>
              )}
              {level.hasOverride && (
                <Badge className="bg-amber-100 text-amber-700 border border-amber-300 dark:bg-amber-900/30 dark:text-amber-400 text-[10px]">
                  <Zap className="h-2.5 w-2.5 mr-0.5" />Override
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              {levelStatusBadge(level.levelStatus)}
              <span className="text-[11px] text-muted-foreground">{completedAssignments} of {totalAssignments} assignments completed</span>
              {level.isManuallyAdded && level.addedBy && (
                <span className="text-[11px] text-muted-foreground">· Added by {level.addedBy}</span>
              )}
            </div>
          </div>
          {expanded ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" /> : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />}
        </button>

        {/* Header action buttons */}
        <div className="flex items-center gap-0.5 shrink-0">
          {/* Add approver button — eligible for current/waiting only */}
          <TooltipProvider delayDuration={200}>
            <Tooltip>
              <TooltipTrigger asChild>
                <span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground gap-1"
                    disabled={level.levelStatus !== "current" && level.levelStatus !== "waiting"}
                    onClick={(e) => { e.stopPropagation(); onAddApprover(level); }}
                  >
                    <UserPlus className="h-3.5 w-3.5" />Add approver
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs">
                {level.levelStatus === "current" || level.levelStatus === "waiting"
                  ? "Add another parallel approver to this level"
                  : "Approvers cannot be added to a completed level"}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          {/* Add level button */}
          <TooltipProvider delayDuration={200}>
            <Tooltip>
              <TooltipTrigger asChild>
                <span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground gap-1"
                    disabled={addLevelDisabled}
                    onClick={(e) => { e.stopPropagation(); onAddLevel(level); }}
                  >
                    <Plus className="h-3.5 w-3.5" />Add level
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs">
                {addLevelDisabled
                  ? "A new level cannot be inserted between two completed levels"
                  : `Insert a new approval level after Level ${level.levelNumber}`}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          {/* Remove level — only for manually-added levels */}
          {level.isManuallyAdded && (
            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={(e) => { e.stopPropagation(); onRemoveLevel(level); }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top" className="text-xs">Remove this manually added level</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
      </div>

      {/* Manually-added meta info */}
      {level.isManuallyAdded && level.addedReason && (
        <div className="mx-4 mb-2 rounded-md bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 px-3 py-1.5 text-xs text-blue-700 dark:text-blue-400 flex items-start gap-2">
          <Info className="h-3.5 w-3.5 mt-0.5 shrink-0" />
          <span><strong>Reason:</strong> {level.addedReason}</span>
        </div>
      )}

      {/* Expanded Content */}
      {expanded && (
        <div className="border-t border-border/60">
          <AssignmentTable
            level={level}
            onSkip={onSkip}
            onViewDecision={onViewDecision}
            onRemove={onRemove}
            onReassign={onReassign}
          />
        </div>
      )}
    </div>
  );
}

// ─── Level Progress Strip ─────────────────────────────────────────────────────

function LevelProgressStrip({ chain }: { chain: NewApprovalChain }) {
  return (
    <div className="flex gap-1 items-center">
      {chain.levels.map((lvl, idx) => {
        const bgClass =
          lvl.levelStatus === "completed" ? "bg-green-500" :
          lvl.levelStatus === "current"   ? "bg-primary" :
          lvl.levelStatus === "override"  ? "bg-amber-500" :
          lvl.levelStatus === "rejected"  ? "bg-destructive" :
          "bg-muted-foreground/20";
        return (
          <div key={lvl.id} className="flex items-center gap-1 flex-1 min-w-0">
            <div className="flex-1 h-2 rounded-full overflow-hidden bg-muted" title={`Level ${lvl.levelNumber}`}>
              <div className={`h-full ${bgClass}`} style={{ width: "100%" }} />
            </div>
            {idx < chain.levels.length - 1 && (
              <div className="w-1.5 h-1.5 rounded-full bg-border shrink-0" />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Status Counters ──────────────────────────────────────────────────────────

function StatusCounters({ chain }: { chain: NewApprovalChain }) {
  const all = chain.levels.flatMap((l) => l.assignments);
  const counts = {
    approved: all.filter((a) => a.status === "approved").length,
    pending:  all.filter((a) => a.status === "pending").length,
    waiting:  all.filter((a) => a.status === "waiting").length,
    rejected: all.filter((a) => a.status === "rejected").length,
    skipped:  all.filter((a) => a.status === "skipped").length,
  };
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      <Chip label="Approved" count={counts.approved} color="green" />
      <Chip label="Pending"  count={counts.pending}  color="blue" />
      <Chip label="Waiting"  count={counts.waiting}  color="gray" />
      <Chip label="Rejected" count={counts.rejected} color="red" />
      <Chip label="Skipped"  count={counts.skipped}  color="amber" />
    </div>
  );
}

function Chip({ label, count, color }: { label: string; count: number; color: "green" | "blue" | "gray" | "red" | "amber" }) {
  const colorClass = {
    green: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    blue:  "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    gray:  "bg-muted text-muted-foreground",
    red:   "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    amber: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  }[color];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${colorClass}`}>
      {label} <span className="font-bold">{count}</span>
    </span>
  );
}

// ─── Approval Summary Header ──────────────────────────────────────────────────

function ApprovalSummaryHeader({
  chain,
  onRestart,
  onBypass,
  onHoldToggle,
}: {
  chain: NewApprovalChain;
  onRestart: () => void;
  onBypass: () => void;
  onHoldToggle: () => void;
}) {
  return (
    <div className="space-y-3">
      {/* Title row */}
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="text-base font-semibold">Approval chain</h3>
          {chainStatusBadge(chain.status)}
          {chain.onHold && <Badge variant="secondary" className="text-amber-600 border border-amber-300"><Pause className="h-3 w-3 mr-1" />On Hold</Badge>}
          {chain.restartCount > 0 && <Badge variant="outline" className="text-amber-600"><RefreshCw className="h-3 w-3 mr-1" />Restarted {chain.restartCount}×</Badge>}
        </div>

        {/* Chain-level Actions — Restart | Bypass | Put On Hold / Resume */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" data-testid="button-approval-actions">
              <MoreHorizontal className="h-4 w-4 mr-1" />Actions
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuItem onClick={onRestart} data-testid="menu-restart-chain">
              <RotateCcw className="h-4 w-4 mr-2" />Restart Approval Chain
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onBypass} data-testid="menu-bypass-pending">
              <FastForward className="h-4 w-4 mr-2" />Bypass Remaining Approvals
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {!chain.onHold ? (
              <DropdownMenuItem onClick={onHoldToggle} data-testid="menu-put-on-hold">
                <Pause className="h-4 w-4 mr-2" />Put On Hold
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem onClick={onHoldToggle} data-testid="menu-resume">
                <Play className="h-4 w-4 mr-2" />Resume
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Meta row */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
        <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />Started {chain.startedAt}</span>
        <span className="flex items-center gap-1">
          <Shield className="h-3.5 w-3.5" />
          Matched rule: <span className="ml-0.5">{chain.matchedRule}</span>
        </span>
      </div>

      {/* Level progress strip */}
      <div className="space-y-1">
        <div className="flex justify-between text-[10px] text-muted-foreground">
          {chain.levels.map((lvl) => (
            <span key={lvl.id} className="text-center flex-1">L{lvl.levelNumber}</span>
          ))}
        </div>
        <LevelProgressStrip chain={chain} />
      </div>
    </div>
  );
}

// ─── Activity Log ─────────────────────────────────────────────────────────────

type EventFilter = "all" | "decision" | "workflow_change" | "override";

function ApprovalActivityLog({ events }: { events: ApprovalActivityEvent[] }) {
  const [filter, setFilter] = useState<EventFilter>("all");
  const filtered = filter === "all" ? events : events.filter((e) => e.category === filter);

  const filterLabels: { value: EventFilter; label: string }[] = [
    { value: "all",             label: "All" },
    { value: "decision",        label: "Decisions" },
    { value: "workflow_change", label: "Workflow changes" },
    { value: "override",        label: "Overrides" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        {filterLabels.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
              filter === value
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background border-border text-muted-foreground hover:bg-muted"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-6">No events match this filter.</p>
      ) : (
        <div className="relative space-y-0">
          <div className="absolute left-4 top-3 bottom-3 w-0.5 bg-border" />
          {filtered.map((evt) => (
            <div key={evt.id} className="relative flex gap-3 pb-4 pl-3">
              <div className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${activityIconColor(evt.category)}`}>
                {activityIcon(evt.icon)}
              </div>
              <div className="flex-1 pt-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-medium">{evt.headline}</p>
                  <span className="text-[11px] text-muted-foreground">{evt.timestamp}</span>
                </div>
                <ul className="mt-1 space-y-0.5">
                  {evt.details.map((d, i) => (
                    <li key={i} className="text-xs text-muted-foreground">{d}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── AP Manager Dialogs ───────────────────────────────────────────────────────

function RestartDialog({ onClose }: { onClose: () => void }) {
  const [open, setOpen] = useState(true);
  const handleClose = () => { document.body.style.pointerEvents = ''; setOpen(false); setTimeout(onClose, 200); };
  const { toast } = useToast();
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose(); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><RotateCcw className="h-4 w-4" />Restart Approval Chain</DialogTitle>
          <DialogDescription>This will reset all pending and waiting approvals back to Level 1. Completed approvals will be cleared from this chain.</DialogDescription>
        </DialogHeader>
        <div className="py-2">
          <div className="rounded-md border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 px-3 py-2 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
            <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
            <span>A restart will generate an audit event and notify all approvers in the chain.</span>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>Cancel</Button>
          <Button onClick={() => { toast({ title: "Approval chain restarted" }); handleClose(); }}>Restart Chain</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function BypassDialog({
  onClose, chain, onConfirm,
}: { onClose: () => void; chain: NewApprovalChain; onConfirm: () => void; }) {
  const [open, setOpen] = useState(true);
  const handleClose = () => { document.body.style.pointerEvents = ''; setOpen(false); setTimeout(onClose, 200); };
  const [reason, setReason] = useState("");
  const pendingAssignments = chain.levels.flatMap((l) => l.assignments).filter((a) => a.status === "pending" || a.status === "waiting" || a.status === "rejected");
  const requiredAffected   = pendingAssignments.filter((a) => a.requirement === "Required");

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose(); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><FastForward className="h-4 w-4" />Bypass Remaining Approvals</DialogTitle>
          <DialogDescription>Bypass all pending, waiting, and rejected assignments remaining in this chain.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-2 text-sm">
          <div className="rounded-md border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 px-3 py-2 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
            <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
            <span>Bypassing required approvals will generate an exception and is audited.</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-md bg-muted/50 px-3 py-2">
              <p className="text-muted-foreground">Affected assignments</p>
              <p className="text-base font-semibold">{pendingAssignments.length}</p>
            </div>
            <div className="rounded-md bg-muted/50 px-3 py-2">
              <p className="text-muted-foreground">Required approvers</p>
              <p className="text-base font-semibold text-destructive">{requiredAffected.length}</p>
            </div>
          </div>
          <div className="rounded-md bg-muted/50 px-3 py-2 text-xs">
            <p className="text-muted-foreground">Approvers that will be skipped</p>
            <ul className="mt-1 space-y-0.5">
              {pendingAssignments.map((a) => (
                <li key={a.id} className="flex items-center gap-1">
                  <span className="font-medium">{a.approverName}</span>
                  <span className="text-muted-foreground">— {a.requirement} · {a.scope} · {fmtAmount(a.amount)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-1.5">
            <Label>Business justification <span className="text-destructive">*</span></Label>
            <Textarea
              placeholder="Explain why remaining approvals are being bypassed…"
              className="min-h-[80px] resize-none text-sm"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              data-testid="textarea-bypass-reason"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>Cancel</Button>
          <Button
            disabled={!reason.trim()}
            data-testid="button-confirm-bypass"
            onClick={() => { onConfirm(); handleClose(); }}
          >
            Bypass Remaining Approvals
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main ApprovalsTabContent ─────────────────────────────────────────────────

export function ApprovalsTabContent() {
  const { toast } = useToast();
  const [selectedScenario, setSelectedScenario] = useState<string>("INV-APP-CHAIN-001");
  const [chain, setChain] = useState<NewApprovalChain>(SCENARIOS["INV-APP-CHAIN-001"]);
  // Dialog states
  const [showRestart,        setShowRestart]        = useState(false);
  const [showBypass,         setShowBypass]         = useState(false);
  const [skipTarget,         setSkipTarget]         = useState<SkipTarget | null>(null);
  const [viewDecisionTarget, setViewDecisionTarget] = useState<ApprovalAssignment | null>(null);
  const [reassignTarget,     setReassignTarget]     = useState<ApprovalAssignment | null>(null);
  const [addLevelAfter,      setAddLevelAfter]      = useState<ApprovalLevel | null>(null);
  const [addApproverTarget,  setAddApproverTarget]  = useState<ApprovalLevel | null>(null);

  // Synchronously reset body pointer-events when all dialogs close.
  // Radix DismissableLayer sets document.body.style.pointerEvents = "none" on open and
  // restores it in a useEffect cleanup — but React 18 runs useEffect cleanups asynchronously
  // (after paint), leaving a window where body is still "none" after the dialog unmounts.
  // useLayoutEffect runs synchronously during the commit phase, closing that window.
  useLayoutEffect(() => {
    const anyDialogOpen =
      showRestart || showBypass ||
      skipTarget !== null || viewDecisionTarget !== null ||
      reassignTarget !== null || addLevelAfter !== null || addApproverTarget !== null;
    if (!anyDialogOpen) {
      document.body.style.pointerEvents = '';
    }
  }, [showRestart, showBypass, skipTarget, viewDecisionTarget, reassignTarget, addLevelAfter, addApproverTarget]);

  const handleScenarioChange = (id: string) => {
    setSelectedScenario(id);
    setChain(SCENARIOS[id]);
  };

  const handleRemoveLevel = (level: ApprovalLevel) => {
    if (!level.isManuallyAdded) return;
    setChain((c) => {
      const filtered = c.levels.filter((l) => l.id !== level.id);
      const renumbered = filtered.map((l, i) => ({ ...l, levelNumber: i + 1 }));
      return { ...c, levels: renumbered, totalLevels: renumbered.length };
    });
    toast({ title: "Level removed", description: `Level ${level.levelNumber} has been removed from the chain.` });
  };

  const handleHoldToggle = () => {
    const next = !chain.onHold;
    setChain((c) => ({ ...c, onHold: next, status: next ? "on_hold" : "in_progress" }));
    toast({ title: next ? "Approval put on hold" : "Approval resumed" });
  };

  const handleBypassConfirm = () => {
    const bypassed = chain.bypassedVariant;
    if (bypassed) setChain(bypassed);
    else toast({ title: "Bypass applied", description: "Remaining approvals have been skipped." });
  };

  const handleRemove = (assignment: ApprovalAssignment) => {
    if (!assignment.isManuallyAdded) return;
    setChain((c) => ({
      ...c,
      levels: c.levels.map((lvl) => ({
        ...lvl,
        assignments: lvl.assignments.filter((a) => a.id !== assignment.id),
      })).filter((lvl) => lvl.assignments.length > 0),
    }));
    toast({ title: "Approver removed", description: `${assignment.approverName} has been removed.` });
  };

  // Skip approver — updates assignment status, marks level override if Required, appends log entry
  const handleSkipConfirm = (target: SkipTarget, reason: string) => {
    setChain((c) => {
      const newLevels = c.levels.map((lvl) => {
        if (lvl.id !== target.level.id) return lvl;
        const updatedAssignments = lvl.assignments.map((asgn) =>
          asgn.id !== target.assignment.id ? asgn : {
            ...asgn,
            status: "skipped" as const,
            decisionDate: "2024-01-17 14:15",
            skippedBy: "Mohanraja Sivakumar (AP Manager)",
          }
        );
        const wasRequired = target.assignment.requirement === "Required";
        return {
          ...lvl,
          hasOverride: wasRequired || lvl.hasOverride,
          levelStatus: (wasRequired && lvl.levelStatus === "current") ? "completed" as const : lvl.levelStatus,
          assignments: updatedAssignments,
        };
      });

      const skipEvent: ApprovalActivityEvent = {
        id: `evt-skip-${Date.now()}`,
        timestamp: "2024-01-17 14:15",
        category: "override",
        icon: "skip",
        headline: `Approval skipped — ${target.assignment.approverName} (${target.assignment.approvalGroup ?? "Full document"})`,
        details: [
          `Approver: ${target.assignment.approverName}`,
          `Assignment: ${target.assignment.approvalGroup ?? "Full document"}`,
          `Approval basis: ${target.assignment.approvalBasis}`,
          `Level: Level ${target.level.levelNumber}`,
          `Scope: ${target.assignment.scope}`,
          `Amount: ${fmtAmount(target.assignment.amount)}`,
          `Reason: ${reason}`,
        ],
      };

      return { ...c, levels: newLevels, activityLog: [...c.activityLog, skipEvent] };
    });
    toast({ title: "Approver skipped", description: `${target.assignment.approverName}'s assignment has been skipped.` });
  };

  // Reassign — appends log entry only (prototype)
  const handleReassignConfirm = (assignment: ApprovalAssignment, newApprover: string, reason: string) => {
    setChain((c) => {
      const assignmentLabel = assignment.approvalGroup ?? "Full document";
      const reassignEvent: ApprovalActivityEvent = {
        id: `evt-reassign-${Date.now()}`,
        timestamp: "2024-01-17 15:00",
        category: "workflow_change",
        icon: "reassign",
        headline: `Approval reassigned — ${assignmentLabel}`,
        details: [
          `The ${assignmentLabel} assignment was reassigned from ${assignment.approverName} to ${newApprover}.`,
          `Approval basis: ${assignment.approvalBasis}`,
          `Scope: ${assignment.scope}`,
          `Amount: ${fmtAmount(assignment.amount)}`,
          `Reason: ${reason}`,
        ],
      };
      return { ...c, activityLog: [...c.activityLog, reassignEvent] };
    });
    toast({ title: "Assignment reassigned", description: `Reassigned to ${newApprover}.` });
  };

  // Add approver to existing level — inserts new parallel assignment(s), appends log entry
  const handleAddApproverConfirm = (level: ApprovalLevel, config: AddApproverConfig) => {
    setChain((c) => {
      const displayName = getApproverDisplayName(config.approverValue, config.approverType);
      const initials    = getApproverInitials(displayName);
      const newStatus   = level.levelStatus === "current" ? "pending" as const : "waiting" as const;
      const isSplit     = level.levelType === "allocation_split";

      // Determine which groups to add to — always all groups in the level
      const allGroups: (string | undefined)[] = isSplit
        ? Array.from(new Set(level.assignments.map((a) => a.approvalGroup).filter(Boolean) as string[]))
        : [undefined]; // undefined = full document (no group)

      // Filter out groups where this approver already exists (no exact duplicates)
      const filteredGroups = allGroups.filter((g) =>
        !level.assignments.some((a) => a.approverName === displayName && (isSplit ? a.approvalGroup === g : true))
      );

      // Build new assignments
      const newAssignments: ApprovalAssignment[] = filteredGroups.map((group) => {
        const referenceAsgn = isSplit
          ? level.assignments.find((a) => a.approvalGroup === group)
          : level.assignments[0];

        return {
          id: `asgn-manual-ap-${Date.now()}-${group ?? "full"}`,
          levelId: level.id,
          approvalGroup: group,
          approverName: displayName,
          approverInitials: initials,
          approvalBasis: "Manually added approver",
          scope: referenceAsgn?.scope ?? (isSplit ? "Allocation" : "Full document"),
          amount: referenceAsgn?.amount ?? c.levels[0]?.assignments[0]?.amount ?? 133050,
          requirement: config.required ? "Required" : "Optional",
          status: newStatus,
          isManuallyAdded: true,
          isRuleGenerated: false,
          allocations: isSplit ? referenceAsgn?.allocations : undefined,
        };
      });

      // Insert new assignments after the last existing assignment in the level
      const updatedLevels = c.levels.map((lvl) => {
        if (lvl.id !== level.id) return lvl;
        // If the new approver is Required, increment minApprovals by 1
        const newMin = config.required ? (lvl.minApprovals ?? 1) + 1 : (lvl.minApprovals ?? 1);
        return { ...lvl, assignments: [...lvl.assignments, ...newAssignments], minApprovals: newMin };
      });

      // Build activity log events (one per group for split, one for full doc)
      const logEvents: ApprovalActivityEvent[] = filteredGroups.map((group, idx) => {
        const refAsgn = isSplit
          ? level.assignments.find((a) => a.approvalGroup === group)
          : level.assignments[0];
        return {
          id: `evt-addapr-${Date.now()}-${idx}`,
          timestamp: "2024-01-17 14:30",
          category: "workflow_change",
          icon: "add",
          headline: `Approver manually added — Mohanraja Sivakumar added ${displayName} to Level ${level.levelNumber}`,
          details: [
            `Workflow type: ${isSplit ? "Allocation split" : "Document approval"}`,
            ...(group ? [`Applies to: ${group}`] : []),
            `Scope: ${refAsgn?.scope ?? (isSplit ? "Allocation" : "Full document")}`,
            `Amount: ${fmtAmount(refAsgn?.amount ?? 133050)}`,
            `Required: ${config.required ? "Yes" : "No"}`,
            `Reason: ${config.reason}`,
          ],
        };
      });

      return {
        ...c,
        levels: updatedLevels,
        activityLog: [...c.activityLog, ...logEvents],
      };
    });
    const displayName = getApproverDisplayName(config.approverValue, config.approverType);
    toast({ title: "Approver added", description: `${displayName} has been added to Level ${level.levelNumber}.` });
  };

  // Add level — inserts a new manually-added level after the target, renumbers subsequent
  const handleAddLevelConfirm = (afterLevel: ApprovalLevel, config: AddLevelConfig, reason: string) => {
    setChain((c) => {
      const insertAfterNum = afterLevel.levelNumber;
      const newLevelNum    = insertAfterNum + 1;

      // Create mock assignments for the new level
      const configuredApprovers = config.approvers.filter((a) => a.approverType && a.approverValue);
      const mockAssignments: ApprovalAssignment[] = configuredApprovers.map((ap, idx) => ({
        id: `asgn-manual-${Date.now()}-${idx}`,
        levelId: `lvl-manual-${Date.now()}`,
        approvalGroup: config.workflowType === "line_level" ? `${config.groupBy.split(" ")[0]}-${1000 + idx * 1000}` : undefined,
        approverName: ap.approverValue.includes(" — ") ? ap.approverValue.split(" — ")[0] : ap.approverValue,
        approverInitials: ap.approverValue.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase(),
        approvalBasis: ap.approverType === "dynamic_group_owner"
          ? ap.approverValue
          : ap.approverType === "user_group"
          ? "Specific User Group"
          : "Specific user",
        scope: config.workflowType === "line_level" ? "Pending allocation — mock" : "Full document",
        amount: 133050,
        requirement: ap.required ? "Required" : "Optional",
        status: "waiting",
        isManuallyAdded: true,
        isRuleGenerated: false,
      }));

      const newLevel: ApprovalLevel = {
        id: `lvl-manual-${Date.now()}`,
        levelNumber: newLevelNum,
        levelType: config.workflowType === "document" ? "full_document" : "allocation_split",
        splitGroupBy: config.workflowType === "line_level" ? config.groupBy : undefined,
        levelStatus: "waiting",
        isManuallyAdded: true,
        addedBy: "Mohanraja Sivakumar",
        addedDate: "2024-01-17",
        addedReason: reason,
        assignments: mockAssignments.length > 0 ? mockAssignments : [{
          id: `asgn-manual-default-${Date.now()}`,
          levelId: `lvl-manual-${Date.now()}`,
          approverName: "Pending configuration",
          approverInitials: "PC",
          approvalBasis: "Manually added",
          scope: config.workflowType === "line_level" ? "Pending allocation" : "Full document",
          amount: 133050,
          requirement: "Required",
          status: "waiting",
          isManuallyAdded: true,
          isRuleGenerated: false,
        }],
      };

      const beforeInsert = c.levels.filter((l) => l.levelNumber <= insertAfterNum);
      const afterInsert  = c.levels.filter((l) => l.levelNumber > insertAfterNum).map((l) => ({ ...l, levelNumber: l.levelNumber + 1 }));
      const allLevels    = [...beforeInsert, newLevel, ...afterInsert];

      const addLevelEvent: ApprovalActivityEvent = {
        id: `evt-addlvl-${Date.now()}`,
        timestamp: "2024-01-17 14:30",
        category: "workflow_change",
        icon: "add",
        headline: `Approval Level manually added after Level ${insertAfterNum}`,
        details: [
          `New Level: Level ${newLevelNum}`,
          `Workflow Type: ${config.workflowType === "document" ? "Document approval" : "Line-level approval"}`,
          ...(config.workflowType === "line_level" ? [`Grouped by: ${config.groupBy}`] : []),
          `Approvers: ${configuredApprovers.map((a) => a.approverValue).join(", ") || "—"}`,
          ...(afterInsert.length > 0 ? [`Previous Level ${insertAfterNum + 1} moved to: Level ${insertAfterNum + 2}`] : []),
          `Added by: Mohanraja Sivakumar`,
          `Reason: ${reason}`,
        ],
      };

      return {
        ...c,
        levels: allLevels,
        totalLevels: allLevels.length,
        activityLog: [...c.activityLog, addLevelEvent],
      };
    });
    toast({ title: "Level added", description: "The new approval level has been inserted into the chain." });
  };

  // Open skip dialog — attaches the level context to the assignment
  const handleSkipOpen = (assignment: ApprovalAssignment) => {
    const level = chain.levels.find((l) => l.assignments.some((a) => a.id === assignment.id));
    if (level) setSkipTarget({ assignment, level });
  };

  return (
    <Card data-testid="card-approval-chain" id="section-approvals" style={{ scrollMarginTop: "140px" }}>
      <div className="px-5 pt-5 pb-3 space-y-4">
        {/* Scenario picker */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-muted-foreground font-medium">Prototype scenario:</span>
          <div className="flex gap-1">
            {Object.keys(SCENARIOS).map((id) => (
              <button
                key={id}
                onClick={() => handleScenarioChange(id)}
                className={`px-2.5 py-1 rounded text-xs border transition-colors ${
                  selectedScenario === id
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background border-border text-muted-foreground hover:bg-muted"
                }`}
              >
                {id}
              </button>
            ))}
          </div>
        </div>

        {/* Summary header */}
        <ApprovalSummaryHeader
          chain={chain}
          onRestart={() => setShowRestart(true)}
          onBypass={() => setShowBypass(true)}
          onHoldToggle={handleHoldToggle}
        />

      </div>

      {/* Approval journey */}
      <div className="px-5 pb-5">
        <div className="space-y-3">
          {chain.levels.map((level, idx) => (
            <ApprovalLevelCard
              key={level.id}
              level={level}
              defaultExpanded={level.levelStatus === "current"}
              onSkip={handleSkipOpen}
              onViewDecision={setViewDecisionTarget}
              onRemove={handleRemove}
              onReassign={setReassignTarget}
              onAddLevel={setAddLevelAfter}
              onAddApprover={setAddApproverTarget}
              onRemoveLevel={handleRemoveLevel}
              nextLevelStatus={chain.levels[idx + 1]?.levelStatus}
            />
          ))}
        </div>
      </div>

      {/* Dialogs — conditionally mounted so closing immediately unmounts the portal and removes the overlay */}
      {showRestart && <RestartDialog onClose={() => setShowRestart(false)} />}
      {showBypass && <BypassDialog onClose={() => setShowBypass(false)} chain={chain} onConfirm={handleBypassConfirm} />}
      {skipTarget !== null && <SkipApproverDialog target={skipTarget} onClose={() => setSkipTarget(null)} onConfirm={handleSkipConfirm} />}
      {viewDecisionTarget !== null && <DecisionDetailsDialog assignment={viewDecisionTarget} onClose={() => setViewDecisionTarget(null)} />}
      {reassignTarget !== null && <ReassignDialog assignment={reassignTarget} onClose={() => setReassignTarget(null)} onConfirm={handleReassignConfirm} />}
      {addLevelAfter !== null && <AddLevelDialog afterLevel={addLevelAfter} chain={chain} onClose={() => setAddLevelAfter(null)} onConfirm={handleAddLevelConfirm} />}
      {addApproverTarget !== null && <AddApproverToLevelDialog level={addApproverTarget} onClose={() => setAddApproverTarget(null)} onConfirm={handleAddApproverConfirm} />}
    </Card>
  );
}
