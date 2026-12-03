> Arsip snapshot saat alur pendaftaran dan unggah ditambahkan. Kode aktif dapat berubah setelah snapshot ini. Gunakan src/ dan supabase/migrations/ sebagai sumber terkini; status fitur ada di docs/STATUS_IMPLEMENTASI_SRS.md.
# Kode lengkap versi pendaftaran dan unggah

Snapshot kode akhir setelah perluasan target. Path tercantum di atas setiap blok. Aset biner dan package-lock.json tidak dicetak; paket asli/dependensi tidak berubah. Nilai .env.local tidak disertakan.

## .env.example

```text
# Salin ke .env.local. Nilai rahasia hanya pada server.
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
# node -e "process.stdout.write(require('crypto').randomBytes(48).toString('hex'))"
SESSION_SECRET=
APP_URL=http://localhost:3000
RESEND_API_KEY=
# Alamat pada domain pengirim yang telah diverifikasi di Resend.
EMAIL_FROM=
# Hanya untuk skrip seed, tidak dipakai browser.
ADMIN_NAME=
ADMIN_EMAIL=
ADMIN_PHONE=
ADMIN_PASSWORD=

# Hanya untuk migrasi CLI, koneksi PostgreSQL dengan kredensial database (session pooler).
DATABASE_URL=
```

## .gitignore

```text
node_modules/
.next/
out/
.vercel/
.env*
!.env.example
*.tsbuildinfo
npm-debug.log*
.DS_Store
Thumbs.db
coverage/
```

## .nvmrc

```text
24
```

## README.md

```text
# Pembaruan target: formulir dan unggah dokumen

**Untuk proyek Tahap 1 yang sudah berjalan, mulai dari [panduan pembaruan](docs/PANDUAN_PEMBARUAN_PENDAFTARAN.md).** Cukup migrasi 004 melalui SQL Editor dan salin file pembaruan. Jangan mengulang migrasi awal atau seed Admin. Target kini mencakup pendaftaran online dan unggah, dengan hasil status, bukti PDF serta notifikasi awal; verifikasi Admin dan laporan tetap tahap berikutnya.

---

# PPDB KB Puspa Ligar — Tahap 1

Implementasi Next.js App Router + TypeScript strict, Tailwind CSS, Supabase PostgreSQL/Storage privat. Autentikasi menggunakan tabel users dan bcrypt, bukan Supabase Auth.

## Cakupan

Tahap 1 menyediakan migrasi sepuluh tabel bisnis, fungsi transaksi untuk tahap berikutnya, registrasi, login tiga peran, logout, reset password, sesi tidak aktif 15 menit, beranda informasi publik, pengaturan periode/informasi, dan pengelolaan akun internal Admin/Kepala Sekolah.

Formulir anak, unggah, verifikasi, bukti PDF, email perubahan status, laporan dan integrasi akhir belum termasuk antarmuka Tahap 1. Dashboard peran hanya menampilkan informasi yang sudah tersedia. Lihat docs/RENCANA_DAN_KEPUTUSAN.md.

## Mulai di Windows

1. Ekstrak paket ke folder baru. Di VS Code pilih File → Open Folder, pilih folder yang berisi package.json ini.
2. Pasang Node.js 24, buka Terminal → New Terminal (PowerShell).
3. Jalankan:

```powershell
node --version
npm ci
Copy-Item .env.example .env.local
node -e "process.stdout.write(require('crypto').randomBytes(48).toString('hex'))"
```

4. Buka .env.local. Isi SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SESSION_SECRET hasil perintah terakhir, DATABASE_URL, APP_URL, RESEND_API_KEY dan EMAIL_FROM. Isi ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE dan ADMIN_PASSWORD untuk akun Admin pertama. Gunakan data akun yang dikuasai tim; password minimal 8 karakter dan maksimal 72 byte UTF-8.
5. DATABASE_URL adalah koneksi PostgreSQL Supabase **session pooler**, bukan URL API. Ambil connection string proyek sendiri dan isi password database yang benar. Jangan salin kunci ke chat, kode client, atau GitHub. EMAIL_FROM memakai domain pengirim yang telah diverifikasi pada Resend. APP_URL harus sama dengan origin aplikasi; saat lokal http://localhost:3000.
6. Gunakan proyek Supabase baru/kosong untuk migrasi awal. Bila proyek sudah berisi data atau tabel bernama sama, periksa dahulu bersama tim. Jangan menghapus tabel demi menjalankan migrasi.
7. Jalankan berurutan:

```powershell
npm run db:migrate
npm run seed:admin
npm run lint
npm run typecheck
npm run test:validation
npm run test:db
npm run build
npm run dev
```

8. Buka http://localhost:3000. Masuk dengan Admin hasil seed, buka Periode & informasi, buat periode dan lengkapi tujuh bagian informasi sekolah. Buat akun Kepala Sekolah melalui Kelola akun internal.

Seed menolak membuat Admin pertama lagi jika sudah ada Admin aktif. Migrasi mencatat checksum dan melewati file yang sudah diterapkan. Jangan mengubah isi migrasi yang sudah dijalankan; buat file migrasi baru untuk perubahan selanjutnya.

Alternatif SQL Editor: jalankan tiga file supabase/migrations secara berurutan, masing-masing sekali pada proyek kosong, kemudian jalankan seed melalui terminal. Jangan mencampur metode SQL Editor dan runner migrasi pada proyek yang sama tanpa merekonsiliasi catatan migrasi.

## Pemeriksaan

Lihat docs/PENGUJIAN_TAHAP_1.md untuk hasil pengujian dan skenario manual. Test database memakai PGlite/PostgreSQL sementara di memori, tidak mengubah Supabase milik tim. Pengiriman email sungguhan dan izin layanan Supabase asli perlu diverifikasi menggunakan konfigurasi proyek tim.

## Repository

Lihat docs/PANDUAN_GITHUB.md. File rahasia .env.local tidak boleh di-commit. Untuk deployment dan modul lain, lanjutkan Tahap 2 kemudian Tahap 3 sesuai urutan yang disetujui.

## Isi dokumentasi

- docs/STRUKTUR_DAN_PERUBAHAN.md: daftar seluruh file baru/diubah.
- docs/KODE_LENGKAP_TAHAP_1.md: kode lengkap dengan path di atas setiap blok.
- docs/RENCANA_DAN_KEPUTUSAN.md: route, sesi, versi, keputusan dan konflik SDD.
- docs/PENGUJIAN_TAHAP_1.md: hasil pemeriksaan dan checklist manual.
- docs/PANDUAN_GITHUB.md: panduan commit/push ke repository yang sudah ada.
```

## eslint.config.mjs

```javascript
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  globalIgnores([".next/**", "out/**", "next-env.d.ts"]),
]);
```

## next-env.d.ts

```typescript
/// <reference types="next" />
/// <reference types="next/image-types/global" />
import "./.next/types/routes.d.ts";
import "./.next/types/root-params.d.ts";

// NOTE: This file should not be edited
// see https://nextjs.org/docs/app/api-reference/config/typescript for more information.
```

## next.config.ts

```typescript
import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ] }];
  },
};
export default nextConfig;
```

## package.json

```json
{
  "name": "ppdb-kb-puspa-ligar",
  "version": "0.2.0",
  "description": "Sistem PPDB KB Puspa Ligar",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint . --max-warnings=0",
    "typecheck": "tsc --noEmit",
    "db:migrate": "node --env-file=.env.local scripts/migrate.mjs",
    "seed:admin": "node --env-file=.env.local scripts/seed-admin.mjs",
    "test:db": "node tests/database.mjs",
    "test:validation": "node tests/validations.mjs"
  },
  "type": "module",
  "dependencies": {
    "@react-email/components": "1.0.12",
    "@react-pdf/renderer": "4.9.0",
    "@supabase/supabase-js": "2.119.2",
    "bcryptjs": "3.0.3",
    "jose": "6.2.18",
    "next": "16.4.6",
    "react": "19.3.1",
    "react-dom": "19.3.1",
    "resend": "6.39.0",
    "server-only": "0.0.1",
    "zod": "4.6.7"
  },
  "devDependencies": {
    "@electric-sql/pglite": "0.6.0",
    "@tailwindcss/postcss": "4.3.5",
    "@types/node": "26.6.6",
    "@types/react": "19.3.0",
    "@types/react-dom": "19.3.0",
    "eslint": "9.39.5",
    "eslint-config-next": "16.4.6",
    "pg": "8.23.1",
    "tailwindcss": "4.3.5",
    "typescript": "6.0.3"
  },
  "private": true,
  "engines": {
    "node": ">=24 <25"
  }
}
```

## postcss.config.mjs

```javascript
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
```

## scripts/generate-demo.mjs

```javascript
// Fixture presentasi fiktif; jangan dipakai sebagai dokumen pendaftaran asli.
import React from 'react';
import { Document, Page, Text, renderToBuffer } from '@react-pdf/renderer';
import { mkdir, writeFile } from 'node:fs/promises';
const dir=new URL('../docs/berkas-uji/',import.meta.url);await mkdir(dir,{recursive:true});
for(const [file,label]of [['kartu-keluarga-uji.pdf','Kartu Keluarga'],['akta-kelahiran-uji.pdf','Akta Kelahiran']]) {
 const content=React.createElement(Document,null,React.createElement(Page,{size:'A4',style:{padding:45,fontFamily:'Helvetica'}},
 React.createElement(Text,{style:{fontSize:20,marginBottom:25}},'DOKUMEN UJI - BUKAN DOKUMEN RESMI'),
 React.createElement(Text,{style:{fontSize:13}},'Contoh teknis unggahan '+label+' untuk demo PPDB KB Puspa Ligar.'),
 React.createElement(Text,{style:{fontSize:12,marginTop:20}},'Seluruh identitas dalam demo harus fiktif. Berkas ini tidak menyatakan identitas, hubungan keluarga, atau kelahiran seseorang.')));
 await writeFile(new URL(file,dir),await renderToBuffer(content));
}
process.stdout.write('Dua PDF uji dibuat pada docs/berkas-uji.\n');
```

## scripts/migrate.mjs

```javascript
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
```

## scripts/seed-admin.mjs

```javascript
import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";
import { registerSchema } from "../src/lib/validations/auth.ts";

const required = ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "ADMIN_NAME", "ADMIN_EMAIL", "ADMIN_PHONE", "ADMIN_PASSWORD"];
for (const key of required) if (!process.env[key]) throw new Error("Variabel " + key + " wajib diisi di .env.local.");
const input = registerSchema.parse({
  nama_lengkap: process.env.ADMIN_NAME, email: process.env.ADMIN_EMAIL,
  no_hp: process.env.ADMIN_PHONE, password: process.env.ADMIN_PASSWORD, confirmation: process.env.ADMIN_PASSWORD,
});
if (Buffer.byteLength(input.password, "utf8") > 72) throw new Error("Kata sandi maksimal 72 byte UTF-8.");
const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const existing = await db.from("users").select("id_user", { count: "exact", head: true }).eq("peran", "admin").eq("status_akun", "aktif");
if (existing.error) throw new Error("Basis data belum siap. Jalankan seluruh migrasi terlebih dahulu.");
if (existing.count) throw new Error("Admin aktif sudah tersedia. Gunakan menu Kelola Akun untuk menambah petugas.");
const { error } = await db.from("users").insert({
  nama_lengkap: input.nama_lengkap, email: input.email, no_hp: input.no_hp,
  password: await bcrypt.hash(input.password, 12), peran: "admin", status_akun: "aktif",
});
if (error) throw new Error(error.code === "23505" ? "Email sudah dipakai. Pilih email Admin yang berbeda." : "Admin belum berhasil dibuat.");
process.stdout.write("Admin pertama berhasil dibuat. Hapus ADMIN_PASSWORD dari .env.local setelah selesai.\n");
```

## src/actions/auth.ts

```typescript
"use server";
import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { database } from "@/lib/supabase";
import { createSession, endSession } from "@/lib/session";
import { consumeLimit, requestAddress } from "@/lib/security";
import { registerSchema, loginSchema, forgotSchema, resetSchema } from "@/lib/validations/auth";
import { DASHBOARD_BY_ROLE } from "@/lib/session-token";
import { roles, type ActionResult, type UserRole } from "@/types/domain";
import { sendResetEmail } from "@/services/reset-email";

const genericReset = "Jika email terdaftar dan akun aktif, tautan pengaturan ulang akan dikirim. Periksa kotak masuk atau folder spam.";
function withinBcryptLimit(password: string) { return Buffer.byteLength(password, "utf8") <= 72; }

export async function registerAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const parsed = registerSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { fields: parsed.error.flatten().fieldErrors, message: "Periksa kembali isian akun." };
  if (!withinBcryptLimit(parsed.data.password)) return { fields: { password: ["Kata sandi maksimal 72 byte UTF-8."] } };
  try {
    if (!await consumeLimit("register", await requestAddress(), 10, 900)) return { message: "Terlalu banyak percobaan. Coba lagi dalam 15 menit." };
    const { nama_lengkap, email, no_hp, password } = parsed.data;
    const { error } = await database().from("users").insert({
      nama_lengkap, email, no_hp, password: await bcrypt.hash(password, 12), peran: "orang_tua",
    });
    if (error) return { message: error.code === "23505" ? "Email sudah terdaftar. Gunakan email lain atau masuk." : "Akun belum dapat disimpan. Coba kembali." };
  } catch { return { message: "Layanan belum tersedia. Isian tetap dapat diperbaiki dan dikirim ulang." }; }
  redirect("/login?terdaftar=1");
}
export async function loginAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { fields: parsed.error.flatten().fieldErrors, message: "Periksa email dan kata sandi." };
  let role: UserRole;
  try {
    const ip = await requestAddress();
    const [ipAllowed, accountAllowed] = await Promise.all([
      consumeLimit("login-ip", ip, 30, 900),
      consumeLimit("login-account", parsed.data.email, 8, 900),
    ]);
    if (!ipAllowed || !accountAllowed) return { message: "Terlalu banyak percobaan masuk. Coba lagi dalam 15 menit." };
    const { data: user, error } = await database().from("users")
      .select("id_user,password,peran,status_akun").eq("email", parsed.data.email).maybeSingle();
    if (error) return { message: "Layanan login belum tersedia. Coba kembali." };
    const dummy = "$2b$12$R9h/cIPz0gi.URNNX3kh2OPST9/PgBkqquzi.Ss7KIUgO2t0jWMUW";
    const match = await bcrypt.compare(parsed.data.password, user?.password || dummy);
    if (!user || !match) return { message: "Email atau kata sandi salah." };
    if (user.status_akun !== "aktif") return { message: "Akun dinonaktifkan. Hubungi Admin KB." };
    if (!roles.includes(user.peran as UserRole)) return { message: "Peran akun tidak valid." };
    role = user.peran as UserRole;
    // Cabut sesi browser sebelumnya sebelum membuat sesi baru.
    await endSession();
    await createSession(user.id_user);
  } catch { return { message: "Login belum berhasil. Periksa konfigurasi layanan dan coba kembali." }; }
  redirect(DASHBOARD_BY_ROLE[role]);
}
export async function logoutAction() {
  try { await endSession(); }
  catch { redirect("/login?alasan=gagal-keluar"); }
  redirect("/login?keluar=1");
}
export async function requestResetAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const parsed = forgotSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { fields: parsed.error.flatten().fieldErrors };
  const start = Date.now();
  try {
    const ipAllowed = await consumeLimit("reset-ip", await requestAddress(), 10, 900);
    const emailAllowed = await consumeLimit("reset-email", parsed.data.email, 3, 900);
    if (ipAllowed && emailAllowed) {
      const { data: user, error } = await database().from("users").select("id_user")
        .eq("email", parsed.data.email).eq("status_akun", "aktif").maybeSingle();
      if (!error && user) {
        const token = randomBytes(32).toString("hex");
        const tokenHash = createHash("sha256").update(token).digest("hex");
        const { error: insertError } = await database().from("password_reset_tokens").insert({
          id_user: user.id_user, token: tokenHash,
          // Keputusan tim: 60 menit, sekali pakai.
          kedaluwarsa_pada: new Date(Date.now() + 3600000).toISOString(),
        });
        if (!insertError) await sendResetEmail(parsed.data.email, token);
      }
    }
  } catch { /* Respons tetap generik, termasuk saat layanan email bermasalah. */ }
  const remaining = 1500 - (Date.now() - start);
  if (remaining > 0) await new Promise(resolve => setTimeout(resolve, remaining));
  return { ok: true, message: genericReset };
}
export async function resetPasswordAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const parsed = resetSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { fields: parsed.error.flatten().fieldErrors, message: "Periksa kata sandi dan tautan." };
  if (!withinBcryptLimit(parsed.data.password)) return { message: "Kata sandi maksimal 72 byte UTF-8." };
  try {
    if (!await consumeLimit("reset-submit", await requestAddress(), 10, 900)) return { message: "Terlalu banyak percobaan. Coba lagi nanti." };
    const { data, error } = await database().rpc("reset_password_atomic", {
      p_token: createHash("sha256").update(parsed.data.token).digest("hex"),
      p_password: await bcrypt.hash(parsed.data.password, 12),
    });
    if (error) return { message: "Kata sandi belum dapat disimpan. Coba kembali." };
    if (!data) return { message: "Tautan sudah kedaluwarsa, sudah digunakan, atau tidak valid. Minta tautan baru." };
  } catch { return { message: "Layanan belum tersedia. Coba kembali." }; }
  redirect("/login?reset=1");
}
```

## src/actions/dokumen.ts

```typescript
"use server";
import { z } from "zod";
import { requireUser } from "@/lib/session";
import { cleanupUploads } from "@/services/unggahan";
export async function discardUpload(id: string | null) {
  const user = await requireUser(["orang_tua"], id !== null);
  if (id !== null && !z.string().uuid().safeParse(id).success) return { ok: false, message: "Identitas unggahan tidak valid." };
  try { await cleanupUploads(user.id_user, id); return { ok: true, message: "Unggahan sementara yang tidak digunakan telah dibersihkan." }; }
  catch { return { ok: false, message: "Pembersihan belum berhasil. Coba kembali nanti." }; }
}
```

## src/actions/informasi.ts

```typescript
"use server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { database } from "@/lib/supabase";
import { infoSchema } from "@/lib/validations/periode";
import type { ActionResult } from "@/types/domain";
export async function informasiAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const user = await requireUser(["admin"], true);
  const parsed = infoSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { fields: parsed.error.flatten().fieldErrors };
  try {
    const { error } = await database().from("informasi_sekolah").upsert({
      ...parsed.data, diubah_oleh: user.id_user,
    }, { onConflict: "kunci" });
    if (error) return { message: "Informasi belum dapat disimpan. Coba kembali." };
  } catch { return { message: "Layanan belum tersedia. Isian dapat dikirim ulang." }; }
  revalidatePath("/"); revalidatePath("/admin/periode");
  return { ok: true, message: "Informasi berhasil disimpan." };
}
```

## src/actions/pendaftaran.ts

```typescript
"use server";
import { after } from "next/server";
import { requireUser } from "@/lib/session";
import { database } from "@/lib/supabase";
import { consumeLimit } from "@/lib/security";
import { submissionSchema } from "@/lib/validations/pendaftaran";
import { ensureEvidence } from "@/services/bukti";
import { sendRegistrationNotification } from "@/services/notifikasi";
export async function submitRegistration(input: unknown): Promise<{ ok: boolean; id?: number; message?: string }> {
  const user = await requireUser(["orang_tua"], true);
  const parsed = submissionSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message || "Periksa isian pendaftaran." };
  try {
    if (!await consumeLimit("submit-registration", String(user.id_user), 10, 900)) return { ok: false, message: "Terlalu banyak pengiriman. Coba kembali nanti." };
    const { id_periode, anak, orang_tua, unggahan, persetujuan } = parsed.data;
    const result = await database().rpc("submit_with_uploads", {
      p_actor: user.id_user, p_periode: id_periode, p_anak: anak, p_ortu: orang_tua, p_uploads: unggahan, p_setuju: persetujuan,
    });
    if (result.error) {
      const msg = result.error.message;
      return { ok: false, message: msg.includes("ditutup") ? "pendaftaran telah ditutup"
        : msg.includes("NIK") || (result.error.code === "23505" && msg.includes("nik")) ? "NIK sudah terdaftar. Periksa pendaftaran pada dashboard."
        : msg.includes("Unggahan") || msg.includes("dokumen") ? "Unggahan tidak lengkap, dipakai, atau kedaluwarsa. Kembali ke langkah 2 dan unggah ulang."
        : "Pendaftaran belum berhasil disimpan. Periksa isian atau coba kembali. Data yang sudah terkirim dapat dilihat di dashboard." };
    }
    const id = result.data as number;
    if (!Number.isSafeInteger(id) || id < 1) return { ok: false, message: "Respons belum dapat dipastikan. Periksa dashboard sebelum mengirim ulang." };
    after(async () => {
      // Kegagalan layanan tambahan tidak membatalkan transaksi pendaftaran.
      await Promise.allSettled([ensureEvidence(id), sendRegistrationNotification(id)]);
    });
    return { ok: true, id };
  } catch { return { ok: false, message: "Layanan belum tersedia atau respons terputus. Isian tetap tersedia. Periksa dashboard sebelum mengirim ulang." }; }
}
```

## src/actions/periode.ts

```typescript
"use server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { database } from "@/lib/supabase";
import { periodSchema } from "@/lib/validations/periode";
import type { ActionResult } from "@/types/domain";
export async function periodeAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const user = await requireUser(["admin"], true);
  const parsed = periodSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { fields: parsed.error.flatten().fieldErrors, message: "Periksa isian periode." };
  try {
    const { id_periode, ...value } = parsed.data;
    const query = id_periode === ""
      ? database().from("periode_pendaftaran").insert({ ...value, id_pembuat: user.id_user })
      : database().from("periode_pendaftaran").update(value).eq("id_periode", id_periode).select("id_periode");
    const { data, error } = await query;
    if (error) return { message: error.code === "23P01" ? "Periode bertumpang tindih dengan periode lain." : "Periode belum dapat disimpan." };
    if (id_periode !== "" && !data?.length) return { message: "Periode tidak ditemukan. Muat ulang halaman." };
  } catch { return { message: "Layanan belum tersedia. Isian dapat dikirim ulang." }; }
  revalidatePath("/"); revalidatePath("/admin/periode");
  return { ok: true, message: "Periode berhasil disimpan." };
}
```

## src/actions/user.ts

```typescript
"use server";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { database } from "@/lib/supabase";
import { internalUserSchema } from "@/lib/validations/auth";
import type { ActionResult } from "@/types/domain";
export async function userAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const actor = await requireUser(["admin"], true);
  const parsed = internalUserSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { fields: parsed.error.flatten().fieldErrors, message: "Periksa isian akun." };
  if (Buffer.byteLength(parsed.data.password, "utf8") > 72) return { message: "Kata sandi maksimal 72 byte UTF-8." };
  try {
    const { id_user, ...value } = parsed.data;
    const { error } = await database().rpc("save_internal_user", {
      p_actor: actor.id_user, p_target: id_user === "" ? null : id_user,
      p_data: { ...value, password: value.password ? await bcrypt.hash(value.password, 12) : "" },
    });
    if (error) return { message: error.code === "23505" ? "Email sudah dipakai akun lain."
      : error.message.includes("sendiri") ? "Akun sendiri harus tetap Admin aktif."
      : error.message.includes("terakhir") ? "Admin aktif terakhir harus dipertahankan."
      : "Perubahan akun gagal. Periksa pilihan dan coba kembali." };
  } catch { return { message: "Layanan belum tersedia. Isian dapat dikirim ulang." }; }
  revalidatePath("/admin/akun");
  return { ok: true, message: "Akun berhasil disimpan. Sesi akun yang diubah telah dicabut." };
}
```

## src/app/(auth)/atur-ulang-password/page.tsx

