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
    recoveryShare: number;
    deviceShiftShare: number;
    beneficiaryShare: number;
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
  detail?: string;
};

export type VerificationAction = {
  id: string;
  name: string;
  type: string;
  os: string;
  trust: number;
  status: string;
  lastSeen: string;
  isPrimary?: boolean;
  rooted?: boolean;
};

export type TrustedLocation = {
  id: string;
  name: string;
  trust: number;
  isHome: boolean;
  lastSeen: string;
};

export type BeneficiaryProfile = {
  id: string;
  name: string;
  txnCount: number;
  relationship: string;
};

export type JourneyPattern = {
  type: string;
  score: number;
  events: number;
  label: string;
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
    gender: string;
    occupation: string;
    incomeBand: string;
    segment: string;
    riskTier: string;
    relationshipYears: number;
    customerSince: string;
    kycCompliant: string;
    kycLevel: string;
    accountType: string;
    accountStatus: string;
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
    highRiskEventRate: number;
    nightEventRatio: number;
    eventWindowDays: number;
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
    deviceCount: number;
    primaryDeviceId: string;
    avgTrustScore: number;
    trustedDeviceRatio: number;
    rootedDevices: number;
  };
  locationBaseline: {
    homeCity: string;
    homeState: string;
    avgTrustScore: number;
    trustedLocations: TrustedLocation[];
    travelTolerance: string;
  };
  beneficiaryBaseline: {
    uniqueBeneficiaries: number;
    repeatBeneficiaryRatio: number;
    topBeneficiaries: BeneficiaryProfile[];
  };
  journeyBaseline: {
    avgJourneyRisk: number;
    topJourneyType: string;
    riskyJourneyCount: number;
    journeyPatterns: JourneyPattern[];
  };
  networkBaseline: {
    uniqueBeneficiaries: number;
    txnCount: number;
    networkRiskScore: number;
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
  locations: TrustedLocation[];
  beneficiaries: BeneficiaryProfile[];
  journeys: JourneyPattern[];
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
  networkRiskScore: number;
  beneficiaryCount: number;
};

export type TransactionEvent = {
  id: string;
  customerId: string;
  journey: string;
  title: string;
  eventType: string;
  channel: string;
  deviceId?: string;
  locationId?: string;
  amount: number;
  hour: number;
  isNewDevice: boolean;
  isPrimaryDevice?: boolean;
  isRooted?: boolean;
  counterpartySpike: boolean;
  postMobileUpdateDays: number;
  notes: string;
  expectedOutcome: string;
  incomeMismatch?: boolean;
  weakKyc?: boolean;
  recurringGap?: boolean;
  sourceRisk?: string;
  deviceTrust?: number;
  locationTrust?: number;
  isHomeLocation?: boolean;
  journeyRiskScore?: number;
  trustShift?: number;
  networkRiskScore?: number;
  timestamp?: string;
};

export type RiskSignal = {
  code: string;
  label: string;
  severity: "low" | "medium" | "high";
  scoreImpact: number;
  detail: string;
};

