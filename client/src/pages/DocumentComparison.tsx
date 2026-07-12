import { useRoute, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  ArrowLeft, 
  FileText, 
  Package, 
  Receipt,
  AlertTriangle,
  CheckCircle,
  Sparkles
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function DocumentComparison() {
  const [, params] = useRoute("/invoices/:id/analyze");
  const invoiceId = params?.id || "INV-2024-1234";

  const poData = {
    id: "PO-2024-5678",
    vendor: "Office Supplies Co.",
    date: "2024-02-28",
    amount: "$2,200.00",
    status: "Approved",
    items: [
      { sku: "SKU-001", description: "Printer Cartridges HP 950XL", qty: 10, unitPrice: "$85.00", total: "$850.00" },
      { sku: "SKU-002", description: "Copy Paper A4 (Box of 10)", qty: 15, unitPrice: "$45.00", total: "$675.00" },
      { sku: "SKU-003", description: "Stapler Heavy Duty", qty: 5, unitPrice: "$35.00", total: "$175.00" },
      { sku: "SKU-004", description: "USB Flash Drives 32GB", qty: 20, unitPrice: "$25.00", total: "$500.00" },
    ],
  };

  const grData = {
    id: "GR-2024-3421",
    vendor: "Office Supplies Co.",
    date: "2024-03-10",
    receivedBy: "John Smith",
    status: "Completed",
    items: [
      { sku: "SKU-001", description: "Printer Cartridges HP 950XL", qtyOrdered: 10, qtyReceived: 10, variance: 0 },
      { sku: "SKU-002", description: "Copy Paper A4 (Box of 10)", qtyOrdered: 15, qtyReceived: 15, variance: 0 },
      { sku: "SKU-003", description: "Stapler Heavy Duty", qtyOrdered: 5, qtyReceived: 5, variance: 0 },
      { sku: "SKU-004", description: "USB Flash Drives 32GB", qtyOrdered: 20, qtyReceived: 20, variance: 0 },
    ],
  };

  const invoiceData = {
    id: invoiceId,
    vendor: "Office Supplies Co.",
    date: "2024-03-15",
    amount: "$2,450.00",
    status: "Exception",
    items: [
      { sku: "SKU-001", description: "Printer Cartridges HP 950XL", qty: 10, unitPrice: "$95.00", total: "$950.00", variance: "+$10" },
      { sku: "SKU-002", description: "Copy Paper A4 (Box of 10)", qty: 15, unitPrice: "$50.00", total: "$750.00", variance: "+$5" },
      { sku: "SKU-003", description: "Stapler Heavy Duty", qty: 5, unitPrice: "$35.00", total: "$175.00", variance: "$0" },
      { sku: "SKU-004", description: "USB Flash Drives 32GB", qty: 20, unitPrice: "$28.75", total: "$575.00", variance: "+$3.75" },
    ],
  };

  const aiInsights = [
    { 
      type: "warning", 
      title: "Price Variance Detected", 
      description: "2 line items have price increases: SKU-001 (+11.8%) and SKU-002 (+11.1%). Total variance: $250 (+11.4%)" 
    },
    { 
      type: "success", 
      title: "Quantity Match Confirmed", 
      description: "All quantities match perfectly across PO, GR, and Invoice. No discrepancies found." 
    },
    { 
      type: "info", 
      title: "Historical Context", 
      description: "Similar price increases approved 3 times in past 6 months from this supplier. Average increase: 9.2%" 
    },
    { 
      type: "info", 
      title: "Market Analysis", 
      description: "Office supplies category shows 8.5% average price increase industry-wide in Q1 2024" 
    },
  ];

  return (
    <div className="space-y-6" data-testid="page-document-comparison">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href={`/invoices/${invoiceId}`}>
            <Button variant="outline" size="icon" data-testid="button-back">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-semibold">Document Comparison & Analysis</h1>
            <p className="text-muted-foreground mt-0.5 text-sm">
              Three-way match: PO · GR · Invoice
            </p>
          </div>
        </div>
        <Button size="sm" data-testid="button-export-analysis">
          Export Analysis
        </Button>
      </div>

      <Card className="border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/20" data-testid="card-ai-analysis">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <CardTitle className="text-base">AI Analysis Summary</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {aiInsights.map((insight, idx) => (
            <div key={idx} className="flex gap-3" data-testid={`ai-insight-${idx}`}>
              <div className="mt-0.5">
                {insight.type === "warning" && <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />}
                {insight.type === "success" && <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />}
                {insight.type === "info" && <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" />}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium" data-testid={`insight-title-${idx}`}>{insight.title}</p>
                <p className="text-sm text-muted-foreground mt-0.5" data-testid={`insight-description-${idx}`}>{insight.description}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card data-testid="card-po">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                <CardTitle className="text-base">Purchase Order</CardTitle>
              </div>
              <Badge variant="outline" data-testid="badge-po-status">{poData.status}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <div>
                <p className="text-xs text-muted-foreground">PO Number</p>
                <p className="text-sm font-mono" data-testid="text-po-id">{poData.id}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Date</p>
                <p className="text-sm" data-testid="text-po-date">{poData.date}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Amount</p>
                <p className="text-sm font-mono font-semibold" data-testid="text-po-amount">{poData.amount}</p>
              </div>
            </div>
            <Separator />
            <div>
              <p className="text-xs text-muted-foreground mb-2">Line Items</p>
              <div className="space-y-2">
                {poData.items.map((item, idx) => (
                  <div key={idx} className="text-xs p-2 rounded bg-muted/50" data-testid={`po-item-${idx}`}>
                    <p className="font-medium">{item.description}</p>
                    <div className="flex justify-between mt-1 text-muted-foreground">
                      <span>Qty: {item.qty}</span>
                      <span className="font-mono">{item.unitPrice}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-gr">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="h-5 w-5 text-green-600 dark:text-green-400" />
                <CardTitle className="text-base">Goods Receipt</CardTitle>
              </div>
              <Badge variant="default" data-testid="badge-gr-status">{grData.status}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <div>
                <p className="text-xs text-muted-foreground">GR Number</p>
                <p className="text-sm font-mono" data-testid="text-gr-id">{grData.id}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Date</p>
                <p className="text-sm" data-testid="text-gr-date">{grData.date}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Received By</p>
                <p className="text-sm" data-testid="text-gr-receiver">{grData.receivedBy}</p>
              </div>
            </div>
            <Separator />
            <div>
              <p className="text-xs text-muted-foreground mb-2">Receipt Confirmation</p>
              <div className="space-y-2">
                {grData.items.map((item, idx) => (
                  <div key={idx} className="text-xs p-2 rounded bg-muted/50" data-testid={`gr-item-${idx}`}>
                    <p className="font-medium">{item.description}</p>
                    <div className="flex justify-between mt-1 text-muted-foreground">
                      <span>Ordered: {item.qtyOrdered}</span>
                      <span className="flex items-center gap-1">
                        Received: {item.qtyReceived}
                        {item.variance === 0 && <CheckCircle className="h-3 w-3 text-green-600" />}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-amber-200 dark:border-amber-900" data-testid="card-invoice">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                <CardTitle className="text-base">Invoice</CardTitle>
              </div>
              <Badge variant="destructive" data-testid="badge-invoice-status">{invoiceData.status}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <div>
                <p className="text-xs text-muted-foreground">Invoice Number</p>
                <p className="text-sm font-mono" data-testid="text-invoice-id">{invoiceData.id}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Date</p>
                <p className="text-sm" data-testid="text-invoice-date">{invoiceData.date}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Amount</p>
                <p className="text-sm font-mono font-semibold text-amber-600 dark:text-amber-400" data-testid="text-invoice-amount">
                  {invoiceData.amount}
                </p>
              </div>
            </div>
            <Separator />
            <div>
              <p className="text-xs text-muted-foreground mb-2">Line Items</p>
              <div className="space-y-2">
                {invoiceData.items.map((item, idx) => (
                  <div key={idx} className="text-xs p-2 rounded bg-muted/50" data-testid={`invoice-item-${idx}`}>
                    <p className="font-medium">{item.description}</p>
                    <div className="flex justify-between mt-1 text-muted-foreground">
                      <span>Qty: {item.qty}</span>
                      <span className="font-mono">{item.unitPrice}</span>
                    </div>
                    {item.variance !== "$0" && (
                      <p className="text-amber-600 dark:text-amber-400 mt-1">Δ {item.variance}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-line-comparison">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Detailed Line-by-Line Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="font-medium">Item</TableHead>
                  <TableHead className="font-medium text-right">PO Qty</TableHead>
                  <TableHead className="font-medium text-right">PO Price</TableHead>
                  <TableHead className="font-medium text-right">GR Qty</TableHead>
                  <TableHead className="font-medium text-right">Inv Qty</TableHead>
                  <TableHead className="font-medium text-right">Inv Price</TableHead>
                  <TableHead className="font-medium text-right">Variance</TableHead>
                  <TableHead className="font-medium">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoiceData.items.map((item, idx) => (
                  <TableRow key={idx} data-testid={`comparison-row-${idx}`} className={item.variance !== "$0" ? "bg-amber-50/50 dark:bg-amber-950/10" : ""}>
                    <TableCell className="font-medium">{item.description}</TableCell>
                    <TableCell className="text-right" data-testid={`po-qty-${idx}`}>{poData.items[idx].qty}</TableCell>
                    <TableCell className="text-right font-mono" data-testid={`po-price-${idx}`}>{poData.items[idx].unitPrice}</TableCell>
                    <TableCell className="text-right" data-testid={`gr-qty-${idx}`}>{grData.items[idx].qtyReceived}</TableCell>
                    <TableCell className="text-right" data-testid={`inv-qty-${idx}`}>{item.qty}</TableCell>
                    <TableCell className="text-right font-mono" data-testid={`inv-price-${idx}`}>{item.unitPrice}</TableCell>
                    <TableCell className="text-right font-mono">
                      <span className={item.variance !== "$0" ? "text-amber-600 dark:text-amber-400 font-semibold" : "text-green-600 dark:text-green-400"} data-testid={`variance-${idx}`}>
                        {item.variance}
                      </span>
                    </TableCell>
                    <TableCell>
                      {item.variance === "$0" ? (
                        <Badge variant="default" className="bg-green-600" data-testid={`status-${idx}`}>
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Match
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="border-amber-600 text-amber-600" data-testid={`status-${idx}`}>
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          Price Var
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
