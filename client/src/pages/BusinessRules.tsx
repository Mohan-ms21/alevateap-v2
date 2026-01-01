import { useState } from "react";
import BusinessRuleCard from "@/components/BusinessRuleCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { 
  Plus, CheckCircle, ArrowRight, ChevronLeft, ChevronRight, 
  Sparkles, MessageSquare, Send, Trash2, GitBranch, Shield, 
  DollarSign, FileCheck, AlertTriangle, Zap, Bot, Loader2, Link2
} from "lucide-react";

type RuleType = "auto_approval" | "routing" | "gl_coding" | "exception" | "validation" | "matching";

interface Condition {
  id: string;
  field: string;
  operator: string;
  value: string;
}

interface Action {
  id: string;
  type: string;
  value: string;
}

interface BusinessRule {
  id: string;
  name: string;
  description: string;
  ruleType: RuleType;
  conditions: Condition[];
  actions: Action[];
  isActive: boolean;
  aiGenerated: boolean;
  createdAt: string;
}

const ruleTypeConfig: Record<RuleType, { label: string; description: string; icon: any; color: string }> = {
  auto_approval: {
    label: "Auto-Approval",
    description: "Automatically approve invoices based on conditions",
    icon: CheckCircle,
    color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
  },
  routing: {
    label: "Routing Rule",
    description: "Route invoices to specific approvers or workflows",
    icon: GitBranch,
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
  },
  gl_coding: {
    label: "GL Coding",
    description: "Assign GL codes based on invoice attributes",
    icon: DollarSign,
    color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400"
  },
  exception: {
    label: "Exception Rule",
    description: "Create exceptions for review based on conditions",
    icon: AlertTriangle,
    color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
  },
  validation: {
    label: "Validation Rule",
    description: "Validate invoice data against business requirements",
    icon: Shield,
    color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
  },
  matching: {
    label: "Matching Rule",
    description: "Match invoices with purchase orders and receipts",
    icon: Link2,
    color: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400"
  }
};

const fieldOptions = [
  { value: "invoice_amount", label: "Invoice Amount" },
  { value: "vendor_name", label: "Vendor Name" },
  { value: "vendor_type", label: "Vendor Type" },
  { value: "po_number", label: "PO Number" },
  { value: "department", label: "Department" },
  { value: "cost_center", label: "Cost Center" },
  { value: "invoice_date", label: "Invoice Date" },
  { value: "due_date", label: "Due Date" },
  { value: "payment_terms", label: "Payment Terms" },
  { value: "line_item_count", label: "Line Item Count" },
  { value: "currency", label: "Currency" }
];

const operatorOptions = [
  { value: "equals", label: "equals" },
  { value: "not_equals", label: "does not equal" },
  { value: "greater_than", label: "is greater than" },
  { value: "less_than", label: "is less than" },
  { value: "contains", label: "contains" },
  { value: "starts_with", label: "starts with" },
  { value: "exists", label: "exists" },
  { value: "not_exists", label: "does not exist" }
];

const actionOptions: Record<RuleType, { value: string; label: string }[]> = {
  auto_approval: [
    { value: "approve", label: "Auto-approve invoice" },
    { value: "approve_if_match", label: "Approve if PO matches" },
    { value: "skip_approval", label: "Skip to payment" }
  ],
  routing: [
    { value: "route_to_approver", label: "Route to approver" },
    { value: "route_to_department", label: "Route to department head" },
    { value: "route_to_cfo", label: "Escalate to CFO" },
    { value: "add_reviewer", label: "Add additional reviewer" }
  ],
  gl_coding: [
    { value: "assign_gl", label: "Assign GL code" },
    { value: "assign_cost_center", label: "Assign cost center" },
    { value: "split_coding", label: "Split across GL codes" }
  ],
  exception: [
    { value: "create_exception", label: "Create exception for review" },
    { value: "hold_payment", label: "Hold payment" },
    { value: "flag_fraud", label: "Flag for fraud review" },
    { value: "request_docs", label: "Request additional documents" }
  ],
  validation: [
    { value: "reject", label: "Reject invoice" },
    { value: "require_correction", label: "Require correction" },
    { value: "warn", label: "Add warning note" }
  ],
  matching: [
    { value: "match_po", label: "Match with Purchase Order" },
    { value: "match_receipt", label: "Match with Receipt" },
    { value: "three_way_match", label: "Perform 3-way match" },
    { value: "tolerance_check", label: "Apply tolerance matching" }
  ]
};

