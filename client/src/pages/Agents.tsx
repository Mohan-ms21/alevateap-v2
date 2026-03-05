import { useState, useEffect, useRef, useCallback } from "react";
import { 
  Bot, Plus, Settings, Play, Pause, Edit, Trash2,
  CheckCircle, AlertTriangle, Brain, Zap, MessageSquare, 
  FileCheck, Link2, Shield, Sparkles, ChevronRight, ChevronLeft, Save, X, 
  Cpu, Clock, Target, TrendingUp, Eye, Users, Database, 
  BookOpen, RefreshCw, Activity, Gauge, UserCheck, ArrowRight, Star,
  FileText, FlaskConical, Download, Ban, XCircle, HandMetal, Lightbulb,
  GraduationCap, History, CalendarDays, Building2, RotateCcw, CircleCheck,
  Lock, BadgeCheck, ExternalLink, Globe, Eraser, Upload, FileSpreadsheet,
  File, ChevronDown, ChevronUp, Info, Wand2, ScanLine, PlusCircle, GripVertical,
  ShieldAlert, ShieldCheck, Pencil, TriangleAlert, CircleDashed,
  DollarSign, AlertOctagon, HelpCircle, Clock3,
  CheckCircle2, ShieldOff, ListChecks, ClipboardList
} from "lucide-react";
import { useSettings } from "@/context/SettingsContext";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";

interface AgentRule {
  id: string;
  name: string;
  description: string;
  conditionField: string;
  conditionOperator: string;
  conditionValue: string;
  actionType: string;
  actionValue: string;
  isActive: boolean;
  category?: "hard_stop" | "ai_guidance";
  isSystem?: boolean;
}

interface KnowledgeConfig {
  learnFromHistory: boolean;
  historyMonths: number;
  excludeVoidedInvoices: boolean;
  excludedVendors: string[];
  autoLearnFromCorrections: boolean;
  feedbackLoopEnabled: boolean;
}

interface AgentConfig {
  id: string;
  name: string;
  type: AgentType;
  description: string;
  status: "active" | "paused" | "draft";
  confidenceThreshold: number;
  autoExecute: boolean;
  createdAt: string;
  lastModified: string;
  rulesCount: number;
  rules: AgentRule[];
  executionsToday: number;
  successRate: number;
  todayMetric: number;
  todayMetricLabel: string;
  isPreTrained?: boolean;
  naturalLanguageDirective?: string;
  knowledge?: KnowledgeConfig;
  version?: string;
  corePersona?: string;
  tier?: "pipeline" | "specialist" | "custom";
  lastHeartbeat?: string;
  syncStatus?: "healthy" | "stale" | "error";
}

type AgentType = "matching" | "validation" | "exception" | "coding" | "vendor_communications" | "approval";

type GuardrailType = "hard-stop" | "ai-guidance";
type GuardrailSource = "system" | "recommended" | "custom";

type ExCat = "variance" | "structural" | "fraud";
interface ExRule {
  type: string;
  category: ExCat;
  description: string;
  volume: number;
  canAutoResolve: boolean;
  autoResolveThreshold: number;
  autoResolveCap: number;
  escalateTo: string;
  slaHours: number;
  slaUrgency: "critical" | "standard" | "low";
}

type SimOutcome = "auto-resolved" | "escalated" | "hard-stop" | "held";
type StepStatus = "pass" | "fail" | "blocked" | "info";

interface SimStep {
  label: string;
  detail: string;
  status: StepStatus;
  tier?: string;
}

interface SimResult {
  outcome: SimOutcome;
  outcomeLabel: string;
  confidence: number;
  rootCauseConfidence: number;
  rootCause: string;
  escalateTo?: string;
  slaHours?: number;
  steps: SimStep[];
  settingsApplied: string[];
}

interface SimInvoice {
  id: string;
  vendor: string;
  amount: number;
  date: string;
  scenario: string;
  scenarioDetail: string;
  exceptionType: string;
  variancePct?: number;
  varianceAmt?: number;
}

interface Guardrail {
  id: string;
  type: GuardrailType;
  source: GuardrailSource;
  label: string;
  description: string;
  enabled: boolean;
  threshold?: string;
  thresholdUnit?: string;
  editableThreshold?: boolean;
}

function getDefaultGuardrails(agentId: string, agentType: string): Guardrail[] {
  const systemGuardrails: Guardrail[] = [
    { id: "sys-fraud-flag", type: "hard-stop", source: "system", label: "Block on Active Fraud Flag", description: "Never process or advance any invoice where an active fraud flag exists on the vendor, regardless of agent confidence.", enabled: true },
    { id: "sys-sanctioned-vendor", type: "hard-stop", source: "system", label: "Block Sanctioned Vendors", description: "Never process invoices from vendors or countries on enabled sanctions lists. Applies in all processing modes.", enabled: true },
  ];

  const byType: Record<string, Guardrail[]> = {
    matching: [
      { id: "match-closed-po", type: "hard-stop", source: "system", label: "Never Match Against Closed PO", description: "Reject any match attempt against a PO with status Closed, Archived, or Fully Delivered.", enabled: true },
      { id: "match-invoice-age", type: "hard-stop", source: "recommended", label: "Block Invoices Older Than Threshold", description: "Reject invoices where invoice date exceeds the configured age threshold. Prevents processing of stale invoices.", enabled: true, threshold: "180", thresholdUnit: "days", editableThreshold: true },
      { id: "match-duplicate-po", type: "ai-guidance", source: "recommended", label: "Flag Repeated PO Matching", description: "Raise a warning if the same PO number has been fully matched more than once within the lookback window.", enabled: true, threshold: "30", thresholdUnit: "days", editableThreshold: true },
    ],
    coding: [
      { id: "code-inactive-gl", type: "hard-stop", source: "system", label: "Never Assign Inactive GL Account", description: "Never code to a GL account with status Closed, Blocked, or Inactive in the ERP. Prevents posting errors.", enabled: true },
      { id: "code-locked-cc", type: "hard-stop", source: "system", label: "Never Assign Locked Cost Center", description: "Never code to a Cost Center that is locked, closed, or outside its valid date range.", enabled: true },
      { id: "code-no-precedent", type: "hard-stop", source: "recommended", label: "Hold When No Coding Precedent Exists", description: "Route to human review when no historical coding precedent exists for this vendor and expense category combination.", enabled: true },
      { id: "code-deviation", type: "ai-guidance", source: "recommended", label: "Flag Coding Deviations", description: "Raise a warning when suggested coding differs from the coding used on this vendor's last 5 invoices.", enabled: true, threshold: "5", thresholdUnit: "invoices", editableThreshold: true },
    ],
    validation: [
      { id: "val-bank-change", type: "hard-stop", source: "system", label: "Block Unapproved Bank Detail Changes", description: "Never advance an invoice if the vendor's bank details have changed and the change has not received secondary approval.", enabled: true },
      { id: "val-eu-vat", type: "hard-stop", source: "recommended", label: "Reject Invalid EU VAT Numbers", description: "Reject invoices from EU suppliers where the VAT number is missing, malformed, or fails VIES validation.", enabled: true },
      { id: "val-invoice-age", type: "ai-guidance", source: "recommended", label: "Flag Aged Invoices for Review", description: "Flag invoices older than the threshold for special period-end review before processing.", enabled: true, threshold: "90", thresholdUnit: "days", editableThreshold: true },
    ],
    exception: [
      { id: "exc-no-auto-duplicate", type: "hard-stop", source: "system", label: "Never Auto-Resolve Duplicate Exceptions", description: "Duplicate invoice exceptions must always be reviewed and confirmed by a human. Auto-resolution is prohibited regardless of confidence.", enabled: true },
      { id: "exc-no-fraud-resolve", type: "hard-stop", source: "system", label: "Never Auto-Resolve With Active Fraud Flag", description: "Any exception on an invoice where a fraud flag is active must be escalated to AP Manager. Auto-resolution is blocked.", enabled: true },
      { id: "exc-price-variance-cap", type: "hard-stop", source: "recommended", label: "Block Auto-Resolution Above Variance Cap", description: "Never autonomously resolve a price variance exception that exceeds the configured percentage. Route to human regardless of confidence.", enabled: true, threshold: "20", thresholdUnit: "%", editableThreshold: true },
      { id: "exc-high-value", type: "hard-stop", source: "recommended", label: "Escalate High-Value Exceptions", description: "Always escalate exceptions where the disputed amount exceeds the threshold to Finance Director, regardless of agent confidence.", enabled: true, threshold: "50000", thresholdUnit: "$", editableThreshold: true },
      { id: "exc-partial-delivery", type: "ai-guidance", source: "recommended", label: "Recommend Short-Pay for Partial Delivery", description: "When resolving partial delivery exceptions, always recommend short-pay and credit note request before attempting full auto-resolution.", enabled: true },
    ],
    approval: [
      { id: "appr-new-vendor", type: "hard-stop", source: "system", label: "Never Auto-Approve New Vendor Invoices", description: "Auto-approval is prohibited for vendors onboarded within the configured days threshold. Human approval required.", enabled: true, threshold: "30", thresholdUnit: "days", editableThreshold: true },
      { id: "appr-bank-change", type: "hard-stop", source: "system", label: "Never Auto-Approve Unresolved Bank Change", description: "Auto-approval is blocked on any invoice from a vendor with an unresolved bank detail change.", enabled: true },
      { id: "appr-cfo-threshold", type: "hard-stop", source: "recommended", label: "CFO Approval Required Above Threshold", description: "Any single invoice exceeding the configured amount must be escalated to CFO regardless of match status or vendor trust.", enabled: true, threshold: "100000", thresholdUnit: "$", editableThreshold: true },
      { id: "appr-consecutive", type: "ai-guidance", source: "recommended", label: "Flag Consecutive Same-Vendor Approvals", description: "Raise a warning when the same approver has approved more than the threshold number of consecutive invoices from the same vendor.", enabled: true, threshold: "5", thresholdUnit: "approvals", editableThreshold: true },
    ],
    vendor_communications: [
      { id: "vc-no-internal-data", type: "hard-stop", source: "system", label: "Never Share Internal Data With Suppliers", description: "Never include internal approval notes, system comments, user names, or routing details in supplier-facing communications.", enabled: true },
      { id: "vc-verified-email", type: "hard-stop", source: "system", label: "Send Only to Verified Addresses", description: "Never send payment confirmations or financial communications to email addresses not present in the Vendor Master.", enabled: true },
      { id: "vc-formal-disputes", type: "ai-guidance", source: "recommended", label: "Enforce Formal Tone for Disputes", description: "Always use formal tone for dispute and rejection communications, overriding the configured default tone setting.", enabled: true },
    ],
  };

  const byId: Record<string, Guardrail[]> = {
    "pretrained-epo": [
      { id: "epo-fraud-vendor", type: "hard-stop", source: "system", label: "Block Discount Capture for Flagged Vendors", description: "Never capture an early payment discount on a vendor with an active fraud or integrity flag.", enabled: true },
      { id: "epo-cash-reserve", type: "hard-stop", source: "recommended", label: "Enforce Cash Reserve Before Discount Capture", description: "Never capture early payment discounts when available cash is below the configured reserve threshold.", enabled: true },
      { id: "epo-large-discount", type: "ai-guidance", source: "recommended", label: "Notify Before Large Discount Capture", description: "Notify AP Manager before autonomously capturing any single discount exceeding the configured value.", enabled: true, threshold: "5000", thresholdUnit: "$", editableThreshold: true },
    ],
    "pretrained-accruals": [
      { id: "acc-controller-notify", type: "hard-stop", source: "system", label: "Require Controller Notification Before Auto-Post", description: "Never auto-post accruals to ERP without sending a summary to the Financial Controller and receiving acknowledgement.", enabled: true },
      { id: "acc-active-invoice", type: "hard-stop", source: "system", label: "Block Accruals for Active Invoices", description: "Never generate an accrual for an invoice already in active processing in the AP pipeline.", enabled: true },
      { id: "acc-reversal", type: "hard-stop", source: "recommended", label: "Always Include Reversal Entry", description: "Always generate and attach an auto-reversal journal entry when posting accruals, regardless of posting mode setting.", enabled: true },
    ],
    "pretrained-supplier-integrity": [
      { id: "si-bank-suspend", type: "hard-stop", source: "system", label: "Suspend Payment on Bank Detail Change", description: "Immediately suspend all pending payments to a vendor when a bank detail change is detected. Do not release until change is approved.", enabled: true },
      { id: "si-sanctions-required", type: "hard-stop", source: "system", label: "Sanctions Screening Mandatory for Onboarding", description: "Never complete new supplier onboarding without running all configured sanctions list checks. Partial screening is insufficient.", enabled: true },
      { id: "si-segregation", type: "hard-stop", source: "system", label: "Always Escalate Segregation of Duties Violations", description: "Immediately flag and escalate when the same user created the supplier record and approved an invoice from that supplier.", enabled: true },
      { id: "si-employee-address", type: "hard-stop", source: "recommended", label: "Block if Supplier Address Matches Employee Address", description: "Flag and block payment if a supplier's registered address matches any known internal employee address in HR records.", enabled: true },
    ],
  };

  const typeSpecific = byType[agentType] ?? [];
  const idSpecific = byId[agentId] ?? [];
  const specific = idSpecific.length > 0 ? idSpecific : typeSpecific;

  return [...systemGuardrails, ...specific];
}

