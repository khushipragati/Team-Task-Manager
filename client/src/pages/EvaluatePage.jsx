import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function EvaluatePage() {
  const [prompts, setPrompts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/prompts")
      .then((res) => setPrompts(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
        <div style={{ color: "#6b7280", fontFamily: "'JetBrains Mono', monospace", fontSize: "14px" }}>
          Loading prompts…
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "40px 24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "32px" }}>
        <div>
          <h1
            style={{
              fontFamily: "'Syne', sans-serif",
              fontSize: "28px",
              fontWeight: 800,
              color: "#f3f4f6",
              letterSpacing: "-0.02em",
              marginBottom: "8px",
            }}
          >
            Evaluate Prompts
          </h1>
          <p style={{ color: "#6b7280", fontSize: "14px" }}>
            Select a prompt below to begin rating its responses.
          </p>
        </div>
        <Link to="/prompts/new" className="btn-primary">
          + Add Prompt
        </Link>
      </div>

      {prompts.length === 0 ? (
        <div className="card" style={{ padding: "60px 24px", textAlign: "center" }}>
          <div style={{ fontSize: "40px", marginBottom: "16px", opacity: 0.4 }}>⬡</div>
          <div style={{ color: "#9ca3af", marginBottom: "20px" }}>No prompts yet. Add the first one!</div>
          <Link to="/prompts/new" className="btn-primary">
            Add Prompt →
          </Link>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {prompts.map((p, i) => (
            <Link
              key={p._id}
              to={`/evaluate/${p._id}`}
              style={{ textDecoration: "none" }}
            >
              <div
                className="card"
                style={{
                  padding: "20px 24px",
                  transition: "border-color 0.15s",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#00e5a0")}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#2e3447")}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={{ flex: 1, paddingRight: "24px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
                      <span
                        style={{
                          fontFamily: "'JetBrains Mono', monospace",
                          fontSize: "11px",
                          color: "#6b7280",
                        }}
                      >
                        #{String(i + 1).padStart(3, "0")}
                      </span>
                      {p.tags?.map((tag) => (
                        <span
                          key={tag}
                          style={{
                            fontSize: "11px",
                            fontFamily: "'JetBrains Mono', monospace",
                            background: "rgba(0,229,160,0.1)",
                            color: "#00e5a0",
                            padding: "2px 8px",
                            borderRadius: "4px",
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div style={{ fontSize: "15px", color: "#d1d5db", lineHeight: 1.5, marginBottom: "10px" }}>
                      {p.text.length > 180 ? p.text.slice(0, 180) + "…" : p.text}
                    </div>
                    <div style={{ fontSize: "12px", color: "#6b7280" }}>
                      {p.responses.length} responses ·{" "}
                      {p.responses.map((r) => r.modelName).join(", ")} ·{" "}
                      by {p.createdBy?.name || "Unknown"}
                    </div>
                  </div>
                  <div
                    style={{
                      color: "#00e5a0",
                      fontSize: "20px",
                      flexShrink: 0,
                      marginTop: "4px",
                    }}
                  >
                    →
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
