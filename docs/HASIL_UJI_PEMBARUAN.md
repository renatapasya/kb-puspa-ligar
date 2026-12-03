# Hasil pengujian pembaruan

| Pemeriksaan | Hasil |
|---|---|
| ESLint --max-warnings=0 | Lulus |
| TypeScript strict | Lulus |
| Build produksi Next.js 16.4.6 | Lulus |
| Validasi akun/periode dasar | 13 lulus |
| Database dasar, menjalankan migrasi 001–005 | 37 lulus |
| Alur Admin di PGlite: upload langsung, pendaftar langsung, edit/kelompok, status/riwayat/notifikasi, arsip, dan pembatasan akses | 10 lulus |
| TypeScript strict, ESLint, dan build produksi setelah perubahan Admin | Lulus |
| Validasi formulir, usia dan berkas | 29 lulus |
| Transaksi metadata unggah dan pengiriman | 26 lulus |
| Browser Chromium, alur registrasi sampai kirim/unduh | 26 lulus |

Pengujian browser menggunakan server Next.js produksi dengan PostgreSQL PGlite serta adaptor REST/Storage lokal. Uji tidak memakai akun Supabase atau server SMTP sekolah dan bukan bukti koneksi layanan asli. Tidak memakai data anak nyata. Uji koneksi paralel sesungguhnya dan uji manual di laptop tim tetap diperlukan.

Alur browser yang lolos pada pembaruan sebelumnya: registrasi baru/email lowercase/bcrypt, klik menu Admin, login Orang Tua baru, periode aktif, CSRF upload lintas origin ditolak, data wajib, kelompok otomatis, perpanjang sesi tanpa kehilangan isian, kembali antar-langkah, upload gagal/retry, tiga dokumen tanpa draf permanen, persetujuan wajib, kirim atomik, NIK nol awal/status/kelompok tersimpan, optional null, email gagal tidak membatalkan, bukti PDF valid, unduh privat, status dan formulir 360 px setelah data termuat, IDOR dokumen/bukti/halaman, larangan Kepala mengakses berkas, dan penolakan periode tutup. Tidak ada error JavaScript browser dalam pengujian tersebut.

Penolakan halaman milik akun lain menampilkan halaman tidak ditemukan tanpa isi data. Respons HTTP halaman yang di-stream oleh Next.js dapat 200; API berkas/bukti mengembalikan 404 untuk akses akun lain dan 403 untuk Kepala. Jangan menyamakan status HTTP 200 navigasi dengan terbukanya data.

SQL baru menguji nama berkas aman, keberadaan objek Storage, keadaan unggahan, tidak adanya draf, consent, IDOR, expiry, masa periode, idempotensi retry, hubungan tiga dokumen, pembersihan terisolasi akun dan perlindungan dokumen terkirim. PGlite satu proses tidak menggantikan uji dua koneksi produksi bersamaan.

Migrasi 005 berhasil dimuat di PGlite bersama migrasi 001–004. Pengujian database mencakup 47 pemeriksaan, termasuk 10 alur Admin. Typecheck, lint, dan build produksi juga lulus. Pengujian tersebut tidak mencakup interaksi Supabase/SMTP produksi atau seluruh alur UI Admin; ikuti checklist manual di PANDUAN_PEMBARUAN_PENDAFTARAN.md. Aplikasi belum diklaim selesai seluruh modul atau bebas bug.
