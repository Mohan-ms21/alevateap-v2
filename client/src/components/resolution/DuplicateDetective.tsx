import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  AlertTriangle,
  CheckCircle,
  XCircle,
  ArrowLeftRight,
  Calendar,
  Building2,
  DollarSign,
  FileText,
  Banknote,
} from "lucide-react";
import type { DuplicateMatch } from "@/components/ExceptionsTable";

interface DuplicateDetectiveProps {
  currentInvoice: {
    invoiceNumber: string;
    vendor: string;
    amount: number;
    invoiceDate: string;
  };
  duplicateMatch: DuplicateMatch;
  onConfirmDuplicate: () => void;
  onMarkAsUnique: () => void;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', { 
    style: 'currency', 
    currency: 'USD',
    minimumFractionDigits: 2 
  }).format(amount);
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

export default function DuplicateDetective({
  currentInvoice,
  duplicateMatch,
  onConfirmDuplicate,
  onMarkAsUnique,
}: DuplicateDetectiveProps) {
  const amountsMatch = currentInvoice.amount === duplicateMatch.amount;
  const vendorsMatch = currentInvoice.vendor === duplicateMatch.vendor;
  const datesMatch = currentInvoice.invoiceDate === duplicateMatch.invoiceDate;
  const matchScore = [amountsMatch, vendorsMatch, datesMatch].filter(Boolean).length;

  return (
    <div className="space-y-4" data-testid="duplicate-detective">
      <div className="flex items-center gap-2 text-sm font-medium">
        <ArrowLeftRight className="h-4 w-4 text-primary" />
        <span>Duplicate Comparison</span>
      </div>

      <div className="flex items-center justify-center p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800" data-testid="duplicate-match-score">
        <AlertTriangle className="h-4 w-4 text-amber-600 mr-2" />
        <span className="text-sm font-medium text-amber-700 dark:text-amber-400" data-testid="text-match-probability">
          {matchScore === 3 ? "High probability duplicate" : matchScore === 2 ? "Possible duplicate" : "Review required"}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Card className="p-4 border-2 border-amber-200 dark:border-amber-700" data-testid="card-current-invoice">
          <div className="flex items-center gap-2 mb-3">
            <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50 dark:bg-amber-950/50">
              This Document
            </Badge>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-start gap-2">
              <FileText className="h-4 w-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground">Document #</p>
                <p className="text-sm font-medium" data-testid="text-current-invoice-number">{currentInvoice.invoiceNumber}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-2">
              <Building2 className="h-4 w-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground">Supplier</p>
                <p className={`text-sm font-medium ${vendorsMatch ? "text-amber-600" : ""}`} data-testid="text-current-vendor">
                  {currentInvoice.vendor}
                  {vendorsMatch && <span className="ml-1.5 text-[10px] bg-amber-100 dark:bg-amber-900/50 px-1 py-0.5 rounded" data-testid="indicator-vendor-match">MATCH</span>}
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground">Document Date</p>
                <p className={`text-sm font-medium ${datesMatch ? "text-amber-600" : ""}`} data-testid="text-current-date">
                  {formatDate(currentInvoice.invoiceDate)}
                  {datesMatch && <span className="ml-1.5 text-[10px] bg-amber-100 dark:bg-amber-900/50 px-1 py-0.5 rounded" data-testid="indicator-date-match">MATCH</span>}
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-2">
              <DollarSign className="h-4 w-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground">Amount</p>
                <p className={`text-sm font-bold ${amountsMatch ? "text-amber-600" : ""}`} data-testid="text-current-amount">
                  {formatCurrency(currentInvoice.amount)}
                  {amountsMatch && <span className="ml-1.5 text-[10px] bg-amber-100 dark:bg-amber-900/50 px-1 py-0.5 rounded" data-testid="indicator-amount-match">MATCH</span>}
                </p>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-4 border-2 border-green-200 dark:border-green-700" data-testid="card-existing-invoice">
          <div className="flex items-center gap-2 mb-3">
            <Badge variant="outline" className="text-green-600 border-green-300 bg-green-50 dark:bg-green-950/50">
              Existing Document
            </Badge>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-start gap-2">
              <FileText className="h-4 w-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground">Document #</p>
                <p className="text-sm font-medium" data-testid="text-existing-invoice-number">{duplicateMatch.invoiceNumber}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-2">
              <Building2 className="h-4 w-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground">Supplier</p>
                <p className="text-sm font-medium" data-testid="text-existing-vendor">{duplicateMatch.vendor}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground">Document Date</p>
                <p className="text-sm font-medium" data-testid="text-existing-date">{formatDate(duplicateMatch.invoiceDate)}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-2">
              <DollarSign className="h-4 w-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground">Amount</p>
                <p className="text-sm font-bold" data-testid="text-existing-amount">{formatCurrency(duplicateMatch.amount)}</p>
              </div>
            </div>

            <Separator />
            
            <div className="flex items-start gap-2">
              <Banknote className="h-4 w-4 text-green-600 mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground">Status</p>
                <div className="flex items-center gap-1.5">
                  <Badge variant="secondary" className="text-[10px]" data-testid="badge-existing-status">
                    {duplicateMatch.status}
                  </Badge>
                  {duplicateMatch.paidDate && (
                    <span className="text-xs text-muted-foreground" data-testid="text-existing-paid-date">
                      on {formatDate(duplicateMatch.paidDate)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-2">
        <Button
          variant="outline"
          onClick={onMarkAsUnique}
          data-testid="button-mark-unique"
        >
          <CheckCircle className="h-4 w-4 mr-2" />
          Mark as Unique
        </Button>
        <Button
          variant="destructive"
          onClick={onConfirmDuplicate}
          data-testid="button-confirm-duplicate"
        >
          <XCircle className="h-4 w-4 mr-2" />
          Confirm Duplicate
        </Button>
      </div>
      
      <p className="text-xs text-muted-foreground text-center" data-testid="text-duplicate-warning">
        Confirming as duplicate will reject this document and mark it as cancelled.
      </p>
    </div>
  );
}
