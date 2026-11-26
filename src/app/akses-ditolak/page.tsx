import Link from "next/link";
export default function Page() {
  return <main className="error-page"><h1>Akses tidak diizinkan</h1><p>Akun Anda tidak memiliki hak untuk membuka bagian ini.</p><Link className="button" href="/login">Kembali ke masuk</Link></main>;
}