```tsx
import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { AuthForm } from "@/components/auth-form";
import { Alert } from "@/components/ui";

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  return <AuthShell>
    <nav className="auth-tabs" aria-label="Akun"><Link href="/login" >Masuk akun</Link><Link href="/registrasi" >Daftar baru</Link></nav>
    <h2>Buat kata sandi baru</h2><p className="muted">Gunakan minimal 8 karakter dan isi konfirmasi yang sama.</p>
    {params.terdaftar && <Alert success>Akun berhasil dibuat. Silakan masuk.</Alert>}
    {params.reset && <Alert success>Kata sandi berhasil diubah. Silakan masuk kembali.</Alert>}
    {params.keluar && <Alert success>Anda sudah keluar.</Alert>}
    {params.alasan === "sesi" && <Alert>Sesi berakhir atau belum tersedia. Silakan masuk kembali.</Alert>}
    {params.alasan === "gagal-keluar" && <Alert>Server belum dapat mencabut sesi. Periksa koneksi dan ulangi Keluar dari dashboard.</Alert>}
    <AuthForm mode="reset" />
  </AuthShell>;
}
```

## src/app/(auth)/login/page.tsx

```tsx
import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { AuthForm } from "@/components/auth-form";
import { Alert } from "@/components/ui";

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  return <AuthShell>
    <nav className="auth-tabs" aria-label="Akun"><Link href="/login" aria-current="page">Masuk akun</Link><Link href="/registrasi" >Daftar baru</Link></nav>
    <h2>Selamat datang kembali</h2><p className="muted">Masuk menggunakan email dan kata sandi akun Anda.</p>
    {params.terdaftar && <Alert success>Akun berhasil dibuat. Silakan masuk.</Alert>}
    {params.reset && <Alert success>Kata sandi berhasil diubah. Silakan masuk kembali.</Alert>}
    {params.keluar && <Alert success>Anda sudah keluar.</Alert>}
    {params.alasan === "sesi" && <Alert>Sesi berakhir atau belum tersedia. Silakan masuk kembali.</Alert>}
    {params.alasan === "gagal-keluar" && <Alert>Server belum dapat mencabut sesi. Periksa koneksi dan ulangi Keluar dari dashboard.</Alert>}
    <AuthForm mode="login" />
  </AuthShell>;
}
```

## src/app/(auth)/lupa-password/page.tsx

```tsx
import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { AuthForm } from "@/components/auth-form";
import { Alert } from "@/components/ui";

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  return <AuthShell>
    <nav className="auth-tabs" aria-label="Akun"><Link href="/login" >Masuk akun</Link><Link href="/registrasi" >Daftar baru</Link></nav>
    <h2>Lupa kata sandi</h2><p className="muted">Masukkan email untuk menerima tautan pengaturan ulang.</p>
    {params.terdaftar && <Alert success>Akun berhasil dibuat. Silakan masuk.</Alert>}
    {params.reset && <Alert success>Kata sandi berhasil diubah. Silakan masuk kembali.</Alert>}
    {params.keluar && <Alert success>Anda sudah keluar.</Alert>}
    {params.alasan === "sesi" && <Alert>Sesi berakhir atau belum tersedia. Silakan masuk kembali.</Alert>}
    {params.alasan === "gagal-keluar" && <Alert>Server belum dapat mencabut sesi. Periksa koneksi dan ulangi Keluar dari dashboard.</Alert>}
    <AuthForm mode="forgot" />
  </AuthShell>;
}
```

## src/app/(auth)/registrasi/page.tsx

```tsx
import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { AuthForm } from "@/components/auth-form";
import { Alert } from "@/components/ui";

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  return <AuthShell>
    <nav className="auth-tabs" aria-label="Akun"><Link href="/login" >Masuk akun</Link><Link href="/registrasi" aria-current="page">Daftar baru</Link></nav>
    <h2>Daftar akun orang tua</h2><p className="muted">Buat akun untuk memulai pendaftaran calon peserta didik.</p>
    {params.terdaftar && <Alert success>Akun berhasil dibuat. Silakan masuk.</Alert>}
    {params.reset && <Alert success>Kata sandi berhasil diubah. Silakan masuk kembali.</Alert>}
    {params.keluar && <Alert success>Anda sudah keluar.</Alert>}
    {params.alasan === "sesi" && <Alert>Sesi berakhir atau belum tersedia. Silakan masuk kembali.</Alert>}
    {params.alasan === "gagal-keluar" && <Alert>Server belum dapat mencabut sesi. Periksa koneksi dan ulangi Keluar dari dashboard.</Alert>}
    <AuthForm mode="register" />
  </AuthShell>;
}
```

## src/app/admin/akun/page.tsx

```tsx
import { PageLink as Link } from "@/components/page-link";
import { requireUser } from "@/lib/session";
import { database } from "@/lib/supabase";
import { Card, Alert, Badge } from "@/components/ui";
import { UserForm } from "@/components/user-form";
import type { InternalUser } from "@/types/domain";
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const actor = await requireUser(["admin"]);
  const params = await searchParams;
  const { data, error } = await database().from("users")
    .select("id_user,nama_lengkap,email,no_hp,peran,status_akun")
    .in("peran", ["admin", "kepala_sekolah"]).order("nama_lengkap");
  if (error) return <Alert>Akun belum dapat dimuat. Coba kembali.</Alert>;
  const users = data as InternalUser[];
  const selected = users.find(u => String(u.id_user) === params.ubah);
  return <><p className="eyebrow">HAK AKSES SEKOLAH</p><h1>Kelola akun internal</h1>
    <p className="lead">Admin mengelola akun petugas dan Kepala Sekolah. Akun sendiri tetap aktif sebagai Admin.</p>
    <Card><h2>{selected ? "Ubah akun petugas" : "Tambah akun internal"}</h2><UserForm key={selected?.id_user || "new"} user={selected} self={actor.id_user} />
      {selected && <p><Link href="/admin/akun">Kembali ke tambah akun</Link></p>}</Card>
    <Card><h2>Daftar akun</h2><div className="table-scroll"><table><thead><tr><th>Nama</th><th>Email</th><th>Peran</th><th>Status</th><th>Aksi</th></tr></thead>
      <tbody>{users.map(u => <tr key={u.id_user}><td>{u.nama_lengkap}{u.id_user === actor.id_user && " (Anda)"}</td><td>{u.email}</td><td>{u.peran.replaceAll("_", " ")}</td>
        <td><Badge>{u.status_akun}</Badge></td><td><Link href={"/admin/akun?ubah=" + u.id_user}>Ubah</Link></td></tr>)}</tbody></table></div></Card>
  </>;
}
```

## src/app/admin/layout.tsx

```tsx
import type { ReactNode } from "react";
import { requireUser } from "@/lib/session";
import { Shell } from "@/components/shell";
export default async function Layout({ children }: { children: ReactNode }) {
  return <Shell user={await requireUser(["admin"])}>{children}</Shell>;
}
```

## src/app/admin/page.tsx

```tsx
import { PageLink as Link } from "@/components/page-link";
import { requireUser } from "@/lib/session";
import { publicData } from "@/services/informasi";
import { Card, Alert, Badge } from "@/components/ui";
import { formatDate } from "@/lib/dates";
export default async function Page() {
  const user = await requireUser(["admin"]);
  const { period, unavailable } = await publicData();
  return <><p className="eyebrow">PORTAL ADMIN PPDB</p><h1>Selamat datang, {user.nama_lengkap}</h1>
    <p className="lead">Atur informasi sekolah, periode pendaftaran, dan akun petugas.</p>
    {unavailable && <Alert>Layanan data belum dapat diakses. Coba muat ulang halaman.</Alert>}
    <div className="dashboard-grid"><Card><Badge>{period ? "Pendaftaran dibuka" : "Tidak ada periode aktif"}</Badge>
      <h2>{period?.tahun_ajaran || "Periode pendaftaran"}</h2>
      {period && <p>{formatDate(period.tanggal_mulai)} – {formatDate(period.tanggal_akhir)}</p>}
      <Link href="/admin/periode" className="button">Kelola periode & informasi</Link></Card>
      <Card><h2>Akun internal sekolah</h2><p>Kelola akun Admin dan Kepala Sekolah beserta status aksesnya.</p><Link className="button secondary" href="/admin/akun">Kelola akun internal</Link></Card>
    </div>
  </>;
}
```

## src/app/admin/periode/page.tsx

```tsx
import { PageLink as Link } from "@/components/page-link";
import { requireUser } from "@/lib/session";
import { database } from "@/lib/supabase";
import { Card, Badge, Alert } from "@/components/ui";
import { PeriodForm, InfoForm } from "@/components/settings-forms";
import { formatDate, periodIsActive } from "@/lib/dates";
import type { Period, SchoolInfo } from "@/types/domain";
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireUser(["admin"]);
  const params = await searchParams;
  const tab = params.tab === "informasi" ? "informasi" : "periode";
  const [periodResult, infoResult] = await Promise.all([
    database().from("periode_pendaftaran").select("id_periode,tahun_ajaran,tanggal_mulai,tanggal_akhir").order("tanggal_mulai", { ascending: false }),
    database().from("informasi_sekolah").select("kunci,judul,isi").order("id_info"),
  ]);
  if (periodResult.error || infoResult.error) return <Alert>Data pengaturan belum dapat dimuat. Coba kembali.</Alert>;
  const periods = periodResult.data as Period[];
  const info = infoResult.data as SchoolInfo[];
  const selected = periods.find(p => String(p.id_periode) === params.ubah);
  const selectedInfo = info.find(p => p.kunci === params.kunci);
  return <><p className="eyebrow">PENGATURAN PPDB</p><h1>Periode & informasi sekolah</h1>
    <p className="lead">Kelola waktu pembukaan dan informasi yang dilihat orang tua.</p>
    <nav className="tabs" aria-label="Bagian pengaturan"><Link href="/admin/periode" aria-current={tab === "periode" ? "page" : undefined}>Periode pendaftaran</Link>
      <Link href="/admin/periode?tab=informasi" aria-current={tab === "informasi" ? "page" : undefined}>Informasi sekolah</Link></nav>
    {tab === "periode" ? <>
      <Card><h2>{selected ? "Ubah periode" : "Tambah periode pendaftaran"}</h2><PeriodForm key={selected?.id_periode || "new"} period={selected} /></Card>
      <Card><h2>Daftar periode</h2><div className="table-scroll"><table><thead><tr><th>Tahun ajaran</th><th>Tanggal buka</th><th>Tanggal tutup</th><th>Status</th><th>Aksi</th></tr></thead>
        <tbody>{periods.map(p => <tr key={p.id_periode}><td>{p.tahun_ajaran}</td><td>{formatDate(p.tanggal_mulai)}</td><td>{formatDate(p.tanggal_akhir)}</td>
          <td><Badge>{periodIsActive(p.tanggal_mulai, p.tanggal_akhir) ? "Aktif" : "Tidak aktif"}</Badge></td><td><Link href={"/admin/periode?ubah=" + p.id_periode}>Ubah</Link></td></tr>)}
          {!periods.length && <tr><td colSpan={5}>Data tidak ditemukan.</td></tr>}</tbody></table></div></Card>
    </> : <>
      <Card><h2>{selectedInfo ? "Ubah informasi" : "Tambah informasi"}</h2><InfoForm key={selectedInfo?.kunci || "new"} info={selectedInfo} /></Card>
      <Card><h2>Informasi tersimpan</h2>{info.map(row => <div key={row.kunci} className="info-row"><div><h3>{row.judul}</h3><p className="preserve">{row.isi}</p></div><Link href={"/admin/periode?tab=informasi&kunci=" + row.kunci}>Ubah</Link></div>)}
        {!info.length && <p>Data tidak ditemukan.</p>}</Card>
    </>}
  </>;
}
```

## src/app/akses-ditolak/page.tsx

```tsx
import Link from "next/link";
export default function Page() {
  return <main className="error-page"><h1>Akses tidak diizinkan</h1><p>Akun Anda tidak memiliki hak untuk membuka bagian ini.</p><Link className="button" href="/login">Kembali ke masuk</Link></main>;
}
```

## src/app/api/bukti/[id]/route.ts

```typescript
import { NextRequest, NextResponse } from "next/server";
import { currentSession } from "@/lib/session";
import { registrationForUser } from "@/services/pendaftaran";
import { database } from "@/lib/supabase";
import { ensureEvidence } from "@/services/bukti";
import { PRIVATE_BUCKET } from "@/services/unggahan";
export const runtime = "nodejs";
export const maxDuration = 60;
export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await currentSession(false);
    if (!session) return new NextResponse("Sesi berakhir. Masuk kembali.", { status: 401 });
    if (session.user.peran === "kepala_sekolah") return new NextResponse("Akses ditolak.", { status: 403 });
    const id = Number((await params).id);
    if (!await registrationForUser(id, session.user)) return new NextResponse("Data tidak ditemukan.", { status: 404 });
    const path = await ensureEvidence(id);
    const signed = await database().storage.from(PRIVATE_BUCKET).createSignedUrl(path, 60, { download: true });
    if (signed.error) throw new Error();
    const res = NextResponse.redirect(signed.data.signedUrl);res.headers.set("Cache-Control", "private, no-store");
    return res;
  } catch { return new NextResponse("Bukti belum dapat dibuat atau diunduh. Pendaftaran tetap tersimpan. Coba muat ulang untuk membuat ulang bukti.", { status: 503 }); }
}
```

## src/app/api/dokumen/[id]/route.ts

```typescript
import { NextRequest, NextResponse } from "next/server";
import { currentSession } from "@/lib/session";
import { database } from "@/lib/supabase";
import { registrationForUser } from "@/services/pendaftaran";
import { PRIVATE_BUCKET } from "@/services/unggahan";
export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await currentSession(false);
    if (!session) return NextResponse.json({ message: "Sesi berakhir." }, { status: 401 });
    if (session.user.peran === "kepala_sekolah") return NextResponse.json({ message: "Akses ditolak." }, { status: 403 });
    const id = Number((await params).id);
    if (!Number.isSafeInteger(id) || id < 1) return new NextResponse("Data tidak ditemukan.", { status: 404 });
    const db = database();
    const doc = await db.from("dokumen_pendaftaran").select("id_pendaftaran,path_berkas").eq("id_dokumen", id).maybeSingle();
    if (doc.error) throw new Error();
    if (!doc.data || !await registrationForUser(doc.data.id_pendaftaran, session.user)) return new NextResponse("Data tidak ditemukan.", { status: 404 });
    const signed = await db.storage.from(PRIVATE_BUCKET).createSignedUrl(doc.data.path_berkas, 60, { download: true });
    if (signed.error) throw new Error();
    const response = NextResponse.redirect(signed.data.signedUrl);
    response.headers.set("Cache-Control", "private, no-store");response.headers.set("Referrer-Policy", "no-referrer");
    return response;
  } catch { return new NextResponse("Berkas belum dapat diunduh. Coba kembali.", { status: 503 }); }
}
```

## src/app/api/dokumen/unggah/route.ts

```typescript
import { NextRequest, NextResponse } from "next/server";
import { limitedFormData } from "@/lib/limited-form";
import { randomUUID } from "node:crypto";
import { currentSession } from "@/lib/session";
import { consumeLimit, requireSameOrigin } from "@/lib/security";
import { database } from "@/lib/supabase";
import { documentKindSchema, validateDocumentMeta, validDocumentBytes } from "@/lib/validations/dokumen";
import { cleanupUploads, PRIVATE_BUCKET } from "@/services/unggahan";
export const runtime = "nodejs";
export const maxDuration = 60;
function fail(message: string, status = 400) { return NextResponse.json({ message }, { status }); }
export async function POST(request: NextRequest) {
  try { await requireSameOrigin(); } catch { return fail("Akses ditolak.", 403); }
  let userId: number | undefined;
  let uploadId: string | undefined;
  try {
    const session = await currentSession(true);
    if (!session) return fail("Sesi berakhir. Masuk kembali sebelum mengunggah.", 401);
    if (session.user.peran !== "orang_tua") return fail("Akses ditolak.", 403);
    userId = session.user.id_user;
    if (!await consumeLimit("upload", String(userId), 30, 900)) return fail("Terlalu banyak unggahan. Coba kembali nanti.", 429);
    // Batas multipart satu berkas, di bawah batas request Vercel 4,5 MB.
    const length = Number(request.headers.get("content-length") || 0);
    if (length > 2300000) return fail("Ukuran permintaan terlalu besar.", 413);
    const form = await limitedFormData(request, 2300000);
    const kind = documentKindSchema.safeParse(form.get("jenis_dokumen"));
    const file = form.get("berkas");
    if (!kind.success || !(file instanceof File)) return fail("Pilih jenis dokumen dan berkas yang valid.");
    const invalid = validateDocumentMeta(kind.data, file);
    if (invalid) return fail(invalid);
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!validDocumentBytes(file.type, bytes)) return fail("Isi berkas tidak sesuai dengan format yang dipilih.");
    uploadId = randomUUID();
    const db = database();
    const { data: path, error } = await db.rpc("reserve_document_upload", {
      p_actor: userId, p_id: uploadId, p_kind: kind.data, p_name: file.name, p_mime: file.type, p_size: file.size,
    });
    if (error || typeof path !== "string") return fail(error?.message.includes("ditutup") ? "pendaftaran telah ditutup" : "Unggahan belum dapat disiapkan. Bersihkan unggahan kedaluwarsa atau coba kembali.");
    const uploaded = await db.storage.from(PRIVATE_BUCKET).upload(path, bytes, { contentType: file.type, upsert: false });
    if (uploaded.error) throw new Error("upload");
    const completed = await db.rpc("complete_document_upload", { p_actor: userId, p_id: uploadId });
    if (completed.error || completed.data !== true) throw new Error("complete");
    return NextResponse.json({ id: uploadId, name: file.name, kind: kind.data }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    if (userId && uploadId) { try { await cleanupUploads(userId, uploadId); } catch { /* Metadata cancelled tetap tersedia untuk percobaan pembersihan berikutnya. */ } }
    return fail("Unggah belum berhasil. Berkas pilihan tetap tersedia; silakan coba lagi.", 503);
  }
}
```

## src/app/api/sesi/route.ts

```typescript
import { NextResponse } from "next/server";
import { currentSession } from "@/lib/session";
import { requireSameOrigin } from "@/lib/security";

export async function GET() {
  try {
    const session = await currentSession(false);
    if (!session) return NextResponse.json({ message: "Sesi berakhir." }, { status: 401 });
    return NextResponse.json({ lastSeen: session.user.last_seen }, { headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ message: "Layanan sesi belum tersedia." }, { status: 503 }); }
}
export async function POST() {
  try { await requireSameOrigin(); }
  catch { return NextResponse.json({ message: "Akses ditolak." }, { status: 403 }); }
  try {
    const session = await currentSession(true);
    if (!session) return NextResponse.json({ message: "Sesi berakhir." }, { status: 401 });
    return NextResponse.json({ lastSeen: session.user.last_seen }, { headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ message: "Layanan sesi belum tersedia." }, { status: 503 }); }
}
```

## src/app/error.tsx

```tsx
"use client";
import { Button } from "@/components/ui";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="error-page"><h1>Halaman belum dapat dimuat</h1><p>Periksa koneksi atau konfigurasi layanan, lalu coba kembali.</p><Button onClick={reset}>Coba lagi</Button></main>;
}
```

## src/app/globals.css

