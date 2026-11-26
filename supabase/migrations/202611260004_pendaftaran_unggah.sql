begin;
-- Hitung tanggal pengiriman sesudah lock periode diperoleh.
create or replace function public.submit_pendaftaran(p_actor integer,p_periode integer,p_anak jsonb,p_ortu jsonb,p_docs jsonb,p_setuju boolean)
returns integer language plpgsql security definer set search_path='' as $$
declare a public.users%rowtype; pe public.periode_pendaftaran%rowtype; n integer; id integer;
 doc jsonb; hari date; no text;
begin
 select * into a from public.users where id_user=p_actor and status_akun='aktif';
 if not found or a.peran not in ('orang_tua','admin') then raise exception 'Akses ditolak';end if;
 select * into pe from public.periode_pendaftaran where id_periode=p_periode for update;
 hari:=(clock_timestamp() at time zone 'Asia/Jakarta')::date;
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
-- Metadata unggahan sementara adalah infrastruktur, bukan draf formulir permanen.
create table app_private.upload_intents (
 id uuid primary key, id_user integer not null references public.users on delete cascade,
 id_periode integer not null references public.periode_pendaftaran,
 jenis_dokumen public.jenis_dokumen not null, nama_asli varchar(150) not null,
 path_berkas varchar(255) not null unique, tipe_mime varchar(50) not null,
 ukuran_byte integer not null check(ukuran_byte>0),
 keadaan text not null default 'uploading' check(keadaan in ('uploading','ready','consumed','cancelled')),
 id_pendaftaran integer references public.pendaftaran on delete cascade,
 created_at timestamptz not null default now(), expires_at timestamptz not null default(now()+interval '1 hour')
);
create index on app_private.upload_intents(id_user,keadaan,expires_at);
alter table app_private.upload_intents enable row level security;
revoke all on app_private.upload_intents from public,anon,authenticated;
create function public.reserve_document_upload(p_actor integer,p_id uuid,p_kind public.jenis_dokumen,p_name text,p_mime text,p_size integer)
returns text language plpgsql security definer set search_path='' as $$
declare pe integer; path text; ext text;
begin
 if not exists(select 1 from public.users where id_user=p_actor and peran='orang_tua' and status_akun='aktif') then raise exception 'Akses ditolak';end if;
 select id_periode into pe from public.periode_pendaftaran where (clock_timestamp() at time zone 'Asia/Jakarta')::date between tanggal_mulai and tanggal_akhir;
 if pe is null then raise exception 'pendaftaran telah ditutup';end if;
 if p_size is null or p_size<=0 or p_name is null or length(p_name)>150 then raise exception 'Berkas tidak valid';end if;
 if not ((p_kind='pas_foto' and p_mime in ('image/jpeg','image/png') and p_size<=1048576)
 or(p_kind in ('kartu_keluarga','akta_kelahiran') and p_mime in ('application/pdf','image/jpeg') and p_size<=2097152)) then raise exception 'Berkas tidak valid';end if;
 perform pg_advisory_xact_lock(8821,p_actor);
 if (select count(*) from app_private.upload_intents where id_user=p_actor and keadaan in ('uploading','ready') and expires_at>clock_timestamp())>=12 then raise exception 'Terlalu banyak unggahan sementara';end if;
 ext:=case p_mime when 'application/pdf' then 'pdf' when 'image/png' then 'png' else 'jpg' end;
 path:='unggahan/'||p_actor||'/'||p_id||'.'||ext;
 insert into app_private.upload_intents(id,id_user,id_periode,jenis_dokumen,nama_asli,path_berkas,tipe_mime,ukuran_byte)
 values(p_id,p_actor,pe,p_kind,p_name,path,p_mime,p_size);
 return path;
end $$;
create function public.complete_document_upload(p_actor integer,p_id uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.users where id_user=p_actor and peran='orang_tua' and status_akun='aktif') then raise exception 'Akses ditolak';end if;
 update app_private.upload_intents u set keadaan='ready' where id=p_id and id_user=p_actor and keadaan='uploading' and expires_at>clock_timestamp()
 and exists(select 1 from storage.objects o where o.bucket_id='berkas-privat' and o.name=u.path_berkas);
 return found;
