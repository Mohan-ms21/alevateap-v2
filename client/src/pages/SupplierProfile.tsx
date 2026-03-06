import { useState, useCallback, useEffect } from "react";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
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
  isPrimary: boolean;
  bankChangedFlag: boolean;
}

interface VatAccount {
  supplierCountry: string;
  vatRegistrationNumber: string;
}

interface Contact {
  contactType: string;
  contactFullName: string;
  contactEmail: string;
  contactAddress: string;
  contactCity: string;
  contactRegion: string;
  contactPostalcode: string;
  contactCountryCode: string;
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
}

interface EditableSupplierFields {
  vendorCategory: string;
  isOneTimeSupplier: boolean;
  isBlockedForPosting: boolean;
  headOfficeNumber: string;
  alternativePayee: string;
  purchaseOrderCurrency: string;
  accountingClerkEmail: string;
  supplierPhoneNumber: string;
  invoiceSubmissionMethod: string;
}

function getEditableFields(supplier: SupplierData): EditableSupplierFields {
  return {
    vendorCategory: supplier.vendorCategory,
    isOneTimeSupplier: supplier.isOneTimeSupplier,
    isBlockedForPosting: supplier.isBlockedForPosting,
    headOfficeNumber: supplier.headOfficeNumber || "",
    alternativePayee: supplier.alternativePayee || "",
    purchaseOrderCurrency: supplier.purchaseOrderCurrency,
    accountingClerkEmail: supplier.accountingClerkEmail,
    supplierPhoneNumber: supplier.supplierPhoneNumber,
    invoiceSubmissionMethod: supplier.invoiceSubmissionMethod,
  };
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
      { text: "Vendor under review for strategic agreement renewal Q2 2026", author: "Sarah J.", date: "Feb 28, 2026" }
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
      { companyCode: "US-100", entityName: "North America HQ", erp: "SAP", paymentTermCode: "NET30", paymentMethodID: "ACH", paymentBlockIndicator: "N", active: true },
      { companyCode: "US-101", entityName: "US West", erp: "SAP", paymentTermCode: "NET30", paymentMethodID: "ACH", paymentBlockIndicator: "N", active: true }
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
      }
    ],
    vatAccounts: [
      { supplierCountry: "US", vatRegistrationNumber: "US123456789" }
    ],
    contacts: [
      {
        contactType: "Finance",
        contactFullName: "Martha Smith",
        contactEmail: "martha@acme.com",
        contactAddress: "42 Wall Street",
        contactCity: "New York",
        contactRegion: "NY",
        contactPostalcode: "10001",
        contactCountryCode: "US",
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
      { type: "manual_edit", title: "Vendor category changed to Strategic", detail: "Updated by Admin (Sarah J.)", timestamp: "Feb 25, 2026" },
      { type: "portal_invitation", title: "Portal invitation sent", detail: "Sent to martha@acme.com", timestamp: "Feb 20, 2026" },
    ],
    sourceSystem: "SAP",
    status: "active",
    reconciliationAccount: "160000",
    memberSince: "Jan 2023",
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
      }
    ],
    vatAccounts: [
      { supplierCountry: "JP", vatRegistrationNumber: "JP456789012" }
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
    portalStatus: "registered",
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
      { companyCode: "US-100", entityName: "North America HQ", erp: "SAP", paymentTermCode: "NET30", paymentMethodID: "Check", paymentBlockIndicator: "Y", active: true }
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
      }
    ],
    activity: [
      { type: "vendor_blocked", title: "Vendor blocked for posting", detail: "Blocked by compliance team", timestamp: "Jan 15, 2026" },
      { type: "manual_edit", title: "Vendor category changed to Standard", detail: "Changed by Admin", timestamp: "Jan 10, 2026" },
    ],
    sourceSystem: "SAP",
    status: "blocked",
    form1099Box: "NEC Box 1",
    reconciliationAccount: "160000",
    memberSince: "Nov 2023",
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
    approved: "bg-[#2E9B9B]/15 text-[#2E9B9B]",
    standard: "bg-[#E5E7E8] text-[#374151] dark:bg-gray-700 dark:text-gray-300",
    "one-time": "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400",
    "high risk": "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
  };
  const label = category.charAt(0).toUpperCase() + category.slice(1);
  return (
    <Badge data-testid="badge-vendor-category" className={`${colorMap[category] || colorMap["standard"]} border-0`}>
      {label}
    </Badge>
  );
}

