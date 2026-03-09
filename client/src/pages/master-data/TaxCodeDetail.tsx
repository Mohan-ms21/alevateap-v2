import { useState } from "react";
import { Link, useRoute } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  ChevronLeft,
  Copy,
  Edit,
  MoreHorizontal,
  Lock,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Receipt,
  TrendingUp,
  DollarSign,
  Building,
  ShieldCheck,
  Activity,
  Clock,
  FileText,
  Zap,
  AlertTriangle,
  Percent,
  Info,
  Settings,
} from "lucide-react";
import { taxCodesData, formatCurrencyValue, formatNumber, formatDate, entityCurrencyMap } from "@/data/masterDataMockData";
import { RequestERPChangeModal } from "@/components/RequestERPChangeModal";

type TabId = "overview" | "configuration" | "usage" | "activity";

function LockedField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2 border-b last:border-b-0">
      <span className="text-sm text-muted-foreground flex items-center gap-1.5">
        <Lock className="h-3 w-3" />
        {label}
      </span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}

function FieldSourceBadge({ source }: { source: "erp" | "insights" | "config" }) {
  if (source === "erp") {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge variant="secondary" className="text-[10px] gap-1 no-default-hover-elevate no-default-active-elevate cursor-help">
            <Lock className="h-3 w-3" />
            ERP-Managed
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="left" className="max-w-[260px]">
          <p className="text-xs">This data is synced from your ERP system and cannot be edited in Alevate. To change these values, update them in your ERP and sync again.</p>
        </TooltipContent>
      </Tooltip>
    );
  }
  if (source === "insights") {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge variant="secondary" className="text-[10px] gap-1 no-default-hover-elevate no-default-active-elevate cursor-help">
            <Info className="h-3 w-3" />
            Alevate Insights
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="left" className="max-w-[260px]">
          <p className="text-xs">This value is calculated by Alevate based on your invoice processing data. Updates automatically as new invoices are processed.</p>
        </TooltipContent>
      </Tooltip>
    );
  }
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge variant="secondary" className="text-[10px] gap-1 no-default-hover-elevate no-default-active-elevate cursor-help">
          <Settings className="h-3 w-3" />
          Alevate Config
        </Badge>
      </TooltipTrigger>
      <TooltipContent side="left" className="max-w-[260px]">
        <p className="text-xs">This field can be edited in Alevate and is used for insights and recommendations. Changes here do not sync back to your ERP.</p>
      </TooltipContent>
    </Tooltip>
  );
}

function TaxTypePill({ type }: { type: string }) {
  const config: Record<string, { bg: string; text: string; label: string }> = {
    Input: { bg: "bg-[#DBEAFE]", text: "text-[#1D4ED8]", label: "Input" },
    Output: { bg: "bg-[#E0E7FF]", text: "text-[#4F46E5]", label: "Output" },
    WHT: { bg: "bg-[#FCE7F3]", text: "text-[#BE185D]", label: "WHT" },
  };
  const c = config[type] || { bg: "bg-[#F3F4F6]", text: "text-[#6B7280]", label: type };
  return <Badge className={`${c.bg} ${c.text} border-0 no-default-hover-elevate no-default-active-elevate`}>{c.label}</Badge>;
}

function ErpBadge({ erp }: { erp: string }) {
  const config: Record<string, { bg: string; text: string }> = {
    SAP: { bg: "bg-[#DBEAFE]", text: "text-[#0070F3]" },
    Oracle: { bg: "bg-[#FEE2E2]", text: "text-[#C74634]" },
    NetSuite: { bg: "bg-[#CFFAFE]", text: "text-[#009EDB]" },
    D365: { bg: "bg-[#F3F4F6]", text: "text-[#000000]" },
  };
  const c = config[erp] || { bg: "bg-[#F3F4F6]", text: "text-[#6B7280]" };
  return <Badge className={`${c.bg} ${c.text} border-0 no-default-hover-elevate no-default-active-elevate`}>{erp}</Badge>;
}

function StatusPill({ status }: { status: string }) {
  const config: Record<string, { bg: string; text: string; label: string }> = {
    active: { bg: "bg-[#DCFCE7]", text: "text-[#16A34A]", label: "Active" },
    inactive: { bg: "bg-[#F3F4F6]", text: "text-[#6B7280]", label: "Inactive" },
    blocked: { bg: "bg-[#FEE2E2]", text: "text-[#E53935]", label: "Blocked" },
    expired: { bg: "bg-[#FEF3C7]", text: "text-[#F59E0B]", label: "Expired" },
  };
  const c = config[status] || config.inactive;
  return <Badge className={`${c.bg} ${c.text} border-0 no-default-hover-elevate no-default-active-elevate`}>{c.label}</Badge>;
}

