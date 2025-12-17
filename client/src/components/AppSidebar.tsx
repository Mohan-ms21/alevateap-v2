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
  Users,
  BookOpen,
  Bot,
  Package,
  ShoppingCart,
  DollarSign,
  Receipt,
  Workflow
} from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import serraLaLogoUrl from "@assets/image_1761264320691.png";

const mainMenuItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Invoices", url: "/invoices", icon: FileText },
  { title: "Approvals", url: "/approvals", icon: CheckSquare },
  { title: "Exceptions", url: "/exceptions", icon: AlertTriangle },
  { title: "AI Insights", url: "/insights", icon: Sparkles },
  { title: "Analytics", url: "/analytics", icon: BarChart3 },
];

const masterDataItems = [
  { title: "Suppliers", url: "/suppliers", icon: Package },
  { title: "Purchase Orders", url: "/purchase-orders", icon: ShoppingCart },
  { title: "Chart of Accounts", url: "/chart-of-accounts", icon: DollarSign },
  { title: "Tax Codes", url: "/tax-codes", icon: Receipt },
];

const setupMenuItems = [
  { title: "Self-Service Setup", url: "/onboarding", icon: Bot },
  { title: "Agent Studio", url: "/agents", icon: Workflow },
  { title: "Business Rules", url: "/rules", icon: BookOpen },
  { title: "Users & Roles", url: "/users", icon: Users },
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
              {masterDataItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <SidebarMenuButton asChild isActive={location === item.url} data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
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
      </SidebarContent>
    </Sidebar>
  );
}
