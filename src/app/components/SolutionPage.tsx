import { Brain, Database, GitBranch, Shield, Waypoints, Workflow } from "lucide-react";
import { customerProfiles, dashboardSummary, personas } from "../data/demoData";

const pillars = [
  {
    icon: Database,
    title: "Context before scoring",
    description:
      "The engine does not score a raw event in isolation. It first enriches it with customer, account, device, location, beneficiary, journey, trust, and network context derived from linked datasets.",
    tags: ["Risk context", "Twin profile", "Data stitching"],
  },
  {
    icon: Workflow,
    title: "Signal-driven rules",
    description:
      "Signals such as new device, location drift, amount spike, weak KYC, trust decline, pass-through risk, and route reuse are extracted once and reused across multiple rules and layers.",
    tags: ["Reusable signals", "Auditable rules", "Explainable scoring"],
  },
  {
    icon: Waypoints,
    title: "Money flow plus identity trust",
    description:
      "The current build follows the account trail through screening, transit, flow, identity, and network lenses. Identity is not the only story; it is used to explain suspicious movement as well.",
    tags: ["Transit pressure", "Flow path", "Identity evidence"],
  },
  {
    icon: Shield,
    title: "Actionable decisions",
    description:
      "Every case ends in an operational outcome such as allow, monitor, step up, restrict, or deny, along with triggered signals and recommended verification steps.",
    tags: ["Allow to deny", "Verification action", "Investigation summary"],
  },
];

const stack = [
  {
    label: "Layer 1",
    title: "Transaction Screening",
    lines: ["Amount spike", "Velocity spike", "Balance shock", "Activity shift"],
    color: "#00d4ff",
  },
  {
    label: "Layer 2",
    title: "Transit Detection",
    lines: ["Pass-through ratio", "Retention ratio", "Holding duration", "Transit repetition"],
    color: "#00ff88",
  },
  {
    label: "Layer 3",
    title: "Money Flow Analysis",
    lines: ["Source diversity", "Destination diversity", "Route reuse", "Hop count"],
    color: "#ffb020",
  },
  {
    label: "Layer 4",
    title: "Identity & Trust",
    lines: ["Device risk", "Location drift", "Recovery risk", "Trust decline"],
    color: "#ff6b35",
  },
  {
    label: "Layer 5",
    title: "Network Analysis",
    lines: ["Fan-in", "Fan-out", "Beneficiary concentration", "Centrality proxies"],
    color: "#8f7cff",
  },
  {
    label: "Layer 6",
    title: "Aggregation",
    lines: ["Weighted score", "Risk level", "Decision action", "Investigation summary"],
    color: "#4ecdc4",
  },
];

