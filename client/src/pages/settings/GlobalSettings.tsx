import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import SettingsBreadcrumb from "@/components/SettingsBreadcrumb";
import { 
  Settings, DollarSign, ShieldCheck, Building2, Plus, Trash2, Save, 
  RotateCcw, Info, ChevronRight, Globe, ExternalLink, Users, Link, Unlink, Check, ChevronsUpDown, History, Clock, User, AlertTriangle, X, Download, Upload, Shield, Target,
  Cpu, Zap, TriangleAlert as TriangleAlertLucide, CheckCircle2, CircleDashed, Lock, Activity
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useSettings, type AIMode } from "@/context/SettingsContext";

type SettingsSection = "general" | "financial" | "governance" | "kpis" | "audit";

const entityCurrencies: Record<string, string> = {
  global: "USD",
  US01: "USD",
  UK01: "GBP",
  DE01: "EUR",
  CA01: "CAD",
};

const currencySymbols: Record<string, string> = {
  USD: "$",
  GBP: "£",
  EUR: "€",
  CAD: "C$",
  JPY: "¥",
  CHF: "Fr",
};

const autonomyDescriptions: Record<string, string> = {
  "rules-only": "Manual processing with business rule automation. No AI involvement.",
  "ai-assisted": "AI provides suggestions and flags exceptions. Humans approve all actions.",
  "ai-agents": "Fully autonomous processing with AI agents. Exceptions escalated to humans.",
};

function getModeTransitionContent(from: AIMode, to: AIMode) {
  if (to === "ai-agents") {
    return {
      severity: "warning" as const,
      title: to === "ai-agents" && from === "rules-only"
        ? "Activating AI Agents — Custom Rules Deactivating"
        : "Switching to Fully Autonomous Mode",
      description: from === "rules-only"
        ? "Your 16 custom Business Rules will be deactivated. AI Agents will handle processing intelligence autonomously. Agents will act without human approval when confidence exceeds your threshold."
        : "Agents are already active. This switches from Human-in-Loop recommendations to fully autonomous actions. Agents will act without waiting for human approval when confidence exceeds your threshold.",
      deactivating: from === "rules-only"
        ? ["Custom Business Rules (16 rules)"]
        : ["Human-in-Loop approval requirement"],
      activating: from === "rules-only"
        ? ["All 9 specialist agents", "Processing pipeline agents (6)", "Autonomous decision-making above confidence threshold"]
        : ["Autonomous agent actions", "Auto-resolution of exceptions above confidence threshold", "Auto-approval without human review"],
      alwaysOn: [
        "System Safety Nets (8 rules)",
        "Agent Guardrails (Hard Stops)",
        "Audit trail and compliance logging",
      ],
      confirmLabel: "Switch to AI Agents",
      confirmClass: "bg-primary hover:bg-primary/90",
    };
  }
  if (to === "ai-assisted") {
    return {
      severity: (from === "rules-only" ? "info" : "warning") as "info" | "warning",
      title: from === "rules-only"
        ? "Activating AI Agents — Custom Rules Deactivating"
        : "Switching to Human-in-Loop Mode",
      description: from === "rules-only"
        ? "Your 16 custom Business Rules will be deactivated. AI Agents will provide recommendations, suggestions, and draft actions — but humans approve everything before execution."
        : "Agents remain active but will no longer act autonomously. Every agent recommendation requires human approval before execution. Useful for reviewing agent behavior before granting full autonomy.",
      deactivating: from === "rules-only"
        ? ["Custom Business Rules (16 rules)", "Manual-only exception processing"]
        : ["Autonomous agent actions", "Auto-approvals without human review"],
      activating: from === "rules-only"
        ? ["All 9 specialist agents (Human-in-Loop)", "Processing pipeline agents (6)", "AI recommendations and suggestions"]
        : ["Human approval required for all agent actions", "Recommendations visible before execution"],
      alwaysOn: [
        "System Safety Nets (8 rules)",
        "Agent Guardrails (Hard Stops)",
        "Audit trail and compliance logging",
      ],
      confirmLabel: "Switch to AI Assisted",
      confirmClass: "bg-primary hover:bg-primary/90",
    };
  }
  return {
    severity: "warning" as const,
    title: "Deactivating AI Agents — Rules Engine Resuming",
    description: "All AI Agents will be suspended. Your 16 custom Business Rules will resume processing invoices. Any invoices currently in agent processing will be moved to manual review queues.",
    deactivating: [
      "All 9 specialist agents",
      "Processing pipeline agents (6)",
      "Autonomous decisions and recommendations",
    ],
    activating: [
      "Custom Business Rules (16 rules)",
      "Manual exception processing",
      "Rule-based approval routing",
    ],
    alwaysOn: [
      "System Safety Nets (8 rules)",
      "Audit trail and compliance logging",
    ],
    confirmLabel: "Switch to Rules Only",
    confirmClass: "bg-destructive hover:bg-destructive/90 text-destructive-foreground",
  };
}

interface DoaTier {
  id: string;
  minAmount: number;
  maxAmount: number | null;
  requiredRoles: string[];
  requireDualSignature: boolean;
}

interface ExceptionRoute {
  id: string;
  exceptionType: string;
  owner: string;
}

interface EntityOverride {
  id: string;
  entityCode: string;
  entityName: string;
  country: string;
  overrides: {
    baseCurrency?: string;
    timezone?: string;
    dateFormat?: string;
  };
}

interface TaxCodeDefault {
  id: string;
  vendorCountry: string;
  shipToCountry: string;
  cityProvince: string;
  taxCode: string;
  taxRate: string;
}

interface FiscalPeriod {
  id: string;
  periodNumber: number;
  name: string;
  startDate: string;
  endDate: string;
  status: "open" | "closed";
  pendingInvoices: number;
  totalPosted: number;
}

interface AuditEntry {
  id: string;
  timestamp: string;
  user: string;
  section: string;
  field: string;
  oldValue: string;
  newValue: string;
  action: "created" | "updated" | "deleted";
}

const auditTrailData: AuditEntry[] = [
  { id: "1", timestamp: "2026-01-02 14:32:15", user: "Sarah Johnson", section: "General & AI", field: "AI Autonomy Level", oldValue: "Rules Only", newValue: "AI-Assisted", action: "updated" },
  { id: "2", timestamp: "2026-01-02 14:28:42", user: "Sarah Johnson", section: "General & AI", field: "Confidence Threshold", oldValue: "80%", newValue: "85%", action: "updated" },
  { id: "3", timestamp: "2026-01-02 10:15:33", user: "Michael Chen", section: "Financial Controls", field: "Closed Period Action", oldValue: "Block / Error", newValue: "Auto-Move", action: "updated" },
  { id: "4", timestamp: "2026-01-01 16:45:21", user: "Michael Chen", section: "Financial Controls", field: "Back-Posting Window", oldValue: "3 Days", newValue: "5 Days", action: "updated" },
  { id: "5", timestamp: "2026-01-01 11:22:18", user: "Emily Davis", section: "Approval Governance", field: "DoA Tier", oldValue: "-", newValue: "$50,000+ requires CFO", action: "created" },
  { id: "6", timestamp: "2025-12-30 09:18:45", user: "Emily Davis", section: "Approval Governance", field: "Block Self-Approval", oldValue: "Disabled", newValue: "Enabled", action: "updated" },
  { id: "7", timestamp: "2025-12-29 15:33:22", user: "John Smith", section: "General & AI", field: "Base Currency", oldValue: "EUR", newValue: "USD", action: "updated" },
  { id: "8", timestamp: "2025-12-29 14:12:08", user: "John Smith", section: "Financial Controls", field: "Fiscal Year Start", oldValue: "April", newValue: "January", action: "updated" },
  { id: "9", timestamp: "2025-12-28 10:45:33", user: "Sarah Johnson", section: "Approval Governance", field: "Exception Route", oldValue: "-", newValue: "Price Variance → Buyer", action: "created" },
  { id: "10", timestamp: "2025-12-27 16:22:11", user: "Michael Chen", section: "Financial Controls", field: "Tax Code Default", oldValue: "HST 13%", newValue: "-", action: "deleted" },
];

// ─── Change Tracking ─────────────────────────────────────────────────────────

interface TrackedChange {
  section: string;
  label: string;
  from: string;
  to: string;
  isCritical?: boolean;
}

interface AutoRestartPolicy {
  enabled: boolean;
  supplierChanges: boolean;
  entityChanges: boolean;
  currencyChanges: boolean;
  docTypeChanges: boolean;
  totalAmount: boolean;
  totalAmountCondition: string;
  totalAmountThreshold: string;
  totalTaxAmount: boolean;
  totalTaxAmountCondition: string;
  totalTaxAmountThreshold: string;
  lineAddedDeleted: boolean;
  allocationChanged: boolean;
  glAccount: boolean;
  costCenter: boolean;
  projectCodeWbs: boolean;
  profitCenter: boolean;
  poReference: boolean;
  lineAmount: boolean;
  lineAmountCondition: string;
  lineAmountThreshold: string;
  taxCode: boolean;
  lineTaxAmount: boolean;
  lineTaxAmountCondition: string;
  lineTaxAmountThreshold: string;
}

const DEFAULT_AUTO_RESTART: AutoRestartPolicy = {
  enabled: true,
  supplierChanges: true,
  entityChanges: true,
  currencyChanges: true,
  docTypeChanges: true,
  totalAmount: true,
  totalAmountCondition: "increases_by",
  totalAmountThreshold: "10",
  totalTaxAmount: false,
  totalTaxAmountCondition: "increases_by",
  totalTaxAmountThreshold: "10",
  lineAddedDeleted: true,
  allocationChanged: true,
  glAccount: true,
  costCenter: true,
  projectCodeWbs: true,
  profitCenter: false,
  poReference: true,
  lineAmount: true,
  lineAmountCondition: "increases_by",
  lineAmountThreshold: "10",
  taxCode: false,
  lineTaxAmount: false,
  lineTaxAmountCondition: "increases_by",
  lineTaxAmountThreshold: "10",
};

interface SettingsSnapshot {
  baseCurrency: string;
  timezone: string;
  dateFormat: string;
  dataRetention: string;
  postingDateSource: string;
  closedPeriodAction: string;
  autoMoveTarget: string;
  apGracePeriod: string;
  fiscalYearVariant: string;
  blockSelfApproval: boolean;
  approvalTimeout: string;
  approvalReminder: string;
  timeoutAction: string;
  safetyNetsEnabled: boolean;
  maxDailyApprovalValue: string;
  maxDailyTransactionCount: string;
  fallbackAssignee: string;
  emailAlertOnLimit: boolean;
  autoRestartPolicy: string;
  portalAdoptionTarget: number;
  onboardingCriticalThreshold: string;
  processingTimeValue: string;
  processingTimeUnit: string;
  targetResolutionTime: string;
  targetResolutionTimeUnit: string;
}

interface CriticalFieldPending {
  title: string;
  description: string;
  impact?: string;
  confirmLabel: string;
  isDestructive?: boolean;
  onConfirm: () => void;
}

const FIELD_META: Array<{
  key: keyof SettingsSnapshot;
  label: string;
  section: string;
  isCritical?: boolean;
  format?: (v: unknown) => string;
}> = [
  { key: "baseCurrency", label: "Base Currency", section: "General & AI" },
  { key: "timezone", label: "Timezone", section: "General & AI" },
  { key: "dateFormat", label: "Date Format", section: "General & AI" },
  { key: "dataRetention", label: "Data Retention", section: "General & AI", format: v => `${v} years` },
  { key: "postingDateSource", label: "Posting Date Source", section: "Posting & Tax Controls" },
  { key: "closedPeriodAction", label: "Closed Period Action", section: "Posting & Tax Controls", isCritical: true },
  { key: "autoMoveTarget", label: "Auto-Move Target", section: "Posting & Tax Controls" },
  { key: "apGracePeriod", label: "Back-Posting Window", section: "Posting & Tax Controls", format: v => `${v} days` },
  { key: "fiscalYearVariant", label: "Fiscal Year Variant", section: "Posting & Tax Controls" },
  { key: "blockSelfApproval", label: "Block Self-Approval", section: "Approval Governance", isCritical: true, format: v => v ? "Enabled" : "Disabled" },
  { key: "approvalTimeout", label: "Approval Timeout", section: "Approval Governance", format: v => `${v} days` },
  { key: "approvalReminder", label: "Approval Reminder", section: "Approval Governance", format: v => `${v} days` },
  { key: "timeoutAction", label: "Timeout Action", section: "Approval Governance" },
  { key: "safetyNetsEnabled", label: "Auto-Approval Safety Nets", section: "Approval Governance", isCritical: true, format: v => v ? "Enabled" : "Disabled" },
  { key: "maxDailyApprovalValue", label: "Max Daily Approval Value", section: "Approval Governance", format: v => `$${Number(v).toLocaleString()}` },
  { key: "maxDailyTransactionCount", label: "Max Daily Txn Count", section: "Approval Governance", format: v => `${v} invoices/day` },
  { key: "fallbackAssignee", label: "Fallback Assignee", section: "Approval Governance" },
  { key: "emailAlertOnLimit", label: "Email Alert on Limit", section: "Approval Governance", format: v => v ? "Enabled" : "Disabled" },
  { key: "autoRestartPolicy", label: "Automatic Full Restart Policy", section: "Approval Governance", isCritical: true },
  { key: "portalAdoptionTarget", label: "Portal Adoption Target", section: "Operational KPIs", format: v => `${v}%` },
  { key: "onboardingCriticalThreshold", label: "Onboarding Critical Threshold", section: "Operational KPIs", format: v => `${v} days` },
  { key: "processingTimeValue", label: "Processing Time Target", section: "Operational KPIs" },
  { key: "processingTimeUnit", label: "Processing Time Unit", section: "Operational KPIs" },
  { key: "targetResolutionTime", label: "Resolution Time Target", section: "Operational KPIs" },
  { key: "targetResolutionTimeUnit", label: "Resolution Time Unit", section: "Operational KPIs" },
];

function computeChanges(saved: SettingsSnapshot, current: SettingsSnapshot): TrackedChange[] {
  return FIELD_META
    .filter(m => String(saved[m.key]) !== String(current[m.key]))
    .map(m => ({
      section: m.section,
      label: m.label,
      from: m.format ? m.format(saved[m.key]) : String(saved[m.key]),
      to: m.format ? m.format(current[m.key]) : String(current[m.key]),
      isCritical: m.isCritical,
    }));
}

const menuItems = [
  { id: "general" as const, label: "General & AI", icon: Settings },
  { id: "financial" as const, label: "Posting & Tax Controls", icon: DollarSign },
  { id: "governance" as const, label: "Approval Governance", icon: ShieldCheck },
  { id: "kpis" as const, label: "Operational KPIs & Targets", icon: Target },
  { id: "audit" as const, label: "Audit Trail", icon: History },
];

const currencies = [
  { value: "USD", label: "USD" },
  { value: "EUR", label: "EUR" },
  { value: "GBP", label: "GBP" },
  { value: "JPY", label: "JPY" },
  { value: "CHF", label: "CHF" },
  { value: "CAD", label: "CAD" },
];

const countryOptions = [
  { value: "CA", label: "Canada" },
  { value: "US", label: "United States" },
  { value: "DE", label: "Germany" },
  { value: "GB", label: "United Kingdom" },
  { value: "FR", label: "France" },
  { value: "JP", label: "Japan" },
  { value: "AU", label: "Australia" },
  { value: "NL", label: "Netherlands" },
  { value: "CH", label: "Switzerland" },
  { value: "MX", label: "Mexico" },
];

const timezones = [
  { value: "UTC", label: "UTC" },
  { value: "America/New_York", label: "ET" },
  { value: "America/Chicago", label: "CT" },
  { value: "America/Los_Angeles", label: "PT" },
  { value: "Europe/London", label: "GMT" },
  { value: "Europe/Berlin", label: "CET" },
  { value: "Asia/Tokyo", label: "JST" },
];

const dateFormats = [
  { value: "MM/DD/YYYY", label: "MM/DD/YYYY" },
  { value: "DD/MM/YYYY", label: "DD/MM/YYYY" },
  { value: "YYYY-MM-DD", label: "YYYY-MM-DD" },
];

const availableRoles = ["AP Specialist", "AP Manager", "Admin", "Approver", "Buyer", "Requisitioner", "MDM Specialist"];
const availableUserGroups = [
  "AP Team",
  "Finance Leadership", 
  "Budget Owners",
  "Department Managers",
  "Procurement Team",
  "Executive Committee",
  "Accounts Payable",
  "Treasury",
];

const mockUsers = [
  { id: "1", name: "Sarah Johnson", email: "sarah.johnson@company.com", role: "AP Manager" },
  { id: "2", name: "Michael Chen", email: "michael.chen@company.com", role: "Approver" },
  { id: "3", name: "Emily Rodriguez", email: "emily.rodriguez@company.com", role: "AP Specialist" },
  { id: "4", name: "David Kim", email: "david.kim@company.com", role: "AP Specialist" },
  { id: "5", name: "Lisa Wang", email: "lisa.wang@company.com", role: "Buyer" },
  { id: "6", name: "James Thompson", email: "james.thompson@company.com", role: "Admin" },
  { id: "7", name: "Rachel Green", email: "rachel.green@company.com", role: "MDM Specialist" },
  { id: "8", name: "Tom Wilson", email: "tom.wilson@company.com", role: "Requisitioner" },
];

