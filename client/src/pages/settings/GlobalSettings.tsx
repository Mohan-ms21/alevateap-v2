import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import SettingsBreadcrumb from "@/components/SettingsBreadcrumb";
import { 
  Settings, DollarSign, ShieldCheck, Building2, Plus, Trash2, Save, 
  RotateCcw, Info, ChevronRight, Globe, ExternalLink, Users
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type SettingsSection = "general" | "financial" | "governance" | "entities";

interface DoaTier {
  id: string;
  minAmount: number;
  maxAmount: number | null;
  requiredRoles: string[];
}

interface ExceptionRoute {
  id: string;
  exceptionType: string;
  owner: string;
}

interface EntityOverride {
  id: string;
  entityCode: string;
  entityName: string;
  country: string;
  overrides: {
    baseCurrency?: string;
    timezone?: string;
    dateFormat?: string;
  };
}

interface TaxCodeDefault {
  id: string;
  vendorCountry: string;
  shipTo: string;
  taxCode: string;
}

const menuItems = [
  { id: "general" as const, label: "General & AI", icon: Settings },
  { id: "financial" as const, label: "Financial Controls", icon: DollarSign },
  { id: "governance" as const, label: "Approval Governance", icon: ShieldCheck },
  { id: "entities" as const, label: "Entity Manager", icon: Building2 },
];

const currencies = [
  { value: "USD", label: "USD" },
  { value: "EUR", label: "EUR" },
  { value: "GBP", label: "GBP" },
  { value: "JPY", label: "JPY" },
  { value: "CHF", label: "CHF" },
  { value: "CAD", label: "CAD" },
];

const timezones = [
  { value: "UTC", label: "UTC" },
  { value: "America/New_York", label: "ET" },
  { value: "America/Chicago", label: "CT" },
  { value: "America/Los_Angeles", label: "PT" },
  { value: "Europe/London", label: "GMT" },
  { value: "Europe/Berlin", label: "CET" },
  { value: "Asia/Tokyo", label: "JST" },
];

const dateFormats = [
  { value: "MM/DD/YYYY", label: "MM/DD/YYYY" },
  { value: "DD/MM/YYYY", label: "DD/MM/YYYY" },
  { value: "YYYY-MM-DD", label: "YYYY-MM-DD" },
];

const availableRoles = ["AP Clerk", "AP Manager", "Controller", "CFO", "Buyer", "VP Finance"];

const exceptionTypes = [
  { value: "price_variance", label: "Price Variance" },
  { value: "tax", label: "Tax" },
  { value: "missing_grn", label: "Missing GRN" },
  { value: "quantity_variance", label: "Quantity Variance" },
  { value: "duplicate_invoice", label: "Duplicate Invoice" },
  { value: "fallback", label: "Fallback" },
];

const countries = [
  { value: "US", label: "United States" },
  { value: "CA", label: "Canada" },
  { value: "UK", label: "United Kingdom" },
  { value: "DE", label: "Germany" },
  { value: "FR", label: "France" },
];

const regions = {
  US: ["CA", "NY", "TX", "FL", "WA"],
  CA: ["ON", "QC", "BC", "AB"],
  UK: ["England", "Scotland", "Wales"],
  DE: ["Bavaria", "Berlin", "Hamburg"],
  FR: ["Paris", "Lyon", "Marseille"],
};

const taxCodes = [
  { value: "VAT_STD", label: "VAT Standard" },
  { value: "VAT_RED", label: "VAT Reduced" },
  { value: "GST", label: "GST" },
  { value: "HST", label: "HST" },
  { value: "PST", label: "PST" },
  { value: "EXEMPT", label: "Tax Exempt" },
];

const ownerOptions = [
  { value: "buyer", label: "Buyer" },
  { value: "ap_clerk", label: "AP Clerk" },
  { value: "ap_manager", label: "AP Manager" },
  { value: "requester", label: "Requester" },
  { value: "controller", label: "Controller" },
  { value: "cost_center_owner", label: "Cost Center Owner" },
];

function InfoTooltip({ content }: { content: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help ml-1.5" />
      </TooltipTrigger>
      <TooltipContent side="right" className="max-w-[250px]">
        <p className="text-xs">{content}</p>
      </TooltipContent>
    </Tooltip>
  );
}

export default function GlobalSettings() {
  const { toast } = useToast();
  const [activeSection, setActiveSection] = useState<SettingsSection>("general");
  const [entityScope, setEntityScope] = useState("global");

  // General & AI Settings
  const [autonomousLevel, setAutonomousLevel] = useState("ai-assisted");
  const [confidenceThreshold, setConfidenceThreshold] = useState([85]);
  const [baseCurrency, setBaseCurrency] = useState("USD");
  const [timezone, setTimezone] = useState("America/New_York");
  const [dateFormat, setDateFormat] = useState("MM/DD/YYYY");
  const [dataRetention, setDataRetention] = useState("7");

  // Financial Controls
  const [taxTolerance, setTaxTolerance] = useState("0.50");
  const [postingDateLogic, setPostingDateLogic] = useState("invoice_date");
  const [fiscalYearStart, setFiscalYearStart] = useState("01");
  const [taxCodeDefaults, setTaxCodeDefaults] = useState<TaxCodeDefault[]>([
    { id: "1", vendorCountry: "CA", shipTo: "ON", taxCode: "HST" },
    { id: "2", vendorCountry: "CA", shipTo: "BC", taxCode: "GST" },
    { id: "3", vendorCountry: "UK", shipTo: "England", taxCode: "VAT_STD" },
  ]);

  // Governance Settings
  const [doaTiers, setDoaTiers] = useState<DoaTier[]>([
    { id: "1", minAmount: 0, maxAmount: 10000, requiredRoles: ["AP Manager"] },
    { id: "2", minAmount: 10000, maxAmount: 50000, requiredRoles: ["Controller"] },
    { id: "3", minAmount: 50000, maxAmount: null, requiredRoles: ["CFO"] },
  ]);
  const [orgChartSource, setOrgChartSource] = useState("identity_provider");
  const [blockSelfApproval, setBlockSelfApproval] = useState(true);
  const [approvalTimeout, setApprovalTimeout] = useState("3");
  const [exceptionRoutes, setExceptionRoutes] = useState<ExceptionRoute[]>([
    { id: "1", exceptionType: "price_variance", owner: "buyer" },
    { id: "2", exceptionType: "tax", owner: "ap_clerk" },
    { id: "3", exceptionType: "missing_grn", owner: "requester" },
    { id: "4", exceptionType: "fallback", owner: "ap_manager" },
  ]);

  // Entity Manager
  const [entities, setEntities] = useState<EntityOverride[]>([
    { id: "1", entityCode: "US01", entityName: "Acme Corp - USA", country: "United States", overrides: {} },
    { id: "2", entityCode: "UK01", entityName: "Acme Corp - UK", country: "United Kingdom", overrides: { baseCurrency: "GBP", timezone: "Europe/London" } },
    { id: "3", entityCode: "DE01", entityName: "Acme Corp - Germany", country: "Germany", overrides: { baseCurrency: "EUR", timezone: "Europe/Berlin" } },
    { id: "4", entityCode: "CA01", entityName: "Acme Corp - Canada", country: "Canada", overrides: { baseCurrency: "CAD" } },
  ]);

  const addDoaTier = () => {
    const lastTier = doaTiers[doaTiers.length - 1];
    setDoaTiers([...doaTiers, {
      id: Date.now().toString(),
      minAmount: lastTier?.maxAmount || 0,
      maxAmount: null,
      requiredRoles: [],
    }]);
  };

  const removeDoaTier = (id: string) => {
    if (doaTiers.length > 1) setDoaTiers(doaTiers.filter(t => t.id !== id));
  };

  const updateDoaTier = (id: string, updates: Partial<DoaTier>) => {
    setDoaTiers(doaTiers.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const toggleRole = (tierId: string, role: string) => {
    const tier = doaTiers.find(t => t.id === tierId);
    if (!tier) return;
    const newRoles = tier.requiredRoles.includes(role)
      ? tier.requiredRoles.filter(r => r !== role)
      : [...tier.requiredRoles, role];
    updateDoaTier(tierId, { requiredRoles: newRoles });
  };

  const addExceptionRoute = () => {
    setExceptionRoutes([...exceptionRoutes, {
      id: Date.now().toString(),
      exceptionType: "",
      owner: "ap_manager",
    }]);
  };

  const removeExceptionRoute = (id: string) => {
    setExceptionRoutes(exceptionRoutes.filter(r => r.id !== id));
  };

  const updateExceptionRoute = (id: string, updates: Partial<ExceptionRoute>) => {
    setExceptionRoutes(exceptionRoutes.map(r => r.id === id ? { ...r, ...updates } : r));
  };

  const addTaxCodeDefault = () => {
    setTaxCodeDefaults([...taxCodeDefaults, {
      id: Date.now().toString(),
      vendorCountry: "",
      shipTo: "",
      taxCode: "",
    }]);
  };

  const removeTaxCodeDefault = (id: string) => {
    setTaxCodeDefaults(taxCodeDefaults.filter(t => t.id !== id));
  };

  const updateTaxCodeDefault = (id: string, updates: Partial<TaxCodeDefault>) => {
    setTaxCodeDefaults(taxCodeDefaults.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const updateEntityOverride = (entityId: string, field: string, value: string | undefined) => {
    setEntities(entities.map(e => {
      if (e.id !== entityId) return e;
      const newOverrides = { ...e.overrides, [field]: value };
      if (!value) delete newOverrides[field as keyof typeof newOverrides];
      return { ...e, overrides: newOverrides };
    }));
  };

  const handleSave = () => {
    toast({ title: "Settings saved", description: "Configuration has been updated successfully." });
  };

  const formatAmount = (amount: number | null) => {
    if (amount === null) return "No limit";
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: baseCurrency, maximumFractionDigits: 0 }).format(amount);
  };

  return (
    <div className="space-y-4" data-testid="page-global-settings">
      <SettingsBreadcrumb items={[{ label: "Global Settings" }]} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Global Settings</h1>
          <p className="text-muted-foreground text-sm">Configure system-wide behavior for invoice processing</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-muted-foreground" />
            <Select value={entityScope} onValueChange={setEntityScope}>
              <SelectTrigger className="w-[180px]" data-testid="select-entity-scope">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="global">Global Default</SelectItem>
                <SelectItem value="US01">US01 - USA</SelectItem>
                <SelectItem value="UK01">UK01 - UK</SelectItem>
                <SelectItem value="DE01">DE01 - Germany</SelectItem>
                <SelectItem value="CA01">CA01 - Canada</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button variant="outline" size="sm" onClick={() => toast({ title: "Reset", description: "Settings reset to defaults." })} data-testid="button-reset">
            <RotateCcw className="h-4 w-4 mr-1" />
            Reset
          </Button>
          <Button size="sm" onClick={handleSave} data-testid="button-save">
            <Save className="h-4 w-4 mr-1" />
            Save
          </Button>
        </div>
      </div>

      {entityScope !== "global" && (
        <div className="flex items-center gap-2 p-2 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-md">
          <Info className="h-4 w-4 text-blue-600" />
          <span className="text-sm text-blue-700 dark:text-blue-300">
            Editing settings for <strong>{entityScope}</strong>. Unset values inherit from Global Default.
          </span>
        </div>
      )}

      <div className="flex gap-6 min-h-[600px]">
        <div className="w-56 shrink-0">
          <nav className="space-y-1">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors text-left ${
                  activeSection === item.id
                    ? "bg-primary text-primary-foreground"
                    : "hover-elevate text-muted-foreground hover:text-foreground"
                }`}
                data-testid={`nav-${item.id}`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
                {activeSection === item.id && <ChevronRight className="h-4 w-4 ml-auto" />}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex-1 min-w-0">
          {activeSection === "general" && (
            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">AI Processing Mode</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4">
                    <Label className="min-w-[140px] flex items-center">
                      Autonomous Level
                      <InfoTooltip content="Controls how AI interacts with invoice processing. Rules Only = no AI, AI Assisted = suggestions with human approval, AI Agents = full automation with exceptions." />
                    </Label>
                    <Select value={autonomousLevel} onValueChange={setAutonomousLevel}>
                      <SelectTrigger className="w-[200px]" data-testid="select-autonomous-level">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="rules-only">Rules Only</SelectItem>
                        <SelectItem value="ai-assisted">AI Assisted</SelectItem>
                        <SelectItem value="ai-agents">AI Agents</SelectItem>
                      </SelectContent>
                    </Select>
                    {autonomousLevel === "ai-agents" && (
                      <Badge variant="secondary" className="text-xs">Recommended</Badge>
                    )}
                  </div>

                  {autonomousLevel !== "rules-only" && (
                    <div className="flex items-center gap-4">
                      <Label className="min-w-[140px] flex items-center">
                        Confidence Threshold
                        <InfoTooltip content="Minimum AI confidence required for autonomous actions. Lower = more automation, Higher = more human review." />
                      </Label>
                      <div className="flex items-center gap-3 flex-1 max-w-[300px]">
                        <Slider
                          value={confidenceThreshold}
                          onValueChange={setConfidenceThreshold}
                          min={50}
                          max={99}
                          step={1}
                          className="flex-1"
                          data-testid="slider-confidence"
                        />
                        <span className="font-mono text-sm w-12 text-right">{confidenceThreshold}%</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">System Defaults</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-4">
                      <Label className="min-w-[100px] flex items-center">
                        Base Currency
                        <InfoTooltip content="Default currency for reporting and display." />
                      </Label>
                      <Select value={baseCurrency} onValueChange={setBaseCurrency}>
                        <SelectTrigger className="w-[120px]" data-testid="select-currency">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {currencies.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center gap-4">
                      <Label className="min-w-[100px] flex items-center">
                        Timezone
                        <InfoTooltip content="Default timezone for date/time display." />
                      </Label>
                      <Select value={timezone} onValueChange={setTimezone}>
                        <SelectTrigger className="w-[120px]" data-testid="select-timezone">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {timezones.map(tz => <SelectItem key={tz.value} value={tz.value}>{tz.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center gap-4">
                      <Label className="min-w-[100px] flex items-center">
                        Date Format
                        <InfoTooltip content="How dates are displayed throughout the system." />
                      </Label>
                      <Select value={dateFormat} onValueChange={setDateFormat}>
                        <SelectTrigger className="w-[140px]" data-testid="select-date-format">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {dateFormats.map(df => <SelectItem key={df.value} value={df.value}>{df.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center gap-4">
                      <Label className="min-w-[100px] flex items-center">
                        Data Retention
                        <InfoTooltip content="How long invoice data is retained for compliance." />
                      </Label>
                      <Select value={dataRetention} onValueChange={setDataRetention}>
                        <SelectTrigger className="w-[120px]" data-testid="select-retention">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="7">7 Years</SelectItem>
                          <SelectItem value="10">10 Years</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeSection === "financial" && (
            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Tax Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4">
                    <Label className="min-w-[140px] flex items-center">
                      Tax Tolerance
                      <InfoTooltip content="Allowable tax variance before flagging an exception." />
                    </Label>
                    <div className="flex items-center gap-1">
                      <span className="text-muted-foreground">$</span>
                      <Input
                        type="number"
                        step="0.01"
                        value={taxTolerance}
                        onChange={(e) => setTaxTolerance(e.target.value)}
                        className="w-24"
                        data-testid="input-tax-tolerance"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Posting Configuration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4">
                    <Label className="min-w-[140px] flex items-center">
                      Posting Date Logic
                      <InfoTooltip content="Determines posting date when fiscal period is closed." />
                    </Label>
                    <Select value={postingDateLogic} onValueChange={setPostingDateLogic}>
                      <SelectTrigger className="w-[240px]" data-testid="select-posting-date">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="invoice_date">Use Invoice Date</SelectItem>
                        <SelectItem value="current_date_if_closed">Use Current Date if Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center gap-4">
                    <Label className="min-w-[140px] flex items-center">
                      Fiscal Year Start
                      <InfoTooltip content="First month of fiscal year for this entity." />
                    </Label>
                    <Select value={fiscalYearStart} onValueChange={setFiscalYearStart}>
                      <SelectTrigger className="w-[160px]" data-testid="select-fiscal-year">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="01">January</SelectItem>
                        <SelectItem value="04">April</SelectItem>
                        <SelectItem value="07">July</SelectItem>
                        <SelectItem value="10">October</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base">Tax Code Defaults</CardTitle>
                      <CardDescription className="text-xs mt-0.5">
                        Auto-assign tax codes based on supplier country and ship-to location
                      </CardDescription>
                    </div>
                    <Button size="sm" variant="outline" onClick={addTaxCodeDefault} data-testid="button-add-tax-rule">
                      <Plus className="h-3.5 w-3.5 mr-1" />
                      Add Rule
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Supplier Country</TableHead>
                        <TableHead>Ship-To Region</TableHead>
                        <TableHead>Default Tax Code</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {taxCodeDefaults.map((rule, idx) => (
                        <TableRow key={rule.id}>
                          <TableCell>
                            <Select 
                              value={rule.vendorCountry} 
                              onValueChange={(v) => updateTaxCodeDefault(rule.id, { vendorCountry: v, shipTo: "" })}
                            >
                              <SelectTrigger className="w-[140px] h-8" data-testid={`select-vendor-country-${idx}`}>
                                <SelectValue placeholder="Select..." />
                              </SelectTrigger>
                              <SelectContent>
                                {countries.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Select 
                              value={rule.shipTo} 
                              onValueChange={(v) => updateTaxCodeDefault(rule.id, { shipTo: v })}
                              disabled={!rule.vendorCountry}
                            >
                              <SelectTrigger className="w-[120px] h-8" data-testid={`select-ship-to-${idx}`}>
                                <SelectValue placeholder="Select..." />
                              </SelectTrigger>
                              <SelectContent>
                                {(regions[rule.vendorCountry as keyof typeof regions] || []).map(r => (
                                  <SelectItem key={r} value={r}>{r}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Select 
                              value={rule.taxCode} 
                              onValueChange={(v) => updateTaxCodeDefault(rule.id, { taxCode: v })}
                            >
                              <SelectTrigger className="w-[140px] h-8" data-testid={`select-tax-code-${idx}`}>
                                <SelectValue placeholder="Select..." />
                              </SelectTrigger>
                              <SelectContent>
                                {taxCodes.map(tc => <SelectItem key={tc.value} value={tc.value}>{tc.label}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Button variant="ghost" size="icon" onClick={() => removeTaxCodeDefault(rule.id)}>
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      {taxCodeDefaults.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center text-muted-foreground text-sm py-4">
                            No tax code defaults configured. Add a rule to auto-assign tax codes.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {activeSection === "governance" && (
            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">Delegation of Authority (DoA) Matrix</CardTitle>
                    <Button size="sm" variant="outline" onClick={addDoaTier} data-testid="button-add-tier">
                      <Plus className="h-3.5 w-3.5 mr-1" />
                      Add Tier
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[100px]">Min</TableHead>
                        <TableHead className="w-[100px]">Max</TableHead>
                        <TableHead>Required Approvers</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {doaTiers.map((tier, idx) => (
                        <TableRow key={tier.id}>
                          <TableCell>
                            <Input
                              type="number"
                              value={tier.minAmount}
                              onChange={(e) => updateDoaTier(tier.id, { minAmount: parseFloat(e.target.value) || 0 })}
                              className="w-20 h-8"
                              data-testid={`input-tier-min-${idx}`}
                            />
                          </TableCell>
                          <TableCell>
                            {tier.maxAmount !== null ? (
                              <Input
                                type="number"
                                value={tier.maxAmount}
                                onChange={(e) => updateDoaTier(tier.id, { maxAmount: parseFloat(e.target.value) || 0 })}
                                className="w-20 h-8"
                                data-testid={`input-tier-max-${idx}`}
                              />
                            ) : (
                              <span className="text-xs text-muted-foreground">∞</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {availableRoles.map(role => (
                                <Badge
                                  key={role}
                                  variant={tier.requiredRoles.includes(role) ? "default" : "outline"}
                                  className="cursor-pointer text-xs"
                                  onClick={() => toggleRole(tier.id, role)}
                                >
                                  {role}
                                </Badge>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Button variant="ghost" size="icon" onClick={() => removeDoaTier(tier.id)} disabled={doaTiers.length === 1}>
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Identity & Organization</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4">
                    <Label className="min-w-[140px] flex items-center">
                      Org Chart Source
                      <InfoTooltip content="Source for reporting hierarchy used in dynamic approval routing." />
                    </Label>
                    <Select value={orgChartSource} onValueChange={setOrgChartSource}>
                      <SelectTrigger className="w-[220px]" data-testid="select-org-source">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="identity_provider">Identity Provider (AD/SSO)</SelectItem>
                        <SelectItem value="manual">Manual Configuration</SelectItem>
                      </SelectContent>
                    </Select>
                    {orgChartSource === "identity_provider" && (
                      <Button variant="outline" size="sm" data-testid="button-map-attributes">
                        <ExternalLink className="h-3.5 w-3.5 mr-1" />
                        Map Attributes
                      </Button>
                    )}
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Label className="flex items-center">
                        Block Self-Approval
                        <InfoTooltip content="Prevent users from approving invoices they created or submitted (SoD compliance)." />
                      </Label>
                    </div>
                    <Switch checked={blockSelfApproval} onCheckedChange={setBlockSelfApproval} data-testid="switch-self-approval" />
                  </div>

                  <div className="flex items-center gap-4">
                    <Label className="min-w-[140px] flex items-center">
                      Approval Timeout
                      <InfoTooltip content="Days before escalation or reminder triggers." />
                    </Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="1"
                        max="30"
                        value={approvalTimeout}
                        onChange={(e) => setApprovalTimeout(e.target.value)}
                        className="w-16 h-8"
                        data-testid="input-timeout"
                      />
                      <span className="text-sm text-muted-foreground">days</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base">Exception Routing Matrix</CardTitle>
                      <CardDescription className="text-xs mt-0.5">Route exceptions to appropriate owners by type</CardDescription>
                    </div>
                    <Button size="sm" variant="outline" onClick={addExceptionRoute} data-testid="button-add-route">
                      <Plus className="h-3.5 w-3.5 mr-1" />
                      Add Route
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Exception Type</TableHead>
                        <TableHead>Route To</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {exceptionRoutes.map((route, idx) => (
                        <TableRow key={route.id}>
                          <TableCell>
                            <Select value={route.exceptionType} onValueChange={(v) => updateExceptionRoute(route.id, { exceptionType: v })}>
                              <SelectTrigger className="w-[180px] h-8" data-testid={`select-exception-type-${idx}`}>
                                <SelectValue placeholder="Select type..." />
                              </SelectTrigger>
                              <SelectContent>
                                {exceptionTypes.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Select value={route.owner} onValueChange={(v) => updateExceptionRoute(route.id, { owner: v })}>
                              <SelectTrigger className="w-[160px] h-8" data-testid={`select-exception-owner-${idx}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {ownerOptions.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Button variant="ghost" size="icon" onClick={() => removeExceptionRoute(route.id)} disabled={exceptionRoutes.length === 1}>
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {activeSection === "entities" && (
            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base">Connected Entities</CardTitle>
                      <CardDescription className="text-xs mt-0.5">
                        Override global settings per company code. Unset values inherit from Global Default.
                      </CardDescription>
                    </div>
                    <Button size="sm" variant="outline" data-testid="button-add-entity">
                      <Plus className="h-3.5 w-3.5 mr-1" />
                      Add Entity
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[80px]">Code</TableHead>
                        <TableHead>Entity Name</TableHead>
                        <TableHead>Country</TableHead>
                        <TableHead>Currency</TableHead>
                        <TableHead>Timezone</TableHead>
                        <TableHead>Overrides</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {entities.map((entity) => (
                        <TableRow key={entity.id} data-testid={`row-entity-${entity.entityCode}`}>
                          <TableCell className="font-mono font-medium">{entity.entityCode}</TableCell>
                          <TableCell>{entity.entityName}</TableCell>
                          <TableCell>{entity.country}</TableCell>
                          <TableCell>
                            <Select
                              value={entity.overrides.baseCurrency || ""}
                              onValueChange={(v) => updateEntityOverride(entity.id, "baseCurrency", v || undefined)}
                            >
                              <SelectTrigger className="w-[90px] h-8">
                                <SelectValue placeholder="Global" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="">Global ({baseCurrency})</SelectItem>
                                {currencies.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Select
                              value={entity.overrides.timezone || ""}
                              onValueChange={(v) => updateEntityOverride(entity.id, "timezone", v || undefined)}
                            >
                              <SelectTrigger className="w-[90px] h-8">
                                <SelectValue placeholder="Global" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="">Global</SelectItem>
                                {timezones.map(tz => <SelectItem key={tz.value} value={tz.value}>{tz.label}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            {Object.keys(entity.overrides).length > 0 ? (
                              <Badge variant="secondary" className="text-xs">
                                {Object.keys(entity.overrides).length} override{Object.keys(entity.overrides).length > 1 ? "s" : ""}
                              </Badge>
                            ) : (
                              <span className="text-xs text-muted-foreground">Inherits all</span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Entity Inheritance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-muted-foreground space-y-2">
                    <p>• Entities inherit all settings from <strong>Global Default</strong> unless explicitly overridden.</p>
                    <p>• Override settings by selecting specific values in the table above.</p>
                    <p>• Clear an override by selecting "Global" to restore inheritance.</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
