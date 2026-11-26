import Image from "next/image";
import { PageLink as Link } from "@/components/page-link";
import type { ReactNode } from "react";
export function AuthShell({ children }: { children: ReactNode }) {
  return <div className="auth-page">
    <header className="auth-top"><Link href="/">← Kembali ke Beranda PPDB</Link><span>KB Puspa Ligar</span></header>
    <main className="auth-grid">
      <aside className="auth-story">
        <Link href="/" className="brand"><Image src="/logo.jpeg" width={52} height={52} alt="Logo KB Puspa Ligar" /><span>KB Puspa Ligar<small>PORTAL PENDAFTARAN</small></span></Link>
        <Image src="/sekolah.jpeg" width={1280} height={960} className="story-photo" alt="Kegiatan bersama peserta didik KB Puspa Ligar" priority />
        <h1>Satu pintu menuju pendidikan karakter buah hati</h1>
        <p>Daftarkan calon peserta didik dan pantau perkembangan berkas melalui akun orang tua atau wali.</p>
        <p className="privacy-note">Data anak dan dokumen persyaratan diakses sesuai hak pengguna.</p>
      </aside>
      <section className="auth-content"><div className="auth-card">{children}</div>
        <p className="muted">© {new Date().getFullYear()} KB Puspa Ligar</p>
      </section>
    </main>
  </div>;
}
