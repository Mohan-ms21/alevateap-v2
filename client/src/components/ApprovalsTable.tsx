import { useState, useMemo, useEffect } from "react";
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  CheckCircle,
  XCircle,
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
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  GripVertical,
} from "lucide-react";

export interface Approval {
  id: string;
  invoice: string;
  vendor: string;
  amount: number;
  amountFormatted: string;
  requester: string;
  status: "Pending" | "Approved" | "Rejected";
  priority: "High" | "Medium" | "Low";
  submittedDate: string;
  dueDate: string;
  department?: string;
  costCenter?: string;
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

interface ApprovalsTableProps {
  approvals: Approval[];
  onApprove?: (id: string) => void;
  onReject?: (id: string, reason: string, notes: string) => void;
}

const STORAGE_KEYS = {
  VIEWS: "approvals_table_views",
  FILTERS: "approvals_table_filters",
  DEFAULT_VIEW: "approvals_table_default_view",
  DEFAULT_FILTER: "approvals_table_default_filter",
  COLUMN_ORDER: "approvals_table_column_order_v2",
};

const REJECTION_OPTIONS = [
  { id: "duplicate", label: "Duplicate Invoice", description: "This invoice has already been submitted" },
  { id: "invalid_amount", label: "Invalid Amount", description: "The amount does not match the purchase order" },
  { id: "missing_docs", label: "Missing Documentation", description: "Required supporting documents are not attached" },
  { id: "wrong_vendor", label: "Incorrect Supplier Details", description: "Supplier information does not match records" },
  { id: "not_authorized", label: "Not Authorized", description: "Requester not authorized for this amount" },
  { id: "budget_exceeded", label: "Budget Exceeded", description: "This expense exceeds department budget" },
  { id: "other", label: "Other", description: "Specify reason in notes below" },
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
  invoice: { label: "Invoice #", type: "text" },
  vendor: { label: "Supplier", type: "text" },
  amount: { label: "Amount", type: "number" },
  requester: { label: "Requester", type: "text" },
  status: { label: "Status", type: "select", options: ["Pending", "Approved", "Rejected"] },
  priority: { label: "Priority", type: "select", options: ["High", "Medium", "Low"] },
  submittedDate: { label: "Submitted Date", type: "text" },
  dueDate: { label: "Due Date", type: "text" },
  department: { label: "Department", type: "text" },
  costCenter: { label: "Cost Center", type: "text" },
};

const STATUS_TABS = [
  { id: "all", label: "All Approvals" },
  { id: "pending", label: "Pending" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
];

export default function ApprovalsTable({ approvals, onApprove, onReject }: ApprovalsTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [globalFilter, setGlobalFilter] = useState("");
  const [rowSelection, setRowSelection] = useState({});
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 25 });
  const [activeStatusTab, setActiveStatusTab] = useState("all");
  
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

  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [selectedApproval, setSelectedApproval] = useState<string | null>(null);
  const [selectedRejection, setSelectedRejection] = useState("duplicate");
  const [rejectionNotes, setRejectionNotes] = useState("");

  const [activeFilterRules, setActiveFilterRules] = useState<FilterRule[]>([]);
  const [activeFilterLogic, setActiveFilterLogic] = useState<"and" | "or">("and");
  
  const [columnOrder, setColumnOrder] = useState<string[]>([]);
  const [draggedColumn, setDraggedColumn] = useState<string | null>(null);

  const DEFAULT_COLUMN_ORDER = ["select", "invoice", "vendor", "requester", "status", "priority", "submittedDate", "dueDate", "department", "costCenter", "amountFormatted", "actions"];

