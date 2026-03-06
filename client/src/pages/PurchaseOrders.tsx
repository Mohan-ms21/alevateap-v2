import { useState, useMemo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Search,
  Download,
  Upload,
  MoreHorizontal,
  ShoppingCart,
  DollarSign,
  AlertTriangle,
  Clock,
  ExternalLink,
  Eye,
  FileText,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Info,
  Globe,
  Building2,
} from "lucide-react";
import { Link, useLocation } from "wouter";

type POStatus = "Open" | "Partially Matched" | "Fully Matched" | "Closed" | "Cancelled" | "Blocked";
type POType = "Standard" | "Blanket" | "Service" | "Capital" | "Framework";
type ERPSystem = "SAP" | "Oracle" | "NetSuite";
type SortField = "poNumber" | "supplier" | "date" | "amount" | "status" | null;
type SortDirection = "asc" | "desc";

interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplier: string;
  vendorId: string;
  country: string;
  poType: POType;
  date: string;
  dateSort: number;
  amount: number;
  currency: string;
  matchedLines: number;
  totalLines: number;
  status: POStatus;
  erpSystem: ERPSystem;
  companyCode: string;
  validityEnd: string;
  validityEndSort: number;
  remainingOpen: number;
}

const availableEntities = [
  { region: "AMERICAS", entities: [
    { code: "US-100", name: "North America HQ", erp: "SAP" as ERPSystem },
    { code: "US-101", name: "US West", erp: "SAP" as ERPSystem },
    { code: "CA-300", name: "Canada", erp: "SAP" as ERPSystem },
    { code: "MX-400", name: "Mexico", erp: "SAP" as ERPSystem },
  ]},
  { region: "EMEA", entities: [
    { code: "DE-200", name: "Germany HQ", erp: "SAP" as ERPSystem },
    { code: "DE-201", name: "Germany South", erp: "SAP" as ERPSystem },
    { code: "UK-400", name: "United Kingdom", erp: "Oracle" as ERPSystem },
    { code: "FR-500", name: "France", erp: "Oracle" as ERPSystem },
  ]},
  { region: "APAC", entities: [
    { code: "JP-500", name: "Japan", erp: "NetSuite" as ERPSystem },
    { code: "SG-501", name: "Singapore", erp: "NetSuite" as ERPSystem },
    { code: "AU-502", name: "Australia", erp: "NetSuite" as ERPSystem },
  ]},
];

const getSourceBadge = (source: string) => {
  const colors: Record<string, string> = {
    SAP: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    Oracle: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    NetSuite: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  };
  return (
    <Badge className={`${colors[source] || "bg-gray-100 text-gray-800"} border-0 text-[10px] px-1.5 py-0`}>
      {source}
    </Badge>
  );
};

