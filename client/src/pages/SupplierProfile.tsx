import { useState, useCallback, useEffect } from "react";
import { useRoleImpersonation } from "@/context/RoleImpersonationContext";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  LayoutGrid,
  Building2,
  CreditCard,
  Users,
  Shield,
  Clock,
  Edit,
  MoreHorizontal,
  Mail,
  Ban,
  Download,
  Lock,
  Eye,
  EyeOff,
  Copy,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Trash2,
  ChevronRight,
  MapPin,
  Info,
  FileText,
  ShieldCheck,
  UserCheck,
  Landmark,
  RefreshCw,
  Pencil,
  Send,
  UserPlus,
  ChevronDown,
  ChevronUp,
  StickyNote,
  X,
  Save,
  Globe,
  Star,
  StarOff,
  ArrowRight,
  Bell,
  XCircle,
  Phone,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CompanyCode {
  companyCode: string;
  entityName: string;
  erp: string;
  paymentTermCode: string;
  paymentMethodID: string;
  paymentBlockIndicator: string;
  active: boolean;
  defaultBankAccount?: string;
  spendYtd?: number;
  invoicesYtd?: number;
  openPOs?: number;
  openPOValue?: number;
  currency?: string;
}

interface BankAccount {
  supplierBankID: string;
  BankCountryCode: string;
  BankID: string;
  bankAccountNumber: string;
  bankControlKey: string;
  bankName: string;
  bankNumber: string;
  swiftCode: string;
  bankAccountHolderName: string;
  IBAN: string;
  validFromDate: string;
  validToDate?: string;
  isPrimary: boolean;
  bankChangedFlag: boolean;
  currency?: string;
  entityScope?: string;
  verificationStatus?: "verified" | "pending" | "failed";
  source?: "erp" | "alevate";
  lastSynced?: string;
  lastErpChange?: string;
  supportedPaymentMethods?: string[];
}

interface VatAccount {
  supplierCountry: string;
  vatRegistrationNumber: string;
  registrationType?: string;
  verificationStatus?: string;
  validFrom?: string;
  validTo?: string;
  source?: "erp" | "alevate";
}

interface Contact {
  contactType: string;
  contactFullName: string;
  contactEmail: string;
  contactPhone?: string;
  contactAddress: string;
  contactCity: string;
  contactRegion: string;
  contactPostalcode: string;
  contactCountryCode: string;
  source: "erp" | "alevate";
  isPrimary?: boolean;
}

interface PortalUser {
  name: string;
  email: string;
  role: string;
  lastLogin: string;
  status: "active" | "inactive" | "invited" | "revoked";
}

interface PortalCommEntry {
  date: string;
  event: string;
  sentTo: string;
  sentBy: string;
  status: "delivered" | "bounced" | "pending";
}

interface ActivityEvent {
  type: string;
  title: string;
  detail: string;
  timestamp: string;
}

interface InternalNote {
  text: string;
  author: string;
  date: string;
}

interface SupplierData {
  id: string;
  erpSystemId: string;
  supplierNumber: string;
  supplierNameLine1: string;
  supplierNameLine2?: string;
  supplierNameLine3?: string;
  supplierCountry: string;
  supplierCityName: string;
  regionCode: string;
  postalCode: string;
  houseNumber: string;
  streetName?: string;
  district?: string;
  poBox?: string;
  poBoxPostalCode?: string;
  industry: string;
  isBlockedForPosting: boolean;
  isOneTimeSupplier: boolean;
  taxNumber1: string;
  taxNumber2?: string;
  vatRegistrationNumber: string;
  taxJurisdiction: string;
  purchaseOrderCurrency: string;
  accountingClerkEmail: string;
  supplierPhoneNumber: string;
  supplierAccountGroup: string;
  whtSubject: boolean;
  form1099Required: boolean;
  vendorCategory: string;
  portalStatus: string;
  portalRegistrationDate: string;
  invoiceSubmissionMethod: string;
  onboardingStatus: string;
  internalNotes: InternalNote[];
  riskScore: number;
  riskLevel: string;
  vendorTrustScore: string;
  spendYtd: number;
  unusedCredits: number;
  matchRate: number;
  invoiceCountYtd: number;
  avgInvoiceValue: number;
  onTimePaymentRate: number;
  avgDaysToApproval: number;
  bankChangedFlag: boolean;
  companyCodes: CompanyCode[];
  bankAccounts: BankAccount[];
  vatAccounts: VatAccount[];
  contacts: Contact[];
  activity: ActivityEvent[];
  sourceSystem: string;
  status: string;
  headOfficeNumber?: string;
  alternativePayee?: string;
  reconciliationAccount?: string;
  memberSince?: string;
  whtTaxCode?: string;
  whtType?: string;
  form1099Box?: string;
  preferredInvoiceFormat: string;
  watchlistFlag: boolean;
  portalInvitedOn?: string;
  portalInvitedBy?: string;
  portalInviteEmail?: string;
  portalLastActivity?: string;
  portalDeactivatedOn?: string;
  portalDeactivatedBy?: string;
  portalDeactivationReason?: string;
  portalUsers: PortalUser[];
  portalCommunicationLog: PortalCommEntry[];
  portalInvoicesSubmitted: number;
  portalAdoptionRate: number;
  portalAvgSubmissionTime: number;
}

interface EditableSupplierFields {
  vendorCategory: string;
  invoiceSubmissionMethod: string;
  preferredInvoiceFormat: string;
}

function getEditableFields(supplier: SupplierData): EditableSupplierFields {
  return {
    vendorCategory: supplier.vendorCategory,
    invoiceSubmissionMethod: supplier.invoiceSubmissionMethod,
    preferredInvoiceFormat: supplier.preferredInvoiceFormat,
  };
}

function hasEditChanges(original: SupplierData, editData: EditableSupplierFields): boolean {
  return (
    editData.vendorCategory !== original.vendorCategory ||
    editData.invoiceSubmissionMethod !== original.invoiceSubmissionMethod ||
    editData.preferredInvoiceFormat !== original.preferredInvoiceFormat
  );
}

