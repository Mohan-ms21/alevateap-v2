import { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import {
  Bot, Brain, CheckCircle, FileText, ArrowRight,
  X, AlertTriangle, Sparkles, Pencil, Ban,
  Building2, DollarSign, Calendar, Hash,
  ShieldCheck, Package, ClipboardList, Search,
} from "lucide-react";
import type { Exception } from "@/components/ExceptionsTable";

interface AgentResolutionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  focusItem: {
    exception: Exception;
    errors: Array<{ type: string; detail: string }>;
    aiReasoning: string;
    aiSuggestion: string;
    confidenceScore: number;
    suggestedResolution: string;
  } | null;
  onAccept: (id: string, resolution: string, notes: string) => void;
  onCorrect: (id: string, correctedValue: string, notes: string) => void;
  onReject: (id: string, reason: string) => void;
}

interface DiffRow {
  field: string;
  before: string;
  after: string;
  source: string;
  icon: typeof DollarSign;
  actionLabel: string;
}

function generateDiffRows(exception: Exception, errors: Array<{ type: string; detail: string }>): DiffRow[] {
  return errors.map(err => {
    switch (err.type) {
      case "Price Variance": {
        const masterPrice = Math.round(exception.amount * 0.97);
        return {
          field: "Unit Price",
          before: `$${masterPrice.toLocaleString()}`,
          after: `$${exception.amount.toLocaleString()}`,
          source: "Invoice OCR",
          icon: DollarSign,
          actionLabel: "Approve Price",
        };
      }
      case "Tax Variance":
        return { field: "Tax Rate", before: "7.00%", after: "9.50%", source: "Tax Authority DB", icon: DollarSign, actionLabel: "Update Tax" };
      case "Quantity Variance":
        return { field: "Quantity", before: "100 units", after: "115 units", source: "Goods Receipt", icon: Package, actionLabel: "Adjust Qty" };
      case "Missing PO":
      case "Missing Header PO Reference":
        return { field: "PO Reference", before: "[Empty]", after: "Auto-matched", source: "PO Matching Engine", icon: ClipboardList, actionLabel: "Link PO" };
      case "Missing GL Account":
        return { field: "GL Account", before: "[Empty]", after: "6000-Software", source: "Supplier Rule", icon: ClipboardList, actionLabel: "Assign GL" };
      case "Missing Cost Center":
        return { field: "Cost Center", before: "[Empty]", after: "CC-4200", source: "Historical Pattern", icon: Building2, actionLabel: "Set Cost Center" };
      case "Duplicate Detected":
        return {
          field: "Document Status",
          before: `${exception.duplicateMatch?.invoiceNumber || "Original"} (Posted)`,
          after: `${exception.invoice} (Blocked)`,
          source: "Duplicate Engine",
          icon: AlertTriangle,
          actionLabel: "Block Duplicate",
        };
      case "Period Closed":
        return {
          field: "Posting Period",
          before: exception.problematicValue || "2024-01",
          after: "Current Open Period",
          source: "Period Calendar",
          icon: Calendar,
          actionLabel: "Repost Period",
        };
      case "Supplier Blocked":
        return { field: "Supplier Status", before: "Blocked", after: "Active (Pending)", source: "Supplier Master", icon: Building2, actionLabel: "Escalate Supplier" };
      case "Awaiting GR":
        return { field: "GR Status", before: "Not Received", after: "Reminder Sent", source: "Warehouse System", icon: Package, actionLabel: "Send GR Reminder" };
      case "Date Logic Error":
      case "Date Out of Range":
        return { field: "Document Date", before: err.detail || "Invalid", after: "Corrected", source: "Date Validation", icon: Calendar, actionLabel: "Fix Date" };
      default:
        return { field: err.type, before: "Expected", after: "Corrected", source: "System", icon: Hash, actionLabel: "Resolve" };
    }
  });
}

