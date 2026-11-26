import "server-only";
import { Resend } from "resend";
import { ResetPasswordEmail } from "@/emails/reset-password";
export async function sendResetEmail(to: string, token: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  const base = process.env.APP_URL;
  if (!key || !from || !base) throw new Error("Email belum dikonfigurasi.");
  const url = new URL("/atur-ulang-password", base);
  // Fragmen tidak dikirim ke server, access log, atau header Referer.
  url.hash = token;
  const { error } = await new Resend(key).emails.send({
    from, to, subject: "Atur ulang kata sandi PPDB KB Puspa Ligar",
    react: <ResetPasswordEmail url={url.toString()} />,
  });
  if (error) throw new Error("Pengiriman email gagal.");
}
