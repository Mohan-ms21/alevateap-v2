import { useState } from "react";
import { 
  Bot, Plus, Settings, Play, Pause, Edit, Trash2,
  CheckCircle, AlertTriangle, Brain, Zap, MessageSquare, 
  FileCheck, Link2, Shield, Sparkles, ChevronRight, ChevronLeft, Save, X, 
  Cpu, Clock, Target, TrendingUp, Eye, Users, Database, 
  BookOpen, RefreshCw, Activity, Gauge, UserCheck, ArrowRight, Star,
  FileText, FlaskConical, Download, Ban, XCircle, HandMetal, Lightbulb,
  GraduationCap, History, CalendarDays, Building2, RotateCcw, CircleCheck,
  Lock, BadgeCheck, ExternalLink, Globe, Eraser
} from "lucide-react";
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

const mockSimulationInvoices = [
  { id: "INV-2024-001", vendor: "Acme Corp", amount: 12500, date: "2024-01-15", poNumber: "PO-45678" },
  { id: "INV-2024-002", vendor: "Tech Solutions", amount: 45.00, date: "2024-01-14", poNumber: "PO-45679" },
  { id: "INV-2024-003", vendor: "New Vendor LLC", amount: 8900, date: "2024-01-13", poNumber: "PO-45680" },
  { id: "INV-2024-004", vendor: "Office Supplies Inc", amount: 156.78, date: "2024-01-12", poNumber: "PO-45681" },
  { id: "INV-2024-005", vendor: "Global Services", amount: 67500, date: "2024-01-11", poNumber: "PO-45682" },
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

function PipelineAgentRow({ agent, onViewLogs }: { agent: AgentConfig; onViewLogs: (agent: AgentConfig) => void }) {
  return (
    <div
      className="flex items-center gap-4 px-4 py-3 rounded-lg border bg-card hover:bg-muted/20 transition-colors group"
      data-testid={`pipeline-row-${agent.id}`}
    >
      <div className="flex items-center gap-2.5 w-[180px] flex-shrink-0">
        <div className="relative flex-shrink-0">
          <div className="w-2 h-2 rounded-full bg-green-500" />
          <div className="absolute inset-0 w-2 h-2 rounded-full bg-green-500 animate-ping opacity-40" />
        </div>
        <span className="text-sm font-medium truncate">{agent.name}</span>
      </div>
      <p className="text-xs text-muted-foreground flex-1 line-clamp-1 hidden sm:block">
        {agent.description}
      </p>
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
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block flex-shrink-0" />
            {agent.lastHeartbeat ?? "Active"}
          </p>
        </div>
        <Badge variant="secondary" className="text-[10px] bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 font-mono">
          {agent.version}
        </Badge>
        <Button
          variant="ghost"
          size="sm"
          className="text-xs text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
          data-testid={`button-view-logs-${agent.id}`}
          onClick={() => onViewLogs(agent)}
        >
          View Logs
        </Button>
      </div>
    </div>
  );
}

export default function Agents() {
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
          <div className="overflow-x-auto">
            <div className="flex flex-row items-start gap-0">
              {[
                { num: 1, label: "Capture", agent: "Alevate Capture", bg: "bg-slate-400", tip: "Invoices are received and extracted by Alevate Capture (OCR, PDF, XML, EDI). This step happens outside Alevate AP." },
                { num: 2, label: "Cleanse & Validate", agent: "Ingestion Quality", bg: "bg-blue-500", tip: "Ingestion Quality Agent validates completeness, normalizes dates, amounts, and PO formats, and scores overall data quality before processing begins." },
                { num: 3, label: "Enrich", agent: "Master Data", bg: "bg-indigo-500", tip: "Master Data Enrichment Agent resolves vendor identity, validates PO references, and enriches the record with payment terms, GL accounts, and tax codes from your ERP master data." },
                { num: 4, label: "Screen", agent: "Fraud Detector", bg: "bg-red-500", tip: "Duplicate & Fraud Detection Agent cross-checks every invoice for duplicates across all entities and flags behavioral fraud patterns in real time." },
                { num: 5, label: "Tax Check", agent: "Tax Intelligence", bg: "bg-amber-500", tip: "Tax Intelligence Agent validates VAT, WHT, and cross-border tax obligations using your ERP tax codes and supplier country rules." },
                { num: 6, label: "Match", agent: "Matching Specialist", bg: "bg-violet-500", tip: "Matching Specialist performs 2-way, 3-way, or 4-way matching against PO, Goods Receipt, and contract within your configured tolerance limits." },
                { num: 7, label: "Code", agent: "GL Auto-Coder", bg: "bg-purple-500", tip: "Auto Coder assigns GL accounts, Cost Centers, Profit Centers, WBS elements, RE-FX codes, and Project codes based on historical patterns and invoice content." },
                { num: 8, label: "Validate", agent: "Compliance", bg: "bg-pink-500", tip: "Compliance Validator checks regulatory requirements, VAT numbers, bank details, and mandatory fields across 50+ countries." },
                { num: 9, label: "Resolve", agent: "Exception Resolver", bg: "bg-orange-500", tip: "Exception Resolver identifies root causes, auto-resolves common exceptions, and routes complex cases to the right human with AI-generated recommendations." },
                { num: 10, label: "Approve", agent: "Approval", bg: "bg-emerald-500", tip: "Approval Orchestrator auto-approves invoices matching trusted historical patterns, or routes to the right approver based on amount thresholds, cost center ownership, and delegation rules." },
                { num: 11, label: "Post to ERP", agent: "ERP Posting", bg: "bg-slate-500", tip: "ERP Posting Agent assembles the final payload and posts to your ERP via the pre-built SAP S/4HANA or Microsoft Dynamics 365 Business Central connector. Handles retries on failure." },
              ].map((stage, idx) => (
                <div key={stage.num} className="flex items-center flex-shrink-0">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="flex flex-col items-center gap-1.5 px-3 min-w-[88px] text-center cursor-help">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-[11px] font-bold ${stage.bg}`}>
                          {stage.num}
                        </div>
                        <span className="text-[10px] font-semibold text-foreground leading-tight">{stage.label}</span>
                        <span className="text-[9px] text-muted-foreground leading-tight">{stage.agent}</span>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-[240px] text-xs">{stage.tip}</TooltipContent>
                  </Tooltip>
                  {idx < 10 && <div className="h-px w-5 bg-border flex-shrink-0 mt-[-18px]" />}
                </div>
              ))}
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-3 flex items-center gap-2 flex-wrap">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse inline-block" />
              {pipelineAgents.length} pipeline agents · always on
            </span>
            <span className="text-muted-foreground/40">·</span>
            <span>{agents.filter(a => a.isPreTrained).length} specialist agents configured</span>
            <span className="text-muted-foreground/40">·</span>
            <span>{agents.filter(a => !a.isPreTrained).length} custom agents</span>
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

  const getSimulationResult = (invoiceId: string) => {
    const invoice = mockSimulationInvoices.find(i => i.id === invoiceId);
    if (!invoice) return null;
    
    if (invoice.amount > 50000) {
      return { action: "ESCALATED TO CFO", reason: "Invoice exceeds $50,000 threshold", confidence: 95 };
    } else if (invoice.amount < 100) {
      return { action: "AUTO-APPROVED", reason: "Low-value invoice with verified vendor", confidence: 98 };
    } else if (invoice.vendor === "New Vendor LLC") {
      return { action: "FLAGGED FOR REVIEW", reason: "New vendor requires manual verification", confidence: 72 };
    }
    return { action: "AUTO-APPROVED", reason: "All criteria met, no exceptions found", confidence: 94 };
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

            {config.type === "matching" && <MatchingAgentConfig />}
            {config.type === "validation" && <ValidationAgentConfig />}
            {config.type === "exception" && <ExceptionAgentConfig />}
            {config.type === "coding" && <CodingAgentConfig />}
            {config.type === "vendor_communications" && <VendorAgentConfig />}
            {config.type === "approval" && <ApprovalAgentConfig />}
          </TabsContent>

          <TabsContent value="guardrails" className="space-y-4 mt-0">
            <Card className="border-primary/30 bg-gradient-to-r from-primary/5 to-transparent">
              <CardContent className="p-4">
                <div className="flex items-center gap-4 justify-center">
                  <div className="flex items-center gap-2 px-3 py-2 bg-red-100 dark:bg-red-900/30 rounded-md border border-red-200 dark:border-red-800">
                    <Shield className="h-4 w-4 text-red-600" />
                    <span className="text-sm font-medium text-red-700 dark:text-red-400">Guardrails</span>
                    <span className="text-xs text-red-600">(Checked First)</span>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground" />
                  <div className="flex items-center gap-2 px-3 py-2 bg-blue-100 dark:bg-blue-900/30 rounded-md border border-blue-200 dark:border-blue-800">
                    <Brain className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-medium text-blue-700 dark:text-blue-400">AI Inference</span>
                    <span className="text-xs text-blue-600">(Checked Second)</span>
                  </div>
                </div>
                <p className="text-xs text-center text-muted-foreground mt-3">
                  Guardrails act as a safety net that overrides AI decisions. They are evaluated before the AI makes any inference.
                </p>
              </CardContent>
            </Card>

            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="font-medium">Policy Overrides</p>
                <p className="text-xs text-muted-foreground">{config.rules.length} guardrails configured</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setShowTemplates(true)} data-testid="button-load-template">
                  <Download className="h-4 w-4 mr-2" />
                  Load Template
                </Button>
                {!isAddingRule && (
                  <Button size="sm" onClick={openAddRule} data-testid="button-add-guardrail">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Guardrail
                  </Button>
                )}
              </div>
            </div>

            {isAddingRule && (
              <Card className="border-primary/50" data-testid="card-rule-form">
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-sm flex items-center gap-2">
                      <Shield className="h-4 w-4 text-primary" />
                      {editingRuleId ? "Edit Guardrail" : "New Guardrail"}
                    </p>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={resetRuleForm} data-testid="button-cancel-rule">
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <Label>Guardrail Name</Label>
                    <Input
                      placeholder="e.g., Block Sanctioned Vendors"
                      value={ruleName}
                      onChange={(e) => setRuleName(e.target.value)}
                      data-testid="input-rule-name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Guardrail Type</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        type="button"
                        variant={ruleCategory === "hard_stop" ? "default" : "outline"}
                        className={ruleCategory === "hard_stop" ? "bg-red-600 hover:bg-red-700" : ""}
                        onClick={() => { setRuleCategory("hard_stop"); setActionType(""); }}
                        data-testid="button-category-hard-stop"
                      >
                        <Ban className="h-4 w-4 mr-2" />
                        Hard Stop
                      </Button>
                      <Button
                        type="button"
                        variant={ruleCategory === "ai_guidance" ? "default" : "outline"}
                        className={ruleCategory === "ai_guidance" ? "bg-blue-600 hover:bg-blue-700" : ""}
                        onClick={() => { setRuleCategory("ai_guidance"); setActionType(""); }}
                        data-testid="button-category-ai-guidance"
                      >
                        <Lightbulb className="h-4 w-4 mr-2" />
                        AI Guidance
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {ruleCategory === "hard_stop" 
                        ? "Hard stops are deterministic blocks that prevent processing completely."
                        : "AI guidance influences the AI's confidence and decision-making."}
                    </p>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <Label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">IF (Condition)</Label>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Select value={conditionField} onValueChange={setConditionField}>
                        <SelectTrigger className="w-[140px]" data-testid="select-condition-field">
                          <SelectValue placeholder="Field" />
                        </SelectTrigger>
                        <SelectContent>
                          {agentFieldOptions[config.type].map(opt => (
                            <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Select value={conditionOperator} onValueChange={setConditionOperator}>
                        <SelectTrigger className="w-[150px]" data-testid="select-condition-operator">
                          <SelectValue placeholder="Operator" />
                        </SelectTrigger>
                        <SelectContent>
                          {operatorOptions.map(opt => (
                            <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {!["exists", "not_exists"].includes(conditionOperator) && (
                        <Input
                          placeholder="Value"
                          className="flex-1 min-w-[100px]"
                          value={conditionValue}
                          onChange={(e) => setConditionValue(e.target.value)}
                          data-testid="input-condition-value"
                        />
                      )}
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <Label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">THEN (Action)</Label>
                    <Select value={actionType} onValueChange={setActionType}>
                      <SelectTrigger data-testid="select-action-type">
                        <SelectValue placeholder="Select action" />
                      </SelectTrigger>
                      <SelectContent>
                        {ruleCategory === "hard_stop" ? (
                          <>
                            <div className="px-2 py-1.5 text-xs text-muted-foreground font-medium">Hard Stops (Deterministic)</div>
                            {hardStopActions.map(opt => (
                              <SelectItem key={opt.value} value={opt.value}>
                                <div className="flex items-center gap-2">
                                  <opt.icon className="h-3 w-3 text-red-600" />
                                  {opt.label}
                                </div>
                              </SelectItem>
                            ))}
                          </>
                        ) : (
                          <>
                            <div className="px-2 py-1.5 text-xs text-muted-foreground font-medium">AI Guidance (Influencing)</div>
                            {aiGuidanceActions.map(opt => (
                              <SelectItem key={opt.value} value={opt.value}>
                                <div className="flex items-center gap-2">
                                  <opt.icon className="h-3 w-3 text-blue-600" />
                                  {opt.label}
                                </div>
                              </SelectItem>
                            ))}
                            <Separator className="my-1" />
                            <div className="px-2 py-1.5 text-xs text-muted-foreground font-medium">Standard Actions</div>
                            {standardActions[config.type].map(opt => (
                              <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                            ))}
                          </>
                        )}
                      </SelectContent>
                    </Select>
                    {actionType === "require_approval" && (
                      <Input
                        placeholder="Approver role (e.g., CFO, Finance Director)"
                        value={actionValue}
                        onChange={(e) => setActionValue(e.target.value)}
                        data-testid="input-action-value"
                      />
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label>Description (optional)</Label>
                    <Textarea
                      placeholder="Describe what this guardrail does..."
                      value={ruleDescription}
                      onChange={(e) => setRuleDescription(e.target.value)}
                      rows={2}
                      className="resize-none"
                      data-testid="input-rule-description"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <Button variant="outline" size="sm" onClick={resetRuleForm} data-testid="button-cancel-save">
                      Cancel
                    </Button>
                    <Button size="sm" onClick={saveRule} disabled={!canSaveRule} data-testid="button-save-rule">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      {editingRuleId ? "Update Guardrail" : "Save Guardrail"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {hardStopRules.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <Ban className="h-4 w-4 text-red-600" />
                  <span className="text-sm font-medium">Hard Stops</span>
                  <Badge variant="destructive" className="text-xs">{hardStopRules.length}</Badge>
                </div>
                {hardStopRules.map((rule) => (
                  <GuardrailItem 
                    key={rule.id} 
                    rule={rule} 
                    agentType={config.type}
                    onEdit={() => openEditRule(rule)}
                    onDelete={() => deleteRule(rule.id)}
                    onToggle={() => toggleRuleActive(rule.id)}
                  />
                ))}
              </div>
            )}

            {aiGuidanceRules.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <Lightbulb className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium">AI Guidance</span>
                  <Badge variant="secondary" className="text-xs">{aiGuidanceRules.length}</Badge>
                </div>
                {aiGuidanceRules.map((rule) => (
                  <GuardrailItem 
                    key={rule.id} 
                    rule={rule} 
                    agentType={config.type}
                    onEdit={() => openEditRule(rule)}
                    onDelete={() => deleteRule(rule.id)}
                    onToggle={() => toggleRuleActive(rule.id)}
                  />
                ))}
              </div>
            )}

            {config.rules.length === 0 && !isAddingRule && (
              <div className="text-center py-8 text-muted-foreground border rounded-md">
                <Shield className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No guardrails configured yet</p>
                <p className="text-xs mt-1">Add guardrails to create safety nets for your AI agent</p>
                <div className="flex justify-center gap-2 mt-4">
                  <Button variant="outline" size="sm" onClick={() => setShowTemplates(true)} data-testid="button-load-template-empty">
                    <Download className="h-4 w-4 mr-2" />
                    Load Template
                  </Button>
                  <Button size="sm" onClick={openAddRule} data-testid="button-add-first-guardrail">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Guardrail
                  </Button>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="knowledge" className="space-y-4 mt-0">
            {config.isPreTrained && (
              <Card className="border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/30">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900/50">
                        <Globe className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-blue-700 dark:text-blue-400">Global Alevate Intelligence</span>
                          <Lock className="h-3 w-3 text-blue-500" />
                        </div>
                        <p className="text-xs text-blue-600/80 dark:text-blue-400/80 mt-0.5">
                          Pre-trained on 500,000+ enterprise invoices across industries
                        </p>
                      </div>
                    </div>
                    <Badge variant="secondary" className="bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-400">
                      Read-Only
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card className={config.isPreTrained ? "border-primary/30" : ""}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Database className="h-4 w-4 text-purple-600" />
                  {config.isPreTrained ? "Fine-tune on YOUR Data" : "Training Data Source"}
                </CardTitle>
                <CardDescription>
                  {config.isPreTrained 
                    ? "Customize this agent with your organization's historical patterns"
                    : "Control what historical data this agent learns from"
                  }
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Checkbox 
                      checked={config.knowledge?.learnFromHistory ?? true}
                      onCheckedChange={(checked) => updateKnowledge("learnFromHistory", !!checked)}
                      data-testid="checkbox-learn-history"
                    />
                    <div>
                      <Label className="text-sm">Learn from Historical Invoices</Label>
                      <p className="text-xs text-muted-foreground">Use past invoice patterns to improve decisions</p>
                    </div>
                  </div>
                </div>

                {config.knowledge?.learnFromHistory && (
                  <div className="ml-7 space-y-3">
                    <div className="flex items-center gap-4">
                      <Label className="text-sm min-w-[120px]">Time Period:</Label>
                      <Select 
                        value={String(config.knowledge?.historyMonths || 12)} 
                        onValueChange={(v) => updateKnowledge("historyMonths", parseInt(v))}
                      >
                        <SelectTrigger className="w-[180px]" data-testid="select-history-months">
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

                <div className="flex items-center justify-between">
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
                </div>

                <Separator />

                <div className="space-y-3">
                  <Label className="text-sm flex items-center gap-2">
                    <Building2 className="h-4 w-4" />
                    Excluded Vendors
                  </Label>
                  <p className="text-xs text-muted-foreground">Don't learn patterns from these vendors (e.g., one-time vendors with unusual patterns)</p>
                  <div className="flex gap-2">
                    <Input 
                      placeholder="Add vendor name to exclude..."
                      id="exclude-vendor-input"
                      data-testid="input-exclude-vendor"
                    />
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        const input = document.getElementById("exclude-vendor-input") as HTMLInputElement;
                        if (input.value.trim()) {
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
                        <Badge key={idx} variant="secondary" className="gap-1">
                          {vendor}
                          <button 
                            onClick={() => updateKnowledge("excludedVendors", config.knowledge!.excludedVendors.filter((_, i) => i !== idx))}
                            className="ml-1 hover:text-destructive"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <RotateCcw className="h-4 w-4 text-green-600" />
                  Feedback Loop
                </CardTitle>
                <CardDescription>Configure how the agent learns from corrections</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm">Auto-learn from Human Corrections</Label>
                    <p className="text-xs text-muted-foreground">Automatically incorporate user corrections into training</p>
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
                    <p className="text-xs text-muted-foreground">Agent updates its model daily based on new patterns</p>
                  </div>
                  <Switch 
                    checked={config.knowledge?.feedbackLoopEnabled ?? true}
                    onCheckedChange={(checked) => updateKnowledge("feedbackLoopEnabled", checked)}
                    data-testid="switch-feedback-loop"
                  />
                </div>

                <div className="bg-muted/50 rounded-md p-3">
                  <div className="flex items-center gap-2 text-sm">
                    <CalendarDays className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Last training update:</span>
                    <span className="font-medium">2 hours ago</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm mt-1">
                    <CircleCheck className="h-4 w-4 text-green-600" />
                    <span className="text-muted-foreground">Corrections incorporated:</span>
                    <span className="font-medium text-green-600">47 this week</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {config.isPreTrained && (
              <Card className="border-amber-200 dark:border-amber-800">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-amber-100 dark:bg-amber-900/50">
                        <Eraser className="h-4 w-4 text-amber-600" />
                      </div>
                      <div>
                        <p className="font-medium text-sm text-amber-700 dark:text-amber-400">Clear Local Learning History</p>
                        <p className="text-xs text-amber-600/80 dark:text-amber-400/80">
                          Reset local fine-tuning if the agent learned undesired patterns. Global intelligence remains intact.
                        </p>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/50"
                      onClick={() => {
                        updateKnowledge("excludedVendors", []);
                      }}
                      data-testid="button-clear-learning"
                    >
                      <Eraser className="h-3 w-3 mr-1" />
                      Forget
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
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
        <SheetContent className="sm:max-w-xl">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <FlaskConical className="h-5 w-5 text-primary" />
              Test Agent Behavior
            </SheetTitle>
            <SheetDescription>See how this agent would handle past invoices with your current settings</SheetDescription>
          </SheetHeader>
          <div className="mt-6 space-y-4">
            <div>
              <Label className="text-sm font-medium mb-2 block">Select an invoice to simulate:</Label>
              <div className="space-y-2">
                {mockSimulationInvoices.map((invoice) => (
                  <div 
                    key={invoice.id}
                    className={`p-3 border rounded-md cursor-pointer hover-elevate ${selectedSimInvoice === invoice.id ? 'ring-2 ring-primary' : ''}`}
                    onClick={() => setSelectedSimInvoice(invoice.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm">{invoice.id}</p>
                        <p className="text-xs text-muted-foreground">{invoice.vendor}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-sm">${invoice.amount.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">{invoice.date}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {selectedSimInvoice && (
              <Card className="border-primary/30">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    Simulation Result
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {(() => {
                    const result = getSimulationResult(selectedSimInvoice);
                    if (!result) return null;
                    return (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Badge 
                            variant={result.action.includes("APPROVED") ? "default" : result.action.includes("ESCALATED") ? "secondary" : "outline"}
                            className={result.action.includes("APPROVED") ? "bg-green-600" : ""}
                          >
                            {result.action}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            Confidence: <span className="font-medium">{result.confidence}%</span>
                          </span>
                        </div>
                        <p className="text-sm">{result.reason}</p>
                        <Separator />
                        <p className="text-xs text-muted-foreground">
                          Based on your current agent settings and guardrails, this is how the agent would have processed this invoice.
                        </p>
                      </div>
                    );
                  })()}
                </CardContent>
              </Card>
            )}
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
  return (
    <div className="space-y-4">
      <p className="text-sm font-medium">Matching Settings</p>
      <div className="space-y-2">
        <Label>Match Type</Label>
        <Select defaultValue="3-way">
          <SelectTrigger data-testid="select-match-type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="2-way">2-Way (Invoice to PO)</SelectItem>
            <SelectItem value="3-way">3-Way (Invoice to PO to GR)</SelectItem>
            <SelectItem value="4-way">4-Way (Include Contract)</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-3">
        <Label>Price Tolerance (%)</Label>
        <Slider defaultValue={[2]} min={0} max={10} step={0.5} data-testid="slider-price-tolerance" />
      </div>
      <div className="space-y-3">
        <Label>Quantity Tolerance (%)</Label>
        <Slider defaultValue={[5]} min={0} max={15} step={1} data-testid="slider-qty-tolerance" />
      </div>
    </div>
  );
}

function ValidationAgentConfig() {
  return (
    <div className="space-y-4">
      <p className="text-sm font-medium">Validation Settings</p>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Validate VAT Numbers</Label>
          <Switch defaultChecked data-testid="switch-validate-vat" />
        </div>
        <div className="flex items-center justify-between">
          <Label>Check Duplicate Invoices</Label>
          <Switch defaultChecked data-testid="switch-check-duplicates" />
        </div>
        <div className="flex items-center justify-between">
          <Label>Validate Dates</Label>
          <Switch defaultChecked data-testid="switch-validate-dates" />
        </div>
        <div className="flex items-center justify-between">
          <Label>Verify Bank Details</Label>
          <Switch data-testid="switch-verify-bank" />
        </div>
      </div>
    </div>
  );
}

function ExceptionAgentConfig() {
  return (
    <div className="space-y-4">
      <p className="text-sm font-medium">Exception Handling Settings</p>
      <div className="space-y-2">
        <Label>Default Escalation</Label>
        <Select defaultValue="manager">
          <SelectTrigger data-testid="select-escalation">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="manager">Department Manager</SelectItem>
            <SelectItem value="ap-lead">AP Team Lead</SelectItem>
            <SelectItem value="finance">Finance Director</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-3">
        <Label>Auto-resolve Threshold (hours)</Label>
        <Slider defaultValue={[24]} min={1} max={72} step={1} data-testid="slider-auto-resolve" />
      </div>
      <div className="flex items-center justify-between">
        <Label>AI Auto-Resolution</Label>
        <Switch data-testid="switch-ai-resolve" />
      </div>
    </div>
  );
}

function CodingAgentConfig() {
  return (
    <div className="space-y-4">
      <p className="text-sm font-medium">Coding Settings</p>
      <div className="flex items-center justify-between">
        <Label>Use Historical Patterns</Label>
        <Switch defaultChecked data-testid="switch-historical" />
      </div>
      <div className="flex items-center justify-between">
        <Label>Suggest Multiple Options</Label>
        <Switch data-testid="switch-multiple-options" />
      </div>
      <div className="space-y-2">
        <Label>Fallback GL Code</Label>
        <Input defaultValue="GL-9999" data-testid="input-fallback-gl" />
      </div>
      <div className="space-y-2">
        <Label>Default Cost Center</Label>
        <Input defaultValue="CC-0000" data-testid="input-default-cc" />
      </div>
    </div>
  );
}

function VendorAgentConfig() {
  return (
    <div className="space-y-4">
      <p className="text-sm font-medium">Communication Settings</p>
      <div className="space-y-2">
        <Label>Communication Channel</Label>
        <Select defaultValue="email">
          <SelectTrigger data-testid="select-channel">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="email">Email</SelectItem>
            <SelectItem value="portal">Vendor Portal</SelectItem>
            <SelectItem value="both">Both</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-3">
        <Label>Reminder Interval (days)</Label>
        <Slider defaultValue={[3]} min={1} max={14} step={1} data-testid="slider-reminder" />
      </div>
      <div className="space-y-3">
        <Label>Max Reminders</Label>
        <Slider defaultValue={[3]} min={1} max={5} step={1} data-testid="slider-max-reminders" />
      </div>
    </div>
  );
}

function ApprovalAgentConfig() {
  return (
    <div className="space-y-4">
      <p className="text-sm font-medium">Approval Settings</p>
      <div className="space-y-2">
        <Label>Approval Routing</Label>
        <Select defaultValue="hierarchical">
          <SelectTrigger data-testid="select-routing">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="hierarchical">Hierarchical</SelectItem>
            <SelectItem value="parallel">Parallel</SelectItem>
            <SelectItem value="sequential">Sequential</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center justify-between">
        <Label>Allow Delegation</Label>
        <Switch defaultChecked data-testid="switch-delegation" />
      </div>
      <div className="flex items-center justify-between">
        <Label>Auto-Escalate on Timeout</Label>
        <Switch defaultChecked data-testid="switch-auto-escalate" />
      </div>
      <div className="space-y-3">
        <Label>Escalation Timeout (hours)</Label>
        <Slider defaultValue={[48]} min={4} max={168} step={4} data-testid="slider-timeout" />
      </div>
    </div>
  );
}
