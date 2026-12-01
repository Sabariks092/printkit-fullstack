import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_PRODUCTS } from "@/data/defaults";
import { requireAdminSession } from "@/lib/auth";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import { mapProductRow } from "@/lib/storefront";
import type { ProductItem } from "@/types/cms";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET(request: NextRequest) {
  const includeInactive =
    request.nextUrl.searchParams.get("includeInactive") === "true";

  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      products: DEFAULT_PRODUCTS,
      source: "defaults",
    });
  }

  try {
    const sql = getSql();
    const rows = includeInactive
      ? await sql`SELECT * FROM products ORDER BY sort_order ASC, created_at ASC`
      : await sql`SELECT * FROM products WHERE is_active = TRUE ORDER BY sort_order ASC, created_at ASC`;

    return NextResponse.json({
      products: rows.map(mapProductRow),
      source: "database",
    });
  } catch {
    return NextResponse.json({
      products: DEFAULT_PRODUCTS,
      source: "defaults",
    });
  }
}

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Neon DATABASE_URL is not configured. Add DATABASE_URL to .env.local to save products.",
      },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as Partial<ProductItem>;
    const name = body.name?.trim();
    const category = body.category?.trim();

    if (!name || !category) {
      return NextResponse.json(
        { error: "Product name and category are required." },
        { status: 400 }
      );
    }

    const id = body.id?.trim() ? slugify(body.id) : slugify(name);
    if (!id) {
      return NextResponse.json(
        { error: "Could not derive a valid product slug ID." },
        { status: 400 }
      );
    }

    const sql = getSql();
    const rows = await sql`
      INSERT INTO products (
        id, name, category, type, card_type, description,
        image_url, image_public_id, attributes, pricing,
        contact_message, pricing_note, sort_order, is_active
      )
      VALUES (
        ${id},
        ${name},
        ${category},
        ${body.type === "contact" ? "contact" : "configurable"},
        ${Number(body.cardType ?? 2)},
        ${body.description ?? ""},
        ${body.imageUrl ?? ""},
        ${body.imagePublicId ?? ""},
        ${JSON.stringify(body.attributes ?? [])}::jsonb,
        ${JSON.stringify(body.pricing ?? [])}::jsonb,
        ${body.contactMessage ?? ""},
        ${body.pricingNote ?? ""},
        ${Number(body.sortOrder ?? 0)},
        ${body.isActive !== false}
      )
      RETURNING *
    `;

    revalidatePath("/");
    return NextResponse.json(
      { product: mapProductRow(rows[0]) },
      { status: 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create product.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
