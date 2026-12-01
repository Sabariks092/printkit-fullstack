import { NextResponse } from "next/server";
import { getAdminCredentials, requireAdminSession } from "@/lib/auth";
import {
  getCloudinaryCloudName,
  getCloudinaryFolder,
  isCloudinaryConfigured,
  pingCloudinary,
} from "@/lib/cloudinary";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import {
  DEFAULT_CAROUSEL_SLIDES,
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS,
  DEFAULT_REVIEWS,
} from "@/data/defaults";

export async function GET() {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  const dbConfigured = isDatabaseConfigured();
  const cloudinaryConfigured = isCloudinaryConfigured();
  const { isUsingDefaultCredentials } = getAdminCredentials();

  let dbConnected = false;
  let tablesInitialized = false;
  let dbError: string | null = null;
  let counts = {
    products: DEFAULT_PRODUCTS.length,
    categories: DEFAULT_CATEGORIES.length,
    carouselSlides: DEFAULT_CAROUSEL_SLIDES.length,
    reviews: DEFAULT_REVIEWS.length,
    inquiries: 0,
    mediaAssets: 0,
  };

  const [cloudinaryPing] = await Promise.all([
    cloudinaryConfigured
      ? pingCloudinary()
      : Promise.resolve({ ok: false, error: undefined }),
    (async () => {
      if (!dbConfigured) return;
      try {
        const sql = getSql();
        await sql`SELECT 1 AS ok`;
        dbConnected = true;

        try {
          const [prod, cat, slides, rev, inq, media] = await Promise.all([
            sql`SELECT COUNT(*)::int AS count FROM products`,
            sql`SELECT COUNT(*)::int AS count FROM categories`,
            sql`SELECT COUNT(*)::int AS count FROM carousel_slides`,
            sql`SELECT COUNT(*)::int AS count FROM google_reviews`,
            sql`SELECT COUNT(*)::int AS count FROM inquiries`,
            sql`SELECT COUNT(*)::int AS count FROM media_assets`,
          ]);
          tablesInitialized = true;
          counts = {
            products: Number(prod[0]?.count ?? 0),
            categories: Number(cat[0]?.count ?? 0),
            carouselSlides: Number(slides[0]?.count ?? 0),
            reviews: Number(rev[0]?.count ?? 0),
            inquiries: Number(inq[0]?.count ?? 0),
            mediaAssets: Number(media[0]?.count ?? 0),
          };
        } catch {
          tablesInitialized = false;
        }
      } catch (err) {
        dbError =
          err instanceof Error
            ? err.message
            : "Failed to connect to Neon PostgreSQL";
      }
    })(),
  ]);

  return NextResponse.json({
    database: {
      configured: dbConfigured,
      connected: dbConnected,
      tablesInitialized,
      error: dbError,
    },
    cloudinary: {
      configured: cloudinaryConfigured,
      connected: cloudinaryPing.ok,
      cloudName: getCloudinaryCloudName(),
      folder: getCloudinaryFolder(),
      error: cloudinaryPing.ok ? null : (cloudinaryPing.error ?? null),
    },
    auth: {
      isUsingDefaultCredentials,
    },
    counts,
  });
}
