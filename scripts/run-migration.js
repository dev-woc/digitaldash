const fs = require('fs');
const path = require('path');
const { neon } = require('@neondatabase/serverless');

function loadEnvLocal() {
  const envPath = path.join(__dirname, '..', '.env.local');
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split('\n')) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) {
      let v = m[2];
      if (v.startsWith('"') && v.endsWith('"')) v = v.slice(1, -1);
      process.env[m[1]] = v;
    }
  }
}

async function main() {
  loadEnvLocal();
  const sql = neon(process.env.DATABASE_URL);
  const migration = fs.readFileSync(path.join(__dirname, '..', 'db/migrations/001_create_posts.sql'), 'utf8');
  const statements = migration.split(';').map(s => s.trim()).filter(Boolean);
  for (const stmt of statements) {
    await sql.query(stmt);
  }
  console.log('migration applied ok');
}

main().catch((e) => { console.error('MIGRATION FAILED:', e.message); process.exit(1); });
