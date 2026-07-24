import { useState, useMemo, useEffect, Fragment } from "react";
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  ExternalLink,
  FileCheck,
  CheckCircle,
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
  UserX,
  UserPlus,
  Bot,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronDown,
  ChevronUp,
  Layers,
  GripVertical,
} from "lucide-react";
import { useLocation } from "wouter";

import type { InvoiceStatus, StatusContext } from "@/types/invoice";
import StatusBadge from "@/components/StatusBadge";
import ResolutionDrawer from "@/components/resolution/ResolutionDrawer";
import ExceptionResolutionPanel, {
  CATALOG_EXCEPTION_TYPES,
  type ResolutionSubmission,
} from "@/components/resolution/ExceptionResolutionPanel";

export interface InvoiceLine {
  lineNumber: number;
  description: string;
  amount: number;
  glAccount?: string;
  costCenter?: string;
}

export interface DuplicateMatch {
  invoiceNumber: string;
  vendor: string;
  amount: number;
  invoiceDate: string;
  status: string;
  paidDate?: string;
}

export interface DuplicateCandidate {
  invoiceNumber: string;
  vendor: string;
  amount: number;
  invoiceDate: string;
  status: string;
  matchFields: string[];
}

export interface Exception {
  id: string;
  invoice: string;
  vendor: string;
  type: StatusContext;
  supportingConditionText?: string;
  status: InvoiceStatus;
  assignedTo: string | null;
  daysOpen: number;
  amount: number;
  dueDate: string;
  description?: string;
  createdDate?: string;
  returnedToAP?: boolean;
  postingError?: boolean;
  entityId?: string;
  receivedDate?: string;
  affectedLines?: InvoiceLine[];
  duplicateMatch?: DuplicateMatch;
  duplicateCandidates?: DuplicateCandidate[];
  problematicValue?: string;
  invoiceDate?: string;
  taskOwner?: string | null;
  taskOwnerRole?: string | null;
  severity?: "low" | "medium" | "high" | "critical";
  resolutionStatus?: "open" | "in_progress" | "waiting" | "resolved" | "blocked" | "escalated";
  blocks?: string;
  blockedBy?: string;
  dateMatchingRows?: [string, string][];
  matchLineNumber?: number;
}

const AVAILABLE_ASSIGNEES = [
  { id: "mohan", name: "Mohan", role: "AP Specialist" },
  { id: "sarah", name: "Sarah Johnson", role: "AP Manager" },
  { id: "mike", name: "Mike Chen", role: "AP Specialist" },
  { id: "emma", name: "Emma Wilson", role: "Senior AP Analyst" },
  { id: "lisa", name: "Lisa Park", role: "AP Specialist" },
  { id: "robert", name: "Robert Kim", role: "AP Specialist" },
  { id: "david", name: "David Lee", role: "AP Analyst" },
  { id: "ai_agent", name: "AI Agent", role: "Automated Processing" },
];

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

interface ExceptionsTableProps {
  exceptions: Exception[];
  onResolve?: (id: string, resolution: string, notes: string) => void;
  onReassign?: (id: string, newAssignee: string) => void;
  onResolutionOutcome?: (exception: Exception, submission: ResolutionSubmission) => void;
  currentUser?: string;
}

const STORAGE_KEYS = {
  VIEWS: "exceptions_table_views",
  FILTERS: "exceptions_table_filters",
  DEFAULT_VIEW: "exceptions_table_default_view",
  DEFAULT_FILTER: "exceptions_table_default_filter",
  COLUMN_ORDER: "exceptions_table_column_order",
};

