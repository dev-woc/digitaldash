import { neon } from "@neondatabase/serverless";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}
const sql = neon(url);
const file = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "lib", "seed-data.json");
const items = JSON.parse(await readFile(file, "utf8"));
for (const p of items) {
  await sql.query(
    "insert into posts (type, title, url, embed_provider, body, tags) values ($1, $2, $3, $4, $5, $6)",
    [p.type, p.title, p.url, p.embed_provider, p.body, p.tags],
  );
}
console.log(`seeded ${items.length} posts`);
