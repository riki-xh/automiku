import { Link, useNavigate } from "react-router-dom";
import t from "../lib/i18n";

export default function Navbar({ showBack, backLabel, onBack }) {
  const navigate = useNavigate();

  return (
    <nav style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 24px",
      height: "56px",
      background: "#fff",
      borderBottom: "1px solid #e8e8e8",
      position: "sticky",
      top: 0,
      zIndex: 100,
    }}>
      {showBack ? (
        <button
          onClick={onBack || (() => navigate(-1))}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: "14px",
            color: "#555",
            padding: "4px 0",
            display: "flex",
            alignItems: "center",
            gap: "4px",
          }}
        >
          ← {backLabel || t.nav.back.replace("← ", "")}
        </button>
      ) : (
        <Link to="/" style={{ textDecoration: "none" }}>
          <span style={{ fontSize: "18px", fontWeight: 700, color: "#111", letterSpacing: "-0.5px" }}>
            Auto<span style={{ color: "#1a56db" }}>Miku</span>
          </span>
        </Link>
      )}

      {!showBack && (
        <div style={{ display: "flex", gap: "20px", alignItems: "center" }}>
          <Link to="/parts" style={{ fontSize: "14px", color: "#555", textDecoration: "none" }}>
            {t.nav.listings}
          </Link>
          <Link
            to="/sell"
            style={{
              fontSize: "14px",
              color: "#fff",
              background: "#1a56db",
              padding: "7px 16px",
              borderRadius: "8px",
              textDecoration: "none",
              fontWeight: 500,
            }}
          >
            {t.nav.sell}
          </Link>
        </div>
      )}
    </nav>
  );
}
