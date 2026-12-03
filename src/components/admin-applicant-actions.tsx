"use client";
import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Alert, Card, Input } from "@/components/ui";
import { adminArchiveApplicant, adminChangeApplicantStatus, adminDeleteApplicant, adminUpdateApplicant } from "@/actions/admin-pendaftar";
import type { ParentRow, RegistrationRow } from "@/types/pendaftaran";
import type { RegistrationStatusLabel } from "@/types/domain";
import { registrationStatusLabels } from "@/types/domain";

export function AdminStatusForm({ id, status }: { id: number; status: RegistrationStatusLabel }) {
  const [state, action, pending] = useActionState(adminChangeApplicantStatus, {});
  const options = status === "Data Terkirim" ? ["Sedang Diverifikasi"]
    : status === "Sedang Diverifikasi" ? registrationStatusLabels.filter(item => item !== "Data Terkirim" && item !== "Sedang Diverifikasi") : [];
  const [nextStatus, setNextStatus] = useState(options[0] || "");
  if (!options.length) return <p className="muted">Status ini sudah final atau menunggu perbaikan dari orang tua.</p>;
  const requiresNote = nextStatus === "Perlu Perbaikan" || nextStatus === "Ditolak";
  return <form action={action} className="admin-action-form">
    <input type="hidden" name="id_pendaftaran" value={id} />
    {state.message && <Alert success={state.ok}>{state.message}</Alert>}
    {options.length === 1 ? <><input type="hidden" name="status" value={options[0]} /><p>Status berikutnya: <strong>{options[0]}</strong></p></> :
      <div className="field"><label htmlFor="status-baru">Status berikutnya</label><select id="status-baru" name="status" value={nextStatus} onChange={event => setNextStatus(event.target.value)}>
        {options.map(item => <option key={item}>{item}</option>)}</select></div>}
    <div className="field"><label htmlFor="catatan-status">Catatan Admin {requiresNote ? "*" : "(opsional)"}</label>
      <textarea id="catatan-status" name="catatan" rows={3} maxLength={2000} required={requiresNote} placeholder={requiresNote ? "Jelaskan perbaikan atau alasan keputusan." : "Catatan untuk riwayat (opsional)."} /></div>
    <p className="muted">Keputusan Diterima/Ditolak dicatat oleh Admin sesuai keputusan Kepala KB.</p>
    <Button disabled={pending}>{pending ? "Menyimpan status…" : "Simpan status & beri tahu orang tua"}</Button>
  </form>;
}

