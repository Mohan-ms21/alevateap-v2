import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Sparkles, Edit, Trash2, TrendingUp, Lock, GripVertical, Octagon, Globe, Building2, DollarSign, Percent, Shield, GitBranch, Link2, CheckCircle } from "lucide-react";

interface EntityScope {
  type: "global" | "specific";
  companyCodes: string[];
  erpSystems?: string[];
}

interface MatchingSettings {
  toleranceType: "amount" | "percentage";
  toleranceValue: number;
  allowPartialMatch: boolean;
  requireReceiptMatch: boolean;
}

interface AutoApprovalSettings {
  maxAutoApprovalAmount: number;
  auditSamplingRate: number;
  postingStrategy: "post_immediately" | "wait_for_due_date";
  holdDaysBuffer: number;
  sendDigestEmail: boolean;
  digestEmailRecipient: string;
}

interface CodingSettings {
  invoiceType: "non_po" | "po_only" | "all";
  overwriteExistingValues: boolean;
  splitAllocations: boolean;
  defaultCostCenter: string;
}

interface RoutingSettings {
  approvalStrategy: "direct" | "chain_of_command";
  routingMode: "sequential" | "parallel";
  skipIfAutoApproved: boolean;
}

interface DataQualitySettings {
  validationStrictness: "block" | "warn";
  createException: boolean;
}

interface RuleSpecializedSettings {
  matching?: MatchingSettings;
  autoApproval?: AutoApprovalSettings;
  coding?: CodingSettings;
  routing?: RoutingSettings;
  dataQuality?: DataQualitySettings;
}

// Rule type color configuration matching List View
const ruleTypeConfig: Record<string, { label: string; color: string; phase: number }> = {
  "auto_approval": { 
    label: "Auto-Approval", 
    color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    phase: 5
  },
  "exception": { 
    label: "Variance & Controls", 
    color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    phase: 4
  },
  "routing": { 
    label: "Routing Rule", 
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    phase: 6
  },
  "gl_coding": { 
    label: "GL Coding", 
    color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    phase: 3
  },
  "coding_allocation": { 
    label: "Coding & Allocation", 
    color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    phase: 3
  },
  "validation": { 
    label: "Data Quality", 
    color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    phase: 1
  },
  "matching": { 
    label: "Matching", 
    color: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400",
    phase: 2
  },
};

interface BusinessRuleCardProps {
  name: string;
  description: string;
  ruleType: string;
  isActive: boolean;
  aiGenerated?: boolean;
  priority?: number;
  isSystemRule?: boolean;
  stopProcessing?: boolean;
  scope?: EntityScope;
  isInherited?: boolean;
  specializedSettings?: RuleSpecializedSettings;
  performance?: {
    invoicesProcessed: number;
    timesSaved: string;
  };
  onToggle?: (active: boolean) => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onView?: () => void;
  showDragHandle?: boolean;
  hidePhase?: boolean;
  executionOrder?: number;
  dragHandleProps?: Record<string, any>;
  dragDisabled?: boolean;
  dragDisabledReason?: string;
}


