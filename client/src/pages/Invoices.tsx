import InvoiceTable, { Invoice } from "@/components/InvoiceTable";
import { Button } from "@/components/ui/button";
import { Upload, Download, Plus } from "lucide-react";
import { useLocation, Link } from "wouter";

export default function Invoices() {
  const [, setLocation] = useLocation();
  
  const mockInvoices: Invoice[] = [
    {
      id: "1",
      invoiceNumber: "INV-2024-0891",
      vendor: "Office Supplies Co.",
      date: "Mar 15, 2024",
      dueDate: "Apr 14, 2024",
      dueDays: 27,
      amount: "$4,850.00",
      amountRaw: 4850,
      status: "matched",
      aiConfidence: 98,
      docType: "Invoice",
      assignee: { name: "Sarah Chen", role: "AP Specialist" },
      companyCode: "US01",
      currency: "USD",
      poNumber: "PO-2024-1234",
    },
    {
      id: "2",
      invoiceNumber: "INV-2024-0892",
      vendor: "Tech Solutions Inc.",
      date: "Mar 16, 2024",
      dueDate: "Mar 20, 2024",
      dueDays: -2,
      amount: "$12,400.00",
      amountRaw: 12400,
      status: "exception",
      aiConfidence: 65,
      exceptionType: "Price Variance",
      docType: "Invoice",
      assignee: { name: "Michael Torres", role: "AP Manager" },
      companyCode: "US01",
      currency: "USD",
      poNumber: "PO-2024-1189",
    },
    {
      id: "3",
      invoiceNumber: "INV-2024-0893",
      vendor: "Consulting Partners LLC",
      date: "Mar 17, 2024",
      dueDate: "Apr 16, 2024",
      dueDays: 29,
      amount: "$8,200.00",
      amountRaw: 8200,
      status: "pending",
      aiConfidence: 92,
      docType: "Invoice",
      assignee: { name: "Emily Rodriguez", role: "AP Specialist" },
      companyCode: "US02",
      currency: "USD",
    },
    {
      id: "4",
      invoiceNumber: "INV-2024-0894",
      vendor: "Cloud Services Ltd.",
      date: "Mar 18, 2024",
      dueDate: "Apr 17, 2024",
      dueDays: 30,
      amount: "$1,299.00",
      amountRaw: 1299,
      status: "approved",
      aiConfidence: 99,
      docType: "Invoice",
      assignee: { name: "James Wilson", role: "Finance Controller" },
      companyCode: "US01",
      currency: "USD",
      poNumber: "PO-2024-1201",
    },
    {
      id: "5",
      invoiceNumber: "INV-2024-0895",
      vendor: "Marketing Agency Pro",
      date: "Mar 19, 2024",
      dueDate: "Apr 18, 2024",
      dueDays: 31,
      amount: "$7,500.00",
      amountRaw: 7500,
      status: "posted",
      aiConfidence: 95,
      docType: "Invoice",
      assignee: { name: "Lisa Patel", role: "AP Supervisor" },
      companyCode: "US03",
      currency: "USD",
      poNumber: "PO-2024-1156",
    },
    {
      id: "6",
      invoiceNumber: "INV-2024-0896",
      vendor: "Logistics Partners",
      date: "Mar 20, 2024",
      dueDate: "Mar 22, 2024",
      dueDays: 0,
      amount: "$3,200.00",
      amountRaw: 3200,
      status: "exception",
      aiConfidence: 72,
      exceptionType: "Missing PO",
      docType: "Invoice",
      assignee: { name: "David Kim", role: "AP Specialist" },
      companyCode: "US01",
      currency: "USD",
    },
    {
      id: "7",
      invoiceNumber: "CN-2024-0121",
      vendor: "Office Supplies Co.",
      date: "Mar 21, 2024",
      dueDate: "Apr 20, 2024",
      dueDays: 33,
      amount: "-$450.00",
      amountRaw: -450,
      status: "pending",
      aiConfidence: 94,
      docType: "Credit Note",
      assignee: { name: "Sarah Chen", role: "AP Specialist" },
      companyCode: "US01",
      currency: "USD",
      poNumber: "PO-2024-1234",
    },
    {
      id: "8",
      invoiceNumber: "INV-2024-0897",
      vendor: "Industrial Equipment Corp",
      date: "Mar 22, 2024",
      dueDate: "Apr 21, 2024",
      dueDays: 2,
      amount: "$45,600.00",
      amountRaw: 45600,
      status: "pending",
      aiConfidence: 88,
      docType: "Invoice",
      assignee: { name: "Michael Torres", role: "AP Manager" },
      companyCode: "US02",
      currency: "USD",
      poNumber: "PO-2024-1245",
    },
    {
      id: "9",
      invoiceNumber: "DN-2024-0045",
      vendor: "Tech Solutions Inc.",
      date: "Mar 23, 2024",
      dueDate: "Apr 22, 2024",
      dueDays: 35,
      amount: "$1,200.00",
      amountRaw: 1200,
      status: "matched",
      aiConfidence: 96,
      docType: "Debit Note",
      assignee: { name: "Emily Rodriguez", role: "AP Specialist" },
      companyCode: "US01",
      currency: "USD",
    },
    {
      id: "10",
      invoiceNumber: "INV-2024-0898",
      vendor: "Global Freight Services",
      date: "Mar 24, 2024",
      dueDate: "Mar 25, 2024",
      dueDays: 1,
      amount: "$18,750.00",
      amountRaw: 18750,
      status: "exception",
      aiConfidence: 58,
      exceptionType: "Quantity Mismatch",
      docType: "Invoice",
      assignee: { name: "Lisa Patel", role: "AP Supervisor" },
      companyCode: "US03",
      currency: "USD",
      poNumber: "PO-2024-1198",
    },
    {
      id: "11",
      invoiceNumber: "SB-2024-0012",
      vendor: "Manufacturing Hub Ltd",
      date: "Mar 25, 2024",
      dueDate: "Apr 24, 2024",
      dueDays: 37,
      amount: "$22,300.00",
      amountRaw: 22300,
      status: "approved",
      aiConfidence: 97,
      docType: "Self-Billing",
      assignee: { name: "James Wilson", role: "Finance Controller" },
      companyCode: "US01",
      currency: "USD",
      poNumber: "PO-2024-1267",
    },
    {
      id: "12",
      invoiceNumber: "INV-2024-0899",
      vendor: "Premium Software Inc",
      date: "Mar 26, 2024",
      dueDate: "Apr 25, 2024",
      dueDays: 38,
      amount: "$5,999.00",
      amountRaw: 5999,
      status: "posted",
      aiConfidence: 99,
      docType: "Invoice",
      assignee: { name: "David Kim", role: "AP Specialist" },
      companyCode: "US02",
      currency: "USD",
      poNumber: "PO-2024-1178",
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
          <Button variant="outline" size="sm" data-testid="button-upload">
            <Upload className="h-4 w-4 mr-2" />
            Upload Invoice
          </Button>
          <Link href="/invoices/create">
            <Button size="sm" data-testid="button-create-invoice">
              <Plus className="h-4 w-4 mr-2" />
              Create Invoice
            </Button>
          </Link>
        </div>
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