export default function TaxCodeDetail() {
  const [, params] = useRoute("/master-data/tax-codes/:taxCodeId");
  const taxCodeId = params?.taxCodeId;
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [copiedId, setCopiedId] = useState(false);
  const [erpChangeOpen, setErpChangeOpen] = useState(false);

  const taxCode = taxCodesData.find(tc => tc.id === taxCodeId);

  if (!taxCode) {
    return (
      <div className="space-y-4" data-testid="page-tax-code-not-found">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/master-data/tax-codes" className="transition-colors flex items-center gap-1">
            <ChevronLeft className="h-3.5 w-3.5" />
            Tax Codes
          </Link>
        </div>
        <div className="text-center py-16">
          <h2 className="text-lg font-semibold">Tax Code Not Found</h2>
          <p className="text-muted-foreground mt-1">The tax code you're looking for doesn't exist.</p>
          <Link href="/master-data/tax-codes">
            <Button variant="outline" className="mt-4">Back to Tax Codes</Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(taxCode.code);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const tabs: { id: TabId; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "configuration", label: "Configuration" },
    { id: "usage", label: "Usage Analytics" },
    { id: "activity", label: "Activity" },
  ];

  const kpis = [
    { label: "Tax Rate", value: `${taxCode.taxRate}%`, sub: taxCode.taxType, icon: Percent },
    { label: "Usage YTD", value: formatNumber(taxCode.usageYTD), sub: "transactions", icon: TrendingUp },
    { label: "Total Tax YTD", value: formatCurrencyValue(taxCode.totalTaxYTD, "USD"), sub: "", icon: DollarSign },
    { label: "Entity Coverage", value: `${taxCode.entityAssignments.length}`, sub: "entities", icon: Building },
    { label: "Validation", value: taxCode.status === "expired" ? "Expired" : "Passed", sub: "", icon: ShieldCheck },
  ];

  const validationChecks = [
    { label: "Tax code format valid", passed: true },
    { label: "GL account assigned", passed: taxCode.glAccount !== "N/A" },
    { label: "Active in at least one entity", passed: taxCode.entityAssignments.some(e => e.status === "active") },
    { label: "Not expired", passed: taxCode.status !== "expired" },
  ];

  return (
    <div className="space-y-4" data-testid="page-tax-code-detail">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/master-data" className="transition-colors" data-testid="link-breadcrumb-master-data">Master Data</Link>
        <span>/</span>
        <Link href="/master-data/tax-codes" className="transition-colors" data-testid="link-breadcrumb-tax-codes">Tax Codes</Link>
        <span>/</span>
        <span className="text-foreground font-medium">{taxCode.code}</span>
      </div>

      <div className="flex items-start justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-md bg-muted flex items-center justify-center">
            <Receipt className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-semibold font-mono" data-testid="text-tax-code">{taxCode.code}</h1>
              <Button
                size="icon"
                variant="ghost"
                onClick={handleCopy}
                data-testid="button-copy-code"
              >
                {copiedId ? <CheckCircle2 className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              </Button>
              <ErpBadge erp={taxCode.erp} />
              <TaxTypePill type={taxCode.taxType} />
              <StatusPill status={taxCode.status} />
            </div>
            <p className="text-muted-foreground text-sm mt-0.5" data-testid="text-description">{taxCode.description}</p>
            <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground flex-wrap">
              <span>{taxCode.jurisdiction}</span>
              <span>GL: {taxCode.glAccount}</span>
              <span>Valid from {formatDate(taxCode.validFrom)}</span>
              {taxCode.validTo && <span>Valid to {formatDate(taxCode.validTo)}</span>}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setErpChangeOpen(true)} data-testid="button-request-erp-change">
            <Lock className="h-4 w-4 mr-1.5" />
            Request ERP Change
          </Button>
          <Button variant="outline" data-testid="button-edit">
            <Edit className="h-4 w-4 mr-1.5" />
            Edit
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon" variant="outline" data-testid="button-more-actions">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <ExternalLink className="h-4 w-4 mr-2" />
                View in ERP
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Copy className="h-4 w-4 mr-2" />
                Duplicate Tax Code
              </DropdownMenuItem>
              <DropdownMenuItem>
                <ShieldCheck className="h-4 w-4 mr-2" />
                Run Validation
              </DropdownMenuItem>
              <DropdownMenuItem>
                <FileText className="h-4 w-4 mr-2" />
                View All Transactions
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <RequestERPChangeModal
        open={erpChangeOpen}
        onOpenChange={setErpChangeOpen}
        entityType="Tax Code"
        entityId={taxCode.code}
      />

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="p-3" data-testid={`kpi-${kpi.label.toLowerCase().replace(/\s+/g, '-')}`}>
            <div className="flex items-center gap-2 mb-1">
              <kpi.icon className="h-3.5 w-3.5 text-muted-foreground" />
              <p className="text-[11px] font-medium text-muted-foreground">{kpi.label}</p>
            </div>
            <p className={`text-base font-bold ${kpi.label === "Validation" && taxCode.status === "expired" ? "text-[#E53935]" : "text-foreground"}`}>
              {kpi.value}
            </p>
            {kpi.sub && <p className="text-[11px] text-muted-foreground">{kpi.sub}</p>}
          </Card>
        ))}
      </div>

      <div className="border-b sticky top-0 bg-background z-50">
        <nav className="flex gap-0" data-testid="tab-bar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-sm font-medium transition-colors relative ${
                activeTab === tab.id
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid={`tab-${tab.id}`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FA1468]" />
              )}
            </button>
          ))}
        </nav>
      </div>

      {activeTab === "overview" && (
        <div className="space-y-4 max-w-4xl" data-testid="tab-content-overview">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">Tax Code Identity</CardTitle>
              <FieldSourceBadge source="erp" />
            </CardHeader>
            <CardContent>
              <LockedField label="Tax Code" value={taxCode.code} />
              <LockedField label="Description" value={taxCode.description} />
              <LockedField label="Tax Rate" value={`${taxCode.taxRate}%`} />
              <LockedField label="Tax Type" value={taxCode.taxType} />
              <LockedField label="Jurisdiction" value={taxCode.jurisdiction} />
              <LockedField label="GL Account" value={taxCode.glAccount} />
              <LockedField label="Calculation Rule" value={taxCode.calculationRule} />
              <LockedField label="Valid From" value={formatDate(taxCode.validFrom)} />
              <LockedField label="Valid To" value={taxCode.validTo ? formatDate(taxCode.validTo) : "No expiry"} />
            </CardContent>
          </Card>

          {taxCode.taxType === "WHT" && (
            <Card data-testid="card-wht-configuration">
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
                <CardTitle className="text-base">Withholding Tax Configuration</CardTitle>
                <FieldSourceBadge source="erp" />
              </CardHeader>
              <CardContent>
                <LockedField label="WHT Type" value={taxCode.whtType || "—"} />
                <LockedField label="Country" value={taxCode.whtCountry || "—"} />
                <LockedField label="Recipient Type" value={taxCode.whtRecipientType || "—"} />
                <LockedField label="Certificate Required" value={taxCode.whtCertificateRequired ? "Yes" : "No"} />
                <LockedField label="Minimum Threshold" value={taxCode.whtMinimumThreshold !== undefined ? formatCurrencyValue(taxCode.whtMinimumThreshold, "USD") : "—"} />
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">Entity Assignments</CardTitle>
              <FieldSourceBadge source="erp" />
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Entity Code</TableHead>
                    <TableHead>Entity Name</TableHead>
                    <TableHead>ERP</TableHead>
                    <TableHead>Currency</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {taxCode.entityAssignments.map((entity) => (
                    <TableRow key={entity.code} data-testid={`row-entity-${entity.code}`}>
                      <TableCell className="font-mono text-sm font-medium">{entity.code}</TableCell>
                      <TableCell className="text-sm">{entity.name}</TableCell>
                      <TableCell><ErpBadge erp={entity.erp} /></TableCell>
                      <TableCell className="text-sm">{entityCurrencyMap[entity.code] || "USD"}</TableCell>
                      <TableCell>
                        <StatusPill status={entity.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">Usage Summary</CardTitle>
              <FieldSourceBadge source="insights" />
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Transactions YTD</span>
                <span className="text-sm font-semibold">{formatNumber(taxCode.usageYTD)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Tax YTD</span>
                <span className="text-sm font-semibold">{formatCurrencyValue(taxCode.totalTaxYTD, "USD")}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Tax Rate</span>
                <span className="text-sm font-semibold">{taxCode.taxRate}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Tax Type</span>
                <span className="text-sm font-semibold">{taxCode.taxType}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">Validation Status</CardTitle>
              <FieldSourceBadge source="insights" />
            </CardHeader>
            <CardContent className="space-y-3">
              {validationChecks.map((check) => (
                <div key={check.label} className="flex items-center gap-2" data-testid={`validation-${check.label.toLowerCase().replace(/\s+/g, '-')}`}>
                  {check.passed ? (
                    <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                  ) : (
                    <XCircle className="h-4 w-4 text-[#E53935]" />
                  )}
                  <span className="text-sm">{check.label}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "configuration" && (
        <div className="space-y-4 max-w-4xl" data-testid="tab-content-configuration">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">ERP Configuration</CardTitle>
              <FieldSourceBadge source="erp" />
            </CardHeader>
            <CardContent>
              <LockedField label="ERP System" value={taxCode.erp} />
              <LockedField label="Tax Code" value={taxCode.code} />
              <LockedField label="Description" value={taxCode.description} />
              <LockedField label="Tax Rate" value={`${taxCode.taxRate}%`} />
              <LockedField label="Tax Type" value={taxCode.taxType} />
              <LockedField label="Jurisdiction" value={taxCode.jurisdiction} />
              <LockedField label="GL Account" value={taxCode.glAccount} />
              <LockedField label="Calculation Rule" value={taxCode.calculationRule} />
              <LockedField label="Entity Code" value={taxCode.companyCode} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">Tax Calculation Details</CardTitle>
              <FieldSourceBadge source="erp" />
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-muted-foreground">Calculation Method</span>
                <span className="text-sm font-medium">{taxCode.calculationRule}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-t">
                <span className="text-sm text-muted-foreground">Rate</span>
                <span className="text-sm font-medium">{taxCode.taxRate}%</span>
              </div>
              <div className="flex items-center justify-between py-2 border-t">
                <span className="text-sm text-muted-foreground">Valid From</span>
                <span className="text-sm font-medium">{formatDate(taxCode.validFrom)}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-t">
                <span className="text-sm text-muted-foreground">Valid To</span>
                <span className="text-sm font-medium">{taxCode.validTo ? formatDate(taxCode.validTo) : "No expiry"}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "usage" && (
        <div className="space-y-4 max-w-4xl" data-testid="tab-content-usage">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">Usage by Entity</CardTitle>
              <FieldSourceBadge source="insights" />
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Entity Code</TableHead>
                    <TableHead>Entity Name</TableHead>
                    <TableHead>ERP</TableHead>
                    <TableHead>Currency</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {taxCode.entityAssignments.map((entity) => (
                    <TableRow key={entity.code} data-testid={`row-usage-entity-${entity.code}`}>
                      <TableCell className="font-mono text-sm font-medium">{entity.code}</TableCell>
                      <TableCell className="text-sm">{entity.name}</TableCell>
                      <TableCell><ErpBadge erp={entity.erp} /></TableCell>
                      <TableCell className="text-sm">{entityCurrencyMap[entity.code] || "USD"}</TableCell>
                      <TableCell>
                        <StatusPill status={entity.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">Usage Statistics</CardTitle>
              <FieldSourceBadge source="insights" />
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Transactions YTD</span>
                <span className="text-sm font-semibold">{formatNumber(taxCode.usageYTD)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Tax Calculated YTD</span>
                <span className="text-sm font-semibold">{formatCurrencyValue(taxCode.totalTaxYTD, "USD")}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Entity Codes</span>
                <span className="text-sm font-semibold">{taxCode.companyCodes.join(", ")}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "activity" && (
        <div className="space-y-4 max-w-4xl" data-testid="tab-content-activity">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Audit Trail</CardTitle>
            </CardHeader>
            <CardContent>
              {taxCode.activity.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No activity recorded</p>
              ) : (
                <div className="space-y-0">
                  {taxCode.activity.map((entry, i) => (
                    <div key={i} className="flex items-start gap-3 py-3 border-b last:border-b-0" data-testid={`activity-${i}`}>
                      <div className="mt-0.5 h-8 w-8 rounded-md bg-muted flex items-center justify-center flex-shrink-0">
                        {entry.action.includes("Sync") ? <Zap className="h-4 w-4" /> :
                         entry.action.includes("Expired") ? <AlertTriangle className="h-4 w-4 text-[#E53935]" /> :
                         entry.action.includes("Rate") ? <Percent className="h-4 w-4" /> :
                         <Activity className="h-4 w-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <p className="text-sm font-medium">{entry.action}</p>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDate(entry.date)}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{entry.details}</p>
                        <p className="text-xs text-muted-foreground">by {entry.user}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}