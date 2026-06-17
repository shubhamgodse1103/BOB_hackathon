import { customerProfileMap } from "../data/demoData";
import { buildRiskContext } from "./contextBuilder";
import { actionFromScore, severityFromScore, triggeredRulesToSignals, verificationForAction } from "./decisionEngine";
import { assessMuleLayers } from "./muleLayerEngine";
import { evaluateRules } from "./ruleEngine";
import { extractSignals } from "./signalExtractor";
import type { CustomerTwinProfile, OnboardingAssessment, RiskDecision, RiskContext, SignalMap, TransactionEvent } from "../types/identity";

function buildPersonaComparisons(context: RiskContext, signals: SignalMap): string[] {
  const comparisons: string[] = [];

  if (signals.device_new) {
    comparisons.push(`${context.customer.displayName} typically operates from ${context.device.knownDeviceCount} known device(s).`);
  }
  if (signals.location_drift) {
    comparisons.push(`${context.customer.displayName}'s home context is ${context.location.homeCity}, ${context.location.homeState}.`);
  }
  if (signals.amount_spike || signals.amount_shift) {
    comparisons.push(
      `Typical value band is INR ${Math.round(context.twin.typicalAmountBand.p50).toLocaleString()} to ${Math.round(context.twin.typicalAmountBand.p90).toLocaleString()}.`,
    );
  }
  if (signals.time_anomaly) {
    comparisons.push(`${context.customer.displayName} typically lands events near ${Math.round(context.twin.medianTxnHour)}:00.`);
  }
  if (signals.new_beneficiary) {
    comparisons.push(`The twin currently carries ${context.beneficiary.uniqueBeneficiaries} known beneficiaries.`);
  }

  return comparisons;
}

export function scoreEvent(profile: CustomerTwinProfile, event: TransactionEvent): RiskDecision {
  const context = buildRiskContext(profile, event);
  const signals = extractSignals(context);
  const triggeredRules = evaluateRules(context, signals);
  const { layers, overallScore } = assessMuleLayers(context, signals, triggeredRules);
  const action = actionFromScore(overallScore);
  const riskLevel = severityFromScore(overallScore);
  const triggeredSignals = triggeredRulesToSignals(triggeredRules);
  const personaComparison = buildPersonaComparisons(context, signals);

  return {
    action,
    riskScore: overallScore,
    riskLevel,
    triggeredSignals,
    personaComparison:
      personaComparison.length > 0
        ? personaComparison
        : [`${profile.displayName}'s current event stays inside the ${profile.personaLabel.toLowerCase()} trust envelope.`],
    recommendedVerification: verificationForAction(action),
    layerBreakdown: layers,
    summary:
      action === "allow"
        ? "Event remains aligned with the digital twin, so the platform keeps friction low."
        : `Risk elevated because ${triggeredSignals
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
    eventType: "ONBOARDING",
    channel: "digital_onboarding",
    amount: Math.max(profile.behavioralBaseline.typicalAmountBand.p90 * 1.2, 15000),
    hour: 1,
    isNewDevice: true,
    isPrimaryDevice: false,
    isRooted: false,
    counterpartySpike: profile.beneficiaryBaseline.uniqueBeneficiaries > 2,
    postMobileUpdateDays: 0,
    incomeMismatch: profile.staticProfile.segment !== "Premium" && profile.staticProfile.incomeBand.includes("Low"),
    weakKyc: profile.staticProfile.kycCompliant !== "Y",
    recurringGap: profile.behavioralBaseline.baselineConfidence < 0.7,
    notes: "Synthetic onboarding assessment grounded in the customer's device, trust, and identity context.",
    expectedOutcome: "restrict",
    sourceRisk: "High",
    deviceTrust: profile.deviceBaseline.avgTrustScore - 12,
    locationTrust: profile.locationBaseline.avgTrustScore - 10,
    isHomeLocation: false,
    journeyRiskScore: Math.max(70, profile.journeyBaseline.avgJourneyRisk),
    trustShift: profile.trustHistory.at(-1)?.score - profile.trustHistory[0]?.score,
    networkRiskScore: profile.networkBaseline.networkRiskScore,
    timestamp: new Date().toISOString(),
  };

  return {
    journey: "onboarding",
    decision: scoreEvent(profile, onboardingEvent),
    gatingChecks: [
      { label: "Strong KYC posture available", passed: profile.staticProfile.kycCompliant === "Y" },
      { label: "Trusted device already registered", passed: profile.deviceBaseline.deviceCount > 0 },
      { label: "Baseline confidence is mature", passed: profile.behavioralBaseline.baselineConfidence >= 0.7 },
    ],
  };
}
