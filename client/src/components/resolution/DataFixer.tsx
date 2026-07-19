import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertCircle,
  Calendar,
  Hash,
  Scale,
  ArrowRight,
  CheckCircle,
} from "lucide-react";

type IssueType = "Zero Value" | "Date Logic Error" | "Date Out of Range" | "UOM Mismatch";

interface DataFixerProps {
  issueType: IssueType;
  problematicValue: string;
  onUpdate: (correctedValue: string) => void;
}

function getIssueDetails(issueType: IssueType) {
  switch (issueType) {
    case "Zero Value":
      return {
        icon: Hash,
        title: "Zero Amount Detected",
        description: "Document total is zero or negative, which is not allowed.",
        inputType: "number",
        inputLabel: "Correct Amount",
        inputPlaceholder: "Enter correct amount...",
        evidenceLabel: "Current Value",
      };
    case "Date Logic Error":
    case "Date Out of Range":
      return {
        icon: Calendar,
        title: "Date Out of Range",
        description: "Document date falls outside the allowed posting range (future date or closed period).",
        inputType: "date",
        inputLabel: "Correct Date",
        inputPlaceholder: "",
        evidenceLabel: "Document Date",
      };
    case "UOM Mismatch":
      return {
        icon: Scale,
        title: "Unit of Measure Mismatch",
        description: "Document UOM doesn't match the PO or contract specification.",
        inputType: "text",
        inputLabel: "Correct UOM",
        inputPlaceholder: "e.g., EA, BOX, CASE...",
        evidenceLabel: "Current UOM",
      };
    default:
      return {
        icon: AlertCircle,
        title: "Data Issue",
        description: "This field contains an invalid value.",
        inputType: "text",
        inputLabel: "Correct Value",
        inputPlaceholder: "Enter correct value...",
        evidenceLabel: "Current Value",
      };
  }
}

function formatProblematicValue(issueType: IssueType, value: string): string {
  if (issueType === "Date Logic Error") {
    try {
      return new Date(value).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return value;
    }
  }
  if (issueType === "Zero Value") {
    const num = parseFloat(value);
    if (!isNaN(num)) {
      return new Intl.NumberFormat('en-US', { 
        style: 'currency', 
        currency: 'USD' 
      }).format(num);
    }
  }
  return value;
}

export default function DataFixer({
  issueType,
  problematicValue,
  onUpdate,
}: DataFixerProps) {
  const [correctedValue, setCorrectedValue] = useState("");
  const [isValid, setIsValid] = useState(false);
  
  const details = getIssueDetails(issueType);
  const Icon = details.icon;

  const handleChange = (value: string) => {
    setCorrectedValue(value);
    
    if (issueType === "Zero Value") {
      const num = parseFloat(value);
      setIsValid(!isNaN(num) && num > 0);
    } else if (issueType === "Date Logic Error") {
      const date = new Date(value);
      const today = new Date();
      setIsValid(date <= today && !isNaN(date.getTime()));
    } else {
      setIsValid(value.trim().length > 0);
    }
  };

  const getDateConstraints = () => {
    if (issueType === "Date Logic Error") {
      const today = new Date().toISOString().split('T')[0];
      return { max: today };
    }
    return {};
  };

  return (
    <div className="space-y-4" data-testid="data-fixer">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Icon className="h-4 w-4 text-primary" />
        <span>{details.title}</span>
      </div>

      <Card className="p-4 border-red-200 dark:border-red-800 bg-red-50/50 dark:bg-red-950/20" data-testid="card-evidence">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-red-700 dark:text-red-400" data-testid="text-issue-description">
              {details.description}
            </p>
            <div className="mt-3 flex items-center gap-2">
              <Badge variant="outline" className="text-red-600 border-red-300 bg-white dark:bg-red-950/50 font-mono" data-testid="badge-problematic-value">
                {details.evidenceLabel}: {formatProblematicValue(issueType, problematicValue)}
              </Badge>
            </div>
          </div>
        </div>
      </Card>

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="h-px flex-1 bg-border" />
          <ArrowRight className="h-4 w-4 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">Provide Correction</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="correction-input">{details.inputLabel}</Label>
          <div className="relative">
            <Input
              id="correction-input"
              type={details.inputType}
              value={correctedValue}
              onChange={(e) => handleChange(e.target.value)}
              placeholder={details.inputPlaceholder}
              className={`pr-10 ${isValid ? "border-green-400 focus-visible:ring-green-400" : ""}`}
              data-testid="input-correction"
              {...getDateConstraints()}
            />
            {isValid && (
              <CheckCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-green-500" />
            )}
          </div>
          {issueType === "Date Logic Error" && (
            <p className="text-xs text-muted-foreground" data-testid="text-helper-date">
              Date must be today or in the past
            </p>
          )}
          {issueType === "Zero Value" && (
            <p className="text-xs text-muted-foreground" data-testid="text-helper-amount">
              Amount must be greater than zero
            </p>
          )}
        </div>
      </div>

      {isValid && (
        <Card className="p-3 border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-950/20" data-testid="card-ready-to-update">
          <div className="flex items-center gap-2 text-sm text-green-700 dark:text-green-400">
            <CheckCircle className="h-4 w-4" />
            <span>Ready to update: <strong data-testid="text-corrected-value">{correctedValue}</strong></span>
          </div>
        </Card>
      )}

      <Button
        onClick={() => onUpdate(correctedValue)}
        disabled={!isValid}
        className="w-full"
        data-testid="button-update-reprocess"
      >
        Update & Reprocess
      </Button>
    </div>
  );
}
