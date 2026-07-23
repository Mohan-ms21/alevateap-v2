import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import ExceptionsTable, { Exception, InvoiceLine, DuplicateMatch } from "@/components/ExceptionsTable";
import type { ResolutionSubmission } from "@/components/resolution/ExceptionResolutionPanel";
import AgentCockpitView from "@/components/resolution/AgentCockpitView";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import DiscountCallout from "@/components/DiscountCallout";
import { AlertTriangle, UserX, Clock, Timer, CheckCircle, Globe, Building2, Info, Bot, Sparkles, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useSettings } from "@/context/SettingsContext";

// Entity to currency mapping
const entityCurrencies: Record<string, { code: string; symbol: string }> = {
  global: { code: "USD", symbol: "$" },
  "US-100": { code: "USD", symbol: "$" },
  "CA-100": { code: "CAD", symbol: "C$" },
  "DE-100": { code: "EUR", symbol: "€" },
};

// Entity display names
const entityNames: Record<string, string> = {
  global: "Global (All Entities)",
  "US-100": "US-100 - US Operations",
  "CA-100": "CA-100 - Canada Operations",
  "DE-100": "DE-100 - Germany HQ",
};

// Global Settings - Target Resolution Time (would come from settings in real app)
const TARGET_RESOLUTION_TIME_DAYS = 2;