export function SolutionPage() {
  const spotlight = customerProfiles[0];

  return (
    <div className="relative min-h-screen cyber-grid pt-24 pb-20 px-6">
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[820px] h-[420px] pointer-events-none"
        style={{ background: "radial-gradient(ellipse, rgba(0,212,255,0.05) 0%, transparent 70%)" }}
      />

      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "#00d4ff" }}>
            SOLUTION OVERVIEW
          </div>
          <h2 style={{ color: "#e8f4fd" }}>
            Digital Twin is an <span className="gradient-text">explainable trust and investigation system</span>
          </h2>
          <p className="mt-4 text-lg max-w-4xl mx-auto" style={{ color: "#8db0c8" }}>
            The current implementation combines digital twin baselines, money-flow indicators, identity trust signals,
            and a layered rule engine so suspicious journeys can be explained instead of simply scored.
          </p>
        </div>

        <div
          className="rounded-3xl p-10 mb-16 relative overflow-hidden"
          style={{
            background: "rgba(10, 22, 40, 0.72)",
            border: "1px solid rgba(0, 212, 255, 0.15)",
            backdropFilter: "blur(20px)",
          }}
        >
          <div className="grid lg:grid-cols-3 gap-8 items-center">
            <div className="space-y-3">
              <div className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "#6b9ab8" }}>
                Implemented inputs
              </div>
              {[
                `${dashboardSummary.sample.events.toLocaleString()} linked events across ${dashboardSummary.sample.dateRange.start} to ${dashboardSummary.sample.dateRange.end}`,
                `${dashboardSummary.sample.customers.toLocaleString()} customers and ${dashboardSummary.sample.accounts.toLocaleString()} accounts represented`,
                `${dashboardSummary.sample.devices.toLocaleString()} devices, ${dashboardSummary.sample.locations.toLocaleString()} locations, and ${dashboardSummary.sample.beneficiaries.toLocaleString()} beneficiaries`,
                `${dashboardSummary.sample.filesUsed} source datasets converted into generated JSON twin outputs`,
                `${personas.length} derived personas shaping thresholds, behavior bands, and verification posture`,
              ].map((signal) => (
                <div
                  key={signal}
                  className="flex items-center gap-3 p-3 rounded-lg"
                  style={{ background: "rgba(0,212,255,0.06)", border: "1px solid rgba(0,212,255,0.1)" }}
                >
                  <div className="w-2 h-2 rounded-full" style={{ background: "#00d4ff" }} />
                  <span className="text-sm leading-6" style={{ color: "#c8e6f0" }}>
                    {signal}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-col items-center">
              <div className="relative">
                <div
                  className="w-44 h-44 rounded-full flex items-center justify-center relative z-10"
                  style={{
                    background: "linear-gradient(135deg, rgba(0,212,255,0.16), rgba(0,255,136,0.14))",
                    border: "2px solid rgba(0,212,255,0.4)",
                    boxShadow: "0 0 60px rgba(0,212,255,0.18)",
                  }}
                >
                  <div className="text-center">
                    <GitBranch className="w-9 h-9 mx-auto mb-2" style={{ color: "#00d4ff" }} />
                    <div className="text-sm font-bold" style={{ color: "#00d4ff" }}>
                      Context
                    </div>
                    <div className="text-sm font-bold" style={{ color: "#00d4ff" }}>
                      Signals
                    </div>
                    <div className="text-sm font-bold" style={{ color: "#00d4ff" }}>
                      Layers
                    </div>
                  </div>
                </div>
                <div className="absolute inset-[-20px] rounded-full border spin-slow" style={{ borderColor: "rgba(0,212,255,0.15)", borderStyle: "dashed" }} />
                <div
                  className="absolute inset-[-42px] rounded-full border"
                  style={{ borderColor: "rgba(0,212,255,0.08)", borderStyle: "dashed", animation: "spin-slow 12s linear infinite reverse" }}
                />
              </div>
              <div className="mt-6 text-xs text-center leading-5" style={{ color: "#6b9ab8" }}>
                Event arrives
                <br />
                Context is built
                <br />
                Rules fire
                <br />
                Investigation action is returned
              </div>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "#6b9ab8" }}>
                Current build highlights
              </div>
              {[
                { label: "Primary twin focus", value: spotlight.personaLabel, col: "#00d4ff" },
                { label: "Current trust posture", value: `${spotlight.trustScore}/100`, col: "#00ff88" },
                { label: "Strongest layer", value: "Identity + explainability", col: "#ffb020" },
                { label: "Flow support", value: "Tracked + derived transit metrics", col: "#ff6b35" },
                { label: "Operational result", value: "Allow / Monitor / Step-up / Restrict / Deny", col: "#8f7cff" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between p-3 rounded-lg"
                  style={{ background: "rgba(0,212,255,0.06)", border: "1px solid rgba(0,212,255,0.1)" }}
                >
                  <span className="text-sm" style={{ color: "#8db0c8" }}>
                    {item.label}
                  </span>
                  <span className="text-sm font-bold font-mono text-right" style={{ color: item.col }}>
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
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
                  style={{ background: "rgba(0,212,255,0.1)", border: "1px solid rgba(0,212,255,0.2)" }}
                >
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

        <div className="mb-16">
          <div className="text-center mb-10">
            <h3 style={{ color: "#e8f4fd" }}>
              Implemented investigation stack in this <span className="gradient-text">architecture</span>
            </h3>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {stack.map((item) => (
              <div
                key={item.label}
                className="rounded-xl p-6"
                style={{ background: "rgba(10,22,40,0.5)", border: "1px solid rgba(0,212,255,0.1)" }}
              >
                <div className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: item.color }}>
                  {item.label}
                </div>
                <h4 className="mb-3" style={{ color: "#e8f4fd" }}>
                  {item.title}
                </h4>
                <div className="space-y-2">
                  {item.lines.map((line) => (
                    <div key={line} className="text-xs leading-5" style={{ color: "#8db0c8" }}>
                      {line}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          className="rounded-3xl p-8"
          style={{ background: "rgba(10,22,40,0.72)", border: "1px solid rgba(0,212,255,0.14)" }}
        >
          <div className="grid lg:grid-cols-2 gap-8 items-start">
            <div>
              <div className="text-xs font-mono uppercase tracking-widest mb-3" style={{ color: "#00d4ff" }}>
                WHAT IS TRUE TODAY
              </div>
              <h3 style={{ color: "#e8f4fd" }}>
                The architecture is stronger than a typical hackathon <span className="gradient-text">if-else fraud demo</span>
              </h3>
              <p className="text-sm leading-7 mt-4" style={{ color: "#8db0c8" }}>
                We already have linked data, persona-aware digital twins, signal extraction, rule evaluation, layered
                scoring, simulator-driven event testing, and an investigation dashboard. This means the platform is
                already useful for explainable trust decisions and suspicious journey walkthroughs.
              </p>
            </div>

            <div>
              <div className="text-xs font-mono uppercase tracking-widest mb-3" style={{ color: "#00d4ff" }}>
                WHERE THE CURRENT BUILD IS HONEST
              </div>
              <div className="space-y-3">
                {[
                  "Transit and flow layers are implemented using tracked entities plus derived indicators from the available synthetic ecosystem.",
                  "The app currently runs as a local demo product with generated JSON fixtures instead of a live banking event bus.",
                  "Identity and trust intelligence is the most mature part of the current build because it is directly backed by the richest linked datasets.",
                ].map((line) => (
                  <div
                    key={line}
                    className="rounded-2xl p-4"
                    style={{ background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.12)" }}
                  >
                    <div className="text-sm leading-6" style={{ color: "#c8e6f0" }}>
                      {line}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
