import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ─── Data fetching helpers ────────────────────────────────────────────────────

export async function getMakes() {
  const { data, error } = await supabase
    .from("makes")
    .select("id, name")
    .order("name");
  if (error) throw error;
  return data;
}

export async function getModelsByMake(makeId) {
  const { data, error } = await supabase
    .from("models")
    .select("id, name, year_from, year_to")
    .eq("make_id", makeId)
    .order("name");
  if (error) throw error;
  return data;
}

export async function getCategories() {
  const { data, error } = await supabase
    .from("categories")
    .select("id, name")
    .order("name");
  if (error) throw error;
  return data;
}

export async function searchParts({ modelId, categoryId, condition, city, sort = "newest" }) {
  let query = supabase
    .from("parts")
    .select(`
      id, title, price, condition, location, images, created_at,
      models ( name, makes ( name ) ),
      categories ( name )
    `)
    .eq("is_active", true);

  if (modelId)    query = query.eq("model_id", modelId);
  if (categoryId) query = query.eq("category_id", categoryId);
  if (condition)  query = query.eq("condition", condition);
  if (city)       query = query.ilike("location", `%${city}%`);

  if (sort === "price_asc")  query = query.order("price", { ascending: true });
  else if (sort === "price_desc") query = query.order("price", { ascending: false });
  else query = query.order("created_at", { ascending: false });

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getPartById(id) {
  const { data, error } = await supabase
    .from("parts")
    .select(`
      *, 
      models ( name, year_from, year_to, makes ( name ) ),
      categories ( name )
    `)
    .eq("id", id)
    .single();
  if (error) throw error;
  return data;
}

export async function getSellerProfile(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, city, listing_count, verified, created_at")
    .eq("id", userId)
    .single();
  if (error) throw error;
  return data;
}

export async function createListing(listing) {
  const { data, error } = await supabase
    .from("parts")
    .insert([listing])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function uploadPartImage(file, partId) {
  const ext = file.name.split(".").pop();
  const path = `parts/${partId}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage
    .from("part-images")
    .upload(path, file);
  if (error) throw error;
  const { data } = supabase.storage.from("part-images").getPublicUrl(path);
  return data.publicUrl;
}
