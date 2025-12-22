import { useState } from "react";
import { useRoute, Link } from "wouter";
import { ArrowLeft, AlertTriangle, CheckCircle, Brain, FileText, Download, PanelLeftClose, PanelLeft, ZoomIn, ZoomOut, RotateCw, ChevronLeft, ChevronRight, MessageSquare, Send, Lock, Globe, Bot, ChevronDown, ChevronUp, Lightbulb, Target, Shield, Zap, Mail, Calendar, Building2, CreditCard, Package, User, Clock, Edit2, Copy, ExternalLink } from "lucide-react";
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
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface InvoiceHeader {
  source: string;
  invoiceType: string;
  invoiceNumber: string;
  supplierName: string;
  supplierId: string;
  invoiceDate: string;
  receivedDate: string;
  postingDate: string;
  dueDate: string;
  currency: string;
  totalNetAmount: number;
  taxAmount: number;
  totalGrossAmount: number;
  poNumber: string;
  contractReference: string;
  paymentTerms: string;
  currentAssignee: string;
  status: string;
  exceptionType?: string;
}

interface LineItem {
  id: string;
  lineType: string;
  description: string;
  quantity: number;
  uom: string;
  unitPrice: number;
  lineAmount: number;
  glAccount: string;
  costCenter: string;
  projectWbs: string;
  poNumber: string;
  poLineRef: number;
  grnReference: string;
  variance?: { amount: number; percent: number };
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
  agentActions?: AgentAction[];
}

function formatCurrency(amount: number, currency: string = "USD"): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}

