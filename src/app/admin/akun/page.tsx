import { PageLink as Link } from "@/components/page-link";
import { requireUser } from "@/lib/session";
import { database } from "@/lib/supabase";
import { Card, Alert, Badge } from "@/components/ui";
import { UserForm } from "@/components/user-form";
import type { InternalUser } from "@/types/domain";
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const actor = await requireUser(["admin"]);
  const params = await searchParams;
  const { data, error } = await database().from("users")
    .select("id_user,nama_lengkap,email,no_hp,peran,status_akun")
    .in("peran", ["admin", "kepala_sekolah"]).order("nama_lengkap");
  if (error) return <Alert>Akun belum dapat dimuat. Coba kembali.</Alert>;
  const users = data as InternalUser[];
  const selected = users.find(u => String(u.id_user) === params.ubah);
  return <><p className="eyebrow">HAK AKSES SEKOLAH</p><h1>Kelola akun internal</h1>
    <p className="lead">Admin mengelola akun petugas dan Kepala Sekolah. Akun sendiri tetap aktif sebagai Admin.</p>
    <Card><h2>{selected ? "Ubah akun petugas" : "Tambah akun internal"}</h2><UserForm key={selected?.id_user || "new"} user={selected} self={actor.id_user} />
      {selected && <p><Link href="/admin/akun">Kembali ke tambah akun</Link></p>}</Card>
    <Card><h2>Daftar akun</h2><div className="table-scroll"><table><thead><tr><th>Nama</th><th>Email</th><th>Peran</th><th>Status</th><th>Aksi</th></tr></thead>
      <tbody>{users.map(u => <tr key={u.id_user}><td>{u.nama_lengkap}{u.id_user === actor.id_user && " (Anda)"}</td><td>{u.email}</td><td>{u.peran.replaceAll("_", " ")}</td>
        <td><Badge>{u.status_akun}</Badge></td><td><Link href={"/admin/akun?ubah=" + u.id_user}>Ubah</Link></td></tr>)}</tbody></table></div></Card>
  </>;
}
