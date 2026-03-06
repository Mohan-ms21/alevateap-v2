import { useState, Fragment } from "react";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ChevronRight,
  Copy,
  Download,
  MoreHorizontal,
  Lock,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Package,
  FileText,
  RefreshCw,
  Flag,
  ArrowRight,
  ArrowDownRight,
  ChevronDown,
  ChevronUp,
  Truck,
  XCircle,
  Info,
  Shield,
  Box,
  Tag,
  HelpCircle,
  Minus,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface POLineItem {
  lineNumber: string;
  materialDescription: string;
  materialNumber?: string;
  lineType: string;
  quantityOrdered: number;
  orderUom: string;
  baseUom?: string | null;
  uomConversionFactor?: number | null;
  grIndicator: boolean;
  // lineMatchingPolicy normalisation:
  // SAP: EKPO-REPOS (IR indicator) true→invoice_expected, false→receipt_only
  // Oracle: Match Approval Level — 2-Way/3-Way→invoice_expected,
  //   Receipt Required Only→receipt_only, Prepayment→prepayment
  // NetSuite: no line-level equivalent → null
  // D365: Invoice matching policy (header/vendor level) → map if available, else null
  // Infor LN/M3: Invoice matching method → map to closest equivalent
  // Odoo: Billing policy — ordered/received qty→invoice_expected,
  //   no invoice billing→receipt_only
  // Any unmapped or absent → null (defaults to invoice_expected)
  lineMatchingPolicy: "invoice_expected" | "receipt_only" | "prepayment" | null;
  netUnitPrice: number;
  netLineValue: number;
  quantityReceived: number;
  quantityInvoiced: number;
  quantityOpen: number;
  lineStatus: string;
  glAccount?: string;
  glAccountName?: string;
  costCenter?: string;
  profitCenter?: string;
  wbsElement?: string;
  internalOrder?: string;
  taxCode?: string;
  taxCodeName?: string;
  deliveryDate?: string;
  plant?: string;
  storageLocation?: string;
  freeText?: string;
}

interface GRNEntry {
  grnNumber: string;
  type: "Goods Receipt" | "Service Entry";
  grnDate: string;
  poLineReference: string;
  materialReceived: string;
  quantityReceived: number;
  confirmationUom: string;
  plant: string;
  deliveryNote: string;
  grnStatus: string;
}

interface MatchedInvoice {
  invoiceNumber: string;
  amount: number;
  status: string;
  date: string;
  invoiceType?: "standard" | "credit_note" | "down_payment_request" | "prepayment_final";
  hasCredits?: boolean;
  downPaymentRefDocNumber?: string;
}

interface ActivityEvent {
  type: string;
  title: string;
  detail: string;
  timestamp: string;
}

// poType is stored as Alevate's normalised taxonomy value.
// ERP-specific type codes are mapped to this taxonomy during
// OpenAPI or file-based integration sync:
// SAP: ZNBS/ZSER/ZCON etc → Standard/Service/Contract
// Oracle: Purchase Order / Blanket Purchase Agreement → Standard/Blanket
// NetSuite: Standard PO / Blanket PO → Standard/Blanket
// Any unmapped ERP type defaults to "Standard" with a warning logged.
interface POData {
  poNumber: string;
  poType: string;
  poDate: string;
  poStatus: string;
  supplierName: string;
  vendorId: string;
  country: string;
  countryCode: string;
  erpSystemId: string;
  companyCode: string;
  companyName: string;
  plant: string;
  purchasingOrg: string;
  purchasingGroup: string;
  paymentTerms: string;
  paymentTermsDesc: string;
  incoterms: string;
  incotermsDesc: string;
  currency: string;
  exchangeRate: string;
  headerNote: string;
  createdBy: string;
  createdDate: string;
  // poStartDate / poExpiryDate normalisation:
  // SAP: EKKO-KDATB (start) / EKKO-KDATE (expiry)
  // Oracle: Effective Date / Expiration Date
  // NetSuite: Start Date / End Date
  // D365: Effective Date / Expiration Date
  // If ERP does not provide these fields: both null
  poStartDate: string | null;
  poExpiryDate: string | null;
  lastSynced: string;
  totalNetValue: number;
  totalTax: number;
  totalGrossValue: number;
  totalInvoicedToDate: number;
  remainingOpenValue: number;
  invoicedPercent: number;
  lineItems: POLineItem[];
  grns: GRNEntry[];
  matchedInvoices: MatchedInvoice[];
  activity: ActivityEvent[];
  supplierEmail: string;
  lastMatchedInvoice?: string;
  lastMatchedDate?: string;
  lastGrnDate?: string;
  poHeaderBuffer?: number | null;
  poHeaderCharges?: { chargeType: string; chargeAmount: number; currency: string }[];
  poDefaultTaxCode?: string | null;
}

