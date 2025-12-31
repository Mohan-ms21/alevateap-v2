import { createContext, useContext, useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Lightbulb, ChevronLeft, ChevronRight, X, HelpCircle } from "lucide-react";

const STORAGE_KEYS = {
  QUICK_GUIDE_SEEN: "alevate.quickGuide.v1",
  FEATURE_TIPS: "alevate.featureTips.v1",
  DID_YOU_KNOW_SEEN: "alevate.didYouKnow.v1",
};

interface GuideStep {
  title: string;
  description: string;
  icon?: React.ReactNode;
}

interface GuideManagerContextType {
  hasSeenQuickGuide: boolean;
  setQuickGuideSeen: () => void;
  showQuickGuide: () => void;
  hasSeenTip: (tipId: string) => boolean;
  markTipSeen: (tipId: string) => void;
  resetAllGuides: () => void;
}

const GuideManagerContext = createContext<GuideManagerContextType | null>(null);

export function useGuideManager() {
  const context = useContext(GuideManagerContext);
  if (!context) {
    throw new Error("useGuideManager must be used within GuideManagerProvider");
  }
  return context;
}

const quickGuideSteps: GuideStep[] = [
  {
    title: "Welcome to Alevate AP",
    description: "Your AI-powered accounts payable platform. Let's take a quick tour of the key features to help you get started.",
  },
  {
    title: "Invoice Processing",
    description: "Upload, capture, and process invoices with intelligent data extraction. Our AI automatically reads and validates invoice data.",
  },
  {
    title: "Exception Handling",
    description: "Manage discrepancies and exceptions efficiently. The system flags issues automatically and routes them to the right team member.",
  },
  {
    title: "Smart Approvals",
    description: "Configure multi-level approval workflows. Approvers can review and approve invoices from anywhere with full audit trails.",
  },
  {
    title: "AI Insights",
    description: "Get intelligent recommendations and analytics. The AI learns from your patterns to optimize processing and catch potential issues.",
  },
];

