import { useState } from "react";
import ExceptionsTable, { Exception } from "@/components/ExceptionsTable";
import { Card } from "@/components/ui/card";
import DiscountCallout from "@/components/DiscountCallout";
import { AlertTriangle, UserX } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Exceptions() {
  const { toast } = useToast();
  const [exceptions, setExceptions] = useState<Exception[]>([
    { 
      id: "EXC-240-001", 
      invoice: "INV-2024-1240", 
      vendor: "Office Supplies Co.", 
      type: "Missing PO", 
      severity: "High", 
      assignedTo: "Mohan", 
      daysOpen: 2,
      amount: 4850,
      amountFormatted: "$4,850.00",
      category: "Compliance"
    },
    { 
      id: "EXC-240-002", 
      invoice: "INV-2024-1240", 
      vendor: "Office Supplies Co.", 
      type: "Price Mismatch", 
      severity: "Medium", 
      assignedTo: "Sarah Johnson", 
      daysOpen: 2,
      amount: 4850,
      amountFormatted: "$4,850.00",
      category: "Matching"
    },
    { 
      id: "EXC-240-003", 
      invoice: "INV-2024-1240", 
      vendor: "Office Supplies Co.", 
      type: "Tax Discrepancy", 
      severity: "Low", 
      assignedTo: null,
      daysOpen: 2,
      amount: 4850,
      amountFormatted: "$4,850.00",
      category: "Tax"
    },
    { 
      id: "EXC-241-001", 
      invoice: "INV-2024-1241", 
      vendor: "Tech Solutions Inc.", 
      type: "Price Mismatch", 
      severity: "Medium", 
      assignedTo: "Sarah Johnson", 
      daysOpen: 5,
      amount: 12400,
      amountFormatted: "$12,400.00",
      category: "Matching",
      returnedToAP: true
    },
    { 
      id: "EXC-241-002", 
      invoice: "INV-2024-1241", 
      vendor: "Tech Solutions Inc.", 
      type: "Missing Approval", 
      severity: "High", 
      assignedTo: "Mike Chen", 
      daysOpen: 5,
      amount: 12400,
      amountFormatted: "$12,400.00",
      category: "Workflow",
      returnedToAP: true
    },
    { 
      id: "EXC-242-001", 
      invoice: "INV-2024-1242", 
      vendor: "Cloud Services", 
      type: "Duplicate Invoice", 
      severity: "High", 
      assignedTo: null,
      daysOpen: 1,
      amount: 8200,
      amountFormatted: "$8,200.00",
      category: "Fraud Prevention"
    },
    { 
      id: "EXC-243-001", 
      invoice: "INV-2024-1243", 
      vendor: "Marketing Agency", 
      type: "Missing Approval", 
      severity: "Medium", 
      assignedTo: "Mike Chen", 
      daysOpen: 3,
      amount: 5200,
      amountFormatted: "$5,200.00",
      category: "Workflow",
      returnedToAP: true
    },
    { 
      id: "EXC-244-001", 
      invoice: "INV-2024-1244", 
      vendor: "Consulting Partners", 
      type: "Quantity Mismatch", 
      severity: "Low", 
      assignedTo: null,
      daysOpen: 7,
      amount: 15600,
      amountFormatted: "$15,600.00",
      category: "Matching"
    },
    { 
      id: "EXC-244-002", 
      invoice: "INV-2024-1244", 
      vendor: "Consulting Partners", 
      type: "Price Mismatch", 
      severity: "Medium", 
      assignedTo: "Lisa Park", 
      daysOpen: 7,
      amount: 15600,
      amountFormatted: "$15,600.00",
      category: "Matching"
    },
    { 
      id: "EXC-245-001", 
      invoice: "INV-2024-1245", 
      vendor: "Industrial Equipment", 
      type: "Tax Discrepancy", 
      severity: "Medium", 
      assignedTo: "Lisa Park", 
      daysOpen: 4,
      amount: 24500,
      amountFormatted: "$24,500.00",
      category: "Tax",
      postingError: true
    },
    { 
      id: "EXC-245-002", 
      invoice: "INV-2024-1245", 
      vendor: "Industrial Equipment", 
      type: "Missing PO", 
      severity: "High", 
      assignedTo: "Mohan", 
      daysOpen: 4,
      amount: 24500,
      amountFormatted: "$24,500.00",
      category: "Compliance",
      postingError: true
    },
    { 
      id: "EXC-246-001", 
      invoice: "INV-2024-1246", 
      vendor: "Logistics Partners", 
      type: "Missing PO", 
      severity: "High", 
      assignedTo: null,
      daysOpen: 1,
      amount: 3750,
      amountFormatted: "$3,750.00",
      category: "Compliance"
    },
    { 
      id: "EXC-247-001", 
      invoice: "INV-2024-1247", 
      vendor: "Software Vendors Inc.", 
      type: "Price Mismatch", 
      severity: "Low", 
      assignedTo: "David Lee", 
      daysOpen: 6,
      amount: 1299,
      amountFormatted: "$1,299.00",
      category: "Matching",
      postingError: true
    },
    { 
      id: "EXC-247-002", 
      invoice: "INV-2024-1247", 
      vendor: "Software Vendors Inc.", 
      type: "Duplicate Invoice", 
      severity: "High", 
      assignedTo: "David Lee", 
      daysOpen: 6,
      amount: 1299,
      amountFormatted: "$1,299.00",
      category: "Fraud Prevention",
      postingError: true
    },
    { 
      id: "EXC-248-001", 
      invoice: "INV-2024-1248", 
      vendor: "Global Supplies Ltd.", 
      type: "Quantity Mismatch", 
      severity: "Medium", 
      assignedTo: "Emma Wilson", 
      daysOpen: 3,
      amount: 8750,
      amountFormatted: "$8,750.00",
      category: "Matching"
    },
    { 
      id: "EXC-248-002", 
      invoice: "INV-2024-1248", 
      vendor: "Global Supplies Ltd.", 
      type: "Missing Approval", 
      severity: "Low", 
      assignedTo: null,
      daysOpen: 3,
      amount: 8750,
      amountFormatted: "$8,750.00",
      category: "Workflow"
    },
  ]);

  const openExceptions = exceptions.length;
  const highSeverity = exceptions.filter(e => e.severity === "High").length;
  const unassignedCount = exceptions.filter(e => !e.assignedTo).length;
  const avgDaysOpen = (exceptions.reduce((sum, e) => sum + e.daysOpen, 0) / exceptions.length).toFixed(1);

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
    <div className="space-y-6" data-testid="page-exceptions">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Exceptions</h1>
          <p className="text-muted-foreground mt-0.5 text-sm">Resolve invoice processing exceptions</p>
        </div>
      </div>

      <DiscountCallout />

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            <p className="text-xs font-medium text-muted-foreground">Open Exceptions</p>
          </div>
          <p className="text-2xl font-bold mt-1" data-testid="metric-open-exceptions">{openExceptions}</p>
        </Card>
        <Card className={`p-4 ${unassignedCount > 0 ? "border-destructive bg-destructive/5" : ""}`}>
          <div className="flex items-center gap-2">
            <UserX className={`h-4 w-4 ${unassignedCount > 0 ? "text-destructive" : "text-muted-foreground"}`} />
            <p className="text-xs font-medium text-muted-foreground">Unassigned</p>
          </div>
          <p className={`text-2xl font-bold mt-1 ${unassignedCount > 0 ? "text-destructive" : ""}`} data-testid="metric-unassigned">{unassignedCount}</p>
          {unassignedCount > 0 && (
            <p className="text-xs text-destructive mt-1">Requires attention</p>
          )}
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">High Severity</p>
          <p className="text-2xl font-bold mt-1 text-destructive" data-testid="metric-high-severity">{highSeverity}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Avg Resolution Time</p>
          <p className="text-2xl font-bold mt-1" data-testid="metric-avg-resolution">{avgDaysOpen} days</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Resolved Today</p>
          <p className="text-2xl font-bold mt-1" data-testid="metric-resolved-today">8</p>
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
