import { Brain, Activity, Lock, Fingerprint, Shield, Cloud, Database, Cpu, Network } from "lucide-react";

const techStack = [
  {
    category: "AI / Machine Learning",
    icon: Brain,
    color: "#7c3aed",
    items: [
      { name: "XGBoost", desc: "Gradient boosted tree ensemble for tabular fraud features" },
      { name: "PyTorch", desc: "Deep learning for sequence modeling and behavioral patterns" },
      { name: "Apache Flink", desc: "Stateful streaming compute for real-time feature engineering" },
      { name: "MLflow", desc: "Model registry, versioning, and experiment tracking" },
      { name: "ONNX Runtime", desc: "Cross-platform model serving at sub-millisecond latency" },
    ],
  },
  {
    category: "Behavioral Analytics",
    icon: Activity,
    color: "#00d4ff",
    items: [
      { name: "Keystroke Dynamics SDK", desc: "Browser JS + mobile SDK for typing pattern capture" },
      { name: "WebGL Fingerprinting", desc: "GPU-based canvas rendering for device identification" },
      { name: "Session Recording Engine", desc: "Mouse movement, scroll, and click entropy analysis" },
      { name: "Sequence Modeling", desc: "LSTM-based navigation graph analysis" },
      { name: "Anomaly Detection", desc: "Isolation Forest + Autoencoder hybrid approach" },
    ],
  },
  {
    category: "Zero Trust Security",
    icon: Lock,
    color: "#ff4757",
    items: [
      { name: "SPIFFE / SPIRE", desc: "Workload identity and attestation for service mesh" },
      { name: "Open Policy Agent", desc: "Policy-as-code for fine-grained access control" },
      { name: "mTLS Everywhere", desc: "Mutual TLS authentication across all service boundaries" },
      { name: "Envoy Proxy", desc: "L7 proxy with identity-aware policy enforcement" },
      { name: "Vault (HashiCorp)", desc: "Secrets management and dynamic credential rotation" },
    ],
  },
  {
    category: "Device Fingerprinting",
    icon: Fingerprint,
    color: "#ff6b35",
    items: [
      { name: "FingerprintJS Pro", desc: "200+ browser signals with 99.5% accuracy" },
      { name: "iOS / Android SDK", desc: "Native mobile device attestation with hardware keys" },
      { name: "Bot Detection", desc: "Headless browser, automation, and CAPTCHA bypass detection" },
      { name: "Network Intelligence", desc: "VPN, proxy, Tor, datacenter IP detection" },
      { name: "Risk Scoring API", desc: "Real-time device trust score via REST + gRPC" },
    ],
  },
  {
    category: "Privacy Layer",
    icon: Shield,
    color: "#00ff88",
    items: [
      { name: "Differential Privacy", desc: "Laplace mechanism noise injection on behavioral features" },
      { name: "Federated Learning", desc: "On-device model training without raw data egress" },
      { name: "Secure Enclaves", desc: "Intel SGX / AWS Nitro for confidential computation" },
      { name: "Data Minimization", desc: "Automated PII stripping with feature-only storage" },
      { name: "GDPR Automation", desc: "Right-to-erasure with model data purging pipelines" },
    ],
  },
  {
    category: "Cloud Scalability",
    icon: Cloud,
    color: "#0088ff",
    items: [
      { name: "Kubernetes (EKS/GKE)", desc: "Container orchestration with auto-scaling to 1M+ TPS" },
      { name: "Apache Kafka", desc: "Event streaming backbone — 99.99% durability SLA" },
      { name: "Redis Cluster", desc: "Sub-1ms feature store with multi-region replication" },
      { name: "Cassandra", desc: "Time-series behavioral history at petabyte scale" },
      { name: "Multi-Cloud", desc: "Active-active deployment across AWS, GCP, and Azure" },
    ],
  },
];

const integrations = [
  "Core Banking Systems", "Mobile Banking Apps", "Open Banking APIs",
  "SIEM Platforms", "Identity Providers (OIDC/SAML)", "Card Processing Networks",
  "Fraud Management Tools", "SOAR Platforms", "Risk Engines",
  "AML Systems", "KYC Providers", "HSM / Key Management",
];

const compliance = [
  { name: "GDPR", desc: "Art. 25 Privacy by Design" },
  { name: "PSD2 / RTS SCA", desc: "Strong Customer Authentication" },
  { name: "DORA", desc: "Digital Operational Resilience" },
  { name: "Basel IV", desc: "Operational Risk Framework" },
  { name: "SOC 2 Type II", desc: "Security & Availability" },
  { name: "ISO 27001", desc: "Information Security Mgmt" },
  { name: "FIPS 140-2", desc: "Cryptographic Module Standard" },
  { name: "PCI DSS v4", desc: "Payment Card Data Security" },
];

