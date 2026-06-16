import { Brain, Fingerprint, Lock, Network, Shield } from "lucide-react";
import { customerProfiles, dashboardSummary, personas } from "../data/demoData";

const pillars = [
  {
    icon: Brain,
    title: "Persona-aware digital twin",
    description:
      "Each twin is derived from sampled banking behavior and stores a believable expectation set: amount bands, transaction timing, preferred channels, and recurring obligations.",
    tags: ["Personas", "Behavior baseline", "Financial rhythm"],
  },
  {
    icon: Shield,
    title: "Continuous trust verification",
    description:
      "The twin is checked during payment, recovery, and onboarding journeys. Verification is triggered only when the current event diverges from the expected baseline.",
    tags: ["Low friction", "Journey-based", "Real-time"],
  },
  {
    icon: Lock,
    title: "Transparent weighted rules",
    description:
      "Risk scoring is explainable: device novelty, timing drift, amount spike, post-mobile-update sensitivity, onboarding mismatch, and counterparty changes all contribute visibly.",
    tags: ["Explainable", "Privacy-first", "Deterministic"],
  },
  {
    icon: Fingerprint,
    title: "Adaptive verification",
    description:
      "College users, salaried professionals, pensioners, and business owners each carry different thresholds for device change, recovery, and transfer intensity.",
    tags: ["Persona thresholds", "Step-up MFA", "Controlled access"],
  },
];