const mockPOData: Record<string, POData> = {
  "PO-2024-1235": {
    poNumber: "PO-2024-1235",
    poType: "Blanket",
    poDate: "Mar 12, 2024",
    poStatus: "Partially Matched",
    supplierName: "Tech Solutions Inc.",
    vendorId: "V-1002",
    country: "US",
    countryCode: "US",
    erpSystemId: "SAP",
    companyCode: "US-100",
    companyName: "North America HQ",
    plant: "US-PLANT-01",
    purchasingOrg: "PURC-US",
    purchasingGroup: "GRP-01",
    paymentTerms: "NET30",
    paymentTermsDesc: "Net 30 Days",
    incoterms: "DAP",
    incotermsDesc: "Delivered at Place",
    currency: "USD",
    exchangeRate: "1.0000",
    headerNote: "Annual software support renewal",
    createdBy: "buyer.john",
    createdDate: "Mar 12, 2024",
    poStartDate: "Mar 12, 2024",
    poExpiryDate: "Dec 31, 2024",
    lastSynced: "Today, 09:41 AM",
    totalNetValue: 15600.0,
    totalTax: 1248.0,
    totalGrossValue: 16848.0,
    totalInvoicedToDate: 9360.0,
    remainingOpenValue: 6240.0,
    invoicedPercent: 60,
    supplierEmail: "clerk@techsolutions.com",
    lastMatchedInvoice: "INV-2024-0890",
    lastMatchedDate: "Mar 18, 2024",
    lastGrnDate: "Mar 18, 2024",
    poHeaderBuffer: 500.0,
    poHeaderCharges: [
      { chargeType: "Freight", chargeAmount: 350.0, currency: "USD" },
      { chargeType: "Insurance", chargeAmount: 120.0, currency: "USD" },
      { chargeType: "Handling", chargeAmount: 75.0, currency: "USD" },
    ],
    poDefaultTaxCode: "S1 – Standard 8%",
    lineItems: [
      {
        lineNumber: "10",
        materialDescription: "Annual Software Licence",
        lineType: "Service",
        quantityOrdered: 1,
        orderUom: "EA",
        baseUom: null,
        uomConversionFactor: null,
        grIndicator: false,
        lineMatchingPolicy: "invoice_expected",
        netUnitPrice: 8000.0,
        netLineValue: 8000.0,
        quantityReceived: 1,
        quantityInvoiced: 1,
        quantityOpen: 0,
        lineStatus: "Fully Invoiced",
        glAccount: "600100",
        glAccountName: "Software Licences",
        costCenter: "CC-US-TECH-01",
        profitCenter: "PC-US-CORP",
        wbsElement: "WBS-2024-IT-003",
        taxCode: "S1",
        taxCodeName: "Standard 8%",
        deliveryDate: "Apr 1, 2024",
        plant: "US-PLANT-01",
        storageLocation: "SL-01",
        freeText: "Annual renewal - approved by IT Director",
      },
      {
        lineNumber: "20",
        materialDescription: "Implementation Services",
        lineType: "Service",
        quantityOrdered: 40,
        orderUom: "HR",
        baseUom: null,
        uomConversionFactor: null,
        grIndicator: true,
        lineMatchingPolicy: "invoice_expected",
        netUnitPrice: 100.0,
        netLineValue: 4000.0,
        quantityReceived: 20,
        quantityInvoiced: 15,
        quantityOpen: 25,
        lineStatus: "Partially Invoiced",
        glAccount: "600200",
        glAccountName: "Consulting Services",
        costCenter: "CC-US-TECH-01",
        profitCenter: "PC-US-CORP",
        taxCode: "S1",
        taxCodeName: "Standard 8%",
        deliveryDate: "May 15, 2024",
        plant: "US-PLANT-01",
      },
      {
        lineNumber: "30",
        materialDescription: "Training Package",
        lineType: "Service",
        quantityOrdered: 2,
        orderUom: "EA",
        baseUom: null,
        uomConversionFactor: null,
        grIndicator: false,
        lineMatchingPolicy: "prepayment",
        netUnitPrice: 800.0,
        netLineValue: 1600.0,
        quantityReceived: 0,
        quantityInvoiced: 0,
        quantityOpen: 2,
        lineStatus: "Open",
        glAccount: "600300",
        glAccountName: "Training & Development",
        costCenter: "CC-US-TECH-01",
        profitCenter: "PC-US-CORP",
        taxCode: "S1",
        taxCodeName: "Standard 8%",
        deliveryDate: "Jun 1, 2024",
        plant: "US-PLANT-01",
      },
      {
        lineNumber: "40",
        materialDescription: "Support Contract Q1",
        lineType: "Service",
        quantityOrdered: 1,
        orderUom: "EA",
        baseUom: null,
        uomConversionFactor: null,
        grIndicator: true,
        lineMatchingPolicy: "receipt_only",
        netUnitPrice: 1200.0,
        netLineValue: 1200.0,
        quantityReceived: 1,
        quantityInvoiced: 1,
        quantityOpen: 0,
        lineStatus: "Fully Invoiced",
        glAccount: "600100",
        glAccountName: "Software Licences",
        costCenter: "CC-US-TECH-01",
        profitCenter: "PC-US-CORP",
        taxCode: "S1",
        taxCodeName: "Standard 8%",
        deliveryDate: "Apr 1, 2024",
        plant: "US-PLANT-01",
      },
      {
        lineNumber: "50",
        materialDescription: "Documentation",
        lineType: "Item",
        quantityOrdered: 1,
        orderUom: "EA",
        baseUom: null,
        uomConversionFactor: null,
        grIndicator: true,
        lineMatchingPolicy: null,
        netUnitPrice: 800.0,
        netLineValue: 800.0,
        quantityReceived: 0,
        quantityInvoiced: 0,
        quantityOpen: 1,
        lineStatus: "Open",
        glAccount: "600400",
        glAccountName: "General Materials",
        costCenter: "CC-US-TECH-01",
        profitCenter: "PC-US-CORP",
        taxCode: "S1",
        taxCodeName: "Standard 8%",
        deliveryDate: "Jul 1, 2024",
        plant: "US-PLANT-01",
      },
    ],
    grns: [
      {
        grnNumber: "GRN-2024-0088",
        type: "Goods Receipt",
        grnDate: "Mar 15, 2024",
        poLineReference: "Line 10",
        materialReceived: "Annual Software Licence",
        quantityReceived: 1,
        confirmationUom: "EA",
        plant: "US-PLANT-01",
        deliveryNote: "DN-ACM-2024-0221",
        grnStatus: "Posted",
      },
      {
        grnNumber: "GRN-2024-0091",
        type: "Goods Receipt",
        grnDate: "Mar 18, 2024",
        poLineReference: "Line 40",
        materialReceived: "Support Contract Q1",
        quantityReceived: 1,
        confirmationUom: "EA",
        plant: "US-PLANT-01",
        deliveryNote: "DN-ACM-2024-0238",
        grnStatus: "Posted",
      },
      {
        grnNumber: "SES-2024-0045",
        type: "Service Entry",
        grnDate: "Mar 20, 2024",
        poLineReference: "Line 40",
        materialReceived: "Cloud Infrastructure Setup",
        quantityReceived: 40,
        confirmationUom: "HR",
        plant: "US-PLANT-01",
        deliveryNote: "\u2014",
        grnStatus: "Accepted",
      },
      {
        grnNumber: "SES-2024-0048",
        type: "Service Entry",
        grnDate: "Mar 25, 2024",
        poLineReference: "Line 50",
        materialReceived: "Security Audit Services",
        quantityReceived: 1,
        confirmationUom: "EA",
        plant: "US-PLANT-01",
        deliveryNote: "\u2014",
        grnStatus: "Open",
      },
    ],
    matchedInvoices: [
      {
        invoiceNumber: "INV-2024-0890",
        amount: 9360.0,
        status: "Matched",
        date: "Mar 18, 2024",
        invoiceType: "standard",
        hasCredits: true,
      },
      {
        invoiceNumber: "INV-2024-0877",
        amount: 3120.0,
        status: "Exception",
        date: "Mar 10, 2024",
        invoiceType: "standard",
      },
      {
        invoiceNumber: "CN-2024-0089",
        amount: -1200,
        status: "Matched",
        date: "Mar 22, 2024",
        invoiceType: "credit_note",
      },
      {
        invoiceNumber: "DP-2024-0045",
        amount: 2000.0,
        status: "Matched",
        date: "Mar 5, 2024",
        invoiceType: "down_payment_request",
      },
      {
        invoiceNumber: "INV-2024-0901",
        amount: 6000.0,
        status: "Matched",
        date: "Mar 28, 2024",
        invoiceType: "prepayment_final",
        downPaymentRefDocNumber: "DP-2024-0045",
      },
    ],
    activity: [
      {
        type: "invoice_matched",
        title: "Invoice INV-2024-0890 matched to PO Line 10",
        detail: "3-way match complete",
        timestamp: "Mar 18, 2024",
      },
      {
        type: "grn_posted",
        title: "Goods receipt GRN-2024-0091 posted",
        detail: "1 item received on Line 40",
        timestamp: "Mar 18, 2024",
      },
      {
        type: "pending_gr",
        title: "Invoice held \u2013 awaiting Goods Receipt",
        detail: "INV-2024-0877 blocked on Line 30 \u2013 GR required before match",
        timestamp: "Mar 16, 2024",
      },
      {
        type: "invoice_exception",
        title: "Exception on INV-2024-0877",
        detail: "Price variance 3.2% on Line 20",
        timestamp: "Mar 15, 2024",
      },
      {
        type: "unexpected_invoice_line",
        title: "Invoice line flagged \u2013 policy mismatch",
        detail: "INV-2024-0877 Line 3 references PO Line 50 with Receipt Only policy",
        timestamp: "Mar 15, 2024",
      },
      {
        type: "grn_posted",
        title: "Goods receipt GRN-2024-0088 posted",
        detail: "1 item received on Line 10",
        timestamp: "Mar 15, 2024",
      },
      {
        type: "uom_mismatch",
        title: "UOM mismatch \u2013 manual review required",
        detail: "Invoice INV-2024-0877 Line 2 uses PAL, PO Line 10 expects BOX",
        timestamp: "Mar 15, 2024",
      },
      {
        type: "down_payment_processed",
        title: "Down payment processed",
        detail: "DP-REQ-2024-0010 for $2,400.00 posted against Line 30",
        timestamp: "Mar 14, 2024",
      },
      {
        type: "po_synced",
        title: "PO synced from SAP",
        detail: "12 fields updated",
        timestamp: "Mar 14, 2024",
      },
      {
        type: "status_changed",
        title: "PO status changed: Open \u2192 Partially Matched",
        detail: "Triggered by first invoice match",
        timestamp: "Mar 14, 2024",
      },
      {
        type: "down_payment_cleared",
        title: "Down payment cleared",
        detail: "DP-REQ-2024-0010 cleared against final invoice INV-2024-0890",
        timestamp: "Mar 13, 2024",
      },
      {
        type: "down_payment_exception",
        title: "Down payment reference not found",
        detail: "INV-2024-0865 references DP-REQ-2024-9999 which does not exist in SAP",
        timestamp: "Mar 13, 2024",
      },
      {
        type: "po_expired_invoice",
        title: "Invoice received against expired PO",
        detail: "INV-2024-0901 dated Jan 15, 2025 received after PO expiry date of Dec 31, 2024",
        timestamp: "Jan 15, 2025",
      },
      {
        type: "po_synced",
        title: "PO created in SAP and synced",
        detail: "Initial sync \u2014 all fields loaded",
        timestamp: "Mar 12, 2024",
      },
    ],
  },
  "PO-2024-1234": {
    poNumber: "PO-2024-1234",
    poType: "Standard",
    poDate: "Mar 10, 2024",
    poStatus: "Open",
    supplierName: "Office Supplies Co.",
    vendorId: "V-1001",
    country: "US",
    countryCode: "US",
    erpSystemId: "SAP",
    companyCode: "US-100",
    companyName: "North America HQ",
    plant: "US-PLANT-01",
    purchasingOrg: "PURC-US",
    purchasingGroup: "GRP-01",
    paymentTerms: "NET30",
    paymentTermsDesc: "Net 30 Days",
    incoterms: "FOB",
    incotermsDesc: "Free on Board",
    currency: "USD",
    exchangeRate: "1.0000",
    headerNote: "Monthly office supplies order",
    createdBy: "buyer.sarah",
    createdDate: "Mar 10, 2024",
    poStartDate: "Mar 10, 2024",
    poExpiryDate: null,
    lastSynced: "Today, 09:41 AM",
    totalNetValue: 5200.0,
    totalTax: 416.0,
    totalGrossValue: 5616.0,
    totalInvoicedToDate: 3466.67,
    remainingOpenValue: 1733.33,
    invoicedPercent: 67,
    supplierEmail: "orders@officesupplies.com",
    lastMatchedInvoice: "INV-2024-0850",
    lastMatchedDate: "Mar 12, 2024",
    lastGrnDate: "Mar 11, 2024",
    poHeaderBuffer: null,
    poHeaderCharges: [],
    poDefaultTaxCode: null,
    lineItems: [
      { lineNumber: "10", materialDescription: "A4 Paper (Box)", materialNumber: "MAT-001", lineType: "Item", quantityOrdered: 50, orderUom: "BOX", baseUom: "EA", uomConversionFactor: 12, grIndicator: true, lineMatchingPolicy: "invoice_expected", netUnitPrice: 24.0, netLineValue: 1200.0, quantityReceived: 50, quantityInvoiced: 50, quantityOpen: 0, lineStatus: "Fully Invoiced", glAccount: "620100", glAccountName: "Office Supplies", costCenter: "CC-US-ADMIN-01", profitCenter: "PC-US-CORP", taxCode: "S1", taxCodeName: "Standard 8%", deliveryDate: "Mar 15, 2024", plant: "US-PLANT-01" },
      { lineNumber: "20", materialDescription: "Printer Toner Cartridge", materialNumber: "MAT-002", lineType: "Item", quantityOrdered: 10, orderUom: "EA", baseUom: null, uomConversionFactor: null, grIndicator: true, lineMatchingPolicy: null, netUnitPrice: 120.0, netLineValue: 1200.0, quantityReceived: 8, quantityInvoiced: 5, quantityOpen: 5, lineStatus: "Partially Invoiced", glAccount: "620100", glAccountName: "Office Supplies", costCenter: "CC-US-ADMIN-01", profitCenter: "PC-US-CORP", taxCode: "S1", taxCodeName: "Standard 8%", deliveryDate: "Mar 20, 2024", plant: "US-PLANT-01" },
      { lineNumber: "30", materialDescription: "Desk Organizers", materialNumber: "MAT-003", lineType: "Item", quantityOrdered: 20, orderUom: "EA", baseUom: null, uomConversionFactor: null, grIndicator: false, lineMatchingPolicy: "receipt_only", netUnitPrice: 45.0, netLineValue: 900.0, quantityReceived: 20, quantityInvoiced: 20, quantityOpen: 0, lineStatus: "Fully Invoiced", glAccount: "620200", glAccountName: "Furniture & Fixtures", costCenter: "CC-US-ADMIN-01", profitCenter: "PC-US-CORP", taxCode: "S1", taxCodeName: "Standard 8%", deliveryDate: "Mar 15, 2024", plant: "US-PLANT-01" },
    ],
    grns: [
      { grnNumber: "GRN-2024-0080", type: "Goods Receipt", grnDate: "Mar 11, 2024", poLineReference: "Line 10", materialReceived: "A4 Paper (Box)", quantityReceived: 50, confirmationUom: "BOX", plant: "US-PLANT-01", deliveryNote: "DN-OFF-2024-0100", grnStatus: "Posted" },
    ],
    matchedInvoices: [
      { invoiceNumber: "INV-2024-0850", amount: 3466.67, status: "Matched", date: "Mar 12, 2024" },
    ],
    activity: [
      { type: "invoice_matched", title: "Invoice INV-2024-0850 matched", detail: "Partial match on 3 lines", timestamp: "Mar 12, 2024" },
      { type: "grn_posted", title: "Goods receipt GRN-2024-0080 posted", detail: "50 boxes received on Line 10", timestamp: "Mar 11, 2024" },
      { type: "po_synced", title: "PO created in SAP and synced", detail: "Initial sync", timestamp: "Mar 10, 2024" },
    ],
  },
};

