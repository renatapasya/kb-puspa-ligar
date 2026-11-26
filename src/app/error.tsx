"use client";
import { Button } from "@/components/ui";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="error-page"><h1>Halaman belum dapat dimuat</h1><p>Periksa koneksi atau konfigurasi layanan, lalu coba kembali.</p><Button onClick={reset}>Coba lagi</Button></main>;
}
