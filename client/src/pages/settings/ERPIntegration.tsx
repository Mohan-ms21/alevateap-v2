import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import SettingsBreadcrumb from "@/components/SettingsBreadcrumb";
import {
  Link2, Check, AlertCircle, RefreshCw, ArrowLeft, ArrowRight,
  Plus, MoreVertical, Eye, EyeOff, Copy, RotateCw, Download,
  Shield, Info, CheckCircle2, XCircle, AlertTriangle, Lock,
  Send, Activity, Clock, Zap, X, Search, FileText, Loader2,
  Calendar, ChevronRight
} from "lucide-react";
import {
  standardERPs, mockSyncHistory, mockErrorLog, mockActiveFilters,
  fieldMappingTemplates, WEBHOOK_EVENTS, DATA_TYPES, FILTER_FIELDS,
  FILTER_PREVIEW_COUNTS, SUGGESTED_FILTERS, MOCK_ENTITIES_IN_SCOPE,
  ERROR_CATEGORY_CONFIG, ERP_BADGE_COLORS,
  type ERPSystem, type ERPStatus, type FilterRule, type DataType,
  type SyncHistoryEntry, type ErrorLogEntry
} from "@/data/erpIntegrationMockData";
import { useToast } from "@/hooks/use-toast";

type NavSection =
  | "erp-systems" | "api-credentials" | "outbound-webhook"
  | "data-scope" | "import-filters" | "field-mapping-guides"
  | "connection-health" | "sync-history" | "error-log";

const NAV_STRUCTURE: { label: string; items: { id: NavSection; label: string }[] }[] = [
  {
    label: "CONNECTIONS",
    items: [
      { id: "erp-systems", label: "ERP Systems" },
      { id: "api-credentials", label: "API Credentials" },
      { id: "outbound-webhook", label: "Outbound Webhook" },
    ],
  },
  {
    label: "DATA CONFIGURATION",
    items: [
      { id: "data-scope", label: "Data Scope" },
      { id: "import-filters", label: "Import Filters" },
      { id: "field-mapping-guides", label: "Field Mapping Guides" },
    ],
  },
  {
    label: "MONITORING",
    items: [
      { id: "connection-health", label: "Connection Health" },
      { id: "sync-history", label: "Sync History" },
      { id: "error-log", label: "Error Log" },
    ],
  },
];

function ERPBadge({ badge, color, size = "default" }: { badge: string; color: string; size?: "default" | "sm" }) {
  return (
    <div
      className={`rounded-md flex items-center justify-center font-bold text-white no-default-hover-elevate no-default-active-elevate ${size === "sm" ? "h-6 w-8 text-[9px]" : "h-9 px-2.5 text-xs"}`}
      style={{ backgroundColor: color }}
      data-testid={`badge-erp-${badge.toLowerCase()}`}
    >
      {badge}
    </div>
  );
}

function StatusPill({ status }: { status: ERPStatus }) {
  switch (status) {
    case "connected":
      return <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 no-default-hover-elevate no-default-active-elevate"><Check className="h-3 w-3 mr-1" />Connected</Badge>;
    case "auth-error":
      return <Badge variant="secondary" className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 no-default-hover-elevate no-default-active-elevate"><AlertCircle className="h-3 w-3 mr-1" />Auth Error</Badge>;
    case "syncing":
      return <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 no-default-hover-elevate no-default-active-elevate"><Loader2 className="h-3 w-3 mr-1 animate-spin" />Syncing</Badge>;
    default:
      return <Badge variant="outline" className="no-default-hover-elevate no-default-active-elevate">Not Connected</Badge>;
  }
}

function HealthStatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; className: string }> = {
    healthy: { label: "Healthy", className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
    degraded: { label: "Degraded", className: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" },
    error: { label: "Error", className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
    "no-data": { label: "No Data", className: "bg-muted text-muted-foreground" },
  };
  const c = config[status] || config["no-data"];
  return <Badge variant="secondary" className={`${c.className} no-default-hover-elevate no-default-active-elevate`}>{c.label}</Badge>;
}

function SyncStatusPill({ status }: { status: string }) {
  const config: Record<string, { label: string; icon: typeof Check; className: string }> = {
    success: { label: "Success", icon: CheckCircle2, className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
    partial: { label: "Partial", icon: AlertTriangle, className: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" },
    failed: { label: "Failed", icon: XCircle, className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
  };
  const c = config[status] || config.success;
  const Icon = c.icon;
  return <Badge variant="secondary" className={`${c.className} no-default-hover-elevate no-default-active-elevate`}><Icon className="h-3 w-3 mr-1" />{c.label}</Badge>;
}

export default function ERPIntegration() {
  const { toast } = useToast();
  const [activeSection, setActiveSection] = useState<NavSection>("erp-systems");
  const [connectedERPs, setConnectedERPs] = useState<ERPSystem[]>(standardERPs);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [connectERPType, setConnectERPType] = useState("sap-s4hana");
  const [connectCustomName, setConnectCustomName] = useState("");
  const [connectEnvironment, setConnectEnvironment] = useState<"Production" | "Sandbox">("Production");
  const [showRotateDialog, setShowRotateDialog] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [showWebhookSecret, setShowWebhookSecret] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState("https://middleware.acmecorp.com/alevate/approved");
  const [webhookEvents, setWebhookEvents] = useState(WEBHOOK_EVENTS);
  const [webhookTestResult, setWebhookTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [entitiesInScope, setEntitiesInScope] = useState(MOCK_ENTITIES_IN_SCOPE);
  const [historicalCutoff, setHistoricalCutoff] = useState("2022-01-01");
  const [fiscalYearOnly, setFiscalYearOnly] = useState(false);
  const [activeFilterDataType, setActiveFilterDataType] = useState<DataType>("Suppliers");
  const [filters, setFilters] = useState<Record<string, FilterRule[]>>(mockActiveFilters);
  const [syncHistoryFilter, setSyncHistoryFilter] = useState({ erp: "all", dataType: "all", direction: "all", search: "" });
  const [errorLogFilter, setErrorLogFilter] = useState({ erp: "all", dataType: "all", search: "" });
  const [errors, setErrors] = useState(mockErrorLog);
  const [syncDetailSheet, setSyncDetailSheet] = useState<SyncHistoryEntry | null>(null);
  const [errorDetailSheet, setErrorDetailSheet] = useState<ErrorLogEntry | null>(null);

  const connectedList = connectedERPs.filter(e => e.status === "connected");

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied to clipboard" });
  };

  const handleConnectERP = () => {
    if (connectERPType === "other") {
      if (!connectCustomName.trim()) return;
      const initials = connectCustomName.trim().substring(0, 2).toUpperCase();
      const newERP: ERPSystem = {
        id: `custom-${Date.now()}`,
        name: connectCustomName.trim(),
        badge: initials,
        badgeColor: ERP_BADGE_COLORS.Custom,
        status: "connected",
        environment: connectEnvironment,
        lastSync: "Just now",
        tenantId: `${connectCustomName.trim().toLowerCase().replace(/\s+/g, '-')}-001`,
        apiKey: `ak_live_${Math.random().toString(36).substring(2, 15)}`,
        apiBaseUrl: `https://api.alevateap.com/v2/inbound/${connectCustomName.trim().toLowerCase().replace(/\s+/g, '-')}-001`,
      };
      setConnectedERPs(prev => [...prev, newERP]);
      setConnectCustomName("");
    } else {
      const erp = connectedERPs.find(e => e.id === connectERPType);
      if (erp && erp.status !== "connected") {
        setConnectedERPs(prev => prev.map(e => e.id === connectERPType ? {
          ...e,
          status: "connected" as ERPStatus,
          environment: connectEnvironment,
          lastSync: "Just now",
          tenantId: `acme-corp-${e.id}`,
          apiKey: `ak_live_${Math.random().toString(36).substring(2, 15)}`,
          apiBaseUrl: `https://api.alevateap.com/v2/inbound/acme-corp-${e.id}`,
        } : e));
      }
    }
    setShowConnectModal(false);
    setActiveSection("api-credentials");
    toast({ title: "ERP connected", description: "API credentials have been generated." });
  };

  const addFilterRule = (type: "include" | "exclude") => {
    const fields = FILTER_FIELDS[activeFilterDataType];
    if (!fields || fields.length === 0) return;
    const newRule: FilterRule = {
      id: `fr-${Date.now()}`,
      type,
      field: fields[0].field,
      condition: fields[0].conditions[0],
      value: "",
    };
    setFilters(prev => ({
      ...prev,
      [activeFilterDataType]: [...(prev[activeFilterDataType] || []), newRule],
    }));
  };

  const removeFilterRule = (ruleId: string) => {
    setFilters(prev => ({
      ...prev,
      [activeFilterDataType]: (prev[activeFilterDataType] || []).filter(r => r.id !== ruleId),
    }));
  };

  const updateFilterRule = (ruleId: string, updates: Partial<FilterRule>) => {
    setFilters(prev => ({
      ...prev,
      [activeFilterDataType]: (prev[activeFilterDataType] || []).map(r => r.id === ruleId ? { ...r, ...updates } : r),
    }));
  };

  const applySuggestedFilters = () => {
    const suggested = SUGGESTED_FILTERS[activeFilterDataType];
    if (suggested) {
      setFilters(prev => ({
        ...prev,
        [activeFilterDataType]: suggested.map(f => ({ ...f, id: `fr-${Date.now()}-${Math.random()}` })),
      }));
      toast({ title: "Suggested filters applied" });
    }
  };

  const renderERPSystems = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold" data-testid="text-section-title">Connected ERP Systems</h2>
        <p className="text-sm text-muted-foreground mt-1">Add and manage ERP systems that send data to Alevate AP</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {connectedERPs.map((erp) => (
          <Card key={erp.id} className="p-4" data-testid={`card-erp-${erp.id}`}>
            <div className="flex items-center justify-between mb-3">
              <ERPBadge badge={erp.badge} color={erp.badgeColor} />
              <StatusPill status={erp.status} />
            </div>
            <h3 className="font-medium text-sm">{erp.name}</h3>
            {erp.lastSync && <p className="text-xs text-muted-foreground mt-0.5">Last sync: {erp.lastSync}</p>}
            {!erp.lastSync && erp.status === "not-connected" && <p className="text-xs text-muted-foreground mt-0.5">Not connected</p>}
            <div className="flex items-center gap-2 mt-3 flex-wrap">
              {erp.status === "connected" ? (
                <>
                  <Button variant="outline" size="sm" onClick={() => setActiveSection("api-credentials")} data-testid={`button-configure-${erp.id}`}>Configure</Button>
                  <Button variant="outline" size="sm" onClick={() => toast({ title: "Connection test passed", description: `${erp.name} is responding correctly.` })} data-testid={`button-test-${erp.id}`}>Test</Button>
                </>
              ) : (
                <Button variant="outline" size="sm" onClick={() => { setConnectERPType(erp.id); setShowConnectModal(true); }} data-testid={`button-connect-${erp.id}`}>Connect</Button>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" data-testid={`button-menu-${erp.id}`}><MoreVertical className="h-4 w-4" /></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setActiveSection("connection-health")}>View Connection Details</DropdownMenuItem>
                  <DropdownMenuItem disabled>Edit Credentials</DropdownMenuItem>
                  {erp.status === "connected" && (
                    <DropdownMenuItem className="text-destructive" onClick={() => {
                      setConnectedERPs(prev => prev.map(e => e.id === erp.id ? { ...e, status: "not-connected" as ERPStatus, lastSync: undefined, environment: undefined } : e));
                      toast({ title: "ERP disconnected" });
                    }}>Disconnect ERP</DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={() => setActiveSection("sync-history")}>View Sync Log</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </Card>
        ))}
        <Card className="p-4 border-dashed flex flex-col items-center justify-center min-h-[160px] cursor-pointer hover-elevate" onClick={() => setShowConnectModal(true)} data-testid="card-connect-erp">
          <Plus className="h-8 w-8 text-muted-foreground mb-2" />
          <span className="text-sm font-medium text-muted-foreground">Connect ERP</span>
        </Card>
      </div>
    </div>
  );

  const renderAPICredentials = () => {
    if (connectedList.length === 0) {
      return (
        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold">API Credentials</h2>
            <p className="text-sm text-muted-foreground mt-1">Share these credentials with your ERP team or middleware administrator.</p>
          </div>
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">Connect an ERP system first to generate API credentials.</p>
            <Button variant="outline" className="mt-4" onClick={() => setActiveSection("erp-systems")} data-testid="button-go-to-erp-systems">Go to ERP Systems</Button>
          </Card>
        </div>
      );
    }

    const sap = connectedList[0];
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold">API Credentials</h2>
          <p className="text-sm text-muted-foreground mt-1">Share these credentials with your ERP team or middleware administrator. Your ERP uses these to authenticate when pushing data to Alevate.</p>
        </div>
        {connectedList.map(erp => (
          <Card key={erp.id} className="p-5 space-y-5" data-testid={`card-credentials-${erp.id}`}>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <ERPBadge badge={erp.badge} color={erp.badgeColor} size="sm" />
                <span className="font-semibold text-sm">{erp.name} — API Credentials</span>
              </div>
              {erp.environment && <Badge variant="outline" className="no-default-hover-elevate no-default-active-elevate">{erp.environment}</Badge>}
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Inbound API Base URL</Label>
              <div className="flex items-center gap-2">
                <Input value={erp.apiBaseUrl || ""} readOnly className="font-mono text-xs" data-testid="input-api-url" />
                <Button variant="ghost" size="icon" onClick={() => copyToClipboard(erp.apiBaseUrl || "")} data-testid="button-copy-url"><Copy className="h-4 w-4" /></Button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">API Key</Label>
              <div className="flex items-center gap-2">
                <Input value={showApiKey ? (erp.apiKey || "") : "••••••••••••••••••••••••••••••••••••"} readOnly className="font-mono text-xs" data-testid="input-api-key" />
                <Button variant="ghost" size="icon" onClick={() => setShowApiKey(!showApiKey)} data-testid="button-toggle-api-key">
                  {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
                <Button variant="ghost" size="icon" onClick={() => copyToClipboard(erp.apiKey || "")} data-testid="button-copy-api-key"><Copy className="h-4 w-4" /></Button>
              </div>
              <Button variant="outline" size="sm" className="text-destructive" onClick={() => setShowRotateDialog(true)} data-testid="button-rotate-key">
                <RotateCw className="h-3 w-3 mr-1.5" />Rotate API Key
              </Button>
            </div>

            <div className="border-t pt-4 space-y-3">
              <h4 className="text-sm font-medium">API Documentation</h4>
              <p className="text-xs text-muted-foreground">Your ERP team needs these to configure the integration:</p>
              <div className="space-y-2">
                {[
                  { label: "OpenAPI Specification (JSON)", icon: FileText },
                  { label: "OpenAPI Specification (YAML)", icon: FileText },
                  { label: "Integration Setup Guide", icon: FileText },
                ].map(doc => (
                  <div key={doc.label} className="flex items-center justify-between p-2 rounded-md bg-muted/30">
                    <div className="flex items-center gap-2">
                      <doc.icon className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{doc.label}</span>
                    </div>
                    <Button variant="ghost" size="sm" data-testid={`button-download-${doc.label.toLowerCase().replace(/\s+/g, '-')}`}><Download className="h-3 w-3 mr-1.5" />Download</Button>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t pt-4 space-y-3">
              <h4 className="text-sm font-medium">Field Mapping Templates</h4>
              <p className="text-xs text-muted-foreground">Pre-built templates mapping {erp.name} fields to Alevate's schema:</p>
              <div className="space-y-2">
                {[`${erp.name} Field Mapping Template`, "Generic ERP Field Mapping Template"].map(tpl => (
                  <div key={tpl} className="flex items-center justify-between p-2 rounded-md bg-muted/30">
                    <div className="flex items-center gap-2">
                      <Download className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{tpl}</span>
                    </div>
                    <Button variant="ghost" size="sm"><Download className="h-3 w-3 mr-1.5" />Download</Button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-md border border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/20 p-3 flex gap-2">
              <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
              <p className="text-xs text-blue-800 dark:text-blue-300">Field transformation happens in your ERP or middleware — not in Alevate. These templates show which ERP fields map to Alevate's schema. Your ERP team uses these to configure the data transformation on their side.</p>
            </div>
          </Card>
        ))}
      </div>
    );
  };

  const renderOutboundWebhook = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Outbound Webhook — Invoice Write-back</h2>
        <p className="text-sm text-muted-foreground mt-1">When invoices are approved in Alevate, we send the payload to your endpoint. Your ERP or middleware receives it and handles the posting.</p>
      </div>
      <Card className="p-5 space-y-5" data-testid="card-webhook-config">
        <div className="space-y-1.5">
          <Label htmlFor="webhook-url" className="text-xs text-muted-foreground">Endpoint URL *</Label>
          <Input id="webhook-url" value={webhookUrl} onChange={e => setWebhookUrl(e.target.value)} placeholder="https://your-middleware.com/alevate/webhook" data-testid="input-webhook-url" />
          <p className="text-[10px] text-muted-foreground">Must be HTTPS. Your middleware or ERP integration endpoint.</p>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Webhook Secret (recommended)</Label>
          <div className="flex items-center gap-2">
            <Input value={showWebhookSecret ? "whsec_7kR3mN9pQ2sT5vX8yA1cE4fG6hJ" : "••••••••••••••••••••••••"} readOnly className="font-mono text-xs" data-testid="input-webhook-secret" />
            <Button variant="ghost" size="icon" onClick={() => setShowWebhookSecret(!showWebhookSecret)} data-testid="button-toggle-webhook-secret">
              {showWebhookSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
            <Button variant="outline" size="sm" onClick={() => toast({ title: "Secret generated" })} data-testid="button-generate-secret">Generate Secret</Button>
          </div>
          <p className="text-[10px] text-muted-foreground">We sign payloads with HMAC-SHA256. Verify the X-Alevate-Signature header to confirm requests are from us.</p>
        </div>

        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Trigger Events</Label>
          <div className="space-y-1">
            {webhookEvents.map(evt => (
              <div key={evt.id} className="flex items-center justify-between p-2 rounded-md bg-muted/30" data-testid={`webhook-event-${evt.id}`}>
                <span className="text-sm">{evt.label}</span>
                <div className="flex items-center gap-2">
                  {evt.locked && <span className="text-[10px] text-muted-foreground flex items-center gap-1"><Lock className="h-3 w-3" />Always on</span>}
                  <Switch
                    checked={evt.enabled}
                    disabled={evt.locked}
                    onCheckedChange={(checked) => setWebhookEvents(prev => prev.map(e => e.id === evt.id ? { ...e, enabled: checked } : e))}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-muted-foreground">"Always on" events cannot be disabled — they are required for correct AP ledger posting.</p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <Button variant="outline" onClick={() => {
            setWebhookTestResult({ success: true, message: "HTTP 200 · Delivered in 142ms · Received by your endpoint" });
          }} data-testid="button-test-webhook">
            <Send className="h-4 w-4 mr-1.5" />Test Webhook
          </Button>
          <Button onClick={() => toast({ title: "Webhook settings saved" })} data-testid="button-save-webhook">Save Webhook Settings</Button>
        </div>

        {webhookTestResult && (
          <div className={`p-3 rounded-md text-sm flex items-center gap-2 ${webhookTestResult.success ? "bg-green-50 dark:bg-green-950/20 text-green-800 dark:text-green-300" : "bg-red-50 dark:bg-red-950/20 text-red-800 dark:text-red-300"}`} data-testid="text-webhook-result">
            {webhookTestResult.success ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
            {webhookTestResult.message}
          </div>
        )}

        <div className="border-t pt-4 space-y-2">
          {["Webhook Payload Specification", "Webhook Integration Guide"].map(doc => (
            <div key={doc} className="flex items-center justify-between p-2 rounded-md bg-muted/30">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{doc}</span>
              </div>
              <Button variant="ghost" size="sm"><Download className="h-3 w-3 mr-1.5" />Download</Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );

  const renderDataScope = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Data Scope</h2>
        <p className="text-sm text-muted-foreground mt-1">Define which company codes and date ranges Alevate imports. Scoping reduces noise, improves matching performance, and keeps your data clean.</p>
      </div>
      <Card className="p-5 space-y-5" data-testid="card-data-scope">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="font-medium">Company Codes / Entities in Scope</Label>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => setEntitiesInScope(prev => prev.map(e => ({ ...e, selected: true })))} data-testid="button-select-all">Select All</Button>
              <Button variant="ghost" size="sm" onClick={() => setEntitiesInScope(prev => prev.map(e => ({ ...e, selected: false })))} data-testid="button-deselect-all">Deselect All</Button>
            </div>
          </div>
          <div className="space-y-1">
            {entitiesInScope.map(entity => (
              <label key={entity.code} className="flex items-center gap-3 p-2 rounded-md bg-muted/30 cursor-pointer" data-testid={`entity-scope-${entity.code}`}>
                <input
                  type="checkbox"
                  checked={entity.selected}
                  onChange={() => setEntitiesInScope(prev => prev.map(e => e.code === entity.code ? { ...e, selected: !e.selected } : e))}
                  className="rounded border-muted-foreground/50"
                  data-testid={`checkbox-entity-${entity.code}`}
                />
                <span className="text-sm font-mono">{entity.code}</span>
                <span className="text-sm">— {entity.name}</span>
                <Badge variant="outline" className="ml-auto text-[10px] no-default-hover-elevate no-default-active-elevate">{entity.erp}</Badge>
              </label>
            ))}
          </div>
        </div>

        <div className="border-t pt-4 space-y-2">
          <Label htmlFor="cutoff-date" className="font-medium">Historical Data Cutoff</Label>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">Import data created after:</span>
            <Input id="cutoff-date" type="date" value={historicalCutoff} onChange={e => setHistoricalCutoff(e.target.value)} className="w-48" data-testid="input-cutoff-date" />
          </div>
          <p className="text-[10px] text-muted-foreground">Recommended: start of your go-live fiscal year. Data before this date is not imported. Affects: POs, Suppliers, GL Accounts, all Master Data.</p>
        </div>

        <div className="border-t pt-4">
          <div className="flex items-center justify-between">
            <div>
              <Label className="font-medium">Current fiscal year only</Label>
              <p className="text-xs text-muted-foreground mt-0.5">If ON: only imports records relevant to the current fiscal year. When OFF: uses Historical Data Cutoff date above.</p>
            </div>
            <Switch checked={fiscalYearOnly} onCheckedChange={setFiscalYearOnly} data-testid="switch-fiscal-year" />
          </div>
        </div>

        <Button onClick={() => toast({ title: "Data scope saved" })} data-testid="button-save-scope">Save Scope Settings</Button>
      </Card>
    </div>
  );

  const renderImportFilters = () => {
    const currentFilters = filters[activeFilterDataType] || [];
    const includeRules = currentFilters.filter(r => r.type === "include");
    const excludeRules = currentFilters.filter(r => r.type === "exclude");
    const fields = FILTER_FIELDS[activeFilterDataType] || [];
    const preview = FILTER_PREVIEW_COUNTS[activeFilterDataType];
    const hasSuggested = SUGGESTED_FILTERS[activeFilterDataType] && currentFilters.length === 0;

    const renderRuleRow = (rule: FilterRule) => {
      const fieldDef = fields.find(f => f.field === rule.field);
      const isBooleanCondition = rule.condition === "is true" || rule.condition === "is false";
      return (
        <div key={rule.id} className="flex items-center gap-2 flex-wrap" data-testid={`filter-rule-${rule.id}`}>
          <Select value={rule.field} onValueChange={v => {
            const newFieldDef = fields.find(f => f.field === v);
            updateFilterRule(rule.id, { field: v, condition: newFieldDef?.conditions[0] || "", value: "" });
          }}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              {fields.map(f => <SelectItem key={f.field} value={f.field}>{f.field}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={rule.condition} onValueChange={v => updateFilterRule(rule.id, { condition: v })}>
            <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
            <SelectContent>
              {(fieldDef?.conditions || []).map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          {!isBooleanCondition && (
            fieldDef?.valueType === "enum" ? (
              <Select value={rule.value || ""} onValueChange={v => updateFilterRule(rule.id, { value: v })}>
                <SelectTrigger className="w-40"><SelectValue placeholder="Select..." /></SelectTrigger>
                <SelectContent>
                  {(fieldDef.enumValues || []).map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                </SelectContent>
              </Select>
            ) : (
              <Input value={rule.value || ""} onChange={e => updateFilterRule(rule.id, { value: e.target.value })} placeholder="Value..." className="w-40" data-testid={`input-filter-value-${rule.id}`} />
            )
          )}
          <Button variant="ghost" size="icon" onClick={() => removeFilterRule(rule.id)} data-testid={`button-remove-filter-${rule.id}`}><X className="h-4 w-4" /></Button>
        </div>
      );
    };

    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold">Import Filters</h2>
          <p className="text-sm text-muted-foreground mt-1">Define rules to include or exclude specific records for each data type. Filters run on every sync — records that don't match are ignored.</p>
        </div>
        <div className="flex gap-4">
          <div className="w-44 shrink-0 space-y-0.5">
            {DATA_TYPES.map(dt => (
              <button
                key={dt}
                onClick={() => setActiveFilterDataType(dt)}
                className={`w-full text-left text-sm px-3 py-1.5 rounded-md transition-colors ${activeFilterDataType === dt ? "border-l-2 border-[#FA1468] text-[#FA1468] font-medium bg-[#FA1468]/5" : "text-muted-foreground"}`}
                data-testid={`nav-filter-${dt.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {dt}
              </button>
            ))}
          </div>
          <div className="flex-1 min-w-0">
            <Card className="p-5 space-y-4" data-testid={`card-filter-${activeFilterDataType.toLowerCase().replace(/\s+/g, '-')}`}>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3 className="font-medium text-sm">{activeFilterDataType} — Import Filters</h3>
                {currentFilters.length > 0 && (
                  <Button variant="ghost" size="sm" onClick={() => setFilters(prev => ({ ...prev, [activeFilterDataType]: [] }))} data-testid="button-clear-filters">Clear All Filters</Button>
                )}
              </div>

              {hasSuggested && (
                <div className="rounded-md border border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20 p-3 space-y-2" data-testid="card-suggested-filters">
                  <p className="text-sm font-medium text-amber-800 dark:text-amber-300">Suggested Filters</p>
                  <p className="text-xs text-amber-700 dark:text-amber-400">We recommend these default filters for {activeFilterDataType}:</p>
                  <ul className="text-xs text-amber-700 dark:text-amber-400 space-y-1">
                    {SUGGESTED_FILTERS[activeFilterDataType]?.map(sf => (
                      <li key={sf.id}>• {sf.type === "exclude" ? "Exclude" : "Include"} where {sf.field} {sf.condition}{sf.value ? ` ${sf.value}` : ""}</li>
                    ))}
                  </ul>
                  <Button variant="outline" size="sm" onClick={applySuggestedFilters} data-testid="button-apply-suggested">Accept Suggested Filters</Button>
                </div>
              )}

              {fields.length > 0 ? (
                <>
                  <div className="space-y-3">
                    <div className="p-3 rounded-md bg-muted/20 border border-muted space-y-2">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Include Rules (records matching ALL rules are imported)</p>
                      {includeRules.length > 0 ? includeRules.map(renderRuleRow) : <p className="text-xs text-muted-foreground italic">No include rules defined</p>}
                    </div>
                    <div className="p-3 rounded-md bg-muted/20 border border-muted space-y-2">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Exclude Rules (records matching ANY rule are excluded)</p>
                      {excludeRules.length > 0 ? excludeRules.map(renderRuleRow) : <p className="text-xs text-muted-foreground italic">No exclude rules defined</p>}
                    </div>
                  </div>

                  <div className="flex gap-2 flex-wrap">
                    <Button variant="outline" size="sm" onClick={() => addFilterRule("include")} data-testid="button-add-include-rule"><Plus className="h-3 w-3 mr-1.5" />Add Include Rule</Button>
                    <Button variant="outline" size="sm" onClick={() => addFilterRule("exclude")} data-testid="button-add-exclude-rule"><Plus className="h-3 w-3 mr-1.5" />Add Exclude Rule</Button>
                  </div>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">Simple status-based filtering. Use Data Scope to include/exclude by Company Code.</p>
              )}

              {preview && (
                <div className="rounded-md bg-muted/30 p-3 text-sm" data-testid="text-filter-preview">
                  Preview: Based on current filters, ~<span className="font-medium">{preview.imported}</span> of {preview.total} {activeFilterDataType.toLowerCase()} would be imported.{" "}
                  {preview.excluded > 0 && <span className="text-muted-foreground">{preview.excluded} excluded.</span>}
                </div>
              )}

              <Button onClick={() => toast({ title: "Filters saved" })} data-testid="button-save-filters">Save Filters</Button>
            </Card>
          </div>
        </div>
      </div>
    );
  };

  const renderFieldMappingGuides = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Field Mapping Guides</h2>
        <p className="text-sm text-muted-foreground mt-1">Field transformation from your ERP's schema to Alevate's schema happens in your ERP or middleware — not in Alevate. Download these templates to configure your integration.</p>
      </div>
      <div className="rounded-md border border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/20 p-3 flex gap-2">
        <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
        <p className="text-xs text-blue-800 dark:text-blue-300">These are reference documents for your ERP team or system integrator. They show which ERP fields correspond to each Alevate field, with data types, required flags, and example values.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {fieldMappingTemplates.map(tpl => (
          <Card key={tpl.id} className="p-4 space-y-3" data-testid={`card-mapping-${tpl.id}`}>
            <ERPBadge badge={tpl.badge} color={tpl.badgeColor} size="sm" />
            <div>
              <h3 className="font-medium text-sm">{tpl.erpName}</h3>
              <p className="text-xs text-muted-foreground">Field Mapping Template</p>
            </div>
            <div className="text-xs text-muted-foreground space-y-0.5">
              <p>{tpl.dataTypes}</p>
              <p>Updated {tpl.updatedDate}</p>
            </div>
            <Button variant="outline" size="sm" className="w-full" data-testid={`button-download-mapping-${tpl.id}`}>
              <Download className="h-3 w-3 mr-1.5" />Download XLSX
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderConnectionHealth = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Connection Health</h2>
        <p className="text-sm text-muted-foreground mt-1">Real-time status of all active integrations</p>
      </div>
      {connectedList.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">No connected ERPs. Connect an ERP system to see health metrics.</p>
        </Card>
      ) : (
        connectedList.map(erp => (
          <Card key={erp.id} className="p-5 space-y-4" data-testid={`card-health-${erp.id}`}>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <ERPBadge badge={erp.badge} color={erp.badgeColor} size="sm" />
                <span className="font-semibold text-sm">{erp.name}</span>
              </div>
              <HealthStatusBadge status={erp.health?.overallStatus || "no-data"} />
            </div>
            {erp.health && (
              <>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { label: "Records Today", value: erp.health.recordsToday.toLocaleString(), icon: Activity },
                    { label: "Success Rate (7d)", value: `${erp.health.successRate7d}%`, icon: CheckCircle2 },
                    { label: "Last Error", value: erp.health.lastError, icon: AlertTriangle },
                    { label: "Avg Latency", value: erp.health.avgLatency, icon: Clock },
                  ].map(kpi => (
                    <div key={kpi.label} className="p-3 rounded-md bg-muted/30 space-y-1">
                      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground uppercase tracking-wider">
                        <kpi.icon className="h-3 w-3" />{kpi.label}
                      </div>
                      <p className="text-lg font-semibold">{kpi.value}</p>
                    </div>
                  ))}
                </div>
                <div className="space-y-1.5 text-sm">
                  <div className="flex items-center gap-2">
                    <ArrowLeft className="h-3 w-3 text-muted-foreground" />
                    <span className="text-muted-foreground">Inbound API</span>
                    <Badge variant="secondary" className={`text-[10px] no-default-hover-elevate no-default-active-elevate ${erp.health.inboundStatus === "receiving" ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" : ""}`}>
                      {erp.health.inboundStatus === "receiving" ? "Receiving" : erp.health.inboundStatus}
                    </Badge>
                    <span className="text-xs text-muted-foreground">Last ping: {erp.health.inboundLastPing}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ArrowRight className="h-3 w-3 text-muted-foreground" />
                    <span className="text-muted-foreground">Outbound Hook</span>
                    <Badge variant="secondary" className={`text-[10px] no-default-hover-elevate no-default-active-elevate ${erp.health.outboundStatus === "delivering" ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" : ""}`}>
                      {erp.health.outboundStatus === "delivering" ? "Delivering" : erp.health.outboundStatus}
                    </Badge>
                    <span className="text-xs text-muted-foreground">Last delivery: {erp.health.outboundLastDelivery}</span>
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Button variant="outline" size="sm" onClick={() => setActiveSection("sync-history")} data-testid="button-view-sync-history">View Sync History</Button>
                  <Button variant="outline" size="sm" onClick={() => setActiveSection("error-log")} data-testid="button-view-error-log">View Error Log</Button>
                </div>
              </>
            )}
          </Card>
        ))
      )}
    </div>
  );

  const filteredSyncHistory = mockSyncHistory.filter(entry => {
    if (syncHistoryFilter.erp !== "all" && entry.erpBadge !== syncHistoryFilter.erp) return false;
    if (syncHistoryFilter.dataType !== "all" && entry.dataType !== syncHistoryFilter.dataType) return false;
    if (syncHistoryFilter.direction !== "all" && entry.direction !== syncHistoryFilter.direction) return false;
    if (syncHistoryFilter.search && !entry.dataType.toLowerCase().includes(syncHistoryFilter.search.toLowerCase()) && !(entry.ref || "").toLowerCase().includes(syncHistoryFilter.search.toLowerCase())) return false;
    return true;
  });

  const renderSyncHistory = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Sync History</h2>
        <p className="text-sm text-muted-foreground mt-1">All data received and sent by Alevate</p>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <Select value={syncHistoryFilter.erp} onValueChange={v => setSyncHistoryFilter(prev => ({ ...prev, erp: v }))}>
          <SelectTrigger className="w-36" data-testid="select-sync-erp"><SelectValue placeholder="All ERPs" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All ERPs</SelectItem>
            <SelectItem value="SAP">SAP</SelectItem>
            <SelectItem value="Oracle">Oracle</SelectItem>
          </SelectContent>
        </Select>
        <Select value={syncHistoryFilter.dataType} onValueChange={v => setSyncHistoryFilter(prev => ({ ...prev, dataType: v }))}>
          <SelectTrigger className="w-40" data-testid="select-sync-data-type"><SelectValue placeholder="All Data Types" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Data Types</SelectItem>
            {["GL Accounts", "Suppliers", "Profit Centers", "WBS Elements", "Invoice Approved"].map(dt => <SelectItem key={dt} value={dt}>{dt}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={syncHistoryFilter.direction} onValueChange={v => setSyncHistoryFilter(prev => ({ ...prev, direction: v }))}>
          <SelectTrigger className="w-40" data-testid="select-sync-direction"><SelectValue placeholder="All Directions" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Directions</SelectItem>
            <SelectItem value="inbound">Inbound</SelectItem>
            <SelectItem value="outbound">Outbound</SelectItem>
          </SelectContent>
        </Select>
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by batch ID or record count..." className="pl-8" value={syncHistoryFilter.search} onChange={e => setSyncHistoryFilter(prev => ({ ...prev, search: e.target.value }))} data-testid="input-sync-search" />
        </div>
        <Button variant="outline" size="sm" data-testid="button-export-sync"><Download className="h-3 w-3 mr-1.5" />Export CSV</Button>
      </div>
      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-xs">Time</TableHead>
              <TableHead className="text-xs">ERP</TableHead>
              <TableHead className="text-xs">Direction</TableHead>
              <TableHead className="text-xs">Data Type</TableHead>
              <TableHead className="text-xs text-right">Records</TableHead>
              <TableHead className="text-xs">Status</TableHead>
              <TableHead className="text-xs text-right">Duration</TableHead>
              <TableHead className="text-xs">Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSyncHistory.map(entry => (
              <TableRow key={entry.id} data-testid={`row-sync-${entry.id}`}>
                <TableCell className="text-xs text-muted-foreground">{entry.time}</TableCell>
                <TableCell><ERPBadge badge={entry.erpBadge} color={ERP_BADGE_COLORS[entry.erpBadge] || ERP_BADGE_COLORS.Custom} size="sm" /></TableCell>
                <TableCell className="text-xs">
                  {entry.direction === "inbound" ? (
                    <span className="flex items-center gap-1"><ArrowLeft className="h-3 w-3" />Inbound</span>
                  ) : (
                    <span className="flex items-center gap-1"><ArrowRight className="h-3 w-3" />Outbound</span>
                  )}
                </TableCell>
                <TableCell className="text-xs">{entry.dataType}</TableCell>
                <TableCell className="text-xs text-right font-mono">{entry.records.toLocaleString()}</TableCell>
                <TableCell><SyncStatusPill status={entry.status} /></TableCell>
                <TableCell className="text-xs text-right font-mono text-muted-foreground">{entry.duration || "—"}</TableCell>
                <TableCell>
                  {(entry.errors > 0 || entry.status === "failed") && (
                    <Button variant="ghost" size="sm" className="text-xs" onClick={() => setSyncDetailSheet(entry)} data-testid={`button-view-sync-${entry.id}`}>
                      {entry.errors > 0 ? `${entry.errors} error${entry.errors > 1 ? "s" : ""} →` : "View →"}
                    </Button>
                  )}
                  {entry.ref && <span className="text-xs text-muted-foreground font-mono">{entry.ref}</span>}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );

  const filteredErrors = errors.filter(entry => {
    if (entry.resolved) return false;
    if (errorLogFilter.erp !== "all" && entry.erpBadge !== errorLogFilter.erp) return false;
    if (errorLogFilter.dataType !== "all" && entry.dataType !== errorLogFilter.dataType) return false;
    if (errorLogFilter.search && !entry.message.toLowerCase().includes(errorLogFilter.search.toLowerCase())) return false;
    return true;
  });

  const renderErrorLog = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <h2 className="text-lg font-semibold">Error Log</h2>
          <p className="text-sm text-muted-foreground mt-1">Validation failures and delivery errors requiring attention</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => { setErrors(prev => prev.map(e => ({ ...e, resolved: true }))); toast({ title: "All errors marked as resolved" }); }} data-testid="button-mark-resolved">Mark All Resolved</Button>
          <Button variant="outline" size="sm" data-testid="button-export-errors"><Download className="h-3 w-3 mr-1.5" />Export Error Log</Button>
        </div>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <Select value={errorLogFilter.erp} onValueChange={v => setErrorLogFilter(prev => ({ ...prev, erp: v }))}>
          <SelectTrigger className="w-36" data-testid="select-error-erp"><SelectValue placeholder="All ERPs" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All ERPs</SelectItem>
            <SelectItem value="SAP">SAP</SelectItem>
          </SelectContent>
        </Select>
        <Select value={errorLogFilter.dataType} onValueChange={v => setErrorLogFilter(prev => ({ ...prev, dataType: v }))}>
          <SelectTrigger className="w-40" data-testid="select-error-data-type"><SelectValue placeholder="All Data Types" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Data Types</SelectItem>
            {["Profit Centers", "WBS Elements", "Invoice Approved"].map(dt => <SelectItem key={dt} value={dt}>{dt}</SelectItem>)}
          </SelectContent>
        </Select>
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search errors..." className="pl-8" value={errorLogFilter.search} onChange={e => setErrorLogFilter(prev => ({ ...prev, search: e.target.value }))} data-testid="input-error-search" />
        </div>
      </div>
      {filteredErrors.length === 0 ? (
        <Card className="p-8 text-center">
          <CheckCircle2 className="h-8 w-8 mx-auto text-green-500 mb-2" />
          <p className="text-muted-foreground">No unresolved errors</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredErrors.map(err => {
            const cat = ERROR_CATEGORY_CONFIG[err.category];
            return (
              <Card key={err.id} className="p-4 space-y-2 cursor-pointer hover-elevate" onClick={() => setErrorDetailSheet(err)} data-testid={`card-error-${err.id}`}>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-muted-foreground">{err.timestamp}</span>
                  <ERPBadge badge={err.erpBadge} color={ERP_BADGE_COLORS[err.erpBadge] || ERP_BADGE_COLORS.Custom} size="sm" />
                  <span className="text-xs text-muted-foreground">{err.dataType}</span>
                  <Badge variant="secondary" className={`text-[10px] ${cat.bgClass} ${cat.color} no-default-hover-elevate no-default-active-elevate`}>{cat.label}</Badge>
                </div>
                <p className="text-sm font-medium">{err.message}</p>
                <p className="text-xs text-muted-foreground">Suggested fix: {err.suggestedFix}</p>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderContent = () => {
    switch (activeSection) {
      case "erp-systems": return renderERPSystems();
      case "api-credentials": return renderAPICredentials();
      case "outbound-webhook": return renderOutboundWebhook();
      case "data-scope": return renderDataScope();
      case "import-filters": return renderImportFilters();
      case "field-mapping-guides": return renderFieldMappingGuides();
      case "connection-health": return renderConnectionHealth();
      case "sync-history": return renderSyncHistory();
      case "error-log": return renderErrorLog();
      default: return renderERPSystems();
    }
  };

  return (
    <div className="space-y-6" data-testid="page-erp-integration">
      <SettingsBreadcrumb items={[{ label: "ERP Integration" }]} />

      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold">ERP Integration</h1>
          <p className="text-muted-foreground text-sm mt-1">Configure data flow between your ERP systems and Alevate AP</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => toast({ title: "Testing all connections...", description: "All connected ERPs passed." })} data-testid="button-test-all">
            <Zap className="h-4 w-4 mr-1.5" />Test All
          </Button>
          <Button variant="outline" size="sm" onClick={() => toast({ title: "Sync signal sent", description: "Your ERP will push fresh data shortly." })} data-testid="button-sync-all">
            <RefreshCw className="h-4 w-4 mr-1.5" />Sync All
          </Button>
        </div>
      </div>

      <div className="flex gap-6">
        <nav className="w-[220px] shrink-0 space-y-4" data-testid="nav-erp-sections">
          {NAV_STRUCTURE.map(group => (
            <div key={group.label}>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider px-3 mb-1">{group.label}</p>
              <div className="space-y-0.5">
                {group.items.map(item => (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full text-left text-sm px-3 py-1.5 rounded-md transition-colors ${
                      activeSection === item.id
                        ? "border-l-2 border-[#FA1468] text-[#FA1468] font-medium bg-[#FA1468]/5"
                        : "text-muted-foreground"
                    }`}
                    data-testid={`nav-${item.id}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <main className="flex-1 min-w-0">
          {renderContent()}
        </main>
      </div>

      <Dialog open={showConnectModal} onOpenChange={setShowConnectModal}>
        <DialogContent data-testid="dialog-connect-erp">
          <DialogHeader>
            <DialogTitle>Connect ERP System</DialogTitle>
            <DialogDescription>Your ERP will push data to Alevate via our API</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>ERP System</Label>
              <Select value={connectERPType} onValueChange={setConnectERPType}>
                <SelectTrigger data-testid="select-connect-erp"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {standardERPs.map(erp => <SelectItem key={erp.id} value={erp.id}>{erp.name}</SelectItem>)}
                  <SelectItem value="other">Other (enter name below)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {connectERPType === "other" && (
              <div className="space-y-2">
                <Label htmlFor="custom-erp-name">ERP Name *</Label>
                <Input id="custom-erp-name" value={connectCustomName} onChange={e => setConnectCustomName(e.target.value)} placeholder="e.g. Sage Intacct, Workday" data-testid="input-custom-erp-name" />
                <p className="text-[10px] text-muted-foreground">Keep it short</p>
              </div>
            )}
            <div className="space-y-2">
              <Label>Environment</Label>
              <div className="flex gap-4">
                {(["Production", "Sandbox"] as const).map(env => (
                  <label key={env} className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="environment" checked={connectEnvironment === env} onChange={() => setConnectEnvironment(env)} className="accent-[#FA1468]" data-testid={`radio-env-${env.toLowerCase()}`} />
                    <span className="text-sm">{env === "Sandbox" ? "Sandbox / Test" : env}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConnectModal(false)}>Cancel</Button>
            <Button onClick={handleConnectERP} data-testid="button-continue-setup">Continue to Setup</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showRotateDialog} onOpenChange={setShowRotateDialog}>
        <DialogContent data-testid="dialog-rotate-key">
          <DialogHeader>
            <DialogTitle>Rotate API Key</DialogTitle>
            <DialogDescription>Rotating this API key will immediately invalidate the current key. Your ERP integration will stop sending data to Alevate until you update the key in your ERP or middleware configuration.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRotateDialog(false)}>Cancel</Button>
            <Button variant="destructive" onClick={() => { setShowRotateDialog(false); toast({ title: "API key rotated", description: "Update the new key in your ERP configuration." }); }} data-testid="button-confirm-rotate">Rotate Key — I understand</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Sheet open={!!syncDetailSheet} onOpenChange={() => setSyncDetailSheet(null)}>
        <SheetContent data-testid="sheet-sync-detail">
          <SheetHeader>
            <SheetTitle>Sync Details</SheetTitle>
            <SheetDescription>{syncDetailSheet?.dataType} — {syncDetailSheet?.time}</SheetDescription>
          </SheetHeader>
          {syncDetailSheet && (
            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">ERP:</span> {syncDetailSheet.erp}</div>
                <div><span className="text-muted-foreground">Direction:</span> {syncDetailSheet.direction}</div>
                <div><span className="text-muted-foreground">Records:</span> {syncDetailSheet.records}</div>
                <div><span className="text-muted-foreground">Duration:</span> {syncDetailSheet.duration || "—"}</div>
              </div>
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Errors</h4>
                {syncDetailSheet.errors > 0 ? (
                  <div className="space-y-2">
                    {mockErrorLog.filter(e => e.dataType === syncDetailSheet.dataType).slice(0, syncDetailSheet.errors).map(err => (
                      <div key={err.id} className="p-3 rounded-md bg-muted/30 space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className={`text-[10px] ${ERROR_CATEGORY_CONFIG[err.category].bgClass} ${ERROR_CATEGORY_CONFIG[err.category].color} no-default-hover-elevate no-default-active-elevate`}>{ERROR_CATEGORY_CONFIG[err.category].label}</Badge>
                        </div>
                        <p className="text-sm">{err.message}</p>
                        <p className="text-xs text-muted-foreground">Fix: {err.suggestedFix}</p>
                      </div>
                    ))}
                  </div>
                ) : syncDetailSheet.status === "failed" ? (
                  <p className="text-sm text-destructive">Webhook delivery failed. Check your endpoint configuration.</p>
                ) : (
                  <p className="text-sm text-muted-foreground">No errors</p>
                )}
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <Sheet open={!!errorDetailSheet} onOpenChange={() => setErrorDetailSheet(null)}>
        <SheetContent data-testid="sheet-error-detail">
          <SheetHeader>
            <SheetTitle>Error Details</SheetTitle>
            <SheetDescription>{errorDetailSheet?.dataType} — {errorDetailSheet?.timestamp}</SheetDescription>
          </SheetHeader>
          {errorDetailSheet && (
            <div className="space-y-4 mt-4">
              <Badge variant="secondary" className={`${ERROR_CATEGORY_CONFIG[errorDetailSheet.category].bgClass} ${ERROR_CATEGORY_CONFIG[errorDetailSheet.category].color} no-default-hover-elevate no-default-active-elevate`}>{ERROR_CATEGORY_CONFIG[errorDetailSheet.category].label}</Badge>
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Error Message</h4>
                <p className="text-sm">{errorDetailSheet.message}</p>
              </div>
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Suggested Fix</h4>
                <p className="text-sm text-muted-foreground">{errorDetailSheet.suggestedFix}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">ERP:</span> {errorDetailSheet.erp}</div>
                <div><span className="text-muted-foreground">Data Type:</span> {errorDetailSheet.dataType}</div>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