const initialRules: BusinessRule[] = [
  {
    id: "1",
    name: "Auto-Approve Small Purchases",
    description: "Automatically approve invoices under $500 from verified vendors with matching PO numbers.",
    ruleType: "auto_approval",
    conditions: [
      { id: "c1", field: "invoice_amount", operator: "less_than", value: "500" },
      { id: "c2", field: "vendor_type", operator: "equals", value: "verified" }
    ],
    actions: [{ id: "a1", type: "approve", value: "" }],
    isActive: true,
    aiGenerated: true,
    createdAt: "2024-01-15"
  },
  {
    id: "2",
    name: "Route High-Value Invoices",
    description: "Send invoices over $10,000 to CFO for additional approval regardless of other criteria.",
    ruleType: "routing",
    conditions: [{ id: "c1", field: "invoice_amount", operator: "greater_than", value: "10000" }],
    actions: [{ id: "a1", type: "route_to_cfo", value: "" }],
    isActive: true,
    aiGenerated: false,
    createdAt: "2024-01-10"
  },
  {
    id: "3",
    name: "GL Code Assignment for IT Services",
    description: "Automatically assign GL code 6500 to all invoices from IT service vendors.",
    ruleType: "gl_coding",
    conditions: [{ id: "c1", field: "vendor_type", operator: "equals", value: "IT Services" }],
    actions: [{ id: "a1", type: "assign_gl", value: "6500" }],
    isActive: true,
    aiGenerated: false,
    createdAt: "2024-01-08"
  },
  {
    id: "4",
    name: "Flag Price Variances",
    description: "Create exception for invoices with >10% price variance from PO line items.",
    ruleType: "exception",
    conditions: [{ id: "c1", field: "invoice_amount", operator: "greater_than", value: "variance_10" }],
    actions: [{ id: "a1", type: "create_exception", value: "Price variance exceeds threshold" }],
    isActive: true,
    aiGenerated: true,
    createdAt: "2024-01-05"
  }
];