```css
@import "tailwindcss";
@theme {
  --color-brand: #18296b;
  --color-surface: #f9f9ff;
  --color-paper: #ffffff;
  --color-action: #265bd8;
  --color-accent: #f5cb24;
  /* Font Figma belum terkonfirmasi; gunakan font sistem sementara. */
  --font-sans: Arial, Helvetica, sans-serif;
  --radius-card: 12px;
  --shadow-header: 0 1px 8px rgb(0 0 0 / 4%);
}
:root { color: #202537; background: #f9f9ff; font-family: var(--font-sans); }
* { box-sizing: border-box; }
body { margin: 0; font-size: 15px; line-height: 1.6; }
a { color: #214fb7; text-decoration: none; }
a:hover { text-decoration: underline; }
button, input, select, textarea { font: inherit; }
button, a, input, select, textarea { outline-offset: 4px; }
:focus-visible { outline: 3px solid #d5a800; }
h1,h2,h3 { color: #141f45; line-height: 1.2; font-weight: 700; letter-spacing: -.025em; }
h1 { font-size: clamp(1.8rem, 3vw, 2.6rem); margin: 0 0 18px; }
h2 { font-size: 1.5rem; margin: 0 0 18px; }
h3 { font-size: 1.05rem; margin: 14px 0 10px; }
p { margin: 0 0 18px; }
img { max-width: 100%; }
.button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 11px 20px; background: var(--color-action); color: white; border: 1px solid transparent; border-radius: 7px; cursor: pointer; font-weight: 600; font-size: .9rem; text-decoration: none; }
.button:hover { filter: brightness(.95); text-decoration: none; }
.button:disabled { cursor: not-allowed; opacity: .65; }
.button.secondary { background: #e9edfc; color: #18296b; }
.button.yellow { background: #f5cb24; color: #17214b; }
.button.outline { border-color: #8795c5; background: transparent; color: white; }
.full { width: 100%; }
.button-row { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; margin: 20px 0; }
.card { background: white; padding: 28px; border: 1px solid #e6e9f3; border-radius: var(--radius-card); margin: 0 0 24px; }
.field { display: flex; flex-direction: column; margin: 18px 0; gap: 7px; min-width: 0; }
.field label { font-size: .88rem; font-weight: 600; }
.field input, .field select, .field textarea { width: 100%; min-width: 0; background: #fff; color: #202537; padding: 11px 12px; border: 1px solid #c8cfdf; border-radius: 6px; min-height: 44px; }
.field textarea { resize: vertical; }
.field [aria-invalid="true"] { border-color: #b52424; }
.field-error { color: #a61c1c; font-size: .85rem; }
.text-button { border: none; background: transparent; color: #214fb7; cursor: pointer; padding: 4px 0; font-size: .85rem; }
.form-link { text-align: right; font-size: .88rem; }
.alert { background: #fff5df; color: #624000; border: 1px solid #e7cb82; border-radius: 7px; padding: 14px 18px; margin: 20px 0; }
.alert.success { background: #e9f7ee; color: #16522e; border-color: #a2d3b5; }
.badge { display: inline-block; padding: 5px 11px; border-radius: 6px; background: #edf1ff; color: #263d8c; font-size: .78rem; font-weight: 700; }
.muted { color: #606b82; font-size: .88rem; }
.lead { color: #5a647c; max-width: 760px; margin-bottom: 28px; }
.eyebrow { color: #3654a4; font-size: .73rem; font-weight: bold; letter-spacing: .08em; margin-bottom: 12px; }
.preserve { white-space: pre-wrap; overflow-wrap: anywhere; }
.two-columns,.dashboard-grid { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 22px; }
.three-columns { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 20px; }
.four-columns { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: 18px; }
.brand { display: flex; align-items: center; gap: 12px; font-weight: bold; color: white; line-height: 1.3; }
.brand img { background: white; border-radius: 7px; object-fit: contain; }
.brand small { display: block; font-size: .65rem; font-weight: 400; margin-top: 5px; letter-spacing: .06em; }
.public-header { background: #18296b; color: white; box-shadow: var(--shadow-header); }
.public-nav { max-width: 1280px; min-height: 80px; padding: 12px 40px; margin: auto; display: flex; align-items: center; gap: 24px; }
.public-nav nav { margin-left: auto; display: flex; gap: 22px; font-size: .78rem; }
.public-nav a { color: white; }
.public-nav .button.yellow { color: #17214b; }
.nav-login { font-size: .85rem; }
.public-container { width: min(1200px, calc(100% - 80px)); margin: auto; }
.hero { background: #18296b; color: white; padding: 68px 0 72px; border-bottom: 14px solid #376ae3; }
.hero-grid { display: grid; grid-template-columns: 1.12fr 1fr; gap: 62px; align-items: center; }
.hero h1 { color: white; font-size: clamp(2rem,3.6vw,3.2rem); margin-top: 24px; }
.hero p { color: #e0e6fb; }
.hero .badge { background: #30457e; color: #ffdf60; }
.hero-photo { background: white; color: #18296b; padding: 12px; border-radius: 15px; transform: rotate(1deg); }
.hero-photo img { display: block; width: 100%; height: auto; border-radius: 7px; aspect-ratio: 4/3; object-fit: cover; }
.hero-photo p { color: #18296b; padding: 12px 5px 0; font-weight: bold; margin-bottom: 0; }
.hero-period { margin-top: 18px; font-size: .86rem; }
.public-section { padding: 64px 0 15px; scroll-margin-top: 24px; }
.public-section h2 { max-width: 760px; font-size: 2rem; }
.step-number { background: #edf1ff; color: #214fb7; display: inline-flex; border-radius: 7px; padding: 5px 12px; font-weight: bold; }
.public-footer { background: #18296b; color: #e1e7ff; padding: 45px 0; margin-top: 50px; }
.public-footer h2,.public-footer h3,.public-footer a { color: white; }
.footer-grid { display: grid; grid-template-columns: 1.2fr 1fr 1fr; gap: 32px; }
.auth-top { height: 70px; background: white; padding: 0 36px; display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: .85rem; }
.auth-grid { display: grid; grid-template-columns: minmax(320px,42%) 1fr; min-height: calc(100dvh - 70px); }
.auth-story { background: #18296b; color: #e7ecff; padding: 40px; }
.auth-story h1 { color: white; font-size: 1.8rem; margin-top: 28px; }
.story-photo { width: 100%; height: auto; border-radius: 10px; margin-top: 48px; }
.privacy-note { margin-top: 32px; border-top: 1px solid #6c7aad; padding-top: 22px; font-size: .8rem; }
.auth-content { display: flex; align-items: center; flex-direction: column; justify-content: center; padding: 42px; }
.auth-card { width: 100%; max-width: 470px; padding: 32px; background: white; border-radius: 12px; border: 1px solid #edf0fa; margin-bottom: 28px; }
.auth-tabs,.tabs { display: flex; flex-wrap: wrap; gap: 6px; padding: 5px; background: #edf0fc; border-radius: 7px; margin-bottom: 28px; }
.auth-tabs a,.tabs a { flex: 1; padding: 9px; font-size: .85rem; text-align: center; border-radius: 5px; }
.auth-tabs [aria-current="page"],.tabs [aria-current="page"] { background: #265bd8; color: white; }
.portal { min-height: 100dvh; }
.sidebar { background: #18296b; color: white; width: 250px; position: fixed; inset: 0 auto 0 0; display: flex; flex-direction: column; padding: 28px 18px; z-index: 10; }
.sidebar .brand { font-size: .9rem; }
.sidebar nav { display: flex; flex-direction: column; gap: 8px; margin-top: 40px; }
.sidebar nav a { color: #e2e8ff; padding: 12px; border-radius: 7px; font-size: .85rem; }
.sidebar nav a:hover { background: #304782; text-decoration: none; }
.sidebar-user { margin-top: auto; padding: 18px 8px 0; overflow-wrap: anywhere; }
.sidebar-user strong,.sidebar-user small { display: block; }
.sidebar-user small { color: #c4cfee; }
.logout { background: transparent; color: white; border: 1px solid #7180b5; padding: 6px 15px; border-radius: 6px; cursor: pointer; margin-top: 15px; min-height: 40px; }
.portal-body { margin-left: 250px; }
.portal-top { min-height: 80px; background: white; display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 15px 40px; border-bottom: 1px solid #e6e9f3; font-size: .85rem; }
.portal-main { padding: 44px 40px; max-width: 1450px; margin: auto; }
.table-scroll { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; text-align: left; font-size: .86rem; }
th { background: #f0f3ff; color: #34436b; font-weight: 600; }
td, th { padding: 14px 12px; border-bottom: 1px solid #e5e9f4; }
td { overflow-wrap: anywhere; }
.info-row { display: flex; justify-content: space-between; gap: 25px; border-bottom: 1px solid #e6e9f3; padding: 16px 0; }
.info-row p { max-width: 750px; }
dl { display: grid; grid-template-columns: 130px 1fr; gap: 10px; }
dd { margin: 0; overflow-wrap: anywhere; }
dt { color: #606b82; }
dialog { border: 1px solid #c8cfdf; border-radius: 12px; padding: 30px; max-width: min(480px, calc(100% - 32px)); color: #202537; }
dialog::backdrop { background: rgb(12 22 52 / 55%); }
.session-warning { position: fixed; bottom: 20px; right: 20px; padding: 20px; background: white; border: 2px solid #a87600; border-radius: 10px; max-width: calc(100vw - 40px); z-index: 30; box-shadow: 0 5px 25px #20253733; }
.session-note { position: fixed; bottom: 0; left: 0; background: #fff1da; padding: 10px; z-index: 31; margin: 0; }
.error-page { max-width: 680px; margin: 70px auto; padding: 25px; }
.skip-link { position: fixed; top: -100px; left: 15px; background: white; padding: 10px; z-index: 100; }
.skip-link:focus { top: 10px; }
@media(max-width: 1100px) {
  .public-nav { padding: 14px 24px; gap: 16px; flex-wrap: wrap; }
  .public-nav nav { order: 3; width: 100%; justify-content: center; flex-wrap: wrap; }
  .nav-login { margin-left: auto; }
  .four-columns { grid-template-columns: repeat(2,minmax(0,1fr)); }
  .hero-grid { gap: 32px; }
}
@media(max-width: 768px) {
  .public-container { width: calc(100% - 36px); }
  .hero-grid,.auth-grid,.dashboard-grid,.two-columns,.three-columns,.footer-grid { grid-template-columns: 1fr; }
  .hero { padding: 38px 0; }
  .hero-photo { transform: none; margin-top: 15px; }
  .public-nav { padding: 14px 18px; }
  .public-nav .brand { font-size: .82rem; }
  .public-nav nav { gap: 14px; }
  .public-nav .button { padding: 8px 11px; font-size: .75rem; }
  .public-section { padding-top: 40px; }
  .public-section h2 { font-size: 1.6rem; }
  .auth-story { padding: 24px; }
  .auth-story .story-photo,.auth-story .privacy-note { display: none; }
  .auth-story h1 { font-size: 1.3rem; margin-top: 22px; }
  .auth-story p { font-size: .88rem; }
  .auth-content { padding: 24px 16px; }
  .auth-card { padding: 24px; }
  .auth-top { padding: 12px 18px; height: auto; min-height: 65px; flex-wrap: wrap; }
  .sidebar { position: static; width: 100%; padding: 18px; }
  .sidebar nav { flex-direction: row; flex-wrap: wrap; margin-top: 16px; gap: 4px; }
  .sidebar nav a { padding: 8px; }
  .sidebar-user { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; padding-top: 10px; }
  .sidebar-user small { margin-right: auto; }
  .logout { margin: 0; }
  .portal-body { margin-left: 0; }
  .portal-top { padding: 14px 18px; min-height: 60px; }
  .portal-main { padding: 28px 18px; }
  .card { padding: 20px; }
  .table-scroll table { min-width: 600px; }
}
@media(max-width: 420px) {
  .four-columns { grid-template-columns: 1fr; }
  .brand { gap: 8px; }
  .auth-top span { display: none; }
}

/* Formulir tiga langkah, mengikuti token portal yang sama. */
.registration-stepper { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 12px; margin: 0 0 28px; }
.registration-stepper li { display: flex; align-items: center; gap: 10px; padding: 16px; border: 1px solid #d9dfee; border-radius: 8px; color: #53617e; background: white; font-size: .9rem; }
.registration-stepper li span { border-radius: 50%; min-width: 28px; height: 28px; display: inline-flex; align-items: center; justify-content: center; background: #edf0fc; }
.registration-stepper [aria-current="step"] { border-color: #265bd8; color: #18296b; font-weight: bold; }
.upload-item { border-bottom: 1px solid #e6e9f3; padding: 20px 0; }
.upload-item input { display: block; max-width: 100%; margin: 12px 0; min-height: 44px; }
.upload-item p { overflow-wrap: anywhere; }
.consent { display: flex; gap: 12px; margin: 24px 0; align-items: flex-start; }
.consent input { margin-top: 5px; min-width: 20px; height: 20px; }
.status-history { padding-left: 22px; }
.status-history li { margin-bottom: 16px; }
@media(max-width:768px) { .registration-stepper { grid-template-columns: 1fr; gap: 7px; } .registration-stepper li { padding: 10px; } }
```

## src/app/kepala-sekolah/layout.tsx

```tsx
import type { ReactNode } from "react";
import { requireUser } from "@/lib/session";
import { Shell } from "@/components/shell";
export default async function Layout({ children }: { children: ReactNode }) {
  return <Shell user={await requireUser(["kepala_sekolah"])}>{children}</Shell>;
}
```

## src/app/kepala-sekolah/page.tsx

```tsx
import { requireUser } from "@/lib/session";
import { publicData } from "@/services/informasi";
import { Card, Badge, Alert } from "@/components/ui";
export default async function Page() {
  const user = await requireUser(["kepala_sekolah"]);
  const { period, unavailable } = await publicData();
  return <><p className="eyebrow">PORTAL KEPALA SEKOLAH</p><h1>Selamat datang, {user.nama_lengkap}</h1>
    <p className="lead">Akses pemantauan PPDB khusus Kepala Sekolah.</p>
    <Badge>Hanya baca</Badge>
    {unavailable && <Alert>Layanan data belum tersedia.</Alert>}
    <Card><h2>{period?.tahun_ajaran || "Periode pendaftaran"}</h2>
      <p>{period ? "Periode pendaftaran sedang aktif." : "Belum ada periode yang aktif."}</p>
      <p>Ringkasan pendaftar dan laporan akan dihubungkan pada Tahap 3. Berkas unggahan hanya dapat diakses oleh pemilik akun dan Admin.</p>
    </Card>
  </>;
}
```

## src/app/layout.tsx

```tsx
import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: { default: "PPDB KB Puspa Ligar", template: "%s | PPDB KB Puspa Ligar" },
  description: "Pendaftaran peserta didik baru KB Puspa Ligar.",
  robots: { index: false, follow: false },
  icons: { icon: "/logo.jpeg" },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body><a href="#main-content" className="skip-link">Lewati ke isi</a><div id="main-content">{children}</div></body></html>;
}
```

## src/app/loading.tsx

```tsx
export default function Loading() {
  return <main className="error-page" aria-live="polite"><p>Memuat halaman…</p></main>;
}
```

## src/app/not-found.tsx

```tsx
import Link from "next/link";
export default function NotFound() {
  return <main className="error-page"><h1>Halaman tidak ditemukan</h1><Link className="button" href="/">Kembali ke beranda</Link></main>;
}
```

## src/app/orang-tua/layout.tsx

```tsx
import type { ReactNode } from "react";
import { requireUser } from "@/lib/session";
import { Shell } from "@/components/shell";
export default async function Layout({ children }: { children: ReactNode }) {
  return <Shell user={await requireUser(["orang_tua"])}>{children}</Shell>;
}
```

## src/app/orang-tua/page.tsx

```tsx
import { after } from "next/server";
import { cleanupUploads } from "@/services/unggahan";
import { requireUser } from "@/lib/session";
import { publicData } from "@/services/informasi";
import { Card, Badge, Alert } from "@/components/ui";
import { PageLink as Link } from "@/components/page-link";
import { formatDate } from "@/lib/dates";
import { database } from "@/lib/supabase";
import { formatWib } from "@/services/pendaftaran";
import type { NotificationRow } from "@/types/pendaftaran";
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireUser(["orang_tua"]);
  const { period, unavailable } = await publicData();const params = await searchParams;
  after(async () => { try { await cleanupUploads(user.id_user); } catch { /* Dapat dicoba ulang lewat formulir. */ } });
  const db = database();
  const [registrations, notifications] = await Promise.all([
    db.from("pendaftaran").select("id_pendaftaran,no_pendaftaran,nama_lengkap,status,kelompok").eq("id_user", user.id_user).order("id_pendaftaran", { ascending: false }).limit(50),
    db.from("notifikasi").select("id_notifikasi,id_pendaftaran,judul,isi,created_at,status_email").eq("id_user", user.id_user).order("id_notifikasi", { ascending: false }).limit(20),
  ]);
  return <><p className="eyebrow">PORTAL ORANG TUA DAN WALI</p><h1>Halo, {user.nama_lengkap}</h1><p className="lead">Daftarkan calon peserta didik dan pantau pendaftaran dari akun Anda.</p>
    {params.periode === "tutup" && <Alert>Pendaftaran telah ditutup atau belum dibuka.</Alert>}
    {unavailable && <Alert>Informasi periode belum dapat dimuat. Coba kembali.</Alert>}
    <Card><Badge>{period ? "Periode aktif" : "Pendaftaran belum tersedia"}</Badge><h2>{period?.tahun_ajaran || "Informasi pendaftaran"}</h2>
      {period && <><p>{formatDate(period.tanggal_mulai)} – {formatDate(period.tanggal_akhir)}</p><Link className="button" href="/orang-tua/pendaftaran">Isi formulir pendaftaran</Link></>}
      {!period && <p>Formulir baru dapat diisi saat periode dibuka. Pendaftaran yang sudah terkirim tetap dapat dilihat.</p>}
    </Card><Card><h2>Pendaftaran anak</h2>{registrations.error ? <Alert>Daftar pendaftaran belum dapat dimuat.</Alert> : registrations.data?.length ?
      <div className="table-scroll"><table><thead><tr><th>Nomor</th><th>Nama anak</th><th>Kelompok</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{registrations.data.map(row =>
        <tr key={row.id_pendaftaran}><td>{row.no_pendaftaran}</td><td>{row.nama_lengkap}</td><td>{row.kelompok || "Menunggu Admin"}</td><td><Badge>{row.status}</Badge></td><td><Link href={"/orang-tua/status/" + row.id_pendaftaran}>Lihat pendaftaran</Link></td></tr>)}</tbody></table></div>
      : <p>Belum ada pendaftaran terkirim.</p>}</Card>
    <Card><h2>Notifikasi</h2>{notifications.error ? <Alert>Notifikasi belum dapat dimuat.</Alert> : notifications.data?.length ? (notifications.data as NotificationRow[]).map(n =>
      <div key={n.id_notifikasi} className="info-row"><div><h3>{n.judul}</h3><p>{n.isi}</p><small>{formatWib(n.created_at)}</small></div><Link href={"/orang-tua/status/" + n.id_pendaftaran}>Lihat</Link></div>) : <p>Belum ada notifikasi.</p>}</Card>
  </>;
}
```

## src/app/orang-tua/pendaftaran/page.tsx

```tsx
import { requireUser } from "@/lib/session";
import { publicData } from "@/services/informasi";
import { RegistrationWizard } from "@/components/registration-wizard";
import { jakartaDate } from "@/lib/dates";
import { Alert } from "@/components/ui";
export const maxDuration = 60;
export default async function Page() {
  const user = await requireUser(["orang_tua"]);
  const { period, unavailable } = await publicData();
  if (unavailable) return <Alert>Informasi periode belum dapat dimuat. Coba muat ulang.</Alert>;
  if (!period) return <Alert>pendaftaran telah ditutup</Alert>;
  return <RegistrationWizard period={period} today={jakartaDate()} phone={user.no_hp} />;
}
```

## src/app/orang-tua/status/[id]/page.tsx

```tsx
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { registrationDetails, formatWib } from "@/services/pendaftaran";
import { Card, Alert, Badge } from "@/components/ui";
import { PageLink as Link } from "@/components/page-link";
import { documentLabels } from "@/lib/validations/dokumen";
import { formatDate } from "@/lib/dates";
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireUser(["orang_tua"]);
  const detail = await registrationDetails(Number((await params).id), user);
  if (!detail) notFound();
  const { registration: p, parent, documents, history } = detail;
  return <><p className="eyebrow">STATUS PENDAFTARAN</p><h1>{p.no_pendaftaran}</h1>
    {(await searchParams).terkirim === "1" && <Alert success>Pendaftaran berhasil dikirim. Simpan nomor pendaftaran Anda. Bukti PDF sedang disiapkan dan dapat dibuat ulang melalui tombol unduh.</Alert>}
    <Card><Badge>{p.status}</Badge><h2>{p.nama_lengkap}</h2><dl><dt>NIK</dt><dd>{p.nik}</dd><dt>Tempat, tanggal lahir</dt><dd>{p.tempat_lahir}, {formatDate(p.tanggal_lahir)}</dd>
      <dt>Kelompok</dt><dd>{p.kelompok || "Menunggu penetapan Admin"}</dd><dt>Dikirim</dt><dd>{formatWib(p.tanggal_kirim)}</dd><dt>Alamat</dt><dd>{p.alamat}</dd></dl>
      {p.catatan_admin && <Alert>{p.catatan_admin}</Alert>}
      <p className="muted">Penerimaan ditetapkan Kepala KB di luar sistem; Admin mencatat hasilnya.</p>
      <Link className="button" href={"/api/bukti/" + p.id_pendaftaran} target="_blank" rel="noopener noreferrer">Unduh bukti PDF</Link>
    </Card><Card><h2>Data orang tua/wali</h2><dl><dt>Nama ayah</dt><dd>{parent.nama_ayah}</dd><dt>Nama ibu</dt><dd>{parent.nama_ibu}</dd>
      <dt>Pekerjaan ayah</dt><dd>{parent.pekerjaan_ayah || "—"}</dd><dt>Pekerjaan ibu</dt><dd>{parent.pekerjaan_ibu || "—"}</dd><dt>Nomor HP</dt><dd>{parent.no_hp}</dd>
      {parent.nama_wali && <><dt>Wali</dt><dd>{parent.nama_wali} {parent.hubungan_wali && "(" + parent.hubungan_wali + ")"}</dd></>}</dl></Card>
    <Card><h2>Dokumen pendaftaran</h2>{documents.map(doc => <div className="info-row" key={doc.id_dokumen}><div><h3>{documentLabels[doc.jenis_dokumen]}</h3><p>{doc.nama_asli} · {Math.ceil(doc.ukuran_byte / 1024)} KB</p></div>
      <Link href={"/api/dokumen/" + doc.id_dokumen} target="_blank" rel="noopener noreferrer">Unduh</Link></div>)}</Card>
    <Card><h2>Riwayat status</h2><ol className="status-history">{history.map(h => <li key={h.id_riwayat}><strong>{h.status_baru}</strong><p>{formatWib(h.created_at)}</p>{h.catatan && <p>{h.catatan}</p>}</li>)}</ol></Card>
    <Link href="/orang-tua">Kembali ke dashboard</Link>
  </>;
}
```

## src/app/page.tsx

```tsx
import Image from "next/image";
import { PageLink as Link } from "@/components/page-link";
import { publicData } from "@/services/informasi";
import { formatDate } from "@/lib/dates";
import { Alert, Badge } from "@/components/ui";

export const dynamic = "force-dynamic";
export default async function HomePage() {
  const { period, info, unavailable } = await publicData();
  const get = (key: string) => info.find(row => row.kunci === key);
  return <>
    <header className="public-header"><div className="public-nav">
      <Link href="/" className="brand"><Image src="/logo.jpeg" width={46} height={46} alt="Logo KB Puspa Ligar" priority /><span>KB Puspa Ligar<small>PPDB ONLINE</small></span></Link>
      <nav aria-label="Navigasi utama"><a href="#profil">Profil sekolah</a><a href="#persyaratan">Persyaratan</a><a href="#jadwal">Jadwal PPDB</a><a href="#alur">Alur pendaftaran</a><a href="#kontak">Kontak</a></nav>
      <Link href="/login" className="nav-login">Masuk</Link>
      {period && <Link className="button yellow" href="/registrasi">Daftar sekarang</Link>}
    </div></header>
    <main>
      <section className="hero"><div className="public-container hero-grid">
        <div><Badge>{period ? "PPDB " + period.tahun_ajaran + " dibuka" : "Informasi PPDB KB Puspa Ligar"}</Badge>
          <h1>Langkah awal ceria buah hati di KB Puspa Ligar</h1>
          <p>Pendaftaran peserta didik baru secara online. Isi data calon peserta didik dan pantau status berkas melalui akun orang tua atau wali.</p>
          <div className="button-row">{period ? <Link href="/registrasi" className="button yellow">Daftar online sekarang</Link> : <button className="button yellow" disabled>Pendaftaran belum dibuka</button>}
            <a href="#persyaratan" className="button outline">Panduan & persyaratan</a></div>
          {period && <p className="hero-period">{formatDate(period.tanggal_mulai)} – {formatDate(period.tanggal_akhir)}</p>}
        </div>
        <div className="hero-photo"><Image src="/sekolah.jpeg" width={1280} height={960} alt="Kegiatan bersama peserta didik KB Puspa Ligar" priority sizes="(max-width: 768px) 100vw, 45vw" /><p>Kelompok Belajar Puspa Ligar</p></div>
      </div></section>
      <div className="public-container">
        {unavailable && <Alert>Informasi pendaftaran belum dapat dimuat. Silakan periksa kembali nanti.</Alert>}
        <section id="profil" className="public-section"><p className="eyebrow">TENTANG SEKOLAH</p><h2>Membimbing dengan kasih, menumbuhkan potensi anak</h2>
          {get("profil") && <p className="preserve lead">{get("profil")?.isi}</p>}
          <div className="dashboard-grid">{["visi", "misi"].map(key => <article className="card" key={key}><h3>{get(key)?.judul || (key === "visi" ? "Visi sekolah" : "Misi sekolah")}</h3>
            <p className="preserve">{get(key)?.isi || "Informasi akan dilengkapi oleh Admin KB."}</p></article>)}</div>
        </section>
        <section id="persyaratan" className="public-section"><p className="eyebrow">PERSIAPAN PENDAFTARAN</p><h2>Persyaratan dokumen</h2>
          <div className="three-columns">
            <article className="card"><span className="step-number">01</span><h3>Kartu Keluarga</h3><p>Format PDF atau JPG. Maksimal 2 MB.</p></article>
            <article className="card"><span className="step-number">02</span><h3>Akta Kelahiran</h3><p>Format PDF atau JPG. Maksimal 2 MB.</p></article>
            <article className="card"><span className="step-number">03</span><h3>Pas Foto Anak</h3><p>Format JPG atau PNG. Maksimal 1 MB.</p></article>
          </div>{get("persyaratan") && <p className="preserve">{get("persyaratan")?.isi}</p>}
        </section>
        <section id="jadwal" className="public-section"><h2>Jadwal pendaftaran</h2><article className="card">
          <Badge>{period ? "Pendaftaran dibuka" : "Tidak ada periode aktif"}</Badge>
          {period ? <><h3>Tahun ajaran {period.tahun_ajaran}</h3><p>{formatDate(period.tanggal_mulai)} sampai {formatDate(period.tanggal_akhir)}</p></>
            : <p>Jadwal periode aktif akan ditampilkan setelah ditetapkan oleh Admin.</p>}
          {get("jadwal") && <p className="preserve">{get("jadwal")?.isi}</p>}
        </article></section>
        <section id="alur" className="public-section"><h2>Alur pendaftaran online</h2><div className="four-columns">
          {[["Buat akun", "Daftar dan masuk menggunakan email."], ["Isi formulir", "Lengkapi data anak dan orang tua/wali, unggah dokumen, lalu beri persetujuan."],
            ["Verifikasi Admin", "Pantau status dan perbaiki berkas bila diminta."], ["Lihat hasil", "Lihat keputusan yang dicatat Admin dan unduh bukti pendaftaran."]].map(([title, text], i) =>
            <article className="card" key={title}><span className="step-number">{i + 1}</span><h3>{title}</h3><p>{text}</p></article>)}
        </div></section>
      </div>
    </main>
    <footer id="kontak" className="public-footer"><div className="public-container footer-grid"><div><h2>KB Puspa Ligar</h2><p>Sistem Informasi Pendaftaran Peserta Didik Baru</p></div>
      <div><h3>{get("kontak")?.judul || "Kontak sekolah"}</h3><p className="preserve">{get("kontak")?.isi || "Informasi kontak resmi akan dilengkapi oleh Admin KB."}</p></div>
      <div><Link href="/login">Masuk akun PPDB →</Link></div></div></footer>
  </>;
}
```

