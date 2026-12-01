import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { deleteFromCloudinary } from "@/lib/cloudinary";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import { mapSlideRow } from "@/lib/storefront";
import type { CarouselSlide } from "@/types/cms";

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
    const body = (await request.json()) as Partial<CarouselSlide>;
    const badgesJson = JSON.stringify(body.badges ?? []);
    const featuresJson = JSON.stringify(body.features ?? []);

    const sql = getSql();
    const rows = await sql`
      UPDATE carousel_slides SET
        category_tag = ${body.categoryTag ?? ""},
        title_white = ${body.titleWhite?.trim() ?? ""},
        title_red = ${body.titleRed ?? ""},
        description = ${body.description ?? ""},
        primary_cta = ${body.primaryCta ?? "Explore Products"},
        secondary_cta = ${body.secondaryCta ?? "Contact Us"},
        primary_cta_link = ${body.primaryCtaLink ?? "#products"},
        secondary_cta_link = ${body.secondaryCtaLink ?? "#contact"},
        starting_price = ${body.startingPrice ?? ""},
        turnaround = ${body.turnaround ?? ""},
        spec_code = ${body.specCode ?? ""},
        image_desktop_url = ${body.imageDesktopUrl ?? ""},
        image_desktop_public_id = ${body.imageDesktopPublicId ?? ""},
        image_tablet_url = ${body.imageTabletUrl ?? ""},
        image_tablet_public_id = ${body.imageTabletPublicId ?? ""},
        image_mobile_url = ${body.imageMobileUrl ?? ""},
        image_mobile_public_id = ${body.imageMobilePublicId ?? ""},
        badges = ${badgesJson}::jsonb,
        features = ${featuresJson}::jsonb,
        sort_order = ${Number(body.sortOrder ?? 0)},
        is_active = ${body.isActive !== false},
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;

    if (rows.length === 0) {
      return NextResponse.json({ error: "Slide not found." }, { status: 404 });
    }

    revalidatePath("/");
    return NextResponse.json({ slide: mapSlideRow(rows[0]) });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update slide." },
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
      DELETE FROM carousel_slides
      WHERE id = ${id}
      RETURNING image_desktop_public_id, image_tablet_public_id, image_mobile_public_id
    `;

    if (rows.length === 0) {
      return NextResponse.json({ error: "Slide not found." }, { status: 404 });
    }

    const publicIds = [
      String(rows[0]?.image_desktop_public_id ?? ""),
      String(rows[0]?.image_tablet_public_id ?? ""),
      String(rows[0]?.image_mobile_public_id ?? ""),
    ].filter(Boolean);

    await Promise.all(
      publicIds.map((pid) => deleteFromCloudinary(pid).catch(() => {}))
    );

    revalidatePath("/");
    return NextResponse.json({ success: true, id });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete slide." },
      { status: 500 }
    );
  }
}
