import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { AuthForm } from "@/components/auth-form";
import { Alert } from "@/components/ui";

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  return <AuthShell>
    <nav className="auth-tabs" aria-label="Akun"><Link href="/login" >Masuk akun</Link><Link href="/registrasi" aria-current="page">Daftar baru</Link></nav>
    <h2>Daftar akun orang tua</h2><p className="muted">Buat akun untuk memulai pendaftaran calon peserta didik.</p>
    {params.terdaftar && <Alert success>Akun berhasil dibuat. Silakan masuk.</Alert>}
    {params.reset && <Alert success>Kata sandi berhasil diubah. Silakan masuk kembali.</Alert>}
    {params.keluar && <Alert success>Anda sudah keluar.</Alert>}
    {params.alasan === "sesi" && <Alert>Sesi berakhir atau belum tersedia. Silakan masuk kembali.</Alert>}
    {params.alasan === "gagal-keluar" && <Alert>Server belum dapat mencabut sesi. Periksa koneksi dan ulangi Keluar dari dashboard.</Alert>}
    <AuthForm mode="register" />
  </AuthShell>;
}