function generateActionSentence(diffRows: DiffRow[]): string {
  const parts = diffRows.map(row => {
    switch (row.actionLabel) {
      case "Link PO": return `Link ${row.after === "Auto-matched" ? "PO" : row.after}`;
      case "Approve Price": return `Approve Price Variance (${row.after})`;
      case "Update Tax": return `Update Tax Rate to ${row.after}`;
      case "Adjust Qty": return `Adjust Quantity to ${row.after}`;
      case "Assign GL": return `Assign GL ${row.after}`;
      case "Set Cost Center": return `Set Cost Center ${row.after}`;
      case "Block Duplicate": return "Block Duplicate Document";
      case "Repost Period": return "Repost to Open Period";
      case "Escalate Supplier": return "Escalate Supplier Block";
      case "Send GR Reminder": return "Send GR Reminder";
      case "Fix Date": return "Correct Document Date";
      default: return `Resolve ${row.field}`;
    }
  });
  if (parts.length <= 2) return parts.join(" and ");
  return parts.slice(0, -1).join(", ") + ", and " + parts[parts.length - 1];
}

function generateReferenceData(exception: Exception) {
  return {
    poNumber: `PO-${Math.floor(1000 + Math.random() * 9000)}`,
    poDate: "2024-11-15",
    poAmount: `$${Math.round(exception.amount * 0.97).toLocaleString()}`,
    vendorId: `V-${Math.floor(10000 + Math.random() * 90000)}`,
    paymentTerms: "Net 30",
    lastThreeInvoices: [
      { inv: `INV-${Math.floor(2024000 + Math.random() * 999)}`, amount: `$${Math.round(exception.amount * 0.98).toLocaleString()}`, status: "Paid" },
      { inv: `INV-${Math.floor(2024000 + Math.random() * 999)}`, amount: `$${Math.round(exception.amount * 1.01).toLocaleString()}`, status: "Paid" },
      { inv: `INV-${Math.floor(2024000 + Math.random() * 999)}`, amount: `$${Math.round(exception.amount * 0.99).toLocaleString()}`, status: "Paid" },
    ],
  };
}