function GuardrailRow({ guardrail, onToggle, onThresholdEdit, onDelete, locked, editingThresholdId, editingThresholdValue, onThresholdSave, onThresholdChange }: {
  guardrail: Guardrail;
  onToggle: (id: string) => void;
  onThresholdEdit: (id: string, val: string) => void;
  onDelete?: (id: string) => void;
  locked: boolean;
  editingThresholdId: string | null;
  editingThresholdValue: string;
  onThresholdSave: (id: string, val: string) => void;
  onThresholdChange: (val: string) => void;
}) {
  const isHardStop = guardrail.type === "hard-stop";
  const isEditingThreshold = editingThresholdId === guardrail.id;

  return (
    <div
      className={`rounded-lg border overflow-hidden transition-all ${!guardrail.enabled ? "opacity-50" : ""} ${isHardStop ? "border-rose-200 dark:border-rose-800/60" : "border-amber-200 dark:border-amber-800/60"}`}
      data-testid={`guardrail-row-${guardrail.id}`}
    >
      <div className={`flex items-start gap-3 p-3 ${isHardStop ? "bg-rose-50/50 dark:bg-rose-950/10" : "bg-amber-50/50 dark:bg-amber-950/10"}`}>
        <div className={`w-1 rounded-full self-stretch flex-shrink-0 ${isHardStop ? "bg-rose-500" : "bg-amber-500"}`} />
        {isHardStop
          ? <ShieldAlert className="h-4 w-4 text-rose-600 flex-shrink-0 mt-0.5" />
          : <ShieldCheck className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
        }
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-xs font-semibold">{guardrail.label}</p>
                <span className={`text-[9px] px-1.5 py-0.5 rounded font-medium ${isHardStop ? "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-400" : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400"}`}>
                  {isHardStop ? "HARD STOP" : "AI GUIDANCE"}
                </span>
                {locked && <Lock className="h-2.5 w-2.5 text-muted-foreground" />}
              </div>
              <p className="text-[10px] text-muted-foreground mt-0.5 leading-relaxed">{guardrail.description}</p>
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              {onDelete && (
                <Button variant="ghost" size="icon" className="h-6 w-6 hover:text-destructive" onClick={() => onDelete(guardrail.id)} data-testid={`button-delete-${guardrail.id}`}>
                  <X className="h-3 w-3" />
                </Button>
              )}
              {!locked && (
                <Switch checked={guardrail.enabled} onCheckedChange={() => onToggle(guardrail.id)} className="scale-75" data-testid={`switch-guardrail-${guardrail.id}`} />
              )}
              {locked && (
                <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                  <Lock className="h-2.5 w-2.5" />
                  Always on
                </span>
              )}
            </div>
          </div>
          {guardrail.threshold && guardrail.editableThreshold && !locked && (
            <div className="flex items-center gap-2 pt-1">
              <span className="text-[10px] text-muted-foreground">Threshold:</span>
              {isEditingThreshold ? (
                <div className="flex items-center gap-1.5">
                  <Input value={editingThresholdValue} onChange={(e) => onThresholdChange(e.target.value)} className="h-6 w-20 text-xs px-2" autoFocus data-testid={`input-threshold-${guardrail.id}`} />
                  <span className="text-[10px] text-muted-foreground">{guardrail.thresholdUnit}</span>
                  <Button size="sm" variant="outline" className="h-6 text-[10px] px-2" onClick={() => onThresholdSave(guardrail.id, editingThresholdValue)} data-testid={`button-save-threshold-${guardrail.id}`}>Save</Button>
                </div>
              ) : (
                <button
                  className={`flex items-center gap-1 text-[10px] font-mono font-medium px-2 py-0.5 rounded border hover:border-primary/50 transition-colors ${isHardStop ? "bg-rose-100/50 border-rose-200 text-rose-700 dark:bg-rose-900/20 dark:border-rose-800 dark:text-rose-400" : "bg-amber-100/50 border-amber-200 text-amber-700 dark:bg-amber-900/20 dark:border-amber-800 dark:text-amber-400"}`}
                  onClick={() => onThresholdEdit(guardrail.id, guardrail.threshold!)}
                  data-testid={`button-edit-threshold-${guardrail.id}`}
                >
                  <Pencil className="h-2.5 w-2.5" />
                  {guardrail.thresholdUnit === "$" ? `$${Number(guardrail.threshold).toLocaleString()}` : `${guardrail.threshold}${guardrail.thresholdUnit}`}
                </button>
              )}
            </div>
          )}
          {guardrail.threshold && (!guardrail.editableThreshold || locked) && (
            <div className="flex items-center gap-1 pt-1">
              <span className="text-[10px] text-muted-foreground">Threshold:</span>
              <span className={`text-[10px] font-mono font-medium px-1.5 py-0.5 rounded ${isHardStop ? "bg-rose-100/50 text-rose-700 dark:bg-rose-900/20 dark:text-rose-400" : "bg-amber-100/50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400"}`}>
                {guardrail.thresholdUnit === "$" ? `$${Number(guardrail.threshold).toLocaleString()}` : `${guardrail.threshold}${guardrail.thresholdUnit}`}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const agentSkills: Record<AgentType, { name: string; icon: React.ComponentType<{ className?: string }> }[]> = {
  matching: [
    { name: "Semantic Matching", icon: Brain },
    { name: "Multi-way Comparison", icon: Link2 },
    { name: "Fuzzy Logic", icon: Sparkles },
    { name: "Tolerance Analysis", icon: Target },
  ],
  validation: [
    { name: "Duplicate Detection", icon: FileCheck },
    { name: "Compliance Check", icon: Shield },
    { name: "Data Integrity", icon: CheckCircle },
    { name: "Pattern Recognition", icon: Eye },
  ],
  exception: [
    { name: "Root Cause Analysis", icon: FlaskConical },
    { name: "Auto-Resolution", icon: Zap },
    { name: "Smart Routing", icon: ArrowRight },
    { name: "Priority Scoring", icon: Gauge },
  ],
  coding: [
    { name: "Historical Learning", icon: History },
    { name: "Context Analysis", icon: Brain },
    { name: "Multi-Code Prediction", icon: TrendingUp },
    { name: "Confidence Scoring", icon: Target },
  ],
  vendor_communications: [
    { name: "Natural Language", icon: MessageSquare },
    { name: "Template Optimization", icon: FileText },
    { name: "Response Tracking", icon: Clock },
    { name: "Sentiment Analysis", icon: Eye },
  ],
  approval: [
    { name: "Delegation Logic", icon: Users },
    { name: "Hierarchical Routing", icon: Building2 },
    { name: "SLA Monitoring", icon: Clock },
    { name: "Risk Assessment", icon: Shield },
  ],
};

const agentTypeConfig: Record<AgentType, { label: string; icon: React.ComponentType<{ className?: string }>; color: string; description: string }> = {
  matching: { 
    label: "Matching Agent", 
    icon: Link2, 
    color: "text-blue-600 bg-blue-100 dark:bg-blue-900/30",
    description: "Automatically matches invoices with purchase orders, goods receipts, and contracts"
  },
  validation: { 
    label: "Validation Agent", 
    icon: FileCheck, 
    color: "text-indigo-600 bg-indigo-100 dark:bg-indigo-900/30",
    description: "Validates invoice data against business rules, compliance requirements, and historical patterns"
  },
  exception: { 
    label: "Exception Handling Agent", 
    icon: AlertTriangle, 
    color: "text-amber-600 bg-amber-100 dark:bg-amber-900/30",
    description: "Intelligently routes and resolves invoice exceptions using AI-driven decision making"
  },
  coding: { 
    label: "Coding Agent", 
    icon: Brain, 
    color: "text-purple-600 bg-purple-100 dark:bg-purple-900/30",
    description: "Automatically assigns GL codes, cost centers, and tax codes based on invoice content"
  },
  vendor_communications: { 
    label: "Vendor Communications Agent", 
    icon: MessageSquare, 
    color: "text-cyan-600 bg-cyan-100 dark:bg-cyan-900/30",
    description: "Manages automated vendor correspondence for clarifications, disputes, and status updates"
  },
  approval: { 
    label: "Approval Agent", 
    icon: Shield, 
    color: "text-rose-600 bg-rose-100 dark:bg-rose-900/30",
    description: "Orchestrates multi-level approval workflows with intelligent routing and escalation"
  },
};

const pipelineAgents: AgentConfig[] = [
  {
    id: "pipeline-ingestion",
    name: "Ingestion Quality Agent",
    type: "validation",
    tier: "pipeline",
    description: "Validates completeness, normalizes formats (dates, amounts, currencies, PO patterns), and scores data quality on every record received from Alevate Capture before downstream processing begins.",
    status: "active",
    confidenceThreshold: 95,
    autoExecute: true,
    executionsToday: 997,
    successRate: 98.6,
    todayMetric: 997,
    todayMetricLabel: "records validated",
    isPreTrained: true,
    version: "v2.3",
    lastHeartbeat: "1s ago",
    rules: [],
    rulesCount: 0,
    createdAt: "2024-01-01",
    lastModified: "2024-01-01",
  },
  {
    id: "pipeline-master-data",
    name: "Master Data Enrichment Agent",
    type: "matching",
    tier: "pipeline",
    description: "Resolves vendor identity against Vendor Master, validates PO references, enriches with payment terms, GL accounts, cost centers, and tax codes from ERP master data imports.",
    status: "active",
    confidenceThreshold: 95,
    autoExecute: true,
    executionsToday: 989,
    successRate: 98.7,
    todayMetric: 989,
    todayMetricLabel: "records enriched",
    isPreTrained: true,
    version: "v2.8",
    lastHeartbeat: "1s ago",
    rules: [],
    rulesCount: 0,
    createdAt: "2024-01-01",
    lastModified: "2024-01-01",
  },
  {
    id: "pipeline-fraud",
    name: "Duplicate & Fraud Detection Agent",
    type: "validation",
    tier: "pipeline",
    description: "Real-time duplicate screening across all entities and behavioral fraud detection — new bank accounts, unusual amounts, off-hours submissions, and vendor impersonation patterns.",
    status: "active",
    confidenceThreshold: 98,
    autoExecute: true,
    executionsToday: 997,
    successRate: 99.8,
    todayMetric: 14,
    todayMetricLabel: "threats blocked",
    isPreTrained: true,
    version: "v4.0",
    lastHeartbeat: "3s ago",
    rules: [],
    rulesCount: 0,
    createdAt: "2024-01-01",
    lastModified: "2024-01-01",
  },
  {
    id: "pipeline-tax",
    name: "Tax Intelligence Agent",
    type: "validation",
    tier: "pipeline",
    description: "Validates and calculates VAT, WHT, and cross-border tax obligations using imported ERP tax codes, supplier country, and transaction type rules.",
    status: "active",
    confidenceThreshold: 96,
    autoExecute: true,
    executionsToday: 843,
    successRate: 99.4,
    todayMetric: 843,
    todayMetricLabel: "tax validations",
    isPreTrained: true,
    version: "v2.5",
    lastHeartbeat: "4s ago",
    rules: [],
    rulesCount: 0,
    createdAt: "2024-01-01",
    lastModified: "2024-01-01",
  },
  {
    id: "pipeline-erp-posting",
    name: "ERP Posting Agent",
    type: "validation",
    tier: "pipeline",
    description: "Assembles the final approved invoice payload and posts to the customer's ERP via pre-built connectors (SAP S/4HANA Public Cloud or Microsoft Dynamics 365 Business Central). Confirms posting success and handles retry on failure.",
    status: "active",
    confidenceThreshold: 99,
    autoExecute: true,
    executionsToday: 831,
    successRate: 99.9,
    todayMetric: 831,
    todayMetricLabel: "invoices posted",
    isPreTrained: true,
    version: "v3.2",
    lastHeartbeat: "12s ago",
    syncStatus: "healthy",
    rules: [],
    rulesCount: 0,
    createdAt: "2024-01-01",
    lastModified: "2024-01-01",
  },
  {
    id: "pipeline-erp-sync",
    name: "ERP Sync Monitor Agent",
    type: "validation",
    tier: "pipeline",
    description: "Monitors scheduled master data sync jobs (Vendor Master, POs, GL Accounts, Tax Codes, Cost Centers). Flags stale data and surfaces warnings on invoice records referencing unsynced master data.",
    status: "active",
    confidenceThreshold: 99,
    autoExecute: true,
    executionsToday: 6,
    successRate: 100,
    todayMetric: 6,
    todayMetricLabel: "sync jobs monitored",
    isPreTrained: true,
    version: "v1.5",
    lastHeartbeat: "8m ago",
    syncStatus: "healthy",
    rules: [],
    rulesCount: 0,
    createdAt: "2024-01-01",
    lastModified: "2024-01-01",
  },
];

const preTrainedAgents: AgentConfig[] = [
  {
    id: "pretrained-matching",
    name: "Matching Specialist",
    type: "matching",
    tier: "specialist",
    description: "Pre-trained on 50,000+ enterprise invoices. Handles 2-way, 3-way, and 4-way matching with intelligent tolerance management.",
    status: "active",
    confidenceThreshold: 90,
    autoExecute: true,
    createdAt: "2024-01-01",
    lastModified: "2024-01-15",
    rulesCount: 5,
    rules: [
      { id: "pt-m1", name: "Standard tolerance match", description: "Auto-match within 2% price and 5% quantity tolerance", conditionField: "price_variance", conditionOperator: "less_than", conditionValue: "2%", actionType: "auto_match", actionValue: "", isActive: true, category: "ai_guidance", isSystem: true },
      { id: "pt-m2", name: "Strict new vendor match", description: "Require exact match for new vendors", conditionField: "vendor_status", conditionOperator: "equals", conditionValue: "new", actionType: "require_exact_match", actionValue: "", isActive: true, category: "hard_stop", isSystem: true },
      { id: "pt-m3", name: "Block sanctioned vendors", description: "Block all invoices from sanctioned or blacklisted vendors", conditionField: "vendor_status", conditionOperator: "equals", conditionValue: "sanctioned", actionType: "block_invoice", actionValue: "", isActive: true, category: "hard_stop", isSystem: true },
    ],
    executionsToday: 245,
    successRate: 97.8,
    todayMetric: 245,
    todayMetricLabel: "matches",
    isPreTrained: true,
    naturalLanguageDirective: "Be aggressive with matching for low-value invoices (<$50) but extremely strict with new vendors. Prioritize preventing duplicate payments over speed.",
    knowledge: { learnFromHistory: true, historyMonths: 12, excludeVoidedInvoices: true, excludedVendors: [], autoLearnFromCorrections: true, feedbackLoopEnabled: true },
    version: "v2.4",
    corePersona: "I am an expert Matching Agent trained on AP best practices from 50,000+ enterprise invoices. I prioritize accuracy over speed and am especially vigilant about preventing duplicate payments. I understand 2-way, 3-way, and 4-way matching scenarios and intelligently apply tolerance thresholds based on vendor history and invoice characteristics.",
  },
  {
    id: "pretrained-coding",
    name: "Auto Coder",
    type: "coding",
    tier: "specialist",
    description: "Pre-trained on enterprise chart of accounts. Learns from historical coding patterns and user corrections.",
    status: "active",
    confidenceThreshold: 88,
    autoExecute: true,
    createdAt: "2024-01-01",
    lastModified: "2024-01-14",
    rulesCount: 4,
    rules: [
      { id: "pt-c1", name: "IT Equipment default", description: "Assign GL-5100 for IT equipment categories", conditionField: "category", conditionOperator: "equals", conditionValue: "IT Equipment", actionType: "assign_gl", actionValue: "5100", isActive: true, category: "ai_guidance", isSystem: true },
      { id: "pt-c2", name: "High-value CapEx review", description: "Force review for capital expenditures over $25,000", conditionField: "invoice_amount", conditionOperator: "greater_than", conditionValue: "25000", actionType: "force_review", actionValue: "", isActive: true, category: "ai_guidance", isSystem: true },
      { id: "pt-c3", name: "Block unrecognized codes", description: "Block invoices with unrecognized GL codes", conditionField: "gl_status", conditionOperator: "equals", conditionValue: "unrecognized", actionType: "block_invoice", actionValue: "", isActive: true, category: "hard_stop", isSystem: true },
    ],
    executionsToday: 189,
    successRate: 96.2,
    todayMetric: 189,
    todayMetricLabel: "codes assigned",
    isPreTrained: true,
    naturalLanguageDirective: "Prioritize historical patterns over vendor defaults. When uncertain, suggest top 3 options rather than auto-coding. Always flag unusual spending patterns.",
    knowledge: { learnFromHistory: true, historyMonths: 24, excludeVoidedInvoices: true, excludedVendors: ["Misc One-Time Vendor"], autoLearnFromCorrections: true, feedbackLoopEnabled: true },
    version: "v2.3",
    corePersona: "I am an expert GL Coding Agent trained on enterprise chart of accounts and historical coding patterns. I prioritize accuracy and consistency, learning from user corrections to improve over time. I understand cost center hierarchies and can predict appropriate codes based on invoice content and vendor history.",
  },
  {
    id: "pretrained-validation",
    name: "Compliance Validator",
    type: "validation",
    tier: "specialist",
    description: "Pre-trained for global compliance. Validates VAT, tax codes, bank details, and regulatory requirements across 50+ countries.",
    status: "active",
    confidenceThreshold: 95,
    autoExecute: true,
    createdAt: "2024-01-01",
    lastModified: "2024-01-13",
    rulesCount: 8,
    rules: [
      { id: "pt-v1", name: "Block invalid VAT", description: "Block invoices with invalid VAT numbers", conditionField: "vat_status", conditionOperator: "equals", conditionValue: "invalid", actionType: "block_invoice", actionValue: "", isActive: true, category: "hard_stop", isSystem: true },
      { id: "pt-v2", name: "Duplicate check", description: "Flag potential duplicates for review", conditionField: "duplicate_score", conditionOperator: "greater_than", conditionValue: "80", actionType: "force_review", actionValue: "", isActive: true, category: "ai_guidance", isSystem: true },
      { id: "pt-v3", name: "Block sanctioned regions", description: "Block invoices from sanctioned countries", conditionField: "vendor_country", conditionOperator: "equals", conditionValue: "sanctioned", actionType: "block_invoice", actionValue: "", isActive: true, category: "hard_stop", isSystem: true },
    ],
    executionsToday: 312,
    successRate: 99.4,
    todayMetric: 312,
    todayMetricLabel: "validated",
    isPreTrained: true,
    naturalLanguageDirective: "Never auto-approve invoices with compliance flags. Flag any invoice from sanctioned regions immediately. Validate all tax calculations for invoices over $10,000.",
    knowledge: { learnFromHistory: true, historyMonths: 12, excludeVoidedInvoices: true, excludedVendors: [], autoLearnFromCorrections: true, feedbackLoopEnabled: false },
    version: "v2.5",
    corePersona: "I am an expert Compliance Validation Agent trained on global regulatory requirements across 50+ countries. I prioritize compliance and risk mitigation above all else. I understand VAT regulations, tax codes, bank validation, and anti-fraud measures. I never compromise on compliance, even at the cost of processing speed.",
  },
  {
    id: "pretrained-exception",
    name: "Exception Resolver",
    type: "exception",
    tier: "specialist",
    description: "Pre-trained on exception resolution patterns. Auto-resolves common exceptions and intelligently routes complex cases.",
    status: "active",
    confidenceThreshold: 82,
    autoExecute: true,
    createdAt: "2024-01-01",
    lastModified: "2024-01-12",
    rulesCount: 6,
    rules: [
      { id: "pt-e1", name: "Auto-resolve minor variance", description: "Auto-resolve price variances under $10", conditionField: "variance_amount", conditionOperator: "less_than", conditionValue: "10", actionType: "auto_resolve", actionValue: "", isActive: true, category: "ai_guidance", isSystem: true },
      { id: "pt-e2", name: "Escalate large discrepancies", description: "Escalate variances over $5000 to finance", conditionField: "variance_amount", conditionOperator: "greater_than", conditionValue: "5000", actionType: "escalate", actionValue: "Finance Director", isActive: true, category: "hard_stop", isSystem: true },
      { id: "pt-e3", name: "Priority aging exceptions", description: "Prioritize exceptions older than 7 days", conditionField: "days_aging", conditionOperator: "greater_than", conditionValue: "7", actionType: "set_priority_high", actionValue: "", isActive: true, category: "ai_guidance", isSystem: true },
    ],
    executionsToday: 67,
    successRate: 91.3,
    todayMetric: 67,
    todayMetricLabel: "resolved",
    isPreTrained: true,
    naturalLanguageDirective: "Be conservative with auto-resolution. When in doubt, escalate. Prioritize resolution speed for aging exceptions over 7 days.",
    knowledge: { learnFromHistory: true, historyMonths: 6, excludeVoidedInvoices: true, excludedVendors: [], autoLearnFromCorrections: true, feedbackLoopEnabled: true },
    version: "v2.2",
    corePersona: "I am an expert Exception Resolution Agent trained on thousands of exception patterns and resolution workflows. I balance speed with accuracy, auto-resolving simple exceptions while intelligently routing complex cases to the right people. I learn from past resolutions to improve over time.",
  },
  {
    id: "pretrained-vendor",
    name: "Supplier Communications",
    type: "vendor_communications",
    tier: "specialist",
    description: "Pre-trained on vendor communication patterns. Drafts professional correspondence and tracks response rates.",
    status: "active",
    confidenceThreshold: 85,
    autoExecute: true,
    createdAt: "2024-01-01",
    lastModified: "2024-01-11",
    rulesCount: 4,
    rules: [
      { id: "pt-vc1", name: "Auto-send reminders", description: "Send reminder after 3 days of no response", conditionField: "days_pending", conditionOperator: "greater_than", conditionValue: "3", actionType: "send_reminder", actionValue: "", isActive: true, category: "ai_guidance", isSystem: true },
      { id: "pt-vc2", name: "Escalate no response", description: "Escalate to AP manager after 10 days", conditionField: "days_pending", conditionOperator: "greater_than", conditionValue: "10", actionType: "escalate", actionValue: "AP Manager", isActive: true, category: "hard_stop", isSystem: true },
      { id: "pt-vc3", name: "Limit reminder attempts", description: "Stop reminders after 3 attempts", conditionField: "reminder_count", conditionOperator: "greater_than", conditionValue: "3", actionType: "stop_reminders", actionValue: "", isActive: true, category: "ai_guidance", isSystem: true },
    ],
    executionsToday: 28,
    successRate: 88.5,
    todayMetric: 28,
    todayMetricLabel: "messages sent",
    isPreTrained: true,
    naturalLanguageDirective: "Maintain professional tone. Limit to 3 reminder attempts. Escalate to AP manager if no response after 10 days.",
    knowledge: { learnFromHistory: true, historyMonths: 12, excludeVoidedInvoices: false, excludedVendors: [], autoLearnFromCorrections: true, feedbackLoopEnabled: true },
    version: "v2.1",
    corePersona: "I am an expert Vendor Communications Agent trained on professional correspondence patterns. I maintain courteous yet firm communication with vendors, tracking response rates and escalating appropriately. I understand vendor relationships and tailor my tone based on vendor history and importance.",
  },
  {
    id: "pretrained-approval",
    name: "Approval Orchestrator",
    type: "approval",
    tier: "specialist",
    description: "Autonomously approves invoices matching high-confidence historical patterns and trusted vendor profiles. For invoices requiring human sign-off, intelligently routes to the right approver based on amount, cost center ownership, delegation rules, and SLA urgency.",
    status: "active",
    confidenceThreshold: 92,
    autoExecute: true,
    createdAt: "2024-01-01",
    lastModified: "2024-01-10",
    rulesCount: 5,
    rules: [
      { id: "pt-a1", name: "CFO approval threshold", description: "Require CFO approval for amounts over $50,000", conditionField: "invoice_amount", conditionOperator: "greater_than", conditionValue: "50000", actionType: "require_approval", actionValue: "CFO", isActive: true, category: "hard_stop", isSystem: true },
      { id: "pt-a2", name: "Auto-approve recurring", description: "Auto-approve recurring utility invoices under $1000", conditionField: "vendor_type", conditionOperator: "equals", conditionValue: "utility", actionType: "auto_approve", actionValue: "", isActive: true, category: "ai_guidance", isSystem: true },
      { id: "pt-a3", name: "OOO escalation", description: "Auto-escalate if approver is out of office for 48+ hours", conditionField: "approver_status", conditionOperator: "equals", conditionValue: "ooo_48h", actionType: "escalate", actionValue: "", isActive: true, category: "ai_guidance", isSystem: true },
    ],
    executionsToday: 156,
    successRate: 98.1,
    todayMetric: 156,
    todayMetricLabel: "routed",
    isPreTrained: true,
    naturalLanguageDirective: "Never skip approval levels. Auto-escalate if approver is OOO for more than 48 hours. Prioritize invoices with early payment discounts.",
    knowledge: { learnFromHistory: true, historyMonths: 12, excludeVoidedInvoices: true, excludedVendors: [], autoLearnFromCorrections: true, feedbackLoopEnabled: true },
    version: "v2.4",
    corePersona: "I am an expert Approval Routing Agent trained on enterprise approval hierarchies and delegation patterns. I ensure compliance with approval authority limits while optimizing for speed. I understand organizational structures, vacation handling, and early payment discount opportunities.",
  },
  {
    id: "pretrained-epo",
    name: "Early Payment Optimizer",
    type: "approval" as AgentType,
    tier: "specialist" as const,
    description: "Identifies early payment discount windows and auto-prioritizes eligible invoices. Captures 2/10 Net 30 and dynamic discounting opportunities before expiry.",
    status: "active" as const,
    confidenceThreshold: 88,
    autoExecute: true,
    executionsToday: 23,
    successRate: 94.2,
    todayMetric: 23,
    todayMetricLabel: "discounts captured",
    isPreTrained: true,
    version: "v1.4",
    corePersona: "I am an Early Payment Optimization Agent trained on cash flow patterns and payment term structures. I identify discount windows, validate eligibility, and prioritize payments to maximize savings. I understand Net 10, 2/10 Net 30, and dynamic discounting structures.",
    naturalLanguageDirective: "",
    knowledge: { learnFromHistory: true, historyMonths: 12, excludeVoidedInvoices: true, excludedVendors: [], autoLearnFromCorrections: true, feedbackLoopEnabled: true },
    rules: [],
    rulesCount: 0,
    createdAt: "2024-01-01",
    lastModified: "2024-01-15",
  },
  {
    id: "pretrained-accruals",
    name: "Accruals & Period-End",
    type: "coding" as AgentType,
    tier: "specialist" as const,
    description: "Auto-generates month-end accrual suggestions for uninvoiced GRs and known recurring spend patterns. Reduces manual period-end workload by up to 80%.",
    status: "active" as const,
    confidenceThreshold: 85,
    autoExecute: false,
    executionsToday: 8,
    successRate: 96.5,
    todayMetric: 8,
    todayMetricLabel: "accruals suggested",
    isPreTrained: true,
    version: "v1.2",
    corePersona: "I am an Accruals Agent trained on period-end closing patterns. I analyze open GRs without invoices, recurring vendor patterns, and historical accrual data to generate accurate month-end journal entries.",
    naturalLanguageDirective: "",
    knowledge: { learnFromHistory: true, historyMonths: 24, excludeVoidedInvoices: true, excludedVendors: [], autoLearnFromCorrections: true, feedbackLoopEnabled: true },
    rules: [],
    rulesCount: 0,
    createdAt: "2024-01-01",
    lastModified: "2024-01-15",
  },
  {
    id: "pretrained-supplier-integrity",
    name: "Supplier Integrity",
    type: "validation" as AgentType,
    tier: "specialist" as const,
    description: "Validates bank account changes against known patterns, flags new supplier onboarding anomalies, detects vendor impersonation, and reconciles supplier statements to prevent payment fraud.",
    status: "active" as const,
    confidenceThreshold: 96,
    autoExecute: true,
    executionsToday: 12,
    successRate: 99.1,
    todayMetric: 12,
    todayMetricLabel: "integrity checks",
    isPreTrained: true,
    version: "v1.0",
    corePersona: "I am a Supplier Integrity Agent trained on fraud patterns and supplier lifecycle events. I am especially vigilant about bank account changes, new supplier registration anomalies, and behavioral deviations from established vendor patterns.",
    naturalLanguageDirective: "",
    knowledge: { learnFromHistory: true, historyMonths: 24, excludeVoidedInvoices: true, excludedVendors: [], autoLearnFromCorrections: true, feedbackLoopEnabled: true },
    rules: [],
    rulesCount: 0,
    createdAt: "2024-01-01",
    lastModified: "2024-01-15",
  },
];

const guardrailTemplates = [
  {
    id: "sanctioned-vendor",
    name: "Sanctioned Vendor Block",
    description: "Blocks all invoices from sanctioned or blacklisted vendors",
    category: "hard_stop" as const,
    rules: [
      { conditionField: "vendor_status", conditionOperator: "equals", conditionValue: "sanctioned", actionType: "block_invoice" },
    ],
  },
  {
    id: "high-value-capex",
    name: "High-Value CapEx Review",
    description: "Forces human review for capital expenditures over $25,000",
    category: "ai_guidance" as const,
    rules: [
      { conditionField: "invoice_amount", conditionOperator: "greater_than", conditionValue: "25000", actionType: "force_review" },
    ],
  },
  {
    id: "new-vendor-strict",
    name: "New Vendor Strict Mode",
    description: "Sets confidence to 0% for new vendors, requiring manual review",
    category: "ai_guidance" as const,
    rules: [
      { conditionField: "vendor_status", conditionOperator: "equals", conditionValue: "new", actionType: "set_confidence_zero" },
    ],
  },
  {
    id: "duplicate-block",
    name: "Duplicate Payment Prevention",
    description: "Blocks invoices with high duplicate probability",
    category: "hard_stop" as const,
    rules: [
      { conditionField: "duplicate_score", conditionOperator: "greater_than", conditionValue: "90", actionType: "block_invoice" },
    ],
  },
  {
    id: "weekend-hold",
    name: "Weekend Processing Hold",
    description: "Holds all auto-approvals during weekends for Monday review",
    category: "ai_guidance" as const,
    rules: [
      { conditionField: "day_of_week", conditionOperator: "equals", conditionValue: "weekend", actionType: "force_review" },
    ],
  },
];

const mockSimulationInvoices: SimInvoice[] = [
  {
    id: "INV-2024-001",
    vendor: "Acme Corp",
    amount: 12500,
    date: "2024-01-15",
    scenario: "Price variance within threshold",
    scenarioDetail: "Invoice price 3% above PO \u00b7 $375 difference",
    exceptionType: "Price Variance",
    variancePct: 3.0,
    varianceAmt: 375,
  },
  {
    id: "INV-2024-002",
    vendor: "Global Services",
    amount: 67500,
    date: "2024-01-11",
    scenario: "Price variance exceeds threshold",
    scenarioDetail: "Invoice price 18% above PO \u00b7 $12,150 difference",
    exceptionType: "Price Variance",
    variancePct: 18.0,
    varianceAmt: 12150,
  },
  {
    id: "INV-2024-003",
    vendor: "New Vendor LLC",
    amount: 8900,
    date: "2024-01-13",
    scenario: "Missing PO reference",
    scenarioDetail: "Invoice submitted with no matching PO in system",
    exceptionType: "Missing PO",
  },
  {
    id: "INV-2024-004",
    vendor: "Tech Solutions",
    amount: 4500,
    date: "2024-01-14",
    scenario: "Duplicate invoice detected",
    scenarioDetail: "Matches INV-2024-0089 submitted 3 days ago",
    exceptionType: "Duplicate Invoice",
  },
  {
    id: "INV-2024-005",
    vendor: "Office Supplies Inc",
    amount: 2340,
    date: "2024-01-12",
    scenario: "Root cause ambiguous",
    scenarioDetail: "Price variance 1.8% but cause unidentifiable",
    exceptionType: "Price Variance",
    variancePct: 1.8,
    varianceAmt: 42,
  },
];

const mockAgents: AgentConfig[] = [
  {
    id: "agent-1",
    name: "Automated Invoice Processing",
    type: "matching",
    tier: "custom",
    description: "OCR extraction, data validation, and field mapping with 98% accuracy",
    status: "active",
    confidenceThreshold: 85,
    autoExecute: true,
    createdAt: "2024-01-10",
    lastModified: "2024-01-15",
    rulesCount: 2,
    rules: [
      { id: "r1", name: "Match PO amounts", description: "Match invoices where PO amount matches within 2% tolerance", conditionField: "invoice_amount", conditionOperator: "within_tolerance", conditionValue: "2%", actionType: "auto_match", actionValue: "", isActive: true, category: "ai_guidance" },
      { id: "r2", name: "Verify vendor", description: "Only process invoices from verified vendors", conditionField: "vendor_status", conditionOperator: "equals", conditionValue: "verified", actionType: "proceed", actionValue: "", isActive: true, category: "ai_guidance" }
    ],
    executionsToday: 124,
    successRate: 98.0,
    todayMetric: 124,
    todayMetricLabel: "invoices",
  },
];

const PIPELINE_STAGES = [
  { num: 1, label: "Capture", agent: "AI Capture", role: "Document Ingestion", bg: "bg-slate-400", tip: "Invoices are received and extracted by AI Capture (OCR, PDF, XML, EDI). This step happens outside Alevate AP." },
  { num: 2, label: "Cleanse & Validate", agent: "Ingestion Quality", role: "Data Quality", bg: "bg-blue-500", tip: "Ingestion Quality Agent validates completeness, normalizes dates, amounts, and PO formats, and scores overall data quality before processing begins." },
  { num: 3, label: "Enrich", agent: "Master Data", role: "Data Enrichment", bg: "bg-indigo-500", tip: "Master Data Enrichment Agent resolves vendor identity against the Vendor Master and attaches PO-linked data — cost centers, payment terms, and currency — from your ERP master data imports." },
  { num: 4, label: "Screen", agent: "Fraud Detector", role: "Fraud Prevention", bg: "bg-red-500", tip: "Duplicate & Fraud Detection Agent screens every invoice for behavioral fraud signals — new bank accounts, unusual amounts, off-hours submissions, vendor impersonation." },
  { num: 5, label: "Tax Check", agent: "Tax Intelligence", role: "Tax Compliance", bg: "bg-amber-500", tip: "Tax Intelligence Agent validates VAT, WHT, and cross-border tax obligations using your ERP tax codes and supplier country rules." },
  { num: 6, label: "Match", agent: "Matching Specialist", role: "PO Matching", bg: "bg-violet-500", tip: "Matching Specialist performs 2-way, 3-way, or 4-way matching against PO, Goods Receipt, and contract within your configured tolerance limits." },
  { num: 7, label: "Code", agent: "GL Auto-Coder", role: "GL Coding", bg: "bg-purple-500", tip: "Auto Coder uses AI and historical patterns to predict and assign GL accounts, Cost Centers, Profit Centers, WBS elements, RE-FX codes, and Project codes." },
  { num: 8, label: "Validate", agent: "Tax & Reg.", role: "Regulatory Validation", bg: "bg-pink-500", tip: "Tax & Regulatory Validation runs on the fully coded invoice. Validates VAT calculations, WHT rates, jurisdiction-specific tax codes, and mandatory regulatory fields." },
  { num: 9, label: "Resolve", agent: "Exception Resolver", role: "Exception Management", bg: "bg-orange-500", tip: "Exception Resolver identifies root causes, auto-resolves common exceptions, and routes complex cases to the right human with AI-generated recommendations." },
  { num: 10, label: "Approve", agent: "Approval", role: "Approval Workflow", bg: "bg-emerald-500", tip: "Approval Orchestrator auto-approves invoices matching trusted historical patterns, or routes to the right approver based on amount thresholds." },
  { num: 11, label: "Post to ERP", agent: "ERP Posting", role: "ERP Integration", bg: "bg-slate-500", tip: "ERP Posting Agent assembles the final payload and posts to your ERP." },
];

function PipelineDiagram() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollPos, setScrollPos] = useState(0);
  const [maxScroll, setMaxScroll] = useState(1);
  const [expandedStep, setExpandedStep] = useState<number | null>(null);

  const updateScrollState = useCallback(() => {
    if (scrollRef.current) {
      const el = scrollRef.current;
      setScrollPos(el.scrollLeft);
      setMaxScroll(Math.max(el.scrollWidth - el.clientWidth, 1));
    }
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = scrollRef.current;
    if (el) {
      el.addEventListener("scroll", updateScrollState);
      const ro = new ResizeObserver(updateScrollState);
      ro.observe(el);
      return () => { el.removeEventListener("scroll", updateScrollState); ro.disconnect(); };
    }
  }, [updateScrollState]);

  const scroll = (dir: "left" | "right") => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: dir === "left" ? -200 : 200, behavior: "smooth" });
    }
  };

  const canScrollLeft = scrollPos > 4;
  const canScrollRight = scrollPos < maxScroll - 4;
  const progress = maxScroll > 0 ? scrollPos / maxScroll : 0;

  return (
    <div className="space-y-2">
      <div className="relative">
        {canScrollLeft && (
          <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-card to-transparent z-10 pointer-events-none" />
        )}
        {canScrollRight && (
          <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-card to-transparent z-10 pointer-events-none" />
        )}
        <Button
          variant="outline"
          size="icon"
          className={`absolute left-0 top-1/2 -translate-y-1/2 z-20 h-7 w-7 rounded-full bg-background border shadow-md transition-opacity ${canScrollLeft ? "opacity-100" : "opacity-0 pointer-events-none"}`}
          onClick={() => scroll("left")}
          data-testid="button-pipeline-scroll-left"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className={`absolute right-0 top-1/2 -translate-y-1/2 z-20 h-7 w-7 rounded-full bg-background border shadow-md transition-opacity ${canScrollRight ? "opacity-100" : "opacity-0 pointer-events-none"}`}
          onClick={() => scroll("right")}
          data-testid="button-pipeline-scroll-right"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        <div ref={scrollRef} className="overflow-x-auto scrollbar-hide px-4" style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
          <div className="flex flex-row items-start gap-0 py-1">
            {PIPELINE_STAGES.map((stage, idx) => (
              <div key={stage.num} className="flex items-center flex-shrink-0">
                <div
                  className="flex flex-col items-center gap-1.5 px-3 min-w-[88px] text-center cursor-pointer relative"
                  onClick={() => setExpandedStep(expandedStep === stage.num ? null : stage.num)}
                  data-testid={`pipeline-step-${stage.num}`}
                >
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-[11px] font-bold ${stage.bg} transition-transform ${expandedStep === stage.num ? "ring-2 ring-offset-2 ring-primary scale-110" : "hover:scale-105"}`}>
                    {stage.num}
                  </div>
                  <span className="text-[10px] font-semibold text-foreground leading-tight">{stage.label}</span>
                  <span className="text-[9px] text-muted-foreground leading-tight">{stage.agent}</span>
                  {expandedStep === stage.num && (
                    <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 w-56 bg-popover border rounded-lg shadow-lg p-3 z-30 text-left" data-testid={`pipeline-popover-${stage.num}`}>
                      <div className="flex items-center gap-2 mb-1.5">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center text-white text-[9px] font-bold ${stage.bg}`}>{stage.num}</div>
                        <span className="text-xs font-semibold">{stage.agent}</span>
                      </div>
                      <Badge variant="secondary" className="text-[10px] mb-1.5">{stage.role}</Badge>
                      <p className="text-[11px] text-muted-foreground leading-relaxed">{stage.tip}</p>
                    </div>
                  )}
                </div>
                {idx < PIPELINE_STAGES.length - 1 && <div className="h-px w-5 bg-border flex-shrink-0 mt-[-18px]" />}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center gap-1 px-4">
        <div className="relative h-1 flex-1 max-w-[200px] bg-muted rounded-full overflow-hidden" data-testid="pipeline-scroll-indicator">
          <div
            className="absolute top-0 left-0 h-full bg-primary/40 rounded-full transition-all duration-150"
            style={{ width: `${Math.max(20, (1 / PIPELINE_STAGES.length) * 100)}%`, left: `${progress * (100 - Math.max(20, (1 / PIPELINE_STAGES.length) * 100))}%` }}
          />
        </div>
      </div>
    </div>
  );
}

const PIPELINE_HEARTBEAT_SCHEDULES: Record<string, string> = {
  "pipeline-erp-sync": "Scheduled \u00b7 runs every 30 min",
};

const MOCK_ACTIVITY_LOG = [
  { timestamp: "2024-03-18 14:32:15", action: "Invoice validated", recordId: "INV-2024-0893", result: "Success" as const },
  { timestamp: "2024-03-18 14:30:42", action: "Data enrichment", recordId: "INV-2024-0892", result: "Success" as const },
  { timestamp: "2024-03-18 14:28:17", action: "Sync check", recordId: "GL-ACCOUNTS", result: "Warning" as const },
  { timestamp: "2024-03-18 14:25:03", action: "Format normalization", recordId: "INV-2024-0891", result: "Success" as const },
  { timestamp: "2024-03-18 14:22:58", action: "Quality scoring", recordId: "INV-2024-0890", result: "Success" as const },
];

const PIPELINE_AGENT_CONFIGS: Record<string, { trainingDataSource: string; erpConnector: string; accuracyThreshold: string }> = {
  "pipeline-ingestion": { trainingDataSource: "Alevate Capture output stream", erpConnector: "SAP S/4HANA Public Cloud", accuracyThreshold: "95%" },
  "pipeline-master-data": { trainingDataSource: "Vendor Master + PO imports", erpConnector: "SAP S/4HANA Public Cloud", accuracyThreshold: "95%" },
  "pipeline-fraud": { trainingDataSource: "Global fraud pattern database", erpConnector: "Multi-ERP (all connectors)", accuracyThreshold: "98%" },
  "pipeline-tax": { trainingDataSource: "ERP tax code tables + country rules", erpConnector: "SAP S/4HANA Public Cloud", accuracyThreshold: "96%" },
  "pipeline-erp-posting": { trainingDataSource: "ERP posting schemas", erpConnector: "SAP S/4HANA / Dynamics 365 BC", accuracyThreshold: "99%" },
  "pipeline-erp-sync": { trainingDataSource: "ERP sync job metadata", erpConnector: "SAP S/4HANA / Dynamics 365 BC", accuracyThreshold: "99%" },
};

