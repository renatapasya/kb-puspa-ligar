import pg from "pg";
import { readdir, readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

if (!process.env.DATABASE_URL) throw new Error("Isi DATABASE_URL dengan koneksi PostgreSQL Supabase session pooler.");
const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL.includes("localhost") || process.env.DATABASE_URL.includes("127.0.0.1") ? false : { rejectUnauthorized: true },
});
await client.connect();
let locked = false;
try {
  await client.query("select pg_advisory_lock(1726002)");
  locked = true;
  await client.query("create schema if not exists app_private");
  await client.query("revoke all on schema app_private from public,anon,authenticated");
  await client.query("create table if not exists app_private.migration_log (name text primary key, checksum text not null, applied_at timestamptz not null default now())");
  await client.query("alter table app_private.migration_log enable row level security");
  const directory = fileURLToPath(new URL("../supabase/migrations/", import.meta.url));
  const files = (await readdir(directory)).filter(name => name.endsWith(".sql")).sort();
  for (const file of files) {
    const source = await readFile(directory + "/" + file, "utf8");
    const checksum = createHash("sha256").update(source).digest("hex");
    const previous = await client.query("select checksum from app_private.migration_log where name=$1", [file]);
    if (previous.rows.length) {
      if (previous.rows[0].checksum !== checksum) throw new Error("Migrasi yang sudah diterapkan berubah: " + file);
      process.stdout.write(file + " sudah diterapkan.\n");
      continue;
    }
    const sql = source.replace(/^begin;\s*/i, "").replace(/commit;\s*$/i, "");
    await client.query("begin");
    try {
      await client.query(sql);
      await client.query("insert into app_private.migration_log(name,checksum) values($1,$2)", [file, checksum]);
      await client.query("commit");
      process.stdout.write(file + " berhasil.\n");
    } catch {
      await client.query("rollback");
      throw new Error("Migrasi gagal pada " + file + ". Periksa koneksi, izin, dan struktur proyek Supabase.");
    }
  }
} finally {
  if (locked) await client.query("select pg_advisory_unlock(1726002)");
  await client.end();
}
