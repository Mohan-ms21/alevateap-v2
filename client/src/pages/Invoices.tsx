import InvoiceTable from "@/components/InvoiceTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Upload, Filter, Download } from "lucide-react";
import { useLocation } from "wouter";

export default function Invoices() {
  const [, setLocation] = useLocation();
  const mockInvoices = [
    {
      id: "1",
      invoiceNumber: "INV-2024-0891",
      vendor: "Office Supplies Co.",
      date: "Mar 15, 2024",
      amount: "$4,850.00",
      status: "matched",
      aiConfidence: 98,
    },
    {
      id: "2",
      invoiceNumber: "INV-2024-0892",
      vendor: "Tech Solutions Inc.",
      date: "Mar 16, 2024",
      amount: "$12,400.00",
      status: "exception",
      aiConfidence: 65,
      exceptionType: "Price Variance",
    },
    {
      id: "3",
      invoiceNumber: "INV-2024-0893",
      vendor: "Consulting Partners LLC",
      date: "Mar 17, 2024",
      amount: "$8,200.00",
      status: "pending",
      aiConfidence: 92,
    },
    {
      id: "4",
      invoiceNumber: "INV-2024-0894",
      vendor: "Cloud Services Ltd.",
      date: "Mar 18, 2024",
      amount: "$1,299.00",
      status: "approved",
      aiConfidence: 99,
    },
    {
      id: "5",
      invoiceNumber: "INV-2024-0895",
      vendor: "Marketing Agency Pro",
      date: "Mar 19, 2024",
      amount: "$7,500.00",
      status: "posted",
      aiConfidence: 95,
    },
    {
      id: "6",
      invoiceNumber: "INV-2024-0896",
      vendor: "Logistics Partners",
      date: "Mar 20, 2024",
      amount: "$3,200.00",
      status: "exception",
      aiConfidence: 72,
      exceptionType: "Missing PO",
    },
  ];

  return (
    <div className="space-y-5" data-testid="page-invoices">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Invoices</h1>
          <p className="text-muted-foreground mt-0.5 text-sm">Manage and process all invoices</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" data-testid="button-export">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button size="sm" data-testid="button-upload">
            <Upload className="h-4 w-4 mr-2" />
            Upload Invoice
          </Button>
        </div>
      </div>

      <div className="flex gap-3">
        <Input 
          placeholder="Search invoices..." 
          className="max-w-sm h-9"
          data-testid="input-search-invoices"
        />
        <Select defaultValue="all">
          <SelectTrigger className="w-[160px] h-9" data-testid="select-status">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="matched">Matched</SelectItem>
            <SelectItem value="exception">Exception</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="posted">Posted</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" data-testid="button-filter">
          <Filter className="h-4 w-4 mr-2" />
          More Filters
        </Button>
      </div>

      <InvoiceTable 
        invoices={mockInvoices}
        onViewDetails={(invoiceNumber) => setLocation(`/invoices/${invoiceNumber}`)}
        onApprove={(id) => console.log('Approve:', id)}
        onReject={(id) => console.log('Reject:', id)}
      />
    </div>
  );
}
