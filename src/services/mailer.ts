import "server-only";
import nodemailer from "nodemailer";
import { render } from "@react-email/render";
import type { ReactElement } from "react";

let transporter: ReturnType<typeof nodemailer.createTransport> | undefined;

function smtpConfig() {
  const host = process.env.SMTP_HOST?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const portSecure = port === 465;
  const secureValue = process.env.SMTP_SECURE?.trim().toLowerCase();
  const secure = secureValue ? secureValue === "true" : portSecure;
  const user = process.env.SMTP_USER?.trim();
  const password = process.env.SMTP_PASSWORD;

  if (!host || !from || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("SMTP belum dikonfigurasi.");
  }
  if (secureValue && secureValue !== "true" && secureValue !== "false") {
    throw new Error("Konfigurasi SMTP_SECURE tidak valid.");
  }
  if (Boolean(user) !== Boolean(password)) {
    throw new Error("SMTP_USER dan SMTP_PASSWORD harus diisi bersama.");
  }

  return { host, from, port, secure, user, password };
}

export async function sendSmtpEmail({ to, subject, react }: {
  to: string;
  subject: string;
  react: ReactElement;
}) {
  const config = smtpConfig();
  transporter ??= nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    requireTLS: !config.secure && process.env.SMTP_REQUIRE_TLS?.trim().toLowerCase() !== "false",
    ...(config.user && config.password ? { auth: { user: config.user, pass: config.password } } : {}),
    connectionTimeout: 15_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });

  await transporter.sendMail({
    from: config.from,
    to,
    subject,
    html: await render(react),
  });
}
