import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Sparkles, Edit, Trash2, TrendingUp, Lock, GripVertical, Octagon, Globe, Building2 } from "lucide-react";

interface EntityScope {
  type: "global" | "specific";
  companyCodes: string[];
  erpSystems?: string[];
}

// Rule type color configuration matching List View
const ruleTypeConfig: Record<string, { label: string; color: string; phase: number }> = {
  "auto_approval": { 
    label: "Auto-Approval", 
    color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    phase: 5
  },
  "exception": { 
    label: "Exception Rule", 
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
  performance,
  onToggle,
  onEdit,
  onDelete,
  onView,
  showDragHandle = false,
  hidePhase = false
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
                <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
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
