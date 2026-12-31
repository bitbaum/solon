/**
 * Drizzle Kit config. Schema lives in src/lib/db/schema.ts (the governance
 * tables) and src/lib/db/places-schema.ts (Places); generated SQL in
 * ./drizzle (the deploy pipeline's apply-schema.sh probes exactly that path).
 *
 * dbCredentials are only needed by db:migrate / db:push / studio — `db:generate`
 * is offline. Env files are loaded with Node's own loader (no dotenv dep).
 */
import { defineConfig } from "drizzle-kit";

for (const f of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(f);
  } catch {
    // file absent (CI) — DATABASE_URL comes from the environment
  }
}

export default defineConfig({
  schema: [
    "./src/lib/db/schema.ts",
    "./src/lib/db/places-schema.ts",
    "./src/lib/db/law-schema.ts",
    "./src/lib/db/amendments-schema.ts",
    "./src/lib/db/people-schema.ts",
    "./src/lib/db/certificates-schema.ts",
    "./src/lib/db/wants-schema.ts",
    "./src/lib/db/statistics-schema.ts",
    "./src/lib/db/rate-limit-schema.ts",
    "./src/lib/db/waitlist-schema.ts",
  ],
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "postgres://unset:unset@localhost:5432/unset",
  },
});
