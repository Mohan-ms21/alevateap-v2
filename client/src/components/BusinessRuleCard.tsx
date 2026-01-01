import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Sparkles, Edit, Trash2, TrendingUp } from "lucide-react";

interface BusinessRuleCardProps {
  name: string;
  description: string;
  ruleType: string;
  isActive: boolean;
  aiGenerated?: boolean;
  performance?: {
    invoicesProcessed: number;
    timesSaved: string;
  };
  onToggle?: (active: boolean) => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export default function BusinessRuleCard({
  name,
  description,
  ruleType,
  isActive,
  aiGenerated = false,
  performance,
  onToggle,
  onEdit,
  onDelete
}: BusinessRuleCardProps) {
  return (
    <Card data-testid={`card-rule-${name.toLowerCase().replace(/\s+/g, '-')}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1.5">
              <CardTitle className="text-base">{name}</CardTitle>
              {aiGenerated && (
                <Badge variant="outline" className="gap-1">
                  <Sparkles className="h-3 w-3" />
                  AI
                </Badge>
              )}
            </div>
            <Badge variant="secondary" className="text-xs">{ruleType}</Badge>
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
          <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 rounded-md p-2.5 space-y-1.5">
            <div className="flex items-center gap-2 text-sm">
              <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span className="font-medium text-emerald-900 dark:text-emerald-100">{performance.invoicesProcessed} invoices</span>
              <span className="text-emerald-700 dark:text-emerald-300">processed automatically</span>
            </div>
            <p className="text-xs text-emerald-600 dark:text-emerald-400">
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
        <Button 
          variant="outline" 
          size="sm" 
          onClick={onDelete}
          data-testid="button-delete-rule"
        >
          <Trash2 className="h-4 w-4 mr-1" />
          Delete
        </Button>
      </CardFooter>
    </Card>
  );
}
