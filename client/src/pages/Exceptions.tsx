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
import { AlertTriangle, Search } from "lucide-react";

export default function Exceptions() {
  const mockExceptions = [
    { id: "EXC-001", invoice: "INV-2024-1240", vendor: "Office Supplies Co.", type: "Missing PO", severity: "High", assignedTo: "Mohan", daysOpen: 2 },
    { id: "EXC-002", invoice: "INV-2024-1241", vendor: "Tech Solutions Inc.", type: "Price Mismatch", severity: "Medium", assignedTo: "Sarah Johnson", daysOpen: 5 },
    { id: "EXC-003", invoice: "INV-2024-1242", vendor: "Cloud Services", type: "Duplicate Invoice", severity: "High", assignedTo: "Mohan", daysOpen: 1 },
    { id: "EXC-004", invoice: "INV-2024-1243", vendor: "Marketing Agency", type: "Missing Approval", severity: "Medium", assignedTo: "Mike Chen", daysOpen: 3 },
    { id: "EXC-005", invoice: "INV-2024-1244", vendor: "Consulting Partners", type: "Quantity Mismatch", severity: "Low", assignedTo: "Emma Wilson", daysOpen: 7 },
  ];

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
                  <Button size="sm" variant="outline" data-testid={`button-resolve-${exception.id}`}>
                    Resolve
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
