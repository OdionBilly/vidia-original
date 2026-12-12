import postgres from "postgres";
import { applySchema } from "./migrations";
import { seed } from "./seed";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const sql = postgres(url, { max: 1 });
  for (let attempt = 1; attempt <= 30; attempt += 1) {
    try {
      await sql`select 1`;
      break;
    } catch (error) {
      if (attempt === 30) throw error;
      await new Promise((resolveDelay) => setTimeout(resolveDelay, 1000));
    }
  }
  await applySchema(sql);
  await sql.end();
  await seed();
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
