import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import SettingsBreadcrumb from "@/components/SettingsBreadcrumb";
import {
  Link2, Check, AlertCircle, RefreshCw, ArrowLeft, ArrowRight,
  Plus, MoreVertical, Eye, EyeOff, Copy, RotateCw, Download,
  Shield, Info, CheckCircle2, XCircle, AlertTriangle, Lock,
  Send, Activity, Clock, Zap, X, Search, FileText, Loader2,
  Calendar, ChevronRight, ExternalLink, Settings, ArrowDown, ArrowUp
} from "lucide-react";
import {
  standardERPs, mockSyncHistory, mockErrorLog, mockActiveFilters,
  fieldMappingTemplates, WEBHOOK_EVENTS, DATA_TYPES, FILTER_FIELDS,
  FILTER_PREVIEW_COUNTS, SUGGESTED_FILTERS, MOCK_ENTITIES_IN_SCOPE,
  ERROR_CATEGORY_CONFIG, ERP_BADGE_COLORS, SAP_CONNECTOR_SCOPE,
  BC_CONNECTOR_SCOPE, SYNC_DIRECTION_LABELS, SYNC_HISTORY_DATA_TYPES,
  MOCK_DATA_STALENESS_SAP, MOCK_DATA_STALENESS_BC, PULL_STATUSES,
  HISTORICAL_CUTOFF_DEFAULTS,
  type ERPSystem, type FilterRule, type DataType,
  type SyncHistoryEntry, type ErrorLogEntry, type SyncDirection, type IntegrationMethod
} from "@/data/erpIntegrationMockData";
import { useToast } from "@/hooks/use-toast";

type NavSection =
  | "erp-systems" | "connector-settings" | "inbound-api" | "invoice-writeback"
  | "entity-scope" | "import-filters" | "field-mapping-guides"
  | "connection-health" | "sync-history" | "error-log";

