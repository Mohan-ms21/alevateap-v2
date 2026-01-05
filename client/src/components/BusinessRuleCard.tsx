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
const ruleTypeConfig: Record<string, { label: string; color: string }> = {
  "auto_approval": { 
    label: "Auto-Approval", 
    color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" 
  },
  "exception": { 
    label: "Exception Rule", 
    color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" 
  },
  "routing": { 
    label: "Routing Rule", 
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" 
  },
  "gl_coding": { 
    label: "GL Coding", 
    color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" 
  },
  "validation": { 
    label: "Validation", 
    color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" 
  },
  "matching": { 
    label: "Matching", 
    color: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400" 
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
  showDragHandle?: boolean;
}

function getPriorityBadge(priority: number) {
  if (priority <= 20) {
    // High Priority: Orange (#ff2900 from Status Colors palette) - distinct from red Validation tags
    return { label: "High", className: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200 dark:border-orange-800" };
  } else if (priority <= 50) {
    // Medium Priority: Amber/Yellow (#ffc600 from Status Colors palette)
    return { label: "Medium", className: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800" };
  } else {
    // Low Priority: Teal (#0499a9 from Data Visualization palette) - distinct from grey System tags
    return { label: "Low", className: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400 border-teal-200 dark:border-teal-800" };
  }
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
  showDragHandle = false
}: BusinessRuleCardProps) {
  const priorityBadge = priority !== undefined ? getPriorityBadge(priority) : null;
  const typeConfig = ruleTypeConfig[ruleType.toLowerCase()];
  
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
  
  return (
    <Card 
      className={isSystemRule ? "bg-[#F9FAFB] dark:bg-slate-900/50 border-dashed" : ""}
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
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${typeConfig?.color || 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>
                {typeConfig?.label || ruleType}
              </span>
              {priorityBadge && (
                <Badge variant="outline" className={`text-xs ${priorityBadge.className}`}>
                  Priority: {priority}
                </Badge>
              )}
              {isSystemRule && (
                <Badge variant="outline" className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                  System
                </Badge>
              )}
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            {renderScopeBadge()}
            <Switch 
              checked={isActive} 
              onCheckedChange={onToggle}
              data-testid="switch-rule-active"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 pt-0">
        <p className="text-sm text-muted-foreground">{description}</p>
        
        {performance && (
          <div className="bg-accent/50 rounded-md p-2.5 space-y-1.5">
            <div className="flex items-center gap-2 text-sm">
              <TrendingUp className="h-4 w-4 text-green-600" />
              <span className="font-medium">{performance.invoicesProcessed} invoices</span>
              <span className="text-muted-foreground">processed automatically</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Estimated time saved: {performance.timesSaved}
            </p>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex items-center gap-2 border-t pt-3">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={onEdit}
          data-testid="button-edit-rule"
        >
          <Edit className="h-4 w-4 mr-1" />
          Edit
        </Button>
        {!isSystemRule && (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onDelete}
            data-testid="button-delete-rule"
          >
            <Trash2 className="h-4 w-4 mr-1" />
            Delete
          </Button>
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
