import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { deleteFromCloudinary } from "@/lib/cloudinary";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import { mapProductRow } from "@/lib/storefront";
import type { ProductItem } from "@/types/cms";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database not configured." },
      { status: 503 }
    );
  }

  try {
    const sql = getSql();
    const rows = await sql`SELECT * FROM products WHERE id = ${id} LIMIT 1`;
    if (rows.length === 0) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    return NextResponse.json({ product: mapProductRow(rows[0]) });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load product." },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Neon DATABASE_URL is not configured." },
      { status: 503 }
    );
  }

  const { id } = await context.params;

  try {
    const body = (await request.json()) as Partial<ProductItem>;
    const sql = getSql();

    const existing = await sql`SELECT * FROM products WHERE id = ${id} LIMIT 1`;
    if (existing.length === 0) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const prev = mapProductRow(existing[0]);

    const rows = await sql`
      UPDATE products
      SET
        name = ${body.name?.trim() ?? prev.name},
        category = ${body.category?.trim() ?? prev.category},
        type = ${body.type ?? prev.type},
        card_type = ${Number(body.cardType ?? prev.cardType ?? 2)},
        description = ${body.description ?? prev.description ?? ""},
        image_url = ${body.imageUrl ?? prev.imageUrl ?? ""},
        image_public_id = ${body.imagePublicId ?? prev.imagePublicId ?? ""},
        attributes = ${JSON.stringify(body.attributes ?? prev.attributes ?? [])}::jsonb,
        pricing = ${JSON.stringify(body.pricing ?? prev.pricing ?? [])}::jsonb,
        contact_message = ${body.contactMessage ?? prev.contactMessage ?? ""},
        pricing_note = ${body.pricingNote ?? prev.pricingNote ?? ""},
        sort_order = ${Number(body.sortOrder ?? prev.sortOrder ?? 0)},
        is_active = ${body.isActive ?? prev.isActive ?? true},
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;

    revalidatePath("/");
    return NextResponse.json({ product: mapProductRow(rows[0]) });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update product." },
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
      { error: "Neon DATABASE_URL is not configured." },
      { status: 503 }
    );
  }

  const { id } = await context.params;

  try {
    const sql = getSql();
    const deleted = await sql`
      DELETE FROM products WHERE id = ${id} RETURNING image_public_id
    `;

    if (deleted.length === 0) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const publicId = String(deleted[0]?.image_public_id ?? "");
    if (publicId) {
      await deleteFromCloudinary(publicId).catch(() => {});
    }

    revalidatePath("/");
    return NextResponse.json({ deleted: true, id });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete product." },
      { status: 500 }
    );
  }
}
