import "server-only";
import { database } from "@/lib/supabase";
import type { SessionUser } from "@/types/domain";
import type { RegistrationRow, ParentRow, DocumentRow, HistoryRow } from "@/types/pendaftaran";
export const registrationColumns = "id_pendaftaran,no_pendaftaran,id_user,id_periode,nama_lengkap,nik,tempat_lahir,tanggal_lahir,jenis_kelamin,alamat,kelompok,status,catatan_admin,tanggal_kirim,is_arsip,tanggal_arsip,persetujuan_data";
export async function registrationForUser(id: number, user: SessionUser) {
  if (!Number.isSafeInteger(id) || id < 1 || user.peran === "kepala_sekolah") return null;
  let query = database().from("pendaftaran").select(registrationColumns).eq("id_pendaftaran", id);
  if (user.peran === "orang_tua") query = query.eq("id_user", user.id_user);
  const { data, error } = await query.maybeSingle();
  if (error) throw new Error("Data pendaftaran belum dapat dimuat.");
  return data as RegistrationRow | null;
}
export async function registrationDetails(id: number, user: SessionUser) {
  const registration = await registrationForUser(id, user);
  if (!registration) return null;
  const db = database();
  const [parent, documents, history] = await Promise.all([
    db.from("data_orang_tua").select("nama_ayah,nama_ibu,pekerjaan_ayah,pekerjaan_ibu,no_hp,nama_wali,hubungan_wali").eq("id_pendaftaran", id).single(),
    db.from("dokumen_pendaftaran").select("id_dokumen,jenis_dokumen,nama_asli,ukuran_byte,path_berkas,tipe_mime").eq("id_pendaftaran", id).order("id_dokumen"),
    db.from("riwayat_status").select("id_riwayat,status_baru,catatan,created_at").eq("id_pendaftaran", id).order("id_riwayat"),
  ]);
  if (parent.error || documents.error || history.error) throw new Error("Rincian pendaftaran belum dapat dimuat.");
  return { registration, parent: parent.data as ParentRow, documents: documents.data as DocumentRow[], history: history.data as HistoryRow[] };
}
export function formatWib(value: string) {
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" }).format(new Date(value)) + " WIB";
}
