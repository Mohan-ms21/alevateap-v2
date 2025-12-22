import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import SettingsBreadcrumb from "@/components/SettingsBreadcrumb";
import { Search, Download, Upload, RefreshCw, Filter } from "lucide-react";

interface PaymentTerm {
  id: string;
  code: string;
  name: string;
  description: string;
  netDays: number;
  discountDays: number | null;
  discountPercent: number | null;
  status: "active" | "inactive";
}

const paymentTermsData: PaymentTerm[] = [
  { id: "1", code: "NET30", name: "Net 30", description: "Payment due in 30 days", netDays: 30, discountDays: null, discountPercent: null, status: "active" },
  { id: "2", code: "NET60", name: "Net 60", description: "Payment due in 60 days", netDays: 60, discountDays: null, discountPercent: null, status: "active" },
  { id: "3", code: "NET90", name: "Net 90", description: "Payment due in 90 days", netDays: 90, discountDays: null, discountPercent: null, status: "active" },
  { id: "4", code: "2/10NET30", name: "2/10 Net 30", description: "2% discount if paid in 10 days, otherwise net 30", netDays: 30, discountDays: 10, discountPercent: 2, status: "active" },
  { id: "5", code: "3/10NET45", name: "3/10 Net 45", description: "3% discount if paid in 10 days, otherwise net 45", netDays: 45, discountDays: 10, discountPercent: 3, status: "active" },
  { id: "6", code: "1/15NET30", name: "1/15 Net 30", description: "1% discount if paid in 15 days, otherwise net 30", netDays: 30, discountDays: 15, discountPercent: 1, status: "active" },
  { id: "7", code: "COD", name: "Cash on Delivery", description: "Payment due upon delivery", netDays: 0, discountDays: null, discountPercent: null, status: "active" },
  { id: "8", code: "PREPAID", name: "Prepaid", description: "Payment required before delivery", netDays: -1, discountDays: null, discountPercent: null, status: "active" },
  { id: "9", code: "EOM", name: "End of Month", description: "Payment due at end of month", netDays: 30, discountDays: null, discountPercent: null, status: "active" },
  { id: "10", code: "NET15", name: "Net 15", description: "Payment due in 15 days", netDays: 15, discountDays: null, discountPercent: null, status: "inactive" },
];

export default function PaymentTerms() {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredTerms = paymentTermsData.filter(
    (t) => t.code.toLowerCase().includes(searchTerm.toLowerCase()) || 
           t.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const termsWithDiscount = paymentTermsData.filter(t => t.discountPercent !== null).length;

  return (
    <div className="space-y-6" data-testid="page-payment-terms">
      <SettingsBreadcrumb items={[
        { label: "Master Data", href: "/settings/master-data" },
        { label: "Payment Terms" }
      ]} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Payment Terms</h1>
          <p className="text-muted-foreground text-sm mt-1">Payment term configurations and discount conditions</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" data-testid="button-sync-payment-terms"><RefreshCw className="h-4 w-4 mr-2" />Sync from ERP</Button>
          <Button variant="outline" size="sm" data-testid="button-export-payment-terms"><Download className="h-4 w-4 mr-2" />Export</Button>
          <Button variant="outline" size="sm" data-testid="button-import-payment-terms"><Upload className="h-4 w-4 mr-2" />Import</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Total Terms</p>
          <p className="text-2xl font-bold mt-1">{paymentTermsData.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Active</p>
          <p className="text-2xl font-bold mt-1">{paymentTermsData.filter(t => t.status === "active").length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">With Discount</p>
          <p className="text-2xl font-bold mt-1">{termsWithDiscount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Most Common</p>
          <p className="text-2xl font-bold mt-1">NET30</p>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Payment Terms</CardTitle>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search terms..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-payment-terms"
                />
              </div>
              <Button variant="outline" size="icon" data-testid="button-filter-payment-terms"><Filter className="h-4 w-4" /></Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Net Days</TableHead>
                <TableHead>Discount</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTerms.map((term) => (
                <TableRow key={term.id} data-testid={`row-payment-term-${term.id}`}>
                  <TableCell className="font-mono font-medium">{term.code}</TableCell>
                  <TableCell>{term.name}</TableCell>
                  <TableCell>
                    {term.netDays === -1 ? "Prepaid" : term.netDays === 0 ? "Immediate" : `${term.netDays} days`}
                  </TableCell>
                  <TableCell>
                    {term.discountPercent ? (
                      <Badge variant="secondary">
                        {term.discountPercent}% / {term.discountDays} days
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell className="max-w-xs truncate">{term.description}</TableCell>
                  <TableCell>
                    <Badge variant={term.status === "active" ? "secondary" : "destructive"}>
                      {term.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
