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
import { Plus, Search, Download, Upload } from "lucide-react";

export default function Suppliers() {
  const mockSuppliers = [
    { id: "SUP-001", name: "Office Supplies Co.", contactEmail: "orders@officesupplies.com", status: "Active", totalSpend: "$125,400", invoiceCount: 234 },
    { id: "SUP-002", name: "Tech Solutions Inc.", contactEmail: "billing@techsolutions.com", status: "Active", totalSpend: "$456,780", invoiceCount: 89 },
    { id: "SUP-003", name: "Consulting Partners LLC", contactEmail: "ap@consultingpartners.com", status: "Active", totalSpend: "$234,500", invoiceCount: 45 },
    { id: "SUP-004", name: "Cloud Services Ltd.", contactEmail: "invoices@cloudservices.com", status: "Active", totalSpend: "$89,340", invoiceCount: 156 },
    { id: "SUP-005", name: "Marketing Agency Pro", contactEmail: "billing@marketingpro.com", status: "Active", totalSpend: "$178,900", invoiceCount: 67 },
    { id: "SUP-006", name: "Logistics Partners", contactEmail: "finance@logisticspartners.com", status: "Inactive", totalSpend: "$45,600", invoiceCount: 23 },
  ];

  return (
    <div className="space-y-6" data-testid="page-suppliers">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Suppliers</h1>
          <p className="text-muted-foreground mt-1">Master data loaded from ERP</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" data-testid="button-sync">
            <Upload className="h-4 w-4 mr-2" />
            Sync from ERP
          </Button>
          <Button variant="outline" size="sm" data-testid="button-export">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button size="sm" data-testid="button-add-supplier">
            <Plus className="h-4 w-4 mr-2" />
            Add Supplier
          </Button>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search suppliers..." 
            className="pl-9 h-9"
            data-testid="input-search-suppliers"
          />
        </div>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-medium">Supplier ID</TableHead>
              <TableHead className="font-medium">Supplier Name</TableHead>
              <TableHead className="font-medium">Contact Email</TableHead>
              <TableHead className="font-medium">Status</TableHead>
              <TableHead className="font-medium text-right">Total Spend</TableHead>
              <TableHead className="font-medium text-right">Invoice Count</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockSuppliers.map((supplier) => (
              <TableRow key={supplier.id} className="hover-elevate cursor-pointer" data-testid={`row-supplier-${supplier.id}`}>
                <TableCell className="font-mono text-sm">{supplier.id}</TableCell>
                <TableCell className="font-medium">{supplier.name}</TableCell>
                <TableCell className="text-sm">{supplier.contactEmail}</TableCell>
                <TableCell>
                  <Badge variant={supplier.status === "Active" ? "default" : "secondary"}>
                    {supplier.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-mono">{supplier.totalSpend}</TableCell>
                <TableCell className="text-right text-muted-foreground">{supplier.invoiceCount}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
