import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Sparkles } from "lucide-react";
import { useState } from "react";

export default function Settings() {
  const [aiAgentMode, setAiAgentMode] = useState(false);

  return (
    <div className="space-y-6" data-testid="page-settings">
      <div>
        <h1 className="text-3xl font-semibold">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your application preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>AI Agent Mode</CardTitle>
            <CardDescription>
              Enable AI to automatically process invoices, suggest actions, and create business rules based on patterns
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Sparkles className={`h-5 w-5 ${aiAgentMode ? 'text-primary' : 'text-muted-foreground'}`} />
                <Label htmlFor="ai-agent-mode" className="text-sm font-medium cursor-pointer">
                  Enable AI Agent Mode
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch 
                  id="ai-agent-mode" 
                  checked={aiAgentMode} 
                  onCheckedChange={(checked) => {
                    setAiAgentMode(checked);
                    console.log('AI Agent Mode:', checked);
                  }}
                  data-testid="switch-ai-agent"
                />
                {aiAgentMode && (
                  <Badge variant="default">Active</Badge>
                )}
              </div>
            </div>
            
            {aiAgentMode && (
              <div className="bg-accent/50 rounded-md p-3 mt-4">
                <p className="text-sm">
                  AI Agent Mode is now active. The system will automatically analyze invoices, suggest optimizations, 
                  and create business rules based on detected patterns in your AP workflow.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
            <CardDescription>
              Configure how you receive notifications about invoices and approvals
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="email-notifications" className="text-sm font-medium cursor-pointer">
                Email Notifications
              </Label>
              <Switch id="email-notifications" defaultChecked data-testid="switch-email-notifications" />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="exception-alerts" className="text-sm font-medium cursor-pointer">
                Exception Alerts
              </Label>
              <Switch id="exception-alerts" defaultChecked data-testid="switch-exception-alerts" />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="approval-requests" className="text-sm font-medium cursor-pointer">
                Approval Requests
              </Label>
              <Switch id="approval-requests" defaultChecked data-testid="switch-approval-requests" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Display Preferences</CardTitle>
            <CardDescription>
              Customize how data is displayed in the application
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="compact-view" className="text-sm font-medium cursor-pointer">
                Compact Table View
              </Label>
              <Switch id="compact-view" data-testid="switch-compact-view" />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="show-confidence" className="text-sm font-medium cursor-pointer">
                Show AI Confidence Scores
              </Label>
              <Switch id="show-confidence" defaultChecked data-testid="switch-show-confidence" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
