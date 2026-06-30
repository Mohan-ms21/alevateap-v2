import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import SettingsBreadcrumb from "@/components/SettingsBreadcrumb";
import {
  Plus, MoreVertical, CheckCircle2, XCircle, AlertTriangle, Clock,
  Activity, Search, Zap, ArrowDownToLine, ArrowUpFromLine, ArrowLeftRight,
  Settings2, RefreshCw, X, AlertCircle, ServerCrash, Check, Globe,
  Loader2, Trash2, FlaskConical, Play, CircleDot, ExternalLink,
  ScrollText, Info, Shield, Key, RotateCcw, Copy, ShieldCheck,
} from "lucide-react";
import {
  mockERPProfiles, mockActivity, mockWebhooks, mockAPITokens,
  ERP_CATEGORIES, ERP_CATEGORY_COLORS, ERP_CATEGORY_BADGE, CONNECTION_PATHS, ENABLED_FLOW_OPTIONS,
  type ERPProfile, type ERPProfileStatus, type EnabledFlow, type ERPEnvironment,
  type ERPConnectionPath, type ActivityEntry, type WebhookEntry,
  type APIToken, type APITokenStatus,
} from "@/data/erpIntegrationMockData";
import { useToast } from "@/hooks/use-toast";

type NavSection = "erp-profiles" | "api-access" | "webhooks" | "monitoring";

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof Activity }[] = [
  { id: "erp-profiles", label: "ERP Profiles", icon: Globe },
  { id: "api-access",   label: "API Access",   icon: Key },
  { id: "webhooks",     label: "Webhooks",     icon: Zap },
  { id: "monitoring",   label: "Monitoring",   icon: Activity },
];

// ─── Shared helpers ─────────────────────────────────────────────────────────

function ERPCategoryBadge({ category, size = "md" }: { category: string; size?: "sm" | "md" }) {
  const color = ERP_CATEGORY_COLORS[category] || "#6B7280";
  const label = ERP_CATEGORY_BADGE[category] || "ERP";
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
    Warning:  { icon: AlertTriangle, cls: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" },
  };
  const c = cfg[status];
  const Icon = c.icon;
  return (
    <Badge variant="secondary" className={`${c.cls} gap-1 no-default-hover-elevate no-default-active-elevate`}>
      <Icon className="h-3 w-3" />{status}
    </Badge>
  );
}

