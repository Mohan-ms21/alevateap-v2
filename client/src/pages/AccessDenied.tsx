import { Button } from "@/components/ui/button";
import { useRoleImpersonation } from "@/context/RoleImpersonationContext";
import { ShieldOff, LayoutDashboard, RefreshCw } from "lucide-react";
import { useLocation } from "wouter";

export default function AccessDenied() {
  const { currentRole, setRole } = useRoleImpersonation();
  const [, navigate] = useLocation();

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-6">
        <ShieldOff className="h-8 w-8 text-destructive" />
      </div>
      <h1 className="text-xl font-semibold mb-2">Access Restricted</h1>
      <p className="text-muted-foreground text-sm max-w-md mb-1">
        You do not have access to this page as <span className="font-medium text-foreground">{currentRole}</span>.
      </p>
      <p className="text-muted-foreground text-xs max-w-md mb-8">
        This is a prototype role simulation. In production, access is enforced through authentication and authorization.
      </p>
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          onClick={() => navigate("/")}
          data-testid="button-go-dashboard"
        >
          <LayoutDashboard className="h-4 w-4 mr-2" />
          Go to Dashboard
        </Button>
        <Button
          onClick={() => setRole("Admin")}
          style={{ backgroundColor: "#FA1468" }}
          className="text-white"
          data-testid="button-switch-admin"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Switch to Admin
        </Button>
      </div>
    </div>
  );
}
