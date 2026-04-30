import { useState, useMemo, useRef } from "react";
import { Link, useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip, TooltipContent, TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import {
  Building2, Search, RefreshCw, Download, Copy, Check,
  MoreHorizontal, Eye, FileText, ShoppingCart, ChevronLeft,
} from "lucide-react";
import {
  mockEntities, ENTITY_TYPE_COLORS, ENTITY_STATUS_COLORS, ERP_BADGE_COLORS,
  type Entity, type EntityType, type EntityStatus,
} from "@/data/masterDataMockData";

function TypePill({ type }: { type: EntityType }) {
  const c = ENTITY_TYPE_COLORS[type];
  if (!c) return <span className="text-sm text-muted-foreground">{"\u2014"}</span>;
  return (
    <Badge className="no-default-hover-elevate no-default-active-elevate border-0 font-medium text-xs" style={{ backgroundColor: c.bg, color: c.text }} data-testid={`pill-type-${type.toLowerCase().replace(/\s+/g, "-")}`}>
      {type}
    </Badge>
  );
}

function StatusPill({ status }: { status: EntityStatus }) {
  const c = ENTITY_STATUS_COLORS[status];
  return (
    <Badge className="no-default-hover-elevate no-default-active-elevate border-0 font-medium text-xs" style={{ backgroundColor: c.bg, color: c.text }} data-testid={`pill-status-${status.toLowerCase()}`}>
      {status}
    </Badge>
  );
}

function ERPBadge({ erp }: { erp: string }) {
  const c = ERP_BADGE_COLORS[erp];
  if (!c) return <span className="text-sm">{erp}</span>;
  return (
    <Badge className="no-default-hover-elevate no-default-active-elevate border-0 font-medium text-xs" style={{ backgroundColor: c.bg, color: c.text }} data-testid={`badge-erp-${erp.toLowerCase()}`}>
      {c.label}
    </Badge>
  );
}

function ParentGroupCell({ entity }: { entity: Entity }) {
  const [, navigate] = useLocation();

  if (entity.childEntities.length > 0) {
    return (
      <span className="text-sm text-muted-foreground" data-testid={`text-group-${entity.id}`}>
        Group {"\u00b7"} {entity.childEntities.length} {entity.childEntities.length === 1 ? "subsidiary" : "subsidiaries"}
      </span>
    );
  }

  if (entity.parentEntityCode) {
    const parentEntity = mockEntities.find(e => e.entityCode === entity.parentEntityCode || e.id === entity.parentEntityCode);
    const displayCode = parentEntity ? parentEntity.entityCode : entity.parentEntityCode;
    const parentLabel = entity.parentEntityName && entity.parentEntityName.includes("(Oracle)") ? `${displayCode} (Oracle)` : displayCode;

    return (
      <button
        className="text-sm font-medium text-[#FA1468] flex items-center gap-1"
        onClick={(e) => {
          e.stopPropagation();
          if (parentEntity) navigate(`/master-data/entities/${parentEntity.id}`);
        }}
        data-testid={`link-parent-${entity.id}`}
      >
        {"\u2191"} {parentLabel}
      </button>
    );
  }

  return <span className="text-sm text-muted-foreground">{"\u2014"}</span>;
}

function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast({ title: `${label || text} copied` });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button onClick={handleCopy} className="text-muted-foreground hover:text-foreground ml-1.5 inline-flex" data-testid={`button-copy-${text}`}>
      {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}

export default function EntitiesList() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [erpFilter, setErpFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [syncing, setSyncing] = useState(false);
  const [lastSynced] = useState("2026-03-10T05:12:00Z");

  const filteredEntities = useMemo(() => {
    return mockEntities.filter(entity => {
      const matchesSearch = !searchQuery ||
        entity.entityCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entity.entityName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesErp = erpFilter === "all" || entity.erpSystemId === erpFilter;
      const matchesType = typeFilter === "all" || entity.entityType === typeFilter;
      const matchesStatus = statusFilter === "all" || entity.status === statusFilter;
      return matchesSearch && matchesErp && matchesType && matchesStatus;
    });
  }, [searchQuery, erpFilter, typeFilter, statusFilter]);

  const syncAge = useMemo(() => {
    const diff = Date.now() - new Date(lastSynced).getTime();
    return diff / (1000 * 60 * 60);
  }, [lastSynced]);
  const isStale = syncAge >= 4;

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      toast({ title: "Sync completed", description: `${mockEntities.length} entities synced from ERP systems.` });
    }, 2000);
  };

  const handleExport = () => {
    toast({ title: "Export started", description: "Downloading entity data as CSV..." });
  };

  const formatSyncTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + ", " +
      d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
  };

  const uniqueErps = useMemo(() => {
    return Array.from(new Set(mockEntities.map(e => e.erpSystemId)));
  }, []);

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-col gap-3 p-4 border-b">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/master-data" className="transition-colors flex items-center gap-1" data-testid="link-breadcrumb-master-data">
            <ChevronLeft className="h-3.5 w-3.5" />
            Master Data
          </Link>
          <span>/</span>
          <span className="text-foreground font-medium">Entities</span>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <Building2 className="h-5 w-5 text-muted-foreground flex-shrink-0" />
          <div>
            <h1 className="text-lg font-semibold leading-tight" data-testid="text-page-title">Entities</h1>
            <p className="text-xs text-muted-foreground" data-testid="text-page-subtitle">
              Organisational units synced from your ERP systems {"\u00b7"} {filteredEntities.length} entities
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground" data-testid="text-last-synced">
            <span className={`h-2 w-2 rounded-full ${isStale ? "bg-amber-500" : "bg-green-500"}`} />
            Last synced: {formatSyncTime(lastSynced)}
          </div>
          <Button variant="outline" size="sm" onClick={handleSync} disabled={syncing} data-testid="button-sync-now">
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${syncing ? "animate-spin" : ""}`} />
            Sync Now
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport} data-testid="button-export">
            <Download className="h-3.5 w-3.5 mr-1.5" />
            Export
          </Button>
        </div>
        </div>
      </div>

      <div className="flex items-center gap-3 p-4 border-b flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by entity code or name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search"
          />
        </div>
        <Select value={erpFilter} onValueChange={setErpFilter}>
          <SelectTrigger className="w-[160px]" data-testid="select-erp-filter">
            <SelectValue placeholder="All ERPs" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All ERPs</SelectItem>
            {uniqueErps.map(erp => (
              <SelectItem key={erp} value={erp}>{ERP_BADGE_COLORS[erp]?.label || erp}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[160px]" data-testid="select-type-filter">
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="Legal Entity">Legal Entity</SelectItem>
            <SelectItem value="Business Unit">Business Unit</SelectItem>
            <SelectItem value="Subsidiary">Subsidiary</SelectItem>
            <SelectItem value="Branch">Branch</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[140px]" data-testid="select-status-filter">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="Active">Active</SelectItem>
            <SelectItem value="Inactive">Inactive</SelectItem>
            <SelectItem value="Blocked">Blocked</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex-1 overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[100px]">Entity Code</TableHead>
              <TableHead>Entity Name</TableHead>
              <TableHead className="w-[100px]">ERP</TableHead>
              <TableHead>Country</TableHead>
              <TableHead className="w-[80px]">Currency</TableHead>
              <TableHead className="w-[120px]">Type</TableHead>
              <TableHead>Parent / Group</TableHead>
              <TableHead className="w-[90px]">Status</TableHead>
              <TableHead className="w-[40px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredEntities.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-12 text-muted-foreground">
                  No entities match your filters.
                </TableCell>
              </TableRow>
            ) : (
              filteredEntities.map((entity) => (
                <TableRow
                  key={entity.id}
                  className="cursor-pointer hover:bg-[#F9FAFB] dark:hover:bg-muted/50 group"
                  onClick={() => navigate(`/master-data/entities/${entity.id}`)}
                  data-testid={`row-entity-${entity.id}`}
                >
                  <TableCell>
                    <span className="font-bold font-mono text-sm">{entity.entityCode}</span>
                    <CopyButton text={entity.entityCode} label={`Entity code ${entity.entityCode}`} />
                  </TableCell>
                  <TableCell className="text-sm">{entity.entityName}</TableCell>
                  <TableCell>
                    <ERPBadge erp={entity.erpSystemId} />
                  </TableCell>
                  <TableCell>
                    <span className="text-sm flex items-center gap-1.5">
                      <img src={`https://flagcdn.com/20x15/${entity.countryCode.toLowerCase()}.png`} alt={entity.country} className="inline-block w-5 h-auto rounded-sm" />
                      {entity.country}
                    </span>
                  </TableCell>
                  <TableCell className="font-mono text-sm">{entity.currency}</TableCell>
                  <TableCell>
                    <TypePill type={entity.entityType} />
                  </TableCell>
                  <TableCell>
                    <ParentGroupCell entity={entity} />
                  </TableCell>
                  <TableCell>
                    <StatusPill status={entity.status} />
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7 invisible group-hover:visible" onClick={(e) => e.stopPropagation()} data-testid={`button-menu-${entity.id}`}>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => navigate(`/master-data/entities/${entity.id}`)} data-testid={`menu-view-${entity.id}`}>
                          <Eye className="h-4 w-4 mr-2" /> View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => {
                          navigator.clipboard.writeText(entity.entityCode);
                          toast({ title: `${entity.entityCode} copied` });
                        }} data-testid={`menu-copy-${entity.id}`}>
                          <Copy className="h-4 w-4 mr-2" /> Copy Entity Code
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate(`/invoices?entity=${entity.entityCode}`)} data-testid={`menu-invoices-${entity.id}`}>
                          <FileText className="h-4 w-4 mr-2" /> View Invoices
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate(`/purchase-orders?entity=${entity.entityCode}`)} data-testid={`menu-pos-${entity.id}`}>
                          <ShoppingCart className="h-4 w-4 mr-2" /> View Purchase Orders
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