const mockPOs: PurchaseOrder[] = [
  { id: "PO-2024-1234", poNumber: "PO-2024-1234", supplier: "Office Supplies Co.", vendorId: "V-1001", country: "US", poType: "Standard", date: "Mar 10, 2024", dateSort: 20240310, amount: 5200, currency: "USD", matchedLines: 8, totalLines: 12, status: "Open", erpSystem: "SAP", companyCode: "US-100", validityEnd: "Dec 31, 2024", validityEndSort: 20241231, remainingOpen: 2080 },
  { id: "PO-2024-1235", poNumber: "PO-2024-1235", supplier: "Tech Solutions Inc.", vendorId: "V-1002", country: "US", poType: "Blanket", date: "Mar 12, 2024", dateSort: 20240312, amount: 15600, currency: "USD", matchedLines: 3, totalLines: 5, status: "Partially Matched", erpSystem: "SAP", companyCode: "US-100", validityEnd: "Dec 31, 2024", validityEndSort: 20241231, remainingOpen: 6240 },
  { id: "PO-2024-1236", poNumber: "PO-2024-1236", supplier: "Cloud Services Ltd.", vendorId: "V-1003", country: "JP", poType: "Service", date: "Mar 15, 2024", dateSort: 20240315, amount: 1299, currency: "USD", matchedLines: 1, totalLines: 1, status: "Fully Matched", erpSystem: "NetSuite", companyCode: "JP-500", validityEnd: "Jun 30, 2024", validityEndSort: 20240630, remainingOpen: 0 },
  { id: "PO-2024-1237", poNumber: "PO-2024-1237", supplier: "Marketing Agency Pro", vendorId: "V-1004", country: "US", poType: "Standard", date: "Mar 18, 2024", dateSort: 20240318, amount: 8900, currency: "USD", matchedLines: 0, totalLines: 3, status: "Open", erpSystem: "SAP", companyCode: "US-100", validityEnd: "Sep 30, 2024", validityEndSort: 20240930, remainingOpen: 8900 },
  { id: "PO-2024-1238", poNumber: "PO-2024-1238", supplier: "Consulting Partners LLC", vendorId: "V-1005", country: "US", poType: "Standard", date: "Mar 20, 2024", dateSort: 20240320, amount: 12400, currency: "USD", matchedLines: 5, totalLines: 8, status: "Partially Matched", erpSystem: "SAP", companyCode: "US-101", validityEnd: "Dec 31, 2024", validityEndSort: 20241231, remainingOpen: 4650 },
  { id: "PO-2024-1239", poNumber: "PO-2024-1239", supplier: "Industrial Equipment Co.", vendorId: "V-1006", country: "GB", poType: "Capital", date: "Mar 22, 2024", dateSort: 20240322, amount: 45000, currency: "GBP", matchedLines: 2, totalLines: 4, status: "Partially Matched", erpSystem: "Oracle", companyCode: "UK-400", validityEnd: "Mar 31, 2025", validityEndSort: 20250331, remainingOpen: 22500 },
  { id: "PO-2024-1240", poNumber: "PO-2024-1240", supplier: "GreenEnergy Systems", vendorId: "V-1007", country: "DE", poType: "Service", date: "Mar 25, 2024", dateSort: 20240325, amount: 28500, currency: "EUR", matchedLines: 6, totalLines: 6, status: "Fully Matched", erpSystem: "SAP", companyCode: "DE-200", validityEnd: "Dec 31, 2024", validityEndSort: 20241231, remainingOpen: 0 },
  { id: "PO-2024-1241", poNumber: "PO-2024-1241", supplier: "SecureTech Solutions", vendorId: "V-1008", country: "DE", poType: "Framework", date: "Mar 28, 2024", dateSort: 20240328, amount: 67000, currency: "EUR", matchedLines: 0, totalLines: 10, status: "Open", erpSystem: "SAP", companyCode: "DE-201", validityEnd: "Dec 31, 2025", validityEndSort: 20251231, remainingOpen: 67000 },
  { id: "PO-2024-1242", poNumber: "PO-2024-1242", supplier: "Metro Cleaning Services", vendorId: "V-1009", country: "US", poType: "Standard", date: "Apr 1, 2024", dateSort: 20240401, amount: 3400, currency: "USD", matchedLines: 2, totalLines: 2, status: "Blocked", erpSystem: "SAP", companyCode: "US-100", validityEnd: "Jun 30, 2024", validityEndSort: 20240630, remainingOpen: 0 },
  { id: "PO-2024-1243", poNumber: "PO-2024-1243", supplier: "CloudHost Pro", vendorId: "V-1010", country: "SG", poType: "Service", date: "Apr 3, 2024", dateSort: 20240403, amount: 9800, currency: "SGD", matchedLines: 3, totalLines: 3, status: "Fully Matched", erpSystem: "NetSuite", companyCode: "SG-501", validityEnd: "Mar 31, 2025", validityEndSort: 20250331, remainingOpen: 0 },
  { id: "PO-2024-1244", poNumber: "PO-2024-1244", supplier: "Express Couriers Inc.", vendorId: "V-1011", country: "US", poType: "Blanket", date: "Apr 5, 2024", dateSort: 20240405, amount: 18200, currency: "USD", matchedLines: 4, totalLines: 7, status: "Partially Matched", erpSystem: "SAP", companyCode: "US-101", validityEnd: "Dec 31, 2024", validityEndSort: 20241231, remainingOpen: 7800 },
  { id: "PO-2024-1245", poNumber: "PO-2024-1245", supplier: "Alpha Manufacturing", vendorId: "V-1012", country: "MX", poType: "Standard", date: "Apr 8, 2024", dateSort: 20240408, amount: 34500, currency: "MXN", matchedLines: 0, totalLines: 5, status: "Open", erpSystem: "SAP", companyCode: "MX-400", validityEnd: "Sep 30, 2024", validityEndSort: 20240930, remainingOpen: 34500 },
  { id: "PO-2024-1246", poNumber: "PO-2024-1246", supplier: "Beta Distribution", vendorId: "V-1013", country: "AU", poType: "Standard", date: "Apr 10, 2024", dateSort: 20240410, amount: 22100, currency: "AUD", matchedLines: 5, totalLines: 5, status: "Fully Matched", erpSystem: "NetSuite", companyCode: "AU-502", validityEnd: "Dec 31, 2024", validityEndSort: 20241231, remainingOpen: 0 },
  { id: "PO-2024-1247", poNumber: "PO-2024-1247", supplier: "Gamma Services Ltd.", vendorId: "V-1014", country: "FR", poType: "Service", date: "Apr 12, 2024", dateSort: 20240412, amount: 14300, currency: "EUR", matchedLines: 2, totalLines: 4, status: "Partially Matched", erpSystem: "Oracle", companyCode: "FR-500", validityEnd: "Dec 31, 2024", validityEndSort: 20241231, remainingOpen: 7150 },
  { id: "PO-2024-1248", poNumber: "PO-2024-1248", supplier: "Delta Contractors", vendorId: "V-1015", country: "CA", poType: "Capital", date: "Apr 15, 2024", dateSort: 20240415, amount: 89000, currency: "CAD", matchedLines: 1, totalLines: 6, status: "Open", erpSystem: "SAP", companyCode: "CA-300", validityEnd: "Jun 30, 2025", validityEndSort: 20250630, remainingOpen: 74200 },
  { id: "PO-2024-1249", poNumber: "PO-2024-1249", supplier: "Legacy Imports Co.", vendorId: "V-1016", country: "US", poType: "Standard", date: "Apr 18, 2024", dateSort: 20240418, amount: 6700, currency: "USD", matchedLines: 3, totalLines: 3, status: "Cancelled", erpSystem: "SAP", companyCode: "US-100", validityEnd: "Jun 30, 2024", validityEndSort: 20240630, remainingOpen: 0 },
  { id: "PO-2024-1250", poNumber: "PO-2024-1250", supplier: "Offshore Consulting LLC", vendorId: "V-1017", country: "GB", poType: "Service", date: "Apr 20, 2024", dateSort: 20240420, amount: 42000, currency: "GBP", matchedLines: 0, totalLines: 8, status: "Open", erpSystem: "Oracle", companyCode: "UK-400", validityEnd: "Dec 31, 2024", validityEndSort: 20241231, remainingOpen: 42000 },
  { id: "PO-2024-1251", poNumber: "PO-2024-1251", supplier: "DataSync Technologies", vendorId: "V-1018", country: "US", poType: "Framework", date: "Apr 22, 2024", dateSort: 20240422, amount: 125000, currency: "USD", matchedLines: 8, totalLines: 15, status: "Partially Matched", erpSystem: "SAP", companyCode: "US-100", validityEnd: "Dec 31, 2025", validityEndSort: 20251231, remainingOpen: 58000 },
  { id: "PO-2024-1252", poNumber: "PO-2024-1252", supplier: "Quick Print Services", vendorId: "V-1019", country: "US", poType: "Standard", date: "Apr 25, 2024", dateSort: 20240425, amount: 2300, currency: "USD", matchedLines: 1, totalLines: 1, status: "Fully Matched", erpSystem: "SAP", companyCode: "US-100", validityEnd: "May 31, 2024", validityEndSort: 20240531, remainingOpen: 0 },
  { id: "PO-2024-1253", poNumber: "PO-2024-1253", supplier: "Temp Staff Agency", vendorId: "V-1020", country: "US", poType: "Blanket", date: "Apr 28, 2024", dateSort: 20240428, amount: 56000, currency: "USD", matchedLines: 3, totalLines: 12, status: "Partially Matched", erpSystem: "SAP", companyCode: "US-101", validityEnd: "Dec 31, 2024", validityEndSort: 20241231, remainingOpen: 42000 },
  { id: "PO-2024-1254", poNumber: "PO-2024-1254", supplier: "Acme Corporation", vendorId: "V-1021", country: "US", poType: "Standard", date: "May 1, 2024", dateSort: 20240501, amount: 7800, currency: "USD", matchedLines: 4, totalLines: 4, status: "Closed", erpSystem: "SAP", companyCode: "US-100", validityEnd: "Jul 31, 2024", validityEndSort: 20240731, remainingOpen: 0 },
  { id: "PO-2024-1255", poNumber: "PO-2024-1255", supplier: "TechSupply Inc.", vendorId: "V-1022", country: "US", poType: "Standard", date: "May 3, 2024", dateSort: 20240503, amount: 11200, currency: "USD", matchedLines: 0, totalLines: 3, status: "Open", erpSystem: "SAP", companyCode: "US-100", validityEnd: "Nov 30, 2024", validityEndSort: 20241130, remainingOpen: 11200 },
  { id: "PO-2024-1256", poNumber: "PO-2024-1256", supplier: "Global Logistics Ltd.", vendorId: "V-1023", country: "JP", poType: "Service", date: "May 5, 2024", dateSort: 20240505, amount: 19500, currency: "JPY", matchedLines: 2, totalLines: 4, status: "Partially Matched", erpSystem: "NetSuite", companyCode: "JP-500", validityEnd: "Mar 31, 2025", validityEndSort: 20250331, remainingOpen: 9750 },
  { id: "PO-2024-1257", poNumber: "PO-2024-1257", supplier: "Premium Office Supplies", vendorId: "V-1024", country: "US", poType: "Blanket", date: "May 8, 2024", dateSort: 20240508, amount: 15400, currency: "USD", matchedLines: 6, totalLines: 6, status: "Fully Matched", erpSystem: "SAP", companyCode: "US-100", validityEnd: "Dec 31, 2024", validityEndSort: 20241231, remainingOpen: 0 },
  { id: "PO-2024-1258", poNumber: "PO-2024-1258", supplier: "Industrial Equipment Co.", vendorId: "V-1025", country: "GB", poType: "Capital", date: "May 10, 2024", dateSort: 20240510, amount: 78000, currency: "GBP", matchedLines: 0, totalLines: 3, status: "Open", erpSystem: "Oracle", companyCode: "UK-400", validityEnd: "Jun 30, 2025", validityEndSort: 20250630, remainingOpen: 78000 },
  { id: "PO-2024-1259", poNumber: "PO-2024-1259", supplier: "Sustainable Packaging Co.", vendorId: "V-1026", country: "DE", poType: "Standard", date: "May 12, 2024", dateSort: 20240512, amount: 4500, currency: "EUR", matchedLines: 2, totalLines: 2, status: "Blocked", erpSystem: "SAP", companyCode: "DE-200", validityEnd: "Aug 31, 2024", validityEndSort: 20240831, remainingOpen: 0 },
  { id: "PO-2024-1260", poNumber: "PO-2024-1260", supplier: "Digital Media Group", vendorId: "V-1027", country: "US", poType: "Service", date: "May 15, 2024", dateSort: 20240515, amount: 23400, currency: "USD", matchedLines: 1, totalLines: 5, status: "Open", erpSystem: "SAP", companyCode: "US-100", validityEnd: "Dec 31, 2024", validityEndSort: 20241231, remainingOpen: 18720 },
];

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

