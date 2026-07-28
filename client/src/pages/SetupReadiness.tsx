import { Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ChevronRight,
  Link2,
  Database,
  Users,
  Scale,
  GitBranch,
  ShieldCheck,
  RefreshCw,
  BarChart3,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { mockERPProfiles } from "@/data/erpIntegrationMockData";
import { costCentersData } from "@/data/masterDataMockData";
import SettingsBreadcrumb from "@/components/SettingsBreadcrumb";

// ─── Derive live metrics from mock data ──────────────────────────────────────

const activeERPProfiles = mockERPProfiles.filter((p) => p.status === "Active");
const hasActiveERP = activeERPProfiles.length > 0;
const hasERPSyncHistory = activeERPProfiles.length > 0; // Production profile has activity

const activeCostCentres = costCentersData.filter(
  (cc) => cc.costCenterStatus === "Active"
);
const ccWithResponsible = activeCostCentres.filter(
  (cc) => cc.responsiblePerson && cc.responsiblePerson.trim() !== ""
);
const ccCoveragePercent = activeCostCentres.length
  ? Math.round((ccWithResponsible.length / activeCostCentres.length) * 100)
  : 0;

// Approver data derived from Users & Roles mock (representative snapshot)
// 3 users with Approver role: Michael Chen (active), Yuki Tanaka (locked), controller@company.com (new)
const totalApprovers = 3;
const activeApprovers = 2; // Michael Chen + accepted invite
const approversWithDelegate = 1; // Only Michael Chen has one configured

// Business rules snapshot (from BusinessRules local state)
const totalRules = 22;
const activeRules = 21; // 1 rule is Draft
const hasCatchAllRule = true;

// Admin accounts (from mockUsers: Mohanraja + Anneliese = 2)
const adminCount = 2;
const adminCountOk = adminCount >= 2 && adminCount <= 3;

// AP Specialists active: Sarah Johnson + Renée Leblanc active, Emma Wilson inactive
const totalAPSpecialists = 3;
const activeAPSpecialists = 2;

// ─── Check definitions ───────────────────────────────────────────────────────

type CheckStatus = "pass" | "warn" | "fail";

interface ReadinessCheck {
  id: string;
  label: string;
  detail: string;
  metric?: string;
  status: CheckStatus;
  linkLabel: string;
  linkHref: string;
}

interface ReadinessSection {
  id: string;
  title: string;
  icon: React.ElementType;
  checks: ReadinessCheck[];
}

const sections: ReadinessSection[] = [
  {
    id: "erp",
    title: "ERP Integration",
    icon: Link2,
    checks: [
      {
        id: "erp-active",
        label: "ERP connection is Active",
        detail: hasActiveERP
          ? `${activeERPProfiles.length} active profile${activeERPProfiles.length > 1 ? "s" : ""} (${activeERPProfiles.map((p) => p.name).join(", ")})`
          : "No active ERP profile found",
        metric: hasActiveERP ? "Active" : "Not configured",
        status: hasActiveERP ? "pass" : "fail",
        linkLabel: "ERP Integration",
        linkHref: "/settings/erp-integration",
      },
      {
        id: "erp-sync",
        label: "Sync activity confirmed",
        detail: hasERPSyncHistory
          ? "Recent successful sync recorded — master data flowing"
          : "No sync history found — test the connection",
        metric: hasERPSyncHistory ? "Last sync: Today, 09:12" : "Never synced",
        status: hasERPSyncHistory ? "pass" : "fail",
        linkLabel: "ERP Integration",
        linkHref: "/settings/erp-integration",
      },
    ],
  },
  {
    id: "master-data",
    title: "Master Data",
    icon: Database,
    checks: [
      {
        id: "gl-accounts",
        label: "GL accounts present and active",
        detail: "1,247 GL accounts synced from ERP — status Active",
        metric: "1,247 records",
        status: "pass",
        linkLabel: "Master Data",
        linkHref: "/master-data/gl-accounts",
      },
      {
        id: "cost-centres",
        label: "Cost centres present and active",
        detail: `${activeCostCentres.length} active cost centres synced from ERP`,
        metric: `${activeCostCentres.length} active`,
        status: "pass",
        linkLabel: "Cost Centres",
        linkHref: "/master-data/cost-centers",
      },
      {
        id: "cc-responsible",
        label: "Every active cost centre has a Responsible Person",
        detail:
          ccCoveragePercent === 100
            ? `All ${activeCostCentres.length} active cost centres have a responsible person assigned`
            : `${ccWithResponsible.length} of ${activeCostCentres.length} cost centres have a responsible person — ${activeCostCentres.length - ccWithResponsible.length} missing`,
        metric: `${ccCoveragePercent}% coverage`,
        status:
          ccCoveragePercent === 100
            ? "pass"
            : ccCoveragePercent >= 80
              ? "warn"
              : "fail",
        linkLabel: "Cost Centres",
        linkHref: "/master-data/cost-centers",
      },
    ],
  },
  {
    id: "users",
    title: "Users & Roles",
    icon: Users,
    checks: [
      {
        id: "ap-specialists",
        label: "AP Specialists have active accounts",
        detail:
          activeAPSpecialists === totalAPSpecialists
            ? `All ${totalAPSpecialists} AP Specialists are active`
            : `${activeAPSpecialists} of ${totalAPSpecialists} AP Specialists active — ${totalAPSpecialists - activeAPSpecialists} inactive`,
        metric: `${activeAPSpecialists}/${totalAPSpecialists} active`,
        status:
          activeAPSpecialists === totalAPSpecialists
            ? "pass"
            : activeAPSpecialists / totalAPSpecialists >= 0.8
              ? "warn"
              : "fail",
        linkLabel: "Users & Roles",
        linkHref: "/settings/users-roles",
      },
      {
        id: "approvers-active",
        label: "All Approvers have active accounts",
        detail:
          activeApprovers === totalApprovers
            ? `All ${totalApprovers} Approvers are active`
            : `${activeApprovers} of ${totalApprovers} Approvers active — ${totalApprovers - activeApprovers} locked or inactive`,
        metric: `${activeApprovers}/${totalApprovers} active`,
        status:
          activeApprovers === totalApprovers
            ? "pass"
            : activeApprovers / totalApprovers >= 0.67
              ? "warn"
              : "fail",
        linkLabel: "Users & Roles",
        linkHref: "/settings/users-roles",
      },
      {
        id: "delegates",
        label: "Every Approver has a named delegate",
        detail: `${approversWithDelegate} of ${totalApprovers} Approvers have a delegate configured — ${totalApprovers - approversWithDelegate} missing`,
        metric: `${approversWithDelegate}/${totalApprovers} configured`,
        status:
          approversWithDelegate === totalApprovers
            ? "pass"
            : approversWithDelegate > 0
              ? "warn"
              : "fail",
        linkLabel: "Users & Roles",
        linkHref: "/settings/users-roles",
      },
      {
        id: "admin-count",
        label: "Admin accounts limited to 2–3 named individuals",
        detail: adminCountOk
          ? `${adminCount} Admin accounts — within the recommended 2–3 limit`
          : `${adminCount} Admin accounts — outside the recommended 2–3 range`,
        metric: `${adminCount} admins`,
        status: adminCountOk ? "pass" : "warn",
        linkLabel: "Users & Roles",
        linkHref: "/settings/users-roles",
      },
    ],
  },
  {
    id: "rules",
    title: "Business Rules",
    icon: Scale,
    checks: [
      {
        id: "rules-active",
        label: "All coding rules are Active (not Draft)",
        detail:
          activeRules === totalRules
            ? `All ${totalRules} rules are Active`
            : `${activeRules} of ${totalRules} rules Active — ${totalRules - activeRules} still in Draft`,
        metric: `${activeRules}/${totalRules} active`,
        status:
          activeRules === totalRules
            ? "pass"
            : activeRules / totalRules >= 0.9
              ? "warn"
              : "fail",
        linkLabel: "Business Rules",
        linkHref: "/rules",
      },
      {
        id: "catchall",
        label: "A catch-all fallback rule is configured",
        detail: hasCatchAllRule
          ? "Catch-all rule active — routes uncoded invoices to review queue"
          : "No catch-all rule found — uncoded invoices will have no fallback",
        metric: hasCatchAllRule ? "Configured" : "Missing",
        status: hasCatchAllRule ? "pass" : "fail",
        linkLabel: "Business Rules",
        linkHref: "/rules",
      },
    ],
  },
  {
    id: "approval-routing",
    title: "Approval Routing",
    icon: GitBranch,
    checks: [
      {
        id: "routing-rules",
        label: "Approval routing rules configured and Active",
        detail: "4 routing rules active across all DoA tiers",
        metric: "4 rules active",
        status: "pass",
        linkLabel: "Business Rules",
        linkHref: "/rules",
      },
      {
        id: "escalation",
        label: "Escalation targets configured for all tiers",
        detail: "Escalation configured for all tiers — AP Manager is the default escalation target",
        metric: "Configured",
        status: "pass",
        linkLabel: "Business Rules",
        linkHref: "/rules",
      },
    ],
  },
  {
    id: "analytics",
    title: "Matching & Processing",
    icon: BarChart3,
    checks: [
      {
        id: "matching-model",
        label: "Default matching model set",
        detail: "2-way match set as default; 3-way match enabled for PO-backed invoices",
        metric: "2-way / 3-way",
        status: "pass",
        linkLabel: "Global Settings",
        linkHref: "/settings/global",
      },
      {
        id: "duplicate-detection",
        label: "Duplicate invoice detection enabled",
        detail: "Duplicate detection active — checking invoice number, date, supplier, and amount",
        metric: "Enabled",
        status: "pass",
        linkLabel: "Global Settings",
        linkHref: "/settings/global",
      },
    ],
  },
];

// ─── Score computation ───────────────────────────────────────────────────────

const allChecks = sections.flatMap((s) => s.checks);
const passCount = allChecks.filter((c) => c.status === "pass").length;
const warnCount = allChecks.filter((c) => c.status === "warn").length;
const failCount = allChecks.filter((c) => c.status === "fail").length;
const totalChecks = allChecks.length;
const scorePercent = Math.round((passCount / totalChecks) * 100);

function sectionPassCount(section: ReadinessSection) {
  return section.checks.filter((c) => c.status === "pass").length;
}

function sectionWorstStatus(section: ReadinessSection): CheckStatus {
  if (section.checks.some((c) => c.status === "fail")) return "fail";
  if (section.checks.some((c) => c.status === "warn")) return "warn";
  return "pass";
}

// ─── Sub-components ──────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<CheckStatus, { icon: React.ElementType; color: string; bg: string; label: string }> = {
  pass: { icon: CheckCircle2, color: "text-[#16A34A]", bg: "bg-[#16A34A]/10", label: "Pass" },
  warn: { icon: AlertTriangle, color: "text-[#D97706]", bg: "bg-[#D97706]/10", label: "Warning" },
  fail: { icon: XCircle, color: "text-[#DC2626]", bg: "bg-[#DC2626]/10", label: "Action needed" },
};

