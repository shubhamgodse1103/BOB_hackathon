import { useState, useEffect } from "react";
import { Shield, Menu, X } from "lucide-react";

const navItems = [
  { label: "Home", id: "home" },
  { label: "Simulator", id: "simulator" },
  { label: "Solution", id: "solution" },
  { label: "Features", id: "features" },
  { label: "Architecture", id: "architecture" },
  { label: "Use Cases", id: "usecases" },
  { label: "Dashboard", id: "dashboard" },
  { label: "Technology", id: "technology" },
];

export function Navigation({ activePage, onNavigate }: { activePage: string; onNavigate: (id: string) => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        background: scrolled ? "rgba(5, 13, 26, 0.95)" : "transparent",
        backdropFilter: scrolled ? "blur(20px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(0, 212, 255, 0.12)" : "none",
      }}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <button
          onClick={() => onNavigate("home")}
          className="flex items-center gap-3 group"
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center glow-cyan"
            style={{ background: "linear-gradient(135deg, #00d4ff, #0088ff)" }}
          >
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div className="text-left hidden sm:block">
            <div className="text-sm font-bold tracking-wide" style={{ color: "#00d4ff" }}>
              IDT Platform
            </div>
            <div className="text-xs" style={{ color: "#6b9ab8" }}>
              Identity Digital Twin
            </div>
          </div>
        </button>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className="px-4 py-2 rounded-lg text-sm transition-all duration-200"
              style={{
                color: activePage === item.id ? "#00d4ff" : "#8db0c8",
                background: activePage === item.id ? "rgba(0, 212, 255, 0.1)" : "transparent",
                borderBottom: activePage === item.id ? "1px solid rgba(0,212,255,0.4)" : "1px solid transparent",
              }}
              onMouseEnter={(e) => {
                if (activePage !== item.id) {
                  (e.currentTarget as HTMLButtonElement).style.color = "#e8f4fd";
                  (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.05)";
                }
              }}
              onMouseLeave={(e) => {
                if (activePage !== item.id) {
                  (e.currentTarget as HTMLButtonElement).style.color = "#8db0c8";
                  (e.currentTarget as HTMLButtonElement).style.background = "transparent";
                }
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* CTA + Mobile */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate("simulator")}
            className="hidden sm:block px-5 py-2 rounded-lg text-sm font-semibold transition-all "
            style={{
              background: "rgba(0, 212, 255, 0.1)",
              color: "#00d4ff",
              border: "1px solid rgba(0,212,255,0.22)",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.opacity = "0.85";
              (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.opacity = "1";
              (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
            }}
          >
            Run Transaction Demo
          </button>
          <button
            onClick={() => setMobileOpen((open) => !open)}
            className="lg:hidden w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.14)", color: "#00d4ff" }}
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          className="lg:hidden px-6 pb-4 flex flex-col gap-1"
          style={{ background: "rgba(5, 13, 26, 0.98)", borderBottom: "1px solid rgba(0,212,255,0.12)" }}
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { onNavigate(item.id); setMobileOpen(false); }}
              className="w-full text-left px-4 py-3 rounded-lg text-sm"
              style={{
                color: activePage === item.id ? "#00d4ff" : "#8db0c8",
                background: activePage === item.id ? "rgba(0, 212, 255, 0.08)" : "transparent",
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
}
