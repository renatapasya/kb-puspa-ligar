"use server";
import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/session";
import { database } from "@/lib/supabase";
import { registrationDataSchema, submissionSchema } from "@/lib/validations/pendaftaran";
import { registrationStatusLabels } from "@/types/domain";
import { ensureEvidence } from "@/services/bukti";
import { cleanupUploads, PRIVATE_BUCKET } from "@/services/unggahan";
import { sendRegistrationNotification, sendRegistrationStatusNotification } from "@/services/notifikasi";
import type { ActionResult } from "@/types/domain";

const positiveId = z.coerce.number().int().positive();
const statusSchema = z.enum(registrationStatusLabels);
function messageFrom(error: string) {
  if (error.includes("Catatan wajib")) return "Catatan wajib diisi untuk Perlu Perbaikan atau Ditolak.";
  if (error.includes("NIK") || error.includes("23505")) return "NIK sudah digunakan pendaftar lain.";
  if (error.includes("Perubahan status")) return "Status tersebut tidak dapat dipilih dari status saat ini.";
  if (error.includes("arsip") || error.includes("periode selesai")) return error;
  if (error.includes("tidak ditemukan")) return "Pendaftar tidak ditemukan.";
  if (error.includes("Unggahan") || error.includes("dokumen")) return "Tiga dokumen belum siap atau sudah kedaluwarsa. Unggah ulang dokumen.";
  return "Perubahan belum berhasil disimpan. Coba kembali.";
}

export async function adminChangeApplicantStatus(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const user = await requireUser(["admin"], true);
  const id = positiveId.safeParse(formData.get("id_pendaftaran"));
  const status = statusSchema.safeParse(formData.get("status"));
  const catatan = String(formData.get("catatan") || "").trim();
  if (!id.success || !status.success || catatan.length > 2000) return { ok: false, message: "Status atau catatan tidak valid." };
  try {
    const result = await database().rpc("admin_change_registration_status", {
      p_actor: user.id_user, p_id: id.data, p_status: status.data, p_catatan: catatan || null,
    });
    if (result.error || !Number.isSafeInteger(result.data)) throw new Error(result.error?.message || "Notifikasi tidak terbentuk.");
    const notificationId = result.data as number;
    after(async () => { await sendRegistrationStatusNotification(notificationId); });
    revalidatePath("/admin/pendaftar");
    revalidatePath(`/admin/pendaftar/${id.data}`);
    revalidatePath(`/orang-tua/status/${id.data}`);
    return { ok: true, message: "Status berhasil diperbarui. Notifikasi email sedang diproses." };
  } catch (error) {
    return { ok: false, message: messageFrom(error instanceof Error ? error.message : "") };
  }
}

export async function adminUpdateApplicant(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const user = await requireUser(["admin"], true);
  const id = positiveId.safeParse(formData.get("id_pendaftaran"));
  const parsed = registrationDataSchema.safeParse({
    anak: {
      nama_lengkap: formData.get("nama_lengkap"), nik: formData.get("nik"), tempat_lahir: formData.get("tempat_lahir"),
      tanggal_lahir: formData.get("tanggal_lahir"), jenis_kelamin: formData.get("jenis_kelamin"), alamat: formData.get("alamat"),
    },
    orang_tua: {
      nama_ayah: formData.get("nama_ayah"), nama_ibu: formData.get("nama_ibu"), pekerjaan_ayah: formData.get("pekerjaan_ayah"),
      pekerjaan_ibu: formData.get("pekerjaan_ibu"), no_hp: formData.get("no_hp"), nama_wali: formData.get("nama_wali"), hubungan_wali: formData.get("hubungan_wali"),
    },
  });
  const groupRaw = String(formData.get("kelompok") || "");
  const group = groupRaw === "A" || groupRaw === "B" ? groupRaw : groupRaw === "" ? null : undefined;
  if (!id.success || !parsed.success || group === undefined) {
    const fields = parsed.success ? {} : parsed.error.flatten().fieldErrors;
    return { ok: false, message: "Periksa kembali data pendaftar.", fields };
  }
  try {
    const result = await database().rpc("admin_update_registration", {
      p_actor: user.id_user, p_id: id.data, p_anak: parsed.data.anak, p_ortu: parsed.data.orang_tua, p_kelompok: group,
    });
    if (result.error) throw new Error(result.error.message);
    revalidatePath("/admin/pendaftar");
    revalidatePath(`/admin/pendaftar/${id.data}`);
    revalidatePath(`/orang-tua/status/${id.data}`);
    return { ok: true, message: "Data pendaftar berhasil diperbarui." };
  } catch (error) {
    return { ok: false, message: messageFrom(error instanceof Error ? error.message : "") };
  }
}

