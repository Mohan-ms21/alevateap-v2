import ApprovalsTable, { Approval } from "@/components/ApprovalsTable";
import { Card } from "@/components/ui/card";
import DiscountCallout from "@/components/DiscountCallout";

export default function Approvals() {
  const mockApprovals: Approval[] = [
    { 
      id: "APR-001", 
      invoice: "INV-2024-1234", 
      vendor: "Office Supplies Co.", 
      amount: 2450, 
      amountFormatted: "$2,450.00", 
      requester: "John Smith", 
      status: "Pending", 
      priority: "High",
      submittedDate: "Dec 15, 2024",
      dueDate: "Dec 20, 2024",
      department: "Operations",
      costCenter: "CC-1001"
    },
    { 
      id: "APR-002", 
      invoice: "INV-2024-1235", 
      vendor: "Tech Solutions Inc.", 
      amount: 15600, 
      amountFormatted: "$15,600.00", 
      requester: "Sarah Johnson", 
      status: "Pending", 
      priority: "High",
      submittedDate: "Dec 14, 2024",
      dueDate: "Dec 19, 2024",
      department: "IT",
      costCenter: "CC-2001"
    },
    { 
      id: "APR-003", 
      invoice: "INV-2024-1236", 
      vendor: "Consulting Partners", 
      amount: 8900, 
      amountFormatted: "$8,900.00", 
      requester: "Mike Chen", 
      status: "Approved", 
      priority: "Medium",
      submittedDate: "Dec 13, 2024",
      dueDate: "Dec 18, 2024",
      department: "Finance",
      costCenter: "CC-3001"
    },
    { 
      id: "APR-004", 
      invoice: "INV-2024-1237", 
      vendor: "Cloud Services Ltd.", 
      amount: 1299, 
      amountFormatted: "$1,299.00", 
      requester: "Emma Wilson", 
      status: "Pending", 
      priority: "Low",
      submittedDate: "Dec 16, 2024",
      dueDate: "Dec 21, 2024",
      department: "IT",
      costCenter: "CC-2002"
    },
    { 
      id: "APR-005", 
      invoice: "INV-2024-1238", 
      vendor: "Marketing Agency", 
      amount: 5200, 
      amountFormatted: "$5,200.00", 
      requester: "David Lee", 
      status: "Rejected", 
      priority: "Medium",
      submittedDate: "Dec 12, 2024",
      dueDate: "Dec 17, 2024",
      department: "Marketing",
      costCenter: "CC-4001"
    },
    { 
      id: "APR-006", 
      invoice: "INV-2024-1239", 
      vendor: "Industrial Equipment Co.", 
      amount: 24500, 
      amountFormatted: "$24,500.00", 
      requester: "Lisa Park", 
      status: "Pending", 
      priority: "High",
      submittedDate: "Dec 17, 2024",
      dueDate: "Dec 22, 2024",
      department: "Manufacturing",
      costCenter: "CC-5001"
    },
    { 
      id: "APR-007", 
      invoice: "INV-2024-1240", 
      vendor: "Logistics Partners", 
      amount: 3750, 
      amountFormatted: "$3,750.00", 
      requester: "Robert Kim", 
      status: "Pending", 
      priority: "Medium",
      submittedDate: "Dec 18, 2024",
      dueDate: "Dec 23, 2024",
      department: "Supply Chain",
      costCenter: "CC-6001"
    },
  ];

  const pendingCount = mockApprovals.filter(a => a.status === "Pending").length;
  const approvedToday = mockApprovals.filter(a => a.status === "Approved").length;
  const totalPendingValue = mockApprovals
    .filter(a => a.status === "Pending")
    .reduce((sum, a) => sum + a.amount, 0);

  const handleApprove = (id: string) => {
    console.log("Approved:", id);
  };

  const handleReject = (id: string, reason: string, notes: string) => {
    console.log("Rejected:", id, "Reason:", reason, "Notes:", notes);
  };

  return (
    <div className="space-y-6" data-testid="page-approvals">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Approvals</h1>
          <p className="text-muted-foreground mt-0.5 text-sm">Review and approve pending invoices</p>
        </div>
      </div>

      <DiscountCallout />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Pending Approvals</p>
          <p className="text-2xl font-bold mt-1" data-testid="metric-pending-approvals">{pendingCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Approved Today</p>
          <p className="text-2xl font-bold mt-1" data-testid="metric-approved-today">{approvedToday}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Total Value Pending</p>
          <p className="text-2xl font-bold mt-1" data-testid="metric-value-pending">
            ${totalPendingValue.toLocaleString()}
          </p>
        </Card>
      </div>

      <ApprovalsTable 
        approvals={mockApprovals}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </div>
  );
}
