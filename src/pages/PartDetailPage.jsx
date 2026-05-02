import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import { getPartById, getSellerProfile } from "../lib/supabase";
import t from "../lib/i18n";

const CONDITION_BADGE = {
  new:         { bg: "#dcfce7", color: "#166534", label: "I ri" },
  used:        { bg: "#fef9c3", color: "#854d0e", label: "I përdorur" },
  refurbished: { bg: "#e0f2fe", color: "#075985", label: "I rinovuar" },
};

export default function PartDetailPage() {
  const { id } = useParams();
  const [part, setPart]     = useState(null);
  const [seller, setSeller] = useState(null);
  const [imgIdx, setImgIdx] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPartById(id)
      .then(async data => {
        setPart(data);
        if (data.seller_id) {
          const s = await getSellerProfile(data.seller_id).catch(() => null);
          setSeller(s);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div style={{ minHeight: "100vh", background: "#f7f7f7" }}>
      <Navbar showBack backLabel={t.nav.results.replace("← ", "")} />
      <div style={{ padding: "40px", textAlign: "center", color: "#999" }}>Duke ngarkuar...</div>
    </div>
  );

  if (!part) return (
    <div style={{ minHeight: "100vh", background: "#f7f7f7" }}>
      <Navbar showBack />
      <div style={{ padding: "40px", textAlign: "center", color: "#999" }}>Pjesa nuk u gjet.</div>
    </div>
  );

  const badge   = CONDITION_BADGE[part.condition] || CONDITION_BADGE.used;
  const images  = part.images?.length ? part.images : [null];
  const make    = part.models?.makes?.name  || "";
  const model   = part.models?.name         || "";
  const yearFrom = part.models?.year_from   || "";
  const yearTo   = part.models?.year_to     || "";
  const sellerYear = seller?.created_at ? new Date(seller.created_at).getFullYear() : "";

  function openWhatsApp() {
    const msg = encodeURIComponent(`Përshëndetje, jam i interesuar për: ${part.title} - ${part.price}€`);
    window.open(`https://wa.me/${part.phone?.replace(/\D/g, "")}?text=${msg}`, "_blank");
  }

  function callSeller() {
    window.open(`tel:${part.phone}`, "_self");
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f7f7f7" }}>
      <Navbar showBack backLabel={t.nav.results.replace("← ", "")} />

      <div style={{ maxWidth: "640px", margin: "0 auto", padding: "24px 20px" }}>
        {/* Image gallery */}
        <div style={{
          background: "#f0f0f0",
          borderRadius: "14px",
          overflow: "hidden",
          marginBottom: "20px",
          position: "relative",
          height: "280px",
        }}>
          {images[imgIdx] ? (
            <img
              src={images[imgIdx]}
              alt={part.title}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "56px", color: "#ccc" }}>
              🔧
            </div>
          )}
          {images.length > 1 && (
            <div style={{ position: "absolute", bottom: "12px", left: "50%", transform: "translateX(-50%)", display: "flex", gap: "6px" }}>
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setImgIdx(i)}
                  style={{
                    width: "8px", height: "8px",
                    borderRadius: "50%",
                    border: "none",
                    background: i === imgIdx ? "#fff" : "rgba(255,255,255,0.5)",
                    cursor: "pointer",
                    padding: 0,
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Main info card */}
        <div style={{ background: "#fff", borderRadius: "14px", border: "1px solid #eee", padding: "20px", marginBottom: "14px" }}>
          <h1 style={{ fontSize: "20px", fontWeight: 700, color: "#111", margin: "0 0 10px", letterSpacing: "-0.3px" }}>
            {part.title}
          </h1>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "14px" }}>
            {make  && <Pill>{make}</Pill>}
            {model && <Pill>{model}</Pill>}
            {yearFrom && <Pill>{yearFrom}–{yearTo || "..."}</Pill>}
            {part.categories?.name && <Pill>{part.categories.name}</Pill>}
            <span style={{
              fontSize: "12px", padding: "3px 10px", borderRadius: "999px",
              background: badge.bg, color: badge.color, fontWeight: 600,
            }}>
              {badge.label}
            </span>
          </div>

          <p style={{ fontSize: "28px", fontWeight: 800, color: "#1a56db", margin: "0 0 14px", letterSpacing: "-0.5px" }}>
            {part.price} €
          </p>

          {part.description && (
            <p style={{ fontSize: "14px", color: "#555", lineHeight: 1.7, margin: "0 0 16px" }}>
              {part.description}
            </p>
          )}

          <p style={{ fontSize: "13px", color: "#999", margin: 0 }}>
            📍 {part.location}
          </p>
        </div>

        {/* Contact buttons */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "14px" }}>
          <button
            onClick={openWhatsApp}
            style={{
              padding: "14px",
              background: "#dcfce7",
              color: "#166534",
              border: "1px solid #86efac",
              borderRadius: "12px",
              fontSize: "15px",
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#16a34a"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            WhatsApp
          </button>
          <button
            onClick={callSeller}
            style={{
              padding: "14px",
              background: "#eff6ff",
              color: "#1d4ed8",
              border: "1px solid #93c5fd",
              borderRadius: "12px",
              fontSize: "15px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            📞 {t.detail.call}
          </button>
        </div>

        {/* Seller card */}
        {seller && (
          <div style={{
            background: "#fff",
            border: "1px solid #eee",
            borderRadius: "14px",
            padding: "16px",
            display: "flex",
            alignItems: "center",
            gap: "14px",
          }}>
            <div style={{
              width: "44px", height: "44px",
              borderRadius: "50%",
              background: "#eff6ff",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "15px", fontWeight: 700, color: "#1d4ed8",
              flexShrink: 0,
            }}>
              {seller.full_name?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p style={{ margin: "0 0 2px", fontSize: "14px", fontWeight: 600, color: "#111", display: "flex", alignItems: "center", gap: "6px" }}>
                {seller.verified && (
                  <span style={{ display: "inline-block", width: "8px", height: "8px", borderRadius: "50%", background: "#16a34a" }} />
                )}
                {seller.full_name}
              </p>
              <p style={{ margin: 0, fontSize: "12px", color: "#999" }}>
                {seller.city} · {seller.listing_count} {t.detail.listings} · {t.detail.memberSince} {sellerYear}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Pill({ children }) {
  return (
    <span style={{
      fontSize: "12px",
      padding: "3px 10px",
      borderRadius: "999px",
      border: "1px solid #e5e5e5",
      color: "#555",
      background: "#fafafa",
    }}>
      {children}
    </span>
  );
}