const exceptionTypes = [
  { value: "price_variance", label: "Price Variance" },
  { value: "tax", label: "Tax" },
  { value: "missing_grn", label: "Missing GRN" },
  { value: "quantity_variance", label: "Quantity Variance" },
  { value: "duplicate_invoice", label: "Duplicate Invoice" },
  { value: "fallback", label: "Fallback" },
];

const countries = [
  { value: "AF", label: "Afghanistan", code: "AF" },
  { value: "AL", label: "Albania", code: "AL" },
  { value: "DZ", label: "Algeria", code: "DZ" },
  { value: "AD", label: "Andorra", code: "AD" },
  { value: "AO", label: "Angola", code: "AO" },
  { value: "AR", label: "Argentina", code: "AR" },
  { value: "AM", label: "Armenia", code: "AM" },
  { value: "AU", label: "Australia", code: "AU" },
  { value: "AT", label: "Austria", code: "AT" },
  { value: "AZ", label: "Azerbaijan", code: "AZ" },
  { value: "BH", label: "Bahrain", code: "BH" },
  { value: "BD", label: "Bangladesh", code: "BD" },
  { value: "BY", label: "Belarus", code: "BY" },
  { value: "BE", label: "Belgium", code: "BE" },
  { value: "BZ", label: "Belize", code: "BZ" },
  { value: "BO", label: "Bolivia", code: "BO" },
  { value: "BA", label: "Bosnia and Herzegovina", code: "BA" },
  { value: "BR", label: "Brazil", code: "BR" },
  { value: "BN", label: "Brunei", code: "BN" },
  { value: "BG", label: "Bulgaria", code: "BG" },
  { value: "KH", label: "Cambodia", code: "KH" },
  { value: "CM", label: "Cameroon", code: "CM" },
  { value: "CA", label: "Canada", code: "CA" },
  { value: "CL", label: "Chile", code: "CL" },
  { value: "CN", label: "China", code: "CN" },
  { value: "CO", label: "Colombia", code: "CO" },
  { value: "CR", label: "Costa Rica", code: "CR" },
  { value: "HR", label: "Croatia", code: "HR" },
  { value: "CY", label: "Cyprus", code: "CY" },
  { value: "CZ", label: "Czech Republic", code: "CZ" },
  { value: "DK", label: "Denmark", code: "DK" },
  { value: "DO", label: "Dominican Republic", code: "DO" },
  { value: "EC", label: "Ecuador", code: "EC" },
  { value: "EG", label: "Egypt", code: "EG" },
  { value: "SV", label: "El Salvador", code: "SV" },
  { value: "EE", label: "Estonia", code: "EE" },
  { value: "ET", label: "Ethiopia", code: "ET" },
  { value: "FI", label: "Finland", code: "FI" },
  { value: "FR", label: "France", code: "FR" },
  { value: "GE", label: "Georgia", code: "GE" },
  { value: "DE", label: "Germany", code: "DE" },
  { value: "GH", label: "Ghana", code: "GH" },
  { value: "GR", label: "Greece", code: "GR" },
  { value: "GT", label: "Guatemala", code: "GT" },
  { value: "HN", label: "Honduras", code: "HN" },
  { value: "HK", label: "Hong Kong", code: "HK" },
  { value: "HU", label: "Hungary", code: "HU" },
  { value: "IS", label: "Iceland", code: "IS" },
  { value: "IN", label: "India", code: "IN" },
  { value: "ID", label: "Indonesia", code: "ID" },
  { value: "IR", label: "Iran", code: "IR" },
  { value: "IQ", label: "Iraq", code: "IQ" },
  { value: "IE", label: "Ireland", code: "IE" },
  { value: "IL", label: "Israel", code: "IL" },
  { value: "IT", label: "Italy", code: "IT" },
  { value: "JM", label: "Jamaica", code: "JM" },
  { value: "JP", label: "Japan", code: "JP" },
  { value: "JO", label: "Jordan", code: "JO" },
  { value: "KZ", label: "Kazakhstan", code: "KZ" },
  { value: "KE", label: "Kenya", code: "KE" },
  { value: "KR", label: "South Korea", code: "KR" },
  { value: "KW", label: "Kuwait", code: "KW" },
  { value: "LV", label: "Latvia", code: "LV" },
  { value: "LB", label: "Lebanon", code: "LB" },
  { value: "LY", label: "Libya", code: "LY" },
  { value: "LI", label: "Liechtenstein", code: "LI" },
  { value: "LT", label: "Lithuania", code: "LT" },
  { value: "LU", label: "Luxembourg", code: "LU" },
  { value: "MO", label: "Macau", code: "MO" },
  { value: "MY", label: "Malaysia", code: "MY" },
  { value: "MT", label: "Malta", code: "MT" },
  { value: "MX", label: "Mexico", code: "MX" },
  { value: "MD", label: "Moldova", code: "MD" },
  { value: "MC", label: "Monaco", code: "MC" },
  { value: "MN", label: "Mongolia", code: "MN" },
  { value: "MA", label: "Morocco", code: "MA" },
  { value: "NL", label: "Netherlands", code: "NL" },
  { value: "NZ", label: "New Zealand", code: "NZ" },
  { value: "NI", label: "Nicaragua", code: "NI" },
  { value: "NG", label: "Nigeria", code: "NG" },
  { value: "NO", label: "Norway", code: "NO" },
  { value: "OM", label: "Oman", code: "OM" },
  { value: "PK", label: "Pakistan", code: "PK" },
  { value: "PA", label: "Panama", code: "PA" },
  { value: "PY", label: "Paraguay", code: "PY" },
  { value: "PE", label: "Peru", code: "PE" },
  { value: "PH", label: "Philippines", code: "PH" },
  { value: "PL", label: "Poland", code: "PL" },
  { value: "PT", label: "Portugal", code: "PT" },
  { value: "PR", label: "Puerto Rico", code: "PR" },
  { value: "QA", label: "Qatar", code: "QA" },
  { value: "RO", label: "Romania", code: "RO" },
  { value: "RU", label: "Russia", code: "RU" },
  { value: "SA", label: "Saudi Arabia", code: "SA" },
  { value: "RS", label: "Serbia", code: "RS" },
  { value: "SG", label: "Singapore", code: "SG" },
  { value: "SK", label: "Slovakia", code: "SK" },
  { value: "SI", label: "Slovenia", code: "SI" },
  { value: "ZA", label: "South Africa", code: "ZA" },
  { value: "ES", label: "Spain", code: "ES" },
  { value: "LK", label: "Sri Lanka", code: "LK" },
  { value: "SE", label: "Sweden", code: "SE" },
  { value: "CH", label: "Switzerland", code: "CH" },
  { value: "TW", label: "Taiwan", code: "TW" },
  { value: "TH", label: "Thailand", code: "TH" },
  { value: "TR", label: "Turkey", code: "TR" },
  { value: "UA", label: "Ukraine", code: "UA" },
  { value: "AE", label: "United Arab Emirates", code: "AE" },
  { value: "GB", label: "United Kingdom", code: "GB" },
  { value: "US", label: "United States", code: "US" },
  { value: "UY", label: "Uruguay", code: "UY" },
  { value: "UZ", label: "Uzbekistan", code: "UZ" },
  { value: "VE", label: "Venezuela", code: "VE" },
  { value: "VN", label: "Vietnam", code: "VN" },
  { value: "ZW", label: "Zimbabwe", code: "ZW" },
];

const cityProvinces: Record<string, string[]> = {
  US: ["California", "New York", "Texas", "Florida", "Washington", "Illinois", "Pennsylvania", "Ohio", "Georgia", "North Carolina"],
  CA: ["Ontario", "Quebec", "British Columbia", "Alberta", "Manitoba", "Saskatchewan", "Nova Scotia", "New Brunswick"],
  GB: ["England", "Scotland", "Wales", "Northern Ireland", "London", "Manchester", "Birmingham", "Liverpool"],
  DE: ["Bavaria", "Berlin", "Hamburg", "Hesse", "Baden-Württemberg", "North Rhine-Westphalia", "Saxony", "Lower Saxony"],
  FR: ["Île-de-France", "Provence-Alpes-Côte d'Azur", "Auvergne-Rhône-Alpes", "Nouvelle-Aquitaine", "Occitanie", "Paris", "Lyon", "Marseille"],
  AU: ["New South Wales", "Victoria", "Queensland", "Western Australia", "South Australia", "Tasmania", "Sydney", "Melbourne"],
  IN: ["Maharashtra", "Karnataka", "Tamil Nadu", "Gujarat", "Delhi", "Uttar Pradesh", "West Bengal", "Telangana"],
  JP: ["Tokyo", "Osaka", "Kanagawa", "Aichi", "Hokkaido", "Fukuoka", "Kyoto", "Hyogo"],
  CN: ["Beijing", "Shanghai", "Guangdong", "Zhejiang", "Jiangsu", "Shandong", "Sichuan", "Hubei"],
  BR: ["São Paulo", "Rio de Janeiro", "Minas Gerais", "Bahia", "Paraná", "Rio Grande do Sul", "Pernambuco"],
  MX: ["Ciudad de México", "Jalisco", "Nuevo León", "Estado de México", "Veracruz", "Puebla", "Guanajuato"],
  IT: ["Lombardy", "Lazio", "Campania", "Sicily", "Veneto", "Emilia-Romagna", "Piedmont", "Milan", "Rome"],
  ES: ["Madrid", "Catalonia", "Andalusia", "Valencia", "Galicia", "Basque Country", "Barcelona", "Seville"],
  NL: ["North Holland", "South Holland", "North Brabant", "Gelderland", "Utrecht", "Amsterdam", "Rotterdam"],
  BE: ["Brussels", "Flanders", "Wallonia", "Antwerp", "Liège", "Ghent"],
  CH: ["Zürich", "Bern", "Geneva", "Basel", "Vaud", "Lausanne", "Lucerne"],
  AT: ["Vienna", "Lower Austria", "Upper Austria", "Styria", "Tyrol", "Salzburg", "Carinthia"],
  SG: ["Central Region", "East Region", "North Region", "North-East Region", "West Region"],
  HK: ["Hong Kong Island", "Kowloon", "New Territories"],
  AE: ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Fujairah", "Ras Al Khaimah", "Umm Al Quwain"],
  SA: ["Riyadh", "Mecca", "Eastern Province", "Medina", "Asir", "Tabuk"],
  ZA: ["Gauteng", "Western Cape", "KwaZulu-Natal", "Eastern Cape", "Limpopo", "Mpumalanga"],
  NZ: ["Auckland", "Wellington", "Canterbury", "Waikato", "Bay of Plenty", "Otago"],
  IE: ["Dublin", "Cork", "Galway", "Limerick", "Waterford", "Leinster", "Munster"],
  SE: ["Stockholm", "Västra Götaland", "Skåne", "Uppsala", "Östergötland", "Gothenburg"],
  NO: ["Oslo", "Bergen", "Trondheim", "Stavanger", "Viken", "Vestland"],
  DK: ["Copenhagen", "Central Denmark", "North Denmark", "Zealand", "Southern Denmark"],
  FI: ["Uusimaa", "Helsinki", "Pirkanmaa", "Southwest Finland", "North Ostrobothnia"],
  PL: ["Masovia", "Warsaw", "Lesser Poland", "Kraków", "Silesia", "Greater Poland"],
  CZ: ["Prague", "Central Bohemian", "South Moravian", "Moravian-Silesian"],
  PT: ["Lisbon", "Porto", "Algarve", "Centro", "Norte"],
  GR: ["Attica", "Athens", "Central Macedonia", "Thessaloniki", "Crete"],
  IL: ["Tel Aviv", "Jerusalem", "Haifa", "Central District", "Southern District"],
  KR: ["Seoul", "Busan", "Incheon", "Gyeonggi", "South Gyeongsang", "North Gyeongsang"],
  TW: ["Taipei", "New Taipei", "Taichung", "Kaohsiung", "Taoyuan", "Tainan"],
  TH: ["Bangkok", "Chiang Mai", "Phuket", "Nonthaburi", "Chonburi"],
  MY: ["Kuala Lumpur", "Selangor", "Johor", "Penang", "Sabah", "Sarawak"],
  ID: ["Jakarta", "West Java", "East Java", "Central Java", "Bali"],
  PH: ["Metro Manila", "Cebu", "Davao", "Calabarzon", "Central Luzon"],
  VN: ["Ho Chi Minh City", "Hanoi", "Da Nang", "Hai Phong", "Can Tho"],
};

const taxCodesByCountry: Record<string, { code: string; description: string; rate: number }[]> = {
  CA: [
    { code: "HST13", description: "HST Ontario", rate: 13 },
    { code: "HST15", description: "HST Atlantic", rate: 15 },
    { code: "GST5", description: "GST", rate: 5 },
    { code: "GST5+PST7", description: "GST + BC PST", rate: 12 },
    { code: "GST5+QST10", description: "GST + Quebec QST", rate: 14.975 },
    { code: "ZR-CA", description: "Zero Rated", rate: 0 },
    { code: "EX-CA", description: "Exempt", rate: 0 },
  ],
  US: [
    { code: "ST-NY", description: "New York Sales Tax", rate: 8 },
    { code: "ST-CA", description: "California Sales Tax", rate: 7.25 },
    { code: "ST-TX", description: "Texas Sales Tax", rate: 6.25 },
    { code: "ST-FL", description: "Florida Sales Tax", rate: 6 },
    { code: "ST-WA", description: "Washington Sales Tax", rate: 6.5 },
    { code: "ZR-US", description: "Zero Rated", rate: 0 },
    { code: "EX-US", description: "Exempt", rate: 0 },
  ],
  DE: [
    { code: "UST19", description: "German VAT Standard", rate: 19 },
    { code: "UST7", description: "German VAT Reduced", rate: 7 },
    { code: "RC-DE", description: "Reverse Charge", rate: 0 },
    { code: "IG-DE", description: "Intra-Community", rate: 0 },
    { code: "EX-DE", description: "Exempt", rate: 0 },
  ],
  GB: [
    { code: "VAT20", description: "UK VAT Standard", rate: 20 },
    { code: "VAT5", description: "UK VAT Reduced", rate: 5 },
    { code: "VAT0", description: "UK VAT Zero", rate: 0 },
    { code: "RC-GB", description: "Reverse Charge", rate: 0 },
    { code: "EX-GB", description: "Exempt", rate: 0 },
  ],
  FR: [
    { code: "TVA20", description: "French VAT Standard", rate: 20 },
    { code: "TVA10", description: "French VAT Intermediate", rate: 10 },
    { code: "TVA5.5", description: "French VAT Reduced", rate: 5.5 },
    { code: "TVA2.1", description: "French VAT Super Reduced", rate: 2.1 },
    { code: "RC-FR", description: "Reverse Charge", rate: 0 },
    { code: "EX-FR", description: "Exempt", rate: 0 },
  ],
  NL: [
    { code: "BTW21", description: "Dutch VAT Standard", rate: 21 },
    { code: "BTW9", description: "Dutch VAT Reduced", rate: 9 },
    { code: "BTW0", description: "Dutch VAT Zero", rate: 0 },
    { code: "RC-NL", description: "Reverse Charge", rate: 0 },
  ],
  CH: [
    { code: "MWST8.1", description: "Swiss VAT Standard", rate: 8.1 },
    { code: "MWST2.6", description: "Swiss VAT Reduced", rate: 2.6 },
    { code: "MWST3.8", description: "Swiss VAT Accommodation", rate: 3.8 },
    { code: "EX-CH", description: "Exempt", rate: 0 },
  ],
  JP: [
    { code: "JCT10", description: "Japan Consumption Tax", rate: 10 },
    { code: "JCT8", description: "Japan Reduced Rate", rate: 8 },
    { code: "EX-JP", description: "Exempt", rate: 0 },
  ],
  AU: [
    { code: "GST10", description: "Australian GST", rate: 10 },
    { code: "GST-F", description: "GST Free", rate: 0 },
    { code: "INP", description: "Input Taxed", rate: 0 },
  ],
  MX: [
    { code: "IVA16", description: "Mexican IVA Standard", rate: 16 },
    { code: "IVA0", description: "Mexican IVA Zero", rate: 0 },
    { code: "EX-MX", description: "Exempt", rate: 0 },
  ],
};

