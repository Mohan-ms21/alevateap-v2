import { type ModuleKey, useRoleImpersonation } from "@/context/RoleImpersonationContext";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface PermissionGateProps {
  module: ModuleKey;
  action: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

/**
 * Hides children when the current role lacks the specified action.
 * Admin always sees everything. Non-admin gets `fallback` (default: null).
 */
export function PermissionGate({ module, action, children, fallback = null }: PermissionGateProps) {
  const { hasAction } = useRoleImpersonation();
  if (!hasAction(module, action)) return <>{fallback}</>;
  return <>{children}</>;
}

interface ModuleGateProps {
  module: ModuleKey;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

/**
 * Hides children when the current role lacks module-level access.
 */
export function ModuleGate({ module, children, fallback = null }: ModuleGateProps) {
  const { hasModule } = useRoleImpersonation();
  if (!hasModule(module)) return <>{fallback}</>;
  return <>{children}</>;
}

interface RoleGateProps {
  roles: import("@/context/RoleImpersonationContext").SystemRole[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

/**
 * Shows children only when the current role is in the `roles` list.
 */
export function RoleGate({ roles, children, fallback = null }: RoleGateProps) {
  const { currentRole } = useRoleImpersonation();
  if (!roles.includes(currentRole)) return <>{fallback}</>;
  return <>{children}</>;
}

/**
 * Wraps any element and shows a "not available for [Role]" tooltip when restricted.
 * In restricted mode, renders the element as disabled with reduced opacity.
 */
interface RestrictedWrapperProps {
  module: ModuleKey;
  action: string;
  children: React.ReactElement;
  showDisabled?: boolean;
}

export function RestrictedWrapper({ module, action, children, showDisabled = false }: RestrictedWrapperProps) {
  const { hasAction, currentRole } = useRoleImpersonation();
  if (hasAction(module, action)) return <>{children}</>;
  if (!showDisabled) return null;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="opacity-40 cursor-not-allowed pointer-events-none">{children}</span>
      </TooltipTrigger>
      <TooltipContent>
        Not available for {currentRole}
      </TooltipContent>
    </Tooltip>
  );
}
