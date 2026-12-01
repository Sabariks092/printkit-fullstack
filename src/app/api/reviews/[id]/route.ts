import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { deleteFromCloudinary } from "@/lib/cloudinary";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import { mapReviewRow } from "@/lib/storefront";
import type { GoogleReviewItem } from "@/types/cms";

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Neon DATABASE_URL is not configured yet." },
      { status: 503 }
    );
  }

  try {
    const { id } = await context.params;
    const body = (await request.json()) as Partial<GoogleReviewItem>;
    const rating = Math.min(5, Math.max(1, Number(body.rating ?? 5)));

    const sql = getSql();
    const rows = await sql`
      UPDATE google_reviews SET
        name = ${body.name?.trim() ?? ""},
        initials = ${body.initials?.trim() ?? "PK"},
        avatar_url = ${body.avatarUrl ?? ""},
        avatar_public_id = ${body.avatarPublicId ?? ""},
        bg_color = ${body.bgColor ?? "#4285F4"},
        rating = ${rating},
        comment = ${body.comment?.trim() ?? ""},
        review_date = ${body.reviewDate ?? ""},
        sort_order = ${Number(body.sortOrder ?? 0)},
        is_active = ${body.isActive !== false},
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;

    if (rows.length === 0) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }

    revalidatePath("/");
    return NextResponse.json({ review: mapReviewRow(rows[0]) });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to update review.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Neon DATABASE_URL is not configured yet." },
      { status: 503 }
    );
  }

  try {
    const { id } = await context.params;
    const sql = getSql();
    const rows = await sql`
      DELETE FROM google_reviews WHERE id = ${id} RETURNING avatar_public_id
    `;

    if (rows.length === 0) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }

    const publicId = String(rows[0]?.avatar_public_id ?? "");
    if (publicId) {
      await deleteFromCloudinary(publicId).catch(() => {});
    }

    revalidatePath("/");
    return NextResponse.json({ deleted: true, id });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to delete review.",
      },
      { status: 500 }
    );
  }
}
