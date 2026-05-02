import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import PartCard from "../components/PartCard";
import { searchParts } from "../lib/supabase";
import t from "../lib/i18n";

export default function PartsPage() {
  const [searchParams] = useSearchParams();
  const [parts, setParts]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort]       = useState("newest");

  const modelId    = searchParams.get("modelId")    || "";
  const categoryId = searchParams.get("categoryId") || "";
  const condition  = searchParams.get("condition")  || "";
  const city       = searchParams.get("city")       || "";
  const makeName   = searchParams.get("makeName")   || "Të gjitha";
  const catName    = searchParams.get("catName")    || "Të gjitha";

  useEffect(() => {
    setLoading(true);
    searchParts({ modelId, categoryId, condition, city, sort })
      .then(setParts)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [modelId, categoryId, condition, city, sort]);

  return (
    <div style={{ minHeight: "100vh", background: "#f7f7f7" }}>
      <Navbar showBack backLabel="Kthehu" />

      <div style={{ maxWidth: "720px", margin: "0 auto", padding: "24px 20px" }}>
        {/* Header row */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <p style={{ margin: 0, fontSize: "14px", color: "#666" }}>
            {loading ? "Duke kërkuar..." : `${parts.length} njoftime · ${makeName} · ${catName}`}
          </p>
          <select
            value={sort}
            onChange={e => setSort(e.target.value)}
            style={{
              fontSize: "13px",
              color: "#555",
              background: "#fff",
              border: "1px solid #ddd",
              borderRadius: "8px",
              padding: "6px 10px",
              cursor: "pointer",
            }}
          >
            <option value="newest">{t.results.sortNewest}</option>
            <option value="price_asc">{t.results.sortPriceAsc}</option>
            <option value="price_desc">{t.results.sortPriceDesc}</option>
          </select>
        </div>

        {/* Grid */}
        {loading ? (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} style={{
                height: "220px",
                background: "#e8e8e8",
                borderRadius: "12px",
                animation: "pulse 1.5s infinite",
              }} />
            ))}
          </div>
        ) : parts.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 0", color: "#999" }}>
            <div style={{ fontSize: "40px", marginBottom: "12px" }}>🔍</div>
            <p style={{ fontSize: "16px", fontWeight: 600, color: "#555" }}>Nuk u gjet asgjë</p>
            <p style={{ fontSize: "14px" }}>Provo të ndryshosh filtrat</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
            {parts.map(part => <PartCard key={part.id} part={part} />)}
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}
