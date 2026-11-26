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
