import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertTriangle,
  DollarSign,
  Building2,
  FileText,
  Link2,
  Mail,
  CheckCircle,
  ArrowRightLeft,
  CreditCard,
  Receipt,
  Search,
  Package,
} from "lucide-react";
import type { Exception } from "@/components/ExceptionsTable";
import type { StatusContext } from "@/types/invoice";
import SmartLineGrid from "./SmartLineGrid";
import DuplicateDetective from "./DuplicateDetective";
import DataFixer from "./DataFixer";

interface ResolutionDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  exception: Exception | null;
  onResolve?: (exceptionId: string, resolution: string) => void;
}

type IssueCategory = "coding" | "variance" | "missing_document" | "posting" | "duplicate" | "data_integrity" | "other";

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

const RULE_NAME_BY_TYPE: Partial<Record<StatusContext, string>> = {
  "Price Variance": "Price Review",
  "Quantity Variance": "Quantity Review",
  "Tax Variance": "Tax Review",
  "Missing PO": "PO Validation",
  "Missing Header PO Reference": "PO Validation",
  "Missing GL Account": "GL Coding Review",
  "Missing Cost Center": "Cost Center Review",
  "Missing Tax Code": "Tax Code Review",
  "Missing Contract": "Contract Validation",
  "Missing Goods Receipt": "GR Validation",
  "Awaiting GR": "GR Validation",
  "Duplicate Detected": "Duplicate Detection",
  "Date Out of Range": "Date Review",
  "Date Logic Error": "Date Review",
  "Period Closed": "Posting Validation",
  "Supplier Blocked": "Supplier Validation",
  "Account Locked": "Account Validation",
  "UOM Mismatch": "UOM Validation",
  "Missing Required Field": "Data Completeness",
  "Missing Mandatory Data": "Data Completeness",
};

function getIssueCategory(issueType: StatusContext): IssueCategory {
  const codingIssues: StatusContext[] = ["Missing GL Account", "Missing Cost Center", "Missing Tax Code"];
  const varianceIssues: StatusContext[] = ["Price Variance", "Quantity Variance", "Tax Variance"];
  const missingDocIssues: StatusContext[] = ["Missing PO", "Missing Header PO Reference", "Missing Goods Receipt", "Missing Contract"];
  const postingIssues: StatusContext[] = ["Period Closed", "Supplier Blocked", "Account Locked"];
  const duplicateIssues: StatusContext[] = ["Duplicate Detected"];
  const dataIntegrityIssues: StatusContext[] = ["Date Logic Error", "Date Out of Range", "UOM Mismatch"];
  
  if (duplicateIssues.includes(issueType)) return "duplicate";
  if (dataIntegrityIssues.includes(issueType)) return "data_integrity";
  if (codingIssues.includes(issueType)) return "coding";
  if (varianceIssues.includes(issueType)) return "variance";
  if (missingDocIssues.includes(issueType)) return "missing_document";
  if (postingIssues.includes(issueType)) return "posting";
  return "other";
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', { 
    style: 'currency', 
    currency: 'USD',
    minimumFractionDigits: 2 
  }).format(amount);
}

