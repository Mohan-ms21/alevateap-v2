import { useState } from "react";
import { useLocation, Link } from "wouter";
import { ArrowLeft, FileText, CreditCard, RotateCcw, Calendar, Plus, Trash2, Upload, Building2, User, Package, Calculator, Save, Send, ChevronDown, Receipt, FileCheck, Percent, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useToast } from "@/hooks/use-toast";

type InvoiceType = "standard" | "credit_note" | "downpayment" | "recurring";

type LineItemType = "item" | "service" | "freight" | "tax" | "discount" | "credit";

interface LineItem {
  id: string;
  lineType: LineItemType;
  description: string;
  quantity: number;
  unitPrice: number;
  taxCode: string;
  taxRate: number;
  glAccount: string;
  costCenter: string;
  profitCenter?: string;
  orderNumber?: string;
  wbsElement?: string;
  poNumber?: string;
  poLineRef?: string;
}

const lineItemTypes = [
  { value: "item", label: "Item", description: "Physical goods or products" },
  { value: "service", label: "Service", description: "Professional services" },
  { value: "freight", label: "Freight", description: "Shipping and transportation" },
  { value: "tax", label: "Tax", description: "Tax line item" },
  { value: "discount", label: "Discount", description: "Discount or rebate" },
  { value: "credit", label: "Credit", description: "Credit adjustment" },
];

interface OtherChargeRow {
  id: string;
  chargeType: string;
  description: string;
  amount: number;
  glAccount: string;
  costCenter: string;
  taxCode: string;
}

const OC_CHARGE_TYPES = [
  "Shipping", "Freight", "Handling", "Packaging",
  "Fuel Surcharge", "Environmental Fee", "Miscellaneous", "Discount",
];

const invoiceTypes = [
  { id: "standard", label: "Standard Invoice", icon: FileText, description: "Regular vendor invoice for goods or services" },
  { id: "credit_note", label: "Credit Note", icon: CreditCard, description: "Credit memo to reduce amounts owed" },
  { id: "downpayment", label: "Downpayment Invoice", icon: DollarSign, description: "Advance payment before goods/services delivery" },
  { id: "recurring", label: "Recurring Invoice", icon: RotateCcw, description: "Automatically generated on a schedule" },
];

const taxCodes = [
  { code: "V1", description: "Standard Tax 10%", rate: 10 },
  { code: "V2", description: "Reduced Tax 5%", rate: 5 },
  { code: "V0", description: "Zero Rated", rate: 0 },
  { code: "VX", description: "Exempt", rate: 0 },
];

const currencies = ["USD", "EUR", "GBP", "JPY", "CAD", "AUD", "CHF"];

const paymentTerms = [
  { code: "NET30", description: "Net 30 Days" },
  { code: "NET45", description: "Net 45 Days" },
  { code: "NET60", description: "Net 60 Days" },
  { code: "2/10NET30", description: "2% 10 Net 30" },
  { code: "IMMEDIATE", description: "Due Immediately" },
];

const recurringFrequencies = [
  { value: "weekly", label: "Weekly" },
  { value: "biweekly", label: "Bi-Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly" },
  { value: "annually", label: "Annually" },
];

