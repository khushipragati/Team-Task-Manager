import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AuthPage() {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "annotator" });
  const [error, setError] = useState("");
  const { login, register, loading } = useAuth();
  const navigate = useNavigate();

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    let result;
    if (mode === "login") {
      result = await login(form.email, form.password);
    } else {
      if (!form.name) return setError("Name is required");
      result = await register(form.name, form.email, form.password, form.role);
    }

    if (result.success) {
      navigate("/dashboard");
    } else {
      setError(result.message);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#08090a",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
      }}
    >
      {/* Background grid effect */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(46,52,71,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(46,52,71,0.3) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          pointerEvents: "none",
        }}
      />

      <div style={{ width: "100%", maxWidth: "420px", position: "relative" }}>
        {/* Logo mark */}
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div
            style={{
              fontFamily: "'Syne', sans-serif",
              fontWeight: 800,
              fontSize: "28px",
              color: "#00e5a0",
              letterSpacing: "-0.02em",
            }}
          >
            ⬡ EvalLab
          </div>
          <div style={{ color: "#6b7280", fontSize: "14px", marginTop: "6px" }}>
            LLM Evaluation & Annotation Platform
          </div>
        </div>

        <div className="card" style={{ padding: "32px" }}>
          {/* Tab toggle */}
          <div
            style={{
              display: "flex",
              background: "#0f1117",
              borderRadius: "8px",
              padding: "4px",
              marginBottom: "28px",
            }}
          >
            {["login", "register"].map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(""); }}
                style={{
                  flex: 1,
                  padding: "8px",
                  borderRadius: "6px",
                  border: "none",
                  background: mode === m ? "#1a1d27" : "transparent",
                  color: mode === m ? "#f3f4f6" : "#6b7280",
                  fontWeight: 600,
                  fontSize: "14px",
                  cursor: "pointer",
                  transition: "all 0.15s",
                  textTransform: "capitalize",
                }}
              >
                {m}
              </button>
            ))}
          </div>

          <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {mode === "register" && (
              <div>
                <label className="label">Full Name</label>
                <input
                  className="input"
                  name="name"
                  placeholder="Jane Smith"
                  value={form.name}
                  onChange={handle}
                />
              </div>
            )}

            <div>
              <label className="label">Email</label>
              <input
                className="input"
                name="email"
                type="email"
                placeholder="jane@example.com"
                value={form.email}
                onChange={handle}
                required
              />
            </div>

            <div>
              <label className="label">Password</label>
              <input
                className="input"
                name="password"
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={handle}
                required
              />
            </div>

            {mode === "register" && (
              <div>
                <label className="label">Role</label>
                <select
                  className="input"
                  name="role"
                  value={form.role}
                  onChange={handle}
                  style={{ cursor: "pointer" }}
                >
                  <option value="annotator">Annotator</option>
                  <option value="reviewer">Reviewer</option>
                </select>
              </div>
            )}

            {error && (
              <div
                style={{
                  background: "rgba(239,68,68,0.1)",
                  border: "1px solid rgba(239,68,68,0.3)",
                  borderRadius: "8px",
                  padding: "12px 16px",
                  color: "#f87171",
                  fontSize: "14px",
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{ width: "100%", justifyContent: "center", marginTop: "4px" }}
            >
              {loading ? "Please wait…" : mode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>

          {mode === "login" && (
            <div style={{ marginTop: "20px", padding: "16px", background: "#0f1117", borderRadius: "8px" }}>
              <div style={{ fontSize: "12px", color: "#6b7280", fontFamily: "'JetBrains Mono', monospace", marginBottom: "8px" }}>
                DEMO ACCOUNTS
              </div>
              <div style={{ fontSize: "13px", color: "#9ca3af", lineHeight: 1.8 }}>
                Register a new account to get started.<br />
                Choose <span style={{ color: "#f5a623" }}>reviewer</span> to unlock export features.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
