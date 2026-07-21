import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { Textarea } from "@/components/ui/textarea";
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
import { useSettings, type AIMode } from "@/context/SettingsContext";
import {
  Clock,
  AlertTriangle,
  UserCog,
  CheckCircle2,
  Building2,
  Sparkles,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  XCircle,
  ExternalLink,
  MessageSquare,
  Users,
  PauseCircle,
  BookOpen,
  RotateCcw,
  ShieldCheck,
  FileText,
  ArrowRight,
  Lock,
  Info,
  CornerDownLeft,
} from "lucide-react";
import { Link } from "wouter";

interface PreviousApprover {
  name: string;
  role: string;
  action: string;
  at: string;
}

interface ApprovalQueueItem {
  id: string;
  invoiceNumber: string;
  vendor: string;
  supplierId: string;
  amount: number;
  currency: string;
  dueDate: string;
  submittedAt: string;
  slaHours: number;
  slaRemainingHours: number;
  approvalLevel: number;
  totalLevels: number;
  exceptionType: string | null;
  exceptionAmount?: number;
  exceptionPercent?: number;
  docType?: string;
  doaLevel: string;
  previousApprovers: PreviousApprover[];
  aiRecommendation: string;
  aiConfidence: number;
  aiReason: string;
  priority: string;
  status: string;
  matchedFields?: {
    field: string;
    poValue: string;
    invoiceValue: string;
    status: "match" | "mismatch";
  }[];
  triggerRule?: string;
  eInvoiceCompliant?: boolean;
  resolvedExceptionType?: string;
}

