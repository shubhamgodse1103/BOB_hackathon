import type { RiskDecision, RiskSignal, TriggeredRule } from "../types/identity";

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

export function severityFromScore(score: number): RiskDecision["riskLevel"] {
  if (score >= 80) return "critical";
  if (score >= 60) return "high";
  if (score >= 35) return "medium";
  return "low";
}

export function actionFromScore(score: number): RiskDecision["action"] {
  if (score >= 85) return "deny";
  if (score >= 65) return "restrict";
  if (score >= 45) return "step_up";
  if (score >= 25) return "monitor";
  return "allow";
}

export function verificationForAction(action: RiskDecision["action"]) {
  switch (action) {
    case "deny":
      return "Block the journey, freeze sensitive actions, and escalate to fraud operations";
    case "restrict":
      return "Restrict high-risk actions and require manual verification";
    case "step_up":
      return "Trigger step-up MFA plus device and beneficiary confirmation";
    case "monitor":
      return "Allow with heightened monitoring and trust-curve observation";
    default:
      return "Allow seamlessly with passive telemetry only";
  }
}

export function calibrateRiskScore(rawScore: number, trustScore: number) {
  return clamp(rawScore - Math.max(0, trustScore - 72) * 0.28);
}

export function triggeredRulesToSignals(triggeredRules: TriggeredRule[]): RiskSignal[] {
  return triggeredRules.map((rule) => ({
    code: rule.id,
    label: rule.name,
    severity: rule.severity,
    scoreImpact: rule.score,
    detail: rule.detail,
  }));
}
