import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import {
  CheckCircle2, AlertTriangle, Clock, XCircle, GitBranch, AlertCircle,
  ChevronRight, Maximize2, Minimize2, RefreshCw, Save, Undo2, Play,
  MoreHorizontal, FileText, Copy, Plus, Trash2, Check, X, Search,
  ArrowUpDown, Package, Receipt, History, Layers, Info, ChevronDown,
  Shield, Zap, Flag, User, Eye, ScanLine, ListFilter,
} from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// ─── Types ───────────────────────────────────────────────────────────────────

type MatchStatus =
  | "Exact Match" | "Within Tolerance" | "Partially Matched"
  | "Awaiting Service Entry" | "Price Variance" | "Quantity Variance"
  | "Non-PO" | "Manually Matched" | "Match Overridden" | "Missing PO";

type CodingStatus =
  | "Coded" | "Inherited from PO" | "Rule Coded" | "Manually Coded"
  | "Split (2)" | "Split (3)" | "Missing Coding" | "ERP Validation Pending";

type ApprovalStatus =
  | "Approved" | "Pending Approval" | "Not Started" | "Covered by Header Approval" | "Rejected";

interface WBInvoiceLine {
  id: string;
  lineNumber: number;
  lineType: string;
  description: string;
  quantity: number;
  uom: string;
  unitPrice: number;
  netAmount: number;
  taxAmount: number;
  grossAmount: number;
  poNumber: string;
  poLineRef: number;
  matchStatus: MatchStatus;
  codingStatus: CodingStatus;
  approvalStatus: ApprovalStatus;
  approver?: string;
  approvalStep?: string;
  hasException: boolean;
  exceptionText?: string;
  materialNumber?: string;
  supplierPartNumber?: string;
  isManualOverride?: boolean;
}

interface POMatchData {
  lineId: string;
  matchModel: "2-Way" | "3-Way";
  poNumber: string;
  poLine: number;
  poDescription: string;
  supplier: string;
  poType: string;
  orderedQty: number;
  receivedQty: number;
  prevInvoicedQty: number;
  currentInvoiceQty: number;
  openQtyBefore: number;
  projOpenQtyAfter: number;
  poUnitPrice: number;
  invoiceUnitPrice: number;
  prevInvoicedAmount: number;
  currentInvoiceAmount: number;
  openAmountBefore: number;
  projOpenAmountAfter: number;
  currency: string;
  grRequired: boolean;
  matchResult: string;
  tolerancePct: number;
  varianceAmount: number;
  variancePct: number;
  receiptRef?: string;
  matchedBy: string;
  overrideReason?: string;
  previousMatch?: string;
  isManualOverride?: boolean;
}

interface POCandidate {
  id: string;
  poNumber: string;
  poLine: number;
  description: string;
  materialNumber: string;
  openQty: number;
  openAmount: number;
  unitPrice: number;
  matchedBy: string;
  candidateStatus: "Best Match" | "Alternative" | "Reviewed";
}

interface ReceiptLine {
  id: string;
  type: "GR" | "SE";
  docNumber: string;
  receiptDate: string;
  poLine: number;
  qty: number;
  uom: string;
  availableQty: number;
  consumedQty: number;
  deliveryNote: string;
  status: "Open" | "Consumed" | "Partial";
}

interface POHistoryItem {
  id: string;
  docType: string;
  docNumber: string;
  date: string;
  qty: number;
  amount: number;
  status: string;
}

