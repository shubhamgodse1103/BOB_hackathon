import { ruleCatalog } from "./ruleCatalog";
import type { RiskContext, SignalMap, TriggeredRule } from "../types/identity";

export function evaluateRules(context: RiskContext, signals: SignalMap): TriggeredRule[] {
  return ruleCatalog
    .filter((rule) => rule.evaluate(signals, context))
    .map((rule) => ({
      id: rule.id,
      name: rule.name,
      severity: rule.severity,
      score: rule.score,
      detail: rule.detail,
      signalCodes: rule.signalCodes,
    }));
}
