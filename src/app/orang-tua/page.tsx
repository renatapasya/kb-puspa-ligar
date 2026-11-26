import { after } from "next/server";
import { cleanupUploads } from "@/services/unggahan";
import { requireUser } from "@/lib/session";
import { publicData } from "@/services/informasi";
import { Card, Badge, Alert } from "@/components/ui";
import { PageLink as Link } from "@/components/page-link";
import { formatDate } from "@/lib/dates";
import { database } from "@/lib/supabase";
import { formatWib } from "@/services/pendaftaran";
import type { NotificationRow } from "@/types/pendaftaran";
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireUser(["orang_tua"]);
  const { period, unavailable } = await publicData();const params = await searchParams;
  after(async () => { try { await cleanupUploads(user.id_user); } catch { /* Dapat dicoba ulang lewat formulir. */ } });
  const db = database();
  const [registrations, notifications] = await Promise.all([
    db.from("pendaftaran").select("id_pendaftaran,no_pendaftaran,nama_lengkap,status,kelompok").eq("id_user", user.id_user).order("id_pendaftaran", { ascending: false }).limit(50),
    db.from("notifikasi").select("id_notifikasi,id_pendaftaran,judul,isi,created_at,status_email").eq("id_user", user.id_user).order("id_notifikasi", { ascending: false }).limit(20),
  ]);
  return <><p className="eyebrow">PORTAL ORANG TUA DAN WALI</p><h1>Halo, {user.nama_lengkap}</h1><p className="lead">Daftarkan calon peserta didik dan pantau pendaftaran dari akun Anda.</p>
    {params.periode === "tutup" && <Alert>Pendaftaran telah ditutup atau belum dibuka.</Alert>}
    {unavailable && <Alert>Informasi periode belum dapat dimuat. Coba kembali.</Alert>}
    <Card><Badge>{period ? "Periode aktif" : "Pendaftaran belum tersedia"}</Badge><h2>{period?.tahun_ajaran || "Informasi pendaftaran"}</h2>
      {period && <><p>{formatDate(period.tanggal_mulai)} – {formatDate(period.tanggal_akhir)}</p><Link className="button" href="/orang-tua/pendaftaran">Isi formulir pendaftaran</Link></>}
      {!period && <p>Formulir baru dapat diisi saat periode dibuka. Pendaftaran yang sudah terkirim tetap dapat dilihat.</p>}
    </Card><Card><h2>Pendaftaran anak</h2>{registrations.error ? <Alert>Daftar pendaftaran belum dapat dimuat.</Alert> : registrations.data?.length ?
      <div className="table-scroll"><table><thead><tr><th>Nomor</th><th>Nama anak</th><th>Kelompok</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{registrations.data.map(row =>
        <tr key={row.id_pendaftaran}><td>{row.no_pendaftaran}</td><td>{row.nama_lengkap}</td><td>{row.kelompok || "Menunggu Admin"}</td><td><Badge>{row.status}</Badge></td><td><Link href={"/orang-tua/status/" + row.id_pendaftaran}>Lihat pendaftaran</Link></td></tr>)}</tbody></table></div>
      : <p>Belum ada pendaftaran terkirim.</p>}</Card>
    <Card><h2>Notifikasi</h2>{notifications.error ? <Alert>Notifikasi belum dapat dimuat.</Alert> : notifications.data?.length ? (notifications.data as NotificationRow[]).map(n =>
      <div key={n.id_notifikasi} className="info-row"><div><h3>{n.judul}</h3><p>{n.isi}</p><small>{formatWib(n.created_at)}</small></div><Link href={"/orang-tua/status/" + n.id_pendaftaran}>Lihat</Link></div>) : <p>Belum ada notifikasi.</p>}</Card>
  </>;
}