function PipelineAgentRow({ agent, onViewLogs, onViewDetails }: { agent: AgentConfig; onViewLogs: (agent: AgentConfig) => void; onViewDetails: (agent: AgentConfig) => void }) {
  const isErpSync = agent.id === "pipeline-erp-sync";
  const isWarning = isErpSync;
  const heartbeatSchedule = PIPELINE_HEARTBEAT_SCHEDULES[agent.id];
  const heartbeatColor = isWarning ? "bg-amber-500" : "bg-green-500";
  const statusDotColor = isWarning ? "bg-amber-500" : "bg-green-500";

  return (
    <div
      className={`flex items-start gap-4 px-4 py-3 rounded-lg border bg-card hover:bg-muted/20 transition-colors group ${isWarning ? "border-amber-300 dark:border-amber-700" : ""}`}
      data-testid={`pipeline-row-${agent.id}`}
    >
      <div className="flex items-center gap-2.5 w-[180px] flex-shrink-0 pt-0.5">
        <div className="relative flex-shrink-0">
          <div className={`w-2 h-2 rounded-full ${statusDotColor}`} />
          {!isWarning && <div className={`absolute inset-0 w-2 h-2 rounded-full ${statusDotColor} animate-ping opacity-40`} />}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-medium truncate">{agent.name}</span>
            {isWarning && (
              <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400 text-[9px] px-1.5 py-0 border border-amber-200 dark:border-amber-700" data-testid={`badge-warning-${agent.id}`}>
                Sync Delayed
              </Badge>
            )}
          </div>
        </div>
      </div>
      <div className="flex-1 hidden sm:block min-w-0">
        <p className="text-xs text-muted-foreground">
          {agent.description}
        </p>
        {isWarning && (
          <div className="mt-2 flex items-start gap-2 p-2 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-md" data-testid={`alert-warning-${agent.id}`}>
            <TriangleAlert className="h-3.5 w-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-[11px] text-amber-700 dark:text-amber-300">GL Accounts sync is 18 min overdue. Last successful sync: 47 min ago. ERP connection healthy.</p>
          </div>
        )}
      </div>
      <div className="flex items-center gap-6 flex-shrink-0">
        <div className="text-center hidden md:block min-w-[64px]">
          <p className="text-sm font-semibold">{agent.todayMetric.toLocaleString()}</p>
          <p className="text-[10px] text-muted-foreground leading-tight">{agent.todayMetricLabel}</p>
        </div>
        <div className="text-center hidden md:block min-w-[48px]">
          <p className={`text-sm font-semibold ${agent.successRate >= 99 ? "text-green-600" : "text-amber-600"}`}>
            {agent.successRate}%
          </p>
          <p className="text-[10px] text-muted-foreground">accuracy</p>
        </div>
        <div className="text-center hidden lg:block min-w-[80px]">
          <p className="text-[10px] text-muted-foreground">heartbeat</p>
          <p className="text-xs font-medium flex items-center gap-1 justify-center">
            <span className={`w-1.5 h-1.5 rounded-full ${heartbeatColor} inline-block flex-shrink-0`} />
            {agent.lastHeartbeat ?? "Active"}
          </p>
          {heartbeatSchedule && (
            <p className="text-[9px] text-muted-foreground/70 italic mt-0.5">{heartbeatSchedule}</p>
          )}
        </div>
        <Badge variant="secondary" className="text-[10px] bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 font-mono">
          {agent.version}
        </Badge>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className={`text-xs text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity ${isWarning ? "!opacity-100 border border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-400" : ""}`}
            data-testid={`button-view-logs-${agent.id}`}
            onClick={() => onViewLogs(agent)}
          >
            View Logs
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-xs text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
            data-testid={`button-view-details-${agent.id}`}
            onClick={() => onViewDetails(agent)}
          >
            View Details
          </Button>
        </div>
      </div>
    </div>
  );
}

