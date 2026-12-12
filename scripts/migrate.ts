import postgres from "postgres";
import { applyMigrations } from "./migrations";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const sql = postgres(url, { max: 1 });

  try {
    for (let attempt = 1; attempt <= 30; attempt += 1) {
      try {
        await sql`select 1`;
        break;
      } catch (error) {
        if (attempt === 30) throw error;
        await new Promise((resolveDelay) => setTimeout(resolveDelay, 1000));
      }
    }
    await applyMigrations(sql);
  } finally {
    await sql.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
