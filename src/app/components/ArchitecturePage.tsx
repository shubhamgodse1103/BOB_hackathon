import { useState } from "react";
import { ArrowDown, ArrowRight, Brain, Database, Fingerprint, Layers, Shield, Workflow } from "lucide-react";
import { dashboardSummary, personas } from "../data/demoData";

const layers = [
  {
    id: "sample",
    label: "01 · DATA SAMPLING",
    color: "#0088ff",
    components: ["100k transaction sample", "Accounts", "Customers", "Products", "Linkage joins"],
    icon: Database,
    desc: "The pipeline starts from a local 100,000-transaction sample so the product is grounded in real banking rhythm rather than hand-authored demo values.",
  },
  {
    id: "features",
    label: "02 · BEHAVIOR DERIVATION",
    color: "#00b8d9",
    components: ["UPI ratio", "Transfer ratio", "Burst ratio", "Recurring rhythm", "Counterparty diversity"],
    icon: Workflow,
    desc: "Derived features normalize amount bands, timing preferences, monthly inflows, and recurring obligations into compact trust signals.",
  },
  {
    id: "twin",
    label: "03 · DIGITAL TWIN STORE",
    color: "#00d4ff",
    components: ["Persona assignment", "Static identity profile", "Device baseline", "Financial rhythm", "Explanations"],
    icon: Layers,
    desc: "Each selected customer gets a persona-aware digital twin with a narrative baseline explaining what is normal and what should trigger concern.",
  },
  {
    id: "risk",
    label: "04 · RISK SCORING ENGINE",
    color: "#7c3aed",
    components: ["Weighted rules", "Amount drift", "Time anomaly", "New device", "Recovery sensitivity"],
    icon: Brain,
    desc: "The scoring engine is intentionally transparent: it turns triggered signals into a risk score, decision, and human-readable explanation.",
  },
  {
    id: "decision",
    label: "05 · DECISION ORCHESTRATION",
    color: "#00ff88",
    components: ["Allow", "Monitor", "Step-up", "Restrict", "Deny"],
    icon: Shield,
    desc: "Decisions are mapped to friction only when needed. Low-risk events stay seamless; mismatched onboarding and recovery flows escalate immediately.",
  },
  {
    id: "experience",
    label: "06 · PRODUCT SURFACES",
    color: "#ffb020",
    components: ["Dashboard", "Persona scenarios", "Architecture view", "Trust explanation panels", "Onboarding assessment"],
    icon: Fingerprint,
    desc: "The prototype UI now consumes generated JSON fixtures and exposes why a twin was allowed or flagged at each point in the journey.",
  },
];

const dataFlow = [
  { step: "1", label: "Sample transactions", desc: `${dashboardSummary.sample.transactions.toLocaleString()} rows sampled from the local RBIH/IIT-D dataset`, color: "#0088ff" },
  { step: "2", label: "Join context", desc: "Account, customer, product, KYC, and mobile-update context are merged", color: "#00b8d9" },
  { step: "3", label: "Assign persona", desc: `${personas.length} V1 personas map users into believable behavior groups`, color: "#00d4ff" },
  { step: "4", label: "Build twin", desc: "Twin stores baseline amounts, channels, device posture, and recurring rhythm", color: "#7c3aed" },
  { step: "5", label: "Score event", desc: "Payment, recovery, or onboarding event is compared against the baseline", color: "#00ff88" },
  { step: "6", label: "Apply action", desc: "Allow / monitor / step-up / restrict / deny with explanation", color: "#ffb020" },
];

