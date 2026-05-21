import { useState, useMemo, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Checkbox } from "@/components/ui/checkbox";
import SettingsBreadcrumb from "@/components/SettingsBreadcrumb";
import {
  Plus, Lock, FileText, List, HelpCircle, Globe, Building2,
  Info, AlertTriangle, ReceiptText, RotateCcw, Save, X,
  Database, Trash2, Archive, Eye, ShieldAlert, Settings2, ChevronDown,
  Search, Download, Clock, History, Filter, Pencil, DollarSign,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { RuleCategory, RULE_CATEGORIES } from "@/types/settings";

// ─── Types ────────────────────────────────────────────────────────────────────

type RequirementType = "system-required" | "always-required" | "conditionally-required" | "optional";

type SystemFieldType =
  | "text" | "textarea" | "number" | "date" | "currency" | "boolean"
  | "select" | "multiselect"
  | "lookup" | "user-lookup" | "supplier-lookup" | "po-lookup"
  | "tax-code-lookup" | "gl-account-lookup" | "cost-center-lookup"
  | "wbs-lookup" | "system-generated";

type CustomFieldType = "text" | "textarea" | "number" | "date" | "currency" | "boolean" | "select" | "multiselect";
type CustomFieldObject = "header" | "line" | "tax" | "other_charges";

interface SystemField {
  id: string;
  name: string;
  label: string;
  fieldType: SystemFieldType;
  defaultRequirement: RequirementType;
  defaultVisibilityInvoiceDetail: boolean;
  defaultVisibilityApproverView: boolean;
  maxLength?: number;
  helpText?: string;
  isEditable: boolean;
  isSensitive?: boolean;
  lookupSource?: string;
  canEditRequirement: boolean;
  canEditVisibility: boolean;
  conditionalNote?: string;
}

interface CustomField {
  id: string;
  name: string;
  label: string;
  fieldType: CustomFieldType;
  object: CustomFieldObject;
  applicableDocumentTypes: string[];
  requirementType: RequirementType;
  visibilityInvoiceDetail: boolean;
  visibilityApproverView: boolean;
  maxLength?: number;
  decimalPlaces?: number;
  helpText?: string;
  dropdownOptions?: string[];
  availableRuleTypes?: RuleCategory[];
  isActive: boolean;
}

interface FieldConfig {
  requirementType: RequirementType;
  visibilityInvoiceDetail: boolean;
  visibilityApproverView: boolean;
}
type FieldConfigMap = Record<string, FieldConfig>;

interface FieldChange {
  fieldId: string;
  fieldLabel: string;
  fieldName: string;
  setting: string;
  settingLabel: string;
  before: string;
  after: string;
  isHighImpact: boolean;
}

type AuditChangeType =
  | "Requirement changed"
  | "Visibility changed"
  | "Max length changed"
  | "Custom field created"
  | "Custom field updated"
  | "Custom field deleted"
  | "Field order changed"
  | "System normalization"
  | "Scope override changed";

interface AuditEntry {
  id: string;
  timestamp: Date;
  fieldLabel: string;
  fieldName: string;
  fieldGroup: "Header Fields" | "Line Item Fields" | "Tax Fields" | "Other Charges Fields" | "Custom Fields";
  scope: string;
  changeType: AuditChangeType;
  before: string;
  after: string;
  changedBy: string;
  reason: string;
  source: "Manual" | "System" | "Import" | "Migration";
  isHighImpact: boolean;
  batchId?: string;
  auditId: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const TYPE_LABELS: Record<SystemFieldType, string> = {
  text: "Text", textarea: "Text Area", number: "Number", date: "Date",
  currency: "Currency", boolean: "Boolean", select: "Single Select",
  multiselect: "Multi-Select", lookup: "Lookup", "user-lookup": "User Lookup",
  "supplier-lookup": "Supplier Lookup", "po-lookup": "PO Lookup",
  "tax-code-lookup": "Tax Code Lookup", "gl-account-lookup": "GL Account Lookup",
  "cost-center-lookup": "Cost Center Lookup", "wbs-lookup": "WBS Lookup",
  "system-generated": "System",
};

const REQUIREMENT_LABELS: Record<RequirementType, string> = {
  "system-required": "System Required",
  "always-required": "Always Required",
  "conditionally-required": "Cond. Required",
  "optional": "Optional",
};

const CUSTOM_TYPE_LABELS: Record<CustomFieldType, string> = {
  text: "Text", textarea: "Long Text", number: "Number", date: "Date",
  currency: "Amount", boolean: "Yes/No", select: "Single Select", multiselect: "Multi-Select",
};

const DOCUMENT_TYPES = [
  { value: "po_invoice",        label: "PO Invoice" },
  { value: "non_po_invoice",    label: "Non-PO Invoice" },
  { value: "down_payment",      label: "Down Payment" },
  { value: "recurring_invoice", label: "Recurring Invoice" },
  { value: "credit_note",       label: "Credit Note" },
  { value: "debit_note",        label: "Debit Note" },
] as const;
const ALL_DOC_TYPES = DOCUMENT_TYPES.map(d => d.value);

const OBJECT_LABELS: Record<CustomFieldObject, string> = {
  header: "Header",
  line: "Line Item",
  tax: "Tax",
  other_charges: "Other Charges",
};

const validateDropdownOptions = (raw: string): { options: string[]; error: string | null } => {
  const options = raw.split(/[\n,]+/).map(o => o.trim()).filter(Boolean);
  if (options.length < 2) return { options, error: "At least 2 options are required." };
  if (options.length > 100) return { options, error: "Maximum 100 options allowed." };
  const oversized = options.find(o => o.length > 100);
  if (oversized) return { options, error: `Option "${oversized.slice(0, 20)}…" exceeds 100 characters.` };
  const seen = new Set<string>();
  const dupes = options.filter(o => { const l = o.toLowerCase(); if (seen.has(l)) return true; seen.add(l); return false; });
  if (dupes.length > 0) return { options, error: `Duplicate option: "${dupes[0]}".` };
  return { options, error: null };
};

// Mock: field names that are referenced by active business rules (blocks deletion)
const MOCK_BLOCKED_FIELD_NAMES: Record<string, string[]> = {
  project_code: [
    "Route High-Value Healthcare Invoices",
    "Require Project Code for Capex",
    "Auto-Approve Low-Risk Supplier Invoices",
  ],
  cost_center_override: ["Cost Centre Routing Rule"],
  department_code: ["Department Approval Threshold", "Regional AP Routing"],
};

const PAYMENT_TAX_FIELDS = new Set([
  "iban", "tax_amount", "total_gross_amount", "total_net_amount",
  "payment_method", "payment_terms", "tax_code", "supplier_tax_registration_number",
  "buyer_tax_registration_number", "withholding_tax_code", "withholding_tax_amount",
]);

const isLookupType = (type: SystemFieldType) =>
  ["lookup", "user-lookup", "supplier-lookup", "po-lookup", "tax-code-lookup",
    "gl-account-lookup", "cost-center-lookup", "wbs-lookup"].includes(type);

const isHighImpactChange = (fieldName: string, setting: string): boolean => {
  if (setting === "requirementType") return true;
  if (setting === "visibilityInvoiceDetail") return true;
  if (setting === "maxLength") return true;
  if (setting === "visibilityApproverView" && PAYMENT_TAX_FIELDS.has(fieldName)) return true;
  return false;
};

const fieldSupportsConditionalRequirement = (field: SystemField): boolean =>
  field.canEditRequirement && !!field.conditionalNote;

// ─── Audit Helpers ────────────────────────────────────────────────────────────

const getFieldGroup = (fieldId: string): AuditEntry["fieldGroup"] => {
  if (fieldId.startsWith("oc")) return "Other Charges Fields";
  if (fieldId.startsWith("h")) return "Header Fields";
  if (fieldId.startsWith("l")) return "Line Item Fields";
  if (fieldId.startsWith("t")) return "Tax Fields";
  return "Custom Fields";
};

const formatAuditTs = (d: Date): string => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today.getTime() - 86400000);
  const entryDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const time = d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  if (entryDay.getTime() === today.getTime()) return `Today, ${time}`;
  if (entryDay.getTime() === yesterday.getTime()) return `Yesterday, ${time}`;
  const daysBack = Math.round((today.getTime() - entryDay.getTime()) / 86400000);
  if (daysBack < 7) return `${daysBack} days ago, ${time}`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) + `, ${time}`;
};

const _n = new Date();
const _d = (back: number, h: number, m: number) =>
  new Date(_n.getFullYear(), _n.getMonth(), _n.getDate() - back, h, m);

const INITIAL_AUDIT_ENTRIES: AuditEntry[] = [
  { id: "seed_1", timestamp: _d(0, 9, 41), fieldLabel: "Total Net Amount", fieldName: "total_net_amount", fieldGroup: "Header Fields", scope: "Global (Default)", changeType: "Requirement changed", before: "Always Required", after: "Optional", changedBy: "Mohanraja Sivakumar", reason: "Testing optional configuration for prototype", source: "Manual", isHighImpact: true, batchId: "FS-BATCH-20260507-001", auditId: "FS-AUD-000124" },
  { id: "seed_2", timestamp: _d(0, 9, 32), fieldLabel: "Buyer", fieldName: "buyer", fieldGroup: "Header Fields", scope: "Global (Default)", changeType: "Requirement changed", before: "Optional", after: "Always Required", changedBy: "Mohanraja Sivakumar", reason: "Buyer is needed for PO-related routing", source: "Manual", isHighImpact: true, batchId: "FS-BATCH-20260507-001", auditId: "FS-AUD-000123" },
  { id: "seed_3", timestamp: _d(1, 16, 15), fieldLabel: "Credit Note Number", fieldName: "credit_note_number", fieldGroup: "Header Fields", scope: "Global (Default)", changeType: "Requirement changed", before: "Optional", after: "Conditionally Required", changedBy: "System", reason: "System-defined condition applied: required when Document Type = Credit Note", source: "System", isHighImpact: false, auditId: "FS-AUD-000122" },
  { id: "seed_4", timestamp: _d(1, 14, 20), fieldLabel: "Route Code", fieldName: "route_code", fieldGroup: "Header Fields", scope: "1000 - US Operations", changeType: "Scope override changed", before: "Inherited from Global", after: "Entity-level override", changedBy: "Admin User", reason: "Healthcare entity requires local routing code", source: "Manual", isHighImpact: false, auditId: "FS-AUD-000121" },
  { id: "seed_5", timestamp: _d(3, 11, 5), fieldLabel: "GL Account", fieldName: "gl_account", fieldGroup: "Line Item Fields", scope: "Global (Default)", changeType: "Visibility changed", before: "Invoice Detail: On, Approver View: On", after: "Invoice Detail: On, Approver View: Off", changedBy: "Mohanraja Sivakumar", reason: "Approvers do not need to see GL Account coding", source: "Manual", isHighImpact: true, auditId: "FS-AUD-000120" },
  { id: "seed_6", timestamp: _d(5, 14, 30), fieldLabel: "Tax Jurisdiction", fieldName: "tax_jurisdiction", fieldGroup: "Tax Fields", scope: "2000 - Europe Operations", changeType: "Requirement changed", before: "Optional", after: "Conditionally Required", changedBy: "Mohanraja Sivakumar", reason: "EU tax configuration requires jurisdiction for VAT reporting", source: "Manual", isHighImpact: true, auditId: "FS-AUD-000119" },
  { id: "seed_7", timestamp: _d(7, 9, 0), fieldLabel: "Invoice Number", fieldName: "invoice_number", fieldGroup: "Header Fields", scope: "Global (Default)", changeType: "Max length changed", before: "50 chars", after: "100 chars", changedBy: "Mohanraja Sivakumar", reason: "Legacy ERP generates invoice numbers up to 80 characters", source: "Manual", isHighImpact: true, auditId: "FS-AUD-000118" },
  { id: "seed_8", timestamp: _d(10, 16, 0), fieldLabel: "Project Code", fieldName: "project_code", fieldGroup: "Custom Fields", scope: "Global (Default)", changeType: "Custom field created", before: "—", after: "Single Select, Optional", changedBy: "Mohanraja Sivakumar", reason: "—", source: "Manual", isHighImpact: false, auditId: "FS-AUD-000117" },
  { id: "seed_9", timestamp: _d(14, 8, 45), fieldLabel: "Withholding Tax Applicable", fieldName: "withholding_tax_applicable", fieldGroup: "Tax Fields", scope: "Global (Default)", changeType: "System normalization", before: "Conditionally Required", after: "Optional", changedBy: "System", reason: "No system-defined condition found. Downgraded to Optional automatically.", source: "System", isHighImpact: false, auditId: "FS-AUD-000116" },
];

// ─── Field Data ───────────────────────────────────────────────────────────────

