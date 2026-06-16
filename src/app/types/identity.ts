export type PersonaProfile = {
  id: string;
  label: string;
  story: string;
  palette: string;
  sampleSize: number;
  avgAge: number;
  typicalAmountBand: {
    p50: number;
    p75: number;
    p90: number;
  };
  preferredChannels: Record<string, number>;
  expectedPatterns: {
    salaryMonths: number;
    emiMonths: number;
    pensionMonths: number;
  };
  deviceTolerance: string;
  recoverySensitivity: string;
  stepUpThreshold: number;
};

export type RecurringObligation = {
  type: string;
  confidence: number;
  window: string;
  avgAmount: number;
};

export type CustomerTwinProfile = {
  id: string;
  customerId: string;
  accountId: string;
  displayName: string;
  personaId: string;
  personaLabel: string;
  zone: string;
  trustScore: number;
  riskLevel: string;
  personaReasoning: {
    scores: Record<string, number>;
    evidence: string[];
  };
  staticProfile: {
    age: number;
    relationshipYears: number;
    kycCompliant: string;
    mobileBanking: string;
    internetBanking: string;
    creditCardCount: number;
    loanCount: number;
    ruralBranch: string;
  };
  behavioralBaseline: {
    txnsObserved: number;
    preferredChannel: string;
    medianTxnHour: number;
    typicalAmountBand: {
      p50: number;
      p75: number;
      p90: number;
    };
    counterpartyDiversity: number;
    burstRatio: number;
    baselineConfidence: number;
  };
  financialRhythm: {
    salaryLikeMonths: number;
    pensionLikeMonths: number;
    emiMonths: number;
    recurringObligations: RecurringObligation[];
    creditDebitShape: {
      creditVolume: number;
      debitVolume: number;
      transferRatio: number;
      upiRatio: number;
    };
  };
  deviceBaseline: {
    familiarity: string;
    preferredDevices: string[];
    newDeviceTolerance: string;
  };
  riskToleranceProfile: {
    stepUpThreshold: number;
    recoverySensitivity: string;
    privacyMode: string;
  };
  explanations: {
    normal: string;
    abnormal: string;
  };
  dimensions: Array<{
    subject: string;
    score: number;
  }>;
  trustHistory: Array<{
    label: string;
    score: number;
  }>;
  devices: VerificationAction[];
};

export type AccountProfile = {
  accountId: string;
  customerId: string;
  personaId: string;
  accountStatus: string;
  productFamily: string;
  avgBalance: number;
  monthlyAvgBalance: number;
  dailyAvgBalance: number;
  channelMix: Record<string, number>;
  counterpartyDiversity: number;
  burstRatio: number;
  medianDebit: number;
  maxDebit: number;
};

export type TransactionEvent = {
  id: string;
  customerId: string;
  journey: "payment" | "recovery" | "onboarding";
  title: string;
  eventType: string;
  channel: string;
  amount: number;
  hour: number;
  isNewDevice: boolean;
  counterpartySpike: boolean;
  postMobileUpdateDays: number;
  notes: string;
  expectedOutcome: string;
  incomeMismatch?: boolean;
  weakKyc?: boolean;
  recurringGap?: boolean;
};

export type RiskSignal = {
  code: string;
  label: string;
  severity: "low" | "medium" | "high";
  scoreImpact: number;
  detail: string;
};

export type VerificationAction = {
  id: string;
  name: string;
  type: string;
  os: string;
  trust: number;
  status: string;
  lastSeen: string;
};

export type RiskDecision = {
  action: "allow" | "monitor" | "step_up" | "restrict" | "deny";
  riskScore: number;
  riskLevel: "low" | "medium" | "high" | "critical";
  triggeredSignals: RiskSignal[];
  personaComparison: string[];
  recommendedVerification: string;
  summary: string;
};

export type OnboardingAssessment = {
  journey: "onboarding";
  decision: RiskDecision;
  gatingChecks: Array<{
    label: string;
    passed: boolean;
  }>;
};

export type DashboardSummary = {
  sample: {
    transactions: number;
    accountsRepresented: number;
    channelsObserved: number;
    dateRange: {
      start: string;
      end: string;
    };
  };
  personaCounts: Record<string, number>;
  journeys: Record<string, number>;
  headlineMetrics: Array<{
    label: string;
    value: string;
  }>;
};
