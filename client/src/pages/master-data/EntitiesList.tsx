import { useState, useMemo } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Building2,
  ChevronLeft,
  Search,
  RefreshCw,
  Download,
  Plus,
  Copy,
  Lock,
  Pencil,
  MoreHorizontal,
  Eye,
  FileText,
  Package,
  Trash2,
  AlertTriangle,
  Info,
} from "lucide-react";
import { mockEntities, ERP_NATIVE_TERMS } from "@/data/masterDataMockData";
import type { Entity } from "@/data/masterDataMockData";
import { useToast } from "@/hooks/use-toast";

const ERP_BADGE_COLORS: Record<string, { bg: string; text: string }> = {
  SAP: { bg: "bg-[#0070F2]/10 text-[#0070F2]", text: "SAP" },
  Oracle: { bg: "bg-[#E53935]/10 text-[#E53935]", text: "Oracle" },
  NetSuite: { bg: "bg-[#0891B2]/10 text-[#0891B2]", text: "NetSuite" },
  D365: { bg: "bg-[#107C10]/10 text-[#107C10]", text: "D365" },
  Infor: { bg: "bg-[#4F46E5]/10 text-[#4F46E5]", text: "Infor" },
  Odoo: { bg: "bg-[#EA580C]/10 text-[#EA580C]", text: "Odoo" },
};

const ENTITY_TYPE_PILLS: Record<string, { label: string; color: string }> = {
  CompanyCode: { label: "Company Code", color: "bg-[#0070F2]/10 text-[#0070F2]" },
  LegalEntity: { label: "Legal Entity", color: "bg-[#4F46E5]/10 text-[#4F46E5]" },
  Subsidiary: { label: "Subsidiary", color: "bg-[#0891B2]/10 text-[#0891B2]" },
  BusinessUnit: { label: "Business Unit", color: "bg-muted text-muted-foreground" },
};

