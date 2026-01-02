import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Sparkles, Edit, Trash2, TrendingUp, Lock, GripVertical } from "lucide-react";

interface BusinessRuleCardProps {
  name: string;
  description: string;
  ruleType: string;
  isActive: boolean;
  aiGenerated?: boolean;
  priority?: number;
  isSystemRule?: boolean;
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
    return { label: "High", className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800" };
  } else if (priority <= 50) {
    return { label: "Medium", className: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800" };
  } else {
    return { label: "Low", className: "bg-slate-100 text-slate-600 dark:bg-slate-800/50 dark:text-slate-400 border-slate-200 dark:border-slate-700" };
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
  performance,
  onToggle,
  onEdit,
  onDelete,
  showDragHandle = false
}: BusinessRuleCardProps) {
  const priorityBadge = priority !== undefined ? getPriorityBadge(priority) : null;
  
  return (
    <Card 
      className={isSystemRule ? "bg-muted/40 border-dashed" : ""}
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
              <Badge variant="secondary" className="text-xs">{ruleType}</Badge>
              {priorityBadge && (
                <Badge variant="outline" className={`text-xs ${priorityBadge.className}`}>
                  Priority: {priority} ({priorityBadge.label})
                </Badge>
              )}
              {isSystemRule && (
                <Badge variant="outline" className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                  System
                </Badge>
              )}
            </div>
          </div>
          <Switch 
            checked={isActive} 
            onCheckedChange={onToggle}
            data-testid="switch-rule-active"
          />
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
      <CardFooter className="flex gap-2 border-t pt-3">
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
      </CardFooter>
    </Card>
  );
}
