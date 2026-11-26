import "server-only";
import { database } from "@/lib/supabase";
export const PRIVATE_BUCKET = "berkas-privat";
export async function cleanupUploads(userId: number, id: string | null = null) {
  const db = database();
  const { data, error } = await db.rpc("cancel_document_upload", { p_actor: userId, p_id: id });
  if (error) throw new Error("Pembersihan belum dapat dilakukan.");
  const items = data as { upload_id: string; path: string }[] | null;
  if (!items?.length) return;
  const { error: removeError } = await db.storage.from(PRIVATE_BUCKET).remove(items.map(i => i.path));
  if (removeError) throw new Error("Berkas sementara belum dapat dibersihkan.");
  const { error: finishError } = await db.rpc("finish_document_cleanup", { p_actor: userId, p_ids: items.map(i => i.upload_id) });
  if (finishError) throw new Error("Pembersihan metadata belum selesai.");
}
