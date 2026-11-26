"use client";
import { useActionState, useState } from "react";
import { periodeAction } from "@/actions/periode";
import { informasiAction } from "@/actions/informasi";
import { periodSchema, infoSchema, infoKeys } from "@/lib/validations/periode";
import { Alert, Button, Input, Select } from "@/components/ui";
import type { ActionResult, Period, SchoolInfo } from "@/types/domain";

export function PeriodForm({ period }: { period?: Period }) {
  const [state, action, pending] = useActionState(periodeAction, {} as ActionResult);
  const [errors, setErrors] = useState<Record<string, string[] | undefined> | null>(null);
  const fields = errors ?? state.fields ?? {};
  return <form action={action} noValidate onSubmit={e => {
    const p = periodSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!p.success) { e.preventDefault(); setErrors(p.error.flatten().fieldErrors); } else setErrors(null);
  }}>
    {state.message && <Alert success={state.ok}>{state.message}</Alert>}
    <input type="hidden" name="id_periode" value={period?.id_periode || ""} />
    <Input id="tahun_ajaran" label="Tahun ajaran" placeholder="2026/2027" maxLength={9} defaultValue={period?.tahun_ajaran} error={fields.tahun_ajaran?.[0]} required />
    <div className="two-columns"><Input id="tanggal_mulai" label="Tanggal pembukaan" type="date" defaultValue={period?.tanggal_mulai} error={fields.tanggal_mulai?.[0]} required />
      <Input id="tanggal_akhir" label="Tanggal penutupan" type="date" defaultValue={period?.tanggal_akhir} error={fields.tanggal_akhir?.[0]} required /></div>
    <p className="muted">Tanggal dihitung menurut WIB. Tanggal awal dan akhir termasuk masa pendaftaran.</p>
    <Button disabled={pending}>{pending ? "Menyimpan…" : period ? "Simpan perubahan periode" : "Tambah periode"}</Button>
  </form>;
}
export function InfoForm({ info }: { info?: SchoolInfo }) {
  const [content, setContent] = useState(info?.isi || "");
  const [state, action, pending] = useActionState(informasiAction, {} as ActionResult);
  const [errors, setErrors] = useState<Record<string, string[] | undefined> | null>(null);
  const fields = errors ?? state.fields ?? {};
  return <form action={action} noValidate onSubmit={e => {
    const p = infoSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!p.success) { e.preventDefault(); setErrors(p.error.flatten().fieldErrors); } else setErrors(null);
  }}>
    {state.message && <Alert success={state.ok}>{state.message}</Alert>}
    <Select id="kunci" label="Bagian informasi" defaultValue={info?.kunci || "profil"}>
      {infoKeys.map(k => <option key={k} value={k}>{k.replaceAll("_", " ")}</option>)}
    </Select>
    <Input id="judul" label="Judul" defaultValue={info?.judul} maxLength={100} required error={fields.judul?.[0]} />
    <div className="field"><label htmlFor="isi">Isi informasi</label>
      <textarea id="isi" name="isi" rows={7} maxLength={20000} value={content} onChange={event => setContent(event.target.value)} required aria-invalid={Boolean(fields.isi)} aria-describedby={fields.isi ? "isi-error" : undefined} />
      {fields.isi && <span id="isi-error" className="field-error">{fields.isi[0]}</span>}
    </div>
    <Button disabled={pending}>{pending ? "Menyimpan…" : "Simpan informasi"}</Button>
  </form>;
}
