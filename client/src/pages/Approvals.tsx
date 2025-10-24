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
import { Card } from "@/components/ui/card";
import { CheckCircle, XCircle, Search } from "lucide-react";

export default function Approvals() {
  const mockApprovals = [
    { id: "APR-001", invoice: "INV-2024-1234", vendor: "Office Supplies Co.", amount: "$2,450.00", requester: "John Smith", status: "Pending", priority: "High" },
    { id: "APR-002", invoice: "INV-2024-1235", vendor: "Tech Solutions Inc.", amount: "$15,600.00", requester: "Sarah Johnson", status: "Pending", priority: "High" },
    { id: "APR-003", invoice: "INV-2024-1236", vendor: "Consulting Partners", amount: "$8,900.00", requester: "Mike Chen", status: "Approved", priority: "Medium" },
    { id: "APR-004", invoice: "INV-2024-1237", vendor: "Cloud Services Ltd.", amount: "$1,299.00", requester: "Emma Wilson", status: "Pending", priority: "Low" },
    { id: "APR-005", invoice: "INV-2024-1238", vendor: "Marketing Agency", amount: "$5,200.00", requester: "David Lee", status: "Rejected", priority: "Medium" },
  ];

  return (
    <div className="space-y-6" data-testid="page-approvals">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Approvals</h1>
          <p className="text-muted-foreground mt-0.5 text-sm">Review and approve pending invoices</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Pending Approvals</p>
          <p className="text-2xl font-bold mt-1" data-testid="metric-pending-approvals">3</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Approved Today</p>
          <p className="text-2xl font-bold mt-1" data-testid="metric-approved-today">12</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Total Value Pending</p>
          <p className="text-2xl font-bold mt-1" data-testid="metric-value-pending">$27,249</p>
        </Card>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search approvals..." 
            className="pl-9 h-9"
            data-testid="input-search-approvals"
          />
        </div>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-medium">Approval ID</TableHead>
              <TableHead className="font-medium">Invoice</TableHead>
              <TableHead className="font-medium">Vendor</TableHead>
              <TableHead className="font-medium text-right">Amount</TableHead>
              <TableHead className="font-medium">Requester</TableHead>
              <TableHead className="font-medium">Priority</TableHead>
              <TableHead className="font-medium">Status</TableHead>
              <TableHead className="font-medium text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockApprovals.map((approval) => (
              <TableRow key={approval.id} className="hover-elevate" data-testid={`row-approval-${approval.id}`}>
                <TableCell className="font-mono text-sm">{approval.id}</TableCell>
                <TableCell className="font-mono text-sm">{approval.invoice}</TableCell>
                <TableCell>{approval.vendor}</TableCell>
                <TableCell className="text-right font-mono">{approval.amount}</TableCell>
                <TableCell className="text-sm">{approval.requester}</TableCell>
                <TableCell>
                  <Badge variant={
                    approval.priority === "High" ? "destructive" : 
                    approval.priority === "Medium" ? "outline" : 
                    "secondary"
                  }>
                    {approval.priority}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={
                    approval.status === "Pending" ? "outline" : 
                    approval.status === "Approved" ? "default" : 
                    "destructive"
                  }>
                    {approval.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  {approval.status === "Pending" && (
                    <div className="flex gap-1 justify-end">
                      <Button size="sm" variant="outline" data-testid={`button-approve-${approval.id}`}>
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Approve
                      </Button>
                      <Button size="sm" variant="outline" data-testid={`button-reject-${approval.id}`}>
                        <XCircle className="h-3 w-3 mr-1" />
                        Reject
                      </Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
