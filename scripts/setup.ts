import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import postgres from "postgres";
import { seed } from "./seed";

async function applySchema(sql: ReturnType<typeof postgres>) {
  const ddl = readFileSync(resolve(process.cwd(), "drizzle/0001_init.sql"), "utf8");
  const statements = ddl
    .split(/;\s*\n/)
    .map((statement) => statement.trim())
    .filter(Boolean);
  for (const statement of statements) {
    await sql.unsafe(statement);
  }
}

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
