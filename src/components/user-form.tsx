"use client";
import { useActionState, useRef, useState } from "react";
import { userAction } from "@/actions/user";
import { internalUserSchema } from "@/lib/validations/auth";
import { Alert, Button, Input, Select } from "@/components/ui";
import type { ActionResult, InternalUser } from "@/types/domain";
export function UserForm({ user, self }: { user?: InternalUser; self: number }) {
  const [state, action, pending] = useActionState(userAction, {} as ActionResult);
  const [errors, setErrors] = useState<Record<string, string[] | undefined> | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const confirmed = useRef(false);
  const fields = errors ?? state.fields ?? {};
  return <><form ref={formRef} action={action} noValidate onSubmit={e => {
    const form = new FormData(e.currentTarget);
    const parsed = internalUserSchema.safeParse(Object.fromEntries(form));
    if (!parsed.success) { e.preventDefault(); setErrors(parsed.error.flatten().fieldErrors); return; }
    setErrors(null);
    if (user && parsed.data.status_akun === "nonaktif" && user.status_akun !== "nonaktif" && !confirmed.current) {
      e.preventDefault(); dialog.current?.showModal(); return;
    }
    confirmed.current = false;
  }}>
    {state.message && <Alert success={state.ok}>{state.message}</Alert>}
    <input type="hidden" name="id_user" value={user?.id_user || ""} />
    <Input id="nama_lengkap" label="Nama lengkap" maxLength={100} defaultValue={user?.nama_lengkap} error={fields.nama_lengkap?.[0]} required />
    <Input id="email" label="Email" type="email" maxLength={100} defaultValue={user?.email} error={fields.email?.[0]} required />
    <Input id="no_hp" label="Nomor HP" type="tel" maxLength={15} defaultValue={user?.no_hp} error={fields.no_hp?.[0]} required />
    <div className="two-columns">
      <Select id="peran" label="Peran" defaultValue={user?.peran || "admin"}>
        <option value="admin">Admin</option><option value="kepala_sekolah" disabled={user?.id_user === self}>Kepala Sekolah</option>
      </Select>
      <Select id="status_akun" label="Status akun" defaultValue={user?.status_akun || "aktif"}>
        <option value="aktif">Aktif</option><option value="nonaktif" disabled={user?.id_user === self}>Nonaktif</option>
      </Select>
    </div>
    <Input id="password" label={user ? "Kata sandi baru bila ingin diubah" : "Kata sandi awal"} type="password" autoComplete="new-password" maxLength={72} error={fields.password?.[0]} required={!user} />
    <Button disabled={pending}>{pending ? "Menyimpan…" : "Simpan akun"}</Button>
  </form>
  <dialog ref={dialog} aria-labelledby="confirm-title">
    <h2 id="confirm-title">Nonaktifkan akun ini?</h2><p>Pemilik akun akan keluar dan tidak dapat masuk kembali selama akun nonaktif.</p>
    <div className="button-row"><Button type="button" className="secondary" onClick={() => dialog.current?.close()}>Batal</Button>
      <Button type="button" onClick={() => { confirmed.current = true; dialog.current?.close(); formRef.current?.requestSubmit(); }}>Ya, nonaktifkan</Button></div>
  </dialog></>;
}
