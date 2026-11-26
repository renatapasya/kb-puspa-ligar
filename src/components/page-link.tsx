import type { AnchorHTMLAttributes } from "react";

// Navigasi dokumen penuh untuk portal: tidak bergantung pada cache router client.
// Tetap menggunakan route Next.js, pemeriksaan sesi dan hak akses server yang sama.
export function PageLink(props: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a {...props} />;
}
