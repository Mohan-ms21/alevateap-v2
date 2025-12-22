import { useState } from "react";
import { useRoute, Link } from "wouter";
import { ArrowLeft, AlertTriangle, CheckCircle, Brain, FileText, TrendingUp, Mail, Plus, Download, Eye, ExternalLink, Trash2, Paperclip, PanelLeftClose, PanelLeft, ZoomIn, ZoomOut, RotateCw, ChevronLeft, ChevronRight, MessageSquare, Send, AtSign, Lock, Globe, Cpu, Zap, Bot, User, Clock, ChevronDown, ChevronUp, Lightbulb, Target, Shield, Settings, ArrowRight, Sparkles, CircleDot, GitBranch, Workflow, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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

interface Comment {
  id: string;
  user: string;
  userInitials: string;
  timestamp: string;
  content: string;
  isInternal: boolean;
  mentions: string[];
}

interface AgentAction {
  agentName: string;
  agentType: string;
  action: string;
  timestamp: string;
  duration: string;
  status: "completed" | "in_progress" | "failed";
  chainOfThought: string[];
  decision: string;
  confidence: number;
  dataPoints: { label: string; value: string }[];
}

interface AuditEvent {
  timestamp: string;
  event: string;
  user: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  processingMode?: "rule" | "ai_assisted" | "agentic";
  agentActions?: AgentAction[];
  ruleDetails?: { ruleName: string; conditions: string[]; outcome: string };
}

interface AIReasoning {
  decision: string;
  confidence: string;
  reasoning: string[];
  riskScores: RiskScore[];
}

function ProcessingModeIcon({ mode }: { mode: string }) {
  switch (mode) {
    case "rule": return <Settings className="h-4 w-4" />;
    case "ai_assisted": return <Sparkles className="h-4 w-4" />;
    case "agentic": return <Bot className="h-4 w-4" />;
    default: return <CircleDot className="h-4 w-4" />;
  }
}

function ProcessingModeBadge({ mode }: { mode: string }) {
  switch (mode) {
    case "rule": return <Badge variant="outline" className="text-xs">Rule-Based</Badge>;
    case "ai_assisted": return <Badge variant="secondary" className="text-xs">AI-Assisted</Badge>;
    case "agentic": return <Badge className="text-xs bg-purple-600">Agentic AI</Badge>;
    default: return <Badge variant="outline" className="text-xs">Unknown</Badge>;
  }
}

export default function InvoiceDetail() {
  const [, params] = useRoute("/invoices/:id");
  const invoiceId = params?.id || "INV-2024-0042";
  const [showDocumentViewer, setShowDocumentViewer] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoomLevel, setZoomLevel] = useState(100);
  const totalPages = 2;
  const [newComment, setNewComment] = useState("");
  const [isInternalComment, setIsInternalComment] = useState(true);
  const [expandedAgentActions, setExpandedAgentActions] = useState<string[]>([]);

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
    processingMode: "agentic" as "rule" | "ai_assisted" | "agentic",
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

  const comments: Comment[] = [
    {
      id: "1",
      user: "John Smith",
      userInitials: "JS",
      timestamp: "2024-01-15 15:30:00",
      content: "Price variance detected on line item #3. @Maria Garcia can you verify this with the supplier?",
      isInternal: true,
      mentions: ["Maria Garcia"],
    },
    {
      id: "2",
      user: "Maria Garcia",
      userInitials: "MG",
      timestamp: "2024-01-15 16:45:00",
      content: "Contacted supplier. They confirmed price increase due to supply chain issues. Will update with documentation.",
      isInternal: true,
      mentions: [],
    },
    {
      id: "3",
      user: "Sarah Johnson",
      userInitials: "SJ",
      timestamp: "2024-01-16 09:15:00",
      content: "Please find the attached price justification letter for the keyboard & mouse combo price increase.",
      isInternal: false,
      mentions: [],
    },
    {
      id: "4",
      user: "John Smith",
      userInitials: "JS",
      timestamp: "2024-01-16 10:00:00",
      content: "@David Chen please review and approve the price variance based on supplier documentation.",
      isInternal: true,
      mentions: ["David Chen"],
    },
  ];

  const users = [
    { name: "John Smith", initials: "JS" },
    { name: "Maria Garcia", initials: "MG" },
    { name: "David Chen", initials: "DC" },
    { name: "Lisa Wang", initials: "LW" },
    { name: "Robert Brown", initials: "RB" },
  ];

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

  const agenticAuditTrail: AuditEvent[] = [
    {
      timestamp: "2024-01-15 14:35:22",
      event: "Invoice Received via Email",
      user: "System",
      icon: Mail,
      color: "text-blue-600",
      processingMode: "agentic",
    },
    {
      timestamp: "2024-01-15 14:35:24",
      event: "Document Intelligence Agent - OCR & Extraction",
      user: "Document Intelligence Agent",
      icon: Bot,
      color: "text-purple-600",
      processingMode: "agentic",
      agentActions: [{
        agentName: "Document Intelligence Agent",
        agentType: "Core Agent",
        action: "Extract invoice data from PDF document",
        timestamp: "2024-01-15 14:35:24",
        duration: "2.3s",
        status: "completed",
        chainOfThought: [
          "Received PDF document (1.2MB, 2 pages)",
          "Applied OCR with 99.2% confidence threshold",
          "Detected invoice template: Standard US Commercial Invoice",
          "Extracted 47 data fields with average confidence 96.8%",
          "Identified 3 line items with itemized pricing",
          "Cross-referenced vendor ID with master data - Match found",
          "Validated date formats and currency symbols"
        ],
        decision: "Successfully extracted all invoice data with high confidence",
        confidence: 97,
        dataPoints: [
          { label: "Fields Extracted", value: "47" },
          { label: "OCR Confidence", value: "99.2%" },
          { label: "Processing Time", value: "2.3s" },
        ],
      }],
    },
    {
      timestamp: "2024-01-15 14:35:27",
      event: "Matching Specialist Agent - 3-Way Match",
      user: "Matching Specialist Agent",
      icon: Target,
      color: "text-green-600",
      processingMode: "agentic",
      agentActions: [{
        agentName: "Matching Specialist Agent",
        agentType: "Core Agent",
        action: "Perform 3-way match validation",
        timestamp: "2024-01-15 14:35:27",
        duration: "1.8s",
        status: "completed",
        chainOfThought: [
          "Retrieved PO-2024-1523 from ERP system",
          "Retrieved GR-2024-0832 (Goods Receipt) from ERP",
          "Comparing invoice quantities with PO quantities...",
          "Line 00010: Invoice Qty (2) = PO Qty (2) = GR Qty (2) ✓",
          "Line 00020: Invoice Qty (4) = PO Qty (4) = GR Qty (4) ✓",
          "Line 00030: Invoice Qty (10) = PO Qty (10) = GR Qty (10) ✓",
          "Comparing prices: Line 00030 shows variance of 18%",
          "Price variance exceeds configured 10% tolerance",
          "Flagging for exception handling"
        ],
        decision: "3-way quantity match successful. Price variance detected on line 00030",
        confidence: 94,
        dataPoints: [
          { label: "Quantity Match", value: "100%" },
          { label: "Price Match", value: "Variance Detected" },
          { label: "Lines Validated", value: "3/3" },
        ],
      }],
    },
    {
      timestamp: "2024-01-15 14:35:29",
      event: "Auto Coder Agent - GL Account Assignment",
      user: "Auto Coder Agent",
      icon: Zap,
      color: "text-amber-600",
      processingMode: "agentic",
      agentActions: [{
        agentName: "Auto Coder Agent",
        agentType: "Core Agent",
        action: "Assign GL accounts and cost objects",
        timestamp: "2024-01-15 14:35:29",
        duration: "0.9s",
        status: "completed",
        chainOfThought: [
          "Analyzing invoice line items for categorization",
          "Item 'Dell Laptop' matches pattern: IT Equipment",
          "Historical coding for vendor: 95% uses GL-5100",
          "Cost center CC-1000 (IT Department) is valid",
          "Profit center PC-100 active and accepting postings",
          "All line items coded to GL-5100 (IT Equipment)",
          "Tax codes validated against jurisdiction"
        ],
        decision: "All items coded to GL-5100 with 98% confidence based on historical patterns",
        confidence: 98,
        dataPoints: [
          { label: "GL Account", value: "GL-5100" },
          { label: "Cost Center", value: "CC-1000" },
          { label: "Coding Method", value: "ML Pattern" },
        ],
      }],
    },
    {
      timestamp: "2024-01-15 14:35:31",
      event: "Compliance Validator Agent - Policy Check",
      user: "Compliance Validator Agent",
      icon: Shield,
      color: "text-red-600",
      processingMode: "agentic",
      agentActions: [{
        agentName: "Compliance Validator Agent",
        agentType: "Core Agent",
        action: "Validate against compliance policies",
        timestamp: "2024-01-15 14:35:31",
        duration: "1.2s",
        status: "completed",
        chainOfThought: [
          "Loading active compliance rules for company code US01",
          "Checking Rule #1: Price variance tolerance (10%) - FAILED",
          "Checking Rule #2: Vendor approval status - PASSED",
          "Checking Rule #3: Budget availability - PASSED",
          "Checking Rule #4: Duplicate invoice detection - PASSED",
          "Checking Rule #5: VAT validation - PASSED",
          "1 compliance violation detected: Price variance 11.4%",
          "Exception routing required per policy"
        ],
        decision: "Compliance check failed: Price variance exceeds tolerance. Routing to exception handling.",
        confidence: 100,
        dataPoints: [
          { label: "Rules Checked", value: "5" },
          { label: "Violations", value: "1" },
          { label: "Exception Required", value: "Yes" },
        ],
      }],
    },
    {
      timestamp: "2024-01-15 14:35:33",
      event: "Exception Resolver Agent - Analysis",
      user: "Exception Resolver Agent",
      icon: Lightbulb,
      color: "text-orange-600",
      processingMode: "agentic",
      agentActions: [{
        agentName: "Exception Resolver Agent",
        agentType: "Core Agent",
        action: "Analyze exception and suggest resolution",
        timestamp: "2024-01-15 14:35:33",
        duration: "3.5s",
        status: "completed",
        chainOfThought: [
          "Analyzing price variance exception for line 00030",
          "Querying historical data: 15 similar invoices from Acme Corp",
          "Historical variance range: 8-12% (all approved)",
          "Fetching market data for IT peripherals Q1 2024",
          "Market shows 9-13% price increase industry-wide",
          "Vendor risk score: Low (8/100)",
          "No fraud indicators in past 24 months",
          "Generating resolution recommendations...",
          "Option 1: Approve with documented justification (94% confidence)",
          "Option 2: Request vendor credit for variance (72% confidence)",
          "Option 3: Escalate to AP Manager (needed if > 15% variance)",
          "Recommending Option 1 based on market conditions"
        ],
        decision: "Recommend approval with market-based justification. Variance within acceptable industry trends.",
        confidence: 94,
        dataPoints: [
          { label: "Historical Approvals", value: "15/15" },
          { label: "Market Trend", value: "+9-13%" },
          { label: "Fraud Risk", value: "Low" },
        ],
      }],
    },
    {
      timestamp: "2024-01-15 14:35:35",
      event: "Human-in-the-Loop Required",
      user: "System",
      icon: User,
      color: "text-blue-600",
      processingMode: "agentic",
    },
    {
      timestamp: "2024-01-15 14:40:12",
      event: "Routed to Approver",
      user: "Approval Agent",
      icon: CheckCircle,
      color: "text-green-600",
      processingMode: "agentic",
      agentActions: [{
        agentName: "Approval Agent",
        agentType: "Core Agent",
        action: "Route to appropriate approver",
        timestamp: "2024-01-15 14:40:12",
        duration: "0.5s",
        status: "completed",
        chainOfThought: [
          "Exception type: Price Variance",
          "Variance amount: $250 (11.4%)",
          "Checking approval matrix...",
          "Amount within L1 approval limit ($5,000)",
          "Assigned approver: David Chen (AP Manager)",
          "Notification sent via email and in-app",
          "SLA timer started: 24 hours"
        ],
        decision: "Routed to David Chen for L1 approval. Awaiting human decision.",
        confidence: 100,
        dataPoints: [
          { label: "Approver", value: "David Chen" },
          { label: "Approval Level", value: "L1" },
          { label: "SLA", value: "24 hours" },
        ],
      }],
    },
  ];

  const toggleAgentAction = (timestamp: string) => {
    setExpandedAgentActions(prev =>
      prev.includes(timestamp)
        ? prev.filter(t => t !== timestamp)
        : [...prev, timestamp]
    );
  };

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
              <ProcessingModeBadge mode={mockInvoice.processingMode} />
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
                <InvoiceContent 
                  mockInvoice={mockInvoice}
                  lineItems={lineItems}
                  taxFields={taxFields}
                  attachments={attachments}
                  links={links}
                  contactDetails={contactDetails}
                  aiReasoning={aiReasoning}
                  aiSuggestions={aiSuggestions}
                  auditTrail={agenticAuditTrail}
                  comments={comments}
                  users={users}
                  newComment={newComment}
                  setNewComment={setNewComment}
                  isInternalComment={isInternalComment}
                  setIsInternalComment={setIsInternalComment}
                  expandedAgentActions={expandedAgentActions}
                  toggleAgentAction={toggleAgentAction}
                />
              </div>
            </ScrollArea>
          </ResizablePanel>
        </ResizablePanelGroup>
      ) : (
        <InvoiceContent 
          mockInvoice={mockInvoice}
          lineItems={lineItems}
          taxFields={taxFields}
          attachments={attachments}
          links={links}
          contactDetails={contactDetails}
          aiReasoning={aiReasoning}
          aiSuggestions={aiSuggestions}
          auditTrail={agenticAuditTrail}
          comments={comments}
          users={users}
          newComment={newComment}
          setNewComment={setNewComment}
          isInternalComment={isInternalComment}
          setIsInternalComment={setIsInternalComment}
          expandedAgentActions={expandedAgentActions}
          toggleAgentAction={toggleAgentAction}
        />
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

interface InvoiceContentProps {
  mockInvoice: any;
  lineItems: LineItem[];
  taxFields: TaxFields;
  attachments: Attachment[];
  links: DocumentLink[];
  contactDetails: ContactDetails;
  aiReasoning: AIReasoning;
  aiSuggestions: AISuggestion[];
  auditTrail: AuditEvent[];
  comments: Comment[];
  users: { name: string; initials: string }[];
  newComment: string;
  setNewComment: (value: string) => void;
  isInternalComment: boolean;
  setIsInternalComment: (value: boolean) => void;
  expandedAgentActions: string[];
  toggleAgentAction: (timestamp: string) => void;
}

function InvoiceContent({
  mockInvoice,
  lineItems,
  taxFields,
  attachments,
  links,
  contactDetails,
  aiReasoning,
  aiSuggestions,
  auditTrail,
  comments,
  users,
  newComment,
  setNewComment,
  isInternalComment,
  setIsInternalComment,
  expandedAgentActions,
  toggleAgentAction,
}: InvoiceContentProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-6">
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
                          className={`h-full ${risk.status === "low" ? "bg-green-600" : risk.status === "medium" ? "bg-amber-600" : risk.status === "none" ? "bg-gray-400" : "bg-red-600"}`}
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
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="h-5 w-5" />
                <CardTitle className="text-base">Audit Trail</CardTitle>
              </div>
              <ProcessingModeBadge mode={mockInvoice.processingMode} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {auditTrail.map((event, idx) => (
                <div key={idx} data-testid={`audit-event-${idx}`}>
                  <div 
                    className={`flex gap-3 p-2 rounded-md ${event.agentActions ? 'hover-elevate cursor-pointer' : ''}`}
                    onClick={() => event.agentActions && toggleAgentAction(event.timestamp)}
                  >
                    <div className="flex flex-col items-center">
                      <div className={`rounded-full p-1.5 ${event.color} bg-muted`}>
                        <event.icon className="h-3 w-3" />
                      </div>
                      {idx < auditTrail.length - 1 && <div className="w-0.5 flex-1 bg-border mt-1 min-h-[24px]" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium">{event.event}</p>
                        {event.agentActions && (
                          expandedAgentActions.includes(event.timestamp) 
                            ? <ChevronUp className="h-4 w-4 text-muted-foreground" />
                            : <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{event.user}</p>
                      <p className="text-xs text-muted-foreground">{event.timestamp}</p>
                    </div>
                  </div>
                  
                  {event.agentActions && expandedAgentActions.includes(event.timestamp) && (
                    <div className="ml-8 mt-2 mb-4">
                      {event.agentActions.map((action, actionIdx) => (
                        <div key={actionIdx} className="border rounded-md p-4 bg-muted/30 space-y-4" data-testid={`agent-action-${idx}-${actionIdx}`}>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Bot className="h-4 w-4 text-purple-600" />
                              <span className="text-sm font-semibold">{action.agentName}</span>
                              <Badge variant="outline" className="text-xs">{action.agentType}</Badge>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant={action.status === "completed" ? "secondary" : action.status === "failed" ? "destructive" : "default"}>
                                {action.status}
                              </Badge>
                              <span className="text-xs text-muted-foreground">{action.duration}</span>
                            </div>
                          </div>
                          
                          <div>
                            <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1">
                              <Workflow className="h-3 w-3" /> Chain of Thought
                            </p>
                            <div className="space-y-1 pl-4 border-l-2 border-purple-200">
                              {action.chainOfThought.map((thought, thoughtIdx) => (
                                <p key={thoughtIdx} className="text-xs text-muted-foreground flex items-start gap-2">
                                  <ArrowRight className="h-3 w-3 mt-0.5 shrink-0 text-purple-400" />
                                  <span>{thought}</span>
                                </p>
                              ))}
                            </div>
                          </div>
                          
                          <div className="bg-purple-50 dark:bg-purple-950/30 p-3 rounded-md">
                            <p className="text-xs font-semibold mb-1 flex items-center gap-1">
                              <Lightbulb className="h-3 w-3 text-purple-600" /> Decision
                            </p>
                            <p className="text-sm">{action.decision}</p>
                            <div className="flex items-center gap-2 mt-2">
                              <span className="text-xs text-muted-foreground">Confidence:</span>
                              <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden max-w-24">
                                <div className="h-full bg-purple-600" style={{ width: `${action.confidence}%` }} />
                              </div>
                              <span className="text-xs font-mono">{action.confidence}%</span>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-2">
                            {action.dataPoints.map((dp, dpIdx) => (
                              <div key={dpIdx} className="text-center p-2 bg-background rounded-md">
                                <p className="text-xs text-muted-foreground">{dp.label}</p>
                                <p className="text-sm font-semibold">{dp.value}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card data-testid="card-summary">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-4">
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
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-financials">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Financials</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <p className="text-sm font-semibold mb-3">Amounts</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-4">
                <div><p className="text-xs text-muted-foreground">Total Amount</p><p className="text-lg font-semibold font-mono" data-testid="field-total-amount-fin">{mockInvoice.amount}</p></div>
                <div><p className="text-xs text-muted-foreground">Net Amount</p><p className="text-lg font-semibold font-mono" data-testid="field-net-amount">{mockInvoice.netAmount}</p></div>
                <FieldDisplay label="Tax Amount" value={mockInvoice.taxAmount} testId="field-tax-amount" mono />
                <FieldDisplay label="Balance Amount" value={mockInvoice.balanceAmount} testId="field-balance-amount" mono />
                <FieldDisplay label="Discount Amount 1" value={mockInvoice.discountAmount1} testId="field-discount-1" mono />
                <FieldDisplay label="Discount Amount 2" value={mockInvoice.discountAmount2} testId="field-discount-2" mono />
              </div>
            </div>

            <div className="border-t pt-4">
              <p className="text-sm font-semibold mb-3">Payment Information</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-4">
                <FieldDisplay label="Payment Term" value={mockInvoice.paymentTerm} testId="field-payment-term" />
                <FieldDisplay label="Payment Method" value={mockInvoice.paymentMethod} testId="field-payment-method" />
                <FieldDisplay label="Baseline Date" value={mockInvoice.baselineDate} testId="field-baseline-date" />
                <FieldDisplay label="Due Date 1" value={mockInvoice.dueDate1} testId="field-due-date-1" />
                <FieldDisplay label="Due Date 2" value={mockInvoice.dueDate2} testId="field-due-date-2" />
                <FieldDisplay label="IBAN" value={mockInvoice.iban} testId="field-iban" mono />
              </div>
            </div>

            <div className="border-t pt-4">
              <p className="text-sm font-semibold mb-3">Tax Details</p>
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
          </CardContent>
        </Card>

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
                    <TableHead className="text-right">Qty</TableHead>
                    <TableHead>UoM</TableHead>
                    <TableHead className="text-right">Net Value</TableHead>
                    <TableHead>GL Account</TableHead>
                    <TableHead>Cost Center</TableHead>
                    <TableHead>Tax Code</TableHead>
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
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="mt-4 pt-4 border-t">
              <p className="text-sm font-semibold mb-3">Additional Line Item Details</p>
              <div className="space-y-2">
                {lineItems.map((item, idx) => (
                  <Collapsible key={idx}>
                    <CollapsibleTrigger asChild>
                      <div className="flex items-center justify-between p-3 border rounded-md cursor-pointer hover-elevate" data-testid={`line-item-details-${idx}`}>
                        <span className="font-medium text-sm">Line {item.poItemNumber}: {item.description}</span>
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="p-4 border border-t-0 rounded-b-md bg-muted/30">
                        <div className="grid grid-cols-3 gap-x-6 gap-y-3">
                          <FieldDisplay label="PO Number" value={item.poNumber} />
                          <FieldDisplay label="Order Number" value={item.orderNumber} />
                          <FieldDisplay label="Profit Center" value={item.profitCenter} />
                          <FieldDisplay label="Tax Jurisdiction" value={item.taxJurisdiction} />
                          <FieldDisplay label="Asset Transaction Type" value={item.assetTransactionType} />
                          <FieldDisplay label="Reference Date" value={item.referenceDate} />
                        </div>
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-comments">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                <CardTitle className="text-base">Comments ({comments.length})</CardTitle>
              </div>
              <Tabs defaultValue="all" className="w-auto">
                <TabsList className="h-8">
                  <TabsTrigger value="all" className="text-xs px-2" data-testid="tab-comments-all">All</TabsTrigger>
                  <TabsTrigger value="internal" className="text-xs px-2" data-testid="tab-comments-internal">
                    <Lock className="h-3 w-3 mr-1" />Internal
                  </TabsTrigger>
                  <TabsTrigger value="supplier" className="text-xs px-2" data-testid="tab-comments-supplier">
                    <Globe className="h-3 w-3 mr-1" />Supplier
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {comments.map((comment) => (
                <div 
                  key={comment.id} 
                  className={`p-3 rounded-md border ${comment.isInternal ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800' : 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800'}`}
                  data-testid={`comment-${comment.id}`}
                >
                  <div className="flex items-start gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className={comment.isInternal ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}>
                        {comment.userInitials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold">{comment.user}</span>
                        <Badge variant="outline" className="text-xs">
                          {comment.isInternal ? (
                            <><Lock className="h-3 w-3 mr-1" />Internal</>
                          ) : (
                            <><Globe className="h-3 w-3 mr-1" />Supplier</>
                          )}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{comment.timestamp}</span>
                      </div>
                      <p className="text-sm">
                        {comment.content.split(/(@\w+\s\w+)/g).map((part, i) => 
                          part.startsWith('@') ? (
                            <span key={i} className="text-primary font-medium bg-primary/10 px-1 rounded">{part}</span>
                          ) : part
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Switch 
                    id="internal-comment" 
                    checked={isInternalComment} 
                    onCheckedChange={setIsInternalComment}
                    data-testid="switch-internal-comment"
                  />
                  <Label htmlFor="internal-comment" className="text-sm flex items-center gap-1">
                    {isInternalComment ? (
                      <><Lock className="h-3 w-3" /> Internal comment (hidden from supplier)</>
                    ) : (
                      <><Globe className="h-3 w-3" /> Supplier visible comment</>
                    )}
                  </Label>
                </div>
                <Button variant="ghost" size="sm" data-testid="button-mention-user">
                  <AtSign className="h-4 w-4 mr-1" />
                  Mention
                </Button>
              </div>
              <div className="flex gap-2">
                <Textarea
                  placeholder="Add a comment... Use @ to mention users"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="min-h-20"
                  data-testid="input-new-comment"
                />
              </div>
              <div className="flex justify-end">
                <Button size="sm" data-testid="button-send-comment">
                  <Send className="h-4 w-4 mr-2" />
                  Send Comment
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-attachments">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base">Attachments & Related Documents</CardTitle>
            <Button variant="outline" size="sm" data-testid="button-add-attachment">
              <Plus className="h-4 w-4 mr-2" />
              Add
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-semibold mb-2">Attachments ({attachments.length})</p>
              <div className="space-y-2">
                {attachments.map((file) => (
                  <div key={file.id} className="flex items-center justify-between p-3 border rounded-md hover-elevate" data-testid={`attachment-${file.id}`}>
                    <div className="flex items-center gap-3">
                      <Paperclip className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">{file.fileName}</p>
                        <p className="text-xs text-muted-foreground">{file.fileType} • {(file.fileSize / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" data-testid={`button-download-${file.id}`}><Download className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" data-testid={`button-view-${file.id}`}><Eye className="h-4 w-4" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t pt-4">
              <p className="text-sm font-semibold mb-2">Related Documents ({links.length})</p>
              <div className="space-y-2">
                {links.map((link) => (
                  <div key={link.id} className="flex items-center justify-between p-3 border rounded-md hover-elevate" data-testid={`link-${link.id}`}>
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-primary" />
                      <div>
                        <p className="text-sm font-medium">{link.documentNumber}</p>
                        <p className="text-xs text-muted-foreground">{link.type}</p>
                      </div>
                    </div>
                    <Link href={link.url}>
                      <Button variant="ghost" size="sm" data-testid={`button-view-link-${link.id}`}>
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-contacts">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Vendor Contact</CardTitle>
          </CardHeader>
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
      </div>
    </div>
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
