import Image from "next/image";
import { PageLink as Link } from "@/components/page-link";
import { publicData } from "@/services/informasi";
import { formatDate } from "@/lib/dates";
import { Alert, Badge } from "@/components/ui";

export const dynamic = "force-dynamic";
export default async function HomePage() {
  const { period, info, unavailable } = await publicData();
  const get = (key: string) => info.find(row => row.kunci === key);
  return <>
    <header className="public-header"><div className="public-nav">
      <Link href="/" className="brand"><Image src="/logo.jpeg" width={46} height={46} alt="Logo KB Puspa Ligar" priority /><span>KB Puspa Ligar<small>PPDB ONLINE</small></span></Link>
      <nav aria-label="Navigasi utama"><a href="#profil">Profil sekolah</a><a href="#persyaratan">Persyaratan</a><a href="#jadwal">Jadwal PPDB</a><a href="#alur">Alur pendaftaran</a><a href="#kontak">Kontak</a></nav>
      <Link href="/login" className="nav-login">Masuk</Link>
      {period && <Link className="button yellow" href="/registrasi">Daftar sekarang</Link>}
    </div></header>
    <main>
      <section className="hero"><div className="public-container hero-grid">
        <div><Badge>{period ? "PPDB " + period.tahun_ajaran + " dibuka" : "Informasi PPDB KB Puspa Ligar"}</Badge>
          <h1>Langkah awal ceria buah hati di KB Puspa Ligar</h1>
          <p>Pendaftaran peserta didik baru secara online. Isi data calon peserta didik dan pantau status berkas melalui akun orang tua atau wali.</p>
          <div className="button-row">{period ? <Link href="/registrasi" className="button yellow">Daftar online sekarang</Link> : <button className="button yellow" disabled>Pendaftaran belum dibuka</button>}
            <a href="#persyaratan" className="button outline">Panduan & persyaratan</a></div>
          {period && <p className="hero-period">{formatDate(period.tanggal_mulai)} – {formatDate(period.tanggal_akhir)}</p>}
        </div>
        <div className="hero-photo"><Image src="/sekolah.jpeg" width={1280} height={960} alt="Kegiatan bersama peserta didik KB Puspa Ligar" priority sizes="(max-width: 768px) 100vw, 45vw" /><p>Kelompok Belajar Puspa Ligar</p></div>
      </div></section>
      <div className="public-container">
        {unavailable && <Alert>Informasi pendaftaran belum dapat dimuat. Silakan periksa kembali nanti.</Alert>}
        <section id="profil" className="public-section"><p className="eyebrow">TENTANG SEKOLAH</p><h2>Membimbing dengan kasih, menumbuhkan potensi anak</h2>
          {get("profil") && <p className="preserve lead">{get("profil")?.isi}</p>}
          <div className="dashboard-grid">{["visi", "misi"].map(key => <article className="card" key={key}><h3>{get(key)?.judul || (key === "visi" ? "Visi sekolah" : "Misi sekolah")}</h3>
            <p className="preserve">{get(key)?.isi || "Informasi akan dilengkapi oleh Admin KB."}</p></article>)}</div>
        </section>
        <section id="persyaratan" className="public-section"><p className="eyebrow">PERSIAPAN PENDAFTARAN</p><h2>Persyaratan dokumen</h2>
          <div className="three-columns">
            <article className="card"><span className="step-number">01</span><h3>Kartu Keluarga</h3><p>Format PDF atau JPG. Maksimal 2 MB.</p></article>
            <article className="card"><span className="step-number">02</span><h3>Akta Kelahiran</h3><p>Format PDF atau JPG. Maksimal 2 MB.</p></article>
            <article className="card"><span className="step-number">03</span><h3>Pas Foto Anak</h3><p>Format JPG atau PNG. Maksimal 1 MB.</p></article>
          </div>{get("persyaratan") && <p className="preserve">{get("persyaratan")?.isi}</p>}
        </section>
        <section id="jadwal" className="public-section"><h2>Jadwal pendaftaran</h2><article className="card">
          <Badge>{period ? "Pendaftaran dibuka" : "Tidak ada periode aktif"}</Badge>
          {period ? <><h3>Tahun ajaran {period.tahun_ajaran}</h3><p>{formatDate(period.tanggal_mulai)} sampai {formatDate(period.tanggal_akhir)}</p></>
            : <p>Jadwal periode aktif akan ditampilkan setelah ditetapkan oleh Admin.</p>}
          {get("jadwal") && <p className="preserve">{get("jadwal")?.isi}</p>}
        </article></section>
        <section id="alur" className="public-section"><h2>Alur pendaftaran online</h2><div className="four-columns">
          {[["Buat akun", "Daftar dan masuk menggunakan email."], ["Isi formulir", "Lengkapi data anak dan orang tua/wali, unggah dokumen, lalu beri persetujuan."],
            ["Verifikasi Admin", "Pantau status dan perbaiki berkas bila diminta."], ["Lihat hasil", "Lihat keputusan yang dicatat Admin dan unduh bukti pendaftaran."]].map(([title, text], i) =>
            <article className="card" key={title}><span className="step-number">{i + 1}</span><h3>{title}</h3><p>{text}</p></article>)}
        </div></section>
      </div>
    </main>
    <footer id="kontak" className="public-footer"><div className="public-container footer-grid"><div><h2>KB Puspa Ligar</h2><p>Sistem Informasi Pendaftaran Peserta Didik Baru</p></div>
      <div><h3>{get("kontak")?.judul || "Kontak sekolah"}</h3><p className="preserve">{get("kontak")?.isi || "Informasi kontak resmi akan dilengkapi oleh Admin KB."}</p></div>
      <div><Link href="/login">Masuk akun PPDB →</Link></div></div></footer>
  </>;
}
