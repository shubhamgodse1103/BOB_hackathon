import { Activity, BarChart3, Database, MonitorSmartphone, Radar, Shield, Workflow } from "lucide-react";

const implementationStack = [
  {
    category: "Frontend Application",
    icon: MonitorSmartphone,
    color: "#00d4ff",
    items: [
      { name: "React 18", desc: "Interactive single-page product shell for dashboard, simulator, and story pages." },
      { name: "TypeScript", desc: "Typed contracts for customer twins, risk signals, rules, and investigation layers." },
      { name: "Vite 6", desc: "Fast local development and production build pipeline for the demo app." },
    ],
  },
  {
    category: "UI & Visualization",
    icon: BarChart3,
    color: "#00ff88",
    items: [
      { name: "Tailwind CSS 4", desc: "Custom cyber-grid styling, responsive layouts, and design tokens." },
      { name: "Recharts", desc: "Used for the dashboard visual layers, trust trends, and investigation charts." },
      { name: "Lucide Icons", desc: "Consistent icon system across navigation, architecture, and analysis cards." },
    ],
  },
  {
    category: "Data Engineering",
    icon: Database,
    color: "#ffb347",
    items: [
      { name: "Python Pipeline", desc: "Local generator converts raw CSV sources into compact demo-ready JSON outputs." },
      { name: "Pandas + NumPy", desc: "Profile derivation, persona mapping, aggregation, and synthetic feature shaping." },
      { name: "CSV -> JSON Layer", desc: "Builds app-consumable fixtures instead of loading large raw files in the UI." },
    ],
  },
  {
    category: "Detection Runtime",
    icon: Workflow,
    color: "#8f7cff",
    items: [
      { name: "Context Builder", desc: "Enriches each event with customer, device, journey, trust, and network context." },
      { name: "Signal Extractor", desc: "Produces reusable device, behavior, transit, flow, and identity signals." },
      { name: "Rule + Decision Engine", desc: "Evaluates deterministic rules and returns explainable actions." },
    ],
  },
  {
    category: "Mule & Twin Intelligence",
    icon: Radar,
    color: "#ff6b6b",
    items: [
      { name: "Flow Tracker", desc: "Builds money-trail entities and path summaries for investigation views." },
      { name: "Layered Risk Model", desc: "Screening, transit, flow, identity, network, and aggregation layers." },
      { name: "Digital Twin Baselines", desc: "Persona-aware behavioral ranges, rhythm patterns, and trust posture." },
    ],
  },
  {
    category: "Demo Delivery Model",
    icon: Shield,
    color: "#4ecdc4",
    items: [
      { name: "Generated JSON Fixtures", desc: "Serves realistic demo data directly inside the frontend runtime." },
      { name: "Local Simulation Loop", desc: "Transaction simulator pushes events into the scoring pipeline instantly." },
      { name: "Explainable Outputs", desc: "Every action includes layer scores, triggers, and investigation reasoning." },
    ],
  },
];

const dataSources = [
  "customer_master",
  "account_master",
  "device_registry",
  "location_registry",
  "beneficiary_registry",
  "identity_events",
  "customer_journeys",
  "digital_twin_features",
  "network_features",
  "trust_history",
];

const runtimeNotes = [
  {
    title: "Current Runtime",
    value: "Local demo engine",
    desc: "The app currently runs on generated JSON and in-app scoring logic, not a live bank feed.",
  },
  {
    title: "Scoring Style",
    value: "Explainable rules",
    desc: "Signals and rules are deterministic so the dashboard can clearly show why something was flagged.",
  },
  {
    title: "Money Flow Support",
    value: "Derived + tracked",
    desc: "Transit and path logic use the available synthetic ecosystem and tracked flow entities in the current build.",
  },
  {
    title: "Upgrade Path",
    value: "Realtime-ready architecture",
    desc: "The same pipeline can later sit behind APIs, streams, or a core banking event bus.",
  },
];