## src/components/auth-form.tsx

```tsx
"use client";
import { useActionState, useState, useEffect, useRef } from "react";
import { PageLink as Link } from "@/components/page-link";
import { registerAction, loginAction, requestResetAction, resetPasswordAction } from "@/actions/auth";
import { registerSchema, loginSchema, forgotSchema, resetSchema } from "@/lib/validations/auth";
import { Alert, Button, Input } from "@/components/ui";
import type { ActionResult } from "@/types/domain";

type Mode = "login" | "register" | "forgot" | "reset";
const actions = { login: loginAction, register: registerAction, forgot: requestResetAction, reset: resetPasswordAction };
const schemas = { login: loginSchema, register: registerSchema, forgot: forgotSchema, reset: resetSchema };
const labels = { login: "Masuk ke Dashboard PPDB", register: "Buat akun orang tua", forgot: "Kirim tautan pengaturan ulang", reset: "Simpan kata sandi baru" };
export function AuthForm({ mode }: { mode: Mode }) {
  const [state, action, pending] = useActionState(actions[mode], {} as ActionResult);
  const [errors, setErrors] = useState<Record<string, string[] | undefined> | null>(null);
  const tokenInput = useRef<HTMLInputElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (mode === "reset") {
      if (tokenInput.current) {
        tokenInput.current.value = window.location.hash.slice(1);
        tokenInput.current.defaultValue = window.location.hash.slice(1);
      }
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, [mode]);
  const fields = errors ?? state.fields ?? {};
  return <form action={action} noValidate onSubmit={event => {
    const result = schemas[mode].safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!result.success) { event.preventDefault(); setErrors(result.error.flatten().fieldErrors); }
    else setErrors(null);
  }}>
    {state.message && <Alert success={state.ok}>{state.message}</Alert>}
    {mode === "reset" && <input ref={tokenInput} type="hidden" name="token" />}
    {mode === "register" && <Input id="nama_lengkap" label="Nama lengkap orang tua/wali" maxLength={100} autoComplete="name" required error={fields.nama_lengkap?.[0]} />}
    {mode !== "reset" && <Input id="email" label="Alamat email" type="email" maxLength={100} autoComplete="email" required error={fields.email?.[0]} />}
    {mode === "register" && <Input id="no_hp" label="Nomor HP aktif" type="tel" maxLength={15} autoComplete="tel" required error={fields.no_hp?.[0]} />}
    {mode !== "forgot" && <>
      <Input id="password" label={mode === "reset" ? "Kata sandi baru" : "Kata sandi"} type={visible ? "text" : "password"}
        maxLength={72} autoComplete={mode === "login" ? "current-password" : "new-password"} required error={fields.password?.[0]} />
      <button type="button" className="text-button" aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? "Sembunyikan" : "Tampilkan"} kata sandi</button>
    </>}
    {(mode === "register" || mode === "reset") && <Input id="confirmation" label="Konfirmasi kata sandi" type={visible ? "text" : "password"}
      autoComplete="new-password" required error={fields.confirmation?.[0]} />}
    {mode === "reset" && fields.token && <Alert>{fields.token[0]} <Link href="/lupa-password">Minta tautan baru</Link></Alert>}
    {mode === "login" && <p className="form-link"><Link href="/lupa-password">Lupa kata sandi?</Link></p>}
    <Button type="submit" className="full" disabled={pending}>{pending ? "Sedang memproses…" : labels[mode]}</Button>
    {mode === "forgot" && <p className="form-link"><Link href="/login">Kembali ke halaman masuk</Link></p>}
  </form>;
}
```

## src/components/auth-shell.tsx

```tsx
import Image from "next/image";
import { PageLink as Link } from "@/components/page-link";
import type { ReactNode } from "react";
export function AuthShell({ children }: { children: ReactNode }) {
  return <div className="auth-page">
    <header className="auth-top"><Link href="/">← Kembali ke Beranda PPDB</Link><span>KB Puspa Ligar</span></header>
    <main className="auth-grid">
      <aside className="auth-story">
        <Link href="/" className="brand"><Image src="/logo.jpeg" width={52} height={52} alt="Logo KB Puspa Ligar" /><span>KB Puspa Ligar<small>PORTAL PENDAFTARAN</small></span></Link>
        <Image src="/sekolah.jpeg" width={1280} height={960} className="story-photo" alt="Kegiatan bersama peserta didik KB Puspa Ligar" priority />
        <h1>Satu pintu menuju pendidikan karakter buah hati</h1>
        <p>Daftarkan calon peserta didik dan pantau perkembangan berkas melalui akun orang tua atau wali.</p>
        <p className="privacy-note">Data anak dan dokumen persyaratan diakses sesuai hak pengguna.</p>
      </aside>
      <section className="auth-content"><div className="auth-card">{children}</div>
        <p className="muted">© {new Date().getFullYear()} KB Puspa Ligar</p>
      </section>
    </main>
  </div>;
}
```

## src/components/page-link.tsx

```tsx
import type { AnchorHTMLAttributes } from "react";

// Navigasi dokumen penuh untuk portal: tidak bergantung pada cache router client.
// Tetap menggunakan route Next.js, pemeriksaan sesi dan hak akses server yang sama.
export function PageLink(props: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a {...props} />;
}
```

## src/components/registration-wizard.tsx

```tsx
"use client";
import { useEffect, useRef, useState } from "react";
import { registrationDataSchema, submissionSchema } from "@/lib/validations/pendaftaran";
import { documentKinds, documentLabels, validateDocumentMeta, type DocumentKind } from "@/lib/validations/dokumen";
import { validCalendarDate } from "@/lib/validations/periode";
import { calculateAge } from "@/services/kelompok";
import { submitRegistration } from "@/actions/pendaftaran";
import { discardUpload } from "@/actions/dokumen";
import { Alert, Button, Card } from "@/components/ui";
import type { Period } from "@/types/domain";

type Section = "anak" | "orang_tua";
type Upload = { id: string; name: string };
const initialChild = { nama_lengkap: "", nik: "", tempat_lahir: "", tanggal_lahir: "", jenis_kelamin: "", alamat: "" };
const initialParent = { nama_ayah: "", nama_ibu: "", pekerjaan_ayah: "", pekerjaan_ibu: "", no_hp: "", nama_wali: "", hubungan_wali: "" };
export function RegistrationWizard({ period, today, phone }: { period: Period; today: string; phone: string }) {
  const [child, setChild] = useState<Record<string, string>>(initialChild);
  const [parent, setParent] = useState<Record<string, string>>({ ...initialParent, no_hp: phone });
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState<Partial<Record<DocumentKind, File>>>({});
  const [uploads, setUploads] = useState<Partial<Record<DocumentKind, Upload>>>({});
  const [busy, setBusy] = useState("");
  const [consent, setConsent] = useState(false);
  const leaving = useRef(false);
  const locked = useRef(false);
  const dirty = Object.values(child).some(Boolean) || Object.values(files).some(Boolean);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => { if (dirty && !leaving.current) event.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const age = validCalendarDate(child.tanggal_lahir) && child.tanggal_lahir <= today ? calculateAge(child.tanggal_lahir, today) : null;
  function validateData() {
    const parsed = registrationDataSchema.safeParse({ anak: child, orang_tua: parent });
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map(i => [i.path.join("."), i.message])));
      setMessage("Periksa kembali isian yang ditandai.");return false;
    }
    setErrors({});setMessage("");return true;
  }
  function field(section: Section, name: string, label: string, options: { max?: number; type?: string; optional?: boolean } = {}) {
    const values = section === "anak" ? child : parent;
    const update = section === "anak" ? setChild : setParent;
    const id = section + "-" + name;
    const error = errors[section + "." + name];
    return <div className="field" key={id}><label htmlFor={id}>{label}{options.optional ? " (opsional)" : " *"}</label>
      <input id={id} name={id} type={options.type || "text"} value={values[name]} maxLength={options.max} max={options.type === "date" ? today : undefined}
        required={!options.optional} inputMode={name === "nik" ? "numeric" : undefined} autoComplete="off" disabled={Boolean(busy)}
        onChange={e => update(old => ({ ...old, [name]: e.target.value }))} aria-invalid={Boolean(error)} aria-describedby={error ? id + "-error" : undefined} />
      {error && <span className="field-error" id={id + "-error"}>{error}</span>}
    </div>;
  }
  async function chooseFile(kind: DocumentKind, file: File | undefined) {
    const old = uploads[kind];setUploads(v => ({ ...v, [kind]: undefined }));
    setFiles(v => ({ ...v, [kind]: file }));setMessage("");
    if (old) { try { await discardUpload(old.id); } catch { /* Antrean kedaluwarsa dapat dibersihkan ulang. */ } }
    if (file) { const error = validateDocumentMeta(kind, file);if (error) setMessage(documentLabels[kind] + ": " + error); }
  }
  async function uploadFile(kind: DocumentKind) {
    const file = files[kind];if (!file || locked.current) return;
    const error = validateDocumentMeta(kind, file);if (error) { setMessage(documentLabels[kind] + ": " + error);return; }
    locked.current = true;setBusy(kind);setMessage("");
    try {
      if (uploads[kind]) { const discard = await discardUpload(uploads[kind]!.id);if (!discard.ok) throw new Error(discard.message); }
      setUploads(v => ({ ...v, [kind]: undefined }));
      const form = new FormData();form.set("jenis_dokumen", kind);form.set("berkas", file);
      const response = await fetch("/api/dokumen/unggah", { method: "POST", body: form });
      const result: { id?: string; name?: string; message?: string } = await response.json();
      if (!response.ok || !result.id) throw new Error(result.message || "Unggah gagal. Coba kembali.");
      setUploads(v => ({ ...v, [kind]: { id: result.id!, name: file.name } }));
    } catch (e) { setMessage(e instanceof Error ? e.message : "Koneksi terputus. Coba unggah kembali."); }
    finally { locked.current = false;setBusy(""); }
  }
  async function send() {
    if (locked.current || !validateData()) { if (!locked.current) setStep(1);return; }
    const input = { anak: child, orang_tua: parent, id_periode: period.id_periode, unggahan: documentKinds.map(k => uploads[k]?.id), persetujuan: consent };
    const check = submissionSchema.safeParse(input);
    if (!check.success) { setMessage(check.error.issues[0]?.message || "Periksa dokumen dan persetujuan.");return; }
    locked.current = true;setBusy("kirim");setMessage("");
    try {
      const result = await submitRegistration(input);
      if (result.ok && result.id) { leaving.current = true;window.location.assign(new URL("/orang-tua/status/" + result.id + "?terkirim=1", window.location.origin).href);return; }
      setMessage(result.message || "Pengiriman belum berhasil.");
    } catch { setMessage("Respons belum diterima. Isian tetap tersedia; periksa dashboard sebelum mengirim ulang."); }
    locked.current = false;setBusy("");
  }
  return <>
    <p className="eyebrow">PENDAFTARAN TAHUN AJARAN {period.tahun_ajaran}</p><h1>Formulir pendaftaran siswa baru</h1>
    <p className="lead">Lengkapi ketiga langkah. Isian tetap tersedia saat kembali ke langkah sebelumnya, selama halaman ini tidak ditutup atau dimuat ulang.</p>
    <ol className="registration-stepper" aria-label="Langkah pendaftaran">{["Data anak & orang tua", "Unggah dokumen", "Persetujuan & kirim"].map((label, index) =>
      <li key={label} aria-current={step === index + 1 ? "step" : undefined}><span>{index + 1}</span>{label}</li>)}</ol>
    {message && <div tabIndex={-1}><Alert>{message}</Alert></div>}
    {step === 1 && <form noValidate onSubmit={e => { e.preventDefault();if (validateData()) { setStep(2);window.scrollTo(0, 0); } }}>
      <Card><h2>Data calon peserta didik</h2><p className="muted">Kolom bertanda * wajib diisi. NIK disimpan sebagai teks agar angka nol di depan tetap utuh.</p>
        {field("anak", "nama_lengkap", "Nama lengkap anak", { max: 100 })}
        <div className="two-columns">{field("anak", "nik", "NIK anak", { max: 16 })}{field("anak", "tempat_lahir", "Tempat lahir", { max: 50 })}</div>
        <div className="two-columns">{field("anak", "tanggal_lahir", "Tanggal lahir", { type: "date" })}
          <div className="field"><label htmlFor="jenis-kelamin">Jenis kelamin *</label><select id="jenis-kelamin" required value={child.jenis_kelamin} onChange={e => setChild(v => ({ ...v, jenis_kelamin: e.target.value }))} aria-invalid={Boolean(errors["anak.jenis_kelamin"])}>
            <option value="">Pilih jenis kelamin</option><option value="L">Laki-laki</option><option value="P">Perempuan</option></select>
            {errors["anak.jenis_kelamin"] && <span className="field-error">{errors["anak.jenis_kelamin"]}</span>}</div></div>
        <div className="field"><label htmlFor="alamat-anak">Alamat lengkap *</label><textarea id="alamat-anak" value={child.alamat} maxLength={5000} required rows={3}
          onChange={e => setChild(v => ({ ...v, alamat: e.target.value }))} aria-invalid={Boolean(errors["anak.alamat"])} />{errors["anak.alamat"] && <span className="field-error">{errors["anak.alamat"]}</span>}</div>
        <div aria-live="polite">{age && <Alert success={Boolean(age.group)}>Usia sementara: {age.years} tahun {age.months} bulan. {age.group ? "Kelompok " + age.group + "." : "Usia di luar rentang 4–kurang dari 6 tahun. Pendaftaran tetap boleh dikirim; kelompok ditentukan Admin saat verifikasi."} Usia dan kelompok dihitung ulang oleh server pada tanggal pengiriman WIB.</Alert>}</div>
      </Card><Card><h2>Data orang tua/wali</h2><div className="two-columns">{field("orang_tua", "nama_ayah", "Nama ayah", { max: 100 })}{field("orang_tua", "nama_ibu", "Nama ibu", { max: 100 })}
        {field("orang_tua", "pekerjaan_ayah", "Pekerjaan ayah", { max: 100, optional: true })}{field("orang_tua", "pekerjaan_ibu", "Pekerjaan ibu", { max: 100, optional: true })}</div>
        {field("orang_tua", "no_hp", "Nomor HP orang tua/wali", { type: "tel", max: 15 })}
        <div className="two-columns">{field("orang_tua", "nama_wali", "Nama wali", { max: 100, optional: true })}{field("orang_tua", "hubungan_wali", "Hubungan wali dengan anak", { max: 30, optional: true })}</div>
        <p className="muted">Apabila hanya memiliki wali dan data ayah/ibu tidak tersedia, hubungi Admin untuk penjelasan isian. Jangan mengisi nama rekaan.</p>
      </Card><Button type="submit">Lanjut ke unggah dokumen</Button>
    </form>}
    {step === 2 && <><Card><h2>Unggah dokumen persyaratan</h2><p>Unggah berkas satu per satu. Dokumen disimpan privat dan hanya dapat diakses oleh pemilik pendaftaran serta Admin.</p>
      {documentKinds.map(kind => <div className="upload-item" key={kind}><label htmlFor={kind}><strong>{documentLabels[kind]} *</strong></label>
        <p className="muted">{kind === "pas_foto" ? "JPG/PNG, maksimal 1 MB." : "PDF/JPG, maksimal 2 MB."}</p>
        <input id={kind} type="file" accept={kind === "pas_foto" ? ".jpg,.jpeg,.png" : ".pdf,.jpg,.jpeg"} disabled={Boolean(busy)}
          onChange={e => void chooseFile(kind, e.target.files?.[0])} />
        <p className="muted">{uploads[kind] ? "Berhasil diunggah: " + uploads[kind]!.name : files[kind] ? "Dipilih: " + files[kind]!.name : "Belum ada berkas dipilih."}</p>
        <Button type="button" className="secondary" disabled={!files[kind] || Boolean(busy)} onClick={() => void uploadFile(kind)}>{busy === kind ? "Mengunggah…" : uploads[kind] ? "Unggah ulang" : "Unggah " + documentLabels[kind]}</Button>
      </div>)}
      <p className="muted">Unggahan sementara berlaku 60 menit. Jika melewati waktu tersebut, unggah ulang sebelum mengirim.</p>
      <Button type="button" className="secondary" disabled={Boolean(busy)} onClick={async () => { setBusy("bersih");try { const result = await discardUpload(null);setMessage(result.message); } catch { setMessage("Pembersihan belum berhasil."); } finally { setBusy(""); } }}>Bersihkan unggahan kedaluwarsa</Button>
    </Card><div className="button-row"><Button type="button" className="secondary" disabled={Boolean(busy)} onClick={() => setStep(1)}>Kembali ke data anak</Button>
      <Button type="button" disabled={Boolean(busy) || !documentKinds.every(k => uploads[k])} onClick={() => { setMessage("");setStep(3);window.scrollTo(0, 0); }}>Lanjut ke persetujuan</Button></div></>}
    {step === 3 && <><Card><h2>Periksa kembali data pendaftaran</h2><dl><dt>Nama anak</dt><dd>{child.nama_lengkap}</dd><dt>NIK</dt><dd>{child.nik}</dd><dt>Tempat, tanggal lahir</dt><dd>{child.tempat_lahir}, {child.tanggal_lahir}</dd><dt>Jenis kelamin</dt><dd>{child.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"}</dd><dt>Alamat</dt><dd>{child.alamat}</dd>
      <dt>Nama ayah</dt><dd>{parent.nama_ayah}</dd><dt>Nama ibu</dt><dd>{parent.nama_ibu}</dd><dt>Pekerjaan ayah</dt><dd>{parent.pekerjaan_ayah || "—"}</dd><dt>Pekerjaan ibu</dt><dd>{parent.pekerjaan_ibu || "—"}</dd><dt>Nomor HP</dt><dd>{parent.no_hp}</dd><dt>Wali</dt><dd>{parent.nama_wali || "—"} {parent.hubungan_wali}</dd><dt>Kelompok sementara</dt><dd>{age?.group || "Menunggu penetapan Admin"}</dd></dl>
      <h3>Dokumen</h3><ul>{documentKinds.map(k => <li key={k}>{documentLabels[k]}: {uploads[k]?.name || "Belum diunggah"}</li>)}</ul>
      <label className="consent"><input type="checkbox" checked={consent} disabled={Boolean(busy)} onChange={e => setConsent(e.target.checked)} />
        <span>Saya menyatakan data yang diisi benar dan menyetujui penggunaan data pribadi anak serta orang tua/wali untuk keperluan proses PPDB KB Puspa Ligar.</span></label>
      <p className="muted">Nomor pendaftaran diterbitkan setelah pengiriman berhasil. Pengiriman formulir bukan keputusan penerimaan.</p>
    </Card><div className="button-row"><Button type="button" className="secondary" disabled={Boolean(busy)} onClick={() => setStep(2)}>Kembali ke unggah dokumen</Button>
      <Button type="button" disabled={Boolean(busy) || !consent || !documentKinds.every(k => uploads[k])} onClick={() => void send()}>{busy === "kirim" ? "Mengirim pendaftaran…" : "Kirim pendaftaran"}</Button></div></>}
  </>;
}
```

## src/components/session-monitor.tsx

```tsx
"use client";
import { useEffect, useRef, useState } from "react";
import { IDLE_SECONDS } from "@/lib/session-token";
import { Button } from "@/components/ui";

export function SessionMonitor({ initialLastSeen }: { initialLastSeen: string }) {
  const [seconds, setSeconds] = useState(IDLE_SECONDS);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const lastSeen = useRef(Date.parse(initialLastSeen));
  useEffect(() => {
    lastSeen.current = Date.parse(initialLastSeen);
    let lastAttempt = 0;
    let lastPoll = 0;
    let busy = false;
    let disposed = false;
    const controller = new AbortController();
    async function sync(touch: boolean) {
      if (busy || disposed) return;
      busy = true;
      try {
        const res = await fetch("/api/sesi", {
          method: touch ? "POST" : "GET", cache: "no-store", signal: controller.signal,
        });
        if (res.status === 401) { window.location.replace("/login?alasan=sesi"); return; }
        if (!res.ok) throw new Error();
        const value: { lastSeen: string } = await res.json();
        if (!disposed) { lastSeen.current = Date.parse(value.lastSeen); setMessage(""); }
      } catch {
        if (!disposed) setMessage("Sesi belum dapat diperiksa. Periksa koneksi Anda.");
      } finally { busy = false; }
    }
    function activity(event: Event) {
      if (!event.isTrusted || document.hidden || Date.now() - lastAttempt < 30000) return;
      lastAttempt = Date.now();
      void sync(true);
    }
    function visibility() { if (!document.hidden) void sync(false); }
    const interval = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((lastSeen.current + IDLE_SECONDS * 1000 - Date.now()) / 1000));
      setSeconds(left);
      if (!left) window.location.replace("/login?alasan=sesi");
      // GET hanya memeriksa, tidak memperpanjang aktivitas di server.
      if (!document.hidden && Date.now() - lastPoll > 30000) {
        lastPoll = Date.now(); void sync(false);
      }
    }, 1000);
    document.addEventListener("pointerdown", activity);
    document.addEventListener("keydown", activity);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      disposed = true; controller.abort(); window.clearInterval(interval);
      document.removeEventListener("pointerdown", activity);
      document.removeEventListener("keydown", activity);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [initialLastSeen]);
  async function extend() {
    setPending(true);
    try {
      const res = await fetch("/api/sesi", { method: "POST" });
      if (res.status === 401) { window.location.replace("/login?alasan=sesi"); return; }
      if (!res.ok) throw new Error();
      const value: { lastSeen: string } = await res.json();
      lastSeen.current = Date.parse(value.lastSeen);
      setSeconds(IDLE_SECONDS);setMessage("");setPending(false);
    } catch { setMessage("Sesi belum dapat diperpanjang. Coba kembali."); setPending(false); }
  }
  return <>
    {message && <p className="session-note" role="status">{message}</p>}
    {seconds <= 120 && <div className="session-warning" role="alert">
      <p>Sesi berakhir dalam {seconds} detik karena tidak ada aktivitas.</p>
      <Button type="button" onClick={extend} disabled={pending}>Tetap masuk</Button>
    </div>}
  </>;
}
```

## src/components/settings-forms.tsx

