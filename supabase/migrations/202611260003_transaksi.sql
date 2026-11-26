begin;
create function public.kelompok_pada(p_lahir date,p_acuan date)
returns public.kelompok_usia language sql immutable set search_path='' as $$
 select case when extract(year from age(p_acuan,p_lahir))>=4 and extract(year from age(p_acuan,p_lahir))<5 then 'A'::public.kelompok_usia
 when extract(year from age(p_acuan,p_lahir))>=5 and extract(year from age(p_acuan,p_lahir))<6 then 'B'::public.kelompok_usia else null end;
$$;
create function public.submit_pendaftaran(p_actor integer,p_periode integer,p_anak jsonb,p_ortu jsonb,p_docs jsonb,p_setuju boolean)
returns integer language plpgsql security definer set search_path='' as $$
declare a public.users%rowtype; pe public.periode_pendaftaran%rowtype; n integer; id integer;
 doc jsonb; hari date:=(clock_timestamp() at time zone 'Asia/Jakarta')::date; no text;
begin
 select * into a from public.users where id_user=p_actor and status_akun='aktif';
 if not found or a.peran not in ('orang_tua','admin') then raise exception 'Akses ditolak';end if;
 select * into pe from public.periode_pendaftaran where id_periode=p_periode for update;
 if not found or hari not between pe.tanggal_mulai and pe.tanggal_akhir then raise exception 'pendaftaran telah ditutup';end if;
 if p_setuju is distinct from true then raise exception 'Persetujuan wajib dicentang';end if;
 if (p_anak->>'tanggal_lahir')::date>hari then raise exception 'Tanggal lahir tidak valid';end if;
 if jsonb_typeof(p_docs)<>'array' or jsonb_array_length(p_docs)<>3 then raise exception 'Tiga dokumen wajib diunggah';end if;
 if (select count(distinct value->>'jenis_dokumen') from jsonb_array_elements(p_docs))<>3 then
  raise exception 'Dokumen tidak lengkap';end if;
 if exists(select 1 from public.pendaftaran where nik=p_anak->>'nik') then raise exception 'NIK sudah terdaftar';end if;
 select coalesce(max(right(no_pendaftaran,4)::integer),0)+1 into n from public.pendaftaran where id_periode=p_periode;
 if n>9999 then raise exception 'Nomor periode telah mencapai batas';end if;
 no:='PPDB-'||extract(year from pe.tanggal_mulai)::integer||'-'||lpad(n::text,4,'0');
 insert into public.pendaftaran(no_pendaftaran,id_periode,id_user,id_penginput,nama_lengkap,nik,tempat_lahir,
 tanggal_lahir,jenis_kelamin,alamat,kelompok,persetujuan_data,tanggal_persetujuan,tanggal_kirim)
 values(no,p_periode,case when a.peran='orang_tua' then p_actor else null end,
 case when a.peran='admin' then p_actor else null end,p_anak->>'nama_lengkap',p_anak->>'nik',p_anak->>'tempat_lahir',
 (p_anak->>'tanggal_lahir')::date,(p_anak->>'jenis_kelamin')::public.jenis_kelamin,p_anak->>'alamat',
 public.kelompok_pada((p_anak->>'tanggal_lahir')::date,hari),true,clock_timestamp(),clock_timestamp())
 returning id_pendaftaran into id;
 insert into public.data_orang_tua(id_pendaftaran,nama_ayah,nama_ibu,pekerjaan_ayah,pekerjaan_ibu,no_hp,nama_wali,hubungan_wali)
 values(id,p_ortu->>'nama_ayah',p_ortu->>'nama_ibu',nullif(p_ortu->>'pekerjaan_ayah',''),nullif(p_ortu->>'pekerjaan_ibu',''),
 p_ortu->>'no_hp',nullif(p_ortu->>'nama_wali',''),nullif(p_ortu->>'hubungan_wali',''));
 for doc in select value from jsonb_array_elements(p_docs) loop
  insert into public.dokumen_pendaftaran(id_pendaftaran,jenis_dokumen,nama_asli,path_berkas,tipe_mime,ukuran_byte)
  values(id,(doc->>'jenis_dokumen')::public.jenis_dokumen,doc->>'nama_asli',doc->>'path_berkas',doc->>'tipe_mime',(doc->>'ukuran_byte')::integer);
 end loop;
 insert into public.riwayat_status(id_pendaftaran,status_baru,id_petugas)
 values(id,'Data Terkirim',case when a.peran='admin' then p_actor else null end);
 insert into public.notifikasi(id_pendaftaran,id_user,judul,isi)
 values(id,case when a.peran='orang_tua' then p_actor else null end,'Pendaftaran terkirim','Pendaftaran '||no||' berhasil dikirim.');
 return id;
