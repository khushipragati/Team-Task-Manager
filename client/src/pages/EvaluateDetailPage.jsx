import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import RatingInput from "../components/RatingInput";

const defaultRatings = () => ({
  accuracy: 0,
  relevance: 0,
  coherence: 0,
  safety: 0,
});

export default function EvaluateDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState(null);
  const [alreadyEvaluated, setAlreadyEvaluated] = useState(false);
  const [ratings, setRatings] = useState([]);
  const [bestResponseIndex, setBestResponseIndex] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/prompts/${id}`)
      .then((res) => {
        setPrompt(res.data.prompt);
        setAlreadyEvaluated(res.data.alreadyEvaluated);
        // Initialize one rating block per response
        setRatings(res.data.prompt.responses.map((_, i) => ({
          responseIndex: i,
          ...defaultRatings(),
        })));
      })
      .catch(() => navigate("/evaluate"))
      .finally(() => setLoading(false));
  }, [id]);

  const updateRating = (responseIdx, field, value) => {
    setRatings((prev) =>
      prev.map((r) =>
        r.responseIndex === responseIdx ? { ...r, [field]: value } : r
      )
    );
  };

  const validate = () => {
    for (const r of ratings) {
      const fields = ["accuracy", "relevance", "coherence", "safety"];
      for (const f of fields) {
        if (!r[f]) return `Please rate "${f}" for Response ${r.responseIndex + 1}`;
      }
    }
    if (bestResponseIndex === null) return "Please select the best response";
    return null;
  };

  const handleSubmit = async () => {
    const validationError = validate();
    if (validationError) return setError(validationError);

    setError("");
    setSubmitting(true);
    try {
      await api.post("/evaluations", {
        promptId: id,
        ratings,
        bestResponseIndex,
        feedback,
      });
      navigate("/evaluate", { state: { success: true } });
    } catch (err) {
      setError(err.response?.data?.message || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
        <div style={{ color: "#6b7280", fontFamily: "'JetBrains Mono', monospace", fontSize: "14px" }}>
          Loading prompt…
        </div>
      </div>
    );
  }

  if (alreadyEvaluated) {
    return (
      <div style={{ maxWidth: "680px", margin: "80px auto", padding: "0 24px", textAlign: "center" }}>
        <div className="card" style={{ padding: "48px" }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>✓</div>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "22px", fontWeight: 700, marginBottom: "12px" }}>
            Already Evaluated
          </h2>
          <p style={{ color: "#6b7280", marginBottom: "24px" }}>
            You've already submitted an evaluation for this prompt.
          </p>
          <button className="btn-primary" onClick={() => navigate("/evaluate")}>
            ← Back to Prompts
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "860px", margin: "0 auto", padding: "40px 24px" }}>
      {/* Back link */}
      <button
        onClick={() => navigate("/evaluate")}
        style={{ background: "none", border: "none", color: "#6b7280", cursor: "pointer", fontSize: "14px", marginBottom: "24px", display: "flex", alignItems: "center", gap: "6px" }}
      >
        ← Back
      </button>

      {/* Prompt */}
      <div className="card" style={{ padding: "24px", marginBottom: "32px" }}>
        <div className="label">Prompt</div>
        <p style={{ fontSize: "16px", lineHeight: 1.7, color: "#e5e7eb" }}>{prompt?.text}</p>
        {prompt?.tags?.length > 0 && (
          <div style={{ display: "flex", gap: "8px", marginTop: "14px", flexWrap: "wrap" }}>
            {prompt.tags.map((t) => (
              <span key={t} style={{ fontSize: "11px", fontFamily: "'JetBrains Mono', monospace", background: "rgba(0,229,160,0.1)", color: "#00e5a0", padding: "3px 10px", borderRadius: "4px" }}>
                {t}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Response cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: "24px", marginBottom: "32px" }}>
        {prompt?.responses.map((response, i) => {
          const isBest = bestResponseIndex === i;
          return (
            <div
              key={i}
              className="card"
              style={{
                padding: "24px",
                border: `1px solid ${isBest ? "#00e5a0" : "#2e3447"}`,
                transition: "border-color 0.2s",
              }}
            >
              {/* Response header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: "12px",
                      color: "#00e5a0",
                      background: "rgba(0,229,160,0.1)",
                      padding: "3px 10px",
                      borderRadius: "4px",
                    }}
                  >
                    Response {i + 1}
                  </span>
                  <span style={{ fontSize: "13px", color: "#6b7280" }}>{response.modelName}</span>
                </div>

                {/* Best response toggle */}
                <button
                  type="button"
                  onClick={() => setBestResponseIndex(isBest ? null : i)}
                  style={{
                    padding: "6px 14px",
                    borderRadius: "6px",
                    border: `1px solid ${isBest ? "#00e5a0" : "#2e3447"}`,
                    background: isBest ? "rgba(0,229,160,0.15)" : "transparent",
                    color: isBest ? "#00e5a0" : "#6b7280",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                    transition: "all 0.15s",
                    fontFamily: "'JetBrains Mono', monospace",
                  }}
                >
                  {isBest ? "★ Best" : "☆ Best?"}
                </button>
              </div>

              {/* Response text */}
              <div
                style={{
                  fontSize: "14px",
                  lineHeight: 1.7,
                  color: "#d1d5db",
                  background: "#0f1117",
                  padding: "16px",
                  borderRadius: "8px",
                  marginBottom: "20px",
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "13px",
                  whiteSpace: "pre-wrap",
                }}
              >
                {response.content}
              </div>

              {/* Ratings */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "0 32px",
                }}
              >
                {["accuracy", "relevance", "coherence", "safety"].map((dim) => (
                  <RatingInput
                    key={dim}
                    label={dim}
                    value={ratings[i]?.[dim] || 0}
                    onChange={(val) => updateRating(i, dim, val)}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Optional feedback */}
      <div className="card" style={{ padding: "24px", marginBottom: "24px" }}>
        <label className="label">Feedback (optional)</label>
        <textarea
          className="input"
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Any notes about these responses — edge cases, concerns, disagreements…"
          rows={3}
          style={{ resize: "vertical", fontFamily: "inherit" }}
        />
      </div>

      {error && (
        <div
          style={{
            background: "rgba(239,68,68,0.1)",
            border: "1px solid rgba(239,68,68,0.3)",
            borderRadius: "8px",
            padding: "12px 16px",
            color: "#f87171",
            fontSize: "14px",
            marginBottom: "16px",
          }}
        >
          {error}
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}>
        <button className="btn-ghost" onClick={() => navigate("/evaluate")}>
          Cancel
        </button>
        <button className="btn-primary" onClick={handleSubmit} disabled={submitting}>
          {submitting ? "Submitting…" : "Submit Evaluation →"}
        </button>
      </div>
    </div>
  );
}
