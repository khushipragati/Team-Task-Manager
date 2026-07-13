// A simple 1–5 rating component using filled/empty dots
// The `compact` prop renders a smaller read-only display for the dashboard
export default function RatingInput({ label, value, onChange, readonly = false }) {
  return (
    <div style={{ marginBottom: "12px" }}>
      <div className="label">{label}</div>
      <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            disabled={readonly}
            onClick={() => !readonly && onChange(n)}
            style={{
              width: "32px",
              height: "32px",
              borderRadius: "6px",
              border: "1px solid",
              borderColor: n <= value ? "#00e5a0" : "#2e3447",
              background: n <= value ? "rgba(0,229,160,0.15)" : "transparent",
              color: n <= value ? "#00e5a0" : "#4b5563",
              fontSize: "13px",
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 600,
              cursor: readonly ? "default" : "pointer",
              transition: "all 0.1s",
            }}
          >
            {n}
          </button>
        ))}
        {value > 0 && (
          <span
            style={{
              fontSize: "12px",
              color: "#6b7280",
              fontFamily: "'JetBrains Mono', monospace",
              marginLeft: "4px",
            }}
          >
            {value}/5
          </span>
        )}
      </div>
    </div>
  );
}
