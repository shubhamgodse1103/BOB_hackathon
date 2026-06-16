import { useState } from "react";
import { Mail, Linkedin, Github, ExternalLink, Users, Trophy, BookOpen, Code } from "lucide-react";

const teamMembers = [
  {
    name: "Dr. Sarah Chen",
    role: "Chief AI & Security Architect",
    specialty: "Behavioral AI, Zero Trust, Banking Risk Systems",
    avatar: "SC",
    color: "#00d4ff",
    bio: "Former VP of Fraud AI at JPMorgan Chase. Ph.D. in Machine Learning from MIT. 14 years in financial cybersecurity.",
  },
  {
    name: "Marcus Okonkwo",
    role: "Lead Engineer — Identity Platform",
    specialty: "Distributed Systems, Real-Time ML, Privacy Engineering",
    avatar: "MO",
    color: "#7c3aed",
    bio: "Ex-Google Senior SWE. Built identity infrastructure serving 2B+ users. Expert in Kafka, Flink, and federated systems.",
  },
  {
    name: "Priya Sharma",
    role: "Product & Strategy Lead",
    specialty: "Fintech GTM, Banking Partnerships, Regulatory Affairs",
    avatar: "PS",
    color: "#00ff88",
    bio: "Former Director of Digital Identity at HSBC. MBA from Wharton. Led PSD2 and Open Banking compliance programs.",
  },
  {
    name: "James Müller",
    role: "Privacy & Compliance Architect",
    specialty: "GDPR, Data Governance, Cryptographic Privacy",
    avatar: "JM",
    color: "#ffb020",
    bio: "Certified CIPP/E & CISM. Former RegTech lead at Deutsche Bank. Expert in differential privacy and EU digital finance regulation.",
  },
];

const projectHighlights = [
  { icon: Trophy, label: "Finalist", desc: "Global FinTech Innovation Challenge 2025" },
  { icon: Users, label: "340M+", desc: "Simulated Identity Protection Capacity" },
  { icon: BookOpen, label: "8 Papers", desc: "Research Publications in AI Security" },
  { icon: Code, label: "Open API", desc: "REST + gRPC Integration Specs Available" },
];