export default function CreateInvoice() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [invoiceType, setInvoiceType] = useState<InvoiceType>("standard");
  const [expandedSections, setExpandedSections] = useState<string[]>(["header", "vendor", "lines", "amounts"]);
  
  const [formData, setFormData] = useState({
    invoiceNumber: "",
    invoiceDate: new Date().toISOString().split('T')[0],
    postingDate: new Date().toISOString().split('T')[0],
    dueDate: "",
    currency: "USD",
    paymentTerms: "NET30",
    vendorId: "",
    vendorName: "",
    vendorAddress: "",
    poNumber: "",
    contractReference: "",
    description: "",
    companyCode: "1000",
    originalInvoiceRef: "",
    creditReason: "",
    downpaymentPercent: 30,
    downpaymentAmount: 0,
    linkedPO: "",
    recurringFrequency: "monthly",
    recurringStartDate: "",
    recurringEndDate: "",
    recurringOccurrences: 12,
  });

  const [lineItems, setLineItems] = useState<LineItem[]>([
    { id: "1", lineType: "item", description: "", quantity: 1, unitPrice: 0, taxCode: "V1", taxRate: 10, glAccount: "", costCenter: "", profitCenter: "", orderNumber: "", wbsElement: "", poNumber: "", poLineRef: "" }
  ]);

  const [otherCharges, setOtherCharges] = useState<OtherChargeRow[]>([
    { id: "oc-1", chargeType: "Shipping", description: "", amount: 0, glAccount: "", costCenter: "", taxCode: "" },
    { id: "oc-2", chargeType: "Handling", description: "", amount: 0, glAccount: "", costCenter: "", taxCode: "" },
    { id: "oc-3", chargeType: "Miscellaneous", description: "", amount: 0, glAccount: "", costCenter: "", taxCode: "" },
  ]);

  const [invoiceTax, setInvoiceTax] = useState({
    taxCode: "",
    taxRate: 0,
    taxAmount: 0,
    useHeaderTax: false,
  });

  const toggleSection = (section: string) => {
    setExpandedSections(prev => 
      prev.includes(section) ? prev.filter(s => s !== section) : [...prev, section]
    );
  };

  const addLineItem = (type: LineItemType = "item") => {
    setLineItems(prev => [...prev, {
      id: String(Date.now()),
      lineType: type,
      description: "",
      quantity: 1,
      unitPrice: 0,
      taxCode: "V1",
      taxRate: 10,
      glAccount: "",
      costCenter: "",
      profitCenter: "",
      orderNumber: "",
      wbsElement: "",
      poNumber: "",
      poLineRef: "",
    }]);
  };

  const removeLineItem = (id: string) => {
    if (lineItems.length > 1) {
      setLineItems(prev => prev.filter(item => item.id !== id));
    }
  };

  const isFreightOrTaxLine = (type: LineItemType) => type === "freight" || type === "tax";
  
  const getLineCodingFields = (type: LineItemType) => {
    if (isFreightOrTaxLine(type)) {
      return { showProfitCenter: true, showOrderNumber: true, showWBS: true, showPO: false };
    }
    return { showProfitCenter: false, showOrderNumber: false, showWBS: false, showPO: true };
  };

  const updateLineItem = (id: string, field: keyof LineItem, value: string | number | LineItemType) => {
    setLineItems(prev => prev.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        if (field === "taxCode") {
          const tax = taxCodes.find(t => t.code === value);
          updated.taxRate = tax?.rate || 0;
        }
        if (field === "lineType") {
          const newType = value as LineItemType;
          const wasFreightOrTax = isFreightOrTaxLine(item.lineType);
          const isNowFreightOrTax = isFreightOrTaxLine(newType);
          if (wasFreightOrTax !== isNowFreightOrTax) {
            updated.poNumber = "";
            updated.poLineRef = "";
            updated.profitCenter = "";
            updated.orderNumber = "";
            updated.wbsElement = "";
          }
        }
        return updated;
      }
      return item;
    }));
  };

  const calculateLineTotal = (item: LineItem) => item.quantity * item.unitPrice;
  const calculateLineTax = (item: LineItem) => calculateLineTotal(item) * (item.taxRate / 100);
  
  const subtotal = lineItems.reduce((sum, item) => sum + calculateLineTotal(item), 0);
  const lineLevelTax = lineItems.reduce((sum, item) => sum + calculateLineTax(item), 0);
  const headerLevelTax = invoiceTax.useHeaderTax && invoiceTax.taxCode ? (invoiceTax.taxAmount || subtotal * (invoiceTax.taxRate / 100)) : 0;
  const totalTax = lineLevelTax + headerLevelTax;
  const totalCharges = otherCharges.reduce((sum, c) => sum + c.amount, 0);
  const grandTotal = subtotal + totalTax + totalCharges;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: formData.currency }).format(amount);
  };

  const handleSaveDraft = () => {
    toast({ title: "Draft saved", description: "Invoice draft has been saved successfully." });
  };

  const handleSubmit = () => {
    toast({ title: "Invoice created", description: `${invoiceTypes.find(t => t.id === invoiceType)?.label} has been created and submitted for processing.` });
    setLocation("/invoices");
  };

  const selectedType = invoiceTypes.find(t => t.id === invoiceType);

  return (
    <div className="space-y-6">
      <div className="sticky -top-6 z-50 bg-background pb-4 border-b -mx-6 px-6 pt-6">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-4">
            <Link href="/invoices">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-semibold" data-testid="text-page-title">Create Invoice</h1>
              <p className="text-sm text-muted-foreground">Create a new invoice for processing</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleSaveDraft} data-testid="button-save-draft">
              <Save className="h-4 w-4 mr-2" />Save Draft
            </Button>
            <Button onClick={handleSubmit} data-testid="button-submit-invoice">
              <Send className="h-4 w-4 mr-2" />Submit Invoice
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <Card data-testid="card-invoice-type">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-medium">Invoice Type</CardTitle>
              <CardDescription>Select the type of invoice you want to create</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {invoiceTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setInvoiceType(type.id as InvoiceType)}
                    className={`p-4 rounded-lg border text-left transition-all ${
                      invoiceType === type.id 
                        ? 'border-primary bg-primary/5 ring-1 ring-primary' 
                        : 'border-border hover-elevate'
                    }`}
                    data-testid={`button-type-${type.id}`}
                  >
                    <type.icon className={`h-5 w-5 mb-2 ${invoiceType === type.id ? 'text-primary' : 'text-muted-foreground'}`} />
                    <p className="font-medium text-sm">{type.label}</p>
                    <p className="text-xs text-muted-foreground mt-1">{type.description}</p>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Collapsible open={expandedSections.includes("header")} onOpenChange={() => toggleSection("header")}>
            <Card data-testid="card-header-info">
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer hover-elevate rounded-t-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileCheck className="h-5 w-5 text-muted-foreground" />
                      <CardTitle className="text-base font-medium">Invoice Header</CardTitle>
                    </div>
                    <ChevronDown className={`h-5 w-5 text-muted-foreground transition-transform ${expandedSections.includes("header") ? 'rotate-180' : ''}`} />
                  </div>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="invoiceNumber">Invoice Number *</Label>
                      <Input id="invoiceNumber" placeholder="INV-2024-XXXX" value={formData.invoiceNumber} onChange={(e) => setFormData(prev => ({ ...prev, invoiceNumber: e.target.value }))} data-testid="input-invoice-number" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="invoiceDate">Invoice Date *</Label>
                      <Input id="invoiceDate" type="date" value={formData.invoiceDate} onChange={(e) => setFormData(prev => ({ ...prev, invoiceDate: e.target.value }))} data-testid="input-invoice-date" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="postingDate">Posting Date</Label>
                      <Input id="postingDate" type="date" value={formData.postingDate} onChange={(e) => setFormData(prev => ({ ...prev, postingDate: e.target.value }))} data-testid="input-posting-date" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="dueDate">Due Date</Label>
                      <Input id="dueDate" type="date" value={formData.dueDate} onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))} data-testid="input-due-date" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="currency">Currency</Label>
                      <Select value={formData.currency} onValueChange={(v) => setFormData(prev => ({ ...prev, currency: v }))}>
                        <SelectTrigger id="currency" data-testid="select-currency"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {currencies.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="paymentTerms">Payment Terms</Label>
                      <Select value={formData.paymentTerms} onValueChange={(v) => setFormData(prev => ({ ...prev, paymentTerms: v }))}>
                        <SelectTrigger id="paymentTerms" data-testid="select-payment-terms"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {paymentTerms.map(pt => <SelectItem key={pt.code} value={pt.code}>{pt.description}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="companyCode">Company Code</Label>
                      <Input id="companyCode" value={formData.companyCode} onChange={(e) => setFormData(prev => ({ ...prev, companyCode: e.target.value }))} data-testid="input-company-code" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="poNumber">PO Number</Label>
                      <Input id="poNumber" placeholder="PO-XXXXX" value={formData.poNumber} onChange={(e) => setFormData(prev => ({ ...prev, poNumber: e.target.value }))} data-testid="input-po-number" />
                    </div>
                  </div>

                  {invoiceType === "credit_note" && (
                    <>
                      <Separator />
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="originalInvoiceRef">Original Invoice Reference *</Label>
                          <Input id="originalInvoiceRef" placeholder="INV-2024-XXXX" value={formData.originalInvoiceRef} onChange={(e) => setFormData(prev => ({ ...prev, originalInvoiceRef: e.target.value }))} data-testid="input-original-invoice" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="creditReason">Credit Reason</Label>
                          <Select value={formData.creditReason} onValueChange={(v) => setFormData(prev => ({ ...prev, creditReason: v }))}>
                            <SelectTrigger id="creditReason" data-testid="select-credit-reason"><SelectValue placeholder="Select reason..." /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="return">Goods Return</SelectItem>
                              <SelectItem value="price">Price Adjustment</SelectItem>
                              <SelectItem value="quantity">Quantity Correction</SelectItem>
                              <SelectItem value="damage">Damaged Goods</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </>
                  )}

                  {invoiceType === "downpayment" && (
                    <>
                      <Separator />
                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="linkedPO">Linked Purchase Order *</Label>
                          <Input id="linkedPO" placeholder="PO-XXXXX" value={formData.linkedPO} onChange={(e) => setFormData(prev => ({ ...prev, linkedPO: e.target.value }))} data-testid="input-linked-po" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="downpaymentPercent">Downpayment %</Label>
                          <Input id="downpaymentPercent" type="number" min={0} max={100} value={formData.downpaymentPercent} onChange={(e) => setFormData(prev => ({ ...prev, downpaymentPercent: Number(e.target.value) }))} data-testid="input-downpayment-percent" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="downpaymentAmount">Downpayment Amount</Label>
                          <Input id="downpaymentAmount" type="number" value={formData.downpaymentAmount} onChange={(e) => setFormData(prev => ({ ...prev, downpaymentAmount: Number(e.target.value) }))} data-testid="input-downpayment-amount" />
                        </div>
                      </div>
                    </>
                  )}

                  {invoiceType === "recurring" && (
                    <>
                      <Separator />
                      <div className="grid grid-cols-4 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="recurringFrequency">Frequency</Label>
                          <Select value={formData.recurringFrequency} onValueChange={(v) => setFormData(prev => ({ ...prev, recurringFrequency: v }))}>
                            <SelectTrigger id="recurringFrequency" data-testid="select-frequency"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {recurringFrequencies.map(f => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="recurringStartDate">Start Date</Label>
                          <Input id="recurringStartDate" type="date" value={formData.recurringStartDate} onChange={(e) => setFormData(prev => ({ ...prev, recurringStartDate: e.target.value }))} data-testid="input-recurring-start" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="recurringEndDate">End Date</Label>
                          <Input id="recurringEndDate" type="date" value={formData.recurringEndDate} onChange={(e) => setFormData(prev => ({ ...prev, recurringEndDate: e.target.value }))} data-testid="input-recurring-end" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="recurringOccurrences"># of Occurrences</Label>
                          <Input id="recurringOccurrences" type="number" min={1} value={formData.recurringOccurrences} onChange={(e) => setFormData(prev => ({ ...prev, recurringOccurrences: Number(e.target.value) }))} data-testid="input-occurrences" />
                        </div>
                      </div>
                    </>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="description">Description / Notes</Label>
                    <Textarea id="description" placeholder="Enter invoice description..." value={formData.description} onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))} className="resize-none" data-testid="input-description" />
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>

          <Collapsible open={expandedSections.includes("vendor")} onOpenChange={() => toggleSection("vendor")}>
            <Card data-testid="card-vendor-info">
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer hover-elevate rounded-t-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-5 w-5 text-muted-foreground" />
                      <CardTitle className="text-base font-medium">Vendor Information</CardTitle>
                    </div>
                    <ChevronDown className={`h-5 w-5 text-muted-foreground transition-transform ${expandedSections.includes("vendor") ? 'rotate-180' : ''}`} />
                  </div>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="vendorId">Vendor ID *</Label>
                      <Input id="vendorId" placeholder="SUP-XXXXX" value={formData.vendorId} onChange={(e) => setFormData(prev => ({ ...prev, vendorId: e.target.value }))} data-testid="input-vendor-id" />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="vendorName">Vendor Name *</Label>
                      <Input id="vendorName" placeholder="Enter vendor name" value={formData.vendorName} onChange={(e) => setFormData(prev => ({ ...prev, vendorName: e.target.value }))} data-testid="input-vendor-name" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vendorAddress">Vendor Address</Label>
                    <Textarea id="vendorAddress" placeholder="Enter vendor address..." value={formData.vendorAddress} onChange={(e) => setFormData(prev => ({ ...prev, vendorAddress: e.target.value }))} className="resize-none" rows={2} data-testid="input-vendor-address" />
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>

          <Collapsible open={expandedSections.includes("lines")} onOpenChange={() => toggleSection("lines")}>
            <Card data-testid="card-line-items">
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer hover-elevate rounded-t-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Receipt className="h-5 w-5 text-muted-foreground" />
                      <CardTitle className="text-base font-medium">Line Items</CardTitle>
                      <Badge variant="secondary" className="ml-2">{lineItems.length}</Badge>
                    </div>
                    <ChevronDown className={`h-5 w-5 text-muted-foreground transition-transform ${expandedSections.includes("lines") ? 'rotate-180' : ''}`} />
                  </div>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/30">
                          <TableHead className="w-[40px]">#</TableHead>
                          <TableHead className="w-[100px]">Type</TableHead>
                          <TableHead className="min-w-[180px]">Description</TableHead>
                          <TableHead className="w-[70px]">Qty</TableHead>
                          <TableHead className="w-[90px]">Unit Price</TableHead>
                          <TableHead className="w-[90px]">Tax Code</TableHead>
                          <TableHead className="w-[90px]">GL Account</TableHead>
                          <TableHead className="w-[90px]">Cost Center</TableHead>
                          <TableHead className="w-[90px]">Coding 1</TableHead>
                          <TableHead className="w-[90px]">Coding 2</TableHead>
                          <TableHead className="text-right w-[90px]">Amount</TableHead>
                          <TableHead className="w-[40px]"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {lineItems.map((item, index) => {
                          const codingFields = getLineCodingFields(item.lineType);
                          return (
                            <TableRow key={item.id} data-testid={`row-line-${index}`}>
                              <TableCell className="font-mono text-sm text-muted-foreground">{index + 1}</TableCell>
                              <TableCell>
                                <Select value={item.lineType} onValueChange={(v) => updateLineItem(item.id, "lineType", v as LineItemType)}>
                                  <SelectTrigger className="h-8 w-[90px]" data-testid={`select-line-type-${index}`}><SelectValue /></SelectTrigger>
                                  <SelectContent>
                                    {lineItemTypes.map(lt => <SelectItem key={lt.value} value={lt.value}>{lt.label}</SelectItem>)}
                                  </SelectContent>
                                </Select>
                              </TableCell>
                              <TableCell>
                                <Input placeholder="Description" value={item.description} onChange={(e) => updateLineItem(item.id, "description", e.target.value)} className="h-8" data-testid={`input-line-desc-${index}`} />
                              </TableCell>
                              <TableCell>
                                <Input type="number" min={1} value={item.quantity} onChange={(e) => updateLineItem(item.id, "quantity", Number(e.target.value))} className="h-8 w-16" data-testid={`input-line-qty-${index}`} />
                              </TableCell>
                              <TableCell>
                                <Input type="number" min={0} step={0.01} value={item.unitPrice} onChange={(e) => updateLineItem(item.id, "unitPrice", Number(e.target.value))} className="h-8 w-20" data-testid={`input-line-price-${index}`} />
                              </TableCell>
                              <TableCell>
                                <Select value={item.taxCode} onValueChange={(v) => updateLineItem(item.id, "taxCode", v)}>
                                  <SelectTrigger className="h-8 w-20" data-testid={`select-line-tax-${index}`}><SelectValue /></SelectTrigger>
                                  <SelectContent>
                                    {taxCodes.map(tc => <SelectItem key={tc.code} value={tc.code}>{tc.code}</SelectItem>)}
                                  </SelectContent>
                                </Select>
                              </TableCell>
                              <TableCell>
                                <Input placeholder="GL" value={item.glAccount} onChange={(e) => updateLineItem(item.id, "glAccount", e.target.value)} className="h-8 w-20" data-testid={`input-line-gl-${index}`} />
                              </TableCell>
                              <TableCell>
                                <Input placeholder="CC" value={item.costCenter} onChange={(e) => updateLineItem(item.id, "costCenter", e.target.value)} className="h-8 w-20" data-testid={`input-line-cc-${index}`} />
                              </TableCell>
                              <TableCell>
                                {codingFields.showPO ? (
                                  <Input placeholder="PO Ref" value={item.poNumber || ""} onChange={(e) => updateLineItem(item.id, "poNumber", e.target.value)} className="h-8 w-20" data-testid={`input-line-po-${index}`} />
                                ) : (
                                  <Input placeholder="Profit Ctr" value={item.profitCenter || ""} onChange={(e) => updateLineItem(item.id, "profitCenter", e.target.value)} className="h-8 w-20" data-testid={`input-line-pc-${index}`} />
                                )}
                              </TableCell>
                              <TableCell>
                                {codingFields.showPO ? (
                                  <Input placeholder="PO Line" value={item.poLineRef || ""} onChange={(e) => updateLineItem(item.id, "poLineRef", e.target.value)} className="h-8 w-20" data-testid={`input-line-poline-${index}`} />
                                ) : (
                                  <Input placeholder="Order #" value={item.orderNumber || ""} onChange={(e) => updateLineItem(item.id, "orderNumber", e.target.value)} className="h-8 w-20" data-testid={`input-line-order-${index}`} />
                                )}
                              </TableCell>
                              <TableCell className="text-right font-mono font-medium text-sm">{formatCurrency(calculateLineTotal(item))}</TableCell>
                              <TableCell>
                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removeLineItem(item.id)} disabled={lineItems.length === 1} data-testid={`button-remove-line-${index}`}>
                                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                  <div className="p-4 border-t flex items-center gap-2 flex-wrap">
                    <span className="text-sm text-muted-foreground mr-2">Add:</span>
                    {lineItemTypes.map(lt => (
                      <Button key={lt.value} variant="outline" size="sm" onClick={() => addLineItem(lt.value as LineItemType)} data-testid={`button-add-${lt.value}`}>
                        <Plus className="h-3 w-3 mr-1" />{lt.label}
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>

          <Card data-testid="card-header-tax">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Percent className="h-5 w-5 text-muted-foreground" />
                  <CardTitle className="text-base font-medium">Header Level Tax</CardTitle>
                </div>
                <Button variant={invoiceTax.useHeaderTax ? "default" : "outline"} size="sm" onClick={() => setInvoiceTax(prev => prev.useHeaderTax ? { taxCode: "", taxRate: 0, taxAmount: 0, useHeaderTax: false } : { ...prev, useHeaderTax: true })} data-testid="button-toggle-header-tax">
                  {invoiceTax.useHeaderTax ? "Enabled" : "Enable"}
                </Button>
              </div>
              <CardDescription>Apply additional tax at the invoice header level (in addition to line-level taxes)</CardDescription>
            </CardHeader>
            {invoiceTax.useHeaderTax && (
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="invoiceTaxCode">Tax Code</Label>
                    <Select value={invoiceTax.taxCode} onValueChange={(value) => { const tax = taxCodes.find(t => t.code === value); setInvoiceTax(prev => ({ ...prev, taxCode: value, taxRate: tax?.rate || 0 })); }}>
                      <SelectTrigger id="invoiceTaxCode" data-testid="select-invoice-tax-code">
                        <SelectValue placeholder="Select tax code" />
                      </SelectTrigger>
                      <SelectContent>
                        {taxCodes.map(tax => (
                          <SelectItem key={tax.code} value={tax.code}>{tax.code} - {tax.description}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="invoiceTaxRate">Tax Rate (%)</Label>
                    <Input id="invoiceTaxRate" type="number" min={0} max={100} step={0.01} value={invoiceTax.taxRate} onChange={(e) => setInvoiceTax(prev => ({ ...prev, taxRate: Number(e.target.value) }))} className="text-right" data-testid="input-invoice-tax-rate" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="invoiceTaxAmount">Tax Amount (Override)</Label>
                    <Input id="invoiceTaxAmount" type="number" min={0} step={0.01} value={invoiceTax.taxAmount || ""} onChange={(e) => setInvoiceTax(prev => ({ ...prev, taxAmount: Number(e.target.value) }))} placeholder={formatCurrency(subtotal * (invoiceTax.taxRate / 100))} className="text-right" data-testid="input-invoice-tax-amount" />
                  </div>
                </div>
              </CardContent>
            )}
          </Card>

          <Card data-testid="card-other-charges">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-muted-foreground" />
                <CardTitle className="text-base font-medium">Other Charges</CardTitle>
              </div>
              <CardDescription>Invoice-level charges: shipping, handling, freight, duties, and other supplier-added fees.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="min-w-[140px]">Charge Type</TableHead>
                    <TableHead className="min-w-[160px]">Description</TableHead>
                    <TableHead className="min-w-[90px] text-right">Amount</TableHead>
                    <TableHead className="min-w-[120px]">GL Account</TableHead>
                    <TableHead className="min-w-[120px]">Cost Center</TableHead>
                    <TableHead className="min-w-[90px]">Tax Code</TableHead>
                    <TableHead className="w-10"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {otherCharges.map(row => (
                    <TableRow key={row.id} data-testid={`row-other-charge-${row.id}`}>
                      <TableCell className="py-2">
                        <Select value={row.chargeType} onValueChange={v => setOtherCharges(prev => prev.map(c => c.id === row.id ? { ...c, chargeType: v } : c))} data-testid={`select-charge-type-${row.id}`}>
                          <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {OC_CHARGE_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="py-2">
                        <Input value={row.description} onChange={e => setOtherCharges(prev => prev.map(c => c.id === row.id ? { ...c, description: e.target.value } : c))} className="h-8 text-xs" placeholder="Description (optional)" data-testid={`input-charge-desc-${row.id}`} />
                      </TableCell>
                      <TableCell className="py-2">
                        <Input type="number" min={0} step={0.01} value={row.amount || ""} onChange={e => setOtherCharges(prev => prev.map(c => c.id === row.id ? { ...c, amount: Number(e.target.value) } : c))} className="h-8 text-xs text-right" placeholder="0.00" data-testid={`input-charge-amount-${row.id}`} />
                      </TableCell>
                      <TableCell className="py-2">
                        <Input value={row.glAccount} onChange={e => setOtherCharges(prev => prev.map(c => c.id === row.id ? { ...c, glAccount: e.target.value } : c))} className="h-8 text-xs font-mono" placeholder="GL Account" data-testid={`input-charge-gl-${row.id}`} />
                      </TableCell>
                      <TableCell className="py-2">
                        <Input value={row.costCenter} onChange={e => setOtherCharges(prev => prev.map(c => c.id === row.id ? { ...c, costCenter: e.target.value } : c))} className="h-8 text-xs font-mono" placeholder="Cost Center" data-testid={`input-charge-cc-${row.id}`} />
                      </TableCell>
                      <TableCell className="py-2">
                        <Input value={row.taxCode} onChange={e => setOtherCharges(prev => prev.map(c => c.id === row.id ? { ...c, taxCode: e.target.value } : c))} className="h-8 text-xs" placeholder="Tax Code" data-testid={`input-charge-tax-${row.id}`} />
                      </TableCell>
                      <TableCell className="py-2">
                        <Button variant="ghost" size="icon" onClick={() => setOtherCharges(prev => prev.filter(c => c.id !== row.id))} className="h-7 w-7 text-destructive" data-testid={`button-remove-charge-${row.id}`}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="flex items-center justify-between px-4 py-3 border-t bg-muted/20">
                <Button size="sm" variant="outline" onClick={() => setOtherCharges(prev => [...prev, { id: `oc-${Date.now()}`, chargeType: "Miscellaneous", description: "", amount: 0, glAccount: "", costCenter: "", taxCode: "" }])} data-testid="button-add-charge">
                  <Plus className="h-4 w-4 mr-1.5" /> Add Charge
                </Button>
                <div className="text-right">
                  <div className="text-xs text-muted-foreground">Total Other Charges</div>
                  <div className="text-sm font-semibold font-mono">{formatCurrency(totalCharges)}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-attachments">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Upload className="h-5 w-5 text-muted-foreground" />
                <CardTitle className="text-base font-medium">Attachments</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="border-2 border-dashed rounded-lg p-8 text-center">
                <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Drag and drop files here, or click to browse</p>
                <p className="text-xs text-muted-foreground mt-1">PDF, PNG, JPG up to 10MB</p>
                <Button variant="outline" size="sm" className="mt-4" data-testid="button-upload">
                  <Upload className="h-4 w-4 mr-2" />Browse Files
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="sticky top-4" data-testid="card-summary-sidebar">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-medium">Invoice Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                {selectedType && <selectedType.icon className="h-4 w-4 text-primary" />}
                <Badge variant="outline">{selectedType?.label}</Badge>
              </div>
              <Separator />
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Invoice #</span>
                  <span className="font-mono">{formData.invoiceNumber || "—"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Vendor</span>
                  <span className="truncate max-w-[120px]">{formData.vendorName || "—"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Currency</span>
                  <span>{formData.currency}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Line Items</span>
                  <span>{lineItems.length}</span>
                </div>
              </div>
              <Separator />
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-mono">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax</span>
                  <span className="font-mono">{formatCurrency(totalTax)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Charges</span>
                  <span className="font-mono">{formatCurrency(totalCharges)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold">
                  <span>Total</span>
                  <span className="text-primary">{formatCurrency(grandTotal)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