const mockSuppliers: Record<string, SupplierData> = {
  "1": {
    id: "V-1001",
    erpSystemId: "SAP",
    supplierNumber: "V-1001",
    supplierNameLine1: "Acme Corporation",
    supplierCountry: "US",
    supplierCityName: "New York",
    regionCode: "NY",
    postalCode: "10001",
    houseNumber: "42",
    streetName: "Wall Street",
    district: "Manhattan",
    industry: "Finance",
    isBlockedForPosting: false,
    isOneTimeSupplier: false,
    taxNumber1: "US-12-3456789",
    vatRegistrationNumber: "US123456789",
    taxJurisdiction: "TX01",
    purchaseOrderCurrency: "USD",
    accountingClerkEmail: "clerk@acmecorp.com",
    supplierPhoneNumber: "+1 (212) 555-0100",
    supplierAccountGroup: "Z001",
    whtSubject: false,
    form1099Required: false,
    vendorCategory: "strategic",
    portalStatus: "registered",
    portalRegistrationDate: "2024-03-15",
    invoiceSubmissionMethod: "EDI",
    onboardingStatus: "complete",
    internalNotes: [
      { text: "Supplier under review for strategic agreement renewal Q2 2026", author: "Sarah J.", date: "Feb 28, 2026" }
    ],
    riskScore: 85,
    riskLevel: "low",
    vendorTrustScore: "high",
    spendYtd: 245000,
    unusedCredits: 1200,
    matchRate: 94,
    invoiceCountYtd: 47,
    avgInvoiceValue: 5213,
    onTimePaymentRate: 96,
    avgDaysToApproval: 2.1,
    bankChangedFlag: false,
    companyCodes: [
      { companyCode: "US-100", entityName: "North America HQ", erp: "SAP", paymentTermCode: "NET30", paymentMethodID: "ACH", paymentBlockIndicator: "N", active: true, defaultBankAccount: "Bank of America USD Operating", spendYtd: 180000, invoicesYtd: 35, openPOs: 8, openPOValue: 45000, currency: "USD" },
      { companyCode: "US-101", entityName: "US West", erp: "SAP", paymentTermCode: "NET45", paymentMethodID: "Wire", paymentBlockIndicator: "N", active: true, defaultBankAccount: "Bank of America USD Operating", spendYtd: 65000, invoicesYtd: 12, openPOs: 3, openPOValue: 18000, currency: "USD" }
    ],
    bankAccounts: [
      {
        supplierBankID: "VB-001",
        BankCountryCode: "US",
        BankID: "BOFAUS3N",
        bankAccountNumber: "XXXXXX6789",
        bankControlKey: "CHK",
        bankName: "Bank of America",
        bankNumber: "90155",
        swiftCode: "BOFAUS3N",
        bankAccountHolderName: "Acme Corporation",
        IBAN: "US64BOFA12345678901234",
        validFromDate: "2024-01-01",
        isPrimary: true,
        bankChangedFlag: false,
        currency: "USD",
        entityScope: "US-100, US-101",
        verificationStatus: "verified",
        source: "erp",
        lastSynced: "Today, 9:41 AM",
        lastErpChange: "Jan 15, 2024",
        supportedPaymentMethods: ["ACH", "Wire", "Check"],
      },
      {
        supplierBankID: "VB-001B",
        BankCountryCode: "US",
        BankID: "CHASUS33",
        bankAccountNumber: "XXXXXX2211",
        bankControlKey: "CHK",
        bankName: "JPMorgan Chase",
        bankNumber: "21000021",
        swiftCode: "CHASUS33",
        bankAccountHolderName: "Acme Corporation",
        IBAN: "",
        validFromDate: "2025-03-01",
        isPrimary: false,
        bankChangedFlag: false,
        currency: "USD",
        entityScope: "US-101",
        verificationStatus: "verified",
        source: "erp",
        lastSynced: "Today, 9:41 AM",
        lastErpChange: "Mar 1, 2025",
        supportedPaymentMethods: ["ACH", "Wire"],
      },
      {
        supplierBankID: "VB-001C",
        BankCountryCode: "DE",
        BankID: "DEUTDEDB",
        bankAccountNumber: "XXXXXX4477",
        bankControlKey: "EUR",
        bankName: "Deutsche Bank",
        bankNumber: "30070010",
        swiftCode: "DEUTDEDBXXX",
        bankAccountHolderName: "Acme Corporation GmbH",
        IBAN: "DE89370400440532013000",
        validFromDate: "2023-07-01",
        isPrimary: false,
        bankChangedFlag: false,
        currency: "EUR",
        entityScope: "EU-200, EU-201",
        verificationStatus: "verified",
        source: "erp",
        lastSynced: "Today, 9:41 AM",
        lastErpChange: "Jul 1, 2023",
        supportedPaymentMethods: ["SEPA", "Wire"],
      },
      {
        supplierBankID: "VB-001D",
        BankCountryCode: "GB",
        BankID: "BARCGB22",
        bankAccountNumber: "XXXXXX8833",
        bankControlKey: "GBP",
        bankName: "Barclays Bank",
        bankNumber: "20-00-00",
        swiftCode: "BARCGB22",
        bankAccountHolderName: "Acme Corporation UK Ltd",
        IBAN: "GB29BARC20000055779911",
        validFromDate: "2022-11-15",
        isPrimary: false,
        bankChangedFlag: false,
        currency: "GBP",
        entityScope: "UK-300",
        verificationStatus: "pending",
        source: "alevate",
        lastSynced: "Mar 18, 2026, 4:12 PM",
        lastErpChange: "Nov 15, 2022",
        supportedPaymentMethods: ["BACS", "CHAPS", "Wire"],
      },
    ],
    vatAccounts: [
      { supplierCountry: "US", vatRegistrationNumber: "US123456789", registrationType: "TIN/EIN", verificationStatus: "verified", validFrom: "2020-01-01", source: "erp" }
    ],
    contacts: [
      {
        contactType: "Finance",
        contactFullName: "Martha Smith",
        contactEmail: "martha@acme.com",
        contactPhone: "+1 (212) 555-0142",
        contactAddress: "42 Wall Street",
        contactCity: "New York",
        contactRegion: "NY",
        contactPostalcode: "10001",
        contactCountryCode: "US",
        source: "erp",
      },
      {
        contactType: "AP",
        contactFullName: "David Chen",
        contactEmail: "d.chen@acme.com",
        contactPhone: "+1 (212) 555-0189",
        contactAddress: "42 Wall Street",
        contactCity: "New York",
        contactRegion: "NY",
        contactPostalcode: "10001",
        contactCountryCode: "US",
        source: "alevate",
      }
    ],
    activity: [
      { type: "invoice_received", title: "Invoice INV-2024-0892 received ($18,450)", detail: "Matched to PO-123456 · Phase 2 complete", timestamp: "Today, 08:23 AM" },
      { type: "erp_sync", title: "ERP sync completed", detail: "47 fields updated from SAP", timestamp: "Today, 09:41 AM" },
      { type: "exception_resolved", title: "Exception resolved — Price Variance 3.2%", detail: "Resolved by Sarah Johnson (AP Clerk)", timestamp: "Yesterday, 4:17 PM" },
      { type: "invoice_matched", title: "Invoice INV-2024-0890 matched", detail: "3-way match complete · PO-123400 · GR-2024-0088", timestamp: "Yesterday, 10:22 AM" },
      { type: "bank_changed", title: "Bank details updated in ERP", detail: "SWIFT code changed · Pending verification", timestamp: "Mar 4, 2026" },
      { type: "invoice_received", title: "Invoice INV-2024-0889 received ($3,200)", detail: "Auto-approved · Low-value recurring supplier", timestamp: "Mar 3, 2026" },
      { type: "portal_registered", title: "Supplier portal registration complete", detail: "EDI submission method configured", timestamp: "Mar 1, 2026" },
      { type: "exception_raised", title: "Exception raised — Quantity Variance 15%", detail: "INV-2024-0887 · Awaiting warehouse confirmation", timestamp: "Feb 28, 2026" },
      { type: "manual_edit", title: "Supplier category changed to Strategic", detail: "Updated by Admin (Sarah J.)", timestamp: "Feb 25, 2026" },
      { type: "portal_invitation", title: "Portal invitation sent", detail: "Sent to martha@acme.com", timestamp: "Feb 20, 2026" },
    ],
    sourceSystem: "SAP",
    status: "active",
    reconciliationAccount: "160000",
    memberSince: "Jan 2023",
    preferredInvoiceFormat: "PDF",
    watchlistFlag: false,
    portalInvitedOn: "2024-02-20",
    portalInvitedBy: "Sarah Johnson",
    portalInviteEmail: "martha@acme.com",
    portalLastActivity: "Today, 07:45 AM",
    portalUsers: [
      { name: "Martha Smith", email: "martha@acme.com", role: "Admin", lastLogin: "Today, 07:45 AM", status: "active" },
      { name: "John Dwight", email: "john@acme.com", role: "Viewer", lastLogin: "Mar 1, 2026", status: "active" },
    ],
    portalCommunicationLog: [
      { date: "Mar 14, 2024", event: "Registration Confirmed", sentTo: "martha@acme.com", sentBy: "System", status: "delivered" },
      { date: "Mar 1, 2024", event: "Portal Invitation", sentTo: "martha@acme.com", sentBy: "Sarah Johnson", status: "delivered" },
      { date: "Feb 28, 2024", event: "Portal Invitation", sentTo: "martha@acme.com", sentBy: "Sarah Johnson", status: "bounced" },
    ],
    portalInvoicesSubmitted: 23,
    portalAdoptionRate: 49,
    portalAvgSubmissionTime: 4.2,
  },
  "3": {
    id: "V-1003",
    erpSystemId: "NetSuite",
    supplierNumber: "V-1003",
    supplierNameLine1: "Global Logistics Ltd.",
    supplierCountry: "JP",
    supplierCityName: "Tokyo",
    regionCode: "TK",
    postalCode: "100-0001",
    houseNumber: "1-1",
    streetName: "Chiyoda",
    industry: "Logistics",
    isBlockedForPosting: false,
    isOneTimeSupplier: false,
    taxNumber1: "JP-456789012",
    vatRegistrationNumber: "JP456789012",
    taxJurisdiction: "JP01",
    purchaseOrderCurrency: "JPY",
    accountingClerkEmail: "clerk@globallogistics.com",
    supplierPhoneNumber: "+81-3-1234-5678",
    supplierAccountGroup: "Z002",
    whtSubject: true,
    form1099Required: false,
    vendorCategory: "preferred",
    portalStatus: "invited",
    portalRegistrationDate: "",
    invoiceSubmissionMethod: "Portal",
    onboardingStatus: "in_progress",
    internalNotes: [],
    riskScore: 45,
    riskLevel: "medium",
    vendorTrustScore: "medium",
    spendYtd: 567800,
    unusedCredits: 3500,
    matchRate: 78,
    invoiceCountYtd: 89,
    avgInvoiceValue: 6380,
    onTimePaymentRate: 88,
    avgDaysToApproval: 4.2,
    bankChangedFlag: true,
    companyCodes: [
      { companyCode: "JP-500", entityName: "Japan", erp: "NetSuite", paymentTermCode: "NET45", paymentMethodID: "Wire", paymentBlockIndicator: "N", active: true },
      { companyCode: "SG-501", entityName: "Singapore", erp: "NetSuite", paymentTermCode: "NET45", paymentMethodID: "Wire", paymentBlockIndicator: "N", active: true }
    ],
    bankAccounts: [
      {
        supplierBankID: "VB-003",
        BankCountryCode: "JP",
        BankID: "MHCBJPJT",
        bankAccountNumber: "XXXXXX4321",
        bankControlKey: "SAV",
        bankName: "Mizuho Bank",
        bankNumber: "70210",
        swiftCode: "MHCBJPJT",
        bankAccountHolderName: "Global Logistics Ltd.",
        IBAN: "",
        validFromDate: "2023-06-01",
        isPrimary: true,
        bankChangedFlag: true,
        currency: "JPY",
        entityScope: "JP-500",
        verificationStatus: "pending",
        source: "erp",
        lastSynced: "Mar 20, 2026, 11:05 AM",
        lastErpChange: "Mar 15, 2026",
        supportedPaymentMethods: ["Wire", "Furikomi"],
      },
      {
        supplierBankID: "VB-003B",
        BankCountryCode: "SG",
        BankID: "DBSSSGSG",
        bankAccountNumber: "XXXXXX7722",
        bankControlKey: "CHK",
        bankName: "DBS Bank",
        bankNumber: "7171",
        swiftCode: "DBSSSGSG",
        bankAccountHolderName: "Global Logistics Pte Ltd",
        IBAN: "",
        validFromDate: "2024-01-01",
        isPrimary: false,
        bankChangedFlag: false,
        currency: "SGD",
        entityScope: "SG-501",
        verificationStatus: "verified",
        source: "erp",
        lastSynced: "Mar 20, 2026, 11:05 AM",
        lastErpChange: "Jan 1, 2024",
        supportedPaymentMethods: ["Wire", "GIRO"],
      },
    ],
    vatAccounts: [
      { supplierCountry: "JP", vatRegistrationNumber: "JP456789012", registrationType: "JCT", verificationStatus: "verified", validFrom: "2021-04-01", source: "erp" },
      { supplierCountry: "SG", vatRegistrationNumber: "SG901234567", registrationType: "GST", verificationStatus: "pending", validFrom: "2023-01-01", source: "erp" }
    ],
    contacts: [
      {
        contactType: "AP",
        contactFullName: "Yuki Tanaka",
        contactEmail: "y.tanaka@globallogistics.com",
        contactAddress: "1-1 Chiyoda",
        contactCity: "Tokyo",
        contactRegion: "TK",
        contactPostalcode: "100-0001",
        contactCountryCode: "JP",
        source: "erp",
      },
      {
        contactType: "Finance",
        contactFullName: "Kenji Sato",
        contactEmail: "k.sato@globallogistics.com",
        contactAddress: "1-1 Chiyoda",
        contactCity: "Tokyo",
        contactRegion: "TK",
        contactPostalcode: "100-0001",
        contactCountryCode: "JP",
        source: "erp",
      }
    ],
    activity: [
      { type: "bank_changed", title: "Bank details updated in ERP", detail: "SWIFT code changed \u00b7 Pending verification", timestamp: "Mar 4, 2026" },
      { type: "invoice_received", title: "Invoice INV-2024-1201 received ($42,800)", detail: "Auto-matched to PO-789012", timestamp: "Mar 2, 2026" },
      { type: "exception_raised", title: "Exception raised \u2014 Quantity Mismatch", detail: "Line 20: Invoiced 50, PO expected 45", timestamp: "Feb 28, 2026" },
    ],
    sourceSystem: "NetSuite",
    status: "active",
    whtTaxCode: "W01",
    whtType: "JP WHT",
    reconciliationAccount: "210000",
    memberSince: "Jun 2023",
    preferredInvoiceFormat: "PEPPOL",
    watchlistFlag: true,
    portalInvitedOn: "2026-03-01",
    portalInvitedBy: "Sarah Johnson",
    portalInviteEmail: "y.tanaka@globallogistics.com",
    portalUsers: [],
    portalCommunicationLog: [
      { date: "Mar 1, 2026", event: "Portal Invitation", sentTo: "y.tanaka@globallogistics.com", sentBy: "Sarah Johnson", status: "delivered" },
    ],
    portalInvoicesSubmitted: 0,
    portalAdoptionRate: 0,
    portalAvgSubmissionTime: 0,
  },
  "8": {
    id: "V-1008",
    erpSystemId: "SAP",
    supplierNumber: "V-1008",
    supplierNameLine1: "Metro Cleaning Services",
    supplierCountry: "US",
    supplierCityName: "Los Angeles",
    regionCode: "CA",
    postalCode: "90001",
    houseNumber: "100",
    streetName: "Broadway",
    industry: "Facility Services",
    isBlockedForPosting: true,
    isOneTimeSupplier: false,
    taxNumber1: "US-55-6677889",
    vatRegistrationNumber: "",
    taxJurisdiction: "CA01",
    purchaseOrderCurrency: "USD",
    accountingClerkEmail: "clerk@metrocleaning.com",
    supplierPhoneNumber: "+1 (213) 555-0200",
    supplierAccountGroup: "Z001",
    whtSubject: false,
    form1099Required: true,
    vendorCategory: "standard",
    portalStatus: "deactivated",
    portalRegistrationDate: "2023-11-01",
    invoiceSubmissionMethod: "Email",
    onboardingStatus: "complete",
    internalNotes: [
      { text: "Blocked due to compliance issue. Under review.", author: "Admin", date: "Jan 15, 2026" }
    ],
    riskScore: 8,
    riskLevel: "critical",
    vendorTrustScore: "low",
    spendYtd: 34500,
    unusedCredits: 0,
    matchRate: 62,
    invoiceCountYtd: 12,
    avgInvoiceValue: 2875,
    onTimePaymentRate: 45,
    avgDaysToApproval: 8.5,
    bankChangedFlag: false,
    companyCodes: [
      { companyCode: "US-100", entityName: "North America HQ", erp: "SAP", paymentTermCode: "NET30", paymentMethodID: "Check", paymentBlockIndicator: "Y", active: true, spendYtd: 34500, invoicesYtd: 12, openPOs: 0, openPOValue: 0, currency: "USD" }
    ],
    bankAccounts: [],
    vatAccounts: [],
    contacts: [
      {
        contactType: "AP",
        contactFullName: "Linda Garcia",
        contactEmail: "linda@metrocleaning.com",
        contactAddress: "100 Broadway",
        contactCity: "Los Angeles",
        contactRegion: "CA",
        contactPostalcode: "90001",
        contactCountryCode: "US",
        source: "alevate",
      }
    ],
    activity: [
      { type: "vendor_blocked", title: "Supplier blocked for posting", detail: "Blocked by compliance team", timestamp: "Jan 15, 2026" },
      { type: "manual_edit", title: "Supplier category changed to Standard", detail: "Changed by Admin", timestamp: "Jan 10, 2026" },
    ],
    sourceSystem: "SAP",
    status: "blocked",
    form1099Box: "NEC Box 1",
    reconciliationAccount: "160000",
    memberSince: "Nov 2023",
    preferredInvoiceFormat: "CSV",
    watchlistFlag: false,
    portalDeactivatedOn: "2026-02-20",
    portalDeactivatedBy: "Mohanraja Sivakumar",
    portalDeactivationReason: "Supplier contract ended",
    portalUsers: [],
    portalCommunicationLog: [
      { date: "Nov 1, 2023", event: "Registration Confirmed", sentTo: "linda@metrocleaning.com", sentBy: "System", status: "delivered" },
      { date: "Oct 28, 2023", event: "Portal Invitation", sentTo: "linda@metrocleaning.com", sentBy: "Admin", status: "delivered" },
    ],
    portalInvoicesSubmitted: 5,
    portalAdoptionRate: 42,
    portalAvgSubmissionTime: 6.1,
  },
  "2": {
    id: "V-1002",
    erpSystemId: "SAP",
    supplierNumber: "V-1002",
    supplierNameLine1: "TechSupply Inc.",
    supplierCountry: "US",
    supplierCityName: "San Francisco",
    regionCode: "CA",
    postalCode: "94105",
    houseNumber: "500",
    streetName: "Market Street",
    district: "SOMA",
    industry: "Technology",
    isBlockedForPosting: false,
    isOneTimeSupplier: false,
    taxNumber1: "US-98-7654321",
    vatRegistrationNumber: "US987654321",
    taxJurisdiction: "CA01",
    purchaseOrderCurrency: "USD",
    accountingClerkEmail: "ap@techsupply.com",
    supplierPhoneNumber: "+1 (415) 555-0200",
    supplierAccountGroup: "Z001",
    whtSubject: false,
    form1099Required: false,
    vendorCategory: "preferred",
    portalStatus: "registered",
    portalRegistrationDate: "2024-06-10",
    invoiceSubmissionMethod: "Portal",
    onboardingStatus: "complete",
    internalNotes: [
      { text: "Renewed annual contract in Q1 2026. Increased volume discount to 8%.", author: "Sarah J.", date: "Jan 15, 2026" }
    ],
    riskScore: 72,
    riskLevel: "low",
    vendorTrustScore: "high",
    spendYtd: 189500,
    unusedCredits: 0,
    matchRate: 91,
    invoiceCountYtd: 34,
    avgInvoiceValue: 5573,
    onTimePaymentRate: 94,
    avgDaysToApproval: 2.5,
    bankChangedFlag: false,
    companyCodes: [
      { companyCode: "US-100", entityName: "North America HQ", erp: "SAP", paymentTermCode: "2/10NET60", paymentMethodID: "ACH", paymentBlockIndicator: "N", active: true, spendYtd: 189500, invoicesYtd: 34, openPOs: 6, openPOValue: 38000, currency: "USD" }
    ],
    bankAccounts: [
      { supplierBankID: "VB-002", BankCountryCode: "US", BankID: "CITIUS33", bankAccountNumber: "XXXXXX5432", bankControlKey: "CHK", bankName: "Citibank", bankNumber: "21000089", swiftCode: "CITIUS33", bankAccountHolderName: "TechSupply Inc.", IBAN: "", validFromDate: "2023-03-01", isPrimary: true, bankChangedFlag: false }
    ],
    vatAccounts: [{ supplierCountry: "US", vatRegistrationNumber: "US987654321", registrationType: "TIN/EIN", verificationStatus: "verified", validFrom: "2023-03-01", source: "erp" }],
    contacts: [
      { contactType: "Sales", contactFullName: "John Davis", contactEmail: "john.davis@techsupply.com", contactAddress: "500 Market Street", contactCity: "San Francisco", contactRegion: "CA", contactPostalcode: "94105", contactCountryCode: "US", source: "erp" },
      { contactType: "AP", contactFullName: "Lisa Park", contactEmail: "l.park@techsupply.com", contactAddress: "500 Market Street", contactCity: "San Francisco", contactRegion: "CA", contactPostalcode: "94105", contactCountryCode: "US", source: "alevate" }
    ],
    activity: [
      { type: "invoice_received", title: "Invoice INV-2024-0945 received ($12,300)", detail: "Matched to PO-200100", timestamp: "Yesterday, 2:15 PM" },
      { type: "erp_sync", title: "ERP sync completed", detail: "34 fields updated from SAP", timestamp: "Yesterday, 9:00 AM" },
      { type: "invoice_matched", title: "Invoice INV-2024-0940 matched", detail: "3-way match complete", timestamp: "Mar 3, 2026" },
    ],
    sourceSystem: "SAP",
    status: "active",
    reconciliationAccount: "160000",
    memberSince: "Mar 2023",
    preferredInvoiceFormat: "PDF",
    watchlistFlag: false,
    portalInvitedOn: "2024-05-15",
    portalInvitedBy: "Sarah Johnson",
    portalInviteEmail: "john.davis@techsupply.com",
    portalLastActivity: "Yesterday, 3:22 PM",
    portalUsers: [
      { name: "John Davis", email: "john.davis@techsupply.com", role: "Admin", lastLogin: "Yesterday, 3:22 PM", status: "active" }
    ],
    portalCommunicationLog: [
      { date: "Jun 10, 2024", event: "Registration Confirmed", sentTo: "john.davis@techsupply.com", sentBy: "System", status: "delivered" },
      { date: "May 15, 2024", event: "Portal Invitation", sentTo: "john.davis@techsupply.com", sentBy: "Sarah Johnson", status: "delivered" },
    ],
    portalInvoicesSubmitted: 18,
    portalAdoptionRate: 53,
    portalAvgSubmissionTime: 3.1,
  },
  "4": {
    id: "V-1004",
    erpSystemId: "SAP",
    supplierNumber: "V-1004",
    supplierNameLine1: "Premium Office Supplies",
    supplierCountry: "US",
    supplierCityName: "Chicago",
    regionCode: "IL",
    postalCode: "60601",
    houseNumber: "200",
    streetName: "Michigan Avenue",
    industry: "Office Supplies",
    isBlockedForPosting: false,
    isOneTimeSupplier: false,
    taxNumber1: "US-33-4455667",
    vatRegistrationNumber: "US334455667",
    taxJurisdiction: "IL01",
    purchaseOrderCurrency: "USD",
    accountingClerkEmail: "ap@premiumoffice.com",
    supplierPhoneNumber: "+1 (312) 555-0400",
    supplierAccountGroup: "Z001",
    whtSubject: false,
    form1099Required: false,
    vendorCategory: "standard",
    portalStatus: "registered",
    portalRegistrationDate: "2025-01-20",
    invoiceSubmissionMethod: "Portal",
    onboardingStatus: "complete",
    internalNotes: [],
    riskScore: 92,
    riskLevel: "low",
    vendorTrustScore: "high",
    spendYtd: 78400,
    unusedCredits: 0,
    matchRate: 97,
    invoiceCountYtd: 62,
    avgInvoiceValue: 1264,
    onTimePaymentRate: 99,
    avgDaysToApproval: 1.2,
    bankChangedFlag: false,
    companyCodes: [
      { companyCode: "US-100", entityName: "North America HQ", erp: "SAP", paymentTermCode: "NET30", paymentMethodID: "ACH", paymentBlockIndicator: "N", active: true, spendYtd: 62000, invoicesYtd: 48, openPOs: 5, openPOValue: 12500, currency: "USD" },
      { companyCode: "CA-300", entityName: "Canada", erp: "SAP", paymentTermCode: "NET30", paymentMethodID: "ACH", paymentBlockIndicator: "N", active: true, spendYtd: 16400, invoicesYtd: 14, openPOs: 2, openPOValue: 3200, currency: "CAD" }
    ],
    bankAccounts: [
      { supplierBankID: "VB-004", BankCountryCode: "US", BankID: "CHASUS33", bankAccountNumber: "XXXXXX8901", bankControlKey: "CHK", bankName: "JPMorgan Chase", bankNumber: "21000021", swiftCode: "CHASUS33", bankAccountHolderName: "Premium Office Supplies", IBAN: "", validFromDate: "2024-06-01", isPrimary: true, bankChangedFlag: false }
    ],
    vatAccounts: [{ supplierCountry: "US", vatRegistrationNumber: "US334455667", registrationType: "TIN/EIN", verificationStatus: "verified", validFrom: "2024-06-01", source: "erp" }],
    contacts: [
      { contactType: "Sales", contactFullName: "Sarah Johnson", contactEmail: "sarah.j@premiumoffice.com", contactAddress: "200 Michigan Avenue", contactCity: "Chicago", contactRegion: "IL", contactPostalcode: "60601", contactCountryCode: "US", source: "erp" }
    ],
    activity: [
      { type: "invoice_received", title: "Invoice INV-2024-1100 received ($1,250)", detail: "Office supplies Q1 order", timestamp: "Today, 10:00 AM" },
      { type: "portal_registered", title: "Portal update — Profile updated", detail: "Contact info changed", timestamp: "Today, 8:30 AM" },
    ],
    sourceSystem: "SAP",
    status: "active",
    reconciliationAccount: "160000",
    memberSince: "Jan 2024",
    preferredInvoiceFormat: "PDF",
    watchlistFlag: false,
    portalInvitedOn: "2025-01-10",
    portalInvitedBy: "Admin",
    portalInviteEmail: "sarah.j@premiumoffice.com",
    portalLastActivity: "Today, 8:30 AM",
    portalUsers: [
      { name: "Sarah Johnson", email: "sarah.j@premiumoffice.com", role: "Admin", lastLogin: "Today, 8:30 AM", status: "active" }
    ],
    portalCommunicationLog: [
      { date: "Jan 20, 2025", event: "Registration Confirmed", sentTo: "sarah.j@premiumoffice.com", sentBy: "System", status: "delivered" },
      { date: "Jan 10, 2025", event: "Portal Invitation", sentTo: "sarah.j@premiumoffice.com", sentBy: "Admin", status: "delivered" },
    ],
    portalInvoicesSubmitted: 45,
    portalAdoptionRate: 73,
    portalAvgSubmissionTime: 1.8,
  },
  "5": {
    id: "V-1005",
    erpSystemId: "Oracle",
    supplierNumber: "V-1005",
    supplierNameLine1: "Industrial Equipment Co.",
    supplierCountry: "GB",
    supplierCityName: "London",
    regionCode: "LDN",
    postalCode: "EC2M 1QS",
    houseNumber: "30",
    streetName: "Gresham Street",
    industry: "Industrial Equipment",
    isBlockedForPosting: false,
    isOneTimeSupplier: false,
    taxNumber1: "",
    vatRegistrationNumber: "",
    taxJurisdiction: "UK01",
    purchaseOrderCurrency: "GBP",
    accountingClerkEmail: "finance@industrialequip.com",
    supplierPhoneNumber: "+44 20 7946 0958",
    supplierAccountGroup: "Z003",
    whtSubject: false,
    form1099Required: false,
    vendorCategory: "strategic",
    portalStatus: "not_invited",
    portalRegistrationDate: "",
    invoiceSubmissionMethod: "Email",
    onboardingStatus: "in_progress",
    internalNotes: [
      { text: "Large capital equipment supplier. Missing tax documentation — follow up required.", author: "Emma T.", date: "Feb 15, 2026" }
    ],
    riskScore: 28,
    riskLevel: "high",
    vendorTrustScore: "low",
    spendYtd: 892300,
    unusedCredits: 12500,
    matchRate: 68,
    invoiceCountYtd: 15,
    avgInvoiceValue: 59487,
    onTimePaymentRate: 72,
    avgDaysToApproval: 6.8,
    bankChangedFlag: false,
    companyCodes: [
      { companyCode: "UK-400", entityName: "UK Operations", erp: "Oracle", paymentTermCode: "NET60", paymentMethodID: "BACS", paymentBlockIndicator: "N", active: true, spendYtd: 892300, invoicesYtd: 15, openPOs: 4, openPOValue: 250000, currency: "GBP" }
    ],
    bankAccounts: [
      { supplierBankID: "VB-005", BankCountryCode: "GB", BankID: "BARCGB22", bankAccountNumber: "XXXXXX7890", bankControlKey: "CHK", bankName: "Barclays", bankNumber: "203000", swiftCode: "BARCGB22", bankAccountHolderName: "Industrial Equipment Co.", IBAN: "GB29BARC20300012345678", validFromDate: "2023-01-15", isPrimary: true, bankChangedFlag: false }
    ],
    vatAccounts: [],
    contacts: [
      { contactType: "Sales", contactFullName: "James Wilson", contactEmail: "j.wilson@industrialequip.com", contactAddress: "30 Gresham Street", contactCity: "London", contactRegion: "LDN", contactPostalcode: "EC2M 1QS", contactCountryCode: "GB", source: "erp" }
    ],
    activity: [
      { type: "invoice_received", title: "Invoice INV-2024-0780 received (£125,000)", detail: "Capital equipment order", timestamp: "1 week ago" },
      { type: "exception_raised", title: "Exception raised — Missing Tax ID", detail: "No VAT registration on file", timestamp: "Feb 15, 2026" },
    ],
    sourceSystem: "Oracle",
    status: "active",
    reconciliationAccount: "210000",
    memberSince: "Jan 2023",
    preferredInvoiceFormat: "PDF",
    watchlistFlag: true,
    portalUsers: [],
    portalCommunicationLog: [],
    portalInvoicesSubmitted: 0,
    portalAdoptionRate: 0,
    portalAvgSubmissionTime: 0,
  },
  "6": {
    id: "V-1006",
    erpSystemId: "SAP",
    supplierNumber: "V-1006",
    supplierNameLine1: "Quick Print Services",
    supplierCountry: "US",
    supplierCityName: "Austin",
    regionCode: "TX",
    postalCode: "78701",
    houseNumber: "800",
    streetName: "Congress Avenue",
    industry: "Print Services",
    isBlockedForPosting: false,
    isOneTimeSupplier: true,
    taxNumber1: "US-77-8899001",
    vatRegistrationNumber: "",
    taxJurisdiction: "TX01",
    purchaseOrderCurrency: "USD",
    accountingClerkEmail: "billing@quickprint.com",
    supplierPhoneNumber: "+1 (512) 555-0600",
    supplierAccountGroup: "Z004",
    whtSubject: false,
    form1099Required: true,
    vendorCategory: "one-time",
    portalStatus: "not_invited",
    portalRegistrationDate: "",
    invoiceSubmissionMethod: "Email",
    onboardingStatus: "complete",
    internalNotes: [],
    riskScore: 65,
    riskLevel: "medium",
    vendorTrustScore: "medium",
    spendYtd: 12500,
    unusedCredits: 0,
    matchRate: 85,
    invoiceCountYtd: 4,
    avgInvoiceValue: 3125,
    onTimePaymentRate: 100,
    avgDaysToApproval: 1.5,
    bankChangedFlag: false,
    companyCodes: [
      { companyCode: "US-100", entityName: "North America HQ", erp: "SAP", paymentTermCode: "IMMEDIATE", paymentMethodID: "ACH", paymentBlockIndicator: "N", active: true, spendYtd: 12500, invoicesYtd: 4, openPOs: 0, openPOValue: 0, currency: "USD" }
    ],
    bankAccounts: [
      { supplierBankID: "VB-006", BankCountryCode: "US", BankID: "WFBIUS6S", bankAccountNumber: "XXXXXX2345", bankControlKey: "CHK", bankName: "Wells Fargo", bankNumber: "12100024", swiftCode: "WFBIUS6S", bankAccountHolderName: "Quick Print Services", IBAN: "", validFromDate: "2025-01-01", isPrimary: true, bankChangedFlag: false }
    ],
    vatAccounts: [],
    contacts: [
      { contactType: "AP", contactFullName: "Mike Brown", contactEmail: "mike@quickprint.com", contactAddress: "800 Congress Avenue", contactCity: "Austin", contactRegion: "TX", contactPostalcode: "78701", contactCountryCode: "US", source: "erp" }
    ],
    activity: [
      { type: "invoice_received", title: "Invoice INV-2024-0650 received ($3,200)", detail: "Print services for annual report", timestamp: "2 weeks ago" },
    ],
    sourceSystem: "SAP",
    status: "active",
    form1099Box: "NEC Box 1",
    reconciliationAccount: "160000",
    memberSince: "Oct 2025",
    preferredInvoiceFormat: "PDF",
    watchlistFlag: false,
    portalUsers: [],
    portalCommunicationLog: [],
    portalInvoicesSubmitted: 0,
    portalAdoptionRate: 0,
    portalAvgSubmissionTime: 0,
  },
  "7": {
    id: "V-1007",
    erpSystemId: "Dynamics",
    supplierNumber: "V-1007",
    supplierNameLine1: "SecureTech Solutions",
    supplierCountry: "DE",
    supplierCityName: "Berlin",
    regionCode: "BE",
    postalCode: "10115",
    houseNumber: "15",
    streetName: "Friedrichstrasse",
    industry: "Cybersecurity",
    isBlockedForPosting: false,
    isOneTimeSupplier: false,
    taxNumber1: "DE-223344556",
    vatRegistrationNumber: "DE223344556",
    taxJurisdiction: "DE01",
    purchaseOrderCurrency: "EUR",
    accountingClerkEmail: "buchhaltung@securetech.de",
    supplierPhoneNumber: "+49 30 1234 5678",
    supplierAccountGroup: "Z002",
    whtSubject: false,
    form1099Required: false,
    vendorCategory: "strategic",
    portalStatus: "not_invited",
    portalRegistrationDate: "",
    invoiceSubmissionMethod: "EDI",
    onboardingStatus: "complete",
    internalNotes: [
      { text: "Critical cybersecurity supplier. Risk score under review due to recent leadership changes.", author: "Admin", date: "Mar 1, 2026" }
    ],
    riskScore: 15,
    riskLevel: "critical",
    vendorTrustScore: "low",
    spendYtd: 456000,
    unusedCredits: 8900,
    matchRate: 74,
    invoiceCountYtd: 22,
    avgInvoiceValue: 20727,
    onTimePaymentRate: 80,
    avgDaysToApproval: 5.2,
    bankChangedFlag: true,
    companyCodes: [
      { companyCode: "DE-200", entityName: "Germany", erp: "Dynamics", paymentTermCode: "NET30", paymentMethodID: "SEPA", paymentBlockIndicator: "N", active: true, spendYtd: 320000, invoicesYtd: 15, openPOs: 3, openPOValue: 90000, currency: "EUR" },
      { companyCode: "DE-201", entityName: "Germany R&D", erp: "Dynamics", paymentTermCode: "NET30", paymentMethodID: "SEPA", paymentBlockIndicator: "N", active: true, spendYtd: 136000, invoicesYtd: 7, openPOs: 2, openPOValue: 45000, currency: "EUR" }
    ],
    bankAccounts: [
      { supplierBankID: "VB-007", BankCountryCode: "DE", BankID: "DEUTDEFF", bankAccountNumber: "XXXXXX6543", bankControlKey: "SAV", bankName: "Deutsche Bank", bankNumber: "10070024", swiftCode: "DEUTDEFF", bankAccountHolderName: "SecureTech Solutions GmbH", IBAN: "DE89370400440532013000", validFromDate: "2024-01-01", isPrimary: true, bankChangedFlag: true }
    ],
    vatAccounts: [{ supplierCountry: "DE", vatRegistrationNumber: "DE223344556", registrationType: "VAT", verificationStatus: "verified", validFrom: "2024-01-01", source: "erp" }],
    contacts: [
      { contactType: "Finance", contactFullName: "Hans Mueller", contactEmail: "h.mueller@securetech.de", contactAddress: "15 Friedrichstrasse", contactCity: "Berlin", contactRegion: "BE", contactPostalcode: "10115", contactCountryCode: "DE", source: "erp" }
    ],
    activity: [
      { type: "bank_changed", title: "Bank details updated in ERP", detail: "Account number changed — verification pending", timestamp: "5 days ago" },
      { type: "invoice_received", title: "Invoice INV-2024-0820 received (€45,000)", detail: "Annual security license renewal", timestamp: "Mar 1, 2026" },
      { type: "exception_raised", title: "Exception raised — Duplicate Invoice", detail: "Possible duplicate of INV-2024-0818", timestamp: "Feb 27, 2026" },
    ],
    sourceSystem: "Dynamics",
    status: "active",
    reconciliationAccount: "210000",
    memberSince: "Apr 2023",
    preferredInvoiceFormat: "ZUGFeRD",
    watchlistFlag: true,
    portalUsers: [],
    portalCommunicationLog: [],
    portalInvoicesSubmitted: 0,
    portalAdoptionRate: 0,
    portalAvgSubmissionTime: 0,
  },
  "9": {
    id: "V-1009",
    erpSystemId: "NetSuite",
    supplierNumber: "V-1009",
    supplierNameLine1: "CloudHost Pro",
    supplierCountry: "SG",
    supplierCityName: "Singapore",
    regionCode: "SG",
    postalCode: "048583",
    houseNumber: "1",
    streetName: "Raffles Place",
    district: "Central Business District",
    industry: "Cloud Services",
    isBlockedForPosting: false,
    isOneTimeSupplier: false,
    taxNumber1: "SG-112233445",
    vatRegistrationNumber: "SG112233445",
    taxJurisdiction: "SG01",
    purchaseOrderCurrency: "SGD",
    accountingClerkEmail: "billing@cloudhost.io",
    supplierPhoneNumber: "+65 6789 0123",
    supplierAccountGroup: "Z002",
    whtSubject: false,
    form1099Required: false,
    vendorCategory: "preferred",
    portalStatus: "registered",
    portalRegistrationDate: "2024-08-15",
    invoiceSubmissionMethod: "Portal",
    onboardingStatus: "complete",
    internalNotes: [],
    riskScore: 88,
    riskLevel: "low",
    vendorTrustScore: "high",
    spendYtd: 156700,
    unusedCredits: 2300,
    matchRate: 96,
    invoiceCountYtd: 28,
    avgInvoiceValue: 5596,
    onTimePaymentRate: 98,
    avgDaysToApproval: 1.8,
    bankChangedFlag: false,
    companyCodes: [
      { companyCode: "SG-501", entityName: "Singapore", erp: "NetSuite", paymentTermCode: "NET30", paymentMethodID: "Wire", paymentBlockIndicator: "N", active: true, spendYtd: 120000, invoicesYtd: 21, openPOs: 4, openPOValue: 28000, currency: "SGD" },
      { companyCode: "AU-502", entityName: "Australia", erp: "NetSuite", paymentTermCode: "NET30", paymentMethodID: "Wire", paymentBlockIndicator: "N", active: true, spendYtd: 36700, invoicesYtd: 7, openPOs: 2, openPOValue: 12000, currency: "AUD" }
    ],
    bankAccounts: [
      { supplierBankID: "VB-009", BankCountryCode: "SG", BankID: "DBSSSGSG", bankAccountNumber: "XXXXXX9012", bankControlKey: "SAV", bankName: "DBS Bank", bankNumber: "7171", swiftCode: "DBSSSGSG", bankAccountHolderName: "CloudHost Pro Pte Ltd", IBAN: "", validFromDate: "2024-01-01", isPrimary: true, bankChangedFlag: false }
    ],
    vatAccounts: [{ supplierCountry: "SG", vatRegistrationNumber: "SG112233445", registrationType: "GST", verificationStatus: "pending", validFrom: "2024-01-01", source: "erp" }],
    contacts: [
      { contactType: "Sales", contactFullName: "Wei Chen", contactEmail: "wei.chen@cloudhost.io", contactAddress: "1 Raffles Place", contactCity: "Singapore", contactRegion: "SG", contactPostalcode: "048583", contactCountryCode: "SG", source: "erp" },
      { contactType: "Support", contactFullName: "Mei Ling Tan", contactEmail: "m.tan@cloudhost.io", contactAddress: "1 Raffles Place", contactCity: "Singapore", contactRegion: "SG", contactPostalcode: "048583", contactCountryCode: "SG", source: "alevate" }
    ],
    activity: [
      { type: "invoice_received", title: "Invoice INV-2024-1050 received (S$8,200)", detail: "Monthly cloud hosting", timestamp: "3 hours ago" },
      { type: "erp_sync", title: "ERP sync completed", detail: "28 fields updated from NetSuite", timestamp: "Today, 6:00 AM" },
    ],
    sourceSystem: "NetSuite",
    status: "active",
    reconciliationAccount: "210000",
    memberSince: "Jun 2024",
    preferredInvoiceFormat: "PDF",
    watchlistFlag: false,
    portalInvitedOn: "2024-08-01",
    portalInvitedBy: "Admin",
    portalInviteEmail: "wei.chen@cloudhost.io",
    portalLastActivity: "3 hours ago",
    portalUsers: [
      { name: "Wei Chen", email: "wei.chen@cloudhost.io", role: "Admin", lastLogin: "3 hours ago", status: "active" },
      { name: "Mei Ling Tan", email: "m.tan@cloudhost.io", role: "Viewer", lastLogin: "Yesterday", status: "active" }
    ],
    portalCommunicationLog: [
      { date: "Aug 15, 2024", event: "Registration Confirmed", sentTo: "wei.chen@cloudhost.io", sentBy: "System", status: "delivered" },
      { date: "Aug 1, 2024", event: "Portal Invitation", sentTo: "wei.chen@cloudhost.io", sentBy: "Admin", status: "delivered" },
    ],
    portalInvoicesSubmitted: 22,
    portalAdoptionRate: 79,
    portalAvgSubmissionTime: 2.4,
  },
  "10": {
    id: "V-1010",
    erpSystemId: "SAP",
    supplierNumber: "V-1010",
    supplierNameLine1: "Express Couriers Inc.",
    supplierCountry: "US",
    supplierCityName: "Memphis",
    regionCode: "TN",
    postalCode: "38103",
    houseNumber: "3050",
    streetName: "Poplar Avenue",
    industry: "Courier & Logistics",
    isBlockedForPosting: false,
    isOneTimeSupplier: false,
    taxNumber1: "US-66-7788990",
    vatRegistrationNumber: "",
    taxJurisdiction: "TN01",
    purchaseOrderCurrency: "USD",
    accountingClerkEmail: "invoices@expresscouriers.com",
    supplierPhoneNumber: "+1 (901) 555-1000",
    supplierAccountGroup: "Z001",
    whtSubject: false,
    form1099Required: false,
    vendorCategory: "standard",
    portalStatus: "invited",
    portalRegistrationDate: "",
    invoiceSubmissionMethod: "Email",
    onboardingStatus: "in_progress",
    internalNotes: [],
    riskScore: 52,
    riskLevel: "medium",
    vendorTrustScore: "medium",
    spendYtd: 89200,
    unusedCredits: 0,
    matchRate: 82,
    invoiceCountYtd: 56,
    avgInvoiceValue: 1593,
    onTimePaymentRate: 90,
    avgDaysToApproval: 3.0,
    bankChangedFlag: false,
    companyCodes: [
      { companyCode: "US-101", entityName: "US West", erp: "SAP", paymentTermCode: "NET15", paymentMethodID: "ACH", paymentBlockIndicator: "N", active: true },
      { companyCode: "CA-300", entityName: "Canada", erp: "SAP", paymentTermCode: "NET15", paymentMethodID: "ACH", paymentBlockIndicator: "N", active: true }
    ],
    bankAccounts: [
      { supplierBankID: "VB-010", BankCountryCode: "US", BankID: "FNBMUS44", bankAccountNumber: "XXXXXX3456", bankControlKey: "CHK", bankName: "First National Bank", bankNumber: "84000026", swiftCode: "FNBMUS44", bankAccountHolderName: "Express Couriers Inc.", IBAN: "", validFromDate: "2024-03-01", isPrimary: true, bankChangedFlag: false }
    ],
    vatAccounts: [],
    contacts: [
      { contactType: "AP", contactFullName: "Robert Lee", contactEmail: "r.lee@expresscouriers.com", contactAddress: "3050 Poplar Avenue", contactCity: "Memphis", contactRegion: "TN", contactPostalcode: "38103", contactCountryCode: "US", source: "erp" }
    ],
    activity: [
      { type: "invoice_received", title: "Invoice INV-2024-0990 received ($2,100)", detail: "Weekly courier services", timestamp: "4 days ago" },
      { type: "portal_invitation", title: "Portal invitation sent", detail: "Sent to r.lee@expresscouriers.com", timestamp: "Mar 1, 2026" },
    ],
    sourceSystem: "SAP",
    status: "active",
    reconciliationAccount: "160000",
    memberSince: "Mar 2024",
    preferredInvoiceFormat: "PDF",
    watchlistFlag: false,
    portalInvitedOn: "2026-03-01",
    portalInvitedBy: "Admin",
    portalInviteEmail: "r.lee@expresscouriers.com",
    portalUsers: [],
    portalCommunicationLog: [
      { date: "Mar 1, 2026", event: "Portal Invitation", sentTo: "r.lee@expresscouriers.com", sentBy: "Admin", status: "delivered" },
    ],
    portalInvoicesSubmitted: 0,
    portalAdoptionRate: 0,
    portalAvgSubmissionTime: 0,
  },
  "11": {
    id: "V-1011",
    erpSystemId: "Oracle",
    supplierNumber: "V-1011",
    supplierNameLine1: "Offshore Consulting LLC",
    supplierCountry: "GB",
    supplierCityName: "Edinburgh",
    regionCode: "SCT",
    postalCode: "EH1 3DG",
    houseNumber: "5",
    streetName: "St Andrew Square",
    industry: "Consulting",
    isBlockedForPosting: false,
    isOneTimeSupplier: false,
    taxNumber1: "",
    vatRegistrationNumber: "",
    taxJurisdiction: "UK02",
    purchaseOrderCurrency: "GBP",
    accountingClerkEmail: "finance@offshoreconsulting.com",
    supplierPhoneNumber: "+44 131 555 0111",
    supplierAccountGroup: "Z003",
    whtSubject: false,
    form1099Required: false,
    vendorCategory: "preferred",
    portalStatus: "registered",
    portalRegistrationDate: "2025-06-01",
    invoiceSubmissionMethod: "Portal",
    onboardingStatus: "complete",
    internalNotes: [
      { text: "Bank details recently changed — verification in progress.", author: "Emma T.", date: "Mar 2, 2026" }
    ],
    riskScore: 22,
    riskLevel: "high",
    vendorTrustScore: "low",
    spendYtd: 234500,
    unusedCredits: 5600,
    matchRate: 71,
    invoiceCountYtd: 18,
    avgInvoiceValue: 13028,
    onTimePaymentRate: 78,
    avgDaysToApproval: 5.5,
    bankChangedFlag: true,
    companyCodes: [
      { companyCode: "UK-400", entityName: "UK Operations", erp: "Oracle", paymentTermCode: "NET45", paymentMethodID: "BACS", paymentBlockIndicator: "N", active: true },
      { companyCode: "FR-500", entityName: "France", erp: "Oracle", paymentTermCode: "NET45", paymentMethodID: "SEPA", paymentBlockIndicator: "N", active: true }
    ],
    bankAccounts: [
      { supplierBankID: "VB-011", BankCountryCode: "GB", BankID: "HBUKGB4B", bankAccountNumber: "XXXXXX5678", bankControlKey: "CHK", bankName: "HSBC UK", bankNumber: "400000", swiftCode: "HBUKGB4B", bankAccountHolderName: "Offshore Consulting LLC", IBAN: "GB76HBUK40000087654321", validFromDate: "2025-11-01", isPrimary: true, bankChangedFlag: true }
    ],
    vatAccounts: [],
    contacts: [
      { contactType: "Finance", contactFullName: "Emma Thompson", contactEmail: "e.thompson@offshoreconsulting.com", contactAddress: "5 St Andrew Square", contactCity: "Edinburgh", contactRegion: "SCT", contactPostalcode: "EH1 3DG", contactCountryCode: "GB", source: "erp" }
    ],
    activity: [
      { type: "bank_changed", title: "Bank details updated in ERP", detail: "New HSBC account added — pending verification", timestamp: "6 days ago" },
      { type: "invoice_received", title: "Invoice INV-2024-0870 received (£18,500)", detail: "Quarterly consulting retainer", timestamp: "Mar 1, 2026" },
    ],
    sourceSystem: "Oracle",
    status: "active",
    reconciliationAccount: "210000",
    memberSince: "May 2024",
    preferredInvoiceFormat: "PDF",
    watchlistFlag: true,
    portalInvitedOn: "2025-05-15",
    portalInvitedBy: "Emma Thompson",
    portalInviteEmail: "e.thompson@offshoreconsulting.com",
    portalLastActivity: "6 days ago",
    portalUsers: [
      { name: "Emma Thompson", email: "e.thompson@offshoreconsulting.com", role: "Admin", lastLogin: "6 days ago", status: "active" }
    ],
    portalCommunicationLog: [
      { date: "Jun 1, 2025", event: "Registration Confirmed", sentTo: "e.thompson@offshoreconsulting.com", sentBy: "System", status: "delivered" },
      { date: "May 15, 2025", event: "Portal Invitation", sentTo: "e.thompson@offshoreconsulting.com", sentBy: "Emma Thompson", status: "delivered" },
    ],
    portalInvoicesSubmitted: 8,
    portalAdoptionRate: 44,
    portalAvgSubmissionTime: 5.0,
  },
  "12": {
    id: "V-1012",
    erpSystemId: "SAP",
    supplierNumber: "V-1012",
    supplierNameLine1: "GreenEnergy Systems",
    supplierCountry: "DE",
    supplierCityName: "Munich",
    regionCode: "BY",
    postalCode: "80331",
    houseNumber: "22",
    streetName: "Marienplatz",
    industry: "Renewable Energy",
    isBlockedForPosting: false,
    isOneTimeSupplier: false,
    taxNumber1: "DE-445566778",
    vatRegistrationNumber: "DE445566778",
    taxJurisdiction: "DE02",
    purchaseOrderCurrency: "EUR",
    accountingClerkEmail: "rechnungen@greenenergy.de",
    supplierPhoneNumber: "+49 89 9876 5432",
    supplierAccountGroup: "Z002",
    whtSubject: false,
    form1099Required: false,
    vendorCategory: "strategic",
    portalStatus: "registered",
    portalRegistrationDate: "2024-11-01",
    invoiceSubmissionMethod: "EDI",
    onboardingStatus: "complete",
    internalNotes: [],
    riskScore: 78,
    riskLevel: "low",
    vendorTrustScore: "high",
    spendYtd: 445600,
    unusedCredits: 0,
    matchRate: 93,
    invoiceCountYtd: 36,
    avgInvoiceValue: 12378,
    onTimePaymentRate: 95,
    avgDaysToApproval: 2.0,
    bankChangedFlag: false,
    companyCodes: [
      { companyCode: "DE-200", entityName: "Germany", erp: "SAP", paymentTermCode: "2/10NET60", paymentMethodID: "SEPA", paymentBlockIndicator: "N", active: true }
    ],
    bankAccounts: [
      { supplierBankID: "VB-012", BankCountryCode: "DE", BankID: "COBADEFF", bankAccountNumber: "XXXXXX1234", bankControlKey: "SAV", bankName: "Commerzbank", bankNumber: "70040041", swiftCode: "COBADEFF", bankAccountHolderName: "GreenEnergy Systems AG", IBAN: "DE27100777770209299700", validFromDate: "2024-06-01", isPrimary: true, bankChangedFlag: false }
    ],
    vatAccounts: [{ supplierCountry: "DE", vatRegistrationNumber: "DE445566778", registrationType: "VAT", verificationStatus: "verified", validFrom: "2023-06-01", source: "erp" }],
    contacts: [
      { contactType: "Sales", contactFullName: "Klaus Weber", contactEmail: "k.weber@greenenergy.de", contactAddress: "22 Marienplatz", contactCity: "Munich", contactRegion: "BY", contactPostalcode: "80331", contactCountryCode: "DE", source: "erp" },
      { contactType: "AP", contactFullName: "Anna Schmidt", contactEmail: "a.schmidt@greenenergy.de", contactAddress: "22 Marienplatz", contactCity: "Munich", contactRegion: "BY", contactPostalcode: "80331", contactCountryCode: "DE", source: "alevate" }
    ],
    activity: [
      { type: "portal_registered", title: "Portal update — Invoice submitted", detail: "INV-2024-1190 submitted via portal", timestamp: "Yesterday, 11:00 AM" },
      { type: "invoice_matched", title: "Invoice INV-2024-1185 matched", detail: "3-way match complete", timestamp: "Mar 4, 2026" },
    ],
    sourceSystem: "SAP",
    status: "active",
    reconciliationAccount: "210000",
    memberSince: "Sep 2024",
    preferredInvoiceFormat: "ZUGFeRD",
    watchlistFlag: false,
    portalInvitedOn: "2024-10-15",
    portalInvitedBy: "Admin",
    portalInviteEmail: "k.weber@greenenergy.de",
    portalLastActivity: "Yesterday, 11:00 AM",
    portalUsers: [
      { name: "Klaus Weber", email: "k.weber@greenenergy.de", role: "Admin", lastLogin: "Yesterday, 11:00 AM", status: "active" },
      { name: "Anna Schmidt", email: "a.schmidt@greenenergy.de", role: "Submitter", lastLogin: "Mar 4, 2026", status: "active" }
    ],
    portalCommunicationLog: [
      { date: "Nov 1, 2024", event: "Registration Confirmed", sentTo: "k.weber@greenenergy.de", sentBy: "System", status: "delivered" },
      { date: "Oct 15, 2024", event: "Portal Invitation", sentTo: "k.weber@greenenergy.de", sentBy: "Admin", status: "delivered" },
    ],
    portalInvoicesSubmitted: 28,
    portalAdoptionRate: 78,
    portalAvgSubmissionTime: 2.8,
  },
  "13": {
    id: "V-1013",
    erpSystemId: "Dynamics",
    supplierNumber: "V-1013",
    supplierNameLine1: "DataSync Technologies",
    supplierCountry: "US",
    supplierCityName: "Seattle",
    regionCode: "WA",
    postalCode: "98101",
    houseNumber: "1200",
    streetName: "Fifth Avenue",
    industry: "Data Integration",
    isBlockedForPosting: false,
    isOneTimeSupplier: false,
    taxNumber1: "US-99-0011223",
    vatRegistrationNumber: "",
    taxJurisdiction: "WA01",
    purchaseOrderCurrency: "USD",
    accountingClerkEmail: "ap@datasync.tech",
    supplierPhoneNumber: "+1 (206) 555-1300",
    supplierAccountGroup: "Z001",
    whtSubject: false,
    form1099Required: false,
    vendorCategory: "preferred",
    portalStatus: "not_invited",
    portalRegistrationDate: "",
    invoiceSubmissionMethod: "Email",
    onboardingStatus: "in_progress",
    internalNotes: [
      { text: "Bank verification pending. High-value supplier — escalate to finance team.", author: "Alex T.", date: "Feb 20, 2026" }
    ],
    riskScore: 35,
    riskLevel: "high",
    vendorTrustScore: "medium",
    spendYtd: 678900,
    unusedCredits: 4200,
    matchRate: 76,
    invoiceCountYtd: 25,
    avgInvoiceValue: 27156,
    onTimePaymentRate: 82,
    avgDaysToApproval: 4.8,
    bankChangedFlag: false,
    companyCodes: [
      { companyCode: "US-100", entityName: "North America HQ", erp: "Dynamics", paymentTermCode: "NET30", paymentMethodID: "ACH", paymentBlockIndicator: "N", active: true },
      { companyCode: "UK-400", entityName: "UK Operations", erp: "Dynamics", paymentTermCode: "NET30", paymentMethodID: "Wire", paymentBlockIndicator: "N", active: true },
      { companyCode: "JP-500", entityName: "Japan", erp: "Dynamics", paymentTermCode: "NET45", paymentMethodID: "Wire", paymentBlockIndicator: "N", active: true }
    ],
    bankAccounts: [
      { supplierBankID: "VB-013", BankCountryCode: "US", BankID: "USCBUS33", bankAccountNumber: "XXXXXX4567", bankControlKey: "CHK", bankName: "US Bank", bankNumber: "73000228", swiftCode: "USCBUS33", bankAccountHolderName: "DataSync Technologies Inc.", IBAN: "", validFromDate: "2024-06-01", isPrimary: true, bankChangedFlag: false }
    ],
    vatAccounts: [],
    contacts: [
      { contactType: "Sales", contactFullName: "Alex Turner", contactEmail: "a.turner@datasync.tech", contactAddress: "1200 Fifth Avenue", contactCity: "Seattle", contactRegion: "WA", contactPostalcode: "98101", contactCountryCode: "US", source: "erp" }
    ],
    activity: [
      { type: "invoice_received", title: "Invoice INV-2024-1150 received ($34,500)", detail: "Data integration platform license", timestamp: "2 weeks ago" },
      { type: "exception_raised", title: "Exception raised — Missing Header PO Reference", detail: "INV-2024-1148 has no PO number", timestamp: "Feb 20, 2026" },
    ],
    sourceSystem: "Dynamics",
    status: "active",
    reconciliationAccount: "160000",
    memberSince: "Jul 2024",
    preferredInvoiceFormat: "PDF",
    watchlistFlag: false,
    portalUsers: [],
    portalCommunicationLog: [],
    portalInvoicesSubmitted: 0,
    portalAdoptionRate: 0,
    portalAvgSubmissionTime: 0,
  },
  "14": {
    id: "V-1014",
    erpSystemId: "SAP",
    supplierNumber: "V-1014",
    supplierNameLine1: "Temp Staff Agency",
    supplierCountry: "US",
    supplierCityName: "Dallas",
    regionCode: "TX",
    postalCode: "75201",
    houseNumber: "1500",
    streetName: "Main Street",
    industry: "Staffing",
    isBlockedForPosting: false,
    isOneTimeSupplier: true,
    taxNumber1: "US-88-9900112",
    vatRegistrationNumber: "",
    taxJurisdiction: "TX02",
    purchaseOrderCurrency: "USD",
    accountingClerkEmail: "billing@tempstaff.com",
    supplierPhoneNumber: "+1 (214) 555-1400",
    supplierAccountGroup: "Z004",
    whtSubject: false,
    form1099Required: true,
    vendorCategory: "one-time",
    portalStatus: "not_invited",
    portalRegistrationDate: "",
    invoiceSubmissionMethod: "Email",
    onboardingStatus: "complete",
    internalNotes: [],
    riskScore: 58,
    riskLevel: "medium",
    vendorTrustScore: "medium",
    spendYtd: 23400,
    unusedCredits: 0,
    matchRate: 88,
    invoiceCountYtd: 6,
    avgInvoiceValue: 3900,
    onTimePaymentRate: 100,
    avgDaysToApproval: 1.0,
    bankChangedFlag: false,
    companyCodes: [
      { companyCode: "US-100", entityName: "North America HQ", erp: "SAP", paymentTermCode: "IMMEDIATE", paymentMethodID: "ACH", paymentBlockIndicator: "N", active: true }
    ],
    bankAccounts: [
      { supplierBankID: "VB-014", BankCountryCode: "US", BankID: "PNCCUS33", bankAccountNumber: "XXXXXX7890", bankControlKey: "CHK", bankName: "PNC Bank", bankNumber: "43000096", swiftCode: "PNCCUS33", bankAccountHolderName: "Temp Staff Agency LLC", IBAN: "", validFromDate: "2025-06-01", isPrimary: true, bankChangedFlag: false }
    ],
    vatAccounts: [],
    contacts: [
      { contactType: "AP", contactFullName: "Nancy White", contactEmail: "nancy@tempstaff.com", contactAddress: "1500 Main Street", contactCity: "Dallas", contactRegion: "TX", contactPostalcode: "75201", contactCountryCode: "US", source: "erp" }
    ],
    activity: [
      { type: "invoice_received", title: "Invoice INV-2024-1050 received ($4,800)", detail: "Temporary staffing services", timestamp: "3 weeks ago" },
    ],
    sourceSystem: "SAP",
    status: "active",
    form1099Box: "NEC Box 1",
    reconciliationAccount: "160000",
    memberSince: "Jun 2025",
    preferredInvoiceFormat: "PDF",
    watchlistFlag: false,
    portalUsers: [],
    portalCommunicationLog: [],
    portalInvoicesSubmitted: 0,
    portalAdoptionRate: 0,
    portalAvgSubmissionTime: 0,
  },
  "15": {
    id: "V-1015",
    erpSystemId: "SAP",
    supplierNumber: "V-1015",
    supplierNameLine1: "Alpha Manufacturing",
    supplierCountry: "MX",
    supplierCityName: "Monterrey",
    regionCode: "NL",
    postalCode: "64000",
    houseNumber: "450",
    streetName: "Av. Constitución",
    industry: "Manufacturing",
    isBlockedForPosting: false,
    isOneTimeSupplier: false,
    taxNumber1: "MX-334455668",
    vatRegistrationNumber: "MX334455668",
    taxJurisdiction: "MX01",
    purchaseOrderCurrency: "MXN",
    accountingClerkEmail: "facturas@alphamfg.mx",
    supplierPhoneNumber: "+52 81 1234 5678",
    supplierAccountGroup: "Z002",
    whtSubject: false,
    form1099Required: false,
    vendorCategory: "preferred",
    portalStatus: "invited",
    portalRegistrationDate: "",
    invoiceSubmissionMethod: "Email",
    onboardingStatus: "in_progress",
    internalNotes: [],
    riskScore: 62,
    riskLevel: "medium",
    vendorTrustScore: "medium",
    spendYtd: 567000,
    unusedCredits: 0,
    matchRate: 80,
    invoiceCountYtd: 42,
    avgInvoiceValue: 13500,
    onTimePaymentRate: 86,
    avgDaysToApproval: 3.5,
    bankChangedFlag: false,
    companyCodes: [
      { companyCode: "MX-400", entityName: "Mexico", erp: "SAP", paymentTermCode: "NET30", paymentMethodID: "Wire", paymentBlockIndicator: "N", active: true }
    ],
    bankAccounts: [
      { supplierBankID: "VB-015", BankCountryCode: "MX", BankID: "BABORKMX", bankAccountNumber: "XXXXXX6789", bankControlKey: "CHK", bankName: "Banorte", bankNumber: "072", swiftCode: "BABORKMX", bankAccountHolderName: "Alpha Manufacturing SA de CV", IBAN: "", validFromDate: "2024-01-01", isPrimary: true, bankChangedFlag: false }
    ],
    vatAccounts: [{ supplierCountry: "MX", vatRegistrationNumber: "MX334455668", registrationType: "RFC", verificationStatus: "verified", validFrom: "2022-01-01", source: "erp" }],
    contacts: [
      { contactType: "AP", contactFullName: "Carlos Rodriguez", contactEmail: "c.rodriguez@alphamfg.mx", contactAddress: "450 Av. Constitución", contactCity: "Monterrey", contactRegion: "NL", contactPostalcode: "64000", contactCountryCode: "MX", source: "erp" }
    ],
    activity: [
      { type: "invoice_received", title: "Invoice INV-2024-1080 received (MX$180,000)", detail: "Manufacturing parts order", timestamp: "1 week ago" },
      { type: "portal_invitation", title: "Portal invitation sent", detail: "Sent to c.rodriguez@alphamfg.mx", timestamp: "Feb 25, 2026" },
    ],
    sourceSystem: "SAP",
    status: "active",
    reconciliationAccount: "210000",
    memberSince: "Jan 2024",
    preferredInvoiceFormat: "CFDI",
    watchlistFlag: false,
    portalInvitedOn: "2026-02-25",
    portalInvitedBy: "Admin",
    portalInviteEmail: "c.rodriguez@alphamfg.mx",
    portalUsers: [],
    portalCommunicationLog: [
      { date: "Feb 25, 2026", event: "Portal Invitation", sentTo: "c.rodriguez@alphamfg.mx", sentBy: "Admin", status: "delivered" },
    ],
    portalInvoicesSubmitted: 0,
    portalAdoptionRate: 0,
    portalAvgSubmissionTime: 0,
  },
  "16": {
    id: "V-1016",
    erpSystemId: "NetSuite",
    supplierNumber: "V-1016",
    supplierNameLine1: "Beta Distribution",
    supplierCountry: "AU",
    supplierCityName: "Sydney",
    regionCode: "NSW",
    postalCode: "2000",
    houseNumber: "100",
    streetName: "George Street",
    industry: "Distribution",
    isBlockedForPosting: false,
    isOneTimeSupplier: false,
    taxNumber1: "AU-223344557",
    vatRegistrationNumber: "AU223344557",
    taxJurisdiction: "AU01",
    purchaseOrderCurrency: "AUD",
    accountingClerkEmail: "accounts@betadist.com.au",
    supplierPhoneNumber: "+61 2 9876 5432",
    supplierAccountGroup: "Z002",
    whtSubject: false,
    form1099Required: false,
    vendorCategory: "preferred",
    portalStatus: "registered",
    portalRegistrationDate: "2025-03-01",
    invoiceSubmissionMethod: "Portal",
    onboardingStatus: "complete",
    internalNotes: [],
    riskScore: 81,
    riskLevel: "low",
    vendorTrustScore: "high",
    spendYtd: 234000,
    unusedCredits: 1800,
    matchRate: 90,
    invoiceCountYtd: 30,
    avgInvoiceValue: 7800,
    onTimePaymentRate: 93,
    avgDaysToApproval: 2.2,
    bankChangedFlag: false,
    companyCodes: [
      { companyCode: "AU-502", entityName: "Australia", erp: "NetSuite", paymentTermCode: "NET45", paymentMethodID: "Wire", paymentBlockIndicator: "N", active: true }
    ],
    bankAccounts: [
      { supplierBankID: "VB-016", BankCountryCode: "AU", BankID: "ANZBAU3M", bankAccountNumber: "XXXXXX2345", bankControlKey: "SAV", bankName: "ANZ Bank", bankNumber: "013000", swiftCode: "ANZBAU3M", bankAccountHolderName: "Beta Distribution Pty Ltd", IBAN: "", validFromDate: "2025-01-01", isPrimary: true, bankChangedFlag: false }
    ],
    vatAccounts: [{ supplierCountry: "AU", vatRegistrationNumber: "AU223344557", registrationType: "GST", verificationStatus: "verified", validFrom: "2023-01-01", source: "erp" }],
    contacts: [
      { contactType: "Sales", contactFullName: "Oliver Scott", contactEmail: "o.scott@betadist.com.au", contactAddress: "100 George Street", contactCity: "Sydney", contactRegion: "NSW", contactPostalcode: "2000", contactCountryCode: "AU", source: "erp" }
    ],
    activity: [
      { type: "invoice_received", title: "Invoice INV-2024-1200 received (A$12,400)", detail: "Distribution services Q1", timestamp: "Today, 9:15 AM" },
      { type: "erp_sync", title: "ERP sync completed", detail: "30 fields updated from NetSuite", timestamp: "Today, 6:00 AM" },
    ],
    sourceSystem: "NetSuite",
    status: "active",
    reconciliationAccount: "210000",
    memberSince: "Feb 2025",
    preferredInvoiceFormat: "PDF",
    watchlistFlag: false,
    portalInvitedOn: "2025-02-15",
    portalInvitedBy: "Admin",
    portalInviteEmail: "o.scott@betadist.com.au",
    portalLastActivity: "Today, 9:15 AM",
    portalUsers: [
      { name: "Oliver Scott", email: "o.scott@betadist.com.au", role: "Admin", lastLogin: "Today, 9:15 AM", status: "active" }
    ],
    portalCommunicationLog: [
      { date: "Mar 1, 2025", event: "Registration Confirmed", sentTo: "o.scott@betadist.com.au", sentBy: "System", status: "delivered" },
      { date: "Feb 15, 2025", event: "Portal Invitation", sentTo: "o.scott@betadist.com.au", sentBy: "Admin", status: "delivered" },
    ],
    portalInvoicesSubmitted: 15,
    portalAdoptionRate: 50,
    portalAvgSubmissionTime: 3.5,
  },
  "17": {
    id: "V-1017",
    erpSystemId: "Oracle",
    supplierNumber: "V-1017",
    supplierNameLine1: "Gamma Services Ltd.",
    supplierCountry: "FR",
    supplierCityName: "Paris",
    regionCode: "IDF",
    postalCode: "75001",
    houseNumber: "8",
    streetName: "Rue de Rivoli",
    industry: "Professional Services",
    isBlockedForPosting: false,
    isOneTimeSupplier: false,
    taxNumber1: "FR-112233446",
    vatRegistrationNumber: "FR112233446",
    taxJurisdiction: "FR01",
    purchaseOrderCurrency: "EUR",
    accountingClerkEmail: "comptabilite@gammaservices.fr",
    supplierPhoneNumber: "+33 1 2345 6789",
    supplierAccountGroup: "Z002",
    whtSubject: false,
    form1099Required: false,
    vendorCategory: "strategic",
    portalStatus: "registered",
    portalRegistrationDate: "2025-05-01",
    invoiceSubmissionMethod: "Portal",
    onboardingStatus: "complete",
    internalNotes: [],
    riskScore: 75,
    riskLevel: "low",
    vendorTrustScore: "high",
    spendYtd: 189000,
    unusedCredits: 0,
    matchRate: 89,
    invoiceCountYtd: 20,
    avgInvoiceValue: 9450,
    onTimePaymentRate: 92,
    avgDaysToApproval: 2.8,
    bankChangedFlag: false,
    companyCodes: [
      { companyCode: "FR-500", entityName: "France", erp: "Oracle", paymentTermCode: "NET30", paymentMethodID: "SEPA", paymentBlockIndicator: "N", active: true }
    ],
    bankAccounts: [
      { supplierBankID: "VB-017", BankCountryCode: "FR", BankID: "BNPAFRPP", bankAccountNumber: "XXXXXX8901", bankControlKey: "SAV", bankName: "BNP Paribas", bankNumber: "30004", swiftCode: "BNPAFRPP", bankAccountHolderName: "Gamma Services SARL", IBAN: "FR7630004000031234567890143", validFromDate: "2025-01-01", isPrimary: true, bankChangedFlag: false }
    ],
    vatAccounts: [{ supplierCountry: "FR", vatRegistrationNumber: "FR112233446", registrationType: "VAT", verificationStatus: "verified", validFrom: "2021-01-01", source: "erp" }],
    contacts: [
      { contactType: "Finance", contactFullName: "Pierre Dubois", contactEmail: "p.dubois@gammaservices.fr", contactAddress: "8 Rue de Rivoli", contactCity: "Paris", contactRegion: "IDF", contactPostalcode: "75001", contactCountryCode: "FR", source: "erp" },
      { contactType: "AP", contactFullName: "Marie Laurent", contactEmail: "m.laurent@gammaservices.fr", contactAddress: "8 Rue de Rivoli", contactCity: "Paris", contactRegion: "IDF", contactPostalcode: "75001", contactCountryCode: "FR", source: "alevate" }
    ],
    activity: [
      { type: "invoice_received", title: "Invoice INV-2024-1180 received (€15,200)", detail: "Consulting services February", timestamp: "Yesterday, 4:30 PM" },
      { type: "invoice_matched", title: "Invoice INV-2024-1175 matched", detail: "2-way match complete", timestamp: "Mar 4, 2026" },
    ],
    sourceSystem: "Oracle",
    status: "active",
    reconciliationAccount: "210000",
    memberSince: "Apr 2025",
    preferredInvoiceFormat: "Factur-X",
    watchlistFlag: false,
    portalInvitedOn: "2025-04-15",
    portalInvitedBy: "Admin",
    portalInviteEmail: "p.dubois@gammaservices.fr",
    portalLastActivity: "Yesterday, 4:30 PM",
    portalUsers: [
      { name: "Pierre Dubois", email: "p.dubois@gammaservices.fr", role: "Admin", lastLogin: "Yesterday, 4:30 PM", status: "active" }
    ],
    portalCommunicationLog: [
      { date: "May 1, 2025", event: "Registration Confirmed", sentTo: "p.dubois@gammaservices.fr", sentBy: "System", status: "delivered" },
      { date: "Apr 15, 2025", event: "Portal Invitation", sentTo: "p.dubois@gammaservices.fr", sentBy: "Admin", status: "delivered" },
    ],
    portalInvoicesSubmitted: 12,
    portalAdoptionRate: 60,
    portalAvgSubmissionTime: 3.0,
  },
  "18": {
    id: "V-1018",
    erpSystemId: "SAP",
    supplierNumber: "V-1018",
    supplierNameLine1: "Delta Contractors",
    supplierCountry: "CA",
    supplierCityName: "Toronto",
    regionCode: "ON",
    postalCode: "M5H 2N2",
    houseNumber: "100",
    streetName: "King Street West",
    industry: "Construction",
    isBlockedForPosting: false,
    isOneTimeSupplier: false,
    taxNumber1: "CA-778899002",
    vatRegistrationNumber: "CA778899002",
    taxJurisdiction: "CA01",
    purchaseOrderCurrency: "CAD",
    accountingClerkEmail: "ap@deltacontractors.ca",
    supplierPhoneNumber: "+1 (416) 555-1800",
    supplierAccountGroup: "Z002",
    whtSubject: false,
    form1099Required: false,
    vendorCategory: "preferred",
    portalStatus: "invited",
    portalRegistrationDate: "",
    invoiceSubmissionMethod: "Email",
    onboardingStatus: "in_progress",
    internalNotes: [
      { text: "Bank details recently changed — awaiting verification from treasury.", author: "Sophie M.", date: "Mar 3, 2026" }
    ],
    riskScore: 48,
    riskLevel: "medium",
    vendorTrustScore: "medium",
    spendYtd: 456000,
    unusedCredits: 2500,
    matchRate: 77,
    invoiceCountYtd: 32,
    avgInvoiceValue: 14250,
    onTimePaymentRate: 84,
    avgDaysToApproval: 4.0,
    bankChangedFlag: true,
    companyCodes: [
      { companyCode: "CA-300", entityName: "Canada", erp: "SAP", paymentTermCode: "NET60", paymentMethodID: "Wire", paymentBlockIndicator: "N", active: true },
      { companyCode: "MX-400", entityName: "Mexico", erp: "SAP", paymentTermCode: "NET60", paymentMethodID: "Wire", paymentBlockIndicator: "N", active: true }
    ],
    bankAccounts: [
      { supplierBankID: "VB-018", BankCountryCode: "CA", BankID: "ROYCCAT2", bankAccountNumber: "XXXXXX5678", bankControlKey: "CHK", bankName: "Royal Bank of Canada", bankNumber: "003", swiftCode: "ROYCCAT2", bankAccountHolderName: "Delta Contractors Ltd", IBAN: "", validFromDate: "2025-11-01", isPrimary: true, bankChangedFlag: true }
    ],
    vatAccounts: [{ supplierCountry: "CA", vatRegistrationNumber: "CA778899002", registrationType: "GST/HST", verificationStatus: "pending", validFrom: "2024-03-01", source: "erp" }],
    contacts: [
      { contactType: "Finance", contactFullName: "Sophie Martin", contactEmail: "s.martin@deltacontractors.ca", contactAddress: "100 King Street West", contactCity: "Toronto", contactRegion: "ON", contactPostalcode: "M5H 2N2", contactCountryCode: "CA", source: "erp" }
    ],
    activity: [
      { type: "bank_changed", title: "Bank details updated in ERP", detail: "New RBC account — pending verification", timestamp: "5 days ago" },
      { type: "invoice_received", title: "Invoice INV-2024-1160 received (C$45,000)", detail: "Construction services Phase 3", timestamp: "Mar 1, 2026" },
    ],
    sourceSystem: "SAP",
    status: "active",
    reconciliationAccount: "210000",
    memberSince: "Aug 2024",
    preferredInvoiceFormat: "PDF",
    watchlistFlag: false,
    portalInvitedOn: "2026-02-28",
    portalInvitedBy: "Admin",
    portalInviteEmail: "s.martin@deltacontractors.ca",
    portalUsers: [],
    portalCommunicationLog: [
      { date: "Feb 28, 2026", event: "Portal Invitation", sentTo: "s.martin@deltacontractors.ca", sentBy: "Admin", status: "delivered" },
    ],
    portalInvoicesSubmitted: 0,
    portalAdoptionRate: 0,
    portalAvgSubmissionTime: 0,
  },
  "19": {
    id: "V-1019",
    erpSystemId: "SAP",
    supplierNumber: "V-1019",
    supplierNameLine1: "Legacy Imports Co.",
    supplierCountry: "US",
    supplierCityName: "Boston",
    regionCode: "MA",
    postalCode: "02110",
    houseNumber: "50",
    streetName: "Federal Street",
    industry: "Import/Export",
    isBlockedForPosting: false,
    isOneTimeSupplier: false,
    taxNumber1: "US-44-5566779",
    vatRegistrationNumber: "",
    taxJurisdiction: "MA01",
    purchaseOrderCurrency: "USD",
    accountingClerkEmail: "ap@legacyimports.com",
    supplierPhoneNumber: "+1 (617) 555-1900",
    supplierAccountGroup: "Z001",
    whtSubject: false,
    form1099Required: false,
    vendorCategory: "standard",
    portalStatus: "not_invited",
    portalRegistrationDate: "",
    invoiceSubmissionMethod: "Email",
    onboardingStatus: "complete",
    internalNotes: [
      { text: "Inactive supplier — no orders in 60+ days. Review for potential archival.", author: "Admin", date: "Feb 10, 2026" }
    ],
    riskScore: 42,
    riskLevel: "medium",
    vendorTrustScore: "medium",
    spendYtd: 123400,
    unusedCredits: 0,
    matchRate: 83,
    invoiceCountYtd: 14,
    avgInvoiceValue: 8814,
    onTimePaymentRate: 88,
    avgDaysToApproval: 3.2,
    bankChangedFlag: false,
    companyCodes: [
      { companyCode: "US-100", entityName: "North America HQ", erp: "SAP", paymentTermCode: "NET30", paymentMethodID: "ACH", paymentBlockIndicator: "N", active: true }
    ],
    bankAccounts: [
      { supplierBankID: "VB-019", BankCountryCode: "US", BankID: "BKBOUS33", bankAccountNumber: "XXXXXX9012", bankControlKey: "CHK", bankName: "Bank of Boston", bankNumber: "11000015", swiftCode: "BKBOUS33", bankAccountHolderName: "Legacy Imports Co.", IBAN: "", validFromDate: "2023-06-01", isPrimary: true, bankChangedFlag: false }
    ],
    vatAccounts: [],
    contacts: [],
    activity: [
      { type: "invoice_received", title: "Invoice INV-2024-0950 received ($8,200)", detail: "Imported goods Q4 2025", timestamp: "2 weeks ago" },
    ],
    sourceSystem: "SAP",
    status: "inactive",
    reconciliationAccount: "160000",
    memberSince: "Jun 2023",
    preferredInvoiceFormat: "PDF",
    watchlistFlag: false,
    portalUsers: [],
    portalCommunicationLog: [],
    portalInvoicesSubmitted: 0,
    portalAdoptionRate: 0,
    portalAvgSubmissionTime: 0,
  },
  "20": {
    id: "V-1020",
    erpSystemId: "Oracle",
    supplierNumber: "V-1020",
    supplierNameLine1: "Unknown Vendor LLC",
    supplierCountry: "GB",
    supplierCityName: "Manchester",
    regionCode: "MAN",
    postalCode: "M1 1AE",
    houseNumber: "25",
    streetName: "Deansgate",
    industry: "Miscellaneous",
    isBlockedForPosting: false,
    isOneTimeSupplier: false,
    taxNumber1: "",
    vatRegistrationNumber: "",
    taxJurisdiction: "UK03",
    purchaseOrderCurrency: "GBP",
    accountingClerkEmail: "info@unknownvendor.co.uk",
    supplierPhoneNumber: "+44 161 555 0200",
    supplierAccountGroup: "Z003",
    whtSubject: false,
    form1099Required: false,
    vendorCategory: "standard",
    portalStatus: "not_invited",
    portalRegistrationDate: "",
    invoiceSubmissionMethod: "Email",
    onboardingStatus: "in_progress",
    internalNotes: [
      { text: "Supplier inactive. No tax documentation on file. Do not process new invoices until verified.", author: "Admin", date: "Jan 20, 2026" }
    ],
    riskScore: 38,
    riskLevel: "high",
    vendorTrustScore: "low",
    spendYtd: 67800,
    unusedCredits: 0,
    matchRate: 65,
    invoiceCountYtd: 8,
    avgInvoiceValue: 8475,
    onTimePaymentRate: 70,
    avgDaysToApproval: 7.0,
    bankChangedFlag: false,
    companyCodes: [
      { companyCode: "UK-400", entityName: "UK Operations", erp: "Oracle", paymentTermCode: "NET45", paymentMethodID: "BACS", paymentBlockIndicator: "N", active: true }
    ],
    bankAccounts: [
      { supplierBankID: "VB-020", BankCountryCode: "GB", BankID: "NWBKGB2L", bankAccountNumber: "XXXXXX3456", bankControlKey: "CHK", bankName: "NatWest", bankNumber: "600000", swiftCode: "NWBKGB2L", bankAccountHolderName: "Unknown Vendor LLC", IBAN: "GB82NWBK60000012345678", validFromDate: "2024-01-01", isPrimary: true, bankChangedFlag: false }
    ],
    vatAccounts: [],
    contacts: [],
    activity: [
      { type: "invoice_received", title: "Invoice INV-2024-0900 received (£6,500)", detail: "Miscellaneous services", timestamp: "1 month ago" },
    ],
    sourceSystem: "Oracle",
    status: "inactive",
    reconciliationAccount: "210000",
    memberSince: "Jan 2024",
    preferredInvoiceFormat: "PDF",
    watchlistFlag: false,
    portalUsers: [],
    portalCommunicationLog: [],
    portalInvoicesSubmitted: 0,
    portalAdoptionRate: 0,
    portalAvgSubmissionTime: 0,
  },
};

