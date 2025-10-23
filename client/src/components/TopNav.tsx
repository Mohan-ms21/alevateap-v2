import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Bell, Search, Sparkles, User, Settings, LogOut, Moon, Sun } from "lucide-react";
import { useState } from "react";

interface TopNavProps {
  userName?: string;
  userEmail?: string;
  notificationCount?: number;
}

export default function TopNav({ userName = "Farah Cheaib", userEmail = "fcheaib@serrala.com", notificationCount = 3 }: TopNavProps) {
  const [aiAgentMode, setAiAgentMode] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const handleThemeToggle = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
    console.log('Theme toggled:', !darkMode ? 'dark' : 'light');
  };

  return (
    <header className="flex items-center justify-between gap-4 p-4 border-b bg-background" data-testid="header-main">
      <div className="flex items-center gap-4">
        <SidebarTrigger data-testid="button-sidebar-toggle" />
        <div className="relative w-96 max-w-md hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search invoices, vendors, PO numbers..." 
            className="pl-10"
            data-testid="input-search"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3 px-3 py-2 border rounded-md">
          <Sparkles className={`h-4 w-4 ${aiAgentMode ? 'text-primary' : 'text-muted-foreground'}`} />
          <Label htmlFor="ai-agent" className="text-sm font-medium cursor-pointer">
            AI Agent Mode
          </Label>
          <Switch 
            id="ai-agent" 
            checked={aiAgentMode} 
            onCheckedChange={(checked) => {
              setAiAgentMode(checked);
              console.log('AI Agent Mode:', checked);
            }}
            data-testid="switch-ai-agent"
          />
          {aiAgentMode && (
            <Badge variant="default" className="ml-1">Active</Badge>
          )}
        </div>

        <Button 
          variant="ghost" 
          size="icon" 
          onClick={handleThemeToggle}
          data-testid="button-theme-toggle"
        >
          {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>

        <Button variant="ghost" size="icon" className="relative" data-testid="button-notifications">
          <Bell className="h-5 w-5" />
          {notificationCount > 0 && (
            <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs">
              {notificationCount}
            </Badge>
          )}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="gap-2 hover-elevate" data-testid="button-user-menu">
              <Avatar className="h-8 w-8">
                <AvatarImage src="" />
                <AvatarFallback className="bg-primary text-primary-foreground">FC</AvatarFallback>
              </Avatar>
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium">{userName}</p>
                <p className="text-xs text-muted-foreground">{userEmail}</p>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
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
