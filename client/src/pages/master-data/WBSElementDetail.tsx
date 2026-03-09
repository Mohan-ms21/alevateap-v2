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
  Network,
  TrendingUp,
  DollarSign,
  Building,
  ShieldCheck,
  Activity,
  Clock,
  FileText,
  Zap,
  AlertTriangle,
  Users,
  Target,
  Info,
  Settings,
} from "lucide-react";
import { wbsElementsData, formatCurrencyValue, formatNumber, formatDate, entityCurrencyMap } from "@/data/masterDataMockData";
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
  };
  const c = config[status] || config.inactive;
  return <Badge className={`${c.bg} ${c.text} border-0 no-default-hover-elevate no-default-active-elevate`}>{c.label}</Badge>;
}

function WBSStatusBadge({ status }: { status: string }) {
  const config: Record<string, { bg: string; text: string; label: string }> = {
    active: { bg: "bg-[#DCFCE7]", text: "text-[#16A34A]", label: "Active" },
    completed: { bg: "bg-[#F3F4F6]", text: "text-[#6B7280]", label: "Completed" },
    on_hold: { bg: "bg-[#FEF3C7]", text: "text-[#F59E0B]", label: "On Hold" },
    critical: { bg: "bg-[#FEE2E2]", text: "text-[#E53935]", label: "Critical" },
  };
  const c = config[status] || { bg: "bg-[#F3F4F6]", text: "text-[#6B7280]", label: status };
  return <Badge className={`${c.bg} ${c.text} border-0 no-default-hover-elevate no-default-active-elevate`} data-testid="badge-status">{c.label}</Badge>;
}