end $$;
create function public.change_registration_status(p_actor integer,p_id integer,p_status public.status_pendaftaran,p_catatan text)
returns void language plpgsql security definer set search_path='' as $$
declare a public.users%rowtype; p public.pendaftaran%rowtype;
begin
 select * into a from public.users where id_user=p_actor and status_akun='aktif';
 select * into p from public.pendaftaran where id_pendaftaran=p_id for update;
 if a.id_user is null or p.id_pendaftaran is null then raise exception 'Akses ditolak';end if;
 if exists(select 1 from app_private.storage_cleanup where id_pendaftaran=p_id) then raise exception 'Data sedang dihapus';end if;
 if not (
  (a.peran='admin' and ((p.status='Data Terkirim' and p_status='Sedang Diverifikasi')
   or (p.status='Sedang Diverifikasi' and p_status in ('Perlu Perbaikan','Diterima','Ditolak'))))
  or (a.peran='orang_tua' and p.id_user=p_actor and p.status='Perlu Perbaikan' and p_status='Data Terkirim')
 ) then raise exception 'Perubahan status tidak diizinkan';end if;
 if p_status in ('Perlu Perbaikan','Ditolak') and coalesce(length(trim(p_catatan)),0)=0 then
  raise exception 'Catatan wajib diisi';end if;
 update public.pendaftaran set status=p_status,catatan_admin=p_catatan where id_pendaftaran=p_id;
 insert into public.riwayat_status(id_pendaftaran,status_lama,status_baru,catatan,id_petugas)
 values(p_id,p.status,p_status,p_catatan,case when a.peran='admin' then p_actor else null end);
 insert into public.notifikasi(id_pendaftaran,id_user,judul,isi)
 values(p_id,p.id_user,'Status pendaftaran diperbarui',p_status||coalesce(' — '||p_catatan,''));
end $$;
-- Fase persiapan penghapusan dapat dicoba ulang. Transisi status dikunci selama berkas dihapus.
create function public.prepare_registration_delete(p_actor integer,p_id integer)
returns text[] language plpgsql security definer set search_path='' as $$
declare p public.pendaftaran%rowtype; paths text[];
begin
 if not exists(select 1 from public.users where id_user=p_actor and peran='admin' and status_akun='aktif') then raise exception 'Akses ditolak';end if;
 select * into p from public.pendaftaran where id_pendaftaran=p_id for update;
 if not found then return array[]::text[];end if;
 if p.status='Diterima' then raise exception 'Data Diterima hanya dapat diarsipkan';end if;
 select coalesce(array_agg(path),array[]::text[]) into paths from (
 select path_berkas::text path from public.dokumen_pendaftaran where id_pendaftaran=p_id
 union all select path_pdf::text from public.bukti_pendaftaran where id_pendaftaran=p_id) q;
 insert into app_private.storage_cleanup(id_pendaftaran,paths) values(p_id,paths)
 on conflict(id_pendaftaran) do nothing;
 select c.paths into paths from app_private.storage_cleanup c where c.id_pendaftaran=p_id;
 return paths;
end $$;
create function public.finish_registration_delete(p_actor integer,p_id integer)
returns void language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.users where id_user=p_actor and peran='admin' and status_akun='aktif') then raise exception 'Akses ditolak';end if;
 perform 1 from public.pendaftaran where id_pendaftaran=p_id for update;
 if exists(select 1 from app_private.storage_cleanup where id_pendaftaran=p_id)
 and not exists(select 1 from storage.objects o join app_private.storage_cleanup c on o.name=any(c.paths)
 where c.id_pendaftaran=p_id and o.bucket_id='berkas-privat') then
  delete from public.pendaftaran where id_pendaftaran=p_id and status<>'Diterima';
 else raise exception 'Penghapusan berkas belum selesai';end if;
end $$;
-- Semua RPC aplikasi hanya dapat dipanggil server.
do $$
declare r record;
begin
 for r in select p.oid::regprocedure signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname='public' and p.proname in (
 'consume_rate_limit','open_session','session_user','close_session','reset_password_atomic','save_internal_user',
 'kelompok_pada','submit_pendaftaran','change_registration_status','prepare_registration_delete','finish_registration_delete')
 loop
 execute format('revoke all on function %s from public,anon,authenticated',r.signature);
 execute format('grant execute on function %s to service_role',r.signature);
 end loop;
end $$;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('berkas-privat','berkas-privat',false,2097152,array['application/pdf','image/jpeg','image/png'])
on conflict(id) do update set public=false,file_size_limit=2097152,allowed_mime_types=excluded.allowed_mime_types;
commit;
