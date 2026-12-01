import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_REVIEWS } from "@/data/defaults";
import { requireAdminSession } from "@/lib/auth";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import { mapReviewRow } from "@/lib/storefront";
import type { GoogleReviewItem } from "@/types/cms";

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PK";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export async function GET(request: NextRequest) {
  const includeInactive =
    request.nextUrl.searchParams.get("includeInactive") === "true";

  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      reviews: DEFAULT_REVIEWS,
      source: "defaults",
    });
  }

  try {
    const sql = getSql();
    const rows = includeInactive
      ? await sql`SELECT * FROM google_reviews ORDER BY sort_order ASC, created_at DESC`
      : await sql`SELECT * FROM google_reviews WHERE is_active = TRUE ORDER BY sort_order ASC, created_at DESC`;

    return NextResponse.json({
      reviews: rows.map(mapReviewRow),
      source: "database",
    });
  } catch {
    return NextResponse.json({
      reviews: DEFAULT_REVIEWS,
      source: "defaults",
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
    const body = (await request.json()) as Partial<GoogleReviewItem>;
    const name = body.name?.trim();
    const comment = body.comment?.trim();

    if (!name || !comment) {
      return NextResponse.json(
        { error: "Reviewer name and comment are required." },
        { status: 400 }
      );
    }

    const id = body.id?.trim() || `review-${crypto.randomUUID().slice(0, 8)}`;
    const initials = body.initials?.trim() || computeInitials(name);
    const rating = Math.min(5, Math.max(1, Number(body.rating ?? 5)));

    const sql = getSql();
    const rows = await sql`
      INSERT INTO google_reviews (
        id, name, initials, avatar_url, avatar_public_id, bg_color,
        rating, comment, review_date, sort_order, is_active
      )
      VALUES (
        ${id}, ${name}, ${initials}, ${body.avatarUrl ?? ""}, ${body.avatarPublicId ?? ""},
        ${body.bgColor ?? "#4285F4"}, ${rating}, ${comment}, ${body.reviewDate ?? ""},
        ${Number(body.sortOrder ?? 0)}, ${body.isActive !== false}
      )
      RETURNING *
    `;

    revalidatePath("/");
    return NextResponse.json(
      { review: mapReviewRow(rows[0]) },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to create review.",
      },
      { status: 500 }
    );
  }
}
