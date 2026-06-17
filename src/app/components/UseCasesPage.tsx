import { useMemo, useState } from "react";
import { ArrowRight, ChevronRight, CreditCard, KeyRound, ShieldAlert, Smartphone, UserPlus } from "lucide-react";
import { customerProfileMap, riskEvents } from "../data/demoData";
import { assessOnboarding, scoreEvent } from "../lib/riskEngine";
import type { OnboardingAssessment, RiskDecision, TransactionEvent } from "../types/identity";

const iconMap = {
  payment: Smartphone,
  recovery: KeyRound,
  onboarding: UserPlus,
  login: ShieldAlert,
  default: CreditCard,
};

type ScenarioEntry = {
  id: string;
  title: string;
  journey: string;
  profileName: string;
  personaLabel: string;
  notes: string;
  decision: RiskDecision;
  riskTags: string[];
  expectedOutcome: string;
  amount?: number;
};

function TrustDropChart({ values, color }: { values: number[]; color: string }) {
  const width = 220;
  const height = 64;
  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * width;
      const y = height - (value / 100) * height;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg width={width} height={height} className="w-full">
      <polyline points={points} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {values.map((value, index) => {
        const x = (index / (values.length - 1)) * width;
        const y = height - (value / 100) * height;
        return <circle key={`${value}-${index}`} cx={x} cy={y} r="3" fill={color} />;
      })}
    </svg>
  );
}

function mapTags(event: TransactionEvent, onboarding?: OnboardingAssessment): string[] {
  if (onboarding) {
    return ["KYC fraud", "Onboarding risk", "Device trust", "Journey risk"];
  }

  const tags = new Set<string>();

  if (event.journey === "recovery") tags.add("Suspicious recovery");
  if (event.journey === "payment") tags.add("Behavioral anomaly");
  if (event.isNewDevice) tags.add("New device risk");
  if (event.counterpartySpike) tags.add("Beneficiary anomaly");
  if ((event.amount ?? 0) > 0) tags.add("Transaction risk");
  if (event.journey === "payment" && event.isNewDevice) tags.add("ATO preparation");

  return Array.from(tags);
}

