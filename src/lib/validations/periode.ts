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
