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

interface CostCenter {
  id: string;
  costCenterCode: string;
  description: string;
  responsiblePerson: string;
  companyCode: string;
  entityCode: string;
  status: "active" | "inactive";
}

const costCentersData: CostCenter[] = [
  { id: "1", costCenterCode: "CC-1001", description: "Finance Department", responsiblePerson: "John Smith", companyCode: "1000", entityCode: "global", status: "active" },
  { id: "2", costCenterCode: "CC-1002", description: "IT Department", responsiblePerson: "Sarah Johnson", companyCode: "1000", entityCode: "global", status: "active" },
  { id: "3", costCenterCode: "CC-1003", description: "Marketing", responsiblePerson: "Mike Chen", companyCode: "1000", entityCode: "US01", status: "active" },
  { id: "4", costCenterCode: "CC-1004", description: "Human Resources", responsiblePerson: "Emma Wilson", companyCode: "1000", entityCode: "US01", status: "active" },
  { id: "5", costCenterCode: "CC-1005", description: "Operations", responsiblePerson: "David Lee", companyCode: "2000", entityCode: "UK01", status: "active" },
  { id: "6", costCenterCode: "CC-2001", description: "Sales - North America", responsiblePerson: "Lisa Park", companyCode: "1000", entityCode: "US01", status: "active" },
  { id: "7", costCenterCode: "CC-2002", description: "Sales - Europe", responsiblePerson: "Robert Kim", companyCode: "3000", entityCode: "DE01", status: "active" },
  { id: "8", costCenterCode: "CC-9999", description: "Legacy Cost Center", responsiblePerson: "N/A", companyCode: "4000", entityCode: "CA01", status: "inactive" },
];

export default function CostCenters() {
  const [searchTerm, setSearchTerm] = useState("");
  const [entityScope, setEntityScope] = useState("global");

  const filteredCostCenters = costCentersData.filter((c) => {
    const matchesSearch = c.costCenterCode.toLowerCase().includes(searchTerm.toLowerCase()) || c.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesEntity = c.entityCode === entityScope;
    return matchesSearch && matchesEntity;
  });

  return (
    <div className="space-y-6" data-testid="page-cost-centers">
      <SettingsBreadcrumb items={[
        { label: "Master Data", href: "/settings/master-data" },
        { label: "Cost Centers" }
      ]} />

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Cost Centers</h1>
          <p className="text-muted-foreground text-sm mt-1">Cost center allocations for expense tracking</p>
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
        <Button variant="outline" size="sm" data-testid="button-sync-cc"><RefreshCw className="h-4 w-4 mr-2" />Sync from ERP</Button>
        <Button variant="outline" size="sm" data-testid="button-export-cc"><Download className="h-4 w-4 mr-2" />Export</Button>
        <Button variant="outline" size="sm" data-testid="button-import-cc"><Upload className="h-4 w-4 mr-2" />Import</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Total Cost Centers</p>
          <p className="text-2xl font-bold mt-1">{costCentersData.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Active</p>
          <p className="text-2xl font-bold mt-1">{costCentersData.filter(c => c.status === "active").length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Company Codes</p>
          <p className="text-2xl font-bold mt-1">{new Set(costCentersData.map(c => c.companyCode)).size}</p>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Cost Centers</CardTitle>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search cost centers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-cc"
                />
              </div>
              <Button variant="outline" size="icon" data-testid="button-filter-cc"><Filter className="h-4 w-4" /></Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cost Center</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Responsible Person</TableHead>
                <TableHead>Company Code</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCostCenters.map((cc) => (
                <TableRow key={cc.id} data-testid={`row-cc-${cc.id}`}>
                  <TableCell className="font-mono font-medium">{cc.costCenterCode}</TableCell>
                  <TableCell>{cc.description}</TableCell>
                  <TableCell>{cc.responsiblePerson}</TableCell>
                  <TableCell>{cc.companyCode}</TableCell>
                  <TableCell>
                    <Badge variant={cc.status === "active" ? "secondary" : "outline"}>
                      {cc.status}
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
