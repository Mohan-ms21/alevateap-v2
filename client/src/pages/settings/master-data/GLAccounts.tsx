import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import SettingsBreadcrumb from "@/components/SettingsBreadcrumb";
import { Search, Download, Upload, RefreshCw, Filter, Globe, RotateCcw } from "lucide-react";

const entityOptions = [
  { value: "global", label: "Global Default" },
  { value: "US01", label: "US01 - USA" },
  { value: "UK01", label: "UK01 - UK" },
  { value: "DE01", label: "DE01 - Germany" },
  { value: "CA01", label: "CA01 - Canada" },
];

interface GLAccount {
  id: string;
  accountNumber: string;
  description: string;
  accountType: string;
  companyCode: string;
  entityCode: string;
  status: "active" | "blocked";
}

const glAccountsData: GLAccount[] = [
  { id: "1", accountNumber: "400000", description: "Revenue - Products", accountType: "P&L", companyCode: "1000", entityCode: "global", status: "active" },
  { id: "2", accountNumber: "500000", description: "Cost of Goods Sold", accountType: "P&L", companyCode: "1000", entityCode: "global", status: "active" },
  { id: "3", accountNumber: "600100", description: "Office Supplies", accountType: "P&L", companyCode: "1000", entityCode: "global", status: "active" },
  { id: "4", accountNumber: "600200", description: "Travel Expenses", accountType: "P&L", companyCode: "1000", entityCode: "US01", status: "active" },
  { id: "5", accountNumber: "600300", description: "Professional Services", accountType: "P&L", companyCode: "1000", entityCode: "US01", status: "active" },
  { id: "6", accountNumber: "110000", description: "Cash and Cash Equivalents", accountType: "Balance Sheet", companyCode: "2000", entityCode: "UK01", status: "active" },
  { id: "7", accountNumber: "120000", description: "Accounts Receivable", accountType: "Balance Sheet", companyCode: "2000", entityCode: "UK01", status: "active" },
  { id: "8", accountNumber: "210000", description: "Accounts Payable", accountType: "Balance Sheet", companyCode: "3000", entityCode: "DE01", status: "active" },
  { id: "9", accountNumber: "600400", description: "Marketing Expenses (Blocked)", accountType: "P&L", companyCode: "4000", entityCode: "CA01", status: "blocked" },
  { id: "10", accountNumber: "700100", description: "Depreciation Expense", accountType: "P&L", companyCode: "4000", entityCode: "CA01", status: "active" },
];

export default function GLAccounts() {
  const [searchTerm, setSearchTerm] = useState("");
  const [entityScope, setEntityScope] = useState("global");

  const filteredAccounts = glAccountsData.filter((a) => {
    const matchesSearch = a.accountNumber.includes(searchTerm) || a.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesEntity = a.entityCode === entityScope;
    return matchesSearch && matchesEntity;
  });

  return (
    <div className="space-y-6" data-testid="page-gl-accounts">
      <SettingsBreadcrumb items={[
        { label: "Master Data", href: "/settings/master-data" },
        { label: "GL Accounts" }
      ]} />

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-semibold">GL Accounts</h1>
          <p className="text-muted-foreground text-sm mt-1">General Ledger accounts for invoice posting</p>
        </div>
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-muted-foreground" />
          <Select value={entityScope} onValueChange={setEntityScope}>
            <SelectTrigger className="w-[180px]" data-testid="select-entity-scope">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {entityOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="ghost" size="icon" onClick={() => setEntityScope("global")} data-testid="button-reset-entity">
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="sm" data-testid="button-sync-gl"><RefreshCw className="h-4 w-4 mr-2" />Sync from ERP</Button>
        <Button variant="outline" size="sm" data-testid="button-export-gl"><Download className="h-4 w-4 mr-2" />Export</Button>
        <Button variant="outline" size="sm" data-testid="button-import-gl"><Upload className="h-4 w-4 mr-2" />Import</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Total Accounts</p>
          <p className="text-2xl font-bold mt-1">{glAccountsData.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Active</p>
          <p className="text-2xl font-bold mt-1">{glAccountsData.filter(a => a.status === "active").length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Blocked</p>
          <p className="text-2xl font-bold mt-1">{glAccountsData.filter(a => a.status === "blocked").length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">P&L Accounts</p>
          <p className="text-2xl font-bold mt-1">{glAccountsData.filter(a => a.accountType === "P&L").length}</p>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All GL Accounts</CardTitle>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search accounts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-gl"
                />
              </div>
              <Button variant="outline" size="icon" data-testid="button-filter-gl"><Filter className="h-4 w-4" /></Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Account Number</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Account Type</TableHead>
                <TableHead>Company Code</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAccounts.map((account) => (
                <TableRow key={account.id} data-testid={`row-gl-${account.id}`}>
                  <TableCell className="font-mono font-medium">{account.accountNumber}</TableCell>
                  <TableCell>{account.description}</TableCell>
                  <TableCell><Badge variant="outline">{account.accountType}</Badge></TableCell>
                  <TableCell>{account.companyCode}</TableCell>
                  <TableCell>
                    <Badge variant={account.status === "active" ? "secondary" : "destructive"}>
                      {account.status}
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
