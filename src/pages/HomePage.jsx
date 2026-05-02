import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { getMakes, getModelsByMake, getCategories } from "../lib/supabase";
import t from "../lib/i18n";

const CATEGORIES_STATIC = [
  "Motor dhe transmision",
  "Frenat dhe pezullim",
  "Karoseria",
  "Elektrik",
  "Brendësi",
];

export default function HomePage() {
  const navigate = useNavigate();
  const [makes, setMakes]         = useState([]);
  const [models, setModels]       = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters]     = useState({
    makeId: "", modelId: "", year: "",
    categoryId: "", condition: "", city: "",
  });

  useEffect(() => {
    getMakes().then(setMakes).catch(console.error);
    getCategories().then(setCategories).catch(console.error);
  }, []);

  useEffect(() => {
    if (filters.makeId) {
      getModelsByMake(filters.makeId).then(setModels).catch(console.error);
    } else {
      setModels([]);
      setFilters(f => ({ ...f, modelId: "" }));
    }
  }, [filters.makeId]);

  function set(key, val) {
    setFilters(f => ({ ...f, [key]: val }));
  }

  function handleSearch() {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
    navigate(`/parts?${params.toString()}`);
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f7f7f7" }}>
      <Navbar />

      {/* Hero search */}
      <div style={{
        background: "linear-gradient(135deg, #1e3a8a 0%, #1a56db 100%)",
        padding: "48px 24px 40px",
      }}>
        <div style={{ maxWidth: "640px", margin: "0 auto" }}>
          <h1 style={{
            color: "#fff",
            fontSize: "28px",
            fontWeight: 700,
            margin: "0 0 6px",
            letterSpacing: "-0.5px",
          }}>
            {t.home.title}
          </h1>
          <p style={{ color: "#93c5fd", fontSize: "14px", margin: "0 0 24px" }}>
            {t.home.subtitle}
          </p>

          {/* Row 1 */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px", marginBottom: "10px" }}>
            <select
              value={filters.makeId}
              onChange={e => set("makeId", e.target.value)}
              style={selectStyle}
            >
              <option value="">{t.filters.make}</option>
              {makes.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>

            <select
              value={filters.modelId}
              onChange={e => set("modelId", e.target.value)}
              disabled={!filters.makeId}
              style={{ ...selectStyle, opacity: filters.makeId ? 1 : 0.6 }}
            >
              <option value="">{t.filters.model}</option>
              {models.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>

            <select
              value={filters.year}
              onChange={e => set("year", e.target.value)}
              style={selectStyle}
            >
              <option value="">{t.filters.year}</option>
              {["2020–2024","2015–2020","2010–2015","2005–2010","2000–2005","Para 2000"].map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          {/* Row 2 */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px", marginBottom: "14px" }}>
            <select
              value={filters.categoryId}
              onChange={e => set("categoryId", e.target.value)}
              style={selectStyle}
            >
              <option value="">{t.filters.category}</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>

            <select
              value={filters.condition}
              onChange={e => set("condition", e.target.value)}
              style={selectStyle}
            >
              <option value="">{t.filters.condition}</option>
              <option value="new">{t.filters.conditionNew}</option>
              <option value="used">{t.filters.conditionUsed}</option>
              <option value="refurbished">{t.filters.conditionRefurb}</option>
            </select>

            <input
              type="text"
              placeholder={t.filters.city}
              value={filters.city}
              onChange={e => set("city", e.target.value)}
              style={selectStyle}
            />
          </div>

          <button
            onClick={handleSearch}
            style={{
              width: "100%",
              padding: "13px",
              background: "#fff",
              color: "#1a56db",
              border: "none",
              borderRadius: "10px",
              fontSize: "15px",
              fontWeight: 700,
              cursor: "pointer",
              letterSpacing: "-0.2px",
            }}
          >
            {t.home.searchBtn}
          </button>
        </div>
      </div>

      {/* Category pills */}
      <div style={{ maxWidth: "640px", margin: "0 auto", padding: "28px 24px" }}>
        <p style={{ fontSize: "13px", fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: "0.6px", margin: "0 0 14px" }}>
          {t.home.popularCategories}
        </p>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {CATEGORIES_STATIC.map(cat => (
            <button
              key={cat}
              onClick={() => navigate(`/parts?city=&category=${encodeURIComponent(cat)}`)}
              style={{
                background: "#fff",
                border: "1px solid #e5e5e5",
                borderRadius: "999px",
                padding: "8px 16px",
                fontSize: "13px",
                color: "#333",
                cursor: "pointer",
                transition: "border-color 0.15s, background 0.15s",
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "#1a56db"; e.currentTarget.style.color = "#1a56db"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "#e5e5e5"; e.currentTarget.style.color = "#333"; }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const selectStyle = {
  background: "rgba(255,255,255,0.15)",
  border: "1px solid rgba(255,255,255,0.3)",
  borderRadius: "8px",
  padding: "10px 12px",
  fontSize: "13px",
  color: "#fff",
  width: "100%",
  boxSizing: "border-box",
  outline: "none",
};