function getSupplierById(urlId: string): SupplierData | null {
  if (mockSuppliers[urlId]) return mockSuppliers[urlId];
  for (const key of Object.keys(mockSuppliers)) {
    if (mockSuppliers[key].id === urlId || mockSuppliers[key].supplierNumber === urlId) {
      return mockSuppliers[key];
    }
  }
  return null;
}

const countryNames: Record<string, string> = {
  US: "United States",
  CA: "Canada",
  GB: "United Kingdom",
  DE: "Germany",
  FR: "France",
  JP: "Japan",
  SG: "Singapore",
  AU: "Australia",
  MX: "Mexico",
  IN: "India",
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value);

const formatDate = (dateStr: string) => {
  if (!dateStr) return "\u2014";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

const getInitials = (name: string) => {
  const parts = name.split(" ").filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return name.substring(0, 2).toUpperCase();
};

const gradientPresets = [
  "from-[#4A1259] to-[#8C1C58]",
  "from-[#1E3A5F] to-[#2E86AB]",
  "from-[#2D1B69] to-[#8B5CF6]",
  "from-[#0F4C3A] to-[#16A34A]",
  "from-[#7C2D12] to-[#EA580C]",
  "from-[#1E40AF] to-[#3B82F6]",
];

const getGradient = (id: string) => {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
  return gradientPresets[Math.abs(hash) % gradientPresets.length];
};

function ErpBadge({ erp }: { erp: string }) {
  const colors: Record<string, string> = {
    SAP: "bg-[#0070F3] text-white",
    Oracle: "bg-[#C74634] text-white",
    NetSuite: "bg-[#009EDB] text-white",
    Dynamics: "bg-teal-600 text-white",
  };
  return (
    <Badge data-testid="badge-erp" className={`${colors[erp] || "bg-gray-500 text-white"} border-0 text-[11px] uppercase px-2 py-0`}>
      {erp}
    </Badge>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "active") {
    return (
      <Badge data-testid="badge-status" className="bg-[#DCFCE7] text-[#16A34A] dark:bg-green-900/30 dark:text-green-400 border-0 gap-1">
        <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] dark:bg-green-400 inline-block" />
        Active
      </Badge>
    );
  }
  if (status === "blocked") {
    return (
      <Badge data-testid="badge-status" className="bg-[#FEE2E2] text-[#E53935] dark:bg-red-900/30 dark:text-red-400 border-0 gap-1">
        Blocked
      </Badge>
    );
  }
  return (
    <Badge data-testid="badge-status" className="bg-[#FEF9C3] text-[#CA8A04] dark:bg-yellow-900/30 dark:text-yellow-400 border-0 gap-1">
      Pending
    </Badge>
  );
}

