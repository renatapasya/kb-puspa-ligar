import { PageLink as Link } from "@/components/page-link";
import { Alert, Card } from "@/components/ui";
import { AdminDirectRegistrationForm } from "@/components/admin-direct-registration-form";
import { requireUser } from "@/lib/session";
import { database } from "@/lib/supabase";
import { jakartaDate } from "@/lib/dates";
import type { Period } from "@/types/domain";

export default async function Page() {
  await requireUser(["admin"]);
  const today = jakartaDate();
  const { data, error } = await database().from("periode_pendaftaran")
    .select("id_periode,tahun_ajaran,tanggal_mulai,tanggal_akhir").lte("tanggal_mulai", today).gte("tanggal_akhir", today).maybeSingle();
  if (error) return <Alert>Periode aktif belum dapat dimuat. Coba kembali.</Alert>;
  return <><p className="eyebrow">PENGELOLAAN PPDB</p><h1>Tambah pendaftar langsung</h1>
    <p className="lead">Catat pendaftar yang datang langsung ke KB. Pastikan persetujuan orang tua/wali sudah diperoleh.</p>
    <Link href="/admin/pendaftar" className="back-link">← Kembali ke daftar pendaftar</Link>
    {data ? <AdminDirectRegistrationForm period={data as Period} /> :
      <Card><h2>Tidak ada periode aktif</h2><p>Tambah atau aktifkan periode sebelum mencatat pendaftar langsung.</p><Link className="button" href="/admin/periode">Kelola periode</Link></Card>}
  </>;
}
