import { useState, useMemo, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { useSettings } from "@/context/SettingsContext";
import {
  Clock,
  AlertTriangle,
  UserCog,
  CheckCircle2,
  Building2,
  Sparkles,
  XCircle,
  ExternalLink,
  BookOpen,
  RotateCcw,
  ArrowRight,
  Lock,
  Info,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Link } from "wouter";
import ApprovalsWorkspace, {
  buildTaskViews,
} from "@/components/approvals/ApprovalsWorkspace";
import { useApprovalStore } from "@/context/ApprovalStoreContext";
import * as engine from "@/approval/engine";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const mockDelegated = [
  {
    invoiceNumber: "INV-2024-0899",
    vendor: "Premium Software Inc.",
    amount: 5999,
    delegatedTo: "Sarah Chen",
    delegatedOn: "2024-03-26 09:00",
    validUntil: "2024-04-02",
    status: "Pending Decision",
  },
  {
    invoiceNumber: "INV-2024-0893",
    vendor: "Consulting Partners LLC",
    amount: 8200,
    delegatedTo: "Lisa Patel",
    delegatedOn: "2024-03-25 14:00",
    validUntil: "2024-04-01",
    status: "Approved by Delegate",
  },
];

const mockApproved = [
  {
    invoiceNumber: "INV-2024-0880",
    vendor: "Acme Corp",
    amount: 3200,
    decision: "Approved",
    date: "2024-03-25",
    outcome: "Paid",
  },
  {
    invoiceNumber: "INV-2024-0876",
    vendor: "Global Logistics Ltd",
    amount: 18400,
    decision: "Approved",
    date: "2024-03-24",
    outcome: "Paid",
  },
  {
    invoiceNumber: "INV-2024-0868",
    vendor: "Tech Hardware Inc.",
    amount: 42500,
    decision: "Approved",
    date: "2024-03-23",
    outcome: "Scheduled",
  },
  {
    invoiceNumber: "INV-2024-0865",
    vendor: "Cleaning Services Co.",
    amount: 1850,
    decision: "Approved",
    date: "2024-03-22",
    outcome: "Paid",
  },
  {
    invoiceNumber: "INV-2024-0859",
    vendor: "Marketing Agency Pro",
    amount: 7500,
    decision: "Approved",
    date: "2024-03-21",
    outcome: "Pending Payment",
  },
  {
    invoiceNumber: "INV-2024-0855",
    vendor: "Cloud Services Ltd.",
    amount: 1299,
    decision: "Approved",
    date: "2024-03-20",
    outcome: "Paid",
  },
];

const mockRejected = [
  {
    invoiceNumber: "INV-2024-0871",
    vendor: "Office Depot",
    amount: 3200,
    rejectionReason: "Duplicate Invoice",
    rejectedOn: "2024-03-24",
    returnedTo: "AP Team",
    notes:
      "Invoice already submitted as INV-2024-0822. Returned for cancellation.",
  },
  {
    invoiceNumber: "INV-2024-0863",
    vendor: "FastFreight Logistics",
    amount: 11750,
    rejectionReason: "Price Mismatch",
    rejectedOn: "2024-03-20",
    returnedTo: "Procurement",
    notes:
      "Invoice unit price ($47) exceeds PO rate ($38). Requires credit note and re-invoicing.",
  },
  {
    invoiceNumber: "INV-2024-0851",
    vendor: "Global Stationery Inc.",
    amount: 1890,
    rejectionReason: "Missing PO Reference",
    rejectedOn: "2024-03-15",
    returnedTo: "AP Team",
    notes:
      "No valid PO found. Vendor must provide PO number before resubmission.",
  },
  {
    invoiceNumber: "CN-2024-0045",
    vendor: "Tech Solutions Inc.",
    amount: 5400,
    rejectionReason: "Vendor Dispute",
    rejectedOn: "2024-03-28",
    returnedTo: "Vendor",
    notes:
      "Credit note disputed — does not correspond to any open debit. Escalated to vendor relations.",
  },
];

const approvalTabs = [
  { id: "my_queue", label: "My Queue", count: 7, urgent: 3 },
  { id: "delegated", label: "Delegated Out", count: 2, urgent: 0 },
  { id: "approved", label: "Approved", count: 23, urgent: 0 },
  { id: "rejected", label: "Rejected", count: 4, urgent: 0 },
];

export default function Approvals() {
  const [activeTab, setActiveTab] = useState("my_queue");
  const [delegationOpen, setDelegationOpen] = useState(false);
  const [doaOpen, setDoaOpen] = useState(false);
  const [keepInformed, setKeepInformed] = useState(false);
  const [metricsCollapsed, setMetricsCollapsed] = useState(
    () => localStorage.getItem("approvals-summary-collapsed") === "true",
  );
  const { toast } = useToast();
  const { aiMode } = useSettings();

  // Viewing-as state — lifted from ApprovalsWorkspace so the selector can live in the tab bar
  const store = useApprovalStore();
  const { state: approvalState } = store;
  const approvers = useMemo(
    () =>
      approvalState.platformUsers.filter(
        (u) => u.active && u.roles.includes("Approver"),
      ),
    [approvalState.platformUsers],
  );
  const [actingUserId, setActingUserId] = useState(approvalState.currentUserId);
  const didInit = useRef(false);
  useEffect(() => {
    if (didInit.current) return;
    const current = engine.userById(approvalState, actingUserId);
    const currentIsApprover =
      !!current && current.active && current.roles.includes("Approver");
    const views = buildTaskViews(approvalState, actingUserId);
    if (views.length > 0 || currentIsApprover) {
      didInit.current = true;
      return;
    }
    let best: { id: string; count: number } | null = null;
    for (const u of approvers) {
      const c = buildTaskViews(approvalState, u.id).length;
      if (!best || c > best.count) best = { id: u.id, count: c };
    }
    didInit.current = true;
    if (best && best.count > 0 && best.id !== actingUserId)
      setActingUserId(best.id);
  }, [approvalState, actingUserId, approvers]);
  const actingUser = engine.userById(approvalState, actingUserId);

  const handleRecall = (invoiceNumber: string, status: string) => {
    if (status === "Approved by Delegate" || status === "Rejected by Delegate")
      return;
    toast({
      title: "Delegation recalled",
      description: `${invoiceNumber} returned to your queue.`,
    });
  };

  return (
    <div className="flex flex-col h-full overflow-hidden" data-testid="page-approvals">
      <div className="flex-shrink-0 space-y-6 pb-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1
              className="text-2xl font-semibold"
              data-testid="text-page-title"
            >
              Approvals
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Invoices assigned to you for review and decision
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge
                  variant="outline"
                  className="text-[10px] no-default-hover-elevate no-default-active-elevate cursor-default"
                  data-testid="badge-ai-mode"
                >
                  {aiMode === "rules-only" && "Rules Only"}
                  {aiMode === "ai-assisted" && "AI Assisted"}
                  {aiMode === "ai-agents" && "AI Agents"}
                </Badge>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="max-w-xs text-xs">
                {aiMode === "rules-only"
                  ? "This instance is running in Rules Only mode. All routing and approval decisions are made by configured business rules. No AI inference applied."
                  : aiMode === "ai-assisted"
                    ? "AI Assisted mode is active. AI provides recommendations but all decisions require human confirmation."
                    : "AI Agents mode is active. AI can autonomously process high-confidence invoices within your configured thresholds."}
              </TooltipContent>
            </Tooltip>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDelegationOpen(true)}
              data-testid="button-manage-delegation"
            >
              <UserCog className="h-4 w-4 mr-2" />
              Manage Delegation
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDoaOpen(true)}
              data-testid="button-doa-limits"
            >
              <BookOpen className="h-4 w-4 mr-2" />
              My DoA Limits
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setMetricsCollapsed((v) => {
                  const next = !v;
                  localStorage.setItem(
                    "approvals-summary-collapsed",
                    String(next),
                  );
                  return next;
                })
              }
              data-testid="button-collapse-metrics"
              className="text-muted-foreground"
            >
              {metricsCollapsed ? (
                <ChevronDown className="h-4 w-4 mr-2" />
              ) : (
                <ChevronUp className="h-4 w-4 mr-2" />
              )}
              {metricsCollapsed ? "Show Summary" : "Hide Summary"}
            </Button>
          </div>
        </div>

        {aiMode === "ai-agents" && (
          <div
            className="flex items-center gap-3 p-3 rounded-md border border-violet-200 dark:border-violet-800 bg-violet-50 dark:bg-violet-950/20"
            data-testid="banner-smart-batch"
          >
            <Sparkles className="h-5 w-5 text-violet-500 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium text-violet-700 dark:text-violet-400">
                Smart Batch Approvals Available
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                AI has identified 5 invoices with High confidence scores that
                can be batch-approved. All pass 3-way match and are within DoA
                limits.
              </p>
            </div>
            <Button
              size="sm"
              className="bg-violet-600 text-white flex-shrink-0"
              data-testid="button-smart-batch-approve"
            >
              <Sparkles className="h-3.5 w-3.5 mr-1" />
              Review Batch
            </Button>
          </div>
        )}

        {!metricsCollapsed && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <Card className="border-border" data-testid="tile-pending">
              <CardContent className="p-2.5">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">
                    Pending My Decision
                  </p>
                  <Clock className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                </div>
                <p
                  className="text-xl font-bold text-foreground"
                  data-testid="metric-pending-count"
                >
                  7
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  Total value: $143,850
                </p>
                <p className="text-[10px] mt-0.5">
                  <span className="text-destructive font-medium">
                    3 overdue
                  </span>
                  <span className="text-muted-foreground/60 mx-1">
                    &middot;
                  </span>
                  <span className="text-amber-600 font-medium">
                    1 expiring today
                  </span>
                </p>
              </CardContent>
            </Card>

            <Card
              className="border-destructive/30 bg-destructive/5"
              data-testid="tile-overdue"
            >
              <CardContent className="p-2.5">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">
                    SLA Overdue
                  </p>
                  <AlertTriangle className="h-3.5 w-3.5 text-destructive flex-shrink-0" />
                </div>
                <p
                  className="text-xl font-bold text-destructive"
                  data-testid="metric-overdue-count"
                >
                  3
                </p>
                <p className="text-[10px] text-destructive/70 mt-0.5">
                  Exceeded 24h target
                </p>
                <p className="text-[10px] text-destructive font-medium mt-0.5">
                  Oldest: 2 days overdue
                </p>
              </CardContent>
            </Card>

            <Card data-testid="tile-delegated">
              <CardContent className="p-2.5">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">
                    Delegated Out
                  </p>
                  <UserCog className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                </div>
                <p
                  className="text-xl font-bold"
                  data-testid="metric-delegated-count"
                >
                  2
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  To Sarah Chen &middot; Lisa Patel
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  1 actioned &middot; 1 pending
                </p>
              </CardContent>
            </Card>

            <Card
              className="border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/10"
              data-testid="tile-approved"
            >
              <CardContent className="p-2.5">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">
                    Approved This Week
                  </p>
                  <CheckCircle2 className="h-3.5 w-3.5 text-green-600 flex-shrink-0" />
                </div>
                <p
                  className="text-xl font-bold text-green-700 dark:text-green-400"
                  data-testid="metric-approved-count"
                >
                  24
                </p>
                <p className="text-[10px] text-green-600 dark:text-green-500 mt-0.5">
                  $482,100 processed
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
      {/* end flex-shrink-0 chrome */}

      <div className="flex-shrink-0 flex items-center gap-1 border-b">
        {approvalTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition-colors border-b-2 -mb-px ${
              activeTab === tab.id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover-elevate"
            }`}
            data-testid={`tab-${tab.id}`}
          >
            {tab.label}
            <Badge
              variant="secondary"
              className="text-[10px] px-1.5 py-0 h-4 no-default-hover-elevate no-default-active-elevate"
            >
              {tab.count}
            </Badge>
            {tab.urgent > 0 && (
              <Badge
                variant="destructive"
                className="text-[10px] px-1.5 py-0 h-4 no-default-hover-elevate no-default-active-elevate"
              >
                {tab.urgent}
              </Badge>
            )}
          </button>
        ))}

        {/* Viewing-as selector — right-aligned, inline with tabs */}
        <div className="ml-auto flex items-center gap-1.5 pb-px">
          <Avatar className="h-5 w-5 flex-shrink-0">
            <AvatarFallback className="text-[9px]">
              {actingUser?.initials ?? "?"}
            </AvatarFallback>
          </Avatar>
          <span className="text-[11px] text-muted-foreground whitespace-nowrap">
            Viewing as
          </span>
          <Select value={actingUserId} onValueChange={setActingUserId}>
            <SelectTrigger
              className="h-auto border-0 shadow-none p-0 pr-0.5 text-xs font-medium w-auto gap-1 focus:ring-0 bg-transparent"
              data-testid="select-viewing-as"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              {actingUser && !approvers.some((a) => a.id === actingUser.id) && (
                <SelectItem value={actingUser.id}>
                  {actingUser.name} (no approver role)
                </SelectItem>
              )}
              {approvers.map((u) => {
                const count = buildTaskViews(approvalState, u.id).length;
                return (
                  <SelectItem key={u.id} value={u.id}>
                    {u.name} · {count} task{count === 1 ? "" : "s"}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex-1 min-h-0 pt-4">
        {activeTab === "my_queue" && (
          <div className="h-full" data-testid="tab-content-my-queue">
            <ApprovalsWorkspace
              actingUserId={actingUserId}
              onActingUserChange={setActingUserId}
            />
          </div>
        )}

        {activeTab === "delegated" && (
          <div
            className="overflow-y-auto pt-6 space-y-3"
            data-testid="tab-content-delegated"
          >
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice</TableHead>
                    <TableHead>Vendor</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Delegated To</TableHead>
                    <TableHead>Delegated On</TableHead>
                    <TableHead>Valid Until</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Recall</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockDelegated.map((d) => {
                    const isActioned =
                      d.status === "Approved by Delegate" ||
                      d.status === "Rejected by Delegate" ||
                      d.status === "Recalled";
                    const statusStyle =
                      d.status === "Pending Decision"
                        ? "bg-muted text-muted-foreground border-border"
                        : d.status === "Approved by Delegate"
                          ? "bg-green-100 text-green-700 border-green-300"
                          : d.status === "Rejected by Delegate"
                            ? "bg-red-100 text-red-700 border-red-300"
                            : "bg-amber-100 text-amber-700 border-amber-300";
                    return (
                      <TableRow
                        key={d.invoiceNumber}
                        data-testid={`row-delegated-${d.invoiceNumber}`}
                      >
                        <TableCell className="font-mono text-sm">
                          {d.invoiceNumber}
                        </TableCell>
                        <TableCell>{d.vendor}</TableCell>
                        <TableCell className="font-semibold">
                          ${d.amount.toLocaleString()}
                        </TableCell>
                        <TableCell>{d.delegatedTo}</TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {d.delegatedOn}
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {d.validUntil}
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={`text-[10px] border no-default-hover-elevate no-default-active-elevate ${statusStyle}`}
                          >
                            {d.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {isActioned ? (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    disabled
                                    className="cursor-not-allowed opacity-40"
                                    data-testid={`button-recall-${d.invoiceNumber}`}
                                  >
                                    <RotateCcw className="h-3.5 w-3.5 mr-1" />
                                    Recall
                                  </Button>
                                </span>
                              </TooltipTrigger>
                              <TooltipContent side="left" className="text-xs">
                                Already actioned by delegate. Recall is no
                                longer available.
                              </TooltipContent>
                            </Tooltip>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                handleRecall(d.invoiceNumber, d.status)
                              }
                              data-testid={`button-recall-${d.invoiceNumber}`}
                            >
                              <RotateCcw className="h-3.5 w-3.5 mr-1" />
                              Recall
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>
          </div>
        )}

        {activeTab === "approved" && (
          <div
            className="overflow-y-auto pt-6 space-y-3"
            data-testid="tab-content-approved"
          >
            <div className="flex items-center gap-2 p-3 rounded-md bg-muted/40 border text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
              This week: 23 approved ($74,539) &middot; Avg decision time: 1.8h
              &middot; 0 put on hold &middot; 0 delegated
            </div>
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice</TableHead>
                    <TableHead>Vendor</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="flex items-center gap-1 cursor-default">
                            Your Decision
                            <Info className="h-3 w-3 text-muted-foreground/60" />
                          </span>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="max-w-xs text-xs">
                          Shows your action at your approval step only. The
                          overall invoice may have been rejected or returned by
                          a subsequent approver.
                        </TooltipContent>
                      </Tooltip>
                    </TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Payment Status</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockApproved.map((c) => {
                    const paymentStatusColor =
                      c.outcome === "Paid"
                        ? "text-green-700 dark:text-green-400"
                        : c.outcome === "Scheduled"
                          ? "text-blue-600 dark:text-blue-400"
                          : c.outcome === "Returned to AP"
                            ? "text-amber-600 dark:text-amber-400"
                            : c.outcome === "Pending Payment"
                              ? "text-muted-foreground"
                              : c.outcome === "Cancelled"
                                ? "text-destructive"
                                : "text-muted-foreground";
                    const paymentStatusTooltip =
                      c.outcome === "Paid"
                        ? "Payment confirmed by ERP"
                        : c.outcome === "Scheduled"
                          ? "Payment scheduled in ERP payment run"
                          : c.outcome === "Returned to AP"
                            ? "Invoice returned for correction after your approval step"
                            : c.outcome === "Pending Payment"
                              ? "Approved — awaiting ERP payment processing"
                              : c.outcome === "Cancelled"
                                ? "Invoice cancelled after approval"
                                : "";
                    return (
                      <TableRow
                        key={c.invoiceNumber}
                        data-testid={`row-approved-${c.invoiceNumber}`}
                      >
                        <TableCell className="font-mono text-sm">
                          {c.invoiceNumber}
                        </TableCell>
                        <TableCell>{c.vendor}</TableCell>
                        <TableCell className="font-semibold">
                          ${c.amount.toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <Badge className="text-[10px] bg-green-600 text-white no-default-hover-elevate no-default-active-elevate">
                            Approved
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {c.date}
                        </TableCell>
                        <TableCell>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span
                                className={`text-sm font-medium cursor-default ${paymentStatusColor}`}
                              >
                                {c.outcome}
                              </span>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="text-xs">
                              {paymentStatusTooltip}
                            </TooltipContent>
                          </Tooltip>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            data-testid={`link-open-${c.invoiceNumber}`}
                            onClick={() =>
                              window.open(
                                `/invoices/${c.invoiceNumber}`,
                                "_blank",
                                "noopener,noreferrer",
                              )
                            }
                          >
                            <ExternalLink className="h-3.5 w-3.5 mr-1" />
                            Open
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>
          </div>
        )}

        {activeTab === "rejected" && (
          <div
            className="overflow-y-auto pt-6 space-y-3"
            data-testid="tab-content-rejected"
          >
            <div className="flex items-center gap-2 p-3 rounded-md bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 text-sm text-muted-foreground">
              <XCircle className="h-4 w-4 text-destructive flex-shrink-0" />
              <span>
                4 invoices rejected this period — total value $22,240. All have
                been returned to the originating team for correction or
                cancellation.
              </span>
            </div>
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice</TableHead>
                    <TableHead>Vendor</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Rejection Reason</TableHead>
                    <TableHead>Rejected On</TableHead>
                    <TableHead>Returned To</TableHead>
                    <TableHead>Notes</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockRejected.map((r) => (
                    <TableRow
                      key={r.invoiceNumber}
                      data-testid={`row-rejected-${r.invoiceNumber}`}
                    >
                      <TableCell className="font-mono text-sm">
                        {r.invoiceNumber}
                      </TableCell>
                      <TableCell>{r.vendor}</TableCell>
                      <TableCell className="font-semibold">
                        ${r.amount.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="destructive"
                          className="text-[10px] no-default-hover-elevate no-default-active-elevate"
                        >
                          {r.rejectionReason}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {r.rejectedOn}
                      </TableCell>
                      <TableCell className="text-sm">{r.returnedTo}</TableCell>
                      <TableCell
                        className="text-muted-foreground text-xs max-w-[240px] truncate"
                        title={r.notes}
                      >
                        {r.notes}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          data-testid={`link-open-rejected-${r.invoiceNumber}`}
                          onClick={() =>
                            window.open(
                              `/invoices/${r.invoiceNumber}`,
                              "_blank",
                              "noopener,noreferrer",
                            )
                          }
                        >
                          <ExternalLink className="h-3.5 w-3.5 mr-1" />
                          Open
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </div>
        )}
      </div>
      {/* end flex-1 tab content */}

      <Dialog open={delegationOpen} onOpenChange={setDelegationOpen}>
        <DialogContent data-testid="dialog-delegation">
          <DialogHeader>
            <DialogTitle>Delegation Settings</DialogTitle>
            <DialogDescription>
              Configure automatic delegation of approvals while you are away
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4 p-3 rounded-lg bg-muted/40 border">
              <div>
                <p className="text-sm font-medium">Out of Office</p>
                <p className="text-xs text-muted-foreground">
                  Automatically delegate all approvals while away
                </p>
              </div>
              <Switch data-testid="switch-ooo" />
            </div>

            <div className="space-y-2">
              <Label>Delegate To</Label>
              <Select>
                <SelectTrigger data-testid="select-delegate-to">
                  <SelectValue placeholder="Select colleague..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sarah">Sarah Chen — AP Manager</SelectItem>
                  <SelectItem value="lisa">
                    Lisa Patel — AP Supervisor
                  </SelectItem>
                  <SelectItem value="james">
                    James Wilson — Finance Controller
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>From Date</Label>
                <Input type="date" data-testid="input-from-date" />
              </div>
              <div className="space-y-2">
                <Label>Until Date</Label>
                <Input type="date" data-testid="input-until-date" />
                <p className="text-[11px] text-muted-foreground">
                  When the delegation period ends, any uninvoiced items return
                  to your queue automatically.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Delegation Scope</Label>
              <RadioGroup defaultValue="all">
                <div className="flex items-center gap-2">
                  <RadioGroupItem
                    value="all"
                    id="scope-all"
                    data-testid="radio-scope-all"
                  />
                  <Label htmlFor="scope-all">All approvals</Label>
                </div>
                <div className="flex items-start gap-2">
                  <RadioGroupItem
                    value="below_limit"
                    id="scope-below"
                    data-testid="radio-scope-below"
                    className="mt-0.5"
                  />
                  <Label htmlFor="scope-below" className="leading-snug">
                    Only invoices within my standard approval limit (high-value
                    items stay pending my return)
                  </Label>
                </div>
              </RadioGroup>
              <p className="text-[11px] text-muted-foreground flex items-start gap-1.5 pt-1">
                <Info className="h-3 w-3 flex-shrink-0 mt-0.5" />
                Invoices that exceed your delegate's own approval authority will
                automatically escalate up the approval chain. They will not be
                held or blocked during your absence.
              </p>
            </div>

            <div className="flex items-center justify-between gap-4 p-3 rounded-lg bg-muted/40 border">
              <div>
                <p className="text-sm font-medium">Keep me informed</p>
                <p className="text-xs text-muted-foreground">
                  Send me a daily summary of invoices approved or actioned by my
                  delegate
                </p>
              </div>
              <Switch
                checked={keepInformed}
                onCheckedChange={setKeepInformed}
                data-testid="switch-keep-informed"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDelegationOpen(false)}
              data-testid="button-cancel-delegation"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                setDelegationOpen(false);
                toast({
                  title: "Delegation saved",
                  description: "Your delegation settings have been updated.",
                });
              }}
              data-testid="button-save-delegation"
            >
              Save Delegation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={doaOpen} onOpenChange={setDoaOpen}>
        <DialogContent className="max-w-[480px]" data-testid="dialog-doa">
          <DialogHeader>
            <DialogTitle>My Approval Authority</DialogTitle>
            <DialogDescription>
              What you are authorised to approve
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 max-h-[70vh] overflow-y-auto pr-1">
            {/* Section 1 — Financial Authority */}
            <div data-testid="doa-section-financial">
              <p className="text-[10px] font-semibold text-[#6B7280] uppercase tracking-[0.05em] mb-2">
                Financial Authority
              </p>
              <table
                className="w-full text-sm"
                data-testid="doa-financial-table"
              >
                <tbody>
                  {(
                    [
                      ["PO-Backed Invoices", "Up to $25,000"],
                      ["Non-PO Invoices", "Up to $10,000"],
                      ["Credit Notes", "Up to $10,000"],
                    ] as [string, string][]
                  ).map(([label, limit], i, arr) => (
                    <tr
                      key={i}
                      className={
                        i < arr.length - 1 ? "border-b border-[#E5E7EB]" : ""
                      }
                    >
                      <td className="py-2 text-[#1A1A2E]">{label}</td>
                      <td className="py-2 text-right font-bold text-[#1A1A2E]">
                        {limit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-xs text-[#6B7280] mt-2">
                Invoices above these limits automatically escalate to the next
                approval level.
              </p>
            </div>

            <hr className="border-[#E5E7EB]" />

            {/* Section 2 — Entity Scope */}
            <div data-testid="doa-section-entities">
              <p className="text-[10px] font-semibold text-[#6B7280] uppercase tracking-[0.05em] mb-2">
                Entity Scope
              </p>
              <p className="text-sm text-[#1A1A2E] mb-2">
                You are authorised to approve invoices for the following
                entities:
              </p>
              <div className="flex flex-wrap gap-2 mb-2">
                {(
                  [
                    "US-100 · North America HQ",
                    "US-101 · US West",
                    "CA-300 · Canada",
                  ] as string[]
                ).map((entity) => (
                  <span
                    key={entity}
                    className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded bg-[#F3F4F6] text-[#1A1A2E]"
                  >
                    <Building2 className="h-3 w-3 text-[#6B7280] flex-shrink-0" />
                    {entity}
                  </span>
                ))}
              </div>
              <p className="text-xs text-[#6B7280]">
                Invoices from other entities will not appear in your queue.
                Contact your Admin to update your entity scope.
              </p>
            </div>

            <hr className="border-[#E5E7EB]" />

            {/* Section 3 — Cost Center Scope */}
            <div data-testid="doa-section-cost-centers">
              <p className="text-[10px] font-semibold text-[#6B7280] uppercase tracking-[0.05em] mb-2">
                Cost Center Scope
              </p>
              <p className="text-sm text-[#1A1A2E]">
                All cost centers within US-100, US-101, and CA-300.
              </p>
            </div>

            <hr className="border-[#E5E7EB]" />

            {/* Section 4 — Always Escalates */}
            <div data-testid="doa-section-escalation">
              <p className="text-[10px] font-semibold text-[#6B7280] uppercase tracking-[0.05em] mb-2">
                Always Escalates — Regardless of Amount
              </p>
              <ul className="space-y-1.5 text-sm text-[#1A1A2E]">
                <li className="flex items-start gap-2">
                  <span className="text-[#6B7280] mt-0.5">&bull;</span>Invoices
                  from suppliers on their first submission to Alevate (new
                  supplier risk)
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#6B7280] mt-0.5">&bull;</span>Invoices
                  flagged for potential fraud by the validation rules
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#6B7280] mt-0.5">&bull;</span>Capital
                  expenditure invoices above $10,000
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#6B7280] mt-0.5">&bull;</span>Any
                  invoice where you raised the original purchase request
                  (segregation of duties)
                </li>
              </ul>
            </div>

            <hr className="border-[#E5E7EB]" />

            {/* Exception note */}
            <p
              className="text-xs text-[#6B7280] italic"
              data-testid="text-doa-exception-note"
            >
              Your approval authority does not change based on whether an
              invoice has an exception. Exceptions are resolved separately in
              the Resolution Center before invoices reach your approval queue.
            </p>

            {aiMode !== "rules-only" && (
              <div
                className="border-t border-[#E5E7EB] pt-4"
                data-testid="section-ai-delegation"
              >
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="h-4 w-4 text-violet-500" />
                  <p className="text-sm font-semibold">
                    AI Delegation Preferences
                  </p>
                </div>

                {aiMode === "ai-assisted" ? (
                  <div
                    className="space-y-3"
                    data-testid="section-ai-delegation-locked"
                  >
                    <div className="flex items-center gap-2 p-3 rounded-md bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 text-xs text-amber-700 dark:text-amber-400">
                      <Lock className="h-3.5 w-3.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium">
                          AI Delegation requires AI Agents mode.
                        </p>
                        <p className="mt-0.5">
                          Go to Global Settings &rarr; General & AI to upgrade.
                        </p>
                      </div>
                      <Link href="/settings/global">
                        <Button
                          variant="outline"
                          size="sm"
                          className="ml-auto text-xs flex-shrink-0"
                          data-testid="button-go-to-settings"
                        >
                          Open Settings
                          <ArrowRight className="h-3 w-3 ml-1" />
                        </Button>
                      </Link>
                    </div>
                    <div className="opacity-50 pointer-events-none space-y-2">
                      <div className="flex items-center justify-between gap-4 p-2 rounded-lg bg-muted/40 border">
                        <div>
                          <p className="text-xs font-medium">
                            Auto-approve High Confidence
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            Automatically approve invoices above confidence
                            threshold
                          </p>
                        </div>
                        <Switch
                          disabled
                          data-testid="switch-auto-approve-disabled"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-4 p-2 rounded-lg bg-muted/40 border">
                        <div>
                          <p className="text-xs font-medium">
                            Auto-escalate Low Confidence
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            Escalate invoices below threshold to next approval
                            level
                          </p>
                        </div>
                        <Switch
                          disabled
                          data-testid="switch-auto-escalate-disabled"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-4 p-2 rounded-lg bg-muted/40 border">
                        <div>
                          <p className="text-xs font-medium">
                            Smart OOO Gatekeeper
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            AI manages your queue when out of office
                          </p>
                        </div>
                        <Switch
                          disabled
                          data-testid="switch-smart-ooo-disabled"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    className="space-y-2"
                    data-testid="section-ai-delegation-active"
                  >
                    <div className="flex items-center justify-between gap-4 p-2 rounded-lg bg-muted/40 border">
                      <div>
                        <p className="text-xs font-medium">
                          Auto-approve High Confidence
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          Automatically approve invoices above confidence
                          threshold
                        </p>
                      </div>
                      <Switch data-testid="switch-auto-approve" />
                    </div>
                    <div className="flex items-center justify-between gap-4 p-2 rounded-lg bg-muted/40 border">
                      <div>
                        <p className="text-xs font-medium">
                          Auto-escalate Low Confidence
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          Escalate invoices below threshold to next approval
                          level
                        </p>
                      </div>
                      <Switch data-testid="switch-auto-escalate" />
                    </div>
                    <div className="flex items-center justify-between gap-4 p-2 rounded-lg bg-muted/40 border">
                      <div>
                        <p className="text-xs font-medium">
                          Smart OOO Gatekeeper
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          AI manages your queue intelligently when you are out
                          of office
                        </p>
                      </div>
                      <Switch data-testid="switch-smart-ooo" />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <p
            className="text-xs text-[#6B7280] mt-2"
            data-testid="text-doa-footer"
          >
            Limits set by Finance Controller. Last updated: Feb 2024. Contact
            finance@company.com to request changes. These limits reflect your
            current Delegation of Authority as configured by your Finance
            Controller. Routing rules may direct specific invoice types to
            different approval chains — your DoA defines the maximum you can
            approve within any chain you are part of.
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