export default function BusinessRuleCard({
  name,
  description,
  ruleType,
  isActive,
  aiGenerated = false,
  priority,
  isSystemRule = false,
  stopProcessing = false,
  scope,
  isInherited = false,
  specializedSettings,
  performance,
  onToggle,
  onEdit,
  onDelete,
  onView,
  showDragHandle = false,
  hidePhase = false,
  executionOrder,
  dragHandleProps,
  dragDisabled = false,
  dragDisabledReason
}: BusinessRuleCardProps) {
  const typeConfig = ruleTypeConfig[ruleType.toLowerCase()] || ruleTypeConfig[ruleType];
  
  const isGlobal = !scope || scope.type === "global";
  const entityCount = scope?.companyCodes?.length || 0;
  
  const renderScopeBadge = () => {
    if (isGlobal) {
      return (
        <div className="flex items-center gap-1">
          {isInherited && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Lock className="h-3 w-3 text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">This is a Global rule. It cannot be edited at the Local level.</p>
              </TooltipContent>
            </Tooltip>
          )}
          <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
            <Globe className="h-3 w-3" />
            Global
          </span>
        </div>
      );
    } else if (entityCount === 1) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400">
          <Building2 className="h-3 w-3" />
          {scope.companyCodes[0]}
        </span>
      );
    } else {
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 cursor-help">
              <Building2 className="h-3 w-3" />
              {entityCount} Entities
            </span>
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-xs">{scope.companyCodes.join(", ")}</p>
          </TooltipContent>
        </Tooltip>
      );
    }
  };
  
  const handleCardClick = (e: React.MouseEvent) => {
    if (onView) {
      onView();
    }
  };
  
  const stopProp = (e: React.MouseEvent) => {
    e.stopPropagation();
  };
  
  const renderSpecializedSettingsSummary = () => {
    if (!specializedSettings) return null;
    
    const ruleTypeLower = ruleType.toLowerCase();
    
    if (ruleTypeLower === "matching" && specializedSettings.matching) {
      const s = specializedSettings.matching;
      return (
        <div className="flex flex-wrap items-center gap-1.5 mt-2">
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs bg-cyan-50 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-300">
            <Link2 className="h-3 w-3" />
            {s.toleranceValue}{s.toleranceType === "percentage" ? "%" : "$"} tolerance
          </span>
          {s.requireReceiptMatch && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs bg-cyan-50 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-300">
              Receipt Required
            </span>
          )}
          {s.allowPartialMatch && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs bg-cyan-50 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-300">
              Partial OK
            </span>
          )}
        </div>
      );
    }
    
    if (ruleTypeLower === "auto_approval" && specializedSettings.autoApproval) {
      const s = specializedSettings.autoApproval;
      return (
        <div className="flex flex-wrap items-center gap-1.5 mt-2">
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-300">
            <CheckCircle className="h-3 w-3" />
            Cap: ${s.maxAutoApprovalAmount.toLocaleString()}
          </span>
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-300">
            {s.auditSamplingRate}% audit
          </span>
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-300">
            {s.postingStrategy === "wait_for_due_date" ? "Post on Due Date" : "Post Immediately"}
          </span>
        </div>
      );
    }
    
    if (ruleTypeLower === "coding_allocation" && specializedSettings.coding) {
      const s = specializedSettings.coding;
      const invoiceLabel = s.invoiceType === "non_po" ? "Non-PO" : s.invoiceType === "po_only" ? "PO Only" : "All";
      return (
        <div className="flex flex-wrap items-center gap-1.5 mt-2">
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300">
            <DollarSign className="h-3 w-3" />
            {invoiceLabel} Invoices
          </span>
          {s.overwriteExistingValues && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300">
              Overwrite
            </span>
          )}
          {s.defaultCostCenter && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300">
              CC: {s.defaultCostCenter}
            </span>
          )}
        </div>
      );
    }
    
    if (ruleTypeLower === "routing" && specializedSettings.routing) {
      const s = specializedSettings.routing;
      return (
        <div className="flex flex-wrap items-center gap-1.5 mt-2">
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300">
            <GitBranch className="h-3 w-3" />
            {s.approvalStrategy === "chain_of_command" ? "Chain of Command" : "Direct"}
          </span>
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300">
            {s.routingMode === "parallel" ? "Parallel" : "Sequential"}
          </span>
          {s.skipIfAutoApproved && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300">
              Skip if Auto-Approved
            </span>
          )}
        </div>
      );
    }
    
    if (ruleTypeLower === "validation" && specializedSettings.dataQuality) {
      const s = specializedSettings.dataQuality;
      return (
        <div className="flex flex-wrap items-center gap-1.5 mt-2">
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300">
            <Shield className="h-3 w-3" />
            {s.validationStrictness === "block" ? "Block Processing" : "Warn Only"}
          </span>
          {s.createException && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300">
              Create Exception
            </span>
          )}
        </div>
      );
    }
    
    return null;
  };
  
  return (
    <Card 
      className={`cursor-pointer transition-colors hover:bg-muted/50 ${isSystemRule ? "bg-gray-50 dark:bg-slate-900/50 border-gray-200 dark:border-gray-700" : ""}`}
      onClick={handleCardClick}
      data-testid={`card-rule-${name.toLowerCase().replace(/\s+/g, '-')}`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1.5">
              {showDragHandle && (
                dragDisabled ? (
                  dragDisabledReason ? (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span
                          className="cursor-not-allowed shrink-0"
                          onClick={(e) => e.stopPropagation()}
                          data-testid={`drag-handle-card-disabled-${name.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                          <GripVertical className="h-4 w-4 text-muted-foreground/30" />
                        </span>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="text-xs">{dragDisabledReason}</p>
                      </TooltipContent>
                    </Tooltip>
                  ) : (
                    <span className="shrink-0" onClick={(e) => e.stopPropagation()}>
                      <GripVertical className="h-4 w-4 text-muted-foreground/30" />
                    </span>
                  )
                ) : (
                  <button
                    type="button"
                    {...dragHandleProps}
                    onClick={(e) => e.stopPropagation()}
                    className="cursor-grab active:cursor-grabbing touch-none shrink-0"
                    data-testid={`drag-handle-card-${name.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <GripVertical className="h-4 w-4 text-muted-foreground hover:text-foreground transition-colors" />
                  </button>
                )
              )}
              {executionOrder !== undefined && (
                <span
                  className="inline-flex items-center justify-center h-5 min-w-[1.25rem] px-1.5 rounded-full bg-muted text-xs font-semibold shrink-0"
                  data-testid={`text-execution-order-${name.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {executionOrder}
                </span>
              )}
              <CardTitle className="text-base flex items-center gap-2">
                {name}
                {isSystemRule && (
                  <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                )}
              </CardTitle>
              {aiGenerated && (
                <Badge variant="outline" className="gap-1">
                  <Sparkles className="h-3 w-3" />
                  AI
                </Badge>
              )}
            </div>
            {!hidePhase && (
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="outline" className="text-xs">
                  Phase {typeConfig?.phase || 5}
                </Badge>
                <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${typeConfig?.color || 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>
                  {typeConfig?.label || ruleType}
                </span>
                {isSystemRule && (
                  <Badge variant="outline" className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                    System
                  </Badge>
                )}
              </div>
            )}
          </div>
          <div className="flex flex-col items-end gap-2">
            {renderScopeBadge()}
            <div onClick={stopProp}>
              <Switch 
                checked={isActive} 
                onCheckedChange={onToggle}
                data-testid="switch-rule-active"
              />
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 pt-0">
        <p className="text-sm text-muted-foreground">{description}</p>
        
        {renderSpecializedSettingsSummary()}
        
        {performance && (
          <div className="bg-accent/50 rounded-lg p-3 space-y-2">
            {/* Main metrics - larger and more prominent */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-md bg-green-100 dark:bg-green-900/40">
                  <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <div className="text-lg font-semibold">{performance.invoicesProcessed.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">Invoices Processed</div>
                </div>
              </div>
              {/* Mini sparkline visualization - 30-day trend */}
              <div className="flex flex-col items-end gap-0.5">
                <div className="flex items-end gap-0.5 h-6">
                  {/* Generate pseudo-random sparkline bars based on invoice count */}
                  {[...Array(7)].map((_, i) => {
                    const baseHeight = Math.min(24, Math.max(6, (performance.invoicesProcessed / 50) + (i * 2)));
                    const variation = (i % 3 === 0 ? 0.7 : i % 2 === 0 ? 1.1 : 0.9);
                    const height = Math.round(baseHeight * variation);
                    return (
                      <div 
                        key={i} 
                        className="w-1.5 rounded-sm bg-green-500/70 dark:bg-green-400/60"
                        style={{ height: `${height}px` }}
                      />
                    );
                  })}
                </div>
                <span className="text-xs text-muted-foreground">Last 30 days</span>
              </div>
            </div>
            {/* Secondary metrics */}
            <div className="flex items-center justify-between pt-1 border-t border-border/50">
              <span className="text-xs text-muted-foreground">Time saved:</span>
              <span className="text-xs font-medium text-green-600 dark:text-green-400">{performance.timesSaved}</span>
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex items-center gap-2 border-t pt-3">
        {isSystemRule ? (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={(e) => { stopProp(e); onView?.(); }}
            className="text-slate-600 dark:text-slate-400"
            data-testid="button-view-rule"
          >
            <Lock className="h-4 w-4 mr-1" />
            View
          </Button>
        ) : (
          <>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={(e) => { stopProp(e); onEdit?.(); }}
              data-testid="button-edit-rule"
            >
              <Edit className="h-4 w-4 mr-1" />
              Edit
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={(e) => { stopProp(e); onDelete?.(); }}
              data-testid="button-delete-rule"
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Delete
            </Button>
          </>
        )}
        {stopProcessing && (
          <>
            <div className="flex-1" />
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1.5 text-red-600 dark:text-red-400">
                  <Octagon className="h-4 w-4" />
                  <span className="text-xs font-medium">Stops Execution</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>No lower priority rules will run if this triggers</p>
              </TooltipContent>
            </Tooltip>
          </>
        )}
      </CardFooter>
    </Card>
  );
}
