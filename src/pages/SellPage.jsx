import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { getMakes, getModelsByMake, getCategories, createListing, uploadPartImage } from "../lib/supabase";
import { supabase } from "../lib/supabase";

export default function SellPage() {
  const navigate = useNavigate();
  const [user, setUser]         = useState(null);
  const [makes, setMakes]       = useState([]);
  const [models, setModels]     = useState([]);
  const [categories, setCategories] = useState([]);
  const [images, setImages]     = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]       = useState("");

  const [form, setForm] = useState({
    makeId: "", modelId: "", categoryId: "",
    title: "", description: "", price: "",
    condition: "used", location: "", phone: "",
  });

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    getMakes().then(setMakes).catch(console.error);
    getCategories().then(setCategories).catch(console.error);
  }, []);

  useEffect(() => {
    if (form.makeId) getModelsByMake(form.makeId).then(setModels).catch(console.error);
    else setModels([]);
  }, [form.makeId]);

  function set(key, val) {
    setForm(f => ({ ...f, [key]: val }));
  }

  function handleImagePick(e) {
    const files = Array.from(e.target.files).slice(0, 6);
    setImages(files);
  }

  async function handleSubmit() {
    setError("");
    if (!form.title || !form.price || !form.modelId || !form.categoryId) {
      setError("Ju lutemi plotësoni të gjitha fushat e detyrueshme.");
      return;
    }
    if (!user) {
      setError("Duhet të jeni i kyçur për të postuar njoftim.");
      return;
    }
    setSubmitting(true);
    try {
      const listing = await createListing({
        title: form.title,
        description: form.description,
        price: parseFloat(form.price),
        condition: form.condition,
        location: form.location,
        phone: form.phone,
        model_id: form.modelId,
        category_id: form.categoryId,
        seller_id: user.id,
        images: [],
        is_active: true,
      });

      if (images.length > 0) {
        const urls = await Promise.all(images.map(f => uploadPartImage(f, listing.id)));
        await supabase.from("parts").update({ images: urls }).eq("id", listing.id);
      }

      navigate(`/parts/${listing.id}`);
    } catch (err) {
      setError("Ndodhi një gabim: " + err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f7f7f7" }}>
      <Navbar showBack backLabel="Kthehu" />

      <div style={{ maxWidth: "560px", margin: "0 auto", padding: "28px 20px" }}>
        <h1 style={{ fontSize: "22px", fontWeight: 700, margin: "0 0 24px", letterSpacing: "-0.3px" }}>
          Posto njoftim
        </h1>

        <Section title="Informacioni i veturës">
          <Row>
            <Select label="Marka *" value={form.makeId} onChange={v => set("makeId", v)}>
              <option value="">Zgjidh markën</option>
              {makes.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </Select>
            <Select label="Modeli *" value={form.modelId} onChange={v => set("modelId", v)} disabled={!form.makeId}>
              <option value="">Zgjidh modelin</option>
              {models.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </Select>
          </Row>
          <Select label="Kategoria *" value={form.categoryId} onChange={v => set("categoryId", v)}>
            <option value="">Zgjidh kategorinë</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        </Section>

        <Section title="Detajet e pjesës">
          <Input label="Titulli *" placeholder="p.sh. Alternator 1.9 TDI 90A" value={form.title} onChange={v => set("title", v)} />
          <Textarea label="Përshkrimi" placeholder="Gjendja, kilometrat, detaje teknike..." value={form.description} onChange={v => set("description", v)} />
          <Row>
            <Input label="Çmimi (€) *" type="number" placeholder="0" value={form.price} onChange={v => set("price", v)} />
            <Select label="Gjendja" value={form.condition} onChange={v => set("condition", v)}>
              <option value="new">I ri</option>
              <option value="used">I përdorur</option>
              <option value="refurbished">I rinovuar</option>
            </Select>
          </Row>
        </Section>

        <Section title="Kontakti dhe vendndodhja">
          <Row>
            <Input label="Qyteti" placeholder="p.sh. Tiranë" value={form.location} onChange={v => set("location", v)} />
            <Input label="Telefoni / WhatsApp" placeholder="+355..." value={form.phone} onChange={v => set("phone", v)} />
          </Row>
        </Section>

        <Section title="Fotot (deri 6)">
          <label style={{
            display: "block",
            border: "2px dashed #ddd",
            borderRadius: "12px",
            padding: "24px",
            textAlign: "center",
            cursor: "pointer",
            color: "#999",
            fontSize: "14px",
          }}>
            <input type="file" accept="image/*" multiple onChange={handleImagePick} style={{ display: "none" }} />
            {images.length > 0
              ? `${images.length} foto të zgjedhura`
              : "Kliko për të ngarkuar fotot"}
          </label>
          {images.length > 0 && (
            <div style={{ display: "flex", gap: "8px", marginTop: "10px", flexWrap: "wrap" }}>
              {images.map((f, i) => (
                <img key={i} src={URL.createObjectURL(f)} alt="" style={{ width: "72px", height: "72px", objectFit: "cover", borderRadius: "8px" }} />
              ))}
            </div>
          )}
        </Section>

        {error && (
          <p style={{ color: "#dc2626", fontSize: "13px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "8px", padding: "10px 14px", marginBottom: "16px" }}>
            {error}
          </p>
        )}

        <button
          onClick={handleSubmit}
          disabled={submitting}
          style={{
            width: "100%",
            padding: "14px",
            background: submitting ? "#93c5fd" : "#1a56db",
            color: "#fff",
            border: "none",
            borderRadius: "12px",
            fontSize: "16px",
            fontWeight: 700,
            cursor: submitting ? "not-allowed" : "pointer",
          }}
        >
          {submitting ? "Duke postuar..." : "Posto njoftimin"}
        </button>
      </div>
    </div>
  );
}

// ── Small layout helpers ─────────────────────────────────────────────────────

function Section({ title, children }) {
  return (
    <div style={{ background: "#fff", border: "1px solid #eee", borderRadius: "14px", padding: "18px", marginBottom: "14px" }}>
      <p style={{ margin: "0 0 14px", fontSize: "13px", fontWeight: 700, color: "#888", textTransform: "uppercase", letterSpacing: "0.5px" }}>{title}</p>
      {children}
    </div>
  );
}

function Row({ children }) {
  return <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>{children}</div>;
}

function Input({ label, ...props }) {
  const { onChange, ...rest } = props;
  return (
    <div style={{ marginBottom: "12px" }}>
      <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#555", marginBottom: "5px" }}>{label}</label>
      <input {...rest} onChange={e => onChange(e.target.value)} style={fieldStyle} />
    </div>
  );
}

function Textarea({ label, onChange, ...props }) {
  return (
    <div style={{ marginBottom: "12px" }}>
      <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#555", marginBottom: "5px" }}>{label}</label>
      <textarea rows={3} onChange={e => onChange(e.target.value)} style={{ ...fieldStyle, resize: "vertical", height: "80px" }} {...props} />
    </div>
  );
}

function Select({ label, children, onChange, disabled, ...props }) {
  return (
    <div style={{ marginBottom: "12px" }}>
      <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#555", marginBottom: "5px" }}>{label}</label>
      <select onChange={e => onChange(e.target.value)} disabled={disabled} style={{ ...fieldStyle, opacity: disabled ? 0.6 : 1 }} {...props}>{children}</select>
    </div>
  );
}

const fieldStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "9px 12px",
  border: "1px solid #e5e5e5",
  borderRadius: "8px",
  fontSize: "14px",
  color: "#111",
  background: "#fafafa",
  outline: "none",
};
