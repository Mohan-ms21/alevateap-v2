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
  Hash,
  TrendingUp,
  DollarSign,
  Building,
  ShieldCheck,
  Activity,
  Clock,
  FileText,
  Zap,
  AlertTriangle,
  Info,
  Settings,
} from "lucide-react";
import { orderNumbersData, formatCurrencyValue, formatNumber, formatDate, entityCurrencyMap } from "@/data/masterDataMockData";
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
    over_budget: { bg: "bg-[#FEE2E2]", text: "text-[#E53935]", label: "Over Budget" },
    closed: { bg: "bg-[#F3F4F6]", text: "text-[#6B7280]", label: "Closed" },
  };
  const c = config[status] || config.inactive;
  return <Badge className={`${c.bg} ${c.text} border-0 no-default-hover-elevate no-default-active-elevate`}>{c.label}</Badge>;
}

export default function OrderNumberDetail() {
  const [, params] = useRoute("/master-data/order-numbers/:orderId");
  const orderId = params?.orderId;
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [copiedId, setCopiedId] = useState(false);
  const [erpChangeOpen, setErpChangeOpen] = useState(false);

  const order = orderNumbersData.find(o => o.id === orderId);

  if (!order) {
    return (
      <div className="space-y-4" data-testid="page-order-number-not-found">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/master-data/order-numbers" className="hover:text-foreground transition-colors flex items-center gap-1">
            <ChevronLeft className="h-3.5 w-3.5" />
            Order Numbers
          </Link>
        </div>
        <div className="text-center py-16">
          <h2 className="text-lg font-semibold">Order Not Found</h2>
          <p className="text-muted-foreground mt-1">The order number you're looking for doesn't exist.</p>
          <Link href="/master-data/order-numbers">
            <Button variant="outline" className="mt-4">Back to Order Numbers</Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(order.orderNumber);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const tabs: { id: TabId; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "configuration", label: "Configuration" },
    { id: "usage", label: "Usage Analytics" },
    { id: "activity", label: "Activity" },
  ];

  const consumedPct = order.budget > 0 ? Math.round((order.budgetConsumed / order.budget) * 100) : 0;
  const remainingBudget = order.budget - order.budgetConsumed;

  const kpis = [
    { label: "Budget", value: formatCurrencyValue(order.budget, "USD"), sub: "total", icon: DollarSign },
    { label: "Consumed", value: `${consumedPct}%`, sub: formatCurrencyValue(order.budgetConsumed, "USD"), icon: TrendingUp },
    { label: "Remaining", value: formatCurrencyValue(Math.max(0, remainingBudget), "USD"), sub: remainingBudget < 0 ? `Over by ${formatCurrencyValue(Math.abs(remainingBudget), "USD")}` : "", icon: DollarSign },
    { label: "Usage YTD", value: formatNumber(order.usageYTD), sub: "postings", icon: Activity },
    { label: "Entity Coverage", value: `${order.entityAssignments.length}`, sub: "entities", icon: Building },
  ];


  const validationChecks = [
    { label: "Order number format valid", passed: true },
    { label: "Budget allocated", passed: order.budget > 0 },
    { label: "Within budget limits", passed: order.status !== "over_budget" },
    { label: "Active in at least one entity", passed: order.entityAssignments.some(e => e.status === "active") },
  ];

  return (
    <div className="space-y-4" data-testid="page-order-number-detail">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/master-data" className="transition-colors" data-testid="link-breadcrumb-master-data">Master Data</Link>
        <span>/</span>
        <Link href="/master-data/order-numbers" className="transition-colors" data-testid="link-breadcrumb-order-numbers">Order Numbers</Link>
        <span>/</span>
        <span className="text-foreground font-medium">{order.orderNumber}</span>
      </div>

      <div className="flex items-start justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-md bg-muted flex items-center justify-center">
            <Hash className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-semibold font-mono" data-testid="text-order-number">{order.orderNumber}</h1>
              <Button
                size="icon"
                variant="ghost"
                onClick={handleCopy}
                data-testid="button-copy-order"
              >
                {copiedId ? <CheckCircle2 className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              </Button>
              <ErpBadge erp={order.erp} />
              <StatusPill status={order.status} />
            </div>
            <p className="text-muted-foreground text-sm mt-0.5" data-testid="text-description">{order.description}</p>
            <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground flex-wrap">
              <span>{order.orderType}</span>
              <span>{order.projectCode}</span>
              <span>Responsible: {order.responsiblePerson}</span>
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
                Copy Order Number
              </DropdownMenuItem>
              <DropdownMenuItem>
                <ShieldCheck className="h-4 w-4 mr-2" />
                Run Validation
              </DropdownMenuItem>
              <DropdownMenuItem>
                <FileText className="h-4 w-4 mr-2" />
                View All Postings
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <RequestERPChangeModal
        open={erpChangeOpen}
        onOpenChange={setErpChangeOpen}
        entityType="Order Number"
        entityId={order.orderNumber}
      />

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="p-3" data-testid={`kpi-${kpi.label.toLowerCase().replace(/\s+/g, '-')}`}>
            <div className="flex items-center gap-2 mb-1">
              <kpi.icon className="h-3.5 w-3.5 text-muted-foreground" />
              <p className="text-[11px] font-medium text-muted-foreground">{kpi.label}</p>
            </div>
            <p className={`text-base font-bold ${kpi.label === "Consumed" && consumedPct > 100 ? "text-[#E53935]" : kpi.label === "Consumed" && consumedPct > 80 ? "text-[#F59E0B]" : "text-foreground"}`}>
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
              <CardTitle className="text-base">Order Identity</CardTitle>
              <FieldSourceBadge source="erp" />
            </CardHeader>
            <CardContent>
              <LockedField label="Order Number" value={order.orderNumber} />
              <LockedField label="Description" value={order.description} />
              <LockedField label="Order Type" value={order.orderType} />
              <LockedField label="Project Code" value={order.projectCode} />
              <LockedField label="Responsible Person" value={order.responsiblePerson} />
              <LockedField label="Primary Entity Code" value={order.companyCode} />
              <LockedField label="Valid From" value={formatDate(order.validFrom)} />
              <LockedField label="Valid To" value={order.validTo ? formatDate(order.validTo) : "No expiry"} />
              <LockedField label="Cost Center Link" value={order.costCenterLink} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">Budget Configuration</CardTitle>
              <FieldSourceBadge source="erp" />
            </CardHeader>
            <CardContent>
              <LockedField label="Total Budget" value={formatCurrencyValue(order.budget, "USD")} />
              <LockedField label="Budget Consumed" value={formatCurrencyValue(order.budgetConsumed, "USD")} />
              <LockedField label="Utilization" value={`${consumedPct}%`} />
              <LockedField label="Remaining" value={remainingBudget >= 0 ? formatCurrencyValue(remainingBudget, "USD") : `-${formatCurrencyValue(Math.abs(remainingBudget), "USD")}`} />
              <div className="mt-3">
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${consumedPct > 100 ? "bg-[#E53935]" : consumedPct > 80 ? "bg-[#F59E0B]" : "bg-[#16A34A]"}`}
                    style={{ width: `${Math.min(consumedPct, 100)}%` }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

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
                    <TableHead>Currency</TableHead>
                    <TableHead>ERP</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.entityAssignments.map((entity) => (
                    <TableRow key={entity.code} data-testid={`row-entity-${entity.code}`}>
                      <TableCell className="font-mono text-sm font-medium">{entity.code}</TableCell>
                      <TableCell className="text-sm">{entity.name}</TableCell>
                      <TableCell className="text-sm">{entityCurrencyMap[entity.code] || "USD"}</TableCell>
                      <TableCell><ErpBadge erp={entity.erp} /></TableCell>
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
                <span className="text-sm text-muted-foreground">Postings YTD</span>
                <span className="text-sm font-semibold">{formatNumber(order.usageYTD)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Spend YTD</span>
                <span className="text-sm font-semibold">{formatCurrencyValue(order.totalSpendYTD, "USD")}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Budget Utilization</span>
                <span className={`text-sm font-semibold ${consumedPct > 100 ? "text-[#E53935]" : consumedPct > 80 ? "text-[#F59E0B]" : ""}`}>{consumedPct}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Cost Center</span>
                <span className="text-sm font-semibold font-mono">{order.costCenterLink}</span>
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
        <div className="space-y-4" data-testid="tab-content-configuration">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">ERP Configuration</CardTitle>
              <FieldSourceBadge source="erp" />
            </CardHeader>
            <CardContent>
              <LockedField label="ERP System" value={order.erp} />
              <LockedField label="Order Number" value={order.orderNumber} />
              <LockedField label="Order Type" value={order.orderType} />
              <LockedField label="Project Code" value={order.projectCode} />
              <LockedField label="Responsible Person" value={order.responsiblePerson} />
              <LockedField label="Cost Center Link" value={order.costCenterLink} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">Budget Details</CardTitle>
              <FieldSourceBadge source="erp" />
            </CardHeader>
            <CardContent>
              <LockedField label="Total Budget" value={formatCurrencyValue(order.budget, "USD")} />
              <LockedField label="Budget Consumed" value={formatCurrencyValue(order.budgetConsumed, "USD")} />
              <LockedField label="Utilization" value={`${consumedPct}%`} />
              <LockedField label="Valid From" value={formatDate(order.validFrom)} />
              <LockedField label="Valid To" value={order.validTo ? formatDate(order.validTo) : "No expiry"} />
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
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <p className="text-[11px] text-muted-foreground mb-1">Postings YTD</p>
                  <p className="text-base font-bold">{formatNumber(order.usageYTD)}</p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground mb-1">Total Spend YTD</p>
                  <p className="text-base font-bold">{formatCurrencyValue(order.totalSpendYTD, "USD")}</p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground mb-1">Budget Utilization</p>
                  <p className={`text-base font-bold ${consumedPct > 100 ? "text-[#E53935]" : consumedPct > 80 ? "text-[#F59E0B]" : ""}`}>{consumedPct}%</p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground mb-1">Entity Coverage</p>
                  <p className="text-base font-bold">{order.entityAssignments.length} entities</p>
                </div>
              </div>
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
                    <TableHead>Currency</TableHead>
                    <TableHead>ERP</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.entityAssignments.map((entity) => (
                    <TableRow key={entity.code} data-testid={`row-usage-entity-${entity.code}`}>
                      <TableCell className="font-mono text-sm font-medium">{entity.code}</TableCell>
                      <TableCell className="text-sm">{entity.name}</TableCell>
                      <TableCell className="text-sm">{entityCurrencyMap[entity.code] || "USD"}</TableCell>
                      <TableCell><ErpBadge erp={entity.erp} /></TableCell>
                      <TableCell>
                        <StatusPill status={entity.status} />
                      </TableCell>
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
              {order.activity.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No activity recorded</p>
              ) : (
                <div className="space-y-0">
                  {order.activity.map((entry, i) => (
                    <div key={i} className="flex items-start gap-3 py-3 border-b last:border-b-0" data-testid={`activity-${i}`}>
                      <div className="mt-0.5 h-8 w-8 rounded-md bg-muted flex items-center justify-center flex-shrink-0">
                        {entry.action.includes("Sync") ? <Zap className="h-4 w-4" /> :
                         entry.action.includes("Over Budget") || entry.action.includes("Budget Alert") ? <AlertTriangle className="h-4 w-4 text-[#E53935]" /> :
                         entry.action.includes("Closed") || entry.action.includes("Complete") ? <CheckCircle2 className="h-4 w-4 text-[#16A34A]" /> :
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