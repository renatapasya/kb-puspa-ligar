# Rencana dan keputusan implementasi terhadap SRS v1.1

## Acuan bisnis

SRS v1.1 Final milik Kelompok 6 menjadi acuan kebutuhan bisnis. Pemetaan tiap FR dan NFR terhadap kode aktual ada di docs/STATUS_IMPLEMENTASI_SRS.md. Repo tidak memuat SDD final terverifikasi, sehingga acuan bisnis yang tersedia saat ini adalah SRS v1.1 Final. Keputusan teknis yang belum dikonfirmasi tidak boleh diperlakukan sebagai perubahan kebutuhan klien.

Ada konflik prioritas internal pada SRS: deskripsi NFR-01 di Tabel 6 memberi prioritas Must, tetapi riwayat revisi v1.1 dan Tabel 19 menyebut Should. Tunda keputusan prioritas sampai tim/klien menyelaraskan dokumen sumber.

## Arsitektur dan keamanan

- Proyek memakai Next.js 16.4.6. src/proxy.ts adalah entry point proxy Next.js 16; pemeriksaan sesi, peran dan periode juga dilakukan pada server. Jangan menambahkan middleware.ts bersamaan dengan proxy.ts.
- Autentikasi menggunakan tabel users dan bcrypt, bukan Supabase Auth. Sepuluh tabel bisnis berada di public. Sesi, pembatasan percobaan, antrean penghapusan dan metadata upload sementara berada di app_private.
- Cookie berisi identitas sesi acak. Validitas, status akun, peran, aktivitas dan revokasi diperiksa ke database. Batas sesi server 15 menit tanpa aktivitas tetap berlaku walau cookie belum kedaluwarsa.
- Hanya aktivitas pointer/keyboard tepercaya saat tab terlihat yang memperpanjang sesi, paling sering setiap 30 detik. Polling GET tidak memperpanjangnya.
- Reset password memakai token acak sekali pakai, berlaku 60 menit. Token mentah dikirim di fragmen tautan dan disimpan sebagai SHA-256 di basis data; password baru mencabut semua sesi pengguna.
- Pembatasan login tersimpan di database. Di Vercel alamat klien diambil dari header Vercel tepercaya; di lokal semua permintaan berbagi kelompok local.
- Bucket berkas bernama berkas-privat tidak publik. Unduhan melalui signed URL 60 detik setelah pengecekan sesi, peran dan kepemilikan. Kepala Sekolah ditolak dari endpoint berkas.
- Pemeriksaan MIME, ekstensi, ukuran dan magic bytes tidak membuktikan pemindaian antivirus.
- Data ayah dan ibu wajib sesuai SRS/formulir saat ini; kolom wali bersifat opsional. Aplikasi tidak mengarang data untuk keluarga yang hanya memiliki wali.
- Data sekolah, kontak, persyaratan dan jadwal diisi Admin. Nilai demonstrasi tidak boleh dianggap sebagai informasi sekolah resmi.

## Cakupan route saat ini

| Route | Akses dan status |
|---|---|
| / | Publik; informasi sekolah dan periode |
| /registrasi, /login, /lupa-password, /atur-ulang-password | Publik; akun, login, dan reset |
| /orang-tua | Orang Tua; dashboard, daftar/status ringkas, notifikasi |
| /orang-tua/pendaftaran | Orang Tua; formulir baru saat periode aktif |
| /orang-tua/status/[id] | Pemilik pendaftaran; detail, dokumen, riwayat, bukti |
| /admin | Admin; ringkasan periode dan pintasan |
| /admin/periode | Admin; kelola periode dan informasi |
| /admin/akun | Admin; kelola akun internal |
| /kepala-sekolah | Kepala Sekolah; halaman read-only sementara, belum ada laporan |
| /api/sesi | Sesi aktif; GET pemeriksaan, POST same-origin untuk memperpanjang |
| /api/dokumen/unggah | Orang Tua; validasi dan upload sementara |
| /api/dokumen/[id], /api/bukti/[id] | Pemilik/Admin; akses berkas privat, Kepala Sekolah ditolak |

Belum ada route/aksi UI untuk daftar, pencarian, filter, perubahan status, edit, pendaftar langsung, arsip/hapus pendaftar, perbaikan orang tua, atau laporan. Sebagian aturan transisi dan pembersihan berkas sudah berada di SQL.

## Urutan migrasi

1. 202611260001_schema.sql: ekstensi, enum, sepuluh tabel bisnis, indeks, constraint dan RLS.
2. 202611260002_operasional.sql: sesi, rate limit, antrean pembersihan, reset password dan pengelolaan akun internal.
3. 202611260003_transaksi.sql: kelompok usia, kirim pendaftaran, perubahan status, persiapan penghapusan serta bucket privat.
4. 202611260004_pendaftaran_unggah.sql: metadata upload sementara, validasi status unggah, pengiriman yang memeriksa token upload, dan retry idempoten.
5. scripts/seed-admin.mjs membuat Admin pertama dari environment; password tidak ditanam di SQL.

supabase/schema.sql hanya indeks daftar migrasi. Runner scripts/migrate.mjs menerapkan file urut nama, mengunci proses, mencatat checksum dan menolak perubahan pada migrasi yang sudah tercatat. Jangan mengubah isi file migrasi yang sudah diterapkan; buat migrasi baru.

Penghapusan Storage dan PostgreSQL bukan satu transaksi bersama. RPC prepare/finish menyediakan pembersihan yang dapat dicoba ulang; aksi server harus menghapus objek Storage sebelum menuntaskan metadata. Mekanisme UI Admin penghapusan belum dibuat.

## Operasional dan celah

- NFR-07 meminta backup basis data dan berkas sekurangnya mingguan dan sebelum periode ditutup. Repo belum menyediakan proses terjadwal atau bukti backup.
- Supabase dan SMTP milik sekolah, pengiriman email sungguhan, HTTPS deployment, uptime, kompatibilitas Firefox/Edge dan koneksi paralel produksi belum diverifikasi.
- Nomor pendaftaran menggunakan tahun awal periode serta urutan max+1 per periode. Dua periode pada tahun awal sama berpotensi bentrok di constraint unik global; nomor tertinggi yang dihapus dapat dipakai ulang. Konfirmasi aturan sebelum skenario tersebut digunakan.
- Keputusan penerimaan tidak diotomatisasi. Admin mencatat keputusan Kepala KB.

## Fokus kerja berikutnya

Tim memprioritaskan notifikasi email dan fitur Admin pendaftar. Email perubahan status bergantung pada aksi Admin yang aman untuk menyimpan transisi, riwayat dan notifikasi dashboard. Bangun titik transisi tersebut lalu sambungkan pengiriman email, dengan kegagalan email dicatat tanpa membatalkan perubahan status. Lanjutkan daftar/detail, cari/filter, edit, tambah pendaftar langsung, arsip/hapus, perbaikan orang tua, laporan, dan backup sesuai pemetaan SRS.
