"use server";
import { z } from "zod";
import { requireUser } from "@/lib/session";
import { cleanupUploads } from "@/services/unggahan";
export async function discardUpload(id: string | null) {
  const user = await requireUser(["orang_tua"], id !== null);
  if (id !== null && !z.string().uuid().safeParse(id).success) return { ok: false, message: "Identitas unggahan tidak valid." };
  try { await cleanupUploads(user.id_user, id); return { ok: true, message: "Unggahan sementara yang tidak digunakan telah dibersihkan." }; }
  catch { return { ok: false, message: "Pembersihan belum berhasil. Coba kembali nanti." }; }
}
