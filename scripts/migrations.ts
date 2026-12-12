import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import postgres from "postgres";

async function applyFile(sql: ReturnType<typeof postgres>, file: string) {
  const directory = resolve(process.cwd(), "drizzle");
  const ddl = readFileSync(resolve(directory, file), "utf8");
  const statements = ddl
    .split(/;\s*\n/)
    .map((statement) => statement.trim())
    .filter(Boolean);
  for (const statement of statements) {
    await sql.unsafe(statement);
  }
}

export async function applySchema(sql: ReturnType<typeof postgres>) {
  await applyFile(sql, "0001_init.sql");
  await applyMigrations(sql);
}

export async function applyMigrations(sql: ReturnType<typeof postgres>) {
  const directory = resolve(process.cwd(), "drizzle");
  const files = readdirSync(directory)
    .filter((file) => /^\d+_.+\.sql$/.test(file) && file !== "0001_init.sql")
    .sort();
  for (const file of files) {
    await applyFile(sql, file);
  }
}