function PortalStatusBadge({ status }: { status: string }) {
  if (status === "registered") return <Badge className="bg-[#DCFCE7] text-[#16A34A] dark:bg-green-900/30 dark:text-green-400 border-0">Registered</Badge>;
  if (status === "invited") return <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-0">Invited</Badge>;
  if (status === "declined") return <Badge className="bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 border-0">Declined</Badge>;
  return <Badge variant="secondary">Not Invited</Badge>;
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

type TabId = "overview" | "identity" | "banking" | "contacts" | "tax" | "activity";

const tabs: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "identity", label: "Identity", icon: Building2 },
  { id: "banking", label: "Banking", icon: CreditCard },
  { id: "contacts", label: "Contacts", icon: Users },
  { id: "tax", label: "Tax & Compliance", icon: Shield },
  { id: "activity", label: "Activity", icon: Clock },
];

export default function SupplierProfile() {
  const [, params] = useRoute("/suppliers/:supplierId");
  const supplierId = params?.supplierId || "1";
  const supplier = getSupplierById(supplierId);
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [revealedAccounts, setRevealedAccounts] = useState<Set<string>>(new Set());
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<EditableSupplierFields | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    setIsEditing(false);
    setEditData(null);
  }, [supplierId]);

  const startEditing = useCallback(() => {
    if (!supplier) return;
    setEditData(getEditableFields(supplier));
    setIsEditing(true);
    setActiveTab("identity");
  }, [supplier]);

  const cancelEditing = useCallback(() => {
    setIsEditing(false);
    setEditData(null);
  }, []);

  const saveEditing = useCallback(() => {
    if (!supplier || !editData) return;
    supplier.vendorCategory = editData.vendorCategory;
    supplier.isOneTimeSupplier = editData.isOneTimeSupplier;
    supplier.isBlockedForPosting = editData.isBlockedForPosting;
    supplier.headOfficeNumber = editData.headOfficeNumber || undefined;
    supplier.alternativePayee = editData.alternativePayee || undefined;
    supplier.purchaseOrderCurrency = editData.purchaseOrderCurrency;
    supplier.accountingClerkEmail = editData.accountingClerkEmail;
    supplier.supplierPhoneNumber = editData.supplierPhoneNumber;
    supplier.invoiceSubmissionMethod = editData.invoiceSubmissionMethod;
    setIsEditing(false);
    setEditData(null);
    toast({ title: "Changes saved", description: "Supplier details have been updated successfully." });
  }, [supplier, editData, toast]);

  const updateField = useCallback(<K extends keyof EditableSupplierFields>(field: K, value: EditableSupplierFields[K]) => {
    setEditData((prev) => prev ? { ...prev, [field]: value } : prev);
  }, []);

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
                <span>Last synced: Today, 09:41 AM</span>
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
            {isEditing ? (
              <>
                <Button variant="outline" onClick={cancelEditing} data-testid="button-cancel-edit">
                  <X className="h-4 w-4 mr-1.5" />
                  Cancel
                </Button>
                <Button onClick={saveEditing} data-testid="button-save-supplier">
                  <Save className="h-4 w-4 mr-1.5" />
                  Save Changes
                </Button>
              </>
            ) : (
              <Button variant="outline" onClick={startEditing} data-testid="button-edit-supplier">
                <Edit className="h-4 w-4 mr-1.5" />
                Edit
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" data-testid="button-more-actions">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem data-testid="menu-send-invitation">
                  <Mail className="h-4 w-4 mr-2" />
                  Send Portal Invitation
                </DropdownMenuItem>
                <DropdownMenuItem data-testid="menu-deactivate-portal">
                  <Ban className="h-4 w-4 mr-2" />
                  Deactivate Portal Access
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem data-testid="menu-block-supplier" className="text-destructive">
                  <Ban className="h-4 w-4 mr-2" />
                  Block Supplier
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem data-testid="menu-export-data">
                  <Download className="h-4 w-4 mr-2" />
                  Export Data
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-0 mt-4 border rounded-md border-[hsl(var(--card-border))] bg-card divide-x divide-[hsl(var(--card-border))]" data-testid="kpi-strip">
          <KpiTile label="Spend YTD" value={formatCurrency(supplier.spendYtd)} sub="+12% vs last year" />
          <KpiTile label="Risk Score" value={String(supplier.riskScore)} sub={supplier.riskLevel === "low" ? "Low Risk" : supplier.riskLevel === "medium" ? "Medium Risk" : "High Risk"} valueColor={getRiskColor(supplier.riskScore)} />
          <KpiTile label="Match Rate" value={`${supplier.matchRate}%`} sub="Last 90 days" />
          <KpiTile label="Unused Credits" value={supplier.unusedCredits > 0 ? `+${formatCurrency(supplier.unusedCredits)}` : formatCurrency(0)} sub={supplier.unusedCredits > 0 ? "Across 2 invoices" : "No credits"} valueColor={supplier.unusedCredits > 0 ? "text-primary" : undefined} />
          <KpiTile label="Portal Status" value={supplier.portalStatus === "registered" ? "Registered" : supplier.portalStatus === "invited" ? "Invited" : "Not Invited"} sub={supplier.portalRegistrationDate ? `Since ${formatDate(supplier.portalRegistrationDate)}` : "\u2014"} badge={<PortalStatusBadge status={supplier.portalStatus} />} />
        </div>
      </div>

      <div className="sticky top-0 z-30 bg-card border-b border-[hsl(var(--card-border))] px-6">
        <div className="flex items-center gap-1 overflow-x-auto" data-testid="tab-bar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const showContactBadge = tab.id === "contacts" && supplier.contacts.length > 1;
            const showTaxBadge = tab.id === "tax" && (supplier.whtSubject || supplier.form1099Required);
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
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 p-6">
        {activeTab === "overview" && <OverviewTab supplier={supplier} />}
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
          />
        )}
        {activeTab === "contacts" && (
          <ContactsTab supplier={supplier} toast={toast} />
        )}
        {activeTab === "tax" && (
          <TaxComplianceTab supplier={supplier} />
        )}
        {activeTab === "activity" && (
          <ActivityTab supplier={supplier} />
        )}
      </div>
    </div>
  );
}

