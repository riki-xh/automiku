import { useNavigate } from "react-router-dom";
import t from "../lib/i18n";

const CONDITION_STYLES = {
  new:         { background: "#dcfce7", color: "#166534" },
  used:        { background: "#fef9c3", color: "#854d0e" },
  refurbished: { background: "#e0f2fe", color: "#075985" },
};

export default function PartCard({ part }) {
  const navigate = useNavigate();
  const conditionLabel = t.conditions[part.condition] || part.condition;
  const conditionStyle = CONDITION_STYLES[part.condition] || CONDITION_STYLES.used;
  const imageUrl = part.images?.[0];
  const makeName  = part.models?.makes?.name  || "";
  const modelName = part.models?.name         || "";

  return (
    <div
      onClick={() => navigate(`/parts/${part.id}`)}
      style={{
        background: "#fff",
        border: "1px solid #eee",
        borderRadius: "12px",
        overflow: "hidden",
        cursor: "pointer",
        transition: "border-color 0.15s, transform 0.15s",
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = "#ccc";
        e.currentTarget.style.transform = "translateY(-2px)";
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = "#eee";
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      {/* Image */}
      <div style={{
        height: "140px",
        background: "#f5f5f5",
        position: "relative",
        overflow: "hidden",
      }}>
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={part.title}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <div style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#ccc",
            fontSize: "32px",
          }}>
            🔧
          </div>
        )}
        <span style={{
          position: "absolute",
          top: "8px",
          left: "8px",
          fontSize: "11px",
          fontWeight: 600,
          padding: "2px 8px",
          borderRadius: "4px",
          ...conditionStyle,
        }}>
          {conditionLabel}
        </span>
      </div>

      {/* Info */}
      <div style={{ padding: "12px" }}>
        <p style={{
          margin: "0 0 3px",
          fontSize: "14px",
          fontWeight: 600,
          color: "#111",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}>
          {part.title}
        </p>
        <p style={{ margin: "0 0 8px", fontSize: "12px", color: "#888" }}>
          {makeName} {modelName}
        </p>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: "16px", fontWeight: 700, color: "#1a56db" }}>
            {part.price} €
          </span>
          <span style={{ fontSize: "12px", color: "#aaa" }}>
            📍 {part.location}
          </span>
        </div>
      </div>
    </div>
  );
}
