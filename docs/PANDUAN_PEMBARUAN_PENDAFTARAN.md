# Pembaruan fitur Admin pengelolaan pendaftar

## Cakupan yang diselesaikan

Fitur orang tua, periode, dan unggah dokumen tetap digunakan. Pembaruan ini menambahkan daftar/detail Admin, cari/filter, pratinjau/unduh berkas, edit data, ubah kelompok/status, riwayat petugas, notifikasi dashboard/email status, tambah pendaftar langsung, arsip, dan hapus terkonfirmasi. Tidak ada pengambilan keputusan penerimaan otomatis.

Perbaikan/pengiriman ulang oleh orang tua dan M-06 laporan belum diimplementasikan. NFR-07 backup terjadwal juga masih menjadi pekerjaan tersisa. Pendaftar Diterima tidak dapat dihapus dan hanya boleh diarsipkan.

## Pasang pada proyek yang SUDAH berhasil menjalankan Tahap 1

1. Hentikan server VS Code dengan Ctrl+C.
2. Cadangkan folder src ke lokasi **di luar folder proyek**, misalnya Documents/backup-ppdb. Jika sebelumnya ada cadangan-src di dalam proyek, pindahkan ke luar agar tidak ikut lint/build TypeScript.
3. Ekstrak ZIP pembaruan di tempat terpisah. Salin folder src, supabase, docs, scripts dan tests dari paket ke folder proyek aktif yang berisi package.json. Gabungkan folder dan pilih Replace files jika diminta. Jangan menghapus src lama, jangan menempel ke dalam src hingga menjadi src/src.
4. Pertahankan .env.local milikmu. Paket tidak berisi kredensial. Setelah memperbarui source, jalankan npm ci untuk memasang dependensi SMTP yang baru; seed Admin tidak perlu dijalankan ulang.
5. Pastikan migrasi **202611260004_pendaftaran_unggah.sql** sudah berhasil dijalankan pada proyek ini. Jalankan hanya bila belum pernah diterapkan.
6. Buka Supabase → SQL Editor → New query. Di VS Code buka **supabase/migrations/20261203182313_admin_applicant_management.sql**. Salin seluruh isinya, tempel, lalu Run sekali. Keberhasilan migrasi ini menambahkan RPC Admin dan memperbolehkan Admin memakai alur unggah privat. Jangan menjalankannya dua kali.
7. Jangan menjalankan ulang migrasi 001–004. Karena migrasi lama dipasang melalui SQL Editor, jangan memakai db:migrate pada proyek ini tanpa merekonsiliasi log migrasinya.
8. Jalankan npm.cmd run dev. Buka http://localhost:3000, lalu Ctrl+Shift+R. Login ulang jika sesi berakhir.
9. Masuk Admin → Kelola pendaftar. Uji cari/filter, detail dan pratinjau dokumen, edit, transisi status beserta catatan, lalu konfirmasi email di alamat akun orang tua.
10. Gunakan pendaftar uji fiktif untuk menguji tambah langsung dan hapus. Uji arsip hanya setelah periode berakhir; pendaftar Diterima tidak dapat dihapus.

## Contoh data demo fiktif

| Isian | Contoh |
|---|---|
| Nama anak | Anak Demo Fiktif |
| NIK | 0123456789012345 |
| Tempat lahir | Kota Contoh |
| Tanggal lahir | 15 Maret 2022 |
| Jenis kelamin | Laki-laki |
| Alamat | Alamat Contoh untuk Pengujian |
| Nama ayah | Ayah Demo Fiktif |
| Nama ibu | Ibu Demo Fiktif |
| Pekerjaan/wali opsional | Boleh dikosongkan; tersimpan null |
| HP | Nomor uji yang formatnya valid; jangan memakai nomor orang lain |

Untuk akun Orang Tua gunakan email uji yang kamu kuasai jika ingin menguji email sungguhan. Email akun Admin sekolah tidak dipakai ulang untuk akun Orang Tua. NIK contoh hanya boleh digunakan sekali karena unik global; untuk anak uji berikutnya gunakan NIK fiktif berbeda. Anak di luar rentang umur tetap boleh dikirim; kelompok null dan perlu penetapan Admin.

Folder **docs/berkas-uji** berisi dua PDF berlabel DOKUMEN UJI serta PNG pola geometris sebagai berkas foto teknis. Semuanya fiktif dan tidak boleh dipakai untuk pendaftaran asli. Dokumen ini dapat dipakai untuk membuktikan mekanisme upload saat demo. Jangan menampilkan KK/akta asli anak saat presentasi.

