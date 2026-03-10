import { useState } from "react";
import { Link, useRoute } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  MoreHorizontal,
  Lock,
  Building,
  TrendingUp,
  DollarSign,
  Activity,
  Clock,
  Zap,
  AlertTriangle,
  Download,
  FileText,
  Pencil,
  Check,
  X,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { costCentersData, formatCurrencyValue, formatNumber, formatDate } from "@/data/masterDataMockData";

type TabId = "overview" | "usage" | "activity";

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

function getStaleStatus(center: { lastUsed?: string }): boolean {
  if (!center.lastUsed) return true;
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
  return new Date(center.lastUsed) < ninetyDaysAgo;
}

function getDisplayStatus(center: { costCenterStatus: string; lastUsed?: string }): "Active" | "Inactive" | "Stale" {
  if (center.costCenterStatus === "Inactive") return "Inactive";
  if (getStaleStatus(center)) return "Stale";
  return "Active";
}

const ERP_COLORS: Record<string, string> = {
  SAP: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  Oracle: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  NetSuite: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300",
  D365: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  Infor: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  Odoo: "bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-300",
};

const spendTrendData = [
  { month: "Oct", amount: 1200000 },
  { month: "Nov", amount: 980000 },
  { month: "Dec", amount: 1450000 },
  { month: "Jan", amount: 1100000 },
  { month: "Feb", amount: 1320000 },
  { month: "Mar", amount: 890000 },
];

const topSuppliersData = [
  { name: "TechServ Global Inc.", invoices: 24, totalSpend: 850000 },
  { name: "OfficeMax Solutions", invoices: 18, totalSpend: 420000 },
  { name: "CloudWare Ltd.", invoices: 12, totalSpend: 310000 },
  { name: "Premier Consulting", invoices: 9, totalSpend: 275000 },
  { name: "DataFlow Systems", invoices: 7, totalSpend: 190000 },
];

