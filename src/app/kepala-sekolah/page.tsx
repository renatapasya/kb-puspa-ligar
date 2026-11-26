import { requireUser } from "@/lib/session";
import { publicData } from "@/services/informasi";
import { Card, Badge, Alert } from "@/components/ui";
export default async function Page() {
  const user = await requireUser(["kepala_sekolah"]);
  const { period, unavailable } = await publicData();
  return <><p className="eyebrow">PORTAL KEPALA SEKOLAH</p><h1>Selamat datang, {user.nama_lengkap}</h1>
    <p className="lead">Akses pemantauan PPDB khusus Kepala Sekolah.</p>
    <Badge>Hanya baca</Badge>
    {unavailable && <Alert>Layanan data belum tersedia.</Alert>}
    <Card><h2>{period?.tahun_ajaran || "Periode pendaftaran"}</h2>
      <p>{period ? "Periode pendaftaran sedang aktif." : "Belum ada periode yang aktif."}</p>
      <p>Ringkasan pendaftar dan laporan akan dihubungkan pada Tahap 3. Berkas unggahan hanya dapat diakses oleh pemilik akun dan Admin.</p>
    </Card>
  </>;
}