export function TechnologyPage() {
  return (
    <div className="relative min-h-screen cyber-grid pt-24 pb-20 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "#00d4ff" }}>
            IMPLEMENTED TECHNOLOGY STACK
          </div>
          <h2 style={{ color: "#e8f4fd" }}>
            Built As A <span className="gradient-text">Digital Twin Investigation Platform</span>
          </h2>
          <p className="mt-4 text-lg max-w-3xl mx-auto" style={{ color: "#8db0c8" }}>
            This screen reflects the stack we are actually using today: a React and Vite product shell, a Python
            derived-data pipeline, and an explainable layered detection engine for money flow and identity trust.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {implementationStack.map((section) => {
            const Icon = section.icon;

            return (
              <div
                key={section.category}
                className="rounded-2xl p-6 transition-all duration-300"
                style={{
                  background: "rgba(10, 22, 40, 0.7)",
                  border: "1px solid rgba(0,212,255,0.12)",
                  backdropFilter: "blur(12px)",
                }}
              >
                <div className="flex items-center gap-3 mb-5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: `${section.color}18`, border: `1px solid ${section.color}30` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: section.color }} />
                  </div>
                  <h3 style={{ color: "#e8f4fd", fontSize: "1rem" }}>{section.category}</h3>
                </div>

                <div className="space-y-3">
                  {section.items.map((item) => (
                    <div key={item.name} className="rounded-xl p-3" style={{ background: "rgba(255,255,255,0.02)" }}>
                      <div className="text-sm font-semibold mb-1" style={{ color: section.color }}>
                        {item.name}
                      </div>
                      <div className="text-xs leading-5" style={{ color: "#7ea3bd" }}>
                        {item.desc}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mb-16">
          <div
            className="rounded-3xl p-8"
            style={{ background: "rgba(10, 22, 40, 0.72)", border: "1px solid rgba(0,212,255,0.14)" }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center"
                style={{ background: "rgba(0,212,255,0.14)", border: "1px solid rgba(0,212,255,0.2)" }}
              >
                <Database className="w-5 h-5" style={{ color: "#00d4ff" }} />
              </div>
              <div>
                <h3 style={{ color: "#e8f4fd" }}>Data Foundation</h3>
                <p className="text-sm" style={{ color: "#8db0c8" }}>
                  The digital twin is generated from ten linked synthetic banking datasets.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 mb-6">
              {dataSources.map((source) => (
                <div
                  key={source}
                  className="px-4 py-2 rounded-full text-sm font-mono"
                  style={{
                    background: "rgba(0,212,255,0.06)",
                    border: "1px solid rgba(0,212,255,0.15)",
                    color: "#c8e6f0",
                  }}
                >
                  {source}
                </div>
              ))}
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              {[
                { label: "Raw sources", value: "10" },
                { label: "Generated outputs", value: "6+" },
                { label: "Primary delivery", value: "JSON fixtures" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl p-4"
                  style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}
                >
                  <div className="text-2xl font-bold gradient-text">{stat.value}</div>
                  <div className="text-xs mt-1 uppercase tracking-[0.16em]" style={{ color: "#6b9ab8" }}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          className="rounded-3xl p-8 mb-16"
          style={{ background: "rgba(10, 22, 40, 0.75)", border: "1px solid rgba(255,179,71,0.15)" }}
        >
          <div className="text-center mb-8">
            <div className="text-xs font-mono uppercase tracking-widest mb-3" style={{ color: "#ffb347" }}>
              Runtime Characteristics
            </div>
            <h3 style={{ color: "#e8f4fd" }}>
              What The <span className="gradient-text">Current Build</span> Actually Does
            </h3>
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
            {runtimeNotes.map((note) => (
              <div
                key={note.title}
                className="rounded-2xl p-5"
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}
              >
                <div className="text-xs uppercase tracking-[0.16em] mb-2" style={{ color: "#6b9ab8" }}>
                  {note.title}
                </div>
                <div className="text-lg font-semibold mb-2" style={{ color: "#ffb347" }}>
                  {note.value}
                </div>
                <div className="text-sm leading-6" style={{ color: "#8db0c8" }}>
                  {note.desc}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {[
            {
              title: "Development Stack",
              icon: Activity,
              color: "#00d4ff",
              lines: ["`npm run dev` for local runtime", "`npm run build` for production bundle", "`npm run generate:data` for dataset refresh"],
            },
            {
              title: "Scoring Philosophy",
              icon: Shield,
              color: "#00ff88",
              lines: ["Context first", "Signals second", "Rules and layers after enrichment"],
            },
            {
              title: "Investigation Focus",
              icon: Workflow,
              color: "#ff6b6b",
              lines: ["Money flow follows the account trail", "Identity trust explains the movement", "Dashboard surfaces the final decision"],
            },
          ].map((panel) => {
            const Icon = panel.icon;

            return (
              <div
                key={panel.title}
                className="rounded-2xl p-6"
                style={{ background: "rgba(10, 22, 40, 0.68)", border: "1px solid rgba(0,212,255,0.1)" }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: `${panel.color}16`, border: `1px solid ${panel.color}26` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: panel.color }} />
                  </div>
                  <h3 style={{ color: "#e8f4fd", fontSize: "1rem" }}>{panel.title}</h3>
                </div>

                <div className="space-y-3">
                  {panel.lines.map((line) => (
                    <div key={line} className="text-sm leading-6" style={{ color: "#8db0c8" }}>
                      {line}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
