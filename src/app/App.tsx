import { useState } from "react";
import "../styles/fonts.css";
import { Navigation } from "./components/Navigation";
import { HomePage } from "./components/HomePage";
import { SolutionPage } from "./components/SolutionPage";
import { FeaturesPage } from "./components/FeaturesPage";
import { ArchitecturePage } from "./components/ArchitecturePage";
import { UseCasesPage } from "./components/UseCasesPage";
import { DashboardPage } from "./components/DashboardPage";
import { TechnologyPage } from "./components/TechnologyPage";
import { TransactionSimulatorPage } from "./components/TransactionSimulatorPage";
import { buildSeedAlerts } from "./lib/detectionRuntime";
import type { DetectionAlert } from "./types/identity";

export default function App() {
  {/* MARKER-MAKE-KIT-INVOKED */}
  const [activePage, setActivePage] = useState("home");
  const [liveAlerts, setLiveAlerts] = useState<DetectionAlert[]>(() => buildSeedAlerts());

  function handleAlertCreated(alert: DetectionAlert) {
    setLiveAlerts((current) => [alert, ...current.filter((item) => item.id !== alert.id)].slice(0, 12));
  }

  return (
    <div
      className="min-h-screen"
      style={{ background: "#050d1a", color: "#e8f4fd", fontFamily: "'Inter', 'DM Sans', sans-serif" }}
    >
      <Navigation activePage={activePage} onNavigate={setActivePage} />

      <main>
        {activePage === "home" && <HomePage onNavigate={setActivePage} />}
        {activePage === "simulator" && <TransactionSimulatorPage onNavigate={setActivePage} onAlertCreated={handleAlertCreated} />}
        {activePage === "solution" && <SolutionPage onNavigate={setActivePage} />}
        {activePage === "features" && <FeaturesPage onNavigate={setActivePage} />}
        {activePage === "architecture" && <ArchitecturePage onNavigate={setActivePage} />}
        {activePage === "usecases" && <UseCasesPage onNavigate={setActivePage} />}
        {activePage === "dashboard" && <DashboardPage onNavigate={setActivePage} liveAlerts={liveAlerts} />}
        {activePage === "technology" && <TechnologyPage onNavigate={setActivePage} />}
      </main>

      {/* Footer */}
      <footer
        className="px-6 py-10"
        style={{ borderTop: "1px solid rgba(0,212,255,0.08)", background: "rgba(8, 15, 31, 0.9)" }}
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #00d4ff, #0088ff)" }}
            >
              <svg viewBox="0 0 20 20" className="w-4 h-4 fill-white">
                <path d="M10 1L3 5v5c0 4.5 3 8.5 7 9.5C14 18.5 17 14.5 17 10V5l-7-4z" />
              </svg>
            </div>
            <div>
              <div className="text-sm font-bold" style={{ color: "#00d4ff" }}>Identity Digital Twin</div>
              <div className="text-xs" style={{ color: "#6b9ab8" }}>AI-Driven Continuous Trust Assessment</div>
            </div>
          </div>
          <div className="text-xs text-center" style={{ color: "#6b9ab8" }}>
          </div>
          <div className="flex gap-4">
            {["Privacy Policy", "Security", "API Docs"].map((link) => (
              <button key={link} className="text-xs transition-colors" style={{ color: "#6b9ab8" }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#00d4ff"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#6b9ab8"; }}
              >
                {link}
              </button>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
