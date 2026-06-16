import { useMemo, useState } from "react";
import { Activity, ChevronRight, Eye, Fingerprint, Shield, Users, Wallet } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { customerProfiles, dashboardSummary, getCustomerEvents, personas } from "../data/demoData";
import { scoreEvent } from "../lib/riskEngine";

function TrustScoreRing({ score }: { score: number }) {
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (score / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: 210, height: 210 }}>
      <svg width="210" height="210" className="absolute" style={{ filter: "blur(10px)", opacity: 0.35 }}>
        <circle
          cx="105"
          cy="105"
          r={radius}
          fill="none"
          stroke="#00d4ff"
          strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          transform="rotate(-90 105 105)"
        />
      </svg>
      <svg width="210" height="210" className="absolute">
        <defs>
          <linearGradient id="heroTrustGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00d4ff" />
            <stop offset="100%" stopColor="#00ff88" />
          </linearGradient>
        </defs>
        <circle cx="105" cy="105" r={radius} fill="none" stroke="rgba(0,212,255,0.1)" strokeWidth="10" />
        <circle
          cx="105"
          cy="105"
          r={radius}
          fill="none"
          stroke="url(#heroTrustGrad)"
          strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          transform="rotate(-90 105 105)"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-5xl font-bold" style={{ color: "#00d4ff" }}>
          {score}
        </span>
        <span className="text-xs tracking-[0.3em]" style={{ color: "#6b9ab8" }}>
          TRUST SCORE
        </span>
      </div>
    </div>
  );
}

