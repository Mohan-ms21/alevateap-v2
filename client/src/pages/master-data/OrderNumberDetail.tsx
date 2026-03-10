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
} from "lucide-react";
import { orderNumbersData, formatCurrencyValue, formatNumber, formatDate } from "@/data/masterDataMockData";
import { RequestERPChangeModal } from "@/components/RequestERPChangeModal";

type TabId = "overview" | "configuration" | "usage" | "activity";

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

export default function OrderNumberDetail() {
  const [, params] = useRoute("/master-data/internal-orders/:orderId");
  const orderId = params?.orderId;
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [copiedId, setCopiedId] = useState(false);
  const [erpChangeOpen, setErpChangeOpen] = useState(false);

  const order = orderNumbersData.find(o => o.id === orderId);

  if (!order) {
    return (
      <div className="space-y-6" data-testid="page-order-number-not-found">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/master-data/internal-orders" className="hover:text-foreground transition-colors flex items-center gap-1">
            <ChevronLeft className="h-3.5 w-3.5" />
            Internal Orders
          </Link>
        </div>
        <div className="text-center py-16">
          <h2 className="text-lg font-semibold">Order Not Found</h2>
          <p className="text-muted-foreground mt-1">The order number you're looking for doesn't exist.</p>
          <Link href="/master-data/internal-orders">
            <Button variant="outline" className="mt-4">Back to Internal Orders</Button>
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
    { label: "Budget", value: formatCurrencyValue(order.budget), sub: "total", icon: DollarSign },
    { label: "Consumed", value: `${consumedPct}%`, sub: formatCurrencyValue(order.budgetConsumed), icon: TrendingUp },
    { label: "Remaining", value: formatCurrencyValue(Math.max(0, remainingBudget)), sub: remainingBudget < 0 ? `Over by ${formatCurrencyValue(Math.abs(remainingBudget))}` : "", icon: DollarSign },
    { label: "Usage YTD", value: formatNumber(order.usageYTD), sub: "postings", icon: Activity },
    { label: "Entity Coverage", value: `${order.entityAssignments.length}`, sub: "entities", icon: Building },
  ];

  const statusColor = order.status === "active"
    ? "bg-[#16A34A]/10 text-[#16A34A]"
    : order.status === "over_budget"
      ? "bg-[#E53935]/10 text-[#E53935]"
      : "bg-[#6B7280]/10 text-[#6B7280]";

  const statusLabel = order.status === "active" ? "Active" : order.status === "over_budget" ? "Over Budget" : "Closed";

  const validationChecks = [
    { label: "Order number format valid", passed: true },
    { label: "Budget allocated", passed: order.budget > 0 },
    { label: "Within budget limits", passed: order.status !== "over_budget" },
    { label: "Active in at least one entity", passed: order.entityAssignments.some(e => e.status === "active") },
  ];

  return (
    <div className="space-y-6" data-testid="page-order-number-detail">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/master-data" className="transition-colors" data-testid="link-breadcrumb-master-data">Master Data</Link>
        <span>/</span>
        <Link href="/master-data/internal-orders" className="transition-colors" data-testid="link-breadcrumb-internal-orders">Internal Orders</Link>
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
              <Badge variant="outline" className="no-default-hover-elevate no-default-active-elevate">{order.erp}</Badge>
              <Badge className={`${statusColor} border-0 no-default-hover-elevate no-default-active-elevate`} data-testid="badge-status">
                {statusLabel}
              </Badge>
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

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="p-4" data-testid={`kpi-${kpi.label.toLowerCase().replace(/\s+/g, '-')}`}>
            <div className="flex items-center gap-2 mb-1">
              <kpi.icon className="h-4 w-4 text-muted-foreground" />
              <p className="text-xs font-medium text-muted-foreground">{kpi.label}</p>
            </div>
            <p className={`text-lg font-bold ${kpi.label === "Consumed" && consumedPct > 100 ? "text-[#E53935]" : kpi.label === "Consumed" && consumedPct > 80 ? "text-[#F59E0B]" : "text-foreground"}`}>
              {kpi.value}
            </p>
            {kpi.sub && <p className="text-xs text-muted-foreground">{kpi.sub}</p>}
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" data-testid="tab-content-overview">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
                <CardTitle className="text-base">Order Identity</CardTitle>
                <Badge variant="secondary" className="text-[10px] no-default-hover-elevate no-default-active-elevate">ERP Managed</Badge>
              </CardHeader>
              <CardContent>
                <LockedField label="Order Number" value={order.orderNumber} />
                <LockedField label="Description" value={order.description} />
                <LockedField label="Order Type" value={order.orderType} />
                <LockedField label="Project Code" value={order.projectCode} />
                <LockedField label="Responsible Person" value={order.responsiblePerson} />
                <LockedField label="Primary Company Code" value={order.companyCode} />
                <LockedField label="Valid From" value={formatDate(order.validFrom)} />
                <LockedField label="Valid To" value={order.validTo ? formatDate(order.validTo) : "No expiry"} />
                <LockedField label="Cost Center Link" value={order.costCenterLink} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
                <CardTitle className="text-base">Budget Configuration</CardTitle>
                <Badge variant="secondary" className="text-[10px] no-default-hover-elevate no-default-active-elevate">ERP Managed</Badge>
              </CardHeader>
              <CardContent>
                <LockedField label="Total Budget" value={formatCurrencyValue(order.budget)} />
                <LockedField label="Budget Consumed" value={formatCurrencyValue(order.budgetConsumed)} />
                <LockedField label="Utilization" value={`${consumedPct}%`} />
                <LockedField label="Remaining" value={remainingBudget >= 0 ? formatCurrencyValue(remainingBudget) : `-${formatCurrencyValue(Math.abs(remainingBudget))}`} />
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
              <CardHeader className="pb-4">
                <CardTitle className="text-base">Entity Assignments</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Entity Code</TableHead>
                      <TableHead>Entity Name</TableHead>
                      <TableHead>ERP</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {order.entityAssignments.map((entity) => (
                      <TableRow key={entity.code} data-testid={`row-entity-${entity.code}`}>
                        <TableCell className="font-mono text-sm font-medium">{entity.code}</TableCell>
                        <TableCell className="text-sm">{entity.name}</TableCell>
                        <TableCell><Badge variant="outline" className="no-default-hover-elevate no-default-active-elevate">{entity.erp}</Badge></TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={`border-0 no-default-hover-elevate no-default-active-elevate ${entity.status === "active" ? "bg-[#16A34A]/10 text-[#16A34A]" : "bg-[#E53935]/10 text-[#E53935]"}`}>
                            {entity.status === "active" ? "Active" : "Blocked"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base">Usage Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Postings YTD</span>
                  <span className="text-sm font-semibold">{formatNumber(order.usageYTD)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Total Spend YTD</span>
                  <span className="text-sm font-semibold">{formatCurrencyValue(order.totalSpendYTD)}</span>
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
              <CardHeader className="pb-4">
                <CardTitle className="text-base">Validation Status</CardTitle>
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

            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start" data-testid="button-view-in-erp">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View in ERP
                </Button>
                <Button variant="outline" className="w-full justify-start" data-testid="button-run-validation">
                  <ShieldCheck className="h-4 w-4 mr-2" />
                  Run Validation
                </Button>
                <Button variant="outline" className="w-full justify-start" data-testid="button-view-postings">
                  <FileText className="h-4 w-4 mr-2" />
                  View All Postings
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === "configuration" && (
        <div className="space-y-6" data-testid="tab-content-configuration">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
              <CardTitle className="text-base">ERP Configuration</CardTitle>
              <Badge variant="secondary" className="text-[10px] no-default-hover-elevate no-default-active-elevate">Read Only</Badge>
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
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
              <CardTitle className="text-base">Budget Details</CardTitle>
              <Badge variant="secondary" className="text-[10px] no-default-hover-elevate no-default-active-elevate">Read Only</Badge>
            </CardHeader>
            <CardContent>
              <LockedField label="Total Budget" value={formatCurrencyValue(order.budget)} />
              <LockedField label="Budget Consumed" value={formatCurrencyValue(order.budgetConsumed)} />
              <LockedField label="Utilization" value={`${consumedPct}%`} />
              <LockedField label="Valid From" value={formatDate(order.validFrom)} />
              <LockedField label="Valid To" value={order.validTo ? formatDate(order.validTo) : "No expiry"} />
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
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Postings YTD</p>
                  <p className="text-lg font-bold">{formatNumber(order.usageYTD)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Total Spend YTD</p>
                  <p className="text-lg font-bold">{formatCurrencyValue(order.totalSpendYTD)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Budget Utilization</p>
                  <p className={`text-lg font-bold ${consumedPct > 100 ? "text-[#E53935]" : consumedPct > 80 ? "text-[#F59E0B]" : ""}`}>{consumedPct}%</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Entity Coverage</p>
                  <p className="text-lg font-bold">{order.entityAssignments.length} entities</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Entity Usage Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Entity Code</TableHead>
                    <TableHead>Entity Name</TableHead>
                    <TableHead>ERP</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.entityAssignments.map((entity) => (
                    <TableRow key={entity.code} data-testid={`row-usage-entity-${entity.code}`}>
                      <TableCell className="font-mono text-sm font-medium">{entity.code}</TableCell>
                      <TableCell className="text-sm">{entity.name}</TableCell>
                      <TableCell><Badge variant="outline" className="no-default-hover-elevate no-default-active-elevate">{entity.erp}</Badge></TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={`border-0 no-default-hover-elevate no-default-active-elevate ${entity.status === "active" ? "bg-[#16A34A]/10 text-[#16A34A]" : "bg-[#E53935]/10 text-[#E53935]"}`}>
                          {entity.status === "active" ? "Active" : "Blocked"}
                        </Badge>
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
        <div className="space-y-6" data-testid="tab-content-activity">
          <Card>
            <CardHeader className="pb-4">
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