function KpiTile({ label, value, sub, valueColor, badge }: { label: string; value: string; sub: string; valueColor?: string; badge?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-3 px-4 gap-0.5 text-center">
      <span className="text-[11px] text-muted-foreground uppercase tracking-wide">{label}</span>
      {badge ? (
        <div className="mt-1">{badge}</div>
      ) : (
        <span className={`text-xl font-semibold ${valueColor || "text-foreground"}`}>{value}</span>
      )}
      <span className="text-xs text-muted-foreground">{sub}</span>
    </div>
  );
}

function OverviewTab({ supplier }: { supplier: SupplierData }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_0.54fr] gap-5">
      <div className="flex flex-col gap-5">
        <SectionCard title="Supplier Identity">
          <FieldGrid
            fields={[
              { label: "Legal Name", value: supplier.supplierNameLine1, locked: true },
              { label: "Trading Name", value: supplier.supplierNameLine2 || "\u2014" },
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
              ), mono: false },
              { label: "Account Group", value: supplier.supplierAccountGroup, locked: true },
              { label: "Industry", value: supplier.industry, locked: true },
              { label: "One-Time Supplier", value: supplier.isOneTimeSupplier ? "Yes" : "No" },
              { label: "Head Office", value: supplier.headOfficeNumber || "\u2014" },
            ]}
          />
        </SectionCard>

        <SectionCard title="Address">
          <div className="text-sm text-foreground space-y-0.5">
            <p>{supplier.houseNumber} {supplier.streetName || ""}</p>
            {supplier.district && <p>{supplier.district}, {supplier.supplierCityName} {supplier.postalCode}</p>}
            {!supplier.district && <p>{supplier.supplierCityName}, {supplier.regionCode} {supplier.postalCode}</p>}
            <p>{countryNames[supplier.supplierCountry] || supplier.supplierCountry} ({supplier.supplierCountry})</p>
          </div>
          <a href={`https://maps.google.com/?q=${encodeURIComponent(`${supplier.houseNumber} ${supplier.streetName || ""} ${supplier.supplierCityName} ${supplier.supplierCountry}`)}`} target="_blank" rel="noopener noreferrer" className="text-[hsl(var(--link))] text-sm flex items-center gap-1 mt-2 hover:underline" data-testid="link-open-maps">
            <MapPin className="h-3.5 w-3.5" /> Open in Maps
          </a>
        </SectionCard>

        <SectionCard title="Entity Assignments">
          <p className="text-sm text-muted-foreground mb-3">Active in {supplier.companyCodes.length} entities</p>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Entity</TableHead>
                <TableHead>ERP</TableHead>
                <TableHead>Role</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {supplier.companyCodes.map((cc, i) => (
                <TableRow key={cc.companyCode}>
                  <TableCell>
                    <span className="font-medium">{cc.companyCode}</span>
                    <span className="text-muted-foreground ml-1.5">&middot; {cc.entityName}</span>
                  </TableCell>
                  <TableCell><ErpBadge erp={cc.erp} /></TableCell>
                  <TableCell>{i === 0 ? "Primary" : "Secondary"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </SectionCard>

        <SectionCard title="Payment Configuration">
          <FieldGrid
            fields={[
              { label: "Payment Terms", value: `${supplier.companyCodes[0]?.paymentTermCode || "\u2014"} \u2014 Net 30 Days`, locked: true },
              { label: "Payment Method", value: supplier.companyCodes[0]?.paymentMethodID || "\u2014", locked: true },
              { label: "Default Currency", value: supplier.purchaseOrderCurrency },
              { label: "Payment Block", value: supplier.companyCodes[0]?.paymentBlockIndicator === "Y" ? "Blocked" : "None", locked: true },
              { label: "Reconciliation Account", value: supplier.reconciliationAccount || "\u2014", locked: true },
            ]}
          />
        </SectionCard>
      </div>

      <div className="flex flex-col gap-5">
        <SectionCard title="Risk & Performance">
          <RiskScoreGauge score={supplier.riskScore} />
          <Separator className="my-4" />
          <div className="grid grid-cols-2 gap-4">
            <MiniStat label="Invoice Count YTD" value={String(supplier.invoiceCountYtd)} />
            <MiniStat label="Avg Invoice Value" value={formatCurrency(supplier.avgInvoiceValue)} />
            <MiniStat label="On-Time Payment" value={`${supplier.onTimePaymentRate}%`} />
            <MiniStat label="Days to Approval" value={String(supplier.avgDaysToApproval)} />
          </div>
        </SectionCard>

        <SectionCard title="Portal Status">
          <div className="flex flex-col items-center text-center gap-2 py-2">
            {supplier.portalStatus === "registered" && (
              <>
                <div className="h-12 w-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <CheckCircle2 className="h-6 w-6 text-[#16A34A]" />
                </div>
                <span className="text-sm font-medium text-[#16A34A]">Portal Active</span>
                <span className="text-xs text-muted-foreground">Registered {formatDate(supplier.portalRegistrationDate)}</span>
                <Badge variant="secondary" className="mt-1">{supplier.invoiceSubmissionMethod}</Badge>
              </>
            )}
            {supplier.portalStatus === "invited" && (
              <>
                <div className="h-12 w-12 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                  <Clock className="h-6 w-6 text-[#F59E0B]" />
                </div>
                <span className="text-sm font-medium text-[#F59E0B]">Invitation Sent</span>
                <Button variant="ghost" className="text-[hsl(var(--link))] text-sm p-0 h-auto" data-testid="button-resend-invitation">
                  Resend Invitation
                </Button>
              </>
            )}
            {supplier.portalStatus === "not_invited" && (
              <>
                <div className="h-12 w-12 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                  <Users className="h-6 w-6 text-muted-foreground" />
                </div>
                <span className="text-sm font-medium text-muted-foreground">Not Invited Yet</span>
                <Button data-testid="button-send-invitation">Send Invitation</Button>
              </>
            )}
          </div>
          <Separator className="my-3" />
          <div className="text-sm text-muted-foreground flex items-center gap-1.5">
            Invoice Submission Method: <span className="font-medium text-foreground">{supplier.invoiceSubmissionMethod}</span>
          </div>
        </SectionCard>

        <SectionCard title="Vendor Trust">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">
                {supplier.vendorTrustScore === "high" ? "High" : supplier.vendorTrustScore === "medium" ? "Medium" : "Low"}
              </span>
            </div>
            <TrustScorePill level={supplier.vendorTrustScore} />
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

        {supplier.internalNotes.length > 0 && (
          <SectionCard title="Internal Notes">
            <div className="space-y-3">
              {supplier.internalNotes.map((note, i) => (
                <div key={i} className="bg-secondary/50 rounded-md p-3">
                  <p className="text-sm italic text-foreground">&ldquo;{note.text}&rdquo;</p>
                  <p className="text-xs text-muted-foreground mt-1">&mdash; {note.author} &middot; {note.date}</p>
                </div>
              ))}
            </div>
          </SectionCard>
        )}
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
  return (
    <div className="flex flex-col gap-5 max-w-4xl">
      {isEditing && (
        <div className="flex items-center gap-3 p-3 rounded-md bg-blue-50 border border-blue-200 dark:bg-blue-900/20 dark:border-blue-800" data-testid="banner-editing-mode">
          <Edit className="h-4 w-4 text-[#1F84FF] flex-shrink-0" />
          <p className="text-sm text-foreground flex-1">You are editing this supplier. Fields with a lock icon are synced from the ERP system and cannot be modified here.</p>
        </div>
      )}

      <SectionCard title="General Information" editMode={isEditing}>
        <div className="space-y-6">
          <div>
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Name & Classification</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
              <ReadOnlyField label="Supplier Number" value={<span className="font-mono">{supplier.supplierNumber}</span>} locked />
              <ReadOnlyField label="ERP System" value={<ErpBadge erp={supplier.sourceSystem} />} locked />
              <ReadOnlyField label="Legal Name (Line 1)" value={supplier.supplierNameLine1} locked />
              <ReadOnlyField label="Name Line 2" value={supplier.supplierNameLine2 || "\u2014"} locked />
              <ReadOnlyField label="Name Line 3" value={supplier.supplierNameLine3 || "\u2014"} locked />
              <ReadOnlyField label="Account Group" value={supplier.supplierAccountGroup} locked />
              <ReadOnlyField label="Industry Sector" value={supplier.industry || "\u2014"} locked />

              {isEditing && editData ? (
                <>
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs text-muted-foreground">Vendor Category</span>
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
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="standard">Standard</SelectItem>
                        <SelectItem value="provisional">Provisional</SelectItem>
                        <SelectItem value="under_review">Under Review</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs text-muted-foreground">One-Time Supplier</span>
                    <Select
                      value={editData.isOneTimeSupplier ? "yes" : "no"}
                      onValueChange={(val) => updateField("isOneTimeSupplier", val === "yes")}
                    >
                      <SelectTrigger data-testid="select-one-time-supplier">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="yes">Yes</SelectItem>
                        <SelectItem value="no">No</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs text-muted-foreground">Blocked for Posting</span>
                    <Select
                      value={editData.isBlockedForPosting ? "yes" : "no"}
                      onValueChange={(val) => updateField("isBlockedForPosting", val === "yes")}
                    >
                      <SelectTrigger data-testid="select-blocked-posting">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="yes">Yes</SelectItem>
                        <SelectItem value="no">No</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs text-muted-foreground">Head Office Number</span>
                    <Input
                      value={editData.headOfficeNumber}
                      onChange={(e) => updateField("headOfficeNumber", e.target.value)}
                      placeholder="Enter head office number"
                      data-testid="input-head-office"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs text-muted-foreground">Alternative Payee</span>
                    <Input
                      value={editData.alternativePayee}
                      onChange={(e) => updateField("alternativePayee", e.target.value)}
                      placeholder="Enter alternative payee"
                      data-testid="input-alternative-payee"
                    />
                  </div>
                </>
              ) : (
                <>
                  <ReadOnlyField label="Vendor Category" value={<VendorCategoryBadge category={supplier.vendorCategory} />} />
                  <ReadOnlyField label="One-Time Supplier" value={supplier.isOneTimeSupplier ? "Yes" : "No"} />
                  <ReadOnlyField label="Blocked for Posting" value={
                    <span className={supplier.isBlockedForPosting ? "text-[#E53935] font-medium" : ""}>
                      {supplier.isBlockedForPosting ? "Yes" : "No"}
                    </span>
                  } />
                  <ReadOnlyField label="Head Office Number" value={supplier.headOfficeNumber || "\u2014"} />
                  <ReadOnlyField label="Alternative Payee" value={supplier.alternativePayee || "\u2014"} />
                </>
              )}
            </div>
          </div>

          <Separator />

          <div>
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Contact & Communication</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
              {isEditing && editData ? (
                <>
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs text-muted-foreground">Phone Number</span>
                    <Input
                      value={editData.supplierPhoneNumber}
                      onChange={(e) => updateField("supplierPhoneNumber", e.target.value)}
                      placeholder="Enter phone number"
                      data-testid="input-phone"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs text-muted-foreground">Accounting Clerk Email</span>
                    <Input
                      value={editData.accountingClerkEmail}
                      onChange={(e) => updateField("accountingClerkEmail", e.target.value)}
                      placeholder="Enter email"
                      data-testid="input-clerk-email"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs text-muted-foreground">Default Currency</span>
                    <Input
                      value={editData.purchaseOrderCurrency}
                      onChange={(e) => updateField("purchaseOrderCurrency", e.target.value)}
                      placeholder="e.g. USD"
                      data-testid="input-currency"
                    />
                  </div>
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
                        <SelectItem value="Portal">Portal</SelectItem>
                        <SelectItem value="Portal Upload">Portal Upload</SelectItem>
                        <SelectItem value="Email">Email</SelectItem>
                        <SelectItem value="Email (AP@)">Email (AP@)</SelectItem>
                        <SelectItem value="EDI">EDI</SelectItem>
                        <SelectItem value="Paper / Scan">Paper / Scan</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              ) : (
                <>
                  <ReadOnlyField label="Phone Number" value={supplier.supplierPhoneNumber} />
                  <ReadOnlyField label="Accounting Clerk Email" value={supplier.accountingClerkEmail} />
                  <ReadOnlyField label="Default Currency" value={supplier.purchaseOrderCurrency} />
                  <ReadOnlyField label="Invoice Submission Method" value={supplier.invoiceSubmissionMethod} />
                </>
              )}
            </div>
          </div>

          <Separator />

          <div>
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Address</h4>
            <FieldGrid
              fields={[
                { label: "House Number", value: supplier.houseNumber, locked: true },
                { label: "Street Name", value: supplier.streetName || "\u2014", locked: true },
                { label: "District", value: supplier.district || "\u2014", locked: true },
                { label: "City", value: supplier.supplierCityName, locked: true },
                { label: "Region / State", value: supplier.regionCode, locked: true },
                { label: "Postal Code", value: supplier.postalCode, locked: true },
                { label: "PO Box", value: supplier.poBox || "\u2014", locked: true },
                { label: "PO Box Postal Code", value: supplier.poBoxPostalCode || "\u2014", locked: true },
                { label: "Country", value: `${supplier.supplierCountry} ${countryNames[supplier.supplierCountry] || ""}`, locked: true },
              ]}
            />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Entity Assignments">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Company Code</TableHead>
              <TableHead>Entity Name</TableHead>
              <TableHead>ERP</TableHead>
              <TableHead>Payment Terms</TableHead>
              <TableHead>Payment Method</TableHead>
              <TableHead>Payment Block</TableHead>
              <TableHead>Active</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {supplier.companyCodes.map((cc) => (
              <TableRow key={cc.companyCode}>
                <TableCell className="font-medium">{cc.companyCode}</TableCell>
                <TableCell>{cc.entityName}</TableCell>
                <TableCell><ErpBadge erp={cc.erp} /></TableCell>
                <TableCell>{cc.paymentTermCode}</TableCell>
                <TableCell>{cc.paymentMethodID}</TableCell>
                <TableCell>{cc.paymentBlockIndicator === "Y" ? "Blocked" : "None"}</TableCell>
                <TableCell>
                  {cc.active ? (
                    <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                  ) : (
                    <span className="text-muted-foreground">\u2014</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <Button variant="outline" className="mt-3" data-testid="button-add-entity">
          <Plus className="h-4 w-4 mr-1.5" />
          Add Entity
        </Button>
      </SectionCard>

      {isEditing && (
        <div className="flex items-center justify-end gap-3 pt-2 pb-4" data-testid="edit-actions-footer">
          <Button variant="outline" onClick={onCancel} data-testid="button-cancel-edit-footer">
            Cancel
          </Button>
          <Button onClick={onSave} data-testid="button-save-footer">
            <Save className="h-4 w-4 mr-1.5" />
            Save Changes
          </Button>
        </div>
      )}
    </div>
  );
}

function ReadOnlyField({ label, value, locked }: { label: string; value: React.ReactNode; locked?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-muted-foreground flex items-center gap-1">
        {locked && <Lock className="h-3 w-3" />}
        {label}
      </span>
      <span className="text-sm text-foreground">{value || "\u2014"}</span>
    </div>
  );
}

function BankingTab({ supplier, revealedAccounts, toggleReveal, copyToClipboard }: {
  supplier: SupplierData;
  revealedAccounts: Set<string>;
  toggleReveal: (id: string) => void;
  copyToClipboard: (text: string) => void;
}) {
  return (
    <div className="flex flex-col gap-5 max-w-4xl">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h2 className="text-lg font-semibold text-foreground">Bank Accounts</h2>
        <Button data-testid="button-add-bank-account">
          <Plus className="h-4 w-4 mr-1.5" />
          Add Bank Account
        </Button>
      </div>

      {supplier.bankChangedFlag && (
        <div className="flex items-start gap-3 p-3 rounded-md bg-[#FEF3C7] border border-[#F59E0B] dark:bg-amber-900/20 dark:border-amber-700" data-testid="banner-bank-changed">
          <AlertTriangle className="h-5 w-5 text-[#F59E0B] flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm text-foreground">Bank details were changed recently. Please verify before processing payments.</p>
          </div>
          <Button variant="outline" size="sm" data-testid="button-acknowledge-bank-change">
            Acknowledge
          </Button>
        </div>
      )}

      {supplier.bankAccounts.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <CreditCard className="h-10 w-10 text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No bank accounts found.</p>
            <Button variant="outline" className="mt-3" data-testid="button-add-bank-empty">
              <Plus className="h-4 w-4 mr-1.5" />
              Add Bank Account
            </Button>
          </CardContent>
        </Card>
      ) : (
        supplier.bankAccounts.map((bank) => {
          const isRevealed = revealedAccounts.has(bank.supplierBankID);
          return (
            <Card key={bank.supplierBankID} data-testid={`card-bank-${bank.supplierBankID}`}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-muted-foreground" />
                    <span className="font-semibold text-foreground">{bank.bankName}</span>
                    {bank.isPrimary && (
                      <Badge className="bg-[#16A34A] text-white border-0" data-testid="badge-primary-bank">Primary</Badge>
                    )}
                    {bank.bankChangedFlag && (
                      <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-0">Changed</Badge>
                    )}
                  </div>
                  {!bank.isPrimary && (
                    <Button variant="outline" size="sm" data-testid="button-make-default-bank">
                      Make Default
                    </Button>
                  )}
                </div>

                <FieldGrid
                  fields={[
                    { label: "Account Holder", value: bank.bankAccountHolderName },
                    { label: "Account Number", value: (
                      <span className="flex items-center gap-1.5">
                        <span className="font-mono">{isRevealed ? "1234567" + bank.bankAccountNumber.slice(-4) : bank.bankAccountNumber}</span>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button onClick={() => copyToClipboard(bank.bankAccountNumber)} data-testid={`button-copy-account-${bank.supplierBankID}`}>
                              <Copy className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>Copy</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button onClick={() => toggleReveal(bank.supplierBankID)} data-testid={`button-reveal-account-${bank.supplierBankID}`}>
                              {isRevealed ? <EyeOff className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" /> : <Eye className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />}
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>{isRevealed ? "Hide" : "Reveal"}</TooltipContent>
                        </Tooltip>
                      </span>
                    )},
                    { label: "IBAN", value: bank.IBAN || "\u2014", mono: true },
                    { label: "SWIFT / BIC", value: bank.swiftCode, mono: true },
                    { label: "Bank Number", value: bank.bankNumber },
                    { label: "Control Key", value: bank.bankControlKey },
                    { label: "Country", value: `${bank.BankCountryCode} ${countryNames[bank.BankCountryCode] || ""}` },
                    { label: "Valid From", value: formatDate(bank.validFromDate) },
                  ]}
                />

                <div className="flex items-center gap-2 mt-4 justify-end">
                  <Button variant="outline" size="sm" data-testid={`button-edit-bank-${bank.supplierBankID}`}>
                    <Edit className="h-3.5 w-3.5 mr-1.5" />
                    Edit
                  </Button>
                  <Button variant="outline" size="sm" className="text-destructive" data-testid={`button-delete-bank-${bank.supplierBankID}`}>
                    <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })
      )}

      {supplier.vatAccounts.length > 0 && (
        <SectionCard title="VAT Registration Accounts">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Country</TableHead>
                <TableHead>VAT Registration Number</TableHead>
                <TableHead className="w-16">Edit</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {supplier.vatAccounts.map((vat, i) => (
                <TableRow key={i}>
                  <TableCell>{vat.supplierCountry}</TableCell>
                  <TableCell className="font-mono">{vat.vatRegistrationNumber}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" data-testid={`button-edit-vat-${i}`}>
                      <Edit className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </SectionCard>
      )}
    </div>
  );
}

const contactTypeColors: Record<string, string> = {
  Finance: "#04999A",
  AP: "#2E9B9B",
  Sales: "#E35284",
  Legal: "#8647A7",
  Operations: "#1E4C4F",
  IT: "#948BB5",
};

function ContactsTab({ supplier, toast }: { supplier: SupplierData; toast: ReturnType<typeof useToast>["toast"] }) {
  const contacts = supplier.contacts;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h3 className="text-lg font-semibold" data-testid="text-contacts-heading">Contacts ({contacts.length})</h3>
        <Button variant="outline" size="sm" data-testid="button-add-contact">
          <Plus className="h-4 w-4 mr-1.5" />
          Add Contact
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {contacts.map((contact, idx) => {
          const initials = contact.contactFullName
            .split(" ")
            .map((n) => n[0])
            .join("")
            .slice(0, 2);
          const typeColor = contactTypeColors[contact.contactType] || "#374151";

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
                    <p className="text-sm font-semibold" data-testid={`text-contact-name-${idx}`}>
                      {contact.contactFullName}
                    </p>
                    <p className="text-xs text-muted-foreground">{contact.contactType}</p>
                  </div>
                </div>
                <Badge
                  className="text-[10px] no-default-hover-elevate no-default-active-elevate"
                  style={{ backgroundColor: typeColor, color: "#fff" }}
                >
                  {contact.contactType}
                </Badge>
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
                <div className="flex items-start gap-2">
                  <MapPin className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <div className="text-muted-foreground text-xs">
                    <p>{contact.contactAddress}</p>
                    <p>{contact.contactCity}, {contact.contactRegion} {contact.contactPostalcode}</p>
                    <p>{contact.contactCountryCode}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-4 pt-3 border-t">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(`mailto:${contact.contactEmail}`, "_blank")}
                  data-testid={`button-send-email-${idx}`}
                >
                  <Send className="h-3.5 w-3.5 mr-1.5" />
                  Send Email
                </Button>
                <Button variant="ghost" size="sm" data-testid={`button-edit-contact-${idx}`}>
                  <Edit className="h-3.5 w-3.5 mr-1.5" />
                  Edit
                </Button>
              </div>
            </Card>
          );
        })}

        <Card className="p-5 border-dashed flex flex-col items-center justify-center min-h-[200px] hover-elevate cursor-pointer" data-testid="card-add-contact">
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

function TaxComplianceTab({ supplier }: { supplier: SupplierData }) {
  return (
    <div className="space-y-6">
      <SectionCard title="Tax Identification">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
          <FieldRow label="Tax ID Type" value="TIN" />
          <FieldRow label="Tax Number 1" value={supplier.taxNumber1} />
          <FieldRow label="Tax Number 2" value={undefined} />
          <FieldRow label="VAT Registration" value={supplier.vatRegistrationNumber} />
          <FieldRow label="Tax Jurisdiction" value={supplier.taxJurisdiction} />
          <FieldRow label="Purchase Order Currency" value={supplier.purchaseOrderCurrency} />
        </div>
      </SectionCard>

      <SectionCard title="Withholding Tax (WHT)">
        {supplier.whtSubject ? (
          <>
            <div className="flex items-center gap-2 p-3 rounded-md mb-4 text-sm" style={{ backgroundColor: "#FEF3C7", border: "1px solid #F59E0B" }}>
              <AlertTriangle className="h-4 w-4 flex-shrink-0" style={{ color: "#F59E0B" }} />
              <span>This supplier is subject to Withholding Tax</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
              <FieldRow label="Subject to WHT" value="Yes" />
              <FieldRow label="WHT Tax Code" value={supplier.whtTaxCode || "W01"} />
              <FieldRow label="WHT Type" value={supplier.whtType || "US 1099"} />
              <FieldRow label="1099 Required" value={supplier.form1099Required ? "Yes" : "No"} />
              <FieldRow label="1099 Box" value={supplier.form1099Box || "NEC Box 1"} />
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2 p-3 rounded-md text-sm text-muted-foreground bg-muted/50">
            <Info className="h-4 w-4 flex-shrink-0" />
            <span>Withholding Tax does not apply to this supplier.</span>
          </div>
        )}
      </SectionCard>

      <SectionCard title="VAT Accounts">
        {supplier.vatAccounts.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Country</TableHead>
                <TableHead>VAT Registration Number</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {supplier.vatAccounts.map((vat, idx) => (
                <TableRow key={idx}>
                  <TableCell className="font-medium">{vat.supplierCountry}</TableCell>
                  <TableCell className="font-mono text-sm">{vat.vatRegistrationNumber}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p className="text-sm text-muted-foreground">No VAT accounts configured.</p>
        )}
        <Button variant="link" size="sm" className="mt-2 px-0 text-[#1F84FF]" data-testid="button-add-vat">
          <Plus className="h-3.5 w-3.5 mr-1" />
          Add VAT Account
        </Button>
      </SectionCard>

      <SectionCard title="Compliance Status">
        <div className="space-y-3">
          {[
            { check: "Tax ID Verified", status: "verified", icon: CheckCircle2, color: "#16A34A" },
            { check: "DUNS / D&B", status: "not_linked", icon: AlertTriangle, color: "#F59E0B" },
            { check: "Sanctions Screening", status: "clear", icon: ShieldCheck, color: "#16A34A" },
          ].map((item, idx) => (
            <div key={idx} className="flex items-center justify-between py-2 border-b last:border-0" data-testid={`row-compliance-${idx}`}>
              <span className="text-sm">{item.check}</span>
              <div className="flex items-center gap-1.5">
                <item.icon className="h-4 w-4" style={{ color: item.color }} />
                <span className="text-sm font-medium" style={{ color: item.color }}>
                  {item.status === "verified" ? "Verified" : item.status === "clear" ? "Clear" : "Not Linked"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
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
  bank_changed: { icon: Landmark, color: "#F59E0B" },
  vendor_blocked: { icon: Lock, color: "#E53935" },
  manual_edit: { icon: Pencil, color: "#666F7F" },
  erp_sync: { icon: RefreshCw, color: "#666F7F" },
};

function ActivityTab({ supplier }: { supplier: SupplierData }) {
  const [dateRange, setDateRange] = useState("90d");
  const [eventType, setEventType] = useState("all");
  const [visibleCount, setVisibleCount] = useState(5);

  const filteredActivity = supplier.activity.filter((event) => {
    if (eventType === "all") return true;
    return event.type === eventType;
  });

  const visibleActivity = filteredActivity.slice(0, visibleCount);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 rounded-md border p-0.5">
          {["7d", "30d", "90d", "Custom"].map((range) => (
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
              {range === "Custom" ? "Custom" : `Last ${range}`}
            </button>
          ))}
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
          <option value="erp_sync">System</option>
          <option value="manual_edit">Manual</option>
        </select>
      </div>

      <div className="space-y-1">
        {visibleActivity.map((event, idx) => {
          const config = activityEventConfig[event.type] || { icon: Info, color: "#666F7F" };
          const EventIcon = config.icon;

          return (
            <div
              key={idx}
              className="flex items-start gap-3 py-3 border-b last:border-0"
              data-testid={`activity-item-${idx}`}
            >
              <div
                className="flex items-center justify-center h-8 w-8 rounded-full flex-shrink-0 mt-0.5"
                style={{ backgroundColor: `${config.color}15` }}
              >
                <EventIcon className="h-4 w-4" style={{ color: config.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium" data-testid={`text-activity-title-${idx}`}>
                  {event.title}
                </p>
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
