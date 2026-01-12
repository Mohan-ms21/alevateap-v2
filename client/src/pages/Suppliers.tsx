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
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Search,
  Download,
  Filter,
  MoreHorizontal,
  Users,
  Wallet,
  AlertTriangle,
  Clock,
  Globe,
  Shield,
  ShieldAlert,
  Mail,
  Ban,
  ExternalLink,
  Edit,
  RefreshCw,
  Lock,
  CheckCircle2,
  XCircle,
  MinusCircle,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
  Settings,
  Loader2,
  Plus,
  Bookmark,
  Star,
  Eye,
  Save,
  Calendar,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { Link } from "wouter";

type PortalStatus = "not_invited" | "invited" | "registered" | "declined";
type RiskLevel = "low" | "medium" | "high" | "critical";
type BankStatus = "verified" | "changed" | "unverified";
type VendorStatus = "active" | "blocked" | "inactive";
type ERPSystem = "SAP" | "NetSuite" | "Oracle" | "Dynamics";
type Timeframe = "30d" | "90d" | "ytd" | "1y" | "all";
type SortField = "name" | "spend" | "risk" | "lastActivity" | null;
type SortDirection = "asc" | "desc";

const timeframeOptions = [
  { value: "30d", label: "Last 30 Days" },
  { value: "90d", label: "Last 90 Days" },
  { value: "ytd", label: "YTD" },
  { value: "1y", label: "Last Year" },
  { value: "all", label: "All Time" },
];

const getTimeframeLabel = (tf: Timeframe) => {
  return timeframeOptions.find(o => o.value === tf)?.label || "YTD";
};

const getSpendColumnHeader = (tf: Timeframe) => {
  switch (tf) {
    case "30d": return "Spend (30d)";
    case "90d": return "Spend (90d)";
    case "ytd": return "Spend (YTD)";
    case "1y": return "Spend (1Y)";
    case "all": return "Spend (All)";
    default: return "Spend";
  }
};

interface EntityScope {
  type: "global" | "specific";
  companyCodes: string[];
}

interface SavedView {
  id: string;
  name: string;
  icon?: string;
  isDefault?: boolean;
  filters?: Partial<FilterState>;
}

interface FilterState {
  portalStatus: PortalStatus[];
  riskLevel: RiskLevel[];
  vendorStatus: VendorStatus[];
  hasCredits: boolean;
  paymentTerms: string[];
  erpSystems: ERPSystem[];
  companyCodes: string[];
  hasMissingTaxId: boolean;
  hasMissingEmail: boolean;
}

interface Vendor {
  id: string;
  erpId: string;
  name: string;
  country: string;
  sourceSystem: ERPSystem;
  companyCodes: string[];
  isOneTimeSupplier: boolean;
  isBlocked: boolean;
  status: VendorStatus;
  portalStatus: PortalStatus;
  riskScore: number;
  riskLevel: RiskLevel;
  bankStatus: BankStatus;
  spendYTD: number;
  availableCredit: number;
  paymentTerms: string;
  lastActivity: string;
  lastActivityType: "invoice" | "login" | "portal_update";
  contactName: string | null;
  contactEmail: string | null;
  taxId: string | null;
  taxType: "TIN" | "VAT" | "GST" | null;
}

interface EntityInfo {
  code: string;
  name: string;
  erp: ERPSystem;
}