interface CodingDistribution {
  id: string;
  lineRef: string;
  allocationPct: number;
  amount: number;
  glAccount: string;
  costCenter: string;
  profitCenter: string;
  projectCode: string;
  taxCode: string;
  codingSource: string;
  validationStatus: "Valid" | "ERP Validation Pending" | "Invalid" | "Ready for Posting";
  ruleId?: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const WB_INVOICE_LINES: WBInvoiceLine[] = [
  {
    id: "wbl-10", lineNumber: 10, lineType: "Item",
    description: "Industrial equipment - batch A",
    quantity: 5, uom: "EA", unitPrice: 3500, netAmount: 17500, taxAmount: 1750, grossAmount: 19250,
    poNumber: "PO-2026-0042", poLineRef: 10,
    matchStatus: "Exact Match", codingStatus: "Split (2)", approvalStatus: "Approved",
    approver: "James Wilson", approvalStep: "Completed",
    hasException: false,
    materialNumber: "MAT-EQ-0042", supplierPartNumber: "ACM-IND-BATCH-A",
  },
  {
    id: "wbl-20", lineNumber: 20, lineType: "Service",
    description: "Installation service",
    quantity: 1, uom: "SVC", unitPrice: 5863.64, netAmount: 5863.64, taxAmount: 586.36, grossAmount: 6450,
    poNumber: "PO-2026-0042", poLineRef: 20,
    matchStatus: "Awaiting Service Entry", codingStatus: "Inherited from PO", approvalStatus: "Not Started",
    hasException: true, exceptionText: "Missing Service Entry",
  },
  {
    id: "wbl-30", lineNumber: 30, lineType: "Item",
    description: "Extended warranty - 2yr",
    quantity: 1, uom: "EA", unitPrice: 2500, netAmount: 2500, taxAmount: 250, grossAmount: 2750,
    poNumber: "", poLineRef: 0,
    matchStatus: "Non-PO", codingStatus: "Split (3)", approvalStatus: "Pending Approval",
    approver: "Lisa Patel", approvalStep: "Step 1 of 2",
    hasException: false,
  },
  {
    id: "wbl-40", lineNumber: 40, lineType: "Item",
    description: "Spare parts kit — emergency order",
    quantity: 2, uom: "EA", unitPrice: 1249.50, netAmount: 2499, taxAmount: 249.90, grossAmount: 2748.90,
    poNumber: "PO-2026-0041", poLineRef: 5,
    matchStatus: "Match Overridden", codingStatus: "Manually Coded", approvalStatus: "Pending Approval",
    approver: "David Chen", approvalStep: "Step 1 of 2",
    hasException: true, exceptionText: "Manual override — original match replaced",
    isManualOverride: true,
  },
];

const PO_MATCH_DATA: Record<string, POMatchData> = {
  "wbl-10": {
    lineId: "wbl-10", matchModel: "3-Way",
    poNumber: "PO-2026-0042", poLine: 10,
    poDescription: "Industrial equipment - batch A",
    supplier: "Acme Supplies", poType: "Standard PO", orderedQty: 10,
    receivedQty: 7, prevInvoicedQty: 2, currentInvoiceQty: 5,
    openQtyBefore: 8, projOpenQtyAfter: 3,
    poUnitPrice: 3500, invoiceUnitPrice: 3500,
    prevInvoicedAmount: 7000, currentInvoiceAmount: 17500,
    openAmountBefore: 28000, projOpenAmountAfter: 10500,
    currency: "USD", grRequired: true,
    matchResult: "Exact Match", tolerancePct: 0,
    varianceAmount: 0, variancePct: 0,
    receiptRef: "GR-2026-0387",
    matchedBy: "Exact PO and PO line reference",
  },
  "wbl-20": {
    lineId: "wbl-20", matchModel: "3-Way",
    poNumber: "PO-2026-0042", poLine: 20,
    poDescription: "Installation service",
    supplier: "Acme Supplies", poType: "Service PO", orderedQty: 1,
    receivedQty: 0, prevInvoicedQty: 0, currentInvoiceQty: 1,
    openQtyBefore: 1, projOpenQtyAfter: 0,
    poUnitPrice: 5863.64, invoiceUnitPrice: 5863.64,
    prevInvoicedAmount: 0, currentInvoiceAmount: 5863.64,
    openAmountBefore: 5863.64, projOpenAmountAfter: 0,
    currency: "USD", grRequired: true,
    matchResult: "Awaiting Service Entry", tolerancePct: 2,
    varianceAmount: 0, variancePct: 0,
    receiptRef: "",
    matchedBy: "Exact PO and PO line reference",
  },
  "wbl-40": {
    lineId: "wbl-40", matchModel: "2-Way",
    poNumber: "PO-2026-0041", poLine: 5,
    poDescription: "Spare parts kit",
    supplier: "Acme Supplies", poType: "Standard PO", orderedQty: 5,
    receivedQty: 3, prevInvoicedQty: 1, currentInvoiceQty: 2,
    openQtyBefore: 4, projOpenQtyAfter: 2,
    poUnitPrice: 1200, invoiceUnitPrice: 1249.50,
    prevInvoicedAmount: 1200, currentInvoiceAmount: 2499,
    openAmountBefore: 4800, projOpenAmountAfter: 2301,
    currency: "USD", grRequired: false,
    matchResult: "Price Variance (4.1%)", tolerancePct: 3,
    varianceAmount: 99, variancePct: 4.13,
    matchedBy: "Manual selection",
    isManualOverride: true,
    overrideReason: "Better PO match identified",
    previousMatch: "PO-2026-0038 / Line 3",
  },
};

const PO_CANDIDATES: Record<string, POCandidate[]> = {
  "wbl-10": [
    { id: "poc-1", poNumber: "PO-2026-0042", poLine: 10, description: "Industrial equipment - batch A", materialNumber: "MAT-EQ-0042", openQty: 8, openAmount: 28000, unitPrice: 3500, matchedBy: "Exact PO and PO line reference", candidateStatus: "Best Match" },
    { id: "poc-2", poNumber: "PO-2026-0039", poLine: 3, description: "Industrial equipment - batch B", materialNumber: "MAT-EQ-0039", openQty: 3, openAmount: 10500, unitPrice: 3500, matchedBy: "Material number", candidateStatus: "Alternative" },
  ],
  "wbl-20": [
    { id: "poc-3", poNumber: "PO-2026-0042", poLine: 20, description: "Installation service", materialNumber: "", openQty: 1, openAmount: 5863.64, unitPrice: 5863.64, matchedBy: "Exact PO and PO line reference", candidateStatus: "Best Match" },
  ],
  "wbl-30": [],
  "wbl-40": [
    { id: "poc-4", poNumber: "PO-2026-0041", poLine: 5, description: "Spare parts kit", materialNumber: "MAT-SP-0041", openQty: 4, openAmount: 4800, unitPrice: 1200, matchedBy: "Manual selection", candidateStatus: "Best Match" },
    { id: "poc-5", poNumber: "PO-2026-0038", poLine: 3, description: "Spare parts - emergency", materialNumber: "MAT-SP-0038", openQty: 2, openAmount: 2400, unitPrice: 1200, matchedBy: "Material number", candidateStatus: "Reviewed" },
  ],
};

const RECEIPTS: Record<string, ReceiptLine[]> = {
  "wbl-10": [
    { id: "gr-1", type: "GR", docNumber: "GR-2026-0387", receiptDate: "Jul 15, 2026", poLine: 10, qty: 7, uom: "EA", availableQty: 5, consumedQty: 2, deliveryNote: "DN-2026-0112", status: "Partial" },
    { id: "gr-2", type: "GR", docNumber: "GR-2026-0312", receiptDate: "Jun 28, 2026", poLine: 10, qty: 3, uom: "EA", availableQty: 0, consumedQty: 3, deliveryNote: "DN-2026-0098", status: "Consumed" },
  ],
  "wbl-20": [],
  "wbl-30": [],
  "wbl-40": [
    { id: "gr-3", type: "GR", docNumber: "GR-2026-0401", receiptDate: "Jul 20, 2026", poLine: 5, qty: 3, uom: "EA", availableQty: 2, consumedQty: 1, deliveryNote: "DN-2026-0119", status: "Partial" },
  ],
};

const PO_HISTORY: Record<string, POHistoryItem[]> = {
  "wbl-10": [
    { id: "h1", docType: "GR", docNumber: "GR-2026-0312", date: "Jun 28, 2026", qty: 3, amount: 10500, status: "Posted" },
    { id: "h2", docType: "Invoice", docNumber: "INV-2026-0418", date: "Jun 30, 2026", qty: 2, amount: 7000, status: "Paid" },
    { id: "h3", docType: "GR", docNumber: "GR-2026-0387", date: "Jul 15, 2026", qty: 4, amount: 14000, status: "Posted" },
  ],
  "wbl-20": [
    { id: "h4", docType: "Service PO Line", docNumber: "PO-2026-0042/20", date: "May 1, 2026", qty: 1, amount: 5863.64, status: "Open" },
  ],
  "wbl-30": [],
  "wbl-40": [
    { id: "h5", docType: "GR", docNumber: "GR-2026-0401", date: "Jul 20, 2026", qty: 3, amount: 3600, status: "Posted" },
    { id: "h6", docType: "Invoice", docNumber: "INV-2026-0399", date: "Jul 10, 2026", qty: 1, amount: 1200, status: "Paid" },
  ],
};

const CODING_DATA: Record<string, CodingDistribution[]> = {
  "wbl-10": [
    { id: "cd-10-1", lineRef: "10.1", allocationPct: 60, amount: 10500, glAccount: "5200 — Plant & Equipment", costCenter: "CC-7000 Production", profitCenter: "PC-1000", projectCode: "", taxCode: "VAT-US", codingSource: "Inherited from PO", validationStatus: "Valid" },
    { id: "cd-10-2", lineRef: "10.2", allocationPct: 40, amount: 7000, glAccount: "5200 — Plant & Equipment", costCenter: "CC-2000 Finance", profitCenter: "PC-2000", projectCode: "PRJ-2026-007", taxCode: "VAT-US", codingSource: "Manual", validationStatus: "Valid" },
  ],
  "wbl-20": [
    { id: "cd-20-1", lineRef: "20.1", allocationPct: 100, amount: 5863.64, glAccount: "5200 — Plant & Equipment", costCenter: "CC-7000 Production", profitCenter: "PC-1000", projectCode: "", taxCode: "VAT-US", codingSource: "Inherited from PO", validationStatus: "Valid" },
  ],
  "wbl-30": [
    { id: "cd-30-1", lineRef: "30.1", allocationPct: 40, amount: 1000, glAccount: "6100 — Maintenance & Repair", costCenter: "CC-7000 Production", profitCenter: "PC-1000", projectCode: "", taxCode: "VAT-US", codingSource: "Business Rule", validationStatus: "ERP Validation Pending", ruleId: "BR-COD-022" },
    { id: "cd-30-2", lineRef: "30.2", allocationPct: 35, amount: 875, glAccount: "6100 — Maintenance & Repair", costCenter: "CC-2000 Finance", profitCenter: "PC-2000", projectCode: "", taxCode: "VAT-US", codingSource: "Business Rule", validationStatus: "ERP Validation Pending", ruleId: "BR-COD-022" },
    { id: "cd-30-3", lineRef: "30.3", allocationPct: 25, amount: 625, glAccount: "6100 — Maintenance & Repair", costCenter: "CC-3000 Operations", profitCenter: "PC-3000", projectCode: "", taxCode: "VAT-US", codingSource: "Business Rule", validationStatus: "ERP Validation Pending", ruleId: "BR-COD-022" },
  ],
  "wbl-40": [
    { id: "cd-40-1", lineRef: "40.1", allocationPct: 100, amount: 2499, glAccount: "6100 — Maintenance & Repair", costCenter: "CC-7000 Production", profitCenter: "PC-1000", projectCode: "PRJ-2026-011", taxCode: "VAT-US", codingSource: "Manual", validationStatus: "Valid" },
  ],
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

function MatchStatusBadge({ status }: { status: MatchStatus }) {
  const cfg: Record<MatchStatus, string> = {
    "Exact Match":          "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    "Within Tolerance":     "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-500",
    "Partially Matched":    "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    "Awaiting Service Entry":"bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    "Price Variance":       "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    "Quantity Variance":    "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
    "Non-PO":               "bg-slate-100 text-slate-600 dark:bg-slate-800/60 dark:text-slate-400",
    "Manually Matched":     "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    "Match Overridden":     "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
    "Missing PO":           "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  };
  return <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${cfg[status] ?? "bg-muted text-muted-foreground"}`}>{status}</span>;
}

function CodingStatusBadge({ status, onClick }: { status: CodingStatus; onClick?: () => void }) {
  const cfg: Record<CodingStatus, string> = {
    "Coded":                  "bg-emerald-100 text-emerald-700",
    "Inherited from PO":      "bg-blue-100 text-blue-700",
    "Rule Coded":             "bg-purple-100 text-purple-700",
    "Manually Coded":         "bg-slate-100 text-slate-600",
    "Split (2)":              "bg-violet-100 text-violet-700",
    "Split (3)":              "bg-violet-100 text-violet-700",
    "Missing Coding":         "bg-red-100 text-red-700",
    "ERP Validation Pending": "bg-amber-100 text-amber-700",
  };
  return (
    <span
      onClick={onClick}
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${cfg[status] ?? "bg-muted text-muted-foreground"} ${onClick ? "cursor-pointer hover:opacity-80" : ""}`}
    >
      {(status === "Split (2)" || status === "Split (3)") && <GitBranch className="h-3 w-3" />}
      {status}
    </span>
  );
}

function ApprovalBadge({ status }: { status: ApprovalStatus }) {
  const cfg: Record<ApprovalStatus, string> = {
    "Approved":                   "bg-emerald-100 text-emerald-700",
    "Pending Approval":           "bg-amber-100 text-amber-700",
    "Not Started":                "bg-slate-100 text-slate-500",
    "Covered by Header Approval": "bg-blue-50 text-blue-600",
    "Rejected":                   "bg-red-100 text-red-700",
  };
  const icons: Record<ApprovalStatus, React.ReactNode> = {
    "Approved":                   <CheckCircle2 className="h-3 w-3" />,
    "Pending Approval":           <Clock className="h-3 w-3" />,
    "Not Started":                <Clock className="h-3 w-3" />,
    "Covered by Header Approval": <Shield className="h-3 w-3" />,
    "Rejected":                   <XCircle className="h-3 w-3" />,
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${cfg[status] ?? "bg-muted text-muted-foreground"}`}>
      {icons[status]}
      {status}
    </span>
  );
}

function ValidationBadge({ status }: { status: CodingDistribution["validationStatus"] }) {
  if (status === "Valid" || status === "Ready for Posting")
    return <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded"><CheckCircle2 className="h-3 w-3" />{status}</span>;
  if (status === "ERP Validation Pending")
    return <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-100 px-2 py-0.5 rounded"><Clock className="h-3 w-3" />ERP Pending</span>;
  return <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700 bg-red-100 px-2 py-0.5 rounded"><AlertCircle className="h-3 w-3" />Invalid</span>;
}

function CodingSourceTag({ source, ruleId }: { source: string; ruleId?: string }) {
  const cls =
    source === "Inherited from PO" ? "bg-blue-50 text-blue-700" :
    source === "Business Rule"     ? "bg-purple-50 text-purple-700" :
    source === "Manual"            ? "bg-slate-100 text-slate-600" :
    "bg-muted text-muted-foreground";
  return (
    <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded font-medium ${cls}`}>
      {source === "Business Rule" && <Zap className="h-3 w-3" />}
      {source === "Inherited from PO" && <Package className="h-3 w-3" />}
      {source === "Manual" && <User className="h-3 w-3" />}
      {source}
      {ruleId && <span className="font-mono opacity-70 ml-0.5">{ruleId}</span>}
    </span>
  );
}

