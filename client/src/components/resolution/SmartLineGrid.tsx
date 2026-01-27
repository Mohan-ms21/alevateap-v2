import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FileText, Copy, CheckCircle } from "lucide-react";
import type { InvoiceLine } from "@/components/ExceptionsTable";

interface SmartLineGridProps {
  issueType: "Missing GL Account" | "Missing Cost Center";
  affectedLines: InvoiceLine[];
  onLineUpdate: (lineNumber: number, field: string, value: string) => void;
  onApplyToAll: (field: string, value: string) => void;
}

const GL_ACCOUNTS = [
  { code: "6100-100", name: "Office Supplies" },
  { code: "6200-200", name: "IT Equipment" },
  { code: "6300-300", name: "Professional Services" },
  { code: "6400-400", name: "Marketing Expenses" },
  { code: "6500-500", name: "Travel & Entertainment" },
  { code: "6600-600", name: "Utilities" },
];

const COST_CENTERS = [
  { code: "CC-1000", name: "Corporate HQ" },
  { code: "CC-2000", name: "Engineering" },
  { code: "CC-3000", name: "Sales & Marketing" },
  { code: "CC-4000", name: "Operations" },
  { code: "CC-5000", name: "Finance" },
  { code: "CC-6000", name: "Human Resources" },
];

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', { 
    style: 'currency', 
    currency: 'USD',
    minimumFractionDigits: 2 
  }).format(amount);
}

export default function SmartLineGrid({ 
  issueType, 
  affectedLines, 
  onLineUpdate, 
  onApplyToAll 
}: SmartLineGridProps) {
  const [lineValues, setLineValues] = useState<Record<number, string>>({});
  const [appliedToAll, setAppliedToAll] = useState(false);
  
  const isGLAccount = issueType === "Missing GL Account";
  const options = isGLAccount ? GL_ACCOUNTS : COST_CENTERS;
  const fieldLabel = isGLAccount ? "GL Account" : "Cost Center";
  const fieldKey = isGLAccount ? "glAccount" : "costCenter";

  const handleValueChange = (lineNumber: number, value: string) => {
    setLineValues(prev => ({ ...prev, [lineNumber]: value }));
    onLineUpdate(lineNumber, fieldKey, value);
  };

  const handleApplyToAll = () => {
    const firstValue = lineValues[affectedLines[0]?.lineNumber];
    if (!firstValue) return;
    
    const newValues: Record<number, string> = {};
    affectedLines.forEach(line => {
      newValues[line.lineNumber] = firstValue;
      onLineUpdate(line.lineNumber, fieldKey, firstValue);
    });
    setLineValues(newValues);
    setAppliedToAll(true);
    onApplyToAll(fieldKey, firstValue);
  };

  const firstLineHasValue = !!lineValues[affectedLines[0]?.lineNumber];
  const allLinesHaveValue = affectedLines.every(line => !!lineValues[line.lineNumber]);

  return (
    <div className="space-y-4" data-testid="smart-line-grid">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium">
          <FileText className="h-4 w-4 text-primary" />
          <span>Assign {fieldLabel} to Lines</span>
        </div>
        {affectedLines.length > 1 && firstLineHasValue && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleApplyToAll}
            data-testid="button-apply-to-all"
          >
            <Copy className="h-3 w-3 mr-1" />
            Apply to All
          </Button>
        )}
      </div>

      {appliedToAll && (
        <div className="flex items-center gap-2 p-2 text-xs bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-md text-green-700 dark:text-green-400" data-testid="banner-applied-to-all">
          <CheckCircle className="h-3.5 w-3.5" />
          <span data-testid="text-applied-count">Applied to all {affectedLines.length} lines</span>
        </div>
      )}

      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="w-[60px] text-xs">Line #</TableHead>
              <TableHead className="text-xs">Description</TableHead>
              <TableHead className="w-[100px] text-xs text-right">Amount</TableHead>
              <TableHead className="w-[180px] text-xs">{fieldLabel}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {affectedLines.map((line) => (
              <TableRow key={line.lineNumber} data-testid={`line-row-${line.lineNumber}`}>
                <TableCell className="font-mono text-xs text-muted-foreground" data-testid={`line-number-${line.lineNumber}`}>
                  {line.lineNumber}
                </TableCell>
                <TableCell className="text-sm" data-testid={`line-description-${line.lineNumber}`}>{line.description}</TableCell>
                <TableCell className="text-sm text-right font-medium" data-testid={`line-amount-${line.lineNumber}`}>
                  {formatCurrency(line.amount)}
                </TableCell>
                <TableCell>
                  <Select 
                    value={lineValues[line.lineNumber] || ""} 
                    onValueChange={(v) => handleValueChange(line.lineNumber, v)}
                  >
                    <SelectTrigger 
                      className="text-xs" 
                      data-testid={`select-line-${line.lineNumber}-${fieldKey}`}
                    >
                      <SelectValue placeholder={`Select...`} />
                    </SelectTrigger>
                    <SelectContent>
                      {options.map((opt) => (
                        <SelectItem key={opt.code} value={opt.code}>
                          <span className="font-mono text-xs">{opt.code}</span>
                          <span className="ml-1.5 text-muted-foreground text-xs">- {opt.name}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <div className="flex items-center justify-between text-xs text-muted-foreground" data-testid="line-summary">
        <span data-testid="text-lines-required">{affectedLines.length} lines require {fieldLabel.toLowerCase()}</span>
        <span className={allLinesHaveValue ? "text-green-600" : ""} data-testid="text-lines-assigned">
          {Object.keys(lineValues).filter(k => lineValues[Number(k)]).length} of {affectedLines.length} assigned
        </span>
      </div>
    </div>
  );
}