export function ContactPage() {
  const [form, setForm] = useState({ name: "", org: "", email: "", interest: "demo", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="relative min-h-screen cyber-grid pt-24 pb-20 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "#00d4ff" }}>PROJECT TEAM & CONTACT</div>
          <h2 style={{ color: "#e8f4fd" }}>
            Meet the <span className="gradient-text">Team</span>
          </h2>
          <p className="mt-4 text-lg max-w-2xl mx-auto" style={{ color: "#8db0c8" }}>
            A multidisciplinary team of AI researchers, security engineers, and fintech strategists building the future of identity trust.
          </p>
        </div>

        {/* Project highlights */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
          {projectHighlights.map((h) => {
            const Icon = h.icon;
            return (
              <div
                key={h.label}
                className="rounded-xl p-5 text-center"
                style={{ background: "rgba(10, 22, 40, 0.6)", border: "1px solid rgba(0,212,255,0.1)" }}
              >
                <Icon className="w-6 h-6 mx-auto mb-3" style={{ color: "#00d4ff" }} />
                <div className="text-xl font-bold" style={{ color: "#00d4ff" }}>{h.label}</div>
                <div className="text-xs mt-1" style={{ color: "#6b9ab8" }}>{h.desc}</div>
              </div>
            );
          })}
        </div>

        {/* Team grid */}
        <div className="grid md:grid-cols-2 gap-6 mb-16">
          {teamMembers.map((member) => (
            <div
              key={member.name}
              className="rounded-2xl p-7 transition-all duration-300"
              style={{ background: "rgba(10, 22, 40, 0.7)", border: "1px solid rgba(0,212,255,0.12)", backdropFilter: "blur(12px)" }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.borderColor = `${member.color}35`;
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(0,212,255,0.12)";
              }}
            >
              <div className="flex items-start gap-5">
                {/* Avatar */}
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold flex-shrink-0"
                  style={{
                    background: `${member.color}15`,
                    border: `2px solid ${member.color}35`,
                    color: member.color,
                    fontFamily: "'JetBrains Mono', monospace",
                  }}
                >
                  {member.avatar}
                </div>
                <div className="flex-1">
                  <h3 className="mb-0.5" style={{ color: "#e8f4fd", fontSize: "1.1rem" }}>{member.name}</h3>
                  <div className="text-sm font-semibold mb-1" style={{ color: member.color }}>{member.role}</div>
                  <div className="text-xs mb-3" style={{ color: "#6b9ab8" }}>{member.specialty}</div>
                  <p className="text-sm" style={{ color: "#8db0c8" }}>{member.bio}</p>
                  <div className="flex gap-3 mt-4">
                    {[Linkedin, Github, Mail].map((Icon, i) => (
                      <button
                        key={i}
                        className="p-2 rounded-lg transition-all duration-200"
                        style={{ background: "rgba(0,212,255,0.06)", color: "#6b9ab8", border: "1px solid rgba(0,212,255,0.1)" }}
                        onMouseEnter={(e) => {
                          (e.currentTarget as HTMLButtonElement).style.color = "#00d4ff";
                          (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(0,212,255,0.3)";
                        }}
                        onMouseLeave={(e) => {
                          (e.currentTarget as HTMLButtonElement).style.color = "#6b9ab8";
                          (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(0,212,255,0.1)";
                        }}
                      >
                        <Icon className="w-4 h-4" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Contact form + info */}
        <div className="grid lg:grid-cols-2 gap-10">
          {/* Form */}
          <div
            className="rounded-2xl p-8"
            style={{ background: "rgba(10, 22, 40, 0.7)", border: "1px solid rgba(0,212,255,0.15)", backdropFilter: "blur(20px)" }}
          >
            <h3 className="mb-2" style={{ color: "#e8f4fd" }}>Request a Demo</h3>
            <p className="text-sm mb-6" style={{ color: "#8db0c8" }}>
              Connect with our team to see Identity Digital Twin in action for your banking use case.
            </p>

            {submitted ? (
              <div
                className="p-8 rounded-xl text-center"
                style={{ background: "rgba(0, 255, 136, 0.06)", border: "1px solid rgba(0, 255, 136, 0.2)" }}
              >
                <div className="text-4xl mb-3">✓</div>
                <div className="text-lg font-semibold mb-2" style={{ color: "#00ff88" }}>Message Received</div>
                <div className="text-sm" style={{ color: "#8db0c8" }}>
                  Our team will contact you within 24 hours to arrange a personalized demo session.
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: "#6b9ab8" }}>Full Name</label>
                    <input
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Jane Smith"
                      className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-200"
                      style={{
                        background: "rgba(0,212,255,0.05)",
                        border: "1px solid rgba(0,212,255,0.15)",
                        color: "#e8f4fd",
                      }}
                      onFocus={(e) => { e.target.style.borderColor = "rgba(0,212,255,0.5)"; }}
                      onBlur={(e) => { e.target.style.borderColor = "rgba(0,212,255,0.15)"; }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: "#6b9ab8" }}>Organization</label>
                    <input
                      required
                      value={form.org}
                      onChange={(e) => setForm({ ...form, org: e.target.value })}
                      placeholder="Global Bank Corp"
                      className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-200"
                      style={{ background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.15)", color: "#e8f4fd" }}
                      onFocus={(e) => { e.target.style.borderColor = "rgba(0,212,255,0.5)"; }}
                      onBlur={(e) => { e.target.style.borderColor = "rgba(0,212,255,0.15)"; }}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: "#6b9ab8" }}>Business Email</label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="jane.smith@globalbank.com"
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-200"
                    style={{ background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.15)", color: "#e8f4fd" }}
                    onFocus={(e) => { e.target.style.borderColor = "rgba(0,212,255,0.5)"; }}
                    onBlur={(e) => { e.target.style.borderColor = "rgba(0,212,255,0.15)"; }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: "#6b9ab8" }}>Area of Interest</label>
                  <select
                    value={form.interest}
                    onChange={(e) => setForm({ ...form, interest: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-200"
                    style={{ background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.15)", color: "#e8f4fd" }}
                  >
                    <option value="demo" style={{ background: "#0a1628" }}>Live Platform Demo</option>
                    <option value="pilot" style={{ background: "#0a1628" }}>Pilot Program</option>
                    <option value="partnership" style={{ background: "#0a1628" }}>Strategic Partnership</option>
                    <option value="investment" style={{ background: "#0a1628" }}>Investment Inquiry</option>
                    <option value="research" style={{ background: "#0a1628" }}>Research Collaboration</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: "#6b9ab8" }}>Message</label>
                  <textarea
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us about your identity security challenges..."
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-200 resize-none"
                    style={{ background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.15)", color: "#e8f4fd" }}
                    onFocus={(e) => { e.target.style.borderColor = "rgba(0,212,255,0.5)"; }}
                    onBlur={(e) => { e.target.style.borderColor = "rgba(0,212,255,0.15)"; }}
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl font-semibold transition-all duration-200 glow-cyan"
                  style={{ background: "linear-gradient(135deg, #00d4ff, #0088ff)", color: "#050d1a" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = "0.9"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = "1"; }}
                >
                  Send Message
                </button>
              </form>
            )}
          </div>

          {/* Info */}
          <div className="space-y-6">
            <div
              className="rounded-2xl p-7"
              style={{ background: "rgba(10, 22, 40, 0.6)", border: "1px solid rgba(0,212,255,0.1)" }}
            >
              <h3 className="mb-4" style={{ color: "#e8f4fd", fontSize: "1.1rem" }}>Project Resources</h3>
              <div className="space-y-3">
                {[
                  { label: "Technical Documentation", desc: "Architecture specs, API reference, and integration guides" },
                  { label: "Research Paper", desc: "Identity Digital Twin: A Framework for Continuous Trust Assessment" },
                  { label: "Demo Credentials", desc: "Request sandbox API keys for evaluation environment" },
                  { label: "Investment Deck", desc: "Business model, market analysis, and roadmap overview" },
                ].map((r) => (
                  <div
                    key={r.label}
                    className="flex items-start justify-between p-4 rounded-xl group cursor-pointer transition-all duration-200"
                    style={{ background: "rgba(0,212,255,0.04)", border: "1px solid rgba(0,212,255,0.08)" }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(0,212,255,0.25)"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(0,212,255,0.08)"; }}
                  >
                    <div>
                      <div className="text-sm font-semibold" style={{ color: "#c8e6f0" }}>{r.label}</div>
                      <div className="text-xs mt-0.5" style={{ color: "#6b9ab8" }}>{r.desc}</div>
                    </div>
                    <ExternalLink className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "#00d4ff" }} />
                  </div>
                ))}
              </div>
            </div>

            <div
              className="rounded-2xl p-7"
              style={{ background: "rgba(0, 212, 255, 0.04)", border: "1px solid rgba(0,212,255,0.15)" }}
            >
              <div className="text-xs font-mono uppercase tracking-widest mb-3" style={{ color: "#00d4ff" }}>CONTACT</div>
              <div className="space-y-3">
                {[
                  { label: "General Inquiries", val: "hello@identitydigitaltwin.io" },
                  { label: "Security Research", val: "security@identitydigitaltwin.io" },
                  { label: "Partnerships", val: "partnerships@identitydigitaltwin.io" },
                ].map((c) => (
                  <div key={c.label} className="flex flex-col">
                    <span className="text-xs" style={{ color: "#6b9ab8" }}>{c.label}</span>
                    <span className="text-sm font-mono" style={{ color: "#00d4ff" }}>{c.val}</span>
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
