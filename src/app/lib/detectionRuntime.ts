import { customerProfileMap } from "../data/demoData";
import { buildFlow, buildTransitMetrics } from "./flowTracker";
import { scoreEvent } from "./riskEngine";
import type { CustomerTwinProfile, DetectionAlert, RiskDecision, TransactionEvent, TransactionSimulationInput } from "../types/identity";

function mapSimulationEventType(eventType: TransactionSimulationInput["eventType"]): TransactionEvent["eventType"] {
  switch (eventType) {
    case "TRANSFER":
      return "PAYMENT";
    case "BENEFICIARY_ADD":
      return "BENEFICIARY_ADD";
    case "PASSWORD_RESET":
      return "PASSWORD_RESET";
    case "DEVICE_CHANGE":
      return "DEVICE_REGISTRATION";
    default:
      return "LOGIN";
  }
}

function mapSimulationJourney(eventType: TransactionSimulationInput["eventType"]): string {
  switch (eventType) {
    case "TRANSFER":
      return "payment";
    case "BENEFICIARY_ADD":
      return "beneficiary";
    case "PASSWORD_RESET":
      return "recovery";
    case "DEVICE_CHANGE":
      return "device";
    default:
      return "session";
  }
}

export function buildSimulationEvent(profile: CustomerTwinProfile, input: TransactionSimulationInput): TransactionEvent {
  const locationTrust = input.isHomeLocation
    ? Math.round(profile.locationBaseline.avgTrustScore || 85)
    : Math.max(35, Math.round((profile.locationBaseline.avgTrustScore || 85) - 24));
  const deviceTrust = input.isNewDevice
    ? Math.max(40, Math.round((profile.deviceBaseline.avgTrustScore || 75) - 18))
    : Math.round(profile.deviceBaseline.avgTrustScore || 75);

  return {
    id: `SIM-${input.customerId}-${Date.now()}`,
    customerId: input.customerId,
    journey: mapSimulationJourney(input.eventType),
    title:
      input.eventType === "TRANSFER"
        ? "Simulated transfer"
        : input.eventType === "BENEFICIARY_ADD"
          ? "Simulated beneficiary add"
          : input.eventType === "PASSWORD_RESET"
            ? "Simulated password reset"
            : input.eventType === "DEVICE_CHANGE"
              ? "Simulated device change"
              : "Simulated login",
    eventType: mapSimulationEventType(input.eventType),
    channel: input.eventType.toLowerCase(),
    deviceId: input.deviceId,
    locationId: input.locationId,
    amount: input.amount,
    hour: input.hour,
    isNewDevice: input.isNewDevice,
    isPrimaryDevice: !input.isNewDevice,
    isRooted: false,
    counterpartySpike: input.isNewBeneficiary || input.eventType === "BENEFICIARY_ADD",
    postMobileUpdateDays: input.eventType === "PASSWORD_RESET" || input.eventType === "DEVICE_CHANGE" ? 1 : 30,
    notes: input.isNewBeneficiary
      ? `Simulated ${input.eventType.toLowerCase()} from customer UI with a new beneficiary path.`
      : `Simulated ${input.eventType.toLowerCase()} from customer UI against the stored twin baseline.`,
    expectedOutcome: "allow",
    sourceRisk:
      input.isNewDevice || !input.isHomeLocation || input.isNewBeneficiary || input.amount > profile.behavioralBaseline.typicalAmountBand.p90
        ? "Medium"
        : "Low",
    deviceTrust,
    locationTrust,
    isHomeLocation: input.isHomeLocation,
    journeyRiskScore:
      input.eventType === "PASSWORD_RESET"
        ? Math.max(72, profile.journeyBaseline.avgJourneyRisk)
        : input.eventType === "DEVICE_CHANGE"
          ? Math.max(68, profile.journeyBaseline.avgJourneyRisk)
          : profile.journeyBaseline.avgJourneyRisk,
    trustShift: profile.trustHistory.at(-1)?.score ? profile.trustHistory.at(-1)!.score - profile.trustHistory[0]!.score : 0,
    networkRiskScore: profile.networkBaseline.networkRiskScore,
    timestamp: new Date().toISOString(),
  };
}

export function simulateTransaction(input: TransactionSimulationInput): { profile: CustomerTwinProfile; event: TransactionEvent; decision: RiskDecision; alert: DetectionAlert } | null {
  const profile = customerProfileMap.get(input.customerId);
  if (!profile) return null;

  const event = buildSimulationEvent(profile, input);
  const decision = scoreEvent(profile, event);

  const alert: DetectionAlert = {
    id: event.id,
    customerId: profile.customerId,
    customerName: profile.displayName,
    personaLabel: profile.personaLabel,
    eventType: event.eventType,
    title: event.title,
    amount: event.amount,
    action: decision.action,
    riskScore: decision.riskScore,
    createdAt: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
    summary: decision.summary,
    triggeredSignals: decision.triggeredSignals,
    layerBreakdown: decision.layerBreakdown,
    flow: resultFlow(profile, event),
    transitMetrics: resultTransit(profile, event),
  };

  return { profile, event, decision, alert };
}

function resultFlow(profile: CustomerTwinProfile, event: TransactionEvent) {
  return buildFlow(profile, event);
}

function resultTransit(profile: CustomerTwinProfile, event: TransactionEvent) {
  const flow = buildFlow(profile, event);
  return buildTransitMetrics(profile, event, flow);
}

export function buildSeedAlerts(): DetectionAlert[] {
  return Array.from(customerProfileMap.values())
    .slice(0, 6)
    .map((profile, index) => {
      const alert = simulateTransaction({
        customerId: profile.customerId,
        accountId: profile.accountId,
        eventType: index % 2 === 0 ? "PASSWORD_RESET" : "TRANSFER",
        amount: Math.max(profile.behavioralBaseline.typicalAmountBand.p90 * (index % 2 === 0 ? 1.15 : 1.45), 12000),
        beneficiaryName: index % 2 === 0 ? "Known Beneficiary" : "Fresh Beneficiary",
        isNewBeneficiary: index % 2 === 1,
        deviceId: profile.deviceBaseline.primaryDeviceId || `seed-device-${index}`,
        isNewDevice: index % 3 === 0,
        locationId: profile.locations[0]?.id || `seed-location-${index}`,
        isHomeLocation: index % 3 !== 0,
        hour: index % 2 === 0 ? 2 : 11,
      });
      return alert?.alert;
    })
    .filter((item): item is DetectionAlert => Boolean(item))
    .sort((a, b) => b.riskScore - a.riskScore);
}
