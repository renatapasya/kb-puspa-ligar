export const roles = ["orang_tua", "admin", "kepala_sekolah"] as const;
export type UserRole = (typeof roles)[number];
export type AccountStatus = "aktif" | "nonaktif";
export interface SessionUser {
  id_user: number;
  nama_lengkap: string;
  email: string;
  no_hp: string;
  peran: UserRole;
  last_seen: string;
}
export interface Period {
  id_periode: number;
  tahun_ajaran: string;
  tanggal_mulai: string;
  tanggal_akhir: string;
}
export interface SchoolInfo {
  kunci: string;
  judul: string;
  isi: string;
}
export interface InternalUser {
  id_user: number;
  nama_lengkap: string;
  email: string;
  no_hp: string;
  peran: "admin" | "kepala_sekolah";
  status_akun: AccountStatus;
}
export interface ActionResult {
  ok?: boolean;
  message?: string;
  fields?: Record<string, string[] | undefined>;
}
export const registrationStatusLabels = [
  "Data Terkirim", "Sedang Diverifikasi", "Perlu Perbaikan", "Diterima", "Ditolak",
] as const;
export type RegistrationStatusLabel = (typeof registrationStatusLabels)[number];
