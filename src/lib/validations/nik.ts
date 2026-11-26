import { z } from "zod";

// Skema yang sama dipakai di kolom formulir dan validasi Server Action.
// NIK tetap berupa teks: angka nol di depan tidak boleh hilang.
export const nikSchema = z.string()
  .length(16, "NIK wajib tepat 16 digit angka, tidak boleh kurang atau lebih.")
  .regex(/^[0-9]{16}$/, "NIK hanya boleh berisi 16 digit angka (0–9), tanpa huruf atau spasi.");
