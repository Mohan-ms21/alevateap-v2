import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useRoleImpersonation } from "@/context/RoleImpersonationContext";
import BusinessRuleCard from "@/components/BusinessRuleCard";
import RuleConfigurationForm, { 
  type RuleFormValues, 
  type RuleSpecializedSettings as FormSpecializedSettings 
} from "@/components/RuleConfigurationForm";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Plus, CheckCircle, ArrowRight, ChevronLeft, ChevronRight, ChevronDown,
  ChevronsDown, ChevronsUp,
  Sparkles, MessageSquare, Send, Trash2, GitBranch, Shield, 
  DollarSign, FileCheck, AlertTriangle, Zap, Bot, Loader2, Link2,
  Layers, FlaskConical, History, Clock, LayoutGrid, List, Search, BarChart3,
  GripVertical, Lock, Edit, ArrowUpDown, ArrowUp, ArrowDown, Octagon, Workflow,
  Square, SquareCheck, HelpCircle, Package, FileText, Scale, Timer,
  Percent, Mail, Network, ArrowDownToLine, CheckCheck, Info, X, Lightbulb, Globe,
  XCircle, CornerDownRight, User, Users, Building2, MoreHorizontal, Bell, Wand2, Hand, Eye, Receipt,
  TriangleAlert as TriangleAlertIcon, ShieldCheck as ShieldCheckIcon, Check, ChevronsUpDown
} from "lucide-react";
import { mockVendors, type Vendor } from "@/pages/Suppliers";
import { useSettings } from "@/context/SettingsContext";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";
import { Checkbox } from "@/components/ui/checkbox";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy, rectSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const conditionCountryOptions = [
  { value: "US", label: "United States" },
  { value: "CA", label: "Canada" },
  { value: "GB", label: "United Kingdom" },
  { value: "DE", label: "Germany" },
  { value: "FR", label: "France" },
  { value: "JP", label: "Japan" },
  { value: "AU", label: "Australia" },
  { value: "CN", label: "China" },
  { value: "IN", label: "India" },
  { value: "BR", label: "Brazil" },
  { value: "MX", label: "Mexico" },
  { value: "IT", label: "Italy" },
  { value: "ES", label: "Spain" },
  { value: "NL", label: "Netherlands" },
  { value: "CH", label: "Switzerland" },
  { value: "SG", label: "Singapore" },
  { value: "HK", label: "Hong Kong" },
  { value: "KR", label: "South Korea" }
];

interface SelectOption {
  value: string;
  label: string;
}

function useOutsideClose(onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);
  return ref;
}

function filterOptions(options: SelectOption[], query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return options;
  return options.filter(o => o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q));
}

function SearchableSelect({
  value,
  onValueChange,
  options,
  placeholder,
  searchPlaceholder,
  emptyText,
  testId
}: {
  value: string;
  onValueChange: (v: string) => void;
  options: SelectOption[];
  placeholder: string;
  searchPlaceholder: string;
  emptyText: string;
  testId: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const close = useCallback(() => setOpen(false), []);
  const ref = useOutsideClose(close);
  const selected = options.find(o => o.value === value);
  const filtered = filterOptions(options, query);
  return (
    <div className="relative" ref={ref}>
      <Button
        type="button"
        variant="outline"
        role="combobox"
        aria-expanded={open}
        className="w-[180px] justify-between font-normal"
        onClick={() => {
          setOpen(!open);
          setQuery("");
        }}
        data-testid={testId}
      >
        <span className={cn("truncate", !selected && "text-muted-foreground")}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronsUpDown className="ml-1 h-4 w-4 shrink-0 opacity-50" />
      </Button>
      {open && (
        <div className="absolute left-0 top-full mt-1 w-[240px] z-50 rounded-md border bg-popover text-popover-foreground shadow-md">
          <div className="p-2 border-b">
            <Input
              autoFocus
              placeholder={searchPlaceholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-8"
              data-testid={`${testId}-search`}
            />
          </div>
          <div className="max-h-[220px] overflow-y-auto p-1">
            {filtered.length === 0 ? (
              <p className="px-2 py-3 text-sm text-muted-foreground text-center">{emptyText}</p>
            ) : (
              filtered.map(o => (
                <button
                  key={o.value}
                  type="button"
                  className="flex w-full items-center rounded-sm px-2 py-1.5 text-sm text-left hover-elevate"
                  onClick={() => {
                    onValueChange(o.value);
                    setOpen(false);
                    setQuery("");
                  }}
                  data-testid={`${testId}-option-${o.value}`}
                >
                  <Check className={cn("mr-2 h-4 w-4 shrink-0", value === o.value ? "opacity-100" : "opacity-0")} />
                  {o.label}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function MultiSelectDropdown({
  selected,
  onChange,
  options,
  placeholder,
  searchPlaceholder,
  emptyText,
  searchable = true,
  testId
}: {
  selected: string[];
  onChange: (values: string[]) => void;
  options: SelectOption[];
  placeholder: string;
  searchPlaceholder?: string;
  emptyText?: string;
  searchable?: boolean;
  testId: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const close = useCallback(() => setOpen(false), []);
  const ref = useOutsideClose(close);
  const toggleValue = (v: string) => {
    onChange(selected.includes(v) ? selected.filter(s => s !== v) : [...selected, v]);
  };
  const filtered = filterOptions(options, query);
  return (
    <div className="relative" ref={ref}>
      <Button
        type="button"
        variant="outline"
        role="combobox"
        aria-expanded={open}
        className="min-w-[220px] max-w-[380px] justify-between font-normal h-auto min-h-9"
        onClick={() => {
          setOpen(!open);
          setQuery("");
        }}
        data-testid={testId}
      >
        <div className="flex flex-wrap items-center gap-1">
          {selected.length === 0 ? (
            <span className="text-muted-foreground">{placeholder}</span>
          ) : (
            selected.map(v => {
              const label = options.find(o => o.value === v)?.label || v;
              return (
                <Badge key={v} variant="secondary" className="flex items-center gap-1 no-default-hover-elevate">
                  {label}
                  <span
                    role="button"
                    tabIndex={0}
                    className="ml-0.5 cursor-pointer hover:text-destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleValue(v);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.stopPropagation();
                        toggleValue(v);
                      }
                    }}
                    data-testid={`${testId}-remove-${v}`}
                  >
                    <X className="h-3 w-3" />
                  </span>
                </Badge>
              );
            })
          )}
        </div>
        <ChevronsUpDown className="ml-1 h-4 w-4 shrink-0 opacity-50" />
      </Button>
      {open && (
        <div className="absolute left-0 top-full mt-1 w-[260px] z-50 rounded-md border bg-popover text-popover-foreground shadow-md">
          {searchable && (
            <div className="p-2 border-b">
              <Input
                autoFocus
                placeholder={searchPlaceholder || "Search..."}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="h-8"
                data-testid={`${testId}-search`}
              />
            </div>
          )}
          <div className="max-h-[220px] overflow-y-auto p-1">
            {filtered.length === 0 ? (
              <p className="px-2 py-3 text-sm text-muted-foreground text-center">{emptyText || "No results found."}</p>
            ) : (
              filtered.map(o => (
                <button
                  key={o.value}
                  type="button"
                  className="flex w-full items-center rounded-sm px-2 py-1.5 text-sm text-left hover-elevate"
                  onClick={() => toggleValue(o.value)}
                  data-testid={`${testId}-option-${o.value}`}
                >
                  <Check className={cn("mr-2 h-4 w-4 shrink-0", selected.includes(o.value) ? "opacity-100" : "opacity-0")} />
                  {o.label}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function SupplierSearchInput({
  searchBy,
  onSelect,
  testId
}: {
  searchBy: "name" | "number";
  onSelect: (vendor: Vendor) => void;
  testId: string;
}) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const trimmed = query.trim();
  const results = useMemo(() => {
    if (trimmed.length < 3) return [];
    const q = trimmed.toLowerCase();
    return mockVendors.filter(v =>
      searchBy === "name" ? v.name.toLowerCase().includes(q) : v.erpId.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [trimmed, searchBy]);
  const showResults = focused && trimmed.length >= 3;
  return (
    <div className="relative flex-1 min-w-[220px]">
      <Input
        className="w-full border-0 h-6 p-0 focus-visible:ring-0"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setTimeout(() => setFocused(false), 150);
        }}
        data-testid={testId}
      />
      {showResults && (
        <div className="absolute left-0 top-full mt-1 w-[440px] max-w-[80vw] z-50 rounded-md border bg-popover text-popover-foreground shadow-md">
          {results.length === 0 ? (
            <p className="p-3 text-sm text-muted-foreground" data-testid={`${testId}-empty`}>No suppliers found.</p>
          ) : (
            <div className="max-h-[260px] overflow-y-auto">
              <div className="grid grid-cols-[1fr_90px_100px] gap-2 px-3 py-1.5 border-b bg-muted/50 text-xs font-medium text-muted-foreground sticky top-0">
                <span>Supplier name</span>
                <span>Country</span>
                <span>ERP Profile</span>
              </div>
              {results.map(vendor => (
                <button
                  key={vendor.id}
                  type="button"
                  className="grid grid-cols-[1fr_90px_100px] gap-2 px-3 py-2 w-full text-left text-sm hover-elevate items-center"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    onSelect(vendor);
                    setQuery("");
                    setFocused(false);
                  }}
                  data-testid={`${testId}-result-${vendor.id}`}
                >
                  <span className="truncate font-medium">{vendor.name}</span>
                  <span className="text-muted-foreground">{vendor.country}</span>
                  <span>
                    <Badge variant="outline" className="text-xs no-default-hover-elevate">{vendor.sourceSystem}</Badge>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

type MetricsTimeframe = "7d" | "30d" | "90d" | "all";

type SortColumn = "priority" | "name" | "type" | "status";
type SortDirection = "asc" | "desc";

type ViewMode = "card" | "list";
type RuleCategory = "all" | "validation" | "matching" | "coding" | "exception" | "approval" | "routing";

type RuleType = "auto_approval" | "routing" | "coding_allocation" | "exception" | "validation" | "matching";

type LogicOperator = "AND" | "OR";

type RoutingType = "sequential" | "parallel" | "line_split";

interface ApprovalLevelApprover {
  id: string;
  approverType: RoleType | "";
  approverValue: string;
  required: boolean;
}
interface ApprovalLevelConfig {
  id: string;
  approvers: ApprovalLevelApprover[];
  minApprovals: number;
}

interface LineSplitLevel {
  id: string;
  groupBy: LineSplitGroupBy;
  approvers: ApprovalLevelApprover[];
  minApprovals: number;
}

// Line-Item Split configuration types
type LineSplitGroupBy = "cost_center" | "project_code" | "gl_account" | "department" | "line_type";
type LineSplitRouteTo = "dynamic_owner" | "specific_user" | "specific_role";
type LineSplitFallback = "ap_manager" | "auto_reject";
type LineSplitPostAction = "mark_approved" | "header_approver";
type HeaderChargesApproval = "largest_line_owner" | "separate_approval";

interface LineSplitSignoffStep {
  id: string;
  roleType?: RoleType;
  roleValue?: string;
}

interface LineSplitConfig {
  groupBy: LineSplitGroupBy;
  routeTo: LineSplitRouteTo;
  routeToValue: string;
  fallback: LineSplitFallback;
  headerChargesApproval: HeaderChargesApproval;
  freightRouteTo?: string;
  freightRouteToValue?: string;
  postAction: LineSplitPostAction;
  headerApproverStrategy: ApprovalStrategy;
  signoffSteps: LineSplitSignoffStep[];
}

const defaultLineSplitConfig: LineSplitConfig = {
  groupBy: "cost_center",
  routeTo: "dynamic_owner",
  routeToValue: "",
  fallback: "ap_manager",
  headerChargesApproval: "largest_line_owner",
  postAction: "mark_approved",
  headerApproverStrategy: "custom",
  signoffSteps: []
};

const lineSplitGroupByOptions = [
  { value: "cost_center", label: "Cost Center" },
  { value: "project_code", label: "Project Code (WBS)" },
  { value: "gl_account", label: "GL Account" },
  { value: "department", label: "Department" },
  { value: "line_type", label: "Line Type" }
];

const lineSplitRouteToOptions = [
  { value: "dynamic_owner", label: "Dynamic: Group Owner", description: "Routes to the owner of each group (e.g., Cost Center Manager for Cost Center splits, Project Lead for Project splits)" },
  { value: "specific_user", label: "Specific User", description: "A named individual approver" },
  { value: "specific_role", label: "Specific Role", description: "A defined role (e.g., Procurement Lead)" }
];

const lineSplitFallbackOptions = [
  { value: "ap_manager", label: "Route to AP Manager" },
  { value: "auto_reject", label: "Auto-Reject Line" }
];

type ApprovalStrategy = "custom" | "financial_policy";

type RoleType = "user_role" | "hierarchy_relative" | "specific_user" | "user_group" | "ap_specialist" | "ap_manager";

interface Condition {
  id: string;
  field: string;
  operator: string;
  value: string;
}

interface ConditionGroup {
  id: string;
  combinator: LogicOperator;
  conditions: Condition[];
  groups: ConditionGroup[];
}

interface Action {
  id: string;
  type: string;
  value: string;
  roleType?: RoleType;
  roleValue?: string;
  auditComment?: string;
  approvalNote?: string;
  creditReason?: string;
  creditAmountType?: string;
  creditSpecificAmount?: string;
  creditDeadline?: string;
  creditMessage?: string;
  blockReason?: string;
  holdReason?: string;
  subStatusMode?: "auto" | "custom";
  customSubStatus?: string;
  customSubStatusField?: string;
  assigneeId?: string;
  exceptionReason?: string;
  exceptionReasonLabel?: string;
  exceptionPriority?: number;
}

// Block Document Processing exception options.
// Priority bands: 0-999 reserved (not used in V1), 1000-4999 blocking/hold exceptions,
// 5000-9999 review exceptions, 10000+ informational (future). Lower number = higher
// priority; 50-point intervals for V1. Priorities are never shown in the UI and the
// dropdown is ordered by priority ascending.
const blockReasonOptions = [
  { value: "compliance_hold", label: "Compliance Hold", priority: 1000, description: "Document held for compliance review." },
  { value: "legal_hold", label: "Legal Hold", priority: 1050, description: "Document held due to legal instruction or legal risk." },
  { value: "payment_block", label: "AP Processing Hold", priority: 1100, description: "Document held by AP from further processing. AP 2.0 processing hold only; must not update ERP payment block or supplier payment block fields." },
  { value: "vendor_investigation", label: "Supplier Investigation", priority: 1150, description: "Document held while supplier details are investigated." },
  { value: "disputed", label: "Disputed", priority: 1200, description: "Document held due to a business dispute." },
  { value: "variance_hold", label: "Variance Hold", priority: 1250, description: "Document held due to financial or matching variance." },
  { value: "quality_hold", label: "Quality Hold", priority: 1300, description: "Document held due to goods or service quality concern." },
  { value: "internal_inquiry", label: "Internal Inquiry", priority: 1350, description: "Document held for internal clarification." },
];

// Flag for Review exception catalogue (Data Quality rules).
// Priority band 5000-9999 (review exceptions): lower number = higher priority;
// 50-point intervals for V1. Priorities are stored on the rule action config but
// never shown in the UI; the dropdown is ordered by priority ascending.
// Field-specific issues (e.g. missing/invalid Project Code, Document Number,
// Delivery Note, IBAN, Tax ID) are represented by Missing Required Field,
// Invalid Field Format, Field Value Mismatch, or Data Quality Review, with the
// specific field shown via supporting condition text.
const flagReviewExceptionCatalog = [
  { value: "supplier_blocked", label: "Supplier Blocked", priority: 5000, description: "Supplier is blocked or marked for deletion." },
  { value: "supplier_not_found", label: "Supplier Not Found", priority: 5050, description: "Supplier could not be identified." },
  { value: "supplier_bank_details_changed", label: "Supplier Bank Details Changed", priority: 5100, description: "Supplier bank data changed recently." },
  { value: "suspected_duplicate", label: "Suspected Duplicate", priority: 5150, description: "Possible duplicate document." },
  { value: "closed_po", label: "Closed / Invalid PO", priority: 5200, description: "Referenced PO is invalid or closed." },
  { value: "missing_po_reference", label: "Missing Header PO Reference", priority: 5250, description: "PO reference is missing." },
  { value: "missing_grn", label: "Missing Goods Receipt", priority: 5300, description: "Goods receipt or service entry is missing." },
  { value: "invalid_gl_account", label: "Inactive GL Account", priority: 5350, description: "Accounting object is inactive or invalid." },
  { value: "currency_mismatch", label: "Currency Mismatch", priority: 5400, description: "Currency is missing, invalid, or inconsistent." },
  { value: "calculation_error", label: "Calculation / Amount Error", priority: 5450, description: "Amounts do not balance or appear invalid." },
  { value: "missing_required_field", label: "Missing Required Field", priority: 5500, description: "A required document field is missing." },
  { value: "invalid_field_format", label: "Invalid Field Format", priority: 5550, description: "A field value does not match the expected format or pattern." },
  { value: "field_value_mismatch", label: "Field Value Mismatch", priority: 5600, description: "A field value does not match the expected business rule or configured value." },
  { value: "supplier_identification_issue", label: "Supplier Identification Issue", priority: 5650, description: "Supplier name, number, or identity data does not align with expected supplier data." },
  { value: "document_context_mismatch", label: "Document Context Mismatch", priority: 5700, description: "Document context does not match expected source, ERP profile, document type, country, or line type rule." },
  { value: "date_error", label: "Date Out of Range", priority: 5750, description: "Date value is too old, in the future, or inconsistent with another date." },
  { value: "line_item_structure_issue", label: "Line Item Structure Issue", priority: 5800, description: "Line count or line structure needs review." },
  { value: "uom_mismatch", label: "UOM Mismatch", priority: 5850, description: "Unit of measure does not match expected PO line UOM." },
  { value: "payment_terms_issue", label: "Payment Terms Issue", priority: 5900, description: "Payment terms are missing, invalid, or inconsistent." },
  { value: "data_quality_review", label: "Data Quality Review", priority: 5950, description: "General data quality review required." },
];

const getFlagReviewException = (value?: string) =>
  flagReviewExceptionCatalog.find(e => e.value === value);

// Auto-Detect mapping: single IF condition (field + operator) -> exception reason key.
// Implements the AP 2.0 Auto-Detect mapping table exactly. Custom Override selections
// are never remapped. Falls back to data_quality_review when no deterministic mapping exists.
const mapConditionToFlagReviewException = (field?: string, operator?: string): string => {
  if (!field) return "data_quality_review";

  // Date fields -> Date Out of Range (all comparators)
  if (["invoice_date", "due_date", "received_date"].includes(field)) {
    return "date_error";
  }

  // Format & ID fields: comparator decides the exception.
  // Is Empty -> Missing Required Field (PO Number -> Missing Header PO Reference);
  // regex comparators -> Invalid Field Format;
  // Is Not Empty / Contains / Does Not Contain -> Field Value Mismatch.
  if (["po_number", "supplier_tax_id", "invoice_number", "contract_id", "project_code", "delivery_note", "iban"].includes(field)) {
    if (operator === "is_empty") {
      return field === "po_number" ? "missing_po_reference" : "missing_required_field";
    }
    if (operator === "matches_regex" || operator === "not_matches_regex") {
      return "invalid_field_format";
    }
    return "field_value_mismatch";
  }

  // Financial fields -> Calculation / Amount Error
  if (["total_amount", "tax_amount_ocr", "tax_amount", "net_amount", "gross_amount", "zero_value_invoice_validation"].includes(field)) {
    return "calculation_error";
  }
  if (field === "line_item_count") return "line_item_structure_issue";

  // Context fields -> Document Context Mismatch (Source Is Empty -> Missing Required Field)
  if (field === "source") {
    return operator === "is_empty" ? "missing_required_field" : "document_context_mismatch";
  }
  if (["supplier_country", "ship_to_country", "erp_system", "invoice_type", "line_type"].includes(field)) {
    return "document_context_mismatch";
  }

  // Supplier identification fields -> Supplier Identification Issue
  if (["supplier_name", "supplier_number", "supplier_age_days"].includes(field)) {
    return "supplier_identification_issue";
  }

  // PO and reference checks (system-detected)
  if (field === "missing_po_validation") return "missing_po_reference";
  if (field === "po_invalid_closed_validation") return "closed_po";

  // Supplier compliance checks
  if (field === "vendor_not_found_validation") return "supplier_not_found";
  if (field === "vendor_blocked_validation") {
    return operator === "is_none_of" ? "field_value_mismatch" : "supplier_blocked";
  }
  if (field === "bank_details_changed_validation") return "supplier_bank_details_changed";

  // Data integrity checks (system-detected)
  if (field === "duplicate_invoice_validation") return "suspected_duplicate";
  if (field === "uom_mismatch_validation") return "uom_mismatch";
  if (["currency_mismatch_validation", "invoice_currency_mismatch", "exchange_rate"].includes(field)) {
    return "currency_mismatch";
  }

  // Future or condition-dependent mappings
  if (field === "missing_grn_validation") return "missing_grn";
  if (field === "gl_account" || field === "gl_account_inactive") {
    return operator === "is_empty" ? "missing_required_field" : "invalid_gl_account";
  }
  if (field === "payment_terms" || field === "payment_terms_compliance") {
    return "payment_terms_issue";
  }

  // No deterministic mapping (e.g. Contract Expired is out of scope for V1)
  return "data_quality_review";
};

// Matching Rule Configuration Types
type MatchingModel = "2_way_match" | "3_way_match" | "4_way_match" | "contract_compliance";
type FreightLogic = "strict_match" | "allow_variance" | "auto_approve_small" | "po_header_buffer";

interface MatchingConfig {
  model: MatchingModel;
  contractSource?: string;
  allowPartialPayments: boolean;
  aiFeatures: {
    uomConversion: boolean;
    fuzzyMatch: boolean;
    fuzzyConfidence: number;
  };
  tolerances: {
    priceAmountUnder: string;
    priceAmountOver: string;
    pricePercentUnder: string;
    pricePercentOver: string;
    quantityUnit: "percent" | "units";
    quantityUnder: string;
    quantityOver: string;
    validateHeaderCharges: boolean;
    taxAmountUnder: string;
    taxAmountOver: string;
    taxPercentUnder: string;
    taxPercentOver: string;
    freightLogic: FreightLogic;
    freightVariance: string;
    freightSmallAmount: string;
  };
  smartWait: {
    enabled: boolean;
    pollingDays: string;
  };
}

const defaultMatchingConfig: MatchingConfig = {
  model: "3_way_match",
  contractSource: "",
  allowPartialPayments: false,
  aiFeatures: {
    uomConversion: false,
    fuzzyMatch: false,
    fuzzyConfidence: 80,
  },
  tolerances: {
    priceAmountUnder: "",
    priceAmountOver: "5.00",
    pricePercentUnder: "",
    pricePercentOver: "2",
    quantityUnit: "percent",
    quantityUnder: "",
    quantityOver: "5",
    validateHeaderCharges: true,
    taxAmountUnder: "",
    taxAmountOver: "1.00",
    taxPercentUnder: "",
    taxPercentOver: "2",
    freightLogic: "strict_match",
    freightVariance: "25.00",
    freightSmallAmount: "50.00",
  },
  smartWait: {
    enabled: false,
    pollingDays: "5",
  },
};

const approvalStrategyOptions = [
  { value: "custom", label: "Custom Workflow", description: "Manually define approval steps (e.g., Legal Review, IT Security Check)" },
  { value: "financial_policy", label: "Apply Financial Policy (DoA)", description: "Route based on Financial Authority Limits defined in Global Settings" }
];

const routingTypeOptions = [
  { value: "sequential", label: "Sequential", description: "Approvers are routed one after another (Step 1 → Step 2 → Step 3)", icon: "ArrowRight" },
  { value: "parallel", label: "Parallel", description: "All approvers receive the request simultaneously", icon: "Layers" },
  { value: "line_split", label: "Line-Item Split", description: "Split document lines by coding (Cost Center, Project) for parallel approval, then merge", icon: "Network" }
];

const roleTypeOptions = [
  { value: "user_role", label: "User Role", description: "Role-based lookup (e.g., Cost Center Owner)" },
  { value: "hierarchy_relative", label: "Hierarchy Relative", description: "Org chart based (e.g., Requester's Manager)" },
  { value: "specific_user", label: "Specific User", description: "Named individual approver" },
  { value: "user_group", label: "User Group", description: "Any member of a group can approve" }
];

const userRoleSuggestions = [
  "Cost Center Owner",
  "Project Manager",
  "Department Head",
  "Budget Owner",
  "Procurement Manager",
  "Finance Controller",
  "AP Manager",
  "Category Manager"
];

const hierarchyRelativeSuggestions = [
  "Requester's Manager",
  "Requester's Manager's Manager",
  "Cost Center Manager",
  "Department Director",
  "Division VP",
  "Executive Sponsor"
];

const specificUserSuggestions = [
  "John Smith (CFO)",
  "Sarah Johnson (VP Finance)",
  "Michael Chen (Controller)",
  "Emily Davis (AP Director)",
  "Robert Wilson (Treasury)",
  "Lisa Anderson (Procurement Lead)"
];

const userGroupSuggestions = [
  "IT Approvers",
  "Finance Approvers",
  "Executive Committee",
  "Legal Review Team",
  "Procurement Team",
  "Capital Expenditure Committee",
  "Audit Committee"
];

// Platform user/group directory (mock of Platform user & group search APIs)
const platformUserOptions = [
  { id: "U-1001", name: "John Smith" },
  { id: "U-1002", name: "Sarah Johnson" },
  { id: "U-1003", name: "Michael Chen" },
  { id: "U-1004", name: "Emily Davis" },
  { id: "U-1005", name: "Robert Wilson" },
  { id: "U-1006", name: "Lisa Anderson" },
];

const platformGroupOptions = [
  { id: "G-2001", name: "AP Specialist" },
  { id: "G-2002", name: "AP Manager" },
  { id: "G-2003", name: "Finance Approvers" },
  { id: "G-2004", name: "Compliance Team" },
  { id: "G-2005", name: "Master Data Team" },
  { id: "G-2006", name: "Procurement Team" },
];

interface TestResult {
  isLoading: boolean;
  matchCount: number | null;
  sampleInvoices: { id: string; vendor: string; amount: string }[];
}

// Multi-Entity Scope for Rules
type EntityScopeType = "global" | "specific";

interface EntityScope {
  type: EntityScopeType;
  companyCodes: string[];
  erpSystems: string[];
}

const defaultEntityScope: EntityScope = {
  type: "global",
  companyCodes: [],
  erpSystems: []
};

// Available Company Entities for multi-select
const companyEntityOptions = [
  { value: "US-100", label: "US-100 - US Operations", region: "North America", erpSystem: "SAP" },
  { value: "US-200", label: "US-200 - US West Coast", region: "North America", erpSystem: "SAP" },
  { value: "CA-100", label: "CA-100 - Canada Operations", region: "North America", erpSystem: "SAP" },
  { value: "DE-100", label: "DE-100 - Germany HQ", region: "Europe", erpSystem: "SAP" },
  { value: "DE-200", label: "DE-200 - Germany South", region: "Europe", erpSystem: "SAP" },
  { value: "UK-100", label: "UK-100 - United Kingdom", region: "Europe", erpSystem: "Oracle" },
  { value: "FR-100", label: "FR-100 - France Operations", region: "Europe", erpSystem: "Oracle" },
  { value: "JP-100", label: "JP-100 - Japan Operations", region: "Asia Pacific", erpSystem: "NetSuite" },
  { value: "AU-100", label: "AU-100 - Australia", region: "Asia Pacific", erpSystem: "NetSuite" }
];

// Context filter options for dashboard
const scopeFilterOptions = [
  { value: "all", label: "Show All Scopes" },
  { value: "global", label: "Global Rules Only" },
  ...companyEntityOptions.map(e => ({ value: e.value, label: e.value }))
];

// ID-based condition fields that require validation warning in multi-entity mode
const idBasedConditionFields = [
  "vendor_id", "supplier_id", "gl_account", "cost_center", "project_code",
  "po_number", "contract_id", "material_number", "asset_number"
];

interface AuditLogEntry {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  action: "created" | "updated" | "activated" | "deactivated" | "deleted";
  timestamp: string;
  field?: string;
  oldValue?: string;
  newValue?: string;
  description: string;
}

type GlobalAuditAction = "reorder" | "create" | "delete" | "flow_control";

interface GlobalAuditEntry {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  action: GlobalAuditAction;
  timestamp: string;
  title: string;
  detail: string;
  phase?: string;
  ruleName?: string;
}

const mockGlobalAuditHistory: GlobalAuditEntry[] = [
  {
    id: "ga-1",
    userId: "u1",
    userName: "Mike S.",
    action: "reorder",
    timestamp: new Date(Date.now() - 10 * 60000).toISOString(),
    title: "Reordered rules in Phase 1: Data Quality",
    detail: "Moved 'Line Total Mismatch' from Position #3 to #1.",
    phase: "Phase 1: Data Quality"
  },
  {
    id: "ga-2",
    userId: "u2",
    userName: "Sarah J.",
    action: "flow_control",
    timestamp: new Date(Date.now() - 2 * 60 * 60000).toISOString(),
    title: "Updated Flow Control for 'Rush Payment Routing'",
    detail: "Enabled Stop Execution (Phase exit).",
    ruleName: "Rush Payment Routing"
  },
  {
    id: "ga-3",
    userId: "u3",
    userName: "Emily D.",
    action: "delete",
    timestamp: new Date(Date.now() - 5 * 60 * 60000).toISOString(),
    title: "Deleted Rule 'Old VAT Check'",
    detail: "Rule was permanently removed from Phase 2.",
    phase: "Phase 2: Matching"
  },
  {
    id: "ga-4",
    userId: "u1",
    userName: "Mike S.",
    action: "create",
    timestamp: new Date(Date.now() - 24 * 60 * 60000).toISOString(),
    title: "Created new rule 'Auto-Approve Low Value'",
    detail: "Added to Phase 5: Auto-Approval.",
    phase: "Phase 5: Auto-Approval"
  },
  {
    id: "ga-5",
    userId: "u2",
    userName: "Sarah J.",
    action: "reorder",
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60000).toISOString(),
    title: "Reordered rules in Phase 6: Routing",
    detail: "Moved 'CFO Approval Required' from Position #2 to #1.",
    phase: "Phase 6: Routing"
  },
  {
    id: "ga-6",
    userId: "u3",
    userName: "Emily D.",
    action: "flow_control",
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60000).toISOString(),
    title: "Updated Flow Control for 'Large Invoice Review'",
    detail: "Disabled Stop Execution (Continue processing).",
    ruleName: "Large Invoice Review"
  }
];

interface MatchingSettings {
  toleranceType: "amount" | "percentage";
  toleranceValue: number;
  allowPartialMatch: boolean;
  requireReceiptMatch: boolean;
}

interface AutoApprovalSettings {
  maxAutoApprovalAmount: number;
  auditSamplingRate: number;
  postingStrategy: "post_immediately" | "wait_for_due_date";
  holdDaysBuffer: number;
  sendDigestEmail: boolean;
  digestEmailRecipient: string;
}

interface CodingSettings {
  invoiceType: "non_po" | "po_only" | "all";
  overwriteExistingValues: boolean;
  splitAllocations: boolean;
  defaultCostCenter: string;
}

interface RoutingSettings {
  approvalStrategy: "direct" | "chain_of_command";
  routingMode: "sequential" | "parallel";
  skipIfAutoApproved: boolean;
}

interface DataQualitySettings {
  validationStrictness: "block" | "warn";
  createException: boolean;
}

interface RuleSpecializedSettings {
  matching?: MatchingSettings;
  autoApproval?: AutoApprovalSettings;
  coding?: CodingSettings;
  routing?: RoutingSettings;
  dataQuality?: DataQualitySettings;
}

interface BusinessRule {
  id: string;
  name: string;
  description: string;
  ruleType: RuleType;
  conditionGroups: ConditionGroup;
  actions: Action[];
  isActive: boolean;
  aiGenerated: boolean;
  createdAt: string;
  priority: number;
  routingType?: RoutingType;
  approvalStrategy?: ApprovalStrategy;
  isSystemRule?: boolean;
  conditionSummary?: string;
  stopProcessing?: boolean;
  matchingConfig?: MatchingConfig;
  lineSplitConfig?: LineSplitConfig;
  metricsCount?: number;
  lastTriggeredAt?: string | null;
  scope?: EntityScope;
  auditHistory?: AuditLogEntry[];
  specializedSettings?: RuleSpecializedSettings;
}

// Helper function for relative time display
function getRelativeTime(dateStr: string | null | undefined): string {
  if (!dateStr) return "Never";
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} week${Math.floor(diffDays / 7) > 1 ? 's' : ''} ago`;
  return date.toLocaleDateString();
}

// Phase execution order: 1-Data Quality, 2-Matching, 3-Coding, 4-Variance & Controls, 5-Auto-Approval, 6-Routing
const ruleTypeConfig: Record<RuleType, { label: string; description: string; icon: any; color: string; phase: number; phaseLabel: string }> = {
  validation: {
    label: "Data Quality",
    description: "Validate logic, formats, and conditional requirements. (Use Field Settings for simple mandatory fields)",
    icon: Shield,
    color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    phase: 1,
    phaseLabel: "Phase 1: Validate Input"
  },
  matching: {
    label: "Matching",
    description: "Match documents with purchase orders and receipts, inherit PO data, and calculate variance",
    icon: Link2,
    color: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400",
    phase: 2,
    phaseLabel: "Phase 2: Match & Calculate"
  },
  coding_allocation: {
    label: "Coding & Allocation",
    description: "Automatically assign GL accounts, Cost Centers, and Project codes, or apply account splits",
    icon: DollarSign,
    color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    phase: 3,
    phaseLabel: "Phase 3: Enrich Data"
  },
  exception: {
    label: "Variance & Controls",
    description: "Detect price/quantity mismatches, enforce receipt requirements, and flag process violations",
    icon: AlertTriangle,
    color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    phase: 4,
    phaseLabel: "Phase 4: Variance & Controls"
  },
  auto_approval: {
    label: "Auto-Approval",
    description: "Automatically approve documents based on conditions",
    icon: CheckCircle,
    color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    phase: 5,
    phaseLabel: "Phase 5: Approve"
  },
  routing: {
    label: "Approval Routing",
    description: "Route documents to specific approvers or workflows",
    icon: GitBranch,
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    phase: 6,
    phaseLabel: "Phase 6: Route"
  }
};

// Smart Condition Library - Pre-built condition types with typed inputs
type ConditionInputType = "threshold" | "percentage" | "boolean" | "dropdown" | "text" | "date" | "currency" | "validation" | "supplier_lookup";

interface SmartConditionDef {
  value: string;
  label: string;
  description: string;
  category: "matching_events" | "process_flags" | "vendor_logic" | "invoice_header" | "line_item";
  inputType: ConditionInputType;
  operators?: { value: string; label: string }[];
  dropdownOptions?: { value: string; label: string }[];
  defaultOperator?: string;
  unit?: string;
  preCalculated?: boolean;
}

const smartConditionLibrary: SmartConditionDef[] = [
  // Category A: "Big 4" Matching Events (Pre-calculated by system)
  { 
    value: "price_variance", 
    label: "Price Variance", 
    description: "Difference between document and PO unit price",
    category: "matching_events",
    inputType: "threshold",
    operators: [
      { value: "gt_amount", label: "> $ Amount" },
      { value: "gt_percent", label: "> % Percentage" }
    ],
    defaultOperator: "gt_percent",
    preCalculated: true
  },
  { 
    value: "quantity_variance", 
    label: "Quantity Variance", 
    description: "Difference between document and PO quantity",
    category: "matching_events",
    inputType: "threshold",
    operators: [
      { value: "gt_amount", label: "> Units" },
      { value: "gt_percent", label: "> % Percentage" },
      { value: "any_overage", label: "Any Overage" }
    ],
    defaultOperator: "any_overage",
    preCalculated: true
  },
  { 
    value: "tax_mismatch", 
    label: "Tax Mismatch", 
    description: "Difference between calculated and scanned tax",
    category: "matching_events",
    inputType: "threshold",
    operators: [
      { value: "gt_amount", label: "> $ Tolerance" },
      { value: "gt_percent", label: "> % Tolerance" }
    ],
    defaultOperator: "gt_amount",
    unit: "$",
    preCalculated: true
  },
  { 
    value: "total_amount_mismatch", 
    label: "Total Amount Mismatch", 
    description: "Difference between document total and PO total",
    category: "matching_events",
    inputType: "threshold",
    operators: [
      { value: "gt_amount", label: "> $ Amount" },
      { value: "gt_percent", label: "> % Percentage" }
    ],
    defaultOperator: "gt_amount",
    unit: "$",
    preCalculated: true
  },

  // Category B: Process & Validation Flags (Boolean checks)
  { 
    value: "missing_po", 
    label: "Missing PO Number", 
    description: "Document arrived without a PO reference",
    category: "process_flags",
    inputType: "boolean",
    preCalculated: true
  },
  { 
    value: "missing_grn", 
    label: "Missing Goods Receipt", 
    description: "Document received but warehouse hasn't confirmed receipt",
    category: "process_flags",
    inputType: "boolean",
    preCalculated: true
  },
  { 
    value: "duplicate_invoice", 
    label: "Duplicate Document", 
    description: "Flagged as potential duplicate by AI detection",
    category: "process_flags",
    inputType: "boolean",
    preCalculated: true
  },
  { 
    value: "future_dated_invoice", 
    label: "Future Dated Document", 
    description: "Document date is later than today",
    category: "process_flags",
    inputType: "boolean",
    preCalculated: true
  },
  { 
    value: "vendor_not_found", 
    label: "Supplier Not Found", 
    description: "AI extracted supplier name but couldn't match to Master Data",
    category: "process_flags",
    inputType: "boolean",
    preCalculated: true
  },
  { 
    value: "currency_mismatch", 
    label: "Currency Mismatch", 
    description: "Document currency differs from PO currency",
    category: "process_flags",
    inputType: "boolean",
    preCalculated: true
  },

  // Category C: Supplier & Business Logic
  { 
    value: "vendor_rating", 
    label: "Supplier Rating", 
    description: "Filter by supplier risk rating",
    category: "vendor_logic",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "equals" }],
    dropdownOptions: [
      { value: "high_risk", label: "High Risk" },
      { value: "medium_risk", label: "Medium Risk" },
      { value: "low_risk", label: "Low Risk" },
      { value: "not_rated", label: "Not Rated" }
    ],
    defaultOperator: "equals"
  },
  { 
    value: "vendor_category", 
    label: "Supplier Category", 
    description: "Filter by supplier category type",
    category: "vendor_logic",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "equals" }, { value: "in", label: "is one of" }],
    dropdownOptions: [
      { value: "strategic", label: "Strategic" },
      { value: "preferred", label: "Preferred" },
      { value: "standard", label: "Standard" },
      { value: "one_time", label: "One-Time Supplier" },
      { value: "high_risk", label: "High Risk" }
    ],
    defaultOperator: "equals"
  },
  { 
    value: "invoice_amount", 
    label: "Document Amount", 
    description: "Total document amount threshold",
    category: "vendor_logic",
    inputType: "currency",
    operators: [
      { value: "gt", label: ">" },
      { value: "gte", label: ">=" },
      { value: "lt", label: "<" },
      { value: "lte", label: "<=" },
      { value: "equals", label: "=" },
      // Legacy operators for backwards compatibility
      { value: "greater_than", label: "is greater than" },
      { value: "less_than", label: "is less than" }
    ],
    defaultOperator: "gt",
    unit: "$"
  },

  // Invoice Header Data
  { 
    value: "vendor_name", 
    label: "Supplier Name", 
    description: "Match by supplier name",
    category: "invoice_header",
    inputType: "text",
    operators: [
      { value: "equals", label: "equals" },
      { value: "contains", label: "contains" },
      { value: "starts_with", label: "starts with" },
      { value: "not_equals", label: "does not equal" }
    ],
    defaultOperator: "contains"
  },
  { 
    value: "department", 
    label: "Department", 
    description: "Document department or business unit",
    category: "invoice_header",
    inputType: "text",
    operators: [
      { value: "equals", label: "equals" },
      { value: "not_equals", label: "does not equal" },
      { value: "contains", label: "contains" },
      { value: "in", label: "is one of" }
    ],
    defaultOperator: "equals"
  },
  { 
    value: "cost_center", 
    label: "Cost Center", 
    description: "Cost center code or name",
    category: "invoice_header",
    inputType: "text",
    operators: [
      { value: "equals", label: "equals" },
      { value: "not_equals", label: "does not equal" },
      { value: "starts_with", label: "starts with" },
      { value: "contains", label: "contains" }
    ],
    defaultOperator: "equals"
  },
  { 
    value: "payment_terms", 
    label: "Payment Terms", 
    description: "Document payment terms",
    category: "invoice_header",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "equals" }],
    dropdownOptions: [
      { value: "net_30", label: "Net 30" },
      { value: "net_45", label: "Net 45" },
      { value: "net_60", label: "Net 60" },
      { value: "net_90", label: "Net 90" },
      { value: "due_on_receipt", label: "Due on Receipt" }
    ],
    defaultOperator: "equals"
  },

  // Line Item Data
  { 
    value: "gl_code", 
    label: "GL Code", 
    description: "General ledger account code",
    category: "line_item",
    inputType: "text",
    operators: [
      { value: "equals", label: "equals" },
      { value: "not_equals", label: "does not equal" },
      { value: "starts_with", label: "starts with" },
      { value: "contains", label: "contains" }
    ],
    defaultOperator: "starts_with"
  },
  { 
    value: "line_description", 
    label: "Line Description", 
    description: "Line item description text",
    category: "line_item",
    inputType: "text",
    operators: [
      { value: "contains", label: "contains" },
      { value: "equals", label: "equals" },
      { value: "not_equals", label: "does not equal" },
      { value: "starts_with", label: "starts with" }
    ],
    defaultOperator: "contains"
  },
  // Additional legacy fields for backward compatibility
  { 
    value: "vendor_type", 
    label: "Supplier Type", 
    description: "Type or classification of supplier",
    category: "vendor_logic",
    inputType: "dropdown",
    operators: [
      { value: "equals", label: "equals" },
      { value: "not_equals", label: "does not equal" }
    ],
    dropdownOptions: [
      { value: "strategic", label: "Strategic" },
      { value: "preferred", label: "Preferred" },
      { value: "standard", label: "Standard" },
      { value: "one_time", label: "One-Time" },
      // Legacy values for backwards compatibility
      { value: "verified", label: "Verified" },
      { value: "unverified", label: "Unverified" },
      { value: "blocked", label: "Blocked" },
      { value: "IT Services", label: "IT Services" },
      { value: "Consulting", label: "Consulting" }
    ],
    defaultOperator: "equals"
  },
  { 
    value: "po_number", 
    label: "PO Number", 
    description: "Purchase order number",
    category: "invoice_header",
    inputType: "text",
    operators: [
      { value: "exists", label: "Exists" },
      { value: "not_exists", label: "Does Not Exist" },
      { value: "equals", label: "Equals" },
      { value: "starts_with", label: "Starts With" },
      { value: "contains", label: "Contains" }
    ],
    defaultOperator: "exists"
  },
  { 
    value: "invoice_date", 
    label: "Document Date", 
    description: "Date on the document",
    category: "invoice_header",
    inputType: "date",
    operators: [
      { value: "equals", label: "equals" },
      { value: "before", label: "before" },
      { value: "after", label: "after" }
    ],
    defaultOperator: "equals"
  },
  { 
    value: "due_date", 
    label: "Due Date", 
    description: "Payment due date",
    category: "invoice_header",
    inputType: "date",
    operators: [
      { value: "equals", label: "equals" },
      { value: "before", label: "before" },
      { value: "after", label: "after" }
    ],
    defaultOperator: "equals"
  },
  { 
    value: "line_item_count", 
    label: "Line Item Count", 
    description: "Number of line items on document",
    category: "invoice_header",
    inputType: "threshold",
    operators: [
      { value: "gt", label: ">" },
      { value: "gte", label: ">=" },
      { value: "lt", label: "<" },
      { value: "equals", label: "=" },
      // Legacy operators for backwards compatibility
      { value: "greater_than", label: "is greater than" },
      { value: "less_than", label: "is less than" }
    ],
    defaultOperator: "gt"
  },
  { 
    value: "currency", 
    label: "Currency", 
    description: "Document currency code",
    category: "invoice_header",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "equals" }],
    dropdownOptions: [
      { value: "USD", label: "USD" },
      { value: "EUR", label: "EUR" },
      { value: "GBP", label: "GBP" },
      { value: "CAD", label: "CAD" },
      { value: "JPY", label: "JPY" }
    ],
    defaultOperator: "equals"
  }
];

// Auto-Approval Rule-specific conditions - 4 groups
type AutoApprovalConditionCategory = "validation_trust" | "vendor_origin" | "financial_scope" | "line_coding";

interface AutoApprovalConditionDef extends Omit<SmartConditionDef, 'category'> {
  category: AutoApprovalConditionCategory;
  searchable?: boolean;
}

const autoApprovalConditionLibrary: AutoApprovalConditionDef[] = [
  // Group 1: Validation & Trust (Safety Fields - kept at top as best practice)
  {
    value: "matching_status",
    label: "Matching Status",
    description: "Result of PO/Document matching process",
    category: "validation_trust",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "equals" }],
    dropdownOptions: [
      { value: "perfect_match", label: "Perfect Match" },
      { value: "within_tolerance", label: "Within Tolerance" },
      { value: "exception", label: "Exception" }
    ],
    defaultOperator: "equals"
  },
  {
    value: "vendor_trust_score",
    label: "Supplier Trust Score",
    description: "Supplier reliability and trust rating",
    category: "validation_trust",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "equals" }],
    dropdownOptions: [
      { value: "high", label: "High" },
      { value: "medium", label: "Medium" },
      { value: "low", label: "Low" }
    ],
    defaultOperator: "equals"
  },
  {
    value: "invoice_source",
    label: "Document Source",
    description: "How the document was received",
    category: "validation_trust",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "equals" }],
    dropdownOptions: [
      { value: "edi", label: "EDI" },
      { value: "portal", label: "Portal" },
      { value: "scan", label: "Scan" }
    ],
    defaultOperator: "equals"
  },
  // Group 2: Supplier & Origin (Standard Header Data)
  {
    value: "supplier_name",
    label: "Supplier Name",
    description: "Name of the supplier",
    category: "vendor_origin",
    inputType: "text",
    searchable: true,
    operators: [
      { value: "equals", label: "equals" },
      { value: "contains", label: "contains" },
      { value: "starts_with", label: "starts with" }
    ],
    defaultOperator: "equals"
  },
  {
    value: "supplier_category",
    label: "Supplier Category",
    description: "Category classification of the supplier",
    category: "vendor_origin",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "equals" }],
    dropdownOptions: [
      { value: "strategic", label: "Strategic" },
      { value: "preferred", label: "Preferred" },
      { value: "standard", label: "Standard" },
      { value: "one_time", label: "One-Time Supplier" },
      { value: "high_risk", label: "High Risk" }
    ],
    defaultOperator: "equals"
  },
  {
    value: "po_number",
    label: "PO Number",
    description: "Purchase Order reference",
    category: "vendor_origin",
    inputType: "text",
    operators: [
      { value: "exists", label: "Exists" },
      { value: "not_exists", label: "Does Not Exist" },
      { value: "equals", label: "Equals" },
      { value: "starts_with", label: "Starts With" },
      { value: "contains", label: "Contains" }
    ],
    defaultOperator: "exists"
  },
  {
    value: "invoice_type",
    label: "Invoice Type",
    description: "Type of invoice document",
    category: "vendor_origin",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "equals" }],
    dropdownOptions: [
      { value: "po_invoice", label: "PO Invoice" },
      { value: "non_po_invoice", label: "Non-PO Invoice" },
      { value: "credit_memo", label: "Credit Memo" }
    ],
    defaultOperator: "equals"
  },
  // Group 3: Financial Scope (Standard Header Data)
  {
    value: "total_amount",
    label: "Total Amount",
    description: "Total document amount",
    category: "financial_scope",
    inputType: "currency",
    operators: [
      { value: "gt", label: ">" },
      { value: "gte", label: ">=" },
      { value: "lt", label: "<" },
      { value: "lte", label: "<=" },
      { value: "equals", label: "=" }
    ],
    defaultOperator: "lte",
    unit: "$"
  },
  {
    value: "currency",
    label: "Currency",
    description: "Document currency code",
    category: "financial_scope",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "equals" }],
    dropdownOptions: [
      { value: "USD", label: "USD" },
      { value: "EUR", label: "EUR" },
      { value: "GBP", label: "GBP" },
      { value: "CAD", label: "CAD" },
      { value: "JPY", label: "JPY" }
    ],
    defaultOperator: "equals"
  },
  // Group 4: Line & Coding (Standard Line Data)
  {
    value: "gl_account",
    label: "GL Account",
    description: "General Ledger account code",
    category: "line_coding",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "equals" }],
    dropdownOptions: [
      { value: "5000", label: "5000 - Cost of Goods Sold" },
      { value: "6000", label: "6000 - Operating Expenses" },
      { value: "6100", label: "6100 - Professional Services" },
      { value: "6200", label: "6200 - Freight & Shipping" },
      { value: "6300", label: "6300 - Miscellaneous" },
      { value: "7000", label: "7000 - Capital Expenditures" }
    ],
    defaultOperator: "equals"
  },
  {
    value: "line_type",
    label: "Line Type",
    description: "Type of document line item",
    category: "line_coding",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "equals" }],
    dropdownOptions: [
      { value: "item", label: "Item" },
      { value: "service", label: "Service" },
      { value: "freight", label: "Freight" },
      { value: "discount", label: "Discount" },
      { value: "credit", label: "Credit" }
    ],
    defaultOperator: "equals"
  },
  {
    value: "cost_center",
    label: "Cost Center",
    description: "Cost center assignment",
    category: "line_coding",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "equals" }],
    dropdownOptions: [
      { value: "CC-1000", label: "CC-1000 - Corporate" },
      { value: "CC-2000", label: "CC-2000 - Manufacturing" },
      { value: "CC-3000", label: "CC-3000 - Sales & Marketing" },
      { value: "CC-4000", label: "CC-4000 - R&D" },
      { value: "CC-5000", label: "CC-5000 - IT" }
    ],
    defaultOperator: "equals"
  }
];

const autoApprovalConditionCategories = [
  { key: "validation_trust" as AutoApprovalConditionCategory, label: "Validation & Trust" },
  { key: "vendor_origin" as AutoApprovalConditionCategory, label: "Supplier & Origin" },
  { key: "financial_scope" as AutoApprovalConditionCategory, label: "Financial Scope" },
  { key: "line_coding" as AutoApprovalConditionCategory, label: "Line & Coding" }
];

const getAutoApprovalConditionDef = (value: string): AutoApprovalConditionDef | undefined =>
  autoApprovalConditionLibrary.find(c => c.value === value);

// Group conditions by category for UI
const conditionCategories = [
  { key: "matching_events", label: "Matching Exceptions", icon: "AlertTriangle" },
  { key: "process_flags", label: "Process & Validation Flags", icon: "Shield" },
  { key: "vendor_logic", label: "Supplier & Business Logic", icon: "Building" },
  { key: "invoice_header", label: "Document Header Data", icon: "FileText" },
  { key: "line_item", label: "Line Item Data", icon: "List" }
];

// Exception Rule-specific conditions - organized by exception type categories
type ExceptionConditionCategory = "context_fields" | "matching_discrepancies" | "receiving_issues" | "cost_objects" | "process_workflow";

interface ExceptionConditionDef extends Omit<SmartConditionDef, 'category'> {
  category: ExceptionConditionCategory;
}

const exceptionConditionCategories = [
  { key: "context_fields" as ExceptionConditionCategory, label: "Context Fields", tooltip: "Combine Context fields with Variances to create specific routing rules (e.g., 'If Price Variance > 10% AND Cost Center = IT')." },
  { key: "matching_discrepancies" as ExceptionConditionCategory, label: "Matching Discrepancies" },
  { key: "receiving_issues" as ExceptionConditionCategory, label: "Receiving Issues" },
  { key: "cost_objects" as ExceptionConditionCategory, label: "Cost Objects" },
  { key: "process_workflow" as ExceptionConditionCategory, label: "Process & Workflow" }
];

const exceptionConditionLibrary: ExceptionConditionDef[] = [
  // Group 0: Context Fields (for filtering by business context)
  {
    value: "total_amount",
    label: "Total Amount",
    description: "Document total amount for threshold-based rules",
    category: "context_fields",
    inputType: "threshold",
    operators: [
      { value: "gt", label: "> Greater Than" },
      { value: "lt", label: "< Less Than" },
      { value: "gte", label: ">= Greater or Equal" },
      { value: "lte", label: "<= Less or Equal" },
      { value: "between", label: "Between" }
    ],
    defaultOperator: "gt"
  },
  {
    value: "supplier_name",
    label: "Supplier Name",
    description: "Filter by specific supplier for supplier-specific rules",
    category: "context_fields",
    inputType: "text",
    operators: [
      { value: "equals", label: "Equals" },
      { value: "not_equals", label: "Does Not Equal" },
      { value: "contains", label: "Contains" },
      { value: "in_list", label: "Is In List" },
      { value: "not_in_list", label: "Is Not In List" }
    ],
    defaultOperator: "equals"
  },
  {
    value: "supplier_category",
    label: "Supplier Category",
    description: "Supplier category or classification",
    category: "context_fields",
    inputType: "dropdown",
    operators: [
      { value: "equals", label: "Equals" },
      { value: "not_equals", label: "Does Not Equal" },
      { value: "in_list", label: "Is In List" }
    ],
    defaultOperator: "equals",
    dropdownOptions: [
      { value: "strategic", label: "Strategic" },
      { value: "preferred", label: "Preferred" },
      { value: "standard", label: "Standard" },
      { value: "one_time", label: "One-Time Supplier" },
      { value: "high_risk", label: "High Risk" }
    ]
  },
  {
    value: "cost_center",
    label: "Cost Center",
    description: "Cost center assignment for department-specific rules",
    category: "context_fields",
    inputType: "text",
    operators: [
      { value: "equals", label: "Equals" },
      { value: "not_equals", label: "Does Not Equal" },
      { value: "starts_with", label: "Starts With" },
      { value: "in_list", label: "Is In List" }
    ],
    defaultOperator: "equals"
  },
  {
    value: "gl_account",
    label: "GL Account",
    description: "General Ledger account for account-specific rules",
    category: "context_fields",
    inputType: "text",
    operators: [
      { value: "equals", label: "Equals" },
      { value: "not_equals", label: "Does Not Equal" },
      { value: "starts_with", label: "Starts With" },
      { value: "in_list", label: "Is In List" }
    ],
    defaultOperator: "equals"
  },

  // Group 1: Matching Discrepancies (Price/Qty/Tax variances, Unplanned Freight)
  { 
    value: "price_variance", 
    label: "Price Variance", 
    description: "Difference between document and PO unit price",
    category: "matching_discrepancies",
    inputType: "threshold",
    operators: [
      { value: "gt_amount", label: "> Amount ($)" },
      { value: "gt_percent", label: "> Percentage (%)" }
    ],
    defaultOperator: "gt_percent",
    preCalculated: true
  },
  { 
    value: "quantity_variance", 
    label: "Quantity Variance", 
    description: "Difference between document and PO quantity",
    category: "matching_discrepancies",
    inputType: "threshold",
    operators: [
      { value: "gt_amount", label: "> Amount ($)" },
      { value: "gt_percent", label: "> Percentage (%)" }
    ],
    defaultOperator: "gt_percent",
    preCalculated: true
  },
  { 
    value: "tax_mismatch", 
    label: "Tax Variance", 
    description: "Difference between calculated and scanned tax",
    category: "matching_discrepancies",
    inputType: "threshold",
    operators: [
      { value: "gt_amount", label: "> Amount ($)" },
      { value: "gt_percent", label: "> Percentage (%)" }
    ],
    defaultOperator: "gt_amount",
    preCalculated: true
  },
  { 
    value: "unplanned_freight", 
    label: "Unplanned Freight", 
    description: "Freight charges on document not anticipated in PO",
    category: "matching_discrepancies",
    inputType: "boolean",
    preCalculated: true
  },
  { 
    value: "missing_po_reference", 
    label: "Missing Header PO Reference", 
    description: "Document has no PO number and matching engine could not suggest a match — routes to human for manual PO assignment",
    category: "matching_discrepancies",
    inputType: "boolean",
    preCalculated: true
  },

  // Group 2: Receiving Issues (GRN and unexpected lines)
  { 
    value: "missing_grn", 
    label: "Missing Goods Receipt", 
    description: "Document received but goods receipt not yet posted - enables Smart Wait timing logic",
    category: "receiving_issues",
    inputType: "boolean",
    preCalculated: true
  },
  { 
    value: "unexpected_line", 
    label: "Unexpected Line", 
    description: "Document contains line item not on the PO",
    category: "receiving_issues",
    inputType: "boolean",
    preCalculated: true
  },

  // Group 3: Cost Objects (GL, Cost Center, Profit Center, Project, Tax Code)
  { 
    value: "missing_gl_account", 
    label: "Missing GL Account", 
    description: "Required GL account is missing from line item",
    category: "cost_objects",
    inputType: "boolean",
    preCalculated: true
  },
  { 
    value: "missing_cost_center", 
    label: "Missing Cost Center", 
    description: "Required cost center is missing from line item",
    category: "cost_objects",
    inputType: "boolean",
    preCalculated: true
  },
  { 
    value: "missing_profit_center", 
    label: "Missing Profit Center", 
    description: "Required profit center is missing from line item",
    category: "cost_objects",
    inputType: "boolean",
    preCalculated: true
  },
  { 
    value: "missing_project_wbs", 
    label: "Missing Project/WBS", 
    description: "Required project or WBS element is missing from line item",
    category: "cost_objects",
    inputType: "boolean",
    preCalculated: true
  },
  { 
    value: "missing_tax_code", 
    label: "Missing Tax Code", 
    description: "Required tax code is missing from line item",
    category: "cost_objects",
    inputType: "boolean",
    preCalculated: true
  },

  // Group 4: Process & Workflow
  { 
    value: "approval_limit_exceeded", 
    label: "Approval Limit Exceeded", 
    description: "Document amount exceeds approver's authorization limit",
    category: "process_workflow",
    inputType: "boolean",
    preCalculated: true
  }
];

const getExceptionConditionDef = (value: string): ExceptionConditionDef | undefined =>
  exceptionConditionLibrary.find(c => c.value === value);

// Data Quality Rule-specific conditions - Advanced logic checks (NOT simple mandatory fields - those go in Field Settings)
type ValidationConditionCategory = "date_fields" | "format_id_fields" | "financial_fields" | "context_fields" | "po_reference_checks" | "vendor_compliance" | "data_integrity";

interface ValidationConditionDef extends Omit<SmartConditionDef, 'category'> {
  category: ValidationConditionCategory;
  showRegexInput?: boolean; // Show regex pattern input when regex operator selected
}

const validationConditionCategories = [
  { key: "date_fields" as ValidationConditionCategory, label: "Date Fields", icon: "calendar" },
  { key: "format_id_fields" as ValidationConditionCategory, label: "Format & ID Fields", icon: "regex" },
  { key: "financial_fields" as ValidationConditionCategory, label: "Financial Fields", icon: "calculator" },
  { key: "context_fields" as ValidationConditionCategory, label: "Context Fields", icon: "globe" },
  { key: "po_reference_checks" as ValidationConditionCategory, label: "PO & Reference Checks", icon: "file-text" },
  { key: "vendor_compliance" as ValidationConditionCategory, label: "Supplier & Compliance", icon: "shield" },
  { key: "data_integrity" as ValidationConditionCategory, label: "Data Integrity", icon: "alert-triangle" }
];

const validationConditionLibrary: ValidationConditionDef[] = [
  // --- Date Fields ---
  { 
    value: "invoice_date", 
    label: "Document Date", 
    description: "Check date-based validation rules for Document Date",
    category: "date_fields",
    inputType: "validation",
    operators: [
      { value: "is_older_than_days", label: "Is Older Than (Days)" },
      { value: "is_in_future", label: "Is In Future" },
      { value: "is_before_field", label: "Is Before (Field)" },
      { value: "is_after_field", label: "Is After (Field)" }
    ],
    defaultOperator: "is_older_than_days"
  },
  { 
    value: "due_date", 
    label: "Due Date", 
    description: "Check date-based validation rules for Due Date",
    category: "date_fields",
    inputType: "validation",
    operators: [
      { value: "is_older_than_days", label: "Is Older Than (Days)" },
      { value: "is_in_future", label: "Is In Future" },
      { value: "is_before_field", label: "Is Before (Field)" },
      { value: "is_after_field", label: "Is After (Field)" }
    ],
    defaultOperator: "is_older_than_days"
  },
  { 
    value: "received_date", 
    label: "Received Date", 
    description: "Check date-based validation rules for Received Date",
    category: "date_fields",
    inputType: "validation",
    operators: [
      { value: "is_older_than_days", label: "Is Older Than (Days)" },
      { value: "is_in_future", label: "Is In Future" },
      { value: "is_before_field", label: "Is Before (Field)" },
      { value: "is_after_field", label: "Is After (Field)" }
    ],
    defaultOperator: "is_before_field"
  },

  // --- Format & ID Fields ---
  { 
    value: "po_number", 
    label: "PO Number", 
    description: "Validate PO Number format using pattern matching or regex",
    category: "format_id_fields",
    inputType: "validation",
    showRegexInput: true,
    operators: [
      { value: "is_empty", label: "Is Empty" },
      { value: "is_not_empty", label: "Is Not Empty" },
      { value: "matches_regex", label: "Matches Regex Pattern" },
      { value: "not_matches_regex", label: "Does Not Match Regex Pattern" },
      { value: "contains", label: "Contains" },
      { value: "not_contains", label: "Does Not Contain" }
    ],
    defaultOperator: "is_empty"
  },
  { 
    value: "supplier_tax_id", 
    label: "Supplier Tax ID", 
    description: "Validate Supplier Tax ID format (VAT, EIN, etc.) using regex",
    category: "format_id_fields",
    inputType: "validation",
    showRegexInput: true,
    operators: [
      { value: "is_empty", label: "Is Empty" },
      { value: "is_not_empty", label: "Is Not Empty" },
      { value: "matches_regex", label: "Matches Regex Pattern" },
      { value: "not_matches_regex", label: "Does Not Match Regex Pattern" },
      { value: "contains", label: "Contains" },
      { value: "not_contains", label: "Does Not Contain" }
    ],
    defaultOperator: "matches_regex"
  },
  { 
    value: "invoice_number", 
    label: "Document Number", 
    description: "Validate Document Number format using pattern matching or regex",
    category: "format_id_fields",
    inputType: "validation",
    showRegexInput: true,
    operators: [
      { value: "is_empty", label: "Is Empty" },
      { value: "is_not_empty", label: "Is Not Empty" },
      { value: "matches_regex", label: "Matches Regex Pattern" },
      { value: "not_matches_regex", label: "Does Not Match Regex Pattern" },
      { value: "contains", label: "Contains" },
      { value: "not_contains", label: "Does Not Contain" }
    ],
    defaultOperator: "matches_regex"
  },
  { 
    value: "contract_id", 
    label: "Contract ID", 
    description: "Validate Contract ID format using pattern matching or regex",
    category: "format_id_fields",
    inputType: "validation",
    showRegexInput: true,
    operators: [
      { value: "is_empty", label: "Is Empty" },
      { value: "is_not_empty", label: "Is Not Empty" },
      { value: "matches_regex", label: "Matches Regex Pattern" },
      { value: "not_matches_regex", label: "Does Not Match Regex Pattern" },
      { value: "contains", label: "Contains" },
      { value: "not_contains", label: "Does Not Contain" }
    ],
    defaultOperator: "is_empty"
  },
  { 
    value: "project_code", 
    label: "Project Code", 
    description: "Validate Project Code / WBS element format",
    category: "format_id_fields",
    inputType: "validation",
    showRegexInput: true,
    operators: [
      { value: "is_empty", label: "Is Empty" },
      { value: "is_not_empty", label: "Is Not Empty" },
      { value: "matches_regex", label: "Matches Regex Pattern" },
      { value: "not_matches_regex", label: "Does Not Match Regex Pattern" },
      { value: "contains", label: "Contains" },
      { value: "not_contains", label: "Does Not Contain" }
    ],
    defaultOperator: "is_empty"
  },
  { 
    value: "delivery_note", 
    label: "Delivery Note", 
    description: "Validate Delivery Note / Goods Receipt reference",
    category: "format_id_fields",
    inputType: "validation",
    showRegexInput: true,
    operators: [
      { value: "is_empty", label: "Is Empty" },
      { value: "is_not_empty", label: "Is Not Empty" },
      { value: "matches_regex", label: "Matches Regex Pattern" },
      { value: "not_matches_regex", label: "Does Not Match Regex Pattern" },
      { value: "contains", label: "Contains" },
      { value: "not_contains", label: "Does Not Contain" }
    ],
    defaultOperator: "is_empty"
  },
  { 
    value: "iban", 
    label: "IBAN", 
    description: "Validate IBAN format using country-specific regex patterns",
    category: "format_id_fields",
    inputType: "validation",
    showRegexInput: true,
    operators: [
      { value: "is_empty", label: "Is Empty" },
      { value: "is_not_empty", label: "Is Not Empty" },
      { value: "matches_regex", label: "Matches Regex Pattern" },
      { value: "not_matches_regex", label: "Does Not Match Regex Pattern" },
      { value: "contains", label: "Contains" },
      { value: "not_contains", label: "Does Not Contain" }
    ],
    defaultOperator: "matches_regex"
  },

  // --- Financial Fields ---
  { 
    value: "total_amount", 
    label: "Total Amount", 
    description: "Validate total amount calculations and integrity",
    category: "financial_fields",
    inputType: "validation",
    operators: [
      { value: "not_equals_sum_of_lines", label: "Does Not Equal Sum of Lines" },
      { value: "exceeds_percent_of_net", label: "Exceeds % of Net Amount" },
      { value: "is_negative", label: "Is Negative" }
    ],
    defaultOperator: "not_equals_sum_of_lines"
  },
  { 
    value: "tax_amount_ocr", 
    label: "Tax Amount", 
    description: "Validate tax amount calculations and percentages",
    category: "financial_fields",
    inputType: "validation",
    operators: [
      { value: "not_equals_sum_of_lines", label: "Does Not Equal Sum of Lines" },
      { value: "exceeds_percent_of_net", label: "Exceeds % of Net Amount" },
      { value: "is_negative", label: "Is Negative" }
    ],
    defaultOperator: "exceeds_percent_of_net"
  },
  { 
    value: "line_item_count", 
    label: "Line Item Count", 
    description: "Validate number of line items on the document",
    category: "financial_fields",
    inputType: "validation",
    operators: [
      { value: "gt", label: "Greater Than" },
      { value: "lt", label: "Less Than" },
      { value: "equals", label: "Equals" },
      { value: "is_zero", label: "Is Zero" },
      { value: "gt_po_lines", label: "Greater Than PO Line Items" },
      { value: "lt_po_lines", label: "Less Than PO Line Items" },
      { value: "not_equals_po_lines", label: "Does Not Match PO Line Items" }
    ],
    defaultOperator: "is_zero"
  },

  // --- Context Fields ---
  { 
    value: "supplier_country", 
    label: "Supplier Country", 
    description: "Supplier's country of origin",
    category: "context_fields",
    inputType: "validation",
    operators: [
      { value: "equals", label: "Equals" },
      { value: "not_equals", label: "Does Not Equal" },
      { value: "in_list", label: "Is One Of" },
      { value: "not_in_list", label: "Is None Of" }
    ],
    defaultOperator: "equals"
  },
  { 
    value: "ship_to_country", 
    label: "Ship-To Country", 
    description: "Destination country for goods/services",
    category: "context_fields",
    inputType: "validation",
    operators: [
      { value: "equals", label: "Equals" },
      { value: "not_equals", label: "Does Not Equal" },
      { value: "in_list", label: "Is One Of" },
      { value: "not_in_list", label: "Is None Of" }
    ],
    defaultOperator: "equals"
  },
  { 
    value: "erp_system", 
    label: "ERP System", 
    description: "Target ERP system for this document",
    category: "context_fields",
    inputType: "validation",
    operators: [
      { value: "equals", label: "Equals" },
      { value: "not_equals", label: "Does Not Equal" }
    ],
    defaultOperator: "equals"
  },
  { 
    value: "source", 
    label: "Source", 
    description: "How the document was received (Email, Scan, API, etc.)",
    category: "context_fields",
    inputType: "validation",
    operators: [
      { value: "equals", label: "Equals" },
      { value: "not_equals", label: "Does Not Equal" },
      { value: "is_empty", label: "Is Empty" },
      { value: "is_not_empty", label: "Is Not Empty" }
    ],
    dropdownOptions: [
      { value: "Email", label: "Email" },
      { value: "Scan", label: "Scan" },
      { value: "API", label: "API" },
      { value: "Manual", label: "Manual Entry" },
      { value: "EDI", label: "EDI" }
    ],
    defaultOperator: "equals"
  },
  { 
    value: "invoice_type", 
    label: "Document Type", 
    description: "Type of invoice document",
    category: "context_fields",
    inputType: "validation",
    operators: [
      { value: "equals", label: "Equals" },
      { value: "not_equals", label: "Does Not Equal" },
      { value: "in_list", label: "Is One Of" },
      { value: "not_in_list", label: "Is None Of" }
    ],
    dropdownOptions: [
      { value: "Standard Invoice", label: "Standard Invoice" },
      { value: "Credit Note", label: "Credit Note" },
      { value: "Downpayment Invoice", label: "Downpayment Invoice" },
      { value: "Recurring Invoice", label: "Recurring Invoice" }
    ],
    defaultOperator: "equals"
  },
  { 
    value: "line_type", 
    label: "Line Type", 
    description: "Type of document line item",
    category: "context_fields",
    inputType: "validation",
    operators: [
      { value: "equals", label: "Equals" },
      { value: "not_equals", label: "Does Not Equal" },
      { value: "in_list", label: "Is One Of" },
      { value: "not_in_list", label: "Is None Of" }
    ],
    dropdownOptions: [
      { value: "item", label: "Item" },
      { value: "service", label: "Service" },
      { value: "freight", label: "Freight" },
      { value: "discount", label: "Discount" },
      { value: "credit", label: "Credit" }
    ],
    defaultOperator: "equals"
  },
  { 
    value: "supplier_name", 
    label: "Supplier Name", 
    description: "Supplier name for allow-listing and exclusion rules",
    category: "context_fields",
    inputType: "supplier_lookup",
    operators: [
      { value: "equals", label: "Equals" },
      { value: "not_equals", label: "Does Not Equal" },
      { value: "contains", label: "Contains" },
      { value: "not_contains", label: "Does Not Contain" },
      { value: "in_list", label: "Is One Of" },
      { value: "not_in_list", label: "Is None Of" }
    ],
    defaultOperator: "in_list"
  },
  { 
    value: "supplier_number", 
    label: "Supplier Number", 
    description: "Supplier ID for allow-listing and exclusion rules",
    category: "context_fields",
    inputType: "supplier_lookup",
    operators: [
      { value: "equals", label: "Equals" },
      { value: "not_equals", label: "Does Not Equal" },
      { value: "contains", label: "Contains" },
      { value: "not_contains", label: "Does Not Contain" },
      { value: "in_list", label: "Is One Of" },
      { value: "not_in_list", label: "Is None Of" }
    ],
    defaultOperator: "equals"
  },

  // --- PO & Reference Checks (Migrated from Exception Rules) ---
  { 
    value: "missing_po_validation", 
    label: "Missing Header PO Number", 
    description: "Document arrived without a PO reference",
    category: "po_reference_checks",
    inputType: "boolean",
    preCalculated: true
  },
  { 
    value: "po_invalid_closed_validation", 
    label: "PO Invalid / Closed", 
    description: "Referenced PO is closed, cancelled, or invalid",
    category: "po_reference_checks",
    inputType: "boolean",
    preCalculated: true
  },

  // --- Supplier & Compliance (Migrated from Exception Rules) ---
  { 
    value: "supplier_age_days", 
    label: "Supplier Age (Days)", 
    description: "Number of days since supplier was added to master data (for new supplier risk checks)",
    category: "vendor_compliance",
    inputType: "validation",
    operators: [
      { value: "lt", label: "Less Than" },
      { value: "lte", label: "Less Than or Equal" },
      { value: "gt", label: "Greater Than" },
      { value: "equals", label: "Equals" }
    ],
    defaultOperator: "lt"
  },
  { 
    value: "vendor_not_found_validation", 
    label: "Supplier Not Found", 
    description: "Document supplier doesn't match any master data record",
    category: "vendor_compliance",
    inputType: "boolean",
    preCalculated: true
  },
  { 
    value: "vendor_blocked_validation", 
    label: "Supplier Blocked", 
    description: "Supplier is blocked for payment or purchasing",
    category: "vendor_compliance",
    inputType: "validation",
    operators: [
      { value: "is_any_of", label: "Is Any Of" },
      { value: "is_none_of", label: "Is None Of" }
    ],
    dropdownOptions: [
      { value: "blocked_for_payment", label: "Blocked for Payment" },
      { value: "blocked_for_posting", label: "Blocked for Posting" },
      { value: "marked_for_deletion", label: "Marked for deletion" }
    ],
    defaultOperator: "is_any_of"
  },
  { 
    value: "bank_details_changed_validation", 
    label: "Bank Details Changed", 
    description: "Document bank details differ from master data",
    category: "vendor_compliance",
    inputType: "boolean",
    preCalculated: true
  },
  { 
    value: "contract_expired_validation", 
    label: "Contract Expired", 
    description: "Referenced contract has expired",
    category: "vendor_compliance",
    inputType: "boolean",
    preCalculated: true
  },

  // --- Data Integrity (Migrated from Exception Rules) ---
  { 
    value: "duplicate_invoice_validation", 
    label: "Suspected Duplicate", 
    description: "Document flagged as potential duplicate",
    category: "data_integrity",
    inputType: "boolean",
    preCalculated: true
  },
  { 
    value: "uom_mismatch_validation", 
    label: "UOM Mismatch", 
    description: "Unit of measure differs between document and PO",
    category: "data_integrity",
    inputType: "boolean",
    preCalculated: true
  },
  { 
    value: "currency_mismatch_validation", 
    label: "Currency Mismatch", 
    description: "Document currency does not match PO or expected currency",
    category: "data_integrity",
    inputType: "boolean",
    preCalculated: true
  },
  { 
    value: "zero_value_invoice_validation", 
    label: "Zero Value Document", 
    description: "Document total amount is zero",
    category: "data_integrity",
    inputType: "boolean",
    preCalculated: true
  }
];

const getValidationConditionDef = (value: string): ValidationConditionDef | undefined =>
  validationConditionLibrary.find(c => c.value === value);

// Routing Rule-specific conditions - organized by manager's mental model
type RoutingConditionCategory = "financial_scope" | "organization_ownership" | "project_classification" | "vendor_invoice_details";

interface RoutingConditionDef extends Omit<SmartConditionDef, 'category'> {
  category: RoutingConditionCategory;
}

const routingConditionLibrary: RoutingConditionDef[] = [
  // Financial Scope
  { 
    value: "total_amount", 
    label: "Total Amount", 
    description: "Total document amount",
    category: "financial_scope",
    inputType: "currency",
    operators: [
      { value: "gt", label: ">" },
      { value: "gte", label: ">=" },
      { value: "lt", label: "<" },
      { value: "lte", label: "<=" },
      { value: "equals", label: "=" }
    ],
    defaultOperator: "gt",
    unit: "$"
  },
  { 
    value: "total_tax_amount", 
    label: "Total Tax Amount", 
    description: "Total tax on the document",
    category: "financial_scope",
    inputType: "currency",
    operators: [
      { value: "gt", label: ">" },
      { value: "gte", label: ">=" },
      { value: "lt", label: "<" },
      { value: "equals", label: "=" }
    ],
    defaultOperator: "gt",
    unit: "$"
  },
  { 
    value: "line_item_amount", 
    label: "Line Item Amount", 
    description: "Amount on individual line items",
    category: "financial_scope",
    inputType: "currency",
    operators: [
      { value: "gt", label: ">" },
      { value: "gte", label: ">=" },
      { value: "lt", label: "<" },
      { value: "equals", label: "=" }
    ],
    defaultOperator: "gt",
    unit: "$"
  },
  { 
    value: "unit_price", 
    label: "Unit Price", 
    description: "Price per unit on line items",
    category: "financial_scope",
    inputType: "currency",
    operators: [
      { value: "gt", label: ">" },
      { value: "gte", label: ">=" },
      { value: "lt", label: "<" },
      { value: "equals", label: "=" }
    ],
    defaultOperator: "gt",
    unit: "$"
  },
  { 
    value: "currency", 
    label: "Currency", 
    description: "Document currency code",
    category: "financial_scope",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "equals" }],
    dropdownOptions: [
      { value: "USD", label: "USD" },
      { value: "EUR", label: "EUR" },
      { value: "GBP", label: "GBP" },
      { value: "CAD", label: "CAD" },
      { value: "JPY", label: "JPY" }
    ],
    defaultOperator: "equals"
  },

  // Organization & Ownership
  { 
    value: "cost_center", 
    label: "Cost Center", 
    description: "Cost center assignment",
    category: "organization_ownership",
    inputType: "text",
    operators: [
      { value: "equals", label: "equals" },
      { value: "contains", label: "contains" },
      { value: "starts_with", label: "starts with" }
    ],
    defaultOperator: "equals"
  },
  { 
    value: "department", 
    label: "Department", 
    description: "Department name or code",
    category: "organization_ownership",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "equals" }, { value: "in", label: "is one of" }],
    dropdownOptions: [
      { value: "finance", label: "Finance" },
      { value: "operations", label: "Operations" },
      { value: "it", label: "IT" },
      { value: "hr", label: "Human Resources" },
      { value: "marketing", label: "Marketing" },
      { value: "sales", label: "Sales" },
      { value: "procurement", label: "Procurement" }
    ],
    defaultOperator: "equals"
  },
  { 
    value: "company_code", 
    label: "Company Code (Entity)", 
    description: "Legal entity or company code",
    category: "organization_ownership",
    inputType: "text",
    operators: [
      { value: "equals", label: "equals" },
      { value: "in", label: "is one of" }
    ],
    defaultOperator: "equals"
  },
  { 
    value: "requester_name", 
    label: "Requester Name", 
    description: "Person who requested the purchase",
    category: "organization_ownership",
    inputType: "text",
    operators: [
      { value: "equals", label: "equals" },
      { value: "contains", label: "contains" }
    ],
    defaultOperator: "equals"
  },

  // Project & Classification
  { 
    value: "gl_account", 
    label: "GL Account", 
    description: "General ledger account code",
    category: "project_classification",
    inputType: "text",
    operators: [
      { value: "equals", label: "equals" },
      { value: "starts_with", label: "starts with" },
      { value: "contains", label: "contains" }
    ],
    defaultOperator: "equals"
  },
  { 
    value: "project_code", 
    label: "Project Code (WBS)", 
    description: "Project or WBS element",
    category: "project_classification",
    inputType: "text",
    operators: [
      { value: "equals", label: "equals" },
      { value: "starts_with", label: "starts with" },
      { value: "contains", label: "contains" }
    ],
    defaultOperator: "equals"
  },
  { 
    value: "line_type", 
    label: "Line Type", 
    description: "Type of document line item",
    category: "project_classification",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "equals" }, { value: "not_equals", label: "does not equal" }],
    dropdownOptions: [
      { value: "item", label: "Item" },
      { value: "service", label: "Service" },
      { value: "freight", label: "Freight" },
      { value: "discount", label: "Discount" },
      { value: "credit", label: "Credit" }
    ],
    defaultOperator: "equals"
  },
  { 
    value: "item_description", 
    label: "Item Description", 
    description: "Description text on line items",
    category: "project_classification",
    inputType: "text",
    operators: [
      { value: "contains", label: "contains" },
      { value: "starts_with", label: "starts with" }
    ],
    defaultOperator: "contains"
  },

  // Supplier & Invoice Details
  { 
    value: "supplier_name", 
    label: "Supplier Name", 
    description: "Name of the supplier",
    category: "vendor_invoice_details",
    inputType: "text",
    operators: [
      { value: "equals", label: "equals" },
      { value: "contains", label: "contains" }
    ],
    defaultOperator: "equals"
  },
  { 
    value: "supplier_category", 
    label: "Supplier Category", 
    description: "Category of the supplier",
    category: "vendor_invoice_details",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "equals" }, { value: "in", label: "is one of" }],
    dropdownOptions: [
      { value: "strategic", label: "Strategic" },
      { value: "preferred", label: "Preferred" },
      { value: "standard", label: "Standard" },
      { value: "one_time", label: "One-Time Supplier" },
      { value: "high_risk", label: "High Risk" }
    ],
    defaultOperator: "equals"
  },
  { 
    value: "invoice_date", 
    label: "Document Date", 
    description: "Date on the document",
    category: "vendor_invoice_details",
    inputType: "date",
    operators: [
      { value: "before", label: "before" },
      { value: "after", label: "after" },
      { value: "equals", label: "equals" }
    ],
    defaultOperator: "equals"
  },
  { 
    value: "due_date", 
    label: "Due Date", 
    description: "Payment due date",
    category: "vendor_invoice_details",
    inputType: "date",
    operators: [
      { value: "before", label: "before" },
      { value: "after", label: "after" },
      { value: "equals", label: "equals" }
    ],
    defaultOperator: "equals"
  },
  { 
    value: "is_non_po_invoice", 
    label: "Is Non-PO Document", 
    description: "Document without a purchase order",
    category: "vendor_invoice_details",
    inputType: "boolean"
  },
  { 
    value: "po_number", 
    label: "PO Number", 
    description: "Purchase order number",
    category: "vendor_invoice_details",
    inputType: "text",
    operators: [
      { value: "exists", label: "Exists" },
      { value: "not_exists", label: "Does Not Exist" },
      { value: "equals", label: "Equals" },
      { value: "starts_with", label: "Starts With" },
      { value: "contains", label: "Contains" }
    ],
    defaultOperator: "exists"
  },
  { 
    value: "payment_terms", 
    label: "Payment Terms", 
    description: "Payment terms code",
    category: "vendor_invoice_details",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "equals" }],
    dropdownOptions: [
      { value: "net_30", label: "Net 30" },
      { value: "net_45", label: "Net 45" },
      { value: "net_60", label: "Net 60" },
      { value: "net_90", label: "Net 90" },
      { value: "due_on_receipt", label: "Due on Receipt" },
      { value: "2_10_net_30", label: "2/10 Net 30" }
    ],
    defaultOperator: "equals"
  },
  { 
    value: "invoice_urgency", 
    label: "Document Urgency", 
    description: "Urgency level of the document",
    category: "vendor_invoice_details",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "equals" }],
    dropdownOptions: [
      { value: "standard", label: "Standard" },
      { value: "express", label: "Express" }
    ],
    defaultOperator: "equals"
  }
];

const routingConditionCategories = [
  { key: "financial_scope" as RoutingConditionCategory, label: "Financial Scope" },
  { key: "organization_ownership" as RoutingConditionCategory, label: "Organization & Ownership" },
  { key: "project_classification" as RoutingConditionCategory, label: "Project & Classification" },
  { key: "vendor_invoice_details" as RoutingConditionCategory, label: "Supplier & Document Details" }
];

const getRoutingConditionDef = (value: string): RoutingConditionDef | undefined =>
  routingConditionLibrary.find(c => c.value === value);

// Coding & Allocation Rule-specific conditions
type CodingConditionCategory = "line_item_details" | "header_vendor";

interface CodingConditionDef extends Omit<SmartConditionDef, 'category'> {
  category: CodingConditionCategory;
  scope: "line" | "global";
}

const codingConditionLibrary: CodingConditionDef[] = [
  // Group 1: Line Item Details (Scope: Line)
  {
    value: "item_description",
    label: "Item Description",
    description: "Description text of the line item",
    category: "line_item_details",
    scope: "line",
    inputType: "text",
    operators: [
      { value: "contains", label: "Contains" },
      { value: "starts_with", label: "Starts With" },
      { value: "equals", label: "Equals" }
    ],
    defaultOperator: "contains"
  },
  {
    value: "line_type",
    label: "Line Type",
    description: "Type of document line item",
    category: "line_item_details",
    scope: "line",
    inputType: "dropdown",
    operators: [
      { value: "equals", label: "Equals" },
      { value: "not_equals", label: "Does Not Equal" }
    ],
    dropdownOptions: [
      { value: "item", label: "Item" },
      { value: "service", label: "Service" },
      { value: "freight", label: "Freight" },
      { value: "discount", label: "Discount" },
      { value: "credit", label: "Credit" }
    ],
    defaultOperator: "equals"
  },
  {
    value: "line_amount",
    label: "Line Amount",
    description: "Amount value of the line item",
    category: "line_item_details",
    scope: "line",
    inputType: "currency",
    operators: [
      { value: "gt", label: ">" },
      { value: "gte", label: ">=" },
      { value: "lt", label: "<" },
      { value: "lte", label: "<=" },
      { value: "equals", label: "=" }
    ],
    defaultOperator: "gt",
    unit: "$"
  },
  {
    value: "unit_price",
    label: "Unit Price",
    description: "Price per unit of the line item",
    category: "line_item_details",
    scope: "line",
    inputType: "currency",
    operators: [
      { value: "gt", label: ">" },
      { value: "gte", label: ">=" },
      { value: "lt", label: "<" },
      { value: "lte", label: "<=" },
      { value: "equals", label: "=" }
    ],
    defaultOperator: "gt",
    unit: "$"
  },
  {
    value: "sku_part_number",
    label: "SKU / Part Number",
    description: "Stock keeping unit or part number",
    category: "line_item_details",
    scope: "line",
    inputType: "text",
    operators: [
      { value: "equals", label: "Equals" },
      { value: "starts_with", label: "Starts With" },
      { value: "contains", label: "Contains" }
    ],
    defaultOperator: "starts_with"
  },
  // Group 2: Header & Supplier (Scope: Global)
  {
    value: "supplier_name",
    label: "Supplier Name",
    description: "Name of the supplier",
    category: "header_vendor",
    scope: "global",
    inputType: "text",
    operators: [
      { value: "equals", label: "Equals" },
      { value: "contains", label: "Contains" },
      { value: "starts_with", label: "Starts With" }
    ],
    defaultOperator: "equals"
  },
  {
    value: "supplier_category",
    label: "Supplier Category",
    description: "Category classification of the supplier",
    category: "header_vendor",
    scope: "global",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "Equals" }],
    dropdownOptions: [
      { value: "strategic", label: "Strategic" },
      { value: "preferred", label: "Preferred" },
      { value: "standard", label: "Standard" },
      { value: "one_time", label: "One-Time Supplier" },
      { value: "high_risk", label: "High Risk" }
    ],
    defaultOperator: "equals"
  },
  {
    value: "currency",
    label: "Currency",
    description: "Document currency code",
    category: "header_vendor",
    scope: "global",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "Equals" }],
    dropdownOptions: [
      { value: "USD", label: "USD" },
      { value: "EUR", label: "EUR" },
      { value: "GBP", label: "GBP" },
      { value: "CAD", label: "CAD" },
      { value: "JPY", label: "JPY" }
    ],
    defaultOperator: "equals"
  },
  {
    value: "department",
    label: "Department",
    description: "Department responsible for the document",
    category: "header_vendor",
    scope: "global",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "Equals" }],
    dropdownOptions: [
      { value: "engineering", label: "Engineering" },
      { value: "marketing", label: "Marketing" },
      { value: "sales", label: "Sales" },
      { value: "finance", label: "Finance" },
      { value: "hr", label: "Human Resources" },
      { value: "operations", label: "Operations" },
      { value: "it", label: "IT" }
    ],
    defaultOperator: "equals"
  },
  {
    value: "total_amount",
    label: "Total Amount",
    description: "Total document amount",
    category: "header_vendor",
    scope: "global",
    inputType: "currency",
    operators: [
      { value: "gt", label: ">" },
      { value: "gte", label: ">=" },
      { value: "lt", label: "<" },
      { value: "lte", label: "<=" },
      { value: "equals", label: "=" }
    ],
    defaultOperator: "lte",
    unit: "$"
  },
  {
    value: "supplier_country",
    label: "Supplier Country",
    description: "Country where the supplier is located",
    category: "header_vendor",
    scope: "global",
    inputType: "dropdown",
    operators: [
      { value: "equals", label: "Equals" },
      { value: "not_equals", label: "Does Not Equal" }
    ],
    dropdownOptions: [
      { value: "CA", label: "Canada" },
      { value: "US", label: "United States" },
      { value: "DE", label: "Germany" },
      { value: "GB", label: "United Kingdom" },
      { value: "FR", label: "France" },
      { value: "JP", label: "Japan" },
      { value: "AU", label: "Australia" }
    ],
    defaultOperator: "equals"
  },
  {
    value: "ship_to_country",
    label: "Ship-to Country",
    description: "Country where goods/services are delivered",
    category: "header_vendor",
    scope: "global",
    inputType: "dropdown",
    operators: [
      { value: "equals", label: "Equals" },
      { value: "not_equals", label: "Does Not Equal" }
    ],
    dropdownOptions: [
      { value: "CA", label: "Canada" },
      { value: "US", label: "United States" },
      { value: "DE", label: "Germany" },
      { value: "GB", label: "United Kingdom" },
      { value: "FR", label: "France" },
      { value: "JP", label: "Japan" },
      { value: "AU", label: "Australia" }
    ],
    defaultOperator: "equals"
  },
  {
    value: "province_state",
    label: "Province / State",
    description: "Province or state for tax jurisdiction",
    category: "header_vendor",
    scope: "global",
    inputType: "dropdown",
    operators: [
      { value: "equals", label: "Equals" },
      { value: "not_equals", label: "Does Not Equal" }
    ],
    dropdownOptions: [
      { value: "ON", label: "Ontario" },
      { value: "BC", label: "British Columbia" },
      { value: "QC", label: "Quebec" },
      { value: "AB", label: "Alberta" },
      { value: "NS", label: "Nova Scotia" },
      { value: "NB", label: "New Brunswick" },
      { value: "CA", label: "California" },
      { value: "NY", label: "New York" },
      { value: "TX", label: "Texas" },
      { value: "BY", label: "Bavaria (Germany)" },
      { value: "HH", label: "Hamburg (Germany)" }
    ],
    defaultOperator: "equals"
  }
];

const codingConditionCategories = [
  { key: "line_item_details" as CodingConditionCategory, label: "Line Item Details", scope: "line" },
  { key: "header_vendor" as CodingConditionCategory, label: "Header & Supplier", scope: "global" }
];

const getCodingConditionDef = (value: string): CodingConditionDef | undefined =>
  codingConditionLibrary.find(c => c.value === value);

// Matching Rule-specific conditions - shows only relevant fields for matching configuration
type MatchingConditionCategory = "critical_segmentation" | "operational_scope" | "specific_targets";

interface MatchingConditionDef extends Omit<SmartConditionDef, 'category'> {
  category: MatchingConditionCategory;
  matchingHint?: string;
}

const matchingConditionLibrary: MatchingConditionDef[] = [
  // Group A: Critical Segmentation (Top Priority)
  {
    value: "line_type",
    label: "Line Type",
    description: "Determines matching strategy based on document line type",
    category: "critical_segmentation",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "equals" }, { value: "not_equals", label: "does not equal" }],
    dropdownOptions: [
      { value: "item", label: "Item" },
      { value: "service", label: "Service" },
      { value: "freight", label: "Freight" },
      { value: "discount", label: "Discount" },
      { value: "credit", label: "Credit" }
    ],
    defaultOperator: "equals",
    matchingHint: "IF Line Type = 'Service', THEN 2-Way Match"
  },
  {
    value: "supplier_category",
    label: "Supplier Category",
    description: "Separates trusted partners from risky ones",
    category: "critical_segmentation",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "equals" }, { value: "in", label: "is one of" }],
    dropdownOptions: [
      { value: "strategic", label: "Strategic" },
      { value: "preferred", label: "Preferred" },
      { value: "standard", label: "Standard" },
      { value: "one_time", label: "One-Time Supplier" },
      { value: "high_risk", label: "High Risk" }
    ],
    defaultOperator: "equals",
    matchingHint: "IF Supplier Cat = 'Strategic', THEN Allow 5% Tolerance"
  },
  {
    value: "total_amount",
    label: "Total Amount",
    description: "Risk management based on document value",
    category: "critical_segmentation",
    inputType: "currency",
    operators: [
      { value: "gt", label: ">" },
      { value: "gte", label: ">=" },
      { value: "lt", label: "<" },
      { value: "lte", label: "<=" },
      { value: "equals", label: "=" }
    ],
    defaultOperator: "gt",
    unit: "$",
    matchingHint: "IF Amount > $100k, THEN Strict Match (0% Tolerance)"
  },
  {
    value: "gl_account",
    label: "GL Account",
    description: "Specific expense types (e.g., Software)",
    category: "critical_segmentation",
    inputType: "text",
    operators: [
      { value: "equals", label: "equals" },
      { value: "starts_with", label: "starts with" },
      { value: "contains", label: "contains" }
    ],
    defaultOperator: "starts_with",
    matchingHint: "IF GL Account starts with '6' (Software), THEN 2-Way"
  },

  // Group B: Operational Scope
  {
    value: "company_code",
    label: "Company Code (Entity)",
    description: "US vs. Canada rules",
    category: "operational_scope",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "equals" }, { value: "in", label: "is one of" }],
    dropdownOptions: [
      { value: "US01", label: "US01 - United States" },
      { value: "CA01", label: "CA01 - Canada" },
      { value: "UK01", label: "UK01 - United Kingdom" },
      { value: "DE01", label: "DE01 - Germany" },
      { value: "FR01", label: "FR01 - France" }
    ],
    defaultOperator: "equals"
  },
  {
    value: "cost_center",
    label: "Cost Center",
    description: "Marketing Dept has looser rules than Manufacturing",
    category: "operational_scope",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "equals" }, { value: "in", label: "is one of" }, { value: "starts_with", label: "starts with" }],
    dropdownOptions: [
      { value: "CC-MKT", label: "CC-MKT - Marketing" },
      { value: "CC-MFG", label: "CC-MFG - Manufacturing" },
      { value: "CC-IT", label: "CC-IT - Information Technology" },
      { value: "CC-HR", label: "CC-HR - Human Resources" },
      { value: "CC-FIN", label: "CC-FIN - Finance" },
      { value: "CC-OPS", label: "CC-OPS - Operations" }
    ],
    defaultOperator: "equals"
  },
  {
    value: "currency",
    label: "Currency",
    description: "Allow higher tolerance for FX (Foreign Exchange) variances",
    category: "operational_scope",
    inputType: "dropdown",
    operators: [{ value: "equals", label: "equals" }, { value: "not_equals", label: "does not equal" }],
    dropdownOptions: [
      { value: "USD", label: "USD - US Dollar" },
      { value: "EUR", label: "EUR - Euro" },
      { value: "GBP", label: "GBP - British Pound" },
      { value: "CAD", label: "CAD - Canadian Dollar" },
      { value: "JPY", label: "JPY - Japanese Yen" },
      { value: "CNY", label: "CNY - Chinese Yuan" }
    ],
    defaultOperator: "equals"
  },

  // Group C: Specific Targets
  {
    value: "supplier_name",
    label: "Supplier Name",
    description: "Special rule just for a specific supplier",
    category: "specific_targets",
    inputType: "text",
    operators: [
      { value: "equals", label: "equals" },
      { value: "contains", label: "contains" },
      { value: "starts_with", label: "starts with" }
    ],
    defaultOperator: "equals",
    matchingHint: "Special rule just for Dell, Microsoft, etc."
  },
  {
    value: "contract_exists",
    label: "Contract Exists",
    description: "If a contract is linked, use the Compliance Model",
    category: "specific_targets",
    inputType: "boolean",
    matchingHint: "IF Contract linked, THEN use Contract Compliance Model"
  }
];

const matchingConditionCategories = [
  { key: "critical_segmentation" as MatchingConditionCategory, label: "Key Categories" },
  { key: "operational_scope" as MatchingConditionCategory, label: "Operational Scope" },
  { key: "specific_targets" as MatchingConditionCategory, label: "Specific Targets" }
];

// Legacy fieldOptions for backward compatibility and other rule types
const fieldOptions = smartConditionLibrary.map(c => ({ value: c.value, label: c.label }));

// Helper to get condition definition - checks both libraries
const getConditionDef = (value: string): SmartConditionDef | undefined => 
  smartConditionLibrary.find(c => c.value === value);

const getMatchingConditionDef = (value: string): MatchingConditionDef | undefined =>
  matchingConditionLibrary.find(c => c.value === value);

const roleOptions = [
  { value: "ap_manager", label: "AP Manager" },
  { value: "ap_clerk", label: "AP Clerk" },
  { value: "controller", label: "Controller" },
  { value: "cfo", label: "CFO" },
  { value: "buyer", label: "Buyer" },
  { value: "procurement_manager", label: "Procurement Manager" }
];

const userOptions = [
  { value: "john_doe", label: "John Doe" },
  { value: "jane_smith", label: "Jane Smith" },
  { value: "mike_johnson", label: "Mike Johnson" },
  { value: "sarah_williams", label: "Sarah Williams" }
];

const dynamicOwnerOptions = [
  { value: "po_requester", label: "PO Requester" },
  { value: "supplier_owner", label: "Supplier Owner" },
  { value: "cost_center_owner", label: "Cost Center Owner" },
  { value: "department_head", label: "Department Head" },
  { value: "budget_owner", label: "Budget Owner" }
];

// Document Owner Target Role options (for Exception Rule assignment)
const documentOwnerTargetRoles = [
  { value: "po_requester", label: "PO Requester", description: "Best for Price Variances" },
  { value: "buyer", label: "Buyer", description: "Contract negotiator" },
  { value: "cost_center_manager", label: "Cost Center Manager", description: "Budget owner" }
];

const holdTypeOptions = [
  { value: "awaiting_credit_note", label: "Awaiting Credit Note" },
  { value: "disputed", label: "Disputed" },
  { value: "payment_block", label: "Payment Block" },
  { value: "vendor_investigation", label: "Supplier Investigation" },
  { value: "internal_inquiry", label: "Internal Inquiry" },
  { value: "legal_hold", label: "Legal Hold" },
  { value: "quality_hold", label: "Quality Hold" },
  { value: "variance_hold", label: "Variance Hold" },
  { value: "compliance_hold", label: "Compliance Hold" }
];

const creditReasonOptions = [
  { value: "price_variance", label: "Price Variance" },
  { value: "quantity_variance", label: "Quantity Discrepancy" },
  { value: "damaged_goods", label: "Damaged Goods" },
  { value: "wrong_item", label: "Wrong Item Received" },
  { value: "duplicate_invoice", label: "Duplicate Document" },
  { value: "service_not_rendered", label: "Service Not Rendered" },
  { value: "billing_error", label: "Billing Error" },
  { value: "other", label: "Other (Specify in Message)" }
];

const creditAmountTypeOptions = [
  { value: "full_invoice", label: "Full Document Amount" },
  { value: "variance_amount", label: "Variance Amount Only" },
  { value: "specific_amount", label: "Specific Amount" }
];

const responseDeadlineOptions = [
  { value: "3", label: "3 Business Days" },
  { value: "5", label: "5 Business Days" },
  { value: "7", label: "7 Business Days" },
  { value: "10", label: "10 Business Days" },
  { value: "14", label: "14 Business Days" }
];

const operatorOptions = [
  { value: "equals", label: "equals" },
  { value: "not_equals", label: "does not equal" },
  { value: "greater_than", label: "is greater than" },
  { value: "less_than", label: "is less than" },
  { value: "contains", label: "contains" },
  { value: "starts_with", label: "starts with" },
  { value: "exists", label: "exists" },
  { value: "not_exists", label: "does not exist" },
  // Aliases for smart condition operators
  { value: "gt", label: ">" },
  { value: "gte", label: ">=" },
  { value: "lt", label: "<" },
  { value: "lte", label: "<=" },
  { value: "gt_amount", label: "> $ Amount" },
  { value: "gt_percent", label: "> % Percentage" },
  { value: "any_overage", label: "Any Overage" },
  { value: "before", label: "before" },
  { value: "after", label: "after" },
  { value: "in", label: "is one of" }
];

// Helper to get operator label from either smart condition def or legacy options
// Generic type accepts any condition def with operators property
const getOperatorLabel = (operator: string, condDef?: { operators?: { value: string; label: string }[] }): string => {
  if (condDef?.operators) {
    const opDef = condDef.operators.find(o => o.value === operator);
    if (opDef) return opDef.label;
  }
  const legacyOp = operatorOptions.find(o => o.value === operator);
  return legacyOp?.label || operator;
};

type ActionOption = { 
  value: string; 
  label: string; 
  category?: string; 
  requiresInput?: "role" | "user" | "dynamic" | "text" | "hold" | "document_owner" | "audit_comment" | "rejection_reason" | "credit_request" | "approval_note"; 
  description?: string;
  warning?: boolean;
};

const actionOptions: Record<RuleType, ActionOption[]> = {
  auto_approval: [
    { value: "approve", label: "Auto-Approve & Post", requiresInput: "approval_note" }
  ],
  routing: [
    { value: "route_to_approver", label: "Route to approver" },
    { value: "route_to_department", label: "Route to department head" },
    { value: "route_to_cfo", label: "Escalate to CFO" },
    { value: "add_reviewer", label: "Add additional reviewer" }
  ],
  coding_allocation: [
    { value: "assign_gl", label: "Assign GL Account" },
    { value: "assign_cost_center", label: "Assign Cost Center" },
    { value: "assign_project", label: "Assign Project / WBS" },
    { value: "assign_tax_code", label: "Assign Tax Code" },
    { value: "split_allocation", label: "Apply Split Allocation" }
  ],
  exception: [
    // Resolution Assignment group
    { value: "assign_to_user", label: "Assign to User", category: "assignment", requiresInput: "user" },
    { value: "assign_to_role", label: "Assign to Role", category: "assignment", requiresInput: "role" },
    { value: "assign_to_document_owner", label: "Assign to Document Owner", category: "assignment", requiresInput: "document_owner" },
    // Automated Resolution group
    { value: "auto_accept_force", label: "Auto-Accept (Force Match)", category: "resolution", requiresInput: "audit_comment", warning: true },
    { value: "auto_reject", label: "Auto-Reject", category: "resolution", requiresInput: "rejection_reason" },
    { value: "request_credit", label: "Request Credit", category: "resolution", requiresInput: "credit_request" },
    // Status Flags group
    { value: "place_on_hold", label: "Place on Hold", category: "status", requiresInput: "hold" },
    { value: "flag_fraud", label: "Flag for Review", category: "status", requiresInput: "role" }
  ],
  validation: [
    { value: "reject_return_vendor", label: "Reject & Return to Supplier", category: "critical", requiresInput: "rejection_reason", description: "Triggers email to supplier with rejection reason" },
    { value: "block_processing", label: "Block Document Processing", category: "critical", description: "Internal block - stops document from progressing" },
    { value: "flag_for_review", label: "Flag for Review", category: "soft", requiresInput: "role", description: "Soft block - routes to reviewer queue" },
    { value: "add_warning_note", label: "Add Warning Note", category: "notification", requiresInput: "text", description: "Does not stop flow - adds header note visible to processors" },
    { value: "trigger_notification", label: "Trigger Notification", category: "notification", requiresInput: "role", description: "Alerts specific user, user group, or role" },
    { value: "auto_correct_value", label: "Auto-Correct Value", category: "automation", requiresInput: "dynamic", description: "Modifies data automatically based on rule logic" }
  ],
  matching: [
    { value: "match_po", label: "Match with Purchase Order" },
    { value: "match_receipt", label: "Match with Receipt" },
    { value: "three_way_match", label: "Perform 3-way match" },
    { value: "tolerance_check", label: "Apply tolerance matching" }
  ]
};

// Sequential Filtering for Data Quality Actions - prevents invalid combinations
const getAvailableValidationActions = (selectedActionTypes: string[], currentActionId?: string) => {
  const allActions = actionOptions.validation;
  const otherSelectedTypes = selectedActionTypes.filter((_, idx) => 
    currentActionId ? selectedActionTypes[idx] !== currentActionId : true
  );
  
  // Get types of actions already selected (excluding current one being edited)
  const hasTerminator = otherSelectedTypes.includes("reject_return_vendor") || otherSelectedTypes.includes("block_processing");
  const hasReview = otherSelectedTypes.includes("flag_for_review");
  const hasFix = otherSelectedTypes.includes("auto_correct_value");
  const onlySideEffects = otherSelectedTypes.every(t => t === "add_warning_note" || t === "trigger_notification");
  
  // Scenario A: Terminator Rule - if Reject or Block selected, only allow notifications
  if (hasTerminator) {
    return allActions.map(opt => ({
      ...opt,
      disabled: !["add_warning_note", "trigger_notification"].includes(opt.value),
      disabledReason: opt.value === "reject_return_vendor" || opt.value === "block_processing" 
        ? "Cannot add another terminating action"
        : opt.value === "flag_for_review"
          ? "Cannot flag for review when document is already terminated"
          : opt.value === "auto_correct_value"
            ? "Cannot auto-correct a terminated document"
            : undefined
    }));
  }
  
  // Scenario B: Review Rule - if Flag for Review selected
  if (hasReview) {
    return allActions.map(opt => ({
      ...opt,
      disabled: !["auto_correct_value", "add_warning_note", "trigger_notification"].includes(opt.value),
      disabledReason: opt.value === "reject_return_vendor"
        ? "Cannot reject a document already flagged for review"
        : opt.value === "block_processing"
          ? "Cannot block a document already flagged for review"
          : opt.value === "flag_for_review"
            ? "Document is already flagged for review"
            : undefined
    }));
  }
  
  // Scenario C: Fix Rule - if Auto-Correct selected
  if (hasFix) {
    return allActions.map(opt => ({
      ...opt,
      disabled: !["flag_for_review", "add_warning_note", "trigger_notification"].includes(opt.value),
      disabledReason: opt.value === "reject_return_vendor"
        ? "Cannot reject a document that is being auto-corrected"
        : opt.value === "block_processing"
          ? "Cannot block a document that is being auto-corrected"
          : opt.value === "auto_correct_value"
            ? "Auto-correct is already configured"
            : undefined
    }));
  }
  
  // Scenario D: Side Effect Rule - only warnings/notifications selected, allow all except duplicates
  if (onlySideEffects || otherSelectedTypes.length === 0) {
    return allActions.map(opt => ({
      ...opt,
      disabled: otherSelectedTypes.includes(opt.value),
      disabledReason: otherSelectedTypes.includes(opt.value) ? "This action is already added" : undefined
    }));
  }
  
  // Default: allow all except already selected
  return allActions.map(opt => ({
    ...opt,
    disabled: otherSelectedTypes.includes(opt.value),
    disabledReason: otherSelectedTypes.includes(opt.value) ? "This action is already added" : undefined
  }));
};

// Tax Codes for Coding Rules (master_data.tax_codes)
const taxCodeOptions = [
  { code: "NOTAX", description: "No Tax / Exempt", rate: 0 },
  { code: "GST5", description: "GST - Canada", rate: 5 },
  { code: "HST13", description: "HST - Ontario", rate: 13 },
  { code: "HST15", description: "HST - Atlantic", rate: 15 },
  { code: "PST7", description: "PST - British Columbia", rate: 7 },
  { code: "QST", description: "QST - Quebec", rate: 9.975 },
  { code: "UST19", description: "UST - Germany", rate: 19 },
  { code: "UST7", description: "UST - Reduced (Germany)", rate: 7 },
  { code: "VAT20", description: "VAT - UK Standard", rate: 20 },
  { code: "VAT5", description: "VAT - UK Reduced", rate: 5 },
  { code: "IVA21", description: "IVA - Spain", rate: 21 },
  { code: "SALES", description: "US Sales Tax (Avg)", rate: 8 },
];

// Line-item fields for scope detection (Coding & Allocation)
// These correspond to fields with scope: "line" in codingConditionLibrary
const LINE_ITEM_FIELDS = ["item_description", "line_type", "line_amount", "unit_price", "sku_part_number"];

// Scope detection for Coding & Allocation rules
type RuleScope = "header_level" | "line_level";

const detectScope = (conditionGroup: ConditionGroup): RuleScope => {
  // Recursively check if any condition uses a line-item field
  const hasLineItemField = (group: ConditionGroup): boolean => {
    // Check conditions in current group
    for (const cond of group.conditions) {
      // Check if field is in line-item fields list OR has scope: "line" in codingConditionLibrary
      const codingDef = codingConditionLibrary.find(c => c.value === cond.field);
      if (LINE_ITEM_FIELDS.includes(cond.field) || (codingDef && codingDef.scope === "line")) {
        return true;
      }
    }
    // Recursively check nested groups
    for (const nestedGroup of group.groups) {
      if (hasLineItemField(nestedGroup)) {
        return true;
      }
    }
    return false;
  };
  
  return hasLineItemField(conditionGroup) ? "line_level" : "header_level";
};

// Split Allocation types
interface AllocationRow {
  id: string;
  gl: string;
  costCenter: string;
  project: string;
  value: number;
}

type SplitMode = "percentage" | "fixed";

interface SplitAllocationConfig {
  mode: SplitMode;
  allocations: AllocationRow[];
}

const createDefaultConditionGroup = (): ConditionGroup => ({
  id: "root",
  combinator: "AND",
  conditions: [{ id: "1", field: "", operator: "", value: "" }],
  groups: []
});

const mockAuditHistory: AuditLogEntry[] = [
  {
    id: "ah-1",
    userId: "u1",
    userName: "Mike S.",
    userAvatar: "",
    action: "updated",
    timestamp: new Date(Date.now() - 2 * 60 * 60000).toISOString(),
    field: "Condition",
    oldValue: "Amount > $500",
    newValue: "Amount > $1,000",
    description: "Changed Condition: Amount > $500 → $1,000"
  },
  {
    id: "ah-2",
    userId: "u2",
    userName: "Sarah J.",
    userAvatar: "",
    action: "activated",
    timestamp: new Date(Date.now() - 24 * 60 * 60000).toISOString(),
    description: "Activated Rule"
  },
  {
    id: "ah-3",
    userId: "u1",
    userName: "Mike S.",
    userAvatar: "",
    action: "updated",
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60000).toISOString(),
    field: "Description",
    oldValue: "Auto approve small documents",
    newValue: "Automatically approve documents under $500 from verified suppliers with matching PO numbers.",
    description: "Updated Description"
  },
  {
    id: "ah-4",
    userId: "u3",
    userName: "Emily D.",
    userAvatar: "",
    action: "created",
    timestamp: new Date(Date.now() - 7 * 24 * 60 * 60000).toISOString(),
    description: "Created Rule"
  }
];

const initialRules: BusinessRule[] = [
  {
    id: "1",
    name: "Auto-Approve Small Purchases",
    description: "Automatically approve documents under $500 from verified suppliers with matching PO numbers.",
    ruleType: "auto_approval",
    conditionGroups: {
      id: "root",
      combinator: "AND",
      conditions: [
        { id: "c1", field: "invoice_amount", operator: "less_than", value: "500" },
        { id: "c2", field: "vendor_type", operator: "equals", value: "verified" }
      ],
      groups: []
    },
    actions: [{ id: "a1", type: "approve", value: "" }],
    isActive: true,
    aiGenerated: true,
    createdAt: "2024-01-15",
    priority: 10,
    conditionSummary: "Document Amount < $500 AND Supplier Type = Verified",
    stopProcessing: true,
    metricsCount: 340,
    lastTriggeredAt: new Date(Date.now() - 2 * 60000).toISOString(),
    scope: { type: "global", companyCodes: [], erpSystems: [] },
    auditHistory: mockAuditHistory,
    specializedSettings: {
      autoApproval: {
        maxAutoApprovalAmount: 500,
        auditSamplingRate: 5,
        postingStrategy: "post_immediately",
        holdDaysBuffer: 0,
        sendDigestEmail: true,
        digestEmailRecipient: "ap-team@company.com"
      }
    }
  },
  {
    id: "2",
    name: "Route High-Value Invoices",
    description: "Send documents over $10,000 to CFO for additional approval regardless of other criteria.",
    ruleType: "routing",
    conditionGroups: {
      id: "root",
      combinator: "AND",
      conditions: [{ id: "c1", field: "invoice_amount", operator: "greater_than", value: "10000" }],
      groups: []
    },
    actions: [
      { id: "a1", type: "route", value: "", roleType: "hierarchy_relative", roleValue: "Requester's Manager" },
      { id: "a2", type: "route", value: "", roleType: "specific_user", roleValue: "John Smith (CFO)" }
    ],
    isActive: true,
    aiGenerated: false,
    createdAt: "2024-01-10",
    priority: 5,
    routingType: "sequential",
    approvalStrategy: "custom",
    conditionSummary: "Document Amount > $10,000",
    stopProcessing: true,
    metricsCount: 273,
    lastTriggeredAt: new Date(Date.now() - 45 * 60000).toISOString(),
    specializedSettings: {
      routing: {
        approvalStrategy: "chain_of_command",
        routingMode: "sequential",
        skipIfAutoApproved: true
      }
    }
  },
  {
    id: "3",
    name: "GL Code Assignment for IT Services",
    description: "Automatically assign GL code 6500 to all documents from IT service suppliers.",
    ruleType: "coding_allocation",
    conditionGroups: {
      id: "root",
      combinator: "AND",
      conditions: [{ id: "c1", field: "vendor_type", operator: "equals", value: "IT Services" }],
      groups: []
    },
    actions: [{ id: "a1", type: "assign_gl", value: "6500" }],
    isActive: true,
    aiGenerated: false,
    createdAt: "2024-01-08",
    priority: 20,
    conditionSummary: "Supplier Category = IT Services",
    stopProcessing: false,
    metricsCount: 232,
    scope: { type: "specific", companyCodes: ["US-100"], erpSystems: ["SAP"] },
    specializedSettings: {
      coding: {
        invoiceType: "non_po",
        overwriteExistingValues: false,
        splitAllocations: false,
        defaultCostCenter: "CC-IT-OVERHEAD"
      }
    }
  },
  {
    id: "4",
    name: "Flag Price Variances",
    description: "Create exception for documents with >10% price variance from PO line items.",
    ruleType: "exception",
    conditionGroups: {
      id: "root",
      combinator: "AND",
      conditions: [{ id: "c1", field: "price_variance", operator: "gt_percent", value: "10" }],
      groups: []
    },
    actions: [{ id: "a1", type: "create_exception", value: "Price variance exceeds threshold" }],
    isActive: true,
    aiGenerated: true,
    createdAt: "2024-01-05",
    priority: 15,
    conditionSummary: "Price Variance > 10%",
    stopProcessing: true,
    metricsCount: 72,
    scope: { type: "global", companyCodes: [], erpSystems: [] }
  },
  {
    id: "5",
    name: "Line Total Mismatch Check",
    description: "Flag documents where line item totals don't match the header total amount.",
    ruleType: "validation",
    conditionGroups: {
      id: "root",
      combinator: "AND",
      conditions: [
        { id: "c1", field: "total_amount", operator: "not_equals_sum_of_lines", value: "" }
      ],
      groups: []
    },
    actions: [{ id: "a1", type: "flag_compliance", value: "" }],
    isActive: true,
    aiGenerated: false,
    createdAt: "2024-01-12",
    priority: 3,
    conditionSummary: "Total Amount ≠ Sum of Line Items",
    stopProcessing: false,
    metricsCount: 89,
    specializedSettings: {
      dataQuality: {
        validationStrictness: "block",
        createException: true
      }
    }
  },
  {
    id: "6",
    name: "3-Way Match for Materials",
    description: "Perform 3-way match (PO, Receipt, Invoice) for all material purchases over $1,000.",
    ruleType: "matching",
    conditionGroups: {
      id: "root",
      combinator: "AND",
      conditions: [
        { id: "c1", field: "line_type", operator: "equals", value: "item" },
        { id: "c2", field: "invoice_amount", operator: "greater_than", value: "1000" }
      ],
      groups: []
    },
    actions: [{ id: "a1", type: "three_way_match", value: "" }],
    isActive: true,
    aiGenerated: true,
    createdAt: "2024-01-18",
    priority: 25,
    conditionSummary: "Category = Materials AND Amount > $1,000",
    stopProcessing: false,
    metricsCount: 156,
    specializedSettings: {
      matching: {
        toleranceType: "percentage",
        toleranceValue: 5,
        allowPartialMatch: false,
        requireReceiptMatch: true
      }
    }
  },
  {
    id: "7",
    name: "Auto-Approve Utility Bills",
    description: "Automatically approve recurring utility documents from pre-approved suppliers.",
    ruleType: "auto_approval",
    conditionGroups: {
      id: "root",
      combinator: "AND",
      conditions: [
        { id: "c1", field: "expense_category", operator: "equals", value: "Utilities" },
        { id: "c2", field: "vendor_type", operator: "equals", value: "pre-approved" }
      ],
      groups: []
    },
    actions: [{ id: "a1", type: "approve", value: "" }],
    isActive: true,
    aiGenerated: false,
    createdAt: "2024-01-20",
    priority: 12,
    conditionSummary: "Category = Utilities AND Supplier = Pre-Approved",
    stopProcessing: true,
    metricsCount: 423,
    scope: { type: "specific", companyCodes: ["DE-200", "DE-201"], erpSystems: ["SAP"] },
    specializedSettings: {
      autoApproval: {
        maxAutoApprovalAmount: 2000,
        auditSamplingRate: 10,
        postingStrategy: "wait_for_due_date",
        holdDaysBuffer: 5,
        sendDigestEmail: true,
        digestEmailRecipient: "utilities-team@company.com"
      }
    }
  },
  {
    id: "8",
    name: "Route International Payments",
    description: "Route all international supplier documents to Treasury for currency and compliance review.",
    ruleType: "routing",
    conditionGroups: {
      id: "root",
      combinator: "AND",
      conditions: [{ id: "c1", field: "supplier_country", operator: "not_equals", value: "USA" }],
      groups: []
    },
    actions: [{ id: "a1", type: "route", value: "", roleType: "user_role", roleValue: "Treasury" }],
    isActive: true,
    aiGenerated: false,
    createdAt: "2024-01-22",
    priority: 8,
    conditionSummary: "Supplier Country != USA",
    stopProcessing: false,
    metricsCount: 187,
    scope: { type: "specific", companyCodes: ["US-100", "US-101", "CA-300"], erpSystems: ["SAP", "Oracle"] },
    specializedSettings: {
      routing: {
        approvalStrategy: "direct",
        routingMode: "sequential",
        skipIfAutoApproved: false
      }
    }
  },
  {
    id: "9",
    name: "GL Code for Marketing Spend",
    description: "Assign GL code 7200 to all marketing and advertising expenses.",
    ruleType: "coding_allocation",
    conditionGroups: {
      id: "root",
      combinator: "OR",
      conditions: [
        { id: "c1", field: "expense_category", operator: "equals", value: "Marketing" },
        { id: "c2", field: "expense_category", operator: "equals", value: "Advertising" }
      ],
      groups: []
    },
    actions: [{ id: "a1", type: "assign_gl", value: "7200" }],
    isActive: true,
    aiGenerated: true,
    createdAt: "2024-01-25",
    priority: 22,
    conditionSummary: "Category = Marketing OR Advertising",
    stopProcessing: false,
    metricsCount: 298,
    scope: { type: "global", companyCodes: [], erpSystems: [] },
    specializedSettings: {
      coding: {
        invoiceType: "all",
        overwriteExistingValues: true,
        splitAllocations: false,
        defaultCostCenter: "CC-MARKETING"
      }
    }
  },
  {
    id: "10",
    name: "Validate Invoice Date Age",
    description: "Flag documents with dates more than 90 days in the past for review.",
    ruleType: "validation",
    conditionGroups: {
      id: "root",
      combinator: "AND",
      conditions: [{ id: "c1", field: "invoice_date", operator: "is_older_than_days", value: "90" }],
      groups: []
    },
    actions: [{ id: "a1", type: "flag_compliance", value: "" }],
    isActive: true,
    aiGenerated: false,
    createdAt: "2024-01-28",
    priority: 35,
    conditionSummary: "Document Date > 90 days old",
    stopProcessing: false,
    metricsCount: 45,
    scope: { type: "global", companyCodes: [], erpSystems: [] },
    specializedSettings: {
      dataQuality: {
        validationStrictness: "warn",
        createException: true
      }
    }
  },
  {
    id: "11",
    name: "Match Service Contracts",
    description: "Match service documents against active contract terms and rates.",
    ruleType: "matching",
    conditionGroups: {
      id: "root",
      combinator: "AND",
      conditions: [
        { id: "c1", field: "line_type", operator: "equals", value: "service" },
        { id: "c2", field: "contract_id", operator: "exists", value: "" }
      ],
      groups: []
    },
    actions: [{ id: "a1", type: "match_contract", value: "" }],
    isActive: true,
    aiGenerated: true,
    createdAt: "2024-01-30",
    priority: 28,
    conditionSummary: "Category = Services AND Contract exists",
    stopProcessing: false,
    metricsCount: 201,
    scope: { type: "global", companyCodes: [], erpSystems: [] },
    specializedSettings: {
      matching: {
        toleranceType: "amount",
        toleranceValue: 100,
        allowPartialMatch: true,
        requireReceiptMatch: false
      }
    }
  },
  {
    id: "12",
    name: "Rush Payment Routing",
    description: "Route documents with due dates within 3 days to Payments team for same-day processing.",
    ruleType: "routing",
    conditionGroups: {
      id: "root",
      combinator: "AND",
      conditions: [{ id: "c1", field: "due_date", operator: "before", value: "3_days" }],
      groups: []
    },
    actions: [{ id: "a1", type: "route", value: "", roleType: "user_role", roleValue: "Payments Team" }],
    isActive: false,
    aiGenerated: false,
    createdAt: "2024-02-01",
    priority: 2,
    conditionSummary: "Due Date < 3 Days",
    stopProcessing: true,
    metricsCount: 34,
    scope: { type: "global", companyCodes: [], erpSystems: [] },
    specializedSettings: {
      routing: {
        approvalStrategy: "direct",
        routingMode: "parallel",
        skipIfAutoApproved: true
      }
    }
  },
  {
    id: "13",
    name: "UK VAT Format Validation",
    description: "Validate VAT registration number format for all UK supplier documents.",
    ruleType: "validation",
    conditionGroups: {
      id: "root",
      combinator: "AND",
      conditions: [{ id: "c1", field: "supplier_tax_id", operator: "not_matches_regex", value: "^GB\\d{9}$" }],
      groups: []
    },
    actions: [{ id: "a1", type: "reject_return_vendor", value: "Invalid UK VAT registration number format. Expected format: GB followed by 9 digits." }],
    isActive: true,
    aiGenerated: false,
    createdAt: "2024-02-05",
    priority: 18,
    conditionSummary: "Supplier Tax ID does not match UK VAT regex",
    stopProcessing: false,
    metricsCount: 89,
    lastTriggeredAt: new Date(Date.now() - 5 * 60000).toISOString(),
    scope: { type: "specific", companyCodes: ["UK-400"], erpSystems: ["Oracle"] },
    specializedSettings: {
      dataQuality: {
        validationStrictness: "block",
        createException: false
      }
    }
  },
  {
    id: "14",
    name: "APAC Compliance Check",
    description: "Route APAC documents through regional compliance team for regulatory review.",
    ruleType: "routing",
    conditionGroups: {
      id: "root",
      combinator: "OR",
      conditions: [
        { id: "c1", field: "supplier_country", operator: "equals", value: "Japan" },
        { id: "c2", field: "supplier_country", operator: "equals", value: "Singapore" },
        { id: "c3", field: "supplier_country", operator: "equals", value: "Australia" }
      ],
      groups: []
    },
    actions: [{ id: "a1", type: "route", value: "", roleType: "user_role", roleValue: "APAC Compliance" }],
    isActive: true,
    aiGenerated: true,
    createdAt: "2024-02-08",
    priority: 16,
    conditionSummary: "Supplier Country in APAC Region",
    stopProcessing: false,
    metricsCount: 156,
    lastTriggeredAt: new Date(Date.now() - 30 * 60000).toISOString(),
    scope: { type: "specific", companyCodes: ["JP-500", "SG-501", "AU-502"], erpSystems: ["NetSuite"] },
    specializedSettings: {
      routing: {
        approvalStrategy: "chain_of_command",
        routingMode: "sequential",
        skipIfAutoApproved: false
      }
    }
  },
  {
    id: "15",
    name: "Oracle ERP GL Mapping",
    description: "Map legacy GL codes to new Oracle chart of accounts structure.",
    ruleType: "coding_allocation",
    conditionGroups: {
      id: "root",
      combinator: "AND",
      conditions: [{ id: "c1", field: "erp_system", operator: "equals", value: "Oracle" }],
      groups: []
    },
    actions: [{ id: "a1", type: "map_gl", value: "" }],
    isActive: true,
    aiGenerated: false,
    createdAt: "2024-02-10",
    priority: 24,
    conditionSummary: "ERP System = Oracle",
    stopProcessing: false,
    metricsCount: 445,
    lastTriggeredAt: new Date(Date.now() - 10 * 60000).toISOString(),
    scope: { type: "specific", companyCodes: ["US-101", "UK-400"], erpSystems: ["Oracle"] },
    specializedSettings: {
      coding: {
        invoiceType: "all",
        overwriteExistingValues: true,
        splitAllocations: true,
        defaultCostCenter: ""
      }
    }
  },
  {
    id: "16",
    name: "NetSuite Auto-Posting",
    description: "Automatically post approved documents to NetSuite with matched purchase orders.",
    ruleType: "auto_approval",
    conditionGroups: {
      id: "root",
      combinator: "AND",
      conditions: [
        { id: "c1", field: "status", operator: "equals", value: "approved" },
        { id: "c2", field: "po_matched", operator: "equals", value: "true" }
      ],
      groups: []
    },
    actions: [{ id: "a1", type: "post_to_erp", value: "" }],
    isActive: true,
    aiGenerated: false,
    createdAt: "2024-02-12",
    priority: 30,
    conditionSummary: "Status = Approved AND PO Matched",
    stopProcessing: true,
    metricsCount: 278,
    scope: { type: "specific", companyCodes: ["JP-500", "SG-501"], erpSystems: ["NetSuite"] },
    specializedSettings: {
      autoApproval: {
        maxAutoApprovalAmount: 10000,
        auditSamplingRate: 15,
        postingStrategy: "post_immediately",
        holdDaysBuffer: 0,
        sendDigestEmail: false,
        digestEmailRecipient: ""
      }
    }
  },
  {
    id: "sys-1",
    name: "Standard Price Variance",
    description: "Route documents with price variance to the Buyer who negotiated the PO price.",
    ruleType: "exception",
    conditionGroups: {
      id: "root",
      combinator: "AND",
      conditions: [{ id: "c1", field: "price_variance", operator: "exists", value: "" }],
      groups: []
    },
    actions: [{ id: "a1", type: "assign_to_dynamic", value: "po_requester" }],
    isActive: true,
    aiGenerated: false,
    createdAt: "2023-01-01",
    priority: 80,
    isSystemRule: true,
    conditionSummary: "Price Variance exists",
    stopProcessing: false,
    metricsCount: 344,
    scope: { type: "global", companyCodes: [], erpSystems: [] }
  },
  {
    id: "sys-2",
    name: "Quantity Mismatch",
    description: "Route documents with quantity variance to the Receiver/Warehouse for verification.",
    ruleType: "exception",
    conditionGroups: {
      id: "root",
      combinator: "AND",
      conditions: [{ id: "c1", field: "quantity_variance", operator: "exists", value: "" }],
      groups: []
    },
    actions: [{ id: "a1", type: "assign_to_role", value: "receiver" }],
    isActive: true,
    aiGenerated: false,
    createdAt: "2023-01-01",
    priority: 81,
    isSystemRule: true,
    conditionSummary: "Quantity Variance exists",
    stopProcessing: false,
    metricsCount: 317,
    scope: { type: "global", companyCodes: [], erpSystems: [] }
  },
  {
    id: "sys-3",
    name: "Missing PO Number",
    description: "Route documents without PO reference to the Requester via name matching.",
    ruleType: "exception",
    conditionGroups: {
      id: "root",
      combinator: "AND",
      conditions: [{ id: "c1", field: "missing_po", operator: "exists", value: "" }],
      groups: []
    },
    actions: [{ id: "a1", type: "assign_to_dynamic", value: "po_requester" }],
    isActive: true,
    aiGenerated: false,
    createdAt: "2023-01-01",
    priority: 82,
    isSystemRule: true,
    conditionSummary: "PO Number is missing",
    stopProcessing: false,
    metricsCount: 134,
    scope: { type: "global", companyCodes: [], erpSystems: [] }
  },
  {
    id: "sys-4",
    name: "Tax Mismatch",
    description: "Route documents with tax variance exceeding tolerance to AP Specialist for compliance review.",
    ruleType: "exception",
    conditionGroups: {
      id: "root",
      combinator: "AND",
      conditions: [{ id: "c1", field: "tax_mismatch", operator: "gt_amount", value: "1" }],
      groups: []
    },
    actions: [{ id: "a1", type: "assign_to_role", value: "ap_clerk" }],
    isActive: true,
    aiGenerated: false,
    createdAt: "2023-01-01",
    priority: 83,
    isSystemRule: true,
    conditionSummary: "Tax Variance > Tolerance",
    stopProcessing: false,
    metricsCount: 198,
    scope: { type: "global", companyCodes: [], erpSystems: [] }
  },
  {
    id: "sys-5",
    name: "Suspected Duplicate",
    description: "Route suspected duplicate documents to AP Manager for fraud review and senior approval.",
    ruleType: "exception",
    conditionGroups: {
      id: "root",
      combinator: "AND",
      conditions: [{ id: "c1", field: "duplicate_invoice", operator: "exists", value: "" }],
      groups: []
    },
    actions: [{ id: "a1", type: "assign_to_role", value: "ap_manager" }],
    isActive: true,
    aiGenerated: false,
    createdAt: "2023-01-01",
    priority: 84,
    isSystemRule: true,
    conditionSummary: "Duplicate Flag is True",
    stopProcessing: true,
    metricsCount: 347,
    scope: { type: "global", companyCodes: [], erpSystems: [] }
  },
  {
    id: "sys-tax-1",
    name: "Tax Code: HST - Ontario (CA)",
    description: "Assign HST 13% tax code for domestic transactions in Ontario, Canada.",
    ruleType: "coding_allocation",
    conditionGroups: {
      id: "root",
      combinator: "AND",
      conditions: [
        { id: "c1", field: "supplier_country", operator: "equals", value: "CA" },
        { id: "c2", field: "ship_to_country", operator: "equals", value: "CA" },
        { id: "c3", field: "province_state", operator: "equals", value: "ON" }
      ],
      groups: []
    },
    actions: [{ id: "a1", type: "assign_tax_code", value: "HST13" }],
    isActive: true,
    aiGenerated: false,
    createdAt: "2023-01-01",
    priority: 100,
    isSystemRule: true,
    conditionSummary: "Supplier Country = CA AND Ship-to = CA AND Province = Ontario",
    stopProcessing: false,
    metricsCount: 0,
    scope: { type: "specific", companyCodes: ["CA001"], erpSystems: [] },
    specializedSettings: {
      coding: {
        invoiceType: "all",
        overwriteExistingValues: false,
        splitAllocations: false,
        defaultCostCenter: ""
      }
    }
  },
  {
    id: "sys-tax-2",
    name: "Tax Code: GST - British Columbia (CA)",
    description: "Assign GST 5% tax code for domestic transactions in British Columbia, Canada.",
    ruleType: "coding_allocation",
    conditionGroups: {
      id: "root",
      combinator: "AND",
      conditions: [
        { id: "c1", field: "supplier_country", operator: "equals", value: "CA" },
        { id: "c2", field: "ship_to_country", operator: "equals", value: "CA" },
        { id: "c3", field: "province_state", operator: "equals", value: "BC" }
      ],
      groups: []
    },
    actions: [{ id: "a1", type: "assign_tax_code", value: "GST5" }],
    isActive: true,
    aiGenerated: false,
    createdAt: "2023-01-01",
    priority: 100,
    isSystemRule: true,
    conditionSummary: "Supplier Country = CA AND Ship-to = CA AND Province = BC",
    stopProcessing: false,
    metricsCount: 0,
    scope: { type: "specific", companyCodes: ["CA001"], erpSystems: [] },
    specializedSettings: {
      coding: {
        invoiceType: "all",
        overwriteExistingValues: false,
        splitAllocations: false,
        defaultCostCenter: ""
      }
    }
  },
  {
    id: "sys-tax-3",
    name: "Tax Code: UST - Germany",
    description: "Assign UST 19% tax code for domestic transactions in Germany.",
    ruleType: "coding_allocation",
    conditionGroups: {
      id: "root",
      combinator: "AND",
      conditions: [
        { id: "c1", field: "supplier_country", operator: "equals", value: "DE" },
        { id: "c2", field: "ship_to_country", operator: "equals", value: "DE" }
      ],
      groups: []
    },
    actions: [{ id: "a1", type: "assign_tax_code", value: "UST19" }],
    isActive: true,
    aiGenerated: false,
    createdAt: "2023-01-01",
    priority: 100,
    isSystemRule: true,
    conditionSummary: "Supplier Country = DE AND Ship-to = DE",
    stopProcessing: false,
    metricsCount: 0,
    scope: { type: "specific", companyCodes: ["DE001"], erpSystems: ["SAP"] },
    specializedSettings: {
      coding: {
        invoiceType: "all",
        overwriteExistingValues: false,
        splitAllocations: false,
        defaultCostCenter: ""
      }
    }
  }
];

// Sample audit-history generator so every rule has a populated Audit History tab.
const auditUsers = [
  { userId: "u1", userName: "Mike S." },
  { userId: "u2", userName: "Sarah J." },
  { userId: "u3", userName: "Emily D." },
  { userId: "u4", userName: "David K." },
  { userId: "u5", userName: "Priya N." },
];

const generateSampleAuditHistory = (rule: BusinessRule): AuditLogEntry[] => {
  const day = 24 * 60 * 60000;
  const now = Date.now();
  const seed = (rule.id + rule.name).split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const pick = (offset: number) => auditUsers[(seed + offset) % auditUsers.length];
  const creator = pick(0);
  const activator = pick(2);
  const editor = pick(4);

  const createdMs = rule.createdAt ? new Date(rule.createdAt).getTime() : now - 30 * day;
  // Guarantee a sensible, past chronological order: created < activated < updated < now
  const createdTs = Math.min(createdMs, now - 6 * day);
  const activatedTs = createdTs + day;
  const updatedTs = now - (((seed % 5) + 1) * 60 * 60000);

  const prevPriority = Math.max(0, rule.priority - 10);

  return [
    {
      id: `${rule.id}-ah-updated`,
      userId: editor.userId,
      userName: editor.userName,
      userAvatar: "",
      action: "updated",
      timestamp: new Date(updatedTs).toISOString(),
      field: "Priority",
      oldValue: String(prevPriority),
      newValue: String(rule.priority),
      description: `Updated Priority: ${prevPriority} → ${rule.priority}`,
    },
    {
      id: `${rule.id}-ah-activated`,
      userId: activator.userId,
      userName: activator.userName,
      userAvatar: "",
      action: rule.isActive ? "activated" : "deactivated",
      timestamp: new Date(activatedTs).toISOString(),
      description: rule.isActive ? "Activated Rule" : "Deactivated Rule",
    },
    {
      id: `${rule.id}-ah-created`,
      userId: creator.userId,
      userName: creator.userName,
      userAvatar: "",
      action: "created",
      timestamp: new Date(createdTs).toISOString(),
      description: "Created Rule",
    },
  ];
};

// Attach generated audit history to any rule that does not already have entries.
const initialRulesWithAudit: BusinessRule[] = initialRules.map(rule =>
  rule.auditHistory && rule.auditHistory.length > 0
    ? rule
    : { ...rule, auditHistory: generateSampleAuditHistory(rule) }
);

const getCategoryForRule = (rule: BusinessRule): RuleCategory[] => {
  switch (rule.ruleType) {
    case "validation":
      return ["validation"];
    case "matching":
      return ["matching"];
    case "coding_allocation":
      return ["coding"];
    case "exception":
      return ["exception"];
    case "auto_approval":
      return ["approval"];
    case "routing":
      return ["routing"];
    default:
      return [];
  }
};


// Sortable Row Component for drag-and-drop
interface SortableRowProps {
  rule: BusinessRule;
  rowIndex: number;
  isSelected: boolean;
  onToggleSelection: () => void;
  onToggleRule: (active: boolean) => void;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
  ruleTypeConfig: Record<string, { label: string; color: string; icon: any; phase?: number; phaseLabel?: string }>;
  dragDisabled?: boolean;
  scopeFilter: string[];
  isLast?: boolean;
  onToggleStopProcessing?: (ruleId: string, newValue: boolean) => void;
}

function SortableRow({ rule, rowIndex, isSelected, onToggleSelection, onToggleRule, onView, onEdit, onDelete, ruleTypeConfig, dragDisabled = false, scopeFilter, isLast = false, onToggleStopProcessing }: SortableRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: rule.id, disabled: dragDisabled });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 1000 : 'auto' as const,
  };

  const typeConfig = ruleTypeConfig[rule.ruleType];
  
  // Check if this is an inherited global rule (shown because of entity filter)
  const isInherited = !scopeFilter.includes("all") && 
    !scopeFilter.includes("global") && 
    (rule.scope?.type === "global" || !rule.scope);

  return (
    <TableRow 
      ref={setNodeRef}
      style={style}
      className={isDragging ? "bg-muted" : ""}
      data-testid={`row-rule-${rule.id}`}
    >
      <TableCell>
        <Checkbox
          checked={isSelected}
          onCheckedChange={onToggleSelection}
          data-testid={`checkbox-rule-${rule.id}`}
        />
      </TableCell>
      <TableCell className="align-middle">
        {/* Visual Flow Indicator - Clickable */}
        <div className="relative flex flex-col items-center">
          {/* Top connector line */}
          {rowIndex > 1 && (
            <div className="absolute -top-4 w-0.5 h-4 bg-border" />
          )}
          {/* Flow indicator icon - Clickable */}
          {rule.stopProcessing ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => onToggleStopProcessing?.(rule.id, false)}
                  className="w-6 h-6 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors cursor-pointer"
                  data-testid={`button-flow-${rule.id}`}
                >
                  <Octagon className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs font-medium">Stop Execution</p>
                <p className="text-xs text-muted-foreground">If matched, execute actions and exit this Phase immediately.</p>
                <p className="text-xs text-blue-500 mt-1">Click to toggle to Continue</p>
              </TooltipContent>
            </Tooltip>
          ) : (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => onToggleStopProcessing?.(rule.id, true)}
                  className="w-6 h-6 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors cursor-pointer"
                  data-testid={`button-flow-${rule.id}`}
                >
                  <ArrowDown className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs font-medium">Continue</p>
                <p className="text-xs text-muted-foreground">If matched, execute actions and check the next rule.</p>
                <p className="text-xs text-blue-500 mt-1">Click to toggle to Stop</p>
              </TooltipContent>
            </Tooltip>
          )}
          {/* Bottom connector line */}
          {!isLast && !rule.stopProcessing && (
            <div className="absolute -bottom-4 w-0.5 h-4 bg-border" />
          )}
        </div>
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-1">
          {!dragDisabled ? (
            <button
              {...attributes}
              {...listeners}
              className="cursor-grab active:cursor-grabbing touch-none"
              data-testid={`drag-handle-${rule.id}`}
            >
              <GripVertical className="h-4 w-4 text-muted-foreground hover:text-foreground transition-colors" />
            </button>
          ) : (
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="cursor-not-allowed" data-testid={`drag-handle-disabled-${rule.id}`}>
                  <GripVertical className="h-4 w-4 text-muted-foreground/30" />
                </span>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">Clear filters to reorder rules.</p>
              </TooltipContent>
            </Tooltip>
          )}
          <span className="text-sm font-medium text-muted-foreground w-4 text-center">{rowIndex}</span>
        </div>
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <button
            onClick={onView}
            className="font-medium text-left hover:text-primary hover:underline transition-colors"
            data-testid={`button-view-rule-name-${rule.id}`}
          >
            {rule.name}
          </button>
          {rule.aiGenerated && (
            <Badge variant="outline" className="gap-1 text-xs">
              <Sparkles className="h-3 w-3" />
              AI
            </Badge>
          )}
          {isInherited && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge variant="outline" className="gap-1 text-xs bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800">
                  <Lock className="h-3 w-3" />
                  Inherited
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">This global rule applies to all entities. Editing will affect other entities.</p>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      </TableCell>
      <TableCell>
        {rule.scope?.type === "global" || !rule.scope ? (
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Globe className="h-3.5 w-3.5" />
            <span className="text-sm">Global</span>
          </div>
        ) : rule.scope.companyCodes.length === 1 ? (
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Building2 className="h-3.5 w-3.5" />
            <span className="text-sm">{rule.scope.companyCodes[0]}</span>
          </div>
        ) : (
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-1.5 text-muted-foreground cursor-help">
                <Layers className="h-3.5 w-3.5" />
                <span className="text-sm">{rule.scope.companyCodes.length} Entities</span>
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-xs">{rule.scope.companyCodes.join(", ")}</p>
            </TooltipContent>
          </Tooltip>
        )}
      </TableCell>
      <TableCell>
        <Tooltip>
          <TooltipTrigger asChild>
            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium cursor-help ${typeConfig?.color || 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>
              {typeConfig?.label || rule.ruleType}
            </span>
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-xs">{typeConfig?.phaseLabel || 'Execution phase'}</p>
          </TooltipContent>
        </Tooltip>
      </TableCell>
      <TableCell className="hidden lg:table-cell align-middle">
        <span className="text-sm text-muted-foreground line-clamp-2">
          {rule.conditionSummary || <em className="text-gray-400 dark:text-gray-500">No specific conditions set</em>}
        </span>
      </TableCell>
      <TableCell className="hidden md:table-cell align-middle">
        <div className="text-sm space-y-0.5">
          <div>
            <span className="font-medium">{rule.metricsCount || 0}</span>
            <span className="text-muted-foreground ml-1">documents</span>
          </div>
          <div className="text-xs text-muted-foreground">
            Last run: {getRelativeTime(rule.lastTriggeredAt)}
          </div>
        </div>
      </TableCell>
      <TableCell className="align-middle">
        <Switch 
          checked={rule.isActive} 
          onCheckedChange={onToggleRule}
          data-testid={`switch-rule-${rule.id}`}
        />
      </TableCell>
      <TableCell className="align-middle">
        <div className="flex items-center gap-1">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8"
            onClick={onEdit}
            data-testid={`button-edit-${rule.id}`}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-destructive hover:text-destructive"
            onClick={onDelete}
            data-testid={`button-delete-${rule.id}`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

// Sortable wrapper for card view drag-and-drop reordering
function SortableRuleCardWrapper({
  id,
  disabled = false,
  children,
}: {
  id: string;
  disabled?: boolean;
  children: (dragHandleProps: Record<string, any>) => JSX.Element;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id, disabled });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={isDragging ? "opacity-60 relative z-50 shadow-lg rounded-md" : undefined}
      data-testid={`sortable-card-${id}`}
    >
      {children({ ...attributes, ...listeners })}
    </div>
  );
}

// Static Row Component for when drag is disabled (no useSortable hook)
interface StaticRowProps {
  rule: BusinessRule;
  rowIndex: number;
  isSelected: boolean;
  onToggleSelection: () => void;
  onToggleRule: (active: boolean) => void;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
  ruleTypeConfig: Record<string, { label: string; color: string; icon: any; phase?: number; phaseLabel?: string }>;
  scopeFilter: string[];
  isLast?: boolean;
  onToggleStopProcessing?: (ruleId: string, newValue: boolean) => void;
}

function StaticRow({ rule, rowIndex, isSelected, onToggleSelection, onToggleRule, onView, onEdit, onDelete, ruleTypeConfig, scopeFilter, isLast = false, onToggleStopProcessing }: StaticRowProps) {
  const typeConfig = ruleTypeConfig[rule.ruleType];
  
  // Check if this is an inherited global rule (shown because of entity filter)
  const isInherited = !scopeFilter.includes("all") && 
    !scopeFilter.includes("global") && 
    (rule.scope?.type === "global" || !rule.scope);

  return (
    <TableRow data-testid={`row-rule-${rule.id}`}>
      <TableCell>
        <Checkbox
          checked={isSelected}
          onCheckedChange={onToggleSelection}
          data-testid={`checkbox-rule-${rule.id}`}
        />
      </TableCell>
      <TableCell className="align-middle">
        {/* Visual Flow Indicator - Clickable */}
        <div className="relative flex flex-col items-center">
          {/* Top connector line */}
          {rowIndex > 1 && (
            <div className="absolute -top-4 w-0.5 h-4 bg-border" />
          )}
          {/* Flow indicator icon - Clickable */}
          {rule.stopProcessing ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => onToggleStopProcessing?.(rule.id, false)}
                  className="w-6 h-6 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors cursor-pointer"
                  data-testid={`button-flow-${rule.id}`}
                >
                  <Octagon className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs font-medium">Stop Execution</p>
                <p className="text-xs text-muted-foreground">If matched, execute actions and exit this Phase immediately.</p>
                <p className="text-xs text-blue-500 mt-1">Click to toggle to Continue</p>
              </TooltipContent>
            </Tooltip>
          ) : (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => onToggleStopProcessing?.(rule.id, true)}
                  className="w-6 h-6 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors cursor-pointer"
                  data-testid={`button-flow-${rule.id}`}
                >
                  <ArrowDown className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs font-medium">Continue</p>
                <p className="text-xs text-muted-foreground">If matched, execute actions and check the next rule.</p>
                <p className="text-xs text-blue-500 mt-1">Click to toggle to Stop</p>
              </TooltipContent>
            </Tooltip>
          )}
          {/* Bottom connector line */}
          {!isLast && !rule.stopProcessing && (
            <div className="absolute -bottom-4 w-0.5 h-4 bg-border" />
          )}
        </div>
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="cursor-not-allowed" data-testid={`drag-handle-disabled-${rule.id}`}>
                <GripVertical className="h-4 w-4 text-muted-foreground/30" />
              </span>
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-xs">Clear filters to reorder rules.</p>
            </TooltipContent>
          </Tooltip>
          <span className="text-sm font-medium text-muted-foreground w-4 text-center">{rowIndex}</span>
        </div>
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <button
            onClick={onView}
            className="font-medium text-left hover:text-primary hover:underline transition-colors"
            data-testid={`button-view-rule-name-${rule.id}`}
          >
            {rule.name}
          </button>
          {rule.aiGenerated && (
            <Badge variant="outline" className="gap-1 text-xs">
              <Sparkles className="h-3 w-3" />
              AI
            </Badge>
          )}
          {isInherited && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge variant="outline" className="gap-1 text-xs bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800">
                  <Lock className="h-3 w-3" />
                  Inherited
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">This global rule applies to all entities. Editing will affect other entities.</p>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      </TableCell>
      <TableCell>
        {rule.scope?.type === "global" || !rule.scope ? (
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Globe className="h-3.5 w-3.5" />
            <span className="text-sm">Global</span>
          </div>
        ) : rule.scope.companyCodes.length === 1 ? (
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Building2 className="h-3.5 w-3.5" />
            <span className="text-sm">{rule.scope.companyCodes[0]}</span>
          </div>
        ) : (
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-1.5 text-muted-foreground cursor-help">
                <Layers className="h-3.5 w-3.5" />
                <span className="text-sm">{rule.scope.companyCodes.length} Entities</span>
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-xs">{rule.scope.companyCodes.join(", ")}</p>
            </TooltipContent>
          </Tooltip>
        )}
      </TableCell>
      <TableCell>
        <Tooltip>
          <TooltipTrigger asChild>
            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium cursor-help ${typeConfig?.color || 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>
              {typeConfig?.label || rule.ruleType}
            </span>
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-xs">{typeConfig?.phaseLabel || 'Execution phase'}</p>
          </TooltipContent>
        </Tooltip>
      </TableCell>
      <TableCell className="hidden lg:table-cell align-middle">
        <span className="text-sm text-muted-foreground line-clamp-2">
          {rule.conditionSummary || <em className="text-gray-400 dark:text-gray-500">No specific conditions set</em>}
        </span>
      </TableCell>
      <TableCell className="hidden md:table-cell align-middle">
        <div className="text-sm space-y-0.5">
          <div>
            <span className="font-medium">{rule.metricsCount || 0}</span>
            <span className="text-muted-foreground ml-1">documents</span>
          </div>
          <div className="text-xs text-muted-foreground">
            Last run: {getRelativeTime(rule.lastTriggeredAt)}
          </div>
        </div>
      </TableCell>
      <TableCell className="align-middle">
        <Switch 
          checked={rule.isActive} 
          onCheckedChange={onToggleRule}
          data-testid={`switch-rule-${rule.id}`}
        />
      </TableCell>
      <TableCell className="align-middle">
        <div className="flex items-center gap-1">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8"
            onClick={onEdit}
            data-testid={`button-edit-${rule.id}`}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-destructive hover:text-destructive"
            onClick={onDelete}
            data-testid={`button-delete-${rule.id}`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

export default function BusinessRules() {
  const { toast } = useToast();
  const { aiMode: currentAIMode } = useSettings();
  const { hasAction } = useRoleImpersonation();
  const [rules, setRules] = useState<BusinessRule[]>(initialRulesWithAudit);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("card");
  const [activeCategory, setActiveCategory] = useState<RuleCategory>("all");
  const [collapsedPhases, setCollapsedPhases] = useState<Set<number | "system">>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [sortColumn, setSortColumn] = useState<SortColumn>("priority");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [selectedRules, setSelectedRules] = useState<Set<string>>(new Set());
  const [metricsTimeframe, setMetricsTimeframe] = useState<MetricsTimeframe>("30d");
  const [dialogStep, setDialogStep] = useState<"type" | "build" | "ai" | "preview">("type");
  const [selectedType, setSelectedType] = useState<RuleType | null>(null);
  const [useAI, setUseAI] = useState(false);
  // Edit mode: when set, the create dialog/builder is reused to edit an existing rule
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [editingRuleOriginal, setEditingRuleOriginal] = useState<BusinessRule | null>(null);
  
  const [ruleName, setRuleName] = useState("");
  const [ruleDescription, setRuleDescription] = useState("");
  const [conditionGroups, setConditionGroups] = useState<ConditionGroup>(createDefaultConditionGroup());

  // Custom fields from Field Settings (localStorage-backed)
  const readCustomFields = () => {
    try {
      const header: { id: string; name: string; label: string; type: string; availableRuleTypes?: string[] }[] = JSON.parse(localStorage.getItem("alevate_custom_header_fields") ?? "[]");
      const line: { id: string; name: string; label: string; type: string; availableRuleTypes?: string[] }[] = JSON.parse(localStorage.getItem("alevate_custom_line_fields") ?? "[]");
      return [...header, ...line];
    } catch { return []; }
  };
  const [customFieldsFromStorage, setCustomFieldsFromStorage] = useState(readCustomFields);
  useEffect(() => {
    const handler = () => setCustomFieldsFromStorage(readCustomFields());
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  const RULE_TYPE_TO_CATEGORY: Record<string, string> = {
    auto_approval: "Auto-Approval",
    routing: "Approval Routing",
    coding_allocation: "Coding & Allocation",
    exception: "Exception",
    validation: "Data Quality",
    matching: "Matching",
  };
  const relevantCustomFields = customFieldsFromStorage.filter(f =>
    selectedType && f.availableRuleTypes && f.availableRuleTypes.includes(RULE_TYPE_TO_CATEGORY[selectedType])
  );

  const [actions, setActions] = useState<Action[]>([
    { id: "1", type: "", value: "" }
  ]);
  const [approvalStrategy, setApprovalStrategy] = useState<ApprovalStrategy>("custom");
  const [routingType, setRoutingType] = useState<RoutingType>("sequential");
  const [approvalLevelConfigs, setApprovalLevelConfigs] = useState<ApprovalLevelConfig[]>([
    { id: "level-1", approvers: [{ id: "a-1-1", approverType: "", approverValue: "", required: false }], minApprovals: 1 },
  ]);
  const [approvalLevelFilters, setApprovalLevelFilters] = useState<Record<string, string>>({});
  const [lineSplitLevels, setLineSplitLevels] = useState<LineSplitLevel[]>([
    { id: "ls-level-1", groupBy: "cost_center", approvers: [{ id: "ls-a-1", approverType: "", approverValue: "", required: false }], minApprovals: 1 },
  ]);
  const [lineSplitLevelFilters, setLineSplitLevelFilters] = useState<Record<string, string>>({});
  const [slaEnabled, setSlaEnabled] = useState(false);
  const [slaDays, setSlaDays] = useState("3");
  const [slaAction, setSlaAction] = useState<"escalate" | "reassign">("reassign");
  const [slaEscalationRole, setSlaEscalationRole] = useState("ap_manager");
  const [actionLogic, setActionLogic] = useState<"and" | "or">("or");
  const [testResult, setTestResult] = useState<TestResult>({ isLoading: false, matchCount: null, sampleInvoices: [] });
  const [roleValueFilter, setRoleValueFilter] = useState<Record<string, string>>({});
  
  // Ref map for rejection message textareas (for tag insertion)
  const rejectionTextareaRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});
  
  // Available tags for rejection messages
  const rejectionMessageTags = [
    { tag: "{Document_Number}", label: "Document Number" },
    { tag: "{Document_Date}", label: "Document Date" },
    { tag: "{Missing_Field}", label: "Missing Field" },
    { tag: "{Rule_Description}", label: "Rule Description" }
  ];
  
  // Handler to insert tag into rejection message at cursor position
  const handleInsertTag = (actionId: string, tagName: string) => {
    const textarea = rejectionTextareaRefs.current[actionId];
    const currentAction = actions.find(a => a.id === actionId);
    if (!currentAction) return;
    
    const currentValue = currentAction.value || "";
    let newValue: string;
    
    if (textarea) {
      // Insert at cursor position if textarea is available
      const start = textarea.selectionStart || currentValue.length;
      const end = textarea.selectionEnd || currentValue.length;
      newValue = currentValue.slice(0, start) + tagName + currentValue.slice(end);
      
      // Update the action value
      updateAction(actionId, "value", newValue);
      
      // Focus and set cursor position after the inserted tag
      setTimeout(() => {
        textarea.focus();
        const newCursorPos = start + tagName.length;
        textarea.setSelectionRange(newCursorPos, newCursorPos);
      }, 0);
    } else {
      // Append to end if no textarea ref
      newValue = currentValue + tagName;
      updateAction(actionId, "value", newValue);
    }
  };
  
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiMessages, setAiMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const [isAiThinking, setIsAiThinking] = useState(false);
  
  // Matching rule configuration state
  const [matchingConfig, setMatchingConfig] = useState<MatchingConfig>(defaultMatchingConfig);
  const [matchingConfigTab, setMatchingConfigTab] = useState<"strategy" | "tolerances">("strategy");
  
  // Line-Item Split configuration state
  const [lineSplitConfig, setLineSplitConfig] = useState<LineSplitConfig>(defaultLineSplitConfig);
  const [lineSplitRouteFilter, setLineSplitRouteFilter] = useState("");
  const [signoffStepFilter, setSignoffStepFilter] = useState<Record<string, string>>({});
  
  // Touchless/Auto-Approval configuration state
  const [touchlessConfig, setTouchlessConfig] = useState({
    maxAutoApprovalAmount: "",
    auditSamplingRate: 5,
    postingStrategy: "post_immediately" as "post_immediately" | "wait_for_due_date",
    holdDaysBuffer: 3,
    sendDigestEmail: false,
    digestEmailRecipient: ""
  });
  
  // Coding & Allocation configuration state
  const [splitAllocationConfig, setSplitAllocationConfig] = useState<SplitAllocationConfig>({
    mode: "percentage",
    allocations: [{ id: "1", gl: "", costCenter: "", project: "", value: 0 }]
  });
  const [codingStopProcessing, setCodingStopProcessing] = useState(false);
  const [codingInvoiceType, setCodingInvoiceType] = useState<"non_po" | "po_only" | "all">("non_po");
  const [codingOverwriteValues, setCodingOverwriteValues] = useState(false);
  
  // Drag and drop reordering state
  const [pendingReorder, setPendingReorder] = useState<{ rules: BusinessRule[]; oldIndex: number; newIndex: number } | null>(null);
  const [showReorderConfirm, setShowReorderConfirm] = useState(false);
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState(false);
  
  // Rule Details Drawer state
  const [selectedRule, setSelectedRule] = useState<BusinessRule | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"config" | "audit">("config");
  const [editDialogTab, setEditDialogTab] = useState<"config" | "audit">("config");
  const [drawerMode, setDrawerMode] = useState<"view" | "edit">("view");
  const [editedRuleName, setEditedRuleName] = useState("");
  const [editedRuleDescription, setEditedRuleDescription] = useState("");
  const [editedRuleActive, setEditedRuleActive] = useState(true);
  const [editedConditionGroups, setEditedConditionGroups] = useState<ConditionGroup>(createDefaultConditionGroup());
  const [editedActions, setEditedActions] = useState<Action[]>([]);
  const [editedScope, setEditedScope] = useState<EntityScope>(defaultEntityScope);
  const [editedTouchlessConfig, setEditedTouchlessConfig] = useState({
    maxAutoApprovalAmount: "",
    auditSamplingRate: 5,
    postingStrategy: "post_immediately" as "post_immediately" | "wait_for_due_date",
    holdDaysBuffer: 3,
    sendDigestEmail: false,
    digestEmailRecipient: ""
  });
  
  const [editedSpecializedSettings, setEditedSpecializedSettings] = useState<RuleSpecializedSettings>({});
  
  // Single Rule Delete Confirmation state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [ruleToDelete, setRuleToDelete] = useState<BusinessRule | null>(null);
  
  // Global Audit Trail state
  const [isGlobalAuditOpen, setIsGlobalAuditOpen] = useState(false);
  const [globalAuditFilter, setGlobalAuditFilter] = useState<"all" | GlobalAuditAction>("all");
  
  // Multi-Entity Scope state
  const [ruleScope, setRuleScope] = useState<EntityScope>(defaultEntityScope);
  const [scopeFilter, setScopeFilter] = useState<string[]>(["all"]);
  const [scopeFilterOpen, setScopeFilterOpen] = useState(false);
  const [scopeDropdownOpen, setScopeDropdownOpen] = useState(false);
  const [entityErpFilter, setEntityErpFilter] = useState<string | null>(null);

  // Click-outside handler to close dropdowns
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      // Close scope filter dropdown if clicking outside
      if (scopeFilterOpen && !target.closest('[data-testid="button-scope-filter"]') && !target.closest('[data-scope-filter-dropdown]')) {
        setScopeFilterOpen(false);
      }
      // Close entity selector dropdown if clicking outside
      if (scopeDropdownOpen && !target.closest('[data-testid="button-scope-entity-dropdown"]') && !target.closest('[data-entity-dropdown]')) {
        setScopeDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [scopeFilterOpen, scopeDropdownOpen]);

  // DnD-kit sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Compute legacy fields for backwards compatibility
  const legacyConditionFields = (() => {
    // Collect all known fields from all condition libraries
    const knownFields = new Set([
      ...smartConditionLibrary.map(c => c.value),
      ...autoApprovalConditionLibrary.map(c => c.value),
      ...routingConditionLibrary.map(c => c.value),
      ...matchingConditionLibrary.map(c => c.value)
    ]);
    // Also exclude fields that should not appear in Advanced Fields
    const excludedFields = new Set(["line_type", "expense_category", "gl_account", "payment_urgency"]);
    const collectLegacyFields = (g: ConditionGroup): string[] => {
      const fields = g.conditions.map(c => c.field).filter(f => f && !knownFields.has(f) && !excludedFields.has(f));
      const nestedFields = g.groups.flatMap(collectLegacyFields);
      return [...fields, ...nestedFields];
    };
    const currentFields = collectLegacyFields(conditionGroups);
    const storedFields = rules.flatMap(rule => collectLegacyFields(rule.conditionGroups));
    return Array.from(new Set([...currentFields, ...storedFields]));
  })();

  const resetDialog = () => {
    setDialogStep("type");
    setSelectedType(null);
    setUseAI(false);
    setRuleName("");
    setRuleDescription("");
    setConditionGroups(createDefaultConditionGroup());
    setActions([{ id: "1", type: "", value: "" }]);
    setApprovalStrategy("custom");
    setRoutingType("sequential");
    setSlaEnabled(false);
    setSlaDays("3");
    setSlaAction("reassign");
    setSlaEscalationRole("ap_manager");
    setTestResult({ isLoading: false, matchCount: null, sampleInvoices: [] });
    setRoleValueFilter({});
    setLineSplitRouteFilter("");
    setSignoffStepFilter({});
    setAiPrompt("");
    setAiMessages([]);
    setMatchingConfig(defaultMatchingConfig);
    setMatchingConfigTab("strategy");
    setLineSplitConfig(defaultLineSplitConfig);
    setRuleScope(defaultEntityScope);
    setScopeDropdownOpen(false);
    // Reset Stop Processing: Coding rules default to false (stackable), other types default to true (first-match-wins)
    setCodingStopProcessing(false);
    setSplitAllocationConfig({
      mode: "percentage",
      allocations: [{ id: "1", gl: "", costCenter: "", project: "", value: 0 }]
    });
    setEditingRuleId(null);
    setEditingRuleOriginal(null);
    setEditDialogTab("config");
  };

  const getSuggestionsForRoleType = (roleType: RoleType | undefined): string[] => {
    switch (roleType) {
      case "user_role": return userRoleSuggestions;
      case "hierarchy_relative": return hierarchyRelativeSuggestions;
      case "specific_user": return specificUserSuggestions;
      case "user_group": return userGroupSuggestions;
      default: return [];
    }
  };
  
  // Helper to check if any condition uses ID-based fields
  const hasIdBasedConditions = useMemo(() => {
    const checkGroup = (group: ConditionGroup): boolean => {
      const hasIdField = group.conditions.some(c => idBasedConditionFields.includes(c.field));
      if (hasIdField) return true;
      return group.groups.some(checkGroup);
    };
    return checkGroup(conditionGroups);
  }, [conditionGroups]);
  
  // Show warning when multi-entity + ID-based conditions
  const showMultiEntityWarning = ruleScope.type === "specific" && ruleScope.companyCodes.length > 1 && hasIdBasedConditions;

  const getFilteredSuggestions = (actionId: string, roleType: RoleType | undefined): string[] => {
    const suggestions = getSuggestionsForRoleType(roleType);
    const filter = roleValueFilter[actionId]?.toLowerCase() || "";
    if (!filter) return suggestions;
    return suggestions.filter(s => s.toLowerCase().includes(filter));
  };

  const openDialog = () => {
    resetDialog();
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    resetDialog();
  };

  // Open the existing create dialog/builder in EDIT mode, prefilled with the rule's data.
  // Reuses the same builder layout per rule type; the rule type is derived and locked.
  const openEditDialog = (rule: BusinessRule) => {
    resetDialog();
    setEditingRuleId(rule.id);
    setEditingRuleOriginal(rule);
    setSelectedType(rule.ruleType);
    setUseAI(false);
    setRuleName(rule.name);
    setRuleDescription(rule.description);
    setConditionGroups(JSON.parse(JSON.stringify(rule.conditionGroups)));
    setActions(
      rule.actions && rule.actions.length > 0
        ? JSON.parse(JSON.stringify(rule.actions))
        : [{ id: "1", type: "", value: "" }]
    );
    setApprovalStrategy(rule.approvalStrategy ?? "custom");
    setRoutingType(rule.routingType ?? "sequential");
    setMatchingConfig(rule.matchingConfig ? JSON.parse(JSON.stringify(rule.matchingConfig)) : defaultMatchingConfig);
    setLineSplitConfig(rule.lineSplitConfig ? JSON.parse(JSON.stringify(rule.lineSplitConfig)) : defaultLineSplitConfig);
    setRuleScope(rule.scope ? JSON.parse(JSON.stringify(rule.scope)) : defaultEntityScope);

    // Reconstruct coding & allocation builder state that create-mode embeds into the action value
    if (rule.ruleType === "coding_allocation") {
      const firstAction = rule.actions?.[0];
      if (firstAction?.type === "split_allocation" && firstAction.value) {
        try {
          const parsed = JSON.parse(firstAction.value);
          if (parsed?.allocations) {
            setSplitAllocationConfig({ mode: parsed.mode ?? "percentage", allocations: parsed.allocations });
          }
          setCodingStopProcessing(Boolean(parsed?.stopProcessing));
        } catch {
          setCodingStopProcessing(Boolean((firstAction as any)?.stopProcessing));
        }
      } else {
        setCodingStopProcessing(Boolean((firstAction as any)?.stopProcessing));
      }
    }

    // Skip the type-selection step — open the builder directly
    setDialogStep("build");
    setIsDialogOpen(true);
  };

  // Row / card click: editable rules open the edit modal; locked system rules open the read-only view drawer
  const handleRowClick = (rule: BusinessRule) => {
    if (rule.isSystemRule) {
      openRuleDrawer(rule, "view");
    } else {
      openEditDialog(rule);
    }
  };

  // Rule Details Drawer handlers
  const openRuleDrawer = (rule: BusinessRule, mode: "view" | "edit" = "view") => {
    setSelectedRule(rule);
    setEditedRuleName(rule.name);
    setEditedRuleDescription(rule.description);
    setEditedRuleActive(rule.isActive);
    setEditedConditionGroups(JSON.parse(JSON.stringify(rule.conditionGroups)));
    setEditedActions(JSON.parse(JSON.stringify(rule.actions)));
    setEditedScope(rule.scope || defaultEntityScope);
    setEditedSpecializedSettings(rule.specializedSettings ? JSON.parse(JSON.stringify(rule.specializedSettings)) : {});
    setDrawerTab("config");
    setDrawerMode(mode);
    setIsDrawerOpen(true);
  };

  const closeRuleDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedRule(null);
    setDrawerTab("config");
    setDrawerMode("view");
    setEditedSpecializedSettings({});
  };
  
  const cancelDrawerEdit = () => {
    if (!selectedRule) return;
    setEditedRuleName(selectedRule.name);
    setEditedRuleDescription(selectedRule.description);
    setEditedRuleActive(selectedRule.isActive);
    setEditedConditionGroups(JSON.parse(JSON.stringify(selectedRule.conditionGroups)));
    setEditedActions(JSON.parse(JSON.stringify(selectedRule.actions)));
    setEditedScope(selectedRule.scope || defaultEntityScope);
    setEditedSpecializedSettings(selectedRule.specializedSettings ? JSON.parse(JSON.stringify(selectedRule.specializedSettings)) : {});
    setDrawerMode("view");
  };
  
  // Drawer condition/action update helpers
  const updateDrawerConditionField = (groupId: string, conditionId: string, field: "field" | "operator" | "value", value: string) => {
    const updateGroup = (group: ConditionGroup): ConditionGroup => ({
      ...group,
      conditions: group.conditions.map(c => 
        c.id === conditionId ? { ...c, [field]: value } : c
      ),
      groups: group.groups.map(updateGroup)
    });
    setEditedConditionGroups(updateGroup(editedConditionGroups));
  };
  
  const addDrawerCondition = (groupId: string) => {
    const newCondition: Condition = {
      id: `dc-${Date.now()}`,
      field: "",
      operator: "",
      value: ""
    };
    const updateGroup = (group: ConditionGroup): ConditionGroup => {
      if (group.id === groupId) {
        return { ...group, conditions: [...group.conditions, newCondition] };
      }
      return { ...group, groups: group.groups.map(updateGroup) };
    };
    setEditedConditionGroups(updateGroup(editedConditionGroups));
  };
  
  const removeDrawerCondition = (groupId: string, conditionId: string) => {
    const updateGroup = (group: ConditionGroup): ConditionGroup => {
      if (group.id === groupId) {
        return { ...group, conditions: group.conditions.filter(c => c.id !== conditionId) };
      }
      return { ...group, groups: group.groups.map(updateGroup) };
    };
    setEditedConditionGroups(updateGroup(editedConditionGroups));
  };
  
  const updateDrawerGroupCombinator = (groupId: string, combinator: LogicOperator) => {
    const updateGroup = (group: ConditionGroup): ConditionGroup => {
      if (group.id === groupId) {
        return { ...group, combinator };
      }
      return { ...group, groups: group.groups.map(updateGroup) };
    };
    setEditedConditionGroups(updateGroup(editedConditionGroups));
  };
  
  const updateDrawerAction = (actionId: string, field: keyof Action, value: string) => {
    setEditedActions(editedActions.map(a => 
      a.id === actionId ? { ...a, [field]: value } : a
    ));
  };
  
  const addDrawerAction = () => {
    const newAction: Action = {
      id: `da-${Date.now()}`,
      type: "",
      value: ""
    };
    setEditedActions([...editedActions, newAction]);
  };
  
  const removeDrawerAction = (actionId: string) => {
    setEditedActions(editedActions.filter(a => a.id !== actionId));
  };

  const saveRuleChanges = () => {
    if (!selectedRule) return;
    
    const hasNameChange = editedRuleName !== selectedRule.name;
    const hasDescChange = editedRuleDescription !== selectedRule.description;
    const hasActiveChange = editedRuleActive !== selectedRule.isActive;
    const hasConditionChange = JSON.stringify(editedConditionGroups) !== JSON.stringify(selectedRule.conditionGroups);
    const hasActionChange = JSON.stringify(editedActions) !== JSON.stringify(selectedRule.actions);
    const hasScopeChange = JSON.stringify(editedScope) !== JSON.stringify(selectedRule.scope || defaultEntityScope);
    const hasSpecializedSettingsChange = JSON.stringify(editedSpecializedSettings) !== JSON.stringify(selectedRule.specializedSettings || {});
    
    const hasChanges = hasNameChange || hasDescChange || hasActiveChange || hasConditionChange || hasActionChange || hasScopeChange || hasSpecializedSettingsChange;
    
    if (!hasChanges) {
      toast({
        title: "No Changes",
        description: "No changes were made to the rule.",
      });
      setDrawerMode("view");
      return;
    }
    
    // Generate condition summary from edited conditions
    const generateConditionSummary = (group: ConditionGroup): string => {
      const parts: string[] = [];
      for (const cond of group.conditions) {
        if (cond.field && cond.operator) {
          const fieldLabel = cond.field.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase());
          const opLabel = cond.operator.replace(/_/g, " ");
          parts.push(`${fieldLabel} ${opLabel}${cond.value ? ` ${cond.value}` : ""}`);
        }
      }
      return parts.join(` ${group.combinator} `);
    };
    
    setRules(rules.map(r => {
      if (r.id !== selectedRule.id) return r;
      
      const changes: string[] = [];
      if (hasNameChange) changes.push("name");
      if (hasDescChange) changes.push("description");
      if (hasActiveChange) changes.push(editedRuleActive ? "activated" : "deactivated");
      if (hasConditionChange) changes.push("conditions");
      if (hasActionChange) changes.push("actions");
      if (hasScopeChange) changes.push("scope");
      if (hasSpecializedSettingsChange) changes.push("specialized settings");
      
      const newAuditEntry: AuditLogEntry = {
        id: `ah-${Date.now()}`,
        userId: "current-user",
        userName: "You",
        action: hasActiveChange && !hasNameChange && !hasDescChange && !hasConditionChange && !hasActionChange
          ? (editedRuleActive ? "activated" : "deactivated") 
          : "updated",
        timestamp: new Date().toISOString(),
        description: `Updated ${changes.join(", ")}`,
        ...(hasNameChange && { field: "Name", oldValue: selectedRule.name, newValue: editedRuleName }),
      };
      
      return {
        ...r,
        name: editedRuleName,
        description: editedRuleDescription,
        isActive: editedRuleActive,
        conditionGroups: editedConditionGroups,
        actions: editedActions,
        scope: editedScope,
        specializedSettings: editedSpecializedSettings,
        conditionSummary: generateConditionSummary(editedConditionGroups),
        auditHistory: [newAuditEntry, ...(r.auditHistory || [])]
      };
    }));
    
    // Update selectedRule to reflect changes in drawer view
    setSelectedRule({
      ...selectedRule,
      name: editedRuleName,
      description: editedRuleDescription,
      isActive: editedRuleActive,
      conditionGroups: editedConditionGroups,
      actions: editedActions,
      scope: editedScope,
      specializedSettings: editedSpecializedSettings,
      conditionSummary: generateConditionSummary(editedConditionGroups),
    });
    
    toast({
      title: "Rule Updated",
      description: `"${editedRuleName}" has been saved successfully.`,
    });
    
    setDrawerMode("view");
  };

  // Delete rule handlers
  const handleDeleteClick = (rule: BusinessRule) => {
    if (rule.isSystemRule) {
      toast({
        title: "Cannot Delete System Rule",
        description: "System rules cannot be deleted. You can only deactivate them.",
        variant: "destructive",
      });
      return;
    }
    setRuleToDelete(rule);
    setShowDeleteConfirm(true);
  };

  const confirmDeleteRule = () => {
    if (!ruleToDelete) return;
    setRules(rules.filter(r => r.id !== ruleToDelete.id));
    toast({
      title: "Rule Deleted",
      description: `"${ruleToDelete.name}" has been permanently deleted.`,
    });
    setShowDeleteConfirm(false);
    setRuleToDelete(null);
    if (selectedRule?.id === ruleToDelete.id) {
      closeRuleDrawer();
    }
  };

  const addConditionToGroup = (groupId: string) => {
    const updateGroup = (group: ConditionGroup): ConditionGroup => {
      if (group.id === groupId) {
        return {
          ...group,
          conditions: [...group.conditions, { id: Date.now().toString(), field: "", operator: "", value: "" }]
        };
      }
      return {
        ...group,
        groups: group.groups.map(updateGroup)
      };
    };
    setConditionGroups(updateGroup(conditionGroups));
  };

  const removeConditionFromGroup = (groupId: string, conditionId: string) => {
    const updateGroup = (group: ConditionGroup): ConditionGroup => {
      if (group.id === groupId) {
        const newConditions = group.conditions.filter(c => c.id !== conditionId);
        if (newConditions.length === 0 && group.groups.length === 0 && group.id !== "root") {
          return group;
        }
        return { ...group, conditions: newConditions };
      }
      return { ...group, groups: group.groups.map(updateGroup) };
    };
    setConditionGroups(updateGroup(conditionGroups));
  };

  const updateConditionInGroup = (groupId: string, conditionId: string, field: keyof Condition, value: string) => {
    const updateGroup = (group: ConditionGroup): ConditionGroup => {
      if (group.id === groupId) {
        return {
          ...group,
          conditions: group.conditions.map(c => {
            if (c.id !== conditionId) return c;
            
            // When field changes, set default operator for the new field type
            if (field === "field" && value) {
              const condDef = selectedType === "matching"
                ? getMatchingConditionDef(value)
                : selectedType === "routing"
                  ? getRoutingConditionDef(value)
                  : selectedType === "auto_approval"
                    ? getAutoApprovalConditionDef(value)
                    : selectedType === "validation"
                      ? getValidationConditionDef(value)
                      : selectedType === "exception"
                        ? getExceptionConditionDef(value)
                        : getConditionDef(value);
              
              if (condDef?.defaultOperator) {
                return { ...c, [field]: value, operator: condDef.defaultOperator, value: "" };
              }
            }
            
            // When operator changes to exists/not_exists/is_in_future/is_negative/is_zero/not_equals_sum_of_lines, clear value
            if (field === "operator" && (
              value === "exists" || value === "not_exists" || 
              value === "is_in_future" || value === "is_negative" || 
              value === "is_zero" || value === "not_equals_sum_of_lines"
            )) {
              return { ...c, operator: value, value: "" };
            }
            
            return { ...c, [field]: value };
          })
        };
      }
      return { ...group, groups: group.groups.map(updateGroup) };
    };
    // Use functional update to avoid stale state issues
    setConditionGroups(prev => updateGroup(prev));
  };

  const updateGroupCombinator = (groupId: string, combinator: LogicOperator) => {
    const updateGroup = (group: ConditionGroup): ConditionGroup => {
      if (group.id === groupId) {
        return { ...group, combinator };
      }
      return { ...group, groups: group.groups.map(updateGroup) };
    };
    setConditionGroups(updateGroup(conditionGroups));
  };

  const addNestedGroup = (parentGroupId: string) => {
    const updateGroup = (group: ConditionGroup): ConditionGroup => {
      if (group.id === parentGroupId) {
        return {
          ...group,
          groups: [
            ...group.groups,
            {
              id: Date.now().toString(),
              combinator: group.combinator === "AND" ? "OR" : "AND",
              conditions: [{ id: `${Date.now()}-1`, field: "", operator: "", value: "" }],
              groups: []
            }
          ]
        };
      }
      return { ...group, groups: group.groups.map(updateGroup) };
    };
    setConditionGroups(updateGroup(conditionGroups));
  };

  const removeNestedGroup = (parentGroupId: string, nestedGroupId: string) => {
    const updateGroup = (group: ConditionGroup): ConditionGroup => {
      if (group.id === parentGroupId) {
        return { ...group, groups: group.groups.filter(g => g.id !== nestedGroupId) };
      }
      return { ...group, groups: group.groups.map(updateGroup) };
    };
    setConditionGroups(updateGroup(conditionGroups));
  };

  const testRuleOnHistoricalData = () => {
    setTestResult({ isLoading: true, matchCount: null, sampleInvoices: [] });
    setTimeout(() => {
      const matchCount = Math.floor(Math.random() * 25) + 5;
      const sampleInvoices = [
        { id: "INV-2024-1234", vendor: "Office Supplies Co.", amount: "$450.00" },
        { id: "INV-2024-1238", vendor: "Tech Solutions Inc.", amount: "$890.00" },
        { id: "INV-2024-1242", vendor: "Cloud Services Ltd.", amount: "$320.00" },
      ].slice(0, Math.min(3, matchCount));
      setTestResult({ isLoading: false, matchCount, sampleInvoices });
    }, 1500);
  };

  const addAction = () => {
    if (selectedType === "routing") {
      setActions([...actions, { id: Date.now().toString(), type: "route", value: "", roleType: undefined, roleValue: "" }]);
    } else {
      setActions([...actions, { id: Date.now().toString(), type: "", value: "" }]);
    }
  };

  const removeAction = (id: string) => {
    if (actions.length > 1) {
      setActions(actions.filter(a => a.id !== id));
    }
  };

  const addApprovalLevel = () => {
    const newId = `level-${Date.now()}`;
    setApprovalLevelConfigs(prev => [...prev, { id: newId, approvers: [{ id: `a-${newId}`, approverType: "", approverValue: "", required: false }], minApprovals: 1 }]);
  };
  const removeApprovalLevel = (levelId: string) => {
    setApprovalLevelConfigs(prev => prev.filter(l => l.id !== levelId));
  };
  const moveApprovalLevel = (levelId: string, dir: "up" | "down") => {
    setApprovalLevelConfigs(prev => {
      const idx = prev.findIndex(l => l.id === levelId);
      if (idx < 0) return prev;
      const next = [...prev];
      const swap = dir === "up" ? idx - 1 : idx + 1;
      if (swap < 0 || swap >= next.length) return prev;
      [next[idx], next[swap]] = [next[swap], next[idx]];
      return next;
    });
  };
  const addApprovalLevelApprover = (levelId: string) => {
    const newId = `a-${Date.now()}`;
    setApprovalLevelConfigs(prev => prev.map(l => l.id !== levelId ? l : { ...l, approvers: [...l.approvers, { id: newId, approverType: "", approverValue: "", required: false }] }));
  };
  const removeApprovalLevelApprover = (levelId: string, approverId: string) => {
    setApprovalLevelConfigs(prev => prev.map(l => l.id !== levelId ? l : { ...l, approvers: l.approvers.filter(a => a.id !== approverId) }));
  };
  const updateApprovalLevelApprover = (levelId: string, approverId: string, field: keyof ApprovalLevelApprover, value: string | boolean) => {
    setApprovalLevelConfigs(prev => prev.map(l => l.id !== levelId ? l : { ...l, approvers: l.approvers.map(a => a.id !== approverId ? a : { ...a, [field]: value }) }));
  };
  const updateApprovalLevelMinApprovals = (levelId: string, val: number) => {
    setApprovalLevelConfigs(prev => prev.map(l => l.id !== levelId ? l : { ...l, minApprovals: Math.max(1, Math.min(val, l.approvers.length)) }));
  };

  const addLineSplitLevel = () => {
    const newId = `ls-level-${Date.now()}`;
    setLineSplitLevels(prev => [...prev, { id: newId, groupBy: "cost_center", approvers: [{ id: `ls-a-${Date.now()}`, approverType: "", approverValue: "", required: false }], minApprovals: 1 }]);
  };
  const removeLineSplitLevel = (levelId: string) => {
    setLineSplitLevels(prev => prev.filter(l => l.id !== levelId));
  };
  const addLineSplitLevelApprover = (levelId: string) => {
    const newId = `ls-a-${Date.now()}`;
    setLineSplitLevels(prev => prev.map(l => l.id !== levelId ? l : { ...l, approvers: [...l.approvers, { id: newId, approverType: "", approverValue: "", required: false }] }));
  };
  const removeLineSplitLevelApprover = (levelId: string, approverId: string) => {
    setLineSplitLevels(prev => prev.map(l => l.id !== levelId ? l : { ...l, approvers: l.approvers.filter(a => a.id !== approverId) }));
  };
  const updateLineSplitLevelApprover = (levelId: string, approverId: string, field: keyof ApprovalLevelApprover, value: string | boolean) => {
    setLineSplitLevels(prev => prev.map(l => l.id !== levelId ? l : { ...l, approvers: l.approvers.map(a => a.id !== approverId ? a : { ...a, [field]: value }) }));
  };
  const updateLineSplitLevelGroupBy = (levelId: string, val: LineSplitGroupBy) => {
    setLineSplitLevels(prev => prev.map(l => l.id !== levelId ? l : { ...l, groupBy: val }));
  };
  const updateLineSplitLevelMinApprovals = (levelId: string, val: number) => {
    setLineSplitLevels(prev => prev.map(l => l.id !== levelId ? l : { ...l, minApprovals: Math.max(1, Math.min(val, l.approvers.length)) }));
  };

  const updateAction = (id: string, field: keyof Action, value: string) => {
    setActions(actions.map(a => a.id === id ? { ...a, [field]: value } : a));
  };

  // Two-step assignment picker (Assignment/Recipient Type + Platform user/group search)
  // Used by "Block Invoice Processing", "Flag for Review", and "Trigger Notification" actions
  const renderAssignmentPicker = (action: Action, testPrefix: string, typeLabel: string = "Assignment Type") => {
    const assignType = action.roleType === "specific_user" ? "specific_user" : "user_group";
    const directory = assignType === "specific_user" ? platformUserOptions : platformGroupOptions;
    const searchLabel = assignType === "specific_user" ? "Search User" : "Search Group";
    const searchPlaceholder = assignType === "specific_user" ? "Type to search users..." : "Type to search groups...";
    const missingMessage = assignType === "specific_user" ? "Select a user." : "Select a group.";
    const filter = roleValueFilter[action.id] || "";

    return (
      <div className="flex items-start gap-3 flex-wrap">
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">{typeLabel}</Label>
          <Select
            value={assignType}
            onValueChange={(v) => {
              setRoleValueFilter(prev => ({ ...prev, [action.id]: "" }));
              setActions(prev => prev.map(a =>
                a.id === action.id
                  ? { ...a, roleType: v as RoleType, roleValue: "", assigneeId: "" }
                  : a
              ));
            }}
          >
            <SelectTrigger className="w-[200px]" data-testid={`select-${testPrefix}-assign-type-${action.id}`}>
              <SelectValue placeholder="Select assignee type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="specific_user">
                <span className="flex items-center gap-2">
                  <User className="h-3.5 w-3.5" />
                  Specific User
                </span>
              </SelectItem>
              <SelectItem value="user_group">
                <span className="flex items-center gap-2">
                  <Users className="h-3.5 w-3.5" />
                  User Group
                </span>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1 flex-1 min-w-[220px] max-w-[320px]">
          <Label className="text-xs text-muted-foreground">{searchLabel}</Label>
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder={searchPlaceholder}
              value={action.roleValue || filter}
              onChange={(e) => {
                const val = e.target.value;
                setRoleValueFilter(prev => ({ ...prev, [action.id]: val }));
                if (action.roleValue) {
                  setActions(prev => prev.map(a =>
                    a.id === action.id ? { ...a, roleValue: "", assigneeId: "" } : a
                  ));
                }
              }}
              className="pl-8 h-9"
              data-testid={`input-${testPrefix}-assignee-search-${action.id}`}
            />
            {(() => {
              if (filter.length < 1 || action.roleValue) return null;
              const suggestions = directory.filter(s =>
                s.name.toLowerCase().includes(filter.toLowerCase())
              );
              if (suggestions.length === 0) return (
                <div className="absolute z-50 w-full mt-1 bg-popover border rounded-md shadow-lg p-2">
                  <p className="text-xs text-muted-foreground">
                    {assignType === "specific_user" ? "No users found" : "No groups found"}
                  </p>
                </div>
              );
              return (
                <div className="absolute z-50 w-full mt-1 bg-popover border rounded-md shadow-lg max-h-32 overflow-auto">
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion.id}
                      type="button"
                      className="w-full px-3 py-1.5 text-left text-sm hover-elevate cursor-pointer flex items-center gap-2"
                      onClick={() => {
                        setActions(prev => prev.map(a =>
                          a.id === action.id
                            ? { ...a, roleType: assignType as RoleType, roleValue: suggestion.name, assigneeId: suggestion.id }
                            : a
                        ));
                        setRoleValueFilter(prev => ({ ...prev, [action.id]: "" }));
                      }}
                      data-testid={`option-${testPrefix}-assignee-${suggestion.id}`}
                    >
                      {assignType === "specific_user" ? (
                        <User className="h-3.5 w-3.5 text-muted-foreground" />
                      ) : (
                        <Users className="h-3.5 w-3.5 text-muted-foreground" />
                      )}
                      {suggestion.name}
                    </button>
                  ))}
                </div>
              );
            })()}
          </div>
          {!action.roleValue && (
            <p className="text-xs text-red-600 dark:text-red-400" data-testid={`error-${testPrefix}-assignee-${action.id}`}>
              {missingMessage}
            </p>
          )}
        </div>
      </div>
    );
  };

  const handleAiSubmit = () => {
    if (!aiPrompt.trim()) return;
    
    setAiMessages([...aiMessages, { role: "user", content: aiPrompt }]);
    setIsAiThinking(true);
    
    setTimeout(() => {
      const isApprovalRule = aiPrompt.toLowerCase().includes("approve");
      const isRoutingRule = aiPrompt.toLowerCase().includes("route") || aiPrompt.toLowerCase().includes("send");
      const isExceptionRule = aiPrompt.toLowerCase().includes("flag") || aiPrompt.toLowerCase().includes("exception");
      
      let generatedConditionGroups: ConditionGroup;
      let generatedName: string;
      let generatedActions: Action[];
      let responseMessage: string;

      if (isApprovalRule || selectedType === "auto_approval") {
        generatedName = "Auto-Approve Matching Invoices";
        generatedConditionGroups = {
          id: "root",
          combinator: "AND",
          conditions: [
            { id: "1", field: "invoice_amount", operator: "less_than", value: "1000" },
            { id: "2", field: "vendor_type", operator: "equals", value: "verified" }
          ],
          groups: []
        };
        generatedActions = [{ id: "1", type: "approve", value: "auto" }];
        responseMessage = "I've created an auto-approval rule:\n\n**Conditions:**\n- Document amount is less than $1,000\n- Supplier is verified\n\n**Action:** Auto-Approve & Post\n\nYou can adjust the threshold or add more conditions.";
      } else if (isRoutingRule || selectedType === "routing") {
        generatedName = "Route High-Value Invoices";
        generatedConditionGroups = {
          id: "root",
          combinator: "AND",
          conditions: [{ id: "1", field: "invoice_amount", operator: "greater_than", value: "10000" }],
          groups: []
        };
        generatedActions = [{ id: "1", type: "route", value: "", roleType: "specific_user" as RoleType, roleValue: "John Smith (CFO)" }];
        setRoutingType("sequential");
        responseMessage = "I've created a routing rule:\n\n**Condition:** Document amount exceeds $10,000\n\n**Action:** Route to CFO for approval\n\nWant me to adjust the amount threshold?";
      } else if (isExceptionRule || selectedType === "exception") {
        generatedName = "Flag Suspicious Invoices";
        generatedConditionGroups = {
          id: "root",
          combinator: "AND",
          conditions: [{ id: "1", field: "invoice_amount", operator: "greater_than", value: "5000" }],
          groups: []
        };
        generatedActions = [{ id: "1", type: "create_exception", value: "Review required" }];
        responseMessage = "I've created an exception rule:\n\n**Condition:** Document amount exceeds $5,000\n\n**Action:** Create exception for manual review\n\nWould you like to modify the conditions?";
      } else {
        generatedName = "Custom Business Rule";
        generatedConditionGroups = {
          id: "root",
          combinator: "AND",
          conditions: [{ id: "1", field: "invoice_amount", operator: "greater_than", value: "500" }],
          groups: []
        };
        generatedActions = [{ id: "1", type: actionOptions[selectedType || "auto_approval"][0].value, value: "applied" }];
        responseMessage = "I've created a rule based on your description. You can review and edit the conditions and actions as needed.";
      }

      setAiMessages(prev => [...prev, { role: "assistant", content: responseMessage }]);
      setRuleName(generatedName);
      setRuleDescription(aiPrompt);
      setConditionGroups(generatedConditionGroups);
      setActions(generatedActions);
      
      setIsAiThinking(false);
      setAiPrompt("");
    }, 1500);
  };

  const handleSaveRule = () => {
    // Validate Auto-Accept (Force Match) requires audit comment
    if (selectedType === "exception") {
      const autoAcceptAction = actions.find(a => a.type === "auto_accept_force");
      if (autoAcceptAction && !autoAcceptAction.auditComment?.trim()) {
        toast({
          title: "Validation Error",
          description: "Auto-Accept (Force Match) requires a Reason Code / Audit Comment for audit trail compliance.",
          variant: "destructive"
        });
        return;
      }
    }
    
    // For coding_allocation rules, embed split allocation config into the action value
    let finalActions = actions;
    if (selectedType === "coding_allocation" && actions[0]?.type === "split_allocation") {
      finalActions = actions.map((a, i) => i === 0 ? {
        ...a,
        value: JSON.stringify({
          mode: splitAllocationConfig.mode,
          allocations: splitAllocationConfig.allocations,
          stopProcessing: codingStopProcessing
        })
      } : a);
    } else if (selectedType === "coding_allocation") {
      // For non-split actions, still store stopProcessing flag
      finalActions = actions.map((a, i) => i === 0 ? {
        ...a,
        value: a.value || "",
        stopProcessing: codingStopProcessing
      } : a);
    }
    
    // Data Quality Flag for Review: resolve and store the exception reason + hidden priority
    if (selectedType === "validation") {
      finalActions = finalActions.map(a => {
        if (a.type !== "flag_for_review") return a;
        const mode: "auto" | "custom" = flagReviewAutoDetectAvailable ? (a.subStatusMode || "auto") : "custom";
        const singleCondition = flagReviewAutoDetectAvailable ? getAllConditionsFromGroup(conditionGroups)[0] : undefined;
        const reasonKey = mode === "auto"
          ? mapConditionToFlagReviewException(singleCondition?.field, singleCondition?.operator)
          : a.customSubStatus;
        const exc = getFlagReviewException(reasonKey);
        return {
          ...a,
          subStatusMode: mode,
          exceptionReason: exc?.value,
          exceptionReasonLabel: exc?.label,
          exceptionPriority: exc?.priority,
        };
      });
    }

    // EDIT MODE: update the existing rule record only — never create a new one.
    // Preserve fields not owned by the builder (id, createdAt, priority, metrics, audit, system flag, active state).
    if (editingRuleId && editingRuleOriginal) {
      const updatedRule: BusinessRule = {
        ...editingRuleOriginal,
        name: ruleName || editingRuleOriginal.name,
        description: ruleDescription || editingRuleOriginal.description,
        conditionGroups,
        actions: selectedType === "matching" ? [] : (selectedType === "routing" && routingType === "line_split" ? [] : finalActions),
        routingType: selectedType === "routing" && approvalStrategy === "custom" ? routingType : undefined,
        approvalStrategy: selectedType === "routing" ? approvalStrategy : undefined,
        matchingConfig: selectedType === "matching" ? matchingConfig : undefined,
        lineSplitConfig: selectedType === "routing" && routingType === "line_split" ? lineSplitConfig : undefined,
        scope: ruleScope,
      };
      setRules(prev => prev.map(r => (r.id === editingRuleId ? updatedRule : r)));
      closeDialog();
      return;
    }

    // Auto-calculate priority: append to end of phase group
    const rulePhase = ruleTypeConfig[selectedType || "auto_approval"]?.phase || 5;
    const rulesInSamePhase = rules.filter(r => {
      const phase = ruleTypeConfig[r.ruleType]?.phase || 5;
      return phase === rulePhase && !r.isSystemRule;
    });
    const maxPriorityInPhase = rulesInSamePhase.length > 0 
      ? Math.max(...rulesInSamePhase.map(r => r.priority))
      : 0;
    const newPriority = maxPriorityInPhase + 10;
    
    // Intelligent defaults for stop_processing based on phase
    // Phase 2 (Matching) and Phase 5 (Auto-Approval): stop on first match
    // Other phases: continue processing all rules
    const defaultStopProcessing = rulePhase === 2 || rulePhase === 5;
    
    const newRule: BusinessRule = {
      id: Date.now().toString(),
      name: ruleName || "New Rule",
      description: ruleDescription || "Custom business rule",
      ruleType: selectedType || "auto_approval",
      conditionGroups,
      actions: selectedType === "matching" ? [] : (selectedType === "routing" && routingType === "line_split" ? [] : finalActions),
      isActive: true,
      aiGenerated: useAI,
      createdAt: new Date().toISOString().split('T')[0],
      priority: newPriority,
      stopProcessing: defaultStopProcessing,
      routingType: selectedType === "routing" && approvalStrategy === "custom" ? routingType : undefined,
      approvalStrategy: selectedType === "routing" ? approvalStrategy : undefined,
      matchingConfig: selectedType === "matching" ? matchingConfig : undefined,
      lineSplitConfig: selectedType === "routing" && routingType === "line_split" ? lineSplitConfig : undefined
    };
    
    setRules(prev => [newRule, ...prev]);
    closeDialog();
  };

  const toggleRule = (id: string, active: boolean) => {
    setRules(rules.map(r => r.id === id ? { ...r, isActive: active } : r));
  };

  const toggleStopProcessing = (id: string, newValue: boolean) => {
    setRules(rules.map(r => r.id === id ? { ...r, stopProcessing: newValue } : r));
  };

  const togglePhaseCollapse = (phase: number | "system") => {
    setCollapsedPhases(prev => {
      const next = new Set(prev);
      if (next.has(phase)) {
        next.delete(phase);
      } else {
        next.add(phase);
      }
      return next;
    });
  };

  const deleteRule = (id: string) => {
    setRules(rules.filter(r => r.id !== id));
  };

  // Handle drag end for reordering custom rules
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over || active.id === over.id) return;
    
    // Only allow reorder when the user has edit permission
    if (!canReorderRules) return;
    
    // Only allow reorder when showing full list
    if (isDragDisabled) return;
    
    // Get the dragged and target rules
    const draggedRule = allCustomRulesSorted.find(r => r.id === active.id);
    const targetRule = allCustomRulesSorted.find(r => r.id === over.id);
    
    if (!draggedRule || !targetRule) return;
    
    // Get phases for both rules
    const draggedPhase = ruleTypeConfig[draggedRule.ruleType]?.phase || 5;
    const targetPhase = ruleTypeConfig[targetRule.ruleType]?.phase || 5;
    
    // In "All Rules" view, only allow reordering within the same phase
    if (activeCategory === "all" && draggedPhase !== targetPhase) {
      // Block cross-phase drag - snap back (do nothing)
      return;
    }
    
    // If in a filtered view (specific category), allow full reordering within that category
    // Use the consistent sorted custom rules list (not filtered)
    const oldIndex = allCustomRulesSorted.findIndex(r => r.id === active.id);
    const newIndex = allCustomRulesSorted.findIndex(r => r.id === over.id);
    
    if (oldIndex === -1 || newIndex === -1) return;
    
    // Reorder the custom rules
    const reorderedCustomRules = arrayMove([...allCustomRulesSorted], oldIndex, newIndex);
    
    // Reassign priorities based on new order (increments of 10 starting from 10)
    const updatedCustomRules = reorderedCustomRules.map((rule, index) => ({
      ...rule,
      priority: (index + 1) * 10
    }));
    
    // Merge back with system rules
    const systemRules = rules.filter(r => r.isSystemRule);
    const newRules = [...updatedCustomRules, ...systemRules];
    
    // Store pending changes and show confirmation
    setPendingReorder({ rules: newRules, oldIndex, newIndex });
    setShowReorderConfirm(true);
  };

  const confirmReorder = () => {
    if (pendingReorder) {
      setRules(pendingReorder.rules);
    }
    setPendingReorder(null);
    setShowReorderConfirm(false);
  };

  const cancelReorder = () => {
    setPendingReorder(null);
    setShowReorderConfirm(false);
  };

  const handleReorderDialogChange = (open: boolean) => {
    if (!open) {
      cancelReorder();
    }
  };

  const getRuleTypeLabel = (type: RuleType) => ruleTypeConfig[type]?.label || type;

  const handleDialogChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      resetDialog();
    }
  };

  const operatorsWithoutValue = ["exists", "not_exists", "is_empty", "is_not_empty", "is_in_future", "is_negative", "is_zero", "not_equals_sum_of_lines", "gt_po_lines", "lt_po_lines", "not_equals_po_lines"];
  
  const isGroupConditionsComplete = (group: ConditionGroup): boolean => {
    const conditionsComplete = group.conditions.every(c => 
      c.field && c.operator && (operatorsWithoutValue.includes(c.operator) || c.value)
    );
    const nestedGroupsComplete = group.groups.every(isGroupConditionsComplete);
    return conditionsComplete && nestedGroupsComplete;
  };
  
  const isConditionComplete = isGroupConditionsComplete(conditionGroups);
  
  // Validate split allocation completeness for coding_allocation rules
  const isSplitAllocationValid = () => {
    if (selectedType !== "coding_allocation") return true;
    if (actions[0]?.type !== "split_allocation") return true;
    // In percentage mode, must total exactly 100%
    if (splitAllocationConfig.mode === "percentage") {
      const total = splitAllocationConfig.allocations.reduce((sum, a) => sum + (a.value || 0), 0);
      return total === 100;
    }
    // In fixed mode, must have at least one allocation with GL
    return splitAllocationConfig.allocations.some(a => a.gl && a.value > 0);
  };
  
  // Flag for Review (Data Quality): Auto-Detect is only available with exactly one IF condition.
  const countAllConditions = (group: ConditionGroup): number =>
    group.conditions.length + group.groups.reduce((sum, g) => sum + countAllConditions(g), 0);
  const flagReviewAutoDetectAvailable =
    countAllConditions(conditionGroups) === 1 && conditionGroups.groups.length === 0;
  const isFlagReviewExceptionSelected = (a: Action) => {
    const mode = flagReviewAutoDetectAvailable ? (a.subStatusMode || "auto") : "custom";
    return mode === "auto" || !!a.customSubStatus;
  };

  const isActionComplete = selectedType === "routing" 
    ? (approvalStrategy === "financial_policy" || actions.every(a => a.roleType && a.roleValue))
    : selectedType === "matching"
    ? true
    : selectedType === "coding_allocation"
    ? (actions.every(a => a.type) && isSplitAllocationValid())
    : selectedType === "validation"
    ? (
        actions.every(a => a.type) &&
        actions.filter(a => a.type === "block_processing").every(a =>
          a.blockReason && (a.value || "").trim() !== "" && a.roleValue &&
          (a.roleType === "specific_user" || a.roleType === "user_group")
        ) &&
        actions.filter(a => a.type === "flag_for_review").every(a =>
          !!a.roleValue && (a.roleType === "specific_user" || a.roleType === "user_group") &&
          isFlagReviewExceptionSelected(a)
        ) &&
        actions.filter(a => a.type === "trigger_notification").every(a =>
          !!a.roleValue && (a.roleType === "specific_user" || a.roleType === "user_group")
        )
      )
    : actions.every(a => a.type);
  const canProceedToBuild = selectedType !== null;
  const canProceedToPreview = ruleName && isConditionComplete && isActionComplete;

  const getAllConditionsFromGroup = (group: ConditionGroup): Condition[] => {
    const conditions = [...group.conditions];
    group.groups.forEach(g => conditions.push(...getAllConditionsFromGroup(g)));
    return conditions;
  };

  const getConditionFieldLabel = (fieldValue: string): string => {
    const entry = [
      ...(smartConditionLibrary as { value: string; label: string }[]),
      ...(autoApprovalConditionLibrary as { value: string; label: string }[]),
      ...(exceptionConditionLibrary as { value: string; label: string }[]),
      ...(validationConditionLibrary as { value: string; label: string }[]),
      ...(routingConditionLibrary as { value: string; label: string }[]),
      ...(codingConditionLibrary as { value: string; label: string }[]),
      ...(matchingConditionLibrary as { value: string; label: string }[]),
    ].find(c => c.value === fieldValue);
    return entry?.label ?? fieldValue.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase());
  };

  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection(prev => prev === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const getSortIcon = (column: SortColumn) => {
    if (sortColumn !== column) return <ArrowUpDown className="h-4 w-4 ml-1 opacity-50" />;
    return sortDirection === "asc" 
      ? <ArrowUp className="h-4 w-4 ml-1" /> 
      : <ArrowDown className="h-4 w-4 ml-1" />;
  };

  const toggleRuleSelection = (ruleId: string) => {
    setSelectedRules(prev => {
      const next = new Set(prev);
      if (next.has(ruleId)) {
        next.delete(ruleId);
      } else {
        next.add(ruleId);
      }
      return next;
    });
  };

  const selectAllRules = (checked: boolean) => {
    if (checked) {
      // Select only the visible custom rules (respects filter state)
      const selectableRules = visibleCustomRules.map(r => r.id);
      setSelectedRules(new Set(selectableRules));
    } else {
      setSelectedRules(new Set());
    }
  };

  const bulkEnable = () => {
    setRules(prev => prev.map(r => selectedRules.has(r.id) ? { ...r, isActive: true } : r));
    setSelectedRules(new Set());
  };

  const bulkDisable = () => {
    setRules(prev => prev.map(r => selectedRules.has(r.id) ? { ...r, isActive: false } : r));
    setSelectedRules(new Set());
  };

  const bulkDelete = () => {
    setRules(prev => prev.filter(r => !selectedRules.has(r.id)));
    setSelectedRules(new Set());
  };

  const getTimeframeLabel = (tf: MetricsTimeframe): string => {
    switch (tf) {
      case "7d": return "Last 7 Days";
      case "30d": return "Last 30 Days";
      case "90d": return "Last 90 Days";
      case "all": return "All Time";
    }
  };

  // Check if filtering by specific entity (not "all" and not only "global")
  const isFilteringBySpecificEntity = !scopeFilter.includes("all") && 
    !scopeFilter.includes("global") && 
    scopeFilter.some(f => f !== "global");

  const filteredRules = useMemo(() => {
    let result = [...rules];
    
    if (activeCategory !== "all") {
      result = result.filter(rule => getCategoryForRule(rule).includes(activeCategory));
    }
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(rule => 
        rule.name.toLowerCase().includes(query) ||
        rule.description.toLowerCase().includes(query) ||
        (rule.conditionSummary && rule.conditionSummary.toLowerCase().includes(query))
      );
    }
    
    // Apply scope context filter (multi-select)
    if (!scopeFilter.includes("all")) {
      result = result.filter(rule => {
        // Check for "global" filter
        const showGlobal = scopeFilter.includes("global");
        
        // Global or unspecified scope rules
        if (rule.scope?.type === "global" || !rule.scope) {
          // Only show if "global" is selected
          return showGlobal;
        }
        
        // Specific scope rules - check if any selected entity matches
        const selectedEntities = scopeFilter.filter(f => f !== "global");
        if (selectedEntities.length === 0) return false;
        return rule.scope.companyCodes.some(code => selectedEntities.includes(code));
      });
    }
    
    // Apply status filter
    if (statusFilter !== "all") {
      result = result.filter(rule => {
        if (statusFilter === "active") return rule.isActive;
        if (statusFilter === "inactive") return !rule.isActive;
        return true;
      });
    }
    
    const sortFn = (a: BusinessRule, b: BusinessRule): number => {
      let comparison = 0;
      // Get phase numbers for execution order
      const phaseA = ruleTypeConfig[a.ruleType]?.phase || 99;
      const phaseB = ruleTypeConfig[b.ruleType]?.phase || 99;
      
      switch (sortColumn) {
        case "priority":
          // Sort by phase first, then by priority within phase
          comparison = phaseA - phaseB;
          if (comparison === 0) {
            comparison = a.priority - b.priority;
          }
          break;
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "type":
          // Sort by phase (execution order) instead of alphabetical
          comparison = phaseA - phaseB;
          if (comparison === 0) {
            comparison = a.priority - b.priority;
          }
          break;
        case "status":
          comparison = (a.isActive ? 1 : 0) - (b.isActive ? 1 : 0);
          break;
      }
      return sortDirection === "asc" ? comparison : -comparison;
    };
    
    const customRules = result.filter(r => !r.isSystemRule).sort(sortFn);
    const systemRules = result.filter(r => r.isSystemRule).sort(sortFn);
    
    return [...customRules, ...systemRules];
  }, [rules, activeCategory, searchQuery, sortColumn, sortDirection, scopeFilter, statusFilter]);

  // Get all custom rules sorted by priority (canonical order for drag-and-drop)
  const allCustomRulesSorted = useMemo(() => {
    return rules
      .filter(r => !r.isSystemRule)
      .sort((a, b) => a.priority - b.priority);
  }, [rules]);

  // Phase definitions for section headers
  // 
  // EXECUTION STRATEGY BY PHASE (Backend Logic):
  // ============================================
  // Phase 1 - Data Quality: RUN_ALL_ACCUMULATE
  //   Execute all active rules. Collect ALL error messages. If ErrorCount > 0, status = Rejected.
  //
  // Phase 2 - Matching: FIRST_MATCH_WINS
  //   Execute rules in order. First condition returning TRUE applies action and STOPS processing this phase.
  //
  // Phase 3 - Coding & Allocation: RUN_ALL_FILL_GAPS
  //   Execute all rules. If target field already set by previous rule, SKIP that action (unless "Overwrite" enabled).
  //
  // Phase 4 - Exception: RUN_ALL_ACCUMULATE
  //   Execute all rules. Add multiple flags (e.g., "Price Variance" AND "Tax Mismatch").
  //
  // Phase 5 - Routing & Approval: Mixed
  //   - Routing: RUN_ALL_ACCUMULATE - Append approvers to chain (do not replace unless specified)
  //   - Auto-Approval: FIRST_MATCH_WINS - First matching rule approves and stops
  //
  // STOP PROCESSING OVERRIDE:
  //   If a rule has "Stop Processing" enabled, execute its action then immediately EXIT the rule engine
  //   for the current invoice (skip all subsequent rules in ALL phases).
  //
  const phaseDefinitions = [
    { phase: 1, label: "Phase 1: Data Quality", category: "validation" as RuleCategory },
    { phase: 2, label: "Phase 2: Matching", category: "matching" as RuleCategory },
    { phase: 3, label: "Phase 3: Coding & Allocation", category: "coding" as RuleCategory },
    { phase: 4, label: "Phase 4: Variance & Controls", category: "exception" as RuleCategory },
    { phase: 5, label: "Phase 5: Auto-Approval", category: "approval" as RuleCategory },
    { phase: 6, label: "Phase 6: Approval Routing", category: "routing" as RuleCategory },
  ];

  // Group custom rules by phase for "All Rules" view
  const rulesByPhase = useMemo(() => {
    const grouped: Record<number, BusinessRule[]> = {};
    phaseDefinitions.forEach(p => { grouped[p.phase] = []; });
    
    allCustomRulesSorted.forEach(rule => {
      const phase = ruleTypeConfig[rule.ruleType]?.phase || 5;
      if (!grouped[phase]) grouped[phase] = [];
      grouped[phase].push(rule);
    });
    
    // Sort within each phase by priority
    Object.keys(grouped).forEach(phase => {
      grouped[Number(phase)].sort((a, b) => a.priority - b.priority);
    });
    
    return grouped;
  }, [allCustomRulesSorted]);

  // Saved execution order of each rule within its FULL phase (unaffected by filters).
  // Used so filtered views keep showing the saved order number, not the visible position.
  const executionOrderById = useMemo(() => {
    const map = new Map<string, number>();
    Object.values(rulesByPhase).forEach(phaseRules => {
      phaseRules.forEach((rule, idx) => map.set(rule.id, idx + 1));
    });
    return map;
  }, [rulesByPhase]);

  // Get visible custom rules (after all filters applied)
  const visibleCustomRules = useMemo(() => {
    return filteredRules.filter(r => !r.isSystemRule);
  }, [filteredRules]);

  // Group filtered custom rules by phase for Card View "All Rules" accordion
  const filteredRulesByPhase = useMemo(() => {
    const grouped: Record<number, BusinessRule[]> = {};
    phaseDefinitions.forEach(p => { grouped[p.phase] = []; });
    
    visibleCustomRules.forEach(rule => {
      const phase = ruleTypeConfig[rule.ruleType]?.phase || 5;
      if (!grouped[phase]) grouped[phase] = [];
      grouped[phase].push(rule);
    });
    
    // Sort within each phase by priority
    Object.keys(grouped).forEach(phase => {
      grouped[Number(phase)].sort((a, b) => a.priority - b.priority);
    });
    
    return grouped;
  }, [visibleCustomRules]);

  // Check if drag-and-drop should be disabled (when search, scope, or status filters are active)
  // Category tabs don't disable DnD - they just filter which rules to show
  const hasSearchFilter = searchQuery.trim().length > 0;
  const hasScopeFilter = !scopeFilter.includes("all");
  const hasStatusFilter = statusFilter !== "all";
  const isDragDisabled = hasSearchFilter || hasScopeFilter || hasStatusFilter;

  // Permission to reorder rules (mirrors list view edit rights)
  const canReorderRules = hasAction("business-rules", "edit");

  // Clear pending reorder when filters change (to prevent stale state)
  useEffect(() => {
    if (isDragDisabled && showReorderConfirm) {
      cancelReorder();
    }
  }, [isDragDisabled, showReorderConfirm]);

  return (
    <div className="space-y-5 -m-6 p-6 min-h-full bg-[#F8FAFC] dark:bg-background" data-testid="page-business-rules">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold" style={{ fontFamily: "'Roboto', sans-serif", fontSize: '24px', fontWeight: 600, color: '#334155' }}>Business Rules</h1>
          <p className="text-muted-foreground mt-0.5 text-sm">Manage automation rules and workflows</p>
        </div>
        <div className="flex items-center border rounded-md">
          <Button 
            variant={viewMode === "card" ? "secondary" : "ghost"} 
            size="icon"
            className="h-8 w-8 rounded-r-none"
            onClick={() => setViewMode("card")}
            data-testid="button-view-card"
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button 
            variant={viewMode === "list" ? "secondary" : "ghost"} 
            size="icon"
            className="h-8 w-8 rounded-l-none"
            onClick={() => setViewMode("list")}
            data-testid="button-view-list"
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>
      {currentAIMode !== "rules-only" && (
        <div className={`flex items-start gap-3 px-4 py-3 rounded-lg border text-sm ${currentAIMode === "ai-agents" ? "bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800" : "bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800"}`} data-testid="banner-business-rules-mode">
          <TriangleAlertIcon className={`h-4 w-4 flex-shrink-0 mt-0.5 ${currentAIMode === "ai-agents" ? "text-amber-600" : "text-blue-600"}`} />
          <div className="flex-1">
            <span className={`font-medium ${currentAIMode === "ai-agents" ? "text-amber-800 dark:text-amber-300" : "text-blue-800 dark:text-blue-300"}`}>
              {currentAIMode === "ai-agents"
                ? "Custom Business Rules are inactive — system is running in AI Agents mode."
                : "Custom Business Rules are inactive — system is running in AI Assisted mode."}
            </span>
            <span className={`ml-1 ${currentAIMode === "ai-agents" ? "text-amber-700/80 dark:text-amber-400/80" : "text-blue-700/80 dark:text-blue-400/80"}`}>
              {currentAIMode === "ai-agents"
                ? "AI Agents handle all processing decisions. Rules shown here are for reference only. System Safety Nets (8 rules) remain active."
                : "AI Agents provide recommendations and suggestions. Rules shown here are for reference only. System Safety Nets (8 rules) remain active."}
            </span>
            <button className={`ml-2 text-xs font-medium underline underline-offset-2 ${currentAIMode === "ai-agents" ? "text-amber-700 dark:text-amber-400" : "text-blue-700 dark:text-blue-400"}`} onClick={() => {}} data-testid="link-change-mode">
              Change in Settings →
            </button>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <ShieldCheckIcon className="h-3.5 w-3.5 text-green-600" />
            <span className="text-[10px] text-green-700 dark:text-green-400 font-medium whitespace-nowrap">8 Safety Nets active</span>
          </div>
        </div>
      )}

      <div className="overflow-x-auto border-b">
        <div className="flex gap-1 min-w-max">
          <button
            onClick={() => setActiveCategory("all")}
            className={`flex flex-col items-start py-2 px-4 border-b-2 transition-colors rounded-t-md ${
              activeCategory === "all"
                ? "border-[#ff0d5e] bg-[#ff0d5e]/5 dark:bg-[#ff0d5e]/10"
                : "border-transparent hover:bg-gray-50 dark:hover:bg-gray-800/50"
            }`}
            data-testid="tab-all-rules"
          >
            <span className={`text-sm font-semibold ${
              activeCategory === "all" ? "text-[#ff0d5e]" : "text-gray-900 dark:text-gray-100"
            }`}>All Rules</span>
            <span className={`text-[10px] uppercase tracking-wider mt-0.5 ${
              activeCategory === "all" ? "text-[#ff0d5e]/70" : "text-gray-500 dark:text-gray-400"
            }`}>VIEW MASTER LIST</span>
          </button>
          <button
            onClick={() => setActiveCategory("validation")}
            className={`flex flex-col items-start py-2 px-4 border-b-2 transition-colors rounded-t-md ${
              activeCategory === "validation"
                ? "border-[#ff0d5e] bg-[#ff0d5e]/5 dark:bg-[#ff0d5e]/10"
                : "border-transparent hover:bg-gray-50 dark:hover:bg-gray-800/50"
            }`}
            data-testid="tab-validation"
          >
            <span className={`text-sm font-semibold ${
              activeCategory === "validation" ? "text-[#ff0d5e]" : "text-gray-900 dark:text-gray-100"
            }`}>Data Quality</span>
            <span className={`text-[10px] uppercase tracking-wider mt-0.5 ${
              activeCategory === "validation" ? "text-[#ff0d5e]/70" : "text-gray-500 dark:text-gray-400"
            }`}>PHASE 1</span>
          </button>
          <button
            onClick={() => setActiveCategory("matching")}
            className={`flex flex-col items-start py-2 px-4 border-b-2 transition-colors rounded-t-md ${
              activeCategory === "matching"
                ? "border-[#ff0d5e] bg-[#ff0d5e]/5 dark:bg-[#ff0d5e]/10"
                : "border-transparent hover:bg-gray-50 dark:hover:bg-gray-800/50"
            }`}
            data-testid="tab-matching"
          >
            <span className={`text-sm font-semibold ${
              activeCategory === "matching" ? "text-[#ff0d5e]" : "text-gray-900 dark:text-gray-100"
            }`}>Matching</span>
            <span className={`text-[10px] uppercase tracking-wider mt-0.5 ${
              activeCategory === "matching" ? "text-[#ff0d5e]/70" : "text-gray-500 dark:text-gray-400"
            }`}>PHASE 2</span>
          </button>
          <button
            onClick={() => setActiveCategory("coding")}
            className={`flex flex-col items-start py-2 px-4 border-b-2 transition-colors rounded-t-md ${
              activeCategory === "coding"
                ? "border-[#ff0d5e] bg-[#ff0d5e]/5 dark:bg-[#ff0d5e]/10"
                : "border-transparent hover:bg-gray-50 dark:hover:bg-gray-800/50"
            }`}
            data-testid="tab-coding"
          >
            <span className={`text-sm font-semibold ${
              activeCategory === "coding" ? "text-[#ff0d5e]" : "text-gray-900 dark:text-gray-100"
            }`}>Coding & Allocation</span>
            <span className={`text-[10px] uppercase tracking-wider mt-0.5 ${
              activeCategory === "coding" ? "text-[#ff0d5e]/70" : "text-gray-500 dark:text-gray-400"
            }`}>PHASE 3</span>
          </button>
          <button
            onClick={() => setActiveCategory("exception")}
            className={`flex flex-col items-start py-2 px-4 border-b-2 transition-colors rounded-t-md ${
              activeCategory === "exception"
                ? "border-[#ff0d5e] bg-[#ff0d5e]/5 dark:bg-[#ff0d5e]/10"
                : "border-transparent hover:bg-gray-50 dark:hover:bg-gray-800/50"
            }`}
            data-testid="tab-exception"
          >
            <span className={`text-sm font-semibold ${
              activeCategory === "exception" ? "text-[#ff0d5e]" : "text-gray-900 dark:text-gray-100"
            }`}>Variance & Controls</span>
            <span className={`text-[10px] uppercase tracking-wider mt-0.5 ${
              activeCategory === "exception" ? "text-[#ff0d5e]/70" : "text-gray-500 dark:text-gray-400"
            }`}>PHASE 4</span>
          </button>
          <button
            onClick={() => setActiveCategory("approval")}
            className={`flex flex-col items-start py-2 px-4 border-b-2 transition-colors rounded-t-md ${
              activeCategory === "approval"
                ? "border-[#ff0d5e] bg-[#ff0d5e]/5 dark:bg-[#ff0d5e]/10"
                : "border-transparent hover:bg-gray-50 dark:hover:bg-gray-800/50"
            }`}
            data-testid="tab-approval"
          >
            <span className={`text-sm font-semibold ${
              activeCategory === "approval" ? "text-[#ff0d5e]" : "text-gray-900 dark:text-gray-100"
            }`}>Auto-Approval</span>
            <span className={`text-[10px] uppercase tracking-wider mt-0.5 ${
              activeCategory === "approval" ? "text-[#ff0d5e]/70" : "text-gray-500 dark:text-gray-400"
            }`}>PHASE 5</span>
          </button>
          <button
            onClick={() => setActiveCategory("routing")}
            className={`flex flex-col items-start py-2 px-4 border-b-2 transition-colors rounded-t-md ${
              activeCategory === "routing"
                ? "border-[#ff0d5e] bg-[#ff0d5e]/5 dark:bg-[#ff0d5e]/10"
                : "border-transparent hover:bg-gray-50 dark:hover:bg-gray-800/50"
            }`}
            data-testid="tab-routing"
          >
            <span className={`text-sm font-semibold ${
              activeCategory === "routing" ? "text-[#ff0d5e]" : "text-gray-900 dark:text-gray-100"
            }`}>Approval Routing</span>
            <span className={`text-[10px] uppercase tracking-wider mt-0.5 ${
              activeCategory === "routing" ? "text-[#ff0d5e]/70" : "text-gray-500 dark:text-gray-400"
            }`}>PHASE 6</span>
          </button>
        </div>
      </div>
      <div className="flex justify-between items-center w-full bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 py-4 px-6 -mx-6 rounded-md">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Button
              variant="outline"
              className="w-[170px] h-9 justify-between"
              onClick={() => setScopeFilterOpen(prev => !prev)}
              data-testid="button-scope-filter"
            >
              <div className="flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-sm truncate">
                  {scopeFilter.includes("all") 
                    ? "All Scopes" 
                    : scopeFilter.length === 1 
                      ? (scopeFilter[0] === "global" ? "Global Only" : scopeFilter[0])
                      : `${scopeFilter.length} selected`}
                </span>
              </div>
              <ChevronDown className={`h-4 w-4 transition-transform ${scopeFilterOpen ? 'rotate-180' : ''}`} />
            </Button>
            
            {scopeFilterOpen && (
              <Card className="absolute z-50 mt-1 w-[260px] max-h-80 overflow-y-auto left-0" data-scope-filter-dropdown>
                <CardContent className="p-2 space-y-1">
                  <p className="text-xs font-medium text-muted-foreground px-2 py-1">Scope Filter</p>
                  <label className="flex items-center gap-2 px-2 py-1.5 rounded-md hover-elevate cursor-pointer">
                    <Checkbox
                      checked={scopeFilter.includes("all")}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setScopeFilter(["all"]);
                        }
                      }}
                      className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                      data-testid="checkbox-scope-all"
                    />
                    <Layers className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-sm">Show All Scopes</span>
                  </label>
                  <label className="flex items-center gap-2 px-2 py-1.5 rounded-md hover-elevate cursor-pointer">
                    <Checkbox
                      checked={scopeFilter.includes("global")}
                      onCheckedChange={(checked) => {
                        setScopeFilter(prev => {
                          const newVal = prev.filter(f => f !== "all");
                          if (checked) {
                            return [...newVal.filter(f => f !== "global"), "global"];
                          } else {
                            const result = newVal.filter(f => f !== "global");
                            return result.length === 0 ? ["all"] : result;
                          }
                        });
                      }}
                      className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                      data-testid="checkbox-scope-global"
                    />
                    <Globe className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-sm">Global</span>
                  </label>
                  <Separator className="my-1" />
                  {companyEntityOptions.map(entity => (
                    <label 
                      key={entity.value}
                      className="flex items-center gap-2 px-2 py-1.5 rounded-md hover-elevate cursor-pointer"
                    >
                      <Checkbox
                        checked={scopeFilter.includes(entity.value)}
                        onCheckedChange={(checked) => {
                          setScopeFilter(prev => {
                            const newVal = prev.filter(f => f !== "all");
                            if (checked) {
                              return [...newVal.filter(f => f !== entity.value), entity.value];
                            } else {
                              const result = newVal.filter(f => f !== entity.value);
                              return result.length === 0 ? ["all"] : result;
                            }
                          });
                        }}
                        className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                        data-testid={`checkbox-scope-${entity.value}`}
                      />
                      <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="text-sm">{entity.label}</span>
                    </label>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as "all" | "active" | "inactive")}>
            <SelectTrigger className="w-[140px] h-9" data-testid="select-status-filter">
              <span className="text-sm">
                {statusFilter === "all" ? "All Status" : statusFilter === "active" ? "Active Only" : "Inactive Only"}
              </span>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active Only</SelectItem>
              <SelectItem value="inactive">Inactive Only</SelectItem>
            </SelectContent>
          </Select>
          <Tooltip>
            <TooltipTrigger asChild>
              <div>
                <Select value={metricsTimeframe} onValueChange={(v) => setMetricsTimeframe(v as MetricsTimeframe)}>
                  <SelectTrigger className="w-[200px] h-9" data-testid="select-timeframe">
                    <BarChart3 className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
                    <span className="text-sm">Metrics: {getTimeframeLabel(metricsTimeframe)}</span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7d">Last 7 Days</SelectItem>
                    <SelectItem value="30d">Last 30 Days</SelectItem>
                    <SelectItem value="90d">Last 90 Days</SelectItem>
                    <SelectItem value="all">All Time</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="max-w-xs">
              <p className="text-xs">Adjusts the performance metrics displayed on each rule (e.g., Documents Processed). This does not hide rules from the list.</p>
            </TooltipContent>
          </Tooltip>
        </div>

        <div className="flex items-center gap-3 ml-auto">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setIsGlobalAuditOpen(true)}
            data-testid="button-change-history"
          >
            <Clock className="h-4 w-4 mr-2" />
            Change History
          </Button>
          <div className="relative w-80">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search rules..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8"
              data-testid="input-search-rules"
            />
          </div>
          {hasAction("business-rules", "create") && (
            <Button size="sm" onClick={openDialog} data-testid="button-create-rule">
              <Plus className="h-4 w-4 mr-2" />
              Create Rule
            </Button>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Showing {filteredRules.length} of {rules.length} rules
          {filteredRules.filter(r => r.isSystemRule).length > 0 && (
            <span className="ml-2">
              ({filteredRules.filter(r => r.isSystemRule).length} system rules)
            </span>
          )}
        </div>
        
        {/* Expand/Collapse All buttons - only visible in Card View with "All Rules" category */}
        {viewMode === "card" && activeCategory === "all" && (
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCollapsedPhases(new Set())}
              className="flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-blue-600 transition-colors"
              data-testid="button-expand-all"
            >
              <ChevronsDown className="h-4 w-4" />
              Expand All
            </button>
            <button
              onClick={() => {
                const allPhases = new Set<number | "system">([...phaseDefinitions.map(p => p.phase), "system"]);
                setCollapsedPhases(allPhases);
              }}
              className="flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-blue-600 transition-colors"
              data-testid="button-collapse-all"
            >
              <ChevronsUp className="h-4 w-4" />
              Collapse All
            </button>
          </div>
        )}
        
        {selectedRules.size > 0 && (
          <div className="flex items-center gap-3 bg-slate-900 dark:bg-slate-800 text-white rounded-md px-4 py-2 shadow-lg" data-testid="bulk-action-bar">
            <span className="text-sm font-medium">{selectedRules.size} rule{selectedRules.size > 1 ? 's' : ''} selected</span>
            <Separator orientation="vertical" className="h-4 bg-slate-600" />
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={bulkEnable}
              className="text-green-400 hover:text-green-300 hover:bg-green-900/30"
              data-testid="button-bulk-enable"
            >
              Enable
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={bulkDisable}
              className="text-amber-400 hover:text-amber-300 hover:bg-amber-900/30"
              data-testid="button-bulk-disable"
            >
              Disable
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setShowBulkDeleteConfirm(true)}
              className="text-red-400 hover:text-red-300 hover:bg-red-900/30"
              data-testid="button-bulk-delete"
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Delete
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setSelectedRules(new Set())}
              className="text-slate-400 hover:text-slate-200 hover:bg-slate-700"
              data-testid="button-bulk-cancel"
            >
              <X className="h-4 w-4 mr-1" />
              Cancel
            </Button>
          </div>
        )}
      </div>
      <Dialog open={isDialogOpen} onOpenChange={handleDialogChange}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          {dialogStep === "type" && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-primary" />
                  Create Business Rule
                </DialogTitle>
                <DialogDescription>
                  Choose how you want to create your rule
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-3">
                  <Card 
                    className={`cursor-pointer hover-elevate transition-all ${!useAI ? 'ring-2 ring-primary' : ''}`}
                    onClick={() => setUseAI(false)}
                    data-testid="card-manual-builder"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <FileCheck className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">Manual Builder</p>
                          <p className="text-xs text-muted-foreground">Build with conditions & actions</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card 
                    className="cursor-not-allowed opacity-60 relative"
                    data-testid="card-ai-assistant"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                          <Bot className="h-5 w-5 text-purple-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-sm">AI Assistant</p>
                            <Badge variant="secondary" className="text-[10px] h-4 px-1.5 bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                              Coming Soon
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">Describe in natural language</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Separator />

                <div>
                  <Label className="text-sm font-medium mb-3 block">Select Rule Type</Label>
                                    <div className="grid grid-cols-1 gap-2">
                    {(Object.keys(ruleTypeConfig) as RuleType[])
                      .sort((a, b) => ruleTypeConfig[a].phase - ruleTypeConfig[b].phase)
                      .map((type) => {
                      const config = ruleTypeConfig[type];
                      return (
                        <Card 
                          key={type}
                          className={`cursor-pointer hover-elevate transition-all ${selectedType === type ? 'ring-2 ring-primary' : ''}`}
                          onClick={() => {
                            setSelectedType(type);
                            // Set default Stop Processing based on rule type
                            // TRUE for Data Quality (validation) and Auto-Approval (first-match-wins behavior)
                            // FALSE for Coding & Allocation, Matching, Exception, Routing (accumulate behavior)
                            const shouldStopByDefault = type === "validation" || type === "auto_approval";
                            setCodingStopProcessing(shouldStopByDefault);
                          }}
                          data-testid={`card-rule-type-${type}`}
                        >
                          <CardContent className="p-3">
                            <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-lg ${config.color}`}>
                                <config.icon className="h-4 w-4" />
                              </div>
                              <div className="flex-1">
                                <p className="font-medium text-sm">{config.label}</p>
                                <p className="text-xs text-muted-foreground">{config.description}</p>
                              </div>
                              {selectedType === type && (
                                <CheckCircle className="h-5 w-5 text-primary" />
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={closeDialog} data-testid="button-cancel-rule">
                  Cancel
                </Button>
                <Button 
                  disabled={!canProceedToBuild}
                  onClick={() => {
                    if (selectedType === "routing") {
                      setActions([{ id: "1", type: "route", value: "", roleType: undefined, roleValue: "" }]);
                    }
                    setDialogStep(useAI ? "ai" : "build");
                  }}
                  data-testid="button-next-step"
                >
                  Continue
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </DialogFooter>
            </>
          )}

          {dialogStep === "ai" && selectedType && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Bot className="h-5 w-5 text-purple-600" />
                  AI Rule Builder
                  <Badge variant="outline" className="ml-2">{ruleTypeConfig[selectedType].label}</Badge>
                </DialogTitle>
                <DialogDescription>
                  Describe your rule in plain English and I'll help you build it
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="bg-muted/50 rounded-lg p-4 min-h-[200px] max-h-[300px] overflow-y-auto space-y-3">
                  {aiMessages.length === 0 && (
                    <div className="text-center text-muted-foreground py-8">
                      <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">Start by describing your rule...</p>
                      <p className="text-xs mt-1">Example: "Auto-approve all documents under $500 from verified suppliers"</p>
                    </div>
                  )}
                  {aiMessages.map((msg, i) => (
                    <div 
                      key={i} 
                      className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div 
                        className={`max-w-[80%] rounded-lg p-3 text-sm ${
                          msg.role === "user" 
                            ? "bg-primary text-primary-foreground" 
                            : "bg-card border"
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      </div>
                    </div>
                  ))}
                  {isAiThinking && (
                    <div className="flex justify-start">
                      <div className="bg-card border rounded-lg p-3">
                        <Loader2 className="h-4 w-4 animate-spin" />
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <Input
                    placeholder="Describe your rule in plain English..."
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleAiSubmit()}
                    data-testid="input-ai-prompt"
                  />
                  <Button onClick={handleAiSubmit} disabled={!aiPrompt.trim() || isAiThinking} data-testid="button-send-ai">
                    <Send className="h-4 w-4" />
                  </Button>
                </div>

                {ruleName && (
                  <Card className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                    <CardContent className="p-3">
                      <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
                        <Sparkles className="h-4 w-4" />
                        <span className="text-sm font-medium">Rule Generated: {ruleName}</span>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogStep("type")} data-testid="button-back">
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
                <Button variant="outline" onClick={() => setDialogStep("build")} data-testid="button-edit-manually">
                  Edit Manually
                </Button>
                <Button 
                  disabled={!ruleName}
                  onClick={() => setDialogStep("preview")}
                  data-testid="button-preview-rule"
                >
                  Preview Rule
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </DialogFooter>
            </>
          )}

          {dialogStep === "build" && selectedType && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <FileCheck className="h-5 w-5 text-primary" />
                  {editingRuleId ? "Edit Rule" : "Build Rule"}
                  <Badge variant="outline" className="ml-2">{ruleTypeConfig[selectedType].label}</Badge>
                </DialogTitle>
                <DialogDescription>
                  Define conditions and actions for your rule
                </DialogDescription>
              </DialogHeader>

              {editingRuleId && (
                <Tabs value={editDialogTab} onValueChange={(v) => setEditDialogTab(v as "config" | "audit")} className="w-full mt-2">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="config" data-testid="tab-edit-config">Configuration</TabsTrigger>
                    <TabsTrigger value="audit" data-testid="tab-edit-audit">Audit History</TabsTrigger>
                  </TabsList>
                </Tabs>
              )}

              {/* Audit History tab (edit mode only) */}
              {editingRuleId && editDialogTab === "audit" && editingRuleOriginal && (
                <div className="space-y-4 py-4">
                  {/* Scope metrics on top of the audit history */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-muted/50 rounded-md">
                      <p className="text-xs text-muted-foreground">Documents Processed</p>
                      <p className="text-lg font-semibold" data-testid="text-edit-invoices-processed">{editingRuleOriginal.metricsCount || 0}</p>
                    </div>
                    <div className="p-3 bg-muted/50 rounded-md">
                      <p className="text-xs text-muted-foreground">Last Triggered</p>
                      <p className="text-lg font-semibold" data-testid="text-edit-last-triggered">{getRelativeTime(editingRuleOriginal.lastTriggeredAt)}</p>
                    </div>
                  </div>

                  {(editingRuleOriginal.auditHistory || []).length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>No audit history available</p>
                    </div>
                  ) : (
                    <div className="relative">
                      {/* Timeline line */}
                      <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />
                      <div className="space-y-4">
                        {(editingRuleOriginal.auditHistory || []).map((entry, idx) => (
                          <div key={entry.id} className="relative flex gap-4 pl-10" data-testid={`audit-edit-entry-${idx}`}>
                            {/* Timeline dot */}
                            <div className={cn(
                              "absolute left-2.5 w-3 h-3 rounded-full border-2 border-background",
                              entry.action === "created" ? "bg-green-500" :
                              entry.action === "activated" ? "bg-blue-500" :
                              entry.action === "deactivated" ? "bg-yellow-500" :
                              entry.action === "deleted" ? "bg-red-500" :
                              "bg-muted-foreground"
                            )} />
                            <div className="flex-1 pb-4">
                              <div className="flex items-start gap-3">
                                <Avatar className="h-8 w-8">
                                  <AvatarImage src={entry.userAvatar || ""} />
                                  <AvatarFallback className="text-xs">
                                    {(entry.userName || "User").split(" ").map(n => n?.[0] || "").join("").toUpperCase() || "U"}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="font-medium text-sm">{entry.userName || "Unknown User"}</span>
                                    <span className="text-xs text-muted-foreground">{getRelativeTime(entry.timestamp)}</span>
                                  </div>
                                  <p className="text-sm mt-0.5">{entry.description}</p>
                                  {entry.oldValue && entry.newValue && (
                                    <div className="mt-2 text-xs p-2 bg-muted/50 rounded-md space-y-1">
                                      <div className="flex gap-2">
                                        <span className="text-muted-foreground">From:</span>
                                        <span className="line-through text-muted-foreground">{entry.oldValue}</span>
                                      </div>
                                      <div className="flex gap-2">
                                        <span className="text-muted-foreground">To:</span>
                                        <span>{entry.newValue}</span>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className={cn("space-y-5 py-4", editingRuleId && editDialogTab === "audit" && "hidden")}>
                {/* Rule Scope Selector */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Label className="text-sm font-medium">Rule Scope</Label>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent side="right" className="max-w-xs">
                        <p className="text-xs">Define which entities this rule applies to. Global rules apply to all entities. Specific rules apply only to selected company codes.</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <RadioGroup 
                        value={ruleScope.type} 
                        onValueChange={(v) => setRuleScope(prev => ({ ...prev, type: v as EntityScopeType, companyCodes: v === "global" ? [] : prev.companyCodes }))}
                        className="flex items-center gap-4"
                      >
                        <div className="flex items-center gap-2">
                          <RadioGroupItem value="global" id="scope-global" data-testid="radio-scope-global" />
                          <Label htmlFor="scope-global" className="text-sm cursor-pointer">Global (All Entities)</Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <RadioGroupItem value="specific" id="scope-specific" data-testid="radio-scope-specific" />
                          <Label htmlFor="scope-specific" className="text-sm cursor-pointer">Specific Entities</Label>
                        </div>
                      </RadioGroup>
                    </div>
                  </div>
                  
                  {ruleScope.type === "specific" && (
                    <div className="space-y-2">
                      {/* Selected entity tags displayed above dropdown */}
                      {ruleScope.companyCodes.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {ruleScope.companyCodes.map(code => (
                            <Badge key={code} variant="outline" className="text-xs bg-primary/10 text-primary border-primary/30">
                              {code}
                              <button 
                                className="ml-1 hover:text-primary/70"
                                onClick={() => setRuleScope(prev => ({
                                  ...prev, 
                                  companyCodes: prev.companyCodes.filter(c => c !== code)
                                }))}
                                data-testid={`button-remove-entity-${code}`}
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      )}
                      
                      <div className="relative">
                        <Button
                          variant="outline"
                          className="w-full justify-between"
                          onClick={() => setScopeDropdownOpen(prev => !prev)}
                          data-testid="button-scope-entity-dropdown"
                        >
                          <span className="text-sm">
                            {ruleScope.companyCodes.length === 0 
                              ? "Select Company Entities..." 
                              : `${ruleScope.companyCodes.length} Entity${ruleScope.companyCodes.length > 1 ? 's' : ''} selected`}
                          </span>
                          <ChevronDown className={`h-4 w-4 transition-transform ${scopeDropdownOpen ? 'rotate-180' : ''}`} />
                        </Button>
                        
                        {scopeDropdownOpen && (
                          <Card className="absolute z-50 mt-1 w-full max-h-72 overflow-y-auto" data-entity-dropdown>
                            <CardContent className="p-2 space-y-2">
                              {/* ERP Quick Filter Chips */}
                              <div className="flex items-center gap-1.5 px-2 py-1 border-b pb-2">
                                <span className="text-xs text-muted-foreground">Filter:</span>
                                {["All", "SAP", "Oracle", "NetSuite"].map(erp => (
                                  <button
                                    key={erp}
                                    onClick={() => setEntityErpFilter(erp === "All" ? null : erp)}
                                    className={`text-xs px-2 py-0.5 rounded-md transition-colors ${
                                      (erp === "All" && entityErpFilter === null) || entityErpFilter === erp
                                        ? "bg-primary text-primary-foreground"
                                        : "text-muted-foreground hover:bg-muted"
                                    }`}
                                    data-testid={`button-filter-erp-${erp.toLowerCase()}`}
                                  >
                                    {erp}
                                  </button>
                                ))}
                              </div>
                              
                              {["North America", "Europe", "Asia Pacific"].map(region => {
                                const regionEntities = companyEntityOptions.filter(
                                  e => e.region === region && (entityErpFilter === null || e.erpSystem === entityErpFilter)
                                );
                                if (regionEntities.length === 0) return null;
                                
                                const allSelected = regionEntities.every(e => ruleScope.companyCodes.includes(e.value));
                                const someSelected = regionEntities.some(e => ruleScope.companyCodes.includes(e.value));
                                
                                return (
                                  <div key={region} className="space-y-1">
                                    <button
                                      onClick={() => {
                                        const regionCodes = regionEntities.map(e => e.value);
                                        setRuleScope(prev => ({
                                          ...prev,
                                          companyCodes: allSelected
                                            ? prev.companyCodes.filter(c => !regionCodes.includes(c))
                                            : Array.from(new Set([...prev.companyCodes, ...regionCodes]))
                                        }));
                                      }}
                                      className="w-full text-left px-2 py-1 rounded-md hover-elevate cursor-pointer flex items-center gap-2"
                                      data-testid={`button-toggle-region-${region.replace(/\s+/g, '-').toLowerCase()}`}
                                    >
                                      <Checkbox
                                        checked={allSelected}
                                        className={`pointer-events-none ${someSelected && !allSelected ? 'opacity-50' : ''} data-[state=checked]:bg-primary data-[state=checked]:border-primary`}
                                      />
                                      <span className="text-xs font-medium text-muted-foreground">{region}</span>
                                      <span className="text-xs text-muted-foreground ml-auto">
                                        {regionEntities.filter(e => ruleScope.companyCodes.includes(e.value)).length}/{regionEntities.length}
                                      </span>
                                    </button>
                                    {regionEntities.map(entity => (
                                      <label 
                                        key={entity.value}
                                        className="flex items-center gap-2 px-2 py-1.5 ml-4 rounded-md hover-elevate cursor-pointer"
                                      >
                                        <Checkbox
                                          checked={ruleScope.companyCodes.includes(entity.value)}
                                          onCheckedChange={(checked) => {
                                            setRuleScope(prev => ({
                                              ...prev,
                                              companyCodes: checked 
                                                ? [...prev.companyCodes, entity.value]
                                                : prev.companyCodes.filter(c => c !== entity.value)
                                            }));
                                          }}
                                          className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                                          data-testid={`checkbox-entity-${entity.value}`}
                                        />
                                        <span className="text-sm">{entity.label}</span>
                                        <Badge variant="outline" className="text-xs ml-auto">{entity.erpSystem}</Badge>
                                      </label>
                                    ))}
                                  </div>
                                );
                              })}
                            </CardContent>
                          </Card>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                
                <Separator />
                
                <div className="space-y-1.5">
                  <Label htmlFor="rule-name">Rule Name</Label>
                  <Input
                    id="rule-name"
                    placeholder="Enter a descriptive name"
                    value={ruleName}
                    onChange={(e) => setRuleName(e.target.value)}
                    data-testid="input-rule-name"
                  />
                </div>
                <div>
                  <Label htmlFor="rule-desc">Description</Label>
                  <Textarea
                    id="rule-desc"
                    placeholder="What does this rule do?"
                    value={ruleDescription}
                    onChange={(e) => setRuleDescription(e.target.value)}
                    className="resize-none"
                    rows={2}
                    data-testid="input-rule-description"
                  />
                </div>

                <Separator />
                
                {/* Data Quality Rule Info Banner */}
                {selectedType === "validation" && (
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800" data-testid="banner-data-quality-info">
                    <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      Data Quality rules validate date logic, format/regex patterns, and financial calculations. For simple mandatory field requirements, configure them in <span className="font-medium">Settings &gt; Field Settings</span> instead.
                    </p>
                  </div>
                )}
                
                {/* Coding & Allocation Rule Info Banner - Implicit Condition */}
                {selectedType === "coding_allocation" && (
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800" data-testid="banner-coding-info">
                    <Info className="h-4 w-4 text-purple-600 dark:text-purple-400 mt-0.5 shrink-0" />
                    <p className="text-sm text-purple-700 dark:text-purple-300">
                      <strong>Protected PO Data:</strong> By default, coding rules only apply if the target field is empty. Enable <strong>"Overwrite existing values"</strong> in the Action block to force update fields with existing data (e.g., correct wrong PO coding).
                    </p>
                  </div>
                )}
                
                {/* Coding & Allocation: Apply Rule To Dropdown */}
                {selectedType === "coding_allocation" && (
                  <div className="space-y-2 p-3 rounded-lg bg-muted/30 border border-dashed border-muted-foreground/30">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Apply Rule To</Label>
                    <Select
                      value={codingInvoiceType}
                      onValueChange={(v) => setCodingInvoiceType(v as "non_po" | "po_only" | "all")}
                    >
                      <SelectTrigger className="w-full" data-testid="select-coding-invoice-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="non_po">
                          <div className="flex flex-col items-start">
                            <span className="font-medium">Non-PO Documents Only</span>
                            <span className="text-xs text-muted-foreground">Default. Runs only if no PO is matched.</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="po_only">
                          <div className="flex flex-col items-start">
                            <span className="font-medium">PO Documents Only (Post-Match Split)</span>
                            <span className="text-xs text-muted-foreground">Runs only if a PO is matched. Splits postings without breaking PO link.</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="all">
                          <div className="flex flex-col items-start">
                            <span className="font-medium">All Documents</span>
                            <span className="text-xs text-muted-foreground">Runs on everything regardless of PO match status.</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    {codingInvoiceType === "po_only" && (
                      <div className="flex items-center gap-2 mt-2 p-2 rounded-md bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
                        <Info className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                        <p className="text-xs text-blue-700 dark:text-blue-300">
                          <strong>Post-Match Split:</strong> This rule will take matched PO line items and divide the financial posting into the defined allocation buckets without breaking the link to the original PO line.
                        </p>
                      </div>
                    )}
                  </div>
                )}
                
                {/* Variance & Controls Rule Info Banner - Runs After Coding */}
                {selectedType === "exception" && (
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800" data-testid="banner-exception-info">
                    <Info className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                    <p className="text-sm text-amber-700 dark:text-amber-300">
                      Variance & Control rules run <strong>after</strong> Matching and Coding phases. This allows you to detect price/quantity mismatches and flag issues like "Missing Cost Center" that only trigger if Coding Rules failed to find a match.
                    </p>
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">IF (Conditions)</Label>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm" onClick={() => addNestedGroup("root")} data-testid="button-add-group">
                        <Layers className="h-4 w-4 mr-1" />
                        Add Group
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => addConditionToGroup("root")} data-testid="button-add-condition">
                        <Plus className="h-4 w-4 mr-1" />
                        Add Condition
                      </Button>
                    </div>
                  </div>
                  
                  {(() => {
                    const renderConditionGroup = (group: ConditionGroup, depth: number = 0, parentId: string | null = null): JSX.Element => (
                      <div 
                        key={group.id} 
                        className={`space-y-2 ${depth > 0 ? 'ml-4 pl-3 border-l-2 border-dashed border-muted-foreground/30' : ''}`}
                      >
                        {/* Group Header with Dropdown Toggle */}
                        <div className="flex items-center gap-2 mb-2">
                          {depth === 0 ? (
                            /* Root Group: Full descriptive header */
                            (<>
                              <Select
                                value={group.combinator}
                                onValueChange={(v: LogicOperator) => updateGroupCombinator(group.id, v)}
                              >
                                <SelectTrigger className="w-[130px] h-7 text-xs" data-testid={`select-combinator-${group.id}`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="AND">Match ALL (AND)</SelectItem>
                                  <SelectItem value="OR">Match ANY (OR)</SelectItem>
                                </SelectContent>
                              </Select>
                              <span className="text-xs text-muted-foreground">of the following conditions</span>
                            </>)
                          ) : (
                            /* Nested Group: Compact header with delete */
                            (<>
                              <span className="text-xs text-muted-foreground">Match</span>
                              <Select
                                value={group.combinator}
                                onValueChange={(v: LogicOperator) => updateGroupCombinator(group.id, v)}
                              >
                                <SelectTrigger className="w-[100px] h-6 text-xs" data-testid={`select-combinator-${group.id}`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="AND">ALL (AND)</SelectItem>
                                  <SelectItem value="OR">ANY (OR)</SelectItem>
                                </SelectContent>
                              </Select>
                              <span className="text-xs text-muted-foreground">of these:</span>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-6 w-6 text-destructive hover:text-destructive ml-auto"
                                onClick={() => parentId && removeNestedGroup(parentId, group.id)}
                                data-testid={`button-remove-group-${group.id}`}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </>)
                          )}
                        </div>
                        
                        {group.conditions.map((condition, index) => (
                          <div key={condition.id} className="flex items-center gap-2">
                            {index > 0 && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Badge 
                                    variant="outline" 
                                    className="shrink-0 text-xs cursor-default bg-muted/50 text-muted-foreground border-muted-foreground/30"
                                    data-testid={`badge-connector-${condition.id}`}
                                  >
                                    {group.combinator}
                                  </Badge>
                                </TooltipTrigger>
                                <TooltipContent side="left" sideOffset={5}>
                                  <p className="text-xs">Controlled by group operator above</p>
                                </TooltipContent>
                              </Tooltip>
                            )}
                            {/* Smart Condition Field Selector with Grouped Menu */}
                            <Select 
                              value={condition.field} 
                              onValueChange={(v) => {
                                // Use rule-type-specific condition def - updateConditionInGroup handles setting default operator
                                updateConditionInGroup(group.id, condition.id, "field", v);
                              }}
                            >
                              <SelectTrigger className="w-[180px]" data-testid={`select-field-${condition.id}`}>
                                <SelectValue placeholder="Select condition..." />
                              </SelectTrigger>
                              <SelectContent className="max-h-[400px]">
                                {(() => {
                                  // For Matching rules: use matching-specific condition library
                                  if (selectedType === "matching") {
                                    return matchingConditionCategories.map((cat, idx) => {
                                      const catConditions = matchingConditionLibrary.filter(c => c.category === cat.key);
                                      if (catConditions.length === 0) return null;
                                      return (
                                        <SelectGroup key={cat.key}>
                                          {idx > 0 && <Separator className="my-1" />}
                                          <SelectLabel className="text-sm font-semibold text-foreground py-1.5">
                                            {cat.label}
                                          </SelectLabel>
                                          {catConditions.map(opt => (
                                            <SelectItem key={opt.value} value={opt.value} textValue={opt.label}>
                                              {opt.label}
                                            </SelectItem>
                                          ))}
                                        </SelectGroup>
                                      );
                                    });
                                  }
                                  
                                  // For Routing rules: use routing-specific condition library with 4 categories
                                  if (selectedType === "routing") {
                                    return routingConditionCategories.map((cat, idx) => {
                                      const catConditions = routingConditionLibrary.filter(c => c.category === cat.key);
                                      if (catConditions.length === 0) return null;
                                      return (
                                        <SelectGroup key={cat.key}>
                                          {idx > 0 && <Separator className="my-1" />}
                                          <SelectLabel className="text-sm font-semibold text-foreground py-1.5">
                                            {cat.label}
                                          </SelectLabel>
                                          {catConditions.map(opt => (
                                            <SelectItem key={opt.value} value={opt.value} textValue={opt.label}>
                                              {opt.label}
                                            </SelectItem>
                                          ))}
                                        </SelectGroup>
                                      );
                                    });
                                  }
                                  
                                  // For Auto-Approval rules: use auto-approval specific conditions
                                  if (selectedType === "auto_approval") {
                                    // Check if Non-PO Invoice is selected anywhere in the conditions
                                    const collectConditions = (g: ConditionGroup): Condition[] => {
                                      return [...g.conditions, ...g.groups.flatMap(collectConditions)];
                                    };
                                    const allConditions = collectConditions(conditionGroups);
                                    const hasNonPoInvoice = allConditions.some(c => c.field === "invoice_type" && c.value === "non_po_invoice");
                                    
                                    return autoApprovalConditionCategories.map((cat, idx) => {
                                      const catConditions = autoApprovalConditionLibrary.filter(c => c.category === cat.key);
                                      if (catConditions.length === 0) return null;
                                      return (
                                        <SelectGroup key={cat.key}>
                                          {idx > 0 && <Separator className="my-1" />}
                                          <SelectLabel className="text-sm font-semibold text-foreground py-1.5">
                                            {cat.label}
                                          </SelectLabel>
                                          {catConditions.map(opt => {
                                            const isMatchingStatus = opt.value === "matching_status";
                                            const isDisabledByNonPo = isMatchingStatus && hasNonPoInvoice;
                                            return (
                                              <SelectItem 
                                                key={opt.value}
                                                value={opt.value} 
                                                textValue={opt.label}
                                                disabled={isDisabledByNonPo}
                                                className={isDisabledByNonPo ? "opacity-50 cursor-not-allowed" : ""}
                                                title={isDisabledByNonPo ? "Matching Status is only applicable to PO Documents." : undefined}
                                              >
                                                <span className="flex items-center gap-1">
                                                  {opt.label}
                                                  {isDisabledByNonPo && (
                                                    <span className="text-xs text-muted-foreground italic">(PO Documents only)</span>
                                                  )}
                                                </span>
                                              </SelectItem>
                                            );
                                          })}
                                        </SelectGroup>
                                      );
                                    });
                                  }
                                  
                                  // For Coding & Allocation rules: use coding-specific condition library
                                  if (selectedType === "coding_allocation") {
                                    return codingConditionCategories.map((cat, idx) => {
                                      const catConditions = codingConditionLibrary.filter(c => c.category === cat.key);
                                      if (catConditions.length === 0) return null;
                                      return (
                                        <SelectGroup key={cat.key}>
                                          {idx > 0 && <Separator className="my-1" />}
                                          <SelectLabel className="text-sm font-semibold text-foreground py-1.5">
                                            <span className="flex items-center gap-2">
                                              {cat.label}
                                              <span className={`text-xs px-1.5 py-0.5 rounded ${cat.scope === "line" ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300" : "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300"}`}>
                                                {cat.scope === "line" ? "Line" : "Global"}
                                              </span>
                                            </span>
                                          </SelectLabel>
                                          {catConditions.map(opt => (
                                            <SelectItem key={opt.value} value={opt.value} textValue={opt.label}>
                                              {opt.label}
                                            </SelectItem>
                                          ))}
                                        </SelectGroup>
                                      );
                                    });
                                  }
                                  
                                  // For Exception rules: use exception-specific condition library with 5 categories
                                  if (selectedType === "exception") {
                                    return exceptionConditionCategories.map((cat, idx) => {
                                      const catConditions = exceptionConditionLibrary.filter(c => c.category === cat.key);
                                      if (catConditions.length === 0) return null;
                                      return (
                                        <SelectGroup key={cat.key}>
                                          {idx > 0 && <Separator className="my-1" />}
                                          <SelectLabel 
                                            className="text-sm font-semibold py-1.5 text-gray-900 dark:text-gray-100"
                                            data-testid={`exception-category-${cat.key}`}
                                          >
                                            <span className="flex items-center gap-1.5">
                                              {cat.label}
                                              {cat.tooltip && (
                                                <TooltipProvider>
                                                  <Tooltip>
                                                    <TooltipTrigger asChild>
                                                      <Info className="h-3 w-3 text-muted-foreground cursor-help" />
                                                    </TooltipTrigger>
                                                    <TooltipContent side="right" className="max-w-[280px]">
                                                      <p className="text-xs">{cat.tooltip}</p>
                                                    </TooltipContent>
                                                  </Tooltip>
                                                </TooltipProvider>
                                              )}
                                            </span>
                                          </SelectLabel>
                                          {catConditions.map(opt => (
                                            <SelectItem key={opt.value} value={opt.value} textValue={opt.label}>
                                              {opt.label}
                                            </SelectItem>
                                          ))}
                                        </SelectGroup>
                                      );
                                    });
                                  }
                                  
                                  // For Validation rules: use validation-specific condition library with 4 categories
                                  if (selectedType === "validation") {
                                    return validationConditionCategories.map((cat, idx) => {
                                      const catConditions = validationConditionLibrary.filter(c => c.category === cat.key);
                                      if (catConditions.length === 0) return null;
                                      return (
                                        <SelectGroup key={cat.key}>
                                          {idx > 0 && <Separator className="my-1" />}
                                          <SelectLabel 
                                            className="text-sm font-semibold py-1.5 text-gray-900 dark:text-gray-100"
                                            data-testid={`validation-category-${cat.key}`}
                                          >
                                            {cat.label}
                                          </SelectLabel>
                                          {catConditions.map(opt => (
                                            <SelectItem key={opt.value} value={opt.value} textValue={opt.label}>
                                              {opt.label}
                                            </SelectItem>
                                          ))}
                                        </SelectGroup>
                                      );
                                    });
                                  }
                                  
                                  // For other rule types: use standard condition library
                                  // Exclude exception-specific categories (matching_events, process_flags) since they are now handled by exception rules
                                  const filteredCategories = conditionCategories.filter(cat => 
                                    cat.key !== "matching_events" && cat.key !== "process_flags"
                                  );
                                  
                                  return filteredCategories.map((cat, idx) => {
                                    const catConditions = smartConditionLibrary.filter(c => c.category === cat.key);
                                    if (catConditions.length === 0) return null;
                                    return (
                                      <SelectGroup key={cat.key}>
                                        {idx > 0 && <Separator className="my-1" />}
                                        <SelectLabel className="text-sm font-semibold text-foreground py-1.5">
                                          {cat.label}
                                        </SelectLabel>
                                        {catConditions.map(opt => (
                                          <SelectItem key={opt.value} value={opt.value} textValue={opt.label}>
                                            {opt.label}
                                          </SelectItem>
                                        ))}
                                      </SelectGroup>
                                    );
                                  });
                                })()}
                                {/* Advanced Fields - show any persisted field not in smartConditionLibrary (not for matching, routing, coding_allocation, validation, or exception rules) */}
                                {selectedType !== "matching" && selectedType !== "routing" && selectedType !== "coding_allocation" && selectedType !== "validation" && selectedType !== "exception" && legacyConditionFields.length > 0 && (
                                  <SelectGroup key="legacy">
                                    <Separator className="my-1" />
                                    <SelectLabel className="text-sm font-semibold text-foreground py-1.5">
                                      Advanced Fields
                                    </SelectLabel>
                                    {legacyConditionFields.map(field => (
                                      <SelectItem key={field} value={field}>
                                        {field.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ')}
                                      </SelectItem>
                                    ))}
                                  </SelectGroup>
                                )}
                                {/* Custom Fields - from Field Settings */}
                                {relevantCustomFields.length > 0 && (
                                  <SelectGroup key="custom_fields">
                                    <Separator className="my-1" />
                                    <SelectLabel className="text-sm font-semibold text-foreground py-1.5" data-testid="custom-fields-label">
                                      Custom Fields
                                    </SelectLabel>
                                    {relevantCustomFields.map(field => (
                                      <SelectItem key={`custom_${field.id}`} value={`custom_${field.name}`} data-testid={`custom-field-option-${field.name}`}>
                                        {field.label}
                                      </SelectItem>
                                    ))}
                                  </SelectGroup>
                                )}
                              </SelectContent>
                            </Select>

                            {/* Dynamic Operator/Value based on condition type */}
                            {(() => {
                              // Use rule-type-specific condition def
                              const condDef = selectedType === "matching"
                                ? getMatchingConditionDef(condition.field)
                                : selectedType === "routing"
                                  ? getRoutingConditionDef(condition.field)
                                  : selectedType === "auto_approval"
                                    ? getAutoApprovalConditionDef(condition.field)
                                    : selectedType === "coding_allocation"
                                      ? getCodingConditionDef(condition.field)
                                      : selectedType === "exception"
                                        ? getExceptionConditionDef(condition.field)
                                        : selectedType === "validation"
                                          ? getValidationConditionDef(condition.field)
                                          : getConditionDef(condition.field);
                              // Fallback for legacy/unknown fields - show basic operator and value inputs
                              if (!condDef) {
                                if (!condition.field) {
                                  return null;
                                }
                                // Legacy field - show standard operator dropdown and text input
                                return (
                                  <>
                                    <Select 
                                      value={condition.operator} 
                                      onValueChange={(v) => updateConditionInGroup(group.id, condition.id, "operator", v)}
                                    >
                                      <SelectTrigger className="w-[130px]" data-testid={`select-operator-${condition.id}`}>
                                        <SelectValue placeholder="Operator" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {operatorOptions.map(op => (
                                          <SelectItem key={op.value} value={op.value}>{op.label}</SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                    <Input
                                      placeholder="Value"
                                      value={condition.value}
                                      onChange={(e) => updateConditionInGroup(group.id, condition.id, "value", e.target.value)}
                                      className="flex-1"
                                      data-testid={`input-value-${condition.id}`}
                                    />
                                  </>
                                );
                              }

                              // Boolean conditions - show operator selector if operators exist (Exists/Missing)
                              if (condDef.inputType === "boolean") {
                                // For exception rules: show fixed "is True" indicator (no value input needed)
                                if (selectedType === "exception") {
                                  return (
                                    <Badge 
                                      variant="outline" 
                                      className="text-xs font-medium"
                                      data-testid={`badge-is-true-${condition.id}`}
                                    >
                                      is True
                                    </Badge>
                                  );
                                }
                                if (condDef.operators && condDef.operators.length > 1) {
                                  return (
                                    <Select 
                                      value={condition.operator || condDef.defaultOperator} 
                                      onValueChange={(v) => updateConditionInGroup(group.id, condition.id, "operator", v)}
                                    >
                                      <SelectTrigger className="w-[100px]" data-testid={`select-operator-${condition.id}`}>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {condDef.operators.map(op => (
                                          <SelectItem key={op.value} value={op.value}>{op.label}</SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  );
                                }
                                return (
                                  <Badge variant="outline" className="text-xs">
                                    = Detected
                                  </Badge>
                                );
                              }

                              // Threshold conditions (Big 4 matching events)
                              if (condDef.inputType === "threshold" && condDef.operators) {
                                const isPercentOperator = condition.operator?.includes("percent");
                                const isCurrencyOperator = condition.operator?.includes("amount");
                                return (
                                  <>
                                    <Select 
                                      value={condition.operator} 
                                      onValueChange={(v) => updateConditionInGroup(group.id, condition.id, "operator", v)}
                                    >
                                      <SelectTrigger className="w-[140px]" data-testid={`select-operator-${condition.id}`}>
                                        <SelectValue placeholder="Threshold type" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {condDef.operators.map(op => (
                                          <SelectItem key={op.value} value={op.value}>{op.label}</SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                    {condition.operator !== "any_overage" && (
                                      <div className="flex items-center border rounded-md focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2" data-testid={`input-wrapper-${condition.id}`}>
                                        {isCurrencyOperator && (
                                          <span className="px-2 py-1.5 text-sm text-muted-foreground bg-muted border-r" data-testid={`prefix-currency-${condition.id}`}>$</span>
                                        )}
                                        <Input
                                          type="text"
                                          placeholder={isPercentOperator ? "e.g., 5" : "e.g., 50"}
                                          value={condition.value}
                                          onChange={(e) => updateConditionInGroup(group.id, condition.id, "value", e.target.value)}
                                          className="w-20 border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                                          data-testid={`input-value-${condition.id}`}
                                        />
                                        {isPercentOperator && (
                                          <span className="px-2 py-1.5 text-sm text-muted-foreground bg-muted border-l" data-testid={`suffix-percent-${condition.id}`}>%</span>
                                        )}
                                      </div>
                                    )}
                                  </>
                                );
                              }

                              // Dropdown conditions
                              if (condDef.inputType === "dropdown" && condDef.dropdownOptions) {
                                // Filter matching_status options for auto-approval: hide "Exception"
                                let filteredOptions = condDef.dropdownOptions;
                                if (selectedType === "auto_approval" && condition.field === "matching_status") {
                                  filteredOptions = condDef.dropdownOptions.filter(opt => opt.value !== "exception");
                                }
                                
                                return (
                                  <>
                                    {condDef.operators && condDef.operators.length > 1 && (
                                      <Select 
                                        value={condition.operator} 
                                        onValueChange={(v) => updateConditionInGroup(group.id, condition.id, "operator", v)}
                                      >
                                        <SelectTrigger className="w-[100px]" data-testid={`select-operator-${condition.id}`}>
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {condDef.operators.map(op => (
                                            <SelectItem key={op.value} value={op.value}>{op.label}</SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    )}
                                    {condition.field === "supplier_country" || condition.field === "ship_to_country" ? (
                                      <SearchableSelect
                                        value={condition.value}
                                        onValueChange={(v) => updateConditionInGroup(group.id, condition.id, "value", v)}
                                        options={filteredOptions}
                                        placeholder="Select country..."
                                        searchPlaceholder="Search country..."
                                        emptyText="No country found."
                                        testId={`select-value-${condition.id}`}
                                      />
                                    ) : (
                                      <Select
                                        value={condition.value}
                                        onValueChange={(v) => updateConditionInGroup(group.id, condition.id, "value", v)}
                                      >
                                        <SelectTrigger className="w-[150px]" data-testid={`select-value-${condition.id}`}>
                                          <SelectValue placeholder="Select value..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {filteredOptions.map(opt => (
                                            <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    )}
                                  </>
                                );
                              }

                              // Currency conditions
                              if (condDef.inputType === "currency" && condDef.operators) {
                                return (
                                  <>
                                    <Select 
                                      value={condition.operator} 
                                      onValueChange={(v) => updateConditionInGroup(group.id, condition.id, "operator", v)}
                                    >
                                      <SelectTrigger className="w-[80px]" data-testid={`select-operator-${condition.id}`}>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {condDef.operators.map(op => (
                                          <SelectItem key={op.value} value={op.value}>{op.label}</SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                    <div className="flex items-center gap-1">
                                      <span className="text-sm text-muted-foreground">$</span>
                                      <Input
                                        type="text"
                                        placeholder="100,000"
                                        value={condition.value}
                                        onChange={(e) => updateConditionInGroup(group.id, condition.id, "value", e.target.value)}
                                        className="w-28"
                                        data-testid={`input-value-${condition.id}`}
                                      />
                                    </div>
                                  </>
                                );
                              }

                              // Validation conditions - show operator and context-appropriate value inputs
                              if (condDef.inputType === "validation" && condDef.operators) {
                                const validationCondDef = condDef as ValidationConditionDef;
                                const effectiveOperator = condition.operator || condDef.defaultOperator;
                                const isRegexOperator = effectiveOperator === "matches_regex" || effectiveOperator === "not_matches_regex";
                                const isContainsOperator = effectiveOperator === "contains" || effectiveOperator === "not_contains";
                                const needsDaysInput = effectiveOperator === "is_older_than_days";
                                const needsFieldSelect = effectiveOperator === "is_before_field" || effectiveOperator === "is_after_field";
                                const needsPercentInput = effectiveOperator === "exceeds_percent_of_net";
                                const needsCountInput = effectiveOperator === "gt" || effectiveOperator === "lt" || effectiveOperator === "lte" || effectiveOperator === "equals";
                                const isExistsOperator = effectiveOperator === "exists" || effectiveOperator === "not_exists";
                                const isEmptyOperator = effectiveOperator === "is_empty" || effectiveOperator === "is_not_empty";
                                const isCrossFieldCompareOperator = effectiveOperator === "gt_po_lines" || effectiveOperator === "lt_po_lines" || effectiveOperator === "not_equals_po_lines";
                                const isNoValueOperator = effectiveOperator === "is_in_future" || effectiveOperator === "is_negative" || effectiveOperator === "not_equals_sum_of_lines" || effectiveOperator === "is_zero" || isEmptyOperator || isCrossFieldCompareOperator;
                                const hasDropdownOptions = validationCondDef.dropdownOptions && validationCondDef.dropdownOptions.length > 0;
                                const needsDropdownValue = hasDropdownOptions && !isNoValueOperator && !isExistsOperator && (effectiveOperator === "equals" || effectiveOperator === "not_equals");
                                const isListValidationOperator = effectiveOperator === "in_list" || effectiveOperator === "not_in_list" || effectiveOperator === "is_any_of" || effectiveOperator === "is_none_of";
                                const needsMultiDropdown = hasDropdownOptions && isListValidationOperator;
                                const isCountryConditionField = condition.field === "supplier_country" || condition.field === "ship_to_country";
                                const isContextField = validationCondDef.category === "context_fields";
                                
                                return (
                                  <>
                                    <Select 
                                      value={condition.operator || condDef.defaultOperator} 
                                      onValueChange={(v) => updateConditionInGroup(group.id, condition.id, "operator", v)}
                                    >
                                      <SelectTrigger className="w-[200px]" data-testid={`select-operator-${condition.id}`}>
                                        <SelectValue placeholder="Select check..." />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {condDef.operators.map(op => (
                                          <SelectItem key={op.value} value={op.value}>{op.label}</SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                    
                                    {/* Regex pattern input with help tooltip */}
                                    {isRegexOperator && (
                                      <div className="flex items-center gap-1.5">
                                        <Input
                                          placeholder="^PO-\d{5}$"
                                          value={condition.value}
                                          onChange={(e) => updateConditionInGroup(group.id, condition.id, "value", e.target.value)}
                                          className="w-40 font-mono text-sm"
                                          data-testid={`input-regex-${condition.id}`}
                                        />
                                        <Tooltip>
                                          <TooltipTrigger asChild>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" data-testid={`button-regex-help-${condition.id}`}>
                                              <HelpCircle className="h-4 w-4 text-muted-foreground" />
                                            </Button>
                                          </TooltipTrigger>
                                          <TooltipContent side="right" className="max-w-xs">
                                            <div className="space-y-2 text-xs">
                                              <p className="font-semibold">Common Regex Patterns:</p>
                                              <div className="space-y-1.5">
                                                <div><code className="bg-muted px-1 py-0.5 rounded">^\d{'{3}'}-\d{'{3}'}-\d{'{4}'}$</code><br /><span className="text-muted-foreground">US Phone</span></div>
                                                <div><code className="bg-muted px-1 py-0.5 rounded">^[\w-\.]+@([\w-]+\.)+[\w-]{'{2,4}'}$</code><br /><span className="text-muted-foreground">Email</span></div>
                                                <div><code className="bg-muted px-1 py-0.5 rounded">^PO-\d{'{5}'}$</code><br /><span className="text-muted-foreground">PO Number (PO-12345)</span></div>
                                                <div><code className="bg-muted px-1 py-0.5 rounded">^GB\d{'{9}'}$</code><br /><span className="text-muted-foreground">UK VAT Number</span></div>
                                              </div>
                                            </div>
                                          </TooltipContent>
                                        </Tooltip>
                                      </div>
                                    )}
                                    
                                    {/* Contains/Does Not Contain text input */}
                                    {isContainsOperator && (
                                      <Input
                                        placeholder="Text to match..."
                                        value={condition.value}
                                        onChange={(e) => updateConditionInGroup(group.id, condition.id, "value", e.target.value)}
                                        className="w-36"
                                        data-testid={`input-contains-${condition.id}`}
                                      />
                                    )}
                                    
                                    {/* Days input for date age checks */}
                                    {needsDaysInput && (
                                      <div className="flex items-center gap-1">
                                        <Input
                                          type="number"
                                          placeholder="90"
                                          value={condition.value}
                                          onChange={(e) => updateConditionInGroup(group.id, condition.id, "value", e.target.value)}
                                          className="w-20"
                                          data-testid={`input-days-${condition.id}`}
                                        />
                                        <span className="text-sm text-muted-foreground">days</span>
                                      </div>
                                    )}
                                    
                                    {/* Field selector for cross-date comparisons */}
                                    {needsFieldSelect && (
                                      <Select 
                                        value={condition.value} 
                                        onValueChange={(v) => updateConditionInGroup(group.id, condition.id, "value", v)}
                                      >
                                        <SelectTrigger className="w-[140px]" data-testid={`select-compare-field-${condition.id}`}>
                                          <SelectValue placeholder="Select field..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {[
                                            { value: "invoice_date", label: "Document Date" },
                                            { value: "due_date", label: "Due Date" },
                                            { value: "received_date", label: "Received Date" }
                                          ]
                                            .filter(f => f.value !== condition.field)
                                            .map(f => (
                                              <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                      </Select>
                                    )}
                                    
                                    {/* Percent input for financial math */}
                                    {needsPercentInput && (
                                      <div className="flex items-center border rounded-md">
                                        <Input
                                          type="number"
                                          placeholder="25"
                                          value={condition.value}
                                          onChange={(e) => updateConditionInGroup(group.id, condition.id, "value", e.target.value)}
                                          className="w-16 border-0 focus-visible:ring-0"
                                          data-testid={`input-percent-${condition.id}`}
                                        />
                                        <span className="px-2 py-1.5 text-sm text-muted-foreground bg-muted border-l">%</span>
                                      </div>
                                    )}
                                    
                                    {/* Count input for line item count */}
                                    {needsCountInput && condition.field === "line_item_count" && (
                                      <Input
                                        type="number"
                                        placeholder="0"
                                        value={condition.value}
                                        onChange={(e) => updateConditionInGroup(group.id, condition.id, "value", e.target.value)}
                                        className="w-20"
                                        data-testid={`input-count-${condition.id}`}
                                      />
                                    )}
                                    
                                    {/* Days input for supplier age */}
                                    {needsCountInput && condition.field === "supplier_age_days" && (
                                      <div className="flex items-center gap-1">
                                        <Input
                                          type="number"
                                          placeholder="30"
                                          value={condition.value}
                                          onChange={(e) => updateConditionInGroup(group.id, condition.id, "value", e.target.value)}
                                          className="w-20"
                                          data-testid={`input-age-days-${condition.id}`}
                                        />
                                        <span className="text-sm text-muted-foreground">days</span>
                                      </div>
                                    )}
                                    
                                    
                                    {/* Exists/Not Exists operators - no value input needed */}
                                    {isExistsOperator && (
                                      <span className="text-sm text-muted-foreground italic">(No value needed)</span>
                                    )}
                                    
                                    {/* No value operators - is_in_future, is_negative, etc. */}
                                    {isNoValueOperator && !isExistsOperator && (
                                      <span className="text-sm text-muted-foreground italic">(Auto-calculated)</span>
                                    )}
                                    
                                    {/* Country fields - searchable single select for Equals / Does Not Equal */}
                                    {isContextField && !isExistsOperator && !isNoValueOperator && !isListValidationOperator && !isContainsOperator && !isRegexOperator && isCountryConditionField && (
                                      <SearchableSelect
                                        value={condition.value}
                                        onValueChange={(v) => updateConditionInGroup(group.id, condition.id, "value", v)}
                                        options={conditionCountryOptions}
                                        placeholder="Select country..."
                                        searchPlaceholder="Search country..."
                                        emptyText="No country found."
                                        testId={`select-country-${condition.id}`}
                                      />
                                    )}
                                    
                                    {/* Country fields - searchable multi-select for Is One Of / Is None Of */}
                                    {isContextField && isListValidationOperator && isCountryConditionField && (
                                      <MultiSelectDropdown
                                        selected={condition.value ? condition.value.split(",").filter(Boolean) : []}
                                        onChange={(values) => updateConditionInGroup(group.id, condition.id, "value", values.join(","))}
                                        options={conditionCountryOptions}
                                        placeholder="Select countries..."
                                        searchPlaceholder="Search country..."
                                        emptyText="No country found."
                                        testId={`multiselect-country-${condition.id}`}
                                      />
                                    )}
                                    
                                    {isContextField && !isExistsOperator && !isNoValueOperator && condition.field === "erp_system" && (
                                      <Select 
                                        value={condition.value} 
                                        onValueChange={(v) => updateConditionInGroup(group.id, condition.id, "value", v)}
                                      >
                                        <SelectTrigger className="w-[160px]" data-testid={`select-erp-${condition.id}`}>
                                          <SelectValue placeholder="Select ERP..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="SAP">SAP</SelectItem>
                                          <SelectItem value="Oracle">Oracle</SelectItem>
                                          <SelectItem value="NetSuite">NetSuite</SelectItem>
                                          <SelectItem value="Dynamics">Microsoft Dynamics</SelectItem>
                                          <SelectItem value="Workday">Workday</SelectItem>
                                        </SelectContent>
                                      </Select>
                                    )}
                                    
                                    {/* Multi-select dropdown for list operators on fields with dropdownOptions (e.g., Supplier Blocked) */}
                                    {needsMultiDropdown && (
                                      <MultiSelectDropdown
                                        selected={condition.value ? condition.value.split(",").filter(Boolean) : []}
                                        onChange={(values) => updateConditionInGroup(group.id, condition.id, "value", values.join(","))}
                                        options={validationCondDef.dropdownOptions || []}
                                        placeholder="Select values..."
                                        searchable={(validationCondDef.dropdownOptions || []).length > 6}
                                        testId={`multiselect-value-${condition.id}`}
                                      />
                                    )}
                                    
                                    {/* Generic dropdown value selector for fields with dropdownOptions */}
                                    {needsDropdownValue && (
                                      <Select 
                                        value={condition.value} 
                                        onValueChange={(v) => updateConditionInGroup(group.id, condition.id, "value", v)}
                                      >
                                        <SelectTrigger className="w-[180px]" data-testid={`select-value-${condition.id}`}>
                                          <SelectValue placeholder="Select value..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {validationCondDef.dropdownOptions?.map(opt => (
                                            <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    )}
                                    
                                    {/* Cross-field comparison - shows comparison info */}
                                    {isCrossFieldCompareOperator && (
                                      <span className="text-sm text-muted-foreground italic">(vs. PO Line Items)</span>
                                    )}
                                  </>
                                );
                              }
                              
                              // Supplier lookup - multi-select with live supplier search
                              if (condDef.inputType === "supplier_lookup") {
                                const selectedSuppliers = condition.value ? condition.value.split(",").filter(Boolean) : [];
                                const supplierSearchBy: "name" | "number" = condition.field === "supplier_number" ? "number" : "name";
                                const supplierOperator = condition.operator || condDef.defaultOperator;
                                const isSupplierContainsOperator = supplierOperator === "contains" || supplierOperator === "not_contains";
                                
                                return (
                                  <>
                                    <Select 
                                      value={supplierOperator} 
                                      onValueChange={(v) => {
                                        const wasContains = isSupplierContainsOperator;
                                        const willBeContains = v === "contains" || v === "not_contains";
                                        updateConditionInGroup(group.id, condition.id, "operator", v);
                                        if (wasContains !== willBeContains) {
                                          updateConditionInGroup(group.id, condition.id, "value", "");
                                        }
                                      }}
                                    >
                                      <SelectTrigger className="w-[160px]" data-testid={`select-operator-${condition.id}`}>
                                        <SelectValue placeholder="Select check..." />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {condDef.operators?.map(op => (
                                          <SelectItem key={op.value} value={op.value}>{op.label}</SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                    
                                    {isSupplierContainsOperator ? (
                                      <Input
                                        placeholder="Text to match..."
                                        value={condition.value}
                                        onChange={(e) => updateConditionInGroup(group.id, condition.id, "value", e.target.value)}
                                        className="flex-1 min-w-[200px]"
                                        data-testid={`input-contains-${condition.id}`}
                                      />
                                    ) : (
                                    <div className="flex-1 min-w-[200px]">
                                      <div className="flex flex-wrap gap-1 p-2 border rounded-md min-h-[38px] bg-background">
                                        {selectedSuppliers.map((supplier, idx) => (
                                          <Badge key={idx} variant="secondary" className="flex items-center gap-1">
                                            {supplier}
                                            <button
                                              type="button"
                                              className="ml-1 hover:text-destructive"
                                              onClick={() => {
                                                const newSuppliers = selectedSuppliers.filter((_, i) => i !== idx);
                                                updateConditionInGroup(group.id, condition.id, "value", newSuppliers.join(","));
                                              }}
                                              data-testid={`button-remove-supplier-${idx}`}
                                            >
                                              <X className="h-3 w-3" />
                                            </button>
                                          </Badge>
                                        ))}
                                        <SupplierSearchInput
                                          searchBy={supplierSearchBy}
                                          onSelect={(vendor) => {
                                            const newValue = supplierSearchBy === "number" ? vendor.erpId : vendor.name;
                                            if (!selectedSuppliers.includes(newValue)) {
                                              updateConditionInGroup(group.id, condition.id, "value", [...selectedSuppliers, newValue].join(","));
                                            }
                                          }}
                                          testId={`input-supplier-search-${condition.id}`}
                                        />
                                      </div>
                                      <p className="text-xs text-muted-foreground mt-1">
                                        {supplierSearchBy === "number"
                                          ? "Type at least 3 characters to search suppliers by number, then select from the results."
                                          : "Type at least 3 characters to search suppliers by name, then select from the results."}
                                      </p>
                                    </div>
                                    )}
                                  </>
                                );
                              }

                              // Date conditions
                              if (condDef.inputType === "date" && condDef.operators) {
                                return (
                                  <>
                                    <Select 
                                      value={condition.operator} 
                                      onValueChange={(v) => updateConditionInGroup(group.id, condition.id, "operator", v)}
                                    >
                                      <SelectTrigger className="w-[100px]" data-testid={`select-operator-${condition.id}`}>
                                        <SelectValue placeholder="Operator" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {condDef.operators.map(op => (
                                          <SelectItem key={op.value} value={op.value}>{op.label}</SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                    <Input
                                      type="date"
                                      value={condition.value}
                                      onChange={(e) => updateConditionInGroup(group.id, condition.id, "value", e.target.value)}
                                      className="w-[150px]"
                                      data-testid={`input-value-${condition.id}`}
                                    />
                                  </>
                                );
                              }

                              // Text conditions (default)
                              const isListOperator = condition.operator === "in_list" || condition.operator === "not_in_list";
                              const selectedListValues = isListOperator && condition.value ? condition.value.split(",").filter(Boolean) : [];
                              
                              // Country options for multi-select
                              const countryOptions = conditionCountryOptions;
                              
                              // Determine if this field should use country dropdown
                              const isCountryField = condition.field === "supplier_country" || condition.field === "ship_to_country";
                              
                              return (
                                <>
                                  {condDef.operators && (
                                    <div className="flex items-center gap-1">
                                      <Select 
                                        value={condition.operator} 
                                        onValueChange={(v) => updateConditionInGroup(group.id, condition.id, "operator", v)}
                                      >
                                        <SelectTrigger className="w-[140px]" data-testid={`select-operator-${condition.id}`}>
                                          <SelectValue placeholder="Operator" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {condDef.operators.map(op => (
                                            <SelectItem key={op.value} value={op.value}>{op.label}</SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                      {isListOperator && (
                                        <Tooltip>
                                          <TooltipTrigger asChild>
                                            <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                                          </TooltipTrigger>
                                          <TooltipContent className="max-w-xs">
                                            <p className="text-xs">
                                              {condition.operator === "in_list" 
                                                ? "Checks if the value matches ANY of the selected items." 
                                                : "Checks if the value does NOT match ANY of the selected items."}
                                            </p>
                                          </TooltipContent>
                                        </Tooltip>
                                      )}
                                    </div>
                                  )}
                                  
                                  {/* Multi-select for Is One Of / Is None Of operators */}
                                  {isListOperator ? (
                                    isCountryField ? (
                                      <div className="flex-1 min-w-[220px]">
                                        <MultiSelectDropdown
                                          selected={selectedListValues}
                                          onChange={(values) => updateConditionInGroup(group.id, condition.id, "value", values.join(","))}
                                          options={countryOptions}
                                          placeholder="Select countries..."
                                          searchPlaceholder="Search country..."
                                          emptyText="No country found."
                                          testId={`multiselect-country-${condition.id}`}
                                        />
                                      </div>
                                    ) : (
                                    <div className="flex-1 min-w-[200px]">
                                      <div className="flex flex-wrap gap-1 p-2 border rounded-md min-h-[38px] bg-background">
                                        {selectedListValues.map((item, idx) => (
                                          <Badge key={idx} variant="secondary" className="flex items-center gap-1">
                                            {item}
                                            <button
                                              type="button"
                                              className="ml-1 hover:text-destructive"
                                              onClick={() => {
                                                const newItems = selectedListValues.filter((_, i) => i !== idx);
                                                updateConditionInGroup(group.id, condition.id, "value", newItems.join(","));
                                              }}
                                              data-testid={`button-remove-item-${idx}`}
                                            >
                                              <X className="h-3 w-3" />
                                            </button>
                                          </Badge>
                                        ))}
                                        <Input
                                          placeholder="Type and press Enter to add..."
                                          className="flex-1 min-w-[150px] border-0 h-6 p-0 focus-visible:ring-0"
                                          onKeyDown={(e) => {
                                            if (e.key === "Enter" && e.currentTarget.value.trim()) {
                                              e.preventDefault();
                                              const newValue = e.currentTarget.value.trim();
                                              if (!selectedListValues.includes(newValue)) {
                                                updateConditionInGroup(group.id, condition.id, "value", [...selectedListValues, newValue].join(","));
                                              }
                                              e.currentTarget.value = "";
                                            }
                                          }}
                                          data-testid={`input-list-value-${condition.id}`}
                                        />
                                      </div>
                                      <p className="text-xs text-muted-foreground mt-1">Press Enter to add items.</p>
                                    </div>
                                    )
                                  ) : (
                                    !operatorsWithoutValue.includes(condition.operator) && (
                                      <Input
                                        placeholder="Enter value..."
                                        value={condition.value}
                                        onChange={(e) => updateConditionInGroup(group.id, condition.id, "value", e.target.value)}
                                        className="flex-1"
                                        data-testid={`input-value-${condition.id}`}
                                      />
                                    )
                                  )}
                                </>
                              );
                            })()}
                            {(group.conditions.length > 1 || group.groups.length > 0) && (
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => removeConditionFromGroup(group.id, condition.id)}
                                data-testid={`button-remove-condition-${condition.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        ))}
                        
                        {group.groups.map(nestedGroup => (
                          <div key={nestedGroup.id} className="mt-2">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Badge 
                                  variant="outline" 
                                  className="mb-2 text-xs cursor-default bg-muted/50 text-muted-foreground border-muted-foreground/30"
                                  data-testid={`badge-group-connector-${nestedGroup.id}`}
                                >
                                  {group.combinator}
                                </Badge>
                              </TooltipTrigger>
                              <TooltipContent side="left" sideOffset={5}>
                                <p className="text-xs">Controlled by parent group operator</p>
                              </TooltipContent>
                            </Tooltip>
                            {renderConditionGroup(nestedGroup, depth + 1, group.id)}
                          </div>
                        ))}
                        
                        {/* Group Footer - Add Condition / Add Nested Group / Delete buttons (only for nested groups) */}
                        {depth > 0 && (
                          <div className="flex items-center gap-2 mt-2 pt-2 border-t border-dashed border-muted-foreground/20">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => addConditionToGroup(group.id)} 
                              className="text-xs h-7"
                              data-testid={`button-add-condition-to-group-${group.id}`}
                            >
                              <Plus className="h-3 w-3 mr-1" />
                              Add Condition
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => addNestedGroup(group.id)} 
                              className="text-xs h-7"
                              data-testid={`button-add-nested-group-${group.id}`}
                            >
                              <Layers className="h-3 w-3 mr-1" />
                              Add Group
                            </Button>
                            {parentId && (
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => removeNestedGroup(parentId, group.id)}
                                className="text-xs h-7 text-destructive hover:text-destructive ml-auto"
                                data-testid={`button-delete-group-footer-${group.id}`}
                              >
                                <Trash2 className="h-3 w-3 mr-1" />
                                Delete Group
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                    return renderConditionGroup(conditionGroups);
                  })()}
                  
                  {/* Multi-Entity Warning for ID-based conditions */}
                  {showMultiEntityWarning && (
                    <Card className="bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 mt-3">
                      <CardContent className="p-3">
                        <div className="flex gap-2">
                          <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                              Multi-Entity ID Validation Warning
                            </p>
                            <p className="text-xs text-amber-700 dark:text-amber-300">
                              You have selected multiple entities. Ensure that specific IDs (Supplier ID, GL Account, Cost Center, etc.) 
                              exist in ALL selected entities, or this rule will fail for some regions. 
                              Consider using category-based conditions (e.g., "Supplier Category" instead of "Supplier ID") for better cross-entity compatibility.
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>

                <Separator />

                {selectedType === "routing" && (
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <Label className="text-sm font-medium">Approval Strategy</Label>
                      <div className="grid grid-cols-2 gap-3">
                        {approvalStrategyOptions.map(opt => (
                          <div 
                            key={opt.value}
                            onClick={() => {
                              setApprovalStrategy(opt.value as ApprovalStrategy);
                              if (opt.value === "financial_policy") {
                                setActions([]);
                              } else if (actions.length === 0) {
                                setActions([{ id: "1", type: "route", value: "", roleType: undefined, roleValue: "" }]);
                              }
                            }}
                            className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                              approvalStrategy === opt.value 
                                ? 'border-primary bg-primary/5' 
                                : 'border-border hover-elevate'
                            }`}
                            data-testid={`approval-strategy-${opt.value}`}
                          >
                            <p className="text-sm font-medium">{opt.label}</p>
                            <p className="text-xs text-muted-foreground mt-1">{opt.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {approvalStrategy === "custom" && (
                      <div className="space-y-3">
                        <Label className="text-sm font-medium">Workflow Type</Label>
                        <div className="grid grid-cols-2 gap-3">
                          {([
                            { value: "sequential" as const, label: "Document approval", description: "Approvers review the full invoice through one or more sequential approval levels." },
                            { value: "line_split" as const, label: "Line-level approval", description: "Lines are split by coding (Cost Center, GL Account, etc.) and each group routes to its owner for approval." },
                          ]).map(opt => (
                            <div
                              key={opt.value}
                              onClick={() => setRoutingType(opt.value)}
                              className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                                routingType === opt.value
                                  ? 'border-primary bg-primary/5'
                                  : 'border-border hover-elevate'
                              }`}
                              data-testid={`routing-type-${opt.value}`}
                            >
                              <div className="flex items-center gap-2 mb-1.5">
                                {opt.value === "sequential"
                                  ? <FileText className="h-4 w-4 text-muted-foreground" />
                                  : <Network className="h-4 w-4 text-muted-foreground" />
                                }
                                <p className="text-sm font-semibold">{opt.label}</p>
                              </div>
                              <p className="text-xs text-muted-foreground">{opt.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Line-Item Split Configuration */}
                    {approvalStrategy === "custom" && routingType === "line_split" && (
                      <div className="space-y-4">
                        {/* Section A: Split Strategy (Line Level) */}
                        <Card className="border-2 border-dashed">
                          <CardHeader className="pb-3">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
                                  <span className="text-xs font-semibold text-primary">A</span>
                                </div>
                                <div>
                                  <CardTitle className="text-sm">Split Strategy (Line level)</CardTitle>
                                  <CardDescription className="text-xs">Define how document lines are grouped and routed</CardDescription>
                                </div>
                              </div>
                              <Button variant="ghost" size="sm" onClick={addLineSplitLevel} data-testid="button-add-ls-level">
                                <Plus className="h-4 w-4 mr-1" />
                                Add Level
                              </Button>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            {lineSplitLevels.map((level, levelIndex) => (
                              <div key={level.id} className="border rounded-lg" data-testid={`ls-level-${level.id}`}>
                                <div className="flex items-center justify-between px-3 py-2 bg-muted/20 border-b">
                                  <Badge variant="outline" className="text-xs font-medium">Level {levelIndex + 1}</Badge>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6"
                                    disabled={lineSplitLevels.length === 1}
                                    onClick={() => removeLineSplitLevel(level.id)}
                                    data-testid={`button-remove-ls-level-${level.id}`}
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </Button>
                                </div>
                                <div className="p-4 space-y-4">
                                  <div className="space-y-1.5">
                                    <Label className="text-sm">Group Lines By</Label>
                                    <Select
                                      value={level.groupBy}
                                      onValueChange={(v) => updateLineSplitLevelGroupBy(level.id, v as LineSplitGroupBy)}
                                    >
                                      <SelectTrigger data-testid={`select-ls-group-by-${level.id}`}>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {lineSplitGroupByOptions.map(opt => (
                                          <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>

                                  <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                      <Label className="text-sm font-medium">Approvers</Label>
                                      <button
                                        type="button"
                                        onClick={() => addLineSplitLevelApprover(level.id)}
                                        className="flex items-center gap-1 text-sm text-primary hover:underline"
                                        data-testid={`button-add-ls-approver-${level.id}`}
                                      >
                                        <Plus className="h-3.5 w-3.5" />
                                        Add Approver
                                      </button>
                                    </div>

                                    {level.approvers.every(a => !a.approverType) && (
                                      <p className="text-xs text-destructive">Add at least one approver to this level.</p>
                                    )}

                                    {level.approvers.map((approver) => {
                                      const lsSugs =
                                        approver.approverType === "user_role" ? userRoleSuggestions
                                        : approver.approverType === "hierarchy_relative" ? hierarchyRelativeSuggestions
                                        : approver.approverType === "specific_user" ? specificUserSuggestions
                                        : approver.approverType === "user_group" ? userGroupSuggestions
                                        : [];
                                      const lsFilter = lineSplitLevelFilters[approver.id] ?? "";
                                      const lsFiltered = lsFilter ? lsSugs.filter(s => s.toLowerCase().includes(lsFilter.toLowerCase())) : lsSugs;
                                      const lsShowDropdown = !!approver.approverType && !approver.approverValue && lsFiltered.length > 0;
                                      return (
                                        <div key={approver.id} className="space-y-2" data-testid={`ls-approver-row-${approver.id}`}>
                                          <div className="grid grid-cols-2 gap-3">
                                            <div className="space-y-1">
                                              <Label className="text-xs text-muted-foreground">Approver Type</Label>
                                              <Select
                                                value={approver.approverType}
                                                onValueChange={(v) => {
                                                  updateLineSplitLevelApprover(level.id, approver.id, "approverType", v);
                                                  updateLineSplitLevelApprover(level.id, approver.id, "approverValue", "");
                                                  setLineSplitLevelFilters(prev => ({ ...prev, [approver.id]: "" }));
                                                }}
                                              >
                                                <SelectTrigger data-testid={`select-ls-approver-type-${approver.id}`}>
                                                  <SelectValue placeholder="Select type" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                  {roleTypeOptions.map(opt => (
                                                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                                  ))}
                                                </SelectContent>
                                              </Select>
                                            </div>
                                            <div className="space-y-1">
                                              <Label className="text-xs text-muted-foreground">Select Approver</Label>
                                              <div className="relative">
                                                <Input
                                                  placeholder={
                                                    approver.approverType === "specific_user" ? "Select User..."
                                                    : approver.approverType === "user_group" ? "Select Group..."
                                                    : approver.approverType === "user_role" ? "Select Role..."
                                                    : approver.approverType === "hierarchy_relative" ? "Select Relationship..."
                                                    : "Select type first"
                                                  }
                                                  disabled={!approver.approverType}
                                                  value={approver.approverValue || lsFilter}
                                                  onChange={(e) => {
                                                    setLineSplitLevelFilters(prev => ({ ...prev, [approver.id]: e.target.value }));
                                                    if (approver.approverValue) updateLineSplitLevelApprover(level.id, approver.id, "approverValue", "");
                                                  }}
                                                  onFocus={() => {
                                                    if (approver.approverValue) {
                                                      setLineSplitLevelFilters(prev => ({ ...prev, [approver.id]: approver.approverValue }));
                                                      updateLineSplitLevelApprover(level.id, approver.id, "approverValue", "");
                                                    }
                                                  }}
                                                  data-testid={`input-ls-approver-value-${approver.id}`}
                                                />
                                                {lsShowDropdown && (
                                                  <div className="absolute z-50 w-full mt-1 bg-popover border rounded-md shadow-lg max-h-36 overflow-auto">
                                                    {lsFiltered.map((s, i) => (
                                                      <div
                                                        key={i}
                                                        className="px-3 py-1.5 text-xs cursor-pointer hover-elevate"
                                                        onClick={() => {
                                                          updateLineSplitLevelApprover(level.id, approver.id, "approverValue", s);
                                                          setLineSplitLevelFilters(prev => ({ ...prev, [approver.id]: "" }));
                                                        }}
                                                        data-testid={`ls-suggestion-${approver.id}-${i}`}
                                                      >
                                                        {s}
                                                      </div>
                                                    ))}
                                                  </div>
                                                )}
                                              </div>
                                            </div>
                                          </div>
                                          <div className="flex items-center justify-between">
                                            <label className="flex items-center gap-1.5 cursor-pointer select-none">
                                              <Checkbox
                                                checked={approver.required}
                                                onCheckedChange={(checked) => updateLineSplitLevelApprover(level.id, approver.id, "required", !!checked)}
                                                id={`ls-req-${approver.id}`}
                                                data-testid={`checkbox-ls-required-${approver.id}`}
                                              />
                                              <span className="text-xs text-muted-foreground">Required</span>
                                            </label>
                                            <Button
                                              variant="ghost"
                                              size="icon"
                                              className="h-6 w-6"
                                              disabled={level.approvers.length === 1}
                                              onClick={() => removeLineSplitLevelApprover(level.id, approver.id)}
                                              data-testid={`button-remove-ls-approver-${approver.id}`}
                                            >
                                              <Trash2 className="h-3 w-3" />
                                            </Button>
                                          </div>
                                        </div>
                                      );
                                    })}

                                    <div className="space-y-1.5 pt-3 border-t">
                                      <Label className="text-sm text-muted-foreground">Minimum approvals required</Label>
                                      <input
                                        type="number"
                                        min={1}
                                        max={level.approvers.length}
                                        value={level.minApprovals}
                                        onChange={(e) => updateLineSplitLevelMinApprovals(level.id, parseInt(e.target.value) || 1)}
                                        className="w-full h-9 px-3 text-sm rounded-md border border-border bg-background focus:outline-none focus:ring-1 focus:ring-ring"
                                        data-testid={`input-ls-min-approvals-${level.id}`}
                                      />
                                      <p className="text-xs text-muted-foreground">
                                        This level completes once at least this many of the {level.approvers.length} approver{level.approvers.length !== 1 ? "s have" : " has"} approved.
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}

                            {/* Fallback Approver */}
                            <div className="space-y-2 pt-2 border-t">
                              <Label className="text-sm">If no owner found for a group:</Label>
                              <Select
                                value={lineSplitConfig.fallback}
                                onValueChange={(v) => setLineSplitConfig(prev => ({ ...prev, fallback: v as LineSplitFallback }))}
                              >
                                <SelectTrigger data-testid="select-line-split-fallback">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {lineSplitFallbackOptions.map(opt => (
                                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>

                            {/* Header Charges (Freight & Misc) Approval */}
                            <div className="space-y-2 pt-3 border-t">
                              <div className="flex items-center gap-2">
                                <Label className="text-sm">Header Charges (Freight & Misc) Approval</Label>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                                  </TooltipTrigger>
                                  <TooltipContent side="top" className="max-w-xs">
                                    <p className="text-sm">Determines who approves document charges that are not assigned to specific lines (e.g., Shipping fees).</p>
                                  </TooltipContent>
                                </Tooltip>
                              </div>
                              <RadioGroup
                                value={lineSplitConfig.headerChargesApproval}
                                onValueChange={(v) => setLineSplitConfig(prev => ({ ...prev, headerChargesApproval: v as HeaderChargesApproval }))}
                                className="flex flex-col gap-2"
                              >
                                <div className="flex items-center space-x-2">
                                  <RadioGroupItem value="largest_line_owner" id="header-charges-largest" data-testid="radio-header-charges-largest" />
                                  <Label htmlFor="header-charges-largest" className="text-sm cursor-pointer">Assign to Largest Line Owner</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <RadioGroupItem value="separate_approval" id="header-charges-separate" data-testid="radio-header-charges-separate" />
                                  <Label htmlFor="header-charges-separate" className="text-sm cursor-pointer">Require Separate Approval</Label>
                                </div>
                              </RadioGroup>
                              {lineSplitConfig.headerChargesApproval === "separate_approval" && (
                                <div className="mt-3 pl-6 space-y-2">
                                  <Label className="text-sm text-muted-foreground">Route Freight To</Label>
                                  <div className="flex gap-2">
                                    <Select
                                      value={lineSplitConfig.freightRouteTo || "specific_user"}
                                      onValueChange={(v) => setLineSplitConfig(prev => ({ ...prev, freightRouteTo: v, freightRouteToValue: "" }))}
                                    >
                                      <SelectTrigger className="w-[180px]" data-testid="select-freight-route-to">
                                        <SelectValue placeholder="Select type" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="specific_user">Specific User</SelectItem>
                                        <SelectItem value="specific_role">Specific Role</SelectItem>
                                        <SelectItem value="dynamic_requester">Dynamic: Requester</SelectItem>
                                      </SelectContent>
                                    </Select>
                                    {(lineSplitConfig.freightRouteTo === "specific_user" || lineSplitConfig.freightRouteTo === "specific_role" || !lineSplitConfig.freightRouteTo) && (
                                      <Input
                                        placeholder={
                                          lineSplitConfig.freightRouteTo === "specific_role"
                                            ? "Enter role name..."
                                            : lineSplitConfig.freightRouteTo === "specific_user"
                                            ? "Enter user name or email..."
                                            : "Select type first"
                                        }
                                        value={lineSplitConfig.freightRouteToValue || ""}
                                        onChange={(e) => setLineSplitConfig(prev => ({ ...prev, freightRouteToValue: e.target.value }))}
                                        className="flex-1"
                                        disabled={!lineSplitConfig.freightRouteTo}
                                        data-testid="input-freight-route-to-value"
                                      />
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>

                        {/* Visual Arrow */}
                        <div className="flex justify-center">
                          <div className="flex flex-col items-center gap-1 text-muted-foreground">
                            <ArrowDownToLine className="h-5 w-5" />
                            <span className="text-xs">Then</span>
                          </div>
                        </div>

                        {/* Section B: Post-Split Workflow (Header Level) */}
                        <Card className="border-2 border-dashed">
                          <CardHeader className="pb-3">
                            <div className="flex items-center gap-2">
                              <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
                                <span className="text-xs font-semibold text-primary">B</span>
                              </div>
                              <div>
                                <CardTitle className="text-sm">Post-Split Workflow (Header Level)</CardTitle>
                                <CardDescription className="text-xs">After all lines are approved:</CardDescription>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <RadioGroup 
                              value={lineSplitConfig.postAction} 
                              onValueChange={(v) => setLineSplitConfig(prev => ({ ...prev, postAction: v as LineSplitPostAction }))}
                              className="space-y-3"
                            >
                              <div className="flex items-start space-x-3">
                                <RadioGroupItem value="mark_approved" id="post-mark-approved" className="mt-0.5" data-testid="radio-post-mark-approved" />
                                <div className="space-y-1">
                                  <Label htmlFor="post-mark-approved" className="text-sm font-medium cursor-pointer flex items-center gap-2">
                                    <CheckCheck className="h-4 w-4 text-green-600" />
                                    Complete Workflow
                                  </Label>
                                  <p className="text-xs text-muted-foreground">No further approval steps. Document proceeds to posting.</p>
                                </div>
                              </div>
                              <div className="flex items-start space-x-3">
                                <RadioGroupItem value="header_approver" id="post-header-approver" className="mt-0.5" data-testid="radio-post-header-approver" />
                                <div className="space-y-1">
                                  <Label htmlFor="post-header-approver" className="text-sm font-medium cursor-pointer flex items-center gap-2">
                                    <Shield className="h-4 w-4 text-blue-600" />
                                    Requires Final Sign-off
                                  </Label>
                                  <p className="text-xs text-muted-foreground">Trigger a final sign-off at the document header level (e.g., CFO approval based on Total Amount).</p>
                                </div>
                              </div>
                            </RadioGroup>

                            {/* Conditional: Sign-off Logic */}
                            {lineSplitConfig.postAction === "header_approver" && (
                              <div className="mt-4 pt-4 border-t space-y-3">
                                <Label className="text-sm font-medium">Sign-off Logic</Label>
                                <div className="grid grid-cols-2 gap-2">
                                  {approvalStrategyOptions.map(opt => (
                                    <div 
                                      key={opt.value}
                                      onClick={() => setLineSplitConfig(prev => ({ ...prev, headerApproverStrategy: opt.value as ApprovalStrategy }))}
                                      className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                                        lineSplitConfig.headerApproverStrategy === opt.value 
                                          ? 'border-primary bg-primary/5' 
                                          : 'border-border hover-elevate'
                                      }`}
                                      data-testid={`header-approval-strategy-${opt.value}`}
                                    >
                                      <p className="text-sm font-medium">{opt.label}</p>
                                      <p className="text-xs text-muted-foreground mt-1">{opt.description}</p>
                                    </div>
                                  ))}
                                </div>
                                
                                {lineSplitConfig.headerApproverStrategy === "financial_policy" && (
                                  <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 mt-3">
                                    <CardContent className="p-3">
                                      <div className="flex items-start gap-2">
                                        <Shield className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                                        <div>
                                          <p className="text-xs text-blue-700 dark:text-blue-300">
                                            Financial Authority Limits will be applied at the header level after all line approvals are complete.
                                          </p>
                                        </div>
                                      </div>
                                    </CardContent>
                                  </Card>
                                )}

                                {/* Custom Workflow Builder - nested inside Section B */}
                                {lineSplitConfig.headerApproverStrategy === "custom" && (
                                  <div className="mt-3 space-y-3">
                                    <div className="flex items-center justify-between">
                                      <Label className="text-xs text-muted-foreground">Sign-off Approvers</Label>
                                      <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        onClick={() => {
                                          const newStep: LineSplitSignoffStep = { id: Date.now().toString() };
                                          setLineSplitConfig(prev => ({ ...prev, signoffSteps: [...prev.signoffSteps, newStep] }));
                                        }}
                                        data-testid="button-add-signoff-approver"
                                      >
                                        <Plus className="h-3 w-3 mr-1" />
                                        Add Step
                                      </Button>
                                    </div>
                                    
                                    <div className="space-y-2">
                                      {lineSplitConfig.signoffSteps.length === 0 ? (
                                        <div className="p-4 border-2 border-dashed rounded-lg text-center">
                                          <p className="text-xs text-muted-foreground">No approvers configured. Click "Add Step" to add sign-off approvers.</p>
                                        </div>
                                      ) : (
                                        lineSplitConfig.signoffSteps.map((step, index) => (
                                          <div key={step.id} className="p-3 bg-muted/50 rounded-lg border">
                                            <div className="flex items-center justify-between mb-2">
                                              <Badge variant="outline" className="text-xs">Step {index + 1}</Badge>
                                              <Button 
                                                variant="ghost" 
                                                size="icon"
                                                className="h-5 w-5"
                                                onClick={() => {
                                                  setLineSplitConfig(prev => ({ 
                                                    ...prev, 
                                                    signoffSteps: prev.signoffSteps.filter(s => s.id !== step.id) 
                                                  }));
                                                }}
                                                data-testid={`button-remove-signoff-${step.id}`}
                                              >
                                                <Trash2 className="h-3 w-3" />
                                              </Button>
                                            </div>
                                            
                                            <div className="grid grid-cols-2 gap-2">
                                              <div>
                                                <Label className="text-xs text-muted-foreground">Approver Type</Label>
                                                <Select 
                                                  value={step.roleType || ""} 
                                                  onValueChange={(v) => {
                                                    setLineSplitConfig(prev => ({ 
                                                      ...prev, 
                                                      signoffSteps: prev.signoffSteps.map(s => s.id === step.id 
                                                        ? { ...s, roleType: v as RoleType, roleValue: "" } 
                                                        : s
                                                      )
                                                    }));
                                                    setSignoffStepFilter(prev => ({ ...prev, [step.id]: "" }));
                                                  }}
                                                >
                                                  <SelectTrigger className="mt-1 h-8 text-xs" data-testid={`select-signoff-role-type-${step.id}`}>
                                                    <SelectValue placeholder="Select type" />
                                                  </SelectTrigger>
                                                  <SelectContent>
                                                    {roleTypeOptions.map(opt => (
                                                      <SelectItem key={opt.value} value={opt.value}>
                                                        <div>
                                                          <p className="font-medium text-xs">{opt.label}</p>
                                                        </div>
                                                      </SelectItem>
                                                    ))}
                                                  </SelectContent>
                                                </Select>
                                              </div>
                                              
                                              <div className="relative">
                                                <Label className="text-xs text-muted-foreground">
                                                  {step.roleType === "user_role" && "Select Role"}
                                                  {step.roleType === "hierarchy_relative" && "Select Relationship"}
                                                  {step.roleType === "specific_user" && "Search User"}
                                                  {step.roleType === "user_group" && "Select Group"}
                                                  {!step.roleType && "Select Approver"}
                                                </Label>
                                                <div className="relative">
                                                  <Input
                                                    placeholder={step.roleType ? "Type to search..." : "Select type first"}
                                                    value={step.roleValue || signoffStepFilter[step.id] || ""}
                                                    onChange={(e) => {
                                                      setSignoffStepFilter(prev => ({ ...prev, [step.id]: e.target.value }));
                                                      if (step.roleValue) {
                                                        setLineSplitConfig(prev => ({ 
                                                          ...prev, 
                                                          signoffSteps: prev.signoffSteps.map(s => s.id === step.id ? { ...s, roleValue: "" } : s)
                                                        }));
                                                      }
                                                    }}
                                                    onFocus={() => {
                                                      if (step.roleValue) {
                                                        setSignoffStepFilter(prev => ({ ...prev, [step.id]: step.roleValue || "" }));
                                                        setLineSplitConfig(prev => ({ 
                                                          ...prev, 
                                                          signoffSteps: prev.signoffSteps.map(s => s.id === step.id ? { ...s, roleValue: "" } : s)
                                                        }));
                                                      }
                                                    }}
                                                    disabled={!step.roleType}
                                                    className="mt-1 h-8 text-xs"
                                                    data-testid={`input-signoff-role-value-${step.id}`}
                                                  />
                                                  {step.roleType && !step.roleValue && (() => {
                                                    const suggestions = step.roleType === "user_role" ? userRoleSuggestions
                                                      : step.roleType === "hierarchy_relative" ? hierarchyRelativeSuggestions
                                                      : step.roleType === "specific_user" ? specificUserSuggestions
                                                      : step.roleType === "user_group" ? userGroupSuggestions
                                                      : [];
                                                    const filter = signoffStepFilter[step.id] || "";
                                                    const filtered = filter 
                                                      ? suggestions.filter(s => s.toLowerCase().includes(filter.toLowerCase()))
                                                      : suggestions;
                                                    return filtered.length > 0 ? (
                                                      <div className="absolute z-50 w-full mt-1 bg-popover border rounded-md shadow-lg max-h-32 overflow-auto">
                                                        {filtered.map((suggestion, i) => (
                                                          <div
                                                            key={i}
                                                            className="px-2 py-1.5 text-xs cursor-pointer hover-elevate"
                                                            onClick={() => {
                                                              setLineSplitConfig(prev => ({ 
                                                                ...prev, 
                                                                signoffSteps: prev.signoffSteps.map(s => s.id === step.id ? { ...s, roleValue: suggestion } : s)
                                                              }));
                                                              setSignoffStepFilter(prev => ({ ...prev, [step.id]: "" }));
                                                            }}
                                                            data-testid={`signoff-suggestion-${step.id}-${i}`}
                                                          >
                                                            {suggestion}
                                                          </div>
                                                        ))}
                                                      </div>
                                                    ) : null;
                                                  })()}
                                                </div>
                                              </div>
                                            </div>
                                          </div>
                                        ))
                                      )}
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      </div>
                    )}

                    {approvalStrategy === "financial_policy" && (
                      <>
                        <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
                          <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                              <Shield className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                              <div className="space-y-2">
                                <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
                                  Financial Authority Limits will be applied
                                </p>
                                <p className="text-xs text-blue-700 dark:text-blue-300">
                                  Documents will route sequentially up the approval chain based on amount thresholds defined in Global Settings. No manual approver configuration needed.
                                </p>
                                <div className="mt-3 p-3 bg-white dark:bg-blue-950/40 rounded-md border border-blue-200 dark:border-blue-700">
                                  <p className="text-xs text-muted-foreground mb-2">Preview of Authority Limits:</p>
                                  <div className="space-y-1 text-xs">
                                    <div className="flex items-center gap-2">
                                      <Badge variant="outline" className="text-xs">$0 - $10,000</Badge>
                                      <ArrowRight className="h-3 w-3 text-muted-foreground" />
                                      <span>AP Manager</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <Badge variant="outline" className="text-xs">$10,000.01 - $50,000</Badge>
                                      <ArrowRight className="h-3 w-3 text-muted-foreground" />
                                      <span>AP Manager → Controller</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <Badge variant="outline" className="text-xs">$50,000.01+</Badge>
                                      <ArrowRight className="h-3 w-3 text-muted-foreground" />
                                      <span>Controller → CFO</span>
                                    </div>
                                  </div>
                                </div>
                                <a href="/settings/global" className="text-xs text-blue-600 dark:text-blue-400 underline hover:no-underline" data-testid="link-view-global-settings">
                                  View Financial Authority Limits in Global Settings →
                                </a>
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        <div className="mt-4 space-y-2">
                          <div className="flex items-center justify-between">
                            <div>
                              <Label className="text-sm font-medium">Post-Policy Workflow (Optional)</Label>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                Allows you to add specific approvers (e.g., Compliance Team) after the DoA chain is complete.
                              </p>
                            </div>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={addAction}
                              data-testid="button-add-post-policy-step"
                            >
                              <Plus className="h-4 w-4 mr-1" />
                              Add Additional Step
                            </Button>
                          </div>
                          
                          {actions.length > 0 && (
                            <div className="space-y-2 mt-3">
                              {actions.map((action, index) => (
                                <div key={action.id} className="p-3 bg-muted/30 rounded-lg border border-dashed border-muted-foreground/30">
                                  <div className="flex items-center justify-between mb-2">
                                    <Badge variant="outline" className="text-xs">
                                      Post-DoA Step {index + 1}
                                    </Badge>
                                    <Button 
                                      variant="ghost" 
                                      size="icon"
                                      className="h-6 w-6"
                                      onClick={() => removeAction(action.id)}
                                      data-testid={`button-remove-post-policy-${action.id}`}
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </Button>
                                  </div>
                                  
                                  <div className="grid grid-cols-2 gap-2">
                                    <div>
                                      <Label className="text-xs text-muted-foreground">Approver Type</Label>
                                      <Select 
                                        value={action.roleType || ""} 
                                        onValueChange={(v) => {
                                          setActions(prev => prev.map(a => a.id === action.id 
                                            ? { ...a, roleType: v as RoleType, roleValue: "" } 
                                            : a
                                          ));
                                          setRoleValueFilter(prev => ({ ...prev, [action.id]: "" }));
                                        }}
                                      >
                                        <SelectTrigger className="mt-1" data-testid={`select-post-policy-role-type-${action.id}`}>
                                          <SelectValue placeholder="Select type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {roleTypeOptions.map(opt => (
                                            <SelectItem key={opt.value} value={opt.value}>
                                              <div>
                                                <p className="font-medium">{opt.label}</p>
                                                <p className="text-xs text-muted-foreground">{opt.description}</p>
                                              </div>
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    <div className="relative">
                                      <Label className="text-xs text-muted-foreground">
                                        {action.roleType === "user_role" && "Select Role"}
                                        {action.roleType === "hierarchy_relative" && "Select Relationship"}
                                        {action.roleType === "specific_user" && "Search User"}
                                        {action.roleType === "user_group" && "Select Group"}
                                        {!action.roleType && "Select Approver"}
                                      </Label>
                                      <div className="relative">
                                        <Input
                                          placeholder={action.roleType ? "Type to search..." : "Select type first"}
                                          value={action.roleValue || roleValueFilter[action.id] || ""}
                                          onChange={(e) => {
                                            setRoleValueFilter(prev => ({ ...prev, [action.id]: e.target.value }));
                                            if (action.roleValue) {
                                              setActions(prev => prev.map(a => a.id === action.id ? { ...a, roleValue: "" } : a));
                                            }
                                          }}
                                          onFocus={() => {
                                            if (action.roleValue) {
                                              setRoleValueFilter(prev => ({ ...prev, [action.id]: action.roleValue || "" }));
                                              setActions(prev => prev.map(a => a.id === action.id ? { ...a, roleValue: "" } : a));
                                            }
                                          }}
                                          disabled={!action.roleType}
                                          className="mt-1"
                                          data-testid={`input-post-policy-role-value-${action.id}`}
                                        />
                                        {action.roleType && !action.roleValue && getFilteredSuggestions(action.id, action.roleType).length > 0 && (
                                          <div className="absolute z-50 w-full mt-1 bg-popover border rounded-md shadow-lg max-h-40 overflow-auto">
                                            {getFilteredSuggestions(action.id, action.roleType).map((suggestion, i) => (
                                              <div
                                                key={i}
                                                className="px-3 py-2 text-sm cursor-pointer hover-elevate"
                                                onClick={() => {
                                                  setActions(prev => prev.map(a => a.id === action.id ? { ...a, roleValue: suggestion } : a));
                                                  setRoleValueFilter(prev => ({ ...prev, [action.id]: "" }));
                                                }}
                                                data-testid={`post-policy-suggestion-${action.id}-${i}`}
                                              >
                                                {suggestion}
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                )}

                {(selectedType !== "routing" || (approvalStrategy === "custom" && routingType !== "line_split")) && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">
                      {selectedType === "routing" ? "THEN (Approval levels)" : selectedType === "matching" ? "THEN (Matching Configuration)" : "THEN (Actions)"}
                    </Label>
                    {selectedType !== "matching" && selectedType !== "coding_allocation" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={selectedType === "routing" ? addApprovalLevel : addAction}
                        data-testid="button-add-action"
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        {selectedType === "routing" ? "Add Level" : "Add Action"}
                      </Button>
                    )}
                  </div>
                  
                  {/* Scope Badge for Coding & Allocation rules - only show when at least one condition has a field selected */}
                  {selectedType === "coding_allocation" && (() => {
                    // Check if any condition has a field selected
                    const hasFieldSelected = (group: ConditionGroup): boolean => {
                      if (group.conditions.some(c => c.field && c.field.length > 0)) return true;
                      return group.groups.some(g => hasFieldSelected(g));
                    };
                    if (!hasFieldSelected(conditionGroups)) return null;
                    
                    const scope = detectScope(conditionGroups);
                    return scope === "line_level" ? (
                      <div className="flex items-center gap-2 p-3 rounded-md bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800" data-testid="banner-scope-line-level">
                        <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-blue-700 dark:text-blue-300" data-testid="text-scope-line-level">
                            Applying to <strong>matching lines only</strong>
                          </p>
                          <p className="text-xs text-blue-600 dark:text-blue-400 mt-0.5">
                            Actions will only apply to individual lines that meet the criteria. Non-matching lines will be ignored.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 p-3 rounded-md bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800" data-testid="banner-scope-header-level">
                        <AlertTriangle className="h-4 w-4 text-orange-600 dark:text-orange-400 shrink-0" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-orange-700 dark:text-orange-300" data-testid="text-scope-header-level">
                            Applying to <strong>all document lines</strong>
                          </p>
                          <p className="text-xs text-orange-600 dark:text-orange-400 mt-0.5">
                            This rule matches the Document Header, so the action will overwrite the coding for EVERY line on the document.
                          </p>
                        </div>
                      </div>
                    );
                  })()}
                  
                  <div className="space-y-3">
                    {selectedType === "routing" ? (
                      /* Multi-approver level cards */
                      approvalLevelConfigs.map((level, levelIndex) => (
                        <div key={level.id} className="rounded-lg border" data-testid={`approval-level-${level.id}`}>
                          {/* Level header */}
                          <div className="flex items-center justify-between px-3 py-2 bg-muted/20 border-b">
                            <Badge variant="secondary" className="text-xs font-medium">Level {levelIndex + 1}</Badge>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              disabled={approvalLevelConfigs.length === 1}
                              onClick={() => removeApprovalLevel(level.id)}
                              data-testid={`button-remove-level-${level.id}`}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>

                          <div className="p-4 space-y-4">
                            {level.approvers.map((approver) => {
                              const suggestions =
                                approver.approverType === "user_role" ? userRoleSuggestions
                                : approver.approverType === "hierarchy_relative" ? hierarchyRelativeSuggestions
                                : approver.approverType === "specific_user" ? specificUserSuggestions
                                : approver.approverType === "user_group" ? userGroupSuggestions
                                : [];
                              const currentFilter = approvalLevelFilters[approver.id] ?? "";
                              const filteredSugs = currentFilter
                                ? suggestions.filter(s => s.toLowerCase().includes(currentFilter.toLowerCase()))
                                : suggestions;
                              const showDropdown = !!approver.approverType && !approver.approverValue && filteredSugs.length > 0;

                              return (
                                <div key={approver.id} className="space-y-2" data-testid={`approver-row-${approver.id}`}>
                                  <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                      <Label className="text-xs text-muted-foreground">Approver Type</Label>
                                      <Select
                                        value={approver.approverType}
                                        onValueChange={(v) => {
                                          updateApprovalLevelApprover(level.id, approver.id, "approverType", v);
                                          updateApprovalLevelApprover(level.id, approver.id, "approverValue", "");
                                          setApprovalLevelFilters(prev => ({ ...prev, [approver.id]: "" }));
                                        }}
                                      >
                                        <SelectTrigger data-testid={`select-approver-type-${approver.id}`}>
                                          <SelectValue placeholder="Select type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {roleTypeOptions.map(opt => (
                                            <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    <div className="space-y-1">
                                      <Label className="text-xs text-muted-foreground">
                                        {approver.approverType === "specific_user" ? "Select User"
                                          : approver.approverType === "user_group" ? "Select Group"
                                          : approver.approverType === "user_role" ? "Select Role"
                                          : approver.approverType === "hierarchy_relative" ? "Select Relationship"
                                          : "Select Approver"}
                                      </Label>
                                      <div className="relative">
                                        <Input
                                          placeholder={
                                            approver.approverType === "specific_user" ? "Search user..."
                                            : approver.approverType === "user_group" ? "Search group..."
                                            : approver.approverType === "user_role" ? "Search role..."
                                            : approver.approverType === "hierarchy_relative" ? "Search relationship..."
                                            : "Select type first"
                                          }
                                          disabled={!approver.approverType}
                                          value={approver.approverValue || currentFilter}
                                          onChange={(e) => {
                                            setApprovalLevelFilters(prev => ({ ...prev, [approver.id]: e.target.value }));
                                            if (approver.approverValue) updateApprovalLevelApprover(level.id, approver.id, "approverValue", "");
                                          }}
                                          onFocus={() => {
                                            if (approver.approverValue) {
                                              setApprovalLevelFilters(prev => ({ ...prev, [approver.id]: approver.approverValue }));
                                              updateApprovalLevelApprover(level.id, approver.id, "approverValue", "");
                                            }
                                          }}
                                          data-testid={`input-approver-value-${approver.id}`}
                                        />
                                        {showDropdown && (
                                          <div className="absolute z-50 w-full mt-1 bg-popover border rounded-md shadow-lg max-h-36 overflow-auto">
                                            {filteredSugs.map((s, i) => (
                                              <div
                                                key={i}
                                                className="px-3 py-1.5 text-xs cursor-pointer hover-elevate"
                                                onClick={() => {
                                                  updateApprovalLevelApprover(level.id, approver.id, "approverValue", s);
                                                  setApprovalLevelFilters(prev => ({ ...prev, [approver.id]: "" }));
                                                }}
                                                data-testid={`level-suggestion-${approver.id}-${i}`}
                                              >
                                                {s}
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <label className="flex items-center gap-1.5 cursor-pointer select-none">
                                      <Checkbox
                                        checked={approver.required}
                                        onCheckedChange={(checked) => updateApprovalLevelApprover(level.id, approver.id, "required", !!checked)}
                                        id={`req-${approver.id}`}
                                        data-testid={`checkbox-required-${approver.id}`}
                                      />
                                      <span className="text-xs text-muted-foreground">Required</span>
                                    </label>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-6 w-6"
                                      disabled={level.approvers.length === 1}
                                      onClick={() => removeApprovalLevelApprover(level.id, approver.id)}
                                      data-testid={`button-remove-approver-${approver.id}`}
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </Button>
                                  </div>
                                </div>
                              );
                            })}

                            {/* Add approver */}
                            <button
                              type="button"
                              onClick={() => addApprovalLevelApprover(level.id)}
                              className="flex items-center gap-1.5 text-sm text-primary hover:underline"
                              data-testid={`button-add-approver-${level.id}`}
                            >
                              <Plus className="h-4 w-4" />
                              Add approver
                            </button>

                            {/* Min approvals */}
                            <div className="space-y-1.5 pt-3 border-t">
                              <Label className="text-sm text-muted-foreground">Minimum approvals required</Label>
                              <input
                                type="number"
                                min={1}
                                max={level.approvers.length}
                                value={level.minApprovals}
                                onChange={(e) => updateApprovalLevelMinApprovals(level.id, parseInt(e.target.value) || 1)}
                                className="w-full h-9 px-3 text-sm rounded-md border border-border bg-background focus:outline-none focus:ring-1 focus:ring-ring"
                                data-testid={`input-min-approvals-${level.id}`}
                              />
                              <p className="text-xs text-muted-foreground">
                                {level.approvers.length > 1 ? (
                                  <>
                                    This Level completes once at least this many approvers (out of {level.approvers.length}) have approved
                                    {level.approvers.filter(a => a.required).length > 0 && (
                                      <>, including all {level.approvers.filter(a => a.required).length} required approver{level.approvers.filter(a => a.required).length > 1 ? "s" : ""}</>
                                    )}.
                                  </>
                                ) : (
                                  <>This Level completes once at least this many of the {level.approvers.length} approver{level.approvers.length > 1 ? "s have" : " has"} approved.</>
                                )}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : selectedType === "exception" ? (
                      <div className="space-y-4">
                        {actions.map((action, index) => {
                          const selectedAction = actionOptions.exception.find(a => a.value === action.type);
                          return (
                            <div key={action.id} className="space-y-2 p-3 border rounded-lg bg-muted/30">
                              <div className="flex items-center gap-2">
                                {index > 0 && (
                                  <Badge variant="secondary" className="shrink-0">AND</Badge>
                                )}
                                <Select 
                                  value={action.type} 
                                  onValueChange={(v) => updateAction(action.id, "type", v)}
                                >
                                  <SelectTrigger className="w-[220px]" data-testid={`select-action-${action.id}`}>
                                    <SelectValue placeholder="Select action" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Resolution Assignment</div>
                                    {actionOptions.exception.filter(o => o.category === "assignment").map(opt => (
                                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                    ))}
                                    <Separator className="my-1" />
                                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Automated Resolution</div>
                                    {actionOptions.exception.filter(o => o.category === "resolution").map(opt => (
                                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                    ))}
                                    <Separator className="my-1" />
                                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Status Flags</div>
                                    {actionOptions.exception.filter(o => o.category === "status").map(opt => (
                                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                
                                {selectedAction?.requiresInput === "role" && selectedAction?.value !== "flag_fraud" && (
                                  <Select value={action.value} onValueChange={(v) => updateAction(action.id, "value", v)}>
                                    <SelectTrigger className="w-[180px]" data-testid={`select-action-role-${action.id}`}>
                                      <SelectValue placeholder="Select role" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {roleOptions.map(opt => (
                                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                )}
                                
                                {selectedAction?.requiresInput === "user" && (
                                  <Select value={action.value} onValueChange={(v) => updateAction(action.id, "value", v)}>
                                    <SelectTrigger className="w-[180px]" data-testid={`select-action-user-${action.id}`}>
                                      <SelectValue placeholder="Select user" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {userOptions.map(opt => (
                                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                )}
                                
                                {selectedAction?.requiresInput === "dynamic" && (
                                  <Select value={action.value} onValueChange={(v) => updateAction(action.id, "value", v)}>
                                    <SelectTrigger className="w-[180px]" data-testid={`select-action-dynamic-${action.id}`}>
                                      <SelectValue placeholder="Select source" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {dynamicOwnerOptions.map(opt => (
                                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                )}
                                
                                {selectedAction?.requiresInput === "hold" && (
                                  <Select value={action.value} onValueChange={(v) => updateAction(action.id, "value", v)}>
                                    <SelectTrigger className="w-[180px]" data-testid={`select-action-hold-${action.id}`}>
                                      <SelectValue placeholder="Select hold type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {holdTypeOptions.map(opt => (
                                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                )}
                                
                                {selectedAction?.requiresInput === "text" && (
                                  <Input
                                    placeholder="Rejection reason"
                                    value={action.value}
                                    onChange={(e) => updateAction(action.id, "value", e.target.value)}
                                    className="flex-1"
                                    data-testid={`input-action-text-${action.id}`}
                                  />
                                )}
                                
                                {/* rejection_reason UI moved to below the action row for consistency with audit_comment */}
                                
                                {selectedAction?.requiresInput === "document_owner" && (
                                  <Select value={action.value || "po_requester"} onValueChange={(v) => updateAction(action.id, "value", v)}>
                                    <SelectTrigger className="w-[200px]" data-testid={`select-action-document-owner-${action.id}`}>
                                      <SelectValue placeholder="Select target role" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Target Role</div>
                                      {documentOwnerTargetRoles.map(opt => (
                                        <SelectItem key={opt.value} value={opt.value}>
                                          <div className="flex flex-col">
                                            <span>{opt.label}</span>
                                          </div>
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                )}
                                
                                {actions.length > 1 && (
                                  <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    onClick={() => removeAction(action.id)}
                                    data-testid={`button-remove-action-${action.id}`}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                )}
                              </div>
                              
                              {selectedAction?.warning && (
                                <div className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 p-2 rounded">
                                  <AlertTriangle className="h-3.5 w-3.5" />
                                  <span>Warning: This bypasses all validation checks</span>
                                </div>
                              )}
                              
                              {/* Place on Hold - status impact alert */}
                              {selectedAction?.value === "place_on_hold" && (
                                <div className="flex items-center gap-2 p-2 rounded bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800">
                                  <Hand className="h-4 w-4 text-orange-600 dark:text-orange-400 flex-shrink-0" />
                                  <p className="text-xs text-orange-700 dark:text-orange-300">
                                    <span className="font-semibold">Status Impact:</span> Document will be moved to <span className="font-semibold">'On Hold'</span>. No further processing or payment will occur.
                                  </p>
                                </div>
                              )}
                              
                              {/* Flag for Review - role selector + sub-status logic */}
                              {selectedAction?.value === "flag_fraud" && (
                                <div className="space-y-4 mt-2 pl-3 border-l-2 border-blue-300 dark:border-blue-700">
                                  {/* Input A: Assign Review To */}
                                  <div className="space-y-2">
                                    <Label className="text-sm font-medium">
                                      Assign Review To <span className="text-red-500">*</span>
                                    </Label>
                                    <Select value={action.value || "ap_manager"} onValueChange={(v) => updateAction(action.id, "value", v)}>
                                      <SelectTrigger className="w-[200px]" data-testid={`select-fraud-review-role-${action.id}`}>
                                        <SelectValue placeholder="Select role" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="ap_manager">AP Manager</SelectItem>
                                        <SelectItem value="admin">Admin</SelectItem>
                                        <SelectItem value="approver">Approver</SelectItem>
                                        <SelectItem value="ap_specialist">AP Specialist</SelectItem>
                                        <SelectItem value="controller">Controller</SelectItem>
                                        <SelectItem value="buyer">Buyer</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  
                                  {/* Input B: Exception Reason / Sub-Status */}
                                  <div className="space-y-3">
                                    <Label className="text-sm font-medium">Exception Reason / Sub-Status</Label>
                                    
                                    {/* Check if multiple non-Context-Fields conditions exist */}
                                    {(() => {
                                      const allConditions = getAllConditionsFromGroup(conditionGroups);
                                      // Context fields don't count toward complex logic - they're just filters
                                      const contextFieldValues = ["total_amount", "supplier_name", "supplier_category", "cost_center", "gl_account"];
                                      const nonContextConditions = allConditions.filter(c => !contextFieldValues.includes(c.field));
                                      const hasMultipleGroups = conditionGroups.groups.length > 0;
                                      // Only complex if multiple non-context conditions OR nested groups
                                      const hasComplexLogic = nonContextConditions.length > 1 || hasMultipleGroups;
                                      const subStatusMode = action.subStatusMode || (hasComplexLogic ? "custom" : "auto");
                                      
                                      return (
                                        <div className="space-y-3">
                                          {/* Radio Option 1: Auto-Detect */}
                                          <div 
                                            className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                                              subStatusMode === "auto" 
                                                ? "border-blue-300 dark:border-blue-700 bg-blue-50/50 dark:bg-blue-950/20" 
                                                : hasComplexLogic 
                                                  ? "border-gray-200 dark:border-gray-700 opacity-50 cursor-not-allowed" 
                                                  : "border-gray-200 dark:border-gray-700 hover:border-blue-200 dark:hover:border-blue-800"
                                            }`}
                                            onClick={() => !hasComplexLogic && updateAction(action.id, "subStatusMode", "auto")}
                                          >
                                            <input 
                                              type="radio" 
                                              checked={subStatusMode === "auto"}
                                              disabled={hasComplexLogic}
                                              onChange={() => updateAction(action.id, "subStatusMode", "auto")}
                                              className="mt-0.5"
                                              data-testid={`radio-substatus-auto-${action.id}`}
                                            />
                                            <div className="flex-1">
                                              <p className={`text-sm font-medium ${hasComplexLogic ? "text-muted-foreground" : ""}`}>
                                                Auto-Detect (System Default)
                                              </p>
                                              <p className="text-xs text-muted-foreground mt-0.5">
                                                System sets status based on the trigger (e.g., 'Price Variance' or 'Missing GR').
                                              </p>
                                            </div>
                                          </div>
                                          
                                          {/* Radio Option 2: Custom Override */}
                                          <div 
                                            className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                                              subStatusMode === "custom" 
                                                ? "border-blue-300 dark:border-blue-700 bg-blue-50/50 dark:bg-blue-950/20" 
                                                : "border-gray-200 dark:border-gray-700 hover:border-blue-200 dark:hover:border-blue-800"
                                            }`}
                                            onClick={() => updateAction(action.id, "subStatusMode", "custom")}
                                          >
                                            <input 
                                              type="radio" 
                                              checked={subStatusMode === "custom"}
                                              onChange={() => updateAction(action.id, "subStatusMode", "custom")}
                                              className="mt-0.5"
                                              data-testid={`radio-substatus-custom-${action.id}`}
                                            />
                                            <div className="flex-1 space-y-2">
                                              <div className="flex items-center gap-2">
                                                <p className="text-sm font-medium">Custom Override</p>
                                                <TooltipProvider>
                                                  <Tooltip>
                                                    <TooltipTrigger asChild>
                                                      <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                                                    </TooltipTrigger>
                                                    <TooltipContent side="right" className="max-w-[280px]">
                                                      <p className="text-xs">Overrides the default error status. Useful for grouping multiple errors into a single 'Investigation' workflow.</p>
                                                    </TooltipContent>
                                                  </Tooltip>
                                                </TooltipProvider>
                                              </div>
                                              <p className="text-xs text-muted-foreground">
                                                Force a specific status. Use this when combining multiple conditions (e.g., 'Supplier Meltdown').
                                              </p>
                                              
                                              {/* Custom Status Dropdown - only show when custom is selected */}
                                              {subStatusMode === "custom" && (
                                                <div className="flex flex-wrap gap-2 mt-2">
                                                  <Select 
                                                    value={action.customSubStatus || "vendor_investigation"} 
                                                    onValueChange={(v) => updateAction(action.id, "customSubStatus", v)}
                                                  >
                                                    <SelectTrigger className="w-[220px]" data-testid={`select-custom-substatus-${action.id}`}>
                                                      <SelectValue placeholder="Select status..." />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                      <SelectItem value="price_variance">Price Variance</SelectItem>
                                                      <SelectItem value="quantity_variance">Quantity Variance</SelectItem>
                                                      <SelectItem value="tax_variance">Tax Variance</SelectItem>
                                                      <SelectItem value="missing_po_reference">Missing Header PO Reference</SelectItem>
                                                      <SelectItem value="missing_cost_objects">Missing Cost Objects</SelectItem>
                                                      <SelectItem value="missing_gr">Missing GR</SelectItem>
                                                      <SelectItem value="vendor_investigation">Supplier Investigation</SelectItem>
                                                      <SelectItem value="complex_exception">Complex Exception</SelectItem>
                                                      <SelectItem value="suspected_fraud">Suspected Fraud</SelectItem>
                                                    </SelectContent>
                                                  </Select>
                                                  {(() => {
                                                    const uniqueFields = [...new Map(allConditions.filter(c => c.field).map(c => [c.field, c])).values()];
                                                    if (uniqueFields.length === 0) return null;
                                                    return (
                                                      <Select
                                                        value={action.customSubStatusField || ""}
                                                        onValueChange={(v) => updateAction(action.id, "customSubStatusField", v)}
                                                      >
                                                        <SelectTrigger className="w-[220px]" data-testid={`select-custom-substatus-field-${action.id}`}>
                                                          <SelectValue placeholder="Raised against field..." />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                          {uniqueFields.map(c => (
                                                            <SelectItem key={c.field} value={c.field}>
                                                              {getConditionFieldLabel(c.field)}
                                                            </SelectItem>
                                                          ))}
                                                        </SelectContent>
                                                      </Select>
                                                    );
                                                  })()}
                                                </div>
                                              )}
                                            </div>
                                          </div>
                                        </div>
                                      );
                                    })()}
                                  </div>
                                  
                                  {/* Status Impact Alert */}
                                  <div className="flex items-center gap-2 p-2.5 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
                                    <Eye className="h-4 w-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                                    <p className="text-xs text-blue-700 dark:text-blue-300">
                                      <span className="font-semibold">Status Impact:</span> Document will be moved to <span className="font-semibold">"Needs Review"</span>. It will be routed to the Resolution Center.
                                    </p>
                                  </div>
                                </div>
                              )}
                              
                              {selectedAction?.requiresInput === "audit_comment" && (
                                <div className="space-y-2 mt-2">
                                  <div className="flex items-center gap-2">
                                    <FileText className="h-4 w-4 text-muted-foreground" />
                                    <span className="text-sm font-medium">Reason Code / Audit Comment</span>
                                    <Badge variant="outline" className="text-xs text-destructive border-destructive">Required</Badge>
                                  </div>
                                  <Input
                                    placeholder="e.g., Small variance under $10 is immaterial."
                                    value={action.auditComment || ""}
                                    onChange={(e) => updateAction(action.id, "auditComment", e.target.value)}
                                    className={`${!action.auditComment ? 'border-destructive' : ''}`}
                                    data-testid={`input-audit-comment-${action.id}`}
                                  />
                                  <p className="text-xs text-muted-foreground">
                                    This comment will be logged in the audit trail explaining why the variance was accepted.
                                  </p>
                                </div>
                              )}
                              
                              {selectedAction?.requiresInput === "rejection_reason" && (
                                <div className="space-y-2 mt-2">
                                  <div className="flex items-center gap-2">
                                    <FileText className="h-4 w-4 text-muted-foreground" />
                                    <span className="text-sm font-medium">Supplier Rejection Reason</span>
                                    <Badge variant="outline" className="text-xs text-destructive border-destructive">Required</Badge>
                                  </div>
                                  <Textarea
                                    placeholder="e.g., Document rejected due to price variance > 10% vs PO."
                                    value={action.value || ""}
                                    onChange={(e) => updateAction(action.id, "value", e.target.value)}
                                    className={`min-h-[80px] resize-none ${!action.value ? 'border-destructive' : ''}`}
                                    data-testid={`textarea-rejection-reason-${action.id}`}
                                  />
                                  <p className="text-xs text-muted-foreground">
                                    This message will be auto-emailed to the supplier explaining why the document was rejected.
                                  </p>
                                </div>
                              )}
                              
                              {selectedAction?.requiresInput === "credit_request" && (
                                <div className="space-y-4 mt-3 p-4 bg-muted/30 rounded-lg border">
                                  <div className="flex items-center gap-2">
                                    <Mail className="h-4 w-4 text-primary" />
                                    <span className="text-sm font-medium">Credit Note Request Details</span>
                                  </div>
                                  
                                  <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                      <Label className="text-xs text-muted-foreground">Credit Reason</Label>
                                      <Select 
                                        value={action.creditReason || ""} 
                                        onValueChange={(v) => updateAction(action.id, "creditReason", v)}
                                      >
                                        <SelectTrigger data-testid={`select-credit-reason-${action.id}`}>
                                          <SelectValue placeholder="Select reason..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {creditReasonOptions.map(opt => (
                                            <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    
                                    <div className="space-y-1.5">
                                      <Label className="text-xs text-muted-foreground">Amount Type</Label>
                                      <Select 
                                        value={action.creditAmountType || "variance_amount"} 
                                        onValueChange={(v) => updateAction(action.id, "creditAmountType", v)}
                                      >
                                        <SelectTrigger data-testid={`select-credit-amount-type-${action.id}`}>
                                          <SelectValue placeholder="Select amount type..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {creditAmountTypeOptions.map(opt => (
                                            <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </div>
                                  </div>
                                  
                                  {action.creditAmountType === "specific_amount" && (
                                    <div className="space-y-1.5">
                                      <Label className="text-xs text-muted-foreground">Specific Amount</Label>
                                      <div className="flex items-center gap-2">
                                        <span className="text-sm text-muted-foreground">$</span>
                                        <Input
                                          type="number"
                                          placeholder="0.00"
                                          value={action.creditSpecificAmount || ""}
                                          onChange={(e) => updateAction(action.id, "creditSpecificAmount", e.target.value)}
                                          className="w-32"
                                          data-testid={`input-credit-amount-${action.id}`}
                                        />
                                      </div>
                                    </div>
                                  )}
                                  
                                  <div className="space-y-1.5">
                                    <Label className="text-xs text-muted-foreground">Response Deadline</Label>
                                    <Select 
                                      value={action.creditDeadline || "5"} 
                                      onValueChange={(v) => updateAction(action.id, "creditDeadline", v)}
                                    >
                                      <SelectTrigger className="w-[200px]" data-testid={`select-credit-deadline-${action.id}`}>
                                        <SelectValue placeholder="Select deadline..." />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {responseDeadlineOptions.map(opt => (
                                          <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  
                                  <div className="space-y-1.5">
                                    <Label className="text-xs text-muted-foreground">Message to Supplier (Optional)</Label>
                                    <Textarea
                                      placeholder="Enter additional details for the credit request email..."
                                      value={action.creditMessage || ""}
                                      onChange={(e) => updateAction(action.id, "creditMessage", e.target.value)}
                                      className="min-h-[80px] resize-none"
                                      data-testid={`textarea-credit-message-${action.id}`}
                                    />
                                  </div>
                                  
                                  <div className="flex items-start gap-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded text-xs text-blue-700 dark:text-blue-300">
                                    <Mail className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                                    <span>An automated email will be sent to the supplier requesting a credit note. The supplier's response will be tracked in the document timeline.</span>
                                  </div>
                                </div>
                              )}
                              
                              {selectedAction?.requiresInput === "approval_note" && (
                                <div className="space-y-2 mt-2">
                                  <div className="flex items-center gap-2">
                                    <FileText className="h-4 w-4 text-muted-foreground" />
                                    <span className="text-sm font-medium">Approval Note / Audit Comment</span>
                                    <Badge variant="outline" className="text-xs">Optional</Badge>
                                  </div>
                                  <Input
                                    placeholder="e.g., Auto-approved based on contract terms."
                                    value={action.approvalNote || ""}
                                    onChange={(e) => updateAction(action.id, "approvalNote", e.target.value)}
                                    data-testid={`input-approval-note-${action.id}`}
                                  />
                                  <p className="text-xs text-muted-foreground">
                                    This note will be written to the Document History for audit purposes.
                                  </p>
                                </div>
                              )}
                            </div>
                          );
                        })}
                        
                        <Separator />
                        
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm font-medium">Auto-Reassign after Timeout</span>
                            </div>
                            <Switch checked={slaEnabled} onCheckedChange={setSlaEnabled} data-testid="switch-sla-enabled" />
                          </div>
                          
                          {slaEnabled && (
                            <div className="flex items-center gap-3 pl-6 flex-wrap">
                              <span className="text-sm text-muted-foreground">If not resolved in</span>
                              <Input
                                type="number"
                                value={slaDays}
                                onChange={(e) => setSlaDays(e.target.value)}
                                className="w-16 h-8"
                                min="1"
                                max="30"
                                data-testid="input-sla-days"
                              />
                              <span className="text-sm text-muted-foreground">days,</span>
                              <Select value={slaAction} onValueChange={(v) => setSlaAction(v as "escalate" | "reassign")}>
                                <SelectTrigger className="w-[130px] h-8" data-testid="select-sla-action">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="escalate">Escalate to</SelectItem>
                                  <SelectItem value="reassign">Reassign to</SelectItem>
                                </SelectContent>
                              </Select>
                              <Select value={slaEscalationRole} onValueChange={setSlaEscalationRole}>
                                <SelectTrigger className="w-[150px] h-8" data-testid="select-sla-role">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {roleOptions.map(opt => (
                                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : selectedType === "validation" ? (
                      <div className="space-y-4" data-testid="validation-action-panel">
                        {actions.map((action, index) => {
                          const selectedAction = actionOptions.validation.find(a => a.value === action.type);
                          return (
                            <div key={action.id} className="space-y-3 p-3 border rounded-lg bg-muted/30">
                              <div className="flex items-center gap-2 flex-wrap">
                                {index > 0 && (
                                  <Badge variant="secondary" className="shrink-0">AND</Badge>
                                )}
                                <Select 
                                  value={action.type} 
                                  onValueChange={(v) => {
                                    setActions(prev => prev.map(a => {
                                      if (a.id !== action.id) return a;
                                      const updated: Action = { ...a, type: v };
                                      if (v === "route_internal_review" && !a.roleType) {
                                        updated.roleType = "ap_specialist";
                                      }
                                      return updated;
                                    }));
                                  }}
                                >
                                  <SelectTrigger className="w-[300px]" data-testid={`select-action-${action.id}`}>
                                    <SelectValue placeholder="Select enforcement action" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {getAvailableValidationActions(actions.map(a => a.type), action.type).map(opt => (
                                      <SelectItem 
                                        key={opt.value}
                                        value={opt.value}
                                        disabled={opt.disabled}
                                        className={cn(
                                          opt.disabled ? "opacity-50 cursor-not-allowed" : "",
                                          opt.category === "critical" ? "text-red-600 dark:text-red-400 font-medium" : 
                                          opt.category === "soft" ? "text-amber-600 dark:text-amber-400" : 
                                          opt.category === "notification" ? "text-blue-600 dark:text-blue-400" :
                                          opt.category === "automation" ? "text-green-600 dark:text-green-400" : ""
                                        )}
                                      >
                                        <div className="flex flex-col gap-0.5">
                                          <span className="flex items-center gap-2">
                                            {opt.category === "critical" && <XCircle className="h-3.5 w-3.5" />}
                                            {opt.category === "soft" && <AlertTriangle className="h-3.5 w-3.5" />}
                                            {opt.category === "notification" && <Bell className="h-3.5 w-3.5" />}
                                            {opt.category === "automation" && <Wand2 className="h-3.5 w-3.5" />}
                                            {opt.label}
                                            {opt.disabled && <Lock className="h-3 w-3 ml-auto text-muted-foreground" />}
                                          </span>
                                          {opt.disabled && opt.disabledReason && (
                                            <span className="text-[10px] text-muted-foreground italic pl-5">
                                              {opt.disabledReason}
                                            </span>
                                          )}
                                        </div>
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                
                                {actions.length > 1 && (
                                  <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    onClick={() => removeAction(action.id)}
                                    data-testid={`button-remove-action-${action.id}`}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                )}
                              </div>
                              
                              {/* Block Invoice Processing - sub-reason dropdown */}
                              {selectedAction?.value === "block_processing" && (
                                <div className="space-y-3 pl-2 border-l-2 border-orange-300 dark:border-orange-700">
                                  <div className="space-y-2">
                                    <Label className="text-sm font-medium text-orange-700 dark:text-orange-400">
                                      Block Reason / Sub-Status <span className="text-red-500">*</span>
                                    </Label>
                                    <Select 
                                      value={action.blockReason || ""} 
                                      onValueChange={(v) => updateAction(action.id, "blockReason", v)}
                                    >
                                      <SelectTrigger className="w-[250px]" data-testid={`select-block-reason-${action.id}`}>
                                        <SelectValue placeholder="Select block reason" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {blockReasonOptions.map(opt => (
                                          <SelectItem key={opt.value} value={opt.value}>
                                            {opt.label}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                    {!action.blockReason && (
                                      <p className="text-xs text-red-600 dark:text-red-400" data-testid={`error-block-reason-${action.id}`}>
                                        Select a block reason.
                                      </p>
                                    )}
                                  </div>
                                  <div className="space-y-2">
                                    <Label className="text-sm font-medium">
                                      Assign To <span className="text-red-500">*</span>
                                    </Label>
                                    {renderAssignmentPicker(action, "block")}
                                  </div>
                                  <div className="flex items-start gap-2 p-3 rounded-lg bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800">
                                    <Hand className="h-4 w-4 text-orange-600 dark:text-orange-400 mt-0.5 shrink-0" />
                                    <div>
                                      <p className="text-sm font-medium text-orange-800 dark:text-orange-300">Status Impact</p>
                                      <p className="text-xs text-orange-700 dark:text-orange-400 mt-0.5">
                                        Document will be moved to <span className="font-semibold">"On Hold"</span>. No further processing or payment will occur.
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              )}
                              
                              {/* Dynamic Rejection Message for "Reject & Return to Supplier" */}
                              {selectedAction?.value === "reject_return_vendor" && (
                                <div className="space-y-2 pl-2 border-l-2 border-red-300 dark:border-red-700">
                                  <div className="space-y-1">
                                    <Label className="text-sm font-medium">Email Subject</Label>
                                    <Input
                                      readOnly
                                      value={"Document {Document_Number} returned for correction"}
                                      className="bg-muted/50 text-muted-foreground"
                                      data-testid={`input-email-subject-${action.id}`}
                                    />
                                    <p className="text-xs text-muted-foreground">
                                      Subject is fixed for this action. Variables are resolved when the email is generated.
                                    </p>
                                  </div>
                                  <Label className="text-sm font-medium text-red-700 dark:text-red-400">
                                    Supplier Rejection Message <span className="text-red-500">*</span>
                                  </Label>
                                  <textarea
                                    ref={(el) => { rejectionTextareaRefs.current[action.id] = el; }}
                                    placeholder="Your document {Document_Number} was rejected because it failed our validation checks: {Rule_Description}."
                                    value={action.value || "Your document {Document_Number} was rejected because it failed our validation checks: {Rule_Description}."}
                                    onChange={(e) => updateAction(action.id, "value", e.target.value)}
                                    className="w-full min-h-[80px] px-3 py-2 text-sm border rounded-md bg-background resize-y focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                                    data-testid={`textarea-rejection-message-${action.id}`}
                                  />
                                  <div className="flex items-start gap-2 p-2 rounded bg-muted/50">
                                    <Info className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="text-xs text-muted-foreground font-medium">Click to insert:</span>
                                      {rejectionMessageTags.map((tagItem) => (
                                        <button
                                          key={tagItem.tag}
                                          type="button"
                                          onClick={() => handleInsertTag(action.id, tagItem.tag)}
                                          title="Click to insert variable"
                                          className="px-1.5 py-0.5 rounded bg-muted text-xs font-mono cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                                          data-testid={`button-insert-tag-${tagItem.tag.replace(/[{}]/g, '')}`}
                                        >
                                          {tagItem.tag}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                  <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800" data-testid={`warning-supplier-contact-${action.id}`}>
                                    <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                                    <div>
                                      <p className="text-sm font-medium text-amber-800 dark:text-amber-300">Supplier Contact Required</p>
                                      <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
                                        This action sends the rejection email to all active supplier contacts with contact type <span className="font-semibold">"AR Clerk"</span>. If no active AR Clerk contact exists for the supplier, the email cannot be sent and fallback handling will be applied.
                                      </p>
                                    </div>
                                  </div>
                                  <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800">
                                    <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400 mt-0.5 shrink-0" />
                                    <div>
                                      <p className="text-sm font-medium text-red-800 dark:text-red-300">Status Impact</p>
                                      <p className="text-xs text-red-700 dark:text-red-400 mt-0.5">
                                        Document will be moved to <span className="font-semibold">"Rejected"</span> &gt; <span className="font-semibold">"Returned to Supplier"</span>. An automated email will be sent to the Supplier.
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              )}
                              {/* Add Warning Note - text input */}
                              {selectedAction?.value === "add_warning_note" && (
                                <div className="space-y-2 pl-2 border-l-2 border-amber-300 dark:border-amber-700">
                                  <Label className="text-sm font-medium text-amber-700 dark:text-amber-400">
                                    Warning Note Message <span className="text-red-500">*</span>
                                  </Label>
                                  <textarea
                                    placeholder="Enter the warning note that will be visible to processors..."
                                    value={action.value || ""}
                                    onChange={(e) => updateAction(action.id, "value", e.target.value)}
                                    className="w-full min-h-[60px] px-3 py-2 text-sm border rounded-md bg-background resize-y focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                                    data-testid={`textarea-warning-note-${action.id}`}
                                  />
                                  <div className="flex items-center gap-2 p-2 rounded bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                                    <Info className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                                    <p className="text-xs text-amber-700 dark:text-amber-300">
                                      This note will be added to the document header and visible to all processors.
                                    </p>
                                  </div>
                                </div>
                              )}
                              {/* Flag for Review - role selector with user search */}
                              {selectedAction?.value === "flag_for_review" && (
                                <div className="space-y-3 pl-2 border-l-2 border-amber-300 dark:border-amber-700">
                                  <div className="space-y-2">
                                    <Label className="text-sm font-medium">
                                      Assign Review To <span className="text-red-500">*</span>
                                    </Label>
                                    {renderAssignmentPicker(action, "flag-review")}
                                  </div>

                                  {/* Exception Reason / Sub-Status */}
                                  <div className="space-y-3">
                                    <Label className="text-sm font-medium">Exception Reason / Sub-Status</Label>
                                    {(() => {
                                      const allConditions = getAllConditionsFromGroup(conditionGroups);
                                      const hasMultipleGroups = conditionGroups.groups.length > 0;
                                      // Auto-Detect is only available when the rule has exactly one IF condition
                                      const autoDetectAvailable = allConditions.length === 1 && !hasMultipleGroups;
                                      const subStatusMode = autoDetectAvailable ? (action.subStatusMode || "auto") : "custom";

                                      const singleCondition = autoDetectAvailable ? allConditions[0] : undefined;
                                      const derivedKey = singleCondition
                                        ? mapConditionToFlagReviewException(singleCondition.field, singleCondition.operator)
                                        : undefined;
                                      const autoLabel = derivedKey ? getFlagReviewException(derivedKey)?.label : undefined;

                                      return (
                                        <div className="space-y-3">
                                          {/* Radio Option 1: Auto-Detect */}
                                          <div
                                            className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                                              subStatusMode === "auto"
                                                ? "border-blue-300 dark:border-blue-700 bg-blue-50/50 dark:bg-blue-950/20"
                                                : !autoDetectAvailable
                                                  ? "border-gray-200 dark:border-gray-700 opacity-50 cursor-not-allowed"
                                                  : "border-gray-200 dark:border-gray-700 hover:border-blue-200 dark:hover:border-blue-800"
                                            }`}
                                            onClick={() => autoDetectAvailable && updateAction(action.id, "subStatusMode", "auto")}
                                          >
                                            <input
                                              type="radio"
                                              checked={subStatusMode === "auto"}
                                              disabled={!autoDetectAvailable}
                                              onChange={() => updateAction(action.id, "subStatusMode", "auto")}
                                              className="mt-0.5"
                                              data-testid={`radio-dq-substatus-auto-${action.id}`}
                                            />
                                            <div className="flex-1">
                                              <p className={`text-sm font-medium ${!autoDetectAvailable ? "text-muted-foreground" : ""}`}>
                                                Auto-Detect (System Default)
                                              </p>
                                              {autoDetectAvailable ? (
                                                <p className="text-xs text-muted-foreground mt-0.5">
                                                  System assigns the exception reason based on the triggered condition field
                                                  {autoLabel ? <> &rarr; <span className="font-medium text-foreground">"{autoLabel}"</span></> : ""}.
                                                </p>
                                              ) : (
                                                <p className="text-xs text-muted-foreground mt-0.5" data-testid={`text-dq-autodetect-unavailable-${action.id}`}>
                                                  Auto-Detect is available only when the rule has exactly one IF condition. Use Custom Override for rules with multiple conditions.
                                                </p>
                                              )}
                                            </div>
                                          </div>

                                          {/* Radio Option 2: Custom Override */}
                                          <div
                                            className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                                              subStatusMode === "custom"
                                                ? "border-blue-300 dark:border-blue-700 bg-blue-50/50 dark:bg-blue-950/20"
                                                : "border-gray-200 dark:border-gray-700 hover:border-blue-200 dark:hover:border-blue-800"
                                            }`}
                                            onClick={() => updateAction(action.id, "subStatusMode", "custom")}
                                          >
                                            <input
                                              type="radio"
                                              checked={subStatusMode === "custom"}
                                              onChange={() => updateAction(action.id, "subStatusMode", "custom")}
                                              className="mt-0.5"
                                              data-testid={`radio-dq-substatus-custom-${action.id}`}
                                            />
                                            <div className="flex-1 space-y-2">
                                              <div className="flex items-center gap-2">
                                                <p className="text-sm font-medium">Custom Override</p>
                                                <TooltipProvider>
                                                  <Tooltip>
                                                    <TooltipTrigger asChild>
                                                      <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                                                    </TooltipTrigger>
                                                    <TooltipContent side="right" className="max-w-[280px]">
                                                      <p className="text-xs">Force a specific exception reason visible in the Resolution Center. Useful when combining multiple conditions or when the default classification doesn't match your business terminology.</p>
                                                    </TooltipContent>
                                                  </Tooltip>
                                                </TooltipProvider>
                                              </div>
                                              <p className="text-xs text-muted-foreground">
                                                Explicitly set the exception reason shown on the document and in the Resolution Center.
                                              </p>
                                              {subStatusMode === "custom" && (
                                                <>
                                                  <div className="flex flex-wrap gap-2 mt-2">
                                                    <Select
                                                      value={action.customSubStatus || ""}
                                                      onValueChange={(v) => updateAction(action.id, "customSubStatus", v)}
                                                    >
                                                      <SelectTrigger className="w-[240px]" data-testid={`select-dq-custom-substatus-${action.id}`}>
                                                        <SelectValue placeholder="Select exception reason..." />
                                                      </SelectTrigger>
                                                      <SelectContent>
                                                        {flagReviewExceptionCatalog.map((exc) => (
                                                          <SelectItem key={exc.value} value={exc.value}>
                                                            {exc.label}
                                                          </SelectItem>
                                                        ))}
                                                      </SelectContent>
                                                    </Select>
                                                    {(() => {
                                                      const uniqueFields = [...new Map(allConditions.filter(c => c.field).map(c => [c.field, c])).values()];
                                                      if (uniqueFields.length === 0) return null;
                                                      return (
                                                        <Select
                                                          value={action.customSubStatusField || ""}
                                                          onValueChange={(v) => updateAction(action.id, "customSubStatusField", v)}
                                                        >
                                                          <SelectTrigger className="w-[240px]" data-testid={`select-dq-custom-substatus-field-${action.id}`}>
                                                            <SelectValue placeholder="Raised against field..." />
                                                          </SelectTrigger>
                                                          <SelectContent>
                                                            {uniqueFields.map(c => (
                                                              <SelectItem key={c.field} value={c.field}>
                                                                {getConditionFieldLabel(c.field)}
                                                              </SelectItem>
                                                            ))}
                                                          </SelectContent>
                                                        </Select>
                                                      );
                                                    })()}
                                                  </div>
                                                  {action.customSubStatus && getFlagReviewException(action.customSubStatus)?.description && (
                                                    <p className="text-xs text-muted-foreground mt-1" data-testid={`text-dq-exception-description-${action.id}`}>
                                                      {getFlagReviewException(action.customSubStatus)?.description}
                                                    </p>
                                                  )}
                                                  {!action.customSubStatus && (
                                                    <p className="text-xs text-red-600 dark:text-red-400 mt-1" data-testid={`text-dq-exception-required-${action.id}`}>
                                                      Select an exception reason.
                                                    </p>
                                                  )}
                                                </>
                                              )}
                                            </div>
                                          </div>
                                        </div>
                                      );
                                    })()}
                                  </div>

                                  <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
                                    <Eye className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                                    <div>
                                      <p className="text-sm font-medium text-blue-800 dark:text-blue-300">Status Impact</p>
                                      <p className="text-xs text-blue-700 dark:text-blue-400 mt-0.5">
                                        Document will be moved to <span className="font-semibold">"Needs Review"</span>. It will be routed to the Resolution Center.
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              )}
                              {/* Trigger Notification - recipient type selector with user/group search */}
                              {selectedAction?.value === "trigger_notification" && (
                                <div className="space-y-3 pl-2 border-l-2 border-blue-300 dark:border-blue-700">
                                  <div className="space-y-2">
                                    <Label className="text-sm font-medium">
                                      Notify <span className="text-red-500">*</span>
                                    </Label>
                                    {renderAssignmentPicker(action, "notify", "Recipient Type")}
                                  </div>
                                  <div className="flex items-center gap-2 p-2 rounded bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
                                    <Bell className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                    <p className="text-xs text-blue-700 dark:text-blue-300">
                                      Notification will be sent without stopping document processing.
                                    </p>
                                  </div>
                                </div>
                              )}
                              {/* Auto-Correct Value - dynamic field selector */}
                              {selectedAction?.value === "auto_correct_value" && (
                                <div className="space-y-3 pl-2 border-l-2 border-green-300 dark:border-green-700">
                                  <div className="space-y-2">
                                    <Label className="text-sm font-medium text-green-700 dark:text-green-400">
                                      Auto-Correction Configuration
                                    </Label>
                                    <div className="grid grid-cols-2 gap-3">
                                      <div className="space-y-1.5">
                                        <Label className="text-xs text-muted-foreground">Field to Correct</Label>
                                        <Select 
                                          value={action.value?.split(":")[0] || ""} 
                                          onValueChange={(v) => {
                                            updateAction(action.id, "value", `${v}:`);
                                          }}
                                        >
                                          <SelectTrigger className="h-9" data-testid={`select-autocorrect-field-${action.id}`}>
                                            <SelectValue placeholder="Select field" />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="supplier_name">Supplier Name</SelectItem>
                                            <SelectItem value="po_number">PO Number</SelectItem>
                                            <SelectItem value="currency">Currency</SelectItem>
                                            <SelectItem value="tax_code">Tax Code</SelectItem>
                                            <SelectItem value="payment_terms">Payment Terms</SelectItem>
                                            <SelectItem value="invoice_date">Document Date</SelectItem>
                                          </SelectContent>
                                        </Select>
                                      </div>
                                      <div className="space-y-1.5">
                                        <Label className="text-xs text-muted-foreground">Correction Value</Label>
                                        {(() => {
                                          const selectedField = action.value?.split(":")[0] || "";
                                          const currentValue = action.value?.split(":")[1] || "";
                                          const updateCorrectionValue = (newVal: string) => {
                                            updateAction(action.id, "value", `${selectedField}:${newVal}`);
                                          };
                                          
                                          if (selectedField === "currency") {
                                            return (
                                              <Select value={currentValue} onValueChange={updateCorrectionValue}>
                                                <SelectTrigger className="h-9" data-testid={`select-autocorrect-value-${action.id}`}>
                                                  <SelectValue placeholder="Select currency" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                  <SelectItem value="USD">USD</SelectItem>
                                                  <SelectItem value="EUR">EUR</SelectItem>
                                                  <SelectItem value="CAD">CAD</SelectItem>
                                                  <SelectItem value="GBP">GBP</SelectItem>
                                                </SelectContent>
                                              </Select>
                                            );
                                          }
                                          
                                          if (selectedField === "payment_terms") {
                                            return (
                                              <Select value={currentValue} onValueChange={updateCorrectionValue}>
                                                <SelectTrigger className="h-9" data-testid={`select-autocorrect-value-${action.id}`}>
                                                  <SelectValue placeholder="Select payment terms" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                  <SelectItem value="Net 30">Net 30</SelectItem>
                                                  <SelectItem value="Net 45">Net 45</SelectItem>
                                                  <SelectItem value="Net 60">Net 60</SelectItem>
                                                  <SelectItem value="Due on Receipt">Due on Receipt</SelectItem>
                                                </SelectContent>
                                              </Select>
                                            );
                                          }
                                          
                                          if (selectedField === "tax_code") {
                                            return (
                                              <Select value={currentValue} onValueChange={updateCorrectionValue}>
                                                <SelectTrigger className="h-9" data-testid={`select-autocorrect-value-${action.id}`}>
                                                  <SelectValue placeholder="Select tax code" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                  <SelectItem value="S1">S1 (Standard)</SelectItem>
                                                  <SelectItem value="Z0">Z0 (Zero)</SelectItem>
                                                  <SelectItem value="E1">E1 (Exempt)</SelectItem>
                                                </SelectContent>
                                              </Select>
                                            );
                                          }
                                          
                                          if (selectedField === "invoice_date") {
                                            return (
                                              <Input
                                                type="date"
                                                value={currentValue}
                                                onChange={(e) => updateCorrectionValue(e.target.value)}
                                                className="h-9"
                                                data-testid={`input-autocorrect-value-${action.id}`}
                                              />
                                            );
                                          }
                                          
                                          return (
                                            <Input
                                              placeholder="New value or lookup"
                                              value={currentValue}
                                              onChange={(e) => updateCorrectionValue(e.target.value)}
                                              className="h-9"
                                              data-testid={`input-autocorrect-value-${action.id}`}
                                            />
                                          );
                                        })()}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2 p-2 rounded bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800">
                                    <Wand2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                                    <p className="text-xs text-green-700 dark:text-green-300">
                                      The selected field will be automatically corrected when the rule conditions match.
                                    </p>
                                  </div>
                                </div>
                              )}
                              {/* Block Processing - message field */}
                              {selectedAction?.value === "block_processing" && (
                                <div className="space-y-3 pl-2 border-l-2 border-red-300 dark:border-red-700">
                                  <div className="space-y-2">
                                    <Label className="text-sm font-medium text-red-700 dark:text-red-400">
                                      Block Reason Message <span className="text-red-500">*</span>
                                    </Label>
                                    <textarea
                                      placeholder="Enter the reason for blocking this document (visible to AP team)..."
                                      value={action.value || ""}
                                      onChange={(e) => updateAction(action.id, "value", e.target.value)}
                                      className="w-full min-h-[80px] px-3 py-2 text-sm border rounded-md bg-background resize-y focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                                      data-testid={`textarea-block-reason-${action.id}`}
                                    />
                                    {!(action.value || "").trim() && (
                                      <p className="text-xs text-red-600 dark:text-red-400" data-testid={`error-block-message-${action.id}`}>
                                        Enter a block reason message.
                                      </p>
                                    )}
                                  </div>
                                </div>
                              )}
                              {/* Internal Routing Target for "Route to Internal Data Review" */}
                              {selectedAction?.value === "route_internal_review" && (
                                <div className="space-y-3 pl-2 border-l-2 border-blue-300 dark:border-blue-700">
                                  <div className="space-y-2">
                                    <Label className="text-sm font-medium">
                                      Assign Data Review Task To <span className="text-red-500">*</span>
                                    </Label>
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <Select 
                                        value={action.roleType || "specific_user"} 
                                        onValueChange={(v) => {
                                          // Clear filter first to prevent state conflicts
                                          setRoleValueFilter(prev => ({ ...prev, [action.id]: "" }));
                                          // Update roleType
                                          setActions(prev => prev.map(a => 
                                            a.id === action.id 
                                              ? { ...a, roleType: v as RoleType, roleValue: v !== "specific_user" ? "" : a.roleValue }
                                              : a
                                          ));
                                        }}
                                      >
                                        <SelectTrigger className="w-[180px]" data-testid={`select-review-target-${action.id}`}>
                                          <SelectValue placeholder="Select assignee" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="specific_user">
                                            <span className="flex items-center gap-2">
                                              <User className="h-3.5 w-3.5" />
                                              Specific User
                                            </span>
                                          </SelectItem>
                                          <SelectItem value="ap_specialist">
                                            <span className="flex items-center gap-2">
                                              <Users className="h-3.5 w-3.5" />
                                              AP Specialist
                                            </span>
                                          </SelectItem>
                                          <SelectItem value="ap_manager">
                                            <span className="flex items-center gap-2">
                                              <Users className="h-3.5 w-3.5" />
                                              AP Manager
                                            </span>
                                          </SelectItem>
                                        </SelectContent>
                                      </Select>
                                      
                                      {/* Inline user search when "Specific User" is chosen */}
                                      {action.roleType === "specific_user" && (
                                        <div className="relative flex-1 min-w-[200px]">
                                          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                                          <Input
                                            placeholder="Search user..."
                                            value={action.roleValue || roleValueFilter[action.id] || ""}
                                            onChange={(e) => {
                                              const val = e.target.value;
                                              setRoleValueFilter(prev => ({ ...prev, [action.id]: val }));
                                              if (action.roleValue) {
                                                updateAction(action.id, "roleValue", "");
                                              }
                                            }}
                                            className="pl-8 h-9"
                                            data-testid={`input-user-search-${action.id}`}
                                          />
                                          {/* Autocomplete dropdown - shows after 2+ characters */}
                                          {(() => {
                                            const filter = roleValueFilter[action.id] || "";
                                            if (filter.length < 2 || action.roleValue) return null;
                                            const suggestions = specificUserSuggestions.filter(s => 
                                              s.toLowerCase().includes(filter.toLowerCase())
                                            );
                                            if (suggestions.length === 0) return (
                                              <div className="absolute z-50 w-full mt-1 bg-popover border rounded-md shadow-lg p-2">
                                                <p className="text-xs text-muted-foreground">No users found</p>
                                              </div>
                                            );
                                            return (
                                              <div className="absolute z-50 w-full mt-1 bg-popover border rounded-md shadow-lg max-h-32 overflow-auto">
                                                {suggestions.map((suggestion, i) => (
                                                  <button
                                                    key={i}
                                                    type="button"
                                                    className="w-full px-3 py-1.5 text-left text-sm hover-elevate cursor-pointer flex items-center gap-2"
                                                    onClick={() => {
                                                      updateAction(action.id, "roleValue", suggestion);
                                                      setRoleValueFilter(prev => ({ ...prev, [action.id]: "" }));
                                                    }}
                                                    data-testid={`option-user-${i}`}
                                                  >
                                                    <User className="h-3.5 w-3.5 text-muted-foreground" />
                                                    {suggestion}
                                                  </button>
                                                ))}
                                              </div>
                                            );
                                          })()}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                  
                                  <div className="flex items-start gap-2 p-2 rounded bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
                                    <Info className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                                    <p className="text-xs text-blue-700 dark:text-blue-300">
                                      This user/role will receive a task to correct the data before the document enters the approval workflow.
                                    </p>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : selectedType === "matching" ? (
                      <div className="space-y-4" data-testid="matching-config-panel">
                        <Tabs value={matchingConfigTab} onValueChange={(v) => setMatchingConfigTab(v as typeof matchingConfigTab)}>
                          <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="strategy" className="text-xs" data-testid="tab-strategy">
                              <Scale className="h-3.5 w-3.5 mr-1.5" />
                              Strategy
                            </TabsTrigger>
                            <TabsTrigger value="tolerances" className="text-xs" data-testid="tab-tolerances">
                              <Percent className="h-3.5 w-3.5 mr-1.5" />
                              Tolerances
                            </TabsTrigger>
                          </TabsList>
                        </Tabs>

                        {matchingConfigTab === "strategy" && (
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <Label className="text-sm font-medium">Matching Model</Label>
                              <RadioGroup 
                                value={matchingConfig.model} 
                                onValueChange={(v) => setMatchingConfig(prev => ({ ...prev, model: v as MatchingModel }))}
                                className="grid grid-cols-2 gap-2"
                              >
                                <Label 
                                  className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${matchingConfig.model === "2_way_match" ? "border-primary bg-primary/5" : "hover-elevate"}`}
                                  data-testid="radio-2-way-match"
                                >
                                  <RadioGroupItem value="2_way_match" className="mt-0.5" />
                                  <div className="space-y-1">
                                    <span className="text-sm font-medium">2-Way Match</span>
                                    <p className="text-xs text-muted-foreground">Invoice ↔ PO</p>
                                  </div>
                                </Label>
                                <div className="space-y-2">
                                  <Label 
                                    className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${matchingConfig.model === "3_way_match" ? "border-primary bg-primary/5" : "hover-elevate"}`}
                                    data-testid="radio-3-way-match"
                                  >
                                    <RadioGroupItem value="3_way_match" className="mt-0.5" />
                                    <div className="space-y-1">
                                      <span className="text-sm font-medium">3-Way Match</span>
                                      <p className="text-xs text-muted-foreground">Invoice ↔ PO ↔ GR</p>
                                    </div>
                                  </Label>
                                </div>
                                <Label 
                                  className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${matchingConfig.model === "4_way_match" ? "border-primary bg-primary/5" : "hover-elevate"}`}
                                  data-testid="radio-4-way-match"
                                >
                                  <RadioGroupItem value="4_way_match" className="mt-0.5" />
                                  <div className="space-y-1">
                                    <span className="text-sm font-medium">4-Way Match</span>
                                    <p className="text-xs text-muted-foreground">Invoice ↔ PO ↔ GR ↔ Inspection</p>
                                  </div>
                                </Label>
                                <Label 
                                  className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${matchingConfig.model === "contract_compliance" ? "border-primary bg-primary/5" : "hover-elevate"}`}
                                  data-testid="radio-contract-compliance"
                                >
                                  <RadioGroupItem value="contract_compliance" className="mt-0.5" />
                                  <div className="space-y-1">
                                    <span className="text-sm font-medium">Contract Compliance</span>
                                    <p className="text-xs text-muted-foreground">Invoice ↔ Contract Terms</p>
                                  </div>
                                </Label>
                              </RadioGroup>
                            </div>

                            {matchingConfig.model === "3_way_match" && (
                              <div className="space-y-3 p-3 bg-muted/30 rounded-lg border" data-testid="panel-receipt-validation">
                                <div className="flex items-center gap-2">
                                  <Package className="h-4 w-4 text-primary" />
                                  <Label className="text-sm font-medium">Receipt Validation Logic</Label>
                                </div>
                                
                                <div className="space-y-3 pl-1">
                                  <div className="flex items-center gap-2">
                                    <Checkbox
                                      id="allow-partial-payments"
                                      checked={matchingConfig.allowPartialPayments}
                                      onCheckedChange={(v) => setMatchingConfig(prev => ({ 
                                        ...prev, 
                                        allowPartialPayments: v === true 
                                      }))}
                                      data-testid="checkbox-allow-partial-payments"
                                    />
                                    <div className="flex items-center gap-1.5">
                                      <Label htmlFor="allow-partial-payments" className="text-sm cursor-pointer">
                                        Allow Partial Payments
                                      </Label>
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                                        </TooltipTrigger>
                                        <TooltipContent className="max-w-xs">
                                          <p className="text-xs">Pay documents that match partial Goods Receipts, even if the PO is not fully fulfilled</p>
                                        </TooltipContent>
                                      </Tooltip>
                                    </div>
                                  </div>
                                  
                                  <Separator className="my-2" />
                                  
                                  <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center gap-2">
                                        <Clock className="h-4 w-4 text-muted-foreground" />
                                        <Label htmlFor="smart-wait" className="text-sm font-medium cursor-pointer">
                                          Smart Wait for GR
                                        </Label>
                                        <Tooltip>
                                          <TooltipTrigger asChild>
                                            <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                                          </TooltipTrigger>
                                          <TooltipContent className="max-w-xs">
                                            <p className="text-xs">If GR is missing, the system pauses processing and moves to Awaiting GR status. If time expires, a "Missing Goods Receipt" exception is raised for the Variance Rule (Phase 4) to handle.</p>
                                          </TooltipContent>
                                        </Tooltip>
                                      </div>
                                      <Switch
                                        id="smart-wait"
                                        checked={matchingConfig.smartWait.enabled}
                                        onCheckedChange={(v) => setMatchingConfig(prev => ({ 
                                          ...prev, 
                                          smartWait: { ...prev.smartWait, enabled: v }
                                        }))}
                                        data-testid="switch-smart-wait"
                                      />
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                      Automatically hold documents if Goods Receipt is expected soon based on PO delivery date
                                    </p>
                                    
                                    {matchingConfig.smartWait.enabled && (
                                      <div className="space-y-2 pt-1 border-t">
                                        <Label className="text-xs font-medium text-muted-foreground">Polling Duration</Label>
                                        <div className="flex items-center gap-2">
                                          <span className="text-sm">Wait up to</span>
                                          <Input
                                            type="number"
                                            value={matchingConfig.smartWait.pollingDays}
                                            onChange={(e) => setMatchingConfig(prev => ({ 
                                              ...prev, 
                                              smartWait: { ...prev.smartWait, pollingDays: e.target.value }
                                            }))}
                                            className="w-16 h-8"
                                            min="1"
                                            max="30"
                                            data-testid="input-polling-days"
                                          />
                                          <span className="text-sm">days for GR to arrive</span>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}

                            {matchingConfig.model === "contract_compliance" && (
                              <div className="space-y-2">
                                <Label className="text-sm font-medium">Contract Source</Label>
                                <Select 
                                  value={matchingConfig.contractSource || ""} 
                                  onValueChange={(v) => setMatchingConfig(prev => ({ ...prev, contractSource: v }))}
                                >
                                  <SelectTrigger data-testid="select-contract-source">
                                    <SelectValue placeholder="Select contract source" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="sap_contracts">SAP Contracts (ME31K)</SelectItem>
                                    <SelectItem value="clm_system">CLM System (Agiloft)</SelectItem>
                                    <SelectItem value="manual_upload">Manual Upload</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            )}

                            <Separator />

                            <div className="space-y-3">
                              <div className="flex items-center gap-2">
                                <Sparkles className="h-4 w-4 text-primary" />
                                <Label className="text-sm font-medium">AI Features</Label>
                              </div>
                              
                              <div className="space-y-3 pl-6">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <Label htmlFor="uom-conversion" className="text-sm">AI UoM Conversion</Label>
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                                      </TooltipTrigger>
                                      <TooltipContent className="max-w-xs">
                                        <p className="text-xs">Automatically converts between units (e.g., EA ↔ DZ, KG ↔ LB) using AI when PO and document units differ</p>
                                      </TooltipContent>
                                    </Tooltip>
                                  </div>
                                  <Switch
                                    id="uom-conversion"
                                    checked={matchingConfig.aiFeatures.uomConversion}
                                    onCheckedChange={(v) => setMatchingConfig(prev => ({ 
                                      ...prev, 
                                      aiFeatures: { ...prev.aiFeatures, uomConversion: v }
                                    }))}
                                    data-testid="switch-uom-conversion"
                                  />
                                </div>

                                <div className="space-y-2">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                      <Label htmlFor="fuzzy-match" className="text-sm">Fuzzy Description Match</Label>
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                                        </TooltipTrigger>
                                        <TooltipContent className="max-w-xs">
                                          <p className="text-xs">Uses AI to match line items even when descriptions don't match exactly (e.g., "Widget A" ↔ "Type A Widgets")</p>
                                        </TooltipContent>
                                      </Tooltip>
                                    </div>
                                    <Switch
                                      id="fuzzy-match"
                                      checked={matchingConfig.aiFeatures.fuzzyMatch}
                                      onCheckedChange={(v) => setMatchingConfig(prev => ({ 
                                        ...prev, 
                                        aiFeatures: { ...prev.aiFeatures, fuzzyMatch: v }
                                      }))}
                                      data-testid="switch-fuzzy-match"
                                    />
                                  </div>
                                  
                                  {matchingConfig.aiFeatures.fuzzyMatch && (
                                    <div className="space-y-2 pt-1">
                                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                                        <span>Min Confidence Score %</span>
                                        <span className="font-medium">{matchingConfig.aiFeatures.fuzzyConfidence}%</span>
                                      </div>
                                      <Slider
                                        value={[matchingConfig.aiFeatures.fuzzyConfidence]}
                                        onValueChange={(v) => setMatchingConfig(prev => ({ 
                                          ...prev, 
                                          aiFeatures: { ...prev.aiFeatures, fuzzyConfidence: v[0] }
                                        }))}
                                        min={50}
                                        max={100}
                                        step={5}
                                        className="w-full"
                                        data-testid="slider-fuzzy-confidence"
                                      />
                                      <div className="flex justify-between text-xs text-muted-foreground">
                                        <span>Lenient (50%)</span>
                                        <span>Strict (100%)</span>
                                      </div>
                                      <p className="text-xs text-muted-foreground mt-2 italic">
                                        Matches below this score will be flagged as "Unexpected Line" exceptions.
                                      </p>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {matchingConfigTab === "tolerances" && (
                          <div className="space-y-5">
                            {/* Column Headers */}
                            <div className="grid grid-cols-[1fr_1fr_1fr] gap-4 text-xs font-medium text-muted-foreground border-b pb-2">
                              <div></div>
                              <div className="text-center">Under Tolerance (Safe)</div>
                              <div className="text-center">Over Tolerance (Strict)</div>
                            </div>

                            {/* Group 1: Price Variance */}
                            <div className="space-y-3">
                              <div className="flex items-center gap-2">
                                <DollarSign className="h-4 w-4 text-primary" />
                                <Label className="text-sm font-semibold">Price Variance</Label>
                              </div>
                              
                              <div className="space-y-2 pl-6">
                                <div className="grid grid-cols-[1fr_1fr_1fr] gap-4 items-center">
                                  <span className="text-sm text-muted-foreground">Amount</span>
                                  <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">$</span>
                                    <Input
                                      type="number"
                                      value={matchingConfig.tolerances.priceAmountUnder}
                                      onChange={(e) => setMatchingConfig(prev => ({ 
                                        ...prev, 
                                        tolerances: { ...prev.tolerances, priceAmountUnder: e.target.value }
                                      }))}
                                      className="w-28 h-8 pl-8"
                                      min="0"
                                      step="0.01"
                                      placeholder="No Limit"
                                      data-testid="input-price-amount-under"
                                    />
                                  </div>
                                  <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">$</span>
                                    <Input
                                      type="number"
                                      value={matchingConfig.tolerances.priceAmountOver}
                                      onChange={(e) => setMatchingConfig(prev => ({ 
                                        ...prev, 
                                        tolerances: { ...prev.tolerances, priceAmountOver: e.target.value }
                                      }))}
                                      className="w-28 h-8 pl-8"
                                      min="0"
                                      step="0.01"
                                      placeholder="0.00"
                                      data-testid="input-price-amount-over"
                                    />
                                  </div>
                                </div>
                                
                                <div className="grid grid-cols-[1fr_1fr_1fr] gap-4 items-center">
                                  <span className="text-sm text-muted-foreground">Percentage</span>
                                  <div className="relative w-28">
                                    <Input
                                      type="number"
                                      value={matchingConfig.tolerances.pricePercentUnder}
                                      onChange={(e) => setMatchingConfig(prev => ({ 
                                        ...prev, 
                                        tolerances: { ...prev.tolerances, pricePercentUnder: e.target.value }
                                      }))}
                                      className="w-full h-8 pr-8"
                                      min="0"
                                      max="100"
                                      step="0.5"
                                      placeholder="No Limit"
                                      data-testid="input-price-percent-under"
                                    />
                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">%</span>
                                  </div>
                                  <div className="relative w-28">
                                    <Input
                                      type="number"
                                      value={matchingConfig.tolerances.pricePercentOver}
                                      onChange={(e) => setMatchingConfig(prev => ({ 
                                        ...prev, 
                                        tolerances: { ...prev.tolerances, pricePercentOver: e.target.value }
                                      }))}
                                      className="w-full h-8 pr-8"
                                      min="0"
                                      max="100"
                                      step="0.5"
                                      placeholder="0.00"
                                      data-testid="input-price-percent-over"
                                    />
                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">%</span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Group 2: Quantity Variance */}
                            <div className="space-y-3">
                              <div className="flex items-center gap-2">
                                <Package className="h-4 w-4 text-primary" />
                                <Label className="text-sm font-semibold">Quantity Variance</Label>
                                <div className="flex items-center border rounded-md overflow-hidden ml-2">
                                  <button
                                    type="button"
                                    onClick={() => setMatchingConfig(prev => ({ 
                                      ...prev, 
                                      tolerances: { ...prev.tolerances, quantityUnit: "percent" }
                                    }))}
                                    className={`px-2 py-0.5 text-xs ${matchingConfig.tolerances.quantityUnit === "percent" ? "bg-primary text-primary-foreground" : "bg-muted hover-elevate"}`}
                                    data-testid="btn-quantity-percent"
                                  >
                                    %
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setMatchingConfig(prev => ({ 
                                      ...prev, 
                                      tolerances: { ...prev.tolerances, quantityUnit: "units" }
                                    }))}
                                    className={`px-2 py-0.5 text-xs ${matchingConfig.tolerances.quantityUnit === "units" ? "bg-primary text-primary-foreground" : "bg-muted hover-elevate"}`}
                                    data-testid="btn-quantity-units"
                                  >
                                    Units
                                  </button>
                                </div>
                              </div>
                              
                              <div className="space-y-2 pl-6">
                                <div className="grid grid-cols-[1fr_1fr_1fr] gap-4 items-center">
                                  <span className="text-sm text-muted-foreground">
                                    {matchingConfig.tolerances.quantityUnit === "percent" ? "Percentage" : "Unit Count"}
                                  </span>
                                  <div className="relative w-28">
                                    <Input
                                      type="number"
                                      value={matchingConfig.tolerances.quantityUnder}
                                      onChange={(e) => setMatchingConfig(prev => ({ 
                                        ...prev, 
                                        tolerances: { ...prev.tolerances, quantityUnder: e.target.value }
                                      }))}
                                      className={`w-full h-8 ${matchingConfig.tolerances.quantityUnit === "percent" ? "pr-8" : ""}`}
                                      min="0"
                                      step={matchingConfig.tolerances.quantityUnit === "units" ? "0.1" : "1"}
                                      placeholder="No Limit"
                                      data-testid="input-quantity-under"
                                    />
                                    {matchingConfig.tolerances.quantityUnit === "percent" && (
                                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">%</span>
                                    )}
                                  </div>
                                  <div className="relative w-28">
                                    <Input
                                      type="number"
                                      value={matchingConfig.tolerances.quantityOver}
                                      onChange={(e) => setMatchingConfig(prev => ({ 
                                        ...prev, 
                                        tolerances: { ...prev.tolerances, quantityOver: e.target.value }
                                      }))}
                                      className={`w-full h-8 ${matchingConfig.tolerances.quantityUnit === "percent" ? "pr-8" : ""}`}
                                      min="0"
                                      step={matchingConfig.tolerances.quantityUnit === "units" ? "0.1" : "1"}
                                      placeholder="0"
                                      data-testid="input-quantity-over"
                                    />
                                    {matchingConfig.tolerances.quantityUnit === "percent" && (
                                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">%</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>

                            <Separator />

                            <div className="space-y-4">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <Label className="text-sm font-medium">Validate Header Charges Separately</Label>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                                    </TooltipTrigger>
                                    <TooltipContent className="max-w-xs">
                                      <p className="text-xs">When enabled, freight and tax amounts are validated independently from line item matching</p>
                                    </TooltipContent>
                                  </Tooltip>
                                </div>
                                <Switch
                                  checked={matchingConfig.tolerances.validateHeaderCharges}
                                  onCheckedChange={(v) => setMatchingConfig(prev => ({ 
                                    ...prev, 
                                    tolerances: { ...prev.tolerances, validateHeaderCharges: v }
                                  }))}
                                  data-testid="switch-validate-header-charges"
                                />
                              </div>
                              
                              {matchingConfig.tolerances.validateHeaderCharges && (
                                <div className="space-y-5 pl-4 border-l-2 border-muted">
                                  {/* Group 3: Tax Variance */}
                                  <div className="space-y-3">
                                    <div className="flex items-center gap-2">
                                      <Receipt className="h-4 w-4 text-primary" />
                                      <Label className="text-sm font-semibold">Tax Variance</Label>
                                    </div>
                                    
                                    <div className="space-y-2 pl-6">
                                      <div className="grid grid-cols-[1fr_1fr_1fr] gap-4 items-center">
                                        <span className="text-sm text-muted-foreground">Amount</span>
                                        <div className="relative">
                                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">$</span>
                                          <Input
                                            type="number"
                                            value={matchingConfig.tolerances.taxAmountUnder}
                                            onChange={(e) => setMatchingConfig(prev => ({ 
                                              ...prev, 
                                              tolerances: { ...prev.tolerances, taxAmountUnder: e.target.value }
                                            }))}
                                            className="w-28 h-8 pl-8"
                                            min="0"
                                            step="0.01"
                                            placeholder="No Limit"
                                            data-testid="input-tax-amount-under"
                                          />
                                        </div>
                                        <div className="relative">
                                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">$</span>
                                          <Input
                                            type="number"
                                            value={matchingConfig.tolerances.taxAmountOver}
                                            onChange={(e) => setMatchingConfig(prev => ({ 
                                              ...prev, 
                                              tolerances: { ...prev.tolerances, taxAmountOver: e.target.value }
                                            }))}
                                            className="w-28 h-8 pl-8"
                                            min="0"
                                            step="0.01"
                                            placeholder="0.00"
                                            data-testid="input-tax-amount-over"
                                          />
                                        </div>
                                      </div>
                                      
                                      <div className="grid grid-cols-[1fr_1fr_1fr] gap-4 items-center">
                                        <span className="text-sm text-muted-foreground">Percentage</span>
                                        <div className="relative w-28">
                                          <Input
                                            type="number"
                                            value={matchingConfig.tolerances.taxPercentUnder}
                                            onChange={(e) => setMatchingConfig(prev => ({ 
                                              ...prev, 
                                              tolerances: { ...prev.tolerances, taxPercentUnder: e.target.value }
                                            }))}
                                            className="w-full h-8 pr-8"
                                            min="0"
                                            max="100"
                                            step="0.5"
                                            placeholder="No Limit"
                                            data-testid="input-tax-percent-under"
                                          />
                                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">%</span>
                                        </div>
                                        <div className="relative w-28">
                                          <Input
                                            type="number"
                                            value={matchingConfig.tolerances.taxPercentOver}
                                            onChange={(e) => setMatchingConfig(prev => ({ 
                                              ...prev, 
                                              tolerances: { ...prev.tolerances, taxPercentOver: e.target.value }
                                            }))}
                                            className="w-full h-8 pr-8"
                                            min="0"
                                            max="100"
                                            step="0.5"
                                            placeholder="0.00"
                                            data-testid="input-tax-percent-over"
                                          />
                                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">%</span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="space-y-2">
                                    <Label className="text-sm text-muted-foreground">Freight Handling</Label>
                                    <RadioGroup 
                                      value={matchingConfig.tolerances.freightLogic} 
                                      onValueChange={(v) => setMatchingConfig(prev => ({ 
                                        ...prev, 
                                        tolerances: { ...prev.tolerances, freightLogic: v as FreightLogic }
                                      }))}
                                      className="space-y-2"
                                    >
                                      <Label className="flex items-center gap-2 text-sm cursor-pointer" data-testid="radio-freight-strict">
                                        <RadioGroupItem value="strict_match" />
                                        Strict Match (must match PO exactly)
                                      </Label>
                                      <div className="flex items-center gap-2">
                                        <Label className="flex items-center gap-2 text-sm cursor-pointer" data-testid="radio-freight-variance">
                                          <RadioGroupItem value="allow_variance" />
                                          <span>Allow Variance: +$</span>
                                        </Label>
                                        <Input
                                          type="number"
                                          value={matchingConfig.tolerances.freightVariance}
                                          onChange={(e) => setMatchingConfig(prev => ({ 
                                            ...prev, 
                                            tolerances: { ...prev.tolerances, freightVariance: e.target.value }
                                          }))}
                                          className="w-20 h-7"
                                          min="0"
                                          step="1"
                                          onClick={(e) => e.stopPropagation()}
                                          disabled={matchingConfig.tolerances.freightLogic !== "allow_variance"}
                                          data-testid="input-freight-variance"
                                        />
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <Label className="flex items-center gap-2 text-sm cursor-pointer" data-testid="radio-freight-small">
                                          <RadioGroupItem value="auto_approve_small" />
                                          <span>Auto-Approve if Total &lt; $</span>
                                        </Label>
                                        <Input
                                          type="number"
                                          value={matchingConfig.tolerances.freightSmallAmount}
                                          onChange={(e) => setMatchingConfig(prev => ({ 
                                            ...prev, 
                                            tolerances: { ...prev.tolerances, freightSmallAmount: e.target.value }
                                          }))}
                                          className="w-20 h-7"
                                          min="0"
                                          step="1"
                                          onClick={(e) => e.stopPropagation()}
                                          disabled={matchingConfig.tolerances.freightLogic !== "auto_approve_small"}
                                          data-testid="input-freight-small"
                                        />
                                      </div>
                                      <Label className="flex items-center gap-2 text-sm cursor-pointer" data-testid="radio-freight-po-buffer">
                                        <RadioGroupItem value="po_header_buffer" />
                                        <span>Use PO Header Buffer</span>
                                        <Tooltip>
                                          <TooltipTrigger asChild>
                                            <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                                          </TooltipTrigger>
                                          <TooltipContent className="max-w-xs">
                                            <p className="text-xs">Uses the freight buffer defined in the PO header (advanced ERP lookup)</p>
                                          </TooltipContent>
                                        </Tooltip>
                                      </Label>
                                    </RadioGroup>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                      </div>
                    ) : selectedType === "auto_approval" ? (
                      actions.map((action, index) => (
                        <div key={action.id} className="space-y-3">
                          <div className="flex items-center gap-2">
                            {index > 0 && (
                              <Badge variant="secondary" className="shrink-0">AND</Badge>
                            )}
                            <Select 
                              value={action.type} 
                              onValueChange={(v) => updateAction(action.id, "type", v)}
                            >
                              <SelectTrigger className="w-[200px]" data-testid={`select-action-${action.id}`}>
                                <SelectValue placeholder="Select action" />
                              </SelectTrigger>
                              <SelectContent>
                                {actionOptions.auto_approval.map(opt => (
                                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            {actions.length > 1 && (
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => removeAction(action.id)}
                                data-testid={`button-remove-action-${action.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                          
                          {/* Approval Note field - shown when action is "approve" */}
                          {action.type === "approve" && (
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <FileText className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm font-medium">Approval Note / Audit Comment</span>
                                <Badge variant="outline" className="text-xs">Optional</Badge>
                              </div>
                              <Input
                                placeholder="e.g., Auto-approved based on contract terms."
                                value={action.approvalNote || ""}
                                onChange={(e) => updateAction(action.id, "approvalNote", e.target.value)}
                                data-testid={`input-approval-note-${action.id}`}
                              />
                              <p className="text-xs text-muted-foreground">
                                This note will be written to the Document History for audit purposes.
                              </p>
                            </div>
                          )}
                          
                          {/* TouchlessConfig Component - shown when action is "approve" */}
                          {action.type === "approve" && (
                            <Card className="border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-950/20">
                              <CardHeader className="pb-2">
                                <CardTitle className="text-sm flex items-center gap-2">
                                  <span>🛡️</span>
                                  Touchless Execution Strategy
                                </CardTitle>
                              </CardHeader>
                              <CardContent className="space-y-4">
                                {/* Section A: Guardrails (The Safety Net) */}
                                <div className="space-y-3">
                                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Guardrails (The Safety Net)</Label>
                                  
                                  <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                      <Label className="text-sm">Safety Cap</Label>
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                                        </TooltipTrigger>
                                        <TooltipContent side="right" align="start" sideOffset={8} className="max-w-xs z-[100]">
                                          <p className="text-sm">Documents above this amount will NOT auto-approve, even if conditions are met.</p>
                                        </TooltipContent>
                                      </Tooltip>
                                      <div className="relative flex-1 max-w-[200px]">
                                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input 
                                          type="number"
                                          placeholder="e.g., 5000"
                                          value={touchlessConfig.maxAutoApprovalAmount}
                                          onChange={(e) => setTouchlessConfig(prev => ({ ...prev, maxAutoApprovalAmount: e.target.value }))}
                                          className="pl-9"
                                          data-testid="input-max-auto-approval-amount"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                  
                                  <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                      <Label className="text-sm">Random Audit Rate</Label>
                                      {touchlessConfig.auditSamplingRate === 0 && (
                                        <Tooltip>
                                          <TooltipTrigger asChild>
                                            <AlertTriangle className="h-4 w-4 text-amber-500 cursor-help" />
                                          </TooltipTrigger>
                                          <TooltipContent side="top" className="max-w-xs">
                                            <p className="text-sm">Recommended to keep &gt;1% for compliance.</p>
                                          </TooltipContent>
                                        </Tooltip>
                                      )}
                                    </div>
                                    <p className="text-xs text-muted-foreground">% of documents to flag for manual review to ensure compliance.</p>
                                    <div className="flex items-center gap-4">
                                      <Slider
                                        value={[touchlessConfig.auditSamplingRate]}
                                        onValueChange={(v) => setTouchlessConfig(prev => ({ ...prev, auditSamplingRate: v[0] }))}
                                        max={100}
                                        step={1}
                                        className="flex-1"
                                        data-testid="slider-audit-sampling-rate"
                                      />
                                      <span className="text-sm font-mono w-12 text-right">{touchlessConfig.auditSamplingRate}%</span>
                                    </div>
                                  </div>
                                </div>
                                
                                <Separator />
                                
                                {/* Section B: Posting Logic */}
                                <div className="space-y-3">
                                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Posting Logic</Label>
                                  
                                  <div className="space-y-2">
                                    <Label className="text-sm">ERP Sync Timing</Label>
                                    <RadioGroup 
                                      value={touchlessConfig.postingStrategy} 
                                      onValueChange={(v) => setTouchlessConfig(prev => ({ ...prev, postingStrategy: v as "post_immediately" | "wait_for_due_date" }))}
                                      className="space-y-2"
                                    >
                                      <Label className="flex items-center gap-2 text-sm cursor-pointer" data-testid="radio-post-immediately">
                                        <RadioGroupItem value="post_immediately" />
                                        <Zap className="h-3.5 w-3.5 text-green-600" />
                                        Post Immediately
                                        <span className="text-xs text-muted-foreground">(Post to ERP as soon as approved)</span>
                                      </Label>
                                      <div className="flex items-center gap-2 text-sm" data-testid="radio-wait-for-due-date">
                                        <RadioGroupItem value="wait_for_due_date" id="wait_for_due_date" />
                                        <Clock className="h-3.5 w-3.5 text-blue-600" />
                                        <Label htmlFor="wait_for_due_date" className="cursor-pointer flex items-center gap-1.5">
                                          Hold for Due Date: Post
                                          <Input
                                            type="number"
                                            min={0}
                                            value={touchlessConfig.holdDaysBuffer}
                                            onChange={(e) => setTouchlessConfig(prev => ({ ...prev, holdDaysBuffer: parseInt(e.target.value) || 0 }))}
                                            onClick={(e) => e.stopPropagation()}
                                            className="w-14 h-7 text-center px-1"
                                            data-testid="input-hold-days-buffer"
                                          />
                                          days before due date
                                        </Label>
                                      </div>
                                    </RadioGroup>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          )}
                        </div>
                      ))
                    ) : selectedType === "coding_allocation" ? (
                      <div className="space-y-4">
                        {/* Action Dropdown */}
                        <div className="flex items-center gap-2">
                          <Select 
                            value={actions[0]?.type || ""} 
                            onValueChange={(v) => {
                              if (actions.length > 0) {
                                updateAction(actions[0].id, "type", v);
                              }
                            }}
                          >
                            <SelectTrigger className="w-[240px]" data-testid="select-coding-action">
                              <SelectValue placeholder="Select action" />
                            </SelectTrigger>
                            <SelectContent>
                              {actionOptions.coding_allocation.map(opt => (
                                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          
                          {/* Value input for simple assignments */}
                          {actions[0]?.type && actions[0].type !== "split_allocation" && actions[0].type !== "assign_tax_code" && (
                            <Input
                              placeholder={actions[0].type === "assign_gl" ? "GL Account (e.g., 6500)" : actions[0].type === "assign_cost_center" ? "Cost Center (e.g., IT-100)" : "Project / WBS"}
                              value={actions[0].value}
                              onChange={(e) => updateAction(actions[0].id, "value", e.target.value)}
                              className="flex-1"
                              data-testid="input-coding-value"
                            />
                          )}
                          
                          {/* Tax Code searchable dropdown */}
                          {actions[0]?.type === "assign_tax_code" && (
                            <Select
                              value={actions[0].value}
                              onValueChange={(v) => updateAction(actions[0].id, "value", v)}
                            >
                              <SelectTrigger className="flex-1" data-testid="select-tax-code-value">
                                <SelectValue placeholder="Select tax code..." />
                              </SelectTrigger>
                              <SelectContent>
                                {taxCodeOptions.map(tax => (
                                  <SelectItem key={tax.code} value={tax.code}>
                                    {tax.code} - {tax.description} ({tax.rate}%)
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                        </div>
                        
                        {/* Overwrite Existing Values Toggle */}
                        {actions[0]?.type && (
                          <div className="flex items-center gap-2 p-2 rounded-md bg-muted/30 border border-dashed border-muted-foreground/20">
                            <Checkbox
                              id="overwrite-values"
                              checked={codingOverwriteValues}
                              onCheckedChange={(v) => setCodingOverwriteValues(!!v)}
                              data-testid="checkbox-overwrite-values"
                            />
                            <Label htmlFor="overwrite-values" className="text-sm cursor-pointer flex-1" data-testid="label-overwrite-values">
                              Overwrite existing values (Force update)
                            </Label>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                              </TooltipTrigger>
                              <TooltipContent side="top" className="max-w-xs">
                                <p className="text-xs">
                                  <strong>Unchecked (Default):</strong> Only fills empty fields. Protects valid PO data.<br/><br/>
                                  <strong>Checked:</strong> Applies the rule even if the field already has data (e.g., correct wrong GL from PO).
                                </p>
                              </TooltipContent>
                            </Tooltip>
                          </div>
                        )}
                        
                        {/* Split Allocation Table */}
                        {actions[0]?.type === "split_allocation" && (() => {
                          // Calculate current scope for conditional split mode logic
                          const currentScope = detectScope(conditionGroups);
                          const isLineLevelScope = currentScope === "line_level";
                          
                          // Auto-switch to percentage if line-level and currently on fixed
                          if (isLineLevelScope && splitAllocationConfig.mode === "fixed") {
                            setSplitAllocationConfig(prev => ({ ...prev, mode: "percentage" }));
                          }
                          
                          return (
                          <Card className="border-purple-200 dark:border-purple-800 bg-purple-50/50 dark:bg-purple-950/20">
                            <CardHeader className="pb-2">
                              <CardTitle className="text-sm flex items-center gap-2">
                                <Layers className="h-4 w-4 text-purple-600" />
                                Allocation Logic
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                              {/* Split Mode Radio Group */}
                              <div className="space-y-2">
                                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Split Mode</Label>
                                <RadioGroup 
                                  value={splitAllocationConfig.mode} 
                                  onValueChange={(v) => setSplitAllocationConfig(prev => ({ ...prev, mode: v as SplitMode }))}
                                  className="flex gap-4"
                                >
                                  <Label className="flex items-center gap-2 text-sm cursor-pointer" data-testid="radio-split-percentage">
                                    <RadioGroupItem value="percentage" />
                                    <Percent className="h-3.5 w-3.5" />
                                    Percentage (%)
                                  </Label>
                                  {isLineLevelScope ? (
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <Label className="flex items-center gap-2 text-sm cursor-not-allowed text-gray-400" data-testid="radio-split-fixed">
                                          <RadioGroupItem value="fixed" disabled />
                                          <DollarSign className="h-3.5 w-3.5" />
                                          Fixed Amount ($)
                                        </Label>
                                      </TooltipTrigger>
                                      <TooltipContent side="top" className="max-w-xs">
                                        <p className="text-xs">Line-level rules must use Percentages to ensure they scale correctly across different line amounts.</p>
                                      </TooltipContent>
                                    </Tooltip>
                                  ) : (
                                    <Label className="flex items-center gap-2 text-sm cursor-pointer" data-testid="radio-split-fixed">
                                      <RadioGroupItem value="fixed" />
                                      <DollarSign className="h-3.5 w-3.5" />
                                      Fixed Amount ($)
                                    </Label>
                                  )}
                                </RadioGroup>
                              </div>
                              
                              {/* Allocation Table */}
                              <div className="space-y-2">
                                {/* Math Helper - Distribute Evenly */}
                                {splitAllocationConfig.mode === "percentage" && splitAllocationConfig.allocations.length > 1 && (
                                  <div className="flex justify-end">
                                    <button
                                      type="button"
                                      className="text-xs text-primary hover:underline cursor-pointer flex items-center gap-1"
                                      onClick={() => {
                                        const rowCount = splitAllocationConfig.allocations.length;
                                        const baseValue = Math.floor((100 / rowCount) * 100) / 100;
                                        const totalBase = baseValue * (rowCount - 1);
                                        const lastValue = Math.round((100 - totalBase) * 100) / 100;
                                        
                                        setSplitAllocationConfig(prev => ({
                                          ...prev,
                                          allocations: prev.allocations.map((a, idx) => ({
                                            ...a,
                                            value: idx === prev.allocations.length - 1 ? lastValue : baseValue
                                          }))
                                        }));
                                      }}
                                      data-testid="button-distribute-evenly"
                                    >
                                      <Percent className="h-3 w-3" />
                                      Distribute Evenly
                                    </button>
                                  </div>
                                )}
                                <div className="grid grid-cols-12 gap-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                  <div className="col-span-3">GL Account</div>
                                  <div className="col-span-3">Cost Center</div>
                                  <div className="col-span-3">Project</div>
                                  <div className="col-span-2">{splitAllocationConfig.mode === "percentage" ? "%" : "$"}</div>
                                  <div className="col-span-1"></div>
                                </div>
                                
                                {splitAllocationConfig.allocations.map((row, idx) => (
                                  <div key={row.id} className="grid grid-cols-12 gap-2 items-center">
                                    <div className="col-span-3">
                                      <Input
                                        placeholder="6000"
                                        value={row.gl}
                                        onChange={(e) => setSplitAllocationConfig(prev => ({
                                          ...prev,
                                          allocations: prev.allocations.map(a => a.id === row.id ? { ...a, gl: e.target.value } : a)
                                        }))}
                                        className="h-8"
                                        data-testid={`input-alloc-gl-${idx}`}
                                      />
                                    </div>
                                    <div className="col-span-3">
                                      <Input
                                        placeholder="IT-100"
                                        value={row.costCenter}
                                        onChange={(e) => setSplitAllocationConfig(prev => ({
                                          ...prev,
                                          allocations: prev.allocations.map(a => a.id === row.id ? { ...a, costCenter: e.target.value } : a)
                                        }))}
                                        className="h-8"
                                        data-testid={`input-alloc-cc-${idx}`}
                                      />
                                    </div>
                                    <div className="col-span-3">
                                      <Input
                                        placeholder="Optional"
                                        value={row.project}
                                        onChange={(e) => setSplitAllocationConfig(prev => ({
                                          ...prev,
                                          allocations: prev.allocations.map(a => a.id === row.id ? { ...a, project: e.target.value } : a)
                                        }))}
                                        className="h-8"
                                        data-testid={`input-alloc-project-${idx}`}
                                      />
                                    </div>
                                    <div className="col-span-2">
                                      <Input
                                        type="number"
                                        min={0}
                                        max={splitAllocationConfig.mode === "percentage" ? 100 : undefined}
                                        step={splitAllocationConfig.mode === "percentage" ? 1 : 0.01}
                                        value={row.value || ""}
                                        onChange={(e) => setSplitAllocationConfig(prev => ({
                                          ...prev,
                                          allocations: prev.allocations.map(a => a.id === row.id ? { ...a, value: parseFloat(e.target.value) || 0 } : a)
                                        }))}
                                        className="h-8"
                                        data-testid={`input-alloc-value-${idx}`}
                                      />
                                    </div>
                                    <div className="col-span-1 flex justify-center">
                                      {splitAllocationConfig.allocations.length > 1 && (
                                        <Button 
                                          variant="ghost" 
                                          size="icon" 
                                          className="h-7 w-7"
                                          onClick={() => setSplitAllocationConfig(prev => ({
                                            ...prev,
                                            allocations: prev.allocations.filter(a => a.id !== row.id)
                                          }))}
                                          data-testid={`button-remove-alloc-${idx}`}
                                        >
                                          <X className="h-3.5 w-3.5" />
                                        </Button>
                                      )}
                                    </div>
                                  </div>
                                ))}
                                
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  className="w-full mt-2"
                                  onClick={() => setSplitAllocationConfig(prev => {
                                    // Calculate remaining percentage for Fill Remainder logic
                                    const currentTotal = prev.allocations.reduce((sum, a) => sum + (a.value || 0), 0);
                                    const remainingValue = prev.mode === "percentage" ? Math.max(0, Math.round((100 - currentTotal) * 100) / 100) : 0;
                                    return {
                                      ...prev,
                                      allocations: [...prev.allocations, { id: String(Date.now()), gl: "", costCenter: "", project: "", value: remainingValue }]
                                    };
                                  })}
                                  data-testid="button-add-allocation-row"
                                >
                                  <Plus className="h-3.5 w-3.5 mr-1" />
                                  Add Row
                                </Button>
                              </div>
                              
                              {/* Validation Footer */}
                              {splitAllocationConfig.mode === "percentage" && (() => {
                                const total = splitAllocationConfig.allocations.reduce((sum, a) => sum + (a.value || 0), 0);
                                const remaining = 100 - total;
                                const isValid = remaining === 0;
                                return (
                                  <div className={`flex items-center justify-between p-2 rounded-md ${isValid ? "bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800" : "bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800"}`}>
                                    <span className={`text-sm font-medium ${isValid ? "text-green-700 dark:text-green-300" : "text-red-700 dark:text-red-300"}`}>
                                      {isValid ? (
                                        <span className="flex items-center gap-1">
                                          <CheckCircle className="h-4 w-4" />
                                          Allocation complete (100%)
                                        </span>
                                      ) : (
                                        <span>Remaining: {remaining}%</span>
                                      )}
                                    </span>
                                    <span className={`text-xs ${isValid ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                                      Total: {total}%
                                    </span>
                                  </div>
                                );
                              })()}
                              
                              {/* Fixed Amount Mode Warning */}
                              {splitAllocationConfig.mode === "fixed" && (
                                <div className="flex items-center gap-2 p-2 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800" data-testid="banner-fixed-amount-warning">
                                  <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                                  <p className="text-xs text-amber-700 dark:text-amber-300">
                                    Ensure fixed amounts match the expected document total. Fixed splits only work correctly when the sum equals the actual document amount.
                                  </p>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                          );
                        })()}
                        
                      </div>
                    ) : selectedType ? (
                      actions.map((action, index) => (
                        <div key={action.id} className="flex items-center gap-2">
                          {index > 0 && (
                            <Badge variant="secondary" className="shrink-0">AND</Badge>
                          )}
                          <Select 
                            value={action.type} 
                            onValueChange={(v) => updateAction(action.id, "type", v)}
                          >
                            <SelectTrigger className="w-[200px]" data-testid={`select-action-${action.id}`}>
                              <SelectValue placeholder="Select action" />
                            </SelectTrigger>
                            <SelectContent>
                              {(actionOptions[selectedType as RuleType] || []).map((opt: ActionOption) => (
                                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Input
                            placeholder="Value (optional)"
                            value={action.value}
                            onChange={(e) => updateAction(action.id, "value", e.target.value)}
                            className="flex-1"
                            data-testid={`input-action-value-${action.id}`}
                          />
                          {actions.length > 1 && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => removeAction(action.id)}
                              data-testid={`button-remove-action-${action.id}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      ))
                    ) : null}
                  </div>
                </div>
                )}
              </div>

              {testResult.matchCount !== null && !(editingRuleId && editDialogTab === "audit") && (
                <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
                  <CardContent className="p-3">
                    <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
                      <History className="h-4 w-4" />
                      <span className="text-sm">
                        <span className="font-medium">Test Result:</span> This rule would have triggered on{" "}
                        <span className="font-bold">{testResult.matchCount} documents</span> in the last 30 days.
                      </span>
                    </div>
                    {testResult.sampleInvoices.length > 0 && (
                      <div className="mt-2 text-xs text-blue-600 dark:text-blue-500">
                        <span className="font-medium">Sample matches:</span>{" "}
                        {testResult.sampleInvoices.map((inv, i) => (
                          <span key={inv.id}>
                            {inv.id} ({inv.vendor}, {inv.amount}){i < testResult.sampleInvoices.length - 1 ? ", " : ""}
                          </span>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {!(editingRuleId && editDialogTab === "audit") && (
                <DialogFooter className="flex-col sm:flex-row gap-2">
                  {!editingRuleId && (
                    <Button variant="outline" onClick={() => setDialogStep("type")} data-testid="button-back">
                      <ChevronLeft className="h-4 w-4 mr-2" />
                      Back
                    </Button>
                  )}
                  <Button 
                    variant="outline" 
                    onClick={testRuleOnHistoricalData}
                    disabled={!isConditionComplete || testResult.isLoading}
                    data-testid="button-test-rule"
                  >
                    {testResult.isLoading ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <FlaskConical className="h-4 w-4 mr-2" />
                    )}
                    Test on Historical Data
                  </Button>
                  <Button 
                    disabled={!canProceedToPreview}
                    onClick={() => setDialogStep("preview")}
                    data-testid="button-preview"
                  >
                    Preview Rule
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </Button>
                </DialogFooter>
              )}
            </>
          )}

          {dialogStep === "preview" && selectedType && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Review & Save
                </DialogTitle>
                <DialogDescription>
                  Review your rule before saving
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-base flex items-center gap-2">
                          {ruleName || "Untitled Rule"}
                          {useAI && (
                            <Badge variant="outline" className="gap-1">
                              <Sparkles className="h-3 w-3" />
                              AI
                            </Badge>
                          )}
                        </CardTitle>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">Phase {ruleTypeConfig[selectedType].phase}</Badge>
                          <Badge variant="secondary">{ruleTypeConfig[selectedType].label}</Badge>
                        </div>
                      </div>
                      <Switch defaultChecked data-testid="switch-rule-enabled" />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {ruleDescription && (
                      <p className="text-sm text-muted-foreground">{ruleDescription}</p>
                    )}

                    <div className="bg-muted/50 rounded-lg p-3 space-y-3">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Conditions</p>
                        {(() => {
                          const renderPreviewGroup = (group: ConditionGroup, depth: number = 0): JSX.Element => (
                            <div key={group.id} className={depth > 0 ? 'ml-3 pl-2 border-l border-muted-foreground/30' : ''}>
                              {depth === 0 && (
                                <p className="text-xs text-muted-foreground mb-1">
                                  {group.combinator === "AND" ? "Match ALL of:" : "Match ANY of:"}
                                </p>
                              )}
                              {depth > 0 && (
                                <p className="text-xs text-muted-foreground mb-1">
                                  {group.combinator} group ({group.combinator === "AND" ? "all" : "any"}):
                                </p>
                              )}
                              <div className="space-y-1">
                                {group.conditions.filter(c => c.field).map((c, i) => {
                                  // Use type-specific condition definition getter
                                  const condDef = selectedType === "matching"
                                    ? getMatchingConditionDef(c.field)
                                    : selectedType === "routing"
                                      ? getRoutingConditionDef(c.field)
                                      : selectedType === "auto_approval"
                                        ? getAutoApprovalConditionDef(c.field)
                                        : getConditionDef(c.field);
                                  const operatorLabel = getOperatorLabel(c.operator, condDef);
                                  const valueLabel = condDef?.dropdownOptions?.find(d => d.value === c.value)?.label || c.value;
                                  
                                  return (
                                    <div key={c.id} className="text-sm flex items-center gap-1 flex-wrap">
                                      {i > 0 && <span className="text-muted-foreground text-xs">{group.combinator} </span>}
                                      <span className="font-medium">{condDef?.label || c.field}</span>
                                      {condDef?.inputType === "boolean" ? (
                                        <Badge variant="outline" className="text-xs">
                                          {(() => {
                                            const effectiveOp = c.operator || condDef?.defaultOperator || "exists";
                                            return effectiveOp === "missing" ? "Missing" : "Exists";
                                          })()}
                                        </Badge>
                                      ) : c.operator === "exists" ? (
                                        <Badge variant="outline" className="text-xs">Detected</Badge>
                                      ) : (
                                        <>
                                          <span className="text-muted-foreground">{operatorLabel}</span>
                                          <span className="font-medium">
                                            {valueLabel}
                                            {condDef?.unit && !c.operator?.includes("percent") ? ` ${condDef.unit}` : ""}
                                            {c.operator?.includes("percent") ? "%" : ""}
                                          </span>
                                        </>
                                      )}
                                      {condDef?.preCalculated && (
                                        <Badge variant="secondary" className="text-[10px] px-1 py-0">Auto</Badge>
                                      )}
                                    </div>
                                  );
                                })}
                                {group.groups.map((nestedGroup, i) => (
                                  <div key={nestedGroup.id} className="mt-1">
                                    {i > 0 || group.conditions.length > 0 ? (
                                      <span className="text-muted-foreground text-xs">{group.combinator} </span>
                                    ) : null}
                                    {renderPreviewGroup(nestedGroup, depth + 1)}
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                          return renderPreviewGroup(conditionGroups);
                        })()}
                      </div>
                      
                      <Separator />
                      
                      {selectedType === "routing" ? (
                        approvalStrategy === "financial_policy" ? (
                          <div className="space-y-2">
                            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Approval Strategy</p>
                            <div className="flex items-center gap-2">
                              <Shield className="h-4 w-4 text-blue-600" />
                              <span className="text-sm font-medium">Apply Financial Policy (DoA)</span>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              Documents will be routed based on Financial Authority Limits defined in Global Settings.
                            </p>
                          </div>
                        ) : (
                        <div className="space-y-3">
                          <div>
                            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Workflow Structure</p>
                            <Badge variant="secondary">
                              {routingTypeOptions.find(o => o.value === routingType)?.label}
                            </Badge>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Approvers</p>
                            <div className="space-y-2">
                              {actions.filter(a => a.roleType && a.roleValue).map((a, i) => (
                                <div key={a.id} className="flex items-center gap-2 text-sm">
                                  {routingType === "sequential" && (
                                    <Badge variant="outline" className="text-xs shrink-0">Step {i + 1}</Badge>
                                  )}
                                  <span className="text-muted-foreground">
                                    {roleTypeOptions.find(o => o.value === a.roleType)?.label}:
                                  </span>
                                  <span className="font-medium">{a.roleValue}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                        )
                      ) : selectedType === "exception" ? (
                        <div className="space-y-3">
                          <div>
                            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Actions</p>
                            <div className="space-y-2">
                              {actions.filter(a => a.type).map((a, i) => {
                                const actionDef = actionOptions.exception.find(o => o.value === a.type);
                                const getValueLabel = () => {
                                  if (!a.value) return null;
                                  if (actionDef?.requiresInput === "role") return roleOptions.find(r => r.value === a.value)?.label;
                                  if (actionDef?.requiresInput === "user") return userOptions.find(u => u.value === a.value)?.label;
                                  if (actionDef?.requiresInput === "dynamic") return dynamicOwnerOptions.find(d => d.value === a.value)?.label;
                                  if (actionDef?.requiresInput === "hold") return holdTypeOptions.find(h => h.value === a.value)?.label;
                                  return a.value;
                                };
                                return (
                                  <div key={a.id} className="flex items-center gap-2 text-sm">
                                    {i > 0 && <span className="text-muted-foreground text-xs">AND</span>}
                                    <Badge variant="outline" className="text-xs">{actionDef?.category}</Badge>
                                    <span className="font-medium">{actionDef?.label}</span>
                                    {a.value && <span className="text-muted-foreground">→ {getValueLabel()}</span>}
                                    {actionDef?.warning && (
                                      <Badge variant="destructive" className="text-xs">Warning</Badge>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                          {slaEnabled && (
                            <div className="flex items-center gap-2 text-sm text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 p-2 rounded">
                              <Clock className="h-4 w-4" />
                              <span>{slaAction === "escalate" ? "Escalate" : "Reassign"} to <strong>{roleOptions.find(r => r.value === slaEscalationRole)?.label}</strong> if not resolved in <strong>{slaDays} days</strong></span>
                            </div>
                          )}
                        </div>
                      ) : selectedType === "matching" ? (
                        <div className="space-y-3">
                          <div>
                            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Matching Configuration</p>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1">
                                <p className="text-xs text-muted-foreground">Model</p>
                                <Badge variant="secondary">
                                  {matchingConfig.model === "2_way_match" && "2-Way Match (Invoice ↔ PO)"}
                                  {matchingConfig.model === "3_way_match" && "3-Way Match (Invoice ↔ PO ↔ GR)"}
                                  {matchingConfig.model === "4_way_match" && "4-Way Match (+ Inspection)"}
                                  {matchingConfig.model === "contract_compliance" && "Contract Compliance"}
                                </Badge>
                              </div>
                              <div className="space-y-1">
                                <p className="text-xs text-muted-foreground">AI Features</p>
                                <div className="flex flex-wrap gap-1">
                                  {matchingConfig.aiFeatures.uomConversion && (
                                    <Badge variant="outline" className="text-xs gap-1">
                                      <Sparkles className="h-2.5 w-2.5" />
                                      UoM Conversion
                                    </Badge>
                                  )}
                                  {matchingConfig.aiFeatures.fuzzyMatch && (
                                    <Badge variant="outline" className="text-xs gap-1">
                                      <Sparkles className="h-2.5 w-2.5" />
                                      Fuzzy Match ({matchingConfig.aiFeatures.fuzzyConfidence}%)
                                    </Badge>
                                  )}
                                  {!matchingConfig.aiFeatures.uomConversion && !matchingConfig.aiFeatures.fuzzyMatch && (
                                    <span className="text-xs text-muted-foreground">None enabled</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-3 text-sm">
                            <div>
                              <p className="text-xs text-muted-foreground">Price Over Tolerance</p>
                              <p className="font-medium">${matchingConfig.tolerances.priceAmountOver || "∞"} / {matchingConfig.tolerances.pricePercentOver || "∞"}%</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Qty Over Tolerance</p>
                              <p className="font-medium">{matchingConfig.tolerances.quantityOver || "∞"}{matchingConfig.tolerances.quantityUnit === "percent" ? "%" : " units"}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Smart Wait</p>
                              <p className="font-medium">{matchingConfig.smartWait.enabled ? `${matchingConfig.smartWait.pollingDays} days` : "Disabled"}</p>
                            </div>
                          </div>
                        </div>
                      ) : selectedType === "auto_approval" ? (
                        <div className="space-y-3">
                          <div>
                            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Actions</p>
                            <div className="space-y-1">
                              {actions.filter(a => a.type).map((a, i) => (
                                <p key={a.id} className="text-sm">
                                  {i > 0 && <span className="text-muted-foreground">AND </span>}
                                  <span className="font-medium">
                                    {actionOptions.auto_approval.find(o => o.value === a.type)?.label}
                                  </span>
                                </p>
                              ))}
                            </div>
                          </div>
                          {actions.some(a => a.type === "approve") && (
                            <div className="border-l-2 border-green-500 pl-3 space-y-2">
                              <p className="text-xs font-medium text-green-700 dark:text-green-400 uppercase tracking-wide">Touchless Execution</p>
                              <div className="grid grid-cols-3 gap-2 text-sm">
                                <div>
                                  <p className="text-xs text-muted-foreground">Safety Cap</p>
                                  <p className="font-medium">{touchlessConfig.maxAutoApprovalAmount ? `$${touchlessConfig.maxAutoApprovalAmount}` : "Unlimited"}</p>
                                </div>
                                <div>
                                  <p className="text-xs text-muted-foreground">Audit Rate</p>
                                  <p className="font-medium flex items-center gap-1">
                                    {touchlessConfig.auditSamplingRate}%
                                    {touchlessConfig.auditSamplingRate === 0 && <AlertTriangle className="h-3 w-3 text-amber-500" />}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-xs text-muted-foreground">ERP Sync</p>
                                  <p className="font-medium">{touchlessConfig.postingStrategy === "post_immediately" ? "Immediate" : `${touchlessConfig.holdDaysBuffer}d before due`}</p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div>
                          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Actions</p>
                          <div className="space-y-1">
                            {actions.filter(a => a.type).map((a, i) => {
                              const getRoleLabel = (roleType?: RoleType, roleValue?: string) => {
                                if (roleType === "specific_user" && roleValue) return roleValue;
                                if (roleType === "ap_specialist") return "AP Specialist Role";
                                if (roleType === "ap_manager") return "AP Manager Role";
                                return null;
                              };
                              const roleLabel = a.type === "route_internal_review" ? getRoleLabel(a.roleType, a.roleValue) : null;
                              const blockReasonLabel = a.type === "block_processing"
                                ? blockReasonOptions.find(o => o.value === a.blockReason)?.label
                                : null;
                              const assignedTo = (a.type === "block_processing" || a.type === "flag_for_review") ? (a.roleValue || null) : null;
                              const notifyRecipient = a.type === "trigger_notification" ? (a.roleValue || null) : null;
                              let flagReviewExceptionText: string | null = null;
                              if (a.type === "flag_for_review" && selectedType === "validation") {
                                const mode = flagReviewAutoDetectAvailable ? (a.subStatusMode || "auto") : "custom";
                                if (mode === "auto") {
                                  const singleCondition = getAllConditionsFromGroup(conditionGroups)[0];
                                  const autoKey = mapConditionToFlagReviewException(singleCondition?.field, singleCondition?.operator);
                                  const autoExc = getFlagReviewException(autoKey);
                                  flagReviewExceptionText = autoExc ? `Auto-detect reason: ${autoExc.label}` : null;
                                } else {
                                  const customExc = getFlagReviewException(a.customSubStatus);
                                  flagReviewExceptionText = customExc ? customExc.label : null;
                                }
                              }
                              
                              return (
                                <div key={a.id} className="text-sm">
                                  <p>
                                    {i > 0 && <span className="text-muted-foreground">AND </span>}
                                    <span className="font-medium">
                                      {actionOptions[selectedType].find(o => o.value === a.type)?.label}
                                    </span>
                                    {roleLabel && <span className="text-muted-foreground"> → {roleLabel}</span>}
                                    {blockReasonLabel && <span className="text-muted-foreground"> → {blockReasonLabel}</span>}
                                    {a.type === "flag_for_review" && flagReviewExceptionText && (
                                      <span className="text-muted-foreground" data-testid={`text-preview-flag-exception-${a.id}`}> → {flagReviewExceptionText}</span>
                                    )}
                                    {a.type === "flag_for_review" && assignedTo && (
                                      <span className="text-muted-foreground" data-testid={`text-preview-flag-assignee-${a.id}`}> → Assigned to: {assignedTo}</span>
                                    )}
                                    {a.type === "trigger_notification" && notifyRecipient && (
                                      <span className="text-muted-foreground" data-testid={`text-preview-notify-recipient-${a.id}`}> → {notifyRecipient}</span>
                                    )}
                                    {a.type !== "route_internal_review" && a.type !== "block_processing" && a.type !== "flag_for_review" && a.type !== "trigger_notification" && a.value && (
                                      <span className="text-muted-foreground"> → {a.value}</span>
                                    )}
                                  </p>
                                  {a.type === "block_processing" && assignedTo && (
                                    <p className="text-xs text-muted-foreground" data-testid={`text-preview-block-assignee-${a.id}`}>
                                      Assigned to: {assignedTo}
                                    </p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                          {selectedType === "validation" && actions.some(a => a.type === "reject_return_vendor") && (
                            <div className="mt-3 space-y-3 border-l-2 border-red-300 dark:border-red-700 pl-3" data-testid="preview-reject-return-vendor">
                              <div>
                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Email Subject</p>
                                <p className="text-sm" data-testid="text-preview-email-subject">{"Document {Document_Number} returned for correction"}</p>
                              </div>
                              <div>
                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Supplier Rejection Message</p>
                                <p className="text-sm" data-testid="text-preview-rejection-message">
                                  {actions.find(a => a.type === "reject_return_vendor")?.value || "Your document {Document_Number} was rejected because it failed our validation checks: {Rule_Description}."}
                                </p>
                              </div>
                              <div className="flex items-start gap-2 p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                                <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                                <div>
                                  <p className="text-sm font-medium text-amber-800 dark:text-amber-300">Supplier Contact Required</p>
                                  <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
                                    This action sends the rejection email to all active supplier contacts with contact type "AR Clerk". If no active AR Clerk contact exists for the supplier, the email cannot be sent and fallback handling will be applied.
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-start gap-2 p-2 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800">
                                <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400 mt-0.5 shrink-0" />
                                <div>
                                  <p className="text-sm font-medium text-red-800 dark:text-red-300">Status Impact</p>
                                  <p className="text-xs text-red-700 dark:text-red-400 mt-0.5">
                                    Document will be moved to <span className="font-semibold">"Rejected"</span> &gt; <span className="font-semibold">"Returned to Supplier"</span>. An automated email will be sent to the Supplier.
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {testResult.matchCount !== null && (
                      <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 p-2 rounded">
                        <FlaskConical className="h-4 w-4" />
                        <span>Would trigger on <strong>{testResult.matchCount}</strong> documents (last 30 days)</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogStep("build")} data-testid="button-edit-rule">
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Edit
                </Button>
                <Button 
                  onClick={handleSaveRule} 
                  disabled={
                    selectedType === "validation" && (
                      actions.some(a => a.type === "reject_return_vendor" && (!a.value || a.value.trim() === "")) ||
                      actions.some(a => a.type === "block_processing" && (
                        !a.blockReason || !(a.value || "").trim() || !a.roleValue ||
                        (a.roleType !== "specific_user" && a.roleType !== "user_group")
                      )) ||
                      actions.some(a => a.type === "flag_for_review" && (
                        !a.roleValue ||
                        (a.roleType !== "specific_user" && a.roleType !== "user_group") ||
                        !isFlagReviewExceptionSelected(a)
                      )) ||
                      actions.some(a => a.type === "trigger_notification" && (
                        !a.roleValue ||
                        (a.roleType !== "specific_user" && a.roleType !== "user_group")
                      )) ||
                      actions.some(a => a.type === "route_internal_review" && (
                        !a.roleType || 
                        (a.roleType === "specific_user" && !a.roleValue)
                      ))
                    )
                  }
                  data-testid="button-save-rule"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  {editingRuleId ? "Save Changes" : "Save Rule"}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
      {viewMode === "card" ? (
        <div className="space-y-4">
          {activeCategory === "all" ? (
            // "All Rules" view - Stacked Phase Sections with collapsible headers
            (<DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              {phaseDefinitions.map(phaseDef => {
                const phaseRules = filteredRulesByPhase[phaseDef.phase] || [];
                const isCollapsed = collapsedPhases.has(phaseDef.phase);
                const cardDragDisabled = !canReorderRules || isDragDisabled || phaseRules.length < 2;
                const cardDragReason = !canReorderRules
                  ? "You do not have permission to reorder business rules."
                  : isDragDisabled
                    ? "Clear filters to reorder rules."
                    : undefined;
                
                return (
                  <div key={phaseDef.phase} className="border rounded-md overflow-hidden bg-background">
                    {/* Phase Header - Clickable Accordion */}
                    <button
                      onClick={() => togglePhaseCollapse(phaseDef.phase)}
                      className="w-full flex items-center justify-between gap-2 px-4 py-3 bg-muted/50 hover:bg-muted/70 transition-colors text-left"
                      data-testid={`button-toggle-phase-${phaseDef.phase}`}
                    >
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs font-semibold">
                          {phaseDef.phase}
                        </Badge>
                        <span className="font-medium text-sm">{phaseDef.label}</span>
                        <Badge variant="secondary" className="text-xs">
                          {phaseRules.length} {phaseRules.length === 1 ? 'rule' : 'rules'}
                        </Badge>
                      </div>
                      <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${isCollapsed ? '-rotate-90' : ''}`} />
                    </button>
                    
                    {/* Phase Content - Collapsible */}
                    {!isCollapsed && (
                      <div className="p-6">
                        {phaseRules.length > 0 ? (
                          <SortableContext
                            items={phaseRules.map(r => r.id)}
                            strategy={rectSortingStrategy}
                          >
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                              {phaseRules.map(rule => (
                                <SortableRuleCardWrapper
                                  key={rule.id}
                                  id={rule.id}
                                  disabled={cardDragDisabled}
                                >
                                  {(dragHandleProps) => (
                                    <BusinessRuleCard 
                                      executionOrder={executionOrderById.get(rule.id)}
                                      showDragHandle={true}
                                      dragHandleProps={dragHandleProps}
                                      dragDisabled={cardDragDisabled}
                                      dragDisabledReason={cardDragReason}
                                      name={rule.name}
                                      description={rule.description}
                                      ruleType={rule.ruleType}
                                      isActive={rule.isActive}
                                      aiGenerated={rule.aiGenerated}
                                      priority={rule.priority}
                                      isSystemRule={rule.isSystemRule}
                                      stopProcessing={rule.stopProcessing}
                                      scope={rule.scope}
                                      specializedSettings={rule.specializedSettings}
                                      isInherited={isFilteringBySpecificEntity && (!rule.scope || rule.scope.type === "global")}
                                      performance={{
                                        invoicesProcessed: rule.metricsCount || 0,
                                        timesSaved: `~${Math.floor((rule.metricsCount || 0) * 0.05) + 2} hours/month`
                                      }}
                                      onToggle={(active) => toggleRule(rule.id, active)}
                                      onView={() => handleRowClick(rule)}
                                      onEdit={() => openEditDialog(rule)}
                                      onDelete={() => handleDeleteClick(rule)}
                                      hidePhase={true}
                                    />
                                  )}
                                </SortableRuleCardWrapper>
                              ))}
                            </div>
                          </SortableContext>
                        ) : (
                          <div className="border-2 border-dashed border-muted-foreground/30 rounded-md p-8 text-center">
                            <p className="text-muted-foreground text-sm italic">No rules configured for this phase.</p>
                            {hasAction("business-rules", "create") && (
                              <Button
                                variant="outline"
                                size="sm"
                                className="mt-3"
                                onClick={openDialog}
                                data-testid={`button-create-rule-phase-${phaseDef.phase}`}
                              >
                                <Plus className="h-4 w-4 mr-1" />
                                Add Rule
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
              {/* System Safety Nets Section */}
              {filteredRules.filter(r => r.isSystemRule).length > 0 && (
                <div className="border rounded-md overflow-hidden">
                  {/* System Section Header */}
                  <button
                    onClick={() => togglePhaseCollapse("system")}
                    className="w-full flex items-center justify-between gap-2 px-4 py-3 bg-slate-100 dark:bg-slate-900/50 hover:bg-slate-200 dark:hover:bg-slate-800/50 transition-colors text-left"
                    data-testid="button-toggle-system-safety-nets"
                  >
                    <div className="flex items-center gap-2">
                      <Lock className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                      <span className="font-medium text-sm">System Safety Nets</span>
                      <Badge variant="secondary" className="text-xs bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        {filteredRules.filter(r => r.isSystemRule).length} {filteredRules.filter(r => r.isSystemRule).length === 1 ? 'rule' : 'rules'}
                      </Badge>
                    </div>
                    <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${collapsedPhases.has("system") ? '-rotate-90' : ''}`} />
                  </button>
                  
                  {/* System Rules Content */}
                  {!collapsedPhases.has("system") && (
                    <div className="p-6 bg-gray-50 dark:bg-gray-900/30">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredRules.filter(r => r.isSystemRule).map(rule => (
                          <BusinessRuleCard 
                            key={rule.id}
                            name={rule.name}
                            description={rule.description}
                            ruleType={rule.ruleType}
                            isActive={rule.isActive}
                            aiGenerated={rule.aiGenerated}
                            priority={rule.priority}
                            isSystemRule={rule.isSystemRule}
                            stopProcessing={rule.stopProcessing}
                            scope={rule.scope}
                            specializedSettings={rule.specializedSettings}
                            isInherited={isFilteringBySpecificEntity && (!rule.scope || rule.scope.type === "global")}
                            performance={{
                              invoicesProcessed: rule.metricsCount || 0,
                              timesSaved: `~${Math.floor((rule.metricsCount || 0) * 0.05) + 2} hours/month`
                            }}
                            onToggle={(active) => toggleRule(rule.id, active)}
                            onView={() => handleRowClick(rule)}
                            hidePhase={true}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </DndContext>)
          ) : (
            // Specific category selected - Show only that phase's cards without accordion headers
            (<div className="space-y-4">
              {visibleCustomRules.length > 0 ? (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={visibleCustomRules.map(r => r.id)}
                    strategy={rectSortingStrategy}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      {visibleCustomRules.map(rule => {
                        const cardDragDisabled = !canReorderRules || isDragDisabled || visibleCustomRules.length < 2;
                        const cardDragReason = !canReorderRules
                          ? "You do not have permission to reorder business rules."
                          : isDragDisabled
                            ? "Clear filters to reorder rules."
                            : undefined;
                        return (
                          <SortableRuleCardWrapper
                            key={rule.id}
                            id={rule.id}
                            disabled={cardDragDisabled}
                          >
                            {(dragHandleProps) => (
                              <BusinessRuleCard 
                                executionOrder={executionOrderById.get(rule.id)}
                                showDragHandle={true}
                                dragHandleProps={dragHandleProps}
                                dragDisabled={cardDragDisabled}
                                dragDisabledReason={cardDragReason}
                                name={rule.name}
                                description={rule.description}
                                ruleType={rule.ruleType}
                                isActive={rule.isActive}
                                aiGenerated={rule.aiGenerated}
                                priority={rule.priority}
                                isSystemRule={rule.isSystemRule}
                                stopProcessing={rule.stopProcessing}
                                scope={rule.scope}
                                specializedSettings={rule.specializedSettings}
                                isInherited={isFilteringBySpecificEntity && (!rule.scope || rule.scope.type === "global")}
                                performance={{
                                  invoicesProcessed: rule.metricsCount || 0,
                                  timesSaved: `~${Math.floor((rule.metricsCount || 0) * 0.05) + 2} hours/month`
                                }}
                                onToggle={(active) => toggleRule(rule.id, active)}
                                onView={() => handleRowClick(rule)}
                                onEdit={() => openEditDialog(rule)}
                                onDelete={() => handleDeleteClick(rule)}
                              />
                            )}
                          </SortableRuleCardWrapper>
                        );
                      })}
                    </div>
                  </SortableContext>
                </DndContext>
              ) : (
                <Card className="border-dashed">
                  <CardContent className="p-8 text-center">
                    <GitBranch className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
                    <p className="text-muted-foreground">No rules in this category</p>
                    <p className="text-xs text-muted-foreground mt-1">Create rules to automate your specific business workflows</p>
                    <Button className="mt-4" onClick={openDialog} data-testid="button-create-first-rule">
                      <Plus className="h-4 w-4 mr-2" />
                      Create Rule
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>)
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Custom Rules Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-600" />
              <h2 className="font-semibold">Custom Rules</h2>
              <Badge variant="secondary" className="bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400">
                {filteredRules.filter(r => !r.isSystemRule).length}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground -mt-1">
              Rules configured for your specific business logic and automation requirements.
            </p>
            {visibleCustomRules.length > 0 ? (
              isDragDisabled ? (
                // When filters are active, render a simple table without DnD
                (<div className="border rounded-md bg-background">
                  <div className="px-4 py-2 bg-muted/50 border-b text-xs text-muted-foreground flex items-center gap-2">
                    <GripVertical className="h-3 w-3" />
                    Clear search and filters to enable drag-and-drop reordering
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-10">
                          <Checkbox
                            checked={selectedRules.size > 0 && selectedRules.size === visibleCustomRules.length}
                            onCheckedChange={selectAllRules}
                            data-testid="checkbox-select-all"
                          />
                        </TableHead>
                        <TableHead className="w-10 text-[14px]">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="flex items-center justify-center cursor-help">
                                <Workflow className="h-4 w-4" />
                              </div>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="text-xs font-medium">Execution Logic</p>
                              <p className="text-xs text-muted-foreground">Indicates if the system continues to the next rule or stops after a match.</p>
                            </TooltipContent>
                          </Tooltip>
                        </TableHead>
                        <TableHead className="w-12 text-[14px]">
                          <button type="button" className="flex items-center hover:bg-muted/50 rounded px-1 -mx-1" onClick={() => handleSort("priority")} data-testid="button-sort-priority">
                            # {getSortIcon("priority")}
                          </button>
                        </TableHead>
                        <TableHead className="text-[14px]">
                          <button type="button" className="flex items-center hover:bg-muted/50 rounded px-1 -mx-1" onClick={() => handleSort("name")} data-testid="button-sort-name">
                            Rule Name {getSortIcon("name")}
                          </button>
                        </TableHead>
                        <TableHead className="w-28 text-[14px]">Scope</TableHead>
                        <TableHead className="text-[14px]">Type</TableHead>
                        <TableHead className="hidden lg:table-cell text-[14px]">Condition Summary</TableHead>
                        <TableHead className="hidden md:table-cell text-[14px]">Metrics</TableHead>
                        <TableHead className="w-24 text-[14px]">
                          <button type="button" className="flex items-center hover:bg-muted/50 rounded px-1 -mx-1" onClick={() => handleSort("status")} data-testid="button-sort-status">
                            Status {getSortIcon("status")}
                          </button>
                        </TableHead>
                        <TableHead className="w-24 text-[14px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {visibleCustomRules.map((rule, index) => (
                        <StaticRow
                          rowIndex={executionOrderById.get(rule.id) ?? index + 1}
                          key={rule.id}
                          rule={rule}
                          isSelected={selectedRules.has(rule.id)}
                          onToggleSelection={() => toggleRuleSelection(rule.id)}
                          onToggleRule={(active) => toggleRule(rule.id, active)}
                          onView={() => handleRowClick(rule)}
                          onEdit={() => openEditDialog(rule)}
                          onDelete={() => handleDeleteClick(rule)}
                          ruleTypeConfig={ruleTypeConfig}
                          scopeFilter={scopeFilter}
                          isLast={index === visibleCustomRules.length - 1}
                          onToggleStopProcessing={toggleStopProcessing}
                        />
                      ))}
                    </TableBody>
                  </Table>
                </div>)
              ) : activeCategory === "all" ? (
                // "All Rules" view - Single Master Table with phase dividers
                (<DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <div className="border rounded-md bg-background overflow-hidden">
                    <Table className="table-fixed w-full">
                      <colgroup>
                        <col className="w-10" />
                        <col className="w-12" />
                        <col className="w-16" />
                        <col style={{ width: '18%' }} />
                        <col className="w-24" />
                        <col className="w-28" />
                        <col style={{ width: '28%' }} />
                        <col style={{ width: '12%' }} />
                        <col className="w-20" />
                        <col className="w-20" />
                      </colgroup>
                      <TableHeader>
                        <TableRow className="bg-muted/30">
                          <TableHead className="align-middle">
                            <Checkbox
                              checked={(() => {
                                const allPhaseRules = phaseDefinitions.flatMap(pd => filteredRulesByPhase[pd.phase] || []);
                                return selectedRules.size > 0 && allPhaseRules.every(r => selectedRules.has(r.id));
                              })()}
                              onCheckedChange={(checked) => {
                                const allPhaseRules = phaseDefinitions.flatMap(pd => filteredRulesByPhase[pd.phase] || []);
                                if (checked) {
                                  setSelectedRules(new Set(allPhaseRules.map(r => r.id)));
                                } else {
                                  setSelectedRules(new Set());
                                }
                              }}
                              data-testid="checkbox-select-all-master"
                            />
                          </TableHead>
                          <TableHead className="align-middle text-[14px]">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="flex items-center gap-1 cursor-help">
                                  <Workflow className="h-4 w-4" />
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p className="text-xs font-medium">Execution Logic</p>
                                <p className="text-xs text-muted-foreground">Indicates if the system continues to the next rule or stops after a match.</p>
                              </TooltipContent>
                            </Tooltip>
                          </TableHead>
                          <TableHead className="align-middle text-[14px]">
                            <button type="button" className="flex items-center hover:bg-muted/50 rounded px-1 -mx-1" onClick={() => handleSort("priority")} data-testid="button-sort-priority-master">
                              # {getSortIcon("priority")}
                            </button>
                          </TableHead>
                          <TableHead className="align-middle text-[14px]">
                            <button type="button" className="flex items-center hover:bg-muted/50 rounded px-1 -mx-1" onClick={() => handleSort("name")} data-testid="button-sort-name-master">
                              Rule Name {getSortIcon("name")}
                            </button>
                          </TableHead>
                          <TableHead className="align-middle text-[14px]">Scope</TableHead>
                          <TableHead className="align-middle text-[14px]">Type</TableHead>
                          <TableHead className="align-middle text-[14px] hidden lg:table-cell">Condition Summary</TableHead>
                          <TableHead className="align-middle text-[14px] hidden md:table-cell">Metrics</TableHead>
                          <TableHead className="align-middle text-[14px]">
                            <button type="button" className="flex items-center hover:bg-muted/50 rounded px-1 -mx-1" onClick={() => handleSort("status")} data-testid="button-sort-status-master">
                              Status {getSortIcon("status")}
                            </button>
                          </TableHead>
                          <TableHead className="align-middle text-[14px]">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {phaseDefinitions.map(phaseDef => {
                          const phaseRules = filteredRulesByPhase[phaseDef.phase] || [];
                          if (phaseRules.length === 0) return null;
                          
                          return (
                            <SortableContext
                              key={phaseDef.phase}
                              items={phaseRules.map(r => r.id)}
                              strategy={verticalListSortingStrategy}
                            >
                              {/* Phase Divider Row */}
                              <TableRow className="bg-muted/50 hover:bg-muted/50">
                                <TableCell colSpan={10} className="py-2 px-4">
                                  <div className="flex items-center gap-2">
                                    <Badge variant="outline" className="text-xs font-semibold">
                                      {phaseDef.phase}
                                    </Badge>
                                    <span className="font-medium text-sm">{phaseDef.label}</span>
                                    <Badge variant="secondary" className="ml-auto text-xs">
                                      {phaseRules.length} {phaseRules.length === 1 ? 'rule' : 'rules'}
                                    </Badge>
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <span className="text-xs text-muted-foreground cursor-help flex items-center gap-1">
                                          <GripVertical className="h-3 w-3" />
                                          Reorder within phase
                                        </span>
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        <p className="text-xs">Drag rules to reorder within this phase only.</p>
                                      </TooltipContent>
                                    </Tooltip>
                                  </div>
                                </TableCell>
                              </TableRow>
                              {/* Phase Rules */}
                              {phaseRules.map((rule, index) => (
                                <SortableRow
                                  key={rule.id}
                                  rowIndex={executionOrderById.get(rule.id) ?? index + 1}
                                  rule={rule}
                                  isSelected={selectedRules.has(rule.id)}
                                  onToggleSelection={() => toggleRuleSelection(rule.id)}
                                  onToggleRule={(active) => toggleRule(rule.id, active)}
                                  onView={() => handleRowClick(rule)}
                                  onEdit={() => openEditDialog(rule)}
                                  onDelete={() => handleDeleteClick(rule)}
                                  ruleTypeConfig={ruleTypeConfig}
                                  dragDisabled={false}
                                  scopeFilter={scopeFilter}
                                  isLast={index === phaseRules.length - 1}
                                  onToggleStopProcessing={toggleStopProcessing}
                                />
                              ))}
                            </SortableContext>
                          );
                        })}
                        
                        {/* System Safety Nets Section */}
                        {filteredRules.filter(r => r.isSystemRule).length > 0 && (
                          <>
                            <TableRow className="bg-slate-100 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800/50">
                              <TableCell colSpan={10} className="py-2 px-4">
                                <div className="flex items-center gap-2">
                                  <Lock className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                                  <span className="font-medium text-sm text-slate-700 dark:text-slate-300">System Safety Nets</span>
                                  <span className="text-xs text-slate-500 dark:text-slate-400">(Always enforced last)</span>
                                  <Badge variant="secondary" className="ml-auto text-xs bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400">
                                    {filteredRules.filter(r => r.isSystemRule).length} {filteredRules.filter(r => r.isSystemRule).length === 1 ? 'rule' : 'rules'}
                                  </Badge>
                                </div>
                              </TableCell>
                            </TableRow>
                            {filteredRules.filter(r => r.isSystemRule).map((rule) => {
                              const typeConfig = ruleTypeConfig[rule.ruleType];
                              const isInherited = !scopeFilter.includes("all") && 
                                !scopeFilter.includes("global") && 
                                (rule.scope?.type === "global" || !rule.scope);
                              
                              return (
                                <TableRow 
                                  key={rule.id} 
                                  className="bg-gray-50 dark:bg-gray-900/50 align-middle"
                                  data-testid={`row-system-rule-${rule.id}`}
                                >
                                  <TableCell className="align-middle">
                                    <div className="w-4" />
                                  </TableCell>
                                  <TableCell className="align-middle">
                                    <div className="flex items-center justify-center">
                                      <Lock className="h-4 w-4 text-slate-400" />
                                    </div>
                                  </TableCell>
                                  <TableCell className="align-middle">
                                    <div className="flex items-center justify-center">
                                      <span className="text-sm text-muted-foreground/50">—</span>
                                    </div>
                                  </TableCell>
                                  <TableCell className="align-middle">
                                    <div className="flex items-center gap-2">
                                      <button
                                        onClick={() => handleRowClick(rule)}
                                        className="font-medium text-left hover:text-primary hover:underline transition-colors truncate"
                                        data-testid={`button-view-system-rule-name-${rule.id}`}
                                      >
                                        {rule.name}
                                      </button>
                                      {rule.aiGenerated && (
                                        <Badge variant="outline" className="gap-1 text-xs shrink-0">
                                          <Sparkles className="h-3 w-3" />
                                          AI
                                        </Badge>
                                      )}
                                      {isInherited && (
                                        <Badge variant="outline" className="gap-1 text-xs bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800 shrink-0">
                                          <Lock className="h-3 w-3" />
                                          Inherited
                                        </Badge>
                                      )}
                                    </div>
                                  </TableCell>
                                  <TableCell className="align-middle">
                                    {rule.scope?.type === "global" || !rule.scope ? (
                                      <div className="flex items-center gap-1.5 text-muted-foreground">
                                        <Globe className="h-3.5 w-3.5" />
                                        <span className="text-sm">Global</span>
                                      </div>
                                    ) : (
                                      <span className="text-sm">{rule.scope.companyCodes[0]}</span>
                                    )}
                                  </TableCell>
                                  <TableCell className="align-middle">
                                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium ${typeConfig?.color || 'bg-slate-100 text-slate-700'}`}>
                                      {typeConfig?.label || rule.ruleType}
                                    </span>
                                  </TableCell>
                                  <TableCell className="hidden lg:table-cell align-middle">
                                    <span className="text-sm text-muted-foreground line-clamp-2">
                                      {rule.conditionSummary || <em className="text-gray-400 dark:text-gray-500">No specific conditions set</em>}
                                    </span>
                                  </TableCell>
                                  <TableCell className="hidden md:table-cell align-middle">
                                    <div className="flex flex-col gap-0.5">
                                      <span className="text-xs text-muted-foreground">
                                        {rule.metricsCount || 0} processed
                                      </span>
                                    </div>
                                  </TableCell>
                                  <TableCell className="align-middle">
                                    <Badge variant="secondary" className="gap-1 text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                                      <Lock className="h-3 w-3" />
                                      System
                                    </Badge>
                                  </TableCell>
                                  <TableCell className="align-middle">
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground cursor-not-allowed opacity-50">
                                          <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        <p className="text-xs">System rules cannot be modified</p>
                                      </TooltipContent>
                                    </Tooltip>
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </DndContext>)
              ) : (
                // Filtered view (specific category) - flat list with full drag-and-drop
                (<DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <div className="border rounded-md bg-background">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-10">
                            <Checkbox
                              checked={selectedRules.size > 0 && selectedRules.size === visibleCustomRules.length}
                              onCheckedChange={selectAllRules}
                              data-testid="checkbox-select-all"
                            />
                          </TableHead>
                          <TableHead className="w-10 text-[14px]">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="flex items-center justify-center cursor-help">
                                  <Workflow className="h-4 w-4" />
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p className="text-xs font-medium">Execution Logic</p>
                                <p className="text-xs text-muted-foreground">Indicates if the system continues to the next rule or stops after a match.</p>
                              </TooltipContent>
                            </Tooltip>
                          </TableHead>
                          <TableHead className="w-12 text-[14px]">
                            <button type="button" className="flex items-center hover:bg-muted/50 rounded px-1 -mx-1" onClick={() => handleSort("priority")} data-testid="button-sort-priority-filtered">
                              # {getSortIcon("priority")}
                            </button>
                          </TableHead>
                          <TableHead className="text-[14px]">
                            <button type="button" className="flex items-center hover:bg-muted/50 rounded px-1 -mx-1" onClick={() => handleSort("name")} data-testid="button-sort-name-filtered">
                              Rule Name {getSortIcon("name")}
                            </button>
                          </TableHead>
                          <TableHead className="w-28 text-[14px]">Scope</TableHead>
                          <TableHead className="text-[14px]">Type</TableHead>
                          <TableHead className="hidden lg:table-cell text-[14px]">Condition Summary</TableHead>
                          <TableHead className="hidden md:table-cell text-[14px]">Metrics</TableHead>
                          <TableHead className="w-24 text-[14px]">
                            <button type="button" className="flex items-center hover:bg-muted/50 rounded px-1 -mx-1" onClick={() => handleSort("status")} data-testid="button-sort-status-filtered">
                              Status {getSortIcon("status")}
                            </button>
                          </TableHead>
                          <TableHead className="w-24 text-[14px]">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <SortableContext
                        items={visibleCustomRules.map(r => r.id)}
                        strategy={verticalListSortingStrategy}
                      >
                        <TableBody>
                          {visibleCustomRules.map((rule, index) => (
                            <SortableRow
                              key={rule.id}
                              rowIndex={executionOrderById.get(rule.id) ?? index + 1}
                              rule={rule}
                              isSelected={selectedRules.has(rule.id)}
                              onToggleSelection={() => toggleRuleSelection(rule.id)}
                              onToggleRule={(active) => toggleRule(rule.id, active)}
                              onView={() => handleRowClick(rule)}
                              onEdit={() => openEditDialog(rule)}
                              onDelete={() => handleDeleteClick(rule)}
                              ruleTypeConfig={ruleTypeConfig}
                              dragDisabled={false}
                              scopeFilter={scopeFilter}
                              isLast={index === visibleCustomRules.length - 1}
                              onToggleStopProcessing={toggleStopProcessing}
                            />
                          ))}
                        </TableBody>
                      </SortableContext>
                    </Table>
                  </div>
                </DndContext>)
              )
            ) : (
              <Card className="border-dashed">
                <CardContent className="p-8 text-center">
                  <GitBranch className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
                  <p className="text-muted-foreground">No custom rules yet</p>
                  <p className="text-xs text-muted-foreground mt-1">Create rules to automate your specific business workflows</p>
                  <Button className="mt-4" onClick={openDialog} data-testid="button-create-first-rule-list">
                    <Plus className="h-4 w-4 mr-2" />
                    Create your first Custom Rule
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
      {/* Bulk Delete Confirmation Dialog */}
      <AlertDialog open={showBulkDeleteConfirm} onOpenChange={setShowBulkDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {selectedRules.size} Rule{selectedRules.size > 1 ? 's' : ''}?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The selected rules will be permanently deleted and will no longer process documents.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-bulk-delete">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                bulkDelete();
                setShowBulkDeleteConfirm(false);
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-bulk-delete"
            >
              Delete Rules
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {/* Reorder Confirmation Dialog */}
      <AlertDialog open={showReorderConfirm} onOpenChange={handleReorderDialogChange}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Priority Changes</AlertDialogTitle>
            <AlertDialogDescription>
              You've reordered the rules. This will update the priority numbers based on the new order. 
              Rules with lower priority numbers are evaluated first.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={cancelReorder} data-testid="button-cancel-reorder">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction onClick={confirmReorder} data-testid="button-confirm-reorder">
              Confirm Order
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      {/* Single Rule Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Rule?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{ruleToDelete?.name}"? This action cannot be undone. 
              The rule will be permanently removed and will no longer process documents.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete-rule">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDeleteRule}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete-rule"
            >
              Delete Rule
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      {/* Rule Details Slide-Over Drawer */}
      <Sheet open={isDrawerOpen} onOpenChange={(open) => { if (!open) { closeRuleDrawer(); } else { setIsDrawerOpen(open); } }}>
        <SheetContent side="right" className="w-full sm:max-w-4xl overflow-y-auto">
          {selectedRule && (
            <>
              <SheetHeader className="mb-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge className={ruleTypeConfig[selectedRule.ruleType]?.color || "bg-muted"}>
                      {ruleTypeConfig[selectedRule.ruleType]?.label || selectedRule.ruleType}
                    </Badge>
                    {selectedRule.isSystemRule && (
                      <Badge variant="outline" className="text-xs">System Rule</Badge>
                    )}
                    {selectedRule.aiGenerated && (
                      <Badge variant="outline" className="text-xs gap-1">
                        <Sparkles className="h-3 w-3" />
                        AI
                      </Badge>
                    )}
                  </div>
                  {drawerMode === "view" && !selectedRule.isSystemRule && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => { const r = selectedRule; closeRuleDrawer(); openEditDialog(r); }}
                      data-testid="button-drawer-edit-mode"
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                  )}
                  {drawerMode === "edit" && (
                    <Badge variant="secondary" className="text-xs">Editing</Badge>
                  )}
                </div>
                <SheetTitle className="text-xl">{drawerMode === "view" ? selectedRule.name : editedRuleName}</SheetTitle>
                <SheetDescription>{drawerMode === "view" ? selectedRule.description : editedRuleDescription}</SheetDescription>
              </SheetHeader>
              
              {/* Drawer Tabs */}
              <Tabs value={drawerTab} onValueChange={(v) => setDrawerTab(v as "config" | "audit")} className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-4">
                  <TabsTrigger value="config" data-testid="tab-rule-config">Configuration</TabsTrigger>
                  <TabsTrigger value="audit" data-testid="tab-rule-audit">Audit History</TabsTrigger>
                </TabsList>
                
                {/* Configuration Tab */}
                {drawerTab === "config" && (
                  <div className="space-y-6">
                    {/* Basic Info Section */}
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="edit-rule-name">Rule Name</Label>
                        {drawerMode === "view" ? (
                          <p className="text-sm p-2 bg-muted/50 rounded-md">{selectedRule.name}</p>
                        ) : (
                          <Input
                            id="edit-rule-name"
                            value={editedRuleName}
                            onChange={(e) => setEditedRuleName(e.target.value)}
                            data-testid="input-edit-rule-name"
                          />
                        )}
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="edit-rule-description">Description</Label>
                        {drawerMode === "view" ? (
                          <p className="text-sm p-2 bg-muted/50 rounded-md">{selectedRule.description}</p>
                        ) : (
                          <Textarea
                            id="edit-rule-description"
                            value={editedRuleDescription}
                            onChange={(e) => setEditedRuleDescription(e.target.value)}
                            rows={3}
                            data-testid="input-edit-rule-description"
                          />
                        )}
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="edit-rule-active">Active Status</Label>
                          <p className="text-xs text-muted-foreground">Enable or disable this rule</p>
                        </div>
                        <Switch
                          id="edit-rule-active"
                          checked={drawerMode === "view" ? selectedRule.isActive : editedRuleActive}
                          onCheckedChange={setEditedRuleActive}
                          disabled={drawerMode === "view"}
                          data-testid="switch-edit-rule-active"
                        />
                      </div>
                    </div>
                    
                    <Separator />
                    
                    {/* Conditions Section */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label>IF (Conditions)</Label>
                        {drawerMode === "edit" && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => addDrawerCondition("root")}
                            data-testid="button-drawer-add-condition"
                          >
                            <Plus className="h-4 w-4 mr-1" />
                            Add Condition
                          </Button>
                        )}
                      </div>
                      
                      {drawerMode === "view" ? (
                        <div className="p-3 bg-muted/50 rounded-md">
                          <p className="text-sm text-muted-foreground">
                            {selectedRule.conditionSummary || "No conditions configured"}
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3 p-3 bg-muted/30 rounded-md border">
                          {/* Group Combinator */}
                          <div className="flex items-center gap-2 mb-2">
                            <Select
                              value={editedConditionGroups.combinator}
                              onValueChange={(v: LogicOperator) => updateDrawerGroupCombinator("root", v)}
                            >
                              <SelectTrigger className="w-[140px] h-8 text-sm" data-testid="select-drawer-combinator">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="AND">Match ALL (AND)</SelectItem>
                                <SelectItem value="OR">Match ANY (OR)</SelectItem>
                              </SelectContent>
                            </Select>
                            <span className="text-xs text-muted-foreground">of the following</span>
                          </div>
                          
                          {/* Condition Rows */}
                          {editedConditionGroups.conditions.map((condition, index) => (
                            <div key={condition.id} className="flex items-center gap-2 flex-wrap">
                              {index > 0 && (
                                <Badge variant="outline" className="text-xs shrink-0">
                                  {editedConditionGroups.combinator}
                                </Badge>
                              )}
                              <Select
                                value={condition.field}
                                onValueChange={(v) => updateDrawerConditionField("root", condition.id, "field", v)}
                              >
                                <SelectTrigger className="w-[160px] h-8 text-sm" data-testid={`select-drawer-field-${index}`}>
                                  <SelectValue placeholder="Select field..." />
                                </SelectTrigger>
                                <SelectContent className="max-h-[300px]">
                                  {smartConditionLibrary.slice(0, 20).map(opt => (
                                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <Select
                                value={condition.operator}
                                onValueChange={(v) => updateDrawerConditionField("root", condition.id, "operator", v)}
                              >
                                <SelectTrigger className="w-[120px] h-8 text-sm" data-testid={`select-drawer-operator-${index}`}>
                                  <SelectValue placeholder="Operator" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="equals">equals</SelectItem>
                                  <SelectItem value="not_equals">not equals</SelectItem>
                                  <SelectItem value="greater_than">greater than</SelectItem>
                                  <SelectItem value="less_than">less than</SelectItem>
                                  <SelectItem value="contains">contains</SelectItem>
                                  <SelectItem value="gt_percent">&gt; %</SelectItem>
                                  <SelectItem value="gt_amount">&gt; $</SelectItem>
                                </SelectContent>
                              </Select>
                              <Input
                                value={condition.value}
                                onChange={(e) => updateDrawerConditionField("root", condition.id, "value", e.target.value)}
                                placeholder="Value"
                                className="w-[100px] h-8 text-sm"
                                data-testid={`input-drawer-value-${index}`}
                              />
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:text-destructive shrink-0"
                                onClick={() => removeDrawerCondition("root", condition.id)}
                                data-testid={`button-drawer-remove-condition-${index}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                          
                          {editedConditionGroups.conditions.length === 0 && (
                            <p className="text-sm text-muted-foreground text-center py-2">No conditions added yet</p>
                          )}
                        </div>
                      )}
                    </div>
                    
                    {/* Actions Section */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label>THEN (Actions)</Label>
                        {drawerMode === "edit" && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={addDrawerAction}
                            data-testid="button-drawer-add-action"
                          >
                            <Plus className="h-4 w-4 mr-1" />
                            Add Action
                          </Button>
                        )}
                      </div>
                      
                      {drawerMode === "view" ? (
                        <div className="space-y-2">
                          {selectedRule.actions.map((action, idx) => (
                            <div key={action.id || idx} className="p-2 bg-muted/50 rounded-md text-sm flex items-center gap-2">
                              <span className="font-medium capitalize">{action.type.replace(/_/g, " ")}</span>
                              {action.roleType && (
                                <Badge variant="outline" className="text-xs">{action.roleType.replace(/_/g, " ")}</Badge>
                              )}
                              {action.roleValue && <span className="text-muted-foreground">→ {action.roleValue}</span>}
                              {action.value && !action.roleValue && <span className="text-muted-foreground">: {action.value}</span>}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-3 p-3 bg-muted/30 rounded-md border">
                          {editedActions.map((action, index) => (
                            <div key={action.id} className="space-y-2">
                              <div className="flex items-center gap-2 flex-wrap">
                                <Select
                                  value={action.type}
                                  onValueChange={(v) => updateDrawerAction(action.id, "type", v)}
                                >
                                  <SelectTrigger className="w-[180px] h-8 text-sm" data-testid={`select-drawer-action-type-${index}`}>
                                    <SelectValue placeholder="Action type..." />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {selectedRule?.ruleType === "validation" && (
                                      <>
                                        <SelectItem value="flag_review">Flag for Review</SelectItem>
                                        <SelectItem value="block">Block Processing</SelectItem>
                                        <SelectItem value="create_exception">Create Exception</SelectItem>
                                        <SelectItem value="reject">Reject</SelectItem>
                                      </>
                                    )}
                                    {selectedRule?.ruleType === "exception" && (
                                      <>
                                        <SelectItem value="place_on_hold">Place on Hold</SelectItem>
                                        <SelectItem value="flag_fraud_review">Flag for Review</SelectItem>
                                        <SelectItem value="flag_compliance">Flag for Compliance</SelectItem>
                                        <SelectItem value="route">Route to Approver</SelectItem>
                                        <SelectItem value="create_exception">Create Exception</SelectItem>
                                        <SelectItem value="block">Block Processing</SelectItem>
                                        <SelectItem value="reject">Reject</SelectItem>
                                      </>
                                    )}
                                    {selectedRule?.ruleType === "matching" && (
                                      <>
                                        <SelectItem value="approve">Approve Match</SelectItem>
                                        <SelectItem value="create_exception">Create Exception</SelectItem>
                                        <SelectItem value="flag_review">Flag for Review</SelectItem>
                                        <SelectItem value="block">Block Processing</SelectItem>
                                      </>
                                    )}
                                    {selectedRule?.ruleType === "coding_allocation" && (
                                      <>
                                        <SelectItem value="assign_gl">Assign GL Code</SelectItem>
                                        <SelectItem value="assign_cost_center">Assign Cost Center</SelectItem>
                                        <SelectItem value="flag_review">Flag for Review</SelectItem>
                                        <SelectItem value="create_exception">Create Exception</SelectItem>
                                      </>
                                    )}
                                    {selectedRule?.ruleType === "auto_approval" && (
                                      <>
                                        <SelectItem value="approve">Auto-Approve</SelectItem>
                                        <SelectItem value="route">Route to Approver</SelectItem>
                                        <SelectItem value="flag_review">Flag for Review</SelectItem>
                                        <SelectItem value="block">Block Processing</SelectItem>
                                      </>
                                    )}
                                    {selectedRule?.ruleType === "routing" && (
                                      <>
                                        <SelectItem value="route">Route to Approver</SelectItem>
                                        <SelectItem value="escalate">Escalate</SelectItem>
                                        <SelectItem value="notify">Send Notification</SelectItem>
                                      </>
                                    )}
                                  </SelectContent>
                                </Select>
                                
                                {action.type === "route" && (
                                  <>
                                    <Select
                                      value={action.roleType || ""}
                                      onValueChange={(v) => updateDrawerAction(action.id, "roleType", v)}
                                    >
                                      <SelectTrigger className="w-[140px] h-8 text-sm" data-testid={`select-drawer-role-type-${index}`}>
                                        <SelectValue placeholder="Role type..." />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="user_role">User Role</SelectItem>
                                        <SelectItem value="hierarchy_relative">Hierarchy</SelectItem>
                                        <SelectItem value="specific_user">Specific User</SelectItem>
                                        <SelectItem value="user_group">User Group</SelectItem>
                                      </SelectContent>
                                    </Select>
                                    <Input
                                      value={action.roleValue || ""}
                                      onChange={(e) => updateDrawerAction(action.id, "roleValue", e.target.value)}
                                      placeholder="Approver name..."
                                      className="w-[140px] h-8 text-sm"
                                      data-testid={`input-drawer-role-value-${index}`}
                                    />
                                  </>
                                )}
                                
                                {(action.type === "assign_gl" || action.type === "assign_cost_center" || action.type === "create_exception") && (
                                  <Input
                                    value={action.value}
                                    onChange={(e) => updateDrawerAction(action.id, "value", e.target.value)}
                                    placeholder={action.type === "assign_gl" ? "GL Code..." : action.type === "assign_cost_center" ? "Cost Center..." : "Exception message..."}
                                    className="w-[160px] h-8 text-sm"
                                    data-testid={`input-drawer-action-value-${index}`}
                                  />
                                )}
                                
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-destructive hover:text-destructive shrink-0"
                                  onClick={() => removeDrawerAction(action.id)}
                                  data-testid={`button-drawer-remove-action-${index}`}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                              
                              {/* Assign Review To - for Flag for Review */}
                              {action.type === "flag_review" && (
                                <div className="ml-4 pl-4 border-l-2 border-muted-foreground/20 space-y-2">
                                  <Label className="text-xs text-muted-foreground">Assign Review To</Label>
                                  <div className="flex items-center gap-2">
                                    <Select
                                      value={action.roleType || "user_role"}
                                      onValueChange={(v) => updateDrawerAction(action.id, "roleType", v)}
                                    >
                                      <SelectTrigger className="w-[130px] h-8 text-sm" data-testid={`select-drawer-review-role-type-${index}`}>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="user_role">Role</SelectItem>
                                        <SelectItem value="specific_user">Specific User</SelectItem>
                                        <SelectItem value="user_group">User Group</SelectItem>
                                      </SelectContent>
                                    </Select>
                                    <Select
                                      value={action.roleValue || "ap_specialist"}
                                      onValueChange={(v) => updateDrawerAction(action.id, "roleValue", v)}
                                    >
                                      <SelectTrigger className="w-[150px] h-8 text-sm" data-testid={`select-drawer-review-role-value-${index}`}>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="ap_specialist">AP Specialist</SelectItem>
                                        <SelectItem value="ap_manager">AP Manager</SelectItem>
                                        <SelectItem value="approver">Approver</SelectItem>
                                        <SelectItem value="buyer">Buyer</SelectItem>
                                        <SelectItem value="mdm_specialist">MDM Specialist</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                </div>
                              )}
                              
                              {/* Place on Hold - hold reason selector */}
                              {action.type === "place_on_hold" && (
                                <div className="ml-4 pl-4 border-l-2 border-orange-300 dark:border-orange-700 space-y-3">
                                  <div className="space-y-2">
                                    <Label className="text-xs text-muted-foreground">Hold Reason</Label>
                                    <Select
                                      value={action.holdReason || ""}
                                      onValueChange={(v) => updateDrawerAction(action.id, "holdReason", v)}
                                    >
                                      <SelectTrigger className="w-[200px] h-8 text-sm" data-testid={`select-drawer-hold-reason-${index}`}>
                                        <SelectValue placeholder="Select reason..." />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="awaiting_credit_note">Awaiting Credit Note</SelectItem>
                                        <SelectItem value="disputed">Disputed</SelectItem>
                                        <SelectItem value="payment_block">Payment Block</SelectItem>
                                        <SelectItem value="vendor_investigation">Supplier Investigation</SelectItem>
                                        <SelectItem value="internal_inquiry">Internal Inquiry</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div className="flex items-center gap-2 p-2 rounded bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800">
                                    <Hand className="h-4 w-4 text-orange-600 dark:text-orange-400 flex-shrink-0" />
                                    <p className="text-xs text-orange-700 dark:text-orange-300">
                                      <span className="font-semibold">Status Impact:</span> Document will be moved to <span className="font-semibold">'On Hold'</span>. No further processing or payment will occur.
                                    </p>
                                  </div>
                                </div>
                              )}
                              
                              {/* Assign Review To - for Flag for Review */}
                              {action.type === "flag_fraud_review" && (
                                <div className="ml-4 pl-4 border-l-2 border-blue-300 dark:border-blue-700 space-y-3">
                                  <div className="space-y-2">
                                    <Label className="text-xs text-muted-foreground">Assign Review To</Label>
                                    <div className="flex items-center gap-2">
                                      <Select
                                        value={action.roleType || "user_role"}
                                        onValueChange={(v) => updateDrawerAction(action.id, "roleType", v)}
                                      >
                                        <SelectTrigger className="w-[130px] h-8 text-sm" data-testid={`select-drawer-fraud-role-type-${index}`}>
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="user_role">Role</SelectItem>
                                          <SelectItem value="specific_user">Specific User</SelectItem>
                                          <SelectItem value="user_group">User Group</SelectItem>
                                        </SelectContent>
                                      </Select>
                                      <Select
                                        value={action.roleValue || "ap_manager"}
                                        onValueChange={(v) => updateDrawerAction(action.id, "roleValue", v)}
                                      >
                                        <SelectTrigger className="w-[150px] h-8 text-sm" data-testid={`select-drawer-fraud-role-value-${index}`}>
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="ap_manager">AP Manager</SelectItem>
                                          <SelectItem value="admin">Admin</SelectItem>
                                          <SelectItem value="approver">Approver</SelectItem>
                                          <SelectItem value="ap_specialist">AP Specialist</SelectItem>
                                          <SelectItem value="controller">Controller</SelectItem>
                                          <SelectItem value="buyer">Buyer</SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </div>
                                  </div>
                                  
                                  {/* Sub-Status Selection */}
                                  <div className="space-y-2">
                                    <div className="flex items-center gap-1.5">
                                      <Label className="text-xs text-muted-foreground">Exception Sub-Status</Label>
                                      <TooltipProvider>
                                        <Tooltip>
                                          <TooltipTrigger asChild>
                                            <Info className="h-3 w-3 text-muted-foreground cursor-help" />
                                          </TooltipTrigger>
                                          <TooltipContent side="right" className="max-w-[250px]">
                                            <p className="text-xs">Use 'Auto-Detect' for simple rules. Select a custom status to override for complex multi-condition rules.</p>
                                          </TooltipContent>
                                        </Tooltip>
                                      </TooltipProvider>
                                    </div>
                                    <Select 
                                      value={action.customSubStatus || "auto_detect"} 
                                      onValueChange={(v) => updateDrawerAction(action.id, "customSubStatus", v)}
                                    >
                                      <SelectTrigger className="w-[200px] h-8 text-sm" data-testid={`select-drawer-substatus-${index}`}>
                                        <SelectValue placeholder="Select..." />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="auto_detect">Auto-Detect (Default)</SelectItem>
                                        <SelectItem value="price_variance">Price Variance</SelectItem>
                                        <SelectItem value="quantity_variance">Quantity Variance</SelectItem>
                                        <SelectItem value="tax_variance">Tax Variance</SelectItem>
                                        <SelectItem value="missing_po_reference">Missing Header PO Reference</SelectItem>
                                        <SelectItem value="missing_cost_objects">Missing Cost Objects</SelectItem>
                                        <SelectItem value="missing_gr">Missing GR</SelectItem>
                                        <SelectItem value="vendor_investigation">Supplier Investigation</SelectItem>
                                        <SelectItem value="complex_exception">Complex Exception</SelectItem>
                                        <SelectItem value="suspected_fraud">Suspected Fraud</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  
                                  <div className="flex items-center gap-2 p-2 rounded bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
                                    <Eye className="h-4 w-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                                    <p className="text-xs text-blue-700 dark:text-blue-300">
                                      <span className="font-semibold">Status Impact:</span> Document will be moved to <span className="font-semibold">"Needs Review"</span>. It will be routed to the Resolution Center.
                                    </p>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                          
                          {editedActions.length === 0 && (
                            <p className="text-sm text-muted-foreground text-center py-2">No actions added yet</p>
                          )}
                        </div>
                      )}
                    </div>
                    
                    <Separator />
                    
                    {/* Specialized Settings Section */}
                    {selectedRule.ruleType === "matching" && (
                      <div className="space-y-4 p-4 rounded-lg bg-cyan-50/50 dark:bg-cyan-950/20 border border-cyan-200 dark:border-cyan-800">
                        <div className="flex items-center gap-2">
                          <Link2 className="h-4 w-4 text-cyan-600" />
                          <Label className="font-medium text-cyan-700 dark:text-cyan-300">Tolerance Settings</Label>
                        </div>
                        
                        {drawerMode === "view" ? (
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <span className="text-muted-foreground">Tolerance:</span>
                              <span className="ml-2 font-medium">
                                {selectedRule.specializedSettings?.matching?.toleranceValue || 5}
                                {selectedRule.specializedSettings?.matching?.toleranceType === "amount" ? " $" : " %"}
                              </span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Receipt Match:</span>
                              <Badge variant="outline" className="ml-2">
                                {selectedRule.specializedSettings?.matching?.requireReceiptMatch !== false ? "Required" : "Optional"}
                              </Badge>
                            </div>
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label className="text-sm">Tolerance Type</Label>
                              <Select 
                                value={editedSpecializedSettings.matching?.toleranceType || "percentage"}
                                onValueChange={(v) => setEditedSpecializedSettings({
                                  ...editedSpecializedSettings,
                                  matching: { 
                                    ...editedSpecializedSettings.matching,
                                    toleranceType: v as "amount" | "percentage",
                                    toleranceValue: editedSpecializedSettings.matching?.toleranceValue ?? 5,
                                    allowPartialMatch: editedSpecializedSettings.matching?.allowPartialMatch ?? false,
                                    requireReceiptMatch: editedSpecializedSettings.matching?.requireReceiptMatch ?? true
                                  }
                                })}
                              >
                                <SelectTrigger data-testid="select-drawer-tolerance-type">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="percentage">Percentage (%)</SelectItem>
                                  <SelectItem value="amount">Fixed Amount ($)</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2">
                              <Label className="text-sm">Tolerance Value</Label>
                              <Input 
                                type="number" 
                                value={editedSpecializedSettings.matching?.toleranceValue ?? 5}
                                onChange={(e) => setEditedSpecializedSettings({
                                  ...editedSpecializedSettings,
                                  matching: {
                                    ...editedSpecializedSettings.matching,
                                    toleranceType: editedSpecializedSettings.matching?.toleranceType || "percentage",
                                    toleranceValue: parseFloat(e.target.value) || 0,
                                    allowPartialMatch: editedSpecializedSettings.matching?.allowPartialMatch ?? false,
                                    requireReceiptMatch: editedSpecializedSettings.matching?.requireReceiptMatch ?? true
                                  }
                                })}
                                data-testid="input-drawer-tolerance-value" 
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {selectedRule.ruleType === "auto_approval" && (
                      <div className="space-y-4 p-4 rounded-lg bg-green-50/50 dark:bg-green-950/20 border border-green-200 dark:border-green-800">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <Label className="font-medium text-green-700 dark:text-green-300">Governance Settings</Label>
                        </div>
                        
                        {drawerMode === "view" ? (
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <span className="text-muted-foreground">Safety Cap:</span>
                              <span className="ml-2 font-medium">
                                ${selectedRule.specializedSettings?.autoApproval?.maxAutoApprovalAmount?.toLocaleString() || "500"}
                              </span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Audit Sampling:</span>
                              <span className="ml-2 font-medium">
                                {selectedRule.specializedSettings?.autoApproval?.auditSamplingRate || 5}%
                              </span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Posting:</span>
                              <Badge variant="outline" className="ml-2">
                                {selectedRule.specializedSettings?.autoApproval?.postingStrategy === "wait_for_due_date" 
                                  ? "Wait for Due Date" : "Immediate"}
                              </Badge>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <Label className="text-sm">Safety Cap Amount ($)</Label>
                              <Input 
                                type="number" 
                                value={editedSpecializedSettings.autoApproval?.maxAutoApprovalAmount ?? 500}
                                onChange={(e) => setEditedSpecializedSettings({
                                  ...editedSpecializedSettings,
                                  autoApproval: {
                                    maxAutoApprovalAmount: parseFloat(e.target.value) || 0,
                                    auditSamplingRate: editedSpecializedSettings.autoApproval?.auditSamplingRate ?? 5,
                                    postingStrategy: editedSpecializedSettings.autoApproval?.postingStrategy || "post_immediately",
                                    holdDaysBuffer: editedSpecializedSettings.autoApproval?.holdDaysBuffer ?? 3,
                                    sendDigestEmail: editedSpecializedSettings.autoApproval?.sendDigestEmail ?? false,
                                    digestEmailRecipient: editedSpecializedSettings.autoApproval?.digestEmailRecipient || ""
                                  }
                                })}
                                data-testid="input-drawer-safety-cap" 
                              />
                            </div>
                            <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                <Label className="text-sm">Audit Sampling Rate</Label>
                                <Badge variant="outline">{editedSpecializedSettings.autoApproval?.auditSamplingRate ?? 5}%</Badge>
                              </div>
                              <Slider 
                                value={[editedSpecializedSettings.autoApproval?.auditSamplingRate ?? 5]} 
                                onValueChange={([v]) => setEditedSpecializedSettings({
                                  ...editedSpecializedSettings,
                                  autoApproval: {
                                    maxAutoApprovalAmount: editedSpecializedSettings.autoApproval?.maxAutoApprovalAmount ?? 500,
                                    auditSamplingRate: v,
                                    postingStrategy: editedSpecializedSettings.autoApproval?.postingStrategy || "post_immediately",
                                    holdDaysBuffer: editedSpecializedSettings.autoApproval?.holdDaysBuffer ?? 3,
                                    sendDigestEmail: editedSpecializedSettings.autoApproval?.sendDigestEmail ?? false,
                                    digestEmailRecipient: editedSpecializedSettings.autoApproval?.digestEmailRecipient || ""
                                  }
                                })}
                                max={100} 
                                step={1} 
                                data-testid="slider-drawer-audit-rate" 
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {selectedRule.ruleType === "coding_allocation" && (
                      <div className="space-y-4 p-4 rounded-lg bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800">
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4 text-purple-600" />
                          <Label className="font-medium text-purple-700 dark:text-purple-300">Allocation Settings</Label>
                        </div>
                        
                        {drawerMode === "view" ? (
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <span className="text-muted-foreground">Invoice Type:</span>
                              <Badge variant="outline" className="ml-2">
                                {selectedRule.specializedSettings?.coding?.invoiceType === "po_only" 
                                  ? "PO Only" 
                                  : selectedRule.specializedSettings?.coding?.invoiceType === "all"
                                    ? "All" : "Non-PO"}
                              </Badge>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Overwrite:</span>
                              <Badge variant="outline" className="ml-2">
                                {selectedRule.specializedSettings?.coding?.overwriteExistingValues ? "Yes" : "No"}
                              </Badge>
                            </div>
                            {selectedRule.specializedSettings?.coding?.defaultCostCenter && (
                              <div className="col-span-2">
                                <span className="text-muted-foreground">Default CC:</span>
                                <span className="ml-2 font-medium">
                                  {selectedRule.specializedSettings.coding.defaultCostCenter}
                                </span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <Label className="text-sm">Apply To Invoice Type</Label>
                              <Select 
                                value={editedSpecializedSettings.coding?.invoiceType || "non_po"}
                                onValueChange={(v) => setEditedSpecializedSettings({
                                  ...editedSpecializedSettings,
                                  coding: {
                                    invoiceType: v as "non_po" | "po_only" | "all",
                                    overwriteExistingValues: editedSpecializedSettings.coding?.overwriteExistingValues ?? false,
                                    splitAllocations: editedSpecializedSettings.coding?.splitAllocations ?? false,
                                    defaultCostCenter: editedSpecializedSettings.coding?.defaultCostCenter || ""
                                  }
                                })}
                              >
                                <SelectTrigger data-testid="select-drawer-invoice-type">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="non_po">Non-PO Documents Only</SelectItem>
                                  <SelectItem value="po_only">PO Documents Only</SelectItem>
                                  <SelectItem value="all">All Documents</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="space-y-0.5">
                                <Label className="text-sm">Overwrite Existing Values</Label>
                                <p className="text-xs text-muted-foreground">Replace existing GL/Cost Center</p>
                              </div>
                              <Switch 
                                checked={editedSpecializedSettings.coding?.overwriteExistingValues ?? false}
                                onCheckedChange={(v) => setEditedSpecializedSettings({
                                  ...editedSpecializedSettings,
                                  coding: {
                                    invoiceType: editedSpecializedSettings.coding?.invoiceType || "non_po",
                                    overwriteExistingValues: v,
                                    splitAllocations: editedSpecializedSettings.coding?.splitAllocations ?? false,
                                    defaultCostCenter: editedSpecializedSettings.coding?.defaultCostCenter || ""
                                  }
                                })}
                                data-testid="switch-drawer-overwrite" 
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {selectedRule.ruleType === "routing" && (
                      <div className="space-y-4 p-4 rounded-lg bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800">
                        <div className="flex items-center gap-2">
                          <GitBranch className="h-4 w-4 text-blue-600" />
                          <Label className="font-medium text-blue-700 dark:text-blue-300">Routing Strategy</Label>
                        </div>
                        
                        {drawerMode === "view" ? (
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <span className="text-muted-foreground">Strategy:</span>
                              <Badge variant="outline" className="ml-2">
                                {selectedRule.specializedSettings?.routing?.approvalStrategy === "direct" 
                                  ? "Direct" : "Chain of Command"}
                              </Badge>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Mode:</span>
                              <Badge variant="outline" className="ml-2">
                                {selectedRule.specializedSettings?.routing?.routingMode === "parallel" 
                                  ? "Parallel" : "Sequential"}
                              </Badge>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <Label className="text-sm">Approval Strategy</Label>
                              <Select 
                                value={editedSpecializedSettings.routing?.approvalStrategy || "chain_of_command"}
                                onValueChange={(v) => setEditedSpecializedSettings({
                                  ...editedSpecializedSettings,
                                  routing: {
                                    approvalStrategy: v as "direct" | "chain_of_command",
                                    routingMode: editedSpecializedSettings.routing?.routingMode || "sequential",
                                    skipIfAutoApproved: editedSpecializedSettings.routing?.skipIfAutoApproved ?? true
                                  }
                                })}
                              >
                                <SelectTrigger data-testid="select-drawer-approval-strategy">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="chain_of_command">Chain of Command (DoA)</SelectItem>
                                  <SelectItem value="direct">Direct Assignment</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2">
                              <Label className="text-sm">Routing Mode</Label>
                              <Select 
                                value={editedSpecializedSettings.routing?.routingMode || "sequential"}
                                onValueChange={(v) => setEditedSpecializedSettings({
                                  ...editedSpecializedSettings,
                                  routing: {
                                    approvalStrategy: editedSpecializedSettings.routing?.approvalStrategy || "chain_of_command",
                                    routingMode: v as "sequential" | "parallel",
                                    skipIfAutoApproved: editedSpecializedSettings.routing?.skipIfAutoApproved ?? true
                                  }
                                })}
                              >
                                <SelectTrigger data-testid="select-drawer-routing-mode">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="sequential">Sequential</SelectItem>
                                  <SelectItem value="parallel">Parallel</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {selectedRule.ruleType === "validation" && (
                      <div className="space-y-4 p-4 rounded-lg bg-red-50/50 dark:bg-red-950/20 border border-red-200 dark:border-red-800">
                        <div className="flex items-center gap-2">
                          <Shield className="h-4 w-4 text-red-600" />
                          <Label className="font-medium text-red-700 dark:text-red-300">Validation Settings</Label>
                        </div>
                        
                        {drawerMode === "view" ? (
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <span className="text-muted-foreground">Strictness:</span>
                              <Badge variant="outline" className="ml-2">
                                {selectedRule.specializedSettings?.dataQuality?.validationStrictness === "warn" 
                                  ? "Warn Only" : "Block"}
                              </Badge>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Create Exception:</span>
                              <Badge variant="outline" className="ml-2">
                                {selectedRule.specializedSettings?.dataQuality?.createException !== false ? "Yes" : "No"}
                              </Badge>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <Label className="text-sm">Validation Strictness</Label>
                              <Select 
                                value={editedSpecializedSettings.dataQuality?.validationStrictness || "block"}
                                onValueChange={(v) => setEditedSpecializedSettings({
                                  ...editedSpecializedSettings,
                                  dataQuality: {
                                    validationStrictness: v as "block" | "warn",
                                    createException: editedSpecializedSettings.dataQuality?.createException ?? true
                                  }
                                })}
                              >
                                <SelectTrigger data-testid="select-drawer-strictness">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="block">Block Processing</SelectItem>
                                  <SelectItem value="warn">Warn Only</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="space-y-0.5">
                                <Label className="text-sm">Create Exception</Label>
                                <p className="text-xs text-muted-foreground">Create exception for review</p>
                              </div>
                              <Switch 
                                checked={editedSpecializedSettings.dataQuality?.createException ?? true}
                                onCheckedChange={(v) => setEditedSpecializedSettings({
                                  ...editedSpecializedSettings,
                                  dataQuality: {
                                    validationStrictness: editedSpecializedSettings.dataQuality?.validationStrictness || "block",
                                    createException: v
                                  }
                                })}
                                data-testid="switch-drawer-create-exception" 
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {selectedRule.ruleType === "exception" && (
                      <div className="space-y-4 p-4 rounded-lg bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 text-amber-600" />
                          <Label className="font-medium text-amber-700 dark:text-amber-300">Variance & Controls Settings</Label>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Variance & Control rules automatically create review items when conditions are met.
                        </p>
                      </div>
                    )}
                    
                    <Separator />
                    
                    {/* Scope Section */}
                    <div className="space-y-2">
                      <Label>Scope</Label>
                      {drawerMode === "view" ? (
                        <Badge variant="outline">
                          {selectedRule.scope?.type === "global" ? "Global" : 
                            `${selectedRule.scope?.companyCodes?.length || 0} entities`}
                        </Badge>
                      ) : (
                        <Select
                          value={editedScope.type}
                          onValueChange={(v: EntityScopeType) => setEditedScope({ ...editedScope, type: v })}
                        >
                          <SelectTrigger className="w-full" data-testid="select-drawer-scope">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="global">Global (All Entities)</SelectItem>
                            <SelectItem value="specific">Specific Entities</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                    
                    {/* Metrics - View mode only */}
                    {drawerMode === "view" && (
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-3 bg-muted/50 rounded-md">
                          <p className="text-xs text-muted-foreground">Documents Processed</p>
                          <p className="text-lg font-semibold">{selectedRule.metricsCount || 0}</p>
                        </div>
                        <div className="p-3 bg-muted/50 rounded-md">
                          <p className="text-xs text-muted-foreground">Last Triggered</p>
                          <p className="text-lg font-semibold">{getRelativeTime(selectedRule.lastTriggeredAt)}</p>
                        </div>
                      </div>
                    )}
                    
                    {/* Action Buttons */}
                    <div className="flex gap-2 pt-4">
                      {drawerMode === "view" ? (
                        <>
                          <Button 
                            variant="outline"
                            onClick={() => { const r = selectedRule; closeRuleDrawer(); openEditDialog(r); }} 
                            disabled={selectedRule.isSystemRule}
                            className="flex-1"
                            data-testid="button-drawer-start-edit"
                          >
                            <Edit className="h-4 w-4 mr-2" />
                            Edit Rule
                          </Button>
                          <Button 
                            variant="destructive" 
                            size="icon"
                            onClick={() => handleDeleteClick(selectedRule)}
                            disabled={selectedRule.isSystemRule}
                            data-testid="button-delete-rule-drawer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button 
                            variant="outline"
                            onClick={cancelDrawerEdit}
                            className="flex-1"
                            data-testid="button-drawer-cancel-edit"
                          >
                            Cancel
                          </Button>
                          <Button 
                            onClick={saveRuleChanges}
                            className="flex-1"
                            data-testid="button-save-rule-changes"
                          >
                            Save Changes
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                )}
                
                {/* Audit History Tab */}
                {drawerTab === "audit" && (
                  <div className="space-y-4">
                    {(selectedRule.auditHistory || []).length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p>No audit history available</p>
                      </div>
                    ) : (
                      <div className="relative">
                        {/* Timeline line */}
                        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />
                        
                        <div className="space-y-4">
                          {(selectedRule.auditHistory || []).map((entry, idx) => (
                            <div key={entry.id} className="relative flex gap-4 pl-10" data-testid={`audit-entry-${idx}`}>
                              {/* Timeline dot */}
                              <div className={cn(
                                "absolute left-2.5 w-3 h-3 rounded-full border-2 border-background",
                                entry.action === "created" ? "bg-green-500" :
                                entry.action === "activated" ? "bg-blue-500" :
                                entry.action === "deactivated" ? "bg-yellow-500" :
                                entry.action === "deleted" ? "bg-red-500" :
                                "bg-muted-foreground"
                              )} />
                              
                              <div className="flex-1 pb-4">
                                <div className="flex items-start gap-3">
                                  <Avatar className="h-8 w-8">
                                    <AvatarImage src={entry.userAvatar || ""} />
                                    <AvatarFallback className="text-xs">
                                      {(entry.userName || "User").split(" ").map(n => n?.[0] || "").join("").toUpperCase() || "U"}
                                    </AvatarFallback>
                                  </Avatar>
                                  
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <span className="font-medium text-sm">{entry.userName || "Unknown User"}</span>
                                      <span className="text-xs text-muted-foreground">{getRelativeTime(entry.timestamp)}</span>
                                    </div>
                                    
                                    <p className="text-sm mt-0.5">{entry.description}</p>
                                    
                                    {entry.oldValue && entry.newValue && (
                                      <div className="mt-2 text-xs p-2 bg-muted/50 rounded-md space-y-1">
                                        <div className="flex gap-2">
                                          <span className="text-muted-foreground">From:</span>
                                          <span className="line-through text-muted-foreground">{entry.oldValue}</span>
                                        </div>
                                        <div className="flex gap-2">
                                          <span className="text-muted-foreground">To:</span>
                                          <span>{entry.newValue}</span>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </Tabs>
            </>
          )}
        </SheetContent>
      </Sheet>
      
      {/* Global Audit Trail Drawer */}
      <Sheet open={isGlobalAuditOpen} onOpenChange={setIsGlobalAuditOpen}>
        <SheetContent side="right" className="w-full sm:max-w-xl overflow-y-auto">
          <SheetHeader className="mb-6">
            <SheetTitle className="text-xl flex items-center gap-2">
              <History className="h-5 w-5" />
              Rule Engine Change History
            </SheetTitle>
            <SheetDescription>
              Track structural changes to the rule engine including reordering, creating, deleting, and flow control updates.
            </SheetDescription>
          </SheetHeader>
          
          {/* Filter */}
          <div className="mb-6">
            <Label className="text-xs text-muted-foreground mb-2 block">Filter by Action Type</Label>
            <Select 
              value={globalAuditFilter} 
              onValueChange={(v) => setGlobalAuditFilter(v as "all" | GlobalAuditAction)}
            >
              <SelectTrigger className="w-full" data-testid="select-global-audit-filter">
                <SelectValue placeholder="All Actions" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Actions</SelectItem>
                <SelectItem value="reorder">Reorder</SelectItem>
                <SelectItem value="create">Create</SelectItem>
                <SelectItem value="delete">Delete</SelectItem>
                <SelectItem value="flow_control">Flow Control</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {/* Timeline */}
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-border" />
            
            <div className="space-y-4">
              {mockGlobalAuditHistory
                .filter(entry => globalAuditFilter === "all" || entry.action === globalAuditFilter)
                .map((entry, idx) => (
                  <div key={entry.id} className="relative flex gap-4 pl-12" data-testid={`global-audit-entry-${idx}`}>
                    {/* Icon */}
                    <div className={cn(
                      "absolute left-2 w-7 h-7 rounded-full flex items-center justify-center",
                      entry.action === "reorder" ? "bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400" :
                      entry.action === "create" ? "bg-green-100 text-green-600 dark:bg-green-900/50 dark:text-green-400" :
                      entry.action === "delete" ? "bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-400" :
                      "bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-400"
                    )}>
                      {entry.action === "reorder" && <ArrowUpDown className="h-3.5 w-3.5" />}
                      {entry.action === "create" && <Plus className="h-3.5 w-3.5" />}
                      {entry.action === "delete" && <Trash2 className="h-3.5 w-3.5" />}
                      {entry.action === "flow_control" && <Octagon className="h-3.5 w-3.5" />}
                    </div>
                    
                    <div className="flex-1 pb-4">
                      <div className="flex items-start gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={entry.userAvatar || ""} />
                          <AvatarFallback className="text-xs">
                            {(entry.userName || "User").split(" ").map(n => n?.[0] || "").join("").toUpperCase() || "U"}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium text-sm">{entry.userName || "Unknown User"}</span>
                            <span className="text-xs text-muted-foreground">{getRelativeTime(entry.timestamp)}</span>
                          </div>
                          
                          <p className="text-sm font-medium mt-1">{entry.title}</p>
                          <p className="text-sm text-muted-foreground mt-0.5">{entry.detail}</p>
                          
                          {entry.phase && (
                            <Badge variant="outline" className="mt-2 text-xs">{entry.phase}</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              
              {mockGlobalAuditHistory.filter(entry => globalAuditFilter === "all" || entry.action === globalAuditFilter).length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <History className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No changes found for this filter</p>
                </div>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
