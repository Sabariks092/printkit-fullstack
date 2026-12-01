import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import {
  deleteFromCloudinary,
  getCloudinaryFolder,
  isCloudinaryConfigured,
  listCloudinaryFolder,
  uploadBufferToCloudinary,
} from "@/lib/cloudinary";
import { getSql, isDatabaseConfigured } from "@/lib/db";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export async function GET() {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  const folder = getCloudinaryFolder();
  const cloudinaryConfigured = isCloudinaryConfigured();

  // Prefer live Cloudinary folder listing so all assets inside the single folder stay in sync
  if (cloudinaryConfigured) {
    try {
      const cloudAssets = await listCloudinaryFolder();
      return NextResponse.json({
        assets: cloudAssets.map((a) => ({
          id: a.publicId,
          ...a,
          folder,
          altText: "",
        })),
        folder,
        cloudinaryConfigured: true,
        source: "cloudinary",
      });
    } catch {
      // Fall back to Neon media_assets table if Cloudinary list fails
    }
  }

  if (isDatabaseConfigured()) {
    try {
      const sql = getSql();
      const rows =
        await sql`SELECT * FROM media_assets WHERE folder = ${folder} ORDER BY created_at DESC LIMIT 200`;

      return NextResponse.json({
        assets: rows.map((r) => ({
          id: String(r.id),
          publicId: String(r.public_id),
          url: String(r.url),
          folder: String(r.folder),
          format: String(r.format ?? ""),
          width: Number(r.width ?? 0),
          height: Number(r.height ?? 0),
          bytes: Number(r.bytes ?? 0),
          altText: String(r.alt_text ?? ""),
          createdAt: String(r.created_at),
        })),
        folder,
        cloudinaryConfigured,
        source: "database",
      });
    } catch {
      // Fall through if table isn't initialized
    }
  }

  return NextResponse.json({
    assets: [],
    folder,
    cloudinaryConfigured,
    source: "none",
  });
}

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      {
        error:
          "Cloudinary credentials are not configured yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to .env.",
      },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const altText = String(formData.get("altText") ?? "").trim();

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Image file is required in 'file' form field." },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only image files (PNG, JPG, WebP, SVG, AVIF) are supported." },
        { status: 400 }
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "Image exceeds the 10 MB maximum upload size." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Every upload goes directly into the single configured Cloudinary folder (never root)
    const uploaded = await uploadBufferToCloudinary(buffer);
    const id = `asset-${crypto.randomUUID().slice(0, 10)}`;

    if (isDatabaseConfigured()) {
      try {
        const sql = getSql();
        await sql`
          INSERT INTO media_assets (id, public_id, url, folder, format, width, height, bytes, alt_text)
          VALUES (
            ${id}, ${uploaded.publicId}, ${uploaded.url}, ${uploaded.folder},
            ${uploaded.format}, ${uploaded.width}, ${uploaded.height}, ${uploaded.bytes}, ${altText}
          )
          ON CONFLICT (public_id) DO UPDATE SET
            url = EXCLUDED.url,
            folder = EXCLUDED.folder,
            format = EXCLUDED.format,
            width = EXCLUDED.width,
            height = EXCLUDED.height,
            bytes = EXCLUDED.bytes,
            alt_text = EXCLUDED.alt_text
        `;
      } catch {
        // Upload succeeded on Cloudinary even if DB insert fails
      }
    }

    return NextResponse.json(
      {
        asset: {
          id,
          ...uploaded,
          altText,
          createdAt: new Date().toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to upload image to Cloudinary.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  const publicId = request.nextUrl.searchParams.get("publicId")?.trim();
  if (!publicId) {
    return NextResponse.json(
      { error: "publicId query parameter is required." },
      { status: 400 }
    );
  }

  try {
    if (isCloudinaryConfigured()) {
      await deleteFromCloudinary(publicId);
    }

    if (isDatabaseConfigured()) {
      try {
        const sql = getSql();
        await sql`DELETE FROM media_assets WHERE public_id = ${publicId}`;
      } catch {
        // Ignore if table not initialized
      }
    }

    return NextResponse.json({ deleted: true, publicId });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to delete asset from Cloudinary.",
      },
      { status: 500 }
    );
  }
}
