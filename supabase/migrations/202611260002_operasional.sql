begin;
-- Keputusan disetujui: data operasional terpisah dari sepuluh tabel bisnis.
create schema if not exists app_private;
revoke all on schema app_private from public,anon,authenticated;
create table app_private.sessions (
 id uuid primary key, id_user integer not null references public.users on delete cascade,
 last_seen timestamptz not null default clock_timestamp(),
 expires_at timestamptz not null, revoked_at timestamptz
);
create index on app_private.sessions(id_user);
create table app_private.rate_limits (
 key_hash text primary key, started_at timestamptz not null, attempts integer not null
);
create table app_private.storage_cleanup (
 id integer generated always as identity primary key,
 id_pendaftaran integer not null unique references public.pendaftaran on delete cascade,
 paths text[] not null, requested_at timestamptz not null default now()
);
alter table app_private.sessions enable row level security;
alter table app_private.rate_limits enable row level security;
alter table app_private.storage_cleanup enable row level security;
create function public.consume_rate_limit(p_key text, p_limit integer, p_seconds integer)
returns boolean language plpgsql security definer set search_path='' as $$
declare n integer;
begin
 if p_limit<1 or p_seconds<1 then raise exception 'Batas tidak valid'; end if;
 insert into app_private.rate_limits values(p_key,clock_timestamp(),1)
 on conflict(key_hash) do update set
  attempts=case when app_private.rate_limits.started_at<=clock_timestamp()-make_interval(secs=>p_seconds)
   then 1 else app_private.rate_limits.attempts+1 end,
  started_at=case when app_private.rate_limits.started_at<=clock_timestamp()-make_interval(secs=>p_seconds)
   then clock_timestamp() else app_private.rate_limits.started_at end
 returning attempts into n;
 -- Pembersihan oportunistis, bukan pencadangan terjadwal.
 delete from app_private.rate_limits where started_at<clock_timestamp()-interval '2 days';
 return n<=p_limit;
end $$;
create function public.open_session(p_id uuid,p_user integer)
returns void language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.users where id_user=p_user and status_akun='aktif') then
  raise exception 'Akun tidak aktif'; end if;
 insert into app_private.sessions(id,id_user,expires_at) values(p_id,p_user,clock_timestamp()+interval '1 day');
 delete from app_private.sessions where expires_at<clock_timestamp()-interval '1 day';
end $$;
create function public.session_user(p_id uuid,p_touch boolean default false)
returns table(id_user integer,nama_lengkap text,email text,no_hp text,peran text,last_seen timestamptz)
language plpgsql security definer set search_path='' as $$
declare s app_private.sessions%rowtype;
begin
 select * into s from app_private.sessions where id=p_id for update;
 if not found or s.revoked_at is not null or s.expires_at<=clock_timestamp()
   or s.last_seen<=clock_timestamp()-interval '15 minutes' then return; end if;
 if not exists(select 1 from public.users u where u.id_user=s.id_user and u.status_akun='aktif') then return;end if;
 if p_touch then
  update app_private.sessions set last_seen=clock_timestamp(),expires_at=clock_timestamp()+interval '1 day' where id=p_id returning * into s;
 end if;
 return query select u.id_user,u.nama_lengkap::text,u.email::text,u.no_hp::text,u.peran::text,s.last_seen
 from public.users u where u.id_user=s.id_user;
end $$;
create function public.close_session(p_id uuid)
returns void language sql security definer set search_path='' as $$
 update app_private.sessions set revoked_at=clock_timestamp() where id=p_id;
$$;
create function public.reset_password_atomic(p_token text,p_password text)
returns boolean language plpgsql security definer set search_path='' as $$
declare t public.password_reset_tokens%rowtype;
begin
 select * into t from public.password_reset_tokens where token=p_token for update;
 if not found or t.dipakai_pada is not null or t.kedaluwarsa_pada<=clock_timestamp() then return false;end if;
 if not exists(select 1 from public.users where id_user=t.id_user and status_akun='aktif') then return false;end if;
 update public.users set password=p_password where id_user=t.id_user;
 update public.password_reset_tokens set dipakai_pada=clock_timestamp() where id_user=t.id_user and dipakai_pada is null;
 update app_private.sessions set revoked_at=clock_timestamp() where id_user=t.id_user;
 return true;
end $$;
create function public.save_internal_user(p_actor integer,p_target integer,p_data jsonb)
returns integer language plpgsql security definer set search_path='' as $$
declare v_id integer; old_role public.peran_user; next_role public.peran_user;
begin
 -- Penguncian serial menjaga administrator aktif ketika akun petugas diubah bersamaan.
 perform pg_advisory_xact_lock(1726001);
 if not exists(select 1 from public.users where id_user=p_actor and peran='admin' and status_akun='aktif') then
  raise exception 'Akses ditolak';end if;
 next_role:=(p_data->>'peran')::public.peran_user;
 if next_role not in ('admin','kepala_sekolah') then raise exception 'Peran tidak valid';end if;
 if p_target is null then
  insert into public.users(nama_lengkap,email,no_hp,password,peran,status_akun)
  values(p_data->>'nama_lengkap',lower(p_data->>'email'),p_data->>'no_hp',p_data->>'password',next_role,(p_data->>'status_akun')::public.status_akun)
  returning id_user into v_id;
 else
  select peran into old_role from public.users where id_user=p_target for update;
  if not found or old_role='orang_tua' then raise exception 'Akun tidak ditemukan';end if;
  if p_actor=p_target and (p_data->>'status_akun'<>'aktif' or next_role<>'admin') then
   raise exception 'Akun sendiri harus tetap Admin aktif';end if;
  if old_role='admin' and (next_role<>'admin' or p_data->>'status_akun'<>'aktif')
    and (select count(*) from public.users where peran='admin' and status_akun='aktif')<=1 then
   raise exception 'Admin aktif terakhir harus dipertahankan';end if;
  update public.users set nama_lengkap=p_data->>'nama_lengkap',email=lower(p_data->>'email'),
   no_hp=p_data->>'no_hp',peran=next_role,status_akun=(p_data->>'status_akun')::public.status_akun,
   password=coalesce(nullif(p_data->>'password',''),password) where id_user=p_target;
  update app_private.sessions set revoked_at=clock_timestamp() where id_user=p_target;
  v_id:=p_target;
 end if;
 return v_id;
end $$;
-- Tutup akses fungsi sebelum transaksi migrasi ini dipublikasikan.
do $$
declare r record;
begin
 for r in select p.oid::regprocedure signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname='public' and p.proname in ('consume_rate_limit','open_session','session_user','close_session','reset_password_atomic','save_internal_user')
 loop
  execute format('revoke all on function %s from public,anon,authenticated',r.signature);
  execute format('grant execute on function %s to service_role',r.signature);
 end loop;
end $$;
commit;
