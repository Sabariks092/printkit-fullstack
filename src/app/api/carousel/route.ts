import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_CAROUSEL_SLIDES } from "@/data/defaults";
import { requireAdminSession } from "@/lib/auth";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import { mapSlideRow } from "@/lib/storefront";
import type { CarouselSlide } from "@/types/cms";

export async function GET(request: NextRequest) {
  const includeInactive =
    request.nextUrl.searchParams.get("includeInactive") === "true";

  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      slides: DEFAULT_CAROUSEL_SLIDES,
      source: "defaults",
    });
  }

  try {
    const sql = getSql();
    const rows = includeInactive
      ? await sql`SELECT * FROM carousel_slides ORDER BY sort_order ASC, created_at ASC`
      : await sql`SELECT * FROM carousel_slides WHERE is_active = TRUE ORDER BY sort_order ASC, created_at ASC`;

    return NextResponse.json({
      slides: rows.map(mapSlideRow),
      source: "database",
    });
  } catch (err) {
    return NextResponse.json({
      slides: DEFAULT_CAROUSEL_SLIDES,
      source: "defaults",
      warning:
        err instanceof Error ? err.message : "Serving default carousel slides.",
    });
  }
}

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Neon DATABASE_URL is not configured yet." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as Partial<CarouselSlide>;
    const titleWhite = body.titleWhite?.trim();
    if (!titleWhite) {
      return NextResponse.json(
        { error: "Primary slide headline is required." },
        { status: 400 }
      );
    }

    const id = body.id?.trim() || `slide-${crypto.randomUUID().slice(0, 8)}`;
    const badgesJson = JSON.stringify(body.badges ?? []);
    const featuresJson = JSON.stringify(body.features ?? []);

    const sql = getSql();
    const rows = await sql`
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
        ${id}, ${body.categoryTag ?? ""}, ${titleWhite}, ${body.titleRed ?? ""}, ${body.description ?? ""},
        ${body.primaryCta ?? "Explore Products"}, ${body.secondaryCta ?? "Contact Us"},
        ${body.primaryCtaLink ?? "#products"}, ${body.secondaryCtaLink ?? "#contact"},
        ${body.startingPrice ?? ""}, ${body.turnaround ?? ""}, ${body.specCode ?? ""},
        ${body.imageDesktopUrl ?? ""}, ${body.imageDesktopPublicId ?? ""},
        ${body.imageTabletUrl ?? ""}, ${body.imageTabletPublicId ?? ""},
        ${body.imageMobileUrl ?? ""}, ${body.imageMobilePublicId ?? ""},
        ${badgesJson}::jsonb, ${featuresJson}::jsonb,
        ${Number(body.sortOrder ?? 0)}, ${body.isActive !== false}
      )
      RETURNING *
    `;

    revalidatePath("/");
    return NextResponse.json({ slide: mapSlideRow(rows[0]) }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create slide." },
      { status: 500 }
    );
  }
}