```tsx
"use client";
import { useActionState, useState } from "react";
import { periodeAction } from "@/actions/periode";
import { informasiAction } from "@/actions/informasi";
import { periodSchema, infoSchema, infoKeys } from "@/lib/validations/periode";
import { Alert, Button, Input, Select } from "@/components/ui";
import type { ActionResult, Period, SchoolInfo } from "@/types/domain";

export function PeriodForm({ period }: { period?: Period }) {
  const [state, action, pending] = useActionState(periodeAction, {} as ActionResult);
  const [errors, setErrors] = useState<Record<string, string[] | undefined> | null>(null);
  const fields = errors ?? state.fields ?? {};
  return <form action={action} noValidate onSubmit={e => {
    const p = periodSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!p.success) { e.preventDefault(); setErrors(p.error.flatten().fieldErrors); } else setErrors(null);
  }}>
    {state.message && <Alert success={state.ok}>{state.message}</Alert>}
    <input type="hidden" name="id_periode" value={period?.id_periode || ""} />
    <Input id="tahun_ajaran" label="Tahun ajaran" placeholder="2026/2027" maxLength={9} defaultValue={period?.tahun_ajaran} error={fields.tahun_ajaran?.[0]} required />
    <div className="two-columns"><Input id="tanggal_mulai" label="Tanggal pembukaan" type="date" defaultValue={period?.tanggal_mulai} error={fields.tanggal_mulai?.[0]} required />
      <Input id="tanggal_akhir" label="Tanggal penutupan" type="date" defaultValue={period?.tanggal_akhir} error={fields.tanggal_akhir?.[0]} required /></div>
    <p className="muted">Tanggal dihitung menurut WIB. Tanggal awal dan akhir termasuk masa pendaftaran.</p>
    <Button disabled={pending}>{pending ? "Menyimpan…" : period ? "Simpan perubahan periode" : "Tambah periode"}</Button>
  </form>;
}
export function InfoForm({ info }: { info?: SchoolInfo }) {
  const [content, setContent] = useState(info?.isi || "");
  const [state, action, pending] = useActionState(informasiAction, {} as ActionResult);
  const [errors, setErrors] = useState<Record<string, string[] | undefined> | null>(null);
  const fields = errors ?? state.fields ?? {};
  return <form action={action} noValidate onSubmit={e => {
    const p = infoSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!p.success) { e.preventDefault(); setErrors(p.error.flatten().fieldErrors); } else setErrors(null);
  }}>
    {state.message && <Alert success={state.ok}>{state.message}</Alert>}
    <Select id="kunci" label="Bagian informasi" defaultValue={info?.kunci || "profil"}>
      {infoKeys.map(k => <option key={k} value={k}>{k.replaceAll("_", " ")}</option>)}
    </Select>
    <Input id="judul" label="Judul" defaultValue={info?.judul} maxLength={100} required error={fields.judul?.[0]} />
    <div className="field"><label htmlFor="isi">Isi informasi</label>
      <textarea id="isi" name="isi" rows={7} maxLength={20000} value={content} onChange={event => setContent(event.target.value)} required aria-invalid={Boolean(fields.isi)} aria-describedby={fields.isi ? "isi-error" : undefined} />
      {fields.isi && <span id="isi-error" className="field-error">{fields.isi[0]}</span>}
    </div>
    <Button disabled={pending}>{pending ? "Menyimpan…" : "Simpan informasi"}</Button>
  </form>;
}
```

## src/components/shell.tsx

```tsx
import type { ReactNode } from "react";
import { PageLink as Link } from "@/components/page-link";
import Image from "next/image";
import { logoutAction } from "@/actions/auth";
import { SessionMonitor } from "@/components/session-monitor";
import type { SessionUser } from "@/types/domain";
const menus = {
  orang_tua: [["Dashboard", "/orang-tua"], ["Formulir pendaftaran", "/orang-tua/pendaftaran"]],
  admin: [["Dashboard", "/admin"], ["Periode & informasi", "/admin/periode"], ["Kelola akun internal", "/admin/akun"]],
  kepala_sekolah: [["Dashboard Kepala Sekolah", "/kepala-sekolah"]],
};
export function Shell({ user, children }: { user: SessionUser; children: ReactNode }) {
  return <div className="portal">
    <aside className="sidebar"><Link href="/" className="brand"><Image src="/logo.jpeg" width={44} height={44} alt="Logo KB Puspa Ligar" /><span>KB Puspa Ligar<small>PORTAL PPDB</small></span></Link>
      <nav aria-label="Menu portal">{menus[user.peran].map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</nav>
      <div className="sidebar-user"><strong>{user.nama_lengkap}</strong><small>{user.peran.replaceAll("_", " ")}</small>
        <form action={logoutAction}><button type="submit" className="logout">Keluar</button></form>
      </div>
    </aside>
    <div className="portal-body"><header className="portal-top"><Link href="/">Beranda publik</Link><span>{user.nama_lengkap}</span></header>
      <main className="portal-main">{children}</main></div>
    <SessionMonitor initialLastSeen={user.last_seen} />
  </div>;
}
```

## src/components/ui.tsx

```tsx
"use client";
import { useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type SelectHTMLAttributes, type ReactNode } from "react";
export function Button({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={"button " + className} {...props} />;
}
export function Input({ id, label, error, defaultValue, onChange, ...props }: InputHTMLAttributes<HTMLInputElement> & { id: string; label: string; error?: string }) {
  const [value, setValue] = useState(defaultValue ?? "");
  return <div className="field"><label htmlFor={id}>{label}</label>
    <input value={value} onChange={event => { setValue(event.target.value); onChange?.(event); }} id={id} name={id} aria-invalid={Boolean(error)} aria-describedby={error ? id + "-error" : undefined} {...props} />
    {error && <span id={id + "-error"} className="field-error">{error}</span>}
  </div>;
}
export function Select({ id, label, children, defaultValue, onChange, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { id: string; label: string; children: ReactNode }) {
  const [value, setValue] = useState(defaultValue);
  return <div className="field"><label htmlFor={id}>{label}</label><select value={value} onChange={event => { setValue(event.target.value); onChange?.(event); }} id={id} name={id} {...props}>{children}</select></div>;
}
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={"card " + className}>{children}</section>;
}
export function Alert({ children, success = false }: { children: ReactNode; success?: boolean }) {
  return <div className={"alert " + (success ? "success" : "")} role="status">{children}</div>;
}
export function Badge({ children }: { children: ReactNode }) {
  return <span className="badge">{children}</span>;
}
```

## src/components/user-form.tsx

```tsx
"use client";
import { useActionState, useRef, useState } from "react";
import { userAction } from "@/actions/user";
import { internalUserSchema } from "@/lib/validations/auth";
import { Alert, Button, Input, Select } from "@/components/ui";
import type { ActionResult, InternalUser } from "@/types/domain";
export function UserForm({ user, self }: { user?: InternalUser; self: number }) {
  const [state, action, pending] = useActionState(userAction, {} as ActionResult);
  const [errors, setErrors] = useState<Record<string, string[] | undefined> | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const confirmed = useRef(false);
  const fields = errors ?? state.fields ?? {};
  return <><form ref={formRef} action={action} noValidate onSubmit={e => {
    const form = new FormData(e.currentTarget);
    const parsed = internalUserSchema.safeParse(Object.fromEntries(form));
    if (!parsed.success) { e.preventDefault(); setErrors(parsed.error.flatten().fieldErrors); return; }
    setErrors(null);
    if (user && parsed.data.status_akun === "nonaktif" && user.status_akun !== "nonaktif" && !confirmed.current) {
      e.preventDefault(); dialog.current?.showModal(); return;
    }
    confirmed.current = false;
  }}>
    {state.message && <Alert success={state.ok}>{state.message}</Alert>}
    <input type="hidden" name="id_user" value={user?.id_user || ""} />
    <Input id="nama_lengkap" label="Nama lengkap" maxLength={100} defaultValue={user?.nama_lengkap} error={fields.nama_lengkap?.[0]} required />
    <Input id="email" label="Email" type="email" maxLength={100} defaultValue={user?.email} error={fields.email?.[0]} required />
    <Input id="no_hp" label="Nomor HP" type="tel" maxLength={15} defaultValue={user?.no_hp} error={fields.no_hp?.[0]} required />
    <div className="two-columns">
      <Select id="peran" label="Peran" defaultValue={user?.peran || "admin"}>
        <option value="admin">Admin</option><option value="kepala_sekolah" disabled={user?.id_user === self}>Kepala Sekolah</option>
      </Select>
      <Select id="status_akun" label="Status akun" defaultValue={user?.status_akun || "aktif"}>
        <option value="aktif">Aktif</option><option value="nonaktif" disabled={user?.id_user === self}>Nonaktif</option>
      </Select>
    </div>
    <Input id="password" label={user ? "Kata sandi baru bila ingin diubah" : "Kata sandi awal"} type="password" autoComplete="new-password" maxLength={72} error={fields.password?.[0]} required={!user} />
    <Button disabled={pending}>{pending ? "Menyimpan…" : "Simpan akun"}</Button>
  </form>
  <dialog ref={dialog} aria-labelledby="confirm-title">
    <h2 id="confirm-title">Nonaktifkan akun ini?</h2><p>Pemilik akun akan keluar dan tidak dapat masuk kembali selama akun nonaktif.</p>
    <div className="button-row"><Button type="button" className="secondary" onClick={() => dialog.current?.close()}>Batal</Button>
      <Button type="button" onClick={() => { confirmed.current = true; dialog.current?.close(); formRef.current?.requestSubmit(); }}>Ya, nonaktifkan</Button></div>
  </dialog></>;
}
```

## src/emails/pendaftaran.tsx

```tsx
import { Html, Head, Body, Container, Heading, Text } from "@react-email/components";
export function RegistrationEmail({ number, status }: { number: string; status: string }) {
  return <Html lang="id"><Head /><Body><Container><Heading>PPDB KB Puspa Ligar</Heading>
    <Text>Pendaftaran dengan nomor {number} berhasil dicatat.</Text><Text>Status: {status}.</Text>
    <Text>Masuk ke akun PPDB Anda untuk melihat status dan mengunduh bukti pendaftaran. Bukti pendaftaran bukan keputusan penerimaan.</Text>
  </Container></Body></Html>;
}
```

## src/emails/reset-password.tsx

```tsx
import { Html, Head, Preview, Body, Container, Heading, Text, Link } from "@react-email/components";
export function ResetPasswordEmail({ url }: { url: string }) {
  return <Html lang="id"><Head /><Preview>Atur ulang kata sandi PPDB KB Puspa Ligar</Preview>
    <Body><Container><Heading>Atur ulang kata sandi</Heading>
      <Text>Kami menerima permintaan pengaturan ulang kata sandi akun PPDB KB Puspa Ligar.</Text>
      <Link href={url}>Buat kata sandi baru</Link>
      <Text>Tautan berlaku selama 60 menit dan hanya dapat digunakan satu kali. Abaikan email ini jika Anda tidak mengajukannya.</Text>
    </Container></Body></Html>;
}
```

## src/lib/constants.ts

```typescript
export const SESSION_IDLE_TIMEOUT_SECONDS = 15 * 60;

export const DOCUMENT_LIMITS = {
  kartuKeluarga: { maxBytes: 2 * 1024 * 1024, mimeTypes: ["application/pdf", "image/jpeg"] },
  aktaKelahiran: { maxBytes: 2 * 1024 * 1024, mimeTypes: ["application/pdf", "image/jpeg"] },
  pasFoto: { maxBytes: 1024 * 1024, mimeTypes: ["image/jpeg", "image/png"] },
} as const;
```

## src/lib/dates.ts

```typescript
export function jakartaDate(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}
export function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" })
    .format(new Date(value + "T00:00:00Z"));
}
export function periodIsActive(start: string, end: string, today = jakartaDate()) {
  return start <= today && today <= end;
}
```

## src/lib/limited-form.ts

```typescript
import "server-only";
export async function limitedFormData(request: Request, limit: number) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Permintaan kosong.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const part = await reader.read();
      if (part.done) break;
      size += part.value.byteLength;
      if (size > limit) { await reader.cancel();throw new Error("Permintaan terlalu besar."); }
      chunks.push(part.value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset);offset += chunk.length; }
  return new Response(bytes, { headers: { "Content-Type": request.headers.get("content-type") || "" } }).formData();
}
```

## src/lib/security.ts

```typescript
import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { database } from "@/lib/supabase";

export async function consumeLimit(scope: string, identifier: string, limit: number, seconds: number) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("Konfigurasi keamanan belum lengkap.");
  const key = createHmac("sha256", secret).update(scope + ":" + identifier).digest("hex");
  const { data, error } = await database().rpc("consume_rate_limit", {
    p_key: key, p_limit: limit, p_seconds: seconds,
  });
  if (error) throw new Error("Pemeriksaan keamanan belum tersedia.");
  return data === true;
}
export async function requestAddress() {
  const h = await headers();
  // Vercel menimpa header ini. Instalasi di belakang proxy lain harus mengatur trust proxy.
  if (process.env.VERCEL) return h.get("x-vercel-forwarded-for")?.split(",")[0].trim() || "unknown";
  return "local";
}
export async function requireSameOrigin() {
  const h = await headers();
  const expected = process.env.APP_URL;
  if (!expected) throw new Error("Permintaan tidak diizinkan.");
  const target = new URL(expected);
  const origin = h.get("origin");
  if (origin) {
    if (origin !== target.origin) throw new Error("Permintaan tidak diizinkan.");
    return;
  }
  // Fetch same-origin dapat tidak menyertakan Origin. Fetch Metadata ditetapkan
  // browser; same-site/cross-site tidak diterima. Host harus tepat sesuai APP_URL.
  if (h.get("sec-fetch-site") !== "same-origin" || h.get("host") !== target.host) {
    throw new Error("Permintaan tidak diizinkan.");
  }
}
```

## src/lib/session-token.ts

```typescript
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "ppdb_session";
export const IDLE_SECONDS = 15 * 60;
export const DASHBOARD_BY_ROLE = {
  orang_tua: "/orang-tua", admin: "/admin", kepala_sekolah: "/kepala-sekolah",
} as const;

function signingKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET minimal 32 karakter.");
  return new TextEncoder().encode(secret);
}
export async function signSession(id: string) {
  return new SignJWT({ sid: id }).setProtectedHeader({ alg: "HS256" })
    .setIssuer("ppdb-kb-puspa-ligar").setAudience("ppdb-web")
    .setIssuedAt().setExpirationTime("1d").sign(signingKey());
}
export async function verifySessionToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, signingKey(), {
      algorithms: ["HS256"], issuer: "ppdb-kb-puspa-ligar", audience: "ppdb-web",
    });
    return typeof payload.sid === "string" && /^[a-f0-9-]{36}$/.test(payload.sid) ? payload.sid : null;
  } catch { return null; }
}
```

## src/lib/session.ts

```typescript
import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import { database } from "@/lib/supabase";
import { SESSION_COOKIE, signSession, verifySessionToken } from "@/lib/session-token";
import { roles, type SessionUser, type UserRole } from "@/types/domain";

export async function currentSession(touch = false): Promise<{ id: string; user: SessionUser } | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const id = await verifySessionToken(token);
  if (!id) return null;
  const { data, error } = await database().rpc("session_user", { p_id: id, p_touch: touch });
  if (error) throw new Error("Pemeriksaan sesi gagal. Coba kembali.");
  const row = data?.[0] as SessionUser | undefined;
  if (!row || !roles.includes(row.peran)) return null;
  if (touch) {
    (await cookies()).set(SESSION_COOKIE, await signSession(id), {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 86400,
    });
  }
  return { id, user: row };
}
export async function requireUser(allowed?: readonly UserRole[], touch = false) {
  const session = await currentSession(touch);
  if (!session) redirect("/login?alasan=sesi");
  if (allowed && !allowed.includes(session.user.peran)) redirect("/akses-ditolak");
  return session.user;
}
export async function createSession(userId: number) {
  const id = randomUUID();
  const { error } = await database().rpc("open_session", { p_id: id, p_user: userId });
  if (error) throw new Error("Sesi belum dapat dibuat.");
  const token = await signSession(id);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax",
    path: "/", maxAge: 86400,
  });
}
export async function endSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  const id = token ? await verifySessionToken(token) : null;
  if (id) {
    const { error } = await database().rpc("close_session", { p_id: id });
    if (error) throw new Error("Belum dapat mengakhiri sesi. Coba kembali.");
  }
  jar.delete(SESSION_COOKIE);
}
```

## src/lib/supabase/server.ts

```typescript
export { database as createServerDatabaseClient } from "@/lib/supabase";
```

## src/lib/supabase.ts

```typescript
import "server-only";
import { createClient } from "@supabase/supabase-js";

export function databaseConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function database() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Layanan data belum dikonfigurasi.");
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
}
```

## src/lib/validations/auth.ts

```typescript
import { z } from "zod";

export const emailField = z.string().trim().toLowerCase().min(1, "Email wajib diisi.")
  .max(100, "Email maksimal 100 karakter.").email("Format email tidak valid.");
export const nameField = z.string().trim().min(1, "Nama wajib diisi.").max(100, "Nama maksimal 100 karakter.");
export const phoneField = z.string().trim().min(1, "Nomor HP wajib diisi.")
  .max(15, "Nomor HP maksimal 15 karakter.").regex(/^\+?[0-9]{8,15}$/, "Gunakan nomor HP aktif berisi 8–15 digit.");
// Keputusan teknis: bcrypt membaca paling banyak 72 byte, diperiksa kembali di server.
export const passwordField = z.string().min(8, "Kata sandi minimal 8 karakter.").max(72, "Kata sandi maksimal 72 karakter.")
  .refine(v => new TextEncoder().encode(v).length <= 72, "Kata sandi maksimal 72 byte UTF-8.");
export const registerSchema = z.object({
  nama_lengkap: nameField, email: emailField, no_hp: phoneField,
  password: passwordField, confirmation: z.string(),
}).refine(v => v.password === v.confirmation, { path: ["confirmation"], message: "Konfirmasi kata sandi belum sama." });
export const loginSchema = z.object({ email: emailField, password: z.string().min(1, "Kata sandi wajib diisi.").max(72) });
export const forgotSchema = z.object({ email: emailField });
export const resetSchema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/, "Tautan tidak valid."),
  password: passwordField, confirmation: z.string(),
}).refine(v => v.password === v.confirmation, { path: ["confirmation"], message: "Konfirmasi kata sandi belum sama." });
export const internalUserSchema = z.object({
  id_user: z.union([z.literal(""), z.coerce.number().int().positive()]),
  nama_lengkap: nameField, email: emailField, no_hp: phoneField,
  peran: z.enum(["admin", "kepala_sekolah"]), status_akun: z.enum(["aktif", "nonaktif"]),
  password: z.union([z.literal(""), passwordField]),
}).refine(v => v.id_user !== "" || v.password.length >= 8, { path: ["password"], message: "Kata sandi wajib untuk akun baru." });
```

## src/lib/validations/dokumen.ts

```typescript
import { z } from "zod";
export const documentKinds = ["kartu_keluarga", "akta_kelahiran", "pas_foto"] as const;
export type DocumentKind = typeof documentKinds[number];
export const documentKindSchema = z.enum(documentKinds);
export const documentLabels: Record<DocumentKind, string> = {
  kartu_keluarga: "Kartu Keluarga", akta_kelahiran: "Akta Kelahiran", pas_foto: "Pas Foto Anak",
};
export function validateDocumentMeta(kind: DocumentKind, file: { name: string; size: number; type: string }) {
  const extension = file.name.split(".").pop()?.toLowerCase();
  const match = file.type === "application/pdf" ? extension === "pdf"
    : file.type === "image/jpeg" ? extension === "jpg" || extension === "jpeg"
    : file.type === "image/png" ? extension === "png" : false;
  const limit = kind === "pas_foto" ? 1048576 : 2097152;
  const allowed = kind === "pas_foto" ? ["image/jpeg", "image/png"] : ["application/pdf", "image/jpeg"];
  if (!allowed.includes(file.type) || !match) return kind === "pas_foto" ? "Gunakan JPG atau PNG." : "Gunakan PDF atau JPG.";
  if (!file.size || file.size > limit) return `Ukuran berkas harus lebih dari 0 dan maksimal ${limit / 1048576} MB.`;
  if (file.name.length > 150 || /[\u0000-\u001f\u007f]/.test(file.name)) return "Nama berkas tidak valid atau lebih dari 150 karakter.";
  return null;
}
// Pemeriksaan magic bytes di server melengkapi MIME dan ekstensi dari metadata.
export function validDocumentBytes(mime: string, bytes: Uint8Array) {
  if (mime === "application/pdf") return new TextDecoder().decode(bytes.slice(0, 5)) === "%PDF-";
  if (mime === "image/jpeg") return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  if (mime === "image/png") return [137,80,78,71,13,10,26,10].every((v, i) => bytes[i] === v);
  return false;
}
```

## src/lib/validations/pendaftaran.ts

```typescript
import { z } from "zod";
import { nameField, phoneField } from "@/lib/validations/auth";
import { validCalendarDate } from "@/lib/validations/periode";
import { jakartaDate } from "@/lib/dates";
const optionalText = (max: number) => z.string().trim().max(max, `Maksimal ${max} karakter.`).transform(v => v || null);
export const childSchema = z.object({
  nama_lengkap: nameField,
  nik: z.string().regex(/^\d{16}$/, "NIK harus tepat 16 digit angka."),
  tempat_lahir: z.string().trim().min(1, "Tempat lahir wajib diisi.").max(50, "Maksimal 50 karakter."),
  tanggal_lahir: z.string().refine(validCalendarDate, "Tanggal lahir tidak valid.")
    .refine(v => v <= jakartaDate(), "Tanggal lahir tidak boleh di masa depan."),
  jenis_kelamin: z.enum(["L", "P"], { error: "Pilih jenis kelamin." }),
  // Batas teknis input TEXT untuk ukuran permintaan; dapat disesuaikan oleh tim.
  alamat: z.string().trim().min(1, "Alamat wajib diisi.").max(5000, "Alamat maksimal 5.000 karakter."),
});
export const parentSchema = z.object({
  nama_ayah: nameField, nama_ibu: nameField,
  pekerjaan_ayah: optionalText(100), pekerjaan_ibu: optionalText(100), no_hp: phoneField,
  nama_wali: optionalText(100), hubungan_wali: optionalText(30),
});
export const registrationDataSchema = z.object({ anak: childSchema, orang_tua: parentSchema });
export const submissionSchema = registrationDataSchema.extend({
  id_periode: z.number().int().positive(),
  unggahan: z.array(z.string().uuid()).length(3, "Tiga dokumen wajib diunggah.").refine(v => new Set(v).size === 3, "Dokumen tidak lengkap."),
  persetujuan: z.literal(true, { error: "Persetujuan wajib dicentang." }),
});
export type RegistrationValues = z.input<typeof registrationDataSchema>;
```

## src/lib/validations/periode.ts

```typescript
import { z } from "zod";
export function validCalendarDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}
export const dateField = z.string().refine(validCalendarDate, "Tanggal tidak valid.");
export const periodSchema = z.object({
  id_periode: z.union([z.literal(""), z.coerce.number().int().positive()]),
  tahun_ajaran: z.string().regex(/^\d{4}\/\d{4}$/, "Gunakan format 2026/2027."),
  tanggal_mulai: dateField, tanggal_akhir: dateField,
}).refine(v => Number(v.tahun_ajaran.slice(5)) === Number(v.tahun_ajaran.slice(0, 4)) + 1,
  { path: ["tahun_ajaran"], message: "Tahun ajaran harus dua tahun berurutan." })
.refine(v => v.tanggal_akhir >= v.tanggal_mulai, { path: ["tanggal_akhir"], message: "Tanggal tutup tidak boleh lebih awal dari tanggal buka." });
export const infoKeys = ["profil", "visi", "misi", "kontak", "persyaratan", "jadwal", "tahun_ajaran"] as const;
export const infoSchema = z.object({
  kunci: z.enum(infoKeys), judul: z.string().trim().min(1, "Judul wajib diisi.").max(100),
  isi: z.string().trim().min(1, "Isi wajib diisi.").max(20000, "Isi maksimal 20.000 karakter."),
});
```

## src/proxy.ts

