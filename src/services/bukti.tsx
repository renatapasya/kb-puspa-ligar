import "server-only";
import { Document, Page, Text, View, StyleSheet, renderToBuffer } from "@react-pdf/renderer";
import { database } from "@/lib/supabase";
import { PRIVATE_BUCKET } from "@/services/unggahan";
import type { RegistrationRow, ParentRow } from "@/types/pendaftaran";
import { formatDate } from "@/lib/dates";
import { formatWib } from "@/services/pendaftaran";
const styles = StyleSheet.create({ page: { padding: 40, fontFamily: "Helvetica", fontSize: 11, lineHeight: 1.6 }, title: { fontSize: 18, marginBottom: 4 }, section: { marginTop: 18 }, label: { fontSize: 10, color: "#555555" }, footer: { marginTop: 30, fontSize: 10 } });
function Evidence({ row, parent }: { row: RegistrationRow; parent: ParentRow }) {
  return <Document><Page size="A4" style={styles.page}>
    <Text style={styles.title}>BUKTI PENDAFTARAN</Text><Text>KB Puspa Ligar</Text><Text>{row.no_pendaftaran}</Text>
    <View style={styles.section}><Text style={styles.label}>Data calon peserta didik</Text>
      <Text>Nama: {row.nama_lengkap}</Text><Text>NIK: {row.nik}</Text><Text>Tempat, tanggal lahir: {row.tempat_lahir}, {formatDate(row.tanggal_lahir)}</Text>
      <Text>Jenis kelamin: {row.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"}</Text><Text>Kelompok: {row.kelompok || "Menunggu penetapan Admin"}</Text><Text>Alamat: {row.alamat}</Text>
    </View><View style={styles.section}><Text style={styles.label}>Orang tua/wali</Text><Text>Ayah: {parent.nama_ayah}</Text><Text>Ibu: {parent.nama_ibu}</Text>
      {parent.nama_wali && <Text>Wali: {parent.nama_wali}</Text>}<Text>Nomor HP: {parent.no_hp}</Text></View>
    <View style={styles.section}><Text>Dikirim: {formatWib(row.tanggal_kirim)}</Text><Text>Persetujuan penggunaan data telah diberikan saat pengiriman.</Text></View>
    <Text style={styles.footer}>Bukti ini menyatakan pendaftaran telah dikirim, bukan keputusan penerimaan. Pantau status terbaru melalui akun PPDB. Keputusan penerimaan ditetapkan Kepala KB di luar sistem.</Text>
  </Page></Document>;
}
export async function ensureEvidence(id: number) {
  const db = database();
  const prior = await db.from("bukti_pendaftaran").select("path_pdf").eq("id_pendaftaran", id).maybeSingle();
  if (prior.error) throw new Error("Bukti belum dapat dimuat.");
  if (prior.data) {
    const file = await db.storage.from(PRIVATE_BUCKET).download(prior.data.path_pdf);
    if (!file.error && file.data) return prior.data.path_pdf as string;
  }
  const [reg, parent] = await Promise.all([
    db.from("pendaftaran").select("*").eq("id_pendaftaran", id).single(),
    db.from("data_orang_tua").select("nama_ayah,nama_ibu,no_hp,nama_wali").eq("id_pendaftaran", id).single(),
  ]);
  if (reg.error || parent.error) throw new Error("Bukti belum dapat dibuat.");
  const bytes = await renderToBuffer(<Evidence row={reg.data as RegistrationRow} parent={parent.data as ParentRow} />);
  const path = `bukti/${id}/pendaftaran.pdf`;
  const uploaded = await db.storage.from(PRIVATE_BUCKET).upload(path, bytes, { contentType: "application/pdf", upsert: true });
  if (uploaded.error) throw new Error("Bukti belum dapat disimpan.");
  const saved = await db.from("bukti_pendaftaran").upsert({ id_pendaftaran: id, path_pdf: path }, { onConflict: "id_pendaftaran" });
  if (saved.error) throw new Error("Bukti belum dapat dicatat.");
  return path;
}
