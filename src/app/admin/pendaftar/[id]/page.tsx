import { notFound } from "next/navigation";
import { PageLink as Link } from "@/components/page-link";
import { Alert, Badge, Card } from "@/components/ui";
import { AdminApplicantEditForm, AdminDeleteZone, AdminStatusForm } from "@/components/admin-applicant-actions";
import { requireUser } from "@/lib/session";
import { adminApplicantDetails } from "@/services/admin-pendaftar";
import { formatDate, jakartaDate } from "@/lib/dates";
import { formatWib } from "@/services/pendaftaran";
import { documentLabels } from "@/lib/validations/dokumen";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser(["admin"]);
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  let details;
  try { details = await adminApplicantDetails(id, user); }
  catch { return <Alert>Rincian pendaftar belum dapat dimuat. Coba kembali.</Alert>; }
  if (!details) notFound();
  const { registration: row, parent, documents, period } = details;
  const canArchive = Boolean(period && period.tanggal_akhir < jakartaDate());
  return <>
    <p className="eyebrow">PENGELOLAAN PPDB · {row.no_pendaftaran}</p>
    <div className="page-heading-row"><div><h1>{row.nama_lengkap}</h1><p className="lead">Rincian pendaftar dan pemeriksaan Admin.</p></div>
      <div className="button-row compact"><Link href="/admin/pendaftar" className="button secondary">Kembali ke daftar</Link><Badge>{row.status}</Badge></div></div>
    {row.is_arsip && <Alert>Data ini berada di arsip. Data dapat dilihat tetapi tidak dapat diubah.</Alert>}
    <div className="admin-detail-grid">
      <Card><h2>Data calon peserta didik</h2><dl className="detail-list">
        <dt>Nomor pendaftaran</dt><dd>{row.no_pendaftaran}</dd><dt>NIK</dt><dd>{row.nik}</dd>
        <dt>Tempat, tanggal lahir</dt><dd>{row.tempat_lahir}, {formatDate(row.tanggal_lahir)}</dd>
        <dt>Jenis kelamin</dt><dd>{row.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"}</dd>
        <dt>Alamat</dt><dd className="preserve">{row.alamat}</dd><dt>Kelompok</dt><dd>{row.kelompok ? `Kelompok ${row.kelompok}` : "Belum ditetapkan"}</dd>
        <dt>Periode</dt><dd>{period?.tahun_ajaran || "—"}</dd><dt>Status</dt><dd>{row.status}</dd>
        <dt>Dikirim</dt><dd>{formatWib(row.tanggal_kirim)}</dd>{row.is_arsip && <><dt>Diarsipkan</dt><dd>{row.tanggal_arsip ? formatWib(row.tanggal_arsip) : "—"}</dd></>}
      </dl></Card>
      <Card><h2>Data orang tua/wali</h2><dl className="detail-list">
        <dt>Nama ayah</dt><dd>{parent.nama_ayah}</dd><dt>Pekerjaan ayah</dt><dd>{parent.pekerjaan_ayah || "—"}</dd>
        <dt>Nama ibu</dt><dd>{parent.nama_ibu}</dd><dt>Pekerjaan ibu</dt><dd>{parent.pekerjaan_ibu || "—"}</dd>
        <dt>Nomor HP</dt><dd>{parent.no_hp}</dd><dt>Wali</dt><dd>{parent.nama_wali || "—"}{parent.hubungan_wali ? ` (${parent.hubungan_wali})` : ""}</dd>
        <dt>Email akun</dt><dd>{details.email || "Tidak memakai akun orang tua (pendaftar langsung)"}</dd>
        <dt>Persetujuan data</dt><dd>{row.persetujuan_data ? "Diberikan" : "Belum tercatat"}</dd>
      </dl></Card>
    </div>

    <Card><h2>Dokumen persyaratan</h2><p className="muted">Dokumen hanya dapat dibuka setelah sesi Admin terverifikasi.</p>
      {documents.length ? <div className="admin-document-grid">{documents.map(document => <article className="admin-document" key={document.id_dokumen}>
        <div><strong>{documentLabels[document.jenis_dokumen]}</strong><span className="table-secondary">{document.nama_asli} · {(document.ukuran_byte / 1048576).toFixed(2)} MB</span></div>
        <div className="button-row compact"><a className="button secondary" href={`/api/dokumen/${document.id_dokumen}?preview=1`} target="_blank" rel="noreferrer">Pratinjau</a>
          <a className="button outline-dark" href={`/api/dokumen/${document.id_dokumen}`}>Unduh</a></div>
      </article>)}</div> : <p>Belum ada dokumen terdaftar.</p>}
    </Card>

    <div className="admin-detail-grid">
      <Card><h2>Catatan Admin & status</h2>
        {row.catatan_admin && <Alert>{row.catatan_admin}</Alert>}
        {!row.is_arsip ? <AdminStatusForm id={id} status={row.status} /> : <p className="muted">Arsip hanya dapat dilihat.</p>}
      </Card>
      <Card><h2>Riwayat status</h2><ol className="status-history">{details.history.map(item => <li key={item.id_riwayat}>
        <strong>{item.status_lama ? `${item.status_lama} → ${item.status_baru}` : item.status_baru}</strong>
        <span className="table-secondary">{formatWib(item.created_at)} · {item.nama_petugas}</span>
        {item.catatan && <p>{item.catatan}</p>}
      </li>)}</ol></Card>
    </div>

    {!row.is_arsip && <>
      <Card><h2>Data pendaftar</h2><p className="muted">Perubahan data tidak mengubah status pendaftaran. Riwayat status tetap tersimpan.</p>
        <AdminApplicantEditForm row={row} parent={parent} /></Card>
      <AdminDeleteZone id={id} accepted={row.status === "Diterima"} canArchive={canArchive} />
    </>}
  </>;
}