const formatCurrencyFull = (value: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

const getStatusBadge = (status: POStatus) => {
  const styles: Record<POStatus, string> = {
    "Open": "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-0",
    "Partially Matched": "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border-0",
    "Fully Matched": "bg-[#FA1468] text-white border-0",
    "Closed": "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 border-0",
    "Cancelled": "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 border-0",
    "Blocked": "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 border-0",
  };
  return <Badge className={styles[status]}>{status}</Badge>;
};

const getTypeBadge = (type: POType) => {
  const styles: Record<POType, string> = {
    "Standard": "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 border-0",
    "Blanket": "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-0",
    "Service": "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border-0",
    "Capital": "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-0",
    "Framework": "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400 border-0",
  };
  return <Badge className={styles[type]}>{type}</Badge>;
};

const getErpBadge = (erp: ERPSystem) => {
  const styles: Record<ERPSystem, string> = {
    "SAP": "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    "Oracle": "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    "NetSuite": "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  };
  return <Badge className={`${styles[erp]} border-0 text-[10px] px-1.5 py-0`}>{erp}</Badge>;
};

const allStatuses: POStatus[] = ["Open", "Partially Matched", "Fully Matched", "Closed", "Cancelled", "Blocked"];

export default function PurchaseOrders() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatuses, setSelectedStatuses] = useState<Set<POStatus>>(new Set());
  const [entityScope, setEntityScope] = useState<{ type: "global" | "specific"; companyCodes: string[] }>({ type: "global", companyCodes: [] });
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime] = useState("Today, 09:41 AM");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState<SortField>("date");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const rowsPerPage = 25;

  const handleSync = () => {
    setIsSyncing(true);
    setTimeout(() => setIsSyncing(false), 2000);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(prev => prev === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
    setCurrentPage(1);
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground/50" />;
    return sortDirection === "asc"
      ? <ArrowUp className="h-3.5 w-3.5 text-foreground" />
      : <ArrowDown className="h-3.5 w-3.5 text-foreground" />;
  };

  const toggleStatus = (status: POStatus) => {
    setSelectedStatuses(prev => {
      const next = new Set(prev);
      if (next.has(status)) {
        next.delete(status);
      } else {
        next.add(status);
      }
      return next;
    });
    setCurrentPage(1);
  };

  const clearStatusFilter = () => {
    setSelectedStatuses(new Set());
    setCurrentPage(1);
  };

  const toggleEntityCode = (code: string) => {
    setEntityScope(prev => {
      const codes = prev.companyCodes.includes(code)
        ? prev.companyCodes.filter(c => c !== code)
        : [...prev.companyCodes, code];
      return codes.length === 0
        ? { type: "global", companyCodes: [] }
        : { type: "specific", companyCodes: codes };
    });
    setCurrentPage(1);
  };

  const clearEntityScope = () => {
    setEntityScope({ type: "global", companyCodes: [] });
    setCurrentPage(1);
  };

  const getEntityScopeLabel = () => {
    if (entityScope.type === "global") return "Global (All Scopes)";
    if (entityScope.companyCodes.length === 1) return entityScope.companyCodes[0];
    return `${entityScope.companyCodes.length} Entities`;
  };

  const scopedPOs = useMemo(() => {
    if (entityScope.type === "global") return mockPOs;
    return mockPOs.filter(po => entityScope.companyCodes.includes(po.companyCode));
  }, [entityScope]);

  const kpiMetrics = useMemo(() => {
    const activePOs = scopedPOs.filter(po => po.status !== "Cancelled" && po.status !== "Closed");
    const totalPOs = 287;
    const syncedThisWeek = 14;
    const openPOs = scopedPOs.filter(po => po.status === "Open");
    const openValue = openPOs.reduce((sum, po) => sum + po.remainingOpen, 0);
    const partiallyMatched = scopedPOs.filter(po => po.status === "Partially Matched");
    const openLinesInPartial = partiallyMatched.reduce((sum, po) => sum + (po.totalLines - po.matchedLines), 0);
    const expiringSoon = 12;
    return { totalPOs, syncedThisWeek, openValue, openPOCount: openPOs.length, partiallyMatchedCount: partiallyMatched.length, openLinesInPartial, expiringSoon };
  }, [scopedPOs]);

  const filteredPOs = useMemo(() => {
    return scopedPOs.filter(po => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        if (
          !po.poNumber.toLowerCase().includes(query) &&
          !po.supplier.toLowerCase().includes(query) &&
          !po.vendorId.toLowerCase().includes(query)
        ) {
          return false;
        }
      }

      if (selectedStatuses.size > 0 && !selectedStatuses.has(po.status)) {
        return false;
      }

      return true;
    });
  }, [scopedPOs, searchQuery, selectedStatuses]);

  const sortedPOs = useMemo(() => {
    if (!sortField) return filteredPOs;
    return [...filteredPOs].sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case "poNumber": cmp = a.poNumber.localeCompare(b.poNumber); break;
        case "supplier": cmp = a.supplier.localeCompare(b.supplier); break;
        case "date": cmp = a.dateSort - b.dateSort; break;
        case "amount": cmp = a.amount - b.amount; break;
        case "status": cmp = a.status.localeCompare(b.status); break;
        default: cmp = 0;
      }
      return sortDirection === "asc" ? cmp : -cmp;
    });
  }, [filteredPOs, sortField, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sortedPOs.length / rowsPerPage));
  const paginatedPOs = sortedPOs.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  const handleRowClick = (poId: string) => {
    setLocation(`/purchase-orders/${poId}`);
  };

  const handleKpiClick = (filter: "all" | "open" | "partial" | "expiring") => {
    setSelectedStatuses(new Set<POStatus>());
    if (filter === "open") {
      setSelectedStatuses(new Set<POStatus>(["Open"]));
    } else if (filter === "partial") {
      setSelectedStatuses(new Set<POStatus>(["Partially Matched"]));
    }
    setCurrentPage(1);
  };

  const isRowDimmed = (status: POStatus) => status === "Blocked" || status === "Cancelled";

  return (
    <div className="space-y-6" data-testid="page-purchase-orders">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100" data-testid="text-page-title">Purchase Orders</h1>
          <p className="text-muted-foreground mt-1 text-sm" data-testid="text-page-subtitle">Master data · loaded from ERP</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-xs text-muted-foreground" data-testid="text-erp-info">
            <Info className="h-3.5 w-3.5" />
            <span>Purchase orders are created and managed in your ERP system</span>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleSync}
              disabled={isSyncing}
              data-testid="button-sync"
            >
              {isSyncing ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Upload className="h-4 w-4 mr-2" />
              )}
              Sync from ERP
            </Button>
            <Button variant="outline" data-testid="button-export">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-muted-foreground" data-testid="text-sync-status">
        <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
        <span>Last synced: {lastSyncTime}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card
          className="cursor-pointer hover-elevate"
          onClick={() => handleKpiClick("all")}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleKpiClick("all"); } }}
          tabIndex={0}
          role="button"
          aria-label="Filter by Total POs"
          data-testid="kpi-total-pos"
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-gray-100 dark:bg-gray-800">
                <ShoppingCart className="h-5 w-5 text-gray-600 dark:text-gray-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">Total POs</p>
                <p className="text-2xl font-bold" data-testid="text-kpi-total">{kpiMetrics.totalPOs}</p>
                <p className="text-xs text-muted-foreground">+{kpiMetrics.syncedThisWeek} synced this week</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer hover-elevate"
          onClick={() => handleKpiClick("open")}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleKpiClick("open"); } }}
          tabIndex={0}
          role="button"
          aria-label="Filter by Open Value"
          data-testid="kpi-open-value"
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-green-100 dark:bg-green-900/30">
                <DollarSign className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">Open Value</p>
                <p className="text-2xl font-bold" data-testid="text-kpi-open-value">{formatCurrency(2140500)}</p>
                <p className="text-xs text-muted-foreground">Across {kpiMetrics.openPOCount} purchase orders</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer hover-elevate"
          onClick={() => handleKpiClick("partial")}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleKpiClick("partial"); } }}
          tabIndex={0}
          role="button"
          aria-label="Filter by Partially Matched"
          data-testid="kpi-partially-matched"
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-amber-100 dark:bg-amber-900/30">
                <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">Partially Matched</p>
                <p className="text-2xl font-bold" data-testid="text-kpi-partial">43</p>
                <p className="text-xs text-muted-foreground">{kpiMetrics.openLinesInPartial} lines still open</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer hover-elevate"
          onClick={() => handleKpiClick("expiring")}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleKpiClick("expiring"); } }}
          tabIndex={0}
          role="button"
          aria-label="Filter by Expiring Soon"
          data-testid="kpi-expiring-soon"
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-orange-100 dark:bg-orange-900/30">
                <Clock className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">Expiring Soon</p>
                <p className="text-2xl font-bold" data-testid="text-kpi-expiring">{kpiMetrics.expiringSoon}</p>
                <p className="text-xs text-amber-600 dark:text-amber-400">Within next 30 days</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-3 flex-wrap">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="gap-2 h-9" data-testid="button-scope-selector">
                <Globe className="h-4 w-4" />
                {getEntityScopeLabel()}
                <ChevronDown className="h-3 w-3" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0 z-50" align="start">
              <div className="p-3 border-b flex items-center justify-between">
                <h4 className="font-medium text-sm">Filter by Entity</h4>
                {entityScope.companyCodes.length > 0 && (
                  <Button variant="ghost" size="sm" onClick={clearEntityScope} className="h-7 text-xs" data-testid="button-clear-entity-scope">
                    Clear
                  </Button>
                )}
              </div>
              <ScrollArea className="h-72">
                <div className="p-2">
                  {availableEntities.map((region) => (
                    <div key={region.region} className="mb-3">
                      <p className="text-xs font-medium text-muted-foreground px-2 mb-1.5 uppercase tracking-wide">{region.region}</p>
                      {region.entities.map((entity) => (
                        <label
                          key={entity.code}
                          className="flex items-center gap-2.5 px-2 py-2 rounded hover:bg-muted cursor-pointer"
                          data-testid={`entity-option-${entity.code}`}
                        >
                          <Checkbox
                            checked={entityScope.companyCodes.includes(entity.code)}
                            onCheckedChange={() => toggleEntityCode(entity.code)}
                          />
                          <Building2 className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          <div className="flex-1 min-w-0 flex items-center gap-1.5">
                            <span className="font-semibold text-sm">{entity.code}</span>
                            <span className="text-sm text-muted-foreground">-</span>
                            <span className="text-sm text-muted-foreground truncate">{entity.name}</span>
                          </div>
                          {getSourceBadge(entity.erp)}
                        </label>
                      ))}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </PopoverContent>
          </Popover>

          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search purchase orders, suppliers, materials..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="pl-9"
              data-testid="input-search-pos"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={clearStatusFilter}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              selectedStatuses.size === 0
                ? "bg-[#FA1468] text-white"
                : "bg-secondary text-foreground"
            }`}
            data-testid="filter-status-all"
          >
            All
          </button>
          {allStatuses.map((status) => (
            <button
              key={status}
              onClick={() => toggleStatus(status)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                selectedStatuses.has(status)
                  ? "bg-[#FA1468] text-white"
                  : "bg-secondary text-foreground"
              }`}
              data-testid={`filter-status-${status.toLowerCase().replace(/\s/g, "-")}`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="border rounded-md overflow-hidden w-full">
        <Table className="w-full min-w-full">
          <TableHeader>
            <TableRow className="bg-gray-50/50 dark:bg-gray-900/50">
              <TableHead className="w-[140px] text-xs font-semibold text-gray-500 dark:text-gray-400 tracking-wider">
                <button className="flex items-center gap-1.5" onClick={() => handleSort("poNumber")} data-testid="sort-po-number">
                  PO Number
                  <SortIcon field="poNumber" />
                </button>
              </TableHead>
              <TableHead className="w-[80px] text-xs font-semibold text-gray-500 dark:text-gray-400 tracking-wider text-center">ERP</TableHead>
              <TableHead className="w-[200px] text-xs font-semibold text-gray-500 dark:text-gray-400 tracking-wider">
                <button className="flex items-center gap-1.5" onClick={() => handleSort("supplier")} data-testid="sort-supplier">
                  Supplier
                  <SortIcon field="supplier" />
                </button>
              </TableHead>
              <TableHead className="w-[110px] text-xs font-semibold text-gray-500 dark:text-gray-400 tracking-wider">Type</TableHead>
              <TableHead className="w-[100px] text-xs font-semibold text-gray-500 dark:text-gray-400 tracking-wider">
                <button className="flex items-center gap-1.5" onClick={() => handleSort("date")} data-testid="sort-date">
                  Date
                  <SortIcon field="date" />
                </button>
              </TableHead>
              <TableHead className="w-[120px] text-xs font-semibold text-gray-500 dark:text-gray-400 tracking-wider text-right">
                <button className="flex items-center gap-1.5 justify-end" onClick={() => handleSort("amount")} data-testid="sort-amount">
                  Amount
                  <SortIcon field="amount" />
                </button>
              </TableHead>
              <TableHead className="w-[160px] text-xs font-semibold text-gray-500 dark:text-gray-400 tracking-wider">Matched</TableHead>
              <TableHead className="w-[130px] text-xs font-semibold text-gray-500 dark:text-gray-400 tracking-wider">
                <button className="flex items-center gap-1.5" onClick={() => handleSort("status")} data-testid="sort-status">
                  Status
                  <SortIcon field="status" />
                </button>
              </TableHead>
              <TableHead className="w-[48px] text-xs font-semibold text-gray-500 dark:text-gray-400 tracking-wider text-right pr-4">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedPOs.map((po) => {
              const dimmed = isRowDimmed(po.status);
              const matchPct = po.totalLines > 0 ? Math.round((po.matchedLines / po.totalLines) * 100) : 0;
              const progressColor = matchPct === 100 ? "[&>div]:bg-green-500" : matchPct > 0 ? "[&>div]:bg-amber-500" : "[&>div]:bg-gray-300 dark:[&>div]:bg-gray-600";

              return (
                <TableRow
                  key={po.id}
                  className={`hover-elevate cursor-pointer ${dimmed ? "opacity-60" : ""}`}
                  style={dimmed ? { borderLeft: "3px solid #E53935" } : undefined}
                  onClick={() => handleRowClick(po.id)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleRowClick(po.id); } }}
                  tabIndex={0}
                  role="link"
                  data-testid={`row-po-${po.id}`}
                >
                  <TableCell className="align-middle">
                    <span className="font-mono text-sm font-semibold text-foreground" data-testid={`text-po-number-${po.id}`}>
                      {po.poNumber}
                    </span>
                  </TableCell>

                  <TableCell className="align-middle text-center">
                    {getErpBadge(po.erpSystem)}
                  </TableCell>

                  <TableCell className="align-middle">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-7 w-7 flex-shrink-0">
                        <AvatarFallback className="text-[10px] bg-slate-100 dark:bg-slate-800">
                          {po.supplier.split(" ").map(n => n[0]).join("").slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{po.supplier}</div>
                        <div className="text-xs text-muted-foreground font-mono">{po.vendorId}</div>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="align-middle">
                    {getTypeBadge(po.poType)}
                  </TableCell>

                  <TableCell className="align-middle text-sm text-muted-foreground">
                    {po.date}
                  </TableCell>

                  <TableCell className="align-middle text-right">
                    <div className="text-sm font-semibold">{formatCurrencyFull(po.amount)}</div>
                    <div className="text-[10px] text-muted-foreground">{po.currency}</div>
                  </TableCell>

                  <TableCell className="align-middle">
                    <div className="space-y-1">
                      <Progress value={matchPct} className={`h-1.5 ${progressColor}`} />
                      <div className="text-xs text-muted-foreground">
                        {po.matchedLines} of {po.totalLines} lines
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="align-middle">
                    {getStatusBadge(po.status)}
                  </TableCell>

                  <TableCell className="align-middle text-right pr-2" onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" data-testid={`button-actions-${po.id}`}>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => setLocation(`/purchase-orders/${po.id}`)}
                          data-testid={`action-view-detail-${po.id}`}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View PO Detail
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => setLocation(`/purchase-orders/${po.id}`)}
                          data-testid={`action-view-invoices-${po.id}`}
                        >
                          <FileText className="h-4 w-4 mr-2" />
                          View Matched Invoices
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => setLocation(`/suppliers/${po.vendorId}`)}
                          data-testid={`action-view-supplier-${po.id}`}
                        >
                          <ExternalLink className="h-4 w-4 mr-2" />
                          View Supplier Profile
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {sortedPOs.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <ShoppingCart className="h-12 w-12 mb-4 opacity-50" />
          <p className="text-lg font-medium">No purchase orders found</p>
          <p className="text-sm">Try adjusting your search or filter criteria</p>
        </div>
      )}

      {sortedPOs.length > 0 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground mt-4 flex-wrap gap-3">
          <span data-testid="text-pagination-info">
            Showing {((currentPage - 1) * rowsPerPage) + 1}–{Math.min(currentPage * rowsPerPage, sortedPOs.length)} of {sortedPOs.length} purchase orders
          </span>
          <div className="flex items-center gap-2">
            <span>Page {currentPage} of {totalPages}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              data-testid="button-prev-page"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              data-testid="button-next-page"
            >
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
