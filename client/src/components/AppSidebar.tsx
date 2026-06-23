import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  FileText,
  CheckSquare,
  AlertTriangle,
  BarChart3,
  Settings,
  Sparkles,
  Package,
  ShoppingCart,
  Database,
  Cpu,
  Scale,
  GitBranch,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import serraLaLogoUrl from "@assets/image_1761264320691.png";
import { useRoleImpersonation, type ModuleKey } from "@/context/RoleImpersonationContext";

interface NavItem {
  title: string;
  url: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  count?: string;
  module: ModuleKey;
}

const mainMenuItems: NavItem[] = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard, badge: "Coming Soon", module: "dashboard" },
  { title: "Invoices", url: "/invoices", icon: FileText, module: "invoices" },
  { title: "Approvals", url: "/approvals", icon: CheckSquare, count: "7", module: "approvals" },
  { title: "Resolution Center", url: "/exceptions", icon: AlertTriangle, module: "resolution-center" },
  { title: "AI Insights", url: "/insights", icon: Sparkles, badge: "Coming Soon", module: "ai-insights" },
  { title: "Analytics", url: "/analytics", icon: BarChart3, module: "analytics" },
];

const masterDataItems: NavItem[] = [
  { title: "Suppliers", url: "/suppliers", icon: Package, module: "suppliers" },
  { title: "Purchase Orders", url: "/purchase-orders", icon: ShoppingCart, module: "purchase-orders" },
  { title: "Master Data", url: "/master-data", icon: Database, module: "master-data" },
];

const setupMenuItems: NavItem[] = [
  { title: "Business Rules", url: "/rules", icon: Scale, module: "business-rules" },
  { title: "Digital Workforce", url: "/agents", icon: Cpu, badge: "Beta", module: "digital-workforce" },
  { title: "Version History", url: "/version-history", icon: GitBranch, module: "settings" },
  { title: "Settings", url: "/settings", icon: Settings, module: "settings" },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { hasModule } = useRoleImpersonation();

  const isActive = (item: NavItem) => {
    if (item.url === "/") return location === "/";
    return location === item.url || location.startsWith(item.url + "/");
  };

  const renderGroup = (items: NavItem[]) => {
    const visible = items.filter((item) => hasModule(item.module));
    if (visible.length === 0) return null;

    return (
      <SidebarGroup>
        <SidebarGroupContent>
          <SidebarMenu>
            {visible.map((item) => (
              <SidebarMenuItem key={item.title}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive(item)}
                      data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, "-")}`}
                    >
                      <Link href={item.url}>
                        <item.icon className="h-4 w-4" />
                        <span className="flex items-center gap-2">
                          {item.title}
                          {item.badge && (
                            <Badge
                              variant="secondary"
                              className={`text-[10px] px-1.5 py-0 h-4 no-default-hover-elevate no-default-active-elevate group-data-[collapsible=icon]:hidden ${
                                item.badge === "Beta"
                                  ? "bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white border-0"
                                  : ""
                              }`}
                            >
                              {item.badge}
                            </Badge>
                          )}
                          {item.count && (
                            <Badge
                              variant="default"
                              className="text-[10px] no-default-hover-elevate no-default-active-elevate group-data-[collapsible=icon]:hidden"
                            >
                              {item.count}
                            </Badge>
                          )}
                        </span>
                      </Link>
                    </SidebarMenuButton>
                  </TooltipTrigger>
                  <TooltipContent side="right">{item.title}</TooltipContent>
                </Tooltip>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    );
  };

  return (
    <Sidebar collapsible="icon" data-testid="sidebar-main">
      <SidebarHeader className="p-3 border-b">
        <img
          src={serraLaLogoUrl}
          alt="Serrala"
          className="h-6 object-contain group-data-[collapsible=icon]:hidden"
        />
        <img
          src={serraLaLogoUrl}
          alt="Serrala"
          className="h-5 object-contain hidden group-data-[collapsible=icon]:block"
        />
      </SidebarHeader>
      <SidebarContent>
        {renderGroup(mainMenuItems)}
        {renderGroup(masterDataItems)}
        {renderGroup(setupMenuItems)}
      </SidebarContent>
    </Sidebar>
  );
}
