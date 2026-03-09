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
  CreditCard,
  TrendingUp,
  DollarSign,
  Building,
  ShieldCheck,
  Activity,
  Clock,
  FileText,
  Zap,
  AlertTriangle,
  Globe,
  Trash2,
  Plus,
} from "lucide-react";
import { paymentMethodsData, formatCurrencyValue, formatNumber, formatDate } from "@/data/masterDataMockData";
import type { DataSource } from "@/data/masterDataMockData";

type TabId = "overview" | "configuration" | "usage" | "activity";

function SourceBadge({ source }: { source: DataSource }) {
  if (source === "erp") {
    return <Badge variant="secondary" className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-0 no-default-hover-elevate no-default-active-elevate">ERP</Badge>;
  }
  if (source === "alevate_catalog") {
    return <Badge variant="secondary" className="bg-[#6B7280]/10 text-[#6B7280] border-0 no-default-hover-elevate no-default-active-elevate">Catalog</Badge>;
  }
  return <Badge variant="secondary" className="bg-purple-500/10 text-purple-600 dark:text-purple-400 border-0 no-default-hover-elevate no-default-active-elevate">Custom</Badge>;
}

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

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b last:border-b-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}

export default function PaymentMethodDetail() {
  const [, params] = useRoute("/master-data/payment-methods/:methodId");
  const methodId = params?.methodId;
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [copiedId, setCopiedId] = useState(false);

  const method = paymentMethodsData.find(m => m.id === methodId);

  if (!method) {
    return (
      <div className="space-y-6" data-testid="page-payment-method-not-found">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/master-data/payment-methods" className="transition-colors flex items-center gap-1">
            <ChevronLeft className="h-3.5 w-3.5" />
            Payment Methods
          </Link>
        </div>
        <div className="text-center py-16">
          <h2 className="text-lg font-semibold">Payment Method Not Found</h2>
          <p className="text-muted-foreground mt-1">The payment method you're looking for doesn't exist.</p>
          <Link href="/master-data/payment-methods">
            <Button variant="outline" className="mt-4">Back to Payment Methods</Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(method.code);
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
    { label: "Usage YTD", value: formatNumber(method.usageYTD), sub: "transactions", icon: TrendingUp },
    { label: "Total Value YTD", value: formatCurrencyValue(method.totalValueYTD), sub: "", icon: DollarSign },
    { label: "Avg Transaction", value: formatCurrencyValue(method.avgTransactionValue), sub: "", icon: Activity },
    { label: "Entity Coverage", value: `${method.entityAssignments.length}`, sub: "entities", icon: Building },
    { label: "Processing Time", value: method.processingDays === 0 ? "Same day" : `${method.processingDays}d`, sub: "", icon: Clock },
  ];

  const statusColor = method.status === "active"
    ? "bg-[#16A34A]/10 text-[#16A34A]"
    : method.status === "deprecated"
      ? "bg-[#F59E0B]/10 text-[#F59E0B]"
      : "bg-[#6B7280]/10 text-[#6B7280]";

  const statusLabel = method.status === "active" ? "Active" : method.status === "deprecated" ? "Deprecated" : "Inactive";

  const isEditable = method.source === "user_defined";
  const managedLabel = method.source === "erp" ? "ERP Managed" : method.source === "alevate_catalog" ? "Catalog" : "Custom";

  const validationChecks = [
    { label: "Method code format valid", passed: true },
    { label: "Active in at least one entity", passed: method.entityAssignments.some(e => e.status === "active") },
    { label: "Processing fee configured", passed: method.processingFee >= 0 },
    { label: "Region assigned", passed: !!method.region },
  ];

  return (
    <div className="space-y-6" data-testid="page-payment-method-detail">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/master-data" className="transition-colors" data-testid="link-breadcrumb-master-data">Master Data</Link>
        <span>/</span>
        <Link href="/master-data/payment-methods" className="transition-colors" data-testid="link-breadcrumb-payment-methods">Payment Methods</Link>
        <span>/</span>
        <span className="text-foreground font-medium">{method.code}</span>
      </div>

      <div className="flex items-start justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-md bg-muted flex items-center justify-center">
            <CreditCard className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-semibold font-mono" data-testid="text-method-code">{method.code}</h1>
              <Button
                size="icon"
                variant="ghost"
                onClick={handleCopy}
                data-testid="button-copy-code"
              >
                {copiedId ? <CheckCircle2 className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              </Button>
              <SourceBadge source={method.source} />
              <Badge className={`${statusColor} border-0 no-default-hover-elevate no-default-active-elevate`} data-testid="badge-status">
                {statusLabel}
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm mt-0.5" data-testid="text-method-name">{method.name}</p>
            <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground flex-wrap">
              <span className="flex items-center gap-1"><Globe className="h-3 w-3" /> {method.region}</span>
              <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {method.processingDays === 0 ? "Same day" : `${method.processingDays} day${method.processingDays > 1 ? "s" : ""}`}</span>
              <span>Fee: ${method.processingFee.toFixed(2)}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isEditable && (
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
              {method.source === "erp" && (
                <DropdownMenuItem>
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View in ERP
                </DropdownMenuItem>
              )}
              <DropdownMenuItem>
                <Copy className="h-4 w-4 mr-2" />
                Duplicate Method
              </DropdownMenuItem>
              {isEditable && (
                <DropdownMenuItem className="text-[#E53935]">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              )}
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
            <p className="text-lg font-bold text-foreground">{kpi.value}</p>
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
                <CardTitle className="text-base">Method Identity</CardTitle>
                <Badge variant="secondary" className="text-[10px] no-default-hover-elevate no-default-active-elevate">{managedLabel}</Badge>
              </CardHeader>
              <CardContent>
                {method.source === "erp" ? (
                  <>
                    <LockedField label="Method Code" value={method.code} />
                    <LockedField label="Name" value={method.name} />
                    <LockedField label="Description" value={method.description} />
                    <LockedField label="Source ERP" value={method.sourceErp || "N/A"} />
                    <LockedField label="Region" value={method.region} />
                    <LockedField label="Status" value={statusLabel} />
                  </>
                ) : (
                  <>
                    <ReadOnlyField label="Method Code" value={method.code} />
                    <ReadOnlyField label="Name" value={method.name} />
                    <ReadOnlyField label="Description" value={method.description} />
                    <ReadOnlyField label="Source" value={method.source === "alevate_catalog" ? "Alevate Catalog" : "Custom"} />
                    <ReadOnlyField label="Region" value={method.region} />
                    <ReadOnlyField label="Status" value={statusLabel} />
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
                <CardTitle className="text-base">Processing Configuration</CardTitle>
                {method.source === "erp" && (
                  <Badge variant="secondary" className="text-[10px] no-default-hover-elevate no-default-active-elevate">ERP Managed</Badge>
                )}
              </CardHeader>
              <CardContent>
                {method.source === "erp" ? (
                  <>
                    <LockedField label="Processing Time" value={method.processingDays === 0 ? "Same day" : `${method.processingDays} business day${method.processingDays > 1 ? "s" : ""}`} />
                    <LockedField label="Processing Fee" value={`$${method.processingFee.toFixed(2)}`} />
                    <LockedField label="Region" value={method.region} />
                  </>
                ) : (
                  <>
                    <ReadOnlyField label="Processing Time" value={method.processingDays === 0 ? "Same day" : `${method.processingDays} business day${method.processingDays > 1 ? "s" : ""}`} />
                    <ReadOnlyField label="Processing Fee" value={`$${method.processingFee.toFixed(2)}`} />
                    <ReadOnlyField label="Region" value={method.region} />
                  </>
                )}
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
                      <TableHead>Default</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {method.entityAssignments.map((entity) => (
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
                          {entity.isDefault && (
                            <Badge variant="secondary" className="text-[10px] no-default-hover-elevate no-default-active-elevate">Default</Badge>
                          )}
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
                  <span className="text-sm text-muted-foreground">Transactions YTD</span>
                  <span className="text-sm font-semibold">{formatNumber(method.usageYTD)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Total Value YTD</span>
                  <span className="text-sm font-semibold">{formatCurrencyValue(method.totalValueYTD)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Avg Transaction</span>
                  <span className="text-sm font-semibold">{formatCurrencyValue(method.avgTransactionValue)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Last Used</span>
                  <span className="text-sm font-semibold">{formatDate(method.lastUsedDate)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Processing Fee</span>
                  <span className="text-sm font-semibold">${method.processingFee.toFixed(2)}</span>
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
                {method.source === "erp" && (
                  <Button variant="outline" className="w-full justify-start" data-testid="button-view-in-erp">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    View in ERP
                  </Button>
                )}
                <Button variant="outline" className="w-full justify-start" data-testid="button-run-validation">
                  <ShieldCheck className="h-4 w-4 mr-2" />
                  Run Validation
                </Button>
                <Button variant="outline" className="w-full justify-start" data-testid="button-view-transactions">
                  <FileText className="h-4 w-4 mr-2" />
                  View All Transactions
                </Button>
                <Button variant="outline" className="w-full justify-start" data-testid="button-duplicate">
                  <Copy className="h-4 w-4 mr-2" />
                  Duplicate Method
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
              <CardTitle className="text-base">Payment Method Configuration</CardTitle>
              <Badge variant="secondary" className="text-[10px] no-default-hover-elevate no-default-active-elevate">
                {method.source === "erp" ? "Read Only" : "Editable"}
              </Badge>
            </CardHeader>
            <CardContent>
              {method.source === "erp" ? (
                <>
                  <LockedField label="Method Code" value={method.code} />
                  <LockedField label="Method Name" value={method.name} />
                  <LockedField label="Source ERP" value={method.sourceErp || "N/A"} />
                  <LockedField label="Region" value={method.region} />
                  <LockedField label="Processing Days" value={method.processingDays === 0 ? "Same day" : `${method.processingDays}`} />
                  <LockedField label="Processing Fee" value={`$${method.processingFee.toFixed(2)}`} />
                  <LockedField label="Company Codes" value={method.companyCodes.join(", ")} />
                </>
              ) : (
                <>
                  <ReadOnlyField label="Method Code" value={method.code} />
                  <ReadOnlyField label="Method Name" value={method.name} />
                  <ReadOnlyField label="Source" value={method.source === "alevate_catalog" ? "Alevate Catalog" : "Custom"} />
                  <ReadOnlyField label="Region" value={method.region} />
                  <ReadOnlyField label="Processing Days" value={method.processingDays === 0 ? "Same day" : `${method.processingDays}`} />
                  <ReadOnlyField label="Processing Fee" value={`$${method.processingFee.toFixed(2)}`} />
                  <ReadOnlyField label="Company Codes" value={method.companyCodes.join(", ")} />
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{method.description}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "usage" && (
        <div className="space-y-6" data-testid="tab-content-usage">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-4">
              <p className="text-xs font-medium text-muted-foreground mb-1">Transactions YTD</p>
              <p className="text-2xl font-bold">{formatNumber(method.usageYTD)}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs font-medium text-muted-foreground mb-1">Total Value YTD</p>
              <p className="text-2xl font-bold">{formatCurrencyValue(method.totalValueYTD)}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs font-medium text-muted-foreground mb-1">Avg Transaction Value</p>
              <p className="text-2xl font-bold">{formatCurrencyValue(method.avgTransactionValue)}</p>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Usage by Entity</CardTitle>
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
                  {method.entityAssignments.map((entity) => (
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
              {method.activity.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No activity recorded</p>
              ) : (
                <div className="space-y-0">
                  {method.activity.map((entry, i) => (
                    <div key={i} className="flex items-start gap-3 py-3 border-b last:border-b-0" data-testid={`activity-${i}`}>
                      <div className="mt-0.5 h-8 w-8 rounded-md bg-muted flex items-center justify-center flex-shrink-0">
                        {entry.action.includes("Sync") ? <Zap className="h-4 w-4" /> :
                         entry.action.includes("Activated") ? <CheckCircle2 className="h-4 w-4 text-[#16A34A]" /> :
                         entry.action.includes("Created") ? <Plus className="h-4 w-4" /> :
                         entry.action.includes("Deactivated") || entry.action.includes("Deprecated") ? <AlertTriangle className="h-4 w-4 text-[#F59E0B]" /> :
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

