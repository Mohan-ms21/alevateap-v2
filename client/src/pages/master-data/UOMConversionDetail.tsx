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
  ChevronLeft,
  ArrowRightLeft,
  Lock,
  CheckCircle2,
  Activity,
  Info,
  Download,
  Clock,
} from "lucide-react";
import { uomConversionsData, formatDate } from "@/data/masterDataMockData";
import type { UOMCategory } from "@/data/masterDataMockData";

type TabId = "overview" | "usage" | "activity";

const CATEGORY_COLORS: Record<UOMCategory, string> = {
  Quantity: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  Weight: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  Length: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  Volume: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400",
  Area: "bg-purple-500/10 text-purple-700 dark:text-purple-400",
  Time: "bg-rose-500/10 text-rose-700 dark:text-rose-400",
};

const ERP_COLORS: Record<string, string> = {
  SAP: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  Oracle: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  NetSuite: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300",
  D365: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  Infor: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  Odoo: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
  Alevate: "bg-pink-100 text-[#FA1468] dark:bg-pink-900/20",
};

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

const MOCK_RECENT_INVOICES = [
  { invoiceNumber: "INV-2024-0892", vendor: "Tech Solutions Inc.", date: "2026-04-27", lineItem: "Server rack units", fromQty: "12 EA", toQty: "12 EACH", matched: true },
  { invoiceNumber: "INV-2024-0887", vendor: "Global Supplies Ltd.", date: "2026-04-24", lineItem: "Hardware components", fromQty: "5 EA", toQty: "5 EACH", matched: true },
  { invoiceNumber: "INV-2024-0875", vendor: "Tech Solutions Inc.", date: "2026-04-18", lineItem: "Network switches", fromQty: "8 EA", toQty: "8 EACH", matched: true },
];

