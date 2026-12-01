import { config } from "dotenv";
import path from "node:path";

config({ path: path.resolve(process.cwd(), ".env.local") });
config({ path: path.resolve(process.cwd(), ".env") });

import { ensureDatabaseSchema, isDatabaseConfigured } from "../src/lib/db";

async function main() {
  if (!isDatabaseConfigured()) {
    console.error(
      "Error: DATABASE_URL is not configured. Copy .env.example to .env.local and add your Neon PostgreSQL connection string."
    );
    process.exit(1);
  }

  console.log("Initializing PrintKit Neon PostgreSQL tables...");
  await ensureDatabaseSchema();
  console.log("Done! All tables created/verified.");
}

main().catch((err) => {
  console.error("Database initialization failed:", err);
  process.exit(1);
});