function StatusIcon({ status, size = "md" }: { status: CheckStatus; size?: "sm" | "md" }) {
  const cfg = STATUS_CONFIG[status];
  const Icon = cfg.icon;
  const sizeClass = size === "sm" ? "h-4 w-4" : "h-5 w-5";
  return <Icon className={`${sizeClass} ${cfg.color} shrink-0`} />;
}

function CheckRow({ check }: { check: ReadinessCheck }) {
  const cfg = STATUS_CONFIG[check.status];
  return (
    <div
      className={`flex items-start gap-3 p-3 rounded-lg ${cfg.bg} border ${
        check.status === "fail"
          ? "border-[#DC2626]/20"
          : check.status === "warn"
            ? "border-[#D97706]/20"
            : "border-[#16A34A]/20"
      }`}
      data-testid={`check-row-${check.id}`}
    >
      <div className="mt-0.5">
        <StatusIcon status={check.status} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <p className="text-sm font-medium leading-snug">{check.label}</p>
          {check.metric && (
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded shrink-0 ${
                check.status === "fail"
                  ? "bg-[#DC2626]/15 text-[#DC2626]"
                  : check.status === "warn"
                    ? "bg-[#D97706]/15 text-[#D97706]"
                    : "bg-[#16A34A]/15 text-[#16A34A]"
              }`}
            >
              {check.metric}
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{check.detail}</p>
        {check.status !== "pass" && (
          <Link href={check.linkHref}>
            <button className="mt-1.5 text-xs font-medium text-[hsl(var(--sidebar-primary))] hover:underline flex items-center gap-0.5">
              Go to {check.linkLabel}
              <ChevronRight className="h-3 w-3" />
            </button>
          </Link>
        )}
      </div>
    </div>
  );
}

function SectionCard({ section }: { section: ReadinessSection }) {
  const Icon = section.icon;
  const worst = sectionWorstStatus(section);
  const passN = sectionPassCount(section);
  const total = section.checks.length;
  const pct = Math.round((passN / total) * 100);

  return (
    <Card className="p-5 flex flex-col gap-4" data-testid={`section-card-${section.id}`}>
      {/* Section header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-md bg-muted">
            <Icon className="h-4 w-4 text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-[15px]">{section.title}</h3>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <StatusIcon status={worst} size="sm" />
          <span className="text-xs text-muted-foreground">
            {passN}/{total} checks
          </span>
        </div>
      </div>

      {/* Mini progress bar */}
      <Progress value={pct} className="h-1.5" />

      {/* Check rows */}
      <div className="flex flex-col gap-2">
        {section.checks.map((check) => (
          <CheckRow key={check.id} check={check} />
        ))}
      </div>
    </Card>
  );
}

// ─── Score ring (SVG) ────────────────────────────────────────────────────────

function ScoreRing({ percent }: { percent: number }) {
  const r = 44;
  const circ = 2 * Math.PI * r;
  const dash = (percent / 100) * circ;
  const color =
    percent >= 80 ? "#16A34A" : percent >= 60 ? "#D97706" : "#DC2626";

  return (
    <svg width="120" height="120" viewBox="0 0 120 120" className="rotate-[-90deg]">
      <circle cx="60" cy="60" r={r} fill="none" stroke="hsl(var(--muted))" strokeWidth="10" />
      <circle
        cx="60"
        cy="60"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="10"
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        style={{ transition: "stroke-dasharray 0.6s ease" }}
      />
    </svg>
  );
}

// ─── Main page ───────────────────────────────────────────────────────────────

export default function SetupReadiness() {
  const readinessLabel =
    scorePercent >= 80 ? "Ready for go-live review" : scorePercent >= 60 ? "In progress" : "Setup incomplete";

  const readinessColor =
    scorePercent >= 80 ? "text-[#16A34A]" : scorePercent >= 60 ? "text-[#D97706]" : "text-[#DC2626]";

  return (
    <div className="space-y-6" data-testid="page-setup-readiness">
      <SettingsBreadcrumb
        items={[{ label: "Settings", href: "/settings" }, { label: "Setup Readiness" }]}
      />

      {/* Page header */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-md bg-muted">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold">Setup Readiness</h1>
          <p className="text-muted-foreground text-sm">
            Live health check across all go-live configuration areas
          </p>
        </div>
      </div>

      {/* Overall score card */}
      <Card className="p-6" data-testid="card-overall-score">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          {/* Ring */}
          <div className="relative shrink-0">
            <ScoreRing percent={scorePercent} />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold leading-none">{scorePercent}%</span>
              <span className="text-[10px] text-muted-foreground mt-0.5">ready</span>
            </div>
          </div>

          {/* Summary */}
          <div className="flex-1 min-w-0 text-center sm:text-left">
            <div className="flex items-center gap-2 justify-center sm:justify-start mb-1">
              <h2 className={`text-xl font-semibold ${readinessColor}`}>{readinessLabel}</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              {passCount} of {totalChecks} checks passing across {sections.length} configuration areas
            </p>

            {/* Stat pills */}
            <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-[#16A34A]/10 text-[#16A34A]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {passCount} passing
              </span>
              {warnCount > 0 && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-[#D97706]/10 text-[#D97706]">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {warnCount} warning{warnCount > 1 ? "s" : ""}
                </span>
              )}
              {failCount > 0 && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-[#DC2626]/10 text-[#DC2626]">
                  <XCircle className="h-3.5 w-3.5" />
                  {failCount} action{failCount > 1 ? "s" : ""} needed
                </span>
              )}
            </div>
          </div>

          {/* Quick-action: items needing attention */}
          {failCount > 0 && (
            <div className="shrink-0 hidden lg:block">
              <div className="rounded-xl border border-[#DC2626]/20 bg-[#DC2626]/5 p-4 space-y-2 min-w-[200px]">
                <p className="text-xs font-semibold text-[#DC2626] uppercase tracking-wide">
                  Action needed
                </p>
                {allChecks
                  .filter((c) => c.status === "fail")
                  .map((c) => (
                    <Link key={c.id} href={c.linkHref}>
                      <div className="flex items-center gap-1.5 text-xs text-[#DC2626] hover:underline cursor-pointer">
                        <ChevronRight className="h-3 w-3 shrink-0" />
                        <span className="line-clamp-1">{c.label}</span>
                      </div>
                    </Link>
                  ))}
              </div>
            </div>
          )}
        </div>

        {/* Last checked note */}
        <div className="mt-4 pt-4 border-t flex items-center gap-1.5 text-xs text-muted-foreground">
          <RefreshCw className="h-3.5 w-3.5" />
          Checks run against live system data — last evaluated today at{" "}
          {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </div>
      </Card>

      {/* Section cards */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {sections.map((section) => (
          <SectionCard key={section.id} section={section} />
        ))}
      </div>
    </div>
  );
}
