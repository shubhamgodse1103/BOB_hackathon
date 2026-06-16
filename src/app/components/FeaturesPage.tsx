import { useState } from "react";
import { Brain, Fingerprint, Monitor, AlertTriangle, Eye, Shield, Zap, Lock, Network } from "lucide-react";

const features = [
  {
    id: "ai-risk",
    icon: Brain,
    title: "AI Risk Scoring Engine",
    subtitle: "Real-time ML risk assessment",
    description:
      "Our proprietary ensemble model combines gradient boosting, neural networks, and rule engines to produce a sub-2ms trust score for every identity event. Trained on 340M+ banking identities with continuous online learning.",
    capabilities: [
      "Ensemble ML: XGBoost + Neural Network + Rules",
      "Sub-2ms scoring latency at 1M+ TPS",
      "Online learning with drift detection",
      "Explainable AI with SHAP-based attribution",
      "Federated learning across bank nodes",
    ],
    metric: { val: "99.7%", label: "Detection Accuracy" },
    color: "#00d4ff",
  },
  {
    id: "biometrics",
    icon: Fingerprint,
    title: "Behavioral Biometrics",
    subtitle: "Invisible continuous authentication",
    description:
      "Capture keystroke dynamics, mouse movement entropy, touch pressure, typing cadence, and navigation patterns to build an invisible biometric profile that continuously validates identity without user disruption.",
    capabilities: [
      "Keystroke dynamics & typing rhythm",
      "Mouse movement & scroll behavior",
      "Mobile touch pressure & swipe patterns",
      "Navigation graph analysis",
      "Session anomaly deviation scoring",
    ],
    metric: { val: "< 0.01%", label: "False Accept Rate" },
    color: "#7c3aed",
  },
  {
    id: "device",
    icon: Monitor,
    title: "Device Trust Intelligence",
    subtitle: "Multi-signal device fingerprinting",
    description:
      "200+ device signals collected and fused to build a Device Trust Profile. New device risk scoring, jailbreak detection, emulator identification, and enterprise device posture assessment.",
    capabilities: [
      "200+ browser/OS/hardware signals",
      "Canvas & WebGL fingerprinting",
      "Jailbreak & root detection",
      "VPN/proxy/Tor detection",
      "Emulator & bot identification",
    ],
    metric: { val: "200+", label: "Device Signals" },
    color: "#0088ff",
  },
  {
    id: "fraud",
    icon: AlertTriangle,
    title: "Fraud Detection Engine",
    subtitle: "Multi-vector fraud prevention",
    description:
      "Detect account takeover, synthetic identity fraud, authorized push payment scams, and money mule networks using graph analytics and real-time consortium intelligence from our banking network.",
    capabilities: [
      "Account takeover detection (ATO)",
      "Synthetic identity fraud",
      "APP scam detection",
      "Money mule network graph",
      "First-party fraud scoring",
    ],
    metric: { val: "78ms", label: "Avg. Response Time" },
    color: "#ff6b35",
  },
  {
    id: "insider",
    icon: Eye,
    title: "Insider Threat Monitoring",
    subtitle: "Employee behavior analytics",
    description:
      "Protect against both malicious insiders and compromised employee accounts. UEBA-powered analysis tracks data exfiltration patterns, privilege abuse, and off-hours access anomalies.",
    capabilities: [
      "UEBA: User & Entity Behavior Analytics",
      "Privilege escalation detection",
      "Data exfiltration monitoring",
      "Peer-group deviation scoring",
      "Off-hours & after-hours alerting",
    ],
    metric: { val: "94%", label: "Insider Detection Rate" },
    color: "#ff4757",
  },
  {
    id: "privacy",
    icon: Shield,
    title: "Privacy-by-Design Framework",
    subtitle: "Compliant data minimization",
    description:
      "Differential privacy, data minimization, and on-device processing ensure behavioral signals never expose PII. Full GDPR Article 25 compliance with automated data subject rights management.",
    capabilities: [
      "Differential privacy noise injection",
      "On-device feature extraction",
      "Data minimization pipelines",
      "GDPR Art. 25 compliance automation",
      "Right to erasure with model purging",
    ],
    metric: { val: "0 PII", label: "Stored Behavioral Data" },
    color: "#00ff88",
  },
  {
    id: "realtime",
    icon: Zap,
    title: "Real-Time Verification",
    subtitle: "Event-driven identity validation",
    description:
      "Kafka-powered event streaming processes every identity signal within milliseconds. Our CEP engine detects complex fraud patterns across multi-step transaction flows in real time.",
    capabilities: [
      "Kafka-based event streaming",
      "Complex Event Processing (CEP)",
      "Sub-50ms end-to-end latency",
      "Multi-step transaction correlation",
      "Real-time consortium signal sharing",
    ],
    metric: { val: "50ms", label: "End-to-End Latency" },
    color: "#ffb020",
  },
  {
    id: "adaptive",
    icon: Lock,
    title: "Adaptive Authentication",
    subtitle: "Frictionless step-up orchestration",
    description:
      "Orchestrate MFA, biometric challenges, and knowledge-based authentication only when risk thresholds demand it. 87% of sessions pass through with zero friction under our model.",
    capabilities: [
      "Risk-based MFA orchestration",
      "FIDO2 & WebAuthn integration",
      "Passwordless authentication",
      "Silent re-authentication",
      "Challenge API for third-party MFA",
    ],
    metric: { val: "87%", label: "Zero-Friction Sessions" },
    color: "#00b8d9",
  },
];

