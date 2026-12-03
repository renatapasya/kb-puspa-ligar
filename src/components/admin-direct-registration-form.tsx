"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { adminCreateApplicant, discardAdminApplicantUpload } from "@/actions/admin-pendaftar";
import { Alert, Button, Card } from "@/components/ui";
import { documentKinds, documentLabels, validateDocumentMeta, type DocumentKind } from "@/lib/validations/dokumen";
import type { Period } from "@/types/domain";

type ApplicantUpload = { id: string; name: string };
const emptyChild = { nama_lengkap: "", nik: "", tempat_lahir: "", tanggal_lahir: "", jenis_kelamin: "", alamat: "" };
const emptyParent = { nama_ayah: "", nama_ibu: "", pekerjaan_ayah: "", pekerjaan_ibu: "", no_hp: "", nama_wali: "", hubungan_wali: "" };

export function AdminDirectRegistrationForm({ period }: { period: Period }) {
  const router = useRouter();
  const [child, setChild] = useState(emptyChild);
  const [parent, setParent] = useState(emptyParent);
  const [files, setFiles] = useState<Partial<Record<DocumentKind, File>>>({});
  const [uploads, setUploads] = useState<Partial<Record<DocumentKind, ApplicantUpload>>>({});
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  async function chooseFile(kind: DocumentKind, file?: File) {
    const prior = uploads[kind];
    setUploads(current => ({ ...current, [kind]: undefined }));
    setFiles(current => ({ ...current, [kind]: file }));
    setMessage("");
    if (prior) await discardAdminApplicantUpload(prior.id);
    if (file) {
      const error = validateDocumentMeta(kind, file);
      if (error) setMessage(`${documentLabels[kind]}: ${error}`);
    }
  }

  async function uploadFile(kind: DocumentKind) {
    const file = files[kind];
    if (!file || busy) return;
    const validationError = validateDocumentMeta(kind, file);
    if (validationError) { setMessage(`${documentLabels[kind]}: ${validationError}`); return; }
    setBusy(kind);setMessage("");
    try {
      const body = new FormData();body.set("jenis_dokumen", kind);body.set("berkas", file);
      const response = await fetch("/api/dokumen/unggah", { method: "POST", body });
      const result: { id?: string; message?: string } = await response.json();
      if (!response.ok || !result.id) throw new Error(result.message || "Unggah belum berhasil. Coba kembali.");
      setUploads(current => ({ ...current, [kind]: { id: result.id!, name: file.name } }));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Koneksi terputus. Coba unggah kembali.");
    } finally { setBusy(""); }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!consent) { setMessage("Persetujuan orang tua/wali perlu dicatat sebelum pendaftaran disimpan.");return; }
    if (!documentKinds.every(kind => uploads[kind])) { setMessage("Unggah ketiga dokumen terlebih dahulu.");return; }
    setBusy("submit");setMessage("");
    const result = await adminCreateApplicant({
      anak: child,
      orang_tua: parent,
      id_periode: period.id_periode,
      unggahan: documentKinds.map(kind => uploads[kind]!.id),
      persetujuan: true,
    });
    if (result.ok && result.id) { router.push(`/admin/pendaftar/${result.id}`);router.refresh();return; }
    setMessage(result.message || "Pendaftar belum berhasil disimpan.");setBusy("");
  }

  function childField(name: keyof typeof emptyChild, label: string, props: { type?: string; maxLength?: number } = {}) {
    const id = `direct-${name}`;
    return <div className="field" key={name}><label htmlFor={id}>{label} *</label>
      <input id={id} name={name} type={props.type || "text"} value={child[name]} maxLength={props.maxLength} required disabled={Boolean(busy)}
        inputMode={name === "nik" ? "numeric" : undefined} onChange={event => setChild(value => ({ ...value, [name]: event.target.value }))} />
    </div>;
  }
  function parentField(name: keyof typeof emptyParent, label: string, optional = false) {
    const id = `direct-${name}`;
    return <div className="field" key={name}><label htmlFor={id}>{label}{optional ? " (opsional)" : " *"}</label>
      <input id={id} name={name} type={name === "no_hp" ? "tel" : "text"} value={parent[name]} maxLength={name === "no_hp" ? 15 : 100}
        required={!optional} disabled={Boolean(busy)} onChange={event => setParent(value => ({ ...value, [name]: event.target.value }))} />
    </div>;
  }

  return <form onSubmit={submit} noValidate>
    {message && <Alert>{message}</Alert>}
    <Card><h2>Data calon peserta didik</h2>
      <div className="two-columns">{childField("nama_lengkap", "Nama lengkap anak", { maxLength: 100 })}{childField("nik", "NIK anak", { maxLength: 16 })}</div>
      <div className="two-columns">{childField("tempat_lahir", "Tempat lahir", { maxLength: 50 })}{childField("tanggal_lahir", "Tanggal lahir", { type: "date" })}</div>
      <div className="field"><label htmlFor="direct-jenis_kelamin">Jenis kelamin *</label><select id="direct-jenis_kelamin" value={child.jenis_kelamin} required disabled={Boolean(busy)} onChange={event => setChild(value => ({ ...value, jenis_kelamin: event.target.value }))}>
        <option value="">Pilih jenis kelamin</option><option value="L">Laki-laki</option><option value="P">Perempuan</option></select></div>
      <div className="field"><label htmlFor="direct-alamat">Alamat lengkap *</label><textarea id="direct-alamat" rows={3} maxLength={5000} value={child.alamat} required disabled={Boolean(busy)} onChange={event => setChild(value => ({ ...value, alamat: event.target.value }))} /></div>
    </Card>
    <Card><h2>Data orang tua/wali</h2><div className="two-columns">{parentField("nama_ayah", "Nama ayah")}{parentField("nama_ibu", "Nama ibu")}</div>
      <div className="two-columns">{parentField("pekerjaan_ayah", "Pekerjaan ayah", true)}{parentField("pekerjaan_ibu", "Pekerjaan ibu", true)}</div>
      {parentField("no_hp", "Nomor HP orang tua/wali")}
      <div className="two-columns">{parentField("nama_wali", "Nama wali", true)}{parentField("hubungan_wali", "Hubungan wali", true)}</div>
    </Card>
    <Card><h2>Dokumen persyaratan</h2><p className="muted">Periode aktif: {period.tahun_ajaran}. Berkas disimpan di bucket privat.</p>
      {documentKinds.map(kind => <div className="upload-item" key={kind}><strong className="upload-title">{documentLabels[kind]} *</strong>
        <p className="muted" id={`direct-${kind}-hint`}>{kind === "pas_foto" ? "JPG/PNG, maksimal 1 MB." : "PDF/JPG, maksimal 2 MB."}</p>
        <div className="upload-controls"><input className="upload-input" id={`direct-${kind}`} type="file" disabled={Boolean(busy)}
          accept={kind === "pas_foto" ? ".jpg,.jpeg,.png" : ".pdf,.jpg,.jpeg"} aria-describedby={`direct-${kind}-hint`}
          onChange={event => void chooseFile(kind, event.target.files?.[0])} />
          <label className="upload-picker button secondary" htmlFor={`direct-${kind}`} aria-disabled={Boolean(busy)} onClick={event => { if (busy) event.preventDefault(); }}>
            {files[kind] ? "Ganti berkas" : "Pilih berkas"}
          </label>
          <Button type="button" className="secondary" disabled={!files[kind] || Boolean(busy)} onClick={() => void uploadFile(kind)}>
            {busy === kind ? "Mengunggah…" : uploads[kind] ? "Unggah ulang" : "Unggah"}
          </Button>
        </div>
        <p className={`upload-file-name${uploads[kind] ? " is-uploaded" : ""}`} role="status">
          {uploads[kind] ? `Berhasil diunggah: ${uploads[kind]!.name}` : files[kind] ? `Dipilih: ${files[kind]!.name}` : "Belum ada berkas dipilih."}
        </p>
      </div>)}
      <label className="consent"><input type="checkbox" checked={consent} disabled={Boolean(busy)} onChange={event => setConsent(event.target.checked)} />
        <span>Orang tua/wali telah menyatakan persetujuan penggunaan data pribadi untuk proses PPDB KB Puspa Ligar. *</span></label>
    </Card>
    <div className="button-row"><Button type="submit" disabled={Boolean(busy) || !documentKinds.every(kind => uploads[kind]) || !consent}>
      {busy === "submit" ? "Menyimpan pendaftaran…" : "Simpan pendaftar langsung"}</Button></div>
  </form>;
}
