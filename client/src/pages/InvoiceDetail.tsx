import { useState, useRef, useCallback, useEffect } from "react";
import { jsPDF } from "jspdf";
import * as XLSX from "xlsx";
import { useRoute, Link, useLocation, useSearch } from "wouter";
import { ArrowLeft, AlertTriangle, CheckCircle, CheckCircle2, Brain, FileText, Download, PanelLeftClose, PanelLeft, ZoomIn, ZoomOut, RotateCw, ChevronLeft, ChevronRight, MessageSquare, Send, Lock, Globe, Bot, ChevronDown, ChevronUp, Lightbulb, Target, Shield, Zap, Mail, Calendar, Building2, CreditCard, Package, User, Clock, Edit2, Copy, ExternalLink, Paperclip, GripVertical, Plus, Trash2, Phone, MapPin, MoreHorizontal, UserPlus, RotateCcw, FastForward, GitBranch, Users, Pause, Play, SkipForward, ArrowUpDown, FileCheck, AlertCircle, AlertOctagon, Ban, RefreshCw, Eye, Flame, List, Receipt, Calculator, FileStack, Contact, Workflow, History, Star, DollarSign, Truck, Info, Cpu, Layers, Database, Gauge, TrendingUp, CheckSquare, ScanLine, Sparkles, AtSign, Reply, ThumbsUp, XCircle, Server, Hash, FileSpreadsheet, Search, Save, Upload, Pencil, X, Check, Flag } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";
import { useFieldSettings } from "@/context/FieldSettingsContext";
import MatchAndCodeWorkbench from "@/components/invoice/MatchAndCodeWorkbench";
import { useRoleImpersonation } from "@/context/RoleImpersonationContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";

// Helper function to calculate proration allocation breakdown
interface ProrationAllocation {
  lineNumber: number;
  description: string;
  allocatedAmount: number;
}

function calculateProration(chargeAmount: number, lineItems: { lineNumber: number; description: string; lineAmount: number }[]): ProrationAllocation[] {
  const totalLineAmount = lineItems.reduce((sum, item) => sum + item.lineAmount, 0);
  if (totalLineAmount === 0) return [];
  
  return lineItems
    .filter(item => item.lineAmount > 0)
    .map(item => ({
      lineNumber: item.lineNumber,
      description: item.description,
      allocatedAmount: (item.lineAmount / totalLineAmount) * chargeAmount
    }))
    .sort((a, b) => b.allocatedAmount - a.allocatedAmount);
}

interface ActiveUser {
  id: string;
  name: string;
  initials: string;
  action: "viewing" | "editing" | "approving" | "locked";
  since: string;
}

type LockState =
  | { state: "unlocked" }
  | { state: "locked-by-me" }
  | { state: "locked-by-other"; firstName: string; fullName: string; minutesAgo: number };

interface InvoiceHeader {
  source: string;
  invoiceType: string;
  invoiceNumber: string;
  supplierName: string;
  supplierId: string;
  invoiceDate: string;
  receivedDate: string;
  postingDate: string;
  dueDate: string;
  currency: string;
  totalNetAmount: number;
  taxAmount: number;
  totalGrossAmount: number;
  poNumber: string;
  contractReference: string;
  paymentTerms: string;
  currentAssignee: string;
  status: string;
  exceptionType?: string;
  isExpress: boolean;
  priority: "normal" | "high" | "urgent";
  processingMode: "rules-only" | "ai-assisted" | "ai-agents";
  companyCode?: string;
  entityName?: string;
  lastHumanProcessor?: string | null;
  entityApManager?: string | null;
  isMultiEntity?: boolean;
  // Field Settings extended fields
  paymentMethod?: string;
  supplierTaxId?: string;
  iban?: string;
  deliveryNote?: string;
  erpDocumentNumber?: string;
  buyer?: string;
  requester?: string;
  paymentBlock?: boolean;
  routeCode?: string;
  creditNoteNumber?: string;
  creditReason?: string;
}

interface TaxLine {
  taxCode: string;
  taxDescription: string;
  taxRate: number;
  baseAmount: number;
  taxAmount: number;
  taxJurisdiction: string;
  taxType: "standard" | "withholding";
}

interface LineAllocation {
  id: string;
  glAccount: string;
  costCenter: string;
  project: string;
  percentage: number;
  amount: number;
}

interface LineItem {
  id: string;
  lineNumber: number;
  lineType: "Item" | "Service" | "Freight" | "Tax" | "Discount";
  isPOLine: boolean;
  description: string;
  quantity: number;
  uom: string;
  unitPrice: number;
  lineAmount: number;
  glAccount: string;
  costCenter: string;
  projectWbs: string;
  poNumber: string;
  poLineRef: number;
  grnReference: string;
  taxCode: string;
  taxRate: number;
  taxAmount: number;
  variance?: { amount: number; percent: number };
  approvalStatus?: "pending" | "approved" | "rejected";
  approver?: string;
  allocations?: LineAllocation[];
}

const OC_CHARGE_TYPES = [
  "Shipping", "Freight", "Handling", "Packaging",
  "Fuel Surcharge", "Environmental Fee", "Miscellaneous", "Discount",
];

interface OtherCharge {
  id: string;
  name: string;
  description: string;
  glAccount: string;
  costCenter: string;
  amount: number;
  taxCode?: string;
  isProrated?: boolean;
}

interface Attachment {
  id: string;
  invoiceId: string;
  fileName: string;
  fileExtension: string;
  fileType: string;
  mimeType: string;
  fileSize: number;
  attachmentType: "primary" | "additional";
  displayOrder: number;
  uploadedBy: string;
  uploadedAt: string;
  updatedBy?: string;
  updatedAt?: string;
  deletedBy?: string;
  deletedAt?: string;
  isDeleted: boolean;
  downloadUrl?: string;
  openUrl?: string;
}

// File types eligible to be set as the primary attachment for an invoice.
const PRIMARY_ELIGIBLE_FILE_TYPES = ["PDF", "JPG", "JPEG", "PNG"];
// File extensions (lowercase, no dot) allowed for additional attachments.
const ADDITIONAL_ALLOWED_EXTENSIONS = [
  "pdf", "doc", "docx", "msg", "eml", "xml", "ubl", "jpg", "jpeg", "png",
  "tif", "tiff", "csv", "xls", "xlsx", "zip", "json", "txt",
];
// Risky/executable file extensions that must never be accepted, for security reasons.
const RISKY_FILE_EXTENSIONS = ["exe", "bat", "cmd", "js", "vbs", "ps1", "html", "svg", "xlsm", "docm"];
// Maximum allowed attachment file size (100 MB).
const MAX_ATTACHMENT_FILE_SIZE = 100 * 1024 * 1024;
// Characters that are not allowed in a (renamed) file's base name.
const INVALID_FILENAME_CHARS_REGEX = /[\/\\:*?"<>|]/;
const MIME_TYPE_BY_EXTENSION: Record<string, string> = {
  pdf: "application/pdf", doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  msg: "application/vnd.ms-outlook", eml: "message/rfc822", xml: "application/xml", ubl: "application/xml",
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", tif: "image/tiff", tiff: "image/tiff",
  csv: "text/csv", xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  zip: "application/zip", json: "application/json", txt: "text/plain",
};
// Roles permitted to manage attachments (add/rename/delete/reorder/set primary) before approval starts.
const PRIMARY_ATTACHMENT_ALLOWED_ROLES = ["Admin", "AP Manager", "AP Specialist"];
// Roles that can only view, open, and download attachments.
const ATTACHMENT_READONLY_ROLES = ["Approver", "Buyer", "Requisitioner", "MDM Specialist"];
// Invoice statuses that are considered "sent for approval" or later — attachment management is locked at this point.
const POST_APPROVAL_INVOICE_STATUSES = [
  "Awaiting Approval", "Pending Approval", "In Review", "Approved", "Rejected", "Posted", "Paid", "Completed",
];

function isAttachmentEligibleForPrimary(att: Attachment): boolean {
  return PRIMARY_ELIGIBLE_FILE_TYPES.includes(att.fileType.toUpperCase());
}

function getFileExtension(fileName: string): string {
  const idx = fileName.lastIndexOf(".");
  return idx === -1 ? "" : fileName.slice(idx + 1).toLowerCase();
}

function getFileBaseName(fileName: string): string {
  const idx = fileName.lastIndexOf(".");
  return idx === -1 ? fileName : fileName.slice(0, idx);
}

function isRiskyExtension(ext: string): boolean {
  return RISKY_FILE_EXTENSIONS.includes(ext.toLowerCase());
}

// Auto-dedupe a candidate file name against a list of existing (active) file names, appending " (n)" as needed.
function dedupeFileName(candidate: string, existingNames: string[]): string {
  const existing = new Set(existingNames.map(n => n.toLowerCase()));
  if (!existing.has(candidate.toLowerCase())) return candidate;
  const ext = getFileExtension(candidate);
  const base = getFileBaseName(candidate);
  let n = 1;
  let attempt = `${base} (${n}).${ext}`;
  while (existing.has(attempt.toLowerCase())) {
    n += 1;
    attempt = `${base} (${n}).${ext}`;
  }
  return attempt;
}

interface SupplierContact {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  address: string;
  isPrimary: boolean;
}

interface Approver {
  id: string;
  name: string;
  initials: string;
  role: string;
  email: string;
  status: "pending" | "approved" | "rejected" | "skipped" | "delegated";
  approvalType: "sequential" | "parallel" | "split";
  approvalLevel: number;
  stepOrder: number;
  isLineLevel: boolean;
  lineIds?: string[];
  actionDate?: string;
  comments?: string;
  delegatedTo?: string;
  delegatedFrom?: string;
  slaHours: number;
  slaDeadline: string;
  isOverdue: boolean;
  canBypass: boolean;
  isMandatory: boolean;
  splitGroupBy?: "cost_center" | "project" | "gl_account" | "department";
  splitGroupValue?: string;
  splitGroupAmount?: number;
  triggerCondition?: string;
  isPostSplit?: boolean;
}

interface ApprovalChain {
  id: string;
  status: "in_progress" | "completed" | "rejected" | "on_hold";
  currentStep: number;
  totalSteps: number;
  startedAt: string;
  approvers: Approver[];
  restartCount: number;
  lastRestartReason?: string;
}

interface Comment {
  id: string;
  user: string;
  userInitials: string;
  timestamp: string;
  content: string;
  isInternal: boolean;
  mentions: string[];
  replies?: Comment[];
}

function addReplyToTree(comments: Comment[], parentId: string, reply: Comment): Comment[] {
  return comments.map(c => {
    if (c.id === parentId) return { ...c, replies: [...(c.replies ?? []), reply] };
    if ((c.replies ?? []).length > 0) return { ...c, replies: addReplyToTree(c.replies!, parentId, reply) };
    return c;
  });
}

interface AgentThoughtStep {
  phase: "perceive" | "analyze" | "reason" | "decide" | "act" | "learn";
  thought: string;
  details?: string;
  timestamp?: string;
}

interface AgentAction {
  agentName: string;
  agentType: "extraction" | "matching" | "coding" | "validation" | "routing" | "approval";
  agentIcon?: string;
  action: string;
  timestamp: string;
  duration: string;
  status: "completed" | "in_progress" | "failed" | "human_required";
  thoughtProcess: AgentThoughtStep[];
  decision: string;
  decisionReasoning: string;
  confidence: number;
  confidenceThreshold: number;
  dataPointsExamined: { label: string; value: string; source?: string }[];
  rulesApplied: { ruleId: string; ruleName: string; result: "pass" | "fail" | "warning" }[];
  humanInterventionRequired: boolean;
  humanInterventionReason?: string;
  humanAction?: { actionTaken: string; actionBy: string; actionAt: string; feedback?: string };
  learningFeedback?: { wasCorrect: boolean; correction?: string; learnedAt?: string };
}

interface AuditEvent {
  timestamp: string;
  event: string;
  user: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  agentActions?: AgentAction[];
}

interface AttachmentAuditEntry {
  id: string;
  phase: string;
  phaseKey: string;
  phaseColor: string;
  iconBg: string;
  event: string;
  actor: string;
  timestamp: string;
  outcome: "pass" | "fail" | "warning" | "info" | "pending";
  detail: string;
  eventType: "system" | "rule-evaluations" | "field-changes" | "exceptions" | "user-actions" | "lock";
  fieldChanges?: { field: string; before: string; after: string }[];
}

interface InvoiceListItem {
  id: string;
  invoiceNumber: string;
  supplierName: string;
  amount: number;
  status: string;
}


function formatCurrency(amount: number, currency: string = "USD"): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / 1048576).toFixed(1) + " MB";
}

function isOverdue(dueDate: string): boolean {
  return new Date(dueDate) < new Date();
}

const INVOICE_EXCEPTIONS_MAP: Record<string, {
  totalExceptions: number;
  resolvedExceptions: number;
  currentActionOwner: string;
  currentActionOwnerRole: string;
  taskOwners: Array<{
    exceptionType: string;
    supportingConditionText?: string;
    ownerName: string;
    ownerRole: string;
    resolutionStatus: "open" | "in_progress" | "waiting" | "resolved" | "blocked" | "escalated";
    blockedBy?: string;
    blocks?: string;
    dueDate: string;
  }>;
}> = {
  "INV-789": {
    totalExceptions: 4,
    resolvedExceptions: 1,
    currentActionOwner: "John Marsh",
    currentActionOwnerRole: "Buyer",
    taskOwners: [
      { exceptionType: "Missing GR", supportingConditionText: "Missing Goods Receipt / Missing Service Entry System-detected", ownerName: "John Marsh", ownerRole: "Buyer", resolutionStatus: "in_progress", blocks: "Quantity Variance", dueDate: "Today" },
      { exceptionType: "Quantity Variance", supportingConditionText: "Line Item Count Does Not Match PO Line Items", ownerName: "John Marsh", ownerRole: "Buyer", resolutionStatus: "waiting", blockedBy: "Missing GR", dueDate: "Paused" },
      { exceptionType: "Missing Cost Center", supportingConditionText: "Cost Center Is Empty", ownerName: "Robert Kim", ownerRole: "AP Clerk", resolutionStatus: "open", dueDate: "2 days" },
      { exceptionType: "Tax Variance", supportingConditionText: "Tax Amount Does Not Equal Sum of Lines", ownerName: "Lisa Park", ownerRole: "Tax Specialist", resolutionStatus: "open", dueDate: "2 days" },
    ],
  },
  "INV-2024-0042": {
    totalExceptions: 1,
    resolvedExceptions: 0,
    currentActionOwner: "David Chen",
    currentActionOwnerRole: "AP Analyst",
    taskOwners: [
      { exceptionType: "Price Variance", supportingConditionText: "Unit Price Does Not Match PO Unit Price", ownerName: "David Chen", ownerRole: "AP Analyst", resolutionStatus: "in_progress", dueDate: "Today" },
    ],
  },
  "INV-2024-0891": {
    totalExceptions: 1,
    resolvedExceptions: 0,
    currentActionOwner: "Sarah Chen",
    currentActionOwnerRole: "AP Specialist",
    taskOwners: [
      { exceptionType: "Price Variance", supportingConditionText: "Unit Price Does Not Match PO Unit Price", ownerName: "Sarah Chen", ownerRole: "AP Specialist", resolutionStatus: "in_progress", dueDate: "Today" },
    ],
  },
  "INV-2024-0892": {
    totalExceptions: 1,
    resolvedExceptions: 0,
    currentActionOwner: "Michael Torres",
    currentActionOwnerRole: "AP Specialist",
    taskOwners: [
      { exceptionType: "Price Variance", supportingConditionText: "Unit Price Does Not Match PO Unit Price", ownerName: "Michael Torres", ownerRole: "AP Specialist", resolutionStatus: "escalated", dueDate: "Overdue" },
    ],
  },
  "INV-2024-0896": {
    totalExceptions: 2,
    resolvedExceptions: 1,
    currentActionOwner: "Tom Bradley",
    currentActionOwnerRole: "Warehouse Lead",
    taskOwners: [
      { exceptionType: "Missing Goods Receipt", supportingConditionText: "Missing Goods Receipt / Missing Service Entry", ownerName: "Tom Bradley", ownerRole: "Warehouse Lead", resolutionStatus: "in_progress", blocks: "Missing Header PO Reference", dueDate: "Today" },
      { exceptionType: "Missing Header PO Reference", supportingConditionText: "PO Number Is Empty", ownerName: "David Kim", ownerRole: "AP Specialist", resolutionStatus: "waiting", blockedBy: "Missing Goods Receipt", dueDate: "Paused" },
    ],
  },
  "INV-2024-0898": {
    totalExceptions: 1,
    resolvedExceptions: 0,
    currentActionOwner: "Mark Sullivan",
    currentActionOwnerRole: "Buyer",
    taskOwners: [
      { exceptionType: "Quantity Variance", supportingConditionText: "Line Item Count Does Not Match PO Line Items", ownerName: "Mark Sullivan", ownerRole: "Buyer", resolutionStatus: "escalated", dueDate: "Overdue" },
    ],
  },
  "INV-2024-0902": {
    totalExceptions: 2,
    resolvedExceptions: 1,
    currentActionOwner: "James Wilson",
    currentActionOwnerRole: "AP Specialist",
    taskOwners: [
      { exceptionType: "Missing Mandatory Data", supportingConditionText: "Delivery Note Number Is Empty", ownerName: "James Wilson", ownerRole: "AP Specialist", resolutionStatus: "in_progress", dueDate: "Today" },
      { exceptionType: "Missing Tax Code", supportingConditionText: "Tax Code Is Empty", ownerName: "Lisa Park", ownerRole: "Tax Specialist", resolutionStatus: "resolved", dueDate: "Done" },
    ],
  },
  "INV-2024-0904": {
    totalExceptions: 1,
    resolvedExceptions: 0,
    currentActionOwner: "Lisa Park",
    currentActionOwnerRole: "Tax Specialist",
    taskOwners: [
      { exceptionType: "Tax Variance", supportingConditionText: "Tax Amount Does Not Equal Sum of Lines", ownerName: "Lisa Park", ownerRole: "Tax Specialist", resolutionStatus: "open", dueDate: "2 days" },
    ],
  },
  "INV-2024-0905": {
    totalExceptions: 1,
    resolvedExceptions: 0,
    currentActionOwner: "Emily Rodriguez",
    currentActionOwnerRole: "AP Specialist",
    taskOwners: [
      { exceptionType: "Disputed", supportingConditionText: "Supplier Dispute Raised on Invoice Amount", ownerName: "Emily Rodriguez", ownerRole: "AP Specialist", resolutionStatus: "blocked", blockedBy: "Supplier response", dueDate: "On hold" },
    ],
  },
  "INV-2024-0908": {
    totalExceptions: 1,
    resolvedExceptions: 0,
    currentActionOwner: "Sarah Chen",
    currentActionOwnerRole: "AP Specialist",
    taskOwners: [
      { exceptionType: "Low Confidence Prediction", supportingConditionText: "Field Extraction Confidence Below Threshold", ownerName: "Sarah Chen", ownerRole: "AP Specialist", resolutionStatus: "open", dueDate: "Tomorrow" },
    ],
  },
  "INV-2024-0911": {
    totalExceptions: 1,
    resolvedExceptions: 0,
    currentActionOwner: "James Wilson",
    currentActionOwnerRole: "AP Specialist",
    taskOwners: [
      { exceptionType: "Duplicate Detected", supportingConditionText: "Suspected Duplicate of Existing Document Number", ownerName: "James Wilson", ownerRole: "AP Specialist", resolutionStatus: "in_progress", dueDate: "Today" },
    ],
  },
  "INV-2024-0913": {
    totalExceptions: 1,
    resolvedExceptions: 0,
    currentActionOwner: "Tom Bradley",
    currentActionOwnerRole: "Warehouse Lead",
    taskOwners: [
      { exceptionType: "Awaiting GR", supportingConditionText: "Missing Goods Receipt / Missing Service Entry", ownerName: "Tom Bradley", ownerRole: "Warehouse Lead", resolutionStatus: "waiting", blockedBy: "Goods receipt posting", dueDate: "Paused" },
    ],
  },
  "INV-2024-0914": {
    totalExceptions: 1,
    resolvedExceptions: 0,
    currentActionOwner: "Rachel Green",
    currentActionOwnerRole: "Treasury Analyst",
    taskOwners: [
      { exceptionType: "Payment Block", supportingConditionText: "Payment Blocked Pending Credit Review", ownerName: "Rachel Green", ownerRole: "Treasury Analyst", resolutionStatus: "blocked", blockedBy: "Credit review", dueDate: "On hold" },
    ],
  },
  "INV-2024-0915": {
    totalExceptions: 2,
    resolvedExceptions: 1,
    currentActionOwner: "Priya Sharma",
    currentActionOwnerRole: "Vendor Master Analyst",
    taskOwners: [
      { exceptionType: "Vendor Investigation", supportingConditionText: "Supplier Blocked Pending Investigation", ownerName: "Priya Sharma", ownerRole: "Vendor Master Analyst", resolutionStatus: "escalated", dueDate: "Overdue" },
      { exceptionType: "Bank Detail Mismatch", supportingConditionText: "Bank Details Changed Since Last Invoice", ownerName: "Rachel Green", ownerRole: "Treasury Analyst", resolutionStatus: "resolved", dueDate: "Done" },
    ],
  },
  "INV-2024-0917": {
    totalExceptions: 1,
    resolvedExceptions: 0,
    currentActionOwner: "Priya Sharma",
    currentActionOwnerRole: "Vendor Master Analyst",
    taskOwners: [
      { exceptionType: "Vendor Investigation", supportingConditionText: "Supplier Blocked Pending Investigation", ownerName: "Priya Sharma", ownerRole: "Vendor Master Analyst", resolutionStatus: "in_progress", dueDate: "3 days" },
    ],
  },
  "INV-2024-0918": {
    totalExceptions: 1,
    resolvedExceptions: 0,
    currentActionOwner: "Robert Kim",
    currentActionOwnerRole: "AP Clerk",
    taskOwners: [
      { exceptionType: "Missing Required Field", supportingConditionText: "Project Code Is Empty", ownerName: "Robert Kim", ownerRole: "AP Clerk", resolutionStatus: "open", dueDate: "Tomorrow" },
    ],
  },
};

const EXCEPTION_CONDITION_FIELD_TARGETS: Array<{ prefix: string; fieldKey: string; tab: string }> = [
  { prefix: "missing header po number", fieldKey: "poNumber", tab: "details" },
  { prefix: "missing goods receipt", fieldKey: "lineItemsTable", tab: "lines" },
  { prefix: "missing po reference", fieldKey: "poNumber", tab: "details" },
  { prefix: "project code", fieldKey: "projectCode", tab: "lines" },
  { prefix: "delivery note", fieldKey: "deliveryNote", tab: "lines" },
  { prefix: "po number", fieldKey: "poNumber", tab: "details" },
  { prefix: "po invalid", fieldKey: "poNumber", tab: "details" },
  { prefix: "po closed", fieldKey: "poNumber", tab: "details" },
  { prefix: "supplier tax id", fieldKey: "supplierTaxId", tab: "details" },
  { prefix: "document number", fieldKey: "documentNumber", tab: "details" },
  { prefix: "iban", fieldKey: "iban", tab: "details" },
  { prefix: "bank details changed", fieldKey: "iban", tab: "details" },
  { prefix: "document date", fieldKey: "documentDate", tab: "details" },
  { prefix: "due date", fieldKey: "dueDate", tab: "details" },
  { prefix: "received date", fieldKey: "receivedDate", tab: "details" },
  { prefix: "total amount", fieldKey: "totalAmount", tab: "summary" },
  { prefix: "zero value", fieldKey: "totalAmount", tab: "summary" },
  { prefix: "tax amount", fieldKey: "taxAmount", tab: "tax" },
  { prefix: "line item count", fieldKey: "lineItemsTable", tab: "lines" },
  { prefix: "line type", fieldKey: "lineItemsTable", tab: "lines" },
  { prefix: "uom mismatch", fieldKey: "lineItemsTable", tab: "lines" },
  { prefix: "cost center", fieldKey: "lineItemsTable", tab: "lines" },
  { prefix: "supplier country", fieldKey: "supplierCountry", tab: "details" },
  { prefix: "ship-to country", fieldKey: "shipToCountry", tab: "details" },
  { prefix: "erp system", fieldKey: "erpProfile", tab: "details" },
  { prefix: "erp profile", fieldKey: "erpProfile", tab: "details" },
  { prefix: "source", fieldKey: "source", tab: "details" },
  { prefix: "document type", fieldKey: "documentType", tab: "details" },
  { prefix: "supplier name", fieldKey: "supplierName", tab: "details" },
  { prefix: "supplier number", fieldKey: "supplierNumber", tab: "details" },
  { prefix: "supplier age", fieldKey: "supplierName", tab: "details" },
  { prefix: "supplier not found", fieldKey: "supplierName", tab: "details" },
  { prefix: "supplier blocked", fieldKey: "supplierName", tab: "details" },
  { prefix: "suspected duplicate", fieldKey: "documentNumber", tab: "details" },
  { prefix: "currency mismatch", fieldKey: "currency", tab: "details" },
  { prefix: "unit price", fieldKey: "lineItemsTable", tab: "lines" },
  { prefix: "tax code", fieldKey: "taxCode", tab: "tax" },
  { prefix: "supplier dispute", fieldKey: "totalAmount", tab: "summary" },
  { prefix: "field extraction confidence", fieldKey: "extractionConfidence", tab: "details" },
  { prefix: "payment blocked", fieldKey: "paymentBlock", tab: "summary" },
];

const EXCEPTION_TAB_FALLBACK_SELECTORS: Record<string, string> = {
  summary: '[data-testid="card-amounts-summary"]',
  details: '[data-testid="card-invoice-details"]',
  lines: '[data-testid="card-line-items"]',
  tax: '[data-testid="card-tax-summary"]',
};

function resolveExceptionFieldTarget(supportingConditionText?: string): { fieldKey: string; tab: string } | null {
  if (!supportingConditionText) return null;
  const firstCondition = supportingConditionText.split(";")[0]?.trim().toLowerCase();
  if (!firstCondition) return null;
  let best: { fieldKey: string; tab: string } | null = null;
  let bestLen = 0;
  for (const target of EXCEPTION_CONDITION_FIELD_TARGETS) {
    if (firstCondition.startsWith(target.prefix) && target.prefix.length > bestLen) {
      best = target;
      bestLen = target.prefix.length;
    }
  }
  return best;
}

const INVOICE_BASE_DATA: Record<string, {
  invoiceNumber: string; supplierName: string; invoiceDate: string; dueDate: string;
  totalGrossAmount: number; status: string; exceptionType: string; assignee: string;
  poNumber: string; currency: string; invoiceType: string; processingMode: "ai-assisted" | "rules-only" | "manual";
}> = {
  "INV-789":        { invoiceNumber: "INV-789",        supplierName: "Acme Supplies",               invoiceDate: "2026-06-10", dueDate: "2026-06-24", totalGrossAmount: 28450,   status: "Needs Review",     exceptionType: "Multiple Exceptions",      assignee: "Emily Rodriguez",  poNumber: "PO-2026-0042",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "INV-2024-0893":  { invoiceNumber: "INV-2024-0893",  supplierName: "Consulting Partners LLC",     invoiceDate: "2024-03-17", dueDate: "2024-04-16", totalGrossAmount: 8200,    status: "Pending Approval", exceptionType: "",                         assignee: "Emily Rodriguez",  poNumber: "",              currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "INV-2024-0950":  { invoiceNumber: "INV-2024-0950",  supplierName: "Global Office Supplies",      invoiceDate: "2026-06-28", dueDate: "2026-07-28", totalGrossAmount: 1875,    status: "Needs Review",     exceptionType: "",                         assignee: "Emily Rodriguez",  poNumber: "PO-2026-0950",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "INV-2024-0951":  { invoiceNumber: "INV-2024-0951",  supplierName: "Nordic Freight Services",     invoiceDate: "2026-06-27", dueDate: "2026-07-11", totalGrossAmount: 6320.50, status: "Pending Approval", exceptionType: "",                         assignee: "Sarah Chen",       poNumber: "PO-2026-0951",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "INV-2024-0952":  { invoiceNumber: "INV-2024-0952",  supplierName: "BrightTech Components",       invoiceDate: "2026-06-29", dueDate: "2026-07-29", totalGrossAmount: 4210.75, status: "Needs Review",     exceptionType: "",                         assignee: "David Kim",        poNumber: "PO-2026-0952",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "INV-2024-0895":  { invoiceNumber: "INV-2024-0895",  supplierName: "Marketing Agency Pro",        invoiceDate: "2024-03-19", dueDate: "2024-04-18", totalGrossAmount: 7500,    status: "Posted",           exceptionType: "",                         assignee: "Lisa Patel",       poNumber: "PO-2024-1156",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "INV-2024-0896":  { invoiceNumber: "INV-2024-0896",  supplierName: "Logistics Partners",          invoiceDate: "2024-03-20", dueDate: "2024-03-22", totalGrossAmount: 3200,    status: "Exception",        exceptionType: "Missing Goods Receipt",    assignee: "David Kim",        poNumber: "",              currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "CN-2024-0121":   { invoiceNumber: "CN-2024-0121",   supplierName: "Office Supplies Co.",         invoiceDate: "2024-03-21", dueDate: "2024-04-20", totalGrossAmount: -450,    status: "Pending Approval", exceptionType: "",                         assignee: "Sarah Chen",       poNumber: "PO-2024-1234",  currency: "USD", invoiceType: "Credit Note",            processingMode: "ai-assisted" },
  "INV-2024-0897":  { invoiceNumber: "INV-2024-0897",  supplierName: "Industrial Equipment Corp",   invoiceDate: "2024-03-22", dueDate: "2024-04-21", totalGrossAmount: 45600,   status: "Pending Approval", exceptionType: "",                         assignee: "Michael Torres",   poNumber: "PO-2024-1245",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "DN-2024-0045":   { invoiceNumber: "DN-2024-0045",   supplierName: "Tech Solutions Inc.",         invoiceDate: "2024-03-23", dueDate: "2024-04-22", totalGrossAmount: 1200,    status: "Processing",       exceptionType: "",                         assignee: "Emily Rodriguez",  poNumber: "",              currency: "USD", invoiceType: "Debit Note",             processingMode: "ai-assisted" },
  "INV-2024-0898":  { invoiceNumber: "INV-2024-0898",  supplierName: "Global Freight Services",     invoiceDate: "2024-03-24", dueDate: "2024-03-25", totalGrossAmount: 18750,   status: "Exception",        exceptionType: "Quantity Variance",        assignee: "Lisa Patel",       poNumber: "PO-2024-1198",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "SB-2024-0012":   { invoiceNumber: "SB-2024-0012",   supplierName: "Manufacturing Hub Ltd",       invoiceDate: "2024-03-25", dueDate: "2024-04-24", totalGrossAmount: 22300,   status: "Approved",         exceptionType: "",                         assignee: "James Wilson",     poNumber: "PO-2024-1267",  currency: "USD", invoiceType: "Self-Billing Invoice",   processingMode: "ai-assisted" },
  "INV-2024-0899":  { invoiceNumber: "INV-2024-0899",  supplierName: "Premium Software Inc",        invoiceDate: "2024-03-26", dueDate: "2024-04-25", totalGrossAmount: 5999,    status: "Posted",           exceptionType: "",                         assignee: "David Kim",        poNumber: "PO-2024-1178",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "INV-2024-0900":  { invoiceNumber: "INV-2024-0900",  supplierName: "Healthcare Solutions",        invoiceDate: "2024-03-27", dueDate: "2024-04-26", totalGrossAmount: 15750,   status: "Paid",             exceptionType: "",                         assignee: "Sarah Chen",       poNumber: "PO-2024-1290",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "INV-2024-0901":  { invoiceNumber: "INV-2024-0901",  supplierName: "Energy Corp International",   invoiceDate: "2024-03-28", dueDate: "2024-04-27", totalGrossAmount: 32100,   status: "Paid",             exceptionType: "",                         assignee: "Michael Torres",   poNumber: "PO-2024-1301",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "CN-2024-0122":   { invoiceNumber: "CN-2024-0122",   supplierName: "Tech Solutions Inc.",         invoiceDate: "2024-03-29", dueDate: "2024-04-28", totalGrossAmount: -2500,   status: "Approved",         exceptionType: "",                         assignee: "Emily Rodriguez",  poNumber: "PO-2024-1189",  currency: "USD", invoiceType: "Credit Note",            processingMode: "ai-assisted" },
  "INV-2024-0902":  { invoiceNumber: "INV-2024-0902",  supplierName: "Construction Materials Ltd",  invoiceDate: "2024-03-30", dueDate: "2024-04-29", totalGrossAmount: 67800,   status: "Needs Review",     exceptionType: "Missing Mandatory Data",   assignee: "James Wilson",     poNumber: "PO-2024-1315",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "INV-2024-0903":  { invoiceNumber: "INV-2024-0903",  supplierName: "Telecom Services Global",     invoiceDate: "2024-03-31", dueDate: "2024-04-30", totalGrossAmount: 8450,    status: "Paid",             exceptionType: "",                         assignee: "Lisa Patel",       poNumber: "PO-2024-1328",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "SB-2024-0013":   { invoiceNumber: "SB-2024-0013",   supplierName: "Auto Parts Manufacturer",     invoiceDate: "2024-04-01", dueDate: "2024-05-01", totalGrossAmount: 28900,   status: "Posted",           exceptionType: "",                         assignee: "David Kim",        poNumber: "PO-2024-1342",  currency: "USD", invoiceType: "Self-Billing Invoice",   processingMode: "ai-assisted" },
  "INV-2024-0904":  { invoiceNumber: "INV-2024-0904",  supplierName: "Chemical Supplies Inc",       invoiceDate: "2024-04-02", dueDate: "2024-05-02", totalGrossAmount: 11200,   status: "Exception",        exceptionType: "Tax Variance",             assignee: "Sarah Chen",       poNumber: "PO-2024-1356",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "DN-2024-0046":   { invoiceNumber: "DN-2024-0046",   supplierName: "Logistics Partners",          invoiceDate: "2024-04-03", dueDate: "2024-05-03", totalGrossAmount: 850,     status: "Approved",         exceptionType: "",                         assignee: "Michael Torres",   poNumber: "",              currency: "USD", invoiceType: "Debit Note",             processingMode: "ai-assisted" },
  "INV-2024-0905":  { invoiceNumber: "INV-2024-0905",  supplierName: "Office Furniture Plus",       invoiceDate: "2024-04-04", dueDate: "2024-05-04", totalGrossAmount: 6320,    status: "On Hold",          exceptionType: "Disputed",                 assignee: "Emily Rodriguez",  poNumber: "PO-2024-1372",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "INV-2024-0906":  { invoiceNumber: "INV-2024-0906",  supplierName: "Security Systems Corp",       invoiceDate: "2024-04-05", dueDate: "2024-05-05", totalGrossAmount: 14500,   status: "Paid",             exceptionType: "",                         assignee: "James Wilson",     poNumber: "PO-2024-1385",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "INV-2024-0907":  { invoiceNumber: "INV-2024-0907",  supplierName: "Packaging Solutions Ltd",     invoiceDate: "2024-04-06", dueDate: "2024-05-06", totalGrossAmount: 3780,    status: "Posted",           exceptionType: "",                         assignee: "Lisa Patel",       poNumber: "PO-2024-1398",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "CN-2024-0123":   { invoiceNumber: "CN-2024-0123",   supplierName: "Cloud Services Ltd.",         invoiceDate: "2024-04-07", dueDate: "2024-05-07", totalGrossAmount: -650,    status: "Paid",             exceptionType: "",                         assignee: "David Kim",        poNumber: "PO-2024-1201",  currency: "USD", invoiceType: "Credit Note",            processingMode: "ai-assisted" },
  "INV-2024-0908":  { invoiceNumber: "INV-2024-0908",  supplierName: "Raw Materials Inc",           invoiceDate: "2024-04-08", dueDate: "2024-05-08", totalGrossAmount: 89500,   status: "Needs Review",     exceptionType: "Low Confidence Prediction",assignee: "Sarah Chen",       poNumber: "PO-2024-1412",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "INV-2024-0909":  { invoiceNumber: "INV-2024-0909",  supplierName: "Training Academy Pro",        invoiceDate: "2024-04-09", dueDate: "2024-05-09", totalGrossAmount: 4200,    status: "Approved",         exceptionType: "",                         assignee: "Michael Torres",   poNumber: "",              currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "INV-2024-0910":  { invoiceNumber: "INV-2024-0910",  supplierName: "Cleaning Services Corp",      invoiceDate: "2024-04-10", dueDate: "2024-05-10", totalGrossAmount: 2100,    status: "Posted",           exceptionType: "",                         assignee: "Emily Rodriguez",  poNumber: "",              currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "INV-2024-0911":  { invoiceNumber: "INV-2024-0911",  supplierName: "Research Labs International", invoiceDate: "2024-04-11", dueDate: "2024-05-11", totalGrossAmount: 56700,   status: "Exception",        exceptionType: "Duplicate Detected",       assignee: "James Wilson",     poNumber: "PO-2024-1438",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "SB-2024-0014":   { invoiceNumber: "SB-2024-0014",   supplierName: "Metal Works Factory",         invoiceDate: "2024-04-12", dueDate: "2024-05-12", totalGrossAmount: 19800,   status: "Paid",             exceptionType: "",                         assignee: "Lisa Patel",       poNumber: "PO-2024-1452",  currency: "USD", invoiceType: "Self-Billing Invoice",   processingMode: "ai-assisted" },
  "INV-2024-0912":  { invoiceNumber: "INV-2024-0912",  supplierName: "IT Infrastructure Ltd",       invoiceDate: "2024-04-13", dueDate: "2024-05-13", totalGrossAmount: 124000,  status: "Pending Approval", exceptionType: "",                         assignee: "David Kim",        poNumber: "PO-2024-1465",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "INV-2024-0913":  { invoiceNumber: "INV-2024-0913",  supplierName: "Industrial Supplies Corp",    invoiceDate: "2024-04-14", dueDate: "2024-05-14", totalGrossAmount: 8950,    status: "On Hold",          exceptionType: "Awaiting GR",              assignee: "Sarah Chen",       poNumber: "PO-2024-1478",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "INV-2024-0914":  { invoiceNumber: "INV-2024-0914",  supplierName: "Electronics Wholesale Inc",   invoiceDate: "2024-04-15", dueDate: "2024-05-15", totalGrossAmount: 15200,   status: "On Hold",          exceptionType: "Payment Block",            assignee: "Michael Torres",   poNumber: "PO-2024-1485",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "INV-2024-0915":  { invoiceNumber: "INV-2024-0915",  supplierName: "Raw Materials Trading",       invoiceDate: "2024-04-16", dueDate: "2024-05-16", totalGrossAmount: 42800,   status: "On Hold",          exceptionType: "Supplier Investigation",     assignee: "Emily Rodriguez",  poNumber: "PO-2024-1492",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "INV-2024-0916":  { invoiceNumber: "INV-2024-0916",  supplierName: "Equipment Rentals Ltd",       invoiceDate: "2024-04-17", dueDate: "2024-05-17", totalGrossAmount: 6500,    status: "Processing",       exceptionType: "",                         assignee: "James Wilson",     poNumber: "PO-2024-1498",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "INV-2024-0917":  { invoiceNumber: "INV-2024-0917",  supplierName: "Apex Industrial Supply",      invoiceDate: "2024-04-18", dueDate: "2024-05-18", totalGrossAmount: 23750,   status: "On Hold",          exceptionType: "Supplier Investigation",     assignee: "Sarah Johnson",    poNumber: "PO-2024-1503",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "INV-2024-0918":  { invoiceNumber: "INV-2024-0918",  supplierName: "Meridian Office Systems",     invoiceDate: "2024-04-19", dueDate: "2024-05-19", totalGrossAmount: 9840,    status: "Needs Review",     exceptionType: "Missing Required Field",   assignee: "AP Specialist",    poNumber: "PO-2024-1509",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "INV-2024-0919":  { invoiceNumber: "INV-2024-0919",  supplierName: "Northwind Print Solutions",   invoiceDate: "2024-01-12", dueDate: "2024-02-11", totalGrossAmount: 6275,    status: "Pending Approval", exceptionType: "",                         assignee: "Emily Rodriguez",  poNumber: "PO-2024-1512",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "INV-2024-0871":  { invoiceNumber: "INV-2024-0871",  supplierName: "Office Depot",                invoiceDate: "2024-03-24", dueDate: "2024-04-23", totalGrossAmount: 3200,    status: "Rejected",         exceptionType: "Duplicate Invoice",        assignee: "Mohan Sivakumar",  poNumber: "",              currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "INV-2024-0863":  { invoiceNumber: "INV-2024-0863",  supplierName: "FastFreight Logistics",       invoiceDate: "2024-03-20", dueDate: "2024-04-19", totalGrossAmount: 11750,   status: "Rejected",         exceptionType: "Price Mismatch",           assignee: "Sarah Chen",       poNumber: "PO-2024-1103",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "INV-2024-0851":  { invoiceNumber: "INV-2024-0851",  supplierName: "Global Stationery Inc.",      invoiceDate: "2024-03-15", dueDate: "2024-04-14", totalGrossAmount: 1890,    status: "Rejected",         exceptionType: "Missing Header PO Reference",     assignee: "Emily Rodriguez",  poNumber: "",              currency: "USD", invoiceType: "Standard Invoice",       processingMode: "ai-assisted" },
  "CN-2024-0045":   { invoiceNumber: "CN-2024-0045",   supplierName: "Tech Solutions Inc.",         invoiceDate: "2024-03-28", dueDate: "2024-04-27", totalGrossAmount: 5400,    status: "Rejected",         exceptionType: "Supplier Dispute",           assignee: "Michael Torres",   poNumber: "PO-2024-1189",  currency: "USD", invoiceType: "Credit Note",            processingMode: "ai-assisted" },
  "INV-2024-1420":  { invoiceNumber: "INV-2024-1420",  supplierName: "Horizon Facility Services",   invoiceDate: "2026-07-10", dueDate: "2026-02-15", totalGrossAmount: 14380,   status: "Needs Review",     exceptionType: "Field Value Mismatch",     assignee: "AP Specialist",    poNumber: "PO-2024-5821",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "rules-only" },
  "INV-2024-1421":  { invoiceNumber: "INV-2024-1421",  supplierName: "Fastline Logistics GmbH",     invoiceDate: "2026-07-12", dueDate: "2026-08-05", totalGrossAmount: 18200,   status: "Needs Review",     exceptionType: "Invalid Field Format",     assignee: "AP Specialist",    poNumber: "DRAFT-2024-0099", currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "rules-only" },
  "INV-2024-1422":  { invoiceNumber: "INV-2024-1422",  supplierName: "Northern Supplies Ltd",       invoiceDate: "2026-07-12", dueDate: "2026-08-05", totalGrossAmount: 9350,    status: "Needs Review",     exceptionType: "Invalid Field Format",     assignee: "AP Specialist",    poNumber: "P0-24-821",     currency: "USD", invoiceType: "Standard Invoice",       processingMode: "rules-only" },
  "INV-2024-1423":  { invoiceNumber: "INV-2024-1423",  supplierName: "Clearwater Consulting",       invoiceDate: "2026-07-13", dueDate: "2026-08-05", totalGrossAmount: 6700,    status: "Needs Review",     exceptionType: "Field Value Mismatch",     assignee: "AP Specialist",    poNumber: "DRAFT-2024-005", currency: "USD", invoiceType: "Standard Invoice",      processingMode: "rules-only" },
  "INV-2024-1424":  { invoiceNumber: "INV-2024-1424",  supplierName: "Euromet Trading BV",          invoiceDate: "2026-07-13", dueDate: "2026-08-05", totalGrossAmount: 24500,   status: "Needs Review",     exceptionType: "Field Value Mismatch",     assignee: "AP Specialist",    poNumber: "PO-2024-9910",  currency: "EUR", invoiceType: "Standard Invoice",       processingMode: "rules-only" },
  "INV-2024-1425":  { invoiceNumber: "INV-2024-1425",  supplierName: "Pacific Rim Exports",         invoiceDate: "2026-07-14", dueDate: "2026-08-05", totalGrossAmount: 11800,   status: "Needs Review",     exceptionType: "Missing Required Field",   assignee: "AP Specialist",    poNumber: "PO-2024-7712",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "rules-only" },
  "INV-2024-1426":  { invoiceNumber: "INV-2024-1426",  supplierName: "Redwood Analytics Inc",       invoiceDate: "2026-07-14", dueDate: "2026-08-05", totalGrossAmount: 7400,    status: "Needs Review",     exceptionType: "Field Value Mismatch",     assignee: "AP Specialist",    poNumber: "PO-2024-8830",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "rules-only" },
  "INV-2024-1427":  { invoiceNumber: "INV-2024-1427",  supplierName: "TempWork Solutions",          invoiceDate: "2026-07-14", dueDate: "2026-08-05", totalGrossAmount: 3150,    status: "Needs Review",     exceptionType: "Invalid Field Format",     assignee: "AP Specialist",    poNumber: "PO-2024-6601",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "rules-only" },
  "INV-2024-1429":  { invoiceNumber: "INV-2024-1429",  supplierName: "Greenfield Industrial",       invoiceDate: "2026-07-15", dueDate: "2026-08-05", totalGrossAmount: 5220,    status: "Needs Review",     exceptionType: "Field Value Mismatch",     assignee: "AP Specialist",    poNumber: "PO-2024-3310",  currency: "EUR", invoiceType: "Standard Invoice",       processingMode: "rules-only" },
  "INV-2024-1430":  { invoiceNumber: "INV-2024-1430",  supplierName: "Global Print Services",       invoiceDate: "2026-07-15", dueDate: "2026-08-05", totalGrossAmount: 8900,    status: "Needs Review",     exceptionType: "Field Value Mismatch",     assignee: "AP Specialist",    poNumber: "PO-2024-4420",  currency: "GBP", invoiceType: "Standard Invoice",       processingMode: "rules-only" },
  "INV-2024-1431":  { invoiceNumber: "INV-2024-1431",  supplierName: "Summit Facilities Group",     invoiceDate: "2026-07-15", dueDate: "2026-08-05", totalGrossAmount: 4680,    status: "Needs Review",     exceptionType: "Missing Required Field",   assignee: "AP Specialist",    poNumber: "PO-2024-9901",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "rules-only" },
  "INV-2024-1432":  { invoiceNumber: "INV-2024-1432",  supplierName: "Coastal Media Ltd",           invoiceDate: "2026-07-16", dueDate: "2026-08-05", totalGrossAmount: 2950,    status: "Needs Review",     exceptionType: "Field Value Mismatch",     assignee: "AP Specialist",    poNumber: "PO-2024-5512",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "rules-only" },
  "INV-2024-1433":  { invoiceNumber: "INV-2024-1433",  supplierName: "Alpha Data Systems",          invoiceDate: "2026-07-16", dueDate: "2026-08-05", totalGrossAmount: 13400,   status: "Needs Review",     exceptionType: "Invalid Field Format",     assignee: "AP Specialist",    poNumber: "PO-2024-6670",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "rules-only" },
  "INV-2024-1434":  { invoiceNumber: "INV-2024-1434",  supplierName: "Bravo Tech Solutions",        invoiceDate: "2026-07-16", dueDate: "2026-08-05", totalGrossAmount: 6100,    status: "Needs Review",     exceptionType: "Invalid Field Format",     assignee: "AP Specialist",    poNumber: "PO-2024-7780",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "rules-only" },
  "INV-2024-1435":  { invoiceNumber: "INV-2024-1435",  supplierName: "Delta Processing Corp",       invoiceDate: "2026-07-17", dueDate: "2026-08-05", totalGrossAmount: 9870,    status: "Needs Review",     exceptionType: "Field Value Mismatch",     assignee: "AP Specialist",    poNumber: "PO-2024-8891",  currency: "USD", invoiceType: "Standard Invoice",       processingMode: "rules-only" },
  "INV-2024-1436":  { invoiceNumber: "INV-2024-1436",  supplierName: "Echo Freight Services",           invoiceDate: "2026-07-17", dueDate: "2026-08-05", totalGrossAmount: 4310,    status: "Needs Review",     exceptionType: "Field Value Mismatch",             assignee: "AP Specialist",       poNumber: "PO-2024-9002",    currency: "USD", invoiceType: "Standard Invoice",     processingMode: "rules-only" },
  "INV-2024-1437":  { invoiceNumber: "INV-2024-1437",  supplierName: "BuildCo Contractors",             invoiceDate: "2026-07-17", dueDate: "2026-08-12", totalGrossAmount: 15800,   status: "Needs Review",     exceptionType: "Field Value Mismatch",             assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1438":  { invoiceNumber: "INV-2024-1438",  supplierName: "Horizon Infrastructure GmbH",     invoiceDate: "2026-07-17", dueDate: "2026-08-12", totalGrossAmount: 9200,    status: "Needs Review",     exceptionType: "Invalid Field Format",             assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1439":  { invoiceNumber: "INV-2024-1439",  supplierName: "Apex Civil Works",                invoiceDate: "2026-07-17", dueDate: "2026-08-12", totalGrossAmount: 7400,    status: "Needs Review",     exceptionType: "Invalid Field Format",             assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1440":  { invoiceNumber: "INV-2024-1440",  supplierName: "Meridian Facilities Corp",        invoiceDate: "2026-07-17", dueDate: "2026-08-12", totalGrossAmount: 5600,    status: "Needs Review",     exceptionType: "Field Value Mismatch",             assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1441":  { invoiceNumber: "INV-2024-1441",  supplierName: "Fastline Freight Solutions",      invoiceDate: "2026-07-17", dueDate: "2026-08-12", totalGrossAmount: 8225,    status: "Needs Review",     exceptionType: "Missing Required Field",           assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1442":  { invoiceNumber: "INV-2024-1442",  supplierName: "Prime Cargo Logistics",           invoiceDate: "2026-07-17", dueDate: "2026-08-12", totalGrossAmount: 6100,    status: "Needs Review",     exceptionType: "Field Value Mismatch",             assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1443":  { invoiceNumber: "INV-2024-1443",  supplierName: "Nordex Shipping Co",              invoiceDate: "2026-07-17", dueDate: "2026-08-12", totalGrossAmount: 4850,    status: "Needs Review",     exceptionType: "Invalid Field Format",             assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1444":  { invoiceNumber: "INV-2024-1444",  supplierName: "TransEurope Carriers GmbH",       invoiceDate: "2026-07-17", dueDate: "2026-08-12", totalGrossAmount: 7300,    status: "Exception",        exceptionType: "Invalid Field Format",             assignee: "Emily Rodriguez",     poNumber: "PO-2026-4412",    currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1445":  { invoiceNumber: "INV-2024-1445",  supplierName: "Clearpath Delivery Services",     invoiceDate: "2026-07-17", dueDate: "2026-08-12", totalGrossAmount: 3750,    status: "Needs Review",     exceptionType: "Field Value Mismatch",             assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1446":  { invoiceNumber: "INV-2024-1446",  supplierName: "Linkbridge Transport Ltd",        invoiceDate: "2026-07-17", dueDate: "2026-08-12", totalGrossAmount: 5120,    status: "Needs Review",     exceptionType: "Field Value Mismatch",             assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1447":  { invoiceNumber: "INV-2024-1447",  supplierName: "Eurotech Manufacturing BV",       invoiceDate: "2026-07-17", dueDate: "2026-08-12", totalGrossAmount: 18400,   status: "Needs Review",     exceptionType: "Missing Required Field",           assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1448":  { invoiceNumber: "INV-2024-1448",  supplierName: "Solaris Energy AG",               invoiceDate: "2026-07-17", dueDate: "2026-08-12", totalGrossAmount: 12600,   status: "Needs Review",     exceptionType: "Field Value Mismatch",             assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1449":  { invoiceNumber: "INV-2024-1449",  supplierName: "Proxima Systems GmbH",            invoiceDate: "2026-07-17", dueDate: "2026-08-12", totalGrossAmount: 9900,    status: "Needs Review",     exceptionType: "Invalid Field Format",             assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1450":  { invoiceNumber: "INV-2024-1450",  supplierName: "Vantage Capital Partners",        invoiceDate: "2026-07-17", dueDate: "2026-08-12", totalGrossAmount: 22100,   status: "Needs Review",     exceptionType: "Invalid Field Format",             assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1451":  { invoiceNumber: "INV-2024-1451",  supplierName: "Cerium Global Trade Inc",         invoiceDate: "2026-07-17", dueDate: "2026-08-12", totalGrossAmount: 14700,   status: "Needs Review",     exceptionType: "Field Value Mismatch",             assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1452":  { invoiceNumber: "INV-2024-1452",  supplierName: "Altius Financial Services",       invoiceDate: "2026-07-17", dueDate: "2026-08-12", totalGrossAmount: 8350,    status: "Needs Review",     exceptionType: "Field Value Mismatch",             assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1453":  { invoiceNumber: "INV-2024-1453",  supplierName: "Horizon Logistics GmbH",          invoiceDate: "2026-07-17", dueDate: "2026-08-14", totalGrossAmount: 18500,   status: "Exception",        exceptionType: "Calculation / Amount Error",       assignee: "Emily Rodriguez",     poNumber: "PO-2026-3341",    currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1454":  { invoiceNumber: "INV-2024-1454",  supplierName: "Crestview Capital Partners",      invoiceDate: "2026-07-17", dueDate: "2026-08-15", totalGrossAmount: 3200,    status: "Needs Review",     exceptionType: "Calculation / Amount Error",       assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1455":  { invoiceNumber: "INV-2024-1455",  supplierName: "Eastbridge Manufacturing",        invoiceDate: "2026-07-17", dueDate: "2026-08-16", totalGrossAmount: 24300,   status: "Needs Review",     exceptionType: "Calculation / Amount Error",       assignee: "Tax Specialist",      poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1456":  { invoiceNumber: "INV-2024-1456",  supplierName: "Pinnacle Distribution AG",        invoiceDate: "2026-07-17", dueDate: "2026-08-17", totalGrossAmount: 15700,   status: "Needs Review",     exceptionType: "Calculation / Amount Error",       assignee: "Tax Specialist",      poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1457":  { invoiceNumber: "INV-2024-1457",  supplierName: "Sunrise Components Ltd.",         invoiceDate: "2026-07-17", dueDate: "2026-08-18", totalGrossAmount: 8900,    status: "Needs Review",     exceptionType: "Calculation / Amount Error",       assignee: "Tax Specialist",      poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1458":  { invoiceNumber: "INV-2024-1458",  supplierName: "Deltara Procurement Services",    invoiceDate: "2026-07-17", dueDate: "2026-08-19", totalGrossAmount: 0,       status: "Needs Review",     exceptionType: "Calculation / Amount Error",       assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1459":  { invoiceNumber: "INV-2024-1459",  supplierName: "Vantage Supply Chain Co.",        invoiceDate: "2026-07-17", dueDate: "2026-08-20", totalGrossAmount: 12400,   status: "Needs Review",     exceptionType: "Line Item Structure Issue",        assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1460":  { invoiceNumber: "INV-2024-1460",  supplierName: "Ferro Industrial GmbH",           invoiceDate: "2026-07-17", dueDate: "2026-08-21", totalGrossAmount: 5800,    status: "Needs Review",     exceptionType: "Line Item Structure Issue",        assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1461":  { invoiceNumber: "INV-2024-1461",  supplierName: "Kestrel Freight Solutions",       invoiceDate: "2026-07-17", dueDate: "2026-08-22", totalGrossAmount: 9200,    status: "Needs Review",     exceptionType: "Line Item Structure Issue",        assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1462":  { invoiceNumber: "INV-2024-1462",  supplierName: "Monarch Wholesale Ltd.",          invoiceDate: "2026-07-17", dueDate: "2026-08-23", totalGrossAmount: 6300,    status: "Needs Review",     exceptionType: "Line Item Structure Issue",        assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1465":  { invoiceNumber: "INV-2024-1465",  supplierName: "Bergmann Industrial GmbH",        invoiceDate: "2026-07-17", dueDate: "2026-08-26", totalGrossAmount: 41200,   status: "Needs Review",     exceptionType: "Calculation / Amount Error",       assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1467":  { invoiceNumber: "INV-2024-1467",  supplierName: "Narva Trade LLC",                 invoiceDate: "2026-07-18", dueDate: "2026-08-28", totalGrossAmount: 31400,   status: "Needs Review",     exceptionType: "Supplier Issue",                   assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1468":  { invoiceNumber: "INV-2024-1468",  supplierName: "Pinnacle Sourcing Co.",           invoiceDate: "2026-07-20", dueDate: "2026-08-29", totalGrossAmount: 18900,   status: "Needs Review",     exceptionType: "Supplier Issue",                   assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1469":  { invoiceNumber: "INV-2024-1469",  supplierName: "Orion Global Trade",              invoiceDate: "2026-07-17", dueDate: "2026-08-30", totalGrossAmount: 44200,   status: "Needs Review",     exceptionType: "Supplier Issue",                   assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1470":  { invoiceNumber: "INV-2024-1470",  supplierName: "Eastfield Imports Ltd.",          invoiceDate: "2026-07-21", dueDate: "2026-08-31", totalGrossAmount: 9700,    status: "Needs Review",     exceptionType: "Supplier Issue",                   assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1471":  { invoiceNumber: "INV-2024-1471",  supplierName: "Summit Industrial Parts",         invoiceDate: "2026-07-21", dueDate: "2026-09-01", totalGrossAmount: 13600,   status: "Needs Review",     exceptionType: "Supplier Issue",                   assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1472":  { invoiceNumber: "INV-2024-1472",  supplierName: "Vega Components SRL",             invoiceDate: "2026-07-19", dueDate: "2026-09-02", totalGrossAmount: 27500,   status: "Needs Review",     exceptionType: "Document Context Mismatch",        assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1473":  { invoiceNumber: "INV-2024-1473",  supplierName: "Helios Procurement BV",           invoiceDate: "2026-07-22", dueDate: "2026-09-03", totalGrossAmount: 8400,    status: "Needs Review",     exceptionType: "Document Context Mismatch",        assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1474":  { invoiceNumber: "INV-2024-1474",  supplierName: "Redwood Logistics GmbH",          invoiceDate: "2026-07-20", dueDate: "2026-09-04", totalGrossAmount: 19300,   status: "Needs Review",     exceptionType: "Document Context Mismatch",        assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1475":  { invoiceNumber: "INV-2024-1475",  supplierName: "Crestwood Tech Services",         invoiceDate: "2026-07-21", dueDate: "2026-09-05", totalGrossAmount: 15800,   status: "Needs Review",     exceptionType: "Document Context Mismatch",        assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1476":  { invoiceNumber: "INV-2024-1476",  supplierName: "Deltaform Industries",            invoiceDate: "2026-07-19", dueDate: "2026-09-06", totalGrossAmount: 22100,   status: "Needs Review",     exceptionType: "Document Context Mismatch",        assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1477":  { invoiceNumber: "INV-2024-1477",  supplierName: "Ashford Paper Supplies",          invoiceDate: "2026-07-22", dueDate: "2026-09-07", totalGrossAmount: 4600,    status: "Needs Review",     exceptionType: "Document Context Mismatch",        assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1478":  { invoiceNumber: "INV-2024-1478",  supplierName: "Irongate Procurement Ltd.",       invoiceDate: "2026-07-21", dueDate: "2026-09-08", totalGrossAmount: 11200,   status: "Needs Review",     exceptionType: "Document Context Mismatch",        assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1479":  { invoiceNumber: "INV-2024-1479",  supplierName: "Clearfield Office Solutions",     invoiceDate: "2026-07-22", dueDate: "2026-09-09", totalGrossAmount: 3200,    status: "Needs Review",     exceptionType: "Missing Required Field",           assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1480":  { invoiceNumber: "INV-2024-1480",  supplierName: "Northgate Facilities Corp.",      invoiceDate: "2026-07-22", dueDate: "2026-09-10", totalGrossAmount: 5900,    status: "Exception",        exceptionType: "Document Context Mismatch",        assignee: "Emily Rodriguez",     poNumber: "PO-2026-7801",    currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1481":  { invoiceNumber: "INV-2024-1481",  supplierName: "Solaris Renewables GmbH",         invoiceDate: "2026-07-21", dueDate: "2026-09-11", totalGrossAmount: 7800,    status: "Needs Review",     exceptionType: "Document Context Mismatch",        assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1482":  { invoiceNumber: "INV-2024-1482",  supplierName: "Cascade Freight Solutions",       invoiceDate: "2026-07-19", dueDate: "2026-09-12", totalGrossAmount: 16400,   status: "Needs Review",     exceptionType: "Document Context Mismatch",        assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1483":  { invoiceNumber: "INV-2024-1483",  supplierName: "Braxton Office Interiors",        invoiceDate: "2026-07-21", dueDate: "2026-09-13", totalGrossAmount: 9100,    status: "Needs Review",     exceptionType: "Document Context Mismatch",        assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1484":  { invoiceNumber: "INV-2024-1484",  supplierName: "Meridian Facility Services",      invoiceDate: "2026-07-22", dueDate: "2026-09-14", totalGrossAmount: 6300,    status: "Needs Review",     exceptionType: "Document Context Mismatch",        assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1485":  { invoiceNumber: "INV-2024-1485",  supplierName: "Tundra Equipment GmbH",           invoiceDate: "2026-07-21", dueDate: "2026-09-15", totalGrossAmount: 34700,   status: "Needs Review",     exceptionType: "Document Context Mismatch",        assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1486":  { invoiceNumber: "INV-2024-1486",  supplierName: "Arbor Wholesale Ltd.",            invoiceDate: "2026-07-19", dueDate: "2026-09-16", totalGrossAmount: 21900,   status: "Needs Review",     exceptionType: "Document Context Mismatch",        assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1487":  { invoiceNumber: "INV-2024-1487",  supplierName: "Polaris Contracting SRL",         invoiceDate: "2026-07-22", dueDate: "2026-09-17", totalGrossAmount: 12500,   status: "Needs Review",     exceptionType: "Document Context Mismatch",        assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1488":  { invoiceNumber: "INV-2024-1488",  supplierName: "Stoneway Materials Inc.",         invoiceDate: "2026-07-22", dueDate: "2026-09-18", totalGrossAmount: 8800,    status: "Needs Review",     exceptionType: "Document Context Mismatch",        assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1489":  { invoiceNumber: "INV-2024-1489",  supplierName: "Brockton Capital Partners",       invoiceDate: "2026-07-21", dueDate: "2026-09-19", totalGrossAmount: 34200,   status: "Needs Review",     exceptionType: "Supplier Issue",                   assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1490":  { invoiceNumber: "INV-2024-1490",  supplierName: "Fenix Global Ventures",           invoiceDate: "2026-07-20", dueDate: "2026-09-20", totalGrossAmount: 18750,   status: "Needs Review",     exceptionType: "Supplier Issue",                   assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1491":  { invoiceNumber: "INV-2024-1491",  supplierName: "Orion GmbH Holdings",             invoiceDate: "2026-07-22", dueDate: "2026-09-21", totalGrossAmount: 9400,    status: "Needs Review",     exceptionType: "Supplier Issue",                   assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1492":  { invoiceNumber: "INV-2024-1492",  supplierName: "Castleton Procurement",           invoiceDate: "2026-07-21", dueDate: "2026-09-22", totalGrossAmount: 7650,    status: "Needs Review",     exceptionType: "Supplier Issue",                   assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1493":  { invoiceNumber: "INV-2024-1493",  supplierName: "Meridian Outsourcing NV",         invoiceDate: "2026-07-19", dueDate: "2026-09-23", totalGrossAmount: 52100,   status: "Needs Review",     exceptionType: "Supplier Issue",                   assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1494":  { invoiceNumber: "INV-2024-1494",  supplierName: "Redfield Industrial Co.",         invoiceDate: "2026-07-22", dueDate: "2026-09-24", totalGrossAmount: 14300,   status: "Needs Review",     exceptionType: "Supplier Issue",                   assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1495":  { invoiceNumber: "INV-2024-1495",  supplierName: "Hartwell Office Supplies GmbH",   invoiceDate: "2026-07-21", dueDate: "2026-09-25", totalGrossAmount: 6850,    status: "Needs Review",     exceptionType: "Missing Header PO Reference",      assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1496":  { invoiceNumber: "INV-2024-1496",  supplierName: "Crestline Distribution Ltd.",     invoiceDate: "2026-07-20", dueDate: "2026-09-26", totalGrossAmount: 22400,   status: "Needs Review",     exceptionType: "Closed / Invalid PO",              assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1497":  { invoiceNumber: "INV-2024-1497",  supplierName: "Novara Trade Partners",           invoiceDate: "2026-07-21", dueDate: "2026-09-27", totalGrossAmount: 18600,   status: "Needs Review",     exceptionType: "Supplier Issue",                   assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1498":  { invoiceNumber: "INV-2024-1498",  supplierName: "Valmont Contracting AG",          invoiceDate: "2026-07-22", dueDate: "2026-09-28", totalGrossAmount: 7300,    status: "Needs Review",     exceptionType: "Supplier Issue",                   assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1499":  { invoiceNumber: "INV-2024-1499",  supplierName: "Thornfield Logistics Ltd.",       invoiceDate: "2026-07-20", dueDate: "2026-09-29", totalGrossAmount: 5100,    status: "Needs Review",     exceptionType: "Supplier Issue",                   assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1500":  { invoiceNumber: "INV-2024-1500",  supplierName: "Aquila Procurement BV",           invoiceDate: "2026-07-22", dueDate: "2026-09-30", totalGrossAmount: 9900,    status: "Needs Review",     exceptionType: "Supplier Issue",                   assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1501":  { invoiceNumber: "INV-2024-1501",  supplierName: "Unknown Supplier",                invoiceDate: "2026-07-19", dueDate: "2026-10-01", totalGrossAmount: 31500,   status: "Needs Review",     exceptionType: "Supplier Not Found",               assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1502":  { invoiceNumber: "INV-2024-1502",  supplierName: "Eastwick Chemical Corp.",         invoiceDate: "2026-07-18", dueDate: "2026-10-02", totalGrossAmount: 44800,   status: "Needs Review",     exceptionType: "Supplier Blocked",                 assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1503":  { invoiceNumber: "INV-2024-1503",  supplierName: "Clearview Office Solutions",      invoiceDate: "2026-07-21", dueDate: "2026-10-03", totalGrossAmount: 6200,    status: "Needs Review",     exceptionType: "Supplier Issue",                   assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1504":  { invoiceNumber: "INV-2024-1504",  supplierName: "Forrest Industrial GmbH",         invoiceDate: "2026-07-22", dueDate: "2026-10-04", totalGrossAmount: 27400,   status: "Needs Review",     exceptionType: "Supplier Issue",                   assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1505":  { invoiceNumber: "INV-2024-1505",  supplierName: "Meridian Industrial Parts",       invoiceDate: "2026-07-21", dueDate: "2026-10-05", totalGrossAmount: 14900,   status: "Needs Review",     exceptionType: "UOM Mismatch",                     assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1506":  { invoiceNumber: "INV-2024-1506",  supplierName: "Arcturus Trading Ltd.",           invoiceDate: "2026-07-20", dueDate: "2026-10-06", totalGrossAmount: 19200,   status: "Needs Review",     exceptionType: "Currency Mismatch",                assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1507":  { invoiceNumber: "INV-2024-1507",  supplierName: "Acme Corp.",                      invoiceDate: "2026-07-21", dueDate: "2026-08-12", totalGrossAmount: 8750,    status: "Needs Review",     exceptionType: "Multiple Conditions",              assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1508":  { invoiceNumber: "INV-2024-1508",  supplierName: "Sunrise Manufacturing Ltd.",      invoiceDate: "2026-07-22", dueDate: "2026-08-15", totalGrossAmount: 14300,   status: "Needs Review",     exceptionType: "Multiple Conditions",              assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1509":  { invoiceNumber: "INV-2024-1509",  supplierName: "Holloway Trading Co.",            invoiceDate: "2026-07-20", dueDate: "2026-08-18", totalGrossAmount: 3920,    status: "Needs Review",     exceptionType: "Multiple Conditions",              assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1510":  { invoiceNumber: "INV-2024-1510",  supplierName: "Redstone Supplies BV",            invoiceDate: "2026-07-19", dueDate: "2026-08-10", totalGrossAmount: 22100,   status: "Needs Review",     exceptionType: "Multiple Conditions",              assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1511":  { invoiceNumber: "INV-2024-1511",  supplierName: "Crestview Logistics AG",          invoiceDate: "2026-07-22", dueDate: "2026-08-20", totalGrossAmount: 6480,    status: "Needs Review",     exceptionType: "Multiple Conditions",              assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1240":  { invoiceNumber: "INV-2024-1240",  supplierName: "Office Supplies Co.",             invoiceDate: "2026-01-25", dueDate: "2026-01-29", totalGrossAmount: 4850,    status: "Exception",        exceptionType: "Missing Header PO Reference",      assignee: "Mohan Sivakumar",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1241":  { invoiceNumber: "INV-2024-1241",  supplierName: "Tech Solutions Inc.",             invoiceDate: "2026-01-22", dueDate: "2026-01-28", totalGrossAmount: 12400,   status: "Exception",        exceptionType: "Price Variance",                   assignee: "Sarah Johnson",       poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1242":  { invoiceNumber: "INV-2024-1242",  supplierName: "Cloud Services",                  invoiceDate: "2026-01-26", dueDate: "2026-02-05", totalGrossAmount: 8200,    status: "Needs Review",     exceptionType: "Duplicate Detected",               assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1243":  { invoiceNumber: "INV-2024-1243",  supplierName: "Marketing Agency",                invoiceDate: "2026-01-24", dueDate: "2026-01-30", totalGrossAmount: 5200,    status: "Exception",        exceptionType: "Missing Cost Center",              assignee: "Mike Chen",           poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1244":  { invoiceNumber: "INV-2024-1244",  supplierName: "Consulting Partners",             invoiceDate: "2026-01-20", dueDate: "2026-01-25", totalGrossAmount: 15600,   status: "Exception",        exceptionType: "Quantity Variance",                assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1245":  { invoiceNumber: "INV-2024-1245",  supplierName: "Industrial Equipment",            invoiceDate: "2026-01-23", dueDate: "2026-01-27", totalGrossAmount: 24500,   status: "Exception",        exceptionType: "Period Closed",                    assignee: "Lisa Park",           poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1246":  { invoiceNumber: "INV-2024-1246",  supplierName: "Logistics Partners",              invoiceDate: "2026-01-26", dueDate: "2026-02-10", totalGrossAmount: 3750,    status: "Exception",        exceptionType: "Missing Header PO Reference",      assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1247":  { invoiceNumber: "INV-2024-1247",  supplierName: "Software Vendors Inc.",           invoiceDate: "2026-01-21", dueDate: "2026-01-26", totalGrossAmount: 1299,    status: "Exception",        exceptionType: "Suspected Duplicate",              assignee: "David Lee",           poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1248":  { invoiceNumber: "INV-2024-1248",  supplierName: "Global Supplies Ltd.",            invoiceDate: "2026-01-24", dueDate: "2026-01-30", totalGrossAmount: 8750,    status: "Exception",        exceptionType: "Quantity Variance",                assignee: "Emma Wilson",         poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1249":  { invoiceNumber: "INV-2024-1249",  supplierName: "Multi-Product Distributors",      invoiceDate: "2026-01-25", dueDate: "2026-02-03", totalGrossAmount: 15750,   status: "Exception",        exceptionType: "Missing GL Account",               assignee: "Mike Chen",           poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1250":  { invoiceNumber: "INV-2024-1250",  supplierName: "Cloud Services",                  invoiceDate: "2026-01-26", dueDate: "2026-02-10", totalGrossAmount: 8200,    status: "Needs Review",     exceptionType: "Duplicate Detected",               assignee: "Sarah Johnson",       poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1251":  { invoiceNumber: "INV-2024-1251",  supplierName: "Future Tech Corp.",               invoiceDate: "2026-01-26", dueDate: "2026-03-15", totalGrossAmount: 5400,    status: "Needs Review",     exceptionType: "Date Out of Range",                assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1300":  { invoiceNumber: "INV-2024-1300",  supplierName: "Global Pharma Ltd.",              invoiceDate: "2026-01-26", dueDate: "2026-02-05", totalGrossAmount: 45200,   status: "Exception",        exceptionType: "Compliance Hold",                  assignee: "Michael Torres",      poNumber: "PO-2026-0198",    currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1301":  { invoiceNumber: "INV-2024-1301",  supplierName: "Meridian Legal Services",         invoiceDate: "2026-01-26", dueDate: "2026-02-06", totalGrossAmount: 12800,   status: "On Hold",          exceptionType: "Legal Hold",                       assignee: "Legal Team",          poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1302":  { invoiceNumber: "INV-2024-1302",  supplierName: "Apex Industrial Supply",          invoiceDate: "2026-01-26", dueDate: "2026-02-07", totalGrossAmount: 18650,   status: "Exception",        exceptionType: "AP Processing Hold",               assignee: "Michael Torres",      poNumber: "PO-2026-0204",    currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1303":  { invoiceNumber: "INV-2024-1303",  supplierName: "Prime Components GmbH",           invoiceDate: "2026-01-26", dueDate: "2026-02-08", totalGrossAmount: 32400,   status: "On Hold",          exceptionType: "Supplier Investigation",           assignee: "MDM Specialist",      poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1304":  { invoiceNumber: "INV-2024-1304",  supplierName: "Northwind Traders",               invoiceDate: "2026-01-26", dueDate: "2026-02-09", totalGrossAmount: 21900,   status: "On Hold",          exceptionType: "Disputed",                         assignee: "Buyer",               poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1305":  { invoiceNumber: "INV-2024-1305",  supplierName: "Office Supplies Co.",             invoiceDate: "2026-01-26", dueDate: "2026-02-10", totalGrossAmount: 7420,    status: "On Hold",          exceptionType: "Variance Hold",                    assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1306":  { invoiceNumber: "INV-2024-1306",  supplierName: "Global Supplies Ltd.",            invoiceDate: "2026-01-26", dueDate: "2026-02-11", totalGrossAmount: 15300,   status: "On Hold",          exceptionType: "Quality Hold",                     assignee: "Buyer",               poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1307":  { invoiceNumber: "INV-2024-1307",  supplierName: "Delta Services",                  invoiceDate: "2026-01-26", dueDate: "2026-02-12", totalGrossAmount: 9650,    status: "On Hold",          exceptionType: "Internal Inquiry",                 assignee: "Michael Torres",      poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1400":  { invoiceNumber: "INV-2024-1400",  supplierName: "Blocked Supplier Inc.",           invoiceDate: "2026-01-26", dueDate: "2026-02-05", totalGrossAmount: 11250,   status: "Exception",        exceptionType: "Supplier Blocked",                 assignee: "Sarah Chen",          poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1401":  { invoiceNumber: "INV-2024-1401",  supplierName: "Unknown Supplier",                invoiceDate: "2026-01-26", dueDate: "2026-02-05", totalGrossAmount: 6780,    status: "Exception",        exceptionType: "Supplier Not Found",               assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1402":  { invoiceNumber: "INV-2024-1402",  supplierName: "Secure Parts Ltd.",               invoiceDate: "2026-01-26", dueDate: "2026-02-06", totalGrossAmount: 27600,   status: "Needs Review",     exceptionType: "Supplier Bank Details Changed",    assignee: "MDM Specialist",      poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1403":  { invoiceNumber: "INV-2024-1403",  supplierName: "Cloud Services",                  invoiceDate: "2026-01-26", dueDate: "2026-02-06", totalGrossAmount: 8200,    status: "Exception",        exceptionType: "Suspected Duplicate",              assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1404":  { invoiceNumber: "INV-2024-1404",  supplierName: "Closed PO Vendor",                invoiceDate: "2026-01-26", dueDate: "2026-02-07", totalGrossAmount: 13480,   status: "Needs Review",     exceptionType: "Closed / Invalid PO",              assignee: "Buyer",               poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1405":  { invoiceNumber: "INV-2024-1405",  supplierName: "Missing PO Supplies",             invoiceDate: "2026-01-26", dueDate: "2026-02-07", totalGrossAmount: 4310,    status: "Exception",        exceptionType: "Missing Header PO Reference",      assignee: "Sarah Chen",          poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1406":  { invoiceNumber: "INV-2024-1406",  supplierName: "Global Supplies Ltd.",            invoiceDate: "2026-01-26", dueDate: "2026-02-08", totalGrossAmount: 19870,   status: "Needs Review",     exceptionType: "Missing Goods Receipt",            assignee: "Buyer",               poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1407":  { invoiceNumber: "INV-2024-1407",  supplierName: "Tech Solutions Inc.",             invoiceDate: "2026-01-26", dueDate: "2026-02-08", totalGrossAmount: 5940,    status: "Needs Review",     exceptionType: "Inactive GL Account",              assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1408":  { invoiceNumber: "INV-2024-1408",  supplierName: "Euro Components",                 invoiceDate: "2026-01-26", dueDate: "2026-02-09", totalGrossAmount: 16200,   status: "Exception",        exceptionType: "Currency Mismatch",                assignee: "Emily Rodriguez",     poNumber: "PO-2026-0219",    currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1409":  { invoiceNumber: "INV-2024-1409",  supplierName: "Office Supplies Co.",             invoiceDate: "2026-01-26", dueDate: "2026-02-09", totalGrossAmount: 3870,    status: "Needs Review",     exceptionType: "Calculation / Amount Error",       assignee: "Tax Specialist",      poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1410":  { invoiceNumber: "INV-2024-1410",  supplierName: "Meridian Office Systems",         invoiceDate: "2026-01-26", dueDate: "2026-02-10", totalGrossAmount: 7250,    status: "Needs Review",     exceptionType: "Missing Required Field",           assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1411":  { invoiceNumber: "INV-2024-1411",  supplierName: "Alpha Manufacturing",             invoiceDate: "2026-01-26", dueDate: "2026-02-10", totalGrossAmount: 12600,   status: "Needs Review",     exceptionType: "Invalid Field Format",             assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1412":  { invoiceNumber: "INV-2024-1412",  supplierName: "Beta Components",                 invoiceDate: "2026-01-26", dueDate: "2026-02-11", totalGrossAmount: 8940,    status: "Needs Review",     exceptionType: "Field Value Mismatch",             assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1413":  { invoiceNumber: "INV-2024-1413",  supplierName: "Similar Supplier Ltd.",           invoiceDate: "2026-01-26", dueDate: "2026-02-11", totalGrossAmount: 22150,   status: "Needs Review",     exceptionType: "Supplier Identification Issue",    assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1414":  { invoiceNumber: "INV-2024-1414",  supplierName: "Cross Entity Vendor",             invoiceDate: "2026-01-26", dueDate: "2026-02-12", totalGrossAmount: 14780,   status: "Needs Review",     exceptionType: "Document Context Mismatch",        assignee: "Emily Rodriguez",     poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1415":  { invoiceNumber: "INV-2024-1415",  supplierName: "Late Billing Co.",                invoiceDate: "2026-01-26", dueDate: "2026-02-12", totalGrossAmount: 6420,    status: "Needs Review",     exceptionType: "Date Out of Range",                assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1416":  { invoiceNumber: "INV-2024-1416",  supplierName: "Multi Line Vendor",               invoiceDate: "2026-01-26", dueDate: "2026-02-13", totalGrossAmount: 31900,   status: "Needs Review",     exceptionType: "Line Item Structure Issue",        assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1417":  { invoiceNumber: "INV-2024-1417",  supplierName: "Unit Mismatch Vendor",            invoiceDate: "2026-01-26", dueDate: "2026-02-13", totalGrossAmount: 10340,   status: "Needs Review",     exceptionType: "UOM Mismatch",                     assignee: "Buyer",               poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1418":  { invoiceNumber: "INV-2024-1418",  supplierName: "Terms Vendor",                    invoiceDate: "2026-01-26", dueDate: "2026-02-14", totalGrossAmount: 9120,    status: "Needs Review",     exceptionType: "Payment Terms Issue",              assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-1419":  { invoiceNumber: "INV-2024-1419",  supplierName: "General Review Vendor",           invoiceDate: "2026-01-26", dueDate: "2026-02-14", totalGrossAmount: 5210,    status: "Needs Review",     exceptionType: "Data Quality Review",              assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-8001":  { invoiceNumber: "INV-2024-8001",  supplierName: "Apex Manufacturing Ltd.",         invoiceDate: "2026-07-16", dueDate: "2026-07-30", totalGrossAmount: 12450,   status: "Exception",        exceptionType: "Date Out of Range",                assignee: "Mohan Sivakumar",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-8002":  { invoiceNumber: "INV-2024-8002",  supplierName: "Brightline Solutions",            invoiceDate: "2026-07-18", dueDate: "2026-08-20", totalGrossAmount: 5800,    status: "Exception",        exceptionType: "Date Out of Range",                assignee: "Sarah Johnson",       poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-8003":  { invoiceNumber: "INV-2024-8003",  supplierName: "Nordic Freight AS",               invoiceDate: "2026-07-10", dueDate: "2026-07-25", totalGrossAmount: 3320,    status: "Exception",        exceptionType: "Date Out of Range",                assignee: "Mike Chen",           poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-8004":  { invoiceNumber: "INV-2024-8004",  supplierName: "Pacific Rim Exports",             invoiceDate: "2026-07-16", dueDate: "2026-07-01", totalGrossAmount: 9100,    status: "Exception",        exceptionType: "Date Out of Range",                assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-8005":  { invoiceNumber: "INV-2024-8005",  supplierName: "Eurotech Supplies GmbH",          invoiceDate: "2026-07-17", dueDate: "2026-04-20", totalGrossAmount: 7650,    status: "Exception",        exceptionType: "Date Out of Range",                assignee: "Emma Wilson",         poNumber: "",                currency: "EUR", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-8006":  { invoiceNumber: "INV-2024-8006",  supplierName: "Summit Global Trading",           invoiceDate: "2026-07-18", dueDate: "2026-09-30", totalGrossAmount: 2200,    status: "Needs Review",     exceptionType: "Date Out of Range",                assignee: "Lisa Park",           poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-8007":  { invoiceNumber: "INV-2024-8007",  supplierName: "Atlas Procurement Co.",           invoiceDate: "2026-07-14", dueDate: "2026-06-15", totalGrossAmount: 15900,   status: "Exception",        exceptionType: "Date Out of Range",                assignee: "Robert Kim",          poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-8008":  { invoiceNumber: "INV-2024-8008",  supplierName: "Meridian Logistics",              invoiceDate: "2026-07-10", dueDate: "2026-07-25", totalGrossAmount: 4475,    status: "Needs Review",     exceptionType: "Date Out of Range",                assignee: "David Lee",           poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-8009":  { invoiceNumber: "INV-2024-8009",  supplierName: "Vanguard Parts Inc.",             invoiceDate: "2026-05-01", dueDate: "2026-08-01", totalGrossAmount: 8320,    status: "Exception",        exceptionType: "Date Out of Range",                assignee: "Mohan Sivakumar",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-8010":  { invoiceNumber: "INV-2024-8010",  supplierName: "Crestwood Consulting",            invoiceDate: "2026-08-01", dueDate: "2026-08-05", totalGrossAmount: 6600,    status: "Exception",        exceptionType: "Date Out of Range",                assignee: "Emily Rodriguez",     poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-8011":  { invoiceNumber: "INV-2024-8011",  supplierName: "Harborview Services",             invoiceDate: "2026-06-10", dueDate: "2026-07-20", totalGrossAmount: 11800,   status: "Exception",        exceptionType: "Date Out of Range",                assignee: "Sarah Johnson",       poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
  "INV-2024-8012":  { invoiceNumber: "INV-2024-8012",  supplierName: "Redwood Timber Corp.",            invoiceDate: "2026-07-10", dueDate: "2026-06-30", totalGrossAmount: 3950,    status: "Needs Review",     exceptionType: "Date Out of Range",                assignee: "Mike Chen",           poNumber: "",                currency: "USD", invoiceType: "Standard Invoice",     processingMode: "ai-assisted" },
};

function getInvoiceMock(invoiceId: string) {
  if (invoiceId === "INV-2024-0891") {
    return {
      processingMode: "rules-only" as const,
      invoice: {
        source: "EDI",
        invoiceType: "Standard Invoice",
        invoiceNumber: "INV-2024-0891",
        supplierName: "Office Supplies Co.",
        supplierId: "SUP-20451",
        invoiceDate: "2024-03-15",
        receivedDate: "2024-03-15",
        postingDate: "2024-03-15",
        dueDate: "2024-04-14",
        currency: "USD",
        totalNetAmount: 4400.00,
        taxAmount: 450.00,
        totalGrossAmount: 4850.00,
        poNumber: "PO-2024-1234",
        contractReference: "CTR-0089",
        paymentTerms: "Net 30",
        currentAssignee: "Sarah Chen",
        status: "Exception",
        exceptionType: "Price Variance",
        isExpress: false,
        priority: "normal" as const,
        processingMode: "rules-only" as const,
      },
      lineItems: [
        { id: "1", lineNumber: 10, lineType: "Item" as const, isPOLine: true, description: "Copy Paper A4 - Box 500 sheets", quantity: 20, uom: "BOX", unitPrice: 45.00, lineAmount: 900.00, glAccount: "6100-Office Supplies", costCenter: "CC-2000 Finance", projectWbs: "", poNumber: "PO-2024-1234", poLineRef: 10, grnReference: "GRN-2024-1100", taxCode: "VAT-US", taxRate: 10, taxAmount: 90.00 },
        { id: "2", lineNumber: 20, lineType: "Item" as const, isPOLine: true, description: "Stapler - Heavy Duty", quantity: 15, uom: "EA", unitPrice: 28.00, lineAmount: 420.00, glAccount: "6100-Office Supplies", costCenter: "CC-2000 Finance", projectWbs: "", poNumber: "PO-2024-1234", poLineRef: 20, grnReference: "GRN-2024-1100", taxCode: "VAT-US", taxRate: 10, taxAmount: 42.00 },
        { id: "3", lineNumber: 30, lineType: "Item" as const, isPOLine: true, description: "Whiteboard Markers - Pack of 12", quantity: 50, uom: "PACK", unitPrice: 62.00, lineAmount: 3100.00, glAccount: "6100-Office Supplies", costCenter: "CC-2000 Finance", projectWbs: "", poNumber: "PO-2024-1234", poLineRef: 30, grnReference: "GRN-2024-1100", taxCode: "VAT-US", taxRate: 10, taxAmount: 310.00, variance: { amount: 600, percent: 24.00 }, approvalStatus: "pending" as const, approver: "Sarah Chen" },
      ],
      auditTrail: [
        { timestamp: "2024-03-15 09:12:00", event: "Document Received via EDI", user: "System", icon: Mail, color: "text-blue-600" },
        { timestamp: "2024-03-15 09:12:05", event: "Phase 1: Data Quality Rules", user: "Business Rules Engine", icon: FileCheck, color: "text-slate-600" },
        { timestamp: "2024-03-15 09:12:06", event: "Phase 2: Matching Rules", user: "Business Rules Engine", icon: Target, color: "text-slate-600" },
        { timestamp: "2024-03-15 09:12:07", event: "Phase 3: Coding & Allocation Rules", user: "Business Rules Engine", icon: Calculator, color: "text-slate-600" },
        { timestamp: "2024-03-15 09:12:08", event: "Phase 4: Variance & Controls — Exception Raised", user: "Business Rules Engine", icon: AlertTriangle, color: "text-amber-600" },
        { timestamp: "2024-03-15 09:12:09", event: "Phase 5: Auto-Approval — Not Eligible", user: "Business Rules Engine", icon: Shield, color: "text-slate-600" },
        { timestamp: "2024-03-15 09:12:10", event: "Phase 6: Approval Routing — Chain Initiated", user: "Business Rules Engine", icon: Users, color: "text-blue-600" },
      ],
    };
  }

  if (invoiceId === "INV-2024-0894") {
    return {
      processingMode: "ai-agents" as const,
      invoice: {
        source: "Portal",
        invoiceType: "Standard Invoice",
        invoiceNumber: "INV-2024-0894",
        supplierName: "Cloud Services Ltd.",
        supplierId: "SUP-30122",
        invoiceDate: "2024-03-18",
        receivedDate: "2024-03-18",
        postingDate: "2024-03-18",
        dueDate: "2024-04-17",
        currency: "USD",
        totalNetAmount: 1180.00,
        taxAmount: 119.00,
        totalGrossAmount: 1299.00,
        poNumber: "PO-2024-1201",
        contractReference: "CTR-0112",
        paymentTerms: "Net 30",
        currentAssignee: "James Wilson",
        status: "Approved",
        isExpress: false,
        priority: "normal" as const,
        processingMode: "ai-agents" as const,
      },
      lineItems: [
        { id: "1", lineNumber: 10, lineType: "Service" as const, isPOLine: true, description: "Cloud Infrastructure - Monthly Subscription", quantity: 1, uom: "MON", unitPrice: 980.00, lineAmount: 980.00, glAccount: "5500-Cloud Services", costCenter: "CC-1000 IT Dept", projectWbs: "PRJ-CloudMigration", poNumber: "PO-2024-1201", poLineRef: 10, grnReference: "", taxCode: "VAT-US", taxRate: 10, taxAmount: 98.00 },
        { id: "2", lineNumber: 20, lineType: "Service" as const, isPOLine: true, description: "Support & Maintenance - Monthly", quantity: 1, uom: "MON", unitPrice: 200.00, lineAmount: 200.00, glAccount: "5500-Cloud Services", costCenter: "CC-1000 IT Dept", projectWbs: "", poNumber: "PO-2024-1201", poLineRef: 20, grnReference: "", taxCode: "VAT-US", taxRate: 10, taxAmount: 20.00 },
      ],
      auditTrail: [
        { timestamp: "2024-03-18 10:05:00", event: "Document Received via Supplier Portal", user: "System", icon: Mail, color: "text-blue-600" },
        {
          timestamp: "2024-03-18 10:05:01", event: "Document Intelligence - OCR", user: "AI Agent", icon: Bot, color: "text-purple-600",
          agentActions: [{
            agentName: "Document Intelligence Agent", agentType: "extraction" as const, action: "Extract invoice data from supplier portal submission",
            timestamp: "2024-03-18 10:05:01", duration: "1.1s", status: "completed" as const,
            thoughtProcess: [
              { phase: "perceive" as const, thought: "Received structured invoice via supplier portal API", details: "Portal submission ID: PORT-8821, Format: JSON" },
              { phase: "analyze" as const, thought: "Validated all mandatory fields present and well-formed", details: "18 fields extracted · All above 99% confidence" },
              { phase: "decide" as const, thought: "No manual extraction needed — portal data is pre-structured", details: "Proceeding directly to enrichment" },
              { phase: "act" as const, thought: "Created invoice record and triggered pipeline autonomously" },
            ],
            decision: "Data extracted autonomously — no human review required",
            decisionReasoning: "Portal submission pre-validates data. Agent confidence 99% — above autonomous action threshold of 95%.",
            confidence: 99, confidenceThreshold: 95,
            dataPointsExamined: [
              { label: "Document Number", value: "INV-2024-0894", source: "Portal" },
              { label: "Supplier", value: "Cloud Services Ltd.", source: "Portal" },
              { label: "Amount", value: "$1,299.00", source: "Portal" },
              { label: "PO Reference", value: "PO-2024-1201", source: "Portal" },
            ],
            rulesApplied: [
              { ruleId: "EXT-001", ruleName: "Mandatory Field Validation", result: "pass" as const },
              { ruleId: "EXT-002", ruleName: "Amount Consistency Check", result: "pass" as const },
            ],
            humanInterventionRequired: false,
          }],
        },
        {
          timestamp: "2024-03-18 10:05:03", event: "3-Way Match Validation", user: "Matching Agent", icon: Target, color: "text-cyan-600",
          agentActions: [{
            agentName: "Matching Specialist Agent", agentType: "matching" as const, action: "Perform 2-way match against PO (service invoice — no GRN required)",
            timestamp: "2024-03-18 10:05:03", duration: "0.9s", status: "completed" as const,
            thoughtProcess: [
              { phase: "perceive" as const, thought: "Retrieved PO-2024-1201 — service contract, 2 lines", details: "PO Total: $1,180.00 (excl. tax). Contract CTR-0112 active." },
              { phase: "analyze" as const, thought: "Determined match type: 2-way (service invoice, no GRN expected)", details: "Agent reasoning: category=Cloud Services, no physical delivery" },
              { phase: "analyze" as const, thought: "Compared invoice lines to PO lines", details: "Line 10: $980 vs $980 (Match). Line 20: $200 vs $200 (Match)" },
              { phase: "decide" as const, thought: "Perfect 2-way match — no exceptions", details: "100% price match and quantity match on both lines" },
              { phase: "act" as const, thought: "Cleared for autonomous coding and approval evaluation" },
            ],
            decision: "Perfect match — proceeding autonomously",
            decisionReasoning: "All PO lines matched at 100%. Service invoice with active contract. Agent confidence 99% — autonomous action taken.",
            confidence: 99, confidenceThreshold: 95,
            dataPointsExamined: [
              { label: "Match Type", value: "2-Way (Service)", source: "Agent Inference" },
              { label: "PO Number", value: "PO-2024-1201", source: "Alevate AP" },
              { label: "Price Match", value: "100% (2/2 lines)", source: "Calculated" },
              { label: "Contract Status", value: "CTR-0112 Active", source: "Alevate AP" },
            ],
            rulesApplied: [
              { ruleId: "MAT-001", ruleName: "Price Tolerance Check (±5%)", result: "pass" as const },
              { ruleId: "MAT-002", ruleName: "Contract Existence Check", result: "pass" as const },
            ],
            humanInterventionRequired: false,
          }],
        },
        {
          timestamp: "2024-03-18 10:05:05", event: "GL Coding & Allocation", user: "Coding Agent", icon: Calculator, color: "text-violet-600",
          agentActions: [{
            agentName: "GL Auto-Coder Agent", agentType: "coding" as const, action: "Assign GL accounts from contract and historical patterns",
            timestamp: "2024-03-18 10:05:05", duration: "0.7s", status: "completed" as const,
            thoughtProcess: [
              { phase: "perceive" as const, thought: "Inherited GL coding from PO and active contract CTR-0112", details: "5500-Cloud Services confirmed for both lines" },
              { phase: "reason" as const, thought: "Line 10 project WBS matched from 23 historical documents from this supplier", details: "PRJ-CloudMigration assigned with 98% historical frequency" },
              { phase: "decide" as const, thought: "All lines coded with high confidence — autonomous posting approved", details: "" },
              { phase: "act" as const, thought: "Coding finalised. GL entries created." },
              { phase: "learn" as const, thought: "Pattern reinforced in agent training set", details: "COD-PAT-1142 updated" },
            ],
            decision: "All lines coded autonomously from contract + historical patterns",
            decisionReasoning: "Contract inheritance and historical accuracy 98% — above autonomous threshold.",
            confidence: 98, confidenceThreshold: 95,
            dataPointsExamined: [
              { label: "Contract GL", value: "5500-Cloud Services", source: "CTR-0112" },
              { label: "Historical Patterns", value: "23 documents", source: "Your Intelligence" },
            ],
            rulesApplied: [
              { ruleId: "COD-001", ruleName: "Contract GL Inheritance", result: "pass" as const },
              { ruleId: "COD-002", ruleName: "Historical Pattern Match", result: "pass" as const },
            ],
            humanInterventionRequired: false,
          }],
        },
        {
          timestamp: "2024-03-18 10:05:06", event: "Auto-Approval — Approved Autonomously", user: "Approval Agent", icon: CheckCircle, color: "text-green-600",
          agentActions: [{
            agentName: "Auto-Approval Agent", agentType: "approval" as const, action: "Evaluate and execute autonomous approval",
            timestamp: "2024-03-18 10:05:06", duration: "0.4s", status: "completed" as const,
            thoughtProcess: [
              { phase: "perceive" as const, thought: "Invoice amount $1,299 vs Tier 1 Supplier auto-approve limit $2,000", details: "Cloud Services Ltd: Tier 1, Trust Score 99/100" },
              { phase: "analyze" as const, thought: "No exceptions raised by any upstream agent", details: "All pipeline stages passed autonomously" },
              { phase: "reason" as const, thought: "All auto-approval criteria met — agent confidence 99% exceeds 95% threshold", details: "Amount \u2713 · Exception-free \u2713 · Tier 1 Supplier \u2713 · Confidence \u2713" },
              { phase: "decide" as const, thought: "Approved autonomously — no human review required", details: "AI Agents mode: agent acts without human confirmation when all criteria met" },
              { phase: "act" as const, thought: "Approval recorded. ERP posting triggered. Supplier notification sent." },
            ],
            decision: "Autonomously approved — posted to ERP",
            decisionReasoning: "All four auto-approval gates passed. Agent confidence 99% exceeds autonomous threshold of 95%. No human intervention needed.",
            confidence: 99, confidenceThreshold: 95,
            dataPointsExamined: [
              { label: "Invoice Amount", value: "$1,299.00", source: "Invoice" },
              { label: "Auto-Approve Limit", value: "$2,000 (Tier 1)", source: "Policy" },
              { label: "Exception Status", value: "None", source: "Pipeline" },
              { label: "Supplier Trust Score", value: "99/100", source: "Supplier Master" },
            ],
            rulesApplied: [
              { ruleId: "AUT-001", ruleName: "Amount Threshold Check", result: "pass" as const },
              { ruleId: "AUT-002", ruleName: "Exception-Free Check", result: "pass" as const },
              { ruleId: "AUT-003", ruleName: "Supplier Trust Score", result: "pass" as const },
              { ruleId: "AUT-004", ruleName: "Agent Confidence Threshold", result: "pass" as const },
            ],
            humanInterventionRequired: false,
          }],
        },
        { timestamp: "2024-03-18 10:05:09", event: "Posted to ERP — SAP", user: "System", icon: Building2, color: "text-green-600" },
      ],
    };
  }

  if (invoiceId === "INV-2024-0892") {
    return {
      processingMode: "ai-assisted" as const,
      invoice: {
        source: "Email",
        invoiceType: "Standard Invoice",
        invoiceNumber: "INV-2024-0892",
        supplierName: "Tech Solutions Inc.",
        supplierId: "SUP-11087",
        invoiceDate: "2024-03-16",
        receivedDate: "2024-03-16",
        postingDate: "2024-03-16",
        dueDate: "2024-03-20",
        currency: "USD",
        totalNetAmount: 11200.00,
        taxAmount: 1200.00,
        totalGrossAmount: 12400.00,
        poNumber: "PO-2024-1189",
        contractReference: "",
        paymentTerms: "Net 15",
        currentAssignee: "Michael Torres",
        status: "Exception",
        exceptionType: "Price Variance",
        isExpress: false,
        priority: "urgent" as const,
        processingMode: "ai-assisted" as const,
      },
      lineItems: [
        { id: "1", lineNumber: 10, lineType: "Item" as const, isPOLine: true, description: "Enterprise Server Rack - 2U", quantity: 2, uom: "EA", unitPrice: 3200.00, lineAmount: 6400.00, glAccount: "5100-IT Equipment", costCenter: "CC-1000 IT Dept", projectWbs: "PRJ-DataCenter", poNumber: "PO-2024-1189", poLineRef: 10, grnReference: "GRN-2024-0955", taxCode: "VAT-US", taxRate: 10, taxAmount: 640.00 },
        { id: "2", lineNumber: 20, lineType: "Item" as const, isPOLine: true, description: "Network Switch - 48 Port", quantity: 4, uom: "EA", unitPrice: 1200.00, lineAmount: 4800.00, glAccount: "5100-IT Equipment", costCenter: "CC-1000 IT Dept", projectWbs: "", poNumber: "PO-2024-1189", poLineRef: 20, grnReference: "GRN-2024-0955", taxCode: "VAT-US", taxRate: 10, taxAmount: 480.00, variance: { amount: 800, percent: 20.00 }, approvalStatus: "pending" as const, approver: "Michael Torres" },
      ],
      auditTrail: [
        { timestamp: "2024-03-16 08:30:00", event: "Document Received via Email", user: "System", icon: Mail, color: "text-blue-600" },
        {
          timestamp: "2024-03-16 08:30:02", event: "Document Intelligence - OCR", user: "AI Agent", icon: Bot, color: "text-purple-600",
          agentActions: [{
            agentName: "Document Intelligence Agent", agentType: "extraction" as const, action: "Extract invoice data from PDF",
            timestamp: "2024-03-16 08:30:02", duration: "2.1s", status: "completed" as const,
            thoughtProcess: [
              { phase: "perceive" as const, thought: "Received PDF via email pipeline", details: "File: tech_solutions_inv_0892.pdf (0.9MB)" },
              { phase: "analyze" as const, thought: "Applied OCR — standard invoice template detected", details: "Template confidence: 91%, OCR accuracy: 98.4%" },
              { phase: "decide" as const, thought: "All critical fields extracted above confidence threshold", details: "" },
              { phase: "act" as const, thought: "Invoice record created. Awaiting human confirmation before downstream actions." },
            ],
            decision: "Extracted — awaiting human confirmation to proceed",
            decisionReasoning: "AI Assisted mode: agent extracted data but all downstream actions require human review before execution.",
            confidence: 96, confidenceThreshold: 85,
            dataPointsExamined: [
              { label: "Document Number", value: "INV-2024-0892", source: "Header" },
              { label: "Total Amount", value: "$12,400.00", source: "Footer" },
              { label: "Line Items", value: "2 items detected", source: "Table" },
            ],
            rulesApplied: [
              { ruleId: "EXT-001", ruleName: "Mandatory Field Validation", result: "pass" as const },
              { ruleId: "EXT-002", ruleName: "Amount Consistency Check", result: "pass" as const },
            ],
            humanInterventionRequired: false,
          }],
        },
        {
          timestamp: "2024-03-16 08:30:05", event: "3-Way Match Validation", user: "Matching Agent", icon: Target, color: "text-cyan-600",
          agentActions: [{
            agentName: "Matching Specialist Agent", agentType: "matching" as const, action: "Perform 3-way match against PO and GRN",
            timestamp: "2024-03-16 08:30:05", duration: "1.6s", status: "completed" as const,
            thoughtProcess: [
              { phase: "perceive" as const, thought: "Retrieved PO-2024-1189 and GRN-2024-0955", details: "PO Total: $10,400 (2 lines). GRN: Complete." },
              { phase: "analyze" as const, thought: "Line 10: $3,200/EA vs PO $3,200/EA — Match", details: "" },
              { phase: "analyze" as const, thought: "Line 20: $1,200/EA vs PO $1,000/EA — VARIANCE +20%", details: "Variance: +$200/EA \u00d7 4 = +$800 total" },
              { phase: "reason" as const, thought: "Variance exceeds 5% tolerance threshold", details: "Policy AP-VAR-001 requires manager approval for variances above tolerance" },
              { phase: "decide" as const, thought: "Flagging Price Variance exception. Generating AI recommendation for approver.", details: "" },
              { phase: "act" as const, thought: "Exception created with AI recommendation attached. Awaiting human decision." },
            ],
            decision: "Price Variance exception — AI recommendation generated for human approver",
            decisionReasoning: "Line 20 price variance +20% exceeds 5% tolerance. AI Assisted mode: agent recommends action but human must confirm.",
            confidence: 91, confidenceThreshold: 90,
            dataPointsExamined: [
              { label: "PO Number", value: "PO-2024-1189", source: "Alevate AP" },
              { label: "GRN Reference", value: "GRN-2024-0955", source: "Alevate AP" },
              { label: "Price Match", value: "50% (1/2 lines)", source: "Calculated" },
              { label: "Variance Amount", value: "+$800.00", source: "Calculated" },
            ],
            rulesApplied: [
              { ruleId: "MAT-001", ruleName: "Price Tolerance Check (\u00b15%)", result: "fail" as const },
              { ruleId: "MAT-002", ruleName: "GRN Existence Validation", result: "pass" as const },
            ],
            humanInterventionRequired: false,
          }],
        },
        {
          timestamp: "2024-03-16 08:30:08", event: "Exception Resolution — Human Decision Required", user: "Exception Agent", icon: AlertTriangle, color: "text-amber-600",
          agentActions: [{
            agentName: "Exception Resolution Agent", agentType: "validation" as const, action: "Analyze exception and generate recommendation for human approver",
            timestamp: "2024-03-16 08:30:08", duration: "1.3s", status: "human_required" as const,
            thoughtProcess: [
              { phase: "perceive" as const, thought: "Received Price Variance flag — +20%, $800 total impact", details: "Severity: Medium-High · Invoice overdue in 4 days" },
              { phase: "perceive" as const, thought: "Loaded Tech Solutions pricing history", details: "312 documents · 8 price variances in 12 months" },
              { phase: "analyze" as const, thought: "Historical variance pattern: 6/8 approved, 2/8 rejected (rejected = data entry errors)", details: "Approval rate for genuine price increases: 100% (6/6)" },
              { phase: "analyze" as const, thought: "No active pricing agreement in system", details: "Last agreement expired 2023-12-31. No renewal found." },
              { phase: "reason" as const, thought: "Pattern suggests legitimate price increase — but no contract to confirm", details: "AI Assisted mode: recommendation generated but human must decide" },
              { phase: "decide" as const, thought: "Cannot auto-resolve in AI Assisted mode — all exception resolutions require human confirmation", details: "" },
              { phase: "act" as const, thought: "Recommendation prepared for human approver: Approve if supplier provides updated price list" },
            ],
            decision: "Human decision required — AI recommendation attached",
            decisionReasoning: "AI Assisted mode: agent never resolves exceptions autonomously. Recommendation: Approve with supplier price list confirmation, and update contract.",
            confidence: 88, confidenceThreshold: 95,
            dataPointsExamined: [
              { label: "Exception Type", value: "Price Variance +20%", source: "Matching Agent" },
              { label: "Historical Approvals", value: "6/8 (75%)", source: "Your Intelligence" },
              { label: "Supplier Trust Score", value: "87/100", source: "Supplier Master" },
              { label: "Contract Status", value: "Expired 2023-12-31", source: "Alevate AP" },
            ],
            rulesApplied: [
              { ruleId: "EXC-001", ruleName: "Exception Classification", result: "pass" as const },
              { ruleId: "EXC-002", ruleName: "Auto-Resolution Eligibility", result: "fail" as const },
              { ruleId: "EXC-003", ruleName: "Historical Pattern Match", result: "pass" as const },
            ],
            humanInterventionRequired: true,
            humanInterventionReason: "AI Assisted mode requires human confirmation for all exception resolutions. Additionally: no active pricing agreement to validate the variance.",
          }],
        },
        {
          timestamp: "2024-03-16 08:35:00", event: "Approval Workflow Initiated", user: "Routing Agent", icon: Users, color: "text-blue-600",
          agentActions: [{
            agentName: "Workflow Routing Agent", agentType: "routing" as const, action: "Determine approval chain — human confirmation required before routing",
            timestamp: "2024-03-16 08:35:00", duration: "0.8s", status: "human_required" as const,
            thoughtProcess: [
              { phase: "perceive" as const, thought: "Invoice $12,400 \u2192 DoA Level 3 ($5,000\u2013$25,000)", details: "" },
              { phase: "analyze" as const, thought: "Exception-based routing: Price Variance requires AP Manager + Finance Director", details: "" },
              { phase: "reason" as const, thought: "Routing chain ready — awaiting human confirmation to send notifications", details: "AI Assisted mode: routing plan prepared but not executed until confirmed" },
              { phase: "decide" as const, thought: "Proposed chain: AP Manager (Michael Torres) \u2192 Finance Director", details: "" },
            ],
            decision: "Routing plan prepared — awaiting human confirmation",
            decisionReasoning: "AI Assisted mode: agent prepares the routing plan but will not send approval requests until a human reviews and confirms.",
            confidence: 95, confidenceThreshold: 90,
            dataPointsExamined: [
              { label: "Invoice Amount", value: "$12,400.00", source: "Invoice" },
              { label: "DoA Level", value: "L3: $5k-$25k", source: "Policy Matrix" },
              { label: "Exception Type", value: "Price Variance", source: "Exception Agent" },
            ],
            rulesApplied: [
              { ruleId: "RTE-001", ruleName: "DoA Level Determination", result: "pass" as const },
              { ruleId: "RTE-002", ruleName: "Exception-Based Routing", result: "pass" as const },
            ],
            humanInterventionRequired: true,
            humanInterventionReason: "AI Assisted mode: human must confirm routing chain before approval notifications are sent.",
          }],
        },
      ],
    };
  }

  if (invoiceId === "INV-789") {
    return {
      processingMode: "rules-only" as const,
      invoice: {
        source: "Portal",
        invoiceType: "Standard Invoice",
        invoiceNumber: "INV-789",
        supplierName: "Acme Supplies",
        supplierId: "SUP-50314",
        invoiceDate: "2026-06-10",
        receivedDate: "2026-06-10",
        postingDate: "2026-06-10",
        dueDate: "2026-06-24",
        currency: "USD",
        totalNetAmount: 25863.64,
        taxAmount: 2586.36,
        totalGrossAmount: 28450.00,
        poNumber: "PO-2026-0042",
        contractReference: "CTR-2026-018",
        paymentTerms: "Net 30",
        currentAssignee: "Emily Rodriguez",
        status: "Needs Review" as const,
        exceptionType: "Multiple Exceptions" as any,
        isExpress: false,
        priority: "high" as const,
        processingMode: "rules-only" as const,
      },
      lineItems: [
        { id: "1", lineNumber: 10, lineType: "Item" as const, isPOLine: true, description: "Industrial equipment - batch A", quantity: 5, uom: "EA", unitPrice: 3500.00, lineAmount: 17500.00, glAccount: "5200-Plant & Equipment", costCenter: "CC-7000 Production", projectWbs: "", poNumber: "PO-2026-0042", poLineRef: 10, grnReference: "", taxCode: "VAT-US", taxRate: 10, taxAmount: 1750.00 },
        { id: "2", lineNumber: 20, lineType: "Service" as const, isPOLine: true, description: "Installation service", quantity: 1, uom: "SVC", unitPrice: 5863.64, lineAmount: 5863.64, glAccount: "5200-Plant & Equipment", costCenter: "", projectWbs: "", poNumber: "PO-2026-0042", poLineRef: 20, grnReference: "", taxCode: "VAT-US", taxRate: 10, taxAmount: 586.36, approvalStatus: "pending" as const },
        { id: "3", lineNumber: 30, lineType: "Item" as const, isPOLine: false, description: "Extended warranty - 2yr", quantity: 1, uom: "EA", unitPrice: 2500.00, lineAmount: 2500.00, glAccount: "", costCenter: "", projectWbs: "", poNumber: "", poLineRef: 0, grnReference: "", taxCode: "VAT-US", taxRate: 10, taxAmount: 250.00 },
      ],
      auditTrail: [
        { timestamp: "2026-06-10 14:22:00", event: "Document Received via Portal", user: "System", icon: Mail, color: "text-blue-600" },
        { timestamp: "2026-06-10 14:22:05", event: "Phase 1: Data Quality Rules", user: "Business Rules Engine", icon: FileCheck, color: "text-slate-600" },
        { timestamp: "2026-06-10 14:22:06", event: "Phase 2: Matching Rules — GR Missing", user: "Business Rules Engine", icon: AlertTriangle, color: "text-amber-600" },
        { timestamp: "2026-06-10 14:22:07", event: "Phase 3: Coding — Missing Cost Center on Line 20", user: "Business Rules Engine", icon: AlertTriangle, color: "text-amber-600" },
        { timestamp: "2026-06-10 14:22:08", event: "Phase 4: Variance & Controls — Qty & Tax Exceptions", user: "Business Rules Engine", icon: AlertTriangle, color: "text-amber-600" },
        { timestamp: "2026-06-10 14:22:09", event: "Case Owner Assigned — Emily Rodriguez (AP Specialist)", user: "Business Rules Engine", icon: User, color: "text-blue-600" },
        { timestamp: "2026-06-10 14:22:10", event: "Task Owner: Buyer (John Marsh) — Missing GR + Quantity Variance", user: "System", icon: Users, color: "text-blue-600" },
        { timestamp: "2026-06-10 14:22:11", event: "Task Owner: AP Clerk (Robert Kim) — Missing Cost Center", user: "System", icon: Users, color: "text-blue-600" },
        { timestamp: "2026-06-10 14:22:12", event: "Task Owner: Tax Specialist (Lisa Park) — Tax Variance", user: "System", icon: Users, color: "text-blue-600" },
      ],
    };
  }

  if (invoiceId === "INV-2024-1453") {
    return {
      processingMode: "rules-only" as const,
      auditTrail: [
        { timestamp: "2026-07-17 09:10:00", event: "Document Received via Email", user: "System", icon: Mail, color: "text-blue-600" },
        { timestamp: "2026-07-17 09:10:05", event: "Phase 1: Data Quality Rules — Passed", user: "Business Rules Engine", icon: FileCheck, color: "text-slate-600" },
        { timestamp: "2026-07-17 09:10:06", event: "Phase 4: Variance & Controls — Amount Validation Exception Raised", user: "Business Rules Engine", icon: AlertTriangle, color: "text-amber-600" },
        { timestamp: "2026-07-17 09:10:07", event: "Exception Assigned — AP Specialist (Emily Rodriguez)", user: "System", icon: Users, color: "text-blue-600" },
        { timestamp: "2026-07-24 10:30:00", event: "Exception resolved — Business Rule \"Total amount validation\" exception \"Calculation / Amount Error\" was resolved by Emily Rodriguez. Action: Correct value. Document Header Amount changed from 28,450.00 to 25,863.64. Document sent for reprocessing.", user: "Emily Rodriguez", icon: CheckCircle, color: "text-green-600" },
      ],
    };
  }

  if (invoiceId === "INV-2024-1420") {
    return {
      processingMode: "rules-only" as const,
      auditTrail: [
        { timestamp: "2026-07-10 11:22:00", event: "Document Received via Email", user: "System", icon: Mail, color: "text-blue-600" },
        { timestamp: "2026-07-10 11:22:04", event: "Phase 1: Data Quality Rules — Passed", user: "Business Rules Engine", icon: FileCheck, color: "text-slate-600" },
        { timestamp: "2026-07-10 11:22:05", event: "Phase 2: Matching Rules — Field Value Exception Raised", user: "Business Rules Engine", icon: AlertTriangle, color: "text-amber-600" },
        { timestamp: "2026-07-10 11:22:06", event: "Exception Assigned — AP Specialist", user: "System", icon: Users, color: "text-blue-600" },
        { timestamp: "2026-07-24 11:15:00", event: "Exception resolved — Business Rule \"PO reference validation\" exception \"Field Value Mismatch\" was resolved by Emily Rodriguez. Action: Keep Current Value. PO Number kept as 4500001234.", user: "Emily Rodriguez", icon: CheckCircle, color: "text-green-600" },
      ],
    };
  }

  if (invoiceId === "INV-2024-1405") {
    return {
      processingMode: "rules-only" as const,
      auditTrail: [
        { timestamp: "2026-01-26 08:40:00", event: "Document Received via Email", user: "System", icon: Mail, color: "text-blue-600" },
        { timestamp: "2026-01-26 08:40:05", event: "Phase 1: Data Quality Rules — PO Reference Check Exception Raised", user: "Business Rules Engine", icon: AlertTriangle, color: "text-amber-600" },
        { timestamp: "2026-01-26 08:40:06", event: "Exception Assigned — Buyer", user: "System", icon: Users, color: "text-blue-600" },
        { timestamp: "2026-07-24 09:45:00", event: "Document converted to Non-PO — Business Rule \"Missing PO reference check\" exception \"Missing Header PO Reference\" was resolved by Emily Rodriguez. Action: Mark as Non-PO. PO Number was removed from the document header and line items. Document Type changed from PO Invoice to Non-PO Invoice. Document sent for reprocessing.", user: "Emily Rodriguez", icon: CheckCircle, color: "text-green-600" },
      ],
    };
  }

  if (invoiceId === "INV-2024-1401") {
    return {
      processingMode: "rules-only" as const,
      auditTrail: [
        { timestamp: "2026-01-26 08:50:00", event: "Document Received via Email", user: "System", icon: Mail, color: "text-blue-600" },
        { timestamp: "2026-01-26 08:50:05", event: "Phase 1: Data Quality Rules — Supplier Identification Exception Raised", user: "Business Rules Engine", icon: AlertTriangle, color: "text-amber-600" },
        { timestamp: "2026-01-26 08:50:06", event: "Exception Assigned — AP Specialist", user: "System", icon: Users, color: "text-blue-600" },
        { timestamp: "2026-07-24 10:00:00", event: "Supplier updated — Business Rule \"Supplier identification check\" exception \"Supplier Not Found\" was resolved by Emily Rodriguez. Action: Correct value. Supplier changed from \"Unknown Supplier\" to \"Acme Supplies\" and the document was sent for reprocessing.", user: "Emily Rodriguez", icon: CheckCircle, color: "text-green-600" },
      ],
    };
  }

  if (invoiceId === "INV-2024-1444") {
    return {
      processingMode: "rules-only" as const,
      auditTrail: [
        { timestamp: "2026-07-19 09:00:00", event: "Document Received via Email", user: "System", icon: Mail, color: "text-blue-600" },
        { timestamp: "2026-07-19 09:00:05", event: "Phase 1: Data Quality Rules — Field Format Exception Raised", user: "Business Rules Engine", icon: AlertTriangle, color: "text-amber-600" },
        { timestamp: "2026-07-19 09:00:06", event: "Exception Assigned — AP Specialist", user: "System", icon: Users, color: "text-blue-600" },
        { timestamp: "2026-07-24 14:20:00", event: "Line values updated — Business Rule \"Delivery note format check\" exception \"Invalid Field Format\" was resolved by Emily Rodriguez. Action: Correct value. Delivery Note was updated on 2 line items: line 10 changed from DN-ABC to DN-100001, line 20 changed from DN-XYZ to DN-100002. Document sent for reprocessing.", user: "Emily Rodriguez", icon: CheckCircle, color: "text-green-600" },
      ],
    };
  }

  if (invoiceId === "INV-2024-1300") {
    return {
      processingMode: "rules-only" as const,
      auditTrail: [
        { timestamp: "2026-01-26 07:30:00", event: "Document Received via Email", user: "System", icon: Mail, color: "text-blue-600" },
        { timestamp: "2026-01-26 07:30:05", event: "Phase 1: Compliance Screening — Compliance Hold Placed", user: "Business Rules Engine", icon: AlertTriangle, color: "text-amber-600" },
        { timestamp: "2026-01-26 07:30:06", event: "Document placed On Hold — Compliance Team Assigned", user: "System", icon: Users, color: "text-blue-600" },
        { timestamp: "2026-07-24 09:00:00", event: "Hold released — Exception \"Compliance Hold\" was manually released by Emily Rodriguez. Comment: Compliance review completed and cleared. Document sent for reprocessing.", user: "Emily Rodriguez", icon: Shield, color: "text-green-600" },
      ],
    };
  }

  if (invoiceId === "INV-2024-1302") {
    return {
      processingMode: "rules-only" as const,
      auditTrail: [
        { timestamp: "2026-01-26 07:45:00", event: "Document Received via Email", user: "System", icon: Mail, color: "text-blue-600" },
        { timestamp: "2026-01-26 07:45:05", event: "Phase 1: Compliance Screening — Legal Hold and Sanctions Hold Placed", user: "Business Rules Engine", icon: AlertTriangle, color: "text-amber-600" },
        { timestamp: "2026-01-26 07:45:06", event: "Document placed On Hold — Compliance Team Assigned (2 blocking exceptions)", user: "System", icon: Users, color: "text-blue-600" },
        { timestamp: "2026-07-24 09:15:00", event: "Hold released — Exception \"Legal Hold\" was manually released by Emily Rodriguez. Comment: Legal review completed. Document remains On Hold because another blocking exception is still open.", user: "Emily Rodriguez", icon: Shield, color: "text-amber-600" },
      ],
    };
  }

  if (invoiceId === "INV-2024-1247") {
    return {
      processingMode: "rules-only" as const,
      auditTrail: [
        { timestamp: "2026-01-21 13:00:00", event: "Document Received via Email", user: "System", icon: Mail, color: "text-blue-600" },
        { timestamp: "2026-01-21 13:00:05", event: "Phase 1: Data Quality Rules — Date Out of Range Exception Raised", user: "Business Rules Engine", icon: AlertTriangle, color: "text-amber-600" },
        { timestamp: "2026-01-21 13:00:06", event: "Phase 2: Matching Rules — Suspected Duplicate Exception Raised", user: "Business Rules Engine", icon: AlertTriangle, color: "text-amber-600" },
        { timestamp: "2026-01-21 13:00:07", event: "Exception Assigned — AP Specialist (David Lee)", user: "System", icon: Users, color: "text-blue-600" },
        { timestamp: "2026-07-24 11:30:00", event: "Duplicate confirmed — Exception \"Suspected Duplicate\" was resolved by Emily Rodriguez. Action: Confirm Duplicate. Document marked as duplicate of INV-2024-1200 and cancelled.", user: "Emily Rodriguez", icon: Copy, color: "text-red-600" },
      ],
    };
  }

  if (invoiceId === "INV-2024-1403") {
    return {
      processingMode: "rules-only" as const,
      auditTrail: [
        { timestamp: "2026-01-26 09:10:00", event: "Document Received via Supplier Portal", user: "System", icon: Mail, color: "text-blue-600" },
        { timestamp: "2026-01-26 09:10:05", event: "Phase 2: Matching Rules — Suspected Duplicate Exception Raised", user: "Business Rules Engine", icon: AlertTriangle, color: "text-amber-600" },
        { timestamp: "2026-01-26 09:10:06", event: "Exception Assigned — AP Specialist", user: "System", icon: Users, color: "text-blue-600" },
        { timestamp: "2026-07-24 10:45:00", event: "Document marked as unique — Exception \"Suspected Duplicate\" was resolved by Emily Rodriguez. Action: Mark as Unique. Document was marked as unique and sent for reprocessing.", user: "Emily Rodriguez", icon: CheckCircle, color: "text-green-600" },
      ],
    };
  }

  if (invoiceId === "INV-2024-1400") {
    return {
      processingMode: "rules-only" as const,
      auditTrail: [
        { timestamp: "2026-01-26 08:30:00", event: "Document Received via Email", user: "System", icon: Mail, color: "text-blue-600" },
        { timestamp: "2026-01-26 08:30:05", event: "Phase 1: Supplier Screening — Supplier Blocked Exception Raised", user: "Business Rules Engine", icon: AlertTriangle, color: "text-amber-600" },
        { timestamp: "2026-01-26 08:30:06", event: "Exception Assigned — MDM Specialist", user: "System", icon: Users, color: "text-blue-600" },
        { timestamp: "2026-07-24 09:30:00", event: "Exception reassigned — Exception \"Supplier Blocked\" was reassigned by Emily Rodriguez. Action: Request MDM Review. Owner changed from AP Specialist group to MDM Specialist group.", user: "Emily Rodriguez", icon: Users, color: "text-blue-600" },
      ],
    };
  }

  if (invoiceId === "INV-2024-1480") {
    return {
      processingMode: "rules-only" as const,
      auditTrail: [
        { timestamp: "2026-07-22 10:00:00", event: "Document Received via Email", user: "System", icon: Mail, color: "text-blue-600" },
        { timestamp: "2026-07-22 10:00:05", event: "Phase 1: Data Quality Rules — Source Validation Exception Raised", user: "Business Rules Engine", icon: AlertTriangle, color: "text-amber-600" },
        { timestamp: "2026-07-22 10:00:06", event: "Exception Assigned — AP Specialist", user: "System", icon: Users, color: "text-blue-600" },
        { timestamp: "2026-07-24 13:00:00", event: "Source updated — Business Rule \"Source validation\" exception \"Document Context Mismatch\" was resolved by Emily Rodriguez. Action: Correct value. Source changed from Email to Supplier Portal. Document sent for reprocessing.", user: "Emily Rodriguez", icon: CheckCircle, color: "text-green-600" },
      ],
    };
  }

  if (invoiceId === "INV-2024-1408") {
    return {
      processingMode: "rules-only" as const,
      auditTrail: [
        { timestamp: "2026-01-26 09:30:00", event: "Document Received via Email", user: "System", icon: Mail, color: "text-blue-600" },
        { timestamp: "2026-01-26 09:30:05", event: "Phase 1: Data Quality Rules — Currency Mismatch Exception Raised", user: "Business Rules Engine", icon: AlertTriangle, color: "text-amber-600" },
        { timestamp: "2026-01-26 09:30:06", event: "Exception Assigned — AP Specialist", user: "System", icon: Users, color: "text-blue-600" },
        { timestamp: "2026-07-24 14:00:00", event: "Currency updated — Business Rule \"Currency validation\" exception \"Currency Mismatch\" was resolved by Emily Rodriguez. Action: Correct value. Currency changed from USD to EUR. Document sent for reprocessing.", user: "Emily Rodriguez", icon: CheckCircle, color: "text-green-600" },
      ],
    };
  }

  const base = INVOICE_BASE_DATA[invoiceId];
  if (base) {
    const net = Math.round(base.totalGrossAmount / 1.1 * 100) / 100;
    const tax = Math.round((base.totalGrossAmount - net) * 100) / 100;
    return {
      processingMode: base.processingMode,
      invoice: {
        source: "Email",
        invoiceType: base.invoiceType,
        invoiceNumber: base.invoiceNumber,
        supplierName: base.supplierName,
        supplierId: "",
        invoiceDate: base.invoiceDate,
        receivedDate: base.invoiceDate,
        postingDate: base.invoiceDate,
        dueDate: base.dueDate,
        currency: base.currency,
        totalNetAmount: net,
        taxAmount: tax,
        totalGrossAmount: base.totalGrossAmount,
        poNumber: base.poNumber,
        contractReference: "",
        paymentTerms: "Net 30",
        currentAssignee: base.assignee,
        status: base.status,
        exceptionType: base.exceptionType,
        isExpress: false,
        priority: "normal" as const,
        processingMode: base.processingMode,
      },
    };
  }

  return null;
}

export default function InvoiceDetail() {
  const [, params] = useRoute("/invoices/:id");
  const [, navigate] = useLocation();
  const search = useSearch();
  const _searchParams = new URLSearchParams(search);
  const initialTab = _searchParams.get("tab") ?? "summary";
  const initialAuditViewMode = (_searchParams.get("auditMode") ?? "journey") as "journey" | "full" | "timeline";
  const invoiceId = params?.id || "INV-2024-0042";
  const mockOverride = getInvoiceMock(invoiceId);
  const { currentRole, currentUser } = useRoleImpersonation();
  const [showDocumentViewer, setShowDocumentViewer] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoomLevel, setZoomLevel] = useState(100);
  const totalPages = 2;
  const [newComment, setNewComment] = useState("");
  const [isInternalComment, setIsInternalComment] = useState(true);
  const [expandedAgentActions, setExpandedAgentActions] = useState<string[]>([]);
  const [lineSubTab, setLineSubTab] = useState<"invoice-lines" | "match-code">("invoice-lines");
  const [codingSourceLineFilter, setCodingSourceLineFilter] = useState<number | null>(null);
  const [showAddApproverDialog, setShowAddApproverDialog] = useState(false);
  const [selectedInsertPosition, setSelectedInsertPosition] = useState<number>(0);
  const [showAISidebar, setShowAISidebar] = useState(true);
  const [showAIDrawer, setShowAIDrawer] = useState(false);
  const [activeTab, setActiveTab] = useState(initialTab);

  const exceptionFocusTimersRef = useRef<{ timers: ReturnType<typeof setTimeout>[]; el: HTMLElement | null; classes: string[] }>({ timers: [], el: null, classes: [] });

  const clearExceptionFocus = useCallback(() => {
    const state = exceptionFocusTimersRef.current;
    state.timers.forEach(clearTimeout);
    state.timers = [];
    if (state.el) state.el.classList.remove(...state.classes);
    state.el = null;
    state.classes = [];
  }, []);

  const handleDocumentExceptionFocus = useCallback((ex: { exceptionType: string; supportingConditionText?: string }) => {
    clearExceptionFocus();
    const state = exceptionFocusTimersRef.current;

    const highlight = (el: HTMLElement, classes: string[], durationMs: number) => {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add(...classes);
      state.el = el;
      state.classes = classes;
      state.timers.push(setTimeout(() => {
        el.classList.remove(...classes);
        if (state.el === el) { state.el = null; state.classes = []; }
      }, durationMs));
    };

    // Poll for the target element (bounded) so we don't race the tab render.
    const pollFor = (find: () => HTMLElement | null, onFound: (el: HTMLElement) => void, attempts = 10, intervalMs = 100) => {
      const tick = (remaining: number) => {
        const el = find();
        if (el) { onFound(el); return; }
        if (remaining <= 0) return;
        state.timers.push(setTimeout(() => tick(remaining - 1), intervalMs));
      };
      state.timers.push(setTimeout(() => tick(attempts), 0));
    };

    const target = resolveExceptionFieldTarget(ex.supportingConditionText);
    if (target) {
      setActiveTab(target.tab);
      pollFor(
        () => {
          const el = document.querySelector(`[data-field-key="${CSS.escape(target.fieldKey)}"]`) as HTMLElement | null;
          if (el) return el;
          const fallbackSelector = EXCEPTION_TAB_FALLBACK_SELECTORS[target.tab];
          return fallbackSelector ? (document.querySelector(fallbackSelector) as HTMLElement | null) : null;
        },
        (el) => {
          highlight(el, ["exception-field-highlight"], 2500);
          const focusable = el.matches("input, select, textarea")
            ? el
            : el.querySelector<HTMLElement>("input, select, textarea");
          if (focusable) {
            try { focusable.focus({ preventScroll: true }); } catch { /* focus not safe, skip */ }
          }
        },
      );
      return;
    }
    setActiveTab("summary");
    pollFor(
      () => document.querySelector(`[data-exception-row="${CSS.escape(ex.exceptionType)}"]`) as HTMLElement | null,
      (row) => highlight(row, ["bg-amber-100", "dark:bg-amber-900/40"], 2000),
    );
  }, [clearExceptionFocus]);

  useEffect(() => () => { exceptionFocusTimersRef.current.timers.forEach(clearTimeout); }, []);
  const [chatTab, setChatTab] = useState<"internal"|"supplier"|"all">("all");
  const [auditViewMode, setAuditViewMode] = useState<"journey" | "full" | "timeline">(initialAuditViewMode);
  const [auditFilter, setAuditFilter] = useState("");
  const [auditPhaseFilter, setAuditPhaseFilter] = useState("all");
  const [highlightedLineIds, setHighlightedLineIds] = useState<string[] | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const { aiMode } = useSettings();

  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [showRequestInfoModal, setShowRequestInfoModal] = useState(false);
  const [requestInfoDirection, setRequestInfoDirection] = useState<"supplier" | "internal">("supplier");
  const [requestInfoText, setRequestInfoText] = useState("");
  const [showReturnToAPModal, setShowReturnToAPModal] = useState(false);
  const [returnToAPReason, setReturnToAPReason] = useState("");
  const [returnToAPOtherText, setReturnToAPOtherText] = useState("");
  const [returnToAPNotes, setReturnToAPNotes] = useState("");
  const [showDelegateModal, setShowDelegateModal] = useState(false);
  const [delegateTo, setDelegateTo] = useState("");
  const [delegateReason, setDelegateReason] = useState("");
  const [delegateUntil, setDelegateUntil] = useState("");
  const [showAuditPacketModal, setShowAuditPacketModal] = useState(false);
  const [auditPacketFormat, setAuditPacketFormat] = useState<"pdf" | "zip">("pdf");
  const [auditPacketContents, setAuditPacketContents] = useState({
    originalDoc: true, fieldHistory: true, workflowHistory: true, ruleResults: true,
    comments: true, attachments: true, lockHistory: true, exceptionHistory: true,
  });

  // Inline edit header
  const [isEditingHeader, setIsEditingHeader] = useState(false);
  const [editHeaderForm, setEditHeaderForm] = useState<Partial<InvoiceHeader>>({});

  // Inline Add Line (no dialog)
  const [showInlineNewLine, setShowInlineNewLine] = useState(false);
  const defaultNewLine = {
    description: "", lineType: "Item" as LineItem["lineType"], isPOLine: false,
    quantity: 1, uom: "EA", unitPrice: 0, glAccount: "", costCenter: "",
    taxCode: "VAT-US", taxRate: 10, poNumber: "", poLineRef: 0, grnReference: "", projectWbs: "",
  };
  const [newLineForm, setNewLineForm] = useState(defaultNewLine);

  // Inline edit states for Line Items, Tax Summary, Other Charges
  const [isEditingLines, setIsEditingLines] = useState(false);
  const [editingLinesMap, setEditingLinesMap] = useState<Record<string, Partial<LineItem>>>({});
  const [isEditingTax, setIsEditingTax] = useState(false);
  const [editingTaxLines, setEditingTaxLines] = useState<TaxLine[]>([]);
  const [isEditingCharges, setIsEditingCharges] = useState(false);
  const [editingChargesMap, setEditingChargesMap] = useState<Record<string, Partial<OtherCharge>>>({});
  const [showInlineNewCharge, setShowInlineNewCharge] = useState(false);
  const defaultNewCharge: Omit<OtherCharge, "id"> = {
    name: "Miscellaneous", description: "", glAccount: "", costCenter: "", amount: 0, taxCode: "",
  };
  const [newChargeForm, setNewChargeForm] = useState<Omit<OtherCharge, "id">>(defaultNewCharge);

  // Other Charges state (was hardcoded)
  const [otherCharges, setOtherCharges] = useState<OtherCharge[]>([
    { id: "oc-1", name: "Shipping", description: "Standard Ground Delivery", glAccount: "6200-Freight", costCenter: "CC-1000-IT", amount: 45.00 },
    { id: "oc-2", name: "Handling", description: "Packaging and handling fees", glAccount: "6210-Handling", costCenter: "CC-1000-IT", amount: 15.00, isProrated: true },
    { id: "oc-3", name: "Miscellaneous", description: "Environmental fee", glAccount: "6300-Misc", costCenter: "", amount: 5.00 },
  ]);

  const [invoiceTaxSummary, setInvoiceTaxSummary] = useState<TaxLine[]>([
    { taxCode: "VAT-US", taxDescription: "US Value Added Tax", taxRate: 10, baseAmount: 2200.00, taxAmount: 220.00, taxJurisdiction: "US-Federal", taxType: "standard" },
    { taxCode: "STATE-TX", taxDescription: "Texas State Tax", taxRate: 1.36, baseAmount: 2200.00, taxAmount: 30.00, taxJurisdiction: "US-TX", taxType: "standard" },
  ]);

  const [lineItems, setLineItems] = useState<LineItem[]>(mockOverride?.lineItems ?? [
    { id: "1", lineNumber: 10, lineType: "Item", isPOLine: true, description: "Dell Laptop - Latitude 5520", quantity: 2, uom: "EA", unitPrice: 400.00, lineAmount: 800.00, glAccount: "5100-IT Equipment", costCenter: "CC-1000 IT Dept", projectWbs: "", poNumber: "PO-2024-1523", poLineRef: 10, grnReference: "GRN-2024-0832", taxCode: "VAT-US", taxRate: 10, taxAmount: 80.00,
      allocations: [
        { id: "1-1", glAccount: "5100-IT Equipment", costCenter: "CC-1000 IT Dept", project: "", percentage: 50, amount: 400.00 },
        { id: "1-2", glAccount: "5100-IT Equipment", costCenter: "CC-2000 Finance", project: "", percentage: 50, amount: 400.00 }
      ]
    },
    { id: "2", lineNumber: 20, lineType: "Item", isPOLine: true, description: "Dell Monitor - 27\" 4K UHD", quantity: 4, uom: "EA", unitPrice: 150.00, lineAmount: 600.00, glAccount: "5100-IT Equipment", costCenter: "CC-1000 IT Dept", projectWbs: "", poNumber: "PO-2024-1523", poLineRef: 20, grnReference: "GRN-2024-0832", taxCode: "VAT-US", taxRate: 10, taxAmount: 60.00 },
    { id: "3", lineNumber: 30, lineType: "Item", isPOLine: true, description: "Wireless Keyboard & Mouse Combo", quantity: 10, uom: "EA", unitPrice: 80.00, lineAmount: 800.00, glAccount: "5100-IT Equipment", costCenter: "CC-1000 IT Dept", projectWbs: "", poNumber: "PO-2024-1523", poLineRef: 30, grnReference: "GRN-2024-0832", taxCode: "VAT-US", taxRate: 10, taxAmount: 80.00, variance: { amount: 250, percent: 45.45 }, approvalStatus: "pending", approver: "David Chen",
      allocations: [
        { id: "3-1", glAccount: "5100-IT Equipment", costCenter: "CC-1000 IT Dept", project: "PRJ-Alpha", percentage: 40, amount: 320.00 },
        { id: "3-2", glAccount: "5100-IT Equipment", costCenter: "CC-2000 Finance", project: "PRJ-Beta", percentage: 35, amount: 280.00 },
        { id: "3-3", glAccount: "5200-Peripherals", costCenter: "CC-3000 Ops", project: "", percentage: 25, amount: 200.00 }
      ]
    },
    { id: "4", lineNumber: 40, lineType: "Service", isPOLine: false, description: "Express Shipping & Handling", quantity: 1, uom: "EA", unitPrice: 0.00, lineAmount: 0.00, glAccount: "6200-Freight", costCenter: "CC-1000 IT Dept", projectWbs: "", poNumber: "", poLineRef: 0, grnReference: "", taxCode: "VAT-US", taxRate: 0, taxAmount: 0.00 },
  ]);

  const { toast } = useToast();
  // Invoices ready for AP Specialist review are not locked by anyone; all others default to
  // the demo "locked by another user" scenario used throughout the prototype.
  const unlockedInvoiceIds = ["INV-2024-0950", "INV-2024-0951", "INV-2024-0952"];
  const [lockState, setLockState] = useState<LockState>(
    unlockedInvoiceIds.includes(invoiceId)
      ? { state: "unlocked" }
      : { state: "locked-by-other", firstName: "David", fullName: "David Chen", minutesAgo: 5 }
  );

  // Request Access flow state
  const [requestAccessCount, setRequestAccessCount] = useState(0);
  const [showDavidDialog, setShowDavidDialog] = useState(false);
  const [showAccessResultDialog, setShowAccessResultDialog] = useState(false);
  const [accessResult, setAccessResult] = useState<"granted" | "denied" | null>(null);
  const accessAutoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const applyAccessDecision = useCallback((decision: "granted" | "denied") => {
    if (accessAutoTimerRef.current) {
      clearTimeout(accessAutoTimerRef.current);
      accessAutoTimerRef.current = null;
    }
    setShowDavidDialog(false);
    setAccessResult(decision);
    setShowAccessResultDialog(true);
    if (decision === "granted") {
      setLockState({ state: "unlocked" });
    }
  }, []);

  const activeUsers: ActiveUser[] = [
    { id: "1", name: "Maria Garcia", initials: "MG", action: "viewing", since: "2 min ago" },
    { id: "2", name: "David Chen", initials: "DC", action: "approving", since: "5 min ago" },
  ];

  const handleReleaseLock = () => {
    setLockState({ state: "unlocked" });
    toast({ title: "Document lock released", description: "Other users can now take action on this document." });
  };

  const handleRequestAccess = () => {
    const nextCount = requestAccessCount + 1;
    setRequestAccessCount(nextCount);
    setShowDavidDialog(true);
    // Auto-simulate: deny on first attempt, grant on second+
    const autoDecision: "granted" | "denied" = nextCount === 1 ? "denied" : "granted";
    accessAutoTimerRef.current = setTimeout(() => {
      applyAccessDecision(autoDecision);
    }, 3000);
  };

  const handleTakeOverLock = () => {
    const prevHolder = lockState.state === "locked-by-other" ? lockState.fullName : "previous holder";
    setLockState({ state: "locked-by-me" });
    toast({ title: "Lock acquired", description: `You have taken over the lock from ${prevHolder}.` });
  };

  // ── Summary Export helpers ─────────────────────────────────────────────────
  const getDueStatus = () => {
    const dueDate = new Date(invoice.dueDate);
    const now = new Date();
    const days = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (days < 0) return "Overdue";
    if (days <= 7) return "Due Soon";
    return "On Track";
  };

  const handleExportSummaryPDF = () => {
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pw = doc.internal.pageSize.getWidth();
    const ph = doc.internal.pageSize.getHeight();
    const ml = 18, mr = 18, mt = 18;
    const cw = pw - ml - mr;
    const accent: [number, number, number] = [220, 30, 100];

    const addPageDecor = () => {
      doc.setFillColor(...accent); doc.rect(0, 0, pw, 7, "F");
      doc.setFillColor(...accent); doc.rect(0, ph - 7, pw, 7, "F");
    };

    const sectionHeading = (text: string, y: number) => {
      doc.setFontSize(10); doc.setFont("helvetica", "bold"); doc.setTextColor(40, 40, 40);
      doc.text(text.toUpperCase(), ml, y);
      doc.setDrawColor(220, 220, 220); doc.line(ml, y + 1.5, pw - mr, y + 1.5);
      return y + 7;
    };

    const drawRow = (cols: { text: string; x: number; w: number }[], y: number, isHeader = false, shade = false) => {
      const rh = 6.5;
      if (isHeader) { doc.setFillColor(235, 235, 240); doc.rect(ml, y, cw, rh, "F"); }
      else if (shade) { doc.setFillColor(248, 248, 252); doc.rect(ml, y, cw, rh, "F"); }
      doc.setDrawColor(215, 215, 215); doc.rect(ml, y, cw, rh, "S");
      doc.setFontSize(8); doc.setFont("helvetica", isHeader ? "bold" : "normal");
      doc.setTextColor(isHeader ? 30 : 55, isHeader ? 30 : 55, isHeader ? 30 : 55);
      cols.forEach(c => { const t = String(c.text ?? "").substring(0, 55); doc.text(t, c.x + 2, y + 4.4); });
      return y + rh;
    };

    const checkPage = (y: number, needed = 20) => {
      if (y + needed > ph - 14) { doc.addPage(); addPageDecor(); return mt + 8; }
      return y;
    };

    // ── PAGE 1: Cover ───────────────────────────────────────────────────────
    addPageDecor();
    doc.setFontSize(20); doc.setFont("helvetica", "bold"); doc.setTextColor(30, 30, 30);
    doc.text("Invoice Summary", pw / 2, 44, { align: "center" });
    doc.setFontSize(10); doc.setFont("helvetica", "normal"); doc.setTextColor(90, 90, 90);
    doc.text("Alevate AP · Serrala", pw / 2, 52, { align: "center" });
    doc.setDrawColor(210, 210, 210); doc.line(ml, 58, pw - mr, 58);

    const now = new Date();
    const dateStr = now.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
    const timeStr = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

    const coverRows = [
      ["Invoice Number", invoice.invoiceNumber],
      ["Supplier", invoice.supplierName],
      ["Supplier ID", invoice.supplierId],
      ["Total Gross Amount", formatCurrency(invoice.totalGrossAmount, invoice.currency)],
      ["Status", invoice.status + (invoice.exceptionType ? ` — ${invoice.exceptionType}` : "")],
      ["Due Date", new Date(invoice.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) + ` (${getDueStatus()})`],
      ["Processing Mode", invoice.processingMode ?? "rules-only"],
      ["Generated", `${dateStr} at ${timeStr}`],
    ];
    let cy = 68;
    coverRows.forEach(([k, v]) => {
      doc.setFontSize(9); doc.setFont("helvetica", "bold"); doc.setTextColor(60, 60, 60);
      doc.text(`${k}:`, ml, cy);
      doc.setFont("helvetica", "normal"); doc.setTextColor(30, 30, 30);
      doc.text(v, ml + 56, cy);
      cy += 9;
    });

    // ── PAGE 2: Amounts + Document Details + Pipeline ───────────────────────
    doc.addPage(); addPageDecor();
    let y = mt + 6;

    // Amounts Summary
    y = sectionHeading("Amounts Summary", y);
    y = drawRow([{ text: "Net Amount", x: ml, w: cw / 4 }, { text: "Tax", x: ml + cw / 4, w: cw / 4 }, { text: "Total Gross", x: ml + cw / 2, w: cw / 4 }, { text: "Due Date", x: ml + (cw * 3) / 4, w: cw / 4 }], y, true);
    y = drawRow([
      { text: formatCurrency(invoice.totalNetAmount, invoice.currency), x: ml, w: cw / 4 },
      { text: formatCurrency(invoice.taxAmount, invoice.currency), x: ml + cw / 4, w: cw / 4 },
      { text: formatCurrency(invoice.totalGrossAmount, invoice.currency), x: ml + cw / 2, w: cw / 4 },
      { text: new Date(invoice.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) + ` · ${getDueStatus()}`, x: ml + (cw * 3) / 4, w: cw / 4 },
    ], y, false, false);
    y += 7;

    // Document Details
    y = checkPage(y, 60);
    y = sectionHeading("Document Details", y);
    const detailRows = [
      ["Document Number", invoice.invoiceNumber],
      ["Document Date", new Date(invoice.invoiceDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })],
      ["Source", invoice.source],
      ["PO Number", invoice.poNumber || "—"],
      ["Payment Terms", invoice.paymentTerms],
      ["Case Owner", invoice.currentAssignee],
    ];
    y = drawRow([{ text: "Field", x: ml, w: 60 }, { text: "Value", x: ml + 62, w: cw - 62 }], y, true);
    detailRows.forEach(([f, v], i) => { y = checkPage(y); y = drawRow([{ text: f, x: ml, w: 60 }, { text: v, x: ml + 62, w: cw - 62 }], y, false, i % 2 === 0); });
    y += 7;

    // Pipeline Progress — derive from invoiceJourney computed at this moment
    const journeyForExport = processingMode === "rules-only"
      ? [{ label: "Validation" }, { label: "Matching" }, { label: "Coding" }, { label: "Variance" }, { label: "Auto-Approval" }, { label: "Approval Routing" }]
      : [{ label: "Capture" }, { label: "Cleanse" }, { label: "Enrich" }, { label: "Screen" }, { label: "Tax Check" }, { label: "Match" }, { label: "Code" }, { label: "Validate" }, { label: "Resolve" }, { label: "Approve" }, { label: "Post to ERP" }];
    y = checkPage(y, 40);
    y = sectionHeading("Document Pipeline", y);
    y = drawRow([{ text: "Step", x: ml, w: 50 }, { text: "Mode", x: ml + 52, w: cw - 52 }], y, true);
    journeyForExport.forEach((s, i) => { y = checkPage(y); y = drawRow([{ text: s.label, x: ml, w: 50 }, { text: processingMode === "rules-only" ? "Business Rules Engine" : "AI Assisted", x: ml + 52, w: cw - 52 }], y, false, i % 2 === 0); });
    y += 7;

    // ── PAGE 3+: Line Items ─────────────────────────────────────────────────
    y = checkPage(y, 30);
    y = sectionHeading("Line Items", y);
    const lCols = [
      { text: "#", x: ml, w: 10 },
      { text: "Description", x: ml + 12, w: 65 },
      { text: "Qty", x: ml + 79, w: 14 },
      { text: "Unit Price", x: ml + 95, w: 25 },
      { text: "Amount", x: ml + 122, w: 25 },
      { text: "Status", x: ml + 149, w: 22 },
    ];
    y = drawRow(lCols, y, true);
    lineItems.forEach((line, i) => {
      y = checkPage(y);
      y = drawRow([
        { text: String(line.lineNumber), x: ml, w: 10 },
        { text: line.description, x: ml + 12, w: 65 },
        { text: String(line.quantity), x: ml + 79, w: 14 },
        { text: formatCurrency(line.unitPrice), x: ml + 95, w: 25 },
        { text: formatCurrency(line.lineAmount), x: ml + 122, w: 25 },
        { text: line.approvalStatus ? (line.approvalStatus.charAt(0).toUpperCase() + line.approvalStatus.slice(1)) : "—", x: ml + 149, w: 22 },
      ], y, false, i % 2 === 0);
    });
    const linesTotal = lineItems.reduce((s, l) => s + l.lineAmount, 0);
    y = checkPage(y);
    doc.setFontSize(8); doc.setFont("helvetica", "bold"); doc.setTextColor(30, 30, 30);
    doc.text(`Lines Total: ${formatCurrency(linesTotal, invoice.currency)}`, pw - mr, y + 4, { align: "right" });
    y += 10;

    // ── Tax Summary ─────────────────────────────────────────────────────────
    y = checkPage(y, 30);
    y = sectionHeading("Tax Summary", y);
    const tCols = [{ text: "Tax Code", x: ml, w: 65 }, { text: "Rate %", x: ml + 67, w: 30 }, { text: "Amount", x: ml + 99, w: 35 }];
    y = drawRow(tCols, y, true);
    invoiceTaxSummary.forEach((t, i) => {
      y = checkPage(y);
      y = drawRow([{ text: t.taxDescription, x: ml, w: 65 }, { text: `${t.taxRate}%`, x: ml + 67, w: 30 }, { text: formatCurrency(t.taxAmount), x: ml + 99, w: 35 }], y, false, i % 2 === 0);
    });
    const taxTotal = invoiceTaxSummary.reduce((s, t) => s + t.taxAmount, 0);
    y = checkPage(y);
    doc.setFontSize(8); doc.setFont("helvetica", "bold"); doc.setTextColor(30, 30, 30);
    doc.text(`Total Tax: ${formatCurrency(taxTotal, invoice.currency)}`, pw - mr, y + 4, { align: "right" });
    y += 10;

    // ── Other Charges ───────────────────────────────────────────────────────
    y = checkPage(y, 30);
    y = sectionHeading("Other Charges", y);
    const oCols = [{ text: "Charge Type", x: ml, w: 65 }, { text: "Description", x: ml + 67, w: 65 }, { text: "Amount", x: ml + 134, w: 35 }];
    y = drawRow(oCols, y, true);
    otherCharges.forEach((c, i) => {
      y = checkPage(y);
      y = drawRow([{ text: c.chargeType, x: ml, w: 65 }, { text: c.description || "—", x: ml + 67, w: 65 }, { text: formatCurrency(c.amount), x: ml + 134, w: 35 }], y, false, i % 2 === 0);
    });
    const chargesTotal = otherCharges.reduce((s, c) => s + c.amount, 0);
    doc.setFontSize(8); doc.setFont("helvetica", "bold"); doc.setTextColor(30, 30, 30);
    doc.text(`Total Charges: ${formatCurrency(chargesTotal, invoice.currency)}`, pw - mr, y + 4, { align: "right" });

    const filename = `Summary_${invoice.invoiceNumber}_${now.toISOString().slice(0, 10)}.pdf`;
    doc.save(filename);
    toast({ title: "Summary exported", description: `${filename} downloaded.` });
  };

  const handleExportSummaryCSV = () => {
    const now = new Date();
    const esc = (v: string | number) => {
      const s = String(v ?? "");
      return s.includes(",") || s.includes('"') || s.includes("\n") ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const row = (...cells: (string | number)[]) => cells.map(esc).join(",");

    const lines: string[] = [];

    // Header
    lines.push(row("INVOICE SUMMARY EXPORT"));
    lines.push(row(invoice.invoiceNumber, invoice.supplierName, formatCurrency(invoice.totalGrossAmount, invoice.currency)));
    lines.push(row("Generated:", now.toLocaleString()));
    lines.push("");

    // Amounts Summary
    lines.push(row("AMOUNTS SUMMARY"));
    lines.push(row("Net Amount", "Tax", "Total Gross", "Due Date", "Due Status"));
    lines.push(row(
      formatCurrency(invoice.totalNetAmount, invoice.currency),
      formatCurrency(invoice.taxAmount, invoice.currency),
      formatCurrency(invoice.totalGrossAmount, invoice.currency),
      new Date(invoice.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      getDueStatus(),
    ));
    lines.push("");

    // Document Details
    lines.push(row("DOCUMENT DETAILS"));
    lines.push(row("Field", "Value"));
    [
      ["Document Number", invoice.invoiceNumber],
      ["Document Date", new Date(invoice.invoiceDate).toLocaleDateString()],
      ["Source", invoice.source],
      ["PO Number", invoice.poNumber || "—"],
      ["Payment Terms", invoice.paymentTerms],
      ["Case Owner", invoice.currentAssignee],
      ["Status", invoice.status + (invoice.exceptionType ? ` — ${invoice.exceptionType}` : "")],
      ["Invoice Type", invoice.invoiceType],
      ["Currency", invoice.currency],
    ].forEach(([f, v]) => lines.push(row(f, v)));
    lines.push("");

    // Line Items
    lines.push(row("LINE ITEMS"));
    lines.push(row("Line #", "Type", "Description", "Qty", "UOM", "Unit Price", "Amount", "GL Account", "Cost Center", "PO Ref", "Status"));
    lineItems.forEach(l => lines.push(row(
      l.lineNumber, l.lineType, l.description, l.quantity, l.uom,
      formatCurrency(l.unitPrice), formatCurrency(l.lineAmount),
      l.glAccount, l.costCenter, l.poNumber || "—",
      l.approvalStatus || "—",
    )));
    lines.push(row("", "", "", "", "", "Lines Total", formatCurrency(lineItems.reduce((s, l) => s + l.lineAmount, 0), invoice.currency)));
    lines.push("");

    // Tax Summary
    lines.push(row("TAX SUMMARY"));
    lines.push(row("Tax Code", "Description", "Rate %", "Amount"));
    invoiceTaxSummary.forEach(t => lines.push(row(t.taxCode, t.taxDescription, `${t.taxRate}%`, formatCurrency(t.taxAmount))));
    lines.push(row("", "", "Total Tax", formatCurrency(invoiceTaxSummary.reduce((s, t) => s + t.taxAmount, 0), invoice.currency)));
    lines.push("");

    // Other Charges
    lines.push(row("OTHER CHARGES"));
    lines.push(row("Charge Type", "Description", "GL Account", "Cost Center", "Tax Code", "Amount"));
    otherCharges.forEach(c => lines.push(row(c.chargeType, c.description || "—", c.glAccount || "—", c.costCenter || "—", c.taxCode || "—", formatCurrency(c.amount))));
    lines.push(row("", "", "", "", "Total Charges", formatCurrency(otherCharges.reduce((s, c) => s + c.amount, 0), invoice.currency)));

    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Summary_${invoice.invoiceNumber}_${now.toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Summary exported", description: `CSV downloaded.` });
  };

  const openEditHeader = () => {
    setEditHeaderForm({
      invoiceType: invoice.invoiceType,
      invoiceNumber: invoice.invoiceNumber,
      supplierName: invoice.supplierName,
      invoiceDate: invoice.invoiceDate,
      receivedDate: invoice.receivedDate,
      postingDate: invoice.postingDate,
      dueDate: invoice.dueDate,
      currency: invoice.currency,
      totalNetAmount: invoice.totalNetAmount,
      taxAmount: invoice.taxAmount,
      totalGrossAmount: invoice.totalGrossAmount,
      paymentTerms: invoice.paymentTerms,
      paymentMethod: invoice.paymentMethod,
      poNumber: invoice.poNumber,
      contractReference: invoice.contractReference,
      currentAssignee: invoice.currentAssignee,
      supplierTaxId: invoice.supplierTaxId,
      iban: invoice.iban,
      deliveryNote: invoice.deliveryNote,
      buyer: invoice.buyer,
      requester: invoice.requester,
      routeCode: invoice.routeCode,
      creditNoteNumber: invoice.creditNoteNumber,
      creditReason: invoice.creditReason,
      isExpress: invoice.isExpress,
    });
    setIsEditingHeader(true);
    setActiveTab("details");
  };

  const handleSaveHeader = () => {
    setInvoice(prev => ({ ...prev, ...editHeaderForm }));
    setIsEditingHeader(false);
    toast({ title: "Document updated", description: "Header fields have been saved successfully." });
  };

  const handleCancelHeader = () => {
    setIsEditingHeader(false);
  };

  const openAddLine = () => {
    setNewLineForm(defaultNewLine);
    setShowInlineNewLine(true);
    setIsEditingLines(true);
    setActiveTab("lines");
  };

  const handleAddLine = () => {
    if (!newLineForm.description.trim()) return;
    const lineAmount = newLineForm.quantity * newLineForm.unitPrice;
    const taxAmount = lineAmount * (newLineForm.taxRate / 100);
    const nextLineNumber = lineItems.length > 0
      ? Math.max(...lineItems.map(l => l.lineNumber)) + 10
      : 10;
    const newLine: LineItem = {
      id: `new-${Date.now()}`,
      lineNumber: nextLineNumber,
      lineType: newLineForm.lineType,
      isPOLine: newLineForm.isPOLine,
      description: newLineForm.description,
      quantity: newLineForm.quantity,
      uom: newLineForm.uom,
      unitPrice: newLineForm.unitPrice,
      lineAmount,
      glAccount: newLineForm.glAccount,
      costCenter: newLineForm.costCenter,
      projectWbs: newLineForm.projectWbs,
      poNumber: newLineForm.poNumber,
      poLineRef: newLineForm.poLineRef,
      grnReference: newLineForm.grnReference,
      taxCode: newLineForm.taxCode,
      taxRate: newLineForm.taxRate,
      taxAmount,
    };
    setLineItems(prev => [...prev, newLine]);
    setShowInlineNewLine(false);
    toast({ title: "Line item added", description: `Line ${nextLineNumber}: "${newLineForm.description}" has been added.` });
  };

  // Line Items edit handlers
  const startEditLines = useCallback(() => {
    const map: Record<string, Partial<LineItem>> = {};
    lineItems.forEach(l => { map[l.id] = { ...l }; });
    setEditingLinesMap(map);
    setIsEditingLines(true);
    setActiveTab("lines");
  }, [lineItems]);

  const saveEditLines = useCallback(() => {
    setLineItems(prev => prev.map(l => {
      const edited = editingLinesMap[l.id];
      if (!edited) return l;
      const qty = Number(edited.quantity ?? l.quantity);
      const price = Number(edited.unitPrice ?? l.unitPrice);
      const lineAmount = qty * price;
      const taxRate = Number(edited.taxRate ?? l.taxRate);
      return { ...l, ...edited, quantity: qty, unitPrice: price, lineAmount, taxAmount: lineAmount * (taxRate / 100) };
    }));
    setIsEditingLines(false);
    toast({ title: "Line items saved", description: "All changes have been saved." });
  }, [editingLinesMap, lineItems]);

  const cancelEditLines = useCallback(() => {
    setIsEditingLines(false);
    setEditingLinesMap({});
  }, []);

  // Tax Summary edit handlers
  const startEditTax = useCallback(() => {
    setEditingTaxLines(invoiceTaxSummary.map(t => ({ ...t })));
    setIsEditingTax(true);
    setActiveTab("tax");
  }, [invoiceTaxSummary]);

  const saveEditTax = useCallback(() => {
    setInvoiceTaxSummary(editingTaxLines.map(t => ({
      ...t,
      taxRate: Number(t.taxRate),
      baseAmount: Number(t.baseAmount),
      taxAmount: Number(t.baseAmount) * (Number(t.taxRate) / 100),
    })));
    setIsEditingTax(false);
    toast({ title: "Tax summary saved", description: "Tax lines have been updated." });
  }, [editingTaxLines]);

  const cancelEditTax = useCallback(() => {
    setIsEditingTax(false);
    setEditingTaxLines([]);
  }, []);

  // Other Charges edit handlers
  const startEditCharges = useCallback(() => {
    const map: Record<string, Partial<OtherCharge>> = {};
    otherCharges.forEach(c => { map[c.id] = { ...c }; });
    setEditingChargesMap(map);
    setIsEditingCharges(true);
    setActiveTab("charges");
  }, [otherCharges]);

  const saveEditCharges = useCallback(() => {
    setOtherCharges(prev => prev.map(c => {
      const edited = editingChargesMap[c.id];
      return edited ? { ...c, ...edited, amount: Number(edited.amount ?? c.amount) } : c;
    }));
    setIsEditingCharges(false);
    toast({ title: "Charges saved", description: "Other charges have been updated." });
  }, [editingChargesMap]);

  const cancelEditCharges = useCallback(() => {
    setIsEditingCharges(false);
    setEditingChargesMap({});
  }, []);

  const handleAddCharge = useCallback(() => {
    if (!newChargeForm.name.trim()) return;
    const newCharge: OtherCharge = { id: `oc-${Date.now()}`, ...newChargeForm, amount: Number(newChargeForm.amount) };
    setOtherCharges(prev => [...prev, newCharge]);
    setShowInlineNewCharge(false);
    setNewChargeForm(defaultNewCharge);
    toast({ title: "Charge added", description: `"${newCharge.name}" has been added.` });
  }, [newChargeForm]);

  const handleDeleteCharge = useCallback((id: string) => {
    setOtherCharges(prev => prev.filter(c => c.id !== id));
    toast({ title: "Charge removed" });
  }, []);

  // XLSX Download for line items
  const downloadLineItemsXLSX = useCallback(() => {
    const rows = lineItems.map(l => ({
      "Line #": l.lineNumber,
      "Type": l.lineType,
      "PO Line": l.isPOLine ? "Yes" : "No",
      "Description": l.description,
      "Qty": l.quantity,
      "UOM": l.uom,
      "Unit Price": l.unitPrice,
      "Amount": l.lineAmount,
      "GL Account": l.glAccount,
      "Cost Center": l.costCenter,
      "PO Number": l.poNumber,
      "GRN Reference": l.grnReference,
      "Tax Code": l.taxCode,
      "Tax Rate %": l.taxRate,
      "Tax Amount": l.taxAmount,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Line Items");
    XLSX.writeFile(wb, `line-items-${invoice.invoiceNumber}.xlsx`);
    toast({ title: "Downloaded", description: "Line items exported to XLSX." });
  }, [lineItems]); // eslint-disable-line react-hooks/exhaustive-deps

  // XLSX Import for line items
  const importFileRef = useRef<HTMLInputElement>(null);

  const handleImportLineItems = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = new Uint8Array(ev.target!.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: "array" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws);
        setLineItems(prev => {
          const updated = [...prev];
          rows.forEach(row => {
            const lineNum = Number(row["Line #"]);
            const idx = updated.findIndex(l => l.lineNumber === lineNum);
            if (idx !== -1) {
              const qty = Number(row["Qty"] ?? updated[idx].quantity);
              const price = Number(row["Unit Price"] ?? updated[idx].unitPrice);
              const lineAmount = qty * price;
              const taxRate = Number(row["Tax Rate %"] ?? updated[idx].taxRate);
              updated[idx] = {
                ...updated[idx],
                description: String(row["Description"] ?? updated[idx].description),
                quantity: qty,
                uom: String(row["UOM"] ?? updated[idx].uom),
                unitPrice: price,
                lineAmount,
                glAccount: String(row["GL Account"] ?? updated[idx].glAccount),
                costCenter: String(row["Cost Center"] ?? updated[idx].costCenter),
                taxCode: String(row["Tax Code"] ?? updated[idx].taxCode),
                taxRate,
                taxAmount: lineAmount * (taxRate / 100),
              };
            }
          });
          return updated;
        });
        toast({ title: "Imported", description: `${rows.length} rows processed from XLSX.` });
      } catch {
        toast({ title: "Import failed", description: "Could not parse the XLSX file.", variant: "destructive" });
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = "";
  }, []);

  const handleDeleteLine = useCallback((id: string) => {
    setLineItems(prev => prev.filter(l => l.id !== id));
    setEditingLinesMap(prev => { const m = { ...prev }; delete m[id]; return m; });
    toast({ title: "Line removed" });
  }, []);

  const invoiceList: InvoiceListItem[] = [
    { id: "INV-789",         invoiceNumber: "INV-789",         supplierName: "Acme Supplies",                amount: 28450.00,  status: "Needs Review" },
    { id: "INV-2024-0042",   invoiceNumber: "INV-2024-0042",   supplierName: "Acme Corporation",             amount: 2450.00,   status: "Exception" },
    { id: "INV-2024-0893",   invoiceNumber: "INV-2024-0893",   supplierName: "Consulting Partners LLC",      amount: 8200.00,   status: "Pending Approval" },
    { id: "INV-2024-0892",   invoiceNumber: "INV-2024-0892",   supplierName: "Tech Solutions Inc.",          amount: 12400.00,  status: "Exception" },
    { id: "INV-2024-0894",   invoiceNumber: "INV-2024-0894",   supplierName: "Cloud Services Ltd.",          amount: 1299.00,   status: "Approved" },
    { id: "INV-2024-0950",   invoiceNumber: "INV-2024-0950",   supplierName: "Global Office Supplies",       amount: 1875.00,   status: "Needs Review" },
    { id: "INV-2024-0951",   invoiceNumber: "INV-2024-0951",   supplierName: "Nordic Freight Services",      amount: 6320.50,   status: "Pending Approval" },
    { id: "INV-2024-0952",   invoiceNumber: "INV-2024-0952",   supplierName: "BrightTech Components",        amount: 4210.75,   status: "Needs Review" },
    { id: "INV-2024-0891",   invoiceNumber: "INV-2024-0891",   supplierName: "Office Supplies Co.",          amount: 4850.00,   status: "Processing" },
    { id: "INV-2024-0895",   invoiceNumber: "INV-2024-0895",   supplierName: "Marketing Agency Pro",         amount: 7500.00,   status: "Posted" },
    { id: "INV-2024-0896",   invoiceNumber: "INV-2024-0896",   supplierName: "Logistics Partners",           amount: 3200.00,   status: "Exception" },
    { id: "CN-2024-0121",    invoiceNumber: "CN-2024-0121",    supplierName: "Office Supplies Co.",          amount: -450.00,   status: "Pending Approval" },
    { id: "INV-2024-0897",   invoiceNumber: "INV-2024-0897",   supplierName: "Industrial Equipment Corp",    amount: 45600.00,  status: "Pending Approval" },
    { id: "DN-2024-0045",    invoiceNumber: "DN-2024-0045",    supplierName: "Tech Solutions Inc.",          amount: 1200.00,   status: "Processing" },
    { id: "INV-2024-0898",   invoiceNumber: "INV-2024-0898",   supplierName: "Global Freight Services",      amount: 18750.00,  status: "Exception" },
    { id: "SB-2024-0012",    invoiceNumber: "SB-2024-0012",    supplierName: "Manufacturing Hub Ltd",        amount: 22300.00,  status: "Approved" },
    { id: "INV-2024-0899",   invoiceNumber: "INV-2024-0899",   supplierName: "Premium Software Inc",         amount: 5999.00,   status: "Posted" },
    { id: "INV-2024-0900",   invoiceNumber: "INV-2024-0900",   supplierName: "Healthcare Solutions",         amount: 15750.00,  status: "Paid" },
    { id: "INV-2024-0901",   invoiceNumber: "INV-2024-0901",   supplierName: "Energy Corp International",    amount: 32100.00,  status: "Paid" },
    { id: "CN-2024-0122",    invoiceNumber: "CN-2024-0122",    supplierName: "Tech Solutions Inc.",          amount: -2500.00,  status: "Approved" },
    { id: "INV-2024-0902",   invoiceNumber: "INV-2024-0902",   supplierName: "Construction Materials Ltd",   amount: 67800.00,  status: "Needs Review" },
    { id: "INV-2024-0903",   invoiceNumber: "INV-2024-0903",   supplierName: "Telecom Services Global",      amount: 8450.00,   status: "Paid" },
    { id: "SB-2024-0013",    invoiceNumber: "SB-2024-0013",    supplierName: "Auto Parts Manufacturer",      amount: 28900.00,  status: "Posted" },
    { id: "INV-2024-0904",   invoiceNumber: "INV-2024-0904",   supplierName: "Chemical Supplies Inc",        amount: 11200.00,  status: "Exception" },
    { id: "DN-2024-0046",    invoiceNumber: "DN-2024-0046",    supplierName: "Logistics Partners",           amount: 850.00,    status: "Approved" },
    { id: "INV-2024-0905",   invoiceNumber: "INV-2024-0905",   supplierName: "Office Furniture Plus",        amount: 6320.00,   status: "On Hold" },
    { id: "INV-2024-0906",   invoiceNumber: "INV-2024-0906",   supplierName: "Security Systems Corp",        amount: 14500.00,  status: "Paid" },
    { id: "INV-2024-0907",   invoiceNumber: "INV-2024-0907",   supplierName: "Packaging Solutions Ltd",      amount: 3780.00,   status: "Posted" },
    { id: "CN-2024-0123",    invoiceNumber: "CN-2024-0123",    supplierName: "Cloud Services Ltd.",          amount: -650.00,   status: "Paid" },
    { id: "INV-2024-0908",   invoiceNumber: "INV-2024-0908",   supplierName: "Raw Materials Inc",            amount: 89500.00,  status: "Needs Review" },
    { id: "INV-2024-0909",   invoiceNumber: "INV-2024-0909",   supplierName: "Training Academy Pro",         amount: 4200.00,   status: "Approved" },
    { id: "INV-2024-0910",   invoiceNumber: "INV-2024-0910",   supplierName: "Cleaning Services Corp",       amount: 2100.00,   status: "Posted" },
    { id: "INV-2024-0911",   invoiceNumber: "INV-2024-0911",   supplierName: "Research Labs International",  amount: 56700.00,  status: "Exception" },
    { id: "SB-2024-0014",    invoiceNumber: "SB-2024-0014",    supplierName: "Metal Works Factory",          amount: 19800.00,  status: "Paid" },
    { id: "INV-2024-0912",   invoiceNumber: "INV-2024-0912",   supplierName: "IT Infrastructure Ltd",        amount: 124000.00, status: "Pending Approval" },
    { id: "INV-2024-0913",   invoiceNumber: "INV-2024-0913",   supplierName: "Industrial Supplies Corp",     amount: 8950.00,   status: "On Hold" },
    { id: "INV-2024-0914",   invoiceNumber: "INV-2024-0914",   supplierName: "Electronics Wholesale Inc",    amount: 15200.00,  status: "On Hold" },
    { id: "INV-2024-0915",   invoiceNumber: "INV-2024-0915",   supplierName: "Raw Materials Trading",        amount: 42800.00,  status: "On Hold" },
    { id: "INV-2024-0916",   invoiceNumber: "INV-2024-0916",   supplierName: "Equipment Rentals Ltd",        amount: 6500.00,   status: "Processing" },
    { id: "INV-2024-0917",   invoiceNumber: "INV-2024-0917",   supplierName: "Apex Industrial Supply",       amount: 23750.00,  status: "On Hold" },
    { id: "INV-2024-0918",   invoiceNumber: "INV-2024-0918",   supplierName: "Meridian Office Systems",      amount: 9840.00,   status: "Needs Review" },
    { id: "INV-2024-0919",   invoiceNumber: "INV-2024-0919",   supplierName: "Northwind Print Solutions",    amount: 6275.00,   status: "Pending Approval" },
    { id: "INV-2024-0871",   invoiceNumber: "INV-2024-0871",   supplierName: "Office Depot",                 amount: 3200.00,   status: "Rejected" },
    { id: "INV-2024-0863",   invoiceNumber: "INV-2024-0863",   supplierName: "FastFreight Logistics",        amount: 11750.00,  status: "Rejected" },
    { id: "INV-2024-0851",   invoiceNumber: "INV-2024-0851",   supplierName: "Global Stationery Inc.",       amount: 1890.00,   status: "Rejected" },
    { id: "CN-2024-0045",    invoiceNumber: "CN-2024-0045",    supplierName: "Tech Solutions Inc.",          amount: 5400.00,   status: "Rejected" },
  ];

  // Routing data per invoice for Return to AP modal (Priority 1/2a/2b/3 logic)
  type InvoiceRoutingData = {
    lastHumanProcessor: string | null;
    companyCode: string;
    entityName: string;
    entityApManager: string | null;
    isMultiEntity: boolean;
  };
  const invoiceRoutingMap: Record<string, InvoiceRoutingData> = {
    "INV-2024-0042": { lastHumanProcessor: "David Chen · AP Analyst", companyCode: "US-100", entityName: "North America HQ", entityApManager: "Sarah Mitchell · AP Manager", isMultiEntity: false },
    "INV-2024-0041": { lastHumanProcessor: null, companyCode: "DE-200", entityName: "Germany HQ", entityApManager: "Klaus Weber · AP Manager", isMultiEntity: false },
    "INV-2024-0040": { lastHumanProcessor: "Priya Nair · AP Specialist", companyCode: "US-100", entityName: "North America HQ", entityApManager: "Sarah Mitchell · AP Manager", isMultiEntity: false },
    "INV-2024-0043": { lastHumanProcessor: "Maria Garcia · AP Specialist", companyCode: "US-100", entityName: "North America HQ", entityApManager: "Sarah Mitchell · AP Manager", isMultiEntity: true },
    "INV-2024-0044": { lastHumanProcessor: null, companyCode: "US-100", entityName: "North America HQ", entityApManager: "Sarah Mitchell · AP Manager", isMultiEntity: false },
    "INV-2024-0891": { lastHumanProcessor: null, companyCode: "DE-200", entityName: "Germany HQ", entityApManager: "Klaus Weber · AP Manager", isMultiEntity: false },
    "INV-2024-0890": { lastHumanProcessor: null, companyCode: "SG-501", entityName: "Singapore", entityApManager: null, isMultiEntity: false },
  };
  const invoiceRouting: InvoiceRoutingData = invoiceRoutingMap[invoiceId] ?? { lastHumanProcessor: "AP Specialist", companyCode: "US-100", entityName: "North America HQ", entityApManager: "Sarah Mitchell · AP Manager", isMultiEntity: false };
  // Derive routing scenario: "human" | "multi-entity" | "entity-manager" | "no-ap-manager"
  const returnToAPScenario = invoiceRouting.lastHumanProcessor
    ? "human"
    : invoiceRouting.isMultiEntity && invoiceRouting.entityApManager
      ? "multi-entity"
      : invoiceRouting.entityApManager
        ? "entity-manager"
        : "no-ap-manager";

  const currentIndex = invoiceList.findIndex(inv => inv.id === invoiceId);
  const prevInvoice = currentIndex > 0 ? invoiceList[currentIndex - 1] : null;
  const nextInvoice = currentIndex < invoiceList.length - 1 ? invoiceList[currentIndex + 1] : null;

  const _bd = INVOICE_BASE_DATA[invoiceId];
  const [invoice, setInvoice] = useState<InvoiceHeader>(mockOverride?.invoice ?? {
    source: "Email",
    invoiceType: _bd?.invoiceType ?? "Standard Invoice",
    invoiceNumber: _bd?.invoiceNumber ?? invoiceId,
    supplierName: _bd?.supplierName ?? "Unknown Supplier",
    supplierId: "SUP-10234",
    invoiceDate: _bd?.invoiceDate ?? "2024-01-10",
    receivedDate: _bd?.invoiceDate ?? "2024-01-15",
    postingDate: _bd?.invoiceDate ?? "2024-01-15",
    dueDate: _bd?.dueDate ?? "2024-02-09",
    currency: _bd?.currency ?? "USD",
    totalNetAmount: _bd ? Math.round(_bd.totalGrossAmount * 0.9 * 100) / 100 : 2200.00,
    taxAmount: _bd ? Math.round(_bd.totalGrossAmount * 0.1 * 100) / 100 : 250.00,
    totalGrossAmount: _bd?.totalGrossAmount ?? 2450.00,
    poNumber: _bd?.poNumber ?? "",
    contractReference: "",
    paymentTerms: "Net 30",
    currentAssignee: _bd?.assignee ?? "Emily Rodriguez",
    status: _bd?.status ?? "Needs Review",
    exceptionType: _bd?.exceptionType ?? "",
    isExpress: false,
    priority: "normal",
    processingMode: _bd?.processingMode ?? "ai-assisted",
    paymentMethod: "Bank Transfer",
    supplierTaxId: "TAX-US-789012",
    iban: "",
    deliveryNote: "",
    erpDocumentNumber: "5100012345",
    buyer: "Michael Torres",
    requester: "Sarah Johnson",
    paymentBlock: false,
    routeCode: "",
    creditNoteNumber: "",
    creditReason: "",
  });

  const attachmentsStorageKey = `alevate_attachments_v2_${invoiceId}`;
  const [attachments, setAttachments] = useState<Attachment[]>(() => {
    try {
      const saved = localStorage.getItem(attachmentsStorageKey);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      { id: "1", invoiceId, fileName: "invoice_acme_jan2024.pdf", fileExtension: "pdf", fileType: "PDF", mimeType: "application/pdf", fileSize: 1245678, uploadedAt: "2024-01-15 14:35", uploadedBy: "System", attachmentType: "primary", displayOrder: 1, isDeleted: false },
      { id: "2", invoiceId, fileName: "delivery_receipt.pdf", fileExtension: "pdf", fileType: "PDF", mimeType: "application/pdf", fileSize: 345122, uploadedAt: "2024-01-15 15:10", uploadedBy: "Maria Garcia", attachmentType: "additional", displayOrder: 2, isDeleted: false },
      { id: "3", invoiceId, fileName: "price_justification.docx", fileExtension: "docx", fileType: "DOCX", mimeType: MIME_TYPE_BY_EXTENSION.docx, fileSize: 28456, uploadedAt: "2024-01-16 09:15", uploadedBy: "Sarah Johnson", attachmentType: "additional", displayOrder: 3, isDeleted: false },
      { id: "4", invoiceId, fileName: "packing_list.pdf", fileExtension: "pdf", fileType: "PDF", mimeType: "application/pdf", fileSize: 156789, uploadedAt: "2024-01-15 15:15", uploadedBy: "System", attachmentType: "additional", displayOrder: 4, isDeleted: false },
    ];
  });

  useEffect(() => {
    try { localStorage.setItem(attachmentsStorageKey, JSON.stringify(attachments)); } catch {}
  }, [attachments, attachmentsStorageKey]);

  // Persisted (non-icon) audit events appended at runtime, e.g. primary attachment changes.
  const auditExtraStorageKey = `alevate_audit_extra_${invoiceId}`;
  const [extraAuditEvents, setExtraAuditEvents] = useState<{ timestamp: string; event: string; user: string; color: string }[]>(() => {
    try {
      const saved = localStorage.getItem(auditExtraStorageKey);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  useEffect(() => {
    try { localStorage.setItem(auditExtraStorageKey, JSON.stringify(extraAuditEvents)); } catch {}
  }, [extraAuditEvents, auditExtraStorageKey]);

  const attachmentAuditStorageKey = `alevate_att_audit_v1_${invoiceId}`;
  const [attachmentAuditEntries, setAttachmentAuditEntries] = useState<AttachmentAuditEntry[]>(() => {
    try {
      const saved = localStorage.getItem(`alevate_att_audit_v1_${invoiceId}`);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  useEffect(() => {
    try { localStorage.setItem(attachmentAuditStorageKey, JSON.stringify(attachmentAuditEntries)); } catch {}
  }, [attachmentAuditEntries, attachmentAuditStorageKey]);

  const canManagePrimaryAttachment = PRIMARY_ATTACHMENT_ALLOWED_ROLES.includes(currentRole);
  const isAttachmentReadOnlyRole = ATTACHMENT_READONLY_ROLES.includes(currentRole);
  const isPostApproval = POST_APPROVAL_INVOICE_STATUSES.includes(invoice.status);
  const isInvoiceLockedByOther = lockState.state === "locked-by-other";

  // Single source of truth for whether attachment management (add/rename/delete/reorder/set-primary) is blocked,
  // and why — used to drive disabled states + tooltips across the Attachments tab.
  function getAttachmentActionBlockReason(): string | null {
    if (isAttachmentReadOnlyRole || !canManagePrimaryAttachment) {
      return "You do not have permission to manage attachments.";
    }
    if (isInvoiceLockedByOther) {
      return "This document is locked by another user.";
    }
    if (isPostApproval) {
      return "Attachments cannot be changed after approval has started.";
    }
    return null;
  }
  const attachmentActionBlockReason = getAttachmentActionBlockReason();
  const [showAddAttachmentDialog, setShowAddAttachmentDialog] = useState(false);
  const primaryFileInputRef = useRef<HTMLInputElement>(null);
  const additionalFileInputRef = useRef<HTMLInputElement>(null);

  const activeAttachments = attachments.filter(a => !a.isDeleted);
  const primaryAttachment = activeAttachments.find(a => a.attachmentType === "primary");

  function addAuditEvent(event: string) {
    setExtraAuditEvents(prev => [...prev, {
      timestamp: new Date().toISOString().slice(0, 19).replace("T", " "),
      event,
      user: currentUser.name,
      color: "text-primary",
    }]);
  }

  function nowTimestamp() {
    return new Date().toISOString().slice(0, 19).replace("T", " ");
  }

  const ATTACHMENT_PHASE_COLOR = "bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300";
  const ATTACHMENT_ICON_BG = "bg-teal-100 text-teal-600 dark:bg-teal-900/40 dark:text-teal-300";

  function createAttachmentAuditEvent(
    actionType: "added" | "deleted" | "primary-changed",
    payload: {
      fileName?: string;
      fileType?: string;
      fileSize?: number;
      attachmentType?: "primary" | "additional";
      source?: "UI" | "Capture" | "System";
      previousPrimaryFileName?: string;
      newPrimaryFileName?: string;
      actorOverride?: string;
    }
  ) {
    const source = payload.source ?? "UI";
    const actor = payload.actorOverride ?? `${currentUser.name} · ${currentRole}`;

    let event: string;
    let detail: string;
    let fieldChanges: { field: string; before: string; after: string }[] | undefined;
    let eventType: AttachmentAuditEntry["eventType"];

    if (actionType === "added") {
      event = "Attachment Added";
      const attTypeLabel = payload.attachmentType === "primary" ? "Primary document" : "Supporting document";
      const srcSuffix = source === "Capture" ? " from Capture" : source === "System" ? " from System" : "";
      detail = `${payload.fileName} was added as ${attTypeLabel}${srcSuffix}.`;
      eventType = source === "UI" ? "user-actions" : "system";
    } else if (actionType === "deleted") {
      event = "Attachment Deleted";
      detail = `${payload.fileName} was deleted from the document attachments.`;
      eventType = "user-actions";
    } else {
      event = "Primary Attachment Changed";
      detail = `Primary attachment changed from ${payload.previousPrimaryFileName} to ${payload.newPrimaryFileName}.`;
      fieldChanges = [{ field: "Primary attachment", before: payload.previousPrimaryFileName!, after: payload.newPrimaryFileName! }];
      eventType = "user-actions";
    }

    const entry: AttachmentAuditEntry = {
      id: `att-audit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      phase: "Attachments",
      phaseKey: "attachments",
      phaseColor: ATTACHMENT_PHASE_COLOR,
      iconBg: ATTACHMENT_ICON_BG,
      event,
      actor,
      timestamp: nowTimestamp(),
      outcome: "info",
      detail,
      eventType,
      ...(fieldChanges ? { fieldChanges } : {}),
    };

    setAttachmentAuditEntries(prev => [...prev, entry]);
  }

  // Guardrail: an invoice must always have exactly one active primary attachment.
  useEffect(() => {
    if (activeAttachments.length > 0 && !activeAttachments.some(a => a.attachmentType === "primary")) {
      toast({ title: "Document must have one primary attachment.", variant: "destructive" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attachments]);

  function handleSetPrimaryAttachment(attachmentId: string) {
    const target = activeAttachments.find(a => a.id === attachmentId);
    if (!target) return;

    const blockReason = getAttachmentActionBlockReason();
    if (blockReason) {
      toast({ title: "Action not allowed", description: blockReason, variant: "destructive" });
      return;
    }
    if (!isAttachmentEligibleForPrimary(target)) {
      toast({ title: "Unsupported file type", description: "Only PDF, JPG, JPEG, and PNG files can be set as the primary attachment.", variant: "destructive" });
      return;
    }

    const previous = activeAttachments.find(a => a.attachmentType === "primary");
    if (previous?.id === target.id) return;

    setAttachments(prev => prev.map(a => {
      if (a.id === target.id) return { ...a, attachmentType: "primary", updatedBy: currentUser.name, updatedAt: nowTimestamp() };
      if (a.id === previous?.id) return { ...a, attachmentType: "additional", updatedBy: currentUser.name, updatedAt: nowTimestamp() };
      return a;
    }));

    if (previous) {
      createAttachmentAuditEvent("primary-changed", {
        previousPrimaryFileName: previous.fileName,
        newPrimaryFileName: target.fileName,
        source: "UI",
      });
    }

    toast({ title: "Primary attachment updated." });
  }

  function handleAddAttachmentFiles(files: FileList | null, mode: "primary" | "additional") {
    if (!files || files.length === 0) return;

    const blockReason = getAttachmentActionBlockReason();
    if (blockReason) {
      toast({ title: "Action not allowed", description: blockReason, variant: "destructive" });
      return;
    }

    const fileArray = Array.from(files);
    if (mode === "primary" && fileArray.length > 1) fileArray.length = 1;

    const existingNames = activeAttachments.map(a => a.fileName);
    const newAttachments: Attachment[] = [];
    let previousPrimary = activeAttachments.find(a => a.attachmentType === "primary");
    let addedPrimaryFileName: string | null = null;
    let successCount = 0;

    fileArray.forEach((file) => {
      const ext = getFileExtension(file.name);

      if (isRiskyExtension(ext)) {
        toast({ title: "Upload blocked", description: `${file.name} could not be uploaded because the file type is not supported.`, variant: "destructive" });
        return;
      }
      if (file.size > MAX_ATTACHMENT_FILE_SIZE) {
        toast({ title: "File too large", description: `${file.name} could not be uploaded because it exceeds the 100 MB file size limit.`, variant: "destructive" });
        return;
      }

      if (mode === "primary") {
        if (!PRIMARY_ELIGIBLE_FILE_TYPES.includes(ext.toUpperCase())) {
          toast({ title: "Unsupported file type", description: "Only PDF, JPG, JPEG, and PNG files can be used as the primary attachment.", variant: "destructive" });
          return;
        }
      } else {
        if (!ADDITIONAL_ALLOWED_EXTENSIONS.includes(ext)) {
          toast({ title: "Upload blocked", description: `${file.name} could not be uploaded because the file type is not supported.`, variant: "destructive" });
          return;
        }
      }

      const dedupedName = dedupeFileName(file.name, [...existingNames, ...newAttachments.map(a => a.fileName)]);
      const openUrl = URL.createObjectURL(file);
      const newAttachment: Attachment = {
        id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        invoiceId,
        fileName: dedupedName,
        fileExtension: ext,
        fileType: ext.toUpperCase(),
        mimeType: file.type || MIME_TYPE_BY_EXTENSION[ext] || "application/octet-stream",
        fileSize: file.size,
        attachmentType: mode === "primary" ? "primary" : "additional",
        displayOrder: activeAttachments.length + newAttachments.length + 1,
        uploadedBy: currentUser.name,
        uploadedAt: nowTimestamp(),
        isDeleted: false,
        downloadUrl: openUrl,
        openUrl,
      };
      newAttachments.push(newAttachment);
      successCount += 1;
      if (mode === "primary") addedPrimaryFileName = dedupedName;
    });

    if (newAttachments.length === 0) return;

    setAttachments(prev => {
      let next = prev;
      if (mode === "primary" && previousPrimary) {
        next = next.map(a => a.id === previousPrimary!.id ? { ...a, attachmentType: "additional", updatedBy: currentUser.name, updatedAt: nowTimestamp() } : a);
      }
      return [...next, ...newAttachments];
    });

    newAttachments.forEach(a => {
      createAttachmentAuditEvent("added", {
        fileName: a.fileName,
        fileType: a.fileType,
        fileSize: a.fileSize,
        attachmentType: a.attachmentType,
        source: "UI",
      });
    });

    if (mode === "primary" && addedPrimaryFileName) {
      if (previousPrimary) {
        createAttachmentAuditEvent("primary-changed", {
          previousPrimaryFileName: previousPrimary.fileName,
          newPrimaryFileName: addedPrimaryFileName,
          source: "UI",
        });
      }
      toast({ title: "Primary attachment updated." });
    } else if (successCount > 0) {
      toast({ title: successCount === 1 ? "Attachment added." : `${successCount} attachments added.` });
    }
  }

  function handleRenameAttachment(attachmentId: string, newBaseName: string) {
    const target = activeAttachments.find(a => a.id === attachmentId);
    if (!target) return false;

    const blockReason = getAttachmentActionBlockReason();
    if (blockReason) {
      toast({ title: "Action not allowed", description: blockReason, variant: "destructive" });
      return false;
    }

    const trimmed = newBaseName.trim();
    if (!trimmed) {
      toast({ title: "Invalid file name", description: "File name cannot be empty.", variant: "destructive" });
      return false;
    }
    if (INVALID_FILENAME_CHARS_REGEX.test(trimmed)) {
      toast({ title: "Invalid file name", description: 'File name cannot contain: / \\ : * ? " < > |', variant: "destructive" });
      return false;
    }

    const candidateName = `${trimmed}.${target.fileExtension}`;
    const otherNames = activeAttachments.filter(a => a.id !== attachmentId).map(a => a.fileName);
    const finalName = dedupeFileName(candidateName, otherNames);

    if (finalName === target.fileName) return true;

    setAttachments(prev => prev.map(a => a.id === attachmentId
      ? { ...a, fileName: finalName, updatedBy: currentUser.name, updatedAt: nowTimestamp() }
      : a));

    toast({ title: "Attachment renamed." });
    return true;
  }

  function handleReorderAdditionalAttachments(reorderedAdditional: Attachment[]) {
    const blockReason = getAttachmentActionBlockReason();
    if (blockReason) {
      toast({ title: "Action not allowed", description: blockReason, variant: "destructive" });
      return;
    }
    setAttachments(prev => {
      const orderMap = new Map(reorderedAdditional.map((a, i) => [a.id, i + 2]));
      return prev.map(a => orderMap.has(a.id) ? { ...a, displayOrder: orderMap.get(a.id)! } : a);
    });
    toast({ title: "Attachment order updated." });
  }

  function handleDeleteAttachment(attachmentId: string) {
    const target = activeAttachments.find(a => a.id === attachmentId);
    if (!target) return;

    if (target.attachmentType === "primary") {
      toast({ title: "Cannot delete primary attachment", description: "Set another attachment as primary before deleting this file.", variant: "destructive" });
      return;
    }
    const blockReason = getAttachmentActionBlockReason();
    if (blockReason) {
      toast({ title: "Action not allowed", description: blockReason, variant: "destructive" });
      return;
    }

    setAttachments(prev => prev.map(a => a.id === attachmentId
      ? { ...a, isDeleted: true, deletedBy: currentUser.name, deletedAt: nowTimestamp() }
      : a));

    createAttachmentAuditEvent("deleted", {
      fileName: target.fileName,
      fileType: target.fileType,
      fileSize: target.fileSize,
      attachmentType: target.attachmentType,
      source: "UI",
    });
    toast({ title: "Attachment deleted." });
  }

  function handleOpenAttachment(att: Attachment) {
    if (att.openUrl) {
      window.open(att.openUrl, "_blank", "noopener,noreferrer");
    } else {
      toast({ title: "Preview not available", description: "This sample attachment does not have a real file to open." });
    }
  }

  function handleDownloadAttachment(att: Attachment) {
    if (att.downloadUrl) {
      const link = document.createElement("a");
      link.href = att.downloadUrl;
      link.download = att.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      toast({ title: "Download not available", description: "This sample attachment does not have a real file to download." });
    }
  }

  const supplierContacts: SupplierContact[] = [
    { id: "1", name: "Sarah Johnson", role: "Accounts Receivable Manager", email: "sarah.johnson@acmecorp.com", phone: "+1 (555) 123-4567", address: "123 Business St, Dallas, TX 75001", isPrimary: true },
    { id: "2", name: "Michael Brown", role: "Sales Representative", email: "michael.brown@acmecorp.com", phone: "+1 (555) 987-6543", address: "123 Business St, Dallas, TX 75001", isPrimary: false },
  ];

  const approvalChain: ApprovalChain = {
    id: "APR-001", status: "in_progress", currentStep: 2, totalSteps: 4, startedAt: "2024-01-15 14:40:00", restartCount: 0,
    approvers: [
      { id: "apr-1", name: "John Smith", initials: "JS", role: "AP Clerk", email: "john.smith@company.com", status: "approved", approvalType: "sequential", approvalLevel: 1, stepOrder: 1, isLineLevel: false, actionDate: "2024-01-15 15:00:00", comments: "Verified invoice details", slaHours: 4, slaDeadline: "2024-01-15 18:40:00", isOverdue: false, canBypass: false, isMandatory: true },
      { id: "apr-2", name: "David Chen", initials: "DC", role: "AP Manager", email: "david.chen@company.com", status: "pending", approvalType: "sequential", approvalLevel: 2, stepOrder: 2, isLineLevel: false, slaHours: 24, slaDeadline: "2024-01-16 14:40:00", isOverdue: false, canBypass: true, isMandatory: true },
      { id: "apr-3", name: "Lisa Wang", initials: "LW", role: "IT Budget Owner", email: "lisa.wang@company.com", status: "pending", approvalType: "split", approvalLevel: 3, stepOrder: 3, isLineLevel: true, lineIds: ["1", "2"], slaHours: 48, slaDeadline: "2024-01-17 14:40:00", isOverdue: false, canBypass: false, isMandatory: true, splitGroupBy: "cost_center", splitGroupValue: "IT-Ops", splitGroupAmount: 1400.00 },
      { id: "apr-4", name: "Robert Brown", initials: "RB", role: "Project Lead", email: "robert.brown@company.com", status: "pending", approvalType: "split", approvalLevel: 3, stepOrder: 3, isLineLevel: true, lineIds: ["3"], slaHours: 48, slaDeadline: "2024-01-17 14:40:00", isOverdue: false, canBypass: true, isMandatory: true, splitGroupBy: "project", splitGroupValue: "Alpha-Redesign", splitGroupAmount: 800.00 },
      { id: "apr-5", name: "Jennifer Lee", initials: "JL", role: "Finance Director", email: "jennifer.lee@company.com", status: "pending", approvalType: "sequential", approvalLevel: 4, stepOrder: 4, isLineLevel: false, slaHours: 72, slaDeadline: "2024-01-18 14:40:00", isOverdue: false, canBypass: false, isMandatory: true, isPostSplit: true, triggerCondition: "Amount > $2,000" },
    ],
  };

  const seedComments: Comment[] = [
    { id: "1", user: "John Smith", userInitials: "JS", timestamp: "2024-01-15 15:30", content: "Price variance detected on line item #3. @Maria Garcia can you verify?", isInternal: true, mentions: ["Maria Garcia"] },
    { id: "2", user: "Maria Garcia", userInitials: "MG", timestamp: "2024-01-15 16:45", content: "Contacted supplier. Price increase confirmed due to supply chain issues.", isInternal: true, mentions: [] },
    { id: "3", user: "Sarah Johnson", userInitials: "SJ", timestamp: "2024-01-16 09:15", content: "Price justification letter attached.", isInternal: false, mentions: [] },
  ];
  const [comments, setComments] = useState<Comment[]>(seedComments);

  const [commentAuditEvents, setCommentAuditEvents] = useState<{ timestamp: string; event: string; user: string; color: string }[]>(
    seedComments.map(c => {
      const label = c.isInternal ? 'Internal Note' : 'Supplier Message';
      const excerpt = c.content.length > 80 ? c.content.slice(0, 80) + '…' : c.content;
      return { timestamp: c.timestamp, event: `${label} added: "${excerpt}"`, user: c.user, color: 'text-blue-600' };
    })
  );

  const baseAuditTrail: AuditEvent[] = mockOverride?.auditTrail ?? [
    { timestamp: "2024-01-15 14:35:22", event: "Document Received via Email", user: "System", icon: Mail, color: "text-blue-600" },
    { 
      timestamp: "2024-01-15 14:35:24", 
      event: "Document Intelligence - OCR", 
      user: "AI Agent", 
      icon: Bot, 
      color: "text-purple-600", 
      agentActions: [{
        agentName: "Document Intelligence Agent",
        agentType: "extraction",
        action: "Extract invoice data from PDF",
        timestamp: "2024-01-15 14:35:24",
        duration: "2.3s",
        status: "completed",
        thoughtProcess: [
          { phase: "perceive", thought: "Received PDF document via email ingestion pipeline", details: "File: invoice_acme_jan2024.pdf (1.2MB)" },
          { phase: "analyze", thought: "Detected document type: Commercial Invoice", details: "Template match confidence: 94% (Acme Corp standard template)" },
          { phase: "analyze", thought: "Applied OCR engine with multi-language support", details: "OCR confidence: 99.2%, Language: English" },
          { phase: "reason", thought: "Identified 47 extractable fields across header, line items, and tax sections", details: "Header: 12 fields, Lines: 28 fields, Tax: 7 fields" },
          { phase: "decide", thought: "All critical fields extracted with high confidence - proceeding to validation", details: "Invoice #, Amount, Supplier ID, PO Reference all validated" },
          { phase: "act", thought: "Created structured invoice record and triggered next pipeline stage" }
        ],
        decision: "Successfully extracted with high confidence",
        decisionReasoning: "All mandatory fields extracted above 95% confidence threshold. No manual review required.",
        confidence: 97,
        confidenceThreshold: 85,
        dataPointsExamined: [
          { label: "Document Number", value: "INV-2024-0042", source: "Header Region" },
          { label: "Supplier", value: "Acme Corporation", source: "Header Region" },
          { label: "Total Amount", value: "$2,450.00", source: "Footer Region" },
          { label: "Line Items", value: "4 items detected", source: "Table Region" },
          { label: "Tax Summary", value: "2 tax lines", source: "Tax Region" }
        ],
        rulesApplied: [
          { ruleId: "EXT-001", ruleName: "Mandatory Field Validation", result: "pass" },
          { ruleId: "EXT-002", ruleName: "Amount Consistency Check", result: "pass" },
          { ruleId: "EXT-003", ruleName: "Supplier ID Lookup", result: "pass" }
        ],
        humanInterventionRequired: false
      }]
    },
    { 
      timestamp: "2024-01-15 14:35:27", 
      event: "3-Way Match Validation", 
      user: "Matching Agent", 
      icon: Target, 
      color: "text-cyan-600", 
      agentActions: [{
        agentName: "Matching Specialist Agent",
        agentType: "matching",
        action: "Perform 3-way match against PO and GRN",
        timestamp: "2024-01-15 14:35:27",
        duration: "1.8s",
        status: "completed",
        thoughtProcess: [
          { phase: "perceive", thought: "Retrieved Purchase Order PO-2024-1523 from synced master data", details: "PO Status: Open, 3 line items, Total: $1,950.00 (Last sync: 2 hours ago)" },
          { phase: "perceive", thought: "Retrieved Goods Receipt GRN-2024-0832 from synced master data", details: "GRN Status: Complete, All items received (Synced via SAP ERP Connector)" },
          { phase: "analyze", thought: "Comparing invoice quantities against PO and GRN", details: "Line 10: 2 EA (Match), Line 20: 4 EA (Match), Line 30: 10 EA (Match)" },
          { phase: "analyze", thought: "Comparing invoice unit prices against PO", details: "Line 10: $400 vs $400 (Match), Line 20: $150 vs $150 (Match), Line 30: $80 vs $55 (VARIANCE)" },
          { phase: "reason", thought: "Detected price variance on Line 30: Invoice $80/EA vs PO $55/EA", details: "Variance: +$25/EA (+45.45%), Total impact: +$250.00" },
          { phase: "decide", thought: "Flagging invoice for Price Variance exception", details: "Variance exceeds tolerance threshold of 5%" },
          { phase: "act", thought: "Created exception record and routing to exception workflow" }
        ],
        decision: "Price Variance Exception Detected",
        decisionReasoning: "Line 30 unit price ($80.00) exceeds PO price ($55.00) by 45.45%, which is above the configured 5% tolerance. Requires manager approval per policy AP-VAR-001.",
        confidence: 94,
        confidenceThreshold: 90,
        dataPointsExamined: [
          { label: "PO Number", value: "PO-2024-1523", source: "Alevate AP (Synced)" },
          { label: "GRN Reference", value: "GRN-2024-0832", source: "Alevate AP (Synced)" },
          { label: "Quantity Match", value: "100% (16/16 units)", source: "Calculated" },
          { label: "Price Match", value: "66.7% (2/3 lines)", source: "Calculated" },
          { label: "Variance Amount", value: "+$250.00", source: "Calculated" }
        ],
        rulesApplied: [
          { ruleId: "MAT-001", ruleName: "Quantity Tolerance Check (±2%)", result: "pass" },
          { ruleId: "MAT-002", ruleName: "Price Tolerance Check (±5%)", result: "fail" },
          { ruleId: "MAT-003", ruleName: "GRN Existence Validation", result: "pass" },
          { ruleId: "MAT-004", ruleName: "PO Line Coverage Check", result: "pass" }
        ],
        humanInterventionRequired: false
      }]
    },
    { 
      timestamp: "2024-01-15 14:35:30", 
      event: "GL Coding & Allocation", 
      user: "Coding Agent", 
      icon: Calculator, 
      color: "text-purple-600", 
      agentActions: [{
        agentName: "Coding Allocation Agent",
        agentType: "coding",
        action: "Assign GL accounts and cost allocations",
        timestamp: "2024-01-15 14:35:30",
        duration: "1.2s",
        status: "completed",
        thoughtProcess: [
          { phase: "perceive", thought: "Retrieved default coding from synced PO master data", details: "3 PO lines with pre-defined GL/CC assignments (Synced via SAP Connector)" },
          { phase: "perceive", thought: "Loaded GL Chart of Accounts and Cost Center hierarchy from Alevate AP", details: "1,247 GL Accounts, 856 Cost Centers synced (Last sync: 4 hours ago)" },
          { phase: "analyze", thought: "Analyzing line item descriptions for category classification", details: "IT Equipment (Lines 10, 20, 30), Service (Line 40)" },
          { phase: "reason", thought: "Line 40 (Shipping) is non-PO - applying learned allocation pattern from agent training", details: "Agent Config: Auto-allocate freight to receiving cost center based on 94% historical accuracy" },
          { phase: "decide", thought: "Applying split allocation to Line 10 based on department usage pattern", details: "50% IT Dept (CC-4100), 50% Finance (CC-5200) - based on laptop recipients from historical data" },
          { phase: "act", thought: "All 4 lines coded successfully with GL and Cost Center assignments" },
          { phase: "learn", thought: "Recorded successful coding pattern for future reference", details: "Pattern ID: COD-PAT-0892 added to agent training set" }
        ],
        decision: "Coding completed - All lines allocated using learned patterns",
        decisionReasoning: "3 PO lines inherited coding from synced purchase order data. Line 40 (Miscellaneous) auto-allocated using historical pattern with 94% confidence from agent configuration.",
        confidence: 88,
        confidenceThreshold: 85,
        dataPointsExamined: [
          { label: "PO-Linked Lines", value: "3 of 4", source: "Invoice" },
          { label: "GL Accounts", value: "3 unique", source: "Alevate AP (Synced CoA)" },
          { label: "Cost Centers", value: "4 allocated", source: "Alevate AP (Synced CC Master)" },
          { label: "Historical Patterns", value: "23 similar documents", source: "Agent Learning DB" }
        ],
        rulesApplied: [
          { ruleId: "COD-001", ruleName: "PO Line Inheritance", result: "pass" },
          { ruleId: "COD-002", ruleName: "Non-PO Auto-Coding", result: "warning" },
          { ruleId: "COD-003", ruleName: "Project WBS Validation", result: "pass" }
        ],
        humanInterventionRequired: false
      }]
    },
    { 
      timestamp: "2024-01-15 14:36:00", 
      event: "Exception Auto-Resolution Attempted", 
      user: "Exception Agent", 
      icon: AlertTriangle, 
      color: "text-amber-600", 
      agentActions: [{
        agentName: "Exception Resolution Agent",
        agentType: "validation",
        action: "Analyze, classify, and attempt auto-fix of exception",
        timestamp: "2024-01-15 14:36:00",
        duration: "1.4s",
        status: "completed",
        thoughtProcess: [
          { phase: "perceive", thought: "Received exception flag from Matching Agent", details: "Exception Type: Price Variance +45.45%, Severity: Medium" },
          { phase: "perceive", thought: "Loaded supplier pricing history from Alevate AP", details: "Acme Corp: 847 documents processed, 12 price variances in past 12 months" },
          { phase: "analyze", thought: "Searching for price justification patterns in historical data", details: "Found 3 similar variances in past 90 days - all approved with 'Market Price Adjustment' reason" },
          { phase: "analyze", thought: "Checking synced contract and pricing agreement master data", details: "No active price agreement found in Alevate AP (Last sync: 6 hours ago)" },
          { phase: "reason", thought: "Agent prompt config: 'Auto-approve price variances ≤10% for trusted suppliers with consistent approval history'", details: "Current variance (45.45%) exceeds auto-fix threshold (10%)" },
          { phase: "reason", thought: "Historical pattern analysis: Similar variances consistently approved - suggests systematic price increase", details: "Approval rate for similar exceptions: 100% (3/3)" },
          { phase: "decide", thought: "Cannot auto-fix: Variance exceeds agent's autonomous resolution limit", details: "Agent behavior config restricts auto-approval to ≤10% variance. Escalating with recommendation." },
          { phase: "act", thought: "Created exception with AI recommendation for human approver", details: "Recommendation: Approve based on historical pattern + request supplier price agreement update" }
        ],
        decision: "Exception requires human approval - AI recommendation attached",
        decisionReasoning: "Variance (45.45%) exceeds agent's autonomous resolution threshold (10%) per agent configuration. However, historical pattern shows 100% approval rate for similar exceptions from this supplier. Recommendation: Approve and request updated price agreement.",
        confidence: 92,
        confidenceThreshold: 95,
        dataPointsExamined: [
          { label: "Exception Type", value: "Price Variance +45.45%", source: "Matching Agent" },
          { label: "Historical Approvals", value: "3/3 (100%)", source: "Alevate AP Analytics" },
          { label: "Supplier Trust Score", value: "94/100", source: "Alevate AP Supplier Master" },
          { label: "Contract Status", value: "No active agreement", source: "Alevate AP (Synced)" },
          { label: "Agent Auto-Fix Limit", value: "≤10% variance", source: "Agent Configuration" }
        ],
        rulesApplied: [
          { ruleId: "EXC-001", ruleName: "Exception Classification", result: "pass" },
          { ruleId: "EXC-002", ruleName: "Auto-Resolution Eligibility", result: "fail" },
          { ruleId: "EXC-003", ruleName: "Historical Pattern Match", result: "pass" },
          { ruleId: "EXC-004", ruleName: "AI Recommendation Generation", result: "pass" }
        ],
        humanInterventionRequired: false
      }]
    },
    { 
      timestamp: "2024-01-15 14:38:00", 
      event: "Auto-Approval Evaluation", 
      user: "Approval Agent", 
      icon: Shield, 
      color: "text-green-600", 
      agentActions: [{
        agentName: "Auto-Approval Agent",
        agentType: "approval",
        action: "Evaluate eligibility for autonomous approval",
        timestamp: "2024-01-15 14:38:00",
        duration: "0.6s",
        status: "human_required",
        thoughtProcess: [
          { phase: "perceive", thought: "Loaded approval policies and thresholds from Alevate AP", details: "Policy: AP-AUTO-001, Last updated: 2024-01-10" },
          { phase: "perceive", thought: "Retrieved supplier tier from synced Supplier Master", details: "Acme Corp: Tier 2 Supplier, Trust Score: 94/100" },
          { phase: "analyze", thought: "Evaluating invoice against auto-approval criteria", details: "Invoice Amount: $2,450.00 vs Tier 2 Auto-Approve Limit: $1,000" },
          { phase: "analyze", thought: "Checking exception resolution status", details: "Active exception: Price Variance (+45.45%) - pending human decision" },
          { phase: "reason", thought: "Agent behavior config: 'Require human approval for documents with unresolved exceptions'", details: "Exception not auto-resolved by Exception Agent - human decision required" },
          { phase: "reason", thought: "Checking if agent can auto-approve post-exception-resolution", details: "If exception approved by human, invoice still exceeds Tier 2 auto-approval limit" },
          { phase: "decide", thought: "Invoice requires human approval workflow", details: "Confidence below autonomous action threshold due to exception + amount" }
        ],
        decision: "Auto-approval NOT eligible - Human approval required",
        decisionReasoning: "Two blocking conditions: (1) Invoice amount $2,450 exceeds Tier 2 auto-approval limit of $1,000, (2) Unresolved price variance exception requires human judgment. Agent confidence (72%) below autonomous approval threshold (95%).",
        confidence: 72,
        confidenceThreshold: 95,
        dataPointsExamined: [
          { label: "Invoice Amount", value: "$2,450.00", source: "Invoice" },
          { label: "Auto-Approve Limit", value: "$1,000.00", source: "Alevate AP Policy" },
          { label: "Exception Status", value: "Unresolved", source: "Exception Agent" },
          { label: "Supplier Tier", value: "Tier 2", source: "Alevate AP Supplier Master" },
          { label: "Supplier Trust Score", value: "94/100", source: "Alevate AP Supplier Master" }
        ],
        rulesApplied: [
          { ruleId: "AUT-001", ruleName: "Amount Threshold Check", result: "fail" },
          { ruleId: "AUT-002", ruleName: "Exception-Free Check", result: "fail" },
          { ruleId: "AUT-003", ruleName: "Supplier Trust Score", result: "pass" },
          { ruleId: "AUT-004", ruleName: "Agent Confidence Threshold", result: "fail" }
        ],
        humanInterventionRequired: true,
        humanInterventionReason: "Agent confidence (72%) below autonomous approval threshold (95%). Human review required to: (1) Approve/reject price variance exception, (2) Authorize payment above auto-approval limit."
      }]
    },
    { 
      timestamp: "2024-01-15 14:40:12", 
      event: "Approval Workflow Initiated", 
      user: "Routing Agent", 
      icon: Users, 
      color: "text-blue-600", 
      agentActions: [{
        agentName: "Workflow Routing Agent",
        agentType: "routing",
        action: "Determine approval chain and route invoice",
        timestamp: "2024-01-15 14:40:12",
        duration: "1.1s",
        status: "completed",
        thoughtProcess: [
          { phase: "perceive", thought: "Loaded Delegation of Authority matrix from Alevate AP", details: "DoA Matrix v3.2, Last sync: 1 day ago, 47 approval tiers configured" },
          { phase: "perceive", thought: "Retrieved organizational hierarchy from synced HR master data", details: "Company: ACME Holdings, Entity: US Operations, 12 cost center owners mapped" },
          { phase: "analyze", thought: "Determining approval level based on invoice amount", details: "Invoice $2,450 → DoA Level 2 ($1,000-$5,000) requires AP Manager + Budget Owner" },
          { phase: "analyze", thought: "Applying exception-based routing rules from agent configuration", details: "Agent Config: Price Variance exceptions require Finance Director sign-off when > $2,000" },
          { phase: "analyze", thought: "Checking for split approval requirements based on cost allocation", details: "Multi-cost-center allocation detected (3 CCs) - parallel approval may apply per agent behavior settings" },
          { phase: "reason", thought: "Building 4-step approval chain with parallel split at step 3", details: "Step 1: AP Clerk (verified), Step 2: AP Manager, Step 3: Budget Owners (parallel), Step 4: Finance Director" },
          { phase: "reason", thought: "Checking approver availability from synced calendar/OOO data", details: "Sarah Johnson (AP Manager) available, John Chen (Budget Owner CC-4100) OOO - fallback to Lisa Park" },
          { phase: "decide", thought: "Approval chain configured with fallback substitutions applied", details: "SLA: 24 hours per step, Escalation: Auto-remind at 80% SLA" },
          { phase: "act", thought: "Document routed to approval queue and notifications sent via email + mobile push" }
        ],
        decision: "4-step approval chain initiated with fallback approvers",
        decisionReasoning: "Based on invoice amount ($2,450), exception type (Price Variance), and multi-department allocation from synced master data. DoA Level 2 with Finance Director escalation per agent routing configuration. Fallback approver substituted for OOO budget owner.",
        confidence: 98,
        confidenceThreshold: 90,
        dataPointsExamined: [
          { label: "Invoice Amount", value: "$2,450.00", source: "Invoice" },
          { label: "DoA Threshold", value: "L2: $1,000-$5,000", source: "Alevate AP Policy Matrix" },
          { label: "Exception Type", value: "Price Variance", source: "Exception Agent" },
          { label: "Cost Centers", value: "3 departments", source: "Invoice Line Allocations" },
          { label: "Approver Availability", value: "1 substitution", source: "Alevate AP (Synced Calendar)" },
          { label: "Org Hierarchy", value: "US Operations", source: "Alevate AP (Synced HR)" }
        ],
        rulesApplied: [
          { ruleId: "RTE-001", ruleName: "DoA Level Determination", result: "pass" },
          { ruleId: "RTE-002", ruleName: "Exception-Based Routing", result: "pass" },
          { ruleId: "RTE-003", ruleName: "Split Approval Logic", result: "pass" },
          { ruleId: "RTE-004", ruleName: "Fallback Approver Check", result: "pass" },
          { ruleId: "RTE-005", ruleName: "Notification Delivery", result: "pass" }
        ],
        humanInterventionRequired: false
      }]
    },
    { timestamp: "2024-01-15 15:00:00", event: "Approved by John Smith (AP Clerk)", user: "John Smith", icon: CheckCircle, color: "text-green-600" },
    { timestamp: "2024-01-16 09:15:00", event: "Price Justification Attached", user: "Sarah Johnson", icon: Paperclip, color: "text-gray-600" },
  ];

  const auditTrail: AuditEvent[] = [
    ...baseAuditTrail,
    ...extraAuditEvents.map(e => ({ ...e, icon: Paperclip })),
    ...commentAuditEvents.map(e => ({ ...e, icon: MessageSquare })),
  ];

  const processingMode = aiMode;

  const aiJourney: JourneyStep[] = [
    { id: "capture", step: "Capture", agentName: "AI Capture", status: "completed", timestamp: "2024-01-15 14:35", duration: "0.8s", description: "Document received via email", icon: Mail },
    { id: "cleanse", step: "Cleanse", agentName: "Ingestion Quality", status: "completed", timestamp: "2024-01-15 14:35", duration: "2.3s", description: "OCR \u00b7 97% confidence", icon: FileText },
    { id: "enrich", step: "Enrich", agentName: "Master Data", status: "completed", timestamp: "2024-01-15 14:35", duration: "0.4s", description: "Supplier + PO validated", icon: Database },
    { id: "screen", step: "Screen", agentName: "Fraud Detector", status: "completed", timestamp: "2024-01-15 14:35", duration: "0.3s", description: "No fraud signals", icon: Shield },
    { id: "tax", step: "Tax Check", agentName: "Tax Intelligence", status: "completed", timestamp: "2024-01-15 14:35", duration: "0.6s", description: "2 tax lines validated", icon: Calculator },
    { id: "match", step: "Match", agentName: "Matching Specialist", status: "completed", timestamp: "2024-01-15 14:35", duration: "1.8s", description: "3-way match \u00b7 Variance +45.45%", icon: Target },
    { id: "code", step: "Code", agentName: "GL Auto-Coder", status: "completed", timestamp: "2024-01-15 14:35", duration: "1.2s", description: "4 lines coded", icon: FileCheck },
    { id: "validate", step: "Validate", agentName: "Tax & Reg.", status: "completed", timestamp: "2024-01-15 14:36", duration: "0.5s", description: "Regulatory checks passed", icon: CheckCircle },
    { id: "resolve", step: "Resolve", agentName: "Exception Resolver", status: "exception", timestamp: "2024-01-15 14:36", duration: "1.4s", description: "Variance exceeds limit \u00b7 Human required", icon: AlertTriangle },
    { id: "approve", step: "Approve", agentName: "Approval Agent", status: "current", timestamp: "2024-01-15 14:40", duration: "\u2014", description: "Step 2 of 4 \u00b7 Awaiting AP Manager", icon: Users },
    { id: "post", step: "Post to ERP", agentName: "ERP Posting", status: "pending", description: "Pending approval", icon: Building2 },
  ];

  const rulesOnlyJourney: JourneyStep[] = [
    { id: "validation", step: "Validation", status: "completed", timestamp: "2024-01-15 14:30", description: "3 rules \u00b7 All passed", icon: FileCheck },
    { id: "match", step: "Matching", status: "completed", timestamp: "2024-01-15 14:31", description: "1 rule \u00b7 PO match validated", icon: Target },
    { id: "coding", step: "Coding", status: "completed", timestamp: "2024-01-15 14:32", description: "1 rule \u00b7 GL coded from PO", icon: Calculator },
    { id: "variance", step: "Variance", status: "exception", timestamp: "2024-01-15 14:33", description: "1 rule failed \u00b7 Price +24%", icon: AlertTriangle },
    { id: "autoapproval", step: "Auto-Approval", status: "completed", timestamp: "2024-01-15 14:34", description: "1 rule \u00b7 Not eligible", icon: Shield },
    { id: "routing", step: "Approval Routing", status: "current", timestamp: "2024-01-15 14:35", description: "Step 1 of 2 \u00b7 Awaiting AP Manager", icon: Users },
  ];

  const aiAgentsJourney: JourneyStep[] = [
    { id: "capture", step: "Capture", agentName: "AI Capture", status: "completed", timestamp: "2024-03-18 10:05", duration: "0.3s", description: "Portal submission received", icon: Mail },
    { id: "cleanse", step: "Cleanse", agentName: "Ingestion Quality", status: "completed", timestamp: "2024-03-18 10:05", duration: "1.1s", description: "All fields validated \u00b7 99%", icon: FileText },
    { id: "enrich", step: "Enrich", agentName: "Master Data", status: "completed", timestamp: "2024-03-18 10:05", duration: "0.2s", description: "Tier 1 supplier confirmed", icon: Database },
    { id: "screen", step: "Screen", agentName: "Fraud Detector", status: "completed", timestamp: "2024-03-18 10:05", duration: "0.2s", description: "Clean \u00b7 No signals", icon: Shield },
    { id: "tax", step: "Tax Check", agentName: "Tax Intelligence", status: "completed", timestamp: "2024-03-18 10:05", duration: "0.3s", description: "Tax validated", icon: Calculator },
    { id: "match", step: "Match", agentName: "Matching Specialist", status: "completed", timestamp: "2024-03-18 10:05", duration: "0.9s", description: "2-way match \u00b7 100%", icon: Target },
    { id: "code", step: "Code", agentName: "GL Auto-Coder", status: "completed", timestamp: "2024-03-18 10:05", duration: "0.7s", description: "2 lines coded from contract", icon: FileCheck },
    { id: "validate", step: "Validate", agentName: "Tax & Reg.", status: "completed", timestamp: "2024-03-18 10:05", duration: "0.3s", description: "All checks passed", icon: CheckCircle },
    { id: "resolve", step: "Resolve", agentName: "Exception Resolver", status: "completed", timestamp: "2024-03-18 10:05", duration: "0.2s", description: "No exceptions", icon: CheckCircle },
    { id: "approve", step: "Approve", agentName: "Approval Agent", status: "completed", timestamp: "2024-03-18 10:05", duration: "0.4s", description: "Auto-approved \u00b7 99% confidence", icon: CheckCircle },
    { id: "post", step: "Post to ERP", agentName: "ERP Posting", status: "completed", timestamp: "2024-03-18 10:05", duration: "0.5s", description: "Posted to SAP", icon: Building2 },
  ];

  const invoiceJourney = processingMode === "rules-only" ? rulesOnlyJourney : processingMode === "ai-agents" ? aiAgentsJourney : aiJourney;

  const toggleAgentAction = (timestamp: string) => {
    setExpandedAgentActions(prev => prev.includes(timestamp) ? prev.filter(t => t !== timestamp) : [...prev, timestamp]);
  };

  const filteredLineItems = lineItems;


  const getPriorityBadge = () => {
    if (invoice.isExpress) {
      return <Badge className="bg-orange-500 text-white" data-testid="badge-express"><Flame className="h-3 w-3 mr-1" />Express</Badge>;
    }
    if (invoice.priority === "urgent") {
      return <Badge variant="destructive" data-testid="badge-priority"><AlertTriangle className="h-3 w-3 mr-1" />Urgent</Badge>;
    }
    if (invoice.priority === "high") {
      return <Badge className="bg-amber-500 text-white" data-testid="badge-priority"><Star className="h-3 w-3 mr-1" />High Priority</Badge>;
    }
    return null;
  };

  return (
    <div className="flex flex-col h-full">
      {activeUsers.length > 0 && (
        <div className="bg-blue-50 dark:bg-blue-950/30 border-b border-blue-200 dark:border-blue-800 px-6 py-2" data-testid="banner-active-users">
          <div className="container mx-auto flex items-center justify-between gap-4 flex-wrap">
            {/* Left: Active Users */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 text-blue-700 dark:text-blue-300">
                <Eye className="h-4 w-4" />
                <span className="text-sm font-medium">Active:</span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {activeUsers.map((user) => {
                  const pillClass = user.action === "locked"
                    ? "bg-red-100 dark:bg-red-900/30 border border-red-200"
                    : user.action === "approving"
                    ? "bg-amber-100 dark:bg-amber-900/30 border border-amber-200"
                    : "bg-blue-100 dark:bg-blue-900/30 border border-blue-200";
                  const labelClass = user.action === "locked"
                    ? "bg-red-200 text-red-700 dark:bg-red-800 dark:text-red-200"
                    : user.action === "approving"
                    ? "bg-amber-200 text-amber-700 dark:bg-amber-800 dark:text-amber-200"
                    : "bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300";
                  return (
                    <Tooltip key={user.id}>
                      <TooltipTrigger asChild>
                        <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full ${pillClass}`}>
                          <Avatar className="h-5 w-5">
                            <AvatarFallback className="text-[10px] bg-blue-500 text-white">{user.initials}</AvatarFallback>
                          </Avatar>
                          <span className="text-xs font-medium text-foreground">{user.name}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${labelClass}`}>{user.action}</span>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{user.name} is {user.action} this document</p>
                        <p className="text-xs text-muted-foreground">Since {user.since}</p>
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
            </div>

            {/* Right: Lock Status */}
            <div className="flex items-center gap-2" data-testid="lock-status">
              {lockState.state === "unlocked" && (
                <>
                  <Lock className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                  <span className="text-xs text-muted-foreground">Available for action</span>
                </>
              )}
              {lockState.state === "locked-by-me" && (
                <>
                  <Lock className="h-4 w-4" style={{ color: "#FA1468" }} />
                  <span className="text-xs font-medium" style={{ color: "#FA1468" }}>You have this document locked</span>
                  <Button variant="outline" size="sm" className="h-7 text-xs" onClick={handleReleaseLock} data-testid="button-release-lock">
                    Release Lock
                  </Button>
                </>
              )}
              {lockState.state === "locked-by-other" && (
                <div className="flex items-center gap-2 flex-wrap">
                  <Lock className="h-4 w-4 text-amber-500" />
                  <span className="text-xs text-amber-700 dark:text-amber-400 font-medium">
                    {lockState.firstName} is reviewing · locked {lockState.minutesAgo}m ago
                  </span>
                  {lockState.minutesAgo > 15 && (
                    <span className="text-xs text-destructive font-medium">Lock may be inactive</span>
                  )}
                  {lockState.minutesAgo > 15 ? (
                    <Button variant="outline" size="sm" className="h-7 text-xs" onClick={handleTakeOverLock} data-testid="button-takeover-lock">
                      Take Over Lock
                    </Button>
                  ) : (
                    <Button variant="outline" size="sm" className="h-7 text-xs" onClick={handleRequestAccess} data-testid="button-request-access">
                      Request Access
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="border-b bg-background sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between relative">
            <div className="flex items-center gap-4">
              <Link href="/invoices">
                <Button variant="ghost" size="icon" data-testid="button-back"><ArrowLeft className="h-4 w-4" /></Button>
              </Link>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl font-semibold" data-testid="text-invoice-number">{invoice.invoiceNumber}</h1>
                  <Badge variant={invoice.status === "Exception" ? "destructive" : "default"} data-testid="badge-status">{invoice.status}</Badge>
                  {invoice.exceptionType && <Badge variant="outline" className="text-destructive border-destructive" data-testid="badge-exception-type">{invoice.exceptionType}</Badge>}
                  {getPriorityBadge()}
                </div>
                <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground flex-wrap">
                  <Building2 className="h-3.5 w-3.5" />
                  <span data-testid="text-supplier-name">{invoice.supplierName}</span>
                  <span className="text-muted-foreground/40">|</span>
                  <span className="font-mono text-xs flex items-center gap-1" data-testid="text-supplier-id-header">
                    {invoice.supplierId}
                    <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => navigator.clipboard.writeText(invoice.supplierId)} data-testid="button-copy-supplier-id">
                      <Copy className="h-3 w-3" />
                    </Button>
                  </span>
                  <span className="text-muted-foreground/40">&middot;</span>
                  <span className="font-medium text-foreground">{formatCurrency(invoice.totalGrossAmount, invoice.currency)}</span>
                  <span className="text-muted-foreground/40">&middot;</span>
                  <span className={isOverdue(invoice.dueDate) ? "text-destructive font-medium" : ""} data-testid="text-header-due">
                    Due {new Date(invoice.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    {isOverdue(invoice.dueDate) ? " · Overdue" : ""}
                  </span>
                </div>
              </div>
            </div>
            <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="sm" disabled={!prevInvoice} onClick={() => prevInvoice && navigate(`/invoices/${prevInvoice.id}?tab=${activeTab}&auditMode=${auditViewMode}`)} data-testid="button-prev-invoice">
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{prevInvoice ? `Previous: ${prevInvoice.invoiceNumber}` : "No previous invoice"}</TooltipContent>
              </Tooltip>
              <span className="text-sm text-muted-foreground">{currentIndex + 1} of {invoiceList.length}</span>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="sm" disabled={!nextInvoice} onClick={() => nextInvoice && navigate(`/invoices/${nextInvoice.id}?tab=${activeTab}&auditMode=${auditViewMode}`)} data-testid="button-next-invoice">
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{nextInvoice ? `Next: ${nextInvoice.invoiceNumber}` : "No next invoice"}</TooltipContent>
              </Tooltip>
            </div>
            <div className="flex items-center gap-2">
              <Button variant={showDocumentViewer ? "default" : "outline"} size="sm" onClick={() => setShowDocumentViewer(!showDocumentViewer)} data-testid="button-toggle-document">
                {showDocumentViewer ? <PanelLeftClose className="h-4 w-4 mr-2" /> : <PanelLeft className="h-4 w-4 mr-2" />}
                {showDocumentViewer ? "Hide source document" : "View source document"}
              </Button>
              <Link href={`/invoices/${invoiceId}/analyze`}>
                <Button variant="outline" size="sm" data-testid="button-analyze"><FileText className="h-4 w-4 mr-2" />Analyze</Button>
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" data-testid="button-export"><Download className="h-4 w-4 mr-2" />Export <ChevronDown className="h-3 w-3 ml-1" /></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem data-testid="menu-export-pdf" onClick={handleExportSummaryPDF}><FileText className="h-4 w-4 mr-2" />Export Summary (PDF)</DropdownMenuItem>
                  <DropdownMenuItem data-testid="menu-export-csv" onClick={handleExportSummaryCSV}><FileSpreadsheet className="h-4 w-4 mr-2" />Export Summary (CSV)</DropdownMenuItem>
                  <DropdownMenuItem data-testid="menu-export-audit-csv" disabled className="opacity-40 cursor-not-allowed"><History className="h-4 w-4 mr-2" />Export Audit Trail (CSV)</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem data-testid="menu-generate-audit-packet" onClick={() => setShowAuditPacketModal(true)}><Package className="h-4 w-4 mr-2" />Generate Audit Packet</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>

      <div className="border-b bg-background">
        <div className="flex items-center gap-0 px-6 overflow-x-auto">
          {[
            { id:"summary",     label:"Summary",           icon:Receipt },
            { id:"details",     label:"Document Details",    icon:FileText },
            { id:"lines",       label:"Line Items",         icon:List },
            { id:"tax",         label:"Tax Summary",        icon:Calculator },
            { id:"charges",     label:"Other Charges",      icon:DollarSign },
            { id:"attachments", label:"Attachments",        icon:Paperclip },
            { id:"contacts",    label:"Supplier Contacts",  icon:Contact },
            { id:"approvals",   label:"Approvals",          icon:Workflow },
            { id:"comments",    label:"Comments",           icon:MessageSquare },
            { id:"audit",       label:"Audit Trail",        icon:History },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              data-testid={`tab-${tab.id}`}
              className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap
                ${activeTab === tab.id
                  ? "border-[#FA1468] text-foreground bg-[#FA1468]/5"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50"}`}
            >
              <tab.icon className="h-3.5 w-3.5" />
              {tab.label}
              {tab.id === "lines" && (
                <span className="ml-1 text-[10px] bg-muted text-muted-foreground rounded-full px-1.5 py-0.5">
                  {filteredLineItems.length}
                </span>
              )}
              {tab.id === "attachments" && (
                <span className="ml-1 text-[10px] bg-muted text-muted-foreground rounded-full px-1.5 py-0.5">
                  {attachments.length}
                </span>
              )}
              {tab.id === "comments" && (
                <span className="ml-1 text-[10px] bg-muted text-muted-foreground rounded-full px-1.5 py-0.5">
                  {comments.length}
                </span>
              )}
              {tab.id === "approvals" && (
                <span className="ml-1 text-[10px] bg-primary/10 text-primary rounded-full px-1.5 py-0.5">
                  {approvalChain.currentStep}/{approvalChain.totalSteps}
                </span>
              )}
              {tab.id === "audit" && (
                <span className="ml-1 text-[10px] bg-muted text-muted-foreground rounded-full px-1.5 py-0.5">
                  {auditTrail.length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {invoice.invoiceNumber === "INV-2024-0917" && invoice.status === "On Hold" && (
        <div className="flex items-center justify-between gap-4 px-6 py-2.5 bg-amber-50 dark:bg-amber-950/20 border-b border-amber-200 dark:border-amber-800 flex-shrink-0" data-testid="bar-on-hold">
          <div className="flex items-center gap-2 text-sm text-amber-800 dark:text-amber-300 flex-wrap">
            <Pause className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <span className="font-medium">On Hold — Supplier Investigation</span>
            <span className="text-amber-600/70 dark:text-amber-400/70">&middot;</span>
            <span className="text-amber-700 dark:text-amber-400" data-testid="text-hold-reason">
              Blocked by Business Rule "Line Total Mismatch Check" (Block Document Processing). No further processing or payment will occur until the hold is resolved.
            </span>
            <span className="text-amber-600/70 dark:text-amber-400/70">&middot;</span>
            <span className="flex items-center gap-1.5">
              <Avatar className="h-5 w-5">
                <AvatarFallback className="text-[9px] bg-amber-200 text-amber-800">{invoice.currentAssignee.split(' ').map(n => n[0]).join('')}</AvatarFallback>
              </Avatar>
              <span className="text-amber-700 dark:text-amber-400" data-testid="text-hold-assignee">{invoice.currentAssignee}</span>
            </span>
          </div>
        </div>
      )}

      {invoice.invoiceNumber === "INV-2024-0918" && invoice.status === "Needs Review" && (
        <div className="flex items-center justify-between gap-4 px-6 py-2.5 bg-amber-50 dark:bg-amber-950/20 border-b border-amber-200 dark:border-amber-800 flex-shrink-0" data-testid="bar-needs-review">
          <div className="flex items-center gap-2 text-sm text-amber-800 dark:text-amber-300 flex-wrap">
            <Flag className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <span className="font-medium">Needs Review — Missing Required Field</span>
            <span className="text-amber-600/70 dark:text-amber-400/70">&middot;</span>
            <span className="text-amber-700 dark:text-amber-400" data-testid="text-review-reason">
              Project Code Is Empty &middot; Flagged by Business Rule "Validate Project Code" (Flag for Review). Awaiting AP review before processing can continue.
            </span>
            <span className="text-amber-600/70 dark:text-amber-400/70">&middot;</span>
            <span className="flex items-center gap-1.5">
              <Avatar className="h-5 w-5">
                <AvatarFallback className="text-[9px] bg-amber-200 text-amber-800">{invoice.currentAssignee.split(' ').map(n => n[0]).join('')}</AvatarFallback>
              </Avatar>
              <span className="text-amber-700 dark:text-amber-400" data-testid="text-review-assignee">{invoice.currentAssignee} (User Group)</span>
            </span>
          </div>
        </div>
      )}

      {invoice.invoiceNumber === "INV-2024-0919" && (
        <div className="flex items-center justify-between gap-4 px-6 py-2.5 bg-amber-50 dark:bg-amber-950/20 border-b border-amber-200 dark:border-amber-800 flex-shrink-0" data-testid="bar-warning-note">
          <div className="flex items-center gap-2 text-sm text-amber-800 dark:text-amber-300 flex-wrap">
            <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <span className="font-medium">Warning Note</span>
            <span className="text-amber-600/70 dark:text-amber-400/70">&middot;</span>
            <span className="text-amber-700 dark:text-amber-400" data-testid="text-warning-note">
              Warning added by Business Rule "Validate Invoice Date Age". Document date is older than the configured threshold. Please review before posting.
            </span>
            <span className="text-amber-600/70 dark:text-amber-400/70">&middot;</span>
            <span className="text-amber-700 dark:text-amber-400" data-testid="text-warning-note-impact">No status change — processing continued</span>
          </div>
        </div>
      )}

      {(invoice.status === "Exception" || invoice.status === "Pending Approval") && (
        <div className="flex items-center justify-between gap-4 px-6 py-2.5 bg-amber-50 dark:bg-amber-950/20 border-b border-amber-200 dark:border-amber-800 flex-shrink-0" data-testid="bar-action">
          <div className="flex items-center gap-2 text-sm text-amber-800 dark:text-amber-300 flex-wrap">
            <div className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
            <span className="font-medium">Awaiting your decision</span>
            <span className="text-amber-600/70 dark:text-amber-400/70">&middot;</span>
            <span className="text-amber-700 dark:text-amber-400 flex items-center gap-1">
              <Clock className="h-3 w-3" />
              SLA: 18h remaining
            </span>
            <span className="text-amber-600/70 dark:text-amber-400/70">&middot;</span>
            <span className="flex items-center gap-1.5">
              <Avatar className="h-5 w-5">
                <AvatarFallback className="text-[9px] bg-amber-200 text-amber-800">{invoice.currentAssignee.split(' ').map(n => n[0]).join('')}</AvatarFallback>
              </Avatar>
              <span className="text-amber-700 dark:text-amber-400">{invoice.currentAssignee}</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={openEditHeader} data-testid="button-edit-action-bar">
              <Edit2 className="h-3.5 w-3.5 mr-1.5" />Edit
            </Button>
            <Button size="sm" variant="outline" className="border-amber-400 text-amber-600 dark:border-amber-700 dark:text-amber-400" onClick={() => { setReturnToAPReason(""); setReturnToAPOtherText(""); setReturnToAPNotes(""); setShowReturnToAPModal(true); }} data-testid="button-return-to-ap-action-bar">
              <RotateCcw className="h-3.5 w-3.5 mr-1.5" />Return to AP
            </Button>
            <Button size="sm" variant="outline" onClick={() => { setDelegateTo(""); setDelegateReason(""); setDelegateUntil(""); setShowDelegateModal(true); }} data-testid="button-delegate-action-bar">
              <Users className="h-3.5 w-3.5 mr-1.5" />Delegate
            </Button>
            <Button size="sm" variant="outline" onClick={() => { setRequestInfoText(""); setShowRequestInfoModal(true); }} data-testid="button-request-info-action-bar">
              <MessageSquare className="h-3.5 w-3.5 mr-1.5" />Request Info
            </Button>
            <Button size="sm" variant="outline" className="border-red-300 text-red-600 dark:border-red-800 dark:text-red-400" onClick={() => { setRejectReason(""); setShowRejectModal(true); }} data-testid="button-reject-action-bar">
              <XCircle className="h-3.5 w-3.5 mr-1.5" />Reject
            </Button>
            <Button size="sm" className="bg-green-600 text-white" data-testid="button-approve-action-bar">
              <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />Approve
            </Button>
          </div>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden relative" ref={contentRef}>
        {showDocumentViewer ? (
          <ResizablePanelGroup direction="horizontal" className="h-full">
            <ResizablePanel defaultSize={40} minSize={25} maxSize={55}>
              <DocumentViewer zoomLevel={zoomLevel} setZoomLevel={setZoomLevel} currentPage={currentPage} setCurrentPage={setCurrentPage} totalPages={totalPages} primaryAttachment={primaryAttachment} />
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={60} minSize={45}>
              <div className="h-full overflow-y-auto thin-scrollbar">
                <div className="p-6">
                  <InvoiceContent
                    invoice={invoice} invoiceTaxSummary={invoiceTaxSummary} lineItems={filteredLineItems} lineSubTab={lineSubTab} setLineSubTab={setLineSubTab} codingSourceLineFilter={codingSourceLineFilter} setCodingSourceLineFilter={setCodingSourceLineFilter}
                    attachments={attachments} onReorderAdditionalAttachments={handleReorderAdditionalAttachments} onSetPrimaryAttachment={handleSetPrimaryAttachment} onDeleteAttachment={handleDeleteAttachment}
                    onAddAttachmentFiles={handleAddAttachmentFiles} onRenameAttachment={handleRenameAttachment} onOpenAttachment={handleOpenAttachment} onDownloadAttachment={handleDownloadAttachment}
                    canManagePrimaryAttachment={canManagePrimaryAttachment} attachmentActionBlockReason={attachmentActionBlockReason}
                    showAddAttachmentDialog={showAddAttachmentDialog} setShowAddAttachmentDialog={setShowAddAttachmentDialog}
                    primaryFileInputRef={primaryFileInputRef} additionalFileInputRef={additionalFileInputRef}
                    supplierContacts={supplierContacts} approvalChain={approvalChain}
                    comments={comments} onAddComment={(c) => {
                        setComments(prev => [...prev, c]);
                        const label = c.isInternal ? 'Internal Note' : 'Supplier Message';
                        const excerpt = c.content.length > 80 ? c.content.slice(0, 80) + '…' : c.content;
                        setCommentAuditEvents(prev => [...prev, {
                          timestamp: c.timestamp,
                          event: `${label} added: "${excerpt}"`,
                          user: c.user,
                          color: 'text-blue-600',
                        }]);
                      }} onAddReply={(parentId, reply) => setComments(prev => addReplyToTree(prev, parentId, reply))} newComment={newComment} setNewComment={setNewComment} isInternalComment={isInternalComment} setIsInternalComment={setIsInternalComment}
                    auditTrail={auditTrail} overrideAuditTrail={mockOverride?.auditTrail} expandedAgentActions={expandedAgentActions} toggleAgentAction={toggleAgentAction}
                    showAddApproverDialog={showAddApproverDialog} setShowAddApproverDialog={setShowAddApproverDialog}
                    selectedInsertPosition={selectedInsertPosition} setSelectedInsertPosition={setSelectedInsertPosition}
                    auditViewMode={auditViewMode} setAuditViewMode={setAuditViewMode} invoiceJourney={invoiceJourney}
                    auditFilter={auditFilter} setAuditFilter={setAuditFilter}
                    auditPhaseFilter={auditPhaseFilter} setAuditPhaseFilter={setAuditPhaseFilter}
                    highlightedLineIds={highlightedLineIds} setHighlightedLineIds={setHighlightedLineIds}
                    processingMode={processingMode}
                    activeTab={activeTab} setActiveTab={setActiveTab}
                    chatTab={chatTab} setChatTab={setChatTab}
                    onOpenAuditPacket={() => setShowAuditPacketModal(true)}
                    onEditHeader={openEditHeader} onAddLine={openAddLine}
                    isEditingHeader={isEditingHeader} onSaveHeader={handleSaveHeader} onCancelHeader={handleCancelHeader}
                    editHeaderForm={editHeaderForm} setEditHeaderForm={setEditHeaderForm}
                    isEditingLines={isEditingLines} onStartEditLines={startEditLines} onSaveEditLines={saveEditLines} onCancelEditLines={cancelEditLines}
                    editingLinesMap={editingLinesMap} setEditingLinesMap={setEditingLinesMap}
                    showInlineNewLine={showInlineNewLine} newLineForm={newLineForm} setNewLineForm={setNewLineForm}
                    onConfirmAddLine={handleAddLine} onCancelAddLine={() => setShowInlineNewLine(false)}
                    onDownloadLines={downloadLineItemsXLSX} importFileRef={importFileRef} onImportLines={handleImportLineItems}
                    onDeleteLine={handleDeleteLine}
                    isEditingTax={isEditingTax} onStartEditTax={startEditTax} onSaveEditTax={saveEditTax} onCancelEditTax={cancelEditTax}
                    editingTaxLines={editingTaxLines} setEditingTaxLines={setEditingTaxLines}
                    otherCharges={otherCharges} isEditingCharges={isEditingCharges}
                    onStartEditCharges={startEditCharges} onSaveEditCharges={saveEditCharges} onCancelEditCharges={cancelEditCharges}
                    editingChargesMap={editingChargesMap} setEditingChargesMap={setEditingChargesMap}
                    showInlineNewCharge={showInlineNewCharge} setShowInlineNewCharge={setShowInlineNewCharge}
                    newChargeForm={newChargeForm} setNewChargeForm={setNewChargeForm}
                    onConfirmAddCharge={handleAddCharge} onDeleteCharge={handleDeleteCharge}
                    attachmentAuditEntries={attachmentAuditEntries}
                  />
                </div>
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto thin-scrollbar">
              <div className="p-6">
                <InvoiceContent
                  invoice={invoice} invoiceTaxSummary={invoiceTaxSummary} lineItems={filteredLineItems} lineSubTab={lineSubTab} setLineSubTab={setLineSubTab} codingSourceLineFilter={codingSourceLineFilter} setCodingSourceLineFilter={setCodingSourceLineFilter}
                  attachments={attachments} onReorderAdditionalAttachments={handleReorderAdditionalAttachments} onSetPrimaryAttachment={handleSetPrimaryAttachment} onDeleteAttachment={handleDeleteAttachment}
                    onAddAttachmentFiles={handleAddAttachmentFiles} onRenameAttachment={handleRenameAttachment} onOpenAttachment={handleOpenAttachment} onDownloadAttachment={handleDownloadAttachment}
                    canManagePrimaryAttachment={canManagePrimaryAttachment} attachmentActionBlockReason={attachmentActionBlockReason}
                    showAddAttachmentDialog={showAddAttachmentDialog} setShowAddAttachmentDialog={setShowAddAttachmentDialog}
                    primaryFileInputRef={primaryFileInputRef} additionalFileInputRef={additionalFileInputRef}
                    supplierContacts={supplierContacts} approvalChain={approvalChain}
                  comments={comments} onAddComment={(c) => {
                        setComments(prev => [...prev, c]);
                        const label = c.isInternal ? 'Internal Note' : 'Supplier Message';
                        const excerpt = c.content.length > 80 ? c.content.slice(0, 80) + '…' : c.content;
                        setCommentAuditEvents(prev => [...prev, {
                          timestamp: c.timestamp,
                          event: `${label} added: "${excerpt}"`,
                          user: c.user,
                          color: 'text-blue-600',
                        }]);
                      }} onAddReply={(parentId, reply) => setComments(prev => addReplyToTree(prev, parentId, reply))} newComment={newComment} setNewComment={setNewComment} isInternalComment={isInternalComment} setIsInternalComment={setIsInternalComment}
                  auditTrail={auditTrail} overrideAuditTrail={mockOverride?.auditTrail} expandedAgentActions={expandedAgentActions} toggleAgentAction={toggleAgentAction}
                  showAddApproverDialog={showAddApproverDialog} setShowAddApproverDialog={setShowAddApproverDialog}
                  selectedInsertPosition={selectedInsertPosition} setSelectedInsertPosition={setSelectedInsertPosition}
                  auditViewMode={auditViewMode} setAuditViewMode={setAuditViewMode} invoiceJourney={invoiceJourney}
                  auditFilter={auditFilter} setAuditFilter={setAuditFilter}
                  auditPhaseFilter={auditPhaseFilter} setAuditPhaseFilter={setAuditPhaseFilter}
                  highlightedLineIds={highlightedLineIds} setHighlightedLineIds={setHighlightedLineIds}
                  processingMode={processingMode}
                  activeTab={activeTab} setActiveTab={setActiveTab}
                  chatTab={chatTab} setChatTab={setChatTab}
                  onOpenAuditPacket={() => setShowAuditPacketModal(true)}
                  onEditHeader={openEditHeader} onAddLine={openAddLine}
                  isEditingHeader={isEditingHeader} onSaveHeader={handleSaveHeader} onCancelHeader={handleCancelHeader}
                  editHeaderForm={editHeaderForm} setEditHeaderForm={setEditHeaderForm}
                  isEditingLines={isEditingLines} onStartEditLines={startEditLines} onSaveEditLines={saveEditLines} onCancelEditLines={cancelEditLines}
                  editingLinesMap={editingLinesMap} setEditingLinesMap={setEditingLinesMap}
                  showInlineNewLine={showInlineNewLine} newLineForm={newLineForm} setNewLineForm={setNewLineForm}
                  onConfirmAddLine={handleAddLine} onCancelAddLine={() => setShowInlineNewLine(false)}
                  onDownloadLines={downloadLineItemsXLSX} importFileRef={importFileRef} onImportLines={handleImportLineItems}
                  onDeleteLine={handleDeleteLine}
                  isEditingTax={isEditingTax} onStartEditTax={startEditTax} onSaveEditTax={saveEditTax} onCancelEditTax={cancelEditTax}
                  editingTaxLines={editingTaxLines} setEditingTaxLines={setEditingTaxLines}
                  otherCharges={otherCharges} isEditingCharges={isEditingCharges}
                  onStartEditCharges={startEditCharges} onSaveEditCharges={saveEditCharges} onCancelEditCharges={cancelEditCharges}
                  editingChargesMap={editingChargesMap} setEditingChargesMap={setEditingChargesMap}
                  showInlineNewCharge={showInlineNewCharge} setShowInlineNewCharge={setShowInlineNewCharge}
                  newChargeForm={newChargeForm} setNewChargeForm={setNewChargeForm}
                  onConfirmAddCharge={handleAddCharge} onDeleteCharge={handleDeleteCharge}
                  attachmentAuditEntries={attachmentAuditEntries}
                />
              </div>
            </div>

            <div className={`flex-shrink-0 border-l flex flex-col bg-background transition-all duration-200 overflow-hidden ${showAISidebar ? 'w-[300px]' : 'w-0'}`}>
              <div className="w-[300px] h-full overflow-y-auto thin-scrollbar flex flex-col">
                {!(activeTab === "audit" && (auditViewMode === "full" || auditViewMode === "timeline")) && (
                  <DocumentSidebarSections
                    documentNumber={invoice.invoiceNumber}
                    processingMode={processingMode}
                    onViewReasoning={() => setActiveTab("audit")}
                    onExceptionClick={handleDocumentExceptionFocus}
                  />
                )}
                {activeTab !== "audit" && (
                  <QuickActionsPanel
                    commentsCount={comments.length}
                    newCommentsCount={comments.filter(c => c.isInternal).length}
                    attachmentsCount={attachments.length}
                    auditEventsCount={auditTrail.length}
                    approvalStep={approvalChain.currentStep}
                    approvalTotal={approvalChain.totalSteps}
                    onNavigateToTab={setActiveTab}
                  />
                )}
              </div>
            </div>
          </>
        )}

        {!showDocumentViewer && (
          <button
            onClick={() => setShowAISidebar(!showAISidebar)}
            className="absolute top-1/2 -translate-y-1/2 z-30 w-5 h-10 bg-background border rounded-l-md flex items-center justify-center hover-elevate transition-colors"
            style={{ right: showAISidebar ? '300px' : '0px' }}
            data-testid="button-toggle-sidebar"
          >
            {showAISidebar ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
          </button>
        )}

        {showDocumentViewer && (
          <FloatingAIButton onClick={() => setShowAIDrawer(true)} processingMode={processingMode} />
        )}
      </div>

      {showAIDrawer && (
        <AISlideOverDrawer
          onClose={() => setShowAIDrawer(false)}
          processingMode={processingMode}
          documentNumber={invoice.invoiceNumber}
          onExceptionClick={(ex) => { setShowAIDrawer(false); handleDocumentExceptionFocus(ex); }}
          onViewReasoning={() => { setActiveTab("audit"); setShowAIDrawer(false); }}
          onNavigateToTab={(tab) => { setActiveTab(tab); setShowAIDrawer(false); }}
          comments={comments}
          attachments={attachments}
          auditTrail={auditTrail}
          approvalChain={approvalChain}
        />
      )}

      {/* Request Access — David's notification dialog (simulated blocker screen) */}
      <Dialog open={showDavidDialog} onOpenChange={() => {}}>
        <DialogContent className="max-w-sm" onPointerDownOutside={e => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-950/60 shrink-0">
                <Lock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              </div>
              <span>Access Request</span>
            </DialogTitle>
            <DialogDescription className="sr-only">Someone is requesting access to this record.</DialogDescription>
          </DialogHeader>
          <div className="py-2 space-y-4">
            {/* Simulated David's perspective label */}
            <div className="flex items-center gap-1.5 rounded-md bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground border border-border/60">
              <User className="h-3 w-3 shrink-0" />
              Simulating notification on <span className="font-medium text-foreground ml-1">David Chen's</span>&nbsp;screen
            </div>
            <p className="text-sm text-foreground leading-relaxed">
              <span className="font-semibold">Mohan Sivakumar</span> is requesting access to this record.
            </p>
            <p className="text-xs text-muted-foreground">
              Granting access will save your current changes and release your edit lock. Denying will keep you as the active reviewer.
            </p>
            {/* Auto-response indicator */}
            <div className="flex items-center gap-2 rounded-md bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 px-3 py-2 text-xs text-blue-700 dark:text-blue-300">
              <RefreshCw className="h-3 w-3 animate-spin shrink-0" />
              Auto-responding in 3s ({requestAccessCount === 1 ? "deny" : "grant"} — test simulation)
            </div>
          </div>
          <DialogFooter className="flex gap-2 sm:justify-end">
            <Button
              variant="outline"
              className="flex-1 sm:flex-none"
              onClick={() => applyAccessDecision("denied")}
            >
              Deny
            </Button>
            <Button
              className="flex-1 sm:flex-none bg-green-600 hover:bg-green-700 text-white"
              onClick={() => applyAccessDecision("granted")}
            >
              Grant
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Request Access — Result notification for the requester */}
      <Dialog open={showAccessResultDialog} onOpenChange={setShowAccessResultDialog}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {accessResult === "granted" ? (
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100 dark:bg-green-950/60 shrink-0">
                  <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
                </div>
              ) : (
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-destructive/10 shrink-0">
                  <X className="h-4 w-4 text-destructive" />
                </div>
              )}
              {accessResult === "granted" ? "Access Granted" : "Access Denied"}
            </DialogTitle>
            <DialogDescription className="sr-only">Result of your access request.</DialogDescription>
          </DialogHeader>
          <div className="py-2 space-y-3">
            {accessResult === "granted" ? (
              <>
                <p className="text-sm text-foreground">
                  <span className="font-semibold">David Chen</span> has granted your request. The record has been saved and you can now edit it.
                </p>
                <div className="flex items-center gap-2 rounded-md bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-800 px-3 py-2 text-xs text-green-700 dark:text-green-300">
                  <CheckCircle className="h-3.5 w-3.5 shrink-0" />
                  David Chen is no longer shown as a reviewer on this record.
                </div>
              </>
            ) : (
              <>
                <p className="text-sm text-foreground">
                  <span className="font-semibold">David Chen</span> has denied your request. You won't be able to edit this record until David saves and releases it.
                </p>
                <div className="flex items-center gap-2 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
                  <Lock className="h-3.5 w-3.5 shrink-0" />
                  David Chen remains the active reviewer. Try again when they are done.
                </div>
              </>
            )}
          </div>
          <DialogFooter>
            <Button className="w-full sm:w-auto" onClick={() => setShowAccessResultDialog(false)}>
              OK
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Modal */}
      <Dialog open={showRejectModal} onOpenChange={setShowRejectModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive"><XCircle className="h-5 w-5" />Reject Document</DialogTitle>
            <DialogDescription>INV-2024-0042 · Acme Corporation · $2,450.00</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <p className="text-sm text-muted-foreground">Rejecting this document will <strong>terminate the workflow</strong>. A rejection reason is required and will be logged to the audit trail.</p>
            <div className="space-y-1.5">
              <Label htmlFor="reject-reason" className="text-sm font-medium">Rejection Reason <span className="text-destructive">*</span></Label>
              <Textarea id="reject-reason" placeholder="Provide a clear reason for rejection..." rows={4} value={rejectReason} onChange={e => setRejectReason(e.target.value)} data-testid="input-reject-reason" className="resize-none" />
              {rejectReason.trim().length > 0 && <p className="text-[11px] text-muted-foreground">{rejectReason.trim().length} characters</p>}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectModal(false)} data-testid="button-cancel-reject">Cancel</Button>
            <Button variant="destructive" disabled={!rejectReason.trim()} onClick={() => { toast({ title: "Document rejected", description: `Reason logged to audit trail.` }); setShowRejectModal(false); }} data-testid="button-confirm-reject">
              <XCircle className="h-4 w-4 mr-2" />Reject Document
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Request Info Modal */}
      <Dialog open={showRequestInfoModal} onOpenChange={setShowRequestInfoModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><MessageSquare className="h-5 w-5" />Request Information</DialogTitle>
            <DialogDescription>INV-2024-0042 · Acme Corporation</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Direct to</Label>
              <Select value={requestInfoDirection} onValueChange={(v) => setRequestInfoDirection(v as "supplier" | "internal")}>
                <SelectTrigger data-testid="select-request-info-direction"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="supplier">Supplier</SelectItem>
                  <SelectItem value="internal">Internal Team</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="request-info-text" className="text-sm font-medium">Question / Request <span className="text-destructive">*</span></Label>
              <Textarea id="request-info-text" placeholder="Describe what information you need..." rows={4} value={requestInfoText} onChange={e => setRequestInfoText(e.target.value)} data-testid="input-request-info-text" className="resize-none" />
            </div>
            <div className="flex items-start gap-2 px-3 py-2 rounded-md bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800">
              <Info className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-700 dark:text-amber-400">Sending this request will <strong>pause the SLA clock</strong> until a response is received.</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRequestInfoModal(false)}>Cancel</Button>
            <Button disabled={!requestInfoText.trim()} onClick={() => { toast({ title: "Information request sent", description: `Request sent to ${requestInfoDirection === "supplier" ? "supplier" : "internal team"}. SLA clock paused.` }); setShowRequestInfoModal(false); }} data-testid="button-confirm-request-info">
              <MessageSquare className="h-4 w-4 mr-2" />Send Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Return to AP Modal */}
      <Dialog open={showReturnToAPModal} onOpenChange={setShowReturnToAPModal}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
              <RotateCcw className="h-5 w-5" />Return Invoice to AP Team
            </DialogTitle>
            <DialogDescription>{invoice.invoiceNumber} · {invoice.supplierName} · {formatCurrency(invoice.totalGrossAmount, invoice.currency)}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {/* Routing info box — dynamic by scenario */}
            {returnToAPScenario === "human" && (
              <div className="flex items-start gap-3 p-3 rounded-md" style={{ background: "#EFF6FF", borderLeft: "3px solid #1E40AF" }}>
                <User className="h-4 w-4 text-blue-700 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-blue-800 uppercase tracking-wide mb-0.5">Returning to last AP processor</p>
                  <p className="text-sm text-blue-900 font-medium">
                    This document will be returned to{" "}
                    <span className="font-semibold">{invoiceRouting.lastHumanProcessor}</span>
                  </p>
                  <p className="text-xs text-blue-700 mt-0.5">who last processed this document.</p>
                </div>
              </div>
            )}
            {returnToAPScenario === "entity-manager" && (
              <div className="flex items-start gap-3 p-3 rounded-md" style={{ background: "#EFF6FF", borderLeft: "3px solid #1E40AF" }}>
                <Cpu className="h-4 w-4 text-blue-700 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-blue-800 uppercase tracking-wide mb-0.5">No-touch document — routing to entity AP Manager</p>
                  <p className="text-sm text-blue-900">
                    This document was fully processed automatically by the Business Rules Engine with no manual intervention.
                  </p>
                  <p className="text-sm text-blue-900 mt-1">
                    It will be returned to the AP Manager for{" "}
                    <span className="font-mono font-semibold">{invoiceRouting.companyCode}</span>
                    {" · "}{invoiceRouting.entityName}:{" "}
                    <span className="font-semibold">{invoiceRouting.entityApManager}</span>
                  </p>
                </div>
              </div>
            )}
            {returnToAPScenario === "multi-entity" && (
              <div className="flex items-start gap-3 p-3 rounded-md" style={{ background: "#EFF6FF", borderLeft: "3px solid #1E40AF" }}>
                <Building2 className="h-4 w-4 text-blue-700 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-blue-800 uppercase tracking-wide mb-0.5">Multi-entity document — routing by primary entity</p>
                  <p className="text-sm text-blue-900">
                    This document has costs allocated across multiple entities. It will be returned to the AP Manager for the primary entity on this document:
                  </p>
                  <p className="text-sm text-blue-900 mt-1">
                    <span className="font-mono font-semibold">{invoiceRouting.companyCode}</span>
                    {" · "}{invoiceRouting.entityName}
                    {" — "}<span className="font-semibold">{invoiceRouting.entityApManager}</span>
                  </p>
                  <p className="text-xs text-blue-600 mt-1 italic">Routing is always based on the document header entity, not line-level cost allocations.</p>
                </div>
              </div>
            )}
            {returnToAPScenario === "no-ap-manager" && (
              <div className="flex items-start gap-3 p-3 rounded-md" style={{ background: "#FEF3C7", borderLeft: "3px solid #F59E0B" }}>
                <AlertTriangle className="h-4 w-4 text-amber-700 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-amber-800 uppercase tracking-wide mb-0.5">AP Manager not configured for this entity</p>
                  <p className="text-sm text-amber-900">
                    No AP Manager is configured for{" "}
                    <span className="font-mono font-semibold">{invoiceRouting.companyCode}</span>
                    {" · "}{invoiceRouting.entityName}.
                  </p>
                  <p className="text-sm text-amber-900 mt-1">
                    This document will route to the <span className="font-semibold">Global AP Manager queue</span>.
                    Contact your Admin to assign an AP Manager to this entity in Settings &gt; User Management.
                  </p>
                  <p className="text-xs text-amber-700 mt-1.5">The document will not be lost — it will appear in the unassigned queue and Admins will be notified.</p>
                </div>
              </div>
            )}
            {/* Reason dropdown */}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Reason for return <span className="text-destructive">*</span></Label>
              <Select value={returnToAPReason} onValueChange={setReturnToAPReason} data-testid="select-return-ap-reason">
                <SelectTrigger data-testid="select-return-ap-reason-trigger">
                  <SelectValue placeholder="Select a reason..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="amount_mismatch">Invoice amount does not match PO or contract</SelectItem>
                  <SelectItem value="supplier_details">Incorrect supplier details</SelectItem>
                  <SelectItem value="missing_docs">Missing or incorrect supporting documentation</SelectItem>
                  <SelectItem value="gl_coding">GL coding needs correction</SelectItem>
                  <SelectItem value="duplicate">Duplicate invoice suspected</SelectItem>
                  <SelectItem value="date_incorrect">Invoice date or period is incorrect</SelectItem>
                  <SelectItem value="additional_approval">Needs additional approval not in current chain</SelectItem>
                  <SelectItem value="other">Other (requires text)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {returnToAPReason === "other" && (
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Please specify <span className="text-destructive">*</span></Label>
                <input
                  type="text"
                  className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background"
                  placeholder="Describe the reason for return..."
                  value={returnToAPOtherText}
                  onChange={e => setReturnToAPOtherText(e.target.value)}
                  data-testid="input-return-ap-other"
                />
              </div>
            )}
            {/* Notes */}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Additional notes for AP team <span className="text-muted-foreground font-normal">(optional)</span></Label>
              <Textarea
                placeholder="Provide any specific guidance to help the AP team correct this document..."
                rows={3}
                value={returnToAPNotes}
                onChange={e => setReturnToAPNotes(e.target.value)}
                className="resize-none"
                data-testid="input-return-ap-notes"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowReturnToAPModal(false)}>Cancel</Button>
            <Button
              className="border-amber-400 bg-amber-500 text-white hover:bg-amber-600"
              disabled={!returnToAPReason || (returnToAPReason === "other" && !returnToAPOtherText.trim())}
              onClick={() => {
                if (returnToAPScenario === "human") {
                  toast({ title: `Document returned to ${invoiceRouting.lastHumanProcessor} for correction.`, description: "Approval chain reset. SLA clock restarted." });
                } else if (returnToAPScenario === "entity-manager" || returnToAPScenario === "multi-entity") {
                  toast({ title: `Document returned to ${invoiceRouting.entityApManager} (${invoiceRouting.companyCode} · ${invoiceRouting.entityName}).`, description: "No prior manual processor was found — routed to entity AP Manager." });
                } else {
                  toast({ title: `Document routed to Global AP Manager queue.`, description: `No AP Manager is configured for ${invoiceRouting.companyCode} · ${invoiceRouting.entityName}. Admin has been notified.`, variant: "destructive" });
                }
                setShowReturnToAPModal(false);
              }}
              data-testid="button-confirm-return-ap"
            >
              <RotateCcw className="h-4 w-4 mr-2" />Return to AP
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delegate Modal */}
      <Dialog open={showDelegateModal} onOpenChange={setShowDelegateModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />Delegate Approval
            </DialogTitle>
            <DialogDescription>{invoice.invoiceNumber} · {invoice.supplierName} · {formatCurrency(invoice.totalGrossAmount, invoice.currency)}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {/* Delegate to */}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Delegate to <span className="text-destructive">*</span></Label>
              <Select value={delegateTo} onValueChange={setDelegateTo} data-testid="select-delegate-to">
                <SelectTrigger data-testid="select-delegate-to-trigger">
                  <SelectValue placeholder="Search colleagues..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="james_rivera">James Rivera · AP Manager</SelectItem>
                  <SelectItem value="priya_nair">Priya Nair · AP Manager</SelectItem>
                  <SelectItem value="michael_torres">Michael Torres · Finance Controller</SelectItem>
                  <SelectItem value="lisa_patel">Lisa Patel · AP Specialist (Senior)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {/* DoA check */}
            {delegateTo && (
              <div className={`flex items-start gap-2.5 p-3 rounded-md border text-sm ${
                delegateTo === "lisa_patel"
                  ? "bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800"
                  : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700"
              }`}>
                {delegateTo === "lisa_patel" ? (
                  <>
                    <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                    <p className="text-amber-800 dark:text-amber-200 text-xs">
                      <span className="font-semibold">Lisa Patel's approval limit is $5,000.</span> This document ($12,400) exceeds their authority. Consider delegating to an AP Manager instead.
                    </p>
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <p className="text-slate-700 dark:text-slate-300 text-xs">
                      <span className="font-semibold">{delegateTo === "james_rivera" ? "James Rivera" : delegateTo === "priya_nair" ? "Priya Nair" : "Michael Torres"} can approve documents up to $25,000.</span> This document ($12,400) is within their authority.
                    </p>
                  </>
                )}
              </div>
            )}
            {/* Reason */}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Reason for delegation <span className="text-muted-foreground font-normal">(optional)</span></Label>
              <input
                type="text"
                className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background"
                placeholder="e.g. Out of office, conflict of interest..."
                value={delegateReason}
                onChange={e => setDelegateReason(e.target.value)}
                data-testid="input-delegate-reason"
              />
            </div>
            {/* Valid until */}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Delegation valid until <span className="text-muted-foreground font-normal">(optional)</span></Label>
              <input
                type="date"
                className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background"
                value={delegateUntil}
                onChange={e => setDelegateUntil(e.target.value)}
                data-testid="input-delegate-until"
              />
              <p className="text-xs text-muted-foreground">Leave blank to delegate indefinitely until actioned.</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDelegateModal(false)}>Cancel</Button>
            <Button
              className="bg-[#FA1468] text-white hover:bg-[#e01059]"
              disabled={!delegateTo}
              onClick={() => {
                const nameMap: Record<string, string> = { james_rivera: "James Rivera (AP Manager)", priya_nair: "Priya Nair (AP Manager)", michael_torres: "Michael Torres (Finance Controller)", lisa_patel: "Lisa Patel (AP Specialist)" };
                toast({ title: `Document delegated to ${nameMap[delegateTo]}.`, description: "Approval step updated. Document has left your queue." });
                setShowDelegateModal(false);
              }}
              data-testid="button-confirm-delegate"
            >
              <Users className="h-4 w-4 mr-2" />Delegate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Audit Packet Modal */}
      <Dialog open={showAuditPacketModal} onOpenChange={setShowAuditPacketModal}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Package className="h-5 w-5" />Generate Audit Packet</DialogTitle>
            <DialogDescription>INV-2024-0892 · Tech Solutions Inc. · $12,400.00</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2 max-h-[60vh] overflow-y-auto thin-scrollbar">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Contents</p>
              {([
                { key: "originalDoc", label: "Original invoice document (PDF)" },
                { key: "fieldHistory", label: "All field versions — complete edit history" },
                { key: "workflowHistory", label: "Workflow history — all status transitions and approvals" },
                { key: "ruleResults", label: "Rule evaluation results — all phases" },
                { key: "comments", label: "Comments — full thread with timestamps" },
                { key: "attachments", label: `Attachments — all files (${attachments.length} files)` },
                { key: "lockHistory", label: "Lock history — who locked/released and when" },
                { key: "exceptionHistory", label: "Exception history — all exceptions raised and resolved" },
              ] as { key: keyof typeof auditPacketContents; label: string }[]).map(item => (
                <label key={item.key} className="flex items-center gap-2.5 cursor-pointer text-sm hover-elevate rounded-md px-2 py-1">
                  <input type="checkbox" checked={auditPacketContents[item.key]} onChange={e => setAuditPacketContents(prev => ({ ...prev, [item.key]: e.target.checked }))} className="rounded" />
                  {item.label}
                </label>
              ))}
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Format</p>
              <label className="flex items-center gap-2.5 cursor-pointer text-sm hover-elevate rounded-md px-2 py-1">
                <input type="radio" name="audit-format" value="pdf" checked={auditPacketFormat === "pdf"} onChange={() => setAuditPacketFormat("pdf")} />
                PDF — single document, paginated
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer text-sm hover-elevate rounded-md px-2 py-1">
                <input type="radio" name="audit-format" value="zip" checked={auditPacketFormat === "zip"} onChange={() => setAuditPacketFormat("zip")} />
                ZIP — PDF report + source document + attachments as files
              </label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAuditPacketModal(false)}>Cancel</Button>
            <Button
              onClick={() => {
                const now = new Date();
                const dateStr = now.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
                const timeStr = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
                const uuid = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).substr(2,9)}`;
                const yyyymmdd = now.toISOString().slice(0,10).replace(/-/g,"");
                const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
                const pw = doc.internal.pageSize.getWidth();
                const ph = doc.internal.pageSize.getHeight();
                const ml = 20, mr = 20, mt = 20;
                const cw = pw - ml - mr;
                // Helper functions
                const heading = (text: string, y: number, size = 11) => {
                  doc.setFontSize(size); doc.setFont("helvetica","bold"); doc.setTextColor(30,30,30);
                  doc.text(text, ml, y); return y + size * 0.5;
                };
                const body = (text: string, y: number, size = 9) => {
                  doc.setFontSize(size); doc.setFont("helvetica","normal"); doc.setTextColor(60,60,60);
                  doc.text(text, ml, y); return y + size * 0.45;
                };
                const drawTableRow = (cols: {text:string;x:number;w:number}[], y: number, isHeader = false, isOdd = false) => {
                  const rh = 7;
                  if (isHeader) { doc.setFillColor(240,240,240); doc.rect(ml, y, cw, rh, "F"); }
                  else if (isOdd) { doc.setFillColor(250,250,250); doc.rect(ml, y, cw, rh, "F"); }
                  doc.setDrawColor(200,200,200); doc.rect(ml, y, cw, rh, "S");
                  doc.setFontSize(8); doc.setFont("helvetica", isHeader ? "bold" : "normal"); doc.setTextColor(isHeader ? 30 : 60, isHeader ? 30 : 60, isHeader ? 30 : 60);
                  cols.forEach(col => { doc.text(col.text.substring(0,40), col.x + 2, y + 4.8); });
                  return y + rh;
                };
                // PAGE 1 — Cover
                doc.setFillColor(250,248,255); doc.rect(0,0,pw,ph,"F");
                doc.setFillColor(220,30,100); doc.rect(0,0,pw,8,"F");
                doc.setFontSize(22); doc.setFont("helvetica","bold"); doc.setTextColor(30,30,30);
                doc.text("Audit Evidence Package", pw/2, 50, {align:"center"});
                doc.setFontSize(11); doc.setFont("helvetica","normal"); doc.setTextColor(80,80,80);
                doc.text("Alevate AP v2.0 | Serrala", pw/2, 60, {align:"center"});
                doc.setDrawColor(200,200,200); doc.line(ml, 70, pw-mr, 70);
                const cvRows = [["Invoice","INV-2024-0892"],["Supplier","Tech Solutions Inc."],["Amount","$12,400.00 USD"],["Status","Exception — Price Variance"],["Generated by","Mohanraja Sivakumar · AP Manager"],["Generated on",`${dateStr} at ${timeStr}`],["Document ID",uuid],["Processing Mode","Rules Only"]];
                let cy = 82;
                cvRows.forEach(([k,v]) => { doc.setFontSize(10); doc.setFont("helvetica","bold"); doc.setTextColor(60,60,60); doc.text(k+":", ml, cy); doc.setFont("helvetica","normal"); doc.text(v, ml+52, cy); cy += 10; });
                doc.setFillColor(220,30,100); doc.rect(0,ph-8,pw,8,"F");
                // PAGE 2 — Invoice Summary
                doc.addPage();
                heading("Invoice Summary", mt+5, 14); doc.setDrawColor(200,200,200); doc.line(ml, mt+10, pw-mr, mt+10);
                const sumRows = [["Document Number","INV-2024-0892"],["Document Date","2024-03-16"],["Supplier","Tech Solutions Inc."],["Supplier ID","SUP-11087"],["Total Amount","$12,400.00 USD"],["PO Reference","PO-2024-1235"],["Match Type","3-Way Match"],["Entity","US-100 · North America HQ"],["ERP System","SAP"],["Processing Mode","Rules Only"],["Current Status","Exception — Price Variance"],["Due Date","Mar 19, 2024 (Overdue)"]];
                let sy = mt+18; sy = drawTableRow([{text:"Field",x:ml,w:60},{text:"Value",x:ml+62,w:cw-62}], sy, true);
                sumRows.forEach(([f,v],i) => { sy = drawTableRow([{text:f,x:ml,w:60},{text:v,x:ml+62,w:cw-62}], sy, false, i%2===0); });
                // PAGE 3 — Field History
                doc.addPage();
                heading("Complete Field History", mt+5, 14); doc.setDrawColor(200,200,200); doc.line(ml, mt+10, pw-mr, mt+10);
                const fhRows = [["invoiceNumber","INV-2024-0892","INV-2024-0892","System","2024-03-16 08:30:00"],["invoiceDate","2024-03-16","2024-03-16","System","2024-03-16 08:30:02"],["supplierName","Tech Solutions Inc.","Tech Solutions Inc.","System","2024-03-16 08:30:02"],["totalGrossAmount","$12,400.00","$12,400.00","System","2024-03-16 08:30:02"],["glAccount","6100-IT-Equipment","6200-IT-Services","David Chen","2024-03-16 08:31:45"],["costCenter","CC-ENG-042","CC-OPS-015","David Chen","2024-03-16 08:31:45"]];
                let fhy = mt+18; const fc = [{text:"Field",x:ml,w:36},{text:"Initial",x:ml+38,w:30},{text:"Current",x:ml+70,w:30},{text:"Changed By",x:ml+102,w:36},{text:"Timestamp",x:ml+140,w:40}];
                fhy = drawTableRow(fc, fhy, true);
                fhRows.forEach(([f,iv,cv,cb,ts],i) => { fhy = drawTableRow([{text:f,x:ml,w:36},{text:iv,x:ml+38,w:30},{text:cv,x:ml+70,w:30},{text:cb,x:ml+102,w:36},{text:ts,x:ml+140,w:40}], fhy, false, i%2===0); });
                // PAGE 4 — Workflow Chain of Custody
                doc.addPage();
                heading("Workflow Chain of Custody", mt+5, 14); doc.setDrawColor(200,200,200); doc.line(ml, mt+10, pw-mr, mt+10);
                const wfRows = [["2024-03-16 08:30:00","Document Received","System","—","Received"],["2024-03-16 08:30:02","Data Extracted","System","Received","Processing"],["2024-03-16 08:30:10","Validation Passed","Business Rules Engine","Processing","Validated"],["2024-03-16 08:30:22","PO Match Completed","Business Rules Engine","Validated","Matched"],["2024-03-16 08:29:48","Variance Detected","Business Rules Engine","Matched","Exception"],["2024-03-16 08:30:15","Lock Acquired","David Chen","Exception","Locked"],["2024-03-16 08:31:45","Field Values Modified","David Chen","Locked","Locked"],["2024-03-16 08:37:05","Lock Released","David Chen","Locked","Awaiting Approval"],["2024-03-16 08:42:08","Approval Delegated","Sarah Mitchell","Awaiting Approval","Delegated"],["2024-03-16 09:10:30","Step 1 Approved","James Rivera","Delegated","Step 2 Pending"]];
                let wfy = mt+18; const wc = [{text:"Timestamp",x:ml,w:38},{text:"Event",x:ml+40,w:40},{text:"Actor",x:ml+82,w:38},{text:"From",x:ml+122,w:30},{text:"To",x:ml+154,w:28}];
                wfy = drawTableRow(wc, wfy, true);
                wfRows.forEach(([ts,ev,ac,fr,to],i) => { wfy = drawTableRow([{text:ts,x:ml,w:38},{text:ev,x:ml+40,w:40},{text:ac,x:ml+82,w:38},{text:fr,x:ml+122,w:30},{text:to,x:ml+154,w:28}], wfy, false, i%2===0); });
                // PAGE 5 — Rule Evaluation Results
                doc.addPage();
                heading("Rule Evaluation Results", mt+5, 14); doc.setDrawColor(200,200,200); doc.line(ml, mt+10, pw-mr, mt+10);
                const reRows = [["Validation","DQ-001","Mandatory Fields","PASS","2024-03-16 08:30:10"],["Validation","DQ-002","Currency Validity","PASS","2024-03-16 08:30:10"],["Validation","DQ-003","Supplier Active Status","PASS","2024-03-16 08:30:10"],["Matching","MAT-001","PO Reference Check","PASS","2024-03-16 08:30:22"],["Matching","MAT-002","Quantity Tolerance (±2%)","PASS","2024-03-16 08:30:22"],["Variance","VAR-001","Price Tolerance (±5%)","FAIL","2024-03-16 08:29:48"],["Auto-Approval","AUT-001","Auto-Approval Eligibility","FAIL","2024-03-16 08:30:00"],["Routing","RTE-001","Approval Chain Routing","PASS","2024-03-16 08:30:15"]];
                let rey = mt+18; const rc = [{text:"Phase",x:ml,w:32},{text:"Rule ID",x:ml+34,w:22},{text:"Rule Name",x:ml+58,w:54},{text:"Result",x:ml+114,w:18},{text:"Timestamp",x:ml+134,w:40}];
                rey = drawTableRow(rc, rey, true);
                reRows.forEach(([ph,id,name,res,ts],i) => {
                  const isPass = res === "PASS";
                  rey = drawTableRow([{text:ph,x:ml,w:32},{text:id,x:ml+34,w:22},{text:name,x:ml+58,w:54},{text:res,x:ml+114,w:18},{text:ts,x:ml+134,w:40}], rey, false, i%2===0);
                  doc.setFontSize(8); doc.setFont("helvetica","bold"); doc.setTextColor(isPass ? 22 : 185, isPass ? 163 : 28, isPass ? 74 : 28);
                  doc.text(res, ml+114+2, rey-2.5);
                });
                // PAGE 6 — Exception Record
                doc.addPage();
                heading("Exception Record", mt+5, 14); doc.setDrawColor(200,200,200); doc.line(ml, mt+10, pw-mr, mt+10);
                const exRows = [["Exception ID","EXC-2024-0892"],["Type","Price Variance"],["Rule","VAR-001 — Price Tolerance (±5%)"],["Raised at","2024-03-16 08:29:48"],["Raised by","Business Rules Engine"],["Invoice Price","$310.00 per unit"],["PO Price","$250.00 per unit"],["Variance","+$60.00 (+24.0%) — exceeds ±5% tolerance"],["Status","Open — Awaiting AP Review"],["Resolved by","—"],["Resolution","—"]];
                let exy = mt+18; exy = drawTableRow([{text:"Field",x:ml,w:60},{text:"Value",x:ml+62,w:cw-62}], exy, true);
                exRows.forEach(([f,v],i) => { exy = drawTableRow([{text:f,x:ml,w:60},{text:v,x:ml+62,w:cw-62}], exy, false, i%2===0); });
                // PAGE 7 — Invoice Aging & Status Timeline
                doc.addPage();
                heading("Invoice Aging & Status History", mt+5, 14); doc.setDrawColor(200,200,200); doc.line(ml, mt+10, pw-mr, mt+10);
                let sty = mt+18;
                // Summary sub-section
                doc.setFontSize(9); doc.setFont("helvetica","bold"); doc.setTextColor(107,114,128);
                doc.text("SUMMARY", ml, sty); sty += 7;
                const stSummary = [["Total Invoice Age","15h 30m (since Mar 16, 08:30)"],["SLA Compliance","2 of 3 stages within SLA target"],["Longest Stage","Exception — Price Variance (5h 59m)"],["SLA Breaches","1 breach: Exception handling exceeded 2h target by 3h 59m"]];
                stSummary.forEach(([f,v]) => { sty = drawTableRow([{text:f,x:ml,w:60},{text:v,x:ml+62,w:cw-62}], sty, false, false); });
                sty += 6;
                // Status History sub-section
                doc.setFontSize(9); doc.setFont("helvetica","bold"); doc.setTextColor(107,114,128);
                doc.text("STATUS HISTORY", ml, sty); sty += 5;
                const stCols = [{text:"Status",x:ml,w:50},{text:"Owner",x:ml+52,w:36},{text:"Entered",x:ml+90,w:26},{text:"Exited",x:ml+118,w:26},{text:"Duration",x:ml+146,w:18},{text:"SLA",x:ml+166,w:cw-166}];
                sty = drawTableRow(stCols, sty, true);
                const stData = [
                  ["Received","System","Mar 16, 08:30","Mar 16, 08:30","2s","N/A"],
                  ["Processing — Data Extraction","System (BRE)","Mar 16, 08:30","Mar 16, 08:30","13s","N/A"],
                  ["Processing — Validation & Matching","System (BRE)","Mar 16, 08:30","Mar 16, 08:31","58s","N/A"],
                  ["Exception — Price Variance","AP Team Queue","Mar 16, 08:31","Mar 16, 14:30","5h 59m","Breached +3h 59m"],
                  ["Lock Acquired — Under Review","David Chen","Mar 16, 14:30","Mar 16, 14:37","7m","N/A"],
                  ["Awaiting Approval — Step 1","Sarah Mitchell","Mar 16, 14:42","Mar 16, 15:10","28m","Within SLA"],
                  ["Awaiting Approval — Step 2","Michael Torres","Mar 16, 15:10","Active","8h 50m","Within SLA · Active"],
                ];
                stData.forEach(([status,owner,entered,exited,dur,sla],i) => {
                  sty = drawTableRow([{text:status,x:ml,w:50},{text:owner,x:ml+52,w:36},{text:entered,x:ml+90,w:26},{text:exited,x:ml+118,w:26},{text:dur,x:ml+146,w:18},{text:sla,x:ml+166,w:cw-166}], sty, false, i%2===0);
                });
                // Summary totals row
                doc.setFillColor(230,230,230); doc.rect(ml, sty, cw, 7, "F"); doc.setDrawColor(200,200,200); doc.rect(ml, sty, cw, 7, "S");
                doc.setFontSize(8); doc.setFont("helvetica","bold"); doc.setTextColor(30,30,30);
                doc.text("TOTAL", ml+2, sty+4.8);
                doc.text("Mar 16, 08:30", ml+90+2, sty+4.8);
                doc.text("In progress", ml+118+2, sty+4.8);
                doc.text("15h 30m", ml+146+2, sty+4.8);
                doc.text("2 of 3 within SLA", ml+166+2, sty+4.8);

                // PAGE 8 — Certification
                doc.addPage();
                doc.setFillColor(250,248,255); doc.rect(0,0,pw,ph,"F");
                doc.setFillColor(220,30,100); doc.rect(0,0,pw,8,"F");
                heading("Certification", mt+5, 14);
                doc.setDrawColor(200,200,200); doc.line(ml, mt+10, pw-mr, mt+10);
                doc.setFontSize(10); doc.setFont("helvetica","normal"); doc.setTextColor(60,60,60);
                const certText = `This audit packet was generated by Mohanraja Sivakumar (AP Manager) on ${dateStr} at ${timeStr}.\n\nIt represents the complete and unaltered audit record for invoice INV-2024-0892 as stored in Alevate AP v2.0.\n\nDocument ID: ${uuid}\n\nAlevate AP v2.0 | Serrala`;
                const certLines = doc.splitTextToSize(certText, cw);
                doc.text(certLines, ml, mt+22);
                doc.setFillColor(220,30,100); doc.rect(0,ph-8,pw,8,"F");
                // Save
                doc.save(`AuditPacket_INV-2024-0892_${yyyymmdd}.pdf`);
                toast({ title: "Audit packet downloaded", description: `AuditPacket_INV-2024-0892_${yyyymmdd}.pdf — 7 pages` });
                setShowAuditPacketModal(false);
              }}
              data-testid="button-generate-audit-packet"
            >
              <Package className="h-4 w-4 mr-2" />Generate Packet
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}

function DocumentViewer({ zoomLevel, setZoomLevel, currentPage, setCurrentPage, totalPages, primaryAttachment }: {
  zoomLevel: number; setZoomLevel: (level: number) => void; currentPage: number; setCurrentPage: (page: number) => void; totalPages: number;
  primaryAttachment?: Attachment;
}) {
  const fileName = primaryAttachment?.fileName ?? "No primary attachment";
  const fileType = primaryAttachment?.fileType?.toUpperCase();
  // In this prototype only the PDF mock content is renderable; image types fall back to a non-previewable state.
  const isPreviewablePdf = !!primaryAttachment && fileType === "PDF";

  return (
    <div className="flex flex-col h-full border-r">
      <div className="flex items-center justify-between p-3 border-b bg-muted/30">
        <div className="flex items-center gap-2"><FileText className="h-4 w-4" /><span className="text-sm font-medium" data-testid="text-document-viewer-filename">{fileName}</span>{primaryAttachment && <Badge variant="default" className="text-xs">Primary</Badge>}</div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setZoomLevel(Math.max(50, zoomLevel - 10))}><ZoomOut className="h-4 w-4" /></Button>
          <span className="text-xs font-mono w-12 text-center">{zoomLevel}%</span>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setZoomLevel(Math.min(200, zoomLevel + 10))}><ZoomIn className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" className="h-8 w-8"><RotateCw className="h-4 w-4" /></Button>
        </div>
      </div>
      <ScrollArea className="flex-1">
        {!primaryAttachment ? (
          <div className="flex flex-col items-center justify-center min-h-full gap-2 p-8 text-center bg-muted/20" data-testid="state-no-primary-attachment">
            <Paperclip className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm font-medium">No primary attachment</p>
            <p className="text-xs text-muted-foreground">Set an eligible attachment as primary to preview it here.</p>
          </div>
        ) : isPreviewablePdf ? (
          <div className="p-4 flex items-center justify-center min-h-full bg-muted/20">
            <div className="bg-white shadow-lg border rounded" style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}>
              <div className="w-[500px] h-[700px] p-6 space-y-4">
                <div className="text-center border-b pb-3"><h2 className="text-xl font-bold text-gray-800">INVOICE</h2><p className="text-gray-600 text-sm">Acme Corporation</p></div>
                <div className="grid grid-cols-2 gap-4 text-sm"><div><span className="text-gray-500">Invoice #:</span> INV-2024-0042</div><div><span className="text-gray-500">Date:</span> Jan 10, 2024</div></div>
                <div className="border-t pt-4"><table className="w-full text-xs"><thead><tr className="border-b"><th className="text-left py-2">Description</th><th className="text-right py-2">Qty</th><th className="text-right py-2">Price</th><th className="text-right py-2">Amount</th></tr></thead><tbody><tr className="border-b"><td className="py-2">Dell Laptop</td><td className="text-right">2</td><td className="text-right">$400</td><td className="text-right">$800</td></tr><tr className="border-b"><td className="py-2">Dell Monitor 27"</td><td className="text-right">4</td><td className="text-right">$150</td><td className="text-right">$600</td></tr><tr className="border-b"><td className="py-2">KB & Mouse Combo</td><td className="text-right">10</td><td className="text-right">$80</td><td className="text-right">$800</td></tr></tbody></table></div>
                <div className="border-t pt-4 text-sm"><div className="flex justify-between"><span>Subtotal:</span><span>$2,200.00</span></div><div className="flex justify-between"><span>Tax (10%):</span><span>$250.00</span></div><div className="flex justify-between font-bold text-base mt-2"><span>Total:</span><span>$2,450.00</span></div></div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center min-h-full gap-2 p-8 text-center bg-muted/20" data-testid="state-non-previewable-attachment">
            <div className="p-3 rounded-full bg-muted"><FileText className="h-6 w-6 text-muted-foreground" /></div>
            <p className="text-sm font-medium">{fileName}</p>
            <p className="text-xs text-muted-foreground">Preview isn't available for this file. Download to view the full document.</p>
          </div>
        )}
      </ScrollArea>
      <div className="flex items-center justify-center gap-2 p-2 border-t">
        <Button variant="outline" size="sm" disabled={currentPage <= 1} onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}><ChevronLeft className="h-4 w-4" /></Button>
        <span className="text-sm">Page {currentPage} of {totalPages}</span>
        <Button variant="outline" size="sm" disabled={currentPage >= totalPages} onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}><ChevronRight className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}

interface JourneyStep {
  id: string;
  step: string;
  agentName?: string;
  status: "completed" | "current" | "pending" | "exception";
  timestamp?: string;
  duration?: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

type NewLineFormShape = {
  description: string; lineType: LineItem["lineType"]; isPOLine: boolean;
  quantity: number; uom: string; unitPrice: number; glAccount: string; costCenter: string;
  taxCode: string; taxRate: number; poNumber: string; poLineRef: number; grnReference: string; projectWbs: string;
};

interface CodingLine {
  id: string;
  lineRef: string;
  sourceLineNumber: number;
  sourceDesc: string;
  description: string;
  source: "Invoice Line" | "Tax" | "Freight" | "Handling" | "Other Charge" | "Header Adjustment";
  allocationPct: number;
  amount: number;
  glAccount: string;
  costCenter: string;
  poReference?: string;
  codingSource: "Inherited from PO" | "Business Rule" | "ERP Default" | "Manual" | "Imported";
  validationStatus: "Valid" | "Missing Required Field" | "ERP Validation Pending" | "Ready for Posting" | "Out of Balance";
}

interface InvoiceContentProps {
  invoice: InvoiceHeader;
  invoiceTaxSummary: TaxLine[];
  lineItems: LineItem[];
  lineSubTab: "invoice-lines" | "match-code";
  setLineSubTab: (tab: "invoice-lines" | "match-code") => void;
  codingSourceLineFilter: number | null;
  setCodingSourceLineFilter: (n: number | null) => void;
  attachments: Attachment[];
  onReorderAdditionalAttachments: (reordered: Attachment[]) => void;
  onSetPrimaryAttachment: (attachmentId: string) => void;
  onDeleteAttachment: (attachmentId: string) => void;
  onAddAttachmentFiles: (files: FileList | null, mode: "primary" | "additional") => void;
  onRenameAttachment: (attachmentId: string, newBaseName: string) => boolean;
  onOpenAttachment: (att: Attachment) => void;
  onDownloadAttachment: (att: Attachment) => void;
  canManagePrimaryAttachment: boolean;
  attachmentActionBlockReason: string | null;
  showAddAttachmentDialog: boolean;
  setShowAddAttachmentDialog: (show: boolean) => void;
  primaryFileInputRef: React.RefObject<HTMLInputElement>;
  additionalFileInputRef: React.RefObject<HTMLInputElement>;
  supplierContacts: SupplierContact[];
  approvalChain: ApprovalChain;
  comments: Comment[];
  onAddComment: (comment: Comment) => void;
  onAddReply: (parentId: string, reply: Comment) => void;
  newComment: string;
  setNewComment: React.Dispatch<React.SetStateAction<string>>;
  isInternalComment: boolean;
  setIsInternalComment: (value: boolean) => void;
  auditTrail: AuditEvent[];
  overrideAuditTrail?: AuditEvent[];
  expandedAgentActions: string[];
  toggleAgentAction: (timestamp: string) => void;
  showAddApproverDialog: boolean;
  setShowAddApproverDialog: (value: boolean) => void;
  selectedInsertPosition: number;
  setSelectedInsertPosition: (value: number) => void;
  auditViewMode: "journey" | "full" | "timeline";
  setAuditViewMode: (mode: "journey" | "full" | "timeline") => void;
  auditFilter: string;
  setAuditFilter: (f: string) => void;
  auditPhaseFilter: string;
  setAuditPhaseFilter: (f: string) => void;
  invoiceJourney: JourneyStep[];
  highlightedLineIds: string[] | null;
  setHighlightedLineIds: (lineIds: string[] | null) => void;
  processingMode: string;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  chatTab: "internal" | "supplier" | "all";
  setChatTab: (tab: "internal" | "supplier" | "all") => void;
  onOpenAuditPacket: () => void;
  onEditHeader: () => void;
  onAddLine: () => void;
  isEditingHeader: boolean;
  onSaveHeader: () => void;
  onCancelHeader: () => void;
  editHeaderForm: Partial<InvoiceHeader>;
  setEditHeaderForm: React.Dispatch<React.SetStateAction<Partial<InvoiceHeader>>>;
  // Line Items editing
  isEditingLines: boolean;
  onStartEditLines: () => void;
  onSaveEditLines: () => void;
  onCancelEditLines: () => void;
  editingLinesMap: Record<string, Partial<LineItem>>;
  setEditingLinesMap: React.Dispatch<React.SetStateAction<Record<string, Partial<LineItem>>>>;
  showInlineNewLine: boolean;
  newLineForm: NewLineFormShape;
  setNewLineForm: React.Dispatch<React.SetStateAction<NewLineFormShape>>;
  onConfirmAddLine: () => void;
  onCancelAddLine: () => void;
  onDownloadLines: () => void;
  importFileRef: React.RefObject<HTMLInputElement>;
  onImportLines: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onDeleteLine: (id: string) => void;
  // Tax editing
  isEditingTax: boolean;
  onStartEditTax: () => void;
  onSaveEditTax: () => void;
  onCancelEditTax: () => void;
  editingTaxLines: TaxLine[];
  setEditingTaxLines: React.Dispatch<React.SetStateAction<TaxLine[]>>;
  // Other Charges
  otherCharges: OtherCharge[];
  isEditingCharges: boolean;
  onStartEditCharges: () => void;
  onSaveEditCharges: () => void;
  onCancelEditCharges: () => void;
  editingChargesMap: Record<string, Partial<OtherCharge>>;
  setEditingChargesMap: React.Dispatch<React.SetStateAction<Record<string, Partial<OtherCharge>>>>;
  showInlineNewCharge: boolean;
  setShowInlineNewCharge: React.Dispatch<React.SetStateAction<boolean>>;
  newChargeForm: Omit<OtherCharge, "id">;
  setNewChargeForm: React.Dispatch<React.SetStateAction<Omit<OtherCharge, "id">>>;
  onConfirmAddCharge: () => void;
  onDeleteCharge: (id: string) => void;
  attachmentAuditEntries: AttachmentAuditEntry[];
}

function IntelligencePanel({
  processingMode,
  onViewReasoning,
  embedded = false,
}: {
  processingMode: string;
  onViewReasoning: () => void;
  embedded?: boolean;
}) {
  const isRulesOnly  = processingMode === "rules-only";
  const isAiAgents   = processingMode === "ai-agents";
  const isAiAssisted = processingMode === "ai-assisted";

  const tierPill = (tier: 1|2|3, short?: boolean) => {
    const cfg = {
      1: { label: short ? "T1" : "T1 \u00b7 Your Intelligence", cls: "bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300" },
      2: { label: short ? "T2" : "T2 \u00b7 AP Brain", cls: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300" },
      3: { label: short ? "T3" : "T3 \u00b7 Universal", cls: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400" },
    }[tier];
    return (
      <span className={`text-[9px] px-1.5 py-0.5 rounded font-medium flex items-center gap-1 ${cfg.cls}`}>
        <Layers className="h-2.5 w-2.5" />
        {cfg.label}
      </span>
    );
  };

  const HeaderIcon = isRulesOnly ? CheckSquare : Sparkles;
  const headerColor = isRulesOnly
    ? "text-slate-600 dark:text-slate-400"
    : isAiAgents
    ? "text-violet-600 dark:text-violet-400"
    : "text-blue-600 dark:text-blue-400";
  const modeLabel = isRulesOnly ? "Rules Only" : isAiAgents ? "AI Agents" : "AI Assisted";

  const panelContent = (
    <div className="space-y-4">
        {isRulesOnly ? (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">
              Document processed by Business Rules Engine. No AI inference applied.
            </p>
            {[
              {
                label: "VALIDATION",
                rules: [
                  { id: "DQ-001", name: "Mandatory Field Validation", result: "pass" },
                  { id: "DQ-002", name: "Currency Validity", result: "pass" },
                  { id: "DQ-003", name: "Supplier Active Status", result: "pass" },
                ],
              },
              {
                label: "MATCHING",
                rules: [
                  { id: "MAT-001", name: "PO Match Check", result: "pass" },
                ],
              },
              {
                label: "VARIANCE",
                rules: [
                  { id: "VAR-001", name: "Price Tolerance (\u00b15%)", result: "fail" },
                ],
              },
              {
                label: "AUTO-APPROVAL",
                rules: [
                  { id: "AUT-001", name: "Auto-Approval Eligibility", result: "fail" },
                ],
              },
              {
                label: "APPROVAL ROUTING",
                rules: [
                  { id: "RTE-001", name: "Approval Chain Routing", result: "pass" },
                ],
              },
            ].map((group) => (
              <div key={group.label} className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="h-px flex-1 bg-border" />
                  <span className="text-[10px] font-semibold text-muted-foreground tracking-widest shrink-0">{group.label}</span>
                  <div className="h-px flex-1 bg-border" />
                </div>
                {group.rules.map((r, i) => (
                  <div key={i} className="flex items-center justify-between px-2 py-1.5 rounded bg-muted/40 border text-xs hover-elevate cursor-pointer" data-testid={`rule-row-${r.id}`}>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-muted-foreground text-[10px] shrink-0">{r.id}</span>
                      <span className="truncate">{r.name}</span>
                    </div>
                    <Badge variant="outline"
                      className={`text-[10px] h-5 shrink-0 gap-0.5 ${r.result === "pass"
                        ? "border-green-500 text-green-600 bg-green-50 dark:bg-green-950/30"
                        : "border-red-500 text-red-600 bg-red-50 dark:bg-red-950/30"}`}>
                      {r.result === "pass"
                        ? <CheckCircle className="h-2.5 w-2.5" />
                        : <AlertCircle className="h-2.5 w-2.5" />}
                      {r.result.toUpperCase()}
                    </Badge>
                  </div>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="p-3 rounded-lg bg-violet-50 dark:bg-violet-950/20 border border-violet-200 dark:border-violet-800 space-y-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-xs font-semibold">Recommendation</span>
                <div className="flex items-center gap-1.5">
                  <Badge variant="secondary" className="text-xs">
                    {isAiAgents ? "99%" : "94%"} Confidence
                  </Badge>
                  {tierPill(1)}
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {isAiAgents
                  ? "Invoice auto-approved. Perfect 2-way match against active contract. Tier 1 supplier with 99/100 trust score. Posted to ERP."
                  : "Approve with documented justification. Market analysis shows IT peripherals up 9\u201313% industry-wide. Supplier has consistent approval history."}
              </p>
              {!isAiAgents && (
                <button
                  onClick={onViewReasoning}
                  className="text-[10px] text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-1 mt-1"
                  data-testid="button-view-reasoning">
                  <ScanLine className="h-3 w-3" />
                  View agent reasoning \u2192
                </button>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Risk Assessment</p>
              {[
                { label: "Fraud Risk", level: "Low", barW: "8%", barColor: "bg-green-500", color: "text-green-600", note: "No fraud signals", tier: 3 as const },
                { label: "Duplicate Invoice", level: "None", barW: "2%", barColor: "bg-green-500", color: "text-green-600", note: "Unique across all entities", tier: 2 as const },
                { label: "Policy Compliance", level: isAiAgents ? "Low" : "Medium", barW: isAiAgents ? "5%" : "42%", barColor: isAiAgents ? "bg-green-500" : "bg-amber-500", color: isAiAgents ? "text-green-600" : "text-amber-600", note: isAiAgents ? "All policies satisfied" : "Variance exceeds 5% tolerance", tier: 1 as const },
              ].map((risk, i) => (
                <Tooltip key={i}>
                  <TooltipTrigger asChild>
                    <div className="space-y-1 cursor-help">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">{risk.label}</span>
                        <div className="flex items-center gap-1.5">
                          {tierPill(risk.tier, true)}
                          <span className={`text-xs font-semibold ${risk.color}`}>{risk.level}</span>
                        </div>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${risk.barColor}`} style={{ width: risk.barW }} />
                      </div>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent className="text-xs max-w-[180px]">{risk.note}</TooltipContent>
                </Tooltip>
              ))}
            </div>

            {isAiAssisted && (
              <div className="flex items-start gap-2 p-2.5 rounded-md bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800">
                <Users className="h-3.5 w-3.5 text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-[10px] text-blue-700 dark:text-blue-400 leading-relaxed">
                  AI Assisted — recommendations are advisory. Every action requires human confirmation before execution.
                </p>
              </div>
            )}
            {isAiAgents && (
              <div className="flex items-start gap-2 p-2.5 rounded-md bg-violet-50 dark:bg-violet-950/20 border border-violet-200 dark:border-violet-800">
                <Cpu className="h-3.5 w-3.5 text-violet-600 flex-shrink-0 mt-0.5" />
                <p className="text-[10px] text-violet-700 dark:text-violet-400 leading-relaxed">
                  AI Agents — processed autonomously. All pipeline stages executed without human intervention. Confidence 99% exceeded 95% autonomous threshold.
                </p>
              </div>
            )}
          </>
        )}
    </div>
  );

  if (embedded) {
    return <div className="p-3" data-testid="panel-intelligence-embedded">{panelContent}</div>;
  }

  return (
    <Card data-testid="card-intelligence-panel">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HeaderIcon className={`h-5 w-5 ${headerColor}`} />
            <CardTitle className="text-base font-medium">
              {isRulesOnly ? "Rules Applied" : "AI Analysis"}
            </CardTitle>
          </div>
          <Badge variant="outline" className={`text-[10px] ${headerColor} border-current`}>
            {modeLabel}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>{panelContent}</CardContent>
    </Card>
  );
}

type DocumentExceptionItem = (typeof INVOICE_EXCEPTIONS_MAP)[string]["taskOwners"][number];

const ACTIVE_EXCEPTION_STATUS_META: Record<string, { label: string; cls: string; rank: number }> = {
  escalated:   { label: "Escalated",   cls: "text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800", rank: 1 },
  in_progress: { label: "In Progress", cls: "text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800", rank: 2 },
  blocked:     { label: "Blocked",     cls: "text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800", rank: 3 },
  waiting:     { label: "Waiting",     cls: "text-muted-foreground bg-muted border-border", rank: 3 },
  open:        { label: "Open",        cls: "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800", rank: 4 },
};

function getActiveDocumentExceptions(documentNumber: string): DocumentExceptionItem[] {
  const data = INVOICE_EXCEPTIONS_MAP[documentNumber];
  if (!data) return [];
  return data.taskOwners
    .filter(t => t.resolutionStatus in ACTIVE_EXCEPTION_STATUS_META)
    .slice()
    .sort((a, b) => {
      const blockRank = (t: DocumentExceptionItem) => (t.blocks ? 0 : 1);
      if (blockRank(a) !== blockRank(b)) return blockRank(a) - blockRank(b);
      return (ACTIVE_EXCEPTION_STATUS_META[a.resolutionStatus]?.rank ?? 9) - (ACTIVE_EXCEPTION_STATUS_META[b.resolutionStatus]?.rank ?? 9);
    });
}

function DocumentSidebarSections({
  documentNumber,
  processingMode,
  onViewReasoning,
  onExceptionClick,
}: {
  documentNumber: string;
  processingMode: string;
  onViewReasoning: () => void;
  onExceptionClick?: (ex: DocumentExceptionItem) => void;
}) {
  const [expandedSection, setExpandedSection] = useState<"exceptions" | "rules">("exceptions");
  const activeExceptions = getActiveDocumentExceptions(documentNumber);
  const isRulesOnly = processingMode === "rules-only";
  const rulesLabel = isRulesOnly ? "Rules Applied" : "AI Analysis";
  const RulesIcon = isRulesOnly ? CheckSquare : Sparkles;

  return (
    <div className="flex flex-col border-b" data-testid="sidebar-accordion-sections">
      <button
        onClick={() => setExpandedSection("exceptions")}
        className="w-full flex items-center justify-between gap-2 px-3 py-2.5 hover-elevate"
        data-testid="button-section-active-exceptions"
      >
        <div className="flex items-center gap-2 min-w-0">
          <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
          <span className="text-sm font-medium">Active exceptions</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 font-semibold" data-testid="text-active-exceptions-count">
            {activeExceptions.length}
          </span>
        </div>
        {expandedSection === "exceptions"
          ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" />
          : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />}
      </button>
      {expandedSection === "exceptions" && (
        <div className="px-3 pb-3 space-y-2" data-testid="section-active-exceptions">
          {activeExceptions.length === 0 ? (
            <div className="rounded-md border bg-muted/30 p-4 text-center" data-testid="empty-active-exceptions">
              <CheckCircle className="h-5 w-5 text-green-600 mx-auto mb-1.5" />
              <p className="text-sm font-medium">No active exceptions</p>
              <p className="text-xs text-muted-foreground mt-0.5">This document has no unresolved exceptions.</p>
            </div>
          ) : (
            activeExceptions.map((ex, exIndex) => {
              const meta = ACTIVE_EXCEPTION_STATUS_META[ex.resolutionStatus];
              const clickable = !!onExceptionClick;
              return (
                <div
                  key={`${ex.exceptionType}-${exIndex}`}
                  onClick={() => onExceptionClick?.(ex)}
                  role={clickable ? "button" : undefined}
                  className={`rounded-md border bg-muted/20 p-2.5 space-y-1.5 ${clickable ? "cursor-pointer hover-elevate" : ""}`}
                  data-testid={`card-active-exception-${ex.exceptionType.replace(/\s+/g, "-").toLowerCase()}`}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <p className="text-sm font-medium leading-tight">{ex.exceptionType}</p>
                    {meta && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium shrink-0 ${meta.cls}`}>
                        {meta.label}
                      </span>
                    )}
                  </div>
                  <div className="space-y-0.5">
                    {ex.supportingConditionText && (
                      <p className="text-xs text-muted-foreground" data-testid={`text-exception-condition-${ex.exceptionType.replace(/\s+/g, "-").toLowerCase()}`}>{ex.supportingConditionText}</p>
                    )}
                    {ex.ownerName && (
                      <p className="text-xs text-muted-foreground">Owner: {ex.ownerName}{ex.ownerRole ? ` \u00b7 ${ex.ownerRole}` : ""}</p>
                    )}
                    {ex.dueDate && <p className="text-xs text-muted-foreground">Due: {ex.dueDate}</p>}
                    {ex.blocks && <p className="text-xs text-amber-700 dark:text-amber-400">Blocks: {ex.blocks}</p>}
                    {ex.blockedBy && <p className="text-xs text-muted-foreground">Waiting on: {ex.blockedBy}</p>}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      <div className="border-t" />

      <button
        onClick={() => setExpandedSection("rules")}
        className="w-full flex items-center justify-between gap-2 px-3 py-2.5 hover-elevate"
        data-testid="button-section-rules-applied"
      >
        <div className="flex items-center gap-2 min-w-0">
          <RulesIcon className={`h-4 w-4 shrink-0 ${isRulesOnly ? "text-slate-600 dark:text-slate-400" : "text-violet-600 dark:text-violet-400"}`} />
          <span className="text-sm font-medium">{rulesLabel}</span>
        </div>
        {expandedSection === "rules"
          ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" />
          : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />}
      </button>
      {expandedSection === "rules" && (
        <IntelligencePanel processingMode={processingMode} onViewReasoning={onViewReasoning} embedded />
      )}
    </div>
  );
}

function PipelineProgress({
  steps,
  processingMode,
  onStepClick,
}: {
  steps: JourneyStep[];
  processingMode: string;
  onStepClick?: (stepId: string) => void;
}) {
  const modeConfig = ({
    "rules-only": {
      label: "Business Rules Engine",
      color: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    },
    "ai-assisted": {
      label: "AI Assisted",
      color: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
    },
    "ai-agents": {
      label: "AI Agents \u00b7 Autonomous",
      color: "bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300",
    },
  } as Record<string, { label: string; color: string }>)[processingMode] ?? {
    label: "AI Assisted",
    color: "bg-blue-100 text-blue-700",
  };

  return (
    <div className="rounded-lg border bg-card px-4 pt-3 pb-4" data-testid="card-pipeline-progress">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <ScanLine className="h-3.5 w-3.5" />
          Document Pipeline Progress
        </p>
        <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-medium ${modeConfig.color}`}>
          {modeConfig.label}
        </span>
      </div>

      <div className="flex items-start w-full">
        {steps.map((step, idx) => {
          const isLast      = idx === steps.length - 1;
          const isCompleted = step.status === "completed";
          const isCurrent   = step.status === "current";
          const isException = step.status === "exception";
          const isPending   = step.status === "pending";

          const dotColor = isCompleted
            ? "bg-green-600 text-white"
            : isCurrent
            ? "bg-primary text-primary-foreground ring-2 ring-primary/20"
            : isException
            ? "bg-destructive text-white"
            : "bg-muted text-muted-foreground border border-border";

          const lineColor = isCompleted
            ? "bg-green-400"
            : isException
            ? "bg-destructive/30"
            : "bg-border";

          const labelColor = isCurrent
            ? "text-primary"
            : isException
            ? "text-destructive"
            : isPending
            ? "text-muted-foreground/40"
            : "text-foreground";

          return (
            <div
              key={step.id}
              className={`flex items-start ${isLast ? "flex-shrink-0" : "flex-1 min-w-0"}`}
            >
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex flex-col items-center flex-shrink-0 w-[64px]">
                    <div
                      className={`rounded-full p-1.5 ${dotColor} ${(isCompleted || isException) && onStepClick ? "cursor-pointer hover:ring-2 hover:ring-offset-1 hover:ring-primary/50 transition-all" : ""}`}
                      onClick={() => (isCompleted || isException) && onStepClick?.(step.id)}
                    >
                      <step.icon className="h-3.5 w-3.5" />
                    </div>
                    <p className={`text-[11px] font-medium mt-1 text-center leading-tight w-full truncate px-0.5 ${labelColor}`}>
                      {step.step}
                    </p>
                    {!isPending && processingMode !== "rules-only" && step.agentName && (
                      <p className="text-[10px] text-muted-foreground text-center leading-tight mt-0.5 w-full truncate px-0.5">
                        {step.agentName}
                      </p>
                    )}
                    {step.duration && step.duration !== "\u2014" && !isPending && (
                      <p className="text-[10px] font-mono text-muted-foreground/60 mt-0.5">
                        {step.duration}
                      </p>
                    )}
                    {isCurrent && (
                      <Badge className="text-[9px] px-1 py-0 mt-1 bg-primary/10 text-primary border-primary/20 rounded-full">
                        Now
                      </Badge>
                    )}
                    {isException && (
                      <Badge className="text-[9px] px-1 py-0 mt-1 bg-red-100 text-red-700 rounded-full">
                        Review
                      </Badge>
                    )}
                    {isCompleted && processingMode === "ai-agents" && (
                      <Badge className="text-[9px] px-1 py-0 mt-1 bg-violet-100 text-violet-700 rounded-full">
                        Auto
                      </Badge>
                    )}
                  </div>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="text-xs max-w-[180px]">
                  <p className="font-semibold">{step.step}</p>
                  {step.agentName && (
                    <p className="text-muted-foreground">{step.agentName}</p>
                  )}
                  <p className="text-muted-foreground mt-0.5">{step.description}</p>
                  {step.duration && step.duration !== "\u2014" && (
                    <p className="font-mono text-muted-foreground">{step.duration}</p>
                  )}
                </TooltipContent>
              </Tooltip>

              {!isLast && (
                <div className="flex-1 flex items-center pt-[14px] px-0.5">
                  <div className={`w-full h-px ${lineColor}`} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function InvoiceContent({
  invoice, invoiceTaxSummary, lineItems, lineSubTab, setLineSubTab, codingSourceLineFilter, setCodingSourceLineFilter, attachments, onReorderAdditionalAttachments, onSetPrimaryAttachment, onDeleteAttachment,
  onAddAttachmentFiles, onRenameAttachment, onOpenAttachment, onDownloadAttachment, canManagePrimaryAttachment, attachmentActionBlockReason,
  showAddAttachmentDialog, setShowAddAttachmentDialog, primaryFileInputRef, additionalFileInputRef, supplierContacts, approvalChain,
  comments, onAddComment, onAddReply, newComment, setNewComment, isInternalComment, setIsInternalComment, auditTrail, overrideAuditTrail, expandedAgentActions, toggleAgentAction,
  showAddApproverDialog, setShowAddApproverDialog, selectedInsertPosition, setSelectedInsertPosition,
  auditViewMode, setAuditViewMode, invoiceJourney,
  auditFilter, setAuditFilter, auditPhaseFilter, setAuditPhaseFilter,
  highlightedLineIds, setHighlightedLineIds, processingMode,
  activeTab, setActiveTab, chatTab, setChatTab, onOpenAuditPacket,
  onEditHeader, onAddLine,
  isEditingHeader, onSaveHeader, onCancelHeader, editHeaderForm, setEditHeaderForm,
  isEditingLines, onStartEditLines, onSaveEditLines, onCancelEditLines, editingLinesMap, setEditingLinesMap,
  showInlineNewLine, newLineForm, setNewLineForm, onConfirmAddLine, onCancelAddLine,
  onDownloadLines, importFileRef, onImportLines, onDeleteLine,
  isEditingTax, onStartEditTax, onSaveEditTax, onCancelEditTax, editingTaxLines, setEditingTaxLines,
  otherCharges, isEditingCharges, onStartEditCharges, onSaveEditCharges, onCancelEditCharges,
  editingChargesMap, setEditingChargesMap, showInlineNewCharge, setShowInlineNewCharge,
  newChargeForm, setNewChargeForm, onConfirmAddCharge, onDeleteCharge,
  attachmentAuditEntries,
}: InvoiceContentProps) {
  const poLines = lineItems.filter(l => l.isPOLine);
  const nonPoLines = lineItems.filter(l => !l.isPOLine);

  const { savedFieldConfigs, customFields: ctxCustomFields } = useFieldSettings();
  const isFieldVisible = (id: string) => savedFieldConfigs[id]?.visibilityInvoiceDetail ?? true;

  // ── Coding lines mock data ──────────────────────────────────────────────────
  const codingLines: CodingLine[] = [
    { id: "cl_10_1", lineRef: "10.1", sourceLineNumber: 10, sourceDesc: "Dell Laptop - Latitude 5520", description: "IT Equipment — IT Dept", source: "Invoice Line", allocationPct: 50, amount: 400.00, glAccount: "5100 — IT Equipment", costCenter: "CC-1000 IT Dept", codingSource: "Inherited from PO", validationStatus: "Valid" },
    { id: "cl_10_2", lineRef: "10.2", sourceLineNumber: 10, sourceDesc: "Dell Laptop - Latitude 5520", description: "IT Equipment — Finance Dept", source: "Invoice Line", allocationPct: 50, amount: 400.00, glAccount: "5100 — IT Equipment", costCenter: "CC-2000 Finance", codingSource: "Manual", validationStatus: "Valid" },
    { id: "cl_20_1", lineRef: "20.1", sourceLineNumber: 20, sourceDesc: "Dell Monitor - 27\" 4K UHD", description: "IT Equipment — IT Dept", source: "Invoice Line", allocationPct: 100, amount: 600.00, glAccount: "5100 — IT Equipment", costCenter: "CC-1000 IT Dept", codingSource: "Inherited from PO", validationStatus: "Valid" },
    { id: "cl_30_1", lineRef: "30.1", sourceLineNumber: 30, sourceDesc: "Wireless Keyboard & Mouse Combo", description: "IT Equipment — IT Dept", source: "Invoice Line", allocationPct: 40, amount: 320.00, glAccount: "5100 — IT Equipment", costCenter: "CC-1000 IT Dept", codingSource: "Business Rule", validationStatus: "ERP Validation Pending" },
    { id: "cl_30_2", lineRef: "30.2", sourceLineNumber: 30, sourceDesc: "Wireless Keyboard & Mouse Combo", description: "IT Equipment — Finance Dept", source: "Invoice Line", allocationPct: 40, amount: 320.00, glAccount: "5100 — IT Equipment", costCenter: "CC-2000 Finance", codingSource: "Business Rule", validationStatus: "ERP Validation Pending" },
    { id: "cl_30_3", lineRef: "30.3", sourceLineNumber: 30, sourceDesc: "Wireless Keyboard & Mouse Combo", description: "IT Equipment — Operations", source: "Invoice Line", allocationPct: 20, amount: 160.00, glAccount: "5100 — IT Equipment", costCenter: "CC-3000 Operations", codingSource: "Business Rule", validationStatus: "ERP Validation Pending" },
    { id: "cl_40_1", lineRef: "40.1", sourceLineNumber: 40, sourceDesc: "Express Shipping & Handling", description: "Freight — IT Dept", source: "Freight", allocationPct: 100, amount: 250.00, glAccount: "6200 — Freight", costCenter: "CC-1000 IT Dept", codingSource: "Business Rule", validationStatus: "Valid" },
  ];
  interface POBalance { qtyInvoiced: number; qtyOpen: number; amtInvoiced: number; amtOpen: number; }
  const PO_BALANCE_MOCK: Record<number, POBalance> = {
    10: { qtyInvoiced: 2, qtyOpen: 8, amtInvoiced: 800, amtOpen: 3200 },
    20: { qtyInvoiced: 4, qtyOpen: 6, amtInvoiced: 600, amtOpen: 900 },
    30: { qtyInvoiced: 10, qtyOpen: 0, amtInvoiced: 800, amtOpen: 0 },
  };
  const getCodingBadge = (_line: LineItem, lineCodes: CodingLine[]): { label: string; className: string; showSplitIcon: boolean } => {
    if (lineCodes.length === 0) return { label: "Missing Coding", className: "bg-destructive/10 text-destructive", showSplitIcon: false };
    if (lineCodes.length > 1) return { label: `Split (${lineCodes.length})`, className: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300", showSplitIcon: true };
    if (lineCodes[0]?.codingSource === "Inherited from PO") return { label: "Inherited from PO", className: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300", showSplitIcon: false };
    return { label: "Coded", className: "bg-[#30914c]/10 text-[#30914c]", showSplitIcon: false };
  };

  const [expandedLineIds, setExpandedLineIds] = useState<string[]>([]);
  const [reorderMode, setReorderMode] = useState(false);
  const [renamingAttachmentId, setRenamingAttachmentId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [confirmDeleteAttachmentId, setConfirmDeleteAttachmentId] = useState<string | null>(null);
  const [addAttachmentMode, setAddAttachmentMode] = useState<"choose" | null>(null);
  const dragIdRef = useRef<string | null>(null);
  const dragOverIdRef = useRef<string | null>(null);

  const activeAttachmentsList = attachments.filter(a => !a.isDeleted);
  const primaryAttachmentInTab = activeAttachmentsList.find(a => a.attachmentType === "primary");
  const additionalAttachments = activeAttachmentsList
    .filter(a => a.attachmentType === "additional")
    .sort((a, b) => a.displayOrder - b.displayOrder);
  const sortedAttachmentsForDisplay = primaryAttachmentInTab
    ? [primaryAttachmentInTab, ...additionalAttachments]
    : additionalAttachments;

  const handleDragStart = (id: string) => { dragIdRef.current = id; };
  const handleDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    dragOverIdRef.current = id;
  };
  const handleDrop = () => {
    const fromId = dragIdRef.current;
    const toId = dragOverIdRef.current;
    if (!fromId || !toId || fromId === toId) return;
    const sorted = [...additionalAttachments];
    const fromIdx = sorted.findIndex(a => a.id === fromId);
    const toIdx = sorted.findIndex(a => a.id === toId);
    if (fromIdx === -1 || toIdx === -1) return;
    const reordered = [...sorted];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);
    onReorderAdditionalAttachments(reordered);
    dragIdRef.current = null;
    dragOverIdRef.current = null;
  };
  const handleDragEnd = () => {
    dragIdRef.current = null;
    dragOverIdRef.current = null;
  };
  
  const toggleLineExpansion = (lineId: string) => {
    setExpandedLineIds(prev => prev.includes(lineId) ? prev.filter(id => id !== lineId) : [...prev, lineId]);
  };

  // Comment functionality
  const [reactions, setReactions] = useState<Record<string, number>>({});
  const [myReactions, setMyReactions] = useState<Set<string>>(new Set());
  const composeRef = useRef<HTMLTextAreaElement>(null);
  const attachFileRef = useRef<HTMLInputElement>(null);
  const replyRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});

  // Inline reply state
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [showAllComments, setShowAllComments] = useState(false);
  const [expandedReplies, setExpandedReplies] = useState<Set<string>>(new Set());
  const toggleReplies = (commentId: string) =>
    setExpandedReplies(prev => {
      const next = new Set(prev);
      next.has(commentId) ? next.delete(commentId) : next.add(commentId);
      return next;
    });
  const [replyText, setReplyText] = useState('');
  const [auditEventFilter, setAuditEventFilter] = useState("all");

  const handleReply = (comment: Comment) => {
    const prefix = `@${comment.user} `;
    setReplyingToId(comment.id);
    setReplyText(prefix);
    setTimeout(() => {
      const el = replyRefs.current[comment.id];
      el?.focus();
      el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);
  };

  const handleCancelReply = () => {
    setReplyingToId(null);
    setReplyText('');
  };

  const handlePostReply = (parentId: string, isInternal: boolean) => {
    const text = replyText.trim();
    if (!text) return;
    const mentions = Array.from(text.matchAll(/@(\w+)/g)).map(m => m[1]);
    const reply: Comment = {
      id: String(Date.now()),
      user: "Mohanraja Sivakumar",
      userInitials: "MS",
      timestamp: new Date().toLocaleString('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).replace(',', ''),
      content: text,
      isInternal,
      mentions,
    };
    onAddReply(parentId, reply);
    // Auto-expand the parent thread so the new reply is immediately visible
    setExpandedReplies(prev => new Set([...prev, parentId]));
    setReplyingToId(null);
    setReplyText('');
  };

  // Flatten a nested reply tree into a single ordered array for display.
  const flattenReplies = (replies: Comment[]): Comment[] => {
    const result: Comment[] = [];
    const walk = (items: Comment[]) => {
      for (const r of items) {
        result.push(r);
        if ((r.replies ?? []).length > 0) walk(r.replies!);
      }
    };
    walk(replies);
    return result;
  };

  // Flat renderer — all replies (including replies-to-replies) appear at a single
  // indentation level under the root comment. rootCommentId is the top-level comment's
  // id; new replies from inside this list are always appended there.
  const renderReplies = (replies: Comment[], isInternal: boolean, rootCommentId: string): React.ReactNode => {
    const flat = flattenReplies(replies);
    return (
      <div className="mt-2 space-y-2 pl-4 border-l-2 border-muted">
        {flat.map(reply => (
          <div key={reply.id} className="group/reply flex gap-2" data-testid={`reply-${reply.id}`}>
            <Avatar className="h-6 w-6 flex-shrink-0 mt-0.5">
              <AvatarFallback className="text-[10px] bg-muted">{reply.userInitials}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0 bg-muted/40 rounded-md px-3 py-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold">{reply.user}</span>
                <span className="text-[10px] text-muted-foreground">{reply.timestamp}</span>
              </div>
              <p className="text-sm mt-0.5 leading-relaxed">{renderCommentContent(reply.content)}</p>
              <div className="mt-1 invisible group-hover/reply:visible">
                <Button variant="ghost" size="sm" className="text-xs text-muted-foreground h-6 px-1.5"
                  onClick={() => handleReply(reply)} data-testid={`button-reply-reply-${reply.id}`}>
                  <Reply className="h-3 w-3 mr-1" />Reply
                </Button>
              </div>
              {/* Inline compose — always posts to the root comment, not nested further */}
              {replyingToId === reply.id && (
                <div className="mt-2 border-t pt-2" data-testid={`reply-compose-${reply.id}`}>
                  <div className="flex gap-2">
                    <Avatar className="h-6 w-6 flex-shrink-0 mt-1">
                      <AvatarFallback className="text-[10px] bg-muted">MS</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-2">
                      <div className="relative">
                        <Textarea
                          ref={el => { replyRefs.current[reply.id] = el; }}
                          value={replyText}
                          onChange={e => {
                            const val = e.target.value;
                            setReplyText(val);
                            const cursor = e.target.selectionStart ?? val.length;
                            const before = val.slice(0, cursor);
                            const match = before.match(/@(\w*)$/);
                            if (match) { setReplyMentionQuery(match[1]); setReplyMentionDropdownOpen(true); }
                            else { setReplyMentionDropdownOpen(false); setReplyMentionQuery(''); }
                          }}
                          onKeyDown={e => {
                            if (e.key === 'Escape') { setReplyMentionDropdownOpen(false); handleCancelReply(); }
                            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handlePostReply(rootCommentId, isInternal);
                          }}
                          placeholder={`Reply to ${reply.user.split(' ')[0]}...`}
                          className="resize-none text-sm min-h-[60px]"
                          data-testid={`input-reply-${reply.id}`}
                        />
                        {replyMentionDropdownOpen && replyingToId === reply.id && (() => {
                          const filtered = TEAM_MEMBERS.filter(m => m.name.toLowerCase().includes(replyMentionQuery.toLowerCase()));
                          if (filtered.length === 0) return null;
                          return (
                            <div className="absolute z-50 bottom-full mb-1 left-0 w-56 rounded-md border bg-popover shadow-md overflow-hidden">
                              {filtered.map(member => (
                                <button key={member.name} className="flex items-center gap-2 w-full px-3 py-2 text-sm hover-elevate text-left"
                                  onMouseDown={e => { e.preventDefault(); handleSelectReplyMention(member.name, reply.id); }}>
                                  <Avatar className="h-6 w-6 flex-shrink-0">
                                    <AvatarFallback className="text-[10px] bg-muted">{member.initials}</AvatarFallback>
                                  </Avatar>
                                  <span>{member.name}</span>
                                </button>
                              ))}
                            </div>
                          );
                        })()}
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="sm" className="text-xs" onClick={handleCancelReply}>Cancel</Button>
                        <Button size="sm" className="bg-[#FA1468] text-white text-xs" disabled={!replyText.trim()}
                          onClick={() => handlePostReply(rootCommentId, isInternal)}>
                          <Send className="h-3 w-3 mr-1" />Reply
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const handleReact = (commentId: string) => {
    setMyReactions(prev => {
      const next = new Set(prev);
      if (next.has(commentId)) {
        next.delete(commentId);
        setReactions(r => ({ ...r, [commentId]: Math.max(0, (r[commentId] ?? 1) - 1) }));
      } else {
        next.add(commentId);
        setReactions(r => ({ ...r, [commentId]: (r[commentId] ?? 0) + 1 }));
      }
      return next;
    });
  };

  const [mentionDropdownOpen, setMentionDropdownOpen] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  const [replyMentionDropdownOpen, setReplyMentionDropdownOpen] = useState(false);
  const [replyMentionQuery, setReplyMentionQuery] = useState('');

  const TEAM_MEMBERS = [
    { name: "John Smith", initials: "JS" },
    { name: "Maria Garcia", initials: "MG" },
    { name: "Sarah Johnson", initials: "SJ" },
    { name: "Mohanraja Sivakumar", initials: "MS" },
  ];

  const renderCommentContent = (content: string) => {
    // Match @Full Name (second word must be capitalised) or @singleword
    const parts = content.split(/(@\w+(?:\s+[A-Z]\w+)?)/g);
    return parts.map((part, i) =>
      /^@\w+(?:\s+[A-Z]\w+)?$/.test(part)
        ? <span key={i} className="text-[#FA1468] font-medium">{part}</span>
        : <span key={i}>{part}</span>
    );
  };

  const handleSelectMention = (memberName: string) => {
    const el = composeRef.current;
    const cursor = el?.selectionStart ?? newComment.length;
    const textBefore = newComment.slice(0, cursor);
    const textAfter = newComment.slice(cursor);
    const replaced = textBefore.replace(/@(\w*)$/, `@${memberName} `);
    setNewComment(replaced + textAfter);
    setMentionDropdownOpen(false);
    setMentionQuery('');
    setTimeout(() => {
      el?.focus();
      el?.setSelectionRange(replaced.length, replaced.length);
    }, 10);
  };

  const handleSelectReplyMention = (memberName: string, commentId: string) => {
    const el = replyRefs.current[commentId];
    const cursor = el?.selectionStart ?? replyText.length;
    const textBefore = replyText.slice(0, cursor);
    const textAfter = replyText.slice(cursor);
    const replaced = textBefore.replace(/@(\w*)$/, `@${memberName} `);
    setReplyText(replaced + textAfter);
    setReplyMentionDropdownOpen(false);
    setReplyMentionQuery('');
    setTimeout(() => {
      el?.focus();
      el?.setSelectionRange(replaced.length, replaced.length);
    }, 10);
  };

  const handleMention = () => {
    const el = composeRef.current;
    if (!el) return;
    const start = el.selectionStart ?? newComment.length;
    const updated = newComment.slice(0, start) + '@' + newComment.slice(start);
    setNewComment(updated);
    setMentionQuery('');
    setMentionDropdownOpen(true);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + 1, start + 1);
    }, 10);
  };

  const handleAttach = () => {
    attachFileRef.current?.click();
  };

  const handlePostComment = () => {
    const text = newComment.trim();
    if (!text) return;
    const mentions = Array.from(text.matchAll(/@(\w+)/g)).map(m => m[1]);
    const newC: Comment = {
      id: String(Date.now()),
      user: "Mohanraja Sivakumar",
      userInitials: "MS",
      timestamp: new Date().toLocaleString('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).replace(',', ''),
      content: text,
      isInternal: isInternalComment,
      mentions,
    };
    onAddComment(newC);
    setNewComment('');
    composeRef.current?.focus();
  };
  
  const getEffectiveAllocations = (line: LineItem): LineAllocation[] => {
    if (line.allocations && line.allocations.length > 0) {
      return line.allocations;
    }
    return [{ id: `${line.id}-default`, glAccount: line.glAccount, costCenter: line.costCenter, project: line.projectWbs, percentage: 100, amount: line.lineAmount }];
  };
  
  const hasSplitAllocations = (line: LineItem): boolean => {
    return (line.allocations?.length ?? 0) > 1;
  };

  return (
    <div className="space-y-6">

          {activeTab === "summary" && (
            <div className="space-y-4">

              {invoice.status === "Exception" && processingMode !== "rules-only" && (
                <div className="rounded-xl border-2 border-destructive/30 bg-gradient-to-b from-destructive/5 to-transparent overflow-hidden" data-testid="card-ai-decision">
                  <div className="flex items-center justify-between gap-4 px-4 py-2.5 bg-destructive/10 border-b border-destructive/20 flex-wrap">
                    <div className="flex items-center gap-2">
                      <AlertOctagon className="h-4 w-4 text-destructive" />
                      <span className="text-sm font-semibold text-destructive">{invoice.exceptionType}</span>
                      <span className="text-xs text-muted-foreground">
                        &middot; {invoice.exceptionType === "Price Variance" ? "Line 20 · Network Switch · +$800 (+20%)" : invoice.exceptionType}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        SLA: 18h remaining
                      </span>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {invoice.currentAssignee}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4 items-start">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Sparkles className="h-4 w-4 text-violet-500" />
                        <span className="text-xs font-semibold text-violet-700 dark:text-violet-400">AI Recommendation</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300 font-medium">94% confident</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-50 text-violet-600 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-800 flex items-center gap-1">
                          <Layers className="h-2.5 w-2.5" />
                          T1 &middot; Your Intelligence
                        </span>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-0.5 w-6 h-6 rounded-full bg-green-100 dark:bg-green-900/40 flex items-center justify-center">
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-foreground">Approve this document</p>
                          <p className="text-sm text-muted-foreground mt-0.5 leading-relaxed">
                            3 identical variances from Tech Solutions in the last 90 days — all approved. Pattern consistent with supply chain price adjustments. No active price agreement to reference.
                          </p>
                          <button
                            onClick={() => setActiveTab("audit")}
                            className="text-xs text-violet-600 dark:text-violet-400 hover:underline mt-1.5 flex items-center gap-1"
                            data-testid="link-agent-reasoning"
                          >
                            <ScanLine className="h-3 w-3" />
                            See full agent reasoning
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 min-w-[160px]">
                      <Button className="w-full bg-green-600 text-white justify-start" data-testid="button-approve-ai">
                        <CheckCircle2 className="h-4 w-4 mr-2 flex-shrink-0" />
                        Approve
                      </Button>
                      <Button variant="outline" className="w-full justify-start text-muted-foreground" data-testid="button-request-info">
                        <MessageSquare className="h-4 w-4 mr-2 flex-shrink-0" />
                        Request Info
                      </Button>
                      <Button variant="outline" className="w-full justify-start border-red-200 text-red-600 dark:border-red-800 dark:text-red-400" data-testid="button-reject-ai">
                        <XCircle className="h-4 w-4 mr-2 flex-shrink-0" />
                        Reject
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {invoice.status === "Exception" && processingMode === "rules-only" && (
                <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/20 p-4" data-testid="card-exception-notice">
                  <p className="font-medium text-amber-800 dark:text-amber-300">Price Variance Exception</p>
                  <p className="text-sm text-muted-foreground">Rule VAR-001 failed &middot; Requires manual review</p>
                </div>
              )}

              {(() => {
                const exData = INVOICE_EXCEPTIONS_MAP[invoice.invoiceNumber];
                if (!exData) return null;
                const statusColors: Record<string, string> = {
                  in_progress: "text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800",
                  waiting: "text-muted-foreground bg-muted border-border",
                  blocked: "text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800",
                  escalated: "text-destructive bg-destructive/10 border-destructive/30",
                  open: "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800",
                  resolved: "text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-950/40 border-green-200 dark:border-green-800",
                };
                return (
                  <Card data-testid="card-exception-ownership">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <CardTitle className="text-base font-medium flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 text-amber-500" />
                          Exception Ownership
                        </CardTitle>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-muted-foreground">
                            Progress:
                          </span>
                          <span className="text-xs font-semibold">
                            {exData.resolvedExceptions} / {exData.totalExceptions} resolved
                          </span>
                          <div className="flex gap-0.5">
                            {Array.from({ length: exData.totalExceptions }).map((_, i) => (
                              <div
                                key={i}
                                className={`h-1.5 w-6 rounded-full ${i < exData.resolvedExceptions ? "bg-green-500" : "bg-muted"}`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div>
                          <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-1">Case Owner</p>
                          <div className="flex items-center gap-2">
                            <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center text-xs font-medium flex-shrink-0">
                              {invoice.currentAssignee.split(" ").map(n => n[0]).join("")}
                            </div>
                            <div>
                              <p className="text-sm font-medium leading-tight">{invoice.currentAssignee}</p>
                              <p className="text-xs text-muted-foreground">AP Specialist</p>
                            </div>
                          </div>
                        </div>
                        <div>
                          <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-1">Current Action Owner</p>
                          <div className="flex items-center gap-2">
                            <div className="h-6 w-6 rounded-full bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center text-xs font-medium text-amber-800 dark:text-amber-300 flex-shrink-0">
                              {exData.currentActionOwner.split(" ").map(n => n[0]).join("")}
                            </div>
                            <div>
                              <p className="text-sm font-medium leading-tight">{exData.currentActionOwner}</p>
                              <p className="text-xs text-muted-foreground">{exData.currentActionOwnerRole}</p>
                            </div>
                          </div>
                        </div>
                        <div>
                          <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-1">Active Task Owners</p>
                          <div className="flex -space-x-1.5">
                            {exData.taskOwners
                              .filter((t, i, arr) => arr.findIndex(x => x.ownerName === t.ownerName) === i)
                              .map((t, i) => (
                                <Tooltip key={i}>
                                  <TooltipTrigger asChild>
                                    <div className="h-6 w-6 rounded-full bg-muted border-2 border-background flex items-center justify-center text-xs font-medium cursor-default">
                                      {t.ownerName.split(" ").map(n => n[0]).join("")}
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p className="font-medium">{t.ownerName}</p>
                                    <p className="text-xs text-muted-foreground">{t.ownerRole}</p>
                                  </TooltipContent>
                                </Tooltip>
                              ))}
                            <span className="ml-3 text-xs text-muted-foreground self-center">
                              {exData.taskOwners.filter((t, i, arr) => arr.findIndex(x => x.ownerName === t.ownerName) === i).length} owners
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="border rounded-lg overflow-hidden">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="bg-muted/40 border-b">
                              <th className="text-left px-3 py-2 text-xs font-medium text-muted-foreground">Exception</th>
                              <th className="text-left px-3 py-2 text-xs font-medium text-muted-foreground">Task Owner</th>
                              <th className="text-left px-3 py-2 text-xs font-medium text-muted-foreground">Status</th>
                              <th className="text-left px-3 py-2 text-xs font-medium text-muted-foreground">Dependency</th>
                              <th className="text-left px-3 py-2 text-xs font-medium text-muted-foreground">Due</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y">
                            {exData.taskOwners.map((t, i) => (
                              <tr key={i} data-exception-row={t.exceptionType} className={`transition-colors ${t.resolutionStatus === "waiting" ? "bg-muted/20" : ""}`}>
                                <td className="px-3 py-2">
                                  <p className="text-sm font-medium">{t.exceptionType}</p>
                                  {t.supportingConditionText && (
                                    <p className="text-xs text-muted-foreground">{t.supportingConditionText}</p>
                                  )}
                                </td>
                                <td className="px-3 py-2">
                                  <div>
                                    <span className="text-sm">{t.ownerName}</span>
                                    <span className="text-xs text-muted-foreground ml-1">· {t.ownerRole}</span>
                                  </div>
                                </td>
                                <td className="px-3 py-2">
                                  <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${statusColors[t.resolutionStatus] ?? ""}`}>
                                    {t.resolutionStatus === "in_progress" ? "In Progress" : t.resolutionStatus.charAt(0).toUpperCase() + t.resolutionStatus.slice(1)}
                                  </span>
                                </td>
                                <td className="px-3 py-2 text-xs text-muted-foreground">
                                  {t.blocks && <span className="text-amber-700 dark:text-amber-400">Blocks: {t.blocks}</span>}
                                  {t.blockedBy && <span>Waiting on: {t.blockedBy}</span>}
                                  {!t.blocks && !t.blockedBy && <span className="text-muted-foreground/60">—</span>}
                                </td>
                                <td className="px-3 py-2 text-xs text-muted-foreground">{t.dueDate}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </CardContent>
                  </Card>
                );
              })()}

              <div className="grid grid-cols-4 divide-x border rounded-xl overflow-hidden bg-card" data-testid="card-amounts-summary">
                <div className="p-4 text-center">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Net Amount</p>
                  <p className="text-2xl font-semibold mt-1" data-testid="text-net-amount">{formatCurrency(invoice.totalNetAmount, invoice.currency)}</p>
                </div>
                <div className="p-4 text-center">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Tax</p>
                  <p className="text-2xl font-semibold mt-1" data-testid="text-tax-amount">{formatCurrency(invoice.taxAmount, invoice.currency)}</p>
                </div>
                <div className={`p-4 text-center ${invoice.status === "Exception" ? "bg-[#FA1468]/5" : invoice.status === "Approved" ? "bg-green-50 dark:bg-green-950/20" : "bg-primary/5"}`} data-field-key="totalAmount">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Total Gross</p>
                  <p className={`text-2xl font-bold mt-1 ${invoice.status === "Exception" ? "text-[#FA1468]" : invoice.status === "Approved" ? "text-green-600" : "text-primary"}`} data-testid="text-gross-amount">{formatCurrency(invoice.totalGrossAmount, invoice.currency)}</p>
                  {invoice.status === "Exception" && (
                    <p className="text-xs text-[#FA1468] mt-0.5 flex items-center justify-center gap-1">
                      <TrendingUp className="h-3 w-3" />
                      +$800 vs PO
                    </p>
                  )}
                  {invoice.status === "Approved" && (
                    <p className="text-xs text-green-600 mt-0.5 flex items-center justify-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      Approved
                    </p>
                  )}
                </div>
                <div className="p-4 text-center">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Due Date</p>
                  <p className={`text-lg font-semibold mt-1 ${isOverdue(invoice.dueDate) ? "text-destructive" : ""}`} data-testid="text-due-date">
                    {new Date(invoice.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </p>
                  {(() => {
                    const dueDate = new Date(invoice.dueDate);
                    const now = new Date();
                    const daysUntilDue = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                    if (daysUntilDue < 0) return <Badge variant="destructive" className="mt-1 text-xs" data-testid="badge-due-status">Overdue</Badge>;
                    if (daysUntilDue <= 7) return <Badge className="mt-1 text-xs bg-amber-500 text-white" data-testid="badge-due-status">Due Soon</Badge>;
                    return <Badge variant="outline" className="mt-1 text-xs text-green-600 border-green-300" data-testid="badge-due-status">On Track</Badge>;
                  })()}
                </div>
              </div>

              <PipelineProgress
                steps={invoiceJourney}
                processingMode={processingMode}
                onStepClick={() => setActiveTab("audit")}
              />

              <Card data-testid="card-summary-details">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base font-medium">Document Details</CardTitle>
                    <Button variant="ghost" size="sm" onClick={() => setActiveTab("details")} data-testid="button-view-all-details">
                      View All <ChevronRight className="h-3.5 w-3.5 ml-1" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-3">
                    <FieldDisplay label="Document Number" value={invoice.invoiceNumber} testId="field-summary-inv-num" copyable />
                    <FieldDisplay label="Document Date" value={new Date(invoice.invoiceDate).toLocaleDateString()} testId="field-summary-inv-date" icon={<Calendar className="h-3.5 w-3.5" />} />
                    <FieldDisplay label="Source" value={invoice.source} testId="field-summary-source" />
                    <FieldDisplay label="PO Number" value={invoice.poNumber} testId="field-summary-po" icon={<Package className="h-3.5 w-3.5" />} linkable />
                    <FieldDisplay label="Payment Terms" value={invoice.paymentTerms} testId="field-summary-terms" />
                    <FieldDisplay label="Case Owner" value={invoice.currentAssignee} testId="field-summary-assignee" icon={<User className="h-3.5 w-3.5" />} />
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-summary-lines">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CardTitle className="text-base font-medium">Line Items</CardTitle>
                      <Badge variant="secondary" className="text-xs">{lineItems.length} lines</Badge>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setActiveTab("lines")} data-testid="button-view-all-lines">
                      View All <ChevronRight className="h-3.5 w-3.5 ml-1" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader><TableRow className="bg-muted/30"><TableHead className="w-[50px]">#</TableHead><TableHead>Description</TableHead><TableHead className="text-right w-[70px]">Qty</TableHead><TableHead className="text-right w-[100px]">Amount</TableHead><TableHead className="w-[80px]">Status</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {lineItems.slice(0, 5).map((line) => (
                        <TableRow key={line.id} className={line.variance ? 'bg-destructive/5' : ''} data-testid={`summary-line-${line.id}`}>
                          <TableCell className="font-mono text-xs text-muted-foreground">{line.lineNumber}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span className="text-sm">{line.description}</span>
                              {line.variance && <Badge variant="destructive" className="text-[10px]">+{line.variance.percent.toFixed(1)}%</Badge>}
                              {!line.isPOLine && <Badge variant="outline" className="text-[10px] text-amber-600 border-amber-300">Non-PO</Badge>}
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-mono text-sm">{line.quantity}</TableCell>
                          <TableCell className="text-right font-mono text-sm font-medium">{formatCurrency(line.lineAmount)}</TableCell>
                          <TableCell>{line.approvalStatus && <Badge variant={line.approvalStatus === "approved" ? "default" : line.approvalStatus === "rejected" ? "destructive" : "secondary"} className="text-[10px]">{line.approvalStatus === "pending" ? "Pending" : line.approvalStatus === "approved" ? "Approved" : "Rejected"}</Badge>}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {lineItems.length > 5 && (
                    <div className="p-3 text-center border-t">
                      <button onClick={() => setActiveTab("lines")} className="text-xs text-primary hover:underline" data-testid="link-more-lines">
                        +{lineItems.length - 5} more line items
                      </button>
                    </div>
                  )}
                  <div className="flex justify-end p-3 border-t bg-muted/20">
                    <div className="text-right">
                      <div className="text-xs text-muted-foreground">Lines Total</div>
                      <div className="text-base font-semibold">{formatCurrency(lineItems.reduce((sum, l) => sum + l.lineAmount, 0))}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card data-testid="card-summary-tax">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base font-medium">Tax Summary</CardTitle>
                      <Button variant="ghost" size="sm" onClick={() => setActiveTab("tax")} data-testid="button-view-all-tax">
                        View All <ChevronRight className="h-3.5 w-3.5 ml-1" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader><TableRow className="bg-muted/30"><TableHead>Tax Code</TableHead><TableHead className="text-right">Rate</TableHead><TableHead className="text-right">Amount</TableHead></TableRow></TableHeader>
                      <TableBody>
                        {invoiceTaxSummary.map((tax, idx) => (
                          <TableRow key={idx} data-testid={`summary-tax-${idx}`}>
                            <TableCell className="text-sm">{tax.taxDescription}</TableCell>
                            <TableCell className="text-right font-mono text-sm">{tax.taxRate}%</TableCell>
                            <TableCell className="text-right font-mono text-sm font-medium">{formatCurrency(tax.taxAmount)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    <div className="flex justify-end p-3 border-t bg-muted/20">
                      <div className="text-right">
                        <div className="text-xs text-muted-foreground">Total Tax</div>
                        <div className="text-base font-semibold">{formatCurrency(invoiceTaxSummary.reduce((sum, t) => sum + t.taxAmount, 0))}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card data-testid="card-summary-charges">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base font-medium">Other Charges</CardTitle>
                      <Button variant="ghost" size="sm" onClick={() => setActiveTab("charges")} data-testid="button-view-all-charges">
                        View All <ChevronRight className="h-3.5 w-3.5 ml-1" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader><TableRow className="bg-muted/30"><TableHead>Charge</TableHead><TableHead className="text-right">Amount</TableHead></TableRow></TableHeader>
                      <TableBody>
                        <TableRow data-testid="summary-charge-shipping"><TableCell className="text-sm"><div className="flex items-center gap-2"><Truck className="h-3.5 w-3.5 text-muted-foreground" />Shipping</div></TableCell><TableCell className="text-right font-mono text-sm font-medium">{formatCurrency(45.00)}</TableCell></TableRow>
                        <TableRow data-testid="summary-charge-handling"><TableCell className="text-sm"><div className="flex items-center gap-2"><Package className="h-3.5 w-3.5 text-muted-foreground" />Handling</div></TableCell><TableCell className="text-right font-mono text-sm font-medium">{formatCurrency(15.00)}</TableCell></TableRow>
                        <TableRow data-testid="summary-charge-misc"><TableCell className="text-sm"><div className="flex items-center gap-2"><DollarSign className="h-3.5 w-3.5 text-muted-foreground" />Miscellaneous</div></TableCell><TableCell className="text-right font-mono text-sm font-medium">{formatCurrency(5.00)}</TableCell></TableRow>
                      </TableBody>
                    </Table>
                    <div className="flex justify-end p-3 border-t bg-muted/20">
                      <div className="text-right">
                        <div className="text-xs text-muted-foreground">Total Charges</div>
                        <div className="text-base font-semibold">{formatCurrency(65.00)}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeTab === "details" && (
            <div className="space-y-4">
              <Card data-testid="card-invoice-details" id="section-details" style={{ scrollMarginTop: "140px" }}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-base font-medium">Document Details</CardTitle>
                    {isEditingHeader ? (
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={onCancelHeader} data-testid="button-cancel-edit-header">Cancel</Button>
                        <Button size="sm" onClick={onSaveHeader} data-testid="button-save-header">Save Changes</Button>
                      </div>
                    ) : (
                      <Button variant="ghost" size="sm" onClick={onEditHeader} data-testid="button-edit-header"><Edit2 className="h-3.5 w-3.5 mr-1" />Edit</Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>

                  {/* ── Group 1: Core Document ────────────────────────────── */}
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Core Document</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-4">

                    {/* h2 Document Type — always visible */}
                    {isEditingHeader ? (
                      <div className="space-y-1" data-testid="field-invoice-type">
                        <p className="text-xs text-muted-foreground">Document Type</p>
                        <Select value={editHeaderForm.invoiceType ?? ""} onValueChange={v => setEditHeaderForm(f => ({ ...f, invoiceType: v }))}>
                          <SelectTrigger data-testid="select-invoice-type"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="PO Invoice">PO Invoice</SelectItem>
                            <SelectItem value="Non-PO Invoice">Non-PO Invoice</SelectItem>
                            <SelectItem value="Standard Invoice">Standard Invoice</SelectItem>
                            <SelectItem value="Credit Memo">Credit Memo</SelectItem>
                            <SelectItem value="Debit Memo">Debit Memo</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    ) : (
                      <FieldDisplay label="Document Type" value={invoice.invoiceType} testId="field-invoice-type" fieldKey="documentType" />
                    )}

                    {/* h3 Invoice Number — always visible */}
                    {isEditingHeader ? (
                      <div className="space-y-1" data-testid="field-invoice-number">
                        <p className="text-xs text-muted-foreground">Invoice Number</p>
                        <Input value={editHeaderForm.invoiceNumber ?? ""} onChange={e => setEditHeaderForm(f => ({ ...f, invoiceNumber: e.target.value }))} data-testid="input-invoice-number" />
                      </div>
                    ) : (
                      <FieldDisplay label="Invoice Number" value={invoice.invoiceNumber} testId="field-invoice-number" copyable fieldKey="documentNumber" />
                    )}

                    {/* h1 Source — always visible, read-only */}
                    <FieldDisplay label="Source" value={invoice.source} testId="field-source" fieldKey="source" />

                    {/* h8 Invoice Date — always visible */}
                    {isEditingHeader ? (
                      <div className="space-y-1" data-testid="field-invoice-date">
                        <p className="text-xs text-muted-foreground">Invoice Date</p>
                        <Input type="date" value={editHeaderForm.invoiceDate ?? ""} onChange={e => setEditHeaderForm(f => ({ ...f, invoiceDate: e.target.value }))} data-testid="input-invoice-date" />
                      </div>
                    ) : (
                      <FieldDisplay label="Invoice Date" value={new Date(invoice.invoiceDate).toLocaleDateString()} testId="field-invoice-date" icon={<Calendar className="h-3.5 w-3.5" />} fieldKey="documentDate" />
                    )}

                    {/* h9 Received Date — gatable (canEditVisibility), read-only */}
                    {isFieldVisible("h9") && <FieldDisplay label="Received Date" value={new Date(invoice.receivedDate).toLocaleDateString()} testId="field-received-date" icon={<Calendar className="h-3.5 w-3.5" />} fieldKey="receivedDate" />}

                    {/* h10 Posting Date — gatable, editable */}
                    {(isEditingHeader || isFieldVisible("h10")) && (isEditingHeader ? (
                      <div className="space-y-1" data-testid="field-posting-date">
                        <p className="text-xs text-muted-foreground">Posting Date</p>
                        <Input type="date" value={editHeaderForm.postingDate ?? ""} onChange={e => setEditHeaderForm(f => ({ ...f, postingDate: e.target.value }))} data-testid="input-posting-date" />
                      </div>
                    ) : (
                      <FieldDisplay label="Posting Date" value={new Date(invoice.postingDate).toLocaleDateString()} testId="field-posting-date" icon={<Calendar className="h-3.5 w-3.5" />} />
                    ))}

                    {/* h11 Due Date — always visible */}
                    {isEditingHeader ? (
                      <div className="space-y-1" data-testid="field-due-date">
                        <p className="text-xs text-muted-foreground">Due Date</p>
                        <Input type="date" value={editHeaderForm.dueDate ?? ""} onChange={e => setEditHeaderForm(f => ({ ...f, dueDate: e.target.value }))} data-testid="input-due-date" />
                      </div>
                    ) : (
                      <FieldDisplay label="Due Date" value={invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : "—"} testId="field-due-date" icon={<Calendar className="h-3.5 w-3.5" />} fieldKey="dueDate" />
                    )}

                    {/* h4 Credit Note Number — gatable, editable */}
                    {(isEditingHeader || isFieldVisible("h4")) && (isEditingHeader ? (
                      <div className="space-y-1" data-testid="field-credit-note-number">
                        <p className="text-xs text-muted-foreground">Credit Note Number</p>
                        <Input value={editHeaderForm.creditNoteNumber ?? ""} onChange={e => setEditHeaderForm(f => ({ ...f, creditNoteNumber: e.target.value }))} placeholder="e.g. CN-2024-001" data-testid="input-credit-note-number" />
                      </div>
                    ) : (
                      <FieldDisplay label="Credit Note Number" value={invoice.creditNoteNumber || "—"} testId="field-credit-note-number" />
                    ))}

                    {/* h5 Credit Reason — gatable, editable */}
                    {(isEditingHeader || isFieldVisible("h5")) && (isEditingHeader ? (
                      <div className="space-y-1" data-testid="field-credit-reason">
                        <p className="text-xs text-muted-foreground">Credit Reason</p>
                        <Input value={editHeaderForm.creditReason ?? ""} onChange={e => setEditHeaderForm(f => ({ ...f, creditReason: e.target.value }))} placeholder="Reason for credit note" data-testid="input-credit-reason" />
                      </div>
                    ) : (
                      <FieldDisplay label="Credit Reason" value={invoice.creditReason || "—"} testId="field-credit-reason" />
                    ))}

                  </div>

                  <Separator className="my-4" />

                  {/* ── Group 2: Supplier ──────────────────────────────────── */}
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Supplier</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-4">

                    {/* h6 Supplier Name — always visible */}
                    {isEditingHeader ? (
                      <div className="space-y-1" data-testid="field-supplier-name">
                        <p className="text-xs text-muted-foreground">Supplier Name</p>
                        <Input value={editHeaderForm.supplierName ?? ""} onChange={e => setEditHeaderForm(f => ({ ...f, supplierName: e.target.value }))} data-testid="input-supplier-name" />
                      </div>
                    ) : (
                      <FieldDisplay label="Supplier Name" value={invoice.supplierName} testId="field-supplier-name-detail" fieldKey="supplierName" />
                    )}

                    {/* h7 Supplier ID — gatable, read-only */}
                    {isFieldVisible("h7") && <FieldDisplay label="Supplier ID" value={invoice.supplierId} testId="field-supplier-id" copyable fieldKey="supplierNumber" />}

                    {/* h21 Supplier Tax Registration Number — gatable, editable */}
                    {(isEditingHeader || isFieldVisible("h21")) && (isEditingHeader ? (
                      <div className="space-y-1" data-testid="field-supplier-tax-id">
                        <p className="text-xs text-muted-foreground">Supplier Tax Reg. Number</p>
                        <Input value={editHeaderForm.supplierTaxId ?? ""} onChange={e => setEditHeaderForm(f => ({ ...f, supplierTaxId: e.target.value }))} data-testid="input-supplier-tax-id" />
                      </div>
                    ) : (
                      <FieldDisplay label="Supplier Tax Reg. Number" value={invoice.supplierTaxId || "—"} testId="field-supplier-tax-id" />
                    ))}

                    {/* h22 IBAN — gatable (default hidden), editable */}
                    {(isEditingHeader || isFieldVisible("h22")) && (isEditingHeader ? (
                      <div className="space-y-1" data-testid="field-iban">
                        <p className="text-xs text-muted-foreground">IBAN <span className="text-xs text-amber-600 dark:text-amber-400">🔒 Sensitive</span></p>
                        <Input value={editHeaderForm.iban ?? ""} onChange={e => setEditHeaderForm(f => ({ ...f, iban: e.target.value }))} placeholder="e.g. DE89 3704 0044 0532 0130 00" data-testid="input-iban" />
                      </div>
                    ) : (
                      <FieldDisplay label="IBAN" value={invoice.iban ? `****${invoice.iban.slice(-4)}` : "—"} testId="field-iban" />
                    ))}

                  </div>

                  <Separator className="my-4" />

                  {/* ── Group 3: Financial ─────────────────────────────────── */}
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Financial</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-4">

                    {/* h12 Currency — always visible */}
                    {isEditingHeader ? (
                      <div className="space-y-1" data-testid="field-currency">
                        <p className="text-xs text-muted-foreground">Currency</p>
                        <Select value={editHeaderForm.currency ?? ""} onValueChange={v => setEditHeaderForm(f => ({ ...f, currency: v }))}>
                          <SelectTrigger data-testid="select-currency"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="USD">USD — US Dollar</SelectItem>
                            <SelectItem value="EUR">EUR — Euro</SelectItem>
                            <SelectItem value="GBP">GBP — British Pound</SelectItem>
                            <SelectItem value="SGD">SGD — Singapore Dollar</SelectItem>
                            <SelectItem value="JPY">JPY — Japanese Yen</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    ) : (
                      <FieldDisplay label="Currency" value={invoice.currency} testId="field-currency" fieldKey="currency" />
                    )}

                    {/* h13 Total Net Amount — always visible */}
                    <FieldDisplay label="Total Net Amount" value={formatCurrency(invoice.totalNetAmount)} testId="field-total-net-amount" />

                    {/* h14 Tax Amount — gatable, editable */}
                    {(isEditingHeader || isFieldVisible("h14")) && (isEditingHeader ? (
                      <div className="space-y-1" data-testid="field-tax-amount">
                        <p className="text-xs text-muted-foreground">Tax Amount</p>
                        <Input type="number" value={editHeaderForm.taxAmount ?? ""} onChange={e => setEditHeaderForm(f => ({ ...f, taxAmount: parseFloat(e.target.value) || 0 }))} data-testid="input-tax-amount" />
                      </div>
                    ) : (
                      <FieldDisplay label="Tax Amount" value={formatCurrency(invoice.taxAmount)} testId="field-tax-amount" />
                    ))}

                    {/* h15 Total Gross Amount — always visible */}
                    <FieldDisplay label="Total Gross Amount" value={formatCurrency(invoice.totalGrossAmount)} testId="field-total-gross-amount" />

                    {/* h18 Payment Terms — gatable, editable */}
                    {(isEditingHeader || isFieldVisible("h18")) && (isEditingHeader ? (
                      <div className="space-y-1" data-testid="field-payment-terms">
                        <p className="text-xs text-muted-foreground">Payment Terms</p>
                        <Select value={editHeaderForm.paymentTerms ?? ""} onValueChange={v => setEditHeaderForm(f => ({ ...f, paymentTerms: v }))}>
                          <SelectTrigger data-testid="select-payment-terms"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Net 15">Net 15</SelectItem>
                            <SelectItem value="Net 30">Net 30</SelectItem>
                            <SelectItem value="Net 45">Net 45</SelectItem>
                            <SelectItem value="Net 60">Net 60</SelectItem>
                            <SelectItem value="Net 90">Net 90</SelectItem>
                            <SelectItem value="Due on Receipt">Due on Receipt</SelectItem>
                            <SelectItem value="2/10 Net 30">2/10 Net 30</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    ) : (
                      <FieldDisplay label="Payment Terms" value={invoice.paymentTerms} testId="field-payment-terms" icon={<CreditCard className="h-3.5 w-3.5" />} />
                    ))}

                    {/* h19 Payment Method — gatable, editable */}
                    {(isEditingHeader || isFieldVisible("h19")) && (isEditingHeader ? (
                      <div className="space-y-1" data-testid="field-payment-method">
                        <p className="text-xs text-muted-foreground">Payment Method</p>
                        <Select value={editHeaderForm.paymentMethod ?? ""} onValueChange={v => setEditHeaderForm(f => ({ ...f, paymentMethod: v }))}>
                          <SelectTrigger data-testid="select-payment-method"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                            <SelectItem value="Check">Check</SelectItem>
                            <SelectItem value="ACH">ACH</SelectItem>
                            <SelectItem value="Wire Transfer">Wire Transfer</SelectItem>
                            <SelectItem value="Credit Card">Credit Card</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    ) : (
                      <FieldDisplay label="Payment Method" value={invoice.paymentMethod || "—"} testId="field-payment-method" icon={<CreditCard className="h-3.5 w-3.5" />} />
                    ))}

                    {/* h29 Payment Block — gatable, read-only badge */}
                    {isFieldVisible("h29") && (
                      <div className="space-y-1" data-testid="field-payment-block" data-field-key="paymentBlock">
                        <p className="text-xs text-muted-foreground">Payment Block</p>
                        <Badge variant={invoice.paymentBlock ? "destructive" : "secondary"} className="text-xs">
                          {invoice.paymentBlock ? "Blocked" : "Not Blocked"}
                        </Badge>
                      </div>
                    )}

                  </div>

                  <Separator className="my-4" />

                  {/* ── Group 4: References ────────────────────────────────── */}
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">References</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-4">

                    {/* h16 PO Number — gatable, editable */}
                    {(isEditingHeader || isFieldVisible("h16")) && (isEditingHeader ? (
                      <div className="space-y-1" data-testid="field-po-number">
                        <p className="text-xs text-muted-foreground">PO Number</p>
                        <Input value={editHeaderForm.poNumber ?? ""} onChange={e => setEditHeaderForm(f => ({ ...f, poNumber: e.target.value }))} placeholder="e.g. PO-2024-1523" data-testid="input-po-number" />
                      </div>
                    ) : (
                      <FieldDisplay label="PO Number" value={invoice.poNumber} testId="field-po-number" icon={<Package className="h-3.5 w-3.5" />} linkable fieldKey="poNumber" />
                    ))}

                    {/* h17 Contract Reference — gatable, editable */}
                    {(isEditingHeader || isFieldVisible("h17")) && (isEditingHeader ? (
                      <div className="space-y-1" data-testid="field-contract">
                        <p className="text-xs text-muted-foreground">Contract Reference</p>
                        <Input value={editHeaderForm.contractReference ?? ""} onChange={e => setEditHeaderForm(f => ({ ...f, contractReference: e.target.value }))} placeholder="e.g. CTR-2024-0099" data-testid="input-contract-ref" />
                      </div>
                    ) : (
                      <FieldDisplay label="Contract Reference" value={invoice.contractReference || "—"} testId="field-contract" />
                    ))}

                    {/* h23 Delivery Note — gatable, editable */}
                    {(isEditingHeader || isFieldVisible("h23")) && (isEditingHeader ? (
                      <div className="space-y-1" data-testid="field-delivery-note">
                        <p className="text-xs text-muted-foreground">Delivery Note</p>
                        <Input value={editHeaderForm.deliveryNote ?? ""} onChange={e => setEditHeaderForm(f => ({ ...f, deliveryNote: e.target.value }))} placeholder="e.g. DN-2024-001" data-testid="input-delivery-note" />
                      </div>
                    ) : (
                      <FieldDisplay label="Delivery Note" value={invoice.deliveryNote || "—"} testId="field-delivery-note" fieldKey="deliveryNote" />
                    ))}

                    {/* h24 ERP Document Number — gatable, read-only */}
                    {isFieldVisible("h24") && <FieldDisplay label="ERP Document Number" value={invoice.erpDocumentNumber || "—"} testId="field-erp-doc-number" copyable />}

                  </div>

                  <Separator className="my-4" />

                  {/* ── Group 5: Organization ──────────────────────────────── */}
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Organization</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-4">

                    {/* h25 Entity — always visible, read-only */}
                    <FieldDisplay label="Entity" value={invoice.entityName || "Alevate Corp - US"} testId="field-entity-name" />

                    {/* Company Code — always visible, read-only */}
                    <FieldDisplay label="Company Code" value={invoice.companyCode || "1000"} testId="field-company-code" icon={<Building2 className="h-3.5 w-3.5" />} />

                    {/* h26 ERP System — gatable, read-only */}
                    {isFieldVisible("h26") && (
                      <div className="space-y-1" data-testid="field-erp-system" data-field-key="erpProfile">
                        <p className="text-xs text-muted-foreground">ERP System</p>
                        <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">SAP S/4HANA</Badge>
                      </div>
                    )}

                    {/* h20 Current Assignee — gatable, editable */}
                    {(isEditingHeader || isFieldVisible("h20")) && (isEditingHeader ? (
                      <div className="space-y-1" data-testid="field-assignee">
                        <p className="text-xs text-muted-foreground">Current Assignee</p>
                        <Select value={editHeaderForm.currentAssignee ?? ""} onValueChange={v => setEditHeaderForm(f => ({ ...f, currentAssignee: v }))}>
                          <SelectTrigger data-testid="select-assignee"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="David Chen">David Chen</SelectItem>
                            <SelectItem value="Maria Garcia">Maria Garcia</SelectItem>
                            <SelectItem value="Sarah Johnson">Sarah Johnson</SelectItem>
                            <SelectItem value="John Smith">John Smith</SelectItem>
                            <SelectItem value="Lisa Wang">Lisa Wang</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    ) : (
                      <FieldDisplay label="Current Assignee" value={invoice.currentAssignee} testId="field-assignee" icon={<User className="h-3.5 w-3.5" />} />
                    ))}

                    {/* h27 Buyer — gatable, editable */}
                    {(isEditingHeader || isFieldVisible("h27")) && (isEditingHeader ? (
                      <div className="space-y-1" data-testid="field-buyer">
                        <p className="text-xs text-muted-foreground">Buyer</p>
                        <Input value={editHeaderForm.buyer ?? ""} onChange={e => setEditHeaderForm(f => ({ ...f, buyer: e.target.value }))} data-testid="input-buyer" />
                      </div>
                    ) : (
                      <FieldDisplay label="Buyer" value={invoice.buyer || "—"} testId="field-buyer" icon={<User className="h-3.5 w-3.5" />} />
                    ))}

                    {/* h28 Requester — gatable, editable */}
                    {(isEditingHeader || isFieldVisible("h28")) && (isEditingHeader ? (
                      <div className="space-y-1" data-testid="field-requester">
                        <p className="text-xs text-muted-foreground">Requester</p>
                        <Input value={editHeaderForm.requester ?? ""} onChange={e => setEditHeaderForm(f => ({ ...f, requester: e.target.value }))} data-testid="input-requester" />
                      </div>
                    ) : (
                      <FieldDisplay label="Requester" value={invoice.requester || "—"} testId="field-requester" icon={<User className="h-3.5 w-3.5" />} />
                    ))}

                    {/* h32 Route Code — gatable, editable */}
                    {(isEditingHeader || isFieldVisible("h32")) && (isEditingHeader ? (
                      <div className="space-y-1" data-testid="field-route-code">
                        <p className="text-xs text-muted-foreground">Route Code</p>
                        <Input value={editHeaderForm.routeCode ?? ""} onChange={e => setEditHeaderForm(f => ({ ...f, routeCode: e.target.value }))} placeholder="e.g. ROUTE-A1" data-testid="input-route-code" />
                      </div>
                    ) : (
                      <FieldDisplay label="Route Code" value={invoice.routeCode || "—"} testId="field-route-code" />
                    ))}

                    {/* h33 Express Invoice — gatable */}
                    {(isEditingHeader || isFieldVisible("h33")) && (
                      <div className="space-y-1" data-testid="field-express-invoice">
                        <p className="text-xs text-muted-foreground">Express Invoice</p>
                        {isEditingHeader ? (
                          <button
                            type="button"
                            onClick={() => setEditHeaderForm(f => ({ ...f, isExpress: !f.isExpress }))}
                            className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border font-medium transition-colors ${editHeaderForm.isExpress ? "bg-amber-100 text-amber-700 border-amber-300" : "bg-muted text-muted-foreground border-border"}`}
                            data-testid="toggle-express-invoice"
                          >
                            <Zap className="h-3 w-3" />{editHeaderForm.isExpress ? "Yes" : "No"}
                          </button>
                        ) : (
                          <Badge variant={invoice.isExpress ? "default" : "secondary"} className={`text-xs ${invoice.isExpress ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" : ""}`}>
                            <Zap className="h-3 w-3 mr-1" />{invoice.isExpress ? "Yes — Express" : "No"}
                          </Badge>
                        )}
                      </div>
                    )}

                    {/* Custom header fields */}
                    {ctxCustomFields.filter(cf => cf.object === "header" && cf.isActive && (savedFieldConfigs[cf.id]?.visibilityInvoiceDetail ?? cf.visibilityInvoiceDetail)).map(cf => (
                      <FieldDisplay key={cf.id} label={cf.label} value={cf.fieldType === "select" ? (cf.dropdownOptions?.[0] ?? "—") : "—"} testId={`custom-field-${cf.id}`} />
                    ))}

                  </div>

                </CardContent>

              </Card>

              <Card data-testid="card-erp-posting-preview" id="section-erp-preview">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Server className="h-4 w-4 text-muted-foreground" />
                      <CardTitle className="text-base font-medium">ERP Posting Preview</CardTitle>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      <Database className="h-3 w-3 mr-1" />Read Only
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-4">
                    <div className="space-y-1" data-testid="field-erp-system" data-field-key="erpProfile">
                      <p className="text-xs text-muted-foreground">ERP System</p>
                      <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">SAP S/4HANA</Badge>
                    </div>
                    <FieldDisplay label="Document Type" value="RE - Invoice" testId="field-erp-doc-type" />
                    <FieldDisplay label="Company Code" value="1000" testId="field-erp-company" icon={<Building2 className="h-3.5 w-3.5" />} />
                    <FieldDisplay label="Posting Date" value={new Date(invoice.postingDate).toLocaleDateString()} testId="field-erp-posting-date" icon={<Calendar className="h-3.5 w-3.5" />} />
                    <FieldDisplay label="Fiscal Year" value="2024" testId="field-fiscal-year" />
                    <FieldDisplay label="Fiscal Period" value="03" testId="field-fiscal-period" />
                    <FieldDisplay label="Baseline Date" value={new Date(invoice.invoiceDate).toLocaleDateString()} testId="field-baseline-date" icon={<Calendar className="h-3.5 w-3.5" />} />
                    <FieldDisplay label="Reference" value={invoice.invoiceNumber} testId="field-erp-reference" />
                    <FieldDisplay label="Currency" value={invoice.currency} testId="field-erp-currency" />
                    <FieldDisplay label="Supplier Account" value={invoice.supplierId} testId="field-erp-vendor" />
                    <FieldDisplay label="Payment Method" value="Bank Transfer" testId="field-erp-payment-method" icon={<CreditCard className="h-3.5 w-3.5" />} />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "lines" && (
            <div className="space-y-4">
              {/* hidden file input for XLSX import */}
              <input ref={importFileRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={onImportLines} data-testid="input-import-lines" />
              <Card data-testid="card-line-items" id="section-lines" style={{ scrollMarginTop: "140px" }} data-field-key="lineItemsTable">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-4 flex-wrap">
                      <CardTitle className="text-base font-medium">Line Items</CardTitle>
                      {!isEditingLines && (
                        <div className="flex items-center gap-1">
                          <Button variant={lineSubTab === "invoice-lines" ? "secondary" : "ghost"} size="sm" className="h-7 text-xs" onClick={() => setLineSubTab("invoice-lines")} data-testid="button-tab-invoice-lines">
                            <Receipt className="h-3 w-3 mr-1" />Invoice Lines ({lineItems.length})
                          </Button>
                          <Button variant={lineSubTab === "match-code" ? "secondary" : "ghost"} size="sm" className="h-7 text-xs" onClick={() => setLineSubTab("match-code")} data-testid="button-tab-match-code">
                            <Layers className="h-3 w-3 mr-1" />Match &amp; Code ({lineItems.length})
                          </Button>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      {lineSubTab === "invoice-lines" && (isEditingLines ? (
                        <>
                          <Button variant="ghost" size="sm" onClick={onAddLine} data-testid="button-add-line"><Plus className="h-4 w-4 mr-1" />Add Line</Button>
                          <Button variant="ghost" size="sm" onClick={onCancelEditLines} data-testid="button-cancel-edit-lines"><X className="h-4 w-4 mr-1" />Cancel</Button>
                          <Button size="sm" onClick={onSaveEditLines} data-testid="button-save-edit-lines"><Save className="h-4 w-4 mr-1" />Save Lines</Button>
                        </>
                      ) : (
                        <>
                          <Button variant="ghost" size="sm" onClick={onDownloadLines} data-testid="button-download-lines"><Download className="h-4 w-4 mr-1" />XLSX</Button>
                          <Button variant="ghost" size="sm" onClick={() => importFileRef.current?.click()} data-testid="button-import-lines"><Upload className="h-4 w-4 mr-1" />Import</Button>
                          <Button variant="ghost" size="sm" onClick={onStartEditLines} data-testid="button-start-edit-lines"><Pencil className="h-4 w-4 mr-1" />Edit</Button>
                        </>
                      ))}
                      {lineSubTab === "match-code" && !isEditingLines && (
                        <>
                          <Button variant="ghost" size="sm" data-testid="button-export-workbench"><Download className="h-4 w-4 mr-1" />Export</Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {lineSubTab === "invoice-lines" ? (<>
                  <div className="overflow-x-auto thin-scrollbar">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/30">
                          {isEditingLines && <TableHead className="w-[36px]"></TableHead>}
                          {!isEditingLines && <TableHead className="w-[30px]"></TableHead>}
                          <TableHead className="w-[50px]">#</TableHead>
                          <TableHead className="w-[70px]">Type</TableHead>
                          <TableHead>Description</TableHead>
                          {(isEditingLines || isFieldVisible("l4")) && <TableHead className="text-right w-[70px]">Qty</TableHead>}
                          {(isEditingLines || isFieldVisible("l5")) && <TableHead className="w-[55px]">UOM</TableHead>}
                          <TableHead className="text-right w-[100px]">Unit Price</TableHead>
                          <TableHead className="text-right w-[100px]">Amount</TableHead>
                          {(isEditingLines || isFieldVisible("l8")) && <TableHead className="text-right w-[80px]">Tax</TableHead>}
                          {(isEditingLines || isFieldVisible("l16")) && <TableHead className="w-[100px]">PO Ref</TableHead>}
                          {!isEditingLines && <TableHead className="w-[130px]">Approval</TableHead>}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {lineItems.map((line) => {
                          const isExpanded = expandedLineIds.includes(line.id);
                          const isSplit = hasSplitAllocations(line);
                          const allocations = getEffectiveAllocations(line);
                          const editVals = editingLinesMap[line.id] ?? {};
                          const edDesc = editVals.description ?? line.description;
                          const edQty = editVals.quantity ?? line.quantity;
                          const edUP = editVals.unitPrice ?? line.unitPrice;
                          const edTR = editVals.taxRate ?? line.taxRate;

                          const setField = (field: keyof LineItem, val: unknown) =>
                            setEditingLinesMap(prev => ({ ...prev, [line.id]: { ...(prev[line.id] ?? {}), [field]: val } }));

                          return (
                            <>
                              <TableRow key={line.id} className={`${!isEditingLines && highlightedLineIds?.includes(line.id) ? 'bg-purple-100 dark:bg-purple-900/40 ring-2 ring-purple-400 ring-inset' : !isEditingLines && line.variance ? 'bg-destructive/5' : !isEditingLines && !line.isPOLine ? 'bg-amber-50/50 dark:bg-amber-950/20' : ''} transition-colors duration-200`} data-testid={`row-line-${line.id}`}>
                                {isEditingLines ? (
                                  <TableCell className="px-1 py-1">
                                    <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => onDeleteLine(line.id)} data-testid={`button-delete-line-${line.id}`}><Trash2 className="h-3.5 w-3.5" /></Button>
                                  </TableCell>
                                ) : (
                                  <TableCell className="px-2">
                                    {isSplit && (
                                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => toggleLineExpansion(line.id)} data-testid={`button-expand-line-${line.id}`}>
                                        <ChevronRight className={`h-4 w-4 transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`} />
                                      </Button>
                                    )}
                                  </TableCell>
                                )}
                                <TableCell className="font-mono text-xs text-muted-foreground">{line.lineNumber}</TableCell>
                                <TableCell><Badge variant={line.isPOLine ? "outline" : "secondary"} className="text-xs">{line.lineType}</Badge></TableCell>
                                <TableCell>
                                  {isEditingLines ? (
                                    <Input value={edDesc} onChange={e => setField("description", e.target.value)} className="h-7 text-xs min-w-[140px]" data-testid={`input-edit-desc-${line.id}`} />
                                  ) : (
                                    <div className="flex items-center gap-2">
                                      <span className="font-medium">{line.description}</span>
                                      {line.variance && <Tooltip><TooltipTrigger><Badge variant="destructive" className="text-xs">+{line.variance.percent.toFixed(1)}%</Badge></TooltipTrigger><TooltipContent>Price variance: +{formatCurrency(line.variance.amount)}</TooltipContent></Tooltip>}
                                    </div>
                                  )}
                                  {!isEditingLines && !line.isPOLine && <span className="text-xs text-amber-600 dark:text-amber-400">Non-PO Line</span>}
                                </TableCell>
                                {(isEditingLines || isFieldVisible("l4")) && <TableCell className="text-right">
                                  {isEditingLines ? (
                                    <Input type="number" value={edQty} onChange={e => setField("quantity", parseFloat(e.target.value) || 0)} className="h-7 text-xs text-right w-16" data-testid={`input-edit-qty-${line.id}`} />
                                  ) : (
                                    <span className="font-mono">{line.quantity}</span>
                                  )}
                                </TableCell>}
                                {(isEditingLines || isFieldVisible("l5")) && <TableCell className="text-muted-foreground">{line.uom}</TableCell>}
                                <TableCell className="text-right">
                                  {isEditingLines ? (
                                    <Input type="number" value={edUP} onChange={e => setField("unitPrice", parseFloat(e.target.value) || 0)} className="h-7 text-xs text-right w-20" data-testid={`input-edit-up-${line.id}`} />
                                  ) : (
                                    <span className="font-mono">{formatCurrency(line.unitPrice)}</span>
                                  )}
                                </TableCell>
                                <TableCell className="text-right font-mono font-medium">
                                  {isEditingLines ? (
                                    <span className="text-xs font-mono text-muted-foreground">{formatCurrency((editVals.quantity ?? line.quantity) * (editVals.unitPrice ?? line.unitPrice))}</span>
                                  ) : (
                                    formatCurrency(line.lineAmount)
                                  )}
                                </TableCell>
                                {(isEditingLines || isFieldVisible("l8")) && <TableCell className="text-right">
                                  {isEditingLines ? (
                                    <Input type="number" value={edTR} onChange={e => setField("taxRate", parseFloat(e.target.value) || 0)} className="h-7 text-xs text-right w-16" data-testid={`input-edit-taxrate-${line.id}`} />
                                  ) : (
                                    <span className="font-mono text-xs">{formatCurrency(line.taxAmount)}<span className="text-muted-foreground ml-1">({line.taxRate}%)</span></span>
                                  )}
                                </TableCell>}
                                {(isEditingLines || isFieldVisible("l16")) && <TableCell className="text-xs font-mono">{line.poNumber ? `${line.poNumber}:${line.poLineRef}` : "—"}</TableCell>}
                                {!isEditingLines && (
                                  <TableCell>
                                    {line.approvalStatus === "approved" ? (
                                      <Badge variant="secondary" className="text-xs gap-1 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-0">
                                        <CheckCircle2 className="h-3 w-3" />Approved
                                      </Badge>
                                    ) : line.approvalStatus === "rejected" ? (
                                      <Badge variant="secondary" className="text-xs gap-1 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-0">
                                        <XCircle className="h-3 w-3" />Rejected
                                      </Badge>
                                    ) : (
                                      <Badge variant="secondary" className="text-xs gap-1 bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-0">
                                        <Clock className="h-3 w-3" />Pending
                                      </Badge>
                                    )}
                                  </TableCell>
                                )}
                              </TableRow>

                              {!isEditingLines && isExpanded && isSplit && (
                                <TableRow key={`${line.id}-expansion`} className="bg-gray-50 dark:bg-gray-900/50" data-testid={`row-line-expansion-${line.id}`}>
                                  <TableCell colSpan={13} className="p-0">
                                    <div className="ml-8 mr-4 my-2 p-3 rounded-md border border-purple-200 dark:border-purple-800 bg-white dark:bg-gray-950">
                                      <div className="flex items-center justify-between mb-2">
                                        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Allocation Breakdown</span>
                                        {(() => {
                                          const totalPercent = allocations.reduce((sum, a) => sum + a.percentage, 0);
                                          const isValid = totalPercent === 100;
                                          return (
                                            <Badge variant={isValid ? "default" : "destructive"} className={`text-xs ${isValid ? 'bg-[#30914c] hover:bg-[#30914c]/90 text-white' : ''}`} data-testid={`badge-alloc-validation-${line.id}`}>
                                              {isValid ? 'Valid (100%)' : `Invalid (${totalPercent}%)`}
                                            </Badge>
                                          );
                                        })()}
                                      </div>
                                      <Table>
                                        <TableHeader>
                                          <TableRow className="bg-muted/20">
                                            <TableHead className="text-xs w-[150px]">GL Account</TableHead>
                                            <TableHead className="text-xs w-[120px]">Cost Center</TableHead>
                                            <TableHead className="text-xs w-[100px]">Project</TableHead>
                                            <TableHead className="text-xs text-right w-[80px]">%</TableHead>
                                            <TableHead className="text-xs text-right w-[100px]">Amount</TableHead>
                                          </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                          {allocations.map((alloc, idx) => (
                                            <TableRow key={alloc.id} data-testid={`row-alloc-${line.id}-${idx}`}>
                                              <TableCell className="text-xs font-mono py-1.5"><Input value={alloc.glAccount} className="h-7 text-xs" readOnly data-testid={`input-alloc-gl-${line.id}-${idx}`} /></TableCell>
                                              <TableCell className="text-xs py-1.5"><Input value={alloc.costCenter} className="h-7 text-xs" readOnly data-testid={`input-alloc-cc-${line.id}-${idx}`} /></TableCell>
                                              <TableCell className="text-xs py-1.5"><Input value={alloc.project || "—"} className="h-7 text-xs" readOnly data-testid={`input-alloc-project-${line.id}-${idx}`} /></TableCell>
                                              <TableCell className="text-right py-1.5"><Input type="number" value={alloc.percentage} className="h-7 text-xs text-right w-16" data-testid={`input-alloc-percent-${line.id}-${idx}`} /></TableCell>
                                              <TableCell className="text-right font-mono py-1.5"><Input type="number" value={alloc.amount.toFixed(2)} className="h-7 text-xs text-right w-24" data-testid={`input-alloc-amount-${line.id}-${idx}`} /></TableCell>
                                            </TableRow>
                                          ))}
                                        </TableBody>
                                      </Table>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              )}
                            </>
                          );
                        })}

                        {/* Inline new line row */}
                        {showInlineNewLine && (
                          <TableRow className="bg-muted/20 border-t-2 border-primary/20" data-testid="row-new-line">
                            <TableCell className="px-1 py-1">
                              <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={onCancelAddLine} data-testid="button-cancel-new-line"><X className="h-3.5 w-3.5" /></Button>
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">New</TableCell>
                            <TableCell>
                              <Select value={newLineForm.lineType} onValueChange={v => setNewLineForm(f => ({ ...f, lineType: v as LineItem["lineType"] }))}>
                                <SelectTrigger className="h-7 text-xs w-20" data-testid="select-new-line-type"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Item">Item</SelectItem>
                                  <SelectItem value="Service">Service</SelectItem>
                                  <SelectItem value="Freight">Freight</SelectItem>
                                  <SelectItem value="Tax">Tax</SelectItem>
                                  <SelectItem value="Discount">Discount</SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell>
                              <Input value={newLineForm.description} onChange={e => setNewLineForm(f => ({ ...f, description: e.target.value }))} placeholder="Description" className="h-7 text-xs min-w-[140px]" data-testid="input-new-line-desc" />
                            </TableCell>
                            <TableCell>
                              <Input type="number" value={newLineForm.quantity} onChange={e => setNewLineForm(f => ({ ...f, quantity: parseFloat(e.target.value) || 0 }))} className="h-7 text-xs text-right w-16" data-testid="input-new-line-qty" />
                            </TableCell>
                            <TableCell>
                              <Select value={newLineForm.uom} onValueChange={v => setNewLineForm(f => ({ ...f, uom: v }))}>
                                <SelectTrigger className="h-7 text-xs w-16" data-testid="select-new-line-uom"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="EA">EA</SelectItem>
                                  <SelectItem value="HR">HR</SelectItem>
                                  <SelectItem value="DAY">DAY</SelectItem>
                                  <SelectItem value="KG">KG</SelectItem>
                                  <SelectItem value="LS">LS</SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell>
                              <Input type="number" value={newLineForm.unitPrice} onChange={e => setNewLineForm(f => ({ ...f, unitPrice: parseFloat(e.target.value) || 0 }))} className="h-7 text-xs text-right w-20" data-testid="input-new-line-price" />
                            </TableCell>
                            <TableCell className="text-right font-mono text-xs text-muted-foreground">{formatCurrency(newLineForm.quantity * newLineForm.unitPrice)}</TableCell>
                            <TableCell>
                              <Input type="number" value={newLineForm.taxRate} onChange={e => setNewLineForm(f => ({ ...f, taxRate: parseFloat(e.target.value) || 0 }))} className="h-7 text-xs text-right w-16" data-testid="input-new-line-taxrate" />
                            </TableCell>
                            <TableCell>
                              <Input value={newLineForm.poNumber} onChange={e => setNewLineForm(f => ({ ...f, poNumber: e.target.value }))} placeholder="PO#" className="h-7 text-xs w-24" data-testid="input-new-line-po" />
                            </TableCell>
                            <TableCell className="text-right">
                              <Button size="sm" onClick={onConfirmAddLine} disabled={!newLineForm.description.trim()} data-testid="button-confirm-new-line">Add</Button>
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                  <div className="flex justify-between items-center p-4 border-t bg-muted/20">
                    <div className="text-sm text-muted-foreground">{lineItems.length} invoice line{lineItems.length !== 1 ? 's' : ''}</div>
                    <div className="text-right">
                      <div className="text-sm text-muted-foreground">Lines Total</div>
                      <div className="text-lg font-semibold">{formatCurrency(lineItems.reduce((sum, l) => sum + l.lineAmount, 0))}</div>
                    </div>
                  </div>
                  </>) : (
                  /* ── Match & Code Workbench ───────────────────────────────────────────── */
                  <div className="overflow-hidden">
                    <MatchAndCodeWorkbench focusLineId={codingSourceLineFilter ? `wbl-${codingSourceLineFilter}` : null} />
                  </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "tax" && (
            <div className="space-y-4">
              <Card data-testid="card-tax-summary" id="section-tax" style={{ scrollMarginTop: "140px" }}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-base font-medium">Tax Summary</CardTitle>
                    <div className="flex items-center gap-1">
                      {isEditingTax ? (
                        <>
                          <Button variant="ghost" size="sm" onClick={onCancelEditTax} data-testid="button-cancel-edit-tax"><X className="h-4 w-4 mr-1" />Cancel</Button>
                          <Button size="sm" onClick={onSaveEditTax} data-testid="button-save-edit-tax"><Save className="h-4 w-4 mr-1" />Save Tax</Button>
                        </>
                      ) : (
                        <Button variant="ghost" size="sm" onClick={onStartEditTax} data-testid="button-start-edit-tax"><Pencil className="h-4 w-4 mr-1" />Edit</Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30">
                        {isFieldVisible("t5") && <TableHead>Tax Code</TableHead>}
                        <TableHead>Description</TableHead>
                        {isFieldVisible("t4") && <TableHead>Jurisdiction</TableHead>}
                        {isFieldVisible("t6") && <TableHead className="text-right">Rate %</TableHead>}
                        {isFieldVisible("t7") && <TableHead className="text-right">Base Amount</TableHead>}
                        {isFieldVisible("t8") && <TableHead className="text-right">Tax Amount</TableHead>}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(isEditingTax ? editingTaxLines : invoiceTaxSummary).map((tax, idx) => (
                        <TableRow key={idx} data-testid={`tax-row-${idx}`}>
                          {isFieldVisible("t5") && <TableCell className="font-mono text-sm">{tax.taxCode}</TableCell>}
                          <TableCell>
                            {isEditingTax ? (
                              <Input value={editingTaxLines[idx]?.taxDescription ?? tax.taxDescription} onChange={e => setEditingTaxLines(prev => prev.map((t, i) => i === idx ? { ...t, taxDescription: e.target.value } : t))} className="h-7 text-xs" data-testid={`input-tax-desc-${idx}`} />
                            ) : tax.taxDescription}
                          </TableCell>
                          {isFieldVisible("t4") && <TableCell className="text-muted-foreground">{tax.taxJurisdiction}</TableCell>}
                          {isFieldVisible("t6") && <TableCell className="text-right">
                            {isEditingTax ? (
                              <Input type="number" value={editingTaxLines[idx]?.taxRate ?? tax.taxRate} onChange={e => setEditingTaxLines(prev => prev.map((t, i) => i === idx ? { ...t, taxRate: parseFloat(e.target.value) || 0 } : t))} className="h-7 text-xs text-right w-20" data-testid={`input-tax-rate-${idx}`} />
                            ) : (
                              <span className="font-mono">{tax.taxRate}%</span>
                            )}
                          </TableCell>}
                          {isFieldVisible("t7") && <TableCell className="text-right">
                            {isEditingTax ? (
                              <Input type="number" value={editingTaxLines[idx]?.baseAmount ?? tax.baseAmount} onChange={e => setEditingTaxLines(prev => prev.map((t, i) => i === idx ? { ...t, baseAmount: parseFloat(e.target.value) || 0 } : t))} className="h-7 text-xs text-right w-24" data-testid={`input-tax-base-${idx}`} />
                            ) : (
                              <span className="font-mono">{formatCurrency(tax.baseAmount)}</span>
                            )}
                          </TableCell>}
{isFieldVisible("t8") && <TableCell className="text-right font-mono font-medium">
                            {isEditingTax
                              ? formatCurrency((editingTaxLines[idx]?.baseAmount ?? tax.baseAmount) * ((editingTaxLines[idx]?.taxRate ?? tax.taxRate) / 100))
                              : formatCurrency(tax.taxAmount)}
                          </TableCell>}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <div className="flex justify-end p-4 border-t bg-muted/20">
                    <div className="text-right" data-field-key="taxAmount">
                      <div className="text-sm text-muted-foreground">Total Tax</div>
                      <div className="text-lg font-semibold">{formatCurrency((isEditingTax ? editingTaxLines : invoiceTaxSummary).reduce((sum, t) => sum + (isEditingTax ? t.baseAmount * (t.taxRate / 100) : t.taxAmount), 0))}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "charges" && (
            <div className="space-y-4">
              <Card data-testid="card-other-charges" id="section-charges" style={{ scrollMarginTop: "140px" }}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-base font-medium">Other Charges</CardTitle>
                    <div className="flex items-center gap-1">
                      {isEditingCharges ? (
                        <>
                          <Button variant="ghost" size="sm" onClick={() => setShowInlineNewCharge(true)} disabled={showInlineNewCharge} data-testid="button-add-charge"><Plus className="h-4 w-4 mr-1" />Add</Button>
                          <Button variant="ghost" size="sm" onClick={onCancelEditCharges} data-testid="button-cancel-edit-charges"><X className="h-4 w-4 mr-1" />Cancel</Button>
                          <Button size="sm" onClick={onSaveEditCharges} data-testid="button-save-edit-charges"><Save className="h-4 w-4 mr-1" />Save</Button>
                        </>
                      ) : (
                        <Button variant="ghost" size="sm" onClick={onStartEditCharges} data-testid="button-start-edit-charges"><Pencil className="h-4 w-4 mr-1" />Edit</Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30">
                        {isEditingCharges && <TableHead className="w-[36px]"></TableHead>}
                        <TableHead>Charge Type</TableHead>
                        {(isEditingCharges || isFieldVisible("oc2")) && <TableHead>Description</TableHead>}
                        {(isEditingCharges || isFieldVisible("oc6")) && <TableHead>GL Account</TableHead>}
                        {(isEditingCharges || isFieldVisible("oc7")) && <TableHead>Cost Center</TableHead>}
                        {(isEditingCharges || isFieldVisible("oc5")) && <TableHead>Tax Code</TableHead>}
                        <TableHead className="text-right">Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {otherCharges.map((charge) => {
                        const ev = editingChargesMap[charge.id] ?? {};
                        const edName = ev.name ?? charge.name;
                        const edDesc = ev.description ?? charge.description;
                        const edGL = ev.glAccount ?? charge.glAccount;
                        const edCC = ev.costCenter ?? charge.costCenter;
                        const edAmt = ev.amount ?? charge.amount;
                        const setChargeField = (field: keyof OtherCharge, val: unknown) =>
                          setEditingChargesMap(prev => ({ ...prev, [charge.id]: { ...(prev[charge.id] ?? {}), [field]: val } }));

                        return (
                          <TableRow key={charge.id} data-testid={`charge-row-${charge.id}`}>
                            {isEditingCharges && (
                              <TableCell className="px-1 py-1">
                                <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => onDeleteCharge(charge.id)} data-testid={`button-delete-charge-${charge.id}`}><Trash2 className="h-3.5 w-3.5" /></Button>
                              </TableCell>
                            )}
                            <TableCell>
                              {isEditingCharges ? (
                                <Select value={edName} onValueChange={v => setChargeField("name", v)} data-testid={`select-charge-name-${charge.id}`}>
                                  <SelectTrigger className="h-7 text-xs w-36"><SelectValue /></SelectTrigger>
                                  <SelectContent>
                                    {OC_CHARGE_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                                  </SelectContent>
                                </Select>
                              ) : (
                                <div className="flex items-center gap-2">
                                  {charge.name === "Shipping" && <Truck className="h-4 w-4 text-muted-foreground" />}
                                  {charge.name === "Handling" && <Package className="h-4 w-4 text-muted-foreground" />}
                                  {charge.name !== "Shipping" && charge.name !== "Handling" && <DollarSign className="h-4 w-4 text-muted-foreground" />}
                                  <span className="font-medium">{charge.name}</span>
                                </div>
                              )}
                            </TableCell>
                            {(isEditingCharges || isFieldVisible("oc2")) && <TableCell>
                              {isEditingCharges ? (
                                <Input value={edDesc} onChange={e => setChargeField("description", e.target.value)} className="h-7 text-xs w-36" data-testid={`input-charge-desc-${charge.id}`} />
                              ) : (
                                <span className="text-muted-foreground">{charge.description}</span>
                              )}
                            </TableCell>}
                            {(isEditingCharges || isFieldVisible("oc6")) && <TableCell>
                              {isEditingCharges ? (
                                <Input value={edGL} onChange={e => setChargeField("glAccount", e.target.value)} className="h-7 text-xs w-28" data-testid={`input-charge-gl-${charge.id}`} />
                              ) : (
                                <span className="font-mono text-sm">{charge.glAccount}</span>
                              )}
                            </TableCell>}
                            {(isEditingCharges || isFieldVisible("oc7")) && <TableCell>
                              {isEditingCharges ? (
                                <Input value={edCC} onChange={e => setChargeField("costCenter", e.target.value)} className="h-7 text-xs w-24" data-testid={`input-charge-cc-${charge.id}`} />
                              ) : charge.isProrated ? (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Badge variant="secondary" className="bg-muted text-muted-foreground cursor-pointer text-xs gap-1" data-testid={`badge-prorated-${charge.id}`}>
                                      Prorated <Info className="h-3 w-3" />
                                    </Badge>
                                  </TooltipTrigger>
                                  <TooltipContent side="bottom" align="start" className="w-72 p-3">
                                    <div className="space-y-2">
                                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Allocation Breakdown (By Value)</p>
                                      <div className="space-y-1.5">
                                        {calculateProration(charge.amount, lineItems).slice(0, 5).map((alloc, ai) => (
                                          <div key={ai} className="flex items-center justify-between text-sm">
                                            <span className="text-muted-foreground truncate max-w-[180px]">#{alloc.lineNumber} {alloc.description}</span>
                                            <span className="font-mono font-medium">{formatCurrency(alloc.allocatedAmount)}</span>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </TooltipContent>
                                </Tooltip>
                              ) : charge.costCenter ? (
                                <span className="font-mono text-sm">{charge.costCenter}</span>
                              ) : (
                                <span className="text-destructive text-sm font-medium">Unallocated</span>
                              )}
                            </TableCell>}
                            {(isEditingCharges || isFieldVisible("oc5")) && <TableCell>
                              {isEditingCharges ? (
                                <Input value={ev.taxCode ?? charge.taxCode ?? ""} onChange={e => setChargeField("taxCode", e.target.value)} className="h-7 text-xs w-20" placeholder="Tax Code" data-testid={`input-charge-tc-${charge.id}`} />
                              ) : (
                                charge.taxCode ? <span className="font-mono text-sm">{charge.taxCode}</span> : <span className="text-muted-foreground text-sm">—</span>
                              )}
                             </TableCell>}
                            <TableCell className="text-right">
                              {isEditingCharges ? (
                                <Input type="number" value={edAmt} onChange={e => setChargeField("amount", parseFloat(e.target.value) || 0)} className="h-7 text-xs text-right w-20" data-testid={`input-charge-amt-${charge.id}`} />
                              ) : (
                                <span className="font-mono font-medium">{formatCurrency(charge.amount)}</span>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })}

                      {/* Inline add charge row */}
                      {showInlineNewCharge && (
                        <TableRow className="bg-muted/20 border-t-2 border-primary/20" data-testid="row-new-charge">
                          <TableCell className="px-1 py-1">
                            <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => setShowInlineNewCharge(false)} data-testid="button-cancel-new-charge"><X className="h-3.5 w-3.5" /></Button>
                          </TableCell>
                          <TableCell>
                            <Select value={newChargeForm.name} onValueChange={v => setNewChargeForm(f => ({ ...f, name: v }))} data-testid="select-new-charge-name">
                              <SelectTrigger className="h-7 text-xs w-36"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                {OC_CHARGE_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell><Input value={newChargeForm.description} onChange={e => setNewChargeForm(f => ({ ...f, description: e.target.value }))} placeholder="Description" className="h-7 text-xs w-36" data-testid="input-new-charge-desc" /></TableCell>
                          <TableCell><Input value={newChargeForm.glAccount} onChange={e => setNewChargeForm(f => ({ ...f, glAccount: e.target.value }))} placeholder="GL Account" className="h-7 text-xs w-28" data-testid="input-new-charge-gl" /></TableCell>
                          <TableCell><Input value={newChargeForm.costCenter} onChange={e => setNewChargeForm(f => ({ ...f, costCenter: e.target.value }))} placeholder="Cost Center" className="h-7 text-xs w-24" data-testid="input-new-charge-cc" /></TableCell>
                          <TableCell><Input value={newChargeForm.taxCode ?? ""} onChange={e => setNewChargeForm(f => ({ ...f, taxCode: e.target.value }))} placeholder="Tax Code" className="h-7 text-xs w-20" data-testid="input-new-charge-tc" /></TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center gap-2 justify-end">
                              <Input type="number" value={newChargeForm.amount} onChange={e => setNewChargeForm(f => ({ ...f, amount: parseFloat(e.target.value) || 0 }))} className="h-7 text-xs text-right w-20" data-testid="input-new-charge-amt" />
                              <Button size="sm" onClick={onConfirmAddCharge} disabled={!newChargeForm.name.trim()} data-testid="button-confirm-new-charge">Add</Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                  <div className="flex justify-end p-4 border-t bg-muted/20">
                    <div className="text-right">
                      <div className="text-sm text-muted-foreground">Total Charges</div>
                      <div className="text-lg font-semibold">{formatCurrency(otherCharges.reduce((sum, c) => sum + c.amount, 0))}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "attachments" && (
            <div className="space-y-4">
              <input
                ref={primaryFileInputRef}
                type="file"
                className="hidden"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => { onAddAttachmentFiles(e.target.files, "primary"); e.target.value = ""; }}
                data-testid="input-add-primary-attachment"
              />
              <input
                ref={additionalFileInputRef}
                type="file"
                multiple
                className="hidden"
                accept={ADDITIONAL_ALLOWED_EXTENSIONS.map(ext => `.${ext}`).join(",")}
                onChange={(e) => { onAddAttachmentFiles(e.target.files, "additional"); e.target.value = ""; }}
                data-testid="input-add-additional-attachment"
              />
              <Card data-testid="card-attachments" id="section-attachments" style={{ scrollMarginTop: "140px" }}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-base font-medium">Attachments ({activeAttachmentsList.length})</CardTitle>
                    <div className="flex gap-2">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span tabIndex={attachmentActionBlockReason ? 0 : -1}>
                            <Button
                              variant={reorderMode ? "default" : "ghost"}
                              size="sm"
                              data-testid="button-reorder-attachments"
                              disabled={!!attachmentActionBlockReason || additionalAttachments.length < 2}
                              onClick={() => setReorderMode(m => !m)}
                            >
                              <ArrowUpDown className="h-4 w-4 mr-1" />
                              {reorderMode ? "Done" : "Reorder"}
                            </Button>
                          </span>
                        </TooltipTrigger>
                        {attachmentActionBlockReason && <TooltipContent>{attachmentActionBlockReason}</TooltipContent>}
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span tabIndex={attachmentActionBlockReason ? 0 : -1}>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={!!attachmentActionBlockReason}
                              onClick={() => {
                                if (primaryAttachmentInTab) {
                                  additionalFileInputRef.current?.click();
                                } else {
                                  setShowAddAttachmentDialog(true);
                                }
                              }}
                              data-testid="button-add-attachment"
                            >
                              <Plus className="h-4 w-4 mr-1" />Add
                            </Button>
                          </span>
                        </TooltipTrigger>
                        {attachmentActionBlockReason && <TooltipContent>{attachmentActionBlockReason}</TooltipContent>}
                      </Tooltip>
                    </div>
                  </div>
                  {reorderMode && (
                    <p className="text-xs text-muted-foreground mt-1">Drag the handle to reorder additional attachments. The primary attachment always stays pinned at the top. Click "Done" when finished.</p>
                  )}
                </CardHeader>
                <CardContent className="space-y-2">
                  {sortedAttachmentsForDisplay.map((att) => {
                    const isPrimary = att.attachmentType === "primary";
                    const isDraggable = reorderMode && !isPrimary;
                    const isRenaming = renamingAttachmentId === att.id;
                    const isConfirmingDelete = confirmDeleteAttachmentId === att.id;
                    return (
                    <div
                      key={att.id}
                      draggable={isDraggable}
                      onDragStart={isDraggable ? () => handleDragStart(att.id) : undefined}
                      onDragOver={isDraggable ? (e) => handleDragOver(e, att.id) : undefined}
                      onDrop={isDraggable ? handleDrop : undefined}
                      onDragEnd={isDraggable ? handleDragEnd : undefined}
                      className={`flex items-center justify-between p-3 rounded-md border transition-colors gap-2 flex-wrap ${isPrimary ? 'bg-primary/5 border-primary/20' : 'bg-muted/30'} ${reorderMode ? 'cursor-default' : ''}`}
                      data-testid={`attachment-${att.id}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {reorderMode && (
                          <div
                            className={`text-muted-foreground transition-colors ${isDraggable ? 'cursor-grab active:cursor-grabbing text-foreground' : 'cursor-default opacity-30'}`}
                            data-testid={`drag-handle-${att.id}`}
                          >
                            <GripVertical className="h-4 w-4" />
                          </div>
                        )}
                        <div className={`p-2 rounded ${isPrimary ? 'bg-primary/10' : 'bg-muted'}`}>
                          <Paperclip className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          {isRenaming ? (
                            <div className="flex items-center gap-1.5">
                              <Input
                                autoFocus
                                value={renameValue}
                                onChange={(e) => setRenameValue(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    if (onRenameAttachment(att.id, renameValue)) setRenamingAttachmentId(null);
                                  } else if (e.key === "Escape") {
                                    setRenamingAttachmentId(null);
                                  }
                                }}
                                className="h-8 w-48"
                                data-testid={`input-rename-${att.id}`}
                              />
                              <span className="text-sm text-muted-foreground">.{att.fileExtension}</span>
                              <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => { if (onRenameAttachment(att.id, renameValue)) setRenamingAttachmentId(null); }} data-testid={`button-save-rename-${att.id}`}>
                                <Check className="h-4 w-4" />
                              </Button>
                              <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setRenamingAttachmentId(null)} data-testid={`button-cancel-rename-${att.id}`}>
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-medium truncate" data-testid={`text-filename-${att.id}`}>{att.fileName}</span>
                              {isPrimary && <Badge variant="default" className="text-xs">Primary</Badge>}
                            </div>
                          )}
                          <div className="text-xs text-muted-foreground">{formatFileSize(att.fileSize)} • {att.uploadedBy} • {att.uploadedAt}</div>
                        </div>
                      </div>
                      {isConfirmingDelete ? (
                        <div className="flex items-center gap-2 text-sm" data-testid={`confirm-delete-${att.id}`}>
                          <span className="text-muted-foreground">Delete this attachment?</span>
                          <Button size="sm" variant="destructive" onClick={() => { onDeleteAttachment(att.id); setConfirmDeleteAttachmentId(null); }} data-testid={`button-confirm-delete-${att.id}`}>
                            Delete
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => setConfirmDeleteAttachmentId(null)} data-testid={`button-cancel-delete-${att.id}`}>
                            Cancel
                          </Button>
                        </div>
                      ) : !reorderMode && !isRenaming ? (
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onOpenAttachment(att)} data-testid={`button-view-${att.id}`}><ExternalLink className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onDownloadAttachment(att)} data-testid={`button-download-${att.id}`}><Download className="h-4 w-4" /></Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`button-menu-${att.id}`}><MoreHorizontal className="h-4 w-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {!isPrimary && isAttachmentEligibleForPrimary(att) && !attachmentActionBlockReason && (
                                <DropdownMenuItem onClick={() => onSetPrimaryAttachment(att.id)} data-testid={`menu-item-set-primary-${att.id}`}>
                                  Set as Primary
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem
                                disabled={!!attachmentActionBlockReason}
                                onClick={() => { setRenamingAttachmentId(att.id); setRenameValue(getFileBaseName(att.fileName)); }}
                                data-testid={`menu-item-rename-${att.id}`}
                              >
                                Rename
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              {isPrimary ? (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <div>
                                      <DropdownMenuItem
                                        className="text-destructive"
                                        disabled
                                        onSelect={(e) => e.preventDefault()}
                                        data-testid={`menu-item-delete-${att.id}`}
                                      >
                                        Delete
                                      </DropdownMenuItem>
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    Set another attachment as primary before deleting this file.
                                  </TooltipContent>
                                </Tooltip>
                              ) : (
                                <DropdownMenuItem
                                  className="text-destructive"
                                  disabled={!!attachmentActionBlockReason}
                                  onClick={() => setConfirmDeleteAttachmentId(att.id)}
                                  data-testid={`menu-item-delete-${att.id}`}
                                >
                                  Delete
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      ) : reorderMode && !isPrimary ? (
                        <span className="text-xs text-muted-foreground pr-1">#{att.displayOrder}</span>
                      ) : null}
                    </div>
                    );
                  })}
                </CardContent>
              </Card>
            </div>
          )}

          <Dialog open={showAddAttachmentDialog} onOpenChange={setShowAddAttachmentDialog}>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add Attachment</DialogTitle>
                <DialogDescription>Choose what type of file you're adding to this document.</DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-1 gap-3 py-2">
                {primaryAttachmentInTab ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div>
                        <button
                          type="button"
                          disabled
                          className="w-full text-left p-4 rounded-md border opacity-50 cursor-not-allowed"
                          data-testid="button-choose-primary-attachment"
                        >
                          <div className="font-medium text-sm">Primary document</div>
                          <div className="text-xs text-muted-foreground mt-1">This document already has a primary document. Rename, replace, or remove it first.</div>
                        </button>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      An invoice can only have one primary document at a time.
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  <button
                    type="button"
                    className="text-left p-4 rounded-md border hover-elevate active-elevate-2"
                    onClick={() => { setShowAddAttachmentDialog(false); primaryFileInputRef.current?.click(); }}
                    data-testid="button-choose-primary-attachment"
                  >
                    <div className="font-medium text-sm">Primary document</div>
                    <div className="text-xs text-muted-foreground mt-1">The main invoice file shown in the document viewer. PDF, JPG, JPEG, or PNG only.</div>
                  </button>
                )}
                <button
                  type="button"
                  className="text-left p-4 rounded-md border hover-elevate active-elevate-2"
                  onClick={() => { setShowAddAttachmentDialog(false); additionalFileInputRef.current?.click(); }}
                  data-testid="button-choose-additional-attachment"
                >
                  <div className="font-medium text-sm">Supporting documents</div>
                  <div className="text-xs text-muted-foreground mt-1">Receipts, justifications, or correspondence related to this document. Multiple files allowed.</div>
                </button>
              </div>
            </DialogContent>
          </Dialog>

          {activeTab === "contacts" && (
            <div className="space-y-4">
                        <Card data-testid="card-supplier-contact" id="section-contacts" style={{ scrollMarginTop: "140px" }}>
            <CardHeader className="pb-3"><div className="flex items-center justify-between"><CardTitle className="text-base font-medium">Supplier Contacts</CardTitle><div className="flex gap-2"><Button variant="outline" size="sm" data-testid="button-email-supplier"><Mail className="h-4 w-4 mr-1" />Email Supplier</Button><Button variant="ghost" size="sm" data-testid="button-add-contact"><Plus className="h-4 w-4 mr-1" />Add Contact</Button></div></div></CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {supplierContacts.map((contact) => (
                  <div key={contact.id} className={`p-4 rounded-md border ${contact.isPrimary ? 'bg-primary/5 border-primary/20' : ''}`} data-testid={`contact-${contact.id}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3"><Avatar className="h-10 w-10"><AvatarFallback>{contact.name.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar><div><div className="flex items-center gap-2"><span className="font-medium">{contact.name}</span>{contact.isPrimary && <Badge variant="default" className="text-xs">Primary</Badge>}</div><p className="text-sm text-muted-foreground">{contact.role}</p></div></div>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => window.location.href = `mailto:${contact.email}?subject=Regarding Invoice ${invoice.invoiceNumber}`} data-testid={`button-email-contact-${contact.id}`}><Mail className="h-4 w-4" /></Button>
                    </div>
                    <div className="mt-3 space-y-1.5 text-sm"><div className="flex items-center gap-2 text-muted-foreground"><Mail className="h-3.5 w-3.5" /><a href={`mailto:${contact.email}`} className="hover:text-primary">{contact.email}</a></div><div className="flex items-center gap-2 text-muted-foreground"><Phone className="h-3.5 w-3.5" /><span>{contact.phone}</span></div><div className="flex items-center gap-2 text-muted-foreground"><MapPin className="h-3.5 w-3.5" /><span>{contact.address}</span></div></div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
            </div>
          )}

          {activeTab === "comments" && (
            <div className="max-w-4xl mx-auto space-y-4" data-testid="card-comments-full" id="section-comments">
              {/* Hidden file input for attach */}
              <input ref={attachFileRef} type="file" className="hidden" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" onChange={(e) => {
                if (e.target.files?.[0]) {
                  const name = e.target.files[0].name;
                  setNewComment((prev: string) => prev ? `${prev}\n[Attached: ${name}]` : `[Attached: ${name}]`);
                  e.target.value = '';
                  composeRef.current?.focus();
                }
              }} data-testid="input-attach-file" />

              {/* Header row */}
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-base font-medium">Comments ({comments.length})</h2>
              </div>

              {/* Comment list card */}
              <Card>
                <CardContent className="p-0">
                  {(showAllComments ? comments.slice().reverse() : comments.slice().reverse().slice(0, 4))
                    .map((comment, idx, arr) => (
                    <div
                      key={comment.id}
                      className={`group flex gap-3 px-4 py-4 transition-colors hover-elevate ${idx < arr.length - 1 ? 'border-b' : ''} ${!comment.isInternal ? 'bg-blue-50/40 dark:bg-blue-950/10' : ''}`}
                      data-testid={`comment-full-${comment.id}`}
                    >
                      <Avatar className="h-8 w-8 flex-shrink-0 mt-0.5">
                        <AvatarFallback className="text-xs bg-muted">{comment.userInitials}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold">{comment.user}</span>
                          {!comment.isInternal && (
                            <Badge variant="outline" className="text-[10px] border-blue-200 dark:border-blue-700 text-blue-600 dark:text-blue-400 no-default-hover-elevate no-default-active-elevate">
                              <Globe className="h-2.5 w-2.5 mr-0.5" />Via Supplier Portal
                            </Badge>
                          )}
                          <span className="text-xs text-muted-foreground ml-auto">{comment.timestamp}</span>
                        </div>
                        <p className="text-sm mt-1.5 leading-relaxed text-foreground/90">{renderCommentContent(comment.content)}</p>
                        <div className="flex items-center gap-1 mt-2 invisible group-hover:visible">
                          <Button variant="ghost" size="sm" className="text-xs text-muted-foreground h-7" onClick={() => handleReply(comment)} data-testid={`button-reply-${comment.id}`}>
                            <Reply className="h-3 w-3 mr-1" />Reply
                          </Button>
                        </div>

                        {/* Replies — all appear flat at one indentation level */}
                        {(comment.replies ?? []).length > 0 && (
                          <div className="mt-2">
                            <button
                              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                              onClick={() => toggleReplies(comment.id)}
                              data-testid={`button-toggle-replies-${comment.id}`}
                            >
                              {expandedReplies.has(comment.id) ? (
                                <><ChevronUp className="h-3.5 w-3.5" />Hide replies</>
                              ) : (
                                <><ChevronDown className="h-3.5 w-3.5" />Show {flattenReplies(comment.replies ?? []).length} {flattenReplies(comment.replies ?? []).length === 1 ? 'reply' : 'replies'}</>
                              )}
                            </button>
                            {expandedReplies.has(comment.id) && renderReplies(comment.replies ?? [], comment.isInternal, comment.id)}
                          </div>
                        )}

                        {/* Inline reply compose */}
                        {replyingToId === comment.id && (
                          <div className="mt-3 pl-4 border-l-2 border-[#FA1468]/40" data-testid={`reply-compose-${comment.id}`}>
                            <div className="flex gap-2">
                              <Avatar className="h-6 w-6 flex-shrink-0 mt-1.5">
                                <AvatarFallback className="text-[10px] bg-muted">MS</AvatarFallback>
                              </Avatar>
                              <div className="flex-1 space-y-2">
                                <div className="relative">
                                  <Textarea
                                    ref={el => { replyRefs.current[comment.id] = el; }}
                                    value={replyText}
                                    onChange={e => {
                                      const val = e.target.value;
                                      setReplyText(val);
                                      const cursor = e.target.selectionStart ?? val.length;
                                      const before = val.slice(0, cursor);
                                      const match = before.match(/@(\w*)$/);
                                      if (match) {
                                        setReplyMentionQuery(match[1]);
                                        setReplyMentionDropdownOpen(true);
                                      } else {
                                        setReplyMentionDropdownOpen(false);
                                        setReplyMentionQuery('');
                                      }
                                    }}
                                    onKeyDown={e => {
                                      if (e.key === 'Escape') { setReplyMentionDropdownOpen(false); handleCancelReply(); }
                                      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handlePostReply(comment.id, comment.isInternal);
                                    }}
                                    placeholder={`Reply to ${comment.user.split(' ')[0]}...`}
                                    className="resize-none text-sm min-h-[60px]"
                                    data-testid={`input-reply-${comment.id}`}
                                  />
                                  {replyMentionDropdownOpen && replyingToId === comment.id && (() => {
                                    const filtered = TEAM_MEMBERS.filter(m =>
                                      m.name.toLowerCase().includes(replyMentionQuery.toLowerCase())
                                    );
                                    if (filtered.length === 0) return null;
                                    return (
                                      <div className="absolute z-50 bottom-full mb-1 left-0 w-56 rounded-md border bg-popover shadow-md overflow-hidden">
                                        {filtered.map(member => (
                                          <button
                                            key={member.name}
                                            className="flex items-center gap-2 w-full px-3 py-2 text-sm hover-elevate text-left"
                                            onMouseDown={(e) => { e.preventDefault(); handleSelectReplyMention(member.name, comment.id); }}
                                            data-testid={`reply-mention-option-${member.name.toLowerCase().replace(/\s+/g, '-')}`}
                                          >
                                            <Avatar className="h-6 w-6 flex-shrink-0">
                                              <AvatarFallback className="text-[10px] bg-muted">{member.initials}</AvatarFallback>
                                            </Avatar>
                                            <span>{member.name}</span>
                                          </button>
                                        ))}
                                      </div>
                                    );
                                  })()}
                                </div>
                                <div className="flex items-center justify-end gap-2">
                                  <Button variant="ghost" size="sm" className="text-xs" onClick={handleCancelReply} data-testid={`button-cancel-reply-${comment.id}`}>Cancel</Button>
                                  <Button size="sm" className="bg-[#FA1468] text-white text-xs" disabled={!replyText.trim()} onClick={() => handlePostReply(comment.id, comment.isInternal)} data-testid={`button-post-reply-${comment.id}`}>
                                    <Send className="h-3 w-3 mr-1" />Reply
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Show more / collapse comments */}
              {comments.length > 4 && (
                <button
                  className="w-full text-xs text-muted-foreground hover:text-foreground flex items-center justify-center gap-1.5 py-1 transition-colors"
                  onClick={() => setShowAllComments(v => !v)}
                  data-testid="button-show-more-comments"
                >
                  {showAllComments ? (
                    <><ChevronUp className="h-3.5 w-3.5" />Show fewer comments</>
                  ) : (
                    <><ChevronDown className="h-3.5 w-3.5" />Show {comments.length - 4} more comment{comments.length - 4 !== 1 ? 's' : ''}</>
                  )}
                </button>
              )}

              {/* Compose area — clear mode selector instead of toggle */}
              <Card>
                <CardContent className="p-0">
                  <div className="p-4 space-y-3">
                    <div className="relative">
                      <Textarea
                        ref={composeRef}
                        placeholder={isInternalComment ? "Add an internal note for your team..." : "Send a message to the supplier..."}
                        value={newComment}
                        onChange={(e) => {
                          const val = e.target.value;
                          setNewComment(val);
                          const cursor = e.target.selectionStart ?? val.length;
                          const before = val.slice(0, cursor);
                          const match = before.match(/@(\w*)$/);
                          if (match) {
                            setMentionQuery(match[1]);
                            setMentionDropdownOpen(true);
                          } else {
                            setMentionDropdownOpen(false);
                            setMentionQuery('');
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') { setMentionDropdownOpen(false); }
                          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handlePostComment();
                        }}
                        className="resize-none text-sm min-h-[80px]"
                        data-testid="input-new-comment-full"
                      />
                      {mentionDropdownOpen && (() => {
                        const filtered = TEAM_MEMBERS.filter(m =>
                          m.name.toLowerCase().includes(mentionQuery.toLowerCase())
                        );
                        if (filtered.length === 0) return null;
                        return (
                          <div className="absolute z-50 bottom-full mb-1 left-0 w-56 rounded-md border bg-popover shadow-md overflow-hidden" data-testid="mention-dropdown">
                            {filtered.map(member => (
                              <button
                                key={member.name}
                                className="flex items-center gap-2 w-full px-3 py-2 text-sm hover-elevate text-left"
                                onMouseDown={(e) => { e.preventDefault(); handleSelectMention(member.name); }}
                                data-testid={`mention-option-${member.name.toLowerCase().replace(/\s+/g, '-')}`}
                              >
                                <span className="flex-shrink-0 h-6 w-6 rounded-full bg-muted flex items-center justify-center text-[10px] font-medium">{member.initials}</span>
                                <span>{member.name}</span>
                              </button>
                            ))}
                          </div>
                        );
                      })()}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm" className="text-xs text-muted-foreground" onClick={handleMention} data-testid="button-mention">
                          <AtSign className="h-3.5 w-3.5 mr-1" />Mention
                        </Button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-muted-foreground hidden sm:block">⌘ + Enter to send</span>
                        <Button
                          size="sm"
                          className="bg-[#FA1468] text-white"
                          disabled={!newComment.trim()}
                          onClick={handlePostComment}
                          data-testid="button-post-comment-full"
                        >
                          <Send className="h-3.5 w-3.5 mr-1.5" />Post Comment
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "approvals" && (
            <div className="space-y-4">
                        <ApprovalChainCard approvalChain={approvalChain} showAddApproverDialog={showAddApproverDialog} setShowAddApproverDialog={setShowAddApproverDialog} selectedInsertPosition={selectedInsertPosition} setSelectedInsertPosition={setSelectedInsertPosition} onHoverSplitGroup={(lineIds) => setHighlightedLineIds(lineIds)} onFilterLines={(lineIds) => console.log('Filter lines:', lineIds)} />
            </div>
          )}

          {activeTab === "audit" && (
                      <Card data-testid="card-audit-trail" id="section-audit" style={{ scrollMarginTop: "140px" }}>
            <CardHeader className="pb-3">
              {/* Processing Mode Banner — stamped at time of processing, immutable */}
              {processingMode === "rules-only" && (
                <div className="flex items-center gap-2 px-3 py-2 mb-3 rounded-md bg-gray-100 dark:bg-gray-800/50 border text-xs text-muted-foreground" data-testid="banner-processing-mode">
                  <CheckSquare className="h-3.5 w-3.5 text-gray-500 flex-shrink-0" />
                  <span>
                    <span className="font-semibold text-gray-700 dark:text-gray-300">Rules Only</span>
                    {" — Deterministic rule evaluation. No AI inference or agent reasoning applied to this document."}
                  </span>
                </div>
              )}
              {/* TODO: AI Assisted mode banner — amber background, show AI confidence scores and recommendation alongside each relevant audit step. Human confirmation required for every action. */}
              {/* TODO: AI Agents mode banner — indigo background, show agent chain-of-thought reasoning, agent confidence thresholds, and autonomous actions taken with human-in-the-loop checkpoints. */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2"><Clock className="h-5 w-5" /><CardTitle className="text-base font-medium">Audit Trail</CardTitle></div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" className="h-7 px-3 text-xs border-slate-300 text-slate-600 dark:border-slate-600 dark:text-slate-400" onClick={() => onOpenAuditPacket()} data-testid="button-audit-packet">
                    <Package className="h-3 w-3 mr-1" />Audit Packet
                  </Button>
                  <div className="flex items-center gap-1 border rounded-md p-0.5">
                    <Button variant={auditViewMode === "journey" ? "default" : "ghost"} size="sm" className="h-7 px-3 text-xs" onClick={() => setAuditViewMode("journey")} data-testid="button-view-journey">
                      <GitBranch className="h-3 w-3 mr-1" />Document Journey
                    </Button>
                    <Button
                      size="sm"
                      className={`h-7 px-3 text-xs ${auditViewMode === "timeline" ? "bg-[#FA1468] text-white hover:bg-[#e01059]" : "bg-transparent hover:bg-accent text-foreground"}`}
                      onClick={() => setAuditViewMode("timeline")}
                      data-testid="button-view-timeline"
                    >
                      <Clock className="h-3 w-3 mr-1" />Status Timeline
                    </Button>
                    <Button variant={auditViewMode === "full" ? "default" : "ghost"} size="sm" className="h-7 px-3 text-xs" onClick={() => setAuditViewMode("full")} data-testid="button-view-full">
                      <History className="h-3 w-3 mr-1" />Full Audit
                    </Button>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {auditViewMode === "journey" ? (
                <div className="space-y-0" data-testid="invoice-journey-view">
                  {invoiceJourney.map((step, idx) => {
                    const getStatusColor = () => {
                      switch (step.status) {
                        case "completed": return "bg-green-600 text-white";
                        case "current": return "bg-primary text-primary-foreground ring-4 ring-primary/20";
                        case "exception": return "bg-destructive text-destructive-foreground";
                        case "pending": return "bg-muted text-muted-foreground";
                      }
                    };
                    const getLineColor = () => {
                      if (idx >= invoiceJourney.length - 1) return "";
                      const nextStep = invoiceJourney[idx + 1];
                      if (step.status === "completed" && (nextStep.status === "completed" || nextStep.status === "current" || nextStep.status === "exception")) return "bg-green-600";
                      if (step.status === "exception") return "bg-destructive";
                      if (step.status === "current") return "bg-border";
                      return "bg-border";
                    };
                    return (
                      <div key={step.id} className="flex gap-3" data-testid={`journey-step-${step.id}`}>
                        <div className="flex flex-col items-center">
                          <div className={`rounded-full p-2 ${getStatusColor()}`}>
                            <step.icon className="h-4 w-4" />
                          </div>
                          {idx < invoiceJourney.length - 1 && <div className={`w-0.5 flex-1 min-h-[32px] ${getLineColor()}`} />}
                        </div>
                        <div className={`flex-1 pb-4 ${step.status === "pending" ? "opacity-50" : ""}`}>
                          <div className="flex items-center gap-2">
                            <p className={`text-sm font-medium ${step.status === "current" ? "text-primary" : step.status === "exception" ? "text-destructive" : ""}`}>{step.step}</p>
                            {step.status === "current" && <Badge variant="outline" className="text-xs border-primary text-primary">Current</Badge>}
                            {step.status === "exception" && <Badge variant="destructive" className="text-xs">Action Required</Badge>}
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">{step.description}</p>
                          {step.timestamp && <p className="text-xs text-muted-foreground/70 mt-0.5">{step.timestamp}</p>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : auditViewMode === "timeline" ? (() => {
                // Status Timeline view — mock data for demo
                type StatusRow = {
                  id: string;
                  status: string;
                  category: "automated" | "exception" | "approval" | "complete";
                  owner: string;
                  entered: string;
                  exited: string | null;
                  durationSec: number;
                  slaTargetMin: number | null;
                  isActive: boolean;
                };
                const statusRows: StatusRow[] = invoice.invoiceNumber === "INV-2024-0919" ? [
                  { id: "st-1", status: "Received", category: "automated", owner: "System", entered: "Jan 15, 14:28", exited: "Jan 15, 14:28", durationSec: 2, slaTargetMin: null, isActive: false },
                  { id: "st-2", status: "Processing — Data Extraction", category: "automated", owner: "System (Business Rules Engine)", entered: "Jan 15, 14:28", exited: "Jan 15, 14:28", durationSec: 13, slaTargetMin: null, isActive: false },
                  { id: "st-3", status: "Processing — Validation · 1 rule triggered warning", category: "automated", owner: "System (Business Rules Engine)", entered: "Jan 15, 14:28", exited: "Jan 15, 14:29", durationSec: 17, slaTargetMin: null, isActive: false },
                  { id: "st-4", status: "Processing — Matching & Coding", category: "automated", owner: "System (Business Rules Engine)", entered: "Jan 15, 14:29", exited: "Jan 15, 14:29", durationSec: 25, slaTargetMin: null, isActive: false },
                  { id: "st-5", status: "Pending Approval — With Cost Center Owner", category: "approval", owner: "Emily Rodriguez · AP Specialist", entered: "Jan 15, 14:29", exited: null, durationSec: 300 * 60, slaTargetMin: 18 * 60, isActive: true },
                ] : invoice.invoiceNumber === "INV-2024-0918" ? [
                  { id: "st-1", status: "Received", category: "automated", owner: "System", entered: "Jan 15, 14:28", exited: "Jan 15, 14:28", durationSec: 2, slaTargetMin: null, isActive: false },
                  { id: "st-2", status: "Processing — Data Extraction", category: "automated", owner: "System (Business Rules Engine)", entered: "Jan 15, 14:28", exited: "Jan 15, 14:28", durationSec: 13, slaTargetMin: null, isActive: false },
                  { id: "st-3", status: "Processing — Validation · 1 rule triggered review", category: "automated", owner: "System (Business Rules Engine)", entered: "Jan 15, 14:28", exited: "Jan 15, 14:29", durationSec: 15, slaTargetMin: null, isActive: false },
                  { id: "st-4", status: "Needs Review — Missing Required Field", category: "exception", owner: "AP Specialist (User Group)", entered: "Jan 15, 14:29", exited: null, durationSec: 540 * 60, slaTargetMin: 24 * 60, isActive: true },
                ] : [
                  { id: "st-1", status: "Received", category: "automated", owner: "System", entered: "Mar 16, 08:30", exited: "Mar 16, 08:30", durationSec: 2, slaTargetMin: null, isActive: false },
                  { id: "st-2", status: "Processing — Data Extraction", category: "automated", owner: "System (Business Rules Engine)", entered: "Mar 16, 08:30", exited: "Mar 16, 08:30", durationSec: 13, slaTargetMin: null, isActive: false },
                  { id: "st-3", status: "Processing — Validation & Matching", category: "automated", owner: "System (Business Rules Engine)", entered: "Mar 16, 08:30", exited: "Mar 16, 08:31", durationSec: 58, slaTargetMin: null, isActive: false },
                  { id: "st-4", status: "Exception — Price Variance", category: "exception", owner: "AP Team Queue", entered: "Mar 16, 08:31", exited: "Mar 16, 14:30", durationSec: 359 * 60, slaTargetMin: 120, isActive: false },
                  { id: "st-5", status: "Lock Acquired — Under Review", category: "exception", owner: "David Chen · AP Analyst", entered: "Mar 16, 14:30", exited: "Mar 16, 14:37", durationSec: 7 * 60, slaTargetMin: null, isActive: false },
                  { id: "st-6", status: "Awaiting Approval — Step 1", category: "approval", owner: "Sarah Mitchell · AP Manager", entered: "Mar 16, 14:42", exited: "Mar 16, 15:10", durationSec: 28 * 60, slaTargetMin: 18 * 60, isActive: false },
                  { id: "st-7", status: "Awaiting Approval — Step 2", category: "approval", owner: "Michael Torres · Finance Controller", entered: "Mar 16, 15:10", exited: null, durationSec: 530 * 60, slaTargetMin: 18 * 60, isActive: true },
                ];
                const totalDurationSec = statusRows.reduce((s, r) => s + r.durationSec, 0);
                const fmtDuration = (sec: number): string => {
                  if (sec < 60) return `${sec}s`;
                  const min = Math.floor(sec / 60);
                  if (min < 60) return `${min}m`;
                  const h = Math.floor(min / 60), m = min % 60;
                  if (h < 24) return m > 0 ? `${h}h ${m}m` : `${h}h`;
                  const d = Math.floor(h / 24), rh = h % 24;
                  return rh > 0 ? `${d}d ${rh}h` : `${d}d`;
                };
                const getSLALabel = (row: StatusRow): { label: string; cls: string } => {
                  if (row.slaTargetMin === null) return { label: "N/A", cls: "text-[#6B7280]" };
                  const actualMin = row.durationSec / 60;
                  if (actualMin > row.slaTargetMin) {
                    const breachMin = Math.round(actualMin - row.slaTargetMin);
                    return { label: `Breached +${fmtDuration(breachMin * 60)}`, cls: "text-red-600 dark:text-red-400" };
                  }
                  if (actualMin / row.slaTargetMin > 0.8) return { label: "Approaching", cls: "text-amber-600 dark:text-amber-400" };
                  return { label: "Within SLA", cls: "text-green-600 dark:text-green-400" };
                };
                const getBarColor = (row: StatusRow): string => {
                  if (row.isActive) return "#DBEAFE";
                  if (row.category === "automated") return "#E5E7EB";
                  if (row.category === "complete") return "#DCFCE7";
                  if (row.category === "exception") {
                    if (row.slaTargetMin !== null && row.durationSec / 60 > row.slaTargetMin) return "#FEE2E2";
                    return "#FEF3C7";
                  }
                  if (row.category === "approval") {
                    if (row.slaTargetMin !== null && row.durationSec / 60 > row.slaTargetMin) return "#FEE2E2";
                    if (row.slaTargetMin !== null && row.durationSec / 60 / row.slaTargetMin > 0.8) return "#FEF3C7";
                    return "#DCFCE7";
                  }
                  return "#E5E7EB";
                };
                const getCategoryPill = (cat: StatusRow["category"]) => {
                  if (cat === "automated") return <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-[#F3F4F6] text-[#6B7280]">Automated</span>;
                  if (cat === "exception") return <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-[#FEF3C7] text-amber-700">Exception</span>;
                  if (cat === "approval") return <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-[#DCFCE7] text-green-700">Approval</span>;
                  return <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-green-100 text-green-700">Complete</span>;
                };
                const MIN_FRAC = 0.018; // minimum visual fraction for tiny segments
                const getBarFlex = (sec: number): number => {
                  const frac = sec / totalDurationSec;
                  return Math.max(frac, MIN_FRAC);
                };
                // SLA summary: count rows with SLA target
                const slaRows = statusRows.filter(r => r.slaTargetMin !== null);
                const slaWithin = slaRows.filter(r => r.durationSec / 60 <= r.slaTargetMin!).length;
                const slaTotal = slaRows.length;
                const slaDotCls = slaWithin === slaTotal ? "bg-green-500" : slaWithin >= slaTotal / 2 ? "bg-amber-500" : "bg-red-500";
                return (
                  <div className="space-y-4" data-testid="status-timeline-view">
                    {/* Bar header */}
                    <div className="flex items-center justify-between text-xs text-[#6B7280]">
                      <span>Total age: <span className="font-semibold text-foreground">{fmtDuration(totalDurationSec)}</span></span>
                      <span className="flex items-center gap-1.5">
                        <span className={`inline-block h-2 w-2 rounded-full ${slaDotCls}`} />
                        SLA compliance: <span className="font-semibold text-foreground">{slaWithin} of {slaTotal} stages within target</span>
                      </span>
                    </div>

                    {/* Component A — horizontal timeline bar */}
                    <div className="flex h-8 rounded-md overflow-hidden border border-[#E5E7EB]" data-testid="timeline-bar">
                      {statusRows.map((row, i) => (
                        <div
                          key={row.id}
                          className={`h-full flex-shrink-0 ${row.isActive ? "animate-pulse" : ""} ${i > 0 ? "border-l border-white" : ""}`}
                          style={{ background: getBarColor(row), flexGrow: getBarFlex(row.durationSec) }}
                          title={`${row.status}\nDuration: ${fmtDuration(row.durationSec)}\nOwner: ${row.owner}\nSLA: ${getSLALabel(row).label}`}
                        />
                      ))}
                    </div>

                    {/* Bar legend */}
                    <div className="flex items-center gap-4 text-[10px] text-[#6B7280] flex-wrap">
                      <span className="flex items-center gap-1"><span className="inline-block h-2.5 w-4 rounded-sm bg-[#E5E7EB] border border-[#D1D5DB]" />Automated</span>
                      <span className="flex items-center gap-1"><span className="inline-block h-2.5 w-4 rounded-sm bg-[#FEF3C7] border border-[#FDE68A]" />Exception / On Hold</span>
                      <span className="flex items-center gap-1"><span className="inline-block h-2.5 w-4 rounded-sm bg-[#DCFCE7] border border-[#86EFAC]" />In Approval</span>
                      <span className="flex items-center gap-1"><span className="inline-block h-2.5 w-4 rounded-sm bg-[#DBEAFE] border border-[#BFDBFE]" />Active</span>
                      <span className="flex items-center gap-1"><span className="inline-block h-2.5 w-4 rounded-sm bg-[#FEE2E2] border border-[#FECACA]" />SLA Exceeded</span>
                    </div>

                    {/* Component B — status table */}
                    <div className="border border-[#E5E7EB] rounded-md overflow-hidden" data-testid="timeline-table">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-[#F9FAFB]">
                            <th className="text-left px-3 py-2 text-[10px] font-semibold text-[#6B7280] uppercase tracking-[0.05em]">Status</th>
                            <th className="text-left px-3 py-2 text-[10px] font-semibold text-[#6B7280] uppercase tracking-[0.05em]">Owner</th>
                            <th className="text-left px-3 py-2 text-[10px] font-semibold text-[#6B7280] uppercase tracking-[0.05em]">Entered</th>
                            <th className="text-left px-3 py-2 text-[10px] font-semibold text-[#6B7280] uppercase tracking-[0.05em]">Exited</th>
                            <th className="text-left px-3 py-2 text-[10px] font-semibold text-[#6B7280] uppercase tracking-[0.05em]">Duration</th>
                            <th className="text-left px-3 py-2 text-[10px] font-semibold text-[#6B7280] uppercase tracking-[0.05em]">SLA</th>
                          </tr>
                        </thead>
                        <tbody>
                          {statusRows.map((row, i) => {
                            const sla = getSLALabel(row);
                            const isOdd = i % 2 !== 0;
                            return (
                              <tr
                                key={row.id}
                                data-testid={`timeline-row-${row.id}`}
                                className={`${isOdd ? "bg-[#F9FAFB]" : "bg-white dark:bg-background"} ${row.isActive ? "border-l-2 border-[#3B82F6]" : "border-l-2 border-transparent"}`}
                              >
                                <td className="px-3 py-2 align-middle">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-foreground font-medium">{row.status}</span>
                                    {getCategoryPill(row.category)}
                                  </div>
                                </td>
                                <td className="px-3 py-2 text-[#6B7280] align-middle whitespace-nowrap">{row.owner}</td>
                                <td className="px-3 py-2 font-mono text-foreground align-middle whitespace-nowrap">{row.entered}</td>
                                <td className="px-3 py-2 align-middle whitespace-nowrap">
                                  {row.isActive ? (
                                    <span className="flex items-center gap-1.5 text-[#6B7280]">—
                                      <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#3B82F6] animate-pulse" />
                                    </span>
                                  ) : (
                                    <span className="font-mono text-foreground">{row.exited}</span>
                                  )}
                                </td>
                                <td className="px-3 py-2 align-middle">
                                  {row.isActive ? (
                                    <span className="font-mono text-[#3B82F6] italic">{fmtDuration(row.durationSec)} · Still active</span>
                                  ) : (
                                    <span className={`font-mono ${sla.label.startsWith("Breached") ? "text-red-600 dark:text-red-400" : sla.label === "Approaching" ? "text-amber-600 dark:text-amber-400" : sla.label === "Within SLA" ? "text-green-600 dark:text-green-400" : "text-[#6B7280]"}`}>
                                      {fmtDuration(row.durationSec)}
                                    </span>
                                  )}
                                </td>
                                <td className={`px-3 py-2 align-middle whitespace-nowrap ${row.isActive ? "text-[#3B82F6] italic" : sla.cls}`}>
                                  {row.isActive ? "Within SLA · Active" : sla.label}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                        {/* Summary row */}
                        <tfoot>
                          <tr className="bg-[#F3F4F6] border-t border-[#E5E7EB] font-semibold text-[#1A1A2E]">
                            <td className="px-3 py-2 text-[10px] uppercase tracking-[0.05em]">TOTAL</td>
                            <td className="px-3 py-2" />
                            <td className="px-3 py-2 font-mono text-xs">Mar 16, 08:30</td>
                            <td className="px-3 py-2 font-mono text-xs italic text-[#6B7280]">In progress</td>
                            <td className="px-3 py-2 font-mono text-xs">{fmtDuration(totalDurationSec)}</td>
                            <td className="px-3 py-2 text-xs">{slaWithin} of {slaTotal} within SLA</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                );
              })() : (() => {
                type FullAuditEvent = {
                  id: string;
                  phase: string;
                  phaseKey: string;
                  phaseColor: string;
                  icon: React.ElementType;
                  iconBg: string;
                  event: string;
                  actor: string;
                  timestamp: string;
                  outcome: "pass" | "fail" | "warning" | "info" | "pending";
                  detail: string;
                  eventType: "system" | "rule-evaluations" | "field-changes" | "exceptions" | "user-actions" | "lock";
                  rules?: { id: string; name: string; result: "pass" | "fail" | "warning" }[];
                  fieldChanges?: { field: string; before: string; after: string }[];
                  comparison?: { field: string; invoiceValue: string; poValue: string; variance: string; exceedsTolerance: boolean }[];
                  exceptionDetails?: { id: string; type: string; rule: string; threshold: string; actualVariance: string; routedTo: string; sla: string };
                  lineItems?: { line: string; description: string; qty: string; unitPrice: string; netValue: string }[];
                  workflowStatus?: { status: string; queue: string; assignedTo: string };
                  note?: string;
                  justification?: string;
                  requestText?: string;
                };

                const resolveFullAuditMeta = (event: string, user: string): Pick<FullAuditEvent, "phase"|"phaseKey"|"phaseColor"|"iconBg"|"eventType"|"outcome"> => {
                  if (user === "System") return {
                    phase: "Receipt", phaseKey: "receipt",
                    phaseColor: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
                    iconBg: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
                    eventType: "system", outcome: "info",
                  };
                  if (user === "Business Rules Engine") {
                    const isException = /exception raised|hold placed|exceptions/i.test(event);
                    return {
                      phase: isException ? "Variance & Exceptions" : "Data Quality",
                      phaseKey: isException ? "variance" : "validation",
                      phaseColor: isException
                        ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
                        : "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
                      iconBg: isException
                        ? "bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300"
                        : "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300",
                      eventType: isException ? "exceptions" : "rule-evaluations",
                      outcome: isException ? "warning" : "pass",
                    };
                  }
                  return {
                    phase: "Resolution", phaseKey: "variance",
                    phaseColor: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
                    iconBg: "bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-300",
                    eventType: "user-actions", outcome: "pass",
                  };
                };

                const mockOverrideFullAuditEvents: FullAuditEvent[] = overrideAuditTrail
                  ? overrideAuditTrail.map((e, idx) => {
                      const dashIdx = e.event.indexOf(" — ");
                      const shortEvent = dashIdx > -1 ? e.event.substring(0, dashIdx) : e.event;
                      const detail = dashIdx > -1 ? e.event.substring(dashIdx + 3) : e.event;
                      const meta = resolveFullAuditMeta(e.event, e.user);
                      return {
                        id: `override-trail-${idx}`,
                        ...meta,
                        icon: e.icon,
                        event: shortEvent,
                        actor: e.user,
                        timestamp: e.timestamp,
                        detail,
                      } as FullAuditEvent;
                    })
                  : [];

                const fullAuditEvents: FullAuditEvent[] = [
                  {
                    id: "evt-1", phase: "Receipt", phaseKey: "receipt", eventType: "system" as const, phaseColor: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
                    icon: Mail, iconBg: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
                    event: "Document Received", actor: "System", timestamp: "2024-01-15 14:28:42", outcome: "info",
                    detail: "Invoice submitted via supplier portal. Assigned ID INV-2024-0042. Processing initiated.",
                  },
                  {
                    id: "evt-2", phase: "Receipt", phaseKey: "receipt", eventType: "system" as const, phaseColor: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
                    icon: FileText, iconBg: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
                    event: "Data Extracted", actor: "System", timestamp: "2024-01-15 14:28:55", outcome: "info",
                    detail: "Structured invoice data parsed from submission. 12 header fields and 1 line item captured.",
                    fieldChanges: [
                      { field: "invoiceNumber", before: "—", after: "INV-2024-0042" },
                      { field: "invoiceDate", before: "—", after: "2024-01-15" },
                      { field: "supplierName", before: "—", after: "Acme Corporation" },
                      { field: "supplierVendorId", before: "—", after: "SUP-10234" },
                      { field: "totalNetAmount", before: "—", after: "$2,200.00" },
                      { field: "totalTaxAmount", before: "—", after: "$250.00" },
                      { field: "totalGrossAmount", before: "—", after: "$2,450.00" },
                      { field: "currency", before: "—", after: "USD" },
                      { field: "invoiceSource", before: "—", after: "Supplier Portal" },
                      { field: "poReference", before: "—", after: "PO-2024-1235" },
                      { field: "paymentTerms", before: "—", after: "NET30" },
                      { field: "dueDate", before: "—", after: "2024-02-14" },
                    ],
                    lineItems: [
                      { line: "10", description: "Annual Software Licence", qty: "1", unitPrice: "$2,200.00", netValue: "$2,200.00" },
                    ],
                  },
                  {
                    id: "evt-3", phase: "Data Quality", phaseKey: "validation", eventType: "rule-evaluations" as const, phaseColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
                    icon: FileCheck, iconBg: "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300",
                    event: "Data Quality Check Passed", actor: "Business Rules Engine", timestamp: "2024-01-15 14:29:10", outcome: "pass",
                    detail: "All mandatory fields present and valid. 3 data quality rules evaluated.",
                    rules: [
                      { id: "DQ-001", name: "Mandatory Fields", result: "pass" },
                      { id: "DQ-002", name: "Currency Validity", result: "pass" },
                      { id: "DQ-003", name: "Supplier Active Status", result: "pass" },
                    ],
                  },
                  {
                    id: "evt-4", phase: "Matching", phaseKey: "matching", eventType: "rule-evaluations" as const, phaseColor: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300",
                    icon: Target, iconBg: "bg-cyan-100 text-cyan-600 dark:bg-cyan-900/40 dark:text-cyan-300",
                    event: "PO Match Completed", actor: "Business Rules Engine", timestamp: "2024-01-15 14:29:22", outcome: "pass",
                    detail: "2-way PO match against PO-2024-0198. Quantities aligned. Unit prices checked.",
                    rules: [
                      { id: "MAT-001", name: "PO Reference Check", result: "pass" },
                      { id: "MAT-002", name: "Quantity Tolerance (±2%)", result: "pass" },
                    ],
                  },
                  {
                    id: "evt-5", phase: "Coding & Allocation", phaseKey: "coding", eventType: "field-changes" as const, phaseColor: "bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300",
                    icon: Calculator, iconBg: "bg-violet-100 text-violet-600 dark:bg-violet-900/40 dark:text-violet-300",
                    event: "GL Coding Applied", actor: "Business Rules Engine", timestamp: "2024-01-15 14:29:35", outcome: "pass",
                    detail: "GL accounts auto-assigned from PO coding template.",
                    rules: [{ id: "COD-001", name: "PO-driven GL Coding", result: "pass" }],
                    fieldChanges: [
                      { field: "GL Account", before: "—", after: "6100-IT-Equipment" },
                      { field: "Cost Center", before: "—", after: "CC-ENG-042" },
                      { field: "Project Code", before: "—", after: "PRJ-2024-Q1" },
                    ],
                  },
                  {
                    id: "evt-6", phase: "Variance & Exceptions", phaseKey: "variance", eventType: "exceptions" as const, phaseColor: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
                    icon: AlertTriangle, iconBg: "bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300",
                    event: "Variance Detected", actor: "Business Rules Engine", timestamp: "2024-01-15 14:29:48", outcome: "warning",
                    detail: "Unit price 24% above PO price. Exceeds 5% tolerance threshold.",
                    rules: [{ id: "VAR-001", name: "Price Tolerance (±5%)", result: "fail" }],
                    comparison: [
                      { field: "Unit Price", invoiceValue: "$310.00", poValue: "$250.00", variance: "+$60.00 (+24.0%)", exceedsTolerance: true },
                    ],
                  },
                  {
                    id: "evt-7", phase: "Variance & Exceptions", phaseKey: "variance", eventType: "exceptions" as const, phaseColor: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
                    icon: XCircle, iconBg: "bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-300",
                    event: "Exception Raised", actor: "Business Rules Engine", timestamp: "2024-01-15 14:29:49", outcome: "fail",
                    detail: "Price variance exception created. Routed for manual review as per exception policy.",
                    exceptionDetails: {
                      id: "EXC-2024-0892",
                      type: "Price Variance",
                      rule: "VAR-001 — Price Tolerance (±5%)",
                      threshold: "±5%",
                      actualVariance: "+24.0%",
                      routedTo: "AP Manager review queue",
                      sla: "18 hours",
                    },
                  },
                  {
                    id: "evt-8", phase: "Auto-Approval", phaseKey: "auto-approval", eventType: "rule-evaluations" as const, phaseColor: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
                    icon: Shield, iconBg: "bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-300",
                    event: "Auto-Approval Ineligible", actor: "Business Rules Engine", timestamp: "2024-01-15 14:29:52", outcome: "warning",
                    detail: "Invoice does not meet auto-approval criteria. Open exception blocks autonomous approval.",
                    rules: [{ id: "AUT-001", name: "Auto-Approval Eligibility", result: "fail" }],
                  },
                  {
                    id: "evt-9", phase: "Approval Routing", phaseKey: "routing", eventType: "rule-evaluations" as const, phaseColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
                    icon: GitBranch, iconBg: "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300",
                    event: "Approval Route Created", actor: "Business Rules Engine", timestamp: "2024-01-15 14:29:55", outcome: "info",
                    detail: "2-step approval chain assigned. Step 1: AP Manager. Step 2: Finance Director.",
                    rules: [{ id: "RTE-001", name: "Approval Chain Routing", result: "pass" }],
                  },
                  {
                    id: "evt-10", phase: "Approval Routing", phaseKey: "routing", eventType: "lock" as const, phaseColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
                    icon: Lock, iconBg: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
                    event: "Lock Acquired", actor: "David Chen · AP Analyst", timestamp: "2024-01-15 14:30:15", outcome: "info",
                    detail: "David Chen acquired an exclusive review lock on this document. Editing is restricted to David Chen until the lock is released.",
                  },
                  {
                    id: "evt-11", phase: "Coding & Allocation", phaseKey: "coding", eventType: "field-changes" as const, phaseColor: "bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300",
                    icon: Edit2, iconBg: "bg-violet-100 text-violet-600 dark:bg-violet-900/40 dark:text-violet-300",
                    event: "Field Values Modified", actor: "David Chen · AP Analyst", timestamp: "2024-01-15 14:31:45", outcome: "info",
                    detail: "AP Analyst manually revised GL coding after reviewing the auto-assigned values against the supplier rate confirmation.",
                    fieldChanges: [
                      { field: "GL Account", before: "6100-IT-Equipment", after: "6200-IT-Services" },
                      { field: "Cost Center", before: "CC-ENG-042", after: "CC-OPS-015" },
                      { field: "Internal Order", before: "—", after: "IO-2024-Q1-007" },
                    ],
                  },
                  {
                    id: "evt-12", phase: "Approval Routing", phaseKey: "routing", eventType: "lock" as const, phaseColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
                    icon: UserPlus, iconBg: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
                    event: "Lock Access Requested", actor: "Priya Nair · AP Manager", timestamp: "2024-01-15 14:33:10", outcome: "info",
                    detail: "Priya Nair requested access while the document was locked by David Chen. Access request notification sent to lock holder.",
                  },
                  {
                    id: "evt-13", phase: "Approval Routing", phaseKey: "routing", eventType: "user-actions" as const, phaseColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
                    icon: MessageSquare, iconBg: "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300",
                    event: "Comment Added", actor: "David Chen · AP Analyst", timestamp: "2024-01-15 14:35:22", outcome: "info",
                    detail: "Comment: \"Price variance confirmed — supplier applied Q4 rate adjustment effective 1 Jan 2024. GL coding revised to IT Services. Proceeding to approval.\"",
                  },
                  {
                    id: "evt-14", phase: "Approval Routing", phaseKey: "routing", eventType: "lock" as const, phaseColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
                    icon: Lock, iconBg: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
                    event: "Lock Released", actor: "David Chen · AP Analyst", timestamp: "2024-01-15 14:37:05", outcome: "info",
                    detail: "David Chen released the review lock. Invoice is now available for other team members to act on.",
                  },
                  {
                    id: "evt-15", phase: "Approval Routing", phaseKey: "routing", eventType: "user-actions" as const, phaseColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
                    icon: FastForward, iconBg: "bg-orange-100 text-orange-600 dark:bg-orange-900/40 dark:text-orange-300",
                    event: "Approval Delegated", actor: "Sarah Mitchell · AP Manager (Step 1)", timestamp: "2024-01-15 14:42:08", outcome: "info",
                    detail: "Step 1 approval delegated to James Rivera. Reason: Out of office until 2024-01-17. Delegation confirmed within policy.",
                  },
                  {
                    id: "evt-16", phase: "Approval Routing", phaseKey: "routing", eventType: "user-actions" as const, phaseColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
                    icon: CheckCircle2, iconBg: "bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-300",
                    event: "Step 1 Approved", actor: "James Rivera · Delegated Approver", timestamp: "2024-01-15 15:10:30", outcome: "pass",
                    detail: "Step 1 of 2 approved by delegated approver. Comment: \"GL coding correction verified. Price variance acceptable given confirmed supplier rate change.\"",
                    workflowStatus: { status: "Awaiting Approval — Step 1 of 2", queue: "AP Manager Review", assignedTo: "James Rivera (delegated from Sarah Mitchell)" },
                    fieldChanges: [
                      { field: "approvalStatus", before: "Pending — Step 1 of 2", after: "Approved — Step 1 of 2" },
                      { field: "approvedBy_1", before: "—", after: "James Rivera (delegated)" },
                      { field: "approvedAt_1", before: "—", after: "2024-01-15 15:10:30" },
                    ],
                  },
                  {
                    id: "evt-req-info", phase: "Approval Routing", phaseKey: "routing", eventType: "user-actions" as const, phaseColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
                    icon: MessageSquare, iconBg: "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300",
                    event: "Information Requested", actor: "Rachel Thompson · Finance Director (Step 2)", timestamp: "2024-01-15 15:30:00", outcome: "info",
                    detail: "Request sent to: Internal Team",
                    requestText: "Can you confirm which Internal Order this engagement falls under? The coding shows IO-2024-Q1-007 but Q1 budget is already closed. Please clarify before I can approve.",
                    workflowStatus: { status: "Awaiting Info — Step 2 of 2", queue: "Finance Director Review", assignedTo: "Rachel Thompson" },
                    fieldChanges: [
                      { field: "invoiceStatus", before: "Awaiting Approval — Step 2", after: "Awaiting Info" },
                      { field: "slaStatus", before: "Running", after: "Paused" },
                    ],
                  },
                  {
                    id: "evt-info-resolved", phase: "Approval Routing", phaseKey: "routing", eventType: "user-actions" as const, phaseColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
                    icon: CheckCircle, iconBg: "bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-300",
                    event: "Information Request Resolved", actor: "Priya Nair · AP Manager", timestamp: "2024-01-15 16:10:00", outcome: "pass",
                    detail: "Request resolved. SLA clock resumed.",
                    requestText: "Confirmed — this engagement should use IO-2024-Q2-003 (Q2 Software & Licences). Q1 budget was closed on Jan 1. We'll update the coding and resubmit for approval.",
                    note: "SLA paused for: 40 minutes",
                    workflowStatus: { status: "Awaiting Approval — Step 2 of 2", queue: "Finance Director Review", assignedTo: "Rachel Thompson" },
                    fieldChanges: [
                      { field: "invoiceStatus", before: "Awaiting Info", after: "Awaiting Approval — Step 2" },
                      { field: "slaStatus", before: "Paused", after: "Running" },
                      { field: "slaPausedFor", before: "—", after: "40 minutes" },
                    ],
                  },
                  {
                    id: "evt-17", phase: "Approval Routing", phaseKey: "routing", eventType: "user-actions" as const, phaseColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
                    icon: XCircle, iconBg: "bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-300",
                    event: "Document Rejected", actor: "Rachel Thompson · Finance Director (Step 2)", timestamp: "2024-01-15 16:45:12", outcome: "fail",
                    detail: "Invoice workflow rejected. Reason: \"Internal Order IO-2024-Q1-007 is not approved in the current budget cycle. Please re-raise with IO-2024-Q2-003.\"",
                    workflowStatus: { status: "Awaiting Approval — Step 2 of 2", queue: "Finance Director Review", assignedTo: "Rachel Thompson" },
                    fieldChanges: [
                      { field: "invoiceStatus", before: "Awaiting Approval", after: "Rejected" },
                      { field: "rejectedBy", before: "—", after: "Rachel Thompson" },
                      { field: "rejectedAt", before: "—", after: "2024-01-15 16:45:12" },
                      { field: "rejectionStep", before: "—", after: "Step 2 of 2" },
                    ],
                  },
                  {
                    id: "evt-18", phase: "Approval Routing", phaseKey: "routing", eventType: "user-actions" as const, phaseColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
                    icon: ArrowUpDown, iconBg: "bg-purple-100 text-purple-600 dark:bg-purple-900/40 dark:text-purple-300",
                    event: "Returned to AP for Correction", actor: "Rachel Thompson · Finance Director", timestamp: "2024-01-15 16:52:40", outcome: "warning",
                    detail: "Document returned to AP team. Approval chain reset. SLA clock restarted.",
                    fieldChanges: [
                      { field: "invoiceStatus", before: "Rejected", after: "Returned — Pending Correction" },
                      { field: "assignedTo", before: "Rachel Thompson", after: "AP Team" },
                      { field: "approvalStep", before: "Step 2 of 2", after: "—" },
                    ],
                  },
                  {
                    id: "evt-19", phase: "Coding & Allocation", phaseKey: "coding", eventType: "field-changes" as const, phaseColor: "bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300",
                    icon: Edit2, iconBg: "bg-violet-100 text-violet-600 dark:bg-violet-900/40 dark:text-violet-300",
                    event: "Field Values Modified", actor: "Priya Nair · AP Manager", timestamp: "2024-01-15 17:08:55", outcome: "info",
                    detail: "2 field(s) manually updated.",
                    justification: "Updated Internal Order to Q2 budget cycle as directed by Finance Director Rachel Thompson following rejection. Q2 IO confirmed by Budget Owner.",
                    fieldChanges: [
                      { field: "Internal Order", before: "IO-2024-Q1-007", after: "IO-2024-Q2-003" },
                      { field: "Budget Period", before: "Q1 2024", after: "Q2 2024" },
                    ],
                  },
                  {
                    id: "evt-20", phase: "Approval Routing", phaseKey: "routing", eventType: "user-actions" as const, phaseColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
                    icon: CheckCircle2, iconBg: "bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-300",
                    event: "Step 2 Approved", actor: "Rachel Thompson · Finance Director (Step 2)", timestamp: "2024-01-15 17:25:00", outcome: "pass",
                    detail: "Step 2 of 2 approved following Internal Order correction. All approval conditions satisfied.",
                    workflowStatus: { status: "Awaiting Approval — Step 2 of 2", queue: "Finance Director Review", assignedTo: "Rachel Thompson" },
                    fieldChanges: [
                      { field: "approvalStatus", before: "Pending — Step 2 of 2", after: "Approved — Step 2 of 2" },
                      { field: "approvedBy_2", before: "—", after: "Rachel Thompson" },
                      { field: "approvedAt_2", before: "—", after: "2024-01-15 17:25:00" },
                    ],
                  },
                  {
                    id: "evt-fully-approved", phase: "Approval Routing", phaseKey: "routing", eventType: "system" as const, phaseColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
                    icon: CheckCircle2, iconBg: "bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-300",
                    event: "Document Fully Approved", actor: "System", timestamp: "2024-01-15 17:25:01", outcome: "pass",
                    detail: "All 2 approval steps completed. Invoice cleared for ERP posting and payment processing.",
                    fieldChanges: [
                      { field: "invoiceStatus", before: "Awaiting Approval", after: "Approved" },
                      { field: "fullyApprovedAt", before: "—", after: "2024-01-15 17:25:01" },
                    ],
                  },
                  {
                    id: "evt-payment", phase: "Payment", phaseKey: "payment", eventType: "system" as const, phaseColor: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
                    icon: CreditCard, iconBg: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300",
                    event: "Payment Recorded", actor: "System · ERP Sync (SAP S/4HANA)", timestamp: "2024-01-17 10:30:00", outcome: "pass",
                    detail: "Payment confirmed via ERP sync. Document lifecycle complete. Note: Payment executed in SAP S/4HANA. Alevate records payment confirmation only.",
                    fieldChanges: [
                      { field: "invoiceStatus", before: "Approved", after: "Paid" },
                      { field: "paymentDate", before: "—", after: "2024-01-17" },
                      { field: "paymentRef", before: "—", after: "ACH-2024-0117-7734" },
                      { field: "paymentMethod", before: "—", after: "ACH" },
                      { field: "paidAmount", before: "—", after: "$2,450.00 USD" },
                    ],
                  },
                ];

                const ATTACHMENT_PHASE_COLOR_FAT = "bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300";
                const ATTACHMENT_ICON_BG_FAT = "bg-teal-100 text-teal-600 dark:bg-teal-900/40 dark:text-teal-300";

                const primaryFileName = `invoice_${invoice.invoiceNumber.toLowerCase().replace(/-/g, "_")}.pdf`;
                // Base fullAuditEvents are anchored to 2024-01-15; seeded attachment
                // events MUST use the same base date so they interleave chronologically
                // (Invoice Received 14:28:42 → attachments → Data Extracted 14:28:55 →
                // rules → Approval Route 14:29:55). Using invoice.invoiceDate here would
                // sort every attachment to the very top/bottom of the timeline.
                const invoiceBaseDate = "2024-01-15";
                const AP_ROLE_BY_NAME: Record<string, string> = {
                  "Emily Rodriguez": "AP Specialist", "Sarah Chen": "AP Specialist",
                  "David Kim": "AP Specialist", "Michael Torres": "AP Manager",
                  "Lisa Patel": "AP Manager", "James Wilson": "AP Manager",
                  "Mohan Sivakumar": "AP Manager", "Sarah Johnson": "AP Manager",
                  "AP Specialist": "User Group",
                };
                const assigneeRole = AP_ROLE_BY_NAME[invoice.currentAssignee] ?? "AP Specialist";
                const actorLine = `${invoice.currentAssignee} · ${assigneeRole}`;
                const ph = ATTACHMENT_PHASE_COLOR_FAT;
                const ib = ATTACHMENT_ICON_BG_FAT;
                const mkAtt = (
                  id: string, evtName: string, actor: string, time: string,
                  detail: string, et: FullAuditEvent["eventType"],
                  extra?: Partial<FullAuditEvent>,
                ): FullAuditEvent => ({
                  id, phase: "Attachments", phaseKey: "attachments",
                  phaseColor: ph, icon: Paperclip, iconBg: ib,
                  event: evtName, actor,
                  timestamp: `${invoiceBaseDate} ${time}`,
                  outcome: "info", detail, eventType: et, ...extra,
                });
                const invNum = invoice.invoiceNumber;
                const isCN = invNum.startsWith("CN-");
                const isDN = invNum.startsWith("DN-");
                const isSB = invNum.startsWith("SB-");
                const attHash = invNum.split("").reduce((s, c) => s + c.charCodeAt(0), 0);
                let seededAttachmentEvents: FullAuditEvent[];

                if (isCN || isDN) {
                  // Credit / Debit notes: minimal — primary from Capture, optionally one user supporting
                  seededAttachmentEvents = attHash % 2 === 0
                    ? [
                        mkAtt("att-s1", "Attachment Added", "Capture · System", "14:28:48",
                          `${primaryFileName} was added as Primary document from Capture.`, "system"),
                      ]
                    : [
                        mkAtt("att-s1", "Attachment Added", "Capture · System", "14:28:48",
                          `${primaryFileName} was added as Primary document from Capture.`, "system"),
                        mkAtt("att-s2", "Attachment Added", actorLine, "14:29:10",
                          "credit_memo_backup.pdf was added as Supporting document.", "user-actions"),
                      ];
                } else if (isSB) {
                  // Self-billing: primary from Capture + remittance advice from Capture
                  seededAttachmentEvents = [
                    mkAtt("att-s1", "Attachment Added", "Capture · System", "14:28:48",
                      `${primaryFileName} was added as Primary document from Capture.`, "system"),
                    mkAtt("att-s2", "Attachment Added", "Capture · System", "14:28:52",
                      "remittance_advice.pdf was added as Supporting document from Capture.", "system"),
                  ];
                } else {
                  // Regular invoices — 6 distinct patterns spread by hash
                  switch (attHash % 6) {
                    case 0:
                      // Standard: Primary(Capture) + Supporting(Capture) + Supporting(user-add)
                      seededAttachmentEvents = [
                        mkAtt("att-s1", "Attachment Added", "Capture · System", "14:28:48",
                          `${primaryFileName} was added as Primary document from Capture.`, "system"),
                        mkAtt("att-s2", "Attachment Added", "Capture · System", "14:28:50",
                          "packing_list.pdf was added as Supporting document from Capture.", "system"),
                        mkAtt("att-s3", "Attachment Added", actorLine, "14:29:05",
                          "delivery_receipt.pdf was added as Supporting document.", "user-actions"),
                      ];
                      break;
                    case 1:
                      // Primary Changed: initial primary replaced by user-uploaded corrected version
                      seededAttachmentEvents = [
                        mkAtt("att-s1", "Attachment Added", "Capture · System", "14:28:48",
                          `${primaryFileName} was added as Primary document from Capture.`, "system"),
                        mkAtt("att-s2", "Attachment Added", "Capture · System", "14:28:51",
                          "delivery_note.pdf was added as Supporting document from Capture.", "system"),
                        mkAtt("att-s3", "Attachment Added", actorLine, "14:29:10",
                          `corrected_${primaryFileName} was added as Supporting document.`, "user-actions"),
                        mkAtt("att-s4", "Primary Attachment Changed", actorLine, "14:29:20",
                          `Primary attachment changed from ${primaryFileName} to corrected_${primaryFileName}.`,
                          "user-actions", {
                            fieldChanges: [
                              { field: "Primary attachment", before: primaryFileName, after: `corrected_${primaryFileName}` },
                            ],
                          }),
                      ];
                      break;
                    case 2:
                      // Delete + Add: wrong Capture supporting deleted, correct one added by user
                      seededAttachmentEvents = [
                        mkAtt("att-s1", "Attachment Added", "Capture · System", "14:28:48",
                          `${primaryFileName} was added as Primary document from Capture.`, "system"),
                        mkAtt("att-s2", "Attachment Added", "Capture · System", "14:28:50",
                          "draft_supporting_doc.pdf was added as Supporting document from Capture.", "system"),
                        mkAtt("att-s3", "Attachment Deleted", actorLine, "14:29:08",
                          "draft_supporting_doc.pdf was deleted from the document attachments.", "user-actions"),
                        mkAtt("att-s4", "Attachment Added", actorLine, "14:29:15",
                          "final_delivery_note.pdf was added as Supporting document.", "user-actions"),
                      ];
                      break;
                    case 3:
                      // Capture-only multi: Primary + 2 Supporting, all from Capture
                      seededAttachmentEvents = [
                        mkAtt("att-s1", "Attachment Added", "Capture · System", "14:28:48",
                          `${primaryFileName} was added as Primary document from Capture.`, "system"),
                        mkAtt("att-s2", "Attachment Added", "Capture · System", "14:28:50",
                          "goods_receipt.pdf was added as Supporting document from Capture.", "system"),
                        mkAtt("att-s3", "Attachment Added", "Capture · System", "14:28:52",
                          "purchase_order_copy.pdf was added as Supporting document from Capture.", "system"),
                      ];
                      break;
                    case 4:
                      // Multi user actions: Capture primary + supporting, user adds one, deletes old, adds replacement
                      seededAttachmentEvents = [
                        mkAtt("att-s1", "Attachment Added", "Capture · System", "14:28:48",
                          `${primaryFileName} was added as Primary document from Capture.`, "system"),
                        mkAtt("att-s2", "Attachment Added", "Capture · System", "14:28:50",
                          "vendor_statement.pdf was added as Supporting document from Capture.", "system"),
                        mkAtt("att-s3", "Attachment Added", actorLine, "14:29:05",
                          "price_confirmation.pdf was added as Supporting document.", "user-actions"),
                        mkAtt("att-s4", "Attachment Deleted", actorLine, "14:29:30",
                          "vendor_statement.pdf was deleted from the document attachments.", "user-actions"),
                        mkAtt("att-s5", "Attachment Added", actorLine, "14:29:40",
                          "approved_vendor_statement.pdf was added as Supporting document.", "user-actions"),
                      ];
                      break;
                    default:
                      // Manual upload: AP Specialist uploads the primary at receipt time,
                      // then adds supporting documents during pre-approval review
                      seededAttachmentEvents = [
                        mkAtt("att-s1", "Attachment Added", actorLine, "14:28:46",
                          `${primaryFileName} was added as Primary document.`, "user-actions"),
                        mkAtt("att-s2", "Attachment Added", actorLine, "14:29:10",
                          "supporting_documentation.pdf was added as Supporting document.", "user-actions"),
                        mkAtt("att-s3", "Attachment Added", actorLine, "14:29:30",
                          "vendor_quote.pdf was added as Supporting document.", "user-actions"),
                      ];
                      break;
                  }
                }

                const businessRuleVendorReturnEvents: FullAuditEvent[] = invoice.invoiceNumber === "INV-2024-0871" ? [
                  {
                    id: "evt-br-return-vendor", phase: "Data Quality", phaseKey: "validation", eventType: "rule-evaluations" as const,
                    phaseColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
                    icon: XCircle, iconBg: "bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-300",
                    event: "Document returned to supplier by Business Rule", actor: "Business Rules Engine", timestamp: "2024-01-15 17:30:00", outcome: "fail" as const,
                    detail: "Rule \"Missing Supplier Tax ID Check\" triggered Reject & Return to Supplier. Rejection email was sent to active AR Clerk contact(s). Document status changed to Rejected > Returned to Supplier.",
                    note: "Email partially sent: sent to 1 of 2 AR Clerk contacts. Delivery to at least one active AR Clerk contact is treated as successfully sent.",
                    workflowStatus: { status: "Rejected > Returned to Supplier", queue: "Returned to Supplier", assignedTo: "—" },
                    fieldChanges: [
                      { field: "Rule", before: "—", after: "Missing Supplier Tax ID Check" },
                      { field: "Action", before: "—", after: "Reject & Return to Supplier" },
                      { field: "Recipient Type", before: "—", after: "Supplier AR Clerk" },
                      { field: "Email Status", before: "—", after: "Sent" },
                      { field: "Email Subject", before: "—", after: "Document INV-2024-0871 returned for correction" },
                      { field: "Triggered By", before: "—", after: "Business Rules" },
                      { field: "invoiceStatus", before: "In Review", after: "Rejected > Returned to Supplier" },
                    ],
                  },
                ] : [];

                const businessRuleBlockEvents: FullAuditEvent[] = invoice.invoiceNumber === "INV-2024-0917" ? [
                  {
                    id: "evt-br-block-fail", phase: "Data Quality", phaseKey: "validation", eventType: "rule-evaluations" as const,
                    phaseColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
                    icon: XCircle, iconBg: "bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-300",
                    event: "Business Rule validation failed", actor: "Business Rules Engine", timestamp: "2024-01-15 14:29:10", outcome: "fail" as const,
                    detail: "Data Quality rule \"Line Total Mismatch Check\" triggered Block Document Processing. Document status changed to On Hold with reason \"Supplier Investigation\" and assigned to Sarah Johnson.",
                    rules: [{ id: "DQ-005", name: "Line Total Mismatch Check", result: "fail" }],
                    workflowStatus: { status: "On Hold", queue: "Business Issues", assignedTo: "Sarah Johnson" },
                    fieldChanges: [
                      { field: "Rule", before: "—", after: "Line Total Mismatch Check" },
                      { field: "Rule Type", before: "—", after: "Data Quality" },
                      { field: "Action", before: "—", after: "Block Document Processing" },
                      { field: "Block Reason", before: "—", after: "Supplier Investigation" },
                      { field: "Assigned to", before: "—", after: "Sarah Johnson" },
                      { field: "Triggered By", before: "—", after: "Business Rules" },
                      { field: "invoiceStatus", before: "Processing", after: "On Hold" },
                    ],
                  },
                  {
                    id: "evt-br-block-hold", phase: "Data Quality", phaseKey: "validation", eventType: "exceptions" as const,
                    phaseColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
                    icon: Pause, iconBg: "bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300",
                    event: "Document placed on hold by Business Rule", actor: "Business Rules Engine", timestamp: "2024-01-15 14:29:12", outcome: "warning" as const,
                    detail: "The document was moved to On Hold. No further processing or payment will occur until the hold is resolved.",
                  },
                ] : [];

                const businessRuleFlagReviewEvents: FullAuditEvent[] = invoice.invoiceNumber === "INV-2024-0918" ? [
                  {
                    id: "evt-br-flag-fail", phase: "Data Quality", phaseKey: "validation", eventType: "rule-evaluations" as const,
                    phaseColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
                    icon: XCircle, iconBg: "bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-300",
                    event: "Data Quality validation failed", actor: "Business Rules Engine", timestamp: "2024-01-15 14:29:10", outcome: "fail" as const,
                    detail: "Data Quality rule \"Validate Project Code\" triggered Flag for Review (Project Code Is Empty). Document status changed to Needs Review with exception Missing Required Field and assigned to the AP Specialist group.",
                    rules: [{ id: "DQ-010", name: "Validate Project Code", result: "fail" }],
                    workflowStatus: { status: "Needs Review", queue: "Data Issues", assignedTo: "AP Specialist" },
                    fieldChanges: [
                      { field: "Rule", before: "—", after: "Validate Project Code" },
                      { field: "Rule Type", before: "—", after: "Data Quality" },
                      { field: "Action", before: "—", after: "Flag for Review" },
                      { field: "Exception", before: "—", after: "Missing Required Field" },
                      { field: "Condition", before: "—", after: "Project Code Is Empty" },
                      { field: "Assigned to", before: "—", after: "AP Specialist (User Group)" },
                      { field: "Triggered By", before: "—", after: "Business Rules" },
                      { field: "invoiceStatus", before: "Processing", after: "Needs Review" },
                    ],
                  },
                  {
                    id: "evt-br-flag-review", phase: "Data Quality", phaseKey: "validation", eventType: "exceptions" as const,
                    phaseColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
                    icon: Flag, iconBg: "bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300",
                    event: "Document flagged for review by Business Rule", actor: "Business Rules Engine", timestamp: "2024-01-15 14:29:12", outcome: "warning" as const,
                    detail: "The document was moved to Needs Review and routed to the Resolution Center for AP review.",
                  },
                ] : [];

                const businessRuleWarningNoteEvents: FullAuditEvent[] = invoice.invoiceNumber === "INV-2024-0919" ? [
                  {
                    id: "evt-br-warn-trigger", phase: "Data Quality", phaseKey: "validation", eventType: "rule-evaluations" as const,
                    phaseColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
                    icon: AlertTriangle, iconBg: "bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300",
                    event: "Data Quality warning triggered", actor: "Business Rules Engine", timestamp: "2024-01-15 14:29:12", outcome: "warning" as const,
                    detail: "Data Quality rule \"Validate Invoice Date Age\" triggered Add Warning Note. A warning note was added to the document and processing continued.",
                    rules: [{ id: "DQ-010", name: "Validate Invoice Date Age", result: "warning" }],
                    fieldChanges: [
                      { field: "Rule", before: "—", after: "Validate Invoice Date Age" },
                      { field: "Rule Type", before: "—", after: "Data Quality" },
                      { field: "Action", before: "—", after: "Add Warning Note" },
                      { field: "Warning Note Message", before: "—", after: "Invoice date is older than the configured threshold. Please review before posting." },
                      { field: "Triggered By", before: "—", after: "Business Rules" },
                      { field: "Status Impact", before: "—", after: "No status change" },
                    ],
                  },
                  {
                    id: "evt-br-warn-added", phase: "Data Quality", phaseKey: "validation", eventType: "field-changes" as const,
                    phaseColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
                    icon: MessageSquare, iconBg: "bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300",
                    event: "Warning note added by Business Rule", actor: "Business Rules Engine", timestamp: "2024-01-15 14:29:14", outcome: "warning" as const,
                    detail: "Warning note \"Document date is older than the configured threshold. Please review before posting.\" was added to the document and is visible to processors. Document status was not changed and processing continued.",
                    fieldChanges: [
                      { field: "Warning Note", before: "—", after: "Document date is older than the configured threshold. Please review before posting." },
                    ],
                  },
                ] : [];

                const allCommentsFlat: Comment[] = comments.flatMap(c => [c, ...(c.replies ?? [])]);
                const commentFullAuditEvents: FullAuditEvent[] = allCommentsFlat.map((c, i) => {
                  const label = c.isInternal ? "Internal Note Added" : "Supplier Message Added";
                  const excerpt = c.content.length > 120 ? c.content.slice(0, 120) + "…" : c.content;
                  return {
                    id: `comment-${c.id ?? i}`,
                    phase: "Comments",
                    phaseKey: "comments",
                    phaseColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
                    icon: MessageSquare,
                    iconBg: "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300",
                    event: label,
                    actor: c.user,
                    timestamp: c.timestamp,
                    outcome: "info" as const,
                    detail: excerpt,
                    eventType: "user-actions" as const,
                  };
                });

                const mergedFullAuditEvents: FullAuditEvent[] = [
                  ...(overrideAuditTrail
                    ? mockOverrideFullAuditEvents
                    : fullAuditEvents.filter(e => {
                        if (invoice.invoiceNumber === "INV-2024-0871" && e.id === "evt-payment") return false;
                        if (["INV-2024-0917", "INV-2024-0918"].includes(invoice.invoiceNumber) && !["evt-1", "evt-2"].includes(e.id)) return false;
                        if (invoice.invoiceNumber === "INV-2024-0919" && !["evt-1", "evt-2", "evt-3", "evt-4", "evt-5", "evt-9"].includes(e.id)) return false;
                        return true;
                      })
                  ),
                  ...seededAttachmentEvents,
                  ...businessRuleVendorReturnEvents,
                  ...businessRuleBlockEvents,
                  ...businessRuleFlagReviewEvents,
                  ...businessRuleWarningNoteEvents,
                  ...attachmentAuditEntries.map(e => ({ ...e, icon: Paperclip })),
                  ...commentFullAuditEvents,
                ].sort((a, b) => a.timestamp.localeCompare(b.timestamp));

                const phaseOptions = [
                  { value: "all", label: "All Phases" },
                  { value: "receipt", label: "Receipt" },
                  { value: "validation", label: "Validation" },
                  { value: "matching", label: "Matching" },
                  { value: "coding", label: "Coding & Allocation" },
                  { value: "variance", label: "Variance & Exceptions" },
                  { value: "auto-approval", label: "Auto-Approval" },
                  { value: "routing", label: "Approval Routing" },
                  { value: "attachments", label: "Attachments" },
                  { value: "comments", label: "Comments" },
                  { value: "payment", label: "Payment" },
                ];

                const filteredEvents = mergedFullAuditEvents.filter(e => {
                  const matchesPhase = auditPhaseFilter === "all" || e.phaseKey === auditPhaseFilter;
                  const matchesEventType = auditEventFilter === "all" || e.eventType === auditEventFilter;
                  const matchesSearch = !auditFilter ||
                    e.event.toLowerCase().includes(auditFilter.toLowerCase()) ||
                    e.actor.toLowerCase().includes(auditFilter.toLowerCase()) ||
                    e.detail.toLowerCase().includes(auditFilter.toLowerCase());
                  return matchesPhase && matchesEventType && matchesSearch;
                });

                const outcomeIcon = (o: FullAuditEvent["outcome"]) => {
                  if (o === "pass") return <CheckCircle className="h-3 w-3 text-green-600" />;
                  if (o === "fail") return <AlertCircle className="h-3 w-3 text-red-500" />;
                  if (o === "warning") return <AlertTriangle className="h-3 w-3 text-amber-500" />;
                  return null;
                };
                const outcomeBadgeClass = (o: FullAuditEvent["outcome"]) => {
                  if (o === "pass") return "border-green-500 text-green-600 bg-green-50 dark:bg-green-950/30";
                  if (o === "fail") return "border-red-500 text-red-600 bg-red-50 dark:bg-red-950/30";
                  if (o === "warning") return "border-amber-500 text-amber-600 bg-amber-50 dark:bg-amber-950/30";
                  return "border-muted text-muted-foreground";
                };
                const outcomeLabel = (o: FullAuditEvent["outcome"]) => {
                  if (o === "pass") return "PASS";
                  if (o === "fail") return "FAIL";
                  if (o === "warning") return "WARN";
                  return "INFO";
                };

                return (
                  <div className="space-y-3" data-testid="full-audit-view">
                    {/* Filter bar */}
                    <div className="flex items-center gap-2 flex-wrap" data-testid="audit-filter-bar">
                      <select
                        value={auditEventFilter}
                        onChange={e => setAuditEventFilter(e.target.value)}
                        data-testid="select-audit-event-type"
                        className="h-8 text-xs rounded-md border bg-background px-2 focus:outline-none focus:ring-1 focus:ring-ring"
                      >
                        {[
                          { value: "all", label: "All Events" },
                          { value: "field-changes", label: "Field Changes" },
                          { value: "rule-evaluations", label: "Rule Evaluations" },
                          { value: "user-actions", label: "User Actions" },
                          { value: "system", label: "System Events" },
                          { value: "exceptions", label: "Exceptions" },
                          { value: "lock", label: "Lock Events" },
                        ].map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                      <select
                        value={auditPhaseFilter}
                        onChange={e => setAuditPhaseFilter(e.target.value)}
                        data-testid="select-audit-phase"
                        className="h-8 text-xs rounded-md border bg-background px-2 focus:outline-none focus:ring-1 focus:ring-ring"
                      >
                        {phaseOptions.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                      </select>
                      <div className="relative flex-1 min-w-[140px]">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                        <input
                          type="text"
                          placeholder="Search events…"
                          value={auditFilter}
                          onChange={e => setAuditFilter(e.target.value)}
                          data-testid="input-audit-search"
                          className="w-full pl-8 pr-3 h-8 text-xs rounded-md border bg-background focus:outline-none focus:ring-1 focus:ring-ring"
                        />
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">{filteredEvents.length} of {mergedFullAuditEvents.length}</span>
                    </div>

                    {/* Event list */}
                    {filteredEvents.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-6">No events match the current filters.</p>
                    ) : (
                      <div className="space-y-0">
                        {filteredEvents.map((evt, idx) => (
                          <div key={evt.id} data-testid={`audit-event-${evt.id}`}>
                            <div className="flex gap-3 py-3">
                              {/* Timeline line + icon */}
                              <div className="flex flex-col items-center flex-shrink-0">
                                <div className={`rounded-full p-1.5 ${evt.iconBg}`}>
                                  <evt.icon className="h-3.5 w-3.5" />
                                </div>
                                {idx < filteredEvents.length - 1 && (
                                  <div className="w-0.5 flex-1 bg-border mt-1 min-h-[24px]" />
                                )}
                              </div>

                              {/* Content */}
                              <div className="flex-1 min-w-0 pb-1">
                                {/* Header row */}
                                <div className="flex items-start justify-between gap-2 flex-wrap">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <p className="text-sm font-medium">{evt.event}</p>
                                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${evt.phaseColor}`}>{evt.phase}</span>
                                    {evt.outcome !== "info" && evt.outcome !== "pending" && (
                                      <Badge variant="outline" className={`text-[10px] h-5 gap-0.5 ${outcomeBadgeClass(evt.outcome)}`}>
                                        {outcomeIcon(evt.outcome)}
                                        {outcomeLabel(evt.outcome)}
                                      </Badge>
                                    )}
                                  </div>
                                  <p className="text-xs text-muted-foreground whitespace-nowrap">{evt.timestamp}</p>
                                </div>

                                {/* Actor */}
                                <p className="text-xs text-muted-foreground mt-0.5">{evt.actor}</p>

                                {/* Detail */}
                                <p className="text-xs text-muted-foreground/80 mt-1">{evt.detail}</p>

                                {/* Rules applied */}
                                {evt.rules && evt.rules.length > 0 && (
                                  <div className="mt-2 space-y-1">
                                    <p className="text-[10px] font-semibold text-[#6B7280] uppercase tracking-[0.05em]">RULES EVALUATED</p>
                                    {evt.rules.map((r, ri) => (
                                      <div key={ri} className="flex items-center justify-between px-2 py-1 rounded bg-muted/40 border text-xs">
                                        <div className="flex items-center gap-2">
                                          <span className="font-mono text-[10px] text-muted-foreground">{r.id}</span>
                                          <span>{r.name}</span>
                                        </div>
                                        <Badge variant="outline" className={`text-[10px] h-5 gap-0.5 ${
                                          r.result === "pass" ? "border-green-500 text-green-600 bg-green-50 dark:bg-green-950/30" :
                                          r.result === "fail" ? "border-red-500 text-red-600 bg-red-50 dark:bg-red-950/30" :
                                          "border-amber-500 text-amber-600 bg-amber-50 dark:bg-amber-950/30"
                                        }`}>
                                          {r.result === "pass" ? <CheckCircle className="h-2.5 w-2.5" /> : r.result === "fail" ? <AlertCircle className="h-2.5 w-2.5" /> : <AlertTriangle className="h-2.5 w-2.5" />}
                                          {r.result.toUpperCase()}
                                        </Badge>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {/* Request text / Question */}
                                {evt.requestText && (
                                  <div className="mt-2 px-2.5 py-1.5 rounded-md bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
                                    <p className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wide mb-0.5">{evt.event === "Information Request Resolved" ? "Response" : "Request"}</p>
                                    <p className="text-xs text-blue-800 dark:text-blue-300 italic">&ldquo;{evt.requestText}&rdquo;</p>
                                    {evt.note && <p className="text-[10px] text-blue-600/70 dark:text-blue-400/70 mt-0.5">{evt.note}</p>}
                                  </div>
                                )}

                                {/* Justification */}
                                {evt.justification && (
                                  <div className="mt-2 px-2.5 py-1.5 rounded-md bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800">
                                    <p className="text-[10px] font-semibold text-violet-600 dark:text-violet-400 uppercase tracking-wide mb-0.5">Justification</p>
                                    <p className="text-xs text-violet-800 dark:text-violet-300 italic">&ldquo;{evt.justification}&rdquo;</p>
                                  </div>
                                )}

                                {/* Field changes table */}
                                {evt.fieldChanges && evt.fieldChanges.length > 0 && (
                                  <div className="mt-2">
                                    <p className="text-[10px] font-semibold text-[#6B7280] uppercase tracking-[0.05em] mb-1">FIELD CHANGES</p>
                                    <div className="border rounded-md overflow-hidden">
                                      <table className="w-full text-xs">
                                        <thead>
                                          <tr className="bg-muted/50 border-b">
                                            <th className="text-left px-2 py-1 font-medium text-muted-foreground">Field</th>
                                            <th className="text-left px-2 py-1 font-medium text-muted-foreground">Before</th>
                                            <th className="text-left px-2 py-1 font-medium text-muted-foreground">After</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {evt.fieldChanges.map((fc, fi) => (
                                            <tr key={fi} className={fi < evt.fieldChanges!.length - 1 ? "border-b" : ""}>
                                              <td className="px-2 py-1 font-mono text-[11px] text-muted-foreground">{fc.field}</td>
                                              <td className="px-2 py-1 font-mono text-[11px] text-muted-foreground">{fc.before}</td>
                                              <td className="px-2 py-1 font-mono text-[11px] font-medium">{fc.after}</td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    </div>
                                  </div>
                                )}

                                {/* Comparison table */}
                                {evt.comparison && evt.comparison.length > 0 && (
                                  <div className="mt-2">
                                    <p className="text-[10px] font-semibold text-[#6B7280] uppercase tracking-[0.05em] mb-1">COMPARISON</p>
                                    <div className="border rounded-md overflow-hidden">
                                      <table className="w-full text-xs">
                                        <thead>
                                          <tr className="bg-muted/50 border-b">
                                            <th className="text-left px-2 py-1 font-medium text-muted-foreground">Field</th>
                                            <th className="text-left px-2 py-1 font-medium text-muted-foreground">Invoice Value</th>
                                            <th className="text-left px-2 py-1 font-medium text-muted-foreground">PO Value</th>
                                            <th className="text-left px-2 py-1 font-medium text-muted-foreground">Variance</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {evt.comparison.map((row, ci) => (
                                            <tr key={ci} className={ci < evt.comparison!.length - 1 ? "border-b" : ""}>
                                              <td className="px-2 py-1 font-mono text-[11px] text-muted-foreground">{row.field}</td>
                                              <td className="px-2 py-1 font-mono text-[11px]">{row.invoiceValue}</td>
                                              <td className="px-2 py-1 font-mono text-[11px] text-muted-foreground">{row.poValue}</td>
                                              <td className={`px-2 py-1 font-mono text-[11px] font-semibold ${row.exceedsTolerance ? "text-red-600 dark:text-red-400" : "text-green-600 dark:text-green-400"}`}>
                                                {row.variance}
                                                {row.exceedsTolerance && <span className="ml-1.5 text-[9px] bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 px-1 py-0.5 rounded">EXCEEDS TOLERANCE</span>}
                                              </td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    </div>
                                  </div>
                                )}

                                {/* Exception details */}
                                {evt.exceptionDetails && (
                                  <div className="mt-2">
                                    <p className="text-[10px] font-semibold text-[#6B7280] uppercase tracking-[0.05em] mb-1">EXCEPTION DETAILS</p>
                                    <div className="border rounded-md overflow-hidden">
                                      <table className="w-full text-xs">
                                        <tbody>
                                          {([
                                            ["Exception ID", evt.exceptionDetails.id],
                                            ["Type", evt.exceptionDetails.type],
                                            ["Rule", evt.exceptionDetails.rule],
                                            ["Tolerance Threshold", evt.exceptionDetails.threshold],
                                            ["Actual Variance", evt.exceptionDetails.actualVariance],
                                            ["Routed To", evt.exceptionDetails.routedTo],
                                            ["SLA", evt.exceptionDetails.sla],
                                          ] as [string, string][]).map(([label, value], ri) => (
                                            <tr key={ri} className={ri < 6 ? "border-b" : ""}>
                                              <td className="px-2 py-1.5 text-[11px] font-medium text-muted-foreground w-[40%]">{label}</td>
                                              <td className={`px-2 py-1.5 text-[11px] font-mono ${label === "Actual Variance" ? "text-red-600 dark:text-red-400 font-semibold" : ""}`}>{value}</td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    </div>
                                  </div>
                                )}

                                {/* Line items extracted */}
                                {evt.lineItems && evt.lineItems.length > 0 && (
                                  <div className="mt-2">
                                    <p className="text-[10px] font-semibold text-[#6B7280] uppercase tracking-[0.05em] mb-1">LINE ITEMS EXTRACTED</p>
                                    <div className="border rounded-md overflow-hidden">
                                      <table className="w-full text-xs">
                                        <thead>
                                          <tr className="bg-muted/50 border-b">
                                            <th className="text-left px-2 py-1 font-medium text-muted-foreground">Line</th>
                                            <th className="text-left px-2 py-1 font-medium text-muted-foreground">Description</th>
                                            <th className="text-right px-2 py-1 font-medium text-muted-foreground">Qty</th>
                                            <th className="text-right px-2 py-1 font-medium text-muted-foreground">Unit Price</th>
                                            <th className="text-right px-2 py-1 font-medium text-muted-foreground">Net Value</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {evt.lineItems.map((li, li_i) => (
                                            <tr key={li_i} className={li_i < evt.lineItems!.length - 1 ? "border-b" : ""}>
                                              <td className="px-2 py-1 font-mono text-[11px] text-muted-foreground">{li.line}</td>
                                              <td className="px-2 py-1 text-[11px]">{li.description}</td>
                                              <td className="px-2 py-1 font-mono text-[11px] text-right">{li.qty}</td>
                                              <td className="px-2 py-1 font-mono text-[11px] text-right">{li.unitPrice}</td>
                                              <td className="px-2 py-1 font-mono text-[11px] font-medium text-right">{li.netValue}</td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    </div>
                                  </div>
                                )}

                                {/* Workflow status at this point */}
                                {evt.workflowStatus && (
                                  <div className="mt-2 px-2.5 py-1.5 rounded-md bg-muted/40 border text-xs space-y-0.5">
                                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-1">Status at this point</p>
                                    <div className="flex gap-2"><span className="text-muted-foreground w-20 flex-shrink-0">Status:</span><span className="font-medium">{evt.workflowStatus.status}</span></div>
                                    <div className="flex gap-2"><span className="text-muted-foreground w-20 flex-shrink-0">Queue:</span><span>{evt.workflowStatus.queue}</span></div>
                                    <div className="flex gap-2"><span className="text-muted-foreground w-20 flex-shrink-0">Assigned to:</span><span>{evt.workflowStatus.assignedTo}</span></div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}
            </CardContent>
          </Card>
          )}

    </div>
  );
}

function QuickActionsPanel({
  commentsCount, newCommentsCount, attachmentsCount, auditEventsCount, approvalStep, approvalTotal, onNavigateToTab
}: {
  commentsCount: number; newCommentsCount: number; attachmentsCount: number; auditEventsCount: number;
  approvalStep: number; approvalTotal: number; onNavigateToTab: (tab: string) => void;
}) {
  const items = [
    { icon: MessageSquare, label: `${commentsCount} comments`, badge: newCommentsCount > 0 ? `${newCommentsCount} new` : null, badgeColor: "bg-primary text-white", tab: "comments" },
    { icon: Paperclip, label: `${attachmentsCount} attachments`, badge: null, badgeColor: "", tab: "attachments" },
    { icon: History, label: `${auditEventsCount} audit events`, badge: null, badgeColor: "", tab: "audit" },
    { icon: Workflow, label: `Approval: Step ${approvalStep}/${approvalTotal}`, badge: "In Progress", badgeColor: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300", tab: "approvals" },
  ];

  return (
    <div className="border-t p-3 space-y-1" data-testid="sidebar-quick-actions">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
        Quick Actions
      </p>
      {items.map(item => (
        <button
          key={item.tab}
          onClick={() => onNavigateToTab(item.tab)}
          className="w-full flex items-center justify-between px-2 py-1.5 rounded-md hover-elevate transition-colors group"
          data-testid={`quick-action-${item.tab}`}
        >
          <div className="flex items-center gap-2">
            <item.icon className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs">{item.label}</span>
          </div>
          {item.badge && (
            <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${item.badgeColor}`}>
              {item.badge}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

function FloatingAIButton({ onClick, processingMode }: { onClick: () => void; processingMode: string }) {
  const isRulesOnly = processingMode === "rules-only";
  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-full shadow-lg border bg-background hover-elevate transition-all"
      data-testid="button-floating-ai"
    >
      {isRulesOnly ? (
        <CheckSquare className="h-4 w-4 text-slate-600" />
      ) : (
        <Sparkles className="h-4 w-4 text-violet-600" />
      )}
      <span className="text-sm font-medium">
        {isRulesOnly ? "Rules" : "AI Analysis"}
      </span>
      {!isRulesOnly && (
        <span className="text-xs px-1.5 py-0.5 rounded-full bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300">
          94%
        </span>
      )}
    </button>
  );
}

function AISlideOverDrawer({ onClose, processingMode, documentNumber, onExceptionClick, onViewReasoning, onNavigateToTab, comments, attachments, auditTrail, approvalChain }: {
  onClose: () => void; processingMode: string; onViewReasoning: () => void;
  documentNumber: string;
  onExceptionClick?: (ex: DocumentExceptionItem) => void;
  onNavigateToTab: (tab: string) => void;
  comments: Comment[]; attachments: Attachment[]; auditTrail: AuditEvent[]; approvalChain: ApprovalChain;
}) {
  const isRulesOnly = processingMode === "rules-only";
  return (
    <>
      <div className="fixed inset-0 bg-black/20 z-40" onClick={onClose} data-testid="drawer-backdrop" />
      <div className="fixed right-0 top-0 h-full w-[360px] bg-background border-l shadow-xl z-50 flex flex-col" data-testid="drawer-ai-analysis">
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            {isRulesOnly ? (
              <CheckSquare className="h-5 w-5 text-slate-600" />
            ) : (
              <Sparkles className="h-5 w-5 text-violet-600" />
            )}
            <span className="font-medium">{isRulesOnly ? "Rules Applied" : "AI Analysis"}</span>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} data-testid="button-close-drawer">
            <XCircle className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto">
          <DocumentSidebarSections
            documentNumber={documentNumber}
            processingMode={processingMode}
            onViewReasoning={onViewReasoning}
            onExceptionClick={onExceptionClick}
          />
          <QuickActionsPanel
            commentsCount={comments.length}
            newCommentsCount={comments.filter(c => c.isInternal).length}
            attachmentsCount={attachments.length}
            auditEventsCount={auditTrail.length}
            approvalStep={approvalChain.currentStep}
            approvalTotal={approvalChain.totalSteps}
            onNavigateToTab={onNavigateToTab}
          />
        </div>
      </div>
    </>
  );
}

function ApprovalChainCard({ approvalChain, showAddApproverDialog, setShowAddApproverDialog, selectedInsertPosition, setSelectedInsertPosition, onHoverSplitGroup, onFilterLines }: {
  approvalChain: ApprovalChain; showAddApproverDialog: boolean; setShowAddApproverDialog: (v: boolean) => void; selectedInsertPosition: number; setSelectedInsertPosition: (v: number) => void; onHoverSplitGroup?: (lineIds: string[] | null) => void; onFilterLines?: (lineIds: number[]) => void;
}) {
  const [showBypassDialog, setShowBypassDialog] = useState(false);
  const [bypassReason, setBypassReason] = useState("");
  const [skipTarget, setSkipTarget] = useState<Approver | null>(null);
  const [skipReason, setSkipReason] = useState("");

  // Requirement 5: Status clarity - "Queued" vs "Pending"
  const getStatusBadge = (status: Approver["status"], isQueued: boolean = false) => {
    switch (status) { 
      case "approved": return <Badge className="bg-green-600">Approved</Badge>; 
      case "rejected": return <Badge variant="destructive">Rejected</Badge>; 
      case "skipped": return <Badge variant="secondary">Skipped</Badge>; 
      case "delegated": return <Badge className="bg-blue-600">Delegated</Badge>; 
      default: return isQueued ? <Badge variant="outline" className="text-muted-foreground">Queued</Badge> : <Badge variant="outline">Pending</Badge>; 
    }
  };

  // Requirement 4: Interactive Line Pills - render clickable line pills
  const renderLinePills = (lineIds: string[]) => {
    const numericIds = lineIds.map(id => parseInt(id.replace('#', ''), 10)).filter(n => !isNaN(n));
    return (
      <div className="mt-2 text-xs flex items-center gap-1 flex-wrap">
        <span className="text-muted-foreground">Lines:</span>
        {lineIds.map((lineId, idx) => (
          <button
            key={lineId}
            className="px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800/50 font-mono text-xs cursor-pointer transition-colors"
            onClick={() => onFilterLines?.(numericIds)}
            data-testid={`pill-line-${lineId}`}
          >
            #{lineId}
          </button>
        ))}
      </div>
    );
  };

  const getSplitGroupLabel = (approver: Approver) => {
    if (!approver.splitGroupBy || !approver.splitGroupValue) return null;
    const amount = approver.splitGroupAmount ? ` ($${approver.splitGroupAmount.toLocaleString()})` : "";
    switch (approver.splitGroupBy) {
      case "cost_center": return `Cost Center: ${approver.splitGroupValue}${amount}`;
      case "project": return `Project: ${approver.splitGroupValue}${amount}`;
      case "gl_account": return `GL: ${approver.splitGroupValue}${amount}`;
      case "department": return `Department: ${approver.splitGroupValue}${amount}`;
      default: return null;
    }
  };

  const groupedApprovers = approvalChain.approvers.reduce((acc, apr) => { const key = `${apr.approvalLevel}-${apr.stepOrder}`; if (!acc[key]) acc[key] = []; acc[key].push(apr); return acc; }, {} as Record<string, Approver[]>);
  const steps = Object.entries(groupedApprovers).sort((a, b) => parseInt(a[0]) - parseInt(b[0]));

  return (
    <Card data-testid="card-approval-chain" id="section-approvals" style={{ scrollMarginTop: "140px" }}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3"><CardTitle className="text-base font-medium">Approval Chain</CardTitle><Badge variant={approvalChain.status === "completed" ? "default" : approvalChain.status === "rejected" ? "destructive" : approvalChain.status === "on_hold" ? "secondary" : "outline"}>{approvalChain.status === "in_progress" ? "In Progress" : approvalChain.status === "completed" ? "Completed" : approvalChain.status === "rejected" ? "Rejected" : "On Hold"}</Badge>{approvalChain.restartCount > 0 && <Badge variant="outline" className="text-amber-600"><RefreshCw className="h-3 w-3 mr-1" />Restarted {approvalChain.restartCount}x</Badge>}</div>
          <DropdownMenu><DropdownMenuTrigger asChild><Button variant="outline" size="sm" data-testid="button-approval-actions"><MoreHorizontal className="h-4 w-4 mr-1" />Actions</Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem data-testid="menu-add-approver" onClick={() => setShowAddApproverDialog(true)}><UserPlus className="h-4 w-4 mr-2" />Add Approver</DropdownMenuItem><DropdownMenuItem data-testid="menu-restart-chain"><RotateCcw className="h-4 w-4 mr-2" />Restart Approval Chain</DropdownMenuItem><DropdownMenuItem data-testid="menu-bypass-pending" onClick={() => setShowBypassDialog(true)}><FastForward className="h-4 w-4 mr-2" />Bypass Remaining Approvals</DropdownMenuItem><DropdownMenuSeparator /><DropdownMenuItem data-testid="menu-put-on-hold"><Pause className="h-4 w-4 mr-2" />Put On Hold</DropdownMenuItem><DropdownMenuItem data-testid="menu-resume"><Play className="h-4 w-4 mr-2" />Resume</DropdownMenuItem><DropdownMenuSeparator /><DropdownMenuItem className="text-destructive" data-testid="menu-cancel-approval"><Ban className="h-4 w-4 mr-2" />Cancel Approval</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
        </div>
        <p className="text-sm text-muted-foreground mt-1">Level {approvalChain.currentStep} of {approvalChain.totalSteps} • Started {approvalChain.startedAt}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-0">
          {steps.map(([key, approvers], stepIdx) => {
            const isSplit = approvers.some(a => a.approvalType === "split");
            const isParallel = approvers.length > 1 && !isSplit;
            const stepNumber = stepIdx + 1;
            const isCurrentStep = stepNumber === approvalChain.currentStep;
            const isPostSplit = approvers.some(a => a.isPostSplit);
            const prevStepWasSplit = stepIdx > 0 && steps[stepIdx - 1][1].some(a => a.approvalType === "split");
            // Requirement 5: Determine if step is queued (pending but previous step not complete)
            const prevStepApproved = stepIdx === 0 || steps[stepIdx - 1][1].every(a => a.status === 'approved' || a.status === 'skipped');
            const isQueued = !isCurrentStep && !prevStepApproved;

            return (
              <div key={key} className="relative">
                {/* Synchronization Gate before post-split step */}
                {isPostSplit && prevStepWasSplit && (
                  <div className="flex items-center justify-center py-3 my-2">
                    <div className="flex-1 border-t border-dashed border-muted-foreground/40" />
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="mx-3 flex items-center gap-2 px-3 py-1.5 bg-muted/50 rounded-full border border-dashed">
                          <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground font-medium">Sync Gate</span>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="text-xs">Waiting for all line approvals to complete</p>
                      </TooltipContent>
                    </Tooltip>
                    <div className="flex-1 border-t border-dashed border-muted-foreground/40" />
                  </div>
                )}

                {/* Step Header */}
                <div className="flex items-center gap-2 mb-2 mt-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${isCurrentStep ? 'bg-primary text-primary-foreground' : approvers.every(a => a.status === 'approved') ? 'bg-green-600 text-white' : 'bg-muted text-muted-foreground'}`}>{stepNumber}</div>
                  <span className="text-sm font-medium">Level {approvers[0].approvalLevel}</span>
                  {isSplit && <Badge variant="outline" className="text-xs border-[#556b82] text-[#556b82]"><GitBranch className="h-3 w-3 mr-1" />Split</Badge>}
                  {isParallel && <Badge variant="outline" className="text-xs"><GitBranch className="h-3 w-3 mr-1" />Parallel</Badge>}
                  {approvers.some(a => a.isLineLevel) && <Badge variant="secondary" className="text-xs">Line-Level</Badge>}
                  {/* Requirement 6: Hide Insert button on split steps */}
                  {!isSplit && (
                    <Button variant="ghost" size="sm" className="h-6 text-xs ml-auto" onClick={() => { setSelectedInsertPosition(stepNumber); setShowAddApproverDialog(true); }} data-testid={`button-insert-before-${stepNumber}`}><Plus className="h-3 w-3 mr-1" />Insert</Button>
                  )}
                </div>

                {/* Requirement 7: Y-shaped fork connector before split */}
                {isSplit && (
                  <div className="relative ml-3 mb-2">
                    <svg className="w-full h-6" viewBox="0 0 100 24" preserveAspectRatio="xMidYMid meet">
                      <path 
                        d="M50 0 L50 8 L10 20 M50 8 L90 20" 
                        fill="none" 
                        stroke="#556b82" 
                        strokeWidth="2" 
                        strokeLinecap="round"
                      />
                      <circle cx="10" cy="20" r="3" fill="#556b82" />
                      <circle cx="90" cy="20" r="3" fill="#556b82" />
                    </svg>
                  </div>
                )}

                {/* Split Visualization with Tree Structure */}
                {isSplit ? (
                  <div className="relative ml-3">
                    {/* Vertical line from parent */}
                    <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-[#556b82]/40 dark:bg-[#556b82]/60" />
                    
                    <div className="space-y-2 pl-6">
                      {approvers.map((approver, aprIdx) => (
                        <div 
                          key={approver.id} 
                          className="relative"
                          onMouseEnter={() => onHoverSplitGroup?.(approver.lineIds || null)}
                          onMouseLeave={() => onHoverSplitGroup?.(null)}
                        >
                          {/* Horizontal branch line */}
                          <div className="absolute -left-6 top-1/2 w-6 h-0.5 bg-[#556b82]/40 dark:bg-[#556b82]/60" />
                          {/* Branch node */}
                          <div className="absolute -left-6 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#556b82]" />
                          
                          <div className={`p-3 rounded-md border ${isCurrentStep && approver.status === 'pending' ? 'border-primary bg-primary/5' : ''} ${approver.isOverdue ? 'border-destructive bg-destructive/5' : 'border-[#556b82]/30 dark:border-[#556b82]/40 bg-[#556b82]/5 dark:bg-[#556b82]/10'}`} data-testid={`approver-${approver.id}`}>
                            {/* Split Group Context Label */}
                            {getSplitGroupLabel(approver) && (
                              <div className="mb-2 pb-2 border-b border-[#556b82]/20 dark:border-[#556b82]/30">
                                <span className="text-xs font-medium text-[#556b82] dark:text-[#8ba3bf]">{getSplitGroupLabel(approver)}</span>
                              </div>
                            )}
                            <div className="flex items-start justify-between">
                              <div className="flex items-center gap-2">
                                <Avatar className="h-8 w-8 border-2 border-[#556b82]/40 dark:border-[#556b82]/50"><AvatarFallback className="text-xs bg-[#556b82]/15 text-[#556b82] dark:bg-[#556b82]/20 dark:text-[#8ba3bf]">{approver.initials}</AvatarFallback></Avatar>
                                <div>
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-sm font-medium">{approver.name}</span>
                                    {getStatusBadge(approver.status, isQueued && approver.status === 'pending')}
                                  </div>
                                  <p className="text-xs text-muted-foreground">{approver.role}</p>
                                </div>
                              </div>
                              <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-6 w-6"><MoreHorizontal className="h-3 w-3" /></Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem>Send Reminder</DropdownMenuItem><DropdownMenuItem>Delegate</DropdownMenuItem><DropdownMenuItem>Reassign</DropdownMenuItem>{approver.canBypass && <DropdownMenuItem>Bypass</DropdownMenuItem>}{approver.status === 'pending' && <><DropdownMenuSeparator /><DropdownMenuItem data-testid={`menu-skip-${approver.id}`} onClick={() => setSkipTarget(approver)}><SkipForward className="h-4 w-4 mr-2" />Skip selected approval</DropdownMenuItem></>}<DropdownMenuSeparator /><DropdownMenuItem className="text-destructive">Remove</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
                            </div>
                            <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                              <span className="flex items-center gap-1"><Clock className="h-3 w-3" />SLA: {approver.slaHours}h</span>
                              {approver.isOverdue && <span className="text-destructive flex items-center gap-1"><AlertCircle className="h-3 w-3" />Overdue</span>}
                              {!approver.isMandatory && <span className="text-amber-600">Optional</span>}
                            </div>
                            {/* Requirement 4: Interactive line pills */}
                            {approver.isLineLevel && approver.lineIds && renderLinePills(approver.lineIds)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  /* Regular Sequential/Parallel Layout */
                  <div className={`${isParallel ? 'grid grid-cols-2 gap-2' : ''}`}>
                    {approvers.map((approver) => (
                      <div key={approver.id} className={`p-3 rounded-md border ${isCurrentStep && approver.status === 'pending' ? 'border-primary bg-primary/5' : ''} ${approver.isOverdue ? 'border-destructive bg-destructive/5' : ''}`} data-testid={`approver-${approver.id}`}>
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2">
                            <Avatar className="h-8 w-8"><AvatarFallback className="text-xs">{approver.initials}</AvatarFallback></Avatar>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-medium">{approver.name}</span>
                                {getStatusBadge(approver.status, isQueued && approver.status === 'pending')}
                                {/* Trigger Badge for post-split steps */}
                                {approver.triggerCondition && (
                                  <Badge variant="outline" className="text-xs bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-950/30 dark:border-amber-700 dark:text-amber-400">
                                    <Zap className="h-3 w-3 mr-1" />
                                    Trigger: {approver.triggerCondition}
                                  </Badge>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground">{approver.role}</p>
                            </div>
                          </div>
                          <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-6 w-6"><MoreHorizontal className="h-3 w-3" /></Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem>Send Reminder</DropdownMenuItem><DropdownMenuItem>Delegate</DropdownMenuItem><DropdownMenuItem>Reassign</DropdownMenuItem>{approver.canBypass && <DropdownMenuItem>Bypass</DropdownMenuItem>}{approver.status === 'pending' && <><DropdownMenuSeparator /><DropdownMenuItem data-testid={`menu-skip-${approver.id}`} onClick={() => setSkipTarget(approver)}><SkipForward className="h-4 w-4 mr-2" />Skip selected approval</DropdownMenuItem></>}<DropdownMenuSeparator /><DropdownMenuItem className="text-destructive">Remove</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
                        </div>
                        <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                          <span className="flex items-center gap-1"><Clock className="h-3 w-3" />SLA: {approver.slaHours}h</span>
                          {approver.isOverdue && <span className="text-destructive flex items-center gap-1"><AlertCircle className="h-3 w-3" />Overdue</span>}
                          {!approver.isMandatory && <span className="text-amber-600">Optional</span>}
                        </div>
                        {/* Requirement 4: Interactive line pills */}
                        {approver.isLineLevel && approver.lineIds && renderLinePills(approver.lineIds)}
                        {approver.actionDate && <div className="mt-2 text-xs text-muted-foreground">{approver.status === 'approved' ? 'Approved' : 'Actioned'} on {approver.actionDate}{approver.comments && <p className="italic mt-1">"{approver.comments}"</p>}</div>}
                        {approver.delegatedTo && <div className="mt-2 text-xs text-blue-600">Delegated to: {approver.delegatedTo}</div>}
                      </div>
                    ))}
                  </div>
                )}

                {/* Connecting line to next step */}
                {stepIdx < steps.length - 1 && !isSplit && (
                  <div className="flex justify-center py-2">
                    <div className="w-0.5 h-4 bg-border" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <Separator />
        <div className="flex items-center justify-between text-sm flex-wrap gap-2">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-green-600" /><span className="text-muted-foreground">Approved</span></div>
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-primary" /><span className="text-muted-foreground">Current</span></div>
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-muted" /><span className="text-muted-foreground">Pending</span></div>
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-muted border border-dashed" /><span className="text-muted-foreground">Queued</span></div>
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-[#556b82]" /><span className="text-muted-foreground">Split</span></div>
          </div>
        </div>
      </CardContent>
      <Dialog open={showAddApproverDialog} onOpenChange={setShowAddApproverDialog}>
        <DialogContent><DialogHeader><DialogTitle>Add Approver</DialogTitle><DialogDescription>Add a new approver to the approval chain.</DialogDescription></DialogHeader>
          <div className="space-y-4 py-4"><div className="space-y-2"><Label>Select User</Label><Select><SelectTrigger><SelectValue placeholder="Select a user..." /></SelectTrigger><SelectContent><SelectItem value="user1">Emily Davis - Controller</SelectItem><SelectItem value="user2">James Wilson - CFO</SelectItem><SelectItem value="user3">Sarah Miller - VP Finance</SelectItem></SelectContent></Select></div><div className="space-y-2"><Label>Insert Position</Label><Select value={String(selectedInsertPosition)} onValueChange={(v) => setSelectedInsertPosition(parseInt(v))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="0">At the beginning</SelectItem>{steps.map((_, idx) => (<SelectItem key={idx} value={String(idx + 1)}>After Level {idx + 1}</SelectItem>))}<SelectItem value={String(steps.length + 1)}>At the end</SelectItem></SelectContent></Select></div><div className="space-y-2"><Label>Approval Type</Label><Select defaultValue="sequential"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="sequential">Sequential</SelectItem><SelectItem value="parallel">Parallel</SelectItem></SelectContent></Select></div><div className="flex items-center gap-2"><Switch id="line-level" /><Label htmlFor="line-level">Line-level approval only</Label></div><div className="flex items-center gap-2"><Switch id="mandatory" defaultChecked /><Label htmlFor="mandatory">Mandatory approval</Label></div><div className="space-y-2"><Label>SLA (hours)</Label><Input type="number" defaultValue="24" /></div></div>
          <DialogFooter><Button variant="outline" onClick={() => setShowAddApproverDialog(false)}>Cancel</Button><Button onClick={() => setShowAddApproverDialog(false)}>Add Approver</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Skip Selected Approval dialog */}
      <Dialog open={skipTarget !== null} onOpenChange={(o) => { if (!o) { setSkipTarget(null); setSkipReason(""); } }}>
        <DialogContent><DialogHeader><DialogTitle className="flex items-center gap-2"><SkipForward className="h-5 w-5" />Skip Selected Approval</DialogTitle><DialogDescription>Skip {skipTarget?.name}'s pending approval. This action is recorded in the audit trail.</DialogDescription></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 px-3 py-2 text-xs text-amber-800 dark:text-amber-300"><AlertCircle className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />Skipping a <strong className="mx-0.5">Required</strong> approval will generate an exception in the audit log.</div>
            <div className="space-y-2"><Label>Reason <span className="text-destructive">*</span></Label><Textarea placeholder="Explain why this approval is being skipped..." className="min-h-[80px] resize-none" value={skipReason} onChange={(e) => setSkipReason(e.target.value)} data-testid="textarea-skip-reason" /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => { setSkipTarget(null); setSkipReason(""); }}>Cancel</Button><Button disabled={!skipReason.trim()} onClick={() => { setSkipTarget(null); setSkipReason(""); }} data-testid="button-confirm-skip">Skip Approval</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bypass Remaining Approvals dialog */}
      <Dialog open={showBypassDialog} onOpenChange={(o) => { setShowBypassDialog(o); if (!o) setBypassReason(""); }}>
        <DialogContent><DialogHeader><DialogTitle className="flex items-center gap-2"><FastForward className="h-5 w-5" />Bypass Remaining Approvals</DialogTitle><DialogDescription>Bypass all pending and waiting approvals remaining in this chain.</DialogDescription></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 px-3 py-2 text-xs text-amber-800 dark:text-amber-300"><AlertTriangle className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />Bypassing required approvals will generate an exception and requires a business justification.</div>
            <div className="space-y-2"><Label>Business Justification <span className="text-destructive">*</span></Label><Textarea placeholder="Explain why remaining approvals are being bypassed..." className="min-h-[80px] resize-none" value={bypassReason} onChange={(e) => setBypassReason(e.target.value)} data-testid="textarea-bypass-reason" /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => { setShowBypassDialog(false); setBypassReason(""); }}>Cancel</Button><Button disabled={!bypassReason.trim()} onClick={() => { setShowBypassDialog(false); setBypassReason(""); }} data-testid="button-confirm-bypass">Bypass Remaining Approvals</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function FieldDisplay({ label, value, testId, icon, copyable, linkable, fieldKey }: { label: string; value: string; testId: string; icon?: React.ReactNode; copyable?: boolean; linkable?: boolean; fieldKey?: string; }) {
  return (<div className="space-y-1" data-testid={testId} data-field-key={fieldKey}><p className="text-xs text-muted-foreground">{label}</p><div className="flex items-center gap-1.5">{icon && <span className="text-muted-foreground">{icon}</span>}<span className={`text-sm ${linkable ? 'text-primary hover:underline cursor-pointer' : ''}`}>{value}</span>{copyable && <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => navigator.clipboard.writeText(value)}><Copy className="h-3 w-3" /></Button>}{linkable && <ExternalLink className="h-3 w-3 text-muted-foreground" />}</div></div>);
}

function RiskBar({ label, score, status }: { label: string; score: number; status: string }) {
  const getColor = () => { switch (status) { case "low": return "bg-green-500"; case "medium": return "bg-amber-500"; case "high": return "bg-red-500"; default: return "bg-gray-300"; } };
  return (<div className="flex items-center justify-between gap-4"><span className="text-sm text-muted-foreground">{label}</span><div className="flex items-center gap-2"><div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden"><div className={`h-full ${getColor()}`} style={{ width: `${Math.max(score, 3)}%` }} /></div><span className="text-xs font-mono w-8 text-right">{score}</span></div></div>);
}