export default function UOMConversionDetail() {
  const [, params] = useRoute("/master-data/uom-conversions/:ruleId");
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  const rule = uomConversionsData.find(r => r.id === params?.ruleId);

  if (!rule) {
    return (
      <div className="space-y-6" data-testid="page-uom-not-found">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/master-data/uom-conversions" className="hover:text-foreground transition-colors flex items-center gap-1">
            <ChevronLeft className="h-3.5 w-3.5" />
            UOM Conversions
          </Link>
        </div>
        <div className="text-center py-16">
          <h2 className="text-lg font-semibold">Rule Not Found</h2>
          <p className="text-muted-foreground mt-1">The UOM conversion rule you're looking for doesn't exist.</p>
          <Link href="/master-data/uom-conversions">
            <Button variant="outline" className="mt-4">Back to UOM Conversions</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isErpManaged = rule.erpSystemId !== "Alevate";
  const factorDisplay = rule.conversionFactor % 1 === 0
    ? rule.conversionFactor.toFixed(0)
    : rule.conversionFactor.toFixed(6).replace(/0+$/, "");

  const tabs: { id: TabId; label: string; icon: typeof Activity }[] = [
    { id: "overview", label: "Overview", icon: Info },
    { id: "usage", label: "Usage", icon: Activity },
    { id: "activity", label: "Activity", icon: Clock },
  ];

  return (
    <div className="space-y-6" data-testid="page-uom-conversion-detail">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/master-data" className="transition-colors" data-testid="link-breadcrumb-master-data">Master Data</Link>
        <span>/</span>
        <Link href="/master-data/uom-conversions" className="transition-colors" data-testid="link-breadcrumb-uom-list">UOM Conversions</Link>
        <span>/</span>
        <span className="text-foreground font-medium">{rule.id}</span>
      </div>

      <div className="flex items-start justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-md bg-muted">
            <ArrowRightLeft className="h-7 w-7" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-semibold font-mono" data-testid="text-rule-heading">
                {rule.fromUOM} → {rule.toUOM}
              </h1>
              <Badge
                variant="secondary"
                className={`${rule.uomStatus === "Active" ? "bg-[#16A34A]/10 text-[#16A34A]" : "bg-[#6B7280]/10 text-[#6B7280]"} border-0 no-default-hover-elevate no-default-active-elevate`}
                data-testid="badge-status"
              >
                {rule.uomStatus}
              </Badge>
              <Badge variant="secondary" className={`${CATEGORY_COLORS[rule.uomCategory]} border-0 no-default-hover-elevate no-default-active-elevate`} data-testid="badge-category">
                {rule.uomCategory}
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm mt-0.5">
              {rule.fromUOMDescription} to {rule.toUOMDescription} · Rule ID: <span className="font-mono">{rule.id}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" data-testid="button-export">
            <Download className="h-4 w-4 mr-1.5" />
            Export
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4" data-testid="kpi-factor">
          <p className="text-xs font-medium text-muted-foreground mb-1">Conversion Factor</p>
          <p className="text-xl font-bold font-mono">{factorDisplay}</p>
          <p className="text-xs text-muted-foreground">×  multiplier</p>
        </Card>
        <Card className="p-4" data-testid="kpi-usage-ytd">
          <p className="text-xs font-medium text-muted-foreground mb-1">Usage YTD</p>
          <p className="text-xl font-bold">{rule.usageYtd.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">invoice lines processed</p>
        </Card>
        <Card className="p-4" data-testid="kpi-matching-applied">
          <p className="text-xs font-medium text-muted-foreground mb-1">Matching Applied YTD</p>
          <p className="text-xl font-bold">{rule.matchingAppliedYtd.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">quantity variances resolved</p>
        </Card>
        <Card className="p-4" data-testid="kpi-entities">
          <p className="text-xs font-medium text-muted-foreground mb-1">Entity Scope</p>
          <p className="text-xl font-bold">{rule.entityAssignments.length}</p>
          <p className="text-xs text-muted-foreground">legal {rule.entityAssignments.length === 1 ? "entity" : "entities"}</p>
        </Card>
      </div>

      <div className="flex gap-1 border-b" data-testid="tab-bar">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? "border-[#FA1468] text-[#FA1468]"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
            data-testid={`tab-${tab.id}`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6" data-testid="tab-content-overview">
          <div className="lg:col-span-3 space-y-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Conversion Formula</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-center gap-4 py-6 bg-muted/40 rounded-md">
                  <div className="text-center">
                    <p className="text-2xl font-bold font-mono">{rule.fromUOM}</p>
                    <p className="text-xs text-muted-foreground mt-1">{rule.fromUOMDescription}</p>
                    <p className="text-xs text-muted-foreground">(Supplier / Invoice)</p>
                  </div>
                  <div className="text-center space-y-1">
                    <div className="flex items-center gap-2">
                      <div className="h-px w-8 bg-border" />
                      <span className="text-sm font-medium text-muted-foreground">×</span>
                      <div className="h-px w-8 bg-border" />
                    </div>
                    <p className="text-lg font-bold font-mono text-[#FA1468]">{factorDisplay}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold font-mono">{rule.toUOM}</p>
                    <p className="text-xs text-muted-foreground mt-1">{rule.toUOMDescription}</p>
                    <p className="text-xs text-muted-foreground">(ERP / Purchase Order)</p>
                  </div>
                </div>
                {rule.conversionFactor !== 1.0 && (
                  <div className="mt-4 p-3 rounded-md bg-muted/50 text-sm text-muted-foreground">
                    <span className="font-medium">Example: </span>
                    100 {rule.fromUOM} × {factorDisplay} = {(100 * rule.conversionFactor).toFixed(2)} {rule.toUOM}
                  </div>
                )}
                {rule.conversionFactor === 1.0 && (
                  <div className="mt-4 p-3 rounded-md bg-muted/50 text-sm text-muted-foreground">
                    <span className="font-medium">Note: </span>
                    Factor is 1.0 — quantities are numerically equal. This rule normalises the unit label only.
                  </div>
                )}
              </CardContent>
            </Card>

            {rule.notes && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">{rule.notes}</p>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Entity Scope</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Entity Code</TableHead>
                      <TableHead>Entity Name</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rule.entityAssignments.map((ea) => (
                      <TableRow key={ea.entityCode} data-testid={`row-entity-${ea.entityCode}`}>
                        <TableCell>
                          <span className="font-mono text-sm font-semibold">{ea.entityCode}</span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">{ea.entityName}</span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Rule Details</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <LockedField label="Rule ID" value={rule.id} />
                <LockedField label="From UOM" value={`${rule.fromUOM} — ${rule.fromUOMDescription}`} />
                <LockedField label="To UOM" value={`${rule.toUOM} — ${rule.toUOMDescription}`} />
                <LockedField label="Conversion Factor" value={factorDisplay} />
                <LockedField label="Category" value={rule.uomCategory} />
                <div className="flex items-center justify-between py-2.5 border-b last:border-b-0">
                  <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                    <Lock className="h-3 w-3" />
                    Source
                  </span>
                  <Badge variant="secondary" className={`${ERP_COLORS[rule.erpSystemId] || "bg-muted text-muted-foreground"} border-0 text-xs no-default-hover-elevate no-default-active-elevate`}>
                    {rule.erpSystemId}
                  </Badge>
                </div>
                <LockedField label="Last Synced" value={formatDate(rule.lastSyncedAt)} />
                {rule.lastUsed && <LockedField label="Last Used" value={formatDate(rule.lastUsed)} />}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Matching Behaviour</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#16A34A] mt-0.5 shrink-0" />
                    <p className="text-muted-foreground">Applied automatically during 3-way quantity matching when supplier invoice UOM differs from PO UOM.</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#16A34A] mt-0.5 shrink-0" />
                    <p className="text-muted-foreground">Resolved variances are logged to the Full Audit Trail under the Matching phase.</p>
                  </div>
                  {isErpManaged ? (
                    <div className="flex items-start gap-2">
                      <Lock className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                      <p className="text-muted-foreground">Rule is ERP-managed. Factor updates must originate in {rule.erpSystemId} and will be picked up on next sync.</p>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#16A34A] mt-0.5 shrink-0" />
                      <p className="text-muted-foreground">Rule is Alevate-managed. The conversion factor can be edited directly in Settings.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === "usage" && (
        <div className="space-y-6" data-testid="tab-content-usage">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-4">
              <p className="text-xs font-medium text-muted-foreground mb-1">Invoice Lines Processed YTD</p>
              <p className="text-2xl font-bold">{rule.usageYtd.toLocaleString()}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs font-medium text-muted-foreground mb-1">Quantity Variances Resolved</p>
              <p className="text-2xl font-bold">{rule.matchingAppliedYtd.toLocaleString()}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs font-medium text-muted-foreground mb-1">Resolution Rate</p>
              <p className="text-2xl font-bold">
                {rule.usageYtd > 0 ? Math.round((rule.matchingAppliedYtd / rule.usageYtd) * 100) : 0}%
              </p>
              <p className="text-xs text-muted-foreground">of processed lines needed conversion</p>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Recent Invoices</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Line Item</TableHead>
                    <TableHead>Invoice Qty</TableHead>
                    <TableHead>PO Qty (converted)</TableHead>
                    <TableHead>Matched</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {MOCK_RECENT_INVOICES.map((inv) => (
                    <TableRow key={inv.invoiceNumber} data-testid={`row-invoice-${inv.invoiceNumber}`}>
                      <TableCell>
                        <span className="font-mono text-sm font-semibold text-[#FA1468]">{inv.invoiceNumber}</span>
                      </TableCell>
                      <TableCell><span className="text-sm">{inv.vendor}</span></TableCell>
                      <TableCell><span className="text-sm text-muted-foreground">{formatDate(inv.date)}</span></TableCell>
                      <TableCell><span className="text-sm">{inv.lineItem}</span></TableCell>
                      <TableCell><span className="font-mono text-sm">{inv.fromQty}</span></TableCell>
                      <TableCell><span className="font-mono text-sm">{inv.toQty}</span></TableCell>
                      <TableCell>
                        {inv.matched ? (
                          <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                        ) : (
                          <span className="text-xs text-[#E53935]">Unresolved</span>
                        )}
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
        <Card data-testid="tab-content-activity">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Activity Log</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rule.activity.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No activity recorded.</TableCell>
                  </TableRow>
                ) : (
                  rule.activity.map((evt, i) => (
                    <TableRow key={i} data-testid={`row-activity-${i}`}>
                      <TableCell><span className="text-sm text-muted-foreground">{formatDate(evt.date)}</span></TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="bg-muted text-muted-foreground border-0 no-default-hover-elevate no-default-active-elevate text-xs">
                          {evt.action}
                        </Badge>
                      </TableCell>
                      <TableCell><span className="text-sm">{evt.user}</span></TableCell>
                      <TableCell><span className="text-sm text-muted-foreground">{evt.details}</span></TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
