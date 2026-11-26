"use server";
import { after } from "next/server";
import { requireUser } from "@/lib/session";
import { database } from "@/lib/supabase";
import { consumeLimit } from "@/lib/security";
import { submissionSchema } from "@/lib/validations/pendaftaran";
import { ensureEvidence } from "@/services/bukti";
import { sendRegistrationNotification } from "@/services/notifikasi";
export async function submitRegistration(input: unknown): Promise<{ ok: boolean; id?: number; message?: string }> {
  const user = await requireUser(["orang_tua"], true);
  const parsed = submissionSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message || "Periksa isian pendaftaran." };
  try {
    if (!await consumeLimit("submit-registration", String(user.id_user), 10, 900)) return { ok: false, message: "Terlalu banyak pengiriman. Coba kembali nanti." };
    const { id_periode, anak, orang_tua, unggahan, persetujuan } = parsed.data;
    const result = await database().rpc("submit_with_uploads", {
      p_actor: user.id_user, p_periode: id_periode, p_anak: anak, p_ortu: orang_tua, p_uploads: unggahan, p_setuju: persetujuan,
    });
    if (result.error) {
      const msg = result.error.message;
      return { ok: false, message: msg.includes("ditutup") ? "pendaftaran telah ditutup"
        : msg.includes("NIK") || (result.error.code === "23505" && msg.includes("nik")) ? "NIK sudah terdaftar. Periksa pendaftaran pada dashboard."
        : msg.includes("Unggahan") || msg.includes("dokumen") ? "Unggahan tidak lengkap, dipakai, atau kedaluwarsa. Kembali ke langkah 2 dan unggah ulang."
        : "Pendaftaran belum berhasil disimpan. Periksa isian atau coba kembali. Data yang sudah terkirim dapat dilihat di dashboard." };
    }
    const id = result.data as number;
    if (!Number.isSafeInteger(id) || id < 1) return { ok: false, message: "Respons belum dapat dipastikan. Periksa dashboard sebelum mengirim ulang." };
    after(async () => {
      // Kegagalan layanan tambahan tidak membatalkan transaksi pendaftaran.
      await Promise.allSettled([ensureEvidence(id), sendRegistrationNotification(id)]);
    });
    return { ok: true, id };
  } catch { return { ok: false, message: "Layanan belum tersedia atau respons terputus. Isian tetap tersedia. Periksa dashboard sebelum mengirim ulang." }; }
}
