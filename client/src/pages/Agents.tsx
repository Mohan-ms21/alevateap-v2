import { useState } from "react";
import { 
  Bot, Plus, Settings, Play, Pause, Edit, Trash2,
  CheckCircle, AlertTriangle, Brain, Zap, MessageSquare, 
  FileCheck, Link2, Shield, Sparkles, ChevronRight, ChevronLeft, Save, X, 
  Cpu, Clock, Target, TrendingUp, Eye, Users, Database, 
  BookOpen, RefreshCw, Activity, Gauge, UserCheck, ArrowRight
} from "lucide-react";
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
}

type AgentType = "matching" | "validation" | "exception" | "coding" | "vendor_communications" | "approval";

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
    color: "text-green-600 bg-green-100 dark:bg-green-900/30",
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

const mockAgents: AgentConfig[] = [
  {
    id: "agent-1",
    name: "Automated Invoice Processing",
    type: "matching",
    description: "OCR extraction, data validation, and field mapping with 98% accuracy",
    status: "active",
    confidenceThreshold: 85,
    autoExecute: true,
    createdAt: "2024-01-10",
    lastModified: "2024-01-15",
    rulesCount: 2,
    rules: [
      { id: "r1", name: "Match PO amounts", description: "Match invoices where PO amount matches within 2% tolerance", conditionField: "invoice_amount", conditionOperator: "within_tolerance", conditionValue: "2%", actionType: "auto_match", actionValue: "", isActive: true },
      { id: "r2", name: "Verify vendor", description: "Only process invoices from verified vendors", conditionField: "vendor_status", conditionOperator: "equals", conditionValue: "verified", actionType: "proceed", actionValue: "", isActive: true }
    ],
    executionsToday: 124,
    successRate: 98.0,
    todayMetric: 124,
    todayMetricLabel: "invoices",
  },
  {
    id: "agent-2",
    name: "3-Way Matching Intelligence",
    type: "matching",
    description: "Automatically match invoices with POs and goods receipts using fuzzy matching",
    status: "active",
    confidenceThreshold: 90,
    autoExecute: true,
    createdAt: "2024-01-08",
    lastModified: "2024-01-14",
    rulesCount: 1,
    rules: [
      { id: "r1", name: "GR validation", description: "Require goods receipt for matching", conditionField: "goods_receipt", conditionOperator: "exists", conditionValue: "", actionType: "require_match", actionValue: "", isActive: true }
    ],
    executionsToday: 98,
    successRate: 97.8,
    todayMetric: 98,
    todayMetricLabel: "matches",
  },
  {
    id: "agent-3",
    name: "Smart GL Code Assignment",
    type: "coding",
    description: "AI suggests account codes based on invoice content and historical patterns",
    status: "active",
    confidenceThreshold: 92,
    autoExecute: true,
    createdAt: "2024-01-02",
    lastModified: "2024-01-10",
    rulesCount: 1,
    rules: [
      { id: "r1", name: "IT Equipment coding", description: "Assign GL-5100 for IT equipment purchases", conditionField: "category", conditionOperator: "equals", conditionValue: "IT Equipment", actionType: "assign_gl", actionValue: "5100", isActive: true }
    ],
    executionsToday: 112,
    successRate: 96.5,
    todayMetric: 112,
    todayMetricLabel: "codes",
  },
  {
    id: "agent-4",
    name: "Exception Auto-Resolution",
    type: "exception",
    description: "Automatically resolve variances within defined tolerance levels",
    status: "active",
    confidenceThreshold: 80,
    autoExecute: true,
    createdAt: "2024-01-05",
    lastModified: "2024-01-12",
    rulesCount: 0,
    rules: [],
    executionsToday: 34,
    successRate: 88.5,
    todayMetric: 34,
    todayMetricLabel: "exceptions",
  },
  {
    id: "agent-5",
    name: "Compliance Validator",
    type: "validation",
    description: "Validates invoices against regulatory and internal compliance rules",
    status: "active",
    confidenceThreshold: 90,
    autoExecute: true,
    createdAt: "2024-01-08",
    lastModified: "2024-01-14",
    rulesCount: 1,
    rules: [
      { id: "r1", name: "VAT validation", description: "Validate supplier VAT ID format for EU transactions", conditionField: "region", conditionOperator: "equals", conditionValue: "EU", actionType: "validate_vat", actionValue: "", isActive: true }
    ],
    executionsToday: 156,
    successRate: 99.2,
    todayMetric: 156,
    todayMetricLabel: "validations",
  },
  {
    id: "agent-6",
    name: "Vendor Communication Hub",
    type: "vendor_communications",
    description: "Automated vendor outreach for missing information and disputes",
    status: "paused",
    confidenceThreshold: 75,
    autoExecute: true,
    createdAt: "2024-01-01",
    lastModified: "2024-01-11",
    rulesCount: 1,
    rules: [
      { id: "r1", name: "Reminder timing", description: "Send reminder after 3 days of pending clarification", conditionField: "days_pending", conditionOperator: "greater_than", conditionValue: "3", actionType: "send_reminder", actionValue: "", isActive: true }
    ],
    executionsToday: 0,
    successRate: 82.4,
    todayMetric: 0,
    todayMetricLabel: "messages",
  },
  {
    id: "agent-7",
    name: "Approval Orchestrator",
    type: "approval",
    description: "Multi-level approval routing with delegation and escalation",
    status: "draft",
    confidenceThreshold: 95,
    autoExecute: false,
    createdAt: "2024-01-14",
    lastModified: "2024-01-15",
    rulesCount: 1,
    rules: [
      { id: "r1", name: "CFO approval", description: "Require CFO approval for amounts > $50,000", conditionField: "invoice_amount", conditionOperator: "greater_than", conditionValue: "50000", actionType: "require_approval", actionValue: "CFO", isActive: true }
    ],
    executionsToday: 0,
    successRate: 0,
    todayMetric: 0,
    todayMetricLabel: "approvals",
  },
];

