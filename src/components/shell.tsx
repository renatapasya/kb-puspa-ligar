import type { ReactNode } from "react";
import { PageLink as Link } from "@/components/page-link";
import Image from "next/image";
import { logoutAction } from "@/actions/auth";
import { SessionMonitor } from "@/components/session-monitor";
import type { SessionUser } from "@/types/domain";
const menus = {
  orang_tua: [["Dashboard", "/orang-tua"], ["Formulir pendaftaran", "/orang-tua/pendaftaran"]],
  admin: [["Dashboard", "/admin"], ["Kelola pendaftar", "/admin/pendaftar"], ["Periode & informasi", "/admin/periode"], ["Kelola akun internal", "/admin/akun"]],
  kepala_sekolah: [["Dashboard Kepala Sekolah", "/kepala-sekolah"]],
};
export function Shell({ user, children }: { user: SessionUser; children: ReactNode }) {
  return <div className="portal">
    <aside className="sidebar"><Link href="/" className="brand"><Image src="/logo.jpeg" width={44} height={44} alt="Logo KB Puspa Ligar" /><span>KB Puspa Ligar<small>PORTAL PPDB</small></span></Link>
      <nav aria-label="Menu portal">{menus[user.peran].map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</nav>
      <div className="sidebar-user"><strong>{user.nama_lengkap}</strong><small>{user.peran.replaceAll("_", " ")}</small>
        <form action={logoutAction}><button type="submit" className="logout">Keluar</button></form>
      </div>
    </aside>
    <div className="portal-body"><header className="portal-top"><Link href="/">Beranda publik</Link><span>{user.nama_lengkap}</span></header>
      <main className="portal-main">{children}</main></div>
    <SessionMonitor initialLastSeen={user.last_seen} />
  </div>;
}
