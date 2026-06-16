import { useMemo, useState } from "react";
import { ChevronRight, CreditCard, KeyRound, ShieldAlert, Smartphone } from "lucide-react";
import { customerProfileMap, riskEvents } from "../data/demoData";
import { scoreEvent } from "../lib/riskEngine";

const iconMap = {
  payment: Smartphone,
  recovery: KeyRound,
  onboarding: CreditCard,
  default: ShieldAlert,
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

export function UseCasesPage() {
  const scenarioEntries = useMemo(() => {
    return riskEvents
      .map((event) => {
        const profile = customerProfileMap.get(event.customerId);
        if (!profile) return null;
        const decision = scoreEvent(profile, event);
        const drop = [profile.trustScore, profile.trustScore - 6, Math.max(8, 100 - decision.riskScore), Math.max(6, profile.trustScore - decision.riskScore / 2), Math.max(4, 100 - decision.riskScore)];

        return {
          event,
          profile,
          decision,
          drop,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))
      .filter((entry) => entry.decision.action !== "allow" || entry.event.journey === "payment")
      .sort((a, b) => b.decision.riskScore - a.decision.riskScore);
  }, []);

  const [activeId, setActiveId] = useState(scenarioEntries[0]?.event.id ?? "");
  const active = scenarioEntries.find((entry) => entry.event.id === activeId) ?? scenarioEntries[0];
  const Icon = iconMap[active.event.journey as keyof typeof iconMap] ?? iconMap.default;
  const accent =
    active.decision.action === "allow"
      ? "#00ff88"
      : active.decision.action === "monitor"
        ? "#00d4ff"
        : active.decision.action === "step_up"
          ? "#ffb020"
          : "#ff4757";

  return (
    <div className="relative min-h-screen cyber-grid pt-24 pb-20 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "#00d4ff" }}>
            PERSONA-LINKED SCENARIOS
          </div>
          <h2 style={{ color: "#e8f4fd" }}>
            Realistic <span className="gradient-text">Use Cases</span>
          </h2>
          <p className="mt-4 text-lg max-w-3xl mx-auto" style={{ color: "#8db0c8" }}>
            These journeys are no longer generic stories. They are scored against customer twins derived from sampled
            banking behavior and explained relative to each persona's expected rhythm.
          </p>
        </div>

        <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-8">
          <div className="space-y-3">
            {scenarioEntries.map((entry) => {
              const isActive = entry.event.id === active.event.id;
              const LocalIcon = iconMap[entry.event.journey as keyof typeof iconMap] ?? iconMap.default;
              return (
                <button
                  key={entry.event.id}
                  onClick={() => setActiveId(entry.event.id)}
                  className="w-full text-left rounded-2xl p-5 transition-all duration-200"
                  style={{
                    background: isActive ? `${accent}12` : "rgba(10,22,40,0.55)",
                    border: `1px solid ${isActive ? accent + "55" : "rgba(0,212,255,0.08)"}`,
                    transform: isActive ? "translateX(4px)" : "none",
                  }}
                >
                  <div className="flex items-start gap-3">
                    <LocalIcon className="w-5 h-5 mt-0.5" style={{ color: isActive ? accent : "#6b9ab8" }} />
                    <div className="flex-1">
                      <div className="text-sm font-semibold" style={{ color: isActive ? "#e8f4fd" : "#c8e6f0" }}>
                        {entry.event.title}
                      </div>
                      <div className="text-xs mt-1" style={{ color: "#6b9ab8" }}>
                        {entry.profile.displayName} · {entry.profile.personaLabel}
                      </div>
                      <div className="text-xs mt-1" style={{ color: "#8db0c8" }}>
                        {entry.event.journey.toUpperCase()} · expected {entry.event.expectedOutcome.toUpperCase()} · scored {entry.decision.action.toUpperCase()}
                      </div>
                    </div>
                    <div className="text-xs font-mono" style={{ color: isActive ? accent : "#8db0c8" }}>
                      {entry.decision.riskScore}
                    </div>
                  </div>
                  {isActive && (
                    <div className="mt-4">
                      <TrustDropChart values={entry.drop} color={accent} />
                      <div className="text-xs mt-1" style={{ color: "#6b9ab8" }}>
                        Trust trajectory from baseline to current event pressure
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
                  <h3 style={{ color: "#e8f4fd" }}>{active.event.title}</h3>
                </div>
                <div className="flex flex-wrap gap-3">
                  <span className="text-xs px-3 py-1 rounded-full" style={{ background: "rgba(0,212,255,0.08)", color: "#6b9ab8", border: "1px solid rgba(0,212,255,0.1)" }}>
                    {active.profile.personaLabel}
                  </span>
                  <span className="text-xs px-3 py-1 rounded-full" style={{ background: `${accent}15`, color: accent, border: `1px solid ${accent}25` }}>
                    {active.decision.action.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mb-6">
              {[
                { label: "Customer", value: active.profile.displayName },
                { label: "Journey", value: active.event.journey.toUpperCase() },
                { label: "Risk score", value: `${active.decision.riskScore}/100` },
                { label: "Recommended verification", value: active.decision.recommendedVerification },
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
                Scenario detail
              </div>
              <p className="text-sm leading-relaxed" style={{ color: "#c8e6f0" }}>
                {active.event.notes}
              </p>
              <p className="text-sm mt-3" style={{ color: "#8db0c8" }}>
                Baseline: {active.profile.explanations.normal}
              </p>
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
                        <div className="text-xs mt-1" style={{ color: "#c8e6f0" }}>
                          {signal.detail}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-3 rounded-xl" style={{ background: "rgba(0,255,136,0.06)", border: "1px solid rgba(0,255,136,0.15)", color: "#c8e6f0" }}>
                    No elevated signals fired because the event stayed inside the twin baseline.
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-2xl p-4" style={{ background: "rgba(0,255,136,0.06)", border: "1px solid rgba(0,255,136,0.15)" }}>
              <div className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "#00ff88" }}>
                Platform response
              </div>
              <p className="text-sm" style={{ color: "#c8e6f0" }}>
                {active.decision.summary}
              </p>
              <div className="text-xs mt-2" style={{ color: "#8db0c8" }}>
                Persona comparator: {active.decision.personaComparison[0]}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
