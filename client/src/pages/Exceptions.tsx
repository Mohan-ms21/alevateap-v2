import { useState } from "react";
import ExceptionsTable, { Exception } from "@/components/ExceptionsTable";
import { Card } from "@/components/ui/card";
import DiscountCallout from "@/components/DiscountCallout";
import { AlertTriangle, UserX, Clock, DollarSign, Timer, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Exceptions() {
  const { toast } = useToast();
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
      dueDate: "2026-01-29"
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
      dueDate: "2026-01-29"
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
      dueDate: "2026-01-31"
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
      returnedToAP: true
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
      returnedToAP: true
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
      dueDate: "2026-02-05"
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
      returnedToAP: true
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
      dueDate: "2026-01-25"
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
      dueDate: "2026-01-25"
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
      postingError: true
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
      postingError: true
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
      dueDate: "2026-02-10"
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
      postingError: true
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
      postingError: true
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
      dueDate: "2026-01-30"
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
      dueDate: "2026-01-30"
    },
  ]);

  const openExceptions = exceptions.length;
  const totalValue = exceptions.reduce((sum, e) => sum + e.amount, 0);
  const unassignedCount = exceptions.filter(e => !e.assignedTo).length;
  const avgDaysOpen = (exceptions.reduce((sum, e) => sum + e.daysOpen, 0) / exceptions.length).toFixed(1);
  
  const today = new Date();
  const slaDaysThreshold = 3;
  const slaBreachRisk = exceptions.filter(e => {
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
      </div>

      <DiscountCallout />

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <p className="text-xs font-medium text-muted-foreground">Items Requiring Attention</p>
          </div>
          <p className="text-2xl font-bold mt-1" data-testid="metric-open-exceptions">{openExceptions}</p>
          <div className="flex items-center gap-1 mt-1">
            <DollarSign className="h-3 w-3 text-muted-foreground" />
            <p className="text-xs text-muted-foreground">Total Value: <span className="font-semibold text-foreground">${totalValue.toLocaleString()}</span></p>
          </div>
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
            <p className="text-xs text-amber-600 mt-1">Free grab queue</p>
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
        exceptions={exceptions}
        onResolve={handleResolve}
        onReassign={handleReassign}
      />
    </div>
  );
}