function VendorCategoryBadge({ category }: { category: string }) {
  const colorMap: Record<string, string> = {
    strategic: "bg-[#E35284]/15 text-[#E35284]",
    preferred: "bg-[#04999A]/15 text-[#04999A]",
    standard: "bg-[#E5E7E8] text-[#374151] dark:bg-gray-700 dark:text-gray-300",
    occasional: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
    one_time: "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400",
    "one-time": "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400",
    high_risk: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
    "high risk": "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
  };
  const labelMap: Record<string, string> = {
    strategic: "Strategic",
    preferred: "Preferred",
    standard: "Standard",
    occasional: "Occasional",
    one_time: "One-Time",
    "one-time": "One-Time",
    high_risk: "High Risk",
    "high risk": "High Risk",
  };
  const label = labelMap[category] || (category.charAt(0).toUpperCase() + category.slice(1));
  return (
    <Badge data-testid="badge-vendor-category" className={`${colorMap[category] || colorMap["standard"]} border-0`}>
      {label}
    </Badge>
  );
}


function RiskScoreGauge({ score }: { score: number }) {
  const getColor = () => {
    if (score >= 70) return "#16A34A";
    if (score >= 40) return "#F59E0B";
    return "#E53935";
  };
  const getLabel = () => {
    if (score >= 70) return "Low Risk";
    if (score >= 40) return "Medium Risk";
    return "High Risk";
  };
  const color = getColor();
  const radius = 54;
  const circumference = Math.PI * radius;
  const progress = (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2" data-testid="gauge-risk-score">
      <svg width="140" height="80" viewBox="0 0 140 80">
        <path
          d="M 10 75 A 54 54 0 0 1 130 75"
          fill="none"
          stroke="hsl(var(--muted))"
          strokeWidth="10"
          strokeLinecap="round"
          opacity="0.2"
        />
        <path
          d="M 10 75 A 54 54 0 0 1 130 75"
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${progress} ${circumference}`}
        />
        <text x="70" y="65" textAnchor="middle" fontSize="28" fontWeight="700" fill={color}>
          {score}
        </text>
      </svg>
      <span className="text-sm font-medium" style={{ color }} data-testid="text-risk-label">
        {getLabel()}
      </span>
    </div>
  );
}

function TrustScorePill({ level }: { level: string }) {
  const segments = ["low", "medium", "high"];
  const colors: Record<string, string> = { low: "bg-[#E53935]", medium: "bg-[#F59E0B]", high: "bg-[#16A34A]" };
  return (
    <div className="flex gap-1 w-full" data-testid="pill-trust-score">
      {segments.map((seg) => (
        <div
          key={seg}
          className={`h-3 flex-1 rounded-full transition-opacity ${colors[seg]} ${level === seg ? "opacity-100" : "opacity-20"}`}
        />
      ))}
    </div>
  );
}

function SectionCard({ title, children, onEdit, editMode }: { title: string; children: React.ReactNode; onEdit?: () => void; editMode?: boolean }) {
  return (
    <Card className={`${editMode ? "border-2 border-primary" : ""}`} data-testid={`card-${title.toLowerCase().replace(/\s+/g, "-")}`}>
      <CardContent className="p-5">
        <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          {onEdit && (
            <Button variant="ghost" size="icon" onClick={onEdit} data-testid={`button-edit-${title.toLowerCase().replace(/\s+/g, "-")}`}>
              <Edit className="h-4 w-4" />
            </Button>
          )}
        </div>
        {children}
      </CardContent>
    </Card>
  );
}

function FieldGrid({ fields }: { fields: { label: string; value: React.ReactNode; locked?: boolean; mono?: boolean }[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
      {fields.map((f) => (
        <div key={f.label} className="flex flex-col gap-0.5">
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            {f.label}
            {f.locked && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Lock className="h-3 w-3 text-muted-foreground/60" />
                </TooltipTrigger>
                <TooltipContent>This field is managed by your ERP system. Changes must be made in the ERP.</TooltipContent>
              </Tooltip>
            )}
          </span>
          <span className={`text-sm text-foreground ${f.mono ? "font-mono" : ""}`}>
            {f.value || "\u2014"}
          </span>
        </div>
      ))}
    </div>
  );
}

type TabId = "overview" | "identity" | "banking" | "contacts" | "tax" | "portal" | "activity";

const tabs: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "identity", label: "Identity", icon: Building2 },
  { id: "banking", label: "Banking", icon: CreditCard },
  { id: "contacts", label: "Contacts", icon: Users },
  { id: "tax", label: "Tax & Compliance", icon: Shield },
  { id: "portal", label: "Portal", icon: Globe },
  { id: "activity", label: "Activity", icon: Clock },
];

export default function SupplierProfile() {
  const { hasAction } = useRoleImpersonation();
  const [, params] = useRoute("/suppliers/:supplierId");
  const supplierId = params?.supplierId || "1";
  const supplier = getSupplierById(supplierId);
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [revealedAccounts, setRevealedAccounts] = useState<Set<string>>(new Set());
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<EditableSupplierFields | null>(null);
  const [watchlistFlag, setWatchlistFlag] = useState(supplier?.watchlistFlag ?? false);
  const [trustScore, setTrustScore] = useState(supplier?.vendorTrustScore ?? "medium");
  const [pendingTrustValue, setPendingTrustValue] = useState<string | null>(null);
  const [trustJustification, setTrustJustification] = useState("");
  const [showTrustDialog, setShowTrustDialog] = useState(false);
  const [internalNotes, setInternalNotes] = useState(supplier?.internalNotes ?? []);
  const [contacts, setContacts] = useState(supplier?.contacts ?? []);
  const [showAddContactModal, setShowAddContactModal] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [editingContactIndex, setEditingContactIndex] = useState<number | null>(null);
  const [showDeleteContactDialog, setShowDeleteContactDialog] = useState(false);
  const [deletingContactIndex, setDeletingContactIndex] = useState<number | null>(null);
  const [showAddVATModal, setShowAddVATModal] = useState(false);
  const [vatAccounts, setVatAccounts] = useState(supplier?.vatAccounts ?? []);
  const [portalStatus, setPortalStatus] = useState(supplier?.portalStatus ?? "not_invited");
  const [portalUsers, setPortalUsers] = useState<PortalUser[]>(supplier?.portalUsers ?? []);
  const [portalCommLog, setPortalCommLog] = useState<PortalCommEntry[]>(supplier?.portalCommunicationLog ?? []);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState("2 hours ago");
  const [bankChangeAcknowledged, setBankChangeAcknowledged] = useState(false);
  const [showDeactivateDialog, setShowDeactivateDialog] = useState(false);
  const [showReactivateDialog, setShowReactivateDialog] = useState(false);
  const [showInviteUserModal, setShowInviteUserModal] = useState(false);
  const [showRevokeUserDialog, setShowRevokeUserDialog] = useState(false);
  const [revokingUserIndex, setRevokingUserIndex] = useState<number | null>(null);
  const [showSendInvitationModal, setShowSendInvitationModal] = useState(false);
  const [showResendDialog, setShowResendDialog] = useState(false);
  const [showCancelInviteDialog, setShowCancelInviteDialog] = useState(false);
  const [showSendMessageModal, setShowSendMessageModal] = useState(false);
  const [showERPChangeModal, setShowERPChangeModal] = useState(false);
  const [erpChangeContext, setErpChangeContext] = useState("");
  const [showBlockDialog, setShowBlockDialog] = useState(false);
  const [showDiscardDialog, setShowDiscardDialog] = useState(false);
  const [deactivationInfo, setDeactivationInfo] = useState({ date: "", by: "", reason: "" });
  const { toast } = useToast();

  useEffect(() => {
    setIsEditing(false);
    setEditData(null);
    if (supplier) {
      setWatchlistFlag(supplier.watchlistFlag);
      setTrustScore(supplier.vendorTrustScore);
      setInternalNotes(supplier.internalNotes);
      setContacts(supplier.contacts);
      setVatAccounts(supplier.vatAccounts);
      setPortalStatus(supplier.portalStatus);
      setPortalUsers(supplier.portalUsers);
      setPortalCommLog(supplier.portalCommunicationLog);
      setBankChangeAcknowledged(false);
      setDeactivationInfo({ date: "", by: "", reason: "" });
    }
  }, [supplierId]);

  const startEditing = useCallback(() => {
    if (!supplier) return;
    setEditData(getEditableFields(supplier));
    setIsEditing(true);
    setActiveTab("identity");
  }, [supplier]);

  const cancelEditing = useCallback(() => {
    if (editData && supplier && hasEditChanges(supplier, editData)) {
      setShowDiscardDialog(true);
      return;
    }
    setIsEditing(false);
    setEditData(null);
  }, [editData, supplier]);

  const confirmDiscard = useCallback(() => {
    setShowDiscardDialog(false);
    setIsEditing(false);
    setEditData(null);
  }, []);

  const saveEditing = useCallback(() => {
    if (!supplier || !editData) return;
    if (!hasEditChanges(supplier, editData)) {
      cancelEditing();
      return;
    }
    supplier.vendorCategory = editData.vendorCategory;
    supplier.invoiceSubmissionMethod = editData.invoiceSubmissionMethod;
    supplier.preferredInvoiceFormat = editData.preferredInvoiceFormat;
    setIsEditing(false);
    setEditData(null);
    toast({ title: "Changes saved", description: "Supplier details have been updated successfully." });
  }, [supplier, editData, toast, cancelEditing]);

  const updateField = useCallback(<K extends keyof EditableSupplierFields>(field: K, value: EditableSupplierFields[K]) => {
    setEditData((prev) => prev ? { ...prev, [field]: value } : prev);
  }, []);

  const handleTrustDropdownChange = (newValue: string) => {
    if (newValue !== trustScore) {
      setPendingTrustValue(newValue);
      setTrustJustification("");
      setShowTrustDialog(true);
    }
  };

  const handleTrustConfirm = () => {
    if (pendingTrustValue && trustJustification.trim().length >= 10) {
      setTrustScore(pendingTrustValue);
      setShowTrustDialog(false);
      setPendingTrustValue(null);
      setTrustJustification("");
      toast({ title: `Supplier Trust updated to ${pendingTrustValue === "high" ? "High" : pendingTrustValue === "medium" ? "Medium" : "Low"}`, description: "Change logged to Activity." });
    }
  };

  const handleAddNote = (text: string) => {
    const newNote = { text, author: "Mohanraja Sivakumar", date: new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) };
    setInternalNotes(prev => [newNote, ...prev]);
    toast({ title: "Note added" });
  };

  const handleSaveContact = (form: Omit<Contact, "source">) => {
    const contact: Contact = { ...form, source: "alevate" as const };
    if (editingContactIndex !== null) {
      setContacts(prev => prev.map((c, i) => i === editingContactIndex ? contact : c));
      toast({ title: "Contact updated" });
    } else {
      setContacts(prev => [...prev, contact]);
      toast({ title: "Contact added" });
    }
    setShowAddContactModal(false);
    setEditingContact(null);
    setEditingContactIndex(null);
  };

  const handleDeleteContact = () => {
    if (deletingContactIndex !== null) {
      setContacts(prev => prev.filter((_, i) => i !== deletingContactIndex));
      toast({ title: "Contact deleted" });
    }
    setShowDeleteContactDialog(false);
    setDeletingContactIndex(null);
  };

  const handleAddVAT = (country: string, vatNumber: string, registrationType?: string, verificationStatus?: string, validFrom?: string, validTo?: string) => {
    setVatAccounts(prev => [...prev, { supplierCountry: country, vatRegistrationNumber: vatNumber, registrationType, verificationStatus: verificationStatus || "pending", validFrom, validTo, source: "alevate" as const }]);
    toast({ title: "VAT registration added" });
  };

  const addCommLogEntry = (event: string, sentTo: string) => {
    setPortalCommLog(prev => [{
      date: new Date().toISOString(),
      event,
      sentTo,
      sentBy: "Mohanraja Sivakumar",
      status: "delivered" as const,
    }, ...prev]);
  };

  const handleDeactivatePortal = (reason: string) => {
    const now = new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
    setPortalStatus("deactivated");
    setDeactivationInfo({ date: now, by: "Mohanraja Sivakumar", reason });
    addCommLogEntry("Portal Deactivated", supplier.accountingClerkEmail);
    toast({ title: `Portal access deactivated for ${supplier.supplierNameLine1}` });
  };

  const handleReactivatePortal = () => {
    setPortalStatus("registered");
    addCommLogEntry("Portal Re-activated", supplier.accountingClerkEmail);
    toast({ title: `Portal access re-activated for ${supplier.supplierNameLine1}` });
  };

  const handleSendInvitation = (email: string) => {
    setPortalStatus("invited");
    addCommLogEntry("Portal Invitation", email);
    toast({ title: `Portal invitation sent to ${email}` });
  };

  const handleResendInvitation = () => {
    addCommLogEntry("Portal Invitation Resent", supplier.portalInviteEmail || supplier.accountingClerkEmail);
    toast({ title: `Invitation resent to ${supplier.portalInviteEmail || supplier.accountingClerkEmail}` });
  };

  const handleCancelInvitation = () => {
    setPortalStatus("not_invited");
    toast({ title: "Portal invitation cancelled" });
  };

  const handleInviteUser = (form: { fullName: string; email: string; role: string }) => {
    setPortalUsers(prev => [...prev, {
      name: form.fullName,
      email: form.email,
      role: form.role,
      lastLogin: "\u2014",
      status: "invited" as const,
    }]);
    addCommLogEntry("Portal Invitation", form.email);
    toast({ title: `Portal invitation sent to ${form.email}` });
  };

  const handleRevokeUser = () => {
    if (revokingUserIndex !== null) {
      const user = portalUsers[revokingUserIndex];
      setPortalUsers(prev => prev.map((u, i) => i === revokingUserIndex ? { ...u, status: "revoked" as const } : u));
      toast({ title: `Portal access revoked for ${user.name}` });
    }
    setShowRevokeUserDialog(false);
    setRevokingUserIndex(null);
  };

  const handleSendPortalMessage = (subject: string, _message: string) => {
    addCommLogEntry("Portal Message", "All portal users");
    toast({ title: `Message sent to ${supplier.supplierNameLine1}'s portal`, description: `Subject: ${subject}` });
  };

  const handleSync = async () => {
    setIsSyncing(true);
    await new Promise(resolve => setTimeout(resolve, 2500));
    setIsSyncing(false);
    setLastSyncTime("Just now");
    toast({ title: "ERP sync completed", description: `3 fields updated from ${supplier.sourceSystem}` });
  };

  const handleAcknowledgeBankChange = () => {
    setBankChangeAcknowledged(true);
    toast({ title: "Bank change acknowledged" });
  };

  const handleRequestERPChange = (data: { changeType: string; description: string; priority: string }) => {
    toast({ title: "ERP change request submitted", description: `Task #${Math.floor(1000 + Math.random() * 9000)} created — Priority: ${data.priority}` });
  };

  if (!supplier) {
    return (
      <div className="flex items-center justify-center h-full p-8">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Supplier Not Found</h2>
          <p className="text-muted-foreground mb-4">The supplier you&apos;re looking for doesn&apos;t exist.</p>
          <Link href="/suppliers">
            <Button variant="outline" data-testid="link-back-suppliers">Back to Suppliers</Button>
          </Link>
        </div>
      </div>
    );
  }

  const toggleReveal = (bankId: string) => {
    setRevealedAccounts((prev) => {
      const next = new Set(prev);
      if (next.has(bankId)) next.delete(bankId);
      else next.add(bankId);
      return next;
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied to clipboard" });
  };

  const getRiskColor = (score: number) => {
    if (score >= 70) return "text-[#16A34A]";
    if (score >= 40) return "text-[#F59E0B]";
    return "text-[#E53935]";
  };

  return (
    <>
    <div className="flex flex-col h-full overflow-auto bg-background" data-testid="page-supplier-profile">
      <div className="px-6 pt-4 pb-2">
        <nav className="flex items-center gap-1 text-[13px]" data-testid="breadcrumb">
          <Link href="/suppliers" className="text-[hsl(var(--link))] hover:underline" data-testid="link-breadcrumb-suppliers">
            Suppliers
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-foreground">{supplier.supplierNameLine1}</span>
        </nav>
      </div>

      <div className="px-6 pb-4 border-b border-[hsl(var(--card-border))]">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            <Avatar className={`h-14 w-14 bg-gradient-to-br ${getGradient(supplier.id)}`} data-testid="avatar-supplier">
              <AvatarFallback className="bg-transparent text-white text-xl font-bold">
                {getInitials(supplier.supplierNameLine1)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-semibold text-foreground" data-testid="text-supplier-name">
                {supplier.supplierNameLine1}
              </h1>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className="text-[13px] text-muted-foreground font-mono" data-testid="text-supplier-id">
                  {supplier.supplierNumber}
                </span>
                <Separator orientation="vertical" className="h-4" />
                <span className="text-[13px]">{supplier.supplierCountry}</span>
                <ErpBadge erp={supplier.sourceSystem} />
                <StatusBadge status={supplier.status} />
              </div>
              <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground flex-wrap">
                <span>Last synced: {lastSyncTime}</span>
                <span>&middot;</span>
                <span>+{supplier.companyCodes.length} entities</span>
                {supplier.memberSince && (
                  <>
                    <span>&middot;</span>
                    <span>Member since {supplier.memberSince}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className={`toggle-elevate ${watchlistFlag ? "toggle-elevated" : ""}`}
                  onClick={() => {
                    const next = !watchlistFlag;
                    setWatchlistFlag(next);
                    toast({ title: next ? "Added to your Watchlist" : "Removed from your Watchlist" });
                  }}
                  data-testid="button-watchlist-toggle"
                >
                  {watchlistFlag ? <Star className="h-4 w-4 text-[#F59E0B]" /> : <StarOff className="h-4 w-4" />}
                </Button>
              </TooltipTrigger>
              <TooltipContent className="max-w-[260px] text-xs">
                {watchlistFlag ? "Remove from watchlist" : "Add supplier to watchlist to receive alerts for risk, banking, portal, and compliance changes."}
              </TooltipContent>
            </Tooltip>
            <Button variant="outline" size="sm" onClick={handleSync} disabled={isSyncing} data-testid="button-sync-now">
              <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${isSyncing ? "animate-spin" : ""}`} />
              {isSyncing ? "Syncing..." : "Sync Now"}
            </Button>
            {isEditing ? (
              <>
                <Button variant="outline" onClick={cancelEditing} data-testid="button-cancel-edit">
                  <X className="h-4 w-4 mr-1.5" />
                  Cancel
                </Button>
                <Button
                  onClick={saveEditing}
                  disabled={!editData || !hasEditChanges(supplier, editData)}
                  data-testid="button-save-supplier"
                >
                  <Save className="h-4 w-4 mr-1.5" />
                  Save Changes
                </Button>
              </>
            ) : (
              hasAction("suppliers", "edit") && (
                <Button variant="outline" onClick={startEditing} data-testid="button-edit-supplier">
                  <Edit className="h-4 w-4 mr-1.5" />
                  Edit Alevate Fields
                </Button>
              )
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" data-testid="button-more-actions">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setShowSendInvitationModal(true)} data-testid="menu-send-invitation">
                  <Mail className="h-4 w-4 mr-2" />
                  Send Portal Invitation
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShowDeactivateDialog(true)} data-testid="menu-deactivate-portal">
                  <Ban className="h-4 w-4 mr-2" />
                  Deactivate Portal Access
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => { setErpChangeContext("Supplier master data change request"); setShowERPChangeModal(true); }} data-testid="menu-request-erp-change">
                  <Edit className="h-4 w-4 mr-2" />
                  Request ERP Supplier Change
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => toast({ title: "Export started", description: "Supplier data is being prepared for download." })} data-testid="menu-export-data">
                  <Download className="h-4 w-4 mr-2" />
                  Export Supplier Data
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setShowBlockDialog(true)} data-testid="menu-block-supplier" className="text-destructive">
                  <Ban className="h-4 w-4 mr-2" />
                  Block in Alevate
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-0 mt-4 border rounded-md border-[hsl(var(--card-border))] bg-card divide-x divide-[hsl(var(--card-border))]" data-testid="kpi-strip">
          <KpiTile label="Spend YTD" value={formatCurrency(supplier.spendYtd)} sub="+12% vs last year" />
          <KpiTile label="Risk Score" value={String(supplier.riskScore)} sub={supplier.riskLevel === "low" ? "Low Risk" : supplier.riskLevel === "medium" ? "Medium Risk" : "High Risk"} valueColor={getRiskColor(supplier.riskScore)} tooltip="Operational, compliance, and payment risk based on exceptions, blocks, bank changes, tax validation, and invoice error patterns." />
          <KpiTile label="Match Rate" value={`${supplier.matchRate}%`} sub="Last 90 days" />
          <KpiTile label="Open Credit Balance" value={supplier.unusedCredits > 0 ? `+${formatCurrency(supplier.unusedCredits)}` : formatCurrency(0)} sub={supplier.unusedCredits > 0 ? "Across open credit notes" : "No open credits"} valueColor={supplier.unusedCredits > 0 ? "text-primary" : undefined} />
          <KpiTile label="Trust Score" value={supplier.vendorTrustScore === "high" ? "High" : supplier.vendorTrustScore === "medium" ? "Medium" : "Low"} sub="Supplier Trust" tooltip="Supplier reliability based on payment history, bank stability, portal adoption, tax validation, and historical exception rate." />
        </div>
      </div>

      <div className="sticky top-0 z-30 bg-card border-b border-[hsl(var(--card-border))] px-6">
        <div className="flex items-center gap-1 overflow-x-auto" data-testid="tab-bar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const showContactBadge = tab.id === "contacts" && supplier.contacts.length > 1;
            const showTaxBadge = tab.id === "tax" && (supplier.whtSubject || supplier.form1099Required);
            const portalDotColor = tab.id === "portal" ? (
              portalStatus === "registered" || portalStatus === "active" ? "bg-[#16A34A]" :
              portalStatus === "invited" ? "bg-[#F59E0B]" :
              portalStatus === "deactivated" ? "bg-[#E53935]" :
              "bg-gray-400"
            ) : null;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  isActive
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
                data-testid={`tab-${tab.id}`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
                {showContactBadge && (
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0 min-w-0">
                    {supplier.contacts.length}
                  </Badge>
                )}
                {showTaxBadge && (
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                )}
                {portalDotColor && (
                  <span className={`h-2 w-2 rounded-full ${portalDotColor}`} data-testid="indicator-portal-status" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 p-6">
        {activeTab === "overview" && <OverviewTab supplier={supplier} trustScore={trustScore} onTrustChange={handleTrustDropdownChange} internalNotes={internalNotes} onAddNote={handleAddNote} portalStatus={portalStatus} onNavigateTab={setActiveTab} />}
        {activeTab === "identity" && (
          <IdentityTab
            supplier={supplier}
            isEditing={isEditing}
            editData={editData}
            updateField={updateField}
            onSave={saveEditing}
            onCancel={cancelEditing}
          />
        )}
        {activeTab === "banking" && (
          <BankingTab
            supplier={supplier}
            revealedAccounts={revealedAccounts}
            toggleReveal={toggleReveal}
            copyToClipboard={copyToClipboard}
            toast={toast}
            bankChangeAcknowledged={bankChangeAcknowledged}
            onAcknowledge={handleAcknowledgeBankChange}
            onRequestERPChange={(ctx) => { setErpChangeContext(ctx); setShowERPChangeModal(true); }}
          />
        )}
        {activeTab === "contacts" && (
          <ContactsTab
            supplier={supplier}
            contacts={contacts}
            toast={toast}
            onAddContact={() => { setEditingContact(null); setEditingContactIndex(null); setShowAddContactModal(true); }}
            onEditContact={(contact, idx) => { setEditingContact(contact); setEditingContactIndex(idx); setShowAddContactModal(true); }}
            onDeleteContact={(idx) => { setDeletingContactIndex(idx); setShowDeleteContactDialog(true); }}
            onMarkPrimary={(idx) => {
              setContacts(prev => prev.map((c, i) => ({ ...c, isPrimary: i === idx })));
              toast({ title: "Primary contact updated", description: `${contacts[idx]?.contactFullName} is now the primary contact.` });
            }}
          />
        )}
        {activeTab === "tax" && (
          <TaxComplianceTab supplier={supplier} vatAccounts={vatAccounts} onAddVAT={() => setShowAddVATModal(true)} onDeleteVAT={(idx) => { setVatAccounts(prev => prev.filter((_, i) => i !== idx)); toast({ title: "VAT account removed" }); }} />
        )}
        {activeTab === "portal" && (
          <PortalTab
            supplier={supplier}
            toast={toast}
            portalStatus={portalStatus}
            portalUsers={portalUsers}
            portalCommLog={portalCommLog}
            onDeactivate={() => setShowDeactivateDialog(true)}
            onReactivate={() => setShowReactivateDialog(true)}
            onSendInvitation={() => setShowSendInvitationModal(true)}
            onResendInvitation={() => setShowResendDialog(true)}
            onCancelInvitation={() => setShowCancelInviteDialog(true)}
            onInviteUser={() => setShowInviteUserModal(true)}
            onRevokeUser={(idx) => { setRevokingUserIndex(idx); setShowRevokeUserDialog(true); }}
            onSendMessage={() => setShowSendMessageModal(true)}
            deactivationInfo={deactivationInfo}
            isEditing={isEditing}
            editData={editData}
            updateField={updateField}
          />
        )}
        {activeTab === "activity" && (
          <ActivityTab supplier={supplier} />
        )}
      </div>
    </div>

    <Dialog open={showTrustDialog} onOpenChange={(open) => { if (!open) { setShowTrustDialog(false); setPendingTrustValue(null); } }}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle>Override Supplier Trust Score</DialogTitle>
          <DialogDescription>
            You are changing the trust score from <strong>{trustScore === "high" ? "High" : trustScore === "medium" ? "Medium" : "Low"}</strong> to{" "}
            <strong>{pendingTrustValue === "high" ? "High" : pendingTrustValue === "medium" ? "Medium" : "Low"}</strong>. A justification is required and will be logged to the Activity feed.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-4">
          <div className="flex items-center justify-center gap-3 py-2">
            <Badge variant="outline" className="text-sm">{trustScore === "high" ? "High" : trustScore === "medium" ? "Medium" : "Low"}</Badge>
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
            <Badge className={`text-sm ${pendingTrustValue === "high" ? "bg-green-600" : pendingTrustValue === "medium" ? "bg-amber-500" : "bg-red-500"}`}>
              {pendingTrustValue === "high" ? "High" : pendingTrustValue === "medium" ? "Medium" : "Low"}
            </Badge>
          </div>
          <div className="space-y-2">
            <Label>Justification <span className="text-destructive">*</span></Label>
            <Textarea
              placeholder="Explain why this trust score is being changed (minimum 10 characters)..."
              value={trustJustification}
              onChange={(e) => setTrustJustification(e.target.value)}
              className="min-h-[80px]"
              autoFocus
              data-testid="input-trust-justification"
            />
            <p className="text-xs text-muted-foreground">{trustJustification.length}/10 minimum characters</p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => { setShowTrustDialog(false); setPendingTrustValue(null); }}>Cancel</Button>
          <Button onClick={handleTrustConfirm} disabled={trustJustification.trim().length < 10} data-testid="button-confirm-trust-override">Confirm Override</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <AddContactModal
      isOpen={showAddContactModal}
      onClose={() => { setShowAddContactModal(false); setEditingContact(null); setEditingContactIndex(null); }}
      onSave={handleSaveContact}
      editingContact={editingContact}
    />

    <DeleteContactDialog
      isOpen={showDeleteContactDialog}
      onClose={() => { setShowDeleteContactDialog(false); setDeletingContactIndex(null); }}
      onConfirm={handleDeleteContact}
      contactName={deletingContactIndex !== null ? contacts[deletingContactIndex]?.contactFullName || "" : ""}
    />

    <AddVATAccountModal
      isOpen={showAddVATModal}
      onClose={() => setShowAddVATModal(false)}
      onSave={handleAddVAT}
    />

    <DeactivatePortalDialog
      isOpen={showDeactivateDialog}
      onClose={() => setShowDeactivateDialog(false)}
      onConfirm={handleDeactivatePortal}
      supplierName={supplier.supplierNameLine1}
    />
    <ReactivatePortalDialog
      isOpen={showReactivateDialog}
      onClose={() => setShowReactivateDialog(false)}
      onConfirm={handleReactivatePortal}
      supplierName={supplier.supplierNameLine1}
    />
    <SendPortalInvitationModal
      isOpen={showSendInvitationModal}
      onClose={() => setShowSendInvitationModal(false)}
      onSend={handleSendInvitation}
      defaultEmail={supplier.portalInviteEmail || supplier.accountingClerkEmail}
    />
    <ResendInvitationDialog
      isOpen={showResendDialog}
      onClose={() => setShowResendDialog(false)}
      onConfirm={handleResendInvitation}
      email={supplier.portalInviteEmail || supplier.accountingClerkEmail}
    />
    <CancelInvitationDialog
      isOpen={showCancelInviteDialog}
      onClose={() => setShowCancelInviteDialog(false)}
      onConfirm={handleCancelInvitation}
    />
    <InvitePortalUserModal
      isOpen={showInviteUserModal}
      onClose={() => setShowInviteUserModal(false)}
      onInvite={handleInviteUser}
    />
    <RevokePortalUserDialog
      isOpen={showRevokeUserDialog}
      onClose={() => { setShowRevokeUserDialog(false); setRevokingUserIndex(null); }}
      onConfirm={handleRevokeUser}
      userName={revokingUserIndex !== null && portalUsers[revokingUserIndex] ? portalUsers[revokingUserIndex].name : ""}
    />
    <SendPortalMessageModal
      isOpen={showSendMessageModal}
      onClose={() => setShowSendMessageModal(false)}
      onSend={handleSendPortalMessage}
      supplierName={supplier.supplierNameLine1}
    />
    <RequestERPChangeModal
      isOpen={showERPChangeModal}
      onClose={() => setShowERPChangeModal(false)}
      onSubmit={handleRequestERPChange}
      context={erpChangeContext}
      erp={supplier.sourceSystem}
    />
    <BlockVendorDialog
      isOpen={showBlockDialog}
      onClose={() => setShowBlockDialog(false)}
      supplierName={supplier.supplierNameLine1}
    />

    <Dialog open={showDiscardDialog} onOpenChange={(open) => !open && setShowDiscardDialog(false)}>
      <DialogContent className="max-w-sm" data-testid="dialog-discard-changes">
        <DialogHeader>
          <DialogTitle>Discard supplier changes?</DialogTitle>
          <DialogDescription>
            You have unsaved changes. If you cancel now, your changes will be lost and cannot be recovered.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => setShowDiscardDialog(false)} data-testid="button-keep-editing">
            Keep Editing
          </Button>
          <Button variant="destructive" onClick={confirmDiscard} data-testid="button-confirm-discard">
            Discard Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </>
  );
}

function InternalNotesCard({ notes, onAddNote }: { notes: { text: string; author: string; date: string }[]; onAddNote: (text: string) => void }) {
  const [isAdding, setIsAdding] = useState(false);
  const [noteText, setNoteText] = useState("");

  const handleSave = () => {
    if (noteText.trim()) {
      onAddNote(noteText.trim());
      setNoteText("");
      setIsAdding(false);
    }
  };

  return (
    <SectionCard title="Internal Notes">
      <div className="space-y-3">
        {!isAdding ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsAdding(true)}
            data-testid="button-add-note"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Add Note
          </Button>
        ) : (
          <div className="space-y-2">
            <Textarea
              placeholder="Type your note here..."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              className="min-h-[80px]"
              autoFocus
              data-testid="input-note-text"
            />
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={handleSave} disabled={!noteText.trim()} data-testid="button-save-note">
                <Save className="h-3.5 w-3.5 mr-1.5" />
                Save
              </Button>
              <Button variant="ghost" size="sm" onClick={() => { setIsAdding(false); setNoteText(""); }} data-testid="button-cancel-note">
                Cancel
              </Button>
            </div>
          </div>
        )}

        {notes.length > 0 ? (
          notes.map((note, i) => (
            <div key={i} className="bg-secondary/50 rounded-md p-3" data-testid={`note-item-${i}`}>
              <p className="text-sm italic text-foreground">&ldquo;{note.text}&rdquo;</p>
              <p className="text-xs text-muted-foreground mt-1">&mdash; {note.author} &middot; {note.date}</p>
            </div>
          ))
        ) : !isAdding ? (
          <p className="text-sm text-muted-foreground py-2">No internal notes yet.</p>
        ) : null}
      </div>
    </SectionCard>
  );
}

function AddContactModal({ isOpen, onClose, onSave, editingContact }: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (form: Omit<Contact, "source">) => void;
  editingContact: Contact | null;
}) {
  const [formData, setFormData] = useState({
    contactType: "",
    contactFullName: "",
    contactEmail: "",
    contactPhone: "",
    contactAddress: "",
    contactCity: "",
    contactRegion: "",
    contactPostalcode: "",
    contactCountryCode: "",
    isPrimary: false,
  });

  useEffect(() => {
    if (isOpen) {
      if (editingContact) {
        setFormData({
          contactType: editingContact.contactType,
          contactFullName: editingContact.contactFullName,
          contactEmail: editingContact.contactEmail,
          contactPhone: editingContact.contactPhone || "",
          contactAddress: editingContact.contactAddress,
          contactCity: editingContact.contactCity,
          contactRegion: editingContact.contactRegion,
          contactPostalcode: editingContact.contactPostalcode,
          contactCountryCode: editingContact.contactCountryCode,
          isPrimary: editingContact.isPrimary ?? false,
        });
      } else {
        setFormData({ contactType: "", contactFullName: "", contactEmail: "", contactPhone: "", contactAddress: "", contactCity: "", contactRegion: "", contactPostalcode: "", contactCountryCode: "", isPrimary: false });
      }
    }
  }, [isOpen, editingContact]);

  const handleSubmit = () => {
    if (formData.contactFullName.trim() && formData.contactEmail.trim()) {
      onSave(formData);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{editingContact ? "Edit Contact" : "Add Contact"}</DialogTitle>
          <DialogDescription>
            {editingContact ? "Update the contact details below." : "Fill in the contact details below. This contact will be managed by Alevate."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Full Name <span className="text-destructive">*</span></Label>
              <Input value={formData.contactFullName} onChange={(e) => setFormData(p => ({ ...p, contactFullName: e.target.value }))} placeholder="Jane Doe" data-testid="input-contact-name" />
            </div>
            <div className="space-y-2">
              <Label>Contact Type</Label>
              <Select value={formData.contactType} onValueChange={(v) => setFormData(p => ({ ...p, contactType: v }))}>
                <SelectTrigger data-testid="select-contact-type"><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="AP Contact">AP Contact</SelectItem>
                  <SelectItem value="Payment Contact">Payment Contact</SelectItem>
                  <SelectItem value="Tax Contact">Tax Contact</SelectItem>
                  <SelectItem value="Sales Contact">Sales Contact</SelectItem>
                  <SelectItem value="Escalation Contact">Escalation Contact</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Email <span className="text-destructive">*</span></Label>
              <Input type="email" value={formData.contactEmail} onChange={(e) => setFormData(p => ({ ...p, contactEmail: e.target.value }))} placeholder="jane@example.com" data-testid="input-contact-email" />
            </div>
            <div className="space-y-2">
              <Label>Phone Number</Label>
              <Input type="tel" value={formData.contactPhone} onChange={(e) => setFormData(p => ({ ...p, contactPhone: e.target.value }))} placeholder="+1 (555) 000-0000" data-testid="input-contact-phone" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Address</Label>
            <Input value={formData.contactAddress} onChange={(e) => setFormData(p => ({ ...p, contactAddress: e.target.value }))} placeholder="123 Main St" data-testid="input-contact-address" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>City</Label>
              <Input value={formData.contactCity} onChange={(e) => setFormData(p => ({ ...p, contactCity: e.target.value }))} data-testid="input-contact-city" />
            </div>
            <div className="space-y-2">
              <Label>Region / State</Label>
              <Input value={formData.contactRegion} onChange={(e) => setFormData(p => ({ ...p, contactRegion: e.target.value }))} data-testid="input-contact-region" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Postal Code</Label>
              <Input value={formData.contactPostalcode} onChange={(e) => setFormData(p => ({ ...p, contactPostalcode: e.target.value }))} data-testid="input-contact-postal" />
            </div>
            <div className="space-y-2">
              <Label>Country Code</Label>
              <Input value={formData.contactCountryCode} onChange={(e) => setFormData(p => ({ ...p, contactCountryCode: e.target.value }))} placeholder="US" data-testid="input-contact-country" />
            </div>
          </div>
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="isPrimary"
              checked={formData.isPrimary}
              onChange={(e) => setFormData(p => ({ ...p, isPrimary: e.target.checked }))}
              className="h-4 w-4 rounded border-input accent-primary cursor-pointer"
              data-testid="checkbox-is-primary"
            />
            <Label htmlFor="isPrimary" className="cursor-pointer text-sm font-normal">
              Mark as Primary Contact
            </Label>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={!formData.contactFullName.trim() || !formData.contactEmail.trim()} data-testid="button-save-contact">
            {editingContact ? "Save Changes" : "Add Contact"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DeleteContactDialog({ isOpen, onClose, onConfirm, contactName }: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  contactName: string;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Delete Contact</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete <strong>{contactName}</strong>? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button variant="destructive" onClick={onConfirm} data-testid="button-confirm-delete-contact">Delete</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AddVATAccountModal({ isOpen, onClose, onSave }: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (country: string, vatNumber: string, registrationType?: string, verificationStatus?: string, validFrom?: string, validTo?: string) => void;
}) {
  const [country, setCountry] = useState("");
  const [vatNumber, setVatNumber] = useState("");
  const [registrationType, setRegistrationType] = useState("");
  const [verificationStatus, setVerificationStatus] = useState("pending");
  const [validFrom, setValidFrom] = useState("");
  const [validTo, setValidTo] = useState("");

  useEffect(() => {
    if (isOpen) {
      setCountry("");
      setVatNumber("");
      setRegistrationType("");
      setVerificationStatus("pending");
      setValidFrom("");
      setValidTo("");
    }
  }, [isOpen]);

  const handleSubmit = () => {
    if (country.trim() && vatNumber.trim()) {
      onSave(country.trim(), vatNumber.trim(), registrationType || undefined, verificationStatus || undefined, validFrom || undefined, validTo || undefined);
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add Supplemental Tax Registration</DialogTitle>
          <DialogDescription>
            Add a supplemental VAT / GST registration. This entry will be managed by Alevate and will not sync back to your ERP.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Country <span className="text-destructive">*</span></Label>
              <Input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="e.g. DE" data-testid="input-vat-country" />
            </div>
            <div className="space-y-2">
              <Label>Registration Type</Label>
              <Select value={registrationType} onValueChange={setRegistrationType}>
                <SelectTrigger data-testid="select-vat-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="VAT">VAT</SelectItem>
                  <SelectItem value="GST">GST</SelectItem>
                  <SelectItem value="JCT">JCT (Japan)</SelectItem>
                  <SelectItem value="TIN/EIN">TIN / EIN</SelectItem>
                  <SelectItem value="RFC">RFC (Mexico)</SelectItem>
                  <SelectItem value="GST/HST">GST / HST (Canada)</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Registration Number <span className="text-destructive">*</span></Label>
            <Input value={vatNumber} onChange={(e) => setVatNumber(e.target.value)} placeholder="e.g. DE123456789" data-testid="input-vat-number" />
          </div>
          <div className="space-y-2">
            <Label>Verification Status</Label>
            <Select value={verificationStatus} onValueChange={setVerificationStatus}>
              <SelectTrigger data-testid="select-vat-status">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="verified">Verified</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="unverified">Unverified</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Valid From</Label>
              <Input type="date" value={validFrom} onChange={(e) => setValidFrom(e.target.value)} data-testid="input-vat-valid-from" />
            </div>
            <div className="space-y-2">
              <Label>Valid To <span className="text-xs text-muted-foreground">(optional)</span></Label>
              <Input type="date" value={validTo} onChange={(e) => setValidTo(e.target.value)} data-testid="input-vat-valid-to" />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={!country.trim() || !vatNumber.trim()} data-testid="button-save-vat">Add Supplemental Registration</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DeactivatePortalDialog({ isOpen, onClose, onConfirm, supplierName }: { isOpen: boolean; onClose: () => void; onConfirm: (reason: string) => void; supplierName: string }) {
  const [reason, setReason] = useState("");
  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Deactivate Portal Access</DialogTitle>
          <DialogDescription>
            This will immediately revoke portal access for all users at {supplierName}. They will no longer be able to submit invoices or view payment status through the portal.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <Label>Reason for deactivation</Label>
          <Textarea placeholder="Enter reason..." value={reason} onChange={(e) => setReason(e.target.value)} data-testid="input-deactivation-reason" />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} data-testid="button-cancel-deactivate">Cancel</Button>
          <Button variant="destructive" onClick={() => { onConfirm(reason || "No reason provided"); setReason(""); onClose(); }} data-testid="button-confirm-deactivate">
            <Ban className="h-4 w-4 mr-1.5" />
            Deactivate Portal
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ReactivatePortalDialog({ isOpen, onClose, onConfirm, supplierName }: { isOpen: boolean; onClose: () => void; onConfirm: () => void; supplierName: string }) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Re-activate Portal Access</DialogTitle>
          <DialogDescription>
            This will restore portal access for {supplierName}. All previously active portal users will regain access. A notification email will be sent.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} data-testid="button-cancel-reactivate">Cancel</Button>
          <Button onClick={() => { onConfirm(); onClose(); }} data-testid="button-confirm-reactivate">
            <RefreshCw className="h-4 w-4 mr-1.5" />
            Re-activate Portal
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function SendPortalInvitationModal({ isOpen, onClose, onSend, defaultEmail }: { isOpen: boolean; onClose: () => void; onSend: (email: string) => void; defaultEmail: string }) {
  const [email, setEmail] = useState(defaultEmail);
  useEffect(() => { if (isOpen) setEmail(defaultEmail); }, [isOpen, defaultEmail]);
  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Send Portal Invitation</DialogTitle>
          <DialogDescription>
            An invitation email will be sent to the supplier contact allowing them to register for the Alevate Supplier Portal.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <Label>Email Address</Label>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="supplier@example.com" data-testid="input-invite-email" />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} data-testid="button-cancel-send-invite">Cancel</Button>
          <Button disabled={!email.includes("@")} onClick={() => { onSend(email); onClose(); }} data-testid="button-confirm-send-invite">
            <Send className="h-4 w-4 mr-1.5" />
            Send Invitation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ResendInvitationDialog({ isOpen, onClose, onConfirm, email }: { isOpen: boolean; onClose: () => void; onConfirm: () => void; email: string }) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Resend Portal Invitation</DialogTitle>
          <DialogDescription>
            A new invitation email will be sent to <span className="font-medium text-foreground">{email}</span>. The previous invitation link will be invalidated.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} data-testid="button-cancel-resend">Cancel</Button>
          <Button onClick={() => { onConfirm(); onClose(); }} data-testid="button-confirm-resend">
            <RefreshCw className="h-4 w-4 mr-1.5" />
            Resend Invitation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CancelInvitationDialog({ isOpen, onClose, onConfirm }: { isOpen: boolean; onClose: () => void; onConfirm: () => void }) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cancel Portal Invitation</DialogTitle>
          <DialogDescription>
            The pending invitation will be cancelled and the invitation link will no longer be valid. You can send a new invitation at any time.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} data-testid="button-cancel-cancel-invite">Keep Invitation</Button>
          <Button variant="destructive" onClick={() => { onConfirm(); onClose(); }} data-testid="button-confirm-cancel-invite">
            <XCircle className="h-4 w-4 mr-1.5" />
            Cancel Invitation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function InvitePortalUserModal({ isOpen, onClose, onInvite }: { isOpen: boolean; onClose: () => void; onInvite: (form: { fullName: string; email: string; role: string }) => void }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Viewer");
  const resetAndClose = () => { setFullName(""); setEmail(""); setRole("Viewer"); onClose(); };
  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) resetAndClose(); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite Portal User</DialogTitle>
          <DialogDescription>
            Send an invitation to a new user to access this supplier's portal account.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Full Name</Label>
            <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full name" data-testid="input-user-fullname" />
          </div>
          <div className="space-y-1.5">
            <Label>Email Address</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="user@supplier.com" data-testid="input-user-email" />
          </div>
          <div className="space-y-1.5">
            <Label>Role</Label>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger data-testid="select-user-role">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Admin">Admin</SelectItem>
                <SelectItem value="Submitter">Submitter</SelectItem>
                <SelectItem value="Viewer">Viewer</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={resetAndClose} data-testid="button-cancel-invite-user">Cancel</Button>
          <Button disabled={!fullName.trim() || !email.includes("@")} onClick={() => { onInvite({ fullName: fullName.trim(), email, role }); resetAndClose(); }} data-testid="button-confirm-invite-user">
            <UserPlus className="h-4 w-4 mr-1.5" />
            Send Invitation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function RevokePortalUserDialog({ isOpen, onClose, onConfirm, userName }: { isOpen: boolean; onClose: () => void; onConfirm: () => void; userName: string }) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Revoke Portal Access</DialogTitle>
          <DialogDescription>
            This will immediately revoke portal access for <span className="font-medium text-foreground">{userName}</span>. They will no longer be able to log in to the Alevate Supplier Portal.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} data-testid="button-cancel-revoke">Cancel</Button>
          <Button variant="destructive" onClick={() => { onConfirm(); onClose(); }} data-testid="button-confirm-revoke">
            Revoke Access
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function SendPortalMessageModal({ isOpen, onClose, onSend, supplierName }: { isOpen: boolean; onClose: () => void; onSend: (subject: string, message: string) => void; supplierName: string }) {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const resetAndClose = () => { setSubject(""); setMessage(""); onClose(); };
  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) resetAndClose(); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Send Portal Message</DialogTitle>
          <DialogDescription>
            Send a message to all portal users at {supplierName}. The message will appear in their portal inbox.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Subject</Label>
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Message subject" data-testid="input-message-subject" />
          </div>
          <div className="space-y-1.5">
            <Label>Message</Label>
            <Textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Type your message..." className="min-h-[120px]" data-testid="input-message-body" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={resetAndClose} data-testid="button-cancel-message">Cancel</Button>
          <Button disabled={!subject.trim() || !message.trim()} onClick={() => { onSend(subject.trim(), message.trim()); resetAndClose(); }} data-testid="button-confirm-message">
            <Send className="h-4 w-4 mr-1.5" />
            Send Message
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function RequestERPChangeModal({ isOpen, onClose, onSubmit, context, erp }: { isOpen: boolean; onClose: () => void; onSubmit: (data: { changeType: string; description: string; priority: string }) => void; context: string; erp: string }) {
  const [changeType, setChangeType] = useState("bank_details");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const resetAndClose = () => { setChangeType("bank_details"); setDescription(""); setPriority("Medium"); onClose(); };
  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) resetAndClose(); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Request ERP Change</DialogTitle>
          <DialogDescription>
            Submit a change request to the {erp} administration team. {context && `Context: ${context}`}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Change Type</Label>
            <Select value={changeType} onValueChange={setChangeType}>
              <SelectTrigger data-testid="select-change-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bank_details">Bank Details Update</SelectItem>
                <SelectItem value="payment_terms">Payment Terms Change</SelectItem>
                <SelectItem value="address">Address Update</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the change needed..." className="min-h-[100px]" data-testid="input-change-description" />
          </div>
          <div className="space-y-1.5">
            <Label>Priority</Label>
            <Select value={priority} onValueChange={setPriority}>
              <SelectTrigger data-testid="select-change-priority">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Low">Low</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Critical">Critical</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={resetAndClose} data-testid="button-cancel-erp-change">Cancel</Button>
          <Button disabled={!description.trim()} onClick={() => { onSubmit({ changeType, description: description.trim(), priority }); resetAndClose(); }} data-testid="button-confirm-erp-change">
            Submit Request
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function BlockVendorDialog({ isOpen, onClose, supplierName }: { isOpen: boolean; onClose: () => void; supplierName: string }) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Block Supplier</DialogTitle>
          <DialogDescription>
            Blocking {supplierName} must be done in the ERP system. This action cannot be performed from Alevate.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-start gap-3 p-3 rounded-md bg-muted/50 text-sm text-muted-foreground">
          <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <span>
            To block this supplier, navigate to your ERP system and update the supplier master record. The block status will be reflected in Alevate on the next sync.
          </span>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} data-testid="button-close-block-info">Understood</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function KpiTile({ label, value, sub, valueColor, badge, tooltip }: { label: string; value: string; sub: string; valueColor?: string; badge?: React.ReactNode; tooltip?: string }) {
  const inner = (
    <div className={`flex flex-col items-center justify-center py-3 px-4 gap-0.5 text-center ${tooltip ? "cursor-help" : ""}`}>
      <span className="text-[11px] text-muted-foreground uppercase tracking-wide flex items-center gap-1">
        {label}
        {tooltip && <Info className="h-3 w-3 text-muted-foreground/60" />}
      </span>
      {badge ? (
        <div className="mt-1">{badge}</div>
      ) : (
        <span className={`text-xl font-semibold ${valueColor || "text-foreground"}`}>{value}</span>
      )}
      <span className="text-xs text-muted-foreground">{sub}</span>
    </div>
  );
  if (tooltip) {
    return (
      <Tooltip>
        <TooltipTrigger asChild><div>{inner}</div></TooltipTrigger>
        <TooltipContent className="max-w-[240px] text-xs">{tooltip}</TooltipContent>
      </Tooltip>
    );
  }
  return inner;
}

function OverviewTab({ supplier, trustScore, onTrustChange, internalNotes, onAddNote, portalStatus, onNavigateTab }: {
  supplier: SupplierData;
  trustScore: string;
  onTrustChange: (v: string) => void;
  internalNotes: { text: string; author: string; date: string }[];
  onAddNote: (text: string) => void;
  portalStatus: string;
  onNavigateTab: (tab: string) => void;
}) {
  const portalStatusLabel =
    portalStatus === "registered" || portalStatus === "active" ? "Active"
    : portalStatus === "invited" ? "Invitation Sent"
    : portalStatus === "deactivated" ? "Deactivated"
    : "Not Invited";

  const paymentTermCodes = supplier.companyCodes.map(cc => cc.paymentTermCode).filter(Boolean);
  const paymentTermsVary = paymentTermCodes.length > 1 && new Set(paymentTermCodes).size > 1;
  const displayPaymentTerms = paymentTermsVary ? "Varies by entity" : (paymentTermCodes[0] || "—");

  const paymentMethodIDs = supplier.companyCodes.map(cc => cc.paymentMethodID).filter(Boolean);
  const paymentMethodsVary = paymentMethodIDs.length > 1 && new Set(paymentMethodIDs).size > 1;
  const displayPaymentMethod = paymentMethodsVary ? "Varies by entity" : (paymentMethodIDs[0] || "—");

  const blockStatuses = supplier.companyCodes.map(cc => cc.paymentBlockIndicator);
  const anyBlocked = blockStatuses.some(b => b && b !== "N");
  const blocksVary = blockStatuses.length > 1 && new Set(blockStatuses).size > 1;
  const displayPaymentBlockStatus = blocksVary
    ? <span className="text-sm text-muted-foreground">Varies by entity</span>
    : anyBlocked
      ? <span className="text-sm font-medium text-[#E53935]">Blocked</span>
      : <span className="text-sm text-muted-foreground">None</span>;

  const intelligenceItems: { icon: typeof CheckCircle2; color: string; text: string; severity: "green" | "amber" | "red" | "neutral"; ctaLabel?: string; ctaTab?: string }[] = [
    supplier.unusedCredits > 0
      ? { icon: AlertTriangle, color: "#F59E0B", text: `Open credit balance: ${formatCurrency(supplier.unusedCredits)} across open credit notes`, severity: "amber", ctaLabel: "View credit notes", ctaTab: "overview" }
      : { icon: CheckCircle2, color: "#16A34A", text: "No open credit balance outstanding", severity: "green" },
    supplier.bankChangedFlag
      ? { icon: AlertTriangle, color: "#E53935", text: "Bank details changed recently — verify before processing payments", severity: "red", ctaLabel: "View banking", ctaTab: "banking" }
      : { icon: CheckCircle2, color: "#16A34A", text: "Bank details stable — no recent changes", severity: "green", ctaLabel: "View banking", ctaTab: "banking" },
    supplier.riskScore < 40
      ? { icon: AlertTriangle, color: "#E53935", text: `High risk score (${supplier.riskScore}) — requires attention`, severity: "red", ctaLabel: "View risk details", ctaTab: "overview" }
      : supplier.riskScore < 70
        ? { icon: AlertTriangle, color: "#F59E0B", text: `Medium risk score (${supplier.riskScore}) — monitor closely`, severity: "amber", ctaLabel: "View risk details", ctaTab: "overview" }
        : { icon: CheckCircle2, color: "#16A34A", text: `Low risk score (${supplier.riskScore}) — no concerns`, severity: "green", ctaLabel: "View risk details", ctaTab: "overview" },
    { icon: AlertTriangle, color: "#F59E0B", text: "2 invoice exceptions in the last 90 days", severity: "amber", ctaLabel: "View exceptions", ctaTab: "activity" },
    portalStatus === "registered" || portalStatus === "active"
      ? { icon: CheckCircle2, color: "#16A34A", text: "Supplier Portal registered and active", severity: "green", ctaLabel: "View portal", ctaTab: "portal" }
      : portalStatus === "invited"
        ? { icon: AlertTriangle, color: "#F59E0B", text: "Portal invitation pending — supplier not yet registered", severity: "amber", ctaLabel: "View portal", ctaTab: "portal" }
        : { icon: Info, color: "#6B7280", text: "Supplier not yet invited to Alevate Portal", severity: "neutral", ctaLabel: "View portal", ctaTab: "portal" },
    { icon: ShieldCheck, color: "#16A34A", text: "No active compliance issues", severity: "green", ctaLabel: "View compliance", ctaTab: "tax" },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_0.54fr] gap-5">
      <div className="flex flex-col gap-5">
        <SectionCard title="Supplier Summary">
          <FieldGrid
            fields={[
              { label: "Legal Name", value: supplier.supplierNameLine1 },
              { label: "Supplier Number", value: (
                <span className="flex items-center gap-1.5">
                  <span className="font-mono">{supplier.supplierNumber}</span>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button onClick={() => navigator.clipboard.writeText(supplier.supplierNumber)} data-testid="button-copy-supplier-id">
                        <Copy className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>Copy to clipboard</TooltipContent>
                  </Tooltip>
                </span>
              )},
              { label: "ERP System", value: <ErpBadge erp={supplier.sourceSystem} /> },
              { label: "Country", value: countryNames[supplier.supplierCountry] ? `${countryNames[supplier.supplierCountry]} (${supplier.supplierCountry})` : supplier.supplierCountry },
              { label: "Status", value: <StatusBadge status={supplier.status} /> },
              { label: "Alevate Supplier Category", value: <VendorCategoryBadge category={supplier.vendorCategory} /> },
              { label: "Portal Status", value: (
                <span className={`text-sm font-medium ${
                  portalStatus === "registered" || portalStatus === "active" ? "text-[#16A34A]"
                  : portalStatus === "invited" ? "text-[#F59E0B]"
                  : portalStatus === "deactivated" ? "text-[#E53935]"
                  : "text-muted-foreground"
                }`}>{portalStatusLabel}</span>
              )},
              { label: "Default Payment Terms", value: <span className={paymentTermsVary ? "text-sm text-muted-foreground italic" : "text-sm"}>{displayPaymentTerms}</span> },
              { label: "Default Payment Method", value: <span className={paymentMethodsVary ? "text-sm text-muted-foreground italic" : "text-sm"}>{displayPaymentMethod}</span> },
              { label: "Posting Block", value: supplier.isBlockedForPosting ? <span className="text-sm font-medium text-[#E53935]">Blocked</span> : <span className="text-sm text-muted-foreground">None</span> },
              { label: "Payment Block Status", value: displayPaymentBlockStatus },
              { label: "Withholding Tax Applicable", value: supplier.whtSubject ? <span className="text-sm font-medium text-foreground">Yes</span> : <span className="text-sm text-muted-foreground">No</span> },
              { label: "Last Synced", value: "2 hours ago" },
              { label: "Last ERP Change", value: "Apr 28, 2026" },
              { label: "Member Since", value: supplier.memberSince || "—" },
            ]}
          />
          {(paymentTermsVary || paymentMethodsVary || blocksVary) && (
            <p className="text-xs text-muted-foreground mt-3 pt-3 border-t border-[hsl(var(--card-border))]">
              Supplier payment settings may vary by entity. See Entity Assignments and Banking for details.
            </p>
          )}
        </SectionCard>

        <SectionCard title="Entity Assignments">
          <p className="text-sm text-muted-foreground mb-3">Active in {supplier.companyCodes.length} {supplier.companyCodes.length === 1 ? "entity" : "entities"}</p>
          <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Entity Code</TableHead>
                <TableHead>Entity Name</TableHead>
                <TableHead>ERP</TableHead>
                <TableHead>Default Payment Terms</TableHead>
                <TableHead>Default Payment Method</TableHead>
                <TableHead>Default Bank Account</TableHead>
                <TableHead>Payment Block Status</TableHead>
                <TableHead>Active</TableHead>
                <TableHead>Role</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {supplier.companyCodes.map((cc, i) => (
                <TableRow key={cc.companyCode}>
                  <TableCell className="font-medium font-mono text-sm">{cc.companyCode}</TableCell>
                  <TableCell className="text-sm">{cc.entityName}</TableCell>
                  <TableCell><ErpBadge erp={cc.erp} /></TableCell>
                  <TableCell className="text-sm">{cc.paymentTermCode || "—"}</TableCell>
                  <TableCell className="text-sm">{cc.paymentMethodID || "—"}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{cc.defaultBankAccount || "—"}</TableCell>
                  <TableCell>
                    {cc.paymentBlockIndicator && cc.paymentBlockIndicator !== "N"
                      ? <span className="flex items-center gap-1 text-xs font-medium text-[#E53935]"><AlertTriangle className="h-3 w-3" />Blocked</span>
                      : <span className="text-xs text-muted-foreground">None</span>
                    }
                  </TableCell>
                  <TableCell>
                    {cc.active
                      ? <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                      : <span className="text-muted-foreground text-sm">—</span>
                    }
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-muted-foreground">{i === 0 ? "Primary" : "Secondary"}</span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </div>

          {supplier.companyCodes.some(cc => cc.spendYtd !== undefined) && (
            <>
              <Separator className="my-5" />
              <div className="space-y-3">
                <p className="text-sm font-semibold text-foreground">Spend Overview</p>
                <div className={`grid gap-3 ${supplier.companyCodes.length === 1 ? "grid-cols-1" : "grid-cols-1 md:grid-cols-2"}`}>
                  {supplier.companyCodes.map((cc) => {
                    const cur = cc.currency || "USD";
                    const fmt = (v: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: cur, maximumFractionDigits: 0, notation: "compact", compactDisplay: "short" }).format(v);
                    return (
                      <div key={cc.companyCode} className="rounded-md border border-[hsl(var(--card-border))] overflow-hidden" data-testid={`spend-overview-${cc.companyCode}`}>
                        <div className="flex items-center gap-2 px-4 py-2.5 bg-muted/40 border-b border-[hsl(var(--card-border))]">
                          <Building2 className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                          <span className="text-xs font-semibold text-foreground">{cc.entityName}</span>
                          <span className="text-xs text-muted-foreground font-mono">· {cc.companyCode}</span>
                          <span className="ml-auto text-[10px] text-muted-foreground font-medium">{cur}</span>
                        </div>
                        <div className="grid grid-cols-3 divide-x divide-[hsl(var(--card-border))]">
                          <div className="text-center px-3 py-3">
                            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">Invoices YTD</p>
                            <p className="text-lg font-bold text-foreground">{(cc.invoicesYtd ?? 0).toLocaleString()}</p>
                            <p className="text-[10px] text-muted-foreground">invoices</p>
                          </div>
                          <div className="text-center px-3 py-3">
                            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">Spend YTD</p>
                            <p className="text-lg font-bold text-foreground">{fmt(cc.spendYtd ?? 0)}</p>
                            <p className="text-[10px] text-muted-foreground">{cur}</p>
                          </div>
                          <div className="text-center px-3 py-3">
                            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">Open POs</p>
                            <p className="text-lg font-bold text-foreground">{(cc.openPOs ?? 0).toLocaleString()}</p>
                            <p className="text-[10px] text-muted-foreground">{cc.openPOValue ? fmt(cc.openPOValue) + " open" : "none open"}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </SectionCard>

        <SectionCard title="Supplier Intelligence">
          <div className="space-y-2.5">
            {intelligenceItems.map((item, idx) => {
              const ItemIcon = item.icon;
              const bgColor =
                item.severity === "red" ? "bg-red-50 dark:bg-red-900/10"
                : item.severity === "amber" ? "bg-amber-50 dark:bg-amber-900/10"
                : item.severity === "green" ? "bg-green-50 dark:bg-green-900/10"
                : "bg-muted/40";
              return (
                <div key={idx} className={`flex items-center gap-2.5 px-3 py-2 rounded-md ${bgColor}`} data-testid={`intelligence-item-${idx}`}>
                  <ItemIcon className="h-4 w-4 flex-shrink-0" style={{ color: item.color }} />
                  <span className="text-sm flex-1">{item.text}</span>
                  {item.ctaLabel && item.ctaTab && (
                    <button
                      onClick={() => onNavigateTab(item.ctaTab!)}
                      className="text-xs font-medium text-primary hover:underline whitespace-nowrap flex items-center gap-0.5 flex-shrink-0"
                      data-testid={`btn-intelligence-cta-${idx}`}
                    >
                      {item.ctaLabel}
                      <ChevronRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </SectionCard>
      </div>

      <div className="flex flex-col gap-5">
        <SectionCard title="Risk & Performance">
          <RiskScoreGauge score={supplier.riskScore} />
          <Separator className="my-4" />
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <p className="text-lg font-semibold text-foreground">{formatCurrency(supplier.spendYtd)}</p>
              <p className="text-xs text-muted-foreground">Spend YTD</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-semibold text-foreground">{supplier.matchRate}%</p>
              <Tooltip>
                <TooltipTrigger asChild>
                  <p className="text-xs text-muted-foreground cursor-help inline-flex items-center gap-0.5">
                    Match Rate <Info className="h-3 w-3" />
                  </p>
                </TooltipTrigger>
                <TooltipContent className="max-w-[200px] text-xs">Percentage of invoices that matched POs or contracts automatically in the last 90 days.</TooltipContent>
              </Tooltip>
            </div>
            <MiniStat label="Invoice Count YTD" value={String(supplier.invoiceCountYtd)} />
            <MiniStat label="Avg Invoice Value" value={formatCurrency(supplier.avgInvoiceValue)} />
            <MiniStat label="On-Time Payment" value={`${supplier.onTimePaymentRate}%`} />
            <MiniStat label="Days to Approval" value={String(supplier.avgDaysToApproval)} />
          </div>
          {supplier.unusedCredits > 0 && (
            <div className="mt-4 flex items-center gap-2 px-3 py-2 rounded-md bg-amber-50 dark:bg-amber-900/10">
              <AlertTriangle className="h-3.5 w-3.5 text-[#F59E0B] flex-shrink-0" />
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="text-xs cursor-help">
                    Open Credit Balance: <span className="font-semibold text-[#F59E0B]">{formatCurrency(supplier.unusedCredits)}</span>
                  </span>
                </TooltipTrigger>
                <TooltipContent className="max-w-[200px] text-xs">Credit memos not yet applied to outstanding invoices.</TooltipContent>
              </Tooltip>
            </div>
          )}
        </SectionCard>

        <SectionCard title="Supplier Trust">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-foreground">
                {trustScore === "high" ? "High" : trustScore === "medium" ? "Medium" : "Low"}
              </span>
              <Select value={trustScore} onValueChange={onTrustChange}>
                <SelectTrigger className="w-[140px]" data-testid="select-trust-override">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <TrustScorePill level={trustScore} />
            <Tooltip>
              <TooltipTrigger asChild>
                <p className="text-[11px] text-muted-foreground cursor-help">
                  Trust Score reflects supplier reliability based on payment history, account stability, and exception rate. Distinct from Risk Score.
                </p>
              </TooltipTrigger>
              <TooltipContent className="max-w-[220px] text-xs">Risk Score = operational/fraud/compliance risk. Trust Score = supplier reliability over time.</TooltipContent>
            </Tooltip>
            <div className="mt-2 space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                <span>Payment history</span>
                <span className="ml-auto text-muted-foreground">Excellent</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                <span>Bank account stable</span>
                <span className="ml-auto text-muted-foreground">No changes</span>
              </div>
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
                <span>Invoice error rate</span>
                <span className="ml-auto text-muted-foreground">2 exceptions (90d)</span>
              </div>
            </div>
          </div>
        </SectionCard>

        <InternalNotesCard notes={internalNotes} onAddNote={onAddNote} />
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center">
      <p className="text-lg font-semibold text-foreground">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function IdentityTab({ supplier, isEditing, editData, updateField, onSave, onCancel }: {
  supplier: SupplierData;
  isEditing: boolean;
  editData: EditableSupplierFields | null;
  updateField: <K extends keyof EditableSupplierFields>(field: K, value: EditableSupplierFields[K]) => void;
  onSave: () => void;
  onCancel: () => void;
}) {
  const [showAdvancedErp, setShowAdvancedErp] = useState(false);
  const isSap = supplier.sourceSystem === "SAP";
  const sapTooltip = "Relevant for SAP ERP environments. Synced from ERP and read-only in Alevate.";

  const copyAddress = () => {
    const parts = [
      supplier.houseNumber,
      supplier.streetName,
      supplier.district,
      supplier.supplierCityName,
      supplier.regionCode,
      supplier.postalCode,
      countryNames[supplier.supplierCountry] || supplier.supplierCountry,
    ].filter(Boolean);
    navigator.clipboard.writeText(parts.join(", "));
  };

  return (
    <div className="flex flex-col gap-5">
      {isEditing && (
        <div className="flex items-center gap-3 p-3 rounded-md bg-blue-50 border border-blue-200 dark:bg-blue-900/20 dark:border-blue-800" data-testid="banner-editing-mode">
          <Edit className="h-4 w-4 text-[#1F84FF] flex-shrink-0" />
          <p className="text-sm text-foreground flex-1">You are editing this supplier. Fields with a lock icon are managed in {supplier.sourceSystem} and cannot be modified here.</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* General Information card */}
        <SectionCard title="General Information" editMode={isEditing}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
            <LockedField label="Supplier Number" value={<span className="font-mono">{supplier.supplierNumber}</span>} erp={supplier.sourceSystem} />
            <LockedField label="ERP System" value={<ErpBadge erp={supplier.sourceSystem} />} erp={supplier.sourceSystem} />
            <LockedField label="Legal Name / Primary Name" value={supplier.supplierNameLine1} erp={supplier.sourceSystem} />
            <LockedField label="Additional Name Line 1" value={supplier.supplierNameLine2 || "\u2014"} erp={supplier.sourceSystem} />
            <LockedField label="Additional Name Line 2" value={supplier.supplierNameLine3 || "\u2014"} erp={supplier.sourceSystem} />
            <LockedField label="Industry Sector" value={supplier.industry || "\u2014"} erp={supplier.sourceSystem} />
            <LockedField label="Default Currency" value={supplier.purchaseOrderCurrency} erp={supplier.sourceSystem} />
            <LockedField label="One-Time Supplier" value={supplier.isOneTimeSupplier ? "Yes" : "No"} erp={supplier.sourceSystem} />
            <LockedField label="Blocked for Posting" value={
              <span className={supplier.isBlockedForPosting ? "text-[#E53935] font-medium" : ""}>
                {supplier.isBlockedForPosting ? "Yes" : "No"}
              </span>
            } erp={supplier.sourceSystem} />

            {isSap ? (
              <>
                <LockedField label="Account Group" value={supplier.supplierAccountGroup} erp={supplier.sourceSystem} sapTooltip={sapTooltip} />
                <LockedField label="Head Office Number" value={supplier.headOfficeNumber || "\u2014"} erp={supplier.sourceSystem} sapTooltip={sapTooltip} />
                <LockedField label="Alternative Payee" value={supplier.alternativePayee || "\u2014"} erp={supplier.sourceSystem} sapTooltip={sapTooltip} />
                <LockedField label="Reconciliation Account" value={supplier.reconciliationAccount || "\u2014"} erp={supplier.sourceSystem} sapTooltip={sapTooltip} />
              </>
            ) : (
              <div className="col-span-2">
                <button
                  type="button"
                  className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
                  onClick={() => setShowAdvancedErp((v) => !v)}
                  data-testid="button-toggle-advanced-erp"
                >
                  {showAdvancedErp ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  Advanced ERP Fields
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span><Info className="h-3 w-3 text-muted-foreground/60" /></span>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-[240px] text-xs">{sapTooltip}</TooltipContent>
                  </Tooltip>
                </button>
                {showAdvancedErp && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 mt-3 pt-3 border-t border-dashed">
                    <LockedField label="Account Group" value={supplier.supplierAccountGroup} erp={supplier.sourceSystem} />
                    <LockedField label="Head Office Number" value={supplier.headOfficeNumber || "\u2014"} erp={supplier.sourceSystem} />
                    <LockedField label="Alternative Payee" value={supplier.alternativePayee || "\u2014"} erp={supplier.sourceSystem} />
                    <LockedField label="Reconciliation Account" value={supplier.reconciliationAccount || "\u2014"} erp={supplier.sourceSystem} />
                  </div>
                )}
              </div>
            )}

            {isEditing && editData ? (
              <div className="flex flex-col gap-1.5">
                <span className="text-xs text-muted-foreground">Alevate Supplier Category</span>
                <Select
                  value={editData.vendorCategory}
                  onValueChange={(val) => updateField("vendorCategory", val)}
                >
                  <SelectTrigger data-testid="select-vendor-category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="strategic">Strategic</SelectItem>
                    <SelectItem value="preferred">Preferred</SelectItem>
                    <SelectItem value="standard">Standard</SelectItem>
                    <SelectItem value="one_time">One-Time</SelectItem>
                    <SelectItem value="high_risk">High Risk</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <ReadOnlyField label="Alevate Supplier Category" value={<VendorCategoryBadge category={supplier.vendorCategory} />} />
            )}
          </div>
        </SectionCard>

        {/* Address card */}
        <SectionCard title="Address">
          <div className="flex items-center gap-1 mb-4">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="sm" className="text-xs h-7 px-2" onClick={copyAddress} data-testid="button-copy-address">
                  <Copy className="h-3.5 w-3.5 mr-1" />
                  Copy Address
                </Button>
              </TooltipTrigger>
              <TooltipContent className="text-xs">Copy full address to clipboard</TooltipContent>
            </Tooltip>
            {(() => {
              const parts = [supplier.houseNumber, supplier.streetName, supplier.supplierCityName, supplier.regionCode, supplier.postalCode, countryNames[supplier.supplierCountry] || supplier.supplierCountry].filter(Boolean);
              if (parts.length < 3) return null;
              const mapsUrl = `https://maps.google.com/?q=${encodeURIComponent(parts.join(", "))}`;
              return (
                <Button variant="outline" size="sm" className="text-xs h-7 px-2 text-[#1F84FF] border-[#1F84FF]/30" asChild data-testid="button-open-maps">
                  <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
                    <MapPin className="h-3.5 w-3.5 mr-1" />
                    Open in Google Maps
                    <ExternalLink className="h-3 w-3 ml-1" />
                  </a>
                </Button>
              );
            })()}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
            <LockedField label="Building / Number" value={supplier.houseNumber} erp={supplier.sourceSystem} />
            <LockedField label="Street Name" value={supplier.streetName || "\u2014"} erp={supplier.sourceSystem} />
            <LockedField label="District" value={supplier.district || "\u2014"} erp={supplier.sourceSystem} />
            <LockedField label="City" value={supplier.supplierCityName} erp={supplier.sourceSystem} />
            <LockedField label="Region / State" value={supplier.regionCode} erp={supplier.sourceSystem} />
            <LockedField label="Postal Code" value={supplier.postalCode} erp={supplier.sourceSystem} />
            <LockedField label="PO Box" value={supplier.poBox || "\u2014"} erp={supplier.sourceSystem} />
            <LockedField label="PO Box Postal Code" value={supplier.poBoxPostalCode || "\u2014"} erp={supplier.sourceSystem} />
            <LockedField label="Country" value={`${supplier.supplierCountry} ${countryNames[supplier.supplierCountry] || ""}`} erp={supplier.sourceSystem} />
          </div>
        </SectionCard>
      </div>

      {isEditing && (
        <div className="flex items-center justify-end gap-3 pt-2 pb-4" data-testid="edit-actions-footer">
          <Button variant="outline" onClick={onCancel} data-testid="button-cancel-edit-footer">
            Cancel
          </Button>
          <Button
            onClick={onSave}
            disabled={!editData || !hasEditChanges(supplier, editData)}
            data-testid="button-save-footer"
          >
            <Save className="h-4 w-4 mr-1.5" />
            Save Changes
          </Button>
        </div>
      )}
    </div>
  );
}

function LockedField({ label, value, erp, sapTooltip }: { label: string; value: React.ReactNode; erp: string; sapTooltip?: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="text-xs text-muted-foreground flex items-center gap-1 cursor-default w-fit">
            <Lock className="h-3 w-3" />
            {label}
            {sapTooltip && <Info className="h-3 w-3 text-muted-foreground/50" />}
          </span>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-xs text-xs">
          {sapTooltip || `Managed in ${erp}. To update, change in your ERP system — changes will appear in Alevate on the next sync.`}
        </TooltipContent>
      </Tooltip>
      <span className="text-sm text-foreground">{value || "\u2014"}</span>
    </div>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm text-foreground">{value || "\u2014"}</span>
    </div>
  );
}

function BankingTab({ supplier, revealedAccounts, toggleReveal, copyToClipboard, toast, bankChangeAcknowledged, onAcknowledge, onRequestERPChange }: {
  supplier: SupplierData;
  revealedAccounts: Set<string>;
  toggleReveal: (id: string) => void;
  copyToClipboard: (text: string) => void;
  toast: ReturnType<typeof useToast>["toast"];
  bankChangeAcknowledged: boolean;
  onAcknowledge: () => void;
  onRequestERPChange: (context: string) => void;
}) {
  const { hasAction } = useRoleImpersonation();

  const totalAccounts = supplier.bankAccounts.length;
  const primaryAccounts = supplier.bankAccounts.filter(b => b.isPrimary).length;
  const verifiedAccounts = supplier.bankAccounts.filter(b => !b.bankChangedFlag && b.verificationStatus !== "pending" && b.verificationStatus !== "failed").length;
  const pendingAccounts = supplier.bankAccounts.filter(b => b.bankChangedFlag || b.verificationStatus === "pending").length;
  const erpOwnedAccounts = supplier.bankAccounts.filter(b => !b.source || b.source === "erp").length;

  return (
    <div className="flex flex-col gap-5 max-w-4xl">
      <div className="flex items-start gap-3 p-3 rounded-md bg-muted/50 border border-[hsl(var(--card-border))]" data-testid="banner-managed-in-erp">
        <Lock className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
        <p className="text-sm text-muted-foreground">
          Bank accounts are managed in <span className="font-medium text-foreground">{supplier.sourceSystem}</span>. Banking data shown here is read-only and synced from your ERP. To request a bank change, submit an ERP change request.
        </p>
      </div>

      {supplier.bankChangedFlag && !bankChangeAcknowledged && (
        <div className="flex items-start gap-3 p-3 rounded-md bg-[#FEF3C7] border border-[#F59E0B] dark:bg-amber-900/20 dark:border-amber-700" data-testid="banner-bank-changed">
          <AlertTriangle className="h-5 w-5 text-[#F59E0B] flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm text-foreground">Bank details were changed recently. Please verify before processing payments.</p>
          </div>
          <Button variant="outline" size="sm" onClick={onAcknowledge} data-testid="button-acknowledge-bank-change">
            Acknowledge
          </Button>
        </div>
      )}

      {totalAccounts > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3" data-testid="banking-summary-metrics">
          {[
            { label: "Total Accounts", value: totalAccounts },
            { label: "Primary", value: primaryAccounts },
            { label: "Verified", value: verifiedAccounts, color: verifiedAccounts > 0 ? "#16A34A" : undefined },
            { label: "Pending Verification", value: pendingAccounts, color: pendingAccounts > 0 ? "#F59E0B" : undefined },
            { label: "ERP-Owned", value: erpOwnedAccounts },
          ].map(m => (
            <div key={m.label} className="rounded-md border border-[hsl(var(--card-border))] bg-card px-3 py-2.5 flex flex-col gap-0.5">
              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">{m.label}</span>
              <span className="text-xl font-bold" style={{ color: m.color }}>{m.value}</span>
            </div>
          ))}
        </div>
      )}

      {supplier.bankAccounts.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <CreditCard className="h-10 w-10 text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No bank accounts on file.</p>
            <p className="text-xs text-muted-foreground mt-1">Bank accounts are managed in {supplier.sourceSystem}. Contact your ERP administrator to add banking details.</p>
          </CardContent>
        </Card>
      ) : (
        supplier.bankAccounts.map((bank) => {
          const isRevealed = revealedAccounts.has(bank.supplierBankID);
          const verifColor = bank.verificationStatus === "verified" ? "#16A34A"
            : bank.verificationStatus === "failed" ? "#E53935"
            : "#F59E0B";
          const verifLabel = bank.verificationStatus === "verified" ? "Verified"
            : bank.verificationStatus === "failed" ? "Verification Failed"
            : bank.bankChangedFlag ? "Pending Verification"
            : "Verified";
          const sourceLabel = (!bank.source || bank.source === "erp") ? supplier.sourceSystem : "Alevate";
          return (
            <Card key={bank.supplierBankID} data-testid={`card-bank-${bank.supplierBankID}`}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Lock className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <Building2 className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    <span className="font-semibold text-foreground">{bank.bankName}</span>
                    {bank.isPrimary && (
                      <Badge className="bg-[#16A34A] text-white border-0" data-testid="badge-primary-bank">Primary</Badge>
                    )}
                    {bank.bankChangedFlag && (
                      <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-0">Changed</Badge>
                    )}
                    <Badge
                      className="no-default-hover-elevate no-default-active-elevate border-0 text-[10px]"
                      style={{ backgroundColor: verifColor === "#16A34A" ? "#D1FAE5" : verifColor === "#E53935" ? "#FEE2E2" : "#FEF3C7", color: verifColor === "#16A34A" ? "#065F46" : verifColor === "#E53935" ? "#991B1B" : "#B45309" }}
                      data-testid={`badge-bank-verification-${bank.supplierBankID}`}
                    >
                      {verifLabel}
                    </Badge>
                    <Badge
                      className="no-default-hover-elevate no-default-active-elevate border-0 text-[10px] bg-muted text-muted-foreground"
                    >
                      {sourceLabel}
                    </Badge>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" data-testid={`button-bank-actions-${bank.supplierBankID}`}>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => toast({ title: "View Details", description: `${bank.bankName} — ${bank.supplierBankID}` })}>
                        <Eye className="h-3.5 w-3.5 mr-2" />View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => toast({ title: "Set as Default", description: "Default bank account updated for selected entity." })}>
                        <Star className="h-3.5 w-3.5 mr-2" />Set as Default for Entity
                      </DropdownMenuItem>
                      {bank.IBAN && (
                        <DropdownMenuItem onClick={() => { copyToClipboard(bank.IBAN); toast({ title: "Copied", description: "Masked IBAN copied to clipboard." }); }}>
                          <Copy className="h-3.5 w-3.5 mr-2" />Copy Masked IBAN
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => onRequestERPChange(`Bank account: ${bank.bankName} (${bank.supplierBankID})`)}>
                        <ArrowRight className="h-3.5 w-3.5 mr-2" />Request ERP Change
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                  <LockedField label="Account Holder" value={bank.bankAccountHolderName} erp={supplier.sourceSystem} />
                  <div className="flex flex-col gap-0.5">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="text-xs text-muted-foreground flex items-center gap-1 cursor-default w-fit">
                          <Lock className="h-3 w-3" />
                          Account Number
                        </span>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="max-w-xs text-xs">
                        Managed in {supplier.sourceSystem}. To update, change in your ERP system — changes will appear in Alevate on the next sync.
                      </TooltipContent>
                    </Tooltip>
                    <span className="flex items-center gap-1.5">
                      <span className="font-mono text-sm">{isRevealed ? "1234567" + bank.bankAccountNumber.slice(-4) : bank.bankAccountNumber}</span>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button onClick={() => copyToClipboard(bank.bankAccountNumber)} data-testid={`button-copy-account-${bank.supplierBankID}`}>
                            <Copy className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>Copy</TooltipContent>
                      </Tooltip>
                      {hasAction("suppliers", "reveal-bank-details") && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button onClick={() => toggleReveal(bank.supplierBankID)} data-testid={`button-reveal-account-${bank.supplierBankID}`}>
                              {isRevealed ? <EyeOff className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" /> : <Eye className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />}
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>{isRevealed ? "Hide" : "Reveal"}</TooltipContent>
                        </Tooltip>
                      )}
                    </span>
                  </div>
                  <LockedField label="IBAN" value={bank.IBAN ? <span className="font-mono">{isRevealed ? bank.IBAN : bank.IBAN.slice(0, 4) + "****" + bank.IBAN.slice(-4)}</span> : "—"} erp={supplier.sourceSystem} />
                  <LockedField label="SWIFT / BIC" value={<span className="font-mono">{bank.swiftCode}</span>} erp={supplier.sourceSystem} />
                  <LockedField label="Bank Number / Sort Code" value={bank.bankNumber} erp={supplier.sourceSystem} />
                  <LockedField label="Control Key" value={bank.bankControlKey} erp={supplier.sourceSystem} />
                  <LockedField label="Country" value={`${bank.BankCountryCode} ${countryNames[bank.BankCountryCode] || ""}`} erp={supplier.sourceSystem} />
                  {bank.currency && <LockedField label="Currency" value={bank.currency} erp={supplier.sourceSystem} />}
                  {bank.entityScope && <LockedField label="Entity Scope" value={bank.entityScope} erp={supplier.sourceSystem} />}
                  <LockedField label="Valid From" value={formatDate(bank.validFromDate)} erp={supplier.sourceSystem} />
                  {bank.validToDate && <LockedField label="Valid To" value={formatDate(bank.validToDate)} erp={supplier.sourceSystem} />}
                  {bank.lastSynced && <LockedField label="Last Synced" value={bank.lastSynced} erp={supplier.sourceSystem} />}
                  {bank.lastErpChange && <LockedField label="Last ERP Change" value={bank.lastErpChange} erp={supplier.sourceSystem} />}
                </div>

                {bank.supportedPaymentMethods && bank.supportedPaymentMethods.length > 0 && (
                  <div className="mt-4">
                    <span className="text-xs text-muted-foreground block mb-1.5">Bank Payment Methods</span>
                    <div className="flex flex-wrap gap-1.5">
                      {bank.supportedPaymentMethods.map(m => (
                        <Badge key={m} variant="secondary" className="text-xs no-default-hover-elevate no-default-active-elevate">{m}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                <Separator className="my-4" />

                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <p className="text-xs text-muted-foreground">
                    This bank account is managed in {supplier.sourceSystem}. To update banking details, please update in {supplier.sourceSystem}. Changes will sync to Alevate on the next scheduled sync.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onRequestERPChange(`Bank account: ${bank.bankName} (${bank.supplierBankID})`)}
                    data-testid={`button-request-erp-change-${bank.supplierBankID}`}
                  >
                    <ArrowRight className="h-3.5 w-3.5 mr-1.5" />
                    Request ERP Change
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })
      )}

      <SectionCard title="Bank Change History">
        <div className="space-y-3" data-testid="bank-change-history">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs text-muted-foreground">Last Changed Date</span>
              <span className="text-sm text-foreground">{supplier.bankChangedFlag ? "Mar 15, 2025" : "—"}</span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-xs text-muted-foreground">Changed In</span>
              <span className="text-sm text-foreground">{supplier.bankChangedFlag ? supplier.sourceSystem : "—"}</span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-xs text-muted-foreground">Verification Status</span>
              <span className="text-sm text-foreground">
                {supplier.bankChangedFlag ? (
                  <span className="text-[#F59E0B] font-medium">Pending Verification</span>
                ) : (
                  <span className="text-[#16A34A] font-medium">Verified</span>
                )}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-xs text-muted-foreground">Reviewed By</span>
              <span className="text-sm text-foreground">{supplier.bankChangedFlag ? "Pending reviewer assignment" : "AP Team"}</span>
            </div>
          </div>
          {supplier.bankChangedFlag && (
            <div className="flex items-start gap-2 p-3 rounded-md bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 mt-2">
              <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
              <span>Bank details were recently updated in {supplier.sourceSystem}. Review and verify before processing any payments to this supplier.</span>
            </div>
          )}
        </div>
      </SectionCard>
    </div>
  );
}

const contactTypeColors: Record<string, string> = {
  "AP Contact": "#2E9B9B",
  "Payment Contact": "#1F84FF",
  "Tax Contact": "#8647A7",
  "Sales Contact": "#E35284",
  "Escalation Contact": "#E53935",
  "Primary Contact": "#04999A",
  "Other": "#6B7280",
};

function ContactsTab({ supplier, contacts, toast, onAddContact, onEditContact, onDeleteContact, onMarkPrimary }: {
  supplier: SupplierData;
  contacts: Contact[];
  toast: ReturnType<typeof useToast>["toast"];
  onAddContact: () => void;
  onEditContact: (contact: Contact, idx: number) => void;
  onDeleteContact: (idx: number) => void;
  onMarkPrimary: (idx: number) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h3 className="text-lg font-semibold" data-testid="text-contacts-heading">Contacts ({contacts.length})</h3>
        <Button variant="outline" size="sm" onClick={onAddContact} data-testid="button-add-contact">
          <Plus className="h-4 w-4 mr-1.5" />
          Add Contact
        </Button>
      </div>

      <div className="flex items-start gap-2 p-3 rounded-md bg-muted/50 border border-[hsl(var(--card-border))] text-xs text-muted-foreground" data-testid="banner-contacts-info">
        <Info className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
        <span>ERP contacts are synced from <span className="font-medium text-foreground">{supplier.sourceSystem}</span> and are read-only. Alevate contacts are managed locally and do not update the ERP.</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {contacts.map((contact, idx) => {
          const initials = contact.contactFullName
            .split(" ")
            .map((n) => n[0])
            .join("")
            .slice(0, 2);
          const typeColor = contactTypeColors[contact.contactType] || "#374151";
          const isErp = contact.source === "erp";

          return (
            <Card key={idx} className="p-5" data-testid={`card-contact-${idx}`}>
              <div className="flex items-start justify-between gap-2 mb-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback
                      className="text-xs font-semibold text-white"
                      style={{ background: `linear-gradient(135deg, #4A1259, #8C1C58)` }}
                    >
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-semibold flex items-center gap-1.5" data-testid={`text-contact-name-${idx}`}>
                      {isErp && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="cursor-default"><Lock className="h-3.5 w-3.5 text-muted-foreground" /></span>
                          </TooltipTrigger>
                          <TooltipContent className="text-xs max-w-xs">
                            Managed in {supplier.sourceSystem}. To update, change in your ERP system.
                          </TooltipContent>
                        </Tooltip>
                      )}
                      {contact.contactFullName}
                    </p>
                    <p className="text-xs text-muted-foreground">{contact.contactType}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap justify-end">
                  {contact.isPrimary && (
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide no-default-hover-elevate no-default-active-elevate"
                      style={{ backgroundColor: "#FA1468", color: "#fff" }}
                      data-testid={`badge-primary-${idx}`}
                    >
                      <Star className="h-2.5 w-2.5 fill-white" />
                      PRIMARY
                    </span>
                  )}
                  {!isErp && (
                    <Badge variant="secondary" className="text-[10px]" data-testid={`badge-alevate-${idx}`}>Alevate</Badge>
                  )}
                  <Badge
                    className="text-[10px] no-default-hover-elevate no-default-active-elevate"
                    style={{ backgroundColor: typeColor, color: "#fff" }}
                  >
                    {contact.contactType}
                  </Badge>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                  <a
                    href={`mailto:${contact.contactEmail}`}
                    className="text-[#1F84FF] hover:underline truncate"
                    data-testid={`link-contact-email-${idx}`}
                  >
                    {contact.contactEmail}
                  </a>
                </div>
                {contact.contactPhone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                    <a
                      href={`tel:${contact.contactPhone}`}
                      className="text-muted-foreground hover:text-foreground transition-colors"
                      data-testid={`link-contact-phone-${idx}`}
                    >
                      {contact.contactPhone}
                    </a>
                  </div>
                )}
                <div className="flex items-start gap-2">
                  <MapPin className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <div className="text-muted-foreground text-xs">
                    <p>{contact.contactAddress}</p>
                    <p>{contact.contactCity}, {contact.contactRegion} {contact.contactPostalcode}</p>
                    <p>{contact.contactCountryCode}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-4 pt-3 border-t flex-wrap">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(`mailto:${contact.contactEmail}`, "_blank")}
                  data-testid={`button-send-email-${idx}`}
                >
                  <Send className="h-3.5 w-3.5 mr-1.5" />
                  Send Email
                </Button>
                {isErp && !contact.isPrimary && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onMarkPrimary(idx)}
                    data-testid={`button-mark-primary-${idx}`}
                  >
                    <Star className="h-3.5 w-3.5 mr-1.5" />
                    Mark as Primary
                  </Button>
                )}
                {!isErp && (
                  <>
                    <Button variant="ghost" size="sm" onClick={() => onEditContact(contact, idx)} data-testid={`button-edit-contact-${idx}`}>
                      <Edit className="h-3.5 w-3.5 mr-1.5" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      onClick={() => onDeleteContact(idx)}
                      data-testid={`button-delete-contact-${idx}`}
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                      Delete
                    </Button>
                  </>
                )}
              </div>
            </Card>
          );
        })}

        <Card
          className="p-5 border-dashed flex flex-col items-center justify-center min-h-[200px] hover-elevate cursor-pointer"
          onClick={onAddContact}
          data-testid="card-add-contact"
        >
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <UserPlus className="h-8 w-8" />
            <p className="text-sm">Add Contact</p>
          </div>
        </Card>
      </div>
    </div>
  );
}

function FieldRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm text-foreground">{value || "\u2014"}</span>
    </div>
  );
}

