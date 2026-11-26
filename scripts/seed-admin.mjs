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
