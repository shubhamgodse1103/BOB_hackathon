import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = {
  children: ReactNode;
};

type State = {
  hasError: boolean;
  message: string;
};

export class AppErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: "",
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message,
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("App render failed:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-screen flex items-center justify-center px-6"
          style={{ background: "#050d1a", color: "#e8f4fd", fontFamily: "'Inter', 'DM Sans', sans-serif" }}
        >
          <div
            className="max-w-2xl w-full rounded-3xl p-8"
            style={{ background: "rgba(10,22,40,0.85)", border: "1px solid rgba(255,71,87,0.25)" }}
          >
            <div className="text-xs font-mono uppercase tracking-widest mb-3" style={{ color: "#ff4757" }}>
              Runtime Error
            </div>
            <h2 style={{ color: "#e8f4fd" }}>The app crashed while rendering.</h2>
            <p className="mt-3 text-sm" style={{ color: "#8db0c8" }}>
              Refresh once after the dev server restart. If this persists, the message below is the browser-side error.
            </p>
            <pre
              className="mt-6 whitespace-pre-wrap break-words rounded-2xl p-4 text-sm"
              style={{ background: "rgba(255,255,255,0.04)", color: "#ffd7dc", border: "1px solid rgba(255,71,87,0.16)" }}
            >
              {this.state.message || "Unknown render error"}
            </pre>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
