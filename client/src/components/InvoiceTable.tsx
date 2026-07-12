import { useState, useMemo, useEffect, useRef } from "react";
import { jsPDF } from "jspdf";
import JSZip from "jszip";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  ColumnDef,
  SortingState,
  VisibilityState,
  ColumnFiltersState,
  PaginationState,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import StatusBadge from "./StatusBadge";
import {
  MoreVertical,
  Eye,
  CheckCircle,
  XCircle,
  AlertTriangle,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Columns3,
  Filter,
  Save,
  Trash2,
  Star,
  StarOff,
  Search,
  X,
  Plus,
  LayoutGrid,
  GripVertical,
  Download,
  MessageSquare,
  Copy,
  Ban,
  FileX,
  FilePlus,
  Bell,
  Paperclip,
  UserPlus,
  RefreshCw,
  ChevronDown,
  Users,
  User,
  AtSign,
  Undo2,
  FileText,
  FileSpreadsheet,
  Mail,
  Clock,
  Send,
  Package,
  Loader2,
  CheckSquare,
  AlertCircle,
  CalendarClock,
  Info,
  Pencil,
} from "lucide-react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

type BulkActionType = "remind" | "reassign" | "export" | "comment" | "changeStatus" | "withdraw";

const BULK_ACTION_ELIGIBILITY: Record<BulkActionType, { eligibleStatuses: string[]; label: string }> = {
  remind: { 
    eligibleStatuses: ["Pending Approval"], 
    label: "Remind Approvers" 
  },
  reassign: { 
    eligibleStatuses: ["Pending Approval", "Exception", "Processing", "Needs Review", "On Hold"], 
    label: "Reassign" 
  },
  export: { 
    eligibleStatuses: ["Pending Approval", "Processing", "Exception", "Approved", "Posted", "Paid", "Rejected", "Awaiting GR", "Needs Review", "On Hold"], 
    label: "Export" 
  },
  comment: { 
    eligibleStatuses: ["Pending Approval", "Processing", "Exception", "Approved", "Posted", "Paid", "Rejected", "Awaiting GR", "Needs Review", "On Hold"], 
    label: "Add Comment" 
  },
  changeStatus: { 
    eligibleStatuses: ["Pending Approval", "Processing", "Exception", "Needs Review", "On Hold"], 
    label: "Change Status" 
  },
  withdraw: { 
    eligibleStatuses: ["Pending Approval", "Processing"], 
    label: "Withdraw" 
  },
};

type ExportFormat = "csv" | "xlsx";

interface ExportColumn {
  key: string;
  label: string;
  checked: boolean;
}

const DEFAULT_EXPORT_COLUMNS: ExportColumn[] = [
  { key: "invoiceNumber", label: "Document #", checked: true },
  { key: "poNumber", label: "PO #", checked: true },
  { key: "docType", label: "Doc Type", checked: true },
  { key: "vendor", label: "Supplier", checked: true },
  { key: "date", label: "Date", checked: true },
  { key: "dueDate", label: "Due Date", checked: true },
  { key: "assignee", label: "Case Owner", checked: true },
  { key: "currency", label: "Currency", checked: true },
  { key: "amount", label: "Amount", checked: true },
  { key: "status", label: "Status", checked: true },
  { key: "statusContext", label: "Status Detail", checked: false },
  { key: "aiConfidence", label: "AI Confidence", checked: false },
  { key: "companyCode", label: "Company Code", checked: false },
];

function getInvoiceFieldValue(inv: Invoice, key: string): { value: string; type: string } {
  switch (key) {
    case "invoiceNumber": return { value: inv.invoiceNumber, type: "String" };
    case "poNumber": return { value: inv.poNumber || "—", type: "String" };
    case "docType": return { value: inv.docType, type: "String" };
    case "vendor": return { value: inv.vendor, type: "String" };
    case "date": return { value: inv.date, type: "String" };
    case "dueDate": return { value: inv.dueDate, type: "String" };
    case "assignee": return { value: inv.assignee.name, type: "String" };
    case "currency": return { value: inv.currency || "USD", type: "String" };
    case "amount": return { value: String(inv.amountRaw), type: "Number" };
    case "status": return { value: inv.status, type: "String" };
    case "statusContext": return { value: inv.statusContext || "", type: "String" };
    case "aiConfidence": return { value: inv.aiConfidence != null ? String(inv.aiConfidence) : "", type: inv.aiConfidence != null ? "Number" : "String" };
    case "companyCode": return { value: inv.companyCode || "", type: "String" };
    default: return { value: "", type: "String" };
  }
}

function generateCSV(invoices: Invoice[], columns: ExportColumn[]): string {
  const activeColumns = columns.filter(c => c.checked);
  const header = activeColumns.map(c => `"${c.label}"`).join(",");
  const rows = invoices.map(inv => {
    return activeColumns.map(col => {
      const { value } = getInvoiceFieldValue(inv, col.key);
      const displayValue = col.key === "amount" ? inv.amount : (col.key === "aiConfidence" && inv.aiConfidence != null ? `${inv.aiConfidence}%` : value);
      return `"${displayValue.replace(/"/g, '""')}"`;
    }).join(",");
  });
  return [header, ...rows].join("\n");
}

function generateXLSX(invoices: Invoice[], columns: ExportColumn[]): string {
  const activeColumns = columns.filter(c => c.checked);
  const escapeXml = (str: string) => str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  let sheetData = "<Row>";
  activeColumns.forEach(col => {
    sheetData += `<Cell><Data ss:Type="String">${escapeXml(col.label)}</Data></Cell>`;
  });
  sheetData += "</Row>";

  invoices.forEach(inv => {
    sheetData += "<Row>";
    activeColumns.forEach(col => {
      const { value, type } = getInvoiceFieldValue(inv, col.key);
      sheetData += `<Cell><Data ss:Type="${type}">${escapeXml(value)}</Data></Cell>`;
    });
    sheetData += "</Row>";
  });

  return `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Header"><Font ss:Bold="1"/><Interior ss:Color="#F2F2F2" ss:Pattern="Solid"/></Style>
 </Styles>
 <Worksheet ss:Name="Invoices">
  <Table>${sheetData}</Table>
 </Worksheet>
</Workbook>`;
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  vendor: string;
  date: string;
  dueDate: string;
  dueDays: number;
  amount: string;
  amountRaw: number;
  status: string;
  statusContext?: string;
  aiConfidence?: number;
  exceptionType?: string;
  docType: "Invoice" | "Credit Note" | "Debit Note" | "Self-Billing";
  assignee: {
    name: string;
    role: string;
    avatar?: string;
  };
  companyCode?: string;
  currency?: string;
  poNumber?: string;
  lineDescriptions?: string[];
  glAccount?: string;
  costCenter?: string;
  taskOwners?: Array<{
    exceptionType: string;
    ownerName: string;
    ownerRole: string;
    resolutionStatus: "open" | "in_progress" | "waiting" | "resolved" | "blocked" | "escalated";
    waitingOn?: string;
  }>;
}

interface SavedView {
  id: string;
  name: string;
  columnVisibility: VisibilityState;
  sorting: SortingState;
  isDefault?: boolean;
}

interface SavedFilter {
  id: string;
  name: string;
  rules: FilterRule[];
  logic: "and" | "or";
  isDefault?: boolean;
}

interface FilterRule {
  id: string;
  field: string;
  operator: string;
  value: string;
}

interface InvoiceTableProps {
  invoices: Invoice[];
  onViewDetails?: (id: string) => void;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
}

const STORAGE_KEYS = {
  VIEWS: "invoice_table_views",
  FILTERS: "invoice_table_filters",
  DEFAULT_VIEW: "invoice_table_default_view",
  DEFAULT_FILTER: "invoice_table_default_filter",
  COLUMN_ORDER: "invoice_table_column_order_v2",
};

const DEFAULT_COLUMN_ORDER = [
  "select", "invoiceNumber", "poNumber", "docType", "vendor", "companyCode", "date", "dueDate", 
  "assignee", "currency", "amount", "status", "aiConfidence", "actions"
];

const FILTER_OPERATORS: Record<string, { label: string; operators: { value: string; label: string }[] }> = {
  text: {
    label: "Text",
    operators: [
      { value: "contains", label: "Contains" },
      { value: "equals", label: "Equals" },
      { value: "startsWith", label: "Starts with" },
      { value: "endsWith", label: "Ends with" },
    ],
  },
  number: {
    label: "Number",
    operators: [
      { value: "equals", label: "Equals" },
      { value: "gt", label: "Greater than" },
      { value: "lt", label: "Less than" },
      { value: "gte", label: "Greater or equal" },
      { value: "lte", label: "Less or equal" },
    ],
  },
  select: {
    label: "Select",
    operators: [
      { value: "equals", label: "Is" },
      { value: "notEquals", label: "Is not" },
    ],
  },
};

// Company code to buyer name mapping
const COMPANY_CODE_NAMES: Record<string, string> = {
  "US01": "Serrala US Inc.",
  "US02": "Serrala Americas LLC",
  "US03": "Serrala West Coast",
  "1000": "Serrala US Inc.",
  "2000": "Serrala GmbH",
  "3000": "Serrala Asia Pacific",
  "4000": "Serrala UK Ltd",
  "5000": "Serrala France SAS",
};

const COLUMN_CONFIG: Record<string, { label: string; type: "text" | "number" | "select"; options?: string[] }> = {
  invoiceNumber: { label: "Document #", type: "text" },
  vendor: { label: "Supplier", type: "text" },
  date: { label: "Date", type: "text" },
  dueDate: { label: "Due Date", type: "text" },
  dueDays: { label: "Due In Days", type: "number" },
  amount: { label: "Amount", type: "number" },
  status: { label: "Status", type: "select", options: ["pending", "matched", "exception", "approved", "posted", "rejected"] },
  docType: { label: "Doc Type", type: "select", options: ["Invoice", "Credit Note", "Debit Note", "Self-Billing"] },
  assignee: { label: "Case Owner", type: "text" },
  aiConfidence: { label: "AI Confidence", type: "number" },
  companyCode: { label: "Buyer", type: "text" },
  currency: { label: "Currency", type: "text" },
  poNumber: { label: "PO #", type: "text" },
};

const STATUS_TABS = [
  { id: "all", label: "All Documents", filter: (_inv: Invoice) => true },
  { id: "pending", label: "Pending Approval", filter: (inv: Invoice) => inv.status === "Pending Approval" },
  { id: "awaiting_gr", label: "Awaiting GR", filter: (inv: Invoice) => inv.status === "On Hold" && inv.statusContext === "Awaiting GR" },
  { id: "approved", label: "Approved", filter: (inv: Invoice) => inv.status === "Approved" },
  { id: "rejected", label: "Rejected", filter: (inv: Invoice) => inv.status === "Rejected" },
  { id: "posted", label: "Posted", filter: (inv: Invoice) => inv.status === "Posted" },
  { id: "paid", label: "Paid", filter: (inv: Invoice) => inv.status === "Paid" },
];

const MOCK_ASSIGNEES = [
  { id: "user-1", name: "Sarah Chen", role: "AP Manager", email: "sarah.chen@company.com" },
  { id: "user-2", name: "Michael Rodriguez", role: "AP Analyst", email: "michael.rodriguez@company.com" },
  { id: "user-3", name: "Emma Thompson", role: "Senior AP Specialist", email: "emma.thompson@company.com" },
  { id: "user-4", name: "James Wilson", role: "AP Specialist", email: "james.wilson@company.com" },
  { id: "user-5", name: "Lisa Park", role: "Procurement Lead", email: "lisa.park@company.com" },
  { id: "user-6", name: "David Kim", role: "AP Supervisor", email: "david.kim@company.com" },
  { id: "user-7", name: "Jennifer Martinez", role: "Finance Manager", email: "jennifer.martinez@company.com" },
  { id: "user-8", name: "Robert Brown", role: "AP Clerk", email: "robert.brown@company.com" },
  { id: "user-9", name: "Amanda Foster", role: "Treasury Analyst", email: "amanda.foster@company.com" },
  { id: "user-10", name: "Christopher Lee", role: "Controller", email: "christopher.lee@company.com" },
  { id: "user-11", name: "Michelle Wang", role: "AP Specialist", email: "michelle.wang@company.com" },
  { id: "user-12", name: "Daniel Garcia", role: "Supplier Manager", email: "daniel.garcia@company.com" },
  { id: "group-1", name: "AP Team", role: "User Group", email: "ap-team@company.com" },
  { id: "group-2", name: "Finance Leadership", role: "User Group", email: "finance-leads@company.com" },
  { id: "group-3", name: "Procurement Team", role: "User Group", email: "procurement@company.com" },
];

const AVAILABLE_STATUSES = [
  { value: "pending", label: "Pending Approval", icon: AlertTriangle, color: "text-amber-600" },
  { value: "approved", label: "Approved", icon: CheckCircle, color: "text-green-600" },
  { value: "rejected", label: "Rejected", icon: XCircle, color: "text-red-600" },
  { value: "exception", label: "Exception", icon: AlertTriangle, color: "text-orange-600" },
];

