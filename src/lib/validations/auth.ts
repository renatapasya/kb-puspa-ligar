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
