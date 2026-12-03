begin;

-- Allow Admin to use the same private upload-intent flow for walk-in applicants.
create or replace function public.reserve_document_upload(
 p_actor integer,p_id uuid,p_kind public.jenis_dokumen,p_name text,p_mime text,p_size integer
)
returns text language plpgsql security definer set search_path='' as $$
declare pe integer; path text; ext text;
begin
 if not exists(select 1 from public.users where id_user=p_actor and peran in ('orang_tua','admin') and status_akun='aktif') then raise exception 'Akses ditolak';end if;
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

create or replace function public.complete_document_upload(p_actor integer,p_id uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.users where id_user=p_actor and peran in ('orang_tua','admin') and status_akun='aktif') then raise exception 'Akses ditolak';end if;
 update app_private.upload_intents u set keadaan='ready' where id=p_id and id_user=p_actor and keadaan='uploading' and expires_at>clock_timestamp()
 and exists(select 1 from storage.objects o where o.bucket_id='berkas-privat' and o.name=u.path_berkas);
 return found;
end $$;

create or replace function public.cancel_document_upload(p_actor integer,p_id uuid default null)
returns table(upload_id uuid,path text) language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.users where id_user=p_actor and peran in ('orang_tua','admin') and status_akun='aktif') then raise exception 'Akses ditolak';end if;
 return query update app_private.upload_intents u set keadaan='cancelled' where u.id_user=p_actor and u.keadaan<>'consumed'
 and ((p_id is not null and u.id=p_id) or(p_id is null and(u.expires_at<=clock_timestamp() or u.keadaan='cancelled')))
 returning u.id,u.path_berkas::text;
end $$;

create or replace function public.finish_document_cleanup(p_actor integer,p_ids uuid[])
returns void language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.users where id_user=p_actor and peran in ('orang_tua','admin') and status_akun='aktif') then raise exception 'Akses ditolak';end if;
 delete from app_private.upload_intents u where u.id_user=p_actor and u.id=any(p_ids) and u.keadaan='cancelled'
 and not exists(select 1 from storage.objects o where o.bucket_id='berkas-privat' and o.name=u.path_berkas);
end $$;

create function public.admin_submit_with_uploads(
 p_actor integer,p_periode integer,p_anak jsonb,p_ortu jsonb,p_uploads uuid[],p_setuju boolean
)
returns integer language plpgsql security definer set search_path='' as $$
declare docs jsonb; result_id integer; existing integer; n integer;
begin
 if not exists(select 1 from public.users where id_user=p_actor and peran='admin' and status_akun='aktif') then raise exception 'Akses ditolak';end if;
 if p_setuju is distinct from true then raise exception 'Persetujuan wajib dicentang';end if;
 if array_length(p_uploads,1) is distinct from 3 or (select count(distinct x) from unnest(p_uploads) x)<>3 then raise exception 'Tiga dokumen wajib diunggah';end if;
 perform 1 from app_private.upload_intents where id=any(p_uploads) order by id for update;
 select count(*),min(id_pendaftaran) into n,existing from app_private.upload_intents
 where id=any(p_uploads) and id_user=p_actor and keadaan='consumed';
 if n=3 and (select count(distinct id_pendaftaran) from app_private.upload_intents where id=any(p_uploads))=1
 and exists(select 1 from public.pendaftaran where id_pendaftaran=existing and id_penginput=p_actor and id_periode=p_periode and nik=p_anak->>'nik') then return existing;end if;
 select count(*) into n from app_private.upload_intents u where u.id=any(p_uploads) and u.id_user=p_actor and u.id_periode=p_periode
 and u.keadaan='ready' and u.expires_at>clock_timestamp()
 and exists(select 1 from storage.objects o where o.bucket_id='berkas-privat' and o.name=u.path_berkas);
 if n<>3 or (select count(distinct jenis_dokumen) from app_private.upload_intents where id=any(p_uploads) and id_user=p_actor)<>3 then raise exception 'Unggahan tidak lengkap atau kedaluwarsa. Unggah ulang dokumen';end if;
 select jsonb_agg(jsonb_build_object('jenis_dokumen',jenis_dokumen,'nama_asli',nama_asli,'path_berkas',path_berkas,'tipe_mime',tipe_mime,'ukuran_byte',ukuran_byte))
 into docs from app_private.upload_intents where id=any(p_uploads) and id_user=p_actor;
 result_id:=public.submit_pendaftaran(p_actor,p_periode,p_anak,p_ortu,docs,p_setuju);
 update app_private.upload_intents set keadaan='consumed',id_pendaftaran=result_id where id=any(p_uploads) and id_user=p_actor;
 return result_id;
end $$;

create function public.admin_update_registration(
 p_actor integer,p_id integer,p_anak jsonb,p_ortu jsonb,p_kelompok public.kelompok_usia
)
returns void language plpgsql security definer set search_path='' as $$
declare p public.pendaftaran%rowtype;
begin
 if not exists(select 1 from public.users where id_user=p_actor and peran='admin' and status_akun='aktif') then raise exception 'Akses ditolak';end if;
 select * into p from public.pendaftaran where id_pendaftaran=p_id for update;
 if not found then raise exception 'Pendaftar tidak ditemukan';end if;
 if p.is_arsip or exists(select 1 from app_private.storage_cleanup where id_pendaftaran=p_id) then raise exception 'Data arsip atau sedang dihapus tidak dapat diubah';end if;
 if p_anak is null or p_ortu is null or nullif(trim(p_anak->>'nama_lengkap'),'') is null or nullif(trim(p_anak->>'nik'),'') is null then raise exception 'Data pendaftar tidak valid';end if;
 update public.pendaftaran set nama_lengkap=trim(p_anak->>'nama_lengkap'),nik=trim(p_anak->>'nik'),
  tempat_lahir=trim(p_anak->>'tempat_lahir'),tanggal_lahir=(p_anak->>'tanggal_lahir')::date,
  jenis_kelamin=(p_anak->>'jenis_kelamin')::public.jenis_kelamin,alamat=trim(p_anak->>'alamat'),kelompok=p_kelompok
 where id_pendaftaran=p_id;
 update public.data_orang_tua set nama_ayah=trim(p_ortu->>'nama_ayah'),nama_ibu=trim(p_ortu->>'nama_ibu'),
  pekerjaan_ayah=nullif(trim(p_ortu->>'pekerjaan_ayah'),''),pekerjaan_ibu=nullif(trim(p_ortu->>'pekerjaan_ibu'),''),
  no_hp=trim(p_ortu->>'no_hp'),nama_wali=nullif(trim(p_ortu->>'nama_wali'),''),hubungan_wali=nullif(trim(p_ortu->>'hubungan_wali'),'')
 where id_pendaftaran=p_id;
 if not found then raise exception 'Data orang tua tidak ditemukan';end if;