## Alur demo dan screenshot PPT

Beranda → Registrasi Orang Tua → Login → Formulir langkah 1 (data + kelompok) → Langkah 2 (unggah KK, akta, foto satu per satu) → Langkah 3 (persetujuan) → Kirim → Nomor/status Data Terkirim → Unduh bukti.

Untuk dua kotak pada slide: kiri screenshot langkah 1 dengan usia/kelompok, kanan screenshot langkah 2 dengan tiga pesan Berhasil diunggah. Tambahkan slide bukti hasil: nomor/status terkirim dan tiga dokumen terdaftar. Login dan penyimpanan periode dapat menjadi slide cadangan. Beri keterangan UI-06, UI-07, dan halaman hasil sesuai cakupan aktual. Rekam alur sebelum presentasi sebagai cadangan.

## Detail implementasi dan keputusan teknis

- Upload per berkas melalui Route Handler; maksimal 2 MB untuk KK/akta PDF/JPG dan 1 MB untuk pas foto JPG/PNG. Server memeriksa MIME, ekstensi, ukuran, serta magic bytes. Pemeriksaan ini bukan antivirus; tidak mengklaim melakukan pemindaian malware. Endpoint dibatasi ukuran stream multipart 2.300.000 byte.
- Metadata unggahan sementara disimpan pada app_private.upload_intents, RLS aktif, bukan tabel bisnis/draf formulir. Identitas pendaftaran baru dibuat setelah persetujuan dan tiga unggahan valid. Sepuluh tabel bisnis tetap sama.
- Unggahan sementara berlaku 60 menit (keputusan teknis yang dapat diubah melalui migrasi baru). Pembersihan berkas kedaluwarsa dilakukan saat pemilik membuka dashboard atau menekan tombol Bersihkan unggahan kedaluwarsa. Berkas yang sudah terpakai tidak ikut dibersihkan. Tidak ada backup/cron terjadwal. Jika akun tidak kembali, Admin perlu memeriksa unggahan kedaluwarsa secara operasional; tidak mengklaim berkas ditinggalkan hilang seketika.
- Keberhasilan upload tidak berarti formulir telah terkirim. Token UUID unggahan diverifikasi kepemilikan, periode, keadaan dan masa berlakunya di transaksi akhir; client tidak menentukan path Storage.
- Data anak/ortu, tiga dokumen, riwayat dan notifikasi awal disimpan atomik melalui RPC. Pengiriman ulang dengan tiga unggahan yang sama dan NIK yang sama mengembalikan ID lama. NIK unik global tetap mencegah dua pendaftaran pada dua request bersamaan.
- Kelompok final dihitung database pada tanggal WIB setelah lock periode diperoleh. Pratinjau browser memakai tanggal WIB dari server saat halaman dibuka, dan selalu diberi label sementara.
- Formulir hanya disimpan di memori halaman; kembali antar-langkah mempertahankan isian dan objek berkas. Refresh/menutup tab/navigasi keluar menghilangkan isian yang belum terkirim, sesuai tidak adanya draf permanen. Ada peringatan meninggalkan halaman. Tombol Tetap masuk memperpanjang sesi tanpa reload sehingga isian tidak hilang.
- Semua route/aksi memeriksa sesi/peran. Unduh dokumen/bukti juga memeriksa pemilik; Kepala Sekolah ditolak. Signed URL berlaku 60 detik, bucket tidak publik.
- Notifikasi dashboard dibuat di transaksi. Pengiriman email dan pembuatan PDF dijalankan setelah respons; kegagalan tidak membatalkan pendaftaran. Tombol unduh membuat ulang bukti yang belum tersedia. SMTP yang belum dikonfigurasi dicatat sebagai status_email=gagal; pengguna tetap melihat notifikasi dashboard.
- Untuk email sungguhan, isi SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASSWORD, dan EMAIL_FROM di .env.local sesuai server SMTP yang digunakan. Email baru dinyatakan aktif setelah pengiriman berhasil diuji dengan akun pengirim dan alamat penerima yang dikuasai tim.
- Navigasi menu tetap memakai dokumen penuh sesuai patch yang sudah berhasil pada laptop pengguna. Bukan diagnosis akhir penyebab navigasi client sebelumnya macet. Font/radius mengikuti token yang sudah ada; font Figma persis belum terkonfirmasi.
- Header Origin diverifikasi bila ada; bila tidak ada, hanya Fetch Metadata same-origin dan host request yang sama yang diterima. Cross-site/same-site tidak diterima. APP_URL dipakai untuk tautan, sedangkan pemeriksaan API mengikuti origin request yang sedang dituju.
- Konfigurasi utama, versi paket dan .env.example tetap dari Tahap 1. Tidak mengganti framework, tidak memakai Supabase Auth atau file lokal untuk menyimpan unggahan.
- Konflik penomoran periode pada dokumen keputusan sebelumnya tetap berlaku: dua periode berbeda dengan tahun awal sama dapat bertabrakan dengan nomor unik global. Jangan mengubah rumus SDD diam-diam; diperlukan keputusan tim sebelum memakai skenario tersebut.

