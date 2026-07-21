import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  ExternalLink,
  ChevronRight,
  Building2,
} from "lucide-react";
import { useApprovalStore } from "@/context/ApprovalStoreContext";
import { tasksForUser } from "@/approval/engine";
import type { ApprovalState, ApprovalTask } from "@/approval/engine";

export interface TaskView {
  task: ApprovalTask;
}

export function buildTaskViews(state: ApprovalState, userId: string): TaskView[] {
  return tasksForUser(state, userId).map((task) => ({ task }));
}

interface ApprovalsWorkspaceProps {
  actingUserId: string;
  onActingUserChange: (id: string) => void;
}

function urgencyBadge(urgency: ApprovalTask["urgency"]) {
  if (urgency === "overdue")
    return (
      <Badge
        className="text-[10px] bg-destructive/10 text-destructive border border-destructive/30 no-default-hover-elevate no-default-active-elevate"
        data-testid="badge-urgency-overdue"
      >
        <AlertTriangle className="h-2.5 w-2.5 mr-1" />
        Overdue
      </Badge>
    );
  if (urgency === "today")
    return (
      <Badge
        className="text-[10px] bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 no-default-hover-elevate no-default-active-elevate"
        data-testid="badge-urgency-today"
      >
        <Clock className="h-2.5 w-2.5 mr-1" />
        Due Today
      </Badge>
    );
  return null;
}

function categoryLabel(cat: ApprovalTask["category"]) {
  if (cat === "po-backed") return "PO-Backed";
  if (cat === "non-po") return "Non-PO";
  return "Credit Note";
}

function confidenceColor(score?: number) {
  if (score === undefined) return "text-muted-foreground";
  if (score >= 85) return "text-green-600 dark:text-green-400";
  if (score >= 65) return "text-amber-600 dark:text-amber-400";
  return "text-destructive";
}

export default function ApprovalsWorkspace({
  actingUserId,
}: ApprovalsWorkspaceProps) {
  const { state } = useApprovalStore();
  const views = buildTaskViews(state, actingUserId);
  const [decided, setDecided] = useState<Record<string, "approved" | "rejected">>({});

  const pending = views.filter((v) => !decided[v.task.id]);
  const done = views.filter((v) => !!decided[v.task.id]);

  if (views.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center h-full text-center gap-3 text-muted-foreground py-20"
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
    <div className="h-full overflow-y-auto space-y-3" data-testid="approvals-workspace">
      {pending.map(({ task }) => (
        <Card
          key={task.id}
          className="hover-elevate"
          data-testid={`card-approval-task-${task.id}`}
        >
          <CardContent className="p-4">
            <div className="flex items-start gap-4 flex-wrap">
              {/* Left: invoice info */}
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className="font-mono text-sm font-semibold"
                    data-testid={`text-invoice-number-${task.id}`}
                  >
                    {task.invoiceNumber}
                  </span>
                  {urgencyBadge(task.urgency)}
                  <Badge
                    variant="outline"
                    className="text-[10px] no-default-hover-elevate no-default-active-elevate"
                  >
                    {categoryLabel(task.category)}
                  </Badge>
                </div>

                <p
                  className="text-sm text-foreground font-medium truncate"
                  data-testid={`text-vendor-${task.id}`}
                >
                  {task.vendor}
                </p>

                <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                  <span className="flex items-center gap-1">
                    <Building2 className="h-3 w-3" />
                    {task.entity}
                  </span>
                  <span>·</span>
                  <span>{task.costCenter}</span>
                  <span>·</span>
                  <span>Received {task.receivedAt.split(" ")[0]}</span>
                  <span>·</span>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="cursor-default">
                        Due {task.dueBy.split(" ")[0]}
                      </span>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="text-xs">
                      SLA deadline: {task.dueBy}
                    </TooltipContent>
                  </Tooltip>
                </div>
              </div>

              {/* Center: amount + confidence */}
              <div className="text-right flex-shrink-0 space-y-1">
                <p
                  className="text-lg font-bold"
                  data-testid={`text-amount-${task.id}`}
                >
                  ${task.amount.toLocaleString()}
                </p>
                <p className="text-[11px] text-muted-foreground">{task.currency}</p>
                {task.confidence !== undefined && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <p
                        className={`text-[11px] font-medium cursor-default ${confidenceColor(task.confidence)}`}
                        data-testid={`text-confidence-${task.id}`}
                      >
                        {task.confidence}% match
                      </p>
                    </TooltipTrigger>
                    <TooltipContent side="left" className="text-xs max-w-[200px]">
                      AI confidence score based on 3-way match and historical patterns.
                    </TooltipContent>
                  </Tooltip>
                )}
              </div>

              {/* Right: actions */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <Link href={`/invoices/${task.invoiceNumber}`}>
                  <Button
                    variant="outline"
                    size="sm"
                    data-testid={`button-open-invoice-${task.id}`}
                  >
                    <ExternalLink className="h-3.5 w-3.5 mr-1" />
                    Review
                    <ChevronRight className="h-3.5 w-3.5 ml-0.5" />
                  </Button>
                </Link>
                <Button
                  size="sm"
                  className="bg-green-600 text-white"
                  onClick={() =>
                    setDecided((d) => ({ ...d, [task.id]: "approved" }))
                  }
                  data-testid={`button-approve-${task.id}`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                  Approve
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-destructive/40 text-destructive"
                  onClick={() =>
                    setDecided((d) => ({ ...d, [task.id]: "rejected" }))
                  }
                  data-testid={`button-reject-${task.id}`}
                >
                  <XCircle className="h-3.5 w-3.5 mr-1" />
                  Reject
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      {done.length > 0 && (
        <div className="pt-2 space-y-2">
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
            Decided this session
          </p>
          {done.map(({ task }) => (
            <Card
              key={task.id}
              className="opacity-60"
              data-testid={`card-decided-${task.id}`}
            >
              <CardContent className="p-3 flex items-center gap-3">
                {decided[task.id] === "approved" ? (
                  <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
                ) : (
                  <XCircle className="h-4 w-4 text-destructive flex-shrink-0" />
                )}
                <span className="font-mono text-sm">{task.invoiceNumber}</span>
                <span className="text-sm text-muted-foreground flex-1 truncate">
                  {task.vendor}
                </span>
                <Badge
                  className={`text-[10px] no-default-hover-elevate no-default-active-elevate ${
                    decided[task.id] === "approved"
                      ? "bg-green-600 text-white"
                      : "bg-destructive text-white"
                  }`}
                >
                  {decided[task.id] === "approved" ? "Approved" : "Rejected"}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
