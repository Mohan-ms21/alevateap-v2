import InvoiceTable from '../InvoiceTable';

export default function InvoiceTableExample() {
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
  ];

  return (
    <div className="p-8">
      <InvoiceTable 
        invoices={mockInvoices}
        onViewDetails={(id) => console.log('View details:', id)}
        onApprove={(id) => console.log('Approve:', id)}
        onReject={(id) => console.log('Reject:', id)}
      />
    </div>
  );
}