const taxCodes = [
  { value: "VAT_STD", label: "VAT Standard", rate: "20%" },
  { value: "VAT_RED", label: "VAT Reduced", rate: "5%" },
  { value: "VAT_ZERO", label: "VAT Zero", rate: "0%" },
  { value: "GST", label: "GST", rate: "5%" },
  { value: "HST", label: "HST", rate: "13%" },
  { value: "PST", label: "PST", rate: "7%" },
  { value: "QST", label: "QST", rate: "9.975%" },
  { value: "IVA", label: "IVA", rate: "21%" },
  { value: "UST", label: "UST (Germany)", rate: "19%" },
  { value: "UST_RED", label: "UST Reduced", rate: "7%" },
  { value: "CGST", label: "CGST (India)", rate: "9%" },
  { value: "SGST", label: "SGST (India)", rate: "9%" },
  { value: "IGST", label: "IGST (India)", rate: "18%" },
  { value: "EXEMPT", label: "Tax Exempt", rate: "0%" },
];

const getTaxRate = (taxCode: string): string => {
  const code = taxCodes.find(tc => tc.value === taxCode);
  return code?.rate || "";
};

const ownerOptions = [
  { value: "buyer", label: "Buyer" },
  { value: "ap_clerk", label: "AP Clerk" },
  { value: "ap_manager", label: "AP Manager" },
  { value: "requester", label: "Requester" },
  { value: "controller", label: "Controller" },
  { value: "cost_center_owner", label: "Cost Center Owner" },
];

function InfoTooltip({ content }: { content: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help ml-1.5" />
      </TooltipTrigger>
      <TooltipContent side="right" className="max-w-[350px]">
        <p className="text-xs">{content}</p>
      </TooltipContent>
    </Tooltip>
  );
}

function AmountConditionRow({
  id, label, enabled, onEnabledChange, condition, onConditionChange,
  threshold, onThresholdChange, sectionDisabled,
}: {
  id: string; label: string; enabled: boolean;
  onEnabledChange: (v: boolean) => void; condition: string;
  onConditionChange: (v: string) => void; threshold: string;
  onThresholdChange: (v: string) => void; sectionDisabled: boolean;
}) {
  const isDisabled = sectionDisabled || !enabled;
  const numVal = parseFloat(threshold);
  const isInvalid = enabled && !sectionDisabled && (isNaN(numVal) || numVal <= 0 || numVal > 100);
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-3 flex-wrap">
        <Checkbox
          id={`restart-${id}`}
          checked={enabled}
          onCheckedChange={(checked) => onEnabledChange(!!checked)}
          disabled={sectionDisabled}
          data-testid={`checkbox-restart-${id}`}
        />
        <Label htmlFor={`restart-${id}`} className={cn("text-sm cursor-pointer", sectionDisabled && "text-muted-foreground")}>
          {label}
        </Label>
        <Select value={condition} onValueChange={onConditionChange} disabled={isDisabled}>
          <SelectTrigger className="w-[130px] h-7 text-xs" data-testid={`select-restart-${id}-condition`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="increases_by">Increases by</SelectItem>
            <SelectItem value="decreases_by">Decreases by</SelectItem>
          </SelectContent>
        </Select>
        <Input
          type="number" min="0.01" max="100" step="0.01"
          value={threshold}
          onChange={(e) => onThresholdChange(e.target.value)}
          className={cn("w-16 h-7 text-xs", isInvalid && "border-destructive")}
          disabled={isDisabled}
          data-testid={`input-restart-${id}-threshold`}
        />
        <span className={cn("text-xs text-muted-foreground", isDisabled && "opacity-50")}>% or more</span>
      </div>
      {isInvalid && (
        <p className="text-xs text-destructive ml-7">Enter a value between 0.01 and 100.</p>
      )}
    </div>
  );
}

