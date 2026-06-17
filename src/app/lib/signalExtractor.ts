import type { RiskContext, SignalMap } from "../types/identity";

export function extractSignals(context: RiskContext): SignalMap {
  const amountBand = context.twin.typicalAmountBand;
  const amountDeviationRatio = amountBand.p75 > 0 ? context.event.amount / amountBand.p75 : 0;
  const hourGap = Math.abs(context.event.hour - context.twin.medianTxnHour);
  const sourceRisk = context.event.sourceRisk ?? "Low";
  const avgBalanceAnchor = Math.max(context.account.monthlyAvgBalance || context.account.avgBalance || 1, 1);
  const networkRatio = context.network.txnCount > 0 ? context.network.uniqueBeneficiaries / context.network.txnCount : 0;
  const transit = context.flow.transitMetrics;

  const device_new = !context.device.isKnown;
  const device_rooted = context.device.isRooted;
  const device_trust_low = context.device.trustScore < Math.max(60, context.device.averageTrustScore - 12);
  const device_compromised = device_rooted || context.device.status.toLowerCase() === "blocked";
  const location_new = !context.location.isKnown;
  const location_home = context.location.isHome;
  const location_trust_low = context.location.trustScore < Math.max(65, context.location.averageTrustScore - 10);
  const location_drift = !location_home || location_trust_low;
  const amount_spike = context.event.amount > amountBand.p90 * 1.35;
  const amount_shift = !amount_spike && context.event.amount > amountBand.p75 * 1.05;
  const velocity_spike =
    (context.profile.behavioralBaseline.burstRatio >= 0.004 && context.event.amount > amountBand.p75) ||
    (context.profile.behavioralBaseline.txnsObserved >= 15 && context.event.hour <= 5);
  const balance_shock = context.event.amount > avgBalanceAnchor * 0.45 || amountDeviationRatio >= 3.5;
  const activity_shift =
    context.event.channel.toLowerCase() !== context.twin.preferredChannel.toLowerCase() ||
    (context.event.journey === "payment" && context.profile.journeyBaseline.topJourneyType !== "PAYMENT");
  const baseline_confidence_low = context.twin.baselineConfidence < 0.7;
  const trust_decline = context.trust.trendDelta <= -8 || (context.event.trustShift ?? 0) <= -8;
  const trust_low = context.trust.currentScore < 60;
  const trust_stable = context.trust.currentScore >= 75 && context.trust.trendDelta >= -2;
  const recovery_flow = context.event.eventType === "PASSWORD_RESET" || context.event.eventType === "PIN_RESET" || context.event.journey === "recovery";
  const device_change_flow =
    context.event.eventType === "DEVICE_REGISTRATION" || context.event.eventType === "MOBILE_CHANGE" || context.event.eventType === "EMAIL_CHANGE" || context.event.journey === "device";
  const beneficiary_add_flow = context.event.eventType === "BENEFICIARY_ADD" || context.event.journey === "beneficiary";
  const high_risk_journey = context.journey.averageRisk >= 75;
  const journey_watch = !high_risk_journey && context.journey.averageRisk >= 55;
  const pass_through_risk = transit.passThroughRatio >= 0.85;
  const retention_low = transit.retentionRatio <= 0.2;
  const holding_duration_short = transit.holdingDurationMinutes <= 30;
  const transit_repetition = transit.transitCycleCount >= 3;
  const source_diversity_high = transit.sourceDiversity >= 3;
  const destination_diversity_high = transit.destinationDiversity >= 3 && networkRatio >= 0.4;
  const route_reuse = transit.routeReuseScore >= 55;
  const hop_count_high = transit.hopCount >= 3;
  const flow_similarity_high = route_reuse || (transit_repetition && destination_diversity_high);
  const network_risk_high = context.network.riskScore >= 3.5;
  const beneficiary_concentration =
    context.beneficiary.uniqueBeneficiaries > 0 && context.beneficiary.repeatBeneficiaryRatio < 0.35 && context.beneficiary.uniqueBeneficiaries >= 3;
  const fan_in_high = context.network.uniqueBeneficiaries >= 4 && context.profile.behavioralBaseline.counterpartyDiversity >= 0.75;
  const fan_out_high = context.network.txnCount >= 4 && networkRatio >= 0.45;
  const network_centrality_high = network_risk_high && (fan_in_high || fan_out_high);
  const new_beneficiary = context.beneficiary.isNew;
  const recent_context_change = context.event.postMobileUpdateDays <= 3;
  const time_anomaly = hourGap >= 8 || (context.event.hour <= 5 && context.twin.nightEventRatio <= 0.1);
  const night_activity = context.event.hour <= 5 || context.event.hour >= 23;

  return {
    device_new,
    device_primary: context.device.isPrimary,
    device_rooted,
    device_trust_low,
    device_compromised,
    location_new,
    location_home,
    location_trust_low,
    location_drift,
    amount_deviation_ratio: Number(amountDeviationRatio.toFixed(2)),
    amount_spike,
    amount_shift,
    velocity_spike,
    balance_shock,
    activity_shift,
    baseline_confidence_low,
    trust_decline,
    trust_low,
    trust_stable,
    recovery_flow,
    device_change_flow,
    beneficiary_add_flow,
    high_risk_journey,
    journey_watch,
    pass_through_risk,
    retention_low,
    holding_duration_short,
    transit_repetition,
    source_diversity_high,
    destination_diversity_high,
    route_reuse,
    hop_count_high,
    flow_similarity_high,
    network_risk_high,
    beneficiary_concentration,
    fan_in_high,
    fan_out_high,
    network_centrality_high,
    new_beneficiary,
    source_risk_high: sourceRisk === "High",
    source_risk_medium: sourceRisk === "Medium",
    recent_context_change,
    time_anomaly,
    night_activity,
    weak_kyc: Boolean(context.event.weakKyc),
    income_mismatch: Boolean(context.event.incomeMismatch),
    baseline_gap: Boolean(context.event.recurringGap) || baseline_confidence_low,
  };
}
