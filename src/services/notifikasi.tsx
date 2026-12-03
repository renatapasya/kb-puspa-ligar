import "server-only";
import { database } from "@/lib/supabase";
import { RegistrationEmail } from "@/emails/pendaftaran";
import { sendSmtpEmail } from "@/services/mailer";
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
  if (user) {
    try {
      await sendSmtpEmail({
        to: user.email,
        subject: "Pendaftaran PPDB KB Puspa Ligar terkirim",
        react: <RegistrationEmail number={registration.no_pendaftaran} status={registration.status} />,
      });
      await db.from("notifikasi").update({ status_email: "terkirim", pesan_gagal: null }).eq("id_notifikasi", notification.id_notifikasi);
      return;
    } catch { failure = "Email gagal dikirim. Periksa konfigurasi SMTP dan akun pengirim."; }
  }
  await db.from("notifikasi").update({ status_email: "gagal", pesan_gagal: failure }).eq("id_notifikasi", notification.id_notifikasi);
}
