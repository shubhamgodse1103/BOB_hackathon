import { useState } from "react";
import { Activity, BarChart3, Database, Fingerprint, GitBranch, Network, Shield, Waypoints } from "lucide-react";
import { dashboardSummary } from "../data/demoData";

const features = [
  {
    id: "data-foundation",
    icon: Database,
    title: "Linked Twin Data Foundation",
    subtitle: "Ten connected datasets, one customer context",
    description:
      "The product is grounded in a generated banking ecosystem that connects customer, account, device, location, beneficiary, identity event, journey, trust, network, and twin feature data.",
    capabilities: [
      "10 source files stitched into one demo corpus",
      "100,000 customers and accounts represented",
      "1.2M+ linked events available for derivation",
      "Raw CSVs converted into compact app-ready JSON outputs",
      "No frontend dependence on huge raw files during runtime",
    ],
    metric: { val: `${dashboardSummary.sample.filesUsed}`, label: "Linked source files" },
    color: "#00d4ff",
  },
  {
    id: "context-builder",
    icon: GitBranch,
    title: "Context Builder",
    subtitle: "Score after enrichment, not before",
    description:
      "Before any rule fires, the event is enriched with customer profile, account posture, known devices, trusted locations, beneficiary relationships, trust history, journey context, network posture, and flow state.",
    capabilities: [
      "Customer + account + twin baseline merge",
      "Known device and location lookup",
      "Beneficiary and journey context stitching",
      "Trust trend and network posture enrichment",
      "Single risk context object passed into scoring",
    ],
    metric: { val: "1 object", label: "Unified risk context" },
    color: "#00ff88",
  },
  {
    id: "signals",
    icon: Activity,
    title: "Signal Extraction Layer",
    subtitle: "Reusable facts for multiple rules",
    description:
      "Instead of hardcoding every condition inside scoring logic, the engine extracts reusable signals such as new device, amount spike, trust decline, route reuse, pass-through risk, and weak KYC.",
    capabilities: [
      "Device, location, behavior, trust, flow, and network signal groups",
      "Signals can be reused by multiple rules and multiple layers",
      "Cleaner auditing than giant nested if-else trees",
      "Easy to add new rules without rewriting scoring logic",
      "Built for explainability on the dashboard",
    ],
    metric: { val: "40+", label: "Signals modeled" },
    color: "#ffb020",
  },
  {
    id: "flow",
    icon: Waypoints,
    title: "Transit & Flow Intelligence",
    subtitle: "Follow the account trail",
    description:
      "The current build adds flow entities and transit metrics so suspicious money movement can be evaluated beyond pure identity anomalies. This is how Digital Twin begins to detect mule-like behavior.",
    capabilities: [
      "Pass-through ratio and retention ratio",
      "Holding-duration and transit-cycle pressure",
      "Source and destination diversity indicators",
      "Route reuse and hop count proxies",
      "Investigation-ready money trail summaries on the dashboard",
    ],
    metric: { val: "6 layers", label: "Investigation flow" },
    color: "#ff6b6b",
  },
  {
    id: "identity",
    icon: Fingerprint,
    title: "Digital Twin Identity Trust",
    subtitle: "Persona-aware baseline comparison",
    description:
      "Each twin carries a persona, trust posture, behavior band, recurring rhythm, device familiarity, journey sensitivity, and verification threshold so the engine can compare current behavior to expected behavior.",
    capabilities: [
      "Persona-linked thresholds and risk tolerance",
      "Behavior bands for amount, timing, and channel preference",
      "Device familiarity and location trust posture",
      "Journey sensitivity for recovery and onboarding",
      "Trust history used to explain drift over time",
    ],
    metric: { val: "4 personas", label: "Twin archetypes" },
    color: "#8f7cff",
  },
  {
    id: "decisions",
    icon: Shield,
    title: "Explainable Decisions",
    subtitle: "Operational output, not just a score",
    description:
      "The rule engine returns a final action and explains why it happened. Triggered signals, layer contributions, persona comparison, and verification guidance are all surfaced directly in the app.",
    capabilities: [
      "Allow, monitor, step up, restrict, and deny actions",
      "Triggered rule and signal visibility",
      "Persona-comparison explanation text",
      "Recommended verification path for each decision",
      "Readable output for judges, analysts, and developers",
    ],
    metric: { val: "5 actions", label: "Decision outcomes" },
    color: "#4ecdc4",
  },
  {
    id: "dashboard",
    icon: BarChart3,
    title: "Investigation Dashboard",
    subtitle: "Live demo storytelling layer",
    description:
      "The dashboard is no longer a decorative mockup. It reads generated twin data, shows active alerts, visualizes money trails, displays layered risk outputs, and supports persona-driven walkthroughs.",
    capabilities: [
      "Persona selector and event scenario switching",
      "Alert queue and investigation summary view",
      "Source-sender-receiver flow visualization",
      "Transit snapshot, trust posture, and journey sections",
      "Why flagged and why allowed explainability panels",
    ],
    metric: { val: "Live", label: "UI investigation view" },
    color: "#00b8d9",
  },
  {
    id: "simulator",
    icon: Network,
    title: "Simulator-to-Detection Loop",
    subtitle: "Interactive transaction testing",
    description:
      "A dedicated simulator page lets the team inject a transaction or identity event, send it into the runtime, and instantly inspect the resulting detection output on the dashboard.",
    capabilities: [
      "Demo transaction creation from the UI",
      "Immediate runtime scoring path",
      "Alert generation without backend APIs",
      "Good for hackathon storytelling and validation",
      "Easy bridge to realtime APIs later",
    ],
    metric: { val: "Instant", label: "Scoring feedback" },
    color: "#ff9f1c",
  },
];

