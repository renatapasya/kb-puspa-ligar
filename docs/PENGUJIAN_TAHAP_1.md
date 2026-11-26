# Pengujian Tahap 1

## Hasil pemeriksaan lokal, 26 November 2026

- npm run lint: lulus dengan --max-warnings=0.
- npm run typecheck: lulus TypeScript strict.
- npm run build: lulus build produksi Next.js.
- npm run test:validation: 13 pemeriksaan lulus, meliputi normalisasi email, batas kolom/password, konfirmasi, token, tanggal kalender, kabisat, WIB dan periode inklusif.
- Pengujian browser Chromium produksi: 26 pemeriksaan lulus memakai server Next.js dan adaptor REST lokal ke PGlite; meliputi registrasi, login tiga peran, cookie aman, logout/revokasi, RBAC, sesi idle, CSRF endpoint sesi, pengaturan, XSS plain text, reset generik, kegagalan database dan tampilan 360 px. Layanan Supabase/Resend tidak digantikan bukti uji produksi asli.
- npm run test:db: 37 pemeriksaan lulus pada PostgreSQL sementara PGlite. Ketiga migrasi benar-benar dieksekusi dengan ekstensi pg_trgm, moddatetime dan btree_gist. Skema storage pada pengujian merupakan fixture, bukan layanan Storage Supabase.

Pemeriksaan basis data mencakup sepuluh tabel bisnis, RLS tanpa policy, email unik, periode, kelompok usia dan batas 4/5/6 tahun, sesi idle dan revokasi, polling yang tidak memperpanjang sesi, pembatasan percobaan, otorisasi akun, NIK unik dan angka nol awal, penyimpanan atomik/rollback, aturan status, larangan menghapus Diterima, token sekali pakai, dan penolakan RPC untuk anon.

Pengujian lokal bukan bukti integrasi dengan proyek Supabase atau Resend milik tim. Tidak menggunakan data anak nyata. Uji PostgreSQL satu proses tidak membuktikan perilaku dua koneksi jaringan bersamaan; uji konkruensi riil dilakukan pada Tahap 2.

## Checklist manual pada proyek tim

| Skenario | Hasil yang diharapkan |
|---|---|
| Migrasi pada proyek Supabase kosong | Tiga file berhasil; sepuluh tabel public, bucket privat, fungsi tersedia hanya service_role |
| Jalankan runner kedua kali | File dilewati; tidak membuat tabel/akun ganda |
| Seed pertama dan seed ulang | Admin dibuat pertama kali; pengulangan ditolak bila Admin aktif sudah ada |
| Registrasi valid | Email menjadi lowercase, password bcrypt; diarahkan ke login |
| Email sama dengan kapitalisasi berbeda | Ditolak dengan pesan email sudah terdaftar |
| Data kosong, panjang berlebih, password pendek, konfirmasi berbeda | Kesalahan pada kolom terkait; server juga menolak payload yang melewati client |
| Login tiga peran | Admin → /admin; orang tua → /orang-tua; Kepala → /kepala-sekolah |
| Password salah dan akun nonaktif | Password salah generik; akun nonaktif punya pesan terpisah setelah password cocok |
| Login berulang melewati batas | Ditolak sementara; pembatasan berlaku lintas instance |
| Logout lalu pakai cookie lama | Server menolak cookie lama |
| Diam 15 menit, hanya polling | Ada peringatan sebelum habis; setelah habis aksi dan halaman terlindungi ditolak |
| Mengetik/klik pada tab aktif | last_seen diperbarui; aktivitas latar belakang tidak memperpanjang sesi |
| Orang Tua/Kepala memanggil aksi akun/periode/informasi | Ditolak server meski payload/action ID dimanipulasi |
| Admin menonaktifkan diri | Ditolak server dan pilihan dicegah di UI |
| Nonaktifkan Admin lain/Kepala | Minta konfirmasi; semua sesi akun target dicabut |
| Periode belum buka/aktif/tutup | Status tepat menurut WIB; batas awal dan akhir inklusif |
| Periode tanggal terbalik/tumpang tindih | Ditolak; dua permintaan bersamaan tetap dilindungi exclusion constraint |
| Simpan profil/visi/misi/kontak/persyaratan/jadwal/tahun ajaran | Beranda segera memakai informasi terbaru; tag HTML ditampilkan sebagai teks |
| Reset email terdaftar/tidak terdaftar | Pesan sama; hanya akun aktif mendapat email jika konfigurasi benar |
| Tautan reset kedaluwarsa atau sudah dipakai | Ditolak; minta tautan baru |
| Reset berhasil | Password lama gagal, baru berhasil; seluruh sesi lama dicabut |
| Resend/database gagal | Reset tetap generik; aksi lain memberi pesan aman, tanpa stack trace; isian tetap tersedia |
| Tampilan 360/768/1280 px, keyboard dan label | Tidak ada overflow halaman; tabel bergulir di wadah; semua isian dapat dijangkau |
| Chrome/Firefox/Edge dan koneksi 4G | Jalankan pada perangkat tim; target kecepatan belum diukur pada jaringan/perangkat produksi |

## Skenario lanjutan

Tahap 2: semua isian anak/ortu, NIK 15/17 digit/huruf/berawalan nol, tanggal lahir masa depan, kelompok sementara dan hitung ulang saat kirim, luar rentang tetap boleh, tiga langkah menyimpan isian sementara, persetujuan, MIME/ekstensi/ukuran berkas, periode berakhir ketika mengisi, pengiriman ganda dan paralel, IDOR, transisi status/catatan, hapus/arsip dan penghapusan Storage.

Tahap 3: bukti otomatis dan pembuatan ulang, email gagal tanpa membatalkan transaksi, notifikasi dashboard, rekap lima status/kelompok dari data terkini tanpa arsip, laporan kosong, pembatasan Kepala pada laporan tanpa berkas, alur lengkap kirim–verifikasi–perbaikan–kirim ulang–diterima, deploy Vercel, backup manual dan uji kinerja.

Status skenario tahap berikutnya belum dinyatakan lulus hanya karena fondasi SQL sudah tersedia.
