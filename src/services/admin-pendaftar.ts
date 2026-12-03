import "server-only";
import { database } from "@/lib/supabase";
import { registrationStatusLabels, type RegistrationStatusLabel } from "@/types/domain";
import { registrationDetails } from "@/services/pendaftaran";
import type { SessionUser } from "@/types/domain";
import type { RegistrationRow } from "@/types/pendaftaran";

const pageSize = 25;
const columns = "id_pendaftaran,no_pendaftaran,id_user,id_periode,nama_lengkap,nik,tempat_lahir,tanggal_lahir,jenis_kelamin,alamat,kelompok,status,catatan_admin,tanggal_kirim,is_arsip,tanggal_arsip";
export type ApplicantFilters = { q: string; status: RegistrationStatusLabel | ""; kelompok: "A" | "B" | ""; idPeriode: number | null; arsip: boolean; page: number };
export type ApplicantListRow = RegistrationRow & { tanggal_arsip: string | null };

export async function adminApplicantList(input: Record<string, string | string[] | undefined>) {
  const qRaw = typeof input.q === "string" ? input.q : "";
  const q = qRaw.replace(/[^\p{L}\p{N}\s\-/]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 80);
  const statusRaw = typeof input.status === "string" ? input.status : "";
  const status = registrationStatusLabels.includes(statusRaw as RegistrationStatusLabel) ? statusRaw as RegistrationStatusLabel : "";
  const groupRaw = typeof input.kelompok === "string" ? input.kelompok : "";
  const kelompok = groupRaw === "A" || groupRaw === "B" ? groupRaw : "";
  const periodRaw = typeof input.periode === "string" ? Number(input.periode) : NaN;
  const idPeriode = Number.isSafeInteger(periodRaw) && periodRaw > 0 ? periodRaw : null;
  const archived = input.arsip === "1";
  const pageRaw = typeof input.halaman === "string" ? Number(input.halaman) : 1;
  const page = Number.isSafeInteger(pageRaw) && pageRaw > 0 ? Math.min(pageRaw, 10000) : 1;
  const filters: ApplicantFilters = { q, status, kelompok, idPeriode, arsip: archived, page };
  const db = database();
  let query = db.from("pendaftaran").select(columns, { count: "exact" }).eq("is_arsip", archived)
    .order("tanggal_kirim", { ascending: false }).range((page - 1) * pageSize, page * pageSize - 1);
  if (q) query = query.or(`nama_lengkap.ilike.%${q}%,nik.ilike.%${q}%,no_pendaftaran.ilike.%${q}%`);
  if (status) query = query.eq("status", status);
  if (kelompok) query = query.eq("kelompok", kelompok);
  if (idPeriode) query = query.eq("id_periode", idPeriode);
  const [rows, periods] = await Promise.all([
    query,
    db.from("periode_pendaftaran").select("id_periode,tahun_ajaran,tanggal_mulai,tanggal_akhir").order("tanggal_mulai", { ascending: false }),
  ]);
  if (rows.error || periods.error) throw new Error("Daftar pendaftar belum dapat dimuat.");
  return {
    rows: (rows.data ?? []) as ApplicantListRow[],
    total: rows.count ?? 0,
    page,
    pageSize,
    periods: periods.data ?? [],
    filters,
  };
}

export async function adminApplicantDetails(id: number, user: SessionUser) {
  const details = await registrationDetails(id, user);
  if (!details) return null;
  const db = database();
  const [period, history, applicantUser] = await Promise.all([
    db.from("periode_pendaftaran").select("id_periode,tahun_ajaran,tanggal_mulai,tanggal_akhir").eq("id_periode", details.registration.id_periode).maybeSingle(),
    db.from("riwayat_status").select("id_riwayat,status_lama,status_baru,catatan,id_petugas,created_at").eq("id_pendaftaran", id).order("id_riwayat", { ascending: true }),
    details.registration.id_user ? db.from("users").select("email").eq("id_user", details.registration.id_user).maybeSingle() : Promise.resolve({ data: null, error: null }),
  ]);
  if (period.error || history.error || applicantUser.error) throw new Error("Rincian pendaftar belum dapat dimuat.");
  const petugasIds = [...new Set((history.data ?? []).map(row => row.id_petugas).filter((value): value is number => value !== null))];
  const staff = petugasIds.length ? await db.from("users").select("id_user,nama_lengkap").in("id_user", petugasIds) : { data: [], error: null };
  if (staff.error) throw new Error("Riwayat pendaftar belum dapat dimuat.");
  const staffNames = new Map((staff.data ?? []).map(row => [row.id_user, row.nama_lengkap]));
  return { ...details, period: period.data, history: (history.data ?? []).map(row => ({ ...row, nama_petugas: row.id_petugas ? staffNames.get(row.id_petugas) || "Petugas" : "Sistem" })), email: applicantUser.data?.email ?? null };
}
