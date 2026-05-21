import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Tooltip, TooltipContent, TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import {
  Building2, Search, RefreshCw, Download, Copy, Check,
  MoreHorizontal, Eye, FileText, ShoppingCart, ChevronLeft,
  Plus, Users, RefreshCcw, Send, Pencil, Archive, Ban, Info,
} from "lucide-react";
import {
  mockEntities, ENTITY_STATUS_COLORS, ERP_BADGE_COLORS,
  type Entity, type EntityStatus, type EntitySource,
} from "@/data/masterDataMockData";

function StatusPill({ status }: { status: EntityStatus }) {
  const c = ENTITY_STATUS_COLORS[status];
  return (
    <Badge className="no-default-hover-elevate no-default-active-elevate border-0 font-medium text-xs" style={{ backgroundColor: c.bg, color: c.text }} data-testid={`pill-status-${status.toLowerCase().replace(/\s+/g, "-")}`}>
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

function SourceBadge({ source }: { source: EntitySource }) {
  const isERP = source === "ERP Synced";
  return (
    <Badge
      className="no-default-hover-elevate no-default-active-elevate border-0 font-medium text-xs"
      style={{
        backgroundColor: isERP ? "#EFF6FF" : "#FDF4FF",
        color: isERP ? "#1D4ED8" : "#7E22CE",
      }}
      data-testid={`pill-source-${source.toLowerCase().replace(/\s+/g, "-")}`}
    >
      {source}
    </Badge>
  );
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

const COUNTRIES = ["Australia", "Canada", "Germany", "Singapore", "United Kingdom", "United States", "France", "Japan", "India", "Brazil"];
const CURRENCIES = ["AUD", "CAD", "EUR", "GBP", "JPY", "SGD", "USD"];
const TIMEZONES = ["UTC", "UTC-5 (EST)", "UTC-8 (PST)", "UTC+1 (CET)", "UTC+8 (SGT)", "UTC+10 (AEST)", "UTC+5:30 (IST)"];

const defaultCreateForm = {
  entityCode: "",
  entityName: "",
  country: "",
  currency: "",
  apEnabled: "yes" as "yes" | "no",
  status: "Active" as EntityStatus,
  erpSystem: "",
  legalName: "",
  address: "",
  city: "",
  region: "",
  postalCode: "",
  timeZone: "",
  primaryAPContact: "",
};

export default function EntitiesList() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [erpFilter, setErpFilter] = useState("all");
  const [countryFilter, setCountryFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [apEnabledFilter, setApEnabledFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [syncing, setSyncing] = useState(false);
  const [lastSynced] = useState("2026-03-10T01:12:00Z");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState(defaultCreateForm);
  const [entities, setEntities] = useState(mockEntities);

  const filteredEntities = useMemo(() => {
    return entities.filter(entity => {
      const matchesSearch = !searchQuery ||
        entity.entityCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entity.entityName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesErp = erpFilter === "all" || entity.erpSystemId === erpFilter;
      const matchesCountry = countryFilter === "all" || entity.country === countryFilter;
      const matchesSource = sourceFilter === "all" || entity.source === sourceFilter;
      const matchesApEnabled = apEnabledFilter === "all" ||
        (apEnabledFilter === "yes" && entity.apEnabled) ||
        (apEnabledFilter === "no" && !entity.apEnabled);
      const matchesStatus = statusFilter === "all" || entity.status === statusFilter;
      return matchesSearch && matchesErp && matchesCountry && matchesSource && matchesApEnabled && matchesStatus;
    });
  }, [searchQuery, erpFilter, countryFilter, sourceFilter, apEnabledFilter, statusFilter, entities]);

  const syncAge = useMemo(() => {
    const diff = Date.now() - new Date(lastSynced).getTime();
    return diff / (1000 * 60 * 60);
  }, [lastSynced]);
  const isStale = syncAge >= 4;

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      toast({ title: "Sync completed", description: `${entities.filter(e => e.source === "ERP Synced").length} ERP-synced entities refreshed.` });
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

  const uniqueErps = useMemo(() => Array.from(new Set(entities.map(e => e.erpSystemId).filter(e => e !== "Alevate"))), [entities]);
  const uniqueCountries = useMemo(() => Array.from(new Set(entities.map(e => e.country))).sort(), [entities]);

  const handleCreateEntity = () => {
    if (!createForm.entityCode || !createForm.entityName || !createForm.country || !createForm.currency) {
      toast({ title: "Missing required fields", description: "Entity Code, Name, Country, and Currency are required.", variant: "destructive" });
      return;
    }
    const isDuplicate = entities.some(e => e.erpSystemId === "Alevate" && e.entityCode === createForm.entityCode);
    if (isDuplicate) {
      toast({ title: "Duplicate entity code", description: "An Alevate Managed entity with this code already exists.", variant: "destructive" });
      return;
    }
    const newEntity: typeof mockEntities[0] = {
      id: `${createForm.entityCode.toLowerCase()}-alevate-${Date.now()}`,
      entityCode: createForm.entityCode.toUpperCase(),
      entityName: createForm.entityName,
      legalName: createForm.legalName || createForm.entityName,
      tradingName: null,
      erpSystemId: "Alevate",
      country: createForm.country,
      countryCode: createForm.country.substring(0, 2).toUpperCase(),
      countryFlag: "",
      currency: createForm.currency,
      groupCurrency: "USD",
      entityType: null,
      status: createForm.status,
      source: "Alevate Managed",
      apEnabled: createForm.apEnabled === "yes",
      parentEntityCode: null,
      parentEntityName: null,
      childEntities: [],
      companyRegistrationNumber: "",
      industry: "",
      address: {
        street: createForm.address,
        district: null,
        city: createForm.city,
        postalCode: createForm.postalCode,
        region: createForm.region || null,
        country: createForm.country,
        countryFlag: "",
      },
      taxIdType: "",
      taxId: "",
      vatRegistrationNumber: null,
      additionalVatRegistrations: [],
      outgoingPaymentAccount: "",
      paymentMethods: [],
      paymentTerms: "NET30",
      postingEnabled: false,
      paymentEnabled: false,
      postingBlock: false,
      paymentBlock: false,
      invoicesYtd: 0,
      spendYtd: 0,
      openInvoices: 0,
      openPOs: 0,
      openPOValue: 0,
      lastSynced: new Date().toISOString(),
      logo: null,
      internalNotes: [],
      apContacts: createForm.primaryAPContact ? [{ name: createForm.primaryAPContact, role: "AP Manager", email: "", phone: "" }] : [],
      activity: [
        { date: new Date().toISOString(), type: "contact", title: "Entity created", detail: `Created by Mohanraja Sivakumar · Source: Alevate Managed` },
      ],
    };
    setEntities(prev => [...prev, newEntity]);
    setCreateForm(defaultCreateForm);
    setShowCreateModal(false);
    toast({ title: "Entity created successfully." });
  };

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
                Manage organisational entities used for invoice processing and reporting. {"\u00b7"} {filteredEntities.length} entities
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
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
            <Button size="sm" onClick={() => setShowCreateModal(true)} data-testid="button-create-entity">
              <Plus className="h-3.5 w-3.5 mr-1.5" />
              Create Entity
            </Button>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 p-4 border-b flex-wrap">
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
          <SelectTrigger className="w-[140px]" data-testid="select-erp-filter">
            <SelectValue placeholder="All ERPs" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All ERPs</SelectItem>
            {uniqueErps.map(erp => (
              <SelectItem key={erp} value={erp}>{ERP_BADGE_COLORS[erp]?.label || erp}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={countryFilter} onValueChange={setCountryFilter}>
          <SelectTrigger className="w-[150px]" data-testid="select-country-filter">
            <SelectValue placeholder="All Countries" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Countries</SelectItem>
            {uniqueCountries.map(c => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sourceFilter} onValueChange={setSourceFilter}>
          <SelectTrigger className="w-[160px]" data-testid="select-source-filter">
            <SelectValue placeholder="All Sources" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Sources</SelectItem>
            <SelectItem value="ERP Synced">ERP Synced</SelectItem>
            <SelectItem value="Alevate Managed">Alevate Managed</SelectItem>
          </SelectContent>
        </Select>
        <Select value={apEnabledFilter} onValueChange={setApEnabledFilter}>
          <SelectTrigger className="w-[130px]" data-testid="select-ap-enabled-filter">
            <SelectValue placeholder="AP Enabled" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">AP Enabled: All</SelectItem>
            <SelectItem value="yes">Yes</SelectItem>
            <SelectItem value="no">No</SelectItem>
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
            <SelectItem value="Pending Setup">Pending Setup</SelectItem>
            <SelectItem value="Archived">Archived</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex-1 overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[110px]">
                <span className="flex items-center gap-1">
                  Entity Code
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-3 w-3 text-muted-foreground cursor-help flex-shrink-0" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-[220px]">
                      Entity code is unique within an ERP system. The same code may exist in multiple ERPs.
                    </TooltipContent>
                  </Tooltip>
                </span>
              </TableHead>
              <TableHead>Entity Name</TableHead>
              <TableHead className="w-[100px]">ERP</TableHead>
              <TableHead>Country</TableHead>
              <TableHead className="w-[70px]">Currency</TableHead>
              <TableHead className="w-[140px]">Source</TableHead>
              <TableHead className="w-[90px]">AP Enabled</TableHead>
              <TableHead className="w-[110px]">Status</TableHead>
              <TableHead className="w-[120px]">Last Synced</TableHead>
              <TableHead className="w-[40px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredEntities.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} className="text-center py-12 text-muted-foreground">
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
                  <TableCell className="text-sm font-medium">{entity.entityName}</TableCell>
                  <TableCell>
                    <ERPBadge erp={entity.erpSystemId} />
                  </TableCell>
                  <TableCell>
                    <span className="text-sm flex items-center gap-1.5">
                      {entity.countryCode && entity.source === "ERP Synced" && (
                        <img src={`https://flagcdn.com/20x15/${entity.countryCode.toLowerCase()}.png`} alt={entity.country} className="inline-block w-5 h-auto rounded-sm" />
                      )}
                      {entity.country}
                    </span>
                  </TableCell>
                  <TableCell className="font-mono text-sm">{entity.currency}</TableCell>
                  <TableCell>
                    <SourceBadge source={entity.source} />
                  </TableCell>
                  <TableCell>
                    <Badge
                      className="no-default-hover-elevate no-default-active-elevate border-0 font-medium text-xs"
                      style={{
                        backgroundColor: entity.apEnabled ? "#DCFCE7" : "#FEF2F2",
                        color: entity.apEnabled ? "#16A34A" : "#DC2626",
                      }}
                      data-testid={`pill-ap-enabled-${entity.id}`}
                    >
                      {entity.apEnabled ? "Yes" : "No"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <StatusPill status={entity.status} />
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {formatSyncTime(entity.lastSynced)}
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
                        <DropdownMenuItem onClick={(e) => {
                          e.stopPropagation();
                          navigator.clipboard.writeText(entity.entityCode);
                          toast({ title: `${entity.entityCode} copied` });
                        }} data-testid={`menu-copy-${entity.id}`}>
                          <Copy className="h-4 w-4 mr-2" /> Copy Entity Code
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => navigate(`/invoices?entity=${entity.entityCode}`)} data-testid={`menu-invoices-${entity.id}`}>
                          <FileText className="h-4 w-4 mr-2" /> View Invoices
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate(`/purchase-orders?entity=${entity.entityCode}`)} data-testid={`menu-pos-${entity.id}`}>
                          <ShoppingCart className="h-4 w-4 mr-2" /> View Purchase Orders
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate(`/suppliers?entity=${entity.entityCode}`)} data-testid={`menu-suppliers-${entity.id}`}>
                          <Users className="h-4 w-4 mr-2" /> View Suppliers
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {entity.source === "ERP Synced" ? (
                          <>
                            <DropdownMenuItem onClick={() => {
                              setSyncing(true);
                              setTimeout(() => { setSyncing(false); toast({ title: "Entity synced", description: `${entity.entityName} synced from ${entity.erpSystemId}.` }); }, 1500);
                            }} data-testid={`menu-sync-${entity.id}`}>
                              <RefreshCcw className="h-4 w-4 mr-2" /> Sync Entity
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => toast({ title: "ERP change request submitted", description: `Change request for ${entity.entityName} submitted.` })} data-testid={`menu-erp-change-${entity.id}`}>
                              <Send className="h-4 w-4 mr-2" /> Request ERP Change
                            </DropdownMenuItem>
                          </>
                        ) : (
                          <>
                            <DropdownMenuItem onClick={() => navigate(`/master-data/entities/${entity.id}`)} data-testid={`menu-edit-${entity.id}`}>
                              <Pencil className="h-4 w-4 mr-2" /> Edit Entity
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => toast({ title: "Entity deactivated", description: `${entity.entityName} has been deactivated.` })} data-testid={`menu-deactivate-${entity.id}`}>
                              <Ban className="h-4 w-4 mr-2" /> Deactivate Entity
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => toast({ title: "Entity archived", description: `${entity.entityName} has been archived.` })} data-testid={`menu-archive-${entity.id}`}>
                              <Archive className="h-4 w-4 mr-2" /> Archive Entity
                            </DropdownMenuItem>
                          </>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => toast({ title: "Export started", description: `Exporting data for ${entity.entityName}.` })} data-testid={`menu-export-${entity.id}`}>
                          <Download className="h-4 w-4 mr-2" /> Export Entity Data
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

      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent className="max-w-lg" data-testid="modal-create-entity">
          <DialogHeader>
            <DialogTitle>Create Entity</DialogTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Use this to create an entity directly in Alevate AP. ERP-synced entities are normally created through ERP import or sync.
            </p>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-medium">Entity Code <span className="text-destructive">*</span></Label>
                <Input
                  value={createForm.entityCode}
                  onChange={e => setCreateForm(p => ({ ...p, entityCode: e.target.value.toUpperCase() }))}
                  placeholder="e.g. AU01"
                  className="mt-1 font-mono uppercase"
                  data-testid="input-create-entity-code"
                />
              </div>
              <div>
                <Label className="text-xs font-medium">Entity Name <span className="text-destructive">*</span></Label>
                <Input
                  value={createForm.entityName}
                  onChange={e => setCreateForm(p => ({ ...p, entityName: e.target.value }))}
                  placeholder="e.g. Acme Australia Pty Ltd"
                  className="mt-1"
                  data-testid="input-create-entity-name"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-medium">Country <span className="text-destructive">*</span></Label>
                <Select value={createForm.country} onValueChange={v => setCreateForm(p => ({ ...p, country: v }))}>
                  <SelectTrigger className="mt-1" data-testid="select-create-country"><SelectValue placeholder="Select country" /></SelectTrigger>
                  <SelectContent>
                    {COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs font-medium">Currency <span className="text-destructive">*</span></Label>
                <Select value={createForm.currency} onValueChange={v => setCreateForm(p => ({ ...p, currency: v }))}>
                  <SelectTrigger className="mt-1" data-testid="select-create-currency"><SelectValue placeholder="Select currency" /></SelectTrigger>
                  <SelectContent>
                    {CURRENCIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-medium">AP Enabled</Label>
                <Select value={createForm.apEnabled} onValueChange={v => setCreateForm(p => ({ ...p, apEnabled: v as "yes" | "no" }))}>
                  <SelectTrigger className="mt-1" data-testid="select-create-ap-enabled"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="yes">Yes</SelectItem>
                    <SelectItem value="no">No</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs font-medium">Status</Label>
                <Select value={createForm.status} onValueChange={v => setCreateForm(p => ({ ...p, status: v as EntityStatus }))}>
                  <SelectTrigger className="mt-1" data-testid="select-create-status"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Pending Setup">Pending Setup</SelectItem>
                    <SelectItem value="Inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="border-t pt-3">
              <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wide">Optional Details</p>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs font-medium">ERP System</Label>
                    <Input
                      value={createForm.erpSystem}
                      onChange={e => setCreateForm(p => ({ ...p, erpSystem: e.target.value }))}
                      placeholder="e.g. SAP, Oracle"
                      className="mt-1"
                      data-testid="input-create-erp-system"
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-medium">Legal Name</Label>
                    <Input
                      value={createForm.legalName}
                      onChange={e => setCreateForm(p => ({ ...p, legalName: e.target.value }))}
                      placeholder="Legal entity name"
                      className="mt-1"
                      data-testid="input-create-legal-name"
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-xs font-medium">Registered Address</Label>
                  <Input
                    value={createForm.address}
                    onChange={e => setCreateForm(p => ({ ...p, address: e.target.value }))}
                    placeholder="Street address"
                    className="mt-1"
                    data-testid="input-create-address"
                  />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label className="text-xs font-medium">City</Label>
                    <Input value={createForm.city} onChange={e => setCreateForm(p => ({ ...p, city: e.target.value }))} className="mt-1" data-testid="input-create-city" />
                  </div>
                  <div>
                    <Label className="text-xs font-medium">Region / State</Label>
                    <Input value={createForm.region} onChange={e => setCreateForm(p => ({ ...p, region: e.target.value }))} className="mt-1" data-testid="input-create-region" />
                  </div>
                  <div>
                    <Label className="text-xs font-medium">Postal Code</Label>
                    <Input value={createForm.postalCode} onChange={e => setCreateForm(p => ({ ...p, postalCode: e.target.value }))} className="mt-1" data-testid="input-create-postal" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs font-medium">Time Zone</Label>
                    <Select value={createForm.timeZone} onValueChange={v => setCreateForm(p => ({ ...p, timeZone: v }))}>
                      <SelectTrigger className="mt-1" data-testid="select-create-timezone"><SelectValue placeholder="Select time zone" /></SelectTrigger>
                      <SelectContent>
                        {TIMEZONES.map(tz => <SelectItem key={tz} value={tz}>{tz}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs font-medium">Primary AP Contact</Label>
                    <Input
                      value={createForm.primaryAPContact}
                      onChange={e => setCreateForm(p => ({ ...p, primaryAPContact: e.target.value }))}
                      placeholder="Contact name"
                      className="mt-1"
                      data-testid="input-create-ap-contact"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-md bg-muted/40 text-xs text-muted-foreground">
              <Info className="h-3.5 w-3.5 flex-shrink-0" />
              Source will be set to <strong className="text-foreground mx-0.5">Alevate Managed</strong>. ERP import settings, business rules, and tax mappings are configured in Global Settings.
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowCreateModal(false); setCreateForm(defaultCreateForm); }} data-testid="button-cancel-create-entity">
              Cancel
            </Button>
            <Button onClick={handleCreateEntity} data-testid="button-submit-create-entity">
              Create Entity
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
