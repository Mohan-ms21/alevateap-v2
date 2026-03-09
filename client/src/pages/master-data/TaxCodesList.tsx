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
  Plus,
  MoreHorizontal,
  ArrowUpDown,
  Receipt,
  AlertTriangle,
  Ban,
  CheckCircle2,
  Eye,
  Copy,
  ExternalLink,
  XCircle,
} from "lucide-react";
import { taxCodesData, companyCodeScopes, formatNumber, formatDate } from "@/data/masterDataMockData";

type SortField = "code" | "description" | "taxRate" | "taxType" | "jurisdiction" | "status";
type SortDir = "asc" | "desc";

function StatusBadge({ status }: { status: string }) {
  if (status === "active") {
    return <Badge variant="secondary" className="bg-[#DCFCE7] text-[#16A34A] border-0 no-default-hover-elevate no-default-active-elevate">Active</Badge>;
  }
  if (status === "expired") {
    return <Badge variant="secondary" className="bg-[#FEF3C7] text-[#F59E0B] border-0 no-default-hover-elevate no-default-active-elevate">Expired</Badge>;
  }
  return <Badge variant="secondary" className="bg-[#F3F4F6] text-[#6B7280] border-0 no-default-hover-elevate no-default-active-elevate">Inactive</Badge>;
}

function TaxTypeBadge({ type }: { type: string }) {
  if (type === "WHT") {
    return <Badge variant="secondary" className="bg-[#FCE7F3] text-[#BE185D] border-0 no-default-hover-elevate no-default-active-elevate">WHT</Badge>;
  }
  if (type === "Output") {
    return <Badge variant="secondary" className="bg-[#E0E7FF] text-[#4F46E5] border-0 no-default-hover-elevate no-default-active-elevate">Output</Badge>;
  }
  return <Badge variant="secondary" className="bg-[#DBEAFE] text-[#1D4ED8] border-0 no-default-hover-elevate no-default-active-elevate">Input</Badge>;
}