const mockApprovalQueue: ApprovalQueueItem[] = [
  {
    id: "APR-001",
    invoiceNumber: "INV-2024-0892",
    vendor: "Tech Solutions Inc.",
    supplierId: "SUP-11087",
    amount: 12400,
    currency: "USD",
    dueDate: "2024-03-20",
    submittedAt: "2024-03-16 08:35",
    slaHours: 24,
    slaRemainingHours: -4,
    approvalLevel: 2,
    totalLevels: 4,
    exceptionType: null,
    resolvedExceptionType: "Price Variance",
    doaLevel: "L3 — $5k–$25k",
    previousApprovers: [
      {
        name: "John Smith",
        role: "AP Clerk",
        action: "approved",
        at: "2024-03-16 09:15",
      },
    ],
    aiRecommendation: "Approve",
    aiConfidence: 91,
    aiReason:
      "3 matching approvals from this supplier in 90 days. Pattern consistent with supply chain price adjustments.",
    priority: "urgent",
    status: "pending",
    matchedFields: [
      {
        field: "PO Number",
        poValue: "PO-2024-1235",
        invoiceValue: "PO-2024-1235",
        status: "match",
      },
      {
        field: "Unit Price",
        poValue: "$100.00",
        invoiceValue: "$120.00",
        status: "mismatch",
      },
      {
        field: "Quantity",
        poValue: "40 HR",
        invoiceValue: "40 HR",
        status: "match",
      },
      {
        field: "Supplier",
        poValue: "Tech Solutions Inc.",
        invoiceValue: "Tech Solutions Inc.",
        status: "match",
      },
    ],
    triggerRule: "RULE-PV-001: Price variance exceeds 10% tolerance",
    eInvoiceCompliant: true,
  },
  {
    id: "APR-002",
    invoiceNumber: "INV-2024-0897",
    vendor: "Industrial Equipment Corp",
    supplierId: "SUP-20987",
    amount: 45600,
    currency: "USD",
    dueDate: "2024-04-21",
    submittedAt: "2024-03-22 10:00",
    slaHours: 48,
    slaRemainingHours: 36,
    approvalLevel: 3,
    totalLevels: 4,
    exceptionType: null,
    doaLevel: "L4 — $25k–$100k",
    previousApprovers: [
      {
        name: "Sarah Chen",
        role: "AP Specialist",
        action: "approved",
        at: "2024-03-22 11:30",
      },
      {
        name: "Michael Torres",
        role: "AP Manager",
        action: "approved",
        at: "2024-03-22 14:00",
      },
    ],
    aiRecommendation: "Approve",
    aiConfidence: 88,
    aiReason:
      "Clean 3-way match. Established supplier with 98/100 trust score. Amount within normal range for this supplier.",
    priority: "normal",
    status: "pending",
    matchedFields: [
      {
        field: "PO Number",
        poValue: "PO-2024-1240",
        invoiceValue: "PO-2024-1240",
        status: "match",
      },
      {
        field: "Unit Price",
        poValue: "$4,560.00",
        invoiceValue: "$4,560.00",
        status: "match",
      },
      {
        field: "Quantity",
        poValue: "10 EA",
        invoiceValue: "10 EA",
        status: "match",
      },
      {
        field: "Supplier",
        poValue: "Industrial Equipment Corp",
        invoiceValue: "Industrial Equipment Corp",
        status: "match",
      },
    ],
    triggerRule: "RULE-DOA-003: Amount exceeds L3 authority — escalated to L4",
    eInvoiceCompliant: true,
  },
  {
    id: "APR-003",
    invoiceNumber: "CN-2024-0121",
    vendor: "Office Supplies Co.",
    supplierId: "SUP-20451",
    amount: -450,
    currency: "USD",
    dueDate: "2024-04-20",
    submittedAt: "2024-03-21 09:00",
    slaHours: 72,
    slaRemainingHours: -8,
    approvalLevel: 2,
    totalLevels: 2,
    exceptionType: null,
    docType: "Credit Note",
    doaLevel: "CFO Required",
    previousApprovers: [
      {
        name: "Emily Rodriguez",
        role: "AP Specialist",
        action: "approved",
        at: "2024-03-21 10:15",
      },
    ],
    aiRecommendation: "Approve",
    aiConfidence: 94,
    aiReason:
      "Valid credit note linked to INV-2024-0891. GRN confirms partial return processed.",
    priority: "urgent",
    status: "pending",
    matchedFields: [
      {
        field: "Credit Note Ref",
        poValue: "INV-2024-0891",
        invoiceValue: "INV-2024-0891",
        status: "match",
      },
      {
        field: "Return Qty",
        poValue: "5 EA",
        invoiceValue: "5 EA",
        status: "match",
      },
    ],
    triggerRule: "RULE-CN-001: Credit notes require CFO sign-off",
    eInvoiceCompliant: false,
  },
  {
    id: "APR-004",
    invoiceNumber: "INV-2024-0898",
    vendor: "Global Freight Services",
    supplierId: "SUP-31002",
    amount: 18750,
    currency: "USD",
    dueDate: "2024-03-25",
    submittedAt: "2024-03-24 07:00",
    slaHours: 24,
    slaRemainingHours: -18,
    approvalLevel: 2,
    totalLevels: 3,
    exceptionType: null,
    resolvedExceptionType: "Quantity Variance",
    doaLevel: "L3 — $5k–$25k",
    previousApprovers: [
      {
        name: "Lisa Patel",
        role: "AP Supervisor",
        action: "approved",
        at: "2024-03-24 09:00",
      },
    ],
    aiRecommendation: "Request Info",
    aiConfidence: 67,
    aiReason:
      "Quantity variance of 15% exceeds tolerance. Warehouse GRN shows 85 units received vs 98 invoiced. Recommend GR confirmation before approval.",
    priority: "urgent",
    status: "pending",
    matchedFields: [
      {
        field: "PO Number",
        poValue: "PO-2024-1244",
        invoiceValue: "PO-2024-1244",
        status: "match",
      },
      {
        field: "Unit Price",
        poValue: "$191.33",
        invoiceValue: "$191.33",
        status: "match",
      },
      {
        field: "Quantity",
        poValue: "85 EA",
        invoiceValue: "98 EA",
        status: "mismatch",
      },
      {
        field: "Supplier",
        poValue: "Global Freight Services",
        invoiceValue: "Global Freight Services",
        status: "match",
      },
    ],
    triggerRule: "RULE-QV-002: Quantity variance exceeds 10% tolerance",
    eInvoiceCompliant: true,
  },
];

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
    rejectionReason: "Missing Header PO Reference",
    rejectedOn: "2024-03-15",
    returnedTo: "AP Team",
    notes:
      "No valid PO found. Supplier must provide PO number before resubmission.",
  },
  {
    invoiceNumber: "CN-2024-0045",
    vendor: "Tech Solutions Inc.",
    amount: 5400,
    rejectionReason: "Supplier Dispute",
    rejectedOn: "2024-03-28",
    returnedTo: "Supplier",
    notes:
      "Credit note disputed — does not correspond to any open debit. Escalated to supplier relations.",
  },
];

const approvalTabs = [
  { id: "my_queue", label: "My Queue", count: 7, urgent: 3 },
  { id: "delegated", label: "Delegated Out", count: 2, urgent: 0 },
  { id: "approved", label: "Approved", count: 23, urgent: 0 },
  { id: "rejected", label: "Rejected", count: 4, urgent: 0 },
];

function getConfidenceTier(confidence: number): {
  label: string;
  color: string;
  bg: string;
} {
  if (confidence >= 90)
    return { label: "High", color: "#16A34A", bg: "#DCFCE7" };
  if (confidence >= 75)
    return { label: "Medium", color: "#CA8A04", bg: "#FEF9C3" };
  return { label: "Low", color: "#E53935", bg: "#FEE2E2" };
}

