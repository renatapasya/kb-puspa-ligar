import { PageLink as Link } from "@/components/page-link";
import { requireUser } from "@/lib/session";
import { publicData } from "@/services/informasi";
import { Card, Alert, Badge } from "@/components/ui";
import { formatDate } from "@/lib/dates";
export default async function Page() {
  const user = await requireUser(["admin"]);
  const { period, unavailable } = await publicData();
  return <><p className="eyebrow">PORTAL ADMIN PPDB</p><h1>Selamat datang, {user.nama_lengkap}</h1>
    <p className="lead">Kelola pendaftar, periksa dokumen, dan atur informasi PPDB.</p>
    {unavailable && <Alert>Layanan data belum dapat diakses. Coba muat ulang halaman.</Alert>}
    <div className="dashboard-grid"><Card><h2>Data pendaftar</h2><p>Telusuri, periksa dokumen, ubah data, dan catat hasil verifikasi.</p><Link className="button" href="/admin/pendaftar">Kelola pendaftar</Link></Card>
      <Card><Badge>{period ? "Pendaftaran dibuka" : "Tidak ada periode aktif"}</Badge>
      <h2>{period?.tahun_ajaran || "Periode pendaftaran"}</h2>
      {period && <p>{formatDate(period.tanggal_mulai)} – {formatDate(period.tanggal_akhir)}</p>}
      <Link href="/admin/periode" className="button">Kelola periode & informasi</Link></Card>
      <Card><h2>Akun internal sekolah</h2><p>Kelola akun Admin dan Kepala Sekolah beserta status aksesnya.</p><Link className="button secondary" href="/admin/akun">Kelola akun internal</Link></Card>
    </div>
  </>;
}