export default function TaxCodesList() {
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

  const filteredCodes = useMemo(() => {
    let codes = [...taxCodesData];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      codes = codes.filter(
        c => c.code.toLowerCase().includes(term) || c.description.toLowerCase().includes(term)
      );
    }

    if (scope !== "all") {
      codes = codes.filter(c => c.companyCodes.includes(scope));
    }

    if (quickView === "standard") {
      codes = codes.filter(c => c.taxType === "Input" || c.taxType === "Output");
    } else if (quickView === "wht") {
      codes = codes.filter(c => c.taxType === "WHT");
    } else if (quickView === "expired") {
      codes = codes.filter(c => c.status === "expired");
    } else if (quickView === "input") {
      codes = codes.filter(c => c.taxType === "Input");
    } else if (quickView === "output") {
      codes = codes.filter(c => c.taxType === "Output");
    }

    codes.sort((a, b) => {
      let cmp = 0;
      if (sortField === "code") cmp = a.code.localeCompare(b.code);
      else if (sortField === "description") cmp = a.description.localeCompare(b.description);
      else if (sortField === "taxRate") cmp = a.taxRate - b.taxRate;
      else if (sortField === "taxType") cmp = a.taxType.localeCompare(b.taxType);
      else if (sortField === "jurisdiction") cmp = a.jurisdiction.localeCompare(b.jurisdiction);
      else if (sortField === "status") cmp = a.status.localeCompare(b.status);
      return sortDir === "asc" ? cmp : -cmp;
    });

    return codes;
  }, [searchTerm, scope, quickView, sortField, sortDir]);

  const totalCodes = taxCodesData.length;
  const standardRateCodes = taxCodesData.filter(c => (c.taxType === "Input" || c.taxType === "Output") && c.taxRate > 0).length;
  const whtCodes = taxCodesData.filter(c => c.taxType === "WHT").length;
  const expiredCodes = taxCodesData.filter(c => c.status === "expired").length;

  const kpis = [
    { label: "Total Tax Codes", value: formatNumber(totalCodes), sublabel: "From ERP", icon: Receipt, color: "text-foreground" },
    { label: "Standard Rates", value: formatNumber(standardRateCodes), sublabel: "Input + Output", icon: Receipt, color: "text-foreground" },
    { label: "WHT Codes", value: formatNumber(whtCodes), sublabel: "Withholding tax", icon: Receipt, color: whtCodes > 0 ? "text-[#7C3AED]" : "text-foreground" },
    { label: "Expired Codes", value: formatNumber(expiredCodes), sublabel: "Require cleanup", icon: XCircle, color: expiredCodes > 0 ? "text-[#E53935]" : "text-[#16A34A]" },
  ];

  return (
    <div className="space-y-6" data-testid="page-tax-codes-list">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/master-data" className="transition-colors flex items-center gap-1" data-testid="link-breadcrumb-master-data">
          <ChevronLeft className="h-3.5 w-3.5" />
          Master Data
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium">Tax Codes</span>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-muted">
            <Receipt className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold" data-testid="text-page-title">Tax Codes</h1>
            <p className="text-muted-foreground text-sm">Standard and withholding tax codes for invoices</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-[#16A34A]" />
            Last synced: Today, 09:10 AM
          </span>
          <Button variant="outline" data-testid="button-sync-erp">
            <RefreshCw className="h-4 w-4 mr-1.5" />
            Sync from ERP
          </Button>
          <Button variant="outline" data-testid="button-export">
            <Download className="h-4 w-4 mr-1.5" />
            Export
          </Button>
          <Button data-testid="button-request-new">
            <Plus className="h-4 w-4 mr-1.5" />
            Request New Code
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
            placeholder="Search by tax code or description..."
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
            <SelectItem value="all">All Codes</SelectItem>
            <SelectItem value="standard">Standard Rate</SelectItem>
            <SelectItem value="input">Input Tax Only</SelectItem>
            <SelectItem value="output">Output Tax Only</SelectItem>
            <SelectItem value="wht">WHT Only</SelectItem>
            <SelectItem value="expired">Expired Only</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("code")} data-testid="th-code">
                <span className="flex items-center gap-1">Tax Code <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("description")} data-testid="th-description">
                <span className="flex items-center gap-1">Description <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("taxRate")} data-testid="th-rate">
                <span className="flex items-center gap-1">Rate % <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("taxType")} data-testid="th-type">
                <span className="flex items-center gap-1">Tax Type <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead data-testid="th-wht-type">
                <span className="flex items-center gap-1">WHT Type</span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("jurisdiction")} data-testid="th-jurisdiction">
                <span className="flex items-center gap-1">Jurisdiction <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead>GL Account</TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("status")} data-testid="th-status">
                <span className="flex items-center gap-1">Status <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCodes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                  No tax codes found matching your filters.
                </TableCell>
              </TableRow>
            ) : (
              filteredCodes.map((tc) => (
                <TableRow
                  key={tc.id}
                  className="cursor-pointer"
                  onClick={() => navigate(`/master-data/tax-codes/${tc.id}`)}
                  data-testid={`row-tax-code-${tc.id}`}
                >
                  <TableCell>
                    <span className="font-mono font-semibold text-sm" data-testid={`text-code-${tc.id}`}>{tc.code}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{tc.description}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm font-medium">{tc.taxRate}%</span>
                  </TableCell>
                  <TableCell>
                    <TaxTypeBadge type={tc.taxType} />
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{tc.taxType === "WHT" && tc.whtType ? tc.whtType : "—"}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{tc.jurisdiction}</span>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-sm text-muted-foreground">{tc.glAccount}</span>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={tc.status} />
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button size="icon" variant="ghost" data-testid={`button-actions-${tc.id}`}>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); navigate(`/master-data/tax-codes/${tc.id}`); }}>
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                          <Copy className="h-4 w-4 mr-2" />
                          Copy Tax Code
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
        <span data-testid="text-results-count">Showing {filteredCodes.length} of {totalCodes} tax codes</span>
      </div>
    </div>
  );
}
