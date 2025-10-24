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

export default function TaxCodes() {
  const mockTaxCodes = [
    { code: "VAT-STD", description: "Standard VAT Rate", rate: "20.00%", jurisdiction: "UK", glAccount: "2300", status: "Active" },
    { code: "VAT-RED", description: "Reduced VAT Rate", rate: "5.00%", jurisdiction: "UK", glAccount: "2301", status: "Active" },
    { code: "VAT-ZERO", description: "Zero VAT Rate", rate: "0.00%", jurisdiction: "UK", glAccount: "2302", status: "Active" },
    { code: "VAT-EX", description: "VAT Exempt", rate: "0.00%", jurisdiction: "UK", glAccount: "2303", status: "Active" },
    { code: "US-SALES", description: "US Sales Tax", rate: "8.50%", jurisdiction: "California", glAccount: "2310", status: "Active" },
    { code: "GST-STD", description: "Goods and Services Tax", rate: "10.00%", jurisdiction: "Australia", glAccount: "2320", status: "Active" },
    { code: "HST-ON", description: "Harmonized Sales Tax", rate: "13.00%", jurisdiction: "Ontario", glAccount: "2330", status: "Active" },
  ];

  return (
    <div className="space-y-6" data-testid="page-tax-codes">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Tax Codes</h1>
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
          <Button size="sm" data-testid="button-add-tax-code">
            <Plus className="h-4 w-4 mr-2" />
            Add Tax Code
          </Button>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search tax codes..." 
            className="pl-9 h-9"
            data-testid="input-search-tax-codes"
          />
        </div>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-medium">Tax Code</TableHead>
              <TableHead className="font-medium">Description</TableHead>
              <TableHead className="font-medium text-right">Tax Rate</TableHead>
              <TableHead className="font-medium">Jurisdiction</TableHead>
              <TableHead className="font-medium">GL Account</TableHead>
              <TableHead className="font-medium">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockTaxCodes.map((taxCode) => (
              <TableRow key={taxCode.code} className="hover-elevate cursor-pointer" data-testid={`row-tax-code-${taxCode.code}`}>
                <TableCell className="font-mono text-sm font-medium">{taxCode.code}</TableCell>
                <TableCell className="font-medium">{taxCode.description}</TableCell>
                <TableCell className="text-right font-mono">{taxCode.rate}</TableCell>
                <TableCell className="text-sm">{taxCode.jurisdiction}</TableCell>
                <TableCell className="font-mono text-sm text-muted-foreground">{taxCode.glAccount}</TableCell>
                <TableCell>
                  <Badge variant={taxCode.status === "Active" ? "default" : "secondary"}>
                    {taxCode.status}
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
