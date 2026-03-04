import {
  createContext,
  useContext,
  useState,
  type ReactNode
} from "react";

export type AIMode = "rules-only" | "ai-assisted" | "ai-agents";

interface SettingsContextValue {
  aiMode: AIMode;
  setAiMode: (mode: AIMode) => void;
  confidenceThreshold: number;
  setConfidenceThreshold: (value: number) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

const STORAGE_KEY_MODE = "alevate_ai_mode";
const STORAGE_KEY_THRESHOLD = "alevate_confidence_threshold";

function readStoredMode(): AIMode {
  try {
    const v = localStorage.getItem(STORAGE_KEY_MODE);
    if (v === "rules-only" || v === "ai-assisted" || v === "ai-agents") return v;
  } catch {}
  return "ai-assisted";
}

function readStoredThreshold(): number {
  try {
    const v = localStorage.getItem(STORAGE_KEY_THRESHOLD);
    if (v) {
      const n = parseInt(v, 10);
      if (!isNaN(n) && n >= 50 && n <= 99) return n;
    }
  } catch {}
  return 85;
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [aiMode, setAiModeState] = useState<AIMode>(readStoredMode);
  const [confidenceThreshold, setThresholdState] = useState<number>(readStoredThreshold);

  const setAiMode = (mode: AIMode) => {
    setAiModeState(mode);
    try {
      localStorage.setItem(STORAGE_KEY_MODE, mode);
    } catch {}
  };

  const setConfidenceThreshold = (n: number) => {
    setThresholdState(n);
    try {
      localStorage.setItem(STORAGE_KEY_THRESHOLD, String(n));
    } catch {}
  };

  return (
    <SettingsContext.Provider
      value={{ aiMode, setAiMode, confidenceThreshold, setConfidenceThreshold }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}