function isOverdue(dueDate: string): boolean {
  return new Date(dueDate) < new Date();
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

  const invoice: InvoiceHeader = {
    source: "Email",
    invoiceType: "Standard Invoice",
    invoiceNumber: "INV-2024-0042",
    supplierName: "Acme Corporation",
    supplierId: "SUP-10234",
    invoiceDate: "2024-01-10",
    receivedDate: "2024-01-15",
    postingDate: "2024-01-15",
    dueDate: "2024-02-09",
    currency: "USD",
    totalNetAmount: 2200.00,
    taxAmount: 250.00,
    totalGrossAmount: 2450.00,
    poNumber: "PO-2024-1523",
    contractReference: "",
    paymentTerms: "Net 30",
    currentAssignee: "David Chen",
    status: "Exception",
    exceptionType: "Price Variance",
  };

  const lineItems: LineItem[] = [
    {
      id: "1",
      lineType: "Item",
      description: "Dell Laptop - Latitude 5520",
      quantity: 2,
      uom: "EA",
      unitPrice: 400.00,
      lineAmount: 800.00,
      glAccount: "5100-IT Equipment",
      costCenter: "CC-1000 IT Dept",
      projectWbs: "",
      poNumber: "PO-2024-1523",
      poLineRef: 10,
      grnReference: "GRN-2024-0832",
    },
    {
      id: "2",
      lineType: "Item",
      description: "Dell Monitor - 27\" 4K UHD",
      quantity: 4,
      uom: "EA",
      unitPrice: 150.00,
      lineAmount: 600.00,
      glAccount: "5100-IT Equipment",
      costCenter: "CC-1000 IT Dept",
      projectWbs: "",
      poNumber: "PO-2024-1523",
      poLineRef: 20,
      grnReference: "GRN-2024-0832",
    },
    {
      id: "3",
      lineType: "Item",
      description: "Wireless Keyboard & Mouse Combo",
      quantity: 10,
      uom: "EA",
      unitPrice: 80.00,
      lineAmount: 800.00,
      glAccount: "5100-IT Equipment",
      costCenter: "CC-1000 IT Dept",
      projectWbs: "",
      poNumber: "PO-2024-1523",
      poLineRef: 30,
      grnReference: "GRN-2024-0832",
      variance: { amount: 250, percent: 45.45 },
    },
  ];

  const comments: Comment[] = [
    {
      id: "1",
      user: "John Smith",
      userInitials: "JS",
      timestamp: "2024-01-15 15:30",
      content: "Price variance detected on line item #3. @Maria Garcia can you verify this with the supplier?",
      isInternal: true,
      mentions: ["Maria Garcia"],
    },
    {
      id: "2",
      user: "Maria Garcia",
      userInitials: "MG",
      timestamp: "2024-01-15 16:45",
      content: "Contacted supplier. They confirmed price increase due to supply chain issues.",
      isInternal: true,
      mentions: [],
    },
    {
      id: "3",
      user: "Sarah Johnson",
      userInitials: "SJ",
      timestamp: "2024-01-16 09:15",
      content: "Price justification letter attached for the keyboard & mouse combo increase.",
      isInternal: false,
      mentions: [],
    },
  ];

  const users = [
    { name: "John Smith", initials: "JS" },
    { name: "Maria Garcia", initials: "MG" },
    { name: "David Chen", initials: "DC" },
  ];

  const auditTrail: AuditEvent[] = [
    {
      timestamp: "2024-01-15 14:35:22",
      event: "Invoice Received via Email",
      user: "System",
      icon: Mail,
      color: "text-blue-600",
    },
    {
      timestamp: "2024-01-15 14:35:24",
      event: "Document Intelligence - OCR & Extraction",
      user: "AI Agent",
      icon: Bot,
      color: "text-purple-600",
      agentActions: [{
        agentName: "Document Intelligence Agent",
        agentType: "Core Agent",
        action: "Extract invoice data from PDF",
        timestamp: "2024-01-15 14:35:24",
        duration: "2.3s",
        status: "completed",
        chainOfThought: [
          "Received PDF document (1.2MB, 2 pages)",
          "Applied OCR with 99.2% confidence",
          "Extracted 47 data fields",
          "Cross-referenced vendor ID with master data"
        ],
        decision: "Successfully extracted all invoice data",
        confidence: 97,
        dataPoints: [
          { label: "Fields Extracted", value: "47" },
          { label: "OCR Confidence", value: "99.2%" },
        ],
      }],
    },
    {
      timestamp: "2024-01-15 14:35:27",
      event: "3-Way Match Validation",
      user: "Matching Agent",
      icon: Target,
      color: "text-green-600",
      agentActions: [{
        agentName: "Matching Specialist Agent",
        agentType: "Core Agent",
        action: "Perform 3-way match",
        timestamp: "2024-01-15 14:35:27",
        duration: "1.8s",
        status: "completed",
        chainOfThought: [
          "Retrieved PO-2024-1523 from ERP",
          "Quantity match: 100% success",
          "Price variance detected on line 30: +45.45%",
          "Flagging for exception handling"
        ],
        decision: "Quantity match passed. Price variance exception triggered.",
        confidence: 94,
        dataPoints: [
          { label: "Quantity Match", value: "100%" },
          { label: "Price Variance", value: "+$250" },
        ],
      }],
    },
    {
      timestamp: "2024-01-15 14:35:31",
      event: "Compliance Check Failed",
      user: "Compliance Agent",
      icon: Shield,
      color: "text-red-600",
      agentActions: [{
        agentName: "Compliance Validator Agent",
        agentType: "Core Agent",
        action: "Validate compliance policies",
        timestamp: "2024-01-15 14:35:31",
        duration: "1.2s",
        status: "completed",
        chainOfThought: [
          "Price variance 45.45% exceeds 10% tolerance",
          "Vendor approval status: PASSED",
          "Duplicate check: PASSED",
          "Exception routing required"
        ],
        decision: "Price variance exceeds tolerance. Routing to approver.",
        confidence: 100,
        dataPoints: [
          { label: "Rules Checked", value: "5" },
          { label: "Violations", value: "1" },
        ],
      }],
    },
    {
      timestamp: "2024-01-15 14:40:12",
      event: "Routed for Approval",
      user: "Exception Resolver",
      icon: Lightbulb,
      color: "text-amber-600",
      agentActions: [{
        agentName: "Approval Agent",
        agentType: "Core Agent",
        action: "Route to approver",
        timestamp: "2024-01-15 14:40:12",
        duration: "0.5s",
        status: "completed",
        chainOfThought: [
          "Variance amount: $250 (45.45%)",
          "Checking approval matrix...",
          "Amount requires L1 approval",
          "Assigned to David Chen (AP Manager)"
        ],
        decision: "Routed to David Chen for approval",
        confidence: 100,
        dataPoints: [
          { label: "Approver", value: "David Chen" },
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
    <div className="flex flex-col h-full">
      <div className="border-b bg-background sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/invoices">
                <Button variant="ghost" size="icon" data-testid="button-back">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-xl font-semibold" data-testid="text-invoice-number">{invoice.invoiceNumber}</h1>
                  <Badge variant={invoice.status === "Exception" ? "destructive" : "default"} data-testid="badge-status">
                    {invoice.status}
                  </Badge>
                  {invoice.exceptionType && (
                    <Badge variant="outline" className="text-destructive border-destructive" data-testid="badge-exception-type">
                      {invoice.exceptionType}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                  <Building2 className="h-3.5 w-3.5" />
                  <span data-testid="text-supplier-name">{invoice.supplierName}</span>
                  <span className="text-muted-foreground/50">|</span>
                  <span data-testid="text-supplier-id">{invoice.supplierId}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant={showDocumentViewer ? "default" : "outline"}
                size="sm"
                onClick={() => setShowDocumentViewer(!showDocumentViewer)}
                data-testid="button-toggle-document"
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
              <Button variant="outline" size="sm" data-testid="button-export">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        {showDocumentViewer ? (
          <ResizablePanelGroup direction="horizontal" className="h-full">
            <ResizablePanel defaultSize={40} minSize={30} maxSize={55}>
              <DocumentViewer
                zoomLevel={zoomLevel}
                setZoomLevel={setZoomLevel}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                totalPages={totalPages}
              />
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={60} minSize={45}>
              <ScrollArea className="h-full">
                <div className="p-6">
                  <InvoiceContent
                    invoice={invoice}
                    lineItems={lineItems}
                    comments={comments}
                    users={users}
                    newComment={newComment}
                    setNewComment={setNewComment}
                    isInternalComment={isInternalComment}
                    setIsInternalComment={setIsInternalComment}
                    auditTrail={auditTrail}
                    expandedAgentActions={expandedAgentActions}
                    toggleAgentAction={toggleAgentAction}
                  />
                </div>
              </ScrollArea>
            </ResizablePanel>
          </ResizablePanelGroup>
        ) : (
          <ScrollArea className="h-full">
            <div className="container mx-auto p-6">
              <InvoiceContent
                invoice={invoice}
                lineItems={lineItems}
                comments={comments}
                users={users}
                newComment={newComment}
                setNewComment={setNewComment}
                isInternalComment={isInternalComment}
                setIsInternalComment={setIsInternalComment}
                auditTrail={auditTrail}
                expandedAgentActions={expandedAgentActions}
                toggleAgentAction={toggleAgentAction}
              />
            </div>
          </ScrollArea>
        )}
      </div>
    </div>
  );
}

function DocumentViewer({ zoomLevel, setZoomLevel, currentPage, setCurrentPage, totalPages }: {
  zoomLevel: number;
  setZoomLevel: (level: number) => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  totalPages: number;
}) {
  return (
    <div className="flex flex-col h-full border-r">
      <div className="flex items-center justify-between p-3 border-b bg-muted/30">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4" />
          <span className="text-sm font-medium">invoice_acme_jan2024.pdf</span>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setZoomLevel(Math.max(50, zoomLevel - 10))}>
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="text-xs font-mono w-12 text-center">{zoomLevel}%</span>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setZoomLevel(Math.min(200, zoomLevel + 10))}>
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <RotateCw className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-4 flex items-center justify-center min-h-full bg-muted/20">
          <div className="bg-white shadow-lg border rounded" style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}>
            <div className="w-[500px] h-[700px] p-6 space-y-4">
              <div className="text-center border-b pb-3">
                <h2 className="text-xl font-bold text-gray-800">INVOICE</h2>
                <p className="text-gray-600 text-sm">Acme Corporation</p>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-gray-500">Invoice #:</span> INV-2024-0042</div>
                <div><span className="text-gray-500">Date:</span> Jan 10, 2024</div>
              </div>
              <div className="border-t pt-4">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Description</th>
                      <th className="text-right py-2">Qty</th>
                      <th className="text-right py-2">Price</th>
                      <th className="text-right py-2">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b"><td className="py-2">Dell Laptop</td><td className="text-right">2</td><td className="text-right">$400</td><td className="text-right">$800</td></tr>
                    <tr className="border-b"><td className="py-2">Dell Monitor 27"</td><td className="text-right">4</td><td className="text-right">$150</td><td className="text-right">$600</td></tr>
                    <tr className="border-b"><td className="py-2">KB & Mouse Combo</td><td className="text-right">10</td><td className="text-right">$80</td><td className="text-right">$800</td></tr>
                  </tbody>
                </table>
              </div>
              <div className="border-t pt-4 text-sm">
                <div className="flex justify-between"><span>Subtotal:</span><span>$2,200.00</span></div>
                <div className="flex justify-between"><span>Tax (10%):</span><span>$250.00</span></div>
                <div className="flex justify-between font-bold text-base mt-2"><span>Total:</span><span>$2,450.00</span></div>
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>
      <div className="flex items-center justify-center gap-2 p-2 border-t">
        <Button variant="outline" size="sm" disabled={currentPage <= 1} onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-sm">Page {currentPage} of {totalPages}</span>
        <Button variant="outline" size="sm" disabled={currentPage >= totalPages} onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

interface InvoiceContentProps {
  invoice: InvoiceHeader;
  lineItems: LineItem[];
  comments: Comment[];
  users: { name: string; initials: string }[];
  newComment: string;
  setNewComment: (value: string) => void;
  isInternalComment: boolean;
  setIsInternalComment: (value: boolean) => void;
  auditTrail: AuditEvent[];
  expandedAgentActions: string[];
  toggleAgentAction: (timestamp: string) => void;
}

function InvoiceContent({
  invoice,
  lineItems,
  comments,
  users,
  newComment,
  setNewComment,
  isInternalComment,
  setIsInternalComment,
  auditTrail,
  expandedAgentActions,
  toggleAgentAction,
}: InvoiceContentProps) {
  return (
    <div className="space-y-6">
      {invoice.status === "Exception" && (
        <Card className="border-destructive bg-destructive/5" data-testid="card-exception-banner">
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="rounded-full p-2 bg-destructive/10">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                </div>
                <div>
                  <p className="font-semibold text-destructive" data-testid="text-exception-title">Price Variance Exception</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Line item #3 exceeds PO price by <span className="font-semibold text-destructive">$250.00 (45.45%)</span> - above 10% tolerance threshold
                  </p>
                  <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                    <User className="h-3 w-3" />
                    <span>Assigned to: <span className="font-medium">{invoice.currentAssignee}</span></span>
                    <span className="mx-1">|</span>
                    <Clock className="h-3 w-3" />
                    <span>SLA: 24 hours</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" data-testid="button-approve-exception">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Approve
                </Button>
                <Button size="sm" variant="outline" data-testid="button-reject-exception">
                  Reject
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6">
        <div className="space-y-6">
          <Card data-testid="card-amounts-summary">
            <CardContent className="p-0">
              <div className="grid grid-cols-4 divide-x">
                <div className="p-4 text-center">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Net Amount</p>
                  <p className="text-2xl font-semibold mt-1" data-testid="text-net-amount">{formatCurrency(invoice.totalNetAmount, invoice.currency)}</p>
                </div>
                <div className="p-4 text-center">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Tax</p>
                  <p className="text-2xl font-semibold mt-1" data-testid="text-tax-amount">{formatCurrency(invoice.taxAmount, invoice.currency)}</p>
                </div>
                <div className="p-4 text-center bg-primary/5">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Total Gross</p>
                  <p className="text-2xl font-bold mt-1 text-primary" data-testid="text-gross-amount">{formatCurrency(invoice.totalGrossAmount, invoice.currency)}</p>
                </div>
                <div className="p-4 text-center">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Due Date</p>
                  <p className={`text-lg font-semibold mt-1 ${isOverdue(invoice.dueDate) ? 'text-destructive' : ''}`} data-testid="text-due-date">
                    {new Date(invoice.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </p>
                  {isOverdue(invoice.dueDate) && <Badge variant="destructive" className="mt-1 text-xs">Overdue</Badge>}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-invoice-details">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-medium">Invoice Details</CardTitle>
                <Button variant="ghost" size="sm" data-testid="button-edit-header">
                  <Edit2 className="h-3.5 w-3.5 mr-1" />
                  Edit
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-4">
                <FieldDisplay label="Invoice Type" value={invoice.invoiceType} testId="field-invoice-type" />
                <FieldDisplay label="Source" value={invoice.source} testId="field-source" />
                <FieldDisplay label="Invoice Date" value={new Date(invoice.invoiceDate).toLocaleDateString()} testId="field-invoice-date" icon={<Calendar className="h-3.5 w-3.5" />} />
                <FieldDisplay label="Received Date" value={new Date(invoice.receivedDate).toLocaleDateString()} testId="field-received-date" icon={<Calendar className="h-3.5 w-3.5" />} />
                <FieldDisplay label="Posting Date" value={new Date(invoice.postingDate).toLocaleDateString()} testId="field-posting-date" icon={<Calendar className="h-3.5 w-3.5" />} />
                <FieldDisplay label="Currency" value={invoice.currency} testId="field-currency" />
                <FieldDisplay label="Payment Terms" value={invoice.paymentTerms} testId="field-payment-terms" icon={<CreditCard className="h-3.5 w-3.5" />} />
                <FieldDisplay label="Current Assignee" value={invoice.currentAssignee} testId="field-assignee" icon={<User className="h-3.5 w-3.5" />} />
              </div>
              
              <Separator className="my-4" />
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-4">
                <FieldDisplay 
                  label="PO Number" 
                  value={invoice.poNumber} 
                  testId="field-po-number" 
                  icon={<Package className="h-3.5 w-3.5" />}
                  linkable
                />
                <FieldDisplay 
                  label="Contract Reference" 
                  value={invoice.contractReference || "—"} 
                  testId="field-contract"
                />
                <FieldDisplay label="Supplier ID" value={invoice.supplierId} testId="field-supplier-id" copyable />
                <FieldDisplay label="Supplier Name" value={invoice.supplierName} testId="field-supplier-name-detail" />
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-line-items">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-medium">Line Items ({lineItems.length})</CardTitle>
                <Button variant="ghost" size="sm" data-testid="button-add-line">
                  + Add Line
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30">
                      <TableHead className="w-[50px]">#</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead className="text-right w-[80px]">Qty</TableHead>
                      <TableHead className="w-[60px]">UOM</TableHead>
                      <TableHead className="text-right w-[100px]">Unit Price</TableHead>
                      <TableHead className="text-right w-[110px]">Amount</TableHead>
                      <TableHead className="w-[130px]">GL Account</TableHead>
                      <TableHead className="w-[120px]">Cost Center</TableHead>
                      <TableHead className="w-[100px]">PO Line</TableHead>
                      <TableHead className="w-[100px]">GRN</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lineItems.map((line, idx) => (
                      <TableRow 
                        key={line.id} 
                        className={`${line.variance ? 'bg-destructive/5' : ''} hover-elevate`}
                        data-testid={`row-line-${line.id}`}
                      >
                        <TableCell className="font-mono text-xs text-muted-foreground">{idx + 1}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{line.description}</span>
                            {line.variance && (
                              <Tooltip>
                                <TooltipTrigger>
                                  <Badge variant="destructive" className="text-xs">
                                    +{line.variance.percent.toFixed(1)}%
                                  </Badge>
                                </TooltipTrigger>
                                <TooltipContent>
                                  Price variance: +{formatCurrency(line.variance.amount)}
                                </TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                          <span className="text-xs text-muted-foreground">{line.lineType}</span>
                        </TableCell>
                        <TableCell className="text-right font-mono">{line.quantity}</TableCell>
                        <TableCell className="text-muted-foreground">{line.uom}</TableCell>
                        <TableCell className="text-right font-mono">{formatCurrency(line.unitPrice)}</TableCell>
                        <TableCell className="text-right font-mono font-medium">{formatCurrency(line.lineAmount)}</TableCell>
                        <TableCell className="text-xs">{line.glAccount}</TableCell>
                        <TableCell className="text-xs">{line.costCenter}</TableCell>
                        <TableCell className="text-xs font-mono">{line.poNumber}:{line.poLineRef}</TableCell>
                        <TableCell className="text-xs font-mono">{line.grnReference}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="flex justify-end p-4 border-t bg-muted/20">
                <div className="text-right">
                  <div className="text-sm text-muted-foreground">Line Items Total</div>
                  <div className="text-lg font-semibold">{formatCurrency(lineItems.reduce((sum, l) => sum + l.lineAmount, 0))}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card data-testid="card-ai-insights">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-purple-600" />
                <CardTitle className="text-base font-medium">AI Insights</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-3 rounded-md bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Recommendation</span>
                  <Badge variant="secondary" className="text-xs">94% Confidence</Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  Approve with documented justification. Market analysis shows IT peripherals up 9-13% industry-wide. Vendor has 98% payment history.
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Risk Assessment</p>
                <div className="space-y-2">
                  <RiskBar label="Fraud Risk" score={8} status="low" />
                  <RiskBar label="Duplicate Invoice" score={0} status="none" />
                  <RiskBar label="Policy Compliance" score={42} status="medium" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-comments">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                <CardTitle className="text-base font-medium">Comments ({comments.length})</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3 max-h-[300px] overflow-y-auto">
                {comments.map((comment) => (
                  <div 
                    key={comment.id} 
                    className={`p-3 rounded-md ${comment.isInternal ? 'bg-muted/50' : 'bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800'}`}
                    data-testid={`comment-${comment.id}`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className="text-xs">{comment.userInitials}</AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium">{comment.user}</span>
                      <span className="text-xs text-muted-foreground">{comment.timestamp}</span>
                      {comment.isInternal ? (
                        <Badge variant="outline" className="text-xs ml-auto"><Lock className="h-2.5 w-2.5 mr-1" />Internal</Badge>
                      ) : (
                        <Badge variant="outline" className="text-xs ml-auto text-blue-600 border-blue-300"><Globe className="h-2.5 w-2.5 mr-1" />Supplier</Badge>
                      )}
                    </div>
                    <p className="text-sm">{comment.content}</p>
                  </div>
                ))}
              </div>
              <Separator />
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-xs">New Comment</Label>
                  <div className="flex items-center gap-2">
                    <Switch
                      id="internal-toggle"
                      checked={isInternalComment}
                      onCheckedChange={setIsInternalComment}
                      data-testid="switch-internal-comment"
                    />
                    <Label htmlFor="internal-toggle" className="text-xs">
                      {isInternalComment ? (
                        <span className="flex items-center gap-1"><Lock className="h-3 w-3" />Internal</span>
                      ) : (
                        <span className="flex items-center gap-1 text-blue-600"><Globe className="h-3 w-3" />Visible to Supplier</span>
                      )}
                    </Label>
                  </div>
                </div>
                <Textarea
                  placeholder="Add a comment... Use @ to mention users"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="min-h-[80px] resize-none"
                  data-testid="input-new-comment"
                />
                <Button size="sm" className="w-full" data-testid="button-post-comment">
                  <Send className="h-3.5 w-3.5 mr-2" />
                  Post Comment
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-audit-trail">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                <CardTitle className="text-base font-medium">Audit Trail</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                {auditTrail.map((event, idx) => (
                  <div key={idx} data-testid={`audit-event-${idx}`}>
                    <div
                      className={`flex gap-3 p-2 rounded-md ${event.agentActions ? 'hover-elevate cursor-pointer' : ''}`}
                      onClick={() => event.agentActions && toggleAgentAction(event.timestamp)}
                    >
                      <div className="flex flex-col items-center">
                        <div className={`rounded-full p-1.5 bg-muted ${event.color}`}>
                          <event.icon className="h-3 w-3" />
                        </div>
                        {idx < auditTrail.length - 1 && <div className="w-0.5 flex-1 bg-border mt-1 min-h-[20px]" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-medium truncate">{event.event}</p>
                          {event.agentActions && (
                            expandedAgentActions.includes(event.timestamp)
                              ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" />
                              : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{event.timestamp}</p>
                      </div>
                    </div>
                    {event.agentActions && expandedAgentActions.includes(event.timestamp) && (
                      <div className="ml-8 mt-2 mb-3">
                        {event.agentActions.map((action, actionIdx) => (
                          <div key={actionIdx} className="border rounded-md p-3 bg-muted/30 space-y-3">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Bot className="h-4 w-4 text-purple-600" />
                                <span className="text-sm font-medium">{action.agentName}</span>
                              </div>
                              <Badge variant="secondary" className="text-xs">{action.duration}</Badge>
                            </div>
                            <div>
                              <p className="text-xs font-medium text-muted-foreground mb-1">Chain of Thought</p>
                              <ul className="space-y-1">
                                {action.chainOfThought.map((step, stepIdx) => (
                                  <li key={stepIdx} className="text-xs text-muted-foreground flex gap-2">
                                    <span className="text-purple-600 shrink-0">{stepIdx + 1}.</span>
                                    <span>{step}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div className="pt-2 border-t">
                              <div className="flex items-center justify-between">
                                <p className="text-xs font-medium">{action.decision}</p>
                                <Badge variant="outline" className="text-xs">{action.confidence}%</Badge>
                              </div>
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
      </div>
    </div>
  );
}

function FieldDisplay({ label, value, testId, icon, copyable, linkable }: {
  label: string;
  value: string;
  testId: string;
  icon?: React.ReactNode;
  copyable?: boolean;
  linkable?: boolean;
}) {
  return (
    <div className="space-y-1" data-testid={testId}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="flex items-center gap-1.5">
        {icon && <span className="text-muted-foreground">{icon}</span>}
        <span className={`text-sm ${linkable ? 'text-primary hover:underline cursor-pointer' : ''}`}>{value}</span>
        {copyable && (
          <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => navigator.clipboard.writeText(value)}>
            <Copy className="h-3 w-3" />
          </Button>
        )}
        {linkable && (
          <ExternalLink className="h-3 w-3 text-muted-foreground" />
        )}
      </div>
    </div>
  );
}

function RiskBar({ label, score, status }: { label: string; score: number; status: string }) {
  const getColor = () => {
    switch (status) {
      case "low": return "bg-green-500";
      case "medium": return "bg-amber-500";
      case "high": return "bg-red-500";
      default: return "bg-gray-300";
    }
  };

  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2">
        <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
          <div className={`h-full ${getColor()}`} style={{ width: `${Math.max(score, 3)}%` }} />
        </div>
        <span className="text-xs font-mono w-8 text-right">{score}</span>
      </div>
    </div>
  );
}
