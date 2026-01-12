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
  X,
  Settings,
  Loader2,
  Plus,
} from "lucide-react";
import { Link } from "wouter";

type PortalStatus = "not_invited" | "invited" | "registered" | "declined";
type RiskLevel = "low" | "medium" | "high" | "critical";
type BankStatus = "verified" | "changed" | "unverified";

interface Vendor {
  id: string;
  erpId: string;
  name: string;
  sourceSystem: "SAP" | "NetSuite" | "Oracle" | "Dynamics";
  isOneTimeSupplier: boolean;
  isBlocked: boolean;
  portalStatus: PortalStatus;
  riskScore: number;
  riskLevel: RiskLevel;
  bankStatus: BankStatus;
  spendYTD: number;
  availableCredit: number;
  paymentTerms: string;
  lastActivity: string;
  lastActivityType: "invoice" | "login" | "portal_update";
  contactEmail: string | null;
  taxId: string | null;
}

const mockVendors: Vendor[] = [
  { id: "1", erpId: "V-1001", name: "Acme Corporation", sourceSystem: "SAP", isOneTimeSupplier: false, isBlocked: false, portalStatus: "registered", riskScore: 85, riskLevel: "low", bankStatus: "verified", spendYTD: 245000, availableCredit: 1200, paymentTerms: "Net 30", lastActivity: "2 hours ago", lastActivityType: "login", contactEmail: "ap@acme.com", taxId: "12-3456789" },
  { id: "2", erpId: "V-1002", name: "TechSupply Inc.", sourceSystem: "SAP", isOneTimeSupplier: false, isBlocked: false, portalStatus: "registered", riskScore: 72, riskLevel: "low", bankStatus: "verified", spendYTD: 189500, availableCredit: 0, paymentTerms: "2/10 Net 60", lastActivity: "Yesterday", lastActivityType: "invoice", contactEmail: "billing@techsupply.com", taxId: "98-7654321" },
  { id: "3", erpId: "V-1003", name: "Global Logistics Ltd.", sourceSystem: "NetSuite", isOneTimeSupplier: false, isBlocked: false, portalStatus: "invited", riskScore: 45, riskLevel: "medium", bankStatus: "changed", spendYTD: 567800, availableCredit: 3500, paymentTerms: "Net 45", lastActivity: "3 days ago", lastActivityType: "invoice", contactEmail: "finance@globallogistics.com", taxId: "45-6789012" },
  { id: "4", erpId: "V-1004", name: "Premium Office Supplies", sourceSystem: "SAP", isOneTimeSupplier: false, isBlocked: false, portalStatus: "registered", riskScore: 92, riskLevel: "low", bankStatus: "verified", spendYTD: 78400, availableCredit: 0, paymentTerms: "Net 30", lastActivity: "Today", lastActivityType: "portal_update", contactEmail: "orders@premiumoffice.com", taxId: "33-4455667" },
  { id: "5", erpId: "V-1005", name: "Industrial Equipment Co.", sourceSystem: "Oracle", isOneTimeSupplier: false, isBlocked: false, portalStatus: "not_invited", riskScore: 28, riskLevel: "high", bankStatus: "unverified", spendYTD: 892300, availableCredit: 12500, paymentTerms: "Net 60", lastActivity: "1 week ago", lastActivityType: "invoice", contactEmail: "accounts@industrialequip.com", taxId: null },
  { id: "6", erpId: "V-1006", name: "Quick Print Services", sourceSystem: "SAP", isOneTimeSupplier: true, isBlocked: false, portalStatus: "not_invited", riskScore: 65, riskLevel: "medium", bankStatus: "verified", spendYTD: 12500, availableCredit: 0, paymentTerms: "Immediate", lastActivity: "2 weeks ago", lastActivityType: "invoice", contactEmail: "billing@quickprint.com", taxId: "77-8899001" },
  { id: "7", erpId: "V-1007", name: "SecureTech Solutions", sourceSystem: "Dynamics", isOneTimeSupplier: false, isBlocked: false, portalStatus: "declined", riskScore: 15, riskLevel: "critical", bankStatus: "changed", spendYTD: 456000, availableCredit: 8900, paymentTerms: "Net 30", lastActivity: "5 days ago", lastActivityType: "invoice", contactEmail: "finance@securetech.com", taxId: "22-3344556" },
  { id: "8", erpId: "V-1008", name: "Metro Cleaning Services", sourceSystem: "SAP", isOneTimeSupplier: false, isBlocked: true, portalStatus: "registered", riskScore: 8, riskLevel: "critical", bankStatus: "unverified", spendYTD: 34500, availableCredit: 0, paymentTerms: "Net 30", lastActivity: "1 month ago", lastActivityType: "invoice", contactEmail: "ap@metrocleaning.com", taxId: "55-6677889" },
  { id: "9", erpId: "V-1009", name: "CloudHost Pro", sourceSystem: "NetSuite", isOneTimeSupplier: false, isBlocked: false, portalStatus: "registered", riskScore: 88, riskLevel: "low", bankStatus: "verified", spendYTD: 156700, availableCredit: 2300, paymentTerms: "Net 30", lastActivity: "3 hours ago", lastActivityType: "login", contactEmail: "billing@cloudhost.io", taxId: "11-2233445" },
  { id: "10", erpId: "V-1010", name: "Express Couriers Inc.", sourceSystem: "SAP", isOneTimeSupplier: false, isBlocked: false, portalStatus: "invited", riskScore: 52, riskLevel: "medium", bankStatus: "verified", spendYTD: 89200, availableCredit: 0, paymentTerms: "Net 15", lastActivity: "4 days ago", lastActivityType: "invoice", contactEmail: "accounts@expresscouriers.com", taxId: "66-7788990" },
  { id: "11", erpId: "V-1011", name: "Offshore Consulting LLC", sourceSystem: "Oracle", isOneTimeSupplier: false, isBlocked: false, portalStatus: "registered", riskScore: 22, riskLevel: "high", bankStatus: "changed", spendYTD: 234500, availableCredit: 5600, paymentTerms: "Net 45", lastActivity: "6 days ago", lastActivityType: "invoice", contactEmail: "ap@offshoreconsulting.com", taxId: null },
  { id: "12", erpId: "V-1012", name: "GreenEnergy Systems", sourceSystem: "SAP", isOneTimeSupplier: false, isBlocked: false, portalStatus: "registered", riskScore: 78, riskLevel: "low", bankStatus: "verified", spendYTD: 445600, availableCredit: 0, paymentTerms: "2/10 Net 60", lastActivity: "Yesterday", lastActivityType: "portal_update", contactEmail: "finance@greenenergy.com", taxId: "44-5566778" },
  { id: "13", erpId: "V-1013", name: "DataSync Technologies", sourceSystem: "Dynamics", isOneTimeSupplier: false, isBlocked: false, portalStatus: "not_invited", riskScore: 35, riskLevel: "high", bankStatus: "unverified", spendYTD: 678900, availableCredit: 4200, paymentTerms: "Net 30", lastActivity: "2 weeks ago", lastActivityType: "invoice", contactEmail: "billing@datasync.tech", taxId: "99-0011223" },
  { id: "14", erpId: "V-1014", name: "Temp Staff Agency", sourceSystem: "SAP", isOneTimeSupplier: true, isBlocked: false, portalStatus: "not_invited", riskScore: 58, riskLevel: "medium", bankStatus: "verified", spendYTD: 23400, availableCredit: 0, paymentTerms: "Immediate", lastActivity: "3 weeks ago", lastActivityType: "invoice", contactEmail: "payables@tempstaff.com", taxId: "88-9900112" },
  { id: "15", erpId: "V-1015", name: "Alpha Manufacturing", sourceSystem: "SAP", isOneTimeSupplier: false, isBlocked: false, portalStatus: "invited", riskScore: 62, riskLevel: "medium", bankStatus: "verified", spendYTD: 567000, availableCredit: 0, paymentTerms: "Net 30", lastActivity: "1 week ago", lastActivityType: "invoice", contactEmail: "ap@alphamfg.com", taxId: "33-4455668" },
  { id: "16", erpId: "V-1016", name: "Beta Distribution", sourceSystem: "NetSuite", isOneTimeSupplier: false, isBlocked: false, portalStatus: "registered", riskScore: 81, riskLevel: "low", bankStatus: "verified", spendYTD: 234000, availableCredit: 1800, paymentTerms: "Net 45", lastActivity: "Today", lastActivityType: "login", contactEmail: "finance@betadist.com", taxId: "22-3344557" },
  { id: "17", erpId: "V-1017", name: "Gamma Services Ltd.", sourceSystem: "Oracle", isOneTimeSupplier: false, isBlocked: false, portalStatus: "registered", riskScore: 75, riskLevel: "low", bankStatus: "verified", spendYTD: 189000, availableCredit: 0, paymentTerms: "Net 30", lastActivity: "Yesterday", lastActivityType: "invoice", contactEmail: "billing@gammaservices.com", taxId: "11-2233446" },
  { id: "18", erpId: "V-1018", name: "Delta Contractors", sourceSystem: "SAP", isOneTimeSupplier: false, isBlocked: false, portalStatus: "invited", riskScore: 48, riskLevel: "medium", bankStatus: "changed", spendYTD: 456000, availableCredit: 2500, paymentTerms: "Net 60", lastActivity: "5 days ago", lastActivityType: "invoice", contactEmail: "ap@deltacontractors.com", taxId: "77-8899002" },
  { id: "19", erpId: "V-1019", name: "Legacy Imports Co.", sourceSystem: "SAP", isOneTimeSupplier: false, isBlocked: false, portalStatus: "not_invited", riskScore: 42, riskLevel: "medium", bankStatus: "verified", spendYTD: 123400, availableCredit: 0, paymentTerms: "Net 30", lastActivity: "2 weeks ago", lastActivityType: "invoice", contactEmail: "", taxId: "44-5566779" },
  { id: "20", erpId: "V-1020", name: "Unknown Vendor LLC", sourceSystem: "Oracle", isOneTimeSupplier: false, isBlocked: false, portalStatus: "not_invited", riskScore: 38, riskLevel: "high", bankStatus: "unverified", spendYTD: 67800, availableCredit: 0, paymentTerms: "Net 45", lastActivity: "1 month ago", lastActivityType: "invoice", contactEmail: null, taxId: null },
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

export default function Suppliers() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime] = useState("Today, 09:41 AM");
  const [syncStatus] = useState<"ok" | "error">("ok");
  
  const [filters, setFilters] = useState({
    portalStatus: [] as PortalStatus[],
    riskLevel: [] as RiskLevel[],
    hasCredits: false,
    paymentTerms: [] as string[],
    hasMissingTaxId: false,
    hasMissingEmail: false,
  });

  const metrics = useMemo(() => {
    const totalVendors = mockVendors.length;
    const registeredCount = mockVendors.filter(v => v.portalStatus === "registered").length;
    const portalAdoption = Math.round((registeredCount / totalVendors) * 100);
    const unusedCredits = mockVendors.reduce((sum, v) => sum + v.availableCredit, 0);
    const criticalRisk = mockVendors.filter(v => v.riskLevel === "critical" || v.riskLevel === "high").length;
    const pendingOnboarding = mockVendors.filter(v => v.portalStatus === "invited").length;
    
    return { totalVendors, portalAdoption, unusedCredits, criticalRisk, pendingOnboarding };
  }, []);

  const filteredVendors = useMemo(() => {
    return mockVendors.filter(vendor => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        if (
          !vendor.name.toLowerCase().includes(query) &&
          !vendor.erpId.toLowerCase().includes(query) &&
          !(vendor.contactEmail?.toLowerCase().includes(query) ?? false)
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
  }, [searchQuery, filters]);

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
    setFilters({
      portalStatus: [],
      riskLevel: [],
      hasCredits: false,
      paymentTerms: [],
      hasMissingTaxId: false,
      hasMissingEmail: false,
    });
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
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
    <div className="space-y-6" data-testid="page-suppliers">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Suppliers</h1>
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

      <div className="grid grid-cols-5 gap-4">
        <Card className="hover-elevate" data-testid="kpi-total-vendors">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
                <Users className="h-5 w-5 text-slate-600 dark:text-slate-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Vendors</p>
                <p className="text-2xl font-bold">{metrics.totalVendors.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-elevate" data-testid="kpi-portal-adoption">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                <Globe className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">Portal Adoption</p>
                <div className="flex items-center gap-2">
                  <p className="text-2xl font-bold">{metrics.portalAdoption}%</p>
                  <span className="text-xs text-muted-foreground">Target: 80%</span>
                </div>
                <Progress value={metrics.portalAdoption} className="h-1.5 mt-1" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Tooltip>
          <TooltipTrigger asChild>
            <Card className="hover-elevate cursor-help" data-testid="kpi-unused-credits">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                    <Wallet className="h-5 w-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Unused Credits</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {formatCurrency(metrics.unusedCredits)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TooltipTrigger>
          <TooltipContent>Free cash available to offset payments</TooltipContent>
        </Tooltip>

        <Card className="hover-elevate" data-testid="kpi-critical-risk">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30">
                <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Critical Risk</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">{metrics.criticalRisk}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card 
          className="hover-elevate cursor-pointer" 
          onClick={filterByPendingOnboarding}
          data-testid="kpi-pending-onboarding"
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/30">
                <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending Onboarding</p>
                <p className="text-2xl font-bold">{metrics.pendingOnboarding}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="border rounded-lg">
        <div className="sticky top-0 z-10 bg-background border-b px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search vendors by name, ID, or email..."
                  className="pl-9 h-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  data-testid="input-search-suppliers"
                />
              </div>
              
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
                  
                  <div className="mt-6 space-y-6">
                    <div>
                      <h4 className="text-sm font-medium mb-3">Portal Status</h4>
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

                    <Separator />

                    <div>
                      <h4 className="text-sm font-medium mb-3">Risk Level</h4>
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

                    <Separator />

                    <div>
                      <h4 className="text-sm font-medium mb-3">Cash Flow</h4>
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

                    <Separator />

                    <div>
                      <h4 className="text-sm font-medium mb-3">Payment Terms</h4>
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

                    <Separator />

                    <div>
                      <h4 className="text-sm font-medium mb-3">Data Issues</h4>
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
                </SheetContent>
              </Sheet>

              {activeFilterCount > 0 && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="text-muted-foreground">
                  <X className="h-4 w-4 mr-1" />
                  Clear filters
                </Button>
              )}
            </div>

            <div className="text-sm text-muted-foreground">
              {filteredVendors.length} of {mockVendors.length} vendors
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

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[40px]">
                <Checkbox
                  checked={selectedRows.size === filteredVendors.length && filteredVendors.length > 0}
                  onCheckedChange={toggleAllRows}
                  data-testid="checkbox-select-all"
                />
              </TableHead>
              <TableHead className="font-medium min-w-[220px]">Vendor Identity</TableHead>
              <TableHead className="font-medium">Portal Status</TableHead>
              <TableHead className="font-medium min-w-[160px]">Financials</TableHead>
              <TableHead className="font-medium">Payment Terms</TableHead>
              <TableHead className="font-medium">Last Activity</TableHead>
              <TableHead className="font-medium">Risk</TableHead>
              <TableHead className="font-medium w-[60px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredVendors.map((vendor) => (
              <TableRow
                key={vendor.id}
                className="hover-elevate"
                data-testid={`row-vendor-${vendor.id}`}
              >
                <TableCell>
                  <Checkbox
                    checked={selectedRows.has(vendor.id)}
                    onCheckedChange={() => toggleRowSelection(vendor.id)}
                    data-testid={`checkbox-vendor-${vendor.id}`}
                  />
                </TableCell>
                
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9">
                      <AvatarFallback className="text-xs bg-slate-100 dark:bg-slate-800">
                        {vendor.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {vendor.isBlocked ? (
                          <span className="font-medium text-muted-foreground line-through flex items-center gap-1">
                            <Lock className="h-3 w-3" />
                            {vendor.name}
                          </span>
                        ) : (
                          <span className="font-medium truncate">{vendor.name}</span>
                        )}
                        {vendor.isOneTimeSupplier && (
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4">1x</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                        <span className="font-mono">{vendor.erpId}</span>
                        {getSourceBadge(vendor.sourceSystem)}
                      </div>
                    </div>
                  </div>
                </TableCell>
                
                <TableCell>
                  {getPortalStatusBadge(vendor.portalStatus)}
                </TableCell>
                
                <TableCell>
                  <div className="space-y-1">
                    <div className="text-sm">
                      <span className="text-muted-foreground">YTD:</span>{" "}
                      <span className="font-medium">{formatCurrency(vendor.spendYTD)}</span>
                    </div>
                    {vendor.availableCredit > 0 ? (
                      <div className="text-sm font-bold text-green-600 dark:text-green-400">
                        {formatCurrency(vendor.availableCredit)} Credit
                      </div>
                    ) : (
                      <div className="text-sm text-muted-foreground">—</div>
                    )}
                  </div>
                </TableCell>
                
                <TableCell>
                  <Badge variant="outline" className="font-mono text-xs">
                    {vendor.paymentTerms}
                  </Badge>
                </TableCell>
                
                <TableCell>
                  <span className="text-sm text-muted-foreground">{vendor.lastActivity}</span>
                </TableCell>
                
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      {getRiskDot(vendor.riskLevel)}
                      <span className="text-sm text-muted-foreground">{vendor.riskScore}</span>
                    </div>
                    {getBankIcon(vendor.bankStatus)}
                  </div>
                </TableCell>
                
                <TableCell>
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
        
        {filteredVendors.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <Building2 className="h-12 w-12 mb-4 opacity-50" />
            <p className="text-lg font-medium">No vendors found</p>
            <p className="text-sm">Try adjusting your search or filter criteria</p>
          </div>
        )}
      </div>
    </div>
  );
}