export default function Exceptions() {
  const { toast } = useToast();
  const { aiMode } = useSettings();
  const [, navigate] = useLocation();
  const [selectedScope, setSelectedScope] = useState("global");
  const [agentMode, setAgentMode] = useState(aiMode === "ai-agents");
  const [resolvedToday, setResolvedToday] = useState(8);
  
  // Mock data with receivedDate field
  // Today is Jan 27, 2026 - items with receivedDate 3+ days ago will breach the 2-day SLA
  const [exceptions, setExceptions] = useState<Exception[]>([
    {
      id: "EXC-918-001",
      invoice: "INV-2024-0918",
      vendor: "Meridian Office Systems",
      type: "Missing Required Field",
      supportingConditionText: "Project Code Is Empty",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 9840,
      dueDate: "2024-05-19",
      entityId: "US-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-917-001",
      invoice: "INV-2024-0917",
      vendor: "Apex Industrial Supply",
      type: "Supplier Investigation",
      status: "Exception",
      assignedTo: "Sarah Johnson",
      taskOwner: "Sarah Johnson",
      taskOwnerRole: "AP Manager",
      severity: "high",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 23750,
      dueDate: "2024-05-18",
      entityId: "US-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-789-001",
      invoice: "INV-789",
      vendor: "Acme Supplies",
      type: "Missing Goods Receipt",
      status: "Exception",
      assignedTo: "John Marsh",
      taskOwner: "John Marsh",
      taskOwnerRole: "Buyer",
      severity: "high",
      resolutionStatus: "in_progress",
      blocks: "Quantity Variance",
      daysOpen: 3,
      amount: 28450,
      dueDate: new Date().toISOString().split("T")[0],
      entityId: "US-100",
      receivedDate: "2026-06-14",
    },
    {
      id: "EXC-789-002",
      invoice: "INV-789",
      vendor: "Acme Supplies",
      type: "Quantity Variance",
      status: "Exception",
      assignedTo: "John Marsh",
      taskOwner: "John Marsh",
      taskOwnerRole: "Buyer",
      severity: "medium",
      resolutionStatus: "waiting",
      blockedBy: "Missing GR",
      daysOpen: 3,
      amount: 28450,
      dueDate: "2026-06-24",
      entityId: "US-100",
      receivedDate: "2026-06-14",
    },
    {
      id: "EXC-789-003",
      invoice: "INV-789",
      vendor: "Acme Supplies",
      type: "Missing Cost Center",
      status: "Exception",
      assignedTo: "Robert Kim",
      taskOwner: "Robert Kim",
      taskOwnerRole: "AP Clerk",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 3,
      amount: 28450,
      dueDate: "2026-06-24",
      entityId: "US-100",
      receivedDate: "2026-06-14",
    },
    {
      id: "EXC-789-004",
      invoice: "INV-789",
      vendor: "Acme Supplies",
      type: "Tax Variance",
      status: "Exception",
      assignedTo: "Lisa Park",
      taskOwner: "Lisa Park",
      taskOwnerRole: "Tax Specialist",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 3,
      amount: 28450,
      dueDate: "2026-06-24",
      entityId: "US-100",
      receivedDate: "2026-06-14",
    },
    { 
      id: "EXC-240-001", 
      invoice: "INV-2024-1240", 
      vendor: "Office Supplies Co.", 
      type: "Missing Header PO Reference",
      supportingConditionText: "PO Number Is Empty",
      status: "Exception",
      assignedTo: "Mohan", 
      daysOpen: 2,
      amount: 4850,
      dueDate: "2026-01-29",
      entityId: "US-100",
      receivedDate: "2026-01-25" // 2 days ago - within SLA
    },
    { 
      id: "EXC-240-002", 
      invoice: "INV-2024-1240", 
      vendor: "Office Supplies Co.", 
      type: "Price Variance",
      status: "Exception",
      assignedTo: "Sarah Johnson", 
      daysOpen: 2,
      amount: 4850,
      dueDate: "2026-01-29",
      entityId: "US-100",
      receivedDate: "2026-01-25" // 2 days ago - within SLA
    },
    { 
      id: "EXC-240-003", 
      invoice: "INV-2024-1240", 
      vendor: "Office Supplies Co.", 
      type: "Tax Variance",
      status: "Needs Review",
      assignedTo: null,
      daysOpen: 2,
      amount: 4850,
      dueDate: "2026-01-31",
      entityId: "US-100",
      receivedDate: "2026-01-25" // 2 days ago - within SLA
    },
    { 
      id: "EXC-241-001", 
      invoice: "INV-2024-1241", 
      vendor: "Tech Solutions Inc.", 
      type: "Price Variance",
      status: "Exception",
      assignedTo: "Sarah Johnson", 
      daysOpen: 5,
      amount: 12400,
      dueDate: "2026-01-28",
      returnedToAP: true,
      entityId: "CA-100",
      receivedDate: "2026-01-22" // 5 days ago - BREACH
    },
    { 
      id: "EXC-241-002", 
      invoice: "INV-2024-1241", 
      vendor: "Tech Solutions Inc.", 
      type: "Missing GL Account",
      status: "Exception",
      assignedTo: "Mike Chen", 
      daysOpen: 5,
      amount: 12400,
      dueDate: "2026-01-28",
      returnedToAP: true,
      entityId: "CA-100",
      receivedDate: "2026-01-22" // 5 days ago - BREACH
    },
    { 
      id: "EXC-242-001", 
      invoice: "INV-2024-1242", 
      vendor: "Cloud Services", 
      type: "Duplicate Detected",
      status: "Needs Review",
      assignedTo: null,
      daysOpen: 1,
      amount: 8200,
      dueDate: "2026-02-05",
      entityId: "DE-100",
      receivedDate: "2026-01-26",
      invoiceDate: "2026-01-20",
      duplicateMatch: {
        invoiceNumber: "INV-2024-1199",
        vendor: "Cloud Services",
        amount: 8200,
        invoiceDate: "2026-01-20",
        status: "Paid",
        paidDate: "2026-01-23"
      }
    },
    { 
      id: "EXC-243-001", 
      invoice: "INV-2024-1243", 
      vendor: "Marketing Agency", 
      type: "Missing Cost Center",
      status: "Exception",
      assignedTo: "Mike Chen", 
      daysOpen: 3,
      amount: 5200,
      dueDate: "2026-01-30",
      returnedToAP: true,
      entityId: "DE-100",
      receivedDate: "2026-01-24" // 3 days ago - BREACH
    },
    { 
      id: "EXC-244-001", 
      invoice: "INV-2024-1244", 
      vendor: "Consulting Partners", 
      type: "Quantity Variance",
      supportingConditionText: "Invoice Quantity Does Not Match PO Quantity",
      status: "Exception",
      assignedTo: null,
      daysOpen: 7,
      amount: 15600,
      dueDate: "2026-01-25",
      entityId: "US-100",
      receivedDate: "2026-01-20" // 7 days ago - BREACH
    },
    { 
      id: "EXC-244-002", 
      invoice: "INV-2024-1244", 
      vendor: "Consulting Partners", 
      type: "Price Variance",
      supportingConditionText: "Unit Price Does Not Match PO Unit Price",
      status: "Exception",
      assignedTo: "Lisa Park", 
      daysOpen: 7,
      amount: 15600,
      dueDate: "2026-01-25",
      entityId: "US-100",
      receivedDate: "2026-01-20" // 7 days ago - BREACH
    },
    { 
      id: "EXC-245-001", 
      invoice: "INV-2024-1245", 
      vendor: "Industrial Equipment", 
      type: "Period Closed",
      supportingConditionText: "Posting Period Is Closed",
      status: "Posting Error",
      assignedTo: "Lisa Park", 
      daysOpen: 4,
      amount: 24500,
      dueDate: "2026-01-27",
      postingError: true,
      entityId: "CA-100",
      receivedDate: "2026-01-23" // 4 days ago - BREACH
    },
    { 
      id: "EXC-245-002", 
      invoice: "INV-2024-1245", 
      vendor: "Industrial Equipment", 
      type: "Supplier Blocked",
      supportingConditionText: "Supplier Blocked Is Any Of Payment Block, Posting Block",
      status: "Posting Error",
      assignedTo: "Mohan", 
      daysOpen: 4,
      amount: 24500,
      dueDate: "2026-01-27",
      postingError: true,
      entityId: "CA-100",
      receivedDate: "2026-01-23" // 4 days ago - BREACH
    },
    { 
      id: "EXC-246-001", 
      invoice: "INV-2024-1246", 
      vendor: "Logistics Partners", 
      type: "Missing Header PO Reference",
      supportingConditionText: "PO Number Is Empty",
      status: "Exception",
      assignedTo: null,
      daysOpen: 1,
      amount: 3750,
      dueDate: "2026-02-10",
      entityId: "DE-100",
      receivedDate: "2026-01-26" // 1 day ago - within SLA
    },
    { 
      id: "EXC-247-001", 
      invoice: "INV-2024-1247", 
      vendor: "Software Vendors Inc.", 
      type: "Date Out of Range",
      supportingConditionText: "Document Date Is Older Than 90",
      status: "Needs Review",
      assignedTo: "David Lee", 
      daysOpen: 6,
      amount: 1299,
      dueDate: "2026-01-26",
      postingError: true,
      entityId: "US-100",
      receivedDate: "2026-01-21" // 6 days ago - BREACH
    },
    { 
      id: "EXC-247-002", 
      invoice: "INV-2024-1247", 
      vendor: "Software Vendors Inc.", 
      type: "Duplicate Detected",
      supportingConditionText: "Suspected Duplicate System-detected",
      status: "Needs Review",
      assignedTo: "David Lee", 
      daysOpen: 6,
      amount: 1299,
      dueDate: "2026-01-26",
      postingError: true,
      entityId: "US-100",
      receivedDate: "2026-01-21",
      invoiceDate: "2026-01-18",
      duplicateMatch: {
        invoiceNumber: "INV-2024-1200",
        vendor: "Software Vendors Inc.",
        amount: 1299,
        invoiceDate: "2026-01-18",
        status: "Paid",
        paidDate: "2026-01-20"
      }
    },
    { 
      id: "EXC-248-001", 
      invoice: "INV-2024-1248", 
      vendor: "Global Supplies Ltd.", 
      type: "Quantity Variance",
      supportingConditionText: "Invoice Quantity Does Not Match PO Quantity",
      status: "Exception",
      assignedTo: "Emma Wilson", 
      daysOpen: 3,
      amount: 8750,
      dueDate: "2026-01-30",
      entityId: "DE-100",
      receivedDate: "2026-01-24" // 3 days ago - BREACH
    },
    { 
      id: "EXC-248-002", 
      invoice: "INV-2024-1248", 
      vendor: "Global Supplies Ltd.", 
      type: "Awaiting GR",
      supportingConditionText: "Missing Goods Receipt / Missing Service Entry System-detected",
      status: "Exception",
      assignedTo: null,
      daysOpen: 3,
      amount: 8750,
      dueDate: "2026-01-30",
      entityId: "DE-100",
      receivedDate: "2026-01-24" // 3 days ago - BREACH
    },
    // Multi-line GL Account issue (3 lines missing)
    { 
      id: "EXC-249-001", 
      invoice: "INV-2024-1249", 
      vendor: "Multi-Product Distributors", 
      type: "Missing GL Account",
      supportingConditionText: "GL Account Is Empty",
      status: "Exception",
      assignedTo: "Mike Chen",
      daysOpen: 2,
      amount: 15750,
      dueDate: "2026-02-03",
      entityId: "US-100",
      receivedDate: "2026-01-25",
      affectedLines: [
        { lineNumber: 1, description: "Office Chairs (Qty: 10)", amount: 4500 },
        { lineNumber: 2, description: "Standing Desks (Qty: 5)", amount: 7500 },
        { lineNumber: 3, description: "Monitor Arms (Qty: 15)", amount: 3750 },
      ]
    },
    // Suspected Duplicate with match data
    { 
      id: "EXC-250-001", 
      invoice: "INV-2024-1250", 
      vendor: "Cloud Services", 
      type: "Duplicate Detected",
      supportingConditionText: "Suspected Duplicate System-detected",
      status: "Needs Review",
      assignedTo: "Sarah Johnson",
      daysOpen: 1,
      amount: 8200,
      dueDate: "2026-02-10",
      entityId: "CA-100",
      receivedDate: "2026-01-26",
      invoiceDate: "2026-01-20",
      duplicateMatch: {
        invoiceNumber: "INV-2024-1198",
        vendor: "Cloud Services",
        amount: 8200,
        invoiceDate: "2026-01-20",
        status: "Paid",
        paidDate: "2026-01-22"
      }
    },
    // Date Out of Range (future date)
    { 
      id: "EXC-251-001", 
      invoice: "INV-2024-1251", 
      vendor: "Future Tech Corp.", 
      type: "Date Out of Range",
      supportingConditionText: "Document Date Is In The Future",
      status: "Needs Review",
      assignedTo: null,
      daysOpen: 1,
      amount: 5400,
      dueDate: "2026-03-15",
      entityId: "DE-100",
      receivedDate: "2026-01-26",
      invoiceDate: "2026-02-15",
      problematicValue: "2026-02-15"
    },
    // --- Blocking / hold exception samples (one per catalogue entry) ---
    {
      id: "EXC-1300-001",
      invoice: "INV-2024-1300",
      vendor: "Global Pharma Ltd.",
      type: "Compliance Hold",
      supportingConditionText: "Supplier Country Is One Of IR, KP",
      status: "On Hold",
      assignedTo: "Compliance Team",
      taskOwner: "Compliance Team",
      taskOwnerRole: "User Group",
      severity: "critical",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 45200,
      dueDate: "2026-02-05",
      entityId: "US-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-1301-001",
      invoice: "INV-2024-1301",
      vendor: "Meridian Legal Services",
      type: "Legal Hold",
      supportingConditionText: "Document Type Is One Of Credit Note",
      status: "On Hold",
      assignedTo: "Legal Team",
      taskOwner: "Legal Team",
      taskOwnerRole: "User Group",
      severity: "critical",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 12800,
      dueDate: "2026-02-06",
      entityId: "US-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-1302-001",
      invoice: "INV-2024-1302",
      vendor: "Apex Industrial Supply",
      type: "AP Processing Hold",
      supportingConditionText: "Source Is Empty",
      status: "On Hold",
      assignedTo: "AP Manager",
      taskOwner: "AP Manager",
      taskOwnerRole: "User Group",
      severity: "high",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 18650,
      dueDate: "2026-02-07",
      entityId: "US-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-1303-001",
      invoice: "INV-2024-1303",
      vendor: "Prime Components GmbH",
      type: "Supplier Investigation",
      supportingConditionText: "Supplier Bank Details Changed Within configured days 30",
      status: "On Hold",
      assignedTo: "MDM Specialist",
      taskOwner: "MDM Specialist",
      taskOwnerRole: "User Group",
      severity: "high",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 32400,
      dueDate: "2026-02-08",
      entityId: "DE-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-1304-001",
      invoice: "INV-2024-1304",
      vendor: "Northwind Traders",
      type: "Disputed",
      supportingConditionText: "Total Amount Exceeds % of Net Amount 15",
      status: "On Hold",
      assignedTo: "Buyer",
      taskOwner: "Buyer",
      taskOwnerRole: "User Group",
      severity: "high",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 21900,
      dueDate: "2026-02-09",
      entityId: "US-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-1305-001",
      invoice: "INV-2024-1305",
      vendor: "Office Supplies Co.",
      type: "Variance Hold",
      supportingConditionText: "Total Amount Does Not Equal Sum of Lines",
      status: "On Hold",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 7420,
      dueDate: "2026-02-10",
      entityId: "US-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-1306-001",
      invoice: "INV-2024-1306",
      vendor: "Global Supplies Ltd.",
      type: "Quality Hold",
      supportingConditionText: "UOM Mismatch System-detected",
      status: "On Hold",
      assignedTo: "Buyer",
      taskOwner: "Buyer",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 15300,
      dueDate: "2026-02-11",
      entityId: "CA-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-1307-001",
      invoice: "INV-2024-1307",
      vendor: "Delta Services",
      type: "Internal Inquiry",
      supportingConditionText: "Document Context Mismatch System-detected",
      status: "On Hold",
      assignedTo: "AP Manager",
      taskOwner: "AP Manager",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 9650,
      dueDate: "2026-02-12",
      entityId: "US-100",
      receivedDate: "2026-01-26",
    },
    // --- Flag for Review exception samples (one per catalogue entry) ---
    {
      id: "EXC-1400-001",
      invoice: "INV-2024-1400",
      vendor: "Blocked Supplier Inc.",
      type: "Supplier Blocked",
      supportingConditionText: "Supplier Blocked Is Any Of Payment Block, Posting Block",
      status: "Needs Review",
      assignedTo: "MDM Specialist",
      taskOwner: "MDM Specialist",
      taskOwnerRole: "User Group",
      severity: "high",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 11250,
      dueDate: "2026-02-05",
      entityId: "US-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-1401-001",
      invoice: "INV-2024-1401",
      vendor: "Unknown Supplier",
      type: "Supplier Not Found",
      supportingConditionText: "Supplier Not Found System-detected",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "high",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 6780,
      dueDate: "2026-02-05",
      entityId: "US-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-1402-001",
      invoice: "INV-2024-1402",
      vendor: "Secure Parts Ltd.",
      type: "Supplier Bank Details Changed",
      supportingConditionText: "Bank Details Changed Within configured days 30",
      status: "Needs Review",
      assignedTo: "MDM Specialist",
      taskOwner: "MDM Specialist",
      taskOwnerRole: "User Group",
      severity: "high",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 27600,
      dueDate: "2026-02-06",
      entityId: "DE-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-1403-001",
      invoice: "INV-2024-1403",
      vendor: "Cloud Services",
      type: "Suspected Duplicate",
      supportingConditionText: "Suspected Duplicate System-detected",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 8200,
      dueDate: "2026-02-06",
      entityId: "CA-100",
      receivedDate: "2026-01-26",
      invoiceDate: "2026-01-20",
      duplicateMatch: {
        invoiceNumber: "INV-2024-1198",
        vendor: "Cloud Services",
        amount: 8200,
        invoiceDate: "2026-01-20",
        status: "Paid",
        paidDate: "2026-01-22",
      },
    },
    {
      id: "EXC-1404-001",
      invoice: "INV-2024-1404",
      vendor: "Closed PO Vendor",
      type: "Closed / Invalid PO",
      supportingConditionText: "PO Invalid / Closed System-detected",
      status: "Needs Review",
      assignedTo: "Buyer",
      taskOwner: "Buyer",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 13480,
      dueDate: "2026-02-07",
      entityId: "US-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-1405-001",
      invoice: "INV-2024-1405",
      vendor: "Missing PO Supplies",
      type: "Missing Header PO Reference",
      supportingConditionText: "PO Number Is Empty",
      status: "Needs Review",
      assignedTo: "Buyer",
      taskOwner: "Buyer",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 4310,
      dueDate: "2026-02-07",
      entityId: "US-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-1406-001",
      invoice: "INV-2024-1406",
      vendor: "Global Supplies Ltd.",
      type: "Missing Goods Receipt",
      supportingConditionText: "Missing Goods Receipt / Missing Service Entry System-detected",
      status: "Needs Review",
      assignedTo: "Buyer",
      taskOwner: "Buyer",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 19870,
      dueDate: "2026-02-08",
      entityId: "CA-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-1407-001",
      invoice: "INV-2024-1407",
      vendor: "Tech Solutions Inc.",
      type: "Inactive GL Account",
      supportingConditionText: "GL Account Inactive / Invalid",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 5940,
      dueDate: "2026-02-08",
      entityId: "US-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-1408-001",
      invoice: "INV-2024-1408",
      vendor: "Euro Components",
      type: "Currency Mismatch",
      supportingConditionText: "Currency Mismatch System-detected",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 16200,
      dueDate: "2026-02-09",
      entityId: "DE-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-1409-001",
      invoice: "INV-2024-1409",
      vendor: "Office Supplies Co.",
      type: "Calculation / Amount Error",
      supportingConditionText: "Total Amount Does Not Equal Sum of Lines",
      status: "Needs Review",
      assignedTo: "Tax Specialist",
      taskOwner: "Tax Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 3870,
      dueDate: "2026-02-09",
      entityId: "US-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-1410-001",
      invoice: "INV-2024-1410",
      vendor: "Meridian Office Systems",
      type: "Missing Required Field",
      supportingConditionText: "Project Code Is Empty",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "low",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 7250,
      dueDate: "2026-02-10",
      entityId: "US-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-1411-001",
      invoice: "INV-2024-1411",
      vendor: "Alpha Manufacturing",
      type: "Invalid Field Format",
      supportingConditionText: "Supplier Tax ID Does Not Match Regex Pattern ^[A-Z0-9]{10}$",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "low",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 12600,
      dueDate: "2026-02-10",
      entityId: "DE-100",
      receivedDate: "2026-01-26",
      problematicValue: "de-8129405",
    },
    {
      id: "EXC-1412-001",
      invoice: "INV-2024-1412",
      vendor: "Beta Components",
      type: "Field Value Mismatch",
      supportingConditionText: "Project Code Does Not Contain CAPEX",
      problematicValue: "OPEX-4471",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "low",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 8940,
      dueDate: "2026-02-11",
      entityId: "US-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-1413-001",
      invoice: "INV-2024-1413",
      vendor: "Similar Supplier Ltd.",
      type: "Supplier Identification Issue",
      supportingConditionText: "Supplier Name Does Not Equal Similar Supplier Limited",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 22150,
      dueDate: "2026-02-11",
      entityId: "US-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-1414-001",
      invoice: "INV-2024-1414",
      vendor: "Cross Entity Vendor",
      type: "Document Context Mismatch",
      supportingConditionText: "Supplier Country Is None Of DE, FR, ES",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 14780,
      dueDate: "2026-02-12",
      entityId: "DE-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-1415-001",
      invoice: "INV-2024-1415",
      vendor: "Late Billing Co.",
      type: "Date Out of Range",
      supportingConditionText: "Document Date Is Older Than 90",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "low",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 6420,
      dueDate: "2026-02-12",
      entityId: "US-100",
      receivedDate: "2026-01-26",
      invoiceDate: "2026-03-28",
    },
    {
      id: "EXC-1416-001",
      invoice: "INV-2024-1416",
      vendor: "Multi Line Vendor",
      type: "Line Item Structure Issue",
      supportingConditionText: "Line Item Count Does Not Match PO Line Items",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 31900,
      dueDate: "2026-02-13",
      entityId: "US-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-1417-001",
      invoice: "INV-2024-1417",
      vendor: "Unit Mismatch Vendor",
      type: "UOM Mismatch",
      supportingConditionText: "UOM Mismatch System-detected",
      status: "Needs Review",
      assignedTo: "Buyer",
      taskOwner: "Buyer",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 10340,
      dueDate: "2026-02-13",
      entityId: "CA-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-1418-001",
      invoice: "INV-2024-1418",
      vendor: "Terms Vendor",
      type: "Payment Terms Issue",
      supportingConditionText: "Payment Terms Invalid / Mismatch",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "low",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 9120,
      dueDate: "2026-02-14",
      entityId: "US-100",
      receivedDate: "2026-01-26",
    },
    // Date comparator demo exceptions — one per comparator type (12 total)
    // 1. Document Date — Is Older Than (Days)
    {
      id: "EXC-8001-001",
      invoice: "INV-2024-8001",
      vendor: "Apex Manufacturing Ltd.",
      type: "Date Out of Range",
      supportingConditionText: "Document Date Is Older Than 90",
      status: "Exception",
      assignedTo: "Mohan",
      daysOpen: 3,
      amount: 12450,
      dueDate: "2026-07-30",
      entityId: "US-100",
      receivedDate: "2026-07-16",
      invoiceDate: "2026-03-28",
      dateMatchingRows: [["Document date", "2026-03-28"], ["Allowed range", "Within last 90 days"]],
    },
    // 2. Document Date — Is in Future
    {
      id: "EXC-8002-001",
      invoice: "INV-2024-8002",
      vendor: "Brightline Solutions",
      type: "Date Out of Range",
      supportingConditionText: "Document Date Is In The Future",
      status: "Exception",
      assignedTo: "Sarah Johnson",
      daysOpen: 1,
      amount: 5800,
      dueDate: "2026-08-20",
      entityId: "US-100",
      receivedDate: "2026-07-18",
      invoiceDate: "2026-08-15",
      dateMatchingRows: [["Document date", "2026-08-15"], ["Allowed range", "Before 2026-07-19"]],
    },
    // 3. Document Date — Is Before (Field): doc date before received date
    {
      id: "EXC-8003-001",
      invoice: "INV-2024-8003",
      vendor: "Nordic Freight AS",
      type: "Date Out of Range",
      supportingConditionText: "Document Date Is Before Received Date",
      status: "Exception",
      assignedTo: "Mike Chen",
      daysOpen: 9,
      amount: 3320,
      dueDate: "2026-07-25",
      entityId: "DE-100",
      receivedDate: "2026-07-10",
      invoiceDate: "2026-06-01",
      dateMatchingRows: [["Document date", "2026-06-01"], ["Allowed range", "After Received Date"], ["Received date", "2026-07-10"]],
    },
    // 4. Document Date — Is After (Field): doc date after due date
    {
      id: "EXC-8004-001",
      invoice: "INV-2024-8004",
      vendor: "Pacific Rim Exports",
      type: "Date Out of Range",
      supportingConditionText: "Document Date Is After Due Date",
      status: "Exception",
      assignedTo: null,
      daysOpen: 4,
      amount: 9100,
      dueDate: "2026-07-01",
      entityId: "US-100",
      receivedDate: "2026-07-16",
      invoiceDate: "2026-07-15",
      dateMatchingRows: [["Document date", "2026-07-15"], ["Allowed range", "Before Due Date"], ["Due date", "2026-07-01"]],
    },
    // 5. Due Date — Is Older Than (Days)
    {
      id: "EXC-8005-001",
      invoice: "INV-2024-8005",
      vendor: "Eurotech Supplies GmbH",
      type: "Date Out of Range",
      supportingConditionText: "Due Date Is Older Than 60",
      status: "Exception",
      assignedTo: "Emma Wilson",
      daysOpen: 2,
      amount: 7650,
      dueDate: "2026-04-20",
      entityId: "DE-100",
      receivedDate: "2026-07-17",
      invoiceDate: "2026-04-10",
      dateMatchingRows: [["Due date", "2026-04-20"], ["Allowed range", "Within last 60 days"]],
    },
    // 6. Due Date — Is in Future
    {
      id: "EXC-8006-001",
      invoice: "INV-2024-8006",
      vendor: "Summit Global Trading",
      type: "Date Out of Range",
      supportingConditionText: "Due Date Is In The Future",
      status: "Needs Review",
      assignedTo: "Lisa Park",
      daysOpen: 1,
      amount: 2200,
      dueDate: "2026-09-30",
      entityId: "US-100",
      receivedDate: "2026-07-18",
      invoiceDate: "2026-07-15",
      dateMatchingRows: [["Due date", "2026-09-30"], ["Allowed range", "Before 2026-07-19"]],
    },
    // 7. Due Date — Is Before (Field): due date before document date
    {
      id: "EXC-8007-001",
      invoice: "INV-2024-8007",
      vendor: "Atlas Procurement Co.",
      type: "Date Out of Range",
      supportingConditionText: "Due Date Is Before Document Date",
      status: "Exception",
      assignedTo: "Robert Kim",
      daysOpen: 5,
      amount: 15900,
      dueDate: "2026-06-15",
      entityId: "CA-100",
      receivedDate: "2026-07-14",
      invoiceDate: "2026-07-01",
      dateMatchingRows: [["Due date", "2026-06-15"], ["Allowed range", "After Document Date"], ["Document date", "2026-07-01"]],
    },
    // 8. Due Date — Is After (Field): due date after received date
    {
      id: "EXC-8008-001",
      invoice: "INV-2024-8008",
      vendor: "Meridian Logistics",
      type: "Date Out of Range",
      supportingConditionText: "Due Date Is After Received Date",
      status: "Needs Review",
      assignedTo: "David Lee",
      daysOpen: 2,
      amount: 4475,
      dueDate: "2026-07-25",
      entityId: "US-100",
      receivedDate: "2026-07-10",
      invoiceDate: "2026-07-08",
      dateMatchingRows: [["Due date", "2026-07-25"], ["Allowed range", "Before Received Date"], ["Received date", "2026-07-10"]],
    },
    // 9. Received Date — Is Older Than (Days)
    {
      id: "EXC-8009-001",
      invoice: "INV-2024-8009",
      vendor: "Vanguard Parts Inc.",
      type: "Date Out of Range",
      supportingConditionText: "Received Date Is Older Than 30",
      status: "Exception",
      assignedTo: "Mohan",
      daysOpen: 79,
      amount: 8320,
      dueDate: "2026-08-01",
      entityId: "US-100",
      receivedDate: "2026-05-01",
      invoiceDate: "2026-04-28",
      dateMatchingRows: [["Received date", "2026-05-01"], ["Allowed range", "Within last 30 days"]],
    },
    // 10. Received Date — Is in Future
    {
      id: "EXC-8010-001",
      invoice: "INV-2024-8010",
      vendor: "Crestwood Consulting",
      type: "Date Out of Range",
      supportingConditionText: "Received Date Is In The Future",
      status: "Exception",
      assignedTo: null,
      daysOpen: 1,
      amount: 6600,
      dueDate: "2026-08-05",
      entityId: "CA-100",
      receivedDate: "2026-08-01",
      invoiceDate: "2026-07-17",
      dateMatchingRows: [["Received date", "2026-08-01"], ["Allowed range", "Before 2026-07-19"]],
    },
    // 11. Received Date — Is Before (Field): received date before document date
    {
      id: "EXC-8011-001",
      invoice: "INV-2024-8011",
      vendor: "Harborview Services",
      type: "Date Out of Range",
      supportingConditionText: "Received Date Is Before Document Date",
      status: "Exception",
      assignedTo: "Sarah Johnson",
      daysOpen: 34,
      amount: 11800,
      dueDate: "2026-07-20",
      entityId: "US-100",
      receivedDate: "2026-06-10",
      invoiceDate: "2026-06-15",
      dateMatchingRows: [["Received date", "2026-06-10"], ["Allowed range", "After Document Date"], ["Document date", "2026-06-15"]],
    },
    // 12. Received Date — Is After (Field): received date after due date
    {
      id: "EXC-8012-001",
      invoice: "INV-2024-8012",
      vendor: "Redwood Timber Corp.",
      type: "Date Out of Range",
      supportingConditionText: "Received Date Is After Due Date",
      status: "Needs Review",
      assignedTo: "Mike Chen",
      daysOpen: 19,
      amount: 3950,
      dueDate: "2026-06-30",
      entityId: "US-100",
      receivedDate: "2026-07-10",
      invoiceDate: "2026-06-25",
      dateMatchingRows: [["Received date", "2026-07-10"], ["Allowed range", "Before Due Date"], ["Due date", "2026-06-30"]],
    },
    {
      id: "EXC-1419-001",
      invoice: "INV-2024-1419",
      vendor: "General Review Vendor",
      type: "Data Quality Review",
      supportingConditionText: "Source Is Not Empty",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "low",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 5210,
      dueDate: "2026-02-14",
      entityId: "US-100",
      receivedDate: "2026-01-26",
    },
    {
      id: "EXC-1420-001",
      invoice: "INV-2024-1420",
      vendor: "Horizon Facility Services",
      type: "Field Value Mismatch",
      supportingConditionText: "PO Number Is Not Empty",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 2,
      amount: 14380,
      dueDate: "2026-02-15",
      entityId: "US-100",
      receivedDate: "2026-07-17",
      problematicValue: "PO-2024-5821",
    },
    // ── PO Number / Matches Regex Pattern ────────────────────────────────────
    {
      id: "EXC-1421-001",
      invoice: "INV-2024-1421",
      vendor: "Fastline Logistics GmbH",
      type: "Invalid Field Format",
      supportingConditionText: "PO Number Matches Regex Pattern ^DRAFT-",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 18200,
      dueDate: "2026-08-05",
      entityId: "DE-100",
      receivedDate: "2026-07-17",
      problematicValue: "DRAFT-2024-0099",
    },
    // ── PO Number / Does Not Match Regex Pattern ──────────────────────────────
    {
      id: "EXC-1422-001",
      invoice: "INV-2024-1422",
      vendor: "Northern Supplies Ltd",
      type: "Invalid Field Format",
      supportingConditionText: "PO Number Does Not Match Regex Pattern ^PO-\\d{4}-\\d{4}$",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 9350,
      dueDate: "2026-08-05",
      entityId: "US-100",
      receivedDate: "2026-07-17",
      problematicValue: "P0-24-821",
    },
    // ── PO Number / Contains ─────────────────────────────────────────────────
    {
      id: "EXC-1423-001",
      invoice: "INV-2024-1423",
      vendor: "Clearwater Consulting",
      type: "Field Value Mismatch",
      supportingConditionText: "PO Number Contains DRAFT-2024-005, PO-TEMP-4411",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "low",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 6700,
      dueDate: "2026-08-05",
      entityId: "US-100",
      receivedDate: "2026-07-17",
      problematicValue: "DRAFT-2024-005",
    },
    // ── PO Number / Does Not Contain ─────────────────────────────────────────
    {
      id: "EXC-1424-001",
      invoice: "INV-2024-1424",
      vendor: "Euromet Trading BV",
      type: "Field Value Mismatch",
      supportingConditionText: "PO Number Does Not Contain EU-PO-4421, EU-PO-3391",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "low",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 24500,
      dueDate: "2026-08-05",
      entityId: "NL-100",
      receivedDate: "2026-07-17",
      problematicValue: "PO-2024-9910",
    },
    // ── Supplier Tax ID / Is Empty ────────────────────────────────────────────
    {
      id: "EXC-1425-001",
      invoice: "INV-2024-1425",
      vendor: "Pacific Rim Exports",
      type: "Missing Required Field",
      supportingConditionText: "Supplier Tax ID Is Empty",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 11800,
      dueDate: "2026-08-05",
      entityId: "US-100",
      receivedDate: "2026-07-17",
    },
    // ── Supplier Tax ID / Is Not Empty ────────────────────────────────────────
    {
      id: "EXC-1426-001",
      invoice: "INV-2024-1426",
      vendor: "Redwood Analytics Inc",
      type: "Field Value Mismatch",
      supportingConditionText: "Supplier Tax ID Is Not Empty",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "low",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 7400,
      dueDate: "2026-08-05",
      entityId: "US-100",
      receivedDate: "2026-07-17",
      problematicValue: "DE81294057",
    },
    // ── Supplier Tax ID / Matches Regex Pattern ───────────────────────────────
    {
      id: "EXC-1427-001",
      invoice: "INV-2024-1427",
      vendor: "TempWork Solutions",
      type: "Invalid Field Format",
      supportingConditionText: "Supplier Tax ID Matches Regex Pattern ^TEMP-",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 3150,
      dueDate: "2026-08-05",
      entityId: "US-100",
      receivedDate: "2026-07-17",
      problematicValue: "TEMP-12345",
    },
    // ── Supplier Tax ID / Does Not Match Regex Pattern → reuses INV-2024-1411
    // ── Supplier Tax ID / Contains ────────────────────────────────────────────
    {
      id: "EXC-1429-001",
      invoice: "INV-2024-1429",
      vendor: "Greenfield Industrial",
      type: "Field Value Mismatch",
      supportingConditionText: "Supplier Tax ID Contains DE-TEST-001, GB-TEMP-002",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "low",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 5220,
      dueDate: "2026-08-05",
      entityId: "DE-100",
      receivedDate: "2026-07-17",
      problematicValue: "DE-TEST-001",
    },
    // ── Supplier Tax ID / Does Not Contain ───────────────────────────────────
    {
      id: "EXC-1430-001",
      invoice: "INV-2024-1430",
      vendor: "Global Print Services",
      type: "Field Value Mismatch",
      supportingConditionText: "Supplier Tax ID Does Not Contain DE123456789, DE987654321",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "low",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 8900,
      dueDate: "2026-08-05",
      entityId: "GB-100",
      receivedDate: "2026-07-17",
      problematicValue: "GB12345678",
    },
    // ── Document Number / Is Empty ────────────────────────────────────────────
    {
      id: "EXC-1431-001",
      invoice: "INV-2024-1431",
      vendor: "Summit Facilities Group",
      type: "Missing Required Field",
      supportingConditionText: "Document Number Is Empty",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 4680,
      dueDate: "2026-08-05",
      entityId: "US-100",
      receivedDate: "2026-07-17",
    },
    // ── Document Number / Is Not Empty ────────────────────────────────────────
    {
      id: "EXC-1432-001",
      invoice: "INV-2024-1432",
      vendor: "Coastal Media Ltd",
      type: "Field Value Mismatch",
      supportingConditionText: "Document Number Is Not Empty",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "low",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 2950,
      dueDate: "2026-08-05",
      entityId: "US-100",
      receivedDate: "2026-07-17",
      problematicValue: "DOC-2024-0099",
    },
    // ── Document Number / Matches Regex Pattern ───────────────────────────────
    {
      id: "EXC-1433-001",
      invoice: "INV-2024-1433",
      vendor: "Alpha Data Systems",
      type: "Invalid Field Format",
      supportingConditionText: "Document Number Matches Regex Pattern ^TEST-",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 13400,
      dueDate: "2026-08-05",
      entityId: "US-100",
      receivedDate: "2026-07-17",
      problematicValue: "TEST-2024-001",
    },
    // ── Document Number / Does Not Match Regex Pattern ────────────────────────
    {
      id: "EXC-1434-001",
      invoice: "INV-2024-1434",
      vendor: "Bravo Tech Solutions",
      type: "Invalid Field Format",
      supportingConditionText: "Document Number Does Not Match Regex Pattern ^INV-\\d{4}-\\d{4}$",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 6100,
      dueDate: "2026-08-05",
      entityId: "US-100",
      receivedDate: "2026-07-17",
      problematicValue: "INV-24-99",
    },
    // ── Document Number / Contains ────────────────────────────────────────────
    {
      id: "EXC-1435-001",
      invoice: "INV-2024-1435",
      vendor: "Delta Processing Corp",
      type: "Field Value Mismatch",
      supportingConditionText: "Document Number Contains INV-VOID-2024-001, INV-CANC-2024-005",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "low",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 9870,
      dueDate: "2026-08-05",
      entityId: "US-100",
      receivedDate: "2026-07-17",
      problematicValue: "INV-VOID-2024-001",
    },
    // ── Document Number / Does Not Contain ────────────────────────────────────
    {
      id: "EXC-1436-001",
      invoice: "INV-2024-1436",
      vendor: "Echo Freight Services",
      type: "Field Value Mismatch",
      supportingConditionText: "Document Number Does Not Contain INV-2024-0001, INV-2024-0002",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "low",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 4310,
      dueDate: "2026-08-05",
      entityId: "US-100",
      receivedDate: "2026-07-17",
      problematicValue: "DOC-2024-0099",
    },
    // ── Project Code (WBS) / Is Empty → reuses INV-2024-0918
    // ── Project Code (WBS) / Is Not Empty ────────────────────────────────────
    {
      id: "EXC-1437-001",
      invoice: "INV-2024-1437",
      vendor: "BuildCo Contractors",
      type: "Field Value Mismatch",
      supportingConditionText: "Project Code Is Not Empty",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 15800,
      dueDate: "2026-08-12",
      entityId: "DE-100",
      receivedDate: "2026-07-17",
      problematicValue: "WBS-INTL-2024-0091",
    },
    // ── Project Code (WBS) / Matches Regex Pattern ────────────────────────────
    {
      id: "EXC-1438-001",
      invoice: "INV-2024-1438",
      vendor: "Horizon Infrastructure GmbH",
      type: "Invalid Field Format",
      supportingConditionText: "Project Code Matches Regex Pattern ^TEMP-",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 9200,
      dueDate: "2026-08-12",
      entityId: "DE-100",
      receivedDate: "2026-07-17",
      problematicValue: "TEMP-WBS-2024-009",
    },
    // ── Project Code (WBS) / Does Not Match Regex Pattern ────────────────────
    {
      id: "EXC-1439-001",
      invoice: "INV-2024-1439",
      vendor: "Apex Civil Works",
      type: "Invalid Field Format",
      supportingConditionText: "Project Code Does Not Match Regex Pattern ^[A-Z]{3}-\\d{6}$",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 7400,
      dueDate: "2026-08-12",
      entityId: "US-100",
      receivedDate: "2026-07-17",
      problematicValue: "WB-24-91",
    },
    // ── Project Code (WBS) / Contains ────────────────────────────────────────
    {
      id: "EXC-1440-001",
      invoice: "INV-2024-1440",
      vendor: "Meridian Facilities Corp",
      type: "Field Value Mismatch",
      supportingConditionText: "Project Code Contains TEMP",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "low",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 5600,
      dueDate: "2026-08-12",
      entityId: "US-100",
      receivedDate: "2026-07-17",
      problematicValue: "WBS-TEMP-2024-0091",
    },
    // ── Delivery Note / Is Empty ──────────────────────────────────────────────
    {
      id: "EXC-1441-001",
      invoice: "INV-2024-1441",
      vendor: "Fastline Freight Solutions",
      type: "Missing Required Field",
      supportingConditionText: "Delivery Note Is Empty",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 8225,
      dueDate: "2026-08-12",
      entityId: "US-100",
      receivedDate: "2026-07-17",
    },
    // ── Delivery Note / Is Not Empty ──────────────────────────────────────────
    {
      id: "EXC-1442-001",
      invoice: "INV-2024-1442",
      vendor: "Prime Cargo Logistics",
      type: "Field Value Mismatch",
      supportingConditionText: "Delivery Note Is Not Empty",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "low",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 6100,
      dueDate: "2026-08-12",
      entityId: "US-100",
      receivedDate: "2026-07-17",
    },
    // ── Delivery Note / Matches Regex Pattern ─────────────────────────────────
    {
      id: "EXC-1443-001",
      invoice: "INV-2024-1443",
      vendor: "Nordex Shipping Co",
      type: "Invalid Field Format",
      supportingConditionText: "Delivery Note Matches Regex Pattern ^DN-TEMP-",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 4850,
      dueDate: "2026-08-12",
      entityId: "DE-100",
      receivedDate: "2026-07-17",
    },
    // ── Delivery Note / Does Not Match Regex Pattern ──────────────────────────
    {
      id: "EXC-1444-001",
      invoice: "INV-2024-1444",
      vendor: "TransEurope Carriers GmbH",
      type: "Invalid Field Format",
      supportingConditionText: "Delivery Note Does Not Match Regex Pattern ^DN-\\d{6}$",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 7300,
      dueDate: "2026-08-12",
      entityId: "DE-100",
      receivedDate: "2026-07-17",
    },
    // ── Delivery Note / Contains ──────────────────────────────────────────────
    {
      id: "EXC-1445-001",
      invoice: "INV-2024-1445",
      vendor: "Clearpath Delivery Services",
      type: "Field Value Mismatch",
      supportingConditionText: "Delivery Note Contains TEMP",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "low",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 3750,
      dueDate: "2026-08-12",
      entityId: "US-100",
      receivedDate: "2026-07-17",
    },
    // ── Delivery Note / Does Not Contain ─────────────────────────────────────
    {
      id: "EXC-1446-001",
      invoice: "INV-2024-1446",
      vendor: "Linkbridge Transport Ltd",
      type: "Field Value Mismatch",
      supportingConditionText: "Delivery Note Does Not Contain DN-",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "low",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 5120,
      dueDate: "2026-08-12",
      entityId: "US-100",
      receivedDate: "2026-07-17",
    },
    // ── IBAN / Is Empty ───────────────────────────────────────────────────────
    {
      id: "EXC-1447-001",
      invoice: "INV-2024-1447",
      vendor: "Eurotech Manufacturing BV",
      type: "Missing Required Field",
      supportingConditionText: "IBAN Is Empty",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "high",
      resolutionStatus: "open",
      daysOpen: 2,
      amount: 18400,
      dueDate: "2026-08-12",
      entityId: "DE-100",
      receivedDate: "2026-07-17",
    },
    // ── IBAN / Is Not Empty ───────────────────────────────────────────────────
    {
      id: "EXC-1448-001",
      invoice: "INV-2024-1448",
      vendor: "Solaris Energy AG",
      type: "Field Value Mismatch",
      supportingConditionText: "IBAN Is Not Empty",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 12600,
      dueDate: "2026-08-12",
      entityId: "DE-100",
      receivedDate: "2026-07-17",
      problematicValue: "DE89 3704 0044 0532 0130 00",
    },
    // ── IBAN / Matches Regex Pattern ──────────────────────────────────────────
    {
      id: "EXC-1449-001",
      invoice: "INV-2024-1449",
      vendor: "Proxima Systems GmbH",
      type: "Invalid Field Format",
      supportingConditionText: "IBAN Matches Regex Pattern ^TEST",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "high",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 9900,
      dueDate: "2026-08-12",
      entityId: "DE-100",
      receivedDate: "2026-07-17",
      problematicValue: "TEST3704004405320130",
    },
    // ── IBAN / Does Not Match Regex Pattern ───────────────────────────────────
    {
      id: "EXC-1450-001",
      invoice: "INV-2024-1450",
      vendor: "Vantage Capital Partners",
      type: "Invalid Field Format",
      supportingConditionText: "IBAN Does Not Match Regex Pattern ^DE\\d{20}$",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "high",
      resolutionStatus: "open",
      daysOpen: 2,
      amount: 22100,
      dueDate: "2026-08-12",
      entityId: "DE-100",
      receivedDate: "2026-07-17",
      problematicValue: "GB29 NWBK 6016 1331 9268 19",
    },
    // ── IBAN / Contains ───────────────────────────────────────────────────────
    {
      id: "EXC-1451-001",
      invoice: "INV-2024-1451",
      vendor: "Cerium Global Trade Inc",
      type: "Field Value Mismatch",
      supportingConditionText: "IBAN Contains TEST",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "high",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 14700,
      dueDate: "2026-08-12",
      entityId: "US-100",
      receivedDate: "2026-07-17",
      problematicValue: "GB29TESTBK60163319268",
    },
    // ── IBAN / Does Not Contain ───────────────────────────────────────────────
    {
      id: "EXC-1452-001",
      invoice: "INV-2024-1452",
      vendor: "Altius Financial Services",
      type: "Field Value Mismatch",
      supportingConditionText: "IBAN Does Not Contain DE89",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 8350,
      dueDate: "2026-08-12",
      entityId: "DE-100",
      receivedDate: "2026-07-17",
      problematicValue: "FR76 3000 6000 0112 3456 7890 189",
    },
    // ── Calculation / Amount Error ────────────────────────────────────────────
    {
      id: "EXC-1465-001",
      invoice: "INV-2024-1465",
      vendor: "Bergmann Industrial GmbH",
      type: "Calculation / Amount Error",
      supportingConditionText: "Total Amount Does Not Equal Sum of Lines",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "high",
      resolutionStatus: "open",
      daysOpen: 2,
      amount: 41200,
      dueDate: "2026-08-26",
      entityId: "DE-100",
      receivedDate: "2026-07-17",
      problematicValue: "41,200.00 EUR",
    },
    {
      id: "EXC-1453-001",
      invoice: "INV-2024-1453",
      vendor: "Horizon Logistics GmbH",
      type: "Calculation / Amount Error",
      supportingConditionText: "Total Amount Exceeds % of Net Amount",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "high",
      resolutionStatus: "open",
      daysOpen: 2,
      amount: 18500,
      dueDate: "2026-08-14",
      entityId: "DE-100",
      receivedDate: "2026-07-17",
      problematicValue: "18,500.00 EUR",
    },
    {
      id: "EXC-1454-001",
      invoice: "INV-2024-1454",
      vendor: "Crestview Capital Partners",
      type: "Calculation / Amount Error",
      supportingConditionText: "Total Amount Is Negative",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "high",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 3200,
      dueDate: "2026-08-15",
      entityId: "US-100",
      receivedDate: "2026-07-17",
      problematicValue: "-3,200.00 USD",
    },
    {
      id: "EXC-1455-001",
      invoice: "INV-2024-1455",
      vendor: "Eastbridge Manufacturing",
      type: "Calculation / Amount Error",
      supportingConditionText: "Tax Amount Does Not Equal Sum of Lines",
      status: "Needs Review",
      assignedTo: "Tax Specialist",
      taskOwner: "Tax Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 3,
      amount: 24300,
      dueDate: "2026-08-16",
      entityId: "US-100",
      receivedDate: "2026-07-17",
      problematicValue: "3,645.00 USD",
    },
    {
      id: "EXC-1456-001",
      invoice: "INV-2024-1456",
      vendor: "Pinnacle Distribution AG",
      type: "Calculation / Amount Error",
      supportingConditionText: "Tax Amount Exceeds % of Net Amount",
      status: "Needs Review",
      assignedTo: "Tax Specialist",
      taskOwner: "Tax Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 2,
      amount: 15700,
      dueDate: "2026-08-17",
      entityId: "DE-100",
      receivedDate: "2026-07-17",
      problematicValue: "4,710.00 EUR",
    },
    {
      id: "EXC-1457-001",
      invoice: "INV-2024-1457",
      vendor: "Sunrise Components Ltd.",
      type: "Calculation / Amount Error",
      supportingConditionText: "Tax Amount Is Negative",
      status: "Needs Review",
      assignedTo: "Tax Specialist",
      taskOwner: "Tax Specialist",
      taskOwnerRole: "User Group",
      severity: "high",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 8900,
      dueDate: "2026-08-18",
      entityId: "US-100",
      receivedDate: "2026-07-17",
      problematicValue: "-445.00 USD",
    },
    {
      id: "EXC-1458-001",
      invoice: "INV-2024-1458",
      vendor: "Deltara Procurement Services",
      type: "Calculation / Amount Error",
      supportingConditionText: "Zero Value Document",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 0,
      dueDate: "2026-08-19",
      entityId: "US-100",
      receivedDate: "2026-07-17",
      problematicValue: "0.00 USD",
    },
    // ── Line Item Structure Issue ──────────────────────────────────────────────
    {
      id: "EXC-1459-001",
      invoice: "INV-2024-1459",
      vendor: "Vantage Supply Chain Co.",
      type: "Line Item Structure Issue",
      supportingConditionText: "Line Item Count Greater Than 5",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 2,
      amount: 12400,
      dueDate: "2026-08-20",
      entityId: "US-100",
      receivedDate: "2026-07-17",
      problematicValue: "8",
    },
    {
      id: "EXC-1460-001",
      invoice: "INV-2024-1460",
      vendor: "Ferro Industrial GmbH",
      type: "Line Item Structure Issue",
      supportingConditionText: "Line Item Count Less Than 3",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "low",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 5800,
      dueDate: "2026-08-21",
      entityId: "DE-100",
      receivedDate: "2026-07-17",
      problematicValue: "2",
    },
    {
      id: "EXC-1461-001",
      invoice: "INV-2024-1461",
      vendor: "Kestrel Freight Solutions",
      type: "Line Item Structure Issue",
      supportingConditionText: "Line Item Count Equals 1",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "low",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 9200,
      dueDate: "2026-08-22",
      entityId: "US-100",
      receivedDate: "2026-07-17",
      problematicValue: "5",
    },
    {
      id: "EXC-1462-001",
      invoice: "INV-2024-1462",
      vendor: "Monarch Wholesale Ltd.",
      type: "Line Item Structure Issue",
      supportingConditionText: "Line Item Count Is Zero",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "high",
      resolutionStatus: "open",
      daysOpen: 2,
      amount: 6300,
      dueDate: "2026-08-23",
      entityId: "US-100",
      receivedDate: "2026-07-17",
      problematicValue: "0",
    },
    {
      id: "EXC-1463-001",
      invoice: "INV-2024-1463",
      vendor: "Stratos Aerospace Parts",
      type: "Line Item Structure Issue",
      supportingConditionText: "Line Item Count Greater Than PO Line Items",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "high",
      resolutionStatus: "open",
      daysOpen: 3,
      amount: 16400,
      dueDate: "2026-08-24",
      entityId: "DE-100",
      receivedDate: "2026-07-17",
      problematicValue: "7",
    },
    {
      id: "EXC-1464-001",
      invoice: "INV-2024-1464",
      vendor: "Clearpath Consulting",
      type: "Line Item Structure Issue",
      supportingConditionText: "Line Item Count Less Than PO Line Items",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "medium",
      resolutionStatus: "open",
      daysOpen: 1,
      amount: 7600,
      dueDate: "2026-08-25",
      entityId: "US-100",
      receivedDate: "2026-07-17",
      problematicValue: "3",
    },
    {
      id: "EXC-1466-001",
      invoice: "INV-2024-1466",
      vendor: "Alphasource Materials GmbH",
      type: "Line Item Structure Issue",
      supportingConditionText: "Line Item Count Does Not Match PO Line Items",
      status: "Needs Review",
      assignedTo: "AP Specialist",
      taskOwner: "AP Specialist",
      taskOwnerRole: "User Group",
      severity: "high",
      resolutionStatus: "open",
      daysOpen: 3,
      amount: 22800,
      dueDate: "2026-08-27",
      entityId: "DE-100",
      receivedDate: "2026-07-19",
      problematicValue: "9",
    },

    // ── Supplier Country ─────────────────────────────────────────────────────
    {
      id: "EXC-1467-001", invoice: "INV-2024-1467", vendor: "Narva Trade LLC",
      type: "Supplier Issue", supportingConditionText: "Supplier Country Equals RU",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "high", resolutionStatus: "open", daysOpen: 4, amount: 31400, dueDate: "2026-08-28",
      entityId: "DE-100", receivedDate: "2026-07-18", problematicValue: "RU",
    },
    {
      id: "EXC-1468-001", invoice: "INV-2024-1468", vendor: "Pinnacle Sourcing Co.",
      type: "Supplier Issue", supportingConditionText: "Supplier Country Does Not Equal DE",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "medium", resolutionStatus: "open", daysOpen: 2, amount: 18900, dueDate: "2026-08-29",
      entityId: "DE-100", receivedDate: "2026-07-20", problematicValue: "US",
    },
    {
      id: "EXC-1469-001", invoice: "INV-2024-1469", vendor: "Orion Global Trade",
      type: "Supplier Issue", supportingConditionText: "Supplier Country Is One Of RU, IR, KP",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "high", resolutionStatus: "open", daysOpen: 5, amount: 44200, dueDate: "2026-08-30",
      entityId: "DE-100", receivedDate: "2026-07-17", problematicValue: "IR",
    },
    {
      id: "EXC-1470-001", invoice: "INV-2024-1470", vendor: "Eastfield Imports Ltd.",
      type: "Supplier Issue", supportingConditionText: "Supplier Country Is None Of DE, FR, ES",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "medium", resolutionStatus: "open", daysOpen: 1, amount: 9700, dueDate: "2026-08-31",
      entityId: "DE-100", receivedDate: "2026-07-21", problematicValue: "CN",
    },

    // ── Ship-To Country ──────────────────────────────────────────────────────
    {
      id: "EXC-1471-001", invoice: "INV-2024-1471", vendor: "Summit Industrial Parts",
      type: "Supplier Issue", supportingConditionText: "Ship-To Country Equals US",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "medium", resolutionStatus: "open", daysOpen: 2, amount: 13600, dueDate: "2026-09-01",
      entityId: "US-100", receivedDate: "2026-07-21", problematicValue: "US",
    },
    {
      id: "EXC-1472-001", invoice: "INV-2024-1472", vendor: "Vega Components SRL",
      type: "Document Context Mismatch", supportingConditionText: "Ship-To Country Does Not Equal DE",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "medium", resolutionStatus: "open", daysOpen: 3, amount: 27500, dueDate: "2026-09-02",
      entityId: "DE-100", receivedDate: "2026-07-19", problematicValue: "FR",
    },
    {
      id: "EXC-1473-001", invoice: "INV-2024-1473", vendor: "Helios Procurement BV",
      type: "Document Context Mismatch", supportingConditionText: "Ship-To Country Is One Of FR, ES, IT",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "low", resolutionStatus: "open", daysOpen: 1, amount: 8400, dueDate: "2026-09-03",
      entityId: "DE-100", receivedDate: "2026-07-22", problematicValue: "ES",
    },
    {
      id: "EXC-1474-001", invoice: "INV-2024-1474", vendor: "Redwood Logistics GmbH",
      type: "Document Context Mismatch", supportingConditionText: "Ship-To Country Is None Of DE, AT",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "medium", resolutionStatus: "open", daysOpen: 2, amount: 19300, dueDate: "2026-09-04",
      entityId: "DE-100", receivedDate: "2026-07-20", problematicValue: "GB",
    },

    // ── ERP System / ERP Profile ─────────────────────────────────────────────
    {
      id: "EXC-1475-001", invoice: "INV-2024-1475", vendor: "Crestwood Tech Services",
      type: "Document Context Mismatch", supportingConditionText: "ERP System Equals Oracle NetSuite",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "medium", resolutionStatus: "open", daysOpen: 2, amount: 15800, dueDate: "2026-09-05",
      entityId: "US-100", receivedDate: "2026-07-21", problematicValue: "Oracle NetSuite",
    },
    {
      id: "EXC-1476-001", invoice: "INV-2024-1476", vendor: "Deltaform Industries",
      type: "Document Context Mismatch", supportingConditionText: "ERP System Does Not Equal SAP S/4HANA",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "medium", resolutionStatus: "open", daysOpen: 3, amount: 22100, dueDate: "2026-09-06",
      entityId: "DE-100", receivedDate: "2026-07-19", problematicValue: "SAP ECC",
    },

    // ── Source ───────────────────────────────────────────────────────────────
    {
      id: "EXC-1477-001", invoice: "INV-2024-1477", vendor: "Ashford Paper Supplies",
      type: "Document Context Mismatch", supportingConditionText: "Source Equals Email Capture",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "low", resolutionStatus: "open", daysOpen: 1, amount: 4600, dueDate: "2026-09-07",
      entityId: "US-100", receivedDate: "2026-07-22", problematicValue: "Email Capture",
    },
    {
      id: "EXC-1478-001", invoice: "INV-2024-1478", vendor: "Irongate Procurement Ltd.",
      type: "Document Context Mismatch", supportingConditionText: "Source Does Not Equal EDI",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "medium", resolutionStatus: "open", daysOpen: 2, amount: 11200, dueDate: "2026-09-08",
      entityId: "DE-100", receivedDate: "2026-07-21", problematicValue: "Portal Upload",
    },
    {
      id: "EXC-1479-001", invoice: "INV-2024-1479", vendor: "Clearfield Office Solutions",
      type: "Missing Required Field", supportingConditionText: "Source Is Empty",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "low", resolutionStatus: "open", daysOpen: 1, amount: 3200, dueDate: "2026-09-09",
      entityId: "US-100", receivedDate: "2026-07-22", problematicValue: "",
    },
    {
      id: "EXC-1480-001", invoice: "INV-2024-1480", vendor: "Northgate Facilities Corp.",
      type: "Document Context Mismatch", supportingConditionText: "Source Is Not Empty",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "low", resolutionStatus: "open", daysOpen: 1, amount: 5900, dueDate: "2026-09-10",
      entityId: "US-100", receivedDate: "2026-07-22", problematicValue: "Manual Entry",
    },

    // ── Document Type ────────────────────────────────────────────────────────
    {
      id: "EXC-1481-001", invoice: "INV-2024-1481", vendor: "Solaris Renewables GmbH",
      type: "Document Context Mismatch", supportingConditionText: "Document Type Equals Credit Note",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "medium", resolutionStatus: "open", daysOpen: 2, amount: 7800, dueDate: "2026-09-11",
      entityId: "DE-100", receivedDate: "2026-07-21", problematicValue: "Credit Note",
    },
    {
      id: "EXC-1482-001", invoice: "INV-2024-1482", vendor: "Cascade Freight Solutions",
      type: "Document Context Mismatch", supportingConditionText: "Document Type Does Not Equal Standard Invoice",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "medium", resolutionStatus: "open", daysOpen: 3, amount: 16400, dueDate: "2026-09-12",
      entityId: "US-100", receivedDate: "2026-07-19", problematicValue: "Down Payment",
    },
    {
      id: "EXC-1483-001", invoice: "INV-2024-1483", vendor: "Braxton Office Interiors",
      type: "Document Context Mismatch", supportingConditionText: "Document Type Is One Of Credit Note, Down Payment",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "medium", resolutionStatus: "open", daysOpen: 2, amount: 9100, dueDate: "2026-09-13",
      entityId: "DE-100", receivedDate: "2026-07-21", problematicValue: "Credit Note",
    },
    {
      id: "EXC-1484-001", invoice: "INV-2024-1484", vendor: "Meridian Facility Services",
      type: "Document Context Mismatch", supportingConditionText: "Document Type Is None Of Invoice, Self-Billing",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "medium", resolutionStatus: "open", daysOpen: 1, amount: 6300, dueDate: "2026-09-14",
      entityId: "US-100", receivedDate: "2026-07-22", problematicValue: "Expense Report",
    },

    // ── Line Type ────────────────────────────────────────────────────────────
    {
      id: "EXC-1485-001", invoice: "INV-2024-1485", vendor: "Tundra Equipment GmbH",
      type: "Document Context Mismatch", supportingConditionText: "Line Type Equals Service",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "medium", resolutionStatus: "open", daysOpen: 2, amount: 34700, dueDate: "2026-09-15",
      entityId: "DE-100", receivedDate: "2026-07-21",
    },
    {
      id: "EXC-1486-001", invoice: "INV-2024-1486", vendor: "Arbor Wholesale Ltd.",
      type: "Document Context Mismatch", supportingConditionText: "Line Type Does Not Equal Goods",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "medium", resolutionStatus: "open", daysOpen: 3, amount: 21900, dueDate: "2026-09-16",
      entityId: "US-100", receivedDate: "2026-07-19",
    },
    {
      id: "EXC-1487-001", invoice: "INV-2024-1487", vendor: "Polaris Contracting SRL",
      type: "Document Context Mismatch", supportingConditionText: "Line Type Is One Of Service, Freight",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "low", resolutionStatus: "open", daysOpen: 1, amount: 12500, dueDate: "2026-09-17",
      entityId: "DE-100", receivedDate: "2026-07-22",
    },
    {
      id: "EXC-1488-001", invoice: "INV-2024-1488", vendor: "Stoneway Materials Inc.",
      type: "Document Context Mismatch", supportingConditionText: "Line Type Is None Of Goods, Material",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "low", resolutionStatus: "open", daysOpen: 1, amount: 8800, dueDate: "2026-09-18",
      entityId: "US-100", receivedDate: "2026-07-22",
    },
    {
      id: "EXC-1489-001", invoice: "INV-2024-1489", vendor: "Brockton Capital Partners",
      type: "Supplier Issue", supportingConditionText: "Supplier Name Equals Brockton Capital Partners",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "medium", resolutionStatus: "open", daysOpen: 2, amount: 34200, dueDate: "2026-09-19",
      entityId: "US-100", receivedDate: "2026-07-21",
    },
    {
      id: "EXC-1490-001", invoice: "INV-2024-1490", vendor: "Fenix Global Ventures",
      type: "Supplier Issue", supportingConditionText: "Supplier Name Does Not Equal Approved Supplier Corp",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "medium", resolutionStatus: "open", daysOpen: 3, amount: 18750, dueDate: "2026-09-20",
      entityId: "DE-100", receivedDate: "2026-07-20",
    },
    {
      id: "EXC-1491-001", invoice: "INV-2024-1491", vendor: "Orion GmbH Holdings",
      type: "Supplier Issue", supportingConditionText: "Supplier Name Contains GmbH",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "low", resolutionStatus: "open", daysOpen: 1, amount: 9400, dueDate: "2026-09-21",
      entityId: "DE-100", receivedDate: "2026-07-22",
    },
    {
      id: "EXC-1492-001", invoice: "INV-2024-1492", vendor: "Castleton Procurement",
      type: "Supplier Issue", supportingConditionText: "Supplier Name Does Not Contain Ltd",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "low", resolutionStatus: "open", daysOpen: 2, amount: 7650, dueDate: "2026-09-22",
      entityId: "US-100", receivedDate: "2026-07-21",
    },
    {
      id: "EXC-1493-001", invoice: "INV-2024-1493", vendor: "Meridian Outsourcing NV",
      type: "Supplier Issue", supportingConditionText: "Supplier Name Is One Of Meridian Outsourcing NV, Meridian Services AG",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "high", resolutionStatus: "open", daysOpen: 4, amount: 52100, dueDate: "2026-09-23",
      entityId: "DE-100", receivedDate: "2026-07-19",
    },
    {
      id: "EXC-1494-001", invoice: "INV-2024-1494", vendor: "Redfield Industrial Co.",
      type: "Supplier Issue", supportingConditionText: "Supplier Name Is None Of Acme Industrial Corp, Globex Procurement AG",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "medium", resolutionStatus: "open", daysOpen: 1, amount: 14300, dueDate: "2026-09-24",
      entityId: "US-100", receivedDate: "2026-07-22",
    },
    {
      id: "EXC-1495-001", invoice: "INV-2024-1495", vendor: "Hartwell Office Supplies GmbH",
      type: "Missing Header PO Reference", supportingConditionText: "Missing Header PO Number System-detected",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "medium", resolutionStatus: "open", daysOpen: 2, amount: 6850, dueDate: "2026-09-25",
      entityId: "DE-100", receivedDate: "2026-07-21",
    },
    {
      id: "EXC-1496-001", invoice: "INV-2024-1496", vendor: "Crestline Distribution Ltd.",
      type: "Closed / Invalid PO", supportingConditionText: "PO Invalid / Closed System-detected",
      problematicValue: "PO-2024-4455",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "high", resolutionStatus: "open", daysOpen: 3, amount: 22400, dueDate: "2026-09-26",
      entityId: "US-100", receivedDate: "2026-07-20",
    },
    {
      id: "EXC-1497-001", invoice: "INV-2024-1497", vendor: "Novara Trade Partners",
      type: "Supplier Issue", supportingConditionText: "Supplier Age Less Than 90",
      problematicValue: "42 days",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "high", resolutionStatus: "open", daysOpen: 2, amount: 18600, dueDate: "2026-09-27",
      entityId: "US-100", receivedDate: "2026-07-21",
    },
    {
      id: "EXC-1498-001", invoice: "INV-2024-1498", vendor: "Valmont Contracting AG",
      type: "Supplier Issue", supportingConditionText: "Supplier Age Less Than Or Equal 180",
      problematicValue: "165 days",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "medium", resolutionStatus: "open", daysOpen: 1, amount: 7300, dueDate: "2026-09-28",
      entityId: "DE-100", receivedDate: "2026-07-22",
    },
    {
      id: "EXC-1499-001", invoice: "INV-2024-1499", vendor: "Thornfield Logistics Ltd.",
      type: "Supplier Issue", supportingConditionText: "Supplier Age Greater Than 1000",
      problematicValue: "1248 days",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "low", resolutionStatus: "open", daysOpen: 3, amount: 5100, dueDate: "2026-09-29",
      entityId: "US-100", receivedDate: "2026-07-20",
    },
    {
      id: "EXC-1500-001", invoice: "INV-2024-1500", vendor: "Aquila Procurement BV",
      type: "Supplier Issue", supportingConditionText: "Supplier Age Equals 365",
      problematicValue: "365 days",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "low", resolutionStatus: "open", daysOpen: 1, amount: 9900, dueDate: "2026-09-30",
      entityId: "DE-100", receivedDate: "2026-07-22",
    },
    {
      id: "EXC-1501-001", invoice: "INV-2024-1501", vendor: "Unknown Supplier",
      type: "Supplier Not Found", supportingConditionText: "Supplier Not Found System-detected",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "high", resolutionStatus: "open", daysOpen: 4, amount: 31500, dueDate: "2026-10-01",
      entityId: "US-100", receivedDate: "2026-07-19",
    },
    {
      id: "EXC-1502-001", invoice: "INV-2024-1502", vendor: "Eastwick Chemical Corp.",
      type: "Supplier Blocked", supportingConditionText: "Supplier Blocked Is Any Of Payment Block, Posting Block",
      problematicValue: "Payment Block, Posting Block",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "high", resolutionStatus: "open", daysOpen: 5, amount: 44800, dueDate: "2026-10-02",
      entityId: "DE-100", receivedDate: "2026-07-18",
    },
    {
      id: "EXC-1503-001", invoice: "INV-2024-1503", vendor: "Clearview Office Solutions",
      type: "Supplier Issue", supportingConditionText: "Supplier Blocked Is None Of Blocked for Posting",
      problematicValue: "No value found",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "medium", resolutionStatus: "open", daysOpen: 2, amount: 6200, dueDate: "2026-10-03",
      entityId: "US-100", receivedDate: "2026-07-21",
    },
    {
      id: "EXC-1504-001", invoice: "INV-2024-1504", vendor: "Forrest Industrial GmbH",
      type: "Supplier Issue", supportingConditionText: "Bank Details Changed Within 30",
      problematicValue: "18 days",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "high", resolutionStatus: "open", daysOpen: 1, amount: 27400, dueDate: "2026-10-04",
      entityId: "DE-100", receivedDate: "2026-07-22",
    },
    {
      id: "EXC-1505-001", invoice: "INV-2024-1505", vendor: "Meridian Industrial Parts",
      type: "UOM Mismatch", supportingConditionText: "UOM Does Not Match",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "medium", resolutionStatus: "open", daysOpen: 2, amount: 14900, dueDate: "2026-10-05",
      entityId: "US-100", receivedDate: "2026-07-21",
    },
    {
      id: "EXC-1506-001", invoice: "INV-2024-1506", vendor: "Arcturus Trading Ltd.",
      type: "Currency Mismatch", supportingConditionText: "Currency Mismatch",
      problematicValue: "GBP",
      status: "Needs Review", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "medium", resolutionStatus: "open", daysOpen: 3, amount: 19200, dueDate: "2026-10-06",
      entityId: "DE-100", receivedDate: "2026-07-20",
    },
    {
      id: "EXC-1507-001", invoice: "INV-2024-1507", vendor: "Meridian Capital Partners",
      type: "Compliance Hold", supportingConditionText: "Compliance Hold",
      status: "On Hold", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "high", resolutionStatus: "open", daysOpen: 6, amount: 38500, dueDate: "2026-10-07",
      entityId: "US-100", receivedDate: "2026-07-17",
    },
    {
      id: "EXC-1508-001", invoice: "INV-2024-1508", vendor: "Pinnacle Legal Services GmbH",
      type: "Legal Hold", supportingConditionText: "Legal Hold",
      status: "On Hold", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "high", resolutionStatus: "open", daysOpen: 12, amount: 61200, dueDate: "2026-10-08",
      entityId: "DE-100", receivedDate: "2026-07-11",
    },
    {
      id: "EXC-1509-001", invoice: "INV-2024-1509", vendor: "Sunridge Office Supplies Ltd.",
      type: "AP Processing Hold", supportingConditionText: "AP Processing Hold",
      status: "On Hold", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "medium", resolutionStatus: "open", daysOpen: 3, amount: 4700, dueDate: "2026-10-09",
      entityId: "US-100", receivedDate: "2026-07-20",
    },
    {
      id: "EXC-1510-001", invoice: "INV-2024-1510", vendor: "Helix Pharma Distributors",
      type: "Supplier Investigation", supportingConditionText: "Supplier Investigation",
      status: "On Hold", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "high", resolutionStatus: "open", daysOpen: 8, amount: 52300, dueDate: "2026-10-10",
      entityId: "DE-100", receivedDate: "2026-07-15",
    },
    {
      id: "EXC-1511-001", invoice: "INV-2024-1511", vendor: "Bridgeway Freight Solutions",
      type: "Disputed", supportingConditionText: "Disputed",
      status: "On Hold", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "high", resolutionStatus: "open", daysOpen: 9, amount: 29800, dueDate: "2026-10-11",
      entityId: "US-100", receivedDate: "2026-07-14",
    },
    {
      id: "EXC-1512-001", invoice: "INV-2024-1512", vendor: "Redstone Engineering AG",
      type: "Variance Hold", supportingConditionText: "Variance Hold",
      status: "On Hold", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "medium", resolutionStatus: "open", daysOpen: 4, amount: 17600, dueDate: "2026-10-12",
      entityId: "DE-100", receivedDate: "2026-07-19",
    },
    {
      id: "EXC-1513-001", invoice: "INV-2024-1513", vendor: "Cascade Manufacturing BV",
      type: "Quality Hold", supportingConditionText: "Quality Hold",
      status: "On Hold", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "medium", resolutionStatus: "open", daysOpen: 5, amount: 23100, dueDate: "2026-10-13",
      entityId: "US-100", receivedDate: "2026-07-18",
    },
    {
      id: "EXC-1514-001", invoice: "INV-2024-1514", vendor: "Talbot Consulting Group",
      type: "Internal Inquiry", supportingConditionText: "Internal Inquiry",
      status: "On Hold", assignedTo: "AP Specialist", taskOwner: "AP Specialist", taskOwnerRole: "User Group",
      severity: "low", resolutionStatus: "open", daysOpen: 2, amount: 8900, dueDate: "2026-10-14",
      entityId: "DE-100", receivedDate: "2026-07-21",
    },
  ]);

  // Filter exceptions based on selected scope
  const filteredExceptions = useMemo(() => {
    if (selectedScope === "global") {
      return exceptions;
    }
    return exceptions.filter(e => e.entityId === selectedScope);
  }, [exceptions, selectedScope]);

  // Get currency for current scope
  const currentCurrency = entityCurrencies[selectedScope] || entityCurrencies.global;

  // Calculate KPIs based on filtered exceptions
  const openExceptions = filteredExceptions.length;
  const totalValue = filteredExceptions.reduce((sum, e) => sum + e.amount, 0);
  const unassignedCount = filteredExceptions.filter(e => !e.assignedTo).length;
  const avgDaysOpen = filteredExceptions.length > 0 
    ? (filteredExceptions.reduce((sum, e) => sum + e.daysOpen, 0) / filteredExceptions.length).toFixed(1)
    : "0";
  
  // SLA Breach Risk: Exceptions stuck longer than targetResolutionTime
  // Logic: daysStuck = Today - receivedDate
  // If daysStuck > targetResolutionTime, count as breach
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Normalize to start of day
  
  const slaBreachCount = filteredExceptions.filter(e => {
    if (!e.receivedDate) return false;
    const receivedDate = new Date(e.receivedDate);
    receivedDate.setHours(0, 0, 0, 0); // Normalize to start of day
    const daysStuck = Math.floor((today.getTime() - receivedDate.getTime()) / (1000 * 60 * 60 * 24));
    return daysStuck > TARGET_RESOLUTION_TIME_DAYS; // Strictly greater than
  }).length;

  const handleResolutionOutcome = (exception: Exception, submission: ResolutionSubmission) => {
    switch (submission.outcome) {
      case "resolve":
      case "resolve_reject":
        setExceptions(prev => prev.filter(e => e.id !== exception.id));
        setResolvedToday(count => count + 1);
        break;
      case "reassign":
        if (submission.newOwner) {
          setExceptions(prev =>
            prev.map(e =>
              e.id === exception.id
                ? { ...e, assignedTo: submission.newOwner!, taskOwner: submission.newOwner! }
                : e
            )
          );
        }
        break;
      case "convert_hold":
        setExceptions(prev =>
          prev.map(e =>
            e.id === exception.id
              ? {
                  ...e,
                  type: (submission.holdType || "Supplier Investigation") as Exception["type"],
                  status: "On Hold" as Exception["status"],
                  supportingConditionText: `Converted from ${exception.type}`,
                }
              : e
          )
        );
        break;
      case "open_lines":
        navigate(`/invoices/${exception.invoice}`);
        break;
      case "keep_open":
        break;
    }
    toast({
      title: submission.toastTitle,
      description: submission.toastDescription,
    });
  };

  const handleResolve = (id: string, resolution: string, notes: string) => {
    console.log("Resolved:", id, "Resolution:", resolution, "Notes:", notes);
    toast({
      title: "Exception Resolved",
      description: `${id} has been resolved with action: ${resolution}`,
    });
  };

  const handleReassign = (id: string, newAssignee: string) => {
    setExceptions(prev => 
      prev.map(exc => 
        exc.id === id ? { ...exc, assignedTo: newAssignee } : exc
      )
    );
    toast({
      title: "Exception Assigned",
      description: `${id} has been assigned to ${newAssignee}`,
    });
  };

  return (
    <div className="space-y-6" data-testid="page-resolution-center">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Resolution Center</h1>
          <p className="text-muted-foreground mt-0.5 text-sm">Manage and resolve all document blocks, data validation issues, and ERP posting errors.</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Segmented Mode Pill */}
          {aiMode === "rules-only" ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <div
                  className="flex items-center rounded-full p-0.5 pr-3 border-r border-border gap-1 bg-slate-200 dark:bg-gray-800"
                  data-testid="segmented-mode-pill"
                >
                  <button
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition-all cursor-default bg-white dark:bg-gray-700 shadow-sm text-foreground font-semibold"
                    data-testid="button-mode-manual"
                  >
                    <User className="h-3 w-3" />
                    Manual Assignment
                  </button>
                </div>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="max-w-[220px] text-xs">
                Agent Mode requires AI Assisted or AI Agents mode. Configure in Global Settings.
              </TooltipContent>
            </Tooltip>
          ) : (
            <div
              className="flex items-center rounded-full p-0.5 pr-3 border-r border-border gap-1 bg-slate-200 dark:bg-gray-800"
              data-testid="segmented-mode-pill"
            >
              <button
                onClick={() => setAgentMode(false)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition-all cursor-pointer ${!agentMode ? "bg-white dark:bg-gray-700 shadow-sm text-foreground font-semibold" : "text-slate-700 dark:text-slate-300 font-medium hover:text-pink-600 dark:hover:text-pink-400"}`}
                data-testid="button-mode-manual"
              >
                <User className="h-3 w-3" />
                Manual Assignment
              </button>
              <button
                onClick={() => setAgentMode(true)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${agentMode ? "text-white shadow-sm" : "text-slate-700 dark:text-slate-300 hover:text-pink-600 dark:hover:text-pink-400"}`}
                style={agentMode ? { background: 'linear-gradient(135deg, #8b5cf6, #ec4899)' } : {}}
                data-testid="switch-agent-mode"
              >
                <Sparkles className={`h-3 w-3 ${agentMode ? "text-white" : ""}`} />
                Agent Mode
              </button>
            </div>
          )}

          <span className="text-sm text-muted-foreground">Scope:</span>
          <Select value={selectedScope} onValueChange={setSelectedScope}>
            <SelectTrigger className="w-[220px]" data-testid="select-scope">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="global">
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <span>Global (All Entities)</span>
                </div>
              </SelectItem>
              <SelectItem value="US-100">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <span>US-100 - US Operations</span>
                </div>
              </SelectItem>
              <SelectItem value="CA-100">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <span>CA-100 - Canada Operations</span>
                </div>
              </SelectItem>
              <SelectItem value="DE-100">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <span>DE-100 - Germany HQ</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {!agentMode && <DiscountCallout />}

      {!agentMode && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4" data-testid="standard-kpi-row">
          <Card className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <p className="text-xs font-medium text-muted-foreground">Items Requiring Attention</p>
            </div>
            <p className="text-2xl font-bold mt-1" data-testid="metric-open-exceptions">{openExceptions}</p>
            <p className="text-xs text-muted-foreground mt-1">Total Value: <span className="font-semibold text-foreground">{currentCurrency.code} {totalValue.toLocaleString()}</span></p>
          </Card>
          <Card className={`p-4 ${slaBreachCount > 0 ? "border-destructive bg-destructive/5" : ""}`}>
            <div className="flex items-center gap-2">
              <Clock className={`h-4 w-4 ${slaBreachCount > 0 ? "text-destructive" : "text-muted-foreground"}`} />
              <p className="text-xs font-medium text-muted-foreground">Internal SLA Breaches</p>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="h-3 w-3 text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-[250px]">
                  <p className="text-xs">Shows the number of exceptions that have been open longer than the Internal Target of {TARGET_RESOLUTION_TIME_DAYS} days defined in Global Settings.</p>
                </TooltipContent>
              </Tooltip>
            </div>
            <p className={`text-2xl font-bold mt-1 ${slaBreachCount > 0 ? "text-destructive" : ""}`} data-testid="metric-sla-breach-risk">{slaBreachCount}</p>
            <p className="text-xs text-muted-foreground mt-1">Exceeded {TARGET_RESOLUTION_TIME_DAYS} day target</p>
          </Card>
          <Card className={`p-4 ${unassignedCount > 0 ? "border-amber-500 bg-amber-50 dark:bg-amber-900/20" : ""}`}>
            <div className="flex items-center gap-2">
              <UserX className={`h-4 w-4 ${unassignedCount > 0 ? "text-amber-600" : "text-muted-foreground"}`} />
              <p className="text-xs font-medium text-muted-foreground">Unassigned</p>
            </div>
            <p className={`text-2xl font-bold mt-1 ${unassignedCount > 0 ? "text-amber-600" : ""}`} data-testid="metric-unassigned">{unassignedCount}</p>
            {unassignedCount > 0 && (
              <p className="text-xs text-amber-600 mt-1">Pending assignment</p>
            )}
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-2">
              <Timer className="h-4 w-4 text-muted-foreground" />
              <p className="text-xs font-medium text-muted-foreground">Avg Resolution Time</p>
            </div>
            <p className="text-2xl font-bold mt-1" data-testid="metric-avg-resolution">{avgDaysOpen} days</p>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <p className="text-xs font-medium text-muted-foreground">Resolved Today</p>
            </div>
            <p className="text-2xl font-bold mt-1 text-green-600" data-testid="metric-resolved-today">{resolvedToday}</p>
          </Card>
        </div>
      )}

      {agentMode ? (
        <AgentCockpitView
          exceptions={filteredExceptions}
          onResolve={handleResolve}
          onReassign={handleReassign}
        />
      ) : (
        <ExceptionsTable 
          exceptions={filteredExceptions}
          onResolve={handleResolve}
          onReassign={handleReassign}
          onResolutionOutcome={handleResolutionOutcome}
        />
      )}
    </div>
  );
}
