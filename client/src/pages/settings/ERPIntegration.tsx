import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import SettingsBreadcrumb from "@/components/SettingsBreadcrumb";
import {
  Plus, MoreVertical, Eye, EyeOff, Copy, RotateCw, Download,
  Shield, Info, CheckCircle2, XCircle, AlertTriangle, Clock,
  Activity, Search, FileText, BookOpen, Zap, Database,
  ArrowDownToLine, ArrowUpFromLine, ArrowLeftRight, Settings2,
  RefreshCw, X, AlertCircle, ServerCrash, Check, Globe,
  Loader2, Pencil, Trash2, Save, FlaskConical, ScrollText,
  Play, CircleDot, ExternalLink, ChevronRight
} from "lucide-react";
import {
  mockERPProfiles, mockEntities, mockActivity, DATA_OBJECTS, MAPPING_TEMPLATES,
  ERP_CATEGORIES, ERP_CATEGORY_COLORS, ERP_CATEGORY_BADGE, INTEGRATION_METHODS,
  type ERPProfile, type ERPProfileStatus, type ERPDirection, type ERPEnvironment,
  type ActivityEntry, type EntityInScope,
} from "@/data/erpIntegrationMockData";
import { useToast } from "@/hooks/use-toast";

type NavSection = "erp-profiles" | "api-access" | "data-setup" | "monitoring";

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof Activity }[] = [
  { id: "erp-profiles", label: "ERP Profiles", icon: Globe },
  { id: "api-access",   label: "API Access",   icon: Zap },
  { id: "data-setup",   label: "Data Setup",   icon: Database },
  { id: "monitoring",   label: "Monitoring",   icon: Activity },
];

