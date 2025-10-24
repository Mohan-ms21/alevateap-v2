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

export default function ChartOfAccounts() {
  const mockAccounts = [
    { code: "1000", name: "Cash and Cash Equivalents", type: "Asset", category: "Current Assets", status: "Active" },
    { code: "1200", name: "Accounts Receivable", type: "Asset", category: "Current Assets", status: "Active" },
    { code: "2000", name: "Accounts Payable", type: "Liability", category: "Current Liabilities", status: "Active" },
    { code: "5000", name: "Cost of Goods Sold", type: "Expense", category: "Operating Expenses", status: "Active" },
    { code: "6000", name: "Operating Expenses", type: "Expense", category: "Operating Expenses", status: "Active" },
    { code: "6100", name: "Salaries and Wages", type: "Expense", category: "Operating Expenses", status: "Active" },
    { code: "6200", name: "Rent Expense", type: "Expense", category: "Operating Expenses", status: "Active" },
    { code: "6500", name: "IT Services", type: "Expense", category: "Operating Expenses", status: "Active" },
    { code: "6600", name: "Marketing and Advertising", type: "Expense", category: "Operating Expenses", status: "Active" },
    { code: "7000", name: "Professional Services", type: "Expense", category: "Operating Expenses", status: "Active" },
  ];

  return (
    <div className="space-y-6" data-testid="page-chart-of-accounts">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Chart of Accounts</h1>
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
          <Button size="sm" data-testid="button-add-account">
            <Plus className="h-4 w-4 mr-2" />
            Add Account
          </Button>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search accounts..." 
            className="pl-9 h-9"
            data-testid="input-search-accounts"
          />
        </div>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-medium">Account Code</TableHead>
              <TableHead className="font-medium">Account Name</TableHead>
              <TableHead className="font-medium">Type</TableHead>
              <TableHead className="font-medium">Category</TableHead>
              <TableHead className="font-medium">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockAccounts.map((account) => (
              <TableRow key={account.code} className="hover-elevate cursor-pointer" data-testid={`row-account-${account.code}`}>
                <TableCell className="font-mono text-sm font-medium">{account.code}</TableCell>
                <TableCell className="font-medium">{account.name}</TableCell>
                <TableCell>
                  <Badge variant="outline">{account.type}</Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">{account.category}</TableCell>
                <TableCell>
                  <Badge variant={account.status === "Active" ? "default" : "secondary"}>
                    {account.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