end $$;

create function public.admin_change_registration_status(
 p_actor integer,p_id integer,p_status public.status_pendaftaran,p_catatan text
)
returns integer language plpgsql security definer set search_path='' as $$
declare a public.users%rowtype; p public.pendaftaran%rowtype; notification_id integer;
begin
 select * into a from public.users where id_user=p_actor and peran='admin' and status_akun='aktif';
 select * into p from public.pendaftaran where id_pendaftaran=p_id for update;
 if a.id_user is null or p.id_pendaftaran is null then raise exception 'Akses ditolak';end if;
 if p.is_arsip or exists(select 1 from app_private.storage_cleanup where id_pendaftaran=p_id) then raise exception 'Data tidak dapat diubah';end if;
 if not ((p.status='Data Terkirim' and p_status='Sedang Diverifikasi')
  or (p.status='Sedang Diverifikasi' and p_status in ('Perlu Perbaikan','Diterima','Ditolak'))) then raise exception 'Perubahan status tidak diizinkan';end if;
 if p_status in ('Perlu Perbaikan','Ditolak') and coalesce(length(trim(p_catatan)),0)=0 then raise exception 'Catatan wajib diisi';end if;
 update public.pendaftaran set status=p_status,catatan_admin=nullif(trim(p_catatan),'') where id_pendaftaran=p_id;
 insert into public.riwayat_status(id_pendaftaran,status_lama,status_baru,catatan,id_petugas)
 values(p_id,p.status,p_status,nullif(trim(p_catatan),''),p_actor);
 insert into public.notifikasi(id_pendaftaran,id_user,judul,isi)
 values(p_id,p.id_user,'Status pendaftaran diperbarui',p_status||coalesce(' — '||nullif(trim(p_catatan),''),''))
 returning id_notifikasi into notification_id;
 return notification_id;
end $$;

create function public.admin_archive_registration(p_actor integer,p_id integer)
returns void language plpgsql security definer set search_path='' as $$
declare p public.pendaftaran%rowtype; tanggal_akhir date;
begin
 if not exists(select 1 from public.users where id_user=p_actor and peran='admin' and status_akun='aktif') then raise exception 'Akses ditolak';end if;
 select * into p from public.pendaftaran where id_pendaftaran=p_id for update;
 if not found then raise exception 'Pendaftar tidak ditemukan';end if;
 if exists(select 1 from app_private.storage_cleanup where id_pendaftaran=p_id) then raise exception 'Data sedang dihapus';end if;
 select pp.tanggal_akhir into tanggal_akhir from public.periode_pendaftaran pp where pp.id_periode=p.id_periode;
 if (clock_timestamp() at time zone 'Asia/Jakarta')::date<=tanggal_akhir then raise exception 'Pendaftaran hanya dapat diarsipkan setelah periode selesai';end if;
 update public.pendaftaran set is_arsip=true,tanggal_arsip=coalesce(tanggal_arsip,clock_timestamp()) where id_pendaftaran=p_id;
end $$;

revoke all on function public.reserve_document_upload(integer,uuid,public.jenis_dokumen,text,text,integer) from public,anon,authenticated;
revoke all on function public.complete_document_upload(integer,uuid) from public,anon,authenticated;
revoke all on function public.cancel_document_upload(integer,uuid) from public,anon,authenticated;
revoke all on function public.finish_document_cleanup(integer,uuid[]) from public,anon,authenticated;
revoke all on function public.admin_submit_with_uploads(integer,integer,jsonb,jsonb,uuid[],boolean) from public,anon,authenticated;
revoke all on function public.admin_update_registration(integer,integer,jsonb,jsonb,public.kelompok_usia) from public,anon,authenticated;
revoke all on function public.admin_change_registration_status(integer,integer,public.status_pendaftaran,text) from public,anon,authenticated;
revoke all on function public.admin_archive_registration(integer,integer) from public,anon,authenticated;
grant execute on function public.reserve_document_upload(integer,uuid,public.jenis_dokumen,text,text,integer) to service_role;
grant execute on function public.complete_document_upload(integer,uuid) to service_role;
grant execute on function public.cancel_document_upload(integer,uuid) to service_role;
grant execute on function public.finish_document_cleanup(integer,uuid[]) to service_role;
grant execute on function public.admin_submit_with_uploads(integer,integer,jsonb,jsonb,uuid[],boolean) to service_role;
grant execute on function public.admin_update_registration(integer,integer,jsonb,jsonb,public.kelompok_usia) to service_role;
grant execute on function public.admin_change_registration_status(integer,integer,public.status_pendaftaran,text) to service_role;
grant execute on function public.admin_archive_registration(integer,integer) to service_role;

commit;
