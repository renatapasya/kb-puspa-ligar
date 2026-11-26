import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: { default: "PPDB KB Puspa Ligar", template: "%s | PPDB KB Puspa Ligar" },
  description: "Pendaftaran peserta didik baru KB Puspa Ligar.",
  robots: { index: false, follow: false },
  icons: { icon: "/logo.jpeg" },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body><a href="#main-content" className="skip-link">Lewati ke isi</a><div id="main-content">{children}</div></body></html>;
}