function TypeBadge({ type }: { type: string }) {
  const cfg: Record<string, { icon: typeof ArrowDownToLine; cls: string }> = {
    "Import":         { icon: ArrowDownToLine, cls: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
    "Posting":        { icon: ArrowUpFromLine, cls: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400" },
    "Callback":       { icon: ArrowLeftRight,  cls: "bg-slate-100 text-slate-700 dark:bg-slate-800/50 dark:text-slate-300" },
    "Webhook":        { icon: Zap,             cls: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" },
    "Authentication": { icon: ShieldCheck,     cls: "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400" },
  };
  const c = cfg[type] ?? cfg["Import"];
  const Icon = c.icon;
  return (
    <Badge variant="secondary" className={`${c.cls} gap-1 no-default-hover-elevate no-default-active-elevate`}>
      <Icon className="h-3 w-3" />{type}
    </Badge>
  );
}

function TokenStatusBadge({ status }: { status: APITokenStatus }) {
  const cfg: Record<APITokenStatus, { icon: typeof Check; cls: string }> = {
    "Active":        { icon: CheckCircle2,  cls: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
    "Expiring Soon": { icon: AlertTriangle, cls: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" },
    "Expired":       { icon: XCircle,       cls: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
    "Revoked":       { icon: X,             cls: "bg-muted text-muted-foreground" },
  };
  const c = cfg[status];
  const Icon = c.icon;
  return (
    <Badge variant="secondary" className={`${c.cls} gap-1 no-default-hover-elevate no-default-active-elevate`}>
      <Icon className="h-3 w-3" />{status}
    </Badge>
  );
}

function WebhookStatusBadge({ status }: { status: WebhookEntry["status"] }) {
  const cfg = {
    Active:   { cls: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",   icon: CheckCircle2 },
    Disabled: { cls: "bg-muted text-muted-foreground",                                          icon: X },
    Error:    { cls: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",            icon: XCircle },
  };
  const c = cfg[status];
  const Icon = c.icon;
  return (
    <Badge variant="secondary" className={`${c.cls} gap-1 no-default-hover-elevate no-default-active-elevate`}>
      <Icon className="h-3 w-3" />{status}
    </Badge>
  );
}

// ─── Test Connection Dialog ──────────────────────────────────────────────────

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
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Profile Select Dialog (Test Connection with multiple profiles) ───────────

function ProfileSelectDialog({
  open, onClose, profiles, onSelect,
}: {
  open: boolean;
  onClose: () => void;
  profiles: ERPProfile[];
  onSelect: (profile: ERPProfile) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={open => !open && onClose()}>
      <DialogContent className="max-w-sm" data-testid="dialog-select-profile-test">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            Select ERP Profile
          </DialogTitle>
          <DialogDescription>Choose the ERP profile to test.</DialogDescription>
        </DialogHeader>
        <div className="space-y-2 py-2">
          {profiles.map(p => (
            <button
              key={p.id}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-left hover-elevate border"
              onClick={() => { onClose(); onSelect(p); }}
              data-testid={`button-select-profile-test-${p.id}`}
            >
              <ERPCategoryBadge category={p.erpCategory} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{p.name}</p>
                <p className="text-xs text-muted-foreground">{p.environment}</p>
              </div>
              <ProfileStatusBadge status={p.status} />
            </button>
          ))}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Enabled Flows multi-select ──────────────────────────────────────────────

function EnabledFlowsField({
  value,
  onChange,
}: {
  value: EnabledFlow[];
  onChange: (flows: EnabledFlow[]) => void;
}) {
  function toggle(flow: EnabledFlow) {
    if (value.includes(flow)) {
      onChange(value.filter(f => f !== flow));
    } else {
      onChange([...value, flow]);
    }
  }

  return (
    <div className="space-y-2">
      {ENABLED_FLOW_OPTIONS.map(flow => (
        <label
          key={flow}
          className="flex items-center gap-3 cursor-pointer"
          data-testid={`checkbox-flow-${flow.toLowerCase().replace(/\s+/g, "-")}`}
        >
          <Checkbox
            checked={value.includes(flow)}
            onCheckedChange={() => toggle(flow)}
          />
          <span className="text-sm">{flow}</span>
        </label>
      ))}
      <p className="text-xs text-muted-foreground pt-1">
        Select the integration flows expected for this ERP profile. API setup, credentials, payload schemas, and mock testing are managed in the Developer Portal or customer middleware.
      </p>
    </div>
  );
}

// ─── ERP Profile form ────────────────────────────────────────────────────────

type ProfileForm = {
  name: string;
  erpCategory: string;
  connectionPath: ERPConnectionPath | "";
  environment: ERPEnvironment;
  enabledFlows: EnabledFlow[];
  middlewareName: string;
  notes: string;
  companyCodes: string;
  status: ERPProfileStatus;
};

const EMPTY_FORM: ProfileForm = {
  name: "", erpCategory: "", connectionPath: "",
  environment: "Production", enabledFlows: [],
  middlewareName: "", notes: "",
  companyCodes: "",
  status: "Setup Required",
};

function profileToForm(p: ERPProfile): ProfileForm {
  return {
    name: p.name,
    erpCategory: p.erpCategory,
    connectionPath: p.connectionPath,
    environment: p.environment,
    enabledFlows: p.enabledFlows ?? [],
    middlewareName: p.middlewareName ?? "",
    notes: p.notes ?? "",
    companyCodes: p.companyCodes?.join(", ") ?? "",
    status: p.status,
  };
}

function ProfileFormFields({ form, onChange, isEdit = false }: {
  form: ProfileForm;
  onChange: (patch: Partial<ProfileForm>) => void;
  isEdit?: boolean;
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label>ERP Profile Name <span className="text-destructive">*</span></Label>
        <Input
          placeholder="e.g. SAP S/4HANA Production, Microsoft D365 Canada"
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
          <Label>Environment <span className="text-destructive">*</span></Label>
          <Select value={form.environment} onValueChange={v => onChange({ environment: v as ERPEnvironment })}>
            <SelectTrigger data-testid="select-environment"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Production">Production</SelectItem>
              <SelectItem value="Staging">Staging</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Connection Path <span className="text-destructive">*</span></Label>
        <Select value={form.connectionPath} onValueChange={v => onChange({ connectionPath: v as ERPConnectionPath })}>
          <SelectTrigger data-testid="select-connection-path"><SelectValue placeholder="Select..." /></SelectTrigger>
          <SelectContent>
            {CONNECTION_PATHS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label>Enabled Flows <span className="text-destructive">*</span></Label>
        <EnabledFlowsField
          value={form.enabledFlows}
          onChange={flows => onChange({ enabledFlows: flows })}
        />
      </div>
      <div className="space-y-1.5">
        <Label>Company Codes / Entities in Scope <span className="text-destructive">*</span></Label>
        <Input
          placeholder="e.g. US01, CA01, DE01"
          value={form.companyCodes}
          onChange={e => onChange({ companyCodes: e.target.value })}
          data-testid="input-company-codes"
        />
        <p className="text-xs text-muted-foreground">Comma-separated entity codes.</p>
      </div>
      <div className="space-y-1.5">
        <Label>Middleware / iPaaS Name <span className="text-xs text-muted-foreground">(optional)</span></Label>
        <Input
          placeholder="e.g. SAP CPI, MuleSoft, Boomi, Azure Logic Apps, Workato"
          value={form.middlewareName}
          onChange={e => onChange({ middlewareName: e.target.value })}
          data-testid="input-middleware-name"
        />
      </div>
      <div className="space-y-1.5">
        <Label>Notes <span className="text-xs text-muted-foreground">(optional)</span></Label>
        <Textarea
          placeholder="Any additional notes about this profile…"
          value={form.notes}
          onChange={e => onChange({ notes: e.target.value })}
          className="resize-none"
          rows={2}
          data-testid="textarea-profile-notes"
        />
      </div>
      {isEdit && (
        <div className="space-y-1.5">
          <Label>Status</Label>
          <Select value={form.status} onValueChange={v => onChange({ status: v as ERPProfileStatus })}>
            <SelectTrigger data-testid="select-status"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Setup Required">Setup Required</SelectItem>
              <SelectItem value="Warning">Warning</SelectItem>
              <SelectItem value="Disabled">Disabled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
}

// ─── ERP Profiles Section ────────────────────────────────────────────────────

function ERPProfilesSection({ onViewLogs }: { onViewLogs: (profileName: string) => void }) {
  const { toast } = useToast();
  const [profiles, setProfiles] = useState<ERPProfile[]>(mockERPProfiles);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState<ProfileForm>(EMPTY_FORM);
  const [configuringProfile, setConfiguringProfile] = useState<ERPProfile | null>(null);
  const [configForm, setConfigForm] = useState<ProfileForm>(EMPTY_FORM);
  const [testingProfile, setTestingProfile] = useState<ERPProfile | null>(null);
  const [disablingProfile, setDisablingProfile] = useState<ERPProfile | null>(null);

  const active = profiles.filter(p => p.status === "Active").length;
  const openErrors = profiles.filter(p => p.status === "Warning").length;

  function handleAdd() {
    if (!addForm.name || !addForm.erpCategory || !addForm.connectionPath || addForm.enabledFlows.length === 0) return;
    const np: ERPProfile = {
      id: `erp-${Date.now()}`,
      name: addForm.name,
      erpCategory: addForm.erpCategory,
      connectionPath: addForm.connectionPath as ERPConnectionPath,
      enabledFlows: addForm.enabledFlows,
      environment: addForm.environment,
      status: "Setup Required",
      lastActivity: "Not yet tested",
      middlewareName: addForm.middlewareName || undefined,
      notes: addForm.notes || undefined,
      companyCodes: addForm.companyCodes ? addForm.companyCodes.split(",").map(s => s.trim()).filter(Boolean) : [],
    };
    setProfiles(p => [...p, np]);
    toast({ title: "ERP Profile created", description: `${np.name} added. Complete setup in your middleware or ERP to activate.` });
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
      connectionPath: configForm.connectionPath as ERPConnectionPath,
      enabledFlows: configForm.enabledFlows,
      environment: configForm.environment,
      status: configForm.status,
      middlewareName: configForm.middlewareName || undefined,
      notes: configForm.notes || undefined,
      companyCodes: configForm.companyCodes ? configForm.companyCodes.split(",").map(s => s.trim()).filter(Boolean) : [],
    } : p));
    toast({ title: "Profile updated", description: `${configForm.name} has been saved.` });
    setConfiguringProfile(null);
  }

  function handleDisableConfirm() {
    if (!disablingProfile) return;
    setProfiles(prev => prev.map(p =>
      p.id === disablingProfile.id ? { ...p, status: "Disabled" } : p
    ));
    toast({ title: "Profile disabled", description: `${disablingProfile.name} has been disabled.` });
    setDisablingProfile(null);
  }

  function handleEnableProfile(id: string) {
    setProfiles(prev => prev.map(p => p.id === id ? { ...p, status: "Active" } : p));
    toast({ title: "Profile enabled" });
  }

  const addFormValid = !!(addForm.name && addForm.erpCategory && addForm.connectionPath && addForm.enabledFlows.length > 0);
  const configFormValid = !!(configForm.name && configForm.erpCategory && configForm.connectionPath && configForm.enabledFlows.length > 0);

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Active Connections",       value: String(active),     icon: CheckCircle2,   color: "text-green-600 dark:text-green-400" },
          { label: "Last Successful Import",   value: "Today 09:12",      icon: ArrowDownToLine, color: "text-blue-600 dark:text-blue-400" },
          { label: "Last Successful Posting",  value: "Today 08:00",      icon: ArrowUpFromLine, color: "text-purple-600 dark:text-purple-400" },
          { label: "Open Errors / Warnings",   value: String(openErrors), icon: AlertTriangle,  color: openErrors > 0 ? "text-orange-600 dark:text-orange-400" : "text-muted-foreground" },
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

      {/* Profile list */}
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
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-xs text-muted-foreground">{profile.erpCategory}</span>
                      <span className="text-xs text-muted-foreground">·</span>
                      <span className="text-xs text-muted-foreground">{profile.connectionPath}{profile.middlewareName ? ` via ${profile.middlewareName}` : ""}</span>
                      {profile.environment === "Production" && (
                        <>
                          <span className="text-xs text-muted-foreground">·</span>
                          <span className="text-xs text-muted-foreground">Production</span>
                        </>
                      )}
                    </div>
                    {profile.enabledFlows && profile.enabledFlows.length > 0 && (
                      <p className="text-xs text-muted-foreground mt-1">
                        <span className="font-medium text-foreground">Enabled Flows:</span>{" "}
                        {profile.enabledFlows.join(", ")}
                      </p>
                    )}
                    {profile.companyCodes && profile.companyCodes.length > 0 && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        <span className="font-medium text-foreground">Entities:</span>{" "}
                        {profile.companyCodes.join(", ")}
                      </p>
                    )}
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

      {/* Info banner */}
      <Card className="border-dashed">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
              <Info className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">Developer Portal manages all technical API setup</p>
              <p className="text-sm text-muted-foreground mt-1">
                API credentials, OpenAPI specs, payload schemas, mapping, transformation, and mock testing are managed in the Developer Portal or customer middleware. Alevate AP uses this page only to define ERP profiles, expected integration flows, and operational status.
              </p>
              <Button size="sm" variant="outline" className="mt-3 gap-1.5" data-testid="button-open-dev-portal-info">
                <ExternalLink className="h-3.5 w-3.5" />Open Developer Portal
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add Profile Modal */}
      <Dialog open={showAddModal} onOpenChange={open => { setShowAddModal(open); if (!open) setAddForm(EMPTY_FORM); }}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto" data-testid="dialog-add-profile">
          <DialogHeader>
            <DialogTitle>Add ERP Profile</DialogTitle>
            <DialogDescription>
              Define the ERP or middleware profile used by Alevate AP. API credentials, payload schemas, mapping, and mock testing are managed in the Developer Portal or customer middleware.
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <ProfileFormFields form={addForm} onChange={patch => setAddForm(f => ({ ...f, ...patch }))} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowAddModal(false); setAddForm(EMPTY_FORM); }}>Cancel</Button>
            <Button onClick={handleAdd} disabled={!addFormValid} data-testid="button-save-profile">
              Save Profile
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Configure Drawer */}
      <Sheet open={!!configuringProfile} onOpenChange={open => !open && setConfiguringProfile(null)}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto" data-testid="sheet-configure">
          <SheetHeader className="pb-4">
            <SheetTitle className="flex items-center gap-2">
              <Settings2 className="h-4 w-4" />Configure Profile
            </SheetTitle>
            <SheetDescription>Update the settings for <span className="font-medium">{configuringProfile?.name}</span>.</SheetDescription>
          </SheetHeader>
          <div className="space-y-4">
            <ProfileFormFields form={configForm} onChange={patch => setConfigForm(f => ({ ...f, ...patch }))} isEdit />
            <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/60 border">
              <Info className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
              <p className="text-xs text-muted-foreground">
                Credentials, schemas, mapping, and mock testing are managed in the Developer Portal or customer middleware.
              </p>
            </div>
            <Separator />
            <div className="flex items-center gap-2">
              <Button onClick={handleSaveConfigure} disabled={!configFormValid} data-testid="button-save-configure">
                Save Changes
              </Button>
              <Button variant="outline" onClick={() => setConfiguringProfile(null)}>Cancel</Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Test Connection Dialog */}
      <TestConnectionDialog
        open={!!testingProfile}
        onClose={() => setTestingProfile(null)}
        profileName={testingProfile?.name ?? ""}
        shouldFail={testingProfile?.status === "Warning"}
      />

      {/* Disable Confirmation */}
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

// ─── API Access Section ──────────────────────────────────────────────────────

type GenerateTokenForm = {
  name: string;
  erpProfile: string;
  environment: ERPEnvironment;
  scopes: EnabledFlow[];
  expiration: string;
  notes: string;
};

const EMPTY_TOKEN_FORM: GenerateTokenForm = {
  name: "", erpProfile: "", environment: "Production",
  scopes: [], expiration: "1 year", notes: "",
};

function APIAccessSection({ profileNames }: { profileNames: string[] }) {
  const { toast } = useToast();
  const [tokens, setTokens] = useState<APIToken[]>(mockAPITokens);
  const [showGenModal, setShowGenModal] = useState(false);
  const [genForm, setGenForm] = useState<GenerateTokenForm>(EMPTY_TOKEN_FORM);
  const [revealedToken, setRevealedToken] = useState<{ name: string; value: string } | null>(null);
  const [selectedToken, setSelectedToken] = useState<APIToken | null>(null);
  const [rotatingToken, setRotatingToken] = useState<APIToken | null>(null);
  const [revokingToken, setRevokingToken] = useState<APIToken | null>(null);
  const [copied, setCopied] = useState(false);

  const activeCount = tokens.filter(t => t.status === "Active").length;
  const expiringSoonCount = tokens.filter(t => t.status === "Expiring Soon").length;
  const usedTokens = tokens.filter(t => t.lastUsed !== "Never");
  const lastTokenUsed = usedTokens.length > 0 ? usedTokens[0].lastUsed : "Never";
  const failedAuthCount = tokens.reduce((sum, t) => sum + (t.failedAuthCount ?? 0), 0);

  function handleGenerate() {
    if (!genForm.name || !genForm.erpProfile || genForm.scopes.length === 0) return;
    const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    const tokenValue = `aap_${genForm.environment === "Production" ? "prod" : "stg"}_sk_${Math.random().toString(36).substring(2, 18)}${suffix}`;
    const newToken: APIToken = {
      id: `tok-${Date.now()}`,
      name: genForm.name,
      erpProfile: genForm.erpProfile,
      environment: genForm.environment,
      scopes: genForm.scopes,
      created: "Today",
      createdBy: "admin@acmecorp.com",
      lastUsed: "Never",
      expires: genForm.expiration === "Never expires" ? "Never" : genForm.expiration,
      status: "Active",
      tokenSuffix: suffix,
      usageEvents: [],
      failedAuthCount: 0,
    };
    setTokens(prev => [...prev, newToken]);
    setShowGenModal(false);
    setRevealedToken({ name: genForm.name, value: tokenValue });
    setGenForm(EMPTY_TOKEN_FORM);
  }

  function handleRotateToken() {
    if (!rotatingToken) return;
    const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    const tokenValue = `aap_${rotatingToken.environment === "Production" ? "prod" : "stg"}_sk_${Math.random().toString(36).substring(2, 18)}${suffix}`;
    setTokens(prev => prev.map(t => t.id === rotatingToken.id ? { ...t, tokenSuffix: suffix, lastUsed: "Never", failedAuthCount: 0 } : t));
    setRotatingToken(null);
    setSelectedToken(null);
    setRevealedToken({ name: `${rotatingToken.name} (Rotated)`, value: tokenValue });
  }

  function handleRevokeToken() {
    if (!revokingToken) return;
    setTokens(prev => prev.map(t => t.id === revokingToken.id ? { ...t, status: "Revoked" as const } : t));
    toast({ title: "Token revoked", description: `${revokingToken.name} has been permanently revoked.` });
    setRevokingToken(null);
    setSelectedToken(null);
  }

  function copyToken(value: string) {
    navigator.clipboard.writeText(value).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const genFormValid = !!(genForm.name && genForm.erpProfile && genForm.scopes.length > 0);

  return (
    <div className="space-y-6">
      {/* Info callout */}
      <div className="flex items-start gap-3 p-3.5 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
        <Key className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
        <p className="text-sm text-blue-700 dark:text-blue-300">
          API tokens authenticate ERP and middleware integrations with Alevate AP. Payload schemas, OpenAPI specs, and mock testing are available in the{" "}
          <button
            className="font-semibold underline underline-offset-2"
            onClick={() => toast({ title: "Opening Developer Portal", description: "API documentation and OpenAPI spec are available there." })}
            data-testid="link-dev-portal-api-access"
          >
            Developer Portal
          </button>.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Active Tokens",        value: String(activeCount),       icon: Key,          color: "text-green-600 dark:text-green-400" },
          { label: "Expiring Soon",        value: String(expiringSoonCount), icon: AlertTriangle, color: expiringSoonCount > 0 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground" },
          { label: "Last Token Used",      value: lastTokenUsed,             icon: Clock,         color: "text-blue-600 dark:text-blue-400" },
          { label: "Failed Auth Attempts", value: String(failedAuthCount),   icon: ShieldCheck,   color: failedAuthCount > 0 ? "text-red-600 dark:text-red-400" : "text-muted-foreground" },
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

      {/* Tokens table */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <CardTitle className="text-base">API Tokens</CardTitle>
              <p className="text-sm text-muted-foreground mt-0.5">Manage API tokens used by ERP and middleware to authenticate OpenAPI calls.</p>
            </div>
            <Button size="sm" onClick={() => setShowGenModal(true)} data-testid="button-generate-token">
              <Plus className="h-3.5 w-3.5 mr-1.5" />Generate Token
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Token Name</TableHead>
                <TableHead>ERP Profile</TableHead>
                <TableHead>Environment</TableHead>
                <TableHead>Scopes</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Last Used</TableHead>
                <TableHead>Expires</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pr-6 w-16"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tokens.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-muted-foreground text-sm">No API tokens configured.</TableCell>
                </TableRow>
              ) : tokens.map(tok => (
                <TableRow key={tok.id} data-testid={`row-token-${tok.id}`}>
                  <TableCell className="pl-6">
                    <div>
                      <p className="text-sm font-medium">{tok.name}</p>
                      <p className="text-xs font-mono text-muted-foreground mt-0.5">••••••••{tok.tokenSuffix}</p>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground max-w-[140px] truncate">{tok.erpProfile}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs no-default-hover-elevate no-default-active-elevate">{tok.environment}</Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground max-w-[200px]">
                    <span className="line-clamp-2">{tok.scopes.join(", ")}</span>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground whitespace-nowrap">{tok.created}</TableCell>
                  <TableCell className="text-xs text-muted-foreground whitespace-nowrap">{tok.lastUsed}</TableCell>
                  <TableCell className="text-xs whitespace-nowrap">
                    {tok.expires === "In 7 days"
                      ? <span className="text-amber-600 dark:text-amber-400 font-medium">{tok.expires}</span>
                      : <span className="text-muted-foreground">{tok.expires}</span>}
                  </TableCell>
                  <TableCell><TokenStatusBadge status={tok.status} /></TableCell>
                  <TableCell className="pr-6">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="icon" variant="ghost" data-testid={`button-token-menu-${tok.id}`}>
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setSelectedToken(tok)} data-testid={`menu-view-token-${tok.id}`}>
                          <ScrollText className="h-4 w-4 mr-2" />View Token Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setRotatingToken(tok)} disabled={tok.status === "Revoked"} data-testid={`menu-rotate-token-${tok.id}`}>
                          <RotateCcw className="h-4 w-4 mr-2" />Rotate Token
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => toast({ title: "Usage logs", description: "Detailed token usage is available in the Developer Portal." })} data-testid={`menu-usage-token-${tok.id}`}>
                          <Activity className="h-4 w-4 mr-2" />View Usage
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => toast({ title: "Opening Developer Portal" })} data-testid={`menu-dev-portal-token-${tok.id}`}>
                          <ExternalLink className="h-4 w-4 mr-2" />Open Developer Portal
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={() => setRevokingToken(tok)}
                          disabled={tok.status === "Revoked"}
                          data-testid={`menu-revoke-token-${tok.id}`}
                        >
                          <XCircle className="h-4 w-4 mr-2" />Revoke Token
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Generate Token Modal */}
      <Dialog open={showGenModal} onOpenChange={open => { setShowGenModal(open); if (!open) setGenForm(EMPTY_TOKEN_FORM); }}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto" data-testid="dialog-generate-token">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Key className="h-4 w-4" />Generate API Token
            </DialogTitle>
            <DialogDescription>
              Create an API token for ERP or middleware authentication. The token value will only be shown once after creation.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Token Name <span className="text-destructive">*</span></Label>
              <Input
                placeholder="e.g. SAP Production Integration Token"
                value={genForm.name}
                onChange={e => setGenForm(f => ({ ...f, name: e.target.value }))}
                data-testid="input-token-name"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>ERP Profile <span className="text-destructive">*</span></Label>
                <Select value={genForm.erpProfile} onValueChange={v => setGenForm(f => ({ ...f, erpProfile: v }))}>
                  <SelectTrigger data-testid="select-token-profile"><SelectValue placeholder="Select..." /></SelectTrigger>
                  <SelectContent>
                    {profileNames.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Environment <span className="text-destructive">*</span></Label>
                <Select value={genForm.environment} onValueChange={v => setGenForm(f => ({ ...f, environment: v as ERPEnvironment }))}>
                  <SelectTrigger data-testid="select-token-env"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Production">Production</SelectItem>
                    <SelectItem value="Staging">Staging</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Scopes <span className="text-destructive">*</span></Label>
              <EnabledFlowsField value={genForm.scopes} onChange={scopes => setGenForm(f => ({ ...f, scopes }))} />
            </div>
            <div className="space-y-1.5">
              <Label>Token Expiration</Label>
              <Select value={genForm.expiration} onValueChange={v => setGenForm(f => ({ ...f, expiration: v }))}>
                <SelectTrigger data-testid="select-token-expiry"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="30 days">30 days</SelectItem>
                  <SelectItem value="90 days">90 days</SelectItem>
                  <SelectItem value="180 days">180 days</SelectItem>
                  <SelectItem value="1 year">1 year</SelectItem>
                  <SelectItem value="Never expires">Never expires</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Notes <span className="text-xs text-muted-foreground">(optional)</span></Label>
              <Textarea
                placeholder="Optional notes about this token…"
                value={genForm.notes}
                onChange={e => setGenForm(f => ({ ...f, notes: e.target.value }))}
                className="resize-none"
                rows={2}
                data-testid="textarea-token-notes"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowGenModal(false); setGenForm(EMPTY_TOKEN_FORM); }}>Cancel</Button>
            <Button onClick={handleGenerate} disabled={!genFormValid} data-testid="button-confirm-generate-token">
              Generate Token
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Token Revealed Dialog — shown once */}
      <Dialog open={!!revealedToken} onOpenChange={open => !open && setRevealedToken(null)}>
        <DialogContent className="max-w-lg" data-testid="dialog-token-revealed">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Key className="h-4 w-4 text-green-600 dark:text-green-400" />Token Generated
            </DialogTitle>
            <DialogDescription>
              <span className="font-medium">{revealedToken?.name}</span> has been created.
            </DialogDescription>
          </DialogHeader>
          <div className="py-2 space-y-4">
            <div className="flex items-start gap-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
              <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
              <p className="text-sm text-amber-700 dark:text-amber-300">
                Copy this token now. For security reasons, it will not be shown again.
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="text-xs text-muted-foreground">API Token</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 p-2.5 rounded-md bg-muted text-xs font-mono break-all border select-all">
                  {revealedToken?.value}
                </code>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyToken(revealedToken?.value ?? "")}
                  data-testid="button-copy-token"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                </Button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setRevealedToken(null)} data-testid="button-close-token-reveal">
              I've copied the token
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Token Details Drawer */}
      <Sheet open={!!selectedToken} onOpenChange={open => !open && setSelectedToken(null)}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto" data-testid="sheet-token-details">
          {selectedToken && (
            <>
              <SheetHeader className="pb-4">
                <SheetTitle className="flex items-center gap-2">
                  <Key className="h-4 w-4" />Token Details
                </SheetTitle>
                <SheetDescription>{selectedToken.name}</SheetDescription>
              </SheetHeader>
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Token Name",           value: selectedToken.name },
                    { label: "ERP Profile",          value: selectedToken.erpProfile },
                    { label: "Environment",          value: selectedToken.environment },
                    { label: "Created By",           value: selectedToken.createdBy },
                    { label: "Created",              value: selectedToken.created },
                    { label: "Last Used",            value: selectedToken.lastUsed },
                    { label: "Expires",              value: selectedToken.expires },
                    { label: "Failed Auth Attempts", value: String(selectedToken.failedAuthCount ?? 0) },
                  ].map(f => (
                    <div key={f.label}>
                      <p className="text-xs text-muted-foreground">{f.label}</p>
                      <p className="text-sm font-medium mt-0.5">{f.value}</p>
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1.5">Scopes</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedToken.scopes.map(s => (
                      <Badge key={s} variant="secondary" className="text-xs no-default-hover-elevate no-default-active-elevate">{s}</Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1.5">Status</p>
                  <TokenStatusBadge status={selectedToken.status} />
                </div>
                {selectedToken.usageEvents && selectedToken.usageEvents.length > 0 && (
                  <>
                    <Separator />
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Last 5 Usage Events</p>
                      <div className="space-y-2">
                        {selectedToken.usageEvents.slice(0, 5).map((ev, i) => (
                          <div key={i} className="flex items-center gap-2 text-xs">
                            {ev.status === "Success"
                              ? <CheckCircle2 className="h-3.5 w-3.5 text-green-600 dark:text-green-400 shrink-0" />
                              : <XCircle className="h-3.5 w-3.5 text-red-600 dark:text-red-400 shrink-0" />
                            }
                            <span className="text-muted-foreground whitespace-nowrap">{ev.time}</span>
                            <span className="flex-1 truncate">{ev.event}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
                <Separator />
                <div className="flex items-center gap-2 flex-wrap">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => { setSelectedToken(null); setRotatingToken(selectedToken); }}
                    disabled={selectedToken.status === "Revoked"}
                    data-testid="button-rotate-token-drawer"
                  >
                    <RotateCcw className="h-3.5 w-3.5 mr-1.5" />Rotate Token
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-destructive border-destructive/30"
                    onClick={() => { setSelectedToken(null); setRevokingToken(selectedToken); }}
                    disabled={selectedToken.status === "Revoked"}
                    data-testid="button-revoke-token-drawer"
                  >
                    <XCircle className="h-3.5 w-3.5 mr-1.5" />Revoke Token
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Rotate confirmation */}
      <Dialog open={!!rotatingToken} onOpenChange={open => !open && setRotatingToken(null)}>
        <DialogContent data-testid="dialog-rotate-token">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <RotateCcw className="h-4 w-4" />Rotate Token?
            </DialogTitle>
            <DialogDescription>
              This will immediately invalidate the current token for <span className="font-semibold">{rotatingToken?.name}</span>. A new token will be generated and shown once. Any ERP or middleware using the old token will need to be updated.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRotatingToken(null)}>Cancel</Button>
            <Button onClick={handleRotateToken} data-testid="button-confirm-rotate-token">
              Rotate Token
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Revoke confirmation */}
      <Dialog open={!!revokingToken} onOpenChange={open => !open && setRevokingToken(null)}>
        <DialogContent data-testid="dialog-revoke-token">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <XCircle className="h-4 w-4" />Revoke Token?
            </DialogTitle>
            <DialogDescription>
              This will immediately and permanently revoke <span className="font-semibold">{revokingToken?.name}</span>. Any ERP or middleware using this token will lose access. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRevokingToken(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleRevokeToken} data-testid="button-confirm-revoke-token">
              Revoke Token
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Webhooks Section ────────────────────────────────────────────────────────

const OUTBOUND_EVENTS = [
  "Invoice Ready for Posting",
  "Invoice Cancelled",
  "Posting Failed",
  "Payment Status Updated",
];

type AddWebhookForm = {
  name: string; erpProfile: string; event: string;
  targetUrl: string; status: "Active" | "Disabled"; description: string;
};

const EMPTY_WEBHOOK_FORM: AddWebhookForm = {
  name: "", erpProfile: "", event: "", targetUrl: "", status: "Active", description: "",
};

function WebhooksSection({ profileNames }: { profileNames: string[] }) {
  const { toast } = useToast();
  const [webhooks, setWebhooks] = useState<WebhookEntry[]>(mockWebhooks);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState<AddWebhookForm>(EMPTY_WEBHOOK_FORM);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  function handleAddWebhook() {
    if (!addForm.name || !addForm.erpProfile || !addForm.event || !addForm.targetUrl) return;
    const nw: WebhookEntry = {
      id: `wh-${Date.now()}`,
      name: addForm.name,
      erpProfile: addForm.erpProfile,
      event: addForm.event,
      targetUrl: addForm.targetUrl,
      status: addForm.status,
      lastDelivery: "Never",
      failureCount: 0,
    };
    setWebhooks(p => [...p, nw]);
    toast({ title: "Webhook added", description: `${nw.name} has been configured.` });
    setShowAddModal(false);
    setAddForm(EMPTY_WEBHOOK_FORM);
  }

  function toggleWebhook(id: string) {
    setWebhooks(prev => prev.map(w => w.id === id ? {
      ...w, status: w.status === "Active" ? "Disabled" : "Active",
    } as WebhookEntry : w));
    toast({ title: "Webhook updated" });
  }

  function testWebhook(name: string) {
    toast({ title: "Test sent", description: `A test event was sent for "${name}". Check your endpoint for delivery.` });
  }

  function deleteWebhook() {
    if (!deletingId) return;
    const wh = webhooks.find(w => w.id === deletingId);
    setWebhooks(prev => prev.filter(w => w.id !== deletingId));
    toast({ title: "Webhook removed", description: `${wh?.name} has been deleted.` });
    setDeletingId(null);
  }

  const addValid = !!(addForm.name && addForm.erpProfile && addForm.event && addForm.targetUrl);

  return (
    <div className="space-y-6">
      {/* Developer Portal note */}
      <div className="flex items-start gap-3 p-3.5 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
        <Shield className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
        <p className="text-sm text-blue-700 dark:text-blue-300">
          Webhook authentication, signing secrets, and payload schemas are available in the{" "}
          <button className="font-semibold underline underline-offset-2" data-testid="link-dev-portal-webhooks">Developer Portal</button>.
          Use this page to configure webhook routing and monitor delivery status.
        </p>
      </div>

      {/* Outbound Webhooks */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <CardTitle className="text-base">Outbound Webhooks</CardTitle>
              <p className="text-sm text-muted-foreground mt-0.5">Alevate AP sends events to your ERP or middleware when key actions occur.</p>
            </div>
            <Button size="sm" onClick={() => setShowAddModal(true)} data-testid="button-add-webhook">
              <Plus className="h-3.5 w-3.5 mr-1.5" />Add Webhook
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Webhook Name</TableHead>
                <TableHead>ERP Profile</TableHead>
                <TableHead>Event</TableHead>
                <TableHead>Target URL</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Delivery</TableHead>
                <TableHead>Failures</TableHead>
                <TableHead className="pr-6 w-16"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {webhooks.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground text-sm">No outbound webhooks configured.</TableCell>
                </TableRow>
              ) : webhooks.map(wh => (
                <TableRow key={wh.id} data-testid={`row-webhook-${wh.id}`}>
                  <TableCell className="pl-6 text-sm font-medium">{wh.name}</TableCell>
                  <TableCell className="text-xs text-muted-foreground max-w-[140px] truncate">{wh.erpProfile}</TableCell>
                  <TableCell className="text-xs">{wh.event}</TableCell>
                  <TableCell className="text-xs font-mono text-muted-foreground max-w-[180px] truncate">{wh.targetUrl}</TableCell>
                  <TableCell><WebhookStatusBadge status={wh.status} /></TableCell>
                  <TableCell className="text-xs text-muted-foreground">{wh.lastDelivery}</TableCell>
                  <TableCell className="text-xs">
                    {wh.failureCount > 0
                      ? <span className="text-red-600 dark:text-red-400 font-medium">{wh.failureCount}</span>
                      : <span className="text-muted-foreground">0</span>}
                  </TableCell>
                  <TableCell className="pr-6">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="icon" variant="ghost" data-testid={`button-webhook-menu-${wh.id}`}>
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => testWebhook(wh.name)} data-testid={`menu-test-webhook-${wh.id}`}>
                          <Play className="h-4 w-4 mr-2" />Test Webhook
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => toggleWebhook(wh.id)} data-testid={`menu-toggle-webhook-${wh.id}`}>
                          {wh.status === "Active"
                            ? <><X className="h-4 w-4 mr-2" />Disable</>
                            : <><CheckCircle2 className="h-4 w-4 mr-2" />Enable</>}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => toast({ title: "Delivery logs", description: "Log viewer is available in the Developer Portal." })} data-testid={`menu-logs-webhook-${wh.id}`}>
                          <ScrollText className="h-4 w-4 mr-2" />View Delivery Logs
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={() => setDeletingId(wh.id)}
                          data-testid={`menu-delete-webhook-${wh.id}`}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />Remove
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add Webhook Modal */}
      <Dialog open={showAddModal} onOpenChange={open => { setShowAddModal(open); if (!open) setAddForm(EMPTY_WEBHOOK_FORM); }}>
        <DialogContent className="max-w-lg" data-testid="dialog-add-webhook">
          <DialogHeader>
            <DialogTitle>Add Outbound Webhook</DialogTitle>
            <DialogDescription>
              Configure a webhook to send events from Alevate AP to your ERP or middleware. Authentication and payload schemas are configured in the Developer Portal.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Webhook Name <span className="text-destructive">*</span></Label>
              <Input
                placeholder="e.g. Invoice Approved — SAP Production"
                value={addForm.name}
                onChange={e => setAddForm(f => ({ ...f, name: e.target.value }))}
                data-testid="input-webhook-name"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>ERP Profile <span className="text-destructive">*</span></Label>
                <Select value={addForm.erpProfile} onValueChange={v => setAddForm(f => ({ ...f, erpProfile: v }))}>
                  <SelectTrigger data-testid="select-webhook-profile"><SelectValue placeholder="Select..." /></SelectTrigger>
                  <SelectContent>
                    {profileNames.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Event Type <span className="text-destructive">*</span></Label>
                <Select value={addForm.event} onValueChange={v => setAddForm(f => ({ ...f, event: v }))}>
                  <SelectTrigger data-testid="select-webhook-event"><SelectValue placeholder="Select..." /></SelectTrigger>
                  <SelectContent>
                    {OUTBOUND_EVENTS.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Target URL <span className="text-destructive">*</span></Label>
              <Input
                placeholder="https://middleware.yourdomain.com/alevate/events"
                value={addForm.targetUrl}
                onChange={e => setAddForm(f => ({ ...f, targetUrl: e.target.value }))}
                data-testid="input-webhook-url"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={addForm.status} onValueChange={v => setAddForm(f => ({ ...f, status: v as "Active" | "Disabled" }))}>
                <SelectTrigger data-testid="select-webhook-status"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Disabled">Disabled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Description <span className="text-xs text-muted-foreground">(optional)</span></Label>
              <Textarea
                placeholder="Optional notes about this webhook…"
                value={addForm.description}
                onChange={e => setAddForm(f => ({ ...f, description: e.target.value }))}
                className="resize-none"
                rows={2}
                data-testid="textarea-webhook-description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowAddModal(false); setAddForm(EMPTY_WEBHOOK_FORM); }}>Cancel</Button>
            <Button onClick={handleAddWebhook} disabled={!addValid} data-testid="button-save-webhook">
              Add Webhook
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={!!deletingId} onOpenChange={open => !open && setDeletingId(null)}>
        <DialogContent data-testid="dialog-delete-webhook">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <Trash2 className="h-4 w-4" />Remove Webhook?
            </DialogTitle>
            <DialogDescription>
              This webhook will stop delivering events. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeletingId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={deleteWebhook} data-testid="button-confirm-delete-webhook">
              Remove Webhook
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Monitoring Section ──────────────────────────────────────────────────────

function MonitoringSection({ filterProfileName }: { filterProfileName?: string }) {
  const { toast } = useToast();
  const [activity, setActivity] = useState<ActivityEntry[]>(mockActivity);
  const [selectedEntry, setSelectedEntry] = useState<ActivityEntry | null>(null);
  const [search, setSearch] = useState("");
  const [filterProfile, setFilterProfile] = useState(filterProfileName ?? "all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterType, setFilterType] = useState("all");

  useEffect(() => { if (filterProfileName) setFilterProfile(filterProfileName); }, [filterProfileName]);

  const profileNames = Array.from(new Set(mockActivity.map(a => a.erpProfile)));

  const filtered = activity.filter(a => {
    if (filterProfile !== "all" && a.erpProfile !== filterProfile) return false;
    if (filterStatus !== "all" && a.status !== filterStatus) return false;
    if (filterType !== "all" && a.direction !== filterType) return false;
    if (search && !a.apiEvent.toLowerCase().includes(search.toLowerCase()) && !a.erpProfile.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const failedCount  = activity.filter(a => a.status === "Failed").length;
  const importToday  = activity.filter(a => a.time.startsWith("Today") && a.direction === "Import").length;
  const postingToday = activity.filter(a => a.time.startsWith("Today") && a.direction === "Posting").length;
  const webhookToday = activity.filter(a => a.time.startsWith("Today") && a.direction === "Webhook").length;
  const authFailed   = activity.filter(a => a.direction === "Authentication" && a.status === "Failed").length;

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

  const hasFilters = filterProfile !== "all" || filterStatus !== "all" || filterType !== "all" || !!search;

  return (
    <div className="space-y-5">
      {/* KPI tiles */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: "API Health",             value: "Operational",         icon: Activity,       color: "text-green-600 dark:text-green-400" },
          { label: "Imports Today",          value: String(importToday),   icon: ArrowDownToLine, color: "text-blue-600 dark:text-blue-400" },
          { label: "Posting Calls Today",    value: String(postingToday),  icon: ArrowUpFromLine, color: "text-purple-600 dark:text-purple-400" },
          { label: "Webhook Deliveries",     value: String(webhookToday),  icon: Zap,             color: "text-amber-600 dark:text-amber-400" },
          { label: "Failed Calls",           value: String(failedCount),   icon: ServerCrash,     color: failedCount > 0 ? "text-red-600 dark:text-red-400" : "text-muted-foreground" },
          { label: "Failed Auth Attempts",   value: String(authFailed),    icon: ShieldCheck,     color: authFailed > 0 ? "text-rose-600 dark:text-rose-400" : "text-muted-foreground" },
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
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-[140px] h-9" data-testid="select-filter-type">
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="Import">Import</SelectItem>
            <SelectItem value="Posting">Posting</SelectItem>
            <SelectItem value="Callback">Callback</SelectItem>
            <SelectItem value="Webhook">Webhook</SelectItem>
            <SelectItem value="Authentication">Authentication</SelectItem>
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
            <SelectItem value="Warning">Warning</SelectItem>
          </SelectContent>
        </Select>
        {hasFilters && (
          <Button size="sm" variant="ghost" onClick={() => { setFilterProfile("all"); setFilterStatus("all"); setFilterType("all"); setSearch(""); }} data-testid="button-clear-filters">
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
                <TableHead>Type</TableHead>
                <TableHead>Event / Flow</TableHead>
                <TableHead>Document / Reference</TableHead>
                <TableHead>Records</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead className="pr-6 w-24"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-muted-foreground text-sm">No activity found matching your filters.</TableCell>
                </TableRow>
              ) : filtered.map(entry => (
                <TableRow key={entry.id} data-testid={`row-activity-${entry.id}`}>
                  <TableCell className="pl-6 text-xs text-muted-foreground whitespace-nowrap">{entry.time}</TableCell>
                  <TableCell className="text-xs font-medium max-w-[140px] truncate">{entry.erpProfile}</TableCell>
                  <TableCell><TypeBadge type={entry.direction} /></TableCell>
                  <TableCell className="text-xs">{entry.apiEvent}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{entry.ref ?? "—"}</TableCell>
                  <TableCell className="text-xs">{entry.records ?? "—"}</TableCell>
                  <TableCell><ActivityStatusBadge status={entry.status} /></TableCell>
                  <TableCell className="text-xs text-muted-foreground">{entry.duration ?? "—"}</TableCell>
                  <TableCell className="pr-6">
                    <div className="flex items-center gap-1">
                      <Button size="sm" variant="ghost" className="text-xs h-7 px-2" onClick={() => setSelectedEntry(entry)} data-testid={`button-view-activity-${entry.id}`}>
                        Details
                      </Button>
                      {entry.status === "Failed" && (
                        <Button size="sm" variant="ghost" className="text-xs h-7 px-2" onClick={() => handleRetry(entry.id)} data-testid={`button-retry-inline-${entry.id}`}>
                          Retry
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Detail drawer */}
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
                    { label: "ERP Profile",  value: selectedEntry.erpProfile },
                    { label: "Type",         value: selectedEntry.direction },
                    { label: "Event / Flow", value: selectedEntry.apiEvent },
                    { label: "Records",      value: String(selectedEntry.records ?? "—") },
                    { label: "Status",       value: selectedEntry.status },
                    { label: "Duration",     value: selectedEntry.duration ?? "—" },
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
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function ERPIntegration() {
  const { toast } = useToast();
  const [activeSection, setActiveSection] = useState<NavSection>("erp-profiles");
  const [monitoringFilter, setMonitoringFilter] = useState<string | undefined>(undefined);
  const [showProfileSelect, setShowProfileSelect] = useState(false);
  const [testingProfile, setTestingProfile] = useState<ERPProfile | null>(null);

  const profiles = mockERPProfiles;
  const profileNames = profiles.map(p => p.name);

  function handleViewLogs(profileName: string) {
    setMonitoringFilter(profileName);
    setActiveSection("monitoring");
  }

  function handleTestConnection() {
    const activeProfiles = profiles.filter(p => p.status !== "Disabled");
    if (activeProfiles.length === 1) {
      setTestingProfile(activeProfiles[0]);
    } else {
      setShowProfileSelect(true);
    }
  }

  const sectionMeta: Record<NavSection, { title: string; subtitle: string }> = {
    "erp-profiles": { title: "ERP Profiles",  subtitle: "Configure ERP profiles, enabled flows, and connection settings for OpenAPI-based ERP integrations." },
    "api-access":   { title: "API Access",     subtitle: "Manage API tokens used by ERP and middleware to authenticate with Alevate AP over OpenAPI." },
    "webhooks":     { title: "Webhooks",       subtitle: "Configure outbound webhook endpoints to deliver Alevate AP events to your ERP or middleware." },
    "monitoring":   { title: "Monitoring",     subtitle: "Unified operational log — imports, postings, callbacks, webhook deliveries, and authentication events." },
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
              <p className="text-sm text-muted-foreground mt-0.5">Configure ERP profiles, API access, webhook events, and integration monitoring for OpenAPI-based ERP connections.</p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                variant="outline" size="sm"
                onClick={() => toast({ title: "Opening Developer Portal", description: "API documentation, OpenAPI spec, API keys, and mock testing are available there." })}
                data-testid="button-open-dev-portal"
              >
                <ExternalLink className="h-3.5 w-3.5 mr-1.5" />Open Developer Portal
              </Button>
              <Button size="sm" onClick={handleTestConnection} data-testid="button-test-connection">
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
              {activeSection === "api-access"   && <APIAccessSection profileNames={profileNames} />}
              {activeSection === "webhooks"     && <WebhooksSection profileNames={profileNames} />}
              {activeSection === "monitoring"   && <MonitoringSection filterProfileName={monitoringFilter} />}
            </div>
          </main>
        </div>

        {/* Profile Select Dialog for Test Connection */}
        <ProfileSelectDialog
          open={showProfileSelect}
          onClose={() => setShowProfileSelect(false)}
          profiles={profiles.filter(p => p.status !== "Disabled")}
          onSelect={profile => setTestingProfile(profile)}
        />

        {/* Test Connection Dialog */}
        <TestConnectionDialog
          open={!!testingProfile}
          onClose={() => setTestingProfile(null)}
          profileName={testingProfile?.name ?? ""}
          shouldFail={testingProfile?.status === "Warning"}
        />
      </div>
    </TooltipProvider>
  );
}
