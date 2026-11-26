import { PageLink as Link } from "@/components/page-link";
import { requireUser } from "@/lib/session";
import { database } from "@/lib/supabase";
import { Card, Badge, Alert } from "@/components/ui";
import { PeriodForm, InfoForm } from "@/components/settings-forms";
import { formatDate, periodIsActive } from "@/lib/dates";
import type { Period, SchoolInfo } from "@/types/domain";
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireUser(["admin"]);
  const params = await searchParams;
  const tab = params.tab === "informasi" ? "informasi" : "periode";
  const [periodResult, infoResult] = await Promise.all([
    database().from("periode_pendaftaran").select("id_periode,tahun_ajaran,tanggal_mulai,tanggal_akhir").order("tanggal_mulai", { ascending: false }),
    database().from("informasi_sekolah").select("kunci,judul,isi").order("id_info"),
  ]);
  if (periodResult.error || infoResult.error) return <Alert>Data pengaturan belum dapat dimuat. Coba kembali.</Alert>;
  const periods = periodResult.data as Period[];
  const info = infoResult.data as SchoolInfo[];
  const selected = periods.find(p => String(p.id_periode) === params.ubah);
  const selectedInfo = info.find(p => p.kunci === params.kunci);
  return <><p className="eyebrow">PENGATURAN PPDB</p><h1>Periode & informasi sekolah</h1>
    <p className="lead">Kelola waktu pembukaan dan informasi yang dilihat orang tua.</p>
    <nav className="tabs" aria-label="Bagian pengaturan"><Link href="/admin/periode" aria-current={tab === "periode" ? "page" : undefined}>Periode pendaftaran</Link>
      <Link href="/admin/periode?tab=informasi" aria-current={tab === "informasi" ? "page" : undefined}>Informasi sekolah</Link></nav>
    {tab === "periode" ? <>
      <Card><h2>{selected ? "Ubah periode" : "Tambah periode pendaftaran"}</h2><PeriodForm key={selected?.id_periode || "new"} period={selected} /></Card>
      <Card><h2>Daftar periode</h2><div className="table-scroll"><table><thead><tr><th>Tahun ajaran</th><th>Tanggal buka</th><th>Tanggal tutup</th><th>Status</th><th>Aksi</th></tr></thead>
        <tbody>{periods.map(p => <tr key={p.id_periode}><td>{p.tahun_ajaran}</td><td>{formatDate(p.tanggal_mulai)}</td><td>{formatDate(p.tanggal_akhir)}</td>
          <td><Badge>{periodIsActive(p.tanggal_mulai, p.tanggal_akhir) ? "Aktif" : "Tidak aktif"}</Badge></td><td><Link href={"/admin/periode?ubah=" + p.id_periode}>Ubah</Link></td></tr>)}
          {!periods.length && <tr><td colSpan={5}>Data tidak ditemukan.</td></tr>}</tbody></table></div></Card>
    </> : <>
      <Card><h2>{selectedInfo ? "Ubah informasi" : "Tambah informasi"}</h2><InfoForm key={selectedInfo?.kunci || "new"} info={selectedInfo} /></Card>
      <Card><h2>Informasi tersimpan</h2>{info.map(row => <div key={row.kunci} className="info-row"><div><h3>{row.judul}</h3><p className="preserve">{row.isi}</p></div><Link href={"/admin/periode?tab=informasi&kunci=" + row.kunci}>Ubah</Link></div>)}
        {!info.length && <p>Data tidak ditemukan.</p>}</Card>
    </>}
  </>;
}