  useEffect(() => {
    try {
      const storedViews = localStorage.getItem(STORAGE_KEYS.VIEWS);
      const storedColumnOrder = localStorage.getItem(STORAGE_KEYS.COLUMN_ORDER);
      const storedFilters = localStorage.getItem(STORAGE_KEYS.FILTERS);
      const storedDefaultView = localStorage.getItem(STORAGE_KEYS.DEFAULT_VIEW);
      const storedDefaultFilter = localStorage.getItem(STORAGE_KEYS.DEFAULT_FILTER);

      const parsedViews: SavedView[] = storedViews ? JSON.parse(storedViews) : [];
      const parsedFilters: SavedFilter[] = storedFilters ? JSON.parse(storedFilters) : [];
      
      setSavedViews(parsedViews);
      setSavedFilters(parsedFilters);
      
      if (storedColumnOrder) {
        setColumnOrder(JSON.parse(storedColumnOrder));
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

  const evaluateFilterRule = (approval: Approval, rule: FilterRule): boolean => {
    const { field, operator, value } = rule;
    if (!value && operator !== "equals" && operator !== "notEquals") return true;

    let fieldValue: string | number = "";
    
    switch (field) {
      case "invoice": fieldValue = approval.invoice; break;
      case "vendor": fieldValue = approval.vendor; break;
      case "amount": fieldValue = approval.amount; break;
      case "requester": fieldValue = approval.requester; break;
      case "status": fieldValue = approval.status; break;
      case "priority": fieldValue = approval.priority; break;
      case "submittedDate": fieldValue = approval.submittedDate; break;
      case "dueDate": fieldValue = approval.dueDate; break;
      case "department": fieldValue = approval.department ?? ""; break;
      case "costCenter": fieldValue = approval.costCenter ?? ""; break;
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

  const filteredApprovals = useMemo(() => {
    let result = approvals;
    
    // Apply status tab filter
    if (activeStatusTab !== "all") {
      result = result.filter((approval) => 
        approval.status.toLowerCase() === activeStatusTab.toLowerCase()
      );
    }
    
    // Apply custom filter rules
    if (activeFilterRules.length > 0) {
      result = result.filter((approval) => {
        if (activeFilterLogic === "or") {
          return activeFilterRules.some((rule) => evaluateFilterRule(approval, rule));
        }
        return activeFilterRules.every((rule) => evaluateFilterRule(approval, rule));
      });
    }
    
    return result;
  }, [approvals, activeStatusTab, activeFilterRules, activeFilterLogic]);

  // Calculate status counts for tabs
  const statusCounts = useMemo(() => ({
    all: approvals.length,
    pending: approvals.filter(a => a.status === "Pending").length,
    approved: approvals.filter(a => a.status === "Approved").length,
    rejected: approvals.filter(a => a.status === "Rejected").length,
  }), [approvals]);

  const handleRejectClick = (approvalId: string) => {
    setSelectedApproval(approvalId);
    setSelectedRejection("duplicate");
    setRejectionNotes("");
    setRejectDialogOpen(true);
  };

  const handleSubmitRejection = () => {
    if (selectedApproval && onReject) {
      onReject(selectedApproval, selectedRejection, rejectionNotes);
    }
    setRejectDialogOpen(false);
  };

  const columns: ColumnDef<Approval>[] = useMemo(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            data-testid="checkbox-select-all-approvals"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            onClick={(e) => e.stopPropagation()}
            data-testid={`checkbox-approval-${row.original.id}`}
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
            Invoice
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
        accessorKey: "amountFormatted",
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
        cell: ({ row }) => <span className="font-mono text-right">{row.getValue("amountFormatted")}</span>,
      },
      {
        accessorKey: "requester",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            data-testid="header-requester"
          >
            Requester
            {column.getIsSorted() === "asc" ? (
              <ArrowUp className="ml-2 h-3.5 w-3.5" />
            ) : column.getIsSorted() === "desc" ? (
              <ArrowDown className="ml-2 h-3.5 w-3.5" />
            ) : (
              <ArrowUpDown className="ml-2 h-3.5 w-3.5 opacity-50" />
            )}
          </Button>
        ),
        cell: ({ row }) => <span className="text-sm">{row.getValue("requester")}</span>,
      },
      {
        accessorKey: "priority",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            data-testid="header-priority"
          >
            Priority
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
          const priority = row.getValue("priority") as string;
          return (
            <Badge variant={priority === "High" ? "destructive" : priority === "Medium" ? "outline" : "secondary"}>
              {priority}
            </Badge>
          );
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
          const status = row.getValue("status") as string;
          return (
            <Badge variant={status === "Pending" ? "outline" : status === "Approved" ? "default" : "destructive"}>
              {status}
            </Badge>
          );
        },
      },
      {
        accessorKey: "submittedDate",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            data-testid="header-submitted-date"
          >
            Submitted
            {column.getIsSorted() === "asc" ? (
              <ArrowUp className="ml-2 h-3.5 w-3.5" />
            ) : column.getIsSorted() === "desc" ? (
              <ArrowDown className="ml-2 h-3.5 w-3.5" />
            ) : (
              <ArrowUpDown className="ml-2 h-3.5 w-3.5 opacity-50" />
            )}
          </Button>
        ),
        cell: ({ row }) => <span className="text-sm text-muted-foreground">{row.getValue("submittedDate")}</span>,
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
          if (!dueDate) return <span className="text-sm">-</span>;
          
          // Parse the date and calculate days until due
          const dueDateParsed = new Date(dueDate);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          dueDateParsed.setHours(0, 0, 0, 0);
          const diffTime = dueDateParsed.getTime() - today.getTime();
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          
          const isOverdue = diffDays < 0;
          const isUrgent = diffDays >= 0 && diffDays <= 3;
          
          return (
            <div className="flex flex-col">
              <span className="text-sm">{dueDate}</span>
              <span className={`text-xs ${isOverdue ? "text-destructive font-medium" : isUrgent ? "text-chart-4 font-medium" : "text-muted-foreground"}`}>
                {isOverdue 
                  ? `${Math.abs(diffDays)} day${Math.abs(diffDays) !== 1 ? 's' : ''} overdue` 
                  : diffDays === 0 
                    ? "Due today" 
                    : `Due in ${diffDays} day${diffDays !== 1 ? 's' : ''}`}
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: "department",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            data-testid="header-department"
          >
            Department
            {column.getIsSorted() === "asc" ? (
              <ArrowUp className="ml-2 h-3.5 w-3.5" />
            ) : column.getIsSorted() === "desc" ? (
              <ArrowDown className="ml-2 h-3.5 w-3.5" />
            ) : (
              <ArrowUpDown className="ml-2 h-3.5 w-3.5 opacity-50" />
            )}
          </Button>
        ),
        cell: ({ row }) => <span className="text-sm">{row.getValue("department") || "-"}</span>,
      },
      {
        accessorKey: "costCenter",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            data-testid="header-cost-center"
          >
            Cost Center
            {column.getIsSorted() === "asc" ? (
              <ArrowUp className="ml-2 h-3.5 w-3.5" />
            ) : column.getIsSorted() === "desc" ? (
              <ArrowDown className="ml-2 h-3.5 w-3.5" />
            ) : (
              <ArrowUpDown className="ml-2 h-3.5 w-3.5 opacity-50" />
            )}
          </Button>
        ),
        cell: ({ row }) => <span className="text-sm font-mono">{row.getValue("costCenter") || "-"}</span>,
      },
      {
        id: "actions",
        header: () => <span className="w-full text-center block">Actions</span>,
        cell: ({ row }) => {
          const approval = row.original;
          if (approval.status !== "Pending") return null;
          return (
            <div className="flex gap-1 justify-center">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-950"
                    onClick={(e) => { e.stopPropagation(); onApprove?.(approval.id); }}
                    data-testid={`button-approve-${approval.id}`}
                  >
                    <CheckCircle className="h-4 w-4" strokeWidth={2.5} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Approve</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                    onClick={(e) => { e.stopPropagation(); handleRejectClick(approval.id); }}
                    data-testid={`button-reject-${approval.id}`}
                  >
                    <XCircle className="h-4 w-4" strokeWidth={2.5} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Reject</TooltipContent>
              </Tooltip>
            </div>
          );
        },
        enableSorting: false,
        enableHiding: false,
      },
    ],
    [onApprove]
  );

