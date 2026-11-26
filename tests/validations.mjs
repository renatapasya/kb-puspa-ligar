import assert from 'node:assert/strict';
import { registerSchema, resetSchema } from '../src/lib/validations/auth.ts';
import { periodSchema, validCalendarDate } from '../src/lib/validations/periode.ts';
import { jakartaDate, periodIsActive } from '../src/lib/dates.ts';
const account={nama_lengkap:'Wali Fiktif',email:'WALI@EXAMPLE.TEST',no_hp:'08123456789',password:'ContohAman123',confirmation:'ContohAman123'};
const checks=[
 ['email dinormalisasi',()=>assert.equal(registerSchema.parse(account).email,'wali@example.test')],
 ['konfirmasi berbeda ditolak',()=>assert.equal(registerSchema.safeParse({...account,confirmation:'beda'}).success,false)],
 ['nama melebihi kamus ditolak',()=>assert.equal(registerSchema.safeParse({...account,nama_lengkap:'a'.repeat(101)}).success,false)],
 ['password multibyte berlebih ditolak',()=>assert.equal(registerSchema.safeParse({...account,password:'界'.repeat(25),confirmation:'界'.repeat(25)}).success,false)],
 ['token mentah tidak valid ditolak',()=>assert.equal(resetSchema.safeParse({token:'x',password:account.password,confirmation:account.password}).success,false)],
 ['tanggal mustahil ditolak',()=>assert.equal(validCalendarDate('2026-02-30'),false)],
 ['tanggal kabisat sah',()=>assert.equal(validCalendarDate('2024-02-29'),true)],
 ['tanggal bukan kabisat ditolak',()=>assert.equal(validCalendarDate('2026-02-29'),false)],
 ['WIB melewati tengah malam UTC',()=>assert.equal(jakartaDate(new Date('2026-11-09T17:00:00Z')),'2026-11-10')],
 ['batas awal inklusif',()=>assert.equal(periodIsActive('2026-11-10','2026-11-20','2026-11-10'),true)],
 ['batas akhir inklusif',()=>assert.equal(periodIsActive('2026-11-10','2026-11-20','2026-11-20'),true)],
 ['periode sudah tutup',()=>assert.equal(periodIsActive('2026-11-10','2026-11-20','2026-11-21'),false)],
 ['periode tanggal terbalik ditolak',()=>assert.equal(periodSchema.safeParse({id_periode:'',tahun_ajaran:'2026/2027',tanggal_mulai:'2026-11-20',tanggal_akhir:'2026-11-10'}).success,false)],
];
for(const [name,check] of checks){check();console.log('PASS',name);}
console.log('TOTAL',checks.length,'pemeriksaan validasi berhasil');
