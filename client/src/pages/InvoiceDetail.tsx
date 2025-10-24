import { useRoute, Link } from "wouter";
import { ArrowLeft, AlertTriangle, CheckCircle, Brain, FileText, Package, TrendingUp, Mail, Plus, Download, Eye, ExternalLink, Trash2, Paperclip } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function InvoiceDetail() {
  const [, params] = useRoute("/invoices/:id");
  const invoiceId = params?.id || "INV-2024-0042";

  const mockInvoice = {
    // Basic Info
    invoiceNumber: "INV-2024-0042",
    documentNumber: "DOC-549281",
    status: "Exception",
    invoiceType: "Invoice",
    source: "Email",
    sourceName: "ap@acmecorp.com",
    
    // Company & Organization
    companyCode: "US01",
    fiscalYear: "2024",
    purchasingOrganization: "US Purchase Org",
    purchasingGroup: "PG-TECH",
    plant: "Plant 1000 - Dallas",
    documentType: "Standard Invoice",
    logicalSystem: "ERP-PROD-01",
    
    // Supplier
    vendorName: "Acme Corp",
    vendorNumber: "V-10234",
    supplierVatId: "US-VAT-8291",
    
    // Amounts
    amount: "$2,450.00",
    netAmount: "$2,200.00",
    balanceAmount: "$2,450.00",
    taxAmount: "$250.00",
    discountAmount1: "$50.00",
    discountAmount2: "$0.00",
    currency: "USD",
    
    // Dates
    receiptDate: "2024-01-15",
    receiptTime: "14:35:22",
    documentDate: "2024-01-10",
    invoiceDate: "2024-01-10",
    postingDate: "2024-01-15",
    baselineDate: "2024-01-15",
    dueDate1: "2024-02-09",
    dueDate2: "2024-02-24",
    netDueDate: "2024-02-24",
    transactionDate: "2024-01-15",
    clearingDate: null,
    
    // Tax
    taxCode: "VAT-US",
    taxRate: "10.00%",
    buyerVatId: "US-BUYER-5432",
    
    // Payment
    paymentTerm: "Net 30",
    paymentMethod: "Wire Transfer",
    paymentMethodSupplement: "ACH",
    paymentReference: "PAY-REF-8291",
    iban: "US89 3704 0044 0532 0130 00",
    checkNumber: null,
    
    // PO & Logistics
    poNumber: "PO-2024-1523",
    entrySheet: "ES-2024-0042",
    deliveryNote: "DN-549281",
    
    // References
    referenceNumber: "REF-549281",
    recordNumber: "REC-002451",
    recordType: "Invoice",
    clearingDocument: null,
    
    // Text
    text: "Office supplies - January 2024",
    documentHeaderText: "Monthly office supplies delivery",
    description: "Computers, monitors, keyboards, mice",
    
    // SmartEye
    smarteyeDocumentId: "SE-DOC-8291",
    smarteyeOriginalFileName: "invoice_acme_jan2024.pdf",
    smarteyeMessageNumber: "MSG-42819",
    imageUrl: "/api/documents/invoice_acme_jan2024.pdf",
    
    // System
    userName: "john.smith@serrala.com",
    erp: "SAP S/4HANA",
    reportingCountry: "United States",
    ticketType: "Standard",
    expressProcessing: false,
    
    // Other
    exceptionType: "Price Variance",
    glCode: "GL-5100",
  };

  const lineItems = [
    {
      poNumber: "PO-2024-1523",
      poItemNumber: "00010",
      netValue: 800.00,
      description: "Dell Laptop - Latitude 5520",
      companyCode: "US01",
      costCenter: "CC-1000",
      orderNumber: "ORD-2024-421",
      glAccount: "GL-5100",
      taxCode: "VAT-US",
      taxJurisdiction: "TX",
      profitCenter: "PC-100",
      materialNumber: "MAT-DL5520",
      assetTransactionType: "Purchase",
      referenceDate: "2024-01-10",
      quantity: 2,
      unitOfMeasure: "EA",
      amountType: "Debit",
    },
    {
      poNumber: "PO-2024-1523",
      poItemNumber: "00020",
      netValue: 600.00,
      description: "Dell Monitor - 27\" 4K",
      companyCode: "US01",
      costCenter: "CC-1000",
      orderNumber: "ORD-2024-421",
      glAccount: "GL-5100",
      taxCode: "VAT-US",
      taxJurisdiction: "TX",
      profitCenter: "PC-100",
      materialNumber: "MAT-DM27",
      assetTransactionType: "Purchase",
      referenceDate: "2024-01-10",
      quantity: 4,
      unitOfMeasure: "EA",
      amountType: "Debit",
    },
    {
      poNumber: "PO-2024-1523",
      poItemNumber: "00030",
      netValue: 800.00,
      description: "Wireless Keyboard & Mouse Combo",
      companyCode: "US01",
      costCenter: "CC-1000",
      orderNumber: "ORD-2024-421",
      glAccount: "GL-5100",
      taxCode: "VAT-US",
      taxJurisdiction: "TX",
      profitCenter: "PC-100",
      materialNumber: "MAT-KBM-W",
      assetTransactionType: "Purchase",
      referenceDate: "2024-01-10",
      quantity: 10,
      unitOfMeasure: "EA",
      amountType: "Debit",
    },
  ];

  const taxFields: {
    standardTax: Array<{ taxCode: string; taxRate: number; taxAmount: number; baseAmount: number }>;
    withholdingTax: Array<{ taxCode: string; taxRate: number; taxAmount: number; baseAmount: number }>;
  } = {
    standardTax: [
      { taxCode: "VAT-US", taxRate: 10, taxAmount: 220.00, baseAmount: 2200.00 },
      { taxCode: "STATE-TX", taxRate: 1.25, taxAmount: 30.00, baseAmount: 2200.00 },
    ],
    withholdingTax: [],
  };

  const attachments = [
    { id: "1", fileName: "invoice_acme_jan2024.pdf", fileType: "PDF", fileSize: 1245678, uploadedAt: "2024-01-15 14:35:22", url: "#" },
    { id: "2", fileName: "delivery_receipt.pdf", fileType: "PDF", fileSize: 345122, uploadedAt: "2024-01-15 14:40:11", url: "#" },
  ];

  const links = [
    { id: "1", type: "Purchase Order", documentNumber: "PO-2024-1523", description: "Original Purchase Order", url: "/purchase-orders/PO-2024-1523" },
    { id: "2", type: "Goods Receipt", documentNumber: "GR-2024-0832", description: "Goods Receipt Document", url: "/goods-receipts/GR-2024-0832" },
    { id: "3", type: "Contract", documentNumber: "CON-2024-042", description: "Annual Supply Contract", url: "/contracts/CON-2024-042" },
  ];

  const contactDetails = {
    name: "Sarah Johnson",
    email: "sarah.johnson@acmecorp.com",
    phone: "+1 (555) 123-4567",
    department: "Accounts Receivable",
  };

  const aiReasoning = {
    decision: "Exception Detected - Price Variance",
    confidence: "94% High",
    reasoning: [
      "Invoice unit price ($2,450) exceeds PO amount ($2,200) by 11.4%, which is above the configured 10% tolerance threshold",
      "Vendor has 98% on-time payment history and no fraud indicators in the past 24 months",
      "Similar price increases (8-12%) observed across 15 invoices from this vendor in Q4 2023, all approved",
      "Market analysis shows computer hardware prices increased 9-13% industry-wide in January 2024",
      "Line item #3 (Keyboard & Mouse) shows the largest variance at +18% due to supply chain constraints"
    ],
    riskScores: [
      { label: "Fraud Risk", score: 8, status: "low" },
      { label: "Duplicate Invoice", score: 0, status: "none" },
      { label: "Policy Compliance", score: 42, status: "medium" },
    ],
  };

  const aiSuggestions = [
    {
      id: "1",
      title: "Apply AI-Suggested Fix",
      description: "Adjust invoice amount to $2,380 based on historical vendor pricing trends and market analysis",
      action: "Apply Fix",
      confidence: "High (94%)",
    },
    {
      id: "2",
      title: "Create Business Rule",
      description: "Increase price variance tolerance to 15% for this vendor category based on recent market conditions",
      action: "Create Rule",
      confidence: "Medium (76%)",
    },
    {
      id: "3",
      title: "Request Vendor Clarification",
      description: "Send automated email to vendor requesting price justification for line item #3",
      action: "Send Email",
      confidence: "High (88%)",
    },
  ];

  const auditTrail = [
    { timestamp: "2024-01-15 14:35:22", event: "Invoice Received", user: "System", icon: CheckCircle, color: "text-green-600" },
    { timestamp: "2024-01-15 14:35:28", event: "AI Validation Started", user: "AI Engine", icon: Brain, color: "text-blue-600" },
    { timestamp: "2024-01-15 14:35:31", event: "Exception Detected: Price Variance", user: "AI Engine", icon: AlertTriangle, color: "text-amber-600" },
    { timestamp: "2024-01-15 14:35:35", event: "AI Suggestion Generated", user: "AI Engine", icon: TrendingUp, color: "text-purple-600" },
    { timestamp: "2024-01-15 14:40:12", event: "Assigned to Approver", user: "System", icon: CheckCircle, color: "text-green-600" },
  ];

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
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
          <Button variant="outline" size="sm" data-testid="button-download">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-6">
        <div className="space-y-6">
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
                <div className="flex gap-2 flex-wrap">
                  <Button size="sm" data-testid="button-apply-fix">
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Apply Fix
                  </Button>
                  <Button size="sm" variant="outline" data-testid="button-override-approve">
                    Override & Approve
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <Card data-testid="card-ai-reasoning">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">AI Reasoning</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold" data-testid="text-ai-decision">{aiReasoning.decision}</p>
                  <Badge variant="outline" data-testid="badge-ai-confidence">{aiReasoning.confidence}</Badge>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {aiReasoning.reasoning.map((point, idx) => (
                    <li key={idx} className="flex gap-2" data-testid={`ai-reasoning-${idx}`}>
                      <span className="text-primary mt-1">•</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t pt-4">
                <p className="text-sm font-semibold mb-3">Risk Assessment</p>
                <div className="space-y-2">
                  {aiReasoning.riskScores.map((risk, idx) => (
                    <div key={idx} className="flex items-center justify-between text-sm" data-testid={`risk-score-${idx}`}>
                      <span className="text-muted-foreground">{risk.label}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${
                              risk.status === "low" ? "bg-green-600" : 
                              risk.status === "medium" ? "bg-amber-600" : 
                              "bg-red-600"
                            }`}
                            style={{ width: `${risk.score}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs w-12 text-right">{risk.score}/100</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t pt-4">
                <p className="text-sm font-semibold mb-3">AI Suggestions</p>
                <div className="space-y-2">
                  {aiSuggestions.map((suggestion) => (
                    <div key={suggestion.id} className="border rounded-md p-3" data-testid={`ai-suggestion-${suggestion.id}`}>
                      <p className="text-sm font-medium">{suggestion.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">{suggestion.description}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-muted-foreground">{suggestion.confidence}</span>
                        <Button size="sm" variant="outline" data-testid={`button-suggestion-${suggestion.id}`}>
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
              <CardTitle className="text-base">Audit Trail</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {auditTrail.map((event, idx) => (
                  <div key={idx} className="flex gap-3" data-testid={`audit-event-${idx}`}>
                    <div className="flex flex-col items-center">
                      <div className={`rounded-full p-1.5 ${event.color} bg-muted`}>
                        <event.icon className="h-3 w-3" />
                      </div>
                      {idx < auditTrail.length - 1 && <div className="w-0.5 h-8 bg-border mt-1" />}
                    </div>
                    <div className="flex-1 pb-4">
                      <p className="text-sm font-medium">{event.event}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{event.user}</p>
                      <p className="text-xs text-muted-foreground">{event.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Tabs defaultValue="summary" className="w-full">
            <TabsList className="grid w-full grid-cols-7">
              <TabsTrigger value="summary" data-testid="tab-summary">Summary</TabsTrigger>
              <TabsTrigger value="financials" data-testid="tab-financials">Financials</TabsTrigger>
              <TabsTrigger value="compliance" data-testid="tab-compliance">Compliance</TabsTrigger>
              <TabsTrigger value="logistics" data-testid="tab-logistics">Logistics</TabsTrigger>
              <TabsTrigger value="line-items" data-testid="tab-line-items">Line Items</TabsTrigger>
              <TabsTrigger value="attachments" data-testid="tab-attachments">Attachments</TabsTrigger>
              <TabsTrigger value="contacts" data-testid="tab-contacts">Contacts</TabsTrigger>
            </TabsList>

            <TabsContent value="summary" className="mt-6">
              <Card data-testid="card-summary">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Invoice Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Invoice Number</p>
                      <p className="text-sm font-medium" data-testid="field-invoice-number">{mockInvoice.invoiceNumber}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Document Number</p>
                      <p className="text-sm font-medium" data-testid="field-document-number">{mockInvoice.documentNumber}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Status</p>
                      <Badge variant={mockInvoice.status === "Exception" ? "destructive" : "default"} data-testid="field-status">{mockInvoice.status}</Badge>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Invoice Type</p>
                      <p className="text-sm font-medium" data-testid="field-invoice-type">{mockInvoice.invoiceType}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Supplier</p>
                      <p className="text-sm font-medium" data-testid="field-supplier">{mockInvoice.vendorName}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Supplier Number</p>
                      <p className="text-sm font-medium" data-testid="field-supplier-number">{mockInvoice.vendorNumber}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Total Amount</p>
                      <p className="text-lg font-semibold font-mono" data-testid="field-total-amount">{mockInvoice.amount}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Currency</p>
                      <p className="text-sm font-medium" data-testid="field-currency">{mockInvoice.currency}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Invoice Date</p>
                      <p className="text-sm font-medium" data-testid="field-invoice-date">{mockInvoice.invoiceDate}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Net Due Date</p>
                      <p className="text-sm font-medium" data-testid="field-net-due-date">{mockInvoice.netDueDate}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">PO Number</p>
                      <p className="text-sm font-medium" data-testid="field-po-number">{mockInvoice.poNumber}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Company Code</p>
                      <p className="text-sm font-medium" data-testid="field-company-code">{mockInvoice.companyCode}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Source</p>
                      <p className="text-sm font-medium" data-testid="field-source">{mockInvoice.source}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Receipt Date</p>
                      <p className="text-sm font-medium" data-testid="field-receipt-date">{mockInvoice.receiptDate}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="financials" className="mt-6 space-y-6">
              <Card data-testid="card-amounts">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Amounts</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Total Amount</p>
                      <p className="text-lg font-semibold font-mono" data-testid="field-total-amount-fin">{mockInvoice.amount}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Net Amount</p>
                      <p className="text-lg font-semibold font-mono" data-testid="field-net-amount">{mockInvoice.netAmount}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Tax Amount</p>
                      <p className="text-sm font-medium font-mono" data-testid="field-tax-amount">{mockInvoice.taxAmount}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Balance Amount</p>
                      <p className="text-sm font-medium font-mono" data-testid="field-balance-amount">{mockInvoice.balanceAmount}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Discount Amount 1</p>
                      <p className="text-sm font-medium font-mono" data-testid="field-discount-1">{mockInvoice.discountAmount1}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Discount Amount 2</p>
                      <p className="text-sm font-medium font-mono" data-testid="field-discount-2">{mockInvoice.discountAmount2}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-payment-terms">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Payment Terms</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Payment Term</p>
                      <p className="text-sm font-medium" data-testid="field-payment-term">{mockInvoice.paymentTerm}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Payment Method</p>
                      <p className="text-sm font-medium" data-testid="field-payment-method">{mockInvoice.paymentMethod}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Baseline Date</p>
                      <p className="text-sm font-medium" data-testid="field-baseline-date">{mockInvoice.baselineDate}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Due Date 1</p>
                      <p className="text-sm font-medium" data-testid="field-due-date-1">{mockInvoice.dueDate1}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Due Date 2</p>
                      <p className="text-sm font-medium" data-testid="field-due-date-2">{mockInvoice.dueDate2}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Net Due Date</p>
                      <p className="text-sm font-medium" data-testid="field-net-due-date-fin">{mockInvoice.netDueDate}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-tax-details">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Tax Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm font-semibold mb-3">Standard Tax</p>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Tax Code</TableHead>
                          <TableHead className="text-right">Rate</TableHead>
                          <TableHead className="text-right">Base Amount</TableHead>
                          <TableHead className="text-right">Tax Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {taxFields.standardTax.map((tax, idx) => (
                          <TableRow key={idx} data-testid={`tax-row-${idx}`}>
                            <TableCell>{tax.taxCode}</TableCell>
                            <TableCell className="text-right font-mono">{tax.taxRate}%</TableCell>
                            <TableCell className="text-right font-mono">${tax.baseAmount.toFixed(2)}</TableCell>
                            <TableCell className="text-right font-mono">${tax.taxAmount.toFixed(2)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {taxFields.withholdingTax && taxFields.withholdingTax.length > 0 && (
                    <div className="border-t pt-4">
                      <p className="text-sm font-semibold mb-3">Withholding Tax</p>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Tax Code</TableHead>
                            <TableHead className="text-right">Rate</TableHead>
                            <TableHead className="text-right">Base Amount</TableHead>
                            <TableHead className="text-right">Tax Amount</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {taxFields.withholdingTax.map((tax, idx) => (
                            <TableRow key={idx} data-testid={`withholding-tax-row-${idx}`}>
                              <TableCell>{tax.taxCode}</TableCell>
                              <TableCell className="text-right font-mono">{tax.taxRate}%</TableCell>
                              <TableCell className="text-right font-mono">${tax.baseAmount.toFixed(2)}</TableCell>
                              <TableCell className="text-right font-mono">${tax.taxAmount.toFixed(2)}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="compliance" className="mt-6 space-y-6">
              <Card data-testid="card-vat-compliance">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">VAT & Compliance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Supplier VAT ID</p>
                      <p className="text-sm font-medium" data-testid="field-supplier-vat-id">{mockInvoice.supplierVatId}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Buyer VAT ID</p>
                      <p className="text-sm font-medium" data-testid="field-buyer-vat-id">{mockInvoice.buyerVatId}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Reporting Country</p>
                      <p className="text-sm font-medium" data-testid="field-reporting-country">{mockInvoice.reportingCountry}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Tax Code</p>
                      <p className="text-sm font-medium" data-testid="field-tax-code">{mockInvoice.taxCode}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-erp-system">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">ERP & System</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                    <div>
                      <p className="text-xs text-muted-foreground">ERP System</p>
                      <p className="text-sm font-medium" data-testid="field-erp">{mockInvoice.erp}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Logical System</p>
                      <p className="text-sm font-medium" data-testid="field-logical-system">{mockInvoice.logicalSystem}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Document Type</p>
                      <p className="text-sm font-medium" data-testid="field-document-type">{mockInvoice.documentType}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Record Type</p>
                      <p className="text-sm font-medium" data-testid="field-record-type">{mockInvoice.recordType}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Fiscal Year</p>
                      <p className="text-sm font-medium" data-testid="field-fiscal-year">{mockInvoice.fiscalYear}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Posting Date</p>
                      <p className="text-sm font-medium" data-testid="field-posting-date">{mockInvoice.postingDate}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-banking">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Banking & Payment</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                    <div>
                      <p className="text-xs text-muted-foreground">IBAN</p>
                      <p className="text-sm font-medium font-mono" data-testid="field-iban">{mockInvoice.iban}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Payment Reference</p>
                      <p className="text-sm font-medium" data-testid="field-payment-reference">{mockInvoice.paymentReference}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Payment Method Supplement</p>
                      <p className="text-sm font-medium" data-testid="field-payment-method-supplement">{mockInvoice.paymentMethodSupplement}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Check Number</p>
                      <p className="text-sm font-medium" data-testid="field-check-number">{mockInvoice.checkNumber || "N/A"}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-clearing">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Clearing Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Clearing Document</p>
                      <p className="text-sm font-medium" data-testid="field-clearing-document">{mockInvoice.clearingDocument || "Not Cleared"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Clearing Date</p>
                      <p className="text-sm font-medium" data-testid="field-clearing-date">{mockInvoice.clearingDate || "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Transaction Date</p>
                      <p className="text-sm font-medium" data-testid="field-transaction-date">{mockInvoice.transactionDate}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="logistics" className="mt-6 space-y-6">
              <Card data-testid="card-purchase-order">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Purchase Order</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                    <div>
                      <p className="text-xs text-muted-foreground">PO Number</p>
                      <p className="text-sm font-medium" data-testid="field-po-number-log">{mockInvoice.poNumber}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Entry Sheet</p>
                      <p className="text-sm font-medium" data-testid="field-entry-sheet">{mockInvoice.entrySheet}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Delivery Note</p>
                      <p className="text-sm font-medium" data-testid="field-delivery-note">{mockInvoice.deliveryNote}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Reference Number</p>
                      <p className="text-sm font-medium" data-testid="field-reference-number">{mockInvoice.referenceNumber}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-organization">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Organization</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Company Code</p>
                      <p className="text-sm font-medium" data-testid="field-company-code-log">{mockInvoice.companyCode}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Plant</p>
                      <p className="text-sm font-medium" data-testid="field-plant">{mockInvoice.plant}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Purchasing Organization</p>
                      <p className="text-sm font-medium" data-testid="field-purchasing-org">{mockInvoice.purchasingOrganization}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Purchasing Group</p>
                      <p className="text-sm font-medium" data-testid="field-purchasing-group">{mockInvoice.purchasingGroup}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-smarteye">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">SmartEye / Document Capture</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                    <div>
                      <p className="text-xs text-muted-foreground">SmartEye Document ID</p>
                      <p className="text-sm font-medium font-mono" data-testid="field-smarteye-id">{mockInvoice.smarteyeDocumentId}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Original File Name</p>
                      <p className="text-sm font-medium" data-testid="field-smarteye-filename">{mockInvoice.smarteyeOriginalFileName}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Message Number</p>
                      <p className="text-sm font-medium" data-testid="field-smarteye-message">{mockInvoice.smarteyeMessageNumber}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Source Name</p>
                      <p className="text-sm font-medium" data-testid="field-source-name">{mockInvoice.sourceName}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-xs text-muted-foreground mb-2">Document Image</p>
                      <Button variant="outline" size="sm" data-testid="button-view-document">
                        <Eye className="h-4 w-4 mr-2" />
                        View Original Document
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="line-items" className="mt-6">
              <Card data-testid="card-line-items">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Line Items ({lineItems.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="border rounded-md overflow-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-12">#</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead className="text-right">Quantity</TableHead>
                          <TableHead>UoM</TableHead>
                          <TableHead className="text-right">Net Value</TableHead>
                          <TableHead>GL Account</TableHead>
                          <TableHead>Cost Center</TableHead>
                          <TableHead>Tax Code</TableHead>
                          <TableHead>Amount Type</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {lineItems.map((item, idx) => (
                          <TableRow key={idx} data-testid={`line-item-row-${idx}`}>
                            <TableCell className="font-medium">{item.poItemNumber}</TableCell>
                            <TableCell className="max-w-xs">
                              <p className="font-medium">{item.description}</p>
                              <p className="text-xs text-muted-foreground">Material: {item.materialNumber}</p>
                            </TableCell>
                            <TableCell className="text-right font-mono">{item.quantity}</TableCell>
                            <TableCell>{item.unitOfMeasure}</TableCell>
                            <TableCell className="text-right font-mono font-semibold">${item.netValue.toFixed(2)}</TableCell>
                            <TableCell className="font-mono text-xs">{item.glAccount}</TableCell>
                            <TableCell className="font-mono text-xs">{item.costCenter}</TableCell>
                            <TableCell>{item.taxCode}</TableCell>
                            <TableCell>
                              <Badge variant={item.amountType === "Debit" ? "default" : "outline"}>
                                {item.amountType}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  <div className="mt-4 pt-4 border-t">
                    <p className="text-sm font-semibold mb-3">Additional Line Item Details</p>
                    <div className="space-y-4">
                      {lineItems.map((item, idx) => (
                        <details key={idx} className="border rounded-md" data-testid={`line-item-details-${idx}`}>
                          <summary className="p-3 cursor-pointer hover-elevate active-elevate-2">
                            <span className="font-medium">Line {item.poItemNumber}: {item.description}</span>
                          </summary>
                          <div className="p-4 border-t bg-muted/30">
                            <div className="grid grid-cols-3 gap-x-6 gap-y-3">
                              <div>
                                <p className="text-xs text-muted-foreground">PO Number</p>
                                <p className="text-sm font-medium">{item.poNumber}</p>
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground">Order Number</p>
                                <p className="text-sm font-medium">{item.orderNumber}</p>
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground">Profit Center</p>
                                <p className="text-sm font-medium">{item.profitCenter}</p>
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground">Tax Jurisdiction</p>
                                <p className="text-sm font-medium">{item.taxJurisdiction}</p>
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground">Asset Transaction Type</p>
                                <p className="text-sm font-medium">{item.assetTransactionType}</p>
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground">Reference Date</p>
                                <p className="text-sm font-medium">{item.referenceDate}</p>
                              </div>
                            </div>
                          </div>
                        </details>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="attachments" className="mt-6 space-y-6">
              <Card data-testid="card-attachments">
                <CardHeader className="pb-3 flex flex-row items-center justify-between">
                  <CardTitle className="text-base">Attachments ({attachments.length})</CardTitle>
                  <Button variant="outline" size="sm" data-testid="button-add-attachment">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Attachment
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {attachments.map((file) => (
                      <div key={file.id} className="flex items-center justify-between p-3 border rounded-md hover-elevate" data-testid={`attachment-${file.id}`}>
                        <div className="flex items-center gap-3">
                          <Paperclip className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-sm font-medium">{file.fileName}</p>
                            <p className="text-xs text-muted-foreground">
                              {file.fileType} • {(file.fileSize / 1024 / 1024).toFixed(2)} MB • Uploaded {file.uploadedAt}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" data-testid={`button-download-${file.id}`}>
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" data-testid={`button-view-${file.id}`}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" data-testid={`button-delete-${file.id}`}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-links">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Related Documents ({links.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {links.map((link) => (
                      <div key={link.id} className="flex items-center justify-between p-3 border rounded-md hover-elevate" data-testid={`link-${link.id}`}>
                        <div className="flex items-center gap-3">
                          <FileText className="h-4 w-4 text-primary" />
                          <div>
                            <p className="text-sm font-medium">{link.documentNumber}</p>
                            <p className="text-xs text-muted-foreground">{link.type} • {link.description}</p>
                          </div>
                        </div>
                        <Link href={link.url}>
                          <Button variant="ghost" size="sm" data-testid={`button-view-link-${link.id}`}>
                            <ExternalLink className="h-4 w-4 mr-2" />
                            View
                          </Button>
                        </Link>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="contacts" className="mt-6 space-y-6">
              <Card data-testid="card-contact-details">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Vendor Contact Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Contact Name</p>
                      <p className="text-sm font-medium" data-testid="field-contact-name">{contactDetails.name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Department</p>
                      <p className="text-sm font-medium" data-testid="field-contact-department">{contactDetails.department}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Email</p>
                      <p className="text-sm font-medium" data-testid="field-contact-email">{contactDetails.email}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Phone</p>
                      <p className="text-sm font-medium" data-testid="field-contact-phone">{contactDetails.phone}</p>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t">
                    <Button variant="outline" size="sm" data-testid="button-send-email">
                      <Mail className="h-4 w-4 mr-2" />
                      Send Email to Contact
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-additional-info">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Additional Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Document Header Text</p>
                      <p className="text-sm font-medium" data-testid="field-header-text">{mockInvoice.documentHeaderText}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Description</p>
                      <p className="text-sm font-medium" data-testid="field-description">{mockInvoice.description}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Text</p>
                      <p className="text-sm font-medium" data-testid="field-text">{mockInvoice.text}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">User Name (Creator)</p>
                      <p className="text-sm font-medium" data-testid="field-username">{mockInvoice.userName}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Record Number</p>
                      <p className="text-sm font-medium" data-testid="field-record-number">{mockInvoice.recordNumber}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Ticket Type</p>
                      <p className="text-sm font-medium" data-testid="field-ticket-type">{mockInvoice.ticketType}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Express Processing</p>
                      <Badge variant={mockInvoice.expressProcessing ? "default" : "outline"} data-testid="field-express-processing">
                        {mockInvoice.expressProcessing ? "Yes" : "No"}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {mockInvoice.invoiceType === "Credit Note" && (
                <Card data-testid="card-credit-reason">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Credit Note Reason</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm" data-testid="field-credit-reason">Product return - damaged items</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
