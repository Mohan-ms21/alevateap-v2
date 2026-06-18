import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import SettingsBreadcrumb from "@/components/SettingsBreadcrumb";
import {
  Plus, MoreVertical, Eye, EyeOff, Copy, RotateCw, Download,
  Shield, Info, CheckCircle2, XCircle, AlertTriangle, Clock,
  Activity, Search, FileText, BookOpen, Zap, Database,
  ArrowDownToLine, ArrowUpFromLine, ArrowLeftRight, Settings2,
  ExternalLink, RefreshCw, X, ChevronRight, AlertCircle,
  ServerCrash, Check, Globe
} from "lucide-react";
import {
  mockERPProfiles, mockEntities, mockActivity, DATA_OBJECTS, MAPPING_TEMPLATES,
  ERP_CATEGORIES, ERP_CATEGORY_COLORS, ERP_CATEGORY_BADGE, INTEGRATION_METHODS,
  type ERPProfile, type ERPProfileStatus, type ERPDirection, type ERPEnvironment, type ActivityEntry, type EntityInScope,
} from "@/data/erpIntegrationMockData";
import { useToast } from "@/hooks/use-toast";

type NavSection = "erp-profiles" | "api-access" | "data-setup" | "monitoring";

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof Activity }[] = [
  { id: "erp-profiles", label: "ERP Profiles", icon: Globe },
  { id: "api-access", label: "API Access", icon: Zap },
  { id: "data-setup", label: "Data Setup", icon: Database },
  { id: "monitoring", label: "Monitoring", icon: Activity },
];

function ERPCategoryBadge({ category, size = "md" }: { category: string; size?: "sm" | "md" }) {
  const color = ERP_CATEGORY_COLORS[category] || "#6B7280";
  const label = ERP_CATEGORY_BADGE[category] || "???";
  return (
    <div
      className={`rounded-md flex items-center justify-center font-bold text-white shrink-0 ${size === "sm" ? "h-6 w-9 text-[9px]" : "h-8 w-11 text-[10px]"}`}
      style={{ backgroundColor: color }}
      title={category}
    >
      {label}
    </div>
  );
}