// ─── Shared helpers ────────────────────────────────────────────────────────────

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
    "Active":         { icon: CheckCircle2,  cls: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",   label: "Active" },
    "Setup Required": { icon: AlertCircle,   cls: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",   label: "Setup Required" },
    "Warning":        { icon: AlertTriangle, cls: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400", label: "Warning" },
    "Error":          { icon: XCircle,       cls: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",           label: "Error" },
    "Disabled":       { icon: X,             cls: "bg-muted text-muted-foreground",                                          label: "Disabled" },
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
    Success: { icon: CheckCircle2,  cls: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
    Partial:  { icon: AlertTriangle, cls: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" },
    Failed:   { icon: XCircle,       cls: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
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
    "Inbound":         { icon: ArrowDownToLine, cls: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
    "Outbound":        { icon: ArrowUpFromLine, cls: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400" },
    "Status Callback": { icon: ArrowLeftRight,  cls: "bg-slate-100 text-slate-700 dark:bg-slate-800/50 dark:text-slate-300" },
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

// ─── Test Connection Dialog ────────────────────────────────────────────────────

type TestState = "idle" | "running" | "success" | "failed";

interface TestStep {
  label: string;
  status: "pending" | "running" | "done" | "failed";
  detail?: string;
}

function TestConnectionDialog({
  open, onClose, profileName, shouldFail = false,
}: { open: boolean; onClose: () => void; profileName: string; shouldFail?: boolean }) {
  const [testState, setTestState] = useState<TestState>("idle");
  const [steps, setSteps] = useState<TestStep[]>([
    { label: "Resolving endpoint", status: "pending" },
    { label: "Verifying API authentication", status: "pending" },
    { label: "Checking ERP health endpoint", status: "pending" },
  ]);
  const [latency, setLatency] = useState<string>("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!open) {
      setTestState("idle");
      setSteps(s => s.map(step => ({ ...step, status: "pending", detail: undefined })));
      setLatency("");
      return;
    }
    // Auto-start
    setTestState("running");
    setSteps(s => s.map((step, i) => i === 0 ? { ...step, status: "running" } : step));

    timerRef.current = setTimeout(() => {
      setSteps(s => s.map((step, i) => i === 0 ? { ...step, status: "done", detail: "api.alevateap.com resolved" } : i === 1 ? { ...step, status: "running" } : step));
      timerRef.current = setTimeout(() => {
        setSteps(s => s.map((step, i) => i === 1 ? { ...step, status: "done", detail: "API key accepted" } : i === 2 ? { ...step, status: "running" } : step));
        timerRef.current = setTimeout(() => {
          if (shouldFail) {
            setSteps(s => s.map((step, i) => i === 2 ? { ...step, status: "failed", detail: "HTTP 503 — endpoint not reachable" } : step));
            setTestState("failed");
          } else {
            const ms = Math.floor(Math.random() * 120 + 180);
            setLatency(`${ms}ms`);
            setSteps(s => s.map((step, i) => i === 2 ? { ...step, status: "done", detail: "HTTP 200 OK" } : step));
            setTestState("success");
          }
        }, 900);
      }, 800);
    }, 700);

    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={open => !open && onClose()}>
      <DialogContent className="max-w-md" data-testid="dialog-test-connection">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            Test Connection
          </DialogTitle>
          <DialogDescription>Running connection test for <span className="font-medium">{profileName}</span></DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          {steps.map((step, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="h-6 w-6 flex items-center justify-center shrink-0">
                {step.status === "pending"  && <CircleDot className="h-4 w-4 text-muted-foreground/40" />}
                {step.status === "running"  && <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />}
                {step.status === "done"     && <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />}
                {step.status === "failed"   && <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${step.status === "pending" ? "text-muted-foreground" : "text-foreground"}`}>{step.label}</p>
                {step.detail && <p className="text-xs text-muted-foreground mt-0.5">{step.detail}</p>}
              </div>
            </div>
          ))}
        </div>

        {testState === "success" && (
          <div className="flex items-center gap-3 p-3 rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800">
            <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-green-800 dark:text-green-300">Connection Successful</p>
              <p className="text-xs text-green-700 dark:text-green-400 mt-0.5">Round-trip latency: {latency}</p>
            </div>
          </div>
        )}

        {testState === "failed" && (
          <div className="flex items-center gap-3 p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800">
            <XCircle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-red-800 dark:text-red-300">Connection Failed</p>
              <p className="text-xs text-red-700 dark:text-red-400 mt-0.5">Check your middleware endpoint is running and accessible.</p>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Close</Button>
          {testState === "failed" && (
            <Button onClick={onClose} variant="outline">View Logs</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── ERP Profiles Section ──────────────────────────────────────────────────────

type EmptyProfileForm = {
  name: string; erpCategory: string; integrationMethod: string;
  environment: ERPEnvironment; direction: ERPDirection;
  middlewareName: string; companyCodes: string;
};

const EMPTY_FORM: EmptyProfileForm = {
  name: "", erpCategory: "", integrationMethod: "",
  environment: "Production", direction: "Both",
  middlewareName: "", companyCodes: "",
};

function profileToForm(p: ERPProfile): EmptyProfileForm {
  return {
    name: p.name,
    erpCategory: p.erpCategory,
    integrationMethod: p.integrationMethod,
    environment: p.environment,
    direction: p.direction,
    middlewareName: p.middlewareName ?? "",
    companyCodes: p.companyCodes?.join(", ") ?? "",
  };
}

function ProfileFormFields({ form, onChange }: {
  form: EmptyProfileForm;
  onChange: (patch: Partial<EmptyProfileForm>) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label>ERP Profile Name <span className="text-destructive">*</span></Label>
        <Input
          placeholder="e.g. SAP S/4HANA Production, Oracle EMEA"
          value={form.name}
          onChange={e => onChange({ name: e.target.value })}
          data-testid="input-profile-name"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>ERP Category <span className="text-destructive">*</span></Label>
          <Select value={form.erpCategory} onValueChange={v => onChange({ erpCategory: v })}>
            <SelectTrigger data-testid="select-erp-category"><SelectValue placeholder="Select..." /></SelectTrigger>
            <SelectContent>
              {ERP_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Integration Method <span className="text-destructive">*</span></Label>
          <Select value={form.integrationMethod} onValueChange={v => onChange({ integrationMethod: v })}>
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
          <Select value={form.environment} onValueChange={v => onChange({ environment: v as ERPEnvironment })}>
            <SelectTrigger data-testid="select-environment"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Production">Production</SelectItem>
              <SelectItem value="Staging">Staging</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Data Direction</Label>
          <Select value={form.direction} onValueChange={v => onChange({ direction: v as ERPDirection })}>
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
          onChange={e => onChange({ companyCodes: e.target.value })}
          data-testid="input-company-codes"
        />
        <p className="text-xs text-muted-foreground">Comma-separated. You can add more in Data Setup.</p>
      </div>
      <div className="space-y-1.5">
        <Label>Middleware Name / Notes <span className="text-xs text-muted-foreground">(optional)</span></Label>
        <Input
          placeholder="e.g. SAP CPI, MuleSoft, Boomi, Azure Logic Apps"
          value={form.middlewareName}
          onChange={e => onChange({ middlewareName: e.target.value })}
          data-testid="input-middleware-name"
        />
      </div>
    </div>
  );
}

function ERPProfilesSection({ onViewLogs }: { onViewLogs: (profileName: string) => void }) {
  const { toast } = useToast();
  const [profiles, setProfiles] = useState<ERPProfile[]>(mockERPProfiles);

  // Add modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState<EmptyProfileForm>(EMPTY_FORM);

  // Configure drawer
  const [configuringProfile, setConfiguringProfile] = useState<ERPProfile | null>(null);
  const [configForm, setConfigForm] = useState<EmptyProfileForm>(EMPTY_FORM);

  // Test connection dialog
  const [testingProfile, setTestingProfile] = useState<ERPProfile | null>(null);

  // Disable confirmation
  const [disablingProfile, setDisablingProfile] = useState<ERPProfile | null>(null);

  const active    = profiles.filter(p => p.status === "Active").length;
  const openErrors = profiles.filter(p => p.status === "Error" || p.status === "Warning").length;

  function handleAdd() {
    if (!addForm.name || !addForm.erpCategory || !addForm.integrationMethod) return;
    const np: ERPProfile = {
      id: `erp-${Date.now()}`,
      name: addForm.name,
      erpCategory: addForm.erpCategory,
      integrationMethod: addForm.integrationMethod,
      direction: addForm.direction,
      environment: addForm.environment,
      status: "Setup Required",
      lastActivity: "Not yet tested",
      middlewareName: addForm.middlewareName || undefined,
      companyCodes: addForm.companyCodes ? addForm.companyCodes.split(",").map(s => s.trim()) : [],
    };
    setProfiles(p => [...p, np]);
    toast({ title: "ERP Profile created", description: `${np.name} added. Complete setup to activate.` });
    setShowAddModal(false);
    setAddForm(EMPTY_FORM);
  }

  function openConfigure(profile: ERPProfile) {
    setConfiguringProfile(profile);
    setConfigForm(profileToForm(profile));
  }

  function handleSaveConfigure() {
    if (!configuringProfile) return;
    setProfiles(prev => prev.map(p => p.id === configuringProfile.id ? {
      ...p,
      name: configForm.name,
      erpCategory: configForm.erpCategory,
      integrationMethod: configForm.integrationMethod,
      direction: configForm.direction,
      environment: configForm.environment,
      middlewareName: configForm.middlewareName || undefined,
      companyCodes: configForm.companyCodes ? configForm.companyCodes.split(",").map(s => s.trim()) : [],
    } : p));
    toast({ title: "Profile updated", description: `${configForm.name} has been saved.` });
    setConfiguringProfile(null);
  }

  function handleDisableConfirm() {
    if (!disablingProfile) return;
    setProfiles(prev => prev.map(p =>
      p.id === disablingProfile.id ? { ...p, status: "Disabled" } : p
    ));
    toast({ title: "Profile disabled", description: `${disablingProfile.name} has been disabled. No API calls will be made.` });
    setDisablingProfile(null);
  }

  function handleEnableProfile(id: string) {
    setProfiles(prev => prev.map(p => p.id === id ? { ...p, status: "Active" } : p));
    toast({ title: "Profile enabled" });
  }

  return (
    <div className="space-y-6">
      {/* Summary row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Active ERP Profiles",      value: String(active),      icon: CheckCircle2,   color: "text-green-600 dark:text-green-400" },
          { label: "Last Successful Import",    value: "Today 09:12",       icon: ArrowDownToLine, color: "text-blue-600 dark:text-blue-400" },
          { label: "Last Successful Posting",   value: "Today 08:00",       icon: ArrowUpFromLine, color: "text-purple-600 dark:text-purple-400" },
          { label: "Open Errors / Warnings",    value: String(openErrors),  icon: AlertTriangle,  color: openErrors > 0 ? "text-orange-600 dark:text-orange-400" : "text-muted-foreground" },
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

      {/* Profile cards */}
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
                      {profile.environment !== "Production" && (
                        <Badge variant="outline" className="text-xs no-default-hover-elevate no-default-active-elevate">{profile.environment}</Badge>
                      )}
                      <ProfileStatusBadge status={profile.status} />
                    </div>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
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
                    <Button
                      size="sm" variant="outline"
                      onClick={() => setTestingProfile(profile)}
                      data-testid={`button-test-${profile.id}`}
                    >
                      <FlaskConical className="h-3.5 w-3.5 mr-1.5" />Test
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="icon" variant="ghost" data-testid={`button-menu-${profile.id}`}>
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openConfigure(profile)} data-testid={`menu-configure-${profile.id}`}>
                          <Settings2 className="h-4 w-4 mr-2" />Configure
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setTestingProfile(profile)} data-testid={`menu-test-${profile.id}`}>
                          <FlaskConical className="h-4 w-4 mr-2" />Test Connection
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onViewLogs(profile.name)} data-testid={`menu-logs-${profile.id}`}>
                          <ScrollText className="h-4 w-4 mr-2" />View Logs
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {profile.status === "Disabled" ? (
                          <DropdownMenuItem onClick={() => handleEnableProfile(profile.id)} data-testid={`menu-enable-${profile.id}`}>
                            <CheckCircle2 className="h-4 w-4 mr-2" />Enable
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={() => setDisablingProfile(profile)}
                            data-testid={`menu-disable-${profile.id}`}
                          >
                            <X className="h-4 w-4 mr-2" />Disable
                          </DropdownMenuItem>
                        )}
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

      {/* ── Add Profile Modal ── */}
      <Dialog open={showAddModal} onOpenChange={open => { setShowAddModal(open); if (!open) setAddForm(EMPTY_FORM); }}>
        <DialogContent className="max-w-lg" data-testid="dialog-add-profile">
          <DialogHeader>
            <DialogTitle>Add ERP Profile</DialogTitle>
            <DialogDescription>
              Define a logical connection to your ERP or middleware. Technical endpoint configuration is done in your ERP or middleware layer.
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <ProfileFormFields form={addForm} onChange={patch => setAddForm(f => ({ ...f, ...patch }))} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowAddModal(false); setAddForm(EMPTY_FORM); }}>Cancel</Button>
            <Button
              onClick={handleAdd}
              disabled={!addForm.name || !addForm.erpCategory || !addForm.integrationMethod}
              data-testid="button-save-profile"
            >
              Save Profile
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Configure Drawer ── */}
      <Sheet open={!!configuringProfile} onOpenChange={open => !open && setConfiguringProfile(null)}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto" data-testid="sheet-configure">
          <SheetHeader className="pb-4">
            <SheetTitle className="flex items-center gap-2">
              <Settings2 className="h-4 w-4" />Configure Profile
            </SheetTitle>
            <SheetDescription>Update the settings for <span className="font-medium">{configuringProfile?.name}</span>.</SheetDescription>
          </SheetHeader>
          <div className="space-y-4">
            <ProfileFormFields form={configForm} onChange={patch => setConfigForm(f => ({ ...f, ...patch }))} />
            <Separator />
            <div className="flex items-center gap-2">
              <Button
                onClick={handleSaveConfigure}
                disabled={!configForm.name || !configForm.erpCategory || !configForm.integrationMethod}
                data-testid="button-save-configure"
              >
                <Save className="h-3.5 w-3.5 mr-1.5" />Save Changes
              </Button>
              <Button variant="outline" onClick={() => setConfiguringProfile(null)}>Cancel</Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* ── Test Connection Dialog ── */}
      <TestConnectionDialog
        open={!!testingProfile}
        onClose={() => setTestingProfile(null)}
        profileName={testingProfile?.name ?? ""}
        shouldFail={testingProfile?.status === "Error"}
      />

      {/* ── Disable Confirmation ── */}
      <Dialog open={!!disablingProfile} onOpenChange={open => !open && setDisablingProfile(null)}>
        <DialogContent data-testid="dialog-disable-profile">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-4 w-4" />Disable ERP Profile?
            </DialogTitle>
            <DialogDescription>
              This will stop all API calls to and from <span className="font-semibold">{disablingProfile?.name}</span>. Master data imports and invoice postings for this profile will pause until re-enabled.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDisablingProfile(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDisableConfirm} data-testid="button-confirm-disable">
              Disable Profile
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

const SAMPLE_PAYLOADS: Record<string, { tab: string; payload: string }[]> = {
  "master-data": [
    { tab: "Supplier", payload: `{
  "type": "supplier",
  "data": {
    "vendorId": "V-10001",
    "name": "Acme Supplies Ltd",
    "taxId": "DE123456789",
    "country": "DE",
    "currency": "EUR",
    "paymentTermsCode": "NET30",
    "status": "active",
    "bankAccounts": [
      { "iban": "DE89370400440532013000", "bic": "COBADEFFXXX" }
    ]
  }
}` },
    { tab: "Purchase Order", payload: `{
  "type": "purchase_order",
  "data": {
    "poNumber": "PO-2026-00123",
    "vendorId": "V-10001",
    "companyCode": "US01",
    "currency": "USD",
    "totalAmount": 12500.00,
    "lines": [
      {
        "lineNumber": 1,
        "description": "Consulting Services",
        "quantity": 10,
        "unitPrice": 1250.00,
        "glAccount": "6100000"
      }
    ]
  }
}` },
    { tab: "GL Account", payload: `{
  "type": "gl_account",
  "data": {
    "accountNumber": "6100000",
    "description": "Professional Services",
    "accountType": "expense",
    "companyCode": "US01",
    "currency": "USD",
    "status": "active"
  }
}` },
  ],
  "status-callback": [
    { tab: "Posting Success", payload: `{
  "event": "posting.success",
  "invoiceId": "INV-0892",
  "erpDocumentNumber": "5100012345",
  "erpCompanyCode": "US01",
  "erpFiscalYear": "2026",
  "postedAt": "2026-06-18T09:15:00Z",
  "postedBy": "ERP_SERVICE_USER"
}` },
    { tab: "Posting Failed", payload: `{
  "event": "posting.failed",
  "invoiceId": "INV-0891",
  "errorCode": "ACCOUNT_BLOCKED",
  "errorMessage": "GL account 6100000 is blocked for posting",
  "failedAt": "2026-06-17T16:45:00Z",
  "retryable": true
}` },
    { tab: "Payment Completed", payload: `{
  "event": "payment.completed",
  "invoiceId": "INV-0890",
  "paymentDocumentNumber": "1500034567",
  "paymentDate": "2026-06-15",
  "paymentAmount": 12500.00,
  "paymentCurrency": "USD",
  "paymentMethod": "ACH"
}` },
  ],
};

function SamplePayloadsSheet({ open, onClose, type }: {
  open: boolean; onClose: () => void; type: "master-data" | "status-callback";
}) {
  const tabs = SAMPLE_PAYLOADS[type] || [];
  const { toast } = useToast();
  const title = type === "master-data" ? "Master Data Import — Sample Payloads" : "Status Callback — Sample Payloads";
  return (
    <Sheet open={open} onOpenChange={open => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto" data-testid="sheet-sample-payloads">
        <SheetHeader className="pb-4">
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>Use these as a reference when configuring your ERP or middleware mapping.</SheetDescription>
        </SheetHeader>
        <Tabs defaultValue={tabs[0]?.tab}>
          <TabsList className="mb-3">
            {tabs.map(t => <TabsTrigger key={t.tab} value={t.tab}>{t.tab}</TabsTrigger>)}
          </TabsList>
          {tabs.map(t => (
            <TabsContent key={t.tab} value={t.tab}>
              <div className="relative">
                <pre className="text-xs font-mono bg-muted rounded-lg p-4 overflow-auto max-h-[400px]">{t.payload}</pre>
                <Button
                  size="sm" variant="ghost"
                  className="absolute top-2 right-2"
                  onClick={() => { navigator.clipboard.writeText(t.payload); toast({ title: "Payload copied" }); }}
                >
                  <Copy className="h-3.5 w-3.5 mr-1" />Copy
                </Button>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}

function APIDocsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onOpenChange={open => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto" data-testid="sheet-api-docs">
        <SheetHeader className="pb-4">
          <SheetTitle className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />API Documentation
          </SheetTitle>
          <SheetDescription>OpenAPI endpoints available for ERP and middleware integration.</SheetDescription>
        </SheetHeader>
        <div className="space-y-5">
          {[
            {
              group: "Master Data Import",
              color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
              endpoints: [
                { method: "POST", path: "/v1/master-data/suppliers",   desc: "Create or update supplier master records" },
                { method: "POST", path: "/v1/master-data/purchase-orders", desc: "Create or update PO header and lines" },
                { method: "POST", path: "/v1/master-data/gl-accounts", desc: "Import GL account chart of accounts" },
                { method: "POST", path: "/v1/master-data/cost-centers", desc: "Import cost center hierarchy" },
                { method: "POST", path: "/v1/master-data/tax-codes",   desc: "Import tax code configuration" },
                { method: "POST", path: "/v1/master-data/batch",       desc: "Batch import multiple object types" },
              ],
            },
            {
              group: "Invoice Posting",
              color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
              endpoints: [
                { method: "GET",  path: "/v1/invoices/posting/queue",  desc: "Poll for approved invoices ready to post" },
                { method: "GET",  path: "/v1/invoices/posting/{id}",   desc: "Get a single approved invoice payload" },
                { method: "POST", path: "/v1/invoices/posting/ack",    desc: "Acknowledge receipt of an approved invoice" },
              ],
            },
            {
              group: "Status Callback",
              color: "bg-slate-100 text-slate-700 dark:bg-slate-800/50 dark:text-slate-300",
              endpoints: [
                { method: "POST", path: "/v1/invoices/status/posted",  desc: "Confirm successful ERP posting with document number" },
                { method: "POST", path: "/v1/invoices/status/failed",  desc: "Report posting failure with error details" },
                { method: "POST", path: "/v1/invoices/status/payment", desc: "Update payment status (scheduled / completed / blocked)" },
              ],
            },
          ].map(section => (
            <div key={section.group}>
              <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-semibold mb-3 ${section.color}`}>
                {section.group}
              </div>
              <div className="space-y-1.5">
                {section.endpoints.map(ep => (
                  <div key={ep.path} className="flex items-start gap-3 p-2.5 rounded-lg border">
                    <Badge variant="outline" className={`text-[10px] font-mono shrink-0 no-default-hover-elevate no-default-active-elevate ${ep.method === "POST" ? "border-green-400 text-green-700 dark:text-green-400" : "border-blue-400 text-blue-700 dark:text-blue-400"}`}>
                      {ep.method}
                    </Badge>
                    <div className="flex-1 min-w-0">
                      <code className="text-xs font-mono text-foreground">{ep.path}</code>
                      <p className="text-xs text-muted-foreground mt-0.5">{ep.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
            <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
            <p className="text-xs text-blue-700 dark:text-blue-300">
              Full OpenAPI 3.0 spec including request/response schemas, error codes, and authentication details is available via <strong>Download OpenAPI Spec</strong>.
            </p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function TestAPIDialog({ open, onClose, title, endpoint }: {
  open: boolean; onClose: () => void; title: string; endpoint: string;
}) {
  const [state, setState] = useState<"idle" | "running" | "success" | "failed">("idle");
  const [response, setResponse] = useState<string>("");

  useEffect(() => {
    if (!open) { setState("idle"); setResponse(""); }
  }, [open]);

  function runTest() {
    setState("running");
    setTimeout(() => {
      setState("success");
      setResponse(`HTTP/1.1 200 OK
Content-Type: application/json
X-Request-Id: req_8fK2mNpQ4rTv
X-Latency-Ms: 247

{
  "status": "ok",
  "message": "Endpoint reachable and authenticated",
  "timestamp": "${new Date().toISOString()}",
  "apiVersion": "v1"
}`);
    }, 1400);
  }

  return (
    <Dialog open={open} onOpenChange={open => !open && onClose()}>
      <DialogContent className="max-w-lg" data-testid="dialog-test-api">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Play className="h-4 w-4 text-green-600 dark:text-green-400" />{title}
          </DialogTitle>
          <DialogDescription>Send a test request to <code className="text-xs bg-muted px-1 py-0.5 rounded">{MOCK_BASE_URL}{endpoint}</code></DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-1">
          {state === "idle" && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50">
              <Info className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
              <p className="text-xs text-muted-foreground">This will send a live GET request to the endpoint using your current API key to verify connectivity and authentication.</p>
            </div>
          )}
          {state === "running" && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
              <Loader2 className="h-4 w-4 text-blue-600 animate-spin shrink-0" />
              <p className="text-sm text-blue-700 dark:text-blue-300">Sending request…</p>
            </div>
          )}
          {state === "success" && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800">
                <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400 shrink-0" />
                <p className="text-sm font-medium text-green-800 dark:text-green-300">Request successful</p>
              </div>
              <pre className="text-xs font-mono bg-muted rounded-lg p-3 overflow-auto max-h-[180px]">{response}</pre>
            </div>
          )}
          {state === "failed" && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800">
              <XCircle className="h-4 w-4 text-red-600 dark:text-red-400 shrink-0" />
              <p className="text-sm text-red-700 dark:text-red-300">Request failed — check endpoint and API key.</p>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Close</Button>
          {state === "idle" && (
            <Button onClick={runTest} data-testid="button-run-test-api">
              <Play className="h-3.5 w-3.5 mr-1.5" />Send Request
            </Button>
          )}
          {state === "success" && (
            <Button variant="outline" onClick={() => { setState("idle"); setResponse(""); }}>
              <RefreshCw className="h-3.5 w-3.5 mr-1.5" />Run Again
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function SendTestPayloadDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { toast } = useToast();
  const [state, setState] = useState<"idle" | "running" | "success" | "failed">("idle");

  const samplePayload = `{
  "event": "invoice.approved",
  "invoiceId": "INV-TEST-001",
  "vendorId": "V-10001",
  "companyCode": "US01",
  "currency": "USD",
  "totalAmount": 1000.00,
  "approvedAt": "${new Date().toISOString()}",
  "approvedBy": "system_test"
}`;

  useEffect(() => {
    if (!open) { setState("idle"); }
  }, [open]);

  function runSend() {
    setState("running");
    setTimeout(() => {
      setState("success");
      toast({ title: "Test payload delivered", description: "Your webhook endpoint responded with HTTP 200." });
    }, 1200);
  }

  return (
    <Dialog open={open} onOpenChange={open => !open && onClose()}>
      <DialogContent className="max-w-lg" data-testid="dialog-send-test-payload">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-purple-600 dark:text-purple-400" />Send Test Payload
          </DialogTitle>
          <DialogDescription>Send a sample approved-invoice payload to your configured webhook URL.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-1">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Payload Preview</p>
            <pre className="text-xs font-mono bg-muted rounded-lg p-3 overflow-auto max-h-[200px]">{samplePayload}</pre>
          </div>
          {state === "running" && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800">
              <Loader2 className="h-4 w-4 text-purple-600 animate-spin shrink-0" />
              <p className="text-sm text-purple-700 dark:text-purple-300">Sending payload to webhook…</p>
            </div>
          )}
          {state === "success" && (
            <div className="flex items-start gap-3 p-3 rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800">
              <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-green-800 dark:text-green-300">Delivered successfully</p>
                <p className="text-xs text-green-700 dark:text-green-400 mt-0.5">Webhook responded HTTP 200 OK in 183ms</p>
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Close</Button>
          {state === "idle" && (
            <Button onClick={runSend} data-testid="button-send-payload">
              <Zap className="h-3.5 w-3.5 mr-1.5" />Send Payload
            </Button>
          )}
          {state === "success" && (
            <Button variant="outline" onClick={() => setState("idle")}>
              <RefreshCw className="h-3.5 w-3.5 mr-1.5" />Send Again
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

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
  const [rotatingKey, setRotatingKey]   = useState<"api-key" | "signing-secret" | null>(null);
  const [apiKey, setApiKey]             = useState(MOCK_API_KEY);
  const [signingSecret, setSigningSecret] = useState(MOCK_SIGNING);
  const [showApiDocs, setShowApiDocs]   = useState(false);
  const [samplePayloadType, setSamplePayloadType] = useState<"master-data" | "status-callback" | null>(null);
  const [testApiTarget, setTestApiTarget] = useState<{ title: string; endpoint: string } | null>(null);
  const [showSendPayload, setShowSendPayload] = useState(false);
  const [showTestAll, setShowTestAll]   = useState(false);
  const [webhookUrl, setWebhookUrl]     = useState("https://middleware.acmecorp.com/alevate/approved");
  const [webhookSaved, setWebhookSaved] = useState(false);

  function startRotate(key: "api-key" | "signing-secret") {
    setRotatingKey(key);
    setShowRotateDialog(true);
  }

  function confirmRotate() {
    const rand = () => Math.random().toString(36).slice(2, 14) + Math.random().toString(36).slice(2, 14);
    if (rotatingKey === "api-key") setApiKey("ak_live_" + rand());
    else setSigningSecret("whsec_" + rand());
    toast({ title: `${rotatingKey === "api-key" ? "API key" : "Signing secret"} rotated`, description: "Update your ERP or middleware configuration with the new key." });
    setShowRotateDialog(false);
  }

  function saveWebhookUrl() {
    setWebhookSaved(true);
    toast({ title: "Webhook URL saved", description: "The new callback URL has been applied." });
    setTimeout(() => setWebhookSaved(false), 2000);
  }

  function downloadSpec(name: string) {
    toast({ title: `${name} downloaded`, description: "File saved to your downloads folder." });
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

      {/* Auth method card */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="text-sm font-medium">Authentication Method</p>
              <p className="text-xs text-muted-foreground mt-0.5">How external systems authenticate to Alevate AP APIs.</p>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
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

      {/* Master Data Import API */}
      <APICard
        icon={ArrowDownToLine}
        title="Master Data Import API"
        description="Use this API to send suppliers, company codes, GL accounts, cost centers, tax codes, payment terms, purchase orders, and other reference data into Alevate AP."
        endpoint="/v1/master-data/*"
        color="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
      >
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">API Key</p>
          <MaskedSecret value={apiKey} label="api-key" />
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <Button size="sm" variant="outline" onClick={() => startRotate("api-key")} data-testid="button-rotate-api-key">
              <RotateCw className="h-3.5 w-3.5 mr-1.5" />Rotate Key
            </Button>
            <Button size="sm" variant="outline" onClick={() => downloadSpec("OpenAPI Spec")} data-testid="button-download-spec-master">
              <Download className="h-3.5 w-3.5 mr-1.5" />Download Spec
            </Button>
            <Button size="sm" variant="outline" onClick={() => setSamplePayloadType("master-data")} data-testid="button-sample-payloads-master">
              <FileText className="h-3.5 w-3.5 mr-1.5" />Sample Payloads
            </Button>
            <Button size="sm" variant="outline" onClick={() => setTestApiTarget({ title: "Test Master Data Import API", endpoint: "/v1/master-data/health" })} data-testid="button-test-api-master">
              <Play className="h-3.5 w-3.5 mr-1.5" />Test API
            </Button>
          </div>
        </div>
      </APICard>

      {/* Invoice Posting API */}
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
                value={webhookUrl}
                onChange={e => { setWebhookUrl(e.target.value); setWebhookSaved(false); }}
                className="text-xs font-mono h-8"
                data-testid="input-webhook-url"
              />
              <Button
                size="icon" variant="ghost"
                onClick={saveWebhookUrl}
                data-testid="button-save-webhook-url"
              >
                {webhookSaved
                  ? <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                  : <Save className="h-3.5 w-3.5" />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Your ERP or middleware endpoint that will receive approved invoice payloads.</p>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Signing Secret</p>
            <MaskedSecret value={signingSecret} label="signing-secret" />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button size="sm" variant="outline" onClick={() => startRotate("signing-secret")} data-testid="button-rotate-signing-secret">
              <RotateCw className="h-3.5 w-3.5 mr-1.5" />Rotate Secret
            </Button>
            <Button size="sm" variant="outline" onClick={() => downloadSpec("Payload Spec")} data-testid="button-download-payload-spec">
              <Download className="h-3.5 w-3.5 mr-1.5" />Payload Spec
            </Button>
            <Button size="sm" variant="outline" onClick={() => setShowSendPayload(true)} data-testid="button-send-test-payload">
              <Zap className="h-3.5 w-3.5 mr-1.5" />Send Test Payload
            </Button>
          </div>
        </div>
      </APICard>

      {/* Status Callback API */}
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
          <div className="flex items-center gap-2 flex-wrap">
            <Button size="sm" variant="outline" onClick={() => setSamplePayloadType("status-callback")} data-testid="button-sample-payloads-status">
              <FileText className="h-3.5 w-3.5 mr-1.5" />Sample Payloads
            </Button>
            <Button size="sm" variant="outline" onClick={() => setTestApiTarget({ title: "Test Status Callback API", endpoint: "/v1/invoices/status/health" })} data-testid="button-test-status-api">
              <Play className="h-3.5 w-3.5 mr-1.5" />Test API
            </Button>
            <Button size="sm" variant="outline" onClick={() => { navigator.clipboard.writeText(MOCK_BASE_URL + "/v1/invoices/status/*"); toast({ title: "Endpoint copied" }); }} data-testid="button-copy-status-endpoint">
              <Copy className="h-3.5 w-3.5 mr-1.5" />Copy Endpoint
            </Button>
          </div>
        </div>
      </APICard>

      {/* ── Rotate confirmation dialog ── */}
      <Dialog open={showRotateDialog} onOpenChange={setShowRotateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-4 w-4" />Rotate {rotatingKey === "api-key" ? "API Key" : "Signing Secret"}?
            </DialogTitle>
            <DialogDescription>
              A new {rotatingKey === "api-key" ? "API key" : "signing secret"} will be generated immediately. The previous key will stop working once rotated. Update your ERP or middleware configuration before rotating.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRotateDialog(false)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmRotate} data-testid="button-confirm-rotate">Rotate Now</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Supporting sheets/dialogs ── */}
      <APIDocsSheet open={showApiDocs} onClose={() => setShowApiDocs(false)} />
      <SamplePayloadsSheet
        open={!!samplePayloadType}
        onClose={() => setSamplePayloadType(null)}
        type={samplePayloadType ?? "master-data"}
      />
      <TestAPIDialog
        open={!!testApiTarget}
        onClose={() => setTestApiTarget(null)}
        title={testApiTarget?.title ?? ""}
        endpoint={testApiTarget?.endpoint ?? ""}
      />
      <SendTestPayloadDialog open={showSendPayload} onClose={() => setShowSendPayload(false)} />
    </div>
  );
}

// ─── Data Setup Section ────────────────────────────────────────────────────────

const CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD", "JPY", "CHF", "SGD", "AED", "INR"];

function DataSetupSection() {
  const { toast } = useToast();
  const [entities, setEntities] = useState<EntityInScope[]>(mockEntities);
  const [showAddEntity, setShowAddEntity] = useState(false);
  const [editingEntity, setEditingEntity] = useState<EntityInScope | null>(null);
  const [addEntityForm, setAddEntityForm] = useState({ code: "", name: "", erpProfile: "", currency: "USD" });
  const [editEntityForm, setEditEntityForm] = useState({ code: "", name: "", erpProfile: "", currency: "USD" });

  const profileNames = mockERPProfiles.map(p => p.name);

  function handleAddEntity() {
    if (!addEntityForm.code || !addEntityForm.name) return;
    const ne: EntityInScope = {
      code: addEntityForm.code.toUpperCase(),
      name: addEntityForm.name,
      erpProfile: addEntityForm.erpProfile || profileNames[0] || "",
      currency: addEntityForm.currency,
      active: true,
    };
    setEntities(prev => [...prev, ne]);
    toast({ title: "Entity added", description: `${ne.code} — ${ne.name} has been added.` });
    setShowAddEntity(false);
    setAddEntityForm({ code: "", name: "", erpProfile: "", currency: "USD" });
  }

  function openEditEntity(e: EntityInScope) {
    setEditingEntity(e);
    setEditEntityForm({ code: e.code, name: e.name, erpProfile: e.erpProfile, currency: e.currency });
  }

  function handleSaveEditEntity() {
    if (!editingEntity) return;
    setEntities(prev => prev.map(e => e.code === editingEntity.code
      ? { ...e, name: editEntityForm.name, erpProfile: editEntityForm.erpProfile, currency: editEntityForm.currency }
      : e
    ));
    toast({ title: "Entity updated", description: `${editEntityForm.code} has been saved.` });
    setEditingEntity(null);
  }

  function toggleEntity(code: string) {
    setEntities(prev => prev.map(e => e.code === code ? { ...e, active: !e.active } : e));
  }

  const dataObjectStatusCfg: Record<string, string> = {
    Active:  "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    Partial: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
    Inactive:"bg-muted text-muted-foreground",
  };

  return (
    <div className="space-y-5">
      {/* Entities in Scope */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <CardTitle className="text-base">Entities in Scope</CardTitle>
            <Button size="sm" onClick={() => setShowAddEntity(true)} data-testid="button-add-entity">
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
                    <Switch checked={e.active} onCheckedChange={() => toggleEntity(e.code)} data-testid={`switch-entity-${e.code}`} />
                  </TableCell>
                  <TableCell className="pr-6">
                    <Button size="icon" variant="ghost" onClick={() => openEditEntity(e)} data-testid={`button-edit-entity-${e.code}`}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Data Objects */}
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
                    <Badge variant="secondary" className={`text-xs no-default-hover-elevate no-default-active-elevate ${dataObjectStatusCfg[obj.status] ?? dataObjectStatusCfg["Inactive"]}`}>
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

      {/* Field Mapping Templates */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Field Mapping Templates</CardTitle>
          <p className="text-sm text-muted-foreground">
            Download payload schemas and mapping guides. Field transformation is configured in your ERP or middleware — Alevate AP provides the target schema, validation rules, and payload examples.
          </p>
        </CardHeader>
        <CardContent className="space-y-2">
          {MAPPING_TEMPLATES.map(tpl => (
            <div key={tpl.id} className="flex items-center justify-between gap-3 p-3 rounded-lg border" data-testid={`row-template-${tpl.id}`}>
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded flex items-center justify-center bg-muted shrink-0">
                  {tpl.type === "Guide" ? <BookOpen className="h-4 w-4 text-muted-foreground" /> : <FileText className="h-4 w-4 text-muted-foreground" />}
                </div>
                <div>
                  <p className="text-sm font-medium">{tpl.name}</p>
                  <p className="text-xs text-muted-foreground">{tpl.description}</p>
                </div>
              </div>
              <Button
                size="sm" variant="outline"
                onClick={() => toast({ title: `${tpl.name} downloaded`, description: "File saved to your downloads folder." })}
                data-testid={`button-download-${tpl.id}`}
              >
                <Download className="h-3.5 w-3.5 mr-1.5" />Download
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* ── Add Entity Dialog ── */}
      <Dialog open={showAddEntity} onOpenChange={open => { setShowAddEntity(open); if (!open) setAddEntityForm({ code: "", name: "", erpProfile: "", currency: "USD" }); }}>
        <DialogContent data-testid="dialog-add-entity">
          <DialogHeader>
            <DialogTitle>Add Entity</DialogTitle>
            <DialogDescription>Add a company code or legal entity to Alevate AP's scope.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Entity Code <span className="text-destructive">*</span></Label>
                <Input
                  placeholder="e.g. US01, DE02"
                  value={addEntityForm.code}
                  onChange={e => setAddEntityForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
                  data-testid="input-entity-code"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Currency <span className="text-destructive">*</span></Label>
                <Select value={addEntityForm.currency} onValueChange={v => setAddEntityForm(f => ({ ...f, currency: v }))}>
                  <SelectTrigger data-testid="select-entity-currency"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CURRENCIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Entity Name <span className="text-destructive">*</span></Label>
              <Input
                placeholder="e.g. Acme Corp US HQ"
                value={addEntityForm.name}
                onChange={e => setAddEntityForm(f => ({ ...f, name: e.target.value }))}
                data-testid="input-entity-name"
              />
            </div>
            <div className="space-y-1.5">
              <Label>ERP Profile</Label>
              <Select value={addEntityForm.erpProfile} onValueChange={v => setAddEntityForm(f => ({ ...f, erpProfile: v }))}>
                <SelectTrigger data-testid="select-entity-erp-profile"><SelectValue placeholder="Select ERP profile..." /></SelectTrigger>
                <SelectContent>
                  {profileNames.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddEntity(false)}>Cancel</Button>
            <Button
              onClick={handleAddEntity}
              disabled={!addEntityForm.code || !addEntityForm.name}
              data-testid="button-save-entity"
            >
              Add Entity
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Edit Entity Drawer ── */}
      <Sheet open={!!editingEntity} onOpenChange={open => !open && setEditingEntity(null)}>
        <SheetContent className="w-full sm:max-w-md" data-testid="sheet-edit-entity">
          <SheetHeader className="pb-4">
            <SheetTitle className="flex items-center gap-2">
              <Pencil className="h-4 w-4" />Edit Entity
            </SheetTitle>
            <SheetDescription>Update details for entity <span className="font-medium">{editingEntity?.code}</span>.</SheetDescription>
          </SheetHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Entity Code</Label>
              <Input value={editEntityForm.code} disabled className="bg-muted" />
              <p className="text-xs text-muted-foreground">Entity code cannot be changed after creation.</p>
            </div>
            <div className="space-y-1.5">
              <Label>Entity Name</Label>
              <Input value={editEntityForm.name} onChange={e => setEditEntityForm(f => ({ ...f, name: e.target.value }))} data-testid="input-edit-entity-name" />
            </div>
            <div className="space-y-1.5">
              <Label>ERP Profile</Label>
              <Select value={editEntityForm.erpProfile} onValueChange={v => setEditEntityForm(f => ({ ...f, erpProfile: v }))}>
                <SelectTrigger data-testid="select-edit-entity-erp"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {profileNames.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Currency</Label>
              <Select value={editEntityForm.currency} onValueChange={v => setEditEntityForm(f => ({ ...f, currency: v }))}>
                <SelectTrigger data-testid="select-edit-entity-currency"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Separator />
            <div className="flex items-center gap-2">
              <Button onClick={handleSaveEditEntity} disabled={!editEntityForm.name} data-testid="button-save-edit-entity">
                <Save className="h-3.5 w-3.5 mr-1.5" />Save Changes
              </Button>
              <Button variant="outline" onClick={() => setEditingEntity(null)}>Cancel</Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

// ─── Monitoring Section ────────────────────────────────────────────────────────

function MonitoringSection({ filterProfileName }: { filterProfileName?: string }) {
  const { toast } = useToast();
  const [activity, setActivity]           = useState<ActivityEntry[]>(mockActivity);
  const [selectedEntry, setSelectedEntry] = useState<ActivityEntry | null>(null);
  const [filterProfile, setFilterProfile] = useState(filterProfileName ?? "all");
  const [filterStatus, setFilterStatus]   = useState("all");
  const [search, setSearch]               = useState("");

  // sync if parent passes a profile to filter on mount
  useEffect(() => { if (filterProfileName) setFilterProfile(filterProfileName); }, [filterProfileName]);

  const profileNames = Array.from(new Set(mockActivity.map(a => a.erpProfile)));

  const filtered = activity.filter(a => {
    if (filterProfile !== "all" && a.erpProfile !== filterProfile) return false;
    if (filterStatus !== "all" && a.status !== filterStatus) return false;
    if (search && !a.apiEvent.toLowerCase().includes(search.toLowerCase()) && !a.erpProfile.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const failedCount  = activity.filter(a => a.status === "Failed").length;
  const importToday  = activity.filter(a => a.time.startsWith("Today") && a.direction === "Inbound").length;
  const postingToday = activity.filter(a => a.time.startsWith("Today") && a.direction === "Outbound").length;

  function handleRetry(id: string) {
    setActivity(prev => prev.map(a => a.id === id ? { ...a, status: "Success" as const, duration: "312ms" } : a));
    toast({ title: "Retry successful", description: "The request was re-processed and succeeded." });
    setSelectedEntry(null);
  }

  function handleMarkResolved(id: string) {
    setActivity(prev => prev.filter(a => a.id !== id));
    toast({ title: "Marked as resolved" });
    setSelectedEntry(null);
  }

  return (
    <div className="space-y-5">
      {/* KPI tiles */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: "API Health",            value: "Operational", icon: Activity,       color: "text-green-600 dark:text-green-400" },
          { label: "Data Imports Today",    value: String(importToday),  icon: ArrowDownToLine, color: "text-blue-600 dark:text-blue-400" },
          { label: "Posting Calls Today",   value: String(postingToday), icon: ArrowUpFromLine, color: "text-purple-600 dark:text-purple-400" },
          { label: "Failed Calls",          value: String(failedCount),  icon: ServerCrash,    color: failedCount > 0 ? "text-red-600 dark:text-red-400" : "text-muted-foreground" },
          { label: "Avg Latency",           value: "380ms",              icon: Clock,           color: "text-muted-foreground" },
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
        <div className="relative flex-1 min-w-[180px] max-w-[260px]">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input placeholder="Search events…" value={search} onChange={e => setSearch(e.target.value)} className="pl-8 h-9" data-testid="input-monitoring-search" />
        </div>
        <Select value={filterProfile} onValueChange={setFilterProfile}>
          <SelectTrigger className="w-[200px] h-9" data-testid="select-filter-profile">
            <SelectValue placeholder="All ERP Profiles" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All ERP Profiles</SelectItem>
            {profileNames.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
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
          <Button size="sm" variant="ghost" onClick={() => { setFilterProfile("all"); setFilterStatus("all"); setSearch(""); }} data-testid="button-clear-filters">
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
                <TableHead className="pr-6 w-16"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground text-sm">No activity found matching your filters.</TableCell>
                </TableRow>
              ) : filtered.map(entry => (
                <TableRow key={entry.id} data-testid={`row-activity-${entry.id}`}>
                  <TableCell className="pl-6 text-xs text-muted-foreground whitespace-nowrap">{entry.time}</TableCell>
                  <TableCell className="text-xs font-medium max-w-[160px] truncate">{entry.erpProfile}</TableCell>
                  <TableCell><DirectionBadge direction={entry.direction} /></TableCell>
                  <TableCell className="text-xs">{entry.apiEvent}{entry.ref ? <span className="text-muted-foreground ml-1">· {entry.ref}</span> : ""}</TableCell>
                  <TableCell className="text-xs">{entry.records ?? "—"}</TableCell>
                  <TableCell><ActivityStatusBadge status={entry.status} /></TableCell>
                  <TableCell className="text-xs text-muted-foreground">{entry.duration ?? "—"}</TableCell>
                  <TableCell className="pr-6">
                    <Button size="sm" variant="ghost" className="text-xs h-7 px-2" onClick={() => setSelectedEntry(entry)} data-testid={`button-view-activity-${entry.id}`}>
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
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
                    { label: "Direction",   value: selectedEntry.direction },
                    { label: "API / Event", value: selectedEntry.apiEvent },
                    { label: "Records",     value: String(selectedEntry.records ?? "—") },
                    { label: "Status",      value: selectedEntry.status },
                    { label: "Duration",    value: selectedEntry.duration ?? "—" },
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
                  <Button
                    size="sm" variant="ghost"
                    onClick={() => { navigator.clipboard.writeText(JSON.stringify(selectedEntry, null, 2)); toast({ title: "Copied to clipboard" }); }}
                    data-testid="button-copy-error-details"
                  >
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
  const [monitoringFilter, setMonitoringFilter] = useState<string | undefined>(undefined);
  const [showApiDocs, setShowApiDocs]     = useState(false);
  const [showTestAll, setShowTestAll]     = useState(false);

  function handleViewLogs(profileName: string) {
    setMonitoringFilter(profileName);
    setActiveSection("monitoring");
  }

  const sectionMeta: Record<NavSection, { title: string; subtitle: string }> = {
    "erp-profiles": { title: "ERP Profiles",  subtitle: "Manage ERP or middleware systems connected to Alevate AP through OpenAPI." },
    "api-access":   { title: "API Access",    subtitle: "API endpoints and credentials for your ERP or middleware teams." },
    "data-setup":   { title: "Data Setup",    subtitle: "Configure entities, data objects, and field mapping templates." },
    "monitoring":   { title: "Monitoring",    subtitle: "API health, import history, posting calls, and error log." },
  };
  const current = sectionMeta[activeSection];

  return (
    <TooltipProvider>
      <div className="flex flex-col h-full">
        <SettingsBreadcrumb items={[{ label: "ERP Integration" }]} />

        {/* Page header */}
        <div className="px-6 py-5 border-b">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-xl font-semibold">ERP Integration</h1>
              <p className="text-sm text-muted-foreground mt-0.5">Connect Alevate AP to your ERP or middleware using secure OpenAPI endpoints.</p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Button variant="outline" size="sm" onClick={() => setShowApiDocs(true)} data-testid="button-view-api-docs">
                <BookOpen className="h-3.5 w-3.5 mr-1.5" />View API Docs
              </Button>
              <Button variant="outline" size="sm" onClick={() => toast({ title: "OpenAPI spec downloaded", description: "alevate-ap-openapi-v1.yaml saved to your downloads folder." })} data-testid="button-download-openapi-spec">
                <Download className="h-3.5 w-3.5 mr-1.5" />Download OpenAPI Spec
              </Button>
              <Button size="sm" onClick={() => setShowTestAll(true)} data-testid="button-test-connection">
                <FlaskConical className="h-3.5 w-3.5 mr-1.5" />Test Connection
              </Button>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* Left nav */}
          <aside className="w-52 shrink-0 border-r flex flex-col py-4 gap-1 px-3 overflow-y-auto">
            {NAV_ITEMS.map(item => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors w-full text-left ${
                    active ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : "text-muted-foreground hover-elevate"
                  }`}
                  onClick={() => { setActiveSection(item.id); if (item.id !== "monitoring") setMonitoringFilter(undefined); }}
                  data-testid={`nav-${item.id}`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </aside>

          {/* Content */}
          <main className="flex-1 overflow-y-auto">
            <div className="p-6 max-w-4xl">
              <div className="mb-5">
                <h2 className="text-base font-semibold">{current.title}</h2>
                <p className="text-sm text-muted-foreground mt-0.5">{current.subtitle}</p>
              </div>
              {activeSection === "erp-profiles" && <ERPProfilesSection onViewLogs={handleViewLogs} />}
              {activeSection === "api-access"   && <APIAccessSection />}
              {activeSection === "data-setup"   && <DataSetupSection />}
              {activeSection === "monitoring"   && <MonitoringSection filterProfileName={monitoringFilter} />}
            </div>
          </main>
        </div>

        {/* Global: API Docs sheet */}
        <APIDocsSheet open={showApiDocs} onClose={() => setShowApiDocs(false)} />

        {/* Global: Test all connections dialog */}
        <TestConnectionDialog
          open={showTestAll}
          onClose={() => setShowTestAll(false)}
          profileName="All Active Profiles"
        />
      </div>
    </TooltipProvider>
  );
}
