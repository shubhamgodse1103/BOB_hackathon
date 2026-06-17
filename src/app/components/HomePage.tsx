import { useMemo, useState } from "react";
import { Activity, ChevronRight, Eye, Fingerprint, GitBranch, Shield, Users, Wallet } from "lucide-react";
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
  const [activePersonaId, setActivePersonaId] = useState(personas[0]?.id ?? "mobile-native-explorer");

  const spotlightProfile = useMemo(() => {
    return customerProfiles.find((profile) => profile.personaId === activePersonaId) ?? customerProfiles[0];
  }, [activePersonaId]);

  const persona = personas.find((item) => item.id === activePersonaId) ?? personas[0];
  const spotlightEvents = getCustomerEvents(spotlightProfile.customerId);
  const normalDecision = scoreEvent(spotlightProfile, spotlightEvents[0]);
  const elevatedDecision = scoreEvent(spotlightProfile, spotlightEvents[1] ?? spotlightEvents[0]);
  const trustHistory = spotlightProfile.trustHistory.map((item) => ({ label: item.label, score: item.score }));

  const valueCards = [
    {
      title: "Data-backed twin",
      value: `${dashboardSummary.sample.filesUsed} linked files`,
      desc: "Customer, account, device, location, beneficiary, journey, trust, network, and twin features are stitched into one profile context.",
      icon: Users,
    },
    {
      title: "Investigation model",
      value: "6 layers",
      desc: "Screening, transit, flow, identity, network, and aggregation combine into one explainable risk path.",
      icon: GitBranch,
    },
    {
      title: "Decision outcome",
      value: "Allow to deny",
      desc: "The engine only adds friction when the live journey drifts away from the customer twin baseline.",
      icon: Shield,
    },
    {
      title: "Live demo loop",
      value: "Simulator + dashboard",
      desc: "A transaction form pushes events into the scoring runtime and immediately updates the investigation view.",
      icon: Activity,
    },
  ];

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
              {dashboardSummary.sample.customers.toLocaleString()} customers · {dashboardSummary.sample.events.toLocaleString()} linked events ·{" "}
              {dashboardSummary.sample.filesUsed} datasets
            </div>

            <h1 className="mb-6" style={{ color: "#e8f4fd" }}>
              Digital Twin turns banking history
              <br />
              <span className="gradient-text glow-cyan-text">into live trust context</span>
            </h1>

            <p className="text-lg leading-relaxed mb-8" style={{ color: "#8db0c8", maxWidth: "680px" }}>
              This build is no longer a dummy prototype. It derives digital twins from linked banking datasets, scores
              events through a context-first rule engine, and combines money-flow pressure with identity-trust signals
              before deciding whether to allow, monitor, step up, restrict, or deny.
            </p>

            <div className="flex flex-wrap gap-4 mb-10">
              <button
                onClick={() => onNavigate("simulator")}
                className="flex items-center gap-2 px-7 py-3.5 rounded-xl font-semibold transition-all duration-200 glow-cyan"
                style={{ background: "linear-gradient(135deg, #00d4ff, #0088ff)", color: "#050d1a" }}
              >
                <Activity className="w-4 h-4" />
                Run Live Investigation Demo
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate("dashboard")}
                className="flex items-center gap-2 px-7 py-3.5 rounded-xl font-semibold transition-all duration-200"
                style={{
                  background: "rgba(0, 212, 255, 0.08)",
                  border: "1px solid rgba(0, 212, 255, 0.25)",
                  color: "#00d4ff",
                }}
              >
                <Eye className="w-4 h-4" />
                Open Investigation Dashboard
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
                <div className="text-xs mt-1 font-mono" style={{ color: "#6b9ab8" }}>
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
                    Typical amount band: INR {Math.round(persona.typicalAmountBand.p50).toLocaleString()} to{" "}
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
                    { label: "Step-up threshold", value: `${spotlightProfile.riskToleranceProfile.stepUpThreshold}+`, icon: Shield },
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
                        <div className="text-sm font-semibold mt-1 capitalize" style={{ color: "#e8f4fd" }}>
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
                  Normal event outcome: <span style={{ color: "#00ff88" }}>{normalDecision.action}</span> · elevated event outcome:{" "}
                  <span style={{ color: "#ffb020" }}>{elevatedDecision.action}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        className="py-12 px-6"
        style={{
          borderTop: "1px solid rgba(0,212,255,0.08)",
          borderBottom: "1px solid rgba(0,212,255,0.08)",
          background: "rgba(10,22,40,0.5)",
        }}
      >
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {valueCards.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl p-5"
                style={{ background: "rgba(10,22,40,0.64)", border: "1px solid rgba(0,212,255,0.1)" }}
              >
                <Icon className="w-5 h-5 mb-3" style={{ color: "#00d4ff" }} />
                <div className="text-xl font-bold" style={{ color: "#00d4ff" }}>
                  {item.value}
                </div>
                <div className="text-sm font-semibold mt-2" style={{ color: "#e8f4fd" }}>
                  {item.title}
                </div>
                <div className="text-xs mt-1 leading-5" style={{ color: "#6b9ab8" }}>
                  {item.desc}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="py-20 px-6 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-8">
          <div
            className="rounded-3xl p-8"
            style={{ background: "rgba(10,22,40,0.72)", border: "1px solid rgba(0,212,255,0.14)" }}
          >
            <div className="text-xs font-mono uppercase tracking-widest mb-3" style={{ color: "#00d4ff" }}>
              WHAT THE CURRENT BUILD DOES
            </div>
            <h3 style={{ color: "#e8f4fd" }}>
              The platform now behaves like an <span className="gradient-text">investigation product</span>, not a static mockup
            </h3>
            <div className="grid md:grid-cols-2 gap-4 mt-6">
              {[
                "Builds a customer context object before scoring any event, so device, location, trust, journey, and network signals are all relative to the same twin.",
                "Extracts reusable signals instead of hardcoding giant if-else logic, which keeps rules auditable and expandable.",
                "Uses transit and flow indicators to judge how money is moving through the account, not just whether the identity looks unusual.",
                "Surfaces explainable actions with triggered signals, verification guidance, and dashboard-ready investigation summaries.",
              ].map((line) => (
                <div
                  key={line}
                  className="rounded-2xl p-4"
                  style={{ background: "rgba(0,212,255,0.06)", border: "1px solid rgba(0,212,255,0.12)" }}
                >
                  <div className="text-sm leading-6" style={{ color: "#c8e6f0" }}>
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
              Demo twin set selected from the larger 100k-customer synthetic corpus for a focused investigation walkthrough.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
