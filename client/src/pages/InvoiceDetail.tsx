import { useRoute } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  ArrowLeft, 
  Download, 
  Mail, 
  CheckCircle, 
  AlertTriangle,
  Brain,
  FileText,
  TrendingUp,
  Users,
  Sparkles
} from "lucide-react";
import { Link } from "wouter";

export default function InvoiceDetail() {
  const [, params] = useRoute("/invoices/:id");
  const invoiceId = params?.id || "INV-2024-1234";

  const mockInvoice = {
    id: invoiceId,
    vendorName: "Office Supplies Co.",
    vendorId: "VEND-0234",
    amount: "$2,450.00",
    currency: "USD",
    invoiceDate: "2024-03-15",
    dueDate: "2024-04-15",
    poNumber: "PO-2024-5678",
    status: "Exception",
    exceptionType: "Price Mismatch",
    description: "Office supplies and equipment",
    glAccount: "6100 - Office Supplies",
    costCenter: "CC-Marketing",
    approver: "Sarah Johnson",
  };

  const auditTrail = [
    { 
      timestamp: "2024-03-15 09:23 AM", 
      event: "Invoice Received", 
      user: "System", 
      details: "Invoice captured via email OCR", 
      status: "success" 
    },
    { 
      timestamp: "2024-03-15 09:24 AM", 
      event: "AI Validation Started", 
      user: "AI Agent", 
      details: "Analyzing invoice against PO-2024-5678", 
      status: "success" 
    },
    { 
      timestamp: "2024-03-15 09:24 AM", 
      event: "Exception Detected", 
      user: "AI Agent", 
      details: "Price mismatch: Invoice $2,450 vs PO $2,200 (11.4% variance)", 
      status: "warning" 
    },
    { 
      timestamp: "2024-03-15 09:25 AM", 
      event: "AI Suggestion Generated", 
      user: "AI Agent", 
      details: "Recommended auto-approval with tolerance rule", 
      status: "info" 
    },
    { 
      timestamp: "2024-03-15 10:15 AM", 
      event: "Assigned to AP User", 
      user: "Workflow Engine", 
      details: "Assigned to Mohanraja Sivakumar for review", 
      status: "info" 
    },
  ];

  const aiReasoning = {
    decision: "Exception Raised - Manual Review Required",
    confidence: "High (94%)",
    reasoning: [
      "Invoice amount ($2,450) exceeds PO amount ($2,200) by 11.4%, which is above the 10% tolerance threshold configured in business rules.",
      "Vendor Office Supplies Co. has a 95% on-time delivery rate and no history of fraudulent activity (verified against 247 historical invoices).",
      "The line items match the PO specification exactly - same quantities, same SKUs. Only unit prices differ.",
      "Similar price increases from this vendor were approved 3 times in the past 6 months due to market conditions.",
    ],
    suggestions: [
      {
        title: "Auto-approve with updated tolerance",
        description: "Consider increasing tolerance to 15% for this vendor category based on historical patterns",
        confidence: "Medium (78%)",
        action: "Create Business Rule"
      },
      {
        title: "Contact supplier for clarification",
        description: "Request price justification before approval",
        confidence: "High (89%)",
        action: "Send Email"
      },
      {
        title: "Apply price from recent similar invoice",
        description: "Use average price from last 3 approved invoices ($2,380)",
        confidence: "Low (62%)",
        action: "Apply Fix"
      }
    ],
    riskFactors: [
      { factor: "Fraud Risk", score: "Low (8/100)", status: "success" },
      { factor: "Duplicate Invoice", score: "None (0/100)", status: "success" },
      { factor: "Policy Compliance", score: "Medium (42/100)", status: "warning" },
    ]
  };

  return (
    <div className="space-y-6" data-testid="page-invoice-detail">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/invoices">
            <Button variant="outline" size="icon" data-testid="button-back">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-semibold" data-testid="text-invoice-id">{invoiceId}</h1>
              <Badge variant={mockInvoice.status === "Exception" ? "destructive" : "default"} data-testid="badge-invoice-status">
                {mockInvoice.status}
              </Badge>
            </div>
            <p className="text-muted-foreground mt-0.5 text-sm" data-testid="text-vendor-name-header">{mockInvoice.vendorName}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/invoices/${invoiceId}/analyze`}>
            <Button variant="outline" size="sm" data-testid="button-analyze">
              <FileText className="h-4 w-4 mr-2" />
              Analyze Documents
            </Button>
          </Link>
          <Button variant="outline" size="sm" data-testid="button-email">
            <Mail className="h-4 w-4 mr-2" />
            Email Vendor
          </Button>
          <Button variant="outline" size="sm" data-testid="button-download">
            <Download className="h-4 w-4 mr-2" />
            Download
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {mockInvoice.status === "Exception" && (
            <Card className="border-destructive" data-testid="card-exception">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-destructive" />
                    <CardTitle className="text-base" data-testid="text-exception-type">Exception: {mockInvoice.exceptionType}</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-destructive/10 border border-destructive/20 rounded-md p-4" data-testid="alert-exception-details">
                  <p className="text-sm font-medium">Price Variance Detected</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Invoice amount <span className="font-mono font-semibold" data-testid="text-invoice-amount-exception">$2,450.00</span> exceeds 
                    PO amount <span className="font-mono font-semibold" data-testid="text-po-amount-exception">$2,200.00</span> by 
                    <span className="font-semibold text-destructive" data-testid="text-variance-percentage"> 11.4%</span> (above 10% threshold)
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" data-testid="button-apply-fix">
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Apply Suggested Fix ($2,380)
                  </Button>
                  <Button size="sm" variant="outline" data-testid="button-override-approve">
                    Override & Approve
                  </Button>
                  <Button size="sm" variant="outline" data-testid="button-reject-invoice">
                    Reject Invoice
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <Card data-testid="card-ai-reasoning">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">AI Reasoning & Analysis</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold" data-testid="text-ai-decision">{aiReasoning.decision}</p>
                  <Badge variant="outline" data-testid="badge-ai-confidence">{aiReasoning.confidence}</Badge>
                </div>
                <div className="space-y-2">
                  {aiReasoning.reasoning.map((reason, idx) => (
                    <div key={idx} className="flex gap-2">
                      <Sparkles className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-muted-foreground" data-testid={`text-reasoning-${idx}`}>{reason}</p>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              <div>
                <p className="text-sm font-semibold mb-3">Risk Assessment</p>
                <div className="space-y-2">
                  {aiReasoning.riskFactors.map((risk, idx) => (
                    <div key={idx} className="flex items-center justify-between" data-testid={`risk-${idx}`}>
                      <span className="text-sm">{risk.factor}</span>
                      <Badge variant={risk.status === "success" ? "default" : "outline"}>
                        {risk.score}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              <div>
                <p className="text-sm font-semibold mb-3">AI Suggestions</p>
                <div className="space-y-3">
                  {aiReasoning.suggestions.map((suggestion, idx) => (
                    <div key={idx} className="border rounded-md p-3 hover-elevate" data-testid={`suggestion-${idx}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <p className="text-sm font-medium">{suggestion.title}</p>
                          <p className="text-sm text-muted-foreground mt-1">{suggestion.description}</p>
                          <p className="text-xs text-muted-foreground mt-1">Confidence: {suggestion.confidence}</p>
                        </div>
                        <Button size="sm" variant="outline" data-testid={`button-${suggestion.action.toLowerCase().replace(/\s+/g, '-')}-${idx}`}>
                          {suggestion.action}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-audit-trail">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Audit Trail & History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {auditTrail.map((event, idx) => (
                  <div key={idx} className="flex gap-3" data-testid={`audit-event-${idx}`}>
                    <div className="flex flex-col items-center">
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                        event.status === "success" ? "bg-green-100 dark:bg-green-900/20" :
                        event.status === "warning" ? "bg-amber-100 dark:bg-amber-900/20" :
                        "bg-blue-100 dark:bg-blue-900/20"
                      }`}>
                        {event.status === "success" && <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />}
                        {event.status === "warning" && <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />}
                        {event.status === "info" && <TrendingUp className="h-4 w-4 text-blue-600 dark:text-blue-400" />}
                      </div>
                      {idx < auditTrail.length - 1 && (
                        <div className="h-full w-px bg-border mt-1 flex-1" />
                      )}
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium" data-testid={`audit-event-name-${idx}`}>{event.event}</p>
                        <span className="text-xs text-muted-foreground" data-testid={`audit-timestamp-${idx}`}>{event.timestamp}</span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-0.5" data-testid={`audit-details-${idx}`}>{event.details}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">by {event.user}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card data-testid="card-invoice-details">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Invoice Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground">Amount</p>
                <p className="text-lg font-semibold font-mono" data-testid="text-invoice-amount">{mockInvoice.amount}</p>
              </div>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground">Vendor</p>
                <p className="text-sm font-medium" data-testid="text-vendor-name">{mockInvoice.vendorName}</p>
                <p className="text-xs text-muted-foreground font-mono">{mockInvoice.vendorId}</p>
              </div>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground">Purchase Order</p>
                <p className="text-sm font-mono" data-testid="text-po-number">{mockInvoice.poNumber}</p>
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">Invoice Date</p>
                  <p className="text-sm" data-testid="text-invoice-date">{mockInvoice.invoiceDate}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Due Date</p>
                  <p className="text-sm" data-testid="text-due-date">{mockInvoice.dueDate}</p>
                </div>
              </div>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground">GL Account</p>
                <p className="text-sm" data-testid="text-gl-account">{mockInvoice.glAccount}</p>
              </div>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground">Cost Center</p>
                <p className="text-sm" data-testid="text-cost-center">{mockInvoice.costCenter}</p>
              </div>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground">Approver</p>
                <p className="text-sm flex items-center gap-1" data-testid="text-approver">
                  <Users className="h-3 w-3" />
                  {mockInvoice.approver}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-quick-actions">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button className="w-full justify-start" variant="outline" size="sm" data-testid="button-view-po">
                <FileText className="h-4 w-4 mr-2" />
                View Purchase Order
              </Button>
              <Button className="w-full justify-start" variant="outline" size="sm" data-testid="button-view-gr">
                <FileText className="h-4 w-4 mr-2" />
                View Goods Receipt
              </Button>
              <Button className="w-full justify-start" variant="outline" size="sm" data-testid="button-vendor-history">
                <TrendingUp className="h-4 w-4 mr-2" />
                Vendor History
              </Button>
              <Button className="w-full justify-start" variant="outline" size="sm" data-testid="button-similar-invoices">
                <Sparkles className="h-4 w-4 mr-2" />
                Find Similar Invoices
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
