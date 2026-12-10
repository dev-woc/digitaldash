import { neon } from "@neondatabase/serverless";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}
const sql = neon(url);
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "db", "migrations");
const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();
for (const f of files) {
  console.log(`applying ${f}`);
  const text = await readFile(path.join(dir, f), "utf8");
  // The HTTP driver runs one statement per call.
  for (const stmt of text.split(/;\s*(?:\n|$)/).map((s) => s.trim()).filter(Boolean)) {
    await sql.query(stmt);
  }
}
console.log("done");
