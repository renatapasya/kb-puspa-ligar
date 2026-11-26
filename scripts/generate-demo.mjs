// Fixture presentasi fiktif; jangan dipakai sebagai dokumen pendaftaran asli.
import React from 'react';
import { Document, Page, Text, renderToBuffer } from '@react-pdf/renderer';
import { mkdir, writeFile } from 'node:fs/promises';
const dir=new URL('../docs/berkas-uji/',import.meta.url);await mkdir(dir,{recursive:true});
for(const [file,label]of [['kartu-keluarga-uji.pdf','Kartu Keluarga'],['akta-kelahiran-uji.pdf','Akta Kelahiran']]) {
 const content=React.createElement(Document,null,React.createElement(Page,{size:'A4',style:{padding:45,fontFamily:'Helvetica'}},
 React.createElement(Text,{style:{fontSize:20,marginBottom:25}},'DOKUMEN UJI - BUKAN DOKUMEN RESMI'),
 React.createElement(Text,{style:{fontSize:13}},'Contoh teknis unggahan '+label+' untuk demo PPDB KB Puspa Ligar.'),
 React.createElement(Text,{style:{fontSize:12,marginTop:20}},'Seluruh identitas dalam demo harus fiktif. Berkas ini tidak menyatakan identitas, hubungan keluarga, atau kelahiran seseorang.')));
 await writeFile(new URL(file,dir),await renderToBuffer(content));
}
process.stdout.write('Dua PDF uji dibuat pada docs/berkas-uji.\n');