// ─── Workbench Header ─────────────────────────────────────────────────────────

function WorkbenchHeader({
  lines, isFocusMode, onToggleFocusMode, hasUnsavedChanges, onSave, onUndo, onRunMatching,
}: {
  lines: WBInvoiceLine[];
  isFocusMode: boolean;
  onToggleFocusMode: () => void;
  hasUnsavedChanges: boolean;
  onSave: () => void;
  onUndo: () => void;
  onRunMatching: () => void;
}) {
  const matched    = lines.filter(l => l.matchStatus === "Exact Match" || l.matchStatus === "Within Tolerance" || l.matchStatus === "Manually Matched").length;
  const coded      = lines.filter(l => l.codingStatus !== "Missing Coding").length;
  const exceptions = lines.filter(l => l.hasException).length;
  const approvalRdy= lines.filter(l => l.approvalStatus === "Approved").length;
  const netTotal   = lines.reduce((s, l) => s + l.netAmount, 0);
  const codingTotal= Object.values(CODING_DATA).flat().reduce((s, c) => s + c.amount, 0);
  const diff       = netTotal - codingTotal;
  const isReconciled = Math.abs(diff) < 0.01;

  return (
    <div className="border-b bg-muted/20 px-4 py-2.5 flex items-center justify-between gap-3 flex-wrap sticky top-0 z-10">
      {/* Summary pills */}
      <div className="flex items-center gap-3 flex-wrap text-xs">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <ScanLine className="h-3.5 w-3.5" />
          <span>Lines: <strong className="text-foreground">{lines.length}</strong></span>
        </div>
        <div className="w-px h-3 bg-border" />
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Check className="h-3.5 w-3.5 text-emerald-600" />
          <span>Matched: <strong className="text-foreground">{matched}/{lines.length}</strong></span>
        </div>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <GitBranch className="h-3.5 w-3.5 text-violet-600" />
          <span>Coded: <strong className="text-foreground">{coded}/{lines.length}</strong></span>
        </div>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Shield className="h-3.5 w-3.5 text-emerald-600" />
          <span>Approved: <strong className="text-foreground">{approvalRdy}/{lines.length}</strong></span>
        </div>
        {exceptions > 0 && (
          <div className="flex items-center gap-1 text-red-600">
            <AlertTriangle className="h-3.5 w-3.5" />
            <strong>{exceptions} exception{exceptions > 1 ? "s" : ""}</strong>
          </div>
        )}
        <div className="w-px h-3 bg-border" />
        <div className={`flex items-center gap-1.5 font-medium ${isReconciled ? "text-emerald-700" : "text-red-600"}`}>
          {isReconciled ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
          <span>Coding diff: <strong>{fmt(diff)}</strong></span>
          {isReconciled && <span className="font-normal text-muted-foreground">— Reconciled</span>}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={onRunMatching} data-testid="wb-btn-run-matching">
          <Play className="h-3.5 w-3.5" />Run Matching
        </Button>
        <Button variant="outline" size="sm" className="h-7 text-xs gap-1" data-testid="wb-btn-coding-rules">
          <Zap className="h-3.5 w-3.5" />Apply Coding Rules
        </Button>
        <Button variant="outline" size="sm" className="h-7 text-xs gap-1" data-testid="wb-btn-validate">
          <Check className="h-3.5 w-3.5" />Validate
        </Button>
        <Button
          size="sm" className="h-7 text-xs gap-1"
          disabled={!hasUnsavedChanges}
          onClick={onSave}
          data-testid="wb-btn-save"
        >
          <Save className="h-3.5 w-3.5" />Save
        </Button>
        <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" disabled={!hasUnsavedChanges} onClick={onUndo}>
          <Undo2 className="h-3.5 w-3.5" />Undo
        </Button>
        <Button
          variant="ghost" size="sm" className="h-7 text-xs gap-1"
          onClick={onToggleFocusMode}
          data-testid="wb-btn-focus-mode"
        >
          {isFocusMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          {isFocusMode ? "Exit Focus" : "Focus Mode"}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-7 w-7 p-0"><MoreHorizontal className="h-4 w-4" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="text-sm">
            <DropdownMenuItem className="text-xs">Match Selected Lines</DropdownMenuItem>
            <DropdownMenuItem className="text-xs">Unmatch Selected Lines</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-xs">Copy Coding</DropdownMenuItem>
            <DropdownMenuItem className="text-xs">Apply Coding to Selected</DropdownMenuItem>
            <DropdownMenuItem className="text-xs">Clear Coding</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-xs">Export Workbench</DropdownMenuItem>
            <DropdownMenuItem className="text-xs">View Processing Audit</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

// ─── Panel 1: Invoice Line Selector ──────────────────────────────────────────

function InvoiceLineSelectorPanel({
  lines, selectedId, onSelect,
}: {
  lines: WBInvoiceLine[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const [showExceptionsOnly, setShowExceptionsOnly] = useState(false);
  const visible = showExceptionsOnly ? lines.filter(l => l.hasException) : lines;
  const sel = lines.find(l => l.id === selectedId);

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Panel header */}
      <div className="px-3 py-2 border-b bg-muted/10 flex items-center justify-between flex-shrink-0">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Invoice Lines</span>
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={showExceptionsOnly ? "secondary" : "ghost"}
                size="sm" className="h-6 w-6 p-0"
                onClick={() => setShowExceptionsOnly(v => !v)}
              >
                <AlertTriangle className="h-3.5 w-3.5 text-red-500" />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="text-xs">Show exceptions only</TooltipContent>
          </Tooltip>
        </div>
      </div>

      {/* Line list */}
      <div className="flex-1 overflow-y-auto thin-scrollbar">
        {visible.map(line => {
          const isSelected = line.id === selectedId;
          return (
            <button
              key={line.id}
              onClick={() => onSelect(line.id)}
              data-testid={`wb-line-selector-${line.id}`}
              className={`w-full text-left px-3 py-2.5 border-b transition-colors ${
                isSelected
                  ? "bg-primary/8 border-l-2 border-l-primary"
                  : "hover:bg-muted/40 border-l-2 border-l-transparent"
              }`}
            >
              <div className="flex items-start justify-between gap-1 mb-1">
                <span className="font-mono text-xs text-muted-foreground w-6 flex-shrink-0">{line.lineNumber}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium leading-tight truncate">{line.description}</p>
                  <p className="text-xs text-muted-foreground font-mono">{fmt(line.netAmount)} · {line.quantity} {line.uom}</p>
                </div>
                <div className="flex flex-col items-end gap-0.5 flex-shrink-0">
                  {line.hasException && <AlertTriangle className="h-3 w-3 text-red-500" />}
                  {line.isManualOverride && <Flag className="h-3 w-3 text-orange-500" />}
                </div>
              </div>
              <div className="flex items-center gap-1 flex-wrap">
                <MatchStatusBadge status={line.matchStatus} />
              </div>
            </button>
          );
        })}
      </div>

      {/* Source detail for selected line */}
      {sel && (
        <div className="border-t bg-muted/10 p-3 flex-shrink-0 max-h-[220px] overflow-y-auto thin-scrollbar">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Source Detail — Line {sel.lineNumber}</p>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
            {[
              ["Description", sel.description],
              ["Type", sel.lineType],
              ["Quantity", `${sel.quantity} ${sel.uom}`],
              ["Unit Price", fmt(sel.unitPrice)],
              ["Net Amount", fmt(sel.netAmount)],
              ["Tax", fmt(sel.taxAmount)],
              ["Gross", fmt(sel.grossAmount)],
              sel.materialNumber ? ["Material #", sel.materialNumber] : null,
              sel.supplierPartNumber ? ["Supplier Part", sel.supplierPartNumber] : null,
              sel.poNumber ? ["PO Ref", `${sel.poNumber} / ${sel.poLineRef}`] : null,
            ].filter((x): x is string[] => x !== null).map(([label, val]) => (
              <div key={label as string}>
                <span className="text-muted-foreground">{label}: </span>
                <span className="font-medium">{val}</span>
              </div>
            ))}
          </div>
          <Button variant="ghost" size="sm" className="h-6 text-xs mt-2 px-1.5 gap-1 text-primary">
            <Eye className="h-3 w-3" />View on Source Document
          </Button>
        </div>
      )}
    </div>
  );
}

// ─── Panel 2: PO Match ────────────────────────────────────────────────────────

function ComparisonRow({ label, invoiceVal, poVal, result, highlight }: {
  label: string; invoiceVal: string; poVal?: string; result?: string; highlight?: "success" | "warning" | "error";
}) {
  const resultCls = highlight === "success" ? "text-emerald-700 font-medium" : highlight === "error" ? "text-red-600 font-medium" : highlight === "warning" ? "text-amber-700 font-medium" : "text-muted-foreground";
  return (
    <div className="grid grid-cols-3 gap-2 py-1.5 border-b last:border-0 text-xs">
      <span className="text-muted-foreground font-medium">{label}</span>
      <div>
        <span className="text-xs text-muted-foreground block mb-0.5">Invoice</span>
        <span className="font-mono font-medium">{invoiceVal}</span>
      </div>
      <div>
        {poVal !== undefined && (
          <>
            <span className="text-xs text-muted-foreground block mb-0.5">PO / Result</span>
            <span className={`font-mono ${resultCls}`}>{result ?? poVal}</span>
          </>
        )}
      </div>
    </div>
  );
}

function POMatchPanel({ selectedLine }: { selectedLine: WBInvoiceLine | null }) {
  const [subTab, setSubTab] = useState<"current" | "candidates" | "receipts" | "history">("current");

  if (!selectedLine) {
    return (
      <div className="flex flex-col h-full items-center justify-center text-muted-foreground p-8 gap-2">
        <Package className="h-8 w-8 opacity-30" />
        <p className="text-sm">Select an invoice line to view PO match</p>
      </div>
    );
  }

  const isNonPO = selectedLine.matchStatus === "Non-PO";
  const match = PO_MATCH_DATA[selectedLine.id];
  const candidates = PO_CANDIDATES[selectedLine.id] ?? [];
  const receipts = RECEIPTS[selectedLine.id] ?? [];
  const history = PO_HISTORY[selectedLine.id] ?? [];

  const tabBtn = (id: typeof subTab, label: string, count?: number) => (
    <button
      onClick={() => setSubTab(id)}
      className={`px-3 py-1.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
        subTab === id ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
      }`}
    >
      {label}{count !== undefined && ` (${count})`}
    </button>
  );

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Panel header */}
      <div className="px-3 py-2 border-b bg-muted/10 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">PO Match</span>
          {selectedLine.isManualOverride && (
            <span className="text-xs bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded font-medium flex items-center gap-1">
              <Flag className="h-3 w-3" />Manual Override
            </span>
          )}
        </div>
        <span className="text-xs font-mono text-muted-foreground">Line {selectedLine.lineNumber}</span>
      </div>

      {/* Sub-tabs */}
      <div className="flex border-b px-1 flex-shrink-0 bg-white dark:bg-gray-950 overflow-x-auto thin-scrollbar">
        {tabBtn("current", "Current Match")}
        {tabBtn("candidates", "PO Candidates", candidates.length)}
        {tabBtn("receipts", "Receipts / SE", receipts.length)}
        {tabBtn("history", "PO History", history.length)}
      </div>

      <div className="flex-1 overflow-y-auto thin-scrollbar p-3">
        {/* ── Current Match ── */}
        {subTab === "current" && (
          isNonPO ? (
            <div className="flex flex-col items-center justify-center py-8 gap-3 text-center">
              <Package className="h-7 w-7 text-muted-foreground opacity-40" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">No PO match required for this line</p>
                <p className="text-xs text-muted-foreground mt-1">This line is confirmed Non-PO</p>
              </div>
              <div className="flex gap-2 mt-1">
                <Button variant="outline" size="sm" className="text-xs h-7">Confirm as Non-PO</Button>
                <Button variant="ghost" size="sm" className="text-xs h-7">Search &amp; Link PO</Button>
              </div>
            </div>
          ) : match ? (
            <div className="space-y-4">
              {/* Override banner */}
              {match.isManualOverride && (
                <div className="rounded-md border border-orange-200 bg-orange-50 dark:bg-orange-950/20 p-3 text-xs space-y-1.5">
                  <div className="flex items-center gap-1.5 font-semibold text-orange-700">
                    <Flag className="h-3.5 w-3.5" />Manual Override Applied
                  </div>
                  <div className="text-muted-foreground space-y-0.5">
                    <p>Previous match: <span className="font-mono font-medium text-foreground">{match.previousMatch}</span></p>
                    <p>Reason: <span className="font-medium text-foreground">{match.overrideReason}</span></p>
                    <p>By: David Chen · Jul 22, 2026 14:35</p>
                  </div>
                </div>
              )}

              {/* PO header info */}
              <div className="rounded-md border bg-muted/10 p-3">
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                  {[
                    ["PO Number", match.poNumber],
                    ["PO Line", String(match.poLine)],
                    ["Match Model", match.matchModel],
                    ["PO Type", match.poType],
                    ["Supplier", match.supplier],
                    ["Currency", match.currency],
                    ["GR Required", match.grRequired ? "Yes" : "No"],
                    match.receiptRef ? ["Receipt Ref", match.receiptRef] : null,
                  ].filter((x): x is string[] => x !== null).map(([label, val]) => (
                    <div key={label as string}>
                      <span className="text-muted-foreground">{label}: </span>
                      <span className="font-medium">{val}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Comparison grid */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Comparison</p>
                <div className="rounded-md border">
                  <ComparisonRow
                    label="Quantity"
                    invoiceVal={`${match.currentInvoiceQty} ${selectedLine.uom}`}
                    poVal={`${match.openQtyBefore} open`}
                    result={match.varianceAmount === 0 ? "✓ Pass" : `Δ ${match.openQtyBefore - match.currentInvoiceQty}`}
                    highlight={match.varianceAmount === 0 ? "success" : "error"}
                  />
                  <ComparisonRow
                    label="Unit Price"
                    invoiceVal={fmt(match.invoiceUnitPrice)}
                    poVal={fmt(match.poUnitPrice)}
                    result={match.varianceAmount === 0 ? "✓ Exact Match" : `Δ ${fmt(match.varianceAmount)} (${match.variancePct.toFixed(1)}%)`}
                    highlight={match.varianceAmount === 0 ? "success" : match.variancePct <= match.tolerancePct ? "warning" : "error"}
                  />
                  <ComparisonRow
                    label="Amount"
                    invoiceVal={fmt(match.currentInvoiceAmount)}
                    poVal={`${fmt(match.openAmountBefore)} open`}
                    result={`${fmt(match.projOpenAmountAfter)} will remain`}
                    highlight="success"
                  />
                </div>
              </div>

              {/* Lifecycle */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">PO Line Lifecycle</p>
                <div className="rounded-md border">
                  {[
                    { label: "Ordered Qty", val: match.orderedQty },
                    { label: "Received Qty", val: match.receivedQty },
                    { label: "Previously Invoiced", val: match.prevInvoicedQty },
                    { label: "Current Invoice", val: match.currentInvoiceQty },
                    { label: "Open Before", val: match.openQtyBefore },
                    { label: "Projected Open After", val: match.projOpenQtyAfter },
                  ].map(({ label, val }) => (
                    <div key={label} className="flex justify-between items-center px-3 py-1.5 border-b last:border-0 text-xs">
                      <span className="text-muted-foreground">{label}</span>
                      <span className="font-mono font-medium">{val} {selectedLine.uom}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Match result */}
              <div className="flex items-center justify-between p-3 rounded-md border">
                <span className="text-xs font-semibold">Match Result</span>
                <MatchStatusBadge status={selectedLine.matchStatus} />
              </div>

              {/* Actions */}
              <div className="flex gap-2 flex-wrap">
                <Button variant="outline" size="sm" className="h-7 text-xs gap-1">
                  <ArrowUpDown className="h-3 w-3" />Replace Match
                </Button>
                <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">
                  <X className="h-3 w-3" />Unmatch
                </Button>
                <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">
                  <GitBranch className="h-3 w-3" />Split Match
                </Button>
                <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">
                  <FileText className="h-3 w-3" />View PO
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-xs text-muted-foreground py-4 text-center">No match data available</div>
          )
        )}

        {/* ── PO Candidates ── */}
        {subTab === "candidates" && (
          isNonPO ? (
            <div className="text-xs text-muted-foreground py-4 text-center">No PO candidates — line is Non-PO</div>
          ) : candidates.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 gap-2 text-center">
              <Search className="h-7 w-7 text-muted-foreground opacity-30" />
              <p className="text-sm text-muted-foreground">No PO candidates found</p>
            </div>
          ) : (
            <div className="space-y-2">
              {candidates.map(c => (
                <div key={c.id} className={`rounded-md border p-3 text-xs space-y-2 ${c.candidateStatus === "Best Match" ? "border-emerald-200 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/20" : ""}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold">{c.poNumber}</span>
                      <span className="text-muted-foreground">/ Line {c.poLine}</span>
                      {c.candidateStatus === "Best Match" && (
                        <span className="bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded font-medium">Best Match</span>
                      )}
                    </div>
                    <span className="font-mono font-medium">{fmt(c.openAmount)}</span>
                  </div>
                  <p className="text-muted-foreground">{c.description}</p>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                    <span className="text-muted-foreground">Open Qty: <span className="text-foreground font-medium">{c.openQty}</span></span>
                    <span className="text-muted-foreground">Unit Price: <span className="font-mono text-foreground font-medium">{fmt(c.unitPrice)}</span></span>
                    <span className="text-muted-foreground col-span-2">Matched by: <span className="text-foreground">{c.matchedBy}</span></span>
                  </div>
                  <div className="flex gap-2">
                    {c.candidateStatus !== "Best Match" && (
                      <Button size="sm" className="h-6 text-xs gap-1"><Check className="h-3 w-3" />Match</Button>
                    )}
                    <Button variant="outline" size="sm" className="h-6 text-xs gap-1"><ArrowUpDown className="h-3 w-3" />Replace Match</Button>
                    <Button variant="ghost" size="sm" className="h-6 text-xs gap-1"><GitBranch className="h-3 w-3" />Add Split</Button>
                    <Button variant="ghost" size="sm" className="h-6 text-xs"><FileText className="h-3 w-3" /></Button>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {/* ── Receipts / SE ── */}
        {subTab === "receipts" && (
          receipts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 gap-2 text-center">
              <Receipt className="h-7 w-7 text-muted-foreground opacity-30" />
              <p className="text-sm text-muted-foreground">
                {selectedLine.matchStatus === "Awaiting Service Entry"
                  ? "No service entries found — required for 3-way match"
                  : "No receipts available for this line"}
              </p>
              {selectedLine.matchStatus === "Awaiting Service Entry" && (
                <Button variant="outline" size="sm" className="text-xs h-7 mt-1">Request ERP Update</Button>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {receipts.map(r => (
                <div key={r.id} className={`rounded-md border p-3 text-xs space-y-2 ${r.status === "Consumed" ? "opacity-60" : ""}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${r.type === "GR" ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"}`}>{r.type}</span>
                      <span className="font-mono font-semibold">{r.docNumber}</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded font-medium ${r.status === "Open" ? "bg-amber-100 text-amber-700" : r.status === "Consumed" ? "bg-muted text-muted-foreground" : "bg-blue-100 text-blue-700"}`}>{r.status}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                    <span className="text-muted-foreground">Date: <span className="text-foreground">{r.receiptDate}</span></span>
                    <span className="text-muted-foreground">PO Line: <span className="text-foreground">{r.poLine}</span></span>
                    <span className="text-muted-foreground">Total Qty: <span className="font-mono text-foreground">{r.qty} {r.uom}</span></span>
                    <span className="text-muted-foreground">Available: <span className="font-mono text-foreground font-medium">{r.availableQty} {r.uom}</span></span>
                    <span className="text-muted-foreground">Consumed: <span className="font-mono text-foreground">{r.consumedQty} {r.uom}</span></span>
                    {r.deliveryNote && <span className="text-muted-foreground">DN: <span className="text-foreground">{r.deliveryNote}</span></span>}
                  </div>
                  {r.status !== "Consumed" && (
                    <div className="flex gap-2">
                      <Button size="sm" className="h-6 text-xs gap-1"><Check className="h-3 w-3" />Select</Button>
                      <Button variant="ghost" size="sm" className="h-6 text-xs">Replace</Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )
        )}

        {/* ── PO History ── */}
        {subTab === "history" && (
          history.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 gap-2 text-muted-foreground text-center">
              <History className="h-7 w-7 opacity-30" />
              <p className="text-sm">No PO history</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/20">
                  <TableHead className="text-xs">Type</TableHead>
                  <TableHead className="text-xs">Document</TableHead>
                  <TableHead className="text-xs">Date</TableHead>
                  <TableHead className="text-xs text-right">Qty</TableHead>
                  <TableHead className="text-xs text-right">Amount</TableHead>
                  <TableHead className="text-xs">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map(h => (
                  <TableRow key={h.id} className="text-xs">
                    <TableCell className="py-1.5">
                      <span className="bg-muted text-muted-foreground px-1.5 py-0.5 rounded text-xs">{h.docType}</span>
                    </TableCell>
                    <TableCell className="py-1.5 font-mono">{h.docNumber}</TableCell>
                    <TableCell className="py-1.5 text-muted-foreground">{h.date}</TableCell>
                    <TableCell className="py-1.5 text-right font-mono">{h.qty}</TableCell>
                    <TableCell className="py-1.5 text-right font-mono font-medium">{fmt(h.amount)}</TableCell>
                    <TableCell className="py-1.5">
                      <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${h.status === "Posted" || h.status === "Paid" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>{h.status}</span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )
        )}
      </div>
    </div>
  );
}

// ─── Panel 3: Coding & Allocation ─────────────────────────────────────────────

function CodingAllocationPanel({ selectedLine }: { selectedLine: WBInvoiceLine | null }) {
  const [editingId, setEditingId] = useState<string | null>(null);

  if (!selectedLine) {
    return (
      <div className="flex flex-col h-full items-center justify-center text-muted-foreground p-8 gap-2">
        <Layers className="h-8 w-8 opacity-30" />
        <p className="text-sm">Select an invoice line to view coding</p>
      </div>
    );
  }

  const distributions = CODING_DATA[selectedLine.id] ?? [];
  const codingTotal = distributions.reduce((s, c) => s + c.amount, 0);
  const allocPctTotal = distributions.reduce((s, c) => s + c.allocationPct, 0);
  const diff = selectedLine.netAmount - codingTotal;
  const isReconciled = Math.abs(diff) < 0.01 && Math.abs(allocPctTotal - 100) < 0.01;

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Panel header */}
      <div className="px-3 py-2 border-b bg-muted/10 flex items-center justify-between flex-shrink-0">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Coding &amp; Allocation</span>
        <span className="text-xs font-mono text-muted-foreground">Line {selectedLine.lineNumber}</span>
      </div>

      <div className="flex-1 overflow-y-auto thin-scrollbar">
        {/* Reconciliation summary */}
        <div className="p-3 border-b bg-muted/10 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: "Source Amount", val: fmt(selectedLine.netAmount), cls: "text-foreground" },
              { label: "Coding Total", val: fmt(codingTotal), cls: "text-foreground" },
              { label: "Difference", val: fmt(diff), cls: Math.abs(diff) < 0.01 ? "text-emerald-700 font-semibold" : "text-red-600 font-semibold" },
              { label: "Allocation", val: `${allocPctTotal.toFixed(0)}%`, cls: Math.abs(allocPctTotal - 100) < 0.01 ? "text-emerald-700 font-semibold" : "text-red-600 font-semibold" },
            ].map(({ label, val, cls }) => (
              <div key={label} className="rounded border bg-white dark:bg-gray-950 px-2.5 py-1.5">
                <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
                <p className={`text-sm font-mono ${cls}`}>{val}</p>
              </div>
            ))}
          </div>
          <div className={`flex items-center gap-1.5 text-xs font-medium ${isReconciled ? "text-emerald-700" : "text-red-600"}`}>
            {isReconciled ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
            {isReconciled ? "Reconciled — coding matches line amount" : "Not reconciled — amounts do not balance"}
          </div>
        </div>

        {/* Distribution table */}
        <div className="p-3">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Distributions ({distributions.length})</p>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" className="h-6 text-xs gap-1 px-2"><Plus className="h-3 w-3" />Add</Button>
              <Button variant="ghost" size="sm" className="h-6 text-xs gap-1 px-2"><GitBranch className="h-3 w-3" />Split</Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0"><MoreHorizontal className="h-3.5 w-3.5" /></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="text-xs">
                  <DropdownMenuItem className="text-xs">Inherit from PO</DropdownMenuItem>
                  <DropdownMenuItem className="text-xs">Apply Coding Rule</DropdownMenuItem>
                  <DropdownMenuItem className="text-xs">Copy from Another Line</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-xs">Validate Against ERP</DropdownMenuItem>
                  <DropdownMenuItem className="text-xs text-destructive">Clear Coding</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {distributions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 gap-2 text-center border rounded-md border-dashed">
              <Layers className="h-6 w-6 text-muted-foreground opacity-30" />
              <p className="text-xs text-muted-foreground">No coding distributions</p>
              <Button variant="outline" size="sm" className="h-7 text-xs">Add Coding Line</Button>
            </div>
          ) : (
            <div className="space-y-2">
              {distributions.map(d => (
                <div
                  key={d.id}
                  className={`rounded-md border p-3 text-xs space-y-2 transition-colors ${editingId === d.id ? "border-primary bg-primary/5" : "hover:bg-muted/20"}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-semibold text-muted-foreground">{d.lineRef}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold">{fmt(d.amount)}</span>
                      <span className="text-muted-foreground">({d.allocationPct}%)</span>
                      <ValidationBadge status={d.validationStatus} />
                    </div>
                  </div>

                  {/* Coding dimensions */}
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                    <div>
                      <span className="text-muted-foreground">GL Account</span>
                      <p className="font-mono font-medium">{d.glAccount}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Cost Center</span>
                      <p className="font-medium">{d.costCenter}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Profit Center</span>
                      <p className="font-medium">{d.profitCenter || "—"}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Tax Code</span>
                      <p className="font-mono font-medium">{d.taxCode}</p>
                    </div>
                    {d.projectCode && (
                      <div>
                        <span className="text-muted-foreground">Project / WBS</span>
                        <p className="font-medium">{d.projectCode}</p>
                      </div>
                    )}
                  </div>

                  {/* Source tag */}
                  <div className="flex items-center justify-between">
                    <CodingSourceTag source={d.codingSource} ruleId={d.ruleId} />
                    <div className="flex gap-1">
                      <Button
                        variant="ghost" size="sm" className="h-6 w-6 p-0"
                        onClick={() => setEditingId(editingId === d.id ? null : d.id)}
                      >
                        {editingId === d.id ? <X className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                      </Button>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-destructive hover:text-destructive"><Trash2 className="h-3 w-3" /></Button>
                    </div>
                  </div>

                  {/* Business rule detail (expanded) */}
                  {editingId === d.id && d.codingSource === "Business Rule" && d.ruleId && (
                    <div className="mt-1 pt-2 border-t border-border/60 bg-purple-50/50 dark:bg-purple-950/10 rounded -mx-3 px-3 pb-2 space-y-1.5">
                      <p className="text-xs font-semibold text-purple-700">Auto-Coding Source</p>
                      <p className="text-xs text-muted-foreground">Rule: <span className="font-medium text-foreground">{d.ruleId} — IT Equipment Coding</span></p>
                      <p className="text-xs text-muted-foreground">Rule Version: <span className="font-medium text-foreground">3</span></p>
                      <p className="text-xs text-muted-foreground">Applied: <span className="font-medium text-foreground">Jul 27, 2026, 10:30 AM</span></p>
                      <Button variant="outline" size="sm" className="h-6 text-xs gap-1 mt-1">
                        <Flag className="h-3 w-3" />Override Rule Coding
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Approval section */}
        {(selectedLine.approvalStatus === "Pending Approval" || selectedLine.approvalStatus === "Approved") && (
          <div className="p-3 border-t space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Line Approval</p>
            <div className="rounded-md border p-3 space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Status</span>
                <ApprovalBadge status={selectedLine.approvalStatus} />
              </div>
              {selectedLine.approver && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Approver</span>
                  <span className="font-medium">{selectedLine.approver}</span>
                </div>
              )}
              {selectedLine.approvalStep && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Step</span>
                  <span className="font-medium">{selectedLine.approvalStep}</span>
                </div>
              )}
              {selectedLine.approvalStatus === "Pending Approval" && (
                <div className="flex items-center gap-1.5 mt-1 text-amber-700 bg-amber-50 dark:bg-amber-950/20 rounded p-2">
                  <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0" />
                  <p>Changing coding may restart approval for this line</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

interface MatchAndCodeWorkbenchProps {
  focusLineId?: string | null;
}

export default function MatchAndCodeWorkbench({ focusLineId }: MatchAndCodeWorkbenchProps) {
  const [selectedLineId, setSelectedLineId] = useState<string>(
    focusLineId ?? WB_INVOICE_LINES[0].id
  );
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [runMatchingDialog, setRunMatchingDialog] = useState(false);

  const selectedLine = WB_INVOICE_LINES.find(l => l.id === selectedLineId) ?? null;

  const handleSelectLine = (id: string) => setSelectedLineId(id);

  return (
    <div className={`flex flex-col ${isFocusMode ? "fixed inset-0 z-50 bg-background" : ""}`} style={{ height: isFocusMode ? "100vh" : "680px" }}>
      <WorkbenchHeader
        lines={WB_INVOICE_LINES}
        isFocusMode={isFocusMode}
        onToggleFocusMode={() => setIsFocusMode(v => !v)}
        hasUnsavedChanges={hasUnsavedChanges}
        onSave={() => setHasUnsavedChanges(false)}
        onUndo={() => setHasUnsavedChanges(false)}
        onRunMatching={() => setRunMatchingDialog(true)}
      />

      {/* Run Matching warning dialog */}
      {runMatchingDialog && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/40" onClick={() => setRunMatchingDialog(false)}>
          <div className="bg-background border rounded-lg shadow-xl p-5 max-w-md w-full mx-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-start gap-3 mb-4">
              <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm">Re-run Matching and Coding Rules?</p>
                <p className="text-xs text-muted-foreground mt-1">This may replace unconfirmed system suggestions. Confirmed manual overrides will be preserved unless explicitly cleared.</p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setRunMatchingDialog(false)}>Cancel</Button>
              <Button size="sm" onClick={() => { setRunMatchingDialog(false); setHasUnsavedChanges(true); }}>Run Matching</Button>
            </div>
          </div>
        </div>
      )}

      {/* Three-panel workbench */}
      <ResizablePanelGroup direction="horizontal" className="flex-1 min-h-0 border-t">
        {/* Panel 1 — Invoice Lines */}
        <ResizablePanel defaultSize={28} minSize={20}>
          <InvoiceLineSelectorPanel
            lines={WB_INVOICE_LINES}
            selectedId={selectedLineId}
            onSelect={handleSelectLine}
          />
        </ResizablePanel>

        <ResizableHandle withHandle />

        {/* Panel 2 — PO Match */}
        <ResizablePanel defaultSize={38} minSize={25}>
          <POMatchPanel selectedLine={selectedLine} />
        </ResizablePanel>

        <ResizableHandle withHandle />

        {/* Panel 3 — Coding & Allocation */}
        <ResizablePanel defaultSize={34} minSize={22}>
          <CodingAllocationPanel selectedLine={selectedLine} />
        </ResizablePanel>
      </ResizablePanelGroup>

      {/* Footer reconciliation bar */}
      <div className="border-t bg-muted/20 px-4 py-2 flex items-center justify-between text-xs flex-shrink-0">
        <div className="flex items-center gap-4 text-muted-foreground">
          <span>Invoice Net: <strong className="text-foreground font-mono">{fmt(WB_INVOICE_LINES.reduce((s, l) => s + l.netAmount, 0))}</strong></span>
          <span>Coding Total: <strong className="text-foreground font-mono">{fmt(Object.values(CODING_DATA).flat().reduce((s, c) => s + c.amount, 0))}</strong></span>
          <span>Difference: <strong className="text-emerald-700 font-mono">{fmt(0)}</strong></span>
        </div>
        <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
          <CheckCircle2 className="h-3.5 w-3.5" />Reconciled
        </div>
      </div>
    </div>
  );
}
