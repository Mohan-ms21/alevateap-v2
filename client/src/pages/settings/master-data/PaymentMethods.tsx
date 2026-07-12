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

interface PaymentMethod {
  id: string;
  code: string;
  name: string;
  description: string;
  paymentType: string;
  bankRequired: boolean;
  status: "active" | "inactive";
}

const paymentMethodsData: PaymentMethod[] = [
  { id: "1", code: "ACH", name: "ACH Transfer", description: "Automated Clearing House bank transfer", paymentType: "Electronic", bankRequired: true, status: "active" },
  { id: "2", code: "WIRE", name: "Wire Transfer", description: "International wire transfer", paymentType: "Electronic", bankRequired: true, status: "active" },
  { id: "3", code: "CHECK", name: "Check", description: "Paper check payment", paymentType: "Paper", bankRequired: false, status: "active" },
  { id: "4", code: "SEPA", name: "SEPA Transfer", description: "Single Euro Payments Area transfer", paymentType: "Electronic", bankRequired: true, status: "active" },
  { id: "5", code: "CARD", name: "Corporate Card", description: "Corporate credit card payment", paymentType: "Card", bankRequired: false, status: "active" },
  { id: "6", code: "DD", name: "Direct Debit", description: "Direct debit from supplier account", paymentType: "Electronic", bankRequired: true, status: "active" },
  { id: "7", code: "PAYPAL", name: "PayPal", description: "PayPal electronic payment", paymentType: "Electronic", bankRequired: false, status: "active" },
  { id: "8", code: "SWIFT", name: "SWIFT Transfer", description: "SWIFT international transfer", paymentType: "Electronic", bankRequired: true, status: "active" },
  { id: "9", code: "CASH", name: "Cash", description: "Cash payment (petty cash)", paymentType: "Cash", bankRequired: false, status: "inactive" },
];

export default function PaymentMethods() {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredMethods = paymentMethodsData.filter(
    (m) => m.code.toLowerCase().includes(searchTerm.toLowerCase()) || 
           m.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6" data-testid="page-payment-methods">
      <SettingsBreadcrumb items={[
        { label: "Master Data", href: "/settings/master-data" },
        { label: "Payment Methods" }
      ]} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Payment Methods</h1>
          <p className="text-muted-foreground text-sm mt-1">Available payment methods for supplier payments</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" data-testid="button-sync-payment-methods"><RefreshCw className="h-4 w-4 mr-2" />Sync from ERP</Button>
          <Button variant="outline" size="sm" data-testid="button-export-payment-methods"><Download className="h-4 w-4 mr-2" />Export</Button>
          <Button variant="outline" size="sm" data-testid="button-import-payment-methods"><Upload className="h-4 w-4 mr-2" />Import</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Total Methods</p>
          <p className="text-2xl font-bold mt-1">{paymentMethodsData.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Active</p>
          <p className="text-2xl font-bold mt-1">{paymentMethodsData.filter(m => m.status === "active").length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Electronic</p>
          <p className="text-2xl font-bold mt-1">{paymentMethodsData.filter(m => m.paymentType === "Electronic").length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Bank Required</p>
          <p className="text-2xl font-bold mt-1">{paymentMethodsData.filter(m => m.bankRequired).length}</p>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Payment Methods</CardTitle>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search methods..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-payment-methods"
                />
              </div>
              <Button variant="outline" size="icon" data-testid="button-filter-payment-methods"><Filter className="h-4 w-4" /></Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Bank Required</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMethods.map((method) => (
                <TableRow key={method.id} data-testid={`row-payment-method-${method.id}`}>
                  <TableCell className="font-mono font-medium">{method.code}</TableCell>
                  <TableCell>{method.name}</TableCell>
                  <TableCell className="max-w-xs truncate">{method.description}</TableCell>
                  <TableCell><Badge variant="outline">{method.paymentType}</Badge></TableCell>
                  <TableCell>
                    <Badge variant={method.bankRequired ? "secondary" : "outline"}>
                      {method.bankRequired ? "Yes" : "No"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={method.status === "active" ? "secondary" : "destructive"}>
                      {method.status}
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
