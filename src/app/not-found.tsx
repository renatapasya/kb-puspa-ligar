import Link from "next/link";
export default function NotFound() {
  return <main className="error-page"><h1>Halaman tidak ditemukan</h1><Link className="button" href="/">Kembali ke beranda</Link></main>;
}