export function GuideManagerProvider({ children }: { children: React.ReactNode }) {
  const [hasSeenQuickGuide, setHasSeenQuickGuide] = useState(true);
  const [seenTips, setSeenTips] = useState<Set<string>>(new Set());
  const [isQuickGuideOpen, setIsQuickGuideOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const guideSeen = localStorage.getItem(STORAGE_KEYS.QUICK_GUIDE_SEEN);
    const tipsSeen = localStorage.getItem(STORAGE_KEYS.DID_YOU_KNOW_SEEN);

    if (!guideSeen) {
      setHasSeenQuickGuide(false);
      setTimeout(() => setIsQuickGuideOpen(true), 2500);
    } else {
      setHasSeenQuickGuide(true);
    }

    if (tipsSeen) {
      setSeenTips(new Set(JSON.parse(tipsSeen)));
    }
  }, []);

  const setQuickGuideSeen = () => {
    setHasSeenQuickGuide(true);
    localStorage.setItem(STORAGE_KEYS.QUICK_GUIDE_SEEN, "true");
    setIsQuickGuideOpen(false);
  };

  const showQuickGuide = () => {
    setCurrentStep(0);
    setIsQuickGuideOpen(true);
  };

  const hasSeenTip = (tipId: string) => seenTips.has(tipId);

  const markTipSeen = (tipId: string) => {
    const newSeenTips = new Set(seenTips);
    newSeenTips.add(tipId);
    setSeenTips(newSeenTips);
    localStorage.setItem(STORAGE_KEYS.DID_YOU_KNOW_SEEN, JSON.stringify(Array.from(newSeenTips)));
  };

  const resetAllGuides = () => {
    localStorage.removeItem(STORAGE_KEYS.QUICK_GUIDE_SEEN);
    localStorage.removeItem(STORAGE_KEYS.DID_YOU_KNOW_SEEN);
    localStorage.removeItem(STORAGE_KEYS.FEATURE_TIPS);
    setHasSeenQuickGuide(false);
    setSeenTips(new Set());
  };

  const handleNext = () => {
    if (currentStep < quickGuideSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setQuickGuideSeen();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <GuideManagerContext.Provider
      value={{
        hasSeenQuickGuide,
        setQuickGuideSeen,
        showQuickGuide,
        hasSeenTip,
        markTipSeen,
        resetAllGuides,
      }}
    >
      {children}

      <Dialog open={isQuickGuideOpen} onOpenChange={(open) => { if (!open) setQuickGuideSeen(); }}>
        <DialogContent className="sm:max-w-lg" data-testid="dialog-quick-guide">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="h-10 w-10 rounded-lg bg-[#E31B54]/10 flex items-center justify-center">
                <Lightbulb className="h-5 w-5 text-[#E31B54]" />
              </div>
              <DialogTitle className="text-xl">{quickGuideSteps[currentStep].title}</DialogTitle>
            </div>
            <DialogDescription className="text-base leading-relaxed pt-2">
              {quickGuideSteps[currentStep].description}
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center justify-center gap-1.5 py-4">
            {quickGuideSteps.map((_, index) => (
              <button
                key={index}
                className={`h-2 rounded-full transition-all duration-200 ${
                  index === currentStep ? "w-6 bg-[#E31B54]" : "w-2 bg-muted-foreground/30"
                }`}
                onClick={() => setCurrentStep(index)}
                data-testid={`guide-dot-${index}`}
              />
            ))}
          </div>

          <DialogFooter className="flex-row justify-between sm:justify-between gap-2">
            <Button
              variant="ghost"
              onClick={() => setQuickGuideSeen()}
              className="text-muted-foreground"
              data-testid="button-skip-guide"
            >
              Skip
            </Button>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handlePrev}
                disabled={currentStep === 0}
                data-testid="button-guide-prev"
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Back
              </Button>
              <Button
                onClick={handleNext}
                className="bg-[#E31B54] text-white"
                data-testid="button-guide-next"
              >
                {currentStep === quickGuideSteps.length - 1 ? "Get Started" : "Next"}
                {currentStep < quickGuideSteps.length - 1 && <ChevronRight className="h-4 w-4 ml-1" />}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </GuideManagerContext.Provider>
  );
}

interface DidYouKnowTipProps {
  tipId: string;
  title: string;
  description: string;
  children: React.ReactNode;
  side?: "top" | "right" | "bottom" | "left";
}

export function DidYouKnowTip({ tipId, title, description, children, side = "top" }: DidYouKnowTipProps) {
  const { hasSeenTip, markTipSeen } = useGuideManager();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!hasSeenTip(tipId)) {
      const timer = setTimeout(() => setIsOpen(true), 3000);
      return () => clearTimeout(timer);
    }
  }, [tipId, hasSeenTip]);

  const handleDismiss = () => {
    markTipSeen(tipId);
    setIsOpen(false);
  };

  if (hasSeenTip(tipId)) {
    return <>{children}</>;
  }

  return (
    <Tooltip open={isOpen} onOpenChange={setIsOpen}>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent
        side={side}
        className="max-w-xs p-0 overflow-hidden"
        data-testid={`tip-${tipId}`}
      >
        <div className="bg-[#E31B54] text-white px-3 py-1.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Lightbulb className="h-3.5 w-3.5" />
            <span className="text-xs font-medium">Did You Know?</span>
          </div>
          <button onClick={handleDismiss} className="hover:opacity-80 transition-opacity" data-testid={`button-dismiss-tip-${tipId}`}>
            <X className="h-3 w-3" />
          </button>
        </div>
        <div className="p-3 bg-popover text-popover-foreground">
          <p className="font-medium text-sm mb-1">{title}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </TooltipContent>
    </Tooltip>
  );
}

export function HelpButton() {
  const { showQuickGuide } = useGuideManager();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={showQuickGuide}
      className="h-8 w-8"
      data-testid="button-help"
    >
      <HelpCircle className="h-4 w-4" />
    </Button>
  );
}
