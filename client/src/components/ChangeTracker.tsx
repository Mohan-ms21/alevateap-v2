import { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useVersion, routeToPageName } from "@/context/VersionContext";

export default function ChangeTracker() {
  const [location] = useLocation();
  const { logChange, versions } = useVersion();
  const prevLocation = useRef<string | null>(null);

  const hasDrafts = versions.some((v) => v.status === "Draft" && !v.archived);

  useEffect(() => {
    if (!hasDrafts) return;
    if (location === prevLocation.current) return;
    prevLocation.current = location;
    const pageName = routeToPageName(location);
    logChange(pageName, "navigation");
  }, [location, hasDrafts, logChange]);

  return null;
}
