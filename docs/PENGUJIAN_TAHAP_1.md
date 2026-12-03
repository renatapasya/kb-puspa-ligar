# Riwayat pengujian lokal

Angka di bawah adalah hasil yang tercatat di docs/HASIL_UJI_PEMBARUAN.md per 26 November 2026. Angka tersebut bukan hasil pengujian baru pada saat dokumentasi ini diselaraskan.

| Pemeriksaan tercatat | Hasil tercatat |
|---|---|
| ESLint, tanpa warning | Lulus |
| TypeScript strict | Lulus |
| Build produksi Next.js 16.4.6 | Lulus |
| Validasi akun/periode dasar | 13 pemeriksaan |
| Uji database dasar | 37 pemeriksaan; menjalankan migrasi 001–004 di PGlite |
| Validasi formulir, usia dan berkas | 29 pemeriksaan |
| Uji SQL unggahan/pengiriman | 26 pemeriksaan |
| Browser Chromium lokal | 26 pemeriksaan untuk alur daftar sampai kirim/unduh |

Uji database memakai PGlite sementara di memori, dengan fixture Storage. Uji browser memakai adaptor REST/Storage lokal. Tidak ada yang terhubung ke proyek Supabase atau server SMTP milik sekolah. Satu proses PGlite juga tidak membuktikan perilaku dua koneksi produksi yang berjalan bersamaan.

## Cakupan yang pernah dicatat

Pemeriksaan lokal mencakup validasi akun dan formulir, kelompok usia, NIK termasuk nol di depan, MIME/ekstensi/ukuran/magic bytes, persetujuan, periode aktif, transaksi atomik dan retry, unggahan privat, pemeriksaan kepemilikan, reset password, RBAC, sesi idle, pembuatan bukti, kegagalan email tanpa pembatalan data, dan layout 360 px.

## Belum dibuktikan pada layanan/perangkat tim

- Email SMTP sungguhan untuk reset maupun pendaftaran, dan email saat perubahan status.
- Integrasi hak akses, Storage privat, RPC dan migrasi pada proyek Supabase milik sekolah.
- UI Admin untuk verifikasi/pengelolaan pendaftar, perbaikan orang tua, laporan Admin/Kepala Sekolah, dan backup mingguan.
- Chrome, Firefox, dan Edge pada perangkat tim serta koneksi database produksi paralel.
- NFR-01 waktu tampil kurang dari 3 detik, NFR-04 durasi pendaftaran, NFR-05 uptime 95%, dan proses backup NFR-07.

Untuk rincian alur demo serta checklist setelah pemasangan, lihat docs/PANDUAN_PEMBARUAN_PENDAFTARAN.md. Status FR/NFR terbaru ada di docs/STATUS_IMPLEMENTASI_SRS.md.