function CountryCombobox({ 
  value, 
  onChange, 
  testId 
}: { 
  value: string; 
  onChange: (value: string) => void; 
  testId: string;
}) {
  const [open, setOpen] = useState(false);
  const selectedCountry = countries.find(c => c.value === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-[160px] h-8 justify-between font-normal"
          data-testid={testId}
        >
          {selectedCountry ? (
            <span className="truncate">
              <span className="font-mono text-muted-foreground mr-1">{selectedCountry.code}</span>
              {selectedCountry.label}
            </span>
          ) : (
            <span className="text-muted-foreground">Select country...</span>
          )}
          <ChevronsUpDown className="ml-1 h-3.5 w-3.5 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[240px] p-0" align="start">
        <Command>
          <CommandInput placeholder="Search country..." className="h-9" />
          <CommandList>
            <CommandEmpty>No country found.</CommandEmpty>
            <CommandGroup>
              {countries.map((country) => (
                <CommandItem
                  key={country.value}
                  value={`${country.code} ${country.label}`}
                  onSelect={() => {
                    onChange(country.value);
                    setOpen(false);
                  }}
                >
                  <span className="font-mono text-muted-foreground w-8">{country.code}</span>
                  <span className="truncate">{country.label}</span>
                  <Check
                    className={cn(
                      "ml-auto h-4 w-4",
                      value === country.value ? "opacity-100" : "opacity-0"
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function CityProvinceCombobox({ 
  value, 
  onChange, 
  countryCode,
  testId 
}: { 
  value: string; 
  onChange: (value: string) => void; 
  countryCode: string;
  testId: string;
}) {
  const [open, setOpen] = useState(false);
  const options = cityProvinces[countryCode] || [];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-[150px] h-8 justify-between font-normal"
          data-testid={testId}
          disabled={options.length === 0}
        >
          {value ? (
            <span className="truncate">{value}</span>
          ) : (
            <span className="text-muted-foreground">
              {options.length === 0 ? "N/A" : "Select..."}
            </span>
          )}
          <ChevronsUpDown className="ml-1 h-3.5 w-3.5 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[200px] p-0" align="start">
        <Command>
          <CommandInput placeholder="Search..." className="h-9" />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option}
                  value={option}
                  onSelect={() => {
                    onChange(option);
                    setOpen(false);
                  }}
                >
                  <span className="truncate">{option}</span>
                  <Check
                    className={cn(
                      "ml-auto h-4 w-4",
                      value === option ? "opacity-100" : "opacity-0"
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function InheritanceIcon({ isOverridden, entityScope }: { isOverridden: boolean; entityScope: string }) {
  if (entityScope === "global") return null;
  
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {isOverridden ? (
          <Unlink className="h-3.5 w-3.5 text-amber-500 ml-1.5 cursor-help" />
        ) : (
          <Link className="h-3.5 w-3.5 text-blue-500 ml-1.5 cursor-help" />
        )}
      </TooltipTrigger>
      <TooltipContent side="right" className="max-w-[200px]">
        <p className="text-xs">
          {isOverridden 
            ? "Overridden for this entity" 
            : "Inherited from Global Default"}
        </p>
      </TooltipContent>
    </Tooltip>
  );
}

export default function GlobalSettings() {
  const { toast } = useToast();
  const [activeSection, setActiveSection] = useState<SettingsSection>("general");
  const [entityScope, setEntityScope] = useState("global");

  // General & AI Settings
  const {
    aiMode,
    setAiMode,
    confidenceThreshold: confidenceThresholdRaw,
    setConfidenceThreshold: setConfidenceThresholdRaw
  } = useSettings();
  const confidenceThreshold = [confidenceThresholdRaw];
  const setConfidenceThreshold = (v: number[]) => setConfidenceThresholdRaw(v[0]);
  const [pendingMode, setPendingMode] = useState<AIMode | null>(null);
  const [showModeConfirm, setShowModeConfirm] = useState(false);
  const [baseCurrency, setBaseCurrency] = useState("USD");
  const [timezone, setTimezone] = useState("America/New_York");
  const [dateFormat, setDateFormat] = useState("MM/DD/YYYY");
  const [dataRetention, setDataRetention] = useState("7");

  // Financial Controls - Posting Configuration
  const [postingDateSource, setPostingDateSource] = useState("invoice_date");
  const [fiscalYearStart, setFiscalYearStart] = useState("01");
  const [closedPeriodAction, setClosedPeriodAction] = useState("auto_move");
  const [autoMoveTarget, setAutoMoveTarget] = useState("first_day_of_period");
  const [closedPeriodAssignee, setClosedPeriodAssignee] = useState("ap_manager");
  const [closedPeriodSpecificUser, setClosedPeriodSpecificUser] = useState("");
  const [apGracePeriod, setApGracePeriod] = useState("5");
  const [fiscalYearVariant, setFiscalYearVariant] = useState("jan_dec");
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  // Entity-scoped fiscal periods: key is "entityId:year" (e.g., "global:2026", "US01:2026")
  const [fiscalPeriodsMap, setFiscalPeriodsMap] = useState<Record<string, FiscalPeriod[]>>({});
  
  // Get periods for current entity and year
  const periodKey = `${entityScope}:${selectedYear}`;
  const fiscalPeriods = fiscalPeriodsMap[periodKey] || [];
  
  const setFiscalPeriods = (periods: FiscalPeriod[]) => {
    setFiscalPeriodsMap(prev => ({ ...prev, [periodKey]: periods }));
  };
  const [taxCodeDefaults, setTaxCodeDefaults] = useState<TaxCodeDefault[]>([
    { id: "1", vendorCountry: "CA", shipToCountry: "CA", cityProvince: "Ontario", taxCode: "HST13", taxRate: "13%" },
    { id: "2", vendorCountry: "CA", shipToCountry: "CA", cityProvince: "British Columbia", taxCode: "GST5+PST7", taxRate: "12%" },
    { id: "3", vendorCountry: "DE", shipToCountry: "DE", cityProvince: "", taxCode: "UST19", taxRate: "19%" },
  ]);

  // Governance Settings
  const [doaCurrency, setDoaCurrency] = useState("USD");
  const [doaTiers, setDoaTiers] = useState<DoaTier[]>([
    { id: "1", minAmount: 0, maxAmount: 10000, requiredRoles: ["AP Manager"], requireDualSignature: false },
    { id: "2", minAmount: 10001, maxAmount: 50000, requiredRoles: ["AP Manager", "Controller"], requireDualSignature: true },
    { id: "3", minAmount: 50001, maxAmount: 100000000, requiredRoles: ["Controller", "CFO"], requireDualSignature: true },
  ]);
  const [orgChartSource, setOrgChartSource] = useState("identity_provider");
  const [blockSelfApproval, setBlockSelfApproval] = useState(true);
  const [approvalTimeout, setApprovalTimeout] = useState("3");
  const [timeoutAction, setTimeoutAction] = useState("escalate_manager");
  const [timeoutSpecificUser, setTimeoutSpecificUser] = useState("");
  const [timeoutSpecificRole, setTimeoutSpecificRole] = useState("");
  const [showUserSearch, setShowUserSearch] = useState(false);
  const [showRoleSearch, setShowRoleSearch] = useState(false);
  const [approvalReminder, setApprovalReminder] = useState("2");
  
  // Auto-Approval Safety Nets (System-Wide Guardrails)
  const [safetyNetsEnabled, setSafetyNetsEnabled] = useState(false);
  const [maxDailyApprovalValue, setMaxDailyApprovalValue] = useState("25000");
  const [maxDailyTransactionCount, setMaxDailyTransactionCount] = useState("50");
  const [fallbackAssignee, setFallbackAssignee] = useState("ap_manager_group");
  const [emailAlertOnLimit, setEmailAlertOnLimit] = useState(true);
  const todayUsedValue = 12450; // Mock data for prototype
  const todayUsedCount = 18; // Mock data for prototype
  
  const fallbackAssigneeLabel = {
    ap_manager_group: "AP Manager Group",
    cfo: "CFO",
    controller: "Controller"
  }[fallbackAssignee] || "AP Manager Group";
  
  // Automatic Full Approval Restart Policy
  const [autoRestartPolicy, setAutoRestartPolicy] = useState<AutoRestartPolicy>(DEFAULT_AUTO_RESTART);
  
  // Operational KPIs & Targets
  const [portalAdoptionTarget, setPortalAdoptionTarget] = useState([50]);
  const [onboardingCriticalThreshold, setOnboardingCriticalThreshold] = useState("14");
  const [processingTimeValue, setProcessingTimeValue] = useState("2");
  const [processingTimeUnit, setProcessingTimeUnit] = useState<"hours" | "days">("days");
  const [targetResolutionTime, setTargetResolutionTime] = useState("2");
  const [targetResolutionTimeUnit, setTargetResolutionTimeUnit] = useState<"hours" | "days">("days");
  
  const [exceptionRoutes, setExceptionRoutes] = useState<ExceptionRoute[]>([
    { id: "1", exceptionType: "price_variance", owner: "buyer" },
    { id: "2", exceptionType: "tax", owner: "ap_clerk" },
    { id: "3", exceptionType: "missing_grn", owner: "requester" },
    { id: "4", exceptionType: "fallback", owner: "ap_manager" },
  ]);

  // Entity Manager
  const [entities, setEntities] = useState<EntityOverride[]>([
    { id: "1", entityCode: "US01", entityName: "Acme Corp - USA", country: "United States", overrides: {} },
    { id: "2", entityCode: "UK01", entityName: "Acme Corp - UK", country: "United Kingdom", overrides: { baseCurrency: "GBP", timezone: "Europe/London" } },
    { id: "3", entityCode: "DE01", entityName: "Acme Corp - Germany", country: "Germany", overrides: { baseCurrency: "EUR", timezone: "Europe/Berlin" } },
    { id: "4", entityCode: "CA01", entityName: "Acme Corp - Canada", country: "Canada", overrides: { baseCurrency: "CAD" } },
  ]);

  // ─── Change tracking state ─────────────────────────────────────────────────
  const [savedState, setSavedState] = useState<SettingsSnapshot>({
    baseCurrency: "USD", timezone: "America/New_York", dateFormat: "MM/DD/YYYY", dataRetention: "7",
    postingDateSource: "invoice_date", closedPeriodAction: "auto_move", autoMoveTarget: "first_day_of_period",
    apGracePeriod: "5", fiscalYearVariant: "jan_dec", blockSelfApproval: true,
    approvalTimeout: "3", approvalReminder: "2", timeoutAction: "escalate_manager",
    safetyNetsEnabled: false, maxDailyApprovalValue: "25000", maxDailyTransactionCount: "50",
    fallbackAssignee: "ap_manager_group", emailAlertOnLimit: true,
    autoRestartPolicy: JSON.stringify(DEFAULT_AUTO_RESTART),
    portalAdoptionTarget: 50, onboardingCriticalThreshold: "14",
    processingTimeValue: "2", processingTimeUnit: "days",
    targetResolutionTime: "2", targetResolutionTimeUnit: "days",
  });
  const [showSaveConfirm, setShowSaveConfirm] = useState(false);
  const [saveConfirmChanges, setSaveConfirmChanges] = useState<TrackedChange[]>([]);
  const [showUnsavedDialog, setShowUnsavedDialog] = useState(false);
  const [pendingSectionId, setPendingSectionId] = useState<SettingsSection | null>(null);
  const [showCriticalDialog, setShowCriticalDialog] = useState(false);
  const [criticalPending, setCriticalPending] = useState<CriticalFieldPending | null>(null);
  const [saveBanner, setSaveBanner] = useState<{ message: string; sections: string[]; count: number } | null>(null);
  const bannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (saveBanner) {
      if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
      bannerTimerRef.current = setTimeout(() => setSaveBanner(null), 5000);
    }
    return () => { if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current); };
  }, [saveBanner]);

  const currentSnapshot: SettingsSnapshot = {
    baseCurrency, timezone, dateFormat, dataRetention,
    postingDateSource, closedPeriodAction, autoMoveTarget, apGracePeriod, fiscalYearVariant,
    blockSelfApproval, approvalTimeout, approvalReminder, timeoutAction,
    safetyNetsEnabled, maxDailyApprovalValue, maxDailyTransactionCount,
    fallbackAssignee, emailAlertOnLimit,
    autoRestartPolicy: JSON.stringify(autoRestartPolicy),
    portalAdoptionTarget: portalAdoptionTarget[0], onboardingCriticalThreshold,
    processingTimeValue, processingTimeUnit, targetResolutionTime, targetResolutionTimeUnit,
  };
  const isDirty = computeChanges(savedState, currentSnapshot).length > 0;

  function triggerCritical(config: CriticalFieldPending) {
    setCriticalPending(config);
    setShowCriticalDialog(true);
  }

  function resetToSaved() {
    setBaseCurrency(savedState.baseCurrency);
    setTimezone(savedState.timezone);
    setDateFormat(savedState.dateFormat);
    setDataRetention(savedState.dataRetention);
    setPostingDateSource(savedState.postingDateSource);
    setClosedPeriodAction(savedState.closedPeriodAction);
    setAutoMoveTarget(savedState.autoMoveTarget);
    setApGracePeriod(savedState.apGracePeriod);
    setFiscalYearVariant(savedState.fiscalYearVariant);
    setBlockSelfApproval(savedState.blockSelfApproval);
    setApprovalTimeout(savedState.approvalTimeout);
    setApprovalReminder(savedState.approvalReminder);
    setTimeoutAction(savedState.timeoutAction);
    setSafetyNetsEnabled(savedState.safetyNetsEnabled);
    setMaxDailyApprovalValue(savedState.maxDailyApprovalValue);
    setMaxDailyTransactionCount(savedState.maxDailyTransactionCount);
    setFallbackAssignee(savedState.fallbackAssignee);
    setEmailAlertOnLimit(savedState.emailAlertOnLimit);
    setAutoRestartPolicy(JSON.parse(savedState.autoRestartPolicy));
    setPortalAdoptionTarget([savedState.portalAdoptionTarget]);
    setOnboardingCriticalThreshold(savedState.onboardingCriticalThreshold);
    setProcessingTimeValue(savedState.processingTimeValue);
    setProcessingTimeUnit(savedState.processingTimeUnit as "hours" | "days");
    setTargetResolutionTime(savedState.targetResolutionTime);
    setTargetResolutionTimeUnit(savedState.targetResolutionTimeUnit as "hours" | "days");
  }

  function handleSectionChange(sectionId: SettingsSection) {
    if (isDirty && sectionId !== activeSection) {
      setPendingSectionId(sectionId);
      setShowUnsavedDialog(true);
    } else {
      setActiveSection(sectionId);
    }
  }

  const addDoaTier = () => {
    const lastTier = doaTiers[doaTiers.length - 1];
    // New tier starts at previous max + 1 (auto-linked)
    const newMin = lastTier?.maxAmount ? lastTier.maxAmount + 1 : 0;
    const newMax = newMin + 100000; // Default to min + 100k
    setDoaTiers([...doaTiers, {
      id: Date.now().toString(),
      minAmount: newMin,
      maxAmount: newMax,
      requiredRoles: [],
      requireDualSignature: false,
    }]);
  };

  const removeDoaTier = (id: string) => {
    if (doaTiers.length > 1) setDoaTiers(doaTiers.filter(t => t.id !== id));
  };

  const updateDoaTier = (id: string, updates: Partial<DoaTier>) => {
    setDoaTiers(prevTiers => {
      const tierIndex = prevTiers.findIndex(t => t.id === id);
      if (tierIndex === -1) return prevTiers;
      
      const newTiers = [...prevTiers];
      newTiers[tierIndex] = { ...newTiers[tierIndex], ...updates };
      
      // If maxAmount changed, cascade to update next tier's minAmount
      if (updates.maxAmount !== undefined && tierIndex < newTiers.length - 1) {
        const nextMin = updates.maxAmount !== null ? updates.maxAmount + 0.01 : 0;
        newTiers[tierIndex + 1] = { ...newTiers[tierIndex + 1], minAmount: parseFloat(nextMin.toFixed(2)) };
      }
      
      return newTiers;
    });
  };
  
  const addApproverToTier = (tierId: string, role: string) => {
    const tier = doaTiers.find(t => t.id === tierId);
    if (!tier || tier.requiredRoles.includes(role)) return;
    updateDoaTier(tierId, { requiredRoles: [...tier.requiredRoles, role] });
  };
  
  const removeApproverFromTier = (tierId: string, role: string) => {
    const tier = doaTiers.find(t => t.id === tierId);
    if (!tier) return;
    updateDoaTier(tierId, { requiredRoles: tier.requiredRoles.filter(r => r !== role) });
  };

  const toggleRole = (tierId: string, role: string) => {
    const tier = doaTiers.find(t => t.id === tierId);
    if (!tier) return;
    const newRoles = tier.requiredRoles.includes(role)
      ? tier.requiredRoles.filter(r => r !== role)
      : [...tier.requiredRoles, role];
    updateDoaTier(tierId, { requiredRoles: newRoles });
  };

  const addExceptionRoute = () => {
    setExceptionRoutes([...exceptionRoutes, {
      id: Date.now().toString(),
      exceptionType: "",
      owner: "ap_manager",
    }]);
  };

  const removeExceptionRoute = (id: string) => {
    setExceptionRoutes(exceptionRoutes.filter(r => r.id !== id));
  };

  const updateExceptionRoute = (id: string, updates: Partial<ExceptionRoute>) => {
    setExceptionRoutes(exceptionRoutes.map(r => r.id === id ? { ...r, ...updates } : r));
  };

  const addTaxCodeDefault = () => {
    setTaxCodeDefaults([...taxCodeDefaults, {
      id: Date.now().toString(),
      vendorCountry: "",
      shipToCountry: "",
      cityProvince: "",
      taxCode: "",
      taxRate: "",
    }]);
  };

  const removeTaxCodeDefault = (id: string) => {
    setTaxCodeDefaults(taxCodeDefaults.filter(t => t.id !== id));
  };

  const updateTaxCodeDefault = (id: string, updates: Partial<TaxCodeDefault>) => {
    setTaxCodeDefaults(taxCodeDefaults.map(t => {
      if (t.id !== id) return t;
      const newRule = { ...t, ...updates };
      // Clear cityProvince if shipToCountry changed and current value is not in new country's list
      if (updates.shipToCountry && updates.shipToCountry !== t.shipToCountry) {
        const newOptions = cityProvinces[updates.shipToCountry] || [];
        if (!newOptions.includes(t.cityProvince)) {
          newRule.cityProvince = "";
        }
      }
      return newRule;
    }));
  };

  const getMonthName = (month: number): string => {
    const months = ["January", "February", "March", "April", "May", "June", 
                    "July", "August", "September", "October", "November", "December"];
    return months[month];
  };

  const getDaysInMonth = (year: number, month: number): number => {
    return new Date(year, month + 1, 0).getDate();
  };

  const generateFiscalPeriods = () => {
    const year = parseInt(selectedYear);
    let startMonth = 0; // January
    if (fiscalYearVariant === "apr_mar") startMonth = 3; // April
    if (fiscalYearVariant === "jul_jun") startMonth = 6; // July

    const periods: FiscalPeriod[] = [];
    for (let i = 0; i < 12; i++) {
      const periodMonth = (startMonth + i) % 12;
      const periodYear = startMonth + i >= 12 ? year + 1 : year;
      const daysInMonth = getDaysInMonth(periodYear, periodMonth);
      
      const startDate = `${periodYear}-${String(periodMonth + 1).padStart(2, '0')}-01`;
      const endDate = `${periodYear}-${String(periodMonth + 1).padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`;
      
      // Generate mock operational data - past periods have data, future periods don't
      const today = new Date();
      const periodStartDate = new Date(startDate);
      const isPastPeriod = periodStartDate < today;
      const isCurrentPeriod = periodStartDate.getMonth() === today.getMonth() && periodStartDate.getFullYear() === today.getFullYear();
      
      // Mock data: past periods have posted amounts and mostly 0 pending, current period has some pending
      const pendingInvoices = isCurrentPeriod ? Math.floor(Math.random() * 20) + 5 : 
                              isPastPeriod ? Math.floor(Math.random() * 3) : 0;
      const totalPosted = isPastPeriod || isCurrentPeriod ? 
                          Math.floor(Math.random() * 500000) + 50000 : 0;
      
      periods.push({
        id: `period-${i + 1}`,
        periodNumber: i + 1,
        name: getMonthName(periodMonth),
        startDate,
        endDate,
        status: "open",
        pendingInvoices,
        totalPosted,
      });
    }
    setFiscalPeriods(periods);
    toast({ title: "Periods Generated", description: `Generated 12 fiscal periods for ${year}.` });
  };

  const updateFiscalPeriod = (id: string, updates: Partial<FiscalPeriod>) => {
    const periodIndex = fiscalPeriods.findIndex(p => p.id === id);
    if (periodIndex === -1) return;

    const updatedPeriods = [...fiscalPeriods];
    const currentPeriod = updatedPeriods[periodIndex];
    const prevPeriod = periodIndex > 0 ? updatedPeriods[periodIndex - 1] : null;
    const nextPeriod = periodIndex < updatedPeriods.length - 1 ? updatedPeriods[periodIndex + 1] : null;
    
    // Validate: startDate must be <= endDate for this period
    const newStartDate = updates.startDate || currentPeriod.startDate;
    const newEndDate = updates.endDate || currentPeriod.endDate;
    if (new Date(newStartDate) > new Date(newEndDate)) {
      toast({ 
        title: "Invalid Date Range", 
        description: "Start date cannot be after end date.",
        variant: "destructive"
      });
      return; // Block the update
    }
    
    // Enforce date continuity - auto-correct invalid dates
    if (updates.startDate) {
      if (prevPeriod) {
        const prevEnd = new Date(prevPeriod.endDate);
        const expectedStart = new Date(prevEnd);
        expectedStart.setDate(expectedStart.getDate() + 1);
        const actualStart = new Date(updates.startDate);
        if (actualStart.getTime() !== expectedStart.getTime()) {
          toast({ 
            title: "Date Adjusted", 
            description: `Start date auto-corrected to maintain continuity with previous period.`,
          });
          updates.startDate = expectedStart.toISOString().split('T')[0];
        }
      }
    }

    if (updates.endDate) {
      if (nextPeriod) {
        const nextStart = new Date(nextPeriod.startDate);
        const expectedEnd = new Date(nextStart);
        expectedEnd.setDate(expectedEnd.getDate() - 1);
        const actualEnd = new Date(updates.endDate);
        if (actualEnd.getTime() !== expectedEnd.getTime()) {
          toast({ 
            title: "Date Adjusted", 
            description: `End date auto-corrected to maintain continuity with next period.`,
          });
          updates.endDate = expectedEnd.toISOString().split('T')[0];
        }
      }
      // Also update next period's start date if it exists
      if (nextPeriod) {
        const newEnd = new Date(updates.endDate);
        const newNextStart = new Date(newEnd);
        newNextStart.setDate(newNextStart.getDate() + 1);
        updatedPeriods[periodIndex + 1] = { 
          ...nextPeriod, 
          startDate: newNextStart.toISOString().split('T')[0] 
        };
      }
    }

    updatedPeriods[periodIndex] = { ...updatedPeriods[periodIndex], ...updates };
    setFiscalPeriods(updatedPeriods);
  };

  const togglePeriodStatus = (id: string) => {
    setFiscalPeriods(fiscalPeriods.map(p => 
      p.id === id ? { ...p, status: p.status === "open" ? "closed" : "open" } : p
    ));
  };

  // Business logic hook for posting date validation
  // Searches all entity fiscal periods (across all years) to find matching period by date range
  // Falls back to global periods if entity-specific ones don't exist
  const validatePostingDate = (invoiceDate: string, entityId: string): { valid: boolean; newDate?: string; message?: string } => {
    const invoiceDateObj = new Date(invoiceDate);
    
    // Collect all periods for this entity across all years
    let allEntityPeriods: FiscalPeriod[] = [];
    Object.entries(fiscalPeriodsMap).forEach(([key, periods]) => {
      if (key.startsWith(`${entityId}:`)) {
        allEntityPeriods.push(...periods);
      }
    });

    // Fallback to global periods if entity has none
    if (allEntityPeriods.length === 0 && entityId !== "global") {
      Object.entries(fiscalPeriodsMap).forEach(([key, periods]) => {
        if (key.startsWith("global:")) {
          allEntityPeriods.push(...periods);
        }
      });
    }

    if (allEntityPeriods.length === 0) {
      return { valid: false, message: `No fiscal periods defined for ${entityId} or global.` };
    }

    // Find period by actual date range (handles cross-year fiscal periods like Apr-Mar)
    const period = allEntityPeriods.find(p => {
      const start = new Date(p.startDate);
      const end = new Date(p.endDate);
      return invoiceDateObj >= start && invoiceDateObj <= end;
    });

    if (!period) {
      return { valid: false, message: "Invoice date falls outside defined fiscal periods." };
    }

    if (period.status === "open") {
      return { valid: true };
    }

    // Period is closed - check grace period
    const endDate = new Date(period.endDate);
    const graceDate = new Date(endDate);
    graceDate.setDate(graceDate.getDate() + parseInt(apGracePeriod));
    
    const today = new Date();
    if (today <= graceDate) {
      return { valid: true, message: `Within grace period (${apGracePeriod} days after close).` };
    }

    // Check auto-move setting
    if (closedPeriodAction === "auto_move") {
      // Find next open period by start date (sorted)
      const sortedPeriods = [...allEntityPeriods].sort((a, b) => 
        new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
      );
      const nextOpenPeriod = sortedPeriods.find(p => 
        p.status === "open" && new Date(p.startDate) > endDate
      );
      if (nextOpenPeriod) {
        return { 
          valid: true, 
          newDate: nextOpenPeriod.startDate,
          message: `Auto-moved to ${nextOpenPeriod.name} (${nextOpenPeriod.startDate}).`
        };
      }
    }

    return { valid: false, message: "Period is closed and no open periods available." };
  };

  const updateEntityOverride = (entityId: string, field: string, value: string | undefined) => {
    setEntities(entities.map(e => {
      if (e.id !== entityId) return e;
      const newOverrides = { ...e.overrides, [field]: value };
      if (!value) delete newOverrides[field as keyof typeof newOverrides];
      return { ...e, overrides: newOverrides };
    }));
  };

  const handleSave = () => {
    const changes = computeChanges(savedState, currentSnapshot);
    if (changes.length === 0) {
      setSaveBanner({ message: "Already up to date", sections: [], count: 0 });
      return;
    }
    setSaveConfirmChanges(changes);
    setShowSaveConfirm(true);
  };

  const handleConfirmSave = () => {
    const sections = Array.from(new Set(saveConfirmChanges.map(c => c.section)));
    setSavedState(currentSnapshot);
    setShowSaveConfirm(false);
    setSaveBanner({ message: "Settings saved", sections, count: saveConfirmChanges.length });
  };

  // Get current currency based on entity scope
  const currentCurrency = entityCurrencies[entityScope] || "USD";
  const currentCurrencySymbol = currencySymbols[currentCurrency] || "$";
  const isEntityScope = entityScope !== "global";
  
  // Get DoA currency symbol
  const doaCurrencySymbol = currencySymbols[doaCurrency] || "$";

  // Track which fields are overridden for the current entity
  const currentEntity = entities.find(e => e.entityCode === entityScope);
  const entityOverrides = currentEntity?.overrides || {};

  const formatAmount = (amount: number | null) => {
    if (amount === null) return "No limit";
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: currentCurrency, maximumFractionDigits: 0 }).format(amount);
  };

  return (
    <div className="space-y-4" data-testid="page-global-settings">
      <SettingsBreadcrumb items={[{ label: "Global Settings" }]} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Global Settings</h1>
          <p className="text-muted-foreground text-sm">Configure system-wide behavior for invoice processing</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Label className="text-sm text-muted-foreground whitespace-nowrap">Configure for:</Label>
            <Select value={entityScope} onValueChange={setEntityScope}>
              <SelectTrigger className="w-[220px]" data-testid="select-entity-scope">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="global">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-muted-foreground" />
                    <span>Global (Default)</span>
                  </div>
                </SelectItem>
                <SelectItem value="1000">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <span>1000 - US Operations</span>
                  </div>
                </SelectItem>
                <SelectItem value="2000">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <span>2000 - Europe Operations</span>
                  </div>
                </SelectItem>
                <SelectItem value="3000">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <span>3000 - APAC Operations</span>
                  </div>
                </SelectItem>
                <SelectItem value="4000">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <span>4000 - Latin America</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button variant="outline" size="sm" onClick={() => toast({ title: "Reset", description: "Settings reset to defaults." })} data-testid="button-reset">
            <RotateCcw className="h-4 w-4 mr-1" />
            Reset
          </Button>
          <Button size="sm" onClick={handleSave} data-testid="button-save">
            <Save className="h-4 w-4 mr-1" />
            Save
          </Button>
        </div>
      </div>

      {/* ─── Save Success Banner ──────────────────────────────────────────────── */}
      {saveBanner && (
        <div
          className="relative overflow-hidden flex items-center gap-3 px-4 py-3 rounded-md text-white"
          style={{ background: saveBanner.count === 0 ? "hsl(215 20% 40%)" : "hsl(152 52% 44%)" }}
          data-testid="banner-save-success"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 opacity-90" />
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm leading-tight">{saveBanner.message}</p>
            {saveBanner.count > 0 && (
              <p className="text-xs opacity-80 mt-0.5">
                {saveBanner.count} change{saveBanner.count !== 1 ? "s" : ""} applied
                {saveBanner.sections.length > 0 && ` across ${saveBanner.sections.join(", ")}`}
              </p>
            )}
          </div>
          <button
            onClick={() => setSaveBanner(null)}
            className="shrink-0 p-1 rounded opacity-70 hover:opacity-100 transition-opacity"
            data-testid="button-dismiss-banner"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
          {/* Auto-dismiss progress bar */}
          <span
            className="absolute bottom-0 left-0 h-0.5 bg-white/40"
            style={{ animation: "shrink-width 5s linear forwards" }}
          />
          <style>{`@keyframes shrink-width { from { width: 100%; } to { width: 0%; } }`}</style>
        </div>
      )}

      {entityScope !== "global" && (
        <div className="flex items-center gap-2 p-2 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-md">
          <Info className="h-4 w-4 text-blue-600" />
          <span className="text-sm text-blue-700 dark:text-blue-300">
            Editing settings for <strong>{entityScope}</strong>. Unset values inherit from Global Default.
          </span>
        </div>
      )}

      <div className="flex gap-6 min-h-[600px]">
        <div className="w-56 shrink-0">
          <nav className="space-y-1">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleSectionChange(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors text-left ${
                  activeSection === item.id
                    ? "bg-primary text-primary-foreground"
                    : "hover-elevate text-muted-foreground hover:text-foreground"
                }`}
                data-testid={`nav-${item.id}`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
                {activeSection === item.id && <ChevronRight className="h-4 w-4 ml-auto" />}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex-1 min-w-0">
          {activeSection === "general" && (
            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">AI Processing Mode</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">

                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Label className="text-sm font-semibold">Autonomous Level</Label>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                          </TooltipTrigger>
                          <TooltipContent side="right" className="max-w-[260px] text-xs">
                            Controls whether invoice processing is handled by deterministic Business Rules, AI Agents with human oversight, or fully autonomous AI Agents. System Safety Nets remain active in all modes.
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <p className="text-xs text-muted-foreground mb-3">
                        The most consequential system setting. Controls how invoices are processed across your entire organization.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {([
                        {
                          id: "rules-only" as AIMode,
                          icon: CircleDashed,
                          label: "Rules Only",
                          tagline: "Deterministic automation",
                          description: "Business Rules engine processes all invoices. No AI involvement. Maximum predictability.",
                          active: ["Custom Business Rules", "Manual exception handling", "Rule-based routing"],
                          inactive: ["AI Agents", "Intelligent recommendations"],
                          borderActive: "border-slate-400 dark:border-slate-500",
                          iconColor: "text-slate-600",
                          bgActive: "bg-slate-50 dark:bg-slate-900/30",
                        },
                        {
                          id: "ai-assisted" as AIMode,
                          icon: Users,
                          label: "AI Assisted",
                          tagline: "Agents + human approval",
                          description: "AI Agents run and recommend actions. Humans review and approve everything before execution.",
                          active: ["All AI Agents (Human-in-Loop)", "AI recommendations", "Intelligent exception suggestions"],
                          inactive: ["Custom Business Rules", "Autonomous agent actions"],
                          borderActive: "border-blue-500",
                          iconColor: "text-blue-600",
                          bgActive: "bg-blue-50/50 dark:bg-blue-950/20",
                        },
                        {
                          id: "ai-agents" as AIMode,
                          icon: Zap,
                          label: "AI Agents",
                          tagline: "Fully autonomous",
                          description: "Agents act autonomously above your confidence threshold. Humans only see what agents cannot resolve.",
                          active: ["All AI Agents (Autonomous)", "Auto-resolution of exceptions", "Auto-approval above threshold"],
                          inactive: ["Custom Business Rules", "Human-in-Loop requirement"],
                          borderActive: "border-primary",
                          iconColor: "text-primary",
                          bgActive: "bg-primary/5",
                        },
                      ] as const).map((mode) => {
                        const isActive = aiMode === mode.id;
                        const Icon = mode.icon;
                        return (
                          <button
                            key={mode.id}
                            onClick={() => {
                              if (mode.id !== aiMode) {
                                setPendingMode(mode.id);
                                setShowModeConfirm(true);
                              }
                            }}
                            className={`relative text-left rounded-xl border-2 p-4 transition-all space-y-3 ${isActive ? `${mode.borderActive} ${mode.bgActive}` : "border-muted bg-background hover:border-muted-foreground/30 hover:bg-muted/20"}`}
                            data-testid={`card-mode-${mode.id}`}
                          >
                            {isActive && (
                              <div className="absolute top-3 right-3">
                                <CheckCircle2 className={`h-4 w-4 ${mode.iconColor}`} />
                              </div>
                            )}
                            <div className="flex items-start gap-3">
                              <div className={`p-2 rounded-lg flex-shrink-0 ${isActive ? `${mode.bgActive} border border-current/20` : "bg-muted/40"}`}>
                                <Icon className={`h-4 w-4 ${isActive ? mode.iconColor : "text-muted-foreground"}`} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <p className="text-sm font-semibold">{mode.label}</p>
                                  {(mode.id === "ai-assisted" || mode.id === "ai-agents") && (
                                    <span className="text-[9px] font-semibold px-1.5 py-0 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white leading-4">Beta</span>
                                  )}
                                </div>
                                <p className={`text-[10px] font-medium mt-0.5 ${isActive ? mode.iconColor : "text-muted-foreground"}`}>{mode.tagline}</p>
                              </div>
                            </div>
                            <p className="text-xs text-muted-foreground leading-relaxed">{mode.description}</p>
                            <div className="space-y-1.5 pt-1 border-t border-muted/50">
                              {mode.active.map(item => (
                                <div key={item} className="flex items-center gap-1.5 text-[10px]">
                                  <CheckCircle2 className="h-2.5 w-2.5 text-green-500 flex-shrink-0" />
                                  <span className="text-foreground/80">{item}</span>
                                </div>
                              ))}
                              {mode.inactive.map(item => (
                                <div key={item} className="flex items-center gap-1.5 text-[10px]">
                                  <div className="h-2.5 w-2.5 rounded-full border border-muted-foreground/30 flex-shrink-0" />
                                  <span className="text-muted-foreground line-through decoration-muted-foreground/40">{item}</span>
                                </div>
                              ))}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {aiMode === "ai-agents" && (
                      <div className="p-4 rounded-lg border border-primary/20 bg-primary/5 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Cpu className="h-4 w-4 text-primary" />
                            <Label className="text-sm font-medium">Confidence Threshold</Label>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                              </TooltipTrigger>
                              <TooltipContent side="right" className="max-w-[240px] text-xs">
                                Agents act autonomously when confidence exceeds this threshold. Below it, items route to human review. Higher = more human oversight. Lower = more automation.
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <span className="text-lg font-bold text-primary font-mono">{confidenceThreshold[0]}%</span>
                        </div>
                        <Slider
                          value={confidenceThreshold}
                          onValueChange={setConfidenceThreshold}
                          min={50}
                          max={99}
                          step={1}
                          data-testid="slider-confidence-threshold"
                        />
                        <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                          <span>50% — More automation</span>
                          <span className={`px-2 py-0.5 rounded font-medium ${confidenceThreshold[0] >= 85 ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : confidenceThreshold[0] >= 70 ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"}`}>
                            {confidenceThreshold[0] >= 85 ? "Conservative — Recommended" : confidenceThreshold[0] >= 70 ? "Balanced" : "Aggressive — Higher risk"}
                          </span>
                          <span>99% — More oversight</span>
                        </div>
                      </div>
                    )}

                    <div className="rounded-lg border border-green-200 dark:border-green-800/60 overflow-hidden">
                      <div className="flex items-center gap-3 px-4 py-3 bg-green-50 dark:bg-green-950/20 border-b border-green-200 dark:border-green-800/60">
                        <ShieldCheck className="h-4 w-4 text-green-600 flex-shrink-0" />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-xs font-semibold text-green-800 dark:text-green-300">System Safety Nets</p>
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400 font-medium flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block animate-pulse" />
                              Active in all modes
                            </span>
                            <Lock className="h-3 w-3 text-green-600" />
                          </div>
                          <p className="text-[10px] text-green-700/80 dark:text-green-400/80 mt-0.5">
                            These protections run regardless of which mode is selected. They cannot be disabled by a mode switch.
                          </p>
                        </div>
                      </div>
                      <div className="p-3 bg-background">
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                          {[
                            "Block sanctioned suppliers & countries",
                            "Block duplicate invoice payments",
                            "Block invoices with active fraud flags",
                            "Block unapproved bank detail changes",
                            "Enforce segregation of duties",
                            "Maintain full audit trail",
                            "Enforce data retention policy",
                            "SOX compliance controls",
                          ].map((item) => (
                            <div key={item} className="flex items-center gap-2 text-[10px]">
                              <ShieldCheck className="h-2.5 w-2.5 text-green-500 flex-shrink-0" />
                              <span className="text-muted-foreground">{item}</span>
                            </div>
                          ))}
                        </div>
                        <p className="text-[10px] text-muted-foreground/60 mt-3 flex items-center gap-1">
                          <Lock className="h-2.5 w-2.5" />
                          Managed by Alevate AP. Configured in Business Rules → System Safety Nets.
                        </p>
                      </div>
                    </div>
                  </div>

                </CardContent>
              </Card>

              <Dialog open={showModeConfirm} onOpenChange={(open) => { if (!open) { setShowModeConfirm(false); setPendingMode(null); } }}>
                <DialogContent className="max-w-lg" data-testid="dialog-mode-confirm">
                  {pendingMode && (() => {
                    const content = getModeTransitionContent(aiMode, pendingMode);
                    const isSevere = content.severity === "warning";
                    return (
                      <>
                        <DialogHeader>
                          <DialogTitle className="flex items-center gap-2">
                            {isSevere
                              ? <TriangleAlertLucide className="h-5 w-5 text-amber-500" />
                              : <CheckCircle2 className="h-5 w-5 text-blue-500" />
                            }
                            {content.title}
                          </DialogTitle>
                          <DialogDescription className="text-sm leading-relaxed pt-1">
                            {content.description}
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-3 py-2">
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1">
                                <div className="w-2 h-2 rounded-full bg-red-400" />
                                Deactivating
                              </p>
                              {content.deactivating.map(item => (
                                <div key={item} className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <div className="h-1.5 w-1.5 rounded-full border border-muted-foreground/40 flex-shrink-0" />
                                  {item}
                                </div>
                              ))}
                            </div>
                            <div className="space-y-1.5">
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1">
                                <div className="w-2 h-2 rounded-full bg-green-400" />
                                Activating
                              </p>
                              {content.activating.map(item => (
                                <div key={item} className="flex items-center gap-2 text-xs">
                                  <CheckCircle2 className="h-3 w-3 text-green-500 flex-shrink-0" />
                                  {item}
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className="p-3 rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800">
                            <p className="text-[10px] font-semibold text-green-700 dark:text-green-400 flex items-center gap-1.5 mb-1.5">
                              <ShieldCheck className="h-3 w-3" />
                              Remains active in all modes
                            </p>
                            {content.alwaysOn.map(item => (
                              <div key={item} className="flex items-center gap-1.5 text-[10px] text-green-700/80 dark:text-green-400/80">
                                <div className="w-1 h-1 rounded-full bg-green-500" />
                                {item}
                              </div>
                            ))}
                          </div>
                          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-muted/30 border text-xs text-muted-foreground">
                            <Activity className="h-3.5 w-3.5 flex-shrink-0" />
                            <span>
                              <strong className="text-foreground">997 invoices/day</strong>
                              {" "}currently processing will be affected by this change immediately.
                            </span>
                          </div>
                        </div>
                        <DialogFooter className="gap-2">
                          <Button variant="outline" onClick={() => { setShowModeConfirm(false); setPendingMode(null); }} data-testid="button-cancel-mode-switch">
                            Cancel
                          </Button>
                          <Button className={content.confirmClass} onClick={() => { if (pendingMode) { setAiMode(pendingMode); } setShowModeConfirm(false); setPendingMode(null); }} data-testid="button-confirm-mode-switch">
                            {content.confirmLabel}
                          </Button>
                        </DialogFooter>
                      </>
                    );
                  })()}
                </DialogContent>
              </Dialog>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">System Defaults</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-4">
                      <Label className="min-w-[100px] flex items-center">
                        Base Currency
                        <InfoTooltip content="Default currency for reporting and display." />
                        <InheritanceIcon isOverridden={!!entityOverrides.baseCurrency} entityScope={entityScope} />
                      </Label>
                      <Select value={baseCurrency} onValueChange={setBaseCurrency}>
                        <SelectTrigger className="w-[120px]" data-testid="select-currency">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {currencies.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center gap-4">
                      <Label className="min-w-[100px] flex items-center">
                        Timezone
                        <InfoTooltip content="Default timezone for date/time display." />
                        <InheritanceIcon isOverridden={!!entityOverrides.timezone} entityScope={entityScope} />
                      </Label>
                      <Select value={timezone} onValueChange={setTimezone}>
                        <SelectTrigger className="w-[120px]" data-testid="select-timezone">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {timezones.map(tz => <SelectItem key={tz.value} value={tz.value}>{tz.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center gap-4">
                      <Label className="min-w-[100px] flex items-center">
                        Date Format
                        <InfoTooltip content="How dates are displayed throughout the system." />
                      </Label>
                      <Select value={dateFormat} onValueChange={setDateFormat}>
                        <SelectTrigger className="w-[140px]" data-testid="select-date-format">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {dateFormats.map(df => <SelectItem key={df.value} value={df.value}>{df.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center gap-4">
                      <Label className="min-w-[100px] flex items-center">
                        Data Retention
                        <InfoTooltip content="How long invoice data is retained for compliance." />
                      </Label>
                      <Select value={dataRetention} onValueChange={setDataRetention}>
                        <SelectTrigger className="w-[120px]" data-testid="select-retention">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="7">7 Years</SelectItem>
                          <SelectItem value="10">10 Years</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeSection === "financial" && (
            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Posting Configuration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4">
                    <Label className="min-w-[140px] flex items-center">
                      Posting Date Source
                      <InfoTooltip content="Determines which date to use as the posting date for invoices." />
                    </Label>
                    <div className="flex items-center gap-2">
                      <Select value={postingDateSource} onValueChange={setPostingDateSource}>
                        <SelectTrigger className="w-[280px]" data-testid="select-posting-date-source">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="invoice_date">Use Invoice Date</SelectItem>
                          <SelectItem value="received_date">Use Received Date</SelectItem>
                          <SelectItem value="system_date">Use Current System Date</SelectItem>
                        </SelectContent>
                      </Select>
                      {postingDateSource === "invoice_date" && (
                        <Badge variant="secondary" className="text-xs">Default</Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <Label className="min-w-[140px] flex items-center">
                      Closed Period Action
                      <InfoTooltip content="What happens when posting to a closed fiscal period." />
                    </Label>
                    <div className="flex items-center gap-2">
                      <Select value={closedPeriodAction} onValueChange={(val) => {
                        triggerCritical({
                          title: "Change Closed Period Action?",
                          description: val === "block"
                            ? "Switching to \"Block / Error\" means any invoice dated in a closed fiscal period will be rejected immediately and require manual correction."
                            : "Switching to \"Auto-Move\" means invoices will silently be re-dated to the first day of the next open period.",
                          impact: val === "block"
                            ? "AP staff will need to manually re-date or correct any invoice posted to a closed period."
                            : "Invoices may be posted with a different date than the original invoice. Ensure this complies with your accounting policy.",
                          confirmLabel: "Apply Change",
                          onConfirm: () => setClosedPeriodAction(val),
                        });
                      }}>
                        <SelectTrigger className="w-[280px]" data-testid="select-closed-period-action">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="auto_move">Auto-Move to Next Open Period</SelectItem>
                          <SelectItem value="block">Block / Error (User must fix manually)</SelectItem>
                        </SelectContent>
                      </Select>
                      {closedPeriodAction === "auto_move" && (
                        <Badge variant="secondary" className="text-xs">Recommended</Badge>
                      )}
                    </div>
                  </div>

                  {/* Posting Date Logic - Only shown when Auto-Move is selected */}
                  {closedPeriodAction === "auto_move" && (
                    <div className="ml-[156px] space-y-2 p-3 rounded-lg border border-dashed bg-muted/30">
                      <div className="flex items-center gap-4">
                        <Label className="min-w-[100px] flex items-center">
                          Move To
                          <InfoTooltip content="When auto-moving to an open period, determines which date to use. Example: Invoice dated Jan 31, Jan is closed, today is Feb 4. 'First Day' would post to Feb 1, 'Current Date' would post to Feb 4." />
                        </Label>
                        <Select value={autoMoveTarget} onValueChange={setAutoMoveTarget}>
                          <SelectTrigger className="w-[240px]" data-testid="select-auto-move-target">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="first_day_of_period">First Day of Current Period</SelectItem>
                            <SelectItem value="current_system_date">Current System Date</SelectItem>
                          </SelectContent>
                        </Select>
                        {autoMoveTarget === "first_day_of_period" && (
                          <Badge variant="secondary" className="text-xs">Accrual-Friendly</Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {autoMoveTarget === "first_day_of_period" 
                          ? "Invoices will be posted to the first day of the next open period, maintaining cleaner period-end accruals."
                          : "Invoices will be posted using today's date, reflecting actual processing time."}
                      </p>
                    </div>
                  )}

                  {/* Closed Period Resolution Assignment - Only shown when Block/Error is selected */}
                  {closedPeriodAction === "block" && (
                    <div className="ml-[156px] space-y-3 p-3 rounded-lg border border-dashed bg-muted/30">
                      <div className="flex items-center gap-4">
                        <Label className="min-w-[140px] flex items-center">
                          Assign Resolution To
                          <span className="text-destructive ml-0.5">*</span>
                          <InfoTooltip content="Required. This user/role will receive a task to authorize posting to the next open period." />
                        </Label>
                        <Select value={closedPeriodAssignee} onValueChange={setClosedPeriodAssignee}>
                          <SelectTrigger className="w-[200px]" data-testid="select-closed-period-assignee">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ap_manager">AP Manager (Role)</SelectItem>
                            <SelectItem value="controller">Controller (Role)</SelectItem>
                            <SelectItem value="specific_user">Specific User</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      {closedPeriodAssignee === "specific_user" && (
                        <div className="space-y-1">
                          <div className="flex items-center gap-4">
                            <Label className="min-w-[140px] flex items-center">
                              Select User
                              <span className="text-destructive ml-0.5">*</span>
                            </Label>
                            <Input
                              placeholder="Enter username or email"
                              value={closedPeriodSpecificUser}
                              onChange={(e) => setClosedPeriodSpecificUser(e.target.value)}
                              className={`w-[200px] ${!closedPeriodSpecificUser.trim() ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                              data-testid="input-closed-period-specific-user"
                            />
                          </div>
                          {!closedPeriodSpecificUser.trim() && (
                            <p className="text-xs text-destructive ml-[156px]">
                              User is required when "Specific User" is selected
                            </p>
                          )}
                        </div>
                      )}
                      <p className="text-xs text-muted-foreground">
                        When an invoice cannot be posted due to a closed period, this user/role will receive a task to review and authorize posting to the next available open period.
                      </p>
                    </div>
                  )}

                  <div className="flex items-center gap-4">
                    <Label className="min-w-[140px] flex items-center">
                      Back-Posting Window
                      <InfoTooltip content="Allow posting to previous period for X days after close date. E.g., if January closes on Jan 31, allow AP to post back-dated invoices until Feb 5th." />
                    </Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="0"
                        max="30"
                        value={apGracePeriod}
                        onChange={(e) => setApGracePeriod(e.target.value)}
                        className="w-20"
                        data-testid="input-grace-period"
                      />
                      <span className="text-sm text-muted-foreground">Days</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <Label className="min-w-[140px] flex items-center">
                      Fiscal Year Variant
                      <InfoTooltip content="Defines the fiscal year structure for period generation." />
                    </Label>
                    <Select value={fiscalYearVariant} onValueChange={setFiscalYearVariant}>
                      <SelectTrigger className="w-[160px]" data-testid="select-fiscal-year-variant">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="jan_dec">Jan-Dec</SelectItem>
                        <SelectItem value="apr_mar">Apr-Mar</SelectItem>
                        <SelectItem value="jul_jun">Jul-Jun</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base">Fiscal Period Manager</CardTitle>
                      <CardDescription className="text-xs mt-0.5">
                        Define open/closed periods for posting control. Generate periods based on fiscal year variant.
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Select value={selectedYear} onValueChange={setSelectedYear}>
                        <SelectTrigger className="w-[100px]" data-testid="select-fiscal-period-year">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[2024, 2025, 2026, 2027, 2028].map(y => (
                            <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button size="sm" variant="outline" onClick={generateFiscalPeriods} data-testid="button-generate-periods">
                        <Plus className="h-3.5 w-3.5 mr-1" />
                        Generate Periods
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {fiscalPeriods.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <p className="text-sm">No fiscal periods defined.</p>
                      <p className="text-xs mt-1">Select a year and click "Generate Periods" to create 12 periods based on the fiscal year variant.</p>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[60px]">Period</TableHead>
                          <TableHead className="w-[100px]">Name</TableHead>
                          <TableHead>Start Date</TableHead>
                          <TableHead>End Date</TableHead>
                          <TableHead className="w-[100px] text-right">Pending Invoices</TableHead>
                          <TableHead className="w-[120px] text-right">Total Posted ($)</TableHead>
                          <TableHead className="w-[100px]">Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {fiscalPeriods.map((period, idx) => {
                          const isPastOrCurrent = new Date(period.endDate) <= new Date();
                          const hasPendingWarning = period.pendingInvoices > 0 && isPastOrCurrent;
                          const hasZeroPostedWarning = period.totalPosted === 0 && isPastOrCurrent;
                          
                          return (
                            <TableRow key={period.id} data-testid={`row-period-${period.periodNumber}`}>
                              <TableCell className="font-mono">{period.periodNumber}</TableCell>
                              <TableCell className="font-medium">{period.name}</TableCell>
                              <TableCell>
                                <Input
                                  type="date"
                                  value={period.startDate}
                                  onChange={(e) => updateFiscalPeriod(period.id, { startDate: e.target.value })}
                                  className="w-[140px] h-8"
                                  data-testid={`input-start-date-${idx}`}
                                />
                              </TableCell>
                              <TableCell>
                                <Input
                                  type="date"
                                  value={period.endDate}
                                  onChange={(e) => updateFiscalPeriod(period.id, { endDate: e.target.value })}
                                  className="w-[140px] h-8"
                                  data-testid={`input-end-date-${idx}`}
                                />
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  {hasPendingWarning && (
                                    <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                                  )}
                                  <span className={hasPendingWarning ? "text-amber-600 font-medium" : ""}>
                                    {period.pendingInvoices}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  {hasZeroPostedWarning && (
                                    <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                                  )}
                                  <span className={hasZeroPostedWarning ? "text-amber-600 font-medium" : ""}>
                                    ${period.totalPosted.toLocaleString()}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Button
                                  variant={period.status === "open" ? "default" : "secondary"}
                                  size="sm"
                                  onClick={() => togglePeriodStatus(period.id)}
                                  className="w-[80px]"
                                  data-testid={`button-toggle-status-${idx}`}
                                >
                                  {period.status === "open" ? "Open" : "Closed"}
                                </Button>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  )}
                  {fiscalPeriods.length > 0 && (
                    <div className="mt-4 p-3 bg-muted/50 rounded-md">
                      <p className="text-xs text-muted-foreground">
                        <strong>Tip:</strong> Close periods monthly as part of your month-end process. 
                        {closedPeriodAction === "auto_move" 
                          ? " With Auto-Move enabled, invoices for closed periods will automatically post to the next open period."
                          : " Users will receive an error when attempting to post to closed periods."}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <CardTitle className="text-base">Jurisdiction Tax Mappings</CardTitle>
                      <CardDescription className="text-xs mt-0.5">
                        Define default tax codes based on Ship-To location. These mappings are used only if no Invoice, PO, or specific Allocation Rule applies.
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="h-7 text-xs"
                        onClick={() => toast({ title: "Export Started", description: "Tax mappings exported to CSV file." })}
                        data-testid="button-export-tax-mappings"
                      >
                        <Download className="h-3.5 w-3.5 mr-1.5" />
                        Export
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="h-7 text-xs"
                        onClick={() => toast({ title: "Import", description: "Select a CSV file to import tax mappings." })}
                        data-testid="button-import-tax-mappings"
                      >
                        <Upload className="h-3.5 w-3.5 mr-1.5" />
                        Import
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="border rounded-md overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/30 hover:bg-muted/30">
                          <TableHead className="h-8 text-xs font-medium py-1.5 px-2">Supplier Country</TableHead>
                          <TableHead className="h-8 text-xs font-medium py-1.5 px-2">Ship-To Country</TableHead>
                          <TableHead className="h-8 text-xs font-medium py-1.5 px-2">Province / State</TableHead>
                          <TableHead className="h-8 text-xs font-medium py-1.5 px-2">Default Tax Code</TableHead>
                          <TableHead className="h-8 text-xs font-medium py-1.5 px-2 w-[80px] text-right">Rate (%)</TableHead>
                          <TableHead className="h-8 text-xs font-medium py-1.5 px-2 w-[60px]"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {taxCodeDefaults.map((mapping, idx) => (
                          <TableRow key={mapping.id} className="hover:bg-muted/20" data-testid={`row-tax-mapping-${mapping.id}`}>
                            <TableCell className="py-1 px-2">
                              <Select
                                value={mapping.vendorCountry}
                                onValueChange={(val) => updateTaxCodeDefault(mapping.id, { vendorCountry: val })}
                              >
                                <SelectTrigger className="h-7 text-xs border-0 bg-transparent shadow-none hover:bg-muted/50 focus:bg-muted/50 px-1.5" data-testid={`select-vendor-country-${idx}`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {countryOptions.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell className="py-1 px-2">
                              <Select
                                value={mapping.shipToCountry}
                                onValueChange={(val) => updateTaxCodeDefault(mapping.id, { shipToCountry: val })}
                              >
                                <SelectTrigger className="h-7 text-xs border-0 bg-transparent shadow-none hover:bg-muted/50 focus:bg-muted/50 px-1.5" data-testid={`select-ship-to-country-${idx}`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {countryOptions.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell className="py-1 px-2">
                              <Select
                                value={mapping.cityProvince || "__any__"}
                                onValueChange={(val) => updateTaxCodeDefault(mapping.id, { cityProvince: val === "__any__" ? "" : val })}
                              >
                                <SelectTrigger className="h-7 text-xs border-0 bg-transparent shadow-none hover:bg-muted/50 focus:bg-muted/50 px-1.5" data-testid={`select-province-${idx}`}>
                                  <SelectValue placeholder="Any" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="__any__">Any</SelectItem>
                                  {(cityProvinces[mapping.shipToCountry] || []).map(p => (
                                    <SelectItem key={p} value={p}>{p}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell className="py-1 px-2">
                              <Select
                                value={mapping.taxCode || "__none__"}
                                onValueChange={(val) => {
                                  if (val === "__none__") {
                                    updateTaxCodeDefault(mapping.id, { taxCode: "", taxRate: "" });
                                  } else {
                                    const taxInfo = (taxCodesByCountry[mapping.shipToCountry] || []).find(t => t.code === val);
                                    updateTaxCodeDefault(mapping.id, { 
                                      taxCode: val, 
                                      taxRate: taxInfo ? `${taxInfo.rate}%` : "" 
                                    });
                                  }
                                }}
                              >
                                <SelectTrigger className="h-7 text-xs border-0 bg-transparent shadow-none hover:bg-muted/50 focus:bg-muted/50 px-1.5 font-mono" data-testid={`select-tax-code-${idx}`}>
                                  <SelectValue placeholder="Select tax code" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="__none__">-- Select --</SelectItem>
                                  {(taxCodesByCountry[mapping.shipToCountry] || []).map(tax => (
                                    <SelectItem key={tax.code} value={tax.code}>
                                      {tax.code} - {tax.description} ({tax.rate}%)
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell className="py-1 px-2 text-right">
                              <Input
                                value={mapping.taxRate.replace('%', '')}
                                onChange={(e) => updateTaxCodeDefault(mapping.id, { taxRate: e.target.value + '%' })}
                                className="h-7 text-xs border-0 bg-transparent shadow-none hover:bg-muted/50 focus:bg-muted/50 px-1.5 w-16 text-right font-mono"
                                placeholder="0"
                                data-testid={`input-tax-rate-${idx}`}
                              />
                            </TableCell>
                            <TableCell className="py-1 px-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 text-muted-foreground hover:text-destructive"
                                onClick={() => removeTaxCodeDefault(mapping.id)}
                                data-testid={`button-delete-mapping-${idx}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={addTaxCodeDefault}
                    className="mt-2 h-7 text-xs text-muted-foreground"
                    data-testid="button-add-tax-mapping"
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    Add Mapping
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}

          {activeSection === "governance" && (
            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base">Financial Authority Limits</CardTitle>
                      <CardDescription className="text-xs mt-0.5">Define sequential approval thresholds based on invoice amounts</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Select value={doaCurrency} onValueChange={setDoaCurrency}>
                        <SelectTrigger className="w-[100px] h-8" data-testid="select-doa-currency">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {currencies.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <Button size="sm" variant="outline" onClick={addDoaTier} data-testid="button-add-tier">
                        <Plus className="h-3.5 w-3.5 mr-1" />
                        Add Tier
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-2 p-3 rounded-md bg-muted/50 border border-dashed">
                    <Info className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                    <p className="text-xs text-muted-foreground">
                      These limits apply to all invoices unless a specific Routing Rule overrides them.
                    </p>
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[140px]">Min ({doaCurrencySymbol})</TableHead>
                        <TableHead className="w-[140px]">Max ({doaCurrencySymbol})</TableHead>
                        <TableHead>Approval Chain</TableHead>
                        <TableHead className="w-[100px] text-center">
                          <div className="flex items-center justify-center gap-1">
                            Require All
                            <InfoTooltip content="If checked, all approvers in the chain must approve. If unchecked, only the final approver is required." />
                          </div>
                        </TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {doaTiers.map((tier, idx) => (
                        <TableRow key={tier.id}>
                          <TableCell>
                            {idx === 0 ? (
                              <Input
                                type="text"
                                value={tier.minAmount.toLocaleString()}
                                onChange={(e) => {
                                  const numValue = parseFloat(e.target.value.replace(/,/g, '')) || 0;
                                  updateDoaTier(tier.id, { minAmount: numValue });
                                }}
                                className="w-28 h-8 font-mono"
                                data-testid={`input-tier-min-${idx}`}
                              />
                            ) : (
                              <span className="text-sm text-muted-foreground font-mono px-3 py-1.5 bg-muted/50 rounded inline-block w-28 text-center" data-testid={`text-tier-min-${idx}`}>
                                {tier.minAmount.toLocaleString()}
                              </span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Input
                              type="text"
                              value={(tier.maxAmount ?? 0).toLocaleString()}
                              onChange={(e) => {
                                const numValue = parseFloat(e.target.value.replace(/,/g, '')) || 0;
                                updateDoaTier(tier.id, { maxAmount: numValue });
                              }}
                              className="w-28 h-8 font-mono"
                              data-testid={`input-tier-max-${idx}`}
                            />
                          </TableCell>
                          <TableCell className="py-3">
                            <div className="flex items-center gap-2">
                              {/* Selected approvers shown as chain with arrows */}
                              {tier.requiredRoles.length > 0 && (
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  {tier.requiredRoles.map((role, roleIdx) => (
                                    <div key={role} className="flex items-center gap-1.5">
                                      <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md bg-muted text-foreground">
                                        {role}
                                        <button
                                          onClick={() => removeApproverFromTier(tier.id, role)}
                                          className="ml-0.5 hover:bg-foreground/10 rounded-full p-0.5"
                                          data-testid={`button-remove-approver-${idx}-${roleIdx}`}
                                        >
                                          <X className="h-3 w-3" />
                                        </button>
                                      </span>
                                      {roleIdx < tier.requiredRoles.length - 1 && (
                                        <span className="text-xs text-muted-foreground/60">›</span>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                              {/* Multi-select dropdown to add approvers (User Groups) */}
                              <Popover>
                                <PopoverTrigger asChild>
                                  {tier.requiredRoles.length === 0 ? (
                                    <Button variant="outline" size="sm" className="text-xs" data-testid={`button-add-approver-${idx}`}>
                                      <Plus className="h-3 w-3 mr-1" />
                                      Select Group...
                                    </Button>
                                  ) : (
                                    <button
                                      className="text-xs text-primary hover:text-primary/80 flex items-center gap-0.5"
                                      data-testid={`button-add-approver-${idx}`}
                                    >
                                      <Plus className="h-3 w-3" />
                                      Add
                                    </button>
                                  )}
                                </PopoverTrigger>
                                <PopoverContent className="w-56 p-0" align="start">
                                  <Command>
                                    <CommandInput placeholder="Search user groups..." data-testid={`input-search-groups-${idx}`} />
                                    <CommandList>
                                      <CommandEmpty>No groups found.</CommandEmpty>
                                      <CommandGroup heading="User Groups">
                                        {availableUserGroups
                                          .filter(group => !tier.requiredRoles.includes(group))
                                          .map((group, groupOptionIdx) => (
                                            <CommandItem
                                              key={group}
                                              value={group}
                                              onSelect={() => addApproverToTier(tier.id, group)}
                                              className="text-xs cursor-pointer"
                                              data-testid={`option-group-${idx}-${groupOptionIdx}`}
                                            >
                                              <Users className="h-3 w-3 mr-2 text-muted-foreground" />
                                              {group}
                                            </CommandItem>
                                          ))}
                                      </CommandGroup>
                                      <CommandGroup heading="Roles">
                                        {availableRoles
                                          .filter(role => !tier.requiredRoles.includes(role))
                                          .map((role, roleOptionIdx) => (
                                            <CommandItem
                                              key={role}
                                              value={role}
                                              onSelect={() => addApproverToTier(tier.id, role)}
                                              className="text-xs cursor-pointer"
                                              data-testid={`option-role-${idx}-${roleOptionIdx}`}
                                            >
                                              {role}
                                            </CommandItem>
                                          ))}
                                      </CommandGroup>
                                    </CommandList>
                                  </Command>
                                </PopoverContent>
                              </Popover>
                            </div>
                          </TableCell>
                          <TableCell className="text-center py-3">
                            <div className="flex items-center justify-center">
                              <Checkbox
                                checked={tier.requireDualSignature}
                                onCheckedChange={(checked) => updateDoaTier(tier.id, { requireDualSignature: checked as boolean })}
                                data-testid={`checkbox-require-all-${idx}`}
                              />
                            </div>
                          </TableCell>
                          <TableCell>
                            <Button variant="ghost" size="icon" onClick={() => removeDoaTier(tier.id)} disabled={doaTiers.length === 1}>
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Shield className={`h-5 w-5 ${safetyNetsEnabled ? 'text-primary' : 'text-muted-foreground'}`} />
                      <div>
                        <CardTitle className="text-base">Auto-Approval Safety Nets</CardTitle>
                        <CardDescription className="text-xs mt-0.5">Define system-wide limits for autonomous AI approvals. These limits override all individual business rules.</CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Label htmlFor="safety-nets-toggle" className="text-xs text-muted-foreground">
                        {safetyNetsEnabled ? 'Enabled' : 'Disabled'}
                      </Label>
                      <Switch 
                        id="safety-nets-toggle"
                        checked={safetyNetsEnabled} 
                        onCheckedChange={(val) => {
                          if (!val) {
                            triggerCritical({
                              title: "Disable Auto-Approval Safety Nets?",
                              description: "Safety Nets act as a circuit breaker for autonomous AI approvals. Disabling them removes all daily caps on autonomous invoice processing.",
                              impact: "AI agents will be able to auto-approve an unlimited number and cumulative value of invoices with no circuit breaker. This significantly increases financial exposure.",
                              confirmLabel: "Yes, Disable Safety Nets",
                              isDestructive: true,
                              onConfirm: () => setSafetyNetsEnabled(false),
                            });
                          } else {
                            setSafetyNetsEnabled(true);
                          }
                        }}
                        data-testid="switch-safety-nets-enabled"
                      />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className={`space-y-6 ${!safetyNetsEnabled ? 'opacity-50' : ''}`}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Label className={`flex items-center ${!safetyNetsEnabled ? 'text-muted-foreground' : ''}`}>
                          Max Daily Auto-Approval Value
                          <InfoTooltip content="The system will stop auto-approving invoices once this cumulative daily total is reached." />
                        </Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">$</span>
                        <Input
                          type="text"
                          value={maxDailyApprovalValue}
                          onChange={(e) => setMaxDailyApprovalValue(e.target.value.replace(/[^0-9]/g, ''))}
                          className="w-32 h-8"
                          placeholder="25,000"
                          disabled={!safetyNetsEnabled}
                          data-testid="input-max-daily-value"
                        />
                        <span className="text-sm text-muted-foreground">{doaCurrency}</span>
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Today's Usage</span>
                          <span className={`font-medium ${!safetyNetsEnabled ? 'text-muted-foreground' : ''}`}>
                            {safetyNetsEnabled ? `$${todayUsedValue.toLocaleString()} / $${parseInt(maxDailyApprovalValue || "0").toLocaleString()}` : '—'}
                          </span>
                        </div>
                        <Progress 
                          value={safetyNetsEnabled ? (todayUsedValue / parseInt(maxDailyApprovalValue || "1")) * 100 : 0} 
                          className="h-2" 
                        />
                        <div className="text-xs text-muted-foreground text-right">
                          {safetyNetsEnabled ? `${Math.round((todayUsedValue / parseInt(maxDailyApprovalValue || "1")) * 100)}% used` : 'No limit'}
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Label className={`flex items-center ${!safetyNetsEnabled ? 'text-muted-foreground' : ''}`}>
                          Max Daily Transaction Count
                          <InfoTooltip content="Maximum number of invoices the system can auto-approve in 24 hours." />
                        </Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          min="1"
                          max="1000"
                          value={maxDailyTransactionCount}
                          onChange={(e) => setMaxDailyTransactionCount(e.target.value)}
                          className="w-24 h-8"
                          placeholder="50"
                          disabled={!safetyNetsEnabled}
                          data-testid="input-max-daily-count"
                        />
                        <span className="text-sm text-muted-foreground">invoices / day</span>
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Today's Usage</span>
                          <span className={`font-medium ${!safetyNetsEnabled ? 'text-muted-foreground' : ''}`}>
                            {safetyNetsEnabled ? `${todayUsedCount} / ${maxDailyTransactionCount}` : '—'}
                          </span>
                        </div>
                        <Progress 
                          value={safetyNetsEnabled ? (todayUsedCount / parseInt(maxDailyTransactionCount || "1")) * 100 : 0} 
                          className="h-2" 
                        />
                        <div className="text-xs text-muted-foreground text-right">
                          {safetyNetsEnabled ? `${Math.round((todayUsedCount / parseInt(maxDailyTransactionCount || "1")) * 100)}% used` : 'No limit'}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className={`flex items-center ${!safetyNetsEnabled ? 'text-muted-foreground' : ''}`}>
                        Fallback Assignee
                        <InfoTooltip content="If daily limits are reached, invoices will be routed to this user/group instead of being auto-approved." />
                      </Label>
                      <Select 
                        value={fallbackAssignee} 
                        onValueChange={setFallbackAssignee}
                        disabled={!safetyNetsEnabled}
                      >
                        <SelectTrigger className="w-48 h-8" data-testid="select-fallback-assignee">
                          <SelectValue placeholder="Select assignee" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ap_manager_group">AP Manager Group</SelectItem>
                          <SelectItem value="cfo">CFO</SelectItem>
                          <SelectItem value="controller">Controller</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <Switch 
                          id="email-alert-limit"
                          checked={emailAlertOnLimit} 
                          onCheckedChange={setEmailAlertOnLimit}
                          disabled={!safetyNetsEnabled}
                          data-testid="switch-email-alert-limit"
                        />
                        <Label 
                          htmlFor="email-alert-limit" 
                          className={`flex items-center cursor-pointer ${!safetyNetsEnabled ? 'text-muted-foreground' : ''}`}
                        >
                          Send Email Alert to Admins when limit is reached
                          <InfoTooltip content="Immediately notify AP Manager when the circuit breaker trips, allowing investigation of whether it's a busy day or a potential fraud attack." />
                        </Label>
                      </div>
                      <p className="text-xs text-muted-foreground ml-10">
                        Notify AP Managers immediately when limits are exceeded
                      </p>
                    </div>
                  </div>
                  
                  {safetyNetsEnabled ? (
                    <div className="flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-md border border-amber-200 dark:border-amber-800">
                      <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                      <div className="text-xs text-amber-700 dark:text-amber-300">
                        <span className="font-medium">Circuit Breaker Active:</span> If these limits are exceeded, Auto-Approval will be suspended until the next business day (00:00 server time). Excess invoices will be routed to <span className="font-semibold">{fallbackAssigneeLabel}</span>.
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2 p-3 bg-muted/50 rounded-md border border-dashed">
                      <Info className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                      <div className="text-xs text-muted-foreground">
                        <span className="font-medium">Safety Nets Disabled:</span> AI can auto-approve unlimited invoices. Enable this feature to set daily limits on autonomous approvals.
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">General Approval Policies</CardTitle>
                  <CardDescription className="text-xs mt-0.5">Configure approval behavior, timeouts, and escalation actions</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="flex items-center gap-3">
                      <Label className="flex items-center">
                        Block Self-Approval
                        <InfoTooltip content="Prevent users from approving invoices they created or submitted (SoD compliance)." />
                      </Label>
                      <Switch
                        checked={blockSelfApproval}
                        onCheckedChange={(val) => {
                          if (!val) {
                            triggerCritical({
                              title: "Disable Block Self-Approval?",
                              description: "Block Self-Approval is a key Segregation of Duties (SoD) control. Disabling it will allow users to approve invoices they personally created or submitted.",
                              impact: "Users will be able to self-approve their own invoices. This may violate SoD compliance requirements and internal audit policies.",
                              confirmLabel: "Yes, Disable Self-Approval Block",
                              isDestructive: true,
                              onConfirm: () => setBlockSelfApproval(false),
                            });
                          } else {
                            setBlockSelfApproval(true);
                          }
                        }}
                        data-testid="switch-self-approval"
                      />
                    </div>

                    <div className="flex items-center gap-3">
                      <Label className="flex items-center whitespace-nowrap">
                        Approval Timeout
                        <InfoTooltip content="Number of days an approver has to act before timeout action is triggered." />
                      </Label>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          min="1"
                          max="30"
                          value={approvalTimeout}
                          onChange={(e) => setApprovalTimeout(e.target.value)}
                          className="w-16 h-8"
                          data-testid="input-timeout"
                        />
                        <span className="text-sm text-muted-foreground">days</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Label className="flex items-center whitespace-nowrap">
                        Approval Reminder
                        <InfoTooltip content="Number of days before timeout to send reminder notifications. Reminders are sent at 50% and 75% of the timeout period." />
                      </Label>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          min="1"
                          max="30"
                          value={approvalReminder}
                          onChange={(e) => setApprovalReminder(e.target.value)}
                          className="w-16 h-8"
                          data-testid="input-approval-reminder"
                        />
                        <span className="text-sm text-muted-foreground">days</span>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex items-center gap-4 flex-wrap">
                    <Label className="flex items-center whitespace-nowrap">
                      Action on Timeout
                      <InfoTooltip content="Action to take when an approval request exceeds the timeout period." />
                    </Label>
                    <Select value={timeoutAction} onValueChange={(val) => {
                      setTimeoutAction(val);
                      if (val !== "notify_user") setTimeoutSpecificUser("");
                      if (val !== "notify_role") setTimeoutSpecificRole("");
                    }}>
                      <SelectTrigger className="w-[200px] h-8" data-testid="select-timeout-action">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="escalate_manager">Escalate to Manager</SelectItem>
                        <SelectItem value="notify_user">Notify Specific User</SelectItem>
                        <SelectItem value="notify_role">Notify Specific Role</SelectItem>
                        <SelectItem value="notify_admin">Notify Admin</SelectItem>
                      </SelectContent>
                    </Select>

                    {timeoutAction === "notify_user" && (
                      <Popover open={showUserSearch} onOpenChange={setShowUserSearch}>
                        <PopoverTrigger asChild>
                          <Button variant="outline" size="sm" className="h-8 min-w-[180px] justify-start" data-testid="button-select-timeout-user">
                            <User className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                            {timeoutSpecificUser ? mockUsers.find(u => u.id === timeoutSpecificUser)?.name : "Select user..."}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-64 p-0" align="start">
                          <Command>
                            <CommandInput placeholder="Search users..." data-testid="input-search-timeout-users" />
                            <CommandList>
                              <CommandEmpty>No users found.</CommandEmpty>
                              <CommandGroup>
                                {mockUsers.map((user) => (
                                  <CommandItem
                                    key={user.id}
                                    value={user.name}
                                    onSelect={() => {
                                      setTimeoutSpecificUser(user.id);
                                      setShowUserSearch(false);
                                    }}
                                    className="text-xs cursor-pointer"
                                    data-testid={`option-timeout-user-${user.id}`}
                                  >
                                    <div className="flex flex-col">
                                      <span>{user.name}</span>
                                      <span className="text-muted-foreground text-[10px]">{user.email}</span>
                                    </div>
                                    {timeoutSpecificUser === user.id && <Check className="h-3.5 w-3.5 ml-auto" />}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                    )}

                    {timeoutAction === "notify_role" && (
                      <Popover open={showRoleSearch} onOpenChange={setShowRoleSearch}>
                        <PopoverTrigger asChild>
                          <Button variant="outline" size="sm" className="h-8 min-w-[180px] justify-start" data-testid="button-select-timeout-role">
                            <Users className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                            {timeoutSpecificRole || "Select role..."}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-56 p-0" align="start">
                          <Command>
                            <CommandInput placeholder="Search roles..." data-testid="input-search-timeout-roles" />
                            <CommandList>
                              <CommandEmpty>No roles found.</CommandEmpty>
                              <CommandGroup heading="Roles">
                                {availableRoles.map((role) => (
                                  <CommandItem
                                    key={role}
                                    value={role}
                                    onSelect={() => {
                                      setTimeoutSpecificRole(role);
                                      setShowRoleSearch(false);
                                    }}
                                    className="text-xs cursor-pointer"
                                    data-testid={`option-timeout-role-${role}`}
                                  >
                                    {role}
                                    {timeoutSpecificRole === role && <Check className="h-3.5 w-3.5 ml-auto" />}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                              <CommandGroup heading="User Groups">
                                {availableUserGroups.map((group) => (
                                  <CommandItem
                                    key={group}
                                    value={group}
                                    onSelect={() => {
                                      setTimeoutSpecificRole(group);
                                      setShowRoleSearch(false);
                                    }}
                                    className="text-xs cursor-pointer"
                                    data-testid={`option-timeout-group-${group}`}
                                  >
                                    <Users className="h-3 w-3 mr-2 text-muted-foreground" />
                                    {group}
                                    {timeoutSpecificRole === group && <Check className="h-3.5 w-3.5 ml-auto" />}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Automatic full approval restart</CardTitle>
                  <CardDescription className="text-xs mt-0.5">
                    Define which document changes automatically restart the complete approval workflow from Level 1.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <p className="text-xs text-muted-foreground">
                    When a selected change is saved after approval has started, all active approval decisions are reset and the approval workflow starts again from Level 1. Previous decisions remain available in the audit history. Manually added approval Levels and approvers are retained.
                  </p>

                  {/* Main toggle */}
                  <div className="flex items-center justify-between py-2.5 px-3 rounded-md bg-muted/40 border">
                    <Label htmlFor="auto-restart-enabled" className="text-sm font-medium cursor-pointer">
                      Enable automatic full approval restart
                    </Label>
                    <Switch
                      id="auto-restart-enabled"
                      checked={autoRestartPolicy.enabled}
                      onCheckedChange={(checked) => setAutoRestartPolicy(p => ({ ...p, enabled: checked }))}
                      data-testid="switch-auto-restart-enabled"
                    />
                  </div>

                  {!autoRestartPolicy.enabled && (
                    <div className="flex items-start gap-2 p-3 bg-muted/50 rounded-md border border-dashed">
                      <Info className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                      <p className="text-xs text-muted-foreground">
                        Automatic full approval restart is disabled. Document changes will follow the standard selective reapproval behavior.
                      </p>
                    </div>
                  )}

                  {/* Document-level changes */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium">Document-level changes</h4>
                    <div className="space-y-2.5">
                      {([
                        { key: "supplierChanges", label: "Supplier changes" },
                        { key: "entityChanges", label: "Company or legal entity changes" },
                        { key: "currencyChanges", label: "Document currency changes" },
                        { key: "docTypeChanges", label: "Document type changes" },
                      ] as const).map(({ key, label }) => (
                        <div key={key} className="flex items-center gap-3">
                          <Checkbox
                            id={`restart-${key}`}
                            checked={autoRestartPolicy[key]}
                            onCheckedChange={(checked) => setAutoRestartPolicy(p => ({ ...p, [key]: !!checked }))}
                            disabled={!autoRestartPolicy.enabled}
                            data-testid={`checkbox-restart-${key}`}
                          />
                          <Label htmlFor={`restart-${key}`} className={cn("text-sm cursor-pointer", !autoRestartPolicy.enabled && "text-muted-foreground")}>
                            {label}
                          </Label>
                        </div>
                      ))}

                      <AmountConditionRow
                        id="totalAmount" label="Total amount"
                        enabled={autoRestartPolicy.totalAmount}
                        onEnabledChange={(v) => setAutoRestartPolicy(p => ({ ...p, totalAmount: v }))}
                        condition={autoRestartPolicy.totalAmountCondition}
                        onConditionChange={(v) => setAutoRestartPolicy(p => ({ ...p, totalAmountCondition: v }))}
                        threshold={autoRestartPolicy.totalAmountThreshold}
                        onThresholdChange={(v) => setAutoRestartPolicy(p => ({ ...p, totalAmountThreshold: v }))}
                        sectionDisabled={!autoRestartPolicy.enabled}
                      />

                      <AmountConditionRow
                        id="totalTaxAmount" label="Total tax amount"
                        enabled={autoRestartPolicy.totalTaxAmount}
                        onEnabledChange={(v) => setAutoRestartPolicy(p => ({ ...p, totalTaxAmount: v }))}
                        condition={autoRestartPolicy.totalTaxAmountCondition}
                        onConditionChange={(v) => setAutoRestartPolicy(p => ({ ...p, totalTaxAmountCondition: v }))}
                        threshold={autoRestartPolicy.totalTaxAmountThreshold}
                        onThresholdChange={(v) => setAutoRestartPolicy(p => ({ ...p, totalTaxAmountThreshold: v }))}
                        sectionDisabled={!autoRestartPolicy.enabled}
                      />

                      {/* Primary document — read-only */}
                      <div className="flex items-start gap-3">
                        <Checkbox id="restart-primaryDoc" checked disabled data-testid="checkbox-restart-primaryDoc" className="mt-0.5" />
                        <div className="space-y-0.5">
                          <Label htmlFor="restart-primaryDoc" className="text-sm text-muted-foreground cursor-default flex items-center gap-1.5">
                            Primary document is replaced
                            <Lock className="h-3 w-3" />
                          </Label>
                          <p className="text-xs text-muted-foreground">
                            Replacing the primary document always restarts approval because approvers reviewed a different source document.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Baseline helper */}
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span>Percentage changes are measured against the value when the current approval workflow started.</span>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-3.5 w-3.5 cursor-help shrink-0" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs text-xs space-y-1">
                          <p>Workflow started at USD 100,000.</p>
                          <p>The amount is first changed to USD 105,000, which is a 5% increase.</p>
                          <p>It is later changed to USD 111,000, which is an 11% increase from the workflow baseline and triggers a 10% restart condition.</p>
                          <p className="text-muted-foreground">The system compares against the baseline at workflow start, not the previous edit.</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </div>

                  <Separator />

                  {/* Line and allocation-level changes */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium">Line and allocation-level changes</h4>
                    <div className="space-y-2.5">
                      {([
                        { key: "lineAddedDeleted", label: "Document line is added or deleted" },
                        { key: "allocationChanged", label: "Allocation is added, deleted, split, or merged" },
                        { key: "glAccount", label: "GL Account changes" },
                        { key: "costCenter", label: "Cost Center changes" },
                        { key: "projectCodeWbs", label: "Project Code / WBS changes" },
                        { key: "profitCenter", label: "Profit Center changes" },
                        { key: "poReference", label: "PO or PO line reference changes" },
                      ] as const).map(({ key, label }) => (
                        <div key={key} className="flex items-center gap-3">
                          <Checkbox
                            id={`restart-${key}`}
                            checked={autoRestartPolicy[key]}
                            onCheckedChange={(checked) => setAutoRestartPolicy(p => ({ ...p, [key]: !!checked }))}
                            disabled={!autoRestartPolicy.enabled}
                            data-testid={`checkbox-restart-${key}`}
                          />
                          <Label htmlFor={`restart-${key}`} className={cn("text-sm cursor-pointer", !autoRestartPolicy.enabled && "text-muted-foreground")}>
                            {label}
                          </Label>
                        </div>
                      ))}

                      <AmountConditionRow
                        id="lineAmount" label="Line or allocation amount"
                        enabled={autoRestartPolicy.lineAmount}
                        onEnabledChange={(v) => setAutoRestartPolicy(p => ({ ...p, lineAmount: v }))}
                        condition={autoRestartPolicy.lineAmountCondition}
                        onConditionChange={(v) => setAutoRestartPolicy(p => ({ ...p, lineAmountCondition: v }))}
                        threshold={autoRestartPolicy.lineAmountThreshold}
                        onThresholdChange={(v) => setAutoRestartPolicy(p => ({ ...p, lineAmountThreshold: v }))}
                        sectionDisabled={!autoRestartPolicy.enabled}
                      />

                      <div className="flex items-center gap-3">
                        <Checkbox
                          id="restart-taxCode"
                          checked={autoRestartPolicy.taxCode}
                          onCheckedChange={(checked) => setAutoRestartPolicy(p => ({ ...p, taxCode: !!checked }))}
                          disabled={!autoRestartPolicy.enabled}
                          data-testid="checkbox-restart-taxCode"
                        />
                        <Label htmlFor="restart-taxCode" className={cn("text-sm cursor-pointer", !autoRestartPolicy.enabled && "text-muted-foreground")}>
                          Tax Code changes
                        </Label>
                      </div>

                      <AmountConditionRow
                        id="lineTaxAmount" label="Line or allocation tax amount"
                        enabled={autoRestartPolicy.lineTaxAmount}
                        onEnabledChange={(v) => setAutoRestartPolicy(p => ({ ...p, lineTaxAmount: v }))}
                        condition={autoRestartPolicy.lineTaxAmountCondition}
                        onConditionChange={(v) => setAutoRestartPolicy(p => ({ ...p, lineTaxAmountCondition: v }))}
                        threshold={autoRestartPolicy.lineTaxAmountThreshold}
                        onThresholdChange={(v) => setAutoRestartPolicy(p => ({ ...p, lineTaxAmountThreshold: v }))}
                        sectionDisabled={!autoRestartPolicy.enabled}
                      />
                    </div>
                  </div>

                  <Separator />

                  {/* Effect explanation */}
                  <div className="rounded-md border bg-muted/30 p-4 space-y-3">
                    <p className="text-xs font-medium">Automatic full restart takes priority over selective reapproval.</p>
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <p className="font-medium mb-1.5">When a selected condition is met:</p>
                        <ul className="space-y-1 text-muted-foreground">
                          <li className="flex items-start gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-green-600 shrink-0 mt-0.5" />The complete approval workflow restarts from Level 1.</li>
                          <li className="flex items-start gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-green-600 shrink-0 mt-0.5" />Existing active approval decisions no longer count toward the restarted workflow.</li>
                          <li className="flex items-start gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-green-600 shrink-0 mt-0.5" />Previous decisions remain available in the audit history.</li>
                          <li className="flex items-start gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-green-600 shrink-0 mt-0.5" />Manually added Levels and approvers are retained.</li>
                        </ul>
                      </div>
                      <div>
                        <p className="font-medium mb-1.5">When no selected condition is met:</p>
                        <ul className="space-y-1 text-muted-foreground">
                          <li className="flex items-start gap-1.5"><Info className="h-3.5 w-3.5 text-blue-500 shrink-0 mt-0.5" />AP Cloud applies the standard selective reapproval behavior.</li>
                          <li className="flex items-start gap-1.5"><Info className="h-3.5 w-3.5 text-blue-500 shrink-0 mt-0.5" />Only affected allocations or approval assignments are invalidated where applicable.</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* What happens after restart */}
                  <div className="rounded-md border p-4 space-y-3">
                    <p className="text-xs font-medium">What happens after an automatic restart?</p>
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <p className="font-medium mb-1.5 text-green-700 dark:text-green-400">Retained</p>
                        <ul className="space-y-1 text-muted-foreground">
                          <li>• Manually added approval Levels</li>
                          <li>• Manually added approvers</li>
                          <li>• Required settings for manually added approvers</li>
                          <li>• Minimum approval count adjustments</li>
                          <li>• Previous decisions in audit history</li>
                        </ul>
                      </div>
                      <div>
                        <p className="font-medium mb-1.5 text-amber-700 dark:text-amber-400">Reset for the new workflow</p>
                        <ul className="space-y-1 text-muted-foreground">
                          <li>• Approved decisions</li>
                          <li>• Rejected decisions</li>
                          <li>• Skipped assignments</li>
                          <li>• Delegations and reassignments</li>
                          <li>• Bypass actions</li>
                          <li>• Current pending and waiting assignments</li>
                        </ul>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground border-t pt-2">
                      Previous decisions no longer apply to the active workflow but remain available for audit.
                    </p>
                  </div>
                </CardContent>
              </Card>

            </div>
          )}

          {activeSection === "kpis" && (
            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Supplier Portal Goals</CardTitle>
                  <CardDescription className="text-xs mt-0.5">Configure targets for supplier portal adoption and onboarding performance</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1">
                        <Label className="flex items-center mb-2">
                          Portal Adoption Target
                          <InfoTooltip content="The target percentage of active suppliers registered on the portal. Used for dashboard KPI benchmarking and color-coded progress indicators." />
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          Current setting: {portalAdoptionTarget[0]}% of suppliers should be registered on portal
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={portalAdoptionTarget}
                          onValueChange={setPortalAdoptionTarget}
                          max={100}
                          min={0}
                          step={5}
                          className="w-[200px]"
                          data-testid="slider-portal-adoption-target"
                        />
                        <div className="w-16 text-right font-semibold text-lg">
                          {portalAdoptionTarget[0]}%
                        </div>
                      </div>
                    </div>
                    <div className="bg-muted/50 rounded-md p-3 text-xs text-muted-foreground">
                      <p className="font-medium text-foreground mb-1">KPI Color Thresholds</p>
                      <ul className="space-y-1">
                        <li className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-green-500" />
                          <span>Green (On Target): Adoption &ge; {portalAdoptionTarget[0]}%</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-amber-500" />
                          <span>Yellow (Warning): Adoption {Math.max(0, portalAdoptionTarget[0] - 20)}% - {portalAdoptionTarget[0] - 1}%</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-red-500" />
                          <span>Red (Critical): Adoption &lt; {Math.max(0, portalAdoptionTarget[0] - 20)}%</span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1">
                      <Label className="flex items-center mb-2">
                        Onboarding Critical Threshold
                        <InfoTooltip content="Suppliers pending portal registration for more than this number of days will be flagged as 'At Risk' or 'Stalled' in the Suppliers dashboard." />
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Flag suppliers as stalled after {onboardingCriticalThreshold} days of pending onboarding
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="1"
                        max="90"
                        value={onboardingCriticalThreshold}
                        onChange={(e) => setOnboardingCriticalThreshold(e.target.value)}
                        className="w-20 h-8"
                        data-testid="input-onboarding-threshold"
                      />
                      <span className="text-sm text-muted-foreground">days</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Invoice Processing Targets</CardTitle>
                  <CardDescription className="text-xs mt-0.5">Set benchmarks for invoice processing efficiency</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1">
                      <Label className="flex items-center mb-2">
                        Touchless Processing Rate
                        <InfoTooltip content="Target percentage of invoices processed without manual intervention (straight-through processing)." />
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Target: 75% of invoices processed without manual touch
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <Slider
                        defaultValue={[75]}
                        max={100}
                        min={0}
                        step={5}
                        className="w-[200px]"
                        data-testid="slider-touchless-target"
                      />
                      <div className="w-16 text-right font-semibold text-lg">75%</div>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1">
                      <Label className="flex items-center mb-2">
                        Average Processing Time
                        <InfoTooltip content="Target average time from invoice receipt to posting." />
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Target: Process invoices within {processingTimeValue} {processingTimeUnit}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="1"
                        max={processingTimeUnit === "hours" ? "168" : "30"}
                        value={processingTimeValue}
                        onChange={(e) => setProcessingTimeValue(e.target.value)}
                        className="w-20 h-8"
                        data-testid="input-processing-time-target"
                      />
                      <Select value={processingTimeUnit} onValueChange={(v: "hours" | "days") => setProcessingTimeUnit(v)}>
                        <SelectTrigger className="w-24 h-8" data-testid="select-processing-time-unit">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="hours">Hours</SelectItem>
                          <SelectItem value="days">Days</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1">
                      <Label className="flex items-center mb-2">
                        Target Resolution Time
                        <InfoTooltip content="Maximum time allowed to resolve an exception before it is flagged as an SLA breach." />
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Internal SLA: Resolve exceptions within {targetResolutionTime} {targetResolutionTimeUnit}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="1"
                        max={targetResolutionTimeUnit === "hours" ? "168" : "30"}
                        value={targetResolutionTime}
                        onChange={(e) => setTargetResolutionTime(e.target.value)}
                        className="w-20 h-8"
                        data-testid="input-target-resolution-time"
                      />
                      <Select value={targetResolutionTimeUnit} onValueChange={(v: "hours" | "days") => setTargetResolutionTimeUnit(v)}>
                        <SelectTrigger className="w-24 h-8" data-testid="select-target-resolution-time-unit">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="hours">Hours</SelectItem>
                          <SelectItem value="days">Days</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeSection === "audit" && (
            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base">Configuration Change History</CardTitle>
                      <CardDescription className="text-xs mt-0.5">Track all changes made to Global Settings configurations</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {auditTrailData.length} entries
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {auditTrailData.map((entry) => (
                      <div key={entry.id} className="flex items-start gap-3 p-3 rounded-md border bg-muted/30" data-testid={`audit-entry-${entry.id}`}>
                        <div className="flex-shrink-0 mt-0.5">
                          {entry.action === "created" && (
                            <div className="h-8 w-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                              <Plus className="h-4 w-4 text-green-600 dark:text-green-400" />
                            </div>
                          )}
                          {entry.action === "updated" && (
                            <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                              <Settings className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                            </div>
                          )}
                          {entry.action === "deleted" && (
                            <div className="h-8 w-8 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                              <Trash2 className="h-4 w-4 text-red-600 dark:text-red-400" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium text-sm">{entry.field}</span>
                            <Badge variant="outline" className="text-xs">{entry.section}</Badge>
                          </div>
                          <div className="text-sm text-muted-foreground mt-1">
                            {entry.action === "created" && (
                              <span>Set to <span className="font-medium text-foreground">{entry.newValue}</span></span>
                            )}
                            {entry.action === "updated" && (
                              <span>
                                Changed from <span className="font-medium text-foreground">{entry.oldValue}</span> to <span className="font-medium text-foreground">{entry.newValue}</span>
                              </span>
                            )}
                            {entry.action === "deleted" && (
                              <span>Removed <span className="font-medium text-foreground">{entry.oldValue}</span></span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              <span>{entry.user}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              <span>{entry.timestamp}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>

      {/* ─── Save Confirmation Modal ──────────────────────────────────────────── */}
      <Dialog open={showSaveConfirm} onOpenChange={setShowSaveConfirm}>
        <DialogContent className="max-w-lg" data-testid="dialog-save-confirm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Save className="h-5 w-5 text-primary" />
              Confirm Settings Changes
            </DialogTitle>
            <DialogDescription>
              Review the following {saveConfirmChanges.length} change{saveConfirmChanges.length !== 1 ? "s" : ""} before saving. These will take effect immediately across the platform.
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-72 overflow-y-auto space-y-1 my-2 pr-1">
            {/* Group by section */}
            {Array.from(new Set(saveConfirmChanges.map(c => c.section))).map(section => (
              <div key={section}>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide px-1 py-1.5">{section}</p>
                {saveConfirmChanges.filter(c => c.section === section).map((change, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-3 px-3 py-2 rounded-md mb-1 ${change.isCritical ? "bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800" : "bg-muted/40"}`}
                    data-testid={`change-row-${idx}`}
                  >
                    {change.isCritical && <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{change.label}</p>
                      <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        <span className="text-xs font-mono bg-background px-1.5 py-0.5 rounded border line-through text-muted-foreground">{change.from}</span>
                        <span className="text-xs text-muted-foreground">→</span>
                        <span className="text-xs font-mono bg-background px-1.5 py-0.5 rounded border text-foreground font-medium">{change.to}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>

          {saveConfirmChanges.some(c => c.isCritical) && (
            <div className="flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-md border border-amber-200 dark:border-amber-800">
              <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-700 dark:text-amber-300">
                <span className="font-semibold">High-impact changes detected.</span> One or more of the changes above will immediately affect approval workflows, financial controls, or compliance posture.
              </p>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowSaveConfirm(false)} data-testid="button-cancel-save">
              Cancel
            </Button>
            <Button onClick={handleConfirmSave} data-testid="button-confirm-save">
              <Save className="h-4 w-4 mr-2" />
              Save {saveConfirmChanges.length} Change{saveConfirmChanges.length !== 1 ? "s" : ""}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ─── Unsaved Changes on Section Switch ───────────────────────────────── */}
      <Dialog open={showUnsavedDialog} onOpenChange={setShowUnsavedDialog}>
        <DialogContent className="max-w-sm" data-testid="dialog-unsaved-changes">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Unsaved Changes
            </DialogTitle>
            <DialogDescription>
              You have unsaved changes in the current section. What would you like to do?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setShowUnsavedDialog(false);
                setPendingSectionId(null);
              }}
              data-testid="button-unsaved-cancel"
            >
              Keep Editing
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                resetToSaved();
                if (pendingSectionId) setActiveSection(pendingSectionId);
                setShowUnsavedDialog(false);
                setPendingSectionId(null);
              }}
              data-testid="button-unsaved-discard"
            >
              Discard Changes
            </Button>
            <Button
              onClick={() => {
                handleConfirmSave();
                if (pendingSectionId) setActiveSection(pendingSectionId);
                setShowUnsavedDialog(false);
                setPendingSectionId(null);
              }}
              data-testid="button-unsaved-save"
            >
              Save &amp; Switch
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ─── Critical Field Warning Dialog ───────────────────────────────────── */}
      <Dialog open={showCriticalDialog} onOpenChange={(open) => { if (!open) setShowCriticalDialog(false); }}>
        <DialogContent className="max-w-md" data-testid="dialog-critical-field">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              {criticalPending?.title}
            </DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-3 pt-1">
                <p className="text-sm text-muted-foreground">{criticalPending?.description}</p>
                {criticalPending?.impact && (
                  <div className="flex items-start gap-2 p-3 rounded-md bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                    <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-700 dark:text-amber-300">
                      <span className="font-semibold">Impact: </span>{criticalPending.impact}
                    </p>
                  </div>
                )}
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setShowCriticalDialog(false)}
              data-testid="button-critical-cancel"
            >
              Cancel
            </Button>
            <Button
              variant={criticalPending?.isDestructive ? "destructive" : "default"}
              onClick={() => {
                criticalPending?.onConfirm();
                setShowCriticalDialog(false);
                setCriticalPending(null);
              }}
              data-testid="button-critical-confirm"
            >
              {criticalPending?.confirmLabel}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
