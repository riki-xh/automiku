-- ════════════════════════════════════════
--  AutoMiku — Database Schema
--  Run this in Supabase SQL Editor
-- ════════════════════════════════════════

-- 1. Car makes
CREATE TABLE makes (
  id   SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  country TEXT
);

-- 2. Car models
CREATE TABLE models (
  id        SERIAL PRIMARY KEY,
  make_id   INTEGER REFERENCES makes(id) ON DELETE CASCADE,
  name      TEXT NOT NULL,
  year_from INTEGER,
  year_to   INTEGER
);

-- 3. Part categories (with Albanian translation)
CREATE TABLE categories (
  id      SERIAL PRIMARY KEY,
  name    TEXT NOT NULL,       -- Albanian (primary)
  name_en TEXT                 -- English (optional)
);

-- 4. Seller profiles (extends Supabase auth.users)
CREATE TABLE profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name     TEXT,
  city          TEXT,
  phone         TEXT,
  verified      BOOLEAN DEFAULT FALSE,
  listing_count INTEGER DEFAULT 0,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Parts listings
CREATE TABLE parts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  description TEXT,
  price       NUMERIC(10, 2) NOT NULL,
  currency    TEXT DEFAULT 'EUR',
  condition   TEXT CHECK (condition IN ('new', 'used', 'refurbished')) DEFAULT 'used',
  location    TEXT,
  phone       TEXT,
  images      TEXT[] DEFAULT '{}',
  model_id    INTEGER REFERENCES models(id),
  category_id INTEGER REFERENCES categories(id),
  seller_id   UUID REFERENCES auth.users(id),
  is_active   BOOLEAN DEFAULT TRUE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ════════════════════════════════════════
--  Row Level Security
-- ════════════════════════════════════════

ALTER TABLE parts    ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Anyone can read active listings
CREATE POLICY "Public read parts"
  ON parts FOR SELECT
  USING (is_active = TRUE);

-- Only owner can insert their own listing
CREATE POLICY "Seller can insert"
  ON parts FOR INSERT
  WITH CHECK (auth.uid() = seller_id);

-- Only owner can update their listing
CREATE POLICY "Seller can update"
  ON parts FOR UPDATE
  USING (auth.uid() = seller_id);

-- Only owner can delete their listing
CREATE POLICY "Seller can delete"
  ON parts FOR DELETE
  USING (auth.uid() = seller_id);

-- Profile: user can read/update their own
CREATE POLICY "Profile read own"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Profile update own"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- ════════════════════════════════════════
--  Auto-create profile on signup
-- ════════════════════════════════════════

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO profiles (id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ════════════════════════════════════════
--  Auto-update listing_count on profiles
-- ════════════════════════════════════════

CREATE OR REPLACE FUNCTION update_listing_count()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  UPDATE profiles
  SET listing_count = (
    SELECT COUNT(*) FROM parts
    WHERE seller_id = COALESCE(NEW.seller_id, OLD.seller_id)
    AND is_active = TRUE
  )
  WHERE id = COALESCE(NEW.seller_id, OLD.seller_id);
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_part_change
  AFTER INSERT OR UPDATE OR DELETE ON parts
  FOR EACH ROW EXECUTE FUNCTION update_listing_count();

-- ════════════════════════════════════════
--  Seed: Categories (Albanian)
-- ════════════════════════════════════════

INSERT INTO categories (name, name_en) VALUES
  ('Motor dhe transmision', 'Engine & Transmission'),
  ('Frenat dhe pezullim',   'Brakes & Suspension'),
  ('Karoseria',             'Body Parts'),
  ('Elektrik',              'Electrical'),
  ('Brendësi',              'Interior'),
  ('Ftohja dhe ngrohja',   'Cooling & Heating'),
  ('Goma dhe felge',        'Tyres & Wheels'),
  ('Shkarkimi',             'Exhaust'),
  ('Lëngjet dhe filtrat',  'Fluids & Filters');

-- ════════════════════════════════════════
--  Seed: Sample makes
-- ════════════════════════════════════════

INSERT INTO makes (name, country) VALUES
  ('Volkswagen', 'DE'), ('BMW', 'DE'), ('Mercedes-Benz', 'DE'),
  ('Opel', 'DE'), ('Audi', 'DE'), ('Ford', 'US'),
  ('Renault', 'FR'), ('Peugeot', 'FR'), ('Citroën', 'FR'),
  ('Fiat', 'IT'), ('Alfa Romeo', 'IT'), ('Toyota', 'JP'),
  ('Nissan', 'JP'), ('Honda', 'JP'), ('Škoda', 'CZ'),
  ('Seat', 'ES'), ('Hyundai', 'KR'), ('Kia', 'KR');
