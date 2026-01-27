import { useState, useMemo } from "react";
import ExceptionsTable, { Exception } from "@/components/ExceptionsTable";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import DiscountCallout from "@/components/DiscountCallout";
import { AlertTriangle, UserX, Clock, Timer, CheckCircle, Globe, Building2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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

export default function Exceptions() {
  const { toast } = useToast();
  const [selectedScope, setSelectedScope] = useState("global");
  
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
      entityId: "US-100"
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
      entityId: "US-100"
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
      entityId: "US-100"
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
      entityId: "CA-100"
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
      entityId: "CA-100"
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
      entityId: "DE-100"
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
      entityId: "DE-100"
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
      entityId: "US-100"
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
      entityId: "US-100"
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
      entityId: "CA-100"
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
      entityId: "CA-100"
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
      entityId: "DE-100"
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
      entityId: "US-100"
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
      entityId: "US-100"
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
      entityId: "DE-100"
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
      entityId: "DE-100"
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
  
  const today = new Date();
  const slaDaysThreshold = 3;
  const slaBreachRisk = filteredExceptions.filter(e => {
    const dueDate = new Date(e.dueDate);
    const daysUntilDue = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilDue <= slaDaysThreshold;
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
          <p className="text-muted-foreground mt-0.5 text-sm">Manage and resolve all invoice blocks, data validation issues, and ERP posting errors.</p>
        </div>
        <div className="flex items-center gap-2">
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

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <p className="text-xs font-medium text-muted-foreground">Items Requiring Attention</p>
          </div>
          <p className="text-2xl font-bold mt-1" data-testid="metric-open-exceptions">{openExceptions}</p>
          <p className="text-xs text-muted-foreground mt-1">Total Value: <span className="font-semibold text-foreground">{currentCurrency.code} {totalValue.toLocaleString()}</span></p>
        </Card>
        <Card className={`p-4 ${slaBreachRisk > 0 ? "border-destructive bg-destructive/5" : ""}`}>
          <div className="flex items-center gap-2">
            <Clock className={`h-4 w-4 ${slaBreachRisk > 0 ? "text-destructive" : "text-muted-foreground"}`} />
            <p className="text-xs font-medium text-muted-foreground">SLA Breach Risk</p>
          </div>
          <p className={`text-2xl font-bold mt-1 ${slaBreachRisk > 0 ? "text-destructive" : ""}`} data-testid="metric-sla-breach-risk">{slaBreachRisk}</p>
          <p className="text-xs text-muted-foreground mt-1">Due within 3 days</p>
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

      <ExceptionsTable 
        exceptions={filteredExceptions}
        onResolve={handleResolve}
        onReassign={handleReassign}
      />
    </div>
  );
}
