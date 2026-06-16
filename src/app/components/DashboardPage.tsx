import { useMemo, useState } from "react";
import { Activity, AlertTriangle, Bell, CheckCircle, Fingerprint, Lock, Monitor, Shield, UserCheck } from "lucide-react";
import { Area, AreaChart, PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { customerProfiles, dashboardSummary, getCustomerEvents, personas } from "../data/demoData";
import { assessOnboarding, scoreEvent } from "../lib/riskEngine";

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

export function DashboardPage() {
  const [selectedCustomerId, setSelectedCustomerId] = useState(customerProfiles[0]?.customerId ?? "");
  const [eventIndex, setEventIndex] = useState(1);

  const profile = customerProfiles.find((item) => item.customerId === selectedCustomerId) ?? customerProfiles[0];
  const persona = personas.find((item) => item.id === profile.personaId) ?? personas[0];
  const events = getCustomerEvents(profile.customerId);
  const selectedEvent = events[eventIndex] ?? events[0];
  const decision = scoreEvent(profile, selectedEvent);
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

  return (
    <div className="relative min-h-screen cyber-grid pt-24 pb-20 px-4 lg:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest mb-1" style={{ color: "#00d4ff" }}>
              LIVE DIGITAL TWIN DASHBOARD
            </div>
            <h2 style={{ color: "#e8f4fd" }}>
              Identity Trust <span className="gradient-text">Monitor</span>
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
              100k txn sample · 12 demo twins
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[
            { label: "Trust Score", value: `${profile.trustScore}/100`, sub: profile.personaLabel, icon: Shield, accent: "#00d4ff" },
            { label: "Current Action", value: actionLabel[decision.action], sub: `Risk ${decision.riskScore}`, icon: Lock, accent: color },
            { label: "Preferred Channel", value: profile.behavioralBaseline.preferredChannel.toUpperCase(), sub: `${profile.behavioralBaseline.txnsObserved} txns seen`, icon: Monitor, accent: "#00ff88" },
            { label: "Persona Threshold", value: `${profile.riskToleranceProfile.stepUpThreshold}+`, sub: profile.riskToleranceProfile.recoverySensitivity, icon: Fingerprint, accent: "#ffb020" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-2xl p-5"
                style={{ background: "rgba(10,22,40,0.7)", border: "1px solid rgba(0,212,255,0.12)" }}
              >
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

        <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-6 mb-6">
          <div
            className="rounded-2xl p-6"
            style={{ background: "rgba(10,22,40,0.72)", border: "1px solid rgba(0,212,255,0.12)" }}
          >
            <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
              <div>
                <div className="text-sm font-semibold" style={{ color: "#e8f4fd" }}>
                  {profile.displayName} · {profile.zone}
                </div>
                <div className="text-xs" style={{ color: "#6b9ab8" }}>
                  {profile.explanations.normal}
                </div>
              </div>
              <div
                className="px-3 py-1 rounded-full text-xs font-bold"
                style={{ background: `${color}18`, color, border: `1px solid ${color}30` }}
              >
                {actionLabel[decision.action]}
              </div>
            </div>

            <div className="grid md:grid-cols-[0.95fr_1.05fr] gap-6">
              <div>
                <div style={{ height: 190 }}>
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
                      <Tooltip
                        contentStyle={{ background: "#0d1e35", border: "1px solid rgba(0,212,255,0.2)", borderRadius: 8, color: "#e8f4fd" }}
                      />
                      <Area type="monotone" dataKey="score" stroke="#00d4ff" strokeWidth={2} fill="url(#trustTrace)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="text-xs mt-3" style={{ color: "#6b9ab8" }}>
                  Trust history is derived from baseline fit, recurring rhythm strength, and device posture.
                </div>
              </div>

              <div>
                <div className="text-sm font-semibold mb-2" style={{ color: "#e8f4fd" }}>
                  Current event
                </div>
                <div className="rounded-2xl p-4 mb-4" style={{ background: "rgba(0,212,255,0.06)", border: "1px solid rgba(0,212,255,0.12)" }}>
                  <div className="flex items-center justify-between gap-4 mb-2">
                    <span style={{ color: "#e8f4fd", fontWeight: 600 }}>{selectedEvent.title}</span>
                    <span style={{ color, fontSize: 12, fontWeight: 700 }}>{actionLabel[decision.action]}</span>
                  </div>
                  <div className="text-xs" style={{ color: "#6b9ab8" }}>
                    {selectedEvent.notes}
                  </div>
                  <div className="grid grid-cols-3 gap-3 mt-4">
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

                <div className="text-sm font-semibold mb-2" style={{ color: "#e8f4fd" }}>
                  Why the engine responded this way
                </div>
                <div className="space-y-2">
                  {decision.triggeredSignals.length ? (
                    decision.triggeredSignals.map((signal) => (
                      <div
                        key={signal.code}
                        className="rounded-xl p-3"
                        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}
                      >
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
                    <div className="rounded-xl p-3" style={{ background: "rgba(0,255,136,0.08)", border: "1px solid rgba(0,255,136,0.12)", color: "#c8e6f0" }}>
                      Event is inside the customer's baseline, so the twin allows it with low friction.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div
            className="rounded-2xl p-6"
            style={{ background: "rgba(10,22,40,0.72)", border: "1px solid rgba(0,212,255,0.12)" }}
          >
            <div className="text-sm font-semibold mb-1" style={{ color: "#e8f4fd" }}>
              Persona dimension map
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

        <div className="grid lg:grid-cols-[1fr_1fr] gap-6 mb-6">
          <div
            className="rounded-2xl p-6"
            style={{ background: "rgba(10,22,40,0.72)", border: "1px solid rgba(0,212,255,0.12)" }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Bell className="w-4 h-4" style={{ color: "#ff4757" }} />
              <div className="text-sm font-semibold" style={{ color: "#e8f4fd" }}>
                Highest-risk staged alerts
              </div>
            </div>
            <div className="space-y-3">
              {alerts.map((entry) => (
                <div
                  key={entry.event.id}
                  className="rounded-xl p-4"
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
                    <span style={{ color: decisionColor[entry.decision.action], fontSize: 12, fontWeight: 700 }}>
                      {entry.decision.riskScore}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            className="rounded-2xl p-6"
            style={{ background: "rgba(10,22,40,0.72)", border: "1px solid rgba(0,212,255,0.12)" }}
          >
            <div className="flex items-center gap-2 mb-4">
              <UserCheck className="w-4 h-4" style={{ color: "#00ff88" }} />
              <div className="text-sm font-semibold" style={{ color: "#e8f4fd" }}>
                Onboarding assessment
              </div>
            </div>
            {onboarding && (
              <>
                <div className="rounded-xl p-4 mb-4" style={{ background: "rgba(0,212,255,0.06)", border: "1px solid rgba(0,212,255,0.12)" }}>
                  <div className="flex items-center justify-between gap-3">
                    <span style={{ color: "#e8f4fd", fontWeight: 600 }}>Decision</span>
                    <span style={{ color: decisionColor[onboarding.decision.action], fontWeight: 700 }}>
                      {actionLabel[onboarding.decision.action]}
                    </span>
                  </div>
                  <div className="text-xs mt-2" style={{ color: "#6b9ab8" }}>
                    {onboarding.decision.summary}
                  </div>
                </div>
                <div className="space-y-3">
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
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_1fr] gap-6">
          <div
            className="rounded-2xl p-6"
            style={{ background: "rgba(10,22,40,0.72)", border: "1px solid rgba(0,212,255,0.12)" }}
          >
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

          <div
            className="rounded-2xl p-6"
            style={{ background: "rgba(10,22,40,0.72)", border: "1px solid rgba(0,212,255,0.12)" }}
          >
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="text-sm font-semibold" style={{ color: "#e8f4fd" }}>
                Recurring rhythm and peer baseline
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
                <div
                  key={`${item.type}-${item.window}`}
                  className="rounded-xl p-4"
                  style={{ background: "rgba(0,212,255,0.06)", border: "1px solid rgba(0,212,255,0.12)" }}
                >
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
            <div className="rounded-xl p-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}>
              <div className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "#6b9ab8" }}>
                Peer twin context
              </div>
              <div className="text-sm" style={{ color: "#c8e6f0" }}>
                {personaPeerProfiles.length} demo twins share this persona. Their average trust score is{" "}
                {Math.round(personaPeerProfiles.reduce((sum, item) => sum + item.trustScore, 0) / personaPeerProfiles.length)}
                , while this twin currently sits at {profile.trustScore}.
              </div>
              <div className="text-xs mt-3" style={{ color: "#8db0c8" }}>
                Dataset coverage: {dashboardSummary.sample.transactions.toLocaleString()} transactions across{" "}
                {dashboardSummary.sample.channelsObserved} channels from{" "}
                {new Date(dashboardSummary.sample.dateRange.start).getFullYear()}-
                {new Date(dashboardSummary.sample.dateRange.end).getFullYear()}.
              </div>
            </div>
            <div className="rounded-xl p-4 mt-4" style={{ background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.12)" }}>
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
