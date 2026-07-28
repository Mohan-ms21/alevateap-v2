import React, { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import {
  CheckCircle2, AlertTriangle, Clock, XCircle, GitBranch, AlertCircle,
  ChevronRight, ChevronDown, Maximize2, Minimize2, Save, Undo2,
  MoreHorizontal, FileText, Copy, Plus, Trash2, Check, X, Search,
  ArrowUpDown, Package, Receipt, History, Layers, Shield, Zap, Flag,
  User, Eye, ScanLine, Link2, BookOpen, Play, RefreshCw, Scissors,
  Info, ExternalLink, ArrowRight, SplitSquare, PenLine, ClipboardCopy,
} from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// ─── Dialog State ─────────────────────────────────────────────────────────────

type WBDialog =
  | { kind: "apply-rules" }
  | { kind: "validate" }
  | { kind: "replace-match"; lineId: string }
  | { kind: "view-po"; lineId: string }
  | { kind: "unmatch"; lineId: string }
  | { kind: "split-match"; lineId: string }
  | { kind: "add-coding"; lineId: string }
  | { kind: "split-coding"; lineId: string; distId: string }
  | { kind: "clear-coding"; lineId: string }
  | { kind: "match-candidate"; lineId: string; candidateId: string }
  | { kind: "copy-coding"; fromLineId: string }
  | { kind: "view-source-doc"; lineId: string };

// ─── Design Tokens ────────────────────────────────────────────────────────────
const T = {
  // Panel accent colors
  invoiceAccent:  "#1F84FF",
  invoiceTint:    "#EBF4FF",
  matchAccent:    "#8B5CF6",
  matchTint:      "#F5F3FF",
  codingAccent:   "#16A34A",
  codingTint:     "#F0FDF4",
  // Selected line
  selectedSurface: "#FFF5F8",
  selectedBorder:  "#FA1468",
  // Semantic
  green:  "#16A34A",
  amber:  "#D97706",
  red:    "#DC2626",
  // Neutral panel
  panelBorder: "#E5E7EB",
  panelShadow: "0 1px 2px rgba(20,30,50,0.06)",
  canvas:      "#F7F8FA",
} as const;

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
  wbsElement?: string;
  internalOrder?: string;
  taxCode: string;
  entityCode?: string;
  codingSource: string;
  validationStatus: "Valid" | "ERP Validation Pending" | "Invalid" | "Ready for Posting";
  ruleId?: string;
  lastModifiedBy?: string;
  lastModifiedDate?: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const WB_INVOICE_LINES: WBInvoiceLine[] = [
  {
    id: "wbl-10", lineNumber: 10, lineType: "Item",
    description: "Industrial equipment – batch A",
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
    matchStatus: "Awaiting Service Entry", codingStatus: "Inherited from PO", approvalStatus: "Pending Approval",
    approver: "Sarah Kim", approvalStep: "Step 1 of 2",
    hasException: true, exceptionText: "Missing Service Entry",
  },
  {
    id: "wbl-30", lineNumber: 30, lineType: "Item",
    description: "Extended warranty – 2yr",
    quantity: 1, uom: "EA", unitPrice: 2500, netAmount: 2500, taxAmount: 250, grossAmount: 2750,
    poNumber: "", poLineRef: 0,
    matchStatus: "Non-PO", codingStatus: "Split (3)", approvalStatus: "Pending Approval",
    approver: "Lisa Patel", approvalStep: "Step 1 of 2",
    hasException: false,
  },
  {
    id: "wbl-40", lineNumber: 40, lineType: "Item",
    description: "Spare parts kit – emergency order",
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
    poDescription: "Industrial equipment – batch A",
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
    { id: "poc-1", poNumber: "PO-2026-0042", poLine: 10, description: "Industrial equipment – batch A", materialNumber: "MAT-EQ-0042", openQty: 8, openAmount: 28000, unitPrice: 3500, matchedBy: "Exact PO and PO line reference", candidateStatus: "Best Match" },
    { id: "poc-2", poNumber: "PO-2026-0039", poLine: 3, description: "Industrial equipment – batch B", materialNumber: "MAT-EQ-0039", openQty: 3, openAmount: 10500, unitPrice: 3500, matchedBy: "Material number", candidateStatus: "Alternative" },
  ],
  "wbl-20": [
    { id: "poc-3", poNumber: "PO-2026-0042", poLine: 20, description: "Installation service", materialNumber: "", openQty: 1, openAmount: 5863.64, unitPrice: 5863.64, matchedBy: "Exact PO and PO line reference", candidateStatus: "Best Match" },
  ],
  "wbl-30": [],
  "wbl-40": [
    { id: "poc-4", poNumber: "PO-2026-0041", poLine: 5, description: "Spare parts kit", materialNumber: "MAT-SP-0041", openQty: 4, openAmount: 4800, unitPrice: 1200, matchedBy: "Manual selection", candidateStatus: "Best Match" },
    { id: "poc-5", poNumber: "PO-2026-0038", poLine: 3, description: "Spare parts – emergency", materialNumber: "MAT-SP-0038", openQty: 2, openAmount: 2400, unitPrice: 1200, matchedBy: "Material number", candidateStatus: "Reviewed" },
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
    { id: "cd-10-1", lineRef: "10.1", allocationPct: 60, amount: 10500, glAccount: "5200 — Plant & Equipment", costCenter: "CC-7000 Production", profitCenter: "PC-1000", projectCode: "", taxCode: "VAT-US", codingSource: "Inherited from PO", validationStatus: "Valid", lastModifiedBy: "System", lastModifiedDate: "Jul 26, 2026" },
    { id: "cd-10-2", lineRef: "10.2", allocationPct: 40, amount: 7000, glAccount: "5200 — Plant & Equipment", costCenter: "CC-2000 Finance", profitCenter: "PC-2000", projectCode: "PRJ-2026-007", taxCode: "VAT-US", codingSource: "Manual", validationStatus: "Valid", lastModifiedBy: "Emily Rodriguez", lastModifiedDate: "Jul 27, 2026" },
  ],
  "wbl-20": [
    { id: "cd-20-1", lineRef: "20.1", allocationPct: 100, amount: 5863.64, glAccount: "5200 — Plant & Equipment", costCenter: "CC-7000 Production", profitCenter: "PC-1000", projectCode: "", taxCode: "VAT-US", codingSource: "Inherited from PO", validationStatus: "Valid", lastModifiedBy: "System", lastModifiedDate: "Jul 26, 2026" },
  ],
  "wbl-30": [
    { id: "cd-30-1", lineRef: "30.1", allocationPct: 40, amount: 1000, glAccount: "6100 — Maintenance & Repair", costCenter: "CC-7000 Production", profitCenter: "PC-1000", projectCode: "", taxCode: "VAT-US", codingSource: "Business Rule", validationStatus: "ERP Validation Pending", ruleId: "BR-COD-022", lastModifiedBy: "System", lastModifiedDate: "Jul 27, 2026" },
    { id: "cd-30-2", lineRef: "30.2", allocationPct: 35, amount: 875, glAccount: "6100 — Maintenance & Repair", costCenter: "CC-2000 Finance", profitCenter: "PC-2000", projectCode: "", taxCode: "VAT-US", codingSource: "Business Rule", validationStatus: "ERP Validation Pending", ruleId: "BR-COD-022", lastModifiedBy: "System", lastModifiedDate: "Jul 27, 2026" },
    { id: "cd-30-3", lineRef: "30.3", allocationPct: 25, amount: 625, glAccount: "6100 — Maintenance & Repair", costCenter: "CC-3000 Operations", profitCenter: "PC-3000", projectCode: "", taxCode: "VAT-US", codingSource: "Business Rule", validationStatus: "ERP Validation Pending", ruleId: "BR-COD-022", lastModifiedBy: "System", lastModifiedDate: "Jul 27, 2026" },
  ],
  "wbl-40": [
    { id: "cd-40-1", lineRef: "40.1", allocationPct: 100, amount: 2499, glAccount: "6100 — Maintenance & Repair", costCenter: "CC-7000 Production", profitCenter: "PC-1000", projectCode: "PRJ-2026-011", taxCode: "VAT-US", codingSource: "Manual", validationStatus: "Valid", lastModifiedBy: "Emily Rodriguez", lastModifiedDate: "Jul 22, 2026" },
  ],
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

function simpleApprovalLabel(status: ApprovalStatus): "Approved" | "Pending" | "Rejected" {
  if (status === "Approved") return "Approved";
  if (status === "Rejected") return "Rejected";
  return "Pending";
}

// Compact inline status chip — icon + label, very subtle background
function StatusChip({
  icon, label, color,
}: {
  icon: React.ReactNode;
  label: string;
  color: "green" | "amber" | "red" | "blue" | "violet" | "neutral";
}) {
  const cls: Record<string, string> = {
    green:   "bg-emerald-50 text-emerald-700 border-emerald-100",
    amber:   "bg-amber-50 text-amber-700 border-amber-100",
    red:     "bg-red-50 text-red-700 border-red-100",
    blue:    "bg-blue-50 text-blue-700 border-blue-100",
    violet:  "bg-violet-50 text-violet-700 border-violet-100",
    neutral: "bg-slate-50 text-slate-600 border-slate-100",
  };
  return (
    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[10px] font-medium whitespace-nowrap ${cls[color]}`}>
      {icon}{label}
    </span>
  );
}

function MatchStatusChip({ status }: { status: MatchStatus }) {
  const cfg: Record<MatchStatus, { color: "green" | "amber" | "red" | "blue" | "violet" | "neutral" }> = {
    "Exact Match":            { color: "green"   },
    "Within Tolerance":       { color: "green"   },
    "Partially Matched":      { color: "blue"    },
    "Awaiting Service Entry": { color: "amber"   },
    "Price Variance":         { color: "red"     },
    "Quantity Variance":      { color: "red"     },
    "Non-PO":                 { color: "neutral" },
    "Manually Matched":       { color: "violet"  },
    "Match Overridden":       { color: "amber"   },
    "Missing PO":             { color: "red"     },
  };
  const isGood = status === "Exact Match" || status === "Within Tolerance" || status === "Manually Matched";
  return (
    <StatusChip
      icon={isGood ? <CheckCircle2 className="h-2.5 w-2.5" /> : status === "Non-PO" ? null : <AlertTriangle className="h-2.5 w-2.5" />}
      label={status}
      color={cfg[status]?.color ?? "neutral"}
    />
  );
}

function ApprovalChip({ status }: { status: ApprovalStatus }) {
  const label = simpleApprovalLabel(status);
  const map = {
    Approved: { color: "green" as const,   icon: <CheckCircle2 className="h-2.5 w-2.5" /> },
    Pending:  { color: "amber" as const,   icon: <Clock className="h-2.5 w-2.5" /> },
    Rejected: { color: "red" as const,     icon: <XCircle className="h-2.5 w-2.5" /> },
  };
  return <StatusChip icon={map[label].icon} label={label} color={map[label].color} />;
}

function ValidationChip({ status }: { status: CodingDistribution["validationStatus"] }) {
  if (status === "Valid" || status === "Ready for Posting")
    return <StatusChip icon={<CheckCircle2 className="h-2.5 w-2.5" />} label="Valid" color="green" />;
  if (status === "ERP Validation Pending")
    return <StatusChip icon={<Clock className="h-2.5 w-2.5" />} label="ERP Pending" color="amber" />;
  return <StatusChip icon={<AlertCircle className="h-2.5 w-2.5" />} label="Invalid" color="red" />;
}

function CodingSourceTag({ source, ruleId }: { source: string; ruleId?: string }) {
  const color: "blue" | "violet" | "neutral" =
    source === "Inherited from PO" ? "blue" :
    source === "Business Rule"     ? "violet" :
    "neutral";
  const icon =
    source === "Business Rule"     ? <Zap className="h-2.5 w-2.5" /> :
    source === "Inherited from PO" ? <Package className="h-2.5 w-2.5" /> :
    source === "Manual"            ? <User className="h-2.5 w-2.5" /> : null;
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded border font-medium whitespace-nowrap
      ${color === "blue" ? "bg-blue-50 text-blue-700 border-blue-100" : color === "violet" ? "bg-violet-50 text-violet-700 border-violet-100" : "bg-slate-50 text-slate-600 border-slate-100"}`}>
      {icon}{source}
      {ruleId && <span className="font-mono opacity-60 ml-0.5">{ruleId}</span>}
    </span>
  );
}

// ─── Workbench Summary Bar ────────────────────────────────────────────────────

function WorkbenchHeader({
  lines, isFocusMode, onToggleFocusMode, hasUnsavedChanges, onSave, onUndo, onRunMatching,
  onApplyCodingRules, onValidate, onOpenDialog,
}: {
  lines: WBInvoiceLine[];
  isFocusMode: boolean;
  onToggleFocusMode: () => void;
  hasUnsavedChanges: boolean;
  onSave: () => void;
  onUndo: () => void;
  onRunMatching: () => void;
  onApplyCodingRules: () => void;
  onValidate: () => void;
  onOpenDialog: (d: WBDialog) => void;
}) {
  const matched    = lines.filter(l => ["Exact Match","Within Tolerance","Manually Matched"].includes(l.matchStatus)).length;
  const coded      = lines.filter(l => l.codingStatus !== "Missing Coding").length;
  const exceptions = lines.filter(l => l.hasException).length;
  const approved   = lines.filter(l => l.approvalStatus === "Approved").length;
  const netTotal   = lines.reduce((s, l) => s + l.netAmount, 0);
  const codingTotal= Object.values(CODING_DATA).flat().reduce((s, c) => s + c.amount, 0);
  const diff       = netTotal - codingTotal;
  const isReconciled    = Math.abs(diff) < 0.01;
  const isPostingReady  = matched === lines.length && coded === lines.length && isReconciled;

  return (
    <div className="border-b bg-white px-4 py-2.5 flex items-center justify-between gap-3 flex-wrap sticky top-0 z-10 flex-shrink-0">
      {/* Metrics — muted label + emphasized value */}
      <div className="flex items-center gap-1 flex-wrap text-xs min-w-0">
        {[
          { label: "Lines",      value: String(lines.length),            color: "" },
          { label: "Matched",    value: `${matched}/${lines.length}`,    color: matched === lines.length ? "text-[#16A34A]" : "" },
          { label: "Coded",      value: `${coded}/${lines.length}`,      color: coded   === lines.length ? "text-[#16A34A]" : "" },
          { label: "Approved",   value: `${approved}/${lines.length}`,   color: approved=== lines.length ? "text-[#16A34A]" : "" },
        ].map(({ label, value, color }, i) => (
          <span key={label} className="flex items-center gap-0.5">
            {i > 0 && <span className="mx-2 h-3 w-px bg-border inline-block" />}
            <span className="text-muted-foreground">{label}</span>
            <strong className={`ml-1 tabular-nums ${color || "text-foreground"}`}>{value}</strong>
          </span>
        ))}

        {exceptions > 0 && (
          <>
            <span className="mx-2 h-3 w-px bg-border inline-block" />
            <span className="flex items-center gap-1 text-[#DC2626] font-medium">
              <AlertTriangle className="h-3 w-3" />{exceptions} exception{exceptions !== 1 ? "s" : ""}
            </span>
          </>
        )}

        <span className="mx-2 h-3 w-px bg-border inline-block" />
        <span className={`flex items-center gap-1 font-medium tabular-nums ${isReconciled ? "text-[#16A34A]" : "text-[#DC2626]"}`}>
          {isReconciled ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
          <span className="text-muted-foreground font-normal">Coding diff</span>
          <strong className="font-mono">{fmt(diff)}</strong>
        </span>

        <span className="mx-2 h-3 w-px bg-border inline-block" />
        <span className={`font-medium ${isPostingReady ? "text-[#16A34A]" : "text-muted-foreground"}`}>
          <span className="font-normal">Posting </span>{isPostingReady ? "Ready" : "Not Ready"}
        </span>
      </div>

      {/* Action hierarchy */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        {/* Secondary actions */}
        <Button variant="outline" size="sm" className="h-7 text-xs gap-1.5" onClick={onRunMatching} data-testid="wb-btn-run-matching">
          <Play className="h-3 w-3" />Run Matching
        </Button>
        <Button variant="outline" size="sm" className="h-7 text-xs gap-1.5" onClick={onApplyCodingRules} data-testid="wb-btn-coding-rules">
          <Zap className="h-3 w-3" />Apply Coding Rules
        </Button>
        <Button variant="outline" size="sm" className="h-7 text-xs gap-1.5" onClick={onValidate} data-testid="wb-btn-validate">
          <Check className="h-3 w-3" />Validate
        </Button>

        <span className="mx-0.5 h-4 w-px bg-border inline-block" />

        {/* Primary */}
        <Button
          size="sm"
          className="h-7 text-xs gap-1.5 bg-[#FA1468] hover:bg-[#E00B54] text-white"
          disabled={!hasUnsavedChanges}
          onClick={onSave}
          data-testid="wb-btn-save"
        >
          <Save className="h-3 w-3" />Save
        </Button>

        {/* Tertiary */}
        <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" disabled={!hasUnsavedChanges} onClick={onUndo}>
          <Undo2 className="h-3 w-3" />Undo
        </Button>
        <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" onClick={onToggleFocusMode} data-testid="wb-btn-focus-mode">
          {isFocusMode ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
          {isFocusMode ? "Exit Focus" : "Focus Mode"}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-7 w-7 p-0"><MoreHorizontal className="h-4 w-4" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="text-sm">
            <DropdownMenuItem className="text-xs" onClick={onRunMatching}>Match Selected Lines</DropdownMenuItem>
            <DropdownMenuItem className="text-xs" onClick={() => onOpenDialog({ kind: "unmatch", lineId: "" })}>Unmatch Selected Lines</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-xs" onClick={() => onOpenDialog({ kind: "copy-coding", fromLineId: "" })}>Copy Coding</DropdownMenuItem>
            <DropdownMenuItem className="text-xs" onClick={onApplyCodingRules}>Apply Coding to Selected</DropdownMenuItem>
            <DropdownMenuItem className="text-xs text-destructive" onClick={() => onOpenDialog({ kind: "clear-coding", lineId: "" })}>Clear Coding</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-xs">Export Workbench</DropdownMenuItem>
            <DropdownMenuItem className="text-xs" onClick={onValidate}>View Processing Audit</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

// ─── Workflow Orientation Strip ───────────────────────────────────────────────

function WorkflowOrientationStrip({ line }: { line: WBInvoiceLine | null }) {
  const steps = [
    { num: 1, label: "Invoice Line",       color: T.invoiceAccent, tint: T.invoiceTint, icon: <BookOpen className="h-3 w-3" /> },
    { num: 2, label: "Verify PO Match",    color: T.matchAccent,   tint: T.matchTint,   icon: <Link2 className="h-3 w-3" /> },
    { num: 3, label: "Confirm Coding",     color: T.codingAccent,  tint: T.codingTint,  icon: <Layers className="h-3 w-3" /> },
  ];

  // Inline outcome badges for selected line
  const matchGood   = line && ["Exact Match","Within Tolerance","Manually Matched"].includes(line.matchStatus);
  const codingGood  = line && line.codingStatus !== "Missing Coding";
  const approvalLbl = line ? simpleApprovalLabel(line.approvalStatus) : null;

  return (
    <div className="border-b bg-white flex-shrink-0">
      {/* Step indicators */}
      <div className="px-4 flex items-center gap-0" style={{ height: 38 }}>
        {steps.map((s, i) => (
          <span key={s.num} className="flex items-center gap-0">
            <span
              className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium"
              style={{ color: s.color, background: s.tint }}
            >
              <span
                className="flex items-center justify-center w-4 h-4 rounded-full text-white text-[9px] font-bold flex-shrink-0"
                style={{ background: s.color }}
              >
                {s.num}
              </span>
              {s.icon}
              {s.label}
            </span>
            {i < steps.length - 1 && (
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground mx-1 flex-shrink-0" />
            )}
          </span>
        ))}

        {/* Selected line context + outcome badges */}
        {line && (
          <>
            <span className="mx-4 h-4 w-px bg-border flex-shrink-0" />
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                Line {line.lineNumber} ·
              </span>
              <span className="text-xs font-medium truncate">{line.description}</span>
              <span className="text-xs text-muted-foreground font-mono whitespace-nowrap hidden lg:inline">
                {line.quantity} {line.uom} × {fmt(line.unitPrice)} · Net {fmt(line.netAmount)}
              </span>
            </div>

            {/* Outcome summary badges — shown once here, not repeated in panels */}
            <div className="flex items-center gap-1.5 flex-shrink-0 ml-3">
              {matchGood && (
                <StatusChip icon={<CheckCircle2 className="h-2.5 w-2.5" />} label={line.matchStatus} color="green" />
              )}
              {codingGood && (
                <StatusChip icon={<CheckCircle2 className="h-2.5 w-2.5" />} label="Coding Valid" color="green" />
              )}
              {approvalLbl && (
                <StatusChip
                  icon={approvalLbl === "Approved" ? <CheckCircle2 className="h-2.5 w-2.5" /> : <Clock className="h-2.5 w-2.5" />}
                  label={approvalLbl}
                  color={approvalLbl === "Approved" ? "green" : approvalLbl === "Rejected" ? "red" : "amber"}
                />
              )}
              {!line.hasException && (
                <StatusChip icon={<CheckCircle2 className="h-2.5 w-2.5" />} label="No Exceptions" color="green" />
              )}
              {line.hasException && (
                <StatusChip icon={<AlertTriangle className="h-2.5 w-2.5" />} label={line.exceptionText ?? "Exception"} color="red" />
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Top-Left: Invoice Line Selector ─────────────────────────────────────────

function InvoiceLineSelectorPanel({
  lines, selectedId, onSelect,
}: {
  lines: WBInvoiceLine[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const [showExceptionsOnly, setShowExceptionsOnly] = useState(false);
  const [sourceDetailOpen, setSourceDetailOpen] = useState(false);

  const visible = showExceptionsOnly ? lines.filter(l => l.hasException) : lines;
  const sel = lines.find(l => l.id === selectedId);

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Panel header — blue identity */}
      <div
        className="px-3 py-2 border-b flex items-center justify-between flex-shrink-0"
        style={{ borderTop: `3px solid ${T.invoiceAccent}`, background: T.invoiceTint + "66" }}
      >
        <div className="flex items-center gap-2">
          <BookOpen className="h-3.5 w-3.5 flex-shrink-0" style={{ color: T.invoiceAccent }} />
          <span className="text-xs font-semibold text-foreground">Invoice Lines</span>
          <span className="text-[10px] text-muted-foreground font-medium bg-white border px-1.5 py-0.5 rounded-full">
            {lines.length}
          </span>
        </div>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={showExceptionsOnly ? "secondary" : "ghost"}
              size="sm" className="h-6 w-6 p-0"
              onClick={() => setShowExceptionsOnly(v => !v)}
            >
              <AlertTriangle className="h-3 w-3 text-[#DC2626]" />
            </Button>
          </TooltipTrigger>
          <TooltipContent className="text-xs">Show exceptions only</TooltipContent>
        </Tooltip>
      </div>

      {/* Line list — scrollable */}
      <div className="flex-1 overflow-y-auto thin-scrollbar min-h-0 bg-white">
        {visible.map(line => {
          const isSelected = line.id === selectedId;
          return (
            <button
              key={line.id}
              onClick={() => onSelect(line.id)}
              data-testid={`wb-line-selector-${line.id}`}
              className={`w-full text-left px-3 py-3 border-b transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FA1468] focus-visible:ring-inset ${
                isSelected
                  ? "border-l-[3px] border-l-[#FA1468]"
                  : "border-l-[3px] border-l-transparent hover:bg-[#F9FAFB]"
              }`}
              style={isSelected ? { background: T.selectedSurface } : {}}
            >
              <div className="flex items-start gap-2">
                <span className="font-mono text-[10px] text-muted-foreground w-5 flex-shrink-0 mt-0.5 leading-tight">
                  {line.lineNumber}
                </span>
                <div className="flex-1 min-w-0">
                  {/* Primary: description */}
                  <div className="flex items-start justify-between gap-1 mb-0.5">
                    <p className={`text-xs leading-snug truncate ${isSelected ? "font-semibold" : "font-medium"}`}>
                      {line.description}
                    </p>
                    <div className="flex items-center gap-1 flex-shrink-0 ml-1">
                      {line.hasException && <AlertTriangle className="h-3 w-3 text-[#DC2626]" />}
                      {line.isManualOverride && <Flag className="h-3 w-3 text-[#D97706]" />}
                    </div>
                  </div>
                  {/* Secondary: amounts */}
                  <p className="text-[10px] text-muted-foreground font-mono leading-tight">
                    {line.quantity} {line.uom} · {fmt(line.netAmount)}
                  </p>
                  {/* Status row — max 2 chips */}
                  <div className="flex items-center gap-1 flex-wrap mt-1.5">
                    <MatchStatusChip status={line.matchStatus} />
                    <ApprovalChip status={line.approvalStatus} />
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Collapsible source detail — light blue footer */}
      {sel && (
        <div className="border-t flex-shrink-0">
          <button
            className="w-full px-3 py-2 flex items-center justify-between text-xs font-medium transition-colors focus-visible:outline-none"
            style={{ background: T.invoiceTint + "55", color: T.invoiceAccent }}
            onClick={() => setSourceDetailOpen(v => !v)}
          >
            <span>Source Detail — Line {sel.lineNumber}</span>
            <ChevronDown className={`h-3 w-3 transition-transform duration-150 ${sourceDetailOpen ? "rotate-180" : ""}`} />
          </button>
          {sourceDetailOpen && (
            <div className="px-3 pb-3 max-h-[200px] overflow-y-auto thin-scrollbar" style={{ background: T.invoiceTint + "33" }}>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs pt-2">
                {[
                  ["Type", sel.lineType],
                  ["Quantity", `${sel.quantity} ${sel.uom}`],
                  ["Unit Price", fmt(sel.unitPrice)],
                  ["Net Amount", fmt(sel.netAmount)],
                  ["Tax Amount", fmt(sel.taxAmount)],
                  ["Gross Amount", fmt(sel.grossAmount)],
                  sel.materialNumber ? ["Material #", sel.materialNumber] : null,
                  sel.supplierPartNumber ? ["Supplier Part", sel.supplierPartNumber] : null,
                  sel.poNumber ? ["PO Ref", `${sel.poNumber} / L${sel.poLineRef}`] : null,
                ].filter((x): x is string[] => x !== null).map(([label, val]) => (
                  <div key={label} className="space-y-0.5">
                    <p className="text-[10px] text-muted-foreground">{label}</p>
                    <p className="font-medium text-foreground">{val}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 mt-3 pt-2 border-t border-border/50">
                <Button variant="ghost" size="sm" className="h-6 text-xs gap-1 px-2" style={{ color: T.invoiceAccent }} onClick={() => selectedLine && onOpenDialog({ kind: "view-source-doc", lineId: selectedLine.id })}>
                  <Eye className="h-3 w-3" />View Source Document
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Top-Right: PO Match ──────────────────────────────────────────────────────

function POMatchPanel({ selectedLine, linesData, onOpenDialog, onMatchCandidate, onSetUnsaved }: {
  selectedLine: WBInvoiceLine | null;
  linesData: WBInvoiceLine[];
  onOpenDialog: (d: WBDialog) => void;
  onMatchCandidate: (lineId: string, candidateId: string) => void;
  onSetUnsaved: () => void;
}) {
  const [subTab, setSubTab] = useState<"current" | "candidates" | "receipts" | "history">("current");
  const [lifecycleOpen, setLifecycleOpen] = useState(false);
  const [amountLifecycleOpen, setAmountLifecycleOpen] = useState(false);

  if (!selectedLine) {
    return (
      <div className="flex flex-col h-full items-center justify-center text-muted-foreground p-8 gap-3 bg-white">
        <Package className="h-8 w-8 opacity-20" style={{ color: T.matchAccent }} />
        <p className="text-sm text-muted-foreground">Select an invoice line to view PO match</p>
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
      className={`relative px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none ${
        subTab === id
          ? "text-foreground after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px]"
          : "text-muted-foreground hover:text-foreground"
      }`}
      style={subTab === id ? { ["--tw-after-bg" as string]: T.matchAccent } : {}}
    >
      <span style={subTab === id ? { color: T.matchAccent } : {}}>{label}</span>
      {count !== undefined && (
        <span className="ml-1 text-[10px] text-muted-foreground bg-muted px-1 rounded-full">{count}</span>
      )}
      {subTab === id && (
        <span className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full" style={{ background: T.matchAccent }} />
      )}
    </button>
  );

  return (
    <div className="flex flex-col h-full min-h-0 bg-white">
      {/* Panel header — violet identity */}
      <div
        className="px-3 py-2 border-b flex items-center justify-between flex-shrink-0"
        style={{ borderTop: `3px solid ${T.matchAccent}`, background: T.matchTint + "66" }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Link2 className="h-3.5 w-3.5 flex-shrink-0" style={{ color: T.matchAccent }} />
          <span className="text-xs font-semibold text-foreground">PO Match</span>
          {selectedLine && (
            <span className="text-xs text-muted-foreground truncate">
              · Line {selectedLine.lineNumber} · {match?.matchModel ?? "—"}
            </span>
          )}
          {selectedLine.isManualOverride && (
            <StatusChip icon={<Flag className="h-2.5 w-2.5" />} label="Manual Override" color="amber" />
          )}
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <Button variant="outline" size="sm" className="h-6 text-xs gap-1" onClick={() => selectedLine && onOpenDialog({ kind: "replace-match", lineId: selectedLine.id })}>
            <ArrowUpDown className="h-3 w-3" />Replace Match
          </Button>
          <Button variant="ghost" size="sm" className="h-6 text-xs gap-1 text-muted-foreground" onClick={() => selectedLine && onOpenDialog({ kind: "view-po", lineId: selectedLine.id })}>
            <FileText className="h-3 w-3" />View PO
          </Button>
        </div>
      </div>

      {/* Sub-tabs — violet active underline */}
      <div className="flex border-b px-1 flex-shrink-0 bg-white overflow-x-auto thin-scrollbar">
        {tabBtn("current", "Current Match")}
        {tabBtn("candidates", "PO Candidates", candidates.length)}
        {tabBtn("receipts", "Receipts / SE", receipts.length)}
        {tabBtn("history", "PO History", history.length)}
      </div>

      <div className="flex-1 overflow-y-auto thin-scrollbar p-3.5">
        {/* ── Current Match ── */}
        {subTab === "current" && (
          isNonPO ? (
            <div className="flex flex-col items-center justify-center py-10 gap-3 text-center">
              <Package className="h-8 w-8 opacity-20" style={{ color: T.matchAccent }} />
              <div>
                <p className="text-sm font-medium text-muted-foreground">No PO match for this line</p>
                <p className="text-xs text-muted-foreground mt-1">This line is confirmed Non-PO</p>
              </div>
              <div className="flex gap-2 mt-1">
                <Button variant="outline" size="sm" className="text-xs h-7">Confirm as Non-PO</Button>
                <Button variant="ghost" size="sm" className="text-xs h-7">Search &amp; Link PO</Button>
              </div>
            </div>
          ) : match ? (
            <div className="space-y-3">
              {/* Override banner — compact amber strip, not full panel tint */}
              {match.isManualOverride && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-semibold text-amber-700">
                      <Flag className="h-3 w-3" />Manual Match Override
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" className="h-5 text-[10px] px-1.5 text-amber-700">View History</Button>
                      <Button variant="ghost" size="sm" className="h-5 text-[10px] px-1.5 text-amber-700">Revert</Button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 mt-1.5 text-muted-foreground">
                    <span>Previous: <span className="font-mono text-foreground">{match.previousMatch}</span></span>
                    <span>Current: <span className="font-mono text-foreground">{match.poNumber} / L{match.poLine}</span></span>
                    <span>Reason: <span className="text-foreground">{match.overrideReason}</span></span>
                    <span>By: David Chen · Jul 22, 2026</span>
                  </div>
                </div>
              )}

              {/* Match reference card — white with soft violet left border */}
              <div className="rounded-lg border bg-white p-3" style={{ borderLeft: `3px solid ${T.matchAccent}` }}>
                <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs">
                  {/* Match Reference group */}
                  <div className="col-span-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wide pb-1 border-b mb-0.5">Match Reference</div>
                  {([
                    ["PO Number", match.poNumber],
                    ["PO Line", `Line ${match.poLine}`],
                    ["Match Model", match.matchModel],
                    ["Matched By", match.matchedBy],
                  ] as string[][]).map(([label, val]) => (
                    <div key={label}>
                      <p className="text-[10px] text-muted-foreground mb-0.5">{label}</p>
                      <p className="font-medium text-foreground">{val}</p>
                    </div>
                  ))}
                  {/* Context group */}
                  <div className="col-span-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wide pt-2 pb-1 border-b mt-1 mb-0.5">Context</div>
                  {([
                    ["Supplier", match.supplier],
                    ["Currency", match.currency],
                    ["PO Type", match.poType],
                    ["GR Required", match.grRequired ? "Yes" : "No"],
                    match.receiptRef ? ["Receipt Ref", match.receiptRef] : null,
                  ] as (string[] | null)[]).filter((x): x is string[] => x !== null).map(([label, val]) => (
                    <div key={label}>
                      <p className="text-[10px] text-muted-foreground mb-0.5">{label}</p>
                      <p className="font-medium text-foreground">{val}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Comparison table — clean, 5-column */}
              <div>
                <p className="text-[11px] font-semibold text-muted-foreground mb-1.5">Comparison</p>
                <div className="rounded-lg border overflow-hidden bg-white">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b" style={{ background: T.matchTint + "66" }}>
                        {["Attribute","Invoice","PO / Receipt","Variance","Result"].map(h => (
                          <th key={h} className="text-left px-3 py-1.5 text-[10px] font-semibold text-muted-foreground whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        {
                          attr: "Quantity",
                          inv: `${match.currentInvoiceQty} ${selectedLine.uom}`,
                          po: `${match.openQtyBefore} ${selectedLine.uom} open`,
                          variance: match.varianceAmount === 0 ? "—" : `${match.openQtyBefore - match.currentInvoiceQty}`,
                          result: match.varianceAmount === 0 ? "Pass" : "Fail",
                          highlight: match.varianceAmount === 0 ? "success" : "error",
                        },
                        {
                          attr: "Unit Price",
                          inv: fmt(match.invoiceUnitPrice),
                          po: fmt(match.poUnitPrice),
                          variance: match.varianceAmount === 0 ? "—" : `${fmt(match.varianceAmount)} (${match.variancePct.toFixed(1)}%)`,
                          result: match.varianceAmount === 0 ? "Pass" : match.variancePct <= match.tolerancePct ? "Tolerance" : "Fail",
                          highlight: match.varianceAmount === 0 ? "success" : match.variancePct <= match.tolerancePct ? "warning" : "error",
                        },
                        {
                          attr: "Net Amount",
                          inv: fmt(match.currentInvoiceAmount),
                          po: `${fmt(match.openAmountBefore)} open`,
                          variance: "—",
                          result: `${fmt(match.projOpenAmountAfter)} remains`,
                          highlight: "success",
                        },
                      ].map(row => (
                        <tr key={row.attr} className="border-b last:border-0 hover:bg-slate-50/50">
                          <td className="px-3 py-2 font-medium text-foreground">{row.attr}</td>
                          <td className="px-3 py-2 font-mono">{row.inv}</td>
                          <td className="px-3 py-2 font-mono text-muted-foreground">{row.po}</td>
                          <td className="px-3 py-2 font-mono text-muted-foreground">{row.variance}</td>
                          <td className={`px-3 py-2 font-medium ${
                            row.highlight === "success" ? "text-[#16A34A]" :
                            row.highlight === "warning" ? "text-[#D97706]" :
                            row.highlight === "error"   ? "text-[#DC2626]" :
                            "text-muted-foreground"
                          }`}>{row.result}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* PO Quantity Lifecycle — clean accordion */}
              {[
                {
                  id: "qty", open: lifecycleOpen, setOpen: setLifecycleOpen,
                  title: "PO Quantity Lifecycle",
                  summary: `Open before: ${match.openQtyBefore} ${selectedLine.uom} · Projected after: ${match.projOpenQtyAfter} ${selectedLine.uom}`,
                  rows: [
                    { label: "Ordered Qty",          val: `${match.orderedQty} ${selectedLine.uom}` },
                    { label: "Received Qty",          val: `${match.receivedQty} ${selectedLine.uom}` },
                    { label: "Previously Invoiced",   val: `${match.prevInvoicedQty} ${selectedLine.uom}` },
                    { label: "Current Invoice",       val: `${match.currentInvoiceQty} ${selectedLine.uom}` },
                    { label: "Open Before",           val: `${match.openQtyBefore} ${selectedLine.uom}` },
                    { label: "Projected Open After",  val: `${match.projOpenQtyAfter} ${selectedLine.uom}` },
                  ],
                },
                {
                  id: "amt", open: amountLifecycleOpen, setOpen: setAmountLifecycleOpen,
                  title: "PO Amount Lifecycle",
                  summary: `Open before: ${fmt(match.openAmountBefore)} · Projected after: ${fmt(match.projOpenAmountAfter)}`,
                  rows: [
                    { label: "PO Line Value",         val: fmt(match.orderedQty * match.poUnitPrice) },
                    { label: "Previously Invoiced",   val: fmt(match.prevInvoicedAmount) },
                    { label: "Current Invoice",       val: fmt(match.currentInvoiceAmount) },
                    { label: "Open Before",           val: fmt(match.openAmountBefore) },
                    { label: "Projected Open After",  val: fmt(match.projOpenAmountAfter) },
                  ],
                },
              ].map(section => (
                <div key={section.id} className="rounded-lg border overflow-hidden bg-white">
                  <button
                    className="w-full px-3 py-2 flex items-center justify-between text-xs transition-colors hover:bg-slate-50 focus-visible:outline-none"
                    onClick={() => section.setOpen((v: boolean) => !v)}
                  >
                    <span className="font-medium text-foreground">{section.title}</span>
                    <div className="flex items-center gap-2">
                      {!section.open && (
                        <span className="text-[10px] text-muted-foreground hidden sm:inline">{section.summary}</span>
                      )}
                      <ChevronDown className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${section.open ? "rotate-180" : ""}`} />
                    </div>
                  </button>
                  {section.open && (
                    <div className="border-t">
                      {section.rows.map(({ label, val }) => (
                        <div key={label} className="flex justify-between items-center px-3 py-1.5 border-b last:border-0 text-xs hover:bg-slate-50/50">
                          <span className="text-muted-foreground">{label}</span>
                          <span className="font-mono font-medium">{val}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {/* Match result + actions */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-muted-foreground">Match result:</span>
                  <MatchStatusChip status={selectedLine.matchStatus} />
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 text-destructive hover:text-destructive" onClick={() => selectedLine && onOpenDialog({ kind: "unmatch", lineId: selectedLine.id })}>
                    <X className="h-3 w-3" />Unmatch
                  </Button>
                  <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" onClick={() => selectedLine && onOpenDialog({ kind: "split-match", lineId: selectedLine.id })}>
                    <GitBranch className="h-3 w-3" />Split Match
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-xs text-muted-foreground py-8 text-center">No match data available</div>
          )
        )}

        {/* ── PO Candidates ── */}
        {subTab === "candidates" && (
          isNonPO ? (
            <div className="text-xs text-muted-foreground py-8 text-center">No PO candidates — line is Non-PO</div>
          ) : candidates.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 gap-2 text-center">
              <Search className="h-7 w-7 opacity-20" style={{ color: T.matchAccent }} />
              <p className="text-sm text-muted-foreground">No PO candidates found</p>
            </div>
          ) : (
            <div className="space-y-2">
              {candidates.map(c => (
                <div key={c.id} className={`rounded-lg border p-3 text-xs space-y-2 bg-white ${c.candidateStatus === "Best Match" ? "border-emerald-200" : ""}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold">{c.poNumber}</span>
                      <span className="text-muted-foreground">/ Line {c.poLine}</span>
                      {c.candidateStatus === "Best Match" && (
                        <StatusChip icon={<CheckCircle2 className="h-2.5 w-2.5" />} label="Best Match" color="green" />
                      )}
                    </div>
                    <span className="font-mono font-semibold">{fmt(c.openAmount)}</span>
                  </div>
                  <p className="text-muted-foreground">{c.description}</p>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-0.5">
                    <span className="text-muted-foreground">Open Qty: <span className="text-foreground font-medium">{c.openQty}</span></span>
                    <span className="text-muted-foreground">Unit Price: <span className="font-mono text-foreground font-medium">{fmt(c.unitPrice)}</span></span>
                    <span className="text-muted-foreground col-span-2">Matched by: <span className="text-foreground">{c.matchedBy}</span></span>
                  </div>
                  <div className="flex gap-2 pt-1">
                    {c.candidateStatus !== "Best Match" && (
                      <Button size="sm" className="h-6 text-xs gap-1 bg-[#FA1468] hover:bg-[#E00B54] text-white" onClick={() => { onMatchCandidate(selectedLine.id, c.id); onSetUnsaved(); }}><Check className="h-3 w-3" />Match</Button>
                    )}
                    <Button variant="outline" size="sm" className="h-6 text-xs gap-1" onClick={() => onOpenDialog({ kind: "replace-match", lineId: selectedLine.id })}><ArrowUpDown className="h-3 w-3" />Replace</Button>
                    <Button variant="ghost" size="sm" className="h-6 text-xs gap-1" onClick={() => onOpenDialog({ kind: "split-match", lineId: selectedLine.id })}><GitBranch className="h-3 w-3" />Add Split</Button>
                    <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={() => onOpenDialog({ kind: "view-po", lineId: selectedLine.id })}><FileText className="h-3 w-3" /></Button>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {/* ── Receipts / SE ── */}
        {subTab === "receipts" && (
          receipts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 gap-2 text-center">
              <Receipt className="h-7 w-7 opacity-20" style={{ color: T.matchAccent }} />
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
                <div key={r.id} className={`rounded-lg border p-3 text-xs space-y-2 bg-white ${r.status === "Consumed" ? "opacity-60" : ""}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <StatusChip icon={null} label={r.type} color={r.type === "GR" ? "blue" : "violet"} />
                      <span className="font-mono font-semibold">{r.docNumber}</span>
                    </div>
                    <StatusChip
                      icon={null}
                      label={r.status}
                      color={r.status === "Open" ? "amber" : r.status === "Consumed" ? "neutral" : "blue"}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                    {[
                      ["Date", r.receiptDate],
                      ["PO Line", String(r.poLine)],
                      ["Total", `${r.qty} ${r.uom}`],
                      ["Available", `${r.availableQty} ${r.uom}`],
                      ...(r.deliveryNote ? [["Delivery Note", r.deliveryNote]] : []),
                    ].map(([label, val]) => (
                      <div key={label}>
                        <p className="text-[10px] text-muted-foreground">{label}</p>
                        <p className="font-medium">{val}</p>
                      </div>
                    ))}
                  </div>
                  {r.status !== "Consumed" && (
                    <div className="flex gap-2 pt-1">
                      <Button size="sm" className="h-6 text-xs gap-1 bg-[#FA1468] hover:bg-[#E00B54] text-white" onClick={() => { onSetUnsaved(); }}><Check className="h-3 w-3" />Select</Button>
                      <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={() => onOpenDialog({ kind: "replace-match", lineId: selectedLine.id })}>Replace</Button>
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
            <div className="flex flex-col items-center justify-center py-10 gap-2 text-muted-foreground text-center">
              <History className="h-7 w-7 opacity-20" />
              <p className="text-sm">No PO history</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow style={{ background: T.matchTint + "66" }}>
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
                  <TableRow key={h.id} className="text-xs hover:bg-slate-50/50">
                    <TableCell className="py-1.5">
                      <StatusChip icon={null} label={h.docType} color="neutral" />
                    </TableCell>
                    <TableCell className="py-1.5 font-mono">{h.docNumber}</TableCell>
                    <TableCell className="py-1.5 text-muted-foreground">{h.date}</TableCell>
                    <TableCell className="py-1.5 text-right font-mono">{h.qty}</TableCell>
                    <TableCell className="py-1.5 text-right font-mono font-medium">{fmt(h.amount)}</TableCell>
                    <TableCell className="py-1.5">
                      <StatusChip
                        icon={h.status === "Posted" || h.status === "Paid" ? <CheckCircle2 className="h-2.5 w-2.5" /> : <Clock className="h-2.5 w-2.5" />}
                        label={h.status}
                        color={h.status === "Posted" || h.status === "Paid" ? "green" : "amber"}
                      />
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

// ─── Bottom: Coding & Allocation ──────────────────────────────────────────────

function CodingAllocationPanel({ selectedLine, distributions, onOpenDialog, onDeleteDist, onSetUnsaved }: {
  selectedLine: WBInvoiceLine | null;
  distributions: CodingDistribution[];
  onOpenDialog: (d: WBDialog) => void;
  onDeleteDist: (lineId: string, distId: string) => void;
  onSetUnsaved: () => void;
}) {
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);

  if (!selectedLine) {
    return (
      <div className="flex flex-col h-full items-center justify-center text-muted-foreground p-8 gap-3 bg-white">
        <Layers className="h-8 w-8 opacity-20" style={{ color: T.codingAccent }} />
        <p className="text-sm">Select an invoice line to view coding</p>
      </div>
    );
  }
  const codingTotal   = distributions.reduce((s, c) => s + c.amount, 0);
  const allocTotal    = distributions.reduce((s, c) => s + c.allocationPct, 0);
  const diff          = selectedLine.netAmount - codingTotal;
  const isReconciled  = Math.abs(diff) < 0.01 && Math.abs(allocTotal - 100) < 0.01;

  return (
    <div className="flex flex-col h-full min-h-0 bg-white">
      {/* Panel header — green identity */}
      <div
        className="px-4 py-2 border-b flex items-center justify-between flex-wrap gap-x-3 gap-y-1.5 flex-shrink-0"
        style={{ borderTop: `3px solid ${T.codingAccent}`, background: T.codingTint + "66" }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Layers className="h-3.5 w-3.5 flex-shrink-0" style={{ color: T.codingAccent }} />
          <span className="text-xs font-semibold text-foreground">Coding &amp; Allocation</span>
          <span className="text-xs text-muted-foreground truncate hidden md:block">
            · Line {selectedLine.lineNumber}: {selectedLine.description}
          </span>
        </div>
        <div className="flex items-center gap-1.5 ml-auto flex-shrink-0">
          <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={() => onOpenDialog({ kind: "add-coding", lineId: selectedLine.id })}><Plus className="h-3 w-3" />Add</Button>
          <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={() => distributions.length > 0 && onOpenDialog({ kind: "split-coding", lineId: selectedLine.id, distId: distributions[0].id })}><GitBranch className="h-3 w-3" />Split</Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0"><MoreHorizontal className="h-3.5 w-3.5" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem className="text-xs" onClick={() => { onSetUnsaved(); }}>Inherit from PO</DropdownMenuItem>
              <DropdownMenuItem className="text-xs" onClick={() => onOpenDialog({ kind: "apply-rules" })}>Apply Coding Rule</DropdownMenuItem>
              <DropdownMenuItem className="text-xs" onClick={() => onOpenDialog({ kind: "copy-coding", fromLineId: selectedLine.id })}>Copy from Another Line</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-xs" onClick={() => onOpenDialog({ kind: "validate" })}>Validate Against ERP</DropdownMenuItem>
              <DropdownMenuItem className="text-xs text-destructive" onClick={() => onOpenDialog({ kind: "clear-coding", lineId: selectedLine.id })}>Clear Coding</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Reconciliation summary band — 5 compact metric blocks */}
      <div className="flex items-center gap-0 border-b flex-shrink-0" style={{ background: T.codingTint + "44" }}>
        {[
          { label: "Source Amount",  value: fmt(selectedLine.netAmount), semantic: false },
          { label: "Coding Total",   value: fmt(codingTotal),            semantic: false },
          { label: "Difference",     value: fmt(diff),                   semantic: true, ok: isReconciled },
          { label: "Allocation",     value: `${allocTotal.toFixed(0)}%`, semantic: true, ok: Math.abs(allocTotal - 100) < 0.01 },
          { label: "Status",         value: isReconciled ? "Reconciled" : "Out of Balance", semantic: true, ok: isReconciled },
        ].map((m, i) => (
          <div key={m.label} className={`flex-1 px-3 py-2 text-xs ${i > 0 ? "border-l" : ""}`} style={{ borderColor: "#E5E7EB" }}>
            <p className="text-[10px] text-muted-foreground mb-0.5">{m.label}</p>
            <p className={`font-semibold font-mono tabular-nums ${
              m.semantic
                ? m.ok ? "text-[#16A34A]" : "text-[#DC2626]"
                : "text-foreground"
            }`}>
              {m.value}
            </p>
          </div>
        ))}
      </div>

      {/* Full-width coding table */}
      <div className="flex-1 overflow-auto thin-scrollbar min-h-0">
        {distributions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-center p-8">
            <Layers className="h-8 w-8 opacity-20" style={{ color: T.codingAccent }} />
            <p className="text-sm text-muted-foreground">No coding distributions</p>
            <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => onOpenDialog({ kind: "add-coding", lineId: selectedLine.id })}>Add Coding Line</Button>
          </div>
        ) : (
          <Table>
            <TableHeader className="sticky top-0 z-10">
              <TableRow style={{ background: T.codingTint + "66" }} className="border-b">
                <TableHead className="text-xs w-12 font-semibold">#</TableHead>
                <TableHead className="text-xs w-16 text-right font-semibold">Alloc %</TableHead>
                <TableHead className="text-xs w-28 text-right font-semibold">Amount</TableHead>
                <TableHead className="text-xs min-w-[180px] font-semibold">GL Account</TableHead>
                <TableHead className="text-xs min-w-[150px] font-semibold">Cost Center</TableHead>
                <TableHead className="text-xs min-w-[120px] font-semibold">Profit Center</TableHead>
                <TableHead className="text-xs min-w-[120px] font-semibold">Project / WBS</TableHead>
                <TableHead className="text-xs min-w-[80px] font-semibold">Tax Code</TableHead>
                <TableHead className="text-xs min-w-[140px] font-semibold">Source</TableHead>
                <TableHead className="text-xs min-w-[110px] font-semibold">Validation</TableHead>
                <TableHead className="text-xs w-16 text-right font-semibold">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {distributions.map(d => (
                <React.Fragment key={d.id}>
                  <TableRow
                    className={`text-xs transition-colors ${expandedRowId === d.id ? "bg-[#F0FDF4]/60" : "hover:bg-slate-50/60"}`}
                  >
                    <TableCell className="py-2.5 font-mono font-semibold text-muted-foreground text-xs">
                      {d.lineRef}
                    </TableCell>
                    <TableCell className="py-2.5 text-right font-mono tabular-nums">
                      {d.allocationPct}%
                    </TableCell>
                    <TableCell className="py-2.5 text-right font-mono font-semibold tabular-nums">
                      {fmt(d.amount)}
                    </TableCell>
                    <TableCell className="py-2.5">
                      <p className="font-mono font-medium">{d.glAccount.split(" — ")[0]}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{d.glAccount.split(" — ")[1]}</p>
                    </TableCell>
                    <TableCell className="py-2.5 text-xs">{d.costCenter}</TableCell>
                    <TableCell className="py-2.5 text-xs">{d.profitCenter || <span className="text-muted-foreground">—</span>}</TableCell>
                    <TableCell className="py-2.5 text-xs">{d.projectCode || <span className="text-muted-foreground">—</span>}</TableCell>
                    <TableCell className="py-2.5 font-mono text-xs">{d.taxCode}</TableCell>
                    <TableCell className="py-2.5"><CodingSourceTag source={d.codingSource} ruleId={d.ruleId} /></TableCell>
                    <TableCell className="py-2.5"><ValidationChip status={d.validationStatus} /></TableCell>
                    <TableCell className="py-2.5">
                      <div className="flex items-center justify-end gap-0.5">
                        <Button
                          variant="ghost" size="icon" className="h-6 w-6"
                          onClick={() => setExpandedRowId(expandedRowId === d.id ? null : d.id)}
                        >
                          <ChevronDown className={`h-3 w-3 transition-transform ${expandedRowId === d.id ? "rotate-180" : ""}`} />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive hover:text-destructive" onClick={() => { onDeleteDist(selectedLine.id, d.id); onSetUnsaved(); }}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>

                  {/* Expanded row detail */}
                  {expandedRowId === d.id && (
                    <TableRow key={`${d.id}-detail`} className="hover:bg-[#F0FDF4]/40" style={{ background: T.codingTint + "22" }}>
                      <TableCell colSpan={11} className="py-3 px-4">
                        <div className="flex flex-wrap gap-6">
                          <div className="space-y-2 text-xs min-w-[200px]">
                            <p className="font-semibold text-[10px] text-muted-foreground uppercase tracking-wide">Source &amp; Provenance</p>
                            <div className="space-y-1.5">
                              <div className="flex items-center gap-1.5">
                                <span className="text-muted-foreground">Source:</span>
                                <CodingSourceTag source={d.codingSource} ruleId={d.ruleId} />
                              </div>
                              {d.ruleId && <div><span className="text-muted-foreground">Rule: </span><span className="font-mono">{d.ruleId} — IT Equipment Coding v3</span></div>}
                              {d.lastModifiedBy && <div><span className="text-muted-foreground">Modified by: </span><span className="font-medium">{d.lastModifiedBy}</span></div>}
                              {d.lastModifiedDate && <div><span className="text-muted-foreground">Date: </span><span>{d.lastModifiedDate}</span></div>}
                            </div>
                          </div>
                          <div className="space-y-2 text-xs min-w-[220px]">
                            <p className="font-semibold text-[10px] text-muted-foreground uppercase tracking-wide">Accounting Dimensions</p>
                            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5">
                              {[
                                ["GL Account", d.glAccount],
                                ["Cost Center", d.costCenter],
                                ["Profit Center", d.profitCenter || "—"],
                                ["Project", d.projectCode || "—"],
                                ["WBS Element", d.wbsElement || "—"],
                                ["Internal Order", d.internalOrder || "—"],
                                ["Tax Code", d.taxCode],
                                ["Entity", d.entityCode || "—"],
                              ].map(([label, val]) => (
                                <div key={label}>
                                  <p className="text-[10px] text-muted-foreground">{label}</p>
                                  <p className="font-medium font-mono">{val}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className="flex flex-col gap-1.5 text-xs">
                            <p className="font-semibold text-[10px] text-muted-foreground uppercase tracking-wide">Actions</p>
                            <Button variant="outline" size="sm" className="h-6 text-xs" onClick={() => onOpenDialog({ kind: "add-coding", lineId: selectedLine.id })}>Override Coding</Button>
                            {d.codingSource === "Business Rule" && (
                              <Button variant="ghost" size="sm" className="h-6 text-xs gap-1" onClick={() => onOpenDialog({ kind: "apply-rules" })}><Flag className="h-3 w-3" />Override Rule</Button>
                            )}
                            <Button variant="ghost" size="sm" className="h-6 text-xs gap-1" onClick={() => onOpenDialog({ kind: "copy-coding", fromLineId: selectedLine.id })}><Copy className="h-3 w-3" />Copy Coding</Button>
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Approval impact footer — compact, white */}
      {(selectedLine.approvalStatus === "Pending Approval" || selectedLine.approvalStatus === "Approved") && (
        <div className="border-t px-4 py-2 flex items-center gap-3 text-xs flex-shrink-0 bg-white flex-wrap">
          <Shield className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
          <span className="text-muted-foreground font-medium">Line Approval</span>
          <ApprovalChip status={selectedLine.approvalStatus} />
          {selectedLine.approver && (
            <span className="text-muted-foreground">
              {selectedLine.approver}
              {selectedLine.approvalStep && <span className="ml-1">· {selectedLine.approvalStep}</span>}
            </span>
          )}
          {selectedLine.approvalStatus === "Pending Approval" && (
            <span className="flex items-center gap-1 text-[#D97706] ml-auto">
              <AlertTriangle className="h-3 w-3 flex-shrink-0" />
              Changing Cost Center, Project or allocation may restart this line's approval.
            </span>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

interface MatchAndCodeWorkbenchProps {
  focusLineId?: string | null;
}

function readLocalSize(key: string, defaultVal: number): number {
  try { const v = localStorage.getItem(key); return v !== null ? Number(v) : defaultVal; } catch { return defaultVal; }
}
function writeLocalSize(key: string, val: number) {
  try { localStorage.setItem(key, String(val)); } catch {}
}

// ─── Dialog Overlay ────────────────────────────────────────────────────────────
function DialogShell({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white border rounded-xl shadow-xl w-full mx-4 max-h-[90vh] overflow-y-auto" style={{ maxWidth: 520 }} onClick={e => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

export default function MatchAndCodeWorkbench({ focusLineId }: MatchAndCodeWorkbenchProps) {
  const initialLineId = focusLineId ?? WB_INVOICE_LINES[0].id;
  const [selectedLineId, setSelectedLineId] = useState<string>(initialLineId);
  const [isFocusMode, setIsFocusMode]       = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [runMatchingDialog, setRunMatchingDialog] = useState(false);
  const [activeDialog, setActiveDialog] = useState<WBDialog | null>(null);

  // Mutable state — lifted from static consts so actions mutate the UI
  const [linesData, setLinesData] = useState<WBInvoiceLine[]>(WB_INVOICE_LINES);
  const [codingData, setCodingData] = useState<Record<string, CodingDistribution[]>>(CODING_DATA);

  // Local form state for dialogs
  const [addCodingForm, setAddCodingForm] = useState({ glAccount: "", costCenter: "", allocationPct: 0 });
  const [splitPct, setSplitPct] = useState(50);
  const [replacePOSearch, setReplacePOSearch] = useState("");
  const [validateRunning, setValidateRunning] = useState(false);
  const [validateDone, setValidateDone] = useState(false);
  const [applyRulesRunning, setApplyRulesRunning] = useState(false);
  const [applyRulesDone, setApplyRulesDone] = useState(false);

  const [topRowSize, setTopRowSize]       = useState(() => readLocalSize("wb-top-row-pct", 48));
  const [leftPanelSize, setLeftPanelSize] = useState(() => readLocalSize("wb-left-pct", 34));

  const handleVerticalLayout = useCallback((sizes: number[]) => {
    if (sizes[0] !== undefined) { setTopRowSize(sizes[0]); writeLocalSize("wb-top-row-pct", sizes[0]); }
  }, []);
  const handleHorizontalLayout = useCallback((sizes: number[]) => {
    if (sizes[0] !== undefined) { setLeftPanelSize(sizes[0]); writeLocalSize("wb-left-pct", sizes[0]); }
  }, []);

  const selectedLine = linesData.find(l => l.id === selectedLineId) ?? null;
  const closeDialog = () => {
    setActiveDialog(null);
    setValidateRunning(false); setValidateDone(false);
    setApplyRulesRunning(false); setApplyRulesDone(false);
    setReplacePOSearch(""); setSplitPct(50);
    setAddCodingForm({ glAccount: "", costCenter: "", allocationPct: 0 });
  };

  // ── Coding mutations ────────────────────────────────────────────────────────
  const handleDeleteDist = useCallback((lineId: string, distId: string) => {
    setCodingData(prev => ({
      ...prev,
      [lineId]: (prev[lineId] ?? []).filter(d => d.id !== distId),
    }));
  }, []);

  const handleAddCoding = useCallback((lineId: string, partial: Partial<CodingDistribution>) => {
    const existing = codingData[lineId] ?? [];
    const newId = `cd-${lineId}-${Date.now()}`;
    const newDist: CodingDistribution = {
      id: newId,
      lineRef: `${lineId.replace("wbl-", "")}.${existing.length + 1}`,
      allocationPct: partial.allocationPct ?? 0,
      amount: partial.amount ?? 0,
      glAccount: partial.glAccount ?? "",
      costCenter: partial.costCenter ?? "",
      profitCenter: partial.profitCenter ?? "",
      projectCode: partial.projectCode ?? "",
      taxCode: partial.taxCode ?? "VAT-US",
      codingSource: "Manual",
      validationStatus: "ERP Validation Pending",
      lastModifiedBy: "Current User",
      lastModifiedDate: "Jul 28, 2026",
    };
    setCodingData(prev => ({ ...prev, [lineId]: [...(prev[lineId] ?? []), newDist] }));
  }, [codingData]);

  const handleSplitCoding = useCallback((lineId: string, distId: string, pct: number) => {
    const existing = codingData[lineId] ?? [];
    const orig = existing.find(d => d.id === distId);
    if (!orig) return;
    const splitAmt = orig.amount * (pct / 100);
    const remainAmt = orig.amount - splitAmt;
    const splitPctVal = orig.allocationPct * (pct / 100);
    const remainPctVal = orig.allocationPct - splitPctVal;
    const splitDist: CodingDistribution = { ...orig, id: `${orig.id}-b`, lineRef: orig.lineRef + "b", amount: splitAmt, allocationPct: splitPctVal };
    const updated = existing.map(d => d.id === distId ? { ...d, amount: remainAmt, allocationPct: remainPctVal } : d);
    const idx = updated.findIndex(d => d.id === distId);
    updated.splice(idx + 1, 0, splitDist);
    setCodingData(prev => ({ ...prev, [lineId]: updated }));
  }, [codingData]);

  const handleMatchCandidate = useCallback((lineId: string, _candidateId: string) => {
    setLinesData(prev => prev.map(l => l.id === lineId ? { ...l, matchStatus: "Manually Matched" } : l));
  }, []);

  const handleUnmatch = useCallback((lineId: string) => {
    setLinesData(prev => prev.map(l => l.id === lineId ? { ...l, matchStatus: "Missing PO", isManualOverride: false } : l));
  }, []);

  const handleClearCoding = useCallback((lineId: string) => {
    setCodingData(prev => ({ ...prev, [lineId]: [] }));
  }, []);

  const totalNet   = linesData.reduce((s, l) => s + l.netAmount, 0);
  const totalCoded = Object.values(codingData).flat().reduce((s, c) => s + c.amount, 0);
  const totalDiff  = totalNet - totalCoded;
  const isFullyReconciled = Math.abs(totalDiff) < 0.01;

  // Current coding dists for selected line
  const selectedDists = selectedLine ? (codingData[selectedLine.id] ?? []) : [];

  // Lookup data for dialogs
  const dialogLine = activeDialog && "lineId" in activeDialog && activeDialog.lineId
    ? linesData.find(l => l.id === activeDialog.lineId) ?? selectedLine
    : selectedLine;
  const dialogMatch = dialogLine ? PO_MATCH_DATA[dialogLine.id] : null;

  return (
    <div
      className={`flex flex-col ${isFocusMode ? "fixed inset-0 z-50" : ""}`}
      style={{
        background: T.canvas,
        height: isFocusMode ? "100vh" : "calc(100vh - 220px)",
        minHeight: "580px",
      }}
    >
      {/* ① Sticky summary bar */}
      <WorkbenchHeader
        lines={linesData}
        isFocusMode={isFocusMode}
        onToggleFocusMode={() => setIsFocusMode(v => !v)}
        hasUnsavedChanges={hasUnsavedChanges}
        onSave={() => setHasUnsavedChanges(false)}
        onUndo={() => setHasUnsavedChanges(false)}
        onRunMatching={() => setRunMatchingDialog(true)}
        onApplyCodingRules={() => { setApplyRulesDone(false); setApplyRulesRunning(false); setActiveDialog({ kind: "apply-rules" }); }}
        onValidate={() => { setValidateDone(false); setValidateRunning(false); setActiveDialog({ kind: "validate" }); }}
        onOpenDialog={setActiveDialog}
      />

      {/* ② Workflow orientation strip + selected line context */}
      <WorkflowOrientationStrip line={selectedLine} />

      {/* ③ Two-row resizable workbench — panels on canvas background */}
      <ResizablePanelGroup
        direction="vertical"
        className="flex-1 min-h-0"
        style={{ padding: "12px 12px 0" }}
        onLayout={handleVerticalLayout}
      >
        {/* TOP ROW */}
        <ResizablePanel defaultSize={topRowSize} minSize={30}>
          <ResizablePanelGroup
            direction="horizontal"
            className="h-full"
            style={{ gap: 12 }}
            onLayout={handleHorizontalLayout}
          >
            {/* Invoice Lines — blue panel */}
            <ResizablePanel defaultSize={leftPanelSize} minSize={22} maxSize={50}>
              <div
                className="h-full overflow-hidden rounded-xl"
                style={{ border: `1px solid ${T.panelBorder}`, boxShadow: T.panelShadow }}
              >
                <InvoiceLineSelectorPanel
                  lines={linesData}
                  selectedId={selectedLineId}
                  onSelect={(id) => { setSelectedLineId(id); setHasUnsavedChanges(true); }}
                />
              </div>
            </ResizablePanel>

            <ResizableHandle withHandle className="bg-transparent w-3" />

            {/* PO Match — violet panel */}
            <ResizablePanel defaultSize={100 - leftPanelSize} minSize={40}>
              <div
                className="h-full overflow-hidden rounded-xl"
                style={{ border: `1px solid ${T.panelBorder}`, boxShadow: T.panelShadow }}
              >
                <POMatchPanel
                  selectedLine={selectedLine}
                  linesData={linesData}
                  onOpenDialog={setActiveDialog}
                  onMatchCandidate={handleMatchCandidate}
                  onSetUnsaved={() => setHasUnsavedChanges(true)}
                />
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>

        <ResizableHandle withHandle className="bg-transparent h-3" />

        {/* BOTTOM ROW — Coding & Allocation — green panel */}
        <ResizablePanel defaultSize={100 - topRowSize} minSize={22}>
          <div
            className="h-full overflow-hidden rounded-xl"
            style={{ border: `1px solid ${T.panelBorder}`, boxShadow: T.panelShadow }}
          >
            <CodingAllocationPanel
              selectedLine={selectedLine}
              distributions={selectedDists}
              onOpenDialog={setActiveDialog}
              onDeleteDist={handleDeleteDist}
              onSetUnsaved={() => setHasUnsavedChanges(true)}
            />
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>

      {/* ④ Footer reconciliation bar */}
      <div className="bg-white border-t px-4 py-1.5 flex items-center justify-between text-xs flex-shrink-0 mt-3">
        <div className="flex items-center gap-4 text-muted-foreground">
          <span>Invoice Net: <strong className="text-foreground font-mono tabular-nums">{fmt(totalNet)}</strong></span>
          <span className="h-3 w-px bg-border" />
          <span>Coding Total: <strong className="text-foreground font-mono tabular-nums">{fmt(totalCoded)}</strong></span>
          <span className="h-3 w-px bg-border" />
          <span>Difference: <strong className="font-mono tabular-nums" style={{ color: isFullyReconciled ? T.green : T.red }}>{fmt(totalDiff)}</strong></span>
        </div>
        <div className="flex items-center gap-1.5 font-medium" style={{ color: isFullyReconciled ? T.green : T.amber }}>
          {isFullyReconciled ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
          {isFullyReconciled ? "Reconciled" : "Out of Balance"}
        </div>
      </div>

      {/* ── Run Matching dialog ───────────────────────────────────────────────── */}
      {runMatchingDialog && (
        <DialogShell onClose={() => setRunMatchingDialog(false)}>
          <div className="p-5">
            <div className="flex items-start gap-3 mb-4">
              <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm">Re-run Matching and Coding Rules?</p>
                <p className="text-xs text-muted-foreground mt-1">This may replace unconfirmed system suggestions. Confirmed manual overrides will be preserved unless explicitly cleared.</p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setRunMatchingDialog(false)}>Cancel</Button>
              <Button size="sm" className="bg-[#FA1468] hover:bg-[#E00B54] text-white" onClick={() => { setRunMatchingDialog(false); setHasUnsavedChanges(true); }}>
                Run Matching
              </Button>
            </div>
          </div>
        </DialogShell>
      )}

      {/* ── Apply Coding Rules dialog ─────────────────────────────────────────── */}
      {activeDialog?.kind === "apply-rules" && (
        <DialogShell onClose={closeDialog}>
          <div className="p-5">
            <div className="flex items-start gap-3 mb-4">
              <Zap className="h-5 w-5 flex-shrink-0 mt-0.5" style={{ color: T.codingAccent }} />
              <div>
                <p className="font-semibold text-sm">Apply Coding Rules</p>
                <p className="text-xs text-muted-foreground mt-0.5">System will simulate rule application across all uncoded lines. Review suggestions before accepting.</p>
              </div>
            </div>
            {!applyRulesDone ? (
              <>
                <div className="rounded-lg border divide-y text-xs mb-4">
                  {[
                    { rule: "BR-COD-022", desc: "IT Equipment → Plant & Equipment (5200)", lines: "Line 10, Line 20", action: "Inherit from PO" },
                    { rule: "BR-COD-045", desc: "Service PO → Maintenance Accrual (6100)", lines: "Line 20", action: "Apply rule" },
                    { rule: "BR-COD-011", desc: "Cost Center split by entity allocation table", lines: "Line 30", action: "Apply rule" },
                  ].map(r => (
                    <div key={r.rule} className="px-3 py-2.5 flex items-center justify-between gap-3">
                      <div>
                        <span className="font-mono font-semibold text-violet-700">{r.rule}</span>
                        <span className="mx-1.5 text-muted-foreground">·</span>
                        <span className="text-muted-foreground">{r.desc}</span>
                        <p className="text-[10px] text-muted-foreground mt-0.5">Affects: {r.lines}</p>
                      </div>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-50 text-violet-700 border border-violet-100 whitespace-nowrap">{r.action}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={closeDialog}>Cancel</Button>
                  <Button size="sm" className="bg-[#FA1468] hover:bg-[#E00B54] text-white gap-1.5" onClick={() => { setApplyRulesRunning(true); setTimeout(() => { setApplyRulesRunning(false); setApplyRulesDone(true); setHasUnsavedChanges(true); }, 1400); }}>
                    {applyRulesRunning ? <><RefreshCw className="h-3 w-3 animate-spin" />Applying…</> : <><Zap className="h-3 w-3" />Apply Rules</>}
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 flex items-center gap-3 text-sm text-emerald-700 mb-4">
                  <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                  <span>3 coding rules applied successfully. Changes are staged — click Save to post.</span>
                </div>
                <div className="flex justify-end"><Button size="sm" onClick={closeDialog}>Done</Button></div>
              </>
            )}
          </div>
        </DialogShell>
      )}

      {/* ── Validate dialog ───────────────────────────────────────────────────── */}
      {activeDialog?.kind === "validate" && (
        <DialogShell onClose={closeDialog}>
          <div className="p-5">
            <div className="flex items-start gap-3 mb-4">
              <Shield className="h-5 w-5 flex-shrink-0 mt-0.5" style={{ color: T.invoiceAccent }} />
              <div>
                <p className="font-semibold text-sm">Validate Against ERP</p>
                <p className="text-xs text-muted-foreground mt-0.5">Runs GL account, cost center, and tax code validation for all coding distributions.</p>
              </div>
            </div>
            {!validateDone ? (
              <div className="flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={closeDialog}>Cancel</Button>
                <Button size="sm" className="gap-1.5" style={{ background: T.invoiceAccent }} onClick={() => { setValidateRunning(true); setTimeout(() => { setValidateRunning(false); setValidateDone(true); }, 1600); }}>
                  {validateRunning ? <><RefreshCw className="h-3 w-3 animate-spin text-white" /><span className="text-white">Validating…</span></> : <><Check className="h-3 w-3 text-white" /><span className="text-white">Run Validation</span></>}
                </Button>
              </div>
            ) : (
              <>
                <div className="rounded-lg border divide-y text-xs mb-4">
                  {linesData.map(line => {
                    const dists = codingData[line.id] ?? [];
                    const hasIssue = dists.some(d => d.validationStatus !== "Valid" && d.validationStatus !== "Ready for Posting");
                    return (
                      <div key={line.id} className="px-3 py-2.5 flex items-center gap-3">
                        <span className="font-mono font-semibold w-10 flex-shrink-0">L{line.lineNumber}</span>
                        <span className="flex-1 truncate text-muted-foreground">{line.description}</span>
                        {dists.length === 0 ? (
                          <StatusChip icon={<AlertCircle className="h-2.5 w-2.5" />} label="No Coding" color="amber" />
                        ) : hasIssue ? (
                          <StatusChip icon={<AlertTriangle className="h-2.5 w-2.5" />} label="ERP Pending" color="amber" />
                        ) : (
                          <StatusChip icon={<CheckCircle2 className="h-2.5 w-2.5" />} label="Valid" color="green" />
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => { setValidateDone(false); }}>Re-run</Button>
                  <Button size="sm" onClick={closeDialog}>Done</Button>
                </div>
              </>
            )}
          </div>
        </DialogShell>
      )}

      {/* ── Replace Match dialog ──────────────────────────────────────────────── */}
      {activeDialog?.kind === "replace-match" && (
        <DialogShell onClose={closeDialog}>
          <div className="p-5">
            <div className="flex items-start gap-3 mb-4">
              <ArrowUpDown className="h-5 w-5 flex-shrink-0 mt-0.5" style={{ color: T.matchAccent }} />
              <div>
                <p className="font-semibold text-sm">Replace PO Match</p>
                <p className="text-xs text-muted-foreground mt-0.5">Search for a different PO line to match against Line {dialogLine?.lineNumber}.</p>
              </div>
            </div>
            <div className="relative mb-3">
              <Search className="h-3.5 w-3.5 absolute left-2.5 top-2.5 text-muted-foreground" />
              <input
                className="w-full border rounded-lg pl-8 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-violet-300"
                placeholder="Search by PO number, description, or material…"
                value={replacePOSearch}
                onChange={e => setReplacePOSearch(e.target.value)}
              />
            </div>
            <div className="rounded-lg border divide-y text-xs mb-4 max-h-52 overflow-y-auto">
              {Object.values(PO_CANDIDATES).flat()
                .filter(c => !replacePOSearch || c.poNumber.toLowerCase().includes(replacePOSearch.toLowerCase()) || c.description.toLowerCase().includes(replacePOSearch.toLowerCase()))
                .map(c => (
                  <div key={c.id} className="px-3 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50">
                    <div>
                      <span className="font-mono font-semibold">{c.poNumber}</span>
                      <span className="text-muted-foreground ml-1">/ Line {c.poLine}</span>
                      <p className="text-muted-foreground mt-0.5">{c.description}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="font-mono">{fmt(c.openAmount)}</span>
                      <Button size="sm" className="h-6 text-[10px] bg-[#FA1468] hover:bg-[#E00B54] text-white px-2" onClick={() => { activeDialog.lineId && handleMatchCandidate(activeDialog.lineId, c.id); setHasUnsavedChanges(true); closeDialog(); }}>Select</Button>
                    </div>
                  </div>
                ))}
            </div>
            <div className="flex justify-end">
              <Button variant="outline" size="sm" onClick={closeDialog}>Cancel</Button>
            </div>
          </div>
        </DialogShell>
      )}

      {/* ── View PO dialog ────────────────────────────────────────────────────── */}
      {activeDialog?.kind === "view-po" && (
        <DialogShell onClose={closeDialog}>
          <div className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4" style={{ color: T.matchAccent }} />
                <p className="font-semibold text-sm">{dialogMatch?.poNumber ?? "—"}</p>
                <StatusChip icon={null} label={dialogMatch?.poType ?? "PO"} color="violet" />
              </div>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={closeDialog}><X className="h-4 w-4" /></Button>
            </div>
            {dialogMatch ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs">
                  {[
                    ["Supplier", dialogMatch.supplier],
                    ["PO Line", String(dialogMatch.poLine)],
                    ["Match Model", dialogMatch.matchModel],
                    ["Currency", dialogMatch.currency],
                    ["Ordered Qty", `${dialogMatch.orderedQty} ${dialogLine?.uom}`],
                    ["Received Qty", `${dialogMatch.receivedQty} ${dialogLine?.uom}`],
                    ["PO Unit Price", fmt(dialogMatch.poUnitPrice)],
                    ["Open Amount", fmt(dialogMatch.openAmountBefore)],
                    ["GR Required", dialogMatch.grRequired ? "Yes" : "No"],
                    ["Receipt Ref", dialogMatch.receiptRef || "—"],
                  ].map(([label, val]) => (
                    <div key={label}>
                      <p className="text-[10px] text-muted-foreground">{label}</p>
                      <p className="font-medium font-mono">{val}</p>
                    </div>
                  ))}
                </div>
                <div className="rounded-lg border bg-slate-50 px-3 py-2 text-xs">
                  <p className="text-muted-foreground">Description</p>
                  <p className="font-medium mt-0.5">{dialogMatch.poDescription}</p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No PO data available for this line.</p>
            )}
            <div className="flex justify-end mt-4">
              <Button size="sm" onClick={closeDialog}>Close</Button>
            </div>
          </div>
        </DialogShell>
      )}

      {/* ── Unmatch dialog ────────────────────────────────────────────────────── */}
      {activeDialog?.kind === "unmatch" && (
        <DialogShell onClose={closeDialog}>
          <div className="p-5">
            <div className="flex items-start gap-3 mb-4">
              <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm">Unmatch Line {dialogLine?.lineNumber}?</p>
                <p className="text-xs text-muted-foreground mt-1">
                  This will remove the current PO match ({dialogMatch?.poNumber ?? "—"} / Line {dialogMatch?.poLine ?? "—"}) and reset the line to "Missing PO" status. The action can be reversed by re-matching.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={closeDialog}>Cancel</Button>
              <Button size="sm" variant="destructive" onClick={() => { activeDialog.lineId && handleUnmatch(activeDialog.lineId); setHasUnsavedChanges(true); closeDialog(); }}>
                <X className="h-3 w-3 mr-1" />Unmatch
              </Button>
            </div>
          </div>
        </DialogShell>
      )}

      {/* ── Split Match dialog ────────────────────────────────────────────────── */}
      {activeDialog?.kind === "split-match" && (
        <DialogShell onClose={closeDialog}>
          <div className="p-5">
            <div className="flex items-start gap-3 mb-4">
              <GitBranch className="h-5 w-5 flex-shrink-0 mt-0.5" style={{ color: T.matchAccent }} />
              <div>
                <p className="font-semibold text-sm">Split Match — Line {dialogLine?.lineNumber}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Distribute this invoice line across two PO lines.</p>
              </div>
            </div>
            <div className="space-y-3 text-xs mb-4">
              <div className="rounded-lg border p-3 space-y-2">
                <p className="font-semibold text-muted-foreground uppercase tracking-wide text-[10px]">Primary Match</p>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-semibold flex-1">{dialogMatch?.poNumber ?? "—"} / L{dialogMatch?.poLine ?? "—"}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-muted-foreground">Split %</span>
                    <input type="number" min={1} max={99} value={splitPct} onChange={e => setSplitPct(Number(e.target.value))}
                      className="w-16 border rounded px-2 py-1 text-xs text-right focus:outline-none focus:ring-1 focus:ring-violet-300" />
                    <span className="text-muted-foreground">%</span>
                  </div>
                  <span className="font-mono font-semibold">{dialogLine ? fmt(dialogLine.netAmount * splitPct / 100) : "—"}</span>
                </div>
              </div>
              <div className="rounded-lg border border-dashed p-3 space-y-2">
                <p className="font-semibold text-muted-foreground uppercase tracking-wide text-[10px]">Secondary Match (add PO line)</p>
                <div className="flex items-center gap-3">
                  <input className="flex-1 border rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-violet-300" placeholder="Search PO number…" />
                  <span className="text-muted-foreground">{100 - splitPct}%</span>
                  <span className="font-mono font-semibold">{dialogLine ? fmt(dialogLine.netAmount * (100 - splitPct) / 100) : "—"}</span>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={closeDialog}>Cancel</Button>
              <Button size="sm" className="bg-[#FA1468] hover:bg-[#E00B54] text-white gap-1" onClick={() => { setHasUnsavedChanges(true); closeDialog(); }}>
                <GitBranch className="h-3 w-3" />Confirm Split
              </Button>
            </div>
          </div>
        </DialogShell>
      )}

      {/* ── Add Coding Line dialog ────────────────────────────────────────────── */}
      {activeDialog?.kind === "add-coding" && (
        <DialogShell onClose={closeDialog}>
          <div className="p-5">
            <div className="flex items-start gap-3 mb-4">
              <Plus className="h-5 w-5 flex-shrink-0 mt-0.5" style={{ color: T.codingAccent }} />
              <div>
                <p className="font-semibold text-sm">Add Coding Line</p>
                <p className="text-xs text-muted-foreground mt-0.5">Add a manual coding distribution for Line {dialogLine?.lineNumber}.</p>
              </div>
            </div>
            <div className="space-y-3 text-xs mb-4">
              {[
                { label: "GL Account", placeholder: "e.g. 5200 — Plant & Equipment", key: "glAccount" as const },
                { label: "Cost Center", placeholder: "e.g. CC-7000 Production", key: "costCenter" as const },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-1 block">{f.label}</label>
                  <input
                    className="w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-300"
                    placeholder={f.placeholder}
                    value={addCodingForm[f.key]}
                    onChange={e => setAddCodingForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                  />
                </div>
              ))}
              <div>
                <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-1 block">Allocation %</label>
                <input type="number" min={0} max={100}
                  className="w-full border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-300"
                  value={addCodingForm.allocationPct}
                  onChange={e => setAddCodingForm(prev => ({ ...prev, allocationPct: Number(e.target.value) }))}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={closeDialog}>Cancel</Button>
              <Button size="sm" className="gap-1" style={{ background: T.codingAccent }} disabled={!addCodingForm.glAccount || !addCodingForm.costCenter}
                onClick={() => {
                  if (!activeDialog.lineId) return;
                  const line = linesData.find(l => l.id === activeDialog.lineId);
                  handleAddCoding(activeDialog.lineId, {
                    glAccount: addCodingForm.glAccount,
                    costCenter: addCodingForm.costCenter,
                    allocationPct: addCodingForm.allocationPct,
                    amount: line ? line.netAmount * addCodingForm.allocationPct / 100 : 0,
                  });
                  setHasUnsavedChanges(true);
                  closeDialog();
                }}>
                <Plus className="h-3 w-3 text-white" /><span className="text-white">Add Line</span>
              </Button>
            </div>
          </div>
        </DialogShell>
      )}

      {/* ── Split Coding dialog ───────────────────────────────────────────────── */}
      {activeDialog?.kind === "split-coding" && (
        <DialogShell onClose={closeDialog}>
          <div className="p-5">
            <div className="flex items-start gap-3 mb-4">
              <Scissors className="h-5 w-5 flex-shrink-0 mt-0.5" style={{ color: T.codingAccent }} />
              <div>
                <p className="font-semibold text-sm">Split Coding Distribution</p>
                <p className="text-xs text-muted-foreground mt-0.5">Divide the selected row into two distributions.</p>
              </div>
            </div>
            {(() => {
              const dist = activeDialog.lineId ? (codingData[activeDialog.lineId] ?? []).find(d => d.id === activeDialog.distId) : null;
              if (!dist) return <p className="text-xs text-muted-foreground">Distribution not found.</p>;
              return (
                <>
                  <div className="rounded-lg border p-3 text-xs mb-3">
                    <p className="font-mono font-semibold">{dist.glAccount}</p>
                    <p className="text-muted-foreground mt-0.5">{dist.costCenter} · {fmt(dist.amount)} · {dist.allocationPct}%</p>
                  </div>
                  <div className="space-y-2 text-xs mb-4">
                    <div className="flex items-center gap-3">
                      <span className="text-muted-foreground w-20 flex-shrink-0">Part A split</span>
                      <input type="number" min={1} max={99} value={splitPct} onChange={e => setSplitPct(Number(e.target.value))}
                        className="w-20 border rounded px-2 py-1 text-xs text-right focus:outline-none focus:ring-1 focus:ring-emerald-300" />
                      <span className="text-muted-foreground">%</span>
                      <span className="font-mono font-semibold">{fmt(dist.amount * splitPct / 100)}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-muted-foreground w-20 flex-shrink-0">Part B</span>
                      <span className="w-20 text-right font-mono">{100 - splitPct}%</span>
                      <span className="text-muted-foreground" />
                      <span className="font-mono font-semibold">{fmt(dist.amount * (100 - splitPct) / 100)}</span>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" size="sm" onClick={closeDialog}>Cancel</Button>
                    <Button size="sm" className="gap-1" style={{ background: T.codingAccent }} onClick={() => { handleSplitCoding(activeDialog.lineId, activeDialog.distId, splitPct); setHasUnsavedChanges(true); closeDialog(); }}>
                      <Scissors className="h-3 w-3 text-white" /><span className="text-white">Split</span>
                    </Button>
                  </div>
                </>
              );
            })()}
          </div>
        </DialogShell>
      )}

      {/* ── Clear Coding dialog ───────────────────────────────────────────────── */}
      {activeDialog?.kind === "clear-coding" && (
        <DialogShell onClose={closeDialog}>
          <div className="p-5">
            <div className="flex items-start gap-3 mb-4">
              <Trash2 className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm">Clear All Coding?</p>
                <p className="text-xs text-muted-foreground mt-1">
                  This will remove all {activeDialog.lineId ? (codingData[activeDialog.lineId] ?? []).length : 0} coding distribution{(activeDialog.lineId ? (codingData[activeDialog.lineId] ?? []).length : 0) !== 1 ? "s" : ""} for Line {dialogLine?.lineNumber}. This cannot be undone without re-applying rules or manually re-entering coding.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={closeDialog}>Cancel</Button>
              <Button size="sm" variant="destructive" onClick={() => { activeDialog.lineId && handleClearCoding(activeDialog.lineId); setHasUnsavedChanges(true); closeDialog(); }}>
                <Trash2 className="h-3 w-3 mr-1" />Clear Coding
              </Button>
            </div>
          </div>
        </DialogShell>
      )}

      {/* ── Copy Coding dialog ────────────────────────────────────────────────── */}
      {activeDialog?.kind === "copy-coding" && (
        <DialogShell onClose={closeDialog}>
          <div className="p-5">
            <div className="flex items-start gap-3 mb-4">
              <ClipboardCopy className="h-5 w-5 flex-shrink-0 mt-0.5" style={{ color: T.codingAccent }} />
              <div>
                <p className="font-semibold text-sm">Copy Coding from Another Line</p>
                <p className="text-xs text-muted-foreground mt-0.5">Select a source line. Its coding distributions will be copied and proportionally scaled.</p>
              </div>
            </div>
            <div className="rounded-lg border divide-y text-xs mb-4">
              {linesData.filter(l => l.id !== activeDialog.fromLineId && (codingData[l.id] ?? []).length > 0).map(l => (
                <div key={l.id} className="px-3 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50">
                  <div>
                    <span className="font-semibold">Line {l.lineNumber}</span>
                    <span className="text-muted-foreground ml-1.5">{l.description}</span>
                    <p className="text-muted-foreground mt-0.5">{(codingData[l.id] ?? []).length} distribution{(codingData[l.id] ?? []).length !== 1 ? "s" : ""}</p>
                  </div>
                  <Button size="sm" className="h-6 text-[10px] gap-1 bg-[#FA1468] hover:bg-[#E00B54] text-white px-2"
                    onClick={() => {
                      if (!activeDialog.fromLineId || !selectedLine) return;
                      const sourceDists = codingData[l.id] ?? [];
                      const targetAmt = selectedLine.netAmount;
                      const sourceAmt = l.netAmount;
                      const scaled = sourceDists.map(d => ({
                        ...d,
                        id: `cd-${selectedLine.id}-${Date.now()}-${d.id}`,
                        amount: sourceAmt > 0 ? d.amount / sourceAmt * targetAmt : d.amount,
                        lastModifiedBy: "Current User",
                        lastModifiedDate: "Jul 28, 2026",
                        codingSource: "Manual",
                        validationStatus: "ERP Validation Pending" as const,
                      }));
                      setCodingData(prev => ({ ...prev, [selectedLine.id]: scaled }));
                      setHasUnsavedChanges(true);
                      closeDialog();
                    }}>
                    <Copy className="h-2.5 w-2.5" />Copy
                  </Button>
                </div>
              ))}
            </div>
            <div className="flex justify-end"><Button variant="outline" size="sm" onClick={closeDialog}>Cancel</Button></div>
          </div>
        </DialogShell>
      )}

      {/* ── View Source Document dialog ───────────────────────────────────────── */}
      {activeDialog?.kind === "view-source-doc" && (
        <DialogShell onClose={closeDialog}>
          <div className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4" style={{ color: T.invoiceAccent }} />
                <p className="font-semibold text-sm">Source Document — Line {dialogLine?.lineNumber}</p>
              </div>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={closeDialog}><X className="h-4 w-4" /></Button>
            </div>
            {dialogLine && (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-x-6 gap-y-2.5">
                  {[
                    ["Line Number", String(dialogLine.lineNumber)],
                    ["Line Type", dialogLine.lineType],
                    ["Description", dialogLine.description],
                    ["Quantity", `${dialogLine.quantity} ${dialogLine.uom}`],
                    ["Unit Price", fmt(dialogLine.unitPrice)],
                    ["Net Amount", fmt(dialogLine.netAmount)],
                    ["Tax Amount", fmt(dialogLine.taxAmount)],
                    ["Gross Amount", fmt(dialogLine.grossAmount)],
                    ...(dialogLine.materialNumber ? [["Material #", dialogLine.materialNumber]] : []),
                    ...(dialogLine.supplierPartNumber ? [["Supplier Part #", dialogLine.supplierPartNumber]] : []),
                    ...(dialogLine.poNumber ? [["PO Ref", `${dialogLine.poNumber} / L${dialogLine.poLineRef}`]] : []),
                  ].map(([label, val]) => (
                    <div key={label}>
                      <p className="text-[10px] text-muted-foreground">{label}</p>
                      <p className="font-medium font-mono">{val}</p>
                    </div>
                  ))}
                </div>
                <div className="rounded-lg bg-slate-50 border px-3 py-2 flex items-center gap-2">
                  <Info className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                  <span className="text-muted-foreground">Original invoice data. Changes to match or coding do not affect source document values.</span>
                </div>
              </div>
            )}
            <div className="flex justify-end mt-4">
              <Button size="sm" onClick={closeDialog}>Close</Button>
            </div>
          </div>
        </DialogShell>
      )}
    </div>
  );
}
