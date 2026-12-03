import type { RegistrationStatusLabel } from "@/types/domain";
import type { DocumentKind } from "@/lib/validations/dokumen";
export interface RegistrationRow {
  id_pendaftaran: number; no_pendaftaran: string; id_user: number | null; id_periode: number;
  nama_lengkap: string; nik: string; tempat_lahir: string; tanggal_lahir: string;
  jenis_kelamin: "L" | "P"; alamat: string; kelompok: "A" | "B" | null;
  status: RegistrationStatusLabel; catatan_admin: string | null; tanggal_kirim: string; is_arsip: boolean; tanggal_arsip: string | null; persetujuan_data: boolean;
}
export interface ParentRow {
  nama_ayah: string; nama_ibu: string; pekerjaan_ayah: string | null; pekerjaan_ibu: string | null;
  no_hp: string; nama_wali: string | null; hubungan_wali: string | null;
}
export interface DocumentRow { id_dokumen: number; jenis_dokumen: DocumentKind; nama_asli: string; ukuran_byte: number; path_berkas: string; tipe_mime: string }
export interface HistoryRow { id_riwayat: number; status_baru: RegistrationStatusLabel; catatan: string | null; created_at: string }
export interface NotificationRow { id_notifikasi: number; id_pendaftaran: number; judul: string; isi: string; created_at: string; status_email: string }