export default function ResolutionDrawer({ 
  isOpen, 
  onClose, 
  exception,
  onResolve 
}: ResolutionDrawerProps) {
  const [selectedGLAccount, setSelectedGLAccount] = useState<string>("");
  const [selectedCostCenter, setSelectedCostCenter] = useState<string>("");
  const [varianceResolution, setVarianceResolution] = useState<string>("");
  const [poSearchQuery, setPOSearchQuery] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lineUpdates, setLineUpdates] = useState<Record<number, Record<string, string>>>({});

  if (!exception) return null;

  const issueCategory = getIssueCategory(exception.type);
  const hasMultipleLines = exception.affectedLines && exception.affectedLines.length > 1;
  
  const simulatedPOAmount = exception.amount * 0.9;
  const varianceAmount = exception.amount - simulatedPOAmount;
  const variancePercent = ((varianceAmount / simulatedPOAmount) * 100).toFixed(1);

  const handleLineUpdate = (lineNumber: number, field: string, value: string) => {
    setLineUpdates(prev => ({
      ...prev,
      [lineNumber]: { ...(prev[lineNumber] || {}), [field]: value }
    }));
  };

  const handleApplyToAll = (field: string, value: string) => {
    if (!exception.affectedLines) return;
    const newUpdates: Record<number, Record<string, string>> = {};
    exception.affectedLines.forEach(line => {
      newUpdates[line.lineNumber] = { [field]: value };
    });
    setLineUpdates(newUpdates);
  };

  const handleConfirmDuplicate = () => {
    onResolve?.(exception.id, "Confirmed duplicate - Auto-rejected");
    onClose();
  };

  const handleMarkAsUnique = () => {
    onResolve?.(exception.id, "Marked as unique - Proceed with processing");
    onClose();
  };

  const handleDataFix = (correctedValue: string) => {
    onResolve?.(exception.id, `Updated to: ${correctedValue}`);
    onClose();
  };

  const handleSubmit = () => {
    setIsSubmitting(true);
    
    setTimeout(() => {
      let resolution = "";
      switch (issueCategory) {
        case "coding":
          if (hasMultipleLines) {
            const lineCount = Object.keys(lineUpdates).length;
            resolution = `Updated ${lineCount} lines with coding`;
          } else {
            resolution = selectedGLAccount || selectedCostCenter || "Updated coding";
          }
          break;
        case "variance":
          resolution = varianceResolution;
          break;
        case "missing_document":
          resolution = poSearchQuery ? `Linked to ${poSearchQuery}` : "Nudge sent";
          break;
        default:
          resolution = "Resolved";
      }
      
      onResolve?.(exception.id, resolution);
      setIsSubmitting(false);
      resetForm();
      onClose();
    }, 500);
  };

  const resetForm = () => {
    setSelectedGLAccount("");
    setSelectedCostCenter("");
    setVarianceResolution("");
    setPOSearchQuery("");
    setLineUpdates({});
  };

  const canSubmit = () => {
    switch (issueCategory) {
      case "coding":
        if (hasMultipleLines) {
          return Object.keys(lineUpdates).length === exception.affectedLines?.length;
        }
        if (exception.type === "Missing GL Account") return !!selectedGLAccount;
        if (exception.type === "Missing Cost Center") return !!selectedCostCenter;
        return true;
      case "variance":
        return !!varianceResolution;
      case "missing_document":
        return !!poSearchQuery || true;
      case "duplicate":
      case "data_integrity":
        return false;
      default:
        return true;
    }
  };

  const getActionButtonLabel = () => {
    switch (issueCategory) {
      case "coding":
        return "Update & Reprocess";
      case "variance":
        return "Submit Resolution";
      case "missing_document":
        return poSearchQuery ? "Link & Reprocess" : "Send Reminder";
      case "posting":
        return "Retry Posting";
      default:
        return "Resolve Issue";
    }
  };

  const showDefaultFooter = issueCategory !== "duplicate" && issueCategory !== "data_integrity";

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-lg flex flex-col" data-testid="resolution-drawer">
        <SheetHeader className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/30">
              <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <SheetTitle className="text-lg" data-testid="drawer-title">
                Resolve: {exception.type}
              </SheetTitle>
              <SheetDescription className="text-sm">
                Quick resolution for {exception.invoice}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto py-6 space-y-6">
          <Card className="p-4 bg-muted/30">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-muted-foreground">Document Summary</span>
              <Badge variant="outline" className="text-xs">{exception.invoice}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Supplier</p>
                  <p className="text-sm font-medium">{exception.vendor}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Amount</p>
                  <p className="text-sm font-medium">{formatCurrency(exception.amount)}</p>
                </div>
              </div>
            </div>
          </Card>

          {(RULE_NAME_BY_TYPE[exception.type] || exception.supportingConditionText) && (
            <Card className="p-4 bg-muted/30" data-testid="card-business-rule">
              <p className="text-sm font-semibold">
                {RULE_NAME_BY_TYPE[exception.type] ?? exception.type}
              </p>
              {exception.supportingConditionText && (
                <p className="text-sm text-muted-foreground mt-0.5" data-testid="text-supporting-condition">
                  {exception.supportingConditionText}
                </p>
              )}
            </Card>
          )}

          <Separator />

          {issueCategory === "duplicate" && exception.duplicateMatch && (
            <DuplicateDetective
              currentInvoice={{
                invoiceNumber: exception.invoice,
                vendor: exception.vendor,
                amount: exception.amount,
                invoiceDate: exception.invoiceDate || new Date().toISOString().split('T')[0],
              }}
              duplicateMatch={exception.duplicateMatch}
              onConfirmDuplicate={handleConfirmDuplicate}
              onMarkAsUnique={handleMarkAsUnique}
            />
          )}

          {issueCategory === "data_integrity" && exception.problematicValue && (
            <DataFixer
              issueType={exception.type as "Date Logic Error" | "Date Out of Range" | "UOM Mismatch" | "Zero Value"}
              problematicValue={exception.problematicValue}
              onUpdate={handleDataFix}
            />
          )}

          {issueCategory === "coding" && (
            <div className="space-y-4" data-testid="coding-resolution">
              {hasMultipleLines && exception.affectedLines ? (
                <SmartLineGrid
                  issueType={exception.type as "Missing GL Account" | "Missing Cost Center"}
                  affectedLines={exception.affectedLines}
                  onLineUpdate={handleLineUpdate}
                  onApplyToAll={handleApplyToAll}
                />
              ) : (
                <>
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <FileText className="h-4 w-4 text-primary" />
                    <span>Assign Missing Coding</span>
                  </div>
                  
                  {exception.type === "Missing GL Account" && (
                    <div className="space-y-2">
                      <Label htmlFor="gl-account">Select GL Account</Label>
                      <Select value={selectedGLAccount} onValueChange={setSelectedGLAccount}>
                        <SelectTrigger id="gl-account" data-testid="select-gl-account">
                          <SelectValue placeholder="Choose GL Account..." />
                        </SelectTrigger>
                        <SelectContent>
                          {GL_ACCOUNTS.map((gl) => (
                            <SelectItem key={gl.code} value={gl.code}>
                              <span className="font-mono text-xs">{gl.code}</span>
                              <span className="ml-2 text-muted-foreground">{gl.name}</span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">
                        This GL Account will be applied to all line items on the document.
                      </p>
                    </div>
                  )}

                  {exception.type === "Missing Cost Center" && (
                    <div className="space-y-2">
                      <Label htmlFor="cost-center">Select Cost Center</Label>
                      <Select value={selectedCostCenter} onValueChange={setSelectedCostCenter}>
                        <SelectTrigger id="cost-center" data-testid="select-cost-center">
                          <SelectValue placeholder="Choose Cost Center..." />
                        </SelectTrigger>
                        <SelectContent>
                          {COST_CENTERS.map((cc) => (
                            <SelectItem key={cc.code} value={cc.code}>
                              <span className="font-mono text-xs">{cc.code}</span>
                              <span className="ml-2 text-muted-foreground">{cc.name}</span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">
                        The cost center determines which department will be charged.
                      </p>
                    </div>
                  )}

                  {exception.type === "Missing Tax Code" && (
                    <div className="space-y-2">
                      <Label htmlFor="tax-code">Select Tax Code</Label>
                      <Select>
                        <SelectTrigger id="tax-code" data-testid="select-tax-code">
                          <SelectValue placeholder="Choose Tax Code..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="V0">V0 - Zero Rated</SelectItem>
                          <SelectItem value="V1">V1 - Standard Rate (20%)</SelectItem>
                          <SelectItem value="V5">V5 - Reduced Rate (5%)</SelectItem>
                          <SelectItem value="VX">VX - Exempt</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {issueCategory === "variance" && (
            <div className="space-y-4" data-testid="variance-resolution">
              <div className="flex items-center gap-2 text-sm font-medium">
                <ArrowRightLeft className="h-4 w-4 text-primary" />
                <span>Variance Comparison</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Card className="p-3 border-2 border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20">
                  <p className="text-xs text-muted-foreground mb-1">Document Amount</p>
                  <p className="text-lg font-bold text-amber-700 dark:text-amber-400">
                    {formatCurrency(exception.amount)}
                  </p>
                </Card>
                <Card className="p-3 border-2 border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-950/20">
                  <p className="text-xs text-muted-foreground mb-1">PO Amount</p>
                  <p className="text-lg font-bold text-green-700 dark:text-green-400">
                    {formatCurrency(simulatedPOAmount)}
                  </p>
                </Card>
              </div>

              <div className="flex items-center justify-center p-2 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800">
                <AlertTriangle className="h-4 w-4 text-red-600 mr-2" />
                <span className="text-sm font-medium text-red-700 dark:text-red-400">
                  Variance: {formatCurrency(varianceAmount)} ({variancePercent}% over PO)
                </span>
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-medium">Choose Resolution</Label>
                <RadioGroup value={varianceResolution} onValueChange={setVarianceResolution} className="space-y-2">
                  <Card 
                    className={`p-3 cursor-pointer transition-all hover-elevate ${
                      varianceResolution === "accept" ? "border-primary ring-1 ring-primary" : ""
                    }`}
                    onClick={() => setVarianceResolution("accept")}
                    data-testid="option-accept-variance"
                  >
                    <div className="flex items-start gap-3">
                      <RadioGroupItem value="accept" id="accept" className="mt-0.5" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <Label htmlFor="accept" className="font-medium cursor-pointer">Accept Variance</Label>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Pay the full document amount of {formatCurrency(exception.amount)}
                        </p>
                      </div>
                    </div>
                  </Card>

                  <Card 
                    className={`p-3 cursor-pointer transition-all hover-elevate ${
                      varianceResolution === "short_pay" ? "border-primary ring-1 ring-primary" : ""
                    }`}
                    onClick={() => setVarianceResolution("short_pay")}
                    data-testid="option-short-pay"
                  >
                    <div className="flex items-start gap-3">
                      <RadioGroupItem value="short_pay" id="short_pay" className="mt-0.5" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <CreditCard className="h-4 w-4 text-blue-600" />
                          <Label htmlFor="short_pay" className="font-medium cursor-pointer">Short Pay</Label>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Pay only the PO amount of {formatCurrency(simulatedPOAmount)}
                        </p>
                      </div>
                    </div>
                  </Card>

                  <Card 
                    className={`p-3 cursor-pointer transition-all hover-elevate ${
                      varianceResolution === "request_credit" ? "border-primary ring-1 ring-primary" : ""
                    }`}
                    onClick={() => setVarianceResolution("request_credit")}
                    data-testid="option-request-credit"
                  >
                    <div className="flex items-start gap-3">
                      <RadioGroupItem value="request_credit" id="request_credit" className="mt-0.5" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Receipt className="h-4 w-4 text-purple-600" />
                          <Label htmlFor="request_credit" className="font-medium cursor-pointer">Request Credit</Label>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Email supplier requesting credit note for {formatCurrency(varianceAmount)}
                        </p>
                      </div>
                    </div>
                  </Card>
                </RadioGroup>
              </div>
            </div>
          )}

          {issueCategory === "missing_document" && (
            <div className="space-y-4" data-testid="missing-doc-resolution">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Link2 className="h-4 w-4 text-primary" />
                <span>Link Missing Document</span>
              </div>

              {(exception.type === "Missing PO" || exception.type === "Missing Header PO Reference" || exception.type === "Missing Contract") && (
                <div className="space-y-3">
                  <Label htmlFor="po-search">Search & Link {exception.type === "Missing Contract" ? "Contract" : "Purchase Order"}</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="po-search"
                      placeholder={exception.type === "Missing Contract" ? "Search contract..." : "Search PO number..."}
                      value={poSearchQuery}
                      onChange={(e) => setPOSearchQuery(e.target.value)}
                      className="pl-9"
                      data-testid="input-po-search"
                    />
                  </div>
                  
                  {poSearchQuery && (
                    <Card className="p-3 border-dashed">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-sm font-medium">PO-2024-{poSearchQuery}</p>
                            <p className="text-xs text-muted-foreground">{exception.vendor} • {formatCurrency(exception.amount)}</p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
                          Match Found
                        </Badge>
                      </div>
                    </Card>
                  )}

                  <Separator className="my-4" />

                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-3">Or notify the buyer to create a PO</p>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => {
                        onResolve?.(exception.id, "Buyer notified");
                        onClose();
                      }}
                      data-testid="button-nudge-buyer"
                    >
                      <Mail className="h-4 w-4 mr-2" />
                      Nudge Buyer
                    </Button>
                  </div>
                </div>
              )}

              {exception.type === "Missing Goods Receipt" && (
                <div className="space-y-3">
                  <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
                    <div className="flex items-start gap-3">
                      <Package className="h-5 w-5 text-blue-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-blue-900 dark:text-blue-100">Goods Receipt Required</p>
                        <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                          The warehouse team needs to confirm receipt of goods before this document can be processed.
                        </p>
                      </div>
                    </div>
                  </div>

                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => {
                      onResolve?.(exception.id, "Warehouse notified");
                      onClose();
                    }}
                    data-testid="button-nudge-warehouse"
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    Notify Warehouse Team
                  </Button>
                </div>
              )}
            </div>
          )}

          {issueCategory === "posting" && (
            <div className="space-y-4" data-testid="posting-resolution">
              <div className="flex items-center gap-2 text-sm font-medium">
                <AlertTriangle className="h-4 w-4 text-red-500" />
                <span>Posting Error Details</span>
              </div>

              <Card className="p-4 border-red-200 dark:border-red-800 bg-red-50/50 dark:bg-red-950/20">
                <p className="text-sm font-medium text-red-700 dark:text-red-400 mb-2">
                  {exception.type}
                </p>
                <p className="text-xs text-muted-foreground">
                  {exception.type === "Period Closed" && "The posting period for this document date has been closed. Contact Finance to reopen the period or change the posting date."}
                  {exception.type === "Supplier Blocked" && "This supplier has been blocked for payments. Contact Supplier Management to review the supplier status."}
                  {exception.type === "Account Locked" && "The target GL account is locked for posting. Contact the Accounting team to unlock the account."}
                </p>
              </Card>

              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => {
                  onResolve?.(exception.id, "Escalated to Finance");
                  onClose();
                }}
                data-testid="button-escalate-finance"
              >
                <Mail className="h-4 w-4 mr-2" />
                Escalate to Finance Team
              </Button>
            </div>
          )}

          {issueCategory === "other" && (
            <div className="space-y-4" data-testid="other-resolution">
              <div className="flex items-center gap-2 text-sm font-medium">
                <FileText className="h-4 w-4 text-primary" />
                <span>Manual Resolution Required</span>
              </div>

              <Card className="p-4 bg-muted/30">
                <p className="text-sm text-muted-foreground">
                  This issue type requires manual review. Click resolve to mark the issue as addressed.
                </p>
              </Card>
            </div>
          )}
        </div>

        {showDefaultFooter && (
          <SheetFooter className="flex-shrink-0 border-t pt-4">
            <div className="flex w-full gap-3">
              <Button 
                variant="ghost" 
                onClick={onClose} 
                className="flex-1"
                data-testid="button-cancel-resolution"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleSubmit}
                disabled={!canSubmit() || isSubmitting}
                className="flex-1 bg-[#ff0d5e] hover:bg-[#e00b54] text-white"
                data-testid="button-submit-resolution"
              >
                {isSubmitting ? "Processing..." : getActionButtonLabel()}
              </Button>
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
