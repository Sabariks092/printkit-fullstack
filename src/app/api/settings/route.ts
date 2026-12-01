import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_SITE_SETTINGS } from "@/data/defaults";
import { requireAdminSession } from "@/lib/auth";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import { mapSettingsRow } from "@/lib/storefront";
import type { SiteSettings } from "@/types/cms";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      settings: DEFAULT_SITE_SETTINGS,
      source: "defaults",
    });
  }

  try {
    const sql = getSql();
    const rows =
      await sql`SELECT * FROM site_settings WHERE id = 'default' LIMIT 1`;
    if (rows.length === 0) {
      return NextResponse.json({
        settings: DEFAULT_SITE_SETTINGS,
        source: "defaults",
      });
    }
    return NextResponse.json({
      settings: mapSettingsRow(rows[0]),
      source: "database",
    });
  } catch {
    return NextResponse.json({
      settings: DEFAULT_SITE_SETTINGS,
      source: "defaults",
    });
  }
}

export async function PUT(request: NextRequest) {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Neon DATABASE_URL is not configured yet." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as Partial<SiteSettings>;
    const s: SiteSettings = {
      ...DEFAULT_SITE_SETTINGS,
      ...body,
      googleReviewCount: Number(
        body.googleReviewCount ?? DEFAULT_SITE_SETTINGS.googleReviewCount
      ),
    };

    const sql = getSql();
    const rows = await sql`
      INSERT INTO site_settings (
        id, business_name, tagline, phone, whatsapp_number, email, address,
        working_hours, map_embed_url, map_directions_url, latitude, longitude,
        social_handle, instagram_url, facebook_url, linkedin_url, youtube_url, twitter_url,
        google_rating, google_review_count, google_review_url, updated_at
      )
      VALUES (
        'default', ${s.businessName}, ${s.tagline}, ${s.phone}, ${s.whatsappNumber},
        ${s.email}, ${s.address}, ${s.workingHours}, ${s.mapEmbedUrl}, ${s.mapDirectionsUrl},
        ${s.latitude}, ${s.longitude}, ${s.socialHandle}, ${s.instagramUrl}, ${s.facebookUrl},
        ${s.linkedinUrl}, ${s.youtubeUrl}, ${s.twitterUrl}, ${s.googleRating},
        ${s.googleReviewCount}, ${s.googleReviewUrl}, NOW()
      )
      ON CONFLICT (id) DO UPDATE SET
        business_name = EXCLUDED.business_name,
        tagline = EXCLUDED.tagline,
        phone = EXCLUDED.phone,
        whatsapp_number = EXCLUDED.whatsapp_number,
        email = EXCLUDED.email,
        address = EXCLUDED.address,
        working_hours = EXCLUDED.working_hours,
        map_embed_url = EXCLUDED.map_embed_url,
        map_directions_url = EXCLUDED.map_directions_url,
        latitude = EXCLUDED.latitude,
        longitude = EXCLUDED.longitude,
        social_handle = EXCLUDED.social_handle,
        instagram_url = EXCLUDED.instagram_url,
        facebook_url = EXCLUDED.facebook_url,
        linkedin_url = EXCLUDED.linkedin_url,
        youtube_url = EXCLUDED.youtube_url,
        twitter_url = EXCLUDED.twitter_url,
        google_rating = EXCLUDED.google_rating,
        google_review_count = EXCLUDED.google_review_count,
        google_review_url = EXCLUDED.google_review_url,
        updated_at = NOW()
      RETURNING *
    `;

    revalidatePath("/");
    return NextResponse.json({ settings: mapSettingsRow(rows[0]) });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to update settings.",
      },
      { status: 500 }
    );
  }
}
