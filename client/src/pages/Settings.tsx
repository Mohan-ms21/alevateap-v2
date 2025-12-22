import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import {
  Globe,
  FileText,
  Link2,
  Building2,
  Users,
  Database,
  ChevronRight,
  Sparkles,
  Settings2,
} from "lucide-react";

interface SettingsCategory {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  href: string;
  badge?: string;
  subItems?: string[];
}

const settingsCategories: SettingsCategory[] = [
  {
    id: "global",
    title: "Global Settings",
    description: "Configure autonomous level, AI behavior, and system-wide preferences",
    icon: Globe,
    href: "/settings/global",
    badge: "AI Agents",
    subItems: ["Autonomous Level", "AI Confidence Thresholds", "Processing Defaults"],
  },
  {
    id: "fields",
    title: "Field Settings",
    description: "Manage standard invoice fields and create custom fields",
    icon: FileText,
    href: "/settings/fields",
    subItems: ["Standard Fields", "Custom Fields", "Field Validation Rules"],
  },
  {
    id: "erp",
    title: "ERP Integration",
    description: "Connect and configure ERP system integrations",
    icon: Link2,
    href: "/settings/erp-integration",
    subItems: ["SAP", "Oracle", "Microsoft Dynamics", "API Configuration"],
  },
  {
    id: "entity",
    title: "Entity Management",
    description: "Manage company codes, business units, and organizational structure",
    icon: Building2,
    href: "/settings/entity-management",
    subItems: ["Company Codes", "Business Units", "Legal Entities"],
  },
  {
    id: "users",
    title: "User & Roles",
    description: "Manage users, roles, and access permissions",
    icon: Users,
    href: "/settings/users-roles",
    subItems: ["Users", "Roles", "Permissions", "Access Control"],
  },
  {
    id: "master-data",
    title: "Master Data",
    description: "Manage GL accounts, cost centers, profit centers, and more",
    icon: Database,
    href: "/settings/master-data",
    subItems: ["GL Accounts", "Cost Centers", "Profit Centers", "Order Numbers", "WBS Elements"],
  },
];

export default function Settings() {
  return (
    <div className="space-y-6" data-testid="page-settings">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-md bg-muted">
          <Settings2 className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold">Settings</h1>
          <p className="text-muted-foreground text-sm">Configure and manage your Alevate AP platform</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {settingsCategories.map((category) => (
          <Link key={category.id} href={category.href}>
            <Card className="p-5 h-full hover-elevate cursor-pointer group" data-testid={`settings-card-${category.id}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="p-2 rounded-md bg-muted group-hover:bg-accent transition-colors">
                  <category.icon className="h-5 w-5" />
                </div>
                {category.badge && (
                  <Badge variant="secondary" className="text-xs">
                    <Sparkles className="h-3 w-3 mr-1" />
                    {category.badge}
                  </Badge>
                )}
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{category.title}</h3>
                  <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2">{category.description}</p>
              </div>

              {category.subItems && (
                <div className="mt-4 pt-3 border-t">
                  <div className="flex flex-wrap gap-1.5">
                    {category.subItems.slice(0, 3).map((item) => (
                      <span key={item} className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">
                        {item}
                      </span>
                    ))}
                    {category.subItems.length > 3 && (
                      <span className="text-xs text-muted-foreground">
                        +{category.subItems.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )}
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
