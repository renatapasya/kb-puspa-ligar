import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { moddatetime } from '@electric-sql/pglite/contrib/moddatetime';
import { btree_gist } from '@electric-sql/pglite/contrib/btree_gist';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
// Basis data sementara di memori. Tidak menggunakan DATABASE_URL atau proyek Supabase.
const db = new PGlite({extensions:{pg_trgm,moddatetime,btree_gist}});
await db.exec(`
create role anon; create role authenticated; create role service_role bypassrls;
create schema storage;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(id integer generated always as identity,name text,bucket_id text);
`);
const root=fileURLToPath(new URL('../', import.meta.url)).replace(/[\\/]$/, '');
for(const name of (await fs.readdir(root+'/supabase/migrations')).filter(name=>name.endsWith('.sql')).sort()) {
 await db.exec(await fs.readFile(root+'/supabase/migrations/'+name,'utf8'));
 console.log('migration OK',name);
}
await db.exec(`
insert into users(nama_lengkap,email,no_hp,password,peran) values
('Admin Contoh','admin@example.test','08123456789','hash','admin'),
('Orang Tua Contoh','wali@example.test','08123456789','hash','orang_tua'),
('Kepala Contoh','kepala@example.test','08123456789','hash','kepala_sekolah');
insert into periode_pendaftaran(tahun_ajaran,tanggal_mulai,tanggal_akhir,id_pembuat)
values('2026/2027',current_date-1,current_date+20,1);
`);
let count=0;
async function ok(name,sql,expected) {
 const r=await db.query(sql);assert.deepEqual(r.rows,expected);count++;console.log('PASS',name);
}
async function rejects(name,fn) {await assert.rejects(fn);count++;console.log('PASS',name);}
await ok('10 tabel bisnis',"select count(*)::int as n from pg_tables where schemaname='public'",[{n:10}]);
await ok('RLS seluruh tabel',"select count(*)::int as n from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' and c.relrowsecurity",[{n:10}]);
await ok('no anon policy',"select count(*)::int n from pg_policies where schemaname='public'",[{n:0}]);
await rejects('email kapitalisasi ganda',()=>db.exec("insert into users(nama_lengkap,email,no_hp,password,peran) values('X','admin@example.test','08123456789','x','orang_tua')"));
await rejects('periode overlap',()=>db.exec("insert into periode_pendaftaran(tahun_ajaran,tanggal_mulai,tanggal_akhir,id_pembuat) values('2027/2028',current_date,current_date+3,1)"));
await rejects('tanggal terbalik',()=>db.exec("insert into periode_pendaftaran(tahun_ajaran,tanggal_mulai,tanggal_akhir,id_pembuat) values('2027/2028',current_date+50,current_date+40,1)"));
for(const [birth,group] of [['2022-03-15','A'],['2021-02-20','B'],['2021-12-25','A'],['2023-12-12',null],['2022-11-10','A'],['2021-11-10','B'],['2020-11-10',null],['2020-02-29',null]]) {
 await ok('kelompok '+birth,`select kelompok_pada('${birth}','2026-11-10') as k`,[{k:group}]);
}
await db.exec("select open_session('00000000-0000-4000-8000-000000000001',2)");
await ok('sesi aktif',"select id_user from public.session_user('00000000-0000-4000-8000-000000000001',false)",[{id_user:2}]);
const seen=(await db.query("select last_seen from app_private.sessions")).rows[0].last_seen;
await db.exec("select * from public.session_user('00000000-0000-4000-8000-000000000001',false)");
assert.equal((await db.query("select last_seen from app_private.sessions")).rows[0].last_seen.getTime(),seen.getTime());count++;console.log('PASS polling tidak memperpanjang sesi');
await db.exec("update app_private.sessions set last_seen=clock_timestamp()-interval '16 minutes'");
await ok('sesi idle ditolak',"select id_user from public.session_user('00000000-0000-4000-8000-000000000001',true)",[]);
await db.exec("select open_session('00000000-0000-4000-8000-000000000002',2); select close_session('00000000-0000-4000-8000-000000000002')");
await ok('sesi dicabut',"select id_user from public.session_user('00000000-0000-4000-8000-000000000002',false)",[]);
await ok('batas percobaan 1',"select consume_rate_limit('test',1,900) ok",[{ok:true}]);
await ok('batas percobaan 2',"select consume_rate_limit('test',1,900) ok",[{ok:false}]);
await rejects('nonadmin ubah akun',()=>db.query("select save_internal_user(2,null,$1)",[{nama_lengkap:'X',email:'x@example.test',no_hp:'08123456789',password:'x',peran:'admin',status_akun:'aktif'}]));
await rejects('admin nonaktifkan sendiri',()=>db.query("select save_internal_user(1,1,$1)",[{nama_lengkap:'X',email:'admin@example.test',no_hp:'08123456789',peran:'admin',status_akun:'nonaktif'}]));
const kid={nama_lengkap:'Anak Contoh Fiktif',nik:'0123456789012345',tempat_lahir:'Kota Contoh',tanggal_lahir:'2021-01-01',jenis_kelamin:'P',alamat:'Alamat Fiktif'};
const parent={nama_ayah:'Ayah Fiktif',nama_ibu:'Ibu Fiktif',no_hp:'08123456789',pekerjaan_ayah:'',pekerjaan_ibu:''};
const docs=['kartu_keluarga','akta_kelahiran','pas_foto'].map((jenis_dokumen,i)=>({jenis_dokumen,nama_asli:'contoh.jpg',path_berkas:'test/'+i+'.jpg',tipe_mime:'image/jpeg',ukuran_byte:100}));
const q="select submit_pendaftaran($1,$2,$3::jsonb,$4::jsonb,$5::jsonb,true) as id";
const args=[2,1,JSON.stringify(kid),JSON.stringify(parent),JSON.stringify(docs)];
await db.query(q,args);count++;console.log('PASS pendaftaran atomik');
await rejects('NIK ganda',()=>db.query(q,args));
await ok('angka nol dipertahankan',"select nik::text from pendaftaran",[{nik:kid.nik}]);
await ok('opsional null',"select pekerjaan_ayah from data_orang_tua",[{pekerjaan_ayah:null}]);
await ok('nomor pertama',"select no_pendaftaran from pendaftaran",[{no_pendaftaran:'PPDB-2026-0001'}]);
const countBefore=(await db.query("select count(*)::int n from pendaftaran")).rows[0].n;
await rejects('rollback dokumen invalid',()=>db.query(q,[2,1,JSON.stringify({...kid,nik:'1234567890123456'}),JSON.stringify(parent),JSON.stringify([...docs.slice(0,2),{...docs[2],tipe_mime:'application/pdf',path_berkas:'other'}])]));
assert.equal((await db.query("select count(*)::int n from pendaftaran")).rows[0].n,countBefore);count++;console.log('PASS rollback tidak ada data yatim');
await rejects('kepala ubah status',()=>db.exec("select change_registration_status(3,1,'Sedang Diverifikasi',null)"));
await rejects('lompat status',()=>db.exec("select change_registration_status(1,1,'Diterima',null)"));
await db.exec("select change_registration_status(1,1,'Sedang Diverifikasi',null)");
await rejects('catatan wajib',()=>db.exec("select change_registration_status(1,1,'Perlu Perbaikan',' ')"));
await db.exec("select change_registration_status(1,1,'Perlu Perbaikan','Perbaiki data')");
await rejects('admin kirim ulang',()=>db.exec("select change_registration_status(1,1,'Data Terkirim',null)"));
await db.exec("select change_registration_status(2,1,'Data Terkirim',null); select change_registration_status(1,1,'Sedang Diverifikasi',null); select change_registration_status(1,1,'Diterima',null)");
await rejects('hapus diterima',()=>db.exec("select prepare_registration_delete(1,1)"));
const directUploads=['00000000-0000-4000-8000-000000000011','00000000-0000-4000-8000-000000000012','00000000-0000-4000-8000-000000000013'];
for(const [i,id] of directUploads.entries()) {
 const kind=['kartu_keluarga','akta_kelahiran','pas_foto'][i],mime=i===2?'image/jpeg':'application/pdf';
 const path=(await db.query('select reserve_document_upload(1,$1,$2::jenis_dokumen,$3,$4,$5) path',[id,kind,'dokumen-uji',mime,100])).rows[0].path;
 await db.query("insert into storage.objects(name,bucket_id) values($1,'berkas-privat')",[path]);
 await ok('unggah langsung Admin '+kind,`select complete_document_upload(1,'${id}'::uuid) ok`,[{ok:true}]);
}
const directChild={...kid,nama_lengkap:'Anak Langsung Fiktif',nik:'9988776655443322',tanggal_lahir:'2021-01-01'};
const directId=(await db.query('select admin_submit_with_uploads(1,1,$1::jsonb,$2::jsonb,$3::uuid[],true) id',[JSON.stringify(directChild),JSON.stringify(parent),directUploads])).rows[0].id;
await ok('pendaftar langsung mencatat Admin',`select id_user,id_penginput,persetujuan_data from pendaftaran where id_pendaftaran=${directId}`,[{id_user:null,id_penginput:1,persetujuan_data:true}]);
await db.query('select admin_update_registration(1,$1,$2::jsonb,$3::jsonb,$4::kelompok_usia)',[directId,JSON.stringify({...directChild,nama_lengkap:'Anak Diperbarui Fiktif'}),JSON.stringify(parent),'B']);
await ok('Admin mengubah data dan kelompok',`select nama_lengkap,kelompok from pendaftaran where id_pendaftaran=${directId}`,[{nama_lengkap:'Anak Diperbarui Fiktif',kelompok:'B'}]);
await rejects('orang tua tidak dapat memakai RPC edit Admin',()=>db.query('select admin_update_registration(2,$1,$2::jsonb,$3::jsonb,null)',[directId,JSON.stringify(directChild),JSON.stringify(parent)]));
const parentDocs=docs.map((doc,index)=>({...doc,path_berkas:`status-test/${index}.jpg`}));
const parentId=(await db.query(q,[2,1,JSON.stringify({...kid,nik:'1122334455667788'}),JSON.stringify(parent),JSON.stringify(parentDocs)])).rows[0].id;
await db.query("select admin_change_registration_status(1,$1,'Sedang Diverifikasi',null)",[parentId]);
const statusNotice=(await db.query("select admin_change_registration_status(1,$1,'Ditolak','Dokumen perlu ditinjau') id",[parentId])).rows[0].id;
await ok('status Admin membuat riwayat dan notifikasi',`select p.status,r.id_petugas,n.id_user,n.isi from pendaftaran p join riwayat_status r using(id_pendaftaran) join notifikasi n using(id_pendaftaran) where p.id_pendaftaran=${parentId} and r.status_baru='Ditolak' and n.id_notifikasi=${statusNotice}`,[{status:'Ditolak',id_petugas:1,id_user:2,isi:'Ditolak — Dokumen perlu ditinjau'}]);
await db.exec('update periode_pendaftaran set tanggal_akhir=current_date-1 where id_periode=1');
await db.query('select admin_archive_registration(1,$1)',[directId]);
await ok('arsip setelah periode selesai',`select is_arsip from pendaftaran where id_pendaftaran=${directId}`,[{is_arsip:true}]);
await rejects('data arsip hanya dapat dilihat',()=>db.query('select admin_update_registration(1,$1,$2::jsonb,$3::jsonb,null)',[directId,JSON.stringify(directChild),JSON.stringify(parent)]));
await db.exec("insert into password_reset_tokens(id_user,token,kedaluwarsa_pada) values(2,repeat('a',64),now()+interval '1 hour')");
await ok('reset token valid',"select reset_password_atomic(repeat('a',64),'newhash') ok",[{ok:true}]);
await ok('reset token sekali pakai',"select reset_password_atomic(repeat('a',64),'newhash') ok",[{ok:false}]);
await rejects('anon RPC terlarang',()=>db.exec("set role anon; select consume_rate_limit('anon',1,900)"));
await rejects('anon tidak dapat memakai RPC Admin',()=>db.exec(`set role anon; select admin_archive_registration(1,${directId})`));
await db.exec('reset role');
console.log('TOTAL',count,'pemeriksaan berhasil');
await db.close();
