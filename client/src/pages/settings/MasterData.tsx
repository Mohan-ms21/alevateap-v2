import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import SettingsBreadcrumb from "@/components/SettingsBreadcrumb";
import {
  ChevronRight,
  Wallet,
  Building,
  TrendingUp,
  Hash,
  Network,
  Database,
  Receipt,
  Coins,
  CreditCard,
  Clock,
} from "lucide-react";

interface MasterDataCategory {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  href: string;
  count: number;
  lastSync?: string;
}

const masterDataCategories: MasterDataCategory[] = [
  {
    id: "gl-accounts",
    title: "GL Accounts",
    description: "General Ledger accounts for invoice posting",
    icon: Wallet,
    href: "/settings/master-data/gl-accounts",
    count: 1247,
    lastSync: "2 hours ago",
  },
  {
    id: "cost-centers",
    title: "Cost Centers",
    description: "Cost center allocations for expense tracking",
    icon: Building,
    href: "/settings/master-data/cost-centers",
    count: 342,
    lastSync: "2 hours ago",
  },
  {
    id: "profit-centers",
    title: "Profit Centers",
    description: "Profit center assignments for revenue tracking",
    icon: TrendingUp,
    href: "/settings/master-data/profit-centers",
    count: 156,
    lastSync: "2 hours ago",
  },
  {
    id: "internal-orders",
    title: "Internal Orders",
    description: "Internal order numbers for project tracking",
    icon: Hash,
    href: "/settings/master-data/internal-orders",
    count: 523,
    lastSync: "4 hours ago",
  },
  {
    id: "wbs-elements",
    title: "WBS Elements",
    description: "Work Breakdown Structure elements for projects",
    icon: Network,
    href: "/settings/master-data/wbs-elements",
    count: 891,
    lastSync: "4 hours ago",
  },
  {
    id: "tax-codes",
    title: "Tax Codes",
    description: "Standard and withholding tax codes for invoices",
    icon: Receipt,
    href: "/settings/master-data/tax-codes",
    count: 48,
    lastSync: "2 hours ago",
  },
  {
    id: "currencies",
    title: "Currencies",
    description: "Currency codes and exchange rate configurations",
    icon: Coins,
    href: "/settings/master-data/currencies",
    count: 32,
    lastSync: "1 hour ago",
  },
  {
    id: "payment-methods",
    title: "Payment Methods",
    description: "Available payment methods for supplier payments",
    icon: CreditCard,
    href: "/settings/master-data/payment-methods",
    count: 12,
    lastSync: "3 hours ago",
  },
  {
    id: "payment-terms",
    title: "Payment Terms",
    description: "Payment term configurations and discount conditions",
    icon: Clock,
    href: "/settings/master-data/payment-terms",
    count: 24,
    lastSync: "3 hours ago",
  },
];

export default function MasterData() {
  const totalRecords = masterDataCategories.reduce((sum, cat) => sum + cat.count, 0);

  return (
    <div className="space-y-6" data-testid="page-master-data">
      <SettingsBreadcrumb items={[{ label: "Master Data" }]} />

      <div className="flex items-center gap-3">
        <div className="p-2 rounded-md bg-muted">
          <Database className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold">Master Data</h1>
          <p className="text-muted-foreground text-sm">Manage GL accounts, cost centers, tax codes, currencies, and more</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Total Master Data Records</p>
          <p className="text-2xl font-bold mt-1" data-testid="metric-total-records">{totalRecords.toLocaleString()}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Data Categories</p>
          <p className="text-2xl font-bold mt-1">{masterDataCategories.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Last ERP Sync</p>
          <p className="text-2xl font-bold mt-1">1 hour ago</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {masterDataCategories.map((category) => (
          <Link key={category.id} href={category.href}>
            <Card className="p-5 h-full hover-elevate cursor-pointer group" data-testid={`card-${category.id}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="p-2 rounded-md bg-muted group-hover:bg-accent transition-colors">
                  <category.icon className="h-5 w-5" />
                </div>
                <Badge variant="secondary">{category.count.toLocaleString()} records</Badge>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{category.title}</h3>
                  <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
                </div>
                <p className="text-sm text-muted-foreground">{category.description}</p>
              </div>

              {category.lastSync && (
                <div className="mt-4 pt-3 border-t">
                  <p className="text-xs text-muted-foreground">
                    Last synced: {category.lastSync}
                  </p>
                </div>
              )}
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