export function SolutionPage() {
  const spotlight = customerProfiles[0];

  return (
    <div className="relative min-h-screen cyber-grid pt-24 pb-20 px-6">
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] pointer-events-none"
        style={{ background: "radial-gradient(ellipse, rgba(0,212,255,0.05) 0%, transparent 70%)" }}
      />

      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "#00d4ff" }}>
            SOLUTION OVERVIEW
          </div>
          <h2 style={{ color: "#e8f4fd" }}>
            What makes this a real <span className="gradient-text">Identity Digital Twin?</span>
          </h2>
          <p className="mt-4 text-lg max-w-3xl mx-auto" style={{ color: "#8db0c8" }}>
            The twin is not a generic scorecard. It is a compact behavioral profile derived from 100,000 sampled
            transactions, linked account metadata, and persona-specific trust thresholds.
          </p>
        </div>

        <div
          className="rounded-3xl p-10 mb-16 relative overflow-hidden"
          style={{
            background: "rgba(10, 22, 40, 0.7)",
            border: "1px solid rgba(0, 212, 255, 0.15)",
            backdropFilter: "blur(20px)",
          }}
        >
          <div className="grid lg:grid-cols-3 gap-8 items-center">
            <div className="space-y-3">
              <div className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "#6b9ab8" }}>
                Raw inputs
              </div>
              {[
                `${dashboardSummary.sample.transactions.toLocaleString()} sampled transactions`,
                "Account + customer + product joins",
                "UPI / transfer / recurring channel mix",
                "Salary / pension / EMI rhythm detection",
                "Recent mobile update and KYC context",
              ].map((signal) => (
                <div
                  key={signal}
                  className="flex items-center gap-3 p-3 rounded-lg"
                  style={{ background: "rgba(0,212,255,0.06)", border: "1px solid rgba(0,212,255,0.1)" }}
                >
                  <div className="w-2 h-2 rounded-full" style={{ background: "#00d4ff" }} />
                  <span className="text-sm" style={{ color: "#c8e6f0" }}>
                    {signal}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-col items-center">
              <div className="relative">
                <div
                  className="w-40 h-40 rounded-full flex items-center justify-center relative z-10"
                  style={{
                    background: "linear-gradient(135deg, rgba(0,212,255,0.15), rgba(0,255,136,0.15))",
                    border: "2px solid rgba(0,212,255,0.4)",
                    boxShadow: "0 0 60px rgba(0,212,255,0.2)",
                  }}
                >
                  <div className="text-center">
                    <Network className="w-8 h-8 mx-auto mb-2" style={{ color: "#00d4ff" }} />
                    <div className="text-sm font-bold" style={{ color: "#00d4ff" }}>
                      Twin
                    </div>
                    <div className="text-sm font-bold" style={{ color: "#00d4ff" }}>
                      Profile Engine
                    </div>
                  </div>
                </div>
                <div className="absolute inset-[-20px] rounded-full border spin-slow" style={{ borderColor: "rgba(0,212,255,0.15)", borderStyle: "dashed" }} />
                <div
                  className="absolute inset-[-40px] rounded-full border"
                  style={{ borderColor: "rgba(0,212,255,0.08)", borderStyle: "dashed", animation: "spin-slow 12s linear infinite reverse" }}
                />
              </div>
              <div className="mt-6 text-xs text-center" style={{ color: "#6b9ab8" }}>
                Persona selection
                <br />
                Baseline derivation
                <br />
                Rule-aware explanation
              </div>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "#6b9ab8" }}>
                Twin outputs
              </div>
              {[
                { label: "Persona", value: spotlight.personaLabel, col: "#00d4ff" },
                { label: "Trust Score", value: `${spotlight.trustScore}/100`, col: "#00ff88" },
                { label: "Preferred Channel", value: spotlight.behavioralBaseline.preferredChannel.toUpperCase(), col: "#00d4ff" },
                { label: "Recurring Signals", value: `${spotlight.financialRhythm.recurringObligations.length} mapped`, col: "#ffb020" },
                { label: "Recovery Sensitivity", value: spotlight.riskToleranceProfile.recoverySensitivity, col: "#ff6b35" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between p-3 rounded-lg"
                  style={{ background: "rgba(0,212,255,0.06)", border: "1px solid rgba(0,212,255,0.1)" }}
                >
                  <span className="text-sm" style={{ color: "#8db0c8" }}>
                    {item.label}
                  </span>
                  <span className="text-sm font-bold font-mono" style={{ color: item.col }}>
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-16">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl p-7"
                style={{ background: "rgba(10,22,40,0.6)", border: "1px solid rgba(0,212,255,0.12)" }}
              >
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-5" style={{ background: "rgba(0,212,255,0.1)", border: "1px solid rgba(0,212,255,0.2)" }}>
                  <Icon className="w-6 h-6" style={{ color: "#00d4ff" }} />
                </div>
                <h3 className="mb-3" style={{ color: "#e8f4fd" }}>
                  {pillar.title}
                </h3>
                <p className="text-sm leading-relaxed mb-4" style={{ color: "#8db0c8" }}>
                  {pillar.description}
                </p>
                <div className="flex flex-wrap gap-2">
                  {pillar.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full text-xs"
                      style={{ background: "rgba(0,212,255,0.08)", color: "#00d4ff", border: "1px solid rgba(0,212,255,0.15)" }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div>
          <div className="text-center mb-10">
            <h3 style={{ color: "#e8f4fd" }}>
              Persona coverage in this <span className="gradient-text">V1 implementation</span>
            </h3>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {personas.map((persona, index) => (
              <div
                key={persona.id}
                className="rounded-xl p-6"
                style={{ background: "rgba(10,22,40,0.5)", border: "1px solid rgba(0,212,255,0.1)" }}
              >
                <div className="text-3xl font-bold mb-3" style={{ color: "rgba(0,212,255,0.3)", fontFamily: "'JetBrains Mono', monospace" }}>
                  0{index + 1}
                </div>
                <h4 className="mb-2" style={{ color: "#e8f4fd" }}>
                  {persona.label}
                </h4>
                <p className="text-sm mb-3" style={{ color: "#8db0c8" }}>
                  {persona.story}
                </p>
                <div className="text-xs" style={{ color: "#00d4ff" }}>
                  Avg age {persona.avgAge} · step-up threshold {persona.stepUpThreshold}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
