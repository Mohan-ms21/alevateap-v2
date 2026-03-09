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
  MoreHorizontal,
  Lock,
  ExternalLink,
  CheckCircle2,
  TrendingUp,
  DollarSign,
  Building,
  Activity,
  Clock,
  FileText,
  Zap,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Info,
  Settings,
} from "lucide-react";
import { currenciesData, entityCurrencyMap, formatCurrencyValue, formatNumber, formatDate } from "@/data/masterDataMockData";
import { RequestERPChangeModal } from "@/components/RequestERPChangeModal";

type TabId = "overview" | "rate-history" | "usage" | "activity";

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

export default function CurrencyDetail() {
  const [, params] = useRoute("/master-data/currencies/:currencyId");
  const currencyId = params?.currencyId;
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [copiedId, setCopiedId] = useState(false);
  const [erpChangeOpen, setErpChangeOpen] = useState(false);

  const currency = currenciesData.find(c => c.id === currencyId);

  if (!currency) {
    return (
      <div className="space-y-4" data-testid="page-currency-not-found">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/master-data/currencies" className="transition-colors flex items-center gap-1">
            <ChevronLeft className="h-3.5 w-3.5" />
            Currencies
          </Link>
        </div>
        <div className="text-center py-16">
          <h2 className="text-lg font-semibold">Currency Not Found</h2>
          <p className="text-muted-foreground mt-1">The currency you're looking for doesn't exist.</p>
          <Link href="/master-data/currencies">
            <Button variant="outline" className="mt-4">Back to Currencies</Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(currency.code);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const tabs: { id: TabId; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "rate-history", label: "Rate History" },
    { id: "usage", label: "Usage Analytics" },
    { id: "activity", label: "Activity" },
  ];

  const kpis = [
    { label: "Current Rate", value: currency.exchangeRate.toFixed(4), sub: `vs USD`, icon: DollarSign },
    { label: "30-Day Volatility", value: `${currency.volatility30d}%`, sub: `${currency.rateMin30d.toFixed(4)} - ${currency.rateMax30d.toFixed(4)}`, icon: BarChart3 },
    { label: "Usage YTD", value: formatNumber(currency.usageYTD), sub: "transactions", icon: TrendingUp },
    { label: "Entity Coverage", value: `${currency.entityAssignments.length}`, sub: "entities", icon: Building },
    { label: "Last Rate Update", value: currency.lastUpdated, sub: "", icon: Clock },
  ];

  return (
    <div className="space-y-4" data-testid="page-currency-detail">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/master-data" className="transition-colors" data-testid="link-breadcrumb-master-data">Master Data</Link>
        <span>/</span>
        <Link href="/master-data/currencies" className="transition-colors" data-testid="link-breadcrumb-currencies">Currencies</Link>
        <span>/</span>
        <span className="text-foreground font-medium">{currency.code}</span>
      </div>

      <div className="flex items-start justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center text-lg font-bold">
            {currency.symbol || currency.code.substring(0, 2)}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-semibold font-mono" data-testid="text-currency-code">{currency.code}</h1>
              <Button
                size="icon"
                variant="ghost"
                onClick={handleCopy}
                data-testid="button-copy-code"
              >
                {copiedId ? <CheckCircle2 className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              </Button>
              <FieldSourceBadge source="erp" />
              <StatusPill status={currency.status === "stale" ? "expired" : currency.status} />
            </div>
            <p className="text-muted-foreground text-sm mt-0.5" data-testid="text-name">{currency.name}</p>
            <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground flex-wrap">
              <span>ISO {currency.numericCode}</span>
              <span>{currency.minorUnits} decimal places</span>
              <span>{currency.countries}</span>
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
                <ExternalLink className="h-4 w-4 mr-2" />
                View in ERP
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Copy className="h-4 w-4 mr-2" />
                Copy Currency Code
              </DropdownMenuItem>
              <DropdownMenuItem>
                <TrendingUp className="h-4 w-4 mr-2" />
                Refresh Rate
              </DropdownMenuItem>
              <DropdownMenuItem>
                <FileText className="h-4 w-4 mr-2" />
                View Transactions
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <RequestERPChangeModal
        open={erpChangeOpen}
        onOpenChange={setErpChangeOpen}
        entityType="Currency"
        entityId={currency.code}
      />

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="p-3" data-testid={`kpi-${kpi.label.toLowerCase().replace(/\s+/g, '-')}`}>
            <div className="flex items-center gap-2 mb-1">
              <kpi.icon className="h-3.5 w-3.5 text-muted-foreground" />
              <p className="text-[11px] font-medium text-muted-foreground">{kpi.label}</p>
            </div>
            <p className={`text-base font-bold ${kpi.label === "30-Day Volatility" && currency.volatility30d > 3 ? "text-[#F59E0B]" : "text-foreground"}`}>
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
              <CardTitle className="text-base">Currency Identity</CardTitle>
              <FieldSourceBadge source="erp" />
            </CardHeader>
            <CardContent>
              <LockedField label="Currency Code" value={currency.code} />
              <LockedField label="Currency Name" value={currency.name} />
              <LockedField label="ISO Numeric Code" value={currency.numericCode} />
              <LockedField label="Minor Units" value={String(currency.minorUnits)} />
              <LockedField label="Symbol" value={currency.symbol || "N/A"} />
              <LockedField label="Countries" value={currency.countries} />
              <LockedField label="Valid From" value={formatDate(currency.validFrom)} />
              <LockedField label="Valid To" value={currency.validTo ? formatDate(currency.validTo) : "No expiry"} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">Exchange Rate Configuration</CardTitle>
              <FieldSourceBadge source="erp" />
            </CardHeader>
            <CardContent>
              <LockedField label="Current Rate" value={currency.exchangeRate.toFixed(4)} />
              <LockedField label="Rate Type" value={currency.rateType} />
              <LockedField label="Rate Source" value={currency.rateSource} />
              <LockedField label="Update Frequency" value={currency.updateFrequency} />
              <LockedField label="Last Updated" value={currency.lastUpdated} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">Volatility</CardTitle>
              <FieldSourceBadge source="insights" />
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">30-Day Volatility</span>
                <span className={`text-sm font-semibold ${currency.volatility30d > 3 ? "text-[#F59E0B]" : "text-foreground"}`}>{currency.volatility30d}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">30-Day Low</span>
                <span className="text-sm font-mono font-semibold">{currency.rateMin30d.toFixed(4)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">30-Day High</span>
                <span className="text-sm font-mono font-semibold">{currency.rateMax30d.toFixed(4)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Range Spread</span>
                <span className="text-sm font-mono font-semibold">{(currency.rateMax30d - currency.rateMin30d).toFixed(4)}</span>
              </div>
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
                <span className="text-sm font-semibold">{formatNumber(currency.usageYTD)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Value YTD</span>
                <span className="text-sm font-semibold">{formatCurrencyValue(currency.totalValueYTD, "USD")}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Avg Invoice Value</span>
                <span className="text-sm font-semibold">{formatCurrencyValue(currency.avgInvoiceValue, "USD")}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Entity Assignments</CardTitle>
            </CardHeader>
            <CardContent>
              {currency.entityAssignments.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No entities assigned</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Entity Code</TableHead>
                      <TableHead>Entity Name</TableHead>
                      <TableHead>ERP</TableHead>
                      <TableHead>Currency</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Default</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currency.entityAssignments.map((entity) => (
                      <TableRow key={entity.code} data-testid={`row-entity-${entity.code}`}>
                        <TableCell className="font-mono text-sm font-medium">{entity.code}</TableCell>
                        <TableCell className="text-sm">{entity.name}</TableCell>
                        <TableCell><ErpBadge erp={entity.erp} /></TableCell>
                        <TableCell className="font-mono text-sm">{entityCurrencyMap[entity.code] || "USD"}</TableCell>
                        <TableCell><StatusPill status={entity.status} /></TableCell>
                        <TableCell>
                          {entity.isDefault && <Badge variant="secondary" className="text-[10px] no-default-hover-elevate no-default-active-elevate">Default</Badge>}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "rate-history" && (
        <div className="space-y-4" data-testid="tab-content-rate-history">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Rate Change History</CardTitle>
            </CardHeader>
            <CardContent>
              {currency.rateHistory.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No rate history available</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Rate</TableHead>
                      <TableHead className="text-right">Change</TableHead>
                      <TableHead>Source</TableHead>
                      <TableHead>Updated By</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currency.rateHistory.map((entry, i) => (
                      <TableRow key={i} data-testid={`row-rate-${i}`}>
                        <TableCell className="text-sm">{formatDate(entry.date)}</TableCell>
                        <TableCell className="text-right font-mono text-sm font-semibold">{entry.rate.toFixed(4)}</TableCell>
                        <TableCell className="text-right">
                          <span className={`text-sm font-mono flex items-center justify-end gap-1 ${entry.change > 0 ? "text-[#16A34A]" : entry.change < 0 ? "text-[#E53935]" : "text-muted-foreground"}`}>
                            {entry.change > 0 && <ArrowUpRight className="h-3 w-3" />}
                            {entry.change < 0 && <ArrowDownRight className="h-3 w-3" />}
                            {entry.change > 0 ? "+" : ""}{entry.change.toFixed(4)}
                          </span>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{entry.source}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{entry.by}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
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
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-3">
                  <h4 className="text-sm font-medium">Transaction Volume</h4>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Total YTD</span>
                    <span className="text-sm font-semibold">{formatNumber(currency.usageYTD)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Avg per Month</span>
                    <span className="text-sm font-semibold">{formatNumber(Math.round(currency.usageYTD / 3))}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <h4 className="text-sm font-medium">Value Metrics</h4>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Total Value YTD</span>
                    <span className="text-sm font-semibold">{formatCurrencyValue(currency.totalValueYTD, "USD")}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Avg Invoice</span>
                    <span className="text-sm font-semibold">{formatCurrencyValue(currency.avgInvoiceValue, "USD")}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <h4 className="text-sm font-medium">Coverage</h4>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Entities</span>
                    <span className="text-sm font-semibold">{currency.entityAssignments.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Default In</span>
                    <span className="text-sm font-semibold">{currency.entityAssignments.filter(e => e.isDefault).length}</span>
                  </div>
                </div>
              </div>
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
              {currency.activity.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No activity recorded</p>
              ) : (
                <div className="space-y-0">
                  {currency.activity.map((entry, i) => (
                    <div key={i} className="flex items-start gap-3 py-3 border-b last:border-b-0" data-testid={`activity-${i}`}>
                      <div className="mt-0.5 h-8 w-8 rounded-md bg-muted flex items-center justify-center flex-shrink-0">
                        {entry.action.includes("Sync") ? <Zap className="h-4 w-4" /> :
                         entry.action.includes("Rate") ? <TrendingUp className="h-4 w-4" /> :
                         entry.action.includes("Created") ? <CheckCircle2 className="h-4 w-4 text-[#16A34A]" /> :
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
