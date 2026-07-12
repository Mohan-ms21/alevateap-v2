import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { 
  Plus, Trash2, X, ChevronDown, HelpCircle, Info, Globe, Building2, 
  Layers, AlertTriangle, Shield, DollarSign, CheckCircle, GitBranch, Link2
} from "lucide-react";

export type RuleType = "validation" | "matching" | "coding_allocation" | "exception" | "auto_approval" | "routing";
export type EntityScopeType = "global" | "specific";
export type LogicOperator = "AND" | "OR";

export interface EntityScope {
  type: EntityScopeType;
  companyCodes: string[];
  erpSystems?: string[];
}

export interface Condition {
  id: string;
  field: string;
  operator: string;
  value: string;
}

export interface ConditionGroup {
  id: string;
  combinator: LogicOperator;
  conditions: Condition[];
  groups: ConditionGroup[];
}

export interface Action {
  id: string;
  type: string;
  value: string;
  roleType?: string;
  roleValue?: string;
}

export interface MatchingSettings {
  toleranceType: "amount" | "percentage";
  toleranceValue: number;
  allowPartialMatch: boolean;
  requireReceiptMatch: boolean;
}

export interface AutoApprovalSettings {
  maxAutoApprovalAmount: number;
  auditSamplingRate: number;
  postingStrategy: "post_immediately" | "wait_for_due_date";
  holdDaysBuffer: number;
  sendDigestEmail: boolean;
  digestEmailRecipient: string;
}

export interface CodingSettings {
  invoiceType: "non_po" | "po_only" | "all";
  overwriteExistingValues: boolean;
  splitAllocations: boolean;
  defaultCostCenter: string;
}

export interface RoutingSettings {
  approvalStrategy: "direct" | "chain_of_command";
  routingMode: "sequential" | "parallel";
  skipIfAutoApproved: boolean;
}

export interface DataQualitySettings {
  validationStrictness: "block" | "warn";
  createException: boolean;
}

export interface RuleSpecializedSettings {
  matching?: MatchingSettings;
  autoApproval?: AutoApprovalSettings;
  coding?: CodingSettings;
  routing?: RoutingSettings;
  dataQuality?: DataQualitySettings;
}

export interface RuleFormValues {
  id?: string;
  name: string;
  description: string;
  ruleType: RuleType;
  scope: EntityScope;
  isActive: boolean;
  stopProcessing: boolean;
  conditionGroups: ConditionGroup;
  actions: Action[];
  specializedSettings: RuleSpecializedSettings;
}

interface RuleConfigurationFormProps {
  mode: "create" | "edit" | "view";
  ruleType: RuleType;
  initialValues?: Partial<RuleFormValues>;
  onSave: (values: RuleFormValues) => void;
  onCancel?: () => void;
  isSystemRule?: boolean;
}

const companyEntityOptions = [
  { value: "US001", label: "US Corporate HQ", erpSystem: "SAP", region: "North America" },
  { value: "US002", label: "US West Region", erpSystem: "SAP", region: "North America" },
  { value: "CA001", label: "Canada Operations", erpSystem: "Oracle", region: "North America" },
  { value: "UK001", label: "UK Headquarters", erpSystem: "SAP", region: "Europe" },
  { value: "DE001", label: "Germany GmbH", erpSystem: "SAP", region: "Europe" },
  { value: "FR001", label: "France SAS", erpSystem: "Oracle", region: "Europe" },
  { value: "AU001", label: "Australia Pty Ltd", erpSystem: "NetSuite", region: "Asia Pacific" },
  { value: "SG001", label: "Singapore Hub", erpSystem: "Oracle", region: "Asia Pacific" },
  { value: "JP001", label: "Japan K.K.", erpSystem: "SAP", region: "Asia Pacific" },
];

const smartConditionLibrary = [
  { value: "price_variance", label: "Price Variance", category: "matching_events" },
  { value: "quantity_variance", label: "Quantity Variance", category: "matching_events" },
  { value: "tax_variance", label: "Tax Variance", category: "matching_events" },
  { value: "match_exception_type", label: "Match Exception Type", category: "matching_events" },
  { value: "is_po_matched", label: "Is PO Matched?", category: "process_flags" },
  { value: "is_receipt_required", label: "Is Receipt Required?", category: "process_flags" },
  { value: "requires_coding", label: "Requires Coding?", category: "process_flags" },
  { value: "vendor_approved", label: "Is Supplier Approved?", category: "vendor_logic" },
  { value: "vendor_type", label: "Supplier Type", category: "vendor_logic" },
  { value: "invoice_amount", label: "Document Total Amount", category: "invoice_header" },
  { value: "invoice_type", label: "Invoice Type", category: "invoice_header" },
  { value: "company_code", label: "Company Code", category: "invoice_header" },
  { value: "currency", label: "Currency", category: "invoice_header" },
  { value: "payment_terms", label: "Payment Terms", category: "invoice_header" },
  { value: "gl_account", label: "GL Account", category: "line_item" },
  { value: "cost_center", label: "Cost Center", category: "line_item" },
  { value: "project_code", label: "Project Code", category: "line_item" },
  { value: "line_amount", label: "Line Amount", category: "line_item" },
  { value: "date_valid", label: "Date Is Valid", category: "invoice_header" },
  { value: "format_regex", label: "Matches Format/Regex", category: "invoice_header" },
];

