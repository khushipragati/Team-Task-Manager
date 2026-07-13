import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const emptyResponse = () => ({ content: "", modelName: "" });

export default function AddPromptPage() {
  const [text, setText] = useState("");
  const [responses, setResponses] = useState([emptyResponse(), emptyResponse()]);
  const [tags, setTags] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const updateResponse = (i, field, value) => {
    const updated = [...responses];
    updated[i] = { ...updated[i], [field]: value };
    setResponses(updated);
  };

  const addResponse = () => {
    if (responses.length >= 5) return; // Reasonable cap
    setResponses([...responses, emptyResponse()]);
  };

  const removeResponse = (i) => {
    if (responses.length <= 2) return; // Need at least 2
    setResponses(responses.filter((_, idx) => idx !== i));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!text.trim()) return setError("Prompt text is required");

    for (const r of responses) {
      if (!r.content.trim() || !r.modelName.trim()) {
        return setError("All responses must have content and a model name");
      }
    }

    setSubmitting(true);
    try {
      await api.post("/prompts", {
        text: text.trim(),
        responses,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      });
      navigate("/evaluate");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create prompt");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: "780px", margin: "0 auto", padding: "40px 24px" }}>
      <div style={{ marginBottom: "32px" }}>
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
          Add Prompt
        </h1>
        <p style={{ color: "#6b7280", fontSize: "14px" }}>
          Enter a prompt and at least 2 model responses to compare during evaluation.
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
        {/* Prompt text */}
        <div className="card" style={{ padding: "24px" }}>
          <label className="label">Prompt Text</label>
          <textarea
            className="input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="e.g. Explain the concept of backpropagation to a high school student."
            rows={4}
            style={{ resize: "vertical", fontFamily: "inherit" }}
          />
          <div>
            <label className="label" style={{ marginTop: "16px" }}>Tags (comma-separated, optional)</label>
            <input
              className="input"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="e.g. reasoning, coding, safety"
            />
          </div>
        </div>

        {/* Responses */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <div>
              <span style={{ fontSize: "16px", fontWeight: 600, color: "#f3f4f6" }}>
                Model Responses
              </span>
              <span style={{ fontSize: "13px", color: "#6b7280", marginLeft: "10px" }}>
                ({responses.length} responses)
              </span>
            </div>
            {responses.length < 5 && (
              <button type="button" onClick={addResponse} className="btn-ghost" style={{ fontSize: "13px", padding: "6px 14px" }}>
                + Add Response
              </button>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {responses.map((r, i) => (
              <div key={i} className="card" style={{ padding: "20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                  <div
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
                  </div>
                  {responses.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeResponse(i)}
                      style={{ background: "none", border: "none", color: "#6b7280", cursor: "pointer", fontSize: "18px" }}
                    >
                      ×
                    </button>
                  )}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "16px" }}>
                  <div>
                    <label className="label">Model Name</label>
                    <input
                      className="input"
                      value={r.modelName}
                      onChange={(e) => updateResponse(i, "modelName", e.target.value)}
                      placeholder="e.g. gpt-4o"
                    />
                  </div>
                  <div>
                    <label className="label">Content</label>
                    <textarea
                      className="input"
                      value={r.content}
                      onChange={(e) => updateResponse(i, "content", e.target.value)}
                      placeholder="Paste the model's response here…"
                      rows={4}
                      style={{ resize: "vertical", fontFamily: "inherit" }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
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
            }}
          >
            {error}
          </div>
        )}

        <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => navigate("/evaluate")}
          >
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? "Saving…" : "Create Prompt →"}
          </button>
        </div>
      </form>
    </div>
  );
}
