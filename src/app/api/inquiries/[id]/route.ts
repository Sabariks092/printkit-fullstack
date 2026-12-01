import { NextResponse, type NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { getSql, isDatabaseConfigured } from "@/lib/db";

export async function PATCH(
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
    const body = (await request.json()) as { status?: string };
    const status = ["new", "in_progress", "resolved"].includes(
      body.status ?? ""
    )
      ? body.status!
      : "new";

    const sql = getSql();
    const rows = await sql`
      UPDATE inquiries SET status = ${status} WHERE id = ${id} RETURNING *
    `;

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Inquiry not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      inquiry: {
        id: String(rows[0].id),
        status: String(rows[0].status),
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to update inquiry.",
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
    await sql`DELETE FROM inquiries WHERE id = ${id}`;
    return NextResponse.json({ deleted: true, id });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to delete inquiry.",
      },
      { status: 500 }
    );
  }
}
