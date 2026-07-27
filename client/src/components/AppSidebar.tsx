import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarSeparator,
  useSidebar,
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
  Menu,
} from "lucide-react";

/** 9 filled-circle dots in a 3×3 grid — matches the Serrala reference design */
function NineDotsIcon({ className }: { className?: string }) {
  const dots = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      dots.push(
        <circle
          key={`${row}-${col}`}
          cx={4 + col * 8}
          cy={4 + row * 8}
          r={2.2}
          fill="currentColor"
        />
      );
    }
  }
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {dots}
    </svg>
  );
}
import { Link, useLocation } from "wouter";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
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
  { title: "Documents", url: "/invoices", icon: FileText, module: "invoices" },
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
];

const settingsItem: NavItem = {
  title: "Settings", url: "/settings", icon: Settings, module: "settings",
};

/** Ruby-red hamburger that toggles sidebar open/closed */
function NavToggle() {
  const { toggleSidebar } = useSidebar();
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          onClick={toggleSidebar}
          data-testid="button-sidebar-toggle"
          className="flex items-center gap-2 w-full rounded-md px-2 h-8 text-sm hover:bg-sidebar-accent/15 transition-colors group-data-[collapsible=icon]:w-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
        >
          <Menu
            className="h-[18px] w-[18px] shrink-0"
            style={{ color: "hsl(var(--sidebar-primary))" }}
          />
          <span className="truncate text-xs font-medium text-muted-foreground group-data-[collapsible=icon]:hidden">
            Collapse
          </span>
        </button>
      </TooltipTrigger>
      <TooltipContent side="right">Toggle sidebar</TooltipContent>
    </Tooltip>
  );
}

export function AppSidebar() {
  const [location] = useLocation();
  const { hasModule } = useRoleImpersonation();

  const isActive = (item: NavItem) => {
    if (item.url === "/") return location === "/";
    return location === item.url || location.startsWith(item.url + "/");
  };

  const renderItems = (items: NavItem[]) =>
    items
      .filter((item) => hasModule(item.module))
      .map((item) => (
        <SidebarMenuItem key={item.title}>
          <Tooltip>
            <TooltipTrigger asChild>
              <SidebarMenuButton
                asChild
                isActive={isActive(item)}
                data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <Link href={item.url}>
                  <item.icon className="h-4 w-4 shrink-0" />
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
      ));

  const renderGroup = (items: NavItem[]) => {
    const visible = items.filter((item) => hasModule(item.module));
    if (visible.length === 0) return null;
    return (
      <SidebarGroup>
        <SidebarGroupContent>
          <SidebarMenu>{renderItems(items)}</SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    );
  };

  return (
    <Sidebar collapsible="icon" data-testid="sidebar-main">
      {/* Header: 9-dot home + ruby-red toggle */}
      <SidebarHeader className="flex flex-col p-2 px-2 py-2 gap-1 border-b border-sidebar-border/60 border-t-[color:var(--muted-border)] border-r-[color:var(--muted-border)] border-b-[color:var(--muted-border)] border-l-[color:var(--muted-border)]">
        {/* 9-dot grid = Home button */}
        <SidebarMenu>
          <SidebarMenuItem>
            <Tooltip>
              <TooltipTrigger asChild>
                <SidebarMenuButton
                  asChild
                  isActive={location === "/"}
                  data-testid="nav-home"
                >
                  <Link href="/">
                    <NineDotsIcon className="h-4 w-4 shrink-0" />
                    <span>Home</span>
                  </Link>
                </SidebarMenuButton>
              </TooltipTrigger>
              <TooltipContent side="right">Home</TooltipContent>
            </Tooltip>
          </SidebarMenuItem>
        </SidebarMenu>

        {/* Ruby-red hamburger collapse/expand */}
        <NavToggle />
      </SidebarHeader>

      {/* Main nav */}
      <SidebarContent>
        {renderGroup(mainMenuItems)}
        <SidebarSeparator className="group-data-[collapsible=icon]:mx-1" />
        {renderGroup(masterDataItems)}
        <SidebarSeparator className="group-data-[collapsible=icon]:mx-1" />
        {renderGroup(setupMenuItems)}
      </SidebarContent>

      {/* Settings pinned to bottom */}
      {hasModule(settingsItem.module) && (
        <SidebarFooter className="px-2 py-3 border-t border-sidebar-border/60">
          <SidebarMenu>
            <SidebarMenuItem>
              <Tooltip>
                <TooltipTrigger asChild>
                  <SidebarMenuButton
                    asChild
                    isActive={isActive(settingsItem)}
                    data-testid="nav-settings"
                  >
                    <Link href={settingsItem.url}>
                      <Settings className="h-4 w-4 shrink-0" />
                      <span>Settings</span>
                    </Link>
                  </SidebarMenuButton>
                </TooltipTrigger>
                <TooltipContent side="right">Settings</TooltipContent>
              </Tooltip>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      )}
    </Sidebar>
  );
}
