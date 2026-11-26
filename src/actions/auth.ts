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