const availableEntities = [
  { region: "Americas", entities: [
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

const getEntityInfo = (code: string): EntityInfo | null => {
  for (const region of availableEntities) {
    const entity = region.entities.find(e => e.code === code);
    if (entity) return entity;
  }
  return null;
};

const savedViews: SavedView[] = [
  { id: "all", name: "All Suppliers", isDefault: true },
  { id: "watchlist", name: "My Watchlist", icon: "star" },
  { id: "high-risk", name: "High Risk Vendors", icon: "alert", filters: { riskLevel: ["high", "critical"] } },
  { id: "pending", name: "Pending Onboarding", icon: "clock", filters: { portalStatus: ["invited"] } },
  { id: "blocked", name: "Blocked Vendors", icon: "ban", filters: { vendorStatus: ["blocked"] } },
  { id: "missing-email", name: "Missing Email", icon: "mail", filters: { hasMissingEmail: true } },
];

const mockVendors: Vendor[] = [
  { id: "1", erpId: "V-1001", name: "Acme Corporation", country: "US", sourceSystem: "SAP", companyCodes: ["US-100", "US-101"], isOneTimeSupplier: false, isBlocked: false, status: "active", portalStatus: "registered", riskScore: 85, riskLevel: "low", bankStatus: "verified", spendYTD: 245000, availableCredit: 1200, paymentTerms: "Net 30", lastActivity: "2 hours ago", lastActivityType: "login", contactName: "Martha Smith", contactEmail: "martha@acme.com", taxId: "US-12-3456789", taxType: "TIN" },
  { id: "2", erpId: "V-1002", name: "TechSupply Inc.", country: "US", sourceSystem: "SAP", companyCodes: ["US-100"], isOneTimeSupplier: false, isBlocked: false, status: "active", portalStatus: "registered", riskScore: 72, riskLevel: "low", bankStatus: "verified", spendYTD: 189500, availableCredit: 0, paymentTerms: "2/10 Net 60", lastActivity: "Yesterday", lastActivityType: "invoice", contactName: "John Davis", contactEmail: "john.davis@techsupply.com", taxId: "US-98-7654321", taxType: "TIN" },
  { id: "3", erpId: "V-1003", name: "Global Logistics Ltd.", country: "JP", sourceSystem: "NetSuite", companyCodes: ["JP-500", "SG-501"], isOneTimeSupplier: false, isBlocked: false, status: "active", portalStatus: "invited", riskScore: 45, riskLevel: "medium", bankStatus: "changed", spendYTD: 567800, availableCredit: 3500, paymentTerms: "Net 45", lastActivity: "3 days ago", lastActivityType: "invoice", contactName: "Yuki Tanaka", contactEmail: "y.tanaka@globallogistics.com", taxId: "JP-456789012", taxType: "VAT" },
  { id: "4", erpId: "V-1004", name: "Premium Office Supplies", country: "US", sourceSystem: "SAP", companyCodes: ["US-100", "CA-300"], isOneTimeSupplier: false, isBlocked: false, status: "active", portalStatus: "registered", riskScore: 92, riskLevel: "low", bankStatus: "verified", spendYTD: 78400, availableCredit: 0, paymentTerms: "Net 30", lastActivity: "Today", lastActivityType: "portal_update", contactName: "Sarah Johnson", contactEmail: "sarah.j@premiumoffice.com", taxId: "US-33-4455667", taxType: "TIN" },
  { id: "5", erpId: "V-1005", name: "Industrial Equipment Co.", country: "GB", sourceSystem: "Oracle", companyCodes: ["UK-400"], isOneTimeSupplier: false, isBlocked: false, status: "active", portalStatus: "not_invited", riskScore: 28, riskLevel: "high", bankStatus: "unverified", spendYTD: 892300, availableCredit: 12500, paymentTerms: "Net 60", lastActivity: "1 week ago", lastActivityType: "invoice", contactName: "James Wilson", contactEmail: "j.wilson@industrialequip.com", taxId: null, taxType: null },
  { id: "6", erpId: "V-1006", name: "Quick Print Services", country: "US", sourceSystem: "SAP", companyCodes: ["US-100"], isOneTimeSupplier: true, isBlocked: false, status: "active", portalStatus: "not_invited", riskScore: 65, riskLevel: "medium", bankStatus: "verified", spendYTD: 12500, availableCredit: 0, paymentTerms: "Immediate", lastActivity: "2 weeks ago", lastActivityType: "invoice", contactName: "Mike Brown", contactEmail: "mike@quickprint.com", taxId: "US-77-8899001", taxType: "TIN" },
  { id: "7", erpId: "V-1007", name: "SecureTech Solutions", country: "DE", sourceSystem: "Dynamics", companyCodes: ["DE-200", "DE-201"], isOneTimeSupplier: false, isBlocked: false, status: "active", portalStatus: "declined", riskScore: 15, riskLevel: "critical", bankStatus: "changed", spendYTD: 456000, availableCredit: 8900, paymentTerms: "Net 30", lastActivity: "5 days ago", lastActivityType: "invoice", contactName: "Hans Mueller", contactEmail: "h.mueller@securetech.de", taxId: "DE-223344556", taxType: "VAT" },
  { id: "8", erpId: "V-1008", name: "Metro Cleaning Services", country: "US", sourceSystem: "SAP", companyCodes: ["US-100"], isOneTimeSupplier: false, isBlocked: true, status: "blocked", portalStatus: "registered", riskScore: 8, riskLevel: "critical", bankStatus: "unverified", spendYTD: 34500, availableCredit: 0, paymentTerms: "Net 30", lastActivity: "1 month ago", lastActivityType: "invoice", contactName: "Linda Garcia", contactEmail: "linda@metrocleaning.com", taxId: "US-55-6677889", taxType: "TIN" },
  { id: "9", erpId: "V-1009", name: "CloudHost Pro", country: "SG", sourceSystem: "NetSuite", companyCodes: ["SG-501", "AU-502"], isOneTimeSupplier: false, isBlocked: false, status: "active", portalStatus: "registered", riskScore: 88, riskLevel: "low", bankStatus: "verified", spendYTD: 156700, availableCredit: 2300, paymentTerms: "Net 30", lastActivity: "3 hours ago", lastActivityType: "login", contactName: "Wei Chen", contactEmail: "wei.chen@cloudhost.io", taxId: "SG-112233445", taxType: "GST" },
  { id: "10", erpId: "V-1010", name: "Express Couriers Inc.", country: "US", sourceSystem: "SAP", companyCodes: ["US-101", "CA-300"], isOneTimeSupplier: false, isBlocked: false, status: "active", portalStatus: "invited", riskScore: 52, riskLevel: "medium", bankStatus: "verified", spendYTD: 89200, availableCredit: 0, paymentTerms: "Net 15", lastActivity: "4 days ago", lastActivityType: "invoice", contactName: "Robert Lee", contactEmail: "r.lee@expresscouriers.com", taxId: "US-66-7788990", taxType: "TIN" },
  { id: "11", erpId: "V-1011", name: "Offshore Consulting LLC", country: "GB", sourceSystem: "Oracle", companyCodes: ["UK-400", "FR-500"], isOneTimeSupplier: false, isBlocked: false, status: "active", portalStatus: "registered", riskScore: 22, riskLevel: "high", bankStatus: "changed", spendYTD: 234500, availableCredit: 5600, paymentTerms: "Net 45", lastActivity: "6 days ago", lastActivityType: "invoice", contactName: "Emma Thompson", contactEmail: "e.thompson@offshoreconsulting.com", taxId: null, taxType: null },
  { id: "12", erpId: "V-1012", name: "GreenEnergy Systems", country: "DE", sourceSystem: "SAP", companyCodes: ["DE-200"], isOneTimeSupplier: false, isBlocked: false, status: "active", portalStatus: "registered", riskScore: 78, riskLevel: "low", bankStatus: "verified", spendYTD: 445600, availableCredit: 0, paymentTerms: "2/10 Net 60", lastActivity: "Yesterday", lastActivityType: "portal_update", contactName: "Klaus Weber", contactEmail: "k.weber@greenenergy.de", taxId: "DE-445566778", taxType: "VAT" },
  { id: "13", erpId: "V-1013", name: "DataSync Technologies", country: "US", sourceSystem: "Dynamics", companyCodes: ["US-100", "UK-400", "JP-500"], isOneTimeSupplier: false, isBlocked: false, status: "active", portalStatus: "not_invited", riskScore: 35, riskLevel: "high", bankStatus: "unverified", spendYTD: 678900, availableCredit: 4200, paymentTerms: "Net 30", lastActivity: "2 weeks ago", lastActivityType: "invoice", contactName: "Alex Turner", contactEmail: "a.turner@datasync.tech", taxId: "US-99-0011223", taxType: "TIN" },
  { id: "14", erpId: "V-1014", name: "Temp Staff Agency", country: "US", sourceSystem: "SAP", companyCodes: ["US-100"], isOneTimeSupplier: true, isBlocked: false, status: "active", portalStatus: "not_invited", riskScore: 58, riskLevel: "medium", bankStatus: "verified", spendYTD: 23400, availableCredit: 0, paymentTerms: "Immediate", lastActivity: "3 weeks ago", lastActivityType: "invoice", contactName: "Nancy White", contactEmail: "nancy@tempstaff.com", taxId: "US-88-9900112", taxType: "TIN" },
  { id: "15", erpId: "V-1015", name: "Alpha Manufacturing", country: "MX", sourceSystem: "SAP", companyCodes: ["MX-400"], isOneTimeSupplier: false, isBlocked: false, status: "active", portalStatus: "invited", riskScore: 62, riskLevel: "medium", bankStatus: "verified", spendYTD: 567000, availableCredit: 0, paymentTerms: "Net 30", lastActivity: "1 week ago", lastActivityType: "invoice", contactName: "Carlos Rodriguez", contactEmail: "c.rodriguez@alphamfg.mx", taxId: "MX-334455668", taxType: "VAT" },
  { id: "16", erpId: "V-1016", name: "Beta Distribution", country: "AU", sourceSystem: "NetSuite", companyCodes: ["AU-502"], isOneTimeSupplier: false, isBlocked: false, status: "active", portalStatus: "registered", riskScore: 81, riskLevel: "low", bankStatus: "verified", spendYTD: 234000, availableCredit: 1800, paymentTerms: "Net 45", lastActivity: "Today", lastActivityType: "login", contactName: "Oliver Scott", contactEmail: "o.scott@betadist.com.au", taxId: "AU-223344557", taxType: "GST" },
  { id: "17", erpId: "V-1017", name: "Gamma Services Ltd.", country: "FR", sourceSystem: "Oracle", companyCodes: ["FR-500"], isOneTimeSupplier: false, isBlocked: false, status: "active", portalStatus: "registered", riskScore: 75, riskLevel: "low", bankStatus: "verified", spendYTD: 189000, availableCredit: 0, paymentTerms: "Net 30", lastActivity: "Yesterday", lastActivityType: "invoice", contactName: "Pierre Dubois", contactEmail: "p.dubois@gammaservices.fr", taxId: "FR-112233446", taxType: "VAT" },
  { id: "18", erpId: "V-1018", name: "Delta Contractors", country: "CA", sourceSystem: "SAP", companyCodes: ["CA-300", "MX-400"], isOneTimeSupplier: false, isBlocked: false, status: "active", portalStatus: "invited", riskScore: 48, riskLevel: "medium", bankStatus: "changed", spendYTD: 456000, availableCredit: 2500, paymentTerms: "Net 60", lastActivity: "5 days ago", lastActivityType: "invoice", contactName: "Sophie Martin", contactEmail: "s.martin@deltacontractors.ca", taxId: "CA-778899002", taxType: "GST" },
  { id: "19", erpId: "V-1019", name: "Legacy Imports Co.", country: "US", sourceSystem: "SAP", companyCodes: ["US-100"], isOneTimeSupplier: false, isBlocked: false, status: "inactive", portalStatus: "not_invited", riskScore: 42, riskLevel: "medium", bankStatus: "verified", spendYTD: 123400, availableCredit: 0, paymentTerms: "Net 30", lastActivity: "2 weeks ago", lastActivityType: "invoice", contactName: null, contactEmail: null, taxId: "US-44-5566779", taxType: "TIN" },
  { id: "20", erpId: "V-1020", name: "Unknown Vendor LLC", country: "GB", sourceSystem: "Oracle", companyCodes: ["UK-400"], isOneTimeSupplier: false, isBlocked: false, status: "inactive", portalStatus: "not_invited", riskScore: 38, riskLevel: "high", bankStatus: "unverified", spendYTD: 67800, availableCredit: 0, paymentTerms: "Net 45", lastActivity: "1 month ago", lastActivityType: "invoice", contactName: null, contactEmail: null, taxId: null, taxType: null },
];

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

const getPortalStatusBadge = (status: PortalStatus) => {
  switch (status) {
    case "registered":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0">Registered</Badge>;
    case "invited":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-0">Invited</Badge>;
    case "declined":
      return <Badge className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-0">Declined</Badge>;
    case "not_invited":
    default:
      return <Badge variant="secondary">Not Invited</Badge>;
  }
};

const getRiskDot = (level: RiskLevel) => {
  switch (level) {
    case "critical":
      return <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" />;
    case "high":
      return <span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block" />;
    case "medium":
      return <span className="w-2.5 h-2.5 rounded-full bg-yellow-500 inline-block" />;
    case "low":
    default:
      return <span className="w-2.5 h-2.5 rounded-full bg-green-500 inline-block" />;
  }
};

const getBankIcon = (status: BankStatus) => {
  switch (status) {
    case "verified":
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <Shield className="h-4 w-4 text-green-600" />
          </TooltipTrigger>
          <TooltipContent>Bank Account Verified</TooltipContent>
        </Tooltip>
      );
    case "changed":
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <ShieldAlert className="h-4 w-4 text-amber-500" />
          </TooltipTrigger>
          <TooltipContent>Bank Details Changed Recently</TooltipContent>
        </Tooltip>
      );
    case "unverified":
    default:
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <ShieldAlert className="h-4 w-4 text-red-500" />
          </TooltipTrigger>
          <TooltipContent>Bank Account Not Verified</TooltipContent>
        </Tooltip>
      );
  }
};

