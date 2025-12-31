import { useMemo } from "react";
import ApprovalsTable, { Approval } from "@/components/ApprovalsTable";
import { Card } from "@/components/ui/card";
import DiscountCallout from "@/components/DiscountCallout";

// Helper to format date as "Mon DD, YYYY"
function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// Helper to get a date relative to today
function getRelativeDate(daysFromToday: number): Date {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return date;
}

export default function Approvals() {
  const mockApprovals: Approval[] = useMemo(() => [
    { 
      id: "APR-001", 
      invoice: "INV-2024-1234", 
      vendor: "Office Supplies Co.", 
      amount: 2450, 
      amountFormatted: "$2,450.00", 
      requester: "John Smith", 
      status: "Pending", 
      priority: "High",
      submittedDate: formatDate(getRelativeDate(-3)),
      dueDate: formatDate(getRelativeDate(0)), // Due today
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
      submittedDate: formatDate(getRelativeDate(-5)),
      dueDate: formatDate(getRelativeDate(-2)), // 2 days overdue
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
      submittedDate: formatDate(getRelativeDate(-7)),
      dueDate: formatDate(getRelativeDate(5)), // Due in 5 days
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
      submittedDate: formatDate(getRelativeDate(-2)),
      dueDate: formatDate(getRelativeDate(14)), // Due in 14 days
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
      submittedDate: formatDate(getRelativeDate(-10)),
      dueDate: formatDate(getRelativeDate(-5)), // 5 days overdue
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
      submittedDate: formatDate(getRelativeDate(-1)),
      dueDate: formatDate(getRelativeDate(2)), // Due in 2 days (urgent)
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
      submittedDate: formatDate(getRelativeDate(-4)),
      dueDate: formatDate(getRelativeDate(7)), // Due in 7 days
      department: "Supply Chain",
      costCenter: "CC-6001"
    },
    { 
      id: "APR-008", 
      invoice: "INV-2024-1241", 
      vendor: "Software Solutions", 
      amount: 4850, 
      amountFormatted: "$4,850.00", 
      requester: "Jennifer Adams", 
      status: "Pending", 
      priority: "High",
      submittedDate: formatDate(getRelativeDate(-6)),
      dueDate: formatDate(getRelativeDate(1)), // Due tomorrow
      department: "IT",
      costCenter: "CC-2003"
    },
    { 
      id: "APR-009", 
      invoice: "INV-2024-1242", 
      vendor: "Facilities Management", 
      amount: 12300, 
      amountFormatted: "$12,300.00", 
      requester: "Thomas Brown", 
      status: "Pending", 
      priority: "Medium",
      submittedDate: formatDate(getRelativeDate(-8)),
      dueDate: formatDate(getRelativeDate(-1)), // 1 day overdue
      department: "Facilities",
      costCenter: "CC-7001"
    },
    { 
      id: "APR-010", 
      invoice: "INV-2024-1243", 
      vendor: "HR Consulting Group", 
      amount: 6750, 
      amountFormatted: "$6,750.00", 
      requester: "Amanda White", 
      status: "Pending", 
      priority: "Low",
      submittedDate: formatDate(getRelativeDate(-3)),
      dueDate: formatDate(getRelativeDate(21)), // Due in 21 days
      department: "Human Resources",
      costCenter: "CC-8001"
    },
    { 
      id: "APR-011", 
      invoice: "INV-2024-1244", 
      vendor: "Legal Services LLP", 
      amount: 18500, 
      amountFormatted: "$18,500.00", 
      requester: "Michael Scott", 
      status: "Approved", 
      priority: "High",
      submittedDate: formatDate(getRelativeDate(-12)),
      dueDate: formatDate(getRelativeDate(3)), // Due in 3 days
      department: "Legal",
      costCenter: "CC-9001"
    },
    { 
      id: "APR-012", 
      invoice: "INV-2024-1245", 
      vendor: "Security Systems Inc.", 
      amount: 9200, 
      amountFormatted: "$9,200.00", 
      requester: "Patricia Garcia", 
      status: "Pending", 
      priority: "High",
      submittedDate: formatDate(getRelativeDate(-2)),
      dueDate: formatDate(getRelativeDate(-3)), // 3 days overdue
      department: "Security",
      costCenter: "CC-1002"
    },
  ], []);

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
