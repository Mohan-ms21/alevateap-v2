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

interface WBSElement {
  id: string;
  wbsCode: string;
  description: string;
  projectDefinition: string;
  level: number;
  responsiblePerson: string;
  status: "active" | "closed";
}

const wbsElementsData: WBSElement[] = [
  { id: "1", wbsCode: "PRJ-2024-001.1.1", description: "Phase 1 - Discovery", projectDefinition: "PRJ-2024-001", level: 3, responsiblePerson: "John Smith", status: "active" },
  { id: "2", wbsCode: "PRJ-2024-001.1.2", description: "Phase 1 - Requirements", projectDefinition: "PRJ-2024-001", level: 3, responsiblePerson: "John Smith", status: "active" },
  { id: "3", wbsCode: "PRJ-2024-001.2.1", description: "Phase 2 - Design", projectDefinition: "PRJ-2024-001", level: 3, responsiblePerson: "Sarah Johnson", status: "active" },
  { id: "4", wbsCode: "PRJ-2024-001.2.2", description: "Phase 2 - Development", projectDefinition: "PRJ-2024-001", level: 3, responsiblePerson: "Sarah Johnson", status: "active" },
  { id: "5", wbsCode: "PRJ-2024-002.1.1", description: "Infrastructure Setup", projectDefinition: "PRJ-2024-002", level: 3, responsiblePerson: "Mike Chen", status: "active" },
  { id: "6", wbsCode: "PRJ-2023-010.1.1", description: "Legacy Migration - Phase 1", projectDefinition: "PRJ-2023-010", level: 3, responsiblePerson: "Emma Wilson", status: "closed" },
];

export default function WBSElements() {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredElements = wbsElementsData.filter(
    (w) => w.wbsCode.toLowerCase().includes(searchTerm.toLowerCase()) || w.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6" data-testid="page-wbs-elements">
      <SettingsBreadcrumb items={[
        { label: "Master Data", href: "/settings/master-data" },
        { label: "WBS Elements" }
      ]} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">WBS Elements</h1>
          <p className="text-muted-foreground text-sm mt-1">Work Breakdown Structure elements for projects</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" data-testid="button-sync-wbs"><RefreshCw className="h-4 w-4 mr-2" />Sync from ERP</Button>
          <Button variant="outline" size="sm" data-testid="button-export-wbs"><Download className="h-4 w-4 mr-2" />Export</Button>
          <Button variant="outline" size="sm" data-testid="button-import-wbs"><Upload className="h-4 w-4 mr-2" />Import</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Total WBS Elements</p>
          <p className="text-2xl font-bold mt-1">{wbsElementsData.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Active</p>
          <p className="text-2xl font-bold mt-1">{wbsElementsData.filter(w => w.status === "active").length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Projects</p>
          <p className="text-2xl font-bold mt-1">{new Set(wbsElementsData.map(w => w.projectDefinition)).size}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Closed</p>
          <p className="text-2xl font-bold mt-1">{wbsElementsData.filter(w => w.status === "closed").length}</p>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All WBS Elements</CardTitle>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search WBS elements..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-wbs"
                />
              </div>
              <Button variant="outline" size="icon" data-testid="button-filter-wbs"><Filter className="h-4 w-4" /></Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>WBS Code</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>Level</TableHead>
                <TableHead>Responsible</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredElements.map((wbs) => (
                <TableRow key={wbs.id} data-testid={`row-wbs-${wbs.id}`}>
                  <TableCell className="font-mono font-medium">{wbs.wbsCode}</TableCell>
                  <TableCell>{wbs.description}</TableCell>
                  <TableCell className="font-mono text-sm">{wbs.projectDefinition}</TableCell>
                  <TableCell>{wbs.level}</TableCell>
                  <TableCell>{wbs.responsiblePerson}</TableCell>
                  <TableCell>
                    <Badge variant={wbs.status === "active" ? "secondary" : "outline"}>
                      {wbs.status}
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