function getStatusStyle(status: string): { bg: string; text: string } {
  switch (status) {
    case "Open":
      return { bg: "#DCFCE7", text: "#16A34A" };
    case "Partially Matched":
      return { bg: "#FEF9C3", text: "#CA8A04" };
    case "Fully Matched":
      return { bg: "#FA1468", text: "#FFFFFF" };
    case "Closed":
      return { bg: "#F3F4F6", text: "#6B7280" };
    case "Cancelled":
    case "Blocked":
      return { bg: "#FEE2E2", text: "#E53935" };
    default:
      return { bg: "#F3F4F6", text: "#6B7280" };
  }
}

function getLineStatusStyle(status: string): { bg: string; text: string } {
  switch (status) {
    case "Open":
      return { bg: "#DCFCE7", text: "#16A34A" };
    case "Partially Invoiced":
      return { bg: "#FEF9C3", text: "#CA8A04" };
    case "Fully Invoiced":
      return { bg: "#FA1468", text: "#FFFFFF" };
    case "Closed":
      return { bg: "#F3F4F6", text: "#6B7280" };
    default:
      return { bg: "#F3F4F6", text: "#6B7280" };
  }
}

function getTypeStyle(type: string): { bg: string; text: string } {
  switch (type) {
    case "Standard":
      return { bg: "#F3F4F6", text: "#6B7280" };
    case "Blanket":
      return { bg: "#DBEAFE", text: "#2563EB" };
    case "Service":
      return { bg: "#EDE9FE", text: "#7C3AED" };
    case "Capital":
      return { bg: "#FEF3C7", text: "#D97706" };
    case "Framework":
      return { bg: "#CCFBF1", text: "#0D9488" };
    case "Item":
      return { bg: "#F3F4F6", text: "#6B7280" };
    case "Freight":
      return { bg: "#FEE2E2", text: "#DC2626" };
    default:
      return { bg: "#F3F4F6", text: "#6B7280" };
  }
}

function getErpColor(erp: string): string {
  switch (erp) {
    case "SAP":
      return "#0070F3";
    case "Oracle":
      return "#C74634";
    case "NetSuite":
      return "#009EDB";
    default:
      return "#6B7280";
  }
}

function getActivityIcon(type: string) {
  switch (type) {
    case "invoice_matched":
      return { icon: CheckCircle2, color: "#16A34A" };
    case "invoice_exception":
      return { icon: AlertTriangle, color: "#F59E0B" };
    case "grn_posted":
      return { icon: Package, color: "#2563EB" };
    case "grn_reversed":
      return { icon: XCircle, color: "#E53935" };
    case "po_synced":
      return { icon: RefreshCw, color: "#6B7280" };
    case "po_flagged":
      return { icon: Flag, color: "#F59E0B" };
    case "status_changed":
      return { icon: Info, color: "#6B7280" };
    case "pending_gr":
      return { icon: AlertTriangle, color: "#F59E0B" };
    case "unexpected_invoice_line":
      return { icon: AlertTriangle, color: "#F59E0B" };
    case "uom_mismatch":
      return { icon: AlertTriangle, color: "#F59E0B" };
    case "down_payment_processed":
      return { icon: FileText, color: "#4338CA" };
    case "down_payment_cleared":
      return { icon: CheckCircle2, color: "#16A34A" };
    case "down_payment_exception":
      return { icon: XCircle, color: "#E53935" };
    case "po_expired_invoice":
      return { icon: AlertTriangle, color: "#F59E0B" };
    default:
      return { icon: Clock, color: "#6B7280" };
  }
}

function poTypeBadgeColor(poType: string): { bg: string; text: string } {
  const map: Record<string, { bg: string; text: string }> = {
    Standard: { bg: "#F3F4F6", text: "#4B5563" },
    Blanket: { bg: "#DBEAFE", text: "#2563EB" },
    Contract: { bg: "#E0E7FF", text: "#4338CA" },
    Service: { bg: "#EDE9FE", text: "#7C3AED" },
    Capital: { bg: "#FEF3C7", text: "#B45309" },
    Consignment: { bg: "#CCFBF1", text: "#0F766E" },
    Return: { bg: "#FEE2E2", text: "#DC2626" },
  };
  return map[poType] || map.Standard;
}

function getGrnSummaryStatusDisplay(grn: GRNEntry): { label: string; bg: string; text: string } {
  if (grn.type === "Service Entry") {
    switch (grn.grnStatus) {
      case "Open":
        return { label: "Pending Approval", bg: "#FEF3C7", text: "#D97706" };
      case "Accepted":
      case "Approved":
        return { label: "Available", bg: "#DCFCE7", text: "#16A34A" };
      case "Rejected":
        return { label: "Rejected", bg: "#FEE2E2", text: "#E53935" };
      default:
        return { label: grn.grnStatus, bg: "#F3F4F6", text: "#6B7280" };
    }
  }
  switch (grn.grnStatus) {
    case "Posted":
      return { label: "Available", bg: "#DCFCE7", text: "#16A34A" };
    case "Reversed":
    case "Cancelled":
      return { label: "Reversed", bg: "#FEE2E2", text: "#E53935" };
    default:
      return { label: grn.grnStatus, bg: "#F3F4F6", text: "#6B7280" };
  }
}

