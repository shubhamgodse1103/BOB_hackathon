import type { LayerAssessment, RiskContext, SignalMap, TriggeredRule } from "../types/identity";

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

function severity(score: number): LayerAssessment["severity"] {
  if (score >= 85) return "critical";
  if (score >= 65) return "high";
  if (score >= 40) return "medium";
  return "low";
}

function buildLayer(
  id: LayerAssessment["id"],
  label: string,
  objective: string,
  score: number,
  signals: string[],
  summary: string,
): LayerAssessment {
  return {
    id,
    label,
    objective,
    score: Math.round(clamp(score)),
    severity: severity(score),
    signals,
    summary,
  };
}

export function assessMuleLayers(context: RiskContext, signals: SignalMap, triggeredRules: TriggeredRule[]) {
  const screeningSignals: string[] = [];
  let screeningScore = 0;
  if (signals.amount_spike) {
    screeningScore += 22;
    screeningSignals.push("Amount spike");
  } else if (signals.amount_shift) {
    screeningScore += 10;
    screeningSignals.push("Amount shift");
  }
  if (signals.velocity_spike) {
    screeningScore += 16;
    screeningSignals.push("Velocity spike");
  }
  if (signals.balance_shock) {
    screeningScore += 16;
    screeningSignals.push("Balance shock");
  }
  if (signals.activity_shift) {
    screeningScore += 24;
    screeningSignals.push("Activity shift");
  }

  const transitSignals: string[] = [];
  let transitScore = 0;
  if (signals.pass_through_risk) {
    transitScore += 28;
    transitSignals.push("Pass-through ratio pressure");
  }
  if (signals.retention_low) {
    transitScore += 22;
    transitSignals.push("Low retention ratio");
  }
  if (signals.holding_duration_short) {
    transitScore += 20;
    transitSignals.push("Estimated short holding duration");
  }
  if (signals.transit_repetition) {
    transitScore += 18;
    transitSignals.push("Repeated transit pattern");
  }

  const flowSignals: string[] = [];
  let flowScore = 0;
  if (signals.source_diversity_high) {
    flowScore += 16;
    flowSignals.push("Source diversity high");
  }
  if (signals.destination_diversity_high) {
    flowScore += 16;
    flowSignals.push("Destination diversity high");
  }
  if (signals.route_reuse) {
    flowScore += 24;
    flowSignals.push("Route reuse");
  }
  if (signals.hop_count_high) {
    flowScore += 14;
    flowSignals.push("High hop-count proxy");
  }
  if (signals.flow_similarity_high) {
    flowScore += 20;
    flowSignals.push("Repeated money trail similarity");
  }

  const identitySignals = triggeredRules.map((rule) => rule.name);
  const identityScore = clamp(triggeredRules.reduce((sum, rule) => sum + rule.score, 0));

  const networkSignals: string[] = [];
  let networkScore = 0;
  if (signals.network_risk_high) {
    networkScore += 28;
    networkSignals.push("Network risk high");
  }
  if (signals.fan_in_high) {
    networkScore += 18;
    networkSignals.push("Fan-in proxy high");
  }
  if (signals.fan_out_high) {
    networkScore += 18;
    networkSignals.push("Fan-out proxy high");
  }
  if (signals.network_centrality_high) {
    networkScore += 22;
    networkSignals.push("Centrality proxy high");
  }
  if (signals.beneficiary_concentration) {
    networkScore += 10;
    networkSignals.push("Beneficiary concentration");
  }

  const layers: LayerAssessment[] = [
    buildLayer(
      "screening",
      "Layer 1 · Transaction Screening",
      "Decide whether the transaction is abnormal enough to investigate further.",
      screeningScore,
      screeningSignals,
      screeningSignals.length
        ? `Screening opened the case because ${screeningSignals.slice(0, 2).join(" and ").toLowerCase()} broke the customer's normal money pattern.`
        : "Transaction screening found no meaningful first-pass anomaly.",
    ),
    buildLayer(
      "transit",
      "Layer 2 · Transit Detection",
      "Estimate whether the account is behaving like a transit account rather than a value-holding account.",
      transitScore,
      transitSignals,
      transitSignals.length
        ? `Transit heuristics indicate short-retention, quick-pass movement characteristics.`
        : "Transit heuristics do not currently point to strong pass-through behavior.",
    ),
    buildLayer(
      "flow",
      "Layer 3 · Money Flow Analysis",
      "Look for repeated flow routes, diversity patterns, and trail reuse across money movement proxies.",
      flowScore,
      flowSignals,
      flowSignals.length
        ? `Flow intelligence found patterns that resemble repeated or distributed money trails.`
        : "Money-flow proxies do not suggest a strong route-reuse or trail pattern.",
    ),
    buildLayer(
      "identity",
      "Layer 4 · Identity & Trust",
      "Use device, location, recovery, trust, and journey intelligence to strengthen or weaken the mule case.",
      identityScore,
      identitySignals,
      identitySignals.length
        ? `Identity intelligence increased confidence because ${identitySignals.slice(0, 2).join(" and ").toLowerCase()} fired.`
        : "Identity and trust context stayed close to the twin baseline.",
    ),
    buildLayer(
      "network",
      "Layer 5 · Network Analysis",
      "Estimate whether the account is part of a broader connected-risk cluster.",
      networkScore,
      networkSignals,
      networkSignals.length
        ? `Network intelligence indicates broader connected-risk exposure around this account.`
        : "Network indicators are currently quiet for this transaction path.",
    ),
  ];

  const overallScore = clamp(
    layers[0].score * 0.10 + layers[1].score * 0.30 + layers[2].score * 0.30 + layers[3].score * 0.15 + layers[4].score * 0.15,
  );

  return { layers, overallScore: Math.round(overallScore) };
}
