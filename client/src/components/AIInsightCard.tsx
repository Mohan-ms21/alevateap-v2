import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, TrendingUp, AlertTriangle, Lightbulb, Check, X } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useState } from "react";

interface AIInsightCardProps {
  title: string;
  description: string;
  recommendation?: string;
  confidence: number;
  category: "optimization" | "prediction" | "fraud" | "recommendation";
  impact?: string;
  onAccept?: () => void;
  onReject?: () => void;
}

const categoryConfig = {
  optimization: { icon: TrendingUp, color: "text-chart-2" },
  prediction: { icon: Sparkles, color: "text-chart-3" },
  fraud: { icon: AlertTriangle, color: "text-destructive" },
  recommendation: { icon: Lightbulb, color: "text-chart-4" },
};

export default function AIInsightCard({ 
  title, 
  description, 
  recommendation, 
  confidence, 
  category,
  impact,
  onAccept,
  onReject
}: AIInsightCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const config = categoryConfig[category];
  const Icon = config.icon;

  return (
    <Card className="border-l-4 border-l-primary" data-testid={`card-ai-insight-${category}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-2.5">
            <Icon className={`h-4 w-4 mt-0.5 ${config.color}`} />
            <div className="flex-1">
              <CardTitle className="text-base font-medium">{title}</CardTitle>
              <div className="flex items-center gap-2 mt-1.5">
                <Badge variant="outline" className="text-xs">
                  <Sparkles className="h-3 w-3 mr-1" />
                  AI
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {confidence}% confidence
                </span>
              </div>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2.5 pt-0">
        <p className="text-sm text-foreground">{description}</p>
        
        {impact && (
          <div className="bg-accent/50 rounded-md p-2.5">
            <p className="text-xs font-medium text-accent-foreground mb-1">Expected Impact</p>
            <p className="text-sm">{impact}</p>
          </div>
        )}

        {recommendation && (
          <Collapsible open={isOpen} onOpenChange={setIsOpen}>
            <CollapsibleTrigger className="flex items-center gap-2 text-sm text-primary hover:underline" data-testid="button-show-recommendation">
              {isOpen ? "Hide" : "Show"} AI Reasoning
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2">
              <div className="bg-muted rounded-md p-2.5">
                <p className="text-sm">{recommendation}</p>
              </div>
            </CollapsibleContent>
          </Collapsible>
        )}
      </CardContent>
      {(onAccept || onReject) && (
        <CardFooter className="flex gap-2 border-t pt-3">
          {onAccept && (
            <Button size="sm" onClick={onAccept} data-testid="button-accept-insight">
              <Check className="h-4 w-4 mr-1" />
              Accept
            </Button>
          )}
          {onReject && (
            <Button size="sm" variant="outline" onClick={onReject} data-testid="button-reject-insight">
              <X className="h-4 w-4 mr-1" />
              Dismiss
            </Button>
          )}
        </CardFooter>
      )}
    </Card>
  );
}