const NAV_STRUCTURE: { label: string; items: { id: NavSection; label: string }[] }[] = [
  {
    label: "CONNECTIONS",
    items: [
      { id: "erp-systems", label: "ERP Systems" },
      { id: "connector-settings", label: "Connector Settings" },
      { id: "inbound-api", label: "Inbound API" },
      { id: "invoice-writeback", label: "Invoice Write-back" },
    ],
  },
  {
    label: "DATA CONFIGURATION",
    items: [
      { id: "entity-scope", label: "Entity Scope" },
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

export default function ERPIntegration() {
  const { toast } = useToast();
  const [activeSection, setActiveSection] = useState<NavSection>("erp-systems");
  const [connectedERPs, setConnectedERPs] = useState<ERPSystem[]>(standardERPs);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [showRotateDialog, setShowRotateDialog] = useState(false);
  const [showMigrationBanner, setShowMigrationBanner] = useState(true);

  const [connectSelectedERP, setConnectSelectedERP] = useState("");
  const [connectSAPModel, setConnectSAPModel] = useState("cloud-public");
  const [connectMSProduct, setConnectMSProduct] = useState("bc");
  const [connectMethod, setConnectMethod] = useState<"prebuilt" | "api">("prebuilt");
  const [connectCustomName, setConnectCustomName] = useState("");

  const [apiKeyVisible, setApiKeyVisible] = useState(false);
  const [webhookSecretVisible, setWebhookSecretVisible] = useState(false);
  const [connectorTab, setConnectorTab] = useState<"sap" | "bc">("sap");
  const [writebackTab, setWritebackTab] = useState("");
  const [writebackMethod, setWritebackMethod] = useState<"push" | "pull">("push");
  const [syncFrequency, setSyncFrequency] = useState("every-4h");
  const [inboundApiERP, setInboundApiERP] = useState("");

  const [entitiesInScope, setEntitiesInScope] = useState(MOCK_ENTITIES_IN_SCOPE);
  const [entityAllowlist, setEntityAllowlist] = useState("US01, UK01, DE01, CA01, SG01");
  const [activeFilterDataType, setActiveFilterDataType] = useState<DataType>("Suppliers");
  const [filterRules, setFilterRules] = useState<Record<string, FilterRule[]>>(mockActiveFilters);
  const [syncHistoryFilter, setSyncHistoryFilter] = useState({ erp: "all", dataType: "all", direction: "all", search: "" });
  const [errorLogFilter, setErrorLogFilter] = useState({ erp: "all", dataType: "all", search: "" });
  const [errors, setErrors] = useState(mockErrorLog);
  const [syncDetailSheet, setSyncDetailSheet] = useState<SyncHistoryEntry | null>(null);
  const [errorDetailSheet, setErrorDetailSheet] = useState<ErrorLogEntry | null>(null);
  const [webhookTestResult, setWebhookTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [verifyResults, setVerifyResults] = useState<Record<string, string> | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [requesting, setRequesting] = useState(false);

  const connectedList = connectedERPs.filter(e => e.status === "connected");
  const hasPrebuiltConnector = connectedList.some(e => e.method === "prebuilt_connector");
  const apiIntegrationERPs = connectedList.filter(e => e.method === "api_integration");

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied to clipboard" });
  };

  const handleVerifyConnections = () => {
    setVerifying(true);
    setTimeout(() => {
      const results: Record<string, string> = {};
      connectedList.forEach(erp => {
        if (erp.method === "prebuilt_connector") {
          results[erp.id] = `Pre-built connector active · OAuth token valid`;
        } else {
          results[erp.id] = `API key valid · Endpoint reachable`;
        }
      });
      setVerifyResults(results);
      setVerifying(false);
      toast({ title: "All connections verified" });
    }, 1500);
  };

  const handleRequestSync = () => {
    setRequesting(true);
    setTimeout(() => {
      setRequesting(false);
      toast({ title: "Sync requested", description: "Data pull initiated for all connected ERPs." });
    }, 2000);
  };

  const handleConnectERP = () => {
    if (connectSelectedERP === "other") {
      if (!connectCustomName.trim()) return;
      const newERP: ERPSystem = {
        id: `custom-${Date.now()}`,
        name: connectCustomName.trim(),
        badge: connectCustomName.trim().substring(0, 2).toUpperCase(),
        badgeColor: ERP_BADGE_COLORS.Custom,
        method: "api_integration",
        status: "connected",
        lastSync: "Just now",
        tenantId: `${connectCustomName.trim().toLowerCase().replace(/\s+/g, '-')}-001`,
        apiKey: `ak_live_${Math.random().toString(36).substring(2, 15)}`,
        apiBaseUrl: `https://api.alevateap.com/v2/inbound/${connectCustomName.trim().toLowerCase().replace(/\s+/g, '-')}-001`,
      };
      setConnectedERPs(prev => [...prev, newERP]);
      setConnectCustomName("");
    } else {
      let targetId = connectSelectedERP;
      if (connectSelectedERP === "sap") {
        if (connectSAPModel === "cloud-public") targetId = "sap-s4-cloud-public";
        else if (connectSAPModel === "cloud-private") targetId = "sap-s4-cloud-private";
        else targetId = "sap-s4-onprem";
      } else if (connectSelectedERP === "microsoft") {
        targetId = connectMSProduct === "bc" ? "bc" : "d365-fo";
      }

      setConnectedERPs(prev => prev.map(e => {
        if (e.id !== targetId) return e;
        const method: IntegrationMethod = (targetId === "sap-s4-cloud-public" || targetId === "bc") && connectMethod === "prebuilt"
          ? "prebuilt_connector" : "api_integration";
        return {
          ...e,
          status: "connected" as const,
          lastSync: "Just now",
          method,
          ...(method === "api_integration" ? {
            tenantId: `acme-${e.id}`,
            apiKey: `ak_live_${Math.random().toString(36).substring(2, 15)}`,
            apiBaseUrl: `https://api.alevateap.com/v2/inbound/acme-${e.id}`,
          } : {}),
        };
      }));
    }

    setShowConnectModal(false);
    const isConnector = (connectSelectedERP === "sap" && connectSAPModel === "cloud-public" && connectMethod === "prebuilt")
      || (connectSelectedERP === "microsoft" && connectMSProduct === "bc" && connectMethod === "prebuilt");
    setActiveSection(isConnector ? "connector-settings" : "inbound-api");
    toast({ title: "ERP connected", description: isConnector ? "Pre-built connector activated." : "API credentials have been generated." });
  };

  const addFilterRule = (type: "include" | "exclude") => {
    const fields = FILTER_FIELDS[activeFilterDataType];
    if (!fields || fields.length === 0) return;
    const newRule: FilterRule = {
      id: `fr-${Date.now()}`,
      type,
      field: fields[0].field,
      condition: fields[0].conditions[0],
      value: null,
    };
    setFilterRules(prev => ({
      ...prev,
      [activeFilterDataType]: [...(prev[activeFilterDataType] || []), newRule],
    }));
  };

  const removeFilterRule = (ruleId: string) => {
    setFilterRules(prev => ({
      ...prev,
      [activeFilterDataType]: (prev[activeFilterDataType] || []).filter(r => r.id !== ruleId),
    }));
  };

  const applySuggestedFilters = () => {
    const suggested = SUGGESTED_FILTERS[activeFilterDataType];
    if (!suggested) return;
    setFilterRules(prev => ({ ...prev, [activeFilterDataType]: [...suggested] }));
    toast({ title: "Suggested filters applied" });
  };

  const currentFilters = filterRules[activeFilterDataType] || [];
  const previewCounts = FILTER_PREVIEW_COUNTS[activeFilterDataType] || { total: 0, imported: 0, excluded: 0 };

  const getMethodBadge = (method: IntegrationMethod) => {
    if (method === "prebuilt_connector") return <Badge variant="outline" className="text-[10px] border-green-500/50 text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/20 no-default-hover-elevate no-default-active-elevate" data-testid="badge-prebuilt">Pre-built Connector</Badge>;
    if (method === "api_integration") return <Badge variant="outline" className="text-[10px] border-blue-500/50 text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 no-default-hover-elevate no-default-active-elevate" data-testid="badge-api">API Integration</Badge>;
    return <Badge variant="outline" className="text-[10px] text-muted-foreground no-default-hover-elevate no-default-active-elevate" data-testid="badge-coming-soon">Coming Soon</Badge>;
  };

  const renderERPBadge = (badge: string, color: string, size: "sm" | "md" = "sm") => (
    <div
      className={`${size === "md" ? "w-10 h-10 text-xs" : "w-8 h-8 text-[10px]"} rounded-md flex items-center justify-center font-bold text-white shrink-0`}
      style={{ backgroundColor: color }}
    >
      {badge}
    </div>
  );

  const renderERPSystems = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold" data-testid="text-section-title">Connected ERP Systems</h2>
        <p className="text-sm text-muted-foreground mt-1">Connect your ERP systems to Alevate AP. Pre-built connectors are available for SAP S/4HANA Cloud and Business Central. All other ERP systems use API Integration.</p>
      </div>

      {showMigrationBanner && (
        <Card className="border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-900/10" data-testid="banner-migration">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <RefreshCw className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
              <div className="flex-1 space-y-2">
                <p className="text-sm font-medium">We found existing v1.0 connections</p>
                <p className="text-sm text-muted-foreground">SAP S/4HANA Cloud and Business Central were connected in Alevate AP v1.0. Your connections have been migrated. Alevate v2.0 accesses additional data — authorise the extended scope to continue syncing.</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button variant="outline" size="sm" data-testid="button-auth-sap-scope" onClick={() => { setActiveSection("connector-settings"); setConnectorTab("sap"); }}>
                    Authorise Extended Scope for SAP <ArrowRight className="w-3 h-3 ml-1" />
                  </Button>
                  <Button variant="outline" size="sm" data-testid="button-auth-bc-scope" onClick={() => { setActiveSection("connector-settings"); setConnectorTab("bc"); }}>
                    Authorise Extended Scope for Business Central <ArrowRight className="w-3 h-3 ml-1" />
                  </Button>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setShowMigrationBanner(false)} data-testid="button-dismiss-migration">
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {verifyResults && (
        <Card className="border-green-200 dark:border-green-800" data-testid="card-verify-results">
          <CardContent className="p-4 space-y-2">
            {connectedList.map(erp => (
              <div key={erp.id} className="flex items-center gap-3 text-sm">
                {renderERPBadge(erp.badge, erp.badgeColor)}
                <span className="font-medium">{erp.name}{erp.subLabel ? ` ${erp.subLabel}` : ""}</span>
                <CheckCircle2 className="w-4 h-4 text-green-600 ml-auto shrink-0" />
                <span className="text-muted-foreground">{verifyResults[erp.id]}</span>
              </div>
            ))}
            <Button variant="ghost" size="sm" onClick={() => setVerifyResults(null)} className="mt-2" data-testid="button-dismiss-verify">Dismiss</Button>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {connectedERPs.map(erp => (
          <Card key={erp.id} className="relative" data-testid={`card-erp-${erp.id}`}>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                {renderERPBadge(erp.badge, erp.badgeColor, "md")}
                <div className="flex items-center gap-2">
                  {erp.status === "connected" && <Badge variant="outline" className="text-[10px] border-green-500/50 text-green-700 dark:text-green-400 no-default-hover-elevate no-default-active-elevate"><Check className="w-3 h-3 mr-1" />Connected</Badge>}
                  {erp.status === "not_connected" && <span className="text-xs text-muted-foreground">Not Connected</span>}
                  {erp.status === "coming_soon" && <span className="text-xs text-muted-foreground">Coming Soon</span>}
                </div>
              </div>
              <div>
                <p className="font-medium text-sm">{erp.name}</p>
                {erp.subLabel && <p className="text-xs text-muted-foreground">{erp.subLabel}</p>}
              </div>
              {getMethodBadge(erp.method)}
              {erp.lastSync && <p className="text-xs text-muted-foreground">Last sync: {erp.lastSync}</p>}
              <div className="flex items-center gap-2 pt-1 flex-wrap">
                {erp.status === "connected" && (
                  <>
                    <Button variant="outline" size="sm" data-testid={`button-configure-${erp.id}`} onClick={() => {
                      if (erp.method === "prebuilt_connector") {
                        setActiveSection("connector-settings");
                        setConnectorTab(erp.id === "bc" ? "bc" : "sap");
                      } else {
                        setActiveSection("inbound-api");
                        setInboundApiERP(erp.id);
                      }
                    }}>Configure</Button>
                    <Button variant="outline" size="sm" data-testid={`button-sync-${erp.id}`} onClick={() => toast({ title: "Sync initiated", description: `Syncing ${erp.name}...` })}>
                      <RefreshCw className="w-3 h-3 mr-1" />Sync Now
                    </Button>
                  </>
                )}
                {erp.status === "not_connected" && (
                  <Button variant="outline" size="sm" data-testid={`button-connect-${erp.id}`} onClick={() => {
                    if (erp.badge === "SAP") { setConnectSelectedERP("sap"); }
                    else if (erp.badge === "MS" || erp.badge === "BC") { setConnectSelectedERP("microsoft"); }
                    else { setConnectSelectedERP(erp.id); }
                    setShowConnectModal(true);
                  }}>Connect</Button>
                )}
                {erp.status !== "coming_soon" && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" data-testid={`button-menu-${erp.id}`}><MoreVertical className="w-4 h-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>View Connection Details</DropdownMenuItem>
                      <DropdownMenuItem>Edit Connection</DropdownMenuItem>
                      {erp.status === "connected" && <DropdownMenuItem className="text-red-600">Disconnect ERP</DropdownMenuItem>}
                      <DropdownMenuItem>View Sync Log</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            </CardContent>
          </Card>
        ))}

        <Card className="border-dashed cursor-pointer hover-elevate" onClick={() => { setConnectSelectedERP(""); setShowConnectModal(true); }} data-testid="card-add-erp">
          <CardContent className="p-4 flex flex-col items-center justify-center h-full min-h-[180px] gap-2">
            <Plus className="w-8 h-8 text-muted-foreground" />
            <span className="text-sm text-muted-foreground font-medium">Connect ERP</span>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderConnectorSettings = () => {
    const sapERP = connectedERPs.find(e => e.id === "sap-s4-cloud-public");
    const bcERP = connectedERPs.find(e => e.id === "bc");
    const hasSAP = sapERP?.status === "connected" && sapERP?.method === "prebuilt_connector";
    const hasBC = bcERP?.status === "connected" && bcERP?.method === "prebuilt_connector";

    if (!hasSAP && !hasBC) {
      return (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Connector Settings</h2>
          <Card><CardContent className="p-8 text-center text-muted-foreground">
            <Settings className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="font-medium">No pre-built connectors configured</p>
            <p className="text-sm mt-1">Connect SAP S/4HANA Cloud or Business Central to access connector settings.</p>
          </CardContent></Card>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold">Connector Settings</h2>
          <p className="text-sm text-muted-foreground mt-1">Configure Alevate's pre-built connections to SAP S/4HANA Cloud and Business Central. Alevate connects directly to your ERP and handles data retrieval and field mapping automatically.</p>
        </div>

        {hasSAP && hasBC && (
          <div className="flex gap-1 border-b" data-testid="tabs-connector">
            {[{ key: "sap" as const, label: "SAP S/4HANA Cloud" }, { key: "bc" as const, label: "Business Central" }].map(tab => (
              <button key={tab.key} onClick={() => setConnectorTab(tab.key)} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${connectorTab === tab.key ? "border-[#FA1468] text-[#FA1468]" : "border-transparent text-muted-foreground"}`} data-testid={`tab-connector-${tab.key}`}>{tab.label}</button>
            ))}
          </div>
        )}

        {connectorTab === "sap" && hasSAP && (
          <div className="space-y-6">
            <Card data-testid="card-sap-oauth">
              <CardContent className="p-5 space-y-5">
                <div className="flex items-center gap-3">
                  {renderERPBadge("SAP", ERP_BADGE_COLORS.SAP, "md")}
                  <div className="flex-1">
                    <p className="font-medium">SAP S/4HANA — Cloud (Public Edition)</p>
                  </div>
                  <Badge variant="outline" className="text-[10px] border-green-500/50 text-green-700 dark:text-green-400 no-default-hover-elevate no-default-active-elevate"><Check className="w-3 h-3 mr-1" />Connector Active</Badge>
                </div>

                <div className="border-t pt-4 space-y-4">
                  <h3 className="text-sm font-semibold">OAuth 2.0 Connection</h3>
                  <Card className="bg-muted/30"><CardContent className="p-4 space-y-2 text-sm">
                    <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" /><span>Connected to SAP BTP</span></div>
                    <div className="grid grid-cols-[120px_1fr] gap-y-1.5 text-muted-foreground">
                      <span>Tenant:</span><span className="font-mono text-xs">acme-corp.authentication.eu10.hana.ondemand</span>
                      <span>Token:</span><span>Valid · expires in 47 min (auto-refreshes)</span>
                      <span>Authorised:</span><span>Mar 1, 2026 by Mohanraja Sivakumar</span>
                    </div>
                  </CardContent></Card>
                  <div className="flex gap-2 flex-wrap">
                    <Button variant="outline" size="sm" data-testid="button-sap-reconnect">Reconnect / Reauthorise</Button>
                    <Button variant="outline" size="sm" className="text-red-600" data-testid="button-sap-revoke">Revoke Access</Button>
                  </div>
                </div>

                <div className="border-t pt-4 space-y-4">
                  <h3 className="text-sm font-semibold">SAP System Details</h3>
                  <Card className="bg-muted/30"><CardContent className="p-4 text-sm">
                    <div className="grid grid-cols-[160px_1fr] gap-y-1.5 text-muted-foreground">
                      <span>SAP Host URL:</span><span className="font-mono text-xs">https://acme.s4hana.cloud.sap</span>
                      <span>Communication Arrangement:</span><span className="font-mono text-xs">COM_AP_ALEVATE_001</span>
                      <span>Client:</span><span>100</span>
                    </div>
                  </CardContent></Card>
                  <p className="text-xs text-muted-foreground">These are configured in SAP and read by Alevate automatically.</p>
                  <Button variant="outline" size="sm" data-testid="button-edit-sap-details">Edit SAP Details</Button>
                </div>

                <div className="border-t pt-4 space-y-4">
                  <h3 className="text-sm font-semibold">Connector Scope</h3>
                  <p className="text-xs text-muted-foreground">APIs Alevate accesses in SAP. All v2.0 data types require authorised scope.</p>
                  <div className="space-y-1">
                    {SAP_CONNECTOR_SCOPE.map(item => (
                      <div key={item.dataType} className="flex items-center gap-3 text-sm py-1.5 px-2 rounded-md bg-muted/20" data-testid={`scope-sap-${item.dataType.toLowerCase().replace(/\s+/g, '-')}`}>
                        {item.authorised ? <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />}
                        <span className={item.authorised ? "" : "text-amber-700 dark:text-amber-400"}>{item.dataType}</span>
                        <span className="text-xs text-muted-foreground ml-auto font-mono">— {item.apiName}</span>
                      </div>
                    ))}
                  </div>
                  {SAP_CONNECTOR_SCOPE.some(s => !s.authorised) && (
                    <div>
                      <Button size="sm" data-testid="button-auth-sap-extended">Authorise Extended Scope <ArrowRight className="w-3 h-3 ml-1" /></Button>
                      <p className="text-xs text-muted-foreground mt-1">This redirects to SAP BTP for consent on the new API scopes.</p>
                    </div>
                  )}
                </div>

                <div className="border-t pt-4 space-y-4">
                  <h3 className="text-sm font-semibold">Sync Schedule</h3>
                  <p className="text-xs text-muted-foreground">Alevate pulls data from SAP on this schedule:</p>
                  <div className="flex items-center gap-3">
                    <Label className="text-sm">Default frequency:</Label>
                    <Select value={syncFrequency} onValueChange={setSyncFrequency}>
                      <SelectTrigger className="w-48" data-testid="select-sync-frequency"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="every-15m">Every 15 min</SelectItem>
                        <SelectItem value="every-1h">Every hour</SelectItem>
                        <SelectItem value="every-4h">Every 4 hours</SelectItem>
                        <SelectItem value="daily">Daily</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {connectorTab === "bc" && hasBC && (
          <div className="space-y-6">
            <Card data-testid="card-bc-oauth">
              <CardContent className="p-5 space-y-5">
                <div className="flex items-center gap-3">
                  {renderERPBadge("BC", ERP_BADGE_COLORS.BC, "md")}
                  <div className="flex-1"><p className="font-medium">Microsoft Business Central</p></div>
                  <Badge variant="outline" className="text-[10px] border-green-500/50 text-green-700 dark:text-green-400 no-default-hover-elevate no-default-active-elevate"><Check className="w-3 h-3 mr-1" />Connector Active</Badge>
                </div>

                <div className="border-t pt-4 space-y-4">
                  <h3 className="text-sm font-semibold">OAuth 2.0 Connection (Microsoft Entra ID)</h3>
                  <Card className="bg-muted/30"><CardContent className="p-4 space-y-2 text-sm">
                    <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" /><span>Connected via Microsoft Entra ID</span></div>
                    <div className="grid grid-cols-[120px_1fr] gap-y-1.5 text-muted-foreground">
                      <span>Tenant ID:</span><span className="font-mono text-xs">acme-corp.onmicrosoft.com</span>
                      <span>Environment:</span><span>PRODUCTION</span>
                      <span>Company:</span><span>Acme Corp</span>
                      <span>Token:</span><span>Valid · auto-refreshes</span>
                      <span>Authorised:</span><span>Feb 14, 2026 by Mohanraja Sivakumar</span>
                    </div>
                  </CardContent></Card>
                  <div className="flex gap-2 flex-wrap">
                    <Button variant="outline" size="sm" data-testid="button-bc-reconnect">Reconnect / Reauthorise</Button>
                    <Button variant="outline" size="sm" className="text-red-600" data-testid="button-bc-revoke">Revoke Access</Button>
                  </div>
                </div>

                <div className="border-t pt-4 space-y-4">
                  <h3 className="text-sm font-semibold">Connector Scope</h3>
                  <p className="text-xs text-muted-foreground">BC API v2.0 endpoints Alevate accesses</p>
                  <div className="space-y-1">
                    {BC_CONNECTOR_SCOPE.map(item => (
                      <div key={item.dataType} className="flex items-center gap-3 text-sm py-1.5 px-2 rounded-md bg-muted/20" data-testid={`scope-bc-${item.dataType.toLowerCase().replace(/\s+/g, '-')}`}>
                        {item.authorised ? <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />}
                        <span className={item.authorised ? "" : "text-amber-700 dark:text-amber-400"}>{item.dataType}</span>
                        <span className="text-xs text-muted-foreground ml-auto font-mono">— {item.apiName}</span>
                      </div>
                    ))}
                  </div>
                  {BC_CONNECTOR_SCOPE.some(s => !s.authorised) && (
                    <Button size="sm" data-testid="button-auth-bc-extended">Authorise Extended Scope <ArrowRight className="w-3 h-3 ml-1" /></Button>
                  )}
                </div>

                <div className="border-t pt-4 space-y-4">
                  <h3 className="text-sm font-semibold">Sync Schedule</h3>
                  <div className="flex items-center gap-3">
                    <Label className="text-sm">Default frequency:</Label>
                    <Select value={syncFrequency} onValueChange={setSyncFrequency}>
                      <SelectTrigger className="w-48" data-testid="select-bc-sync-frequency"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="every-15m">Every 15 min</SelectItem>
                        <SelectItem value="every-1h">Every hour</SelectItem>
                        <SelectItem value="every-4h">Every 4 hours</SelectItem>
                        <SelectItem value="daily">Daily</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    );
  };

  const renderInboundAPI = () => {
    const selectedERP = inboundApiERP ? connectedERPs.find(e => e.id === inboundApiERP && e.status === "connected") : (apiIntegrationERPs[0] || connectedList[0]);
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold">Inbound API</h2>
          <p className="text-sm text-muted-foreground mt-1">For ERP systems using API Integration: Alevate generates a unique endpoint and key per connected ERP. Share these with your IT team or middleware administrator.</p>
        </div>

        {hasPrebuiltConnector && (
          <Card className="border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-900/10" data-testid="banner-inbound-note">
            <CardContent className="p-3 flex items-start gap-2">
              <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
              <p className="text-sm text-muted-foreground">SAP S/4HANA Cloud and Business Central use pre-built connectors — no inbound API setup needed for these ERPs. Inbound API credentials are only required if you also want to push supplemental data from these ERPs via API.</p>
            </CardContent>
          </Card>
        )}

        {connectedList.length > 0 && (
          <div className="flex items-center gap-3">
            <Label className="text-sm">Showing credentials for:</Label>
            <Select value={selectedERP?.id || ""} onValueChange={setInboundApiERP}>
              <SelectTrigger className="w-64" data-testid="select-inbound-erp"><SelectValue placeholder="Select ERP" /></SelectTrigger>
              <SelectContent>
                {connectedList.filter(e => e.method === "api_integration").map(erp => (
                  <SelectItem key={erp.id} value={erp.id}>{erp.name}{erp.subLabel ? ` ${erp.subLabel}` : ""}</SelectItem>
                ))}
                {connectedList.filter(e => e.method === "prebuilt_connector").length > 0 && (
                  <>
                    {connectedList.filter(e => e.method === "prebuilt_connector").map(erp => (
                      <SelectItem key={erp.id} value={erp.id}>{erp.name} (Connector — supplemental API)</SelectItem>
                    ))}
                  </>
                )}
              </SelectContent>
            </Select>
          </div>
        )}

        {selectedERP && (
          <Card data-testid="card-inbound-credentials">
            <CardContent className="p-5 space-y-5">
              <div className="flex items-center gap-3">
                {renderERPBadge(selectedERP.badge, selectedERP.badgeColor, "md")}
                <div className="flex-1">
                  <p className="font-medium">{selectedERP.name}{selectedERP.subLabel ? ` ${selectedERP.subLabel}` : ""}</p>
                </div>
                <Badge variant="outline" className="text-[10px] border-green-500/50 text-green-700 dark:text-green-400 no-default-hover-elevate no-default-active-elevate"><Check className="w-3 h-3 mr-1" />Connected</Badge>
              </div>

              <div className="border-t pt-4 space-y-3">
                <Label className="text-sm font-semibold">Inbound API Base URL</Label>
                <div className="flex gap-2">
                  <Input value={selectedERP.apiBaseUrl || `https://api.alevateap.com/v2/inbound/${selectedERP.id}`} readOnly className="font-mono text-xs" data-testid="input-api-url" />
                  <Button variant="outline" size="icon" onClick={() => copyToClipboard(selectedERP.apiBaseUrl || "")} data-testid="button-copy-url"><Copy className="w-4 h-4" /></Button>
                </div>
              </div>

              <div className="border-t pt-4 space-y-3">
                <Label className="text-sm font-semibold">API Key</Label>
                <p className="text-xs text-muted-foreground">Used for both inbound push and outbound pull</p>
                <div className="flex gap-2">
                  <Input value={apiKeyVisible ? (selectedERP.apiKey || "ak_live_xK9mP2vL8nQ4rT6wY1zA3bC5dE7fG") : "••••••••••••••••••••••••••••••"} readOnly className="font-mono text-xs" data-testid="input-api-key" />
                  <Button variant="outline" size="icon" onClick={() => setApiKeyVisible(!apiKeyVisible)} data-testid="button-toggle-key">{apiKeyVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</Button>
                  <Button variant="outline" size="icon" onClick={() => copyToClipboard(selectedERP.apiKey || "")} data-testid="button-copy-key"><Copy className="w-4 h-4" /></Button>
                </div>
                <p className="text-xs text-muted-foreground">Your ERP or middleware uses this key to push master data and invoices TO Alevate (inbound) and poll Alevate for approved invoices (outbound pull).</p>
                <Button variant="outline" size="sm" onClick={() => setShowRotateDialog(true)} data-testid="button-rotate-key"><RotateCw className="w-3 h-3 mr-1" />Rotate API Key</Button>
              </div>

              <div className="border-t pt-4 space-y-3">
                <Label className="text-sm font-semibold">Sync Trigger URL <span className="font-normal text-muted-foreground">(optional)</span></Label>
                <Input defaultValue={selectedERP.syncTriggerUrl || ""} placeholder="https://your-middleware.com/trigger-sync" className="font-mono text-xs" data-testid="input-sync-trigger" />
                <p className="text-xs text-muted-foreground">Alevate POSTs to this URL when "Request Sync" is clicked. Leave blank if you push on a fixed schedule only.</p>
              </div>

              <div className="border-t pt-4 space-y-3">
                <Label className="text-sm font-semibold">Integration Resources</Label>
                <div className="space-y-2">
                  {[
                    { label: "OpenAPI Specification (JSON)", icon: FileText },
                    { label: "OpenAPI Specification (YAML)", icon: FileText },
                    { label: "Integration Setup Guide", icon: FileText },
                    { label: `${selectedERP.name} Field Mapping Template`, icon: Download },
                    { label: "Generic ERP Field Mapping Template", icon: Download },
                  ].map(item => (
                    <div key={item.label} className="flex items-center justify-between py-1.5">
                      <div className="flex items-center gap-2 text-sm"><item.icon className="w-4 h-4 text-muted-foreground" />{item.label}</div>
                      <Button variant="outline" size="sm" data-testid={`button-download-${item.label.toLowerCase().replace(/\s+/g, '-')}`}><Download className="w-3 h-3 mr-1" />Download</Button>
                    </div>
                  ))}
                </div>
                <Card className="bg-muted/30 mt-3"><CardContent className="p-3 flex items-start gap-2">
                  <Info className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                  <p className="text-xs text-muted-foreground">Field transformation from {selectedERP.name} fields to Alevate's schema happens in your middleware — not in Alevate. The template shows your team what to map and how.</p>
                </CardContent></Card>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  const renderInvoiceWriteback = () => {
    const writebackERPs = connectedList.length > 0 ? connectedList : [];
    const activeWBTab = writebackTab || (writebackERPs[0]?.id || "");
    const activeWBERP = writebackERPs.find(e => e.id === activeWBTab);
    const isPrebuilt = activeWBERP?.method === "prebuilt_connector";

    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold">Invoice Write-back</h2>
          <p className="text-sm text-muted-foreground mt-1">Configure how approved invoices from Alevate reach your ERP for posting</p>
        </div>

        {writebackERPs.length > 1 && (
          <div className="flex gap-1 border-b flex-wrap" data-testid="tabs-writeback">
            {writebackERPs.map(erp => (
              <button key={erp.id} onClick={() => setWritebackTab(erp.id)} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeWBTab === erp.id ? "border-[#FA1468] text-[#FA1468]" : "border-transparent text-muted-foreground"}`} data-testid={`tab-wb-${erp.id}`}>
                {erp.name}{erp.subLabel ? ` ${erp.subLabel}` : ""}
              </button>
            ))}
          </div>
        )}

        {activeWBERP && isPrebuilt && (
          <Card data-testid="card-wb-prebuilt">
            <CardContent className="p-5 space-y-5">
              <div className="flex items-center gap-3">
                {renderERPBadge(activeWBERP.badge, activeWBERP.badgeColor, "md")}
                <div className="flex-1">
                  <p className="font-medium">{activeWBERP.name}{activeWBERP.subLabel ? ` ${activeWBERP.subLabel}` : ""} — Invoice Write-back</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">Pre-built Connector: Alevate posts approved invoices directly to {activeWBERP.name} using the {activeWBERP.id === "bc" ? "BC Purchase Invoice API" : "SAP Document Posting API"} (synchronous). ERP errors are returned immediately — no callback needed.</p>

              <div className="border-t pt-4 space-y-4">
                <h3 className="text-sm font-semibold">Posting Configuration</h3>
                <Card className="bg-muted/30"><CardContent className="p-4 space-y-3">
                  <div className="grid grid-cols-[160px_1fr] gap-y-3 items-center">
                    <Label className="text-sm">Posting Company Code</Label>
                    <Select defaultValue="US01"><SelectTrigger className="w-64" data-testid="select-posting-company"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="US01">US01 — Acme Corp US HQ</SelectItem><SelectItem value="UK01">UK01 — Acme Corp UK Ltd</SelectItem></SelectContent></Select>
                    <Label className="text-sm">Document Type</Label>
                    <Select defaultValue="KR"><SelectTrigger className="w-64" data-testid="select-doc-type"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="KR">KR — Vendor Invoice</SelectItem><SelectItem value="KG">KG — Vendor Credit Memo</SelectItem></SelectContent></Select>
                    <Label className="text-sm">Posting Date</Label>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="postingDate" defaultChecked className="accent-[#FA1468]" data-testid="radio-posting-invoice-date" /><span className="text-sm">Invoice Date</span></label>
                      <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="postingDate" className="accent-[#FA1468]" data-testid="radio-posting-today" /><span className="text-sm">Today</span></label>
                    </div>
                    <Label className="text-sm">Currency Handling</Label>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="currency" defaultChecked className="accent-[#FA1468]" data-testid="radio-currency-po" /><span className="text-sm">Use PO Currency</span></label>
                      <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="currency" className="accent-[#FA1468]" data-testid="radio-currency-local" /><span className="text-sm">Local Currency</span></label>
                    </div>
                  </div>
                </CardContent></Card>
              </div>

              <div className="border-t pt-4 space-y-3">
                <h3 className="text-sm font-semibold">Post-Approval Events</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between py-1"><span className="text-sm">Invoice Approved</span><div className="flex items-center gap-2"><Lock className="w-3 h-3 text-muted-foreground" /><span className="text-xs text-muted-foreground">Always posted</span></div></div>
                  <div className="flex items-center justify-between py-1"><span className="text-sm">Credit Note Approved</span><div className="flex items-center gap-2"><Lock className="w-3 h-3 text-muted-foreground" /><span className="text-xs text-muted-foreground">Always posted</span></div></div>
                  <div className="flex items-center justify-between py-1"><span className="text-sm">Down Payment Approved</span><Switch data-testid="switch-wb-downpayment" /></div>
                </div>
              </div>

              <div className="border-t pt-4 space-y-3">
                <h3 className="text-sm font-semibold">ERP Error Handling</h3>
                <p className="text-xs text-muted-foreground">When {activeWBERP.name} rejects a posting:</p>
                <div className="space-y-2">
                  <label className="flex items-start gap-2 cursor-pointer"><input type="radio" name="errorHandling" defaultChecked className="accent-[#FA1468] mt-1" data-testid="radio-error-surface" /><span className="text-sm">Surface ERP error message in Alevate Error Log (full detail)</span></label>
                  <label className="flex items-start gap-2 cursor-pointer"><input type="radio" name="errorHandling" className="accent-[#FA1468] mt-1" data-testid="radio-error-status" /><span className="text-sm">Move invoice to "Posting Failed" status and notify AP Manager</span></label>
                </div>
                <p className="text-xs text-muted-foreground">Both apply simultaneously — this controls what AP sees first.</p>
              </div>

              <div className="border-t pt-4 flex flex-wrap gap-2">
                <Button variant="outline" size="sm" data-testid="button-test-posting">
                  <Zap className="w-3 h-3 mr-1" />Test Posting Configuration
                </Button>
                <p className="text-xs text-muted-foreground w-full">Sends a test document to {activeWBERP.name} to verify posting config.</p>
                <Button size="sm" data-testid="button-save-writeback">Save Write-back Settings</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {activeWBERP && !isPrebuilt && (
          <Card data-testid="card-wb-api">
            <CardContent className="p-5 space-y-5">
              <div className="flex items-center gap-3">
                {renderERPBadge(activeWBERP.badge, activeWBERP.badgeColor, "md")}
                <div className="flex-1"><p className="font-medium">{activeWBERP.name} — Invoice Write-back</p></div>
              </div>
              <p className="text-sm text-muted-foreground">How should Alevate deliver approved invoices to your ERP? Both methods can be active simultaneously.</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="cards-wb-method">
                {[
                  { key: "push" as const, title: "Push (Webhook)", desc: "Alevate fires an HTTP POST to your endpoint when an invoice event occurs. Your middleware handles ERP posting.", best: "MuleSoft, Azure Integration, Boomi, custom code" },
                  { key: "pull" as const, title: "Pull (API)", desc: "Your ERP or middleware calls Alevate's REST endpoint to fetch approved invoices on demand. Uses the same API key from Inbound API — no extra setup.", best: "SAP PI/PO scheduled jobs, Oracle Integration Cloud, batch ERP posting" },
                ].map(m => (
                  <Card key={m.key} className={`cursor-pointer ${writebackMethod === m.key ? "border-[#FA1468] ring-1 ring-[#FA1468]/20" : ""}`} onClick={() => setWritebackMethod(m.key)} data-testid={`card-wb-${m.key}`}>
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-center gap-2">
                        <input type="radio" name="wbMethod" checked={writebackMethod === m.key} onChange={() => setWritebackMethod(m.key)} className="accent-[#FA1468]" data-testid={`radio-wb-${m.key}`} />
                        <span className="font-medium text-sm">{m.title}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{m.desc}</p>
                      <p className="text-xs text-muted-foreground">Best for: {m.best}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {writebackMethod === "push" && (
                <div className="space-y-5 border-t pt-4">
                  <div className="space-y-3">
                    <Label className="text-sm font-semibold">Webhook Endpoint URL *</Label>
                    <Input defaultValue={activeWBERP.webhookUrl || ""} placeholder="https://middleware.acmecorp.com/alevate/invoice-approved" className="font-mono text-xs" data-testid="input-wb-webhook-url" />
                    <p className="text-xs text-muted-foreground">Must be HTTPS.</p>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-sm font-semibold">Webhook Secret <span className="font-normal text-muted-foreground">(strongly recommended)</span></Label>
                    <div className="flex gap-2">
                      <Input value={webhookSecretVisible ? (activeWBERP.webhookSecret || "whsec_generated_secret_key") : "••••••••••••••••••••"} readOnly className="font-mono text-xs" data-testid="input-wb-secret" />
                      <Button variant="outline" size="icon" onClick={() => setWebhookSecretVisible(!webhookSecretVisible)} data-testid="button-toggle-wb-secret">{webhookSecretVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</Button>
                      <Button variant="outline" size="sm" data-testid="button-generate-secret">Generate</Button>
                    </div>
                    <p className="text-xs text-muted-foreground">We sign payloads with HMAC-SHA256. Verify X-Alevate-Signature.</p>
                  </div>
                  <div className="space-y-2">
                    <Button variant="outline" size="sm" data-testid="button-test-webhook" onClick={() => setWebhookTestResult({ success: true, message: "HTTP 200 · Delivered · 142ms" })}>
                      <Send className="w-3 h-3 mr-1" />Test Webhook
                    </Button>
                    {webhookTestResult && (
                      <div className={`flex items-center gap-2 text-sm ${webhookTestResult.success ? "text-green-600" : "text-red-600"}`}>
                        {webhookTestResult.success ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                        {webhookTestResult.message}
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold">Trigger Events</h3>
                    {WEBHOOK_EVENTS.map(evt => (
                      <div key={evt.id} className="flex items-center justify-between py-1" data-testid={`event-${evt.id}`}>
                        <span className="text-sm">{evt.label}</span>
                        {evt.locked ? <div className="flex items-center gap-1"><Lock className="w-3 h-3 text-muted-foreground" /><span className="text-xs text-muted-foreground">Always on</span></div>
                          : <Switch defaultChecked={evt.enabled} data-testid={`switch-event-${evt.id}`} />}
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-4 space-y-3">
                    <h3 className="text-sm font-semibold">ERP Posting Result Callback <span className="font-normal text-muted-foreground">(strongly recommended)</span></h3>
                    <p className="text-xs text-muted-foreground">After your middleware posts to ERP, report the result back to Alevate. This enables ERP-level error messages to appear in the Error Log.</p>
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground">Callback Endpoint (your middleware calls this):</Label>
                      <div className="flex gap-2">
                        <Input value="PATCH https://api.alevateap.com/v2/outbound/invoices/{id}/posting-result" readOnly className="font-mono text-xs" data-testid="input-callback-url" />
                        <Button variant="outline" size="icon" onClick={() => copyToClipboard("PATCH https://api.alevateap.com/v2/outbound/invoices/{id}/posting-result")} data-testid="button-copy-callback"><Copy className="w-4 h-4" /></Button>
                      </div>
                    </div>
                    <Card className="bg-muted/30"><CardContent className="p-3 font-mono text-xs whitespace-pre text-muted-foreground">{`{
  "postingStatus": "success" | "failed" | "partial",
  "erpDocumentNumber": "1900000123",
  "erpErrorCode": "M8_156",
  "erpErrorMessage": "Vendor account blocked...",
  "erpSystem": "${activeWBERP.name?.toUpperCase().replace(/\s+/g, '_')}"
}`}</CardContent></Card>
                    <div className="flex gap-2 flex-wrap">
                      <Button variant="outline" size="sm" data-testid="button-download-webhook-spec"><Download className="w-3 h-3 mr-1" />Webhook Payload Spec</Button>
                      <Button variant="outline" size="sm" data-testid="button-download-posting-guide"><Download className="w-3 h-3 mr-1" />Posting Result Guide</Button>
                    </div>
                  </div>
                </div>
              )}

              {writebackMethod === "pull" && (
                <div className="space-y-5 border-t pt-4">
                  <div className="space-y-3">
                    <Label className="text-sm font-semibold">Pull Endpoint</Label>
                    <div className="flex gap-2">
                      <Input value="GET https://api.alevateap.com/v2/outbound/invoices" readOnly className="font-mono text-xs" data-testid="input-pull-url" />
                      <Button variant="outline" size="icon" onClick={() => copyToClipboard("GET https://api.alevateap.com/v2/outbound/invoices")} data-testid="button-copy-pull"><Copy className="w-4 h-4" /></Button>
                    </div>
                    <p className="text-xs text-muted-foreground">Authentication: <code className="font-mono">Authorization: Bearer {"{inbound-api-key}"}</code></p>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold">Query Parameters</h3>
                    <Card className="bg-muted/30"><CardContent className="p-3 font-mono text-xs whitespace-pre text-muted-foreground">{`?status=approved              (filter by status)
?since=2026-01-01T00:00:00Z  (cursor — updated after)
?limit=100&cursor=abc123     (pagination)
?entity=US01                 (filter by entity)`}</CardContent></Card>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold">Available Statuses for Pull</h3>
                    {PULL_STATUSES.map(s => (
                      <div key={s.id} className="flex items-center justify-between py-1" data-testid={`pull-status-${s.id}`}>
                        <span className="text-sm">{s.label}</span>
                        {s.locked ? <div className="flex items-center gap-1"><Lock className="w-3 h-3 text-muted-foreground" /><span className="text-xs text-muted-foreground">Always available</span></div>
                          : <Switch defaultChecked={s.enabled} data-testid={`switch-pull-${s.id}`} />}
                      </div>
                    ))}
                  </div>
                  <div className="border-t pt-4 space-y-3">
                    <h3 className="text-sm font-semibold">Posting Result Reporting</h3>
                    <p className="text-xs text-muted-foreground">Same PATCH endpoint as Push:</p>
                    <div className="flex gap-2">
                      <Input value="PATCH /v2/outbound/invoices/{id}/posting-result" readOnly className="font-mono text-xs" data-testid="input-pull-callback" />
                      <Button variant="outline" size="icon" onClick={() => copyToClipboard("PATCH /v2/outbound/invoices/{id}/posting-result")} data-testid="button-copy-pull-callback"><Copy className="w-4 h-4" /></Button>
                    </div>
                    <Button variant="outline" size="sm" data-testid="button-download-pull-spec"><Download className="w-3 h-3 mr-1" />Pull API Specification</Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  const renderEntityScope = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Entity Scope</h2>
        <p className="text-sm text-muted-foreground mt-1">Entities (company codes) are imported first. Configure which entities Alevate imports and processes — this controls scope for all other master data.</p>
      </div>

      {hasPrebuiltConnector && (
        <Card className="border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-900/10" data-testid="banner-entity-connector">
          <CardContent className="p-3 flex items-start gap-2">
            <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <p className="text-sm text-muted-foreground">For SAP S/4HANA Cloud: entity scope is configured in Connector Settings — SAP BTP controls which company codes Alevate can access via the Communication Arrangement. Use the filter below to further restrict which imported entities Alevate processes.</p>
          </CardContent>
        </Card>
      )}

      <Card data-testid="card-entity-allowlist">
        <CardContent className="p-5 space-y-4">
          <h3 className="text-sm font-semibold">Entity Allowlist</h3>
          <p className="text-xs text-muted-foreground">Enter entity / company codes to import, one per line or comma-separated:</p>
          <Textarea value={entityAllowlist} onChange={e => setEntityAllowlist(e.target.value)} placeholder="US01, UK01, DE01, CA01, SG01" className="font-mono text-xs" rows={3} data-testid="textarea-allowlist" />
          <p className="text-xs text-muted-foreground">Leave blank to import all entities on first sync.</p>
          <Button size="sm" data-testid="button-save-allowlist">Save Allowlist</Button>
        </CardContent>
      </Card>

      <Card data-testid="card-entity-checklist">
        <CardContent className="p-5 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-sm font-semibold">Synced Entities</h3>
            <span className="text-xs text-muted-foreground">{entitiesInScope.length} entities received · {entitiesInScope.filter(e => e.selected).length} of {entitiesInScope.length} in scope · {entitiesInScope.filter(e => !e.selected).length} excluded</span>
          </div>
          <div className="space-y-1">
            {entitiesInScope.map(entity => (
              <label key={entity.code} className="flex items-center gap-3 p-2 rounded-md bg-muted/30 cursor-pointer" data-testid={`entity-scope-${entity.code}`}>
                <input type="checkbox" checked={entity.selected} onChange={() => setEntitiesInScope(prev => prev.map(e => e.code === entity.code ? { ...e, selected: !e.selected } : e))} className="rounded border-muted-foreground/50" data-testid={`checkbox-entity-${entity.code}`} />
                <span className="text-sm font-mono">{entity.code}</span>
                <span className="text-sm">— {entity.name}</span>
                <Badge variant="outline" className="ml-auto text-[10px] no-default-hover-elevate no-default-active-elevate">{entity.erp}</Badge>
              </label>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card data-testid="card-historical-cutoff">
        <CardContent className="p-5 space-y-4">
          <h3 className="text-sm font-semibold">Historical Data Cutoff — per data type</h3>
          <Table>
            <TableHeader><TableRow>
              <TableHead>Data Type</TableHead>
              <TableHead>Import records created after</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {HISTORICAL_CUTOFF_DEFAULTS.map(item => (
                <TableRow key={item.dataType}>
                  <TableCell className="text-sm">{item.dataType}</TableCell>
                  <TableCell>{item.hasCutoff ? <Input type="date" defaultValue={item.defaultDate} className="w-44 text-xs" data-testid={`input-cutoff-${item.dataType.toLowerCase().replace(/\s+/g, '-')}`} /> : <span className="text-xs text-muted-foreground">No cutoff — always import all</span>}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Button size="sm" data-testid="button-save-scope">Save Scope Settings</Button>
        </CardContent>
      </Card>
    </div>
  );

  const renderImportFilters = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Import Filters</h2>
        <p className="text-sm text-muted-foreground mt-1">Define rules to include or exclude records during import. Filters run against each record as it arrives.</p>
      </div>

      {hasPrebuiltConnector && (
        <Card className="border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-900/10" data-testid="banner-filter-connector">
          <CardContent className="p-3 flex items-start gap-2">
            <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <p className="text-sm text-muted-foreground">For SAP S/4HANA Cloud: filters are applied AFTER Alevate retrieves records from SAP. Records not matching your filters are discarded and not stored in Alevate. Narrowing filters reduces storage and matching noise but does not reduce the number of API calls made to SAP.</p>
          </CardContent>
        </Card>
      )}

      <div className="flex gap-6">
        <div className="w-48 space-y-1 shrink-0">
          {DATA_TYPES.map(dt => (
            <button key={dt} onClick={() => setActiveFilterDataType(dt)} className={`w-full text-left text-sm px-3 py-1.5 rounded-md transition-colors ${activeFilterDataType === dt ? "border-l-2 border-[#FA1468] text-[#FA1468] font-medium bg-[#FA1468]/5" : "text-muted-foreground"}`} data-testid={`nav-filter-${dt.toLowerCase().replace(/\s+/g, '-')}`}>{dt}</button>
          ))}
        </div>
        <div className="flex-1 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="font-medium text-sm">{activeFilterDataType} Import Filters</h3>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>{previewCounts.total} total</span><span>·</span>
              <span className="text-green-600">{previewCounts.imported} imported</span><span>·</span>
              <span className="text-red-600">{previewCounts.excluded} excluded</span>
            </div>
          </div>

          <Card><CardContent className="p-4 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h4 className="text-sm font-medium">Include Rules</h4>
              <Button variant="outline" size="sm" onClick={() => addFilterRule("include")} data-testid="button-add-include"><Plus className="w-3 h-3 mr-1" />Add Include Rule</Button>
            </div>
            {currentFilters.filter(r => r.type === "include").map(rule => (
              <div key={rule.id} className="flex items-center gap-2 flex-wrap" data-testid={`rule-${rule.id}`}>
                <Badge variant="outline" className="text-[10px] text-green-700 dark:text-green-400 no-default-hover-elevate no-default-active-elevate">Include</Badge>
                <Select value={rule.field} onValueChange={v => setFilterRules(prev => ({ ...prev, [activeFilterDataType]: (prev[activeFilterDataType] || []).map(r => r.id === rule.id ? { ...r, field: v } : r) }))}>
                  <SelectTrigger className="w-40" data-testid={`select-field-${rule.id}`}><SelectValue /></SelectTrigger>
                  <SelectContent>{(FILTER_FIELDS[activeFilterDataType] || []).map(f => <SelectItem key={f.field} value={f.field}>{f.field}</SelectItem>)}</SelectContent>
                </Select>
                <Select value={rule.condition} onValueChange={v => setFilterRules(prev => ({ ...prev, [activeFilterDataType]: (prev[activeFilterDataType] || []).map(r => r.id === rule.id ? { ...r, condition: v } : r) }))}>
                  <SelectTrigger className="w-36" data-testid={`select-condition-${rule.id}`}><SelectValue /></SelectTrigger>
                  <SelectContent>{(FILTER_FIELDS[activeFilterDataType]?.find(f => f.field === rule.field)?.conditions || []).map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
                {rule.value !== null && <Input value={rule.value} onChange={e => setFilterRules(prev => ({ ...prev, [activeFilterDataType]: (prev[activeFilterDataType] || []).map(r => r.id === rule.id ? { ...r, value: e.target.value } : r) }))} className="w-32" data-testid={`input-value-${rule.id}`} />}
                <Button variant="ghost" size="icon" onClick={() => removeFilterRule(rule.id)} data-testid={`button-remove-${rule.id}`}><X className="w-4 h-4" /></Button>
              </div>
            ))}
          </CardContent></Card>

          <Card><CardContent className="p-4 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h4 className="text-sm font-medium">Exclude Rules</h4>
              <Button variant="outline" size="sm" onClick={() => addFilterRule("exclude")} data-testid="button-add-exclude"><Plus className="w-3 h-3 mr-1" />Add Exclude Rule</Button>
            </div>
            {currentFilters.filter(r => r.type === "exclude").map(rule => (
              <div key={rule.id} className="flex items-center gap-2 flex-wrap" data-testid={`rule-${rule.id}`}>
                <Badge variant="outline" className="text-[10px] text-red-700 dark:text-red-400 no-default-hover-elevate no-default-active-elevate">Exclude</Badge>
                <Select value={rule.field} onValueChange={v => setFilterRules(prev => ({ ...prev, [activeFilterDataType]: (prev[activeFilterDataType] || []).map(r => r.id === rule.id ? { ...r, field: v } : r) }))}>
                  <SelectTrigger className="w-40" data-testid={`select-field-${rule.id}`}><SelectValue /></SelectTrigger>
                  <SelectContent>{(FILTER_FIELDS[activeFilterDataType] || []).map(f => <SelectItem key={f.field} value={f.field}>{f.field}</SelectItem>)}</SelectContent>
                </Select>
                <Select value={rule.condition} onValueChange={v => setFilterRules(prev => ({ ...prev, [activeFilterDataType]: (prev[activeFilterDataType] || []).map(r => r.id === rule.id ? { ...r, condition: v } : r) }))}>
                  <SelectTrigger className="w-36" data-testid={`select-condition-${rule.id}`}><SelectValue /></SelectTrigger>
                  <SelectContent>{(FILTER_FIELDS[activeFilterDataType]?.find(f => f.field === rule.field)?.conditions || []).map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
                {rule.value !== null && <Input value={rule.value} onChange={e => setFilterRules(prev => ({ ...prev, [activeFilterDataType]: (prev[activeFilterDataType] || []).map(r => r.id === rule.id ? { ...r, value: e.target.value } : r) }))} className="w-32" data-testid={`input-value-${rule.id}`} />}
                <Button variant="ghost" size="icon" onClick={() => removeFilterRule(rule.id)} data-testid={`button-remove-${rule.id}`}><X className="w-4 h-4" /></Button>
              </div>
            ))}
          </CardContent></Card>

          {SUGGESTED_FILTERS[activeFilterDataType] && (
            <Button variant="outline" size="sm" onClick={applySuggestedFilters} data-testid="button-apply-suggested"><Zap className="w-3 h-3 mr-1" />Apply Suggested Defaults</Button>
          )}
        </div>
      </div>
    </div>
  );

  const renderFieldMappingGuides = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Field Mapping Guides</h2>
        <p className="text-sm text-muted-foreground mt-1">Reference templates for configuring field transformation in your ERP or middleware. Not required for pre-built connector ERPs.</p>
      </div>

      {hasPrebuiltConnector && (
        <Card className="border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-900/10" data-testid="card-mapping-managed">
          <CardContent className="p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm"><CheckCircle2 className="w-4 h-4 text-green-600" /><span className="font-medium">SAP S/4HANA Cloud — Managed by Alevate connector</span></div>
            <p className="text-xs text-muted-foreground pl-6">Field mapping is handled automatically. No template download needed.</p>
            <div className="flex items-center gap-2 text-sm mt-2"><CheckCircle2 className="w-4 h-4 text-green-600" /><span className="font-medium">Business Central — Managed by Alevate connector</span></div>
            <p className="text-xs text-muted-foreground pl-6">Field mapping is handled automatically. No template download needed.</p>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {fieldMappingTemplates.map(t => (
          <Card key={t.id} data-testid={`card-mapping-${t.id}`}>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center gap-3">
                {renderERPBadge(t.badge, t.badgeColor)}
                <div>
                  <p className="text-sm font-medium">{t.erpName}</p>
                  <p className="text-xs text-muted-foreground">{t.dataTypes} · {t.updatedDate}</p>
                </div>
              </div>
              <Button variant="outline" size="sm" className="w-full" data-testid={`button-download-mapping-${t.id}`}><Download className="w-3 h-3 mr-1" />Download XLSX</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderConnectionHealth = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Connection Health</h2>
        <p className="text-sm text-muted-foreground mt-1">Real-time integration status across all connected ERP systems</p>
      </div>

      {connectedList.map(erp => {
        const health = erp.health;
        if (!health) return null;
        const statusColor = health.overallStatus === "healthy" ? "text-green-600" : health.overallStatus === "degraded" ? "text-amber-500" : health.overallStatus === "error" ? "text-red-600" : "text-muted-foreground";
        const statusLabel = health.overallStatus === "healthy" ? "Healthy" : health.overallStatus === "degraded" ? "Degraded" : health.overallStatus === "error" ? "Error" : "No Data";
        const stalenessData = erp.id === "sap-s4-cloud-public" ? MOCK_DATA_STALENESS_SAP : erp.id === "bc" ? MOCK_DATA_STALENESS_BC : null;

        return (
          <Card key={erp.id} data-testid={`card-health-${erp.id}`}>
            <CardContent className="p-5 space-y-5">
              <div className="flex items-center gap-3 flex-wrap">
                {renderERPBadge(erp.badge, erp.badgeColor, "md")}
                <div className="flex-1">
                  <p className="font-medium">{erp.name}{erp.subLabel ? ` ${erp.subLabel}` : ""}</p>
                  {getMethodBadge(erp.method)}
                </div>
                <Badge variant="outline" className={`no-default-hover-elevate no-default-active-elevate ${statusColor}`}><CheckCircle2 className="w-3 h-3 mr-1" />{statusLabel}</Badge>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: "RECORDS TODAY", value: health.recordsToday.toLocaleString() },
                  { label: "SUCCESS RATE (7 DAYS)", value: `${health.successRate7d}%` },
                  { label: "RECORDS FAILED TODAY", value: health.recordsFailedToday.toString(), link: health.recordsFailedToday > 0 },
                  { label: "AVG PROC TIME", value: health.avgProcessingTime },
                ].map(kpi => (
                  <Card key={kpi.label} className="bg-muted/30"><CardContent className="p-3 text-center">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{kpi.label}</p>
                    <p className="text-xl font-bold mt-1">{kpi.value}</p>
                    {kpi.link && <button className="text-[10px] text-[#FA1468] mt-1" onClick={() => setActiveSection("error-log")}>view</button>}
                  </CardContent></Card>
                ))}
              </div>

              {stalenessData && (
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold">Data Staleness — last successful {erp.method === "prebuilt_connector" ? "pull" : "push"} per data type</h3>
                  <div className="space-y-1">
                    {stalenessData.map(item => (
                      <div key={item.dataType} className="flex items-center gap-3 text-sm py-1 px-2 rounded-md" data-testid={`staleness-${erp.id}-${item.dataType.toLowerCase().replace(/\s+/g, '-')}`}>
                        {item.status === "ok" ? <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />}
                        <span className="w-36">{item.dataType}</span>
                        <span className="text-xs text-muted-foreground w-28">{item.lastSync}</span>
                        <span className="text-xs text-muted-foreground">({item.schedule})</span>
                        <Badge variant="outline" className={`text-[10px] ml-auto no-default-hover-elevate no-default-active-elevate ${item.status === "ok" ? "text-green-600" : "text-amber-600"}`}>{item.status === "ok" ? "OK" : "OVERDUE"}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1 text-sm border-t pt-3">
                {erp.method === "prebuilt_connector" ? (
                  <>
                    <div className="flex items-center gap-3"><ArrowDown className="w-4 h-4 text-muted-foreground" /><span>Pre-built Connector</span><span className="text-muted-foreground">Pulling</span><span className="ml-auto text-xs text-muted-foreground">OAuth valid · {erp.oauthStatus?.expiresInMin ? `${erp.oauthStatus.expiresInMin} min left` : "auto-refreshes"}</span></div>
                    <div className="flex items-center gap-3"><ArrowUp className="w-4 h-4 text-muted-foreground" /><span>Invoice Posting</span><span className="text-muted-foreground">Active</span><span className="ml-auto text-xs text-muted-foreground">Last post: 1 hour ago</span></div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-3"><ArrowLeft className="w-4 h-4 text-muted-foreground" /><span>Inbound API</span><span className="text-muted-foreground">Receiving</span><span className="ml-auto text-xs text-muted-foreground">Last data: 9 min ago</span></div>
                    <div className="flex items-center gap-3"><ArrowRight className="w-4 h-4 text-muted-foreground" /><span>Outbound Push</span><span className="text-muted-foreground">Delivering</span><span className="ml-auto text-xs text-muted-foreground">Last delivery: 1 hour ago</span></div>
                  </>
                )}
              </div>

              <div className="flex gap-2 pt-1 flex-wrap">
                <Button variant="outline" size="sm" onClick={() => setActiveSection("sync-history")} data-testid={`button-view-sync-${erp.id}`}>View Sync History</Button>
                <Button variant="outline" size="sm" onClick={() => setActiveSection("error-log")} data-testid={`button-view-errors-${erp.id}`}>View Error Log</Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );

  const renderSyncHistory = () => {
    const filteredHistory = mockSyncHistory.filter(sh => {
      if (syncHistoryFilter.erp !== "all" && sh.erpBadge !== syncHistoryFilter.erp) return false;
      if (syncHistoryFilter.dataType !== "all" && sh.dataType !== syncHistoryFilter.dataType) return false;
      if (syncHistoryFilter.direction !== "all" && sh.direction !== syncHistoryFilter.direction) return false;
      if (syncHistoryFilter.search && !sh.dataType.toLowerCase().includes(syncHistoryFilter.search.toLowerCase()) && !(sh.ref || "").toLowerCase().includes(syncHistoryFilter.search.toLowerCase())) return false;
      return true;
    });

    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold">Sync History</h2>
          <p className="text-sm text-muted-foreground mt-1">Detailed log of all data synchronisation events</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Select value={syncHistoryFilter.erp} onValueChange={v => setSyncHistoryFilter(p => ({ ...p, erp: v }))}>
            <SelectTrigger className="w-44" data-testid="select-sync-erp"><SelectValue placeholder="All ERPs" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All ERPs</SelectItem>
              <SelectItem value="SAP">SAP</SelectItem>
              <SelectItem value="BC">Business Central</SelectItem>
              <SelectItem value="Oracle">Oracle</SelectItem>
            </SelectContent>
          </Select>
          <Select value={syncHistoryFilter.dataType} onValueChange={v => setSyncHistoryFilter(p => ({ ...p, dataType: v }))}>
            <SelectTrigger className="w-56" data-testid="select-sync-datatype"><SelectValue placeholder="All Data Types" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Data Types</SelectItem>
              <SelectGroup><SelectLabel>MASTER DATA</SelectLabel>
                {SYNC_HISTORY_DATA_TYPES.masterData.map(dt => <SelectItem key={dt} value={dt}>{dt}</SelectItem>)}
              </SelectGroup>
              <SelectGroup><SelectLabel>OUTBOUND EVENTS</SelectLabel>
                {SYNC_HISTORY_DATA_TYPES.outboundEvents.map(dt => <SelectItem key={dt} value={dt}>{dt}</SelectItem>)}
              </SelectGroup>
              <SelectGroup><SelectLabel>SYSTEM</SelectLabel>
                {SYNC_HISTORY_DATA_TYPES.system.map(dt => <SelectItem key={dt} value={dt}>{dt}</SelectItem>)}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Select value={syncHistoryFilter.direction} onValueChange={v => setSyncHistoryFilter(p => ({ ...p, direction: v }))}>
            <SelectTrigger className="w-44" data-testid="select-sync-direction"><SelectValue placeholder="All Directions" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Directions</SelectItem>
              {Object.entries(SYNC_DIRECTION_LABELS).map(([key, val]) => <SelectItem key={key} value={key}>{val.symbol} {val.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <div className="relative flex-1 min-w-[180px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search..." className="pl-9" value={syncHistoryFilter.search} onChange={e => setSyncHistoryFilter(p => ({ ...p, search: e.target.value }))} data-testid="input-sync-search" />
          </div>
        </div>

        <Card>
          <Table>
            <TableHeader><TableRow>
              <TableHead className="w-28">Time</TableHead>
              <TableHead className="w-16">ERP</TableHead>
              <TableHead className="w-28">Direction</TableHead>
              <TableHead>Data Type</TableHead>
              <TableHead className="w-20 text-right">Records</TableHead>
              <TableHead className="w-20">Status</TableHead>
              <TableHead className="w-20">Duration</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {filteredHistory.map(sh => {
                const dir = SYNC_DIRECTION_LABELS[sh.direction];
                return (
                  <TableRow key={sh.id} className="cursor-pointer" onClick={() => setSyncDetailSheet(sh)} data-testid={`row-sync-${sh.id}`}>
                    <TableCell className="text-xs text-muted-foreground">{sh.time}</TableCell>
                    <TableCell>{renderERPBadge(sh.erpBadge, ERP_BADGE_COLORS[sh.erpBadge] || ERP_BADGE_COLORS.Custom)}</TableCell>
                    <TableCell className="text-xs"><span className="font-mono mr-1">{dir.symbol}</span>{dir.label}</TableCell>
                    <TableCell className="text-sm">{sh.dataType}{sh.ref && <span className="text-xs text-muted-foreground ml-1">({sh.ref})</span>}</TableCell>
                    <TableCell className="text-right text-sm">{sh.records.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`text-[10px] no-default-hover-elevate no-default-active-elevate ${sh.status === "success" ? "text-green-600 border-green-500/50" : sh.status === "partial" ? "text-amber-600 border-amber-500/50" : "text-red-600 border-red-500/50"}`}>
                        {sh.status === "success" ? "Success" : sh.status === "partial" ? "Partial" : "Failed"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{sh.duration || "—"}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      </div>
    );
  };

  const renderErrorLog = () => {
    const filteredErrors = errors.filter(err => {
      if (errorLogFilter.erp !== "all" && err.erpBadge !== errorLogFilter.erp) return false;
      if (errorLogFilter.dataType !== "all" && err.dataType !== errorLogFilter.dataType) return false;
      if (errorLogFilter.search && !err.message.toLowerCase().includes(errorLogFilter.search.toLowerCase())) return false;
      return true;
    });
    const unresolvedCount = filteredErrors.filter(e => !e.resolved).length;

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="text-lg font-semibold">Error Log</h2>
            <p className="text-sm text-muted-foreground mt-1">Integration errors requiring attention</p>
          </div>
          {unresolvedCount > 0 && (
            <Button variant="outline" size="sm" onClick={() => setErrors(prev => prev.map(e => ({ ...e, resolved: true })))} data-testid="button-resolve-all">
              <CheckCircle2 className="w-3 h-3 mr-1" />Mark All Resolved ({unresolvedCount})
            </Button>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <Select value={errorLogFilter.erp} onValueChange={v => setErrorLogFilter(p => ({ ...p, erp: v }))}>
            <SelectTrigger className="w-44" data-testid="select-error-erp"><SelectValue placeholder="All ERPs" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All ERPs</SelectItem>
              <SelectItem value="SAP">SAP</SelectItem>
              <SelectItem value="BC">Business Central</SelectItem>
              <SelectItem value="Oracle">Oracle</SelectItem>
            </SelectContent>
          </Select>
          <div className="relative flex-1 min-w-[180px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search errors..." className="pl-9" value={errorLogFilter.search} onChange={e => setErrorLogFilter(p => ({ ...p, search: e.target.value }))} data-testid="input-error-search" />
          </div>
        </div>

        <div className="space-y-3">
          {filteredErrors.map(err => {
            const config = ERROR_CATEGORY_CONFIG[err.category];
            return (
              <Card key={err.id} className={err.resolved ? "opacity-50" : ""} data-testid={`card-error-${err.id}`}>
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs text-muted-foreground">{err.timestamp}</span>
                      {renderERPBadge(err.erpBadge, ERP_BADGE_COLORS[err.erpBadge] || ERP_BADGE_COLORS.Custom)}
                      <span className="text-sm">{err.dataType}</span>
                      <Badge className={`text-[10px] ${config.bgClass} ${config.color} no-default-hover-elevate no-default-active-elevate`}>{config.label}</Badge>
                    </div>
                    {err.resolved && <Badge variant="outline" className="text-[10px] text-muted-foreground no-default-hover-elevate no-default-active-elevate">Resolved</Badge>}
                  </div>
                  <p className="text-sm">{err.message}</p>
                  {err.erpErrorCode && <p className="text-xs text-muted-foreground">Source: {err.erp} — returned directly from {err.erp.includes("Cloud") ? "posting API" : "your middleware via posting callback"}</p>}
                  <p className="text-xs text-muted-foreground">Fix: {err.suggestedFix}</p>
                  <div className="flex gap-2 pt-1 flex-wrap">
                    {!err.resolved && <Button variant="outline" size="sm" onClick={() => setErrors(prev => prev.map(e => e.id === err.id ? { ...e, resolved: true } : e))} data-testid={`button-resolve-${err.id}`}>Resolve</Button>}
                    {err.ref && <Button variant="outline" size="sm" data-testid={`button-view-invoice-${err.id}`}>View Invoice <ArrowRight className="w-3 h-3 ml-1" /></Button>}
                    {err.category === "oauth_expired" && <Button variant="outline" size="sm" onClick={() => { setActiveSection("connector-settings"); }} data-testid={`button-goto-connector-${err.id}`}>Go to Connector Settings <ArrowRight className="w-3 h-3 ml-1" /></Button>}
                    {err.category === "posting_callback_missing" && <Button variant="outline" size="sm" onClick={() => { setActiveSection("invoice-writeback"); }} data-testid={`button-goto-writeback-${err.id}`}>Go to Invoice Write-back <ArrowRight className="w-3 h-3 ml-1" /></Button>}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (activeSection) {
      case "erp-systems": return renderERPSystems();
      case "connector-settings": return renderConnectorSettings();
      case "inbound-api": return renderInboundAPI();
      case "invoice-writeback": return renderInvoiceWriteback();
      case "entity-scope": return renderEntityScope();
      case "import-filters": return renderImportFilters();
      case "field-mapping-guides": return renderFieldMappingGuides();
      case "connection-health": return renderConnectionHealth();
      case "sync-history": return renderSyncHistory();
      case "error-log": return renderErrorLog();
      default: return renderERPSystems();
    }
  };

  const connectorSettingsDisabled = !hasPrebuiltConnector;

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b px-6 py-4">
        <SettingsBreadcrumb current="ERP Integration" />
        <div className="flex items-center justify-between mt-2 flex-wrap gap-2">
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-page-title">ERP Integration</h1>
            <p className="text-sm text-muted-foreground mt-1">Configure data flow between your ERP systems and Alevate AP</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleVerifyConnections} disabled={verifying || connectedList.length === 0} data-testid="button-verify-connections">
              {verifying ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-1" />}
              Verify Connections
            </Button>
            <Button variant="outline" size="sm" onClick={handleRequestSync} disabled={requesting || connectedList.length === 0} data-testid="button-request-sync">
              {requesting ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Zap className="w-4 h-4 mr-1" />}
              Request Sync
            </Button>
          </div>
        </div>
      </div>

      <div className="flex">
        <div className="w-[220px] border-r p-4 space-y-5 shrink-0" data-testid="nav-erp-sections">
          {NAV_STRUCTURE.map(section => (
            <div key={section.label} className="space-y-1">
              <p className="text-[10px] font-bold text-muted-foreground tracking-widest px-3">{section.label}</p>
              {section.items.map(item => {
                const disabled = item.id === "connector-settings" && connectorSettingsDisabled;
                return (
                  <Tooltip key={item.id}>
                    <TooltipTrigger asChild>
                      <button
                        onClick={() => !disabled && setActiveSection(item.id)}
                        disabled={disabled}
                        className={`w-full text-left text-sm px-3 py-1.5 rounded-md transition-colors ${
                          activeSection === item.id
                            ? "border-l-2 border-[#FA1468] text-[#FA1468] font-medium bg-[#FA1468]/5"
                            : disabled
                              ? "text-muted-foreground/40 cursor-not-allowed"
                              : "text-muted-foreground"
                        }`}
                        data-testid={`nav-${item.id}`}
                      >
                        {item.label}
                      </button>
                    </TooltipTrigger>
                    {disabled && (
                      <TooltipContent side="right">
                        <p className="text-xs">Connect SAP S/4HANA Cloud or Business Central to access connector settings.</p>
                      </TooltipContent>
                    )}
                  </Tooltip>
                );
              })}
            </div>
          ))}
        </div>

        <div className="flex-1 p-6 overflow-auto">
          {renderContent()}
        </div>
      </div>

      <Dialog open={showConnectModal} onOpenChange={setShowConnectModal}>
        <DialogContent className="max-w-lg" data-testid="dialog-connect-erp">
          <DialogHeader>
            <DialogTitle>Connect ERP System</DialogTitle>
            <DialogDescription>Select your ERP system and deployment model</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>ERP System *</Label>
              <Select value={connectSelectedERP} onValueChange={v => { setConnectSelectedERP(v); setConnectMethod("prebuilt"); }}>
                <SelectTrigger data-testid="select-connect-erp"><SelectValue placeholder="Select ERP..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="sap">SAP S/4HANA</SelectItem>
                  <SelectItem value="sap-ecc">SAP ECC</SelectItem>
                  <SelectItem value="oracle">Oracle Fusion</SelectItem>
                  <SelectItem value="microsoft">Microsoft</SelectItem>
                  <SelectItem value="netsuite">Oracle NetSuite</SelectItem>
                  <SelectItem value="other">Other ERP</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {connectSelectedERP === "sap" && (
              <div className="space-y-3">
                <Label>Deployment Model *</Label>
                <div className="space-y-2">
                  {[
                    { key: "cloud-public", label: "Cloud — Public Edition", tag: "Pre-built Connector available", hasConnector: true },
                    { key: "cloud-private", label: "Cloud — Private Edition", tag: "API Integration", hasConnector: false },
                    { key: "on-premise", label: "On-Premise", tag: "API Integration", hasConnector: false },
                  ].map(model => (
                    <label key={model.key} className="flex items-center gap-3 p-2 rounded-md bg-muted/30 cursor-pointer" data-testid={`radio-sap-${model.key}`}>
                      <input type="radio" name="sapModel" checked={connectSAPModel === model.key} onChange={() => { setConnectSAPModel(model.key); if (model.hasConnector) setConnectMethod("prebuilt"); else setConnectMethod("api"); }} className="accent-[#FA1468]" />
                      <span className="text-sm">{model.label}</span>
                      <Badge variant="outline" className={`text-[10px] ml-auto no-default-hover-elevate no-default-active-elevate ${model.hasConnector ? "text-green-600 border-green-500/50" : ""}`}>
                        {model.hasConnector && <Check className="w-3 h-3 mr-1" />}{model.tag}
                      </Badge>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {connectSelectedERP === "microsoft" && (
              <div className="space-y-3">
                <Label>Product *</Label>
                <div className="space-y-2">
                  {[
                    { key: "d365-fo", label: "D365 Finance & Operations", tag: "API Integration", hasConnector: false },
                    { key: "bc", label: "Business Central", tag: "Pre-built Connector available", hasConnector: true },
                  ].map(product => (
                    <label key={product.key} className="flex items-center gap-3 p-2 rounded-md bg-muted/30 cursor-pointer" data-testid={`radio-ms-${product.key}`}>
                      <input type="radio" name="msProduct" checked={connectMSProduct === product.key} onChange={() => { setConnectMSProduct(product.key); if (product.hasConnector) setConnectMethod("prebuilt"); else setConnectMethod("api"); }} className="accent-[#FA1468]" />
                      <span className="text-sm">{product.label}</span>
                      <Badge variant="outline" className={`text-[10px] ml-auto no-default-hover-elevate no-default-active-elevate ${product.hasConnector ? "text-green-600 border-green-500/50" : ""}`}>
                        {product.hasConnector && <Check className="w-3 h-3 mr-1" />}{product.tag}
                      </Badge>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {((connectSelectedERP === "sap" && connectSAPModel === "cloud-public") || (connectSelectedERP === "microsoft" && connectMSProduct === "bc")) && (
              <Card className="border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-900/10" data-testid="card-connector-choice">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" /><span className="text-sm font-medium">Pre-built Connector available</span></div>
                  <p className="text-xs text-muted-foreground">Alevate connects directly to your ERP. No middleware configuration needed. Field mapping is handled by Alevate automatically.</p>
                  <div className="space-y-2">
                    <Label className="text-xs">Connection Method:</Label>
                    <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="connMethod" checked={connectMethod === "prebuilt"} onChange={() => setConnectMethod("prebuilt")} className="accent-[#FA1468]" data-testid="radio-method-prebuilt" /><span className="text-sm">Use Pre-built Connector <span className="text-muted-foreground">(recommended)</span></span></label>
                    <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="connMethod" checked={connectMethod === "api"} onChange={() => setConnectMethod("api")} className="accent-[#FA1468]" data-testid="radio-method-api" /><span className="text-sm">Use API Integration <span className="text-muted-foreground">(I'll configure middleware)</span></span></label>
                  </div>
                </CardContent>
              </Card>
            )}

            {connectSelectedERP === "other" && (
              <div className="space-y-2">
                <Label>ERP / System Name *</Label>
                <Input value={connectCustomName} onChange={e => setConnectCustomName(e.target.value)} placeholder="e.g. Sage Intacct, Workday, Custom ERP" data-testid="input-custom-erp-name" />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConnectModal(false)} data-testid="button-cancel-connect">Cancel</Button>
            <Button onClick={handleConnectERP} disabled={!connectSelectedERP || (connectSelectedERP === "other" && !connectCustomName.trim())} data-testid="button-continue-setup">
              Continue to Setup <ArrowRight className="w-3 h-3 ml-1" />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showRotateDialog} onOpenChange={setShowRotateDialog}>
        <DialogContent data-testid="dialog-rotate-key">
          <DialogHeader>
            <DialogTitle>Rotate API Key</DialogTitle>
            <DialogDescription>Rotating this key immediately invalidates the current one. Your ERP or middleware will fail to push data AND fail to pull approved invoices until the new key is configured. New key is shown once — copy it immediately.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRotateDialog(false)} data-testid="button-cancel-rotate">Cancel</Button>
            <Button variant="destructive" onClick={() => { setShowRotateDialog(false); toast({ title: "API key rotated", description: "Copy the new key from the credentials panel." }); }} data-testid="button-confirm-rotate">Rotate Key — I understand</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Sheet open={!!syncDetailSheet} onOpenChange={() => setSyncDetailSheet(null)}>
        <SheetContent className="overflow-y-auto" data-testid="sheet-sync-detail">
          <SheetHeader>
            <SheetTitle>Sync Details</SheetTitle>
            <SheetDescription>{syncDetailSheet?.dataType} — {syncDetailSheet?.time}</SheetDescription>
          </SheetHeader>
          {syncDetailSheet && (
            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-[100px_1fr] gap-y-2 text-sm">
                <span className="text-muted-foreground">ERP:</span><span>{syncDetailSheet.erp}</span>
                <span className="text-muted-foreground">Direction:</span><span>{SYNC_DIRECTION_LABELS[syncDetailSheet.direction].symbol} {SYNC_DIRECTION_LABELS[syncDetailSheet.direction].label}</span>
                <span className="text-muted-foreground">Records:</span><span>{syncDetailSheet.records.toLocaleString()}</span>
                <span className="text-muted-foreground">Status:</span>
                <Badge variant="outline" className={`text-[10px] w-fit no-default-hover-elevate no-default-active-elevate ${syncDetailSheet.status === "success" ? "text-green-600" : syncDetailSheet.status === "partial" ? "text-amber-600" : "text-red-600"}`}>{syncDetailSheet.status}</Badge>
                <span className="text-muted-foreground">Duration:</span><span>{syncDetailSheet.duration || "—"}</span>
                {syncDetailSheet.ref && <><span className="text-muted-foreground">Reference:</span><span>{syncDetailSheet.ref}</span></>}
              </div>

              {syncDetailSheet.erpErrorCode && (
                <Card className="border-red-200 dark:border-red-800">
                  <CardContent className="p-4 space-y-2">
                    <h4 className="text-sm font-semibold">ERP Response</h4>
                    <div className="grid grid-cols-[120px_1fr] gap-y-1.5 text-sm">
                      <span className="text-muted-foreground">Error Code:</span><span className="font-mono">{syncDetailSheet.erpErrorCode}</span>
                      <span className="text-muted-foreground">Error Message:</span><span>{syncDetailSheet.erpErrorMessage}</span>
                    </div>
                    <Card className="bg-muted/30 mt-2"><CardContent className="p-3 flex items-start gap-2">
                      <Info className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                      <p className="text-xs text-muted-foreground">
                        {syncDetailSheet.direction === "posted"
                          ? "This error was returned directly from SAP's Document Posting API — it reflects the exact business rule violation in your SAP system."
                          : "This error was reported by your middleware via posting callback."}
                      </p>
                    </CardContent></Card>
                  </CardContent>
                </Card>
              )}

              {syncDetailSheet.ref && (
                <div className="flex gap-2 flex-wrap">
                  <Button variant="outline" size="sm" data-testid="button-sheet-view-invoice">View Invoice <ArrowRight className="w-3 h-3 ml-1" /></Button>
                  {syncDetailSheet.status === "failed" && <Button variant="outline" size="sm" data-testid="button-sheet-retrigger">Re-trigger Posting</Button>}
                </div>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
