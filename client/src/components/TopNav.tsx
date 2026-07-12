import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  Bell, Search, User, Settings, LogOut, Moon, Sun,
  ChevronDown, Check, AlertTriangle, GitBranch, Code2, FlaskConical,
  CheckCircle2, ExternalLink,
} from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { HelpButton } from "@/components/GuideManager";
import { useRoleImpersonation, ALL_ROLES, type SystemRole } from "@/context/RoleImpersonationContext";
import { useVersion, STATUS_CONFIG, type VersionStatus } from "@/context/VersionContext";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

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

function VersionStatusDot({ status }: { status: VersionStatus }) {
  if (status === "Approved for development") return <CheckCircle2 className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />;
  if (status === "Draft") return <span className="h-2 w-2 rounded-full bg-blue-500 flex-shrink-0 inline-block" />;
  if (status === "Experimental") return <FlaskConical className="h-3 w-3 text-violet-600 dark:text-violet-400" />;
  return <span className="h-2 w-2 rounded-full bg-slate-400 flex-shrink-0 inline-block" />;
}

export default function TopNav({ notificationCount = 3 }: TopNavProps) {
  const [darkMode, setDarkMode] = useState(false);
  const [, navigate] = useLocation();
  const { currentRole, currentUser, setRole, isAdmin, scopeLabel, erpLabel } = useRoleImpersonation();
  const { versions, selectedVersion, developerMode, isLoading, setSelectedVersionId, setDeveloperMode, visibleVersions } = useVersion();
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

  const handleVersionChange = (id: string) => {
    setSelectedVersionId(id);
    const v = versions.find((v) => v.id === id);
    if (v) {
      toast({
        title: `Switched to v${v.number}`,
        description: v.status !== "Approved for development"
          ? "This version is not approved. Use for reference only."
          : "Current development baseline selected.",
        duration: 3000,
      });
    }
  };

  const handleDevModeToggle = () => {
    const next = !developerMode;
    setDeveloperMode(next);
    toast({
      title: next ? "Developer Mode enabled" : "Developer Mode disabled",
      description: next
        ? "Defaulted to the current approved baseline. Experimental versions hidden."
        : "All versions visible.",
      duration: 3000,
    });
  };

  const roleColor = ROLE_COLORS[currentRole];
  const versionConfig = STATUS_CONFIG[selectedVersion.status];

  return (
    <header className="flex items-center justify-between gap-2 px-4 py-2 border-b bg-background" data-testid="header-main">
      {/* Left: Sidebar trigger + search */}
      <div className="flex items-center gap-3">
        <SidebarTrigger data-testid="button-sidebar-toggle" />
        <div className="relative w-80 max-w-sm hidden md:block">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search documents, suppliers, PO numbers..."
            className="pl-9 h-8"
            data-testid="input-search"
          />
        </div>
      </div>

      {/* Right: Controls */}
      <div className="flex items-center gap-2">

        {/* ── Version Selector ── */}
        <div className="flex items-center gap-1.5 border rounded-md px-2.5 py-1 bg-muted/40">
          {isLoading ? (
            <div className="flex items-center gap-1.5 px-0.5" data-testid="button-version-selector">
              <GitBranch className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-muted-foreground hidden sm:inline text-xs">Version:</span>
              <Skeleton className="h-3.5 w-10" />
            </div>
          ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="flex items-center gap-1.5 text-xs focus:outline-none hover-elevate rounded-sm px-0.5"
                data-testid="button-version-selector"
              >
                <GitBranch className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-muted-foreground hidden sm:inline">Version:</span>
                <span className={`font-semibold ${versionConfig.color} ${versionConfig.darkColor}`}>
                  v{selectedVersion.number}
                </span>
                <ChevronDown className="h-3 w-3 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64" data-testid="dropdown-version-list">
              <DropdownMenuLabel className="text-xs text-muted-foreground font-normal">
                Select prototype version
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {visibleVersions.map((version) => (
                <DropdownMenuItem
                  key={version.id}
                  onClick={() => handleVersionChange(version.id)}
                  className="flex items-center justify-between gap-2"
                  data-testid={`version-option-${version.id}`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <VersionStatusDot status={version.status} />
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-medium">v{version.number}</span>
                      <span className="text-[10px] text-muted-foreground truncate">
                        {STATUS_CONFIG[version.status].label}
                        {version.isCurrentBaseline ? " · Baseline" : ""}
                      </span>
                    </div>
                  </div>
                  {selectedVersion.id === version.id && (
                    <Check className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                  )}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <div className="px-2 py-1.5 text-[10px] text-muted-foreground">
                <p>{selectedVersion.description}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => navigate("/version-history")}
                className="flex items-center gap-2 text-xs"
                data-testid="button-view-version-history"
              >
                <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                View version history
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          )}
        </div>

        {/* ── Developer Mode Toggle ── */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleDevModeToggle}
              data-testid="button-developer-mode"
              className={developerMode ? "toggle-elevate toggle-elevated" : "toggle-elevate"}
            >
              <Code2 className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">
            {developerMode ? "Developer Mode: ON — click to disable" : "Developer Mode: OFF — click to enable"}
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
          onClick={handleThemeToggle}
          data-testid="button-theme-toggle"
        >
          {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>

        <Button variant="ghost" size="icon" className="relative" data-testid="button-notifications">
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