export function FeaturesPage() {
  const [activeFeature, setActiveFeature] = useState(features[0]);

  return (
    <div className="relative min-h-screen cyber-grid pt-24 pb-20 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "#00d4ff" }}>
            PLATFORM CAPABILITIES
          </div>
          <h2 style={{ color: "#e8f4fd" }}>
            Features aligned to the <span className="gradient-text">current implementation</span>
          </h2>
          <p className="mt-4 text-lg max-w-3xl mx-auto" style={{ color: "#8db0c8" }}>
            These are the capabilities the product actually demonstrates today: linked data ingestion, twin derivation,
            signal-driven rules, layered investigation, simulator scoring, and explainable dashboard outputs.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {features.map((feat) => {
            const Icon = feat.icon;
            const isActive = activeFeature.id === feat.id;
            return (
              <button
                key={feat.id}
                onClick={() => setActiveFeature(feat)}
                className="p-4 rounded-xl text-left transition-all duration-200"
                style={{
                  background: isActive ? `${feat.color}12` : "rgba(10, 22, 40, 0.5)",
                  border: `1px solid ${isActive ? `${feat.color}40` : "rgba(0,212,255,0.08)"}`,
                  transform: isActive ? "translateY(-2px)" : "none",
                }}
              >
                <Icon className="w-5 h-5 mb-2" style={{ color: isActive ? feat.color : "#6b9ab8" }} />
                <div className="text-xs font-semibold leading-tight" style={{ color: isActive ? "#e8f4fd" : "#8db0c8" }}>
                  {feat.title}
                </div>
              </button>
            );
          })}
        </div>

        <div
          className="rounded-3xl p-8 lg:p-12 transition-all duration-300"
          style={{
            background: "rgba(10, 22, 40, 0.7)",
            border: `1px solid ${activeFeature.color}25`,
            backdropFilter: "blur(20px)",
          }}
        >
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <div>
              <div className="flex items-center gap-4 mb-6">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center"
                  style={{ background: `${activeFeature.color}15`, border: `1px solid ${activeFeature.color}30` }}
                >
                  {(() => {
                    const Icon = activeFeature.icon;
                    return <Icon className="w-8 h-8" style={{ color: activeFeature.color }} />;
                  })()}
                </div>
                <div>
                  <h3 style={{ color: "#e8f4fd" }}>{activeFeature.title}</h3>
                  <div className="text-sm" style={{ color: activeFeature.color }}>
                    {activeFeature.subtitle}
                  </div>
                </div>
              </div>

              <p className="text-base leading-relaxed mb-8" style={{ color: "#8db0c8" }}>
                {activeFeature.description}
              </p>

              <div
                className="inline-flex flex-col p-5 rounded-xl"
                style={{ background: `${activeFeature.color}0d`, border: `1px solid ${activeFeature.color}25` }}
              >
                <div className="text-4xl font-bold font-mono" style={{ color: activeFeature.color }}>
                  {activeFeature.metric.val}
                </div>
                <div className="text-sm mt-1" style={{ color: "#8db0c8" }}>
                  {activeFeature.metric.label}
                </div>
              </div>
            </div>

            <div>
              <div className="text-xs font-mono uppercase tracking-widest mb-5" style={{ color: "#6b9ab8" }}>
                WHAT THIS FEATURE CONTRIBUTES
              </div>
              <div className="space-y-3">
                {activeFeature.capabilities.map((cap, i) => (
                  <div
                    key={cap}
                    className="flex items-start gap-3 p-4 rounded-xl"
                    style={{ background: "rgba(0,212,255,0.04)", border: "1px solid rgba(0,212,255,0.08)" }}
                  >
                    <div
                      className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold"
                      style={{ background: `${activeFeature.color}20`, color: activeFeature.color }}
                    >
                      {i + 1}
                    </div>
                    <span className="text-sm leading-6" style={{ color: "#c8e6f0" }}>
                      {cap}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
          {features.map((feat) => (
            <div
              key={feat.id}
              className="p-5 rounded-xl text-center"
              style={{ background: "rgba(10,22,40,0.5)", border: "1px solid rgba(0,212,255,0.08)" }}
            >
              <div className="text-2xl font-bold mb-1" style={{ color: feat.color }}>
                {feat.metric.val}
              </div>
              <div className="text-xs" style={{ color: "#6b9ab8" }}>
                {feat.metric.label}
              </div>
              <div className="text-xs mt-1.5 font-semibold" style={{ color: "#8db0c8" }}>
                {feat.title}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