export default function WBSElementDetail() {
  const [, params] = useRoute("/master-data/wbs-elements/:wbsId");
  const wbsId = params?.wbsId;
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [copiedId, setCopiedId] = useState(false);
  const [erpChangeOpen, setErpChangeOpen] = useState(false);

  const element = wbsElementsData.find(e => e.id === wbsId);

  if (!element) {
    return (
      <div className="space-y-4" data-testid="page-wbs-element-not-found">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/master-data/wbs-elements" className="hover:text-foreground transition-colors flex items-center gap-1">
            <ChevronLeft className="h-3.5 w-3.5" />
            WBS Elements
          </Link>
        </div>
        <div className="text-center py-16">
          <h2 className="text-lg font-semibold">WBS Element Not Found</h2>
          <p className="text-muted-foreground mt-1">The WBS element you're looking for doesn't exist.</p>
          <Link href="/master-data/wbs-elements">
            <Button variant="outline" className="mt-4">Back to WBS Elements</Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(element.wbsCode);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const consumedPct = element.budget > 0 ? Math.round((element.budgetConsumed / element.budget) * 100) : 0;
  const remainingBudget = element.budget - element.budgetConsumed;

  const childElements = wbsElementsData.filter(e => e.parentWBS === element.wbsCode);

  const tabs: { id: TabId; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "configuration", label: "Configuration" },
    { id: "usage", label: "Usage Analytics" },
    { id: "activity", label: "Activity" },
  ];

  const kpis = [
    { label: "Budget", value: formatCurrencyValue(element.budget, "USD"), sub: "total allocated", icon: DollarSign },
    { label: "Consumed", value: `${consumedPct}%`, sub: formatCurrencyValue(element.budgetConsumed, "USD"), icon: TrendingUp },
    { label: "Usage YTD", value: formatNumber(element.usageYTD), sub: "postings", icon: Activity },
    { label: "Entity Coverage", value: `${element.entityAssignments.length}`, sub: "entities", icon: Building },
    { label: "Milestones", value: `${element.milestones.length}`, sub: "defined", icon: Target },
  ];

  return (
    <div className="space-y-4" data-testid="page-wbs-element-detail">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/master-data" className="transition-colors" data-testid="link-breadcrumb-master-data">Master Data</Link>
        <span>/</span>
        <Link href="/master-data/wbs-elements" className="transition-colors" data-testid="link-breadcrumb-wbs-elements">WBS Elements</Link>
        <span>/</span>
        <span className="text-foreground font-medium">{element.wbsCode}</span>
      </div>

      <div className="flex items-start justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-md bg-muted flex items-center justify-center">
            <Network className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-semibold font-mono" data-testid="text-wbs-code">{element.wbsCode}</h1>
              <Button
                size="icon"
                variant="ghost"
                onClick={handleCopy}
                data-testid="button-copy-wbs"
              >
                {copiedId ? <CheckCircle2 className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              </Button>
              <ErpBadge erp={element.erp} />
              <WBSStatusBadge status={element.status} />
            </div>
            <p className="text-muted-foreground text-sm mt-0.5" data-testid="text-description">{element.description}</p>
            <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground flex-wrap">
              <span>Level {element.hierarchyLevel}</span>
              {element.parentWBS && <span>Parent: {element.parentWBS}</span>}
              <span>PM: {element.responsiblePM}</span>
              <span>Valid from {formatDate(element.validFrom)}</span>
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
                Duplicate WBS Element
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
        entityType="WBS Element"
        entityId={element.wbsCode}
      />

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="p-3" data-testid={`kpi-${kpi.label.toLowerCase().replace(/\s+/g, '-')}`}>
            <div className="flex items-center gap-2 mb-1">
              <kpi.icon className="h-3.5 w-3.5 text-muted-foreground" />
              <p className="text-[11px] font-medium text-muted-foreground">{kpi.label}</p>
            </div>
            <p className={`text-base font-bold ${kpi.label === "Consumed" && consumedPct > 90 ? "text-[#E53935]" : kpi.label === "Consumed" && consumedPct > 75 ? "text-[#F59E0B]" : "text-foreground"}`}>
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
              <CardTitle className="text-base">Project Code Identity</CardTitle>
              <FieldSourceBadge source="erp" />
            </CardHeader>
            <CardContent>
              <LockedField label="Project Code" value={element.wbsCode} />
              <LockedField label="Description" value={element.description} />
              <LockedField label="Hierarchy Level" value={`Level ${element.hierarchyLevel}`} />
              <LockedField label="Parent WBS" value={element.parentWBS || "None (Top-level)"} />
              <LockedField label="Responsible PM" value={element.responsiblePM} />
              <LockedField label="Primary Entity Code" value={element.companyCode} />
              <LockedField label="Valid From" value={formatDate(element.validFrom)} />
              <LockedField label="Valid To" value={element.validTo ? formatDate(element.validTo) : "No expiry"} />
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
                  {element.entityAssignments.map((entity) => (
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

          {childElements.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Child WBS Elements</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Project Code</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>PM</TableHead>
                      <TableHead>Budget</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {childElements.map((child) => (
                      <TableRow key={child.id} data-testid={`row-child-${child.id}`}>
                        <TableCell className="font-mono text-sm font-medium">
                          <Link href={`/master-data/wbs-elements/${child.id}`} data-testid={`link-child-wbs-${child.id}`}>{child.wbsCode}</Link>
                        </TableCell>
                        <TableCell className="text-sm">{child.description}</TableCell>
                        <TableCell className="text-sm">{child.responsiblePM}</TableCell>
                        <TableCell className="text-sm font-medium">{formatCurrencyValue(child.budget, "USD")}</TableCell>
                        <TableCell>
                          <WBSStatusBadge status={child.status} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">Budget Configuration</CardTitle>
              <FieldSourceBadge source="erp" />
            </CardHeader>
            <CardContent>
              <LockedField label="Total Budget" value={formatCurrencyValue(element.budget, "USD")} />
              <LockedField label="Budget Consumed" value={`${formatCurrencyValue(element.budgetConsumed, "USD")} (${consumedPct}%)`} />
              <LockedField label="Remaining Budget" value={formatCurrencyValue(remainingBudget, "USD")} />
              <LockedField label="ERP System" value={element.erp} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">Budget Summary</CardTitle>
              <FieldSourceBadge source="insights" />
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Budget</span>
                <span className="text-sm font-semibold">{formatCurrencyValue(element.budget, "USD")}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Consumed</span>
                <span className={`text-sm font-semibold ${consumedPct > 90 ? "text-[#E53935]" : consumedPct > 75 ? "text-[#F59E0B]" : ""}`}>
                  {formatCurrencyValue(element.budgetConsumed, "USD")} ({consumedPct}%)
                </span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${consumedPct > 90 ? "bg-[#E53935]" : consumedPct > 75 ? "bg-[#F59E0B]" : "bg-[#16A34A]"}`}
                  style={{ width: `${Math.min(consumedPct, 100)}%` }}
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Remaining</span>
                <span className="text-sm font-semibold">{formatCurrencyValue(remainingBudget, "USD")}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Spend YTD</span>
                <span className="text-sm font-semibold">{formatCurrencyValue(element.totalSpendYTD, "USD")}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Milestones</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {element.milestones.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No milestones defined</p>
              ) : (
                element.milestones.map((milestone, i) => (
                  <div key={i} className="flex items-center gap-2" data-testid={`milestone-${i}`}>
                    <Target className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-sm">{milestone}</span>
                  </div>
                ))
              )}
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
              <LockedField label="ERP System" value={element.erp} />
              <LockedField label="Project Code" value={element.wbsCode} />
              <LockedField label="Hierarchy Level" value={`Level ${element.hierarchyLevel}`} />
              <LockedField label="Parent WBS" value={element.parentWBS || "None"} />
              <LockedField label="Responsible PM" value={element.responsiblePM} />
              <LockedField label="Primary Entity Code" value={element.companyCode} />
              <LockedField label="Total Budget" value={formatCurrencyValue(element.budget, "USD")} />
              <LockedField label="Budget Consumed" value={`${formatCurrencyValue(element.budgetConsumed, "USD")} (${consumedPct}%)`} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Project Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-muted-foreground">Valid From</span>
                <span className="text-sm font-medium">{formatDate(element.validFrom)}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-t">
                <span className="text-sm text-muted-foreground">Valid To</span>
                <span className="text-sm font-medium">{element.validTo ? formatDate(element.validTo) : "No expiry"}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-t">
                <span className="text-sm text-muted-foreground">Milestones</span>
                <span className="text-sm font-medium">{element.milestones.join(", ")}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "usage" && (
        <div className="space-y-4" data-testid="tab-content-usage">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">Usage Summary</CardTitle>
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
                    <TableCell className="text-sm">Postings YTD</TableCell>
                    <TableCell className="text-sm font-semibold">{formatNumber(element.usageYTD)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-sm">Total Spend YTD</TableCell>
                    <TableCell className="text-sm font-semibold">{formatCurrencyValue(element.totalSpendYTD, "USD")}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-sm">Budget Utilization</TableCell>
                    <TableCell className={`text-sm font-semibold ${consumedPct > 90 ? "text-[#E53935]" : consumedPct > 75 ? "text-[#F59E0B]" : ""}`}>{consumedPct}%</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-sm">Remaining Budget</TableCell>
                    <TableCell className="text-sm font-semibold">{formatCurrencyValue(remainingBudget, "USD")}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-sm">Entity Assignments</TableCell>
                    <TableCell className="text-sm font-semibold">{element.entityAssignments.length} entities</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-sm">Entity Codes</TableCell>
                    <TableCell className="text-sm font-semibold">{element.companyCodes.join(", ")}</TableCell>
                  </TableRow>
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
              {element.activity.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No activity recorded</p>
              ) : (
                <div className="space-y-0">
                  {element.activity.map((entry, i) => (
                    <div key={i} className="flex items-start gap-3 py-3 border-b last:border-b-0" data-testid={`activity-${i}`}>
                      <div className="mt-0.5 h-8 w-8 rounded-md bg-muted flex items-center justify-center flex-shrink-0">
                        {entry.action.includes("Sync") ? <Zap className="h-4 w-4" /> :
                         entry.action.includes("Alert") || entry.action.includes("Critical") ? <AlertTriangle className="h-4 w-4 text-[#E53935]" /> :
                         entry.action.includes("Milestone") ? <Target className="h-4 w-4 text-[#16A34A]" /> :
                         entry.action.includes("Hold") ? <Clock className="h-4 w-4 text-[#F59E0B]" /> :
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