export default function AgentResolutionModal({
  open,
  onOpenChange,
  focusItem,
  onAccept,
  onCorrect,
  onReject,
}: AgentResolutionModalProps) {
  const { toast } = useToast();
  const [mode, setMode] = useState<"review" | "correct">("review");
  const [fieldOverrides, setFieldOverrides] = useState<Record<string, string>>({});

  if (!focusItem) return null;

  const { exception, errors, aiReasoning, aiSuggestion, confidenceScore, suggestedResolution } = focusItem;
  const diffRows = generateDiffRows(exception, errors);
  const primaryDiff = diffRows[0] || { field: "Value", before: "N/A", after: "N/A", source: "System", icon: Hash, actionLabel: "Resolve" };
  const refData = generateReferenceData(exception);
  const actionSentence = generateActionSentence(diffRows);

  const confidenceColor = confidenceScore >= 80
    ? "bg-emerald-500"
    : confidenceScore >= 50
    ? "bg-amber-500"
    : "bg-red-500";

  const confidenceLabel = confidenceScore >= 80
    ? "text-emerald-700 dark:text-emerald-300"
    : confidenceScore >= 50
    ? "text-amber-700 dark:text-amber-300"
    : "text-red-700 dark:text-red-300";

  const handleAccept = () => {
    onAccept(exception.id, suggestedResolution, `AI recommendation accepted: ${actionSentence}`);
    setMode("review");
    setFieldOverrides({});
    onOpenChange(false);
  };

  const handleCorrectSubmit = () => {
    const corrections = Object.entries(fieldOverrides).filter(([, v]) => v.trim());
    if (corrections.length === 0) {
      toast({ title: "No Changes", description: "Please edit at least one field value.", variant: "destructive" });
      return;
    }
    const summary = corrections.map(([field, val]) => `${field}: ${val}`).join("; ");
    onCorrect(exception.id, summary, `Manual corrections: ${summary}`);
    setMode("review");
    setFieldOverrides({});
    onOpenChange(false);
  };

  const handleReject = () => {
    onReject(exception.id, `Document rejected: ${errors.map(e => e.type).join(", ")}`);
    setMode("review");
    setFieldOverrides({});
    onOpenChange(false);
  };

  const handleClose = () => {
    setMode("review");
    setFieldOverrides({});
    onOpenChange(false);
  };

  const handleStartCorrect = () => {
    const initial: Record<string, string> = {};
    diffRows.forEach(row => { initial[row.field] = row.after; });
    setFieldOverrides(initial);
    setMode("correct");
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className="max-w-5xl h-[85vh] flex flex-col p-0 gap-0"
        data-testid="agent-resolution-modal"
      >
        <DialogHeader className="px-6 pt-5 pb-3 border-b flex-shrink-0">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="space-y-1">
              <DialogTitle className="flex items-center gap-2 text-lg">
                <Bot className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                Resolution Proposal
              </DialogTitle>
              <DialogDescription className="flex items-center gap-3 flex-wrap">
                <span>{exception.invoice}</span>
                <Separator orientation="vertical" className="h-3" />
                <span>{exception.vendor}</span>
                <Separator orientation="vertical" className="h-3" />
                <span>${exception.amount.toLocaleString()}</span>
              </DialogDescription>
            </div>
            <div className="flex items-center gap-2">
              {errors.map((err, i) => (
                <Badge key={i} variant="destructive" className="text-xs" data-testid={`modal-error-badge-${i}`}>
                  {err.type}
                </Badge>
              ))}
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-2 divide-x">
          {/* Left Column: AI Reasoning & Proposal */}
          <ScrollArea className="h-full">
            <div className="p-6 space-y-5" data-testid="modal-left-column">
              {/* Confidence Meter */}
              <div className="space-y-2" data-testid="confidence-meter">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold flex items-center gap-2">
                    <Brain className="h-4 w-4" />
                    AI Confidence
                  </p>
                  <span className={`text-sm font-bold ${confidenceLabel}`}>{confidenceScore}%</span>
                </div>
                <div className="relative">
                  <Progress value={confidenceScore} className="h-3" />
                  <div
                    className={`absolute top-0 left-0 h-3 rounded-full ${confidenceColor} transition-all duration-1000`}
                    style={{
                      width: `${confidenceScore}%`,
                      animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
                    }}
                  />
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {confidenceScore >= 80
                    ? "High confidence — AI recommends auto-resolution"
                    : confidenceScore >= 50
                    ? "Moderate confidence — human review recommended"
                    : "Low confidence — manual intervention required"}
                </p>
              </div>

              <Separator />

              {/* The "Why" - Reasoning */}
              <div
                className="p-4 rounded-lg border border-blue-200/60 dark:border-blue-800/40"
                style={{
                  background: "linear-gradient(135deg, rgba(59,130,246,0.06) 0%, rgba(59,130,246,0.02) 100%)",
                }}
                data-testid="modal-reasoning"
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center bg-blue-100 dark:bg-blue-900/40 flex-shrink-0 mt-0.5">
                    <Bot className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="space-y-1.5 min-w-0">
                    <p className="text-xs font-semibold text-blue-800 dark:text-blue-300 uppercase tracking-wide">Reasoning</p>
                    <p className="text-sm text-blue-900 dark:text-blue-200 leading-relaxed" data-testid="modal-reasoning-text">
                      {aiReasoning}
                    </p>
                  </div>
                </div>
              </div>

              {/* Proposed Action Plan for multi-error items */}
              {errors.length > 1 && (
                <div
                  className="p-4 rounded-lg border border-violet-200/60 dark:border-violet-800/40"
                  style={{
                    background: "linear-gradient(135deg, rgba(139,92,246,0.06) 0%, rgba(139,92,246,0.02) 100%)",
                  }}
                  data-testid="modal-composite-proposal"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center bg-violet-100 dark:bg-violet-900/40 flex-shrink-0 mt-0.5">
                      <Sparkles className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                    </div>
                    <div className="space-y-2 min-w-0">
                      <p className="text-xs font-semibold text-violet-800 dark:text-violet-300 uppercase tracking-wide">Proposed Action Plan</p>
                      <p className="text-sm text-violet-900 dark:text-violet-200 leading-relaxed">
                        Agent has identified <span className="font-semibold">{errors.length} discrepancies</span> and recommends the following actions to resolve them.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Change Summary List */}
              <div className="space-y-2" data-testid="modal-change-summary">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Proposed Updates ({diffRows.length} {diffRows.length === 1 ? 'change' : 'changes'})
                  </p>
                  {mode === "correct" && (
                    <Badge variant="outline" className="text-[10px] border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-400">Editing</Badge>
                  )}
                </div>
                <div className="space-y-2">
                  {diffRows.map((row, i) => {
                    const Icon = row.icon;
                    return (
                      <div
                        key={i}
                        className="p-3 rounded-lg border bg-card shadow-sm"
                        data-testid={`diff-row-${i}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-7 h-7 rounded-md flex items-center justify-center bg-muted flex-shrink-0">
                            <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 mb-0.5">
                              <Badge variant="secondary" className="text-[10px] font-bold px-1.5 py-0">{row.actionLabel}</Badge>
                              <span className="text-xs font-semibold">{row.field}</span>
                            </div>
                            {mode === "correct" ? (
                              <Input
                                value={fieldOverrides[row.field] || ""}
                                onChange={(e) => setFieldOverrides(prev => ({ ...prev, [row.field]: e.target.value }))}
                                className="text-xs mt-1"
                                data-testid={`input-override-${i}`}
                              />
                            ) : (
                              <div className="flex items-center gap-1.5 text-xs mt-0.5">
                                <span className="text-red-600 dark:text-red-400 line-through">{row.before}</span>
                                <ArrowRight className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                                <span className="font-semibold" style={{ color: '#39b54a' }}>{row.after}</span>
                              </div>
                            )}
                          </div>
                          <span className="text-[10px] text-muted-foreground flex-shrink-0">{row.source}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recommended Action */}
              <div
                className="p-4 rounded-lg border border-emerald-200/60 dark:border-emerald-800/40"
                style={{
                  background: "linear-gradient(135deg, rgba(16,185,129,0.06) 0%, rgba(16,185,129,0.02) 100%)",
                }}
                data-testid="modal-suggestion"
              >
                <div className="flex items-start gap-3">
                  <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400 mt-1 flex-shrink-0" />
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 uppercase tracking-wide">Recommended Action</p>
                    <p className="text-sm text-emerald-900 dark:text-emerald-200 leading-relaxed font-medium" data-testid="modal-suggestion-text">
                      {actionSentence}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </ScrollArea>

          {/* Right Column: Contextual Evidence */}
          <ScrollArea className="h-full">
            <div className="p-6 space-y-5" data-testid="modal-right-column">
              {/* Invoice Document Preview */}
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5" />
                  Source Document
                </p>
                <div
                  className="rounded-lg border bg-muted/20 overflow-hidden relative"
                  data-testid="modal-document-preview"
                >
                  <div className="p-5 space-y-3 min-h-[220px]">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold">{exception.invoice}</p>
                          <p className="text-[10px] text-muted-foreground">{exception.vendor}</p>
                        </div>
                      </div>
                      <Button size="icon" variant="ghost" data-testid="button-zoom-document">
                        <Search className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    <div className="space-y-2">
                      <div className="h-2 w-3/4 rounded-full bg-muted" />
                      <div className="h-2 w-full rounded-full bg-muted" />
                      <div className="h-2 w-5/6 rounded-full bg-muted" />
                      <div className="h-2 w-2/3 rounded-full bg-muted" />
                    </div>
                    <Separator />
                    <div className="space-y-2">
                      <div className="h-2 w-full rounded-full bg-muted" />
                      <div className="h-2 w-4/5 rounded-full bg-muted" />
                      <div className="h-2 w-3/4 rounded-full bg-muted" />
                    </div>
                  </div>
                  <div className="mx-5 mb-4 p-3 rounded-md bg-amber-50/80 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
                      <div>
                        <p className="text-[10px] font-semibold text-amber-700 dark:text-amber-300 uppercase">Highlighted Field</p>
                        <p className="text-xs text-amber-800 dark:text-amber-200">{primaryDiff.field}: {primaryDiff.after}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Reference Data: The "Truth" */}
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Reference Data (Source of Truth)
                </p>

                <div className="space-y-2" data-testid="modal-reference-data">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2.5 rounded-md bg-muted/50">
                      <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <ClipboardList className="h-3 w-3" /> PO Number
                      </p>
                      <p className="text-xs font-semibold mt-0.5" data-testid="ref-po-number">{refData.poNumber}</p>
                    </div>
                    <div className="p-2.5 rounded-md bg-muted/50">
                      <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" /> PO Date
                      </p>
                      <p className="text-xs font-semibold mt-0.5">{refData.poDate}</p>
                    </div>
                    <div className="p-2.5 rounded-md bg-muted/50">
                      <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <DollarSign className="h-3 w-3" /> PO Amount
                      </p>
                      <p className="text-xs font-semibold mt-0.5">{refData.poAmount}</p>
                    </div>
                    <div className="p-2.5 rounded-md bg-muted/50">
                      <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Hash className="h-3 w-3" /> Supplier ID
                      </p>
                      <p className="text-xs font-semibold mt-0.5">{refData.vendorId}</p>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-md bg-muted/50">
                    <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                      <Building2 className="h-3 w-3" /> Payment Terms
                    </p>
                    <p className="text-xs font-semibold mt-0.5">{refData.paymentTerms}</p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Vendor History */}
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
                  <Package className="h-3.5 w-3.5" />
                  Supplier Document History
                </p>
                <div className="space-y-1.5" data-testid="modal-vendor-history">
                  {refData.lastThreeInvoices.map((inv, i) => (
                    <div key={i} className="flex items-center justify-between text-xs px-3 py-2 rounded-md bg-muted/40">
                      <div className="flex items-center gap-2">
                        <FileText className="h-3 w-3 text-muted-foreground" />
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              className="font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                              data-testid={`link-invoice-history-${i}`}
                            >
                              {inv.inv}
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>View Document Details</TooltipContent>
                        </Tooltip>
                      </div>
                      <div className="flex items-center gap-3">
                        <span>{inv.amount}</span>
                        <Badge variant="outline" className="text-[10px]">{inv.status}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Affected Lines */}
              {exception.affectedLines && exception.affectedLines.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Affected Line Items</p>
                    <div className="space-y-1.5">
                      {exception.affectedLines.map(line => (
                        <div key={line.lineNumber} className="flex items-center justify-between text-xs px-3 py-2 rounded-md bg-muted/40" data-testid={`modal-line-${line.lineNumber}`}>
                          <span className="text-muted-foreground">Line {line.lineNumber}: {line.description}</span>
                          <span className="font-medium">${line.amount.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Footer: 1-Click Training Actions */}
        <div className="flex-shrink-0 border-t px-6 py-4" data-testid="modal-footer">
          {mode === "correct" ? (
            <div className="flex items-center gap-3">
              <Button
                onClick={handleCorrectSubmit}
                className="text-white flex-1"
                style={{ backgroundColor: '#39b54a', borderColor: '#2d9240' }}
                data-testid="button-submit-correction"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Submit Corrections
              </Button>
              <Button
                variant="outline"
                onClick={() => { setMode("review"); setFieldOverrides({}); }}
                data-testid="button-cancel-correction"
              >
                Cancel
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Button
                onClick={handleAccept}
                className="text-white flex-1"
                style={{ backgroundColor: '#39b54a', borderColor: '#2d9240' }}
                data-testid="button-accept-recommendation"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Accept All & Train
              </Button>
              <Button
                variant="outline"
                onClick={handleStartCorrect}
                data-testid="button-correct-value"
              >
                <Pencil className="h-4 w-4 mr-2" />
                Correct Value
              </Button>
              <Button
                variant="outline"
                className="text-white"
                style={{ backgroundColor: '#ff0d5e', borderColor: '#d60b4e' }}
                onClick={handleReject}
                data-testid="button-reject-invoice"
              >
                <Ban className="h-4 w-4 mr-2" />
                Reject Document
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
