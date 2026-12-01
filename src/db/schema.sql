-- PrintKit Neon PostgreSQL Schema

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'configurable',
  card_type INTEGER NOT NULL DEFAULT 2,
  description TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  image_public_id TEXT DEFAULT '',
  attributes JSONB NOT NULL DEFAULT '[]'::jsonb,
  pricing JSONB NOT NULL DEFAULT '[]'::jsonb,
  contact_message TEXT DEFAULT '',
  pricing_note TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS carousel_slides (
  id TEXT PRIMARY KEY,
  category_tag TEXT NOT NULL DEFAULT '',
  title_white TEXT NOT NULL,
  title_red TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  primary_cta TEXT NOT NULL DEFAULT 'Explore Products',
  secondary_cta TEXT NOT NULL DEFAULT 'Contact Us',
  primary_cta_link TEXT DEFAULT '#products',
  secondary_cta_link TEXT DEFAULT '#contact',
  starting_price TEXT DEFAULT '',
  turnaround TEXT DEFAULT '',
  spec_code TEXT DEFAULT '',
  image_desktop_url TEXT NOT NULL DEFAULT '',
  image_desktop_public_id TEXT DEFAULT '',
  image_tablet_url TEXT DEFAULT '',
  image_tablet_public_id TEXT DEFAULT '',
  image_mobile_url TEXT DEFAULT '',
  image_mobile_public_id TEXT DEFAULT '',
  badges JSONB NOT NULL DEFAULT '[]'::jsonb,
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS google_reviews (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  initials TEXT NOT NULL,
  avatar_url TEXT DEFAULT '',
  avatar_public_id TEXT DEFAULT '',
  bg_color TEXT NOT NULL DEFAULT '#4285F4',
  rating INTEGER NOT NULL DEFAULT 5,
  comment TEXT NOT NULL,
  review_date TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS site_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  business_name TEXT NOT NULL DEFAULT 'PrintKit',
  tagline TEXT NOT NULL DEFAULT 'Quality in Print. Precision in Design.',
  phone TEXT NOT NULL DEFAULT '',
  whatsapp_number TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  working_hours TEXT NOT NULL DEFAULT '',
  map_embed_url TEXT DEFAULT '',
  map_directions_url TEXT DEFAULT '',
  latitude TEXT DEFAULT '',
  longitude TEXT DEFAULT '',
  social_handle TEXT DEFAULT '',
  instagram_url TEXT DEFAULT '',
  facebook_url TEXT DEFAULT '',
  linkedin_url TEXT DEFAULT '',
  youtube_url TEXT DEFAULT '',
  twitter_url TEXT DEFAULT '',
  google_rating TEXT DEFAULT '4.8',
  google_review_count INTEGER NOT NULL DEFAULT 0,
  google_review_url TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS inquiries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  product TEXT NOT NULL DEFAULT '',
  quantity TEXT DEFAULT '',
  message TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS media_assets (
  id TEXT PRIMARY KEY,
  public_id TEXT UNIQUE NOT NULL,
  url TEXT NOT NULL,
  folder TEXT NOT NULL DEFAULT 'printkit',
  format TEXT DEFAULT '',
  width INTEGER DEFAULT 0,
  height INTEGER DEFAULT 0,
  bytes INTEGER DEFAULT 0,
  alt_text TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
