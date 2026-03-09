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
  Upload,
  RefreshCw,
  Globe,
  ChevronLeft,
  Plus,
  MoreHorizontal,
  ArrowUpDown,
  Wallet,
  AlertTriangle,
  Ban,
  Link2Off,
  CheckCircle2,
  Eye,
  Copy,
  ExternalLink,
} from "lucide-react";
import { glAccountsData, companyCodeScopes, formatNumber, formatDate, formatCurrencyValue } from "@/data/masterDataMockData";

type SortField = "accountNumber" | "description" | "accountType" | "status" | "lastUsedDate";
type SortDir = "asc" | "desc";

function StatusBadge({ status }: { status: string }) {
  if (status === "active") {
    return <Badge variant="secondary" className="bg-[#DCFCE7] text-[#16A34A] border-0 no-default-hover-elevate no-default-active-elevate">Active</Badge>;
  }
  if (status === "blocked") {
    return <Badge variant="secondary" className="bg-[#FEE2E2] text-[#E53935] border-0 no-default-hover-elevate no-default-active-elevate">Blocked</Badge>;
  }
  return <Badge variant="secondary" className="bg-[#F3F4F6] text-[#6B7280] border-0 no-default-hover-elevate no-default-active-elevate">Inactive</Badge>;
}

function AccountTypeBadge({ type }: { type: string }) {
  if (type === "P&L") {
    return <Badge variant="secondary" className="bg-[#DBEAFE] text-[#1D4ED8] border-0 no-default-hover-elevate no-default-active-elevate">P&L</Badge>;
  }
  if (type === "Balance Sheet") {
    return <Badge variant="secondary" className="bg-[#D1FAE5] text-[#059669] border-0 no-default-hover-elevate no-default-active-elevate">Balance Sheet</Badge>;
  }
  return <Badge variant="secondary" className="bg-[#F3F4F6] text-[#6B7280] border-0 no-default-hover-elevate no-default-active-elevate">{type}</Badge>;
}

