import { config } from "dotenv";
import path from "node:path";

config({ path: path.resolve(process.cwd(), ".env.local") });
config({ path: path.resolve(process.cwd(), ".env") });

import { getAdminCredentials, createSessionToken, verifySessionToken } from "../src/lib/auth";
import { getCloudinaryCloudName, getCloudinaryFolder, isCloudinaryConfigured, pingCloudinary } from "../src/lib/cloudinary";
import { getSql, isDatabaseConfigured } from "../src/lib/db";

async function main() {
  console.log("=== PrintKit Super Admin Integration Health Check ===\n");

  // 1. Admin Auth Check
  const auth = getAdminCredentials();
  const sampleToken = createSessionToken(auth.username);
  const verified = verifySessionToken(sampleToken);
  console.log("[1/3] Admin Authentication:");
  console.log(`  - Username configured: ${auth.username}`);
  console.log(`  - Custom password & session secret: ${auth.isUsingDefaultCredentials ? "NO (using defaults/weak secret)" : "YES (production-ready)"}`);
  console.log(`  - HMAC-SHA256 session sign/verify: ${verified?.username === auth.username ? "OK" : "FAILED"}\n`);

  // 2. Neon PostgreSQL Check
  console.log("[2/3] Neon PostgreSQL:");
  if (!isDatabaseConfigured()) {
    console.log("  - Status: NOT CONFIGURED (DATABASE_URL missing or placeholder)\n");
  } else {
    try {
      const sql = getSql();
      await sql`SELECT 1 AS ok`;
      const [cats, prods, slides, revs, settings, inqs, media] = await Promise.all([
        sql`SELECT COUNT(*)::int AS count FROM categories`,
        sql`SELECT COUNT(*)::int AS count FROM products`,
        sql`SELECT COUNT(*)::int AS count FROM carousel_slides`,
        sql`SELECT COUNT(*)::int AS count FROM google_reviews`,
        sql`SELECT COUNT(*)::int AS count FROM site_settings`,
        sql`SELECT COUNT(*)::int AS count FROM inquiries`,
        sql`SELECT COUNT(*)::int AS count FROM media_assets`,
      ]);
      console.log("  - Connection: CONNECTED");
      console.log(`  - Tables & Row Counts: categories=${cats[0]?.count}, products=${prods[0]?.count}, carousel_slides=${slides[0]?.count}, google_reviews=${revs[0]?.count}, site_settings=${settings[0]?.count}, inquiries=${inqs[0]?.count}, media_assets=${media[0]?.count}\n`);
    } catch (err) {
      console.error("  - Connection/Schema Error:", err instanceof Error ? err.message : err, "\n");
      process.exitCode = 1;
    }
  }

  // 3. Cloudinary Check
  console.log("[3/3] Cloudinary Asset Management:");
  if (!isCloudinaryConfigured()) {
    console.log("  - Status: NOT CONFIGURED\n");
  } else {
    const cloudName = getCloudinaryCloudName();
    const folder = getCloudinaryFolder();
    const ping = await pingCloudinary();
    console.log(`  - Cloud Name: ${cloudName}`);
    console.log(`  - Single Asset Folder: ${folder}/ (never root)`);
    console.log(`  - API Ping: ${ping.ok ? "CONNECTED (OK)" : `FAILED (${ping.error})`}\n`);
    if (!ping.ok) process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error("Verification failed:", err);
  process.exit(1);
});
