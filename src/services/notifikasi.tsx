import "server-only";
import { database } from "@/lib/supabase";
import { RegistrationEmail } from "@/emails/pendaftaran";
import { RegistrationStatusEmail } from "@/emails/status-pendaftaran";
import { sendSmtpEmail } from "@/services/mailer";

async function sendNotificationEmail(notificationId: number, statusChange: boolean) {
  const db = database();
  const { data: notification, error: notificationError } = await db.from("notifikasi")
    .select("id_notifikasi,id_pendaftaran,id_user,status_email,isi")
    .eq("id_notifikasi", notificationId).single();
  if (notificationError || !notification || notification.status_email === "terkirim" || !notification.id_user) return;

  const [registration, user] = await Promise.all([
    db.from("pendaftaran").select("no_pendaftaran,status").eq("id_pendaftaran", notification.id_pendaftaran).single(),
    db.from("users").select("email").eq("id_user", notification.id_user).single(),
  ]);
  if (registration.error || user.error || !registration.data || !user.data) {
    await db.from("notifikasi").update({ status_email: "gagal", pesan_gagal: "Alamat penerima atau data pendaftaran tidak tersedia." }).eq("id_notifikasi", notificationId);
    return;
  }

  try {
    if (statusChange) {
      const base = process.env.APP_URL;
      if (!base) throw new Error("APP_URL belum dikonfigurasi.");
      await sendSmtpEmail({
        to: user.data.email,
        subject: `Status pendaftaran ${registration.data.no_pendaftaran} diperbarui`,
        react: <RegistrationStatusEmail number={registration.data.no_pendaftaran} update={notification.isi}
          url={new URL("/orang-tua", base).toString()} />,
      });
    } else {
      await sendSmtpEmail({
        to: user.data.email,
        subject: "Pendaftaran PPDB KB Puspa Ligar terkirim",
        react: <RegistrationEmail number={registration.data.no_pendaftaran} status={registration.data.status} />,
      });
    }
    await db.from("notifikasi").update({ status_email: "terkirim", pesan_gagal: null }).eq("id_notifikasi", notificationId);
  } catch {
    await db.from("notifikasi").update({ status_email: "gagal", pesan_gagal: "Email gagal dikirim. Periksa konfigurasi SMTP dan akun pengirim." }).eq("id_notifikasi", notificationId);
  }
}

export async function sendRegistrationNotification(id: number) {
  const db = database();
  const { data: notification, error } = await db.from("notifikasi").select("id_notifikasi")
    .eq("id_pendaftaran", id).order("id_notifikasi", { ascending: true }).limit(1).maybeSingle();
  if (!error && notification) await sendNotificationEmail(notification.id_notifikasi, false);
}

export async function sendRegistrationStatusNotification(notificationId: number) {
  await sendNotificationEmail(notificationId, true);
}
