import { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useVersion, routeToPageName } from "@/context/VersionContext";

const CURSOR_KEY = "serrala-changelog-cursor";

interface PendingChanges {
  entries: { id: number; text: string }[];
}

async function fetchPendingChanges(): Promise<PendingChanges | null> {
  try {
    const res = await fetch(`/pending-changes.json?_=${Date.now()}`);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

function getLastConsumedId(): number {
  try {
    return parseInt(localStorage.getItem(CURSOR_KEY) ?? "0", 10) || 0;
  } catch {
    return 0;
  }
}

function setLastConsumedId(id: number) {
  try {
    localStorage.setItem(CURSOR_KEY, String(id));
  } catch {}
}

export default function ChangeTracker() {
  const [location] = useLocation();
  const { logChange, versions } = useVersion();
  const prevLocation = useRef<string | null>(null);

  const hasDrafts = versions.some((v) => v.status === "Draft" && !v.archived);

  // ── Navigation tracking ────────────────────────────────────────────────────
  useEffect(() => {
    if (!hasDrafts) return;
    if (location === prevLocation.current) return;
    if (location === "/version-history") {
      prevLocation.current = location;
      return;
    }
    prevLocation.current = location;
    logChange(`Reviewed ${routeToPageName(location)}`);
  }, [location, hasDrafts, logChange]);

  // ── Static changelog file polling ─────────────────────────────────────────
  useEffect(() => {
    const checkFile = async () => {
      const data = await fetchPendingChanges();
      if (!data?.entries?.length) return;

      const lastId = getLastConsumedId();
      const newEntries = data.entries.filter((e) => e.id > lastId);
      if (!newEntries.length) return;

      newEntries.forEach((e) => logChange(e.text));
      setLastConsumedId(Math.max(...newEntries.map((e) => e.id)));
    };

    checkFile();
    const interval = setInterval(checkFile, 10_000);
    const onVisible = () => { if (!document.hidden) checkFile(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [logChange]);

  return null;
}
