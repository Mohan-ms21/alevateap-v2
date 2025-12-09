import { useState } from "react";
import { useRoute, Link } from "wouter";
import { ArrowLeft, AlertTriangle, CheckCircle, Brain, FileText, TrendingUp, Mail, Plus, Download, Eye, ExternalLink, Trash2, Paperclip, PanelLeftClose, PanelLeft, ZoomIn, ZoomOut, RotateCw, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import { ScrollArea } from "@/components/ui/scroll-area";

interface LineItem {
  poNumber: string;
  poItemNumber: string;
  netValue: number;
  description: string;
  companyCode: string;
  costCenter: string;
  orderNumber: string;
  glAccount: string;
  taxCode: string;
  taxJurisdiction: string;
  profitCenter: string;
  materialNumber: string;
  assetTransactionType: string;
  referenceDate: string;
  quantity: number;
  unitOfMeasure: string;
  amountType: string;
}

interface TaxEntry {
  taxCode: string;
  taxRate: number;
  taxAmount: number;
  baseAmount: number;
}

interface TaxFields {
  standardTax: TaxEntry[];
  withholdingTax: TaxEntry[];
}

interface Attachment {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
  url: string;
}

interface DocumentLink {
  id: string;
  type: string;
  documentNumber: string;
  description: string;
  url: string;
}

interface ContactDetails {
  name: string;
  email: string;
  phone: string;
  department: string;
}

interface RiskScore {
  label: string;
  score: number;
  status: string;
}

interface AISuggestion {
  id: string;
  title: string;
  description: string;
  action: string;
  confidence: string;
}

interface AuditEvent {
  timestamp: string;
  event: string;
  user: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

interface AIReasoning {
  decision: string;
  confidence: string;
  reasoning: string[];
  riskScores: RiskScore[];
}

export default function InvoiceDetail() {
  const [, params] = useRoute("/invoices/:id");
  const invoiceId = params?.id || "INV-2024-0042";
  const [showDocumentViewer, setShowDocumentViewer] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoomLevel, setZoomLevel] = useState(100);
  const totalPages = 2;

  const mockInvoice = {
    invoiceNumber: "INV-2024-0042",
    documentNumber: "DOC-549281",
    status: "Exception",
    invoiceType: "Invoice",
    source: "Email",
    sourceName: "ap@acmecorp.com",
    companyCode: "US01",
    fiscalYear: "2024",
    purchasingOrganization: "US Purchase Org",
    purchasingGroup: "PG-TECH",
    plant: "Plant 1000 - Dallas",
    documentType: "Standard Invoice",
    logicalSystem: "ERP-PROD-01",
    vendorName: "Acme Corp",
    vendorNumber: "V-10234",
    supplierVatId: "US-VAT-8291",
    amount: "$2,450.00",
    netAmount: "$2,200.00",
    balanceAmount: "$2,450.00",
    taxAmount: "$250.00",
    discountAmount1: "$50.00",
    discountAmount2: "$0.00",
    currency: "USD",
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
    clearingDate: null as string | null,
    taxCode: "VAT-US",
    taxRate: "10.00%",
    buyerVatId: "US-BUYER-5432",
    paymentTerm: "Net 30",
    paymentMethod: "Wire Transfer",
    paymentMethodSupplement: "ACH",
    paymentReference: "PAY-REF-8291",
    iban: "US89 3704 0044 0532 0130 00",
    checkNumber: null as string | null,
    poNumber: "PO-2024-1523",
    entrySheet: "ES-2024-0042",
    deliveryNote: "DN-549281",
    referenceNumber: "REF-549281",
    recordNumber: "REC-002451",
    recordType: "Invoice",
    clearingDocument: null as string | null,
    text: "Office supplies - January 2024",
    documentHeaderText: "Monthly office supplies delivery",
    description: "Computers, monitors, keyboards, mice",
    smarteyeDocumentId: "SE-DOC-8291",
    smarteyeOriginalFileName: "invoice_acme_jan2024.pdf",
    smarteyeMessageNumber: "MSG-42819",
    imageUrl: "/api/documents/invoice_acme_jan2024.pdf",
    userName: "john.smith@serrala.com",
    erp: "SAP S/4HANA",
    reportingCountry: "United States",
    ticketType: "Standard",
    expressProcessing: false,
    exceptionType: "Price Variance",
    glCode: "GL-5100",
  };

  const lineItems: LineItem[] = [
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

  const taxFields: TaxFields = {
    standardTax: [
      { taxCode: "VAT-US", taxRate: 10, taxAmount: 220.00, baseAmount: 2200.00 },
      { taxCode: "STATE-TX", taxRate: 1.25, taxAmount: 30.00, baseAmount: 2200.00 },
    ],
    withholdingTax: [],
  };

  const attachments: Attachment[] = [
    { id: "1", fileName: "invoice_acme_jan2024.pdf", fileType: "PDF", fileSize: 1245678, uploadedAt: "2024-01-15 14:35:22", url: "#" },
    { id: "2", fileName: "delivery_receipt.pdf", fileType: "PDF", fileSize: 345122, uploadedAt: "2024-01-15 14:40:11", url: "#" },
  ];

  const links: DocumentLink[] = [
    { id: "1", type: "Purchase Order", documentNumber: "PO-2024-1523", description: "Original Purchase Order", url: "/purchase-orders/PO-2024-1523" },
    { id: "2", type: "Goods Receipt", documentNumber: "GR-2024-0832", description: "Goods Receipt Document", url: "/goods-receipts/GR-2024-0832" },
    { id: "3", type: "Contract", documentNumber: "CON-2024-042", description: "Annual Supply Contract", url: "/contracts/CON-2024-042" },
  ];

  const contactDetails: ContactDetails = {
    name: "Sarah Johnson",
    email: "sarah.johnson@acmecorp.com",
    phone: "+1 (555) 123-4567",
    department: "Accounts Receivable",
  };

  const aiReasoning: AIReasoning = {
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

  const aiSuggestions: AISuggestion[] = [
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

  const auditTrail: AuditEvent[] = [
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
          <Button 
            variant={showDocumentViewer ? "default" : "outline"} 
            size="sm" 
            onClick={() => setShowDocumentViewer(!showDocumentViewer)}
            data-testid="button-toggle-document-viewer"
          >
            {showDocumentViewer ? <PanelLeftClose className="h-4 w-4 mr-2" /> : <PanelLeft className="h-4 w-4 mr-2" />}
            {showDocumentViewer ? "Hide Document" : "View Document"}
          </Button>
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

      {showDocumentViewer ? (
        <ResizablePanelGroup direction="horizontal" className="min-h-[calc(100vh-180px)] rounded-lg border">
          <ResizablePanel defaultSize={45} minSize={30} maxSize={60}>
            <DocumentViewer 
              fileName={mockInvoice.smarteyeOriginalFileName}
              zoomLevel={zoomLevel}
              setZoomLevel={setZoomLevel}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              totalPages={totalPages}
            />
          </ResizablePanel>
          
          <ResizableHandle withHandle />
          
          <ResizablePanel defaultSize={55} minSize={40}>
            <ScrollArea className="h-full">
              <div className="p-6">
                <div className="grid grid-cols-1 xl:grid-cols-[350px_1fr] gap-6">
                  <InvoiceAISection mockInvoice={mockInvoice} aiReasoning={aiReasoning} aiSuggestions={aiSuggestions} auditTrail={auditTrail} />
                  <InvoiceTabsSection mockInvoice={mockInvoice} lineItems={lineItems} taxFields={taxFields} attachments={attachments} links={links} contactDetails={contactDetails} />
                </div>
              </div>
            </ScrollArea>
          </ResizablePanel>
        </ResizablePanelGroup>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-6">
          <InvoiceAISection mockInvoice={mockInvoice} aiReasoning={aiReasoning} aiSuggestions={aiSuggestions} auditTrail={auditTrail} />
          <InvoiceTabsSection mockInvoice={mockInvoice} lineItems={lineItems} taxFields={taxFields} attachments={attachments} links={links} contactDetails={contactDetails} />
        </div>
      )}
    </div>
  );
}

function DocumentViewer({ fileName, zoomLevel, setZoomLevel, currentPage, setCurrentPage, totalPages }: {
  fileName: string;
  zoomLevel: number;
  setZoomLevel: (level: number) => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  totalPages: number;
}) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-3 border-b bg-muted/30">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4" />
          <span className="text-sm font-medium" data-testid="text-document-name">{fileName}</span>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setZoomLevel(Math.max(50, zoomLevel - 10))} data-testid="button-zoom-out">
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="text-xs font-mono w-12 text-center" data-testid="text-zoom-level">{zoomLevel}%</span>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setZoomLevel(Math.min(200, zoomLevel + 10))} data-testid="button-zoom-in">
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" data-testid="button-rotate">
            <RotateCw className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" data-testid="button-download-doc">
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </div>
      
      <ScrollArea className="flex-1">
        <div className="p-4 flex items-center justify-center min-h-full bg-muted/20">
          <div className="bg-white shadow-lg border rounded" style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }} data-testid="document-preview">
            <div className="w-[595px] h-[842px] p-8 space-y-6">
              <div className="text-center border-b pb-4">
                <h2 className="text-2xl font-bold text-gray-800">INVOICE</h2>
                <p className="text-gray-600 mt-1">Acme Corporation</p>
                <p className="text-sm text-gray-500">123 Business Street, Dallas, TX 75001</p>
                <p className="text-sm text-gray-500">Tel: (555) 123-4567 | Email: billing@acmecorp.com</p>
              </div>
              
              <div className="flex justify-between text-sm">
                <div>
                  <p className="font-semibold text-gray-700">Bill To:</p>
                  <p className="text-gray-600">Serrala Inc.</p>
                  <p className="text-gray-500">456 Enterprise Ave</p>
                  <p className="text-gray-500">Austin, TX 78701</p>
                </div>
                <div className="text-right">
                  <p><span className="font-semibold">Invoice #:</span> INV-2024-0042</p>
                  <p><span className="font-semibold">Date:</span> January 10, 2024</p>
                  <p><span className="font-semibold">Due Date:</span> February 24, 2024</p>
                  <p><span className="font-semibold">PO #:</span> PO-2024-1523</p>
                </div>
              </div>
              
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border p-2 text-left">Description</th>
                    <th className="border p-2 text-center w-16">Qty</th>
                    <th className="border p-2 text-right w-24">Unit Price</th>
                    <th className="border p-2 text-right w-24">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border p-2">Dell Laptop - Latitude 5520</td>
                    <td className="border p-2 text-center">2</td>
                    <td className="border p-2 text-right">$400.00</td>
                    <td className="border p-2 text-right">$800.00</td>
                  </tr>
                  <tr>
                    <td className="border p-2">Dell Monitor - 27" 4K</td>
                    <td className="border p-2 text-center">4</td>
                    <td className="border p-2 text-right">$150.00</td>
                    <td className="border p-2 text-right">$600.00</td>
                  </tr>
                  <tr>
                    <td className="border p-2">Wireless Keyboard & Mouse Combo</td>
                    <td className="border p-2 text-center">10</td>
                    <td className="border p-2 text-right">$80.00</td>
                    <td className="border p-2 text-right">$800.00</td>
                  </tr>
                </tbody>
              </table>
              
              <div className="flex justify-end">
                <div className="w-48 text-sm">
                  <div className="flex justify-between py-1"><span>Subtotal:</span><span>$2,200.00</span></div>
                  <div className="flex justify-between py-1"><span>Tax (10%):</span><span>$220.00</span></div>
                  <div className="flex justify-between py-1"><span>State Tax (1.25%):</span><span>$30.00</span></div>
                  <div className="flex justify-between py-1 font-bold border-t"><span>Total:</span><span>$2,450.00</span></div>
                </div>
              </div>
              
              <div className="text-sm text-gray-600 border-t pt-4">
                <p className="font-semibold">Payment Terms: Net 30</p>
                <p>Please remit payment to:</p>
                <p>Bank: First National Bank</p>
                <p>IBAN: US89 3704 0044 0532 0130 00</p>
              </div>
              
              <div className="text-center text-xs text-gray-400 pt-4">
                <p>Thank you for your business!</p>
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>
      
      <div className="flex items-center justify-center gap-4 p-3 border-t bg-muted/30">
        <Button variant="outline" size="sm" disabled={currentPage <= 1} onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} data-testid="button-prev-page">
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-sm" data-testid="text-page-info">Page {currentPage} of {totalPages}</span>
        <Button variant="outline" size="sm" disabled={currentPage >= totalPages} onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} data-testid="button-next-page">
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function InvoiceAISection({ mockInvoice, aiReasoning, aiSuggestions, auditTrail }: {
  mockInvoice: typeof mockInvoiceType;
  aiReasoning: AIReasoning;
  aiSuggestions: AISuggestion[];
  auditTrail: AuditEvent[];
}) {
  return (
    <div className="space-y-6">
      {mockInvoice.status === "Exception" && (
        <Card className="border-destructive" data-testid="card-exception">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              <CardTitle className="text-base" data-testid="text-exception-type">Exception: {mockInvoice.exceptionType}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-destructive/10 border border-destructive/20 rounded-md p-4" data-testid="alert-exception-details">
              <p className="text-sm font-medium">Price Variance Detected</p>
              <p className="text-sm text-muted-foreground mt-1">
                Invoice amount <span className="font-mono font-semibold">$2,450.00</span> exceeds 
                PO amount <span className="font-mono font-semibold">$2,200.00</span> by 
                <span className="font-semibold text-destructive"> 11.4%</span> (above 10% threshold)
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
                        className={`h-full ${risk.status === "low" ? "bg-green-600" : risk.status === "medium" ? "bg-amber-600" : "bg-red-600"}`}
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
  );
}

const mockInvoiceType = {
  invoiceNumber: "",
  documentNumber: "",
  status: "",
  invoiceType: "",
  source: "",
  sourceName: "",
  companyCode: "",
  fiscalYear: "",
  purchasingOrganization: "",
  purchasingGroup: "",
  plant: "",
  documentType: "",
  logicalSystem: "",
  vendorName: "",
  vendorNumber: "",
  supplierVatId: "",
  amount: "",
  netAmount: "",
  balanceAmount: "",
  taxAmount: "",
  discountAmount1: "",
  discountAmount2: "",
  currency: "",
  receiptDate: "",
  receiptTime: "",
  documentDate: "",
  invoiceDate: "",
  postingDate: "",
  baselineDate: "",
  dueDate1: "",
  dueDate2: "",
  netDueDate: "",
  transactionDate: "",
  clearingDate: null as string | null,
  taxCode: "",
  taxRate: "",
  buyerVatId: "",
  paymentTerm: "",
  paymentMethod: "",
  paymentMethodSupplement: "",
  paymentReference: "",
  iban: "",
  checkNumber: null as string | null,
  poNumber: "",
  entrySheet: "",
  deliveryNote: "",
  referenceNumber: "",
  recordNumber: "",
  recordType: "",
  clearingDocument: null as string | null,
  text: "",
  documentHeaderText: "",
  description: "",
  smarteyeDocumentId: "",
  smarteyeOriginalFileName: "",
  smarteyeMessageNumber: "",
  imageUrl: "",
  userName: "",
  erp: "",
  reportingCountry: "",
  ticketType: "",
  expressProcessing: false,
  exceptionType: "",
  glCode: "",
};

function InvoiceTabsSection({ mockInvoice, lineItems, taxFields, attachments, links, contactDetails }: {
  mockInvoice: typeof mockInvoiceType;
  lineItems: LineItem[];
  taxFields: TaxFields;
  attachments: Attachment[];
  links: DocumentLink[];
  contactDetails: ContactDetails;
}) {
  return (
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
              <FieldDisplay label="Invoice Number" value={mockInvoice.invoiceNumber} testId="field-invoice-number" />
              <FieldDisplay label="Document Number" value={mockInvoice.documentNumber} testId="field-document-number" />
              <div>
                <p className="text-xs text-muted-foreground">Status</p>
                <Badge variant={mockInvoice.status === "Exception" ? "destructive" : "default"} data-testid="field-status">{mockInvoice.status}</Badge>
              </div>
              <FieldDisplay label="Invoice Type" value={mockInvoice.invoiceType} testId="field-invoice-type" />
              <FieldDisplay label="Supplier" value={mockInvoice.vendorName} testId="field-supplier" />
              <FieldDisplay label="Supplier Number" value={mockInvoice.vendorNumber} testId="field-supplier-number" />
              <div>
                <p className="text-xs text-muted-foreground">Total Amount</p>
                <p className="text-lg font-semibold font-mono" data-testid="field-total-amount">{mockInvoice.amount}</p>
              </div>
              <FieldDisplay label="Currency" value={mockInvoice.currency} testId="field-currency" />
              <FieldDisplay label="Invoice Date" value={mockInvoice.invoiceDate} testId="field-invoice-date" />
              <FieldDisplay label="Net Due Date" value={mockInvoice.netDueDate} testId="field-net-due-date" />
              <FieldDisplay label="PO Number" value={mockInvoice.poNumber} testId="field-po-number" />
              <FieldDisplay label="Company Code" value={mockInvoice.companyCode} testId="field-company-code" />
              <FieldDisplay label="Source" value={mockInvoice.source} testId="field-source" />
              <FieldDisplay label="Receipt Date" value={mockInvoice.receiptDate} testId="field-receipt-date" />
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="financials" className="mt-6 space-y-6">
        <Card data-testid="card-amounts">
          <CardHeader className="pb-3"><CardTitle className="text-base">Amounts</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <div><p className="text-xs text-muted-foreground">Total Amount</p><p className="text-lg font-semibold font-mono" data-testid="field-total-amount-fin">{mockInvoice.amount}</p></div>
              <div><p className="text-xs text-muted-foreground">Net Amount</p><p className="text-lg font-semibold font-mono" data-testid="field-net-amount">{mockInvoice.netAmount}</p></div>
              <FieldDisplay label="Tax Amount" value={mockInvoice.taxAmount} testId="field-tax-amount" mono />
              <FieldDisplay label="Balance Amount" value={mockInvoice.balanceAmount} testId="field-balance-amount" mono />
              <FieldDisplay label="Discount Amount 1" value={mockInvoice.discountAmount1} testId="field-discount-1" mono />
              <FieldDisplay label="Discount Amount 2" value={mockInvoice.discountAmount2} testId="field-discount-2" mono />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-payment-terms">
          <CardHeader className="pb-3"><CardTitle className="text-base">Payment Terms</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <FieldDisplay label="Payment Term" value={mockInvoice.paymentTerm} testId="field-payment-term" />
              <FieldDisplay label="Payment Method" value={mockInvoice.paymentMethod} testId="field-payment-method" />
              <FieldDisplay label="Baseline Date" value={mockInvoice.baselineDate} testId="field-baseline-date" />
              <FieldDisplay label="Due Date 1" value={mockInvoice.dueDate1} testId="field-due-date-1" />
              <FieldDisplay label="Due Date 2" value={mockInvoice.dueDate2} testId="field-due-date-2" />
              <FieldDisplay label="Net Due Date" value={mockInvoice.netDueDate} testId="field-net-due-date-fin" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-tax-details">
          <CardHeader className="pb-3"><CardTitle className="text-base">Tax Details</CardTitle></CardHeader>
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
            {taxFields.withholdingTax.length > 0 && (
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
          <CardHeader className="pb-3"><CardTitle className="text-base">VAT & Compliance</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <FieldDisplay label="Supplier VAT ID" value={mockInvoice.supplierVatId} testId="field-supplier-vat-id" />
              <FieldDisplay label="Buyer VAT ID" value={mockInvoice.buyerVatId} testId="field-buyer-vat-id" />
              <FieldDisplay label="Reporting Country" value={mockInvoice.reportingCountry} testId="field-reporting-country" />
              <FieldDisplay label="Tax Code" value={mockInvoice.taxCode} testId="field-tax-code" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-erp-system">
          <CardHeader className="pb-3"><CardTitle className="text-base">ERP & System</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <FieldDisplay label="ERP System" value={mockInvoice.erp} testId="field-erp" />
              <FieldDisplay label="Logical System" value={mockInvoice.logicalSystem} testId="field-logical-system" />
              <FieldDisplay label="Document Type" value={mockInvoice.documentType} testId="field-document-type" />
              <FieldDisplay label="Record Type" value={mockInvoice.recordType} testId="field-record-type" />
              <FieldDisplay label="Fiscal Year" value={mockInvoice.fiscalYear} testId="field-fiscal-year" />
              <FieldDisplay label="Posting Date" value={mockInvoice.postingDate} testId="field-posting-date" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-banking">
          <CardHeader className="pb-3"><CardTitle className="text-base">Banking & Payment</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <FieldDisplay label="IBAN" value={mockInvoice.iban} testId="field-iban" mono />
              <FieldDisplay label="Payment Reference" value={mockInvoice.paymentReference} testId="field-payment-reference" />
              <FieldDisplay label="Payment Method Supplement" value={mockInvoice.paymentMethodSupplement} testId="field-payment-method-supplement" />
              <FieldDisplay label="Check Number" value={mockInvoice.checkNumber || "N/A"} testId="field-check-number" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-clearing">
          <CardHeader className="pb-3"><CardTitle className="text-base">Clearing Information</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <FieldDisplay label="Clearing Document" value={mockInvoice.clearingDocument || "Not Cleared"} testId="field-clearing-document" />
              <FieldDisplay label="Clearing Date" value={mockInvoice.clearingDate || "N/A"} testId="field-clearing-date" />
              <FieldDisplay label="Transaction Date" value={mockInvoice.transactionDate} testId="field-transaction-date" />
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="logistics" className="mt-6 space-y-6">
        <Card data-testid="card-purchase-order">
          <CardHeader className="pb-3"><CardTitle className="text-base">Purchase Order</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <FieldDisplay label="PO Number" value={mockInvoice.poNumber} testId="field-po-number-log" />
              <FieldDisplay label="Entry Sheet" value={mockInvoice.entrySheet} testId="field-entry-sheet" />
              <FieldDisplay label="Delivery Note" value={mockInvoice.deliveryNote} testId="field-delivery-note" />
              <FieldDisplay label="Reference Number" value={mockInvoice.referenceNumber} testId="field-reference-number" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-organization">
          <CardHeader className="pb-3"><CardTitle className="text-base">Organization</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <FieldDisplay label="Company Code" value={mockInvoice.companyCode} testId="field-company-code-log" />
              <FieldDisplay label="Plant" value={mockInvoice.plant} testId="field-plant" />
              <FieldDisplay label="Purchasing Organization" value={mockInvoice.purchasingOrganization} testId="field-purchasing-org" />
              <FieldDisplay label="Purchasing Group" value={mockInvoice.purchasingGroup} testId="field-purchasing-group" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-smarteye">
          <CardHeader className="pb-3"><CardTitle className="text-base">SmartEye / Document Capture</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <FieldDisplay label="SmartEye Document ID" value={mockInvoice.smarteyeDocumentId} testId="field-smarteye-id" mono />
              <FieldDisplay label="Original File Name" value={mockInvoice.smarteyeOriginalFileName} testId="field-smarteye-filename" />
              <FieldDisplay label="Message Number" value={mockInvoice.smarteyeMessageNumber} testId="field-smarteye-message" />
              <FieldDisplay label="Source Name" value={mockInvoice.sourceName} testId="field-source-name" />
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
          <CardHeader className="pb-3"><CardTitle className="text-base">Line Items ({lineItems.length})</CardTitle></CardHeader>
          <CardContent>
            <div className="border rounded-md overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">#</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Qty</TableHead>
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
                      <TableCell><Badge variant={item.amountType === "Debit" ? "default" : "outline"}>{item.amountType}</Badge></TableCell>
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
                        <FieldDisplay label="PO Number" value={item.poNumber} />
                        <FieldDisplay label="Order Number" value={item.orderNumber} />
                        <FieldDisplay label="Profit Center" value={item.profitCenter} />
                        <FieldDisplay label="Tax Jurisdiction" value={item.taxJurisdiction} />
                        <FieldDisplay label="Asset Transaction Type" value={item.assetTransactionType} />
                        <FieldDisplay label="Reference Date" value={item.referenceDate} />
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
                      <p className="text-xs text-muted-foreground">{file.fileType} • {(file.fileSize / 1024 / 1024).toFixed(2)} MB • Uploaded {file.uploadedAt}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" data-testid={`button-download-${file.id}`}><Download className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" data-testid={`button-view-${file.id}`}><Eye className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" data-testid={`button-delete-${file.id}`}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-links">
          <CardHeader className="pb-3"><CardTitle className="text-base">Related Documents ({links.length})</CardTitle></CardHeader>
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
          <CardHeader className="pb-3"><CardTitle className="text-base">Vendor Contact Details</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <FieldDisplay label="Contact Name" value={contactDetails.name} testId="field-contact-name" />
              <FieldDisplay label="Department" value={contactDetails.department} testId="field-contact-department" />
              <FieldDisplay label="Email" value={contactDetails.email} testId="field-contact-email" />
              <FieldDisplay label="Phone" value={contactDetails.phone} testId="field-contact-phone" />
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
          <CardHeader className="pb-3"><CardTitle className="text-base">Additional Information</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-4">
              <FieldDisplay label="Document Header Text" value={mockInvoice.documentHeaderText} testId="field-header-text" />
              <FieldDisplay label="Description" value={mockInvoice.description} testId="field-description" />
              <FieldDisplay label="Text" value={mockInvoice.text} testId="field-text" />
              <FieldDisplay label="User Name (Creator)" value={mockInvoice.userName} testId="field-username" />
              <FieldDisplay label="Record Number" value={mockInvoice.recordNumber} testId="field-record-number" />
              <FieldDisplay label="Ticket Type" value={mockInvoice.ticketType} testId="field-ticket-type" />
              <div>
                <p className="text-xs text-muted-foreground">Express Processing</p>
                <Badge variant={mockInvoice.expressProcessing ? "default" : "outline"} data-testid="field-express-processing">
                  {mockInvoice.expressProcessing ? "Yes" : "No"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}

function FieldDisplay({ label, value, testId, mono }: { label: string; value: string; testId?: string; mono?: boolean }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`text-sm font-medium ${mono ? 'font-mono' : ''}`} data-testid={testId}>{value}</p>
    </div>
  );
}
