import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Bell, User, Settings, LogOut, Moon, Sun,
  ChevronDown, Check, AlertTriangle, GitBranch, Star,
} from "lucide-react";
import serraLaLogoUrl from "@assets/Logo-Serrala-Vertical-Ruby-4c_1785195812346.jpg";
import { useState } from "react";
import { useLocation } from "wouter";
import { HelpButton } from "@/components/GuideManager";
import { useRoleImpersonation, ALL_ROLES, type SystemRole } from "@/context/RoleImpersonationContext";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";

import Logo_Serrala_Vertical_Ruby_4c from "@assets/Logo-Serrala-Vertical-Ruby-4c.jpg";

interface TopNavProps {
  notificationCount?: number;
}

const ROLE_COLORS: Record<SystemRole, string> = {
  Admin: "#FA1468",
  "AP Manager": "#1F84FF",
  "AP Specialist": "#0ea5e9",
  Approver: "#8b5cf6",
  Buyer: "#f59e0b",
  Requisitioner: "#22c55e",
  "MDM Specialist": "#06b6d4",
};


export default function TopNav({ notificationCount = 3 }: TopNavProps) {
  const [darkMode, setDarkMode] = useState(false);
  const [, navigate] = useLocation();
  const { currentRole, currentUser, setRole, scopeLabel, erpLabel } = useRoleImpersonation();
  const { toast } = useToast();

  const handleThemeToggle = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle("dark");
  };

  const handleRoleChange = (role: SystemRole) => {
    if (role === currentRole) return;
    setRole(role);
    toast({
      title: `Now viewing as ${role}`,
      description: `Switched to ${role} — permissions and navigation updated.`,
      duration: 3000,
    });
  };

  const roleColor = ROLE_COLORS[currentRole];

  const { data: registry } = useQuery<{
    currentDevReference: string | null;
    versions: Array<{ versionId: string; versionName: string; status: string }>;
  }>({
    queryKey: ["/api/prototype-versions"],
    staleTime: 60_000,
  });

  const currentRef = registry?.currentDevReference ?? null;
  const refVersion = currentRef
    ? registry?.versions.find((v) => v.versionId === currentRef)
    : null;

  return (
    <header className="flex items-center justify-between gap-2 px-3 py-[2px] border-b bg-background" data-testid="header-main">
      {/* Left: Serrala logo */}
      <div className="flex items-center">
        <img src={Logo_Serrala_Vertical_Ruby_4c} alt="Serrala" className="h-[33px] object-contain" />
      </div>
      {/* Right: Controls */}
      <div className="flex items-center gap-2">

        {/* ── Working prototype indicator ── */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              className="flex items-center gap-1.5 border rounded-md px-2.5 py-1 bg-muted/40 text-xs hover-elevate"
              onClick={() => navigate("/version-history")}
              data-testid="button-working-prototype"
            >
              <GitBranch className="h-3.5 w-3.5 text-violet-500 dark:text-violet-400" />
              <span className="font-semibold text-violet-700 dark:text-violet-300 hidden sm:inline">Working prototype</span>
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs max-w-xs">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5">
                <GitBranch className="h-3.5 w-3.5 text-violet-500 flex-shrink-0" />
                <span className="font-semibold text-violet-700 dark:text-violet-300">Working prototype</span>
                <span className="inline-flex items-center px-1.5 py-0 rounded border border-violet-300 text-violet-600 dark:border-violet-700 dark:text-violet-400 text-[10px] font-medium">Internal</span>
              </div>
              {refVersion ? (
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Star className="h-3 w-3 text-emerald-500 flex-shrink-0" />
                  <span>Dev reference: <span className="font-medium text-foreground">{refVersion.versionId}</span> · {refVersion.versionName}</span>
                </div>
              ) : (
                <span className="text-muted-foreground/70">No dev reference set</span>
              )}
            </div>
          </TooltipContent>
        </Tooltip>

        {/* ── Role Impersonation Dropdown ── */}
        <div className="flex items-center gap-1.5 border rounded-md px-2.5 py-1 bg-muted/40">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="flex items-center gap-1.5 text-xs focus:outline-none hover-elevate rounded-sm px-0.5"
                data-testid="button-role-impersonation"
              >
                <span className="text-muted-foreground hidden sm:inline">Viewing as:</span>
                <span
                  className="font-semibold"
                  style={{ color: roleColor }}
                >
                  {currentRole}
                </span>
                <ChevronDown className="h-3 w-3 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52" data-testid="dropdown-role-list">
              <DropdownMenuLabel className="text-xs text-muted-foreground font-normal">
                Prototype role simulation
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {ALL_ROLES.map((role) => (
                <DropdownMenuItem
                  key={role}
                  onClick={() => handleRoleChange(role)}
                  className="flex items-center justify-between"
                  data-testid={`role-option-${role.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: ROLE_COLORS[role] }}
                    />
                    <span className="text-sm">{role}</span>
                  </div>
                  {currentRole === role && (
                    <Check className="h-3.5 w-3.5 text-primary" />
                  )}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <div className="px-2 py-1.5 text-[10px] text-muted-foreground">
                <p className="font-medium mb-0.5">Scope: {scopeLabel}</p>
                <p>ERP: {erpLabel}</p>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          <Tooltip>
            <TooltipTrigger asChild>
              <span className="flex items-center">
                <Badge
                  variant="outline"
                  className="text-[10px] px-1.5 h-5 border-amber-400 text-amber-600 dark:text-amber-400 gap-1 cursor-default no-default-hover-elevate no-default-active-elevate"
                >
                  <AlertTriangle className="h-2.5 w-2.5" />
                  Prototype
                </Badge>
              </span>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="max-w-xs text-xs">
              Prototype only. In production, access is enforced through authentication, authorization, SSO, RBAC, entity scope, and DoA policies.
            </TooltipContent>
          </Tooltip>
        </div>

        <HelpButton />

        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={handleThemeToggle}
          data-testid="button-theme-toggle"
        >
          {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>

        <Button variant="ghost" size="icon" className="h-7 w-7 relative" data-testid="button-notifications">
          <Bell className="h-4 w-4" />
          {notificationCount > 0 && (
            <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs">
              {notificationCount}
            </Badge>
          )}
        </Button>

        {/* User menu — shows current impersonated user */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="gap-2 hover-elevate h-8 px-2" data-testid="button-user-menu">
              <Avatar className="h-6 w-6">
                <AvatarFallback
                  className="text-white text-xs font-semibold"
                  style={{ backgroundColor: roleColor }}
                >
                  {currentUser.initials}
                </AvatarFallback>
              </Avatar>
              <div className="hidden md:block text-left">
                <p className="text-xs font-medium">{currentUser.name}</p>
                <p className="text-xs text-muted-foreground">{currentUser.email}</p>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel>
              <div className="flex flex-col gap-0.5">
                <p className="font-medium text-sm">{currentUser.name}</p>
                <p className="text-xs text-muted-foreground font-normal">{currentUser.email}</p>
                <div className="flex items-center gap-1 mt-1">
                  <Badge
                    variant="secondary"
                    className="text-[10px] px-1.5 h-4 no-default-hover-elevate no-default-active-elevate"
                    style={{ backgroundColor: `${roleColor}22`, color: roleColor }}
                  >
                    {currentRole}
                  </Badge>
                  <span className="text-[10px] text-muted-foreground">{currentUser.department}</span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="px-2 py-1.5 text-[10px] text-muted-foreground">
              <p>Scope: {scopeLabel}</p>
              <p>ERP: {erpLabel}</p>
              {currentUser.doaLimit && <p>DoA Limit: ${currentUser.doaLimit.toLocaleString()}</p>}
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem data-testid="menu-profile">
              <User className="mr-2 h-4 w-4" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem data-testid="menu-settings">
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem data-testid="menu-logout">
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