  const table = useReactTable({
    data: filteredApprovals,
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
            {statusCounts[tab.id as keyof typeof statusCounts] > 0 && (
              <span className="ml-1.5 text-xs text-muted-foreground">
                ({statusCounts[tab.id as keyof typeof statusCounts]})
              </span>
            )}
            {activeStatusTab === tab.id && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search approvals..."
            value={globalFilter ?? ""}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="pl-9 h-9"
            data-testid="input-search-approvals"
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

        {activeFilterRules.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearActiveFilters}>
            <X className="h-4 w-4 mr-1" />
            Clear filters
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
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"} className="hover-elevate" data-testid={`row-approval-${row.original.id}`}>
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
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>{table.getFilteredSelectedRowModel().rows.length} of {table.getFilteredRowModel().rows.length} row(s) selected.</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Rows per page</span>
            <Select value={String(pagination.pageSize)} onValueChange={(value) => setPagination(p => ({ ...p, pageSize: Number(value), pageIndex: 0 }))}>
              <SelectTrigger className="h-8 w-[70px]" data-testid="select-approvals-page-size"><SelectValue /></SelectTrigger>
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
              data-testid="input-approvals-jump-to-page"
            />
          </div>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => table.setPageIndex(0)} disabled={!table.getCanPreviousPage()} data-testid="button-approvals-first-page"><ChevronsLeft className="h-4 w-4" /></Button>
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} data-testid="button-approvals-prev-page"><ChevronLeft className="h-4 w-4" /></Button>
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} data-testid="button-approvals-next-page"><ChevronRight className="h-4 w-4" /></Button>
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => table.setPageIndex(table.getPageCount() - 1)} disabled={!table.getCanNextPage()} data-testid="button-approvals-last-page"><ChevronsRight className="h-4 w-4" /></Button>
          </div>
        </div>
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

      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Reject Approval</DialogTitle>
            <DialogDescription>Select a reason for rejecting {selectedApproval}</DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="space-y-3">
              <Label>Rejection Reason</Label>
              <RadioGroup value={selectedRejection} onValueChange={setSelectedRejection}>
                {REJECTION_OPTIONS.map((option) => (
                  <label
                    key={option.id}
                    htmlFor={`rejection-${option.id}`}
                    className={`flex items-start space-x-3 p-3 rounded-md border cursor-pointer hover-elevate ${selectedRejection === option.id ? "border-foreground bg-muted/50" : "border-border"}`}
                    data-testid={`radio-rejection-${option.id}`}
                  >
                    <RadioGroupItem value={option.id} id={`rejection-${option.id}`} className="mt-0.5" />
                    <div className="flex-1">
                      <span className="font-medium">{option.label}</span>
                      <p className="text-xs text-muted-foreground mt-0.5">{option.description}</p>
                    </div>
                  </label>
                ))}
              </RadioGroup>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Additional Notes</Label>
              <Textarea id="notes" value={rejectionNotes} onChange={(e) => setRejectionNotes(e.target.value)} placeholder="Add any additional details..." className="resize-none" rows={3} data-testid="textarea-rejection-notes" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialogOpen(false)} data-testid="button-cancel-reject">Cancel</Button>
            <Button variant="destructive" onClick={handleSubmitRejection} data-testid="button-submit-reject">
              <XCircle className="h-4 w-4 mr-2" />
              Confirm Rejection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
