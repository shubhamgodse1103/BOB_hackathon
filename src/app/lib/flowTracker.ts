import type { CustomerTwinProfile, Flow, TransactionEvent, TransitMetrics } from "../types/identity";

function safeRound(value: number, digits = 2) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function inferDestination(profile: CustomerTwinProfile, event: TransactionEvent) {
  if (event.counterpartySpike) {
    return "NEW-BENEFICIARY";
  }
  return profile.beneficiaries[0]?.name ?? "KNOWN-BENEFICIARY";
}

export function buildFlow(profile: CustomerTwinProfile, event: TransactionEvent): Flow {
  const sourceAccount =
    profile.personaId === "business-operator"
      ? "SRC-BUSINESS-POOL"
      : profile.personaId === "mobile-native-explorer"
        ? "SRC-UPI-POOL"
        : "SRC-RETAIL-POOL";
  const destinationAccount = inferDestination(profile, event);
  const path = [sourceAccount, profile.accountId, destinationAccount];

  if ((event.networkRiskScore ?? profile.networkBaseline.networkRiskScore) >= 4.2) {
    path.push("DOWNSTREAM-HOP");
  }

  return {
    flowId: `FLOW-${event.id}`,
    sourceAccount,
    currentAccount: profile.accountId,
    destinationAccount,
    amount: event.amount,
    startTime: event.timestamp ?? new Date().toISOString(),
    endTime: event.timestamp ?? new Date().toISOString(),
    path,
  };
}

export function buildTransitMetrics(profile: CustomerTwinProfile, event: TransactionEvent, flow: Flow): TransitMetrics {
  const avgBalance = Math.max(profile.networkBaseline.txnCount > 0 ? profile.networkBaseline.txnCount * 1000 : 1000, 1000);
  const incomingTotal =
    event.journey === "payment"
      ? Math.max(event.amount * (event.counterpartySpike ? 1.08 : 1.02), profile.behavioralBaseline.typicalAmountBand.p75)
      : Math.max(event.amount * 0.85, profile.behavioralBaseline.typicalAmountBand.p50);
  const outgoingTotal =
    event.journey === "payment" || event.journey === "beneficiary"
      ? event.amount
      : Math.max(event.amount * 0.65, profile.behavioralBaseline.typicalAmountBand.p50 * 0.6);
  const passThroughRatio = incomingTotal > 0 ? outgoingTotal / incomingTotal : 0;
  const remainingBalance = Math.max(avgBalance + incomingTotal - outgoingTotal, 0);
  const retentionRatio = incomingTotal > 0 ? remainingBalance / incomingTotal : 0;
  const holdingDurationMinutes =
    event.journey === "payment"
      ? event.counterpartySpike
        ? 18
        : 42
      : event.journey === "recovery"
        ? 12
        : 55;
  const transitCycleCount =
    profile.journeyBaseline.topJourneyType === "PAYMENT"
      ? Math.max(1, Math.round(profile.journeyBaseline.riskyJourneyCount / 2) + (event.counterpartySpike ? 1 : 0))
      : Math.max(1, profile.beneficiaryBaseline.uniqueBeneficiaries > 2 ? 2 : 1);
  const sourceDiversity = Math.max(1, Math.round(profile.networkBaseline.uniqueBeneficiaries / 1.5));
  const destinationDiversity = Math.max(1, profile.beneficiaryBaseline.uniqueBeneficiaries);
  const routeReuseScore = safeRound((profile.beneficiaryBaseline.repeatBeneficiaryRatio || 0) * 100 + (event.counterpartySpike ? 10 : 0));
  const hopCount = flow.path.length - 1;

  return {
    incomingTotal: safeRound(incomingTotal),
    outgoingTotal: safeRound(outgoingTotal),
    passThroughRatio: safeRound(passThroughRatio, 4),
    retentionRatio: safeRound(retentionRatio, 4),
    holdingDurationMinutes,
    transitCycleCount,
    sourceDiversity,
    destinationDiversity,
    routeReuseScore,
    hopCount,
  };
}
