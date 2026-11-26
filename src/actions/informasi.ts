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
