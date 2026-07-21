import { useMemo, useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useApprovalStore } from "@/context/ApprovalStoreContext";
import * as engine from "@/approval/engine";
import type {
  ApprovalAppState,
  ApprovalDocument,
  ApprovalPlan,
  ApprovalTask,
  LogicalGroup,
  PlatformUser,
  GroupingDimension,
} from "@/approval/types";
import {
  FileText,
  Layers,
  Users,
  Search,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Clock,
  Lock,
  Hand,
  Inbox,
  AlertTriangle,
  ChevronRight,
  ArrowRight,
  UserCheck,
  Building2,
  MoreHorizontal,
  MessageSquare,
  Users2,
  Info,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function fmtAmt(n: number, ccy: string): string {
  return `${ccy} ${Math.round(n).toLocaleString("en-US")}`;
}

function fmtAmtShort(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}

const DIMENSION_LABEL: Record<GroupingDimension, string> = {
  cost_center: "Cost Center",
  project_code: "Profit Center",
  gl_account: "GL Account",
};

function dimensionPlural(dim: GroupingDimension): string {
  const base = DIMENSION_LABEL[dim];
  return base === "Cost Center"
    ? "Cost Centers"
    : base === "Profit Center"
      ? "Profit Centers"
      : "GL Accounts";
}

interface TaskView {
  key: string;
  doc: ApprovalDocument;
  plan: ApprovalPlan;
  task: ApprovalTask;
  levelCount: number;
  assignedAmount: number;
  groupCount: number;
  claimedByOther: boolean;
  claimedByMe: boolean;
  pooled: boolean;
}

export function buildTaskViews(
  state: ApprovalAppState,
  userId: string,
): TaskView[] {
  const user = engine.userById(state, userId);
  if (!user) return [];
  const isApprover = user.active && user.roles.includes("Approver");
  const views: TaskView[] = [];

  for (const doc of state.documents) {
    const plan = doc.plan;
    if (!plan || !plan.activated) continue;
    for (const task of plan.tasks) {
      if (task.levelNumber !== plan.currentLevelNumber) continue;
      const level = plan.levels.find((l) => l.levelNumber === task.levelNumber);
      if (!level || level.state !== "active") continue;
      if (task.state !== "pending" && task.state !== "claimed") continue;

      const pooled = task.assigneeType === "user_group";
      let relevant = false;
      if (!pooled) {
        relevant = task.assigneeUserId === userId;
      } else {
        relevant =
          isApprover &&
          !!task.assigneeGroupId &&
          user.groupIds.includes(task.assigneeGroupId);
      }
      if (!relevant) continue;

      const assignedAmount = task.lineIds.reduce((sum, lid) => {
        const l = doc.lines.find((x) => x.id === lid);
        return sum + (l?.amount ?? 0);
      }, 0);

      views.push({
        key: `${doc.id}::${task.id}`,
        doc,
        plan,
        task,
        levelCount: plan.levels.length,
        assignedAmount,
        groupCount: task.logicalGroupIds.length,
        claimedByOther:
          pooled && !!task.claimedByUserId && task.claimedByUserId !== userId,
        claimedByMe: pooled && task.claimedByUserId === userId,
        pooled,
      });
    }
  }

  views.sort((a, b) =>
    (a.doc.dueDate || "").localeCompare(b.doc.dueDate || ""),
  );
  return views;
}

function slaBadge(dueDate: string): { label: string; cls: string } {
  const due = new Date(dueDate + "T00:00:00");
  const now = new Date();
  const days = Math.floor((due.getTime() - now.getTime()) / 86_400_000);
  if (Number.isNaN(days))
    return { label: "—", cls: "bg-muted text-muted-foreground border-border" };
  if (days < 0)
    return {
      label: `${Math.abs(days)}d overdue`,
      cls: "bg-red-100 text-red-700 border-red-300 dark:bg-red-950/30 dark:text-red-400",
    };
  if (days === 0)
    return {
      label: "Due today",
      cls: "bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-950/30 dark:text-amber-400",
    };
  if (days <= 2)
    return {
      label: `${days}d left`,
      cls: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400",
    };
  return {
    label: `${days}d left`,
    cls: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/20 dark:text-sky-400",
  };
}

// Derive how this task landed in the approver's queue
interface AssignmentCtx {
  label: string;
  detail: string;
  icon: React.ReactNode;
  cls: string;
}

function getAssignmentCtx(
  task: ApprovalTask,
  groups: LogicalGroup[],
  actingUserId: string,
  groupName?: string,
): AssignmentCtx {
  if (task.scope === "full_document") {
    return {
      label: "Full Document Approval",
      detail: "You are reviewing the entire invoice",
      icon: <FileText className="h-3.5 w-3.5 flex-shrink-0" />,
      cls: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/20 dark:text-sky-400 dark:border-sky-800",
    };
  }

  // Check if acting user owns any of the dimension groups
  const ownedGroups = groups.filter((g) => g.resolvedUserId === actingUserId);
  if (ownedGroups.length > 0) {
    const dim = ownedGroups[0].dimension;
    const values = ownedGroups.map((g) => g.groupValue).join(", ");
    return {
      label: `${DIMENSION_LABEL[dim]} Owner`,
      detail: values,
      icon: <UserCheck className="h-3.5 w-3.5 flex-shrink-0" />,
      cls: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-800",
    };
  }

  if (task.assigneeType === "user_group" && groupName) {
    return {
      label: "Group Queue",
      detail: groupName,
      icon: <Users className="h-3.5 w-3.5 flex-shrink-0" />,
      cls: "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/20 dark:text-violet-400 dark:border-violet-800",
    };
  }

  // fallback: determine dimension from groups
  const dim = groups[0]?.dimension;
  return {
    label: dim ? `${DIMENSION_LABEL[dim]} Lines` : "Directly Assigned",
    detail: "Lines assigned specifically to you",
    icon: <Building2 className="h-3.5 w-3.5 flex-shrink-0" />,
    cls: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/20 dark:text-sky-400 dark:border-sky-800",
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Approval chain — used in left-panel cards
// ─────────────────────────────────────────────────────────────────────────────

function fmtDecisionTs(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function ApprovalChain({
  view,
  actingUserId,
  userLabel,
  compact = false,
}: {
  view: TaskView;
  actingUserId: string;
  userLabel: (id: string | null | undefined) => string;
  compact?: boolean;
}) {
  const { plan, task } = view;

  interface ChainNode {
    label: string;
    initials: string;
    status: "approved" | "rejected" | "current" | "pending";
    comment?: string;
    timestamp?: string;
  }

  const nodes: ChainNode[] = [];

  for (const lvl of plan.levels) {
    if (lvl.levelNumber < task.levelNumber) {
      for (const tid of lvl.taskIds) {
        const t = plan.tasks.find((x) => x.id === tid);
        if (!t) continue;
        for (const d of t.decisions) {
          const name = userLabel(d.actingUserId);
          nodes.push({
            label: name,
            initials: name
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2)
              .toUpperCase(),
            status: d.decision === "approved" ? "approved" : "rejected",
            comment: d.comment,
            timestamp: d.at,
          });
        }
      }
    } else if (lvl.levelNumber === task.levelNumber) {
      const name = userLabel(actingUserId);
      nodes.push({
        label: "You",
        initials: name
          .split(" ")
          .map((w) => w[0])
          .join("")
          .slice(0, 2)
          .toUpperCase(),
        status: "current",
      });
    } else {
      nodes.push({
        label: `Level ${lvl.levelNumber}`,
        initials: "?",
        status: "pending",
      });
    }
  }

  if (nodes.length === 0) return null;

  return (
    <div
      className="flex items-center gap-1.5 flex-wrap"
      data-testid="approval-chain"
    >
      {nodes.map((n, i) => (
        <span key={i} className="flex items-center gap-1.5">
          {/* ── Node pill ── */}
          <span
            title={n.comment ? `"${n.comment}"` : undefined}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 ${
              n.status === "approved"
                ? "bg-green-50 border-green-400 dark:bg-green-950/30 dark:border-green-600"
                : n.status === "rejected"
                  ? "bg-red-50 border-red-400 dark:bg-red-950/30 dark:border-red-600"
                  : n.status === "current"
                    ? "bg-primary/10 border-primary dark:bg-primary/20"
                    : "bg-muted/40 border-dashed border-border"
            }`}
          >
            {/* Avatar circle */}
            <span
              className={`inline-flex h-5 w-5 rounded-full items-center justify-center text-[9px] font-bold flex-shrink-0 ${
                n.status === "approved"
                  ? "bg-green-500 text-white"
                  : n.status === "rejected"
                    ? "bg-destructive text-destructive-foreground"
                    : n.status === "current"
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-muted text-muted-foreground"
              }`}
            >
              {n.initials}
            </span>

            {/* Name */}
            <span
              className={`text-[11px] leading-none font-medium ${
                n.status === "approved"
                  ? "text-green-700 dark:text-green-400"
                  : n.status === "rejected"
                    ? "text-destructive"
                    : n.status === "current"
                      ? "text-primary"
                      : "text-muted-foreground"
              }`}
            >
              {compact && n.status !== "current" && n.status !== "pending"
                ? n.label.split(" ")[0]
                : n.label}
            </span>

            {/* Status icon / indicator */}
            {n.status === "approved" && (
              <>
                <CheckCircle2 className="h-3 w-3 text-green-500 flex-shrink-0" />
                {n.timestamp && (
                  <span className="text-[10px] text-green-600/70 dark:text-green-500/60 font-normal leading-none">
                    {fmtDecisionTs(n.timestamp)}
                  </span>
                )}
              </>
            )}
            {n.status === "rejected" && (
              <XCircle className="h-3 w-3 text-destructive flex-shrink-0" />
            )}
            {n.status === "current" && (
              <span className="inline-block h-2 w-2 rounded-full bg-orange-400 flex-shrink-0" />
            )}
          </span>

          {/* Arrow separator */}
          {i < nodes.length - 1 && (
            <ChevronRight className="h-3 w-3 text-muted-foreground/40 flex-shrink-0" />
          )}
        </span>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Left pane — task list cards
// ─────────────────────────────────────────────────────────────────────────────

function ScopeBadge({
  scope,
  dim,
}: {
  scope: "full_document" | "document_lines";
  dim?: GroupingDimension;
}) {
  if (scope === "full_document") {
    return (
      <Badge className="text-[10px] gap-1 bg-sky-100 text-sky-700 border-sky-200 dark:bg-sky-950/30 dark:text-sky-400 no-default-hover-elevate no-default-active-elevate">
        <FileText className="h-3 w-3" /> Full doc
      </Badge>
    );
  }
  const dimLabel = dim ? DIMENSION_LABEL[dim] : "Lines";
  return (
    <Badge className="text-[10px] gap-1 bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-950/30 dark:text-indigo-400 no-default-hover-elevate no-default-active-elevate">
      <Layers className="h-3 w-3" /> {dimLabel}
    </Badge>
  );
}

function TaskListItem({
  view,
  active,
  onSelect,
  total,
  userLabel,
  actingUserId,
}: {
  view: TaskView;
  active: boolean;
  onSelect: () => void;
  total: number;
  userLabel: (id: string | null | undefined) => string;
  actingUserId: string;
}) {
  const { doc, task, plan } = view;
  const sla = slaBadge(doc.dueDate);
  const primaryDim = plan.groups.find((g) =>
    view.task.logicalGroupIds.includes(g.id),
  )?.dimension;

  return (
    <button
      onClick={onSelect}
      className={`w-full text-left rounded-md border p-3 transition-colors hover-elevate ${
        active ? "border-primary bg-primary/5" : "border-border"
      }`}
      data-testid={`task-item-${task.id}`}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-mono text-[10px] text-muted-foreground leading-none">
            {doc.documentNumber}
          </p>
          <p className="text-sm font-semibold truncate mt-0.5">
            {doc.supplier}
          </p>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-sm font-bold tabular-nums">
            {fmtAmt(total, doc.currency)}
          </p>
          {task.scope === "document_lines" && (
            <p className="text-[10px] text-muted-foreground">
              {fmtAmt(view.assignedAmount, doc.currency)} scope
            </p>
          )}
        </div>
      </div>

      {/* Meta row */}
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <ScopeBadge scope={task.scope} dim={primaryDim} />
        <Badge
          variant="outline"
          className="text-[10px] no-default-hover-elevate no-default-active-elevate"
        >
          {doc.type}
        </Badge>
        {doc.entityCode && (
          <Badge
            variant="outline"
            className="text-[10px] no-default-hover-elevate no-default-active-elevate"
          >
            {doc.entityCode}
          </Badge>
        )}
        <Badge
          className={`text-[10px] border no-default-hover-elevate no-default-active-elevate ${sla.cls}`}
        >
          <Clock className="h-3 w-3 mr-0.5" />
          {sla.label}
        </Badge>
        {task.scope === "document_lines" && view.groupCount > 1 && (
          <Badge
            variant="outline"
            className="text-[10px] no-default-hover-elevate no-default-active-elevate"
          >
            {view.groupCount} groups
          </Badge>
        )}
      </div>

      {/* Dates + PO */}
      <div className="mt-1.5 flex items-center gap-3 text-[10px] text-muted-foreground">
        <span>Doc {doc.documentDate}</span>
        <span>Due {doc.dueDate}</span>
        {doc.isPO && doc.poNumber && <span>PO {doc.poNumber}</span>}
      </div>

      {/* Level + Rule */}
      <div className="mt-1 flex items-center gap-1.5 text-[10px] text-muted-foreground/70 truncate">
        <span>
          Level {task.levelNumber} of {view.levelCount}
        </span>
        {plan.matchedRuleName && (
          <>
            <span className="opacity-40">·</span>
            <span className="truncate">Rule: {plan.matchedRuleName}</span>
          </>
        )}
      </div>

      {/* Group / pool badges */}
      {view.pooled && (
        <div className="mt-1.5 flex items-center gap-1.5">
          <Badge className="text-[10px] gap-1 bg-violet-100 text-violet-700 border-violet-200 dark:bg-violet-950/30 dark:text-violet-400 no-default-hover-elevate no-default-active-elevate">
            <Users className="h-3 w-3" /> Group task
          </Badge>
          {view.claimedByMe ? (
            <Badge className="text-[10px] bg-green-100 text-green-700 border-green-300 no-default-hover-elevate no-default-active-elevate">
              Claimed by you
            </Badge>
          ) : view.claimedByOther ? (
            <Badge className="text-[10px] bg-muted text-muted-foreground border-border no-default-hover-elevate no-default-active-elevate">
              Claimed
            </Badge>
          ) : (
            <Badge className="text-[10px] bg-amber-100 text-amber-700 border-amber-300 no-default-hover-elevate no-default-active-elevate">
              Unclaimed
            </Badge>
          )}
        </div>
      )}

      {/* Approval chain — full, in the card */}
      <div className="mt-2 pt-2 border-t border-dashed border-border/60">
        <ApprovalChain
          view={view}
          actingUserId={actingUserId}
          userLabel={userLabel}
          compact
        />
      </div>
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Claim banner
// ─────────────────────────────────────────────────────────────────────────────

function ClaimBanner({
  view,
  actingUserId,
  onClaim,
  userLabel,
}: {
  view: TaskView;
  actingUserId: string;
  onClaim: () => void;
  userLabel: (id: string | null | undefined) => string;
}) {
  if (!view.pooled) return null;
  if (view.claimedByMe) {
    return (
      <div
        className="flex items-center gap-1.5 rounded border border-green-200 bg-green-50 dark:bg-green-950/20 px-3 py-2 text-xs text-green-700 dark:text-green-400"
        data-testid="claim-banner-mine"
      >
        <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
        Claimed by you — you may submit the decision.
      </div>
    );
  }
  if (view.claimedByOther) {
    return (
      <div
        className="flex items-center gap-1.5 rounded border border-border bg-muted/50 px-3 py-2 text-xs text-muted-foreground"
        data-testid="claim-banner-other"
      >
        <Lock className="h-4 w-4 flex-shrink-0" />
        Claimed by {userLabel(view.task.claimedByUserId)}.
      </div>
    );
  }
  void actingUserId;
  return (
    <div
      className="flex items-center justify-between gap-2 rounded border border-amber-200 bg-amber-50 dark:bg-amber-950/20 px-3 py-2"
      data-testid="claim-banner-unclaimed"
    >
      <div className="flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400">
        <Users className="h-4 w-4 flex-shrink-0" />
        Group task — claim before submitting.
      </div>
      <Button
        size="sm"
        className="h-7 text-xs px-3"
        onClick={onClaim}
        data-testid="button-claim-task"
      >
        <Hand className="h-3.5 w-3.5 mr-1" /> Claim
      </Button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Right panel — document detail + actions
// ─────────────────────────────────────────────────────────────────────────────

function TaskDetailPanel({
  view,
  actingUserId,
  onDone,
  groupNameLookup,
}: {
  view: TaskView;
  actingUserId: string;
  onDone: () => void;
  groupNameLookup: (groupId: string | null | undefined) => string | undefined;
}) {
  const store = useApprovalStore();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const { doc, plan, task } = view;

  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState(false);
  const reasonRef = useRef<HTMLTextAreaElement>(null);

  // Request Info dialog
  const [requestInfoOpen, setRequestInfoOpen] = useState(false);
  const [requestDirectTo, setRequestDirectTo] = useState("supplier");
  const [requestQuestion, setRequestQuestion] = useState("");

  // Delegate dialog
  const [delegateOpen, setDelegateOpen] = useState(false);
  const [delegateTo, setDelegateTo] = useState("");
  const [delegateReason, setDelegateReason] = useState("");
  const [delegateUntil, setDelegateUntil] = useState("");
  const [delegateSearch, setDelegateSearch] = useState("");

  const colleagues = useMemo(
    () =>
      store.state.platformUsers.filter(
        (u) =>
          u.id !== actingUserId && u.active && u.roles.includes("Approver"),
      ),
    [store.state.platformUsers, actingUserId],
  );
  const filteredColleagues = useMemo(
    () =>
      colleagues.filter(
        (u) =>
          delegateSearch === "" ||
          `${u.firstName} ${u.lastName}`
            .toLowerCase()
            .includes(delegateSearch.toLowerCase()),
      ),
    [colleagues, delegateSearch],
  );

  const handleSendRequest = () => {
    toast({
      title: "Request sent",
      description: `Information requested from ${requestDirectTo === "supplier" ? "supplier" : "internal team"}.`,
    });
    setRequestInfoOpen(false);
    setRequestQuestion("");
    setRequestDirectTo("supplier");
  };

  const handleDelegate = () => {
    if (!delegateTo) return;
    const user = store.state.platformUsers.find((u) => u.id === delegateTo);
    toast({
      title: "Delegated",
      description: `Task delegated to ${user?.firstName} ${user?.lastName}.`,
    });
    setDelegateOpen(false);
    setDelegateTo("");
    setDelegateReason("");
    setDelegateUntil("");
    setDelegateSearch("");
    onDone();
  };

  const canAct = !view.pooled || view.claimedByMe;

  const assignedLines = useMemo(
    () =>
      task.lineIds
        .map((id) => doc.lines.find((l) => l.id === id)!)
        .filter(Boolean)
        .sort((a, b) => a.lineNumber - b.lineNumber),
    [task.lineIds, doc.lines],
  );

  const groups = useMemo(
    () =>
      task.logicalGroupIds
        .map((id) => plan.groups.find((g) => g.id === id)!)
        .filter(Boolean),
    [task.logicalGroupIds, plan.groups],
  );

  // Build grouped lines structure for line-scoped tasks
  const groupedLines = useMemo(() => {
    if (task.scope !== "document_lines" || groups.length === 0) return null;
    return groups.map((g) => {
      const lines = g.lineIds
        .map((lid) => doc.lines.find((l) => l.id === lid)!)
        .filter(Boolean)
        .sort((a, b) => a.lineNumber - b.lineNumber);
      const subtotal = lines.reduce((s, l) => s + l.amount, 0);
      return { group: g, lines, subtotal };
    });
  }, [groups, doc.lines, task.scope]);

  const total = store.documentTotal(doc);
  const assignedTotal = assignedLines.reduce((s, l) => s + l.amount, 0);
  const openExceptions = store.state.exceptions.filter(
    (e) => e.documentId === doc.id && e.resolutionStatus !== "resolved",
  );

  // Assignment context
  const groupName = groupNameLookup(task.assigneeGroupId);
  const assignCtx = getAssignmentCtx(task, groups, actingUserId, groupName);

  const dimension = groups[0]?.dimension;
  const linesSectionLabel =
    task.scope === "document_lines"
      ? dimension
        ? `${dimensionPlural(dimension)} · ${assignedLines.length} line${assignedLines.length !== 1 ? "s" : ""}`
        : `Assigned lines · ${assignedLines.length}`
      : `All lines · ${doc.lines.length}`;

  const handleClaim = () => {
    const r = store.claimTask(doc.id, task.id, actingUserId);
    if (!r.ok)
      toast({
        title: "Cannot claim",
        description: r.error,
        variant: "destructive",
      });
    else toast({ title: "Task claimed" });
  };

  const handleApprove = () => {
    if (task.scope === "full_document") {
      const r = store.approveFullDocument(
        doc.id,
        task.id,
        actingUserId,
        reason.trim() || undefined,
      );
      if (!r.ok) {
        toast({
          title: "Could not approve",
          description: r.error,
          variant: "destructive",
        });
        return;
      }
    } else {
      const r = store.submitLineDecisions(
        doc.id,
        task.id,
        {
          approvedLineIds: assignedLines.map((l) => l.id),
          rejections: [],
        },
        actingUserId,
      );
      if (!r.ok) {
        toast({
          title: "Could not approve",
          description: r.error,
          variant: "destructive",
        });
        return;
      }
    }
    toast({
      title: "Approved",
      description: `${doc.documentNumber} approved.`,
    });
    onDone();
  };

  const handleReject = () => {
    if (!reason.trim()) {
      setReasonError(true);
      reasonRef.current?.focus();
      return;
    }
    if (task.scope === "full_document") {
      const r = store.rejectFullDocument(
        doc.id,
        task.id,
        actingUserId,
        reason.trim(),
      );
      if (!r.ok) {
        toast({
          title: "Could not reject",
          description: r.error,
          variant: "destructive",
        });
        return;
      }
    } else {
      const r = store.submitLineDecisions(
        doc.id,
        task.id,
        {
          approvedLineIds: [],
          rejections: assignedLines.map((l) => ({
            lineId: l.id,
            reason: reason.trim(),
          })),
        },
        actingUserId,
      );
      if (!r.ok) {
        toast({
          title: "Could not reject",
          description: r.error,
          variant: "destructive",
        });
        return;
      }
    }
    toast({
      title: "Rejected",
      description: `${doc.documentNumber} returned to AP.`,
    });
    onDone();
  };

  return (
    <div className="flex flex-col h-full">
      {/* ── Sticky document header ── */}
      <div className="px-4 pt-2.5 pb-2 border-b bg-muted/30">
        {/* Row 1: assignment pill + Open Invoice button */}
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div
            className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full border ${assignCtx.cls}`}
          >
            {assignCtx.icon}
            <span>{assignCtx.label}</span>
            {assignCtx.detail && assignCtx.detail !== assignCtx.label && (
              <>
                <span className="opacity-50">·</span>
                <span className="font-normal opacity-80">
                  {assignCtx.detail}
                </span>
              </>
            )}
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <Button
              variant="default"
              size="sm"
              className="h-7 text-xs gap-1 px-2.5"
              onClick={() =>
                window.open(
                  `/invoices/${doc.id}`,
                  "_blank",
                  "noopener,noreferrer",
                )
              }
              data-testid="button-open-full-document"
            >
              <ExternalLink className="h-3 w-3" />
              Open Invoice
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 w-7 p-0"
                  data-testid="button-doc-actions"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem
                  onSelect={() =>
                    setTimeout(() => setRequestInfoOpen(true), 100)
                  }
                  className="gap-2"
                >
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                  Request Info
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => setTimeout(() => setDelegateOpen(true), 100)}
                  className="gap-2"
                >
                  <Users2 className="h-4 w-4 text-muted-foreground" />
                  Delegate
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* ── Request Info dialog ── */}
        <Dialog
          open={requestInfoOpen}
          onOpenChange={(open) => {
            setRequestInfoOpen(open);
            if (!open) document.body.style.pointerEvents = "";
          }}
        >
          <DialogContent
            className="sm:max-w-md"
            onCloseAutoFocus={(e) => e.preventDefault()}
          >
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Request Information
              </DialogTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {doc.documentNumber} · {doc.supplier} ·{" "}
                {fmtAmt(total, doc.currency)}
              </p>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="req-direct-to">Direct to</Label>
                <Select
                  value={requestDirectTo}
                  onValueChange={setRequestDirectTo}
                >
                  <SelectTrigger
                    id="req-direct-to"
                    className="border-primary ring-1 ring-primary"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="supplier">Supplier</SelectItem>
                    <SelectItem value="internal">Internal Team</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="req-question">
                  Question / Request <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="req-question"
                  placeholder="Describe what information you need..."
                  className="min-h-[100px] resize-none"
                  value={requestQuestion}
                  onChange={(e) => setRequestQuestion(e.target.value)}
                />
              </div>
              <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
                <Info className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                <span>
                  Sending this request will <strong>pause the SLA clock</strong>{" "}
                  until a response is received.
                </span>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setRequestInfoOpen(false)}
              >
                Cancel
              </Button>
              <Button
                disabled={!requestQuestion.trim()}
                onClick={handleSendRequest}
                className="gap-1.5"
              >
                <MessageSquare className="h-4 w-4" />
                Send Request
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ── Delegate dialog ── */}
        <Dialog
          open={delegateOpen}
          onOpenChange={(open) => {
            setDelegateOpen(open);
            if (!open) document.body.style.pointerEvents = "";
          }}
        >
          <DialogContent
            className="sm:max-w-md"
            onCloseAutoFocus={(e) => e.preventDefault()}
          >
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Users2 className="h-5 w-5" />
                Delegate Approval
              </DialogTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {doc.documentNumber} · {doc.supplier} ·{" "}
                {fmtAmt(total, doc.currency)}
              </p>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="del-to">
                  Delegate to <span className="text-destructive">*</span>
                </Label>
                <div className="relative">
                  <Input
                    id="del-to"
                    placeholder="Search colleagues..."
                    value={
                      delegateTo
                        ? (() => {
                            const u = store.state.platformUsers.find(
                              (u) => u.id === delegateTo,
                            );
                            return u ? `${u.firstName} ${u.lastName}` : "";
                          })()
                        : delegateSearch
                    }
                    onChange={(e) => {
                      setDelegateTo("");
                      setDelegateSearch(e.target.value);
                    }}
                    className="border-primary ring-1 ring-primary pr-8"
                    autoComplete="off"
                  />
                  <ChevronRight className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground rotate-90 pointer-events-none" />
                  {!delegateTo &&
                    delegateSearch &&
                    filteredColleagues.length > 0 && (
                      <div className="absolute z-50 mt-1 w-full rounded-md border bg-popover shadow-md">
                        {filteredColleagues.map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-accent text-left"
                            onClick={() => {
                              setDelegateTo(u.id);
                              setDelegateSearch("");
                            }}
                          >
                            <span className="h-6 w-6 rounded-full bg-primary/10 text-primary text-[10px] font-semibold flex items-center justify-center flex-shrink-0">
                              {u.firstName?.[0]}
                              {u.lastName?.[0]}
                            </span>
                            {u.firstName} {u.lastName}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="del-reason" className="text-sm">
                  Reason for delegation{" "}
                  <span className="text-muted-foreground font-normal">
                    (optional)
                  </span>
                </Label>
                <Input
                  id="del-reason"
                  placeholder="e.g. Out of office, conflict of interest..."
                  value={delegateReason}
                  onChange={(e) => setDelegateReason(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="del-until" className="text-sm">
                  Delegation valid until{" "}
                  <span className="text-muted-foreground font-normal">
                    (optional)
                  </span>
                </Label>
                <Input
                  id="del-until"
                  type="date"
                  placeholder="mm/dd/yyyy"
                  value={delegateUntil}
                  onChange={(e) => setDelegateUntil(e.target.value)}
                />
                <p className="text-[11px] text-muted-foreground">
                  Leave blank to delegate indefinitely until actioned.
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setDelegateOpen(false);
                  setDelegateTo("");
                  setDelegateSearch("");
                }}
              >
                Cancel
              </Button>
              <Button
                disabled={!delegateTo}
                onClick={handleDelegate}
                className="gap-1.5"
              >
                <Users2 className="h-4 w-4" />
                Delegate
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Row 2: doc number · supplier on one line */}
        <div className="flex items-baseline gap-1.5 min-w-0">
          <p className="font-mono text-sm font-bold leading-tight tracking-tight flex-shrink-0">
            {doc.documentNumber}
          </p>
          <span className="text-muted-foreground/40 text-xs">·</span>
          <p className="text-xs text-muted-foreground truncate">
            {doc.supplier}
          </p>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="px-4 py-3 space-y-3">
          {/* ── Compact metadata grid ── */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
            {[
              ["Type", doc.type],
              ["Entity", doc.entityCode ?? "—"],
              ["Currency", doc.currency],
              ["Doc date", doc.documentDate],
              ["Due date", doc.dueDate],
              doc.isPO ? ["PO ref", doc.poNumber ?? "—"] : null,
            ]
              .filter(Boolean)
              .map(([label, value]) => (
                <div key={label as string} className="flex flex-col">
                  <span className="text-[9px] uppercase tracking-widest text-muted-foreground/60 leading-none">
                    {label}
                  </span>
                  <span
                    className="font-mono mt-0.5 truncate"
                    title={value as string}
                  >
                    {value}
                  </span>
                </div>
              ))}
          </div>

          {/* ── Lines section ── */}
          <div>
            <p className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground mb-2">
              {linesSectionLabel}
            </p>

            {groupedLines && groupedLines.length > 0 ? (
              /* Grouped view: each dimension group gets a card */
              <div className="space-y-2">
                {groupedLines.map(({ group, lines, subtotal }) => (
                  <div
                    key={group.id}
                    className="rounded-md border border-border bg-card"
                  >
                    {/* Group header */}
                    <div className="flex items-center justify-between px-3 py-1.5 border-b border-border/60 bg-muted/40 rounded-t-md">
                      <div className="flex items-center gap-2 min-w-0">
                        <Badge
                          variant="outline"
                          className="text-[10px] font-mono flex-shrink-0 no-default-hover-elevate no-default-active-elevate"
                        >
                          {group.groupValue}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground truncate">
                          {DIMENSION_LABEL[group.dimension]}
                          {group.ownerEmail &&
                            ` · ${group.ownerEmail
                              .split("@")[0]
                              .replace(".", " ")
                              .replace(/\b\w/g, (c) => c.toUpperCase())}`}
                        </span>
                      </div>
                      <span className="text-[10px] text-muted-foreground flex-shrink-0 ml-2">
                        {lines.length} line{lines.length !== 1 ? "s" : ""}
                      </span>
                    </div>
                    {/* Lines within group */}
                    <div className="px-3 py-1.5 space-y-0.5">
                      {lines.map((l) => (
                        <div
                          key={l.id}
                          className="flex items-baseline justify-between gap-2 py-[2px]"
                        >
                          <span className="text-[10px] text-muted-foreground w-5 flex-shrink-0 tabular-nums">
                            {l.lineNumber}.
                          </span>
                          <span
                            className="text-[11px] flex-1 truncate"
                            title={l.description}
                          >
                            {l.description}
                          </span>
                          <span className="text-[11px] font-mono tabular-nums flex-shrink-0">
                            {fmtAmtShort(l.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                    {/* Group subtotal */}
                    <div className="flex items-center justify-between px-3 py-1.5 border-t border-border/60 bg-muted/20 rounded-b-md">
                      <span className="text-[9px] uppercase tracking-widest text-muted-foreground/70">
                        Subtotal
                      </span>
                      <span className="text-[11px] font-mono font-semibold tabular-nums">
                        {fmtAmt(subtotal, doc.currency)}
                      </span>
                    </div>
                  </div>
                ))}

                {/* Scope total + doc total */}
                <div className="rounded-md border border-border px-3 py-2 bg-muted/30 space-y-1">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[10px] uppercase tracking-widest text-muted-foreground/70">
                      Your scope
                    </span>
                    <span className="font-mono font-bold text-sm">
                      {fmtAmt(assignedTotal, doc.currency)}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-[9px] uppercase tracking-widest text-muted-foreground/50">
                      Invoice total
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {fmtAmt(total, doc.currency)}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              /* Non-grouped / full-doc view */
              <div className="rounded-md border border-border">
                <div className="px-3 py-1.5 space-y-0.5">
                  {(task.scope === "document_lines"
                    ? assignedLines
                    : doc.lines
                  ).map((l) => (
                    <div
                      key={l.id}
                      className="flex items-baseline justify-between gap-2 py-[2px]"
                    >
                      <span className="text-[10px] text-muted-foreground w-5 flex-shrink-0 tabular-nums">
                        {l.lineNumber}.
                      </span>
                      <span
                        className="text-[11px] flex-1 truncate"
                        title={l.description}
                      >
                        {l.description}
                      </span>
                      {l.costCenter && (
                        <span className="text-[9px] text-muted-foreground/60 flex-shrink-0">
                          {l.costCenter}
                        </span>
                      )}
                      <span className="text-[11px] font-mono tabular-nums flex-shrink-0">
                        {fmtAmtShort(l.amount)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex items-baseline justify-between px-3 py-1.5 border-t border-border bg-muted/30 rounded-b-md">
                  <span className="text-[9px] uppercase tracking-widest text-muted-foreground/70">
                    {task.scope === "document_lines"
                      ? "Assigned total"
                      : "Total"}
                  </span>
                  <span className="font-mono font-bold text-sm">
                    {fmtAmt(
                      task.scope === "document_lines" ? assignedTotal : total,
                      doc.currency,
                    )}
                  </span>
                </div>
                {task.scope === "document_lines" && (
                  <div className="flex items-baseline justify-between px-3 py-1 border-t border-border/40">
                    <span className="text-[9px] uppercase tracking-widest text-muted-foreground/50">
                      Invoice total
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {fmtAmt(total, doc.currency)}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ── Open exceptions ── */}
          {openExceptions.length > 0 && (
            <div className="rounded border border-amber-200 bg-amber-50 dark:bg-amber-950/20 px-3 py-2">
              <p className="text-xs font-medium text-amber-700 dark:text-amber-400 flex items-center gap-1">
                <AlertTriangle className="h-3.5 w-3.5" />{" "}
                {openExceptions.length} open exception
                {openExceptions.length > 1 ? "s" : ""}
              </p>
              <ul className="mt-1 space-y-0">
                {openExceptions.slice(0, 3).map((e) => (
                  <li key={e.id} className="text-[11px] text-amber-700/80">
                    · {e.reason}
                    {e.affectedLineNumber
                      ? ` (line ${e.affectedLineNumber})`
                      : ""}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* ── Claim banner ── */}
          <ClaimBanner
            view={view}
            actingUserId={actingUserId}
            onClaim={handleClaim}
            userLabel={store.userLabel}
          />

          {/* ── Comment / rejection reason ── scrolls with content ── */}
          <div>
            <div className="flex items-baseline justify-between mb-1">
              <p className="text-[9px] uppercase tracking-widest text-muted-foreground/60">
                Comment / rejection reason
              </p>
              {reasonError && (
                <p className="text-[9px] text-destructive font-medium">
                  Required to reject
                </p>
              )}
            </div>
            <Textarea
              ref={reasonRef}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (e.target.value.trim()) setReasonError(false);
              }}
              placeholder="Reason for return"
              rows={2}
              disabled={!canAct}
              className={`text-xs resize-none transition-colors ${reasonError ? "border-destructive ring-1 ring-destructive focus-visible:ring-destructive" : ""}`}
              data-testid="input-approve-comment"
            />
          </div>
        </div>
      </ScrollArea>

      {/* ── Action buttons — always pinned at bottom ── */}
      <div className="border-t bg-background px-4 pt-3 pb-3 flex-shrink-0">
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1 text-destructive border-destructive/30 hover:bg-red-50 hover:border-destructive text-sm h-10 font-medium gap-1.5"
            onClick={handleReject}
            disabled={!canAct}
            data-testid="button-reject-document"
          >
            <XCircle className="h-4 w-4" /> Reject
          </Button>
          <Button
            className="flex-1 bg-green-600 hover:bg-green-700 text-white text-sm h-10 font-semibold gap-1.5"
            onClick={handleApprove}
            disabled={!canAct}
            data-testid="button-approve-document"
          >
            <CheckCircle2 className="h-4 w-4" /> Approve
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main workspace
// ─────────────────────────────────────────────────────────────────────────────

interface ApprovalsWorkspaceProps {
  actingUserId: string;
  onActingUserChange: (id: string) => void;
}

export default function ApprovalsWorkspace({
  actingUserId,
  onActingUserChange,
}: ApprovalsWorkspaceProps) {
  const store = useApprovalStore();
  const { state } = store;

  const views = useMemo(
    () => buildTaskViews(state, actingUserId),
    [state, actingUserId],
  );

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [scopeFilter, setScopeFilter] = useState<
    "all" | "full_document" | "document_lines"
  >("all");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return views.filter((v) => {
      if (scopeFilter !== "all" && v.task.scope !== scopeFilter) return false;
      if (!q) return true;
      return (
        v.doc.documentNumber.toLowerCase().includes(q) ||
        v.doc.supplier.toLowerCase().includes(q)
      );
    });
  }, [views, search, scopeFilter]);

  useEffect(() => {
    if (selectedTaskId && filtered.some((v) => v.key === selectedTaskId))
      return;
    setSelectedTaskId(filtered[0]?.key ?? null);
  }, [filtered, selectedTaskId]);

  const selected = filtered.find((v) => v.key === selectedTaskId) ?? null;
  const actingUser: PlatformUser | undefined = engine.userById(
    state,
    actingUserId,
  );

  const groupNameLookup = (
    groupId: string | null | undefined,
  ): string | undefined => {
    if (!groupId) return undefined;
    return state.userGroups?.find((g) => g.id === groupId)?.name;
  };

  return (
    <div data-testid="approvals-workspace" className="h-full">
      {/* Two-panel layout — grid owns the height; both cards fill it */}
      <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-4 h-full min-h-[400px]">
        {/* Left pane — invoice list */}
        <Card className="border-border flex flex-col overflow-hidden h-full">
          <CardContent className="p-3 flex flex-col gap-2 h-full overflow-hidden">
            <div className="relative flex-shrink-0">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search document or supplier…"
                className="pl-8 h-9"
                data-testid="input-task-search"
              />
            </div>
            <div className="flex gap-1 flex-shrink-0">
              {(["all", "full_document", "document_lines"] as const).map(
                (s) => (
                  <button
                    key={s}
                    onClick={() => setScopeFilter(s)}
                    className={`text-xs px-2.5 py-1 rounded-md border transition-colors ${
                      scopeFilter === s
                        ? "border-primary text-primary bg-primary/5"
                        : "border-border text-muted-foreground hover-elevate"
                    }`}
                    data-testid={`filter-${s}`}
                  >
                    {s === "all"
                      ? "All"
                      : s === "full_document"
                        ? "Full doc"
                        : "Line scope"}
                  </button>
                ),
              )}
            </div>

            <ScrollArea className="flex-1">
              <div className="space-y-2 pr-1">
                {filtered.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Inbox className="h-8 w-8 text-muted-foreground/40 mb-2" />
                    <p className="text-sm font-medium">No approval tasks</p>
                    <p className="text-xs text-muted-foreground mt-1 max-w-[220px]">
                      {views.length === 0
                        ? `${actingUser?.name ?? "This user"} has no pending approvals.`
                        : "No tasks match your search or filter."}
                    </p>
                  </div>
                ) : (
                  filtered.map((v) => (
                    <TaskListItem
                      key={v.key}
                      view={v}
                      active={v.key === selectedTaskId}
                      onSelect={() => setSelectedTaskId(v.key)}
                      total={store.documentTotal(v.doc)}
                      userLabel={store.userLabel}
                      actingUserId={actingUserId}
                    />
                  ))
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Right pane — detail panel */}
        <Card className="border-border flex flex-col overflow-hidden h-full">
          {selected ? (
            <TaskDetailPanel
              key={selected.key}
              view={selected}
              actingUserId={actingUserId}
              onDone={() => setSelectedTaskId(null)}
              groupNameLookup={groupNameLookup}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
              <FileText className="h-10 w-10 text-muted-foreground/30 mb-3" />
              <p className="text-sm font-medium">Select a task</p>
              <p className="text-xs text-muted-foreground mt-1 max-w-[200px]">
                Choose an approval task from the list to review and decide.
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