export function ArchitecturePage() {
  const [activeLayer, setActiveLayer] = useState<string | null>(null);

  return (
    <div className="relative min-h-screen cyber-grid pt-24 pb-20 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "#00d4ff" }}>
            IMPLEMENTED ARCHITECTURE
          </div>
          <h2 style={{ color: "#e8f4fd" }}>
            Product <span className="gradient-text">Architecture</span>
          </h2>
          <p className="mt-4 text-lg max-w-3xl mx-auto" style={{ color: "#8db0c8" }}>
            This architecture reflects what is actually wired in V1: a sampled data pipeline, persona-based twin store,
            explainable risk scoring, and UI surfaces that consume generated fixtures.
          </p>
        </div>

        <div className="mb-16">
          <div className="space-y-3">
            {layers.map((layer, idx) => {
              const Icon = layer.icon;
              const isActive = activeLayer === layer.id;
              return (
                <div key={layer.id}>
                  <button
                    className="w-full rounded-2xl p-5 text-left transition-all duration-300"
                    style={{
                      background: isActive ? `${layer.color}0f` : "rgba(10, 22, 40, 0.5)",
                      border: `1px solid ${isActive ? layer.color + "40" : "rgba(0,212,255,0.08)"}`,
                    }}
                    onClick={() => setActiveLayer(isActive ? null : layer.id)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${layer.color}18`, border: `1px solid ${layer.color}30` }}>
                        <Icon className="w-5 h-5" style={{ color: layer.color }} />
                      </div>
                      <div className="flex-1">
                        <div className="text-xs font-mono font-bold tracking-widest" style={{ color: layer.color }}>
                          {layer.label}
                        </div>
                        {isActive && (
                          <p className="text-sm mt-1" style={{ color: "#8db0c8" }}>
                            {layer.desc}
                          </p>
                        )}
                      </div>
                      <div className="hidden sm:flex flex-wrap gap-2">
                        {layer.components.map((component) => (
                          <span
                            key={component}
                            className="px-3 py-1 rounded-full text-xs"
                            style={{
                              background: isActive ? `${layer.color}15` : "rgba(0,212,255,0.06)",
                              color: isActive ? layer.color : "#6b9ab8",
                              border: `1px solid ${isActive ? layer.color + "25" : "rgba(0,212,255,0.1)"}`,
                            }}
                          >
                            {component}
                          </span>
                        ))}
                      </div>
                    </div>
                  </button>
                  {idx < layers.length - 1 && (
                    <div className="flex justify-center my-1">
                      <ArrowDown className="w-4 h-4" style={{ color: "rgba(0,212,255,0.3)" }} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="mb-16">
          <div className="text-center mb-10">
            <h3 style={{ color: "#e8f4fd" }}>
              Twin <span className="gradient-text">Data Flow</span>
            </h3>
            <p className="text-sm mt-2" style={{ color: "#8db0c8" }}>
              From raw transaction sample to explainable trust decision
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {dataFlow.map((step, idx) => (
              <div key={step.step} className="relative">
                <div className="rounded-xl p-5" style={{ background: "rgba(10,22,40,0.6)", border: "1px solid rgba(0,212,255,0.1)" }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold mb-3" style={{ background: `${step.color}18`, color: step.color, border: `1px solid ${step.color}30` }}>
                    {step.step}
                  </div>
                  <div className="text-sm font-semibold mb-1" style={{ color: "#e8f4fd" }}>
                    {step.label}
                  </div>
                  <div className="text-xs" style={{ color: "#6b9ab8" }}>
                    {step.desc}
                  </div>
                </div>
                {idx < dataFlow.length - 1 && idx % 3 !== 2 && (
                  <div className="hidden md:block absolute top-1/2 -right-2 -translate-y-1/2 z-10">
                    <ArrowRight className="w-4 h-4" style={{ color: "rgba(0,212,255,0.4)" }} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl p-8" style={{ background: "rgba(10,22,40,0.7)", border: "1px solid rgba(0,212,255,0.15)" }}>
          <div className="text-center mb-8">
            <h3 style={{ color: "#e8f4fd" }}>
              What the scoring engine actually <span className="gradient-text">weights</span>
            </h3>
          </div>
          <div className="grid md:grid-cols-5 gap-4 items-center">
            {[
              { label: "Persona amount fit", weight: "24", desc: "Amount vs p50-p90 band", col: "#00d4ff" },
              { label: "Device novelty", weight: "24", desc: "New device + tolerance", col: "#0088ff" },
              { label: "Timing drift", weight: "12", desc: "Event hour vs baseline", col: "#7c3aed" },
              { label: "Behavior spikes", weight: "23", desc: "Counterparty, burst, transfer shift", col: "#00ff88" },
              { label: "Recovery / KYC", weight: "27", desc: "Onboarding mismatch or recent profile changes", col: "#ffb020" },
            ].map((component, idx) => (
              <div key={component.label} className="flex flex-col items-center gap-3">
                <div className="w-full rounded-xl p-4 text-center" style={{ background: `${component.col}0d`, border: `1px solid ${component.col}25` }}>
                  <div className="text-2xl font-bold font-mono" style={{ color: component.col }}>
                    {component.weight}
                  </div>
                  <div className="text-xs mt-1" style={{ color: "#e8f4fd" }}>
                    {component.label}
                  </div>
                  <div className="text-xs mt-1" style={{ color: "#6b9ab8" }}>
                    {component.desc}
                  </div>
                </div>
                {idx < 4 && <div className="hidden md:block text-sm font-bold" style={{ color: "rgba(0,212,255,0.4)" }}>+</div>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