export default function CostCenterDetail() {
  const [, params] = useRoute("/master-data/cost-centers/:centerId");
  const centerId = params?.centerId;
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetAmountEdit, setBudgetAmountEdit] = useState<number>(0);
  const [budgetPeriodEdit, setBudgetPeriodEdit] = useState<"Annual" | "Quarterly" | "Monthly">("Annual");
  const [localBudgetAmount, setLocalBudgetAmount] = useState<number | null>(null);
  const [localBudgetPeriod, setLocalBudgetPeriod] = useState<"Annual" | "Quarterly" | "Monthly" | null>(null);

  const center = costCentersData.find(c => c.id === centerId);

  if (!center) {
    return (
      <div className="space-y-6" data-testid="page-cost-center-not-found">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/master-data/cost-centers" className="transition-colors flex items-center gap-1">
            <ChevronLeft className="h-3.5 w-3.5" />
            Cost Centers
          </Link>
        </div>
        <div className="text-center py-16">
          <h2 className="text-lg font-semibold">Cost Center Not Found</h2>
          <p className="text-muted-foreground mt-1">The cost center you're looking for doesn't exist.</p>
          <Link href="/master-data/cost-centers">
            <Button variant="outline" className="mt-4">Back to Cost Centers</Button>
          </Link>
        </div>
      </div>
    );
  }

  const displayStatus = getDisplayStatus(center);
  const effectiveBudgetAmount = localBudgetAmount ?? center.budgetAmount;
  const effectiveBudgetPeriod = localBudgetPeriod ?? center.budgetPeriod;

  const statusColor = displayStatus === "Active"
    ? "bg-[#16A34A]/10 text-[#16A34A]"
    : displayStatus === "Stale"
      ? "bg-[#F59E0B]/10 text-[#F59E0B]"
      : "bg-[#6B7280]/10 text-[#6B7280]";

  const budgetRemaining = (effectiveBudgetAmount != null && center.budgetConsumed != null)
    ? effectiveBudgetAmount - center.budgetConsumed
    : null;

  const budgetRemainingPct = (effectiveBudgetAmount != null && effectiveBudgetAmount > 0 && center.budgetConsumed != null)
    ? Math.round(((effectiveBudgetAmount - center.budgetConsumed) / effectiveBudgetAmount) * 100)
    : null;

  const budgetRemainingColor = budgetRemainingPct != null
    ? budgetRemainingPct > 20 ? "text-[#16A34A]" : budgetRemainingPct >= 1 ? "text-[#F59E0B]" : "text-[#E53935]"
    : "";

  const tabs: { id: TabId; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "usage", label: "Usage Analytics" },
    { id: "activity", label: "Activity" },
  ];

  const kpis = [
    { label: "Usage YTD", value: formatNumber(center.usageYtd), sub: "postings", icon: TrendingUp },
    { label: "Total Spend YTD", value: formatCurrencyValue(center.totalSpendYtd), sub: "", icon: DollarSign },
    { label: "Avg Transaction", value: formatCurrencyValue(center.avgTransaction), sub: "", icon: Activity },
    { label: "Entity Assignments", value: `${center.entityAssignments.length}`, sub: "entities", icon: Building },
    {
      label: "Budget Remaining",
      value: budgetRemaining != null ? (budgetRemaining < 0 ? `-${formatCurrencyValue(Math.abs(budgetRemaining))}` : formatCurrencyValue(budgetRemaining)) : "N/A",
      sub: budgetRemainingPct != null ? `${budgetRemainingPct}% remaining` : "",
      icon: DollarSign,
      colorClass: budgetRemainingColor,
    },
  ];

  const startBudgetEdit = () => {
    setBudgetAmountEdit(effectiveBudgetAmount ?? 0);
    setBudgetPeriodEdit(effectiveBudgetPeriod ?? "Annual");
    setEditingBudget(true);
  };

  const saveBudgetEdit = () => {
    setLocalBudgetAmount(budgetAmountEdit);
    setLocalBudgetPeriod(budgetPeriodEdit);
    setEditingBudget(false);
  };

  const cancelBudgetEdit = () => {
    setEditingBudget(false);
  };

  const maxSpend = Math.max(...spendTrendData.map(d => d.amount));

  return (
    <div className="space-y-6" data-testid="page-cost-center-detail">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/master-data" className="transition-colors" data-testid="link-breadcrumb-master-data">Master Data</Link>
        <span>/</span>
        <Link href="/master-data/cost-centers" className="transition-colors" data-testid="link-breadcrumb-cost-centers">Cost Centers</Link>
        <span>/</span>
        <span className="text-foreground font-medium">{center.costCenterCode}</span>
      </div>

      <div className="flex items-start justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-md bg-muted flex items-center justify-center">
            <Building className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-semibold font-mono" data-testid="text-cost-center-code">{center.costCenterCode}</h1>
              <Badge className={`border-0 no-default-hover-elevate no-default-active-elevate ${ERP_COLORS[center.erpSystemId] || ""}`} data-testid="badge-erp">
                {center.erpSystemId}
              </Badge>
              <Badge className={`${statusColor} border-0 no-default-hover-elevate no-default-active-elevate`} data-testid="badge-status">
                {displayStatus}
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm mt-0.5" data-testid="text-description">{center.description}</p>
            <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground flex-wrap">
              <span>{center.department}</span>
              {center.financialEntity && (
                <span data-testid="text-financial-entity">Financial Entity: {center.financialEntity}</span>
              )}
              {center.validFrom && <span>Valid from {formatDate(center.validFrom)}</span>}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" data-testid="button-export">
            <Download className="h-4 w-4 mr-1.5" />
            Export
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon" variant="outline" data-testid="button-more-actions">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem data-testid="menu-item-view-linked-invoices">
                <FileText className="h-4 w-4 mr-2" />
                View Linked Invoices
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
            <p className={`text-lg font-bold ${'colorClass' in kpi && kpi.colorClass ? kpi.colorClass : 'text-foreground'}`}>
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
                <CardTitle className="text-base">Cost Center Identity</CardTitle>
                <Badge variant="secondary" className="text-[10px] no-default-hover-elevate no-default-active-elevate">ERP Managed</Badge>
              </CardHeader>
              <CardContent>
                <LockedField label="Cost Center Code" value={center.costCenterCode} />
                <LockedField label="Description" value={center.description} />
                <LockedField label="Department" value={center.department} />
                {center.responsiblePerson && (
                  <LockedField label="Responsible Person" value={center.responsiblePerson} />
                )}
                {center.financialEntity && (
                  <LockedField label="Financial Entity" value={center.financialEntity} />
                )}
                {center.validFrom && (
                  <LockedField label="Valid From" value={formatDate(center.validFrom)} />
                )}
                <LockedField label="Valid To" value={center.validTo ? formatDate(center.validTo) : "No expiry"} />
                <LockedField label="ERP System" value={center.erpSystemId} />
                <LockedField label="Last Synced" value={formatDate(center.lastSyncedAt)} />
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
                    {center.entityAssignments.map((entity) => (
                      <TableRow key={entity.entityCode} data-testid={`row-entity-${entity.entityCode}`}>
                        <TableCell className="font-mono text-sm font-medium">{entity.entityCode}</TableCell>
                        <TableCell className="text-sm">{entity.entityName}</TableCell>
                        <TableCell>
                          <Badge className={`border-0 no-default-hover-elevate no-default-active-elevate ${ERP_COLORS[entity.erpSystemId] || ""}`}>
                            {entity.erpSystemId}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={`border-0 no-default-hover-elevate no-default-active-elevate ${entity.status === "Active" ? "bg-[#16A34A]/10 text-[#16A34A]" : "bg-[#6B7280]/10 text-[#6B7280]"}`}>
                            {entity.status}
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
                  <span className="text-sm font-semibold">{formatNumber(center.usageYtd)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Total Spend YTD</span>
                  <span className="text-sm font-semibold">{formatCurrencyValue(center.totalSpendYtd)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Avg Transaction</span>
                  <span className="text-sm font-semibold">{formatCurrencyValue(center.avgTransaction)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Last Used</span>
                  <span className="text-sm font-semibold">{center.lastUsed ? formatDate(center.lastUsed) : "\u2014"}</span>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-budget-configuration">
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
                <CardTitle className="text-base">Budget Configuration</CardTitle>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-[10px] no-default-hover-elevate no-default-active-elevate">Alevate Managed</Badge>
                  {!editingBudget && (
                    <Button size="icon" variant="ghost" onClick={startBudgetEdit} data-testid="button-edit-budget">
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {editingBudget ? (
                  <div className="space-y-3" data-testid="budget-edit-form">
                    <div>
                      <label className="text-sm text-muted-foreground mb-1 block">Budget Amount</label>
                      <Input
                        type="number"
                        value={budgetAmountEdit}
                        onChange={(e) => setBudgetAmountEdit(Number(e.target.value))}
                        data-testid="input-budget-amount"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground mb-1 block">Budget Period</label>
                      <Select value={budgetPeriodEdit} onValueChange={(v) => setBudgetPeriodEdit(v as "Annual" | "Quarterly" | "Monthly")}>
                        <SelectTrigger data-testid="select-budget-period">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Annual">Annual</SelectItem>
                          <SelectItem value="Quarterly">Quarterly</SelectItem>
                          <SelectItem value="Monthly">Monthly</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <Button size="sm" onClick={saveBudgetEdit} data-testid="button-save-budget">
                        <Check className="h-3.5 w-3.5 mr-1" />
                        Save
                      </Button>
                      <Button size="sm" variant="outline" onClick={cancelBudgetEdit} data-testid="button-cancel-budget">
                        <X className="h-3.5 w-3.5 mr-1" />
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Budget Amount</span>
                      <span className="text-sm font-semibold">{effectiveBudgetAmount != null ? formatCurrencyValue(effectiveBudgetAmount) : "Not set"}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Period</span>
                      <span className="text-sm font-semibold">{effectiveBudgetPeriod ?? "Not set"}</span>
                    </div>
                    {effectiveBudgetAmount != null && center.budgetConsumed != null && (() => {
                      const pct = Math.round((center.budgetConsumed / effectiveBudgetAmount) * 100);
                      const remaining = effectiveBudgetAmount - center.budgetConsumed;
                      const remainingPct = Math.round((remaining / effectiveBudgetAmount) * 100);
                      const progressColorClass = remainingPct <= 0 ? "[&>div]:bg-[#E53935]" : remainingPct <= 20 ? "[&>div]:bg-[#F59E0B]" : "[&>div]:bg-[#16A34A]";
                      const textColor = remainingPct <= 0 ? "text-[#E53935]" : remainingPct <= 20 ? "text-[#F59E0B]" : "text-[#16A34A]";
                      return (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">Consumed</span>
                            <span className="text-sm font-semibold">{formatCurrencyValue(center.budgetConsumed)} ({pct}%)</span>
                          </div>
                          <div>
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-sm text-muted-foreground">Budget Used</span>
                              <span className={`text-sm font-semibold ${textColor}`}>{pct}%</span>
                            </div>
                            <Progress value={Math.min(pct, 100)} className={`h-2 ${progressColorClass}`} />
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">Remaining</span>
                            <span className={`text-sm font-semibold ${textColor}`}>
                              {remaining < 0 ? `-${formatCurrencyValue(Math.abs(remaining))}` : formatCurrencyValue(remaining)}
                            </span>
                          </div>
                        </>
                      );
                    })()}
                  </>
                )}
              </CardContent>
            </Card>

            {center.recentPostings.length > 0 && (
              <Card data-testid="card-recent-postings">
                <CardHeader className="pb-4">
                  <CardTitle className="text-base">Recent Postings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-0">
                  {center.recentPostings.slice(0, 5).map((posting, i) => (
                    <div key={i} className="flex items-center justify-between py-2.5 border-b last:border-b-0" data-testid={`posting-${i}`}>
                      <div>
                        <p className="text-sm font-medium font-mono">{posting.invoiceNumber}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(posting.date)} &middot; {posting.postedBy}</p>
                      </div>
                      <span className="text-sm font-semibold">{formatCurrencyValue(posting.amount)}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      {activeTab === "usage" && (
        <div className="space-y-6" data-testid="tab-content-usage">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Spend Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-3 h-48">
                {spendTrendData.map((item) => (
                  <div key={item.month} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-xs text-muted-foreground">{formatCurrencyValue(item.amount)}</span>
                    <div
                      className="w-full bg-[#FA1468]/80 rounded-t-sm"
                      style={{ height: `${(item.amount / maxSpend) * 160}px` }}
                    />
                    <span className="text-xs text-muted-foreground">{item.month}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Posting History</CardTitle>
            </CardHeader>
            <CardContent>
              {center.recentPostings.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No postings recorded</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Invoice</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Posted By</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {center.recentPostings.map((posting, i) => (
                      <TableRow key={i} data-testid={`row-posting-${i}`}>
                        <TableCell className="font-mono text-sm">{posting.invoiceNumber}</TableCell>
                        <TableCell className="text-sm">{formatDate(posting.date)}</TableCell>
                        <TableCell className="text-sm font-semibold">{formatCurrencyValue(posting.amount)}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{posting.postedBy}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Top Suppliers</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Invoices</TableHead>
                    <TableHead>Total Spend</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topSuppliersData.map((supplier, i) => (
                    <TableRow key={i} data-testid={`row-supplier-${i}`}>
                      <TableCell className="text-sm font-medium">{supplier.name}</TableCell>
                      <TableCell className="text-sm">{supplier.invoices}</TableCell>
                      <TableCell className="text-sm font-semibold">{formatCurrencyValue(supplier.totalSpend)}</TableCell>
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
              {center.activity.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No activity recorded</p>
              ) : (
                <div className="space-y-0">
                  {center.activity.map((entry, i) => (
                    <div key={i} className="flex items-start gap-3 py-3 border-b last:border-b-0" data-testid={`activity-${i}`}>
                      <div className="mt-0.5 h-8 w-8 rounded-md bg-muted flex items-center justify-center flex-shrink-0">
                        {entry.action.includes("Sync") ? <Zap className="h-4 w-4" /> :
                         entry.action.includes("Deactivated") ? <AlertTriangle className="h-4 w-4 text-[#E53935]" /> :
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