function ProfileStatusBadge({ status }: { status: ERPProfileStatus }) {
  const cfg: Record<ERPProfileStatus, { icon: typeof Check; cls: string; label: string }> = {
    "Active":         { icon: CheckCircle2, cls: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400", label: "Active" },
    "Setup Required": { icon: AlertCircle,  cls: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400", label: "Setup Required" },
    "Warning":        { icon: AlertTriangle, cls: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400", label: "Warning" },
    "Error":          { icon: XCircle,      cls: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400", label: "Error" },
    "Disabled":       { icon: X,            cls: "bg-muted text-muted-foreground", label: "Disabled" },
  };
  const c = cfg[status];
  const Icon = c.icon;
  return (
    <Badge variant="secondary" className={`${c.cls} gap-1 no-default-hover-elevate no-default-active-elevate`}>
      <Icon className="h-3 w-3" />{c.label}
    </Badge>
  );
}

function ActivityStatusBadge({ status }: { status: ActivityEntry["status"] }) {
  const cfg = {
    Success: { icon: CheckCircle2, cls: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
    Partial:  { icon: AlertTriangle, cls: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" },
    Failed:   { icon: XCircle, cls: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
  };
  const c = cfg[status];
  const Icon = c.icon;
  return (
    <Badge variant="secondary" className={`${c.cls} gap-1 no-default-hover-elevate no-default-active-elevate`}>
      <Icon className="h-3 w-3" />{status}
    </Badge>
  );
}

function DirectionBadge({ direction }: { direction: string }) {
  const cfg: Record<string, { icon: typeof ArrowDownToLine; cls: string }> = {
    "Inbound":        { icon: ArrowDownToLine, cls: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
    "Outbound":       { icon: ArrowUpFromLine, cls: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400" },
    "Status Callback":{ icon: ArrowLeftRight,  cls: "bg-slate-100 text-slate-700 dark:bg-slate-800/50 dark:text-slate-300" },
  };
  const c = cfg[direction] || cfg["Inbound"];
  const Icon = c.icon;
  return (
    <Badge variant="secondary" className={`${c.cls} gap-1 no-default-hover-elevate no-default-active-elevate`}>
      <Icon className="h-3 w-3" />{direction}
    </Badge>
  );
}

function MaskedSecret({ value, label }: { value: string; label: string }) {
  const [show, setShow] = useState(false);
  const { toast } = useToast();
  const masked = value.slice(0, 8) + "••••••••••••••••••••";
  return (
    <div className="flex items-center gap-2">
      <code className="text-xs font-mono bg-muted px-2 py-1 rounded text-muted-foreground flex-1 truncate max-w-[280px]">
        {show ? value : masked}
      </code>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button size="icon" variant="ghost" onClick={() => setShow(s => !s)} data-testid={`button-toggle-${label}`}>
              {show ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </Button>
          </TooltipTrigger>
          <TooltipContent>{show ? "Hide" : "Reveal"}</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button size="icon" variant="ghost" onClick={() => { navigator.clipboard.writeText(value); toast({ title: `${label} copied` }); }} data-testid={`button-copy-${label}`}>
              <Copy className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Copy</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}

// ─── ERP Profiles Section ──────────────────────────────────────────────────────

function ERPProfilesSection() {
  const { toast } = useToast();
  const [profiles, setProfiles] = useState<ERPProfile[]>(mockERPProfiles);
  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState({
    name: "", erpCategory: "", integrationMethod: "", environment: "Production" as ERPEnvironment,
    direction: "Both" as ERPDirection, middlewareName: "", companyCodes: "",
  });

  const active = profiles.filter(p => p.status === "Active").length;
  const lastImport = "Today 09:12";
  const lastPosting = "Today 08:00";
  const openErrors = profiles.filter(p => p.status === "Error" || p.status === "Warning").length;

  function handleSave() {
    if (!form.name || !form.erpCategory || !form.integrationMethod) return;
    const newProfile: ERPProfile = {
      id: `erp-${Date.now()}`,
      name: form.name,
      erpCategory: form.erpCategory,
      integrationMethod: form.integrationMethod,
      direction: form.direction,
      environment: form.environment,
      status: "Setup Required",
      lastActivity: "Not yet tested",
      middlewareName: form.middlewareName || undefined,
      companyCodes: form.companyCodes ? form.companyCodes.split(",").map(s => s.trim()) : [],
    };
    setProfiles(prev => [...prev, newProfile]);
    toast({ title: "ERP Profile created", description: `${form.name} has been added. Complete setup to activate.` });
    setShowAddModal(false);
    setForm({ name: "", erpCategory: "", integrationMethod: "", environment: "Production", direction: "Both", middlewareName: "", companyCodes: "" });
  }

  function handleAction(id: string, action: "configure" | "test" | "disable") {
    if (action === "disable") {
      setProfiles(prev => prev.map(p => p.id === id ? { ...p, status: "Disabled" } : p));
      toast({ title: "Profile disabled" });
    } else if (action === "test") {
      toast({ title: "Connection test initiated", description: "Results will appear in Monitoring." });
    } else {
      toast({ title: "Configure", description: "Profile configuration drawer would open here." });
    }
  }

  return (
    <div className="space-y-6">
      {/* Summary row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Active ERP Profiles", value: String(active), icon: CheckCircle2, color: "text-green-600 dark:text-green-400" },
          { label: "Last Successful Import", value: lastImport, icon: ArrowDownToLine, color: "text-blue-600 dark:text-blue-400" },
          { label: "Last Successful Posting", value: lastPosting, icon: ArrowUpFromLine, color: "text-purple-600 dark:text-purple-400" },
          { label: "Open Errors / Warnings", value: String(openErrors), icon: AlertTriangle, color: openErrors > 0 ? "text-orange-600 dark:text-orange-400" : "text-muted-foreground" },
        ].map(m => (
          <Card key={m.label}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs text-muted-foreground">{m.label}</p>
                  <p className="text-lg font-semibold mt-0.5">{m.value}</p>
                </div>
                <m.icon className={`h-4 w-4 mt-0.5 shrink-0 ${m.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Profiles list */}
      <div className="space-y-3">
        {profiles.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-12">
              <Globe className="h-10 w-10 text-muted-foreground/40" />
              <div className="text-center">
                <p className="font-medium">No ERP profiles configured yet.</p>
                <p className="text-sm text-muted-foreground mt-1">Create an ERP profile to connect Alevate AP to your ERP or middleware using OpenAPI.</p>
              </div>
              <Button onClick={() => setShowAddModal(true)} data-testid="button-add-profile-empty">
                <Plus className="h-4 w-4 mr-2" />Add ERP Profile
              </Button>
            </CardContent>
          </Card>
        ) : (
          profiles.map(profile => (
            <Card key={profile.id} data-testid={`card-erp-profile-${profile.id}`}>
              <CardContent className="p-4">
                <div className="flex items-start gap-4 flex-wrap">
                  <ERPCategoryBadge category={profile.erpCategory} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-sm">{profile.name}</p>
                      {profile.environment === "Sandbox" && (
                        <Badge variant="outline" className="text-xs no-default-hover-elevate no-default-active-elevate">Sandbox</Badge>
                      )}
                      <ProfileStatusBadge status={profile.status} />
                    </div>
                    <div className="flex items-center gap-4 mt-1.5 flex-wrap">
                      <span className="text-xs text-muted-foreground">{profile.erpCategory}</span>
                      <span className="text-xs text-muted-foreground">·</span>
                      <span className="text-xs text-muted-foreground">{profile.integrationMethod}{profile.middlewareName ? ` via ${profile.middlewareName}` : ""}</span>
                      <span className="text-xs text-muted-foreground">·</span>
                      <span className="text-xs text-muted-foreground">{profile.direction}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right hidden sm:block">
                      <p className="text-xs text-muted-foreground">Last activity</p>
                      <p className="text-xs font-medium mt-0.5">{profile.lastActivity}</p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => handleAction(profile.id, "test")} data-testid={`button-test-${profile.id}`}>
                      Test
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="icon" variant="ghost" data-testid={`button-menu-${profile.id}`}>
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleAction(profile.id, "configure")}>
                          <Settings2 className="h-4 w-4 mr-2" />Configure
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleAction(profile.id, "test")}>
                          <Zap className="h-4 w-4 mr-2" />Test Connection
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => toast({ title: "Opening logs..." })}>
                          <Activity className="h-4 w-4 mr-2" />View Logs
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive" onClick={() => handleAction(profile.id, "disable")}>
                          <X className="h-4 w-4 mr-2" />Disable
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {profiles.length > 0 && (
        <Button onClick={() => setShowAddModal(true)} data-testid="button-add-profile">
          <Plus className="h-4 w-4 mr-2" />Add ERP Profile
        </Button>
      )}

      {/* Add Profile Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-lg" data-testid="dialog-add-profile">
          <DialogHeader>
            <DialogTitle>Add ERP Profile</DialogTitle>
            <DialogDescription>
              Define a logical connection to your ERP or middleware. Technical endpoint configuration is done in your ERP or middleware layer.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>ERP Profile Name <span className="text-destructive">*</span></Label>
              <Input
                placeholder="e.g. SAP S/4HANA Production, Oracle EMEA"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                data-testid="input-profile-name"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>ERP Category <span className="text-destructive">*</span></Label>
                <Select value={form.erpCategory} onValueChange={v => setForm(f => ({ ...f, erpCategory: v }))}>
                  <SelectTrigger data-testid="select-erp-category"><SelectValue placeholder="Select..." /></SelectTrigger>
                  <SelectContent>
                    {ERP_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Integration Method <span className="text-destructive">*</span></Label>
                <Select value={form.integrationMethod} onValueChange={v => setForm(f => ({ ...f, integrationMethod: v }))}>
                  <SelectTrigger data-testid="select-integration-method"><SelectValue placeholder="Select..." /></SelectTrigger>
                  <SelectContent>
                    {INTEGRATION_METHODS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Environment</Label>
                <Select value={form.environment} onValueChange={v => setForm(f => ({ ...f, environment: v as ERPEnvironment }))}>
                  <SelectTrigger data-testid="select-environment"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Production">Production</SelectItem>
                    <SelectItem value="Sandbox">Sandbox</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Data Direction</Label>
                <Select value={form.direction} onValueChange={v => setForm(f => ({ ...f, direction: v as ERPDirection }))}>
                  <SelectTrigger data-testid="select-direction"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Both">Both</SelectItem>
                    <SelectItem value="Master Data Import">Master Data Import</SelectItem>
                    <SelectItem value="Invoice Posting">Invoice Posting</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Company Codes / Entities in Scope</Label>
              <Input
                placeholder="e.g. US01, CA01, DE01"
                value={form.companyCodes}
                onChange={e => setForm(f => ({ ...f, companyCodes: e.target.value }))}
                data-testid="input-company-codes"
              />
              <p className="text-xs text-muted-foreground">Comma-separated. You can add more in Data Setup.</p>
            </div>
            <div className="space-y-1.5">
              <Label>Middleware Name / Notes <span className="text-xs text-muted-foreground">(optional)</span></Label>
              <Input
                placeholder="e.g. SAP CPI, MuleSoft, Boomi, Azure Logic Apps"
                value={form.middlewareName}
                onChange={e => setForm(f => ({ ...f, middlewareName: e.target.value }))}
                data-testid="input-middleware-name"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.name || !form.erpCategory || !form.integrationMethod} data-testid="button-save-profile">
              Save Profile
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── API Access Section ────────────────────────────────────────────────────────

const MOCK_BASE_URL = "https://api.alevateap.com";
const MOCK_API_KEY  = "ak_live_xK9mP2vL8nQ4rT6wY1zA3bC5dE7fG0hIjKlMnOpQ";
const MOCK_SIGNING  = "whsec_7kR3mN9pQ2sT5vX8yA1cE4fG6hJkLmNoPqRsT";

function APICard({
  icon: Icon, title, description, endpoint, color, children,
}: {
  icon: typeof Zap; title: string; description: string; endpoint: string; color: string; children: React.ReactNode;
}) {
  const { toast } = useToast();
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start gap-3">
          <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${color}`}>
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <CardTitle className="text-base">{title}</CardTitle>
            <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Base URL</p>
          <div className="flex items-center gap-2">
            <code className="text-xs font-mono bg-muted px-2.5 py-1.5 rounded flex-1 truncate">{MOCK_BASE_URL}</code>
            <Button size="icon" variant="ghost" onClick={() => { navigator.clipboard.writeText(MOCK_BASE_URL); toast({ title: "URL copied" }); }}>
              <Copy className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <code className="text-xs font-mono bg-muted px-2.5 py-1.5 rounded flex-1 text-blue-600 dark:text-blue-400 truncate">{endpoint}</code>
            <Button size="icon" variant="ghost" onClick={() => { navigator.clipboard.writeText(MOCK_BASE_URL + endpoint); toast({ title: "Endpoint copied" }); }}>
              <Copy className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
        {children}
      </CardContent>
    </Card>
  );
}

function APIAccessSection() {
  const { toast } = useToast();
  const [showRotateDialog, setShowRotateDialog] = useState(false);
  const [rotatingKey, setRotatingKey] = useState<"api-key" | "signing-secret" | null>(null);

  function startRotate(key: "api-key" | "signing-secret") {
    setRotatingKey(key);
    setShowRotateDialog(true);
  }

  function confirmRotate() {
    toast({ title: "Key rotated", description: "Your ERP/middleware configuration must be updated with the new key." });
    setShowRotateDialog(false);
  }

  return (
    <div className="space-y-5">
      {/* Best practice banner */}
      <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
        <Shield className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
        <p className="text-sm text-blue-700 dark:text-blue-300">
          <span className="font-semibold">Best practice:</span> For production use, we recommend OAuth 2.0 Client Credentials, signed payloads, idempotency keys, and retry handling.
        </p>
      </div>

      {/* Authentication method */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="text-sm font-medium">Authentication Method</p>
              <p className="text-xs text-muted-foreground mt-0.5">Choose how external systems authenticate to Alevate AP APIs.</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 no-default-hover-elevate no-default-active-elevate">
                <CheckCircle2 className="h-3 w-3 mr-1" />API Key (active)
              </Badge>
              <Badge variant="outline" className="no-default-hover-elevate no-default-active-elevate">
                OAuth 2.0 — Recommended for production
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* API cards */}
      <APICard
        icon={ArrowDownToLine}
        title="Master Data Import API"
        description="Use this API to send suppliers, company codes, GL accounts, cost centers, tax codes, payment terms, purchase orders, and other reference data into Alevate AP."
        endpoint="/v1/master-data/*"
        color="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
      >
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">API Key</p>
          <MaskedSecret value={MOCK_API_KEY} label="api-key" />
          <div className="flex items-center gap-2 mt-1">
            <Button size="sm" variant="outline" onClick={() => startRotate("api-key")} data-testid="button-rotate-api-key">
              <RotateCw className="h-3.5 w-3.5 mr-1.5" />Rotate Key
            </Button>
            <Button size="sm" variant="outline" onClick={() => toast({ title: "OpenAPI spec downloaded" })} data-testid="button-download-spec-master">
              <Download className="h-3.5 w-3.5 mr-1.5" />Download Spec
            </Button>
            <Button size="sm" variant="outline" onClick={() => toast({ title: "Sample payloads opened" })} data-testid="button-sample-payloads-master">
              <FileText className="h-3.5 w-3.5 mr-1.5" />Sample Payloads
            </Button>
            <Button size="sm" variant="outline" onClick={() => toast({ title: "Test request sent" })} data-testid="button-test-api-master">
              <Zap className="h-3.5 w-3.5 mr-1.5" />Test API
            </Button>
          </div>
        </div>
      </APICard>

      <APICard
        icon={ArrowUpFromLine}
        title="Invoice Posting API"
        description="Use this API to receive approved invoice payloads from Alevate AP or confirm ERP posting status back to Alevate AP."
        endpoint="/v1/invoices/posting/*"
        color="bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400"
      >
        <div className="space-y-3">
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Webhook / Callback URL</p>
            <div className="flex items-center gap-2">
              <Input
                defaultValue="https://middleware.acmecorp.com/alevate/approved"
                className="text-xs font-mono h-8"
                data-testid="input-webhook-url"
              />
              <Button size="icon" variant="ghost" onClick={() => toast({ title: "Webhook URL saved" })}>
                <Check className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Signing Secret</p>
            <MaskedSecret value={MOCK_SIGNING} label="signing-secret" />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button size="sm" variant="outline" onClick={() => startRotate("signing-secret")} data-testid="button-rotate-signing-secret">
              <RotateCw className="h-3.5 w-3.5 mr-1.5" />Rotate Secret
            </Button>
            <Button size="sm" variant="outline" onClick={() => toast({ title: "Payload spec downloaded" })} data-testid="button-download-payload-spec">
              <Download className="h-3.5 w-3.5 mr-1.5" />Payload Spec
            </Button>
            <Button size="sm" variant="outline" onClick={() => toast({ title: "Test payload sent" })} data-testid="button-send-test-payload">
              <Zap className="h-3.5 w-3.5 mr-1.5" />Send Test Payload
            </Button>
          </div>
        </div>
      </APICard>

      <APICard
        icon={ArrowLeftRight}
        title="Status Callback API"
        description="Use this API to send ERP posting confirmation, posting errors, document numbers, and payment status updates back to Alevate AP."
        endpoint="/v1/invoices/status/*"
        color="bg-slate-100 text-slate-700 dark:bg-slate-800/50 dark:text-slate-300"
      >
        <div className="space-y-3">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Supported Events</p>
            <div className="flex flex-wrap gap-1.5">
              {["Posting Success", "Posting Failed", "Payment Scheduled", "Payment Completed", "Payment Blocked"].map(ev => (
                <Badge key={ev} variant="outline" className="text-xs no-default-hover-elevate no-default-active-elevate">{ev}</Badge>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => toast({ title: "Sample payloads opened" })} data-testid="button-sample-payloads-status">
              <FileText className="h-3.5 w-3.5 mr-1.5" />Sample Payloads
            </Button>
            <Button size="sm" variant="outline" onClick={() => { navigator.clipboard.writeText(MOCK_BASE_URL + "/v1/invoices/status/*"); toast({ title: "Endpoint copied" }); }} data-testid="button-copy-status-endpoint">
              <Copy className="h-3.5 w-3.5 mr-1.5" />Copy Endpoint
            </Button>
          </div>
        </div>
      </APICard>

      {/* Rotate confirmation dialog */}
      <Dialog open={showRotateDialog} onOpenChange={setShowRotateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rotate {rotatingKey === "api-key" ? "API Key" : "Signing Secret"}?</DialogTitle>
            <DialogDescription>
              A new {rotatingKey === "api-key" ? "API key" : "signing secret"} will be generated immediately. Your ERP or middleware configuration must be updated. The previous key will stop working once rotated.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRotateDialog(false)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmRotate} data-testid="button-confirm-rotate">Rotate Now</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Data Setup Section ────────────────────────────────────────────────────────

function DataSetupSection() {
  const { toast } = useToast();
  const [entities, setEntities] = useState<EntityInScope[]>(mockEntities);

  function toggleEntity(code: string) {
    setEntities(prev => prev.map(e => e.code === code ? { ...e, active: !e.active } : e));
  }

  const dataObjectStatusCfg: Record<string, { cls: string }> = {
    Active:   { cls: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
    Partial:  { cls: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" },
    Inactive: { cls: "bg-muted text-muted-foreground" },
  };

  return (
    <div className="space-y-5">
      {/* Card 1: Entities in Scope */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <CardTitle className="text-base">Entities in Scope</CardTitle>
            <Button size="sm" onClick={() => toast({ title: "Add entity dialog would open" })} data-testid="button-add-entity">
              <Plus className="h-3.5 w-3.5 mr-1.5" />Add Entity
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">Company codes and legal entities connected to Alevate AP.</p>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Entity Code</TableHead>
                <TableHead>Entity Name</TableHead>
                <TableHead>ERP Profile</TableHead>
                <TableHead>Currency</TableHead>
                <TableHead>Active</TableHead>
                <TableHead className="pr-6 w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entities.map(e => (
                <TableRow key={e.code}>
                  <TableCell className="pl-6 font-mono text-sm font-medium">{e.code}</TableCell>
                  <TableCell className="text-sm">{e.name}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{e.erpProfile}</TableCell>
                  <TableCell className="text-sm">{e.currency}</TableCell>
                  <TableCell>
                    <Switch
                      checked={e.active}
                      onCheckedChange={() => toggleEntity(e.code)}
                      data-testid={`switch-entity-${e.code}`}
                    />
                  </TableCell>
                  <TableCell className="pr-6">
                    <Button size="icon" variant="ghost" onClick={() => toast({ title: `Edit ${e.code}` })} data-testid={`button-edit-entity-${e.code}`}>
                      <Settings2 className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Card 2: Data Objects */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Data Objects</CardTitle>
          <p className="text-sm text-muted-foreground">Reference data objects supported for import and matching.</p>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Data Object</TableHead>
                <TableHead>Direction</TableHead>
                <TableHead>Required For</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pr-6">Last Imported</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {DATA_OBJECTS.map(obj => (
                <TableRow key={obj.name}>
                  <TableCell className="pl-6 text-sm font-medium">{obj.name}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{obj.direction}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{obj.requiredFor}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={`text-xs no-default-hover-elevate no-default-active-elevate ${(dataObjectStatusCfg[obj.status] || dataObjectStatusCfg["Inactive"]).cls}`}>
                      {obj.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground pr-6">{obj.lastImported}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Card 3: Field Mapping Templates */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Field Mapping Templates</CardTitle>
          <p className="text-sm text-muted-foreground">
            Download payload schemas and mapping guides for your ERP or middleware. Field transformation is configured in your ERP or middleware — Alevate AP provides the target schema, validation rules, and payload examples.
          </p>
        </CardHeader>
        <CardContent className="space-y-2">
          {MAPPING_TEMPLATES.map(tpl => (
            <div key={tpl.id} className="flex items-center justify-between gap-3 p-3 rounded-lg border hover-elevate cursor-pointer" data-testid={`row-template-${tpl.id}`}>
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded flex items-center justify-center bg-muted shrink-0">
                  {tpl.type === "Guide" ? <BookOpen className="h-4 w-4 text-muted-foreground" /> : <FileText className="h-4 w-4 text-muted-foreground" />}
                </div>
                <div>
                  <p className="text-sm font-medium">{tpl.name}</p>
                  <p className="text-xs text-muted-foreground">{tpl.description}</p>
                </div>
              </div>
              <Button size="sm" variant="outline" onClick={() => toast({ title: `${tpl.name} downloaded` })} data-testid={`button-download-${tpl.id}`}>
                <Download className="h-3.5 w-3.5 mr-1.5" />Download
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Monitoring Section ────────────────────────────────────────────────────────

function MonitoringSection() {
  const { toast } = useToast();
  const [activity, setActivity] = useState<ActivityEntry[]>(mockActivity);
  const [selectedEntry, setSelectedEntry] = useState<ActivityEntry | null>(null);
  const [filterProfile, setFilterProfile] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");

  const profileNames = ["all", ...Array.from(new Set(mockActivity.map(a => a.erpProfile)))];

  const filtered = activity.filter(a => {
    if (filterProfile !== "all" && a.erpProfile !== filterProfile) return false;
    if (filterStatus !== "all" && a.status !== filterStatus) return false;
    if (search && !a.apiEvent.toLowerCase().includes(search.toLowerCase()) && !a.erpProfile.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const totalToday = activity.filter(a => a.time.startsWith("Today")).length;
  const failedCount = activity.filter(a => a.status === "Failed").length;
  const importToday = activity.filter(a => a.time.startsWith("Today") && a.direction === "Inbound").length;
  const postingToday = activity.filter(a => a.time.startsWith("Today") && a.direction === "Outbound").length;

  function handleRetry(id: string) {
    toast({ title: "Retry initiated", description: "The failed request has been queued for retry." });
    setSelectedEntry(null);
  }

  function handleMarkResolved(id: string) {
    setActivity(prev => prev.filter(a => a.id !== id));
    toast({ title: "Marked as resolved" });
    setSelectedEntry(null);
  }

  return (
    <div className="space-y-5">
      {/* Top metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: "API Health", value: "Operational", icon: Activity, color: "text-green-600 dark:text-green-400" },
          { label: "Data Imports Today", value: String(importToday), icon: ArrowDownToLine, color: "text-blue-600 dark:text-blue-400" },
          { label: "Posting Calls Today", value: String(postingToday), icon: ArrowUpFromLine, color: "text-purple-600 dark:text-purple-400" },
          { label: "Failed Calls", value: String(failedCount), icon: ServerCrash, color: failedCount > 0 ? "text-red-600 dark:text-red-400" : "text-muted-foreground" },
          { label: "Avg Latency", value: "380ms", icon: Clock, color: "text-muted-foreground" },
        ].map(m => (
          <Card key={m.label}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-1">
                <div>
                  <p className="text-xs text-muted-foreground">{m.label}</p>
                  <p className="text-sm font-semibold mt-0.5">{m.value}</p>
                </div>
                <m.icon className={`h-4 w-4 mt-0.5 shrink-0 ${m.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[180px] max-w-[280px]">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Search events..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-8 h-9"
            data-testid="input-monitoring-search"
          />
        </div>
        <Select value={filterProfile} onValueChange={setFilterProfile}>
          <SelectTrigger className="w-[200px] h-9" data-testid="select-filter-profile">
            <SelectValue placeholder="All ERP Profiles" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All ERP Profiles</SelectItem>
            {profileNames.slice(1).map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[140px] h-9" data-testid="select-filter-status">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="Success">Success</SelectItem>
            <SelectItem value="Partial">Partial</SelectItem>
            <SelectItem value="Failed">Failed</SelectItem>
          </SelectContent>
        </Select>
        {(filterProfile !== "all" || filterStatus !== "all" || search) && (
          <Button size="sm" variant="ghost" onClick={() => { setFilterProfile("all"); setFilterStatus("all"); setSearch(""); }}>
            <X className="h-3.5 w-3.5 mr-1" />Clear
          </Button>
        )}
      </div>

      {/* Activity table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Time</TableHead>
                <TableHead>ERP Profile</TableHead>
                <TableHead>Direction</TableHead>
                <TableHead>API / Event</TableHead>
                <TableHead>Records</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead className="pr-6 w-16">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground text-sm">No activity found matching your filters.</TableCell>
                </TableRow>
              ) : (
                filtered.map(entry => (
                  <TableRow key={entry.id} data-testid={`row-activity-${entry.id}`}>
                    <TableCell className="pl-6 text-xs text-muted-foreground whitespace-nowrap">{entry.time}</TableCell>
                    <TableCell className="text-xs font-medium max-w-[160px] truncate">{entry.erpProfile}</TableCell>
                    <TableCell><DirectionBadge direction={entry.direction} /></TableCell>
                    <TableCell className="text-xs">{entry.apiEvent}{entry.ref ? <span className="text-muted-foreground ml-1">· {entry.ref}</span> : ""}</TableCell>
                    <TableCell className="text-xs">{entry.records ?? "—"}</TableCell>
                    <TableCell><ActivityStatusBadge status={entry.status} /></TableCell>
                    <TableCell className="text-xs text-muted-foreground">{entry.duration ?? "—"}</TableCell>
                    <TableCell className="pr-6">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs h-7 px-2"
                        onClick={() => setSelectedEntry(entry)}
                        data-testid={`button-view-activity-${entry.id}`}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Error detail drawer */}
      <Sheet open={!!selectedEntry} onOpenChange={open => !open && setSelectedEntry(null)}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          {selectedEntry && (
            <>
              <SheetHeader className="pb-4">
                <SheetTitle>Activity Detail</SheetTitle>
                <SheetDescription>{selectedEntry.erpProfile} · {selectedEntry.time}</SheetDescription>
              </SheetHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "ERP Profile", value: selectedEntry.erpProfile },
                    { label: "Direction", value: selectedEntry.direction },
                    { label: "API / Event", value: selectedEntry.apiEvent },
                    { label: "Records", value: String(selectedEntry.records ?? "—") },
                    { label: "Status", value: selectedEntry.status },
                    { label: "Duration", value: selectedEntry.duration ?? "—" },
                  ].map(f => (
                    <div key={f.label}>
                      <p className="text-xs text-muted-foreground">{f.label}</p>
                      <p className="text-sm font-medium mt-0.5">{f.value}</p>
                    </div>
                  ))}
                </div>

                {selectedEntry.errorSummary && (
                  <>
                    <Separator />
                    <div className="space-y-3">
                      <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800">
                        <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400 mt-0.5 shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-red-800 dark:text-red-300">Error Summary</p>
                          <p className="text-xs text-red-700 dark:text-red-400 mt-0.5">{selectedEntry.errorSummary}</p>
                        </div>
                      </div>
                      {selectedEntry.suggestedFix && (
                        <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                          <Info className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-sm font-medium text-amber-800 dark:text-amber-300">Suggested Fix</p>
                            <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">{selectedEntry.suggestedFix}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )}

                <Separator />
                <div className="flex items-center gap-2 flex-wrap">
                  {selectedEntry.status === "Failed" && (
                    <Button size="sm" onClick={() => handleRetry(selectedEntry.id)} data-testid="button-retry-entry">
                      <RefreshCw className="h-3.5 w-3.5 mr-1.5" />Retry
                    </Button>
                  )}
                  <Button size="sm" variant="outline" onClick={() => handleMarkResolved(selectedEntry.id)} data-testid="button-resolve-entry">
                    <Check className="h-3.5 w-3.5 mr-1.5" />Mark Resolved
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => { navigator.clipboard.writeText(JSON.stringify(selectedEntry, null, 2)); toast({ title: "Copied to clipboard" }); }} data-testid="button-copy-error-details">
                    <Copy className="h-3.5 w-3.5 mr-1.5" />Copy Details
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function ERPIntegration() {
  const { toast } = useToast();
  const [activeSection, setActiveSection] = useState<NavSection>("erp-profiles");

  const sectionTitles: Record<NavSection, { title: string; subtitle: string }> = {
    "erp-profiles": { title: "ERP Profiles", subtitle: "Manage ERP or middleware systems connected to Alevate AP through OpenAPI." },
    "api-access":   { title: "API Access", subtitle: "API endpoints and credentials for your ERP or middleware teams." },
    "data-setup":   { title: "Data Setup", subtitle: "Configure entities, data objects, and field mapping templates." },
    "monitoring":   { title: "Monitoring", subtitle: "API health, import history, posting calls, and error log." },
  };

  const current = sectionTitles[activeSection];

  return (
    <TooltipProvider>
      <div className="flex flex-col h-full">
        <SettingsBreadcrumb items={[{ label: "ERP Integration" }]} />

        {/* Page header */}
        <div className="px-6 py-5 border-b">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-xl font-semibold">ERP Integration</h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Connect Alevate AP to your ERP or middleware using secure OpenAPI endpoints.
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Button variant="outline" size="sm" onClick={() => toast({ title: "Opening API documentation" })} data-testid="button-view-api-docs">
                <BookOpen className="h-3.5 w-3.5 mr-1.5" />View API Docs
              </Button>
              <Button variant="outline" size="sm" onClick={() => toast({ title: "OpenAPI spec downloaded" })} data-testid="button-download-openapi-spec">
                <Download className="h-3.5 w-3.5 mr-1.5" />Download OpenAPI Spec
              </Button>
              <Button size="sm" onClick={() => toast({ title: "Running connection test..." })} data-testid="button-test-connection">
                <Zap className="h-3.5 w-3.5 mr-1.5" />Test Connection
              </Button>
            </div>
          </div>
        </div>

        {/* Body: left nav + content */}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* Left sidebar nav */}
          <aside className="w-52 shrink-0 border-r flex flex-col py-4 gap-1 px-3 overflow-y-auto">
            {NAV_ITEMS.map(item => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors w-full text-left ${
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                      : "text-muted-foreground hover-elevate"
                  }`}
                  onClick={() => setActiveSection(item.id)}
                  data-testid={`nav-${item.id}`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </aside>

          {/* Main content */}
          <main className="flex-1 overflow-y-auto">
            <div className="p-6 max-w-4xl space-y-1">
              <div className="mb-5">
                <h2 className="text-base font-semibold">{current.title}</h2>
                <p className="text-sm text-muted-foreground mt-0.5">{current.subtitle}</p>
              </div>

              {activeSection === "erp-profiles" && <ERPProfilesSection />}
              {activeSection === "api-access"   && <APIAccessSection />}
              {activeSection === "data-setup"   && <DataSetupSection />}
              {activeSection === "monitoring"   && <MonitoringSection />}
            </div>
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
}
