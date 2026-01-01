import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import SettingsBreadcrumb from "@/components/SettingsBreadcrumb";
import { 
  BookOpen, Bot, Sparkles, Settings, DollarSign, ShieldCheck, 
  Plus, Trash2, Save, RotateCcw, Clock, Users, FileCheck, AlertTriangle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type AutonomousLevel = "rules-only" | "ai-assisted" | "ai-agents";
type DuplicateCheckMode = "strict" | "fuzzy";
type PostingDateLogic = "invoice_date" | "current_date_if_closed";
type OrgChartSource = "erp_sync" | "manual";
type MatchToleranceType = "3way" | "2way";

interface DoaTier {
  id: string;
  minAmount: number;
  maxAmount: number | null;
  requiredRoles: string[];
}

const autonomousLevels = [
  {
    id: "rules-only" as const,
    title: "Rules Only",
    description: "System follows predefined business rules. No AI involvement in decision making.",
    icon: BookOpen,
    features: ["Manual rule configuration", "Predictable behavior", "Full human control"],
  },
  {
    id: "ai-assisted" as const,
    title: "AI Assisted",
    description: "AI provides suggestions and recommendations. Humans approve all actions.",
    icon: Bot,
    features: ["AI suggestions", "Human approval required", "Learning from feedback"],
  },
  {
    id: "ai-agents" as const,
    title: "AI Agents",
    description: "Fully autonomous AI agents handle processing with human-in-the-loop for low confidence cases.",
    icon: Sparkles,
    features: ["Autonomous processing", "Exception handling", "Continuous learning"],
  },
];

const currencies = [
  { value: "USD", label: "USD - US Dollar" },
  { value: "EUR", label: "EUR - Euro" },
  { value: "GBP", label: "GBP - British Pound" },
  { value: "JPY", label: "JPY - Japanese Yen" },
  { value: "CHF", label: "CHF - Swiss Franc" },
];

const timezones = [
  { value: "UTC", label: "UTC" },
  { value: "America/New_York", label: "Eastern Time (ET)" },
  { value: "America/Chicago", label: "Central Time (CT)" },
  { value: "America/Denver", label: "Mountain Time (MT)" },
  { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
  { value: "Europe/London", label: "London (GMT)" },
  { value: "Europe/Berlin", label: "Central European (CET)" },
  { value: "Asia/Tokyo", label: "Japan (JST)" },
];

const dateFormats = [
  { value: "MM/DD/YYYY", label: "MM/DD/YYYY" },
  { value: "DD/MM/YYYY", label: "DD/MM/YYYY" },
  { value: "YYYY-MM-DD", label: "YYYY-MM-DD (ISO)" },
  { value: "DD.MM.YYYY", label: "DD.MM.YYYY" },
];

const availableRoles = [
  "AP Clerk",
  "AP Manager", 
  "Controller",
  "CFO",
  "Buyer",
  "Department Manager",
  "VP Finance",
  "CEO",
];

const exceptionOwners = [
  { value: "ap_manager", label: "AP Manager" },
  { value: "buyer", label: "Buyer" },
  { value: "controller", label: "Controller" },
  { value: "requester", label: "Original Requester" },
  { value: "cost_center_owner", label: "Cost Center Owner" },
];

export default function GlobalSettings() {
  const { toast } = useToast();
  
  // General & AI Settings
  const [autonomousLevel, setAutonomousLevel] = useState<AutonomousLevel>("ai-assisted");
  const [confidenceThreshold, setConfidenceThreshold] = useState([85]);
  const [baseCurrency, setBaseCurrency] = useState("USD");
  const [timezone, setTimezone] = useState("America/New_York");
  const [dateFormat, setDateFormat] = useState("MM/DD/YYYY");
  const [dataRetention, setDataRetention] = useState("7");

  // Posting & Finance Settings
  const [taxTolerance, setTaxTolerance] = useState("0.50");
  const [duplicateCheckMode, setDuplicateCheckMode] = useState<DuplicateCheckMode>("strict");
  const [postingDateLogic, setPostingDateLogic] = useState<PostingDateLogic>("invoice_date");

  // Approval Governance Settings
  const [doaTiers, setDoaTiers] = useState<DoaTier[]>([
    { id: "1", minAmount: 0, maxAmount: 10000, requiredRoles: ["AP Manager"] },
    { id: "2", minAmount: 10000, maxAmount: 50000, requiredRoles: ["Controller"] },
    { id: "3", minAmount: 50000, maxAmount: null, requiredRoles: ["CFO"] },
  ]);
  const [orgChartSource, setOrgChartSource] = useState<OrgChartSource>("erp_sync");
  const [blockSelfApproval, setBlockSelfApproval] = useState(true);
  const [approvalTimeout, setApprovalTimeout] = useState("3");
  const [matchToleranceType, setMatchToleranceType] = useState<MatchToleranceType>("3way");
  const [matchToleranceValue, setMatchToleranceValue] = useState("5");
  const [matchToleranceUnit, setMatchToleranceUnit] = useState<"percent" | "amount">("percent");
  const [enforce2WayMatch, setEnforce2WayMatch] = useState(false);
  const [defaultExceptionOwner, setDefaultExceptionOwner] = useState("ap_manager");

  const addDoaTier = () => {
    const lastTier = doaTiers[doaTiers.length - 1];
    const newMin = lastTier?.maxAmount || 0;
    setDoaTiers([...doaTiers, {
      id: Date.now().toString(),
      minAmount: newMin,
      maxAmount: null,
      requiredRoles: [],
    }]);
  };

  const removeDoaTier = (id: string) => {
    if (doaTiers.length > 1) {
      setDoaTiers(doaTiers.filter(t => t.id !== id));
    }
  };

  const updateDoaTier = (id: string, updates: Partial<DoaTier>) => {
    setDoaTiers(doaTiers.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const toggleRole = (tierId: string, role: string) => {
    const tier = doaTiers.find(t => t.id === tierId);
    if (!tier) return;
    
    const hasRole = tier.requiredRoles.includes(role);
    const newRoles = hasRole 
      ? tier.requiredRoles.filter(r => r !== role)
      : [...tier.requiredRoles, role];
    
    updateDoaTier(tierId, { requiredRoles: newRoles });
  };

  const handleSave = () => {
    toast({
      title: "Settings saved",
      description: "Your global settings have been updated successfully.",
    });
  };

  const handleReset = () => {
    setAutonomousLevel("ai-assisted");
    setConfidenceThreshold([85]);
    setBaseCurrency("USD");
    setTimezone("America/New_York");
    setDateFormat("MM/DD/YYYY");
    setDataRetention("7");
    setTaxTolerance("0.50");
    setDuplicateCheckMode("strict");
    setPostingDateLogic("invoice_date");
    setDoaTiers([
      { id: "1", minAmount: 0, maxAmount: 10000, requiredRoles: ["AP Manager"] },
      { id: "2", minAmount: 10000, maxAmount: 50000, requiredRoles: ["Controller"] },
      { id: "3", minAmount: 50000, maxAmount: null, requiredRoles: ["CFO"] },
    ]);
    setOrgChartSource("erp_sync");
    setBlockSelfApproval(true);
    setApprovalTimeout("3");
    setMatchToleranceType("3way");
    setMatchToleranceValue("5");
    setMatchToleranceUnit("percent");
    setEnforce2WayMatch(false);
    setDefaultExceptionOwner("ap_manager");
    
    toast({
      title: "Settings reset",
      description: "All settings have been restored to defaults.",
    });
  };

  const formatAmount = (amount: number | null) => {
    if (amount === null) return "No limit";
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: baseCurrency }).format(amount);
  };

  return (
    <div className="space-y-6" data-testid="page-global-settings">
      <SettingsBreadcrumb items={[{ label: "Global Settings" }]} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Global Settings</h1>
          <p className="text-muted-foreground text-sm mt-1">Configure system-wide behavior for invoice processing lifecycle</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleReset} data-testid="button-reset-defaults">
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset to Defaults
          </Button>
          <Button onClick={handleSave} data-testid="button-save-global">
            <Save className="h-4 w-4 mr-2" />
            Save Changes
          </Button>
        </div>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 max-w-lg">
          <TabsTrigger value="general" className="gap-2" data-testid="tab-general">
            <Settings className="h-4 w-4" />
            General & AI
          </TabsTrigger>
          <TabsTrigger value="posting" className="gap-2" data-testid="tab-posting">
            <DollarSign className="h-4 w-4" />
            Posting & Finance
          </TabsTrigger>
          <TabsTrigger value="approval" className="gap-2" data-testid="tab-approval">
            <ShieldCheck className="h-4 w-4" />
            Approval Governance
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Autonomous Level</CardTitle>
              <CardDescription>
                Choose how the AI system interacts with your invoice processing workflow
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup value={autonomousLevel} onValueChange={(v) => setAutonomousLevel(v as AutonomousLevel)} className="space-y-3">
                {autonomousLevels.map((level) => (
                  <label
                    key={level.id}
                    htmlFor={`level-${level.id}`}
                    className={`flex items-start gap-4 p-4 rounded-lg border cursor-pointer hover-elevate transition-colors ${
                      autonomousLevel === level.id ? "border-foreground bg-muted/50" : "border-border"
                    }`}
                    data-testid={`radio-level-${level.id}`}
                  >
                    <RadioGroupItem value={level.id} id={`level-${level.id}`} className="mt-1" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <level.icon className="h-4 w-4" />
                        <span className="font-medium">{level.title}</span>
                        {level.id === "ai-agents" && (
                          <Badge variant="secondary" className="text-xs">Recommended</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{level.description}</p>
                      <div className="flex flex-wrap gap-2">
                        {level.features.map((feature) => (
                          <span key={feature} className="text-xs bg-muted px-2 py-0.5 rounded">
                            {feature}
                          </span>
                        ))}
                      </div>
                    </div>
                  </label>
                ))}
              </RadioGroup>
            </CardContent>
          </Card>

          {(autonomousLevel === "ai-assisted" || autonomousLevel === "ai-agents") && (
            <Card>
              <CardHeader>
                <CardTitle>AI Confidence Threshold</CardTitle>
                <CardDescription>
                  Set the minimum confidence level required for AI to take autonomous actions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Confidence Threshold</Label>
                    <span className="font-mono text-lg font-semibold">{confidenceThreshold}%</span>
                  </div>
                  <Slider
                    value={confidenceThreshold}
                    onValueChange={setConfidenceThreshold}
                    min={50}
                    max={99}
                    step={1}
                    className="w-full"
                    data-testid="slider-confidence"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>More autonomous (50%)</span>
                    <span>More cautious (99%)</span>
                  </div>
                </div>

                <div className="bg-muted/50 rounded-md p-4 space-y-2">
                  <p className="text-sm font-medium">What this means:</p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• AI will act autonomously when confidence is above {confidenceThreshold}%</li>
                    <li>• Human review required for confidence below {confidenceThreshold}%</li>
                    <li>• Higher threshold = more human involvement, lower risk</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>System Defaults</CardTitle>
              <CardDescription>
                Configure default settings for currency, timezone, and date formatting
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Base Currency</Label>
                  <Select value={baseCurrency} onValueChange={setBaseCurrency}>
                    <SelectTrigger data-testid="select-currency">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {currencies.map(c => (
                        <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Timezone</Label>
                  <Select value={timezone} onValueChange={setTimezone}>
                    <SelectTrigger data-testid="select-timezone">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {timezones.map(tz => (
                        <SelectItem key={tz.value} value={tz.value}>{tz.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Date Format</Label>
                  <Select value={dateFormat} onValueChange={setDateFormat}>
                    <SelectTrigger data-testid="select-date-format">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {dateFormats.map(df => (
                        <SelectItem key={df.value} value={df.value}>{df.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Data Retention Period</Label>
                  <Select value={dataRetention} onValueChange={setDataRetention}>
                    <SelectTrigger data-testid="select-retention">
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
        </TabsContent>

        <TabsContent value="posting" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Tax Settings</CardTitle>
              <CardDescription>
                Configure tax variance tolerance for invoice processing
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="tax-tolerance">Tax Tolerance Amount</Label>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">$</span>
                    <Input 
                      id="tax-tolerance"
                      type="number" 
                      step="0.01"
                      value={taxTolerance} 
                      onChange={(e) => setTaxTolerance(e.target.value)}
                      className="w-32"
                      data-testid="input-tax-tolerance"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Allowable tax variance before flagging an exception
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Duplicate Detection</CardTitle>
              <CardDescription>
                Configure how the system identifies potential duplicate invoices
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup value={duplicateCheckMode} onValueChange={(v) => setDuplicateCheckMode(v as DuplicateCheckMode)} className="space-y-3">
                <label
                  htmlFor="dup-strict"
                  className={`flex items-start gap-4 p-4 rounded-lg border cursor-pointer hover-elevate ${
                    duplicateCheckMode === "strict" ? "border-foreground bg-muted/50" : "border-border"
                  }`}
                  data-testid="radio-duplicate-strict"
                >
                  <RadioGroupItem value="strict" id="dup-strict" className="mt-1" />
                  <div>
                    <span className="font-medium">Strict Match</span>
                    <p className="text-sm text-muted-foreground mt-1">
                      Exact match on Invoice Number + Supplier. Most restrictive, fewer false positives.
                    </p>
                  </div>
                </label>
                <label
                  htmlFor="dup-fuzzy"
                  className={`flex items-start gap-4 p-4 rounded-lg border cursor-pointer hover-elevate ${
                    duplicateCheckMode === "fuzzy" ? "border-foreground bg-muted/50" : "border-border"
                  }`}
                  data-testid="radio-duplicate-fuzzy"
                >
                  <RadioGroupItem value="fuzzy" id="dup-fuzzy" className="mt-1" />
                  <div>
                    <span className="font-medium">Fuzzy Match</span>
                    <p className="text-sm text-muted-foreground mt-1">
                      Match on Date + Amount within tolerance. Catches more duplicates but may flag false positives.
                    </p>
                  </div>
                </label>
              </RadioGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Posting Date Logic</CardTitle>
              <CardDescription>
                Define how posting dates are determined for invoices
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label>Posting Date Source</Label>
                <Select value={postingDateLogic} onValueChange={(v) => setPostingDateLogic(v as PostingDateLogic)}>
                  <SelectTrigger data-testid="select-posting-date">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="invoice_date">Use Invoice Date</SelectItem>
                    <SelectItem value="current_date_if_closed">Use Current Date if Period Closed</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  {postingDateLogic === "invoice_date" 
                    ? "Invoices will be posted with their original invoice date"
                    : "If the fiscal period is closed, the current date will be used for posting"}
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="approval" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Delegation of Authority (DoA) Matrix</CardTitle>
                  <CardDescription>
                    Define approval thresholds and required roles based on invoice amounts
                  </CardDescription>
                </div>
                <Button size="sm" variant="outline" onClick={addDoaTier} data-testid="button-add-tier">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Tier
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[150px]">Min Amount</TableHead>
                    <TableHead className="w-[150px]">Max Amount</TableHead>
                    <TableHead>Required Approvers</TableHead>
                    <TableHead className="w-[80px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {doaTiers.map((tier, index) => (
                    <TableRow key={tier.id} data-testid={`row-doa-tier-${index}`}>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <span className="text-muted-foreground">$</span>
                          <Input
                            type="number"
                            value={tier.minAmount}
                            onChange={(e) => updateDoaTier(tier.id, { minAmount: parseFloat(e.target.value) || 0 })}
                            className="w-28"
                            data-testid={`input-tier-min-${index}`}
                          />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          {tier.maxAmount !== null ? (
                            <>
                              <span className="text-muted-foreground">$</span>
                              <Input
                                type="number"
                                value={tier.maxAmount}
                                onChange={(e) => updateDoaTier(tier.id, { maxAmount: parseFloat(e.target.value) || 0 })}
                                className="w-28"
                                data-testid={`input-tier-max-${index}`}
                              />
                            </>
                          ) : (
                            <span className="text-sm text-muted-foreground">No limit</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1.5">
                          {availableRoles.map(role => (
                            <Badge
                              key={role}
                              variant={tier.requiredRoles.includes(role) ? "default" : "outline"}
                              className="cursor-pointer text-xs"
                              onClick={() => toggleRole(tier.id, role)}
                              data-testid={`badge-role-${role.toLowerCase().replace(/\s+/g, '-')}-${index}`}
                            >
                              {role}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeDoaTier(tier.id)}
                          disabled={doaTiers.length === 1}
                          data-testid={`button-remove-tier-${index}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              
              <div className="mt-4 p-3 bg-muted/50 rounded-md">
                <p className="text-sm font-medium mb-2">Current DoA Summary:</p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  {doaTiers.map((tier, i) => (
                    <li key={tier.id}>
                      • {formatAmount(tier.minAmount)} - {formatAmount(tier.maxAmount)}: {tier.requiredRoles.length > 0 ? tier.requiredRoles.join(", ") : "No approver assigned"}
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  <CardTitle>Organization Chart Source</CardTitle>
                </div>
                <CardDescription>
                  Define how reporting lines are determined for dynamic routing
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RadioGroup value={orgChartSource} onValueChange={(v) => setOrgChartSource(v as OrgChartSource)} className="space-y-3">
                  <label
                    htmlFor="org-erp"
                    className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer hover-elevate ${
                      orgChartSource === "erp_sync" ? "border-foreground bg-muted/50" : "border-border"
                    }`}
                    data-testid="radio-org-erp"
                  >
                    <RadioGroupItem value="erp_sync" id="org-erp" className="mt-0.5" />
                    <div>
                      <span className="font-medium text-sm">ERP Sync</span>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Automatically sync org hierarchy from connected ERP systems
                      </p>
                    </div>
                  </label>
                  <label
                    htmlFor="org-manual"
                    className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer hover-elevate ${
                      orgChartSource === "manual" ? "border-foreground bg-muted/50" : "border-border"
                    }`}
                    data-testid="radio-org-manual"
                  >
                    <RadioGroupItem value="manual" id="org-manual" className="mt-0.5" />
                    <div>
                      <span className="font-medium text-sm">Manual Configuration</span>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Manually define reporting relationships in the system
                      </p>
                    </div>
                  </label>
                </RadioGroup>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  <CardTitle>Approval Timeout</CardTitle>
                </div>
                <CardDescription>
                  Configure auto-escalation and reminder triggers
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="timeout-days">Days Before Escalation</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="timeout-days"
                        type="number"
                        min="1"
                        max="30"
                        value={approvalTimeout}
                        onChange={(e) => setApprovalTimeout(e.target.value)}
                        className="w-20"
                        data-testid="input-timeout-days"
                      />
                      <span className="text-sm text-muted-foreground">days</span>
                    </div>
                  </div>
                  <div className="bg-muted/50 rounded-md p-3">
                    <p className="text-xs text-muted-foreground">
                      After {approvalTimeout} days without action, the system will send reminders and may escalate to the next approver level.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <FileCheck className="h-5 w-5" />
                <CardTitle>Match Tolerance</CardTitle>
              </div>
              <CardDescription>
                Configure matching rules that trigger price variance exceptions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <RadioGroup value={matchToleranceType} onValueChange={(v) => setMatchToleranceType(v as MatchToleranceType)} className="space-y-3">
                  <label
                    htmlFor="match-3way"
                    className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer hover-elevate ${
                      matchToleranceType === "3way" ? "border-foreground bg-muted/50" : "border-border"
                    }`}
                    data-testid="radio-match-3way"
                  >
                    <RadioGroupItem value="3way" id="match-3way" className="mt-0.5" />
                    <div>
                      <span className="font-medium text-sm">3-Way Match</span>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Match PO, Goods Receipt, and Invoice for full verification
                      </p>
                    </div>
                  </label>
                  <label
                    htmlFor="match-2way"
                    className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer hover-elevate ${
                      matchToleranceType === "2way" ? "border-foreground bg-muted/50" : "border-border"
                    }`}
                    data-testid="radio-match-2way"
                  >
                    <RadioGroupItem value="2way" id="match-2way" className="mt-0.5" />
                    <div>
                      <span className="font-medium text-sm">2-Way Match</span>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Match PO and Invoice only (skip Goods Receipt)
                      </p>
                    </div>
                  </label>
                </RadioGroup>

                <div className="flex items-center gap-4">
                  <div className="space-y-2">
                    <Label>Tolerance Value</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        step="0.01"
                        value={matchToleranceValue}
                        onChange={(e) => setMatchToleranceValue(e.target.value)}
                        className="w-24"
                        data-testid="input-match-tolerance"
                      />
                      <Select value={matchToleranceUnit} onValueChange={(v) => setMatchToleranceUnit(v as "percent" | "amount")}>
                        <SelectTrigger className="w-28" data-testid="select-tolerance-unit">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="percent">Percent (%)</SelectItem>
                          <SelectItem value="amount">Amount ($)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5" />
                <CardTitle>Compliance Controls</CardTitle>
              </div>
              <CardDescription>
                Configure segregation of duties and approval enforcement
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <Label htmlFor="block-self" className="cursor-pointer font-medium">Block Self-Approval</Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Prevent users from approving invoices they created or submitted
                  </p>
                </div>
                <Switch
                  id="block-self"
                  checked={blockSelfApproval}
                  onCheckedChange={setBlockSelfApproval}
                  data-testid="switch-block-self-approval"
                />
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <Label htmlFor="enforce-2way" className="cursor-pointer font-medium">Enforce 2-Way Match</Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Require at least PO matching before approval can proceed
                  </p>
                </div>
                <Switch
                  id="enforce-2way"
                  checked={enforce2WayMatch}
                  onCheckedChange={setEnforce2WayMatch}
                  data-testid="switch-enforce-2way"
                />
              </div>

              <div className="space-y-2">
                <Label>Default Exception Owner</Label>
                <Select value={defaultExceptionOwner} onValueChange={setDefaultExceptionOwner}>
                  <SelectTrigger data-testid="select-exception-owner">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {exceptionOwners.map(owner => (
                      <SelectItem key={owner.value} value={owner.value}>{owner.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  User role that will be assigned to handle exceptions by default
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
