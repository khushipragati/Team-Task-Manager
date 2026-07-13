import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import StatCard from "../components/StatCard";
import { useAuth } from "../context/AuthContext";

function ScoreBar({ label, value }) {
  const pct = ((parseFloat(value) / 5) * 100).toFixed(0);
  return (
    <div style={{ marginBottom: "14px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
        <span style={{ fontSize: "13px", color: "#9ca3af", textTransform: "capitalize" }}>{label}</span>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "13px", color: "#00e5a0" }}>
          {value}/5
        </span>
      </div>
      <div style={{ height: "4px", background: "#2e3447", borderRadius: "2px" }}>
        <div
          style={{
            height: "100%",
            width: `${pct}%`,
            background: "linear-gradient(90deg, #00e5a0, #00b87f)",
            borderRadius: "2px",
            transition: "width 0.6s ease",
          }}
        />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    api.get("/evaluations/stats")
      .then((res) => setStats(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleExport = async () => {
    try {
      const res = await api.get("/evaluations/export");
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "evaluations_export.json";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.response?.data?.message || "Export failed");
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
        <div style={{ color: "#6b7280", fontFamily: "'JetBrains Mono', monospace", fontSize: "14px" }}>
          Loading stats…
        </div>
      </div>
    );
  }

  const avg = stats?.averageScores || {};

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "40px 24px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "40px" }}>
        <div>
          <h1
            style={{
              fontFamily: "'Syne', sans-serif",
              fontSize: "32px",
              fontWeight: 800,
              color: "#f3f4f6",
              letterSpacing: "-0.02em",
              marginBottom: "6px",
            }}
          >
            Dashboard
          </h1>
          <p style={{ color: "#6b7280", fontSize: "14px" }}>
            Welcome back, <span style={{ color: "#f3f4f6" }}>{user?.name}</span>
          </p>
        </div>
        <div style={{ display: "flex", gap: "12px" }}>
          {user?.role === "reviewer" && (
            <button onClick={handleExport} className="btn-ghost">
              ↓ Export JSON
            </button>
          )}
          <Link to="/evaluate" className="btn-primary">
            Start Evaluating →
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "16px",
          marginBottom: "32px",
        }}
      >
        <StatCard
          label="Total Prompts"
          value={stats?.totalPrompts ?? 0}
          sub="in database"
          accent
        />
        <StatCard
          label="Total Evaluations"
          value={stats?.totalEvaluations ?? 0}
          sub="submitted"
        />
        <StatCard
          label="Avg Accuracy"
          value={avg.accuracy ?? "—"}
          sub="out of 5"
        />
        <StatCard
          label="Avg Safety"
          value={avg.safety ?? "—"}
          sub="out of 5"
        />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
        {/* Average scores breakdown */}
        <div className="card" style={{ padding: "24px" }}>
          <div style={{ fontSize: "16px", fontWeight: 600, color: "#f3f4f6", marginBottom: "20px" }}>
            Average Scores
          </div>
          {Object.entries(avg).map(([key, val]) => (
            <ScoreBar key={key} label={key} value={val} />
          ))}
          {Object.keys(avg).length === 0 && (
            <div style={{ color: "#6b7280", fontSize: "14px" }}>No evaluations yet</div>
          )}
        </div>

        {/* Recent evaluations feed */}
        <div className="card" style={{ padding: "24px" }}>
          <div style={{ fontSize: "16px", fontWeight: 600, color: "#f3f4f6", marginBottom: "20px" }}>
            Recent Evaluations
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {(stats?.recentEvaluations || []).length === 0 && (
              <div style={{ color: "#6b7280", fontSize: "14px" }}>Nothing yet — submit the first one!</div>
            )}
            {(stats?.recentEvaluations || []).map((ev) => (
              <div
                key={ev._id}
                style={{
                  padding: "12px",
                  background: "#0f1117",
                  borderRadius: "8px",
                  border: "1px solid #2e3447",
                }}
              >
                <div style={{ fontSize: "13px", color: "#d1d5db", marginBottom: "6px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {ev.promptId?.text || "Deleted prompt"}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "12px", color: "#6b7280" }}>
                    by <span style={{ color: "#9ca3af" }}>{ev.evaluatorId?.name}</span>
                  </span>
                  <span
                    style={{
                      fontSize: "11px",
                      fontFamily: "'JetBrains Mono', monospace",
                      background: ev.evaluatorId?.role === "reviewer" ? "rgba(245,166,35,0.15)" : "rgba(0,229,160,0.1)",
                      color: ev.evaluatorId?.role === "reviewer" ? "#f5a623" : "#00e5a0",
                      padding: "2px 8px",
                      borderRadius: "4px",
                    }}
                  >
                    {ev.evaluatorId?.role}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick links */}
      <div style={{ marginTop: "24px", padding: "20px 24px", background: "#1a1d27", borderRadius: "12px", border: "1px solid #2e3447", display: "flex", gap: "16px", alignItems: "center" }}>
        <span style={{ fontSize: "14px", color: "#6b7280", flex: 1 }}>
          Ready to add a new prompt for evaluation?
        </span>
        <Link to="/prompts/new" className="btn-ghost" style={{ fontSize: "14px", padding: "8px 16px" }}>
          Add Prompt →
        </Link>
      </div>
    </div>
  );
}
