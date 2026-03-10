import { useState, useMemo } from "react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Search,
  RefreshCw,
  Download,
  Copy,
  FileText,
  Package,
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

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-3 border-b last:border-b-0" data-testid={`detail-field-${label.toLowerCase().replace(/\s+/g, "-")}`}>
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-right">{children}</span>
    </div>
  );
}

function EntityDetailPanel({ entity, onCopyCode, formatSyncTime }: { entity: Entity; onCopyCode: (code: string, e?: React.MouseEvent) => void; formatSyncTime: (d?: string | null) => string }) {
  const erpBadge = entity.erpSystemId ? ERP_BADGE_COLORS[entity.erpSystemId] : null;
  const typePill = ENTITY_TYPE_PILLS[entity.entityType];

  return (
    <>
      <SheetHeader className="p-6 pb-4 border-b space-y-3">
        <div className="flex items-center gap-2">
          {erpBadge && (
            <Badge className={`${erpBadge.bg} no-default-hover-elevate no-default-active-elevate`} data-testid="panel-badge-erp">
              {erpBadge.text}
            </Badge>
          )}
          {typePill && (
            <Badge className={`${typePill.color} no-default-hover-elevate no-default-active-elevate`} data-testid="panel-badge-type">
              {typePill.label}
            </Badge>
          )}
        </div>
        <div>
          <SheetTitle className="text-xl font-bold" data-testid="panel-entity-code">{entity.entityCode}</SheetTitle>
          <p className="text-base text-muted-foreground mt-0.5" data-testid="panel-entity-name">{entity.entityName}</p>
        </div>
      </SheetHeader>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-0">
          <DetailRow label="Entity Code">
            <div className="flex items-center gap-1.5">
              <span className="font-mono">{entity.entityCode}</span>
              <button
                onClick={() => onCopyCode(entity.entityCode)}
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="panel-button-copy"
              >
                <Copy className="h-3 w-3" />
              </button>
            </div>
          </DetailRow>
          <DetailRow label="Entity Name">
            {entity.entityName}
          </DetailRow>
          <DetailRow label="Entity Type">
            {typePill ? (
              <Badge className={`${typePill.color} no-default-hover-elevate no-default-active-elevate`}>
                {typePill.label}
              </Badge>
            ) : entity.entityType}
          </DetailRow>
          <DetailRow label="ERP System">
            {erpBadge ? (
              <Badge className={`${erpBadge.bg} no-default-hover-elevate no-default-active-elevate`}>
                {erpBadge.text}
              </Badge>
            ) : "\u2014"}
          </DetailRow>
          <DetailRow label="Country">
            {entity.country || "\u2014"}
          </DetailRow>
          <DetailRow label="Currency">
            <span className="font-mono">{entity.currency || "\u2014"}</span>
          </DetailRow>
          <DetailRow label="Tax ID">
            <span className="font-mono">{entity.taxId || "\u2014"}</span>
          </DetailRow>
          <DetailRow label="Status">
            <Badge className={`no-default-hover-elevate no-default-active-elevate ${entity.entityStatus === "Active" ? "bg-[#16A34A]/10 text-[#16A34A]" : "bg-muted text-muted-foreground"}`}>
              {entity.entityStatus}
            </Badge>
          </DetailRow>
          <DetailRow label="Last Synced">
            {formatSyncTime(entity.lastSyncedAt)}
          </DetailRow>
        </div>
      </div>

      <div className="border-t p-6 flex items-center justify-between">
        <Link
          href="/invoices"
          className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
          data-testid="panel-link-invoices"
        >
          <FileText className="h-3.5 w-3.5" />
          View Linked Invoices
          <ChevronRight className="h-3 w-3" />
        </Link>
        <Link
          href="/suppliers"
          className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
          data-testid="panel-link-suppliers"
        >
          <Package className="h-3.5 w-3.5" />
          View Linked Suppliers
          <ChevronRight className="h-3 w-3" />
        </Link>
      </div>
    </>
  );
}

export default function EntitiesList() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [erpFilter, setErpFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(null);

  const latestSync = mockEntities
    .filter(e => e.lastSyncedAt)
    .sort((a, b) => new Date(b.lastSyncedAt!).getTime() - new Date(a.lastSyncedAt!).getTime())[0]?.lastSyncedAt;

  const syncAge = latestSync ? (Date.now() - new Date(latestSync).getTime()) / (1000 * 60) : null;
  const isSyncFresh = syncAge !== null && syncAge < 60;

  const filteredEntities = useMemo(() => {
    let result = [...mockEntities];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        e => e.entityCode.toLowerCase().includes(term) ||
             e.entityName.toLowerCase().includes(term) ||
             (e.country?.toLowerCase() || "").includes(term)
      );
    }

    if (erpFilter !== "all") {
      result = result.filter(e => e.erpSystemId === erpFilter);
    }

    if (statusFilter === "active") {
      result = result.filter(e => e.entityStatus === "Active");
    } else if (statusFilter === "inactive") {
      result = result.filter(e => e.entityStatus === "Inactive");
    }

    return result.sort((a, b) => a.entityCode.localeCompare(b.entityCode));
  }, [searchTerm, erpFilter, statusFilter]);

  function handleCopyCode(code: string, e?: React.MouseEvent) {
    e?.stopPropagation();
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
            <p className="text-sm text-muted-foreground mt-0.5" data-testid="text-subtitle">
              Organizational units synced from your ERP systems · {filteredEntities.length} entities
            </p>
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
        </div>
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
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px]" data-testid="select-status-filter">
            <SelectValue placeholder="All Entities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Entities</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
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
                <TableHead>Tax ID</TableHead>
                <TableHead className="w-8"></TableHead>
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
                    <TableRow
                      key={`${entity.entityCode}-${entity.erpSystemId}-${idx}`}
                      className="cursor-pointer group"
                      onClick={() => setSelectedEntity(entity)}
                      data-testid={`row-entity-${entity.entityCode}-${idx}`}
                    >
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-sm">{entity.entityCode}</span>
                          <button
                            onClick={(e) => handleCopyCode(entity.entityCode, e)}
                            className="text-muted-foreground hover:text-foreground transition-colors"
                            data-testid={`button-copy-${entity.entityCode}-${idx}`}
                          >
                            <Copy className="h-3 w-3" />
                          </button>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{entity.entityName}</TableCell>
                      <TableCell>
                        {erpBadge ? (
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
                          <span className="text-muted-foreground">{"\u2014"}</span>
                        )}
                      </TableCell>
                      <TableCell>{entity.country || "\u2014"}</TableCell>
                      <TableCell className="font-mono text-sm">{entity.currency || "\u2014"}</TableCell>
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
                      <TableCell className="font-mono text-sm">{entity.taxId || "\u2014"}</TableCell>
                      <TableCell>
                        <ChevronRight className="h-4 w-4 text-muted-foreground/0 group-hover:text-muted-foreground transition-colors" />
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Sheet open={!!selectedEntity} onOpenChange={(open) => { if (!open) setSelectedEntity(null); }}>
        <SheetContent className="w-[480px] sm:w-[480px] p-0 flex flex-col" data-testid="panel-entity-detail">
          {selectedEntity && <EntityDetailPanel entity={selectedEntity} onCopyCode={handleCopyCode} formatSyncTime={formatSyncTime} />}
        </SheetContent>
      </Sheet>
    </div>
  );
}