export function FeaturesPage() {
  const [activeFeature, setActiveFeature] = useState(features[0]);

  return (
    <div className="relative min-h-screen cyber-grid pt-24 pb-20 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "#00d4ff" }}>PLATFORM CAPABILITIES</div>
          <h2 style={{ color: "#e8f4fd" }}>
            Enterprise-Grade <span className="gradient-text">Security Features</span>
          </h2>
          <p className="mt-4 text-lg max-w-2xl mx-auto" style={{ color: "#8db0c8" }}>
            Eight interconnected security layers work in concert to deliver comprehensive identity trust assessment.
          </p>
        </div>

        {/* Feature selector grid */}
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
                  border: `1px solid ${isActive ? feat.color + "40" : "rgba(0,212,255,0.08)"}`,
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

        {/* Feature detail */}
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
                  <div className="text-sm" style={{ color: activeFeature.color }}>{activeFeature.subtitle}</div>
                </div>
              </div>

              <p className="text-base leading-relaxed mb-8" style={{ color: "#8db0c8" }}>
                {activeFeature.description}
              </p>

              {/* Key metric */}
              <div
                className="inline-flex flex-col p-5 rounded-xl"
                style={{ background: `${activeFeature.color}0d`, border: `1px solid ${activeFeature.color}25` }}
              >
                <div className="text-4xl font-bold font-mono" style={{ color: activeFeature.color }}>
                  {activeFeature.metric.val}
                </div>
                <div className="text-sm mt-1" style={{ color: "#8db0c8" }}>{activeFeature.metric.label}</div>
              </div>
            </div>

            <div>
              <div className="text-xs font-mono uppercase tracking-widest mb-5" style={{ color: "#6b9ab8" }}>
                KEY CAPABILITIES
              </div>
              <div className="space-y-3">
                {activeFeature.capabilities.map((cap, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 p-4 rounded-xl"
                    style={{ background: "rgba(0,212,255,0.04)", border: "1px solid rgba(0,212,255,0.08)" }}
                  >
                    <div
                      className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold"
                      style={{ background: `${activeFeature.color}20`, color: activeFeature.color }}
                    >
                      {i + 1}
                    </div>
                    <span className="text-sm" style={{ color: "#c8e6f0" }}>{cap}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* All features mini-grid */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
          {features.map((feat) => (
            <div
              key={feat.id}
              className="p-5 rounded-xl text-center"
              style={{ background: "rgba(10,22,40,0.5)", border: "1px solid rgba(0,212,255,0.08)" }}
            >
              <div className="text-2xl font-bold mb-1" style={{ color: feat.color }}>{feat.metric.val}</div>
              <div className="text-xs" style={{ color: "#6b9ab8" }}>{feat.metric.label}</div>
              <div className="text-xs mt-1.5 font-semibold" style={{ color: "#8db0c8" }}>{feat.title}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
