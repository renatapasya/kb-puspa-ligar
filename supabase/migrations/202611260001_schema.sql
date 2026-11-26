begin;
create schema if not exists extensions;
create extension if not exists pg_trgm with schema extensions;
create extension if not exists moddatetime with schema extensions;
create extension if not exists btree_gist with schema extensions;
set local search_path = public, extensions;
create type public.peran_user as enum ('orang_tua','admin','kepala_sekolah');
create type public.status_akun as enum ('aktif','nonaktif');
create type public.jenis_kelamin as enum ('L','P');
create type public.kelompok_usia as enum ('A','B');
create type public.status_pendaftaran as enum ('Data Terkirim','Sedang Diverifikasi','Perlu Perbaikan','Diterima','Ditolak');
create type public.jenis_dokumen as enum ('kartu_keluarga','akta_kelahiran','pas_foto');
create type public.status_email as enum ('terkirim','gagal','tidak_dikirim');
create table public.users (
 id_user integer generated always as identity primary key,
 nama_lengkap varchar(100) not null check (length(trim(nama_lengkap))>0),
 email varchar(100) not null check(email=lower(trim(email))),
 no_hp varchar(15) not null,
 password varchar(255) not null,
 peran public.peran_user not null,
 status_akun public.status_akun not null default 'aktif',
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create unique index users_email_unique on public.users(lower(email));
create table public.password_reset_tokens (
 id_reset integer generated always as identity primary key,
 id_user integer not null references public.users on delete cascade,
 token varchar(64) not null unique,
 kedaluwarsa_pada timestamptz not null,
 dipakai_pada timestamptz, created_at timestamptz not null default now()
);
create table public.periode_pendaftaran (
 id_periode integer generated always as identity primary key,
 tahun_ajaran varchar(9) not null check(tahun_ajaran ~ '^[0-9]{4}/[0-9]{4}$'),
 tanggal_mulai date not null, tanggal_akhir date not null check(tanggal_akhir>=tanggal_mulai),
 id_pembuat integer not null references public.users,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 exclude using gist (daterange(tanggal_mulai,tanggal_akhir,'[]') with &&)
);
create table public.informasi_sekolah (
 id_info integer generated always as identity primary key,
 kunci varchar(30) not null unique check(kunci in ('profil','visi','misi','kontak','persyaratan','jadwal','tahun_ajaran')),
 judul varchar(100) not null, isi text not null,
 diubah_oleh integer references public.users on delete set null,
 updated_at timestamptz not null default now()
);
create table public.pendaftaran (
 id_pendaftaran integer generated always as identity primary key,
 no_pendaftaran varchar(20) not null unique,
 id_periode integer not null references public.periode_pendaftaran,
 id_user integer references public.users, id_penginput integer references public.users,
 nama_lengkap varchar(100) not null, nik char(16) not null unique check(nik ~ '^[0-9]{16}$'),
 tempat_lahir varchar(50) not null, tanggal_lahir date not null,
 jenis_kelamin public.jenis_kelamin not null, alamat text not null,
 kelompok public.kelompok_usia,
 status public.status_pendaftaran not null default 'Data Terkirim',
 catatan_admin text, persetujuan_data boolean not null check(persetujuan_data),
 tanggal_persetujuan timestamptz, tanggal_kirim timestamptz not null,
 is_arsip boolean not null default false, tanggal_arsip timestamptz,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.data_orang_tua (
 id_ortu integer generated always as identity primary key,
 id_pendaftaran integer not null unique references public.pendaftaran on delete cascade,
 nama_ayah varchar(100) not null, nama_ibu varchar(100) not null,
 pekerjaan_ayah varchar(100), pekerjaan_ibu varchar(100), no_hp varchar(15) not null,
 nama_wali varchar(100), hubungan_wali varchar(30)
);
create table public.dokumen_pendaftaran (
 id_dokumen integer generated always as identity primary key,
 id_pendaftaran integer not null references public.pendaftaran on delete cascade,
 jenis_dokumen public.jenis_dokumen not null,
 nama_asli varchar(150) not null, path_berkas varchar(255) not null unique,
 tipe_mime varchar(50) not null, ukuran_byte integer not null check(ukuran_byte>0),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(id_pendaftaran,jenis_dokumen),
 check (
  (jenis_dokumen='pas_foto' and tipe_mime in ('image/jpeg','image/png') and ukuran_byte<=1048576)
  or (jenis_dokumen in ('kartu_keluarga','akta_kelahiran') and tipe_mime in ('application/pdf','image/jpeg') and ukuran_byte<=2097152)
 )
);
create table public.riwayat_status (
 id_riwayat integer generated always as identity primary key,
 id_pendaftaran integer not null references public.pendaftaran on delete cascade,
 status_lama public.status_pendaftaran, status_baru public.status_pendaftaran not null,
 catatan text, id_petugas integer references public.users,
 created_at timestamptz not null default now(),
 check(status_baru not in ('Perlu Perbaikan','Ditolak') or length(trim(catatan))>0 and catatan is not null)
);
create table public.notifikasi (
 id_notifikasi integer generated always as identity primary key,
 id_pendaftaran integer not null references public.pendaftaran on delete cascade,
 id_user integer references public.users,
 judul varchar(100) not null, isi text not null,
 status_email public.status_email not null default 'tidak_dikirim',
 pesan_gagal varchar(255), sudah_dibaca boolean not null default false,
 created_at timestamptz not null default now()
);
create table public.bukti_pendaftaran (
 id_bukti integer generated always as identity primary key,
 id_pendaftaran integer not null unique references public.pendaftaran on delete cascade,
 path_pdf varchar(255) not null, dibuat_pada timestamptz not null default now()
);
create index on public.pendaftaran(status);
create index on public.pendaftaran(id_periode,kelompok);
create index on public.pendaftaran(is_arsip);
create index pendaftaran_nama_gin on public.pendaftaran using gin(nama_lengkap extensions.gin_trgm_ops);
create index on public.riwayat_status(id_pendaftaran);
create index on public.notifikasi(id_pendaftaran);
create index on public.notifikasi(id_user,sudah_dibaca);
create index on public.password_reset_tokens(id_user);
create index on public.pendaftaran(id_user);
create index on public.pendaftaran(id_penginput);
create index on public.periode_pendaftaran(id_pembuat);
create index on public.informasi_sekolah(diubah_oleh);
create index on public.riwayat_status(id_petugas);
do $$
declare t text;
begin
 foreach t in array array['users','periode_pendaftaran','informasi_sekolah','pendaftaran','dokumen_pendaftaran'] loop
  execute format('create trigger set_updated_at before update on public.%I for each row execute procedure extensions.moddatetime(updated_at)',t);
 end loop;
 foreach t in array array['users','password_reset_tokens','periode_pendaftaran','informasi_sekolah','pendaftaran','data_orang_tua','dokumen_pendaftaran','riwayat_status','notifikasi','bukti_pendaftaran'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on public.%I from anon, authenticated',t);
  execute format('grant all on public.%I to service_role',t);
 end loop;
end $$;
grant usage,select on all sequences in schema public to service_role;
commit;
