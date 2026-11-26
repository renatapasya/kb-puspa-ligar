import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { registrationDetails, formatWib } from "@/services/pendaftaran";
import { Card, Alert, Badge } from "@/components/ui";
import { PageLink as Link } from "@/components/page-link";
import { documentLabels } from "@/lib/validations/dokumen";
import { formatDate } from "@/lib/dates";
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireUser(["orang_tua"]);
  const detail = await registrationDetails(Number((await params).id), user);
  if (!detail) notFound();
  const { registration: p, parent, documents, history } = detail;
  return <><p className="eyebrow">STATUS PENDAFTARAN</p><h1>{p.no_pendaftaran}</h1>
    {(await searchParams).terkirim === "1" && <Alert success>Pendaftaran berhasil dikirim. Simpan nomor pendaftaran Anda. Bukti PDF sedang disiapkan dan dapat dibuat ulang melalui tombol unduh.</Alert>}
    <Card><Badge>{p.status}</Badge><h2>{p.nama_lengkap}</h2><dl><dt>NIK</dt><dd>{p.nik}</dd><dt>Tempat, tanggal lahir</dt><dd>{p.tempat_lahir}, {formatDate(p.tanggal_lahir)}</dd>
      <dt>Kelompok</dt><dd>{p.kelompok || "Menunggu penetapan Admin"}</dd><dt>Dikirim</dt><dd>{formatWib(p.tanggal_kirim)}</dd><dt>Alamat</dt><dd>{p.alamat}</dd></dl>
      {p.catatan_admin && <Alert>{p.catatan_admin}</Alert>}
      <p className="muted">Penerimaan ditetapkan Kepala KB di luar sistem; Admin mencatat hasilnya.</p>
      <Link className="button" href={"/api/bukti/" + p.id_pendaftaran} target="_blank" rel="noopener noreferrer">Unduh bukti PDF</Link>
    </Card><Card><h2>Data orang tua/wali</h2><dl><dt>Nama ayah</dt><dd>{parent.nama_ayah}</dd><dt>Nama ibu</dt><dd>{parent.nama_ibu}</dd>
      <dt>Pekerjaan ayah</dt><dd>{parent.pekerjaan_ayah || "—"}</dd><dt>Pekerjaan ibu</dt><dd>{parent.pekerjaan_ibu || "—"}</dd><dt>Nomor HP</dt><dd>{parent.no_hp}</dd>
      {parent.nama_wali && <><dt>Wali</dt><dd>{parent.nama_wali} {parent.hubungan_wali && "(" + parent.hubungan_wali + ")"}</dd></>}</dl></Card>
    <Card><h2>Dokumen pendaftaran</h2>{documents.map(doc => <div className="info-row" key={doc.id_dokumen}><div><h3>{documentLabels[doc.jenis_dokumen]}</h3><p>{doc.nama_asli} · {Math.ceil(doc.ukuran_byte / 1024)} KB</p></div>
      <Link href={"/api/dokumen/" + doc.id_dokumen} target="_blank" rel="noopener noreferrer">Unduh</Link></div>)}</Card>
    <Card><h2>Riwayat status</h2><ol className="status-history">{history.map(h => <li key={h.id_riwayat}><strong>{h.status_baru}</strong><p>{formatWib(h.created_at)}</p>{h.catatan && <p>{h.catatan}</p>}</li>)}</ol></Card>
    <Link href="/orang-tua">Kembali ke dashboard</Link>
  </>;
}
