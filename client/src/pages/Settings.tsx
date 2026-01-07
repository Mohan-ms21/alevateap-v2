import { useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
  Search,
  Bot,
  BookOpen,
} from "lucide-react";

interface SettingsCategory {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  href: string;
  badge?: string;
  subItems?: string[];
  keywords?: string[];
}

// Data Visualization & Tertiary color palette for sub-item tags
const tagColorPalettes: Record<string, { bg: string; text: string }> = {
  "global": { bg: "#e352b4", text: "#ffffff" },      // Magenta/Purple
  "business-rules": { bg: "#ffc600", text: "#1a1a1a" }, // Yellow
  "fields": { bg: "#04999a", text: "#ffffff" },      // Teal
  "entity": { bg: "#2e9b9b", text: "#ffffff" },      // Medium Teal
  "master-data": { bg: "#a7d6e1", text: "#1a1a1a" }, // Light Teal
  "erp": { bg: "#b647a7", text: "#ffffff" },         // Purple/Pink
  "self-service": { bg: "#1e4c4f", text: "#ffffff" }, // Dark Teal
  "users": { bg: "#948bb5", text: "#ffffff" },       // Purple/Gray
};

const settingsCategories: SettingsCategory[] = [
  {
    id: "global",
    title: "Global Settings",
    description: "Configure autonomous level, AI behavior, and system-wide preferences",
    icon: Globe,
    href: "/settings/global",
    badge: "AI Agents",
    subItems: ["Autonomous Level", "AI Confidence Thresholds", "Processing Defaults"],
    keywords: ["autonomous", "ai", "confidence", "threshold", "processing", "behavior", "system"],
  },
  {
    id: "business-rules",
    title: "Business Rules",
    description: "Create and manage automation rules for invoice processing",
    icon: BookOpen,
    href: "/rules",
    subItems: ["Routing Rules", "Approval Rules", "Validation Rules", "Auto-Coding Rules"],
    keywords: ["rules", "automation", "routing", "approval", "validation", "coding", "workflow"],
  },
  {
    id: "fields",
    title: "Field Settings",
    description: "Manage standard invoice fields and create custom fields",
    icon: FileText,
    href: "/settings/fields",
    subItems: ["Standard Fields", "Custom Fields", "Field Validation Rules"],
    keywords: ["field", "custom", "standard", "validation", "invoice", "data"],
  },
  {
    id: "entity",
    title: "Entity Management",
    description: "Manage company codes, business units, and organizational structure",
    icon: Building2,
    href: "/settings/entity-management",
    subItems: ["Company Codes", "Business Units", "Legal Entities"],
    keywords: ["company", "business", "unit", "entity", "organization", "structure", "code"],
  },
  {
    id: "master-data",
    title: "Master Data",
    description: "Manage GL accounts, cost centers, profit centers, and more",
    icon: Database,
    href: "/settings/master-data",
    subItems: ["GL Accounts", "Cost Centers", "Profit Centers", "Order Numbers", "WBS Elements"],
    keywords: ["gl", "account", "cost", "center", "profit", "order", "wbs", "master", "data"],
  },
  {
    id: "erp",
    title: "ERP Integration",
    description: "Connect and configure ERP system integrations",
    icon: Link2,
    href: "/settings/erp-integration",
    subItems: ["SAP", "Oracle", "Microsoft Dynamics", "API Configuration"],
    keywords: ["erp", "sap", "oracle", "dynamics", "integration", "api", "sync", "connection"],
  },
  {
    id: "self-service",
    title: "Self-Service Setup",
    description: "Guided onboarding wizard to configure your AP automation platform",
    icon: Bot,
    href: "/onboarding",
    badge: "Onboarding",
    subItems: ["Setup Wizard", "Quick Start", "Configuration Guide"],
    keywords: ["onboarding", "setup", "wizard", "start", "configure", "guide", "self-service"],
  },
  {
    id: "users",
    title: "User & Roles",
    description: "Manage users, roles, and access permissions",
    icon: Users,
    href: "/settings/users-roles",
    subItems: ["Users", "Roles", "Permissions", "Access Control"],
    keywords: ["user", "role", "permission", "access", "control", "invite", "team"],
  },
];

export default function Settings() {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredCategories = useMemo(() => {
    if (!searchTerm.trim()) return settingsCategories;
    
    const search = searchTerm.toLowerCase();
    return settingsCategories.filter((category) => {
      const matchesTitle = category.title.toLowerCase().includes(search);
      const matchesDescription = category.description.toLowerCase().includes(search);
      const matchesSubItems = category.subItems?.some(item => item.toLowerCase().includes(search));
      const matchesKeywords = category.keywords?.some(keyword => keyword.includes(search));
      return matchesTitle || matchesDescription || matchesSubItems || matchesKeywords;
    });
  }, [searchTerm]);

  return (
    <div className="space-y-6" data-testid="page-settings">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-muted">
            <Settings2 className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold">Settings</h1>
            <p className="text-muted-foreground text-sm">Configure and manage your Alevate AP platform</p>
          </div>
        </div>
        
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search settings..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
            data-testid="input-search-settings"
          />
        </div>
      </div>

      {filteredCategories.length === 0 ? (
        <div className="text-center py-12">
          <Search className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground">No settings found matching "{searchTerm}"</p>
          <p className="text-sm text-muted-foreground mt-1">Try a different search term</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCategories.map((category) => (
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
                      {category.subItems.slice(0, 3).map((item) => {
                        const colors = tagColorPalettes[category.id] || { bg: "#e5e7eb", text: "#374151" };
                        return (
                          <span 
                            key={item} 
                            className="text-xs px-2 py-0.5 rounded"
                            style={{ backgroundColor: colors.bg, color: colors.text }}
                          >
                            {item}
                          </span>
                        );
                      })}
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
      )}
    </div>
  );
}
