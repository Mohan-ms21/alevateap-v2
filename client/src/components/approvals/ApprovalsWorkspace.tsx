import { useState, useMemo, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Hand,
  Users,
  Lock,
  FileText,
  GitFork,
  MessageSquare,
  Users2,
  Info,
  ChevronRight,
  Search,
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
      className={`inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full ${cls}`}
    >
      <Icon className="h-2.5 w-2.5" />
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
    task.scope === "full_document"
      ? FileText
      : task.scope === "cost_center"
        ? GitFork
        : task.scope === "gl_account"
          ? GitFork
          : GitFork;
  return (
    <span
      className={`inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full ${bg}`}
    >
      <Icon className="h-2.5 w-2.5" />
      {scopeLabel(task)}
    </span>
  );
}

// Approval chain visualization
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
                <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded-full border border-dashed">
                  {entry.label}
                </span>
              </TooltipTrigger>
              <TooltipContent className="text-xs">{entry.name}</TooltipContent>
            </Tooltip>
          ) : (
            <Tooltip key={i}>
              <TooltipTrigger asChild>
                <span
                  className={`inline-flex items-center justify-center h-6 w-6 rounded-full text-[10px] font-bold border-2 cursor-default ${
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
              <p className="text-[10px] text-muted-foreground">
                {doc.currency} {task.scopeAmount.toLocaleString()} scope
              </p>
            )}
        </div>
      </div>

      {/* Row 2: Scope + type + entity + SLA badges */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {scopeBadge(task)}
        <span className="text-[10px] text-muted-foreground border border-border rounded-full px-1.5 py-0.5">
          {doc.docType}
        </span>
        <span className="text-[10px] text-muted-foreground border border-border rounded-full px-1.5 py-0.5">
          {doc.entity}
        </span>
        {slaBadge(task)}
      </div>

      {/* Row 3: Doc date / Due date / PO */}
      <p className="text-[10px] text-muted-foreground">
        Doc {doc.docDate} &middot; Due {doc.dueDate}
        {doc.poRef && <> &middot; PO {doc.poRef}</>}
      </p>

      {/* Row 4: Level info */}
      <p className="text-[10px] text-muted-foreground">
        Level {task.currentLevel} of {task.totalLevels} &middot; Rule:{" "}
        {task.ruleName}
      </p>

      {/* Row 5: Group task status badges */}
      {task.isGroupTask && (
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="inline-flex items-center gap-1 text-[10px] text-violet-700 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/20 border border-violet-200 dark:border-violet-800 rounded-full px-1.5 py-0.5">
            <Users className="h-2.5 w-2.5" />
            Group task
          </span>
          {claimedByMe && (
            <span className="inline-flex items-center gap-1 text-[10px] text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-full px-1.5 py-0.5">
              <Lock className="h-2.5 w-2.5" />
              Claimed by you
            </span>
          )}
          {isUnclaimed && (
            <span className="inline-flex items-center gap-1 text-[10px] text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-full px-1.5 py-0.5">
              Unclaimed
            </span>
          )}
        </div>
      )}

      {/* Row 6: Approval chain */}
      <ChainViz chain={task.chain} />
    </div>
  );
}

// ─── Detail panel ─────────────────────────────────────────────────────────────
function DetailPanel({
  task,
  doc,
  onDecide,
}: {
  task: ApprovalTask;
  doc: ApprovalDocument;
  onDecide: (decision: "approved" | "rejected") => void;
}) {
  const { claimTask } = useApprovalStore();
  const { toast } = useToast();

  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState(false);
  const reasonRef = useRef<HTMLTextAreaElement>(null);

  const [requestInfoOpen, setRequestInfoOpen] = useState(false);
  const [requestTo, setRequestTo] = useState("supplier");
  const [requestQuestion, setRequestQuestion] = useState("");

  const [delegateOpen, setDelegateOpen] = useState(false);
  const [delegateTo, setDelegateTo] = useState("");
  const [delegateReason, setDelegateReason] = useState("");

  const claimedByMe = task.claimedByUserId != null;
  const isGroupUnclaimed = task.isGroupTask && !task.claimedByUserId;
  const canAct = !task.isGroupTask || claimedByMe;

  // Lines to show
  const assignedLines = useMemo(() => {
    if (!task.assignedLineIds) return doc.lines;
    return doc.lines.filter((l) => task.assignedLineIds!.includes(l.id));
  }, [task.assignedLineIds, doc.lines]);

  const scopeTotal = assignedLines.reduce((s, l) => s + l.amount, 0);

  const handleClaim = () => {
    claimTask(task.id);
    toast({ title: "Task claimed", description: "You may now submit your decision." });
  };

  const handleApprove = () => {
    if (!canAct) {
      toast({ title: "Claim first", description: "Claim this group task before submitting.", variant: "destructive" });
      return;
    }
    toast({ title: "Approved", description: `${doc.invoiceNumber} approved.` });
    onDecide("approved");
  };

  const handleReject = () => {
    if (!canAct) {
      toast({ title: "Claim first", description: "Claim this group task before submitting.", variant: "destructive" });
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

  // Assignment context pill
  const pillLabel = assignmentPillLabel(task);
  const pillDescription =
    task.scope === "full_document"
      ? "You are reviewing the entire invoice"
      : task.scopeOwnerLabel
        ? `${task.scopeOwnerLabel}`
        : undefined;

  const pillCls =
    task.scope === "full_document"
      ? "bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800"
      : task.scope === "cost_center"
        ? "bg-violet-50 dark:bg-violet-950/20 text-violet-700 dark:text-violet-400 border border-violet-200 dark:border-violet-800"
        : task.scope === "gl_account"
          ? "bg-teal-50 dark:bg-teal-950/20 text-teal-700 dark:text-teal-400 border border-teal-200 dark:border-teal-800"
          : "bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800";

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* ── Sticky header ── */}
      <div className="flex-shrink-0 border-b bg-background px-4 pt-3 pb-3 space-y-2">
        {/* Assignment pill + Open Invoice + menu */}
        <div className="flex items-center justify-between gap-2">
          <div
            className={`inline-flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-full ${pillCls}`}
            data-testid="badge-assignment-pill"
          >
            {task.scope === "full_document" ? (
              <FileText className="h-3.5 w-3.5 flex-shrink-0" />
            ) : (
              <Users2 className="h-3.5 w-3.5 flex-shrink-0" />
            )}
            <span className="font-semibold">{pillLabel}</span>
            {task.scope === "full_document" && pillDescription && (
              <>
                <span className="opacity-40">·</span>
                <span className="font-normal opacity-80">{pillDescription}</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <Button
              size="sm"
              className="gap-1.5"
              onClick={() => window.open(`/invoices/${doc.id}`, "_blank", "noopener,noreferrer")}
              data-testid="button-open-invoice"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open Invoice
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" data-testid="button-doc-actions">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem onSelect={() => setTimeout(() => setRequestInfoOpen(true), 100)} className="gap-2">
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                  Request Info
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setTimeout(() => setDelegateOpen(true), 100)} className="gap-2">
                  <Users2 className="h-4 w-4 text-muted-foreground" />
                  Delegate
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Doc number + vendor */}
        <div>
          <p className="font-mono text-sm font-semibold" data-testid="text-detail-invoice">
            {doc.invoiceNumber}{" "}
            <span className="font-sans font-normal text-muted-foreground">
              {doc.vendor}
            </span>
          </p>
        </div>

        {/* Metadata grid */}
        <div className="grid grid-cols-3 gap-x-4 gap-y-1">
          <div>
            <p className="text-[9px] uppercase tracking-wide text-muted-foreground/70">Type</p>
            <p className="text-xs">{doc.docType}</p>
          </div>
          <div>
            <p className="text-[9px] uppercase tracking-wide text-muted-foreground/70">Entity</p>
            <p className="text-xs">{doc.entity}</p>
          </div>
          <div>
            <p className="text-[9px] uppercase tracking-wide text-muted-foreground/70">Currency</p>
            <p className="text-xs">{doc.currency}</p>
          </div>
          <div>
            <p className="text-[9px] uppercase tracking-wide text-muted-foreground/70">Doc Date</p>
            <p className="text-xs">{doc.docDate}</p>
          </div>
          <div>
            <p className="text-[9px] uppercase tracking-wide text-muted-foreground/70">Due Date</p>
            <p className="text-xs">{doc.dueDate}</p>
          </div>
          {doc.poRef && (
            <div>
              <p className="text-[9px] uppercase tracking-wide text-muted-foreground/70">PO Ref</p>
              <p className="text-xs">{doc.poRef}</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Scrollable body ── */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {/* Lines section */}
        <div>
          {task.scope === "full_document" ? (
            <>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium mb-2">
                All Lines &middot; {doc.lines.length}
              </p>
              <div className="space-y-1">
                {doc.lines.map((line) => (
                  <div
                    key={line.id}
                    className="flex items-center gap-2 text-sm"
                    data-testid={`row-line-${line.id}`}
                  >
                    <span className="text-muted-foreground w-4 flex-shrink-0 text-right">
                      {line.lineNumber}.
                    </span>
                    <span className="flex-1 truncate">{line.description}</span>
                    <span className="text-[10px] text-muted-foreground flex-shrink-0">
                      {line.costCenter ?? line.glAccount ?? line.profitCenter ?? ""}
                    </span>
                    <span className="font-medium flex-shrink-0 tabular-nums">
                      {line.amount.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-2 pt-2 border-t flex items-center justify-between">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Total</p>
                <p className="text-sm font-semibold">
                  {fmtAmt(doc.totalAmount, doc.currency)}
                </p>
              </div>
            </>
          ) : (
            <>
              {/* Line-scoped: show assigned lines grouped */}
              <div className="rounded-md border bg-muted/20 overflow-hidden">
                <div className="flex items-center justify-between px-3 py-2 border-b bg-muted/30">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-medium bg-background border rounded px-1.5 py-0.5">
                      {task.scopeCode}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {scopeLabel(task)} &middot;{" "}
                      {task.scopeOwnerLabel ?? "You"}
                    </span>
                  </div>
                  <span className="text-[10px] text-muted-foreground">
                    {assignedLines.length} line{assignedLines.length !== 1 ? "s" : ""}
                  </span>
                </div>
                <div className="p-3 space-y-1.5">
                  {assignedLines.map((line) => (
                    <div
                      key={line.id}
                      className="flex items-center gap-2 text-sm"
                      data-testid={`row-line-${line.id}`}
                    >
                      <span className="text-muted-foreground w-4 flex-shrink-0 text-right">
                        {line.lineNumber}.
                      </span>
                      <span className="flex-1 truncate">{line.description}</span>
                      <span className="font-medium tabular-nums">
                        {line.amount.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-1 mt-2">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Subtotal</p>
                  <p className="text-xs">
                    {doc.currency} {scopeTotal.toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-semibold">
                    Your Scope
                  </p>
                  <p className="text-sm font-semibold">
                    {doc.currency} {scopeTotal.toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                    Invoice Total
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {doc.currency} {doc.totalAmount.toLocaleString()}
                  </p>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Claim / status banner */}
        {isGroupUnclaimed && (
          <div
            className="flex items-center justify-between gap-2 rounded-md border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/20 px-3 py-2"
            data-testid="banner-claim"
          >
            <div className="flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400">
              <Users className="h-4 w-4 flex-shrink-0" />
              Group task — claim before submitting.
            </div>
            <Button
              size="sm"
              onClick={handleClaim}
              data-testid="button-claim"
            >
              <Hand className="h-3.5 w-3.5 mr-1" />
              Claim
            </Button>
          </div>
        )}
        {claimedByMe && (
          <div
            className="flex items-center gap-2 rounded-md border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/20 px-3 py-2 text-xs text-green-700 dark:text-green-400"
            data-testid="banner-claimed"
          >
            <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
            Claimed by you — you may submit the decision.
          </div>
        )}

        {/* Comment / Rejection reason */}
        <div className="space-y-1.5">
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
            Comment / Rejection Reason
          </p>
          <Textarea
            ref={reasonRef}
            placeholder="Reason for return"
            className={`min-h-[72px] resize-none text-sm ${reasonError && !reason.trim() ? "border-destructive ring-1 ring-destructive" : ""}`}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (e.target.value.trim()) setReasonError(false);
            }}
            data-testid="textarea-rejection-reason"
          />
          {reasonError && !reason.trim() && (
            <p className="text-xs text-destructive">
              A rejection reason is required.
            </p>
          )}
        </div>
      </div>

      {/* ── Sticky footer: Reject + Approve ── */}
      <div className="flex-shrink-0 border-t px-4 py-3 flex items-center gap-3">
        <Button
          variant="outline"
          className="flex-1 border-destructive/40 text-destructive"
          onClick={handleReject}
          disabled={!canAct}
          data-testid="button-reject"
        >
          <XCircle className="h-4 w-4 mr-1.5" />
          Reject
        </Button>
        <Button
          className="flex-1 bg-green-600 hover:bg-green-700 text-white"
          onClick={handleApprove}
          disabled={!canAct}
          data-testid="button-approve"
        >
          <CheckCircle2 className="h-4 w-4 mr-1.5" />
          Approve
        </Button>
      </div>

      {/* ── Request Info dialog ── */}
      <Dialog
        open={requestInfoOpen}
        onOpenChange={(open) => {
          setRequestInfoOpen(open);
          if (!open) document.body.style.pointerEvents = "";
        }}
      >
        <DialogContent className="sm:max-w-md" onCloseAutoFocus={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Request Information
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Direct to</Label>
              <Select value={requestTo} onValueChange={setRequestTo}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="supplier">Supplier</SelectItem>
                  <SelectItem value="internal">Internal Team</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>
                Question / Request <span className="text-destructive">*</span>
              </Label>
              <Textarea
                placeholder="Describe what information you need..."
                className="min-h-[90px] resize-none"
                value={requestQuestion}
                onChange={(e) => setRequestQuestion(e.target.value)}
              />
            </div>
            <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
              <Info className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
              Sending this request will <strong className="mx-0.5">pause the SLA clock</strong> until a response is received.
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRequestInfoOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSendRequest}
              disabled={!requestQuestion.trim()}
              data-testid="button-send-request"
            >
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
        <DialogContent className="sm:max-w-md" onCloseAutoFocus={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users2 className="h-5 w-5" />
              Delegate Task
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Delegate To</Label>
              <Select value={delegateTo} onValueChange={setDelegateTo}>
                <SelectTrigger>
                  <SelectValue placeholder="Select colleague..." />
                </SelectTrigger>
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
            <Button variant="outline" onClick={() => setDelegateOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleDelegate}
              disabled={!delegateTo}
              data-testid="button-confirm-delegate"
            >
              Delegate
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
  const [filter, setFilter] = useState<"all" | "full_document" | "line_scope">("all");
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
            : task.scope !== "full_document";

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
        <p className="text-xs max-w-xs">
          No invoices are pending your approval right now.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full gap-0" data-testid="approvals-workspace">
      {/* ── Left: Task list ── */}
      <div className="w-[380px] flex-shrink-0 flex flex-col border-r h-full">
        {/* Search */}
        <div className="flex-shrink-0 p-3 border-b space-y-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              className="w-full pl-8 pr-3 h-9 rounded-md border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="Search document or supplier..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              data-testid="input-task-search"
            />
          </div>
          {/* Filter pills */}
          <div className="flex items-center gap-1.5">
            {(["all", "full_document", "line_scope"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                  filter === f
                    ? "bg-foreground text-background border-foreground"
                    : "bg-background text-muted-foreground border-border hover-elevate"
                }`}
                data-testid={`filter-${f}`}
              >
                {f === "all" ? "All" : f === "full_document" ? "Full doc" : "Line scope"}
              </button>
            ))}
          </div>
        </div>

        {/* Task list */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {filteredViews.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-8">
              No tasks match this filter.
            </p>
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

      {/* ── Right: Detail panel ── */}
      <div className="flex-1 min-w-0 h-full">
        {selectedView && selectedDoc ? (
          <DetailPanel
            key={selectedView.task.id}
            task={selectedView.task}
            doc={selectedDoc}
            onDecide={(decision) => handleDecide(selectedView.task.id, decision)}
          />
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
            Select a task to review
          </div>
        )}
      </div>
    </div>
  );
}
