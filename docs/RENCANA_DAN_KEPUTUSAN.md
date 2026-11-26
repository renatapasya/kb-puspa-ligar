# Rencana dan keputusan Tahap 1

## Sumber acuan

Aturan bisnis mengikuti spesifikasi SDD final yang disalin dalam instruksi pengguna. Konflik visual mengikuti SDD final. Tidak mengklaim mencocokkan ulang dokumen SDD asli yang tidak disertakan dalam paket sumber ini. Desain mengikuti referensi Figma/PDF dan aset yang diberikan; data sekolah diisi melalui pengaturan, tanpa mengarang kontak, persyaratan atau jadwal.

## Keputusan dan batasan

- Repository yang diberikan memakai Next.js 16.4.6. Entry point pengganti middleware bernama src/proxy.ts. Pemeriksaan JWT, sesi database, peran dan periode tetap dijalankan di server. Jangan menambahkan middleware.ts bersamaan dengan proxy.ts.
- Sepuluh tabel bisnis berada di public. Tabel sesi, pembatasan percobaan, antrean penghapusan Storage serta log migrasi berada di app_private sebagai infrastruktur teknis yang telah disetujui. Tidak memakai Supabase Auth.
- Cookie JWT hanya memuat identitas sesi acak; status aktif, peran, last_seen dan revokasi diperiksa ke database pada setiap akses terlindungi/aksi. Cookie berlaku paling lama sehari dan diperbarui saat aktivitas. Batas server **15 menit tidak aktif** tetap berlaku walaupun cookie belum kedaluwarsa. Tidak ada remember me yang melewati batas ini.
- Aktivitas pointer/keyboard tepercaya saat tab terlihat mengirim POST sesi paling sering setiap 30 detik. Pemeriksaan GET, render halaman, proxy, polling dan tab latar belakang tidak memperpanjang sesi. Jam server menjadi sumber validitas; penghitung browser hanya peringatan.
- Reset berlaku 60 menit, sekali pakai. Token acak dikirim pada fragmen tautan, dibersihkan dari address bar saat halaman dibuka, disimpan sebagai SHA-256 di database. Password baru mencabut seluruh sesi pengguna. Respon permintaan selalu generik, termasuk jika email gagal.
- Pembatasan login tersimpan di database agar konsisten pada beberapa instance serverless. IP di Vercel diambil dari header tepercaya Vercel. Di lokal seluruh permintaan memakai kelompok local; jangan menilai kapasitas produksi dari kuota pengujian lokal.
- Warna terkonfirmasi: #18296B, #F9F9FF, #FFFFFF. Warna aksen diselaraskan dengan referensi visual. Font Figma belum teridentifikasi; font sistem Arial sementara ditandai pada stylesheet. Radius dan jarak disesuaikan secara visual, belum dapat diklaim identik piksel. Pada layar kecil padding sidebar desktop tidak dipaksakan.
- Registrasi akun tetap tersedia di luar periode; pengiriman formulir baru wajib mengikuti periode. Halaman formulir dan pengecekan pengiriman akhir dikerjakan Tahap 2. SQL pengiriman sudah memeriksa ulang periode di dalam transaksi.
- Nama ayah dan ibu tetap wajib sesuai SDD. Kasus hanya wali memerlukan keputusan tim dan klien; sistem tidak mengisi nama rekaan.
- Dua periode tidak boleh bertumpang tindih. Nomor diserialkan dengan lock baris periode dan constraint unik. Format nomor memakai tahun awal periode; dua periode berbeda dengan tahun awal yang sama berpotensi menghasilkan nomor identik karena nomor juga unik global. Saat ini database akan menolak nomor bentrok secara aman. Tim perlu memastikan satu periode per tahun awal atau menentukan revisi SDD sebelum skenario tersebut digunakan.
- Nomor max+1 dapat memakai ulang nomor tertinggi jika baris tertinggi telah dihapus. Ini mengikuti rumus SDD; bila nomor harus tidak pernah dipakai ulang, diperlukan keputusan perubahan aturan.
- Data arsip dan notifikasi perubahan status, bukti, laporan serta akses berkas UI diselesaikan pada tahap terkait. Fungsi database tidak otomatis mengirim email/PDF.

## Route dan peran

| Route | Akses | Tahap |
|---|---|---|
| / | Umum | 1 |
| /registrasi, /login, /lupa-password, /atur-ulang-password | Umum | 1 |
| /orang-tua | Orang Tua/Wali | 1, ringkasan diperluas Tahap 2–3 |
| /admin | Admin | 1, ringkasan diperluas Tahap 2–3 |
| /admin/periode | Admin, tab periode/informasi | 1 |
| /admin/akun | Admin | 1 |
| /kepala-sekolah | Kepala Sekolah, hanya baca | 1, monitoring Tahap 3 |
| /api/sesi | Sesi aktif, POST same-origin | 1 |
| Formulir, dokumen, status, pendaftar, verifikasi | Peran/kepemilikan sesuai SDD | 2 |
| Bukti, unduh privat, laporan, notifikasi status | Peran/kepemilikan sesuai SDD | 3 |

Kepala Sekolah boleh membaca laporan sesuai SDD pada Tahap 3; tidak diberi akses mutasi maupun berkas unggahan.

## Urutan migrasi

1. 202611260001_schema.sql: ekstensi, enum, sepuluh tabel, indeks, constraint, trigger dan RLS.
2. 202611260002_operasional.sql: sesi, pembatasan percobaan, antrean penghapusan dan fungsi akun/reset.
3. 202611260003_transaksi.sql: kelompok usia, pengiriman atomik, transisi status, penghapusan dua langkah dan bucket privat.
4. scripts/seed-admin.mjs: validasi dan hash bcrypt Admin pertama dari environment. Akun seed tidak tertanam dalam SQL atau kode.

Penghapusan berkas lintas PostgreSQL/Storage tidak dapat menjadi satu transaksi database. Fungsi prepare/finish menyediakan antrean agar dapat dicoba ulang; implementasi aksi Storage Tahap 2 harus menghapus semua objek sebelum finish. Selama antrean aktif mutasi pendaftaran diblokir.

## Operasional

Tidak ada backup terjadwal. Admin melakukan ekspor data dan unduh berkas manual ke perangkat KB sesuai prosedur operasional Tahap 3. Periksa proyek Supabase sebelum periode dibuka, termasuk mengaktifkan kembali proyek jika dijeda. Jangan membuka bucket ke publik atau menambahkan policy anon/authenticated untuk tabel bisnis. Kunci service_role hanya berada di server.

## Versi

Versi tepat tercatat di package.json dan package-lock.json. Node 24; Next 16.4.6, React 19.3.1, TypeScript 6.0.3, Tailwind 4.3.5, Supabase JS 2.119.2, Zod 4.6.7, bcryptjs 3.0.3, jose 6.2.18, Resend 6.39.0. Paket utama mempertahankan repository sumber. pg dipakai runner migrasi; PGlite hanya pengujian lokal. Modul PDF memakai paket yang sudah ada dan dikerjakan Tahap 3.
