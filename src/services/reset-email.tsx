import "server-only";
import { ResetPasswordEmail } from "@/emails/reset-password";
import { sendSmtpEmail } from "@/services/mailer";
export async function sendResetEmail(to: string, token: string) {
  const base = process.env.APP_URL;
  if (!base) throw new Error("APP_URL belum dikonfigurasi.");
  const url = new URL("/atur-ulang-password", base);
  // Fragmen tidak dikirim ke server, access log, atau header Referer.
  url.hash = token;
  await sendSmtpEmail({
    to,
    subject: "Atur ulang kata sandi PPDB KB Puspa Ligar",
    react: <ResetPasswordEmail url={url.toString()} />,
  });
}