export type RiskDecision = {
  action: "allow" | "monitor" | "step_up" | "restrict" | "deny";
  riskScore: number;
  riskLevel: "low" | "medium" | "high" | "critical";
  triggeredSignals: RiskSignal[];
  personaComparison: string[];
  recommendedVerification: string;
  summary: string;
  layerBreakdown?: LayerAssessment[];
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
    customers: number;
    accounts: number;
    devices: number;
    locations: number;
    beneficiaries: number;
    events: number;
    journeys: number;
    trustSeries: number;
    filesUsed: number;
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

export type TransactionSimulationInput = {
  customerId: string;
  accountId: string;
  eventType: "TRANSFER" | "BENEFICIARY_ADD" | "PASSWORD_RESET" | "DEVICE_CHANGE" | "LOGIN";
  amount: number;
  beneficiaryName?: string;
  isNewBeneficiary: boolean;
  deviceId: string;
  isNewDevice: boolean;
  locationId: string;
  isHomeLocation: boolean;
  hour: number;
};

export type DetectionAlert = {
  id: string;
  customerId: string;
  customerName: string;
  personaLabel: string;
  eventType: string;
  title: string;
  amount: number;
  action: RiskDecision["action"];
  riskScore: number;
  createdAt: string;
  summary: string;
  triggeredSignals: RiskSignal[];
  layerBreakdown?: LayerAssessment[];
  flow?: Flow;
  transitMetrics?: TransitMetrics;
};

export type RiskContext = {
  event: TransactionEvent;
  customer: CustomerTwinProfile["staticProfile"] & {
    customerId: string;
    displayName: string;
    personaId: string;
    personaLabel: string;
    trustScore: number;
  };
  account: {
    accountId: string;
    accountType: string;
    accountStatus: string;
    kycLevel: string;
    relationshipYears: number;
    avgBalance: number;
    monthlyAvgBalance: number;
    networkRiskScore: number;
  };
  device: {
    deviceId: string;
    isKnown: boolean;
    isPrimary: boolean;
    isRooted: boolean;
    trustScore: number;
    status: string;
    knownDeviceCount: number;
    averageTrustScore: number;
  };
  location: {
    locationId: string;
    isKnown: boolean;
    isHome: boolean;
    trustScore: number;
    homeCity: string;
    homeState: string;
    trustedLocationCount: number;
    averageTrustScore: number;
  };
  beneficiary: {
    name?: string;
    isNew: boolean;
    uniqueBeneficiaries: number;
    repeatBeneficiaryRatio: number;
    knownBeneficiaries: string[];
  };
  twin: {
    baselineConfidence: number;
    typicalAmountBand: CustomerTwinProfile["behavioralBaseline"]["typicalAmountBand"];
    medianTxnHour: number;
    nightEventRatio: number;
    preferredChannel: string;
    counterpartyDiversity: number;
  };
  trust: {
    currentScore: number;
    trendDelta: number;
    history: CustomerTwinProfile["trustHistory"];
  };
  journey: {
    currentJourney: string;
    averageRisk: number;
    topJourneyType: string;
    riskyJourneyCount: number;
  };
  network: {
    riskScore: number;
    uniqueBeneficiaries: number;
    txnCount: number;
  };
  flow: {
    flow: Flow;
    transitMetrics: TransitMetrics;
  };
  profile: CustomerTwinProfile;
};

export type SignalValue = boolean | number | string;

export type SignalMap = {
  device_new: boolean;
  device_primary: boolean;
  device_rooted: boolean;
  device_trust_low: boolean;
  device_compromised: boolean;
  location_new: boolean;
  location_home: boolean;
  location_trust_low: boolean;
  location_drift: boolean;
  amount_deviation_ratio: number;
  amount_spike: boolean;
  amount_shift: boolean;
  velocity_spike: boolean;
  balance_shock: boolean;
  activity_shift: boolean;
  baseline_confidence_low: boolean;
  trust_decline: boolean;
  trust_low: boolean;
  trust_stable: boolean;
  recovery_flow: boolean;
  device_change_flow: boolean;
  beneficiary_add_flow: boolean;
  high_risk_journey: boolean;
  journey_watch: boolean;
  pass_through_risk: boolean;
  retention_low: boolean;
  holding_duration_short: boolean;
  transit_repetition: boolean;
  source_diversity_high: boolean;
  destination_diversity_high: boolean;
  route_reuse: boolean;
  hop_count_high: boolean;
  flow_similarity_high: boolean;
  network_risk_high: boolean;
  beneficiary_concentration: boolean;
  fan_in_high: boolean;
  fan_out_high: boolean;
  network_centrality_high: boolean;
  new_beneficiary: boolean;
  source_risk_high: boolean;
  source_risk_medium: boolean;
  recent_context_change: boolean;
  time_anomaly: boolean;
  night_activity: boolean;
  weak_kyc: boolean;
  income_mismatch: boolean;
  baseline_gap: boolean;
};

export type RuleDefinition = {
  id: string;
  name: string;
  severity: RiskSignal["severity"];
  score: number;
  signalCodes: Array<keyof SignalMap>;
  detail: string;
  evaluate: (signals: SignalMap, context: RiskContext) => boolean;
};

export type TriggeredRule = {
  id: string;
  name: string;
  severity: RiskSignal["severity"];
  score: number;
  detail: string;
  signalCodes: Array<keyof SignalMap>;
};

export type LayerAssessment = {
  id: "screening" | "transit" | "flow" | "identity" | "network";
  label: string;
  objective: string;
  score: number;
  severity: "low" | "medium" | "high" | "critical";
  signals: string[];
  summary: string;
};

export type Flow = {
  flowId: string;
  sourceAccount: string;
  currentAccount: string;
  destinationAccount: string;
  amount: number;
  startTime: string;
  endTime?: string;
  path: string[];
};

export type TransitMetrics = {
  incomingTotal: number;
  outgoingTotal: number;
  passThroughRatio: number;
  retentionRatio: number;
  holdingDurationMinutes: number;
  transitCycleCount: number;
  sourceDiversity: number;
  destinationDiversity: number;
  routeReuseScore: number;
  hopCount: number;
};
