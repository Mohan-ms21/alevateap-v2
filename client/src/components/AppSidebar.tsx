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
  Scale
} from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import serraLaLogoUrl from "@assets/image_1761264320691.png";

const mainMenuItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard, badge: "Coming Soon" },
  { title: "Invoices", url: "/invoices", icon: FileText },
  { title: "Approvals", url: "/approvals", icon: CheckSquare, count: "7" },
  { title: "Resolution Center", url: "/exceptions", icon: AlertTriangle },
  { title: "AI Insights", url: "/insights", icon: Sparkles, badge: "Coming Soon" },
  { title: "Analytics", url: "/analytics", icon: BarChart3 },
];

const masterDataItems = [
  { title: "Suppliers", url: "/suppliers", icon: Package },
  { title: "Purchase Orders", url: "/purchase-orders", icon: ShoppingCart },
  { title: "Master Data", url: "/master-data", icon: Database },
];

const setupMenuItems = [
  { title: "Business Rules", url: "/rules", icon: Scale },
  { title: "Digital Workforce", url: "/agents", icon: Cpu, badge: "Beta" },
  { title: "Settings", url: "/settings", icon: Settings },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar collapsible="icon" data-testid="sidebar-main">
      <SidebarHeader className="p-3 border-b">
        <img src={serraLaLogoUrl} alt="Serrala" className="h-6 object-contain group-data-[collapsible=icon]:hidden" />
        <img src={serraLaLogoUrl} alt="Serrala" className="h-5 object-contain hidden group-data-[collapsible=icon]:block" />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <SidebarMenuButton asChild isActive={location === item.url} data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
                        <Link href={item.url}>
                          <item.icon />
                          <span className="flex items-center gap-2">
                            {item.title}
                            {item.badge && (
                              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 group-data-[collapsible=icon]:hidden">
                                {item.badge}
                              </Badge>
                            )}
                            {"count" in item && item.count && (
                              <Badge variant="default" className="text-[10px] group-data-[collapsible=icon]:hidden">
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
        
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {masterDataItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <SidebarMenuButton asChild isActive={item.url === "/master-data" ? location.startsWith("/master-data") : location === item.url || location.startsWith(item.url + "/")} data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
                        <Link href={item.url}>
                          <item.icon />
                          <span>{item.title}</span>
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

        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {setupMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <SidebarMenuButton asChild isActive={location === item.url} data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
                        <Link href={item.url}>
                          <item.icon />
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
      </SidebarContent>
    </Sidebar>
  );
}
