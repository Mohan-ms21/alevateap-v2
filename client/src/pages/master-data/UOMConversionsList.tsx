import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
  Search,
  Download,
  RefreshCw,
  ChevronLeft,
  MoreHorizontal,
  ArrowUpDown,
  ArrowRightLeft,
  CheckCircle2,
  Activity,
  Layers,
  Eye,
} from "lucide-react";
import { uomConversionsData, formatNumber, formatDate } from "@/data/masterDataMockData";
import type { UOMConversionRule, UOMCategory } from "@/data/masterDataMockData";

type SortField = "id" | "fromUOM" | "toUOM" | "uomCategory" | "conversionFactor" | "usageYtd" | "uomStatus" | "lastUsed";
type SortDir = "asc" | "desc";

const CATEGORY_COLORS: Record<UOMCategory, string> = {
  Quantity: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  Weight: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  Length: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  Volume: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400",
  Area: "bg-purple-500/10 text-purple-700 dark:text-purple-400",
  Time: "bg-rose-500/10 text-rose-700 dark:text-rose-400",
};

const ERP_COLORS: Record<string, string> = {
  SAP: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  Oracle: "bg-red-500/10 text-red-600 dark:text-red-400",
  NetSuite: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
  D365: "bg-green-500/10 text-green-600 dark:text-green-400",
  Infor: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  Odoo: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  Alevate: "bg-pink-500/10 text-[#FA1468]",
};

function CategoryBadge({ category }: { category: UOMCategory }) {
  return (
    <Badge variant="secondary" className={`${CATEGORY_COLORS[category]} border-0 no-default-hover-elevate no-default-active-elevate`}>
      {category}
    </Badge>
  );
}

function ErpBadge({ erp }: { erp: string }) {
  const classes = ERP_COLORS[erp] || "bg-muted text-muted-foreground";
  return <Badge variant="secondary" className={`${classes} border-0 no-default-hover-elevate no-default-active-elevate`}>{erp}</Badge>;
}

function StatusBadge({ status }: { status: UOMConversionRule["uomStatus"] }) {
  if (status === "Active") {
    return <Badge variant="secondary" className="bg-[#16A34A]/10 text-[#16A34A] border-0 no-default-hover-elevate no-default-active-elevate">Active</Badge>;
  }
  return <Badge variant="secondary" className="bg-[#6B7280]/10 text-[#6B7280] border-0 no-default-hover-elevate no-default-active-elevate">Inactive</Badge>;
}

