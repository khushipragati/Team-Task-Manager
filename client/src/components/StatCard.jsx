export default function StatCard({ label, value, sub, accent = false }) {
  return (
    <div
      className="card"
      style={{ padding: "24px", position: "relative", overflow: "hidden" }}
    >
      {/* Subtle glow in the background when accent is on */}
      {accent && (
        <div
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            width: "120px",
            height: "120px",
            background: "radial-gradient(circle, rgba(0,229,160,0.08) 0%, transparent 70%)",
            borderRadius: "50%",
          }}
        />
      )}
      <div className="label">{label}</div>
      <div
        style={{
          fontFamily: "'Syne', sans-serif",
          fontSize: "36px",
          fontWeight: 800,
          color: accent ? "#00e5a0" : "#f3f4f6",
          lineHeight: 1,
          marginBottom: "6px",
        }}
      >
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: "13px", color: "#6b7280" }}>{sub}</div>
      )}
    </div>
  );
}