export default function Agents() {
  const [agents, setAgents] = useState<AgentConfig[]>(mockAgents);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogStep, setDialogStep] = useState<"select" | "configure">("select");
  const [editingAgent, setEditingAgent] = useState<AgentConfig | null>(null);
  const [selectedType, setSelectedType] = useState<AgentType | null>(null);
  const [activeTab, setActiveTab] = useState("all");

  const filteredAgents = activeTab === "all" 
    ? agents 
    : agents.filter(a => a.type === activeTab);

  const agentCounts = {
    all: agents.length,
    active: agents.filter(a => a.status === "active").length,
    paused: agents.filter(a => a.status === "paused").length,
    draft: agents.filter(a => a.status === "draft").length,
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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2" data-testid="text-page-title">
            <Cpu className="h-6 w-6" />
            AI Agents Studio
          </h1>
          <p className="text-muted-foreground mt-1">Build and configure intelligent automation agents for your AP workflow</p>
        </div>
        <Button onClick={openCreateDialog} data-testid="button-create-agent">
          <Plus className="h-4 w-4 mr-2" />
          Create Agent
        </Button>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={handleCloseDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
          {dialogStep === "select" ? (
            <>
              <DialogHeader>
                <DialogTitle>Create New Agent</DialogTitle>
                <DialogDescription>Select an agent type to configure for your business process</DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-4 py-4">
                {(Object.entries(agentTypeConfig) as [AgentType, typeof agentTypeConfig[AgentType]][]).map(([type, config]) => (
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
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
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

      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2 px-3 py-2 bg-muted/50 rounded-lg" data-testid="stat-total">
          <Bot className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Agents:</span>
          <span className="font-semibold" data-testid="text-total-agents">{agentCounts.all}</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 bg-green-50 dark:bg-green-900/20 rounded-lg" data-testid="stat-active">
          <Play className="h-4 w-4 text-green-600" />
          <span className="text-sm text-muted-foreground">Active:</span>
          <span className="font-semibold text-green-600" data-testid="text-active-agents">{agentCounts.active}</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 dark:bg-amber-900/20 rounded-lg" data-testid="stat-paused">
          <Pause className="h-4 w-4 text-amber-600" />
          <span className="text-sm text-muted-foreground">Paused:</span>
          <span className="font-semibold text-amber-600" data-testid="text-paused-agents">{agentCounts.paused}</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 bg-muted/50 rounded-lg" data-testid="stat-draft">
          <Edit className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Draft:</span>
          <span className="font-semibold text-muted-foreground" data-testid="text-draft-agents">{agentCounts.draft}</span>
        </div>
        <div className="ml-auto flex items-center gap-2 px-3 py-2 bg-primary/10 rounded-lg" data-testid="stat-accuracy">
          <Target className="h-4 w-4 text-primary" />
          <span className="text-sm text-muted-foreground">Accuracy:</span>
          <span className="font-semibold text-primary">98.5%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card data-testid="card-autonomy-control">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Cpu className="h-4 w-4 text-primary" />
              Autonomy Control
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-green-600" />
                <span className="text-sm">Fully Autonomous</span>
              </div>
              <Badge variant="default" className="bg-green-600">5 agents</Badge>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-blue-600" />
                <span className="text-sm">Human-in-Loop</span>
              </div>
              <Badge variant="secondary">2 agents</Badge>
            </div>
            <Separator className="my-2" />
            <div className="text-xs text-muted-foreground">
              Agents auto-learn from historical patterns and feedback
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-human-oversight">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Eye className="h-4 w-4 text-amber-600" />
              Human Review Queue
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Pending Review</span>
              <Badge variant="secondary" className="bg-amber-100 text-amber-700 dark:bg-amber-900/30">8 items</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Low Confidence</span>
              <span className="text-sm font-medium">5</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Exception Escalation</span>
              <span className="text-sm font-medium">3</span>
            </div>
            <Button variant="outline" size="sm" className="w-full mt-2" data-testid="button-view-queue">
              <Users className="h-3 w-3 mr-2" />
              View Queue
            </Button>
          </CardContent>
        </Card>

        <Card data-testid="card-ai-performance">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              AI Performance Today
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
            <span className="text-muted-foreground">Processed</span>
            <span className="font-medium text-right" data-testid="metric-invoices-processed">124</span>
            <span className="text-muted-foreground">Auto-Approved</span>
            <span className="font-medium text-green-600 text-right" data-testid="metric-auto-approved">76</span>
            <span className="text-muted-foreground">Exceptions Fixed</span>
            <span className="font-medium text-green-600 text-right" data-testid="metric-exceptions-resolved">34</span>
            <span className="text-muted-foreground">Time Saved</span>
            <span className="font-medium text-green-600 text-right" data-testid="metric-time-saved">18.5h</span>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-knowledge-base">
        <CardContent className="py-3 px-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-purple-600" />
                <span className="text-sm font-medium">Knowledge Sources</span>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <span className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  Historical Invoices (12.4K)
                </span>
                <span className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  Vendor Data (845)
                </span>
                <span className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  Approval Patterns (2.1K)
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <RefreshCw className="h-3 w-3" />
              Last trained: 2 hours ago
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="all" data-testid="tab-all">All Agents</TabsTrigger>
          <TabsTrigger value="matching" data-testid="tab-matching">Matching</TabsTrigger>
          <TabsTrigger value="validation" data-testid="tab-validation">Validation</TabsTrigger>
          <TabsTrigger value="exception" data-testid="tab-exception">Exception</TabsTrigger>
          <TabsTrigger value="coding" data-testid="tab-coding">Coding</TabsTrigger>
          <TabsTrigger value="vendor_communications" data-testid="tab-vendor">Vendor</TabsTrigger>
          <TabsTrigger value="approval" data-testid="tab-approval">Approval</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {filteredAgents.map((agent) => {
              const typeConfig = agentTypeConfig[agent.type];
              const isAutonomous = agent.autoExecute && agent.confidenceThreshold <= 85;
              return (
                <Card 
                  key={agent.id} 
                  className="hover-elevate cursor-pointer transition-all"
                  onClick={() => openEditDialog(agent)}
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
                          <Badge 
                            variant={agent.status === "active" ? "default" : agent.status === "paused" ? "secondary" : "outline"}
                            className="text-xs"
                            data-testid={`badge-status-${agent.id}`}
                          >
                            {agent.status}
                          </Badge>
                          {isAutonomous ? (
                            <Badge variant="outline" className="text-xs text-green-600 border-green-200 dark:border-green-800">
                              <Activity className="h-3 w-3 mr-1" />
                              Autonomous
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs text-blue-600 border-blue-200 dark:border-blue-800">
                              <UserCheck className="h-3 w-3 mr-1" />
                              Human-in-Loop
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{agent.description}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs">
                          <span className="text-muted-foreground">
                            Today: <span className="font-medium text-foreground">{agent.todayMetric} {agent.todayMetricLabel}</span>
                          </span>
                          <span className="text-muted-foreground">
                            Confidence: <span className="font-medium text-foreground">{agent.confidenceThreshold}%</span>
                          </span>
                          <span className={agent.successRate >= 90 ? "text-green-600" : "text-amber-600"}>
                            {agent.successRate}% accuracy
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          className="h-8 w-8"
                          onClick={(e) => { e.stopPropagation(); toggleAgentStatus(agent.id); }}
                          data-testid={`button-toggle-${agent.id}`}
                        >
                          {agent.status === "active" ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          className="h-8 w-8"
                          onClick={(e) => { e.stopPropagation(); openEditDialog(agent); }}
                          data-testid={`button-configure-${agent.id}`}
                        >
                          <Settings className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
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
  ],
  validation: [
    { value: "vat_number", label: "VAT Number" },
    { value: "bank_details", label: "Bank Details" },
    { value: "invoice_date", label: "Invoice Date" },
    { value: "due_date", label: "Due Date" },
    { value: "region", label: "Region" },
    { value: "duplicate_check", label: "Duplicate Check" },
  ],
  exception: [
    { value: "exception_type", label: "Exception Type" },
    { value: "days_pending", label: "Days Pending" },
    { value: "variance_amount", label: "Variance Amount" },
    { value: "priority", label: "Priority" },
  ],
  coding: [
    { value: "category", label: "Category" },
    { value: "vendor_type", label: "Vendor Type" },
    { value: "department", label: "Department" },
    { value: "cost_center", label: "Cost Center" },
  ],
  vendor_communications: [
    { value: "days_pending", label: "Days Pending" },
    { value: "communication_type", label: "Communication Type" },
    { value: "vendor_response", label: "Vendor Response" },
  ],
  approval: [
    { value: "invoice_amount", label: "Invoice Amount" },
    { value: "department", label: "Department" },
    { value: "approval_level", label: "Approval Level" },
    { value: "requester", label: "Requester" },
  ],
};

const agentActionOptions: Record<AgentType, { value: string; label: string }[]> = {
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

  const updateConfig = <K extends keyof AgentConfig>(key: K, value: AgentConfig[K]) => {
    setConfig(prev => ({ ...prev, [key]: value, lastModified: new Date().toISOString().split('T')[0] }));
  };

  const resetRuleForm = () => {
    setRuleName("");
    setRuleDescription("");
    setConditionField("");
    setConditionOperator("");
    setConditionValue("");
    setActionType("");
    setActionValue("");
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

  const canSaveRule = ruleName && conditionField && conditionOperator && actionType;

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
          <div>
            <DialogTitle>{isNew ? "Create New Agent" : "Configure Agent"}</DialogTitle>
            <DialogDescription>{typeConfig.label}</DialogDescription>
          </div>
        </div>
      </DialogHeader>
      
      <Tabs value={activeSection} onValueChange={setActiveSection} className="flex-1 flex flex-col min-h-0">
        <TabsList className="grid w-full grid-cols-3 mb-4 flex-shrink-0">
          <TabsTrigger value="general" data-testid="config-tab-general">General</TabsTrigger>
          <TabsTrigger value="behavior" data-testid="config-tab-behavior">Behavior</TabsTrigger>
          <TabsTrigger value="rules" data-testid="config-tab-rules">Rules</TabsTrigger>
        </TabsList>
        
        <div className="flex-1 min-h-0 overflow-y-auto pr-2" style={{ maxHeight: 'calc(70vh - 180px)' }}>

          <TabsContent value="general" className="space-y-4 mt-0">
            <div className="space-y-2">
              <Label htmlFor="agent-name">Agent Name</Label>
              <Input 
                id="agent-name"
                value={config.name}
                onChange={(e) => updateConfig("name", e.target.value)}
                placeholder="Enter agent name"
                data-testid="input-agent-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="agent-description">Description</Label>
              <Textarea 
                id="agent-description"
                value={config.description}
                onChange={(e) => updateConfig("description", e.target.value)}
                placeholder="Describe what this agent does"
                rows={3}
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
          </TabsContent>

          <TabsContent value="behavior" className="space-y-4 mt-0">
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

          <TabsContent value="rules" className="space-y-4 mt-0">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="font-medium">Agent Rules</p>
                <p className="text-xs text-muted-foreground">{config.rules.length} rules configured</p>
              </div>
              {!isAddingRule && (
                <Button size="sm" variant="outline" onClick={openAddRule} data-testid="button-add-rule">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Rule
                </Button>
              )}
            </div>

            {isAddingRule && (
              <Card className="border-primary/50" data-testid="card-rule-form">
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-sm flex items-center gap-2">
                      <Zap className="h-4 w-4 text-primary" />
                      {editingRuleId ? "Edit Rule" : "New Rule"}
                    </p>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={resetRuleForm} data-testid="button-cancel-rule">
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <Label>Rule Name</Label>
                    <Input
                      placeholder="e.g., Auto-approve verified vendors"
                      value={ruleName}
                      onChange={(e) => setRuleName(e.target.value)}
                      data-testid="input-rule-name"
                    />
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
                    <div className="flex items-center gap-2 flex-wrap">
                      <Select value={actionType} onValueChange={setActionType}>
                        <SelectTrigger className="w-[180px]" data-testid="select-action-type">
                          <SelectValue placeholder="Select action" />
                        </SelectTrigger>
                        <SelectContent>
                          {agentActionOptions[config.type].map(opt => (
                            <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Input
                        placeholder="Value (optional)"
                        className="flex-1 min-w-[100px]"
                        value={actionValue}
                        onChange={(e) => setActionValue(e.target.value)}
                        data-testid="input-action-value"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Description (optional)</Label>
                    <Textarea
                      placeholder="Describe what this rule does..."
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
                      {editingRuleId ? "Update Rule" : "Save Rule"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="space-y-2">
              {config.rules.length > 0 ? (
                config.rules.map((rule) => (
                  <div 
                    key={rule.id} 
                    className={`p-3 border rounded-md hover-elevate ${!rule.isActive ? 'opacity-60' : ''}`} 
                    data-testid={`rule-item-${rule.id}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Zap className={`h-4 w-4 ${rule.isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                        <span className="text-sm font-medium">{rule.name}</span>
                        {!rule.isActive && <Badge variant="secondary" className="text-xs">Disabled</Badge>}
                      </div>
                      <div className="flex gap-1 items-center">
                        <Switch
                          checked={rule.isActive}
                          onCheckedChange={() => toggleRuleActive(rule.id)}
                          className="scale-75"
                          data-testid={`switch-rule-${rule.id}`}
                        />
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-6 w-6" 
                          onClick={() => openEditRule(rule)}
                          data-testid={`button-edit-rule-${rule.id}`}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-6 w-6" 
                          onClick={() => deleteRule(rule.id)}
                          data-testid={`button-delete-rule-${rule.id}`}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{rule.description}</p>
                    <div className="flex items-center gap-2 mt-2 text-xs">
                      <Badge variant="outline" className="text-xs">
                        IF {agentFieldOptions[config.type].find(f => f.value === rule.conditionField)?.label || rule.conditionField} {rule.conditionOperator} {rule.conditionValue}
                      </Badge>
                      <span className="text-muted-foreground">→</span>
                      <Badge variant="secondary" className="text-xs">
                        {agentActionOptions[config.type].find(a => a.value === rule.actionType)?.label || rule.actionType}
                        {rule.actionValue && `: ${rule.actionValue}`}
                      </Badge>
                    </div>
                  </div>
                ))
              ) : !isAddingRule ? (
                <div className="text-center py-8 text-muted-foreground border rounded-md">
                  <Bot className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No rules configured yet</p>
                  <p className="text-xs mt-1">Add rules to define agent behavior</p>
                  <Button variant="outline" size="sm" className="mt-4" onClick={openAddRule} data-testid="button-add-first-rule">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Rule
                  </Button>
                </div>
              ) : null}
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
          {isNew ? "Create Agent" : "Save Changes"}
        </Button>
      </DialogFooter>
    </>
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