export default function GLAccountsList() {
  const [, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [scope, setScope] = useState("all");
  const [quickView, setQuickView] = useState("all");
  const [sortField, setSortField] = useState<SortField>("accountNumber");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const filteredAccounts = useMemo(() => {
    let accounts = [...glAccountsData];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      accounts = accounts.filter(
        a => a.accountNumber.includes(term) || a.description.toLowerCase().includes(term)
      );
    }

    if (scope !== "all") {
      accounts = accounts.filter(a => a.companyCodes.includes(scope));
    }

    if (quickView === "blocked") {
      accounts = accounts.filter(a => a.status === "blocked");
    } else if (quickView === "unmapped") {
      accounts = accounts.filter(a => !a.alevateMapping);
    } else if (quickView === "pl") {
      accounts = accounts.filter(a => a.accountType === "P&L");
    } else if (quickView === "bs") {
      accounts = accounts.filter(a => a.accountType === "Balance Sheet");
    }

    accounts.sort((a, b) => {
      let cmp = 0;
      if (sortField === "accountNumber") cmp = a.accountNumber.localeCompare(b.accountNumber);
      else if (sortField === "description") cmp = a.description.localeCompare(b.description);
      else if (sortField === "accountType") cmp = a.accountType.localeCompare(b.accountType);
      else if (sortField === "status") cmp = a.status.localeCompare(b.status);
      else if (sortField === "lastUsedDate") cmp = a.lastUsedDate.localeCompare(b.lastUsedDate);
      return sortDir === "asc" ? cmp : -cmp;
    });

    return accounts;
  }, [searchTerm, scope, quickView, sortField, sortDir]);

  const totalAccounts = glAccountsData.length;
  const plAccounts = glAccountsData.filter(a => a.accountType === "P&L").length;
  const blockedAccounts = glAccountsData.filter(a => a.status === "blocked").length;
  const budgetOverruns = glAccountsData.filter(a => a.budgetAmount !== null && a.budgetConsumed !== null && a.budgetConsumed > a.budgetAmount).length;

  const kpis = [
    { label: "Total Accounts", value: formatNumber(totalAccounts), sublabel: "From ERP", icon: Wallet, color: "text-foreground" },
    { label: "P&L Accounts", value: formatNumber(plAccounts), sublabel: "Expense tracking", icon: Wallet, color: "text-foreground" },
    { label: "Blocked Accounts", value: formatNumber(blockedAccounts), sublabel: "Require review", icon: Ban, color: blockedAccounts > 0 ? "text-[#E53935]" : "text-[#16A34A]" },
    { label: "Budget Overruns", value: budgetOverruns > 0 ? formatNumber(budgetOverruns) : "0", sublabel: budgetOverruns > 0 ? `${budgetOverruns} over budget` : "None detected", icon: AlertTriangle, color: budgetOverruns > 0 ? "text-[#E53935]" : "text-[#16A34A]" },
  ];

  return (
    <div className="space-y-6" data-testid="page-gl-accounts-list">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/master-data" className="transition-colors flex items-center gap-1" data-testid="link-breadcrumb-master-data">
          <ChevronLeft className="h-3.5 w-3.5" />
          Master Data
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium">GL Accounts</span>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-muted">
            <Wallet className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold" data-testid="text-page-title">GL Accounts</h1>
            <p className="text-muted-foreground text-sm">General Ledger accounts for invoice posting</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-[#16A34A]" />
            Last synced: Today, 09:12 AM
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
            Request New Account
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
            placeholder="Search by account number or description..."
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
            <SelectItem value="all">All Accounts</SelectItem>
            <SelectItem value="pl">P&L Only</SelectItem>
            <SelectItem value="bs">Balance Sheet Only</SelectItem>
            <SelectItem value="blocked">Blocked Only</SelectItem>
            <SelectItem value="unmapped">Unmapped Only</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("accountNumber")} data-testid="th-account-number">
                <span className="flex items-center gap-1">Account Number <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("description")} data-testid="th-description">
                <span className="flex items-center gap-1">Description <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("accountType")} data-testid="th-account-type">
                <span className="flex items-center gap-1">Type <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead>Entity Codes</TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("status")} data-testid="th-status">
                <span className="flex items-center gap-1">Status <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead data-testid="th-budget">Budget</TableHead>
              <TableHead data-testid="th-consumed">Consumed</TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("lastUsedDate")} data-testid="th-last-used">
                <span className="flex items-center gap-1">Last Used <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAccounts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                  No accounts found matching your filters.
                </TableCell>
              </TableRow>
            ) : (
              filteredAccounts.map((account) => (
                <TableRow
                  key={account.id}
                  className="cursor-pointer"
                  onClick={() => navigate(`/master-data/gl-accounts/${account.id}`)}
                  data-testid={`row-account-${account.id}`}
                >
                  <TableCell>
                    <span className="font-mono font-semibold text-sm" data-testid={`text-account-number-${account.id}`}>{account.accountNumber}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{account.description}</span>
                  </TableCell>
                  <TableCell>
                    <AccountTypeBadge type={account.accountType} />
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{account.companyCodes.join(", ")}</span>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={account.status} />
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">
                      {account.budgetAmount !== null ? formatCurrencyValue(account.budgetAmount) : "\u2014"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">
                      {account.budgetConsumed !== null ? formatCurrencyValue(account.budgetConsumed) : "\u2014"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{formatDate(account.lastUsedDate)}</span>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button size="icon" variant="ghost" data-testid={`button-actions-${account.id}`}>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); navigate(`/master-data/gl-accounts/${account.id}`); }}>
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                          <Copy className="h-4 w-4 mr-2" />
                          Copy Account Number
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
        <span data-testid="text-results-count">Showing {filteredAccounts.length} of {totalAccounts} accounts</span>
      </div>
    </div>
  );
}
