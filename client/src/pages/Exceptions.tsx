import { useState, useMemo } from "react";
import ExceptionsTable, { Exception, InvoiceLine, DuplicateMatch } from "@/components/ExceptionsTable";
import AgentCockpitView from "@/components/resolution/AgentCockpitView";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import DiscountCallout from "@/components/DiscountCallout";
import { AlertTriangle, UserX, Clock, Timer, CheckCircle, Globe, Building2, Info, Bot, Sparkles, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useSettings } from "@/context/SettingsContext";

// Entity to currency mapping
const entityCurrencies: Record<string, { code: string; symbol: string }> = {
  global: { code: "USD", symbol: "$" },
  "US-100": { code: "USD", symbol: "$" },
  "CA-100": { code: "CAD", symbol: "C$" },
  "DE-100": { code: "EUR", symbol: "€" },
};

// Entity display names
const entityNames: Record<string, string> = {
  global: "Global (All Entities)",
  "US-100": "US-100 - US Operations",
  "CA-100": "CA-100 - Canada Operations",
  "DE-100": "DE-100 - Germany HQ",
};

// Global Settings - Target Resolution Time (would come from settings in real app)
const TARGET_RESOLUTION_TIME_DAYS = 2;

export default function Exceptions() {
  const { toast } = useToast();
  const { aiMode } = useSettings();
  const [selectedScope, setSelectedScope] = useState("global");
  const [agentMode, setAgentMode] = useState(aiMode === "ai-agents");
  
  // Mock data with receivedDate field
  // Today is Jan 27, 2026 - items with receivedDate 3+ days ago will breach the 2-day SLA
  const [exceptions, setExceptions] = useState<Exception[]>([
    {
      id: "EXC-918-001",
      invoice: "INV-2024-0918",
      vendor: "Meridian Office Systems",
      type: "Missing Required Field",
      supportingConditionText: "Project Code Is Empty",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 9840,
      dueDate: "2024-05-19",
      entityId: "US-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-917-001",
      invoice: "INV-2024-0917",
      vendor: "Apex Industrial Supply",
      type: "Supplier Investigation",
      status: "Exception",
      assignedTo: "Sarah Johnson",
      taskOwner: "Sarah Johnson",
      taskOwnerRole: "AP Manager",
      severity: "high",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 23750,
      dueDate: "2024-05-18",
      entityId: "US-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-789-001",
      invoice: "INV-789",
      vendor: "Acme Supplies",
      type: "Missing Goods Receipt",
      status: "Exception",
      assignedTo: "John Marsh",
      taskOwner: "John Marsh",
      taskOwnerRole: "Buyer",
      severity: "high",
      resolutionStatus: "in_progress",
      blocks: "Quantity Variance",
      daysOpen: 3,
      amount: 28450,
      dueDate: new Date().toISOString().split("T")[0],
      entityId: "US-100",
      receivedDate: "2026-06-14",
    },
    {
      id: "EXC-789-002",
      invoice: "INV-789",
      vendor: "Acme Supplies",
      type: "Quantity Variance",
      status: "Exception",
      assignedTo: "John Marsh",
      taskOwner: "John Marsh",
      taskOwnerRole: "Buyer",
      severity: "medium",
      resolutionStatus: "waiting",
      blockedBy: "Missing GR",
      daysOpen: 3,
      amount: 28450,
      dueDate: "2026-06-24",
      entityId: "US-100",
      receivedDate: "2026-06-14",
    },
    {
      id: "EXC-789-003",
      invoice: "INV-789",
      vendor: "Acme Supplies",
      type: "Missing Cost Center",
      status: "Exception",
      assignedTo: "Robert Kim",
      taskOwner: "Robert Kim",
      taskOwnerRole: "AP Clerk",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 3,
      amount: 28450,
      dueDate: "2026-06-24",
      entityId: "US-100",
      receivedDate: "2026-06-14",
    },
    {
      id: "EXC-789-004",
      invoice: "INV-789",
      vendor: "Acme Supplies",
      type: "Tax Variance",
      status: "Exception",
      assignedTo: "Lisa Park",
      taskOwner: "Lisa Park",
      taskOwnerRole: "Tax Specialist",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 3,
      amount: 28450,
      dueDate: "2026-06-24",
      entityId: "US-100",
      receivedDate: "2026-06-14",
    },
    { 
      id: "EXC-240-001", 
      invoice: "INV-2024-1240", 
      vendor: "Office Supplies Co.", 
      type: "Missing PO",
      status: "Exception",
      assignedTo: "Mohan", 
      daysOpen: 2,
      amount: 4850,
      dueDate: "2026-01-29",
      entityId: "US-100",
      receivedDate: "2026-01-25" // 2 days ago - within SLA
    },
    { 
      id: "EXC-240-002", 
      invoice: "INV-2024-1240", 
      vendor: "Office Supplies Co.", 
      type: "Price Variance",
      status: "Exception",
      assignedTo: "Sarah Johnson", 
      daysOpen: 2,
      amount: 4850,
      dueDate: "2026-01-29",
      entityId: "US-100",
      receivedDate: "2026-01-25" // 2 days ago - within SLA
    },
    { 
      id: "EXC-240-003", 
      invoice: "INV-2024-1240", 
      vendor: "Office Supplies Co.", 
      type: "Tax Variance",
      status: "Needs Review",
      assignedTo: null,
      daysOpen: 2,
      amount: 4850,
      dueDate: "2026-01-31",
      entityId: "US-100",
      receivedDate: "2026-01-25" // 2 days ago - within SLA
    },
    { 
      id: "EXC-241-001", 
      invoice: "INV-2024-1241", 
      vendor: "Tech Solutions Inc.", 
      type: "Price Variance",
      status: "Exception",
      assignedTo: "Sarah Johnson", 
      daysOpen: 5,
      amount: 12400,
      dueDate: "2026-01-28",
      returnedToAP: true,
      entityId: "CA-100",
      receivedDate: "2026-01-22" // 5 days ago - BREACH
    },
    { 
      id: "EXC-241-002", 
      invoice: "INV-2024-1241", 
      vendor: "Tech Solutions Inc.", 
      type: "Missing GL Account",
      status: "Exception",
      assignedTo: "Mike Chen", 
      daysOpen: 5,
      amount: 12400,
      dueDate: "2026-01-28",
      returnedToAP: true,
      entityId: "CA-100",
      receivedDate: "2026-01-22" // 5 days ago - BREACH
    },
    { 
      id: "EXC-242-001", 
      invoice: "INV-2024-1242", 
      vendor: "Cloud Services", 
      type: "Duplicate Detected",
      status: "Needs Review",
      assignedTo: null,
      daysOpen: 1,
      amount: 8200,
      dueDate: "2026-02-05",
      entityId: "DE-100",
      receivedDate: "2026-01-26",
      invoiceDate: "2026-01-20",
      duplicateMatch: {
        invoiceNumber: "INV-2024-1199",
        vendor: "Cloud Services",
        amount: 8200,
        invoiceDate: "2026-01-20",
        status: "Paid",
        paidDate: "2026-01-23"
      }
    },
    { 
      id: "EXC-243-001", 
      invoice: "INV-2024-1243", 
      vendor: "Marketing Agency", 
      type: "Missing Cost Center",
      status: "Exception",
      assignedTo: "Mike Chen", 
      daysOpen: 3,
      amount: 5200,
      dueDate: "2026-01-30",
      returnedToAP: true,
      entityId: "DE-100",
      receivedDate: "2026-01-24" // 3 days ago - BREACH
    },
    { 
      id: "EXC-244-001", 
      invoice: "INV-2024-1244", 
      vendor: "Consulting Partners", 
      type: "Quantity Variance",
      status: "Exception",
      assignedTo: null,
      daysOpen: 7,
      amount: 15600,
      dueDate: "2026-01-25",
      entityId: "US-100",
      receivedDate: "2026-01-20" // 7 days ago - BREACH
    },
    { 
      id: "EXC-244-002", 
      invoice: "INV-2024-1244", 
      vendor: "Consulting Partners", 
      type: "Price Variance",
      status: "Exception",
      assignedTo: "Lisa Park", 
      daysOpen: 7,
      amount: 15600,
      dueDate: "2026-01-25",
      entityId: "US-100",
      receivedDate: "2026-01-20" // 7 days ago - BREACH
    },
    { 
      id: "EXC-245-001", 
      invoice: "INV-2024-1245", 
      vendor: "Industrial Equipment", 
      type: "Period Closed",
      status: "Posting Error",
      assignedTo: "Lisa Park", 
      daysOpen: 4,
      amount: 24500,
      dueDate: "2026-01-27",
      postingError: true,
      entityId: "CA-100",
      receivedDate: "2026-01-23" // 4 days ago - BREACH
    },
    { 
      id: "EXC-245-002", 
      invoice: "INV-2024-1245", 
      vendor: "Industrial Equipment", 
      type: "Supplier Blocked",
      status: "Posting Error",
      assignedTo: "Mohan", 
      daysOpen: 4,
      amount: 24500,
      dueDate: "2026-01-27",
      postingError: true,
      entityId: "CA-100",
      receivedDate: "2026-01-23" // 4 days ago - BREACH
    },
    { 
      id: "EXC-246-001", 
      invoice: "INV-2024-1246", 
      vendor: "Logistics Partners", 
      type: "Missing PO",
      status: "Exception",
      assignedTo: null,
      daysOpen: 1,
      amount: 3750,
      dueDate: "2026-02-10",
      entityId: "DE-100",
      receivedDate: "2026-01-26" // 1 day ago - within SLA
    },
    { 
      id: "EXC-247-001", 
      invoice: "INV-2024-1247", 
      vendor: "Software Vendors Inc.", 
      type: "Date Logic Error",
      status: "Needs Review",
      assignedTo: "David Lee", 
      daysOpen: 6,
      amount: 1299,
      dueDate: "2026-01-26",
      postingError: true,
      entityId: "US-100",
      receivedDate: "2026-01-21" // 6 days ago - BREACH
    },
    { 
      id: "EXC-247-002", 
      invoice: "INV-2024-1247", 
      vendor: "Software Vendors Inc.", 
      type: "Duplicate Detected",
      status: "Needs Review",
      assignedTo: "David Lee", 
      daysOpen: 6,
      amount: 1299,
      dueDate: "2026-01-26",
      postingError: true,
      entityId: "US-100",
      receivedDate: "2026-01-21",
      invoiceDate: "2026-01-18",
      duplicateMatch: {
        invoiceNumber: "INV-2024-1200",
        vendor: "Software Vendors Inc.",
        amount: 1299,
        invoiceDate: "2026-01-18",
        status: "Paid",
        paidDate: "2026-01-20"
      }
    },
    { 
      id: "EXC-248-001", 
      invoice: "INV-2024-1248", 
      vendor: "Global Supplies Ltd.", 
      type: "Quantity Variance",
      status: "Exception",
      assignedTo: "Emma Wilson", 
      daysOpen: 3,
      amount: 8750,
      dueDate: "2026-01-30",
      entityId: "DE-100",
      receivedDate: "2026-01-24" // 3 days ago - BREACH
    },
    { 
      id: "EXC-248-002", 
      invoice: "INV-2024-1248", 
      vendor: "Global Supplies Ltd.", 
      type: "Awaiting GR",
      status: "Exception",
      assignedTo: null,
      daysOpen: 3,
      amount: 8750,
      dueDate: "2026-01-30",
      entityId: "DE-100",
      receivedDate: "2026-01-24" // 3 days ago - BREACH
    },
    // Multi-line GL Account issue (3 lines missing)
    { 
      id: "EXC-249-001", 
      invoice: "INV-2024-1249", 
      vendor: "Multi-Product Distributors", 
      type: "Missing GL Account",
      status: "Exception",
      assignedTo: "Mike Chen",
      daysOpen: 2,
      amount: 15750,
      dueDate: "2026-02-03",
      entityId: "US-100",
      receivedDate: "2026-01-25",
      affectedLines: [
        { lineNumber: 1, description: "Office Chairs (Qty: 10)", amount: 4500 },
        { lineNumber: 2, description: "Standing Desks (Qty: 5)", amount: 7500 },
        { lineNumber: 3, description: "Monitor Arms (Qty: 15)", amount: 3750 },
      ]
    },
    // Suspected Duplicate with match data
    { 
      id: "EXC-250-001", 
      invoice: "INV-2024-1250", 
      vendor: "Cloud Services", 
      type: "Duplicate Detected",
      status: "Needs Review",
      assignedTo: "Sarah Johnson",
      daysOpen: 1,
      amount: 8200,
      dueDate: "2026-02-10",
      entityId: "CA-100",
      receivedDate: "2026-01-26",
      invoiceDate: "2026-01-20",
      duplicateMatch: {
        invoiceNumber: "INV-2024-1198",
        vendor: "Cloud Services",
        amount: 8200,
        invoiceDate: "2026-01-20",
        status: "Paid",
        paidDate: "2026-01-22"
      }
    },
    // Date Logic Error (future date)
    { 
      id: "EXC-251-001", 
      invoice: "INV-2024-1251", 
      vendor: "Future Tech Corp.", 
      type: "Date Logic Error",
      status: "Needs Review",
      assignedTo: null,
      daysOpen: 1,
      amount: 5400,
      dueDate: "2026-03-15",
      entityId: "DE-100",
      receivedDate: "2026-01-26",
      invoiceDate: "2026-02-15",
      problematicValue: "2026-02-15"
    },
  ]);

  // Filter exceptions based on selected scope
  const filteredExceptions = useMemo(() => {
    if (selectedScope === "global") {
      return exceptions;
    }
    return exceptions.filter(e => e.entityId === selectedScope);
  }, [exceptions, selectedScope]);

  // Get currency for current scope
  const currentCurrency = entityCurrencies[selectedScope] || entityCurrencies.global;

  // Calculate KPIs based on filtered exceptions
  const openExceptions = filteredExceptions.length;
  const totalValue = filteredExceptions.reduce((sum, e) => sum + e.amount, 0);
  const unassignedCount = filteredExceptions.filter(e => !e.assignedTo).length;
  const avgDaysOpen = filteredExceptions.length > 0 
    ? (filteredExceptions.reduce((sum, e) => sum + e.daysOpen, 0) / filteredExceptions.length).toFixed(1)
    : "0";
  
  // SLA Breach Risk: Exceptions stuck longer than targetResolutionTime
  // Logic: daysStuck = Today - receivedDate
  // If daysStuck > targetResolutionTime, count as breach
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Normalize to start of day
  
  const slaBreachCount = filteredExceptions.filter(e => {
    if (!e.receivedDate) return false;
    const receivedDate = new Date(e.receivedDate);
    receivedDate.setHours(0, 0, 0, 0); // Normalize to start of day
    const daysStuck = Math.floor((today.getTime() - receivedDate.getTime()) / (1000 * 60 * 60 * 24));
    return daysStuck > TARGET_RESOLUTION_TIME_DAYS; // Strictly greater than
  }).length;

  const handleResolve = (id: string, resolution: string, notes: string) => {
    console.log("Resolved:", id, "Resolution:", resolution, "Notes:", notes);
    toast({
      title: "Exception Resolved",
      description: `${id} has been resolved with action: ${resolution}`,
    });
  };

  const handleReassign = (id: string, newAssignee: string) => {
    setExceptions(prev => 
      prev.map(exc => 
        exc.id === id ? { ...exc, assignedTo: newAssignee } : exc
      )
    );
    toast({
      title: "Exception Assigned",
      description: `${id} has been assigned to ${newAssignee}`,
    });
  };

  return (
    <div className="space-y-6" data-testid="page-resolution-center">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Resolution Center</h1>
          <p className="text-muted-foreground mt-0.5 text-sm">Manage and resolve all document blocks, data validation issues, and ERP posting errors.</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Segmented Mode Pill */}
          {aiMode === "rules-only" ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <div
                  className="flex items-center rounded-full p-0.5 pr-3 border-r border-border gap-1 bg-slate-200 dark:bg-gray-800"
                  data-testid="segmented-mode-pill"
                >
                  <button
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition-all cursor-default bg-white dark:bg-gray-700 shadow-sm text-foreground font-semibold"
                    data-testid="button-mode-manual"
                  >
                    <User className="h-3 w-3" />
                    Manual Assignment
                  </button>
                </div>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="max-w-[220px] text-xs">
                Agent Mode requires AI Assisted or AI Agents mode. Configure in Global Settings.
              </TooltipContent>
            </Tooltip>
          ) : (
            <div
              className="flex items-center rounded-full p-0.5 pr-3 border-r border-border gap-1 bg-slate-200 dark:bg-gray-800"
              data-testid="segmented-mode-pill"
            >
              <button
                onClick={() => setAgentMode(false)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition-all cursor-pointer ${!agentMode ? "bg-white dark:bg-gray-700 shadow-sm text-foreground font-semibold" : "text-slate-700 dark:text-slate-300 font-medium hover:text-pink-600 dark:hover:text-pink-400"}`}
                data-testid="button-mode-manual"
              >
                <User className="h-3 w-3" />
                Manual Assignment
              </button>
              <button
                onClick={() => setAgentMode(true)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${agentMode ? "text-white shadow-sm" : "text-slate-700 dark:text-slate-300 hover:text-pink-600 dark:hover:text-pink-400"}`}
                style={agentMode ? { background: 'linear-gradient(135deg, #8b5cf6, #ec4899)' } : {}}
                data-testid="switch-agent-mode"
              >
                <Sparkles className={`h-3 w-3 ${agentMode ? "text-white" : ""}`} />
                Agent Mode
              </button>
            </div>
          )}

          <span className="text-sm text-muted-foreground">Scope:</span>
          <Select value={selectedScope} onValueChange={setSelectedScope}>
            <SelectTrigger className="w-[220px]" data-testid="select-scope">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="global">
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <span>Global (All Entities)</span>
                </div>
              </SelectItem>
              <SelectItem value="US-100">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <span>US-100 - US Operations</span>
                </div>
              </SelectItem>
              <SelectItem value="CA-100">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <span>CA-100 - Canada Operations</span>
                </div>
              </SelectItem>
              <SelectItem value="DE-100">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <span>DE-100 - Germany HQ</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {!agentMode && <DiscountCallout />}

      {!agentMode && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4" data-testid="standard-kpi-row">
          <Card className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <p className="text-xs font-medium text-muted-foreground">Items Requiring Attention</p>
            </div>
            <p className="text-2xl font-bold mt-1" data-testid="metric-open-exceptions">{openExceptions}</p>
            <p className="text-xs text-muted-foreground mt-1">Total Value: <span className="font-semibold text-foreground">{currentCurrency.code} {totalValue.toLocaleString()}</span></p>
          </Card>
          <Card className={`p-4 ${slaBreachCount > 0 ? "border-destructive bg-destructive/5" : ""}`}>
            <div className="flex items-center gap-2">
              <Clock className={`h-4 w-4 ${slaBreachCount > 0 ? "text-destructive" : "text-muted-foreground"}`} />
              <p className="text-xs font-medium text-muted-foreground">Internal SLA Breaches</p>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="h-3 w-3 text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-[250px]">
                  <p className="text-xs">Shows the number of exceptions that have been open longer than the Internal Target of {TARGET_RESOLUTION_TIME_DAYS} days defined in Global Settings.</p>
                </TooltipContent>
              </Tooltip>
            </div>
            <p className={`text-2xl font-bold mt-1 ${slaBreachCount > 0 ? "text-destructive" : ""}`} data-testid="metric-sla-breach-risk">{slaBreachCount}</p>
            <p className="text-xs text-muted-foreground mt-1">Exceeded {TARGET_RESOLUTION_TIME_DAYS} day target</p>
          </Card>
          <Card className={`p-4 ${unassignedCount > 0 ? "border-amber-500 bg-amber-50 dark:bg-amber-900/20" : ""}`}>
            <div className="flex items-center gap-2">
              <UserX className={`h-4 w-4 ${unassignedCount > 0 ? "text-amber-600" : "text-muted-foreground"}`} />
              <p className="text-xs font-medium text-muted-foreground">Unassigned</p>
            </div>
            <p className={`text-2xl font-bold mt-1 ${unassignedCount > 0 ? "text-amber-600" : ""}`} data-testid="metric-unassigned">{unassignedCount}</p>
            {unassignedCount > 0 && (
              <p className="text-xs text-amber-600 mt-1">Pending assignment</p>
            )}
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-2">
              <Timer className="h-4 w-4 text-muted-foreground" />
              <p className="text-xs font-medium text-muted-foreground">Avg Resolution Time</p>
            </div>
            <p className="text-2xl font-bold mt-1" data-testid="metric-avg-resolution">{avgDaysOpen} days</p>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <p className="text-xs font-medium text-muted-foreground">Resolved Today</p>
            </div>
            <p className="text-2xl font-bold mt-1 text-green-600" data-testid="metric-resolved-today">8</p>
          </Card>
        </div>
      )}

      {agentMode ? (
        <AgentCockpitView
          exceptions={filteredExceptions}
          onResolve={handleResolve}
          onReassign={handleReassign}
        />
      ) : (
        <ExceptionsTable 
          exceptions={filteredExceptions}
          onResolve={handleResolve}
          onReassign={handleReassign}
        />
      )}
    </div>
  );
}
