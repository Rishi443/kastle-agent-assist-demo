import { create } from "zustand";
import { persist } from "zustand/middleware";
import { AppSettings, CallRecord, Loan, TranscriptionProvider } from "./types";
import { sampleLoan, seedCalls } from "./fixtures";

interface AppState {
  loan: Loan;
  calls: CallRecord[];
  activeCallId?: string;
  settings: AppSettings;
  setSettings: (s: Partial<AppSettings>) => void;
  addCall: (c: CallRecord) => void;
  updateCall: (id: string, data: Partial<CallRecord>) => void;
  updateLoan: (data: Partial<Loan>) => void;
  setActiveCallId: (id?: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      loan: sampleLoan,
      calls: seedCalls,
      activeCallId: undefined,
      settings: {
        defaultProvider: "simulated",
        useLLMSummarizer: true,
        useLLMScoring: true,
      },
      setSettings: (s) => set({ settings: { ...get().settings, ...s } }),
      addCall: (c) => set({ calls: [c, ...get().calls] }),
      updateCall: (id, data) =>
        set({ calls: get().calls.map((c) => (c.id === id ? { ...c, ...data } : c)) }),
      updateLoan: (data) => set({ loan: { ...get().loan, ...data } }),
      setActiveCallId: (id) => set({ activeCallId: id }),
    }),
    { name: "agent-assist-demo-store-v2-sep22" }
  )
);

export const providerLabel = (p: TranscriptionProvider): string => {
  if (p === "deepgram") return "Deepgram";
  if (p === "openai-whisper") return "OpenAI Whisper";
  return "Simulated";
};


