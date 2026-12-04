import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_CATEGORIES } from "@/data/defaults";
import { requireAdminSession } from "@/lib/auth";
import { getSql, isDatabaseConfigured } from "@/lib/db";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      categories: DEFAULT_CATEGORIES,
      source: "defaults",
    });
  }

  try {
    const sql = getSql();
    const rows =
      await sql`SELECT * FROM categories ORDER BY sort_order ASC, name ASC`;
    return NextResponse.json({
      categories: rows.map((r) => ({
        id: String(r.id),
        name: String(r.name),
        sortOrder: Number(r.sort_order ?? 0),
        isActive: r.is_active !== false,
      })),
      source: "database",
    });
  } catch {
    return NextResponse.json({
      categories: DEFAULT_CATEGORIES,
      source: "defaults",
    });
  }
}

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Neon DATABASE_URL is not configured." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as {
      id?: string;
      name?: string;
      sortOrder?: number;
      isActive?: boolean;
    };
    const name = body.name?.trim();
    if (!name) {
      return NextResponse.json(
        { error: "Category name is required." },
        { status: 400 }
      );
    }

    const id = body.id?.trim() ? slugify(body.id) : slugify(name);
    const sql = getSql();
    const rows = await sql`
      INSERT INTO categories (id, name, sort_order, is_active)
      VALUES (${id}, ${name}, ${Number(body.sortOrder ?? 0)}, ${body.isActive !== false})
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        sort_order = EXCLUDED.sort_order,
        is_active = EXCLUDED.is_active,
        updated_at = NOW()
      RETURNING *
    `;

    revalidatePath("/");
    return NextResponse.json(
      {
        category: {
          id: String(rows[0].id),
          name: String(rows[0].name),
          sortOrder: Number(rows[0].sort_order ?? 0),
          isActive: rows[0].is_active !== false,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to save category.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Neon DATABASE_URL is not configured." },
      { status: 503 }
    );
  }

  const id = request.nextUrl.searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json(
      { error: "Category id query parameter is required." },
      { status: 400 }
    );
  }

  // Products store their category by name. If any still use this category the
  // caller must say what happens to them: ?moveTo=<category id> or ?deleteProducts=true.
  const moveToId = request.nextUrl.searchParams.get("moveTo")?.trim() || "";
  const deleteProducts =
    request.nextUrl.searchParams.get("deleteProducts") === "true";

  try {
    const sql = getSql();

    const catRows = await sql`SELECT id, name FROM categories WHERE id = ${id}`;
    if (catRows.length === 0) {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }
    const categoryName = String(catRows[0].name);

    const productRows = await sql`
      SELECT id, name FROM products WHERE category = ${categoryName} ORDER BY name
    `;

    if (productRows.length > 0 && !moveToId && !deleteProducts) {
      return NextResponse.json(
        {
          error: `"${categoryName}" still has ${productRows.length} product(s). Choose to move or delete them.`,
          productCount: productRows.length,
          products: productRows.map((p) => ({ id: String(p.id), name: String(p.name) })),
        },
        { status: 409 }
      );
    }

    let moved = 0;
    let removed = 0;

    if (productRows.length > 0 && moveToId) {
      if (moveToId === id) {
        return NextResponse.json(
          { error: "Pick a different category to move the products into." },
          { status: 400 }
        );
      }
      const target = await sql`SELECT name FROM categories WHERE id = ${moveToId}`;
      if (target.length === 0) {
        return NextResponse.json(
          { error: "The category to move products into was not found." },
          { status: 400 }
        );
      }
      const targetName = String(target[0].name);
      await sql.transaction([
        sql`UPDATE products SET category = ${targetName}, updated_at = NOW() WHERE category = ${categoryName}`,
        sql`DELETE FROM categories WHERE id = ${id}`,
      ]);
      moved = productRows.length;
    } else if (productRows.length > 0 && deleteProducts) {
      await sql.transaction([
        sql`DELETE FROM products WHERE category = ${categoryName}`,
        sql`DELETE FROM categories WHERE id = ${id}`,
      ]);
      removed = productRows.length;
    } else {
      await sql`DELETE FROM categories WHERE id = ${id}`;
    }

    revalidatePath("/");
    return NextResponse.json({ deleted: true, id, moved, removedProducts: removed });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to delete category.",
      },
      { status: 500 }
    );
  }
}
