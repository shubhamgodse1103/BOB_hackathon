import { customerProfileMap } from "../data/demoData";
import type { CustomerTwinProfile, OnboardingAssessment, RiskDecision, RiskSignal, TransactionEvent } from "../types/identity";

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

function severityFromScore(score: number): RiskDecision["riskLevel"] {
  if (score >= 80) return "critical";
  if (score >= 60) return "high";
  if (score >= 35) return "medium";
  return "low";
}

function actionFromScore(score: number): RiskDecision["action"] {
  if (score >= 85) return "deny";
  if (score >= 65) return "restrict";
  if (score >= 45) return "step_up";
  if (score >= 25) return "monitor";
  return "allow";
}

function verificationForAction(action: RiskDecision["action"]) {
  switch (action) {
    case "deny":
      return "Block journey and escalate to fraud review";
    case "restrict":
      return "Freeze high-risk action, require manual verification";
    case "step_up":
      return "Trigger step-up MFA plus device confirmation";
    case "monitor":
      return "Allow with silent monitoring and post-event audit";
    default:
      return "Allow seamlessly with passive telemetry only";
  }
}

function addSignal(signals: RiskSignal[], code: string, label: string, severity: RiskSignal["severity"], scoreImpact: number, detail: string) {
  signals.push({ code, label, severity, scoreImpact, detail });
}

export function scoreEvent(profile: CustomerTwinProfile, event: TransactionEvent): RiskDecision {
  const signals: RiskSignal[] = [];
  const comparisons: string[] = [];
  const medianBand = profile.behavioralBaseline.typicalAmountBand.p50 || 1;
  const p90Band = profile.behavioralBaseline.typicalAmountBand.p90 || medianBand * 2;

  if (event.isNewDevice) {
    const impact = profile.deviceBaseline.newDeviceTolerance === "strict" ? 24 : 18;
    addSignal(signals, "new_device", "New device usage", "high", impact, "Event originates from a device outside the trusted baseline.");
    comparisons.push(`${profile.displayName} typically uses ${profile.deviceBaseline.preferredDevices.join(" / ")}.`);
  }

  if (event.amount > p90Band * 1.8) {
    addSignal(signals, "amount_spike", "Unusual transaction amount", "high", 22, `Amount INR ${event.amount.toLocaleString()} exceeds persona's p90 amount band.`);
    comparisons.push(`Typical band for ${profile.personaLabel.toLowerCase()} is near INR ${Math.round(medianBand).toLocaleString()} to ${Math.round(p90Band).toLocaleString()}.`);
  } else if (event.amount > medianBand * 1.1 && event.amount > 0) {
    addSignal(signals, "amount_shift", "Moderate amount drift", "medium", 8, "Amount is above the customer's normal median but still plausible.");
  }

  const hourGap = Math.abs(event.hour - profile.behavioralBaseline.medianTxnHour);
  if (hourGap >= 8) {
    addSignal(signals, "time_anomaly", "Abnormal transaction timing", "medium", 12, `Event hour ${event.hour}:00 is far from baseline median hour ${Math.round(profile.behavioralBaseline.medianTxnHour)}.`);
    comparisons.push(`${profile.displayName} usually transacts near ${Math.round(profile.behavioralBaseline.medianTxnHour)}:00.`);
  }

  if (event.counterpartySpike) {
    addSignal(signals, "counterparty_spike", "Counterparty spike", "high", 14, "Counterparty network is broader than the expected daily pattern.");
  }

  if (event.channel === "FTD" || event.channel === "IPM") {
    if (profile.financialRhythm.creditDebitShape.transferRatio < 0.25) {
      addSignal(signals, "transfer_shift", "Transfer channel bias", "medium", 10, "Transfer-heavy event is inconsistent with the persona's normal channel mix.");
      comparisons.push(`${profile.personaLabel} baseline transfer ratio is ${Math.round(profile.financialRhythm.creditDebitShape.transferRatio * 100)}%.`);
    }
  }

  if (profile.behavioralBaseline.burstRatio >= 2 && event.amount > medianBand * 2) {
    addSignal(signals, "burst_risk", "Burst behavior exposure", "medium", 9, "Profile already shows clustered activity, so large deviations compound risk.");
  }

  if (event.postMobileUpdateDays <= 3) {
    addSignal(signals, "mobile_change", "Post-mobile-update risk", "high", 16, "Sensitive event landed shortly after contact detail change.");
  }

  if (event.journey === "recovery") {
    const impact = profile.riskToleranceProfile.recoverySensitivity === "very-high" ? 24 : 18;
    addSignal(signals, "recovery_mismatch", "Recovery inconsistency", "high", impact, "Recovery request conflicts with the account's recent normal behavior.");
  }

  if (event.journey === "onboarding") {
    if (event.weakKyc) {
      addSignal(signals, "weak_kyc", "Weak KYC proofing", "high", 20, "Digital onboarding lacks strong identity proofing confidence.");
    }
    if (event.incomeMismatch) {
      addSignal(signals, "income_mismatch", "Persona-income mismatch", "high", 18, "Declared activity level is inconsistent with persona-level financial rhythm.");
    }
    if (event.recurringGap) {
      addSignal(signals, "rhythm_gap", "Missing recurring rhythm", "medium", 11, "Expected salary/pension-style rhythm is absent for this onboarding pattern.");
    }
  }

  const rawScore = signals.reduce((sum, signal) => sum + signal.scoreImpact, 0);
  const calibratedScore = clamp(rawScore - Math.max(0, profile.trustScore - 70) * 0.35);
  const action = actionFromScore(calibratedScore);
  const riskLevel = severityFromScore(calibratedScore);

  return {
    action,
    riskScore: Math.round(calibratedScore),
    riskLevel,
    triggeredSignals: signals,
    personaComparison: comparisons.length
      ? comparisons
      : [`${profile.displayName}'s current event is aligned with the ${profile.personaLabel.toLowerCase()} baseline.`],
    recommendedVerification: verificationForAction(action),
    summary:
      action === "allow"
        ? "Event matches the digital twin baseline with low friction."
        : `Risk elevated because ${signals
            .slice(0, 2)
            .map((signal) => signal.label.toLowerCase())
            .join(" and ")}.`,
  };
}

