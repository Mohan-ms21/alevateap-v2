import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import SettingsBreadcrumb from "@/components/SettingsBreadcrumb";
import { BookOpen, Bot, Sparkles, ShieldCheck, AlertTriangle } from "lucide-react";

type AutonomousLevel = "rules-only" | "ai-assisted" | "ai-agents";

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

export default function GlobalSettings() {
  const [autonomousLevel, setAutonomousLevel] = useState<AutonomousLevel>("ai-assisted");
  const [confidenceThreshold, setConfidenceThreshold] = useState([85]);
  const [autoApprovalEnabled, setAutoApprovalEnabled] = useState(true);
  const [safetyNetEnabled, setSafetyNetEnabled] = useState(true);

  return (
    <div className="space-y-6" data-testid="page-global-settings">
      <SettingsBreadcrumb items={[{ label: "Global Settings" }]} />

      <div>
        <h1 className="text-2xl font-semibold">Global Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Configure system-wide AI behavior and processing preferences</p>
      </div>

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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5" />
              <CardTitle>Safety Net</CardTitle>
            </div>
            <CardDescription>
              Override AI decisions based on configurable guardrails
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="safety-net" className="cursor-pointer">Enable Safety Net</Label>
              <Switch
                id="safety-net"
                checked={safetyNetEnabled}
                onCheckedChange={setSafetyNetEnabled}
                data-testid="switch-safety-net"
              />
            </div>
            {safetyNetEnabled && (
              <div className="bg-muted/50 rounded-md p-3">
                <p className="text-sm text-muted-foreground">
                  Safety Net will automatically stop or guide AI actions that violate your configured guardrails.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              <CardTitle>Auto-Approval</CardTitle>
            </div>
            <CardDescription>
              Automatically approve low-risk invoices that meet criteria
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="auto-approval" className="cursor-pointer">Enable Auto-Approval</Label>
              <Switch
                id="auto-approval"
                checked={autoApprovalEnabled}
                onCheckedChange={setAutoApprovalEnabled}
                data-testid="switch-auto-approval"
              />
            </div>
            {autoApprovalEnabled && (
              <div className="bg-muted/50 rounded-md p-3">
                <p className="text-sm text-muted-foreground">
                  Invoices matching all criteria will be automatically approved without manual review.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end gap-3">
        <Button variant="outline" data-testid="button-reset-defaults">Reset to Defaults</Button>
        <Button data-testid="button-save-global">Save Changes</Button>
      </div>
    </div>
  );
}