function PipelineDetailDrawer({ agent, open, onClose }: { agent: AgentConfig | null; open: boolean; onClose: () => void }) {
  if (!agent) return null;
  const config = PIPELINE_AGENT_CONFIGS[agent.id] || { trainingDataSource: "System default", erpConnector: "SAP S/4HANA", accuracyThreshold: "95%" };
  const resultColors = { Success: "text-green-600 bg-green-50 dark:bg-green-950/30", Warning: "text-amber-600 bg-amber-50 dark:bg-amber-950/30", Error: "text-red-600 bg-red-50 dark:bg-red-950/30" };

  return (
    <Sheet open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <SheetContent className="w-[440px] sm:max-w-[440px] overflow-y-auto" data-testid={`drawer-pipeline-${agent.id}`}>
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            {agent.name}
            <Badge variant="secondary" className="text-xs font-mono">{agent.version}</Badge>
          </SheetTitle>
          <SheetDescription>{agent.description}</SheetDescription>
        </SheetHeader>
        <div className="space-y-5 mt-5">
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">Configuration</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Training Data Source</span>
                <span className="font-medium text-right max-w-[200px]">{config.trainingDataSource}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">ERP Connector</span>
                <span className="font-medium">{config.erpConnector}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Accuracy Threshold</span>
                <span className="font-medium">{config.accuracyThreshold}</span>
              </div>
            </div>
          </div>
          <Separator />
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">Recent Activity</h4>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">Timestamp</TableHead>
                  <TableHead className="text-xs">Action</TableHead>
                  <TableHead className="text-xs">Record ID</TableHead>
                  <TableHead className="text-xs">Result</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {MOCK_ACTIVITY_LOG.map((row, i) => (
                  <TableRow key={i}>
                    <TableCell className="text-xs font-mono">{row.timestamp.split(" ")[1]}</TableCell>
                    <TableCell className="text-xs">{row.action}</TableCell>
                    <TableCell className="text-xs font-mono">{row.recordId}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={`text-[10px] ${resultColors[row.result]}`}>{row.result}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default function Agents() {
  const { aiMode: currentAIMode } = useSettings();
  const [agents, setAgents] = useState<AgentConfig[]>([...preTrainedAgents, ...mockAgents]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogStep, setDialogStep] = useState<"select" | "configure">("select");
  const [editingAgent, setEditingAgent] = useState<AgentConfig | null>(null);
  const [showLogs, setShowLogs] = useState(false);
  const [logsAgent, setLogsAgent] = useState<AgentConfig | null>(null);
  const [selectedType, setSelectedType] = useState<AgentType | null>(null);
  const [activeTab, setActiveTab] = useState("all");
  const [showPreTrainedOnly, setShowPreTrainedOnly] = useState(false);

  const displayedAgents = showPreTrainedOnly 
    ? agents.filter(a => a.isPreTrained)
    : agents;

  const filteredAgents = activeTab === "all" 
    ? displayedAgents 
    : displayedAgents.filter(a => a.type === activeTab);

  const coreAgents = filteredAgents.filter(a => a.isPreTrained);
  const specializedAgents = filteredAgents.filter(a => !a.isPreTrained);

  const agentCounts = {
    pipeline: pipelineAgents.length,
    specialist: agents.filter(a => a.isPreTrained).length,
    custom: agents.filter(a => !a.isPreTrained).length,
    active: [...pipelineAgents, ...agents].filter(a => a.status === "active").length,
    paused: agents.filter(a => a.status === "paused").length,
  };

  const toggleAgentStatus = (agentId: string) => {
    setAgents(prev => prev.map(a => {
      if (a.id === agentId) {
        return { ...a, status: a.status === "active" ? "paused" : "active" };
      }
      return a;
    }));
  };

  const openCreateDialog = () => {
    setEditingAgent(null);
    setSelectedType(null);
    setDialogStep("select");
    setIsDialogOpen(true);
  };

  const openEditDialog = (agent: AgentConfig) => {
    setEditingAgent(agent);
    setSelectedType(agent.type);
    setDialogStep("configure");
    setIsDialogOpen(true);
  };

  const handleTypeSelect = (type: AgentType) => {
    setSelectedType(type);
  };

  const handleContinueToConfig = () => {
    if (selectedType) {
      const metricLabels: Record<AgentType, string> = {
        matching: "matches",
        validation: "validations",
        exception: "exceptions",
        coding: "codes",
        vendor_communications: "messages",
        approval: "approvals",
      };
      setEditingAgent({
        id: `agent-new-${Date.now()}`,
        name: "",
        type: selectedType,
        description: "",
        status: "draft",
        confidenceThreshold: 85,
        autoExecute: false,
        createdAt: new Date().toISOString().split('T')[0],
        lastModified: new Date().toISOString().split('T')[0],
        rulesCount: 0,
        rules: [],
        executionsToday: 0,
        successRate: 0,
        todayMetric: 0,
        todayMetricLabel: metricLabels[selectedType],
        naturalLanguageDirective: "",
        knowledge: {
          learnFromHistory: true,
          historyMonths: 12,
          excludeVoidedInvoices: true,
          excludedVendors: [],
          autoLearnFromCorrections: true,
          feedbackLoopEnabled: true,
        },
      });
      setDialogStep("configure");
    }
  };

  const handleSaveAgent = (agent: AgentConfig) => {
    setAgents(prev => {
      const exists = prev.find(a => a.id === agent.id);
      if (exists) {
        return prev.map(a => a.id === agent.id ? agent : a);
      }
      return [...prev, agent];
    });
    setIsDialogOpen(false);
    setEditingAgent(null);
    setSelectedType(null);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingAgent(null);
    setSelectedType(null);
    setDialogStep("select");
  };

  return (
    <TooltipProvider>
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2" data-testid="text-page-title">
            <Cpu className="h-6 w-6" />
            Digital Workforce
          </h1>
          <p className="text-muted-foreground mt-1">Hire, train, and manage specialized AI agents to autonomously run your AP operations</p>
        </div>
        <Button onClick={openCreateDialog} data-testid="button-hire-agent">
          <Plus className="h-4 w-4 mr-2" />
          Hire Agent
        </Button>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={(open) => { if (!open) handleCloseDialog(); }}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
          {dialogStep === "select" ? (
            <>
              <DialogHeader>
                <DialogTitle>Hire a Specialized Agent</DialogTitle>
                <DialogDescription>Create a custom agent for your unique business logic and edge cases. Pipeline and Core Specialist agents are system-managed and cannot be created here.</DialogDescription>
              </DialogHeader>
              <div className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-md mb-1">
                <Lightbulb className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-blue-700 dark:text-blue-300">
                  Your specialized agents inherit base intelligence from the corresponding Core Specialist Agent and can be layered with your own guardrails, directives, and historical data fine-tuning.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4 py-4">
                {(Object.entries(agentTypeConfig) as [AgentType, typeof agentTypeConfig[AgentType]][]).map(([type, config]) => {
                  const inheritanceMap: Record<AgentType, string> = {
                    matching: "Matching Specialist",
                    validation: "Compliance Validator",
                    exception: "Exception Resolver",
                    coding: "Auto Coder",
                    vendor_communications: "Supplier Communications",
                    approval: "Approval Orchestrator",
                  };
                  return (
                    <Card 
                      key={type} 
                      className={`cursor-pointer hover-elevate transition-all ${selectedType === type ? 'ring-2 ring-primary' : ''}`}
                      onClick={() => handleTypeSelect(type)}
                      data-testid={`card-agent-type-${type}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className={`p-2 rounded-md ${config.color}`}>
                            <config.icon className="h-5 w-5" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-sm">{config.label}</p>
                            <p className="text-xs text-muted-foreground mt-1">{config.description}</p>
                            <div className="flex flex-wrap gap-1 mt-2">
                              {agentSkills[type].slice(0, 2).map(skill => (
                                <Badge key={skill.name} variant="outline" className="text-[10px] px-1.5 py-0">
                                  {skill.name}
                                </Badge>
                              ))}
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-2 flex items-center gap-1 border-t pt-2">
                              <Brain className="h-2.5 w-2.5 flex-shrink-0" />
                              Inherits from {inheritanceMap[type]}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={handleCloseDialog} data-testid="button-cancel-create">Cancel</Button>
                <Button 
                  disabled={!selectedType} 
                  onClick={handleContinueToConfig}
                  data-testid="button-continue-create"
                >
                  Continue
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </DialogFooter>
            </>
          ) : editingAgent ? (
            <AgentConfigDialog 
              agent={editingAgent}
              isNew={!agents.find(a => a.id === editingAgent.id)}
              onBack={() => setDialogStep("select")}
              onSave={handleSaveAgent}
              onClose={handleCloseDialog}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      {currentAIMode === "rules-only" && (
        <div className="flex items-start gap-3 px-4 py-3 rounded-lg border bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-700" data-testid="banner-agents-mode">
          <CircleDashed className="h-4 w-4 text-slate-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-medium text-slate-700 dark:text-slate-300 text-sm">
              AI Agents are inactive — system is running in Rules Only mode.
            </span>
            <span className="ml-1 text-sm text-slate-600/80 dark:text-slate-400/80">
              Agents shown here are for configuration reference only. No invoice processing is being handled by agents.
            </span>
            <button className="ml-2 text-xs font-medium underline underline-offset-2 text-slate-600 dark:text-slate-400" onClick={() => {}} data-testid="link-activate-agents">
              Activate Agents in Settings →
            </button>
          </div>
          <Badge variant="secondary" className="flex-shrink-0 text-[10px]">
            Agents Paused
          </Badge>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="card-metric-invoices">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-xs text-muted-foreground">invoices today</span>
              <FileText className="h-4 w-4 text-blue-400" />
            </div>
            <p className="text-2xl font-bold" data-testid="metric-invoices-today">997</p>
            <p className="text-xs text-muted-foreground/70">processed by AI agents</p>
          </CardContent>
        </Card>
        <Card data-testid="card-metric-touchless">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-xs text-muted-foreground">touchless rate</span>
              <Zap className="h-4 w-4 text-green-400" />
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <p className="text-2xl font-bold text-green-600 cursor-help" data-testid="metric-touchless-rate">84.5%</p>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-[240px] text-xs">Percentage of invoices processed end-to-end by AI agents with zero human interaction required.</TooltipContent>
            </Tooltip>
            <p className="text-xs text-muted-foreground/70">no human touch required</p>
            <div className="mt-2 h-1.5 w-full bg-green-100 dark:bg-green-900/30 rounded-full">
              <div className="h-full bg-green-500 rounded-full w-[84.5%]" />
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-metric-time-saved">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-xs text-muted-foreground">time saved today</span>
              <Clock className="h-4 w-4 text-purple-400" />
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <p className="text-2xl font-bold text-purple-600 cursor-help" data-testid="metric-time-saved">42.5h</p>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-[240px] text-xs">Estimated hours saved based on average manual processing time of 15 minutes per invoice vs. AI processing time.</TooltipContent>
            </Tooltip>
            <p className="text-xs text-muted-foreground/70">AP team capacity freed</p>
          </CardContent>
        </Card>
        <Card data-testid="card-metric-spend">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-xs text-muted-foreground">spend protected</span>
              <Shield className="h-4 w-4 text-rose-400" />
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <p className="text-2xl font-bold text-rose-600 cursor-help" data-testid="metric-spend-protected">$16,400</p>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-[240px] text-xs">Total invoice value where AI prevented duplicate payments or blocked suspected fraud attempts today.</TooltipContent>
            </Tooltip>
            <p className="text-xs text-muted-foreground/70">duplicate & fraud prevention</p>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-pipeline-strip">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Invoice Processing Pipeline
          </CardTitle>
          <CardDescription>How AI agents collaborate on every invoice — from Capture to ERP posting</CardDescription>
        </CardHeader>
        <CardContent>
          <PipelineDiagram />
          <p className="text-xs text-muted-foreground mt-3 flex items-center gap-2 flex-wrap">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse inline-block" />
              {pipelineAgents.length} pipeline agents · always on
            </span>
            <span className="text-muted-foreground/40">·</span>
            <span>{agents.filter(a => a.isPreTrained).length} specialist agents configured</span>
            <span className="text-muted-foreground/40">·</span>
            <span>{agents.filter(a => !a.isPreTrained).length} custom {agents.filter(a => !a.isPreTrained).length === 1 ? "agent" : "agents"}</span>
          </p>
        </CardContent>
      </Card>

      <Card data-testid="card-knowledge-base">
        <CardContent className="py-3 px-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-purple-600" />
                <span className="text-sm font-medium">Knowledge Sources</span>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="flex items-center gap-1 cursor-help">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      Historical Invoices (12.4K)
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-[240px] text-xs">Invoice records processed through your Alevate AP instance used to train and fine-tune agent behavior for your organization.</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="flex items-center gap-1 cursor-help">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      Vendor Data (845)
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-[240px] text-xs">Vendor Master records imported from your ERP, used by agents for identity resolution and behavioral pattern learning.</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="flex items-center gap-1 cursor-help">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      Approval Patterns (2.1K)
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-[240px] text-xs">Historical approval decisions used to train the Approval Orchestrator to predict and replicate your organization's approval behavior.</TooltipContent>
                </Tooltip>
              </div>
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-2 text-sm text-muted-foreground cursor-help">
                  <RefreshCw className="h-3 w-3" />
                  Last trained: 2 hours ago
                </div>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-[240px] text-xs">Agents continuously incorporate new corrections and outcomes. This shows when the most recent training update completed.</TooltipContent>
            </Tooltip>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-blue-600" />
          <h2 className="font-semibold">Processing Pipeline</h2>
          <Tooltip>
            <TooltipTrigger asChild>
              <span>
                <Badge className="bg-blue-100 text-blue-700 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800 font-normal cursor-help">
                  Always On
                </Badge>
              </span>
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-[240px] text-xs">Pipeline agents run automatically on every invoice 24/7. They cannot be paused or manually configured — Alevate manages and updates them automatically.</TooltipContent>
          </Tooltip>
        </div>
        <p className="text-sm text-muted-foreground -mt-1">
          Background agents running automatically on every invoice. System-managed · no configuration required.
        </p>
        <div className="space-y-2">
          {pipelineAgents.map((agent) => (
            <PipelineAgentRow key={agent.id} agent={agent} onViewLogs={(a) => { setLogsAgent(a); setShowLogs(true); }} />
          ))}
        </div>
      </div>

      <Separator className="my-6" />

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-slate-600 dark:text-slate-400" />
          <h2 className="font-semibold">Core Specialist Agents</h2>
          <Badge variant="secondary" className="bg-slate-100 dark:bg-slate-800/30 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
            {agents.filter(a => a.isPreTrained).length}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground -mt-1">
          The mission-critical workforce running your daily AP. Pre-trained on millions of global financial patterns to deliver immediate accuracy.
        </p>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {agents.filter(a => a.isPreTrained).map((agent) => (
            <AgentCard 
              key={agent.id} 
              agent={agent} 
              onEdit={openEditDialog} 
              onToggle={toggleAgentStatus}
              isCore={true}
            />
          ))}
        </div>
      </div>

      <Separator className="my-6" />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-600" />
            <h2 className="font-semibold">Your Specialized Agents</h2>
            <Badge variant="secondary" className="bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400">
              {specializedAgents.length}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground -mt-1">
            Custom agents configured for your specific business logic and edge cases.
          </p>
          
          <TabsList className="mt-2">
            <TabsTrigger value="all" data-testid="tab-all">All Agents</TabsTrigger>
            <TabsTrigger value="matching" data-testid="tab-matching">Matching Rules</TabsTrigger>
            <TabsTrigger value="coding" data-testid="tab-coding">Coding Rules</TabsTrigger>
            <TabsTrigger value="exception" data-testid="tab-exception">Exceptions</TabsTrigger>
            <TabsTrigger value="vendor_communications" data-testid="tab-vendor">Vendor-Specific</TabsTrigger>
            <TabsTrigger value="validation" data-testid="tab-validation">Compliance</TabsTrigger>
            <TabsTrigger value="approval" data-testid="tab-approval">Approval Overrides</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-0">
            {specializedAgents.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {specializedAgents.map((agent) => (
                  <AgentCard 
                    key={agent.id} 
                    agent={agent} 
                    onEdit={openEditDialog} 
                    onToggle={toggleAgentStatus}
                    onDelete={(id) => setAgents(prev => prev.filter(a => a.id !== id))}
                    isCore={false}
                  />
                ))}
              </div>
            ) : (
              <Card className="border-dashed">
                <CardContent className="p-8 text-center space-y-4">
                  <Bot className="h-10 w-10 mx-auto text-muted-foreground/40" />
                  <div>
                    <p className="font-medium text-muted-foreground">No specialized agents yet</p>
                    <p className="text-xs text-muted-foreground/70 mt-1 max-w-xs mx-auto">Hire custom agents for your unique business rules, vendor-specific edge cases, and subsidiary compliance requirements.</p>
                  </div>
                  <Button onClick={openCreateDialog} data-testid="button-hire-first-agent">
                    <Plus className="h-4 w-4 mr-2" />
                    Hire your first Specialized Agent
                  </Button>
                  <div className="border-t pt-4">
                    <p className="text-xs text-muted-foreground font-medium mb-3">Popular use cases</p>
                    <div className="flex flex-wrap justify-center gap-2">
                      {[
                        "Recurring Utility Auto-Approver",
                        "Intercompany Invoice Handler",
                        "PO-Free Vendor Exception",
                        "Subsidiary Compliance Rules",
                      ].map((uc) => (
                        <button
                          key={uc}
                          onClick={openCreateDialog}
                          data-testid={`button-usecase-${uc.toLowerCase().replace(/[\s-]+/g, '-')}`}
                          className="text-[11px] px-2.5 py-1 rounded-full border border-dashed border-muted-foreground/30 text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                        >
                          + {uc}
                        </button>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </div>
      </Tabs>

      <Sheet open={showLogs} onOpenChange={setShowLogs}>
        <SheetContent className="sm:max-w-lg">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-blue-600" />
              {logsAgent?.name} — Activity Logs
            </SheetTitle>
            <SheetDescription>
              Real-time processing activity for the last 24 hours
            </SheetDescription>
          </SheetHeader>

          <div className="mt-4">
            <Tabs defaultValue="activity">
              <TabsList className="w-full grid grid-cols-3">
                <TabsTrigger value="activity">Activity</TabsTrigger>
                <TabsTrigger value="errors">
                  <span className="flex items-center gap-1.5">
                    Errors
                    <span className="bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400 text-[10px] px-1.5 py-0.5 rounded-full font-medium">2</span>
                  </span>
                </TabsTrigger>
                <TabsTrigger value="performance">Performance</TabsTrigger>
              </TabsList>

              <TabsContent value="activity" className="mt-3">
                <ScrollArea className="h-[calc(100vh-240px)]">
                  <div className="space-y-0.5 pr-2">
                    {[
                      { time: "14:35:22", id: "INV-2024-0891", action: "Validated", conf: 98, ms: 310, status: "success" },
                      { time: "14:35:19", id: "INV-2024-0892", action: "Validated", conf: 95, ms: 280, status: "success" },
                      { time: "14:35:15", id: "INV-2024-0890", action: "Low confidence — flagged", conf: 71, ms: 340, status: "warning" },
                      { time: "14:35:10", id: "INV-2024-0889", action: "Validated", conf: 99, ms: 290, status: "success" },
                      { time: "14:35:06", id: "INV-2024-0887", action: "Error — missing mandatory field", conf: 0, ms: 120, status: "error" },
                      { time: "14:34:58", id: "INV-2024-0886", action: "Validated", conf: 96, ms: 295, status: "success" },
                      { time: "14:34:54", id: "INV-2024-0885", action: "Validated", conf: 94, ms: 318, status: "success" },
                      { time: "14:34:49", id: "INV-2024-0884", action: "Validated", conf: 97, ms: 301, status: "success" },
                    ].map((log, i) => (
                      <div key={i} className="flex items-center gap-3 py-2 px-3 rounded-md hover:bg-muted/40 transition-colors text-xs">
                        <span className="text-muted-foreground font-mono w-[68px] flex-shrink-0">{log.time}</span>
                        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${log.status === "success" ? "bg-green-500" : log.status === "warning" ? "bg-amber-500" : "bg-red-500"}`} />
                        <span className="font-medium w-[108px] flex-shrink-0 truncate text-foreground">{log.id}</span>
                        <span className={`flex-1 truncate ${log.status === "error" ? "text-red-600 dark:text-red-400" : log.status === "warning" ? "text-amber-600 dark:text-amber-400" : "text-foreground"}`}>{log.action}</span>
                        {log.conf > 0 && (
                          <span className="text-muted-foreground flex-shrink-0 w-[30px] text-right">{log.conf}%</span>
                        )}
                        <span className="text-muted-foreground/50 flex-shrink-0 w-[40px] text-right">{log.ms}ms</span>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="errors" className="mt-3">
                <ScrollArea className="h-[calc(100vh-240px)]">
                  <div className="space-y-2 pr-2">
                    {[
                      { time: "14:35:06", id: "INV-2024-0887", error: "Missing mandatory field: Invoice Date", action: "Record held — requires remediation before downstream processing", severity: "error" },
                      { time: "14:20:11", id: "INV-2024-0871", error: "Low confidence on Supplier Name (61%)", action: "Passed downstream with warning flag attached", severity: "warning" },
                    ].map((err, i) => (
                      <div key={i} className={`p-3 rounded-md border text-xs space-y-1.5 ${err.severity === "error" ? "border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-800" : "border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800"}`}>
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono text-muted-foreground">{err.time}</span>
                          <span className="font-semibold">{err.id}</span>
                        </div>
                        <p className={`font-medium ${err.severity === "error" ? "text-red-700 dark:text-red-400" : "text-amber-700 dark:text-amber-400"}`}>{err.error}</p>
                        <p className="text-muted-foreground">{err.action}</p>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="performance" className="mt-3">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: "Today's Volume", value: String(logsAgent?.todayMetric ?? 0), unit: logsAgent?.todayMetricLabel ?? "" },
                      { label: "Accuracy", value: `${logsAgent?.successRate ?? 0}%`, unit: "success rate" },
                      { label: "Avg Processing", value: "298ms", unit: "per record" },
                      { label: "Version", value: logsAgent?.version ?? "—", unit: "deployed" },
                    ].map((stat, i) => (
                      <div key={i} className="p-3 rounded-lg border bg-muted/20 text-center">
                        <p className="text-lg font-bold">{stat.value}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{stat.unit}</p>
                      </div>
                    ))}
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    <p className="text-xs font-medium">7-Day Accuracy Trend</p>
                    <div className="flex items-end gap-1 h-16">
                      {[97.2, 98.1, 97.8, 99.0, 98.4, 98.6, logsAgent?.successRate ?? 98].map((v, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center gap-1">
                          <div className="w-full rounded-sm bg-primary/70" style={{ height: `${Math.max(((v - 95) / 5) * 52, 4)}px` }} />
                          <span className="text-[8px] text-muted-foreground">{["M","T","W","T","F","S","T"][i]}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </SheetContent>
      </Sheet>
    </div>
    </TooltipProvider>
  );
}

const newCoreAgentIds = ["agent-matching-1", "agent-exception-1"];

function AgentCard({ agent, onEdit, onToggle, onDelete, isCore }: {
  agent: AgentConfig;
  onEdit: (agent: AgentConfig) => void;
  onToggle: (id: string) => void;
  onDelete?: (id: string) => void;
  isCore: boolean;
}) {
  const typeConfig = agentTypeConfig[agent.type];
  const isAutonomous = agent.autoExecute && agent.confidenceThreshold <= 85;
  const isNewCore = isCore && newCoreAgentIds.includes(agent.id);
  const healthBorderColor =
    agent.successRate >= 95 ? "border-l-green-400"
    : agent.successRate >= 80 ? "border-l-amber-400"
    : "border-l-red-400";
  
  return (
    <Card 
      className={`hover-elevate cursor-pointer transition-all !border-l-2 ${healthBorderColor}`}
      onClick={() => onEdit(agent)}
      data-testid={`card-agent-${agent.id}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className={`p-2 rounded-lg ${typeConfig.color}`}>
            <typeConfig.icon className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-medium text-sm" data-testid={`text-agent-name-${agent.id}`}>{agent.name}</h3>
              {isCore && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span>
                      <Badge variant="secondary" className="bg-slate-100 text-slate-600 dark:bg-slate-800/40 dark:text-slate-400 text-xs border border-slate-200 dark:border-slate-700 cursor-help">
                        <Shield className="h-3 w-3 mr-1" />
                        Core Agent
                      </Badge>
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-[240px] text-xs">Built, trained, and maintained by Alevate AP. Receives automatic version updates with no action required.</TooltipContent>
                </Tooltip>
              )}
              {isNewCore && (
                <Badge className="bg-emerald-500 hover:bg-emerald-500 text-white text-[10px] px-1.5 py-0">
                  New
                </Badge>
              )}
              <Badge 
                variant={agent.status === "active" ? "default" : agent.status === "paused" ? "secondary" : "outline"}
                className="text-xs"
                data-testid={`badge-status-${agent.id}`}
              >
                {agent.status}
              </Badge>
              {isAutonomous ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span>
                      <Badge variant="outline" className="text-xs text-green-600 border-green-200 dark:border-green-800 cursor-help">
                        <Activity className="h-3 w-3 mr-1" />
                        Autonomous
                      </Badge>
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-[240px] text-xs">This agent acts autonomously when confidence exceeds its threshold. No human approval required.</TooltipContent>
                </Tooltip>
              ) : (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span>
                      <Badge variant="outline" className="text-xs text-blue-600 border-blue-200 dark:border-blue-800 cursor-help">
                        <UserCheck className="h-3 w-3 mr-1" />
                        Human-in-Loop
                      </Badge>
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-[240px] text-xs">This agent proposes actions but a human must review and approve before execution.</TooltipContent>
                </Tooltip>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{agent.description}</p>

            <div className="flex items-center gap-4 mt-2 text-xs">
              <span className="text-muted-foreground">
                Today: <span className="font-medium text-foreground">{agent.todayMetric} {agent.todayMetricLabel}</span>
              </span>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="text-muted-foreground cursor-help">
                    Confidence: <span className="font-medium text-foreground">{agent.confidenceThreshold}%</span>
                  </span>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-[240px] text-xs">Minimum confidence score required before this agent executes autonomously. Below this threshold, items are routed to human review.</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className={`cursor-help ${agent.successRate >= 90 ? "text-green-600" : "text-amber-600"}`}>
                    {agent.successRate}% accuracy
                  </span>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-[240px] text-xs">Percentage of autonomous decisions confirmed as correct based on human feedback and historical outcomes. Updated daily.</TooltipContent>
              </Tooltip>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button 
              variant="ghost" 
              size="icon"
              className="h-8 w-8"
              onClick={(e) => { e.stopPropagation(); onToggle(agent.id); }}
              data-testid={`button-toggle-${agent.id}`}
            >
              {agent.status === "active" ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            <Button 
              variant="ghost" 
              size="icon"
              className="h-8 w-8"
              onClick={(e) => { e.stopPropagation(); onEdit(agent); }}
              data-testid={`button-configure-${agent.id}`}
            >
              <Settings className="h-4 w-4" />
            </Button>
            {!isCore && onDelete && (
              <Button 
                variant="ghost" 
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                onClick={(e) => { e.stopPropagation(); onDelete(agent.id); }}
                data-testid={`button-delete-${agent.id}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

const agentFieldOptions: Record<AgentType, { value: string; label: string }[]> = {
  matching: [
    { value: "invoice_amount", label: "Invoice Amount" },
    { value: "po_amount", label: "PO Amount" },
    { value: "vendor_status", label: "Vendor Status" },
    { value: "goods_receipt", label: "Goods Receipt" },
    { value: "quantity_variance", label: "Quantity Variance" },
    { value: "price_variance", label: "Price Variance" },
    { value: "duplicate_score", label: "Duplicate Score" },
  ],
  validation: [
    { value: "vat_number", label: "VAT Number" },
    { value: "vat_status", label: "VAT Status" },
    { value: "bank_details", label: "Bank Details" },
    { value: "invoice_date", label: "Invoice Date" },
    { value: "due_date", label: "Due Date" },
    { value: "region", label: "Region" },
    { value: "duplicate_score", label: "Duplicate Score" },
    { value: "day_of_week", label: "Day of Week" },
  ],
  exception: [
    { value: "exception_type", label: "Exception Type" },
    { value: "days_pending", label: "Days Pending" },
    { value: "variance_amount", label: "Variance Amount" },
    { value: "priority", label: "Priority" },
    { value: "vendor_status", label: "Vendor Status" },
  ],
  coding: [
    { value: "category", label: "Category" },
    { value: "vendor_type", label: "Vendor Type" },
    { value: "department", label: "Department" },
    { value: "cost_center", label: "Cost Center" },
    { value: "invoice_amount", label: "Invoice Amount" },
  ],
  vendor_communications: [
    { value: "days_pending", label: "Days Pending" },
    { value: "communication_type", label: "Communication Type" },
    { value: "vendor_response", label: "Vendor Response" },
    { value: "reminder_count", label: "Reminder Count" },
  ],
  approval: [
    { value: "invoice_amount", label: "Invoice Amount" },
    { value: "department", label: "Department" },
    { value: "approval_level", label: "Approval Level" },
    { value: "requester", label: "Requester" },
    { value: "vendor_type", label: "Vendor Type" },
    { value: "vendor_status", label: "Vendor Status" },
  ],
};

const hardStopActions = [
  { value: "block_invoice", label: "Block Invoice", icon: Ban },
  { value: "auto_reject", label: "Auto-Reject", icon: XCircle },
  { value: "require_exact_match", label: "Require Exact Match", icon: Target },
];

const aiGuidanceActions = [
  { value: "set_confidence_zero", label: "Set Confidence to 0%", icon: Gauge },
  { value: "force_review", label: "Force Human Review", icon: Eye },
  { value: "reduce_confidence", label: "Reduce Confidence by 50%", icon: TrendingUp },
  { value: "flag_for_audit", label: "Flag for Audit", icon: AlertTriangle },
];

const standardActions: Record<AgentType, { value: string; label: string }[]> = {
  matching: [
    { value: "auto_match", label: "Auto-match" },
    { value: "require_match", label: "Require manual match" },
    { value: "skip", label: "Skip matching" },
    { value: "proceed", label: "Proceed to next step" },
  ],
  validation: [
    { value: "validate_vat", label: "Validate VAT" },
    { value: "validate_bank", label: "Validate bank details" },
    { value: "flag_error", label: "Flag validation error" },
    { value: "approve", label: "Approve validation" },
  ],
  exception: [
    { value: "auto_resolve", label: "Auto-resolve" },
    { value: "escalate", label: "Escalate" },
    { value: "hold", label: "Hold for review" },
    { value: "notify", label: "Notify stakeholder" },
  ],
  coding: [
    { value: "assign_gl", label: "Assign GL code" },
    { value: "suggest_coding", label: "Suggest coding" },
    { value: "use_default", label: "Use default code" },
  ],
  vendor_communications: [
    { value: "send_reminder", label: "Send reminder" },
    { value: "request_info", label: "Request information" },
    { value: "send_confirmation", label: "Send confirmation" },
  ],
  approval: [
    { value: "require_approval", label: "Require approval from" },
    { value: "auto_approve", label: "Auto-approve" },
    { value: "escalate", label: "Escalate to next level" },
  ],
};

const operatorOptions = [
  { value: "equals", label: "equals" },
  { value: "not_equals", label: "does not equal" },
  { value: "greater_than", label: "is greater than" },
  { value: "less_than", label: "is less than" },
  { value: "contains", label: "contains" },
  { value: "exists", label: "exists" },
  { value: "not_exists", label: "does not exist" },
  { value: "within_tolerance", label: "within tolerance" },
];

function AgentConfigDialog({ agent, isNew, onBack, onSave, onClose }: { 
  agent: AgentConfig;
  isNew: boolean;
  onBack: () => void;
  onSave: (agent: AgentConfig) => void;
  onClose: () => void;
}) {
  const [config, setConfig] = useState<AgentConfig>(agent);
  const [activeSection, setActiveSection] = useState("general");
  const typeConfig = agentTypeConfig[config.type];
  
  const [isAddingRule, setIsAddingRule] = useState(false);
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [ruleName, setRuleName] = useState("");
  const [ruleDescription, setRuleDescription] = useState("");
  const [conditionField, setConditionField] = useState("");
  const [conditionOperator, setConditionOperator] = useState("");
  const [conditionValue, setConditionValue] = useState("");
  const [actionType, setActionType] = useState("");
  const [actionValue, setActionValue] = useState("");
  const [ruleCategory, setRuleCategory] = useState<"hard_stop" | "ai_guidance">("ai_guidance");

  const [showTemplates, setShowTemplates] = useState(false);
  const [showSimulation, setShowSimulation] = useState(false);
  const [selectedSimInvoice, setSelectedSimInvoice] = useState<string | null>(null);

  const [exceptionRules, setExceptionRules] = useState<ExRule[]>([
    { type: "Price Variance", category: "variance", description: "Invoice unit price differs from PO price beyond tolerance", volume: 47, canAutoResolve: true, autoResolveThreshold: 10, autoResolveCap: 500, escalateTo: "AP Manager", slaHours: 24, slaUrgency: "standard" },
    { type: "Tax Mismatch", category: "variance", description: "Invoice tax amount or rate differs from calculated expectation", volume: 12, canAutoResolve: true, autoResolveThreshold: 2, autoResolveCap: 200, escalateTo: "Tax Team", slaHours: 24, slaUrgency: "standard" },
    { type: "Quantity Variance", category: "variance", description: "Invoice quantity differs from PO or GR quantity", volume: 31, canAutoResolve: true, autoResolveThreshold: 5, autoResolveCap: 0, escalateTo: "Procurement", slaHours: 24, slaUrgency: "standard" },
    { type: "Missing PO", category: "structural", description: "Invoice references no valid PO number in the system", volume: 23, canAutoResolve: false, autoResolveThreshold: 0, autoResolveCap: 0, escalateTo: "Requestor", slaHours: 48, slaUrgency: "low" },
    { type: "Missing GR", category: "structural", description: "No Goods Receipt found within the configured GR timing window", volume: 18, canAutoResolve: false, autoResolveThreshold: 0, autoResolveCap: 0, escalateTo: "Warehouse Manager", slaHours: 48, slaUrgency: "low" },
    { type: "Duplicate Invoice", category: "fraud", description: "Invoice number, amount, or vendor matches a recently processed invoice", volume: 8, canAutoResolve: false, autoResolveThreshold: 0, autoResolveCap: 0, escalateTo: "AP Manager", slaHours: 4, slaUrgency: "critical" },
  ]);
  const [rootCauseMin, setRootCauseMin] = useState([80]);

  const [alevateBrainEnabled, setAlevateBrainEnabled] = useState(false);
  const [tier3ActiveTab, setTier3ActiveTab] = useState("historical");
  const [uploadedDocs, setUploadedDocs] = useState<{
    id: string;
    name: string;
    type: string;
    size: string;
    uploadedAt: string;
    status: "processing" | "active" | "error";
  }[]>([
    {
      id: "doc-1",
      name: "AP_Policy_Manual_2025.pdf",
      type: "pdf",
      size: "2.4 MB",
      uploadedAt: "Jan 15, 2026",
      status: "active",
    },
    {
      id: "doc-2",
      name: "Approval_Authority_Matrix.xlsx",
      type: "xlsx",
      size: "348 KB",
      uploadedAt: "Jan 20, 2026",
      status: "active",
    },
  ]);
  const [dragOver, setDragOver] = useState(false);
  const [tier1Expanded, setTier1Expanded] = useState(false);
  const [tier2Expanded, setTier2Expanded] = useState(true);

  const [guardrails, setGuardrails] = useState<Guardrail[]>(() => getDefaultGuardrails(config.id, config.type));
  const [customGuardrails, setCustomGuardrails] = useState<Guardrail[]>([]);
  const [showAddGuardrail, setShowAddGuardrail] = useState(false);
  const [newGuardrailLabel, setNewGuardrailLabel] = useState("");
  const [newGuardrailDesc, setNewGuardrailDesc] = useState("");
  const [newGuardrailType, setNewGuardrailType] = useState<GuardrailType>("hard-stop");
  const [newGuardrailThreshold, setNewGuardrailThreshold] = useState("");
  const [newGuardrailUnit, setNewGuardrailUnit] = useState("");
  const [editingThresholdId, setEditingThresholdId] = useState<string | null>(null);
  const [editingThresholdValue, setEditingThresholdValue] = useState("");

  useEffect(() => {
    setGuardrails(getDefaultGuardrails(config.id, config.type));
    setCustomGuardrails([]);
  }, [config.id, config.type]);

  const updateConfig = <K extends keyof AgentConfig>(key: K, value: AgentConfig[K]) => {
    setConfig(prev => ({ ...prev, [key]: value, lastModified: new Date().toISOString().split('T')[0] }));
  };

  const updateKnowledge = (key: keyof KnowledgeConfig, value: KnowledgeConfig[keyof KnowledgeConfig]) => {
    setConfig(prev => ({
      ...prev,
      knowledge: { ...prev.knowledge!, [key]: value },
      lastModified: new Date().toISOString().split('T')[0],
    }));
  };

  const resetRuleForm = () => {
    setRuleName("");
    setRuleDescription("");
    setConditionField("");
    setConditionOperator("");
    setConditionValue("");
    setActionType("");
    setActionValue("");
    setRuleCategory("ai_guidance");
    setIsAddingRule(false);
    setEditingRuleId(null);
  };

  const openAddRule = () => {
    resetRuleForm();
    setIsAddingRule(true);
  };

  const openEditRule = (rule: AgentRule) => {
    setRuleName(rule.name);
    setRuleDescription(rule.description);
    setConditionField(rule.conditionField);
    setConditionOperator(rule.conditionOperator);
    setConditionValue(rule.conditionValue);
    setActionType(rule.actionType);
    setActionValue(rule.actionValue);
    setRuleCategory(rule.category || "ai_guidance");
    setEditingRuleId(rule.id);
    setIsAddingRule(true);
  };

  const saveRule = () => {
    if (!ruleName || !conditionField || !conditionOperator || !actionType) return;

    const newRule: AgentRule = {
      id: editingRuleId || `rule-${Date.now()}`,
      name: ruleName,
      description: ruleDescription || `If ${conditionField} ${conditionOperator} ${conditionValue}, then ${actionType}`,
      conditionField,
      conditionOperator,
      conditionValue,
      actionType,
      actionValue,
      isActive: true,
      category: ruleCategory,
    };

    let updatedRules: AgentRule[];
    if (editingRuleId) {
      updatedRules = config.rules.map(r => r.id === editingRuleId ? newRule : r);
    } else {
      updatedRules = [...config.rules, newRule];
    }

    setConfig(prev => ({
      ...prev,
      rules: updatedRules,
      rulesCount: updatedRules.length,
      lastModified: new Date().toISOString().split('T')[0],
    }));
    resetRuleForm();
  };

  const deleteRule = (ruleId: string) => {
    const updatedRules = config.rules.filter(r => r.id !== ruleId);
    setConfig(prev => ({
      ...prev,
      rules: updatedRules,
      rulesCount: updatedRules.length,
      lastModified: new Date().toISOString().split('T')[0],
    }));
  };

  const toggleRuleActive = (ruleId: string) => {
    const updatedRules = config.rules.map(r => 
      r.id === ruleId ? { ...r, isActive: !r.isActive } : r
    );
    setConfig(prev => ({ ...prev, rules: updatedRules }));
  };

  const loadTemplate = (template: typeof guardrailTemplates[0]) => {
    const newRule: AgentRule = {
      id: `rule-${Date.now()}`,
      name: template.name,
      description: template.description,
      conditionField: template.rules[0].conditionField,
      conditionOperator: template.rules[0].conditionOperator,
      conditionValue: template.rules[0].conditionValue,
      actionType: template.rules[0].actionType,
      actionValue: "",
      isActive: true,
      category: template.category,
    };

    setConfig(prev => ({
      ...prev,
      rules: [...prev.rules, newRule],
      rulesCount: prev.rules.length + 1,
      lastModified: new Date().toISOString().split('T')[0],
    }));
    setShowTemplates(false);
  };

  const canSaveRule = ruleName && conditionField && conditionOperator && actionType;

  const hardStopRules = config.rules.filter(r => r.category === "hard_stop");
  const aiGuidanceRules = config.rules.filter(r => r.category === "ai_guidance" || !r.category);

  const getSimulationResult = (invoiceId: string): SimResult | null => {
    const inv = mockSimulationInvoices.find(i => i.id === invoiceId);
    if (!inv) return null;

    const rule = exceptionRules.find(r => r.type === inv.exceptionType);
    const rcMin = rootCauseMin[0];

    if (inv.exceptionType === "Duplicate Invoice") {
      return {
        outcome: "hard-stop",
        outcomeLabel: "Hard Stop \u2014 Blocked",
        confidence: 99,
        rootCauseConfidence: 99,
        rootCause: "Exact duplicate of INV-2024-0089",
        escalateTo: rule?.escalateTo ?? "AP Manager",
        slaHours: rule?.slaHours ?? 4,
        settingsApplied: [
          "System Guardrail: Never auto-resolve duplicates",
          `Escalate to: ${rule?.escalateTo ?? "AP Manager"}`,
          `SLA: ${rule?.slaHours ?? 4} hours`,
        ],
        steps: [
          { label: "Exception detected", detail: `Duplicate Invoice \u2014 matches ${inv.scenarioDetail}`, status: "info" },
          { label: "Guardrail check", detail: "HARD STOP triggered: System rule 'Never auto-resolve Duplicate Invoice exceptions' \u2014 potential payment fraud cannot be algorithmically dismissed", status: "blocked", tier: "guardrail" },
          { label: "Processing halted", detail: "All further intelligence tiers bypassed. Guardrails always take precedence.", status: "blocked" },
          { label: "Escalation routed", detail: `Assigned to ${rule?.escalateTo ?? "AP Manager"} \u00b7 SLA: ${rule?.slaHours ?? 4} hours \u00b7 Marked urgent`, status: "info" },
        ],
      };
    }

    if (inv.exceptionType === "Missing PO") {
      return {
        outcome: "escalated",
        outcomeLabel: "Escalated",
        confidence: 97,
        rootCauseConfidence: 97,
        rootCause: "No PO reference present on invoice",
        escalateTo: rule?.escalateTo ?? "Requestor",
        slaHours: rule?.slaHours ?? 48,
        settingsApplied: [
          "Exception type: Structural \u2014 always manual",
          `Escalate to: ${rule?.escalateTo ?? "Requestor"}`,
          `SLA: ${rule?.slaHours ?? 48} hours`,
        ],
        steps: [
          { label: "Exception detected", detail: "Missing PO \u2014 " + inv.scenarioDetail, status: "info" },
          { label: "Guardrail check", detail: "No hard stops triggered for this exception type", status: "pass", tier: "guardrail" },
          { label: "Exception category check", detail: "Structural exception \u2014 no numeric threshold applies. Root cause requires human investigation to establish linkage or create retrospective PO.", status: "fail" },
          { label: "Auto-resolution check", detail: "Structural exceptions cannot be auto-resolved \u2014 agent does not guess on missing documents", status: "fail" },
          { label: "Escalation routed", detail: `Assigned to ${rule?.escalateTo ?? "Requestor"} \u00b7 SLA: ${rule?.slaHours ?? 48} hours`, status: "info" },
        ],
      };
    }

    if (inv.exceptionType === "Price Variance" && inv.variancePct !== undefined && inv.varianceAmt !== undefined) {
      const threshold = rule?.autoResolveThreshold ?? 10;
      const cap = rule?.autoResolveCap ?? 500;
      const escalateTo = rule?.escalateTo ?? "AP Manager";
      const slaHours = rule?.slaHours ?? 24;
      const withinPct = inv.variancePct <= threshold;
      const withinCap = cap === 0 || inv.varianceAmt <= cap;

      if (inv.id === "INV-2024-005") {
        const mockRCConf = 61;
        const rcPasses = mockRCConf >= rcMin;
        if (rcPasses) {
          return {
            outcome: "auto-resolved",
            outcomeLabel: "Auto-Resolved",
            confidence: mockRCConf,
            rootCauseConfidence: mockRCConf,
            rootCause: "Root cause confidence meets your minimum \u2014 variance accepted despite ambiguous cause indicators",
            settingsApplied: [
              `Variance threshold: ${threshold}%`,
              cap > 0 ? `Absolute cap: $${cap.toLocaleString()}` : "Absolute cap: disabled",
              `Min root cause confidence: ${rcMin}%`,
            ],
            steps: [
              { label: "Exception detected", detail: `Price Variance \u00b7 ${inv.variancePct}% \u00b7 $${inv.varianceAmt} \u00b7 ${inv.scenarioDetail}`, status: "info" },
              { label: "Guardrail check", detail: "No hard stops triggered", status: "pass", tier: "guardrail" },
              { label: "Threshold check", detail: `${inv.variancePct}% \u2264 ${threshold}% \u2713${cap > 0 ? ` \u00b7 $${inv.varianceAmt} \u2264 $${cap.toLocaleString()} \u2713` : ""} \u2014 within configured limits`, status: "pass" },
              { label: "Root cause identification", detail: `Confidence: ${mockRCConf}% \u2265 your minimum of ${rcMin}% \u00b7 Cause indicators present but ambiguous \u2014 accepted per your configured threshold`, status: "pass", tier: "your-intelligence" },
              { label: "Auto-resolved", detail: `Invoice accepted at adjusted amount \u00b7 GL posted \u00b7 Resolution logged`, status: "pass" },
            ],
          };
        }
        return {
          outcome: "held",
          outcomeLabel: "Held for Review",
          confidence: mockRCConf,
          rootCauseConfidence: mockRCConf,
          rootCause: "Ambiguous \u2014 possible causes: currency rounding, price list discrepancy, or data entry error",
          escalateTo,
          slaHours,
          settingsApplied: [
            `Variance threshold: ${threshold}%`,
            cap > 0 ? `Absolute cap: $${cap.toLocaleString()}` : "Absolute cap: disabled",
            `Min root cause confidence: ${rcMin}%`,
            `Escalate to: ${escalateTo}`,
          ],
          steps: [
            { label: "Exception detected", detail: `Price Variance \u00b7 ${inv.variancePct}% \u00b7 $${inv.varianceAmt} \u00b7 ${inv.scenarioDetail}`, status: "info" },
            { label: "Guardrail check", detail: "No hard stops triggered", status: "pass", tier: "guardrail" },
            { label: "Threshold check", detail: `${inv.variancePct}% \u2264 ${threshold}% \u2713${cap > 0 ? ` \u00b7 $${inv.varianceAmt} \u2264 $${cap.toLocaleString()} \u2713` : ""} \u2014 within configured limits`, status: "pass" },
            { label: "Root cause identification", detail: `Confidence: ${mockRCConf}% \u2014 below your minimum of ${rcMin}%. Possible causes: currency rounding, price list update, or data entry error. Agent cannot determine which.`, status: "fail", tier: "your-intelligence" },
            { label: "Auto-resolution blocked", detail: `Root cause confidence (${mockRCConf}%) is below your configured minimum (${rcMin}%). Even though the variance is within threshold, the agent will not resolve what it cannot explain.`, status: "fail" },
            { label: "Held for human review", detail: `Assigned to ${escalateTo} with root cause summary \u00b7 SLA: ${slaHours} hours`, status: "info" },
          ],
        };
      }

      if (!withinPct) {
        return {
          outcome: "escalated",
          outcomeLabel: "Escalated",
          confidence: 96,
          rootCauseConfidence: 88,
          rootCause: "Vendor increased unit prices beyond approved rate",
          escalateTo,
          slaHours,
          settingsApplied: [
            `Variance threshold: ${threshold}%`,
            cap > 0 ? `Absolute cap: $${cap.toLocaleString()}` : "Absolute cap: disabled",
            `Escalate to: ${escalateTo}`,
            `SLA: ${slaHours} hours`,
          ],
          steps: [
            { label: "Exception detected", detail: `Price Variance \u00b7 ${inv.variancePct}% \u00b7 $${inv.varianceAmt.toLocaleString()} \u00b7 ${inv.scenarioDetail}`, status: "info" },
            { label: "Guardrail check", detail: "No hard stops triggered", status: "pass", tier: "guardrail" },
            { label: "Threshold check", detail: `${inv.variancePct}% exceeds your configured threshold of ${threshold}% \u2014 auto-resolution not permitted above this limit`, status: "fail" },
            { label: "Auto-resolution blocked", detail: `Variance (${inv.variancePct}%) is above your ${threshold}% threshold. Change the threshold in Behavior settings to allow auto-resolution at this level.`, status: "fail" },
            { label: "Escalation routed", detail: `Assigned to ${escalateTo} \u00b7 SLA: ${slaHours} hours \u00b7 Root cause summary attached`, status: "info" },
          ],
        };
      }

      return {
        outcome: "auto-resolved",
        outcomeLabel: "Auto-Resolved",
        confidence: 94,
        rootCauseConfidence: 87,
        rootCause: "Vendor updated unit prices on 2024-01-10 price list \u2014 confirmed via historical pattern",
        settingsApplied: [
          `Variance threshold: ${threshold}%`,
          cap > 0 ? `Absolute cap: $${cap.toLocaleString()}` : "Absolute cap: disabled",
          `Min root cause confidence: ${rcMin}%`,
        ],
        steps: [
          { label: "Exception detected", detail: `Price Variance \u00b7 ${inv.variancePct}% \u00b7 $${inv.varianceAmt} \u00b7 ${inv.scenarioDetail}`, status: "info" },
          { label: "Guardrail check", detail: "No hard stops triggered \u2014 exception type does not trigger any system or recommended guardrails", status: "pass", tier: "guardrail" },
          { label: "Root cause identification", detail: `Confidence: 87% \u2265 your minimum of ${rcMin}% \u00b7 Root cause: vendor updated price list on 2024-01-10 \u00b7 Confirmed by 12 historical precedents`, status: "pass", tier: "your-intelligence" },
          { label: "Threshold check", detail: `${inv.variancePct}% \u2264 ${threshold}% \u2713${cap > 0 ? ` \u00b7 $${inv.varianceAmt} \u2264 $${cap.toLocaleString()} \u2713` : ""} \u2014 both limits satisfied`, status: "pass" },
          { label: "Auto-resolved", detail: `Invoice accepted at adjusted amount \u00b7 GL posted \u00b7 Vendor notified via standard acknowledgement \u00b7 Resolution logged`, status: "pass" },
        ],
      };
    }

    return null;
  };

  return (
    <>
      <DialogHeader>
        <div className="flex items-center gap-3">
          {isNew && (
            <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-back-to-select">
              <ChevronLeft className="h-4 w-4" />
            </Button>
          )}
          <div className={`p-2 rounded-md ${typeConfig.color}`}>
            <typeConfig.icon className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <DialogTitle>{isNew ? "Hire New Agent" : "Configure Agent"}</DialogTitle>
            <DialogDescription>{typeConfig.label}</DialogDescription>
          </div>
          <Button variant="outline" size="sm" onClick={() => setShowSimulation(true)} data-testid="button-test-behavior">
            <FlaskConical className="h-4 w-4 mr-2" />
            Test Behavior
          </Button>
        </div>
      </DialogHeader>
      
      <Tabs value={activeSection} onValueChange={setActiveSection} className="flex-1 flex flex-col min-h-0">
        <TabsList className="grid w-full grid-cols-4 mb-4 flex-shrink-0">
          <TabsTrigger value="general" data-testid="config-tab-general">General</TabsTrigger>
          <TabsTrigger value="behavior" data-testid="config-tab-behavior">Behavior</TabsTrigger>
          <TabsTrigger value="guardrails" data-testid="config-tab-guardrails">Guardrails</TabsTrigger>
          <TabsTrigger value="knowledge" data-testid="config-tab-knowledge">Knowledge</TabsTrigger>
        </TabsList>
        
        <div className="flex-1 min-h-0 overflow-y-auto pr-2" style={{ maxHeight: 'calc(70vh - 180px)' }}>

          <TabsContent value="general" className="space-y-4 mt-0">
            {config.isPreTrained && (
              <Card className="border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/30">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900/50">
                        <BadgeCheck className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-blue-700 dark:text-blue-400">Official Alevate AP Agent</span>
                          <Badge variant="secondary" className="text-xs bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-400">
                            {config.version || "v2.0"} (Latest)
                          </Badge>
                        </div>
                        <p className="text-xs text-blue-600/80 dark:text-blue-400/80 mt-0.5">
                          Verified, tested, and maintained by Serrala
                        </p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" className="text-blue-700 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50">
                      <ExternalLink className="h-3 w-3 mr-1" />
                      What's New
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="space-y-2">
              <Label htmlFor="agent-name">Display Name</Label>
              <Input 
                id="agent-name"
                value={config.name}
                onChange={(e) => updateConfig("name", e.target.value)}
                placeholder="Enter agent name"
                data-testid="input-agent-name"
              />
              {config.isPreTrained && (
                <p className="text-xs text-muted-foreground">You can customize the display name for your organization</p>
              )}
            </div>

            {config.isPreTrained && (
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  Agent Type
                  <Lock className="h-3 w-3 text-muted-foreground" />
                </Label>
                <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-md border">
                  <div className={`p-1.5 rounded-md ${typeConfig.color}`}>
                    <typeConfig.icon className="h-4 w-4" />
                  </div>
                  <span className="font-medium">{typeConfig.label}</span>
                  <Badge variant="outline" className="text-xs ml-auto">Core Agent</Badge>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="agent-description" className="flex items-center gap-2">
                Description
                {config.isPreTrained && <Lock className="h-3 w-3 text-muted-foreground" />}
              </Label>
              <Textarea 
                id="agent-description"
                value={config.description}
                onChange={(e) => updateConfig("description", e.target.value)}
                placeholder="Describe what this agent does"
                rows={3}
                className={config.isPreTrained ? "bg-muted/30" : ""}
                readOnly={config.isPreTrained}
                data-testid="input-agent-description"
              />
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={config.status} onValueChange={(v) => updateConfig("status", v as AgentConfig["status"])}>
                <SelectTrigger data-testid="select-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="paused">Paused</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Separator className="my-4" />

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Created</p>
                <p className="font-medium">{config.createdAt}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Last Modified</p>
                <p className="font-medium">{config.lastModified}</p>
              </div>
            </div>

            {config.isPreTrained && (
              <>
                <Separator className="my-4" />
                <div className="flex items-center justify-between p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-md">
                  <div className="flex items-center gap-2">
                    <RotateCcw className="h-4 w-4 text-amber-600" />
                    <div>
                      <p className="text-sm font-medium text-amber-700 dark:text-amber-400">Reset to Factory Settings</p>
                      <p className="text-xs text-amber-600/80 dark:text-amber-400/80">Revert all customizations to original defaults</p>
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/50"
                    onClick={() => {
                      const original = preTrainedAgents.find(a => a.id === config.id);
                      if (original) setConfig({ ...original });
                    }}
                    data-testid="button-reset-default"
                  >
                    <RotateCcw className="h-3 w-3 mr-1" />
                    Reset
                  </Button>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="behavior" className="space-y-4 mt-0">
            {config.isPreTrained && config.corePersona && (
              <Card className="border-muted bg-muted/30">
                <CardContent className="p-4">
                  <Label className="flex items-center gap-2 mb-2 text-muted-foreground">
                    <Lock className="h-3 w-3" />
                    Core Persona (Read-Only)
                  </Label>
                  <p className="text-sm text-muted-foreground italic leading-relaxed">
                    "{config.corePersona}"
                  </p>
                  <p className="text-xs text-muted-foreground/70 mt-2">
                    This is the foundational persona that defines how the agent operates. It cannot be modified.
                  </p>
                </CardContent>
              </Card>
            )}

            <Card className="border-primary/30 bg-primary/5">
              <CardContent className="p-4">
                <Label htmlFor="managerial-directives" className="flex items-center gap-2 mb-2">
                  <Lightbulb className="h-4 w-4 text-primary" />
                  {config.isPreTrained ? "Managerial Directives (Editable)" : "Agent Instructions"}
                </Label>
                <Textarea 
                  id="managerial-directives"
                  value={config.naturalLanguageDirective || ""}
                  onChange={(e) => updateConfig("naturalLanguageDirective", e.target.value)}
                  placeholder={config.isPreTrained 
                    ? "Add your specific instructions here... e.g., 'Be strict on PO dates for vendor XYZ' or 'Prioritize invoices from preferred suppliers'"
                    : "e.g., 'Be aggressive with matching for low-value invoices (<$50) but extremely strict with new vendors.'"
                  }
                  rows={4}
                  className="resize-none bg-background"
                  data-testid="input-natural-language"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  {config.isPreTrained 
                    ? "These directives are layered on top of the core persona. Use them to customize behavior for your organization."
                    : "Describe how you want this agent to behave in plain English."
                  }
                </p>
              </CardContent>
            </Card>

            <div className="flex items-center justify-between">
              <div>
                <Label>Auto-Execute</Label>
                <p className="text-xs text-muted-foreground mt-1">Automatically apply agent decisions without manual review</p>
              </div>
              <Switch 
                checked={config.autoExecute}
                onCheckedChange={(v) => updateConfig("autoExecute", v)}
                data-testid="switch-auto-execute"
              />
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Confidence Threshold</Label>
                <span className="text-sm font-mono font-medium" data-testid="text-confidence-value">{config.confidenceThreshold}%</span>
              </div>
              <Slider 
                value={[config.confidenceThreshold]}
                onValueChange={([v]) => updateConfig("confidenceThreshold", v)}
                min={50}
                max={100}
                step={5}
                data-testid="slider-confidence"
              />
              <p className="text-xs text-muted-foreground">
                Agent will only auto-execute when confidence exceeds this threshold
              </p>
            </div>

            <Separator />

            {config.id === "pretrained-epo" 
              ? <EarlyPaymentAgentConfig /> 
              : config.id === "pretrained-accruals" 
              ? <AccrualsAgentConfig />
              : config.id === "pretrained-supplier-integrity"
              ? <SupplierIntegrityAgentConfig />
              : config.type === "matching" 
              ? <MatchingAgentConfig />
              : config.type === "validation" 
              ? <ValidationAgentConfig />
              : config.type === "exception" 
              ? <ExceptionAgentConfig
                  exceptionRules={exceptionRules}
                  setExceptionRules={setExceptionRules}
                  rootCauseMin={rootCauseMin}
                  setRootCauseMin={setRootCauseMin}
                />
              : config.type === "coding" 
              ? <CodingAgentConfig />
              : config.type === "vendor_communications" 
              ? <VendorAgentConfig />
              : config.type === "approval" 
              ? <ApprovalAgentConfig />
              : null
            }
          </TabsContent>

          <TabsContent value="guardrails" className="space-y-3 mt-0">

            <div className="p-3 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/20 space-y-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-rose-600 flex-shrink-0" />
                <p className="text-xs font-semibold text-rose-700 dark:text-rose-400">Guardrails are evaluated before AI inference</p>
              </div>
              <p className="text-xs text-rose-700/80 dark:text-rose-400/80 leading-relaxed">
                Hard Stops override every intelligence tier — including high-confidence historical patterns and Alevate AP Intelligence. Configure only non-negotiable compliance requirements here. For general processing logic, use agent Behavior settings instead.
              </p>
              <div className="flex items-center gap-3 pt-1 flex-wrap">
                <span className="flex items-center gap-1.5 text-[10px] text-rose-700 dark:text-rose-400">
                  <span className="w-2.5 h-2.5 rounded-sm bg-rose-500 inline-block flex-shrink-0" />
                  Hard Stop — AI cannot override
                </span>
                <span className="flex items-center gap-1.5 text-[10px] text-amber-700 dark:text-amber-400">
                  <span className="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block flex-shrink-0" />
                  AI Guidance — informs reasoning, logged if overridden
                </span>
              </div>
            </div>

            {(() => {
              const allGuardrails = [...guardrails, ...customGuardrails];
              const hardStops = allGuardrails.filter(g => g.type === "hard-stop" && g.enabled).length;
              const aiGuidance = allGuardrails.filter(g => g.type === "ai-guidance" && g.enabled).length;
              const disabled = allGuardrails.filter(g => !g.enabled).length;
              return (
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: "Hard Stops", value: hardStops, color: "text-rose-600", bg: "bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800" },
                    { label: "AI Guidance", value: aiGuidance, color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800" },
                    { label: "Disabled", value: disabled, color: "text-muted-foreground", bg: "bg-muted/30 border-muted" },
                  ].map(item => (
                    <div key={item.label} className={`p-2.5 rounded-lg border text-center ${item.bg}`}>
                      <p className={`text-lg font-bold ${item.color}`}>{item.value}</p>
                      <p className="text-[10px] text-muted-foreground">{item.label}</p>
                    </div>
                  ))}
                </div>
              );
            })()}

            {(() => {
              const systemRules = guardrails.filter(g => g.source === "system");
              if (systemRules.length === 0) return null;
              return (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Alevate System</p>
                    <span className="text-[10px] text-muted-foreground">— always enforced, cannot be modified</span>
                  </div>
                  <div className="space-y-1.5">
                    {systemRules.map(guardrail => (
                      <GuardrailRow key={guardrail.id} guardrail={guardrail} onToggle={() => {}} onThresholdEdit={() => {}} locked={true} editingThresholdId={null} editingThresholdValue="" onThresholdSave={() => {}} onThresholdChange={() => {}} />
                    ))}
                  </div>
                </div>
              );
            })()}

            {(() => {
              const recommended = guardrails.filter(g => g.source === "recommended");
              if (recommended.length === 0) return null;
              return (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Alevate Recommended</p>
                    <span className="text-[10px] text-muted-foreground">— on by default, can be disabled</span>
                  </div>
                  <div className="space-y-1.5">
                    {recommended.map(guardrail => (
                      <GuardrailRow
                        key={guardrail.id}
                        guardrail={guardrail}
                        onToggle={(id) => setGuardrails(prev => prev.map(g => g.id === id ? { ...g, enabled: !g.enabled } : g))}
                        onThresholdEdit={(id, val) => { setEditingThresholdId(id); setEditingThresholdValue(val); }}
                        locked={false}
                        editingThresholdId={editingThresholdId}
                        editingThresholdValue={editingThresholdValue}
                        onThresholdSave={(id, val) => { setGuardrails(prev => prev.map(g => g.id === id ? { ...g, threshold: val } : g)); setEditingThresholdId(null); }}
                        onThresholdChange={setEditingThresholdValue}
                      />
                    ))}
                  </div>
                </div>
              );
            })()}

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Your Custom Guardrails</p>
                </div>
                <span className="text-[10px] text-muted-foreground">{customGuardrails.length} configured</span>
              </div>

              {customGuardrails.length === 0 && !showAddGuardrail && (
                <div className="text-center py-5 border border-dashed rounded-lg text-xs text-muted-foreground">
                  No custom guardrails added yet.
                  <br />
                  Add hard stops for your specific compliance and policy requirements.
                </div>
              )}

              {customGuardrails.length > 0 && (
                <div className="space-y-1.5">
                  {customGuardrails.map(guardrail => (
                    <GuardrailRow
                      key={guardrail.id}
                      guardrail={guardrail}
                      onToggle={(id) => setCustomGuardrails(prev => prev.map(g => g.id === id ? { ...g, enabled: !g.enabled } : g))}
                      onThresholdEdit={(id, val) => { setEditingThresholdId(id); setEditingThresholdValue(val); }}
                      onDelete={(id) => setCustomGuardrails(prev => prev.filter(g => g.id !== id))}
                      locked={false}
                      editingThresholdId={editingThresholdId}
                      editingThresholdValue={editingThresholdValue}
                      onThresholdSave={(id, val) => { setCustomGuardrails(prev => prev.map(g => g.id === id ? { ...g, threshold: val } : g)); setEditingThresholdId(null); }}
                      onThresholdChange={setEditingThresholdValue}
                    />
                  ))}
                </div>
              )}

              {showAddGuardrail ? (
                <div className="p-4 rounded-lg border border-primary/30 bg-primary/5 space-y-3 mt-1">
                  <p className="text-xs font-semibold">New Guardrail</p>

                  <div className="space-y-1.5">
                    <Label className="text-xs">Guardrail Type</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {([
                        { value: "hard-stop" as GuardrailType, label: "Hard Stop", desc: "AI cannot override", icon: ShieldAlert, active: "border-rose-400 bg-rose-50 dark:bg-rose-950/20", text: "text-rose-700 dark:text-rose-400" },
                        { value: "ai-guidance" as GuardrailType, label: "AI Guidance", desc: "Informs reasoning", icon: ShieldCheck, active: "border-amber-400 bg-amber-50 dark:bg-amber-950/20", text: "text-amber-700 dark:text-amber-400" },
                      ] as const).map(opt => (
                        <button
                          key={opt.value}
                          onClick={() => setNewGuardrailType(opt.value)}
                          className={`flex items-center gap-2 p-2.5 rounded-lg border-2 text-left transition-colors ${newGuardrailType === opt.value ? opt.active : "border-muted bg-background hover:bg-muted/20"}`}
                          data-testid={`btn-guardrail-type-${opt.value}`}
                        >
                          <opt.icon className={`h-4 w-4 flex-shrink-0 ${newGuardrailType === opt.value ? opt.text : "text-muted-foreground"}`} />
                          <div>
                            <p className={`text-xs font-medium ${newGuardrailType === opt.value ? opt.text : ""}`}>{opt.label}</p>
                            <p className="text-[10px] text-muted-foreground">{opt.desc}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs">Guardrail Label</Label>
                    <Input value={newGuardrailLabel} onChange={(e) => setNewGuardrailLabel(e.target.value)} placeholder='e.g. "Never approve invoices from subsidiary X"' className="h-8 text-xs" data-testid="input-guardrail-label" />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs">Description</Label>
                    <Input value={newGuardrailDesc} onChange={(e) => setNewGuardrailDesc(e.target.value)} placeholder="What specific condition triggers this guardrail?" className="h-8 text-xs" data-testid="input-guardrail-desc" />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs">Threshold (optional)</Label>
                      <Input value={newGuardrailThreshold} onChange={(e) => setNewGuardrailThreshold(e.target.value)} placeholder="e.g. 10000" className="h-8 text-xs" data-testid="input-guardrail-threshold" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Unit (optional)</Label>
                      <Input value={newGuardrailUnit} onChange={(e) => setNewGuardrailUnit(e.target.value)} placeholder="e.g. $ or % or days" className="h-8 text-xs" data-testid="input-guardrail-unit" />
                    </div>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <Button size="sm" className="h-7 text-xs" onClick={() => {
                      if (newGuardrailLabel.trim()) {
                        setCustomGuardrails(prev => [...prev, {
                          id: `custom-${Date.now()}`,
                          type: newGuardrailType,
                          source: "custom" as GuardrailSource,
                          label: newGuardrailLabel.trim(),
                          description: newGuardrailDesc.trim() || newGuardrailLabel.trim(),
                          enabled: true,
                          threshold: newGuardrailThreshold || undefined,
                          thresholdUnit: newGuardrailUnit || undefined,
                          editableThreshold: !!newGuardrailThreshold,
                        }]);
                        setNewGuardrailLabel("");
                        setNewGuardrailDesc("");
                        setNewGuardrailThreshold("");
                        setNewGuardrailUnit("");
                        setNewGuardrailType("hard-stop");
                        setShowAddGuardrail(false);
                      }
                    }} data-testid="button-save-guardrail">
                      Add Guardrail
                    </Button>
                    <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => { setShowAddGuardrail(false); setNewGuardrailLabel(""); setNewGuardrailDesc(""); }} data-testid="button-cancel-guardrail">
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <Button variant="outline" size="sm" className="w-full h-8 text-xs border-dashed mt-1" onClick={() => setShowAddGuardrail(true)} data-testid="button-add-guardrail">
                  <PlusCircle className="h-3.5 w-3.5 mr-2" />
                  Add Custom Guardrail
                </Button>
              )}
            </div>

          </TabsContent>

          <TabsContent value="knowledge" className="space-y-3 mt-0">

            <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/40 border border-muted">
              <Info className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                When this agent needs to make a decision, it consults intelligence tiers in order —
                <span className="font-medium text-foreground">
                  {" "}Your Intelligence → Alevate AP Intelligence → Universal Intelligence
                </span>
                . Higher tiers take precedence. The agent falls back to the next tier only when the current tier has insufficient data.
              </p>
            </div>

            <div className="rounded-lg border overflow-hidden">
              <button
                className="w-full flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/40 hover:bg-slate-100 dark:hover:bg-slate-900/60 transition-colors text-left"
                onClick={() => setTier1Expanded(!tier1Expanded)}
                data-testid="button-expand-tier1"
              >
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-slate-600 text-white flex items-center justify-center text-[10px] font-bold flex-shrink-0">T3</div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">Universal Intelligence</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-medium flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
                        Always Active
                      </span>
                      <Lock className="h-3 w-3 text-muted-foreground" />
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">Fallback layer — global AP knowledge built into the LLM</p>
                  </div>
                </div>
                {tier1Expanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
              </button>

              {tier1Expanded && (
                <div className="p-4 border-t bg-background space-y-3">
                  <p className="text-xs text-muted-foreground">
                    This agent was pre-trained on a global synthetic dataset covering AP best practices across industries. This knowledge is always available as the final fallback when your organization has no historical data for a specific scenario.
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { label: "Math & Amount Logic", example: '"$10 ≠ $12, flag variance"' },
                      { label: "UOM Conversions", example: '"12 items = 1 Dozen"' },
                      { label: "Tax Rules by Region", example: '"VAT ~20% in UK"' },
                      { label: "Exception Patterns", example: '"Service = 2-way match"' },
                      { label: "Invoice Classification", example: '"Material vs. Service"' },
                      { label: "Fraud Indicators", example: '"New bank + new vendor"' },
                    ].map((item) => (
                      <div key={item.label} className="p-2.5 rounded-md bg-muted/30 border border-muted">
                        <p className="text-xs font-medium">{item.label}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5 italic">e.g. {item.example}</p>
                      </div>
                    ))}
                  </div>
                  <p className="text-[10px] text-muted-foreground flex items-center gap-1.5">
                    <Lock className="h-3 w-3" />
                    Managed and updated by Alevate AP. Cannot be modified.
                  </p>
                </div>
              )}
            </div>

            <div className={`rounded-lg border overflow-hidden transition-colors ${alevateBrainEnabled ? "border-violet-200 dark:border-violet-800" : "border-muted"}`}>
              <button
                className={`w-full flex items-center justify-between p-4 transition-colors text-left ${alevateBrainEnabled ? "bg-violet-50 dark:bg-violet-950/30 hover:bg-violet-100 dark:hover:bg-violet-950/50" : "bg-muted/30 hover:bg-muted/50"}`}
                onClick={() => setTier2Expanded(!tier2Expanded)}
                data-testid="button-expand-tier2"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${alevateBrainEnabled ? "bg-violet-600 text-white" : "bg-muted-foreground/30 text-muted-foreground"}`}>T2</div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">Alevate AP Intelligence</span>
                      {alevateBrainEnabled ? (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-900/50 text-violet-700 dark:text-violet-300 font-medium flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse inline-block" />
                          Active
                        </span>
                      ) : (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-medium">Opt-In Required</span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">Aggregate intelligence from anonymized Alevate AP customer data</p>
                  </div>
                </div>
                {tier2Expanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
              </button>

              {tier2Expanded && (
                <div className="p-4 border-t bg-background space-y-4">
                  <div className={`flex items-start justify-between gap-4 p-3 rounded-lg border ${alevateBrainEnabled ? "border-violet-200 bg-violet-50/50 dark:bg-violet-950/20 dark:border-violet-800" : "border-muted bg-muted/20"}`}>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Sparkles className={`h-4 w-4 ${alevateBrainEnabled ? "text-violet-600" : "text-muted-foreground"}`} />
                        <Label className="text-sm font-medium">Enable Alevate AP Intelligence</Label>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Allow this agent to learn from anonymized patterns across all Alevate AP customers. Your data is never shared — only anonymized statistical patterns are contributed. You can opt out at any time.
                      </p>
                      {alevateBrainEnabled && (
                        <div className="flex items-center gap-3 mt-2 pt-2 border-t border-violet-200 dark:border-violet-800">
                          <div className="text-center">
                            <p className="text-sm font-bold text-violet-700 dark:text-violet-400">2,847</p>
                            <p className="text-[10px] text-muted-foreground">companies</p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-bold text-violet-700 dark:text-violet-400">14.2M</p>
                            <p className="text-[10px] text-muted-foreground">anonymized invoices</p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-bold text-green-600">Updated daily</p>
                            <p className="text-[10px] text-muted-foreground">last: 6h ago</p>
                          </div>
                        </div>
                      )}
                    </div>
                    <Switch checked={alevateBrainEnabled} onCheckedChange={setAlevateBrainEnabled} data-testid="switch-alevate-brain" />
                  </div>

                  {alevateBrainEnabled && (
                    <div className="space-y-2">
                      <p className="text-xs font-medium flex items-center gap-1.5">
                        <GraduationCap className="h-3.5 w-3.5 text-violet-600" />
                        What this agent learns from the AP Brain:
                      </p>
                      <div className="space-y-1.5">
                        {(config.type === "matching" ? [
                          "In manufacturing, 94% of material invoices use 3-way match",
                          "Service invoices from IT vendors rarely have GRs — 2-way is standard",
                          "For Dell/HP/Lenovo: 99% of serial number mismatches are UOM errors",
                        ] : config.type === "exception" ? [
                          "In manufacturing, 85% of price variances under $50 are approved",
                          "Missing PO exceptions: 73% resolved by linking to blanket PO",
                          "Tax mismatches under 2%: auto-resolved in 91% of industry cases",
                        ] : config.type === "coding" ? [
                          "Cloud subscription invoices → GL-5100 in 89% of tech companies",
                          "Office supplies under $200 → rarely require cost center split",
                          "Construction WBS codes: historical patterns outperform vendor defaults",
                        ] : config.type === "approval" ? [
                          "Recurring utility invoices auto-approved in 96% of companies",
                          "Invoices with full 3-way match: 88% auto-approved industry-wide",
                          "OOO escalation: backup approver resolves 94% within 4 hours",
                        ] : [
                          "Industry benchmark: 84% touchless rate for companies your size",
                          "Most common exception type: Price Variance (31% of all exceptions)",
                          "Average approval SLA: 18 hours for invoices under $10,000",
                        ]).map((insight, i) => (
                          <div key={i} className="flex items-start gap-2 p-2 rounded-md bg-violet-50/50 dark:bg-violet-950/20 border border-violet-100 dark:border-violet-900">
                            <Sparkles className="h-3 w-3 text-violet-500 flex-shrink-0 mt-0.5" />
                            <p className="text-xs text-foreground leading-relaxed">{insight}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {!alevateBrainEnabled && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <Info className="h-3.5 w-3.5 flex-shrink-0" />
                      Enable to see industry insights specific to this agent type and improve decision accuracy from Day 1.
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="rounded-lg border border-primary/20 overflow-hidden">
              <div className="flex items-center gap-3 p-4 bg-primary/5">
                <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-[10px] font-bold flex-shrink-0">T1</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">Your Intelligence</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 font-medium flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block animate-pulse" />
                      Highest Priority
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">Your policies, historical data, and vendor master — checked first, always takes precedence</p>
                </div>
              </div>

              <div className="border-t">
                <Tabs value={tier3ActiveTab} onValueChange={setTier3ActiveTab}>
                  <TabsList className="w-full rounded-none bg-muted/40 border-b h-auto p-0 gap-0">
                    {[
                      { value: "historical", label: "Historical Data", icon: History },
                      { value: "documents", label: "Documents", icon: FileText },
                      { value: "vendor", label: "Vendor Master", icon: Building2 },
                    ].map((tab) => (
                      <TabsTrigger
                        key={tab.value}
                        value={tab.value}
                        className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-background py-2.5 text-xs gap-1.5"
                        data-testid={`tab-tier3-${tab.value}`}
                      >
                        <tab.icon className="h-3.5 w-3.5" />
                        {tab.label}
                      </TabsTrigger>
                    ))}
                  </TabsList>

                  <TabsContent value="historical" className="p-4 space-y-4 mt-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Checkbox
                          checked={config.knowledge?.learnFromHistory ?? true}
                          onCheckedChange={(checked) => updateKnowledge("learnFromHistory", !!checked)}
                          data-testid="checkbox-learn-history"
                        />
                        <div>
                          <Label className="text-sm">Learn from Historical Invoices</Label>
                          <p className="text-xs text-muted-foreground">Use your past invoice processing patterns to improve decisions</p>
                        </div>
                      </div>
                    </div>

                    {config.knowledge?.learnFromHistory && (
                      <div className="ml-7 space-y-3">
                        <div className="flex items-center gap-3">
                          <Label className="text-xs text-muted-foreground min-w-[80px]">Time Period</Label>
                          <Select
                            value={String(config.knowledge?.historyMonths ?? 12)}
                            onValueChange={(v) => updateKnowledge("historyMonths", parseInt(v))}
                          >
                            <SelectTrigger className="w-[180px] h-8 text-xs" data-testid="select-history-months">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="3">Last 3 months</SelectItem>
                              <SelectItem value="6">Last 6 months</SelectItem>
                              <SelectItem value="12">Last 12 months</SelectItem>
                              <SelectItem value="24">Last 24 months</SelectItem>
                              <SelectItem value="36">Last 36 months</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    )}

                    <Separator />

                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={config.knowledge?.excludeVoidedInvoices ?? true}
                        onCheckedChange={(checked) => updateKnowledge("excludeVoidedInvoices", !!checked)}
                        data-testid="checkbox-exclude-voided"
                      />
                      <div>
                        <Label className="text-sm">Exclude Voided Invoices</Label>
                        <p className="text-xs text-muted-foreground">Don't learn from cancelled or voided transactions</p>
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <Label className="text-sm flex items-center gap-2">
                        <Building2 className="h-3.5 w-3.5" />
                        Excluded Vendors
                      </Label>
                      <p className="text-xs text-muted-foreground">Don't learn patterns from these vendors (e.g., one-time vendors with atypical behavior)</p>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Add vendor name..."
                          id="exclude-vendor-input"
                          className="h-8 text-xs"
                          data-testid="input-exclude-vendor"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 text-xs"
                          onClick={() => {
                            const input = document.getElementById("exclude-vendor-input") as HTMLInputElement;
                            if (input?.value.trim()) {
                              updateKnowledge("excludedVendors", [...(config.knowledge?.excludedVendors || []), input.value.trim()]);
                              input.value = "";
                            }
                          }}
                          data-testid="button-add-excluded-vendor"
                        >
                          Add
                        </Button>
                      </div>
                      {config.knowledge?.excludedVendors && config.knowledge.excludedVendors.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {config.knowledge.excludedVendors.map((vendor, idx) => (
                            <Badge key={idx} variant="secondary" className="gap-1 text-xs">
                              {vendor}
                              <button
                                onClick={() => updateKnowledge("excludedVendors", config.knowledge!.excludedVendors.filter((_, i) => i !== idx))}
                                className="ml-0.5 hover:text-destructive"
                                data-testid={`button-remove-excluded-vendor-${idx}`}
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div className="p-2.5 rounded-lg bg-muted/30 border text-center">
                        <p className="text-base font-bold text-green-600">12,400</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">historical invoices loaded</p>
                      </div>
                      <div className="p-2.5 rounded-lg bg-muted/30 border text-center">
                        <div className="flex items-center justify-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block" />
                          <p className="text-base font-bold">Live</p>
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-0.5">last updated 2h ago</p>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="documents" className="p-4 space-y-4 mt-0">
                    <div>
                      <p className="text-sm font-medium">Policy & Reference Documents</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Upload your AP policy manual, approval authority matrix, vendor agreements, and other reference documents. The agent reads these to understand your organization's specific rules and automatically applies them during processing.
                      </p>
                    </div>

                    <div
                      className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${dragOver ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/20"}`}
                      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                      onDragLeave={() => setDragOver(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragOver(false);
                        const files = Array.from(e.dataTransfer.files);
                        const newDocs = files.map((f) => ({
                          id: `doc-${Date.now()}-${f.name}`,
                          name: f.name,
                          type: f.name.split(".").pop() ?? "file",
                          size: `${(f.size / 1024).toFixed(0)} KB`,
                          uploadedAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
                          status: "processing" as const,
                        }));
                        setUploadedDocs((prev) => [...prev, ...newDocs]);
                        setTimeout(() => {
                          setUploadedDocs((prev) => prev.map((d) => newDocs.find((n) => n.id === d.id) ? { ...d, status: "active" as const } : d));
                        }, 1500);
                      }}
                      onClick={() => {
                        const input = document.createElement("input");
                        input.type = "file";
                        input.multiple = true;
                        input.accept = ".pdf,.docx,.xlsx,.xls,.txt,.doc";
                        input.onchange = (e) => {
                          const files = Array.from((e.target as HTMLInputElement).files ?? []);
                          const newDocs = files.map((f) => ({
                            id: `doc-${Date.now()}-${f.name}`,
                            name: f.name,
                            type: f.name.split(".").pop() ?? "file",
                            size: `${(f.size / 1024).toFixed(0)} KB`,
                            uploadedAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
                            status: "processing" as const,
                          }));
                          setUploadedDocs((prev) => [...prev, ...newDocs]);
                          setTimeout(() => {
                            setUploadedDocs((prev) => prev.map((d) => newDocs.find((n) => n.id === d.id) ? { ...d, status: "active" as const } : d));
                          }, 1500);
                        };
                        input.click();
                      }}
                      data-testid="zone-doc-upload"
                    >
                      <Upload className={`h-8 w-8 mx-auto mb-2 ${dragOver ? "text-primary" : "text-muted-foreground/50"}`} />
                      <p className="text-sm font-medium">Drop files here or click to upload</p>
                      <p className="text-xs text-muted-foreground mt-1">PDF, Word (.docx), Excel (.xlsx), plain text (.txt) · Max 25 MB per file</p>
                    </div>

                    {uploadedDocs.length > 0 && (
                      <div className="space-y-2">
                        {uploadedDocs.map((doc) => {
                          const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
                            pdf: FileText,
                            xlsx: FileSpreadsheet,
                            xls: FileSpreadsheet,
                            docx: FileText,
                            doc: FileText,
                            txt: File,
                          };
                          const DocIcon = iconMap[doc.type] ?? File;
                          const iconColor = doc.type === "pdf" ? "text-red-500" : doc.type === "xlsx" || doc.type === "xls" ? "text-green-600" : "text-blue-500";

                          return (
                            <div key={doc.id} className="flex items-center gap-3 p-3 rounded-lg border bg-muted/10 group" data-testid={`doc-item-${doc.id}`}>
                              <DocIcon className={`h-5 w-5 flex-shrink-0 ${iconColor}`} />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{doc.name}</p>
                                <p className="text-[10px] text-muted-foreground">{doc.size} · {doc.uploadedAt}</p>
                              </div>
                              <div className="flex items-center gap-2 flex-shrink-0">
                                {doc.status === "processing" ? (
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 flex items-center gap-1">
                                    <RefreshCw className="h-2.5 w-2.5 animate-spin" />
                                    Processing
                                  </span>
                                ) : doc.status === "error" ? (
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-100 text-red-700">Error</span>
                                ) : (
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 flex items-center gap-1">
                                    <CircleCheck className="h-2.5 w-2.5" />
                                    Active
                                  </span>
                                )}
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="opacity-0 group-hover:opacity-100 hover:text-destructive transition-opacity"
                                  onClick={() => setUploadedDocs((prev) => prev.filter((d) => d.id !== doc.id))}
                                  data-testid={`button-remove-doc-${doc.id}`}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {uploadedDocs.length === 0 && (
                      <p className="text-xs text-muted-foreground text-center py-2">No documents uploaded yet</p>
                    )}

                    <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800">
                      <Info className="h-3.5 w-3.5 text-blue-500 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
                        Documents are parsed and indexed automatically. The agent will reference approval thresholds, policy exceptions, and vendor-specific rules from these files when making decisions. Re-upload to update.
                      </p>
                    </div>
                  </TabsContent>

                  <TabsContent value="vendor" className="p-4 space-y-4 mt-0">
                    <div>
                      <p className="text-sm font-medium">ERP Master Data</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Master data imported from your ERP on a scheduled basis. Automatically available to this agent — no configuration required.
                      </p>
                    </div>

                    <div className="space-y-2">
                      {[
                        { label: "Vendor Master", count: "845 vendors", lastSync: "2h ago", status: "healthy" },
                        { label: "Purchase Orders", count: "2,341 open POs", lastSync: "2h ago", status: "healthy" },
                        { label: "GL Accounts", count: "1,204 accounts", lastSync: "4h ago", status: "healthy" },
                        { label: "Cost Centers", count: "89 cost centers", lastSync: "4h ago", status: "healthy" },
                        { label: "Tax Codes", count: "47 codes", lastSync: "12h ago", status: "healthy" },
                        { label: "Payment Terms", count: "23 terms", lastSync: "12h ago", status: "healthy" },
                      ].map((item) => (
                        <div key={item.label} className="flex items-center justify-between py-2 px-3 rounded-md border bg-muted/10">
                          <div className="flex items-center gap-2.5">
                            <span className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
                            <div>
                              <p className="text-xs font-medium">{item.label}</p>
                              <p className="text-[10px] text-muted-foreground">{item.count}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] text-muted-foreground">Last sync</p>
                            <p className="text-[10px] font-medium">{item.lastSync}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
                      <RefreshCw className="h-3 w-3" />
                      <span>Synced via SAP S/4HANA connector · Next sync in 2h</span>
                    </div>

                    <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/30 border">
                      <Lock className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Vendor master data is read-only in agent configuration. To update vendor records, use the Suppliers page or trigger a manual ERP sync from Settings.
                      </p>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </div>

            <div className="rounded-lg border overflow-hidden">
              <div className="px-4 py-3 bg-muted/30 border-b">
                <p className="text-sm font-semibold flex items-center gap-2">
                  <RotateCcw className="h-4 w-4 text-green-600" />
                  Feedback Loop
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">How this agent learns from your team's corrections</p>
              </div>
              <div className="p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm">Auto-learn from Human Corrections</Label>
                    <p className="text-xs text-muted-foreground mt-0.5">When your team overrides an agent decision, automatically incorporate that correction into Tier 1 intelligence</p>
                  </div>
                  <Switch
                    checked={config.knowledge?.autoLearnFromCorrections ?? true}
                    onCheckedChange={(checked) => updateKnowledge("autoLearnFromCorrections", checked)}
                    data-testid="switch-auto-learn"
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm">Enable Continuous Learning</Label>
                    <p className="text-xs text-muted-foreground mt-0.5">Agent updates its local model daily based on new patterns and outcomes</p>
                  </div>
                  <Switch
                    checked={config.knowledge?.feedbackLoopEnabled ?? true}
                    onCheckedChange={(checked) => updateKnowledge("feedbackLoopEnabled", checked)}
                    data-testid="switch-feedback-loop"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="flex flex-col items-center justify-center p-3 bg-muted/30 rounded-lg border text-center">
                    <span className="text-xl font-bold text-green-600">47</span>
                    <span className="text-[10px] text-muted-foreground mt-0.5">corrections this week</span>
                  </div>
                  <div className="flex flex-col items-center justify-center p-3 bg-muted/30 rounded-lg border text-center">
                    <div className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse inline-block" />
                      <span className="text-sm font-semibold">Live</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground mt-0.5">trained 2 hours ago</span>
                  </div>
                </div>

                {config.isPreTrained && (
                  <>
                    <Separator />
                    <div className="flex items-center justify-between p-3 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20">
                      <div className="flex items-center gap-3">
                        <Eraser className="h-4 w-4 text-amber-600 flex-shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-amber-700 dark:text-amber-400">Clear Local Learning History</p>
                          <p className="text-xs text-amber-600/80 dark:text-amber-400/80">Resets Tier 1 fine-tuning. Alevate AP Intelligence and Universal Intelligence remain intact.</p>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/50 flex-shrink-0"
                        onClick={() => { updateKnowledge("excludedVendors", []); }}
                        data-testid="button-clear-learning"
                      >
                        <Eraser className="h-3 w-3 mr-1" />
                        Forget
                      </Button>
                    </div>
                  </>
                )}
              </div>
            </div>

          </TabsContent>
        </div>
      </Tabs>

      <DialogFooter className="mt-6">
        <Button variant="outline" onClick={onClose} data-testid="button-cancel-config">
          Cancel
        </Button>
        <Button onClick={() => onSave(config)} data-testid="button-save-agent">
          <Save className="h-4 w-4 mr-2" />
          {isNew ? "Hire Agent" : "Save Changes"}
        </Button>
      </DialogFooter>

      <Sheet open={showTemplates} onOpenChange={setShowTemplates}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Guardrail Templates</SheetTitle>
            <SheetDescription>Pre-built best practice guardrails ready to use</SheetDescription>
          </SheetHeader>
          <div className="mt-6 space-y-3">
            {guardrailTemplates.map((template) => (
              <Card key={template.id} className="cursor-pointer hover-elevate" onClick={() => loadTemplate(template)}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    {template.category === "hard_stop" ? (
                      <div className="p-2 rounded-md bg-red-100 dark:bg-red-900/30">
                        <Ban className="h-4 w-4 text-red-600" />
                      </div>
                    ) : (
                      <div className="p-2 rounded-md bg-blue-100 dark:bg-blue-900/30">
                        <Lightbulb className="h-4 w-4 text-blue-600" />
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-sm">{template.name}</p>
                      <p className="text-xs text-muted-foreground mt-1">{template.description}</p>
                      <Badge variant={template.category === "hard_stop" ? "destructive" : "secondary"} className="mt-2 text-xs">
                        {template.category === "hard_stop" ? "Hard Stop" : "AI Guidance"}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={showSimulation} onOpenChange={setShowSimulation}>
        <SheetContent className="sm:max-w-lg flex flex-col p-0 gap-0">

          <div className="px-6 pt-6 pb-4 border-b flex-shrink-0">
            <SheetTitle className="flex items-center gap-2 text-base">
              <FlaskConical className="h-5 w-5 text-primary" />
              Test Agent Behavior
            </SheetTitle>
            <p className="text-xs text-muted-foreground mt-1">
              See how this agent handles each exception scenario with your current settings. Change a setting and re-run to see the impact.
            </p>
          </div>

          <div className="flex flex-1 min-h-0 overflow-hidden">

            <div className="w-[200px] flex-shrink-0 border-r overflow-y-auto">
              <div className="p-3 border-b bg-muted/20">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Scenarios</p>
              </div>
              <div className="space-y-0">
                {mockSimulationInvoices.map((inv) => {
                  const isSelected = selectedSimInvoice === inv.id;
                  const result = isSelected ? getSimulationResult(inv.id) : null;
                  const outcomeColor = result?.outcome === "auto-resolved" ? "text-green-600" : result?.outcome === "hard-stop" ? "text-red-600" : result?.outcome === "held" ? "text-amber-600" : "text-blue-600";

                  return (
                    <button
                      key={inv.id}
                      onClick={() => setSelectedSimInvoice(inv.id)}
                      className={`w-full text-left px-3 py-3 border-b transition-colors ${isSelected ? "bg-primary/5 border-l-2 border-l-primary" : "hover:bg-muted/30 border-l-2 border-l-transparent"}`}
                      data-testid={`sim-invoice-${inv.id}`}
                    >
                      <p className="text-[10px] font-mono font-medium text-muted-foreground">{inv.id}</p>
                      <p className="text-xs font-medium mt-0.5 leading-tight">{inv.exceptionType}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{inv.vendor}</p>
                      {isSelected && result && (
                        <p className={`text-[10px] font-semibold mt-1 ${outcomeColor}`}>{result.outcomeLabel}</p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {!selectedSimInvoice ? (
                <div className="flex flex-col items-center justify-center h-full text-center p-8 gap-3">
                  <ClipboardList className="h-10 w-10 text-muted-foreground/30" />
                  <p className="text-sm font-medium text-muted-foreground">Select a scenario</p>
                  <p className="text-xs text-muted-foreground/60 max-w-[200px]">Choose an exception scenario on the left to see step-by-step reasoning</p>
                </div>
              ) : (() => {
                const inv = mockSimulationInvoices.find(i => i.id === selectedSimInvoice);
                const result = getSimulationResult(selectedSimInvoice);
                if (!inv || !result) return null;

                const outcomeStyles: Record<SimOutcome, { bg: string; text: string; badge: string; icon: any }> = {
                  "auto-resolved": {
                    bg: "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800",
                    text: "text-green-800 dark:text-green-300",
                    badge: "bg-green-600 text-white",
                    icon: CheckCircle2,
                  },
                  "escalated": {
                    bg: "bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800",
                    text: "text-blue-800 dark:text-blue-300",
                    badge: "bg-blue-600 text-white",
                    icon: ArrowRight,
                  },
                  "hard-stop": {
                    bg: "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800",
                    text: "text-red-800 dark:text-red-300",
                    badge: "bg-red-600 text-white",
                    icon: ShieldOff,
                  },
                  "held": {
                    bg: "bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800",
                    text: "text-amber-800 dark:text-amber-300",
                    badge: "bg-amber-600 text-white",
                    icon: AlertTriangle,
                  },
                };

                const style = outcomeStyles[result.outcome];
                const OutcomeIcon = style.icon;

                const stepIcon = (s: StepStatus) => ({
                  pass: <CheckCircle2 className="h-3.5 w-3.5 text-green-500 flex-shrink-0 mt-0.5" />,
                  fail: <XCircle className="h-3.5 w-3.5 text-red-500 flex-shrink-0 mt-0.5" />,
                  blocked: <ShieldOff className="h-3.5 w-3.5 text-red-600 flex-shrink-0 mt-0.5" />,
                  info: <ChevronRight className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0 mt-0.5" />,
                }[s]);

                const tierLabel = (t?: string) => {
                  if (!t) return null;
                  const map: Record<string, string> = {
                    "guardrail": "Guardrail Check",
                    "your-intelligence": "Your Intelligence",
                    "alevate-brain": "Alevate AP Brain",
                    "universal": "Universal Intelligence",
                  };
                  return map[t] ?? t;
                };

                return (
                  <div className="p-4 space-y-4">

                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-mono text-muted-foreground">{inv.id} {"\u00b7"} {inv.vendor}</p>
                        <p className="text-xs font-semibold">${inv.amount.toLocaleString()}</p>
                      </div>
                      <p className="text-xs text-muted-foreground">{inv.scenario}</p>
                      <p className="text-[10px] text-muted-foreground/70 italic">{inv.scenarioDetail}</p>
                    </div>

                    <div className={`flex items-center gap-3 p-3 rounded-lg border ${style.bg}`}>
                      <OutcomeIcon className={`h-5 w-5 flex-shrink-0 ${style.text}`} />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-xs font-bold px-2 py-0.5 rounded ${style.badge}`}>
                            {result.outcomeLabel.toUpperCase()}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            Agent confidence: <span className="font-semibold ml-1">{result.confidence}%</span>
                          </span>
                        </div>
                        <p className={`text-xs mt-1 ${style.text} leading-relaxed`}>{result.rootCause}</p>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                        <ScanLine className="h-3 w-3" />
                        Agent Reasoning
                      </p>
                      <div className="space-y-0 border rounded-lg overflow-hidden">
                        {result.steps.map((step, i) => (
                          <div
                            key={i}
                            className={`flex items-start gap-2.5 px-3 py-2.5 ${i < result.steps.length - 1 ? "border-b" : ""} ${step.status === "blocked" ? "bg-red-50/50 dark:bg-red-950/10" : step.status === "fail" ? "bg-muted/20" : step.status === "pass" && step.tier === "guardrail" ? "bg-green-50/30 dark:bg-green-950/10" : "bg-background"}`}
                          >
                            {stepIcon(step.status)}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="text-xs font-medium">{step.label}</p>
                                {step.tier && (
                                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-medium">
                                    {tierLabel(step.tier)}
                                  </span>
                                )}
                              </div>
                              <p className="text-[10px] text-muted-foreground mt-0.5 leading-relaxed">{step.detail}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                        <ListChecks className="h-3 w-3" />
                        Settings Applied
                      </p>
                      <div className="space-y-1">
                        {result.settingsApplied.map((s, i) => (
                          <div key={i} className="flex items-center gap-2 text-[10px] text-muted-foreground">
                            <div className="w-1 h-1 rounded-full bg-muted-foreground/40 flex-shrink-0" />
                            {s}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 p-2.5 rounded-lg bg-muted/30 border">
                      <RotateCcw className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                      <p className="text-[10px] text-muted-foreground leading-relaxed">
                        Change a threshold in the Behavior tab then click a scenario again to see the updated result.
                      </p>
                    </div>

                  </div>
                );
              })()}
            </div>
          </div>

          <div className="px-6 py-3 border-t flex-shrink-0 flex items-center justify-between gap-2 bg-muted/20">
            <p className="text-[10px] text-muted-foreground">Simulation uses your current Behavior + Guardrail settings</p>
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs"
              onClick={() => { setSelectedSimInvoice(null); setShowSimulation(false); }}
              data-testid="button-close-simulation"
            >
              Close
            </Button>
          </div>

        </SheetContent>
      </Sheet>
    </>
  );
}

function GuardrailItem({ rule, agentType, onEdit, onDelete, onToggle }: {
  rule: AgentRule;
  agentType: AgentType;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
}) {
  const isHardStop = rule.category === "hard_stop";
  const isSystem = rule.isSystem;
  
  return (
    <div 
      className={`p-3 border rounded-md hover-elevate ${!rule.isActive ? 'opacity-60' : ''} ${isHardStop ? 'border-red-200 dark:border-red-800' : ''} ${isSystem ? 'bg-blue-50/50 dark:bg-blue-950/20' : ''}`} 
      data-testid={`guardrail-item-${rule.id}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isHardStop ? (
            <Ban className={`h-4 w-4 ${rule.isActive ? 'text-red-600' : 'text-muted-foreground'}`} />
          ) : (
            <Lightbulb className={`h-4 w-4 ${rule.isActive ? 'text-blue-600' : 'text-muted-foreground'}`} />
          )}
          <span className="text-sm font-medium">{rule.name}</span>
          {isSystem && (
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-400 bg-blue-100/50 dark:bg-blue-900/30">
              <Lock className="h-2 w-2 mr-0.5" />
              System
            </Badge>
          )}
          {!isSystem && (
            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
              Custom
            </Badge>
          )}
          {!rule.isActive && <Badge variant="secondary" className="text-xs">Disabled</Badge>}
        </div>
        <div className="flex gap-1 items-center">
          <Switch
            checked={rule.isActive}
            onCheckedChange={onToggle}
            className="scale-75"
            data-testid={`switch-guardrail-${rule.id}`}
          />
          {!isSystem && (
            <>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-6 w-6" 
                onClick={onEdit}
                data-testid={`button-edit-guardrail-${rule.id}`}
              >
                <Edit className="h-3 w-3" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-6 w-6" 
                onClick={onDelete}
                data-testid={`button-delete-guardrail-${rule.id}`}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </>
          )}
        </div>
      </div>
      <p className="text-xs text-muted-foreground mt-1">{rule.description}</p>
      <div className="flex items-center gap-2 mt-2 text-xs">
        <Badge variant="outline" className="text-xs">
          IF {agentFieldOptions[agentType].find(f => f.value === rule.conditionField)?.label || rule.conditionField} {rule.conditionOperator} {rule.conditionValue}
        </Badge>
        <span className="text-muted-foreground">→</span>
        <Badge variant={isHardStop ? "destructive" : "secondary"} className="text-xs">
          {[...hardStopActions, ...aiGuidanceActions].find(a => a.value === rule.actionType)?.label || 
           standardActions[agentType].find(a => a.value === rule.actionType)?.label || 
           rule.actionType}
          {rule.actionValue && `: ${rule.actionValue}`}
        </Badge>
      </div>
    </div>
  );
}

function MatchingAgentConfig() {
  const [priceTolerance, setPriceTolerance] = useState([2]);
  const [priceCap, setPriceCap] = useState("500");
  const [qtyTolerance, setQtyTolerance] = useState([5]);
  const [grTimingDays, setGrTimingDays] = useState([7]);
  const [partialMatch, setPartialMatch] = useState("route-exception");
  const [noPOAction, setNoPOAction] = useState("route-nopo");

  const [overrideRules, setOverrideRules] = useState<{
    id: string;
    condition: string;
    matchType: string;
    scope: string;
  }[]>([
    { id: "ovr-1", condition: "Vendor = Amazon Web Services", matchType: "2-way", scope: "Global" },
    { id: "ovr-2", condition: "Category = Intercompany", matchType: "2-way", scope: "Global" },
  ]);

  const [showAddOverride, setShowAddOverride] = useState(false);
  const [newCondition, setNewCondition] = useState("");
  const [newMatchType, setNewMatchType] = useState("2-way");

  const intelligencePreview = [
    { pattern: "Material / Goods invoices", matchType: "3-Way", matchLabel: "Invoice ↔ PO ↔ GR", basis: "Category + GR availability", volume: 847, confidence: 99, color: "violet" },
    { pattern: "Service invoices", matchType: "2-Way", matchLabel: "Invoice ↔ PO", basis: "No GR expected for services", volume: 312, confidence: 98, color: "blue" },
    { pattern: "Contract-backed invoices", matchType: "4-Way", matchLabel: "Invoice ↔ PO ↔ GR ↔ Contract", basis: "Contract reference detected", volume: 23, confidence: 96, color: "indigo" },
    { pattern: "PO-Free / Non-PO invoices", matchType: "No Match", matchLabel: "Routes to PO-Free handling", basis: "No PO reference on invoice", volume: 89, confidence: 94, color: "amber" },
  ];

  const colorMap: Record<string, { badge: string; dot: string; bar: string }> = {
    violet: { badge: "bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300", dot: "bg-violet-500", bar: "bg-violet-400" },
    blue: { badge: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300", dot: "bg-blue-500", bar: "bg-blue-400" },
    indigo: { badge: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300", dot: "bg-indigo-500", bar: "bg-indigo-400" },
    amber: { badge: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300", dot: "bg-amber-500", bar: "bg-amber-400" },
  };

  return (
    <div className="space-y-1">

      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <Wand2 className="h-4 w-4 text-violet-600" />
          Intelligent Match Strategy
        </p>
        <p className="text-xs text-muted-foreground">
          This agent automatically determines the appropriate match type for every invoice using invoice category, PO type, GR availability, contract linkage, and your vendor history. No manual configuration required.
        </p>
      </div>

      <div className="flex items-start gap-2 p-3 rounded-lg bg-violet-50 dark:bg-violet-950/20 border border-violet-200 dark:border-violet-800 mb-4">
        <Lightbulb className="h-3.5 w-3.5 text-violet-600 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-violet-700 dark:text-violet-300 leading-relaxed">
          Match type decisions are made by Alevate AP Intelligence using your historical patterns, ERP master data, and AP industry best practices. The preview below reflects how your invoices are currently being matched.
        </p>
      </div>

      <div className="space-y-2">
        {intelligencePreview.map((item) => {
          const colors = colorMap[item.color];
          return (
            <div key={item.pattern} className="flex items-center gap-3 p-3 rounded-lg border bg-muted/10 group" data-testid={`preview-match-${item.color}`}>
              <div className={`flex-shrink-0 px-2.5 py-1 rounded-md text-xs font-semibold text-center min-w-[68px] ${colors.badge}`}>
                {item.matchType}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${colors.dot}`} />
                  <p className="text-xs font-medium truncate">{item.pattern}</p>
                </div>
                <p className="text-[10px] text-muted-foreground mt-0.5 ml-3.5">
                  {item.matchLabel} · {item.basis}
                </p>
              </div>
              <div className="flex items-center gap-4 flex-shrink-0 hidden sm:flex">
                <div className="text-center min-w-[48px]">
                  <p className="text-xs font-semibold">{item.volume.toLocaleString()}</p>
                  <p className="text-[10px] text-muted-foreground">invoices</p>
                </div>
                <div className="text-center min-w-[44px]">
                  <p className="text-xs font-semibold text-green-600">{item.confidence}%</p>
                  <p className="text-[10px] text-muted-foreground">accuracy</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 p-3 rounded-lg bg-muted/30 border">
        <p className="text-xs font-medium flex items-center gap-1.5 mb-2">
          <ScanLine className="h-3.5 w-3.5 text-muted-foreground" />
          Signals used to determine match type
        </p>
        <div className="flex flex-wrap gap-1.5">
          {["Invoice category", "Goods Receipt availability", "Contract reference", "Vendor history", "PO type", "Line item description", "ERP master data", "Historical match patterns"].map((signal) => (
            <span key={signal} className="text-[10px] px-2 py-0.5 rounded-full bg-background border text-muted-foreground">{signal}</span>
          ))}
        </div>
      </div>

      <Separator className="my-5" />

      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <Target className="h-4 w-4 text-violet-600" />
          Match Tolerance Thresholds
        </p>
        <p className="text-xs text-muted-foreground">
          Define acceptable variance before the agent classifies a match as failed and routes to the Exception Resolver. Even a 0.1% variance beyond these thresholds will trigger exception handling.
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-sm">Price Tolerance</Label>
            <span className="text-sm font-mono font-medium">{priceTolerance[0]}%</span>
          </div>
          <Slider value={priceTolerance} onValueChange={setPriceTolerance} min={0} max={10} step={0.5} data-testid="slider-price-tolerance" />
          <div className="flex items-center gap-2 mt-1">
            <Label className="text-xs text-muted-foreground whitespace-nowrap">Absolute cap</Label>
            <Input value={priceCap} onChange={(e) => setPriceCap(e.target.value)} className="h-7 text-xs w-24" placeholder="e.g. 500" data-testid="input-price-cap" />
            <p className="text-xs text-muted-foreground">Agent uses whichever is lower</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-sm">Quantity Tolerance</Label>
            <span className="text-sm font-mono font-medium">{qtyTolerance[0]}%</span>
          </div>
          <Slider value={qtyTolerance} onValueChange={setQtyTolerance} min={0} max={15} step={1} data-testid="slider-qty-tolerance" />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-sm">GR Timing Window</Label>
            <span className="text-sm font-mono font-medium">±{grTimingDays[0]} days</span>
          </div>
          <Slider value={grTimingDays} onValueChange={setGrTimingDays} min={1} max={30} step={1} data-testid="slider-gr-timing" />
          <p className="text-xs text-muted-foreground">Accept GR posted within this window of the invoice date for 3-way match</p>
        </div>
      </div>

      <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/30 border mt-2">
        <AlertTriangle className="h-3.5 w-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-muted-foreground leading-relaxed">
          Any variance beyond these thresholds — even 0.01% — results in a Match Exception. The Exception Resolver Agent then analyzes the root cause and determines the appropriate resolution path. Configure exception handling in the Exception Resolver agent.
        </p>
      </div>

      <Separator className="my-5" />

      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          Partial Match Behavior
        </p>
        <p className="text-xs text-muted-foreground">When only some invoice lines match successfully within tolerance.</p>
      </div>

      <div className="space-y-1.5">
        <Label className="text-sm">When invoice has mixed match results</Label>
        <Select value={partialMatch} onValueChange={setPartialMatch}>
          <SelectTrigger data-testid="select-partial-match">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="route-exception">Route entire invoice to Exception Resolver</SelectItem>
            <SelectItem value="short-pay">Auto short-pay matched lines, route unmatched to Exception Resolver</SelectItem>
            <SelectItem value="hold">Hold entire invoice pending full match</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Separator className="my-5" />

      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <FileText className="h-4 w-4 text-rose-600" />
          PO-Free Invoice Handling
        </p>
        <p className="text-xs text-muted-foreground">Behavior for invoices with no PO reference. These bypass matching entirely.</p>
      </div>

      <div className="space-y-1.5">
        <Label className="text-sm">When no PO reference is found</Label>
        <Select value={noPOAction} onValueChange={setNoPOAction}>
          <SelectTrigger data-testid="select-no-po-action">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="route-nopo">Route to Non-PO approval queue</SelectItem>
            <SelectItem value="flag">Flag for human review — PO lookup required</SelectItem>
            <SelectItem value="block">Block — reject invoice, notify supplier</SelectItem>
            <SelectItem value="auto-code">Pass directly to Auto Coder for direct GL coding</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">Non-PO invoices skip the matching stage and follow this path instead</p>
      </div>

      <Separator className="my-5" />

      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-blue-600" />
          Match Type Override Rules
        </p>
        <p className="text-xs text-muted-foreground">
          Force a specific match type for particular vendors, categories, or business scenarios where the intelligent default doesn't apply. Use sparingly — the agent handles most cases automatically.
        </p>
      </div>

      <div className="space-y-2">
        {overrideRules.length === 0 && (
          <p className="text-xs text-muted-foreground text-center py-4 border border-dashed rounded-lg">
            No override rules configured. The agent handles all match type decisions automatically.
          </p>
        )}

        {overrideRules.map((rule) => (
          <div key={rule.id} className="flex items-center gap-2 p-3 rounded-lg border bg-muted/10 group" data-testid={`override-rule-${rule.id}`}>
            <GripVertical className="h-4 w-4 text-muted-foreground/40 flex-shrink-0 cursor-grab" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">{rule.condition}</p>
              <p className="text-[10px] text-muted-foreground">Force: {rule.matchType} match · {rule.scope}</p>
            </div>
            <Badge variant="outline" className="text-[10px] flex-shrink-0">{rule.matchType}</Badge>
            <Button
              variant="ghost"
              size="icon"
              className="opacity-0 group-hover:opacity-100 hover:text-destructive transition-opacity flex-shrink-0"
              onClick={() => setOverrideRules(prev => prev.filter(r => r.id !== rule.id))}
              data-testid={`button-remove-override-${rule.id}`}
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
        ))}
      </div>

      {showAddOverride ? (
        <div className="p-3 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/20 space-y-3 mt-2">
          <p className="text-xs font-medium text-blue-700 dark:text-blue-300">New Override Rule</p>
          <div className="space-y-2">
            <div className="space-y-1">
              <Label className="text-xs">Condition</Label>
              <Input
                value={newCondition}
                onChange={(e) => setNewCondition(e.target.value)}
                placeholder='e.g. "Vendor = Acme Corp" or "Category = Utilities"'
                className="h-8 text-xs"
                data-testid="input-override-condition"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Force Match Type</Label>
              <Select value={newMatchType} onValueChange={setNewMatchType}>
                <SelectTrigger className="h-8 text-xs" data-testid="select-override-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2-way">2-Way — Invoice ↔ PO</SelectItem>
                  <SelectItem value="3-way">3-Way — Invoice ↔ PO ↔ GR</SelectItem>
                  <SelectItem value="4-way">4-Way — Invoice ↔ PO ↔ GR ↔ Contract</SelectItem>
                  <SelectItem value="no-match">No Match — route to PO-free handling</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              className="h-7 text-xs"
              onClick={() => {
                if (newCondition.trim()) {
                  setOverrideRules(prev => [...prev, { id: `ovr-${Date.now()}`, condition: newCondition.trim(), matchType: newMatchType, scope: "Global" }]);
                  setNewCondition("");
                  setNewMatchType("2-way");
                  setShowAddOverride(false);
                }
              }}
              data-testid="button-save-override"
            >
              Add Rule
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs"
              onClick={() => { setShowAddOverride(false); setNewCondition(""); }}
              data-testid="button-cancel-override"
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="w-full mt-2 h-8 text-xs border-dashed"
          onClick={() => setShowAddOverride(true)}
          data-testid="button-add-override"
        >
          <PlusCircle className="h-3.5 w-3.5 mr-2" />
          Add Override Rule
        </Button>
      )}
    </div>
  );
}

function CodingAgentConfig() {
  const [activeCodeTypes, setActiveCodeTypes] = useState({
    gl: true, costCenter: true, profitCenter: true,
    wbs: false, refx: false, project: false,
  });
  const [priorityOrder, setPriorityOrder] = useState("historical");
  const [glThreshold, setGlThreshold] = useState([88]);
  const [ccThreshold, setCcThreshold] = useState([82]);
  const [wbsThreshold, setWbsThreshold] = useState([75]);
  const [splitEnabled, setSplitEnabled] = useState(true);
  const [maxSplitLines, setMaxSplitLines] = useState([4]);
  const [fallback, setFallback] = useState("suggest-3");
  const [fallbackGL, setFallbackGL] = useState("GL-9999");
  const [fallbackCC, setFallbackCC] = useState("CC-0000");

  const codeTypes = [
    { key: "gl", label: "GL Account", description: "General Ledger account assignment", required: true },
    { key: "costCenter", label: "Cost Center", description: "Cost center from ERP master data", required: true },
    { key: "profitCenter", label: "Profit Center", description: "Profit center assignment", required: false },
    { key: "wbs", label: "WBS Element", description: "Work breakdown structure for projects", required: false },
    { key: "refx", label: "RE-FX", description: "Real Estate Flexible coding", required: false },
    { key: "project", label: "Project Code", description: "Internal project reference", required: false },
  ] as const;

  return (
    <div className="space-y-1">
      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <Brain className="h-4 w-4 text-purple-600" />
          Active Code Types
        </p>
        <p className="text-xs text-muted-foreground">
          Enable only the code types applicable to your ERP configuration. Required types cannot be disabled.
        </p>
      </div>

      <div className="space-y-2">
        {codeTypes.map((ct) => (
          <div key={ct.key} className="flex items-center justify-between py-2 px-3 rounded-lg border bg-muted/10">
            <div className="flex items-center gap-3">
              <Switch
                checked={activeCodeTypes[ct.key as keyof typeof activeCodeTypes]}
                onCheckedChange={(v) => !ct.required && setActiveCodeTypes(prev => ({ ...prev, [ct.key]: v }))}
                disabled={ct.required}
                data-testid={`switch-codetype-${ct.key}`}
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{ct.label}</span>
                  {ct.required && (
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0">Required</Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{ct.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Separator className="my-5" />

      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-blue-600" />
          Coding Priority
        </p>
        <p className="text-xs text-muted-foreground">
          When multiple signals conflict, which source takes precedence?
        </p>
      </div>

      <div className="space-y-1.5">
        <Select value={priorityOrder} onValueChange={setPriorityOrder}>
          <SelectTrigger data-testid="select-coding-priority">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="historical">Historical Pattern → Vendor Default → CC Owner Rule → Manual Override</SelectItem>
            <SelectItem value="vendor-first">Vendor Default → Historical Pattern → CC Owner Rule → Manual Override</SelectItem>
            <SelectItem value="cc-owner-first">CC Owner Rule → Historical Pattern → Vendor Default → Manual Override</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">
          Manual overrides always take final precedence regardless of this setting
        </p>
      </div>

      <Separator className="my-5" />

      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <Gauge className="h-4 w-4 text-violet-600" />
          Confidence Thresholds by Code Type
        </p>
        <p className="text-xs text-muted-foreground">
          Set independent confidence requirements per code type. Higher-risk assignments (WBS, Project) typically require higher confidence.
        </p>
      </div>

      <div className="space-y-4">
        {[
          { label: "GL Account", value: glThreshold, setter: setGlThreshold, testId: "slider-gl-threshold", color: "text-purple-600" },
          { label: "Cost Center", value: ccThreshold, setter: setCcThreshold, testId: "slider-cc-threshold", color: "text-blue-600" },
          { label: "WBS / Project / RE-FX", value: wbsThreshold, setter: setWbsThreshold, testId: "slider-wbs-threshold", color: "text-amber-600" },
        ].map((item) => (
          <div key={item.label} className="space-y-1.5">
            <div className="flex justify-between">
              <Label className="text-sm">{item.label}</Label>
              <span className={`text-sm font-mono font-medium ${item.color}`}>{item.value[0]}%</span>
            </div>
            <Slider value={item.value} onValueChange={item.setter} min={50} max={100} step={5} data-testid={item.testId} />
          </div>
        ))}
      </div>

      <Separator className="my-5" />

      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <ArrowRight className="h-4 w-4 text-green-600" />
          Split Coding
        </p>
        <p className="text-xs text-muted-foreground">
          Allow a single invoice line to be split across multiple cost centers or GL accounts.
        </p>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
          <div>
            <Label className="text-sm">Enable Split Coding</Label>
            <p className="text-xs text-muted-foreground mt-0.5">
              Agent will suggest splits based on historical split patterns for this vendor
            </p>
          </div>
          <Switch checked={splitEnabled} onCheckedChange={setSplitEnabled} data-testid="switch-split-coding" />
        </div>

        {splitEnabled && (
          <div className="space-y-2 ml-4">
            <div className="flex justify-between">
              <Label className="text-sm">Maximum split lines per invoice line</Label>
              <span className="text-sm font-mono font-medium">{maxSplitLines[0]}</span>
            </div>
            <Slider value={maxSplitLines} onValueChange={setMaxSplitLines} min={2} max={10} step={1} data-testid="slider-max-splits" />
          </div>
        )}
      </div>

      <Separator className="my-5" />

      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          Fallback Behavior
        </p>
        <p className="text-xs text-muted-foreground">
          What happens when the agent cannot predict a code with sufficient confidence?
        </p>
      </div>

      <div className="space-y-3">
        <Select value={fallback} onValueChange={setFallback}>
          <SelectTrigger data-testid="select-coding-fallback">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="suggest-3">Suggest top 3 options for human selection</SelectItem>
            <SelectItem value="use-default">Use default fallback codes</SelectItem>
            <SelectItem value="hold">Hold invoice — require manual coding</SelectItem>
          </SelectContent>
        </Select>

        {fallback === "use-default" && (
          <div className="grid grid-cols-2 gap-3 mt-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Fallback GL Account</Label>
              <Input value={fallbackGL} onChange={(e) => setFallbackGL(e.target.value)} className="h-8 text-xs" placeholder="GL-9999" data-testid="input-fallback-gl" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Fallback Cost Center</Label>
              <Input value={fallbackCC} onChange={(e) => setFallbackCC(e.target.value)} className="h-8 text-xs" placeholder="CC-0000" data-testid="input-fallback-cc" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ValidationAgentConfig() {
  const [dupMode, setDupMode] = useState("fuzzy");
  const [dupWindow, setDupWindow] = useState("90");
  const [dupAction, setDupAction] = useState("block");
  const [bankChangeAction, setBankChangeAction] = useState("secondary-approval");
  const [mandatoryFields, setMandatoryFields] = useState({
    invoiceDate: true, dueDate: true, supplierName: true,
    poReference: false, taxId: true, bankDetails: true, lineItems: true,
  });
  const [countryRules, setCountryRules] = useState({
    eu_vat: true, us_w9: false, uk_vat: true,
    india_gst: false, australia_abn: false,
  });

  const mandatoryFieldList = [
    { key: "invoiceDate", label: "Invoice Date" },
    { key: "dueDate", label: "Due Date" },
    { key: "supplierName", label: "Supplier Name" },
    { key: "poReference", label: "PO Reference" },
    { key: "taxId", label: "Tax ID / VAT Number" },
    { key: "bankDetails", label: "Bank Details" },
    { key: "lineItems", label: "Line Item Detail" },
  ] as const;

  const countryRuleList = [
    { key: "eu_vat", label: "EU VAT Validation", desc: "Validates EU VAT numbers via VIES" },
    { key: "uk_vat", label: "UK VAT Validation", desc: "Validates UK VAT numbers post-Brexit" },
    { key: "us_w9", label: "US W-9 Compliance", desc: "Validates US tax ID and W-9 status" },
    { key: "india_gst", label: "India GST Validation", desc: "Validates GSTIN and IRN numbers" },
    { key: "australia_abn", label: "Australia ABN Check", desc: "Validates ABN via ABR lookup" },
  ] as const;

  return (
    <div className="space-y-1">
      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <FileCheck className="h-4 w-4 text-indigo-600" />
          Duplicate Detection
        </p>
        <p className="text-xs text-muted-foreground">
          Configure how aggressively the agent screens for duplicate invoice submissions.
        </p>
      </div>

      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Detection Mode</Label>
            <Select value={dupMode} onValueChange={setDupMode}>
              <SelectTrigger className="h-8 text-xs" data-testid="select-dup-mode">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="exact">Exact match only</SelectItem>
                <SelectItem value="fuzzy">Fuzzy match (catches reformatted dupes)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Lookback Window</Label>
            <Select value={dupWindow} onValueChange={setDupWindow}>
              <SelectTrigger className="h-8 text-xs" data-testid="select-dup-window">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30">30 days</SelectItem>
                <SelectItem value="60">60 days</SelectItem>
                <SelectItem value="90">90 days</SelectItem>
                <SelectItem value="180">180 days</SelectItem>
                <SelectItem value="365">12 months</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-sm">On Duplicate Detected</Label>
          <Select value={dupAction} onValueChange={setDupAction}>
            <SelectTrigger data-testid="select-dup-action">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="block">Block & reject — notify supplier</SelectItem>
              <SelectItem value="flag">Flag for human review</SelectItem>
              <SelectItem value="hold">Hold pending manual confirmation</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Separator className="my-5" />

      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-green-600" />
          Mandatory Field Rules
        </p>
        <p className="text-xs text-muted-foreground">
          Invoices missing these fields will be held for remediation before downstream processing.
        </p>
      </div>

      <div className="space-y-2">
        {mandatoryFieldList.map((field) => (
          <div key={field.key} className="flex items-center gap-3 py-1.5 px-3 rounded-md hover:bg-muted/30">
            <Checkbox
              checked={mandatoryFields[field.key as keyof typeof mandatoryFields]}
              onCheckedChange={(v) => setMandatoryFields(prev => ({ ...prev, [field.key]: !!v }))}
              data-testid={`checkbox-field-${field.key}`}
            />
            <Label className="text-sm font-normal cursor-pointer">{field.label}</Label>
          </div>
        ))}
      </div>

      <Separator className="my-5" />

      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <Shield className="h-4 w-4 text-rose-600" />
          Bank Detail Change Validation
        </p>
        <p className="text-xs text-muted-foreground">
          Bank account changes are a primary fraud vector. Define the response when a supplier's bank details change on a submitted invoice.
        </p>
      </div>

      <div className="space-y-1.5">
        <Label className="text-sm">On bank detail change detected</Label>
        <Select value={bankChangeAction} onValueChange={setBankChangeAction}>
          <SelectTrigger data-testid="select-bank-change">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="block">Block — hold all payments to this supplier</SelectItem>
            <SelectItem value="secondary-approval">Require secondary approval before payment</SelectItem>
            <SelectItem value="flag">Flag for AP Manager review</SelectItem>
            <SelectItem value="notify-only">Notify only — continue processing</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">
          Recommended: Secondary approval or Block for all bank change events
        </p>
      </div>

      <Separator className="my-5" />

      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <Globe className="h-4 w-4 text-blue-600" />
          Country-Specific Validation Rules
        </p>
        <p className="text-xs text-muted-foreground">
          Rules activate automatically when supplier country matches. Enable only the jurisdictions relevant to your supplier base.
        </p>
      </div>

      <div className="space-y-2">
        {countryRuleList.map((rule) => (
          <div key={rule.key} className="flex items-center justify-between py-2 px-3 rounded-lg border bg-muted/10">
            <div>
              <Label className="text-sm">{rule.label}</Label>
              <p className="text-xs text-muted-foreground">{rule.desc}</p>
            </div>
            <Switch
              checked={countryRules[rule.key as keyof typeof countryRules]}
              onCheckedChange={(v) => setCountryRules(prev => ({ ...prev, [rule.key]: v }))}
              data-testid={`switch-country-${rule.key}`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function ExceptionAgentConfig({
  exceptionRules,
  setExceptionRules,
  rootCauseMin,
  setRootCauseMin,
}: {
  exceptionRules: ExRule[];
  setExceptionRules: React.Dispatch<React.SetStateAction<ExRule[]>>;
  rootCauseMin: number[];
  setRootCauseMin: React.Dispatch<React.SetStateAction<number[]>>;
}) {

  type ExceptionCategory = "variance" | "structural" | "fraud";
  type SlaUrgency = "critical" | "standard" | "low";

  interface ExceptionRule {
    type: string;
    category: ExceptionCategory;
    description: string;
    volume: number;
    canAutoResolve: boolean;
    autoResolveThreshold: number;
    autoResolveCap: number;
    escalateTo: string;
    slaHours: number;
    slaUrgency: SlaUrgency;
  }

  const [agingThreshold, setAgingThreshold] = useState([7]);
  const [patternSensitivity, setPatternSensitivity] = useState("medium");

  const escalationOptions = [
    "AP Manager", "Finance Director", "Tax Team", "Procurement",
    "Warehouse Manager", "Requestor", "Controller", "CFO",
  ];

  const updateRule = (idx: number, patch: Partial<ExceptionRule>) => {
    setExceptionRules(prev => {
      const next = [...prev];
      next[idx] = { ...next[idx], ...patch };
      return next;
    });
  };

  const slaColor = (urgency: SlaUrgency) => ({
    critical: "text-red-600 dark:text-red-400",
    standard: "text-amber-600 dark:text-amber-400",
    low: "text-muted-foreground",
  }[urgency]);

  const slaBarColor = (urgency: SlaUrgency) => ({
    critical: "bg-red-500",
    standard: "bg-amber-500",
    low: "bg-slate-400",
  }[urgency]);

  const varianceRules = exceptionRules
    .map((r, i) => ({ rule: r, idx: i }))
    .filter(({ rule }) => rule.category === "variance");

  const structuralRules = exceptionRules
    .map((r, i) => ({ rule: r, idx: i }))
    .filter(({ rule }) => rule.category === "structural");

  const fraudRules = exceptionRules
    .map((r, i) => ({ rule: r, idx: i }))
    .filter(({ rule }) => rule.category === "fraud");

  const SectionHeader = ({ label, sublabel }: { label: string; sublabel: string }) => (
    <div className="flex items-center gap-2 pt-1 pb-2">
      <div className="h-px flex-1 bg-border" />
      <div className="text-center">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground px-2">
          {label}
        </span>
        <p className="text-[9px] text-muted-foreground/60">{sublabel}</p>
      </div>
      <div className="h-px flex-1 bg-border" />
    </div>
  );

  return (
    <div className="space-y-1">

      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <Zap className="h-4 w-4 text-orange-600" />
          Exception Handling Matrix
        </p>
        <p className="text-xs text-muted-foreground">
          Rules governing how the agent handles each exception type. Variance exceptions support auto-resolution within thresholds. Structural and fraud exceptions always require human review.
        </p>
      </div>

      <div className="p-3 rounded-lg border border-violet-200 dark:border-violet-800 bg-violet-50/50 dark:bg-violet-950/20 space-y-2 mb-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Brain className="h-3.5 w-3.5 text-violet-600" />
            <Label className="text-xs font-semibold text-violet-800 dark:text-violet-300">
              Minimum Root Cause Confidence for Auto-Resolve
            </Label>
          </div>
          <span className="text-sm font-bold font-mono text-violet-700 dark:text-violet-400">
            {rootCauseMin[0]}%
          </span>
        </div>
        <Slider
          value={rootCauseMin}
          onValueChange={setRootCauseMin}
          min={60}
          max={99}
          step={5}
          data-testid="slider-root-cause-min"
        />
        <p className="text-[10px] text-violet-700/80 dark:text-violet-400/80 leading-relaxed">
          Even if a variance is within threshold, the agent will not auto-resolve unless it has identified the root cause at this confidence level. Guards against resolving exceptions where the cause is ambiguous (e.g., could be a price update or could be fraud).
        </p>
      </div>

      <SectionHeader label="Variance Exceptions" sublabel="Threshold + absolute cap + escalation + SLA" />

      <div className="space-y-3">
        {varianceRules.map(({ rule, idx }) => (
          <div
            key={rule.type}
            className="rounded-lg border border-orange-100 dark:border-orange-900/40 overflow-hidden"
            data-testid={`exception-row-${rule.type.toLowerCase().replace(/ /g, "-")}`}
          >
            <div className="flex items-center justify-between gap-2 px-3 py-2 bg-orange-50/60 dark:bg-orange-950/20 border-b border-orange-100 dark:border-orange-900/40">
              <div className="flex items-center gap-2.5">
                <div className="flex flex-col">
                  <span className="text-xs font-semibold">{rule.type}</span>
                  <span className="text-[10px] text-muted-foreground leading-tight mt-0.5">{rule.description}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-[10px] text-muted-foreground">{rule.volume}/mo</span>
                <Badge variant="secondary" className="text-[9px] px-1.5 py-0 bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400">
                  Can auto-resolve
                </Badge>
              </div>
            </div>

            <div className="px-3 py-2.5 bg-background grid grid-cols-4 gap-2 items-end">
              <div className="space-y-1">
                <Label className="text-[10px] text-muted-foreground uppercase tracking-wide flex items-center gap-1">
                  Threshold
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="h-2.5 w-2.5 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent className="text-xs max-w-[180px]">
                      Auto-resolve if variance is within this percentage
                    </TooltipContent>
                  </Tooltip>
                </Label>
                <div className="flex items-center gap-1">
                  <Input
                    value={rule.autoResolveThreshold}
                    onChange={(e) => updateRule(idx, { autoResolveThreshold: Number(e.target.value) })}
                    className="h-7 text-xs text-center font-mono"
                    data-testid={`input-threshold-${idx}`}
                  />
                  <span className="text-xs text-muted-foreground font-mono flex-shrink-0">%</span>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-[10px] text-muted-foreground uppercase tracking-wide flex items-center gap-1">
                  Abs. Cap
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="h-2.5 w-2.5 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent className="text-xs max-w-[200px]">
                      Auto-resolve only if the absolute variance amount is also under this value. Agent uses whichever limit is more restrictive. Set to 0 to disable.
                    </TooltipContent>
                  </Tooltip>
                </Label>
                <div className="flex items-center gap-1">
                  <span className="text-xs text-muted-foreground font-mono flex-shrink-0">$</span>
                  <Input
                    value={rule.autoResolveCap}
                    onChange={(e) => updateRule(idx, { autoResolveCap: Number(e.target.value) })}
                    className="h-7 text-xs font-mono"
                    placeholder="0 = off"
                    data-testid={`input-cap-${idx}`}
                  />
                </div>
                {rule.autoResolveCap > 0 && (
                  <p className="text-[9px] text-muted-foreground">
                    {"\u2264"} ${rule.autoResolveCap.toLocaleString()} AND {"\u2264"} {rule.autoResolveThreshold}%
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <Label className="text-[10px] text-muted-foreground uppercase tracking-wide">Escalate To</Label>
                <Select value={rule.escalateTo} onValueChange={(v) => updateRule(idx, { escalateTo: v })}>
                  <SelectTrigger className="h-7 text-xs" data-testid={`select-escalate-${idx}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {escalationOptions.map(opt => (
                      <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-[10px] text-muted-foreground uppercase tracking-wide flex items-center gap-1">
                  <Clock3 className="h-2.5 w-2.5" />
                  SLA
                </Label>
                <div className="flex items-center gap-1">
                  <Input
                    value={rule.slaHours}
                    onChange={(e) => updateRule(idx, { slaHours: Number(e.target.value) })}
                    className={`h-7 text-xs font-mono text-center ${slaColor(rule.slaUrgency)}`}
                    data-testid={`input-sla-${idx}`}
                  />
                  <span className="text-xs text-muted-foreground flex-shrink-0">hrs</span>
                </div>
                <div className={`h-1 rounded-full w-full mt-0.5 ${slaBarColor(rule.slaUrgency)} opacity-40`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <SectionHeader label="Structural Exceptions" sublabel="Always manual — escalation + SLA only" />

      <div className="space-y-3">
        {structuralRules.map(({ rule, idx }) => (
          <div
            key={rule.type}
            className="rounded-lg border overflow-hidden"
            data-testid={`exception-row-${rule.type.toLowerCase().replace(/ /g, "-")}`}
          >
            <div className="flex items-center justify-between gap-2 px-3 py-2 bg-muted/30 border-b">
              <div className="flex flex-col">
                <span className="text-xs font-semibold">{rule.type}</span>
                <span className="text-[10px] text-muted-foreground leading-tight mt-0.5">{rule.description}</span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-[10px] text-muted-foreground">{rule.volume}/mo</span>
                <Badge variant="secondary" className="text-[9px] px-1.5 py-0">Manual Review</Badge>
              </div>
            </div>

            <div className="px-3 py-2.5 bg-background space-y-2">
              <p className="text-[10px] text-muted-foreground flex items-center gap-1.5 italic">
                <HelpCircle className="h-3 w-3 flex-shrink-0" />
                No numeric threshold applies — structural root causes require human investigation to resolve.
              </p>
              <div className="grid grid-cols-2 gap-2 items-end">
                <div className="space-y-1">
                  <Label className="text-[10px] text-muted-foreground uppercase tracking-wide">Escalate To</Label>
                  <Select value={rule.escalateTo} onValueChange={(v) => updateRule(idx, { escalateTo: v })}>
                    <SelectTrigger className="h-7 text-xs" data-testid={`select-escalate-${idx}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {escalationOptions.map(opt => (
                        <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-[10px] text-muted-foreground uppercase tracking-wide flex items-center gap-1">
                    <Clock3 className="h-2.5 w-2.5" />
                    SLA
                  </Label>
                  <div className="flex items-center gap-1">
                    <Input
                      value={rule.slaHours}
                      onChange={(e) => updateRule(idx, { slaHours: Number(e.target.value) })}
                      className={`h-7 text-xs font-mono text-center ${slaColor(rule.slaUrgency)}`}
                      data-testid={`input-sla-${idx}`}
                    />
                    <span className="text-xs text-muted-foreground flex-shrink-0">hrs</span>
                  </div>
                  <div className={`h-1 rounded-full w-full mt-0.5 ${slaBarColor(rule.slaUrgency)} opacity-40`} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <SectionHeader label="Fraud & Compliance Exceptions" sublabel="Hard stop — auto-resolution permanently blocked" />

      <div className="space-y-3">
        {fraudRules.map(({ rule, idx }) => (
          <div
            key={rule.type}
            className="rounded-lg border border-red-200 dark:border-red-900/60 overflow-hidden"
            data-testid={`exception-row-${rule.type.toLowerCase().replace(/ /g, "-")}`}
          >
            <div className="flex items-center justify-between gap-2 px-3 py-2 bg-red-50/60 dark:bg-red-950/20 border-b border-red-200 dark:border-red-900/60">
              <div className="flex flex-col">
                <span className="text-xs font-semibold">{rule.type}</span>
                <span className="text-[10px] text-muted-foreground leading-tight mt-0.5">{rule.description}</span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-[10px] text-muted-foreground">{rule.volume}/mo</span>
                <Badge className="text-[9px] px-1.5 py-0 bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 flex items-center gap-1">
                  <Lock className="h-2.5 w-2.5" />
                  Hard Stop
                </Badge>
              </div>
            </div>

            <div className="px-3 py-2.5 bg-background space-y-2">
              <div className="flex items-start gap-2 p-2 rounded-md bg-red-50/50 dark:bg-red-950/10 border border-red-100 dark:border-red-900/40">
                <AlertOctagon className="h-3.5 w-3.5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-[10px] text-red-700 dark:text-red-400 leading-relaxed">
                  Auto-resolution is permanently blocked by System Guardrail. This exception type always requires human review — potential payment fraud cannot be algorithmically dismissed.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 items-end">
                <div className="space-y-1">
                  <Label className="text-[10px] text-muted-foreground uppercase tracking-wide">Escalate To</Label>
                  <Select value={rule.escalateTo} onValueChange={(v) => updateRule(idx, { escalateTo: v })}>
                    <SelectTrigger className="h-7 text-xs" data-testid={`select-escalate-${idx}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {escalationOptions.map(opt => (
                        <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-[10px] text-muted-foreground uppercase tracking-wide flex items-center gap-1">
                    <Clock3 className="h-2.5 w-2.5" />
                    SLA (urgent)
                  </Label>
                  <div className="flex items-center gap-1">
                    <Input
                      value={rule.slaHours}
                      onChange={(e) => updateRule(idx, { slaHours: Number(e.target.value) })}
                      className="h-7 text-xs font-mono text-center text-red-600 dark:text-red-400 border-red-200 dark:border-red-800"
                      data-testid={`input-sla-${idx}`}
                    />
                    <span className="text-xs text-muted-foreground flex-shrink-0">hrs</span>
                  </div>
                  <div className="h-1 rounded-full w-full mt-0.5 bg-red-500 opacity-60" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Separator className="my-5" />

      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <Activity className="h-4 w-4 text-violet-600" />
          Pattern Detection & Priority
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label className="text-sm">Pattern Grouping Sensitivity</Label>
          <Select value={patternSensitivity} onValueChange={setPatternSensitivity}>
            <SelectTrigger data-testid="select-pattern-sensitivity">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="high">High — group loosely similar exceptions</SelectItem>
              <SelectItem value="medium">Medium — group same type + same vendor</SelectItem>
              <SelectItem value="low">Low — only group exact root cause matches</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            Higher sensitivity enables more bulk resolutions but may over-group unrelated items
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between gap-2">
            <Label className="text-sm">Aging Priority Threshold</Label>
            <span className="text-sm font-mono font-medium">{agingThreshold[0]} days</span>
          </div>
          <Slider value={agingThreshold} onValueChange={setAgingThreshold} min={1} max={30} step={1} data-testid="slider-aging-threshold" />
          <p className="text-xs text-muted-foreground">
            Exceptions older than this are marked Priority and surfaced first in the Resolution Center
          </p>
        </div>
      </div>

    </div>
  );
}

function VendorAgentConfig() {
  const [channel, setChannel] = useState("email");
  const [tone, setTone] = useState("professional");
  const [reminderDays, setReminderDays] = useState([3]);
  const [maxReminders, setMaxReminders] = useState([3]);
  const [escalateAfter, setEscalateAfter] = useState("AP Manager");
  const [weekendBlackout, setWeekendBlackout] = useState(true);
  const [autoClose, setAutoClose] = useState(true);
  const [multilingual, setMultilingual] = useState(false);

  const escalationOptions = ["AP Manager", "Finance Director", "Procurement Lead", "Account Owner"];

  return (
    <div className="space-y-1">
      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-cyan-600" />
          Communication Channel & Tone
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-sm">Primary Channel</Label>
          <Select value={channel} onValueChange={setChannel}>
            <SelectTrigger data-testid="select-comm-channel">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="email">Email only</SelectItem>
              <SelectItem value="portal">Supplier Portal only</SelectItem>
              <SelectItem value="both">Email + Portal</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm">Communication Tone</Label>
          <Select value={tone} onValueChange={setTone}>
            <SelectTrigger data-testid="select-comm-tone">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="formal">Formal</SelectItem>
              <SelectItem value="professional">Professional</SelectItem>
              <SelectItem value="friendly">Friendly</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Separator className="my-5" />

      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <Clock className="h-4 w-4 text-blue-600" />
          Reminder Cadence
        </p>
        <p className="text-xs text-muted-foreground">
          Global defaults applied to all communication types.
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between">
            <Label className="text-sm">Reminder Interval</Label>
            <span className="text-sm font-mono font-medium">Every {reminderDays[0]} days</span>
          </div>
          <Slider value={reminderDays} onValueChange={setReminderDays} min={1} max={14} step={1} data-testid="slider-reminder-days" />
        </div>
        <div className="space-y-2">
          <div className="flex justify-between">
            <Label className="text-sm">Maximum Reminders Before Escalation</Label>
            <span className="text-sm font-mono font-medium">{maxReminders[0]} reminders</span>
          </div>
          <Slider value={maxReminders} onValueChange={setMaxReminders} min={1} max={5} step={1} data-testid="slider-max-reminders" />
        </div>
      </div>

      <Separator className="my-5" />

      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <ArrowRight className="h-4 w-4 text-orange-600" />
          Escalation & Automation
        </p>
      </div>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label className="text-sm">Escalate to (after max reminders)</Label>
          <Select value={escalateAfter} onValueChange={setEscalateAfter}>
            <SelectTrigger data-testid="select-comm-escalate">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {escalationOptions.map(opt => (
                <SelectItem key={opt} value={opt}>{opt}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {[
          { state: weekendBlackout, setter: setWeekendBlackout, label: "Weekend Blackout", desc: "No outbound communications on Saturday or Sunday", testId: "switch-weekend-blackout" },
          { state: autoClose, setter: setAutoClose, label: "Auto-close on Supplier Response", desc: "Mark communication resolved when supplier replies and route back to processing", testId: "switch-auto-close" },
          { state: multilingual, setter: setMultilingual, label: "Multilingual Templates", desc: "Detect supplier language and send in their preferred language where templates are available", testId: "switch-multilingual" },
        ].map((item) => (
          <div key={item.testId} className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
            <div>
              <Label className="text-sm">{item.label}</Label>
              <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
            </div>
            <Switch checked={item.state} onCheckedChange={item.setter} data-testid={item.testId} />
          </div>
        ))}
      </div>
    </div>
  );
}

function ApprovalAgentConfig() {
  const [autoApproveAmount, setAutoApproveAmount] = useState(true);
  const [autoApproveAmountLimit, setAutoApproveAmountLimit] = useState("500");
  const [autoApproveTrustedVendor, setAutoApproveTrustedVendor] = useState(true);
  const [trustedVendorMinHistory, setTrustedVendorMinHistory] = useState([12]);
  const [autoApproveRecurring, setAutoApproveRecurring] = useState(true);
  const [recurringTolerance, setRecurringTolerance] = useState([5]);
  const [autoApproveFullMatch, setAutoApproveFullMatch] = useState(true);
  const [routing, setRouting] = useState("hierarchical");
  const [allowDelegation, setAllowDelegation] = useState(true);
  const [oooAction, setOooAction] = useState("escalate-backup");
  const [oooHours, setOooHours] = useState([24]);
  const [earlyPaymentPriority, setEarlyPaymentPriority] = useState(true);
  const [slaL1, setSlaL1] = useState([24]);
  const [slaL2, setSlaL2] = useState([48]);
  const [historicalPatternMin, setHistoricalPatternMin] = useState([5]);

  return (
    <div className="space-y-1">
      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-green-600" />
          Auto-Approval Rules
        </p>
        <p className="text-xs text-muted-foreground">
          Invoices matching ANY enabled rule below will be approved autonomously without human intervention.
        </p>
      </div>

      <div className="space-y-3">
        <div className={`p-3 rounded-lg border transition-colors ${autoApproveAmount ? "border-green-200 bg-green-50 dark:bg-green-950/20 dark:border-green-800" : "border-muted bg-muted/10"}`}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Switch checked={autoApproveAmount} onCheckedChange={setAutoApproveAmount} data-testid="switch-autoapprove-amount" />
              <Label className="text-sm font-medium">Amount Threshold</Label>
            </div>
          </div>
          {autoApproveAmount && (
            <div className="flex items-center gap-2 ml-9">
              <Label className="text-xs text-muted-foreground whitespace-nowrap">Auto-approve if total under</Label>
              <Input value={autoApproveAmountLimit} onChange={(e) => setAutoApproveAmountLimit(e.target.value)} className="h-7 text-xs w-24" placeholder="500" data-testid="input-autoapprove-limit" />
              <Label className="text-xs text-muted-foreground">(company currency)</Label>
            </div>
          )}
        </div>

        <div className={`p-3 rounded-lg border transition-colors ${autoApproveTrustedVendor ? "border-green-200 bg-green-50 dark:bg-green-950/20 dark:border-green-800" : "border-muted bg-muted/10"}`}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Switch checked={autoApproveTrustedVendor} onCheckedChange={setAutoApproveTrustedVendor} data-testid="switch-autoapprove-vendor" />
              <Label className="text-sm font-medium">Trusted Vendor + Historical Pattern</Label>
            </div>
          </div>
          {autoApproveTrustedVendor && (
            <div className="ml-9 space-y-2">
              <p className="text-xs text-muted-foreground">
                Auto-approve when invoice matches established approval patterns for this vendor/amount/cost center combination
              </p>
              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <Label className="text-xs">Min. prior approvals required</Label>
                  <span className="text-xs font-mono font-medium">{historicalPatternMin[0]} approvals</span>
                </div>
                <Slider value={historicalPatternMin} onValueChange={setHistoricalPatternMin} min={3} max={20} step={1} data-testid="slider-pattern-min" />
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <Label className="text-xs">Pattern lookback period</Label>
                  <span className="text-xs font-mono font-medium">{trustedVendorMinHistory[0]} months</span>
                </div>
                <Slider value={trustedVendorMinHistory} onValueChange={setTrustedVendorMinHistory} min={3} max={24} step={1} data-testid="slider-vendor-history" />
              </div>
            </div>
          )}
        </div>

        <div className={`p-3 rounded-lg border transition-colors ${autoApproveRecurring ? "border-green-200 bg-green-50 dark:bg-green-950/20 dark:border-green-800" : "border-muted bg-muted/10"}`}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Switch checked={autoApproveRecurring} onCheckedChange={setAutoApproveRecurring} data-testid="switch-autoapprove-recurring" />
              <Label className="text-sm font-medium">Recurring Invoice Match</Label>
            </div>
          </div>
          {autoApproveRecurring && (
            <div className="ml-9 space-y-2">
              <p className="text-xs text-muted-foreground">
                Same vendor, same amount within tolerance, consistent monthly pattern
              </p>
              <div className="flex justify-between">
                <Label className="text-xs">Amount variation tolerance</Label>
                <span className="text-xs font-mono font-medium">±{recurringTolerance[0]}%</span>
              </div>
              <Slider value={recurringTolerance} onValueChange={setRecurringTolerance} min={0} max={10} step={1} data-testid="slider-recurring-tolerance" />
            </div>
          )}
        </div>

        <div className={`p-3 rounded-lg border transition-colors ${autoApproveFullMatch ? "border-green-200 bg-green-50 dark:bg-green-950/20 dark:border-green-800" : "border-muted bg-muted/10"}`}>
          <div className="flex items-center gap-2">
            <Switch checked={autoApproveFullMatch} onCheckedChange={setAutoApproveFullMatch} data-testid="switch-autoapprove-match" />
            <div>
              <Label className="text-sm font-medium">PO-Backed with Full 3-Way Match</Label>
              <p className="text-xs text-muted-foreground mt-0.5">
                Auto-approve when invoice achieves 100% match with PO and GR within configured tolerances
              </p>
            </div>
          </div>
        </div>
      </div>

      <Separator className="my-5" />

      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <Users className="h-4 w-4 text-blue-600" />
          Routing & Delegation
        </p>
      </div>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label className="text-sm">Approval Routing Strategy</Label>
          <Select value={routing} onValueChange={setRouting}>
            <SelectTrigger data-testid="select-routing">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="hierarchical">Hierarchical — follows org chart</SelectItem>
              <SelectItem value="sequential">Sequential — one approver at a time</SelectItem>
              <SelectItem value="parallel">Parallel — all approvers simultaneously</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
          <div>
            <Label className="text-sm">Allow Delegation</Label>
            <p className="text-xs text-muted-foreground mt-0.5">
              Approvers can delegate to a qualified backup within their authority level
            </p>
          </div>
          <Switch checked={allowDelegation} onCheckedChange={setAllowDelegation} data-testid="switch-delegation" />
        </div>

        <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
          <div>
            <Label className="text-sm">Early Payment Discount Priority</Label>
            <p className="text-xs text-muted-foreground mt-0.5">
              Invoices with active discount windows are moved to front of approval queue
            </p>
          </div>
          <Switch checked={earlyPaymentPriority} onCheckedChange={setEarlyPaymentPriority} data-testid="switch-early-payment-priority" />
        </div>
      </div>

      <Separator className="my-5" />

      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <Clock className="h-4 w-4 text-amber-600" />
          Out-of-Office Handling & SLA
        </p>
      </div>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label className="text-sm">When approver is OOO</Label>
          <Select value={oooAction} onValueChange={setOooAction}>
            <SelectTrigger data-testid="select-ooo-action">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="escalate-backup">Reassign to designated backup approver</SelectItem>
              <SelectItem value="escalate-next-level">Escalate to next approval level</SelectItem>
              <SelectItem value="wait-return">Wait for return (up to SLA limit)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between">
            <Label className="text-sm">OOO Escalation Trigger</Label>
            <span className="text-sm font-mono font-medium">After {oooHours[0]}h OOO</span>
          </div>
          <Slider value={oooHours} onValueChange={setOooHours} min={4} max={72} step={4} data-testid="slider-ooo-hours" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label className="text-xs">Level 1 SLA</Label>
              <span className="text-xs font-mono">{slaL1[0]}h</span>
            </div>
            <Slider value={slaL1} onValueChange={setSlaL1} min={4} max={72} step={4} data-testid="slider-sla-l1" />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label className="text-xs">Level 2 SLA</Label>
              <span className="text-xs font-mono">{slaL2[0]}h</span>
            </div>
            <Slider value={slaL2} onValueChange={setSlaL2} min={4} max={120} step={4} data-testid="slider-sla-l2" />
          </div>
        </div>
      </div>
    </div>
  );
}

function EarlyPaymentAgentConfig() {
  const [discountTerms, setDiscountTerms] = useState({ net10: true, twoTen: true, dynamic: false });
  const [minDiscountPct, setMinDiscountPct] = useState([1]);
  const [cashReserveEnabled, setCashReserveEnabled] = useState(false);
  const [cashReserveAmount, setCashReserveAmount] = useState("50000");
  const [vendorMode, setVendorMode] = useState("opt-out");
  const [notifyHoursBeforeExpiry, setNotifyHoursBeforeExpiry] = useState([4]);
  const [autoApproveForDiscount, setAutoApproveForDiscount] = useState(false);

  return (
    <div className="space-y-1">
      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <Zap className="h-4 w-4 text-amber-500" />
          Discount Terms to Monitor
        </p>
        <p className="text-xs text-muted-foreground">
          Agent watches for these payment term structures and acts before windows close.
        </p>
      </div>

      <div className="space-y-2">
        {[
          { key: "net10", label: "Net 10", desc: "Full payment due within 10 days" },
          { key: "twoTen", label: "2/10 Net 30", desc: "2% discount if paid within 10 days" },
          { key: "dynamic", label: "Dynamic Discounting", desc: "Supplier-offered sliding early payment rates" },
        ].map((term) => (
          <div key={term.key} className="flex items-center justify-between p-3 rounded-lg border bg-muted/10">
            <div>
              <Label className="text-sm">{term.label}</Label>
              <p className="text-xs text-muted-foreground">{term.desc}</p>
            </div>
            <Switch
              checked={discountTerms[term.key as keyof typeof discountTerms]}
              onCheckedChange={(v) => setDiscountTerms(prev => ({ ...prev, [term.key]: v }))}
              data-testid={`switch-term-${term.key}`}
            />
          </div>
        ))}
      </div>

      <Separator className="my-5" />

      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between">
            <Label className="text-sm">Minimum Discount Worth Capturing</Label>
            <span className="text-sm font-mono font-medium">{minDiscountPct[0]}%</span>
          </div>
          <Slider value={minDiscountPct} onValueChange={setMinDiscountPct} min={0.5} max={5} step={0.5} data-testid="slider-min-discount" />
          <p className="text-xs text-muted-foreground">Discounts below this rate are ignored</p>
        </div>

        <div className={`p-3 rounded-lg border transition-colors ${cashReserveEnabled ? "border-blue-200 bg-blue-50 dark:bg-blue-950/20 dark:border-blue-800" : "border-muted bg-muted/10"}`}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Switch checked={cashReserveEnabled} onCheckedChange={setCashReserveEnabled} data-testid="switch-cash-reserve" />
              <Label className="text-sm font-medium">Cash Reserve Check</Label>
            </div>
          </div>
          {cashReserveEnabled && (
            <div className="flex items-center gap-2 ml-9">
              <Label className="text-xs text-muted-foreground whitespace-nowrap">Only capture when available cash exceeds</Label>
              <Input value={cashReserveAmount} onChange={(e) => setCashReserveAmount(e.target.value)} className="h-7 text-xs w-28" data-testid="input-cash-reserve" />
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <Label className="text-sm">Vendor Eligibility Model</Label>
          <Select value={vendorMode} onValueChange={setVendorMode}>
            <SelectTrigger data-testid="select-vendor-mode">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="opt-out">All vendors eligible (opt-out model)</SelectItem>
              <SelectItem value="opt-in">Only pre-approved vendors (opt-in)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between">
            <Label className="text-sm">Alert AP before discount expiry</Label>
            <span className="text-sm font-mono font-medium">{notifyHoursBeforeExpiry[0]}h before</span>
          </div>
          <Slider value={notifyHoursBeforeExpiry} onValueChange={setNotifyHoursBeforeExpiry} min={1} max={24} step={1} data-testid="slider-expiry-alert" />
        </div>

        <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
          <div>
            <Label className="text-sm">Auto-approve to Capture Discount</Label>
            <p className="text-xs text-muted-foreground mt-0.5">
              Bypass normal approval flow for eligible discount invoices. Use only for trusted vendors.
            </p>
          </div>
          <Switch checked={autoApproveForDiscount} onCheckedChange={setAutoApproveForDiscount} data-testid="switch-auto-approve-discount" />
        </div>
      </div>
    </div>
  );
}

function AccrualsAgentConfig() {
  const [grAgeDays, setGrAgeDays] = useState([5]);
  const [recurringConfidence, setRecurringConfidence] = useState([75]);
  const [postMode, setPostMode] = useState("suggest");
  const [reversalMode, setReversalMode] = useState("auto-day1");
  const [includePartialGR, setIncludePartialGR] = useState(true);
  const [minAccrualAmount, setMinAccrualAmount] = useState("100");
  const [notifyController, setNotifyController] = useState(true);

  return (
    <div className="space-y-1">
      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-indigo-600" />
          Accrual Trigger Rules
        </p>
        <p className="text-xs text-muted-foreground">
          Define when the agent should generate an accrual suggestion for uninvoiced spend.
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between">
            <Label className="text-sm">Uninvoiced GR Age Before Accrual</Label>
            <span className="text-sm font-mono font-medium">{grAgeDays[0]} days</span>
          </div>
          <Slider value={grAgeDays} onValueChange={setGrAgeDays} min={1} max={20} step={1} data-testid="slider-gr-age" />
          <p className="text-xs text-muted-foreground">
            Suggest accrual when a Goods Receipt has no matching invoice after this many days
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between">
            <Label className="text-sm">Recurring Pattern Confidence for Accrual</Label>
            <span className="text-sm font-mono font-medium">{recurringConfidence[0]}%</span>
          </div>
          <Slider value={recurringConfidence} onValueChange={setRecurringConfidence} min={50} max={95} step={5} data-testid="slider-recurring-confidence" />
          <p className="text-xs text-muted-foreground">
            Minimum confidence for suggesting an accrual based on recurring spend patterns with no GR present
          </p>
        </div>

        <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
          <div>
            <Label className="text-sm">Include Partial GRs</Label>
            <p className="text-xs text-muted-foreground mt-0.5">
              Generate accruals for partially delivered goods orders (GR quantity less than PO quantity)
            </p>
          </div>
          <Switch checked={includePartialGR} onCheckedChange={setIncludePartialGR} data-testid="switch-partial-gr" />
        </div>

        <div className="flex items-center gap-3">
          <Label className="text-sm whitespace-nowrap">Minimum accrual amount</Label>
          <Input value={minAccrualAmount} onChange={(e) => setMinAccrualAmount(e.target.value)} className="h-8 text-xs w-28" placeholder="100" data-testid="input-min-accrual" />
          <p className="text-xs text-muted-foreground">Ignore accruals below this value</p>
        </div>
      </div>

      <Separator className="my-5" />

      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <RefreshCw className="h-4 w-4 text-green-600" />
          Posting & Reversal
        </p>
      </div>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label className="text-sm">Accrual Posting Mode</Label>
          <Select value={postMode} onValueChange={setPostMode}>
            <SelectTrigger data-testid="select-post-mode">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="suggest">Suggest only — human posts to ERP</SelectItem>
              <SelectItem value="auto-post">Auto-post to ERP at period close</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-sm">Reversal Handling</Label>
          <Select value={reversalMode} onValueChange={setReversalMode}>
            <SelectTrigger data-testid="select-reversal-mode">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="auto-day1">Auto-reverse on day 1 of new period</SelectItem>
              <SelectItem value="manual">Manual reversal — human triggered</SelectItem>
              <SelectItem value="on-invoice">Reverse automatically when invoice is received and posted</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
          <div>
            <Label className="text-sm">Notify Controller at Period Close</Label>
            <p className="text-xs text-muted-foreground mt-0.5">
              Send accrual summary to the Financial Controller before period close
            </p>
          </div>
          <Switch checked={notifyController} onCheckedChange={setNotifyController} data-testid="switch-notify-controller" />
        </div>
      </div>
    </div>
  );
}

function SupplierIntegrityAgentConfig() {
  const [bankChangeAction, setBankChangeAction] = useState("secondary-approval");
  const [bankVerificationApprover, setBankVerificationApprover] = useState("Finance Director");
  const [onboardingChecks, setOnboardingChecks] = useState({
    taxId: true, duplicateName: true, addressVerification: false, sanctionsScreening: true,
  });
  const [anomalySensitivity, setAnomalySensitivity] = useState("medium");
  const [sanctionSources, setSanctionSources] = useState({ ofac: true, eu: true, un: true });
  const [segregationCheck, setSegregationCheck] = useState(true);

  const approverOptions = ["Finance Director", "AP Manager", "CFO", "Treasury Team"];

  return (
    <div className="space-y-1">
      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <Shield className="h-4 w-4 text-rose-600" />
          Bank Account Change Handling
        </p>
        <p className="text-xs text-muted-foreground">
          Bank account changes are the #1 AP fraud vector. Define mandatory controls here.
        </p>
      </div>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label className="text-sm">On bank detail change detected</Label>
          <Select value={bankChangeAction} onValueChange={setBankChangeAction}>
            <SelectTrigger data-testid="select-bank-action">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="block">Block all payments — hold pending review</SelectItem>
              <SelectItem value="secondary-approval">Require secondary approval</SelectItem>
              <SelectItem value="flag">Flag for AP Manager review</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {bankChangeAction === "secondary-approval" && (
          <div className="space-y-1.5">
            <Label className="text-sm">Secondary Approver</Label>
            <Select value={bankVerificationApprover} onValueChange={setBankVerificationApprover}>
              <SelectTrigger data-testid="select-bank-approver">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {approverOptions.map(opt => (
                  <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <Separator className="my-5" />

      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <UserCheck className="h-4 w-4 text-blue-600" />
          New Supplier Onboarding Checks
        </p>
        <p className="text-xs text-muted-foreground">
          Mandatory validation steps before a new supplier can receive payment.
        </p>
      </div>

      <div className="space-y-2">
        {[
          { key: "taxId", label: "Tax ID Validation", desc: "Verify tax registration number format and status" },
          { key: "duplicateName", label: "Duplicate Supplier Check", desc: "Flag if supplier name/address matches existing vendor" },
          { key: "addressVerification", label: "Address Verification", desc: "Validate registered business address" },
          { key: "sanctionsScreening", label: "Sanctions Screening", desc: "Screen against enabled sanctions lists" },
        ].map((check) => (
          <div key={check.key} className="flex items-center justify-between p-3 rounded-lg border bg-muted/10">
            <div>
              <Label className="text-sm">{check.label}</Label>
              <p className="text-xs text-muted-foreground">{check.desc}</p>
            </div>
            <Switch
              checked={onboardingChecks[check.key as keyof typeof onboardingChecks]}
              onCheckedChange={(v) => setOnboardingChecks(prev => ({ ...prev, [check.key]: v }))}
              data-testid={`switch-check-${check.key}`}
            />
          </div>
        ))}
      </div>

      <Separator className="my-5" />

      <div className="space-y-1 mb-3">
        <p className="text-sm font-semibold flex items-center gap-2">
          <Eye className="h-4 w-4 text-purple-600" />
          Behavioral Anomaly Detection
        </p>
      </div>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label className="text-sm">Anomaly Detection Sensitivity</Label>
          <Select value={anomalySensitivity} onValueChange={setAnomalySensitivity}>
            <SelectTrigger data-testid="select-anomaly-sensitivity">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="high">High — flag any deviation from pattern</SelectItem>
              <SelectItem value="medium">Medium — flag significant deviations</SelectItem>
              <SelectItem value="low">Low — flag only extreme anomalies</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="text-sm">Sanctions List Sources</Label>
          <div className="flex gap-2 flex-wrap">
            {[
              { key: "ofac", label: "OFAC (US)" },
              { key: "eu", label: "EU Consolidated" },
              { key: "un", label: "UN Security Council" },
            ].map((src) => (
              <button
                key={src.key}
                onClick={() => setSanctionSources(prev => ({ ...prev, [src.key]: !prev[src.key as keyof typeof sanctionSources] }))}
                className={`px-3 py-1.5 rounded-md border text-xs font-medium transition-colors ${
                  sanctionSources[src.key as keyof typeof sanctionSources]
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background border-muted-foreground/30 text-muted-foreground"
                }`}
                data-testid={`btn-sanction-${src.key}`}
              >
                {src.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
          <div>
            <Label className="text-sm">Segregation of Duties Check</Label>
            <p className="text-xs text-muted-foreground mt-0.5">
              Flag when the same user both created the supplier and approved an invoice — a key internal fraud indicator
            </p>
          </div>
          <Switch checked={segregationCheck} onCheckedChange={setSegregationCheck} data-testid="switch-segregation" />
        </div>
      </div>
    </div>
  );
}
