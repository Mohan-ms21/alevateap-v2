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

interface ProfitCenter {
  id: string;
  profitCenterCode: string;
  description: string;
  controllingArea: string;
  companyCode: string;
  entityCode: string;
  status: "active" | "inactive";
}

const profitCentersData: ProfitCenter[] = [
  { id: "1", profitCenterCode: "PC-NA-001", description: "North America Region", controllingArea: "1000", companyCode: "1000", entityCode: "global", status: "active" },
  { id: "2", profitCenterCode: "PC-EU-001", description: "Europe Region", controllingArea: "1000", companyCode: "2000", entityCode: "UK01", status: "active" },
  { id: "3", profitCenterCode: "PC-APAC-001", description: "Asia Pacific Region", controllingArea: "1000", companyCode: "3000", entityCode: "DE01", status: "active" },
  { id: "4", profitCenterCode: "PC-PROD-001", description: "Product Division", controllingArea: "1000", companyCode: "1000", entityCode: "US01", status: "active" },
  { id: "5", profitCenterCode: "PC-SVC-001", description: "Services Division", controllingArea: "1000", companyCode: "1000", entityCode: "US01", status: "active" },
  { id: "6", profitCenterCode: "PC-LEGACY", description: "Legacy Profit Center", controllingArea: "1000", companyCode: "4000", entityCode: "CA01", status: "inactive" },
];

export default function ProfitCenters() {
  const [searchTerm, setSearchTerm] = useState("");
  const [entityScope, setEntityScope] = useState("global");

  const filteredProfitCenters = profitCentersData.filter((p) => {
    const matchesSearch = p.profitCenterCode.toLowerCase().includes(searchTerm.toLowerCase()) || p.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesEntity = p.entityCode === entityScope;
    return matchesSearch && matchesEntity;
  });

  return (
    <div className="space-y-6" data-testid="page-profit-centers">
      <SettingsBreadcrumb items={[
        { label: "Master Data", href: "/settings/master-data" },
        { label: "Profit Centers" }
      ]} />

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Profit Centers</h1>
          <p className="text-muted-foreground text-sm mt-1">Profit center assignments for revenue tracking</p>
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
        <Button variant="outline" size="sm" data-testid="button-sync-pc"><RefreshCw className="h-4 w-4 mr-2" />Sync from ERP</Button>
        <Button variant="outline" size="sm" data-testid="button-export-pc"><Download className="h-4 w-4 mr-2" />Export</Button>
        <Button variant="outline" size="sm" data-testid="button-import-pc"><Upload className="h-4 w-4 mr-2" />Import</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Total Profit Centers</p>
          <p className="text-2xl font-bold mt-1">{profitCentersData.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Active</p>
          <p className="text-2xl font-bold mt-1">{profitCentersData.filter(p => p.status === "active").length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Regions</p>
          <p className="text-2xl font-bold mt-1">3</p>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Profit Centers</CardTitle>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search profit centers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-pc"
                />
              </div>
              <Button variant="outline" size="icon" data-testid="button-filter-pc"><Filter className="h-4 w-4" /></Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Profit Center</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Controlling Area</TableHead>
                <TableHead>Company Code</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProfitCenters.map((pc) => (
                <TableRow key={pc.id} data-testid={`row-pc-${pc.id}`}>
                  <TableCell className="font-mono font-medium">{pc.profitCenterCode}</TableCell>
                  <TableCell>{pc.description}</TableCell>
                  <TableCell>{pc.controllingArea}</TableCell>
                  <TableCell>{pc.companyCode}</TableCell>
                  <TableCell>
                    <Badge variant={pc.status === "active" ? "secondary" : "outline"}>
                      {pc.status}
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
