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

export default function PurchaseOrders() {
  const mockPOs = [
    { id: "PO-2024-1234", supplier: "Office Supplies Co.", date: "Mar 10, 2024", amount: "$5,200.00", status: "Open", itemCount: 12, matched: 8 },
    { id: "PO-2024-1235", supplier: "Tech Solutions Inc.", date: "Mar 12, 2024", amount: "$15,600.00", status: "Partially Matched", itemCount: 5, matched: 3 },
    { id: "PO-2024-1236", supplier: "Cloud Services Ltd.", date: "Mar 15, 2024", amount: "$1,299.00", status: "Fully Matched", itemCount: 1, matched: 1 },
    { id: "PO-2024-1237", supplier: "Marketing Agency Pro", date: "Mar 18, 2024", amount: "$8,900.00", status: "Open", itemCount: 3, matched: 0 },
    { id: "PO-2024-1238", supplier: "Consulting Partners LLC", date: "Mar 20, 2024", amount: "$12,400.00", status: "Partially Matched", itemCount: 8, matched: 5 },
  ];

  return (
    <div className="space-y-6" data-testid="page-purchase-orders">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Purchase Orders</h1>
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
          <Button size="sm" data-testid="button-add-po">
            <Plus className="h-4 w-4 mr-2" />
            Create PO
          </Button>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search purchase orders..." 
            className="pl-9 h-9"
            data-testid="input-search-pos"
          />
        </div>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-medium">PO Number</TableHead>
              <TableHead className="font-medium">Supplier</TableHead>
              <TableHead className="font-medium">Date</TableHead>
              <TableHead className="font-medium text-right">Amount</TableHead>
              <TableHead className="font-medium">Status</TableHead>
              <TableHead className="font-medium text-right">Matched Items</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockPOs.map((po) => (
              <TableRow key={po.id} className="hover-elevate cursor-pointer" data-testid={`row-po-${po.id}`}>
                <TableCell className="font-mono text-sm font-medium">{po.id}</TableCell>
                <TableCell>{po.supplier}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{po.date}</TableCell>
                <TableCell className="text-right font-mono">{po.amount}</TableCell>
                <TableCell>
                  <Badge variant={
                    po.status === "Fully Matched" ? "default" : 
                    po.status === "Partially Matched" ? "outline" : 
                    "secondary"
                  }>
                    {po.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right text-sm text-muted-foreground">
                  {po.matched}/{po.itemCount}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