const createDefaultConditionGroup = (): ConditionGroup => ({
  id: "root",
  combinator: "AND",
  conditions: [],
  groups: []
});

const defaultSpecializedSettings: RuleSpecializedSettings = {
  matching: {
    toleranceType: "percentage",
    toleranceValue: 5,
    allowPartialMatch: false,
    requireReceiptMatch: true
  },
  autoApproval: {
    maxAutoApprovalAmount: 500,
    auditSamplingRate: 5,
    postingStrategy: "post_immediately",
    holdDaysBuffer: 3,
    sendDigestEmail: false,
    digestEmailRecipient: ""
  },
  coding: {
    invoiceType: "non_po",
    overwriteExistingValues: false,
    splitAllocations: false,
    defaultCostCenter: ""
  },
  routing: {
    approvalStrategy: "chain_of_command",
    routingMode: "sequential",
    skipIfAutoApproved: true
  },
  dataQuality: {
    validationStrictness: "block",
    createException: true
  }
};

export default function RuleConfigurationForm({
  mode,
  ruleType,
  initialValues,
  onSave,
  onCancel,
  isSystemRule = false
}: RuleConfigurationFormProps) {
  const isViewMode = mode === "view";
  const isDisabled = isViewMode || isSystemRule;

  const [name, setName] = useState(initialValues?.name || "");
  const [description, setDescription] = useState(initialValues?.description || "");
  const [scope, setScope] = useState<EntityScope>(initialValues?.scope || { type: "global", companyCodes: [] });
  const [isActive, setIsActive] = useState(initialValues?.isActive ?? true);
  const [stopProcessing, setStopProcessing] = useState(initialValues?.stopProcessing ?? false);
  const [conditionGroups, setConditionGroups] = useState<ConditionGroup>(
    initialValues?.conditionGroups || createDefaultConditionGroup()
  );
  const [actions, setActions] = useState<Action[]>(initialValues?.actions || []);
  const [specializedSettings, setSpecializedSettings] = useState<RuleSpecializedSettings>(
    initialValues?.specializedSettings || defaultSpecializedSettings
  );
  
  const [scopeDropdownOpen, setScopeDropdownOpen] = useState(false);
  const [entityErpFilter, setEntityErpFilter] = useState<string | null>(null);

  useEffect(() => {
    if (initialValues) {
      setName(initialValues.name || "");
      setDescription(initialValues.description || "");
      setScope(initialValues.scope || { type: "global", companyCodes: [] });
      setIsActive(initialValues.isActive ?? true);
      setStopProcessing(initialValues.stopProcessing ?? false);
      setConditionGroups(initialValues.conditionGroups || createDefaultConditionGroup());
      setActions(initialValues.actions || []);
      setSpecializedSettings(initialValues.specializedSettings || defaultSpecializedSettings);
    }
  }, [initialValues]);

  const addCondition = (groupId: string) => {
    const newCondition: Condition = {
      id: `c-${Date.now()}`,
      field: "",
      operator: "equals",
      value: ""
    };
    
    const updateGroup = (group: ConditionGroup): ConditionGroup => {
      if (group.id === groupId) {
        return { ...group, conditions: [...group.conditions, newCondition] };
      }
      return { ...group, groups: group.groups.map(updateGroup) };
    };
    
    setConditionGroups(updateGroup(conditionGroups));
  };

  const updateCondition = (groupId: string, conditionId: string, field: keyof Condition, value: string) => {
    const updateGroup = (group: ConditionGroup): ConditionGroup => {
      if (group.id === groupId) {
        return {
          ...group,
          conditions: group.conditions.map(c =>
            c.id === conditionId ? { ...c, [field]: value } : c
          )
        };
      }
      return { ...group, groups: group.groups.map(updateGroup) };
    };
    setConditionGroups(updateGroup(conditionGroups));
  };

  const removeCondition = (groupId: string, conditionId: string) => {
    const updateGroup = (group: ConditionGroup): ConditionGroup => {
      if (group.id === groupId) {
        return { ...group, conditions: group.conditions.filter(c => c.id !== conditionId) };
      }
      return { ...group, groups: group.groups.map(updateGroup) };
    };
    setConditionGroups(updateGroup(conditionGroups));
  };

  const updateGroupCombinator = (groupId: string, combinator: LogicOperator) => {
    const updateGroup = (group: ConditionGroup): ConditionGroup => {
      if (group.id === groupId) {
        return { ...group, combinator };
      }
      return { ...group, groups: group.groups.map(updateGroup) };
    };
    setConditionGroups(updateGroup(conditionGroups));
  };

  const addAction = () => {
    const newAction: Action = {
      id: `a-${Date.now()}`,
      type: ruleType === "routing" ? "route" : "",
      value: ""
    };
    setActions([...actions, newAction]);
  };

  const updateAction = (actionId: string, field: keyof Action, value: string) => {
    setActions(actions.map(a => a.id === actionId ? { ...a, [field]: value } : a));
  };

  const removeAction = (actionId: string) => {
    setActions(actions.filter(a => a.id !== actionId));
  };

  const handleSubmit = () => {
    onSave({
      id: initialValues?.id,
      name,
      description,
      ruleType,
      scope,
      isActive,
      stopProcessing,
      conditionGroups,
      actions,
      specializedSettings
    });
  };

  const renderSpecializedSettings = () => {
    switch (ruleType) {
      case "matching":
        const matchSettings = specializedSettings.matching || defaultSpecializedSettings.matching!;
        return (
          <div className="space-y-4 p-4 rounded-lg bg-cyan-50/50 dark:bg-cyan-950/20 border border-cyan-200 dark:border-cyan-800">
            <div className="flex items-center gap-2">
              <Link2 className="h-4 w-4 text-cyan-600" />
              <Label className="font-medium text-cyan-700 dark:text-cyan-300">Tolerance Settings</Label>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm">Tolerance Type</Label>
                <Select
                  value={matchSettings.toleranceType}
                  onValueChange={(v) => setSpecializedSettings({
                    ...specializedSettings,
                    matching: { ...matchSettings, toleranceType: v as "amount" | "percentage" }
                  })}
                  disabled={isDisabled}
                >
                  <SelectTrigger data-testid="select-tolerance-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">Percentage (%)</SelectItem>
                    <SelectItem value="amount">Fixed Amount ($)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label className="text-sm">
                  Tolerance Value {matchSettings.toleranceType === "percentage" ? "(%)" : "($)"}
                </Label>
                <Input
                  type="number"
                  value={matchSettings.toleranceValue}
                  onChange={(e) => setSpecializedSettings({
                    ...specializedSettings,
                    matching: { ...matchSettings, toleranceValue: parseFloat(e.target.value) || 0 }
                  })}
                  disabled={isDisabled}
                  data-testid="input-tolerance-value"
                />
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-sm">Allow Partial Match</Label>
                <p className="text-xs text-muted-foreground">Accept partial quantity matches</p>
              </div>
              <Switch
                checked={matchSettings.allowPartialMatch}
                onCheckedChange={(v) => setSpecializedSettings({
                  ...specializedSettings,
                  matching: { ...matchSettings, allowPartialMatch: v }
                })}
                disabled={isDisabled}
                data-testid="switch-partial-match"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-sm">Require Receipt Match</Label>
                <p className="text-xs text-muted-foreground">3-way match with goods receipt</p>
              </div>
              <Switch
                checked={matchSettings.requireReceiptMatch}
                onCheckedChange={(v) => setSpecializedSettings({
                  ...specializedSettings,
                  matching: { ...matchSettings, requireReceiptMatch: v }
                })}
                disabled={isDisabled}
                data-testid="switch-receipt-match"
              />
            </div>
          </div>
        );

      case "auto_approval":
        const approvalSettings = specializedSettings.autoApproval || defaultSpecializedSettings.autoApproval!;
        return (
          <div className="space-y-4 p-4 rounded-lg bg-green-50/50 dark:bg-green-950/20 border border-green-200 dark:border-green-800">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <Label className="font-medium text-green-700 dark:text-green-300">Governance Settings</Label>
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm">Safety Cap Amount ($)</Label>
              <Input
                type="number"
                value={approvalSettings.maxAutoApprovalAmount}
                onChange={(e) => setSpecializedSettings({
                  ...specializedSettings,
                  autoApproval: { ...approvalSettings, maxAutoApprovalAmount: parseFloat(e.target.value) || 0 }
                })}
                disabled={isDisabled}
                data-testid="input-safety-cap"
              />
              <p className="text-xs text-muted-foreground">Maximum document amount for auto-approval</p>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm">Audit Sampling Rate</Label>
                <Badge variant="outline">{approvalSettings.auditSamplingRate}%</Badge>
              </div>
              <Slider
                value={[approvalSettings.auditSamplingRate]}
                onValueChange={([v]) => setSpecializedSettings({
                  ...specializedSettings,
                  autoApproval: { ...approvalSettings, auditSamplingRate: v }
                })}
                max={100}
                step={1}
                disabled={isDisabled}
                data-testid="slider-audit-rate"
              />
              <p className="text-xs text-muted-foreground">Percentage of auto-approved documents randomly flagged for audit</p>
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm">Posting Strategy</Label>
              <Select
                value={approvalSettings.postingStrategy}
                onValueChange={(v) => setSpecializedSettings({
                  ...specializedSettings,
                  autoApproval: { ...approvalSettings, postingStrategy: v as "post_immediately" | "wait_for_due_date" }
                })}
                disabled={isDisabled}
              >
                <SelectTrigger data-testid="select-posting-strategy">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="post_immediately">Post Immediately</SelectItem>
                  <SelectItem value="wait_for_due_date">Wait for Due Date</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {approvalSettings.postingStrategy === "wait_for_due_date" && (
              <div className="space-y-2">
                <Label className="text-sm">Hold Days Buffer</Label>
                <Input
                  type="number"
                  value={approvalSettings.holdDaysBuffer}
                  onChange={(e) => setSpecializedSettings({
                    ...specializedSettings,
                    autoApproval: { ...approvalSettings, holdDaysBuffer: parseInt(e.target.value) || 0 }
                  })}
                  disabled={isDisabled}
                  data-testid="input-hold-days"
                />
                <p className="text-xs text-muted-foreground">Days before due date to post</p>
              </div>
            )}
          </div>
        );

      case "coding_allocation":
        const codingSettings = specializedSettings.coding || defaultSpecializedSettings.coding!;
        return (
          <div className="space-y-4 p-4 rounded-lg bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-purple-600" />
              <Label className="font-medium text-purple-700 dark:text-purple-300">Allocation Settings</Label>
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm">Apply To Invoice Type</Label>
              <Select
                value={codingSettings.invoiceType}
                onValueChange={(v) => setSpecializedSettings({
                  ...specializedSettings,
                  coding: { ...codingSettings, invoiceType: v as "non_po" | "po_only" | "all" }
                })}
                disabled={isDisabled}
              >
                <SelectTrigger data-testid="select-invoice-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="non_po">Non-PO Documents Only</SelectItem>
                  <SelectItem value="po_only">PO Documents Only</SelectItem>
                  <SelectItem value="all">All Documents</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-sm">Overwrite Existing Values</Label>
                <p className="text-xs text-muted-foreground">Replace existing GL/Cost Center data</p>
              </div>
              <Switch
                checked={codingSettings.overwriteExistingValues}
                onCheckedChange={(v) => setSpecializedSettings({
                  ...specializedSettings,
                  coding: { ...codingSettings, overwriteExistingValues: v }
                })}
                disabled={isDisabled}
                data-testid="switch-overwrite"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-sm">Enable Line Splits</Label>
                <p className="text-xs text-muted-foreground">Split single lines into multiple allocations</p>
              </div>
              <Switch
                checked={codingSettings.splitAllocations}
                onCheckedChange={(v) => setSpecializedSettings({
                  ...specializedSettings,
                  coding: { ...codingSettings, splitAllocations: v }
                })}
                disabled={isDisabled}
                data-testid="switch-split"
              />
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm">Default Cost Center (Fallback)</Label>
              <Input
                value={codingSettings.defaultCostCenter}
                onChange={(e) => setSpecializedSettings({
                  ...specializedSettings,
                  coding: { ...codingSettings, defaultCostCenter: e.target.value }
                })}
                placeholder="e.g., CC-OVERHEAD"
                disabled={isDisabled}
                data-testid="input-default-cc"
              />
            </div>
          </div>
        );

      case "routing":
        const routingSettings = specializedSettings.routing || defaultSpecializedSettings.routing!;
        return (
          <div className="space-y-4 p-4 rounded-lg bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800">
            <div className="flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-blue-600" />
              <Label className="font-medium text-blue-700 dark:text-blue-300">Routing Strategy</Label>
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm">Approval Strategy</Label>
              <Select
                value={routingSettings.approvalStrategy}
                onValueChange={(v) => setSpecializedSettings({
                  ...specializedSettings,
                  routing: { ...routingSettings, approvalStrategy: v as "direct" | "chain_of_command" }
                })}
                disabled={isDisabled}
              >
                <SelectTrigger data-testid="select-approval-strategy">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="chain_of_command">Chain of Command (DoA)</SelectItem>
                  <SelectItem value="direct">Direct Assignment</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {routingSettings.approvalStrategy === "chain_of_command" 
                  ? "Route to approvers based on Delegation of Authority tiers"
                  : "Route directly to specified approver(s)"}
              </p>
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm">Routing Mode</Label>
              <Select
                value={routingSettings.routingMode}
                onValueChange={(v) => setSpecializedSettings({
                  ...specializedSettings,
                  routing: { ...routingSettings, routingMode: v as "sequential" | "parallel" }
                })}
                disabled={isDisabled}
              >
                <SelectTrigger data-testid="select-routing-mode">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sequential">Sequential (Step-by-Step)</SelectItem>
                  <SelectItem value="parallel">Parallel (All at Once)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-sm">Skip if Auto-Approved</Label>
                <p className="text-xs text-muted-foreground">Don't route if Phase 5 auto-approved</p>
              </div>
              <Switch
                checked={routingSettings.skipIfAutoApproved}
                onCheckedChange={(v) => setSpecializedSettings({
                  ...specializedSettings,
                  routing: { ...routingSettings, skipIfAutoApproved: v }
                })}
                disabled={isDisabled}
                data-testid="switch-skip-auto"
              />
            </div>
          </div>
        );

      case "validation":
        const qualitySettings = specializedSettings.dataQuality || defaultSpecializedSettings.dataQuality!;
        return (
          <div className="space-y-4 p-4 rounded-lg bg-red-50/50 dark:bg-red-950/20 border border-red-200 dark:border-red-800">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-red-600" />
              <Label className="font-medium text-red-700 dark:text-red-300">Validation Settings</Label>
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm">Validation Strictness</Label>
              <Select
                value={qualitySettings.validationStrictness}
                onValueChange={(v) => setSpecializedSettings({
                  ...specializedSettings,
                  dataQuality: { ...qualitySettings, validationStrictness: v as "block" | "warn" }
                })}
                disabled={isDisabled}
              >
                <SelectTrigger data-testid="select-strictness">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="block">Block Processing</SelectItem>
                  <SelectItem value="warn">Warn Only (Continue)</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {qualitySettings.validationStrictness === "block"
                  ? "Stop document processing if validation fails"
                  : "Log warning but continue processing"}
              </p>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-sm">Create Exception</Label>
                <p className="text-xs text-muted-foreground">Create exception for manual review</p>
              </div>
              <Switch
                checked={qualitySettings.createException}
                onCheckedChange={(v) => setSpecializedSettings({
                  ...specializedSettings,
                  dataQuality: { ...qualitySettings, createException: v }
                })}
                disabled={isDisabled}
                data-testid="switch-create-exception"
              />
            </div>
          </div>
        );

      case "exception":
        return (
          <div className="space-y-4 p-4 rounded-lg bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <Label className="font-medium text-amber-700 dark:text-amber-300">Variance & Controls Settings</Label>
            </div>
            <p className="text-sm text-muted-foreground">
              Variance & Control rules run after Matching to detect price/quantity mismatches, enforce receipt requirements, and flag process violations.
              Configure the exception message and priority in the Actions section below.
            </p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Section A: Scope */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Label className="text-sm font-semibold">Rule Scope</Label>
          <Tooltip>
            <TooltipTrigger asChild>
              <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
            </TooltipTrigger>
            <TooltipContent side="right" className="max-w-xs">
              <p className="text-xs">Global rules apply to all entities. Specific rules apply only to selected company codes.</p>
            </TooltipContent>
          </Tooltip>
        </div>
        
        <RadioGroup
          value={scope.type}
          onValueChange={(v) => setScope({ ...scope, type: v as EntityScopeType, companyCodes: v === "global" ? [] : scope.companyCodes })}
          className="flex items-center gap-4"
          disabled={isDisabled}
        >
          <div className="flex items-center gap-2">
            <RadioGroupItem value="global" id="scope-global" data-testid="radio-scope-global" />
            <Label htmlFor="scope-global" className="text-sm cursor-pointer flex items-center gap-1">
              <Globe className="h-3.5 w-3.5" />
              Global
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="specific" id="scope-specific" data-testid="radio-scope-specific" />
            <Label htmlFor="scope-specific" className="text-sm cursor-pointer flex items-center gap-1">
              <Building2 className="h-3.5 w-3.5" />
              Specific Entities
            </Label>
          </div>
        </RadioGroup>
        
        {scope.type === "specific" && (
          <div className="space-y-2 ml-6">
            {scope.companyCodes.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {scope.companyCodes.map(code => (
                  <Badge key={code} variant="outline" className="text-xs bg-primary/10 text-primary border-primary/30">
                    {code}
                    {!isDisabled && (
                      <button
                        className="ml-1 hover:text-primary/70"
                        onClick={() => setScope({ ...scope, companyCodes: scope.companyCodes.filter(c => c !== code) })}
                        data-testid={`button-remove-entity-${code}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </Badge>
                ))}
              </div>
            )}
            
            {!isDisabled && (
              <div className="relative">
                <Button
                  variant="outline"
                  className="w-full justify-between"
                  onClick={() => setScopeDropdownOpen(!scopeDropdownOpen)}
                  data-testid="button-scope-entity-dropdown"
                >
                  <span className="text-sm">
                    {scope.companyCodes.length === 0
                      ? "Select Company Entities..."
                      : `${scope.companyCodes.length} selected`}
                  </span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${scopeDropdownOpen ? 'rotate-180' : ''}`} />
                </Button>
                
                {scopeDropdownOpen && (
                  <Card className="absolute z-50 mt-1 w-full max-h-64 overflow-y-auto">
                    <CardContent className="p-2 space-y-1">
                      <div className="flex items-center gap-1.5 px-2 py-1 border-b pb-2 mb-1">
                        <span className="text-xs text-muted-foreground">Filter:</span>
                        {["All", "SAP", "Oracle", "NetSuite"].map(erp => (
                          <button
                            key={erp}
                            onClick={() => setEntityErpFilter(erp === "All" ? null : erp)}
                            className={`text-xs px-2 py-0.5 rounded-md transition-colors ${
                              (erp === "All" && !entityErpFilter) || entityErpFilter === erp
                                ? "bg-primary text-primary-foreground"
                                : "text-muted-foreground hover:bg-muted"
                            }`}
                          >
                            {erp}
                          </button>
                        ))}
                      </div>
                      
                      {companyEntityOptions
                        .filter(e => !entityErpFilter || e.erpSystem === entityErpFilter)
                        .map(entity => (
                          <label
                            key={entity.value}
                            className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-muted cursor-pointer"
                          >
                            <Checkbox
                              checked={scope.companyCodes.includes(entity.value)}
                              onCheckedChange={(checked) => {
                                setScope({
                                  ...scope,
                                  companyCodes: checked
                                    ? [...scope.companyCodes, entity.value]
                                    : scope.companyCodes.filter(c => c !== entity.value)
                                });
                              }}
                            />
                            <span className="text-sm flex-1">{entity.label}</span>
                            <Badge variant="outline" className="text-xs">{entity.erpSystem}</Badge>
                          </label>
                        ))}
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>
        )}
      </div>
      
      <Separator />
      
      {/* Section B: General Info */}
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="rule-name">Rule Name</Label>
          {isViewMode ? (
            <p className="text-sm p-2 bg-muted/50 rounded-md">{name}</p>
          ) : (
            <Input
              id="rule-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter a descriptive name"
              disabled={isSystemRule}
              data-testid="input-rule-name"
            />
          )}
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="rule-description">Description</Label>
          {isViewMode ? (
            <p className="text-sm p-2 bg-muted/50 rounded-md">{description}</p>
          ) : (
            <Textarea
              id="rule-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What does this rule do?"
              rows={2}
              disabled={isSystemRule}
              data-testid="input-rule-description"
            />
          )}
        </div>
        
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label>Active Status</Label>
            <p className="text-xs text-muted-foreground">Enable or disable this rule</p>
          </div>
          <Switch
            checked={isActive}
            onCheckedChange={setIsActive}
            disabled={isViewMode}
            data-testid="switch-rule-active"
          />
        </div>
      </div>
      
      <Separator />
      
      {/* Section C: Conditions */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-semibold">IF (Conditions)</Label>
          {!isDisabled && (
            <Button variant="ghost" size="sm" onClick={() => addCondition("root")} data-testid="button-add-condition">
              <Plus className="h-4 w-4 mr-1" />
              Add Condition
            </Button>
          )}
        </div>
        
        <div className="space-y-3 p-3 bg-muted/30 rounded-md border">
          <div className="flex items-center gap-2 mb-2">
            <Select
              value={conditionGroups.combinator}
              onValueChange={(v: LogicOperator) => updateGroupCombinator("root", v)}
              disabled={isDisabled}
            >
              <SelectTrigger className="w-[140px] h-8 text-sm" data-testid="select-combinator">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="AND">Match ALL (AND)</SelectItem>
                <SelectItem value="OR">Match ANY (OR)</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-xs text-muted-foreground">of the following</span>
          </div>
          
          {conditionGroups.conditions.map((condition, index) => (
            <div key={condition.id} className="flex items-center gap-2 flex-wrap">
              {index > 0 && (
                <Badge variant="outline" className="text-xs shrink-0">{conditionGroups.combinator}</Badge>
              )}
              <Select
                value={condition.field}
                onValueChange={(v) => updateCondition("root", condition.id, "field", v)}
                disabled={isDisabled}
              >
                <SelectTrigger className="w-[160px] h-8 text-sm" data-testid={`select-field-${index}`}>
                  <SelectValue placeholder="Select field..." />
                </SelectTrigger>
                <SelectContent className="max-h-[300px]">
                  {smartConditionLibrary.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={condition.operator}
                onValueChange={(v) => updateCondition("root", condition.id, "operator", v)}
                disabled={isDisabled}
              >
                <SelectTrigger className="w-[120px] h-8 text-sm" data-testid={`select-operator-${index}`}>
                  <SelectValue placeholder="Operator" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="equals">equals</SelectItem>
                  <SelectItem value="not_equals">not equals</SelectItem>
                  <SelectItem value="greater_than">greater than</SelectItem>
                  <SelectItem value="less_than">less than</SelectItem>
                  <SelectItem value="contains">contains</SelectItem>
                  <SelectItem value="gt_percent">&gt; %</SelectItem>
                  <SelectItem value="gt_amount">&gt; $</SelectItem>
                  <SelectItem value="matches_regex">matches regex</SelectItem>
                </SelectContent>
              </Select>
              <Input
                value={condition.value}
                onChange={(e) => updateCondition("root", condition.id, "value", e.target.value)}
                placeholder="Value"
                className="w-[100px] h-8 text-sm"
                disabled={isDisabled}
                data-testid={`input-value-${index}`}
              />
              {!isDisabled && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive shrink-0"
                  onClick={() => removeCondition("root", condition.id)}
                  data-testid={`button-remove-condition-${index}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
          
          {conditionGroups.conditions.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-2">No conditions added yet</p>
          )}
        </div>
      </div>
      
      <Separator />
      
      {/* Section D: Specialized Settings */}
      {renderSpecializedSettings()}
      
      <Separator />
      
      {/* Section E: Actions */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-semibold">THEN (Actions)</Label>
          {!isDisabled && (
            <Button variant="ghost" size="sm" onClick={addAction} data-testid="button-add-action">
              <Plus className="h-4 w-4 mr-1" />
              Add Action
            </Button>
          )}
        </div>
        
        <div className="space-y-3 p-3 bg-muted/30 rounded-md border">
          {actions.map((action, index) => (
            <div key={action.id} className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <Select
                  value={action.type}
                  onValueChange={(v) => updateAction(action.id, "type", v)}
                  disabled={isDisabled}
                >
                  <SelectTrigger className="w-[180px] h-8 text-sm" data-testid={`select-action-type-${index}`}>
                    <SelectValue placeholder="Action type..." />
                  </SelectTrigger>
                  <SelectContent>
                    {ruleType === "validation" && (
                      <>
                        <SelectItem value="flag_review">Flag for Review</SelectItem>
                        <SelectItem value="block">Block Processing</SelectItem>
                        <SelectItem value="create_exception">Create Exception</SelectItem>
                        <SelectItem value="reject">Reject</SelectItem>
                      </>
                    )}
                    {ruleType === "exception" && (
                      <>
                        <SelectItem value="flag_fraud_review">Flag for Fraud Review</SelectItem>
                        <SelectItem value="flag_compliance">Flag for Compliance</SelectItem>
                        <SelectItem value="route">Route to Approver</SelectItem>
                        <SelectItem value="create_exception">Create Exception</SelectItem>
                        <SelectItem value="block">Block Processing</SelectItem>
                        <SelectItem value="reject">Reject</SelectItem>
                      </>
                    )}
                    {ruleType === "matching" && (
                      <>
                        <SelectItem value="approve">Approve Match</SelectItem>
                        <SelectItem value="create_exception">Create Exception</SelectItem>
                        <SelectItem value="flag_review">Flag for Review</SelectItem>
                        <SelectItem value="block">Block Processing</SelectItem>
                      </>
                    )}
                    {ruleType === "coding_allocation" && (
                      <>
                        <SelectItem value="assign_gl">Assign GL Code</SelectItem>
                        <SelectItem value="assign_cost_center">Assign Cost Center</SelectItem>
                        <SelectItem value="flag_review">Flag for Review</SelectItem>
                        <SelectItem value="create_exception">Create Exception</SelectItem>
                      </>
                    )}
                    {ruleType === "auto_approval" && (
                      <>
                        <SelectItem value="approve">Auto-Approve</SelectItem>
                        <SelectItem value="route">Route to Approver</SelectItem>
                        <SelectItem value="flag_review">Flag for Review</SelectItem>
                        <SelectItem value="block">Block Processing</SelectItem>
                      </>
                    )}
                    {ruleType === "routing" && (
                      <>
                        <SelectItem value="route">Route to Approver</SelectItem>
                        <SelectItem value="escalate">Escalate</SelectItem>
                        <SelectItem value="notify">Send Notification</SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
                
                {action.type === "route" && (
                  <>
                    <Select
                      value={action.roleType || ""}
                      onValueChange={(v) => updateAction(action.id, "roleType", v)}
                      disabled={isDisabled}
                    >
                      <SelectTrigger className="w-[140px] h-8 text-sm" data-testid={`select-role-type-${index}`}>
                        <SelectValue placeholder="Role type..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="user_role">User Role</SelectItem>
                        <SelectItem value="hierarchy_relative">Hierarchy</SelectItem>
                        <SelectItem value="specific_user">Specific User</SelectItem>
                        <SelectItem value="user_group">User Group</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      value={action.roleValue || ""}
                      onChange={(e) => updateAction(action.id, "roleValue", e.target.value)}
                      placeholder="Approver..."
                      className="w-[140px] h-8 text-sm"
                      disabled={isDisabled}
                      data-testid={`input-role-value-${index}`}
                    />
                  </>
                )}
                
                {(action.type === "assign_gl" || action.type === "assign_cost_center" || action.type === "create_exception") && (
                  <Input
                    value={action.value}
                    onChange={(e) => updateAction(action.id, "value", e.target.value)}
                    placeholder={action.type === "assign_gl" ? "GL Code..." : action.type === "assign_cost_center" ? "Cost Center..." : "Exception message..."}
                    className="w-[160px] h-8 text-sm"
                    disabled={isDisabled}
                    data-testid={`input-action-value-${index}`}
                  />
                )}
                
                {!isDisabled && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive shrink-0"
                    onClick={() => removeAction(action.id)}
                    data-testid={`button-remove-action-${index}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
              
              {/* Assign Review To - for Flag for Review (Data Quality) */}
              {action.type === "flag_review" && (
                <div className="ml-4 pl-4 border-l-2 border-muted-foreground/20 space-y-2">
                  <Label className="text-xs text-muted-foreground">Assign Review To</Label>
                  <div className="flex items-center gap-2">
                    <Select
                      value={action.roleType || "user_role"}
                      onValueChange={(v) => updateAction(action.id, "roleType", v)}
                      disabled={isDisabled}
                    >
                      <SelectTrigger className="w-[130px] h-8 text-sm" data-testid={`select-review-role-type-${index}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="user_role">Role</SelectItem>
                        <SelectItem value="specific_user">Specific User</SelectItem>
                        <SelectItem value="user_group">User Group</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select
                      value={action.roleValue || "ap_specialist"}
                      onValueChange={(v) => updateAction(action.id, "roleValue", v)}
                      disabled={isDisabled}
                    >
                      <SelectTrigger className="w-[150px] h-8 text-sm" data-testid={`select-review-role-value-${index}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ap_specialist">AP Specialist</SelectItem>
                        <SelectItem value="ap_manager">AP Manager</SelectItem>
                        <SelectItem value="approver">Approver</SelectItem>
                        <SelectItem value="buyer">Buyer</SelectItem>
                        <SelectItem value="mdm_specialist">MDM Specialist</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
              
              {/* Assign Review To - for Flag for Fraud Review (Variance & Controls) */}
              {action.type === "flag_fraud_review" && (
                <div className="ml-4 pl-4 border-l-2 border-red-300 dark:border-red-700 space-y-2">
                  <Label className="text-xs text-muted-foreground">Assign Review To</Label>
                  <div className="flex items-center gap-2">
                    <Select
                      value={action.roleType || "user_role"}
                      onValueChange={(v) => updateAction(action.id, "roleType", v)}
                      disabled={isDisabled}
                    >
                      <SelectTrigger className="w-[130px] h-8 text-sm" data-testid={`select-fraud-role-type-${index}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="user_role">Role</SelectItem>
                        <SelectItem value="specific_user">Specific User</SelectItem>
                        <SelectItem value="user_group">User Group</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select
                      value={action.roleValue || "ap_manager"}
                      onValueChange={(v) => updateAction(action.id, "roleValue", v)}
                      disabled={isDisabled}
                    >
                      <SelectTrigger className="w-[150px] h-8 text-sm" data-testid={`select-fraud-role-value-${index}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ap_manager">AP Manager</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="approver">Approver</SelectItem>
                        <SelectItem value="ap_specialist">AP Specialist</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
            </div>
          ))}
          
          {actions.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-2">No actions added yet</p>
          )}
        </div>
      </div>
      
      {/* Execution Control */}
      <div className="flex items-center justify-between p-3 bg-muted/30 rounded-md border">
        <div className="space-y-0.5">
          <Label className="text-sm">Stop Execution</Label>
          <p className="text-xs text-muted-foreground">
            {stopProcessing 
              ? "Exit phase immediately after this rule matches"
              : "Continue checking lower priority rules"}
          </p>
        </div>
        <Switch
          checked={stopProcessing}
          onCheckedChange={setStopProcessing}
          disabled={isDisabled}
          data-testid="switch-stop-processing"
        />
      </div>
      
      {/* Action Buttons */}
      {mode !== "view" && (
        <div className="flex gap-2 pt-4">
          {onCancel && (
            <Button variant="outline" onClick={onCancel} className="flex-1" data-testid="button-cancel">
              Cancel
            </Button>
          )}
          <Button onClick={handleSubmit} className="flex-1" disabled={!name.trim()} data-testid="button-save">
            {mode === "create" ? "Create Rule" : "Save Changes"}
          </Button>
        </div>
      )}
    </div>
  );
}
