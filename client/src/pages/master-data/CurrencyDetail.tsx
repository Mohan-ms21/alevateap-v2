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
import {
  ChevronLeft,
  Copy,
  Edit,
  MoreHorizontal,
  Lock,
  ExternalLink,
  CheckCircle2,
  Coins,
  TrendingUp,
  DollarSign,
  Building,
  ShieldCheck,
  Activity,
  Clock,
  FileText,
  Zap,
  AlertTriangle,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { currenciesData, formatCurrencyValue, formatNumber, formatDate } from "@/data/masterDataMockData";
import type { DataSource } from "@/data/masterDataMockData";

type TabId = "overview" | "rate-history" | "usage" | "activity";

function LockedField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b last:border-b-0">
      <span className="text-sm text-muted-foreground flex items-center gap-1.5">
        <Lock className="h-3 w-3" />
        {label}
      </span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}

function SourceBadge({ source }: { source: DataSource }) {
  if (source === "erp") {
    return <Badge variant="secondary" className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-0 no-default-hover-elevate no-default-active-elevate">ERP</Badge>;
  }
  if (source === "alevate_catalog") {
    return <Badge variant="secondary" className="bg-[#6B7280]/10 text-[#6B7280] border-0 no-default-hover-elevate no-default-active-elevate">Catalog</Badge>;
  }
  return <Badge variant="secondary" className="bg-purple-500/10 text-purple-600 dark:text-purple-400 border-0 no-default-hover-elevate no-default-active-elevate">Custom</Badge>;
}

export default function CurrencyDetail() {
  const [, params] = useRoute("/master-data/currencies/:currencyId");
  const currencyId = params?.currencyId;
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [copiedId, setCopiedId] = useState(false);

  const currency = currenciesData.find(c => c.id === currencyId);

  if (!currency) {
    return (
      <div className="space-y-6" data-testid="page-currency-not-found">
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

  const statusColor = currency.status === "active"
    ? "bg-[#16A34A]/10 text-[#16A34A]"
    : currency.status === "stale"
      ? "bg-[#F59E0B]/10 text-[#F59E0B]"
      : "bg-[#6B7280]/10 text-[#6B7280]";

  const kpis = [
    { label: "Current Rate", value: currency.exchangeRate.toFixed(4), sub: `vs USD`, icon: DollarSign },
    { label: "30-Day Volatility", value: `${currency.volatility30d}%`, sub: `${currency.rateMin30d.toFixed(4)} - ${currency.rateMax30d.toFixed(4)}`, icon: BarChart3 },
    { label: "Usage YTD", value: formatNumber(currency.usageYTD), sub: "transactions", icon: TrendingUp },
    { label: "Entity Coverage", value: `${currency.entityAssignments.length}`, sub: "entities", icon: Building },
    { label: "Last Rate Update", value: currency.lastUpdated, sub: "", icon: Clock },
  ];

  const sourceLabel = currency.source === "erp" ? "ERP Managed" : currency.source === "alevate_catalog" ? "Catalog" : "User-Defined";

  return (
    <div className="space-y-6" data-testid="page-currency-detail">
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
              <SourceBadge source={currency.source} />
              <Badge className={`${statusColor} border-0 no-default-hover-elevate no-default-active-elevate`} data-testid="badge-status">
                {currency.status === "active" ? "Active" : currency.status === "stale" ? "Stale" : "Inactive"}
              </Badge>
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
          {currency.source === "user_defined" && (
            <Button variant="outline" data-testid="button-edit">
              <Edit className="h-4 w-4 mr-1.5" />
              Edit
            </Button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon" variant="outline" data-testid="button-more-actions">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {currency.source === "erp" && (
                <DropdownMenuItem>
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View in ERP
                </DropdownMenuItem>
              )}
              <DropdownMenuItem>
                <Copy className="h-4 w-4 mr-2" />
                Copy Currency Code
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="p-4" data-testid={`kpi-${kpi.label.toLowerCase().replace(/\s+/g, '-')}`}>
            <div className="flex items-center gap-2 mb-1">
              <kpi.icon className="h-4 w-4 text-muted-foreground" />
              <p className="text-xs font-medium text-muted-foreground">{kpi.label}</p>
            </div>
            <p className={`text-lg font-bold ${kpi.label === "30-Day Volatility" && currency.volatility30d > 3 ? "text-[#F59E0B]" : "text-foreground"}`}>
              {kpi.value}
            </p>
            {kpi.sub && <p className="text-xs text-muted-foreground">{kpi.sub}</p>}
          </Card>
        ))}
      </div>

      <div className="border-b sticky top-0 bg-background z-10">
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" data-testid="tab-content-overview">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
                <CardTitle className="text-base">Currency Identity</CardTitle>
                <Badge variant="secondary" className="text-[10px] no-default-hover-elevate no-default-active-elevate">{sourceLabel}</Badge>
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
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
                <CardTitle className="text-base">Exchange Rate Configuration</CardTitle>
                {currency.source === "erp" && <Badge variant="secondary" className="text-[10px] no-default-hover-elevate no-default-active-elevate">ERP Managed</Badge>}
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
              <CardHeader className="pb-4">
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
                        <TableHead>Status</TableHead>
                        <TableHead>Default</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {currency.entityAssignments.map((entity) => (
                        <TableRow key={entity.code} data-testid={`row-entity-${entity.code}`}>
                          <TableCell className="font-mono text-sm font-medium">{entity.code}</TableCell>
                          <TableCell className="text-sm">{entity.name}</TableCell>
                          <TableCell><Badge variant="outline" className="no-default-hover-elevate no-default-active-elevate">{entity.erp}</Badge></TableCell>
                          <TableCell>
                            <Badge variant="secondary" className={`border-0 no-default-hover-elevate no-default-active-elevate ${entity.status === "active" ? "bg-[#16A34A]/10 text-[#16A34A]" : "bg-[#E53935]/10 text-[#E53935]"}`}>
                              {entity.status === "active" ? "Active" : "Blocked"}
                            </Badge>
                          </TableCell>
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

          <div className="space-y-6">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base">Volatility</CardTitle>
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
              <CardHeader className="pb-4">
                <CardTitle className="text-base">Usage Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Transactions YTD</span>
                  <span className="text-sm font-semibold">{formatNumber(currency.usageYTD)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Total Value YTD</span>
                  <span className="text-sm font-semibold">{formatCurrencyValue(currency.totalValueYTD)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Avg Invoice Value</span>
                  <span className="text-sm font-semibold">{formatCurrencyValue(currency.avgInvoiceValue)}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {currency.source === "erp" && (
                  <Button variant="outline" className="w-full justify-start" data-testid="button-view-in-erp">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    View in ERP
                  </Button>
                )}
                <Button variant="outline" className="w-full justify-start" data-testid="button-refresh-rate">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Refresh Rate
                </Button>
                <Button variant="outline" className="w-full justify-start" data-testid="button-view-transactions">
                  <FileText className="h-4 w-4 mr-2" />
                  View Transactions
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === "rate-history" && (
        <div className="space-y-6" data-testid="tab-content-rate-history">
          <Card>
            <CardHeader className="pb-4">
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
        <div className="space-y-6" data-testid="tab-content-usage">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Usage Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                    <span className="text-sm font-semibold">{formatCurrencyValue(currency.totalValueYTD)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Avg Invoice</span>
                    <span className="text-sm font-semibold">{formatCurrencyValue(currency.avgInvoiceValue)}</span>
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
        <div className="space-y-6" data-testid="tab-content-activity">
          <Card>
            <CardHeader className="pb-4">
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
