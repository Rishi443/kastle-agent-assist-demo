export type TranscriptionProvider = "simulated" | "deepgram" | "openai-whisper";

export interface Loan {
  id: string;
  loanNumber: string;
  borrowerName: string;
  principalBalanceUsd: number;
  monthlyPaymentUsd: number;
  nextPaymentDueDateIso: string; // YYYY-MM-DD
  interestRatePercent: number;
  loanType: string; // e.g., Conventional Fixed 30y
  escrowBalanceUsd: number;
  delinquencyStatus: "current" | "delinquent" | "in-loss-mit";
  daysPastDue: number;
  lastPaymentDateIso: string;
  payoffAmountUsd: number;
  propertyAddress: string;
  servicer: string;
  // Contact Information
  borrowerPhone: string;
  borrowerEmail: string;
  preferredContact: "phone" | "email" | "mail";
  // Loan Terms
  originalLoanAmountUsd: number;
  originationDateIso: string;
  loanTermMonths: number; // e.g., 360 for 30 years
  maturityDateIso: string;
}

export interface TranscriptSegment {
  id: string;
  atMs: number;
  speaker: "agent" | "customer" | "system";
  text: string;
}

export interface CallRecord {
  id: string;
  loanId: string;
  startedAtIso: string;
  endedAtIso?: string;
  durationSeconds?: number;
  provider: TranscriptionProvider;
  transcript: TranscriptSegment[];
  summary?: string;
  sentimentScore?: number; // -1..1
  complianceScore?: number; // 0..100
  sentimentLabel?: "Negative" | "Neutral" | "Positive";
  // Snapshots captured at call start so history shows correct customer even if loan changes later
  borrowerNameSnapshot?: string;
  loanNumberSnapshot?: string;
  borrowerPhoneSnapshot?: string;
  borrowerEmailSnapshot?: string;
}

export interface CallAnalyticsSummary {
  totalCalls: number;
  avgHandleTimeSeconds: number;
  positivePercent: number;
  neutralPercent: number;
  negativePercent: number;
}

export interface AppSettings {
  defaultProvider: TranscriptionProvider;
  useLLMSummarizer: boolean;
  useLLMScoring: boolean;
}


