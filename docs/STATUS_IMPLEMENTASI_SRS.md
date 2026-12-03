# Pemetaan implementasi terhadap SRS v1.1 Final

Dokumen ini mencocokkan kebutuhan pada SRS v1.1 Final dengan kode yang ada di repo. Status menggambarkan keberadaan alur aplikasi, bukan kelulusan UAT atau verifikasi layanan produksi.

## Kebutuhan fungsional

| ID | Status saat ini | Yang tersedia dan celah utama |
|---|---|---|
| FR-01 | Sebagian besar tersedia | Registrasi orang tua dan kelola akun Admin/Kepala Sekolah ada. Akun Admin pertama dibuat melalui seed. |
| FR-02 | Tersedia | Login, logout, pengalihan sesuai peran, pemeriksaan RBAC di server, dan batas sesi tersedia. |
| FR-03 | Tersedia dengan prasyarat layanan | Token reset satu kali, berlaku 60 menit dan disimpan sebagai hash. Email nyata bergantung pada server SMTP dan alamat pengirim yang dikonfigurasi. |
| FR-04 | Tersedia | Beranda publik memuat informasi sekolah, persyaratan, periode dan jadwal dari basis data. |
| FR-05 | Tersedia | Admin dapat membuat/mengubah periode; validasi tanggal dan larangan periode bertumpang tindih diterapkan. |
| FR-06 | Tersedia | Formulir orang tua memvalidasi NIK, data anak dan orang tua, persetujuan, serta kelompok sementara. Server menghitung kembali kelompok pada tanggal WIB saat pengiriman. |
| FR-07 | Sebagian tersedia | Upload KK, akta dan foto memeriksa MIME, ekstensi, ukuran dan magic bytes; objek berada di bucket privat. Orang tua dan Admin dapat membuka pratinjau/unduh berkas sesuai hak akses. |
| FR-08 | Sebagian tersedia | Orang tua dapat melihat status, catatan dan riwayat milik sendiri. Formulir untuk memperbaiki data dan mengirim ulang belum dibuat. |
| FR-09 | Tersedia dengan prasyarat migrasi | Admin dapat memeriksa/unduh dokumen, memajukan status, memberi catatan wajib untuk Perlu Perbaikan/Ditolak, melihat riwayat petugas, dan membuat notifikasi dashboard/email. Keputusan diterima/ditolak tetap berasal dari Kepala KB di luar sistem dan dicatat Admin. Email perubahan status aktif setelah migrasi Admin diterapkan. |
| FR-10 | Sebagian besar tersedia | Daftar/detail, pencarian nomor/nama/NIK, filter status/kelompok/periode/arsip, edit data dan kelompok, pendaftar langsung, arsip setelah periode berakhir, serta hapus dengan konfirmasi tersedia. Pendaftar Diterima tidak dapat dihapus; pengelolaan penuh lintas alur perlu UAT. |
| FR-11 | Sebagian tersedia | Bukti PDF dibuat sesudah pengiriman, dapat dibuat ulang saat diminta, dan diunduh pemilik. Isi PDF saat ini belum menampilkan status awal yang diwajibkan SRS. |
| FR-12 | Sebagian besar tersedia | Notifikasi dashboard dibuat atomik; email awal dan email perubahan status dikirim melalui SMTP setelah transaksi. Kegagalan email dicatat tanpa membatalkan perubahan. Verifikasi layanan produksi tetap diperlukan. |
| FR-13 | Belum tersedia | Laporan tabel, filter periode/status/kelompok, ringkasan dashboard, cetak/PDF, dan monitoring read-only Kepala Sekolah belum dibuat. |

## Kebutuhan non-fungsional

| ID | Status saat ini |
|---|---|
| NFR-01 | Target kurang dari 3 detik belum diukur. SRS sendiri tidak konsisten: Tabel 6 menulis Must, sedangkan riwayat revisi dan Tabel 19 menulis Should. Jangan menetapkan prioritas final sebelum dikonfirmasi. |
| NFR-02 | Hash password, RBAC dan beberapa kontrol keamanan diterapkan. HTTPS pada deployment produksi belum diverifikasi. |
| NFR-03 | Batas jenis/ukuran file serta validasi isi awal diterapkan; ini bukan pemindaian antivirus. |
| NFR-04 | Waktu penyelesaian mandiri 15 menit belum diukur. |
| NFR-05 | Uptime minimal 95% per bulan belum dipantau atau dibuktikan. |
| NFR-06 | Layout 360 px pernah diuji di Chromium lokal. Firefox dan Edge belum diverifikasi pada perangkat tim. |
| NFR-07 | Backup basis data dan berkas minimal mingguan serta sebelum penutupan periode belum disediakan. Operasi manual belum merupakan proses backup terjadwal yang bisa dibuktikan. |
| NFR-08 | Bucket tidak publik; unduhan memerlukan sesi dan otorisasi pemilik/Admin, Kepala Sekolah ditolak. Integrasi akun Supabase produksi belum diverifikasi. |
| NFR-09 | Persetujuan penggunaan data wajib pada formulir dan diperiksa kembali oleh server. |
| NFR-10 | Sesi server berakhir setelah 15 menit tanpa aktivitas tepercaya; pemeriksaan/polling tidak memperpanjang sesi. |

## Catatan arsitektur yang relevan

- Sistem tidak membuat keputusan penerimaan otomatis. Kepala KB memutuskan Diterima/Ditolak di luar aplikasi; Admin mencatat hasilnya.
- Email reset dan email pendaftaran awal memakai SMTP. Pada pengiriman awal, kegagalan email tidak membatalkan transaksi; notifikasi dashboard tetap tersimpan dan status email dicatat.
- Transisi Admin menulis status, riwayat petugas, dan notifikasi dashboard dalam satu transaksi; email dikirim setelah commit dan kegagalannya dicatat.
- Perbaikan FR-08 perlu menggunakan status dan data yang sama; orang tua hanya boleh mengubah pendaftar miliknya sendiri, lalu status kembali ke Data Terkirim.
- Unggahan sementara berlaku 60 menit. Formulir tidak menyimpan draf permanen; refresh atau menutup halaman menghapus isian lokal yang belum terkirim.
- Dua periode dengan tahun awal yang sama dapat menghasilkan awalan nomor pendaftaran yang sama. Nomor unik global membuat benturan ditolak basis data; aturan ini masih perlu keputusan sebelum skenario tersebut digunakan.
- SRS menetapkan backup mingguan. Repo saat ini belum mengotomatisasi backup atau mencatat bukti backup.

## Arah kerja sesuai fokus tim

1. Jalankan migrasi Admin baru setelah migrasi unggah yang sudah terpasang, lalu lakukan UAT end-to-end untuk verifikasi, status/email, edit, tambah langsung, arsip, dan hapus.
2. Lanjutkan alur perbaikan/pengiriman ulang orang tua sesuai FR-08, termasuk hak akses dan validasi berkas.
3. Lengkapi status awal di bukti PDF sesuai FR-11, lalu buat laporan Admin/Kepala Sekolah sesuai FR-13.
4. Rancang pencadangan mingguan dan sebelum penutupan periode beserta bukti pemulihannya sesuai NFR-07.

Email perubahan status memerlukan jalur Admin yang aman untuk mengubah status. Tabel ini mencatat urutan kerja tim; tidak mengubah prioritas kebutuhan pada SRS.
