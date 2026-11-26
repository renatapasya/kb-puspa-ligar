import { z } from "zod";
import { nikSchema } from "@/lib/validations/nik";
import { nameField, phoneField } from "@/lib/validations/auth";
import { validCalendarDate } from "@/lib/validations/periode";
import { jakartaDate } from "@/lib/dates";
const optionalText = (max: number) => z.string().trim().max(max, `Maksimal ${max} karakter.`).transform(v => v || null);
export const childSchema = z.object({
  nama_lengkap: nameField,
  nik: nikSchema,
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
