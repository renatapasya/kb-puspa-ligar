import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
registerHooks({resolve(specifier, context, nextResolve) {
  if(specifier.startsWith('@/')) {
    const base=new URL('../src/'+specifier.slice(2),import.meta.url);
    for(const ext of ['.ts','.tsx']) { const path=new URL(base.href+ext);if(existsSync(fileURLToPath(path)))return nextResolve(path.href,context); }
  }
  return nextResolve(specifier,context);
}});
const {calculateAge}=await import('../src/services/kelompok.ts');
const {registrationDataSchema,submissionSchema}=await import('../src/lib/validations/pendaftaran.ts');
const {validateDocumentMeta,validDocumentBytes}=await import('../src/lib/validations/dokumen.ts');
let n=0;function check(name,fn){fn();n++;console.log('PASS',name);}
for(const [birth,years,months,group] of [['2022-03-15',4,7,'A'],['2021-02-20',5,8,'B'],['2021-12-25',4,10,'A'],['2023-12-12',2,10,null],['2022-11-10',4,0,'A'],['2021-11-10',5,0,'B'],['2020-11-10',6,0,null]])check('usia '+birth,()=>assert.deepEqual(calculateAge(birth,'2026-11-10'),{years,months,group}));
check('sebelum ulang tahun kabisat',()=>assert.deepEqual(calculateAge('2020-02-29','2024-02-28'),{years:3,months:11,group:null}));
check('tepat ulang tahun kabisat',()=>assert.deepEqual(calculateAge('2020-02-29','2024-02-29'),{years:4,months:0,group:'A'}));
const data={anak:{nama_lengkap:'Anak Fiktif',nik:'0123456789012345',tempat_lahir:'Kota Contoh',tanggal_lahir:'2021-02-20',jenis_kelamin:'L',alamat:'Alamat Fiktif'},orang_tua:{nama_ayah:'Ayah Fiktif',nama_ibu:'Ibu Fiktif',no_hp:'08123456789',pekerjaan_ayah:'',pekerjaan_ibu:'',nama_wali:'',hubungan_wali:''}};
check('opsional kosong menjadi null',()=>assert.equal(registrationDataSchema.parse(data).orang_tua.nama_wali,null));
for(const nik of ['0'.repeat(15),'0'.repeat(17),'a'.repeat(16)])check('NIK ditolak '+nik.length,()=>assert.equal(registrationDataSchema.safeParse({...data,anak:{...data.anak,nik}}).success,false));
check('NIK nol awal utuh',()=>assert.equal(registrationDataSchema.parse(data).anak.nik,data.anak.nik));
check('tanggal masa depan ditolak',()=>assert.equal(registrationDataSchema.safeParse({...data,anak:{...data.anak,tanggal_lahir:'2999-01-01'}}).success,false));
check('tanggal mustahil ditolak',()=>assert.equal(registrationDataSchema.safeParse({...data,anak:{...data.anak,tanggal_lahir:'2026-02-30'}}).success,false));
check('usia luar rentang tidak diblokir',()=>assert.equal(registrationDataSchema.safeParse({...data,anak:{...data.anak,tanggal_lahir:'2023-12-12'}}).success,true));
const final={...data,id_periode:1,unggahan:['00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000003'],persetujuan:true};
check('persetujuan wajib',()=>assert.equal(submissionSchema.safeParse({...final,persetujuan:false}).success,false));
check('tiga dokumen wajib',()=>assert.equal(submissionSchema.safeParse({...final,unggahan:final.unggahan.slice(0,2)}).success,false));
check('dokumen tidak boleh duplikat',()=>assert.equal(submissionSchema.safeParse({...final,unggahan:[final.unggahan[0],final.unggahan[0],final.unggahan[2]]}).success,false));
check('JPG valid',()=>assert.equal(validateDocumentMeta('kartu_keluarga',{name:'contoh.jpg',type:'image/jpeg',size:100}),null));
check('batas 2 MB inklusif',()=>assert.equal(validateDocumentMeta('akta_kelahiran',{name:'contoh.pdf',type:'application/pdf',size:2097152}),null));
check('lebih dari 2 MB ditolak',()=>assert.notEqual(validateDocumentMeta('akta_kelahiran',{name:'contoh.pdf',type:'application/pdf',size:2097153}),null));
check('foto lebih dari 1 MB ditolak',()=>assert.notEqual(validateDocumentMeta('pas_foto',{name:'contoh.jpg',type:'image/jpeg',size:1048577}),null));
check('ekstensi palsu ditolak',()=>assert.notEqual(validateDocumentMeta('kartu_keluarga',{name:'contoh.exe',type:'image/jpeg',size:100}),null));
check('MIME tidak cocok ditolak',()=>assert.notEqual(validateDocumentMeta('pas_foto',{name:'contoh.jpg',type:'image/png',size:100}),null));
check('PDF untuk foto ditolak',()=>assert.notEqual(validateDocumentMeta('pas_foto',{name:'contoh.pdf',type:'application/pdf',size:100}),null));
check('magic bytes palsu ditolak',()=>assert.equal(validDocumentBytes('image/jpeg',new TextEncoder().encode('<script>')),false));
check('magic PDF valid',()=>assert.equal(validDocumentBytes('application/pdf',new TextEncoder().encode('%PDF-1.4')),true));
console.log('TOTAL',n,'uji pendaftaran lulus');