const HEADER_SYSTEM_FIELDS: SystemField[] = [
  { id: "h1", name: "source", label: "Source", fieldType: "select", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: false, canEditRequirement: false, canEditVisibility: false, helpText: "Invoice ingestion source: Email, Supplier Portal, EDI, E-Invoice, Manual, Scanned" },
  { id: "h2", name: "document_type", label: "Document Type", fieldType: "select", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: false, canEditVisibility: false, helpText: "PO Invoice, Non-PO Invoice, Down Payment, Recurring Invoice, Credit Note, Debit Note" },
  { id: "h3", name: "invoice_number", label: "Invoice Number", fieldType: "text", maxLength: 50, defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: false, canEditVisibility: false, helpText: "Unique invoice identifier from the supplier" },
  { id: "h4", name: "credit_note_number", label: "Credit Note Number", fieldType: "text", maxLength: 50, defaultRequirement: "conditionally-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Credit note reference number", conditionalNote: "Required when Document Type = Credit Note" },
  { id: "h5", name: "credit_reason", label: "Credit Reason", fieldType: "text", maxLength: 255, defaultRequirement: "conditionally-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Reason for credit note issuance", conditionalNote: "Required when Document Type = Credit Note" },
  { id: "h6", name: "supplier_name", label: "Supplier Name", fieldType: "select", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: false, canEditVisibility: false, lookupSource: "Supplier Master", helpText: "Vendor/supplier registered in the system" },
  { id: "h7", name: "supplier_id", label: "Supplier ID", fieldType: "select", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: false, canEditRequirement: false, canEditVisibility: true, lookupSource: "Supplier Master", helpText: "ERP supplier/vendor identifier" },
  { id: "h8", name: "invoice_date", label: "Invoice Date", fieldType: "date", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: false, canEditVisibility: false, helpText: "Date printed on the invoice document" },
  { id: "h9", name: "received_date", label: "Received Date", fieldType: "date", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: false, canEditRequirement: false, canEditVisibility: true, helpText: "System-stamped date when invoice was received" },
  { id: "h10", name: "posting_date", label: "Posting Date", fieldType: "date", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Date used for ERP posting. Configured in Global Settings → Posting & Tax Controls" },
  { id: "h11", name: "due_date", label: "Due Date", fieldType: "date", defaultRequirement: "always-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: false, helpText: "Payment due date derived from payment terms" },
  { id: "h12", name: "currency", label: "Currency", fieldType: "select", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: false, canEditVisibility: false, helpText: "ISO 4217 currency code for the invoice" },
  { id: "h13", name: "total_net_amount", label: "Total Net Amount", fieldType: "number", maxLength: 15, defaultRequirement: "always-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: false, helpText: "Invoice amount before tax" },
  { id: "h14", name: "tax_amount", label: "Tax Amount", fieldType: "number", maxLength: 15, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Total tax amount on the invoice" },
  { id: "h15", name: "total_gross_amount", label: "Total Gross Amount", fieldType: "number", maxLength: 15, defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: false, canEditVisibility: false, helpText: "Invoice total including tax" },
  { id: "h16", name: "po_number", label: "PO Number", fieldType: "multiselect", defaultRequirement: "conditionally-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, lookupSource: "Purchase Order", helpText: "Header-level Purchase Order reference", conditionalNote: "Required when Document Type = PO Invoice" },
  { id: "h17", name: "contract_reference", label: "Contract Reference", fieldType: "text", maxLength: 100, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Associated contract number" },
  { id: "h18", name: "payment_terms", label: "Payment Terms", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, lookupSource: "Payment Terms Master", helpText: "Payment terms derived from supplier or PO" },
  { id: "h19", name: "payment_method", label: "Payment Method", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, lookupSource: "Payment Method Master", helpText: "Payment method: ACH, Wire, Check, SEPA, etc." },
  { id: "h20", name: "current_assignee", label: "Current Assignee", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: false, canEditVisibility: true, lookupSource: "User Directory", helpText: "User currently assigned to process this invoice" },
  { id: "h21", name: "supplier_tax_registration_number", label: "Supplier Tax Registration Number", fieldType: "text", maxLength: 50, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Supplier VAT/GST/TIN/EIN/local tax registration number" },
  { id: "h22", name: "iban", label: "IBAN", fieldType: "text", maxLength: 34, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: false, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, isSensitive: true, helpText: "International Bank Account Number — masked unless user has reveal permission" },
  { id: "h23", name: "delivery_note", label: "Delivery Note", fieldType: "text", maxLength: 50, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Delivery note reference number" },
  { id: "h24", name: "erp_document_number", label: "ERP Document Number", fieldType: "text", maxLength: 50, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: false, canEditRequirement: false, canEditVisibility: true, helpText: "ERP document number returned after successful posting" },
  { id: "h25", name: "entity", label: "Entity", fieldType: "select", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: false, canEditRequirement: false, canEditVisibility: false, lookupSource: "Entity Master", helpText: "Legal entity / company code for invoice processing" },
  { id: "h26", name: "erp_system", label: "ERP System", fieldType: "select", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: false, canEditRequirement: false, canEditVisibility: true, helpText: "Connected ERP system for this invoice" },
  { id: "h27", name: "buyer", label: "Buyer", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, lookupSource: "User Directory", helpText: "Buyer associated with the PO or procurement request" },
  { id: "h28", name: "requester", label: "Requester", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, lookupSource: "User Directory", helpText: "Requester who initiated the purchase or service" },
  { id: "h29", name: "payment_block", label: "Payment Block", fieldType: "boolean", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: false, canEditRequirement: false, canEditVisibility: true, helpText: "Indicates whether invoice or supplier is blocked for payment/posting" },
  { id: "h30", name: "exception_status", label: "Exception Status", fieldType: "text", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: false, canEditRequirement: false, canEditVisibility: true, helpText: "Current exception state of the invoice" },
  { id: "h31", name: "processing_status", label: "Processing Status", fieldType: "text", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: false, canEditRequirement: false, canEditVisibility: false, helpText: "Current processing stage of the invoice in the workflow" },
  { id: "h32", name: "route_code", label: "Route Code", fieldType: "select", maxLength: 50, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, lookupSource: "Route Code Master", helpText: "Internal routing code used to direct invoices to the correct AP queue, facility, department, approval path, or operational owner. Common in healthcare, public sector, retail, and shared services.", conditionalNote: "Conditionally Required when route-based invoice workflows are enabled" },
  { id: "h33", name: "express_invoice", label: "Express Invoice", fieldType: "boolean", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Indicates that the invoice requires expedited handling due to urgency, discount risk, supplier escalation, late-payment risk, or business priority. When true, an Express badge appears on Invoice List and Invoice Detail." },
];

const LINE_SYSTEM_FIELDS: SystemField[] = [
  { id: "l1", name: "line_number", label: "Line Number", fieldType: "number", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: false, canEditRequirement: false, canEditVisibility: false, helpText: "Auto-assigned line sequence number" },
  { id: "l2", name: "line_type", label: "Line Type", fieldType: "select", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: false, canEditVisibility: false, helpText: "Item, Service, Freight, Handling, Tax, Discount, Credit, Miscellaneous" },
  { id: "l3", name: "description", label: "Description", fieldType: "text", maxLength: 500, defaultRequirement: "always-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: false, helpText: "Line item description from supplier invoice" },
  { id: "l4", name: "quantity", label: "Quantity", fieldType: "number", maxLength: 15, defaultRequirement: "conditionally-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, conditionalNote: "Required for goods/material line types", helpText: "Quantity of items or units" },
  { id: "l5", name: "uom", label: "UOM", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, lookupSource: "Unit of Measure Master", helpText: "Unit of measure" },
  { id: "l6", name: "unit_price", label: "Unit Price", fieldType: "number", maxLength: 15, defaultRequirement: "conditionally-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: false, conditionalNote: "Required when Quantity is populated", helpText: "Price per unit" },
  { id: "l7", name: "line_net_amount", label: "Line Net Amount", fieldType: "number", maxLength: 15, defaultRequirement: "always-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: false, helpText: "Line total before tax" },
  { id: "l8", name: "line_tax_amount", label: "Line Tax Amount", fieldType: "number", maxLength: 15, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Tax amount for this line" },
  { id: "l9", name: "line_gross_amount", label: "Line Gross Amount", fieldType: "number", maxLength: 15, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Line total including tax" },
  { id: "l10", name: "tax_code", label: "Tax Code", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, lookupSource: "Tax Code Master", helpText: "Tax code for this line" },
  { id: "l11", name: "gl_account", label: "GL Account", fieldType: "select", defaultRequirement: "conditionally-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, lookupSource: "GL Account Master", conditionalNote: "Required for non-PO/coded lines", helpText: "General Ledger account for cost allocation" },
  { id: "l12", name: "cost_center", label: "Cost Center", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, lookupSource: "Cost Center Master", helpText: "Cost center for expenditure allocation" },
  { id: "l13", name: "profit_center", label: "Profit Center", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, lookupSource: "Profit Center Master", helpText: "Profit center for revenue/cost reporting" },
  { id: "l14", name: "wbs_project_code", label: "WBS / Project Code", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, lookupSource: "WBS / Project Master", helpText: "Work Breakdown Structure element or project code" },
  { id: "l15", name: "internal_order", label: "Internal Order", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, lookupSource: "Internal Order Master", helpText: "Internal order for cost object allocation" },
  { id: "l16", name: "po_number", label: "PO Number", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, lookupSource: "Purchase Order", helpText: "Line-level Purchase Order reference" },
  { id: "l17", name: "po_line_number", label: "PO Line Number", fieldType: "number", maxLength: 10, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Purchase Order line number for PO matching" },
  { id: "l18", name: "goods_receipt_number", label: "Goods Receipt Number", fieldType: "text", maxLength: 50, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "GRN reference for 3-way match (PO → GRN → Invoice)" },
  { id: "l19", name: "delivery_note", label: "Delivery Note", fieldType: "text", maxLength: 50, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Delivery note reference for this line" },
  { id: "l20", name: "material_number", label: "Material Number", fieldType: "select", maxLength: 50, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, lookupSource: "Material Master", helpText: "Material number for PO/material matching" },
  { id: "l21", name: "supplier_part_number", label: "Supplier Part Number", fieldType: "text", maxLength: 50, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Supplier's part number for cross-reference matching" },
  { id: "l22", name: "match_status", label: "Match Status", fieldType: "text", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: false, canEditRequirement: false, canEditVisibility: true, helpText: "PO/GRN/Contract matching result for this line" },
  { id: "l23", name: "variance_type", label: "Variance Type", fieldType: "text", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: false, canEditRequirement: false, canEditVisibility: true, helpText: "Type of variance detected: Price, Quantity, Tax, etc." },
  { id: "l24", name: "variance_amount", label: "Variance Amount", fieldType: "number", maxLength: 15, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: false, canEditRequirement: false, canEditVisibility: true, helpText: "Calculated variance between invoice and PO/GRN values" },
  { id: "l25", name: "allocation_percentage", label: "Allocation Percentage", fieldType: "number", maxLength: 6, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Percentage allocation for split coding" },
  { id: "l26", name: "allocation_amount", label: "Allocation Amount", fieldType: "number", maxLength: 15, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Calculated allocation amount for split coding" },
];

const TAX_SYSTEM_FIELDS: SystemField[] = [
  { id: "t1", name: "supplier_tax_registration_number", label: "Supplier Tax Registration Number", fieldType: "text", maxLength: 50, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Supplier VAT/GST/TIN/EIN/local tax registration number" },
  { id: "t2", name: "buyer_tax_registration_number", label: "Buyer Tax Registration Number", fieldType: "text", maxLength: 50, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Buyer company VAT/GST/TIN registration number" },
  { id: "t3", name: "tax_country", label: "Tax Country", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, lookupSource: "Country Master", helpText: "Country whose tax regime applies to this invoice or tax line (e.g. US, DE, CA). Tax Country identifies the country tax regime; Tax Jurisdiction identifies the specific state, province, region, city, or local tax authority." },
  { id: "t4", name: "tax_jurisdiction", label: "Tax Jurisdiction", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, lookupSource: "Jurisdiction Master", helpText: "Specific state, province, region, city, or local tax authority used for tax calculation or ERP posting (e.g. US-TX-Dallas, CA-ON). Conditionally Required when ERP/tax configuration requires jurisdiction-level tax handling.", conditionalNote: "Conditionally Required when ERP/tax configuration requires jurisdiction-level tax handling" },
  { id: "t5", name: "tax_code", label: "Tax Code", fieldType: "select", defaultRequirement: "conditionally-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, lookupSource: "Tax Code Master", conditionalNote: "Required when tax is applicable", helpText: "Invoice-level tax code" },
  { id: "t6", name: "tax_rate", label: "Tax Rate", fieldType: "number", maxLength: 6, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Tax rate percentage applied to the taxable base" },
  { id: "t7", name: "tax_base_amount", label: "Tax Base Amount", fieldType: "number", maxLength: 15, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Taxable base amount before tax is applied" },
  { id: "t8", name: "tax_amount", label: "Tax Amount", fieldType: "number", maxLength: 15, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Total tax amount at invoice level" },
  { id: "t9", name: "tax_determination_date", label: "Tax Determination Date", fieldType: "date", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Date used for tax rate lookup and jurisdiction determination" },
  { id: "t10", name: "reverse_charge", label: "Reverse Charge", fieldType: "boolean", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Indicates that the buyer is responsible for self-accounting for tax instead of the supplier charging tax on the invoice. Values: Yes / No (default: No). Common in VAT/GST regimes and cross-border B2B transactions. Usually derived from tax code, supplier country, buyer country, or ERP tax configuration.", conditionalNote: "Conditionally Required when tax code or local tax configuration requires it" },
  { id: "t11", name: "withholding_tax_applicable", label: "Withholding Tax Applicable", fieldType: "boolean", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Indicates whether withholding tax applies to this invoice" },
  { id: "t12", name: "withholding_tax_type", label: "Withholding Tax Type", fieldType: "select", defaultRequirement: "conditionally-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, lookupSource: "WHT Type Master", conditionalNote: "Required when Withholding Tax Applicable = Yes", helpText: "WHT type code from ERP configuration" },
  { id: "t13", name: "withholding_tax_code", label: "Withholding Tax Code", fieldType: "select", defaultRequirement: "conditionally-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, lookupSource: "WHT Code Master", conditionalNote: "Required when Withholding Tax Applicable = Yes", helpText: "WHT code determining the deduction rate" },
  { id: "t14", name: "withholding_tax_base_amount", label: "WHT Base Amount", fieldType: "number", maxLength: 15, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Amount subject to withholding tax deduction" },
  { id: "t15", name: "withholding_tax_amount", label: "WHT Amount", fieldType: "number", maxLength: 15, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Calculated withholding tax deduction amount" },
];

const OC_CHARGE_TYPES = [
  "Shipping", "Freight", "Handling", "Packaging",
  "Fuel Surcharge", "Environmental Fee", "Miscellaneous", "Discount",
];

const OTHER_CHARGES_SYSTEM_FIELDS: SystemField[] = [
  { id: "oc1", name: "other_charge_type", label: "Charge Type", fieldType: "select", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: false, canEditVisibility: false, helpText: "Classifies the invoice-level additional charge: Shipping, Freight, Handling, Packaging, Fuel Surcharge, Environmental Fee, Miscellaneous, or Discount." },
  { id: "oc2", name: "other_charge_description", label: "Description", fieldType: "text", maxLength: 255, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, helpText: "Supplier-provided or user-entered description of the charge." },
  { id: "oc3", name: "other_charge_amount", label: "Amount", fieldType: "number", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: false, canEditVisibility: false, helpText: "Monetary value of the invoice-level charge." },
  { id: "oc4", name: "other_charge_currency", label: "Currency", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, lookupSource: "Currency Master", helpText: "Currency of the other charge. Defaults from invoice currency when blank." },
  { id: "oc5", name: "other_charge_tax_code", label: "Tax Code", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, lookupSource: "Tax Code Master", helpText: "Tax code applied to the header-level charge, if separately taxable." },
  { id: "oc6", name: "other_charge_gl_account", label: "GL Account", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, lookupSource: "GL Account Master", helpText: "GL account used to code the charge for ERP posting." },
  { id: "oc7", name: "other_charge_cost_center", label: "Cost Center", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, lookupSource: "Cost Center Master", helpText: "Cost center assigned to the header-level charge." },
];

const ALL_SYSTEM_FIELDS = [...HEADER_SYSTEM_FIELDS, ...LINE_SYSTEM_FIELDS, ...TAX_SYSTEM_FIELDS, ...OTHER_CHARGES_SYSTEM_FIELDS];

// Fields whose default requirement was "conditionally-required" but they lack a predefined
// system condition — will be silently downgraded to Optional at startup.
const AUTO_CONVERTED_FIELD_LABELS: string[] = ALL_SYSTEM_FIELDS
  .filter(f => f.defaultRequirement === "conditionally-required" && !fieldSupportsConditionalRequirement(f))
  .map(f => f.label);

const availableEntities = [
  { id: "global", name: "Global (Default)", type: "global" as const },
  { id: "1000", name: "1000 - US Operations", type: "company_code" as const },
  { id: "2000", name: "2000 - Europe Operations", type: "company_code" as const },
  { id: "3000", name: "3000 - APAC Operations", type: "company_code" as const },
  { id: "4000", name: "4000 - Latin America", type: "company_code" as const },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const initConfigs = (fields: SystemField[]): FieldConfigMap =>
  Object.fromEntries(fields.map(f => [f.id, {
    requirementType: f.defaultRequirement,
    visibilityInvoiceDetail: f.defaultVisibilityInvoiceDetail,
    visibilityApproverView: f.defaultVisibilityApproverView,
  }]));

const initConfigsWithAutoConvert = (fields: SystemField[]): FieldConfigMap => {
  const configs = initConfigs(fields);
  for (const f of fields) {
    if (configs[f.id]?.requirementType === "conditionally-required" && !fieldSupportsConditionalRequirement(f)) {
      configs[f.id] = { ...configs[f.id], requirementType: "optional" };
    }
  }
  return configs;
};

const computeChanges = (fields: SystemField[], current: FieldConfigMap, saved: FieldConfigMap): FieldChange[] => {
  const changes: FieldChange[] = [];
  for (const f of fields) {
    const c = current[f.id]; const s = saved[f.id];
    if (!c || !s) continue;
    if (c.requirementType !== s.requirementType) changes.push({ fieldId: f.id, fieldLabel: f.label, fieldName: f.name, setting: "requirementType", settingLabel: "Requirement", before: REQUIREMENT_LABELS[s.requirementType], after: REQUIREMENT_LABELS[c.requirementType], isHighImpact: isHighImpactChange(f.name, "requirementType") });
    if (c.visibilityInvoiceDetail !== s.visibilityInvoiceDetail) changes.push({ fieldId: f.id, fieldLabel: f.label, fieldName: f.name, setting: "visibilityInvoiceDetail", settingLabel: "Invoice Detail Visibility", before: s.visibilityInvoiceDetail ? "Visible" : "Hidden", after: c.visibilityInvoiceDetail ? "Visible" : "Hidden", isHighImpact: isHighImpactChange(f.name, "visibilityInvoiceDetail") });
    if (c.visibilityApproverView !== s.visibilityApproverView) changes.push({ fieldId: f.id, fieldLabel: f.label, fieldName: f.name, setting: "visibilityApproverView", settingLabel: "Approver View Visibility", before: s.visibilityApproverView ? "Visible" : "Hidden", after: c.visibilityApproverView ? "Visible" : "Hidden", isHighImpact: isHighImpactChange(f.name, "visibilityApproverView") });
  }
  return changes;
};

const toSnakeCase = (str: string) =>
  str.toLowerCase().trim().replace(/[^a-z0-9\s_]/g, "").replace(/\s+/g, "_").replace(/_+/g, "_").replace(/^_|_$/g, "");

// ─── Sub-components ───────────────────────────────────────────────────────────

const RequirementBadge = ({ type, locked }: { type: RequirementType; locked?: boolean }) => {
  const cfg: Record<RequirementType, { label: string; cls: string }> = {
    "system-required": { label: "System Required", cls: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 border border-rose-200 dark:border-rose-800" },
    "always-required": { label: "Always Required", cls: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800" },
    "conditionally-required": { label: "Cond. Required", cls: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border border-blue-200 dark:border-blue-800" },
    "optional": { label: "Optional", cls: "bg-muted text-muted-foreground border border-border" },
  };
  const { label, cls } = cfg[type];
  return (
    <span className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${cls}`}>
      {locked && <Lock className="h-2.5 w-2.5" />}
      {label}
    </span>
  );
};

const TypeBadge = ({ type }: { type: SystemFieldType | CustomFieldType }) => {
  const isLookup = isLookupType(type as SystemFieldType);
  const isSys = type === "system-generated";
  return (
    <span className={cn(
      "inline-flex items-center gap-1 text-[11px] px-1.5 py-0.5 rounded font-medium whitespace-nowrap",
      isSys ? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400" :
      isLookup ? "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400" :
      "bg-muted text-muted-foreground"
    )}>
      {isLookup && <Database className="h-2.5 w-2.5" />}
      {TYPE_LABELS[type as SystemFieldType] || CUSTOM_TYPE_LABELS[type as CustomFieldType] || type}
    </span>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

export default function FieldSettings() {
  const { toast } = useToast();

  // Field configs (mutable settings for system fields)
  const [fieldConfigs, setFieldConfigs] = useState<FieldConfigMap>(() => initConfigsWithAutoConvert(ALL_SYSTEM_FIELDS));
  const [savedFieldConfigs, setSavedFieldConfigs] = useState<FieldConfigMap>(() => initConfigsWithAutoConvert(ALL_SYSTEM_FIELDS));

  // Custom fields
  const [customFields, setCustomFields] = useState<CustomField[]>([]);

  // UI state
  const [activeTab, setActiveTab] = useState("header");
  const [selectedEntity, setSelectedEntity] = useState("global");
  const [pendingTab, setPendingTab] = useState<string | null>(null);
  const [pendingEntity, setPendingEntity] = useState<string | null>(null);

  // Dialogs
  const [showNavGuard, setShowNavGuard] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [selectedField, setSelectedField] = useState<SystemField | null>(null);
  const [showAddCustom, setShowAddCustom] = useState(false);
  const [showEditCustom, setShowEditCustom] = useState(false);
  const [editingField, setEditingField] = useState<CustomField | null>(null);
  const [editForm, setEditForm] = useState({
    label: "",
    requirementType: "optional" as RequirementType,
    applicableDocumentTypes: [...ALL_DOC_TYPES] as string[],
    availableRuleTypes: [] as RuleCategory[],
    visibilityInvoiceDetail: true,
    visibilityApproverView: false,
  });
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deletingField, setDeletingField] = useState<CustomField | null>(null);
  const [reviewReason, setReviewReason] = useState("");

  // Audit trail
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>(INITIAL_AUDIT_ENTRIES);
  const [auditSearch, setAuditSearch] = useState("");
  const [auditScopeFilter, setAuditScopeFilter] = useState("all");
  const [auditGroupFilter, setAuditGroupFilter] = useState("all");
  const [auditChangeTypeFilter, setAuditChangeTypeFilter] = useState("all");
  const [auditDateFilter, setAuditDateFilter] = useState("all");
  const [selectedAuditEntry, setSelectedAuditEntry] = useState<AuditEntry | null>(null);
  const [showAuditDetail, setShowAuditDetail] = useState(false);

  // Add custom field form
  const [newField, setNewField] = useState({
    label: "", name: "", type: "text" as CustomFieldType, object: "header" as CustomFieldObject,
    requirementType: "optional" as RequirementType,
    applicableDocumentTypes: [...ALL_DOC_TYPES] as string[],
    helpText: "", dropdownOptions: "", maxLength: 255, decimalPlaces: 0,
    availableRuleTypes: [] as RuleCategory[],
    visibilityInvoiceDetail: true,
    visibilityApproverView: false,
  });

  // Derived
  const changes = useMemo(() =>
    computeChanges(ALL_SYSTEM_FIELDS, fieldConfigs, savedFieldConfigs),
    [fieldConfigs, savedFieldConfigs]
  );
  const isDirty = changes.length > 0;
  const hasHighImpact = changes.some(c => c.isHighImpact);

  const modifiedFieldIds = useMemo(() => new Set(changes.map(c => c.fieldId)), [changes]);

  const isAddCustomValid = useMemo(() => {
    if (!newField.label || !newField.name) return false;
    if (newField.applicableDocumentTypes.length === 0) return false;
    if (newField.type === "select" || newField.type === "multiselect") {
      if (!newField.dropdownOptions.trim()) return false;
      const { error } = validateDropdownOptions(newField.dropdownOptions);
      if (error) return false;
    }
    return true;
  }, [newField]);

  const filteredAuditEntries = useMemo(() => {
    const cutoff = auditDateFilter === "7d" ? 7 : auditDateFilter === "30d" ? 30 : auditDateFilter === "90d" ? 90 : null;
    const cutoffDate = cutoff ? new Date(Date.now() - cutoff * 86400000) : null;
    const q = auditSearch.toLowerCase();
    return auditEntries.filter(e => {
      if (cutoffDate && e.timestamp < cutoffDate) return false;
      if (auditScopeFilter !== "all") {
        if (auditScopeFilter === "global" && e.scope !== "Global (Default)") return false;
        if (auditScopeFilter === "entity" && e.scope === "Global (Default)") return false;
        if (auditScopeFilter !== "global" && auditScopeFilter !== "entity" && e.scope !== auditScopeFilter) return false;
      }
      if (auditGroupFilter !== "all" && e.fieldGroup !== auditGroupFilter) return false;
      if (auditChangeTypeFilter !== "all" && e.changeType !== auditChangeTypeFilter) return false;
      if (q && ![e.fieldLabel, e.fieldName, e.changedBy, e.changeType, e.reason, e.scope].some(v => v.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [auditEntries, auditSearch, auditScopeFilter, auditGroupFilter, auditChangeTypeFilter, auditDateFilter]);

  // Handlers
  const handleRequirementChange = useCallback((fieldId: string, value: RequirementType) => {
    setFieldConfigs(prev => ({ ...prev, [fieldId]: { ...prev[fieldId], requirementType: value } }));
  }, []);

  const handleVisibilityChange = useCallback((fieldId: string, key: "visibilityInvoiceDetail" | "visibilityApproverView", value: boolean) => {
    setFieldConfigs(prev => {
      const curr = prev[fieldId];
      let next = { ...curr, [key]: value };
      // Rule: Approver View requires Invoice Detail
      if (key === "visibilityInvoiceDetail" && !value) next.visibilityApproverView = false;
      return { ...prev, [fieldId]: next };
    });
  }, []);

  const handleTabChange = (newTab: string) => {
    if (isDirty) { setPendingTab(newTab); setShowNavGuard(true); }
    else setActiveTab(newTab);
  };

  const handleEntityChange = (newEntity: string) => {
    if (isDirty) { setPendingEntity(newEntity); setShowNavGuard(true); }
    else setSelectedEntity(newEntity);
  };

  const handleNavGuardDiscard = () => {
    setFieldConfigs(savedFieldConfigs);
    if (pendingTab) setActiveTab(pendingTab);
    if (pendingEntity) setSelectedEntity(pendingEntity);
    setPendingTab(null); setPendingEntity(null);
    setShowNavGuard(false);
  };

  const handleNavGuardSaveAndContinue = () => {
    setShowNavGuard(false);
    setShowReviewModal(true);
  };

  const handleSave = () => {
    const batchId = changes.length > 1
      ? `FS-BATCH-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${String(Date.now()).slice(-3)}`
      : undefined;
    const entityLabel = availableEntities.find(e => e.id === selectedEntity)?.name ?? "Global (Default)";
    const newEntries: AuditEntry[] = changes.map((c, i) => {
      const changeType: AuditChangeType =
        c.setting === "requirementType" ? "Requirement changed"
        : c.setting.startsWith("visibility") ? "Visibility changed"
        : c.setting === "maxLength" ? "Max length changed"
        : "Requirement changed";
      return {
        id: `aud_${Date.now()}_${i}`,
        timestamp: new Date(),
        fieldLabel: c.fieldLabel,
        fieldName: c.fieldName,
        fieldGroup: getFieldGroup(c.fieldId),
        scope: entityLabel,
        changeType,
        before: c.before,
        after: c.after,
        changedBy: "Mohanraja Sivakumar",
        reason: reviewReason.trim() || "—",
        source: "Manual",
        isHighImpact: c.isHighImpact,
        batchId,
        auditId: `FS-AUD-${String(Date.now()).slice(-6)}`,
      };
    });
    setAuditEntries(prev => [...newEntries, ...prev]);
    setSavedFieldConfigs(fieldConfigs);
    setShowReviewModal(false);
    setReviewReason("");
    if (pendingTab) { setActiveTab(pendingTab); setPendingTab(null); }
    if (pendingEntity) { setSelectedEntity(pendingEntity); setPendingEntity(null); }
    toast({ title: "Field settings saved successfully.", duration: 3000 });
  };

  const handleDiscard = () => {
    setFieldConfigs(savedFieldConfigs);
    setReviewReason("");
  };

  const handleAddCustomField = () => {
    if (!isAddCustomValid) return;
    const parsedOptions = (newField.type === "select" || newField.type === "multiselect")
      ? validateDropdownOptions(newField.dropdownOptions).options
      : undefined;
    const docTypeSummary = newField.applicableDocumentTypes.length === DOCUMENT_TYPES.length
      ? "All document types"
      : newField.applicableDocumentTypes.map(v => DOCUMENT_TYPES.find(d => d.value === v)?.label).filter(Boolean).join(", ");
    const field: CustomField = {
      id: `cf_${Date.now()}`,
      name: newField.name, label: newField.label,
      fieldType: newField.type, object: newField.object,
      applicableDocumentTypes: [...newField.applicableDocumentTypes],
      requirementType: newField.requirementType,
      visibilityInvoiceDetail: newField.visibilityInvoiceDetail, visibilityApproverView: newField.visibilityApproverView,
      maxLength: (newField.type === "text" || newField.type === "textarea") ? newField.maxLength : undefined,
      decimalPlaces: (newField.type === "number" || newField.type === "currency") ? newField.decimalPlaces : undefined,
      helpText: newField.helpText || undefined,
      dropdownOptions: parsedOptions,
      availableRuleTypes: newField.availableRuleTypes.length > 0 ? [...newField.availableRuleTypes] : undefined,
      isActive: true,
    };
    setCustomFields(prev => [...prev, field]);
    setAuditEntries(prev => [{
      id: `aud_${Date.now()}`,
      timestamp: new Date(),
      fieldLabel: field.label,
      fieldName: field.name,
      fieldGroup: "Custom Fields",
      scope: availableEntities.find(e => e.id === selectedEntity)?.name ?? "Global (Default)",
      changeType: "Custom field created",
      before: "—",
      after: `${CUSTOM_TYPE_LABELS[field.fieldType]}, ${REQUIREMENT_LABELS[field.requirementType]}, ${docTypeSummary}`,
      changedBy: "Mohanraja Sivakumar",
      reason: "—",
      source: "Manual",
      isHighImpact: false,
      auditId: `FS-AUD-${String(Date.now()).slice(-6)}`,
    }, ...prev]);
    setNewField({ label: "", name: "", type: "text", object: "header", requirementType: "optional", applicableDocumentTypes: [...ALL_DOC_TYPES], helpText: "", dropdownOptions: "", maxLength: 255, decimalPlaces: 0, availableRuleTypes: [], visibilityInvoiceDetail: true, visibilityApproverView: false });
    setShowAddCustom(false);
    toast({ title: "Custom field created.", duration: 3000 });
  };

  const handleDeleteCustomField = (id: string) => {
    const field = customFields.find(f => f.id === id);
    if (field) {
      setAuditEntries(prev => [{
        id: `aud_del_${Date.now()}`,
        timestamp: new Date(),
        fieldLabel: field.label,
        fieldName: field.name,
        fieldGroup: "Custom Fields",
        scope: availableEntities.find(e => e.id === selectedEntity)?.name ?? "Global (Default)",
        changeType: "Custom field deleted",
        before: `${CUSTOM_TYPE_LABELS[field.fieldType]}, ${field.requirementType === "always-required" ? "Always Required" : "Optional"}`,
        after: "Deleted",
        changedBy: "Mohanraja Sivakumar",
        reason: "—",
        source: "Manual",
        isHighImpact: true,
        auditId: `FS-AUD-${String(Date.now()).slice(-6)}`,
      }, ...prev]);
    }
    setCustomFields(prev => prev.filter(f => f.id !== id));
  };

  const handleOpenEdit = (cf: CustomField) => {
    setEditingField(cf);
    setEditForm({
      label: cf.label,
      requirementType: cf.requirementType,
      applicableDocumentTypes: cf.applicableDocumentTypes ? [...cf.applicableDocumentTypes] : [...ALL_DOC_TYPES],
      availableRuleTypes: cf.availableRuleTypes ? [...cf.availableRuleTypes] : [],
      visibilityInvoiceDetail: cf.visibilityInvoiceDetail,
      visibilityApproverView: cf.visibilityApproverView,
    });
    setShowEditCustom(true);
  };

  const handleSaveEdit = () => {
    if (!editingField || !editForm.label.trim()) return;
    const prevDocTypes = editingField.applicableDocumentTypes ?? [...ALL_DOC_TYPES];
    const docChanged = JSON.stringify([...editForm.applicableDocumentTypes].sort()) !== JSON.stringify([...prevDocTypes].sort());
    const reqChanged = editForm.requirementType !== editingField.requirementType;
    const newDocSummary = editForm.applicableDocumentTypes.length === DOCUMENT_TYPES.length
      ? "All document types"
      : editForm.applicableDocumentTypes.map(v => DOCUMENT_TYPES.find(d => d.value === v)?.label).filter(Boolean).join(", ");
    const oldDocSummary = prevDocTypes.length === DOCUMENT_TYPES.length
      ? "All document types"
      : prevDocTypes.map(v => DOCUMENT_TYPES.find(d => d.value === v)?.label).filter(Boolean).join(", ");
    setCustomFields(prev => prev.map(cf =>
      cf.id === editingField.id ? {
        ...cf,
        label: editForm.label,
        requirementType: editForm.requirementType,
        applicableDocumentTypes: [...editForm.applicableDocumentTypes],
        availableRuleTypes: editForm.availableRuleTypes.length > 0 ? [...editForm.availableRuleTypes] : undefined,
        visibilityInvoiceDetail: editForm.visibilityInvoiceDetail,
        visibilityApproverView: editForm.visibilityApproverView,
      } : cf
    ));
    setAuditEntries(prev => [{
      id: `aud_edit_${Date.now()}`,
      timestamp: new Date(),
      fieldLabel: editForm.label,
      fieldName: editingField.name,
      fieldGroup: "Custom Fields",
      scope: availableEntities.find(e => e.id === selectedEntity)?.name ?? "Global (Default)",
      changeType: "Custom field updated",
      before: `${editingField.label}, ${REQUIREMENT_LABELS[editingField.requirementType]}, ${oldDocSummary}`,
      after: `${editForm.label}, ${REQUIREMENT_LABELS[editForm.requirementType]}, ${newDocSummary}`,
      changedBy: "Mohanraja Sivakumar",
      reason: "—",
      source: "Manual",
      isHighImpact: reqChanged || docChanged,
      auditId: `FS-AUD-${String(Date.now()).slice(-6)}`,
    }, ...prev]);
    setShowEditCustom(false);
    setEditingField(null);
    toast({ title: "Custom field updated.", duration: 3000 });
  };

  const handleOpenDelete = (cf: CustomField) => {
    setDeletingField(cf);
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = () => {
    if (!deletingField) return;
    handleDeleteCustomField(deletingField.id);
    setShowDeleteDialog(false);
    setDeletingField(null);
    toast({ title: "Custom field deleted.", duration: 3000 });
  };

  // ── Render: field table ──────────────────────────────────────────────────────

  const renderSystemRow = (field: SystemField) => {
    const config = fieldConfigs[field.id];
    if (!config) return null;
    const isModified = modifiedFieldIds.has(field.id);
    return (
      <TableRow key={field.id} data-testid={`row-field-${field.id}`} className={cn("group", isModified && "bg-amber-50/60 dark:bg-amber-950/20")}>
        <TableCell className="w-8">
          <Lock className="h-3.5 w-3.5 text-muted-foreground/40" />
        </TableCell>
        <TableCell>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              className="font-medium text-sm text-left hover:text-primary transition-colors"
              onClick={() => { setSelectedField(field); setShowDetailDialog(true); }}
              data-testid={`button-detail-${field.id}`}
            >
              {field.label}
            </button>
            {field.isSensitive && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <span><ShieldAlert className="h-3.5 w-3.5 text-amber-500" /></span>
                </TooltipTrigger>
                <TooltipContent side="top"><p className="text-xs">Sensitive field — masked by default</p></TooltipContent>
              </Tooltip>
            )}
            {isModified && <Badge className="text-[9px] px-1.5 py-0 bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-300 dark:border-amber-700">Modified</Badge>}
          </div>
          {field.conditionalNote && (
            <p className="text-[11px] text-blue-600 dark:text-blue-400 mt-0.5 flex items-center gap-1">
              <Info className="h-3 w-3 shrink-0" /> Condition managed by invoice type.
            </p>
          )}
        </TableCell>
        <TableCell>
          <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">{field.name}</code>
        </TableCell>
        <TableCell>
          <div className="flex flex-col gap-1">
            <TypeBadge type={field.fieldType} />
            {field.lookupSource && (
              <span className="text-[10px] text-muted-foreground">{field.lookupSource}</span>
            )}
          </div>
        </TableCell>
        <TableCell>
          {field.canEditRequirement ? (
            <Select value={config.requirementType} onValueChange={(v: RequirementType) => handleRequirementChange(field.id, v)} data-testid={`select-req-${field.id}`}>
              <SelectTrigger className="h-7 w-[155px] text-xs border-0 bg-transparent p-0 focus:ring-0 shadow-none">
                <div className="flex items-center"><RequirementBadge type={config.requirementType} /></div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="always-required"><RequirementBadge type="always-required" /></SelectItem>
                {fieldSupportsConditionalRequirement(field) && (
                  <SelectItem value="conditionally-required"><RequirementBadge type="conditionally-required" /></SelectItem>
                )}
                <SelectItem value="optional"><RequirementBadge type="optional" /></SelectItem>
              </SelectContent>
            </Select>
          ) : (
            <RequirementBadge type={config.requirementType} locked />
          )}
        </TableCell>
        <TableCell>
          <div className="flex flex-col gap-1.5">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <Checkbox
                checked={config.visibilityInvoiceDetail}
                disabled={!field.canEditVisibility || config.requirementType === "system-required"}
                onCheckedChange={v => handleVisibilityChange(field.id, "visibilityInvoiceDetail", !!v)}
                className="h-3.5 w-3.5"
                data-testid={`check-inv-detail-${field.id}`}
              />
              <span className="text-[11px] text-muted-foreground">Invoice Detail</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <Checkbox
                checked={config.visibilityApproverView}
                disabled={!field.canEditVisibility || !config.visibilityInvoiceDetail}
                onCheckedChange={v => handleVisibilityChange(field.id, "visibilityApproverView", !!v)}
                className="h-3.5 w-3.5"
                data-testid={`check-approver-view-${field.id}`}
              />
              <span className="text-[11px] text-muted-foreground">Approver View</span>
            </label>
          </div>
        </TableCell>
        <TableCell className="text-xs text-muted-foreground">
          {field.maxLength ? field.maxLength : "—"}
        </TableCell>
        <TableCell className="min-w-[260px]">
          {field.helpText ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-xs text-muted-foreground line-clamp-2 cursor-default block">{field.helpText}</span>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-[360px]">
                <p className="text-xs leading-relaxed">{field.helpText}</p>
              </TooltipContent>
            </Tooltip>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          )}
        </TableCell>
        <TableCell className="text-right">
          <Button variant="ghost" size="icon" onClick={() => { setSelectedField(field); setShowDetailDialog(true); }} data-testid={`button-view-${field.id}`}>
            <Info className="h-4 w-4" />
          </Button>
        </TableCell>
      </TableRow>
    );
  };

  const renderFieldTable = (fields: SystemField[], title: string, description: string) => (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-8"></TableHead>
                <TableHead className="min-w-[220px] w-[220px]">Display Name</TableHead>
                <TableHead className="min-w-[150px] w-[150px]">
                  <div className="flex items-center gap-1.5">
                    Field Name
                    <Tooltip>
                      <TooltipTrigger asChild><HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" /></TooltipTrigger>
                      <TooltipContent side="top" className="max-w-[220px]"><p className="text-xs">Unique system ID (snake_case) used for API and Business Rules. Map to ERP in Integrations.</p></TooltipContent>
                    </Tooltip>
                  </div>
                </TableHead>
                <TableHead className="min-w-[140px] w-[140px]">Field Type</TableHead>
                <TableHead className="min-w-[150px] w-[150px]">Requirement</TableHead>
                <TableHead className="min-w-[120px] w-[120px]">
                  <div className="flex items-center gap-1.5">
                    Visibility
                    <Tooltip>
                      <TooltipTrigger asChild><HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" /></TooltipTrigger>
                      <TooltipContent side="top" className="max-w-[260px]"><p className="text-xs">Visibility controls whether this field appears on the Invoice Detail page and/or Approver View. It does not disable validation, matching, posting, or audit behavior.</p></TooltipContent>
                    </Tooltip>
                  </div>
                </TableHead>
                <TableHead className="w-20 shrink-0">Max Len</TableHead>
                <TableHead className="min-w-[200px]">Description</TableHead>
                <TableHead className="w-16 text-right shrink-0">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fields.map(f => renderSystemRow(f))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );

  // ── Main render ──────────────────────────────────────────────────────────────

  return (
    <div className="space-y-5" data-testid="page-field-settings">
      <SettingsBreadcrumb items={[{ label: "Field Settings" }]} />

      {/* Page header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold">Field Settings</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Configure invoice header, line item, tax, and custom fields used across invoice capture, review, approval, and posting.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Label htmlFor="entity-select" className="text-sm text-muted-foreground whitespace-nowrap">Configure for:</Label>
          <Select value={selectedEntity} onValueChange={handleEntityChange}>
            <SelectTrigger id="entity-select" className="w-[220px]" data-testid="select-entity-scope">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {availableEntities.map(e => (
                <SelectItem key={e.id} value={e.id} data-testid={`option-entity-${e.id}`}>
                  <div className="flex items-center gap-2">
                    {e.type === "global" ? <Globe className="h-4 w-4 text-muted-foreground" /> : <Building2 className="h-4 w-4 text-muted-foreground" />}
                    {e.name}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={handleDiscard} disabled={!isDirty} data-testid="button-discard">
            <RotateCcw className="h-4 w-4 mr-1.5" /> Discard Changes
          </Button>
          <Button size="sm" onClick={() => setShowReviewModal(true)} disabled={!isDirty} data-testid="button-save">
            <Save className="h-4 w-4 mr-1.5" /> Save Changes
          </Button>
        </div>
      </div>

      {/* Entity info banner */}
      {selectedEntity !== "global" && (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            Configuring field settings for <strong>{availableEntities.find(e => e.id === selectedEntity)?.name}</strong>. Settings inherit from Global and can be overridden at the company code level.
          </AlertDescription>
        </Alert>
      )}

      {/* Sticky unsaved changes bar */}
      {isDirty && (
        <div className="sticky top-0 z-50 flex items-center justify-between gap-3 rounded-md border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 px-4 py-2.5 shadow-sm" data-testid="bar-unsaved-changes">
          <div className="flex items-center gap-2 text-sm text-amber-800 dark:text-amber-300">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>You have unsaved field setting changes. <span className="font-medium">{changes.length} change{changes.length !== 1 ? "s" : ""} pending.</span></span>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" className="border-amber-400 dark:border-amber-700 text-amber-800 dark:text-amber-300" onClick={() => setShowReviewModal(true)} data-testid="button-review-changes">
              Review Changes
            </Button>
          </div>
        </div>
      )}

      {/* Auto-converted fields notice */}
      {AUTO_CONVERTED_FIELD_LABELS.length > 0 && (
        <Alert className="border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30">
          <Info className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          <AlertDescription className="text-xs text-amber-800 dark:text-amber-300">
            <span className="font-medium">Requirement adjusted: </span>
            Conditionally Required is only available for predefined system fields with known business conditions.
            The following fields have been changed to Optional: <span className="font-medium">{AUTO_CONVERTED_FIELD_LABELS.join(", ")}</span>.
          </AlertDescription>
        </Alert>
      )}

      {/* Business Rules helper */}
      <Alert className="border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/20 py-2.5">
        <Info className="h-4 w-4 text-blue-500 dark:text-blue-400" />
        <AlertDescription className="text-xs text-blue-800 dark:text-blue-300">
          Advanced field validation and missing-field outcomes are managed in{" "}
          <span className="font-medium">Business Rules → Data Quality</span>.
          Field Settings controls visibility and basic requirement only.
        </AlertDescription>
      </Alert>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-4">
        <TabsList>
          <TabsTrigger value="header" className="gap-2" data-testid="tab-header-fields">
            <FileText className="h-4 w-4" /> Header Fields
            <Badge variant="secondary" className="ml-1 text-[10px] px-1.5">{HEADER_SYSTEM_FIELDS.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="line" className="gap-2" data-testid="tab-line-fields">
            <List className="h-4 w-4" /> Line Item Fields
            <Badge variant="secondary" className="ml-1 text-[10px] px-1.5">{LINE_SYSTEM_FIELDS.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="tax" className="gap-2" data-testid="tab-tax-fields">
            <ReceiptText className="h-4 w-4" /> Tax Fields
            <Badge variant="secondary" className="ml-1 text-[10px] px-1.5">{TAX_SYSTEM_FIELDS.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="other-charges" className="gap-2" data-testid="tab-other-charges-fields">
            <DollarSign className="h-4 w-4" /> Other Charges Fields
            <Badge variant="secondary" className="ml-1 text-[10px] px-1.5">{OTHER_CHARGES_SYSTEM_FIELDS.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="custom" className="gap-2" data-testid="tab-custom-fields">
            <Settings2 className="h-4 w-4" /> Custom Fields
            {customFields.length > 0 && <Badge variant="secondary" className="ml-1 text-[10px] px-1.5">{customFields.length}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="audit" className="gap-2" data-testid="tab-audit-trail">
            <History className="h-4 w-4" /> Audit Trail
            <Badge variant="secondary" className="ml-1 text-[10px] px-1.5">{auditEntries.length}</Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="header">
          {renderFieldTable(HEADER_SYSTEM_FIELDS, "Invoice Header Fields", "Fields that appear at the invoice level: document identity, dates, amounts, supplier, and workflow fields.")}
        </TabsContent>

        <TabsContent value="line">
          {renderFieldTable(LINE_SYSTEM_FIELDS, "Invoice Line Item Fields", "Fields that appear per line row: descriptions, quantities, amounts, coding, matching, and allocation fields.")}
        </TabsContent>

        <TabsContent value="tax">
          {renderFieldTable(TAX_SYSTEM_FIELDS, "Tax Fields", "Invoice-level and withholding tax fields supporting NA, EMEA, DACH, and APAC tax scenarios.")}
        </TabsContent>

        <TabsContent value="other-charges">
          {renderFieldTable(OTHER_CHARGES_SYSTEM_FIELDS, "Header-Level Other Charges Fields", "Fields used to capture invoice-level charges such as shipping, handling, freight, duties, insurance, surcharges, and miscellaneous fees. Line-level charges are managed through Line Item Type.")}
        </TabsContent>

        <TabsContent value="custom" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <CardTitle className="text-base">Custom Fields</CardTitle>
                  <CardDescription>Organisation-specific fields for invoice capture, review, and rules. Field Name is locked after creation.</CardDescription>
                </div>
                <Button size="sm" onClick={() => setShowAddCustom(true)} data-testid="button-add-custom-field">
                  <Plus className="h-4 w-4 mr-1.5" /> Add Custom Field
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {customFields.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-14 text-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                    <Settings2 className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">No custom fields yet.</p>
                    <p className="text-sm text-muted-foreground mt-1">Create custom fields to capture organisation-specific invoice data.</p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => setShowAddCustom(true)} data-testid="button-add-custom-empty">
                    <Plus className="h-4 w-4 mr-1.5" /> Add Custom Field
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="min-w-[180px]">Display Name</TableHead>
                        <TableHead className="min-w-[140px]">Field Name</TableHead>
                        <TableHead className="w-28">Object</TableHead>
                        <TableHead className="min-w-[160px]">Applies To</TableHead>
                        <TableHead className="min-w-[110px]">Type</TableHead>
                        <TableHead className="min-w-[150px]">Requirement</TableHead>
                        <TableHead className="min-w-[120px]">Visibility</TableHead>
                        <TableHead className="min-w-[180px]">Description</TableHead>
                        <TableHead className="w-16 text-right shrink-0">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {customFields.map(cf => {
                        const docTypes = cf.applicableDocumentTypes ?? ALL_DOC_TYPES;
                        const allTypes = docTypes.length === DOCUMENT_TYPES.length;
                        const docLabel = allTypes
                          ? "All types"
                          : docTypes.map(v => DOCUMENT_TYPES.find(d => d.value === v)?.label).filter(Boolean).join(", ");
                        return (
                        <TableRow key={cf.id} data-testid={`row-custom-${cf.id}`}>
                          <TableCell>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-medium text-sm">{cf.label}</span>
                              <Badge variant="outline" className="text-[10px] px-1.5 py-0">Custom</Badge>
                              {!cf.isActive && <Badge variant="secondary" className="text-[10px] px-1.5 py-0">Inactive</Badge>}
                            </div>
                          </TableCell>
                          <TableCell><code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">{cf.name}</code></TableCell>
                          <TableCell><Badge variant="outline" className="text-xs">{OBJECT_LABELS[cf.object] ?? cf.object}</Badge></TableCell>
                          <TableCell>
                            {allTypes ? (
                              <span className="text-xs text-muted-foreground">All document types</span>
                            ) : (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span className="text-xs text-muted-foreground cursor-default line-clamp-2">{docLabel}</span>
                                </TooltipTrigger>
                                <TooltipContent side="top" className="max-w-[260px]">
                                  <p className="text-xs leading-relaxed">{docLabel}</p>
                                </TooltipContent>
                              </Tooltip>
                            )}
                          </TableCell>
                          <TableCell><TypeBadge type={cf.fieldType} /></TableCell>
                          <TableCell><RequirementBadge type={cf.requirementType} /></TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1">
                              <span className="text-[11px] flex items-center gap-1 text-muted-foreground">
                                {cf.visibilityInvoiceDetail ? <Eye className="h-3 w-3 text-green-600" /> : <Eye className="h-3 w-3 opacity-30" />} Invoice Detail
                              </span>
                              <span className="text-[11px] flex items-center gap-1 text-muted-foreground">
                                {cf.visibilityApproverView ? <Eye className="h-3 w-3 text-green-600" /> : <Eye className="h-3 w-3 opacity-30" />} Approver View
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="min-w-[180px]">
                            {cf.helpText ? (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span className="text-xs text-muted-foreground line-clamp-2 cursor-default block">{cf.helpText}</span>
                                </TooltipTrigger>
                                <TooltipContent side="top" className="max-w-[360px]">
                                  <p className="text-xs leading-relaxed">{cf.helpText}</p>
                                </TooltipContent>
                              </Tooltip>
                            ) : (
                              <span className="text-xs text-muted-foreground">—</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(cf)} data-testid={`button-edit-custom-${cf.id}`}>
                                <Pencil className="h-4 w-4 text-muted-foreground" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => handleOpenDelete(cf)} data-testid={`button-delete-custom-${cf.id}`}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
          <Alert className="bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900">
            <Info className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <AlertDescription className="text-xs text-blue-800 dark:text-blue-300">
              Custom fields support internal processing and extraction. ERP posting of custom field values is currently supported only for OpenAPI and File-based (FBDI) integrations.
            </AlertDescription>
          </Alert>
        </TabsContent>

        {/* ── Audit Trail Tab ────────────────────────────────────────────────── */}
        <TabsContent value="audit" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    <History className="h-4 w-4 text-muted-foreground" />
                    Field Settings Audit Trail
                  </CardTitle>
                  <CardDescription>Track configuration changes to invoice fields, visibility, requirements, and custom fields.</CardDescription>
                </div>
                <Button size="sm" variant="outline" data-testid="button-export-audit">
                  <Download className="h-4 w-4 mr-1.5" /> Export Audit Trail
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Filter bar */}
              <div className="flex items-center gap-2 flex-wrap">
                <div className="relative flex-1 min-w-[180px]">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                  <Input
                    placeholder="Search field, user, change type…"
                    value={auditSearch}
                    onChange={e => setAuditSearch(e.target.value)}
                    className="pl-8 h-8 text-sm"
                    data-testid="input-audit-search"
                  />
                </div>
                <Select value={auditScopeFilter} onValueChange={setAuditScopeFilter} data-testid="select-audit-scope">
                  <SelectTrigger className="h-8 text-xs w-[160px]"><SelectValue placeholder="Scope" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Scopes</SelectItem>
                    <SelectItem value="global">Global Default</SelectItem>
                    <SelectItem value="entity">Entity-specific</SelectItem>
                    {availableEntities.filter(e => e.type === "company_code").map(e => (
                      <SelectItem key={e.id} value={e.name}>{e.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={auditGroupFilter} onValueChange={setAuditGroupFilter} data-testid="select-audit-group">
                  <SelectTrigger className="h-8 text-xs w-[160px]"><SelectValue placeholder="Field Group" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Field Groups</SelectItem>
                    <SelectItem value="Header Fields">Header Fields</SelectItem>
                    <SelectItem value="Line Item Fields">Line Item Fields</SelectItem>
                    <SelectItem value="Tax Fields">Tax Fields</SelectItem>
                    <SelectItem value="Other Charges Fields">Other Charges Fields</SelectItem>
                    <SelectItem value="Custom Fields">Custom Fields</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={auditChangeTypeFilter} onValueChange={setAuditChangeTypeFilter} data-testid="select-audit-change-type">
                  <SelectTrigger className="h-8 text-xs w-[185px]"><SelectValue placeholder="Change Type" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Change Types</SelectItem>
                    <SelectItem value="Requirement changed">Requirement changed</SelectItem>
                    <SelectItem value="Visibility changed">Visibility changed</SelectItem>
                    <SelectItem value="Max length changed">Max length changed</SelectItem>
                    <SelectItem value="Custom field created">Custom field created</SelectItem>
                    <SelectItem value="Custom field updated">Custom field updated</SelectItem>
                    <SelectItem value="Custom field deleted">Custom field deleted</SelectItem>
                    <SelectItem value="Scope override changed">Scope override changed</SelectItem>
                    <SelectItem value="System normalization">System normalization</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={auditDateFilter} onValueChange={setAuditDateFilter} data-testid="select-audit-date">
                  <SelectTrigger className="h-8 text-xs w-[130px]"><SelectValue placeholder="Date Range" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Time</SelectItem>
                    <SelectItem value="7d">Last 7 days</SelectItem>
                    <SelectItem value="30d">Last 30 days</SelectItem>
                    <SelectItem value="90d">Last 90 days</SelectItem>
                  </SelectContent>
                </Select>
                {(auditSearch || auditScopeFilter !== "all" || auditGroupFilter !== "all" || auditChangeTypeFilter !== "all" || auditDateFilter !== "all") && (
                  <Button size="sm" variant="ghost" className="h-8 text-xs px-2" onClick={() => { setAuditSearch(""); setAuditScopeFilter("all"); setAuditGroupFilter("all"); setAuditChangeTypeFilter("all"); setAuditDateFilter("all"); }} data-testid="button-clear-audit-filters">
                    <X className="h-3 w-3 mr-1" /> Clear
                  </Button>
                )}
              </div>

              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  Showing <span className="font-medium text-foreground">{filteredAuditEntries.length}</span> of <span className="font-medium text-foreground">{auditEntries.length}</span> entries
                </p>
              </div>

              {/* Table */}
              {filteredAuditEntries.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
                  <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                    <History className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">
                      {auditEntries.length === 0 ? "No field setting changes yet" : "No entries match your filters"}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {auditEntries.length === 0
                        ? "Changes to field requirements, visibility, custom fields, and scope overrides will appear here after they are saved."
                        : "Try adjusting your search or filters."}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="min-w-[130px] w-[130px]">
                          <div className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />Date / Time</div>
                        </TableHead>
                        <TableHead className="min-w-[150px]">Field</TableHead>
                        <TableHead className="min-w-[120px]">Field Group</TableHead>
                        <TableHead className="min-w-[140px]">Scope</TableHead>
                        <TableHead className="min-w-[160px]">Change Type</TableHead>
                        <TableHead className="min-w-[110px]">Before</TableHead>
                        <TableHead className="min-w-[110px]">After</TableHead>
                        <TableHead className="min-w-[140px]">Changed By</TableHead>
                        <TableHead className="min-w-[180px]">Reason</TableHead>
                        <TableHead className="min-w-[80px]">Source</TableHead>
                        <TableHead className="w-20 text-right shrink-0">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredAuditEntries.map(entry => (
                        <TableRow key={entry.id} data-testid={`row-audit-${entry.id}`} className={cn(entry.isHighImpact && "bg-rose-50/40 dark:bg-rose-950/10")}>
                          <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                            {formatAuditTs(entry.timestamp)}
                          </TableCell>
                          <TableCell>
                            <div>
                              <div className="flex items-center gap-1.5">
                                {entry.isHighImpact && (
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <AlertTriangle className="h-3 w-3 text-rose-500 shrink-0" />
                                    </TooltipTrigger>
                                    <TooltipContent side="top"><p className="text-xs">High-impact change</p></TooltipContent>
                                  </Tooltip>
                                )}
                                <span className="font-medium text-sm">{entry.fieldLabel}</span>
                              </div>
                              <code className="text-[10px] text-muted-foreground font-mono">{entry.fieldName}</code>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="text-[10px] font-normal whitespace-nowrap">{entry.fieldGroup}</Badge>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {entry.scope === "Global (Default)" ? (
                              <span className="flex items-center gap-1"><Globe className="h-3 w-3 shrink-0" />{entry.scope}</span>
                            ) : (
                              <span className="flex items-center gap-1"><Building2 className="h-3 w-3 shrink-0" />{entry.scope}</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <span className={cn("text-xs font-medium",
                              entry.changeType === "Custom field deleted" && "text-destructive",
                              entry.changeType === "Custom field created" && "text-green-700 dark:text-green-400",
                              entry.changeType === "System normalization" && "text-muted-foreground",
                            )}>
                              {entry.changeType}
                            </span>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground max-w-[110px]">
                            <span className="line-clamp-2">{entry.before}</span>
                          </TableCell>
                          <TableCell className="text-xs font-medium max-w-[110px]">
                            <span className={cn("line-clamp-2", entry.after === "Deleted" && "text-destructive")}>
                              {entry.after}
                            </span>
                          </TableCell>
                          <TableCell className="text-xs">
                            <div className="flex items-center gap-1.5">
                              {entry.changedBy === "System" ? (
                                <Badge variant="outline" className="text-[9px] px-1 py-0">System</Badge>
                              ) : (
                                <span>{entry.changedBy}</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground max-w-[180px]">
                            <span className="line-clamp-2">{entry.reason}</span>
                          </TableCell>
                          <TableCell>
                            <Badge variant={entry.source === "System" ? "secondary" : "outline"} className="text-[9px] px-1.5 py-0 whitespace-nowrap">
                              {entry.source}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 text-xs px-2"
                              onClick={() => { setSelectedAuditEntry(entry); setShowAuditDetail(true); }}
                              data-testid={`button-audit-detail-${entry.id}`}
                            >
                              View
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ── Navigation Guard Dialog ─────────────────────────────────────────── */}
      <Dialog open={showNavGuard} onOpenChange={setShowNavGuard}>
        <DialogContent className="max-w-md" data-testid="dialog-nav-guard">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-amber-500" /> Unsaved Changes</DialogTitle>
            <DialogDescription>You have unsaved field setting changes. Save or discard them before continuing.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => { setShowNavGuard(false); setPendingTab(null); setPendingEntity(null); }} data-testid="button-nav-stay">Stay</Button>
            <Button variant="ghost" onClick={handleNavGuardDiscard} data-testid="button-nav-discard">Discard Changes</Button>
            <Button onClick={handleNavGuardSaveAndContinue} data-testid="button-nav-save-continue">Save and Continue</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Review Changes Modal ─────────────────────────────────────────────── */}
      <Dialog open={showReviewModal} onOpenChange={setShowReviewModal}>
        <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col" data-testid="dialog-review-changes">
          <DialogHeader>
            <DialogTitle>Review Field Setting Changes</DialogTitle>
            <DialogDescription>Review the following changes before saving. These changes will affect invoice capture, validation, and display behavior.</DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto space-y-4 py-2">
            {changes.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No changes to review.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Field</TableHead>
                    <TableHead>Setting</TableHead>
                    <TableHead>Before</TableHead>
                    <TableHead>After</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {changes.map((c, i) => (
                    <TableRow key={i} className={c.isHighImpact ? "bg-rose-50/50 dark:bg-rose-950/20" : undefined}>
                      <TableCell className="font-medium text-sm">
                        <div className="flex items-center gap-1.5">
                          {c.fieldLabel}
                          {c.isHighImpact && <Tooltip><TooltipTrigger asChild><AlertTriangle className="h-3.5 w-3.5 text-rose-500 cursor-help" /></TooltipTrigger><TooltipContent side="top"><p className="text-xs">High-impact change — reason required</p></TooltipContent></Tooltip>}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{c.settingLabel}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{c.before}</TableCell>
                      <TableCell className="text-sm font-medium">{c.after}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
            {hasHighImpact && (
              <div className="space-y-2 pt-2 border-t">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-rose-500" />
                  <Label htmlFor="review-reason" className="font-medium text-sm">Reason for change <span className="text-rose-500">*</span></Label>
                </div>
                <p className="text-xs text-muted-foreground">One or more changes above are high-impact (requirement type, visibility, or max length). Please provide a reason for audit logging.</p>
                <Textarea id="review-reason" placeholder="Enter reason for change..." value={reviewReason} onChange={e => setReviewReason(e.target.value)} className="min-h-[80px]" data-testid="textarea-review-reason" />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowReviewModal(false)} data-testid="button-cancel-review">Cancel</Button>
            <Button onClick={handleSave} disabled={changes.length === 0 || (hasHighImpact && !reviewReason.trim())} data-testid="button-confirm-save">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Field Detail Dialog ──────────────────────────────────────────────── */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto" data-testid="dialog-field-detail">
          {selectedField && (() => {
            const cfg = fieldConfigs[selectedField.id];
            return (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    {selectedField.label}
                    <Badge variant="secondary" className="text-[10px]">System</Badge>
                    {selectedField.isSensitive && <Badge className="text-[10px] bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200">Sensitive</Badge>}
                  </DialogTitle>
                  <DialogDescription>Full metadata for this system field. Requirement and visibility can be edited where allowed.</DialogDescription>
                </DialogHeader>
                <div className="space-y-3 py-2">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div><p className="text-xs text-muted-foreground mb-1">Field Name / API Name</p><code className="font-mono text-xs bg-muted px-2 py-1 rounded block">{selectedField.name}</code></div>
                    <div><p className="text-xs text-muted-foreground mb-1">Field Type</p><TypeBadge type={selectedField.fieldType} /></div>
                    {selectedField.lookupSource && <div><p className="text-xs text-muted-foreground mb-1">Lookup Source</p><span className="text-sm">{selectedField.lookupSource}</span></div>}
                    {selectedField.maxLength && <div><p className="text-xs text-muted-foreground mb-1">Max Length</p><span className="text-sm font-mono">{selectedField.maxLength} chars</span></div>}
                    <div><p className="text-xs text-muted-foreground mb-1">User Editable</p><span className="text-sm">{selectedField.isEditable ? "Yes" : "No — system-managed"}</span></div>
                    <div><p className="text-xs text-muted-foreground mb-1">Sensitive</p><span className="text-sm">{selectedField.isSensitive ? "Yes — masked by default" : "No"}</span></div>
                  </div>
                  {selectedField.helpText && <div><p className="text-xs text-muted-foreground mb-1">Field Description</p><p className="text-sm text-muted-foreground bg-muted/50 rounded px-3 py-2">{selectedField.helpText}</p></div>}
                  {selectedField.conditionalNote && <div className="flex items-start gap-2 text-sm text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded px-3 py-2"><Info className="h-4 w-4 mt-0.5 shrink-0" /><span>{selectedField.conditionalNote}</span></div>}
                  <Separator />
                  <div className="space-y-2">
                    <p className="text-xs font-medium mb-2">Requirement</p>
                    {cfg && selectedField.canEditRequirement ? (
                      <Select value={cfg.requirementType} onValueChange={(v: RequirementType) => handleRequirementChange(selectedField.id, v)}>
                        <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="always-required">Always Required</SelectItem>
                          {fieldSupportsConditionalRequirement(selectedField) && (
                            <SelectItem value="conditionally-required">Conditionally Required</SelectItem>
                          )}
                          <SelectItem value="optional">Optional</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : cfg ? <RequirementBadge type={cfg.requirementType} locked /> : null}
                    {cfg?.requirementType === "conditionally-required" && selectedField.conditionalNote && (
                      <div className="text-xs space-y-1 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded px-3 py-2">
                        <p className="font-medium text-blue-800 dark:text-blue-300">Predefined Condition</p>
                        <p className="text-blue-700 dark:text-blue-400">{selectedField.conditionalNote}</p>
                        <p className="text-blue-600/70 dark:text-blue-500/70 italic">Condition Source: System-defined</p>
                      </div>
                    )}
                    {selectedField.canEditRequirement && !fieldSupportsConditionalRequirement(selectedField) && (
                      <p className="text-[11px] text-muted-foreground">Conditionally Required is only available for predefined system fields with known business conditions.</p>
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-medium mb-2">Visibility</p>
                    <div className="flex flex-col gap-2">
                      {cfg && (
                        <>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <Checkbox checked={cfg.visibilityInvoiceDetail} disabled={!selectedField.canEditVisibility || cfg.requirementType === "system-required"} onCheckedChange={v => handleVisibilityChange(selectedField.id, "visibilityInvoiceDetail", !!v)} />
                            <span className="text-sm">Invoice Detail</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <Checkbox checked={cfg.visibilityApproverView} disabled={!selectedField.canEditVisibility || !cfg.visibilityInvoiceDetail} onCheckedChange={v => handleVisibilityChange(selectedField.id, "visibilityApproverView", !!v)} />
                            <span className="text-sm">Approver View</span>
                          </label>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowDetailDialog(false)} data-testid="button-close-detail">Close</Button>
                </DialogFooter>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* ── Add Custom Field Dialog ──────────────────────────────────────────── */}
      <Dialog open={showAddCustom} onOpenChange={setShowAddCustom}>
        <DialogContent className="max-w-xl max-h-[92vh] overflow-y-auto" data-testid="dialog-add-custom">
          <DialogHeader>
            <DialogTitle>Add Custom Field</DialogTitle>
            <DialogDescription>Create a new custom field. Field Name is locked after creation and cannot be changed.</DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-2">

            {/* Section 1 — Field Identity */}
            <div className="space-y-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Field Identity</p>
              <div className="space-y-2">
                <Label htmlFor="cf-label">Display Name <span className="text-destructive">*</span></Label>
                <Input id="cf-label" value={newField.label} onChange={e => setNewField({ ...newField, label: e.target.value, name: toSnakeCase(e.target.value) })} placeholder="e.g., Project Code" data-testid="input-cf-label" />
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="cf-name">Field Name / API Name <span className="text-destructive">*</span></Label>
                  <Tooltip><TooltipTrigger asChild><HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" /></TooltipTrigger><TooltipContent side="top" className="max-w-[220px]"><p className="text-xs">Auto-generated from Display Name. Locked after creation. snake_case only.</p></TooltipContent></Tooltip>
                </div>
                <Input id="cf-name" value={newField.name} onChange={e => setNewField({ ...newField, name: toSnakeCase(e.target.value) })} className="font-mono" placeholder="e.g., project_code" data-testid="input-cf-name" />
                <p className="text-xs text-muted-foreground">Lowercase letters, numbers, underscores only.</p>
              </div>
              <div className="space-y-2">
                <Label>Field Object</Label>
                <Select value={newField.object} onValueChange={(v: CustomFieldObject) => setNewField({ ...newField, object: v })} data-testid="select-cf-object">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="header">Header</SelectItem>
                    <SelectItem value="line">Line Item</SelectItem>
                    <SelectItem value="tax">Tax</SelectItem>
                    <SelectItem value="other_charges">Other Charges</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            {/* Section 2 — Applicability */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Applicability</p>
                <Tooltip>
                  <TooltipTrigger asChild><HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" /></TooltipTrigger>
                  <TooltipContent side="top" className="max-w-[280px]"><p className="text-xs">The field will only appear on invoices of the selected document types. Business Rules using this field will also be limited to those types.</p></TooltipContent>
                </Tooltip>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Applicable Document Types <span className="text-destructive">*</span></Label>
                  <div className="flex gap-1">
                    <Button type="button" variant="ghost" size="sm" className="h-6 text-xs px-2" onClick={() => setNewField({ ...newField, applicableDocumentTypes: [...ALL_DOC_TYPES] })} data-testid="button-cf-doctype-all">Select All</Button>
                    <Button type="button" variant="ghost" size="sm" className="h-6 text-xs px-2" onClick={() => setNewField({ ...newField, applicableDocumentTypes: [] })} data-testid="button-cf-doctype-clear">Clear</Button>
                  </div>
                </div>
                <div className="rounded-md border p-3 bg-muted/20 grid grid-cols-2 gap-1.5">
                  {DOCUMENT_TYPES.map(dt => {
                    const sel = newField.applicableDocumentTypes.includes(dt.value);
                    return (
                      <label key={dt.value} className="flex items-center gap-2 cursor-pointer py-0.5">
                        <Checkbox checked={sel} onCheckedChange={v => setNewField({ ...newField, applicableDocumentTypes: v ? [...newField.applicableDocumentTypes, dt.value] : newField.applicableDocumentTypes.filter(t => t !== dt.value) })} data-testid={`check-cf-doctype-${dt.value}`} />
                        <span className="text-sm">{dt.label}</span>
                      </label>
                    );
                  })}
                </div>
                {newField.applicableDocumentTypes.length === 0 && (
                  <p className="text-xs text-destructive">Select at least one document type.</p>
                )}
                {newField.applicableDocumentTypes.length > 0 && newField.applicableDocumentTypes.length < DOCUMENT_TYPES.length && (
                  <p className="text-xs text-muted-foreground">Field applies only to: {newField.applicableDocumentTypes.map(v => DOCUMENT_TYPES.find(d => d.value === v)?.label).filter(Boolean).join(", ")}.</p>
                )}
                {newField.applicableDocumentTypes.length === DOCUMENT_TYPES.length && (
                  <p className="text-xs text-muted-foreground">Field applies to all document types.</p>
                )}
              </div>
            </div>

            <Separator />

            {/* Section 3 — Field Behavior */}
            <div className="space-y-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Field Behavior</p>
              <div className="space-y-2">
                <Label>Field Type</Label>
                <Select value={newField.type} onValueChange={(v: CustomFieldType) => {
                  const typeDefaults: Partial<typeof newField> = v === "textarea" ? { maxLength: 1000, decimalPlaces: 0 } : v === "currency" ? { maxLength: 255, decimalPlaces: 2 } : { maxLength: 255, decimalPlaces: 0 };
                  setNewField({ ...newField, type: v, dropdownOptions: "", ...typeDefaults });
                }} data-testid="select-cf-type">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">Text</SelectItem>
                    <SelectItem value="textarea">Long Text</SelectItem>
                    <SelectItem value="number">Number</SelectItem>
                    <SelectItem value="date">Date</SelectItem>
                    <SelectItem value="currency">Amount</SelectItem>
                    <SelectItem value="boolean">Yes/No</SelectItem>
                    <SelectItem value="select">Single Select</SelectItem>
                    <SelectItem value="multiselect">Multi-Select</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {(newField.type === "text" || newField.type === "textarea") && (
                <div className="space-y-2">
                  <Label htmlFor="cf-maxlength">Max Character Length</Label>
                  <Input id="cf-maxlength" type="number" value={newField.maxLength} min={1} max={newField.type === "textarea" ? 10000 : 4000} onChange={e => setNewField({ ...newField, maxLength: parseInt(e.target.value) || (newField.type === "textarea" ? 1000 : 255) })} className="w-32" data-testid="input-cf-maxlength" />
                  <p className="text-xs text-muted-foreground">{newField.type === "text" ? "1–4,000 characters. Default: 255." : "1–10,000 characters. Default: 1,000."}</p>
                </div>
              )}

              {(newField.type === "number" || newField.type === "currency") && (
                <div className="space-y-2">
                  <Label htmlFor="cf-decimal">Decimal Places</Label>
                  <Input id="cf-decimal" type="number" value={newField.decimalPlaces} min={0} max={6} onChange={e => setNewField({ ...newField, decimalPlaces: Math.min(6, Math.max(0, parseInt(e.target.value) || 0)) })} className="w-24" data-testid="input-cf-decimal" />
                  <p className="text-xs text-muted-foreground">{newField.type === "currency" ? "0–6 decimal places. Amount inherits invoice currency." : "0–6 decimal places."}</p>
                </div>
              )}

              {(newField.type === "select" || newField.type === "multiselect") && (() => {
                const validation = newField.dropdownOptions.trim() ? validateDropdownOptions(newField.dropdownOptions) : null;
                return (
                  <div className="space-y-2">
                    <Label>Dropdown Options <span className="text-destructive">*</span></Label>
                    <Textarea value={newField.dropdownOptions} onChange={e => setNewField({ ...newField, dropdownOptions: e.target.value })} placeholder={"Option A\nOption B\nOption C"} className="min-h-[100px] font-mono text-sm" data-testid="textarea-cf-options" />
                    <p className="text-xs text-muted-foreground">One per line or comma-separated. Min 2, max 100 options. Max 100 chars each.</p>
                    {newField.dropdownOptions.trim() && validation?.error && <p className="text-xs text-destructive">{validation.error}</p>}
                    {newField.dropdownOptions.trim() && !validation?.error && validation && <p className="text-xs text-green-700 dark:text-green-400">{validation.options.length} option{validation.options.length !== 1 ? "s" : ""} defined.</p>}
                  </div>
                );
              })()}

              <div className="space-y-2">
                <Label htmlFor="cf-help">Field Description</Label>
                <Input id="cf-help" value={newField.helpText} onChange={e => setNewField({ ...newField, helpText: e.target.value })} placeholder="Tooltip shown to users on invoice screen" data-testid="input-cf-help" />
              </div>
            </div>

            <Separator />

            {/* Section 4 — Usage */}
            <div className="space-y-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Usage</p>

              <div className="space-y-2">
                <Label>Requirement</Label>
                <Select value={newField.requirementType} onValueChange={(v: RequirementType) => setNewField({ ...newField, requirementType: v })} data-testid="select-cf-requirement">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="optional">Optional</SelectItem>
                    <SelectItem value="always-required">Always Required</SelectItem>
                  </SelectContent>
                </Select>
                {newField.requirementType === "always-required" && newField.applicableDocumentTypes.length > 0 && newField.applicableDocumentTypes.length < DOCUMENT_TYPES.length && (
                  <p className="text-xs text-muted-foreground">Mandatory only on: {newField.applicableDocumentTypes.map(v => DOCUMENT_TYPES.find(d => d.value === v)?.label).filter(Boolean).join(", ")}.</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Visibility</Label>
                <div className="rounded-md border p-3 bg-muted/20 space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox checked={newField.visibilityInvoiceDetail} onCheckedChange={v => setNewField({ ...newField, visibilityInvoiceDetail: !!v, visibilityApproverView: !!v ? newField.visibilityApproverView : false })} data-testid="check-cf-invoice-detail" />
                    <span className="text-sm">Invoice Detail</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox checked={newField.visibilityApproverView} disabled={!newField.visibilityInvoiceDetail} onCheckedChange={v => setNewField({ ...newField, visibilityApproverView: !!v })} data-testid="check-cf-approver-view" />
                    <span className="text-sm">Approver View</span>
                  </label>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label>Available in Rule Types</Label>
                  <Tooltip><TooltipTrigger asChild><HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" /></TooltipTrigger><TooltipContent side="right" className="max-w-[240px]"><p className="text-xs">Select which Business Rule categories can use this field. If none selected, field will not appear in any rules.</p></TooltipContent></Tooltip>
                </div>
                <div className="rounded-md border p-3 bg-muted/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs ${newField.availableRuleTypes.length === 0 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"}`}>
                      {newField.availableRuleTypes.length === 0 ? "Not visible in any rules" : `${newField.availableRuleTypes.length} of ${RULE_CATEGORIES.length} selected`}
                    </span>
                    <Button type="button" variant="ghost" size="sm" className="h-6 text-xs px-2" onClick={() => setNewField({ ...newField, availableRuleTypes: newField.availableRuleTypes.length === RULE_CATEGORIES.length ? [] : [...RULE_CATEGORIES] })}>
                      {newField.availableRuleTypes.length === RULE_CATEGORIES.length ? "Clear All" : "Select All"}
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {RULE_CATEGORIES.map(cat => {
                      const sel = newField.availableRuleTypes.includes(cat);
                      return (
                        <label key={cat} className={cn("flex items-center gap-2 p-2 rounded-md cursor-pointer text-sm border transition-colors", sel ? "bg-primary/10 border-primary/30" : "border-transparent hover-elevate")}>
                          <Checkbox checked={sel} onCheckedChange={v => setNewField({ ...newField, availableRuleTypes: v ? [...newField.availableRuleTypes, cat] : newField.availableRuleTypes.filter(t => t !== cat) })} />
                        {cat}
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddCustom(false)} data-testid="button-cancel-add-custom">Cancel</Button>
            <Button onClick={handleAddCustomField} disabled={!isAddCustomValid} data-testid="button-submit-add-custom">Add Field</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Edit Custom Field Dialog ─────────────────────────────────────────── */}
      <Dialog open={showEditCustom} onOpenChange={setShowEditCustom}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto" data-testid="dialog-edit-custom">
          <DialogHeader>
            <DialogTitle>Edit Custom Field</DialogTitle>
            <DialogDescription>Update field settings. Field Type and Field Name cannot be changed after creation.</DialogDescription>
          </DialogHeader>
          {editingField && (
            <div className="space-y-4 py-2">
              {/* Field Type — read-only chip */}
              <div className="space-y-2">
                <Label>Field Type</Label>
                <div className="flex items-center gap-2">
                  <TypeBadge type={editingField.fieldType} />
                  <span className="text-xs text-muted-foreground">Cannot be changed after creation</span>
                </div>
              </div>

              {/* Field Name — read-only */}
              <div className="space-y-2">
                <Label>Field Name / API Name</Label>
                <div className="flex items-center gap-2">
                  <code className="font-mono text-xs bg-muted px-2 py-1.5 rounded-md border text-muted-foreground select-all">{editingField.name}</code>
                  <span className="text-xs text-muted-foreground">Locked after creation</span>
                </div>
              </div>

              {/* Display Name — editable */}
              <div className="space-y-2">
                <Label htmlFor="edit-cf-label">Display Name <span className="text-destructive">*</span></Label>
                <Input
                  id="edit-cf-label"
                  value={editForm.label}
                  onChange={e => setEditForm({ ...editForm, label: e.target.value })}
                  placeholder="e.g., Project Code"
                  data-testid="input-edit-cf-label"
                />
              </div>

              <Separator />

              {/* Applicability — editable */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Applicability</p>
                  <Tooltip>
                    <TooltipTrigger asChild><HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" /></TooltipTrigger>
                    <TooltipContent side="top" className="max-w-[280px]"><p className="text-xs">The field will only appear on invoices of the selected document types.</p></TooltipContent>
                  </Tooltip>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Applicable Document Types <span className="text-destructive">*</span></Label>
                    <div className="flex gap-1">
                      <Button type="button" variant="ghost" size="sm" className="h-6 text-xs px-2" onClick={() => setEditForm({ ...editForm, applicableDocumentTypes: [...ALL_DOC_TYPES] })} data-testid="button-edit-doctype-all">Select All</Button>
                      <Button type="button" variant="ghost" size="sm" className="h-6 text-xs px-2" onClick={() => setEditForm({ ...editForm, applicableDocumentTypes: [] })} data-testid="button-edit-doctype-clear">Clear</Button>
                    </div>
                  </div>
                  <div className="rounded-md border p-3 bg-muted/20 grid grid-cols-2 gap-1.5">
                    {DOCUMENT_TYPES.map(dt => {
                      const sel = editForm.applicableDocumentTypes.includes(dt.value);
                      return (
                        <label key={dt.value} className="flex items-center gap-2 cursor-pointer py-0.5">
                          <Checkbox checked={sel} onCheckedChange={v => setEditForm({ ...editForm, applicableDocumentTypes: v ? [...editForm.applicableDocumentTypes, dt.value] : editForm.applicableDocumentTypes.filter(t => t !== dt.value) })} data-testid={`check-edit-doctype-${dt.value}`} />
                          <span className="text-sm">{dt.label}</span>
                        </label>
                      );
                    })}
                  </div>
                  {editForm.applicableDocumentTypes.length === 0 && (
                    <p className="text-xs text-destructive">Select at least one document type.</p>
                  )}
                  {editForm.applicableDocumentTypes.length > 0 && editForm.applicableDocumentTypes.length < DOCUMENT_TYPES.length && (
                    <p className="text-xs text-amber-600 dark:text-amber-400">Changing applicable document types is a high-impact change and will be flagged in Audit Trail.</p>
                  )}
                </div>
              </div>

              <Separator />

              {/* Requirement — editable */}
              <div className="space-y-2">
                <Label>Requirement</Label>
                <Select value={editForm.requirementType} onValueChange={(v: RequirementType) => setEditForm({ ...editForm, requirementType: v })} data-testid="select-edit-cf-requirement">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="optional">Optional</SelectItem>
                    <SelectItem value="always-required">Always Required</SelectItem>
                  </SelectContent>
                </Select>
                {editForm.requirementType !== editingField.requirementType && (
                  <p className="text-xs text-amber-600 dark:text-amber-400">Changing requirement is a high-impact change and will be flagged in Audit Trail.</p>
                )}
              </div>

              {/* Available Rule Types — editable */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label>Available in Rule Types</Label>
                  <Tooltip><TooltipTrigger asChild><HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" /></TooltipTrigger><TooltipContent side="right" className="max-w-[240px]"><p className="text-xs">Select which Business Rule categories can use this field.</p></TooltipContent></Tooltip>
                </div>
                <div className="rounded-md border p-3 bg-muted/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs ${editForm.availableRuleTypes.length === 0 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"}`}>
                      {editForm.availableRuleTypes.length === 0 ? "Not visible in any rules" : `${editForm.availableRuleTypes.length} of ${RULE_CATEGORIES.length} selected`}
                    </span>
                    <Button type="button" variant="ghost" size="sm" className="h-6 text-xs px-2"
                      onClick={() => setEditForm({ ...editForm, availableRuleTypes: editForm.availableRuleTypes.length === RULE_CATEGORIES.length ? [] : [...RULE_CATEGORIES] })}>
                      {editForm.availableRuleTypes.length === RULE_CATEGORIES.length ? "Clear All" : "Select All"}
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {RULE_CATEGORIES.map(cat => {
                      const sel = editForm.availableRuleTypes.includes(cat);
                      return (
                        <label key={cat} className={cn("flex items-center gap-2 p-2 rounded-md cursor-pointer text-sm border transition-colors", sel ? "bg-primary/10 border-primary/30" : "border-transparent hover-elevate")}>
                          <Checkbox checked={sel} onCheckedChange={v => setEditForm({ ...editForm, availableRuleTypes: v ? [...editForm.availableRuleTypes, cat] : editForm.availableRuleTypes.filter(t => t !== cat) })} />
                          {cat}
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Visibility — editable */}
              <div className="space-y-2">
                <Label>Visibility</Label>
                <div className="rounded-md border p-3 bg-muted/20 space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox
                      checked={editForm.visibilityInvoiceDetail}
                      onCheckedChange={v => setEditForm({ ...editForm, visibilityInvoiceDetail: !!v, visibilityApproverView: !!v ? editForm.visibilityApproverView : false })}
                      data-testid="check-edit-cf-invoice-detail"
                    />
                    <span className="text-sm">Invoice Detail</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox
                      checked={editForm.visibilityApproverView}
                      disabled={!editForm.visibilityInvoiceDetail}
                      onCheckedChange={v => setEditForm({ ...editForm, visibilityApproverView: !!v })}
                      data-testid="check-edit-cf-approver-view"
                    />
                    <span className="text-sm">Approver View</span>
                  </label>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditCustom(false)} data-testid="button-cancel-edit-custom">Cancel</Button>
            <Button onClick={handleSaveEdit} disabled={!editForm.label.trim()} data-testid="button-submit-edit-custom">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Delete Confirmation Dialog ────────────────────────────────────────── */}
      {(() => {
        const blockingRules = deletingField ? (MOCK_BLOCKED_FIELD_NAMES[deletingField.name] ?? []) : [];
        const isBlocked = blockingRules.length > 0;
        return (
          <Dialog open={showDeleteDialog} onOpenChange={open => { if (!open) { setShowDeleteDialog(false); setDeletingField(null); } }}>
            <DialogContent className="max-w-md" data-testid="dialog-delete-custom">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  {isBlocked ? (
                    <><ShieldAlert className="h-5 w-5 text-destructive" /> Cannot Delete Field</>
                  ) : (
                    <><Trash2 className="h-5 w-5 text-destructive" /> Delete Custom Field</>
                  )}
                </DialogTitle>
              </DialogHeader>
              {deletingField && (
                <div className="space-y-4 py-1">
                  {isBlocked ? (
                    <>
                      <p className="text-sm text-muted-foreground">
                        <span className="font-medium text-foreground">{deletingField.label}</span> cannot be deleted because it is used in {blockingRules.length} active Business {blockingRules.length === 1 ? "Rule" : "Rules"}.
                      </p>
                      <div className="rounded-md border bg-destructive/5 border-destructive/20 p-3 space-y-2">
                        <p className="text-xs font-medium text-destructive">Rules using this field:</p>
                        <ul className="space-y-1">
                          {blockingRules.map(rule => (
                            <li key={rule} className="text-sm flex items-center gap-2">
                              <span className="h-1.5 w-1.5 rounded-full bg-destructive shrink-0" />
                              {rule}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <p className="text-xs text-muted-foreground">Deactivate or update these rules before deleting the field.</p>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Are you sure you want to delete <span className="font-medium text-foreground">{deletingField.label}</span>? This action cannot be undone.
                    </p>
                  )}
                </div>
              )}
              <DialogFooter>
                <Button variant="outline" onClick={() => { setShowDeleteDialog(false); setDeletingField(null); }} data-testid="button-cancel-delete-custom">
                  {isBlocked ? "Close" : "Cancel"}
                </Button>
                {!isBlocked && (
                  <Button variant="destructive" onClick={handleConfirmDelete} data-testid="button-confirm-delete-custom">
                    Delete Field
                  </Button>
                )}
              </DialogFooter>
            </DialogContent>
          </Dialog>
        );
      })()}

      {/* ── Audit Detail Dialog ───────────────────────────────────────────────── */}
      <Dialog open={showAuditDetail} onOpenChange={setShowAuditDetail}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto" data-testid="dialog-audit-detail">
          {selectedAuditEntry && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 flex-wrap">
                  <span>{selectedAuditEntry.changeType}:</span>
                  <span className="text-primary">{selectedAuditEntry.fieldLabel}</span>
                  {selectedAuditEntry.isHighImpact && (
                    <Badge className="text-[10px] bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 border-rose-200">High Impact</Badge>
                  )}
                </DialogTitle>
                <DialogDescription>Full audit record for this field configuration change.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Field</p>
                    <p className="font-medium">{selectedAuditEntry.fieldLabel}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">API Name</p>
                    <code className="font-mono text-xs bg-muted px-2 py-1 rounded block">{selectedAuditEntry.fieldName}</code>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Field Group</p>
                    <Badge variant="secondary" className="text-[10px] font-normal">{selectedAuditEntry.fieldGroup}</Badge>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Scope</p>
                    <span className="flex items-center gap-1 text-sm">
                      {selectedAuditEntry.scope === "Global (Default)"
                        ? <Globe className="h-3.5 w-3.5 text-muted-foreground" />
                        : <Building2 className="h-3.5 w-3.5 text-muted-foreground" />}
                      {selectedAuditEntry.scope}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Change Type</p>
                    <p className="text-sm font-medium">{selectedAuditEntry.changeType}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Source</p>
                    <Badge variant={selectedAuditEntry.source === "System" ? "secondary" : "outline"} className="text-[10px]">
                      {selectedAuditEntry.source}
                    </Badge>
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-md border bg-muted/40 p-3 space-y-1">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-medium">Before</p>
                    <p className="text-sm font-medium">{selectedAuditEntry.before}</p>
                  </div>
                  <div className="rounded-md border bg-primary/5 border-primary/20 p-3 space-y-1">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-medium">After</p>
                    <p className={cn("text-sm font-medium", selectedAuditEntry.after === "Deleted" && "text-destructive")}>
                      {selectedAuditEntry.after}
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Changed By</p>
                    <div className="flex items-center gap-1.5">
                      {selectedAuditEntry.changedBy === "System"
                        ? <Badge variant="secondary" className="text-[10px]">System</Badge>
                        : <p className="font-medium">{selectedAuditEntry.changedBy}</p>}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Changed At</p>
                    <p className="text-sm">{formatAuditTs(selectedAuditEntry.timestamp)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Impact Level</p>
                    {selectedAuditEntry.isHighImpact
                      ? <Badge className="text-[10px] bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 border-rose-200">High</Badge>
                      : <Badge variant="secondary" className="text-[10px]">Low</Badge>}
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Audit ID</p>
                    <code className="font-mono text-xs text-muted-foreground">{selectedAuditEntry.auditId}</code>
                  </div>
                  {selectedAuditEntry.batchId && (
                    <div className="col-span-2">
                      <p className="text-xs text-muted-foreground mb-1">Batch ID</p>
                      <code className="font-mono text-xs text-muted-foreground">{selectedAuditEntry.batchId}</code>
                    </div>
                  )}
                </div>

                {selectedAuditEntry.reason && selectedAuditEntry.reason !== "—" && (
                  <>
                    <Separator />
                    <div>
                      <p className="text-xs text-muted-foreground mb-2">Reason for Change</p>
                      <div className="bg-muted/40 rounded-md border px-3 py-2.5">
                        <p className="text-sm leading-relaxed">{selectedAuditEntry.reason}</p>
                      </div>
                    </div>
                  </>
                )}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowAuditDetail(false)} data-testid="button-close-audit-detail">Close</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