export function TechnologyPage() {
  return (
    <div className="relative min-h-screen cyber-grid pt-24 pb-20 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "#00d4ff" }}>TECHNOLOGY STACK</div>
          <h2 style={{ color: "#e8f4fd" }}>
            Enterprise-Grade <span className="gradient-text">Infrastructure</span>
          </h2>
          <p className="mt-4 text-lg max-w-2xl mx-auto" style={{ color: "#8db0c8" }}>
            Built on battle-tested open-source foundations with proprietary AI layers for banking-grade performance.
          </p>
        </div>

        {/* Tech stack grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {techStack.map((tech) => {
            const Icon = tech.icon;
            return (
              <div
                key={tech.category}
                className="rounded-2xl p-6 group transition-all duration-300"
                style={{
                  background: "rgba(10, 22, 40, 0.6)",
                  border: "1px solid rgba(0,212,255,0.1)",
                  backdropFilter: "blur(12px)",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = `${tech.color}35`;
                  (e.currentTarget as HTMLDivElement).style.background = "rgba(10, 22, 40, 0.85)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(0,212,255,0.1)";
                  (e.currentTarget as HTMLDivElement).style.background = "rgba(10, 22, 40, 0.6)";
                }}
              >
                <div className="flex items-center gap-3 mb-5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: `${tech.color}15`, border: `1px solid ${tech.color}25` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: tech.color }} />
                  </div>
                  <h3 style={{ color: "#e8f4fd", fontSize: "1rem" }}>{tech.category}</h3>
                </div>
                <div className="space-y-3">
                  {tech.items.map((item) => (
                    <div key={item.name} className="flex flex-col gap-0.5">
                      <span className="text-sm font-semibold" style={{ color: tech.color }}>{item.name}</span>
                      <span className="text-xs" style={{ color: "#6b9ab8" }}>{item.desc}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Integrations */}
        <div className="mb-16">
          <div className="text-center mb-8">
            <h3 style={{ color: "#e8f4fd" }}>
              Native <span className="gradient-text">Integrations</span>
            </h3>
            <p className="text-sm mt-2" style={{ color: "#8db0c8" }}>Pre-built connectors for the entire banking technology ecosystem</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {integrations.map((int) => (
              <div
                key={int}
                className="px-5 py-2.5 rounded-full text-sm transition-all duration-200"
                style={{
                  background: "rgba(0,212,255,0.06)",
                  border: "1px solid rgba(0,212,255,0.15)",
                  color: "#c8e6f0",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.background = "rgba(0,212,255,0.12)";
                  (e.currentTarget as HTMLDivElement).style.color = "#00d4ff";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.background = "rgba(0,212,255,0.06)";
                  (e.currentTarget as HTMLDivElement).style.color = "#c8e6f0";
                }}
              >
                {int}
              </div>
            ))}
          </div>
        </div>

        {/* Compliance */}
        <div
          className="rounded-3xl p-8"
          style={{ background: "rgba(10, 22, 40, 0.7)", border: "1px solid rgba(0,212,255,0.15)", backdropFilter: "blur(20px)" }}
        >
          <div className="text-center mb-8">
            <h3 style={{ color: "#e8f4fd" }}>
              Regulatory <span className="gradient-text">Compliance</span>
            </h3>
            <p className="text-sm mt-2" style={{ color: "#8db0c8" }}>Certified and aligned with global banking regulatory frameworks</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {compliance.map((c) => (
              <div
                key={c.name}
                className="p-5 rounded-xl text-center"
                style={{ background: "rgba(0, 255, 136, 0.04)", border: "1px solid rgba(0, 255, 136, 0.12)" }}
              >
                <div className="text-sm font-bold mb-1" style={{ color: "#00ff88" }}>{c.name}</div>
                <div className="text-xs" style={{ color: "#6b9ab8" }}>{c.desc}</div>
              </div>
            ))}
          </div>

          {/* SLA row */}
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 pt-8" style={{ borderTop: "1px solid rgba(0,212,255,0.08)" }}>
            {[
              { val: "99.99%", label: "Availability SLA" },
              { val: "< 2ms", label: "p99 Scoring Latency" },
              { val: "1M+", label: "Events per Second" },
              { val: "0 RTO", label: "Zero Downtime Deploy" },
            ].map((sla) => (
              <div key={sla.label} className="text-center">
                <div className="text-2xl font-bold gradient-text">{sla.val}</div>
                <div className="text-xs mt-1" style={{ color: "#6b9ab8" }}>{sla.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
