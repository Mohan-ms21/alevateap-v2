import { useState, useMemo, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  ExternalLink,
  MoreHorizontal,
  Users,
  Lock,
  FileText,
  GitFork,
  MessageSquare,
  Users2,
  ChevronRight,
  Search,
  Hand,
  Info,
  CheckSquare,
  Square,
  AlertCircle,
  FastForward,
  UserPlus,
  SkipForward,
  Building2,
  Layers,
  MinusCircle,
  RefreshCw,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useApprovalStore } from "@/context/ApprovalStoreContext";
import {
  tasksForUser,
  documentById,
  scopeLabel,
  assignmentPillLabel,
} from "@/approval/engine";
import type {
  ApprovalState,
  ApprovalTask,
  ApprovalDocument,
  ChainEntry,
  ProtoAllocation,
  ProtoApprovalLevel,
  ProtoAssignment,
  AllocationDecisionStatus,
} from "@/approval/engine";

// ─── Re-exported types (consumed by Approvals.tsx) ───────────────────────────
export interface TaskView {
  task: ApprovalTask;
}

export function buildTaskViews(
  state: ApprovalState,
  userId: string,
): TaskView[] {
  return tasksForUser(state, userId).map((task) => ({ task }));
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function fmtAmt(n: number, currency = "USD") {
  return `${currency} ${n.toLocaleString("en-US", { minimumFractionDigits: 0 })}`;
}

function fmtNum(n: number) {
  return n.toLocaleString("en-US", { minimumFractionDigits: 0 });
}

function slaBadge(task: ApprovalTask) {
  const cls =
    task.slaUrgency === "overdue"
      ? "bg-red-50 dark:bg-red-950/20 text-destructive border border-red-200 dark:border-red-800"
      : task.slaUrgency === "warning"
        ? "bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800"
        : "bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800";
  const Icon = task.slaUrgency === "overdue" ? AlertTriangle : Clock;
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${cls}`}
    >
      <Icon className="h-3 w-3" />
      {task.slaLabel}
    </span>
  );
}

function scopeBadge(task: ApprovalTask) {
  const bg =
    task.scope === "full_document"
      ? "bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800"
      : task.scope === "cost_center"
        ? "bg-violet-50 dark:bg-violet-950/20 text-violet-700 dark:text-violet-400 border border-violet-200 dark:border-violet-800"
        : task.scope === "gl_account"
          ? "bg-teal-50 dark:bg-teal-950/20 text-teal-700 dark:text-teal-400 border border-teal-200 dark:border-teal-800"
          : "bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800";
  const Icon =
    task.scope === "full_document" ? FileText : GitFork;
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${bg}`}
    >
      <Icon className="h-3 w-3" />
      {scopeLabel(task)}
    </span>
  );
}

// Allocation status display helpers
function allocStatusIcon(status: AllocationDecisionStatus) {
  switch (status) {
    case "approved":
      return <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />;
    case "rejected":
      return <XCircle className="h-4 w-4 text-destructive flex-shrink-0" />;
    case "skipped":
      return <SkipForward className="h-4 w-4 text-muted-foreground flex-shrink-0" />;
    case "invalidated":
      return <MinusCircle className="h-4 w-4 text-amber-500 flex-shrink-0" />;
    case "superseded":
      return <RefreshCw className="h-4 w-4 text-muted-foreground flex-shrink-0" />;
    case "bypassed":
      return <FastForward className="h-4 w-4 text-muted-foreground flex-shrink-0" />;
    case "waiting":
      return <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />;
    default:
      return <Square className="h-4 w-4 text-muted-foreground flex-shrink-0" />;
  }
}

function allocStatusBadge(status: AllocationDecisionStatus) {
  switch (status) {
    case "approved":
      return <Badge className="bg-green-600 text-xs h-5">Approved</Badge>;
    case "rejected":
      return <Badge variant="destructive" className="text-xs h-5">Rejected</Badge>;
    case "skipped":
      return <Badge variant="secondary" className="text-xs h-5">Skipped</Badge>;
    case "invalidated":
      return <Badge className="bg-amber-500 text-xs h-5">Invalidated</Badge>;
    case "superseded":
      return <Badge variant="secondary" className="text-xs h-5">Superseded</Badge>;
    case "bypassed":
      return <Badge variant="secondary" className="text-xs h-5">Bypassed</Badge>;
    case "waiting":
      return <Badge variant="outline" className="text-muted-foreground text-xs h-5">Waiting</Badge>;
    default:
      return <Badge variant="outline" className="text-xs h-5">Pending</Badge>;
  }
}

function assignmentStatusBadge(status: AllocationDecisionStatus) {
  switch (status) {
    case "approved":
      return <span className="inline-flex items-center gap-1 text-xs text-green-700 dark:text-green-400"><CheckCircle2 className="h-3 w-3" />Approved</span>;
    case "rejected":
      return <span className="inline-flex items-center gap-1 text-xs text-destructive"><XCircle className="h-3 w-3" />Rejected</span>;
    case "skipped":
      return <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><SkipForward className="h-3 w-3" />Skipped</span>;
    case "bypassed":
      return <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><FastForward className="h-3 w-3" />Bypassed</span>;
    case "unassigned":
      return <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><MinusCircle className="h-3 w-3" />Unassigned</span>;
    case "waiting":
      return <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Clock className="h-3 w-3" />Waiting</span>;
    default:
      return <span className="inline-flex items-center gap-1 text-xs text-primary"><Clock className="h-3 w-3" />Pending</span>;
  }
}