function ApprovalCard({
  item,
  aiMode,
}: {
  item: ApprovalQueueItem;
  aiMode: AIMode;
}) {
  const [expanded, setExpanded] = useState(false);
  const [comment, setComment] = useState("");
  const [showHoldModal, setShowHoldModal] = useState(false);
  const [holdReason, setHoldReason] = useState("");
  const [holdNotes, setHoldNotes] = useState("");
  const [holdUntil, setHoldUntil] = useState("");
  const [showRequestInfoModal, setShowRequestInfoModal] = useState(false);
  const [requestInfoText, setRequestInfoText] = useState("");
  const [requestInfoDirection, setRequestInfoDirection] = useState<
    "supplier" | "internal"
  >("supplier");
  const [showReturnToAPModal, setShowReturnToAPModal] = useState(false);
  const [returnToAPReason, setReturnToAPReason] = useState("");
  const [returnToAPNotes, setReturnToAPNotes] = useState("");
  const [returnToAPOtherText, setReturnToAPOtherText] = useState("");
  const [showDelegateModal, setShowDelegateModal] = useState(false);
  const [delegateTo, setDelegateTo] = useState("");
  const [delegateReason, setDelegateReason] = useState("");
  const [delegateUntil, setDelegateUntil] = useState("");
  const isOverdue = item.slaRemainingHours < 0;
  const isUrgent = item.priority === "urgent";
  const { toast } = useToast();
  const tier = getConfidenceTier(item.aiConfidence);
  const showAiConfidence = aiMode !== "rules-only";

  const handleApprove = () => {
    toast({
      title: "Invoice Approved",
      description: `${item.invoiceNumber} has been approved and forwarded to the next level.`,
    });
  };

  const handleReject = () => {
    toast({
      title: "Invoice Rejected",
      description: `${item.invoiceNumber} has been rejected and returned to AP.`,
      variant: "destructive",
    });
  };

  const handleHoldConfirm = () => {
    setShowHoldModal(false);
    setHoldReason("");
    setHoldNotes("");
    setHoldUntil("");
    toast({
      title: "Invoice put on hold",
      description: `${item.invoiceNumber} is on hold. SLA clock paused. AP team notified.`,
    });
  };

  return (
    <Card
      className={`border transition-all ${isUrgent ? "border-destructive/40 shadow-sm" : "border-border"}`}
      data-testid={`card-approval-${item.id}`}
    >
      <CardContent className="p-0">
        <div className="flex items-start gap-4 p-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono font-semibold text-sm">
                {item.invoiceNumber}
              </span>
              {item.docType && (
                <Badge variant="outline" className="text-[10px]">
                  {item.docType}
                </Badge>
              )}
              {item.exceptionType && (
                <Badge className="text-[10px] bg-amber-100 text-amber-700 border-amber-300 border no-default-hover-elevate no-default-active-elevate">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  {item.exceptionType}
                  {item.exceptionPercent ? ` +${item.exceptionPercent}%` : ""}
                </Badge>
              )}
              {item.eInvoiceCompliant !== undefined && (
                <Badge
                  className="text-[10px] no-default-hover-elevate no-default-active-elevate"
                  style={{
                    backgroundColor: item.eInvoiceCompliant
                      ? "#DCFCE7"
                      : "#FEF9C3",
                    color: item.eInvoiceCompliant ? "#16A34A" : "#CA8A04",
                  }}
                  data-testid={`badge-einvoice-${item.id}`}
                >
                  <ShieldCheck className="h-3 w-3 mr-1" />
                  {item.eInvoiceCompliant ? "e-Invoice" : "Non e-Invoice"}
                </Badge>
              )}
              {item.resolvedExceptionType && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Badge
                      className="text-[10px] bg-slate-100 text-slate-600 border-slate-300 border no-default-hover-elevate no-default-active-elevate cursor-default"
                      data-testid={`badge-resolved-exception-${item.id}`}
                    >
                      <CheckCircle2 className="h-3 w-3 mr-1 text-green-600" />
                      {item.resolvedExceptionType} — Resolved
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="max-w-xs text-xs">
                    Exception resolved in Resolution Center before routing to
                    approval. View full details in the invoice audit trail.
                  </TooltipContent>
                </Tooltip>
              )}
              {isOverdue && (
                <Badge variant="destructive" className="text-[10px]">
                  <Clock className="h-3 w-3 mr-1" />
                  {Math.abs(item.slaRemainingHours)}h overdue
                </Badge>
              )}
              {!isOverdue && (
                <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {item.slaRemainingHours}h remaining
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 mt-1.5 text-sm text-muted-foreground flex-wrap">
              <span className="flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5" />
                {item.vendor}
              </span>
              <span className="text-muted-foreground/40">&middot;</span>
              <span
                className={`font-semibold ${item.amount < 0 ? "text-blue-600" : "text-foreground"}`}
              >
                {item.amount < 0 ? "-" : ""}$
                {Math.abs(item.amount).toLocaleString()}
              </span>
              <span className="text-muted-foreground/40">&middot;</span>
              <span>
                Due{" "}
                {new Date(item.dueDate).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>

            <div className="flex items-center gap-2 mt-2">
              <span className="text-[11px] text-muted-foreground whitespace-nowrap">
                Level {item.approvalLevel} of {item.totalLevels}
              </span>
              <div className="flex items-center gap-1 flex-1">
                {Array.from({ length: item.totalLevels }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 flex-1 rounded-full ${
                      i < item.approvalLevel - 1
                        ? "bg-green-500"
                        : i === item.approvalLevel - 1
                          ? "bg-primary animate-pulse"
                          : "bg-muted"
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] text-muted-foreground whitespace-nowrap">
                {item.doaLevel}
              </span>
            </div>

            {item.previousApprovers.length > 0 && (
              <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                <span className="text-[10px] text-muted-foreground">
                  Approved by:
                </span>
                {item.previousApprovers.map((prev, i) => (
                  <span
                    key={i}
                    className="flex items-center gap-1 text-[10px] bg-green-100 dark:bg-green-950/30 text-green-700 px-1.5 py-0.5 rounded-full"
                  >
                    <CheckCircle2 className="h-2.5 w-2.5" />
                    {prev.name}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex-shrink-0 flex flex-col items-end gap-2">
            {showAiConfidence && (
              <div
                className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border font-medium ${
                  item.aiRecommendation === "Approve"
                    ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-950/20 dark:text-green-400"
                    : item.aiRecommendation === "Request Info"
                      ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400"
                      : "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/20 dark:text-red-400"
                }`}
                data-testid={`badge-ai-recommendation-${item.id}`}
              >
                <Sparkles className="h-3 w-3" />
                AI: {item.aiRecommendation} &middot; {item.aiConfidence}%
              </div>
            )}

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setExpanded(!expanded)}
                data-testid={`button-details-${item.id}`}
              >
                {expanded ? (
                  <ChevronUp className="h-3.5 w-3.5 mr-1" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 mr-1" />
                )}
                Details
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="border-destructive/40 text-destructive"
                onClick={handleReject}
                data-testid={`button-reject-${item.id}`}
              >
                <XCircle className="h-3.5 w-3.5 mr-1" />
                Reject
              </Button>
              <Button
                size="sm"
                className="bg-green-600 text-white"
                onClick={handleApprove}
                data-testid={`button-approve-${item.id}`}
              >
                {aiMode === "ai-agents" && (
                  <Sparkles className="h-3.5 w-3.5 mr-1" />
                )}
                {aiMode !== "ai-agents" && (
                  <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                )}
                {aiMode === "rules-only" && "Approve"}
                {aiMode === "ai-assisted" && (
                  <>
                    Approve
                    <span className="mx-1 opacity-60">&middot;</span>
                    AI Suggests
                    <Badge
                      className="ml-1 text-[9px] px-1 py-0 no-default-hover-elevate no-default-active-elevate"
                      style={{ backgroundColor: tier.bg, color: tier.color }}
                      data-testid={`badge-confidence-tier-${item.id}`}
                    >
                      {tier.label} ({item.aiConfidence}%)
                    </Badge>
                  </>
                )}
                {aiMode === "ai-agents" && (
                  <>
                    Approve
                    <span className="mx-1 opacity-60">&middot;</span>
                    AI Verified
                    <Badge
                      className="ml-1 text-[9px] px-1 py-0 no-default-hover-elevate no-default-active-elevate"
                      style={{ backgroundColor: tier.bg, color: tier.color }}
                      data-testid={`badge-confidence-tier-${item.id}`}
                    >
                      {tier.label} ({item.aiConfidence}%)
                    </Badge>
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        {expanded && (
          <div className="border-t bg-muted/20 px-4 py-3 space-y-3">
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2 space-y-2">
                {aiMode !== "rules-only" ? (
                  <div
                    className="flex items-start gap-2 p-3 rounded-lg bg-violet-50 dark:bg-violet-950/20 border border-violet-200 dark:border-violet-800"
                    data-testid={`section-ai-reasoning-${item.id}`}
                  >
                    <Sparkles className="h-4 w-4 text-violet-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-violet-700 dark:text-violet-400 mb-1">
                        AI Reasoning
                        <span className="ml-2 font-normal text-violet-600/70">
                          &middot; {item.aiConfidence}% confidence
                        </span>
                      </p>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {item.aiReason}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div
                    className="p-3 rounded-lg bg-muted/40 border"
                    data-testid={`section-exception-details-${item.id}`}
                  >
                    <p className="text-xs font-semibold mb-2 flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                      Exception Details
                    </p>
                    {item.triggerRule && (
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2">
                        <AlertTriangle className="h-3 w-3 text-amber-500" />
                        <span className="font-mono text-[11px]">
                          {item.triggerRule}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {item.matchedFields && item.matchedFields.length > 0 && (
                  <div
                    className="p-3 rounded-lg border bg-background"
                    data-testid={`section-minidiff-${item.id}`}
                  >
                    <p className="text-xs font-semibold mb-2 flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                      MiniDiff Evidence
                    </p>
                    <div className="space-y-1">
                      {item.matchedFields.map((f) => (
                        <div
                          key={f.field}
                          className="flex items-center gap-2 text-xs"
                          data-testid={`row-minidiff-${item.id}-${f.field.toLowerCase().replace(/\s/g, "-")}`}
                        >
                          {f.status === "match" ? (
                            <CheckCircle2 className="h-3 w-3 text-green-600 flex-shrink-0" />
                          ) : (
                            <XCircle className="h-3 w-3 text-red-500 flex-shrink-0" />
                          )}
                          <span className="w-24 text-muted-foreground font-medium">
                            {f.field}
                          </span>
                          <span className="font-mono">{f.poValue}</span>
                          {f.status === "mismatch" && (
                            <>
                              <ArrowRight className="h-3 w-3 text-red-400" />
                              <span className="font-mono text-red-600 dark:text-red-400">
                                {f.invoiceValue}
                              </span>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div
                  className="flex items-center gap-2 flex-wrap"
                  data-testid={`section-approval-chain-${item.id}`}
                >
                  {item.previousApprovers.map((prev, i) => (
                    <div key={i} className="contents">
                      <div className="flex items-center gap-1.5 text-xs bg-green-50 dark:bg-green-950/20 px-2 py-1 rounded-lg border border-green-200">
                        <Avatar className="h-5 w-5">
                          <AvatarFallback className="text-[10px] bg-green-600 text-white">
                            {prev.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-green-700">
                          {prev.name}
                        </span>
                        <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                        <span className="text-muted-foreground">{prev.at}</span>
                      </div>
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
                    </div>
                  ))}
                  <div className="flex items-center gap-1.5 text-xs bg-primary/10 px-2 py-1 rounded-lg border border-primary/30">
                    <Avatar className="h-5 w-5">
                      <AvatarFallback className="text-[10px] bg-primary text-primary-foreground">
                        MS
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium text-primary">You</span>
                    <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                  </div>
                  {Array.from({
                    length: item.totalLevels - item.approvalLevel,
                  }).map((_, i) => (
                    <div key={i} className="contents">
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/30" />
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground/50 px-2 py-1 rounded-lg border border-dashed border-muted-foreground/20">
                        <Avatar className="h-5 w-5">
                          <AvatarFallback className="text-[10px] bg-muted">
                            ?
                          </AvatarFallback>
                        </Avatar>
                        <span>Level {item.approvalLevel + i + 1}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 flex flex-col justify-center">
                <Link href={`/invoices/${item.invoiceNumber}`}>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start text-xs"
                    data-testid={`button-open-invoice-${item.id}`}
                  >
                    <ExternalLink className="h-3.5 w-3.5 mr-2" />
                    Open Full Invoice
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start text-xs"
                  onClick={() => {
                    setRequestInfoText("");
                    setRequestInfoDirection("supplier");
                    setShowRequestInfoModal(true);
                  }}
                  data-testid={`button-request-info-${item.id}`}
                >
                  <MessageSquare className="h-3.5 w-3.5 mr-2" />
                  Request Info
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start text-xs border-amber-300 text-amber-700 dark:border-amber-700 dark:text-amber-400"
                  onClick={() => {
                    setReturnToAPReason("");
                    setReturnToAPNotes("");
                    setReturnToAPOtherText("");
                    setShowReturnToAPModal(true);
                  }}
                  data-testid={`button-return-ap-${item.id}`}
                >
                  <CornerDownLeft className="h-3.5 w-3.5 mr-2" />
                  Return to AP
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start text-xs"
                  onClick={() => {
                    setDelegateTo("");
                    setDelegateReason("");
                    setDelegateUntil("");
                    setShowDelegateModal(true);
                  }}
                  data-testid={`button-delegate-${item.id}`}
                >
                  <Users className="h-3.5 w-3.5 mr-2" />
                  Delegate
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start text-xs border-amber-300 text-amber-700 dark:border-amber-700 dark:text-amber-400"
                  onClick={() => setShowHoldModal(true)}
                  data-testid={`button-hold-${item.id}`}
                >
                  <PauseCircle className="h-3.5 w-3.5 mr-2" />
                  Put On Hold
                </Button>
              </div>
            </div>

            <div data-testid={`section-approval-comment-${item.id}`}>
              <Textarea
                placeholder="Add an approval comment (optional)..."
                className="resize-none text-xs"
                rows={2}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                data-testid={`input-approval-comment-${item.id}`}
              />
              <p className="text-[10px] text-muted-foreground mt-1">
                This comment will be visible to all subsequent approvers and is
                recorded in the audit trail.
              </p>
            </div>
          </div>
        )}
      </CardContent>

      <Dialog open={showHoldModal} onOpenChange={setShowHoldModal}>
        <DialogContent data-testid={`dialog-hold-${item.id}`}>
          <DialogHeader>
            <DialogTitle>Put Invoice On Hold</DialogTitle>
            <DialogDescription>
              {item.invoiceNumber} &middot; {item.vendor} &middot; $
              {Math.abs(item.amount).toLocaleString()}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>
                Reason for hold <span className="text-destructive">*</span>
              </Label>
              <Select value={holdReason} onValueChange={setHoldReason}>
                <SelectTrigger data-testid={`select-hold-reason-${item.id}`}>
                  <SelectValue placeholder="Select a reason..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="budget-freeze">
                    Budget freeze — awaiting budget approval
                  </SelectItem>
                  <SelectItem value="contract-review">
                    Contract under review — pending contract amendment
                  </SelectItem>
                  <SelectItem value="supplier-dispute">
                    Supplier dispute — issue being resolved with supplier
                  </SelectItem>
                  <SelectItem value="duplicate">
                    Duplicate under investigation
                  </SelectItem>
                  <SelectItem value="awaiting-docs">
                    Awaiting supporting documentation
                  </SelectItem>
                  <SelectItem value="other">Other (requires text)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>
                Additional notes{" "}
                <span className="text-muted-foreground text-xs">
                  (optional)
                </span>
              </Label>
              <Textarea
                placeholder="Add any additional context..."
                className="resize-none text-sm"
                rows={2}
                value={holdNotes}
                onChange={(e) => setHoldNotes(e.target.value)}
                data-testid={`input-hold-notes-${item.id}`}
              />
            </div>
            <div className="space-y-2">
              <Label>
                Hold until{" "}
                <span className="text-muted-foreground text-xs">
                  (optional)
                </span>
              </Label>
              <Input
                type="date"
                value={holdUntil}
                onChange={(e) => setHoldUntil(e.target.value)}
                data-testid={`input-hold-until-${item.id}`}
              />
              <p className="text-[11px] text-muted-foreground">
                Leave blank for indefinite hold. You will be reminded daily.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowHoldModal(false)}
              data-testid={`button-cancel-hold-${item.id}`}
            >
              Cancel
            </Button>
            <Button
              disabled={!holdReason}
              onClick={handleHoldConfirm}
              className="bg-amber-500 text-white"
              data-testid={`button-confirm-hold-${item.id}`}
            >
              <PauseCircle className="h-4 w-4 mr-2" />
              Put On Hold
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Request Info Modal */}
      <Dialog
        open={showRequestInfoModal}
        onOpenChange={setShowRequestInfoModal}
      >
        <DialogContent
          className="max-w-md"
          data-testid={`dialog-request-info-${item.id}`}
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Request Information
            </DialogTitle>
            <DialogDescription>
              {item.invoiceNumber} · {item.vendor} · $
              {Math.abs(item.amount).toLocaleString()}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Direct to</Label>
              <Select
                value={requestInfoDirection}
                onValueChange={(v) =>
                  setRequestInfoDirection(v as "supplier" | "internal")
                }
              >
                <SelectTrigger
                  data-testid={`select-request-info-direction-${item.id}`}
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
              <Label className="text-sm font-medium">
                Question / Request <span className="text-destructive">*</span>
              </Label>
              <Textarea
                placeholder="Describe what information you need..."
                rows={4}
                value={requestInfoText}
                onChange={(e) => setRequestInfoText(e.target.value)}
                className="resize-none"
                data-testid={`input-request-info-text-${item.id}`}
              />
            </div>
            <div className="flex items-start gap-2 px-3 py-2 rounded-md bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800">
              <Info className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-700 dark:text-amber-400">
                Sending this request will <strong>pause the SLA clock</strong>{" "}
                until a response is received.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowRequestInfoModal(false)}
            >
              Cancel
            </Button>
            <Button
              disabled={!requestInfoText.trim()}
              onClick={() => {
                toast({
                  title: "Information request sent",
                  description: `Request sent to ${requestInfoDirection === "supplier" ? "supplier" : "internal team"}. SLA clock paused.`,
                });
                setShowRequestInfoModal(false);
              }}
              data-testid={`button-confirm-request-info-${item.id}`}
            >
              <MessageSquare className="h-4 w-4 mr-2" />
              Send Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Return to AP Modal */}
      <Dialog open={showReturnToAPModal} onOpenChange={setShowReturnToAPModal}>
        <DialogContent
          className="max-w-lg"
          data-testid={`dialog-return-ap-${item.id}`}
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
              <CornerDownLeft className="h-5 w-5" />
              Return Invoice to AP Team
            </DialogTitle>
            <DialogDescription>
              {item.invoiceNumber} · {item.vendor} · $
              {Math.abs(item.amount).toLocaleString()}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div
              className="flex items-start gap-3 p-3 rounded-md"
              style={{ background: "#EFF6FF", borderLeft: "3px solid #1E40AF" }}
            >
              <CornerDownLeft className="h-4 w-4 text-blue-700 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs font-semibold text-blue-800 uppercase tracking-wide mb-0.5">
                  Returning to AP team
                </p>
                <p className="text-sm text-blue-900">
                  This invoice will be returned to the last AP processor who
                  handled it. The approval chain will be reset and the SLA clock
                  restarted.
                </p>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">
                Reason for return <span className="text-destructive">*</span>
              </Label>
              <Select
                value={returnToAPReason}
                onValueChange={setReturnToAPReason}
              >
                <SelectTrigger
                  data-testid={`select-return-ap-reason-${item.id}`}
                >
                  <SelectValue placeholder="Select a reason..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="amount_mismatch">
                    Invoice amount does not match PO or contract
                  </SelectItem>
                  <SelectItem value="supplier_details">
                    Incorrect supplier details
                  </SelectItem>
                  <SelectItem value="missing_docs">
                    Missing or incorrect supporting documentation
                  </SelectItem>
                  <SelectItem value="gl_coding">
                    GL coding needs correction
                  </SelectItem>
                  <SelectItem value="duplicate">
                    Duplicate invoice suspected
                  </SelectItem>
                  <SelectItem value="date_incorrect">
                    Invoice date or period is incorrect
                  </SelectItem>
                  <SelectItem value="additional_approval">
                    Needs additional approval not in current chain
                  </SelectItem>
                  <SelectItem value="other">Other (requires text)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {returnToAPReason === "other" && (
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">
                  Please specify <span className="text-destructive">*</span>
                </Label>
                <input
                  type="text"
                  className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background"
                  placeholder="Describe the reason for return..."
                  value={returnToAPOtherText}
                  onChange={(e) => setReturnToAPOtherText(e.target.value)}
                  data-testid={`input-return-ap-other-${item.id}`}
                />
              </div>
            )}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">
                Additional notes for AP team{" "}
                <span className="text-muted-foreground font-normal">
                  (optional)
                </span>
              </Label>
              <Textarea
                placeholder="Provide any specific guidance to help the AP team correct this invoice..."
                rows={3}
                value={returnToAPNotes}
                onChange={(e) => setReturnToAPNotes(e.target.value)}
                className="resize-none"
                data-testid={`input-return-ap-notes-${item.id}`}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowReturnToAPModal(false)}
            >
              Cancel
            </Button>
            <Button
              className="bg-amber-500 text-white"
              disabled={
                !returnToAPReason ||
                (returnToAPReason === "other" && !returnToAPOtherText.trim())
              }
              onClick={() => {
                toast({
                  title: "Invoice returned to AP",
                  description: `${item.invoiceNumber} has been returned to the AP team for correction. Approval chain reset.`,
                });
                setShowReturnToAPModal(false);
              }}
              data-testid={`button-confirm-return-ap-${item.id}`}
            >
              <CornerDownLeft className="h-4 w-4 mr-2" />
              Return to AP
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delegate Modal */}
      <Dialog open={showDelegateModal} onOpenChange={setShowDelegateModal}>
        <DialogContent
          className="max-w-md"
          data-testid={`dialog-delegate-${item.id}`}
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Delegate Approval
            </DialogTitle>
            <DialogDescription>
              {item.invoiceNumber} · {item.vendor} · $
              {Math.abs(item.amount).toLocaleString()}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">
                Delegate to <span className="text-destructive">*</span>
              </Label>
              <Select value={delegateTo} onValueChange={setDelegateTo}>
                <SelectTrigger data-testid={`select-delegate-to-${item.id}`}>
                  <SelectValue placeholder="Search colleagues..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="james_rivera">
                    James Rivera · AP Manager
                  </SelectItem>
                  <SelectItem value="priya_nair">
                    Priya Nair · AP Manager
                  </SelectItem>
                  <SelectItem value="michael_torres">
                    Michael Torres · Finance Controller
                  </SelectItem>
                  <SelectItem value="lisa_patel">
                    Lisa Patel · AP Specialist (Senior)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            {delegateTo && (
              <div
                className={`flex items-start gap-2.5 p-3 rounded-md border text-sm ${
                  delegateTo === "lisa_patel"
                    ? "bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800"
                    : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700"
                }`}
              >
                {delegateTo === "lisa_patel" ? (
                  <>
                    <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                    <p className="text-amber-800 dark:text-amber-200 text-xs">
                      <span className="font-semibold">
                        Lisa Patel's approval limit is $5,000.
                      </span>{" "}
                      This invoice (${Math.abs(item.amount).toLocaleString()}){" "}
                      {item.amount > 5000
                        ? "exceeds their authority. Consider delegating to an AP Manager instead."
                        : "is within their authority."}
                    </p>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <p className="text-slate-700 dark:text-slate-300 text-xs">
                      <span className="font-semibold">
                        {delegateTo === "james_rivera"
                          ? "James Rivera"
                          : delegateTo === "priya_nair"
                            ? "Priya Nair"
                            : "Michael Torres"}{" "}
                        can approve invoices up to $25,000.
                      </span>{" "}
                      This invoice (${Math.abs(item.amount).toLocaleString()}){" "}
                      {Math.abs(item.amount) <= 25000
                        ? "is within their authority."
                        : "exceeds their authority — consider escalating to the CFO."}
                    </p>
                  </>
                )}
              </div>
            )}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">
                Reason for delegation{" "}
                <span className="text-muted-foreground font-normal">
                  (optional)
                </span>
              </Label>
              <input
                type="text"
                className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background"
                placeholder="e.g. Out of office, conflict of interest..."
                value={delegateReason}
                onChange={(e) => setDelegateReason(e.target.value)}
                data-testid={`input-delegate-reason-${item.id}`}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">
                Delegation valid until{" "}
                <span className="text-muted-foreground font-normal">
                  (optional)
                </span>
              </Label>
              <input
                type="date"
                className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background"
                value={delegateUntil}
                onChange={(e) => setDelegateUntil(e.target.value)}
                data-testid={`input-delegate-until-${item.id}`}
              />
              <p className="text-xs text-muted-foreground">
                Leave blank to delegate indefinitely until actioned.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDelegateModal(false)}
            >
              Cancel
            </Button>
            <Button
              className="bg-[#FA1468] text-white"
              disabled={!delegateTo}
              onClick={() => {
                const nameMap: Record<string, string> = {
                  james_rivera: "James Rivera (AP Manager)",
                  priya_nair: "Priya Nair (AP Manager)",
                  michael_torres: "Michael Torres (Finance Controller)",
                  lisa_patel: "Lisa Patel (AP Specialist)",
                };
                toast({
                  title: `Invoice delegated to ${nameMap[delegateTo]}.`,
                  description:
                    "Approval step updated. Invoice has left your queue.",
                });
                setShowDelegateModal(false);
              }}
              data-testid={`button-confirm-delegate-${item.id}`}
            >
              <Users className="h-4 w-4 mr-2" />
              Delegate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

export default function Approvals() {
  const [activeTab, setActiveTab] = useState("my_queue");
  const [delegationOpen, setDelegationOpen] = useState(false);
  const [doaOpen, setDoaOpen] = useState(false);
  const [keepInformed, setKeepInformed] = useState(false);
  const { toast } = useToast();
  const { aiMode } = useSettings();

  const handleRecall = (invoiceNumber: string, status: string) => {
    if (status === "Approved by Delegate" || status === "Rejected by Delegate")
      return;
    toast({
      title: "Delegation recalled",
      description: `${invoiceNumber} returned to your queue.`,
    });
  };

  return (
    <div className="space-y-6" data-testid="page-approvals">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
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
              AI has identified 5 invoices with High confidence scores that can
              be batch-approved. All pass 3-way match and are within DoA limits.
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-primary/30" data-testid="tile-pending">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-1 mb-2">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                Pending My Decision
              </p>
              <Clock className="h-4 w-4 text-primary" />
            </div>
            <p
              className="text-3xl font-bold text-primary"
              data-testid="metric-pending-count"
            >
              7
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Total value: $143,850
            </p>
            <p className="text-xs mt-0.5">
              <span className="text-destructive font-medium">3 overdue</span>
              <span className="text-muted-foreground/60 mx-1">&middot;</span>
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
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-1 mb-2">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                SLA Overdue
              </p>
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </div>
            <p
              className="text-3xl font-bold text-destructive"
              data-testid="metric-overdue-count"
            >
              3
            </p>
            <p className="text-xs text-destructive/70 mt-1">
              Exceeded 24h target
            </p>
            <p className="text-xs text-destructive font-medium mt-0.5">
              Oldest: 2 days overdue
            </p>
          </CardContent>
        </Card>

        <Card data-testid="tile-delegated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-1 mb-2">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                Delegated Out
              </p>
              <UserCog className="h-4 w-4 text-muted-foreground" />
            </div>
            <p
              className="text-3xl font-bold"
              data-testid="metric-delegated-count"
            >
              2
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              To Sarah Chen &middot; Lisa Patel
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              1 actioned &middot; 1 pending
            </p>
          </CardContent>
        </Card>

        <Card
          className="border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/10"
          data-testid="tile-approved"
        >
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-1 mb-2">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                Approved This Week
              </p>
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            </div>
            <p
              className="text-3xl font-bold text-green-700 dark:text-green-400"
              data-testid="metric-approved-count"
            >
              24
            </p>
            <p className="text-xs text-green-600 dark:text-green-500 mt-1">
              $482,100 processed
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-1 border-b">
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
      </div>

      {activeTab === "my_queue" && (
        <div className="space-y-3" data-testid="tab-content-my-queue">
          {mockApprovalQueue.map((item) => (
            <ApprovalCard key={item.id} item={item} aiMode={aiMode} />
          ))}
        </div>
      )}

      {activeTab === "delegated" && (
        <div className="space-y-3" data-testid="tab-content-delegated">
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Supplier</TableHead>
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
                      ? "bg-slate-100 text-slate-600 border-slate-300"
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
                              Already actioned by delegate. Recall is no longer
                              available.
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
        <div className="space-y-3" data-testid="tab-content-approved">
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
                  <TableHead>Supplier</TableHead>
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
                        overall invoice may have been rejected or returned by a
                        subsequent approver.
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
                        <Link href={`/invoices/${c.invoiceNumber}`}>
                          <Button
                            variant="ghost"
                            size="sm"
                            data-testid={`link-open-${c.invoiceNumber}`}
                          >
                            <ExternalLink className="h-3.5 w-3.5 mr-1" />
                            Open
                          </Button>
                        </Link>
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
        <div className="space-y-3" data-testid="tab-content-rejected">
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
                  <TableHead>Supplier</TableHead>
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
                      <Link href={`/invoices/${r.invoiceNumber}`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          data-testid={`link-open-rejected-${r.invoiceNumber}`}
                        >
                          <ExternalLink className="h-3.5 w-3.5 mr-1" />
                          Open
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      )}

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