```typescript
import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken, SESSION_COOKIE, DASHBOARD_BY_ROLE } from "@/lib/session-token";
import { database } from "@/lib/supabase";
import { roles, type SessionUser } from "@/types/domain";
import { jakartaDate } from "@/lib/dates";

// Next.js 16 memakai proxy.ts sebagai entry point pengganti konvensi middleware.ts.
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const id = token ? await verifySessionToken(token) : null;
  if (!id) {
    const res = NextResponse.redirect(new URL("/login?alasan=sesi", request.url));
    res.cookies.delete(SESSION_COOKIE);
    return res;
  }
  try {
    const { data, error } = await database().rpc("session_user", { p_id: id, p_touch: false });
    if (error) return new NextResponse("Layanan sesi belum tersedia. Silakan coba kembali.", { status: 503 });
    const user = data?.[0] as SessionUser | undefined;
    if (!user || !roles.includes(user.peran)) {
      const res = NextResponse.redirect(new URL("/login?alasan=sesi", request.url));
      res.cookies.delete(SESSION_COOKIE);
      return res;
    }
    const allowed = path.startsWith("/admin") ? user.peran === "admin"
      : path.startsWith("/kepala-sekolah") ? user.peran === "kepala_sekolah"
      : user.peran === "orang_tua";
    if (!allowed) return NextResponse.redirect(new URL(DASHBOARD_BY_ROLE[user.peran], request.url));
    if (path === "/orang-tua/pendaftaran") {
      const { data: period, error: periodError } = await database().from("periode_pendaftaran")
        .select("id_periode").lte("tanggal_mulai", jakartaDate()).gte("tanggal_akhir", jakartaDate()).maybeSingle();
      if (periodError) return new NextResponse("Layanan periode belum tersedia.", { status: 503 });
      if (!period) return NextResponse.redirect(new URL("/orang-tua?periode=tutup", request.url));
    }
    return NextResponse.next();
  } catch {
    return new NextResponse("Layanan belum tersedia. Silakan coba kembali.", { status: 503 });
  }
}
export const config = { matcher: ["/orang-tua/:path*", "/admin/:path*", "/kepala-sekolah/:path*"] };
```

## src/services/bukti.tsx

```tsx
import "server-only";
import { Document, Page, Text, View, StyleSheet, renderToBuffer } from "@react-pdf/renderer";
import { database } from "@/lib/supabase";
import { PRIVATE_BUCKET } from "@/services/unggahan";
import type { RegistrationRow, ParentRow } from "@/types/pendaftaran";
import { formatDate } from "@/lib/dates";
import { formatWib } from "@/services/pendaftaran";
const styles = StyleSheet.create({ page: { padding: 40, fontFamily: "Helvetica", fontSize: 11, lineHeight: 1.6 }, title: { fontSize: 18, marginBottom: 4 }, section: { marginTop: 18 }, label: { fontSize: 10, color: "#555555" }, footer: { marginTop: 30, fontSize: 10 } });
function Evidence({ row, parent }: { row: RegistrationRow; parent: ParentRow }) {
  return <Document><Page size="A4" style={styles.page}>
    <Text style={styles.title}>BUKTI PENDAFTARAN</Text><Text>KB Puspa Ligar</Text><Text>{row.no_pendaftaran}</Text>
    <View style={styles.section}><Text style={styles.label}>Data calon peserta didik</Text>
      <Text>Nama: {row.nama_lengkap}</Text><Text>NIK: {row.nik}</Text><Text>Tempat, tanggal lahir: {row.tempat_lahir}, {formatDate(row.tanggal_lahir)}</Text>
      <Text>Jenis kelamin: {row.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"}</Text><Text>Kelompok: {row.kelompok || "Menunggu penetapan Admin"}</Text><Text>Alamat: {row.alamat}</Text>
    </View><View style={styles.section}><Text style={styles.label}>Orang tua/wali</Text><Text>Ayah: {parent.nama_ayah}</Text><Text>Ibu: {parent.nama_ibu}</Text>
      {parent.nama_wali && <Text>Wali: {parent.nama_wali}</Text>}<Text>Nomor HP: {parent.no_hp}</Text></View>
    <View style={styles.section}><Text>Dikirim: {formatWib(row.tanggal_kirim)}</Text><Text>Persetujuan penggunaan data telah diberikan saat pengiriman.</Text></View>
    <Text style={styles.footer}>Bukti ini menyatakan pendaftaran telah dikirim, bukan keputusan penerimaan. Pantau status terbaru melalui akun PPDB. Keputusan penerimaan ditetapkan Kepala KB di luar sistem.</Text>
  </Page></Document>;
}
export async function ensureEvidence(id: number) {
  const db = database();
  const prior = await db.from("bukti_pendaftaran").select("path_pdf").eq("id_pendaftaran", id).maybeSingle();
  if (prior.error) throw new Error("Bukti belum dapat dimuat.");
  if (prior.data) {
    const file = await db.storage.from(PRIVATE_BUCKET).download(prior.data.path_pdf);
    if (!file.error && file.data) return prior.data.path_pdf as string;
  }
  const [reg, parent] = await Promise.all([
    db.from("pendaftaran").select("*").eq("id_pendaftaran", id).single(),
    db.from("data_orang_tua").select("nama_ayah,nama_ibu,no_hp,nama_wali").eq("id_pendaftaran", id).single(),
  ]);
  if (reg.error || parent.error) throw new Error("Bukti belum dapat dibuat.");
  const bytes = await renderToBuffer(<Evidence row={reg.data as RegistrationRow} parent={parent.data as ParentRow} />);
  const path = `bukti/${id}/pendaftaran.pdf`;
  const uploaded = await db.storage.from(PRIVATE_BUCKET).upload(path, bytes, { contentType: "application/pdf", upsert: true });
  if (uploaded.error) throw new Error("Bukti belum dapat disimpan.");
  const saved = await db.from("bukti_pendaftaran").upsert({ id_pendaftaran: id, path_pdf: path }, { onConflict: "id_pendaftaran" });
  if (saved.error) throw new Error("Bukti belum dapat dicatat.");
  return path;
}
```

## src/services/informasi.ts

```typescript
import "server-only";
import { database, databaseConfigured } from "@/lib/supabase";
import { jakartaDate } from "@/lib/dates";
import type { Period, SchoolInfo } from "@/types/domain";
export async function publicData(): Promise<{ period: Period | null; info: SchoolInfo[]; unavailable: boolean }> {
  if (!databaseConfigured()) return { period: null, info: [], unavailable: true };
  try {
    const db = database();
    const [periods, info] = await Promise.all([
      db.from("periode_pendaftaran").select("id_periode,tahun_ajaran,tanggal_mulai,tanggal_akhir")
        .lte("tanggal_mulai", jakartaDate()).gte("tanggal_akhir", jakartaDate()).maybeSingle(),
      db.from("informasi_sekolah").select("kunci,judul,isi").order("id_info"),
    ]);
    if (periods.error || info.error) throw new Error();
    return { period: periods.data, info: info.data || [], unavailable: false };
  } catch { return { period: null, info: [], unavailable: true }; }
}
```

## src/services/kelompok.ts

```typescript
import { jakartaDate } from "@/lib/dates";
export function calculateAge(birth: string, reference = jakartaDate()) {
  const [by, bm, bd] = birth.split("-").map(Number);
  const [ry, rm, rd] = reference.split("-").map(Number);
  let years = ry - by;
  if (rm < bm || (rm === bm && rd < bd)) years--;
  let months = rm - bm - (rd < bd ? 1 : 0);
  months = ((months % 12) + 12) % 12;
  const group: "A" | "B" | null = years >= 4 && years < 5 ? "A" : years >= 5 && years < 6 ? "B" : null;
  return { years, months, group };
}
```

## src/services/notifikasi.tsx

```tsx
import "server-only";
import { Resend } from "resend";
import { database } from "@/lib/supabase";
import { RegistrationEmail } from "@/emails/pendaftaran";
export async function sendRegistrationNotification(id: number) {
  const db = database();
  const { data: registration, error } = await db.from("pendaftaran").select("id_user,no_pendaftaran,status").eq("id_pendaftaran", id).single();
  if (error || !registration) return;
  const { data: notification } = await db.from("notifikasi").select("id_notifikasi,status_email")
    .eq("id_pendaftaran", id).order("id_notifikasi", { ascending: true }).limit(1).maybeSingle();
  if (!notification || notification.status_email === "terkirim") return;
  if (!registration.id_user) return;
  const { data: user } = await db.from("users").select("email").eq("id_user", registration.id_user).single();
  let failure = "Layanan email belum dikonfigurasi.";
  if (user && process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
    try {
      const result = await new Resend(process.env.RESEND_API_KEY).emails.send({
        from: process.env.EMAIL_FROM, to: user.email, subject: "Pendaftaran PPDB KB Puspa Ligar terkirim",
        react: <RegistrationEmail number={registration.no_pendaftaran} status={registration.status} />,
      }, { idempotencyKey: `ppdb-awal-${notification.id_notifikasi}` });
      if (!result.error) {
        await db.from("notifikasi").update({ status_email: "terkirim", pesan_gagal: null }).eq("id_notifikasi", notification.id_notifikasi);
        return;
      }
      failure = "Penyedia email menolak pengiriman. Periksa domain pengirim dan konfigurasi akun.";
    } catch { failure = "Layanan email tidak dapat dihubungi."; }
  }
  await db.from("notifikasi").update({ status_email: "gagal", pesan_gagal: failure }).eq("id_notifikasi", notification.id_notifikasi);
}
```

## src/services/pendaftaran.ts

```typescript
import "server-only";
import { database } from "@/lib/supabase";
import type { SessionUser } from "@/types/domain";
import type { RegistrationRow, ParentRow, DocumentRow, HistoryRow } from "@/types/pendaftaran";
export const registrationColumns = "id_pendaftaran,no_pendaftaran,id_user,id_periode,nama_lengkap,nik,tempat_lahir,tanggal_lahir,jenis_kelamin,alamat,kelompok,status,catatan_admin,tanggal_kirim,is_arsip";
export async function registrationForUser(id: number, user: SessionUser) {
  if (!Number.isSafeInteger(id) || id < 1 || user.peran === "kepala_sekolah") return null;
  let query = database().from("pendaftaran").select(registrationColumns).eq("id_pendaftaran", id);
  if (user.peran === "orang_tua") query = query.eq("id_user", user.id_user);
  const { data, error } = await query.maybeSingle();
  if (error) throw new Error("Data pendaftaran belum dapat dimuat.");
  return data as RegistrationRow | null;
}
export async function registrationDetails(id: number, user: SessionUser) {
  const registration = await registrationForUser(id, user);
  if (!registration) return null;
  const db = database();
  const [parent, documents, history] = await Promise.all([
    db.from("data_orang_tua").select("nama_ayah,nama_ibu,pekerjaan_ayah,pekerjaan_ibu,no_hp,nama_wali,hubungan_wali").eq("id_pendaftaran", id).single(),
    db.from("dokumen_pendaftaran").select("id_dokumen,jenis_dokumen,nama_asli,ukuran_byte,path_berkas,tipe_mime").eq("id_pendaftaran", id).order("id_dokumen"),
    db.from("riwayat_status").select("id_riwayat,status_baru,catatan,created_at").eq("id_pendaftaran", id).order("id_riwayat"),
  ]);
  if (parent.error || documents.error || history.error) throw new Error("Rincian pendaftaran belum dapat dimuat.");
  return { registration, parent: parent.data as ParentRow, documents: documents.data as DocumentRow[], history: history.data as HistoryRow[] };
}
export function formatWib(value: string) {
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" }).format(new Date(value)) + " WIB";
}
```

## src/services/reset-email.tsx

```tsx
import "server-only";
import { Resend } from "resend";
import { ResetPasswordEmail } from "@/emails/reset-password";
export async function sendResetEmail(to: string, token: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  const base = process.env.APP_URL;
  if (!key || !from || !base) throw new Error("Email belum dikonfigurasi.");
  const url = new URL("/atur-ulang-password", base);
  // Fragmen tidak dikirim ke server, access log, atau header Referer.
  url.hash = token;
  const { error } = await new Resend(key).emails.send({
    from, to, subject: "Atur ulang kata sandi PPDB KB Puspa Ligar",
    react: <ResetPasswordEmail url={url.toString()} />,
  });
  if (error) throw new Error("Pengiriman email gagal.");
}
```

## src/services/unggahan.ts

```typescript
import "server-only";
import { database } from "@/lib/supabase";
export const PRIVATE_BUCKET = "berkas-privat";
export async function cleanupUploads(userId: number, id: string | null = null) {
  const db = database();
  const { data, error } = await db.rpc("cancel_document_upload", { p_actor: userId, p_id: id });
  if (error) throw new Error("Pembersihan belum dapat dilakukan.");
  const items = data as { upload_id: string; path: string }[] | null;
  if (!items?.length) return;
  const { error: removeError } = await db.storage.from(PRIVATE_BUCKET).remove(items.map(i => i.path));
  if (removeError) throw new Error("Berkas sementara belum dapat dibersihkan.");
  const { error: finishError } = await db.rpc("finish_document_cleanup", { p_actor: userId, p_ids: items.map(i => i.upload_id) });
  if (finishError) throw new Error("Pembersihan metadata belum selesai.");
}
```

## src/types/domain.ts

```typescript
export const roles = ["orang_tua", "admin", "kepala_sekolah"] as const;
export type UserRole = (typeof roles)[number];
export type AccountStatus = "aktif" | "nonaktif";
export interface SessionUser {
  id_user: number;
  nama_lengkap: string;
  email: string;
  no_hp: string;
  peran: UserRole;
  last_seen: string;
}
export interface Period {
  id_periode: number;
  tahun_ajaran: string;
  tanggal_mulai: string;
  tanggal_akhir: string;
}
export interface SchoolInfo {
  kunci: string;
  judul: string;
  isi: string;
}
export interface InternalUser {
  id_user: number;
  nama_lengkap: string;
  email: string;
  no_hp: string;
  peran: "admin" | "kepala_sekolah";
  status_akun: AccountStatus;
}
export interface ActionResult {
  ok?: boolean;
  message?: string;
  fields?: Record<string, string[] | undefined>;
}
export const registrationStatusLabels = [
  "Data Terkirim", "Sedang Diverifikasi", "Perlu Perbaikan", "Diterima", "Ditolak",
] as const;
export type RegistrationStatusLabel = (typeof registrationStatusLabels)[number];
```

## src/types/pendaftaran.ts

```typescript
import type { RegistrationStatusLabel } from "@/types/domain";
import type { DocumentKind } from "@/lib/validations/dokumen";
export interface RegistrationRow {
  id_pendaftaran: number; no_pendaftaran: string; id_user: number | null; id_periode: number;
  nama_lengkap: string; nik: string; tempat_lahir: string; tanggal_lahir: string;
  jenis_kelamin: "L" | "P"; alamat: string; kelompok: "A" | "B" | null;
  status: RegistrationStatusLabel; catatan_admin: string | null; tanggal_kirim: string; is_arsip: boolean;
}
export interface ParentRow {
  nama_ayah: string; nama_ibu: string; pekerjaan_ayah: string | null; pekerjaan_ibu: string | null;
  no_hp: string; nama_wali: string | null; hubungan_wali: string | null;
}
export interface DocumentRow { id_dokumen: number; jenis_dokumen: DocumentKind; nama_asli: string; ukuran_byte: number; path_berkas: string; tipe_mime: string }
export interface HistoryRow { id_riwayat: number; status_baru: RegistrationStatusLabel; catatan: string | null; created_at: string }
export interface NotificationRow { id_notifikasi: number; id_pendaftaran: number; judul: string; isi: string; created_at: string; status_email: string }
```

## supabase/migrations/202611260001_schema.sql

```sql
begin;
create schema if not exists extensions;
create extension if not exists pg_trgm with schema extensions;
create extension if not exists moddatetime with schema extensions;
create extension if not exists btree_gist with schema extensions;
set local search_path = public, extensions;
create type public.peran_user as enum ('orang_tua','admin','kepala_sekolah');
create type public.status_akun as enum ('aktif','nonaktif');
create type public.jenis_kelamin as enum ('L','P');
create type public.kelompok_usia as enum ('A','B');
create type public.status_pendaftaran as enum ('Data Terkirim','Sedang Diverifikasi','Perlu Perbaikan','Diterima','Ditolak');
create type public.jenis_dokumen as enum ('kartu_keluarga','akta_kelahiran','pas_foto');
create type public.status_email as enum ('terkirim','gagal','tidak_dikirim');
create table public.users (
 id_user integer generated always as identity primary key,
 nama_lengkap varchar(100) not null check (length(trim(nama_lengkap))>0),
 email varchar(100) not null check(email=lower(trim(email))),
 no_hp varchar(15) not null,
 password varchar(255) not null,
 peran public.peran_user not null,
 status_akun public.status_akun not null default 'aktif',
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create unique index users_email_unique on public.users(lower(email));
create table public.password_reset_tokens (
 id_reset integer generated always as identity primary key,
 id_user integer not null references public.users on delete cascade,
 token varchar(64) not null unique,
 kedaluwarsa_pada timestamptz not null,
 dipakai_pada timestamptz, created_at timestamptz not null default now()
);
create table public.periode_pendaftaran (
 id_periode integer generated always as identity primary key,
 tahun_ajaran varchar(9) not null check(tahun_ajaran ~ '^[0-9]{4}/[0-9]{4}$'),
 tanggal_mulai date not null, tanggal_akhir date not null check(tanggal_akhir>=tanggal_mulai),
 id_pembuat integer not null references public.users,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 exclude using gist (daterange(tanggal_mulai,tanggal_akhir,'[]') with &&)
);
create table public.informasi_sekolah (
 id_info integer generated always as identity primary key,
 kunci varchar(30) not null unique check(kunci in ('profil','visi','misi','kontak','persyaratan','jadwal','tahun_ajaran')),
 judul varchar(100) not null, isi text not null,
 diubah_oleh integer references public.users on delete set null,
 updated_at timestamptz not null default now()
);
create table public.pendaftaran (
 id_pendaftaran integer generated always as identity primary key,
 no_pendaftaran varchar(20) not null unique,
 id_periode integer not null references public.periode_pendaftaran,
 id_user integer references public.users, id_penginput integer references public.users,
 nama_lengkap varchar(100) not null, nik char(16) not null unique check(nik ~ '^[0-9]{16}$'),
 tempat_lahir varchar(50) not null, tanggal_lahir date not null,
 jenis_kelamin public.jenis_kelamin not null, alamat text not null,
 kelompok public.kelompok_usia,
 status public.status_pendaftaran not null default 'Data Terkirim',
 catatan_admin text, persetujuan_data boolean not null check(persetujuan_data),
 tanggal_persetujuan timestamptz, tanggal_kirim timestamptz not null,
 is_arsip boolean not null default false, tanggal_arsip timestamptz,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.data_orang_tua (
 id_ortu integer generated always as identity primary key,
 id_pendaftaran integer not null unique references public.pendaftaran on delete cascade,
 nama_ayah varchar(100) not null, nama_ibu varchar(100) not null,
 pekerjaan_ayah varchar(100), pekerjaan_ibu varchar(100), no_hp varchar(15) not null,
 nama_wali varchar(100), hubungan_wali varchar(30)
);
create table public.dokumen_pendaftaran (
 id_dokumen integer generated always as identity primary key,
 id_pendaftaran integer not null references public.pendaftaran on delete cascade,
 jenis_dokumen public.jenis_dokumen not null,
 nama_asli varchar(150) not null, path_berkas varchar(255) not null unique,
 tipe_mime varchar(50) not null, ukuran_byte integer not null check(ukuran_byte>0),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(id_pendaftaran,jenis_dokumen),
 check (
  (jenis_dokumen='pas_foto' and tipe_mime in ('image/jpeg','image/png') and ukuran_byte<=1048576)
  or (jenis_dokumen in ('kartu_keluarga','akta_kelahiran') and tipe_mime in ('application/pdf','image/jpeg') and ukuran_byte<=2097152)
 )
);
create table public.riwayat_status (
 id_riwayat integer generated always as identity primary key,
 id_pendaftaran integer not null references public.pendaftaran on delete cascade,
 status_lama public.status_pendaftaran, status_baru public.status_pendaftaran not null,
 catatan text, id_petugas integer references public.users,
 created_at timestamptz not null default now(),
 check(status_baru not in ('Perlu Perbaikan','Ditolak') or length(trim(catatan))>0 and catatan is not null)
);
create table public.notifikasi (
 id_notifikasi integer generated always as identity primary key,
 id_pendaftaran integer not null references public.pendaftaran on delete cascade,
 id_user integer references public.users,
 judul varchar(100) not null, isi text not null,
 status_email public.status_email not null default 'tidak_dikirim',
 pesan_gagal varchar(255), sudah_dibaca boolean not null default false,
 created_at timestamptz not null default now()
);
create table public.bukti_pendaftaran (
 id_bukti integer generated always as identity primary key,
 id_pendaftaran integer not null unique references public.pendaftaran on delete cascade,
 path_pdf varchar(255) not null, dibuat_pada timestamptz not null default now()
);
create index on public.pendaftaran(status);
create index on public.pendaftaran(id_periode,kelompok);
create index on public.pendaftaran(is_arsip);
create index pendaftaran_nama_gin on public.pendaftaran using gin(nama_lengkap extensions.gin_trgm_ops);
create index on public.riwayat_status(id_pendaftaran);
create index on public.notifikasi(id_pendaftaran);
create index on public.notifikasi(id_user,sudah_dibaca);
create index on public.password_reset_tokens(id_user);
create index on public.pendaftaran(id_user);
create index on public.pendaftaran(id_penginput);
create index on public.periode_pendaftaran(id_pembuat);
create index on public.informasi_sekolah(diubah_oleh);
create index on public.riwayat_status(id_petugas);
do $$
declare t text;
begin
 foreach t in array array['users','periode_pendaftaran','informasi_sekolah','pendaftaran','dokumen_pendaftaran'] loop
  execute format('create trigger set_updated_at before update on public.%I for each row execute procedure extensions.moddatetime(updated_at)',t);
 end loop;
 foreach t in array array['users','password_reset_tokens','periode_pendaftaran','informasi_sekolah','pendaftaran','data_orang_tua','dokumen_pendaftaran','riwayat_status','notifikasi','bukti_pendaftaran'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on public.%I from anon, authenticated',t);
  execute format('grant all on public.%I to service_role',t);
 end loop;
end $$;
grant usage,select on all sequences in schema public to service_role;
commit;
```

## supabase/migrations/202611260002_operasional.sql

