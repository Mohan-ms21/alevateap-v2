import ExceptionsTable, { Exception } from "@/components/ExceptionsTable";
import { Card } from "@/components/ui/card";
import DiscountCallout from "@/components/DiscountCallout";
import { AlertTriangle } from "lucide-react";

export default function Exceptions() {
  const mockExceptions: Exception[] = [
    { 
      id: "EXC-001", 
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
      id: "EXC-002", 
      invoice: "INV-2024-1241", 
      vendor: "Tech Solutions Inc.", 
      type: "Price Mismatch", 
      severity: "Medium", 
      assignedTo: "Sarah Johnson", 
      daysOpen: 5,
      amount: 12400,
      amountFormatted: "$12,400.00",
      category: "Matching"
    },
    { 
      id: "EXC-003", 
      invoice: "INV-2024-1242", 
      vendor: "Cloud Services", 
      type: "Duplicate Invoice", 
      severity: "High", 
      assignedTo: "Mohan", 
      daysOpen: 1,
      amount: 8200,
      amountFormatted: "$8,200.00",
      category: "Fraud Prevention"
    },
    { 
      id: "EXC-004", 
      invoice: "INV-2024-1243", 
      vendor: "Marketing Agency", 
      type: "Missing Approval", 
      severity: "Medium", 
      assignedTo: "Mike Chen", 
      daysOpen: 3,
      amount: 5200,
      amountFormatted: "$5,200.00",
      category: "Workflow"
    },
    { 
      id: "EXC-005", 
      invoice: "INV-2024-1244", 
      vendor: "Consulting Partners", 
      type: "Quantity Mismatch", 
      severity: "Low", 
      assignedTo: "Emma Wilson", 
      daysOpen: 7,
      amount: 15600,
      amountFormatted: "$15,600.00",
      category: "Matching"
    },
    { 
      id: "EXC-006", 
      invoice: "INV-2024-1245", 
      vendor: "Industrial Equipment", 
      type: "Tax Discrepancy", 
      severity: "Medium", 
      assignedTo: "Lisa Park", 
      daysOpen: 4,
      amount: 24500,
      amountFormatted: "$24,500.00",
      category: "Tax"
    },
    { 
      id: "EXC-007", 
      invoice: "INV-2024-1246", 
      vendor: "Logistics Partners", 
      type: "Missing PO", 
      severity: "High", 
      assignedTo: "Robert Kim", 
      daysOpen: 1,
      amount: 3750,
      amountFormatted: "$3,750.00",
      category: "Compliance"
    },
    { 
      id: "EXC-008", 
      invoice: "INV-2024-1247", 
      vendor: "Software Vendors Inc.", 
      type: "Price Mismatch", 
      severity: "Low", 
      assignedTo: "David Lee", 
      daysOpen: 6,
      amount: 1299,
      amountFormatted: "$1,299.00",
      category: "Matching"
    },
  ];

  const openExceptions = mockExceptions.length;
  const highSeverity = mockExceptions.filter(e => e.severity === "High").length;
  const avgDaysOpen = (mockExceptions.reduce((sum, e) => sum + e.daysOpen, 0) / mockExceptions.length).toFixed(1);

  const handleResolve = (id: string, resolution: string, notes: string) => {
    console.log("Resolved:", id, "Resolution:", resolution, "Notes:", notes);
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

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            <p className="text-xs font-medium text-muted-foreground">Open Exceptions</p>
          </div>
          <p className="text-2xl font-bold mt-1" data-testid="metric-open-exceptions">{openExceptions}</p>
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
        exceptions={mockExceptions}
        onResolve={handleResolve}
      />
    </div>
  );
}
