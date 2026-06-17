import { useMemo, useState } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, Cpu, Shield, Smartphone } from "lucide-react";
import { customerProfiles } from "../data/demoData";
import { simulateTransaction } from "../lib/detectionRuntime";
import type { DetectionAlert, TransactionSimulationInput } from "../types/identity";

type SimulationResult = ReturnType<typeof simulateTransaction>;

export function TransactionSimulatorPage({
  onNavigate,
  onAlertCreated,
}: {
  onNavigate?: (id: string) => void;
  onAlertCreated?: (alert: DetectionAlert) => void;
}) {
  const defaultProfile = customerProfiles[0];
  const [form, setForm] = useState<TransactionSimulationInput>({
    customerId: defaultProfile.customerId,
    accountId: defaultProfile.accountId,
    eventType: "TRANSFER",
    amount: Math.round(defaultProfile.behavioralBaseline.typicalAmountBand.p75 || 15000),
    beneficiaryName: defaultProfile.beneficiaries[0]?.name ?? "Known Beneficiary",
    isNewBeneficiary: false,
    deviceId: defaultProfile.deviceBaseline.primaryDeviceId || defaultProfile.devices[0]?.id || "known-device",
    isNewDevice: false,
    locationId: defaultProfile.locations[0]?.id || "home-location",
    isHomeLocation: true,
    hour: Math.round(defaultProfile.behavioralBaseline.medianTxnHour || 11),
  });
  const [result, setResult] = useState<SimulationResult | null>(null);

  const profile = useMemo(
    () => customerProfiles.find((item) => item.customerId === form.customerId) ?? customerProfiles[0],
    [form.customerId],
  );

  const detectionLadder = [
    "Layer 1 screens the transaction for abnormal money movement",
    "Layer 2 checks transit-account behavior",
    "Layer 3 estimates route reuse and money-flow intelligence",
    "Layer 4 adds identity and trust evidence",
    "Layer 5 adds network exposure before final aggregation",
  ];

  function handleCustomerChange(customerId: string) {
    const nextProfile = customerProfiles.find((item) => item.customerId === customerId) ?? customerProfiles[0];
    setForm({
      customerId: nextProfile.customerId,
      accountId: nextProfile.accountId,
      eventType: "TRANSFER",
      amount: Math.round(nextProfile.behavioralBaseline.typicalAmountBand.p75 || 15000),
      beneficiaryName: nextProfile.beneficiaries[0]?.name ?? "Known Beneficiary",
      isNewBeneficiary: false,
      deviceId: nextProfile.deviceBaseline.primaryDeviceId || nextProfile.devices[0]?.id || "known-device",
      isNewDevice: false,
      locationId: nextProfile.locations[0]?.id || "home-location",
      isHomeLocation: true,
      hour: Math.round(nextProfile.behavioralBaseline.medianTxnHour || 11),
    });
    setResult(null);
  }

  function submitSimulation() {
    const simulation = simulateTransaction(form);
    setResult(simulation);
    if (simulation && onAlertCreated) {
      onAlertCreated(simulation.alert);
    }
  }

  const decision = result?.decision;
  const accent =
    decision?.action === "allow"
      ? "#00ff88"
      : decision?.action === "monitor"
        ? "#00d4ff"
        : decision?.action === "step_up"
          ? "#ffb020"
          : "#ff4757";

  return (
    <div className="relative min-h-screen cyber-grid pt-24 pb-20 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10">
          <div className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "#00d4ff" }}>
            CUSTOMER TRANSACTION SIMULATOR
          </div>
          <h2 style={{ color: "#e8f4fd" }}>
            Drive a transaction, watch the <span className="gradient-text">detection system react</span>
          </h2>
          <p className="mt-4 max-w-3xl text-lg" style={{ color: "#8db0c8" }}>
            This page acts like a lightweight customer banking UI. The submitted transaction is pushed through the
            identity trust engine and the result is immediately surfaced both here and on the analyst dashboard.
          </p>
        </div>

        <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-6">
          <div className="rounded-3xl p-7" style={{ background: "rgba(10,22,40,0.72)", border: "1px solid rgba(0,212,255,0.12)" }}>
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <div className="text-sm font-semibold" style={{ color: "#e8f4fd" }}>
                  Basic transaction UI
                </div>
                <div className="text-xs mt-1" style={{ color: "#6b9ab8" }}>
                  Simulate normal, borderline, or clearly risky customer behavior.
                </div>
              </div>
              <button
                onClick={() => onNavigate?.("dashboard")}
                className="px-4 py-2 rounded-xl text-xs font-semibold"
                style={{ background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.2)", color: "#00d4ff" }}
              >
                Open analyst dashboard
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <label className="space-y-2">
                <span className="text-xs font-mono uppercase tracking-widest" style={{ color: "#6b9ab8" }}>
                  Customer
                </span>
                <select
                  value={form.customerId}
                  onChange={(e) => handleCustomerChange(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                  style={{ background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.2)", color: "#e8f4fd" }}
                >
                  {customerProfiles.map((item) => (
                    <option key={item.customerId} value={item.customerId} style={{ background: "#0d1e35" }}>
                      {item.displayName} · {item.personaLabel}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-2">
                <span className="text-xs font-mono uppercase tracking-widest" style={{ color: "#6b9ab8" }}>
                  Event type
                </span>
                <select
                  value={form.eventType}
                  onChange={(e) => setForm((current) => ({ ...current, eventType: e.target.value as TransactionSimulationInput["eventType"] }))}
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                  style={{ background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.2)", color: "#e8f4fd" }}
                >
                  {["TRANSFER", "BENEFICIARY_ADD", "PASSWORD_RESET", "DEVICE_CHANGE", "LOGIN"].map((item) => (
                    <option key={item} value={item} style={{ background: "#0d1e35" }}>
                      {item.replace("_", " ")}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-2">
                <span className="text-xs font-mono uppercase tracking-widest" style={{ color: "#6b9ab8" }}>
                  Amount
                </span>
                <input
                  type="number"
                  value={form.amount}
                  onChange={(e) => setForm((current) => ({ ...current, amount: Number(e.target.value) }))}
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                  style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", color: "#e8f4fd" }}
                />
              </label>

              <label className="space-y-2">
                <span className="text-xs font-mono uppercase tracking-widest" style={{ color: "#6b9ab8" }}>
                  Hour
                </span>
                <input
                  type="range"
                  min={0}
                  max={23}
                  value={form.hour}
                  onChange={(e) => setForm((current) => ({ ...current, hour: Number(e.target.value) }))}
                  className="w-full"
                />
                <div className="text-sm" style={{ color: "#e8f4fd" }}>
                  {form.hour}:00
                </div>
              </label>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mt-5">
              <button
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    isNewDevice: !current.isNewDevice,
                    deviceId: !current.isNewDevice ? "sim-new-device" : profile.deviceBaseline.primaryDeviceId || profile.devices[0]?.id || "known-device",
                  }))
                }
                className="rounded-2xl p-4 text-left"
                style={{ background: form.isNewDevice ? "rgba(255,176,32,0.12)" : "rgba(0,212,255,0.06)", border: `1px solid ${form.isNewDevice ? "rgba(255,176,32,0.28)" : "rgba(0,212,255,0.12)"}` }}
              >
                <div className="flex items-center gap-3">
                  <Smartphone className="w-5 h-5" style={{ color: form.isNewDevice ? "#ffb020" : "#00d4ff" }} />
                  <div>
                    <div className="text-sm font-semibold" style={{ color: "#e8f4fd" }}>
                      {form.isNewDevice ? "New device selected" : "Known device path"}
                    </div>
                    <div className="text-xs mt-1" style={{ color: "#6b9ab8" }}>
                      Baseline device count: {profile.deviceBaseline.deviceCount}
                    </div>
                  </div>
                </div>
              </button>

              <button
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    isHomeLocation: !current.isHomeLocation,
                    locationId: !current.isHomeLocation ? "sim-outside-home" : profile.locations[0]?.id || "home-location",
                  }))
                }
                className="rounded-2xl p-4 text-left"
                style={{ background: form.isHomeLocation ? "rgba(0,212,255,0.06)" : "rgba(255,107,53,0.12)", border: `1px solid ${form.isHomeLocation ? "rgba(0,212,255,0.12)" : "rgba(255,107,53,0.22)"}` }}
              >
                <div className="flex items-center gap-3">
                  <Shield className="w-5 h-5" style={{ color: form.isHomeLocation ? "#00d4ff" : "#ff6b35" }} />
                  <div>
                    <div className="text-sm font-semibold" style={{ color: "#e8f4fd" }}>
                      {form.isHomeLocation ? "Trusted home location" : "Unfamiliar location"}
                    </div>
                    <div className="text-xs mt-1" style={{ color: "#6b9ab8" }}>
                      Home context: {profile.locationBaseline.homeCity}, {profile.locationBaseline.homeState}
                    </div>
                  </div>
                </div>
              </button>

              <button
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    isNewBeneficiary: !current.isNewBeneficiary,
                    beneficiaryName: !current.isNewBeneficiary ? "New beneficiary" : profile.beneficiaries[0]?.name || "Known Beneficiary",
                  }))
                }
                className="rounded-2xl p-4 text-left"
                style={{ background: form.isNewBeneficiary ? "rgba(255,71,87,0.12)" : "rgba(0,212,255,0.06)", border: `1px solid ${form.isNewBeneficiary ? "rgba(255,71,87,0.22)" : "rgba(0,212,255,0.12)"}` }}
              >
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5" style={{ color: form.isNewBeneficiary ? "#ff4757" : "#00d4ff" }} />
                  <div>
                    <div className="text-sm font-semibold" style={{ color: "#e8f4fd" }}>
                      {form.isNewBeneficiary ? "New beneficiary path" : "Known beneficiary path"}
                    </div>
                    <div className="text-xs mt-1" style={{ color: "#6b9ab8" }}>
                      Current selection: {form.beneficiaryName}
                    </div>
                  </div>
                </div>
              </button>

              <div className="rounded-2xl p-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}>
                <div className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "#6b9ab8" }}>
                  Twin baseline
                </div>
                <div className="text-sm" style={{ color: "#c8e6f0" }}>
                  Typical amount band is INR {Math.round(profile.behavioralBaseline.typicalAmountBand.p50).toLocaleString()} to{" "}
                  {Math.round(profile.behavioralBaseline.typicalAmountBand.p90).toLocaleString()} with trust score {profile.trustScore}.
                </div>
              </div>
            </div>

            <button
              onClick={submitSimulation}
              className="mt-6 w-full flex items-center justify-center gap-3 px-6 py-4 rounded-2xl font-semibold"
              style={{ background: "linear-gradient(135deg, #00d4ff, #0088ff)", color: "#04101f" }}
            >
              Send to detection engine
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl p-7" style={{ background: "rgba(10,22,40,0.72)", border: "1px solid rgba(0,212,255,0.12)" }}>
              <div className="flex items-center gap-3 mb-5">
                <Cpu className="w-5 h-5" style={{ color: "#00d4ff" }} />
                <div>
                  <div className="text-sm font-semibold" style={{ color: "#e8f4fd" }}>
                    Detection pipeline
                  </div>
                  <div className="text-xs mt-1" style={{ color: "#6b9ab8" }}>
                    What happens after the transaction leaves the customer UI.
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                {detectionLadder.map((item, index) => (
                  <div key={item} className="rounded-2xl p-4" style={{ background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.1)" }}>
                    <div className="text-xs font-mono mb-1" style={{ color: "#00d4ff" }}>
                      STEP 0{index + 1}
                    </div>
                    <div className="text-sm" style={{ color: "#c8e6f0" }}>
                      {item}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl p-7" style={{ background: "rgba(10,22,40,0.72)", border: `1px solid ${result ? `${accent}40` : "rgba(0,212,255,0.12)"}` }}>
              <div className="flex items-center justify-between gap-4 mb-5">
                <div>
                  <div className="text-sm font-semibold" style={{ color: "#e8f4fd" }}>
                    Real-time detection result
                  </div>
                  <div className="text-xs mt-1" style={{ color: "#6b9ab8" }}>
                    The same output can be pushed to the analyst dashboard as a live alert.
                  </div>
                </div>
                {decision ? (
                  <div className="px-3 py-1 rounded-full text-xs font-bold" style={{ background: `${accent}18`, color: accent, border: `1px solid ${accent}30` }}>
                    {decision.action.toUpperCase()}
                  </div>
                ) : null}
              </div>

              {result ? (
                <>
                  <div className="grid grid-cols-2 gap-4 mb-5">
                    {[
                      { label: "Risk score", value: `${result.decision.riskScore}/100` },
                      { label: "Recommended action", value: result.decision.recommendedVerification },
                    ].map((item) => (
                      <div key={item.label} className="rounded-2xl p-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}>
                        <div className="text-xs" style={{ color: "#6b9ab8" }}>
                          {item.label}
                        </div>
                        <div className="text-sm font-semibold mt-1" style={{ color: "#e8f4fd" }}>
                          {item.value}
                        </div>
                      </div>
                    ))}
                  </div>
                  {result.alert.transitMetrics ? (
                    <div className="grid md:grid-cols-2 gap-4 mb-5">
                      <div className="rounded-2xl p-4" style={{ background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.12)" }}>
                        <div className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "#6b9ab8" }}>
                          Flow tracker
                        </div>
                        <div className="text-sm font-semibold" style={{ color: "#e8f4fd" }}>
                          {result.alert.flow?.path.join(" -> ")}
                        </div>
                        <div className="text-xs mt-2" style={{ color: "#6b9ab8" }}>
                          Money trail entity generated for transit and flow layers.
                        </div>
                      </div>
                      <div className="rounded-2xl p-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}>
                        <div className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "#6b9ab8" }}>
                          Transit metrics
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div style={{ color: "#c8e6f0" }}>PTR {Math.round(result.alert.transitMetrics.passThroughRatio * 100)}%</div>
                          <div style={{ color: "#c8e6f0" }}>Retention {Math.round(result.alert.transitMetrics.retentionRatio * 100)}%</div>
                          <div style={{ color: "#c8e6f0" }}>Hold {result.alert.transitMetrics.holdingDurationMinutes} min</div>
                          <div style={{ color: "#c8e6f0" }}>Cycles {result.alert.transitMetrics.transitCycleCount}</div>
                        </div>
                      </div>
                    </div>
                  ) : null}
                  {result.decision.layerBreakdown?.length ? (
                    <div className="mb-5">
                      <div className="text-xs font-mono uppercase tracking-widest mb-3" style={{ color: "#6b9ab8" }}>
                        Layer breakdown
                      </div>
                      <div className="space-y-3">
                        {result.decision.layerBreakdown.map((layer) => (
                          <div
                            key={layer.id}
                            className="rounded-2xl p-4"
                            style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div>
                                <div className="text-sm font-semibold" style={{ color: "#e8f4fd" }}>
                                  {layer.label}
                                </div>
                                <div className="text-xs mt-1" style={{ color: "#6b9ab8" }}>
                                  {layer.objective}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-sm font-bold" style={{ color: layer.score >= 70 ? "#ff4757" : layer.score >= 45 ? "#ffb020" : "#00d4ff" }}>
                                  {layer.score}
                                </div>
                                <div className="text-[11px]" style={{ color: "#6b9ab8" }}>
                                  {layer.severity.toUpperCase()}
                                </div>
                              </div>
                            </div>
                            <div className="text-xs mt-2" style={{ color: "#c8e6f0" }}>
                              {layer.summary}
                            </div>
                            {layer.signals.length ? (
                              <div className="flex flex-wrap gap-2 mt-3">
                                {layer.signals.map((signal) => (
                                  <span
                                    key={signal}
                                    className="px-2.5 py-1 rounded-full text-[11px]"
                                    style={{ background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.14)", color: "#00d4ff" }}
                                  >
                                    {signal}
                                  </span>
                                ))}
                              </div>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  <div className="space-y-3 mb-5">
                    {result.decision.triggeredSignals.length ? (
                      result.decision.triggeredSignals.map((signal) => (
                        <div key={signal.code} className="rounded-2xl p-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}>
                          <div className="flex items-center justify-between gap-3">
                            <span style={{ color: "#e8f4fd", fontWeight: 600 }}>{signal.label}</span>
                            <span style={{ color: accent, fontSize: 12 }}>+{signal.scoreImpact}</span>
                          </div>
                          <div className="text-xs mt-1" style={{ color: "#6b9ab8" }}>
                            {signal.detail}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="rounded-2xl p-4" style={{ background: "rgba(0,255,136,0.08)", border: "1px solid rgba(0,255,136,0.14)" }}>
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="w-4 h-4" style={{ color: "#00ff88" }} />
                          <span style={{ color: "#c8e6f0" }}>No elevated signals fired. The transaction fits the customer's twin baseline.</span>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="rounded-2xl p-4" style={{ background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.1)" }}>
                    <div className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "#6b9ab8" }}>
                      Plain-English explanation
                    </div>
                    <div className="text-sm" style={{ color: "#c8e6f0" }}>
                      {result.decision.summary}
                    </div>
                  </div>
                </>
              ) : (
                <div className="rounded-2xl p-5" style={{ background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.1)", color: "#c8e6f0" }}>
                  Submit a transaction to see whether the engine allows it, monitors it, or escalates it.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