export default function BusinessRules() {
  const [rules, setRules] = useState<BusinessRule[]>(initialRules);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogStep, setDialogStep] = useState<"type" | "build" | "ai" | "preview">("type");
  const [selectedType, setSelectedType] = useState<RuleType | null>(null);
  const [useAI, setUseAI] = useState(false);
  
  const [ruleName, setRuleName] = useState("");
  const [ruleDescription, setRuleDescription] = useState("");
  const [conditions, setConditions] = useState<Condition[]>([
    { id: "1", field: "", operator: "", value: "" }
  ]);
  const [actions, setActions] = useState<Action[]>([
    { id: "1", type: "", value: "" }
  ]);
  
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiMessages, setAiMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const [isAiThinking, setIsAiThinking] = useState(false);

  const resetDialog = () => {
    setDialogStep("type");
    setSelectedType(null);
    setUseAI(false);
    setRuleName("");
    setRuleDescription("");
    setConditions([{ id: "1", field: "", operator: "", value: "" }]);
    setActions([{ id: "1", type: "", value: "" }]);
    setAiPrompt("");
    setAiMessages([]);
  };

  const openDialog = () => {
    resetDialog();
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    resetDialog();
  };

  const addCondition = () => {
    setConditions([...conditions, { id: Date.now().toString(), field: "", operator: "", value: "" }]);
  };

  const removeCondition = (id: string) => {
    if (conditions.length > 1) {
      setConditions(conditions.filter(c => c.id !== id));
    }
  };

  const updateCondition = (id: string, field: keyof Condition, value: string) => {
    setConditions(conditions.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  const addAction = () => {
    setActions([...actions, { id: Date.now().toString(), type: "", value: "" }]);
  };

  const removeAction = (id: string) => {
    if (actions.length > 1) {
      setActions(actions.filter(a => a.id !== id));
    }
  };

  const updateAction = (id: string, field: keyof Action, value: string) => {
    setActions(actions.map(a => a.id === id ? { ...a, [field]: value } : a));
  };

  const handleAiSubmit = () => {
    if (!aiPrompt.trim()) return;
    
    setAiMessages([...aiMessages, { role: "user", content: aiPrompt }]);
    setIsAiThinking(true);
    
    setTimeout(() => {
      const isApprovalRule = aiPrompt.toLowerCase().includes("approve");
      const isRoutingRule = aiPrompt.toLowerCase().includes("route") || aiPrompt.toLowerCase().includes("send");
      const isExceptionRule = aiPrompt.toLowerCase().includes("flag") || aiPrompt.toLowerCase().includes("exception");
      
      let generatedRule: Partial<BusinessRule>;
      let responseMessage: string;

      if (isApprovalRule || selectedType === "auto_approval") {
        generatedRule = {
          name: "Auto-Approve Matching Invoices",
          description: aiPrompt,
          ruleType: "auto_approval",
          conditions: [
            { id: "1", field: "invoice_amount", operator: "less_than", value: "1000" },
            { id: "2", field: "vendor_type", operator: "equals", value: "verified" }
          ],
          actions: [{ id: "1", type: "approve", value: "auto" }]
        };
        responseMessage = "I've created an auto-approval rule:\n\n**Conditions:**\n- Invoice amount is less than $1,000\n- Vendor is verified\n\n**Action:** Auto-approve invoice\n\nYou can adjust the threshold or add more conditions.";
      } else if (isRoutingRule || selectedType === "routing") {
        generatedRule = {
          name: "Route High-Value Invoices",
          description: aiPrompt,
          ruleType: "routing",
          conditions: [
            { id: "1", field: "invoice_amount", operator: "greater_than", value: "10000" }
          ],
          actions: [{ id: "1", type: "route_to_cfo", value: "CFO" }]
        };
        responseMessage = "I've created a routing rule:\n\n**Condition:** Invoice amount exceeds $10,000\n\n**Action:** Route to CFO for approval\n\nWant me to adjust the amount threshold?";
      } else if (isExceptionRule || selectedType === "exception") {
        generatedRule = {
          name: "Flag Suspicious Invoices",
          description: aiPrompt,
          ruleType: "exception",
          conditions: [
            { id: "1", field: "invoice_amount", operator: "greater_than", value: "5000" }
          ],
          actions: [{ id: "1", type: "create_exception", value: "Review required" }]
        };
        responseMessage = "I've created an exception rule:\n\n**Condition:** Invoice amount exceeds $5,000\n\n**Action:** Create exception for manual review\n\nWould you like to modify the conditions?";
      } else {
        generatedRule = {
          name: "Custom Business Rule",
          description: aiPrompt,
          ruleType: selectedType || "auto_approval",
          conditions: [
            { id: "1", field: "invoice_amount", operator: "greater_than", value: "500" }
          ],
          actions: [{ id: "1", type: actionOptions[selectedType || "auto_approval"][0].value, value: "applied" }]
        };
        responseMessage = "I've created a rule based on your description. You can review and edit the conditions and actions as needed.";
      }

      const response = { message: responseMessage, rule: generatedRule };
      setAiMessages(prev => [...prev, { role: "assistant", content: response.message }]);
      
      if (response.rule.name) setRuleName(response.rule.name);
      if (response.rule.description) setRuleDescription(response.rule.description);
      if (response.rule.conditions) setConditions(response.rule.conditions);
      if (response.rule.actions) setActions(response.rule.actions);
      
      setIsAiThinking(false);
      setAiPrompt("");
    }, 1500);
  };

  const handleSaveRule = () => {
    const newRule: BusinessRule = {
      id: Date.now().toString(),
      name: ruleName || "New Rule",
      description: ruleDescription || "Custom business rule",
      ruleType: selectedType || "auto_approval",
      conditions,
      actions,
      isActive: true,
      aiGenerated: useAI,
      createdAt: new Date().toISOString().split('T')[0]
    };
    
    setRules([newRule, ...rules]);
    closeDialog();
  };

  const toggleRule = (id: string, active: boolean) => {
    setRules(rules.map(r => r.id === id ? { ...r, isActive: active } : r));
  };

  const deleteRule = (id: string) => {
    setRules(rules.filter(r => r.id !== id));
  };

  const getRuleTypeLabel = (type: RuleType) => ruleTypeConfig[type]?.label || type;

  const handleDialogChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      resetDialog();
    }
  };

  const operatorsWithoutValue = ["exists", "not_exists"];
  const isConditionComplete = conditions.every(c => 
    c.field && c.operator && (operatorsWithoutValue.includes(c.operator) || c.value)
  );
  const isActionComplete = actions.every(a => a.type);
  const canProceedToBuild = selectedType !== null;
  const canProceedToPreview = ruleName && isConditionComplete && isActionComplete;

  return (
    <div className="space-y-5" data-testid="page-business-rules">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Business Rules</h1>
          <p className="text-muted-foreground mt-0.5 text-sm">Manage automation rules and workflows</p>
        </div>
        <Button size="sm" onClick={openDialog} data-testid="button-create-rule">
          <Plus className="h-4 w-4 mr-2" />
          Create Rule
        </Button>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={handleDialogChange}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          {dialogStep === "type" && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-primary" />
                  Create Business Rule
                </DialogTitle>
                <DialogDescription>
                  Choose how you want to create your rule
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-3">
                  <Card 
                    className={`cursor-pointer hover-elevate transition-all ${!useAI ? 'ring-2 ring-primary' : ''}`}
                    onClick={() => setUseAI(false)}
                    data-testid="card-manual-builder"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <FileCheck className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">Manual Builder</p>
                          <p className="text-xs text-muted-foreground">Build with conditions & actions</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card 
                    className={`cursor-pointer hover-elevate transition-all ${useAI ? 'ring-2 ring-primary' : ''}`}
                    onClick={() => setUseAI(true)}
                    data-testid="card-ai-assistant"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                          <Bot className="h-5 w-5 text-purple-600" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">AI Assistant</p>
                          <p className="text-xs text-muted-foreground">Describe in natural language</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Separator />

                <div>
                  <Label className="text-sm font-medium mb-3 block">Select Rule Type</Label>
                  <div className="grid grid-cols-1 gap-2">
                    {(Object.keys(ruleTypeConfig) as RuleType[]).map((type) => {
                      const config = ruleTypeConfig[type];
                      return (
                        <Card 
                          key={type}
                          className={`cursor-pointer hover-elevate transition-all ${selectedType === type ? 'ring-2 ring-primary' : ''}`}
                          onClick={() => setSelectedType(type)}
                          data-testid={`card-rule-type-${type}`}
                        >
                          <CardContent className="p-3">
                            <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-lg ${config.color}`}>
                                <config.icon className="h-4 w-4" />
                              </div>
                              <div className="flex-1">
                                <p className="font-medium text-sm">{config.label}</p>
                                <p className="text-xs text-muted-foreground">{config.description}</p>
                              </div>
                              {selectedType === type && (
                                <CheckCircle className="h-5 w-5 text-primary" />
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={closeDialog} data-testid="button-cancel-rule">
                  Cancel
                </Button>
                <Button 
                  disabled={!canProceedToBuild}
                  onClick={() => setDialogStep(useAI ? "ai" : "build")}
                  data-testid="button-next-step"
                >
                  Continue
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </DialogFooter>
            </>
          )}

          {dialogStep === "ai" && selectedType && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Bot className="h-5 w-5 text-purple-600" />
                  AI Rule Builder
                  <Badge variant="outline" className="ml-2">{ruleTypeConfig[selectedType].label}</Badge>
                </DialogTitle>
                <DialogDescription>
                  Describe your rule in plain English and I'll help you build it
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="bg-muted/50 rounded-lg p-4 min-h-[200px] max-h-[300px] overflow-y-auto space-y-3">
                  {aiMessages.length === 0 && (
                    <div className="text-center text-muted-foreground py-8">
                      <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">Start by describing your rule...</p>
                      <p className="text-xs mt-1">Example: "Auto-approve all invoices under $500 from verified vendors"</p>
                    </div>
                  )}
                  {aiMessages.map((msg, i) => (
                    <div 
                      key={i} 
                      className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div 
                        className={`max-w-[80%] rounded-lg p-3 text-sm ${
                          msg.role === "user" 
                            ? "bg-primary text-primary-foreground" 
                            : "bg-card border"
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      </div>
                    </div>
                  ))}
                  {isAiThinking && (
                    <div className="flex justify-start">
                      <div className="bg-card border rounded-lg p-3">
                        <Loader2 className="h-4 w-4 animate-spin" />
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <Input
                    placeholder="Describe your rule in plain English..."
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleAiSubmit()}
                    data-testid="input-ai-prompt"
                  />
                  <Button onClick={handleAiSubmit} disabled={!aiPrompt.trim() || isAiThinking} data-testid="button-send-ai">
                    <Send className="h-4 w-4" />
                  </Button>
                </div>

                {ruleName && (
                  <Card className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                    <CardContent className="p-3">
                      <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
                        <Sparkles className="h-4 w-4" />
                        <span className="text-sm font-medium">Rule Generated: {ruleName}</span>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogStep("type")} data-testid="button-back">
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
                <Button variant="outline" onClick={() => setDialogStep("build")} data-testid="button-edit-manually">
                  Edit Manually
                </Button>
                <Button 
                  disabled={!ruleName}
                  onClick={() => setDialogStep("preview")}
                  data-testid="button-preview-rule"
                >
                  Preview Rule
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </DialogFooter>
            </>
          )}

          {dialogStep === "build" && selectedType && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <FileCheck className="h-5 w-5 text-primary" />
                  Build Rule
                  <Badge variant="outline" className="ml-2">{ruleTypeConfig[selectedType].label}</Badge>
                </DialogTitle>
                <DialogDescription>
                  Define conditions and actions for your rule
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-5 py-4">
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="rule-name">Rule Name</Label>
                    <Input
                      id="rule-name"
                      placeholder="Enter a descriptive name"
                      value={ruleName}
                      onChange={(e) => setRuleName(e.target.value)}
                      data-testid="input-rule-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="rule-desc">Description</Label>
                    <Textarea
                      id="rule-desc"
                      placeholder="What does this rule do?"
                      value={ruleDescription}
                      onChange={(e) => setRuleDescription(e.target.value)}
                      className="resize-none"
                      rows={2}
                      data-testid="input-rule-description"
                    />
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">IF (Conditions)</Label>
                    <Button variant="ghost" size="sm" onClick={addCondition} data-testid="button-add-condition">
                      <Plus className="h-4 w-4 mr-1" />
                      Add Condition
                    </Button>
                  </div>
                  
                  <div className="space-y-2">
                    {conditions.map((condition, index) => (
                      <div key={condition.id} className="flex items-center gap-2">
                        {index > 0 && (
                          <Badge variant="secondary" className="shrink-0">AND</Badge>
                        )}
                        <Select 
                          value={condition.field} 
                          onValueChange={(v) => updateCondition(condition.id, "field", v)}
                        >
                          <SelectTrigger className="w-[140px]" data-testid={`select-field-${condition.id}`}>
                            <SelectValue placeholder="Field" />
                          </SelectTrigger>
                          <SelectContent>
                            {fieldOptions.map(opt => (
                              <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Select 
                          value={condition.operator} 
                          onValueChange={(v) => updateCondition(condition.id, "operator", v)}
                        >
                          <SelectTrigger className="w-[140px]" data-testid={`select-operator-${condition.id}`}>
                            <SelectValue placeholder="Operator" />
                          </SelectTrigger>
                          <SelectContent>
                            {operatorOptions.map(opt => (
                              <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Input
                          placeholder="Value"
                          value={condition.value}
                          onChange={(e) => updateCondition(condition.id, "value", e.target.value)}
                          className="flex-1"
                          data-testid={`input-value-${condition.id}`}
                        />
                        {conditions.length > 1 && (
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => removeCondition(condition.id)}
                            data-testid={`button-remove-condition-${condition.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">THEN (Actions)</Label>
                    <Button variant="ghost" size="sm" onClick={addAction} data-testid="button-add-action">
                      <Plus className="h-4 w-4 mr-1" />
                      Add Action
                    </Button>
                  </div>
                  
                  <div className="space-y-2">
                    {actions.map((action, index) => (
                      <div key={action.id} className="flex items-center gap-2">
                        {index > 0 && (
                          <Badge variant="secondary" className="shrink-0">AND</Badge>
                        )}
                        <Select 
                          value={action.type} 
                          onValueChange={(v) => updateAction(action.id, "type", v)}
                        >
                          <SelectTrigger className="w-[200px]" data-testid={`select-action-${action.id}`}>
                            <SelectValue placeholder="Select action" />
                          </SelectTrigger>
                          <SelectContent>
                            {actionOptions[selectedType].map(opt => (
                              <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Input
                          placeholder="Value (optional)"
                          value={action.value}
                          onChange={(e) => updateAction(action.id, "value", e.target.value)}
                          className="flex-1"
                          data-testid={`input-action-value-${action.id}`}
                        />
                        {actions.length > 1 && (
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => removeAction(action.id)}
                            data-testid={`button-remove-action-${action.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogStep("type")} data-testid="button-back">
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
                <Button 
                  disabled={!canProceedToPreview}
                  onClick={() => setDialogStep("preview")}
                  data-testid="button-preview"
                >
                  Preview Rule
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </DialogFooter>
            </>
          )}

          {dialogStep === "preview" && selectedType && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Review & Save
                </DialogTitle>
                <DialogDescription>
                  Review your rule before saving
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-base flex items-center gap-2">
                          {ruleName || "Untitled Rule"}
                          {useAI && (
                            <Badge variant="outline" className="gap-1">
                              <Sparkles className="h-3 w-3" />
                              AI
                            </Badge>
                          )}
                        </CardTitle>
                        <Badge variant="secondary" className="mt-1">{ruleTypeConfig[selectedType].label}</Badge>
                      </div>
                      <Switch defaultChecked data-testid="switch-rule-enabled" />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {ruleDescription && (
                      <p className="text-sm text-muted-foreground">{ruleDescription}</p>
                    )}

                    <div className="bg-muted/50 rounded-lg p-3 space-y-3">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Conditions</p>
                        <div className="space-y-1">
                          {conditions.filter(c => c.field).map((c, i) => (
                            <p key={c.id} className="text-sm">
                              {i > 0 && <span className="text-muted-foreground">AND </span>}
                              <span className="font-medium">{fieldOptions.find(f => f.value === c.field)?.label}</span>
                              {" "}
                              <span className="text-muted-foreground">{operatorOptions.find(o => o.value === c.operator)?.label}</span>
                              {" "}
                              <span className="font-medium">{c.value}</span>
                            </p>
                          ))}
                        </div>
                      </div>
                      
                      <Separator />
                      
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Actions</p>
                        <div className="space-y-1">
                          {actions.filter(a => a.type).map((a, i) => (
                            <p key={a.id} className="text-sm">
                              {i > 0 && <span className="text-muted-foreground">AND </span>}
                              <span className="font-medium">
                                {actionOptions[selectedType].find(o => o.value === a.type)?.label}
                              </span>
                              {a.value && <span className="text-muted-foreground"> → {a.value}</span>}
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogStep("build")} data-testid="button-edit-rule">
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Edit
                </Button>
                <Button onClick={handleSaveRule} data-testid="button-save-rule">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Save Rule
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {rules.map(rule => (
          <BusinessRuleCard 
            key={rule.id}
            name={rule.name}
            description={rule.description}
            ruleType={getRuleTypeLabel(rule.ruleType)}
            isActive={rule.isActive}
            aiGenerated={rule.aiGenerated}
            performance={{
              invoicesProcessed: Math.floor(Math.random() * 300) + 50,
              timesSaved: `~${Math.floor(Math.random() * 20) + 2} hours/month`
            }}
            onToggle={(active) => toggleRule(rule.id, active)}
            onEdit={() => console.log('Edit rule:', rule.id)}
            onDelete={() => deleteRule(rule.id)}
          />
        ))}
      </div>
    </div>
  );
}