export function AdminApplicantEditForm({ row, parent }: { row: RegistrationRow; parent: ParentRow }) {
  const [state, action, pending] = useActionState(adminUpdateApplicant, {});
  const fields = state.fields || {};
  return <details className="admin-edit-details"><summary>Ubah data pendaftar</summary>
    <form action={action} className="admin-edit-form">
      <input type="hidden" name="id_pendaftaran" value={row.id_pendaftaran} />
      {state.message && <Alert success={state.ok}>{state.message}</Alert>}
      <h3>Data calon peserta didik</h3>
      <div className="two-columns"><Input id="nama_lengkap" label="Nama lengkap anak" defaultValue={row.nama_lengkap} maxLength={100} required error={fields.nama_lengkap?.[0]} />
        <Input id="nik" label="NIK anak" defaultValue={row.nik} maxLength={16} inputMode="numeric" required error={fields.nik?.[0]} /></div>
      <div className="two-columns"><Input id="tempat_lahir" label="Tempat lahir" defaultValue={row.tempat_lahir} maxLength={50} required error={fields.tempat_lahir?.[0]} />
        <Input id="tanggal_lahir" label="Tanggal lahir" type="date" defaultValue={row.tanggal_lahir} required error={fields.tanggal_lahir?.[0]} /></div>
      <div className="field"><label htmlFor="jenis_kelamin">Jenis kelamin</label><select id="jenis_kelamin" name="jenis_kelamin" defaultValue={row.jenis_kelamin}><option value="L">Laki-laki</option><option value="P">Perempuan</option></select></div>
      <div className="field"><label htmlFor="alamat">Alamat lengkap</label><textarea id="alamat" name="alamat" rows={3} maxLength={5000} defaultValue={row.alamat} required /></div>
      <div className="field"><label htmlFor="kelompok">Kelompok</label><select id="kelompok" name="kelompok" defaultValue={row.kelompok || ""}><option value="">Belum ditetapkan</option><option value="A">Kelompok A</option><option value="B">Kelompok B</option></select>
        <span className="muted">Admin dapat mengatur kelompok setelah memeriksa usia dan data anak.</span></div>
      <h3>Data orang tua/wali</h3>
      <div className="two-columns"><Input id="nama_ayah" label="Nama ayah" defaultValue={parent.nama_ayah} maxLength={100} required error={fields.nama_ayah?.[0]} />
        <Input id="nama_ibu" label="Nama ibu" defaultValue={parent.nama_ibu} maxLength={100} required error={fields.nama_ibu?.[0]} /></div>
      <div className="two-columns"><Input id="pekerjaan_ayah" label="Pekerjaan ayah (opsional)" defaultValue={parent.pekerjaan_ayah || ""} maxLength={100} />
        <Input id="pekerjaan_ibu" label="Pekerjaan ibu (opsional)" defaultValue={parent.pekerjaan_ibu || ""} maxLength={100} /></div>
      <Input id="no_hp" label="Nomor HP orang tua/wali" defaultValue={parent.no_hp} maxLength={15} required error={fields.no_hp?.[0]} />
      <div className="two-columns"><Input id="nama_wali" label="Nama wali (opsional)" defaultValue={parent.nama_wali || ""} maxLength={100} />
        <Input id="hubungan_wali" label="Hubungan wali (opsional)" defaultValue={parent.hubungan_wali || ""} maxLength={30} /></div>
      <Button disabled={pending}>{pending ? "Menyimpan…" : "Simpan perubahan data"}</Button>
    </form>
  </details>;
}

export function AdminArchiveForm({ id }: { id: number }) {
  const [state, action, pending] = useActionState(adminArchiveApplicant, {});
  return <form action={action} className="admin-action-form">
    <input type="hidden" name="id_pendaftaran" value={id} />
    {state.message && <Alert success={state.ok}>{state.message}</Alert>}
    <p className="muted">Arsip hanya menyembunyikan pendaftar dari daftar aktif; datanya tetap dapat dilihat di menu Arsip.</p>
    <Button className="secondary" disabled={pending}>{pending ? "Mengarsipkan…" : "Arsipkan pendaftar"}</Button>
  </form>;
}

export function AdminDeleteForm({ id }: { id: number }) {
  const router = useRouter();
  const [state, action, pending] = useActionState(adminDeleteApplicant, {});
  useEffect(() => { if (state.ok) router.push("/admin/pendaftar"); }, [state.ok, router]);
  return <form action={action} className="admin-action-form" onSubmit={event => {
    if (!window.confirm("Hapus pendaftar dan dokumen terkait secara permanen? Tindakan ini tidak dapat dibatalkan.")) event.preventDefault();
  }}>
    <input type="hidden" name="id_pendaftaran" value={id} />
    {state.message && <Alert success={state.ok}>{state.message}</Alert>}
    <Button className="danger" disabled={pending}>{pending ? "Menghapus…" : "Hapus permanen"}</Button>
  </form>;
}

export function AdminDeleteZone({ id, accepted, canArchive }: { id: number; accepted: boolean; canArchive: boolean }) {
  return <Card className="admin-danger-card"><h2>Arsip dan penghapusan</h2>
    {accepted ? <><p>Pendaftar berstatus Diterima tidak dapat dihapus. Setelah periode berakhir, data dapat diarsipkan.</p>
      {canArchive ? <AdminArchiveForm id={id} /> : <p className="muted">Periode pendaftaran masih berlangsung.</p>}</> : <><p>Penghapusan mencakup dokumen privat dan bukti PDF. Pendaftar Diterima hanya dapat diarsipkan.</p>
      {canArchive ? <AdminArchiveForm id={id} /> : <p className="muted">Arsip tersedia setelah periode pendaftaran selesai.</p>}
      <hr /><AdminDeleteForm id={id} /></>}
  </Card>;
}
