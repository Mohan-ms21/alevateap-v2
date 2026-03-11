import { Link } from "wouter";
import { ChevronRight, Settings } from "lucide-react";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface SettingsBreadcrumbProps {
  items?: BreadcrumbItem[];
  current?: string;
}

export default function SettingsBreadcrumb({ items, current }: SettingsBreadcrumbProps) {
  const breadcrumbItems = items || (current ? [{ label: current }] : []);
  return (
    <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-6" data-testid="settings-breadcrumb">
      <Link href="/settings" className="flex items-center gap-1 hover:text-foreground transition-colors">
        <Settings className="h-4 w-4" />
        <span>Settings</span>
      </Link>
      {breadcrumbItems.map((item, index) => (
        <div key={index} className="flex items-center gap-1">
          <ChevronRight className="h-4 w-4" />
          {item.href ? (
            <Link href={item.href} className="hover:text-foreground transition-colors">
              {item.label}
            </Link>
          ) : (
            <span className="text-foreground font-medium">{item.label}</span>
          )}
        </div>
      ))}
    </nav>
  );
}
