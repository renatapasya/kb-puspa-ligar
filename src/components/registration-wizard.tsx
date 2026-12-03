"use client";
import { useEffect, useRef, useState } from "react";
import { nikSchema } from "@/lib/validations/nik";
import { registrationDataSchema, submissionSchema } from "@/lib/validations/pendaftaran";
import { documentKinds, documentLabels, validateDocumentMeta, type DocumentKind } from "@/lib/validations/dokumen";
import { validCalendarDate } from "@/lib/validations/periode";
import { calculateAge } from "@/services/kelompok";
import { submitRegistration } from "@/actions/pendaftaran";
import { discardUpload } from "@/actions/dokumen";
import { Alert, Button, Card } from "@/components/ui";
import type { Period } from "@/types/domain";

type Section = "anak" | "orang_tua";
type Upload = { id: string; name: string };
const initialChild = { nama_lengkap: "", nik: "", tempat_lahir: "", tanggal_lahir: "", jenis_kelamin: "", alamat: "" };
const initialParent = { nama_ayah: "", nama_ibu: "", pekerjaan_ayah: "", pekerjaan_ibu: "", no_hp: "", nama_wali: "", hubungan_wali: "" };
export function RegistrationWizard({ period, today, phone }: { period: Period; today: string; phone: string }) {
  const [child, setChild] = useState<Record<string, string>>(initialChild);
  const [parent, setParent] = useState<Record<string, string>>({ ...initialParent, no_hp: phone });
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState<Partial<Record<DocumentKind, File>>>({});
  const [uploads, setUploads] = useState<Partial<Record<DocumentKind, Upload>>>({});
  const [busy, setBusy] = useState("");
  const [consent, setConsent] = useState(false);
  const leaving = useRef(false);
  const locked = useRef(false);
  const dirty = Object.values(child).some(Boolean) || Object.values(files).some(Boolean);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => { if (dirty && !leaving.current) event.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const nikValid = nikSchema.safeParse(child.nik).success;
  const nikError = child.nik.length && !nikValid
    ? "NIK wajib tepat 16 digit angka (0–9), tidak boleh kurang atau lebih, tanpa huruf atau spasi."
    : errors["anak.nik"];
  const age = validCalendarDate(child.tanggal_lahir) && child.tanggal_lahir <= today ? calculateAge(child.tanggal_lahir, today) : null;
  function validateData() {
    const parsed = registrationDataSchema.safeParse({ anak: child, orang_tua: parent });
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map(i => [i.path.join("."), i.message])));
      setMessage("Periksa kembali isian yang ditandai.");return false;
    }
    setErrors({});setMessage("");return true;
  }
  function field(section: Section, name: string, label: string, options: { max?: number; type?: string; optional?: boolean } = {}) {
    const values = section === "anak" ? child : parent;
    const update = section === "anak" ? setChild : setParent;
    const id = section + "-" + name;
    const isNik = section === "anak" && name === "nik";
    const error = isNik ? nikError : errors[section + "." + name];
    return <div className="field" key={id}><label htmlFor={id}>{label}{options.optional ? " (opsional)" : " *"}</label>
      <input id={id} name={id} type={options.type || "text"} value={values[name]} maxLength={isNik ? 64 : options.max} minLength={isNik ? 16 : undefined} pattern={isNik ? "[0-9]{16}" : undefined} max={options.type === "date" ? today : undefined}
        required={!options.optional} inputMode={name === "nik" ? "numeric" : undefined} autoComplete="off" disabled={Boolean(busy)}
        onChange={e => update(old => ({ ...old, [name]: e.target.value }))} aria-invalid={Boolean(error)} aria-describedby={[isNik ? id + "-hint" : "", error ? id + "-error" : ""].filter(Boolean).join(" ") || undefined} />
      {isNik && <span id={id + "-hint"} className="muted" aria-live="polite">{values[name].length}/16 karakter · Wajib 16 digit angka. Angka nol di depan tetap disimpan.</span>}
      {error && <span className="field-error" id={id + "-error"} role="alert">{error}</span>}
    </div>;
  }
  async function chooseFile(kind: DocumentKind, file: File | undefined) {
    const old = uploads[kind];setUploads(v => ({ ...v, [kind]: undefined }));
    setFiles(v => ({ ...v, [kind]: file }));setMessage("");
    if (old) { try { await discardUpload(old.id); } catch { /* Antrean kedaluwarsa dapat dibersihkan ulang. */ } }
    if (file) { const error = validateDocumentMeta(kind, file);if (error) setMessage(documentLabels[kind] + ": " + error); }
  }
  async function uploadFile(kind: DocumentKind) {
    const file = files[kind];if (!file || locked.current) return;
    const error = validateDocumentMeta(kind, file);if (error) { setMessage(documentLabels[kind] + ": " + error);return; }
    locked.current = true;setBusy(kind);setMessage("");
    try {
      if (uploads[kind]) { const discard = await discardUpload(uploads[kind]!.id);if (!discard.ok) throw new Error(discard.message); }
      setUploads(v => ({ ...v, [kind]: undefined }));
      const form = new FormData();form.set("jenis_dokumen", kind);form.set("berkas", file);
      const response = await fetch("/api/dokumen/unggah", { method: "POST", body: form });
      const result: { id?: string; name?: string; message?: string } = await response.json();
      if (!response.ok || !result.id) throw new Error(result.message || "Unggah gagal. Coba kembali.");
      setUploads(v => ({ ...v, [kind]: { id: result.id!, name: file.name } }));
    } catch (e) { setMessage(e instanceof Error ? e.message : "Koneksi terputus. Coba unggah kembali."); }
    finally { locked.current = false;setBusy(""); }
  }
  async function send() {
    if (locked.current || !validateData()) { if (!locked.current) setStep(1);return; }
    const input = { anak: child, orang_tua: parent, id_periode: period.id_periode, unggahan: documentKinds.map(k => uploads[k]?.id), persetujuan: consent };
    const check = submissionSchema.safeParse(input);
    if (!check.success) { setMessage(check.error.issues[0]?.message || "Periksa dokumen dan persetujuan.");return; }
    locked.current = true;setBusy("kirim");setMessage("");
    try {
      const result = await submitRegistration(input);
      if (result.ok && result.id) { leaving.current = true;window.location.assign(new URL("/orang-tua/status/" + result.id + "?terkirim=1", window.location.origin).href);return; }
      setMessage(result.message || "Pengiriman belum berhasil.");
    } catch { setMessage("Respons belum diterima. Isian tetap tersedia; periksa dashboard sebelum mengirim ulang."); }
    locked.current = false;setBusy("");
  }
  return <>
    <p className="eyebrow">PENDAFTARAN TAHUN AJARAN {period.tahun_ajaran}</p><h1>Formulir pendaftaran siswa baru</h1>
    <p className="lead">Lengkapi ketiga langkah. Isian tetap tersedia saat kembali ke langkah sebelumnya, selama halaman ini tidak ditutup atau dimuat ulang.</p>
    <ol className="registration-stepper" aria-label="Langkah pendaftaran">{["Data anak & orang tua", "Unggah dokumen", "Persetujuan & kirim"].map((label, index) =>
      <li key={label} aria-current={step === index + 1 ? "step" : undefined}><span>{index + 1}</span>{label}</li>)}</ol>
    {message && <div tabIndex={-1}><Alert>{message}</Alert></div>}
    {step === 1 && <form noValidate onSubmit={e => { e.preventDefault();if (validateData()) { setStep(2);window.scrollTo(0, 0); } }}>
      <Card><h2>Data calon peserta didik</h2><p className="muted">Kolom bertanda * wajib diisi. NIK disimpan sebagai teks agar angka nol di depan tetap utuh.</p>
        {field("anak", "nama_lengkap", "Nama lengkap anak", { max: 100 })}
        <div className="two-columns">{field("anak", "nik", "NIK anak", { max: 16 })}{field("anak", "tempat_lahir", "Tempat lahir", { max: 50 })}</div>
        <div className="two-columns">{field("anak", "tanggal_lahir", "Tanggal lahir", { type: "date" })}
          <div className="field"><label htmlFor="jenis-kelamin">Jenis kelamin *</label><select id="jenis-kelamin" required value={child.jenis_kelamin} onChange={e => setChild(v => ({ ...v, jenis_kelamin: e.target.value }))} aria-invalid={Boolean(errors["anak.jenis_kelamin"])}>
            <option value="">Pilih jenis kelamin</option><option value="L">Laki-laki</option><option value="P">Perempuan</option></select>
            {errors["anak.jenis_kelamin"] && <span className="field-error">{errors["anak.jenis_kelamin"]}</span>}</div></div>
        <div className="field"><label htmlFor="alamat-anak">Alamat lengkap *</label><textarea id="alamat-anak" value={child.alamat} maxLength={5000} required rows={3}
          onChange={e => setChild(v => ({ ...v, alamat: e.target.value }))} aria-invalid={Boolean(errors["anak.alamat"])} />{errors["anak.alamat"] && <span className="field-error">{errors["anak.alamat"]}</span>}</div>
        <div aria-live="polite">{age && <Alert success={Boolean(age.group)}>Usia sementara: {age.years} tahun {age.months} bulan. {age.group ? "Kelompok " + age.group + "." : "Usia di luar rentang 4–kurang dari 6 tahun. Pendaftaran tetap boleh dikirim; kelompok ditentukan Admin saat verifikasi."} Usia dan kelompok dihitung ulang oleh server pada tanggal pengiriman WIB.</Alert>}</div>
      </Card><Card><h2>Data orang tua/wali</h2><div className="two-columns">{field("orang_tua", "nama_ayah", "Nama ayah", { max: 100 })}{field("orang_tua", "nama_ibu", "Nama ibu", { max: 100 })}
        {field("orang_tua", "pekerjaan_ayah", "Pekerjaan ayah", { max: 100, optional: true })}{field("orang_tua", "pekerjaan_ibu", "Pekerjaan ibu", { max: 100, optional: true })}</div>
        {field("orang_tua", "no_hp", "Nomor HP orang tua/wali", { type: "tel", max: 15 })}
        <div className="two-columns">{field("orang_tua", "nama_wali", "Nama wali", { max: 100, optional: true })}{field("orang_tua", "hubungan_wali", "Hubungan wali dengan anak", { max: 30, optional: true })}</div>
        <p className="muted">Apabila hanya memiliki wali dan data ayah/ibu tidak tersedia, hubungi Admin untuk penjelasan isian. Jangan mengisi nama rekaan.</p>
      </Card><Button type="submit" disabled={!nikValid}>Lanjut ke unggah dokumen</Button>
    </form>}
    {step === 2 && <><Card><h2>Unggah dokumen persyaratan</h2><p>Unggah berkas satu per satu. Dokumen disimpan privat dan hanya dapat diakses oleh pemilik pendaftaran serta Admin.</p>
      {documentKinds.map(kind => <div className="upload-item" key={kind}><strong className="upload-title">{documentLabels[kind]} *</strong>
        <p className="muted" id={`${kind}-hint`}>{kind === "pas_foto" ? "JPG/PNG, maksimal 1 MB." : "PDF/JPG, maksimal 2 MB."}</p>
        <div className="upload-controls">
        <input className="upload-input" id={kind} type="file" aria-label={`Berkas ${documentLabels[kind]}`} aria-describedby={`${kind}-hint ${kind}-status`} accept={kind === "pas_foto" ? ".jpg,.jpeg,.png" : ".pdf,.jpg,.jpeg"} disabled={Boolean(busy)}
          onChange={e => void chooseFile(kind, e.target.files?.[0])} />
        <label className="upload-picker button secondary" htmlFor={kind} aria-disabled={Boolean(busy)} onClick={e => { if (busy) e.preventDefault(); }}>
          {files[kind] ? "Ganti berkas" : "Pilih berkas"}
        </label>
        </div>
        <p className={`upload-file-name${uploads[kind] ? " is-uploaded" : ""}`} id={`${kind}-status`} role="status">
          {uploads[kind] ? `Berhasil diunggah: ${uploads[kind]!.name}` : files[kind] ? `Dipilih: ${files[kind]!.name}` : "Belum ada berkas dipilih."}
        </p>
        <Button type="button" className="secondary" disabled={!files[kind] || Boolean(busy)} onClick={() => void uploadFile(kind)}>{busy === kind ? "Mengunggah…" : uploads[kind] ? "Unggah ulang" : "Unggah " + documentLabels[kind]}</Button>
      </div>)}
      <p className="muted">Unggahan sementara berlaku 60 menit. Jika melewati waktu tersebut, unggah ulang sebelum mengirim.</p>
      <Button type="button" className="secondary" disabled={Boolean(busy)} onClick={async () => { setBusy("bersih");try { const result = await discardUpload(null);setMessage(result.message); } catch { setMessage("Pembersihan belum berhasil."); } finally { setBusy(""); } }}>Bersihkan unggahan kedaluwarsa</Button>
    </Card><div className="button-row"><Button type="button" className="secondary" disabled={Boolean(busy)} onClick={() => setStep(1)}>Kembali ke data anak</Button>
      <Button type="button" disabled={Boolean(busy) || !documentKinds.every(k => uploads[k])} onClick={() => { setMessage("");setStep(3);window.scrollTo(0, 0); }}>Lanjut ke persetujuan</Button></div></>}
    {step === 3 && <><Card><h2>Periksa kembali data pendaftaran</h2><dl><dt>Nama anak</dt><dd>{child.nama_lengkap}</dd><dt>NIK</dt><dd>{child.nik}</dd><dt>Tempat, tanggal lahir</dt><dd>{child.tempat_lahir}, {child.tanggal_lahir}</dd><dt>Jenis kelamin</dt><dd>{child.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"}</dd><dt>Alamat</dt><dd>{child.alamat}</dd>
      <dt>Nama ayah</dt><dd>{parent.nama_ayah}</dd><dt>Nama ibu</dt><dd>{parent.nama_ibu}</dd><dt>Pekerjaan ayah</dt><dd>{parent.pekerjaan_ayah || "—"}</dd><dt>Pekerjaan ibu</dt><dd>{parent.pekerjaan_ibu || "—"}</dd><dt>Nomor HP</dt><dd>{parent.no_hp}</dd><dt>Wali</dt><dd>{parent.nama_wali || "—"} {parent.hubungan_wali}</dd><dt>Kelompok sementara</dt><dd>{age?.group || "Menunggu penetapan Admin"}</dd></dl>
      <h3>Dokumen</h3><ul>{documentKinds.map(k => <li key={k}>{documentLabels[k]}: {uploads[k]?.name || "Belum diunggah"}</li>)}</ul>
      <label className="consent"><input type="checkbox" checked={consent} disabled={Boolean(busy)} onChange={e => setConsent(e.target.checked)} />
        <span>Saya menyatakan data yang diisi benar dan menyetujui penggunaan data pribadi anak serta orang tua/wali untuk keperluan proses PPDB KB Puspa Ligar.</span></label>
      <p className="muted">Nomor pendaftaran diterbitkan setelah pengiriman berhasil. Pengiriman formulir bukan keputusan penerimaan.</p>
    </Card><div className="button-row"><Button type="button" className="secondary" disabled={Boolean(busy)} onClick={() => setStep(2)}>Kembali ke unggah dokumen</Button>
      <Button type="button" disabled={Boolean(busy) || !consent || !documentKinds.every(k => uploads[k])} onClick={() => void send()}>{busy === "kirim" ? "Mengirim pendaftaran…" : "Kirim pendaftaran"}</Button></div></>}
  </>;
}
