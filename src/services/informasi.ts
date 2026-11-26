import "server-only";
import { database, databaseConfigured } from "@/lib/supabase";
import { jakartaDate } from "@/lib/dates";
import type { Period, SchoolInfo } from "@/types/domain";
export async function publicData(): Promise<{ period: Period | null; info: SchoolInfo[]; unavailable: boolean }> {
  if (!databaseConfigured()) return { period: null, info: [], unavailable: true };
  try {
    const db = database();
    const [periods, info] = await Promise.all([
      db.from("periode_pendaftaran").select("id_periode,tahun_ajaran,tanggal_mulai,tanggal_akhir")
        .lte("tanggal_mulai", jakartaDate()).gte("tanggal_akhir", jakartaDate()).maybeSingle(),
      db.from("informasi_sekolah").select("kunci,judul,isi").order("id_info"),
    ]);
    if (periods.error || info.error) throw new Error();
    return { period: periods.data, info: info.data || [], unavailable: false };
  } catch { return { period: null, info: [], unavailable: true }; }
}
