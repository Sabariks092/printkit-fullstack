import { neon } from "@neondatabase/serverless";
import {
  DEFAULT_CAROUSEL_SLIDES,
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS,
  DEFAULT_REVIEWS,
  DEFAULT_SITE_SETTINGS,
} from "@/data/defaults";

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return false;
  if (url.includes("USER:PASSWORD@HOST")) return false;
  return url.startsWith("postgres://") || url.startsWith("postgresql://");
}

export function getSql() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url || !isDatabaseConfigured()) {
    throw new Error(
      "Neon DATABASE_URL is not configured. Add DATABASE_URL to your .env.local file."
    );
  }
  return neon(url);
}

export async function ensureDatabaseSchema() {
  const sql = getSql();

  await sql`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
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
    )
  `;

  await sql`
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
    )
  `;

  await sql`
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
    )
  `;

  await sql`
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
    )
  `;

  await sql`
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
    )
  `;

  await sql`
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
    )
  `;
}

export async function seedDatabase(options?: { overwrite?: boolean }) {
  const sql = getSql();
  const overwrite = options?.overwrite ?? false;

  await ensureDatabaseSchema();

  for (const cat of DEFAULT_CATEGORIES) {
    if (overwrite) {
      await sql`
        INSERT INTO categories (id, name, sort_order, is_active)
        VALUES (${cat.id}, ${cat.name}, ${cat.sortOrder ?? 0}, ${cat.isActive ?? true})
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          sort_order = EXCLUDED.sort_order,
          is_active = EXCLUDED.is_active,
          updated_at = NOW()
      `;
    } else {
      await sql`
        INSERT INTO categories (id, name, sort_order, is_active)
        VALUES (${cat.id}, ${cat.name}, ${cat.sortOrder ?? 0}, ${cat.isActive ?? true})
        ON CONFLICT (id) DO NOTHING
      `;
    }
  }

  for (const prod of DEFAULT_PRODUCTS) {
    const attributesJson = JSON.stringify(prod.attributes ?? []);
    const pricingJson = JSON.stringify(prod.pricing ?? []);

    if (overwrite) {
      await sql`
        INSERT INTO products (
          id, name, category, type, card_type, description,
          image_url, image_public_id, attributes, pricing,
          contact_message, pricing_note, sort_order, is_active
        )
        VALUES (
          ${prod.id}, ${prod.name}, ${prod.category}, ${prod.type}, ${prod.cardType ?? 2},
          ${prod.description ?? ""}, ${prod.imageUrl ?? ""}, ${prod.imagePublicId ?? ""},
          ${attributesJson}::jsonb, ${pricingJson}::jsonb,
          ${prod.contactMessage ?? ""}, ${prod.pricingNote ?? ""},
          ${prod.sortOrder ?? 0}, ${prod.isActive ?? true}
        )
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          category = EXCLUDED.category,
          type = EXCLUDED.type,
          card_type = EXCLUDED.card_type,
          description = EXCLUDED.description,
          image_url = EXCLUDED.image_url,
          attributes = EXCLUDED.attributes,
          pricing = EXCLUDED.pricing,
          contact_message = EXCLUDED.contact_message,
          pricing_note = EXCLUDED.pricing_note,
          sort_order = EXCLUDED.sort_order,
          is_active = EXCLUDED.is_active,
          updated_at = NOW()
      `;
    } else {
      await sql`
        INSERT INTO products (
          id, name, category, type, card_type, description,
          image_url, image_public_id, attributes, pricing,
          contact_message, pricing_note, sort_order, is_active
        )
        VALUES (
          ${prod.id}, ${prod.name}, ${prod.category}, ${prod.type}, ${prod.cardType ?? 2},
          ${prod.description ?? ""}, ${prod.imageUrl ?? ""}, ${prod.imagePublicId ?? ""},
          ${attributesJson}::jsonb, ${pricingJson}::jsonb,
          ${prod.contactMessage ?? ""}, ${prod.pricingNote ?? ""},
          ${prod.sortOrder ?? 0}, ${prod.isActive ?? true}
        )
        ON CONFLICT (id) DO NOTHING
      `;
    }
  }

  for (const slide of DEFAULT_CAROUSEL_SLIDES) {
    const badgesJson = JSON.stringify(slide.badges ?? []);
    const featuresJson = JSON.stringify(slide.features ?? []);

    if (overwrite) {
      await sql`
        INSERT INTO carousel_slides (
          id, category_tag, title_white, title_red, description,
          primary_cta, secondary_cta, primary_cta_link, secondary_cta_link,
          starting_price, turnaround, spec_code,
          image_desktop_url, image_desktop_public_id,
          image_tablet_url, image_tablet_public_id,
          image_mobile_url, image_mobile_public_id,
          badges, features, sort_order, is_active
        )
        VALUES (
          ${slide.id}, ${slide.categoryTag}, ${slide.titleWhite}, ${slide.titleRed}, ${slide.description},
          ${slide.primaryCta}, ${slide.secondaryCta}, ${slide.primaryCtaLink ?? "#products"}, ${slide.secondaryCtaLink ?? "#contact"},
          ${slide.startingPrice ?? ""}, ${slide.turnaround ?? ""}, ${slide.specCode ?? ""},
          ${slide.imageDesktopUrl}, ${slide.imageDesktopPublicId ?? ""},
          ${slide.imageTabletUrl ?? slide.imageDesktopUrl}, ${slide.imageTabletPublicId ?? ""},
          ${slide.imageMobileUrl ?? slide.imageDesktopUrl}, ${slide.imageMobilePublicId ?? ""},
          ${badgesJson}::jsonb, ${featuresJson}::jsonb, ${slide.sortOrder}, ${slide.isActive}
        )
        ON CONFLICT (id) DO UPDATE SET
          category_tag = EXCLUDED.category_tag,
          title_white = EXCLUDED.title_white,
          title_red = EXCLUDED.title_red,
          description = EXCLUDED.description,
          primary_cta = EXCLUDED.primary_cta,
          secondary_cta = EXCLUDED.secondary_cta,
          primary_cta_link = EXCLUDED.primary_cta_link,
          secondary_cta_link = EXCLUDED.secondary_cta_link,
          starting_price = EXCLUDED.starting_price,
          turnaround = EXCLUDED.turnaround,
          spec_code = EXCLUDED.spec_code,
          image_desktop_url = EXCLUDED.image_desktop_url,
          image_tablet_url = EXCLUDED.image_tablet_url,
          image_mobile_url = EXCLUDED.image_mobile_url,
          badges = EXCLUDED.badges,
          features = EXCLUDED.features,
          sort_order = EXCLUDED.sort_order,
          is_active = EXCLUDED.is_active,
          updated_at = NOW()
      `;
    } else {
      await sql`
        INSERT INTO carousel_slides (
          id, category_tag, title_white, title_red, description,
          primary_cta, secondary_cta, primary_cta_link, secondary_cta_link,
          starting_price, turnaround, spec_code,
          image_desktop_url, image_desktop_public_id,
          image_tablet_url, image_tablet_public_id,
          image_mobile_url, image_mobile_public_id,
          badges, features, sort_order, is_active
        )
        VALUES (
          ${slide.id}, ${slide.categoryTag}, ${slide.titleWhite}, ${slide.titleRed}, ${slide.description},
          ${slide.primaryCta}, ${slide.secondaryCta}, ${slide.primaryCtaLink ?? "#products"}, ${slide.secondaryCtaLink ?? "#contact"},
          ${slide.startingPrice ?? ""}, ${slide.turnaround ?? ""}, ${slide.specCode ?? ""},
          ${slide.imageDesktopUrl}, ${slide.imageDesktopPublicId ?? ""},
          ${slide.imageTabletUrl ?? slide.imageDesktopUrl}, ${slide.imageTabletPublicId ?? ""},
          ${slide.imageMobileUrl ?? slide.imageDesktopUrl}, ${slide.imageMobilePublicId ?? ""},
          ${badgesJson}::jsonb, ${featuresJson}::jsonb, ${slide.sortOrder}, ${slide.isActive}
        )
        ON CONFLICT (id) DO NOTHING
      `;
    }
  }

  for (const rev of DEFAULT_REVIEWS) {
    if (overwrite) {
      await sql`
        INSERT INTO google_reviews (
          id, name, initials, avatar_url, avatar_public_id, bg_color,
          rating, comment, review_date, sort_order, is_active
        )
        VALUES (
          ${rev.id}, ${rev.name}, ${rev.initials}, ${rev.avatarUrl ?? ""}, ${rev.avatarPublicId ?? ""},
          ${rev.bgColor}, ${rev.rating}, ${rev.comment}, ${rev.reviewDate ?? ""},
          ${rev.sortOrder}, ${rev.isActive}
        )
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          initials = EXCLUDED.initials,
          bg_color = EXCLUDED.bg_color,
          rating = EXCLUDED.rating,
          comment = EXCLUDED.comment,
          review_date = EXCLUDED.review_date,
          sort_order = EXCLUDED.sort_order,
          is_active = EXCLUDED.is_active,
          updated_at = NOW()
      `;
    } else {
      await sql`
        INSERT INTO google_reviews (
          id, name, initials, avatar_url, avatar_public_id, bg_color,
          rating, comment, review_date, sort_order, is_active
        )
        VALUES (
          ${rev.id}, ${rev.name}, ${rev.initials}, ${rev.avatarUrl ?? ""}, ${rev.avatarPublicId ?? ""},
          ${rev.bgColor}, ${rev.rating}, ${rev.comment}, ${rev.reviewDate ?? ""},
          ${rev.sortOrder}, ${rev.isActive}
        )
        ON CONFLICT (id) DO NOTHING
      `;
    }
  }

  const s = DEFAULT_SITE_SETTINGS;
  await sql`
    INSERT INTO site_settings (
      id, business_name, tagline, phone, whatsapp_number, email, address,
      working_hours, map_embed_url, map_directions_url, latitude, longitude,
      social_handle, instagram_url, facebook_url, linkedin_url, youtube_url, twitter_url,
      google_rating, google_review_count, google_review_url
    )
    VALUES (
      'default', ${s.businessName}, ${s.tagline}, ${s.phone}, ${s.whatsappNumber},
      ${s.email}, ${s.address}, ${s.workingHours}, ${s.mapEmbedUrl}, ${s.mapDirectionsUrl},
      ${s.latitude}, ${s.longitude}, ${s.socialHandle}, ${s.instagramUrl}, ${s.facebookUrl},
      ${s.linkedinUrl}, ${s.youtubeUrl}, ${s.twitterUrl}, ${s.googleRating},
      ${s.googleReviewCount}, ${s.googleReviewUrl}
    )
    ON CONFLICT (id) DO NOTHING
  `;

  return {
    categoriesSeeded: DEFAULT_CATEGORIES.length,
    productsSeeded: DEFAULT_PRODUCTS.length,
    slidesSeeded: DEFAULT_CAROUSEL_SLIDES.length,
    reviewsSeeded: DEFAULT_REVIEWS.length,
  };
}
