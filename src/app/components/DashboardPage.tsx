import { useMemo, useState } from "react";
import { Activity, AlertTriangle, Bell, CheckCircle, Fingerprint, GitBranch, Lock, Monitor, Shield, UserCheck } from "lucide-react";
import { Area, AreaChart, PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { customerProfiles, dashboardSummary, getCustomerEvents, personas } from "../data/demoData";
import { buildRiskContext } from "../lib/contextBuilder";
import { assessOnboarding, scoreEvent } from "../lib/riskEngine";
import type { DetectionAlert } from "../types/identity";

const decisionColor = {
  allow: "#00ff88",
  monitor: "#00d4ff",
  step_up: "#ffb020",
  restrict: "#ff6b35",
  deny: "#ff4757",
} as const;

const actionLabel = {
  allow: "ALLOW",
  monitor: "MONITOR",
  step_up: "STEP-UP",
  restrict: "RESTRICT",
  deny: "DENY",
} as const;

function MoneyTrailGraph({ path }: { path: string[] }) {
  const points = path.map((label, index) => ({
    id: `${label}-${index}`,
    label,
    x: 90 + index * 180,
    y: 110 + (index % 2) * 22,
  }));

  return (
    <svg viewBox="0 0 620 230" className="w-full h-[230px]">
      <defs>
        <linearGradient id="flowLine" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#00d4ff" />
          <stop offset="100%" stopColor="#00ff88" />
        </linearGradient>
      </defs>

      {points.slice(0, -1).map((point, index) => {
        const next = points[index + 1]!;
        return (
          <g key={`${point.id}-${next.id}`}>
            <line x1={point.x + 38} y1={point.y} x2={next.x - 38} y2={next.y} stroke="url(#flowLine)" strokeWidth="3" strokeLinecap="round" />
            <polygon points={`${next.x - 42},${next.y - 7} ${next.x - 42},${next.y + 7} ${next.x - 28},${next.y}`} fill="#00ff88" />
          </g>
        );
      })}

      {points.map((point, index) => (
        <g key={point.id}>
          <circle cx={point.x} cy={point.y} r="34" fill="rgba(0,212,255,0.12)" stroke="rgba(0,212,255,0.5)" strokeWidth="2" />
          <text x={point.x} y={point.y - 4} textAnchor="middle" fill="#e8f4fd" fontSize="12" fontWeight="700">
            {index === 0 ? "SOURCE" : index === points.length - 1 ? "RECEIVER" : "ACCOUNT"}
          </text>
          <text x={point.x} y={point.y + 16} textAnchor="middle" fill="#6b9ab8" fontSize="10">
            {point.label.length > 16 ? `${point.label.slice(0, 16)}...` : point.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function DashboardPage({ liveAlerts = [] }: { onNavigate?: (id: string) => void; liveAlerts?: DetectionAlert[] }) {
  const [selectedCustomerId, setSelectedCustomerId] = useState(customerProfiles[0]?.customerId ?? "");
  const [eventIndex, setEventIndex] = useState(1);

  const profile = customerProfiles.find((item) => item.customerId === selectedCustomerId) ?? customerProfiles[0];
  const persona = personas.find((item) => item.id === profile.personaId) ?? personas[0];
  const events = getCustomerEvents(profile.customerId);
  const selectedEvent = events[eventIndex] ?? events[0];
  const decision = scoreEvent(profile, selectedEvent);
  const context = buildRiskContext(profile, selectedEvent);
  const onboarding = assessOnboarding(profile.customerId);

  const personaPeerProfiles = customerProfiles.filter((item) => item.personaId === profile.personaId);

  const alerts = useMemo(() => {
    return customerProfiles
      .flatMap((item) =>
        getCustomerEvents(item.customerId).map((event) => ({
          profile: item,
          event,
          decision: scoreEvent(item, event),
        })),
      )
      .filter((entry) => entry.decision.riskScore >= 45)
      .sort((a, b) => b.decision.riskScore - a.decision.riskScore)
      .slice(0, 6);
  }, []);

  const trustSeries = profile.trustHistory.map((point) => ({ label: point.label, score: point.score }));
  const color = decisionColor[decision.action];
  const transit = context.flow.transitMetrics;
  const flowPath = context.flow.flow.path;

  return (
    <div className="relative min-h-screen cyber-grid pt-24 pb-20 px-4 lg:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest mb-1" style={{ color: "#00d4ff" }}>
              LIVE DIGITAL TWIN DASHBOARD
            </div>
            <h2 style={{ color: "#e8f4fd" }}>
              Investigation <span className="gradient-text">Command Center</span>
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedCustomerId}
              onChange={(e) => {
                setSelectedCustomerId(e.target.value);
                setEventIndex(1);
              }}
              className="px-4 py-2 rounded-xl text-sm outline-none"
              style={{ background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.2)", color: "#e8f4fd" }}
            >
              {customerProfiles.map((item) => (
                <option key={item.customerId} value={item.customerId} style={{ background: "#0d1e35" }}>
                  {item.displayName} · {item.personaLabel}
                </option>
              ))}
            </select>
            <select
              value={eventIndex}
              onChange={(e) => setEventIndex(Number(e.target.value))}
              className="px-4 py-2 rounded-xl text-sm outline-none"
              style={{ background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.2)", color: "#e8f4fd" }}
            >
              {events.map((event, idx) => (
                <option key={event.id} value={idx} style={{ background: "#0d1e35" }}>
                  {event.title}
                </option>
              ))}
            </select>
            <div className="px-4 py-2 rounded-xl text-xs font-mono" style={{ background: "rgba(0,212,255,0.05)", color: "#6b9ab8" }}>
              10 linked datasets · 16 live twins
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[
            { label: "Trust Score", value: `${profile.trustScore}/100`, sub: profile.personaLabel, icon: Shield, accent: "#00d4ff" },
            { label: "Current Action", value: actionLabel[decision.action], sub: `Risk ${decision.riskScore}`, icon: Lock, accent: color },
            { label: "Pass-Through Ratio", value: `${Math.round(transit.passThroughRatio * 100)}%`, sub: `Retention ${Math.round(transit.retentionRatio * 100)}%`, icon: GitBranch, accent: "#00ff88" },
            { label: "Holding Duration", value: `${transit.holdingDurationMinutes} min`, sub: `${transit.transitCycleCount} transit cycles`, icon: Fingerprint, accent: "#ffb020" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="rounded-2xl p-5" style={{ background: "rgba(10,22,40,0.7)", border: "1px solid rgba(0,212,255,0.12)" }}>
                <div className="flex items-start justify-between mb-3">
                  <div className="text-xs" style={{ color: "#6b9ab8" }}>
                    {item.label}
                  </div>
                  <Icon className="w-4 h-4" style={{ color: item.accent }} />
                </div>
                <div className="text-3xl font-bold font-mono" style={{ color: item.accent }}>
                  {item.value}
                </div>
                <div className="text-xs mt-2" style={{ color: "#6b9ab8" }}>
                  {item.sub}
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid xl:grid-cols-[1.15fr_0.85fr] gap-6 mb-6">
          <div className="rounded-2xl p-6" style={{ background: "rgba(10,22,40,0.72)", border: "1px solid rgba(0,212,255,0.12)" }}>
            <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
              <div>
                <div className="text-sm font-semibold" style={{ color: "#e8f4fd" }}>
                  Lead case · {profile.displayName} · {profile.zone}
                </div>
                <div className="text-xs" style={{ color: "#6b9ab8" }}>
                  {profile.explanations.normal}
                </div>
              </div>
              <div className="px-3 py-1 rounded-full text-xs font-bold" style={{ background: `${color}18`, color, border: `1px solid ${color}30` }}>
                {actionLabel[decision.action]}
              </div>
            </div>

            <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-6">
              <div className="space-y-4">
                <div style={{ height: 180 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trustSeries}>
                      <defs>
                        <linearGradient id="trustTrace" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#00d4ff" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="label" tick={{ fill: "#6b9ab8", fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis domain={[50, 100]} tick={{ fill: "#6b9ab8", fontSize: 10 }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ background: "#0d1e35", border: "1px solid rgba(0,212,255,0.2)", borderRadius: 8, color: "#e8f4fd" }} />
                      <Area type="monotone" dataKey="score" stroke="#00d4ff" strokeWidth={2} fill="url(#trustTrace)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="rounded-2xl p-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <div className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "#6b9ab8" }}>
                    Current event
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span style={{ color: "#e8f4fd", fontWeight: 600 }}>{selectedEvent.title}</span>
                    <span style={{ color, fontSize: 12, fontWeight: 700 }}>{actionLabel[decision.action]}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 mt-3">
                    {[
                      { label: "Amount", value: selectedEvent.amount ? `INR ${Math.round(selectedEvent.amount).toLocaleString()}` : "n/a" },
                      { label: "Hour", value: `${selectedEvent.hour}:00` },
                      { label: "Journey", value: selectedEvent.journey.toUpperCase() },
                    ].map((item) => (
                      <div key={item.label}>
                        <div className="text-[11px]" style={{ color: "#6b9ab8" }}>
                          {item.label}
                        </div>
                        <div className="text-sm font-semibold" style={{ color: "#e8f4fd" }}>
                          {item.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl p-4" style={{ background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.12)" }}>
                  <div className="flex items-center gap-2 mb-3">
                    <GitBranch className="w-4 h-4" style={{ color: "#00d4ff" }} />
                    <div className="text-sm font-semibold" style={{ color: "#e8f4fd" }}>
                      Source · Sender · Receiver graph
                    </div>
                  </div>
                  <MoneyTrailGraph path={flowPath} />
                </div>

                <div className="grid md:grid-cols-2 gap-3">
                  <div className="rounded-xl p-3" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}>
                    <div className="text-[11px]" style={{ color: "#6b9ab8" }}>
                      Transit snapshot
                    </div>
                    <div className="text-xs mt-1" style={{ color: "#c8e6f0" }}>
                      PTR {Math.round(transit.passThroughRatio * 100)}% · Hold {transit.holdingDurationMinutes} min · Retention {Math.round(transit.retentionRatio * 100)}%
                    </div>
                  </div>
                  <div className="rounded-xl p-3" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}>
                    <div className="text-[11px]" style={{ color: "#6b9ab8" }}>
                      Flow metrics
                    </div>
                    <div className="text-xs mt-1" style={{ color: "#c8e6f0" }}>
                      Sources {transit.sourceDiversity} · Destinations {transit.destinationDiversity} · Hops {transit.hopCount}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl p-6" style={{ background: "rgba(10,22,40,0.72)", border: "1px solid rgba(0,212,255,0.12)" }}>
            <div className="text-sm font-semibold mb-1" style={{ color: "#e8f4fd" }}>
              Risk posture map
            </div>
            <div className="text-xs mb-4" style={{ color: "#6b9ab8" }}>
              {persona.story}
            </div>
            <div style={{ height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={profile.dimensions}>
                  <PolarGrid stroke="rgba(0,212,255,0.1)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: "#6b9ab8", fontSize: 10 }} />
                  <Radar name="Score" dataKey="score" stroke="#00d4ff" fill="#00d4ff" fillOpacity={0.15} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <div className="rounded-xl p-4 mt-4" style={{ background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.12)" }}>
              <div className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "#6b9ab8" }}>
                Persona comparison
              </div>
              <div className="space-y-2">
                {decision.personaComparison.map((line) => (
                  <div key={line} className="text-xs" style={{ color: "#c8e6f0" }}>
                    {line}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid xl:grid-cols-[0.9fr_1.1fr] gap-6 mb-6">
          <div className="rounded-2xl p-6" style={{ background: "rgba(10,22,40,0.72)", border: "1px solid rgba(0,212,255,0.12)" }}>
            <div className="text-sm font-semibold mb-3" style={{ color: "#e8f4fd" }}>
              Layered investigation breakdown
            </div>
            <div className="space-y-3">
              {decision.layerBreakdown?.map((layer) => (
                <div key={layer.id} className="rounded-xl p-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold" style={{ color: "#e8f4fd" }}>
                      {layer.label}
                    </span>
                    <span className="text-xs font-mono" style={{ color: layer.score >= 70 ? "#ff4757" : layer.score >= 45 ? "#ffb020" : "#00d4ff" }}>
                      {layer.score}
                    </span>
                  </div>
                  <div className="text-xs mt-2" style={{ color: "#6b9ab8" }}>
                    {layer.summary}
                  </div>
                  {layer.signals.length ? (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {layer.signals.map((signal) => (
                        <span key={signal} className="px-2.5 py-1 rounded-full text-[11px]" style={{ background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.14)", color: "#00d4ff" }}>
                          {signal}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl p-6" style={{ background: "rgba(10,22,40,0.72)", border: "1px solid rgba(0,212,255,0.12)" }}>
            <div className="text-sm font-semibold mb-3" style={{ color: "#e8f4fd" }}>
              Triggered rules and reasoning
            </div>
            <div className="space-y-3">
              {decision.triggeredSignals.length ? (
                decision.triggeredSignals.map((signal) => (
                  <div key={signal.code} className="rounded-xl p-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}>
                    <div className="flex items-center justify-between gap-2">
                      <span style={{ color: "#e8f4fd", fontSize: 13, fontWeight: 600 }}>{signal.label}</span>
                      <span style={{ color: "#ffb020", fontSize: 11 }}>+{signal.scoreImpact}</span>
                    </div>
                    <div className="text-xs mt-1" style={{ color: "#6b9ab8" }}>
                      {signal.detail}
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-xl p-4" style={{ background: "rgba(0,255,136,0.08)", border: "1px solid rgba(0,255,136,0.12)", color: "#c8e6f0" }}>
                  Event is inside the customer's baseline, so the twin allows it with low friction.
                </div>
              )}
            </div>
            <div className="rounded-xl p-4 mt-4" style={{ background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.12)" }}>
              <div className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "#6b9ab8" }}>
                Plain-English explanation
              </div>
              <div className="text-sm" style={{ color: "#c8e6f0" }}>
                {decision.summary}
              </div>
            </div>
          </div>
        </div>

        <div className="grid xl:grid-cols-[0.9fr_1.1fr] gap-6 mb-6">
          <div className="rounded-2xl p-6" style={{ background: "rgba(10,22,40,0.72)", border: "1px solid rgba(0,212,255,0.12)" }}>
            <div className="flex items-center gap-2 mb-4">
              <Bell className="w-4 h-4" style={{ color: "#ff4757" }} />
              <div className="text-sm font-semibold" style={{ color: "#e8f4fd" }}>
                Live alert queue
              </div>
            </div>
            <div className="space-y-3">
              {liveAlerts.slice(0, 3).map((alert) => (
                <button
                  key={alert.id}
                  onClick={() => setSelectedCustomerId(alert.customerId)}
                  className="w-full text-left rounded-xl p-4"
                  style={{ background: "rgba(255,71,87,0.08)", border: "1px solid rgba(255,71,87,0.18)" }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold" style={{ color: "#e8f4fd" }}>
                        {alert.customerName} · {alert.title}
                      </div>
                      <div className="text-xs mt-1" style={{ color: "#6b9ab8" }}>
                        Live simulator alert · {alert.personaLabel} · {alert.summary}
                      </div>
                    </div>
                    <span style={{ color: decisionColor[alert.action], fontSize: 12, fontWeight: 700 }}>{alert.riskScore}</span>
                  </div>
                </button>
              ))}
              {alerts.map((entry) => (
                <button
                  key={entry.event.id}
                  onClick={() => {
                    setSelectedCustomerId(entry.profile.customerId);
                    setEventIndex(0);
                  }}
                  className="w-full text-left rounded-xl p-4"
                  style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold" style={{ color: "#e8f4fd" }}>
                        {entry.profile.displayName} · {entry.event.title}
                      </div>
                      <div className="text-xs mt-1" style={{ color: "#6b9ab8" }}>
                        {entry.profile.personaLabel} · {entry.event.notes}
                      </div>
                    </div>
                    <span style={{ color: decisionColor[entry.decision.action], fontSize: 12, fontWeight: 700 }}>{entry.decision.riskScore}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl p-6" style={{ background: "rgba(10,22,40,0.72)", border: "1px solid rgba(0,212,255,0.12)" }}>
            <div className="flex items-center gap-2 mb-4">
              <UserCheck className="w-4 h-4" style={{ color: "#00ff88" }} />
              <div className="text-sm font-semibold" style={{ color: "#e8f4fd" }}>
                Onboarding and journey posture
              </div>
            </div>
            {onboarding && (
              <>
                <div className="rounded-xl p-4 mb-4" style={{ background: "rgba(0,212,255,0.06)", border: "1px solid rgba(0,212,255,0.12)" }}>
                  <div className="flex items-center justify-between gap-3">
                    <span style={{ color: "#e8f4fd", fontWeight: 600 }}>Onboarding decision</span>
                    <span style={{ color: decisionColor[onboarding.decision.action], fontWeight: 700 }}>
                      {actionLabel[onboarding.decision.action]}
                    </span>
                  </div>
                  <div className="text-xs mt-2" style={{ color: "#6b9ab8" }}>
                    {onboarding.decision.summary}
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-3 mb-4">
                  {onboarding.gatingChecks.map((check) => (
                    <div
                      key={check.label}
                      className="flex items-center justify-between rounded-xl p-3"
                      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}
                    >
                      <span className="text-sm" style={{ color: "#c8e6f0" }}>
                        {check.label}
                      </span>
                      {check.passed ? (
                        <CheckCircle className="w-4 h-4" style={{ color: "#00ff88" }} />
                      ) : (
                        <AlertTriangle className="w-4 h-4" style={{ color: "#ffb020" }} />
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}
            <div className="rounded-xl p-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}>
              <div className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "#6b9ab8" }}>
                Peer twin context
              </div>
              <div className="text-sm" style={{ color: "#c8e6f0" }}>
                {personaPeerProfiles.length} demo twins share this persona. Their average trust score is{" "}
                {Math.round(personaPeerProfiles.reduce((sum, item) => sum + item.trustScore, 0) / personaPeerProfiles.length)}, while this twin currently sits at{" "}
                {profile.trustScore}.
              </div>
              <div className="text-xs mt-3" style={{ color: "#8db0c8" }}>
                Dataset coverage: {dashboardSummary.sample.events.toLocaleString()} identity events across {dashboardSummary.sample.channelsObserved} event types from{" "}
                {new Date(dashboardSummary.sample.dateRange.start).getFullYear()}-{new Date(dashboardSummary.sample.dateRange.end).getFullYear()}.
              </div>
            </div>
          </div>
        </div>

        <div className="grid xl:grid-cols-[0.9fr_1.1fr] gap-6">
          <div className="rounded-2xl p-6" style={{ background: "rgba(10,22,40,0.72)", border: "1px solid rgba(0,212,255,0.12)" }}>
            <div className="text-sm font-semibold mb-4" style={{ color: "#e8f4fd" }}>
              Trusted device matrix
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(0,212,255,0.1)" }}>
                    {["Device", "Type", "OS", "Trust", "Status", "Last Seen"].map((item) => (
                      <th key={item} className="text-left pb-3 pr-4" style={{ color: "#6b9ab8", fontWeight: 600 }}>
                        {item}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {profile.devices.map((device) => (
                    <tr key={device.id} style={{ borderBottom: "1px solid rgba(0,212,255,0.05)" }}>
                      <td className="py-3 pr-4" style={{ color: "#c8e6f0" }}>
                        {device.name}
                      </td>
                      <td className="py-3 pr-4" style={{ color: "#8db0c8" }}>
                        {device.type}
                      </td>
                      <td className="py-3 pr-4" style={{ color: "#8db0c8" }}>
                        {device.os}
                      </td>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 rounded-full" style={{ background: "rgba(0,212,255,0.1)" }}>
                            <div
                              className="h-1.5 rounded-full"
                              style={{
                                width: `${device.trust}%`,
                                background: device.trust >= 80 ? "#00ff88" : device.trust >= 50 ? "#ffb020" : "#ff4757",
                              }}
                            />
                          </div>
                          <span style={{ color: "#e8f4fd" }}>{device.trust}</span>
                        </div>
                      </td>
                      <td className="py-3 pr-4" style={{ color: device.trust >= 80 ? "#00ff88" : device.trust >= 50 ? "#ffb020" : "#ff4757" }}>
                        {device.status}
                      </td>
                      <td className="py-3 pr-4" style={{ color: "#6b9ab8" }}>
                        {device.lastSeen}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl p-6" style={{ background: "rgba(10,22,40,0.72)", border: "1px solid rgba(0,212,255,0.12)" }}>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="text-sm font-semibold" style={{ color: "#e8f4fd" }}>
                Journey rhythm and baseline confidence
              </div>
              <button
                onClick={() => setEventIndex((current) => (current + 1) % events.length)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold"
                style={{ background: "rgba(0,212,255,0.08)", color: "#00d4ff", border: "1px solid rgba(0,212,255,0.2)" }}
              >
                <Activity className="w-3 h-3" />
                Next journey
              </button>
            </div>
            <div className="space-y-3 mb-5">
              {profile.financialRhythm.recurringObligations.map((item) => (
                <div key={`${item.type}-${item.window}`} className="rounded-xl p-4" style={{ background: "rgba(0,212,255,0.06)", border: "1px solid rgba(0,212,255,0.12)" }}>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold" style={{ color: "#e8f4fd" }}>
                        {item.type.toUpperCase()}
                      </div>
                      <div className="text-xs mt-1" style={{ color: "#6b9ab8" }}>
                        Window {item.window} · confidence {Math.round(item.confidence * 100)}%
                      </div>
                    </div>
                    <div className="text-sm font-semibold" style={{ color: "#00d4ff" }}>
                      INR {Math.round(item.avgAmount).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="rounded-xl p-4" style={{ background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.12)" }}>
              <div className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "#6b9ab8" }}>
                Why this persona fit
              </div>
              <div className="space-y-2">
                {profile.personaReasoning.evidence.map((line) => (
                  <div key={line} className="text-xs" style={{ color: "#c8e6f0" }}>
                    {line}
                  </div>
                ))}
              </div>
              <div className="text-xs mt-3" style={{ color: "#8db0c8" }}>
                Baseline confidence: {Math.round(profile.behavioralBaseline.baselineConfidence * 100)}%
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
