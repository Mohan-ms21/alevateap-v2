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
  Building,
  TrendingUp,
  DollarSign,
  ShieldCheck,
  Activity,
  Clock,
  FileText,
  Zap,
  AlertTriangle,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { costCentersData, formatCurrencyValue, formatNumber, formatDate } from "@/data/masterDataMockData";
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

export default function CostCenterDetail() {
  const [, params] = useRoute("/master-data/cost-centers/:centerId");
  const centerId = params?.centerId;
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [copiedId, setCopiedId] = useState(false);
  const [erpChangeOpen, setErpChangeOpen] = useState(false);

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

  const handleCopy = () => {
    navigator.clipboard.writeText(center.costCenterCode);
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
    { label: "Usage YTD", value: formatNumber(center.usageYTD), sub: "postings", icon: TrendingUp },
    { label: "Total Spend YTD", value: formatCurrencyValue(center.totalSpendYTD), sub: "", icon: DollarSign },
    { label: "Avg Transaction", value: formatCurrencyValue(center.avgTransactionValue), sub: "", icon: Activity },
    { label: "Entity Assignments", value: `${center.entityAssignments.length}`, sub: "entities", icon: Building },
    { label: "Controlling Area", value: center.controllingArea, sub: "", icon: ShieldCheck },
  ];

  const statusColor = center.status === "active"
    ? "bg-[#16A34A]/10 text-[#16A34A]"
    : center.status === "blocked"
      ? "bg-[#E53935]/10 text-[#E53935]"
      : "bg-[#6B7280]/10 text-[#6B7280]";

  const validationChecks = [
    { label: "Cost center code format valid", passed: true },
    { label: "Assigned to controlling area", passed: !!center.controllingArea },
    { label: "Active in at least one entity", passed: center.entityAssignments.some(e => e.status === "active") },
  ];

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
              <Button
                size="icon"
                variant="ghost"
                onClick={handleCopy}
                data-testid="button-copy-code"
              >
                {copiedId ? <CheckCircle2 className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              </Button>
              <Badge variant="outline" className="no-default-hover-elevate no-default-active-elevate">{center.erp}</Badge>
              <Badge className={`${statusColor} border-0 no-default-hover-elevate no-default-active-elevate`} data-testid="badge-status">
                {center.status === "active" ? "Active" : center.status === "blocked" ? "Blocked" : "Inactive"}
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm mt-0.5" data-testid="text-description">{center.description}</p>
            <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground flex-wrap">
              <span>{center.department}</span>
              <span>Controlling Area: {center.controllingArea}</span>
              <span>Valid from {formatDate(center.validFrom)}</span>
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
                Duplicate Cost Center
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <RequestERPChangeModal
        open={erpChangeOpen}
        onOpenChange={setErpChangeOpen}
        entityType="Cost Center"
        entityId={center.costCenterCode}
      />

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="p-4" data-testid={`kpi-${kpi.label.toLowerCase().replace(/\s+/g, '-')}`}>
            <div className="flex items-center gap-2 mb-1">
              <kpi.icon className="h-4 w-4 text-muted-foreground" />
              <p className="text-xs font-medium text-muted-foreground">{kpi.label}</p>
            </div>
            <p className="text-lg font-bold text-foreground">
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
                <LockedField label="Responsible Person" value={center.responsiblePerson} />
                <LockedField label="Controlling Area" value={center.controllingArea} />
                <LockedField label="Valid From" value={formatDate(center.validFrom)} />
                <LockedField label="Valid To" value={center.validTo ? formatDate(center.validTo) : "No expiry"} />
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
                  <span className="text-sm font-semibold">{formatNumber(center.usageYTD)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Total Spend YTD</span>
                  <span className="text-sm font-semibold">{formatCurrencyValue(center.totalSpendYTD)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Avg Transaction</span>
                  <span className="text-sm font-semibold">{formatCurrencyValue(center.avgTransactionValue)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Last Used</span>
                  <span className="text-sm font-semibold">{formatDate(center.lastUsedDate)}</span>
                </div>
              </CardContent>
            </Card>

            {center.budgetAmount !== null && center.budgetConsumed !== null && (
              <Card data-testid="card-budget-configuration">
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
                  <CardTitle className="text-base">Budget Configuration</CardTitle>
                  <Badge variant="secondary" className="text-[10px] no-default-hover-elevate no-default-active-elevate">ERP Managed</Badge>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                      <Lock className="h-3 w-3" />
                      Budget Amount
                    </span>
                    <span className="text-sm font-semibold">{formatCurrencyValue(center.budgetAmount)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                      <Lock className="h-3 w-3" />
                      Consumed Amount
                    </span>
                    <span className="text-sm font-semibold">{formatCurrencyValue(center.budgetConsumed)}</span>
                  </div>
                  {(() => {
                    const pct = Math.round((center.budgetConsumed! / center.budgetAmount!) * 100);
                    const remaining = center.budgetAmount! - center.budgetConsumed!;
                    const colorClass = pct > 100 ? "text-[#E53935]" : pct >= 80 ? "text-[#F59E0B]" : "text-[#16A34A]";
                    const progressColor = pct > 100 ? "[&>div]:bg-[#E53935]" : pct >= 80 ? "[&>div]:bg-[#F59E0B]" : "[&>div]:bg-[#16A34A]";
                    return (
                      <>
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-sm text-muted-foreground">Consumed %</span>
                            <span className={`text-sm font-semibold ${colorClass}`}>{pct}%</span>
                          </div>
                          <Progress value={Math.min(pct, 100)} className={`h-2 ${progressColor}`} />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Remaining Budget</span>
                          <span className={`text-sm font-semibold ${remaining < 0 ? "text-[#E53935]" : ""}`}>
                            {remaining < 0 ? `-${formatCurrencyValue(Math.abs(remaining))}` : formatCurrencyValue(remaining)}
                          </span>
                        </div>
                      </>
                    );
                  })()}
                </CardContent>
              </Card>
            )}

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
              <LockedField label="ERP System" value={center.erp} />
              <LockedField label="Cost Center Code" value={center.costCenterCode} />
              <LockedField label="Description" value={center.description} />
              <LockedField label="Department" value={center.department} />
              <LockedField label="Responsible Person" value={center.responsiblePerson} />
              <LockedField label="Controlling Area" value={center.controllingArea} />
              <LockedField label="Company Code" value={center.companyCode} />
              <LockedField label="Valid From" value={formatDate(center.validFrom)} />
              <LockedField label="Valid To" value={center.validTo ? formatDate(center.validTo) : "No expiry"} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Alevate Mapping</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-sm text-muted-foreground">Department Category</span>
                <span className="text-sm font-medium">{center.department}</span>
              </div>
              <div className="flex items-center justify-between py-2.5 border-t">
                <span className="text-sm text-muted-foreground">Controlling Area</span>
                <span className="text-sm font-medium">{center.controllingArea}</span>
              </div>
              <div className="flex items-center justify-between py-2.5 border-t">
                <span className="text-sm text-muted-foreground">Valid From</span>
                <span className="text-sm font-medium">{formatDate(center.validFrom)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "usage" && (
        <div className="space-y-6" data-testid="tab-content-usage">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Posting Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Postings YTD</p>
                  <p className="text-lg font-bold">{formatNumber(center.usageYTD)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Total Spend YTD</p>
                  <p className="text-lg font-bold">{formatCurrencyValue(center.totalSpendYTD)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Avg Transaction Value</p>
                  <p className="text-lg font-bold">{formatCurrencyValue(center.avgTransactionValue)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Last Used</p>
                  <p className="text-lg font-bold">{formatDate(center.lastUsedDate)}</p>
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
                  {center.entityAssignments.map((entity) => (
                    <TableRow key={entity.code} data-testid={`row-usage-entity-${entity.code}`}>
                      <TableCell className="font-mono text-sm">{entity.code}</TableCell>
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