export default function InvoiceTable({ invoices, onViewDetails, onApprove, onReject }: InvoiceTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [globalFilter, setGlobalFilter] = useState("");
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [rowSelection, setRowSelection] = useState({});
  const [columnOrder, setColumnOrder] = useState<string[]>([]);
  const [draggedColumn, setDraggedColumn] = useState<string | null>(null);
  const [activeStatusTab, setActiveStatusTab] = useState("all");
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [isAllFilteredSelected, setIsAllFilteredSelected] = useState(false);
  const [showSelectAllPrompt, setShowSelectAllPrompt] = useState(false);
  const { toast } = useToast();
  
  const [savedViews, setSavedViews] = useState<SavedView[]>([]);
  const [savedFilters, setSavedFilters] = useState<SavedFilter[]>([]);
  const [defaultViewId, setDefaultViewId] = useState<string | null>(null);
  const [defaultFilterId, setDefaultFilterId] = useState<string | null>(null);
  
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
  const [newViewName, setNewViewName] = useState("");
  const [newFilterName, setNewFilterName] = useState("");
  const [filterRules, setFilterRules] = useState<FilterRule[]>([]);
  const [filterLogic, setFilterLogic] = useState<"and" | "or">("and");
  const [editingFilter, setEditingFilter] = useState<SavedFilter | null>(null);
  const [editingView, setEditingView] = useState<SavedView | null>(null);

  const [bulkRemindDialogOpen, setBulkRemindDialogOpen] = useState(false);
  const [bulkReassignDialogOpen, setBulkReassignDialogOpen] = useState(false);
  const [bulkCommentDialogOpen, setBulkCommentDialogOpen] = useState(false);
  const [bulkStatusDialogOpen, setBulkStatusDialogOpen] = useState(false);
  const [bulkWithdrawDialogOpen, setBulkWithdrawDialogOpen] = useState(false);
  const [bulkExportDialogOpen, setBulkExportDialogOpen] = useState(false);
  
  const [bulkReminderMessage, setBulkReminderMessage] = useState("");
  const [bulkReassignTo, setBulkReassignTo] = useState("");
  const [bulkReassignSearch, setBulkReassignSearch] = useState("");
  const [bulkComment, setBulkComment] = useState("");
  const [bulkNewStatus, setBulkNewStatus] = useState("");
  const [bulkWithdrawReason, setBulkWithdrawReason] = useState("");
  const [bulkActionLoading, setBulkActionLoading] = useState(false);
  
  const [exportTab, setExportTab] = useState<string>("data");
  const [exportFormat, setExportFormat] = useState<ExportFormat>("csv");
  const [exportColumns, setExportColumns] = useState<ExportColumn[]>(DEFAULT_EXPORT_COLUMNS.map(c => ({ ...c })));
  const [exportIncludeAttachments, setExportIncludeAttachments] = useState(false);
  const [exportAttachmentOption, setExportAttachmentOption] = useState<"primary" | "all">("primary");
  const [emailReportAddress, setEmailReportAddress] = useState("");
  const [emailReportSchedule, setEmailReportSchedule] = useState<"now" | "daily" | "weekly" | "monthly">("now");
  const [emailReportFormat, setEmailReportFormat] = useState<ExportFormat>("csv");

  const [bulkAuditPacketsDialogOpen, setBulkAuditPacketsDialogOpen] = useState(false);
  const [auditPacketModalInvoices, setAuditPacketModalInvoices] = useState<Invoice[]>([]);
  const [auditPacketsGenerating, setAuditPacketsGenerating] = useState(false);
  const [auditPacketsProgress, setAuditPacketsProgress] = useState(0);
  const [auditPacketsCurrentInvoiceId, setAuditPacketsCurrentInvoiceId] = useState("");
  const [auditPacketsContents, setAuditPacketsContents] = useState({
    originalDoc: true,
    fieldVersions: true,
    workflowHistory: true,
    ruleResults: true,
    comments: true,
    attachments: true,
    exceptionHistory: true,
    lockHistory: false,
    statusTimeline: false,
  });
  const auditPacketsAbortRef = useRef(false);

  const exportCheckedCount = exportColumns.filter(c => c.checked).length;
  const toggleExportColumn = (key: string) => {
    setExportColumns(prev => prev.map(c => c.key === key ? { ...c, checked: !c.checked } : c));
  };
  const selectAllExportColumns = () => setExportColumns(prev => prev.map(c => ({ ...c, checked: true })));
  const deselectAllExportColumns = () => setExportColumns(prev => prev.map(c => ({ ...c, checked: false })));
  
  const [mentionQuery, setMentionQuery] = useState("");
  const [mentionPosition, setMentionPosition] = useState<{ start: number; end: number } | null>(null);
  const [showMentionPopup, setShowMentionPopup] = useState(false);

  useEffect(() => {
    try {
      const storedViews = localStorage.getItem(STORAGE_KEYS.VIEWS);
      const storedFilters = localStorage.getItem(STORAGE_KEYS.FILTERS);
      const storedDefaultView = localStorage.getItem(STORAGE_KEYS.DEFAULT_VIEW);
      const storedDefaultFilter = localStorage.getItem(STORAGE_KEYS.DEFAULT_FILTER);
      const storedColumnOrder = localStorage.getItem(STORAGE_KEYS.COLUMN_ORDER);

      const parsedViews: SavedView[] = storedViews ? JSON.parse(storedViews) : [];
      const parsedFilters: SavedFilter[] = storedFilters ? JSON.parse(storedFilters) : [];
      
      setSavedViews(parsedViews);
      setSavedFilters(parsedFilters);
      
      if (storedColumnOrder) {
        try {
          const parsedOrder = JSON.parse(storedColumnOrder);
          if (Array.isArray(parsedOrder) && parsedOrder.length > 0) {
            setColumnOrder(parsedOrder);
          } else {
            setColumnOrder(DEFAULT_COLUMN_ORDER);
          }
        } catch {
          setColumnOrder(DEFAULT_COLUMN_ORDER);
        }
      } else {
        setColumnOrder(DEFAULT_COLUMN_ORDER);
      }
      
      if (storedDefaultView) {
        const defaultView = parsedViews.find((v) => v.id === storedDefaultView);
        if (defaultView) {
          setDefaultViewId(storedDefaultView);
          setColumnVisibility(defaultView.columnVisibility);
          setSorting(defaultView.sorting);
        }
      }
      
      if (storedDefaultFilter) {
        const defaultFilter = parsedFilters.find((f) => f.id === storedDefaultFilter);
        if (defaultFilter) {
          setDefaultFilterId(storedDefaultFilter);
          setActiveFilterRules(defaultFilter.rules);
          setActiveFilterLogic(defaultFilter.logic || "and");
          setFilterRules(defaultFilter.rules);
          setFilterLogic(defaultFilter.logic || "and");
        }
      }
    } catch (e) {
      console.error("Error loading saved views/filters:", e);
    }
  }, []);

  useEffect(() => {
    if (columnOrder.length > 0) {
      localStorage.setItem(STORAGE_KEYS.COLUMN_ORDER, JSON.stringify(columnOrder));
    }
  }, [columnOrder]);

  const saveViews = (views: SavedView[]) => {
    setSavedViews(views);
    localStorage.setItem(STORAGE_KEYS.VIEWS, JSON.stringify(views));
  };

  const saveFilters = (filters: SavedFilter[]) => {
    setSavedFilters(filters);
    localStorage.setItem(STORAGE_KEYS.FILTERS, JSON.stringify(filters));
  };

  const handleSaveView = () => {
    if (!newViewName.trim()) return;
    if (editingView) {
      saveViews(savedViews.map(v => v.id === editingView.id ? { ...v, name: newViewName } : v));
      setEditingView(null);
    } else {
      const newView: SavedView = {
        id: Date.now().toString(),
        name: newViewName,
        columnVisibility,
        sorting,
      };
      saveViews([...savedViews, newView]);
    }
    setNewViewName("");
    setIsViewDialogOpen(false);
  };

  const handleLoadView = (view: SavedView) => {
    setColumnVisibility(view.columnVisibility);
    setSorting(view.sorting);
  };

  const handleDeleteView = (viewId: string) => {
    saveViews(savedViews.filter(v => v.id !== viewId));
    if (defaultViewId === viewId) {
      setDefaultViewId(null);
      localStorage.removeItem(STORAGE_KEYS.DEFAULT_VIEW);
    }
  };

  const handleSetDefaultView = (viewId: string | null) => {
    setDefaultViewId(viewId);
    if (viewId) {
      localStorage.setItem(STORAGE_KEYS.DEFAULT_VIEW, viewId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.DEFAULT_VIEW);
    }
  };

  const handleSaveFilter = () => {
    if (!newFilterName.trim() || filterRules.length === 0) return;
    const newFilter: SavedFilter = {
      id: editingFilter?.id || Date.now().toString(),
      name: newFilterName,
      rules: filterRules,
      logic: filterLogic,
    };
    if (editingFilter) {
      saveFilters(savedFilters.map(f => f.id === editingFilter.id ? newFilter : f));
    } else {
      saveFilters([...savedFilters, newFilter]);
    }
    setNewFilterName("");
    setFilterRules([]);
    setFilterLogic("and");
    setEditingFilter(null);
    setIsFilterDialogOpen(false);
  };

  const handleLoadFilter = (filter: SavedFilter) => {
    setFilterRules(filter.rules);
    setFilterLogic(filter.logic || "and");
    applyFilterRules(filter.rules, filter.logic || "and");
  };

  const handleDeleteFilter = (filterId: string) => {
    saveFilters(savedFilters.filter(f => f.id !== filterId));
    if (defaultFilterId === filterId) {
      setDefaultFilterId(null);
      localStorage.removeItem(STORAGE_KEYS.DEFAULT_FILTER);
    }
  };

  const handleSetDefaultFilter = (filterId: string | null) => {
    setDefaultFilterId(filterId);
    if (filterId) {
      localStorage.setItem(STORAGE_KEYS.DEFAULT_FILTER, filterId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.DEFAULT_FILTER);
    }
  };

  const addFilterRule = () => {
    setFilterRules([
      ...filterRules,
      { id: Date.now().toString(), field: "invoiceNumber", operator: "contains", value: "" },
    ]);
  };

  const updateFilterRule = (id: string, updates: Partial<FilterRule>) => {
    setFilterRules(filterRules.map(r => r.id === id ? { ...r, ...updates } : r));
  };

  const removeFilterRule = (id: string) => {
    setFilterRules(filterRules.filter(r => r.id !== id));
  };

  const [activeFilterRules, setActiveFilterRules] = useState<FilterRule[]>([]);
  const [activeFilterLogic, setActiveFilterLogic] = useState<"and" | "or">("and");

  const applyFilterRules = (rules: FilterRule[], logic: "and" | "or" = "and") => {
    setActiveFilterRules(rules);
    setActiveFilterLogic(logic);
  };

  const clearActiveFilters = () => {
    setActiveFilterRules([]);
    setActiveFilterLogic("and");
    setFilterRules([]);
    setFilterLogic("and");
  };

  const evaluateFilterRule = (invoice: Invoice, rule: FilterRule): boolean => {
    const { field, operator, value } = rule;
    if (!value && operator !== "equals" && operator !== "notEquals") return true;

    let fieldValue: string | number = "";
    
    switch (field) {
      case "invoiceNumber":
        fieldValue = invoice.invoiceNumber;
        break;
      case "vendor":
        fieldValue = invoice.vendor;
        break;
      case "date":
        fieldValue = invoice.date;
        break;
      case "dueDate":
        fieldValue = invoice.dueDate;
        break;
      case "dueDays":
        fieldValue = invoice.dueDays;
        break;
      case "amount":
        fieldValue = invoice.amountRaw;
        break;
      case "status":
        fieldValue = invoice.status;
        break;
      case "docType":
        fieldValue = invoice.docType;
        break;
      case "assignee":
        fieldValue = invoice.assignee.name;
        break;
      case "aiConfidence":
        fieldValue = invoice.aiConfidence ?? 0;
        break;
      case "companyCode":
        fieldValue = invoice.companyCode ?? "";
        break;
      case "currency":
        fieldValue = invoice.currency ?? "";
        break;
      case "poNumber":
        fieldValue = invoice.poNumber ?? "";
        break;
      default:
        return true;
    }

    const strValue = String(fieldValue);
    const strValueLower = strValue.toLowerCase();
    const compareValue = value;
    const compareValueLower = value.toLowerCase();
    const numValue = typeof fieldValue === "number" ? fieldValue : parseFloat(fieldValue);
    const numCompare = parseFloat(value);

    const columnType = COLUMN_CONFIG[field]?.type || "text";

    switch (operator) {
      case "contains":
        return strValueLower.includes(compareValueLower);
      case "equals":
        if (columnType === "select") {
          return strValueLower === compareValueLower;
        }
        return strValueLower === compareValueLower;
      case "notEquals":
        if (columnType === "select") {
          return strValueLower !== compareValueLower;
        }
        return strValueLower !== compareValueLower;
      case "startsWith":
        return strValueLower.startsWith(compareValueLower);
      case "endsWith":
        return strValueLower.endsWith(compareValueLower);
      case "gt":
        return !isNaN(numValue) && !isNaN(numCompare) && numValue > numCompare;
      case "lt":
        return !isNaN(numValue) && !isNaN(numCompare) && numValue < numCompare;
      case "gte":
        return !isNaN(numValue) && !isNaN(numCompare) && numValue >= numCompare;
      case "lte":
        return !isNaN(numValue) && !isNaN(numCompare) && numValue <= numCompare;
      default:
        return true;
    }
  };

  const filteredInvoices = useMemo(() => {
    let result = invoices;
    
    // Apply status tab filter using the filter function
    const activeTab = STATUS_TABS.find(tab => tab.id === activeStatusTab);
    if (activeTab) {
      result = result.filter(activeTab.filter);
    }
    
    // Apply custom filter rules
    if (activeFilterRules.length > 0) {
      result = result.filter((invoice) => {
        if (activeFilterLogic === "or") {
          return activeFilterRules.some((rule) => evaluateFilterRule(invoice, rule));
        }
        return activeFilterRules.every((rule) => evaluateFilterRule(invoice, rule));
      });
    }
    
    return result;
  }, [invoices, activeFilterRules, activeFilterLogic, activeStatusTab]);

  const columns: ColumnDef<Invoice>[] = useMemo(
    () => [
      {
        id: "select",
        header: ({ table }) => {
          const isAllPageSelected = table.getIsAllPageRowsSelected();
          const totalFilteredRows = table.getFilteredRowModel().rows.length;
          const currentPageRows = table.getRowModel().rows.length;
          const hasMoreThanOnePage = totalFilteredRows > currentPageRows;
          
          return (
            <div className="flex items-center gap-1">
              <Checkbox
                checked={isAllFilteredSelected || isAllPageSelected}
                onCheckedChange={(value) => {
                  if (value) {
                    table.toggleAllPageRowsSelected(true);
                    if (hasMoreThanOnePage) {
                      setShowSelectAllPrompt(true);
                    }
                  } else {
                    table.toggleAllPageRowsSelected(false);
                    setIsAllFilteredSelected(false);
                    setShowSelectAllPrompt(false);
                  }
                }}
                data-testid="checkbox-select-all"
              />
            </div>
          );
        },
        cell: ({ row }) => {
          return (
            <Checkbox
              checked={row.getIsSelected() || isAllFilteredSelected}
              onCheckedChange={(value) => {
                row.toggleSelected(!!value);
                if (!value) {
                  setIsAllFilteredSelected(false);
                }
              }}
              onClick={(e) => e.stopPropagation()}
              data-testid={`checkbox-invoice-${row.original.id}`}
            />
          );
        },
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: "invoiceNumber",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            data-testid="header-invoice-number"
          >
            Document #
            {column.getIsSorted() === "asc" ? (
              <ArrowUp className="ml-2 h-3.5 w-3.5" />
            ) : column.getIsSorted() === "desc" ? (
              <ArrowDown className="ml-2 h-3.5 w-3.5" />
            ) : (
              <ArrowUpDown className="ml-2 h-3.5 w-3.5 opacity-50" />
            )}
          </Button>
        ),
        cell: ({ row }) => (
          <span className="font-mono font-medium">{row.getValue("invoiceNumber")}</span>
        ),
      },
      {
        accessorKey: "docType",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            data-testid="header-doc-type"
          >
            Doc Type
            {column.getIsSorted() === "asc" ? (
              <ArrowUp className="ml-2 h-3.5 w-3.5" />
            ) : column.getIsSorted() === "desc" ? (
              <ArrowDown className="ml-2 h-3.5 w-3.5" />
            ) : (
              <ArrowUpDown className="ml-2 h-3.5 w-3.5 opacity-50" />
            )}
          </Button>
        ),
        cell: ({ row }) => {
          const docType = row.getValue("docType") as string;
          const getDocTypeStyle = () => {
            switch (docType) {
              case "Credit Note":
                return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400";
              case "Debit Note":
                return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
              case "Self-Billing":
                return "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400";
              default:
                return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
            }
          };
          return (
            <Badge variant="outline" className={`text-xs border-0 ${getDocTypeStyle()}`}>
              {docType}
            </Badge>
          );
        },
      },
      {
        accessorKey: "vendor",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            data-testid="header-supplier"
          >
            Supplier
            {column.getIsSorted() === "asc" ? (
              <ArrowUp className="ml-2 h-3.5 w-3.5" />
            ) : column.getIsSorted() === "desc" ? (
              <ArrowDown className="ml-2 h-3.5 w-3.5" />
            ) : (
              <ArrowUpDown className="ml-2 h-3.5 w-3.5 opacity-50" />
            )}
          </Button>
        ),
      },
      {
        accessorKey: "date",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            data-testid="header-date"
          >
            Date
            {column.getIsSorted() === "asc" ? (
              <ArrowUp className="ml-2 h-3.5 w-3.5" />
            ) : column.getIsSorted() === "desc" ? (
              <ArrowDown className="ml-2 h-3.5 w-3.5" />
            ) : (
              <ArrowUpDown className="ml-2 h-3.5 w-3.5 opacity-50" />
            )}
          </Button>
        ),
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">{row.getValue("date")}</span>
        ),
      },
      {
        accessorKey: "dueDate",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            data-testid="header-due-date"
          >
            Due Date
            {column.getIsSorted() === "asc" ? (
              <ArrowUp className="ml-2 h-3.5 w-3.5" />
            ) : column.getIsSorted() === "desc" ? (
              <ArrowDown className="ml-2 h-3.5 w-3.5" />
            ) : (
              <ArrowUpDown className="ml-2 h-3.5 w-3.5 opacity-50" />
            )}
          </Button>
        ),
        cell: ({ row }) => {
          const dueDays = row.original.dueDays;
          const dueDate = row.getValue("dueDate") as string;
          const isOverdue = dueDays < 0;
          const isUrgent = dueDays >= 0 && dueDays <= 3;
          
          return (
            <div className="flex flex-col">
              <span className="text-sm">{dueDate}</span>
              <span className={`text-xs ${isOverdue ? "text-destructive font-medium" : isUrgent ? "text-chart-4 font-medium" : "text-muted-foreground"}`}>
                {isOverdue ? `${Math.abs(dueDays)} days overdue` : dueDays === 0 ? "Due today" : `Due in ${dueDays} days`}
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: "assignee",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            data-testid="header-assignee"
          >
            Case Owner
            {column.getIsSorted() === "asc" ? (
              <ArrowUp className="ml-2 h-3.5 w-3.5" />
            ) : column.getIsSorted() === "desc" ? (
              <ArrowDown className="ml-2 h-3.5 w-3.5" />
            ) : (
              <ArrowUpDown className="ml-2 h-3.5 w-3.5 opacity-50" />
            )}
          </Button>
        ),
        cell: ({ row }) => {
          const assignee = row.original.assignee;
          const taskOwners = row.original.taskOwners;
          const hasTaskOwners = taskOwners && taskOwners.length > 0;

          if (!hasTaskOwners) {
            return (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-2 cursor-default" data-testid={`assignee-${row.original.id}`}>
                    <div className="h-7 w-7 rounded-full bg-muted flex items-center justify-center text-xs font-medium">
                      {assignee.name.split(" ").map(n => n[0]).join("")}
                    </div>
                    <span className="text-sm">{assignee.name}</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p className="font-medium">{assignee.name}</p>
                  <p className="text-xs text-muted-foreground">{assignee.role}</p>
                </TooltipContent>
              </Tooltip>
            );
          }

          const waitingOwners = taskOwners.filter(t => t.resolutionStatus === "waiting");
          const activeOwners = taskOwners.filter(t => t.resolutionStatus !== "waiting" && t.resolutionStatus !== "resolved");

          return (
            <Popover>
              <PopoverTrigger asChild>
                <div className="flex items-center gap-2 cursor-pointer" data-testid={`assignee-${row.original.id}`}>
                  <div className="h-7 w-7 rounded-full bg-muted flex items-center justify-center text-xs font-medium flex-shrink-0">
                    {assignee.name.split(" ").map(n => n[0]).join("")}
                  </div>
                  <div>
                    <span className="text-sm block leading-tight">{assignee.name}</span>
                    <span className="text-xs text-muted-foreground">+{taskOwners.length} task owner{taskOwners.length !== 1 ? "s" : ""}</span>
                  </div>
                </div>
              </PopoverTrigger>
              <PopoverContent className="w-72 p-3" align="start" onClick={e => e.stopPropagation()}>
                <div className="space-y-3">
                  <div>
                    <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-1.5">Case Owner</p>
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center text-xs font-medium flex-shrink-0">
                        {assignee.name.split(" ").map(n => n[0]).join("")}
                      </div>
                      <div>
                        <p className="text-sm font-medium leading-tight">{assignee.name}</p>
                        <p className="text-xs text-muted-foreground">{assignee.role}</p>
                      </div>
                    </div>
                  </div>
                  {activeOwners.length > 0 && (
                    <div>
                      <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-1.5">Active Task Owners</p>
                      <div className="space-y-1.5">
                        {activeOwners.map((t, i) => (
                          <div key={i} className="flex items-center justify-between gap-2">
                            <span className="text-xs text-muted-foreground truncate">{t.exceptionType}</span>
                            <span className="text-xs font-medium text-foreground flex-shrink-0">{t.ownerRole}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {waitingOwners.length > 0 && (
                    <div>
                      <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-1.5">Waiting</p>
                      <div className="space-y-1.5">
                        {waitingOwners.map((t, i) => (
                          <div key={i} className="flex items-center justify-between gap-2">
                            <span className="text-xs text-muted-foreground truncate">{t.exceptionType}</span>
                            <span className="text-xs text-muted-foreground flex-shrink-0">waiting on {t.waitingOn}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </PopoverContent>
            </Popover>
          );
        },
        sortingFn: (rowA, rowB) => {
          return rowA.original.assignee.name.localeCompare(rowB.original.assignee.name);
        },
      },
      {
        accessorKey: "amount",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            data-testid="header-amount"
          >
            Amount
            {column.getIsSorted() === "asc" ? (
              <ArrowUp className="ml-2 h-3.5 w-3.5" />
            ) : column.getIsSorted() === "desc" ? (
              <ArrowDown className="ml-2 h-3.5 w-3.5" />
            ) : (
              <ArrowUpDown className="ml-2 h-3.5 w-3.5 opacity-50" />
            )}
          </Button>
        ),
        cell: ({ row }) => {
          const amount = row.getValue("amount") as string;
          const isCreditNote = row.original.docType === "Credit Note";
          // For credit notes, show positive value in green
          const displayAmount = isCreditNote ? amount.replace("-", "") : amount;
          return (
            <span className={`text-right font-mono font-medium block ${isCreditNote ? "text-green-600 dark:text-green-500" : ""}`}>
              {displayAmount}
            </span>
          );
        },
        sortingFn: (rowA, rowB) => {
          return rowA.original.amountRaw - rowB.original.amountRaw;
        },
      },
      {
        accessorKey: "status",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            data-testid="header-status"
          >
            Status
            {column.getIsSorted() === "asc" ? (
              <ArrowUp className="ml-2 h-3.5 w-3.5" />
            ) : column.getIsSorted() === "desc" ? (
              <ArrowDown className="ml-2 h-3.5 w-3.5" />
            ) : (
              <ArrowUpDown className="ml-2 h-3.5 w-3.5 opacity-50" />
            )}
          </Button>
        ),
        cell: ({ row }) => {
          const invoice = row.original;
          const context = invoice.statusContext || invoice.exceptionType;
          return (
            <StatusBadge 
              status={invoice.status} 
              context={context}
              showContext={!!context}
            />
          );
        },
      },
      {
        accessorKey: "aiConfidence",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            data-testid="header-ai-confidence"
          >
            AI Confidence
            {column.getIsSorted() === "asc" ? (
              <ArrowUp className="ml-2 h-3.5 w-3.5" />
            ) : column.getIsSorted() === "desc" ? (
              <ArrowDown className="ml-2 h-3.5 w-3.5" />
            ) : (
              <ArrowUpDown className="ml-2 h-3.5 w-3.5 opacity-50" />
            )}
          </Button>
        ),
        cell: ({ row }) => {
          const confidence = row.getValue("aiConfidence") as number | undefined;
          if (confidence === undefined) return null;
          return (
            <div className="flex items-center gap-2">
              <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className={`h-full ${confidence >= 90 ? "bg-green-600" : confidence >= 70 ? "bg-chart-4" : "bg-destructive"}`}
                  style={{ width: `${confidence}%` }}
                />
              </div>
              <span className="text-xs text-muted-foreground">{confidence}%</span>
            </div>
          );
        },
      },
      {
        accessorKey: "companyCode",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            data-testid="header-buyer"
          >
            Buyer
            {column.getIsSorted() === "asc" ? (
              <ArrowUp className="ml-2 h-3.5 w-3.5" />
            ) : column.getIsSorted() === "desc" ? (
              <ArrowDown className="ml-2 h-3.5 w-3.5" />
            ) : (
              <ArrowUpDown className="ml-2 h-3.5 w-3.5 opacity-50" />
            )}
          </Button>
        ),
        cell: ({ row }) => {
          const code = row.getValue("companyCode") as string | undefined;
          if (!code) return <span className="text-sm">-</span>;
          const name = COMPANY_CODE_NAMES[code] || code;
          return (
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-sm cursor-help" data-testid={`buyer-${row.original.id}`}>
                  {name}
                </span>
              </TooltipTrigger>
              <TooltipContent>
                <span className="font-mono">{code}</span>
              </TooltipContent>
            </Tooltip>
          );
        },
      },
      {
        accessorKey: "currency",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            data-testid="header-currency"
          >
            Currency
            {column.getIsSorted() === "asc" ? (
              <ArrowUp className="ml-2 h-3.5 w-3.5" />
            ) : column.getIsSorted() === "desc" ? (
              <ArrowDown className="ml-2 h-3.5 w-3.5" />
            ) : (
              <ArrowUpDown className="ml-2 h-3.5 w-3.5 opacity-50" />
            )}
          </Button>
        ),
        cell: ({ row }) => <span className="text-sm text-center block">{row.getValue("currency") || "-"}</span>,
      },
      {
        accessorKey: "poNumber",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            data-testid="header-po-number"
          >
            PO #
            {column.getIsSorted() === "asc" ? (
              <ArrowUp className="ml-2 h-3.5 w-3.5" />
            ) : column.getIsSorted() === "desc" ? (
              <ArrowDown className="ml-2 h-3.5 w-3.5" />
            ) : (
              <ArrowUpDown className="ml-2 h-3.5 w-3.5 opacity-50" />
            )}
          </Button>
        ),
        cell: ({ row }) => <span className="text-sm font-mono">{row.getValue("poNumber") || "-"}</span>,
      },
      {
        id: "actions",
        enableHiding: false,
        cell: ({ row, table }) => {
          const invoice = row.original;
          const selectedCount = Object.keys(table.getState().rowSelection).length;
          const isMultiSelected = selectedCount > 1;
          
          if (isMultiSelected) {
            return (
              <div className="h-9 w-9 flex items-center justify-center">
                <span className="text-xs text-muted-foreground">-</span>
              </div>
            );
          }
          
          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => e.stopPropagation()}
                  data-testid={`button-actions-${invoice.id}`}
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    onViewDetails?.(invoice.invoiceNumber);
                  }}
                  data-testid={`action-view-${invoice.id}`}
                >
                  <Eye className="mr-2 h-4 w-4" />
                  View details
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    setAuditPacketModalInvoices([invoice]);
                    setAuditPacketsContents({ originalDoc: true, fieldVersions: true, workflowHistory: true, ruleResults: true, comments: true, attachments: true, exceptionHistory: true, lockHistory: false, statusTimeline: false });
                    setAuditPacketsGenerating(false);
                    setAuditPacketsProgress(0);
                    setBulkAuditPacketsDialogOpen(true);
                  }}
                  data-testid={`action-audit-packet-${invoice.id}`}
                >
                  <Package className="mr-2 h-4 w-4" />
                  Generate Audit Packet
                </DropdownMenuItem>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger
                    onClick={(e) => e.stopPropagation()}
                    data-testid={`action-download-${invoice.id}`}
                  >
                    <Paperclip className="mr-2 h-4 w-4" />
                    Download attachments
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    <DropdownMenuItem
                      onClick={(e) => e.stopPropagation()}
                      data-testid={`action-download-primary-${invoice.id}`}
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Primary attachment only
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={(e) => e.stopPropagation()}
                      data-testid={`action-download-all-${invoice.id}`}
                    >
                      <Download className="mr-2 h-4 w-4" />
                      All attachments
                    </DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuItem
                  onClick={(e) => e.stopPropagation()}
                  data-testid={`action-comment-${invoice.id}`}
                >
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Add comment
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => e.stopPropagation()}
                  data-testid={`action-copy-${invoice.id}`}
                >
                  <Copy className="mr-2 h-4 w-4" />
                  Copy Document #
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={(e) => e.stopPropagation()}
                  data-testid={`action-withdraw-${invoice.id}`}
                >
                  <Ban className="mr-2 h-4 w-4" />
                  Withdraw
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => e.stopPropagation()}
                  data-testid={`action-cancel-${invoice.id}`}
                >
                  <FileX className="mr-2 h-4 w-4" />
                  Cancel
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => e.stopPropagation()}
                  data-testid={`action-credit-note-${invoice.id}`}
                >
                  <FilePlus className="mr-2 h-4 w-4" />
                  Create credit note
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => e.stopPropagation()}
                  data-testid={`action-remind-${invoice.id}`}
                >
                  <Bell className="mr-2 h-4 w-4" />
                  Remind Approver
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    [onViewDetails, onApprove, onReject]
  );

  const table = useReactTable({
    data: filteredInvoices,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getRowId: (row) => row.id,
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnFiltersChange: setColumnFilters,
    onRowSelectionChange: setRowSelection,
    onColumnOrderChange: setColumnOrder,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    globalFilterFn: (row, _columnId, filterValue) => {
      if (!filterValue || !filterValue.trim()) return true;
      const inv = row.original;

      const fieldMap: Record<string, string[]> = {
        vendor: [inv.vendor],
        supplier: [inv.vendor],
        status: [inv.status, inv.statusContext ?? ""],
        po: [inv.poNumber ?? ""],
        "po#": [inv.poNumber ?? ""],
        invoice: [inv.invoiceNumber],
        inv: [inv.invoiceNumber],
        doc: [inv.docType],
        type: [inv.docType],
        company: [inv.companyCode ?? ""],
        buyer: [inv.companyCode ?? ""],
        entity: [inv.companyCode ?? ""],
        currency: [inv.currency ?? ""],
        assignee: [inv.assignee.name, inv.assignee.role],
        owner: [inv.assignee.name],
        line: inv.lineDescriptions ?? [],
        desc: inv.lineDescriptions ?? [],
        description: inv.lineDescriptions ?? [],
        gl: [inv.glAccount ?? ""],
        cost: [inv.costCenter ?? ""],
        exception: [inv.exceptionType ?? "", inv.statusContext ?? ""],
        amount: [inv.amount, String(inv.amountRaw)],
        date: [inv.date, inv.dueDate],
      };

      const allValues = [
        inv.invoiceNumber,
        inv.vendor,
        inv.amount,
        inv.status,
        inv.statusContext ?? "",
        inv.docType,
        inv.assignee.name,
        inv.assignee.role,
        inv.poNumber ?? "",
        inv.companyCode ?? "",
        inv.currency ?? "",
        inv.date,
        inv.dueDate,
        inv.exceptionType ?? "",
        inv.glAccount ?? "",
        inv.costCenter ?? "",
        ...(inv.lineDescriptions ?? []),
      ].filter(Boolean).map((v) => String(v).toLowerCase());

      const raw = filterValue.trim();
      const tokens: string[] = [];
      const tokenRegex = /"([^"]+)"|(\S+)/g;
      let m: RegExpExecArray | null;
      while ((m = tokenRegex.exec(raw)) !== null) {
        tokens.push((m[1] ?? m[2]).toLowerCase());
      }

      return tokens.every((token) => {
        const colonIdx = token.indexOf(":");
        if (colonIdx > 0) {
          const prefix = token.slice(0, colonIdx);
          const val = token.slice(colonIdx + 1);
          if (!val) return true;
          const fields = fieldMap[prefix];
          if (fields) {
            return fields.some((f) => String(f).toLowerCase().includes(val));
          }
        }
        return allValues.some((v) => v.includes(token));
      });
    },
    state: {
      sorting,
      columnVisibility,
      columnFilters,
      rowSelection,
      globalFilter,
      columnOrder,
      pagination,
    },
    initialState: {
      columnVisibility: {
        companyCode: false,
        currency: false,
        poNumber: false,
      },
    },
  });

  useEffect(() => {
    setRowSelection({});
    setIsAllFilteredSelected(false);
    setShowSelectAllPrompt(false);
  }, [activeStatusTab, activeFilterRules, activeFilterLogic]);

  const allColumns = table.getAllColumns().filter((col) => col.getCanHide());

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    STATUS_TABS.forEach(tab => {
      counts[tab.id] = invoices.filter(tab.filter).length;
    });
    return counts;
  }, [invoices]);

  const selectedRows = table.getSelectedRowModel().rows;
  const selectedInvoices = isAllFilteredSelected 
    ? filteredInvoices 
    : selectedRows.map(row => row.original);
  const selectedCount = selectedInvoices.length;
  const hasSelection = selectedCount > 0;

  const totalFilteredCount = filteredInvoices.length;
  const currentPageRowCount = table.getRowModel().rows.length;
  const isAllPageSelected = table.getIsAllPageRowsSelected();
  const hasMorePages = totalFilteredCount > currentPageRowCount;

  const getEligibleInvoices = (action: BulkActionType): Invoice[] => {
    const eligibleStatuses = BULK_ACTION_ELIGIBILITY[action].eligibleStatuses;
    return selectedInvoices.filter(inv => eligibleStatuses.includes(inv.status));
  };

  const isActionEnabled = (action: BulkActionType): boolean => {
    return getEligibleInvoices(action).length > 0;
  };

  const filteredReassignUsers = useMemo(() => {
    if (bulkReassignSearch.length < 2) return [];
    const query = bulkReassignSearch.toLowerCase();
    return MOCK_ASSIGNEES.filter(
      (user) =>
        user.name.toLowerCase().includes(query) ||
        user.role.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query)
    );
  }, [bulkReassignSearch]);

  const mentionFilteredUsers = useMemo(() => {
    if (!mentionQuery) return MOCK_ASSIGNEES.slice(0, 5);
    const query = mentionQuery.toLowerCase();
    return MOCK_ASSIGNEES.filter(
      (user) =>
        user.name.toLowerCase().includes(query) ||
        user.role.toLowerCase().includes(query)
    ).slice(0, 5);
  }, [mentionQuery]);

  const handleCommentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    const cursorPos = e.target.selectionStart;
    setBulkComment(value);

    const textBeforeCursor = value.slice(0, cursorPos);
    const mentionMatch = textBeforeCursor.match(/@(\w*)$/);

    if (mentionMatch) {
      setMentionQuery(mentionMatch[1]);
      setMentionPosition({ start: cursorPos - mentionMatch[0].length, end: cursorPos });
      setShowMentionPopup(true);
    } else {
      setShowMentionPopup(false);
      setMentionPosition(null);
      setMentionQuery("");
    }
  };

  const insertMention = (user: typeof MOCK_ASSIGNEES[0]) => {
    if (!mentionPosition) return;
    const before = bulkComment.slice(0, mentionPosition.start);
    const after = bulkComment.slice(mentionPosition.end);
    const newComment = `${before}@${user.name} ${after}`;
    setBulkComment(newComment);
    setShowMentionPopup(false);
    setMentionPosition(null);
    setMentionQuery("");
  };

  const selectReassignUser = (user: typeof MOCK_ASSIGNEES[0]) => {
    setBulkReassignTo(user.id);
    setBulkReassignSearch(user.name);
  };

  const handleBulkAction = (action: BulkActionType) => {
    const eligible = getEligibleInvoices(action);
    const actionLabel = BULK_ACTION_ELIGIBILITY[action].label;
    
    if (eligible.length === 0) {
      toast({
        title: "No eligible documents",
        description: `None of the selected documents are eligible for "${actionLabel}".`,
        variant: "destructive",
      });
      return;
    }
    
    switch (action) {
      case "remind":
        setBulkReminderMessage("");
        setBulkRemindDialogOpen(true);
        break;
      case "reassign":
        setBulkReassignTo("");
        setBulkReassignSearch("");
        setBulkReassignDialogOpen(true);
        break;
      case "comment":
        setBulkComment("");
        setBulkCommentDialogOpen(true);
        break;
      case "changeStatus":
        setBulkNewStatus("");
        setBulkStatusDialogOpen(true);
        break;
      case "withdraw":
        setBulkWithdrawReason("");
        setBulkWithdrawDialogOpen(true);
        break;
      case "export":
        setExportTab("data");
        setExportFormat("csv");
        setExportColumns(DEFAULT_EXPORT_COLUMNS.map(c => ({ ...c })));
        setExportIncludeAttachments(false);
        setExportAttachmentOption("primary");
        setEmailReportAddress("");
        setEmailReportSchedule("now");
        setEmailReportFormat("csv");
        setBulkExportDialogOpen(true);
        break;
    }
  };

  const executeBulkAction = (action: BulkActionType, successMessage?: string) => {
    const eligible = getEligibleInvoices(action);
    const skipped = selectedCount - eligible.length;
    const actionLabel = BULK_ACTION_ELIGIBILITY[action].label;
    
    setBulkActionLoading(true);
    
    setTimeout(() => {
      setBulkActionLoading(false);
      
      if (skipped > 0) {
        toast({
          title: successMessage || `${actionLabel} completed`,
          description: `Action performed on ${eligible.length} document${eligible.length > 1 ? 's' : ''}. ${skipped} document${skipped > 1 ? 's were' : ' was'} skipped (status incompatible).`,
        });
      } else {
        toast({
          title: successMessage || `${actionLabel} completed`,
          description: `Action performed on ${eligible.length} document${eligible.length > 1 ? 's' : ''}.`,
        });
      }
      
      handleClearSelection();
    }, 800);
  };

  const handleRemindSubmit = () => {
    executeBulkAction("remind", "Reminders sent");
    setBulkRemindDialogOpen(false);
  };

  const handleReassignSubmit = () => {
    const assignee = MOCK_ASSIGNEES.find(a => a.id === bulkReassignTo);
    executeBulkAction("reassign", `Documents reassigned to ${assignee?.name || "new assignee"}`);
    setBulkReassignDialogOpen(false);
  };

  const handleCommentSubmit = () => {
    executeBulkAction("comment", "Comments added");
    setBulkCommentDialogOpen(false);
  };

  const handleStatusSubmit = () => {
    const status = AVAILABLE_STATUSES.find(s => s.value === bulkNewStatus);
    executeBulkAction("changeStatus", `Status changed to ${status?.label || bulkNewStatus}`);
    setBulkStatusDialogOpen(false);
  };

  const handleWithdrawSubmit = () => {
    executeBulkAction("withdraw", "Documents withdrawn");
    setBulkWithdrawDialogOpen(false);
  };

  const handleExportDataSubmit = () => {
    const eligible = getEligibleInvoices("export");
    if (exportCheckedCount === 0) {
      toast({ title: "No columns selected", description: "Select at least one column to export.", variant: "destructive" });
      return;
    }
    setBulkActionLoading(true);
    setTimeout(() => {
      const timestamp = new Date().toISOString().slice(0, 10);
      if (exportFormat === "csv") {
        const csv = generateCSV(eligible, exportColumns);
        downloadFile(csv, `invoices_export_${timestamp}.csv`, "text/csv;charset=utf-8;");
      } else {
        const xlsx = generateXLSX(eligible, exportColumns);
        downloadFile(xlsx, `invoices_export_${timestamp}.xls`, "application/vnd.ms-excel");
      }
      if (exportIncludeAttachments) {
        toast({
          title: "Export complete",
          description: `Exported ${eligible.length} document${eligible.length > 1 ? 's' : ''} as ${exportFormat === "csv" ? "CSV" : "Excel"}. Attachment ZIP is being prepared separately.`,
        });
      } else {
        toast({
          title: "Export complete",
          description: `Exported ${eligible.length} document${eligible.length > 1 ? 's' : ''} as ${exportFormat === "csv" ? "CSV" : "Excel"}.`,
        });
      }
      setBulkActionLoading(false);
      setBulkExportDialogOpen(false);
      handleClearSelection();
    }, 500);
  };

  const handleExportAttachmentsSubmit = () => {
    const eligible = getEligibleInvoices("export");
    setBulkActionLoading(true);
    setTimeout(() => {
      toast({
        title: "Download started",
        description: `Preparing ${exportAttachmentOption === "all" ? "all attachments" : "primary documents"} for ${eligible.length} document${eligible.length > 1 ? 's' : ''}.`,
      });
      setBulkActionLoading(false);
      setBulkExportDialogOpen(false);
      handleClearSelection();
    }, 800);
  };

  const handleEmailReportSubmit = () => {
    const eligible = getEligibleInvoices("export");
    if (!emailReportAddress.trim()) {
      toast({ title: "Email required", description: "Enter a recipient email address.", variant: "destructive" });
      return;
    }
    setBulkActionLoading(true);
    setTimeout(() => {
      const scheduleLabels: Record<string, string> = { now: "One-time report", daily: "Daily report", weekly: "Weekly report", monthly: "Monthly report" };
      if (emailReportSchedule === "now") {
        toast({
          title: "Report sent",
          description: `${emailReportFormat === "csv" ? "CSV" : "Excel"} report for ${eligible.length} document${eligible.length > 1 ? 's' : ''} sent to ${emailReportAddress}.`,
        });
      } else {
        toast({
          title: "Report scheduled",
          description: `${scheduleLabels[emailReportSchedule]} (${emailReportFormat === "csv" ? "CSV" : "Excel"}) will be sent to ${emailReportAddress}.`,
        });
      }
      setBulkActionLoading(false);
      setBulkExportDialogOpen(false);
      handleClearSelection();
    }, 800);
  };

  const generateInvoiceAuditPDF = (invoice: Invoice): InstanceType<typeof jsPDF> => {
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pw = doc.internal.pageSize.getWidth();
    const ph = doc.internal.pageSize.getHeight();
    const ml = 20, mr = 20, mt = 20;
    const cw = pw - ml - mr;
    const now = new Date();
    const dateStr = now.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    const timeStr = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    const uuid = `AP-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
    const heading = (text: string, y: number, size = 11) => {
      doc.setFontSize(size); doc.setFont("helvetica", "bold"); doc.setTextColor(30, 30, 30);
      doc.text(text, ml, y); return y + size * 0.5;
    };
    const drawTableRow = (cols: { text: string; x: number; w: number }[], y: number, isHeader = false, isOdd = false) => {
      const rh = 7;
      if (isHeader) { doc.setFillColor(240, 240, 240); doc.rect(ml, y, cw, rh, "F"); }
      else if (isOdd) { doc.setFillColor(250, 250, 250); doc.rect(ml, y, cw, rh, "F"); }
      doc.setDrawColor(200, 200, 200); doc.rect(ml, y, cw, rh, "S");
      doc.setFontSize(8); doc.setFont("helvetica", isHeader ? "bold" : "normal"); doc.setTextColor(isHeader ? 30 : 60, isHeader ? 30 : 60, isHeader ? 30 : 60);
      cols.forEach(col => { doc.text(col.text.substring(0, 42), col.x + 2, y + 4.8); });
      return y + rh;
    };
    // PAGE 1 — Cover
    doc.setFillColor(250, 248, 255); doc.rect(0, 0, pw, ph, "F");
    doc.setFillColor(220, 30, 100); doc.rect(0, 0, pw, 8, "F");
    doc.setFontSize(22); doc.setFont("helvetica", "bold"); doc.setTextColor(30, 30, 30);
    doc.text("Audit Evidence Package", pw / 2, 50, { align: "center" });
    doc.setFontSize(11); doc.setFont("helvetica", "normal"); doc.setTextColor(80, 80, 80);
    doc.text("Alevate AP v2.0 | Bulk Export", pw / 2, 60, { align: "center" });
    doc.setDrawColor(200, 200, 200); doc.line(ml, 70, pw - mr, 70);
    const cvRows = [
      ["Invoice", invoice.invoiceNumber],
      ["Supplier", invoice.vendor],
      ["Amount", `${invoice.amount} ${invoice.currency || "USD"}`],
      ["Status", invoice.status + (invoice.statusContext ? ` — ${invoice.statusContext}` : "")],
      ["Doc Type", invoice.docType],
      ["Generated by", "Current User · AP Manager"],
      ["Generated on", `${dateStr} at ${timeStr}`],
      ["Document ID", uuid],
    ];
    let cy = 82;
    cvRows.forEach(([k, v]) => {
      doc.setFontSize(10); doc.setFont("helvetica", "bold"); doc.setTextColor(60, 60, 60);
      doc.text(k + ":", ml, cy); doc.setFont("helvetica", "normal"); doc.text(v, ml + 52, cy); cy += 10;
    });
    doc.setFillColor(220, 30, 100); doc.rect(0, ph - 8, pw, 8, "F");
    // PAGE 2 — Invoice Summary
    doc.addPage();
    heading("Invoice Summary", mt + 5, 14); doc.setDrawColor(200, 200, 200); doc.line(ml, mt + 10, pw - mr, mt + 10);
    const sumRows: [string, string][] = [
      ["Invoice Number", invoice.invoiceNumber],
      ["Invoice Date", invoice.date],
      ["Due Date", invoice.dueDate],
      ["Supplier", invoice.vendor],
      ["Total Amount", `${invoice.amount} ${invoice.currency || "USD"}`],
      ["PO Reference", invoice.poNumber || "—"],
      ["Company Code", invoice.companyCode || "—"],
      ["Currency", invoice.currency || "USD"],
      ["Current Status", invoice.status + (invoice.statusContext ? ` — ${invoice.statusContext}` : "")],
      ["Assignee", `${invoice.assignee.name} · ${invoice.assignee.role}`],
    ];
    let sy = mt + 18;
    sy = drawTableRow([{ text: "Field", x: ml, w: 60 }, { text: "Value", x: ml + 62, w: cw - 62 }], sy, true);
    sumRows.forEach(([f, v], i) => { sy = drawTableRow([{ text: f, x: ml, w: 60 }, { text: v, x: ml + 62, w: cw - 62 }], sy, false, i % 2 === 0); });
    // PAGE 3 — Field History
    doc.addPage();
    heading("Field History (OCR Extraction)", mt + 5, 14); doc.setDrawColor(200, 200, 200); doc.line(ml, mt + 10, pw - mr, mt + 10);
    const fhRows: [string, string, string][] = [
      ["invoiceNumber", invoice.invoiceNumber, "System"],
      ["invoiceDate", invoice.date, "System"],
      ["supplierName", invoice.vendor, "System"],
      ["totalAmount", invoice.amount, "System"],
      ["poReference", invoice.poNumber || "—", "System"],
      ["currency", invoice.currency || "USD", "System"],
    ];
    let fhy = mt + 18;
    fhy = drawTableRow([{ text: "Field", x: ml, w: 50 }, { text: "Extracted Value", x: ml + 52, w: 60 }, { text: "Source", x: ml + 114, w: cw - 114 }], fhy, true);
    fhRows.forEach(([f, v, src], i) => { fhy = drawTableRow([{ text: f, x: ml, w: 50 }, { text: v, x: ml + 52, w: 60 }, { text: src, x: ml + 114, w: cw - 114 }], fhy, false, i % 2 === 0); });
    // PAGE 4 — Certification
    doc.addPage();
    doc.setFillColor(250, 248, 255); doc.rect(0, 0, pw, ph, "F");
    doc.setFillColor(220, 30, 100); doc.rect(0, 0, pw, 8, "F");
    heading("Certification", mt + 5, 14); doc.setDrawColor(200, 200, 200); doc.line(ml, mt + 10, pw - mr, mt + 10);
    doc.setFontSize(10); doc.setFont("helvetica", "normal"); doc.setTextColor(60, 60, 60);
    const certLine1 = `This Audit Evidence Package for ${invoice.invoiceNumber} was generated by Alevate AP v2.0 as part of a bulk export on ${dateStr} at ${timeStr}.`;
    const certLine2 = `Document ID: ${uuid}. This document was generated automatically and constitutes a complete audit evidence record.`;
    doc.text(certLine1, ml, mt + 25, { maxWidth: cw });
    doc.text(certLine2, ml, mt + 40, { maxWidth: cw });
    doc.setFillColor(220, 30, 100); doc.rect(0, ph - 8, pw, 8, "F");
    return doc;
  };

  const handleGenerateAuditPackets = async () => {
    const invoices = auditPacketModalInvoices;
    if (invoices.length === 0) return;
    setAuditPacketsGenerating(true);
    setAuditPacketsProgress(0);
    auditPacketsAbortRef.current = false;
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "");
    try {
      if (invoices.length === 1) {
        // Single — direct PDF download
        setAuditPacketsCurrentInvoiceId(invoices[0].invoiceNumber);
        await new Promise(r => setTimeout(r, 80));
        const doc = generateInvoiceAuditPDF(invoices[0]);
        doc.save(`AuditPacket_${invoices[0].invoiceNumber}_${dateStr}.pdf`);
        setAuditPacketsProgress(100);
      } else {
        // Multiple — ZIP
        const zip = new JSZip();
        for (let i = 0; i < invoices.length; i++) {
          if (auditPacketsAbortRef.current) break;
          setAuditPacketsCurrentInvoiceId(invoices[i].invoiceNumber);
          await new Promise(r => setTimeout(r, 60));
          const doc = generateInvoiceAuditPDF(invoices[i]);
          const pdfBytes = doc.output("arraybuffer");
          zip.file(`AuditPacket_${invoices[i].invoiceNumber}_${dateStr}.pdf`, pdfBytes);
          setAuditPacketsProgress(Math.round(((i + 1) / invoices.length) * 100));
        }
        if (!auditPacketsAbortRef.current) {
          const blob = await zip.generateAsync({ type: "blob" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url; a.download = `AuditPackets_${dateStr}_${invoices.length}invoices.zip`;
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }
      }
      if (!auditPacketsAbortRef.current) {
        setAuditPacketsGenerating(false);
        setBulkAuditPacketsDialogOpen(false);
        handleClearSelection();
        const zipName = invoices.length > 1 ? `AuditPackets_${dateStr}_${invoices.length}invoices.zip` : `AuditPacket_${invoices[0].invoiceNumber}_${dateStr}.pdf`;
        toast({ title: `${invoices.length} audit packet${invoices.length > 1 ? "s" : ""} downloaded`, description: `Downloaded successfully. Filename: ${zipName}` });
      }
    } catch {
      setAuditPacketsGenerating(false);
      toast({ title: "Generation failed", description: "An error occurred while generating audit packets.", variant: "destructive" });
    }
  };

  const handleSelectAllFiltered = () => {
    const allRowsSelection: Record<string, boolean> = {};
    filteredInvoices.forEach((invoice) => {
      allRowsSelection[invoice.id] = true;
    });
    setRowSelection(allRowsSelection);
    setIsAllFilteredSelected(true);
    setShowSelectAllPrompt(false);
  };

  const handleClearSelection = () => {
    setRowSelection({});
    setIsAllFilteredSelected(false);
    setShowSelectAllPrompt(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-6 border-b overflow-x-auto">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.id}
            className={`relative py-2.5 text-sm transition-colors whitespace-nowrap ${
              activeStatusTab === tab.id 
                ? 'text-primary font-medium' 
                : 'text-muted-foreground hover:text-foreground'
            }`}
            onClick={() => setActiveStatusTab(tab.id)}
            data-testid={`tab-status-${tab.id}`}
          >
            {tab.label}
            {statusCounts[tab.id] > 0 && (
              <span className="ml-1.5 text-xs text-muted-foreground">({statusCounts[tab.id]})</span>
            )}
            {activeStatusTab === tab.id && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>
        ))}
      </div>

      {hasSelection && (
        <div className="bg-primary/5 border border-primary/20 rounded-lg p-3 flex items-center justify-between gap-4 flex-wrap" data-testid="bulk-action-bar">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Checkbox 
                checked={true} 
                onCheckedChange={() => handleClearSelection()} 
                data-testid="checkbox-bulk-clear"
              />
              <span className="text-sm font-medium">
                {isAllFilteredSelected 
                  ? `All ${totalFilteredCount} documents selected` 
                  : `${selectedCount} document${selectedCount > 1 ? 's' : ''} selected`}
              </span>
            </div>
            {showSelectAllPrompt && hasMorePages && !isAllFilteredSelected && (
              <button
                className="text-sm text-primary hover:underline"
                onClick={handleSelectAllFiltered}
                data-testid="button-select-all-filtered"
              >
                Select all {totalFilteredCount} documents in filter
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleBulkAction("remind")}
              disabled={!isActionEnabled("remind")}
              data-testid="bulk-action-remind"
            >
              <Bell className="h-4 w-4 mr-2" />
              Remind Approvers
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleBulkAction("reassign")}
              disabled={!isActionEnabled("reassign")}
              data-testid="bulk-action-reassign"
            >
              <UserPlus className="h-4 w-4 mr-2" />
              Reassign
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleBulkAction("export")}
              disabled={!isActionEnabled("export")}
              data-testid="bulk-action-export"
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setAuditPacketModalInvoices(selectedInvoices);
                setAuditPacketsContents({ originalDoc: true, fieldVersions: true, workflowHistory: true, ruleResults: true, comments: true, attachments: true, exceptionHistory: true, lockHistory: false, statusTimeline: false });
                setAuditPacketsGenerating(false);
                setAuditPacketsProgress(0);
                setBulkAuditPacketsDialogOpen(true);
              }}
              data-testid="bulk-action-audit-packets"
            >
              <Package className="h-4 w-4 mr-2" />
              Audit Packets
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleBulkAction("comment")}
              disabled={!isActionEnabled("comment")}
              data-testid="bulk-action-comment"
            >
              <MessageSquare className="h-4 w-4 mr-2" />
              Add Comment
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleBulkAction("changeStatus")}
              disabled={!isActionEnabled("changeStatus")}
              data-testid="bulk-action-status"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Change Status
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleBulkAction("withdraw")}
              disabled={!isActionEnabled("withdraw")}
              data-testid="bulk-action-withdraw"
            >
              <Undo2 className="h-4 w-4 mr-2" />
              Withdraw
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearSelection}
              data-testid="bulk-action-clear"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2 flex-1 min-w-[200px] max-w-lg">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search documents, suppliers, line items..."
              value={globalFilter ?? ""}
              onChange={(e) => setGlobalFilter(e.target.value)}
              className="pl-9 pr-8 h-9"
              data-testid="input-global-search"
            />
            {globalFilter && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6"
                onClick={() => setGlobalFilter("")}
                data-testid="button-clear-search"
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="flex-shrink-0 text-muted-foreground" data-testid="button-search-help">
                <Info className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" align="start" className="w-72 p-3 text-xs space-y-2">
              <p className="font-semibold text-sm">Smart search</p>
              <p className="text-muted-foreground">Type multiple words to narrow results — all terms must match. Use <span className="font-mono bg-muted px-1 rounded">field:value</span> to target a specific field.</p>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1 pt-1 text-muted-foreground">
                <span className="font-mono text-foreground">vendor:office</span><span>Supplier name</span>
                <span className="font-mono text-foreground">status:exception</span><span>Document status</span>
                <span className="font-mono text-foreground">po:PO-2024</span><span>PO number</span>
                <span className="font-mono text-foreground">line:laptop</span><span>Line description</span>
                <span className="font-mono text-foreground">gl:6100</span><span>GL account</span>
                <span className="font-mono text-foreground">cost:CC-1000</span><span>Cost centre</span>
                <span className="font-mono text-foreground">assignee:chen</span><span>Assigned to</span>
                <span className="font-mono text-foreground">company:US01</span><span>Company code</span>
                <span className="font-mono text-foreground">doc:credit</span><span>Document type</span>
                <span className="font-mono text-foreground">currency:eur</span><span>Currency</span>
              </div>
              <p className="text-muted-foreground pt-1">Wrap phrases in <span className="font-mono bg-muted px-1 rounded">"quotes"</span> to search as an exact phrase.</p>
            </TooltipContent>
          </Tooltip>
        </div>

        <div className="flex items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" data-testid="button-columns">
                <Columns3 className="h-4 w-4 mr-2" />
                Columns
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-56 p-2">
              <div className="space-y-1">
                <div className="px-2 py-1.5 text-sm font-medium">Customize columns</div>
                <div className="border-t my-1" />
                {columnOrder
                  .filter((colId) => allColumns.some((c) => c.id === colId))
                  .map((colId) => {
                    const column = allColumns.find((c) => c.id === colId);
                    if (!column) return null;
                    return (
                      <div
                        key={column.id}
                        draggable
                        onDragStart={(e) => {
                          setDraggedColumn(column.id);
                          e.dataTransfer.effectAllowed = "move";
                        }}
                        onDragEnd={() => setDraggedColumn(null)}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = "move";
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (draggedColumn && draggedColumn !== column.id) {
                            const newOrder = [...columnOrder];
                            const fromIndex = newOrder.indexOf(draggedColumn);
                            const toIndex = newOrder.indexOf(column.id);
                            newOrder.splice(fromIndex, 1);
                            newOrder.splice(toIndex, 0, draggedColumn);
                            setColumnOrder(newOrder);
                          }
                          setDraggedColumn(null);
                        }}
                        className={`flex items-center gap-2 px-2 py-1.5 rounded-md cursor-grab active:cursor-grabbing hover-elevate ${
                          draggedColumn === column.id ? "opacity-50 bg-muted" : ""
                        }`}
                        data-testid={`reorder-column-${column.id}`}
                      >
                        <GripVertical className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                        <Checkbox
                          checked={column.getIsVisible()}
                          onCheckedChange={(value) => column.toggleVisibility(!!value)}
                          onClick={(e) => e.stopPropagation()}
                          className="data-[state=checked]:bg-[#E31B54] data-[state=checked]:border-[#E31B54]"
                          data-testid={`toggle-column-${column.id}`}
                        />
                        <span className="text-sm flex-1 truncate">{COLUMN_CONFIG[column.id]?.label || column.id}</span>
                      </div>
                    );
                  })}
              </div>
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" data-testid="button-views">
                <LayoutGrid className="h-4 w-4 mr-2" />
                Views
                {savedViews.length > 0 && (
                  <Badge variant="secondary" className="ml-2 h-5 px-1.5">
                    {savedViews.length}
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-64 p-2">
              <div className="space-y-2">
                <div className="flex items-center justify-between px-2 py-1">
                  <span className="text-sm font-medium">Saved Views</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2"
                    onClick={() => setIsViewDialogOpen(true)}
                    data-testid="button-save-view"
                  >
                    <Save className="h-3.5 w-3.5 mr-1" />
                    Save Current
                  </Button>
                </div>
                {savedViews.length === 0 ? (
                  <p className="text-xs text-muted-foreground px-2 py-3 text-center">
                    No saved views yet
                  </p>
                ) : (
                  <div className="space-y-1">
                    {savedViews.map((view) => (
                      <div
                        key={view.id}
                        className="flex items-center justify-between px-2 py-1.5 rounded-md hover-elevate"
                      >
                        <button
                          className="flex-1 text-left text-sm"
                          onClick={() => handleLoadView(view)}
                          data-testid={`load-view-${view.id}`}
                        >
                          {view.name}
                          {defaultViewId === view.id && (
                            <Badge variant="secondary" className="ml-2 text-xs">Default</Badge>
                          )}
                        </button>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => handleSetDefaultView(defaultViewId === view.id ? null : view.id)}
                            data-testid={`default-view-${view.id}`}
                            title={defaultViewId === view.id ? "Remove default" : "Set as default"}
                          >
                            {defaultViewId === view.id ? (
                              <Star className="h-3.5 w-3.5 fill-chart-4 text-chart-4" />
                            ) : (
                              <StarOff className="h-3.5 w-3.5" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => {
                              setEditingView(view);
                              setNewViewName(view.name);
                              setIsViewDialogOpen(true);
                            }}
                            data-testid={`edit-view-${view.id}`}
                            title="Rename view"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-destructive"
                            onClick={() => handleDeleteView(view.id)}
                            data-testid={`delete-view-${view.id}`}
                            title="Delete view"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" data-testid="button-filters">
                <Filter className="h-4 w-4 mr-2" />
                Filters
                {savedFilters.length > 0 && (
                  <Badge variant="secondary" className="ml-2 h-5 px-1.5">
                    {savedFilters.length}
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-2">
              <div className="space-y-2">
                <div className="flex items-center justify-between px-2 py-1">
                  <span className="text-sm font-medium">Saved Filters</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2"
                    onClick={() => {
                      setEditingFilter(null);
                      setFilterRules([{ id: Date.now().toString(), field: "invoiceNumber", operator: "contains", value: "" }]);
                      setFilterLogic("and");
                      setNewFilterName("");
                      setIsFilterDialogOpen(true);
                    }}
                    data-testid="button-create-filter"
                  >
                    <Plus className="h-3.5 w-3.5 mr-1" />
                    Create New
                  </Button>
                </div>
                {savedFilters.length === 0 ? (
                  <p className="text-xs text-muted-foreground px-2 py-3 text-center">
                    No saved filters yet
                  </p>
                ) : (
                  <div className="space-y-1">
                    {savedFilters.map((filter) => (
                      <div
                        key={filter.id}
                        className="flex items-center justify-between px-2 py-1.5 rounded-md hover-elevate"
                      >
                        <button
                          className="flex-1 text-left text-sm"
                          onClick={() => handleLoadFilter(filter)}
                          data-testid={`load-filter-${filter.id}`}
                        >
                          {filter.name}
                          {defaultFilterId === filter.id && (
                            <Badge variant="secondary" className="ml-2 text-xs">Default</Badge>
                          )}
                        </button>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => handleSetDefaultFilter(defaultFilterId === filter.id ? null : filter.id)}
                            data-testid={`default-filter-${filter.id}`}
                            title={defaultFilterId === filter.id ? "Remove default" : "Set as default"}
                          >
                            {defaultFilterId === filter.id ? (
                              <Star className="h-3.5 w-3.5 fill-chart-4 text-chart-4" />
                            ) : (
                              <StarOff className="h-3.5 w-3.5" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => {
                              setEditingFilter(filter);
                              setNewFilterName(filter.name);
                              setFilterRules(filter.rules);
                              setFilterLogic(filter.logic || "and");
                              setIsFilterDialogOpen(true);
                            }}
                            data-testid={`edit-filter-${filter.id}`}
                            title="Edit filter"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-destructive"
                            onClick={() => handleDeleteFilter(filter.id)}
                            data-testid={`delete-filter-${filter.id}`}
                            title="Delete filter"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {Object.keys(rowSelection).length > 0 && (
        <div className="flex items-center gap-2 px-3 py-2 bg-muted/50 rounded-md">
          <span className="text-sm text-muted-foreground">
            {Object.keys(rowSelection).length} document(s) selected
          </span>
          <Button variant="ghost" size="sm" onClick={() => setRowSelection({})}>
            Clear selection
          </Button>
        </div>
      )}

      {activeFilterRules.length > 0 && (
        <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-md">
          <Filter className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          <span className="text-sm text-blue-700 dark:text-blue-300">
            {activeFilterRules.length} filter{activeFilterRules.length > 1 ? "s" : ""} active
            {activeFilterRules.length > 1 && (
              <Badge variant="outline" className="ml-1.5 text-xs py-0 h-5 border-blue-300 dark:border-blue-700 text-blue-600 dark:text-blue-400">
                {activeFilterLogic.toUpperCase()}
              </Badge>
            )}
            <span className="text-blue-500 dark:text-blue-400 ml-1">
              ({filteredInvoices.length} of {invoices.length} documents)
            </span>
          </span>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200"
            onClick={clearActiveFilters}
            data-testid="button-clear-filters"
          >
            <X className="h-3.5 w-3.5 mr-1" />
            Clear Filters
          </Button>
        </div>
      )}

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="hover-elevate cursor-pointer"
                  data-state={row.getIsSelected() && "selected"}
                  data-testid={`row-invoice-${row.original.id}`}
                  onClick={() => onViewDetails?.(row.original.invoiceNumber)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No documents found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <div className="flex items-center gap-4">
          <span>
            Showing {table.getRowModel().rows.length} of {filteredInvoices.length} documents
            {activeFilterRules.length > 0 && ` (filtered from ${invoices.length})`}
          </span>
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <Select value={String(pagination.pageSize)} onValueChange={(value) => setPagination(prev => ({ ...prev, pageSize: Number(value), pageIndex: 0 }))}>
              <SelectTrigger className="h-8 w-[70px]" data-testid="select-page-size">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span>
            Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount() || 1}
          </span>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Jump to:</span>
            <Input
              type="number"
              min={1}
              max={table.getPageCount() || 1}
              className="h-8 w-16 text-center"
              placeholder={String(table.getState().pagination.pageIndex + 1)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const page = parseInt((e.target as HTMLInputElement).value);
                  if (page >= 1 && page <= table.getPageCount()) {
                    table.setPageIndex(page - 1);
                    (e.target as HTMLInputElement).value = "";
                  }
                }
              }}
              data-testid="input-invoices-jump-to-page"
            />
          </div>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" onClick={() => table.setPageIndex(0)} disabled={!table.getCanPreviousPage()} data-testid="button-first-page">
              First
            </Button>
            <Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} data-testid="button-prev-page">
              Previous
            </Button>
            <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} data-testid="button-next-page">
              Next
            </Button>
            <Button variant="outline" size="sm" onClick={() => table.setPageIndex(table.getPageCount() - 1)} disabled={!table.getCanNextPage()} data-testid="button-last-page">
              Last
            </Button>
          </div>
        </div>
      </div>

      <Dialog open={isViewDialogOpen} onOpenChange={(open) => {
        setIsViewDialogOpen(open);
        if (!open) { setEditingView(null); setNewViewName(""); }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingView ? "Rename View" : "Save Current View"}</DialogTitle>
            <DialogDescription>
              {editingView
                ? "Enter a new name for this saved view."
                : "Save the current column configuration and sorting as a named view."}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="view-name">View Name</Label>
            <Input
              id="view-name"
              value={newViewName}
              onChange={(e) => setNewViewName(e.target.value)}
              placeholder="e.g., My Custom View"
              className="mt-2"
              data-testid="input-view-name"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setIsViewDialogOpen(false); setEditingView(null); setNewViewName(""); }}>
              Cancel
            </Button>
            <Button onClick={handleSaveView} disabled={!newViewName.trim()} data-testid="button-confirm-save-view">
              {editingView ? "Rename" : "Save View"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isFilterDialogOpen} onOpenChange={setIsFilterDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingFilter ? "Edit Filter" : "Create Filter"}</DialogTitle>
            <DialogDescription>
              Build a custom filter with multiple conditions.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <Label htmlFor="filter-name">Filter Name</Label>
              <Input
                id="filter-name"
                value={newFilterName}
                onChange={(e) => setNewFilterName(e.target.value)}
                placeholder="e.g., High Value Exceptions"
                className="mt-2"
                data-testid="input-filter-name"
              />
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Conditions</Label>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Match:</span>
                  <Select value={filterLogic} onValueChange={(v: "and" | "or") => setFilterLogic(v)}>
                    <SelectTrigger className="w-[100px] h-7 text-xs" data-testid="select-filter-logic">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="and">All (AND)</SelectItem>
                      <SelectItem value="or">Any (OR)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {filterRules.map((rule, index) => (
                <div key={rule.id} className="flex items-center gap-2">
                  {index > 0 && (
                    <span className="text-xs text-muted-foreground w-10">{filterLogic.toUpperCase()}</span>
                  )}
                  <Select
                    value={rule.field}
                    onValueChange={(value) => updateFilterRule(rule.id, { field: value })}
                  >
                    <SelectTrigger className="w-[140px]" data-testid={`filter-field-${rule.id}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(COLUMN_CONFIG).map(([key, config]) => (
                        <SelectItem key={key} value={key}>
                          {config.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select
                    value={rule.operator}
                    onValueChange={(value) => updateFilterRule(rule.id, { operator: value })}
                  >
                    <SelectTrigger className="w-[140px]" data-testid={`filter-operator-${rule.id}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FILTER_OPERATORS[COLUMN_CONFIG[rule.field]?.type || "text"].operators.map((op) => (
                        <SelectItem key={op.value} value={op.value}>
                          {op.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {COLUMN_CONFIG[rule.field]?.options ? (
                    <Select
                      value={rule.value}
                      onValueChange={(value) => updateFilterRule(rule.id, { value })}
                    >
                      <SelectTrigger className="flex-1" data-testid={`filter-value-${rule.id}`}>
                        <SelectValue placeholder="Select value" />
                      </SelectTrigger>
                      <SelectContent>
                        {COLUMN_CONFIG[rule.field].options?.map((opt) => (
                          <SelectItem key={opt} value={opt}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input
                      value={rule.value}
                      onChange={(e) => updateFilterRule(rule.id, { value: e.target.value })}
                      placeholder="Value"
                      className="flex-1"
                      data-testid={`filter-value-${rule.id}`}
                    />
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive"
                    onClick={() => removeFilterRule(rule.id)}
                    disabled={filterRules.length === 1}
                    data-testid={`remove-filter-rule-${rule.id}`}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={addFilterRule} data-testid="button-add-filter-rule">
                <Plus className="h-4 w-4 mr-2" />
                Add Condition
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsFilterDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSaveFilter}
              disabled={!newFilterName.trim() || filterRules.length === 0}
              data-testid="button-confirm-save-filter"
            >
              Save Filter
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={bulkRemindDialogOpen} onOpenChange={setBulkRemindDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Send Reminder to Approvers
            </DialogTitle>
            <DialogDescription>
              Send a reminder notification to approvers for {getEligibleInvoices("remind").length} document{getEligibleInvoices("remind").length !== 1 ? 's' : ''}.
              {selectedCount > getEligibleInvoices("remind").length && (
                <span className="block text-amber-600 mt-1">
                  {selectedCount - getEligibleInvoices("remind").length} document{selectedCount - getEligibleInvoices("remind").length !== 1 ? 's' : ''} will be skipped (not pending).
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reminder-message">Message (optional)</Label>
              <Textarea
                id="reminder-message"
                placeholder="Add a personal message to include with the reminder..."
                value={bulkReminderMessage}
                onChange={(e) => setBulkReminderMessage(e.target.value)}
                rows={3}
                data-testid="input-reminder-message"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkRemindDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleRemindSubmit} disabled={bulkActionLoading} data-testid="button-send-reminders">
              {bulkActionLoading ? "Sending..." : "Send Reminders"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={bulkReassignDialogOpen} onOpenChange={setBulkReassignDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Reassign Documents
            </DialogTitle>
            <DialogDescription>
              Reassign {getEligibleInvoices("reassign").length} document{getEligibleInvoices("reassign").length !== 1 ? 's' : ''} to a new assignee.
              {selectedCount > getEligibleInvoices("reassign").length && (
                <span className="block text-amber-600 mt-1">
                  {selectedCount - getEligibleInvoices("reassign").length} document{selectedCount - getEligibleInvoices("reassign").length !== 1 ? 's' : ''} will be skipped (status incompatible).
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Search user or group</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Type 2+ letters to search users..."
                  value={bulkReassignSearch}
                  onChange={(e) => {
                    setBulkReassignSearch(e.target.value);
                    if (bulkReassignTo) setBulkReassignTo("");
                  }}
                  className="pl-9"
                  data-testid="input-reassign-search"
                />
              </div>
              {bulkReassignSearch.length >= 2 && (
                <div className="border rounded-md max-h-48 overflow-y-auto">
                  {filteredReassignUsers.length === 0 ? (
                    <div className="p-3 text-sm text-muted-foreground text-center">
                      No users found matching "{bulkReassignSearch}"
                    </div>
                  ) : (
                    filteredReassignUsers.map((user) => (
                      <button
                        key={user.id}
                        type="button"
                        onClick={() => selectReassignUser(user)}
                        className={`w-full flex items-center gap-3 p-3 text-left hover-elevate border-b last:border-b-0 ${
                          bulkReassignTo === user.id ? "bg-primary/10" : ""
                        }`}
                        data-testid={`option-user-${user.id}`}
                      >
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                          user.id.startsWith("group") ? "bg-blue-100 dark:bg-blue-900" : "bg-muted"
                        }`}>
                          {user.id.startsWith("group") ? (
                            <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                          ) : (
                            <User className="h-4 w-4 text-muted-foreground" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm truncate">{user.name}</div>
                          <div className="text-xs text-muted-foreground truncate">{user.role} • {user.email}</div>
                        </div>
                        {bulkReassignTo === user.id && (
                          <CheckCircle className="h-4 w-4 text-primary shrink-0" />
                        )}
                      </button>
                    ))
                  )}
                </div>
              )}
              {bulkReassignSearch.length > 0 && bulkReassignSearch.length < 2 && (
                <p className="text-xs text-muted-foreground">Type at least 2 characters to search</p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkReassignDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleReassignSubmit} disabled={!bulkReassignTo || bulkActionLoading} data-testid="button-confirm-reassign">
              {bulkActionLoading ? "Reassigning..." : "Reassign"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={bulkCommentDialogOpen} onOpenChange={(open) => {
        setBulkCommentDialogOpen(open);
        if (!open) {
          setShowMentionPopup(false);
          setMentionQuery("");
          setMentionPosition(null);
        }
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Add Comment to Documents
            </DialogTitle>
            <DialogDescription>
              Add a comment to {getEligibleInvoices("comment").length} document{getEligibleInvoices("comment").length !== 1 ? 's' : ''}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="bulk-comment" className="flex items-center gap-2">
                Comment
                <span className="text-xs text-muted-foreground font-normal">
                  (Type @ to mention users)
                </span>
              </Label>
              <div className="relative">
                <Textarea
                  id="bulk-comment"
                  placeholder="Enter your comment... Use @ to tag users"
                  value={bulkComment}
                  onChange={handleCommentChange}
                  rows={4}
                  data-testid="input-bulk-comment"
                />
                {showMentionPopup && (
                  <div className="absolute left-0 right-0 bottom-full mb-1 bg-popover border rounded-md shadow-md z-50 max-h-48 overflow-y-auto">
                    <div className="p-2 border-b">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <AtSign className="h-3 w-3" />
                        <span>Mention a user</span>
                        {mentionQuery && <span className="text-foreground">• Searching "{mentionQuery}"</span>}
                      </div>
                    </div>
                    {mentionFilteredUsers.length === 0 ? (
                      <div className="p-3 text-sm text-muted-foreground text-center">
                        No users found
                      </div>
                    ) : (
                      mentionFilteredUsers.map((user) => (
                        <button
                          key={user.id}
                          type="button"
                          onClick={() => insertMention(user)}
                          className="w-full flex items-center gap-3 p-2 text-left hover-elevate"
                          data-testid={`mention-user-${user.id}`}
                        >
                          <div className={`h-7 w-7 rounded-full flex items-center justify-center ${
                            user.id.startsWith("group") ? "bg-blue-100 dark:bg-blue-900" : "bg-muted"
                          }`}>
                            {user.id.startsWith("group") ? (
                              <Users className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                            ) : (
                              <User className="h-3 w-3 text-muted-foreground" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm truncate">{user.name}</div>
                            <div className="text-xs text-muted-foreground truncate">{user.role}</div>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkCommentDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCommentSubmit} disabled={!bulkComment.trim() || bulkActionLoading} data-testid="button-add-comments">
              {bulkActionLoading ? "Adding..." : "Add Comment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={bulkStatusDialogOpen} onOpenChange={setBulkStatusDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5" />
              Change Document Status
            </DialogTitle>
            <DialogDescription>
              Change the status of {getEligibleInvoices("changeStatus").length} document{getEligibleInvoices("changeStatus").length !== 1 ? 's' : ''}.
              {selectedCount > getEligibleInvoices("changeStatus").length && (
                <span className="block text-amber-600 mt-1">
                  {selectedCount - getEligibleInvoices("changeStatus").length} document{selectedCount - getEligibleInvoices("changeStatus").length !== 1 ? 's' : ''} will be skipped (status incompatible).
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>New Status</Label>
              <Select value={bulkNewStatus} onValueChange={setBulkNewStatus}>
                <SelectTrigger data-testid="select-new-status">
                  <SelectValue placeholder="Select a status" />
                </SelectTrigger>
                <SelectContent>
                  {AVAILABLE_STATUSES.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      <div className="flex items-center gap-2">
                        <status.icon className={`h-4 w-4 ${status.color}`} />
                        <span>{status.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkStatusDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleStatusSubmit} disabled={!bulkNewStatus || bulkActionLoading} data-testid="button-change-status">
              {bulkActionLoading ? "Updating..." : "Change Status"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={bulkWithdrawDialogOpen} onOpenChange={setBulkWithdrawDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-amber-600">
              <Undo2 className="h-5 w-5" />
              Withdraw Documents
            </DialogTitle>
            <DialogDescription>
              This will withdraw {getEligibleInvoices("withdraw").length} document{getEligibleInvoices("withdraw").length !== 1 ? 's' : ''} from the approval workflow.
              {selectedCount > getEligibleInvoices("withdraw").length && (
                <span className="block text-amber-600 mt-1">
                  {selectedCount - getEligibleInvoices("withdraw").length} document{selectedCount - getEligibleInvoices("withdraw").length !== 1 ? 's' : ''} will be skipped (not pending or matched).
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="withdraw-reason">Reason for withdrawal (optional)</Label>
              <Textarea
                id="withdraw-reason"
                placeholder="Enter reason for withdrawing these documents..."
                value={bulkWithdrawReason}
                onChange={(e) => setBulkWithdrawReason(e.target.value)}
                rows={3}
                data-testid="input-withdraw-reason"
              />
            </div>
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-md p-3">
              <p className="text-sm text-amber-800 dark:text-amber-200">
                Withdrawn documents will be removed from the approval queue and returned to draft status.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkWithdrawDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleWithdrawSubmit} disabled={bulkActionLoading} data-testid="button-confirm-withdraw">
              {bulkActionLoading ? "Withdrawing..." : "Withdraw Documents"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={bulkExportDialogOpen} onOpenChange={setBulkExportDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2" data-testid="text-export-dialog-title">
              <Download className="h-5 w-5" />
              Export Documents
            </DialogTitle>
            <DialogDescription>
              {getEligibleInvoices("export").length} document{getEligibleInvoices("export").length !== 1 ? 's' : ''} selected for export.
            </DialogDescription>
          </DialogHeader>

          <Tabs value={exportTab} onValueChange={setExportTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="data" className="gap-1.5" data-testid="tab-export-data">
                <FileText className="h-3.5 w-3.5" />
                Export Data
              </TabsTrigger>
              <TabsTrigger value="attachments" className="gap-1.5" data-testid="tab-export-attachments">
                <Paperclip className="h-3.5 w-3.5" />
                Attachments
              </TabsTrigger>
              <TabsTrigger value="email" className="gap-1.5" data-testid="tab-export-email">
                <Mail className="h-3.5 w-3.5" />
                Email Report
              </TabsTrigger>
            </TabsList>

            <TabsContent value="data" className="space-y-4 mt-4">
              <div className="space-y-3">
                <Label className="text-sm font-medium">Format</Label>
                <RadioGroup
                  value={exportFormat}
                  onValueChange={(val) => setExportFormat(val as ExportFormat)}
                  className="flex gap-4"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="csv" id="export-format-csv" data-testid="radio-export-csv" />
                    <Label htmlFor="export-format-csv" className="flex items-center gap-1.5 cursor-pointer">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      CSV
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="xlsx" id="export-format-xlsx" data-testid="radio-export-xlsx" />
                    <Label htmlFor="export-format-xlsx" className="flex items-center gap-1.5 cursor-pointer">
                      <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
                      Excel (.xls)
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <Label className="text-sm font-medium">Columns ({exportCheckedCount} of {exportColumns.length})</Label>
                  <div className="flex gap-2 items-center">
                    <Button variant="ghost" size="sm" onClick={selectAllExportColumns} data-testid="button-export-select-all">Select all</Button>
                    <span className="text-xs text-muted-foreground">/</span>
                    <Button variant="ghost" size="sm" onClick={deselectAllExportColumns} data-testid="button-export-deselect-all">Deselect all</Button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {exportColumns.map(col => (
                    <div key={col.key} className="flex items-center gap-2">
                      <Checkbox
                        id={`export-col-${col.key}`}
                        checked={col.checked}
                        onCheckedChange={() => toggleExportColumn(col.key)}
                        data-testid={`checkbox-export-col-${col.key}`}
                      />
                      <Label htmlFor={`export-col-${col.key}`} className="text-sm cursor-pointer">{col.label}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 p-3 border rounded-md">
                <Checkbox
                  id="export-include-attachments"
                  checked={exportIncludeAttachments}
                  onCheckedChange={(checked) => setExportIncludeAttachments(checked === true)}
                  data-testid="checkbox-export-include-attachments"
                />
                <Label htmlFor="export-include-attachments" className="text-sm cursor-pointer">
                  Also download attachments as ZIP
                </Label>
              </div>

              <div className="bg-muted/50 rounded-md p-3">
                <p className="text-sm text-muted-foreground" data-testid="text-export-data-summary">
                  {getEligibleInvoices("export").length} document{getEligibleInvoices("export").length !== 1 ? 's' : ''} will be exported with {exportCheckedCount} column{exportCheckedCount !== 1 ? 's' : ''} as {exportFormat === "csv" ? "CSV" : "Excel"}.
                  {exportIncludeAttachments ? " Attachments will be downloaded separately." : ""}
                </p>
              </div>

              <DialogFooter className="gap-2">
                <Button variant="outline" onClick={() => setBulkExportDialogOpen(false)} data-testid="button-export-data-cancel">Cancel</Button>
                <Button
                  onClick={handleExportDataSubmit}
                  disabled={bulkActionLoading || exportCheckedCount === 0}
                  data-testid="button-export-data-confirm"
                >
                  {bulkActionLoading ? "Exporting..." : (
                    <>
                      <Download className="h-4 w-4 mr-2" />
                      Export {getEligibleInvoices("export").length} Document{getEligibleInvoices("export").length !== 1 ? 's' : ''}
                    </>
                  )}
                </Button>
              </DialogFooter>
            </TabsContent>

            <TabsContent value="attachments" className="space-y-4 mt-4">
              <div className="space-y-3">
                <Label className="text-sm font-medium">Attachment Options</Label>
                <RadioGroup
                  value={exportAttachmentOption}
                  onValueChange={(val) => setExportAttachmentOption(val as "primary" | "all")}
                  className="space-y-2"
                >
                  <label className="flex items-center gap-3 p-3 border rounded-md cursor-pointer hover-elevate">
                    <RadioGroupItem value="primary" id="attachment-primary" data-testid="radio-attachment-primary" />
                    <div>
                      <div className="font-medium text-sm">Primary documents only</div>
                      <div className="text-xs text-muted-foreground">Download only the main document PDF files</div>
                    </div>
                  </label>
                  <label className="flex items-center gap-3 p-3 border rounded-md cursor-pointer hover-elevate">
                    <RadioGroupItem value="all" id="attachment-all" data-testid="radio-attachment-all" />
                    <div>
                      <div className="font-medium text-sm">All attachments</div>
                      <div className="text-xs text-muted-foreground">Include all supporting documents and attachments</div>
                    </div>
                  </label>
                </RadioGroup>
              </div>

              <div className="bg-muted/50 rounded-md p-3">
                <p className="text-sm text-muted-foreground" data-testid="text-export-attachments-summary">
                  {exportAttachmentOption === "primary" ? "Primary documents" : "All attachments"} for {getEligibleInvoices("export").length} document{getEligibleInvoices("export").length !== 1 ? 's' : ''} will be bundled into a ZIP file.
                </p>
              </div>

              <DialogFooter className="gap-2">
                <Button variant="outline" onClick={() => setBulkExportDialogOpen(false)} data-testid="button-export-attachments-cancel">Cancel</Button>
                <Button onClick={handleExportAttachmentsSubmit} disabled={bulkActionLoading} data-testid="button-export-attachments-confirm">
                  {bulkActionLoading ? "Preparing..." : (
                    <>
                      <Download className="h-4 w-4 mr-2" />
                      Download ZIP
                    </>
                  )}
                </Button>
              </DialogFooter>
            </TabsContent>

            <TabsContent value="email" className="space-y-4 mt-4">
              <div className="space-y-3">
                <Label htmlFor="email-report-address" className="text-sm font-medium">Recipient Email</Label>
                <Input
                  id="email-report-address"
                  type="email"
                  placeholder="name@company.com"
                  value={emailReportAddress}
                  onChange={(e) => setEmailReportAddress(e.target.value)}
                  data-testid="input-email-report-address"
                />
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-medium">Report Format</Label>
                <RadioGroup
                  value={emailReportFormat}
                  onValueChange={(val) => setEmailReportFormat(val as ExportFormat)}
                  className="flex gap-4"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="csv" id="email-format-csv" data-testid="radio-email-format-csv" />
                    <Label htmlFor="email-format-csv" className="flex items-center gap-1.5 cursor-pointer">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      CSV
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="xlsx" id="email-format-xlsx" data-testid="radio-email-format-xlsx" />
                    <Label htmlFor="email-format-xlsx" className="flex items-center gap-1.5 cursor-pointer">
                      <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
                      Excel (.xls)
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-medium">Schedule</Label>
                <Select value={emailReportSchedule} onValueChange={(val) => setEmailReportSchedule(val as "now" | "daily" | "weekly" | "monthly")}>
                  <SelectTrigger data-testid="select-email-schedule">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="now" data-testid="select-email-schedule-now">
                      <span className="flex items-center gap-2"><Send className="h-3.5 w-3.5" /> Send now (one-time)</span>
                    </SelectItem>
                    <SelectItem value="daily" data-testid="select-email-schedule-daily">
                      <span className="flex items-center gap-2"><Clock className="h-3.5 w-3.5" /> Daily</span>
                    </SelectItem>
                    <SelectItem value="weekly" data-testid="select-email-schedule-weekly">
                      <span className="flex items-center gap-2"><Clock className="h-3.5 w-3.5" /> Weekly</span>
                    </SelectItem>
                    <SelectItem value="monthly" data-testid="select-email-schedule-monthly">
                      <span className="flex items-center gap-2"><Clock className="h-3.5 w-3.5" /> Monthly</span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="bg-muted/50 rounded-md p-3">
                <p className="text-sm text-muted-foreground" data-testid="text-email-report-summary">
                  {emailReportSchedule === "now"
                    ? `A one-time ${emailReportFormat === "csv" ? "CSV" : "Excel"} report for ${getEligibleInvoices("export").length} document${getEligibleInvoices("export").length !== 1 ? 's' : ''} will be sent${emailReportAddress ? ` to ${emailReportAddress}` : ""}.`
                    : `A ${emailReportSchedule} ${emailReportFormat === "csv" ? "CSV" : "Excel"} report will be sent${emailReportAddress ? ` to ${emailReportAddress}` : ""}.`
                  }
                </p>
              </div>

              <DialogFooter className="gap-2">
                <Button variant="outline" onClick={() => setBulkExportDialogOpen(false)} data-testid="button-email-report-cancel">Cancel</Button>
                <Button
                  onClick={handleEmailReportSubmit}
                  disabled={bulkActionLoading || !emailReportAddress.trim()}
                  data-testid="button-email-report-confirm"
                >
                  {bulkActionLoading ? "Sending..." : (
                    <>
                      <Mail className="h-4 w-4 mr-2" />
                      {emailReportSchedule === "now" ? "Send Report" : "Schedule Report"}
                    </>
                  )}
                </Button>
              </DialogFooter>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* Audit Packets Modal */}
      <Dialog open={bulkAuditPacketsDialogOpen} onOpenChange={(open) => {
        if (!open && auditPacketsGenerating) {
          auditPacketsAbortRef.current = true;
          setAuditPacketsGenerating(false);
        }
        setBulkAuditPacketsDialogOpen(open);
      }}>
        <DialogContent className="max-w-lg" data-testid="dialog-audit-packets">
          {auditPacketsGenerating && auditPacketModalInvoices.length > 10 ? (
            // Progress view for 11–25 invoices
            <div className="space-y-6 py-2">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-[#FA1468]" />
                  Generating Audit Packets
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div className="w-full bg-[#E5E7EB] rounded-full h-2">
                  <div
                    className="bg-[#FA1468] h-2 rounded-full transition-all duration-200"
                    style={{ width: `${auditPacketsProgress}%` }}
                  />
                </div>
                <p className="text-sm text-muted-foreground text-center">
                  Generating packet {Math.ceil(auditPacketsProgress * auditPacketModalInvoices.length / 100)} of {auditPacketModalInvoices.length}...
                </p>
                {auditPacketsCurrentInvoiceId && (
                  <p className="text-xs text-center font-mono text-[#6B7280]">{auditPacketsCurrentInvoiceId}</p>
                )}
              </div>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-[#FA1468]" />
                  Generate Audit Packets
                </DialogTitle>
                <DialogDescription className="text-sm text-muted-foreground" data-testid="text-audit-packets-subtitle">
                  {auditPacketModalInvoices.length === 1
                    ? "1 document selected"
                    : auditPacketModalInvoices.length <= 10
                    ? `${auditPacketModalInvoices.length} documents selected`
                    : auditPacketModalInvoices.length <= 25
                    ? `${auditPacketModalInvoices.length} documents selected · May take a moment to generate`
                    : `${auditPacketModalInvoices.length} documents selected · See large export note below`}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-5">
                {/* Selected invoices preview */}
                <div>
                  <p className="text-[10px] font-semibold text-[#6B7280] uppercase tracking-[0.05em] mb-2">Selected Documents</p>
                  <div className="max-h-[160px] overflow-y-auto border rounded-md divide-y" data-testid="audit-packets-invoice-list">
                    {(auditPacketModalInvoices.length > 8
                      ? auditPacketModalInvoices.slice(0, 6)
                      : auditPacketModalInvoices
                    ).map(inv => (
                      <div key={inv.id} className="flex items-center gap-2 px-3 py-2 text-xs flex-wrap" data-testid={`audit-packet-row-${inv.id}`}>
                        <span className="font-mono font-medium">{inv.invoiceNumber}</span>
                        <span className="text-[#6B7280]">·</span>
                        <span className="text-[#6B7280]">{inv.vendor}</span>
                        <span className="text-[#6B7280]">·</span>
                        <span className="font-medium">{inv.amount}</span>
                        <span className="text-[#6B7280]">·</span>
                        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${inv.status === "Exception" ? "bg-red-100 text-red-700" : inv.status === "Approved" ? "bg-green-100 text-green-700" : inv.status === "Posted" || inv.status === "Paid" ? "bg-blue-100 text-blue-700" : "bg-[#F3F4F6] text-[#6B7280]"}`}>
                          {inv.status}
                        </span>
                      </div>
                    ))}
                    {auditPacketModalInvoices.length > 8 && (
                      <div className="px-3 py-2 text-xs text-muted-foreground italic" data-testid="audit-packets-more-row">
                        + {auditPacketModalInvoices.length - 6} more documents
                      </div>
                    )}
                  </div>
                </div>

                {/* Contents checkboxes */}
                <div>
                  <p className="text-[10px] font-semibold text-[#6B7280] uppercase tracking-[0.05em] mb-2">Include in Each Packet</p>
                  <div className="space-y-2">
                    {([
                      { key: "originalDoc", label: "Original document (PDF)" },
                      { key: "fieldVersions", label: "All field versions — complete edit history" },
                      { key: "workflowHistory", label: "Workflow history — all status transitions and approvals" },
                      { key: "ruleResults", label: "Rule evaluation results — all phases" },
                      { key: "comments", label: "Comments — full thread with timestamps" },
                      { key: "attachments", label: "Attachments" },
                      { key: "exceptionHistory", label: "Exception history" },
                      { key: "lockHistory", label: "Lock history (unchecked by default — reduces file size)" },
                      { key: "statusTimeline", label: "Status timeline — document aging data" },
                    ] as { key: keyof typeof auditPacketsContents; label: string }[]).map(({ key, label }) => (
                      <div key={key} className="flex items-start gap-2">
                        <Checkbox
                          id={`audit-content-${key}`}
                          checked={auditPacketsContents[key]}
                          onCheckedChange={(checked) => setAuditPacketsContents(prev => ({ ...prev, [key]: !!checked }))}
                          data-testid={`checkbox-audit-content-${key}`}
                          className="mt-0.5"
                        />
                        <label htmlFor={`audit-content-${key}`} className="text-sm cursor-pointer leading-snug">{label}</label>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-[#6B7280] mt-3 italic">
                    {auditPacketModalInvoices.length === 1
                      ? "Your PDF will be downloaded immediately."
                      : "Each document will have its own separate PDF. They will be delivered as a ZIP file: AuditPackets_[date].zip"}
                  </p>
                </div>

                {/* Format section */}
                <div>
                  <p className="text-[10px] font-semibold text-[#6B7280] uppercase tracking-[0.05em] mb-2">Format</p>
                  <div className="space-y-2">
                    <div className="flex items-start gap-2">
                      <div className="mt-0.5 h-4 w-4 rounded-full border-2 border-[#FA1468] flex items-center justify-center flex-shrink-0">
                        <div className="h-2 w-2 rounded-full bg-[#FA1468]" />
                      </div>
                      <div>
                        <p className="text-sm">One PDF per document{auditPacketModalInvoices.length > 1 ? ", all in a ZIP file" : ""}</p>
                        <p className="text-xs text-[#6B7280]">Filename: AuditPacket_[InvoiceID]_[YYYYMMDD].pdf</p>
                      </div>
                    </div>
                    {auditPacketModalInvoices.length > 1 && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="flex items-start gap-2 opacity-40 cursor-not-allowed">
                            <div className="mt-0.5 h-4 w-4 rounded-full border-2 border-[#9CA3AF] flex-shrink-0" />
                            <p className="text-sm">Single merged PDF <span className="text-xs text-[#6B7280]">(not available for bulk export)</span></p>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-[240px]">
                          Merged PDF is only available for single document export. Auditors typically need individual packets per document.
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </div>
                </div>

                {/* Scale limit handling */}
                {auditPacketModalInvoices.length <= 10 && (
                  <div className="flex items-start gap-2 bg-green-50 border border-green-200 rounded-md p-3 text-sm text-green-800" data-testid="audit-packets-scale-note">
                    <CheckSquare className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span>{auditPacketModalInvoices.length} packet{auditPacketModalInvoices.length > 1 ? "s" : ""} will be generated and downloaded immediately.</span>
                  </div>
                )}
                {auditPacketModalInvoices.length > 10 && auditPacketModalInvoices.length <= 25 && (
                  <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-md p-3 text-sm text-amber-800" data-testid="audit-packets-scale-note">
                    <CalendarClock className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span>{auditPacketModalInvoices.length} packets will be generated. This may take 30–60 seconds. Please keep this window open.</span>
                  </div>
                )}
                {auditPacketModalInvoices.length > 25 && (
                  <div className="border border-red-300 rounded-md p-3 space-y-2" data-testid="audit-packets-scale-note">
                    <div className="flex items-start gap-2 text-sm text-red-700">
                      <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium">Large bulk export — {auditPacketModalInvoices.length} packets selected.</p>
                        <p className="mt-1">Real-time generation is limited to 25 documents.</p>
                        <p className="mt-2">To export {auditPacketModalInvoices.length} documents, use Scheduled Export:</p>
                        <button className="mt-1 text-[#FA1468] hover:underline font-medium text-sm" data-testid="button-request-scheduled-export">
                          Request Scheduled Export →
                        </button>
                        <p className="mt-2 text-[#6B7280] text-xs">You will receive an in-app notification and email when the packets are ready to download. This typically takes 5–15 minutes.</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Digital certification note */}
                <p className="text-xs text-[#6B7280] italic" data-testid="text-certification-note">
                  A digital certification statement is automatically included in every packet.
                </p>
              </div>

              <DialogFooter className="gap-2">
                <Button variant="outline" onClick={() => setBulkAuditPacketsDialogOpen(false)} data-testid="button-audit-packets-cancel">
                  Cancel
                </Button>
                {auditPacketModalInvoices.length > 25 ? (
                  <Button
                    style={{ background: "#FA1468" }}
                    className="text-white"
                    onClick={() => {
                      setBulkAuditPacketsDialogOpen(false);
                      toast({ title: "Scheduled export requested", description: `A scheduled export for ${auditPacketModalInvoices.length} audit packets has been requested. You will be notified when ready.` });
                    }}
                    data-testid="button-request-scheduled-export-primary"
                  >
                    Request Scheduled Export
                  </Button>
                ) : (
                  <Button
                    style={{ background: "#FA1468" }}
                    className="text-white"
                    onClick={handleGenerateAuditPackets}
                    disabled={auditPacketsGenerating}
                    data-testid="button-generate-audit-packets"
                  >
                    {auditPacketsGenerating ? (
                      <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Generating {auditPacketModalInvoices.length} packet{auditPacketModalInvoices.length > 1 ? "s" : ""}...</>
                    ) : (
                      <><Package className="h-4 w-4 mr-2" />Generate {auditPacketModalInvoices.length} Packet{auditPacketModalInvoices.length > 1 ? "s" : ""}</>
                    )}
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
