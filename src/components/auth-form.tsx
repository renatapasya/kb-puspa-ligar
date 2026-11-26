"use client";
import { useActionState, useState, useEffect, useRef } from "react";
import { PageLink as Link } from "@/components/page-link";
import { registerAction, loginAction, requestResetAction, resetPasswordAction } from "@/actions/auth";
import { registerSchema, loginSchema, forgotSchema, resetSchema } from "@/lib/validations/auth";
import { Alert, Button, Input } from "@/components/ui";
import type { ActionResult } from "@/types/domain";

type Mode = "login" | "register" | "forgot" | "reset";
const actions = { login: loginAction, register: registerAction, forgot: requestResetAction, reset: resetPasswordAction };
const schemas = { login: loginSchema, register: registerSchema, forgot: forgotSchema, reset: resetSchema };
const labels = { login: "Masuk ke Dashboard PPDB", register: "Buat akun orang tua", forgot: "Kirim tautan pengaturan ulang", reset: "Simpan kata sandi baru" };
export function AuthForm({ mode }: { mode: Mode }) {
  const [state, action, pending] = useActionState(actions[mode], {} as ActionResult);
  const [errors, setErrors] = useState<Record<string, string[] | undefined> | null>(null);
  const tokenInput = useRef<HTMLInputElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (mode === "reset") {
      if (tokenInput.current) {
        tokenInput.current.value = window.location.hash.slice(1);
        tokenInput.current.defaultValue = window.location.hash.slice(1);
      }
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, [mode]);
  const fields = errors ?? state.fields ?? {};
  return <form action={action} noValidate onSubmit={event => {
    const result = schemas[mode].safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!result.success) { event.preventDefault(); setErrors(result.error.flatten().fieldErrors); }
    else setErrors(null);
  }}>
    {state.message && <Alert success={state.ok}>{state.message}</Alert>}
    {mode === "reset" && <input ref={tokenInput} type="hidden" name="token" />}
    {mode === "register" && <Input id="nama_lengkap" label="Nama lengkap orang tua/wali" maxLength={100} autoComplete="name" required error={fields.nama_lengkap?.[0]} />}
    {mode !== "reset" && <Input id="email" label="Alamat email" type="email" maxLength={100} autoComplete="email" required error={fields.email?.[0]} />}
    {mode === "register" && <Input id="no_hp" label="Nomor HP aktif" type="tel" maxLength={15} autoComplete="tel" required error={fields.no_hp?.[0]} />}
    {mode !== "forgot" && <>
      <Input id="password" label={mode === "reset" ? "Kata sandi baru" : "Kata sandi"} type={visible ? "text" : "password"}
        maxLength={72} autoComplete={mode === "login" ? "current-password" : "new-password"} required error={fields.password?.[0]} />
      <button type="button" className="text-button" aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? "Sembunyikan" : "Tampilkan"} kata sandi</button>
    </>}
    {(mode === "register" || mode === "reset") && <Input id="confirmation" label="Konfirmasi kata sandi" type={visible ? "text" : "password"}
      autoComplete="new-password" required error={fields.confirmation?.[0]} />}
    {mode === "reset" && fields.token && <Alert>{fields.token[0]} <Link href="/lupa-password">Minta tautan baru</Link></Alert>}
    {mode === "login" && <p className="form-link"><Link href="/lupa-password">Lupa kata sandi?</Link></p>}
    <Button type="submit" className="full" disabled={pending}>{pending ? "Sedang memproses…" : labels[mode]}</Button>
    {mode === "forgot" && <p className="form-link"><Link href="/login">Kembali ke halaman masuk</Link></p>}
  </form>;
}