```sql
begin;
-- Keputusan disetujui: data operasional terpisah dari sepuluh tabel bisnis.
create schema if not exists app_private;
revoke all on schema app_private from public,anon,authenticated;
create table app_private.sessions (
 id uuid primary key, id_user integer not null references public.users on delete cascade,
 last_seen timestamptz not null default clock_timestamp(),
 expires_at timestamptz not null, revoked_at timestamptz
);
create index on app_private.sessions(id_user);
create table app_private.rate_limits (
 key_hash text primary key, started_at timestamptz not null, attempts integer not null
);
create table app_private.storage_cleanup (
 id integer generated always as identity primary key,
 id_pendaftaran integer not null unique references public.pendaftaran on delete cascade,
 paths text[] not null, requested_at timestamptz not null default now()
);
alter table app_private.sessions enable row level security;
alter table app_private.rate_limits enable row level security;
alter table app_private.storage_cleanup enable row level security;
create function public.consume_rate_limit(p_key text, p_limit integer, p_seconds integer)
returns boolean language plpgsql security definer set search_path='' as $$
declare n integer;
begin
 if p_limit<1 or p_seconds<1 then raise exception 'Batas tidak valid'; end if;
 insert into app_private.rate_limits values(p_key,clock_timestamp(),1)
 on conflict(key_hash) do update set
  attempts=case when app_private.rate_limits.started_at<=clock_timestamp()-make_interval(secs=>p_seconds)
   then 1 else app_private.rate_limits.attempts+1 end,
  started_at=case when app_private.rate_limits.started_at<=clock_timestamp()-make_interval(secs=>p_seconds)
   then clock_timestamp() else app_private.rate_limits.started_at end
 returning attempts into n;
 -- Pembersihan oportunistis, bukan pencadangan terjadwal.
 delete from app_private.rate_limits where started_at<clock_timestamp()-interval '2 days';
 return n<=p_limit;
end $$;
create function public.open_session(p_id uuid,p_user integer)
returns void language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.users where id_user=p_user and status_akun='aktif') then
  raise exception 'Akun tidak aktif'; end if;
 insert into app_private.sessions(id,id_user,expires_at) values(p_id,p_user,clock_timestamp()+interval '1 day');
 delete from app_private.sessions where expires_at<clock_timestamp()-interval '1 day';
end $$;
create function public.session_user(p_id uuid,p_touch boolean default false)
returns table(id_user integer,nama_lengkap text,email text,no_hp text,peran text,last_seen timestamptz)
language plpgsql security definer set search_path='' as $$
declare s app_private.sessions%rowtype;
begin
 select * into s from app_private.sessions where id=p_id for update;
 if not found or s.revoked_at is not null or s.expires_at<=clock_timestamp()
   or s.last_seen<=clock_timestamp()-interval '15 minutes' then return; end if;
 if not exists(select 1 from public.users u where u.id_user=s.id_user and u.status_akun='aktif') then return;end if;
 if p_touch then
  update app_private.sessions set last_seen=clock_timestamp(),expires_at=clock_timestamp()+interval '1 day' where id=p_id returning * into s;
 end if;
 return query select u.id_user,u.nama_lengkap::text,u.email::text,u.no_hp::text,u.peran::text,s.last_seen
 from public.users u where u.id_user=s.id_user;
end $$;
create function public.close_session(p_id uuid)
returns void language sql security definer set search_path='' as $$
 update app_private.sessions set revoked_at=clock_timestamp() where id=p_id;
$$;
create function public.reset_password_atomic(p_token text,p_password text)
returns boolean language plpgsql security definer set search_path='' as $$
declare t public.password_reset_tokens%rowtype;
begin
 select * into t from public.password_reset_tokens where token=p_token for update;
 if not found or t.dipakai_pada is not null or t.kedaluwarsa_pada<=clock_timestamp() then return false;end if;
 if not exists(select 1 from public.users where id_user=t.id_user and status_akun='aktif') then return false;end if;
 update public.users set password=p_password where id_user=t.id_user;
 update public.password_reset_tokens set dipakai_pada=clock_timestamp() where id_user=t.id_user and dipakai_pada is null;
 update app_private.sessions set revoked_at=clock_timestamp() where id_user=t.id_user;
 return true;
end $$;
create function public.save_internal_user(p_actor integer,p_target integer,p_data jsonb)
returns integer language plpgsql security definer set search_path='' as $$
declare v_id integer; old_role public.peran_user; next_role public.peran_user;
begin
 -- Penguncian serial menjaga administrator aktif ketika akun petugas diubah bersamaan.
 perform pg_advisory_xact_lock(1726001);
 if not exists(select 1 from public.users where id_user=p_actor and peran='admin' and status_akun='aktif') then
  raise exception 'Akses ditolak';end if;
 next_role:=(p_data->>'peran')::public.peran_user;
 if next_role not in ('admin','kepala_sekolah') then raise exception 'Peran tidak valid';end if;
 if p_target is null then
  insert into public.users(nama_lengkap,email,no_hp,password,peran,status_akun)
  values(p_data->>'nama_lengkap',lower(p_data->>'email'),p_data->>'no_hp',p_data->>'password',next_role,(p_data->>'status_akun')::public.status_akun)
  returning id_user into v_id;
 else
  select peran into old_role from public.users where id_user=p_target for update;
  if not found or old_role='orang_tua' then raise exception 'Akun tidak ditemukan';end if;
  if p_actor=p_target and (p_data->>'status_akun'<>'aktif' or next_role<>'admin') then
   raise exception 'Akun sendiri harus tetap Admin aktif';end if;
  if old_role='admin' and (next_role<>'admin' or p_data->>'status_akun'<>'aktif')
    and (select count(*) from public.users where peran='admin' and status_akun='aktif')<=1 then
   raise exception 'Admin aktif terakhir harus dipertahankan';end if;
  update public.users set nama_lengkap=p_data->>'nama_lengkap',email=lower(p_data->>'email'),
   no_hp=p_data->>'no_hp',peran=next_role,status_akun=(p_data->>'status_akun')::public.status_akun,
   password=coalesce(nullif(p_data->>'password',''),password) where id_user=p_target;
  update app_private.sessions set revoked_at=clock_timestamp() where id_user=p_target;
  v_id:=p_target;
 end if;
 return v_id;
end $$;
-- Tutup akses fungsi sebelum transaksi migrasi ini dipublikasikan.
do $$
declare r record;
begin
 for r in select p.oid::regprocedure signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname='public' and p.proname in ('consume_rate_limit','open_session','session_user','close_session','reset_password_atomic','save_internal_user')
 loop
  execute format('revoke all on function %s from public,anon,authenticated',r.signature);
  execute format('grant execute on function %s to service_role',r.signature);
 end loop;
end $$;
commit;
```

## supabase/migrations/202611260003_transaksi.sql

```sql
begin;
create function public.kelompok_pada(p_lahir date,p_acuan date)
returns public.kelompok_usia language sql immutable set search_path='' as $$
 select case when extract(year from age(p_acuan,p_lahir))>=4 and extract(year from age(p_acuan,p_lahir))<5 then 'A'::public.kelompok_usia
 when extract(year from age(p_acuan,p_lahir))>=5 and extract(year from age(p_acuan,p_lahir))<6 then 'B'::public.kelompok_usia else null end;
$$;
create function public.submit_pendaftaran(p_actor integer,p_periode integer,p_anak jsonb,p_ortu jsonb,p_docs jsonb,p_setuju boolean)
returns integer language plpgsql security definer set search_path='' as $$
declare a public.users%rowtype; pe public.periode_pendaftaran%rowtype; n integer; id integer;
 doc jsonb; hari date:=(clock_timestamp() at time zone 'Asia/Jakarta')::date; no text;
begin
 select * into a from public.users where id_user=p_actor and status_akun='aktif';
 if not found or a.peran not in ('orang_tua','admin') then raise exception 'Akses ditolak';end if;
 select * into pe from public.periode_pendaftaran where id_periode=p_periode for update;
 if not found or hari not between pe.tanggal_mulai and pe.tanggal_akhir then raise exception 'pendaftaran telah ditutup';end if;
 if p_setuju is distinct from true then raise exception 'Persetujuan wajib dicentang';end if;
 if (p_anak->>'tanggal_lahir')::date>hari then raise exception 'Tanggal lahir tidak valid';end if;
 if jsonb_typeof(p_docs)<>'array' or jsonb_array_length(p_docs)<>3 then raise exception 'Tiga dokumen wajib diunggah';end if;
 if (select count(distinct value->>'jenis_dokumen') from jsonb_array_elements(p_docs))<>3 then
  raise exception 'Dokumen tidak lengkap';end if;
 if exists(select 1 from public.pendaftaran where nik=p_anak->>'nik') then raise exception 'NIK sudah terdaftar';end if;
 select coalesce(max(right(no_pendaftaran,4)::integer),0)+1 into n from public.pendaftaran where id_periode=p_periode;
 if n>9999 then raise exception 'Nomor periode telah mencapai batas';end if;
 no:='PPDB-'||extract(year from pe.tanggal_mulai)::integer||'-'||lpad(n::text,4,'0');
 insert into public.pendaftaran(no_pendaftaran,id_periode,id_user,id_penginput,nama_lengkap,nik,tempat_lahir,
 tanggal_lahir,jenis_kelamin,alamat,kelompok,persetujuan_data,tanggal_persetujuan,tanggal_kirim)
 values(no,p_periode,case when a.peran='orang_tua' then p_actor else null end,
 case when a.peran='admin' then p_actor else null end,p_anak->>'nama_lengkap',p_anak->>'nik',p_anak->>'tempat_lahir',
 (p_anak->>'tanggal_lahir')::date,(p_anak->>'jenis_kelamin')::public.jenis_kelamin,p_anak->>'alamat',
 public.kelompok_pada((p_anak->>'tanggal_lahir')::date,hari),true,clock_timestamp(),clock_timestamp())
 returning id_pendaftaran into id;
 insert into public.data_orang_tua(id_pendaftaran,nama_ayah,nama_ibu,pekerjaan_ayah,pekerjaan_ibu,no_hp,nama_wali,hubungan_wali)
 values(id,p_ortu->>'nama_ayah',p_ortu->>'nama_ibu',nullif(p_ortu->>'pekerjaan_ayah',''),nullif(p_ortu->>'pekerjaan_ibu',''),
 p_ortu->>'no_hp',nullif(p_ortu->>'nama_wali',''),nullif(p_ortu->>'hubungan_wali',''));
 for doc in select value from jsonb_array_elements(p_docs) loop
  insert into public.dokumen_pendaftaran(id_pendaftaran,jenis_dokumen,nama_asli,path_berkas,tipe_mime,ukuran_byte)
  values(id,(doc->>'jenis_dokumen')::public.jenis_dokumen,doc->>'nama_asli',doc->>'path_berkas',doc->>'tipe_mime',(doc->>'ukuran_byte')::integer);
 end loop;
 insert into public.riwayat_status(id_pendaftaran,status_baru,id_petugas)
 values(id,'Data Terkirim',case when a.peran='admin' then p_actor else null end);
 insert into public.notifikasi(id_pendaftaran,id_user,judul,isi)
 values(id,case when a.peran='orang_tua' then p_actor else null end,'Pendaftaran terkirim','Pendaftaran '||no||' berhasil dikirim.');
 return id;
end $$;
create function public.change_registration_status(p_actor integer,p_id integer,p_status public.status_pendaftaran,p_catatan text)
returns void language plpgsql security definer set search_path='' as $$
declare a public.users%rowtype; p public.pendaftaran%rowtype;
begin
 select * into a from public.users where id_user=p_actor and status_akun='aktif';
 select * into p from public.pendaftaran where id_pendaftaran=p_id for update;
 if a.id_user is null or p.id_pendaftaran is null then raise exception 'Akses ditolak';end if;
 if exists(select 1 from app_private.storage_cleanup where id_pendaftaran=p_id) then raise exception 'Data sedang dihapus';end if;
 if not (
  (a.peran='admin' and ((p.status='Data Terkirim' and p_status='Sedang Diverifikasi')
   or (p.status='Sedang Diverifikasi' and p_status in ('Perlu Perbaikan','Diterima','Ditolak'))))
  or (a.peran='orang_tua' and p.id_user=p_actor and p.status='Perlu Perbaikan' and p_status='Data Terkirim')
 ) then raise exception 'Perubahan status tidak diizinkan';end if;
 if p_status in ('Perlu Perbaikan','Ditolak') and coalesce(length(trim(p_catatan)),0)=0 then
  raise exception 'Catatan wajib diisi';end if;
 update public.pendaftaran set status=p_status,catatan_admin=p_catatan where id_pendaftaran=p_id;
 insert into public.riwayat_status(id_pendaftaran,status_lama,status_baru,catatan,id_petugas)
 values(p_id,p.status,p_status,p_catatan,case when a.peran='admin' then p_actor else null end);
 insert into public.notifikasi(id_pendaftaran,id_user,judul,isi)
 values(p_id,p.id_user,'Status pendaftaran diperbarui',p_status||coalesce(' — '||p_catatan,''));
end $$;
-- Fase persiapan penghapusan dapat dicoba ulang. Transisi status dikunci selama berkas dihapus.
create function public.prepare_registration_delete(p_actor integer,p_id integer)
returns text[] language plpgsql security definer set search_path='' as $$
declare p public.pendaftaran%rowtype; paths text[];
begin
 if not exists(select 1 from public.users where id_user=p_actor and peran='admin' and status_akun='aktif') then raise exception 'Akses ditolak';end if;
 select * into p from public.pendaftaran where id_pendaftaran=p_id for update;
 if not found then return array[]::text[];end if;
 if p.status='Diterima' then raise exception 'Data Diterima hanya dapat diarsipkan';end if;
 select coalesce(array_agg(path),array[]::text[]) into paths from (
 select path_berkas::text path from public.dokumen_pendaftaran where id_pendaftaran=p_id
 union all select path_pdf::text from public.bukti_pendaftaran where id_pendaftaran=p_id) q;
 insert into app_private.storage_cleanup(id_pendaftaran,paths) values(p_id,paths)
 on conflict(id_pendaftaran) do nothing;
 select c.paths into paths from app_private.storage_cleanup c where c.id_pendaftaran=p_id;
 return paths;
end $$;
create function public.finish_registration_delete(p_actor integer,p_id integer)
returns void language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.users where id_user=p_actor and peran='admin' and status_akun='aktif') then raise exception 'Akses ditolak';end if;
 perform 1 from public.pendaftaran where id_pendaftaran=p_id for update;
 if exists(select 1 from app_private.storage_cleanup where id_pendaftaran=p_id)
 and not exists(select 1 from storage.objects o join app_private.storage_cleanup c on o.name=any(c.paths)
 where c.id_pendaftaran=p_id and o.bucket_id='berkas-privat') then
  delete from public.pendaftaran where id_pendaftaran=p_id and status<>'Diterima';
 else raise exception 'Penghapusan berkas belum selesai';end if;
end $$;
-- Semua RPC aplikasi hanya dapat dipanggil server.
do $$
declare r record;
begin
 for r in select p.oid::regprocedure signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname='public' and p.proname in (
 'consume_rate_limit','open_session','session_user','close_session','reset_password_atomic','save_internal_user',
 'kelompok_pada','submit_pendaftaran','change_registration_status','prepare_registration_delete','finish_registration_delete')
 loop
 execute format('revoke all on function %s from public,anon,authenticated',r.signature);
 execute format('grant execute on function %s to service_role',r.signature);
 end loop;
end $$;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('berkas-privat','berkas-privat',false,2097152,array['application/pdf','image/jpeg','image/png'])
on conflict(id) do update set public=false,file_size_limit=2097152,allowed_mime_types=excluded.allowed_mime_types;
commit;
```

## supabase/migrations/202611260004_pendaftaran_unggah.sql

```sql
begin;
-- Hitung tanggal pengiriman sesudah lock periode diperoleh.
create or replace function public.submit_pendaftaran(p_actor integer,p_periode integer,p_anak jsonb,p_ortu jsonb,p_docs jsonb,p_setuju boolean)
returns integer language plpgsql security definer set search_path='' as $$
declare a public.users%rowtype; pe public.periode_pendaftaran%rowtype; n integer; id integer;
 doc jsonb; hari date; no text;
begin
 select * into a from public.users where id_user=p_actor and status_akun='aktif';
 if not found or a.peran not in ('orang_tua','admin') then raise exception 'Akses ditolak';end if;
 select * into pe from public.periode_pendaftaran where id_periode=p_periode for update;
 hari:=(clock_timestamp() at time zone 'Asia/Jakarta')::date;
 if not found or hari not between pe.tanggal_mulai and pe.tanggal_akhir then raise exception 'pendaftaran telah ditutup';end if;
 if p_setuju is distinct from true then raise exception 'Persetujuan wajib dicentang';end if;
 if (p_anak->>'tanggal_lahir')::date>hari then raise exception 'Tanggal lahir tidak valid';end if;
 if jsonb_typeof(p_docs)<>'array' or jsonb_array_length(p_docs)<>3 then raise exception 'Tiga dokumen wajib diunggah';end if;
 if (select count(distinct value->>'jenis_dokumen') from jsonb_array_elements(p_docs))<>3 then
  raise exception 'Dokumen tidak lengkap';end if;
 if exists(select 1 from public.pendaftaran where nik=p_anak->>'nik') then raise exception 'NIK sudah terdaftar';end if;
 select coalesce(max(right(no_pendaftaran,4)::integer),0)+1 into n from public.pendaftaran where id_periode=p_periode;
 if n>9999 then raise exception 'Nomor periode telah mencapai batas';end if;
 no:='PPDB-'||extract(year from pe.tanggal_mulai)::integer||'-'||lpad(n::text,4,'0');
 insert into public.pendaftaran(no_pendaftaran,id_periode,id_user,id_penginput,nama_lengkap,nik,tempat_lahir,
 tanggal_lahir,jenis_kelamin,alamat,kelompok,persetujuan_data,tanggal_persetujuan,tanggal_kirim)
 values(no,p_periode,case when a.peran='orang_tua' then p_actor else null end,
 case when a.peran='admin' then p_actor else null end,p_anak->>'nama_lengkap',p_anak->>'nik',p_anak->>'tempat_lahir',
 (p_anak->>'tanggal_lahir')::date,(p_anak->>'jenis_kelamin')::public.jenis_kelamin,p_anak->>'alamat',
 public.kelompok_pada((p_anak->>'tanggal_lahir')::date,hari),true,clock_timestamp(),clock_timestamp())
 returning id_pendaftaran into id;
 insert into public.data_orang_tua(id_pendaftaran,nama_ayah,nama_ibu,pekerjaan_ayah,pekerjaan_ibu,no_hp,nama_wali,hubungan_wali)
 values(id,p_ortu->>'nama_ayah',p_ortu->>'nama_ibu',nullif(p_ortu->>'pekerjaan_ayah',''),nullif(p_ortu->>'pekerjaan_ibu',''),
 p_ortu->>'no_hp',nullif(p_ortu->>'nama_wali',''),nullif(p_ortu->>'hubungan_wali',''));
 for doc in select value from jsonb_array_elements(p_docs) loop
  insert into public.dokumen_pendaftaran(id_pendaftaran,jenis_dokumen,nama_asli,path_berkas,tipe_mime,ukuran_byte)
  values(id,(doc->>'jenis_dokumen')::public.jenis_dokumen,doc->>'nama_asli',doc->>'path_berkas',doc->>'tipe_mime',(doc->>'ukuran_byte')::integer);
 end loop;
 insert into public.riwayat_status(id_pendaftaran,status_baru,id_petugas)
 values(id,'Data Terkirim',case when a.peran='admin' then p_actor else null end);
 insert into public.notifikasi(id_pendaftaran,id_user,judul,isi)
 values(id,case when a.peran='orang_tua' then p_actor else null end,'Pendaftaran terkirim','Pendaftaran '||no||' berhasil dikirim.');
 return id;
end $$;
-- Metadata unggahan sementara adalah infrastruktur, bukan draf formulir permanen.
create table app_private.upload_intents (
 id uuid primary key, id_user integer not null references public.users on delete cascade,
 id_periode integer not null references public.periode_pendaftaran,
 jenis_dokumen public.jenis_dokumen not null, nama_asli varchar(150) not null,
 path_berkas varchar(255) not null unique, tipe_mime varchar(50) not null,
 ukuran_byte integer not null check(ukuran_byte>0),
 keadaan text not null default 'uploading' check(keadaan in ('uploading','ready','consumed','cancelled')),
 id_pendaftaran integer references public.pendaftaran on delete cascade,
 created_at timestamptz not null default now(), expires_at timestamptz not null default(now()+interval '1 hour')
);
create index on app_private.upload_intents(id_user,keadaan,expires_at);
alter table app_private.upload_intents enable row level security;
revoke all on app_private.upload_intents from public,anon,authenticated;
create function public.reserve_document_upload(p_actor integer,p_id uuid,p_kind public.jenis_dokumen,p_name text,p_mime text,p_size integer)
returns text language plpgsql security definer set search_path='' as $$
declare pe integer; path text; ext text;
begin
 if not exists(select 1 from public.users where id_user=p_actor and peran='orang_tua' and status_akun='aktif') then raise exception 'Akses ditolak';end if;
 select id_periode into pe from public.periode_pendaftaran where (clock_timestamp() at time zone 'Asia/Jakarta')::date between tanggal_mulai and tanggal_akhir;
 if pe is null then raise exception 'pendaftaran telah ditutup';end if;
 if p_size is null or p_size<=0 or p_name is null or length(p_name)>150 then raise exception 'Berkas tidak valid';end if;
 if not ((p_kind='pas_foto' and p_mime in ('image/jpeg','image/png') and p_size<=1048576)
 or(p_kind in ('kartu_keluarga','akta_kelahiran') and p_mime in ('application/pdf','image/jpeg') and p_size<=2097152)) then raise exception 'Berkas tidak valid';end if;
 perform pg_advisory_xact_lock(8821,p_actor);
 if (select count(*) from app_private.upload_intents where id_user=p_actor and keadaan in ('uploading','ready') and expires_at>clock_timestamp())>=12 then raise exception 'Terlalu banyak unggahan sementara';end if;
 ext:=case p_mime when 'application/pdf' then 'pdf' when 'image/png' then 'png' else 'jpg' end;
 path:='unggahan/'||p_actor||'/'||p_id||'.'||ext;
 insert into app_private.upload_intents(id,id_user,id_periode,jenis_dokumen,nama_asli,path_berkas,tipe_mime,ukuran_byte)
 values(p_id,p_actor,pe,p_kind,p_name,path,p_mime,p_size);
 return path;
end $$;
create function public.complete_document_upload(p_actor integer,p_id uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.users where id_user=p_actor and peran='orang_tua' and status_akun='aktif') then raise exception 'Akses ditolak';end if;
 update app_private.upload_intents u set keadaan='ready' where id=p_id and id_user=p_actor and keadaan='uploading' and expires_at>clock_timestamp()
 and exists(select 1 from storage.objects o where o.bucket_id='berkas-privat' and o.name=u.path_berkas);
 return found;
end $$;
create function public.cancel_document_upload(p_actor integer,p_id uuid default null)
returns table(upload_id uuid,path text) language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.users where id_user=p_actor and peran='orang_tua' and status_akun='aktif') then raise exception 'Akses ditolak';end if;
 return query update app_private.upload_intents u set keadaan='cancelled' where u.id_user=p_actor and u.keadaan<>'consumed'
 and ((p_id is not null and u.id=p_id) or(p_id is null and(u.expires_at<=clock_timestamp() or u.keadaan='cancelled')))
 returning u.id,u.path_berkas::text;
end $$;
create function public.finish_document_cleanup(p_actor integer,p_ids uuid[])
returns void language sql security definer set search_path='' as $$
 delete from app_private.upload_intents u where u.id_user=p_actor and u.id=any(p_ids) and u.keadaan='cancelled'
 and not exists(select 1 from storage.objects o where o.bucket_id='berkas-privat' and o.name=u.path_berkas);
$$;
create function public.submit_with_uploads(p_actor integer,p_periode integer,p_anak jsonb,p_ortu jsonb,p_uploads uuid[],p_setuju boolean)
returns integer language plpgsql security definer set search_path='' as $$
declare docs jsonb; result_id integer; existing integer; n integer;
begin
 if not exists(select 1 from public.users where id_user=p_actor and peran='orang_tua' and status_akun='aktif') then raise exception 'Akses ditolak';end if;
 if p_setuju is distinct from true then raise exception 'Persetujuan wajib dicentang';end if;
 if array_length(p_uploads,1) is distinct from 3 or(select count(distinct x) from unnest(p_uploads) x)<>3 then raise exception 'Tiga dokumen wajib diunggah';end if;
 perform 1 from app_private.upload_intents where id=any(p_uploads) order by id for update;
 -- Pengulangan setelah respons hilang mengembalikan pendaftaran yang sama.
 select count(*),min(id_pendaftaran) into n,existing from app_private.upload_intents
 where id=any(p_uploads) and id_user=p_actor and keadaan='consumed';
 if n=3 and exists(select 1 from public.pendaftaran where id_pendaftaran=existing and id_user=p_actor and id_periode=p_periode and nik=p_anak->>'nik')
 and(select count(distinct id_pendaftaran) from app_private.upload_intents where id=any(p_uploads))=1 then return existing;end if;
 select count(*) into n from app_private.upload_intents u where u.id=any(p_uploads) and u.id_user=p_actor and u.id_periode=p_periode
 and u.keadaan='ready' and u.expires_at>clock_timestamp()
 and exists(select 1 from storage.objects o where o.bucket_id='berkas-privat' and o.name=u.path_berkas);
 if n<>3 then raise exception 'Unggahan tidak lengkap atau kedaluwarsa. Unggah ulang dokumen';end if;
 select jsonb_agg(jsonb_build_object('jenis_dokumen',jenis_dokumen,'nama_asli',nama_asli,'path_berkas',path_berkas,'tipe_mime',tipe_mime,'ukuran_byte',ukuran_byte))
 into docs from app_private.upload_intents where id=any(p_uploads);
 result_id:=public.submit_pendaftaran(p_actor,p_periode,p_anak,p_ortu,docs,p_setuju);
 update app_private.upload_intents set keadaan='consumed',id_pendaftaran=result_id where id=any(p_uploads);
 return result_id;
end $$;
do $$
declare p record;
begin
 for p in select f.oid::regprocedure signature from pg_proc f join pg_namespace n on n.oid=f.pronamespace where n.nspname='public'
 and f.proname in ('reserve_document_upload','complete_document_upload','cancel_document_upload','finish_document_cleanup','submit_with_uploads') loop
 execute format('revoke all on function %s from public,anon,authenticated',p.signature);
 execute format('grant execute on function %s to service_role',p.signature);
 end loop;
end $$;
commit;
```