export async function adminArchiveApplicant(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const user = await requireUser(["admin"], true);
  const id = positiveId.safeParse(formData.get("id_pendaftaran"));
  if (!id.success) return { ok: false, message: "Identitas pendaftar tidak valid." };
  const { error } = await database().rpc("admin_archive_registration", { p_actor: user.id_user, p_id: id.data });
  if (error) return { ok: false, message: messageFrom(error.message) };
  revalidatePath("/admin/pendaftar");
  revalidatePath(`/admin/pendaftar/${id.data}`);
  return { ok: true, message: "Pendaftar berhasil diarsipkan." };
}

export async function adminDeleteApplicant(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const user = await requireUser(["admin"], true);
  const id = positiveId.safeParse(formData.get("id_pendaftaran"));
  if (!id.success) return { ok: false, message: "Identitas pendaftar tidak valid." };
  const db = database();
  const prepared = await db.rpc("prepare_registration_delete", { p_actor: user.id_user, p_id: id.data });
  if (prepared.error) return { ok: false, message: messageFrom(prepared.error.message) };
  const paths = prepared.data as string[] | null;
  if (paths?.length) {
    const removed = await db.storage.from(PRIVATE_BUCKET).remove(paths);
    if (removed.error) return { ok: false, message: "Berkas belum berhasil dihapus. Coba ulangi penghapusan." };
  }
  const finished = await db.rpc("finish_registration_delete", { p_actor: user.id_user, p_id: id.data });
  if (finished.error) return { ok: false, message: messageFrom(finished.error.message) };
  revalidatePath("/admin/pendaftar");
  return { ok: true, message: "Pendaftar dan berkas terkait berhasil dihapus." };
}

export async function adminCreateApplicant(input: unknown): Promise<{ ok: boolean; id?: number; message?: string }> {
  const user = await requireUser(["admin"], true);
  const parsed = submissionSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message || "Periksa data dan tiga dokumen." };
  try {
    const { data, error } = await database().rpc("admin_submit_with_uploads", {
      p_actor: user.id_user, p_periode: parsed.data.id_periode, p_anak: parsed.data.anak,
      p_ortu: parsed.data.orang_tua, p_uploads: parsed.data.unggahan, p_setuju: parsed.data.persetujuan,
    });
    if (error) throw new Error(error.message);
    const id = Number(data);
    if (!Number.isSafeInteger(id) || id < 1) throw new Error("ID pendaftaran tidak valid.");
    after(async () => { await Promise.allSettled([ensureEvidence(id), sendRegistrationNotification(id)]); });
    revalidatePath("/admin/pendaftar");
    return { ok: true, id, message: "Pendaftar langsung berhasil dicatat." };
  } catch (error) {
    return { ok: false, message: messageFrom(error instanceof Error ? error.message : "") };
  }
}

export async function discardAdminApplicantUpload(id: string) {
  const user = await requireUser(["admin"], true);
  if (!z.string().uuid().safeParse(id).success) return { ok: false, message: "Identitas unggahan tidak valid." };
  try { await cleanupUploads(user.id_user, id); return { ok: true, message: "Berkas sementara diganti." }; }
  catch { return { ok: false, message: "Berkas sementara belum dapat dibersihkan." }; }
}