end $$;
create function public.cancel_document_upload(p_actor integer,p_id uuid default null)
returns table(upload_id uuid,path text) language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.users where id_user=p_actor and peran='orang_tua' and status_akun='aktif') then raise exception 'Akses ditolak';end if;
 return query update app_private.upload_intents u set keadaan='cancelled' where u.id_user=p_actor and u.keadaan<>'consumed'
 and ((p_id is not null and u.id=p_id) or(p_id is null and(u.expires_at<=clock_timestamp() or u.keadaan='cancelled')))
 returning u.id,u.path_berkas::text;
end $$;
create function public.finish_document_cleanup(p_actor integer,p_ids uuid[])
returns void language sql security definer set search_path='' as $$
 delete from app_private.upload_intents u where u.id_user=p_actor and u.id=any(p_ids) and u.keadaan='cancelled'
 and not exists(select 1 from storage.objects o where o.bucket_id='berkas-privat' and o.name=u.path_berkas);
$$;
create function public.submit_with_uploads(p_actor integer,p_periode integer,p_anak jsonb,p_ortu jsonb,p_uploads uuid[],p_setuju boolean)
returns integer language plpgsql security definer set search_path='' as $$
declare docs jsonb; result_id integer; existing integer; n integer;
begin
 if not exists(select 1 from public.users where id_user=p_actor and peran='orang_tua' and status_akun='aktif') then raise exception 'Akses ditolak';end if;
 if p_setuju is distinct from true then raise exception 'Persetujuan wajib dicentang';end if;
 if array_length(p_uploads,1) is distinct from 3 or(select count(distinct x) from unnest(p_uploads) x)<>3 then raise exception 'Tiga dokumen wajib diunggah';end if;
 perform 1 from app_private.upload_intents where id=any(p_uploads) order by id for update;
 -- Pengulangan setelah respons hilang mengembalikan pendaftaran yang sama.
 select count(*),min(id_pendaftaran) into n,existing from app_private.upload_intents
 where id=any(p_uploads) and id_user=p_actor and keadaan='consumed';
 if n=3 and exists(select 1 from public.pendaftaran where id_pendaftaran=existing and id_user=p_actor and id_periode=p_periode and nik=p_anak->>'nik')
 and(select count(distinct id_pendaftaran) from app_private.upload_intents where id=any(p_uploads))=1 then return existing;end if;
 select count(*) into n from app_private.upload_intents u where u.id=any(p_uploads) and u.id_user=p_actor and u.id_periode=p_periode
 and u.keadaan='ready' and u.expires_at>clock_timestamp()
 and exists(select 1 from storage.objects o where o.bucket_id='berkas-privat' and o.name=u.path_berkas);
 if n<>3 then raise exception 'Unggahan tidak lengkap atau kedaluwarsa. Unggah ulang dokumen';end if;
 select jsonb_agg(jsonb_build_object('jenis_dokumen',jenis_dokumen,'nama_asli',nama_asli,'path_berkas',path_berkas,'tipe_mime',tipe_mime,'ukuran_byte',ukuran_byte))
 into docs from app_private.upload_intents where id=any(p_uploads);
 result_id:=public.submit_pendaftaran(p_actor,p_periode,p_anak,p_ortu,docs,p_setuju);
 update app_private.upload_intents set keadaan='consumed',id_pendaftaran=result_id where id=any(p_uploads);
 return result_id;
end $$;
do $$
declare p record;
begin
 for p in select f.oid::regprocedure signature from pg_proc f join pg_namespace n on n.oid=f.pronamespace where n.nspname='public'
 and f.proname in ('reserve_document_upload','complete_document_upload','cancel_document_upload','finish_document_cleanup','submit_with_uploads') loop
 execute format('revoke all on function %s from public,anon,authenticated',p.signature);
 execute format('grant execute on function %s to service_role',p.signature);
 end loop;
end $$;
commit;
