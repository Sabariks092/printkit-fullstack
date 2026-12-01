import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { isDatabaseConfigured, seedDatabase } from "@/lib/db";

export async function POST(request: Request) {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Neon DATABASE_URL is not configured yet. Add DATABASE_URL to .env.local and restart the server.",
      },
      { status: 503 }
    );
  }

  try {
    let overwrite = false;
    try {
      const body = (await request.json()) as { overwrite?: boolean };
      overwrite = Boolean(body.overwrite);
    } catch {
      // Optional JSON body
    }

    const summary = await seedDatabase({ overwrite });
    revalidatePath("/");
    return NextResponse.json({
      success: true,
      message: "Neon tables initialized and storefront defaults seeded.",
      summary,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to initialize and seed database.",
      },
      { status: 500 }
    );
  }
}