const RESOLUTION_OPTIONS = [
  { id: "match_manually", label: "Match Manually", description: "Manually match document to PO or GR" },
  { id: "create_po", label: "Create Purchase Order", description: "Create a new PO for this document" },
  { id: "adjust_price", label: "Accept Price Difference", description: "Accept the price variance and proceed" },
  { id: "request_credit", label: "Request Credit Note", description: "Request supplier to issue credit note" },
  { id: "escalate", label: "Escalate to Manager", description: "Send to supervisor for review" },
  { id: "mark_duplicate", label: "Mark as Duplicate", description: "Flag document as duplicate and close" },
  { id: "reject", label: "Reject Document", description: "Reject and return to supplier" },
  { id: "other", label: "Other Resolution", description: "Custom resolution with notes" },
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

const COLUMN_CONFIG: Record<string, { label: string; type: "text" | "number" | "select"; options?: string[] }> = {
  invoice: { label: "Document #", type: "text" },
  vendor: { label: "Supplier", type: "text" },
  type: { label: "Issue", type: "select", options: ["Price Variance", "Quantity Variance", "Tax Variance", "Missing Header PO Reference", "Missing GL Account", "Missing Cost Center", "Missing Tax Code", "Missing Contract", "Missing Goods Receipt", "Duplicate Detected", "Date Out of Range", "Period Closed", "Supplier Blocked", "Account Locked", "Awaiting GR"] },
  status: { label: "Status", type: "select", options: ["Needs Review", "Exception", "Posting Error"] },
  assignedTo: { label: "Task Owner", type: "text" },
  amount: { label: "Amount", type: "number" },
  dueDate: { label: "Due Date", type: "text" },
};

const QUEUE_TABS = [
  { id: "all", label: "All" },
  { id: "my_tasks", label: "My Tasks" },
  { id: "returned_to_ap", label: "Returned to AP", roleRestricted: true },
  { id: "unassigned", label: "Unassigned" },
  { id: "data_issues", label: "Data Issues" },
  { id: "business_issues", label: "Business Issues" },
  { id: "posting_errors", label: "Posting Errors" },
];

const GROUP_BY_OPTIONS = [
  { id: "none", label: "No Grouping", field: null },
  { id: "invoice", label: "Document", field: "invoice" },
  { id: "vendor", label: "Supplier", field: "vendor" },
  { id: "type", label: "Issue Type", field: "type" },
  { id: "status", label: "Status", field: "status" },
  { id: "assignedTo", label: "Task Owner", field: "assignedTo" },
] as const;

export default function ExceptionsTable({ exceptions, onResolve, onReassign, onResolutionOutcome, currentUser = "Mohan" }: ExceptionsTableProps) {
  const [, navigate] = useLocation();
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [globalFilter, setGlobalFilter] = useState("");
  const [rowSelection, setRowSelection] = useState({});
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 25 });
  const [activeQueueTab, setActiveQueueTab] = useState("all");
  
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

  const [resolveDialogOpen, setResolveDialogOpen] = useState(false);
  const [selectedException, setSelectedException] = useState<string | null>(null);
  const [selectedResolution, setSelectedResolution] = useState("match_manually");
  const [resolutionNotes, setResolutionNotes] = useState("");

  const [reassignDialogOpen, setReassignDialogOpen] = useState(false);
  const [reassignExceptionId, setReassignExceptionId] = useState<string | null>(null);
  const [selectedNewAssignee, setSelectedNewAssignee] = useState("");
  const [assigneeSearchQuery, setAssigneeSearchQuery] = useState("");

  const [quickResolveDrawerOpen, setQuickResolveDrawerOpen] = useState(false);
  const [quickResolveException, setQuickResolveException] = useState<Exception | null>(null);

  const [catalogModalOpen, setCatalogModalOpen] = useState(false);
  const [catalogException, setCatalogException] = useState<Exception | null>(null);

  const [activeFilterRules, setActiveFilterRules] = useState<FilterRule[]>([]);
  const [activeFilterLogic, setActiveFilterLogic] = useState<"and" | "or">("and");
  
  const [groupBy, setGroupBy] = useState<string>("invoice");
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());
  
  const [columnOrder, setColumnOrder] = useState<string[]>([]);
  const [draggedColumn, setDraggedColumn] = useState<string | null>(null);

  const DEFAULT_COLUMN_ORDER = ["select", "invoice", "vendor", "type", "amount", "dueDate", "assignedTo", "actions"];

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
      
      // Always use the correct column order - ignore any stored order
      // Order: select -> invoice -> vendor -> type -> amount -> dueDate -> assignedTo -> actions
      setColumnOrder(DEFAULT_COLUMN_ORDER);
      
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
    const newView: SavedView = {
      id: Date.now().toString(),
      name: newViewName,
      columnVisibility,
      sorting,
    };
    saveViews([...savedViews, newView]);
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
      { id: Date.now().toString(), field: "invoice", operator: "contains", value: "" },
    ]);
  };

  const updateFilterRule = (id: string, updates: Partial<FilterRule>) => {
    setFilterRules(filterRules.map(r => r.id === id ? { ...r, ...updates } : r));
  };

  const removeFilterRule = (id: string) => {
    setFilterRules(filterRules.filter(r => r.id !== id));
  };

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

  const evaluateFilterRule = (exception: Exception, rule: FilterRule): boolean => {
    const { field, operator, value } = rule;
    if (!value && operator !== "equals" && operator !== "notEquals") return true;

    let fieldValue: string | number = "";
    
    switch (field) {
      case "id": fieldValue = exception.id; break;
      case "invoice": fieldValue = exception.invoice; break;
      case "vendor": fieldValue = exception.vendor; break;
      case "type": fieldValue = exception.type; break;
      case "status": fieldValue = exception.status; break;
      case "assignedTo": fieldValue = exception.assignedTo ?? ""; break;
      case "daysOpen": fieldValue = exception.daysOpen; break;
      case "amount": fieldValue = exception.amount; break;
      case "dueDate": fieldValue = exception.dueDate; break;
      default: return true;
    }

    const strValue = String(fieldValue).toLowerCase();
    const compareValue = value.toLowerCase();
    const numValue = typeof fieldValue === "number" ? fieldValue : parseFloat(fieldValue);
    const numCompare = parseFloat(value);

    switch (operator) {
      case "contains": return strValue.includes(compareValue);
      case "equals": return strValue === compareValue;
      case "notEquals": return strValue !== compareValue;
      case "startsWith": return strValue.startsWith(compareValue);
      case "endsWith": return strValue.endsWith(compareValue);
      case "gt": return !isNaN(numValue) && !isNaN(numCompare) && numValue > numCompare;
      case "lt": return !isNaN(numValue) && !isNaN(numCompare) && numValue < numCompare;
      case "gte": return !isNaN(numValue) && !isNaN(numCompare) && numValue >= numCompare;
      case "lte": return !isNaN(numValue) && !isNaN(numCompare) && numValue <= numCompare;
      default: return true;
    }
  };

  const queueCounts = useMemo(() => {
    return {
      all: exceptions.length,
      my_tasks: exceptions.filter(e => e.assignedTo === currentUser).length,
      returned_to_ap: exceptions.filter(e => e.returnedToAP === true).length,
      unassigned: exceptions.filter(e => !e.assignedTo).length,
      data_issues: exceptions.filter(e => e.status === 'Needs Review').length,
      business_issues: exceptions.filter(e => e.status === 'Exception').length,
      posting_errors: exceptions.filter(e => e.status === 'Posting Error').length,
    };
  }, [exceptions, currentUser]);

  const filteredExceptions = useMemo(() => {
    let result = exceptions;
    
    // Apply queue tab filter based on persona-based tabs
    if (activeQueueTab === "my_tasks") {
      result = result.filter(e => e.assignedTo === currentUser);
    } else if (activeQueueTab === "returned_to_ap") {
      result = result.filter(e => e.returnedToAP === true);
    } else if (activeQueueTab === "unassigned") {
      result = result.filter(e => !e.assignedTo);
    } else if (activeQueueTab === "data_issues") {
      result = result.filter(e => e.status === 'Needs Review');
    } else if (activeQueueTab === "business_issues") {
      result = result.filter(e => e.status === 'Exception');
    } else if (activeQueueTab === "posting_errors") {
      result = result.filter(e => e.status === 'Posting Error');
    }
    
    // Apply custom filter rules
    if (activeFilterRules.length > 0) {
      result = result.filter((exception) => {
        if (activeFilterLogic === "or") {
          return activeFilterRules.some((rule) => evaluateFilterRule(exception, rule));
        }
        return activeFilterRules.every((rule) => evaluateFilterRule(exception, rule));
      });
    }
    
    return result;
  }, [exceptions, activeFilterRules, activeFilterLogic, activeQueueTab, currentUser]);

  const toggleGroupCollapse = (groupKey: string) => {
    setCollapsedGroups(prev => {
      const next = new Set(prev);
      if (next.has(groupKey)) {
        next.delete(groupKey);
      } else {
        next.add(groupKey);
      }
      return next;
    });
  };

  const expandAllGroups = () => setCollapsedGroups(new Set());
  const collapseAllGroups = () => {
    if (groupedExceptions) {
      setCollapsedGroups(new Set(groupedExceptions.map(g => g.key)));
    }
  };

  const handleResolveClick = (exceptionId: string) => {
    const exception = exceptions.find(e => e.id === exceptionId);
    if (!exception) return;
    if (onResolutionOutcome && CATALOG_EXCEPTION_TYPES.has(exception.type as string)) {
      setCatalogException(exception);
      setCatalogModalOpen(true);
    } else {
      setQuickResolveException(exception);
      setQuickResolveDrawerOpen(true);
    }
  };

  const handleQuickResolve = (exceptionId: string, resolution: string) => {
    if (onResolve) {
      onResolve(exceptionId, resolution, "Quick resolved via drawer");
    }
    setQuickResolveDrawerOpen(false);
    setQuickResolveException(null);
  };

  const handleLegacyResolveClick = (exceptionId: string) => {
    setSelectedException(exceptionId);
    setSelectedResolution("match_manually");
    setResolutionNotes("");
    setResolveDialogOpen(true);
  };

  const handleSubmitResolution = () => {
    if (selectedException && onResolve) {
      onResolve(selectedException, selectedResolution, resolutionNotes);
    }
    setResolveDialogOpen(false);
  };

  const handleReassignClick = (exceptionId: string) => {
    setReassignExceptionId(exceptionId);
    setSelectedNewAssignee("");
    setAssigneeSearchQuery("");
    setReassignDialogOpen(true);
  };

  const filteredAssignees = useMemo(() => {
    if (assigneeSearchQuery.length < 2) {
      return AVAILABLE_ASSIGNEES;
    }
    const query = assigneeSearchQuery.toLowerCase();
    return AVAILABLE_ASSIGNEES.filter(
      (assignee) =>
        assignee.name.toLowerCase().includes(query) ||
        assignee.role.toLowerCase().includes(query)
    );
  }, [assigneeSearchQuery]);

  const handleSubmitReassign = () => {
    if (reassignExceptionId && selectedNewAssignee && onReassign) {
      onReassign(reassignExceptionId, selectedNewAssignee);
    }
    setReassignDialogOpen(false);
  };

  const getDueDateStatus = (dueDate: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    const daysLeft = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysLeft < 0) {
      const daysOverdue = Math.abs(daysLeft);
      return <span className="text-xs text-destructive">{daysOverdue} {daysOverdue === 1 ? 'day' : 'days'} overdue</span>;
    } else if (daysLeft === 0) {
      return <span className="text-xs text-amber-600">Due today</span>;
    } else {
      return <span className="text-xs text-muted-foreground">Due in {daysLeft} {daysLeft === 1 ? 'day' : 'days'}</span>;
    }
  };

  const columns: ColumnDef<Exception>[] = useMemo(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            data-testid="checkbox-select-all-exceptions"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            onClick={(e) => e.stopPropagation()}
            data-testid={`checkbox-exception-${row.original.id}`}
          />
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: "invoice",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            data-testid="header-invoice"
          >
            Document
            {column.getIsSorted() === "asc" ? (
              <ArrowUp className="ml-2 h-3.5 w-3.5" />
            ) : column.getIsSorted() === "desc" ? (
              <ArrowDown className="ml-2 h-3.5 w-3.5" />
            ) : (
              <ArrowUpDown className="ml-2 h-3.5 w-3.5 opacity-50" />
            )}
          </Button>
        ),
        cell: ({ row }) => <span className="font-mono text-sm">{row.getValue("invoice")}</span>,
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
        accessorKey: "type",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            data-testid="header-issue"
          >
            Issue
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
          const exception = row.original;
          return (
            <div className="space-y-0.5">
              <StatusBadge 
                status={exception.status} 
                context={exception.type}
                showContext={true}
                showSubStatusOnly={true}
                size="sm"
              />
              {exception.supportingConditionText && (
                <p className="text-xs text-muted-foreground" data-testid={`text-condition-${exception.id}`}>
                  {exception.supportingConditionText}
                </p>
              )}
            </div>
          );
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
          const amount = row.getValue("amount") as number;
          return <span className="font-medium text-sm">${amount.toLocaleString()}</span>;
        },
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
          const dueDate = row.getValue("dueDate") as string;
          const formattedDate = new Date(dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
          return (
            <div className="flex flex-col">
              <span className="text-sm font-medium">{formattedDate}</span>
              {getDueDateStatus(dueDate)}
            </div>
          );
        },
      },
      {
        accessorKey: "assignedTo",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            data-testid="header-assigned-to"
          >
            Task Owner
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
          const assignee = row.getValue("assignedTo") as string | null;
          if (!assignee) {
            return (
              <div className="flex items-center gap-1.5">
                <Badge variant="destructive" className="gap-1">
                  <UserX className="h-3 w-3" />
                  Unassigned
                </Badge>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={(e) => { e.stopPropagation(); handleReassignClick(row.original.id); }}
                  data-testid={`button-assign-${row.original.id}`}
                >
                  <UserPlus className="h-3.5 w-3.5" />
                </Button>
              </div>
            );
          }
          const displayOwner = row.original.taskOwner ?? assignee;
          const ownerRole = row.original.taskOwnerRole ?? null;
          const resolutionStatus = row.original.resolutionStatus;
          const blocks = row.original.blocks;
          const blockedBy = row.original.blockedBy;
          const isAI = displayOwner.toLowerCase().includes("ai agent");

          const statusColors: Record<string, string> = {
            in_progress: "text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800",
            waiting: "text-muted-foreground bg-muted border-border",
            blocked: "text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800",
            escalated: "text-destructive bg-destructive/10 border-destructive/30",
            resolved: "text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-950/40 border-green-200 dark:border-green-800",
          };

          return (
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5">
                {isAI && <Bot className="h-3.5 w-3.5 text-muted-foreground" />}
                <span className="text-sm">{displayOwner}</span>
                {ownerRole && <span className="text-xs text-muted-foreground">· {ownerRole}</span>}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => { e.stopPropagation(); handleReassignClick(row.original.id); }}
                  data-testid={`button-reassign-${row.original.id}`}
                >
                  <UserPlus className="h-3.5 w-3.5" />
                </Button>
              </div>
              {(resolutionStatus && resolutionStatus !== "open") && (
                <div className="flex items-center gap-1 flex-wrap">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${statusColors[resolutionStatus] ?? ""}`}>
                    {resolutionStatus === "in_progress" ? "In Progress" : resolutionStatus.charAt(0).toUpperCase() + resolutionStatus.slice(1)}
                  </span>
                  {blockedBy && <span className="text-[10px] text-muted-foreground">waiting on {blockedBy}</span>}
                  {blocks && <span className="text-[10px] text-amber-700 dark:text-amber-400">blocks {blocks}</span>}
                </div>
              )}
            </div>
          );
        },
      },
      {
        id: "actions",
        header: () => <span className="w-full text-center block">Actions</span>,
        cell: ({ row }) => {
          const exception = row.original;
          return (
            <div className="flex gap-1 justify-center">
              <Button
                size="sm"
                variant="outline"
                onClick={(e) => { e.stopPropagation(); navigate(`/invoices/${exception.invoice}`); }}
                data-testid={`button-open-${exception.id}`}
              >
                <ExternalLink className="h-3 w-3 mr-1" />
                Open
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={(e) => { e.stopPropagation(); handleResolveClick(exception.id); }}
                data-testid={`button-resolve-${exception.id}`}
              >
                <FileCheck className="h-3 w-3 mr-1" />
                Resolve
              </Button>
            </div>
          );
        },
        enableSorting: false,
        enableHiding: false,
      },
    ],
    [navigate]
  );

  const table = useReactTable({
    data: filteredExceptions,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    onColumnOrderChange: setColumnOrder,
    globalFilterFn: "includesString",
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      globalFilter,
      pagination,
      columnOrder,
    },
  });

  const allColumns = table.getAllColumns().filter(col => col.id !== "select" && col.id !== "actions");

  // Group exceptions based on selected groupBy field, using the table's
  // filtered rows so search and column filters exclude non-matching groups
  const tableFilteredRows = table.getPrePaginationRowModel().rows;
  const groupedExceptions = useMemo(() => {
    if (groupBy === "none") return null;

    const groupOption = GROUP_BY_OPTIONS.find(opt => opt.id === groupBy);
    if (!groupOption?.field) return null;

    const field = groupOption.field as keyof Exception;
    const groups: Record<string, Exception[]> = {};

    tableFilteredRows.forEach(row => {
      const exception = row.original;
      const value = exception[field];
      const groupKey = value === null || value === undefined ? "(Unassigned)" : String(value);
      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(exception);
    });

    // Sort groups alphabetically, but put "(Unassigned)" at the end
    const sortedKeys = Object.keys(groups).sort((a, b) => {
      if (a === "(Unassigned)") return 1;
      if (b === "(Unassigned)") return -1;
      return a.localeCompare(b);
    });

    return sortedKeys.map(key => ({
      key,
      label: key,
      exceptions: groups[key],
      count: groups[key].length,
    }));
  }, [tableFilteredRows, groupBy]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-6 border-b overflow-x-auto">
        {QUEUE_TABS.map((tab) => {
          const count = queueCounts[tab.id as keyof typeof queueCounts] || 0;
          const isUnassignedWithCount = tab.id === "unassigned" && count > 0;
          return (
            <button
              key={tab.id}
              className={`relative py-2.5 text-sm transition-colors whitespace-nowrap ${
                activeQueueTab === tab.id 
                  ? 'text-primary font-medium' 
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              onClick={() => setActiveQueueTab(tab.id)}
              data-testid={`tab-queue-${tab.id}`}
            >
              {tab.label}
              {count > 0 && (
                <span className={`ml-1.5 text-xs ${isUnassignedWithCount ? 'text-red-500 font-medium' : 'text-muted-foreground'}`}>
                  ({count})
                </span>
              )}
              {activeQueueTab === tab.id && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
              )}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search exceptions..."
            value={globalFilter ?? ""}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="pl-9 h-9"
            data-testid="input-search-exceptions"
          />
        </div>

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
                        if (draggedColumn && draggedColumn !== column.id && draggedColumn !== "actions" && column.id !== "actions") {
                          const newOrder = [...columnOrder];
                          const fromIndex = newOrder.indexOf(draggedColumn);
                          const toIndex = newOrder.indexOf(column.id);
                          newOrder.splice(fromIndex, 1);
                          newOrder.splice(toIndex, 0, draggedColumn);
                          // Ensure actions column stays at the end
                          const withoutActions = newOrder.filter(col => col !== "actions");
                          setColumnOrder([...withoutActions, "actions"]);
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

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" data-testid="button-views">
              <LayoutGrid className="h-4 w-4 mr-2" />
              Views
              {savedViews.length > 0 && (
                <Badge variant="secondary" className="ml-2 text-xs">{savedViews.length}</Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Saved Views</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {savedViews.length === 0 ? (
              <DropdownMenuItem disabled>No saved views</DropdownMenuItem>
            ) : (
              savedViews.map((view) => (
                <DropdownMenuItem key={view.id} className="flex items-center justify-between">
                  <span onClick={() => handleLoadView(view)} className="flex-1 cursor-pointer">{view.name}</span>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={(e) => { e.stopPropagation(); handleSetDefaultView(defaultViewId === view.id ? null : view.id); }}
                    >
                      {defaultViewId === view.id ? <Star className="h-3 w-3 fill-current" /> : <StarOff className="h-3 w-3" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={(e) => { e.stopPropagation(); handleDeleteView(view.id); }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </DropdownMenuItem>
              ))
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setIsViewDialogOpen(true)}>
              <Save className="h-4 w-4 mr-2" />
              Save current view
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" data-testid="button-filters">
              <Filter className="h-4 w-4 mr-2" />
              Filters
              {activeFilterRules.length > 0 && (
                <Badge variant="secondary" className="ml-2 text-xs">{activeFilterRules.length}</Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-96" align="end">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Filter Builder</h4>
                <div className="flex items-center gap-2">
                  <Select value={filterLogic} onValueChange={(v: "and" | "or") => setFilterLogic(v)}>
                    <SelectTrigger className="w-20 h-7">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="and">AND</SelectItem>
                      <SelectItem value="or">OR</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto">
                {filterRules.map((rule) => (
                  <div key={rule.id} className="flex items-center gap-2">
                    <Select value={rule.field} onValueChange={(v) => updateFilterRule(rule.id, { field: v })}>
                      <SelectTrigger className="w-28 h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(COLUMN_CONFIG).map(([key, config]) => (
                          <SelectItem key={key} value={key}>{config.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={rule.operator} onValueChange={(v) => updateFilterRule(rule.id, { operator: v })}>
                      <SelectTrigger className="w-28 h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {FILTER_OPERATORS[COLUMN_CONFIG[rule.field]?.type || "text"]?.operators.map((op) => (
                          <SelectItem key={op.value} value={op.value}>{op.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {COLUMN_CONFIG[rule.field]?.options ? (
                      <Select value={rule.value} onValueChange={(v) => updateFilterRule(rule.id, { value: v })}>
                        <SelectTrigger className="flex-1 h-8">
                          <SelectValue placeholder="Select..." />
                        </SelectTrigger>
                        <SelectContent>
                          {COLUMN_CONFIG[rule.field].options?.map((opt) => (
                            <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        value={rule.value}
                        onChange={(e) => updateFilterRule(rule.id, { value: e.target.value })}
                        className="flex-1 h-8"
                        placeholder="Value..."
                      />
                    )}
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removeFilterRule(rule.id)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <Button variant="outline" size="sm" className="w-full" onClick={addFilterRule}>
                <Plus className="h-4 w-4 mr-2" />
                Add Rule
              </Button>

              <div className="flex gap-2">
                <Button size="sm" className="flex-1" onClick={() => applyFilterRules(filterRules, filterLogic)}>
                  Apply
                </Button>
                <Button variant="outline" size="sm" onClick={clearActiveFilters}>
                  Clear
                </Button>
                <Button variant="outline" size="sm" onClick={() => setIsFilterDialogOpen(true)}>
                  <Save className="h-4 w-4" />
                </Button>
              </div>

              {savedFilters.length > 0 && (
                <>
                  <DropdownMenuSeparator />
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Saved Filters</Label>
                    {savedFilters.map((filter) => (
                      <div key={filter.id} className="flex items-center justify-between py-1">
                        <span onClick={() => handleLoadFilter(filter)} className="text-sm cursor-pointer hover:underline">{filter.name}</span>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleSetDefaultFilter(defaultFilterId === filter.id ? null : filter.id)}>
                            {defaultFilterId === filter.id ? <Star className="h-3 w-3 fill-current" /> : <StarOff className="h-3 w-3" />}
                          </Button>
                          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleDeleteFilter(filter.id)}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </PopoverContent>
        </Popover>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" data-testid="button-group-by">
              <Layers className="h-4 w-4 mr-2" />
              Group By
              {groupBy !== "none" && (
                <Badge variant="secondary" className="ml-2 text-xs">
                  {GROUP_BY_OPTIONS.find(opt => opt.id === groupBy)?.label}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>Group Exceptions By</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {GROUP_BY_OPTIONS.map((option) => (
              <DropdownMenuCheckboxItem
                key={option.id}
                checked={groupBy === option.id}
                onCheckedChange={() => {
                  setGroupBy(option.id);
                  setCollapsedGroups(new Set());
                }}
                data-testid={`menu-group-by-${option.id}`}
              >
                {option.label}
              </DropdownMenuCheckboxItem>
            ))}
            {groupBy !== "none" && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={expandAllGroups}>
                  <ChevronDown className="h-4 w-4 mr-2" />
                  Expand All
                </DropdownMenuItem>
                <DropdownMenuItem onClick={collapseAllGroups}>
                  <ChevronUp className="h-4 w-4 mr-2" />
                  Collapse All
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {activeFilterRules.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearActiveFilters}>
            <X className="h-4 w-4 mr-1" />
            Clear filters
          </Button>
        )}

        {groupBy !== "none" && (
          <Button variant="ghost" size="sm" onClick={() => setGroupBy("none")}>
            <X className="h-4 w-4 mr-1" />
            Clear grouping
          </Button>
        )}
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {groupBy !== "none" && groupedExceptions ? (
              // Grouped view
              groupedExceptions.length > 0 ? (
                groupedExceptions.map((group) => {
                  const isCollapsed = collapsedGroups.has(group.key);
                  return (
                    <Fragment key={group.key}>
                      <TableRow 
                        className="bg-muted/50 hover-elevate cursor-pointer"
                        onClick={() => toggleGroupCollapse(group.key)}
                        data-testid={`group-header-${group.key}`}
                      >
                        <TableCell colSpan={columns.length}>
                          <div className="flex items-center gap-2">
                            {isCollapsed ? (
                              <ChevronRight className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                            <span className="font-medium">{group.label}</span>
                            <Badge variant="secondary" className="ml-2">
                              {group.count} exception{group.count !== 1 ? 's' : ''}
                            </Badge>
                          </div>
                        </TableCell>
                      </TableRow>
                      {!isCollapsed && group.exceptions.map((exception) => {
                        const row = table.getPrePaginationRowModel().rows.find(r => r.original.id === exception.id);
                        if (!row) return null;
                        return (
                          <TableRow 
                            key={row.id} 
                            data-state={row.getIsSelected() && "selected"} 
                            className="hover-elevate group" 
                            data-testid={`row-exception-${row.original.id}`}
                          >
                            {row.getVisibleCells().map((cell) => (
                              <TableCell key={cell.id}>
                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                              </TableCell>
                            ))}
                          </TableRow>
                        );
                      })}
                    </Fragment>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center">
                    No results.
                  </TableCell>
                </TableRow>
              )
            ) : (
              // Non-grouped view (original)
              table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id} data-state={row.getIsSelected() && "selected"} className="hover-elevate group" data-testid={`row-exception-${row.original.id}`}>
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
                    No results.
                  </TableCell>
                </TableRow>
              )
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>{table.getFilteredSelectedRowModel().rows.length} of {table.getFilteredRowModel().rows.length} row(s) selected.</span>
        </div>
        {groupBy === "none" && (
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Rows per page</span>
            <Select value={String(pagination.pageSize)} onValueChange={(value) => setPagination(p => ({ ...p, pageSize: Number(value), pageIndex: 0 }))}>
              <SelectTrigger className="h-8 w-[70px]" data-testid="select-exceptions-page-size"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="25">25</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <span>Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount() || 1}</span>
          </div>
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
              data-testid="input-exceptions-jump-to-page"
            />
          </div>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => table.setPageIndex(0)} disabled={!table.getCanPreviousPage()} data-testid="button-exceptions-first-page"><ChevronsLeft className="h-4 w-4" /></Button>
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} data-testid="button-exceptions-prev-page"><ChevronLeft className="h-4 w-4" /></Button>
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} data-testid="button-exceptions-next-page"><ChevronRight className="h-4 w-4" /></Button>
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => table.setPageIndex(table.getPageCount() - 1)} disabled={!table.getCanNextPage()} data-testid="button-exceptions-last-page"><ChevronsRight className="h-4 w-4" /></Button>
          </div>
        </div>
        )}
      </div>

      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save View</DialogTitle>
            <DialogDescription>Save your current column visibility and sorting as a reusable view.</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="viewName">View Name</Label>
            <Input id="viewName" value={newViewName} onChange={(e) => setNewViewName(e.target.value)} placeholder="My view..." className="mt-2" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveView}>Save View</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isFilterDialogOpen} onOpenChange={setIsFilterDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save Filter</DialogTitle>
            <DialogDescription>Save your current filter rules for quick access later.</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="filterName">Filter Name</Label>
            <Input id="filterName" value={newFilterName} onChange={(e) => setNewFilterName(e.target.value)} placeholder="My filter..." className="mt-2" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsFilterDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveFilter}>Save Filter</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={resolveDialogOpen} onOpenChange={setResolveDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Resolve Exception</DialogTitle>
            <DialogDescription>Select a resolution action for {selectedException}</DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="space-y-3">
              <Label>Resolution Action</Label>
              <RadioGroup value={selectedResolution} onValueChange={setSelectedResolution}>
                {RESOLUTION_OPTIONS.map((option) => (
                  <label
                    key={option.id}
                    htmlFor={`resolution-${option.id}`}
                    className={`flex items-start space-x-3 p-3 rounded-md border cursor-pointer hover-elevate ${selectedResolution === option.id ? "border-foreground bg-muted/50" : "border-border"}`}
                    data-testid={`radio-resolution-${option.id}`}
                  >
                    <RadioGroupItem value={option.id} id={`resolution-${option.id}`} className="mt-0.5" />
                    <div className="flex-1">
                      <span className="font-medium">{option.label}</span>
                      <p className="text-xs text-muted-foreground mt-0.5">{option.description}</p>
                    </div>
                  </label>
                ))}
              </RadioGroup>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea id="notes" value={resolutionNotes} onChange={(e) => setResolutionNotes(e.target.value)} placeholder="Add any additional notes..." className="resize-none" rows={3} data-testid="textarea-resolution-notes" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResolveDialogOpen(false)} data-testid="button-cancel-resolve">Cancel</Button>
            <Button onClick={handleSubmitResolution} data-testid="button-submit-resolve">
              <CheckCircle className="h-4 w-4 mr-2" />
              Submit Resolution
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={reassignDialogOpen} onOpenChange={setReassignDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Assign Exception</DialogTitle>
            <DialogDescription>
              Select a team member or AI Agent to handle exception {reassignExceptionId}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="space-y-3">
              <Label>Assign To</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search users or groups..."
                  value={assigneeSearchQuery}
                  onChange={(e) => setAssigneeSearchQuery(e.target.value)}
                  className="pl-9"
                  data-testid="input-assignee-search"
                />
                {assigneeSearchQuery && (
                  <button
                    onClick={() => setAssigneeSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    data-testid="button-clear-assignee-search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              {assigneeSearchQuery.length > 0 && assigneeSearchQuery.length < 2 && (
                <p className="text-xs text-muted-foreground">Type at least 2 characters to search</p>
              )}
              <ScrollArea className="h-[320px] pr-3">
                <div className="space-y-2">
                  {filteredAssignees.length === 0 ? (
                    <div className="text-center py-6 text-muted-foreground">
                      <p className="text-sm">No users found matching "{assigneeSearchQuery}"</p>
                    </div>
                  ) : (
                    filteredAssignees.map((assignee) => (
                      <label
                        key={assignee.id}
                        htmlFor={`assignee-${assignee.id}`}
                        className={`flex items-center space-x-3 p-3 rounded-md border cursor-pointer hover-elevate ${selectedNewAssignee === assignee.name ? "border-foreground bg-muted/50" : "border-border"}`}
                        data-testid={`radio-assignee-${assignee.id}`}
                      >
                        <RadioGroup value={selectedNewAssignee} onValueChange={setSelectedNewAssignee}>
                          <RadioGroupItem value={assignee.name} id={`assignee-${assignee.id}`} />
                        </RadioGroup>
                        <div className="flex items-center gap-2 flex-1">
                          {assignee.id === "ai_agent" ? (
                            <Bot className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                              <span className="text-xs font-medium">{assignee.name.split(" ").map(n => n[0]).join("")}</span>
                            </div>
                          )}
                          <div>
                            <span className="font-medium">{assignee.name}</span>
                            <p className="text-xs text-muted-foreground">{assignee.role}</p>
                          </div>
                        </div>
                      </label>
                    ))
                  )}
                </div>
              </ScrollArea>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReassignDialogOpen(false)} data-testid="button-cancel-reassign">
              Cancel
            </Button>
            <Button onClick={handleSubmitReassign} disabled={!selectedNewAssignee} data-testid="button-submit-reassign">
              <UserPlus className="h-4 w-4 mr-2" />
              Assign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ResolutionDrawer
        isOpen={quickResolveDrawerOpen}
        onClose={() => {
          setQuickResolveDrawerOpen(false);
          setQuickResolveException(null);
        }}
        exception={quickResolveException}
        onResolve={handleQuickResolve}
      />

      <ExceptionResolutionPanel
        isOpen={catalogModalOpen}
        onClose={() => {
          setCatalogModalOpen(false);
          setCatalogException(null);
        }}
        exception={catalogException}
        onSubmit={(exception, submission) => {
          onResolutionOutcome?.(exception, submission);
        }}
      />
    </div>
  );
}
