import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

interface TaxCode {
  id: string;
  code: string;
  description: string;
  rate: number;
  taxType: string;
  country: string;
  status: "active" | "inactive";
}

interface WithholdingTaxCode {
  id: string;
  code: string;
  description: string;
  rate: number;
  withholdingType: string;
  country: string;
  status: "active" | "inactive";
}

const standardTaxCodesData: TaxCode[] = [
  { id: "1", code: "V0", description: "Zero Rate VAT", rate: 0, taxType: "Input", country: "DE", status: "active" },
  { id: "2", code: "V7", description: "Reduced Rate VAT 7%", rate: 7, taxType: "Input", country: "DE", status: "active" },
  { id: "3", code: "V19", description: "Standard Rate VAT 19%", rate: 19, taxType: "Input", country: "DE", status: "active" },
  { id: "4", code: "A0", description: "Zero Rate Output VAT", rate: 0, taxType: "Output", country: "DE", status: "active" },
  { id: "5", code: "A7", description: "Reduced Rate Output VAT 7%", rate: 7, taxType: "Output", country: "DE", status: "active" },
  { id: "6", code: "A19", description: "Standard Rate Output VAT 19%", rate: 19, taxType: "Output", country: "DE", status: "active" },
  { id: "7", code: "UK0", description: "UK Zero Rate VAT", rate: 0, taxType: "Input", country: "UK", status: "active" },
  { id: "8", code: "UK20", description: "UK Standard Rate VAT 20%", rate: 20, taxType: "Input", country: "UK", status: "active" },
  { id: "9", code: "US0", description: "US Sales Tax Exempt", rate: 0, taxType: "Input", country: "US", status: "active" },
  { id: "10", code: "LEGACY1", description: "Legacy Tax Code (Deprecated)", rate: 15, taxType: "Input", country: "DE", status: "inactive" },
];

const withholdingTaxCodesData: WithholdingTaxCode[] = [
  { id: "1", code: "WT01", description: "Withholding Tax 10%", rate: 10, withholdingType: "Service", country: "DE", status: "active" },
  { id: "2", code: "WT02", description: "Withholding Tax 15%", rate: 15, withholdingType: "Royalties", country: "DE", status: "active" },
  { id: "3", code: "WT03", description: "Withholding Tax 25%", rate: 25, withholdingType: "Dividends", country: "DE", status: "active" },
  { id: "4", code: "WT04", description: "Contractor Withholding 20%", rate: 20, withholdingType: "Contractor", country: "US", status: "active" },
  { id: "5", code: "WT05", description: "Interest Withholding 30%", rate: 30, withholdingType: "Interest", country: "US", status: "active" },
  { id: "6", code: "WT06", description: "Professional Services 5%", rate: 5, withholdingType: "Professional", country: "UK", status: "active" },
  { id: "7", code: "WT07", description: "Construction Withholding 3%", rate: 3, withholdingType: "Construction", country: "UK", status: "active" },
  { id: "8", code: "WTOLD", description: "Old Withholding (Deprecated)", rate: 12, withholdingType: "Service", country: "DE", status: "inactive" },
];

export default function TaxCodes() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("standard");

  const filteredStandardTaxCodes = standardTaxCodesData.filter(
    (t) => t.code.toLowerCase().includes(searchTerm.toLowerCase()) || 
           t.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredWithholdingTaxCodes = withholdingTaxCodesData.filter(
    (t) => t.code.toLowerCase().includes(searchTerm.toLowerCase()) || 
           t.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeStandard = standardTaxCodesData.filter(t => t.status === "active").length;
  const activeWithholding = withholdingTaxCodesData.filter(t => t.status === "active").length;

  return (
    <div className="space-y-6" data-testid="page-tax-codes">
      <SettingsBreadcrumb items={[
        { label: "Master Data", href: "/settings/master-data" },
        { label: "Tax Codes" }
      ]} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Tax Codes</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage standard VAT and withholding tax codes</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" data-testid="button-sync-tax"><RefreshCw className="h-4 w-4 mr-2" />Sync from ERP</Button>
          <Button variant="outline" size="sm" data-testid="button-export-tax"><Download className="h-4 w-4 mr-2" />Export</Button>
          <Button variant="outline" size="sm" data-testid="button-import-tax"><Upload className="h-4 w-4 mr-2" />Import</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Total Tax Codes</p>
          <p className="text-2xl font-bold mt-1">{standardTaxCodesData.length + withholdingTaxCodesData.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Standard Tax Codes</p>
          <p className="text-2xl font-bold mt-1">{standardTaxCodesData.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Withholding Tax Codes</p>
          <p className="text-2xl font-bold mt-1">{withholdingTaxCodesData.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Active Codes</p>
          <p className="text-2xl font-bold mt-1">{activeStandard + activeWithholding}</p>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="standard" data-testid="tab-standard-tax">
            Standard Tax Codes ({standardTaxCodesData.length})
          </TabsTrigger>
          <TabsTrigger value="withholding" data-testid="tab-withholding-tax">
            Withholding Tax Codes ({withholdingTaxCodesData.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="standard" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Standard Tax Codes</CardTitle>
                <div className="flex gap-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search tax codes..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 w-64"
                      data-testid="input-search-standard-tax"
                    />
                  </div>
                  <Button variant="outline" size="icon" data-testid="button-filter-standard-tax"><Filter className="h-4 w-4" /></Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Rate</TableHead>
                    <TableHead>Tax Type</TableHead>
                    <TableHead>Country</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStandardTaxCodes.map((tax) => (
                    <TableRow key={tax.id} data-testid={`row-standard-tax-${tax.id}`}>
                      <TableCell className="font-mono font-medium">{tax.code}</TableCell>
                      <TableCell>{tax.description}</TableCell>
                      <TableCell>{tax.rate}%</TableCell>
                      <TableCell><Badge variant="outline">{tax.taxType}</Badge></TableCell>
                      <TableCell>{tax.country}</TableCell>
                      <TableCell>
                        <Badge variant={tax.status === "active" ? "secondary" : "destructive"}>
                          {tax.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="withholding" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Withholding Tax Codes</CardTitle>
                <div className="flex gap-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search withholding codes..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 w-64"
                      data-testid="input-search-withholding-tax"
                    />
                  </div>
                  <Button variant="outline" size="icon" data-testid="button-filter-withholding-tax"><Filter className="h-4 w-4" /></Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Rate</TableHead>
                    <TableHead>Withholding Type</TableHead>
                    <TableHead>Country</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredWithholdingTaxCodes.map((tax) => (
                    <TableRow key={tax.id} data-testid={`row-withholding-tax-${tax.id}`}>
                      <TableCell className="font-mono font-medium">{tax.code}</TableCell>
                      <TableCell>{tax.description}</TableCell>
                      <TableCell>{tax.rate}%</TableCell>
                      <TableCell><Badge variant="outline">{tax.withholdingType}</Badge></TableCell>
                      <TableCell>{tax.country}</TableCell>
                      <TableCell>
                        <Badge variant={tax.status === "active" ? "secondary" : "destructive"}>
                          {tax.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
