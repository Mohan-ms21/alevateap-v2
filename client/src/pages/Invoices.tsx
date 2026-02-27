import { useState, useMemo } from "react";
import InvoiceTable, { Invoice } from "@/components/InvoiceTable";
import { Button } from "@/components/ui/button";
import { Upload, Download, Plus, FileSpreadsheet, FileText, Settings2, ChevronDown } from "lucide-react";
import { useLocation, Link } from "wouter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";

type ExportFormat = "csv" | "xlsx";

interface ExportColumn {
  key: string;
  label: string;
  checked: boolean;
}

const DEFAULT_EXPORT_COLUMNS: ExportColumn[] = [
  { key: "invoiceNumber", label: "Invoice #", checked: true },
  { key: "poNumber", label: "PO #", checked: true },
  { key: "docType", label: "Doc Type", checked: true },
  { key: "vendor", label: "Supplier", checked: true },
  { key: "date", label: "Date", checked: true },
  { key: "dueDate", label: "Due Date", checked: true },
  { key: "assignee", label: "Assignee", checked: true },
  { key: "currency", label: "Currency", checked: true },
  { key: "amount", label: "Amount", checked: true },
  { key: "status", label: "Status", checked: true },
  { key: "statusContext", label: "Status Detail", checked: false },
  { key: "aiConfidence", label: "AI Confidence", checked: false },
  { key: "companyCode", label: "Company Code", checked: false },
];

function generateCSV(invoices: Invoice[], columns: ExportColumn[]): string {
  const activeColumns = columns.filter(c => c.checked);
  const header = activeColumns.map(c => `"${c.label}"`).join(",");
  const rows = invoices.map(inv => {
    return activeColumns.map(col => {
      let value = "";
      switch (col.key) {
        case "invoiceNumber": value = inv.invoiceNumber; break;
        case "poNumber": value = inv.poNumber || "—"; break;
        case "docType": value = inv.docType; break;
        case "vendor": value = inv.vendor; break;
        case "date": value = inv.date; break;
        case "dueDate": value = inv.dueDate; break;
        case "assignee": value = inv.assignee.name; break;
        case "currency": value = inv.currency || "USD"; break;
        case "amount": value = inv.amount; break;
        case "status": value = inv.status; break;
        case "statusContext": value = inv.statusContext || ""; break;
        case "aiConfidence": value = inv.aiConfidence != null ? `${inv.aiConfidence}%` : ""; break;
        case "companyCode": value = inv.companyCode || ""; break;
        default: value = "";
      }
      return `"${value.replace(/"/g, '""')}"`;
    }).join(",");
  });
  return [header, ...rows].join("\n");
}