## supabase/schema.sql

```sql
-- Skema otoritatif berada pada supabase/migrations, dijalankan berurutan.
-- 202611260001_schema.sql, 202611260002_operasional.sql, 202611260003_transaksi.sql.
-- Lihat docs/TAHAP_1.md untuk instalasi dan seed Admin.
```

## tests/database.mjs

```javascript
import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { moddatetime } from '@electric-sql/pglite/contrib/moddatetime';
import { btree_gist } from '@electric-sql/pglite/contrib/btree_gist';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
// Basis data sementara di memori. Tidak menggunakan DATABASE_URL atau proyek Supabase.
const db = new PGlite({extensions:{pg_trgm,moddatetime,btree_gist}});
await db.exec(`
create role anon; create role authenticated; create role service_role bypassrls;
create schema storage;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(id integer generated always as identity,name text,bucket_id text);
`);
const root=fileURLToPath(new URL('../', import.meta.url)).replace(/[\\/]$/, '');
for(const name of ['202611260001_schema.sql','202611260002_operasional.sql','202611260003_transaksi.sql','202611260004_pendaftaran_unggah.sql']) {
 await db.exec(await fs.readFile(root+'/supabase/migrations/'+name,'utf8'));
 console.log('migration OK',name);
}
await db.exec(`
insert into users(nama_lengkap,email,no_hp,password,peran) values
('Admin Contoh','admin@example.test','08123456789','hash','admin'),
('Orang Tua Contoh','wali@example.test','08123456789','hash','orang_tua'),
('Kepala Contoh','kepala@example.test','08123456789','hash','kepala_sekolah');
insert into periode_pendaftaran(tahun_ajaran,tanggal_mulai,tanggal_akhir,id_pembuat)
values('2026/2027',current_date-1,current_date+20,1);
`);
let count=0;
async function ok(name,sql,expected) {
 const r=await db.query(sql);assert.deepEqual(r.rows,expected);count++;console.log('PASS',name);
}
async function rejects(name,fn) {await assert.rejects(fn);count++;console.log('PASS',name);}
await ok('10 tabel bisnis',"select count(*)::int as n from pg_tables where schemaname='public'",[{n:10}]);
await ok('RLS seluruh tabel',"select count(*)::int as n from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' and c.relrowsecurity",[{n:10}]);
await ok('no anon policy',"select count(*)::int n from pg_policies where schemaname='public'",[{n:0}]);
await rejects('email kapitalisasi ganda',()=>db.exec("insert into users(nama_lengkap,email,no_hp,password,peran) values('X','admin@example.test','08123456789','x','orang_tua')"));
await rejects('periode overlap',()=>db.exec("insert into periode_pendaftaran(tahun_ajaran,tanggal_mulai,tanggal_akhir,id_pembuat) values('2027/2028',current_date,current_date+3,1)"));
await rejects('tanggal terbalik',()=>db.exec("insert into periode_pendaftaran(tahun_ajaran,tanggal_mulai,tanggal_akhir,id_pembuat) values('2027/2028',current_date+50,current_date+40,1)"));
for(const [birth,group] of [['2022-03-15','A'],['2021-02-20','B'],['2021-12-25','A'],['2023-12-12',null],['2022-11-10','A'],['2021-11-10','B'],['2020-11-10',null],['2020-02-29',null]]) {
 await ok('kelompok '+birth,`select kelompok_pada('${birth}','2026-11-10') as k`,[{k:group}]);
}
await db.exec("select open_session('00000000-0000-4000-8000-000000000001',2)");
await ok('sesi aktif',"select id_user from public.session_user('00000000-0000-4000-8000-000000000001',false)",[{id_user:2}]);
const seen=(await db.query("select last_seen from app_private.sessions")).rows[0].last_seen;
await db.exec("select * from public.session_user('00000000-0000-4000-8000-000000000001',false)");
assert.equal((await db.query("select last_seen from app_private.sessions")).rows[0].last_seen.getTime(),seen.getTime());count++;console.log('PASS polling tidak memperpanjang sesi');
await db.exec("update app_private.sessions set last_seen=clock_timestamp()-interval '16 minutes'");
await ok('sesi idle ditolak',"select id_user from public.session_user('00000000-0000-4000-8000-000000000001',true)",[]);
await db.exec("select open_session('00000000-0000-4000-8000-000000000002',2); select close_session('00000000-0000-4000-8000-000000000002')");
await ok('sesi dicabut',"select id_user from public.session_user('00000000-0000-4000-8000-000000000002',false)",[]);
await ok('batas percobaan 1',"select consume_rate_limit('test',1,900) ok",[{ok:true}]);
await ok('batas percobaan 2',"select consume_rate_limit('test',1,900) ok",[{ok:false}]);
await rejects('nonadmin ubah akun',()=>db.query("select save_internal_user(2,null,$1)",[{nama_lengkap:'X',email:'x@example.test',no_hp:'08123456789',password:'x',peran:'admin',status_akun:'aktif'}]));
await rejects('admin nonaktifkan sendiri',()=>db.query("select save_internal_user(1,1,$1)",[{nama_lengkap:'X',email:'admin@example.test',no_hp:'08123456789',peran:'admin',status_akun:'nonaktif'}]));
const kid={nama_lengkap:'Anak Contoh Fiktif',nik:'0123456789012345',tempat_lahir:'Kota Contoh',tanggal_lahir:'2021-01-01',jenis_kelamin:'P',alamat:'Alamat Fiktif'};
const parent={nama_ayah:'Ayah Fiktif',nama_ibu:'Ibu Fiktif',no_hp:'08123456789',pekerjaan_ayah:'',pekerjaan_ibu:''};
const docs=['kartu_keluarga','akta_kelahiran','pas_foto'].map((jenis_dokumen,i)=>({jenis_dokumen,nama_asli:'contoh.jpg',path_berkas:'test/'+i+'.jpg',tipe_mime:'image/jpeg',ukuran_byte:100}));
const q="select submit_pendaftaran($1,$2,$3::jsonb,$4::jsonb,$5::jsonb,true) as id";
const args=[2,1,JSON.stringify(kid),JSON.stringify(parent),JSON.stringify(docs)];
await db.query(q,args);count++;console.log('PASS pendaftaran atomik');
await rejects('NIK ganda',()=>db.query(q,args));
await ok('angka nol dipertahankan',"select nik::text from pendaftaran",[{nik:kid.nik}]);
await ok('opsional null',"select pekerjaan_ayah from data_orang_tua",[{pekerjaan_ayah:null}]);
await ok('nomor pertama',"select no_pendaftaran from pendaftaran",[{no_pendaftaran:'PPDB-2026-0001'}]);
const countBefore=(await db.query("select count(*)::int n from pendaftaran")).rows[0].n;
await rejects('rollback dokumen invalid',()=>db.query(q,[2,1,JSON.stringify({...kid,nik:'1234567890123456'}),JSON.stringify(parent),JSON.stringify([...docs.slice(0,2),{...docs[2],tipe_mime:'application/pdf',path_berkas:'other'}])]));
assert.equal((await db.query("select count(*)::int n from pendaftaran")).rows[0].n,countBefore);count++;console.log('PASS rollback tidak ada data yatim');
await rejects('kepala ubah status',()=>db.exec("select change_registration_status(3,1,'Sedang Diverifikasi',null)"));
await rejects('lompat status',()=>db.exec("select change_registration_status(1,1,'Diterima',null)"));
await db.exec("select change_registration_status(1,1,'Sedang Diverifikasi',null)");
await rejects('catatan wajib',()=>db.exec("select change_registration_status(1,1,'Perlu Perbaikan',' ')"));
await db.exec("select change_registration_status(1,1,'Perlu Perbaikan','Perbaiki data')");
await rejects('admin kirim ulang',()=>db.exec("select change_registration_status(1,1,'Data Terkirim',null)"));
await db.exec("select change_registration_status(2,1,'Data Terkirim',null); select change_registration_status(1,1,'Sedang Diverifikasi',null); select change_registration_status(1,1,'Diterima',null)");
await rejects('hapus diterima',()=>db.exec("select prepare_registration_delete(1,1)"));
await db.exec("insert into password_reset_tokens(id_user,token,kedaluwarsa_pada) values(2,repeat('a',64),now()+interval '1 hour')");
await ok('reset token valid',"select reset_password_atomic(repeat('a',64),'newhash') ok",[{ok:true}]);
await ok('reset token sekali pakai',"select reset_password_atomic(repeat('a',64),'newhash') ok",[{ok:false}]);
await rejects('anon RPC terlarang',()=>db.exec("set role anon; select consume_rate_limit('anon',1,900)"));
await db.exec('reset role');
console.log('TOTAL',count,'pemeriksaan berhasil');
await db.close();
```

## tests/pendaftaran.mjs

```javascript
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
registerHooks({resolve(specifier, context, nextResolve) {
  if(specifier.startsWith('@/')) {
    const base=new URL('../src/'+specifier.slice(2),import.meta.url);
    for(const ext of ['.ts','.tsx']) { const path=new URL(base.href+ext);if(existsSync(fileURLToPath(path)))return nextResolve(path.href,context); }
  }
  return nextResolve(specifier,context);
}});
const {calculateAge}=await import('../src/services/kelompok.ts');
const {registrationDataSchema,submissionSchema}=await import('../src/lib/validations/pendaftaran.ts');
const {validateDocumentMeta,validDocumentBytes}=await import('../src/lib/validations/dokumen.ts');
let n=0;function check(name,fn){fn();n++;console.log('PASS',name);}
for(const [birth,years,months,group] of [['2022-03-15',4,7,'A'],['2021-02-20',5,8,'B'],['2021-12-25',4,10,'A'],['2023-12-12',2,10,null],['2022-11-10',4,0,'A'],['2021-11-10',5,0,'B'],['2020-11-10',6,0,null]])check('usia '+birth,()=>assert.deepEqual(calculateAge(birth,'2026-11-10'),{years,months,group}));
check('sebelum ulang tahun kabisat',()=>assert.deepEqual(calculateAge('2020-02-29','2024-02-28'),{years:3,months:11,group:null}));
check('tepat ulang tahun kabisat',()=>assert.deepEqual(calculateAge('2020-02-29','2024-02-29'),{years:4,months:0,group:'A'}));
const data={anak:{nama_lengkap:'Anak Fiktif',nik:'0123456789012345',tempat_lahir:'Kota Contoh',tanggal_lahir:'2021-02-20',jenis_kelamin:'L',alamat:'Alamat Fiktif'},orang_tua:{nama_ayah:'Ayah Fiktif',nama_ibu:'Ibu Fiktif',no_hp:'08123456789',pekerjaan_ayah:'',pekerjaan_ibu:'',nama_wali:'',hubungan_wali:''}};
check('opsional kosong menjadi null',()=>assert.equal(registrationDataSchema.parse(data).orang_tua.nama_wali,null));
for(const nik of ['0'.repeat(15),'0'.repeat(17),'a'.repeat(16)])check('NIK ditolak '+nik.length,()=>assert.equal(registrationDataSchema.safeParse({...data,anak:{...data.anak,nik}}).success,false));
check('NIK nol awal utuh',()=>assert.equal(registrationDataSchema.parse(data).anak.nik,data.anak.nik));
check('tanggal masa depan ditolak',()=>assert.equal(registrationDataSchema.safeParse({...data,anak:{...data.anak,tanggal_lahir:'2999-01-01'}}).success,false));
check('tanggal mustahil ditolak',()=>assert.equal(registrationDataSchema.safeParse({...data,anak:{...data.anak,tanggal_lahir:'2026-02-30'}}).success,false));
check('usia luar rentang tidak diblokir',()=>assert.equal(registrationDataSchema.safeParse({...data,anak:{...data.anak,tanggal_lahir:'2023-12-12'}}).success,true));
const final={...data,id_periode:1,unggahan:['00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000003'],persetujuan:true};
check('persetujuan wajib',()=>assert.equal(submissionSchema.safeParse({...final,persetujuan:false}).success,false));
check('tiga dokumen wajib',()=>assert.equal(submissionSchema.safeParse({...final,unggahan:final.unggahan.slice(0,2)}).success,false));
check('dokumen tidak boleh duplikat',()=>assert.equal(submissionSchema.safeParse({...final,unggahan:[final.unggahan[0],final.unggahan[0],final.unggahan[2]]}).success,false));
check('JPG valid',()=>assert.equal(validateDocumentMeta('kartu_keluarga',{name:'contoh.jpg',type:'image/jpeg',size:100}),null));
check('batas 2 MB inklusif',()=>assert.equal(validateDocumentMeta('akta_kelahiran',{name:'contoh.pdf',type:'application/pdf',size:2097152}),null));
check('lebih dari 2 MB ditolak',()=>assert.notEqual(validateDocumentMeta('akta_kelahiran',{name:'contoh.pdf',type:'application/pdf',size:2097153}),null));
check('foto lebih dari 1 MB ditolak',()=>assert.notEqual(validateDocumentMeta('pas_foto',{name:'contoh.jpg',type:'image/jpeg',size:1048577}),null));
check('ekstensi palsu ditolak',()=>assert.notEqual(validateDocumentMeta('kartu_keluarga',{name:'contoh.exe',type:'image/jpeg',size:100}),null));
check('MIME tidak cocok ditolak',()=>assert.notEqual(validateDocumentMeta('pas_foto',{name:'contoh.jpg',type:'image/png',size:100}),null));
check('PDF untuk foto ditolak',()=>assert.notEqual(validateDocumentMeta('pas_foto',{name:'contoh.pdf',type:'application/pdf',size:100}),null));
check('magic bytes palsu ditolak',()=>assert.equal(validDocumentBytes('image/jpeg',new TextEncoder().encode('<script>')),false));
check('magic PDF valid',()=>assert.equal(validDocumentBytes('application/pdf',new TextEncoder().encode('%PDF-1.4')),true));
console.log('TOTAL',n,'uji pendaftaran lulus');
```

## tests/uploads-db.mjs

```javascript
import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { moddatetime } from '@electric-sql/pglite/contrib/moddatetime';
import { btree_gist } from '@electric-sql/pglite/contrib/btree_gist';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const db=new PGlite({extensions:{pg_trgm,moddatetime,btree_gist}});
await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;create schema storage;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(id integer generated always as identity,name text,bucket_id text);`);
for(const n of (await fs.readdir(new URL('../supabase/migrations/',import.meta.url))).filter(n=>n.endsWith('.sql')).sort())await db.exec(await fs.readFile(new URL('../supabase/migrations/'+n,import.meta.url),'utf8'));
await db.exec(`insert into users(nama_lengkap,email,no_hp,password,peran) values ('Admin Fiktif','admin@example.test','08123456789','hash','admin'),('Wali Fiktif','wali@example.test','08123456789','hash','orang_tua'),('Wali Lain','lain@example.test','08123456789','hash','orang_tua'),('Kepala Fiktif','kepala@example.test','08123456789','hash','kepala_sekolah');
insert into periode_pendaftaran(tahun_ajaran,tanggal_mulai,tanggal_akhir,id_pembuat) values('2026/2027',current_date-1,current_date+20,1);`);
let count=0;const pass=n=>{count++;console.log('PASS',n);};
async function deny(name,fn){await assert.rejects(fn);pass(name);}
const ids=['00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000003'];
const reserve=(user,id,kind)=>db.query("select reserve_document_upload($1,$2,$3,'contoh.jpg','image/jpeg',100) path",[user,id,kind]);
await deny('Kepala tidak boleh unggah',()=>reserve(4,ids[0],'pas_foto'));
for(const [i,kind]of ['kartu_keluarga','akta_kelahiran','pas_foto'].entries()){
 const path=(await reserve(2,ids[i],kind)).rows[0].path;
 assert.match(path,/^unggahan\/2\/[^/]+\.jpg$/);pass('nama berkas aman '+kind);
 if(i===0){assert.equal((await db.query('select complete_document_upload(2,$1) ok',[ids[i]])).rows[0].ok,false);pass('berkas belum ada ditolak');}
 await db.query("insert into storage.objects(name,bucket_id)values($1,'berkas-privat')",[path]);
 assert.equal((await db.query('select complete_document_upload(2,$1) ok',[ids[i]])).rows[0].ok,true);pass('unggahan siap '+kind);
}
assert.equal((await db.query('select count(*)::int n from pendaftaran')).rows[0].n,0);pass('belum ada draf pendaftaran');
const child={nama_lengkap:'Anak Fiktif',nik:'0123456789012345',tempat_lahir:'Kota Uji',tanggal_lahir:'2021-02-20',jenis_kelamin:'L',alamat:'Alamat Fiktif'};
const parent={nama_ayah:'Ayah Fiktif',nama_ibu:'Ibu Fiktif',no_hp:'08123456789',pekerjaan_ayah:'',pekerjaan_ibu:''};
const send=(actor=2,documents=ids,consent=true,kid=child)=>db.query('select submit_with_uploads($1,1,$2,$3,$4,$5) id',[actor,JSON.stringify(kid),JSON.stringify(parent),documents,consent]);
await deny('IDOR unggahan',()=>send(3));
await deny('persetujuan server wajib',()=>send(2,ids,false));
await deny('dokumen duplikat',()=>send(2,[ids[0],ids[0],ids[2]]));
await db.exec('update periode_pendaftaran set tanggal_akhir=current_date-1,tanggal_mulai=current_date-2');
await deny('periode tutup saat kirim',()=>send());
await db.exec('update periode_pendaftaran set tanggal_akhir=current_date+20,tanggal_mulai=current_date-1');
const id=(await send()).rows[0].id;pass('kirim atomik dengan unggahan');
assert.equal((await send()).rows[0].id,id);pass('retry idempotent');
assert.equal((await db.query('select count(*)::int n from pendaftaran')).rows[0].n,1);pass('maksimal satu pendaftaran');
assert.equal((await db.query('select count(*)::int n from data_orang_tua')).rows[0].n,1);pass('satu data orang tua');
assert.equal((await db.query('select count(*)::int n from dokumen_pendaftaran')).rows[0].n,3);pass('tiga dokumen terkait');
assert.equal((await db.query("select count(*)::int n from app_private.upload_intents where keadaan='consumed'")).rows[0].n,3);pass('unggahan ditandai terpakai');
assert.equal((await db.query('select * from cancel_document_upload(2,$1)',[ids[0]])).rows.length,0);pass('cleanup tidak menyentuh dokumen terkirim');
await deny('pakai ulang dokumen anak lain ditolak',()=>send(2,ids,true,{...child,nik:'1111111111111111'}));
const stale='00000000-0000-4000-8000-000000000004';const path=(await reserve(2,stale,'pas_foto')).rows[0].path;
await db.query("update app_private.upload_intents set expires_at=now()-interval '1 second' where id=$1",[stale]);
assert.equal((await db.query('select * from cancel_document_upload(3,null)')).rows.length,0);pass('cleanup terisolasi akun');
assert.equal((await db.query('select * from cancel_document_upload(2,null)')).rows.length,1);pass('unggahan kedaluwarsa dapat dibersihkan');
await db.query("insert into storage.objects(name,bucket_id)values($1,'berkas-privat')",[path]);
await db.query('select finish_document_cleanup(2,$1)',[[stale]]);
assert.equal((await db.query('select count(*)::int n from app_private.upload_intents where id=$1',[stale])).rows[0].n,1);pass('cleanup menunggu berkas fisik hilang');
await db.query('delete from storage.objects where name=$1',[path]);await db.query('select finish_document_cleanup(2,$1)',[[stale]]);
assert.equal((await db.query('select count(*)::int n from app_private.upload_intents where id=$1',[stale])).rows[0].n,0);pass('metadata sementara dibersihkan setelah berkas');
await deny('anon tidak dapat reserve',()=>db.exec("set role anon;select reserve_document_upload(2,'00000000-0000-4000-8000-000000000005','pas_foto','contoh.jpg','image/jpeg',100)"));
await db.exec('reset role');
console.log('TOTAL',count,'uji SQL unggahan lulus');await db.close();
```

## tests/validations.mjs

```javascript
import assert from 'node:assert/strict';
import { registerSchema, resetSchema } from '../src/lib/validations/auth.ts';
import { periodSchema, validCalendarDate } from '../src/lib/validations/periode.ts';
import { jakartaDate, periodIsActive } from '../src/lib/dates.ts';
const account={nama_lengkap:'Wali Fiktif',email:'WALI@EXAMPLE.TEST',no_hp:'08123456789',password:'ContohAman123',confirmation:'ContohAman123'};
const checks=[
 ['email dinormalisasi',()=>assert.equal(registerSchema.parse(account).email,'wali@example.test')],
 ['konfirmasi berbeda ditolak',()=>assert.equal(registerSchema.safeParse({...account,confirmation:'beda'}).success,false)],
 ['nama melebihi kamus ditolak',()=>assert.equal(registerSchema.safeParse({...account,nama_lengkap:'a'.repeat(101)}).success,false)],
 ['password multibyte berlebih ditolak',()=>assert.equal(registerSchema.safeParse({...account,password:'界'.repeat(25),confirmation:'界'.repeat(25)}).success,false)],
 ['token mentah tidak valid ditolak',()=>assert.equal(resetSchema.safeParse({token:'x',password:account.password,confirmation:account.password}).success,false)],
 ['tanggal mustahil ditolak',()=>assert.equal(validCalendarDate('2026-02-30'),false)],
 ['tanggal kabisat sah',()=>assert.equal(validCalendarDate('2024-02-29'),true)],
 ['tanggal bukan kabisat ditolak',()=>assert.equal(validCalendarDate('2026-02-29'),false)],
 ['WIB melewati tengah malam UTC',()=>assert.equal(jakartaDate(new Date('2026-11-09T17:00:00Z')),'2026-11-10')],
 ['batas awal inklusif',()=>assert.equal(periodIsActive('2026-11-10','2026-11-20','2026-11-10'),true)],
 ['batas akhir inklusif',()=>assert.equal(periodIsActive('2026-11-10','2026-11-20','2026-11-20'),true)],
 ['periode sudah tutup',()=>assert.equal(periodIsActive('2026-11-10','2026-11-20','2026-11-21'),false)],
 ['periode tanggal terbalik ditolak',()=>assert.equal(periodSchema.safeParse({id_periode:'',tahun_ajaran:'2026/2027',tanggal_mulai:'2026-11-20',tanggal_akhir:'2026-11-10'}).success,false)],
];
for(const [name,check] of checks){check();console.log('PASS',name);}
console.log('TOTAL',checks.length,'pemeriksaan validasi berhasil');
```

## tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": [
      "dom",
      "dom.iterable",
      "esnext"
    ],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "react-jsx",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": [
        "./src/*"
      ]
    }
  },
  "include": [
    "next-env.d.ts",
    "**/*.ts",
    "**/*.tsx",
    ".next/types/**/*.ts",
    ".next/dev/types/**/*.ts"
  ],
  "exclude": [
    "node_modules"
  ]
}
```
