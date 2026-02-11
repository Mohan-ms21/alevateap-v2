import { useState, useMemo } from "react";
import ExceptionsTable, { Exception, InvoiceLine, DuplicateMatch } from "@/components/ExceptionsTable";
import LiveAgentFeed from "@/components/resolution/LiveAgentFeed";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import DiscountCallout from "@/components/DiscountCallout";
import { AlertTriangle, UserX, Clock, Timer, CheckCircle, Globe, Building2, Info, Bot, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const entityCurrencies: Record<string, { code: string; symbol: string }> = {
  global: { code: "USD", symbol: "$" },
  "US-100": { code: "USD", symbol: "$" },
  "CA-100": { code: "CAD", symbol: "C$" },
  "DE-100": { code: "EUR", symbol: "€" },
};

const TARGET_RESOLUTION_TIME_DAYS = 2;

const AI_CONFIDENCE_THRESHOLD = 80;

export default function Exceptions() {
  const { toast } = useToast();
  const [selectedScope, setSelectedScope] = useState("global");
  const [agentMode, setAgentMode] = useState(false);
  
  const [exceptions, setExceptions] = useState<Exception[]>([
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
      receivedDate: "2026-01-25"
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
      receivedDate: "2026-01-25"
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
      receivedDate: "2026-01-25"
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
      receivedDate: "2026-01-22"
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
      receivedDate: "2026-01-22"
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
      receivedDate: "2026-01-24"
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
      receivedDate: "2026-01-20"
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
      receivedDate: "2026-01-20"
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
      receivedDate: "2026-01-23"
    },
    { 
      id: "EXC-245-002", 
      invoice: "INV-2024-1245", 
      vendor: "Industrial Equipment", 
      type: "Vendor Blocked",
      status: "Posting Error",
      assignedTo: "Mohan", 
      daysOpen: 4,
      amount: 24500,
      dueDate: "2026-01-27",
      postingError: true,
      entityId: "CA-100",
      receivedDate: "2026-01-23"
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
      receivedDate: "2026-01-26"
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
      receivedDate: "2026-01-21"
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
      receivedDate: "2026-01-24"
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
      receivedDate: "2026-01-24"
    },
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

  const filteredExceptions = useMemo(() => {
    if (selectedScope === "global") {
      return exceptions;
    }
    return exceptions.filter(e => e.entityId === selectedScope);
  }, [exceptions, selectedScope]);

  const hitlExceptions = useMemo(() => {
    const lowConfidenceTypes = [
      "Duplicate Detected", "Price Variance", "Quantity Variance", 
      "Vendor Blocked", "Missing PO", "Date Logic Error"
    ];
    return filteredExceptions.filter(e => lowConfidenceTypes.includes(e.type));
  }, [filteredExceptions]);

  const currentCurrency = entityCurrencies[selectedScope] || entityCurrencies.global;

  const openExceptions = filteredExceptions.length;
  const totalValue = filteredExceptions.reduce((sum, e) => sum + e.amount, 0);
  const unassignedCount = filteredExceptions.filter(e => !e.assignedTo).length;
  const avgDaysOpen = filteredExceptions.length > 0 
    ? (filteredExceptions.reduce((sum, e) => sum + e.daysOpen, 0) / filteredExceptions.length).toFixed(1)
    : "0";
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const slaBreachCount = filteredExceptions.filter(e => {
    if (!e.receivedDate) return false;
    const receivedDate = new Date(e.receivedDate);
    receivedDate.setHours(0, 0, 0, 0);
    const daysStuck = Math.floor((today.getTime() - receivedDate.getTime()) / (1000 * 60 * 60 * 24));
    return daysStuck > TARGET_RESOLUTION_TIME_DAYS;
  }).length;

  const aiAutoResolvedCount = filteredExceptions.length - hitlExceptions.length;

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

  const handleToggleAgentMode = () => {
    const newMode = !agentMode;
    setAgentMode(newMode);
    toast({
      title: newMode ? "Agent Mode Activated" : "Agent Mode Deactivated",
      description: newMode 
        ? "AI agents are now processing exceptions automatically. Items needing human review will appear in the HITL queue."
        : "Switched to manual resolution mode. All exceptions require human review.",
    });
  };

  return (
    <div className="space-y-6" data-testid="page-resolution-center">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Resolution Center</h1>
          <p className="text-muted-foreground mt-0.5 text-sm">
            {agentMode 
              ? "AI agents are actively resolving exceptions. Items below require human judgment."
              : "Manage and resolve all invoice blocks, data validation issues, and ERP posting errors."
            }
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div 
            className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg border cursor-pointer transition-all ${
              agentMode 
                ? "bg-primary/10 border-primary/30 text-primary" 
                : "bg-muted/50 border-border text-muted-foreground"
            }`}
            onClick={handleToggleAgentMode}
            data-testid="toggle-agent-mode"
          >
            <Bot className={`h-4 w-4 ${agentMode ? "text-primary" : "text-muted-foreground"}`} />
            <span className="text-sm font-medium">Agent Mode</span>
            <div className="flex items-center gap-1.5">
              <span className={`text-[10px] font-bold uppercase tracking-wider ${
                !agentMode ? "text-foreground" : "text-muted-foreground/50"
              }`}>OFF</span>
              <div className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                agentMode ? "bg-primary" : "bg-muted-foreground/30"
              }`}>
                <span className="inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform" 
                  style={{ transform: agentMode ? "translateX(16px)" : "translateX(3px)" }} />
              </div>
              <span className={`text-[10px] font-bold uppercase tracking-wider ${
                agentMode ? "text-primary" : "text-muted-foreground/50"
              }`}>ON</span>
            </div>
            {agentMode && (
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
              </span>
            )}
          </div>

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

      <DiscountCallout />

      <div className={`grid grid-cols-1 gap-4 ${agentMode ? "md:grid-cols-6" : "md:grid-cols-5"}`}>
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <p className="text-xs font-medium text-muted-foreground">
              {agentMode ? "Total Exceptions" : "Items Requiring Attention"}
            </p>
          </div>
          <p className="text-2xl font-bold mt-1" data-testid="metric-open-exceptions">{openExceptions}</p>
          <p className="text-xs text-muted-foreground mt-1">Total Value: <span className="font-semibold text-foreground">{currentCurrency.code} {totalValue.toLocaleString()}</span></p>
        </Card>

        {agentMode && (
          <Card className="p-4 border-primary/30 bg-primary/5">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" />
              <p className="text-xs font-medium text-muted-foreground">AI Auto-Handled</p>
            </div>
            <p className="text-2xl font-bold mt-1 text-primary" data-testid="metric-ai-auto-resolved">{aiAutoResolvedCount}</p>
            <p className="text-xs text-muted-foreground mt-1">
              <span className="font-semibold text-primary">{hitlExceptions.length}</span> need human review
            </p>
          </Card>
        )}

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

      {agentMode ? (
        <div className="flex gap-4" style={{ height: "calc(100vh - 340px)" }} data-testid="agent-mode-layout">
          <div className="flex-1 min-w-0 overflow-hidden" style={{ flex: "7 1 0%" }}>
            <Card className="h-full flex flex-col overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 border-b bg-amber-50/50 dark:bg-amber-950/20">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <h3 className="text-sm font-semibold">Human Intervention Needed</h3>
                <Badge variant="outline" className="text-xs ml-auto">{hitlExceptions.length} items</Badge>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent side="left" className="max-w-[280px]">
                    <p className="text-xs">Items where AI confidence is below the {AI_CONFIDENCE_THRESHOLD}% threshold. These require manual review and resolution by an AP specialist.</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <div className="flex-1 overflow-auto">
                <ExceptionsTable 
                  exceptions={hitlExceptions}
                  onResolve={handleResolve}
                  onReassign={handleReassign}
                />
              </div>
            </Card>
          </div>

          <div className="flex-shrink-0" style={{ flex: "3 1 0%" }}>
            <Card className="h-full flex flex-col overflow-hidden">
              <LiveAgentFeed isActive={agentMode} />
            </Card>
          </div>
        </div>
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
