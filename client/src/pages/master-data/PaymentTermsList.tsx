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
  Globe,
  ChevronLeft,
  MoreHorizontal,
  ArrowUpDown,
  Clock,
  CheckCircle2,
  Eye,
  Copy,
  ExternalLink,
  Percent,
  CalendarDays,
} from "lucide-react";
import { paymentTermsData, companyCodeScopes, formatNumber, formatCurrencyValue } from "@/data/masterDataMockData";

type SortField = "code" | "description" | "netDays" | "discountPercent" | "usageYTD" | "status";
type SortDir = "asc" | "desc";

function StatusBadge({ status }: { status: string }) {
  if (status === "active") {
    return <Badge variant="secondary" className="bg-[#DCFCE7] text-[#16A34A] border-0 no-default-hover-elevate no-default-active-elevate">Active</Badge>;
  }
  return <Badge variant="secondary" className="bg-[#F3F4F6] text-[#6B7280] border-0 no-default-hover-elevate no-default-active-elevate">Inactive</Badge>;
}

export default function PaymentTermsList() {
  const [, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [scope, setScope] = useState("all");
  const [quickView, setQuickView] = useState("all");
  const [sortField, setSortField] = useState<SortField>("code");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const filteredTerms = useMemo(() => {
    let terms = [...paymentTermsData];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      terms = terms.filter(
        t => t.code.toLowerCase().includes(term) || t.description.toLowerCase().includes(term)
      );
    }

    if (scope !== "all") {
      terms = terms.filter(t => t.companyCodes.includes(scope));
    }

    if (quickView === "active") {
      terms = terms.filter(t => t.status === "active");
    } else if (quickView === "inactive") {
      terms = terms.filter(t => t.status === "inactive");
    } else if (quickView === "with-discount") {
      terms = terms.filter(t => t.discountPercent > 0);
    }

    terms.sort((a, b) => {
      let cmp = 0;
      if (sortField === "code") cmp = a.code.localeCompare(b.code);
      else if (sortField === "description") cmp = a.description.localeCompare(b.description);
      else if (sortField === "netDays") cmp = a.netDays - b.netDays;
      else if (sortField === "discountPercent") cmp = a.discountPercent - b.discountPercent;
      else if (sortField === "usageYTD") cmp = a.usageYTD - b.usageYTD;
      else if (sortField === "status") cmp = a.status.localeCompare(b.status);
      return sortDir === "asc" ? cmp : -cmp;
    });

    return terms;
  }, [searchTerm, scope, quickView, sortField, sortDir]);

  const totalTerms = paymentTermsData.length;
  const activeTerms = paymentTermsData.filter(t => t.status === "active").length;
  const withDiscounts = paymentTermsData.filter(t => t.discountPercent > 0).length;
  const avgNetDays = Math.round(paymentTermsData.filter(t => t.status === "active").reduce((sum, t) => sum + t.netDays, 0) / activeTerms);

  const kpis = [
    { label: "Total Terms", value: formatNumber(totalTerms), sublabel: "From ERP", icon: Clock, color: "text-foreground" },
    { label: "Active Terms", value: formatNumber(activeTerms), sublabel: "In use", icon: CheckCircle2, color: "text-foreground" },
    { label: "With Discounts", value: formatNumber(withDiscounts), sublabel: "Early payment", icon: Percent, color: withDiscounts > 0 ? "text-[#7C3AED]" : "text-foreground" },
    { label: "Avg Net Days", value: `${avgNetDays}`, sublabel: "Weighted average", icon: CalendarDays, color: "text-foreground" },
  ];

  return (
    <div className="space-y-6" data-testid="page-payment-terms-list">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/master-data" className="transition-colors flex items-center gap-1" data-testid="link-breadcrumb-master-data">
          <ChevronLeft className="h-3.5 w-3.5" />
          Master Data
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium">Payment Terms</span>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-muted">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold" data-testid="text-page-title">Payment Terms</h1>
            <p className="text-muted-foreground text-sm">Payment term configurations and discount conditions</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-[#16A34A]" />
            Last synced: Today, 07:30 AM
          </span>
          <Button variant="outline" data-testid="button-sync-erp">
            <RefreshCw className="h-4 w-4 mr-1.5" />
            Sync from ERP
          </Button>
          <Button variant="outline" data-testid="button-export">
            <Download className="h-4 w-4 mr-1.5" />
            Export
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="p-4" data-testid={`kpi-${kpi.label.toLowerCase().replace(/\s+/g, '-')}`}>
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
            placeholder="Search by term code or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
            data-testid="input-search"
          />
        </div>
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-muted-foreground" />
          <Select value={scope} onValueChange={setScope}>
            <SelectTrigger className="w-[200px]" data-testid="select-scope">
              <SelectValue placeholder="All Entity Codes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Entity Codes</SelectItem>
              {companyCodeScopes.map(c => (
                <SelectItem key={c.code} value={c.code}>{c.code} - {c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Select value={quickView} onValueChange={setQuickView}>
          <SelectTrigger className="w-[180px]" data-testid="select-quick-view">
            <SelectValue placeholder="Quick View" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Terms</SelectItem>
            <SelectItem value="active">Active Only</SelectItem>
            <SelectItem value="inactive">Inactive Only</SelectItem>
            <SelectItem value="with-discount">With Discounts</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("code")} data-testid="th-code">
                <span className="flex items-center gap-1">Term Code <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("description")} data-testid="th-description">
                <span className="flex items-center gap-1">Description <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("netDays")} data-testid="th-net-days">
                <span className="flex items-center gap-1">Net Days <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("discountPercent")} data-testid="th-discount">
                <span className="flex items-center gap-1">Discount % <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead>Discount Days</TableHead>
              <TableHead>Baseline Date</TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("usageYTD")} data-testid="th-usage">
                <span className="flex items-center gap-1">Usage YTD <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead>Source</TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("status")} data-testid="th-status">
                <span className="flex items-center gap-1">Status <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredTerms.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                  No payment terms found matching your filters.
                </TableCell>
              </TableRow>
            ) : (
              filteredTerms.map((term) => (
                <TableRow
                  key={term.id}
                  className="cursor-pointer"
                  onClick={() => navigate(`/master-data/payment-terms/${term.id}`)}
                  data-testid={`row-term-${term.id}`}
                >
                  <TableCell>
                    <span className="font-mono font-semibold text-sm" data-testid={`text-term-code-${term.id}`}>{term.code}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{term.description}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm font-medium">{term.netDays}</span>
                  </TableCell>
                  <TableCell>
                    {term.discountPercent > 0 ? (
                      <span className="text-sm font-medium text-[#7C3AED]">{term.discountPercent}%</span>
                    ) : (
                      <span className="text-sm text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {term.discountDays > 0 ? (
                      <span className="text-sm">{term.discountDays}</span>
                    ) : (
                      <span className="text-sm text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{term.baselineDate}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{formatNumber(term.usageYTD)}</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="bg-[#DBEAFE] text-[#1D4ED8] border-0 text-[10px] no-default-hover-elevate no-default-active-elevate">SAP</Badge>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={term.status} />
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button size="icon" variant="ghost" data-testid={`button-actions-${term.id}`}>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); navigate(`/master-data/payment-terms/${term.id}`); }}>
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                          <Copy className="h-4 w-4 mr-2" />
                          Copy Term Code
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                          <ExternalLink className="h-4 w-4 mr-2" />
                          View in ERP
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
        <span data-testid="text-results-count">Showing {filteredTerms.length} of {totalTerms} payment terms</span>
      </div>
    </div>
  );
}