export default function UOMConversionsList() {
  const [, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortField, setSortField] = useState<SortField>("id");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDir("asc"); }
  };

  const filtered = useMemo(() => {
    let rows = [...uomConversionsData];

    if (searchTerm) {
      const t = searchTerm.toLowerCase();
      rows = rows.filter(r =>
        r.fromUOM.toLowerCase().includes(t) ||
        r.toUOM.toLowerCase().includes(t) ||
        r.fromUOMDescription.toLowerCase().includes(t) ||
        r.toUOMDescription.toLowerCase().includes(t) ||
        r.id.toLowerCase().includes(t)
      );
    }

    if (categoryFilter !== "all") rows = rows.filter(r => r.uomCategory === categoryFilter);
    if (statusFilter === "active") rows = rows.filter(r => r.uomStatus === "Active");
    if (statusFilter === "inactive") rows = rows.filter(r => r.uomStatus === "Inactive");

    rows.sort((a, b) => {
      let cmp = 0;
      if (sortField === "id") cmp = a.id.localeCompare(b.id);
      else if (sortField === "fromUOM") cmp = a.fromUOM.localeCompare(b.fromUOM);
      else if (sortField === "toUOM") cmp = a.toUOM.localeCompare(b.toUOM);
      else if (sortField === "uomCategory") cmp = a.uomCategory.localeCompare(b.uomCategory);
      else if (sortField === "conversionFactor") cmp = a.conversionFactor - b.conversionFactor;
      else if (sortField === "usageYtd") cmp = a.usageYtd - b.usageYtd;
      else if (sortField === "uomStatus") cmp = a.uomStatus.localeCompare(b.uomStatus);
      else if (sortField === "lastUsed") cmp = (a.lastUsed || "").localeCompare(b.lastUsed || "");
      return sortDir === "asc" ? cmp : -cmp;
    });

    return rows;
  }, [searchTerm, categoryFilter, statusFilter, sortField, sortDir]);

  const totalRules = uomConversionsData.length;
  const activeRules = uomConversionsData.filter(r => r.uomStatus === "Active").length;
  const categories = new Set(uomConversionsData.map(r => r.uomCategory)).size;
  const totalMatchingApplied = uomConversionsData.reduce((acc, r) => acc + r.matchingAppliedYtd, 0);

  const kpis = [
    { label: "Total Rules", value: formatNumber(totalRules), sublabel: "Configured", icon: ArrowRightLeft, color: "text-foreground" },
    { label: "Active Rules", value: formatNumber(activeRules), sublabel: "In use", icon: CheckCircle2, color: "text-foreground" },
    { label: "Categories", value: formatNumber(categories), sublabel: "UOM types", icon: Layers, color: "text-foreground" },
    { label: "Matching Applied YTD", value: formatNumber(totalMatchingApplied), sublabel: "Invoice lines converted", icon: Activity, color: "text-foreground" },
  ];

  const allCategories: UOMCategory[] = ["Quantity", "Weight", "Length", "Volume", "Area", "Time"];

  return (
    <div className="space-y-3" data-testid="page-uom-conversions-list">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/master-data" className="transition-colors flex items-center gap-1" data-testid="link-breadcrumb-master-data">
          <ChevronLeft className="h-3.5 w-3.5" />
          Master Data
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium">UOM Conversions</span>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-muted">
            <ArrowRightLeft className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold" data-testid="text-page-title">UOM Conversions</h1>
            <p className="text-muted-foreground text-sm">Unit of measure conversion rules applied during 3-way matching</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-[#16A34A]" />
            Last synced: Today, 08:45 AM
          </span>
          <Button variant="outline" data-testid="button-sync-now">
            <RefreshCw className="h-4 w-4 mr-1.5" />
            Sync Now
          </Button>
          <Button variant="outline" data-testid="button-export">
            <Download className="h-4 w-4 mr-1.5" />
            Export
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="p-4" data-testid={`kpi-${kpi.label.toLowerCase().replace(/\s+/g, "-")}`}>
            <div className="flex items-center gap-2 mb-1">
              <kpi.icon className="h-4 w-4 text-muted-foreground" />
              <p className="text-xs font-medium text-muted-foreground">{kpi.label}</p>
            </div>
            <p className={`text-xl font-bold ${kpi.color}`}>{kpi.value}</p>
            <p className="text-xs text-muted-foreground">{kpi.sublabel}</p>
          </Card>
        ))}
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by UOM code or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
            data-testid="input-search"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-[160px]" data-testid="select-category-filter">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {allCategories.map(c => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[140px]" data-testid="select-status-filter">
            <SelectValue placeholder="All Rules" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Rules</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("id")} data-testid="th-id">
                <span className="flex items-center gap-1">Rule ID <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("fromUOM")} data-testid="th-from-uom">
                <span className="flex items-center gap-1">From UOM <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("toUOM")} data-testid="th-to-uom">
                <span className="flex items-center gap-1">To UOM <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("conversionFactor")} data-testid="th-factor">
                <span className="flex items-center gap-1">Factor <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("uomCategory")} data-testid="th-category">
                <span className="flex items-center gap-1">Category <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead data-testid="th-erp">Source</TableHead>
              <TableHead data-testid="th-entities">Entities</TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("usageYtd")} data-testid="th-usage-ytd">
                <span className="flex items-center gap-1">Usage YTD <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("uomStatus")} data-testid="th-status">
                <span className="flex items-center gap-1">Status <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("lastUsed")} data-testid="th-last-used">
                <span className="flex items-center gap-1">Last Used <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={11} className="text-center py-8 text-muted-foreground">
                  No UOM conversion rules found matching your filters.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((rule) => (
                <TableRow
                  key={rule.id}
                  className="cursor-pointer"
                  onClick={() => navigate(`/master-data/uom-conversions/${rule.id}`)}
                  data-testid={`row-uom-${rule.id}`}
                >
                  <TableCell>
                    <span className="font-mono text-sm font-semibold" data-testid={`text-rule-id-${rule.id}`}>{rule.id}</span>
                  </TableCell>
                  <TableCell>
                    <div>
                      <span className="font-mono font-semibold text-sm">{rule.fromUOM}</span>
                      <p className="text-xs text-muted-foreground">{rule.fromUOMDescription}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <span className="font-mono font-semibold text-sm">{rule.toUOM}</span>
                      <p className="text-xs text-muted-foreground">{rule.toUOMDescription}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-sm">{rule.conversionFactor.toFixed(rule.conversionFactor % 1 === 0 ? 0 : 5)}</span>
                  </TableCell>
                  <TableCell>
                    <CategoryBadge category={rule.uomCategory} />
                  </TableCell>
                  <TableCell>
                    <ErpBadge erp={rule.erpSystemId} />
                  </TableCell>
                  <TableCell>
                    {(() => {
                      const codes = rule.entityAssignments.map(e => e.entityCode);
                      const display = codes.slice(0, 2).join(", ");
                      return (
                        <span className="text-sm text-muted-foreground">
                          {display}{codes.length > 2 ? ` +${codes.length - 2} more` : ""}
                        </span>
                      );
                    })()}
                  </TableCell>
                  <TableCell>
                    <div>
                      <span className="text-sm font-medium">{formatNumber(rule.usageYtd)}</span>
                      <p className="text-xs text-muted-foreground">{formatNumber(rule.matchingAppliedYtd)} matched</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={rule.uomStatus} />
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{rule.lastUsed ? formatDate(rule.lastUsed) : "—"}</span>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button size="icon" variant="ghost" data-testid={`button-actions-${rule.id}`}>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); navigate(`/master-data/uom-conversions/${rule.id}`); }} data-testid={`action-view-detail-${rule.id}`}>
                          <Eye className="h-4 w-4 mr-2" />
                          View Rule Detail
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span data-testid="text-results-count">Showing {filtered.length} of {totalRules} conversion rules</span>
      </div>
    </div>
  );
}