## Pengujian yang dapat dijalankan

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run test:validation
npm.cmd run test:db
node tests/pendaftaran.mjs
node tests/uploads-db.mjs
npm.cmd run build
```

Seluruh tes database memakai PostgreSQL PGlite sementara di memori, bukan Supabase milik sekolah. Hasil browser lokal memakai adaptor REST/Storage pengujian. Integrasi pada akun Supabase tim, pengiriman SMTP sungguhan, Chrome/Firefox/Edge di perangkat tim dan dua koneksi database sungguhan secara paralel tetap perlu diverifikasi.

## Checklist manual sesudah pemasangan

| Skenario | Hasil |
|---|---|
| Registrasi baru, email kapitalisasi ganda | Akun valid tersimpan; duplikat ditolak |
| Login Orang Tua dan klik formulir pada periode aktif | Formulir tampil; akun Admin tidak dapat mengirim sebagai Orang Tua |
| NIK 15/17 digit/huruf dan tanggal masa depan | Ditolak pada client dan server |
| Usia tepat 4/5/6, di bawah 4, tahun kabisat | Kelompok A/B/null tepat; usia luar rentang tetap boleh |
| Kembali dari langkah 2 ke 1 | Isian tetap tersedia |
| KK/akta PDF/JPG >2 MB; foto >1 MB/PDF | Ditolak, dokumen valid tetap dapat diunggah |
| Ekstensi, MIME dan isi berkas tidak cocok | Ditolak server |
| Jaringan/storage gagal | Pesan aman; isian tidak hilang; bisa unggah ulang |
| Belum menyetujui penggunaan data | Tombol kirim nonaktif; payload palsu ditolak server |
| Periode habis saat formulir terisi | Pengiriman akhir ditolak: pendaftaran telah ditutup |
| Admin mencari dengan nama, NIK, atau nomor serta menggabungkan filter | Daftar menampilkan hanya data yang cocok dan pagination menjaga filter |
| Admin membuka detail lalu pratinjau dan unduh dokumen | Berkas privat terbuka untuk Admin yang aktif; akun Kepala Sekolah ditolak |
| Admin mengubah data/kelompok dan status | Perubahan tersimpan; catatan wajib untuk Perlu Perbaikan/Ditolak; riwayat mencatat petugas |
| Status berubah untuk pendaftar dengan akun orang tua | Notifikasi dashboard tersimpan dan email status dikirim melalui SMTP; kegagalan email tidak membatalkan status |
| Admin mencatat pendaftar langsung | Tiga unggahan tervalidasi tersimpan, persetujuan tercatat, dan pendaftar tampil di daftar |
| Admin mengarsipkan setelah periode berakhir atau mencoba menghapus Diterima | Arsip hanya tersedia setelah tanggal akhir; data Diterima ditolak untuk penghapusan |
| Klik kirim dua kali/retry setelah respons hilang | Maksimal satu pendaftaran; tidak ada anak/ortu/dokumen yatim |
| Buka ID/status/berkas dari akun Orang Tua lain | Data tidak ditampilkan; API unduh 404 |
| Kepala Sekolah membuka berkas atau unggah | Ditolak 403 |
| SMTP kosong/gagal | Data tetap berhasil; notifikasi dashboard tampil; kegagalan dicatat |
| PDF awal gagal | Pendaftaran tetap ada; unduh mencoba membuat ulang |
| Perpanjang sesi dengan Tetap masuk | Isian form tetap ada; polling tidak memperpanjang sesi |
| Lebar 360 px | Formulir, stepper dan status dapat dibaca tanpa overflow halaman |

Jangan menjalankan ulang seed Admin, menghapus tabel atau mengubah policy bucket untuk mengatasi error. Kirim pesan error terminal/SQL tanpa kunci atau data pribadi bila ada masalah.
