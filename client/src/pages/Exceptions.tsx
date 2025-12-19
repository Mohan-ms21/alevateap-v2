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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AlertTriangle, Search, ExternalLink, FileCheck, CheckCircle } from "lucide-react";
import { useLocation } from "wouter";

const RESOLUTION_OPTIONS = [
  { id: "match_manually", label: "Match Manually", description: "Manually match invoice to PO or GR" },
  { id: "create_po", label: "Create Purchase Order", description: "Create a new PO for this invoice" },
  { id: "adjust_price", label: "Accept Price Difference", description: "Accept the price variance and proceed" },
  { id: "request_credit", label: "Request Credit Note", description: "Request vendor to issue credit note" },
  { id: "escalate", label: "Escalate to Manager", description: "Send to supervisor for review" },
  { id: "mark_duplicate", label: "Mark as Duplicate", description: "Flag invoice as duplicate and close" },
  { id: "reject", label: "Reject Invoice", description: "Reject and return to vendor" },
  { id: "other", label: "Other Resolution", description: "Custom resolution with notes" },
];

export default function Exceptions() {
  const [, navigate] = useLocation();
  const [resolveDialogOpen, setResolveDialogOpen] = useState(false);
  const [selectedException, setSelectedException] = useState<string | null>(null);
  const [selectedResolution, setSelectedResolution] = useState("match_manually");
  const [resolutionNotes, setResolutionNotes] = useState("");

  const mockExceptions = [
    { id: "EXC-001", invoice: "INV-2024-1240", vendor: "Office Supplies Co.", type: "Missing PO", severity: "High", assignedTo: "Mohan", daysOpen: 2 },
    { id: "EXC-002", invoice: "INV-2024-1241", vendor: "Tech Solutions Inc.", type: "Price Mismatch", severity: "Medium", assignedTo: "Sarah Johnson", daysOpen: 5 },
    { id: "EXC-003", invoice: "INV-2024-1242", vendor: "Cloud Services", type: "Duplicate Invoice", severity: "High", assignedTo: "Mohan", daysOpen: 1 },
    { id: "EXC-004", invoice: "INV-2024-1243", vendor: "Marketing Agency", type: "Missing Approval", severity: "Medium", assignedTo: "Mike Chen", daysOpen: 3 },
    { id: "EXC-005", invoice: "INV-2024-1244", vendor: "Consulting Partners", type: "Quantity Mismatch", severity: "Low", assignedTo: "Emma Wilson", daysOpen: 7 },
  ];

  const handleResolveClick = (exceptionId: string) => {
    setSelectedException(exceptionId);
    setSelectedResolution("match_manually");
    setResolutionNotes("");
    setResolveDialogOpen(true);
  };

  const handleSubmitResolution = () => {
    console.log("Resolved:", selectedException, "Resolution:", selectedResolution, "Notes:", resolutionNotes);
    setResolveDialogOpen(false);
  };

  return (
    <div className="space-y-6" data-testid="page-exceptions">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Exceptions</h1>
          <p className="text-muted-foreground mt-0.5 text-sm">Resolve invoice processing exceptions</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            <p className="text-xs font-medium text-muted-foreground">Open Exceptions</p>
          </div>
          <p className="text-2xl font-bold mt-1" data-testid="metric-open-exceptions">5</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">High Severity</p>
          <p className="text-2xl font-bold mt-1 text-destructive" data-testid="metric-high-severity">2</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Avg Resolution Time</p>
          <p className="text-2xl font-bold mt-1" data-testid="metric-avg-resolution">3.6 days</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Resolved Today</p>
          <p className="text-2xl font-bold mt-1" data-testid="metric-resolved-today">8</p>
        </Card>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search exceptions..." 
            className="pl-9 h-9"
            data-testid="input-search-exceptions"
          />
        </div>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-medium">Exception ID</TableHead>
              <TableHead className="font-medium">Invoice</TableHead>
              <TableHead className="font-medium">Vendor</TableHead>
              <TableHead className="font-medium">Exception Type</TableHead>
              <TableHead className="font-medium">Severity</TableHead>
              <TableHead className="font-medium">Assigned To</TableHead>
              <TableHead className="font-medium text-right">Days Open</TableHead>
              <TableHead className="font-medium text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockExceptions.map((exception) => (
              <TableRow key={exception.id} className="hover-elevate" data-testid={`row-exception-${exception.id}`}>
                <TableCell className="font-mono text-sm">{exception.id}</TableCell>
                <TableCell className="font-mono text-sm">{exception.invoice}</TableCell>
                <TableCell>{exception.vendor}</TableCell>
                <TableCell>{exception.type}</TableCell>
                <TableCell>
                  <Badge variant={
                    exception.severity === "High" ? "destructive" : 
                    exception.severity === "Medium" ? "outline" : 
                    "secondary"
                  }>
                    {exception.severity}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm">{exception.assignedTo}</TableCell>
                <TableCell className="text-right text-sm text-muted-foreground">{exception.daysOpen}</TableCell>
                <TableCell className="text-right">
                  <div className="flex gap-1 justify-end">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => navigate(`/invoices/${exception.invoice}`)}
                      data-testid={`button-open-${exception.id}`}
                    >
                      <ExternalLink className="h-3 w-3 mr-1" />
                      Open
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleResolveClick(exception.id)}
                      data-testid={`button-resolve-${exception.id}`}
                    >
                      <FileCheck className="h-3 w-3 mr-1" />
                      Resolve
                    </Button>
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
            <DialogTitle>Resolve Exception</DialogTitle>
            <DialogDescription>
              Select a resolution action for {selectedException}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="space-y-3">
              <Label>Resolution Action</Label>
              <RadioGroup value={selectedResolution} onValueChange={setSelectedResolution}>
                {RESOLUTION_OPTIONS.map((option) => (
                  <label
                    key={option.id}
                    htmlFor={`resolution-${option.id}`}
                    className={`flex items-start space-x-3 p-3 rounded-md border cursor-pointer hover-elevate ${
                      selectedResolution === option.id ? "border-foreground bg-muted/50" : "border-border"
                    }`}
                    data-testid={`radio-resolution-${option.id}`}
                  >
                    <RadioGroupItem value={option.id} id={`resolution-${option.id}`} className="mt-0.5" />
                    <div className="flex-1">
                      <span className="font-medium">{option.label}</span>
                      <p className="text-xs text-muted-foreground mt-0.5">{option.description}</p>
                    </div>
                  </label>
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
              onClick={handleSubmitResolution}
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
