import { useState } from "react";
import { ArrowDown, ArrowRight, Brain, Database, Fingerprint, GitBranch, Shield, Waypoints } from "lucide-react";
import { dashboardSummary } from "../data/demoData";

const layers = [
  {
    id: "stream",
    label: "01 · TRANSACTION STREAM",
    color: "#0088ff",
    components: ["Transfer event", "Recovery event", "Beneficiary event", "Device change event"],
    icon: Database,
    desc: "The system starts from a transaction or identity event emitted from the customer surface or event stream.",
  },
  {
    id: "screening",
    label: "02 · LAYER 1 SCREENING",
    color: "#00d4ff",
    components: ["Amount spike", "Velocity spike", "Balance shock", "Activity shift"],
    icon: Brain,
    desc: "Layer 1 answers only one question: is this transaction abnormal enough to investigate further?",
  },
  {
    id: "transit",
    label: "03 · LAYER 2 TRANSIT",
    color: "#00ff88",
    components: ["Pass-through ratio", "Retention ratio", "Holding duration", "Transit cycles"],
    icon: Waypoints,
    desc: "Layer 2 estimates whether the account is behaving like a transit account instead of a value-holding account.",
  },
  {
    id: "flow",
    label: "04 · LAYER 3 FLOW",
    color: "#ffb020",
    components: ["Flow entity", "Route reuse", "Hop count", "Trail similarity"],
    icon: GitBranch,
    desc: "Layer 3 reconstructs the money path and checks whether flow routes and downstream behavior repeat in suspicious ways.",
  },
  {
    id: "identity",
    label: "05 · LAYER 4 IDENTITY",
    color: "#ff6b35",
    components: ["Device risk", "Location drift", "Recovery flow", "Trust decline", "Journey risk"],
    icon: Fingerprint,
    desc: "Identity and trust intelligence enrich the money case with behavioral and contextual evidence from the synthetic ecosystem.",
  },
  {
    id: "network",
    label: "06 · LAYER 5 NETWORK",
    color: "#7c3aed",
    components: ["Fan-in", "Fan-out", "Centrality proxy", "Network risk"],
    icon: Shield,
    desc: "The network layer estimates whether the account is part of a broader connected-risk cluster.",
  },
];

const dataFlow = [
  { step: "1", label: "Ingest event", desc: "A customer transaction or identity event enters the detection pipeline", color: "#0088ff" },
  { step: "2", label: "Build context", desc: "Customer, account, device, location, beneficiary, trust, journey, and network context are loaded", color: "#00b8d9" },
  { step: "3", label: "Track flow", desc: "A flow entity plus transit metrics such as PTR, retention, holding time, and path are generated", color: "#00d4ff" },
  { step: "4", label: "Score 5 layers", desc: "Screening, Transit, Flow, Identity, and Network layers score the case independently", color: "#00ff88" },
  { step: "5", label: "Aggregate risk", desc: "Layer scores are weighted into a final mule-risk action", color: "#ffb020" },
  { step: "6", label: "Open investigation", desc: "Dashboard shows flow trail, transit metrics, trust signals, and the final action", color: "#7c3aed" },
];

const weights = [
  { label: "Layer 1 Screening", weight: "10%", desc: "Fast anomaly gate", col: "#00d4ff" },
  { label: "Layer 2 Transit", weight: "30%", desc: "Transit-account behavior", col: "#00ff88" },
  { label: "Layer 3 Flow", weight: "30%", desc: "Money trail intelligence", col: "#ffb020" },
  { label: "Layer 4 Identity", weight: "15%", desc: "Trust and context evidence", col: "#ff6b35" },
  { label: "Layer 5 Network", weight: "15%", desc: "Connected-risk view", col: "#7c3aed" },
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
            Digital Twin <span className="gradient-text">Architecture</span>
          </h2>
          <p className="mt-4 text-lg max-w-4xl mx-auto" style={{ color: "#8db0c8" }}>
            The system follows funds first, then enriches the case with identity and trust intelligence. It is designed
            as a mule-account detection and investigation stack, not as a simple fraud scorecard.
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
              End-to-end <span className="gradient-text">Pipeline</span>
            </h3>
            <p className="text-sm mt-2" style={{ color: "#8db0c8" }}>
              Built on {dashboardSummary.sample.filesUsed} linked datasets with {dashboardSummary.sample.events.toLocaleString()} reusable event records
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
              Layer aggregation in the <span className="gradient-text">final risk engine</span>
            </h3>
          </div>
          <div className="grid md:grid-cols-5 gap-4 items-center">
            {weights.map((component, idx) => (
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
                {idx < weights.length - 1 && <div className="hidden md:block text-sm font-bold" style={{ color: "rgba(0,212,255,0.4)" }}>+</div>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
