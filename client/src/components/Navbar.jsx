import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navLinks = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/evaluate", label: "Evaluate" },
  { to: "/prompts/new", label: "Add Prompt" },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav
      style={{
        background: "#0f1117",
        borderBottom: "1px solid #2e3447",
        padding: "0 24px",
        height: "64px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        position: "sticky",
        top: 0,
        zIndex: 50,
      }}
    >
      {/* Logo */}
      <Link
        to="/dashboard"
        style={{
          fontFamily: "'Syne', sans-serif",
          fontWeight: 800,
          fontSize: "18px",
          color: "#00e5a0",
          textDecoration: "none",
          letterSpacing: "-0.02em",
          display: "flex",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <span style={{ opacity: 0.6 }}>⬡</span> EvalLab
      </Link>

      {/* Nav links */}
      <div style={{ display: "flex", gap: "4px" }}>
        {navLinks.map((link) => {
          const active = location.pathname === link.to;
          return (
            <Link
              key={link.to}
              to={link.to}
              style={{
                padding: "6px 14px",
                borderRadius: "8px",
                fontSize: "14px",
                fontWeight: 500,
                textDecoration: "none",
                color: active ? "#00e5a0" : "#9ca3af",
                background: active ? "rgba(0,229,160,0.1)" : "transparent",
                transition: "all 0.15s",
              }}
            >
              {link.label}
            </Link>
          );
        })}
      </div>

      {/* User info + logout */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        {user && (
          <>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: "13px", fontWeight: 600, color: "#f3f4f6" }}>
                {user.name}
              </div>
              <div
                style={{
                  fontSize: "11px",
                  fontFamily: "'JetBrains Mono', monospace",
                  color: user.role === "reviewer" ? "#f5a623" : "#00e5a0",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                {user.role}
              </div>
            </div>
            <button onClick={handleLogout} className="btn-ghost" style={{ padding: "6px 14px", fontSize: "13px" }}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