function generateXLSX(invoices: Invoice[], columns: ExportColumn[]): string {
  const activeColumns = columns.filter(c => c.checked);

  const escapeXml = (str: string) => str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  let sheetData = "";
  sheetData += "<Row>";
  activeColumns.forEach(col => {
    sheetData += `<Cell><Data ss:Type="String">${escapeXml(col.label)}</Data></Cell>`;
  });
  sheetData += "</Row>";

  invoices.forEach(inv => {
    sheetData += "<Row>";
    activeColumns.forEach(col => {
      let value = "";
      let type = "String";
      switch (col.key) {
        case "invoiceNumber": value = inv.invoiceNumber; break;
        case "poNumber": value = inv.poNumber || "—"; break;
        case "docType": value = inv.docType; break;
        case "vendor": value = inv.vendor; break;
        case "date": value = inv.date; break;
        case "dueDate": value = inv.dueDate; break;
        case "assignee": value = inv.assignee.name; break;
        case "currency": value = inv.currency || "USD"; break;
        case "amount": value = String(inv.amountRaw); type = "Number"; break;
        case "status": value = inv.status; break;
        case "statusContext": value = inv.statusContext || ""; break;
        case "aiConfidence": value = inv.aiConfidence != null ? String(inv.aiConfidence) : ""; type = inv.aiConfidence != null ? "Number" : "String"; break;
        case "companyCode": value = inv.companyCode || ""; break;
        default: value = "";
      }
      sheetData += `<Cell><Data ss:Type="${type}">${escapeXml(value)}</Data></Cell>`;
    });
    sheetData += "</Row>";
  });

  return `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Header">
   <Font ss:Bold="1"/>
   <Interior ss:Color="#F2F2F2" ss:Pattern="Solid"/>
  </Style>
 </Styles>
 <Worksheet ss:Name="Invoices">
  <Table>${sheetData}</Table>
 </Worksheet>
</Workbook>`;
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function Invoices() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<ExportFormat>("csv");
  const [exportColumns, setExportColumns] = useState<ExportColumn[]>(DEFAULT_EXPORT_COLUMNS.map(c => ({ ...c })));
  const [exportStatusFilter, setExportStatusFilter] = useState<string>("all");
  const [isExporting, setIsExporting] = useState(false);

  const toggleColumn = (key: string) => {
    setExportColumns(prev => prev.map(c => c.key === key ? { ...c, checked: !c.checked } : c));
  };

  const selectAllColumns = () => {
    setExportColumns(prev => prev.map(c => ({ ...c, checked: true })));
  };

  const deselectAllColumns = () => {
    setExportColumns(prev => prev.map(c => ({ ...c, checked: false })));
  };

  const checkedCount = exportColumns.filter(c => c.checked).length;

  const getFilteredExportInvoices = (invoices: Invoice[]) => {
    if (exportStatusFilter === "all") return invoices;
    return invoices.filter(inv => inv.status === exportStatusFilter);
  };

  const handleQuickExport = (format: ExportFormat, invoices: Invoice[]) => {
    if (invoices.length === 0) {
      toast({ title: "No invoices to export", description: "There are no invoices available.", variant: "destructive" });
      return;
    }
    performExport(format, invoices, DEFAULT_EXPORT_COLUMNS);
  };

  const handleCustomExport = (invoices: Invoice[]) => {
    const data = getFilteredExportInvoices(invoices);
    if (data.length === 0) {
      toast({ title: "No invoices to export", description: "No invoices match the current filter.", variant: "destructive" });
      return;
    }
    if (checkedCount === 0) {
      toast({ title: "No columns selected", description: "Select at least one column to export.", variant: "destructive" });
      return;
    }
    performExport(exportFormat, data, exportColumns);
    setExportDialogOpen(false);
  };

  const performExport = (format: ExportFormat, invoices: Invoice[], columns: ExportColumn[]) => {
    setIsExporting(true);
    setTimeout(() => {
      const timestamp = new Date().toISOString().slice(0, 10);
      if (format === "csv") {
        const csv = generateCSV(invoices, columns);
        downloadFile(csv, `invoices_export_${timestamp}.csv`, "text/csv;charset=utf-8;");
      } else {
        const xlsx = generateXLSX(invoices, columns);
        downloadFile(xlsx, `invoices_export_${timestamp}.xls`, "application/vnd.ms-excel");
      }
      setIsExporting(false);
      toast({
        title: "Export complete",
        description: `Exported ${invoices.length} invoice${invoices.length > 1 ? "s" : ""} as ${format === "csv" ? "CSV" : "Excel"}.`,
      });
    }, 300);
  };

  const openExportDialog = (format: ExportFormat) => {
    setExportFormat(format);
    setExportColumns(DEFAULT_EXPORT_COLUMNS.map(c => ({ ...c })));
    setExportStatusFilter("all");
    setExportDialogOpen(true);
  };

  const availableStatuses = useMemo(() => {
    const statuses = new Set<string>();
    return (invoices: Invoice[]) => {
      invoices.forEach(inv => statuses.add(inv.status));
      return Array.from(statuses).sort();
    };
  }, []);
  
  const mockInvoices: Invoice[] = [
    {
      id: "3",
      invoiceNumber: "INV-2024-0893",
      vendor: "Consulting Partners LLC",
      date: "Mar 17, 2024",
      dueDate: "Apr 16, 2024",
      dueDays: 29,
      amount: "$8,200.00",
      amountRaw: 8200,
      status: "Pending Approval",
      statusContext: "With Cost Center Owner",
      aiConfidence: 92,
      docType: "Invoice",
      assignee: { name: "Emily Rodriguez", role: "AP Specialist" },
      companyCode: "US02",
      currency: "USD",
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
      status: "Exception",
      statusContext: "Price Variance",
      aiConfidence: 65,
      docType: "Invoice",
      assignee: { name: "Michael Torres", role: "AP Manager" },
      companyCode: "US01",
      currency: "USD",
      poNumber: "PO-2024-1189",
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
      status: "Approved",
      aiConfidence: 99,
      docType: "Invoice",
      assignee: { name: "James Wilson", role: "Finance Controller" },
      companyCode: "US01",
      currency: "USD",
      poNumber: "PO-2024-1201",
    },
    {
      id: "1",
      invoiceNumber: "INV-2024-0891",
      vendor: "Office Supplies Co.",
      date: "Mar 15, 2024",
      dueDate: "Apr 14, 2024",
      dueDays: 27,
      amount: "$4,850.00",
      amountRaw: 4850,
      status: "Processing",
      statusContext: "Business Rules",
      aiConfidence: 98,
      docType: "Invoice",
      assignee: { name: "Sarah Chen", role: "AP Specialist" },
      companyCode: "US01",
      currency: "USD",
      poNumber: "PO-2024-1234",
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
      status: "Posted",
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
      status: "Exception",
      statusContext: "Missing Goods Receipt",
      aiConfidence: 72,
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
      status: "Pending Approval",
      statusContext: "With CFO",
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
      status: "Pending Approval",
      statusContext: "With Buyer",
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
      status: "Processing",
      statusContext: "AI Agent Active",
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
      status: "Exception",
      statusContext: "Quantity Variance",
      aiConfidence: 58,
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
      status: "Approved",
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
      status: "Posted",
      aiConfidence: 99,
      docType: "Invoice",
      assignee: { name: "David Kim", role: "AP Specialist" },
      companyCode: "US02",
      currency: "USD",
      poNumber: "PO-2024-1178",
    },
    {
      id: "13",
      invoiceNumber: "INV-2024-0900",
      vendor: "Healthcare Solutions",
      date: "Mar 27, 2024",
      dueDate: "Apr 26, 2024",
      dueDays: 39,
      amount: "$15,750.00",
      amountRaw: 15750,
      status: "Paid",
      aiConfidence: 97,
      docType: "Invoice",
      assignee: { name: "Sarah Chen", role: "AP Specialist" },
      companyCode: "US01",
      currency: "USD",
      poNumber: "PO-2024-1290",
    },
    {
      id: "14",
      invoiceNumber: "INV-2024-0901",
      vendor: "Energy Corp International",
      date: "Mar 28, 2024",
      dueDate: "Apr 27, 2024",
      dueDays: 40,
      amount: "$32,100.00",
      amountRaw: 32100,
      status: "Paid",
      aiConfidence: 94,
      docType: "Invoice",
      assignee: { name: "Michael Torres", role: "AP Manager" },
      companyCode: "US02",
      currency: "USD",
      poNumber: "PO-2024-1301",
    },
    {
      id: "15",
      invoiceNumber: "CN-2024-0122",
      vendor: "Tech Solutions Inc.",
      date: "Mar 29, 2024",
      dueDate: "Apr 28, 2024",
      dueDays: 41,
      amount: "-$2,500.00",
      amountRaw: -2500,
      status: "Approved",
      aiConfidence: 96,
      docType: "Credit Note",
      assignee: { name: "Emily Rodriguez", role: "AP Specialist" },
      companyCode: "US01",
      currency: "USD",
      poNumber: "PO-2024-1189",
    },
    {
      id: "16",
      invoiceNumber: "INV-2024-0902",
      vendor: "Construction Materials Ltd",
      date: "Mar 30, 2024",
      dueDate: "Apr 29, 2024",
      dueDays: 42,
      amount: "$67,800.00",
      amountRaw: 67800,
      status: "Needs Review",
      statusContext: "Missing Mandatory Data",
      aiConfidence: 89,
      docType: "Invoice",
      assignee: { name: "James Wilson", role: "Finance Controller" },
      companyCode: "US03",
      currency: "USD",
      poNumber: "PO-2024-1315",
    },
    {
      id: "17",
      invoiceNumber: "INV-2024-0903",
      vendor: "Telecom Services Global",
      date: "Mar 31, 2024",
      dueDate: "Apr 30, 2024",
      dueDays: 43,
      amount: "$8,450.00",
      amountRaw: 8450,
      status: "Paid",
      aiConfidence: 98,
      docType: "Invoice",
      assignee: { name: "Lisa Patel", role: "AP Supervisor" },
      companyCode: "US01",
      currency: "USD",
      poNumber: "PO-2024-1328",
    },
    {
      id: "18",
      invoiceNumber: "SB-2024-0013",
      vendor: "Auto Parts Manufacturer",
      date: "Apr 1, 2024",
      dueDate: "May 1, 2024",
      dueDays: 44,
      amount: "$28,900.00",
      amountRaw: 28900,
      status: "Posted",
      aiConfidence: 95,
      docType: "Self-Billing",
      assignee: { name: "David Kim", role: "AP Specialist" },
      companyCode: "US02",
      currency: "USD",
      poNumber: "PO-2024-1342",
    },
    {
      id: "19",
      invoiceNumber: "INV-2024-0904",
      vendor: "Chemical Supplies Inc",
      date: "Apr 2, 2024",
      dueDate: "May 2, 2024",
      dueDays: 45,
      amount: "$11,200.00",
      amountRaw: 11200,
      status: "Exception",
      statusContext: "Tax Variance",
      aiConfidence: 62,
      docType: "Invoice",
      assignee: { name: "Sarah Chen", role: "AP Specialist" },
      companyCode: "US01",
      currency: "USD",
      poNumber: "PO-2024-1356",
    },
    {
      id: "20",
      invoiceNumber: "DN-2024-0046",
      vendor: "Logistics Partners",
      date: "Apr 3, 2024",
      dueDate: "May 3, 2024",
      dueDays: 46,
      amount: "$850.00",
      amountRaw: 850,
      status: "Approved",
      aiConfidence: 93,
      docType: "Debit Note",
      assignee: { name: "Michael Torres", role: "AP Manager" },
      companyCode: "US01",
      currency: "USD",
    },
    {
      id: "21",
      invoiceNumber: "INV-2024-0905",
      vendor: "Office Furniture Plus",
      date: "Apr 4, 2024",
      dueDate: "May 4, 2024",
      dueDays: 47,
      amount: "$6,320.00",
      amountRaw: 6320,
      status: "On Hold",
      statusContext: "Disputed",
      aiConfidence: 91,
      docType: "Invoice",
      assignee: { name: "Emily Rodriguez", role: "AP Specialist" },
      companyCode: "US02",
      currency: "USD",
      poNumber: "PO-2024-1372",
    },
    {
      id: "22",
      invoiceNumber: "INV-2024-0906",
      vendor: "Security Systems Corp",
      date: "Apr 5, 2024",
      dueDate: "May 5, 2024",
      dueDays: 48,
      amount: "$14,500.00",
      amountRaw: 14500,
      status: "Paid",
      aiConfidence: 99,
      docType: "Invoice",
      assignee: { name: "James Wilson", role: "Finance Controller" },
      companyCode: "US01",
      currency: "USD",
      poNumber: "PO-2024-1385",
    },
    {
      id: "23",
      invoiceNumber: "INV-2024-0907",
      vendor: "Packaging Solutions Ltd",
      date: "Apr 6, 2024",
      dueDate: "May 6, 2024",
      dueDays: 49,
      amount: "$3,780.00",
      amountRaw: 3780,
      status: "Posted",
      aiConfidence: 96,
      docType: "Invoice",
      assignee: { name: "Lisa Patel", role: "AP Supervisor" },
      companyCode: "US03",
      currency: "USD",
      poNumber: "PO-2024-1398",
    },
    {
      id: "24",
      invoiceNumber: "CN-2024-0123",
      vendor: "Cloud Services Ltd.",
      date: "Apr 7, 2024",
      dueDate: "May 7, 2024",
      dueDays: 50,
      amount: "-$650.00",
      amountRaw: -650,
      status: "Paid",
      aiConfidence: 98,
      docType: "Credit Note",
      assignee: { name: "David Kim", role: "AP Specialist" },
      companyCode: "US01",
      currency: "USD",
      poNumber: "PO-2024-1201",
    },
    {
      id: "25",
      invoiceNumber: "INV-2024-0908",
      vendor: "Raw Materials Inc",
      date: "Apr 8, 2024",
      dueDate: "May 8, 2024",
      dueDays: 51,
      amount: "$89,500.00",
      amountRaw: 89500,
      status: "Needs Review",
      statusContext: "Low Confidence Prediction",
      aiConfidence: 45,
      docType: "Invoice",
      assignee: { name: "Sarah Chen", role: "AP Specialist" },
      companyCode: "US02",
      currency: "USD",
      poNumber: "PO-2024-1412",
    },
    {
      id: "26",
      invoiceNumber: "INV-2024-0909",
      vendor: "Training Academy Pro",
      date: "Apr 9, 2024",
      dueDate: "May 9, 2024",
      dueDays: 52,
      amount: "$4,200.00",
      amountRaw: 4200,
      status: "Approved",
      aiConfidence: 97,
      docType: "Invoice",
      assignee: { name: "Michael Torres", role: "AP Manager" },
      companyCode: "US01",
      currency: "USD",
    },
    {
      id: "27",
      invoiceNumber: "INV-2024-0910",
      vendor: "Cleaning Services Corp",
      date: "Apr 10, 2024",
      dueDate: "May 10, 2024",
      dueDays: 53,
      amount: "$2,100.00",
      amountRaw: 2100,
      status: "Posted",
      aiConfidence: 99,
      docType: "Invoice",
      assignee: { name: "Emily Rodriguez", role: "AP Specialist" },
      companyCode: "US01",
      currency: "USD",
    },
    {
      id: "28",
      invoiceNumber: "INV-2024-0911",
      vendor: "Research Labs International",
      date: "Apr 11, 2024",
      dueDate: "May 11, 2024",
      dueDays: 54,
      amount: "$56,700.00",
      amountRaw: 56700,
      status: "Exception",
      statusContext: "Duplicate Detected",
      aiConfidence: 55,
      docType: "Invoice",
      assignee: { name: "James Wilson", role: "Finance Controller" },
      companyCode: "US03",
      currency: "USD",
      poNumber: "PO-2024-1438",
    },
    {
      id: "29",
      invoiceNumber: "SB-2024-0014",
      vendor: "Metal Works Factory",
      date: "Apr 12, 2024",
      dueDate: "May 12, 2024",
      dueDays: 55,
      amount: "$19,800.00",
      amountRaw: 19800,
      status: "Paid",
      aiConfidence: 94,
      docType: "Self-Billing",
      assignee: { name: "Lisa Patel", role: "AP Supervisor" },
      companyCode: "US01",
      currency: "USD",
      poNumber: "PO-2024-1452",
    },
    {
      id: "30",
      invoiceNumber: "INV-2024-0912",
      vendor: "IT Infrastructure Ltd",
      date: "Apr 13, 2024",
      dueDate: "May 13, 2024",
      dueDays: 56,
      amount: "$124,000.00",
      amountRaw: 124000,
      status: "Pending Approval",
      statusContext: "With CFO",
      aiConfidence: 88,
      docType: "Invoice",
      assignee: { name: "David Kim", role: "AP Specialist" },
      companyCode: "US02",
      currency: "USD",
      poNumber: "PO-2024-1465",
    },
    {
      id: "31",
      invoiceNumber: "INV-2024-0913",
      vendor: "Industrial Supplies Corp",
      date: "Apr 14, 2024",
      dueDate: "May 14, 2024",
      dueDays: 57,
      amount: "$8,950.00",
      amountRaw: 8950,
      status: "On Hold",
      statusContext: "Awaiting GR",
      aiConfidence: 92,
      docType: "Invoice",
      assignee: { name: "Sarah Chen", role: "AP Specialist" },
      companyCode: "US01",
      currency: "USD",
      poNumber: "PO-2024-1478",
    },
    {
      id: "32",
      invoiceNumber: "INV-2024-0914",
      vendor: "Electronics Wholesale Inc",
      date: "Apr 15, 2024",
      dueDate: "May 15, 2024",
      dueDays: 58,
      amount: "$15,200.00",
      amountRaw: 15200,
      status: "On Hold",
      statusContext: "Payment Block",
      aiConfidence: 89,
      docType: "Invoice",
      assignee: { name: "Michael Torres", role: "AP Manager" },
      companyCode: "US02",
      currency: "USD",
      poNumber: "PO-2024-1485",
    },
    {
      id: "33",
      invoiceNumber: "INV-2024-0915",
      vendor: "Raw Materials Trading",
      date: "Apr 16, 2024",
      dueDate: "May 16, 2024",
      dueDays: 59,
      amount: "$42,800.00",
      amountRaw: 42800,
      status: "On Hold",
      statusContext: "Vendor Investigation",
      aiConfidence: 95,
      docType: "Invoice",
      assignee: { name: "Emily Rodriguez", role: "AP Specialist" },
      companyCode: "US01",
      currency: "USD",
      poNumber: "PO-2024-1492",
    },
    {
      id: "34",
      invoiceNumber: "INV-2024-0916",
      vendor: "Equipment Rentals Ltd",
      date: "Apr 17, 2024",
      dueDate: "May 17, 2024",
      dueDays: 60,
      amount: "$6,500.00",
      amountRaw: 6500,
      status: "Processing",
      statusContext: "AI Agent Active",
      aiConfidence: 91,
      docType: "Invoice",
      assignee: { name: "James Wilson", role: "Finance Controller" },
      companyCode: "US03",
      currency: "USD",
      poNumber: "PO-2024-1498",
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
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" data-testid="button-export">
                <Download className="h-4 w-4 mr-2" />
                Export
                <ChevronDown className="h-3.5 w-3.5 ml-1 opacity-60" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuItem
                onClick={() => handleQuickExport("csv", mockInvoices)}
                data-testid="export-csv-quick"
              >
                <FileText className="h-4 w-4 mr-2" />
                Quick Export as CSV
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleQuickExport("xlsx", mockInvoices)}
                data-testid="export-xlsx-quick"
              >
                <FileSpreadsheet className="h-4 w-4 mr-2" />
                Quick Export as Excel
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => openExportDialog("csv")}
                data-testid="export-custom"
              >
                <Settings2 className="h-4 w-4 mr-2" />
                Custom Export...
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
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

      <Dialog open={exportDialogOpen} onOpenChange={setExportDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle data-testid="text-export-dialog-title">Export Invoices</DialogTitle>
            <DialogDescription>
              Configure which columns and invoices to include in the export.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-2">
            <div className="space-y-3">
              <Label className="text-sm font-medium">Format</Label>
              <RadioGroup
                value={exportFormat}
                onValueChange={(val) => setExportFormat(val as ExportFormat)}
                className="flex gap-4"
              >
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="csv" id="format-csv" data-testid="radio-format-csv" />
                  <Label htmlFor="format-csv" className="flex items-center gap-1.5 cursor-pointer">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    CSV
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="xlsx" id="format-xlsx" data-testid="radio-format-xlsx" />
                  <Label htmlFor="format-xlsx" className="flex items-center gap-1.5 cursor-pointer">
                    <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
                    Excel (.xls)
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-3">
              <Label className="text-sm font-medium">Filter by Status</Label>
              <Select value={exportStatusFilter} onValueChange={setExportStatusFilter}>
                <SelectTrigger data-testid="select-export-status">
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" data-testid="select-export-status-all">All Invoices ({mockInvoices.length})</SelectItem>
                  {availableStatuses(mockInvoices).map(status => {
                    const count = mockInvoices.filter(inv => inv.status === status).length;
                    return (
                      <SelectItem key={status} value={status} data-testid={`select-export-status-${status.toLowerCase().replace(/\s+/g, "-")}`}>
                        {status} ({count})
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Label className="text-sm font-medium">Columns ({checkedCount} of {exportColumns.length})</Label>
                <div className="flex gap-2 items-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={selectAllColumns}
                    data-testid="button-select-all-columns"
                  >
                    Select all
                  </Button>
                  <span className="text-xs text-muted-foreground">/</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={deselectAllColumns}
                    data-testid="button-deselect-all-columns"
                  >
                    Deselect all
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {exportColumns.map(col => (
                  <div key={col.key} className="flex items-center gap-2">
                    <Checkbox
                      id={`col-${col.key}`}
                      checked={col.checked}
                      onCheckedChange={() => toggleColumn(col.key)}
                      data-testid={`checkbox-col-${col.key}`}
                    />
                    <Label htmlFor={`col-${col.key}`} className="text-sm cursor-pointer">
                      {col.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-muted/50 rounded-md p-3">
              <p className="text-sm text-muted-foreground" data-testid="text-export-preview">
                {(() => {
                  const filtered = getFilteredExportInvoices(mockInvoices);
                  return `${filtered.length} invoice${filtered.length !== 1 ? "s" : ""} will be exported with ${checkedCount} column${checkedCount !== 1 ? "s" : ""} as ${exportFormat === "csv" ? "CSV" : "Excel"}.`;
                })()}
              </p>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setExportDialogOpen(false)}
              data-testid="button-export-cancel"
            >
              Cancel
            </Button>
            <Button
              onClick={() => handleCustomExport(mockInvoices)}
              disabled={isExporting || checkedCount === 0}
              data-testid="button-export-confirm"
            >
              {isExporting ? (
                <>Exporting...</>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Export {getFilteredExportInvoices(mockInvoices).length} Invoice{getFilteredExportInvoices(mockInvoices).length !== 1 ? "s" : ""}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