export function assessOnboarding(customerId: string): OnboardingAssessment | null {
  const profile = customerProfileMap.get(customerId);
  if (!profile) return null;

  const onboardingEvent: TransactionEvent = {
    id: `${customerId}-ONBOARDING-ASSESSMENT`,
    customerId,
    journey: "onboarding",
    title: "Fresh onboarding assessment",
    eventType: "onboarding",
    channel: "digital_onboarding",
    amount: Math.max(profile.behavioralBaseline.typicalAmountBand.p90 * 1.5, 25000),
    hour: 2,
    isNewDevice: true,
    counterpartySpike: true,
    postMobileUpdateDays: 0,
    incomeMismatch: profile.personaId !== "small-business-owner",
    weakKyc: profile.staticProfile.kycCompliant !== "Y",
    recurringGap: profile.financialRhythm.salaryLikeMonths > 0 || profile.financialRhythm.pensionLikeMonths > 0,
    notes: "Synthetic onboarding evaluation generated from the customer twin.",
    expectedOutcome: "restrict",
  };

  return {
    journey: "onboarding",
    decision: scoreEvent(profile, onboardingEvent),
    gatingChecks: [
      { label: "Identity proofing completed", passed: profile.staticProfile.kycCompliant === "Y" },
      { label: "Income level fits persona rhythm", passed: !onboardingEvent.incomeMismatch },
      { label: "Trusted device present", passed: !onboardingEvent.isNewDevice },
    ],
  };
}
