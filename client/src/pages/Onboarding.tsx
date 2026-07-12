import OnboardingChatbot from "@/components/OnboardingChatbot";
import BusinessRuleCard from "@/components/BusinessRuleCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, FileText, Sparkles } from "lucide-react";
import { useState } from "react";

export default function Onboarding() {
  const [chatbotOpen, setChatbotOpen] = useState(true);
  const [chatbotMinimized, setChatbotMinimized] = useState(false);

  return (
    <div className="space-y-6" data-testid="page-onboarding">
      <div>
        <h1 className="text-2xl font-semibold">AI Assisted Onboarding</h1>
        <p className="text-muted-foreground mt-0.5 text-sm">Configure your AP automation with AI assistance</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="hover-elevate cursor-pointer" data-testid="card-chat-setup">
          <CardHeader>
            <Sparkles className="h-8 w-8 text-primary mb-2" />
            <CardTitle>Chat with AI Assistant</CardTitle>
            <CardDescription>
              Describe your business rules in plain English and let AI create them for you
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              className="w-full" 
              onClick={() => {
                setChatbotOpen(true);
                setChatbotMinimized(false);
              }}
              data-testid="button-open-chat"
            >
              Start Conversation
            </Button>
          </CardContent>
        </Card>

        <Card className="hover-elevate cursor-pointer" data-testid="card-upload-matrix">
          <CardHeader>
            <Upload className="h-8 w-8 text-primary mb-2" />
            <CardTitle>Upload Documents</CardTitle>
            <CardDescription>
              Upload approval matrices, contracts, or policies for AI to analyze and suggest rules
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full" data-testid="button-upload-docs">
              <FileText className="h-4 w-4 mr-2" />
              Choose Files
            </Button>
          </CardContent>
        </Card>

        <Card className="hover-elevate cursor-pointer" data-testid="card-analyze-history">
          <CardHeader>
            <Sparkles className="h-8 w-8 text-primary mb-2" />
            <CardTitle>Analyze Invoice History</CardTitle>
            <CardDescription>
              Let AI review your past invoices and recommend automation rules
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full" data-testid="button-analyze-history">
              Analyze & Recommend
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-3">
        <h2 className="text-xl font-semibold">AI-Generated Rules</h2>
        <p className="text-muted-foreground text-sm">
          These rules were created based on your historical data and uploaded documents. Review and activate them below.
        </p>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
          <BusinessRuleCard 
            name="Auto-Approve Small Purchases"
            description="Automatically approve invoices under $500 from verified suppliers with matching PO numbers."
            ruleType="Auto-Approval"
            isActive={false}
            aiGenerated={true}
            onToggle={(active) => console.log('Toggle:', active)}
            onEdit={() => console.log('Edit rule')}
            onDelete={() => console.log('Delete rule')}
          />
          <BusinessRuleCard 
            name="Route High-Value to CFO"
            description="Send invoices over $10,000 to CFO for additional approval regardless of other criteria."
            ruleType="Routing Rule"
            isActive={false}
            aiGenerated={true}
            onToggle={(active) => console.log('Toggle:', active)}
            onEdit={() => console.log('Edit rule')}
            onDelete={() => console.log('Delete rule')}
          />
          <BusinessRuleCard 
            name="Flag Price Variances"
            description="Create exception for invoices with >10% price variance from PO line items."
            ruleType="Exception Rule"
            isActive={false}
            aiGenerated={true}
            onToggle={(active) => console.log('Toggle:', active)}
            onEdit={() => console.log('Edit rule')}
            onDelete={() => console.log('Delete rule')}
          />
        </div>
      </div>

      {chatbotOpen && (
        <OnboardingChatbot
          isOpen={chatbotOpen}
          isMinimized={chatbotMinimized}
          onClose={() => setChatbotOpen(false)}
          onToggleMinimize={() => setChatbotMinimized(!chatbotMinimized)}
        />
      )}
    </div>
  );
}
