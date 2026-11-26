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