// Compact approval chain mini-viz (used in TaskCard)
function ChainViz({ chain }: { chain: ChainEntry[] }) {
  return (
    <div className="flex items-center gap-0.5 flex-wrap">
      {chain.map((entry, i) => {
        const isApproved = entry.status === "approved";
        const isCurrent = entry.status === "current";
        const isFuture = entry.status === "future";
        const isGroup = entry.status === "pending_group";

        const bubble =
          isFuture ? (
            <Tooltip key={i}>
              <TooltipTrigger asChild>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full border border-dashed">
                  {entry.label}
                </span>
              </TooltipTrigger>
              <TooltipContent className="text-xs">{entry.name}</TooltipContent>
            </Tooltip>
          ) : (
            <Tooltip key={i}>
              <TooltipTrigger asChild>
                <span
                  className={`inline-flex items-center justify-center h-6 w-6 rounded-full text-xs font-bold border-2 cursor-default ${
                    isApproved
                      ? "border-green-500 bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400"
                      : isCurrent
                        ? "border-primary bg-primary text-primary-foreground"
                        : isGroup
                          ? "border-amber-400 bg-amber-50 dark:bg-amber-950/20 text-amber-700"
                          : "border-muted bg-muted text-muted-foreground"
                  }`}
                >
                  {isApproved ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    entry.label.slice(0, 2)
                  )}
                </span>
              </TooltipTrigger>
              <TooltipContent className="text-xs">
                <p className="font-medium">{entry.name}</p>
                {entry.timestamp && (
                  <p className="text-muted-foreground">{entry.timestamp}</p>
                )}
              </TooltipContent>
            </Tooltip>
          );

        return (
          <span key={i} className="flex items-center gap-0.5">
            {bubble}
            {i < chain.length - 1 && (
              <ChevronRight className="h-3 w-3 text-muted-foreground/50 flex-shrink-0" />
            )}
          </span>
        );
      })}
    </div>
  );
}