const getSourceBadge = (source: string) => {
  const colors: Record<string, string> = {
    SAP: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    NetSuite: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
    Oracle: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    Dynamics: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400",
  };
  return (
    <Badge className={`${colors[source] || "bg-gray-100 text-gray-800"} border-0 text-[10px] px-1.5 py-0`}>
      {source}
    </Badge>
  );
};

const countryFlags: Record<string, string> = {
  US: "\u{1F1FA}\u{1F1F8}",
  CA: "\u{1F1E8}\u{1F1E6}",
  GB: "\u{1F1EC}\u{1F1E7}",
  DE: "\u{1F1E9}\u{1F1EA}",
  FR: "\u{1F1EB}\u{1F1F7}",
  JP: "\u{1F1EF}\u{1F1F5}",
  SG: "\u{1F1F8}\u{1F1EC}",
  AU: "\u{1F1E6}\u{1F1FA}",
  MX: "\u{1F1F2}\u{1F1FD}",
  IN: "\u{1F1EE}\u{1F1F3}",
};

const getCountryFlag = (country: string): string => {
  return countryFlags[country] || "";
};

interface SyncLogEntry {
  id: string;
  timestamp: string;
  status: "success" | "error" | "warning";
  message: string;
  recordsAffected?: number;
}

const mockSyncLogs: SyncLogEntry[] = [
  { id: "1", timestamp: "Today, 09:41 AM", status: "success", message: "Delta sync completed", recordsAffected: 12 },
  { id: "2", timestamp: "Today, 06:00 AM", status: "success", message: "Scheduled sync completed", recordsAffected: 3 },
  { id: "3", timestamp: "Yesterday, 06:00 PM", status: "warning", message: "Sync completed with warnings", recordsAffected: 8 },
  { id: "4", timestamp: "Yesterday, 06:00 AM", status: "success", message: "Scheduled sync completed", recordsAffected: 15 },
  { id: "5", timestamp: "Jan 10, 06:00 AM", status: "error", message: "Connection timeout - retried successfully", recordsAffected: 0 },
];

const defaultFilters: FilterState = {
  portalStatus: [],
  riskLevel: [],
  vendorStatus: [],
  hasCredits: false,
  paymentTerms: [],
  erpSystems: [],
  companyCodes: [],
  hasMissingTaxId: false,
  hasMissingEmail: false,
};

const PORTAL_ADOPTION_TARGET = 50;
const ONBOARDING_CRITICAL_THRESHOLD = 14;

