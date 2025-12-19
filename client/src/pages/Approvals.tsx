import { useState } from "react";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle, XCircle, Search, ExternalLink, MoreVertical, FileCheck } from "lucide-react";
import { useLocation } from "wouter";

const RESOLUTION_OPTIONS = [
  { id: "approve", label: "Approve Invoice", description: "Approve the invoice for payment processing" },
  { id: "approve_with_changes", label: "Approve with Changes", description: "Approve after making modifications to the invoice" },
  { id: "escalate", label: "Escalate to Manager", description: "Send to higher authority for approval" },
  { id: "request_info", label: "Request More Information", description: "Ask requester for additional details" },
  { id: "reject", label: "Reject Invoice", description: "Decline the invoice with reason" },
  { id: "hold", label: "Put on Hold", description: "Temporarily pause processing" },
];

export default function Approvals() {
  const [, navigate] = useLocation();
  const [resolveDialogOpen, setResolveDialogOpen] = useState(false);
  const [selectedApproval, setSelectedApproval] = useState<string | null>(null);
  const [selectedResolution, setSelectedResolution] = useState("approve");
  const [resolutionNotes, setResolutionNotes] = useState("");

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
                  <div className="flex gap-1 justify-end">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => navigate(`/invoices/${approval.invoice}`)}
                      data-testid={`button-open-${approval.id}`}
                    >
                      <ExternalLink className="h-3 w-3 mr-1" />
                      Open
                    </Button>
                    {approval.status === "Pending" && (
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => {
                          setSelectedApproval(approval.id);
                          setSelectedResolution("approve");
                          setResolutionNotes("");
                          setResolveDialogOpen(true);
                        }}
                        data-testid={`button-resolve-${approval.id}`}
                      >
                        <FileCheck className="h-3 w-3 mr-1" />
                        Resolve
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={resolveDialogOpen} onOpenChange={setResolveDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Resolve Approval</DialogTitle>
            <DialogDescription>
              Select a resolution action for {selectedApproval}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="space-y-3">
              <Label>Resolution Action</Label>
              <RadioGroup value={selectedResolution} onValueChange={setSelectedResolution}>
                {RESOLUTION_OPTIONS.map((option) => (
                  <div
                    key={option.id}
                    className={`flex items-start space-x-3 p-3 rounded-md border cursor-pointer hover-elevate ${
                      selectedResolution === option.id ? "border-foreground bg-muted/50" : "border-border"
                    }`}
                    onClick={() => setSelectedResolution(option.id)}
                  >
                    <RadioGroupItem value={option.id} id={option.id} className="mt-0.5" />
                    <div className="flex-1">
                      <Label htmlFor={option.id} className="font-medium cursor-pointer">
                        {option.label}
                      </Label>
                      <p className="text-xs text-muted-foreground mt-0.5">{option.description}</p>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea
                id="notes"
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                placeholder="Add any additional notes or comments..."
                className="resize-none"
                rows={3}
                data-testid="textarea-resolution-notes"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResolveDialogOpen(false)} data-testid="button-cancel-resolve">
              Cancel
            </Button>
            <Button 
              onClick={() => {
                setResolveDialogOpen(false);
              }}
              data-testid="button-submit-resolve"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Submit Resolution
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
