import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { getSql, isDatabaseConfigured } from "@/lib/db";

export async function GET() {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ inquiries: [], source: "defaults" });
  }

  try {
    const sql = getSql();
    const rows =
      await sql`SELECT * FROM inquiries ORDER BY created_at DESC LIMIT 200`;
    return NextResponse.json({
      inquiries: rows.map((r) => ({
        id: String(r.id),
        name: String(r.name),
        email: String(r.email),
        phone: String(r.phone),
        product: String(r.product ?? ""),
        quantity: String(r.quantity ?? ""),
        message: String(r.message ?? ""),
        status: String(r.status ?? "new"),
        createdAt: String(r.created_at),
      })),
      source: "database",
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to load inquiries.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      product?: string;
      quantity?: string;
      message?: string;
    };

    const name = body.name?.trim();
    const email = body.email?.trim();
    const phone = body.phone?.trim();

    if (!name || !email || !phone) {
      return NextResponse.json(
        { error: "Name, email, and phone are required." },
        { status: 400 }
      );
    }

    const id = `inq-${crypto.randomUUID().slice(0, 10)}`;

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        {
          inquiry: {
            id,
            name,
            email,
            phone,
            product: body.product ?? "",
            quantity: body.quantity ?? "",
            message: body.message ?? "",
            status: "new",
            createdAt: new Date().toISOString(),
          },
          stored: false,
        },
        { status: 201 }
      );
    }

    const sql = getSql();
    const rows = await sql`
      INSERT INTO inquiries (id, name, email, phone, product, quantity, message, status)
      VALUES (
        ${id}, ${name}, ${email}, ${phone},
        ${body.product ?? ""}, ${body.quantity ?? ""}, ${body.message ?? ""}, 'new'
      )
      RETURNING *
    `;

    return NextResponse.json(
      {
        inquiry: {
          id: String(rows[0].id),
          name: String(rows[0].name),
          email: String(rows[0].email),
          phone: String(rows[0].phone),
          product: String(rows[0].product ?? ""),
          quantity: String(rows[0].quantity ?? ""),
          message: String(rows[0].message ?? ""),
          status: String(rows[0].status ?? "new"),
          createdAt: String(rows[0].created_at),
        },
        stored: true,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to submit inquiry.",
      },
      { status: 500 }
    );
  }
}
