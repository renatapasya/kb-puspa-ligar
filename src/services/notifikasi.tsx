import "server-only";
import { Resend } from "resend";
import { database } from "@/lib/supabase";
import { RegistrationEmail } from "@/emails/pendaftaran";
export async function sendRegistrationNotification(id: number) {
  const db = database();
  const { data: registration, error } = await db.from("pendaftaran").select("id_user,no_pendaftaran,status").eq("id_pendaftaran", id).single();
  if (error || !registration) return;
  const { data: notification } = await db.from("notifikasi").select("id_notifikasi,status_email")
    .eq("id_pendaftaran", id).order("id_notifikasi", { ascending: true }).limit(1).maybeSingle();
  if (!notification || notification.status_email === "terkirim") return;
  if (!registration.id_user) return;
  const { data: user } = await db.from("users").select("email").eq("id_user", registration.id_user).single();
  let failure = "Layanan email belum dikonfigurasi.";
  if (user && process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
    try {
      const result = await new Resend(process.env.RESEND_API_KEY).emails.send({
        from: process.env.EMAIL_FROM, to: user.email, subject: "Pendaftaran PPDB KB Puspa Ligar terkirim",
        react: <RegistrationEmail number={registration.no_pendaftaran} status={registration.status} />,
      }, { idempotencyKey: `ppdb-awal-${notification.id_notifikasi}` });
      if (!result.error) {
        await db.from("notifikasi").update({ status_email: "terkirim", pesan_gagal: null }).eq("id_notifikasi", notification.id_notifikasi);
        return;
      }
      failure = "Penyedia email menolak pengiriman. Periksa domain pengirim dan konfigurasi akun.";
    } catch { failure = "Layanan email tidak dapat dihubungi."; }
  }
  await db.from("notifikasi").update({ status_email: "gagal", pesan_gagal: failure }).eq("id_notifikasi", notification.id_notifikasi);
}
