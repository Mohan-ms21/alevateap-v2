import { useState, useMemo, useRef, useEffect } from "react";
import { Link, useRoute, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Tooltip, TooltipContent, TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Building2, ChevronLeft, ChevronRight, Copy, Camera, X, Plus,
  MapPin, Eye, EyeOff, Lock, Pencil, Trash2, ExternalLink,
  RefreshCw, Download, Send, MoreHorizontal, Settings, AlignLeft,
  BookOpen, Check,
} from "lucide-react";
import {
  mockEntities, ENTITY_STATUS_COLORS, ERP_BADGE_COLORS, formatNumber,
  type Entity, type EntityStatus, type EntitySource, type APContact, type AdditionalVATRegistration, type ActivityEvent,
} from "@/data/masterDataMockData";
import { useToast } from "@/hooks/use-toast";

function getInitials(name: string): string {
  return name.split(" ").map(w => w[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
}

function maskValue(value: string): string {
  if (value.length <= 3) return value;
  return value.substring(0, 3) + "\u2022".repeat(Math.min(value.length - 3, 8));
}

function formatSyncTime(dateStr?: string | null): string {
  if (!dateStr) return "Never";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + ", " +
    d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

function formatDateStr(dateStr?: string): string {
  if (!dateStr) return "\u2014";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function formatEntityCurrency(value: number, currency: string): string {
  const symbols: Record<string, string> = { USD: "$", EUR: "\u20AC", GBP: "\u00A3", CAD: "C$", SGD: "S$", AUD: "A$" };
  const sym = symbols[currency] || currency + " ";
  if (value >= 1000000) return `${sym}${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${sym}${(value / 1000).toFixed(0)}K`;
  return `${sym}${value.toLocaleString()}`;
}

function buildMapsUrl(address: Entity["address"]): string | null {
  if (!address.city || !address.country) return null;
  const parts = [address.street, address.district, address.city, address.postalCode, address.region, address.country].filter(Boolean);
  return `https://maps.google.com/?q=${encodeURIComponent(parts.join(", "))}`;
}

function StatusPill({ status }: { status: EntityStatus }) {
  const c = ENTITY_STATUS_COLORS[status];
  return (
    <Badge className="no-default-hover-elevate no-default-active-elevate border-0 text-xs" style={{ backgroundColor: c.bg, color: c.text }} data-testid={`badge-status-${status.toLowerCase().replace(/\s+/g, "-")}`}>
      {status}
    </Badge>
  );
}

function SourceBadge({ source }: { source: EntitySource }) {
  const isERP = source === "ERP Synced";
  return (
    <Badge
      className="no-default-hover-elevate no-default-active-elevate border-0 text-xs"
      style={{ backgroundColor: isERP ? "#EFF6FF" : "#FDF4FF", color: isERP ? "#1D4ED8" : "#7E22CE" }}
      data-testid="badge-source"
    >
      {source}
    </Badge>
  );
}

function APEnabledBadge({ enabled }: { enabled: boolean }) {
  return (
    <Badge
      className="no-default-hover-elevate no-default-active-elevate border-0 text-xs"
      style={{ backgroundColor: enabled ? "#DCFCE7" : "#FEF2F2", color: enabled ? "#16A34A" : "#DC2626" }}
      data-testid="badge-ap-enabled"
    >
      AP {enabled ? "Enabled" : "Disabled"}
    </Badge>
  );
}

function DetailRow({ label, children, locked }: { label: string; children: React.ReactNode; locked?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-2 py-2 border-b last:border-b-0" data-testid={`field-${label.toLowerCase().replace(/\s+/g, "-")}`}>
      <span className="text-sm text-muted-foreground flex items-center gap-1">
        {label}
        {locked && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Lock className="h-3 w-3 text-muted-foreground/50 cursor-help flex-shrink-0" />
            </TooltipTrigger>
            <TooltipContent>Managed in ERP. Request an ERP change to update this field.</TooltipContent>
          </Tooltip>
        )}
      </span>
      <span className="text-sm font-medium text-right">{children}</span>
    </div>
  );
}

function BoolField({ value }: { value: boolean }) {
  return (
    <Badge
      className="no-default-hover-elevate no-default-active-elevate border-0 text-xs"
      style={{ backgroundColor: value ? "#DCFCE7" : "#F3F4F6", color: value ? "#16A34A" : "#6B7280" }}
    >
      {value ? "Yes" : "No"}
    </Badge>
  );
}

type TabId = "overview" | "tax" | "financials" | "activity";

export default function EntityDetail() {
  const [, params] = useRoute("/master-data/entities/:entityId");
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const entityId = params?.entityId;

  const allEntities = mockEntities;
  const currentIndex = allEntities.findIndex(e => e.id === entityId);
  const entity = currentIndex >= 0 ? allEntities[currentIndex] : null;

  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [revealedFields, setRevealedFields] = useState<Set<string>>(new Set());
  const [localEntity, setLocalEntity] = useState<Entity | null>(entity);
  const [showAddContact, setShowAddContact] = useState(false);
  const [showEditContact, setShowEditContact] = useState<number | null>(null);
  const [showAddVat, setShowAddVat] = useState(false);
  const [contactForm, setContactForm] = useState({ name: "", role: "AP Manager", email: "", phone: "" });
  const [vatForm, setVatForm] = useState({ country: "", vatNumber: "" });
  const [activityTimeFilter, setActivityTimeFilter] = useState("30d");
  const [activityTypeFilter, setActivityTypeFilter] = useState("all");
  const [syncing, setSyncing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (entity) {
      setLocalEntity(entity);
      setRevealedFields(new Set());
      setActiveTab("overview");
      setShowAddContact(false);
      setShowAddVat(false);
      setShowEditContact(null);
      setContactForm({ name: "", role: "AP Manager", email: "", phone: "" });
      setVatForm({ country: "", vatNumber: "" });
    }
  }, [entityId]);

  if (!entity || !localEntity) {
    return (
      <div className="space-y-6 p-6" data-testid="page-entity-not-found">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/master-data/entities" className="hover:text-foreground transition-colors flex items-center gap-1" data-testid="link-breadcrumb-entities">
            <ChevronLeft className="h-3.5 w-3.5" />
            Entities
          </Link>
        </div>
        <div className="text-center py-16">
          <Building2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
          <h2 className="text-lg font-semibold" data-testid="text-entity-not-found">Entity Not Found</h2>
          <p className="text-muted-foreground mt-1">The entity you are looking for does not exist.</p>
          <Link href="/master-data/entities">
            <Button variant="outline" className="mt-4" data-testid="button-back-to-entities">Back to Entities</Button>
          </Link>
        </div>
      </div>
    );
  }

  const erpBadge = ERP_BADGE_COLORS[entity.erpSystemId];
  const mapsUrl = buildMapsUrl(entity.address);
  const isERPSynced = entity.source === "ERP Synced";

  const tabs: { id: TabId; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "tax", label: "Tax & Compliance" },
    { id: "financials", label: "Financials" },
    { id: "activity", label: "Activity" },
  ];

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({ title: "Copied", description: `${code} copied to clipboard` });
  };

  const toggleReveal = (fieldKey: string) => {
    const next = new Set(revealedFields);
    if (next.has(fieldKey)) {
      next.delete(fieldKey);
    } else {
      next.add(fieldKey);
      const newEvent: ActivityEvent = {
        date: new Date().toISOString(),
        type: "tax_reveal",
        title: "Sensitive field revealed",
        detail: `Field: ${fieldKey} · Mohanraja Sivakumar (${entity.entityCode})`,
      };
      setLocalEntity(prev => prev ? { ...prev, activity: [newEvent, ...prev.activity] } : prev);
    }
    setRevealedFields(next);
  };

  const handleAddContact = () => {
    if (!contactForm.name || !contactForm.email) return;
    const c: APContact = { ...contactForm };
    setLocalEntity(prev => prev ? { ...prev, apContacts: [...prev.apContacts, c] } : prev);
    setContactForm({ name: "", role: "AP Manager", email: "", phone: "" });
    setShowAddContact(false);
    toast({ title: "Contact added" });
  };

  const handleEditContact = () => {
    if (showEditContact === null || !contactForm.name || !contactForm.email) return;
    setLocalEntity(prev => {
      if (!prev) return prev;
      const updated = [...prev.apContacts];
      updated[showEditContact] = { ...contactForm };
      return { ...prev, apContacts: updated };
    });
    setShowEditContact(null);
    setContactForm({ name: "", role: "AP Manager", email: "", phone: "" });
    toast({ title: "Contact updated" });
  };

  const handleRemoveContact = (idx: number) => {
    setLocalEntity(prev => prev ? { ...prev, apContacts: prev.apContacts.filter((_, i) => i !== idx) } : prev);
    toast({ title: "Contact removed" });
  };

  const handleAddVat = () => {
    if (!vatForm.country || !vatForm.vatNumber) return;
    const v: AdditionalVATRegistration = {
      country: vatForm.country,
      countryCode: vatForm.country.substring(0, 2).toUpperCase(),
      countryFlag: "",
      vatNumber: vatForm.vatNumber,
      source: "alevate",
      status: "Active",
    };
    setLocalEntity(prev => prev ? { ...prev, additionalVatRegistrations: [...prev.additionalVatRegistrations, v] } : prev);
    setVatForm({ country: "", vatNumber: "" });
    setShowAddVat(false);
    toast({ title: "VAT registration added" });
  };

  const handleRemoveVat = (idx: number) => {
    setLocalEntity(prev => prev ? { ...prev, additionalVatRegistrations: prev.additionalVatRegistrations.filter((_, i) => i !== idx) } : prev);
    toast({ title: "VAT registration removed" });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast({ title: "File too large", description: "Maximum file size is 2MB.", variant: "destructive" });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setLocalEntity(prev => prev ? { ...prev, logo: reader.result as string } : prev);
      toast({ title: "Logo uploaded" });
    };
    reader.readAsDataURL(file);
  };

  const filteredActivity = useMemo(() => {
    if (!localEntity) return [];
    let events = localEntity.activity;
    const now = Date.now();
    if (activityTimeFilter === "30d") events = events.filter(e => now - new Date(e.date).getTime() < 30 * 86400000);
    else if (activityTimeFilter === "90d") events = events.filter(e => now - new Date(e.date).getTime() < 90 * 86400000);
    if (activityTypeFilter === "erp_sync") events = events.filter(e => e.type === "sync");
    else if (activityTypeFilter === "manual") events = events.filter(e => e.type !== "sync");
    return events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [localEntity?.activity, activityTimeFilter, activityTypeFilter]);

  const navigateToEntity = (idx: number) => {
    if (idx >= 0 && idx < allEntities.length) {
      navigate(`/master-data/entities/${allEntities[idx].id}`);
    }
  };

  const eventDotColors: Record<string, string> = {
    sync: "bg-blue-400",
    tax_reveal: "bg-amber-500",
    note: "bg-muted-foreground/40",
    contact: "bg-[#FA1468]",
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-5 py-4 space-y-4">
          <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/svg+xml" className="hidden" onChange={handleLogoUpload} data-testid="input-logo-upload" />

          <div className="flex items-center gap-2 text-sm text-muted-foreground" data-testid="breadcrumb-nav">
            <Link href="/master-data" className="transition-colors" data-testid="link-breadcrumb-master-data">Master Data</Link>
            <span>/</span>
            <Link href="/master-data/entities" className="transition-colors" data-testid="link-breadcrumb-entities">Entities</Link>
            <span>/</span>
            <span className="text-foreground font-medium" data-testid="link-breadcrumb-current">{entity.entityName}</span>
          </div>

          <div className="flex items-start gap-4">
            <div className="relative group/avatar flex-shrink-0">
              <Avatar className="h-12 w-12">
                <AvatarFallback className="bg-gradient-to-br from-[#4A1259] to-[#8C1C58] text-white text-base font-semibold">
                  {getInitials(entity.entityName)}
                </AvatarFallback>
              </Avatar>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center invisible group-hover/avatar:visible transition-all cursor-pointer"
                    data-testid="button-upload-logo"
                  >
                    <Camera className="h-4 w-4 text-white" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Upload Logo</TooltipContent>
              </Tooltip>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <h1 className="text-xl font-semibold leading-tight" data-testid="text-entity-name">{entity.entityName}</h1>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-[13px] font-mono text-muted-foreground" data-testid="text-entity-code">{entity.entityCode}</span>
                    <button onClick={() => handleCopyCode(entity.entityCode)} className="text-muted-foreground hover:text-foreground" data-testid="button-copy-code">
                      <Copy className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap mt-2">
                    {erpBadge && (
                      <Badge className="no-default-hover-elevate no-default-active-elevate border-0 text-xs" style={{ backgroundColor: erpBadge.bg, color: erpBadge.text }} data-testid="badge-erp">
                        {erpBadge.label}
                      </Badge>
                    )}
                    <span className="text-sm flex items-center gap-1.5">
                      {entity.source === "ERP Synced" && (
                        <img src={`https://flagcdn.com/20x15/${entity.countryCode.toLowerCase()}.png`} alt={entity.country} className="inline-block w-5 h-auto rounded-sm" />
                      )}
                      {entity.country}
                    </span>
                    <span className="text-sm font-mono text-muted-foreground">{entity.currency}</span>
                    <SourceBadge source={entity.source} />
                    <APEnabledBadge enabled={entity.apEnabled} />
                    <StatusPill status={entity.status} />
                  </div>
                  <div className="text-xs text-muted-foreground mt-1.5">
                    Last synced: {formatSyncTime(entity.lastSynced)}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {!isERPSynced && (
                    <Button size="sm" variant="outline" data-testid="button-edit-entity">
                      <Pencil className="h-3.5 w-3.5 mr-1.5" />
                      Edit
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={syncing}
                    onClick={() => {
                      setSyncing(true);
                      setTimeout(() => { setSyncing(false); toast({ title: "Entity synced", description: `${entity.entityName} synced successfully.` }); }, 1500);
                    }}
                    data-testid="button-sync-entity"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${syncing ? "animate-spin" : ""}`} />
                    Sync Entity
                  </Button>
                  {isERPSynced && (
                    <Button size="sm" variant="outline" onClick={() => toast({ title: "ERP change request submitted" })} data-testid="button-request-erp-change">
                      <Send className="h-3.5 w-3.5 mr-1.5" />
                      Request ERP Change
                    </Button>
                  )}
                  <Button size="sm" variant="outline" onClick={() => toast({ title: "Export started" })} data-testid="button-export-entity">
                    <Download className="h-3.5 w-3.5 mr-1.5" />
                    Export
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button size="icon" variant="outline" data-testid="button-more-actions">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => navigate(`/invoices?entity=${entity.entityCode}`)}>
                        View Invoices
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate(`/purchase-orders?entity=${entity.entityCode}`)}>
                        View Purchase Orders
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate(`/suppliers?entity=${entity.entityCode}`)}>
                        View Suppliers
                      </DropdownMenuItem>
                      {!isERPSynced && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => toast({ title: "Entity deactivated" })}>Deactivate Entity</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => toast({ title: "Entity archived" })}>Archive Entity</DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </div>
          </div>

          <div className="flex border-b sticky top-0 bg-background z-40">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 text-sm py-2.5 text-center transition-colors ${
                  activeTab === tab.id
                    ? "text-[#FA1468] font-semibold border-b-2 border-[#FA1468]"
                    : "text-muted-foreground"
                }`}
                data-testid={`tab-${tab.id}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "overview" && (
            <div className="grid grid-cols-5 gap-4">
              <div className="col-span-3 space-y-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3 pt-4 px-4">
                    <CardTitle className="text-sm font-semibold">Entity Summary</CardTitle>
                    {isERPSynced && (
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Lock className="h-3 w-3" /> ERP-owned
                      </span>
                    )}
                  </CardHeader>
                  <CardContent className="pt-0 px-4 pb-4">
                    <DetailRow label="Entity Code" locked={isERPSynced}>
                      <span className="font-mono">{entity.entityCode}</span>
                    </DetailRow>
                    <DetailRow label="Entity Name" locked={isERPSynced}>{entity.entityName}</DetailRow>
                    <DetailRow label="Legal Name" locked={isERPSynced}>{entity.legalName}</DetailRow>
                    <DetailRow label="ERP System" locked={isERPSynced}>
                      {erpBadge ? (
                        <Badge className="no-default-hover-elevate no-default-active-elevate border-0 text-xs" style={{ backgroundColor: erpBadge.bg, color: erpBadge.text }}>
                          {erpBadge.label}
                        </Badge>
                      ) : entity.erpSystemId}
                    </DetailRow>
                    {entity.entityType && (
                      <DetailRow label="ERP Object Type" locked={isERPSynced}>{entity.entityType}</DetailRow>
                    )}
                    <DetailRow label="Source">
                      <SourceBadge source={entity.source} />
                    </DetailRow>
                    <DetailRow label="Country" locked={isERPSynced}>
                      <span className="flex items-center gap-1.5 justify-end">
                        {entity.source === "ERP Synced" && (
                          <img src={`https://flagcdn.com/20x15/${entity.countryCode.toLowerCase()}.png`} alt={entity.country} className="inline-block w-5 h-auto rounded-sm" />
                        )}
                        {entity.country}
                      </span>
                    </DetailRow>
                    <DetailRow label="Currency" locked={isERPSynced}><span className="font-mono">{entity.currency}</span></DetailRow>
                    <DetailRow label="AP Enabled"><APEnabledBadge enabled={entity.apEnabled} /></DetailRow>
                    <DetailRow label="Status"><StatusPill status={entity.status} /></DetailRow>
                    <DetailRow label="Last Synced">{formatSyncTime(entity.lastSynced)}</DetailRow>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3 pt-4 px-4">
                    <CardTitle className="text-sm font-semibold">Registered Address</CardTitle>
                    <div className="flex items-center gap-2">
                      {isERPSynced && <span className="text-xs text-muted-foreground flex items-center gap-1"><Lock className="h-3 w-3" /> ERP-owned</span>}
                      {mapsUrl ? (
                        <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-[#FA1468] inline-flex items-center gap-1" data-testid="link-open-in-maps">
                          Open in Maps <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-xs text-muted-foreground/50 inline-flex items-center gap-1 cursor-not-allowed">
                              <MapPin className="h-3 w-3" /> Maps
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>Address incomplete</TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0 px-4 pb-4">
                    <div className="text-sm space-y-0.5 bg-muted/30 rounded-md p-3">
                      {entity.address.street && <p>{entity.address.street}</p>}
                      {entity.address.district && <p>{entity.address.district}</p>}
                      <p>{[entity.address.city, entity.address.postalCode].filter(Boolean).join(" ")}</p>
                      {entity.address.region && <p>{entity.address.region}</p>}
                      <p className="flex items-center gap-1.5">
                        {entity.source === "ERP Synced" && (
                          <img src={`https://flagcdn.com/20x15/${entity.countryCode.toLowerCase()}.png`} alt={entity.address.country} className="inline-block w-5 h-auto rounded-sm" />
                        )}
                        {entity.address.country}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3 pt-4 px-4">
                    <CardTitle className="text-sm font-semibold">Related Configuration</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0 px-4 pb-4 space-y-2">
                    <button
                      onClick={() => toast({ title: "Opening Global Settings", description: `Entity ${entity.entityCode} scope pre-selected.` })}
                      className="w-full flex items-center justify-between p-3 rounded-md bg-muted/30 hover-elevate text-left"
                      data-testid="link-global-settings"
                    >
                      <div className="flex items-center gap-2.5">
                        <Settings className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <div>
                          <p className="text-sm font-medium">Global Settings</p>
                          <p className="text-xs text-muted-foreground">Fiscal periods, approval governance, posting controls</p>
                        </div>
                      </div>
                      <ExternalLink className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                    </button>
                    <button
                      onClick={() => toast({ title: "Opening Field Settings", description: `Entity ${entity.entityCode} scope pre-selected.` })}
                      className="w-full flex items-center justify-between p-3 rounded-md bg-muted/30 hover-elevate text-left"
                      data-testid="link-field-settings"
                    >
                      <div className="flex items-center gap-2.5">
                        <AlignLeft className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <div>
                          <p className="text-sm font-medium">Field Settings</p>
                          <p className="text-xs text-muted-foreground">Required fields, validation rules, custom fields</p>
                        </div>
                      </div>
                      <ExternalLink className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                    </button>
                    <button
                      onClick={() => toast({ title: "Opening Business Rules", description: `Entity ${entity.entityCode} scope pre-selected.` })}
                      className="w-full flex items-center justify-between p-3 rounded-md bg-muted/30 hover-elevate text-left"
                      data-testid="link-business-rules"
                    >
                      <div className="flex items-center gap-2.5">
                        <BookOpen className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <div>
                          <p className="text-sm font-medium">Business Rules</p>
                          <p className="text-xs text-muted-foreground">Matching rules, routing, auto-approval conditions</p>
                        </div>
                      </div>
                      <ExternalLink className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                    </button>
                  </CardContent>
                </Card>
              </div>

              <div className="col-span-2 space-y-4">
                <Card>
                  <CardHeader className="pb-3 pt-4 px-4">
                    <CardTitle className="text-sm font-semibold">AP Usage</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0 px-4 pb-4">
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => navigate("/invoices")}
                        className="text-center p-3 rounded-md bg-muted/30 hover-elevate cursor-pointer"
                        data-testid="kpi-invoices-ytd"
                      >
                        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Invoices YTD</p>
                        <p className="text-xl font-bold mt-1">{formatNumber(entity.invoicesYtd)}</p>
                      </button>
                      <div className="text-center p-3 rounded-md bg-muted/30" data-testid="kpi-spend-ytd">
                        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Spend YTD</p>
                        <p className="text-xl font-bold mt-1">{formatEntityCurrency(entity.spendYtd, entity.currency)}</p>
                        <p className="text-[10px] text-muted-foreground">{entity.currency}</p>
                      </div>
                      <div className="text-center p-3 rounded-md bg-muted/30" data-testid="kpi-open-invoices">
                        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Open Invoices</p>
                        <p className="text-xl font-bold mt-1">{entity.openInvoices}</p>
                      </div>
                      <button
                        onClick={() => navigate("/purchase-orders")}
                        className="text-center p-3 rounded-md bg-muted/30 hover-elevate cursor-pointer"
                        data-testid="kpi-open-pos"
                      >
                        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Open POs</p>
                        <p className="text-xl font-bold mt-1">{entity.openPOs}</p>
                        <p className="text-[10px] text-muted-foreground">{formatEntityCurrency(entity.openPOValue, entity.currency)}</p>
                      </button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3 pt-4 px-4">
                    <CardTitle className="text-sm font-semibold">AP Contacts</CardTitle>
                    <Button variant="ghost" size="sm" onClick={() => setShowAddContact(true)} data-testid="button-add-contact">
                      <Plus className="h-3.5 w-3.5 mr-1" /> Add
                    </Button>
                  </CardHeader>
                  <CardContent className="pt-0 px-4 pb-4">
                    {localEntity.apContacts.length === 0 && !showAddContact ? (
                      <div className="border border-dashed rounded-md p-4 text-center">
                        <p className="text-sm text-muted-foreground">No AP contacts on record.</p>
                        <Button variant="ghost" size="sm" className="mt-2" onClick={() => setShowAddContact(true)} data-testid="button-add-contact-empty">
                          <Plus className="h-3.5 w-3.5 mr-1" /> Add Contact
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {localEntity.apContacts.map((c, i) => (
                          <div key={i} className="flex items-center gap-2.5 p-2.5 bg-muted/30 rounded-md" data-testid={`contact-card-${i}`}>
                            <Avatar className="h-7 w-7 flex-shrink-0">
                              <AvatarFallback className="text-[10px] bg-muted">{getInitials(c.name)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium truncate">{c.name}</p>
                              <p className="text-xs text-muted-foreground truncate">{c.role}</p>
                              {c.email && <p className="text-xs text-muted-foreground truncate">{c.email}</p>}
                            </div>
                            <div className="flex gap-1 flex-shrink-0">
                              <Button variant="ghost" size="icon" onClick={() => { setShowEditContact(i); setContactForm({ name: c.name, role: c.role, email: c.email, phone: c.phone }); }} data-testid={`button-edit-contact-${i}`}>
                                <Pencil className="h-3 w-3" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => handleRemoveContact(i)} data-testid={`button-remove-contact-${i}`}>
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    {showEditContact !== null && (
                      <div className="mt-3 p-3 border rounded-md space-y-2.5" data-testid="form-edit-contact">
                        <p className="text-xs font-semibold text-muted-foreground">Edit Contact</p>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label className="text-xs">Name *</Label>
                            <Input value={contactForm.name} onChange={e => setContactForm(p => ({ ...p, name: e.target.value }))} className="mt-1" data-testid="input-edit-contact-name" />
                          </div>
                          <div>
                            <Label className="text-xs">Role</Label>
                            <Select value={contactForm.role} onValueChange={v => setContactForm(p => ({ ...p, role: v }))}>
                              <SelectTrigger className="mt-1" data-testid="select-edit-contact-role"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="AP Manager">AP Manager</SelectItem>
                                <SelectItem value="Finance Director">Finance Director</SelectItem>
                                <SelectItem value="Controller">Controller</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label className="text-xs">Email *</Label>
                            <Input value={contactForm.email} onChange={e => setContactForm(p => ({ ...p, email: e.target.value }))} className="mt-1" data-testid="input-edit-contact-email" />
                          </div>
                          <div>
                            <Label className="text-xs">Phone</Label>
                            <Input value={contactForm.phone} onChange={e => setContactForm(p => ({ ...p, phone: e.target.value }))} className="mt-1" data-testid="input-edit-contact-phone" />
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end">
                          <Button variant="ghost" size="sm" onClick={() => { setShowEditContact(null); setContactForm({ name: "", role: "AP Manager", email: "", phone: "" }); }} data-testid="button-cancel-edit-contact">Cancel</Button>
                          <Button size="sm" onClick={handleEditContact} data-testid="button-save-edit-contact">Save</Button>
                        </div>
                      </div>
                    )}
                    {showAddContact && (
                      <div className="mt-3 p-3 border rounded-md space-y-2.5" data-testid="form-add-contact">
                        <p className="text-xs font-semibold text-muted-foreground">Add Contact</p>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label className="text-xs">Name *</Label>
                            <Input value={contactForm.name} onChange={e => setContactForm(p => ({ ...p, name: e.target.value }))} className="mt-1" data-testid="input-add-contact-name" />
                          </div>
                          <div>
                            <Label className="text-xs">Role</Label>
                            <Select value={contactForm.role} onValueChange={v => setContactForm(p => ({ ...p, role: v }))}>
                              <SelectTrigger className="mt-1" data-testid="select-add-contact-role"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="AP Manager">AP Manager</SelectItem>
                                <SelectItem value="Finance Director">Finance Director</SelectItem>
                                <SelectItem value="Controller">Controller</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label className="text-xs">Email *</Label>
                            <Input value={contactForm.email} onChange={e => setContactForm(p => ({ ...p, email: e.target.value }))} className="mt-1" data-testid="input-add-contact-email" />
                          </div>
                          <div>
                            <Label className="text-xs">Phone</Label>
                            <Input value={contactForm.phone} onChange={e => setContactForm(p => ({ ...p, phone: e.target.value }))} className="mt-1" data-testid="input-add-contact-phone" />
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end">
                          <Button variant="ghost" size="sm" onClick={() => { setShowAddContact(false); setContactForm({ name: "", role: "AP Manager", email: "", phone: "" }); }} data-testid="button-cancel-add-contact">Cancel</Button>
                          <Button size="sm" onClick={handleAddContact} data-testid="button-save-add-contact">Save</Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeTab === "tax" && (
            <div className="space-y-4 max-w-2xl">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3 pt-4 px-4">
                  <CardTitle className="text-sm font-semibold">Tax Identification</CardTitle>
                  {isERPSynced && <span className="text-xs text-muted-foreground flex items-center gap-1"><Lock className="h-3 w-3" /> ERP-owned · Read only</span>}
                </CardHeader>
                <CardContent className="pt-0 px-4 pb-4">
                  <DetailRow label="Tax ID Type">{entity.taxIdType || "\u2014"}</DetailRow>
                  <div className="grid grid-cols-2 gap-2 py-2 border-b" data-testid="field-tax-id">
                    <span className="text-sm text-muted-foreground flex items-center gap-1">
                      Tax ID
                      {isERPSynced && (
                        <Tooltip>
                          <TooltipTrigger asChild><Lock className="h-3 w-3 text-muted-foreground/50 cursor-help" /></TooltipTrigger>
                          <TooltipContent>Managed in ERP. Request an ERP change to update this field.</TooltipContent>
                        </Tooltip>
                      )}
                    </span>
                    <span className="text-sm font-medium text-right flex items-center justify-end gap-2">
                      <span className="font-mono">{entity.taxId ? (revealedFields.has("taxId") ? entity.taxId : maskValue(entity.taxId)) : "\u2014"}</span>
                      {entity.taxId && (
                        <button onClick={() => toggleReveal("taxId")} className="text-muted-foreground" data-testid="button-reveal-tax-id">
                          {revealedFields.has("taxId") ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </button>
                      )}
                    </span>
                  </div>
                  {entity.vatRegistrationNumber && (
                    <div className="grid grid-cols-2 gap-2 py-2 border-b last:border-b-0" data-testid="field-vat-registration-number">
                      <span className="text-sm text-muted-foreground flex items-center gap-1">
                        VAT / GST Registration Number
                        {isERPSynced && (
                          <Tooltip>
                            <TooltipTrigger asChild><Lock className="h-3 w-3 text-muted-foreground/50 cursor-help" /></TooltipTrigger>
                            <TooltipContent>Managed in ERP.</TooltipContent>
                          </Tooltip>
                        )}
                      </span>
                      <span className="text-sm font-medium text-right flex items-center justify-end gap-2">
                        <span className="font-mono">{revealedFields.has("vatRegistrationNumber") ? entity.vatRegistrationNumber : maskValue(entity.vatRegistrationNumber)}</span>
                        <button onClick={() => toggleReveal("vatRegistrationNumber")} className="text-muted-foreground" data-testid="button-reveal-vat">
                          {revealedFields.has("vatRegistrationNumber") ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </button>
                      </span>
                    </div>
                  )}
                  <DetailRow label="Tax Jurisdiction">{entity.country}</DetailRow>
                  <DetailRow label="Tax Validation Status">
                    <Badge className="no-default-hover-elevate no-default-active-elevate border-0 text-xs" style={{ backgroundColor: "#DCFCE7", color: "#16A34A" }}>Validated</Badge>
                  </DetailRow>
                  <DetailRow label="Withholding Tax Applicable">
                    <BoolField value={false} />
                  </DetailRow>
                  <DetailRow label="Compliance Status">
                    <Badge className="no-default-hover-elevate no-default-active-elevate border-0 text-xs" style={{ backgroundColor: "#DCFCE7", color: "#16A34A" }}>Compliant</Badge>
                  </DetailRow>
                </CardContent>
              </Card>

              {(entity.additionalVatRegistrations.length > 0 || showAddVat) && (
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3 pt-4 px-4">
                    <CardTitle className="text-sm font-semibold">Additional VAT Registrations</CardTitle>
                    <Button variant="ghost" size="sm" onClick={() => setShowAddVat(true)} data-testid="button-add-vat">
                      <Plus className="h-3.5 w-3.5 mr-1" /> Add
                    </Button>
                  </CardHeader>
                  <CardContent className="pt-0 px-4 pb-4">
                    <div className="space-y-2">
                      {localEntity.additionalVatRegistrations.map((v, i) => (
                        <div key={i} className="flex items-center gap-3 p-2.5 bg-muted/30 rounded-md" data-testid={`vat-row-${i}`}>
                          <span className="text-sm flex items-center gap-1.5 min-w-[120px]">
                            <img src={`https://flagcdn.com/20x15/${v.countryCode.toLowerCase()}.png`} alt={v.country} className="inline-block w-5 h-auto rounded-sm" />
                            {v.country}
                          </span>
                          <span className="text-sm font-mono flex-1 flex items-center gap-2">
                            {revealedFields.has(`vat-${i}`) ? v.vatNumber : maskValue(v.vatNumber)}
                            <button onClick={() => toggleReveal(`vat-${i}`)} className="text-muted-foreground" data-testid={`button-reveal-vat-${i}`}>
                              {revealedFields.has(`vat-${i}`) ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                            </button>
                          </span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            {v.source === "erp" ? <><Lock className="h-3 w-3" /> ERP</> : "Alevate"}
                          </span>
                          <StatusPill status={v.status as EntityStatus} />
                          {v.source === "alevate" && (
                            <Button variant="ghost" size="icon" onClick={() => handleRemoveVat(i)} data-testid={`button-remove-vat-${i}`}>
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                    {showAddVat && (
                      <div className="mt-3 p-3 border rounded-md space-y-2.5" data-testid="form-add-vat">
                        <p className="text-xs font-semibold text-muted-foreground">Add VAT Registration</p>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label className="text-xs">Country</Label>
                            <Input value={vatForm.country} onChange={e => setVatForm(p => ({ ...p, country: e.target.value }))} className="mt-1" placeholder="e.g. Italy" data-testid="input-vat-country" />
                          </div>
                          <div>
                            <Label className="text-xs">VAT Number</Label>
                            <Input value={vatForm.vatNumber} onChange={e => setVatForm(p => ({ ...p, vatNumber: e.target.value }))} className="mt-1" placeholder="e.g. IT12345678901" data-testid="input-vat-number" />
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end">
                          <Button variant="ghost" size="sm" onClick={() => { setShowAddVat(false); setVatForm({ country: "", vatNumber: "" }); }} data-testid="button-cancel-add-vat">Cancel</Button>
                          <Button size="sm" onClick={handleAddVat} data-testid="button-save-add-vat">Save</Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {activeTab === "financials" && (
            <div className="space-y-4 max-w-2xl">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3 pt-4 px-4">
                  <CardTitle className="text-sm font-semibold">Currency</CardTitle>
                  {isERPSynced && <span className="text-xs text-muted-foreground flex items-center gap-1"><Lock className="h-3 w-3" /> ERP-owned</span>}
                </CardHeader>
                <CardContent className="pt-0 px-4 pb-4">
                  <DetailRow label="Local Currency" locked={isERPSynced}><span className="font-mono">{entity.currency}</span></DetailRow>
                  <DetailRow label="Group Currency" locked={isERPSynced}><span className="font-mono">{entity.groupCurrency}</span></DetailRow>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3 pt-4 px-4">
                  <CardTitle className="text-sm font-semibold">Payment Configuration</CardTitle>
                  {isERPSynced && <span className="text-xs text-muted-foreground flex items-center gap-1"><Lock className="h-3 w-3" /> ERP-owned</span>}
                </CardHeader>
                <CardContent className="pt-0 px-4 pb-4">
                  <DetailRow label="Default Payment Terms" locked={isERPSynced}>{entity.paymentTerms}</DetailRow>
                  <DetailRow label="Payment Methods" locked={isERPSynced}>{entity.paymentMethods.length > 0 ? entity.paymentMethods.join(", ") : "\u2014"}</DetailRow>
                  <DetailRow label="Posting Enabled" locked={isERPSynced}><BoolField value={entity.postingEnabled} /></DetailRow>
                  <DetailRow label="Payment Enabled" locked={isERPSynced}><BoolField value={entity.paymentEnabled} /></DetailRow>
                  <DetailRow label="Posting Block" locked={isERPSynced}>
                    <Badge
                      className="no-default-hover-elevate no-default-active-elevate border-0 text-xs"
                      style={{ backgroundColor: entity.postingBlock ? "#FEE2E2" : "#F3F4F6", color: entity.postingBlock ? "#DC2626" : "#6B7280" }}
                    >
                      {entity.postingBlock ? "Blocked" : "None"}
                    </Badge>
                  </DetailRow>
                  <DetailRow label="Payment Block" locked={isERPSynced}>
                    <Badge
                      className="no-default-hover-elevate no-default-active-elevate border-0 text-xs"
                      style={{ backgroundColor: entity.paymentBlock ? "#FEE2E2" : "#F3F4F6", color: entity.paymentBlock ? "#DC2626" : "#6B7280" }}
                    >
                      {entity.paymentBlock ? "Blocked" : "None"}
                    </Badge>
                  </DetailRow>
                  {entity.reconciliationAccount && (
                    <DetailRow label="Reconciliation Account" locked={isERPSynced}>
                      <span className="font-mono">{entity.reconciliationAccount}</span>
                    </DetailRow>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "activity" && (
            <div className="max-w-2xl space-y-3">
              <div className="flex items-center gap-2">
                <Select value={activityTimeFilter} onValueChange={setActivityTimeFilter}>
                  <SelectTrigger className="w-40" data-testid="select-activity-time"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30d">Last 30 days</SelectItem>
                    <SelectItem value="90d">Last 90 days</SelectItem>
                    <SelectItem value="all">All Time</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={activityTypeFilter} onValueChange={setActivityTypeFilter}>
                  <SelectTrigger className="w-40" data-testid="select-activity-type"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Events</SelectItem>
                    <SelectItem value="erp_sync">ERP Sync</SelectItem>
                    <SelectItem value="manual">Manual Changes</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {filteredActivity.length === 0 ? (
                <div className="border border-dashed rounded-md p-8 text-center">
                  <p className="text-sm text-muted-foreground">No activity events found.</p>
                </div>
              ) : (
                <div className="space-y-0">
                  {filteredActivity.map((event, i) => (
                    <div key={i} className="flex gap-3 py-3 border-b last:border-b-0" data-testid={`activity-event-${i}`}>
                      <div className="mt-1.5 flex-shrink-0">
                        <div className={`h-2.5 w-2.5 rounded-full ${eventDotColors[event.type] || "bg-muted-foreground/40"}`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">{formatDateStr(event.date)}</span>
                          <span className="text-sm font-medium">{event.title}</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{event.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="border-t px-5 py-2.5 flex items-center justify-between gap-4 bg-background">
        <Button
          variant="ghost"
          size="sm"
          disabled={currentIndex <= 0}
          onClick={() => navigateToEntity(currentIndex - 1)}
          data-testid="button-previous-entity"
        >
          <ChevronLeft className="h-4 w-4 mr-1" /> Previous
        </Button>
        <span className="text-xs text-muted-foreground" data-testid="text-entity-position">
          {currentIndex + 1} of {allEntities.length}
        </span>
        <Button
          variant="ghost"
          size="sm"
          disabled={currentIndex >= allEntities.length - 1}
          onClick={() => navigateToEntity(currentIndex + 1)}
          data-testid="button-next-entity"
        >
          Next <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </div>
  );
}
