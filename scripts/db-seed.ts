import { config } from "dotenv";
import path from "node:path";

config({ path: path.resolve(process.cwd(), ".env.local") });
config({ path: path.resolve(process.cwd(), ".env") });

import { isDatabaseConfigured, seedDatabase } from "../src/lib/db";

async function main() {
  if (!isDatabaseConfigured()) {
    console.error(
      "Error: DATABASE_URL is not configured. Copy .env.example to .env.local and add your Neon PostgreSQL connection string."
    );
    process.exit(1);
  }

  const overwrite = process.argv.includes("--overwrite");
  console.log(
    `Seeding PrintKit Neon database (overwrite=${overwrite})...`
  );
  const summary = await seedDatabase({ overwrite });
  console.log("Seed completed successfully:", summary);
}

main().catch((err) => {
  console.error("Database seeding failed:", err);
  process.exit(1);
});
