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

  try {
    const sql = getSql();
    await sql`DELETE FROM categories WHERE id = ${id}`;
    revalidatePath("/");
    return NextResponse.json({ deleted: true, id });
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