export function HomePage({ onNavigate }: { onNavigate: (id: string) => void }) {
  const [activePersonaId, setActivePersonaId] = useState(personas[0]?.id ?? "college-student");

  const spotlightProfile = useMemo(() => {
    return customerProfiles.find((profile) => profile.personaId === activePersonaId) ?? customerProfiles[0];
  }, [activePersonaId]);

  const persona = personas.find((item) => item.id === activePersonaId) ?? personas[0];
  const spotlightEvents = getCustomerEvents(spotlightProfile.customerId);
  const normalDecision = scoreEvent(spotlightProfile, spotlightEvents[0]);
  const elevatedDecision = scoreEvent(spotlightProfile, spotlightEvents[1]);
  const trustHistory = spotlightProfile.trustHistory.map((item) => ({ label: item.label, score: item.score }));

  return (
    <div className="relative min-h-screen cyber-grid overflow-hidden">
      <div
        className="absolute top-[-18%] right-[-10%] w-[620px] h-[620px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(0,212,255,0.08) 0%, transparent 70%)" }}
      />
      <div
        className="absolute bottom-[12%] left-[-8%] w-[520px] h-[520px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(0,255,136,0.05) 0%, transparent 70%)" }}
      />

      <section className="relative pt-32 pb-16 px-6 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-[1.2fr_0.9fr] gap-14 items-center">
          <div>
            <div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold mb-8 border"
              style={{
                background: "rgba(0, 212, 255, 0.08)",
                borderColor: "rgba(0, 212, 255, 0.25)",
                color: "#00d4ff",
              }}
            >
              <span className="w-2 h-2 rounded-full bg-green-400 pulse-cyan" />
              Persona-driven identity trust on top of 100k sampled transactions
            </div>

            <h1 className="mb-6" style={{ color: "#e8f4fd" }}>
              From static prototype to
              <br />
              <span className="gradient-text glow-cyan-text">behavioral digital twin</span>
            </h1>

            <p className="text-lg leading-relaxed mb-8" style={{ color: "#8db0c8", maxWidth: "640px" }}>
              This V1 models real banking behavior across UPI, transfer, EMI, salary, pension, and onboarding journeys.
              Each persona carries its own rhythm, amount band, device tolerance, and recovery sensitivity so verification
              only appears when the twin drifts from normal.
            </p>

            <div className="flex flex-wrap gap-4 mb-10">
              <button
                onClick={() => onNavigate("dashboard")}
                className="flex items-center gap-2 px-7 py-3.5 rounded-xl font-semibold transition-all duration-200 glow-cyan"
                style={{ background: "linear-gradient(135deg, #00d4ff, #0088ff)", color: "#050d1a" }}
              >
                <Activity className="w-4 h-4" />
                Open Live Twin Dashboard
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate("usecases")}
                className="flex items-center gap-2 px-7 py-3.5 rounded-xl font-semibold transition-all duration-200"
                style={{
                  background: "rgba(0, 212, 255, 0.08)",
                  border: "1px solid rgba(0, 212, 255, 0.25)",
                  color: "#00d4ff",
                }}
              >
                <Eye className="w-4 h-4" />
                Explore Persona Scenarios
              </button>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              {dashboardSummary.headlineMetrics.slice(0, 3).map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-2xl p-5"
                  style={{ background: "rgba(10,22,40,0.58)", border: "1px solid rgba(0,212,255,0.12)" }}
                >
                  <div className="text-2xl font-bold" style={{ color: "#00d4ff" }}>
                    {metric.value}
                  </div>
                  <div className="text-xs mt-1" style={{ color: "#6b9ab8" }}>
                    {metric.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            className="rounded-3xl p-8 relative overflow-hidden"
            style={{
              background: "rgba(10, 22, 40, 0.82)",
              border: "1px solid rgba(0, 212, 255, 0.18)",
              backdropFilter: "blur(20px)",
            }}
          >
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <div className="text-sm font-semibold" style={{ color: "#8db0c8" }}>
                  LIVE DIGITAL TWIN SPOTLIGHT
                </div>
                <div className="text-xs mt-1" style={{ color: "#6b9ab8", fontFamily: "'JetBrains Mono', monospace" }}>
                  {spotlightProfile.displayName} · {spotlightProfile.zone}
                </div>
              </div>
              <div
                className="px-3 py-1 rounded-full text-xs font-semibold"
                style={{
                  background: elevatedDecision.action === "allow" ? "rgba(0,255,136,0.12)" : "rgba(255,176,32,0.12)",
                  color: elevatedDecision.action === "allow" ? "#00ff88" : "#ffb020",
                  border: `1px solid ${elevatedDecision.action === "allow" ? "rgba(0,255,136,0.2)" : "rgba(255,176,32,0.2)"}`,
                }}
              >
                {spotlightProfile.personaLabel}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
              {personas.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActivePersonaId(item.id)}
                  className="px-3 py-2 rounded-full text-xs font-semibold transition-all duration-200"
                  style={{
                    background: item.id === activePersonaId ? "rgba(0,212,255,0.14)" : "rgba(255,255,255,0.04)",
                    color: item.id === activePersonaId ? "#00d4ff" : "#8db0c8",
                    border: `1px solid ${item.id === activePersonaId ? "rgba(0,212,255,0.28)" : "rgba(255,255,255,0.08)"}`,
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="grid md:grid-cols-[0.9fr_1.1fr] gap-6 items-center">
              <div className="flex flex-col items-center">
                <TrustScoreRing score={spotlightProfile.trustScore} />
                <div className="mt-4 text-center">
                  <div className="text-sm font-semibold" style={{ color: "#e8f4fd" }}>
                    {persona.story}
                  </div>
                  <div className="text-xs mt-2" style={{ color: "#6b9ab8" }}>
                    Typical amount band: INR {Math.round(persona.typicalAmountBand.p50).toLocaleString()} -{" "}
                    {Math.round(persona.typicalAmountBand.p90).toLocaleString()}
                  </div>
                </div>
              </div>

              <div>
                <div className="grid grid-cols-2 gap-3 mb-5">
                  {[
                    { label: "Preferred channel", value: spotlightProfile.behavioralBaseline.preferredChannel.toUpperCase(), icon: Wallet },
                    { label: "Recurring rhythm", value: `${spotlightProfile.financialRhythm.recurringObligations.length} obligations`, icon: Activity },
                    { label: "Device posture", value: spotlightProfile.deviceBaseline.newDeviceTolerance, icon: Fingerprint },
                    { label: "Recovery threshold", value: spotlightProfile.riskToleranceProfile.recoverySensitivity, icon: Shield },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.label}
                        className="rounded-xl p-4"
                        style={{ background: "rgba(0,212,255,0.06)", border: "1px solid rgba(0,212,255,0.12)" }}
                      >
                        <Icon className="w-4 h-4 mb-2" style={{ color: "#00d4ff" }} />
                        <div className="text-xs" style={{ color: "#6b9ab8" }}>
                          {item.label}
                        </div>
                        <div className="text-sm font-semibold mt-1" style={{ color: "#e8f4fd" }}>
                          {item.value}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div style={{ height: 120 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trustHistory}>
                      <defs>
                        <linearGradient id="spotlightTrend" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.22} />
                          <stop offset="95%" stopColor="#00d4ff" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="label" tick={{ fill: "#6b9ab8", fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis hide />
                      <Tooltip
                        contentStyle={{
                          background: "#0d1e35",
                          border: "1px solid rgba(0,212,255,0.2)",
                          borderRadius: 8,
                          color: "#e8f4fd",
                        }}
                      />
                      <Area type="monotone" dataKey="score" stroke="#00d4ff" strokeWidth={2} fill="url(#spotlightTrend)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="text-xs mt-2" style={{ color: "#8db0c8" }}>
                  Normal payment outcome: <span style={{ color: "#00ff88" }}>{normalDecision.action}</span> · anomaly outcome:{" "}
                  <span style={{ color: "#ffb020" }}>{elevatedDecision.action}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 px-6" style={{ borderTop: "1px solid rgba(0,212,255,0.08)", borderBottom: "1px solid rgba(0,212,255,0.08)", background: "rgba(10,22,40,0.5)" }}>
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              title: "Behavioral baseline",
              value: `${Math.round(spotlightProfile.behavioralBaseline.counterpartyDiversity * 100)}%`,
              desc: "Counterparty diversity captured from real sampled transaction history",
            },
            {
              title: "Recurring obligations",
              value: `${spotlightProfile.financialRhythm.recurringObligations.length}`,
              desc: "Salary, pension, EMI and bill rhythms are tracked per persona",
            },
            {
              title: "Transactions modeled",
              value: dashboardSummary.headlineMetrics[0]?.value ?? "100,000",
              desc: "Sampled rows power twin derivation instead of handcrafted dummy data",
            },
            {
              title: "Personas active",
              value: `${personas.length}`,
              desc: "College, salaried, pensioner and small-business customer baselines",
            },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl p-5" style={{ background: "rgba(10,22,40,0.64)", border: "1px solid rgba(0,212,255,0.1)" }}>
              <div className="text-2xl font-bold" style={{ color: "#00d4ff" }}>
                {item.value}
              </div>
              <div className="text-sm font-semibold mt-2" style={{ color: "#e8f4fd" }}>
                {item.title}
              </div>
              <div className="text-xs mt-1" style={{ color: "#6b9ab8" }}>
                {item.desc}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-20 px-6 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-8">
          <div
            className="rounded-3xl p-8"
            style={{ background: "rgba(10,22,40,0.72)", border: "1px solid rgba(0,212,255,0.14)" }}
          >
            <div className="text-xs font-mono uppercase tracking-widest mb-3" style={{ color: "#00d4ff" }}>
              WHY THIS FEELS REAL
            </div>
            <h3 style={{ color: "#e8f4fd" }}>
              Every digital twin is tied to a <span className="gradient-text">behavioral expectation set</span>
            </h3>
            <div className="grid md:grid-cols-2 gap-4 mt-6">
              {[
                "UPI usage and transaction timing differ for students, salaried users, and seniors.",
                "Recurring rhythms infer salary, pension, EMI, and bill-pay expectations.",
                "Device change tolerance is stricter for senior personas and guarded for salaried accounts.",
                "Step-up verification only appears when the current event breaks the twin baseline.",
              ].map((line) => (
                <div
                  key={line}
                  className="rounded-2xl p-4"
                  style={{ background: "rgba(0,212,255,0.06)", border: "1px solid rgba(0,212,255,0.12)" }}
                >
                  <div className="text-sm" style={{ color: "#c8e6f0" }}>
                    {line}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            className="rounded-3xl p-8"
            style={{ background: "rgba(10,22,40,0.72)", border: "1px solid rgba(0,212,255,0.14)" }}
          >
            <div className="text-xs font-mono uppercase tracking-widest mb-3" style={{ color: "#00d4ff" }}>
              ACTIVE PERSONA MIX
            </div>
            <div className="space-y-4">
              {personas.map((item) => (
                <div key={item.id}>
                  <div className="flex justify-between text-sm mb-1">
                    <span style={{ color: "#e8f4fd" }}>{item.label}</span>
                    <span style={{ color: "#6b9ab8" }}>{item.sampleSize} demo twins</span>
                  </div>
                  <div className="h-2 rounded-full" style={{ background: "rgba(0,212,255,0.08)" }}>
                    <div
                      className="h-2 rounded-full"
                      style={{
                        width: `${(dashboardSummary.personaCounts[item.label] / customerProfiles.length) * 100}%`,
                        background: item.palette,
                      }}
                    />
                  </div>
                  <div className="text-xs mt-1" style={{ color: "#6b9ab8" }}>
                    {item.story}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 flex items-center gap-3" style={{ color: "#8db0c8" }}>
              <Users className="w-4 h-4" />
              Twin set selected from 12 high-signal accounts derived from the 100k-transaction sample.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
