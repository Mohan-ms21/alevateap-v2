import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SettingsBreadcrumb from "@/components/SettingsBreadcrumb";
import { Plus, Building2, Pencil, Trash2, Search } from "lucide-react";

interface Entity {
  id: string;
  code: string;
  name: string;
  country: string;
  currency: string;
  status: "active" | "inactive";
}

const companyCodesData: Entity[] = [
  { id: "1", code: "1000", name: "Serrala US Inc.", country: "United States", currency: "USD", status: "active" },
  { id: "2", code: "2000", name: "Serrala GmbH", country: "Germany", currency: "EUR", status: "active" },
  { id: "3", code: "3000", name: "Serrala UK Ltd.", country: "United Kingdom", currency: "GBP", status: "active" },
  { id: "4", code: "4000", name: "Serrala Asia Pacific", country: "Singapore", currency: "SGD", status: "inactive" },
];

const businessUnitsData: Entity[] = [
  { id: "1", code: "BU-CORP", name: "Corporate Services", country: "Global", currency: "USD", status: "active" },
  { id: "2", code: "BU-FIN", name: "Financial Services", country: "Global", currency: "USD", status: "active" },
  { id: "3", code: "BU-TECH", name: "Technology Division", country: "Global", currency: "USD", status: "active" },
];

export default function EntityManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("company-codes");

  const filteredCompanyCodes = companyCodesData.filter(
    (e) => e.code.toLowerCase().includes(searchTerm.toLowerCase()) || e.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredBusinessUnits = businessUnitsData.filter(
    (e) => e.code.toLowerCase().includes(searchTerm.toLowerCase()) || e.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderEntityTable = (entities: Entity[], type: string) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Code</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Country</TableHead>
          <TableHead>Currency</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {entities.map((entity) => (
          <TableRow key={entity.id} data-testid={`row-${type}-${entity.id}`}>
            <TableCell className="font-mono">{entity.code}</TableCell>
            <TableCell className="font-medium">{entity.name}</TableCell>
            <TableCell>{entity.country}</TableCell>
            <TableCell>{entity.currency}</TableCell>
            <TableCell>
              <Badge variant={entity.status === "active" ? "secondary" : "outline"}>
                {entity.status}
              </Badge>
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`button-edit-${type}-${entity.id}`}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`button-delete-${type}-${entity.id}`}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  return (
    <div className="space-y-6" data-testid="page-entity-management">
      <SettingsBreadcrumb items={[{ label: "Entity Management" }]} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Entity Management</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage company codes, business units, and organizational structure</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-muted">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">{companyCodesData.length}</p>
              <p className="text-sm text-muted-foreground">Company Codes</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-muted">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">{businessUnitsData.length}</p>
              <p className="text-sm text-muted-foreground">Business Units</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-muted">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">{companyCodesData.filter(c => c.status === "active").length}</p>
              <p className="text-sm text-muted-foreground">Active Entities</p>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Organizational Entities</CardTitle>
              <CardDescription>Manage your organizational hierarchy</CardDescription>
            </div>
            <Button size="sm" onClick={() => setIsDialogOpen(true)} data-testid="button-add-entity">
              <Plus className="h-4 w-4 mr-2" />
              Add Entity
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="relative max-w-md">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search entities..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
                data-testid="input-search-entities"
              />
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="company-codes" data-testid="tab-company-codes">Company Codes</TabsTrigger>
              <TabsTrigger value="business-units" data-testid="tab-business-units">Business Units</TabsTrigger>
              <TabsTrigger value="legal-entities" data-testid="tab-legal-entities">Legal Entities</TabsTrigger>
            </TabsList>
            
            <TabsContent value="company-codes" className="mt-4">
              {renderEntityTable(filteredCompanyCodes, "company")}
            </TabsContent>
            
            <TabsContent value="business-units" className="mt-4">
              {renderEntityTable(filteredBusinessUnits, "bu")}
            </TabsContent>
            
            <TabsContent value="legal-entities" className="mt-4">
              <div className="text-center py-8 text-muted-foreground">
                <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No legal entities configured</p>
                <Button variant="outline" size="sm" className="mt-4" data-testid="button-add-legal-entity">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Legal Entity
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Entity</DialogTitle>
            <DialogDescription>Create a new organizational entity</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="entity-code">Entity Code</Label>
              <Input id="entity-code" placeholder="e.g., 5000" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="entity-name">Entity Name</Label>
              <Input id="entity-name" placeholder="e.g., Serrala Japan K.K." />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="entity-country">Country</Label>
                <Input id="entity-country" placeholder="e.g., Japan" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="entity-currency">Currency</Label>
                <Input id="entity-currency" placeholder="e.g., JPY" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)} data-testid="button-cancel-entity">Cancel</Button>
            <Button data-testid="button-submit-entity">Add Entity</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