export default function Suppliers() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime] = useState("Today, 09:41 AM");
  const [syncStatus] = useState<"ok" | "error">("ok");
  
  const [entityScope, setEntityScope] = useState<EntityScope>({ type: "global", companyCodes: [] });
  const [selectedView, setSelectedView] = useState<string>("all");
  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const [timeframe, setTimeframe] = useState<Timeframe>("ytd");
  const [sortField, setSortField] = useState<SortField>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  const getAdoptionColor = (adoption: number, target: number) => {
    if (adoption >= target) return "text-green-600 dark:text-green-400";
    if (adoption >= target - 20) return "text-amber-600 dark:text-amber-400";
    return "text-red-600 dark:text-red-400";
  };

  const getProgressColor = (adoption: number, target: number) => {
    if (adoption >= target) return "[&>div]:bg-green-500";
    if (adoption >= target - 20) return "[&>div]:bg-amber-500";
    return "[&>div]:bg-red-500";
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

  const scopedVendors = useMemo(() => {
    if (entityScope.type === "global") return mockVendors;
    return mockVendors.filter(v => 
      v.companyCodes.some(code => entityScope.companyCodes.includes(code))
    );
  }, [entityScope]);

  const metrics = useMemo(() => {
    const totalVendors = scopedVendors.length;
    const registeredCount = scopedVendors.filter(v => v.portalStatus === "registered").length;
    const portalAdoption = totalVendors > 0 ? Math.round((registeredCount / totalVendors) * 100) : 0;
    const unusedCredits = scopedVendors.reduce((sum, v) => sum + v.availableCredit, 0);
    const criticalRisk = scopedVendors.filter(v => v.riskLevel === "critical" || v.riskLevel === "high").length;
    const pendingOnboarding = scopedVendors.filter(v => v.portalStatus === "invited").length;
    
    return { totalVendors, portalAdoption, unusedCredits, criticalRisk, pendingOnboarding };
  }, [scopedVendors]);

  const filteredVendors = useMemo(() => {
    return scopedVendors.filter(vendor => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        if (
          !vendor.name.toLowerCase().includes(query) &&
          !vendor.erpId.toLowerCase().includes(query) &&
          !(vendor.contactEmail?.toLowerCase().includes(query) ?? false) &&
          !(vendor.taxId?.toLowerCase().includes(query) ?? false)
        ) {
          return false;
        }
      }
      
      if (filters.portalStatus.length > 0 && !filters.portalStatus.includes(vendor.portalStatus)) {
        return false;
      }
      
      if (filters.riskLevel.length > 0 && !filters.riskLevel.includes(vendor.riskLevel)) {
        return false;
      }
      
      if (filters.vendorStatus.length > 0 && !filters.vendorStatus.includes(vendor.status)) {
        return false;
      }
      
      if (filters.erpSystems.length > 0 && !filters.erpSystems.includes(vendor.sourceSystem)) {
        return false;
      }
      
      if (filters.companyCodes.length > 0 && !vendor.companyCodes.some(c => filters.companyCodes.includes(c))) {
        return false;
      }
      
      if (filters.hasCredits && vendor.availableCredit <= 0) {
        return false;
      }
      
      if (filters.paymentTerms.length > 0 && !filters.paymentTerms.includes(vendor.paymentTerms)) {
        return false;
      }
      
      if (filters.hasMissingTaxId && vendor.taxId !== null) {
        return false;
      }
      
      if (filters.hasMissingEmail && vendor.contactEmail && vendor.contactEmail.trim().length > 0) {
        return false;
      }
      
      return true;
    });
  }, [searchQuery, filters, scopedVendors]);

  const sortedVendors = useMemo(() => {
    if (!sortField) return filteredVendors;
    
    const riskOrder: Record<RiskLevel, number> = { critical: 0, high: 1, medium: 2, low: 3 };
    
    return [...filteredVendors].sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "spend":
          comparison = a.spendYTD - b.spendYTD;
          break;
        case "risk":
          comparison = riskOrder[a.riskLevel] - riskOrder[b.riskLevel];
          break;
        case "lastActivity":
          comparison = a.lastActivity.localeCompare(b.lastActivity);
          break;
      }
      return sortDirection === "asc" ? comparison : -comparison;
    });
  }, [filteredVendors, sortField, sortDirection]);

  const paginatedVendors = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return sortedVendors.slice(start, start + rowsPerPage);
  }, [sortedVendors, currentPage, rowsPerPage]);

  const totalPages = Math.ceil(sortedVendors.length / rowsPerPage);
  const startRow = (currentPage - 1) * rowsPerPage + 1;
  const endRow = Math.min(currentPage * rowsPerPage, sortedVendors.length);

  const toggleRowSelection = (id: string) => {
    const newSelected = new Set(selectedRows);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedRows(newSelected);
  };

  const toggleAllRows = () => {
    if (selectedRows.size === filteredVendors.length) {
      setSelectedRows(new Set());
    } else {
      setSelectedRows(new Set(filteredVendors.map(v => v.id)));
    }
  };

  const hasOneTimeVendorSelected = useMemo(() => {
    return Array.from(selectedRows).some(id => {
      const vendor = mockVendors.find(v => v.id === id);
      return vendor?.isOneTimeSupplier;
    });
  }, [selectedRows]);

  const clearFilters = () => {
    setFilters(defaultFilters);
    setSelectedView("all");
  };

  const applyView = (viewId: string) => {
    setSelectedView(viewId);
    const view = savedViews.find(v => v.id === viewId);
    if (view?.filters) {
      setFilters({ ...defaultFilters, ...view.filters });
    } else {
      setFilters(defaultFilters);
    }
  };

  const getViewIcon = (icon?: string) => {
    switch (icon) {
      case "star": return <Star className="h-4 w-4" />;
      case "alert": return <AlertTriangle className="h-4 w-4" />;
      case "clock": return <Clock className="h-4 w-4" />;
      case "ban": return <Ban className="h-4 w-4" />;
      case "mail": return <Mail className="h-4 w-4" />;
      default: return <Eye className="h-4 w-4" />;
    }
  };

  const toggleEntityCode = (code: string) => {
    setEntityScope(prev => {
      const newCodes = prev.companyCodes.includes(code)
        ? prev.companyCodes.filter(c => c !== code)
        : [...prev.companyCodes, code];
      return {
        type: newCodes.length === 0 ? "global" : "specific",
        companyCodes: newCodes
      };
    });
  };

  const clearEntityScope = () => {
    setEntityScope({ type: "global", companyCodes: [] });
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.erpSystems.length > 0) count++;
    if (filters.vendorStatus.length > 0) count++;
    if (filters.portalStatus.length > 0) count++;
    if (filters.riskLevel.length > 0) count++;
    if (filters.hasCredits) count++;
    if (filters.paymentTerms.length > 0) count++;
    if (filters.hasMissingTaxId) count++;
    if (filters.hasMissingEmail) count++;
    return count;
  }, [filters]);

  const filterByPendingOnboarding = () => {
    setFilters(prev => ({
      ...prev,
      portalStatus: ["invited"],
    }));
  };

  const handleSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
    }, 2000);
  };

  const getSyncStatusIcon = (status: SyncLogEntry["status"]) => {
    switch (status) {
      case "success":
        return <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />;
      case "warning":
        return <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />;
      case "error":
        return <XCircle className="h-3.5 w-3.5 text-red-500" />;
    }
  };

  return (
    <div className="flex flex-col min-h-0" data-testid="page-suppliers">
      {/* Block A: Fixed header, KPIs, and toolbar */}
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Suppliers</h1>
          <p className="text-muted-foreground mt-1">Master Data & Portal Management</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <button 
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground cursor-pointer"
                  data-testid="button-sync-status"
                >
                  <span className={`w-2 h-2 rounded-full ${syncStatus === "ok" ? "bg-green-500" : "bg-red-500"}`} />
                  <span>Last synced: {lastSyncTime}</span>
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-80 p-0" align="end">
                <div className="p-3 border-b">
                  <h4 className="font-medium text-sm">Sync History</h4>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {mockSyncLogs.map((log) => (
                    <div key={log.id} className="flex items-start gap-2 p-3 border-b last:border-b-0 hover:bg-muted/50">
                      {getSyncStatusIcon(log.status)}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{log.message}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                          <span>{log.timestamp}</span>
                          {log.recordsAffected !== undefined && log.recordsAffected > 0 && (
                            <span>• {log.recordsAffected} records</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href="/settings/erp-integration">
                  <Button variant="ghost" size="icon" className="h-7 w-7" data-testid="link-erp-settings">
                    <Settings className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent>Configure Sync Schedule</TooltipContent>
            </Tooltip>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleSync}
            disabled={isSyncing}
            data-testid="button-sync"
          >
            {isSyncing ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            {isSyncing ? "Syncing..." : "Sync Now"}
          </Button>
          <Button variant="outline" size="sm" data-testid="button-export">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button size="sm" className="bg-[#ff0d5e] hover:bg-[#e00b54] text-white" data-testid="button-request-supplier">
                <Plus className="h-4 w-4 mr-2" />
                Request New Supplier
              </Button>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs">
              Master data is managed in ERP. Use this to initiate a new Supplier request workflow.
            </TooltipContent>
          </Tooltip>
        </div>
      </div>

      {/* Enhanced KPI Metrics Grid - Alevate Brand Colors */}
      <div className="grid grid-cols-5 gap-4 mt-6">
        {/* Total Suppliers - Primary Magenta Gradient */}
        <Card className="hover-elevate min-h-[140px] relative overflow-hidden border-0 bg-gradient-to-br from-[#ff0d5e] to-[#c9177e] shadow-lg shadow-pink-500/20" data-testid="kpi-total-vendors">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
          <div className="absolute right-12 top-12 h-16 w-16 rounded-full bg-white/5" />
          <CardContent className="p-5 h-full flex flex-col justify-between relative z-10">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-pink-100/90">Total Suppliers</p>
                <p className="text-4xl font-bold text-white mt-1 tracking-tight">{metrics.totalVendors.toLocaleString()}</p>
              </div>
              <div className="h-11 w-11 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm ring-1 ring-white/20">
                <Users className="h-5 w-5 text-white" />
              </div>
            </div>
            <div className="flex items-center gap-2 mt-3">
              <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-white/20 text-xs font-semibold text-white backdrop-blur-sm">
                <ArrowUp className="h-3 w-3" />
                <span>+2</span>
              </div>
              <span className="text-xs text-pink-100/80">new this week</span>
            </div>
          </CardContent>
        </Card>

        {/* Portal Adoption - with Circular Progress Ring (Purple accent) */}
        <Card className="hover-elevate min-h-[140px] relative overflow-hidden border border-gray-200/60 dark:border-gray-700/60" data-testid="kpi-portal-adoption">
          <CardContent className="p-5 h-full flex flex-col relative z-10">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Portal Adoption</p>
            <div className="flex-1 flex items-center gap-4 mt-2">
              {/* Circular Progress Ring - Purple theme */}
              <div className="relative h-[72px] w-[72px]">
                <svg className="h-[72px] w-[72px] -rotate-90" viewBox="0 0 72 72">
                  <circle
                    cx="36"
                    cy="36"
                    r="30"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="7"
                    className="text-gray-100 dark:text-gray-800"
                  />
                  <circle
                    cx="36"
                    cy="36"
                    r="30"
                    fill="none"
                    stroke="url(#portalGradient)"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={`${(metrics.portalAdoption / 100) * 188.5} 188.5`}
                  />
                  <defs>
                    <linearGradient id="portalGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#7B1FA2" />
                      <stop offset="100%" stopColor="#ff0d5e" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg font-bold text-gray-900 dark:text-white">{metrics.portalAdoption}%</span>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-full bg-gradient-to-r from-[#7B1FA2] to-[#ff0d5e]" />
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-300">Registered</span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Target: {PORTAL_ADOPTION_TARGET}%</p>
                <p className="text-xs text-[#7B1FA2] dark:text-purple-400 font-medium">{Math.round(metrics.totalVendors * metrics.portalAdoption / 100)} active</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Unused Credits - Gold/Yellow Gradient */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Card className="hover-elevate cursor-help min-h-[140px] relative overflow-hidden border-0 bg-gradient-to-br from-[#C9A227] to-[#8B7355] shadow-lg shadow-yellow-600/20" data-testid="kpi-unused-credits">
              <div className="absolute -right-6 -bottom-6 h-28 w-28 rounded-full bg-white/10" />
              <div className="absolute right-10 bottom-10 h-12 w-12 rounded-full bg-white/5" />
              <CardContent className="p-5 h-full flex flex-col justify-between relative z-10">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-yellow-100/90">Unused Credits</p>
                    <p className="text-3xl font-bold text-white mt-1 tracking-tight">
                      {formatCurrency(metrics.unusedCredits)}
                    </p>
                  </div>
                  <div className="h-11 w-11 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm ring-1 ring-white/20">
                    <Wallet className="h-5 w-5 text-white" />
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-3">
                  <div className="flex -space-x-1">
                    <div className="h-5 w-5 rounded-full bg-white/30 ring-2 ring-[#C9A227] flex items-center justify-center text-[9px] font-bold text-white">A</div>
                    <div className="h-5 w-5 rounded-full bg-white/30 ring-2 ring-[#C9A227] flex items-center justify-center text-[9px] font-bold text-white">T</div>
                    <div className="h-5 w-5 rounded-full bg-white/30 ring-2 ring-[#C9A227] flex items-center justify-center text-[9px] font-bold text-white">G</div>
                  </div>
                  <span className="text-xs text-yellow-100/80">from 3 vendors</span>
                </div>
              </CardContent>
            </Card>
          </TooltipTrigger>
          <TooltipContent>Free cash available to offset payments</TooltipContent>
        </Tooltip>

        {/* Critical Risk - Red Alert with pulse */}
        <Card className={`hover-elevate min-h-[140px] relative overflow-hidden ${metrics.criticalRisk > 0 ? 'border-[#E53935]/30 dark:border-red-800/40 bg-gradient-to-br from-red-50 to-pink-50 dark:from-red-950/30 dark:to-pink-950/20' : 'border border-gray-200/60 dark:border-gray-700/60'}`} data-testid="kpi-critical-risk">
          <CardContent className="p-5 h-full flex flex-col justify-between relative z-10">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Critical Risk</p>
                <p className={`text-4xl font-bold mt-1 tracking-tight ${metrics.criticalRisk > 0 ? 'text-[#E53935]' : 'text-gray-400 dark:text-gray-500'}`}>{metrics.criticalRisk}</p>
              </div>
              <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${metrics.criticalRisk > 0 ? 'bg-[#E53935]/10 ring-1 ring-[#E53935]/20' : 'bg-gray-100 dark:bg-gray-800'}`}>
                <AlertTriangle className={`h-5 w-5 ${metrics.criticalRisk > 0 ? 'text-[#E53935]' : 'text-gray-400'}`} />
              </div>
            </div>
            {metrics.criticalRisk > 0 && (
              <div className="flex items-center gap-2 mt-3">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E53935] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#E53935]"></span>
                </span>
                <span className="text-xs font-semibold text-[#E53935]">Action required</span>
              </div>
            )}
            {metrics.criticalRisk === 0 && (
              <div className="flex items-center gap-1.5 mt-3">
                <CheckCircle2 className="h-4 w-4 text-[#4CAF50]" />
                <span className="text-xs font-medium text-[#4CAF50]">All clear</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pending Onboarding - Purple Interactive Card */}
        <Card 
          className="hover-elevate cursor-pointer min-h-[140px] relative overflow-hidden group border border-[#7B1FA2]/20 dark:border-purple-800/30 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/20" 
          onClick={filterByPendingOnboarding}
          data-testid="kpi-pending-onboarding"
        >
          <div className="absolute -right-4 -bottom-4 h-24 w-24 rounded-full bg-[#7B1FA2]/5" />
          <CardContent className="p-5 h-full flex flex-col justify-between relative z-10">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Pending Onboarding</p>
                <p className="text-4xl font-bold text-[#7B1FA2] dark:text-purple-400 mt-1 tracking-tight">{metrics.pendingOnboarding}</p>
              </div>
              <div className="h-11 w-11 rounded-xl bg-[#7B1FA2]/10 flex items-center justify-center group-hover:scale-110 transition-transform ring-1 ring-[#7B1FA2]/20">
                <Clock className="h-5 w-5 text-[#7B1FA2] dark:text-purple-400" />
              </div>
            </div>
            <div className="flex items-center justify-between mt-3">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-0.5">
                  <div className="h-1.5 w-4 rounded-full bg-[#7B1FA2]" />
                  <div className="h-1.5 w-4 rounded-full bg-[#7B1FA2]/60" />
                  <div className="h-1.5 w-4 rounded-full bg-[#7B1FA2]/30" />
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400">Avg: 4 days</span>
              </div>
              <span className="text-xs text-[#7B1FA2] dark:text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity font-semibold">View all →</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="bg-background px-4 py-3 mt-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="gap-2 h-9" data-testid="button-scope-selector">
                    <Globe className="h-4 w-4" />
                    {entityScope.type === "global" ? (
                      "Global (All Scopes)"
                    ) : entityScope.companyCodes.length === 1 ? (
                      entityScope.companyCodes[0]
                    ) : (
                      `${entityScope.companyCodes.length} Entities`
                    )}
                    <ChevronDown className="h-3 w-3" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-0 z-50" align="start">
                  <div className="p-3 border-b flex items-center justify-between">
                    <h4 className="font-medium text-sm">Filter by Entity</h4>
                    {entityScope.companyCodes.length > 0 && (
                      <Button variant="ghost" size="sm" onClick={clearEntityScope} className="h-7 text-xs">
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
                            >
                              <Checkbox
                                checked={entityScope.companyCodes.includes(entity.code)}
                                onCheckedChange={() => toggleEntityCode(entity.code)}
                                data-testid={`scope-entity-${entity.code}`}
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
              
              <Separator orientation="vertical" className="h-6 bg-border" />
              
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search name, ID, tax number..."
                  className="pl-9 h-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  data-testid="input-search-suppliers"
                />
              </div>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2" data-testid="button-saved-views">
                    <Bookmark className="h-4 w-4" />
                    {savedViews.find(v => v.id === selectedView)?.name || "All Suppliers"}
                    <ChevronDown className="h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-48">
                  {savedViews.map((view) => (
                    <DropdownMenuItem 
                      key={view.id} 
                      onClick={() => applyView(view.id)}
                      className={selectedView === view.id ? "bg-muted" : ""}
                      data-testid={`view-${view.id}`}
                    >
                      {getViewIcon(view.icon)}
                      <span className="ml-2">{view.name}</span>
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem data-testid="button-save-view">
                    <Save className="h-4 w-4" />
                    <span className="ml-2">Save Current View</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              
              <Select value={timeframe} onValueChange={(v) => setTimeframe(v as Timeframe)}>
                <SelectTrigger className="w-[140px] h-9" data-testid="select-timeframe">
                  <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {timeframeOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2" data-testid="button-filters">
                    <Filter className="h-4 w-4" />
                    Filters
                    {activeFilterCount > 0 && (
                      <Badge className="ml-1 h-5 w-5 p-0 flex items-center justify-center text-[10px]">
                        {activeFilterCount}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent className="w-[320px]">
                  <SheetHeader>
                    <div className="flex items-center justify-between">
                      <SheetTitle>Advanced Filters</SheetTitle>
                      {activeFilterCount > 0 && (
                        <Button variant="ghost" size="sm" onClick={clearFilters} data-testid="button-clear-filters">
                          Clear All
                        </Button>
                      )}
                    </div>
                  </SheetHeader>
                  
                  <ScrollArea className="h-[calc(100vh-120px)]">
                  <div className="mt-6 space-y-6 pr-4">
                    <div>
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Scope</h4>
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm font-medium mb-2">ERP System</p>
                          <div className="space-y-2">
                            {(["SAP", "Oracle", "NetSuite", "Dynamics"] as ERPSystem[]).map((erp) => (
                              <label key={erp} className="flex items-center gap-2 cursor-pointer">
                                <Checkbox
                                  checked={filters.erpSystems.includes(erp)}
                                  onCheckedChange={(checked) => {
                                    setFilters(prev => ({
                                      ...prev,
                                      erpSystems: checked
                                        ? [...prev.erpSystems, erp]
                                        : prev.erpSystems.filter(e => e !== erp),
                                    }));
                                  }}
                                  data-testid={`filter-erp-${erp}`}
                                />
                                {getSourceBadge(erp)}
                              </label>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Operational</h4>
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm font-medium mb-2">Status</p>
                          <div className="space-y-2">
                            {(["active", "blocked", "inactive"] as VendorStatus[]).map((status) => (
                              <label key={status} className="flex items-center gap-2 cursor-pointer">
                                <Checkbox
                                  checked={filters.vendorStatus.includes(status)}
                                  onCheckedChange={(checked) => {
                                    setFilters(prev => ({
                                      ...prev,
                                      vendorStatus: checked
                                        ? [...prev.vendorStatus, status]
                                        : prev.vendorStatus.filter(s => s !== status),
                                    }));
                                  }}
                                  data-testid={`filter-status-${status}`}
                                />
                                <span className="text-sm capitalize">{status}</span>
                              </label>
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="text-sm font-medium mb-2">Portal Status</p>
                          <div className="space-y-2">
                            {(["registered", "invited", "not_invited", "declined"] as PortalStatus[]).map((status) => (
                              <label key={status} className="flex items-center gap-2 cursor-pointer">
                                <Checkbox
                                  checked={filters.portalStatus.includes(status)}
                                  onCheckedChange={(checked) => {
                                    setFilters(prev => ({
                                      ...prev,
                                      portalStatus: checked
                                        ? [...prev.portalStatus, status]
                                        : prev.portalStatus.filter(s => s !== status),
                                    }));
                                  }}
                                  data-testid={`filter-portal-${status}`}
                                />
                                <span className="text-sm capitalize">{status.replace("_", " ")}</span>
                              </label>
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="text-sm font-medium mb-2">Risk Level</p>
                          <div className="space-y-2">
                            {(["critical", "high", "medium", "low"] as RiskLevel[]).map((level) => (
                              <label key={level} className="flex items-center gap-2 cursor-pointer">
                                <Checkbox
                                  checked={filters.riskLevel.includes(level)}
                                  onCheckedChange={(checked) => {
                                    setFilters(prev => ({
                                      ...prev,
                                      riskLevel: checked
                                        ? [...prev.riskLevel, level]
                                        : prev.riskLevel.filter(l => l !== level),
                                    }));
                                  }}
                                  data-testid={`filter-risk-${level}`}
                                />
                                <span className="flex items-center gap-2 text-sm capitalize">
                                  {getRiskDot(level)}
                                  {level}
                                </span>
                              </label>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Financial</h4>
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm font-medium mb-2">Cash Flow</p>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <Checkbox
                              checked={filters.hasCredits}
                              onCheckedChange={(checked) => {
                                setFilters(prev => ({ ...prev, hasCredits: !!checked }));
                              }}
                              data-testid="filter-has-credits"
                            />
                            <span className="text-sm">Has Available Credits</span>
                          </label>
                        </div>

                        <div>
                          <p className="text-sm font-medium mb-2">Payment Terms</p>
                          <div className="space-y-2">
                            {["Net 30", "Net 45", "Net 60", "Immediate", "2/10 Net 60"].map((term) => (
                              <label key={term} className="flex items-center gap-2 cursor-pointer">
                                <Checkbox
                                  checked={filters.paymentTerms.includes(term)}
                                  onCheckedChange={(checked) => {
                                    setFilters(prev => ({
                                      ...prev,
                                      paymentTerms: checked
                                        ? [...prev.paymentTerms, term]
                                        : prev.paymentTerms.filter(t => t !== term),
                                    }));
                                  }}
                                  data-testid={`filter-terms-${term.replace(/\s/g, "-")}`}
                                />
                                <span className="text-sm">{term}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Data Issues</h4>
                      <div className="space-y-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <Checkbox
                            checked={filters.hasMissingTaxId}
                            onCheckedChange={(checked) => {
                              setFilters(prev => ({ ...prev, hasMissingTaxId: !!checked }));
                            }}
                            data-testid="filter-missing-tax-id"
                          />
                          <span className="text-sm">Missing Tax ID</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <Checkbox
                            checked={filters.hasMissingEmail}
                            onCheckedChange={(checked) => {
                              setFilters(prev => ({ ...prev, hasMissingEmail: !!checked }));
                            }}
                            data-testid="filter-missing-email"
                          />
                          <span className="text-sm">Missing Email</span>
                        </label>
                      </div>
                    </div>
                  </div>
                  </ScrollArea>
                </SheetContent>
              </Sheet>

              {activeFilterCount > 0 && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="text-muted-foreground">
                  <X className="h-4 w-4 mr-1" />
                  Clear filters
                </Button>
              )}
            </div>
          </div>

          {selectedRows.size > 0 && (
            <div className="flex items-center gap-3 mt-3 pt-3 border-t">
              <span className="text-sm font-medium">{selectedRows.size} selected</span>
              <Separator orientation="vertical" className="h-5" />
              
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    disabled={hasOneTimeVendorSelected}
                    className="bg-[#ff0d5e] hover:bg-[#e00b54] text-white"
                    data-testid="button-bulk-invite"
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    Send Portal Invitation
                  </Button>
                </TooltipTrigger>
                {hasOneTimeVendorSelected && (
                  <TooltipContent>Cannot invite one-time vendors to portal</TooltipContent>
                )}
              </Tooltip>
              
              <Button variant="outline" size="sm" data-testid="button-bulk-deactivate">
                <Ban className="h-4 w-4 mr-2" />
                Deactivate Access
              </Button>
              
              <Button variant="outline" size="sm" data-testid="button-bulk-export">
                <Download className="h-4 w-4 mr-2" />
                Export Selected
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedRows(new Set())}
                className="ml-auto"
                data-testid="button-clear-selection"
              >
                Clear selection
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Block B: Data table */}
      <div className="border rounded-md mt-6 overflow-hidden">
        <Table className="w-full min-w-full">
          <TableHeader>
            <TableRow className="bg-gray-50/50 dark:bg-gray-900/50">
              <TableHead className="w-[40px]">
                <Checkbox
                  checked={selectedRows.size === paginatedVendors.length && paginatedVendors.length > 0}
                  onCheckedChange={toggleAllRows}
                  data-testid="checkbox-select-all"
                />
              </TableHead>
              <TableHead className="w-[20%] min-w-[200px] text-xs font-semibold text-gray-500 dark:text-gray-400 tracking-wider pl-2">
                <button 
                  className="flex items-center gap-1.5 hover:text-foreground" 
                  onClick={() => handleSort("name")}
                  data-testid="sort-name"
                >
                  Supplier Identity
                  <SortIcon field="name" />
                </button>
              </TableHead>
              <TableHead className="w-[70px] text-xs font-semibold text-gray-500 dark:text-gray-400 tracking-wider">Country</TableHead>
              <TableHead className="w-[70px] text-xs font-semibold text-gray-500 dark:text-gray-400 tracking-wider text-center">ERP</TableHead>
              <TableHead className="w-[14%] min-w-[140px] text-xs font-semibold text-gray-500 dark:text-gray-400 tracking-wider">Entity</TableHead>
              <TableHead className="w-[16%] min-w-[160px] text-xs font-semibold text-gray-500 dark:text-gray-400 tracking-wider">Primary Contact</TableHead>
              <TableHead className="w-[11%] min-w-[110px] text-xs font-semibold text-gray-500 dark:text-gray-400 tracking-wider">Tax / VAT ID</TableHead>
              <TableHead className="w-[100px] text-xs font-semibold text-gray-500 dark:text-gray-400 tracking-wider">Portal Status</TableHead>
              <TableHead className="w-[120px] text-xs font-semibold text-gray-500 dark:text-gray-400 tracking-wider text-right">
                <button 
                  className="flex items-center gap-1.5 hover:text-foreground justify-end" 
                  onClick={() => handleSort("spend")}
                  data-testid="sort-spend"
                >
                  Spend (YTD)
                  <SortIcon field="spend" />
                </button>
              </TableHead>
              <TableHead className="w-[80px] text-xs font-semibold text-gray-500 dark:text-gray-400 tracking-wider text-right">
                <button 
                  className="flex items-center gap-1.5 hover:text-foreground justify-end" 
                  onClick={() => handleSort("risk")}
                  data-testid="sort-risk"
                >
                  Risk
                  <SortIcon field="risk" />
                </button>
              </TableHead>
              <TableHead className="w-[50px] text-xs font-semibold text-gray-500 dark:text-gray-400 tracking-wider text-right pr-4">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedVendors.map((vendor) => (
              <TableRow
                key={vendor.id}
                className="hover-elevate"
                data-testid={`row-vendor-${vendor.id}`}
              >
                <TableCell className="align-middle">
                  <Checkbox
                    checked={selectedRows.has(vendor.id)}
                    onCheckedChange={() => toggleRowSelection(vendor.id)}
                    data-testid={`checkbox-vendor-${vendor.id}`}
                  />
                </TableCell>
                
                <TableCell className="w-[20%] min-w-[200px] pl-2 align-middle">
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8 flex-shrink-0">
                      <AvatarFallback className="text-xs bg-slate-100 dark:bg-slate-800">
                        {vendor.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1 overflow-hidden">
                      <div className="flex items-center gap-1.5">
                        {vendor.isBlocked ? (
                          <span className="text-sm font-medium text-muted-foreground line-through flex items-center gap-1 truncate">
                            <Lock className="h-3 w-3 flex-shrink-0" />
                            <span className="truncate">{vendor.name}</span>
                          </span>
                        ) : (
                          <span className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{vendor.name}</span>
                        )}
                        {vendor.isOneTimeSupplier && (
                          <Badge variant="outline" className="text-[10px] px-1 py-0 h-4 flex-shrink-0">1x</Badge>
                        )}
                      </div>
                      <span className="text-xs text-gray-500 dark:text-gray-400 font-mono truncate block">{vendor.erpId}</span>
                    </div>
                  </div>
                </TableCell>
                
                <TableCell className="w-[70px] align-middle">
                  <div className="flex items-center gap-2">
                    <img
                      src={`https://flagcdn.com/w40/${vendor.country.toLowerCase()}.png`}
                      srcSet={`https://flagcdn.com/w80/${vendor.country.toLowerCase()}.png 2x`}
                      width="20"
                      alt={vendor.country}
                      className="h-auto w-5 rounded-sm object-cover shadow-sm"
                    />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{vendor.country}</span>
                  </div>
                </TableCell>
                
                <TableCell className="w-[70px] text-center align-middle">
                  {getSourceBadge(vendor.sourceSystem)}
                </TableCell>
                
                <TableCell className="w-[14%] min-w-[140px] align-middle">
                  <div className="space-y-0.5">
                    {vendor.companyCodes.slice(0, 2).map((code) => {
                      const info = getEntityInfo(code);
                      return (
                        <div key={code} className="text-xs truncate">
                          {code ? (
                            <>
                              <span className="font-medium text-gray-900 dark:text-gray-100">{code}</span>
                              {info?.name && (
                                <>
                                  <span className="text-gray-400 dark:text-gray-500"> - </span>
                                  <span className="text-gray-500 dark:text-gray-400">{info.name}</span>
                                </>
                              )}
                            </>
                          ) : info?.name ? (
                            <span className="text-gray-500 dark:text-gray-400">{info.name}</span>
                          ) : null}
                        </div>
                      );
                    })}
                    {vendor.companyCodes.length > 2 && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="text-[10px] text-muted-foreground cursor-help hover:text-foreground">
                            +{vendor.companyCodes.length - 2} more
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>
                          <div className="space-y-1">
                            {vendor.companyCodes.slice(2).map((code) => {
                              const info = getEntityInfo(code);
                              return (
                                <div key={code} className="text-xs">
                                  <span className="font-medium">{code}</span>
                                  {info?.name && (
                                    <span className="text-muted-foreground"> - {info.name}</span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </div>
                </TableCell>
                
                <TableCell className="w-[16%] min-w-[160px] align-middle">
                  <div className="space-y-0.5">
                    {vendor.contactName ? (
                      <>
                        <div className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{vendor.contactName}</div>
                        {vendor.contactEmail && (
                          <a 
                            href={`mailto:${vendor.contactEmail}`}
                            className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1 hover:text-blue-600 dark:hover:text-blue-400 hover:underline transition-colors truncate"
                            data-testid={`link-email-${vendor.id}`}
                          >
                            <Mail className="h-3 w-3 flex-shrink-0" />
                            <span className="truncate">{vendor.contactEmail}</span>
                          </a>
                        )}
                      </>
                    ) : (
                      <span className="text-xs text-gray-400 dark:text-gray-500 italic">No contact</span>
                    )}
                  </div>
                </TableCell>
                
                <TableCell className="w-[11%] min-w-[110px] align-middle">
                  {vendor.taxId ? (
                    <div className="space-y-0.5">
                      <span className="text-[10px] text-gray-500 dark:text-gray-400 uppercase">{vendor.taxType || "ID"}</span>
                      <div className="font-mono text-xs text-gray-700 dark:text-gray-300 truncate">{vendor.taxId}</div>
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400 dark:text-gray-500 italic">Missing</span>
                  )}
                </TableCell>
                
                <TableCell className="w-[100px] align-middle">
                  {getPortalStatusBadge(vendor.portalStatus)}
                </TableCell>
                
                <TableCell className="w-[120px] align-middle text-right">
                  <div className="space-y-0.5">
                    <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{formatCurrency(vendor.spendYTD)}</div>
                    {vendor.availableCredit > 0 && (
                      <div className="text-xs text-green-600 dark:text-green-400">
                        +{formatCurrency(vendor.availableCredit)} credit
                      </div>
                    )}
                  </div>
                </TableCell>
                
                <TableCell className="w-[80px] align-middle text-right">
                  <div className="flex items-center gap-1 justify-end">
                    {getRiskDot(vendor.riskLevel)}
                    <span className="text-xs text-gray-500 dark:text-gray-400">{vendor.riskScore}</span>
                    {getBankIcon(vendor.bankStatus)}
                  </div>
                </TableCell>
                
                <TableCell className="w-[50px] align-middle text-right pr-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`button-actions-${vendor.id}`}>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem data-testid={`action-view-${vendor.id}`}>
                        <ExternalLink className="h-4 w-4 mr-2" />
                        View 360 Profile
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        disabled={vendor.isOneTimeSupplier || vendor.portalStatus === "registered"}
                        data-testid={`action-invite-${vendor.id}`}
                      >
                        <Mail className="h-4 w-4 mr-2" />
                        Send Portal Invitation
                      </DropdownMenuItem>
                      {vendor.portalStatus === "invited" && (
                        <DropdownMenuItem data-testid={`action-resend-${vendor.id}`}>
                          <RefreshCw className="h-4 w-4 mr-2" />
                          Resend Invite
                        </DropdownMenuItem>
                      )}
                      {vendor.portalStatus === "registered" && (
                        <DropdownMenuItem className="text-red-600" data-testid={`action-deactivate-${vendor.id}`}>
                          <Ban className="h-4 w-4 mr-2" />
                          Deactivate Portal Access
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem data-testid={`action-edit-${vendor.id}`}>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
        
      {sortedVendors.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <Building2 className="h-12 w-12 mb-4 opacity-50" />
          <p className="text-lg font-medium">No vendors found</p>
          <p className="text-sm">Try adjusting your search or filter criteria</p>
        </div>
      )}

      {sortedVendors.length > 0 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground mt-4">
          <div className="flex items-center gap-4">
            <span>
              Showing {paginatedVendors.length} of {sortedVendors.length} suppliers
            </span>
            <div className="flex items-center gap-2">
              <span>Rows per page:</span>
              <Select value={rowsPerPage.toString()} onValueChange={(v) => { setRowsPerPage(Number(v)); setCurrentPage(1); }}>
                <SelectTrigger className="h-8 w-[70px]" data-testid="select-rows-per-page">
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
              Page {currentPage} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Jump to:</span>
              <Input
                type="number"
                min={1}
                max={totalPages}
                className="h-8 w-16 text-center"
                placeholder={String(currentPage)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const page = parseInt((e.target as HTMLInputElement).value);
                    if (page >= 1 && page <= totalPages) {
                      setCurrentPage(page);
                      (e.target as HTMLInputElement).value = "";
                    }
                  }
                }}
                data-testid="input-suppliers-jump-to-page"
              />
            </div>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="sm" onClick={() => setCurrentPage(1)} disabled={currentPage === 1} data-testid="button-first-page">
                First
              </Button>
              <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} data-testid="button-prev-page">
                Previous
              </Button>
              <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} data-testid="button-next-page">
                Next
              </Button>
              <Button variant="outline" size="sm" onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages} data-testid="button-last-page">
                Last
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
