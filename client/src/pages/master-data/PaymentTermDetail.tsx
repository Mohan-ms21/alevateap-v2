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
  Clock,
  TrendingUp,
  DollarSign,
  Building,
  Percent,
  CalendarDays,
  Activity,
  Zap,
  FileText,
  ShieldCheck,
  Info,
  Settings,
} from "lucide-react";
import { paymentTermsData, entityCurrencyMap, formatCurrencyValue, formatNumber, formatDate } from "@/data/masterDataMockData";
import { RequestERPChangeModal } from "@/components/RequestERPChangeModal";

type TabId = "overview" | "configuration" | "usage" | "activity";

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

export default function PaymentTermDetail() {
  const [, params] = useRoute("/master-data/payment-terms/:termId");
  const termId = params?.termId;
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [copiedId, setCopiedId] = useState(false);
  const [erpChangeOpen, setErpChangeOpen] = useState(false);

  const term = paymentTermsData.find(t => t.id === termId);

  if (!term) {
    return (
      <div className="space-y-4" data-testid="page-payment-term-not-found">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/master-data/payment-terms" className="transition-colors flex items-center gap-1">
            <ChevronLeft className="h-3.5 w-3.5" />
            Payment Terms
          </Link>
        </div>
        <div className="text-center py-16">
          <h2 className="text-lg font-semibold">Payment Term Not Found</h2>
          <p className="text-muted-foreground mt-1">The payment term you're looking for doesn't exist.</p>
          <Link href="/master-data/payment-terms">
            <Button variant="outline" className="mt-4">Back to Payment Terms</Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(term.code);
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
    { label: "Usage YTD", value: formatNumber(term.usageYTD), sub: "invoices", icon: TrendingUp },
    { label: "Total Value YTD", value: formatCurrencyValue(term.totalValueYTD, "USD"), sub: "", icon: DollarSign },
    { label: "Avg Days to Pay", value: `${term.avgDaysToPayment}`, sub: "days", icon: CalendarDays },
    { label: "Entity Assignments", value: `${term.entityAssignments.length}`, sub: "entities", icon: Building },
    { label: "Discount Taken Rate", value: term.discountPercent > 0 ? `${term.discountTakenRate}%` : "N/A", sub: "", icon: Percent },
  ];

  return (
    <div className="space-y-4" data-testid="page-payment-term-detail">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/master-data" className="transition-colors" data-testid="link-breadcrumb-master-data">Master Data</Link>
        <span>/</span>
        <Link href="/master-data/payment-terms" className="transition-colors" data-testid="link-breadcrumb-payment-terms">Payment Terms</Link>
        <span>/</span>
        <span className="text-foreground font-medium">{term.code}</span>
      </div>

      <div className="flex items-start justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-md bg-muted flex items-center justify-center">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-semibold font-mono" data-testid="text-term-code">{term.code}</h1>
              <Button
                size="icon"
                variant="ghost"
                onClick={handleCopy}
                data-testid="button-copy-code"
              >
                {copiedId ? <CheckCircle2 className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              </Button>
              <ErpBadge erp={term.erp} />
              <StatusPill status={term.status} />
            </div>
            <p className="text-muted-foreground text-sm mt-0.5" data-testid="text-description">{term.description}</p>
            <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground flex-wrap">
              <span>Net {term.netDays} days</span>
              {term.discountPercent > 0 && <span>{term.discountPercent}% / {term.discountDays} days</span>}
              <span>Baseline: {term.baselineDate}</span>
              <span>Valid from {formatDate(term.validFrom)}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setErpChangeOpen(true)} data-testid="button-request-erp-change">
            <Lock className="h-4 w-4 mr-1.5" />
            Request ERP Change
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon" variant="outline" data-testid="button-more-actions">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem>
                <ExternalLink className="h-4 w-4 mr-2" />
                View in ERP
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Copy className="h-4 w-4 mr-2" />
                Duplicate Term
              </DropdownMenuItem>
              <DropdownMenuItem>
                <FileText className="h-4 w-4 mr-2" />
                View Invoices Using This Term
              </DropdownMenuItem>
              <DropdownMenuItem>
                <ShieldCheck className="h-4 w-4 mr-2" />
                Run Validation
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <RequestERPChangeModal
        open={erpChangeOpen}
        onOpenChange={setErpChangeOpen}
        entityType="Payment Term"
        entityId={term.code}
      />

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="p-3" data-testid={`kpi-${kpi.label.toLowerCase().replace(/\s+/g, '-')}`}>
            <div className="flex items-center gap-2 mb-1">
              <kpi.icon className="h-3.5 w-3.5 text-muted-foreground" />
              <p className="text-[11px] font-medium text-muted-foreground">{kpi.label}</p>
            </div>
            <p className="text-base font-bold text-foreground">{kpi.value}</p>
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
              <CardTitle className="text-base">Payment Term Identity</CardTitle>
              <FieldSourceBadge source="erp" />
            </CardHeader>
            <CardContent>
              <LockedField label="Term Code" value={term.code} />
              <LockedField label="Description" value={term.description} />
              <LockedField label="Net Days" value={`${term.netDays} days`} />
              <LockedField label="Baseline Date" value={term.baselineDate} />
              <LockedField label="Grace Period" value={term.gracePeriod > 0 ? `${term.gracePeriod} days` : "None"} />
              <LockedField label="Primary Entity Code" value={term.companyCode} />
              <LockedField label="Valid From" value={formatDate(term.validFrom)} />
              <LockedField label="Valid To" value={term.validTo ? formatDate(term.validTo) : "No expiry"} />
            </CardContent>
          </Card>

          {term.discountPercent > 0 && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
                <CardTitle className="text-base">Discount Configuration</CardTitle>
                <FieldSourceBadge source="erp" />
              </CardHeader>
              <CardContent>
                <LockedField label="Discount Percentage" value={`${term.discountPercent}%`} />
                <LockedField label="Discount Days" value={`${term.discountDays} days`} />
                <LockedField label="Discount Taken Rate" value={`${term.discountTakenRate}%`} />
                <LockedField label="Potential Discount YTD" value={formatCurrencyValue(term.potentialDiscount, "USD")} />
                <LockedField label="Discount Realized YTD" value={formatCurrencyValue(term.discountRealized, "USD")} />
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">Usage Summary</CardTitle>
              <FieldSourceBadge source="insights" />
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Invoices YTD</span>
                <span className="text-sm font-semibold">{formatNumber(term.usageYTD)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Value YTD</span>
                <span className="text-sm font-semibold">{formatCurrencyValue(term.totalValueYTD, "USD")}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Avg Days to Payment</span>
                <span className="text-sm font-semibold">{term.avgDaysToPayment} days</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Net Days</span>
                <span className="text-sm font-semibold">{term.netDays} days</span>
              </div>
            </CardContent>
          </Card>

          {term.discountPercent > 0 && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
                <CardTitle className="text-base">Discount Realization</CardTitle>
                <FieldSourceBadge source="insights" />
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Discount Rate</span>
                  <span className="text-sm font-semibold">{term.discountPercent}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Taken Rate</span>
                  <span className="text-sm font-semibold">{term.discountTakenRate}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Potential Savings</span>
                  <span className="text-sm font-semibold">{formatCurrencyValue(term.potentialDiscount, "USD")}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Realized Savings</span>
                  <span className="text-sm font-semibold text-[#16A34A]">{formatCurrencyValue(term.discountRealized, "USD")}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Missed Savings</span>
                  <span className="text-sm font-semibold text-[#E53935]">{formatCurrencyValue(term.potentialDiscount - term.discountRealized, "USD")}</span>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Entity Assignments</CardTitle>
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
                  {term.entityAssignments.map((entity) => (
                    <TableRow key={entity.code} data-testid={`row-entity-${entity.code}`}>
                      <TableCell className="font-mono text-sm font-medium">
                        {entity.code}
                        {entity.isDefault && (
                          <Badge variant="secondary" className="ml-2 text-[10px] no-default-hover-elevate no-default-active-elevate">Default</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-sm">{entity.name}</TableCell>
                      <TableCell><ErpBadge erp={entity.erp} /></TableCell>
                      <TableCell className="font-mono text-sm">{entityCurrencyMap[entity.code] || "USD"}</TableCell>
                      <TableCell><StatusPill status={entity.status} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "configuration" && (
        <div className="space-y-4" data-testid="tab-content-configuration">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">ERP Configuration</CardTitle>
              <FieldSourceBadge source="erp" />
            </CardHeader>
            <CardContent>
              <LockedField label="ERP System" value={term.erp} />
              <LockedField label="Term Code" value={term.code} />
              <LockedField label="Description" value={term.description} />
              <LockedField label="Net Days" value={`${term.netDays}`} />
              <LockedField label="Discount Percentage" value={term.discountPercent > 0 ? `${term.discountPercent}%` : "None"} />
              <LockedField label="Discount Days" value={term.discountDays > 0 ? `${term.discountDays}` : "N/A"} />
              <LockedField label="Baseline Date" value={term.baselineDate} />
              <LockedField label="Grace Period" value={term.gracePeriod > 0 ? `${term.gracePeriod} days` : "None"} />
              <LockedField label="Valid From" value={formatDate(term.validFrom)} />
              <LockedField label="Valid To" value={term.validTo ? formatDate(term.validTo) : "No expiry"} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Entity Code Assignments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-muted-foreground">Assigned Entity Codes</span>
                <span className="text-sm font-medium">{term.companyCodes.join(", ")}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-t">
                <span className="text-sm text-muted-foreground">Primary Entity Code</span>
                <span className="text-sm font-medium">{term.companyCode}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "usage" && (
        <div className="space-y-4" data-testid="tab-content-usage">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">Usage Statistics</CardTitle>
              <FieldSourceBadge source="insights" />
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Metric</TableHead>
                    <TableHead>Value</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="text-sm">Total Invoices YTD</TableCell>
                    <TableCell className="text-sm font-semibold">{formatNumber(term.usageYTD)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-sm">Total Value YTD</TableCell>
                    <TableCell className="text-sm font-semibold">{formatCurrencyValue(term.totalValueYTD, "USD")}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-sm">Average Days to Payment</TableCell>
                    <TableCell className="text-sm font-semibold">{term.avgDaysToPayment} days</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-sm">Net Days (Configured)</TableCell>
                    <TableCell className="text-sm font-semibold">{term.netDays} days</TableCell>
                  </TableRow>
                  {term.discountPercent > 0 && (
                    <>
                      <TableRow>
                        <TableCell className="text-sm">Discount Taken Rate</TableCell>
                        <TableCell className="text-sm font-semibold">{term.discountTakenRate}%</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="text-sm">Potential Discount YTD</TableCell>
                        <TableCell className="text-sm font-semibold">{formatCurrencyValue(term.potentialDiscount, "USD")}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="text-sm">Discount Realized YTD</TableCell>
                        <TableCell className="text-sm font-semibold text-[#16A34A]">{formatCurrencyValue(term.discountRealized, "USD")}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="text-sm">Missed Discount YTD</TableCell>
                        <TableCell className="text-sm font-semibold text-[#E53935]">{formatCurrencyValue(term.potentialDiscount - term.discountRealized, "USD")}</TableCell>
                      </TableRow>
                    </>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Entity Usage Breakdown</CardTitle>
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
                  {term.entityAssignments.map((entity) => (
                    <TableRow key={entity.code} data-testid={`row-usage-entity-${entity.code}`}>
                      <TableCell className="font-mono text-sm font-medium">{entity.code}</TableCell>
                      <TableCell className="text-sm">{entity.name}</TableCell>
                      <TableCell><ErpBadge erp={entity.erp} /></TableCell>
                      <TableCell className="font-mono text-sm">{entityCurrencyMap[entity.code] || "USD"}</TableCell>
                      <TableCell><StatusPill status={entity.status} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "activity" && (
        <div className="space-y-4" data-testid="tab-content-activity">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Audit Trail</CardTitle>
            </CardHeader>
            <CardContent>
              {term.activity.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No activity recorded</p>
              ) : (
                <div className="space-y-0">
                  {term.activity.map((entry, i) => (
                    <div key={i} className="flex items-start gap-3 py-3 border-b last:border-b-0" data-testid={`activity-${i}`}>
                      <div className="mt-0.5 h-8 w-8 rounded-md bg-muted flex items-center justify-center flex-shrink-0">
                        {entry.action.includes("Sync") ? <Zap className="h-4 w-4" /> :
                         entry.action.includes("Deactivated") ? <Clock className="h-4 w-4 text-[#6B7280]" /> :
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