export function UseCasesPage() {
  const scenarioEntries = useMemo(() => {
    const eventScenarios: ScenarioEntry[] = riskEvents
      .map((event) => {
        const profile = customerProfileMap.get(event.customerId);
        if (!profile) return null;

        const decision = scoreEvent(profile, event);

        return {
          id: event.id,
          title: event.title,
          journey: event.journey,
          profileName: profile.displayName,
          personaLabel: profile.personaLabel,
          notes: event.notes,
          decision,
          riskTags: mapTags(event),
          expectedOutcome: event.expectedOutcome,
          amount: event.amount,
        };
      })
      .filter((entry): entry is ScenarioEntry => Boolean(entry))
      .sort((a, b) => b.decision.riskScore - a.decision.riskScore);

    const onboardingProfile = Array.from(customerProfileMap.keys())[0];
    const onboardingAssessment = onboardingProfile ? assessOnboarding(onboardingProfile) : null;
    const onboardingCustomer = onboardingProfile ? customerProfileMap.get(onboardingProfile) : null;

    if (onboardingAssessment && onboardingCustomer) {
      eventScenarios.unshift({
        id: `${onboardingProfile}-onboarding`,
        title: "Fresh onboarding assessment",
        journey: "onboarding",
        profileName: onboardingCustomer.displayName,
        personaLabel: onboardingCustomer.personaLabel,
        notes: "Synthetic onboarding review generated from KYC posture, baseline confidence, device trust, and journey risk context.",
        decision: onboardingAssessment.decision,
        riskTags: mapTags({} as TransactionEvent, onboardingAssessment),
        expectedOutcome: "restrict",
        amount: undefined,
      });
    }

    return eventScenarios;
  }, []);

  const [activeId, setActiveId] = useState(scenarioEntries[0]?.id ?? "");
  const active = scenarioEntries.find((entry) => entry.id === activeId) ?? scenarioEntries[0];
  const Icon = iconMap[active?.journey as keyof typeof iconMap] ?? iconMap.default;
  const accent =
    active.decision.action === "allow"
      ? "#00ff88"
      : active.decision.action === "monitor"
        ? "#00d4ff"
        : active.decision.action === "step_up"
          ? "#ffb020"
          : "#ff4757";

  const trustDrop = [
    82,
    Math.max(62, 100 - Math.floor(active.decision.riskScore * 0.25)),
    Math.max(38, 100 - Math.floor(active.decision.riskScore * 0.45)),
    Math.max(18, 100 - Math.floor(active.decision.riskScore * 0.7)),
    Math.max(8, 100 - active.decision.riskScore),
  ];

  return (
    <div className="relative min-h-screen cyber-grid pt-24 pb-20 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "#00d4ff" }}>
            IMPLEMENTED USE CASES
          </div>
          <h2 style={{ color: "#e8f4fd" }}>
            Digital Twin now demonstrates <span className="gradient-text">real investigation journeys</span>
          </h2>
          <p className="mt-4 text-lg max-w-3xl mx-auto" style={{ color: "#8db0c8" }}>
            These scenarios are scored from the current runtime, not just described in slides. Each one is tied to a
            customer twin, a journey type, triggered signals, and a final response from the engine.
          </p>
        </div>

        <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-8">
          <div className="space-y-3">
            {scenarioEntries.map((entry) => {
              const isActive = entry.id === active.id;
              const LocalIcon = iconMap[entry.journey as keyof typeof iconMap] ?? iconMap.default;
              const localAccent =
                entry.decision.action === "allow"
                  ? "#00ff88"
                  : entry.decision.action === "monitor"
                    ? "#00d4ff"
                    : entry.decision.action === "step_up"
                      ? "#ffb020"
                      : "#ff4757";

              return (
                <button
                  key={entry.id}
                  onClick={() => setActiveId(entry.id)}
                  className="w-full text-left rounded-2xl p-5 transition-all duration-200"
                  style={{
                    background: isActive ? `${localAccent}12` : "rgba(10,22,40,0.55)",
                    border: `1px solid ${isActive ? `${localAccent}55` : "rgba(0,212,255,0.08)"}`,
                    transform: isActive ? "translateX(4px)" : "none",
                  }}
                >
                  <div className="flex items-start gap-3">
                    <LocalIcon className="w-5 h-5 mt-0.5" style={{ color: isActive ? localAccent : "#6b9ab8" }} />
                    <div className="flex-1">
                      <div className="text-sm font-semibold" style={{ color: isActive ? "#e8f4fd" : "#c8e6f0" }}>
                        {entry.title}
                      </div>
                      <div className="text-xs mt-1" style={{ color: "#6b9ab8" }}>
                        {entry.profileName} · {entry.personaLabel}
                      </div>
                      <div className="text-xs mt-1" style={{ color: "#8db0c8" }}>
                        {entry.journey.toUpperCase()} · expected {entry.expectedOutcome.toUpperCase()} · scored{" "}
                        {entry.decision.action.toUpperCase()}
                      </div>
                    </div>
                    <div className="text-xs font-mono" style={{ color: isActive ? localAccent : "#8db0c8" }}>
                      {entry.decision.riskScore}
                    </div>
                  </div>
                  {isActive && (
                    <div className="mt-4">
                      <TrustDropChart values={trustDrop} color={localAccent} />
                      <div className="text-xs mt-1" style={{ color: "#6b9ab8" }}>
                        Investigation pressure moving from baseline trust to current event stress
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div
            className="rounded-3xl p-8"
            style={{ background: "rgba(10,22,40,0.72)", border: `1px solid ${accent}30`, backdropFilter: "blur(20px)" }}
          >
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <Icon className="w-6 h-6" style={{ color: accent }} />
                  <h3 style={{ color: "#e8f4fd" }}>{active.title}</h3>
                </div>
                <div className="flex flex-wrap gap-3">
                  <span
                    className="text-xs px-3 py-1 rounded-full"
                    style={{ background: "rgba(0,212,255,0.08)", color: "#6b9ab8", border: "1px solid rgba(0,212,255,0.1)" }}
                  >
                    {active.personaLabel}
                  </span>
                  <span
                    className="text-xs px-3 py-1 rounded-full"
                    style={{ background: `${accent}15`, color: accent, border: `1px solid ${accent}25` }}
                  >
                    {active.decision.action.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mb-6">
              {[
                { label: "Customer", value: active.profileName },
                { label: "Journey", value: active.journey.toUpperCase() },
                { label: "Risk score", value: `${active.decision.riskScore}/100` },
                { label: "Verification action", value: active.decision.recommendedVerification },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl p-4"
                  style={{ background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.12)" }}
                >
                  <div className="text-xs" style={{ color: "#6b9ab8" }}>
                    {item.label}
                  </div>
                  <div className="text-sm font-semibold mt-1" style={{ color: "#e8f4fd" }}>
                    {item.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="mb-6">
              <div className="text-xs font-mono uppercase tracking-widest mb-3" style={{ color: "#6b9ab8" }}>
                What this scenario demonstrates
              </div>
              <p className="text-sm leading-relaxed" style={{ color: "#c8e6f0" }}>
                {active.notes}
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                {active.riskTags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded-full text-xs"
                    style={{ background: `${accent}10`, color: accent, border: `1px solid ${accent}20` }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <div className="text-xs font-mono uppercase tracking-widest mb-3" style={{ color: "#6b9ab8" }}>
                Triggered signals
              </div>
              <div className="space-y-2">
                {active.decision.triggeredSignals.length ? (
                  active.decision.triggeredSignals.map((signal) => (
                    <div
                      key={signal.code}
                      className="flex items-start gap-3 p-3 rounded-xl"
                      style={{ background: `${accent}10`, border: `1px solid ${accent}18` }}
                    >
                      <ChevronRight className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: accent }} />
                      <div>
                        <div className="text-sm font-semibold" style={{ color: "#e8f4fd" }}>
                          {signal.label}
                        </div>
                        <div className="text-xs mt-1 leading-5" style={{ color: "#c8e6f0" }}>
                          {signal.detail}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div
                    className="p-3 rounded-xl"
                    style={{ background: "rgba(0,255,136,0.06)", border: "1px solid rgba(0,255,136,0.15)", color: "#c8e6f0" }}
                  >
                    No elevated signals fired because the event stayed inside the twin baseline.
                  </div>
                )}
              </div>
            </div>

            <div className="mb-6">
              <div className="text-xs font-mono uppercase tracking-widest mb-3" style={{ color: "#6b9ab8" }}>
                Layer response
              </div>
              <div className="space-y-3">
                {(active.decision.layerBreakdown ?? []).map((layer) => (
                  <div
                    key={layer.id}
                    className="rounded-2xl p-4"
                    style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-semibold" style={{ color: "#e8f4fd" }}>
                          {layer.label}
                        </div>
                        <div className="text-xs mt-1" style={{ color: "#6b9ab8" }}>
                          {layer.objective}
                        </div>
                      </div>
                      <div className="text-sm font-mono" style={{ color: accent }}>
                        {layer.score}
                      </div>
                    </div>
                    <div className="text-xs mt-3 leading-5" style={{ color: "#c8e6f0" }}>
                      {layer.summary}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl p-4" style={{ background: "rgba(0,255,136,0.06)", border: "1px solid rgba(0,255,136,0.15)" }}>
              <div className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "#00ff88" }}>
                Platform response
              </div>
              <p className="text-sm" style={{ color: "#c8e6f0" }}>
                {active.decision.summary}
              </p>
              {active.decision.personaComparison.length > 0 && (
                <div className="flex items-start gap-2 text-xs mt-3" style={{ color: "#8db0c8" }}>
                  <ArrowRight className="w-3 h-3 mt-0.5 flex-shrink-0" />
                  <span>{active.decision.personaComparison[0]}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
