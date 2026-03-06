import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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
  matchedFields?: { field: string; poValue: string; invoiceValue: string; status: "match" | "mismatch" }[];
  triggerRule?: string;
  eInvoiceCompliant?: boolean;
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
    exceptionType: "Price Variance",
    exceptionAmount: 800,
    exceptionPercent: 20,
    doaLevel: "L3 — $5k–$25k",
    previousApprovers: [
      { name: "John Smith", role: "AP Clerk", action: "approved", at: "2024-03-16 09:15" },
    ],
    aiRecommendation: "Approve",
    aiConfidence: 91,
    aiReason: "3 matching approvals from this supplier in 90 days. Pattern consistent with supply chain price adjustments.",
    priority: "urgent",
    status: "pending",
    matchedFields: [
      { field: "PO Number", poValue: "PO-2024-1235", invoiceValue: "PO-2024-1235", status: "match" },
      { field: "Unit Price", poValue: "$100.00", invoiceValue: "$120.00", status: "mismatch" },
      { field: "Quantity", poValue: "40 HR", invoiceValue: "40 HR", status: "match" },
      { field: "Supplier", poValue: "Tech Solutions Inc.", invoiceValue: "Tech Solutions Inc.", status: "match" },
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
      { name: "Sarah Chen", role: "AP Specialist", action: "approved", at: "2024-03-22 11:30" },
      { name: "Michael Torres", role: "AP Manager", action: "approved", at: "2024-03-22 14:00" },
    ],
    aiRecommendation: "Approve",
    aiConfidence: 88,
    aiReason: "Clean 3-way match. Established supplier with 98/100 trust score. Amount within normal range for this supplier.",
    priority: "normal",
    status: "pending",
    matchedFields: [
      { field: "PO Number", poValue: "PO-2024-1240", invoiceValue: "PO-2024-1240", status: "match" },
      { field: "Unit Price", poValue: "$4,560.00", invoiceValue: "$4,560.00", status: "match" },
      { field: "Quantity", poValue: "10 EA", invoiceValue: "10 EA", status: "match" },
      { field: "Supplier", poValue: "Industrial Equipment Corp", invoiceValue: "Industrial Equipment Corp", status: "match" },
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
      { name: "Emily Rodriguez", role: "AP Specialist", action: "approved", at: "2024-03-21 10:15" },
    ],
    aiRecommendation: "Approve",
    aiConfidence: 94,
    aiReason: "Valid credit note linked to INV-2024-0891. GRN confirms partial return processed.",
    priority: "urgent",
    status: "pending",
    matchedFields: [
      { field: "Credit Note Ref", poValue: "INV-2024-0891", invoiceValue: "INV-2024-0891", status: "match" },
      { field: "Return Qty", poValue: "5 EA", invoiceValue: "5 EA", status: "match" },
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
    exceptionType: "Quantity Variance",
    exceptionAmount: 2300,
    exceptionPercent: 15,
    doaLevel: "L3 — $5k–$25k",
    previousApprovers: [
      { name: "Lisa Patel", role: "AP Supervisor", action: "approved", at: "2024-03-24 09:00" },
    ],
    aiRecommendation: "Request Info",
    aiConfidence: 67,
    aiReason: "Quantity variance of 15% exceeds tolerance. Warehouse GRN shows 85 units received vs 98 invoiced. Recommend GR confirmation before approval.",
    priority: "urgent",
    status: "pending",
    matchedFields: [
      { field: "PO Number", poValue: "PO-2024-1244", invoiceValue: "PO-2024-1244", status: "match" },
      { field: "Unit Price", poValue: "$191.33", invoiceValue: "$191.33", status: "match" },
      { field: "Quantity", poValue: "85 EA", invoiceValue: "98 EA", status: "mismatch" },
      { field: "Supplier", poValue: "Global Freight Services", invoiceValue: "Global Freight Services", status: "match" },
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

const mockCompleted = [
  { invoiceNumber: "INV-2024-0880", vendor: "Acme Corp", amount: 3200, decision: "Approved", date: "2024-03-25", outcome: "Paid" },
  { invoiceNumber: "INV-2024-0876", vendor: "Global Logistics Ltd", amount: 18400, decision: "Approved", date: "2024-03-24", outcome: "Paid" },
  { invoiceNumber: "INV-2024-0871", vendor: "Office Depot", amount: 3200, decision: "Rejected", date: "2024-03-24", outcome: "Returned to AP" },
  { invoiceNumber: "INV-2024-0868", vendor: "Tech Hardware Inc.", amount: 42500, decision: "Approved", date: "2024-03-23", outcome: "Scheduled" },
  { invoiceNumber: "INV-2024-0865", vendor: "Cleaning Services Co.", amount: 1850, decision: "Approved", date: "2024-03-22", outcome: "Paid" },
];

const approvalTabs = [
  { id: "my_queue", label: "My Queue", count: 7, urgent: 3 },
  { id: "exceptions", label: "Exceptions", count: 3, urgent: 2 },
  { id: "delegated", label: "Delegated Out", count: 2, urgent: 0 },
  { id: "completed", label: "Completed", count: 24, urgent: 0 },
];

function getConfidenceTier(confidence: number): { label: string; color: string; bg: string } {
  if (confidence >= 90) return { label: "High", color: "#16A34A", bg: "#DCFCE7" };
  if (confidence >= 75) return { label: "Medium", color: "#CA8A04", bg: "#FEF9C3" };
  return { label: "Low", color: "#E53935", bg: "#FEE2E2" };
}

function ApprovalCard({ item, aiMode }: { item: ApprovalQueueItem; aiMode: AIMode }) {
  const [expanded, setExpanded] = useState(false);
  const [comment, setComment] = useState("");
  const isOverdue = item.slaRemainingHours < 0;
  const isUrgent = item.priority === "urgent";
  const { toast } = useToast();
  const tier = getConfidenceTier(item.aiConfidence);
  const showAiConfidence = aiMode !== "rules-only";

  const handleApprove = () => {
    toast({ title: "Invoice Approved", description: `${item.invoiceNumber} has been approved and forwarded to the next level.` });
  };

  const handleReject = () => {
    toast({ title: "Invoice Rejected", description: `${item.invoiceNumber} has been rejected and returned to AP.`, variant: "destructive" });
  };


  return (
    <Card className={`border transition-all ${isUrgent ? "border-destructive/40 shadow-sm" : "border-border"}`} data-testid={`card-approval-${item.id}`}>
      <CardContent className="p-0">
        <div className="flex items-start gap-4 p-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono font-semibold text-sm">{item.invoiceNumber}</span>
              {item.docType && (
                <Badge variant="outline" className="text-[10px]">{item.docType}</Badge>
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
                    backgroundColor: item.eInvoiceCompliant ? "#DCFCE7" : "#FEF9C3",
                    color: item.eInvoiceCompliant ? "#16A34A" : "#CA8A04",
                  }}
                  data-testid={`badge-einvoice-${item.id}`}
                >
                  <ShieldCheck className="h-3 w-3 mr-1" />
                  {item.eInvoiceCompliant ? "e-Invoice" : "Non e-Invoice"}
                </Badge>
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
              <span className={`font-semibold ${item.amount < 0 ? "text-blue-600" : "text-foreground"}`}>
                {item.amount < 0 ? "-" : ""}${Math.abs(item.amount).toLocaleString()}
              </span>
              <span className="text-muted-foreground/40">&middot;</span>
              <span>Due {new Date(item.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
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
              <span className="text-[11px] text-muted-foreground whitespace-nowrap">{item.doaLevel}</span>
            </div>

            {item.previousApprovers.length > 0 && (
              <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                <span className="text-[10px] text-muted-foreground">Approved by:</span>
                {item.previousApprovers.map((prev, i) => (
                  <span key={i} className="flex items-center gap-1 text-[10px] bg-green-100 dark:bg-green-950/30 text-green-700 px-1.5 py-0.5 rounded-full">
                    <CheckCircle2 className="h-2.5 w-2.5" />
                    {prev.name}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex-shrink-0 flex flex-col items-end gap-2">
            {showAiConfidence && (
              <div className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border font-medium ${
                item.aiRecommendation === "Approve"
                  ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-950/20 dark:text-green-400"
                  : item.aiRecommendation === "Request Info"
                  ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400"
                  : "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/20 dark:text-red-400"
              }`} data-testid={`badge-ai-recommendation-${item.id}`}>
                <Sparkles className="h-3 w-3" />
                AI: {item.aiRecommendation} &middot; {item.aiConfidence}%
              </div>
            )}

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setExpanded(!expanded)} data-testid={`button-details-${item.id}`}>
                {expanded ? <ChevronUp className="h-3.5 w-3.5 mr-1" /> : <ChevronDown className="h-3.5 w-3.5 mr-1" />}
                Details
              </Button>
              <Button variant="outline" size="sm" className="border-destructive/40 text-destructive" onClick={handleReject} data-testid={`button-reject-${item.id}`}>
                <XCircle className="h-3.5 w-3.5 mr-1" />
                Reject
              </Button>
              <Button size="sm" className="bg-green-600 text-white" onClick={handleApprove} data-testid={`button-approve-${item.id}`}>
                {aiMode === "ai-agents" && <Sparkles className="h-3.5 w-3.5 mr-1" />}
                {aiMode !== "ai-agents" && <CheckCircle2 className="h-3.5 w-3.5 mr-1" />}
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
                  <div className="flex items-start gap-2 p-3 rounded-lg bg-violet-50 dark:bg-violet-950/20 border border-violet-200 dark:border-violet-800" data-testid={`section-ai-reasoning-${item.id}`}>
                    <Sparkles className="h-4 w-4 text-violet-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-violet-700 dark:text-violet-400 mb-1">
                        AI Reasoning
                        <span className="ml-2 font-normal text-violet-600/70">&middot; {item.aiConfidence}% confidence</span>
                      </p>
                      <p className="text-xs text-muted-foreground leading-relaxed">{item.aiReason}</p>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-lg bg-muted/40 border" data-testid={`section-exception-details-${item.id}`}>
                    <p className="text-xs font-semibold mb-2 flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                      Exception Details
                    </p>
                    {item.triggerRule && (
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2">
                        <AlertTriangle className="h-3 w-3 text-amber-500" />
                        <span className="font-mono text-[11px]">{item.triggerRule}</span>
                      </div>
                    )}
                  </div>
                )}

                {item.matchedFields && item.matchedFields.length > 0 && (
                  <div className="p-3 rounded-lg border bg-background" data-testid={`section-minidiff-${item.id}`}>
                    <p className="text-xs font-semibold mb-2 flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                      MiniDiff Evidence
                    </p>
                    <div className="space-y-1">
                      {item.matchedFields.map((f) => (
                        <div key={f.field} className="flex items-center gap-2 text-xs" data-testid={`row-minidiff-${item.id}-${f.field.toLowerCase().replace(/\s/g, "-")}`}>
                          {f.status === "match" ? (
                            <CheckCircle2 className="h-3 w-3 text-green-600 flex-shrink-0" />
                          ) : (
                            <XCircle className="h-3 w-3 text-red-500 flex-shrink-0" />
                          )}
                          <span className="w-24 text-muted-foreground font-medium">{f.field}</span>
                          <span className="font-mono">{f.poValue}</span>
                          {f.status === "mismatch" && (
                            <>
                              <ArrowRight className="h-3 w-3 text-red-400" />
                              <span className="font-mono text-red-600 dark:text-red-400">{f.invoiceValue}</span>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2 flex-wrap" data-testid={`section-approval-chain-${item.id}`}>
                  {item.previousApprovers.map((prev, i) => (
                    <div key={i} className="contents">
                      <div className="flex items-center gap-1.5 text-xs bg-green-50 dark:bg-green-950/20 px-2 py-1 rounded-lg border border-green-200">
                        <Avatar className="h-5 w-5">
                          <AvatarFallback className="text-[10px] bg-green-600 text-white">
                            {prev.name.split(" ").map((n) => n[0]).join("")}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-green-700">{prev.name}</span>
                        <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                        <span className="text-muted-foreground">{prev.at}</span>
                      </div>
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
                    </div>
                  ))}
                  <div className="flex items-center gap-1.5 text-xs bg-primary/10 px-2 py-1 rounded-lg border border-primary/30">
                    <Avatar className="h-5 w-5">
                      <AvatarFallback className="text-[10px] bg-primary text-primary-foreground">MS</AvatarFallback>
                    </Avatar>
                    <span className="font-medium text-primary">You</span>
                    <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                  </div>
                  {Array.from({ length: item.totalLevels - item.approvalLevel }).map((_, i) => (
                    <div key={i} className="contents">
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/30" />
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground/50 px-2 py-1 rounded-lg border border-dashed border-muted-foreground/20">
                        <Avatar className="h-5 w-5">
                          <AvatarFallback className="text-[10px] bg-muted">?</AvatarFallback>
                        </Avatar>
                        <span>Level {item.approvalLevel + i + 1}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 flex flex-col justify-center">
                <Button variant="outline" size="sm" className="w-full justify-start text-xs" data-testid={`button-open-invoice-${item.id}`}>
                  <ExternalLink className="h-3.5 w-3.5 mr-2" />
                  Open Full Invoice
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start text-xs" data-testid={`button-request-info-${item.id}`}>
                  <MessageSquare className="h-3.5 w-3.5 mr-2" />
                  Request Info
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start text-xs" data-testid={`button-delegate-${item.id}`}>
                  <Users className="h-3.5 w-3.5 mr-2" />
                  Delegate
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start text-xs" data-testid={`button-hold-${item.id}`}>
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
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function Approvals() {
  const [activeTab, setActiveTab] = useState("my_queue");
  const [delegationOpen, setDelegationOpen] = useState(false);
  const [doaOpen, setDoaOpen] = useState(false);
  const { toast } = useToast();
  const { aiMode } = useSettings();

  const exceptionQueue = mockApprovalQueue.filter((item) => item.exceptionType !== null);

  const handleRecall = (invoiceNumber: string) => {
    toast({ title: "Delegation recalled", description: `${invoiceNumber} returned to your queue.` });
  };

  return (
    <div className="space-y-6" data-testid="page-approvals">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">Approvals</h1>
          <p className="text-sm text-muted-foreground mt-1">Invoices and exceptions assigned to you for review and decision</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Badge
            variant="outline"
            className="text-[10px] no-default-hover-elevate no-default-active-elevate"
            data-testid="badge-ai-mode"
          >
            {aiMode === "rules-only" && "Rules Only"}
            {aiMode === "ai-assisted" && "AI Assisted"}
            {aiMode === "ai-agents" && "AI Agents"}
          </Badge>
          <Button variant="outline" size="sm" onClick={() => setDelegationOpen(true)} data-testid="button-manage-delegation">
            <UserCog className="h-4 w-4 mr-2" />
            Manage Delegation
          </Button>
          <Button variant="outline" size="sm" onClick={() => setDoaOpen(true)} data-testid="button-doa-limits">
            <BookOpen className="h-4 w-4 mr-2" />
            My DoA Limits
          </Button>
        </div>
      </div>

      {aiMode === "ai-agents" && (
        <div className="flex items-center gap-3 p-3 rounded-md border border-violet-200 dark:border-violet-800 bg-violet-50 dark:bg-violet-950/20" data-testid="banner-smart-batch">
          <Sparkles className="h-5 w-5 text-violet-500 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-violet-700 dark:text-violet-400">Smart Batch Approvals Available</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              AI has identified 5 invoices with High confidence scores that can be batch-approved. All pass 3-way match and are within DoA limits.
            </p>
          </div>
          <Button size="sm" className="bg-violet-600 text-white flex-shrink-0" data-testid="button-smart-batch-approve">
            <Sparkles className="h-3.5 w-3.5 mr-1" />
            Review Batch
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-primary/30" data-testid="tile-pending">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-1 mb-2">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Pending My Decision</p>
              <Clock className="h-4 w-4 text-primary" />
            </div>
            <p className="text-3xl font-bold text-primary" data-testid="metric-pending-count">7</p>
            <p className="text-xs text-muted-foreground mt-1">Total value: $143,850</p>
          </CardContent>
        </Card>

        <Card className="border-destructive/30 bg-destructive/5" data-testid="tile-overdue">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-1 mb-2">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">SLA Overdue</p>
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </div>
            <p className="text-3xl font-bold text-destructive" data-testid="metric-overdue-count">3</p>
            <p className="text-xs text-destructive/70 mt-1">Exceeded 24h target</p>
          </CardContent>
        </Card>

        <Card data-testid="tile-delegated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-1 mb-2">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Delegated Out</p>
              <UserCog className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-3xl font-bold" data-testid="metric-delegated-count">2</p>
            <p className="text-xs text-muted-foreground mt-1">To Sarah Chen &middot; Lisa Patel</p>
          </CardContent>
        </Card>

        <Card className="border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/10" data-testid="tile-approved">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-1 mb-2">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Approved This Week</p>
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            </div>
            <p className="text-3xl font-bold text-green-700 dark:text-green-400" data-testid="metric-approved-count">24</p>
            <p className="text-xs text-green-600 dark:text-green-500 mt-1">$482,100 processed</p>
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
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 no-default-hover-elevate no-default-active-elevate">
              {tab.count}
            </Badge>
            {tab.urgent > 0 && (
              <Badge variant="destructive" className="text-[10px] px-1.5 py-0 h-4 no-default-hover-elevate no-default-active-elevate">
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

      {activeTab === "exceptions" && (
        <div className="space-y-3" data-testid="tab-content-exceptions">
          <div className="flex items-center gap-2 p-3 rounded-md bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 text-sm text-amber-700 dark:text-amber-400">
            <AlertTriangle className="h-4 w-4 flex-shrink-0" />
            These invoices have unresolved exceptions. You can approve with exception override or reject. Use Resolution Center to fix the underlying issue first.
          </div>
          {exceptionQueue.map((item) => (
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
                {mockDelegated.map((d) => (
                  <TableRow key={d.invoiceNumber} data-testid={`row-delegated-${d.invoiceNumber}`}>
                    <TableCell className="font-mono text-sm">{d.invoiceNumber}</TableCell>
                    <TableCell>{d.vendor}</TableCell>
                    <TableCell className="font-semibold">${d.amount.toLocaleString()}</TableCell>
                    <TableCell>{d.delegatedTo}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{d.delegatedOn}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{d.validUntil}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px]">{d.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" onClick={() => handleRecall(d.invoiceNumber)} data-testid={`button-recall-${d.invoiceNumber}`}>
                        <RotateCcw className="h-3.5 w-3.5 mr-1" />
                        Recall
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      )}

      {activeTab === "completed" && (
        <div className="space-y-3" data-testid="tab-content-completed">
          <div className="flex items-center gap-2 p-3 rounded-md bg-muted/40 border text-sm text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
            This week: 24 approved ($482,100) &middot; 1 rejected ($3,200) &middot; Avg decision time: 1.8h
          </div>
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Your Decision</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Outcome</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockCompleted.map((c) => (
                  <TableRow key={c.invoiceNumber} data-testid={`row-completed-${c.invoiceNumber}`}>
                    <TableCell className="font-mono text-sm">{c.invoiceNumber}</TableCell>
                    <TableCell>{c.vendor}</TableCell>
                    <TableCell className="font-semibold">${c.amount.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge
                        variant={c.decision === "Approved" ? "default" : "destructive"}
                        className={`text-[10px] ${c.decision === "Approved" ? "bg-green-600 text-white" : ""}`}
                      >
                        {c.decision}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">{c.date}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{c.outcome}</TableCell>
                    <TableCell>
                      <Link href={`/invoices/${c.invoiceNumber}`}>
                        <Button variant="ghost" size="sm" data-testid={`link-open-${c.invoiceNumber}`}>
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
            <DialogDescription>Configure automatic delegation of approvals while you are away</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4 p-3 rounded-lg bg-muted/40 border">
              <div>
                <p className="text-sm font-medium">Out of Office</p>
                <p className="text-xs text-muted-foreground">Automatically delegate all approvals while away</p>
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
                  <SelectItem value="lisa">Lisa Patel — AP Supervisor</SelectItem>
                  <SelectItem value="james">James Wilson — Finance Controller</SelectItem>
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
              </div>
            </div>

            <div className="space-y-2">
              <Label>Delegation Scope</Label>
              <RadioGroup defaultValue="all">
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="all" id="scope-all" data-testid="radio-scope-all" />
                  <Label htmlFor="scope-all">All approvals</Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="below_limit" id="scope-below" data-testid="radio-scope-below" />
                  <Label htmlFor="scope-below">Only below my DoA limit</Label>
                </div>
              </RadioGroup>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDelegationOpen(false)} data-testid="button-cancel-delegation">Cancel</Button>
            <Button onClick={() => { setDelegationOpen(false); toast({ title: "Delegation saved", description: "Your delegation settings have been updated." }); }} data-testid="button-save-delegation">Save Delegation</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={doaOpen} onOpenChange={setDoaOpen}>
        <DialogContent className="max-w-lg" data-testid="dialog-doa">
          <DialogHeader>
            <DialogTitle>My Delegation of Authority</DialogTitle>
            <DialogDescription>Your approval authority limits by invoice type</DialogDescription>
          </DialogHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Level</TableHead>
                <TableHead>Invoice Type</TableHead>
                <TableHead>Limit</TableHead>
                <TableHead>With Exceptions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>L2</TableCell>
                <TableCell>Standard Invoice</TableCell>
                <TableCell>Up to $5,000</TableCell>
                <TableCell>Up to $2,000</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>L3</TableCell>
                <TableCell>Standard Invoice</TableCell>
                <TableCell>$5,000–$25,000</TableCell>
                <TableCell>$5,000–$15,000</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>L3</TableCell>
                <TableCell>Credit Note</TableCell>
                <TableCell>Up to $10,000</TableCell>
                <TableCell>Up to $5,000</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>L3</TableCell>
                <TableCell>PO-Backed</TableCell>
                <TableCell>Up to $25,000</TableCell>
                <TableCell>Up to $25,000</TableCell>
              </TableRow>
            </TableBody>
          </Table>

          {aiMode !== "rules-only" && (
          <div className="border-t pt-4 mt-2" data-testid="section-ai-delegation">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-4 w-4 text-violet-500" />
              <p className="text-sm font-semibold">AI Delegation Preferences</p>
            </div>

            {aiMode === "ai-assisted" ? (
              <div className="space-y-3" data-testid="section-ai-delegation-locked">
                <div className="flex items-center gap-2 p-3 rounded-md bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 text-xs text-amber-700 dark:text-amber-400">
                  <Lock className="h-3.5 w-3.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">AI Delegation requires AI Agents mode.</p>
                    <p className="mt-0.5">Go to Global Settings &rarr; General & AI to upgrade.</p>
                  </div>
                  <Link href="/settings/global">
                    <Button variant="outline" size="sm" className="ml-auto text-xs flex-shrink-0" data-testid="button-go-to-settings">
                      Open Settings
                      <ArrowRight className="h-3 w-3 ml-1" />
                    </Button>
                  </Link>
                </div>
                <div className="opacity-50 pointer-events-none space-y-2">
                  <div className="flex items-center justify-between gap-4 p-2 rounded-lg bg-muted/40 border">
                    <div>
                      <p className="text-xs font-medium">Auto-approve High Confidence</p>
                      <p className="text-[10px] text-muted-foreground">Automatically approve invoices above confidence threshold</p>
                    </div>
                    <Switch disabled data-testid="switch-auto-approve-disabled" />
                  </div>
                  <div className="flex items-center justify-between gap-4 p-2 rounded-lg bg-muted/40 border">
                    <div>
                      <p className="text-xs font-medium">Auto-escalate Low Confidence</p>
                      <p className="text-[10px] text-muted-foreground">Escalate invoices below threshold to next approval level</p>
                    </div>
                    <Switch disabled data-testid="switch-auto-escalate-disabled" />
                  </div>
                  <div className="flex items-center justify-between gap-4 p-2 rounded-lg bg-muted/40 border">
                    <div>
                      <p className="text-xs font-medium">Smart OOO Gatekeeper</p>
                      <p className="text-[10px] text-muted-foreground">AI manages your queue when out of office</p>
                    </div>
                    <Switch disabled data-testid="switch-smart-ooo-disabled" />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2" data-testid="section-ai-delegation-active">
                <div className="flex items-center justify-between gap-4 p-2 rounded-lg bg-muted/40 border">
                  <div>
                    <p className="text-xs font-medium">Auto-approve High Confidence</p>
                    <p className="text-[10px] text-muted-foreground">Automatically approve invoices above confidence threshold</p>
                  </div>
                  <Switch data-testid="switch-auto-approve" />
                </div>
                <div className="flex items-center justify-between gap-4 p-2 rounded-lg bg-muted/40 border">
                  <div>
                    <p className="text-xs font-medium">Auto-escalate Low Confidence</p>
                    <p className="text-[10px] text-muted-foreground">Escalate invoices below threshold to next approval level</p>
                  </div>
                  <Switch data-testid="switch-auto-escalate" />
                </div>
                <div className="flex items-center justify-between gap-4 p-2 rounded-lg bg-muted/40 border">
                  <div>
                    <p className="text-xs font-medium">Smart OOO Gatekeeper</p>
                    <p className="text-[10px] text-muted-foreground">AI manages your queue intelligently when you are out of office</p>
                  </div>
                  <Switch data-testid="switch-smart-ooo" />
                </div>
              </div>
            )}
          </div>
          )}

          <p className="text-xs text-muted-foreground mt-2" data-testid="text-doa-footer">
            Limits set by Finance Controller. Last updated: Feb 2024. Contact finance@company.com to request changes.
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
