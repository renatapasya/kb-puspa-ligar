import { PageLink as Link } from "@/components/page-link";
import { requireUser } from "@/lib/session";
import { adminApplicantList } from "@/services/admin-pendaftar";
import { formatDate } from "@/lib/dates";
import { Badge, Card } from "@/components/ui";
import { registrationStatusLabels } from "@/types/domain";

function pageHref(filters: Awaited<ReturnType<typeof adminApplicantList>>["filters"], page: number) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.status) params.set("status", filters.status);
  if (filters.kelompok) params.set("kelompok", filters.kelompok);
  if (filters.idPeriode) params.set("periode", String(filters.idPeriode));
  if (filters.arsip) params.set("arsip", "1");
  params.set("halaman", String(page));
  return `/admin/pendaftar?${params.toString()}`;
}

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireUser(["admin"]);
  const result = await adminApplicantList(await searchParams);
  const pageCount = Math.max(1, Math.ceil(result.total / result.pageSize));
  return <>
    <p className="eyebrow">PENGELOLAAN PPDB</p>
    <div className="page-heading-row"><div><h1>{result.filters.arsip ? "Arsip pendaftar" : "Data pendaftar"}</h1>
      <p className="lead">Cari pendaftar, periksa dokumen, dan catat hasil verifikasi.</p></div>
      <div className="button-row compact"><Link className="button" href="/admin/pendaftar/tambah">Tambah pendaftar langsung</Link>
        <Link className="button secondary" href={result.filters.arsip ? "/admin/pendaftar" : "/admin/pendaftar?arsip=1"}>{result.filters.arsip ? "Pendaftar aktif" : "Lihat arsip"}</Link></div>
    </div>
    <Card className="admin-filter-card"><form method="get" className="admin-filters">
      {result.filters.arsip && <input type="hidden" name="arsip" value="1" />}
      <div className="field"><label htmlFor="q">Cari pendaftar</label><input id="q" name="q" defaultValue={result.filters.q} placeholder="Nama, NIK, atau nomor pendaftaran" maxLength={80} /></div>
      <div className="field"><label htmlFor="status">Status</label><select id="status" name="status" defaultValue={result.filters.status}><option value="">Semua status</option>{registrationStatusLabels.map(status => <option key={status}>{status}</option>)}</select></div>
      <div className="field"><label htmlFor="kelompok">Kelompok</label><select id="kelompok" name="kelompok" defaultValue={result.filters.kelompok}><option value="">Semua kelompok</option><option value="A">Kelompok A</option><option value="B">Kelompok B</option></select></div>
      <div className="field"><label htmlFor="periode">Periode</label><select id="periode" name="periode" defaultValue={result.filters.idPeriode || ""}><option value="">Semua periode</option>
        {result.periods.map(period => <option key={period.id_periode} value={period.id_periode}>{period.tahun_ajaran}</option>)}</select></div>
      <div className="filter-actions"><button className="button" type="submit">Terapkan filter</button><Link href={result.filters.arsip ? "/admin/pendaftar?arsip=1" : "/admin/pendaftar"} className="text-button">Reset</Link></div>
    </form></Card>
    <div className="admin-result-summary"><p className="muted">{result.total} pendaftar · Halaman {result.page} dari {pageCount}</p></div>
    {result.rows.length === 0 ? <Card><h2>Belum ada hasil</h2><p className="muted">Coba ubah kata pencarian atau filter yang dipilih.</p></Card> :
      <Card className="admin-table-card"><div className="table-scroll"><table className="admin-applicant-table">
        <thead><tr><th>Nomor</th><th>Calon peserta didik</th><th>Periode</th><th>Kelompok</th><th>Status</th><th>Tanggal masuk</th><th><span className="sr-only">Aksi</span></th></tr></thead>
        <tbody>{result.rows.map(row => {
          const period = result.periods.find(item => item.id_periode === row.id_periode);
          return <tr key={row.id_pendaftaran}><td><strong>{row.no_pendaftaran}</strong></td>
            <td>{row.nama_lengkap}<small className="table-secondary">NIK {row.nik}</small></td>
            <td>{period?.tahun_ajaran || "—"}</td><td>{row.kelompok ? `Kelompok ${row.kelompok}` : "Belum ditetapkan"}</td>
            <td><Badge>{row.status}</Badge></td><td>{formatDate(row.tanggal_kirim)}</td>
            <td><Link href={`/admin/pendaftar/${row.id_pendaftaran}`} className="button secondary compact-button">Detail</Link></td></tr>;
        })}</tbody>
      </table></div></Card>}
    {result.total > result.pageSize && <nav className="admin-pagination" aria-label="Navigasi halaman daftar pendaftar">
      {result.page > 1 ? <Link className="button secondary" href={pageHref(result.filters, result.page - 1)}>Sebelumnya</Link> : <span />}
      <span>Halaman {result.page} / {pageCount}</span>
      {result.page < pageCount ? <Link className="button secondary" href={pageHref(result.filters, result.page + 1)}>Berikutnya</Link> : <span />}
    </nav>}
  </>;
}