function TaxComplianceTab({ supplier, vatAccounts, onAddVAT, onDeleteVAT }: { supplier: SupplierData; vatAccounts: VatAccount[]; onAddVAT: () => void; onDeleteVAT: (idx: number) => void }) {
  return (
    <div className="space-y-6">
      <SectionCard title="Tax Identification">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
          <LockedField label="Tax ID Type" value="TIN" erp={supplier.sourceSystem} />
          <LockedField label="Tax Number 1" value={supplier.taxNumber1} erp={supplier.sourceSystem} />
          <LockedField label="Tax Number 2" value={undefined} erp={supplier.sourceSystem} />
          <LockedField label="Tax Jurisdiction" value={supplier.taxJurisdiction} erp={supplier.sourceSystem} />
        </div>
      </SectionCard>

      <SectionCard title="VAT / GST Registrations">
        {vatAccounts.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Country / Region</TableHead>
                <TableHead>Registration Type</TableHead>
                <TableHead>Registration Number</TableHead>
                <TableHead>Verification</TableHead>
                <TableHead>Valid From</TableHead>
                <TableHead>Valid To</TableHead>
                <TableHead className="w-[80px]">Source</TableHead>
                <TableHead className="w-[48px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {vatAccounts.map((vat, idx) => (
                <TableRow key={idx} data-testid={`row-vat-${idx}`}>
                  <TableCell className="font-medium">{vat.supplierCountry}</TableCell>
                  <TableCell className="text-sm">{vat.registrationType || "VAT"}</TableCell>
                  <TableCell className="font-mono text-sm">{vat.vatRegistrationNumber}</TableCell>
                  <TableCell>
                    {vat.verificationStatus === "verified" ? (
                      <span className="flex items-center gap-1 text-[#16A34A] text-xs font-medium">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">{vat.verificationStatus || "Unverified"}</span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{vat.validFrom || "—"}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{vat.validTo || "—"}</TableCell>
                  <TableCell>
                    {vat.source === "alevate" ? (
                      <Badge variant="secondary" className="text-[10px]">Alevate</Badge>
                    ) : (
                      <span className="text-xs text-muted-foreground">ERP</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {vat.source === "alevate" && (
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => onDeleteVAT(idx)} data-testid={`button-delete-vat-${idx}`}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p className="text-sm text-muted-foreground">No VAT / GST registrations configured.</p>
        )}
        <div className="flex items-center gap-2 mt-3">
          <Button variant="ghost" size="sm" className="px-0 text-[#1F84FF]" onClick={onAddVAT} data-testid="button-add-vat">
            <Plus className="h-3.5 w-3.5 mr-1" />
            Add Supplemental Tax Registration
          </Button>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="cursor-default"><Info className="h-3.5 w-3.5 text-muted-foreground" /></span>
            </TooltipTrigger>
            <TooltipContent className="text-xs max-w-[240px]">
              Supplemental VAT/GST registrations added here are managed by Alevate and will not sync back to your ERP. ERP registrations are read-only.
            </TooltipContent>
          </Tooltip>
        </div>
      </SectionCard>

      <SectionCard title="Withholding Tax (WHT)">
        {supplier.whtSubject || supplier.form1099Required ? (
          <>
            <div className="flex items-center gap-2 p-3 rounded-md mb-4 text-sm bg-amber-50 dark:bg-amber-900/10 border border-[#F59E0B]">
              <AlertTriangle className="h-4 w-4 flex-shrink-0 text-[#F59E0B]" />
              <span>This supplier is subject to Withholding Tax</span>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Country / Entity</TableHead>
                  <TableHead>Subject to WHT</TableHead>
                  <TableHead>WHT Type</TableHead>
                  <TableHead>WHT Code</TableHead>
                  <TableHead>Income Type / 1099 Box</TableHead>
                  <TableHead>Valid From</TableHead>
                  <TableHead>Valid To</TableHead>
                  <TableHead className="w-[60px]">Source</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow data-testid="row-wht-0">
                  <TableCell className="font-medium">{supplier.supplierCountry || "US"}</TableCell>
                  <TableCell>
                    <span className="flex items-center gap-1 text-[#16A34A] text-xs font-medium">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Yes
                    </span>
                  </TableCell>
                  <TableCell className="text-sm">{supplier.whtType || "US 1099"}</TableCell>
                  <TableCell className="font-mono text-sm">{supplier.whtTaxCode || "W01"}</TableCell>
                  <TableCell className="text-sm">{supplier.form1099Box || (supplier.form1099Required ? "NEC Box 1" : "—")}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">—</TableCell>
                  <TableCell className="text-sm text-muted-foreground">—</TableCell>
                  <TableCell><span className="text-xs text-muted-foreground">ERP</span></TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </>
        ) : (
          <div className="flex items-center gap-2 p-3 rounded-md text-sm text-muted-foreground bg-muted/50">
            <Info className="h-4 w-4 flex-shrink-0" />
            <span>Withholding Tax does not apply to this supplier.</span>
          </div>
        )}
      </SectionCard>

      <SectionCard title="Compliance Status">
        <div className="grid grid-cols-[1fr_120px_120px_80px] gap-2 pb-1.5 mb-1.5 border-b text-[10px] text-muted-foreground/70 uppercase tracking-wide">
          <span>Check</span>
          <span>Status</span>
          <span>Last Checked</span>
          <span className="text-right">Source</span>
        </div>
        <div className="space-y-0">
          {[
            { check: "Sanctions Screening", status: "clear", icon: ShieldCheck, color: "#16A34A", label: "Clear", lastChecked: "Apr 28, 2026", source: "Alevate" },
            { check: "Restricted Party Screening", status: "clear", icon: ShieldCheck, color: "#16A34A", label: "Clear", lastChecked: "Apr 28, 2026", source: "Alevate" },
            { check: "Bank Account Verification", status: "verified", icon: CheckCircle2, color: "#16A34A", label: "Verified", lastChecked: "Apr 15, 2026", source: "Alevate" },
            { check: "Tax ID Verification", status: "verified", icon: CheckCircle2, color: "#16A34A", label: "Verified", lastChecked: "Jan 10, 2026", source: "ERP" },
            { check: "VAT / GST Validation", status: "verified", icon: CheckCircle2, color: "#16A34A", label: "Validated", lastChecked: "Jan 10, 2026", source: "ERP" },
            { check: "WHT / 1099 Completeness", status: supplier.whtSubject || supplier.form1099Required ? "complete" : "n_a", icon: supplier.whtSubject || supplier.form1099Required ? CheckCircle2 : Info, color: supplier.whtSubject || supplier.form1099Required ? "#16A34A" : "#9CA3AF", label: supplier.whtSubject || supplier.form1099Required ? "Complete" : "N/A", lastChecked: supplier.whtSubject || supplier.form1099Required ? "Mar 1, 2026" : "—", source: "Alevate" },
            { check: "DUNS / D&B", status: "not_linked", icon: AlertTriangle, color: "#F59E0B", label: "Not Linked", lastChecked: "—", source: "—" },
            { check: "Duplicate Supplier Check", status: "clear", icon: CheckCircle2, color: "#16A34A", label: "No Duplicates", lastChecked: "Apr 28, 2026", source: "Alevate" },
            { check: "Recent Bank Change", status: supplier.bankChangedFlag ? "flagged" : "clear", icon: supplier.bankChangedFlag ? AlertTriangle : CheckCircle2, color: supplier.bankChangedFlag ? "#E53935" : "#16A34A", label: supplier.bankChangedFlag ? "Flagged" : "No Recent Change", lastChecked: "Apr 15, 2026", source: "Alevate" },
            { check: "Bank Country vs Supplier Country", status: "clear", icon: CheckCircle2, color: "#16A34A", label: "Match", lastChecked: "Apr 15, 2026", source: "Alevate" },
            { check: "Supplier Portal Verification", status: (supplier.portalStatus === "registered" || supplier.portalStatus === "active") ? "verified" : "pending", icon: (supplier.portalStatus === "registered" || supplier.portalStatus === "active") ? CheckCircle2 : AlertTriangle, color: (supplier.portalStatus === "registered" || supplier.portalStatus === "active") ? "#16A34A" : "#F59E0B", label: (supplier.portalStatus === "registered" || supplier.portalStatus === "active") ? "Verified" : "Not Verified", lastChecked: (supplier.portalStatus === "registered" || supplier.portalStatus === "active") ? "Apr 10, 2026" : "—", source: "Portal" },
          ].map((item, idx) => {
            const ItemIcon = item.icon;
            return (
              <div key={idx} className="grid grid-cols-[1fr_120px_120px_80px] gap-2 items-center py-2.5 border-b last:border-0 text-sm" data-testid={`row-compliance-${idx}`}>
                <span className="font-medium">{item.check}</span>
                <div className="flex items-center gap-1.5">
                  <ItemIcon className="h-3.5 w-3.5 flex-shrink-0" style={{ color: item.color }} />
                  <span className="font-medium text-xs" style={{ color: item.color }}>{item.label}</span>
                </div>
                <span className="text-xs text-muted-foreground">{item.lastChecked}</span>
                <span className="text-xs text-muted-foreground text-right">{item.source}</span>
              </div>
            );
          })}
        </div>
      </SectionCard>
    </div>
  );
}

function PortalTab({ supplier, toast, portalStatus, portalUsers, portalCommLog, onDeactivate, onReactivate, onSendInvitation, onResendInvitation, onCancelInvitation, onInviteUser, onRevokeUser, onSendMessage, deactivationInfo, isEditing, editData, updateField }: {
  supplier: SupplierData;
  toast: ReturnType<typeof useToast>["toast"];
  portalStatus: string;
  portalUsers: PortalUser[];
  portalCommLog: PortalCommEntry[];
  onDeactivate: () => void;
  onReactivate: () => void;
  onSendInvitation: () => void;
  onResendInvitation: () => void;
  onCancelInvitation: () => void;
  onInviteUser: () => void;
  onRevokeUser: (idx: number) => void;
  onSendMessage: () => void;
  deactivationInfo: { date: string; by: string; reason: string };
  isEditing: boolean;
  editData: EditableSupplierFields | null;
  updateField: <K extends keyof EditableSupplierFields>(field: K, value: EditableSupplierFields[K]) => void;
}) {
  const status = portalStatus;

  const statusConfig: Record<string, { bg: string; border: string; icon: typeof Globe; iconColor: string; label: string; description: string }> = {
    not_invited: {
      bg: "bg-gray-50 dark:bg-gray-900/30",
      border: "border-dashed border-gray-300 dark:border-gray-700",
      icon: Globe,
      iconColor: "text-muted-foreground",
      label: "Not Invited",
      description: "This supplier has not yet been invited to the Alevate Supplier Portal.",
    },
    invited: {
      bg: "bg-amber-50 dark:bg-amber-900/10",
      border: "border-[#F59E0B]",
      icon: Send,
      iconColor: "text-[#F59E0B]",
      label: "Invitation Sent",
      description: `Invitation sent on ${formatDate(supplier.portalInvitedOn)} by ${supplier.portalInvitedBy || "System"} to ${supplier.portalInviteEmail || supplier.accountingClerkEmail}.`,
    },
    registered: {
      bg: "bg-green-50 dark:bg-green-900/10",
      border: "border-[#16A34A]",
      icon: CheckCircle2,
      iconColor: "text-[#16A34A]",
      label: "Active",
      description: `Portal active since ${formatDate(supplier.portalRegistrationDate)}. Last activity: ${supplier.portalLastActivity ? formatDate(supplier.portalLastActivity) : "\u2014"}.`,
    },
    deactivated: {
      bg: "bg-red-50 dark:bg-red-900/10",
      border: "border-[#E53935]",
      icon: Ban,
      iconColor: "text-[#E53935]",
      label: "Deactivated",
      description: deactivationInfo.date
        ? `Deactivated on ${deactivationInfo.date} by ${deactivationInfo.by}. Reason: ${deactivationInfo.reason}.`
        : `Deactivated on ${formatDate(supplier.portalDeactivatedOn)} by ${supplier.portalDeactivatedBy || "Admin"}. Reason: ${supplier.portalDeactivationReason || "No reason provided"}.`,
    },
  };

  const normalizedStatus = status === "active" ? "registered" : status;
  const cfg = statusConfig[normalizedStatus] || statusConfig.not_invited;
  const StatusIcon = cfg.icon;

  const quickActions: { icon: typeof Send; label: string; destructive?: boolean; testId: string; onClick: () => void; tooltip?: string }[] = (() => {
    switch (normalizedStatus) {
      case "registered":
        return [
          { icon: UserPlus, label: "Invite Portal User", testId: "qa-invite-user", onClick: onInviteUser },
          { icon: Mail, label: "Send Portal Message", testId: "qa-send-message", onClick: onSendMessage },
          { icon: Ban, label: "Deactivate Portal Access", destructive: true, testId: "qa-deactivate", onClick: onDeactivate },
        ];
      case "invited":
        return [
          { icon: RefreshCw, label: "Resend Invitation", testId: "qa-resend-invite", onClick: onResendInvitation },
          { icon: X, label: "Cancel Invitation", destructive: true, testId: "qa-cancel-invite", onClick: onCancelInvitation },
        ];
      case "deactivated":
        return [
          { icon: RefreshCw, label: "Re-activate Portal Access", testId: "qa-reactivate", onClick: onReactivate },
        ];
      default:
        return [
          { icon: Send, label: "Send Portal Invitation", testId: "qa-send-invite", onClick: onSendInvitation },
        ];
    }
  })();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_0.54fr] xl:grid-cols-[1fr_0.67fr] gap-5 items-start w-full">
      <Card className={`${cfg.bg} ${cfg.border} border order-1 lg:col-start-1`} data-testid="card-portal-status">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className={`h-12 w-12 rounded-full flex items-center justify-center flex-shrink-0 ${cfg.bg}`}>
              <StatusIcon className={`h-6 w-6 ${cfg.iconColor}`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-lg font-semibold text-foreground">Portal Status</h3>
                <Badge
                  className="no-default-hover-elevate no-default-active-elevate"
                  style={{
                    backgroundColor: normalizedStatus === "registered" ? "#16A34A" : normalizedStatus === "invited" ? "#F59E0B" : normalizedStatus === "deactivated" ? "#E53935" : "#6B7280",
                    color: "#fff",
                  }}
                >
                  {cfg.label}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{cfg.description}</p>

              <div className="flex items-center gap-2 mt-4 flex-wrap">
                {normalizedStatus === "not_invited" && (
                  <Button onClick={onSendInvitation} data-testid="button-send-portal-invite">
                    <Send className="h-4 w-4 mr-1.5" />
                    Send Invitation
                  </Button>
                )}
                {normalizedStatus === "invited" && (
                  <>
                    <Button variant="outline" onClick={onResendInvitation} data-testid="button-resend-portal-invite">
                      <RefreshCw className="h-4 w-4 mr-1.5" />
                      Resend Invitation
                    </Button>
                    <Button variant="outline" className="text-destructive" onClick={onCancelInvitation} data-testid="button-cancel-portal-invite">
                      <XCircle className="h-4 w-4 mr-1.5" />
                      Cancel Invitation
                    </Button>
                  </>
                )}
                {normalizedStatus === "registered" && (
                  <Button variant="outline" className="text-destructive" onClick={onDeactivate} data-testid="button-deactivate-portal">
                    <Ban className="h-4 w-4 mr-1.5" />
                    Deactivate Portal
                  </Button>
                )}
                {normalizedStatus === "deactivated" && (
                  <Button onClick={onReactivate} data-testid="button-reactivate-portal">
                    <RefreshCw className="h-4 w-4 mr-1.5" />
                    Reactivate Portal
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-5 min-w-0 order-2 lg:order-[10] lg:col-start-2 lg:row-start-1 lg:row-span-4 lg:sticky lg:top-[80px]">
        <SectionCard title="Portal Activity Summary">
          <div className="grid grid-cols-2 gap-3">
            <Card className="p-4 text-center" data-testid="tile-invoices-submitted">
              <p className="text-2xl font-bold text-foreground">{supplier.portalInvoicesSubmitted}</p>
              <p className="text-xs text-muted-foreground mt-1">Invoices via Portal</p>
            </Card>
            <Card className="p-4 text-center" data-testid="tile-adoption-rate">
              <p className="text-2xl font-bold text-foreground">{supplier.portalAdoptionRate}%</p>
              <p className="text-xs text-muted-foreground mt-1">Adoption Rate</p>
            </Card>
          </div>
          <Card className="p-4 text-center mt-3" data-testid="tile-avg-submission-time">
            <p className="text-2xl font-bold text-foreground">{supplier.portalAvgSubmissionTime}h</p>
            <p className="text-xs text-muted-foreground mt-1">Avg Submission Time</p>
          </Card>
          <div className="flex justify-end mt-3">
            <select defaultValue="90d" className="text-xs text-muted-foreground bg-background border rounded-md px-2 py-1" data-testid="select-activity-period">
              <option value="7d">Last 7d</option>
              <option value="30d">Last 30d</option>
              <option value="90d">Last 90d</option>
              <option value="all">All Time</option>
            </select>
          </div>
        </SectionCard>

        <SectionCard title="Quick Actions">
          <div className="flex flex-col divide-y divide-border">
            {quickActions.map((action, i) => {
              const ActionIcon = action.icon;
              const btn = (
                <button
                  key={i}
                  onClick={action.onClick}
                  className={`flex items-center gap-3 px-3 py-2.5 text-[13px] text-left rounded-md transition-colors hover:bg-secondary ${
                    action.destructive ? "text-destructive" : "text-foreground"
                  }`}
                  data-testid={`button-${action.testId}`}
                >
                  <ActionIcon className={`h-4 w-4 flex-shrink-0 ${action.destructive ? "text-destructive" : "text-muted-foreground"}`} />
                  {action.label}
                </button>
              );
              if (action.tooltip) {
                return (
                  <Tooltip key={i}>
                    <TooltipTrigger asChild>{btn}</TooltipTrigger>
                    <TooltipContent className="max-w-[240px] text-xs">{action.tooltip}</TooltipContent>
                  </Tooltip>
                );
              }
              return btn;
            })}
          </div>
        </SectionCard>
      </div>

      <div className="order-3 lg:order-3 lg:col-start-1">
        <SectionCard title="Invoice Preferences" editMode={isEditing}>
          <div className="mb-3 flex items-start gap-2 p-3 rounded-md bg-secondary/40 text-xs text-muted-foreground">
            <Info className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
            <span>Invoice Preferences are managed in Alevate and do not sync back to ERP. Use the Edit button to update these values.</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
            {isEditing && editData ? (
              <>
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs text-muted-foreground">Invoice Submission Method</span>
                  <Select
                    value={editData.invoiceSubmissionMethod}
                    onValueChange={(val) => updateField("invoiceSubmissionMethod", val)}
                  >
                    <SelectTrigger data-testid="select-invoice-method">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EDI">EDI</SelectItem>
                      <SelectItem value="Portal">Portal</SelectItem>
                      <SelectItem value="Email">Email</SelectItem>
                      <SelectItem value="API">API</SelectItem>
                      <SelectItem value="Paper">Paper</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs text-muted-foreground">Preferred Invoice Format</span>
                  <Select
                    value={editData.preferredInvoiceFormat}
                    onValueChange={(val) => updateField("preferredInvoiceFormat", val)}
                  >
                    <SelectTrigger data-testid="select-invoice-format">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PDF">PDF</SelectItem>
                      <SelectItem value="PEPPOL">PEPPOL</SelectItem>
                      <SelectItem value="X12 810">X12 810</SelectItem>
                      <SelectItem value="UBL">UBL</SelectItem>
                      <SelectItem value="CSV">CSV</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            ) : (
              <>
                <ReadOnlyField label="Invoice Submission Method" value={supplier.invoiceSubmissionMethod} />
                <ReadOnlyField label="Preferred Invoice Format" value={supplier.preferredInvoiceFormat} />
              </>
            )}
            <ReadOnlyField label="Accounting Clerk Email" value={supplier.accountingClerkEmail} />
            <ReadOnlyField label="Invoice Currency" value={supplier.purchaseOrderCurrency} />
          </div>
        </SectionCard>
      </div>

      <div className="order-4 lg:order-4 lg:col-start-1">
        <SectionCard title="Portal User Accounts">
          {portalUsers.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Last Login</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-24">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {portalUsers.map((user, i) => (
                  <TableRow key={i} data-testid={`row-portal-user-${i}`}>
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell className="text-sm">{user.email}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-[10px]">{user.role}</Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{formatDate(user.lastLogin)}</TableCell>
                    <TableCell>
                      <Badge
                        className="no-default-hover-elevate no-default-active-elevate text-[10px]"
                        style={{
                          backgroundColor: user.status === "active" ? "#16A34A" : user.status === "invited" ? "#F59E0B" : user.status === "revoked" ? "#E53935" : "#6B7280",
                          color: "#fff",
                        }}
                      >
                        {user.status === "active" ? "Active" : user.status === "invited" ? "Invited" : user.status === "revoked" ? "Revoked" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {user.status !== "revoked" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive"
                          onClick={() => onRevokeUser(i)}
                          data-testid={`button-revoke-user-${i}`}
                        >
                          Revoke
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No portal users configured.</p>
            </div>
          )}
          <Button variant="outline" className="mt-3" onClick={onInviteUser} data-testid="button-invite-portal-user">
            <UserPlus className="h-4 w-4 mr-1.5" />
            Invite Portal User
          </Button>
        </SectionCard>
      </div>

      <div className="order-5 lg:order-5 lg:col-start-1">
        <SectionCard title="Communication Log">
          {portalCommLog.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Event</TableHead>
                  <TableHead>Sent To</TableHead>
                  <TableHead>Sent By</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {portalCommLog.map((entry, i) => (
                  <TableRow
                    key={i}
                    className={entry.status === "bounced" ? "bg-amber-50 dark:bg-amber-900/10" : ""}
                    data-testid={`row-comm-log-${i}`}
                  >
                    <TableCell className="text-sm">{formatDate(entry.date)}</TableCell>
                    <TableCell className="text-sm font-medium">{entry.event}</TableCell>
                    <TableCell className="text-sm">{entry.sentTo}</TableCell>
                    <TableCell className="text-sm">{entry.sentBy}</TableCell>
                    <TableCell>
                      {entry.status === "bounced" ? (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span>
                              <Badge
                                className="no-default-hover-elevate no-default-active-elevate text-[10px] cursor-default"
                                style={{ backgroundColor: "#F59E0B", color: "#fff" }}
                              >
                                Bounced
                              </Badge>
                            </span>
                          </TooltipTrigger>
                          <TooltipContent className="text-xs max-w-xs">
                            Email delivery failed. The message could not be delivered to {entry.sentTo}. Please verify the email address and try resending.
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        <Badge
                          className="no-default-hover-elevate no-default-active-elevate text-[10px]"
                          style={{
                            backgroundColor: entry.status === "delivered" ? "#16A34A" : "#6B7280",
                            color: "#fff",
                          }}
                        >
                          {entry.status === "delivered" ? "Delivered" : "Pending"}
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-sm text-muted-foreground py-4 text-center">No communication events recorded.</p>
          )}
        </SectionCard>
      </div>
    </div>
  );
}

const activityEventConfig: Record<string, { icon: typeof FileText; color: string }> = {
  invoice_received: { icon: FileText, color: "#1F84FF" },
  invoice_matched: { icon: CheckCircle2, color: "#16A34A" },
  exception_raised: { icon: AlertTriangle, color: "#F59E0B" },
  exception_resolved: { icon: ShieldCheck, color: "#16A34A" },
  portal_invitation: { icon: Mail, color: "#1F84FF" },
  portal_registered: { icon: UserCheck, color: "#16A34A" },
  portal_deactivated: { icon: Ban, color: "#E53935" },
  bank_changed: { icon: Landmark, color: "#E53935" },
  vendor_blocked: { icon: Lock, color: "#E53935" },
  vendor_unblocked: { icon: CheckCircle2, color: "#16A34A" },
  tax_verification_failed: { icon: AlertTriangle, color: "#E53935" },
  sanctions_failed: { icon: AlertTriangle, color: "#E53935" },
  compliance: { icon: ShieldCheck, color: "#8647A7" },
  manual_edit: { icon: Pencil, color: "#666F7F" },
  erp_sync: { icon: RefreshCw, color: "#666F7F" },
};

const HIGH_RISK_EVENT_TYPES = new Set([
  "bank_changed",
  "vendor_blocked",
  "tax_verification_failed",
  "sanctions_failed",
  "portal_deactivated",
]);

function ActivityTab({ supplier }: { supplier: SupplierData }) {
  const [dateRange, setDateRange] = useState("90d");
  const [eventType, setEventType] = useState("all");
  const [visibleCount, setVisibleCount] = useState(5);
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [customOpen, setCustomOpen] = useState(false);
  const [activitySearch, setActivitySearch] = useState("");

  const filteredActivity = supplier.activity.filter((event) => {
    if (eventType !== "all" && event.type !== eventType) return false;
    if (activitySearch.trim()) {
      const q = activitySearch.toLowerCase();
      return (
        event.title?.toLowerCase().includes(q) ||
        event.detail?.toLowerCase().includes(q) ||
        event.type?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const visibleActivity = filteredActivity.slice(0, visibleCount);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 rounded-md border p-0.5">
          {["7d", "30d", "90d"].map((range) => (
            <button
              key={range}
              onClick={() => setDateRange(range)}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer ${
                dateRange === range
                  ? "bg-primary text-white"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid={`button-range-${range}`}
            >
              Last {range}
            </button>
          ))}
          <Popover open={customOpen} onOpenChange={setCustomOpen}>
            <PopoverTrigger asChild>
              <button
                className={`px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer ${
                  dateRange === "custom"
                    ? "bg-primary text-white"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                data-testid="button-range-Custom"
              >
                {dateRange === "custom" && customFrom && customTo
                  ? `${customFrom} – ${customTo}`
                  : "Custom"}
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-4" align="start">
              <div className="space-y-3">
                <p className="text-sm font-medium">Custom Date Range</p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">From</Label>
                    <Input type="date" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)} className="text-xs" data-testid="input-custom-from" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">To</Label>
                    <Input type="date" value={customTo} onChange={(e) => setCustomTo(e.target.value)} className="text-xs" data-testid="input-custom-to" />
                  </div>
                </div>
                <div className="flex items-center gap-2 justify-end">
                  <Button variant="ghost" size="sm" onClick={() => setCustomOpen(false)}>Cancel</Button>
                  <Button size="sm" disabled={!customFrom || !customTo} onClick={() => { setDateRange("custom"); setCustomOpen(false); }} data-testid="button-apply-custom-range">Apply</Button>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>

        <select
          value={eventType}
          onChange={(e) => setEventType(e.target.value)}
          className="h-8 rounded-md border px-2 text-sm bg-background"
          data-testid="select-event-type"
        >
          <option value="all">All Events</option>
          <option value="invoice_received">Invoice</option>
          <option value="exception_raised">Exception</option>
          <option value="portal_invitation">Portal</option>
          <option value="erp_sync">ERP Sync</option>
          <option value="bank_changed">Banking</option>
          <option value="compliance">Compliance</option>
          <option value="manual_edit">Manual</option>
          <option value="change_request">Change Requests</option>
          <option value="email">Emails</option>
          <option value="note">Notes</option>
        </select>

        <div className="relative flex-1 min-w-[180px]">
          <input
            type="text"
            value={activitySearch}
            onChange={(e) => setActivitySearch(e.target.value)}
            placeholder="Search activity..."
            className="w-full h-8 rounded-md border px-3 pr-8 text-sm bg-background"
            data-testid="input-activity-search"
          />
          {activitySearch && (
            <button
              onClick={() => setActivitySearch("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              data-testid="button-clear-activity-search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-1">
        {visibleActivity.map((event, idx) => {
          const config = activityEventConfig[event.type] || { icon: Info, color: "#666F7F" };
          const EventIcon = config.icon;
          const isHighRisk = HIGH_RISK_EVENT_TYPES.has(event.type);

          return (
            <div
              key={idx}
              className={`flex items-start gap-3 py-3 border-b last:border-0 ${
                isHighRisk ? "bg-red-50 dark:bg-red-900/10 px-2" : ""
              }`}
              data-testid={`activity-item-${idx}`}
            >
              <div
                className="flex items-center justify-center h-8 w-8 rounded-full flex-shrink-0 mt-0.5"
                style={{ backgroundColor: `${config.color}15` }}
              >
                <EventIcon className="h-4 w-4" style={{ color: config.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-medium" data-testid={`text-activity-title-${idx}`}>
                    {event.title}
                  </p>
                  {isHighRisk && (
                    <Badge
                      className="no-default-hover-elevate no-default-active-elevate text-[10px] border-0"
                      style={{ backgroundColor: "#FEE2E2", color: "#991B1B" }}
                    >
                      High Risk
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{event.detail}</p>
              </div>
              <span className="text-xs text-muted-foreground flex-shrink-0 whitespace-nowrap">
                {event.timestamp}
              </span>
            </div>
          );
        })}

        {visibleActivity.length === 0 && (
          <div className="text-center py-10 text-muted-foreground">
            <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No activity found for the selected filters.</p>
          </div>
        )}
      </div>

      {visibleCount < filteredActivity.length && (
        <div className="text-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setVisibleCount((prev) => prev + 5)}
            data-testid="button-load-more"
          >
            Load More
          </Button>
        </div>
      )}
    </div>
  );
}