function formatCurrency(value: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(value);
}

export default function PODetail() {
  const [, params] = useRoute("/purchase-orders/:poId");
  const poId = params?.poId || "PO-2024-1235";
  const po = mockPOData[poId] || mockPOData["PO-2024-1235"];

  const [activeTab, setActiveTab] = useState("overview");
  const [expandedLines, setExpandedLines] = useState<Set<string>>(new Set());
  const [activityDateFilter, setActivityDateFilter] = useState("90d");
  const [activityTypeFilter, setActivityTypeFilter] = useState("all");
  const { toast } = useToast();

  const toggleLineExpand = (lineNumber: string) => {
    setExpandedLines((prev) => {
      const next = new Set(prev);
      if (next.has(lineNumber)) {
        next.delete(lineNumber);
      } else {
        next.add(lineNumber);
      }
      return next;
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied", description: `${text} copied to clipboard` });
  };

  const fullyMatchedLines = po.lineItems.filter(
    (l) => l.lineStatus === "Fully Invoiced"
  ).length;
  const openLines = po.lineItems.filter(
    (l) => l.lineStatus === "Open" || l.lineStatus === "Partially Invoiced"
  ).length;

  const matchPercent =
    po.lineItems.length > 0
      ? Math.round((fullyMatchedLines / po.lineItems.length) * 100)
      : 0;

  const matchBarColor =
    matchPercent === 100
      ? "#16A34A"
      : matchPercent > 0
        ? "#F59E0B"
        : "#D1D5DB";

  const tabs = [
    { id: "overview", label: "Overview", icon: FileText },
    {
      id: "line-items",
      label: "Line Items",
      count: po.lineItems.length,
      icon: FileText,
    },
    {
      id: "goods-receipts",
      label: "Goods Receipts",
      count: po.grns.length,
      icon: Truck,
    },
    { id: "activity", label: "Activity", icon: Clock },
  ];

  const statusStyle = getStatusStyle(po.poStatus);

  return (
    <div className="space-y-6" data-testid="page-po-detail">
      <div className="flex items-center gap-1 text-sm text-muted-foreground flex-wrap" data-testid="breadcrumb-po-detail">
        <Link href="/purchase-orders" className="hover:underline cursor-pointer" data-testid="link-breadcrumb-pos">
          Purchase Orders
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-foreground" data-testid="text-breadcrumb-current">{po.poNumber}</span>
      </div>

      <div className="flex items-start gap-4 flex-wrap">
        <div
          className="flex items-center justify-center rounded-[10px] text-white font-bold text-lg shrink-0"
          style={{
            width: 56,
            height: 56,
            background: "linear-gradient(135deg, #4A1259, #8C1C58)",
          }}
          data-testid="icon-po-avatar"
        >
          PO
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-semibold" data-testid="text-po-number">{po.poNumber}</h1>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Copy PO number"
                  onClick={() => copyToClipboard(po.poNumber)}
                  data-testid="button-copy-po-number"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Copy PO number</TooltipContent>
            </Tooltip>
          </div>

          <div className="flex items-center gap-2 mt-1 flex-wrap text-sm">
            <Link
              href={`/suppliers/${po.vendorId}`}
              className="font-medium hover:underline cursor-pointer"
              style={{ color: "#1F84FF" }}
              data-testid="link-supplier-name"
            >
              {po.supplierName}
            </Link>
            <span className="text-muted-foreground">·</span>
            <span className="font-mono text-muted-foreground" data-testid="text-vendor-id">{po.vendorId}</span>
            <span className="text-muted-foreground">·</span>
            <span className="text-muted-foreground" data-testid="text-country">{po.countryCode}</span>
            <Badge
              className="no-default-hover-elevate no-default-active-elevate text-white text-xs"
              style={{ backgroundColor: getErpColor(po.erpSystemId) }}
              data-testid="badge-erp"
            >
              {po.erpSystemId}
            </Badge>
            <Badge
              className="no-default-hover-elevate no-default-active-elevate text-xs"
              style={{
                backgroundColor: statusStyle.bg,
                color: statusStyle.text,
              }}
              data-testid="badge-po-status"
            >
              {po.poStatus}
            </Badge>
          </div>

          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground flex-wrap">
            <span data-testid="text-last-synced">Last synced: {po.lastSynced}</span>
            <span>·</span>
            <span data-testid="text-company-code">{po.companyCode} · {po.companyName}</span>
            <span>·</span>
            <span data-testid="text-created-info">Created {po.createdDate} by {po.createdBy}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <Button variant="outline" data-testid="button-export-po">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" aria-label="More actions" data-testid="button-po-more-actions">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem data-testid="menu-view-matched-invoices">
                <FileText className="h-4 w-4 mr-2" />
                View Matched Invoices
              </DropdownMenuItem>
              <DropdownMenuItem data-testid="menu-view-supplier-profile">
                <ExternalLink className="h-4 w-4 mr-2" />
                View Supplier Profile
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem data-testid="menu-flag-for-review">
                <Flag className="h-4 w-4 mr-2" />
                Flag for Review
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          {
            label: "PO Value (Net)",
            value: formatCurrency(po.totalNetValue, po.currency),
            sub: po.currency,
            testId: "kpi-po-net-value",
          },
          {
            label: "Invoiced to Date",
            value: formatCurrency(po.totalInvoicedToDate, po.currency),
            sub: `${po.invoicedPercent}% of total PO value`,
            testId: "kpi-invoiced-to-date",
          },
          {
            label: "Remaining Open",
            value: formatCurrency(po.remainingOpenValue, po.currency),
            sub: po.remainingOpenValue > 0 ? "Open balance" : "Fully invoiced",
            valueColor:
              po.remainingOpenValue > 0 ? "#16A34A" : undefined,
            testId: "kpi-remaining-open",
          },
          {
            label: "Line Items",
            value: String(po.lineItems.length),
            sub: `${fullyMatchedLines} fully matched · ${openLines} open`,
            testId: "kpi-line-items",
          },
          {
            label: "GRN Count",
            value: String(po.grns.length),
            sub: po.lastGrnDate
              ? `Last receipt: ${po.lastGrnDate}`
              : "No receipts",
            testId: "kpi-grn-count",
          },
        ].map((kpi) => (
          <Card key={kpi.label} data-testid={kpi.testId}>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground mb-1">{kpi.label}</p>
              <p
                className="text-xl font-bold"
                style={
                  (kpi as { valueColor?: string }).valueColor
                    ? { color: (kpi as { valueColor?: string }).valueColor }
                    : undefined
                }
              >
                {kpi.value}
              </p>
              <p className="text-xs text-muted-foreground mt-1">{kpi.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div
        className="flex items-center gap-1 border-b sticky top-0 z-40 bg-background"
        role="tablist"
        aria-label="PO Detail tabs"
        data-testid="tabs-po-detail"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`tabpanel-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 text-sm font-medium transition-colors relative flex items-center gap-1.5 ${
              activeTab === tab.id
                ? "text-[#FA1468] font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
            data-testid={`tab-${tab.id}`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
            {tab.count !== undefined && (
              <span className="text-xs opacity-70">({tab.count})</span>
            )}
            {activeTab === tab.id && (
              <span
                className="absolute bottom-0 left-0 right-0 h-0.5"
                style={{ backgroundColor: "#FA1468" }}
              />
            )}
          </button>
        ))}
      </div>

      {activeTab === "overview" && <OverviewTab po={po} matchPercent={matchPercent} matchBarColor={matchBarColor} fullyMatchedLines={fullyMatchedLines} openLines={openLines} setActiveTab={setActiveTab} />}
      {activeTab === "line-items" && <LineItemsTab po={po} expandedLines={expandedLines} toggleLineExpand={toggleLineExpand} />}
      {activeTab === "goods-receipts" && <GoodsReceiptsTab po={po} />}
      {activeTab === "activity" && (
        <ActivityTab
          po={po}
          dateFilter={activityDateFilter}
          setDateFilter={setActivityDateFilter}
          typeFilter={activityTypeFilter}
          setTypeFilter={setActivityTypeFilter}
        />
      )}
    </div>
  );
}

function OverviewTab({
  po,
  matchPercent,
  matchBarColor,
  fullyMatchedLines,
  openLines,
  setActiveTab,
}: {
  po: POData;
  matchPercent: number;
  matchBarColor: string;
  fullyMatchedLines: number;
  openLines: number;
  setActiveTab: (tab: string) => void;
}) {
  const invoicedOverrun = po.totalInvoicedToDate > po.totalNetValue;
  const invoiceBarPercent = Math.min(po.invoicedPercent, 100);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 items-start">
      <div className="lg:col-span-3 space-y-5">
        <Card data-testid="card-po-details">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <h3 className="font-semibold text-sm">PO Details</h3>
              <Lock className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">ERP-owned · Read only</span>
            </div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
              {[
                ["PO NUMBER", po.poNumber],
                ["PO DATE", po.poDate],
                ["COMPANY CODE", po.companyCode],
                ["PLANT", po.plant],
                ["PURCHASING ORG", po.purchasingOrg],
                ["PURCHASING GRP", po.purchasingGroup],
                ["PAYMENT TERMS", `${po.paymentTerms} – ${po.paymentTermsDesc}`],
                ["CURRENCY", po.currency],
                ["EXCHANGE RATE", po.exchangeRate],
                ["HEADER NOTE", po.headerNote || "\u2014"],
                ["CREATED BY", po.createdBy],
                ["ERP SYSTEM", po.erpSystemId],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-0.5">
                    {label}
                  </p>
                  <p className="text-foreground">{value || "\u2014"}</p>
                </div>
              ))}
              <div data-testid="field-po-start-date">
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-0.5">
                  PO Start Date
                </p>
                <p className="text-foreground">{po.poStartDate || "\u2014"}</p>
              </div>
              <div data-testid="field-po-expiry-date">
                <div className="flex items-center gap-1 mb-0.5">
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                    PO Expiry Date
                  </p>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="h-3 w-3 text-muted-foreground cursor-help" aria-label="PO Expiry Date info" data-testid="icon-po-expiry-tooltip" />
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-[280px] text-xs">
                      The date after which this PO is no longer valid for invoicing. Invoices received after this date will be flagged for AP review.
                    </TooltipContent>
                  </Tooltip>
                </div>
                {(() => {
                  if (!po.poExpiryDate) {
                    return <p className="text-muted-foreground">{"\u2014"}</p>;
                  }
                  const expiry = new Date(po.poExpiryDate);
                  expiry.setHours(23, 59, 59, 999);
                  const isExpired = expiry < new Date();
                  return (
                    <p className="flex items-center gap-1" style={isExpired ? { color: "#F59E0B" } : undefined}>
                      {isExpired && (
                        <AlertTriangle className="h-3.5 w-3.5" style={{ color: "#F59E0B" }} />
                      )}
                      <span className={isExpired ? "" : "text-foreground"}>{po.poExpiryDate}</span>
                    </p>
                  );
                })()}
              </div>
              <div data-testid="field-po-type">
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-0.5">
                  PO TYPE
                </p>
                <div className="flex items-center gap-2">
                  <Badge
                    className="text-xs no-default-hover-elevate no-default-active-elevate"
                    style={{
                      backgroundColor: poTypeBadgeColor(po.poType).bg,
                      color: poTypeBadgeColor(po.poType).text,
                    }}
                    data-testid="badge-po-type"
                  >
                    {po.poType}
                  </Badge>
                </div>
              </div>
              <div data-testid="field-incoterms">
                <div className="flex items-center gap-1 mb-0.5">
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                    INCOTERMS
                  </p>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="h-3 w-3 text-muted-foreground cursor-help" aria-label="Incoterms info" data-testid="icon-incoterms-tooltip" />
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-[280px] text-xs">
                      Defines responsibility for shipping costs and risk transfer between buyer and supplier. Affects whether freight charges on invoices are valid for this PO.
                    </TooltipContent>
                  </Tooltip>
                </div>
                <p className="text-foreground">{po.incoterms} – {po.incotermsDesc}</p>
              </div>
              <div data-testid="field-po-default-tax-code">
                <div className="flex items-center gap-1 mb-0.5">
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                    Default Tax Code
                  </p>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="h-3 w-3 text-muted-foreground cursor-help" aria-label="Default Tax Code info" data-testid="icon-default-tax-code-tooltip" />
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-[280px] text-xs">
                      Default tax code applied to all PO lines unless overridden at line level. Used by the matching engine to validate invoice tax charges.
                    </TooltipContent>
                  </Tooltip>
                </div>
                <p className={po.poDefaultTaxCode ? "text-foreground" : "text-muted-foreground"}>
                  {po.poDefaultTaxCode || "\u2014"}
                </p>
              </div>
              <div data-testid="field-po-header-buffer">
                <div className="flex items-center gap-1 mb-0.5">
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                    PO Header Buffer
                  </p>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="h-3 w-3 text-muted-foreground cursor-help" aria-label="PO Header Buffer info" data-testid="icon-po-header-buffer-tooltip" />
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-[260px] text-xs">
                      Approved over-tolerance buffer amount set on this PO. Used by matching rules configured with "Use PO Header Buffer".
                    </TooltipContent>
                  </Tooltip>
                </div>
                <p className={po.poHeaderBuffer ? "text-foreground" : "text-muted-foreground"}>
                  {po.poHeaderBuffer ? formatCurrency(po.poHeaderBuffer, po.currency) : "\u2014"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-supplier">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarFallback
                  className="text-white font-semibold text-sm"
                  style={{
                    background: "linear-gradient(135deg, #4A1259, #8C1C58)",
                  }}
                >
                  {po.supplierName
                    .split(" ")
                    .map((w) => w[0])
                    .join("")
                    .slice(0, 2)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-sm">{po.supplierName}</p>
                  <Badge
                    className="no-default-hover-elevate no-default-active-elevate text-white text-xs"
                    style={{ backgroundColor: getErpColor(po.erpSystemId) }}
                  >
                    {po.erpSystemId}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {po.vendorId} · {po.countryCode}
                </p>
                <p className="text-xs text-muted-foreground">
                  {po.supplierEmail}
                </p>
              </div>
              <Link href={`/suppliers/${po.vendorId}`}>
                <Button variant="outline" size="sm" data-testid="button-view-supplier">
                  View Supplier
                  <ArrowRight className="h-3.5 w-3.5 ml-1" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-financial-summary">
          <CardContent className="p-5">
            <h3 className="font-semibold text-sm mb-4">Financial Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total PO Value (Net)</span>
                <span className="font-semibold">{formatCurrency(po.totalNetValue, po.currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Tax</span>
                <span>{formatCurrency(po.totalTax, po.currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total PO Value (Gross)</span>
                <span className="font-semibold">{formatCurrency(po.totalGrossValue, po.currency)}</span>
              </div>
              <hr className="my-3 border-border" />
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Invoiced to Date</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{formatCurrency(po.totalInvoicedToDate, po.currency)}</span>
                  <span className="text-xs text-muted-foreground">{po.invoicedPercent}%</span>
                </div>
              </div>
              <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${invoiceBarPercent}%`,
                    backgroundColor: invoicedOverrun ? "#E53935" : "#FA1468",
                  }}
                />
              </div>
              {invoicedOverrun && (
                <div className="flex items-center gap-1 text-xs" style={{ color: "#E53935" }}>
                  <AlertTriangle className="h-3 w-3" />
                  Over-invoiced
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Remaining Open</span>
                <span className="font-semibold">{formatCurrency(po.remainingOpenValue, po.currency)}</span>
              </div>
              <hr className="my-3 border-border" />
              <div data-testid="section-header-charges">
                <span className="text-muted-foreground font-medium">Header Charges</span>
                {po.poHeaderCharges && po.poHeaderCharges.length > 0 ? (
                  <div className="mt-2 space-y-1.5">
                    {po.poHeaderCharges.map((charge) => {
                      const chargeIcon = {
                        Freight: Truck,
                        Insurance: Shield,
                        Handling: Box,
                        Other: Tag,
                      }[charge.chargeType] || Tag;
                      const ChargeIcon = chargeIcon;
                      return (
                        <div key={charge.chargeType} className="flex items-center justify-between gap-2" data-testid={`row-header-charge-${charge.chargeType.toLowerCase()}`}>
                          <div className="flex items-center gap-2">
                            <ChargeIcon className="h-3.5 w-3.5 text-muted-foreground" />
                            <span className="text-sm">{charge.chargeType}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-mono">{formatCurrency(charge.chargeAmount, charge.currency)}</span>
                            <span className="text-xs text-muted-foreground">{charge.currency}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground mt-1.5">No header charges on this PO</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-2 space-y-5">
        <Card data-testid="card-matching-status">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
              <h3 className="font-semibold text-sm">Matching Status</h3>
              <Badge
                className="no-default-hover-elevate no-default-active-elevate text-xs"
                style={{
                  backgroundColor: getStatusStyle(po.poStatus).bg,
                  color: getStatusStyle(po.poStatus).text,
                }}
              >
                {po.poStatus}
              </Badge>
            </div>
            <p className="text-sm mb-1">
              {fullyMatchedLines} of {po.lineItems.length} lines fully matched
            </p>
            <p className="text-xs text-muted-foreground mb-3">
              {openLines} lines still open
            </p>
            <div className="flex items-center gap-3 mb-3">
              <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${matchPercent}%`,
                    backgroundColor: matchBarColor,
                  }}
                />
              </div>
              <span className="text-sm font-semibold">{matchPercent}%</span>
            </div>
            {po.lastMatchedInvoice && (
              <div className="text-xs text-muted-foreground space-y-1">
                <p>Last matched invoice: <span className="font-mono font-medium text-foreground">{po.lastMatchedInvoice}</span></p>
                <p>Matched on: {po.lastMatchedDate}</p>
              </div>
            )}
            <div className="mt-3">
              <Link href="/invoices">
                <Button variant="outline" size="sm" data-testid="button-view-matched-invoices">
                  View
                  <ArrowRight className="h-3.5 w-3.5 ml-1" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-matched-invoices">
          <CardContent className="p-5">
            <h3 className="font-semibold text-sm mb-3">Matched Invoices</h3>
            {po.matchedInvoices.length === 0 ? (
              <p className="text-sm text-muted-foreground">No matched invoices</p>
            ) : (
              <div className="space-y-2">
                {po.matchedInvoices.slice(0, 5).map((inv) => {
                  const isCreditNote = inv.invoiceType === "credit_note";
                  const isDownPayment = inv.invoiceType === "down_payment_request";
                  const isPrepaymentFinal = inv.invoiceType === "prepayment_final";
                  return (
                    <div
                      key={inv.invoiceNumber}
                      className="flex items-center justify-between text-sm gap-2 flex-wrap"
                      data-testid={`row-matched-invoice-${inv.invoiceNumber}`}
                    >
                      <div className="flex items-center gap-2">
                        {inv.status === "Matched" ? (
                          <CheckCircle2 className="h-3.5 w-3.5" style={{ color: "#16A34A" }} />
                        ) : inv.status === "Exception" ? (
                          <AlertTriangle className="h-3.5 w-3.5" style={{ color: "#F59E0B" }} />
                        ) : (
                          <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                        )}
                        <span className="font-mono text-xs font-medium">{inv.invoiceNumber}</span>
                        {isCreditNote && (
                          <Badge
                            className="text-xs no-default-hover-elevate no-default-active-elevate"
                            style={{ backgroundColor: "#FDE8EF", color: "#FA1468" }}
                            data-testid={`badge-invoice-type-${inv.invoiceNumber}`}
                          >
                            Credit Note
                          </Badge>
                        )}
                        {isDownPayment && (
                          <Badge
                            className="text-xs no-default-hover-elevate no-default-active-elevate"
                            style={{ backgroundColor: "#E0E7FF", color: "#4338CA" }}
                            data-testid={`badge-invoice-type-${inv.invoiceNumber}`}
                          >
                            Down Payment
                          </Badge>
                        )}
                        {isPrepaymentFinal && (
                          <>
                            <Badge
                              className="text-xs no-default-hover-elevate no-default-active-elevate"
                              style={{ backgroundColor: "#DBEAFE", color: "#2563EB" }}
                              data-testid={`badge-invoice-type-${inv.invoiceNumber}`}
                            >
                              Invoice
                            </Badge>
                            <Badge
                              variant="secondary"
                              className="text-xs no-default-hover-elevate no-default-active-elevate"
                            >
                              incl. DP clearing
                            </Badge>
                          </>
                        )}
                        {!isCreditNote && !isDownPayment && !isPrepaymentFinal && inv.hasCredits && (
                          <>
                            <Badge
                              className="text-xs no-default-hover-elevate no-default-active-elevate"
                              style={{ backgroundColor: "#DBEAFE", color: "#2563EB" }}
                            >
                              Invoice
                            </Badge>
                            <Badge
                              variant="secondary"
                              className="text-xs no-default-hover-elevate no-default-active-elevate"
                            >
                              incl. credits
                            </Badge>
                          </>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        {isCreditNote && (
                          <ArrowDownRight className="h-3.5 w-3.5" style={{ color: "#FA1468" }} />
                        )}
                        <span
                          className="font-mono text-xs"
                          style={isCreditNote ? { color: "#FA1468" } : isDownPayment ? { color: "#4338CA" } : undefined}
                        >
                          {isCreditNote ? `\u2212${formatCurrency(Math.abs(inv.amount))}` : formatCurrency(inv.amount)}
                        </span>
                        <span className="text-xs text-muted-foreground">{inv.date}</span>
                      </div>
                    </div>
                  );
                })}
                {po.matchedInvoices.length > 5 && (
                  <Link href="/invoices" className="text-xs font-medium hover:underline" style={{ color: "#1F84FF" }} data-testid="link-view-all-invoices">
                    View all {po.matchedInvoices.length} invoices
                    <ArrowRight className="h-3 w-3 inline ml-1" />
                  </Link>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card data-testid="card-grn-summary">
          <CardContent className="p-5">
            <h3 className="font-semibold text-sm mb-3">Goods Receipts Summary</h3>
            {po.grns.length === 0 ? (
              <p className="text-sm text-muted-foreground">No goods receipts</p>
            ) : (
              <div className="space-y-2">
                {po.grns.slice(0, 3).map((grn) => (
                  <div
                    key={grn.grnNumber}
                    className="flex items-center justify-between text-sm gap-2 flex-wrap"
                    data-testid={`row-grn-summary-${grn.grnNumber}`}
                  >
                    <div className="flex items-center gap-2">
                      {(() => {
                        const sd = getGrnSummaryStatusDisplay(grn);
                        return sd.label === "Available" ? (
                          <CheckCircle2 className="h-3.5 w-3.5" style={{ color: "#16A34A" }} />
                        ) : sd.label === "Pending Approval" ? (
                          <Clock className="h-3.5 w-3.5" style={{ color: "#F59E0B" }} />
                        ) : (
                          <AlertTriangle className="h-3.5 w-3.5" style={{ color: "#E53935" }} />
                        );
                      })()}
                      <span className="font-mono text-xs font-medium">{grn.grnNumber}</span>
                      <Badge
                        className="text-xs no-default-hover-elevate no-default-active-elevate"
                        style={{
                          backgroundColor: grn.type === "Goods Receipt" ? "#DBEAFE" : "#EDE9FE",
                          color: grn.type === "Goods Receipt" ? "#2563EB" : "#7C3AED",
                        }}
                      >
                        {grn.type === "Goods Receipt" ? "GR" : "SES"}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground">{grn.grnDate}</span>
                      <span className="text-xs text-muted-foreground">{grn.quantityReceived} <span className="text-muted-foreground/60">{grn.confirmationUom}</span></span>
                      {(() => {
                        const sd = getGrnSummaryStatusDisplay(grn);
                        return (
                          <Badge
                            variant="secondary"
                            className="text-xs no-default-hover-elevate no-default-active-elevate"
                            style={{
                              backgroundColor: sd.bg,
                              color: sd.text,
                            }}
                          >
                            {sd.label}
                          </Badge>
                        );
                      })()}
                    </div>
                  </div>
                ))}
                {po.grns.length > 3 && (
                  <button
                    onClick={() => setActiveTab("goods-receipts")}
                    className="text-xs font-medium hover:underline"
                    style={{ color: "#1F84FF" }}
                    data-testid="button-view-all-receipts"
                  >
                    View all {po.grns.length} receipts
                    <ArrowRight className="h-3 w-3 inline ml-1" />
                  </button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// MATCHING ENGINE — Section 12 Reference
// ──────────────────────────────────────────────────────────────────────────────
// The Alevate matching engine evaluates invoice lines against PO lines using
// the following cascade:
//
// 1. Line-level matching (primary):
//    a. grIndicator === true  → 3-way match (PO ↔ GR/SES ↔ Invoice)
//    b. grIndicator === false → 2-way match (PO ↔ Invoice)
//
// 2. lineMatchingPolicy determines behaviour:
//    - "invoice_expected" → standard match; invoice line must reference a PO line
//    - "receipt_only"     → no invoice expected; flag if invoice arrives
//    - "prepayment"       → down-payment request flow; no GR required
//    - null               → ERP did not supply; default to "invoice_expected"
//
// 3. Tolerance checks applied in order:
//    a. Quantity tolerance  (qty invoiced vs qty received ± %)
//    b. Price tolerance     (unit price on invoice vs PO net unit price ± %)
//    c. Tax tolerance       (tax amount vs expected tax from taxCode ± abs)
//    d. UOM compatibility   (invoice UOM must match orderUom or baseUom)
//
// 4. Header-level charge allocation (Phase 2):
//    - PO header buffer and header charges are allocated to lines pro-rata by
//      net line value unless the ERP supplies an explicit per-line allocation
//      via lineHeaderChargeAllocation.
//
// 5. Down-payment lifecycle:
//    a. down_payment_request invoice posted → creates open DP item
//    b. Final invoice arrives   → DP clearing line auto-generated
//    c. If DP ref not found     → down_payment_exception raised
//
// 6. Credit-note handling:
//    - Negative-amount invoices auto-classified as credit notes
//    - Matched against original invoice (hasCredits flag set on parent)
//
// Spec ref: PO Module v2.0 — Section 12 "Matching Engine Rules"
// ──────────────────────────────────────────────────────────────────────────────

// TODO Phase 2: add lineHeaderChargeAllocation (currency) column showing
// how much of the PO header freight/charges is allocated to this line.
// Requires ERP to supply this breakdown per line item.
function LineItemsTab({
  po,
  expandedLines,
  toggleLineExpand,
}: {
  po: POData;
  expandedLines: Set<string>;
  toggleLineExpand: (lineNumber: string) => void;
}) {
  const totalNet = po.lineItems.reduce((sum, l) => sum + l.netLineValue, 0);

  return (
    <div data-testid="tab-content-line-items">
      <div className="border rounded-md overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-8"></TableHead>
              <TableHead className="font-medium w-[60px]">Line</TableHead>
              <TableHead className="font-medium">Description</TableHead>
              <TableHead className="font-medium w-[80px]">Type</TableHead>
              <TableHead className="font-medium text-right w-[80px]">Qty Ordered</TableHead>
              <TableHead className="font-medium text-center w-[60px]">UOM</TableHead>
              <TableHead className="font-medium text-right w-[100px]">Unit Price</TableHead>
              <TableHead className="font-medium text-right w-[110px]">Net Value</TableHead>
              <TableHead className="font-medium text-right w-[90px]">Qty Rec'd</TableHead>
              <TableHead className="font-medium text-right w-[90px]">Qty Inv'd</TableHead>
              <TableHead className="font-medium text-right w-[80px]">Qty Open</TableHead>
              <TableHead className="font-medium w-[130px]">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {po.lineItems.map((line) => {
              const isExpanded = expandedLines.has(line.lineNumber);
              const lineTypeStyle = getTypeStyle(line.lineType);
              const lineStatusStyle = getLineStatusStyle(line.lineStatus);
              return (
                <Fragment key={line.lineNumber}>
                  <TableRow
                    className="cursor-pointer"
                    onClick={() => toggleLineExpand(line.lineNumber)}
                    data-testid={`row-line-item-${line.lineNumber}`}
                  >
                    <TableCell className="w-8 px-2">
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-sm">{line.lineNumber}</TableCell>
                    <TableCell>
                      <p className="font-medium text-sm">{line.materialDescription}</p>
                      {line.materialNumber && (
                        <p className="text-xs text-muted-foreground">{line.materialNumber}</p>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className="text-xs no-default-hover-elevate no-default-active-elevate"
                        style={{
                          backgroundColor: lineTypeStyle.bg,
                          color: lineTypeStyle.text,
                        }}
                      >
                        {line.lineType}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      {line.quantityOrdered}
                    </TableCell>
                    <TableCell className="text-center text-sm text-muted-foreground">
                      {line.orderUom}
                    </TableCell>
                    <TableCell className="text-right text-sm font-mono">
                      {formatCurrency(line.netUnitPrice)}
                    </TableCell>
                    <TableCell className="text-right text-sm font-mono font-semibold">
                      {formatCurrency(line.netLineValue)}
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      <span className={line.quantityReceived === 0 ? "text-muted-foreground" : ""}>
                        {line.quantityReceived}
                      </span>
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      {line.quantityInvoiced}
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      {line.quantityOpen > 0 ? (
                        <span style={{ color: "#CA8A04" }} className="font-medium">
                          {line.quantityOpen}
                        </span>
                      ) : (
                        <span style={{ color: "#16A34A" }}>{"\u2014"}</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className="text-xs no-default-hover-elevate no-default-active-elevate"
                        style={{
                          backgroundColor: lineStatusStyle.bg,
                          color: lineStatusStyle.text,
                        }}
                      >
                        {line.lineStatus}
                      </Badge>
                    </TableCell>
                  </TableRow>
                  {isExpanded && (
                    <TableRow key={`${line.lineNumber}-expanded`} data-testid={`row-line-expanded-${line.lineNumber}`}>
                      <TableCell colSpan={12} className="bg-muted/30 px-6 py-4">
                        <div className="flex items-center gap-2 mb-3">
                          <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">ERP-owned · Read only</span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-2 text-sm">
                          {[
                            ["GL Account", line.glAccount ? `${line.glAccount} – ${line.glAccountName}` : "\u2014"],
                            ["Cost Center", line.costCenter || "\u2014"],
                            ["Profit Center", line.profitCenter || "\u2014"],
                            ["WBS Element", line.wbsElement || "\u2014"],
                            ["Tax Code", line.taxCode ? `${line.taxCode} – ${line.taxCodeName}` : "\u2014"],
                            ["Base UOM", line.baseUom || "\u2014"],
                            ...(line.uomConversionFactor && line.baseUom && line.orderUom !== line.baseUom ? [["UOM Conversion", `1 ${line.orderUom} = ${line.uomConversionFactor} ${line.baseUom}`]] : []),
                            ["Delivery Date", line.deliveryDate || "\u2014"],
                            ["Plant", line.plant ? `${line.plant}${line.storageLocation ? ` · Storage Loc: ${line.storageLocation}` : ""}` : "\u2014"],
                            ["Line Note", line.freeText || "\u2014"],
                          ].map(([label, value]) => (
                            <div key={label}>
                              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-0.5">
                                {label}
                              </p>
                              <p className="text-foreground">{value}</p>
                            </div>
                          ))}
                          <div data-testid={`field-internal-order-${line.lineNumber}`}>
                            <div className="flex items-center gap-1 mb-0.5">
                              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                                Internal Order
                              </p>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <HelpCircle className="h-3 w-3 text-muted-foreground cursor-help" />
                                </TooltipTrigger>
                                <TooltipContent side="top" className="max-w-[280px] text-xs">
                                  A cost assignment object used to capture expenditure for a specific project, campaign, or internal activity. Sourced from the ERP — referred to as Project/Task in Oracle, Job in NetSuite.
                                </TooltipContent>
                              </Tooltip>
                            </div>
                            <p className={line.internalOrder ? "text-foreground" : "text-muted-foreground"}>
                              {line.internalOrder || "\u2014"}
                            </p>
                          </div>
                          <div data-testid={`field-gr-indicator-${line.lineNumber}`}>
                            <div className="flex items-center gap-1 mb-0.5">
                              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                                GR Required
                              </p>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <HelpCircle className="h-3 w-3 text-muted-foreground cursor-help" />
                                </TooltipTrigger>
                                <TooltipContent side="top" className="max-w-[280px] text-xs">
                                  When enabled, a Goods Receipt or Service Entry Sheet must be posted before an invoice can be matched against this line. Controls whether 3-way or 2-way matching applies.
                                </TooltipContent>
                              </Tooltip>
                            </div>
                            {line.grIndicator ? (
                              <div className="flex items-center gap-1">
                                <CheckCircle2 className="h-3.5 w-3.5" style={{ color: "#16A34A" }} />
                                <span className="text-foreground">Yes</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1">
                                <Minus className="h-3.5 w-3.5 text-muted-foreground" />
                                <span className="text-muted-foreground">No</span>
                              </div>
                            )}
                          </div>
                          <div data-testid={`field-invoice-policy-${line.lineNumber}`}>
                            <div className="flex items-center gap-1 mb-0.5">
                              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                                Invoice Policy
                              </p>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <HelpCircle className="h-3 w-3 text-muted-foreground cursor-help" />
                                </TooltipTrigger>
                                <TooltipContent side="top" className="max-w-[280px] text-xs">
                                  Defines whether an invoice is expected for this PO line. Sourced from the ERP and normalised across SAP, Oracle, NetSuite, Microsoft D365, Infor, and other integrated systems.
                                </TooltipContent>
                              </Tooltip>
                            </div>
                            {line.lineMatchingPolicy === "invoice_expected" ? (
                              <Badge className="text-xs no-default-hover-elevate no-default-active-elevate" style={{ backgroundColor: "#DCFCE7", color: "#16A34A" }}>
                                Invoice Expected
                              </Badge>
                            ) : line.lineMatchingPolicy === "receipt_only" ? (
                              <Badge className="text-xs no-default-hover-elevate no-default-active-elevate" style={{ backgroundColor: "#F3F4F6", color: "#6B7280" }}>
                                Receipt Only
                              </Badge>
                            ) : line.lineMatchingPolicy === "prepayment" ? (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Badge className="text-xs no-default-hover-elevate no-default-active-elevate cursor-help" style={{ backgroundColor: "#DBEAFE", color: "#2563EB" }}>
                                    Prepayment
                                  </Badge>
                                </TooltipTrigger>
                                <TooltipContent side="top" className="max-w-[300px] text-xs">
                                  A scheduled advance payment condition on this PO line. An invoice for this line will be processed as a down payment request — no Goods Receipt or Service Entry Sheet is required. Also referred to as Down Payment in SAP and Infor, Prepayment in Oracle, NetSuite, and Microsoft D365.
                                </TooltipContent>
                              </Tooltip>
                            ) : (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Badge className="text-xs no-default-hover-elevate no-default-active-elevate cursor-help" style={{ backgroundColor: "#F3F4F6", color: "#6B7280" }}>
                                    Not Specified
                                  </Badge>
                                </TooltipTrigger>
                                <TooltipContent side="top" className="max-w-[260px] text-xs">
                                  This ERP did not provide a line-level invoice policy. Invoice Expected assumed by default.
                                </TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              );
            })}
            <TableRow className="bg-muted/50 font-semibold" data-testid="row-line-items-total">
              <TableCell colSpan={7} className="text-right text-sm">
                TOTAL
              </TableCell>
              <TableCell className="text-right text-sm font-mono">
                {formatCurrency(totalNet)}
              </TableCell>
              <TableCell colSpan={4} />
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function GoodsReceiptsTab({ po }: { po: POData }) {
  if (po.grns.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center" data-testid="tab-content-goods-receipts-empty">
        <Package className="h-12 w-12 text-muted-foreground mb-4" />
        <p className="text-lg font-medium mb-1">No goods receipts recorded for this PO</p>
        <p className="text-sm text-muted-foreground">
          Goods receipts are posted in your ERP system.
        </p>
      </div>
    );
  }

  const getGrnStatusDisplay = (grn: GRNEntry): { label: string; bg: string; text: string; tooltip?: string } => {
    if (grn.type === "Service Entry") {
      switch (grn.grnStatus) {
        case "Open":
          return { label: "Pending Approval", bg: "#FEF3C7", text: "#D97706", tooltip: "This Service Entry Sheet is awaiting approval from the service requester. Invoices against this line are held until the SES is approved." };
        case "Accepted":
        case "Approved":
          return { label: "Available", bg: "#DCFCE7", text: "#16A34A" };
        case "Rejected":
          return { label: "Rejected", bg: "#FEE2E2", text: "#E53935" };
        default:
          return { label: grn.grnStatus, bg: "#F3F4F6", text: "#6B7280" };
      }
    }
    switch (grn.grnStatus) {
      case "Posted":
        return { label: "Available", bg: "#DCFCE7", text: "#16A34A" };
      case "Reversed":
      case "Cancelled":
        return { label: "Reversed", bg: "#FEE2E2", text: "#E53935" };
      default:
        return { label: grn.grnStatus, bg: "#F3F4F6", text: "#6B7280" };
    }
  };

  return (
    <div data-testid="tab-content-goods-receipts">
      <div className="border rounded-md overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-medium">GRN / SES Number</TableHead>
              <TableHead className="font-medium">Type</TableHead>
              <TableHead className="font-medium">Date</TableHead>
              <TableHead className="font-medium">PO Line Ref</TableHead>
              <TableHead className="font-medium">Material / Service Description</TableHead>
              <TableHead className="font-medium text-right">Qty</TableHead>
              <TableHead className="font-medium text-center">UOM</TableHead>
              <TableHead className="font-medium">Plant</TableHead>
              <TableHead className="font-medium">Delivery Note</TableHead>
              <TableHead className="font-medium">Receipt Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {po.grns.map((grn) => {
              const statusDisplay = getGrnStatusDisplay(grn);
              return (
                <TableRow key={grn.grnNumber} data-testid={`row-grn-${grn.grnNumber}`}>
                  <TableCell className="font-mono text-sm font-medium">{grn.grnNumber}</TableCell>
                  <TableCell>
                    <Badge
                      className="text-xs no-default-hover-elevate no-default-active-elevate"
                      style={{
                        backgroundColor: grn.type === "Goods Receipt" ? "#DBEAFE" : "#EDE9FE",
                        color: grn.type === "Goods Receipt" ? "#2563EB" : "#7C3AED",
                      }}
                    >
                      {grn.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{grn.grnDate}</TableCell>
                  <TableCell className="text-sm">{grn.poLineReference}</TableCell>
                  <TableCell className="text-sm">{grn.materialReceived}</TableCell>
                  <TableCell className="text-right text-sm">{grn.quantityReceived}</TableCell>
                  <TableCell className="text-center text-sm text-muted-foreground">{grn.confirmationUom}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{grn.plant}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {grn.deliveryNote || "\u2014"}
                  </TableCell>
                  <TableCell>
                    {statusDisplay.tooltip ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Badge
                            className="text-xs no-default-hover-elevate no-default-active-elevate cursor-help"
                            style={{
                              backgroundColor: statusDisplay.bg,
                              color: statusDisplay.text,
                            }}
                          >
                            {statusDisplay.label}
                          </Badge>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="max-w-[300px] text-xs">
                          {statusDisplay.tooltip}
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      <Badge
                        className="text-xs no-default-hover-elevate no-default-active-elevate"
                        style={{
                          backgroundColor: statusDisplay.bg,
                          color: statusDisplay.text,
                        }}
                      >
                        {statusDisplay.label}
                      </Badge>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function ActivityTab({
  po,
  dateFilter,
  setDateFilter,
  typeFilter,
  setTypeFilter,
}: {
  po: POData;
  dateFilter: string;
  setDateFilter: (v: string) => void;
  typeFilter: string;
  setTypeFilter: (v: string) => void;
}) {
  const dateFilters = [
    { value: "7d", label: "Last 7d" },
    { value: "30d", label: "Last 30d" },
    { value: "90d", label: "Last 90d" },
    { value: "custom", label: "Custom" },
  ];

  const typeFilters = [
    { value: "all", label: "All Events" },
    { value: "invoice", label: "Invoice" },
    { value: "match", label: "Match" },
    { value: "exception", label: "Exception" },
    { value: "down_payment", label: "Down Payment" },
    { value: "system", label: "System" },
  ];

  const filteredActivity = po.activity.filter((event) => {
    if (typeFilter === "all") return true;
    if (typeFilter === "invoice")
      return event.type === "invoice_matched" || event.type === "invoice_exception" || event.type === "unexpected_invoice_line";
    if (typeFilter === "match") return event.type === "invoice_matched";
    if (typeFilter === "exception")
      return event.type === "invoice_exception" || event.type === "pending_gr" || event.type === "unexpected_invoice_line" || event.type === "uom_mismatch" || event.type === "down_payment_exception" || event.type === "po_expired_invoice";
    if (typeFilter === "down_payment")
      return event.type === "down_payment_processed" || event.type === "down_payment_cleared" || event.type === "down_payment_exception";
    if (typeFilter === "system")
      return event.type === "po_synced" || event.type === "status_changed";
    return true;
  });

  return (
    <div data-testid="tab-content-activity">
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <div className="flex items-center gap-1">
          {dateFilters.map((df) => (
            <button
              key={df.value}
              onClick={() => setDateFilter(df.value)}
              className={`px-3 py-1.5 text-xs rounded-md font-medium transition-colors ${
                dateFilter === df.value
                  ? "text-white"
                  : "text-foreground bg-secondary"
              }`}
              style={
                dateFilter === df.value
                  ? { backgroundColor: "#FA1468" }
                  : undefined
              }
              data-testid={`filter-date-${df.value}`}
            >
              {df.label}
            </button>
          ))}
        </div>
        <div className="h-5 w-px bg-border" />
        <div className="flex items-center gap-1">
          {typeFilters.map((tf) => (
            <button
              key={tf.value}
              onClick={() => setTypeFilter(tf.value)}
              className={`px-3 py-1.5 text-xs rounded-md font-medium transition-colors ${
                typeFilter === tf.value
                  ? "text-white"
                  : "text-foreground bg-secondary"
              }`}
              style={
                typeFilter === tf.value
                  ? { backgroundColor: "#FA1468" }
                  : undefined
              }
              data-testid={`filter-type-${tf.value}`}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-0">
        {filteredActivity.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Clock className="h-10 w-10 text-muted-foreground mb-3" />
            <p className="text-sm text-muted-foreground">No activity events match the current filters</p>
          </div>
        ) : (
          filteredActivity.map((event, idx) => {
            const { icon: EventIcon, color } = getActivityIcon(event.type);
            return (
              <div
                key={idx}
                className="flex items-start gap-3 py-3 border-b last:border-b-0"
                data-testid={`activity-event-${idx}`}
              >
                <div
                  className="mt-0.5 flex items-center justify-center rounded-full shrink-0"
                  style={{
                    width: 32,
                    height: 32,
                    backgroundColor: `${color}15`,
                  }}
                >
                  <EventIcon className="h-4 w-4" style={{ color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{event.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {event.detail}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap shrink-0">
                  {event.timestamp}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
