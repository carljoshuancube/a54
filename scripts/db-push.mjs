// Runs during `npm run build`: when a database is connected (DATABASE_URL set), create or update
// its tables from prisma/schema.prisma. Without a database it does nothing and the app uses seed data.
import { execSync } from "node:child_process";

if (!process.env.DATABASE_URL) {
  console.log("[db-push] No DATABASE_URL — skipping (seed data mode).");
} else {
  console.log("[db-push] Syncing database tables with prisma/schema.prisma…");
  execSync("npx prisma db push --skip-generate", { stdio: "inherit" });
  // One-time content loads (each runs once, recorded in SeedLog)
  execSync("node scripts/seed-series.mjs", { stdio: "inherit" });
}
