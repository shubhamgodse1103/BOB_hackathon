import type { CustomerTwinProfile, RiskContext, TransactionEvent } from "../types/identity";
import { accountProfileMap } from "../data/demoData";
import { buildFlow, buildTransitMetrics } from "./flowTracker";

function findKnownDevice(profile: CustomerTwinProfile, event: TransactionEvent) {
  if (event.isNewDevice) return null;
  return (
    profile.devices.find((device) => device.id === event.deviceId) ??
    profile.devices.find((device) => device.id === profile.deviceBaseline.primaryDeviceId) ??
    profile.devices.find((device) => device.isPrimary) ??
    profile.devices[0] ??
    null
  );
}

function findKnownLocation(profile: CustomerTwinProfile, event: TransactionEvent) {
  if (event.locationId) {
    const exact = profile.locations.find((location) => location.id === event.locationId);
    if (exact) return exact;
  }
  if (event.isHomeLocation === false) {
    return profile.locations.find((location) => !location.isHome) ?? null;
  }
  return profile.locations.find((location) => location.isHome) ?? profile.locations[0] ?? null;
}

export function buildRiskContext(profile: CustomerTwinProfile, event: TransactionEvent): RiskContext {
  const accountProfile = accountProfileMap.get(profile.accountId);
  const trustDelta =
    profile.trustHistory.length >= 2 ? profile.trustHistory[profile.trustHistory.length - 1]!.score - profile.trustHistory[0]!.score : 0;
  const knownDevice = findKnownDevice(profile, event);
  const knownLocation = findKnownLocation(profile, event);
  const hasKnownBeneficiary = !event.counterpartySpike && profile.beneficiaries.length > 0;
  const flow = buildFlow(profile, event);
  const transitMetrics = buildTransitMetrics(profile, event, flow);

  return {
    event,
    customer: {
      customerId: profile.customerId,
      displayName: profile.displayName,
      personaId: profile.personaId,
      personaLabel: profile.personaLabel,
      trustScore: profile.trustScore,
      ...profile.staticProfile,
    },
    account: {
      accountId: profile.accountId,
      accountType: profile.staticProfile.accountType,
      accountStatus: profile.staticProfile.accountStatus,
      kycLevel: profile.staticProfile.kycLevel,
      relationshipYears: profile.staticProfile.relationshipYears,
      avgBalance: accountProfile?.avgBalance ?? 0,
      monthlyAvgBalance: accountProfile?.monthlyAvgBalance ?? 0,
      networkRiskScore: accountProfile?.networkRiskScore ?? profile.networkBaseline.networkRiskScore,
    },
    device: {
      deviceId: event.deviceId ?? knownDevice?.id ?? profile.deviceBaseline.primaryDeviceId,
      isKnown: !event.isNewDevice,
      isPrimary: Boolean(event.isPrimaryDevice ?? knownDevice?.isPrimary),
      isRooted: Boolean(event.isRooted ?? knownDevice?.rooted),
      trustScore: Math.round(event.deviceTrust ?? knownDevice?.trust ?? profile.deviceBaseline.avgTrustScore),
      status: knownDevice?.status ?? (event.isNewDevice ? "New" : "Active"),
      knownDeviceCount: profile.deviceBaseline.deviceCount,
      averageTrustScore: profile.deviceBaseline.avgTrustScore,
    },
    location: {
      locationId: event.locationId ?? knownLocation?.id ?? profile.locations[0]?.id ?? "unknown-location",
      isKnown: event.isHomeLocation !== false,
      isHome: Boolean(event.isHomeLocation),
      trustScore: Math.round(event.locationTrust ?? knownLocation?.trust ?? profile.locationBaseline.avgTrustScore),
      homeCity: profile.locationBaseline.homeCity,
      homeState: profile.locationBaseline.homeState,
      trustedLocationCount: profile.locationBaseline.trustedLocations.length,
      averageTrustScore: profile.locationBaseline.avgTrustScore,
    },
    beneficiary: {
      name: hasKnownBeneficiary ? profile.beneficiaries[0]?.name : "New Beneficiary",
      isNew: Boolean(event.counterpartySpike),
      uniqueBeneficiaries: profile.beneficiaryBaseline.uniqueBeneficiaries,
      repeatBeneficiaryRatio: profile.beneficiaryBaseline.repeatBeneficiaryRatio,
      knownBeneficiaries: profile.beneficiaries.map((item) => item.name),
    },
    twin: {
      baselineConfidence: profile.behavioralBaseline.baselineConfidence,
      typicalAmountBand: profile.behavioralBaseline.typicalAmountBand,
      medianTxnHour: profile.behavioralBaseline.medianTxnHour,
      nightEventRatio: profile.behavioralBaseline.nightEventRatio,
      preferredChannel: profile.behavioralBaseline.preferredChannel,
      counterpartyDiversity: profile.behavioralBaseline.counterpartyDiversity,
    },
    trust: {
      currentScore: profile.trustScore,
      trendDelta: trustDelta,
      history: profile.trustHistory,
    },
    journey: {
      currentJourney: event.journey,
      averageRisk: event.journeyRiskScore ?? profile.journeyBaseline.avgJourneyRisk,
      topJourneyType: profile.journeyBaseline.topJourneyType,
      riskyJourneyCount: profile.journeyBaseline.riskyJourneyCount,
    },
    network: {
      riskScore: event.networkRiskScore ?? profile.networkBaseline.networkRiskScore,
      uniqueBeneficiaries: profile.networkBaseline.uniqueBeneficiaries,
      txnCount: profile.networkBaseline.txnCount,
    },
    flow: {
      flow,
      transitMetrics,
    },
    profile,
  };
}