export default function EntitiesList() {
  const { toast } = useToast();
  const [entities, setEntities] = useState<Entity[]>(mockEntities);
  const [searchTerm, setSearchTerm] = useState("");
  const [erpFilter, setErpFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingEntity, setEditingEntity] = useState<Entity | null>(null);
  const [deleteEntity, setDeleteEntity] = useState<Entity | null>(null);

  const [formCode, setFormCode] = useState("");
  const [formName, setFormName] = useState("");
  const [formType, setFormType] = useState<Entity["entityType"]>("CompanyCode");
  const [formCountry, setFormCountry] = useState("");
  const [formCurrency, setFormCurrency] = useState("");
  const [formErp, setFormErp] = useState<string>("none");

  const totalEntities = entities.length;
  const activeEntities = entities.filter(e => e.entityStatus === "Active").length;
  const multiErpEntities = entities.filter(e => e.isMultiERP).length;
  const alevateManaged = entities.filter(e => e.source === "Alevate").length;

  const latestSync = entities
    .filter(e => e.lastSyncedAt)
    .sort((a, b) => new Date(b.lastSyncedAt!).getTime() - new Date(a.lastSyncedAt!).getTime())[0]?.lastSyncedAt;

  const syncAge = latestSync ? (Date.now() - new Date(latestSync).getTime()) / (1000 * 60) : null;
  const isSyncFresh = syncAge !== null && syncAge < 60;

  const filteredEntities = useMemo(() => {
    let result = [...entities];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        e => e.entityCode.toLowerCase().includes(term) ||
             e.entityName.toLowerCase().includes(term) ||
             (e.country?.toLowerCase() || "").includes(term)
      );
    }

    if (erpFilter === "alevate-managed") {
      result = result.filter(e => e.source === "Alevate");
    } else if (erpFilter !== "all") {
      result = result.filter(e => e.erpSystemId === erpFilter);
    }

    if (statusFilter === "active") {
      result = result.filter(e => e.entityStatus === "Active");
    } else if (statusFilter === "inactive") {
      result = result.filter(e => e.entityStatus === "Inactive");
    } else if (statusFilter === "multi-erp") {
      result = result.filter(e => e.isMultiERP);
    } else if (statusFilter === "alevate-managed") {
      result = result.filter(e => e.source === "Alevate");
    }

    return result.sort((a, b) => a.entityCode.localeCompare(b.entityCode));
  }, [entities, searchTerm, erpFilter, statusFilter]);

  function resetForm() {
    setFormCode("");
    setFormName("");
    setFormType("CompanyCode");
    setFormCountry("");
    setFormCurrency("");
    setFormErp("none");
  }

  function handleOpenAdd() {
    resetForm();
    setEditingEntity(null);
    setIsAddDialogOpen(true);
  }

  function handleOpenEdit(entity: Entity) {
    setFormCode(entity.entityCode);
    setFormName(entity.entityName);
    setFormType(entity.entityType);
    setFormCountry(entity.country || "");
    setFormCurrency(entity.currency || "");
    setFormErp(entity.erpSystemId || "none");
    setEditingEntity(entity);
    setIsAddDialogOpen(true);
  }

  function handleSave() {
    if (!formCode.trim() || !formName.trim()) return;
    if (!/^[a-zA-Z0-9-]+$/.test(formCode)) {
      toast({ title: "Invalid entity code", description: "Only alphanumeric characters and hyphens are allowed.", variant: "destructive" });
      return;
    }
    if (formCode.length > 20) {
      toast({ title: "Entity code too long", description: "Maximum 20 characters allowed.", variant: "destructive" });
      return;
    }

    if (editingEntity) {
      setEntities(prev => prev.map(e =>
        e === editingEntity ? {
          ...e,
          entityName: formName,
          entityType: formType,
          country: formCountry || undefined,
          currency: formCurrency || undefined,
          erpSystemId: formErp === "none" ? null : formErp as Entity["erpSystemId"],
        } : e
      ));
      toast({ title: "Entity updated", description: `Entity ${formCode} updated successfully.` });
    } else {
      if (entities.some(e => e.entityCode === formCode && e.source === "Alevate")) {
        toast({ title: "Duplicate code", description: "An Alevate-managed entity with this code already exists.", variant: "destructive" });
        return;
      }
      const newEntity: Entity = {
        entityCode: formCode,
        entityName: formName,
        entityType: formType,
        erpSystemId: formErp === "none" ? null : formErp as Entity["erpSystemId"],
        country: formCountry || undefined,
        currency: formCurrency || undefined,
        entityStatus: "Active",
        source: "Alevate",
        lastSyncedAt: null,
        createdAt: new Date().toISOString(),
        createdBy: "current-user",
      };
      setEntities(prev => [...prev, newEntity]);
      toast({ title: "Entity added", description: `Entity ${formCode} added successfully.` });
    }
    setIsAddDialogOpen(false);
    resetForm();
    setEditingEntity(null);
  }

  function handleDelete() {
    if (!deleteEntity) return;
    setEntities(prev => prev.filter(e => e !== deleteEntity));
    toast({ title: "Entity deleted", description: `Entity ${deleteEntity.entityCode} deleted.` });
    setDeleteEntity(null);
  }

  function handleCopyCode(code: string) {
    navigator.clipboard.writeText(code);
    toast({ title: "Copied", description: `${code} copied to clipboard.` });
  }

  function formatSyncTime(dateStr?: string | null): string {
    if (!dateStr) return "Never";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  return (
    <div className="space-y-6 p-6" data-testid="page-entities">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/master-data" className="hover:text-foreground transition-colors" data-testid="link-master-data">
          Master Data
        </Link>
        <ChevronLeft className="h-3 w-3 rotate-180" />
        <span className="text-foreground font-medium">Entities</span>
      </div>

      <div className="flex items-start justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-muted">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold" data-testid="text-page-title">Entities</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Organizational units synced from your ERP systems</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mr-2" data-testid="text-last-synced">
            <span className={`h-2 w-2 rounded-full ${isSyncFresh ? "bg-[#16A34A]" : "bg-[#F59E0B]"}`} />
            Last synced: {latestSync ? formatSyncTime(latestSync) : "Never"}
          </div>
          <Button variant="outline" size="sm" data-testid="button-sync-now">
            <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
            Sync Now
          </Button>
          <Button variant="outline" size="sm" data-testid="button-export">
            <Download className="h-3.5 w-3.5 mr-1.5" />
            Export
          </Button>
          <Button size="sm" className="bg-[#FA1468] text-white" onClick={handleOpenAdd} data-testid="button-add-entity">
            <Plus className="h-3.5 w-3.5 mr-1.5" />
            Add Entity
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 cursor-pointer hover-elevate" onClick={() => { setErpFilter("all"); setStatusFilter("all"); }} data-testid="kpi-total-entities">
          <p className="text-2xl font-bold">{totalEntities}</p>
          <p className="text-sm font-medium">Total Entities</p>
          <p className="text-xs text-muted-foreground">Across all ERPs</p>
        </Card>
        <Card className="p-4 cursor-pointer hover-elevate" onClick={() => { setErpFilter("all"); setStatusFilter("active"); }} data-testid="kpi-active-entities">
          <p className="text-2xl font-bold">{activeEntities}</p>
          <p className="text-sm font-medium">Active Entities</p>
          <p className="text-xs text-muted-foreground">Processing live</p>
        </Card>
        <Card className={`p-4 cursor-pointer hover-elevate`} onClick={() => { setErpFilter("all"); setStatusFilter("multi-erp"); }} data-testid="kpi-multi-erp">
          <p className={`text-2xl font-bold ${multiErpEntities > 0 ? "text-[#D97706]" : ""}`}>{multiErpEntities}</p>
          <p className="text-sm font-medium">Multi-ERP Entities</p>
          <p className="text-xs text-muted-foreground">In 2+ ERPs</p>
        </Card>
        <Card className={`p-4 cursor-pointer hover-elevate`} onClick={() => { setErpFilter("all"); setStatusFilter("alevate-managed"); }} data-testid="kpi-alevate-managed">
          <p className={`text-2xl font-bold ${alevateManaged > 0 ? "text-[#D97706]" : ""}`}>{alevateManaged}</p>
          <p className="text-sm font-medium">Alevate-Managed</p>
          <p className="text-xs text-muted-foreground">Manually added</p>
        </Card>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by entity code or name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
            data-testid="input-search-entities"
          />
        </div>
        <Select value={erpFilter} onValueChange={setErpFilter}>
          <SelectTrigger className="w-[160px]" data-testid="select-erp-filter">
            <SelectValue placeholder="All ERPs" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All ERPs</SelectItem>
            <SelectItem value="SAP">SAP</SelectItem>
            <SelectItem value="Oracle">Oracle</SelectItem>
            <SelectItem value="NetSuite">NetSuite</SelectItem>
            <SelectItem value="D365">D365</SelectItem>
            <SelectItem value="Infor">Infor</SelectItem>
            <SelectItem value="Odoo">Odoo</SelectItem>
            <SelectItem value="alevate-managed">Alevate-Managed</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
            <SelectValue placeholder="All Entities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Entities</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
            <SelectItem value="multi-erp">Multi-ERP</SelectItem>
            <SelectItem value="alevate-managed">Alevate-Managed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Entity Code</TableHead>
                <TableHead>Entity Name</TableHead>
                <TableHead>ERP</TableHead>
                <TableHead>Country</TableHead>
                <TableHead>Currency</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Source</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEntities.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12">
                    <Building2 className="h-10 w-10 mx-auto mb-3 text-muted-foreground/50" />
                    <p className="text-muted-foreground font-medium">No entities found</p>
                    <p className="text-sm text-muted-foreground mt-1">Try adjusting your search or filters</p>
                  </TableCell>
                </TableRow>
              ) : (
                filteredEntities.map((entity, idx) => {
                  const erpBadge = entity.erpSystemId ? ERP_BADGE_COLORS[entity.erpSystemId] : null;
                  const typePill = ENTITY_TYPE_PILLS[entity.entityType];
                  const nativeTerm = entity.erpSystemId ? ERP_NATIVE_TERMS[entity.erpSystemId] : null;

                  return (
                    <TableRow key={`${entity.entityCode}-${entity.erpSystemId}-${idx}`} data-testid={`row-entity-${entity.entityCode}-${idx}`}>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-sm">{entity.entityCode}</span>
                          <button
                            onClick={() => handleCopyCode(entity.entityCode)}
                            className="text-muted-foreground hover:text-foreground transition-colors"
                            data-testid={`button-copy-${entity.entityCode}-${idx}`}
                          >
                            <Copy className="h-3 w-3" />
                          </button>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{entity.entityName}</TableCell>
                      <TableCell>
                        {entity.source === "Alevate" ? (
                          <Badge className="bg-[#FA1468]/10 text-[#FA1468] no-default-hover-elevate no-default-active-elevate" data-testid={`badge-erp-alevate-${idx}`}>
                            Alevate
                          </Badge>
                        ) : erpBadge ? (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Badge className={`${erpBadge.bg} no-default-hover-elevate no-default-active-elevate`} data-testid={`badge-erp-${entity.entityCode}-${idx}`}>
                                {erpBadge.text}
                              </Badge>
                            </TooltipTrigger>
                            <TooltipContent>
                              {nativeTerm ? `In ${entity.erpSystemId}, this is called a ${nativeTerm}.` : entity.erpSystemId}
                            </TooltipContent>
                          </Tooltip>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell>{entity.country || "Global"}</TableCell>
                      <TableCell className="font-mono text-sm">{entity.currency || "—"}</TableCell>
                      <TableCell>
                        {typePill && (
                          <Badge className={`${typePill.color} no-default-hover-elevate no-default-active-elevate`} data-testid={`badge-type-${entity.entityCode}-${idx}`}>
                            {typePill.label}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge className={`no-default-hover-elevate no-default-active-elevate ${entity.entityStatus === "Active" ? "bg-[#16A34A]/10 text-[#16A34A]" : "bg-muted text-muted-foreground"}`} data-testid={`badge-status-${entity.entityCode}-${idx}`}>
                          {entity.entityStatus}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {entity.source === "ERP" ? (
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Lock className="h-3 w-3" />
                            <span>ERP</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-sm">
                            <Pencil className="h-3 w-3 text-[#FA1468]" />
                            <span className="text-[#FA1468] font-medium">Alevate</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" data-testid={`button-actions-${entity.entityCode}-${idx}`}>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem data-testid={`menu-view-detail-${entity.entityCode}-${idx}`}>
                              <Eye className="h-4 w-4 mr-2" />
                              View Entity Detail
                            </DropdownMenuItem>
                            <DropdownMenuItem data-testid={`menu-view-invoices-${entity.entityCode}-${idx}`}>
                              <FileText className="h-4 w-4 mr-2" />
                              View Linked Invoices
                            </DropdownMenuItem>
                            <DropdownMenuItem data-testid={`menu-view-suppliers-${entity.entityCode}-${idx}`}>
                              <Package className="h-4 w-4 mr-2" />
                              View Linked Suppliers
                            </DropdownMenuItem>
                            {entity.source === "Alevate" && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => handleOpenEdit(entity)} data-testid={`menu-edit-${entity.entityCode}-${idx}`}>
                                  <Pencil className="h-4 w-4 mr-2" />
                                  Edit Entity
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  className="text-destructive focus:text-destructive"
                                  onClick={() => setDeleteEntity(entity)}
                                  data-testid={`menu-delete-${entity.entityCode}-${idx}`}
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Delete Entity
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isAddDialogOpen} onOpenChange={(open) => { if (!open) { setIsAddDialogOpen(false); setEditingEntity(null); resetForm(); } }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingEntity ? "Edit Entity" : "Add Entity"}</DialogTitle>
            <DialogDescription>
              {editingEntity
                ? "Update this Alevate-managed entity."
                : "Create an Alevate-managed entity. This will not create a record in your ERP system."}
            </DialogDescription>
          </DialogHeader>

          {!editingEntity && (
            <div className="flex items-start gap-2 rounded-md bg-[#F59E0B]/10 p-3 text-sm">
              <AlertTriangle className="h-4 w-4 text-[#F59E0B] mt-0.5 shrink-0" />
              <p className="text-[#D97706]">
                Alevate-managed entities are not synced to ERP. Once your ERP is configured, link this entity to your ERP system to enable full sync.
              </p>
            </div>
          )}

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="entity-code">Entity Code *</Label>
              {editingEntity ? (
                <div>
                  <Input id="entity-code" value={formCode} disabled className="font-mono bg-muted" data-testid="input-entity-code" />
                  <p className="text-xs text-muted-foreground mt-1">Entity code cannot be changed after creation.</p>
                </div>
              ) : (
                <Input
                  id="entity-code"
                  placeholder="e.g. 5000"
                  value={formCode}
                  onChange={(e) => setFormCode(e.target.value)}
                  maxLength={20}
                  data-testid="input-entity-code"
                />
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="entity-name">Entity Name *</Label>
              <Input
                id="entity-name"
                placeholder="e.g. Acme Japan K.K."
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                maxLength={100}
                data-testid="input-entity-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="entity-type">Entity Type *</Label>
              <Select value={formType} onValueChange={(v) => setFormType(v as Entity["entityType"])}>
                <SelectTrigger data-testid="select-entity-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CompanyCode">Company Code</SelectItem>
                  <SelectItem value="LegalEntity">Legal Entity</SelectItem>
                  <SelectItem value="Subsidiary">Subsidiary</SelectItem>
                  <SelectItem value="BusinessUnit">Business Unit</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="entity-country">Country</Label>
                <Input
                  id="entity-country"
                  placeholder="e.g. Japan"
                  value={formCountry}
                  onChange={(e) => setFormCountry(e.target.value)}
                  data-testid="input-entity-country"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="entity-currency">Currency</Label>
                <Input
                  id="entity-currency"
                  placeholder="e.g. JPY"
                  value={formCurrency}
                  onChange={(e) => setFormCurrency(e.target.value.toUpperCase())}
                  maxLength={3}
                  className="font-mono"
                  data-testid="input-entity-currency"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="entity-erp">ERP System</Label>
              <Select value={formErp} onValueChange={setFormErp}>
                <SelectTrigger data-testid="select-entity-erp">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Not linked</SelectItem>
                  <SelectItem value="SAP">SAP</SelectItem>
                  <SelectItem value="Oracle">Oracle</SelectItem>
                  <SelectItem value="NetSuite">NetSuite</SelectItem>
                  <SelectItem value="D365">D365</SelectItem>
                  <SelectItem value="Infor">Infor</SelectItem>
                  <SelectItem value="Odoo">Odoo</SelectItem>
                </SelectContent>
              </Select>
              {formErp !== "none" && (
                <div className="flex items-start gap-2 rounded-md bg-blue-50 dark:bg-blue-950/30 p-2 text-xs mt-1">
                  <Info className="h-3.5 w-3.5 text-blue-500 mt-0.5 shrink-0" />
                  <p className="text-blue-700 dark:text-blue-400">
                    Linking to {formErp} will not create a record there. It only helps Alevate associate this entity with your ERP connection for future syncing.
                  </p>
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => { setIsAddDialogOpen(false); setEditingEntity(null); resetForm(); }} data-testid="button-cancel-entity">
              Cancel
            </Button>
            <Button
              className="bg-[#FA1468] text-white"
              onClick={handleSave}
              disabled={!formCode.trim() || !formName.trim()}
              data-testid="button-submit-entity"
            >
              {editingEntity ? "Save Changes" : "Add Entity"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteEntity} onOpenChange={(open) => { if (!open) setDeleteEntity(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete entity {deleteEntity?.entityCode} — {deleteEntity?.entityName}?</DialogTitle>
            <DialogDescription>
              This entity is not linked to any ERP system. Deleting it will remove it from Alevate permanently. Any invoices currently assigned to this entity will lose their entity reference.
            </DialogDescription>
          </DialogHeader>
          {deleteEntity && (() => {
            const invoiceCount = 0;
            return invoiceCount > 0 ? (
              <div className="flex items-start gap-2 rounded-md bg-destructive/10 p-3 text-sm" data-testid="text-delete-warning">
                <AlertTriangle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
                <p className="text-destructive">
                  Cannot delete — {invoiceCount} invoice(s) are currently assigned to this entity. Reassign those invoices first.
                </p>
              </div>
            ) : null;
          })()}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteEntity(null)} data-testid="button-cancel-delete">Cancel</Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              data-testid="button-confirm-delete"
            >
              Delete Entity
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
