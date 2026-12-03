# Sistem Informasi PPDB KB Puspa Ligar

Aplikasi PPDB berbasis Next.js App Router, TypeScript, Tailwind CSS, Supabase PostgreSQL, dan Supabase Storage privat. Sistem memakai autentikasi aplikasi sendiri dengan bcrypt dan sesi database; tidak memakai Supabase Auth.

## Acuan dan status

Kebutuhan bisnis mengacu pada SRS v1.1 Final, khususnya FR-01–FR-13 dan NFR-01–NFR-10. Kode di src dan SQL di supabase/migrations adalah sumber implementasi. Pemetaan kebutuhan terhadap implementasi sekarang ada di docs/STATUS_IMPLEMENTASI_SRS.md.

Sudah tersedia: akun dan peran, reset password melalui email, informasi publik dan periode, formulir pendaftaran tiga langkah, validasi dan unggah privat tiga dokumen, persetujuan penggunaan data, pengiriman atomik, dashboard serta riwayat status orang tua, pengelolaan pendaftar Admin (cari/filter/detail/edit/status/arsip/hapus/tambah langsung), verifikasi berkas, email status, dan pembuatan bukti PDF yang dapat diunduh. Bukti PDF saat ini belum menampilkan status awal yang diwajibkan FR-11.

Belum tersedia sebagai alur aplikasi: perbaikan dan pengiriman ulang oleh orang tua, laporan Admin/Kepala Sekolah, dan pencadangan mingguan. Sistem tidak menentukan penerimaan secara otomatis dan tidak mengirim WhatsApp/SMS.

## Teknologi dan data

- Node.js 24, Next.js 16.4.6, React 19.3.1, TypeScript strict, Tailwind CSS 4.
- Supabase PostgreSQL dan Storage privat; SMTP untuk email jika server dan alamat pengirim sudah dikonfigurasi.
- Sepuluh tabel bisnis berada di schema public. Sesi, pembatasan percobaan, dan metadata unggahan sementara berada di app_private.
- Lima migrasi SQL berurutan berada di supabase/migrations. File supabase/schema.sql hanya indeks dokumentasi, bukan dump skema lengkap.
- Unggahan tidak disimpan sebagai draf formulir. Isian formulir berada di memori halaman sampai berhasil dikirim.

## Menjalankan secara lokal

Gunakan Node.js 24. Jalankan npm ci, salin .env.example menjadi .env.local, lalu isi konfigurasi Supabase, SESSION_SECRET, APP_URL, serta data Admin awal. Untuk email sungguhan isi SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASSWORD, dan EMAIL_FROM sesuai penyedia SMTP. Pada port 587, gunakan STARTTLS; SMTP_REQUIRE_TLS=true memaksa koneksi tersebut memakai TLS.

Jalankan npm run db:migrate untuk menerapkan migrasi yang belum tercatat, kemudian npm run seed:admin dan npm run dev. Runner migrasi memakai checksum dan melewati migrasi yang sudah tercatat. Untuk proyek yang sebelumnya disiapkan manual melalui SQL Editor, jalankan migrasi baru secara berurutan satu kali sesuai panduan pembaruan; jangan mencampur SQL Editor dan runner CLI tanpa merekonsiliasi catatan migrasi.

Gunakan proyek Supabase kosong untuk penerapan awal. Jangan menghapus tabel atau mengganti policy untuk menyelesaikan error. SUPABASE_SERVICE_ROLE_KEY hanya boleh berada di server dan tidak boleh dimasukkan ke Git.

## Pemeriksaan yang tersedia

- npm run lint
- npm run typecheck
- npm run test:validation
- npm run test:db
- node tests/pendaftaran.mjs
- node tests/uploads-db.mjs
- npm run build

Riwayat hasil lokal dan batas bukti integrasi dicatat di docs/HASIL_UJI_PEMBARUAN.md dan docs/PENGUJIAN_TAHAP_1.md. Pengujian lokal memakai PGlite/adaptor lokal; itu bukan bukti bahwa proyek Supabase atau server SMTP milik sekolah sudah terhubung.

## Dokumentasi

- docs/STATUS_IMPLEMENTASI_SRS.md: status setiap FR/NFR terhadap kode saat ini dan celah berikutnya.
- docs/MODUL.md: ringkasan enam modul.
- docs/RENCANA_DAN_KEPUTUSAN.md: arsitektur, rute, migrasi, dan keputusan terbuka.
- docs/PANDUAN_PEMBARUAN_PENDAFTARAN.md: detail alur formulir, unggahan, batasan, dan checklist.
- docs/HASIL_UJI_PEMBARUAN.md: hasil pengujian lokal yang tercatat.
- docs/PANDUAN_GITHUB.md: panduan repository dan rahasia.