// ─── Task list card ───────────────────────────────────────────────────────────
function TaskCard({
  task,
  doc,
  selected,
  onSelect,
}: {
  task: ApprovalTask;
  doc: ApprovalDocument;
  selected: boolean;
  onSelect: () => void;
}) {
  const claimedByMe = task.claimedByUserId != null;
  const isUnclaimed = task.isGroupTask && !task.claimedByUserId;
  const hasAllocations = (task.protoAllocations?.length ?? 0) > 0;
  const pendingAllocCount = task.protoAllocations?.filter((a) => a.status === "pending").length ?? 0;

  return (
    <div
      onClick={onSelect}
      className={`rounded-lg border cursor-pointer transition-all p-3 space-y-2 ${
        selected
          ? "border-primary bg-primary/5"
          : "border-border hover-elevate"
      }`}
      data-testid={`card-task-${task.id}`}
    >
      {/* Row 1: Invoice number + amount */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-mono text-sm font-semibold truncate">
            {doc.invoiceNumber}
          </p>
          <p className="text-sm font-medium text-foreground truncate">
            {doc.vendor}
          </p>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-sm font-bold">
            {doc.currency} {doc.totalAmount.toLocaleString()}
          </p>
          {task.scopeAmount !== undefined &&
            task.scopeAmount !== doc.totalAmount && (
              <p className="text-xs text-muted-foreground">
                {doc.currency} {task.scopeAmount.toLocaleString()} scope
              </p>
            )}
        </div>
      </div>

      {/* Row 2: Scope + SLA + allocations badges */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {scopeBadge(task)}
        {slaBadge(task)}
        {hasAllocations && (
          <span className="text-xs text-orange-700 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-800 rounded-full px-2 py-0.5 inline-flex items-center gap-1">
            <Layers className="h-3 w-3" />
            {pendingAllocCount > 0 ? `${pendingAllocCount} pending alloc` : "Allocations"}
          </span>
        )}
      </div>

      {/* Row 3: Due date */}
      <p className="text-xs text-muted-foreground">Due {doc.dueDate}</p>

      {/* Row 4: Group task status badges */}
      {task.isGroupTask && (
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="inline-flex items-center gap-1 text-xs text-violet-700 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/20 border border-violet-200 dark:border-violet-800 rounded-full px-2 py-0.5">
            <Users className="h-3 w-3" />
            {task.groupName ?? "Group task"}
          </span>
          {claimedByMe && (
            <span className="inline-flex items-center gap-1 text-xs text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-full px-2 py-0.5">
              <Lock className="h-3 w-3" />
              Assigned to me
            </span>
          )}
          {isUnclaimed && (
            <span className="inline-flex items-center gap-1 text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-full px-2 py-0.5">
              Unassigned
            </span>
          )}
        </div>
      )}

    </div>
  );
}

// ─── Compact chain panel ──────────────────────────────────────────────────────
type AllocDecision = "approve" | "reject" | null;

function ProtoChainPanel({
  levels,
  taskId,
}: {
  levels: ProtoApprovalLevel[];
  taskId: string;
}) {
  const { skipProtoAssignment } = useApprovalStore();
  const { toast } = useToast();
  const [skipTarget, setSkipTarget] = useState<ProtoAssignment | null>(null);
  const [skipReason, setSkipReason] = useState("");

  const handleSkipConfirm = () => {
    if (!skipTarget) return;
    skipProtoAssignment(taskId, skipTarget.id);
    toast({ title: "Approval skipped", description: `${skipTarget.assigneeName}'s approval has been skipped.` });
    setSkipTarget(null);
    setSkipReason("");
  };

  return (
    <>
      <div className="space-y-1.5">
        {levels.map((lvl) => {
          const levelStatusCls =
            lvl.status === "approved"
              ? "border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-950/10"
              : lvl.status === "active"
                ? "border-primary/30 bg-primary/5"
                : lvl.status === "skipped" || lvl.status === "bypassed"
                  ? "border-border/40 bg-muted/20 opacity-60"
                  : "border-border/30 bg-transparent";

          return (
            <div key={lvl.level} className={`rounded-md border ${levelStatusCls}`}>
              {/* Level header */}
              <div className="flex items-center gap-2 px-3 py-2 border-b border-inherit">
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                    lvl.status === "approved"
                      ? "bg-green-600 text-white"
                      : lvl.status === "active"
                        ? "bg-primary text-primary-foreground"
                        : lvl.status === "skipped" || lvl.status === "bypassed"
                          ? "bg-muted text-muted-foreground"
                          : "bg-muted/50 text-muted-foreground"
                  }`}
                >
                  {lvl.status === "approved" ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    lvl.level
                  )}
                </div>
                <span className="text-sm font-medium">Level {lvl.level}</span>
                {lvl.manuallyAdded && (
                  <Badge variant="outline" className="text-xs h-5 ml-auto border-amber-300 text-amber-700 dark:border-amber-700 dark:text-amber-400">
                    Added
                  </Badge>
                )}
                {lvl.status === "skipped" && (
                  <Badge variant="secondary" className="text-xs h-5 ml-auto">Skipped</Badge>
                )}
                {lvl.status === "bypassed" && (
                  <Badge variant="secondary" className="text-xs h-5 ml-auto">Bypassed</Badge>
                )}
              </div>

              {/* Assignments */}
              <div className="px-3 py-2.5 space-y-2">
                {lvl.assignments.map((asgn) => (
                  <div key={asgn.id} className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                          asgn.isGroup
                            ? "bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400 border border-violet-200 dark:border-violet-700"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {asgn.isGroup ? <Users className="h-3.5 w-3.5" /> : asgn.assigneeInitials}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-sm font-medium truncate">{asgn.assigneeName}</span>
                          {asgn.isRequired && asgn.status === "waiting" && (
                            <span className="text-xs text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-700 rounded px-1">Required</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {assignmentStatusBadge(asgn.status)}
                          {(asgn.allocCount !== undefined) && (
                            <span className="text-xs text-muted-foreground">
                              {asgn.allocCount} alloc{asgn.allocCount !== 1 ? "s" : ""} · {fmtNum(asgn.allocAmount ?? 0)}
                            </span>
                          )}
                          {asgn.timestamp && (
                            <span className="text-xs text-muted-foreground/70">{asgn.timestamp}</span>
                          )}
                        </div>
                        {asgn.rejectionReason && (
                          <p className="text-xs text-destructive mt-0.5 italic">
                            "{asgn.rejectionReason}"
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Skip contextual menu — only for pending assignments */}
                    {asgn.status === "pending" && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0" data-testid={`btn-asgn-menu-${asgn.id}`}>
                            <MoreHorizontal className="h-3.5 w-3.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-44">
                          <DropdownMenuItem className="text-sm gap-2">
                            <MessageSquare className="h-4 w-4 text-muted-foreground" />
                            Send Reminder
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-sm gap-2">
                            <Users2 className="h-4 w-4 text-muted-foreground" />
                            Reassign
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-sm gap-2"
                            onSelect={() => setSkipTarget(asgn)}
                            data-testid={`menu-skip-${asgn.id}`}
                          >
                            <SkipForward className="h-4 w-4 text-muted-foreground" />
                            Skip selected approval
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Skip dialog */}
      <Dialog
        open={skipTarget !== null}
        onOpenChange={(o) => { if (!o) { setSkipTarget(null); setSkipReason(""); } }}
      >
        <DialogContent className="sm:max-w-md" onCloseAutoFocus={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <SkipForward className="h-5 w-5" />
              Skip Selected Approval
            </DialogTitle>
            <DialogDescription>
              Skip {skipTarget?.assigneeName}'s pending approval. This action will be recorded in the audit trail.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 px-3 py-2 text-sm text-amber-800 dark:text-amber-300">
              <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
              Skipping a <strong className="mx-0.5">Required</strong> approval will generate an exception in the audit log.
            </div>
            <div className="space-y-1.5">
              <Label>Reason (required)</Label>
              <Textarea
                placeholder="Explain why this approval is being skipped..."
                className="min-h-[80px] resize-none text-sm"
                value={skipReason}
                onChange={(e) => setSkipReason(e.target.value)}
                data-testid="textarea-skip-reason"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setSkipTarget(null); setSkipReason(""); }}>Cancel</Button>
            <Button
              onClick={handleSkipConfirm}
              disabled={!skipReason.trim()}
              data-testid="button-confirm-skip"
            >
              Skip Approval
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ─── PDF viewer panel ─────────────────────────────────────────────────────────
function MockPdfViewer({ doc }: { doc: ApprovalDocument }) {
  return (
    <div
      className="flex-shrink-0 bg-muted/30 h-full overflow-y-auto flex items-start justify-center p-4"
      style={{ width: "44%" }}
      data-testid="pdf-viewer"
    >
      <div className="w-full max-w-xl bg-white dark:bg-zinc-950 shadow-md rounded-sm border border-border min-h-[600px]">
        {/* PDF Header */}
        <div className="px-8 pt-8 pb-6 border-b border-border/60">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-xl font-bold tracking-wide text-foreground uppercase">
                Invoice
              </div>
              <div className="text-muted-foreground text-sm mt-1 font-mono">
                {doc.invoiceNumber}
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-semibold text-foreground">{doc.vendor}</div>
              <div className="text-xs text-muted-foreground mt-0.5">Supplier</div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-6">
            <div>
              <div className="text-xs uppercase tracking-wide text-muted-foreground/70 mb-0.5">Invoice Date</div>
              <div className="text-sm font-medium">{doc.docDate}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wide text-muted-foreground/70 mb-0.5">Due Date</div>
              <div className="text-sm font-medium">{doc.dueDate}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wide text-muted-foreground/70 mb-0.5">Entity</div>
              <div className="text-sm font-medium">{doc.entity}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wide text-muted-foreground/70 mb-0.5">Currency</div>
              <div className="text-sm font-medium">{doc.currency}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wide text-muted-foreground/70 mb-0.5">Type</div>
              <div className="text-sm font-medium">{doc.docType}</div>
            </div>
            {doc.poRef && (
              <div>
                <div className="text-xs uppercase tracking-wide text-muted-foreground/70 mb-0.5">PO Reference</div>
                <div className="text-sm font-medium font-mono">{doc.poRef}</div>
              </div>
            )}
          </div>
        </div>

        {/* Line items table */}
        <div className="px-8 py-6">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/60">
                <th className="text-left pb-2 font-medium text-xs uppercase tracking-wide text-muted-foreground/70 w-8">#</th>
                <th className="text-left pb-2 font-medium text-xs uppercase tracking-wide text-muted-foreground/70">Description</th>
                <th className="text-left pb-2 font-medium text-xs uppercase tracking-wide text-muted-foreground/70 w-24">GL / CC</th>
                <th className="text-right pb-2 font-medium text-xs uppercase tracking-wide text-muted-foreground/70 w-24">Amount</th>
              </tr>
            </thead>
            <tbody>
              {doc.lines.map((line) => (
                <tr key={line.id} className="border-b border-border/30 last:border-0">
                  <td className="py-2.5 text-muted-foreground">{line.lineNumber}</td>
                  <td className="py-2.5 text-foreground">{line.description}</td>
                  <td className="py-2.5 text-muted-foreground font-mono text-xs">
                    {line.costCenter ?? line.glAccount ?? line.profitCenter ?? "—"}
                  </td>
                  <td className="py-2.5 text-right font-mono font-medium tabular-nums">
                    {fmtNum(line.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-4 pt-4 border-t border-border/60 flex justify-between items-center">
            <span className="text-xs uppercase tracking-wide text-muted-foreground/70">
              Invoice Total
            </span>
            <span className="text-base font-bold tabular-nums">
              {fmtAmt(doc.totalAmount, doc.currency)}
            </span>
          </div>
        </div>

        {/* PDF footer mark */}
        <div className="px-8 pb-6 text-xs text-muted-foreground/40 text-center border-t border-border/30 pt-3 mt-2">
          Source document · {doc.invoiceNumber} · {doc.vendor}
        </div>
      </div>
    </div>
  );
}

// ─── Decision panel (right) ───────────────────────────────────────────────────
function CombinedPanel({
  task,
  doc,
  onDecide,
}: {
  task: ApprovalTask;
  doc: ApprovalDocument;
  onDecide: (decision: "approved" | "rejected") => void;
}) {
  const { claimTask, returnTaskToGroup, bypassRemaining, addProtoApprover } = useApprovalStore();
  const { toast } = useToast();

  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState(false);
  const reasonRef = useRef<HTMLTextAreaElement>(null);

  const [requestInfoOpen, setRequestInfoOpen] = useState(false);
  const [requestQuestion, setRequestQuestion] = useState("");
  const [requestTo, setRequestTo] = useState("supplier");

  const [delegateOpen, setDelegateOpen] = useState(false);
  const [delegateTo, setDelegateTo] = useState("");
  const [delegateReason, setDelegateReason] = useState("");

  const [bypassOpen, setBypassOpen] = useState(false);
  const [bypassReason, setBypassReason] = useState("");

  const [addApproverOpen, setAddApproverOpen] = useState(false);
  const [newApproverName, setNewApproverName] = useState("");
  const [insertAfterLevel, setInsertAfterLevel] = useState("1");

  // Per-allocation decisions
  const [allocDecisions, setAllocDecisions] = useState<Record<string, AllocDecision>>({});

  const claimedByMe = task.claimedByUserId != null;
  const isGroupUnclaimed = task.isGroupTask && !task.claimedByUserId;
  const canAct = !task.isGroupTask || claimedByMe;

  const hasAllocations = (task.protoAllocations?.length ?? 0) > 0;
  const pendingAllocs = task.protoAllocations?.filter((a) => a.status === "pending") ?? [];

  const decidedCount = Object.values(allocDecisions).filter((v) => v !== null).length;
  const approveCount = Object.values(allocDecisions).filter((v) => v === "approve").length;
  const rejectCount = Object.values(allocDecisions).filter((v) => v === "reject").length;
  const allPendingDecided = pendingAllocs.length > 0 && decidedCount === pendingAllocs.length;

  const assignedLines = useMemo(() => {
    if (!task.assignedLineIds) return doc.lines;
    return doc.lines.filter((l) => task.assignedLineIds!.includes(l.id));
  }, [task.assignedLineIds, doc.lines]);
  const scopeTotal = assignedLines.reduce((s, l) => s + l.amount, 0);

  const pillLabel = assignmentPillLabel(task);
  const pillCls =
    task.scope === "full_document"
      ? "bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800"
      : task.scope === "cost_center"
        ? "bg-violet-50 dark:bg-violet-950/20 text-violet-700 dark:text-violet-400 border border-violet-200 dark:border-violet-800"
        : task.scope === "gl_account"
          ? "bg-teal-50 dark:bg-teal-950/20 text-teal-700 dark:text-teal-400 border border-teal-200 dark:border-teal-800"
          : "bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800";

  const handleAssignToMe = () => {
    claimTask(task.id);
    toast({ title: "Assigned to you", description: "You may now submit your decision." });
  };

  const handleReturnToGroup = () => {
    returnTaskToGroup(task.id);
    toast({ title: "Returned to group", description: `Task returned to ${task.groupName ?? "group"}.` });
  };

  const handleApprove = () => {
    if (!canAct) {
      toast({ title: "Assign first", description: "Assign this group task to yourself before submitting.", variant: "destructive" });
      return;
    }
    toast({ title: "Approved", description: `${doc.invoiceNumber} approved.` });
    onDecide("approved");
  };

  const handleReject = () => {
    if (!canAct) {
      toast({ title: "Assign first", description: "Assign this group task to yourself before submitting.", variant: "destructive" });
      return;
    }
    if (!reason.trim()) {
      setReasonError(true);
      reasonRef.current?.focus();
      return;
    }
    toast({ title: "Rejected", description: `${doc.invoiceNumber} returned to AP.` });
    onDecide("rejected");
  };

  const handleSubmitMixed = () => {
    if (!canAct) {
      toast({ title: "Assign first", variant: "destructive" });
      return;
    }
    if (rejectCount > 0 && !reason.trim()) {
      setReasonError(true);
      reasonRef.current?.focus();
      return;
    }
    toast({
      title: "Decision submitted",
      description: `${approveCount} allocation${approveCount !== 1 ? "s" : ""} approved, ${rejectCount} rejected.`,
    });
    onDecide("approved");
  };

  const handleSendRequest = () => {
    toast({ title: "Request sent", description: `Information requested from ${requestTo === "supplier" ? "supplier" : "internal team"}.` });
    setRequestInfoOpen(false);
    setRequestQuestion("");
    setRequestTo("supplier");
  };

  const handleDelegate = () => {
    if (!delegateTo) return;
    toast({ title: "Delegated", description: `Task delegated to ${delegateTo}.` });
    setDelegateOpen(false);
    setDelegateTo("");
    setDelegateReason("");
  };

  const handleBypassConfirm = () => {
    if (!bypassReason.trim()) return;
    bypassRemaining(task.id, bypassReason);
    toast({ title: "Remaining approvals bypassed", description: "All pending and waiting approvals have been bypassed." });
    setBypassOpen(false);
    setBypassReason("");
    onDecide("approved");
  };

  const handleAddApproverConfirm = () => {
    if (!newApproverName.trim()) return;
    const after = parseInt(insertAfterLevel, 10);
    addProtoApprover(task.id, newApproverName.trim(), after);
    toast({ title: "Approver added", description: `${newApproverName} added at Level ${after + 1}.` });
    setAddApproverOpen(false);
    setNewApproverName("");
    setInsertAfterLevel("1");
  };

  const pendingBypassLevels = task.protoLevels?.filter(
    (l) => l.status === "waiting" || (l.status === "active" && l.assignments.some((a) => a.status === "pending"))
  ) ?? [];

  return (
    <div className="flex flex-col h-full overflow-hidden border-l flex-shrink-0" style={{ width: "28%" }}>
      {/* ── Sticky header ── */}
      <div className="flex-shrink-0 border-b bg-background px-5 pt-4 pb-3 space-y-3">
        {/* Row 1: Invoice + vendor + assignment pill + actions */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-base font-bold text-foreground">{doc.invoiceNumber}</span>
              <span className="text-base text-muted-foreground font-medium">{doc.vendor}</span>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-sm font-semibold tabular-nums">
                {fmtAmt(task.scopeAmount !== undefined && task.scopeAmount !== doc.totalAmount ? task.scopeAmount : doc.totalAmount, doc.currency)}
              </span>
              {task.scopeAmount !== undefined && task.scopeAmount !== doc.totalAmount && (
                <span className="text-xs text-muted-foreground tabular-nums">of {fmtAmt(doc.totalAmount, doc.currency)} total</span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <div
                className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${pillCls}`}
                data-testid="badge-assignment-pill"
              >
                {task.scope === "full_document" ? (
                  <FileText className="h-3.5 w-3.5 flex-shrink-0" />
                ) : (
                  <Building2 className="h-3.5 w-3.5 flex-shrink-0" />
                )}
                <span className="truncate max-w-[180px]">{pillLabel}</span>
              </div>
              {slaBadge(task)}
            </div>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <Button
              size="sm"
              variant="outline"
              className="h-8 text-sm gap-1.5"
              onClick={() => window.open(`/invoices/${doc.id}`, "_blank", "noopener,noreferrer")}
              data-testid="button-open-invoice"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" className="h-8 w-8" data-testid="button-doc-actions">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onSelect={() => setTimeout(() => setRequestInfoOpen(true), 100)} className="gap-2 text-sm">
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                  Request Info
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setTimeout(() => setDelegateOpen(true), 100)} className="gap-2 text-sm">
                  <Users2 className="h-4 w-4 text-muted-foreground" />
                  Delegate
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setTimeout(() => setAddApproverOpen(true), 100)} className="gap-2 text-sm" data-testid="menu-add-approver">
                  <UserPlus className="h-4 w-4 text-muted-foreground" />
                  Add Approver
                </DropdownMenuItem>
                {pendingBypassLevels.length > 0 && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onSelect={() => setTimeout(() => setBypassOpen(true), 100)}
                      className="gap-2 text-sm"
                      data-testid="menu-bypass-remaining"
                    >
                      <FastForward className="h-4 w-4 text-muted-foreground" />
                      Bypass Remaining Approvals
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Row 2: Level progress */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all"
              style={{ width: `${(task.currentLevel / task.totalLevels) * 100}%` }}
            />
          </div>
          <span className="text-xs text-muted-foreground flex-shrink-0 tabular-nums">
            Level {task.currentLevel} of {task.totalLevels}
          </span>
        </div>
      </div>

      {/* ── Scrollable body ── */}
      <div className="flex-1 overflow-y-auto">

        {/* ── Decision section ── */}
        <div className="px-4 py-3 space-y-3">

          {/* Group task banner */}
          {isGroupUnclaimed && (
            <div
              className="flex items-center justify-between gap-2 rounded-md border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/20 px-3 py-2.5"
              data-testid="banner-assign"
            >
              <div className="flex items-center gap-2 text-sm text-amber-700 dark:text-amber-400">
                <Users className="h-4 w-4 flex-shrink-0" />
                <span>
                  <span className="font-medium">{task.groupName ?? "Group"}</span> — assign before submitting.
                </span>
              </div>
              <Button
                size="sm"
                className="flex-shrink-0 h-8 text-sm gap-1.5"
                onClick={handleAssignToMe}
                data-testid="button-assign-to-me"
              >
                <Hand className="h-3.5 w-3.5" />
                Assign to me
              </Button>
            </div>
          )}
          {claimedByMe && (
            <div
              className="flex items-center justify-between gap-2 rounded-md border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/20 px-3 py-2.5"
              data-testid="banner-assigned"
            >
              <div className="flex items-center gap-2 text-sm text-green-700 dark:text-green-400">
                <Lock className="h-4 w-4 flex-shrink-0" />
                Assigned to me — you may submit your decision.
              </div>
              <Button
                size="sm"
                variant="ghost"
                className="h-8 text-sm text-muted-foreground"
                onClick={handleReturnToGroup}
                data-testid="button-return-to-group"
              >
                Return to group
              </Button>
            </div>
          )}

          {/* Allocations section */}
          {hasAllocations && (
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
                Allocations &middot; {task.protoAllocations!.length}
              </p>

              {task.protoAllocations!.map((alloc) => {
                const isPending = alloc.status === "pending";
                const decision = allocDecisions[alloc.id] ?? null;

                return (
                  <div
                    key={alloc.id}
                    className={`rounded-md border ${
                      alloc.status === "approved"
                        ? "border-green-200 dark:border-green-800 bg-green-50/30 dark:bg-green-950/10"
                        : alloc.status === "rejected"
                          ? "border-destructive/30 bg-destructive/5"
                          : alloc.status === "invalidated"
                            ? "border-amber-200 dark:border-amber-800 bg-amber-50/30 dark:bg-amber-950/10 opacity-70"
                            : decision === "approve"
                              ? "border-green-300 dark:border-green-700 bg-green-50/50 dark:bg-green-950/20"
                              : decision === "reject"
                                ? "border-destructive/40 bg-destructive/5"
                                : "border-border"
                    }`}
                    data-testid={`row-alloc-${alloc.id}`}
                  >
                    <div className="flex items-start gap-2 p-3">
                      <div className="flex-shrink-0 mt-0.5">
                        {!isPending ? (
                          allocStatusIcon(alloc.status)
                        ) : decision === "approve" ? (
                          <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
                        ) : decision === "reject" ? (
                          <XCircle className="h-4 w-4 text-destructive flex-shrink-0" />
                        ) : (
                          <Square className="h-4 w-4 text-muted-foreground/40 flex-shrink-0" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-muted-foreground">
                                {alloc.number}
                              </span>
                              <span className="text-sm font-medium truncate">{alloc.lineDescription}</span>
                            </div>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-xs text-muted-foreground font-mono">
                                {alloc.costCenter ?? alloc.glAccount ?? ""}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {fmtNum(alloc.amount)} / {fmtNum(alloc.parentLineAmount)}
                              </span>
                            </div>
                          </div>
                          <div className="flex-shrink-0 text-right">
                            <p className="text-sm font-bold tabular-nums">{fmtNum(alloc.amount)}</p>
                            {!isPending && allocStatusBadge(alloc.status)}
                          </div>
                        </div>
                        {alloc.rejectionReason && (
                          <p className="text-xs text-destructive mt-1 italic">
                            "{alloc.rejectionReason}"
                          </p>
                        )}
                        {alloc.timestamp && (
                          <p className="text-xs text-muted-foreground/70 mt-0.5">{alloc.timestamp}</p>
                        )}
                        {isPending && canAct && (
                          <div className="flex items-center gap-1.5 mt-2.5">
                            <Button
                              size="sm"
                              variant={decision === "approve" ? "default" : "outline"}
                              className={`h-7 text-xs gap-1 flex-1 ${decision === "approve" ? "bg-green-600 hover:bg-green-700 border-green-600" : "border-green-300 text-green-700 dark:border-green-700 dark:text-green-400"}`}
                              onClick={() =>
                                setAllocDecisions((d) => ({
                                  ...d,
                                  [alloc.id]: d[alloc.id] === "approve" ? null : "approve",
                                }))
                              }
                              data-testid={`button-alloc-approve-${alloc.id}`}
                            >
                              <CheckSquare className="h-3.5 w-3.5" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant={decision === "reject" ? "destructive" : "outline"}
                              className={`h-7 text-xs gap-1 flex-1 ${decision === "reject" ? "" : "border-red-300 text-destructive dark:border-red-800"}`}
                              onClick={() =>
                                setAllocDecisions((d) => ({
                                  ...d,
                                  [alloc.id]: d[alloc.id] === "reject" ? null : "reject",
                                }))
                              }
                              data-testid={`button-alloc-reject-${alloc.id}`}
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Reject
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {decidedCount > 0 && (
                <div className="flex items-center justify-between text-sm px-1">
                  <span className="text-muted-foreground">
                    {decidedCount} of {pendingAllocs.length} decided
                  </span>
                  <span>
                    {approveCount > 0 && <span className="text-green-600 font-medium mr-2">{approveCount} approve</span>}
                    {rejectCount > 0 && <span className="text-destructive font-medium">{rejectCount} reject</span>}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Rejection / comment reason */}
          {(!hasAllocations || rejectCount > 0) && (
            <div className="space-y-1.5">
              <p className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
                {rejectCount > 0 ? "Rejection Reason" : "Comment / Rejection Reason"}
              </p>
              <Textarea
                ref={reasonRef}
                placeholder={rejectCount > 0 ? "Required for rejected allocations..." : "Reason for return (required for rejection)"}
                className={`min-h-[72px] resize-none text-sm ${reasonError && !reason.trim() ? "border-destructive ring-1 ring-destructive" : ""}`}
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  if (e.target.value.trim()) setReasonError(false);
                }}
                data-testid="textarea-rejection-reason"
              />
              {reasonError && !reason.trim() && (
                <p className="text-sm text-destructive">A rejection reason is required.</p>
              )}
            </div>
          )}

          {/* Approval chain */}
          {task.protoLevels && task.protoLevels.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
                Approval Chain
              </p>
              <ProtoChainPanel levels={task.protoLevels} taskId={task.id} />
            </div>
          )}
        </div>
      </div>

      {/* ── Sticky footer ── */}
      <div className="flex-shrink-0 border-t px-5 py-3 space-y-2">
        {hasAllocations && pendingAllocs.length > 0 ? (
          <div className="space-y-2">
            {!allPendingDecided && (
              <p className="text-sm text-muted-foreground text-center">
                Decide each pending allocation above, then submit.
              </p>
            )}
            {allPendingDecided && (
              <div className="flex items-center gap-2">
                {approveCount > 0 && rejectCount === 0 && (
                  <Button
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white text-sm h-10"
                    onClick={handleSubmitMixed}
                    disabled={!canAct}
                    data-testid="button-approve"
                  >
                    <CheckCircle2 className="h-4 w-4 mr-1.5" />
                    Approve ({approveCount})
                  </Button>
                )}
                {rejectCount > 0 && approveCount === 0 && (
                  <Button
                    variant="outline"
                    className="flex-1 border-destructive/40 text-destructive text-sm h-10"
                    onClick={handleSubmitMixed}
                    disabled={!canAct}
                    data-testid="button-reject"
                  >
                    <XCircle className="h-4 w-4 mr-1.5" />
                    Reject ({rejectCount})
                  </Button>
                )}
                {approveCount > 0 && rejectCount > 0 && (
                  <Button
                    className="flex-1 text-sm h-10"
                    onClick={handleSubmitMixed}
                    disabled={!canAct}
                    data-testid="button-submit-mixed"
                  >
                    <Layers className="h-4 w-4 mr-1.5" />
                    Submit — {approveCount} approve, {rejectCount} reject
                  </Button>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              className="flex-1 border-destructive/40 text-destructive text-sm h-10"
              onClick={handleReject}
              disabled={!canAct}
              data-testid="button-reject"
            >
              <XCircle className="h-4 w-4 mr-1.5" />
              Reject
            </Button>
            <Button
              className="flex-1 bg-green-600 hover:bg-green-700 text-white text-sm h-10"
              onClick={handleApprove}
              disabled={!canAct}
              data-testid="button-approve"
            >
              <CheckCircle2 className="h-4 w-4 mr-1.5" />
              Approve
            </Button>
          </div>
        )}
      </div>

      {/* ── Request Info dialog ── */}
      <Dialog open={requestInfoOpen} onOpenChange={(o) => { setRequestInfoOpen(o); if (!o) document.body.style.pointerEvents = ""; }}>
        <DialogContent className="sm:max-w-md" onCloseAutoFocus={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><MessageSquare className="h-5 w-5" />Request Information</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Direct to</Label>
              <Select value={requestTo} onValueChange={setRequestTo}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="supplier">Supplier</SelectItem>
                  <SelectItem value="internal">Internal Team</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Question / Request <span className="text-destructive">*</span></Label>
              <Textarea
                placeholder="Describe what information you need..."
                className="min-h-[80px] resize-none"
                value={requestQuestion}
                onChange={(e) => setRequestQuestion(e.target.value)}
              />
            </div>
            <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 px-3 py-2 text-sm text-amber-800 dark:text-amber-300">
              <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
              Sending this request will <strong className="mx-0.5">pause the SLA clock</strong> until a response is received.
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRequestInfoOpen(false)}>Cancel</Button>
            <Button onClick={handleSendRequest} disabled={!requestQuestion.trim()} data-testid="button-send-request">Send Request</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Delegate dialog ── */}
      <Dialog open={delegateOpen} onOpenChange={(o) => { setDelegateOpen(o); if (!o) document.body.style.pointerEvents = ""; }}>
        <DialogContent className="sm:max-w-md" onCloseAutoFocus={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Users2 className="h-5 w-5" />Delegate Task</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Delegate To</Label>
              <Select value={delegateTo} onValueChange={setDelegateTo}>
                <SelectTrigger><SelectValue placeholder="Select colleague..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Sarah Chen">Sarah Chen — AP Manager</SelectItem>
                  <SelectItem value="Lisa Patel">Lisa Patel — AP Supervisor</SelectItem>
                  <SelectItem value="Diane Park">Diane Park — Finance Controller</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Reason (optional)</Label>
              <Textarea
                placeholder="e.g. Out of office until next week..."
                className="min-h-[72px] resize-none"
                value={delegateReason}
                onChange={(e) => setDelegateReason(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDelegateOpen(false)}>Cancel</Button>
            <Button onClick={handleDelegate} disabled={!delegateTo} data-testid="button-confirm-delegate">Delegate</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Bypass Remaining Approvals dialog ── */}
      <Dialog open={bypassOpen} onOpenChange={(o) => { setBypassOpen(o); if (!o) setBypassReason(""); }}>
        <DialogContent className="sm:max-w-md" onCloseAutoFocus={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FastForward className="h-5 w-5" />
              Bypass Remaining Approvals
            </DialogTitle>
            <DialogDescription>
              {pendingBypassLevels.length > 0
                ? `This will bypass ${pendingBypassLevels.length} level${pendingBypassLevels.length !== 1 ? "s" : ""} with pending or waiting approvals.`
                : "Bypass all remaining pending and waiting approvals."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 px-3 py-2 text-sm text-amber-800 dark:text-amber-300">
              <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
              Bypassing required approvals will generate an exception and require a business justification.
            </div>
            {pendingBypassLevels.length > 0 && (
              <div className="space-y-1">
                <Label className="text-sm text-muted-foreground">Levels to be bypassed</Label>
                <div className="rounded-md border divide-y">
                  {pendingBypassLevels.map((lvl) => (
                    <div key={lvl.level} className="px-3 py-2 flex items-center justify-between">
                      <span className="text-sm font-medium">Level {lvl.level}</span>
                      <span className="text-sm text-muted-foreground">
                        {lvl.assignments.map((a) => a.assigneeName).join(", ")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="space-y-1.5">
              <Label>Business Justification <span className="text-destructive">*</span></Label>
              <Textarea
                placeholder="Explain why remaining approvals are being bypassed..."
                className="min-h-[80px] resize-none text-sm"
                value={bypassReason}
                onChange={(e) => setBypassReason(e.target.value)}
                data-testid="textarea-bypass-reason"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setBypassOpen(false); setBypassReason(""); }}>Cancel</Button>
            <Button
              onClick={handleBypassConfirm}
              disabled={!bypassReason.trim()}
              data-testid="button-confirm-bypass"
            >
              Bypass Remaining Approvals
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Add Approver dialog ── */}
      <Dialog open={addApproverOpen} onOpenChange={(o) => { setAddApproverOpen(o); if (!o) { setNewApproverName(""); setInsertAfterLevel("1"); } }}>
        <DialogContent className="sm:max-w-md" onCloseAutoFocus={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Add Approver
            </DialogTitle>
            <DialogDescription>
              Insert an additional approver into the approval chain at a specific level.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Approver Name <span className="text-destructive">*</span></Label>
              <Select value={newApproverName} onValueChange={setNewApproverName}>
                <SelectTrigger data-testid="select-approver-name"><SelectValue placeholder="Select approver..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Diane Park">Diane Park — Finance Controller</SelectItem>
                  <SelectItem value="Tom Martinez">Tom Martinez — VP Finance</SelectItem>
                  <SelectItem value="Lisa Miller">Lisa Miller — Budget Director</SelectItem>
                  <SelectItem value="Olivia Garcia">Olivia Garcia — CFO</SelectItem>
                  <SelectItem value="Robert Kim">Robert Kim — Finance Director</SelectItem>
                  <SelectItem value="Sarah Chen">Sarah Chen — AP Manager</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Insert Position</Label>
              <Select value={insertAfterLevel} onValueChange={setInsertAfterLevel}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">Before Level 1 (at the beginning)</SelectItem>
                  {(task.protoLevels ?? []).map((lvl) => (
                    <SelectItem key={lvl.level} value={String(lvl.level)}>
                      After Level {lvl.level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Chain preview */}
            {task.protoLevels && task.protoLevels.length > 0 && (
              <div className="space-y-1.5">
                <Label className="text-sm text-muted-foreground">Current chain preview</Label>
                <div className="flex items-center gap-1.5 flex-wrap text-sm">
                  {task.protoLevels.map((lvl, i) => {
                    const isInsertPoint = parseInt(insertAfterLevel, 10) === lvl.level;
                    return (
                      <div key={lvl.level} className="flex items-center gap-1.5">
                        <span className={`px-2 py-0.5 rounded-full border text-xs ${
                          lvl.status === "approved" ? "bg-green-50 border-green-300 text-green-700 dark:bg-green-950/30 dark:border-green-700 dark:text-green-400"
                            : lvl.status === "active" ? "bg-primary/10 border-primary/40 text-primary"
                            : "bg-muted border-border text-muted-foreground"
                        }`}>
                          {lvl.level}
                        </span>
                        {isInsertPoint && newApproverName && (
                          <>
                            <ChevronRight className="h-3 w-3 text-muted-foreground/40" />
                            <span className="px-2 py-0.5 rounded-full border border-dashed border-amber-400 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 text-xs font-medium">
                              New
                            </span>
                          </>
                        )}
                        {i < task.protoLevels!.length - 1 && (
                          <ChevronRight className="h-3 w-3 text-muted-foreground/40" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddApproverOpen(false)}>Cancel</Button>
            <Button
              onClick={handleAddApproverConfirm}
              disabled={!newApproverName.trim()}
              data-testid="button-confirm-add-approver"
            >
              Add Approver
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Main workspace ───────────────────────────────────────────────────────────
interface ApprovalsWorkspaceProps {
  actingUserId: string;
  onActingUserChange: (id: string) => void;
}

export default function ApprovalsWorkspace({ actingUserId }: ApprovalsWorkspaceProps) {
  const { state, decideTask } = useApprovalStore();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "full_document" | "line_scope" | "allocations">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const views = buildTaskViews(state, actingUserId);

  const filteredViews = useMemo(() => {
    return views.filter(({ task }) => {
      const doc = documentById(state, task.documentId);
      if (!doc) return false;

      const matchesFilter =
        filter === "all"
          ? true
          : filter === "full_document"
            ? task.scope === "full_document"
            : filter === "line_scope"
              ? task.scope !== "full_document"
              : (task.protoAllocations?.length ?? 0) > 0;

      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        doc.invoiceNumber.toLowerCase().includes(q) ||
        doc.vendor.toLowerCase().includes(q);

      return matchesFilter && matchesSearch;
    });
  }, [views, state, filter, search]);

  // Auto-select first task when list changes
  const firstId = filteredViews[0]?.task.id ?? null;
  const effectiveSelected =
    selectedId && filteredViews.some((v) => v.task.id === selectedId)
      ? selectedId
      : firstId;

  const selectedView = filteredViews.find((v) => v.task.id === effectiveSelected);
  const selectedDoc = selectedView
    ? documentById(state, selectedView.task.documentId)
    : null;

  const handleDecide = (taskId: string, decision: "approved" | "rejected") => {
    decideTask(taskId, decision);
    setSelectedId(null);
  };

  if (views.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center h-full gap-3 text-center text-muted-foreground py-20"
        data-testid="empty-queue"
      >
        <CheckCircle2 className="h-10 w-10 text-green-500" />
        <p className="text-sm font-medium">All caught up</p>
        <p className="text-sm max-w-xs">No invoices are pending your approval right now.</p>
      </div>
    );
  }

  return (
    <div className="flex h-full gap-0 overflow-hidden" data-testid="approvals-workspace">
      {/* ── Left: Task list ── */}
      <div className="flex-shrink-0 flex flex-col border-r h-full overflow-hidden" style={{ width: "28%" }}>
        {/* Search + filters */}
        <div className="flex-shrink-0 p-3 border-b space-y-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              className="w-full pl-8 pr-3 h-9 rounded-md border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              data-testid="input-task-search"
            />
          </div>
          <div className="flex items-center gap-1 flex-wrap">
            {(["all", "full_document", "line_scope", "allocations"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`text-xs px-2.5 py-0.5 rounded-full border transition-colors ${
                  filter === f
                    ? "bg-foreground text-background border-foreground"
                    : "bg-background text-muted-foreground border-border hover-elevate"
                }`}
                data-testid={`filter-${f}`}
              >
                {f === "all" ? "All" : f === "full_document" ? "Full doc" : f === "line_scope" ? "Line scope" : "Allocations"}
              </button>
            ))}
          </div>
        </div>

        {/* Task list */}
        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {filteredViews.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No tasks match this filter.</p>
          ) : (
            filteredViews.map(({ task }) => {
              const doc = documentById(state, task.documentId);
              if (!doc) return null;
              return (
                <TaskCard
                  key={task.id}
                  task={task}
                  doc={doc}
                  selected={task.id === effectiveSelected}
                  onSelect={() => setSelectedId(task.id)}
                />
              );
            })
          )}
        </div>
      </div>

      {/* ── Center: PDF viewer (44%) ── */}
      {selectedView && selectedDoc ? (
        <MockPdfViewer doc={selectedDoc} />
      ) : (
        <div
          className="flex-shrink-0 bg-muted/20 flex items-center justify-center h-full text-muted-foreground"
          style={{ width: "44%" }}
        >
          <div className="text-center">
            <FileText className="h-10 w-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Select a task to preview</p>
          </div>
        </div>
      )}

      {/* ── Right: Decision panel (28%) ── */}
      {selectedView && selectedDoc ? (
        <CombinedPanel
          key={selectedView.task.id}
          task={selectedView.task}
          doc={selectedDoc}
          onDecide={(decision) => handleDecide(selectedView.task.id, decision)}
        />
      ) : (
        <div
          className="flex items-center justify-center h-full text-muted-foreground text-sm border-l flex-shrink-0"
          style={{ width: "28%" }}
        >
          Select a task to review
        </div>
      )}
    </div>
  );
}
